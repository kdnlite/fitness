import { buildMessage, smtpSend, cloudflareConnect } from './smtp.js';
// Shared helpers for KDN Fitness Pages Functions.

export const MONTHS = [1, 3, 6, 12];
export const PLANS = { ind: 'Individual', fam: 'Family', pro: 'Professional', gym: 'Gym Basic', gymp: 'Gym Pro', gyme: 'Gym Elite' };

export const DEFAULT_CONTENT = {
  // price/mrp are the 3-month prices; dur holds the price for 1, 3, 6 and 12 months
  plans: {
    ind: { price: 799, mrp: 999, per: 'About ₹9 a day', dur: { 1: 349, 3: 799, 6: 1449, 12: 2599 } },
    fam: { price: 1999, mrp: 2499, per: 'About ₹500 per person', dur: { 1: 799, 3: 1999, 6: 3599, 12: 6399 } },
    pro: { price: 4999, mrp: 6499, per: 'About ₹55 a day', dur: { 1: 1999, 3: 4999, 6: 8999, 12: 15999 } },
    gym: { price: 6399, mrp: 7999, per: 'Up to 600 members', dur: { 1: 2599, 3: 6399, 6: 11499, 12: 20499 } },
    gymp: { price: 10000, mrp: 12499, per: 'Up to 1,500 members and a gym website', dur: { 1: 3999, 3: 10000, 6: 17999, 12: 31999 } },
    gyme: { price: 15000, mrp: 18749, per: 'Unlimited members', dur: { 1: 5999, 3: 15000, 6: 26999, 12: 47999 } },
  },
  banner: { on: false, text: '', link: '' },
  signature: 'Team KDN Fitness\nsupport@kdnfitness.com',
};

export function json(data, status = 200, extra = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...extra },
  });
}

export const bad = (msg, status = 400) => json({ error: msg }, status);

// The Android app (Capacitor) loads its pages locally, so the public endpoints allow cross-origin reads.
export const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'GET, POST, OPTIONS', 'access-control-allow-headers': 'content-type' };
export const preflight = () => new Response(null, { status: 204, headers: { ...CORS, 'access-control-max-age': '86400' } });

export function now() { return Date.now(); }

export function cleanEmail(v) {
  const e = String(v || '').trim().toLowerCase();
  return /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(e) ? e : '';
}

// Refer a friend: a buyer may enter a member's KDN ID in the coupon box. Both get REFER_DAYS extra days.
export const REFER_DAYS = 7;
export async function referrer(db, code) {
  const c = String(code || '').trim().toUpperCase();
  if (!/^KDN-[A-Z0-9]{6}$/.test(c)) return null;
  const u = await db.prepare('SELECT * FROM users WHERE kdn_id=?').bind(c).first();
  return u && u.status === 'active' && u.valid_until && u.valid_until > Date.now() ? u : null;
}

export function newKdnId() {
  const abc = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const b = crypto.getRandomValues(new Uint8Array(6));
  return 'KDN-' + Array.from(b, (x) => abc[x % abc.length]).join('');
}

export function addMonths(fromMs, months) {
  const d = new Date(fromMs);
  d.setUTCMonth(d.getUTCMonth() + months);
  return d.getTime();
}

export async function getContent(db) {
  const row = await db.prepare("SELECT value FROM settings WHERE key='content'").first();
  let saved = {};
  try { saved = row ? JSON.parse(row.value) : {}; } catch { saved = {}; }
  const c = structuredClone(DEFAULT_CONTENT);
  if (saved.plans) for (const k of Object.keys(c.plans)) { const d = c.plans[k].dur; Object.assign(c.plans[k], saved.plans[k] || {}); c.plans[k].dur = Object.assign({}, d, (saved.plans[k] || {}).dur || {}); }
  if (saved.banner) Object.assign(c.banner, saved.banner);
  if (typeof saved.signature === 'string') c.signature = saved.signature;
  return c;
}

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// Plain text -> branded, simple HTML email.
export function mailHtml(text) {
  const body = esc(text).replace(/\r?\n/g, '<br>');
  return `<!doctype html><html><body style="margin:0;background:#f4f4f2;padding:24px 12px;font-family:Arial,Helvetica,sans-serif;color:#1b1b1b">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td align="center">
<table role="presentation" width="100%" style="max-width:560px;background:#ffffff;border-radius:10px;overflow:hidden" cellspacing="0" cellpadding="0">
<tr><td style="background:#0b0b0b;padding:16px 22px;color:#d4af37;font-weight:bold;font-size:20px;letter-spacing:2px">KDN FITNESS</td></tr>
<tr><td style="padding:22px;font-size:15px;line-height:1.6">${body}</td></tr>
<tr><td style="padding:14px 22px;border-top:1px solid #eee;font-size:12px;color:#888">KDN Fitness · kdnfitness.com</td></tr>
</table></td></tr></table></body></html>`;
}

// Send through Resend and log it in the messages table.
const RESEND_RE = /^re_[A-Za-z0-9_]{8,}$/;

// The Resend key can come from Cloudflare (RESEND_API_KEY) or be pasted in the admin panel (stored in D1).
export async function resendKey(env) {
  const fromEnv = String(env.RESEND_API_KEY || '').replace(/\s+/g, '');
  if (RESEND_RE.test(fromEnv)) return fromEnv;
  if (env.DB) {
    const row = await env.DB.prepare("SELECT value FROM settings WHERE key='resend_key'").first();
    const k = row ? String(JSON.parse(row.value) || '') : '';
    if (RESEND_RE.test(k)) return k;
  }
  return fromEnv ? 'invalid' : '';
}

export async function setResendKey(env, key) {
  const k = String(key || '').replace(/\s+/g, '');
  if (!RESEND_RE.test(k)) throw new Error('That is not a Resend key. It should start with re_ — copy it again from resend.com.');
  await env.DB.prepare("INSERT INTO settings (key,value) VALUES ('resend_key',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value").bind(JSON.stringify(k)).run();
  return k;
}

export async function mailReady(env) {
  const k = await resendKey(env);
  return (k && k !== 'invalid') || !!env.SMTP_PASSWORD;
}

// Send from support@kdnfitness.com and log it in the messages table.
// Preferred: Resend (RESEND_API_KEY). Fallback: an SMTP mailbox (SMTP_PASSWORD) that is not on Cloudflare's network.
export async function sendMail(env, { to, subject, text, inReplyTo, references }, opts = {}) {
  const from = env.MAIL_FROM || 'KDN Fitness <support@kdnfitness.com>';
  const replyTo = env.MAIL_REPLY_TO || 'support@kdnfitness.com';
  const user = env.SMTP_USER || 'support@kdnfitness.com';
  let status = 'sent', error = null, messageId = null;
  try {
    const rkey = await resendKey(env);
    if (rkey === 'invalid') throw new Error('The mail key is not valid. Open the Website tab and paste your Resend key (it starts with re_).');
    if (rkey) {
      const headers = {};
      if (inReplyTo) { headers['In-Reply-To'] = inReplyTo; headers['References'] = references || inReplyTo; }
      const r = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { authorization: `Bearer ${rkey}`, 'content-type': 'application/json' },
        body: JSON.stringify({ from, to: [to], subject, text, html: mailHtml(text), reply_to: replyTo, headers }),
      });
      const out = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(out.message || out.error || `Resend error ${r.status}`);
      messageId = out.id ? `resend-${out.id}` : null;
    } else if (env.SMTP_PASSWORD) {
      messageId = `<${crypto.randomUUID()}@kdnfitness.com>`;
      const raw = buildMessage({ from, to, subject, text, html: mailHtml(text), replyTo, inReplyTo, references, messageId });
      await smtpSend({
        host: env.SMTP_HOST || 'smtp.hostinger.com', port: Number(env.SMTP_PORT || 465),
        user, pass: env.SMTP_PASSWORD, from: user, to, raw,
        connectFn: opts.connectFn || cloudflareConnect,
      });
    } else {
      throw new Error('Sending is not set up yet. Open the Website tab and paste your Resend key.');
    }
  } catch (e) {
    status = 'failed'; error = e && e.message ? e.message : String(e); messageId = null;
  }
  const res = await env.DB.prepare(
    `INSERT INTO messages (direction,message_id,in_reply_to,peer_email,subject,text_body,html_body,is_read,status,error,created_at)
     VALUES ('out',?,?,?,?,?,?,1,?,?,?)`
  ).bind(messageId, inReplyTo || null, to, subject, text, null, status, error, now()).run();
  return { ok: status === 'sent', error, id: res.meta?.last_row_id };
}

// Create or extend a subscription. Returns the user row.
export async function activate(env, { email, name, plan, months = 3, days = 0 }) {
  const t = now();
  let u = await env.DB.prepare('SELECT * FROM users WHERE email=?').bind(email).first();
  const base = u && u.valid_until && u.valid_until > t ? u.valid_until : t;
  let until = months ? addMonths(base, months) : base;
  if (days) until += days * 86400000;
  if (u) {
    await env.DB.prepare('UPDATE users SET plan=?, status=\'active\', valid_until=?, name=COALESCE(?,name), updated_at=? WHERE id=?')
      .bind(plan || u.plan, until, name || null, t, u.id).run();
  } else {
    await env.DB.prepare('INSERT INTO users (email,name,kdn_id,plan,status,valid_until,created_at,updated_at) VALUES (?,?,?,?,\'active\',?,?,?)')
      .bind(email, name || null, newKdnId(), plan || 'ind', until, t, t).run();
  }
  return env.DB.prepare('SELECT * FROM users WHERE email=?').bind(email).first();
}

export function welcomeText(u, sig) {
  const d = new Date(u.valid_until).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' });
  return `Hello${u.name ? ' ' + u.name : ''},

Thank you for joining KDN Fitness. Your ${PLANS[u.plan] || ''} plan is now active.

Your KDN ID: ${u.kdn_id}
Valid until: ${d}

Keep this email safe. If you need any help, just reply to this email.

${sig}`;
}

// ---- Cloudflare Access JWT check ----
let jwksCache = { at: 0, keys: [] };

function b64urlBytes(s) {
  s = s.replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(s + '='.repeat((4 - (s.length % 4)) % 4));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

export async function accessUser(request, env) {
  const team = (env.ACCESS_TEAM_DOMAIN || '').replace(/^https?:\/\//, '').replace(/\/$/, '');
  const aud = env.ACCESS_AUD;
  const allowed = String(env.ADMIN_EMAILS || '').toLowerCase().split(/[\s,]+/).filter(Boolean);
  if (!team || !aud || !allowed.length) return { error: 'Admin is not set up yet: ACCESS_TEAM_DOMAIN, ACCESS_AUD and ADMIN_EMAILS must be set.' };
  const token = request.headers.get('cf-access-jwt-assertion');
  if (!token) return { error: 'Not signed in through Cloudflare Access.' };
  const [h, p, s] = token.split('.');
  if (!h || !p || !s) return { error: 'Bad token.' };
  let header, payload;
  try {
    header = JSON.parse(new TextDecoder().decode(b64urlBytes(h)));
    payload = JSON.parse(new TextDecoder().decode(b64urlBytes(p)));
  } catch { return { error: 'Bad token.' }; }
  if (Date.now() - jwksCache.at > 3600000 || !jwksCache.keys.find((k) => k.kid === header.kid)) {
    const r = await fetch(`https://${team}/cdn-cgi/access/certs`);
    const j = await r.json();
    jwksCache = { at: Date.now(), keys: j.keys || [] };
  }
  const jwk = jwksCache.keys.find((k) => k.kid === header.kid);
  if (!jwk) return { error: 'Unknown signing key.' };
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64urlBytes(s), new TextEncoder().encode(`${h}.${p}`));
  if (!ok) return { error: 'Invalid signature.' };
  const auds = Array.isArray(payload.aud) ? payload.aud : [payload.aud];
  if (!auds.includes(aud)) return { error: 'Wrong audience.' };
  if (payload.iss !== `https://${team}`) return { error: 'Wrong issuer.' };
  if (!payload.exp || payload.exp * 1000 < Date.now()) return { error: 'Session expired. Reload the page.' };
  const email = String(payload.email || '').toLowerCase();
  if (!allowed.includes(email)) return { error: `${email || 'This account'} is not an admin.` };
  return { email };
}

// Tables are created automatically on first use (same as db/schema.sql).
const SCHEMA = [
  "CREATE TABLE IF NOT EXISTS messages ( id INTEGER PRIMARY KEY AUTOINCREMENT, direction TEXT NOT NULL, message_id TEXT, in_reply_to TEXT, peer_email TEXT NOT NULL, peer_name TEXT, subject TEXT, text_body TEXT, html_body TEXT, attachments TEXT, is_read INTEGER NOT NULL DEFAULT 0, status TEXT, error TEXT, created_at INTEGER NOT NULL )",
  "CREATE INDEX IF NOT EXISTS idx_messages_peer ON messages(peer_email, created_at)",
  "CREATE INDEX IF NOT EXISTS idx_messages_dir ON messages(direction, created_at)",
  "CREATE UNIQUE INDEX IF NOT EXISTS idx_messages_mid ON messages(message_id) WHERE message_id IS NOT NULL",
  "CREATE TABLE IF NOT EXISTS users ( id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT NOT NULL UNIQUE, name TEXT, kdn_id TEXT NOT NULL UNIQUE, plan TEXT NOT NULL DEFAULT 'ind', status TEXT NOT NULL DEFAULT 'active', valid_until INTEGER, notes TEXT, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL )",
  "CREATE TABLE IF NOT EXISTS payments ( id INTEGER PRIMARY KEY AUTOINCREMENT, ref TEXT UNIQUE, source TEXT NOT NULL, email TEXT, plan TEXT, amount INTEGER NOT NULL, currency TEXT NOT NULL DEFAULT 'INR', status TEXT NOT NULL, method TEXT, coupon TEXT, note TEXT, created_at INTEGER NOT NULL )",
  "CREATE INDEX IF NOT EXISTS idx_payments_time ON payments(created_at)",
  "CREATE TABLE IF NOT EXISTS coupons ( code TEXT PRIMARY KEY, kind TEXT NOT NULL, value INTEGER NOT NULL, plan TEXT, max_uses INTEGER, used INTEGER NOT NULL DEFAULT 0, expires_at INTEGER, active INTEGER NOT NULL DEFAULT 1, note TEXT, created_at INTEGER NOT NULL )",
  "CREATE TABLE IF NOT EXISTS settings ( key TEXT PRIMARY KEY, value TEXT NOT NULL )",
  "CREATE TABLE IF NOT EXISTS ai_use ( day TEXT NOT NULL, who TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (day, who) )",
  "CREATE TABLE IF NOT EXISTS visits ( day TEXT NOT NULL, kind TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (day, kind) )",
  "CREATE TABLE IF NOT EXISTS gym_codes ( code TEXT PRIMARY KEY, name TEXT NOT NULL, city TEXT, key_hash TEXT NOT NULL, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL )",
  "CREATE TABLE IF NOT EXISTS gym_requests ( id INTEGER PRIMARY KEY AUTOINCREMENT, code TEXT NOT NULL, kind TEXT NOT NULL, name TEXT NOT NULL, mobile TEXT NOT NULL, note TEXT, created_at INTEGER NOT NULL )",
  "CREATE INDEX IF NOT EXISTS idx_gym_requests_code ON gym_requests(code, created_at)",
  "CREATE TABLE IF NOT EXISTS gym_pages ( slug TEXT PRIMARY KEY, code TEXT NOT NULL, data TEXT NOT NULL, pass_hash TEXT, pass_salt TEXT, tok_secret TEXT NOT NULL, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL )",
  "CREATE UNIQUE INDEX IF NOT EXISTS idx_gym_pages_code ON gym_pages(code)",
  "CREATE TABLE IF NOT EXISTS gym_photos ( slug TEXT NOT NULL, k TEXT NOT NULL, type TEXT NOT NULL, data BLOB NOT NULL, updated_at INTEGER NOT NULL, PRIMARY KEY (slug, k) )",
  "CREATE TABLE IF NOT EXISTS gads_links ( code TEXT PRIMARY KEY, refresh TEXT, email TEXT, cid TEXT, cname TEXT, cur TEXT, camp TEXT, camp_at INTEGER, end_at INTEGER, info TEXT, updated_at INTEGER NOT NULL )",
  "CREATE TABLE IF NOT EXISTS gym_plans ( code TEXT NOT NULL, tok_hash TEXT NOT NULL, name TEXT, data TEXT NOT NULL, updated_at INTEGER NOT NULL, PRIMARY KEY (code, tok_hash) )",
  "CREATE TABLE IF NOT EXISTS gym_req_tok ( id INTEGER PRIMARY KEY, code TEXT NOT NULL, tok TEXT NOT NULL, tok_hash TEXT NOT NULL )",
  "CREATE INDEX IF NOT EXISTS idx_gym_req_tok ON gym_req_tok(code, tok_hash)"
];
let schemaReady = null;
export function ensureSchema(db) {
  if (!schemaReady) schemaReady = db.batch(SCHEMA.map((s) => db.prepare(s))).catch((e) => { schemaReady = null; throw e; });
  return schemaReady;
}
