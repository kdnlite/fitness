import { json, CORS, preflight } from '../../_lib/kdn.js';

// Public: report one app/website error so it can be fixed. POST {m, s, p, app, v}
// Stored per day and message (same error = one row with a count). No IP, no cookie, no user id, no personal data.
const SQL = 'CREATE TABLE IF NOT EXISTS app_err (day TEXT NOT NULL, app TEXT NOT NULL, msg TEXT NOT NULL, stack TEXT, path TEXT, ver TEXT, n INTEGER NOT NULL DEFAULT 1, last_at INTEGER, PRIMARY KEY (day, app, msg))';
const cut = (x, n) => String(x == null ? '' : x).replace(/[\u0000-\u001f]+/g, ' ').slice(0, n);

export async function onRequestPost({ request, env }) {
  if (!env.DB) return json({ ok: false }, 200, CORS);
  let b = {};
  try { b = await request.json(); } catch {}
  const msg = cut(b.m, 300).replace(/KDN-[A-Z0-9]{6}/g, 'KDN-xxxxxx').replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, 'email'); // never keep an ID or email
  if (!msg) return json({ ok: false }, 400, CORS);
  const app = /^(fit|gym|desk|ios|web)$/.test(b.app) ? b.app : 'web';
  await env.DB.prepare(SQL).run();
  const day = new Date(Date.now() + 5.5 * 3600000).toISOString().slice(0, 10);
  await env.DB.prepare('INSERT INTO app_err (day, app, msg, stack, path, ver, n, last_at) VALUES (?, ?, ?, ?, ?, ?, 1, ?) ON CONFLICT(day, app, msg) DO UPDATE SET n = n + 1, last_at = excluded.last_at')
    .bind(day, app, msg, cut(b.s, 1500), cut(b.p, 120), cut(b.v, 20), Date.now()).run();
  return json({ ok: true }, 200, CORS);
}

export const onRequestOptions = () => preflight();
