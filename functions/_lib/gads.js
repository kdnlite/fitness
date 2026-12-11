// Google Ads for gym owners: each owner signs in with their own Google account, and KDN creates and
// reports on a Search campaign in THEIR Google Ads account. The owner pays Google directly.
// Needs a Google Cloud project with the Google Ads API enabled (access level Explorer or higher)
// and an OAuth client (web application) whose redirect URI is https://kdnfitness.com/api/gads/callback.
// Keys come from env (GADS_CLIENT_ID, GADS_CLIENT_SECRET) or from the admin panel (settings table).
export const GADS_V = 'v26';
const API = 'https://googleads.googleapis.com/' + GADS_V;
const SCOPE = 'https://www.googleapis.com/auth/adwords';
const enc = new TextEncoder();

export async function gadsCfg(env) {
  let id = String(env.GADS_CLIENT_ID || '').trim(), secret = String(env.GADS_CLIENT_SECRET || '').trim(), dev = String(env.GADS_DEV_TOKEN || '').trim();
  if ((!id || !secret) && env.DB) {
    const row = await env.DB.prepare("SELECT value FROM settings WHERE key='gads_cfg'").first();
    if (row) { try { const v = JSON.parse(row.value) || {}; id = id || v.id || ''; secret = secret || v.secret || ''; dev = dev || v.dev || ''; } catch {} }
  }
  return id && secret ? { id, secret, dev } : null;
}
export async function setGadsCfg(env, b) {
  const id = String(b.id || '').trim(), secret = String(b.secret || '').trim(), dev = String(b.dev || '').trim();
  if (!/^[0-9]+-[a-z0-9]+\.apps\.googleusercontent\.com$/.test(id)) throw new Error('That Client ID does not look right. It ends with .apps.googleusercontent.com');
  if (secret.length < 20) throw new Error('Paste the Client secret too.');
  await env.DB.prepare("INSERT INTO settings (key,value) VALUES ('gads_cfg',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value").bind(JSON.stringify({ id, secret, dev })).run();
  return { id };
}

const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), (c) => c.charCodeAt(0));
async function hmacKey(secret) { return crypto.subtle.importKey('raw', enc.encode('kdn-gads-state:' + secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']); }
async function aesKey(secret) { const h = await crypto.subtle.digest('SHA-256', enc.encode('kdn-gads-token:' + secret)); return crypto.subtle.importKey('raw', h, 'AES-GCM', false, ['encrypt', 'decrypt']); }

export async function signState(cfg, code) {
  const body = code + '.' + (Date.now() + 20 * 60 * 1000);
  const sig = await crypto.subtle.sign('HMAC', await hmacKey(cfg.secret), enc.encode(body));
  return body + '.' + b64u(sig);
}
export async function readState(cfg, st) {
  const p = String(st || '').split('.'); if (p.length !== 3) return null;
  const ok = await crypto.subtle.verify('HMAC', await hmacKey(cfg.secret), unb64u(p[2]), enc.encode(p[0] + '.' + p[1]));
  return ok && +p[1] > Date.now() ? p[0] : null;
}
export async function seal(cfg, text) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await aesKey(cfg.secret), enc.encode(text));
  return b64u(iv) + '.' + b64u(ct);
}
export async function unseal(cfg, s) {
  const [iv, ct] = String(s || '').split('.'); if (!iv || !ct) return '';
  try { return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64u(iv) }, await aesKey(cfg.secret), unb64u(ct))); } catch { return ''; }
}

export function authUrl(cfg, redirect, state) {
  const q = new URLSearchParams({ client_id: cfg.id, redirect_uri: redirect, response_type: 'code', scope: SCOPE + ' openid email', access_type: 'offline', prompt: 'consent', include_granted_scopes: 'true', state });
  return 'https://accounts.google.com/o/oauth2/v2/auth?' + q;
}
export async function exchange(cfg, code, redirect) {
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ code, client_id: cfg.id, client_secret: cfg.secret, redirect_uri: redirect, grant_type: 'authorization_code' }) });
  return r.json();
}
export async function accessToken(cfg, refresh) {
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ refresh_token: refresh, client_id: cfg.id, client_secret: cfg.secret, grant_type: 'refresh_token' }) });
  const j = await r.json();
  if (!j.access_token) { const e = new Error(j.error === 'invalid_grant' ? 'Google sign-in expired. Connect your Google account again.' : 'Could not reach Google. Try again.'); e.relink = j.error === 'invalid_grant'; throw e; }
  return j.access_token;
}
function hdr(cfg, at) { const h = { authorization: 'Bearer ' + at, 'content-type': 'application/json' }; if (cfg.dev) h['developer-token'] = cfg.dev; return h; }
export function gErr(j) {
  try {
    const d = j.error && j.error.details && j.error.details[0] && j.error.details[0].errors;
    if (d && d.length) return d.map((e) => e.message + (e.location && e.location.fieldPathElements ? ' [' + e.location.fieldPathElements.map((f) => f.fieldName).join('.') + ']' : '')).join(' · ');
    return (j.error && j.error.message) || 'Google Ads error';
  } catch { return 'Google Ads error'; }
}
async function call(cfg, at, method, path, body) {
  const r = await fetch(API + path, { method, headers: hdr(cfg, at), body: body ? JSON.stringify(body) : undefined });
  let j = {}; try { j = await r.json(); } catch {}
  if (!r.ok) { const e = new Error(gErr(j)); e.raw = j; throw e; }
  return j;
}
export const listCustomers = (cfg, at) => call(cfg, at, 'GET', '/customers:listAccessibleCustomers');
export async function search(cfg, at, cid, query) { const j = await call(cfg, at, 'POST', '/customers/' + cid + '/googleAds:search', { query }); return j.results || []; }
export const mutate = (cfg, at, cid, ops) => call(cfg, at, 'POST', '/customers/' + cid + '/googleAds:mutate', { mutateOperations: ops });
