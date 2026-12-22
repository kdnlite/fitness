import { json, ensureSchema, now, CORS, preflight, cleanEmail, PLANS } from '../../_lib/kdn.js';
import {
  ensureAgents, signToken, readToken, hashPassword, samePassword, googleEmail, tooMany, agentGyms, sha256Hex, agentInbox, agentAllMsgs, cleanPhoto, agentFitSales,
} from '../../_lib/agents.js';

// Agent login and dashboard, plus the gym side of the agent code.
//   POST {a:'check', code}                                   -> {ok, name}            (Gym Manager checks a code)
//   POST {a:'link', code, dev, kdn, gym:{...}, plan, until}  -> {ok, name}            (Gym Manager links the gym)
//   POST {a:'login', id, password}                           -> {ok, token, agent}    (email or username)
//   POST {a:'activate', email, code, password}               -> {ok, token, agent}    (first time, with the activation code)
//   POST {a:'google', credential}                            -> {ok, token, agent}
//   POST {a:'me', token}                                     -> {ok, agent, gyms, msgs, inbox}
//   POST {a:'profile', token, name, phone, username, photo}  -> {ok, agent}
//   POST {a:'password', token, current, password}            -> {ok}
const TOK = 'agent';
const DAYS = 30;
const no = (msg, status = 400) => json({ ok: false, error: msg }, status, CORS);
const cleanCode = (c) => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12);
const str = (v, n) => String(v == null ? '' : v).trim().slice(0, n);
const agentOut = (a) => ({ code: a.code, name: a.name || '', email: a.email, username: a.username || '', phone: a.phone || '', photo: a.photo || '', hasPassword: !!a.pass_hash, since: a.created_at, lastLogin: a.last_login || null });

async function signedIn(env, a) {
  await env.DB.prepare('UPDATE agents SET last_login=? WHERE code=?').bind(now(), a.code).run();
  return json({ ok: true, token: await signToken(env, TOK, { c: a.code }, DAYS), agent: agentOut(a) }, 200, CORS);
}

export const onRequestOptions = () => preflight();

export async function onRequestPost({ request, env }) {
  if (!env.DB) return no('Unavailable', 503);
  const db = env.DB;
  await ensureSchema(db);
  await ensureAgents(db);
  let b = {};
  try { b = await request.json(); } catch {}
  const a = String(b.a || '');

  if (a === 'check') {
    if (await tooMany(db, request, 'agchk', 60)) return no('Too many tries today. Try again tomorrow.', 429);
    const ag = await db.prepare("SELECT name FROM agents WHERE code=? AND status='active'").bind(cleanCode(b.code)).first();
    return ag ? json({ ok: true, name: ag.name || '' }, 200, CORS) : no('This agent code was not found. Check it with your agent.');
  }

  if (a === 'link') {
    if (await tooMany(db, request, 'aglink', 80)) return no('Too many tries today. Try again tomorrow.', 429);
    const code = cleanCode(b.code), dev = str(b.dev, 40).replace(/[^a-zA-Z0-9]/g, '');
    if (dev.length < 12) return no('Missing gym id.');
    const ag = await db.prepare("SELECT code,name FROM agents WHERE code=? AND status='active'").bind(code).first();
    if (!ag) return no('This agent code was not found. Check it with your agent.');
    const g = b.gym || {};
    const row = {
      kdn: str(b.kdn, 20).toUpperCase().replace(/[^A-Z0-9-]/g, ''), name: str(g.name, 60), address: str(g.address, 220),
      phone: str(g.phone, 18).replace(/[^\d+]/g, ''), phone2: str(g.phone2, 18).replace(/[^\d+]/g, ''), email: cleanEmail(g.email) || '',
      app_plan: PLANS[b.plan] ? String(b.plan) : '', app_until: Number(b.until) > 0 ? Math.round(Number(b.until)) : null,
    };
    if (!row.name) return no('Enter the gym name first.');
    const t = now();
    const old = await db.prepare('SELECT * FROM agent_gyms WHERE dev=?').bind(dev).first();
    let hist = [];
    try { hist = JSON.parse((old && old.history) || '[]'); } catch {}
    const label = { name: 'Gym name', address: 'Address', phone: 'Phone', phone2: 'Other phone', email: 'Email', app_plan: 'Plan', app_until: 'Plan end date', kdn: 'KDN ID' };
    if (!old) hist.push({ t, what: 'Gym joined with this agent code' });
    else {
      if (old.agent_code !== code) hist.push({ t, what: 'Agent code changed to ' + code });
      Object.keys(label).forEach((k) => {
        const was = old[k] == null ? '' : String(old[k]), now2 = row[k] == null ? '' : String(row[k]);
        if (was !== now2 && (was || now2)) {
          const show = (v) => (k === 'app_until' && v ? new Date(+v).toISOString().slice(0, 10) : k === 'app_plan' && v ? (PLANS[v] || v) : v);
          hist.push({ t, what: label[k] + (was ? ' changed from ' + show(was) + ' to ' : ' set to ') + (show(now2) || 'empty') });
        }
      });
    }
    hist = hist.slice(-40);
    await db.prepare(
      'INSERT INTO agent_gyms (dev,agent_code,kdn,name,address,phone,phone2,email,app_plan,app_until,history,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?) ' +
      'ON CONFLICT(dev) DO UPDATE SET agent_code=excluded.agent_code, kdn=excluded.kdn, name=excluded.name, address=excluded.address, phone=excluded.phone, phone2=excluded.phone2, email=excluded.email, app_plan=excluded.app_plan, app_until=excluded.app_until, history=excluded.history, updated_at=excluded.updated_at'
    ).bind(dev, code, row.kdn || null, row.name, row.address, row.phone, row.phone2, row.email, row.app_plan, row.app_until, JSON.stringify(hist), t, t).run();
    return json({ ok: true, name: ag.name || '' }, 200, CORS);
  }

  if (a === 'login') {
    if (await tooMany(db, request, 'aglogin', 20)) return no('Too many tries today. Try again tomorrow, or use Sign in with Google.', 429);
    const id = str(b.id, 80).toLowerCase();
    const ag = id && await db.prepare('SELECT * FROM agents WHERE email=? OR lower(username)=?').bind(id, id).first();
    if (!ag || !(await samePassword(String(b.password || ''), ag.pass_hash, ag.pass_salt))) {
      if (ag && !ag.pass_hash) return no('No password is set yet. Use your activation code the first time.');
      return no('Wrong email, username or password.', 401);
    }
    if (ag.status !== 'active') return no('This agent account is paused. Contact KDN.', 403);
    return signedIn(env, ag);
  }

  if (a === 'activate') {
    if (await tooMany(db, request, 'agact', 20)) return no('Too many tries today. Try again tomorrow.', 429);
    const em = cleanEmail(b.email), pw = String(b.password || '');
    const actHash = await sha256Hex('kdn-agent-act:' + String(b.code || '').toUpperCase().replace(/[^A-Z0-9]/g, ''));
    const ag = em && await db.prepare('SELECT * FROM agents WHERE email=?').bind(em).first();
    if (!ag || !ag.act_hash || ag.act_hash !== actHash) return no('That email and activation code do not match.', 401);
    if (ag.status !== 'active') return no('This agent account is paused. Contact KDN.', 403);
    if (pw.length < 8) return no('Choose a password with at least 8 characters.');
    const h = await hashPassword(pw);
    await db.prepare('UPDATE agents SET pass_hash=?, pass_salt=?, act_hash=NULL, updated_at=? WHERE code=?').bind(h.hash, h.salt, now(), ag.code).run();
    return signedIn(env, { ...ag, pass_hash: h.hash });
  }

  if (a === 'google') {
    if (await tooMany(db, request, 'aggoogle', 40)) return no('Too many tries today. Try again tomorrow.', 429);
    const em = await googleEmail(b.credential);
    if (!em) return no('Google sign-in did not finish. Try again.');
    const ag = await db.prepare('SELECT * FROM agents WHERE email=?').bind(em).first();
    if (!ag) return no('No KDN agent account uses ' + em + '. Ask KDN to add you as an agent.', 404);
    if (ag.status !== 'active') return no('This agent account is paused. Contact KDN.', 403);
    return signedIn(env, ag);
  }

  if (a === 'me') {
    const p = await readToken(env, TOK, b.token);
    if (!p) return no('Please log in again.', 401);
    const ag = await db.prepare('SELECT * FROM agents WHERE code=?').bind(p.c).first();
    if (!ag || ag.status !== 'active') return no('Please log in again.', 401);
    return json({ ok: true, agent: agentOut(ag), gyms: await agentGyms(db, ag.code), fit: await agentFitSales(db, ag.code), plans: PLANS, msgs: await agentInbox(db, ag.code, ag.created_at), inbox: await agentAllMsgs(db, ag.code, ag.created_at) }, 200, CORS);
  }

  if (a === 'profile' || a === 'password') {
    const p = await readToken(env, TOK, b.token);
    if (!p) return no('Please log in again.', 401);
    const ag = await db.prepare('SELECT * FROM agents WHERE code=?').bind(p.c).first();
    if (!ag || ag.status !== 'active') return no('Please log in again.', 401);
    if (a === 'password') {
      if (await tooMany(db, request, 'agpw', 20)) return no('Too many tries today. Try again tomorrow.', 429);
      const pw = String(b.password || '');
      if (ag.pass_hash && !(await samePassword(String(b.current || ''), ag.pass_hash, ag.pass_salt))) return no('Your current password is not right.', 401);
      if (pw.length < 8) return no('Choose a new password with at least 8 characters.');
      const h = await hashPassword(pw);
      await db.prepare('UPDATE agents SET pass_hash=?, pass_salt=?, act_hash=NULL, updated_at=? WHERE code=?').bind(h.hash, h.salt, now(), ag.code).run();
      return json({ ok: true }, 200, CORS);
    }
    const name = b.name === undefined ? (ag.name || '') : str(b.name, 60);
    const phone = b.phone === undefined ? (ag.phone || '') : str(b.phone, 18).replace(/[^\d+]/g, '');
    let username = b.username === undefined ? (ag.username || '') : str(b.username, 30).toLowerCase();
    if (username && !/^[a-z0-9][a-z0-9._]{2,29}$/.test(username)) return no('Username: 3 to 30 letters, numbers, dot or underscore, starting with a letter or number.');
    if (username && username !== (ag.username || '').toLowerCase() &&
        await db.prepare('SELECT 1 FROM agents WHERE lower(username)=? AND code<>?').bind(username, ag.code).first()) return no('This username is taken. Try another.');
    let photo = ag.photo || '';
    if (b.photo !== undefined) { photo = cleanPhoto(b.photo); if (photo === null) return no('That photo could not be used. Try another photo.'); }
    if (!name) return no('Enter your name.');
    await db.prepare('UPDATE agents SET name=?, phone=?, username=?, photo=?, updated_at=? WHERE code=?').bind(name, phone, username || null, photo || null, now(), ag.code).run();
    const fresh = await db.prepare('SELECT * FROM agents WHERE code=?').bind(ag.code).first();
    return json({ ok: true, agent: agentOut(fresh) }, 200, CORS);
  }

  if (a === 'msgs' || a === 'ack') {
    const p = await readToken(env, TOK, b.token);
    if (!p) return no('Please log in again.', 401);
    const ag = await db.prepare('SELECT code, created_at, status FROM agents WHERE code=?').bind(p.c).first();
    if (!ag || ag.status !== 'active') return no('Please log in again.', 401);
    if (a === 'ack') {
      const id = Number(b.id) || 0;
      if (id) await db.prepare('INSERT OR IGNORE INTO agent_msg_seen (msg_id, agent_code, seen_at) VALUES (?,?,?)').bind(id, ag.code, now()).run();
    }
    return json({ ok: true, msgs: await agentInbox(db, ag.code, ag.created_at), inbox: await agentAllMsgs(db, ag.code, ag.created_at) }, 200, CORS);
  }

  return no('Unknown request.');
}
