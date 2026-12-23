import { json, ensureSchema, now, CORS, preflight } from '../../_lib/kdn.js';
import { bioSchema, SN } from '../../_lib/bio.js';

// Gym codes: a short code named after the gym (e.g. IRONHOUSE27). Members and trainers enter it at
// kdnfitness.com/join to send a join request; the owner sees the requests in Gym Manager and adds them.
// The owner's device keeps a secret key; only its hash is stored here.
//   GET  ?code=X                         -> {ok, name, city}            (public lookup)
//   POST {a:'claim', code, key, name, city, old}  -> {ok}               (owner registers / renames)
//   POST {a:'join', code, kind, name, mobile, note, website, tok} -> {ok}  (public request; tok links the member's app)
//   POST {a:'list', code, key}           -> {ok, items:[...]}           (owner)
//   POST {a:'done', code, key, ids:[..]} -> {ok}                        (owner removes handled requests)
//   POST {a:'plan-set', code, key, tok, name, data} -> {ok}               (owner/trainer sends a member's exercises and diet)
//   POST {a:'plan-del', code, key, tok} -> {ok}                           (owner removes it)
//   POST {a:'att-set', code, key, tok, name, att} -> {ok}                (owner sends a member's attendance summary to the member's app)
//   POST {a:'bio-add'|'bio-del', code, key, sn, name} / {a:'bio-list'} / {a:'bio-pull', since} (attendance machines, see functions/iclock)
//   POST {a:'plan-get', code, tok} -> {ok, gym, name, data, at} | {ok:false, pending}  (member app reads its own plan; tok is a random secret per member)
const CODE = /^[A-Z0-9]{4,14}$/;
const TOK = /^[a-z0-9]{10,24}$/;
const clean = (c) => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 14);
async function sha(t) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('kdn-gym:' + t)); return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join(''); }
async function owner(db, code, key) {
  const g = await db.prepare('SELECT * FROM gym_codes WHERE code=?').bind(code).first();
  return g && key && g.key_hash === (await sha(key)) ? g : null;
}
async function limit(db, request, tag, max) {
  const ip = request.headers.get('cf-connecting-ip') || 'x', day = new Date().toISOString().slice(0, 10), who = tag + ':' + ip;
  const r = await db.prepare('SELECT n FROM ai_use WHERE day=? AND who=?').bind(day, who).first();
  if (r && r.n >= max) return false;
  await db.prepare('INSERT INTO ai_use (day,who,n) VALUES (?,?,1) ON CONFLICT(day,who) DO UPDATE SET n=n+1').bind(day, who).run();
  return true;
}

// gym_codes.info: public contact card (address, phones, email) shown to people who join with the code.
// Added with a guarded ALTER so the shared SCHEMA batch stays untouched.
let infoReady = false;
async function ensureInfo(db) {
  if (infoReady) return;
  try { await db.prepare('ALTER TABLE gym_codes ADD COLUMN info TEXT').run(); } catch {}
  infoReady = true;
}
function cleanInfo(o) {
  if (!o || typeof o !== 'object') return null;
  const out = {};
  for (const k of ['address', 'phone', 'phone2', 'email', 'kind']) { const v = String(o[k] || '').trim().slice(0, k === 'address' ? 200 : 80); if (v) out[k] = v; }
  return JSON.stringify(out);
}
function readInfo(s) { try { return s ? JSON.parse(s) : {}; } catch { return {}; } }

export async function onRequestGet({ request, env }) {
  if (!env.DB) return json({ ok: false, error: 'Unavailable' }, 503, CORS);
  await ensureSchema(env.DB);
  const code = clean(new URL(request.url).searchParams.get('code'));
  if (!CODE.test(code)) return json({ ok: false, error: 'Check the gym code.' }, 200, CORS);
  await ensureInfo(env.DB);
  const g = await env.DB.prepare('SELECT name, city, info FROM gym_codes WHERE code=?').bind(code).first();
  return g ? json({ ok: true, code, name: g.name, city: g.city || '', info: readInfo(g.info) }, 200, CORS) : json({ ok: false, error: 'No gym has this code. Check it with your gym.' }, 200, CORS);
}

export async function onRequestPost({ request, env }) {
  if (!env.DB) return json({ ok: false, error: 'Unavailable' }, 503, CORS);
  await ensureSchema(env.DB);
  let b = {};
  try { b = await request.json(); } catch {}
  const db = env.DB, code = clean(b.code), t = now();
  if (!CODE.test(code)) return json({ ok: false, error: 'A gym code has 4 to 14 letters or numbers.' }, 200, CORS);

  if (b.a === 'claim') {
    const key = String(b.key || ''); if (key.length < 16) return json({ ok: false, error: 'bad key' }, 200, CORS);
    const name = String(b.name || '').trim().slice(0, 80), city = String(b.city || '').trim().slice(0, 80);
    if (!name) return json({ ok: false, error: 'Add your gym name first.' }, 200, CORS);
    if (!(await limit(db, request, 'gymclaim', 30))) return json({ ok: false, error: 'Too many changes today. Try tomorrow.' }, 200, CORS);
    const h = await sha(key), g = await db.prepare('SELECT * FROM gym_codes WHERE code=?').bind(code).first();
    if (g && g.key_hash !== h) return json({ ok: false, taken: true, error: 'This code is taken by another gym. Try another.' }, 200, CORS);
    if (g) await db.prepare('UPDATE gym_codes SET name=?, city=?, updated_at=? WHERE code=?').bind(name, city, t, code).run();
    else await db.prepare('INSERT INTO gym_codes (code,name,city,key_hash,created_at,updated_at) VALUES (?,?,?,?,?,?)').bind(code, name, city, h, t, t).run();
    const inf = cleanInfo(b.info);
    if (inf !== null) { await ensureInfo(db); try { await db.prepare('UPDATE gym_codes SET info=? WHERE code=?').bind(inf, code).run(); } catch {} }
    const old = clean(b.old);
    if (old && old !== code && await owner(db, old, key)) {
      await db.prepare('UPDATE gym_requests SET code=? WHERE code=?').bind(code, old).run();
      await db.prepare('DELETE FROM gym_codes WHERE code=?').bind(old).run();
    }
    return json({ ok: true, code }, 200, CORS);
  }

  if (b.a === 'join') {
    if (b.website) return json({ ok: true }, 200, CORS);
    const g = await db.prepare('SELECT name FROM gym_codes WHERE code=?').bind(code).first();
    if (!g) return json({ ok: false, error: 'No gym has this code. Check it with your gym.' }, 200, CORS);
    const name = String(b.name || '').trim().slice(0, 60), mobile = String(b.mobile || '').replace(/[^\d+]/g, '').slice(0, 15);
    const kind = b.kind === 'trainer' ? 'trainer' : 'member', note = String(b.note || '').trim().slice(0, 1200);
    if (name.length < 2) return json({ ok: false, error: 'Please write your name.' }, 200, CORS);
    if (mobile.replace(/\D/g, '').length < 10) return json({ ok: false, error: 'Please write your 10-digit mobile number.' }, 200, CORS);
    if (!(await limit(db, request, 'gymjoin', 10))) return json({ ok: false, error: 'Too many requests today. Please ask at the gym front desk.' }, 200, CORS);
    const n = await db.prepare('SELECT COUNT(*) AS n FROM gym_requests WHERE code=?').bind(code).first();
    if (n && n.n >= 300) return json({ ok: false, error: 'This gym has many pending requests. Please ask at the front desk.' }, 200, CORS);
    const ins = await db.prepare('INSERT INTO gym_requests (code,kind,name,mobile,note,created_at) VALUES (?,?,?,?,?,?)').bind(code, kind, name, mobile, note || null, t).run();
    const tok = String(b.tok || ''), rid = ins && ins.meta && ins.meta.last_row_id;
    if (kind === 'member' && TOK.test(tok) && rid) {
      const th = await sha('plan:' + tok);
      await db.prepare('DELETE FROM gym_req_tok WHERE code=? AND tok_hash=?').bind(code, th).run();
      await db.prepare('INSERT INTO gym_req_tok (id,code,tok,tok_hash) VALUES (?,?,?,?)').bind(rid, code, tok, th).run();
    }
    return json({ ok: true, gym: g.name }, 200, CORS);
  }

  if (b.a === 'list' || b.a === 'done') {
    const g = await owner(db, code, String(b.key || ''));
    if (!g) return json({ ok: false, error: 'not owner' }, 200, CORS);
    if (b.a === 'done') {
      const ids = (Array.isArray(b.ids) ? b.ids : []).map(Number).filter((x) => x > 0).slice(0, 100);
      for (const id of ids) { await db.prepare('DELETE FROM gym_requests WHERE id=? AND code=?').bind(id, code).run(); await db.prepare('DELETE FROM gym_req_tok WHERE id=? AND code=?').bind(id, code).run(); }
      return json({ ok: true }, 200, CORS);
    }
    const r = await db.prepare('SELECT q.id, q.kind, q.name, q.mobile, q.note, q.created_at, k.tok FROM gym_requests q LEFT JOIN gym_req_tok k ON k.id=q.id WHERE q.code=? ORDER BY q.created_at DESC LIMIT 200').bind(code).all();
    return json({ ok: true, items: r.results || [] }, 200, CORS);
  }
  if (b.a === 'plan-set' || b.a === 'plan-del') {
    const g = await owner(db, code, String(b.key || ''));
    if (!g) return json({ ok: false, error: 'not owner' }, 200, CORS);
    const tok = String(b.tok || ''); if (!TOK.test(tok)) return json({ ok: false, error: 'bad member link' }, 200, CORS);
    const th = await sha('plan:' + tok);
    if (b.a === 'plan-del') { await db.prepare('DELETE FROM gym_plans WHERE code=? AND tok_hash=?').bind(code, th).run(); return json({ ok: true }, 200, CORS); }
    const data = typeof b.data === 'string' ? b.data : JSON.stringify(b.data || {});
    if (data.length > 60000) return json({ ok: false, error: 'This plan is too big. Remove a few items.' }, 200, CORS);
    const n = await db.prepare('SELECT COUNT(*) AS n FROM gym_plans WHERE code=?').bind(code).first();
    if (n && n.n >= 5000) return json({ ok: false, error: 'Too many member plans for this gym.' }, 200, CORS);
    await db.prepare('INSERT INTO gym_plans (code,tok_hash,name,data,updated_at) VALUES (?,?,?,?,?) ON CONFLICT(code,tok_hash) DO UPDATE SET name=excluded.name, data=excluded.data, updated_at=excluded.updated_at').bind(code, th, String(b.name || '').slice(0, 60), data, t).run();
    return json({ ok: true, at: t }, 200, CORS);
  }

  if (b.a === 'att-set') {
    const g = await owner(db, code, String(b.key || ''));
    if (!g) return json({ ok: false, error: 'not owner' }, 200, CORS);
    const tok = String(b.tok || ''); if (!TOK.test(tok)) return json({ ok: false, error: 'bad member link' }, 200, CORS);
    const th = await sha('plan:' + tok), a = b.att || {};
    const att = { m: String(a.m || '').slice(0, 7), p: Math.max(0, Math.min(31, +a.p || 0)), x: Math.max(0, Math.min(31, +a.x || 0)), last: String(a.last || '').slice(0, 10), at: t };
    const row = await db.prepare('SELECT data FROM gym_plans WHERE code=? AND tok_hash=?').bind(code, th).first();
    let data = {}; if (row) { try { data = JSON.parse(row.data) || {}; } catch {} }
    data.me = data.me || {}; data.me.att = att;
    if (!row) return json({ ok: true, skipped: true }, 200, CORS);   /* only for members whose app already gets their gym details */
    await db.prepare('UPDATE gym_plans SET data=?, updated_at=? WHERE code=? AND tok_hash=?').bind(JSON.stringify(data), t, code, th).run();
    return json({ ok: true }, 200, CORS);
  }
  if (b.a === 'bio-add' || b.a === 'bio-del' || b.a === 'bio-list' || b.a === 'bio-pull') {
    const g = await owner(db, code, String(b.key || ''));
    if (!g) return json({ ok: false, error: 'not owner' }, 200, CORS);
    await bioSchema(db);
    const sn = String(b.sn || '').trim();
    if (b.a === 'bio-add') {
      if (!SN.test(sn)) return json({ ok: false, error: 'Check the serial number. It is on a sticker on the machine, or in Menu → System info.' }, 200, CORS);
      const ex = await db.prepare('SELECT code FROM bio_dev WHERE sn=?').bind(sn).first();
      if (ex && ex.code !== code) return json({ ok: false, error: 'This machine is linked to another gym. Ask KDN support.' }, 200, CORS);
      const n = await db.prepare('SELECT COUNT(*) AS n FROM bio_dev WHERE code=?').bind(code).first();
      if (!ex && n && n.n >= 10) return json({ ok: false, error: 'A gym can link up to 10 machines.' }, 200, CORS);
      await db.prepare('INSERT INTO bio_dev (sn,code,name,added_at) VALUES (?,?,?,?) ON CONFLICT(sn) DO UPDATE SET name=excluded.name').bind(sn, code, String(b.name || '').slice(0, 40), t).run();
      return json({ ok: true }, 200, CORS);
    }
    if (b.a === 'bio-del') { await db.prepare('DELETE FROM bio_dev WHERE sn=? AND code=?').bind(sn, code).run(); await db.prepare('DELETE FROM bio_punch WHERE sn=?').bind(sn).run(); return json({ ok: true }, 200, CORS); }
    const devs = (await db.prepare('SELECT sn, name, added_at, seen_at FROM bio_dev WHERE code=?').bind(code).all()).results || [];
    if (b.a === 'bio-list') return json({ ok: true, devices: devs }, 200, CORS);
    const since = Math.max(0, +b.since || 0), out = [];
    for (const d of devs) {
      const r = await db.prepare('SELECT id, sn, pin, ts FROM bio_punch WHERE sn=? AND id>? ORDER BY id LIMIT 1000').bind(d.sn, since).all();
      (r.results || []).forEach((x) => out.push(x));
    }
    return json({ ok: true, devices: devs, punches: out }, 200, CORS);
  }
  if (b.a === 'plan-get') {
    const tok = String(b.tok || ''); if (!TOK.test(tok)) return json({ ok: false, error: 'Check the link from your gym.' }, 200, CORS);
    if (!(await limit(db, request, 'gymplan', 400))) return json({ ok: false, error: 'Too many checks today. Try again tomorrow.' }, 200, CORS);
    const r = await db.prepare('SELECT p.name, p.data, p.updated_at, g.name AS gym FROM gym_plans p JOIN gym_codes g ON g.code=p.code WHERE p.code=? AND p.tok_hash=?').bind(code, await sha('plan:' + tok)).first();
    if (!r) {
      const pend = await db.prepare('SELECT q.id FROM gym_req_tok k JOIN gym_requests q ON q.id=k.id WHERE k.code=? AND k.tok_hash=?').bind(code, await sha('plan:' + tok)).first();
      if (pend) return json({ ok: false, pending: true, error: 'Waiting for your gym to approve your request.' }, 200, CORS);
      return json({ ok: false, gone: true, error: 'Your gym has not sent a plan yet, or this link is old. Ask your gym for a new link.' }, 200, CORS);
    }
    let data = {}; try { data = JSON.parse(r.data); } catch {}
    return json({ ok: true, gym: r.gym, name: r.name || '', data, at: r.updated_at }, 200, CORS);
  }
  return json({ ok: false, error: 'Unknown action' }, 200, CORS);
}

export const onRequestOptions = () => preflight();
