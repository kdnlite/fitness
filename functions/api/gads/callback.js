import { ensureSchema, now } from '../../_lib/kdn.js';
import { gadsCfg, readState, exchange, seal, accessToken, listCustomers } from '../../_lib/gads.js';

// Google sends the owner back here after "Sign in with Google". We keep only an encrypted refresh token.
const page = (ok, msg) => new Response('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>KDN · Google Ads</title><style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#0b0b0d;color:#f3ebdd;font:16px/1.5 system-ui,sans-serif;text-align:center;padding:24px}div{max-width:420px}b{display:block;font-size:1.3rem;color:' + (ok ? '#E9C05A' : '#ff8a80') + ';margin-bottom:8px}a{display:inline-block;margin-top:18px;background:#E9C05A;color:#111;padding:12px 22px;border-radius:12px;font-weight:800;text-decoration:none}</style></head><body><div><b>' + (ok ? 'Google account connected' : 'Could not connect') + '</b>' + msg + '<br><a href="/?app=gym" onclick="try{if(window.opener){window.close();return false}}catch(e){}">Back to KDN Gym Manager</a></div><script>try{if(window.opener&&' + (ok ? 'true' : 'false') + ')setTimeout(function(){window.close()},1500)}catch(e){}</script></body></html>', { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });

export async function onRequestGet({ request, env }) {
  if (!env.DB) return page(false, 'Service unavailable.');
  await ensureSchema(env.DB);
  const cfg = await gadsCfg(env); if (!cfg) return page(false, 'Google Ads is not switched on yet.');
  const u = new URL(request.url);
  if (u.searchParams.get('error')) return page(false, 'You cancelled the Google sign-in. You can try again from the app.');
  const code = await readState(cfg, u.searchParams.get('state'));
  if (!code) return page(false, 'This link has expired. Start again from the app.');
  const redirect = u.origin + '/api/gads/callback';
  const t = await exchange(cfg, u.searchParams.get('code') || '', redirect);
  if (!t.refresh_token) return page(false, 'Google did not allow access. Tick the Google Ads permission and try again.');
  let email = '';
  try { email = JSON.parse(atob(String(t.id_token || '').split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).email || ''; } catch {}
  let ids = [];
  try { const at = await accessToken(cfg, t.refresh_token); ids = ((await listCustomers(cfg, at)).resourceNames || []).map((r) => r.split('/')[1]); } catch {}
  await env.DB.prepare('INSERT INTO gads_links (code,refresh,email,cid,info,updated_at) VALUES (?,?,?,?,?,?) ON CONFLICT(code) DO UPDATE SET refresh=excluded.refresh, email=excluded.email, cid=COALESCE(gads_links.cid, excluded.cid), info=excluded.info, updated_at=excluded.updated_at')
    .bind(code, await seal(cfg, t.refresh_token), email, ids.length === 1 ? ids[0] : null, JSON.stringify({ ids }), now()).run();
  return page(true, (email ? email + ' is now linked. ' : '') + (ids.length ? 'You can close this window and go back to the app.' : 'This Google account has no Google Ads account yet. Create one free at ads.google.com, then connect again.'));
}
