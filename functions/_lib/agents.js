import { getContent } from './kdn.js';

// KDN agents: people who visit gyms and sell KDN Gym Manager plans.
// The admin creates an agent; the agent gets an agent code (given to gyms) and a one-time
// activation code (used once to set a password). Gyms type the agent code in Gym Manager setup,
// which links the gym to that agent's dashboard at kdnfitness.com/agent.

export const GOOGLE_CLIENT_ID = '313104349880-mp8sa7pg0j2ijb97m1ae4h0l7n2ok90c.apps.googleusercontent.com';
const enc = new TextEncoder();

let ready = false;
export async function ensureAgents(db) {
  if (ready) return;
  await db.batch([
    db.prepare('CREATE TABLE IF NOT EXISTS agents ( code TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE, username TEXT UNIQUE, name TEXT, phone TEXT, pass_hash TEXT, pass_salt TEXT, act_hash TEXT, status TEXT NOT NULL DEFAULT \'active\', last_login INTEGER, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL )'),
    db.prepare('CREATE TABLE IF NOT EXISTS agent_gyms ( dev TEXT PRIMARY KEY, agent_code TEXT NOT NULL, kdn TEXT, name TEXT, address TEXT, phone TEXT, phone2 TEXT, email TEXT, app_plan TEXT, app_until INTEGER, history TEXT, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL )'),
    db.prepare('CREATE INDEX IF NOT EXISTS idx_agent_gyms_agent ON agent_gyms(agent_code, updated_at)'),
    db.prepare('CREATE TABLE IF NOT EXISTS agent_msgs ( id INTEGER PRIMARY KEY AUTOINCREMENT, target TEXT NOT NULL, title TEXT, body TEXT NOT NULL, created_at INTEGER NOT NULL )'),
    db.prepare('CREATE TABLE IF NOT EXISTS agent_msg_seen ( msg_id INTEGER NOT NULL, agent_code TEXT NOT NULL, seen_at INTEGER NOT NULL, PRIMARY KEY (msg_id, agent_code) )'),
  ]);
  try { await db.prepare('ALTER TABLE agents ADD COLUMN photo TEXT').run(); } catch {}
  // Which agent sold a payment (Razorpay checkout note "agent", or typed by the admin).
  try { await db.prepare('ALTER TABLE payments ADD COLUMN agent_code TEXT').run(); } catch {}
  try { await db.prepare('CREATE INDEX IF NOT EXISTS idx_payments_agent ON payments(agent_code, created_at)').run(); } catch {}
  ready = true;
}

const b64u = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
function fromB64u(s) {
  s = s.replace(/-/g, '+').replace(/_/g, '/');
  return Uint8Array.from(atob(s + '='.repeat((4 - (s.length % 4)) % 4)), (c) => c.charCodeAt(0));
}
export async function sha256Hex(s) {
  const b = await crypto.subtle.digest('SHA-256', enc.encode(String(s)));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
}
function randomCode(n, alphabet) {
  const a = alphabet || 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const r = crypto.getRandomValues(new Uint8Array(n));
  return [...r].map((x) => a[x % a.length]).join('');
}
export const newAgentCode = () => 'AG' + randomCode(5);
export const newActivationCode = () => randomCode(4) + '-' + randomCode(4);

// A random signing secret kept in the database (never in this public repo).
export async function siteSecret(env) {
  if (env.SESSION_SECRET) return env.SESSION_SECRET;
  const db = env.DB;
  const row = await db.prepare("SELECT value FROM settings WHERE key='site_secret'").first();
  if (row && row.value) return row.value;
  const v = b64u(crypto.getRandomValues(new Uint8Array(32)));
  await db.prepare("INSERT INTO settings (key,value) VALUES ('site_secret',?) ON CONFLICT(key) DO NOTHING").bind(v).run();
  const again = await db.prepare("SELECT value FROM settings WHERE key='site_secret'").first();
  return again.value;
}
async function hmac(env, tag) {
  return crypto.subtle.importKey('raw', enc.encode((await siteSecret(env)) + '|' + tag), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
}
export async function signToken(env, tag, data, days) {
  const payload = b64u(enc.encode(JSON.stringify({ ...data, exp: Date.now() + days * 86400000 })));
  const sig = b64u(await crypto.subtle.sign('HMAC', await hmac(env, tag), enc.encode(payload)));
  return payload + '.' + sig;
}
export async function readToken(env, tag, tok) {
  const [payload, sig] = String(tok || '').split('.');
  if (!payload || !sig) return null;
  try {
    if (!(await crypto.subtle.verify('HMAC', await hmac(env, tag), fromB64u(sig), enc.encode(payload)))) return null;
    const p = JSON.parse(new TextDecoder().decode(fromB64u(payload)));
    return p.exp > Date.now() ? p : null;
  } catch { return null; }
}

export async function hashPassword(pw, saltB64) {
  const salt = saltB64 ? fromB64u(saltB64) : crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey('raw', enc.encode(String(pw)), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 100000 }, key, 256);
  return { hash: b64u(bits), salt: b64u(salt) };
}
export async function samePassword(pw, hash, salt) {
  if (!hash || !salt) return false;
  const h = (await hashPassword(pw, salt)).hash;
  if (h.length !== hash.length) return false;
  let r = 0;
  for (let i = 0; i < h.length; i++) r |= h.charCodeAt(i) ^ hash.charCodeAt(i);
  return r === 0;
}

// Verified Google account email, or '' if the sign-in is not valid.
export async function googleEmail(credential) {
  const cred = String(credential || '');
  if (cred.length < 100 || cred.length > 4096) return '';
  let t = null;
  try {
    const r = await fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(cred));
    if (r.ok) t = await r.json();
  } catch {}
  if (!t || t.aud !== GOOGLE_CLIENT_ID || !/^(https:\/\/)?accounts\.google\.com$/.test(t.iss || '') ||
      String(t.email_verified) !== 'true' || !(Number(t.exp) * 1000 > Date.now())) return '';
  return String(t.email || '').trim().toLowerCase();
}

// Brute-force guard shared by the agent login (per IP, per day).
export async function tooMany(db, request, tag, max) {
  const ip = request.headers.get('cf-connecting-ip') || 'x', day = new Date().toISOString().slice(0, 10), who = tag + ':' + ip;
  const r = await db.prepare('SELECT n FROM ai_use WHERE day=? AND who=?').bind(day, who).first();
  if (r && r.n >= max) return true;
  await db.prepare('INSERT INTO ai_use (day,who,n) VALUES (?,?,1) ON CONFLICT(day,who) DO UPDATE SET n=n+1').bind(day, who).run();
  return false;
}

// Every gym linked to an agent, with its KDN plan (from the users table when the gym's KDN ID is known).
export const GYM_PLANS = ['gym', 'gymp', 'gyme'];
export const FIT_PLANS = ['ind', 'fam', 'pro'];
const SOLD = "status IN ('captured','manual')";

// KDN Fitness plans (Individual, Family, Professional) sold with this agent's code.
export async function agentFitSales(db, code) {
  const rows = (await db.prepare(
    `SELECT p.id, p.ref, p.email, p.plan, p.amount, p.method, p.source, p.created_at, u.name AS u_name, u.kdn_id, u.valid_until, u.status AS u_status, u.plan AS u_plan
     FROM payments p LEFT JOIN users u ON u.email = p.email
     WHERE p.agent_code=? AND p.plan IN ('ind','fam','pro') AND p.${SOLD} ORDER BY p.created_at DESC LIMIT 300`
  ).bind(code).all()).results || [];
  const t = Date.now();
  return rows.map((r) => ({
    id: r.id, email: r.email || '', name: r.u_name || '', kdn: r.kdn_id || '', plan: r.plan, amount: Math.round((r.amount || 0) / 100),
    sold: r.created_at, until: r.valid_until || null, how: r.source === 'razorpay' ? 'Online' : (r.method || 'Recorded'),
    status: r.u_status && r.u_status !== 'active' ? r.u_status : (r.valid_until ? (r.valid_until < t ? 'expired' : 'active') : 'active'),
  }));
}

export async function agentGyms(db, code) {
  const rows = (await db.prepare(
    'SELECT g.*, u.plan AS u_plan, u.status AS u_status, u.valid_until AS u_until, u.email AS u_email, u.created_at AS u_created FROM agent_gyms g LEFT JOIN users u ON u.kdn_id = g.kdn WHERE g.agent_code=? ORDER BY g.updated_at DESC'
  ).bind(code).all()).results || [];
  const t = Date.now();
  const c = await getContent(db);
  const paid = {};
  for (const r of rows) {
    const em = (r.u_email || r.email || '').toLowerCase();
    if (!em || paid[em] !== undefined) continue;
    paid[em] = await db.prepare(`SELECT plan, amount, created_at FROM payments WHERE lower(email)=? AND plan IN ('gym','gymp','gyme') AND ${SOLD} ORDER BY created_at DESC LIMIT 1`).bind(em).first() || null;
  }
  return rows.map((r) => {
    const plan = r.u_plan || r.app_plan || '';
    const pay = paid[(r.u_email || r.email || '').toLowerCase()] || null;
    const price = { listPrice: plan && c.plans[plan] ? Number(c.plans[plan].price) || null : null, paid: pay ? Math.round((pay.amount || 0) / 100) : null, paidAt: pay ? pay.created_at : null };
    const until = r.u_until || r.app_until || null;
    const status = r.u_status && r.u_status !== 'active' ? r.u_status : (until && until < t ? 'expired' : (plan ? 'active' : 'no plan yet'));
    let history = [];
    try { history = JSON.parse(r.history || '[]'); } catch {}
    return {
      id: r.dev, name: r.name || '', address: r.address || '', phone: r.phone || '', phone2: r.phone2 || '',
      email: r.email || r.u_email || '', kdn: r.kdn || '', plan, until, status,
      planSource: r.u_plan ? 'kdn' : (r.app_plan ? 'app' : ''), ...price, joined: r.created_at, updated: r.updated_at, history: history.slice(-12).reverse(),
    };
  });
}

// Messages from the admin that the agent has not tapped OK on yet (target = agent code or 'all').
export async function agentInbox(db, code, since) {
  return ((await db.prepare(
    'SELECT m.id, m.title, m.body, m.created_at FROM agent_msgs m WHERE (m.target=? OR (m.target=\'all\' AND m.created_at>=?)) AND NOT EXISTS (SELECT 1 FROM agent_msg_seen s WHERE s.msg_id=m.id AND s.agent_code=?) ORDER BY m.id LIMIT 20'
  ).bind(code, since || 0, code).all()).results) || [];
}

// Every admin message for this agent (newest first), with whether the agent has tapped OK.
export async function agentAllMsgs(db, code, since) {
  return ((await db.prepare(
    'SELECT m.id, m.title, m.body, m.created_at, (SELECT s.seen_at FROM agent_msg_seen s WHERE s.msg_id=m.id AND s.agent_code=?) AS seen_at FROM agent_msgs m WHERE (m.target=? OR (m.target=\'all\' AND m.created_at>=?)) ORDER BY m.id DESC LIMIT 60'
  ).bind(code, code, since || 0).all()).results) || [];
}

// Profile photo: a small JPEG/WebP data URL made in the browser (max about 90 KB).
export function cleanPhoto(v) {
  const s = String(v || '');
  if (!s) return '';
  if (s.length > 120000 || !/^data:image\/(jpeg|webp|png);base64,[A-Za-z0-9+/=]+$/.test(s)) return null;
  return s;
}
