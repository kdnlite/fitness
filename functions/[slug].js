import { ensureSchema } from './_lib/kdn.js';
import { cleanSlug, SLUG, renderPage } from './_lib/gymsite.js';
import ADMIN from './_lib/gymadmin.js';

// kdnfitness.com/<slug>        -> the gym's public page
// kdnfitness.com/<slug>admin   -> the owner's editor (login with the password set in Gym Manager)
// Anything else falls through to the normal static site.
export async function onRequestGet(ctx) {
  const { request, env, params } = ctx;
  const raw = String(params.slug || '');
  if (raw.includes('.') || !env.DB) return ctx.next();
  const low = raw.toLowerCase(), isAdmin = /admin$/.test(low), slug = cleanSlug(isAdmin ? low.slice(0, -5) : low);
  if (!SLUG.test(slug)) return ctx.next();
  let page;
  try {
    await ensureSchema(env.DB);
    page = await env.DB.prepare('SELECT * FROM gym_pages WHERE slug=?').bind(slug).first();
  } catch { return ctx.next(); }
  if (!page) return ctx.next();
  const url = new URL(request.url);
  if (raw !== (isAdmin ? slug + 'admin' : slug)) return Response.redirect(url.origin + '/' + slug + (isAdmin ? 'admin' : '') + url.search, 301);
  if (isAdmin) {
    return new Response(ADMIN.replace(/__SLUG__/g, slug), { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex', 'content-security-policy': "frame-ancestors 'self' https://localhost capacitor://localhost http://localhost", 'referrer-policy': 'same-origin' } });
  }
  const r = await env.DB.prepare('SELECT k, updated_at FROM gym_photos WHERE slug=?').bind(slug).all();
  const photos = new Map((r.results || []).map((x) => [x.k, x.updated_at]));
  const g = await env.DB.prepare('SELECT code FROM gym_codes WHERE code=?').bind(page.code).first();
  return new Response(renderPage(page, g ? g.code : '', url.origin, photos), { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=60' } });
}
