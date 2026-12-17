import { json, ensureSchema, CORS, preflight, cleanEmail, now } from '../../_lib/kdn.js';

// "Share with your parents": a Professional or Family plan owner activates family sharing and gets two codes,
// one For Mom and one For Dad. Each code works on one phone, for as long as the owner's plan is active.
//   POST {action:'codes', email, kdn, make?}      -> the owner's codes (made when make is true) and which phones use them
//   POST {action:'renew', email, kdn, slot}       -> a new code for that slot (the old one and its phone stop working)
//   POST {action:'join', code, dev, label?}       -> a parent's phone joins with its code
const SLOTS = ['mom', 'dad', 'sib'];
const PLANS_OK = ['pro', 'fam'];
const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

async function schema(db) {
  await db.prepare(`CREATE TABLE IF NOT EXISTS family_codes (
    code TEXT PRIMARY KEY, kdn_id TEXT NOT NULL, slot TEXT NOT NULL, device TEXT, label TEXT, joined_at INTEGER,
    created_at INTEGER NOT NULL, off INTEGER NOT NULL DEFAULT 0)`).run();
  await db.prepare('CREATE INDEX IF NOT EXISTS family_codes_kdn ON family_codes (kdn_id, slot, off)').run();
  await db.prepare(`CREATE TABLE IF NOT EXISTS family_owners (
    own TEXT PRIMARY KEY, plan TEXT NOT NULL, valid_until INTEGER NOT NULL, name TEXT, created_at INTEGER NOT NULL)`).run();
}
function newCode() {
  const b = crypto.getRandomValues(new Uint8Array(6));
  return 'FAM-' + Array.from(b, (x) => ALPHA[x % ALPHA.length]).join('');
}
// The owner is a KDN account (email + KDN ID) or, for a plan opened on this phone without an account
// (for example with a coupon), the phone's own owner token with the plan and end date it reports.
async function owner(db, b) {
  const own = String(b.own || '').replace(/[^a-f0-9]/g, '');
  if (!b.kdn && own.length >= 20) {
    const plan = String(b.plan || ''), until = Math.min(Number(b.until) || 0, now() + 400 * 86400000);
    if (PLANS_OK.includes(plan) && until > now()) {
      await db.prepare(`INSERT INTO family_owners (own,plan,valid_until,name,created_at) VALUES (?,?,?,?,?)
        ON CONFLICT(own) DO UPDATE SET plan=excluded.plan, valid_until=excluded.valid_until, name=COALESCE(excluded.name,name)`)
        .bind(own, plan, until, String(b.name || '').slice(0, 60) || null, now()).run();
    }
    const r = await db.prepare('SELECT * FROM family_owners WHERE own=?').bind(own).first();
    return r ? { kdn_id: 'OWN:' + own, plan: r.plan, valid_until: r.valid_until, status: 'active', name: r.name || '' } : null;
  }
  const kdn = String(b.kdn || '').trim().toUpperCase(), em = cleanEmail(b.email);
  if (!/^KDN-[A-Z0-9]{6}$/.test(kdn)) return null;
  const u = await db.prepare('SELECT * FROM users WHERE kdn_id=?').bind(kdn).first();
  if (!u || (em && u.email !== em) || (!em && !/@ios\.kdnfitness\.com$/.test(u.email))) return null;
  return u;
}
const active = (u) => u && u.status === 'active' && PLANS_OK.includes(u.plan) && u.valid_until > now();
async function make(db, kdn, slot) {
  for (let i = 0; i < 6; i++) {
    const c = newCode();
    try { await db.prepare('INSERT INTO family_codes (code,kdn_id,slot,created_at) VALUES (?,?,?,?)').bind(c, kdn, slot, now()).run(); return c; } catch {}
  }
  return null;
}
async function list(db, kdn) {
  const r = await db.prepare('SELECT * FROM family_codes WHERE kdn_id=? AND off=0').bind(kdn).all();
  const out = {};
  (r.results || []).forEach((x) => { out[x.slot] = { code: x.code, used: !!x.device, label: x.label || '', at: x.joined_at || 0 }; });
  return out;
}

export async function onRequestPost({ request, env }) {
  if (!env.DB) return json({ error: 'Unavailable' }, 503, CORS);
  await ensureSchema(env.DB); await schema(env.DB);
  let b = {}; try { b = await request.json(); } catch {}
  const db = env.DB, act = String(b.action || '');
  const no = (reason, x = {}) => json({ ok: false, reason, ...x }, 200, CORS);

  if (act === 'codes' || act === 'renew') {
    const u = await owner(db, b);
    if (!u) return no('Family sharing comes with an active Professional or Family plan.');
    if (!active(u)) return no('Family sharing comes with an active Professional or Family plan.');
    if (act === 'renew') {
      const slot = String(b.slot || '');
      if (!SLOTS.includes(slot)) return no('Unknown family member.');
      await db.prepare('UPDATE family_codes SET off=1 WHERE kdn_id=? AND slot=? AND off=0').bind(u.kdn_id, slot).run();
      await make(db, u.kdn_id, slot);
    }
    let codes = await list(db, u.kdn_id);
    if (b.make) {
      for (const s of SLOTS) if (!codes[s]) await make(db, u.kdn_id, s);
      codes = await list(db, u.kdn_id);
    }
    return json({ ok: true, active: !!Object.keys(codes).length, codes, until: u.valid_until }, 200, CORS);
  }

  if (act === 'join') {
    let code = String(b.code || '').trim().toUpperCase().replace(/\s+/g, '');
    if (/^[A-Z0-9]{6}$/.test(code)) code = 'FAM-' + code;
    const dev = String(b.dev || '').replace(/[^a-z0-9]/gi, '').slice(0, 40);
    if (!/^FAM-[A-Z0-9]{6}$/.test(code) || dev.length < 10) return no('Enter the family code, for example FAM-AB12CD.');
    const row = await db.prepare('SELECT * FROM family_codes WHERE code=?').bind(code).first();
    if (!row) return no('This code is not right. Check it with your son or daughter.');
    if (row.off) return no('This code was changed. Ask your son or daughter for the new one.', { removed: true });
    const u = /^OWN:/.test(row.kdn_id)
      ? await db.prepare("SELECT 'active' AS status, plan, valid_until, name FROM family_owners WHERE own=?").bind(row.kdn_id.slice(4)).first()
      : await db.prepare('SELECT * FROM users WHERE kdn_id=?').bind(row.kdn_id).first();
    if (!active(u)) return no('The plan that shares this code has ended. Ask your son or daughter to renew it.');
    if (row.device && row.device !== dev) return no('This code is already used on another phone. Ask your son or daughter for a new code.');
    if (!row.device) await db.prepare('UPDATE family_codes SET device=?, label=?, joined_at=? WHERE code=?').bind(dev, String(b.label || 'Phone').slice(0, 40), now(), code).run();
    return json({ ok: true, code, slot: row.slot, until: u.valid_until, by: (u.name || '').split(' ')[0] }, 200, CORS);
  }

  return no('Unknown request.');
}
export const onRequestOptions = () => preflight();
