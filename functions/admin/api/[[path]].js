import {
  json, bad, now, cleanEmail, PLANS, getContent, sendMail, activate, welcomeText, addMonths, mailReady, resendKey, setResendKey,
} from '../../_lib/kdn.js';
import { gadsCfg, setGadsCfg } from '../../_lib/gads.js';
import { ensureAgents, agentFitSales, agentGyms, newAgentCode, newActivationCode, sha256Hex } from '../../_lib/agents.js';

const DAY = 86400000;

async function body(request) {
  try { return await request.json(); } catch { return {}; }
}
const int = (v, d = null) => (v === '' || v == null || isNaN(+v) ? d : Math.round(+v));
const like = (q) => `%${String(q || '').trim().toLowerCase()}%`;

export async function onRequest(ctx) {
  const { request, env, params } = ctx;
  const db = env.DB;
  const path = Array.isArray(params.path) ? params.path : params.path ? [params.path] : [];
  const [res, id] = path;
  const m = request.method;
  const url = new URL(request.url);
  const q = url.searchParams;

  try {
    // ---------- who am I + dashboard ----------
    if (res === 'me' && m === 'GET') {
      return json({ email: ctx.data.admin, mailReady: await mailReady(env), razorpayReady: !!env.RAZORPAY_WEBHOOK_SECRET });
    }
    if (res === 'stats' && m === 'GET') {
      const t = now();
      const monthStart = new Date(new Date(t + 5.5 * 3600000).toISOString().slice(0, 7) + '-01T00:00:00+05:30').getTime();
      const [unread, active, expSoon, users, rev, pays] = await Promise.all([
        db.prepare("SELECT COUNT(*) n FROM messages WHERE direction='in' AND is_read=0").first(),
        db.prepare("SELECT COUNT(*) n FROM users WHERE status='active' AND valid_until>?").bind(t).first(),
        db.prepare("SELECT COUNT(*) n FROM users WHERE status='active' AND valid_until>? AND valid_until<?").bind(t, t + 7 * DAY).first(),
        db.prepare('SELECT COUNT(*) n FROM users').first(),
        db.prepare("SELECT COALESCE(SUM(amount),0) s FROM payments WHERE status IN ('captured','manual') AND created_at>=?").bind(monthStart).first(),
        db.prepare("SELECT COUNT(*) n FROM payments WHERE status IN ('captured','manual') AND created_at>=?").bind(monthStart).first(),
      ]);
      return json({ unread: unread.n, active: active.n, expiringSoon: expSoon.n, users: users.n, monthRevenue: rev.s, monthPayments: pays.n });
    }

    // ---------- dashboard report: visits funnel, sales, plans, coupons ----------
    if (res === 'report' && m === 'GET') {
      const days = Math.max(7, Math.min(90, int(q.get('days'), 30)));
      const IST = 5.5 * 3600000, t = now();
      const from = new Date(t + IST - (days - 1) * DAY).toISOString().slice(0, 10);
      const fromMs = new Date(from + 'T00:00:00+05:30').getTime();
      const [vis, pays, nus, plans, coupons, tot] = await Promise.all([
        db.prepare('SELECT day, kind, n FROM visits WHERE day>=?').bind(from).all(),
        db.prepare("SELECT created_at, amount, plan, coupon FROM payments WHERE status IN ('captured','manual') AND created_at>=?").bind(fromMs).all(),
        db.prepare('SELECT created_at FROM users WHERE created_at>=?').bind(fromMs).all(),
        db.prepare("SELECT plan, COUNT(*) n FROM users WHERE status='active' AND valid_until>? GROUP BY plan").bind(t).all(),
        db.prepare('SELECT code, kind, value, plan, used, max_uses, active FROM coupons ORDER BY used DESC LIMIT 12').all(),
        db.prepare("SELECT COALESCE(SUM(amount),0) s, COUNT(*) n FROM payments WHERE status IN ('captured','manual')").first(),
      ]);
      const D = {};
      for (let i = 0; i < days; i++) { const d = new Date(fromMs + IST + i * DAY).toISOString().slice(0, 10); D[d] = { d, visit: 0, start: 0, plan: 0, pay: 0, paid: 0, revenue: 0, users: 0 }; }
      const dayOf = (ms) => new Date(ms + IST).toISOString().slice(0, 10);
      for (const r of vis.results || []) if (D[r.day]) D[r.day][r.kind] = r.n;
      const byPlan = {}, byCoupon = {};
      for (const p of pays.results || []) {
        const d = D[dayOf(p.created_at)]; if (d) { d.paid++; d.revenue += p.amount; }
        byPlan[p.plan || 'ind'] = (byPlan[p.plan || 'ind'] || 0) + p.amount;
        if (p.coupon) byCoupon[p.coupon] = (byCoupon[p.coupon] || 0) + 1;
      }
      for (const u of nus.results || []) { const d = D[dayOf(u.created_at)]; if (d) d.users++; }
      const active = {}; for (const r of plans.results || []) active[r.plan] = r.n;
      return json({ days: Object.values(D), active, byPlan, byCoupon, coupons: coupons.results || [], allTime: { revenue: tot.s, payments: tot.n } });
    }

    // ---------- reported AI answers (see /api/public/ai-report) ----------
    if (res === 'ai-reports' && m === 'GET') {
      await db.prepare('CREATE TABLE IF NOT EXISTS ai_report (id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, reason TEXT NOT NULL, app TEXT, answer TEXT NOT NULL)').run();
      const r = await db.prepare('SELECT at, reason, app, answer FROM ai_report ORDER BY id DESC LIMIT 30').all();
      return json({ reports: r.results || [] });
    }

    // ---------- app errors (reported by the app and website, see /api/public/err) ----------
    if (res === 'errors' && m === 'GET') {
      await db.prepare('CREATE TABLE IF NOT EXISTS app_err (day TEXT NOT NULL, app TEXT NOT NULL, msg TEXT NOT NULL, stack TEXT, path TEXT, ver TEXT, n INTEGER NOT NULL DEFAULT 1, last_at INTEGER, PRIMARY KEY (day, app, msg))').run();
      const from = new Date(now() + 5.5 * 3600000 - 6 * DAY).toISOString().slice(0, 10);
      const r = await db.prepare('SELECT app, msg, MAX(stack) stack, MAX(path) path, MAX(ver) ver, SUM(n) n, MAX(last_at) last_at FROM app_err WHERE day>=? GROUP BY app, msg ORDER BY n DESC LIMIT 30').bind(from).all();
      return json({ errors: r.results || [] });
    }

    // ---------- mail ----------
    if (res === 'messages') {
      if (!id && m === 'GET') {
        const box = q.get('box') || 'in';
        const where = [], args = [];
        if (box === 'in' || box === 'out') { where.push('direction=?'); args.push(box); }
        if (box === 'unread') where.push("direction='in' AND is_read=0");
        if (q.get('q')) { where.push('(lower(peer_email) LIKE ? OR lower(COALESCE(peer_name,\'\')) LIKE ? OR lower(COALESCE(subject,\'\')) LIKE ?)'); args.push(like(q.get('q')), like(q.get('q')), like(q.get('q'))); }
        const page = Math.max(0, int(q.get('page'), 0));
        const rows = await db.prepare(
          `SELECT id,direction,peer_email,peer_name,subject,substr(COALESCE(text_body,''),1,160) snippet,is_read,status,created_at
           FROM messages ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY created_at DESC LIMIT 51 OFFSET ?`
        ).bind(...args, page * 50).all();
        return json({ items: rows.results.slice(0, 50), more: rows.results.length > 50 });
      }
      if (id && m === 'GET') {
        const msg = await db.prepare('SELECT * FROM messages WHERE id=?').bind(id).first();
        if (!msg) return bad('Message not found', 404);
        if (!msg.is_read) await db.prepare('UPDATE messages SET is_read=1 WHERE id=?').bind(id).run();
        const thread = await db.prepare(
          'SELECT id,direction,subject,text_body,html_body,attachments,status,error,created_at,peer_name FROM messages WHERE peer_email=? ORDER BY created_at ASC LIMIT 100'
        ).bind(msg.peer_email).all();
        const user = await db.prepare('SELECT id,kdn_id,plan,status,valid_until FROM users WHERE email=?').bind(msg.peer_email).first();
        return json({ message: { ...msg, is_read: 1 }, thread: thread.results, user });
      }
      if (id && m === 'PATCH') {
        const b = await body(request);
        await db.prepare('UPDATE messages SET is_read=? WHERE id=?').bind(b.read ? 1 : 0, id).run();
        return json({ ok: true });
      }
      if (id && m === 'DELETE') {
        await db.prepare('DELETE FROM messages WHERE id=?').bind(id).run();
        return json({ ok: true });
      }
    }

    if (res === 'send' && m === 'POST') {
      const b = await body(request);
      const to = cleanEmail(b.to);
      const subject = String(b.subject || '').trim();
      const text = String(b.text || '').trim();
      if (!to) return bad('Enter a valid email address.');
      if (!subject) return bad('Add a subject.');
      if (!text) return bad('Write a message.');
      let inReplyTo = null;
      if (b.replyToId) {
        const orig = await db.prepare('SELECT message_id FROM messages WHERE id=?').bind(b.replyToId).first();
        if (orig?.message_id && !orig.message_id.startsWith('resend-')) inReplyTo = orig.message_id;
      }
      const r = await sendMail(env, { to, subject, text, inReplyTo });
      return r.ok ? json({ ok: true, id: r.id }) : bad(`Not sent: ${r.error}`, 422);
    }

    // ---------- users ----------
    if (res === 'users') {
      if (!id && m === 'GET') {
        const where = [], args = [];
        const f = q.get('filter') || 'all', t = now();
        if (f === 'active') { where.push("status='active' AND valid_until>?"); args.push(t); }
        if (f === 'expiring') { where.push("status='active' AND valid_until>? AND valid_until<?"); args.push(t, t + 7 * DAY); }
        if (f === 'expired') { where.push("(status!='active' OR valid_until IS NULL OR valid_until<=?)"); args.push(t); }
        if (q.get('q')) { where.push("(lower(email) LIKE ? OR lower(COALESCE(name,'')) LIKE ? OR lower(kdn_id) LIKE ?)"); args.push(like(q.get('q')), like(q.get('q')), like(q.get('q'))); }
        const rows = await db.prepare(`SELECT * FROM users ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY updated_at DESC LIMIT 200`).bind(...args).all();
        return json({ items: rows.results });
      }
      if (!id && m === 'POST') {
        const b = await body(request);
        const email = cleanEmail(b.email);
        if (!email) return bad('Enter a valid email address.');
        if (b.plan && !PLANS[b.plan]) return bad('Unknown plan.');
        const exists = await db.prepare('SELECT id FROM users WHERE email=?').bind(email).first();
        if (exists) return bad('This email is already a user. Open it and use Extend.');
        const u = await activate(env, { email, name: String(b.name || '').trim() || null, plan: b.plan || 'ind', months: int(b.months, 3) });
        let mailed = null;
        if (b.sendWelcome) {
          const c = await getContent(db);
          mailed = await sendMail(env, { to: email, subject: 'Your KDN Fitness plan is active', text: welcomeText(u, c.signature) });
        }
        return json({ user: u, mailed: mailed ? mailed.ok : null, mailError: mailed?.error || null });
      }
      if (id && m === 'GET') {
        const u = await db.prepare('SELECT * FROM users WHERE id=?').bind(id).first();
        if (!u) return bad('User not found', 404);
        const pays = await db.prepare('SELECT * FROM payments WHERE email=? ORDER BY created_at DESC LIMIT 50').bind(u.email).all();
        return json({ user: u, payments: pays.results });
      }
      if (id && m === 'PATCH') {
        const b = await body(request);
        const u = await db.prepare('SELECT * FROM users WHERE id=?').bind(id).first();
        if (!u) return bad('User not found', 404);
        const t = now();
        let until = u.valid_until;
        if (b.validUntil) until = new Date(b.validUntil + 'T23:59:59+05:30').getTime();
        if (int(b.extendMonths)) until = addMonths(until && until > t ? until : t, int(b.extendMonths));
        if (int(b.extendDays)) until = (until && until > t ? until : t) + int(b.extendDays) * DAY;
        const plan = b.plan && PLANS[b.plan] ? b.plan : u.plan;
        const status = ['active', 'cancelled'].includes(b.status) ? b.status : u.status;
        await db.prepare('UPDATE users SET name=?, plan=?, status=?, valid_until=?, notes=?, updated_at=? WHERE id=?')
          .bind(b.name !== undefined ? String(b.name).trim() || null : u.name, plan, status, until, b.notes !== undefined ? String(b.notes) : u.notes, t, id).run();
        return json({ user: await db.prepare('SELECT * FROM users WHERE id=?').bind(id).first() });
      }
      if (id && m === 'DELETE') {
        await db.prepare('DELETE FROM users WHERE id=?').bind(id).run();
        return json({ ok: true });
      }
    }

    // ---------- payments ----------
    if (res === 'payments') {
      if (m === 'GET') {
        const where = [], args = [];
        if (q.get('q')) { where.push("(lower(COALESCE(email,'')) LIKE ? OR lower(COALESCE(ref,'')) LIKE ?)"); args.push(like(q.get('q')), like(q.get('q'))); }
        const rows = await db.prepare(`SELECT * FROM payments ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY created_at DESC LIMIT 200`).bind(...args).all();
        return json({ items: rows.results });
      }
      if (m === 'POST') {
        // Manual entry, e.g. a direct UPI transfer. Optionally activates the plan.
        const b = await body(request);
        const email = cleanEmail(b.email);
        const amount = int(b.amount);
        if (!email) return bad('Enter a valid email address.');
        if (!amount || amount < 0) return bad('Enter the amount in rupees.');
        if (b.plan && !PLANS[b.plan]) return bad('Unknown plan.');
        const months = [1, 3, 6, 12].includes(Number(b.months)) ? Number(b.months) : 3;
        const ref = String(b.ref || '').trim() || `manual-${now()}`;
        await ensureAgents(db);
        let agent = String(b.agent || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
        if (agent && !(await db.prepare('SELECT 1 FROM agents WHERE code=?').bind(agent).first())) return bad('No agent has the code ' + agent + '.');
        try {
          await db.prepare("INSERT INTO payments (ref,source,email,plan,amount,status,method,note,agent_code,created_at) VALUES (?, 'manual', ?, ?, ?, 'manual', ?, ?, ?, ?)")
            .bind(ref, email, b.plan || null, amount * 100, String(b.method || 'UPI'), String(b.note || '') || null, agent || null, now()).run();
        } catch (e) {
          if (String(e).includes('UNIQUE')) return bad('A payment with this reference already exists.');
          throw e;
        }
        let user = null, mailed = null;
        if (b.activate) {
          user = await activate(env, { email, name: String(b.name || '').trim().slice(0, 60) || null, plan: b.plan || 'ind', months });
          if (b.sendWelcome) {
            const c = await getContent(db);
            mailed = await sendMail(env, { to: email, subject: 'Your KDN Fitness plan is active', text: welcomeText(user, c.signature) });
          }
        }
        return json({ ok: true, user, mailed: mailed ? mailed.ok : null, mailError: mailed?.error || null });
      }
    }

    // ---------- coupons ----------
    if (res === 'coupons') {
      if (!id && m === 'GET') {
        const rows = await db.prepare('SELECT * FROM coupons ORDER BY created_at DESC').all();
        return json({ items: rows.results });
      }
      if (!id && m === 'POST') {
        const b = await body(request);
        const code = String(b.code || '').trim().toLowerCase();
        if (!/^[a-z0-9_-]{3,32}$/.test(code)) return bad('Code: 3–32 letters, numbers, - or _.');
        if (!['percent', 'flat', 'days'].includes(b.kind)) return bad('Pick a coupon type.');
        const value = int(b.value);
        if (!value || value < 1 || (b.kind === 'percent' && value > 100)) return bad('Enter a valid value.');
        if (b.plan && !PLANS[b.plan]) return bad('Unknown plan.');
        const exp = b.expires ? new Date(b.expires + 'T23:59:59+05:30').getTime() : null;
        try {
          await db.prepare('INSERT INTO coupons (code,kind,value,plan,max_uses,expires_at,active,note,created_at) VALUES (?,?,?,?,?,?,1,?,?)')
            .bind(code, b.kind, value, b.plan || null, int(b.maxUses), exp, String(b.note || '') || null, now()).run();
        } catch (e) {
          if (String(e).includes('UNIQUE') || String(e).includes('PRIMARY')) return bad('This code already exists.');
          throw e;
        }
        return json({ ok: true });
      }
      if (id && m === 'PATCH') {
        const b = await body(request);
        await db.prepare('UPDATE coupons SET active=? WHERE code=?').bind(b.active ? 1 : 0, decodeURIComponent(id)).run();
        return json({ ok: true });
      }
      if (id && m === 'DELETE') {
        await db.prepare('DELETE FROM coupons WHERE code=?').bind(decodeURIComponent(id)).run();
        return json({ ok: true });
      }
    }

    // ---------- website content ----------
    if (res === 'gadskey') {
      if (m === 'GET') { const c = await gadsCfg(env); return json({ set: !!c, hint: c ? c.id.slice(0, 10) + '…' : null }); }
      if (m === 'PUT') { const b = await body(request); try { const c = await setGadsCfg(env, b); return json({ set: true, hint: c.id.slice(0, 10) + '…' }); } catch (e) { return bad(e.message); } }
    }
    if (res === 'mailkey') {
      if (m === 'GET') {
        const k = await resendKey(env);
        return json({ set: !!k && k !== 'invalid', hint: k && k !== 'invalid' ? k.slice(0, 6) + '…' + k.slice(-4) : null });
      }
      if (m === 'PUT') {
        const b = await body(request);
        try { const k = await setResendKey(env, b.key); return json({ set: true, hint: k.slice(0, 6) + '…' + k.slice(-4) }); }
        catch (e) { return bad(e.message); }
      }
    }

    if (res === 'content') {
      if (m === 'GET') return json(await getContent(db));
      if (m === 'PUT') {
        const b = await body(request);
        const c = await getContent(db);
        for (const k of Object.keys(c.plans)) {
          const p = b.plans?.[k];
          if (!p) continue;
          const price = int(p.price), mrp = int(p.mrp);
          if (!price || price < 1) return bad(`${PLANS[k]}: enter a price.`);
          c.plans[k] = { ...c.plans[k], price, mrp: mrp && mrp > price ? mrp : null, per: String(p.per || '').slice(0, 80), dur: { ...(c.plans[k].dur || {}), 3: price } };
        }
        if (b.banner) {
          const link = String(b.banner.link || '').trim();
          if (link && !/^https:\/\//.test(link) && !link.startsWith('/')) return bad('Banner link must start with https:// or /');
          c.banner = { on: !!b.banner.on, text: String(b.banner.text || '').slice(0, 200), link };
        }
        if (typeof b.signature === 'string') c.signature = b.signature.slice(0, 500);
        await db.prepare("INSERT INTO settings (key,value) VALUES ('content',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value").bind(JSON.stringify(c)).run();
        return json(c);
      }
    }

    // ---------- agents ----------
    if (res === 'agents') {
      await ensureAgents(db);
      const actMail = (a, act) => 'Hello ' + (a.name || '') + ',\n\nYou are now a KDN Fitness agent.\n\nYour agent code: ' + a.code + '\nGive this code to every gym you sign up. They type it in Gym Manager (Gym profile, Agent code), and the gym shows up on your dashboard.\n\nOpen https://kdnfitness.com/agent and choose "First time? Use activation code".\nEmail: ' + a.email + '\nActivation code: ' + act + '\n\nYou will choose your own password there. After that you can log in with your email or username and password, or with Sign in with Google using this same email.\n\nKDN Fitness';
      if (!id && m === 'GET') {
        const rows = (await db.prepare('SELECT a.code,a.email,a.username,a.name,a.phone,a.photo,a.status,a.last_login,a.created_at,(a.pass_hash IS NOT NULL) AS has_pw,(SELECT COUNT(*) FROM agent_gyms g WHERE g.agent_code=a.code) AS gyms,(SELECT COUNT(*) FROM payments p WHERE p.agent_code=a.code AND p.plan IN (\'ind\',\'fam\',\'pro\') AND p.status IN (\'captured\',\'manual\')) AS fits FROM agents a ORDER BY a.created_at DESC').all()).results || [];
        return json({ items: rows });
      }
      if (!id && m === 'POST') {
        const b = await body(request);
        const email = cleanEmail(b.email);
        if (!email) return bad('Enter the agent\'s email.');
        const name = String(b.name || '').trim().slice(0, 60);
        if (!name) return bad('Enter the agent\'s name.');
        const username = String(b.username || '').trim().toLowerCase().replace(/[^a-z0-9._-]/g, '').slice(0, 30) || null;
        if (await db.prepare('SELECT 1 FROM agents WHERE email=?').bind(email).first()) return bad('An agent with this email already exists.');
        if (username && await db.prepare('SELECT 1 FROM agents WHERE lower(username)=?').bind(username).first()) return bad('This username is taken.');
        let code = newAgentCode();
        while (await db.prepare('SELECT 1 FROM agents WHERE code=?').bind(code).first()) code = newAgentCode();
        const act = newActivationCode(), t = now();
        await db.prepare('INSERT INTO agents (code,email,username,name,phone,act_hash,status,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?)')
          .bind(code, email, username, name, String(b.phone || '').replace(/[^\d+]/g, '').slice(0, 18), await sha256Hex('kdn-agent-act:' + act.replace(/-/g, '')), 'active', t, t).run();
        let mailed = false;
        if (await mailReady(env)) { try { mailed = (await sendMail(env, { to: email, subject: 'Your KDN agent code and activation code', text: actMail({ name, code, email }, act) })).ok !== false; } catch {} }
        return json({ ok: true, code, activation: act, mailed });
      }
      if (id === 'message' && m === 'POST') {
        const b = await body(request);
        const text = String(b.body || '').trim().slice(0, 1500), title = String(b.title || '').trim().slice(0, 80);
        if (!text) return bad('Write the message.');
        let target = String(b.to || 'all').toUpperCase();
        if (target !== 'ALL') { if (!(await db.prepare('SELECT 1 FROM agents WHERE code=?').bind(target).first())) return bad('Agent not found.', 404); }
        else target = 'all';
        await db.prepare('INSERT INTO agent_msgs (target,title,body,created_at) VALUES (?,?,?,?)').bind(target, title || null, text, now()).run();
        return json({ ok: true });
      }
      if (id === 'messages' && m === 'GET') {
        const rows = (await db.prepare("SELECT m.*, (SELECT COUNT(*) FROM agent_msg_seen s WHERE s.msg_id=m.id) AS seen FROM agent_msgs m ORDER BY m.id DESC LIMIT 50").all()).results || [];
        return json({ items: rows });
      }
      if (id) {
        const a = await db.prepare('SELECT * FROM agents WHERE code=?').bind(String(id).toUpperCase()).first();
        if (!a) return bad('Agent not found.', 404);
        if (m === 'GET') {
          return json({ agent: { code: a.code, email: a.email, username: a.username, name: a.name, phone: a.phone, photo: a.photo || '', status: a.status, last_login: a.last_login, created_at: a.created_at, has_pw: !!a.pass_hash, waiting: !!a.act_hash }, gyms: await agentGyms(db, a.code), fit: await agentFitSales(db, a.code) });
        }
        if (m === 'PATCH') {
          const b = await body(request);
          if (b.status === 'active' || b.status === 'paused') await db.prepare('UPDATE agents SET status=?, updated_at=? WHERE code=?').bind(b.status, now(), a.code).run();
          if (typeof b.name === 'string' || typeof b.phone === 'string') await db.prepare('UPDATE agents SET name=COALESCE(?,name), phone=COALESCE(?,phone), updated_at=? WHERE code=?').bind(typeof b.name === 'string' ? b.name.trim().slice(0, 60) : null, typeof b.phone === 'string' ? b.phone.replace(/[^\d+]/g, '').slice(0, 18) : null, now(), a.code).run();
          if (b.newActivation) {
            const act = newActivationCode();
            await db.prepare('UPDATE agents SET act_hash=?, pass_hash=NULL, pass_salt=NULL, updated_at=? WHERE code=?').bind(await sha256Hex('kdn-agent-act:' + act.replace(/-/g, '')), now(), a.code).run();
            let mailed = false;
            if (await mailReady(env)) { try { mailed = (await sendMail(env, { to: a.email, subject: 'Your new KDN activation code', text: actMail(a, act) })).ok !== false; } catch {} }
            return json({ ok: true, activation: act, mailed });
          }
          return json({ ok: true });
        }
      }
    }

    return bad('Not found', 404);
  } catch (e) {
    return bad('Server error: ' + (e && e.message ? e.message : String(e)), 500);
  }
}

