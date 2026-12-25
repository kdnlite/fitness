import { json, CORS, preflight } from '../../_lib/kdn.js';

// Public: someone reported an AI answer as wrong, unsafe or offensive. Stores the answer text and the reason only
// (no question, no name, no ID, no IP) so it can be checked in the admin dashboard.
const SQL = 'CREATE TABLE IF NOT EXISTS ai_report (id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, reason TEXT NOT NULL, app TEXT, answer TEXT NOT NULL)';

export async function onRequestPost({ request, env }) {
  if (!env.DB) return json({ ok: false }, 200, CORS);
  let b = {};
  try { b = await request.json(); } catch {}
  const answer = String(b.a || '').replace(/[\u0000-\u001f]+/g, ' ').slice(0, 2000).replace(/KDN-[A-Z0-9]{6}/g, 'KDN-xxxxxx');
  const reason = ['wrong', 'offensive', 'other'].includes(b.r) ? b.r : 'other';
  const app = /^(fit|gym|desk|ios|web)$/.test(b.app) ? b.app : 'web';
  if (!answer) return json({ ok: false }, 400, CORS);
  await env.DB.prepare(SQL).run();
  await env.DB.prepare('INSERT INTO ai_report (at, reason, app, answer) VALUES (?, ?, ?, ?)').bind(Date.now(), reason, app, answer).run();
  return json({ ok: true }, 200, CORS);
}

export const onRequestOptions = () => preflight();
