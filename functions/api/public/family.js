import { json, ensureSchema, CORS, preflight, cleanEmail, now } from '../../_lib/kdn.js';

// "Share with your parents": a Professional or Family plan owner gets one parents' code.
// The code opens "For your family" (gentle exercises, yoga and the care guide) on up to 2 of the parents' phones,
// for as long as the owner's plan is active.
//   POST {action:'code', email, kdn}           -> the owner's code (made once) and the phones using it
//   POST {action:'join', code, dev, label?}    -> a parent's phone joins (2 phones at most)
//   POST {action:'remove', email, kdn, dev}    -> the owner frees a phone's place
const MAXDEV = 2;
const PLANS_OK = ['pro', 'fam'];
const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

async function schema(db) {
  await db.prepare(`CREATE TABLE IF NOT EXISTS parent_codes (
    code TEXT PRIMARY KEY, kdn_id TEXT NOT NULL UNIQUE, devices TEXT NOT NULL DEFAULT '[]', created_at INTEGER NOT NULL)`).run();
}
function newCode() {
  const b = crypto.getRandomValues(new Uint8Array(6));
  return 'PAR-' + Array.from(b, (x) => ALPHA[x % ALPHA.length]).join('');
}
async function owner(db, b) {
  const kdn = String(b.kdn || '').trim().toUpperCase(), em = cleanEmail(b.email);
  if (!/^KDN-[A-Z0-9]{6}$/.test(kdn)) return null;
  const u = await db.prepare('SELECT * FROM users WHERE kdn_id=?').bind(kdn).first();
  if (!u || (em && u.email !== em) || (!em && !/@ios\.kdnfitness\.com$/.test(u.email))) return null;
  return u;
}
const active = (u) => u && u.status === 'active' && PLANS_OK.includes(u.plan) && u.valid_until > now();

export async function onRequestPost({ request, env }) {
  if (!env.DB) return json({ error: 'Unavailable' }, 503, CORS);
  await ensureSchema(env.DB); await schema(env.DB);
  let b = {}; try { b = await request.json(); } catch {}
  const db = env.DB, act = String(b.action || '');
  const no = (reason, x = {}) => json({ ok: false, reason, ...x }, 200, CORS);

  if (act === 'code' || act === 'remove') {
    const u = await owner(db, b);
    if (!u) return no('Log in with your email and KDN ID first.');
    if (!active(u)) return no('Sharing with parents comes with an active Professional or Family plan.');
    let row = await db.prepare('SELECT * FROM parent_codes WHERE kdn_id=?').bind(u.kdn_id).first();
    if (!row) {
      for (let i = 0; i < 5 && !row; i++) {
        const c = newCode();
        try { await db.prepare('INSERT INTO parent_codes (code,kdn_id,devices,created_at) VALUES (?,?,?,?)').bind(c, u.kdn_id, '[]', now()).run(); row = { code: c, devices: '[]' }; } catch {}
      }
      if (!row) return no('Could not make a code. Try again.');
    }
    let devs = JSON.parse(row.devices || '[]');
    if (act === 'remove') {
      devs = devs.map((d) => (d.id === String(b.dev || '') ? { id: d.id, off: 1 } : d));
      await db.prepare('UPDATE parent_codes SET devices=? WHERE code=?').bind(JSON.stringify(devs), row.code).run();
    }
    return json({ ok: true, code: row.code, max: MAXDEV, until: u.valid_until, devices: devs.filter((d) => !d.off).map((d) => ({ id: d.id, label: d.label || 'Phone', at: d.at })) }, 200, CORS);
  }

  if (act === 'join') {
    const code = String(b.code || '').trim().toUpperCase().replace(/\s+/g, '');
    const c2 = /^PAR-/.test(code) ? code : 'PAR-' + code;
    const dev = String(b.dev || '').replace(/[^a-z0-9]/gi, '').slice(0, 40);
    if (!/^PAR-[A-Z0-9]{6}$/.test(c2) || dev.length < 10) return no('Enter the parents’ code, for example PAR-AB12CD.');
    const row = await db.prepare('SELECT * FROM parent_codes WHERE code=?').bind(c2).first();
    if (!row) return no('This code is not right. Check it with your son or daughter.');
    const u = await db.prepare('SELECT * FROM users WHERE kdn_id=?').bind(row.kdn_id).first();
    if (!active(u)) return no('The plan that shares this code has ended. Ask your son or daughter to renew it.');
    const devs = JSON.parse(row.devices || '[]');
    const me = devs.find((d) => d.id === dev);
    if (me && me.off) return no('This phone was removed from the parents’ code.', { removed: true });
    if (!me) {
      if (devs.filter((d) => !d.off).length >= MAXDEV) return no('This code is already used on 2 phones. Ask your son or daughter to free a place in their app.');
      devs.push({ id: dev, label: String(b.label || '').slice(0, 40) || 'Phone', at: now() });
      await db.prepare('UPDATE parent_codes SET devices=? WHERE code=?').bind(JSON.stringify(devs), c2).run();
    }
    return json({ ok: true, code: c2, until: u.valid_until, by: (u.name || '').split(' ')[0] }, 200, CORS);
  }

  return no('Unknown request.');
}
export const onRequestOptions = () => preflight();
