import { json, ensureSchema, now, CORS, preflight } from '../../_lib/kdn.js';
import { cleanSlug, slugError, cleanData, starterData, randHex, hashPass, makeToken, checkToken, PHOTO_KEYS } from '../../_lib/gymsite.js';

// Gym website pages.
// Owner actions from the Gym Manager app prove ownership with the gym code's secret device key:
//   POST {a:'info', code, key}                      -> {ok, slug|null}
//   POST {a:'create', code, key, slug, password, name, city} -> {ok, slug}   (create, or rename the page)
//   POST {a:'setpass', code, key, password}         -> {ok}                 (new editor password, signs everyone out)
// Editor actions at kdnfitness.com/<slug>admin use the password, then a signed token:
//   POST {a:'login', slug, password}                -> {ok, token, data, photos}
//   POST {a:'load', slug, token}                    -> {ok, data, photos}
//   POST {a:'save', slug, token, data}              -> {ok, data}
//   POST {a:'photo', slug, token, k, type, b64}     -> {ok, v}
//   POST {a:'delphoto', slug, token, k}             -> {ok}
// Public:
//   GET ?img=<slug>&k=<key>                         -> the photo (cached)
const CODE = /^[A-Z0-9]{4,14}$/;
const cleanCode = (c) => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 14);
const MAX_PHOTO = 600 * 1024;
async function sha(t) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('kdn-gym:' + t)); return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join(''); }
async function owner(db, code, key) {
  if (!CODE.test(code) || !key) return null;
  const g = await db.prepare('SELECT * FROM gym_codes WHERE code=?').bind(code).first();
  return g && g.key_hash === (await sha(key)) ? g : null;
}
async function limit(db, request, tag, max) {
  const ip = request.headers.get('cf-connecting-ip') || 'x', day = new Date().toISOString().slice(0, 10), who = tag + ':' + ip;
  const r = await db.prepare('SELECT n FROM ai_use WHERE day=? AND who=?').bind(day, who).first();
  if (r && r.n >= max) return false;
  await db.prepare('INSERT INTO ai_use (day,who,n) VALUES (?,?,1) ON CONFLICT(day,who) DO UPDATE SET n=n+1').bind(day, who).run();
  return true;
}
async function photoList(db, slug) {
  const r = await db.prepare('SELECT k, updated_at FROM gym_photos WHERE slug=?').bind(slug).all();
  const o = {}; (r.results || []).forEach((x) => { o[x.k] = x.updated_at; }); return o;
}
const passErr = (p) => (String(p || '').length < 6 ? 'Use a password of at least 6 characters.' : String(p).length > 64 ? 'Use a shorter password.' : '');

export async function onRequestGet({ request, env }) {
  if (!env.DB) return new Response('Unavailable', { status: 503 });
  await ensureSchema(env.DB);
  const u = new URL(request.url), slug = cleanSlug(u.searchParams.get('img')), k = String(u.searchParams.get('k') || '');
  if (!slug || !PHOTO_KEYS.test(k)) return new Response('Not found', { status: 404 });
  const p = await env.DB.prepare('SELECT type, data FROM gym_photos WHERE slug=? AND k=?').bind(slug, k).first();
  if (!p) return new Response('Not found', { status: 404 });
  const body = p.data instanceof ArrayBuffer ? p.data : new Uint8Array(p.data);
  return new Response(body, { headers: { 'content-type': p.type, 'cache-control': u.searchParams.get('v') ? 'public, max-age=31536000, immutable' : 'public, max-age=300', 'x-content-type-options': 'nosniff' } });
}

export async function onRequestPost({ request, env }) {
  if (!env.DB) return json({ ok: false, error: 'Unavailable' }, 503, CORS);
  await ensureSchema(env.DB);
  let b = {};
  try { b = await request.json(); } catch {}
  const db = env.DB, t = now(), a = b.a;

  if (a === 'info' || a === 'apptoken' || a === 'create' || a === 'setpass') {
    const code = cleanCode(b.code), g = await owner(db, code, String(b.key || ''));
    if (!g) return json({ ok: false, error: 'Create your gym code first, then try again.' }, 200, CORS);
    const cur = await db.prepare('SELECT slug FROM gym_pages WHERE code=?').bind(code).first();
    if (a === 'info') return json({ ok: true, slug: cur ? cur.slug : null }, 200, CORS);
    if (a === 'apptoken') {
      if (!cur) return json({ ok: false, error: 'Create your website first.' }, 200, CORS);
      const pg = await db.prepare('SELECT slug, tok_secret FROM gym_pages WHERE slug=?').bind(cur.slug).first();
      return json({ ok: true, slug: pg.slug, token: await makeToken(pg) }, 200, CORS);
    }
    if (a === 'setpass') {
      if (!cur) return json({ ok: false, error: 'Create your website first.' }, 200, CORS);
      const pe = passErr(b.password); if (pe) return json({ ok: false, error: pe }, 200, CORS);
      const salt = randHex(16);
      await db.prepare('UPDATE gym_pages SET pass_hash=?, pass_salt=?, tok_secret=?, updated_at=? WHERE slug=?').bind(await hashPass(String(b.password), salt), salt, randHex(32), t, cur.slug).run();
      return json({ ok: true }, 200, CORS);
    }
    // create or rename
    const slug = cleanSlug(b.slug), se = slugError(slug);
    if (se) return json({ ok: false, error: se }, 200, CORS);
    if (!(await limit(db, request, 'gpcreate', 20))) return json({ ok: false, error: 'Too many changes today. Try tomorrow.' }, 200, CORS);
    const taken = await db.prepare('SELECT code FROM gym_pages WHERE slug=?').bind(slug).first();
    if (taken && taken.code !== code) return json({ ok: false, taken: true, error: 'kdnfitness.com/' + slug + ' is taken. Try another name.' }, 200, CORS);
    if (cur) {
      if (cur.slug !== slug) {
        await db.prepare('UPDATE gym_pages SET slug=?, updated_at=? WHERE slug=?').bind(slug, t, cur.slug).run();
        await db.prepare('UPDATE gym_photos SET slug=? WHERE slug=?').bind(slug, cur.slug).run();
      }
      if (b.password) {
        const pe = passErr(b.password); if (pe) return json({ ok: false, error: pe }, 200, CORS);
        const salt = randHex(16);
        await db.prepare('UPDATE gym_pages SET pass_hash=?, pass_salt=?, tok_secret=? WHERE slug=?').bind(await hashPass(String(b.password), salt), salt, randHex(32), slug).run();
      }
      return json({ ok: true, slug }, 200, CORS);
    }
    const pe = passErr(b.password); if (pe) return json({ ok: false, error: pe }, 200, CORS);
    const salt = randHex(16), data = starterData(String(b.name || g.name || '').slice(0, 80), String(b.city || g.city || '').slice(0, 60));
    if (b.phone) { data.phone = String(b.phone).replace(/[^\d+]/g, '').slice(0, 15); data.wa = data.phone; }
    if (b.address) data.address = String(b.address).slice(0, 240);
    await db.prepare('INSERT INTO gym_pages (slug,code,data,pass_hash,pass_salt,tok_secret,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?)')
      .bind(slug, code, JSON.stringify(data), await hashPass(String(b.password), salt), salt, randHex(32), t, t).run();
    return json({ ok: true, slug }, 200, CORS);
  }

  const slug = cleanSlug(b.slug);
  const page = slug && (await db.prepare('SELECT * FROM gym_pages WHERE slug=?').bind(slug).first());
  if (!page) return json({ ok: false, error: 'No gym website with this name.' }, 200, CORS);

  if (a === 'login') {
    if (!(await limit(db, request, 'gplogin', 30)) || !(await limit(db, { headers: { get: () => slug } }, 'gplogin-page', 60)))
      return json({ ok: false, error: 'Too many tries today. Try again tomorrow, or set a new password from the Gym Manager app.' }, 200, CORS);
    if (!page.pass_hash || (await hashPass(String(b.password || ''), page.pass_salt)) !== page.pass_hash)
      return json({ ok: false, error: 'Wrong password. You can set a new one in the Gym Manager app, under Website.' }, 200, CORS);
    return json({ ok: true, token: await makeToken(page), data: JSON.parse(page.data), photos: await photoList(db, slug) }, 200, CORS);
  }

  if (!(await checkToken(page, b.token))) return json({ ok: false, auth: true, error: 'Please log in again.' }, 200, CORS);

  if (a === 'load') return json({ ok: true, data: JSON.parse(page.data), photos: await photoList(db, slug) }, 200, CORS);
  if (a === 'save') {
    const data = cleanData(b.data), s = JSON.stringify(data);
    if (s.length > 60000) return json({ ok: false, error: 'Too much text. Please shorten it.' }, 200, CORS);
    await db.prepare('UPDATE gym_pages SET data=?, updated_at=? WHERE slug=?').bind(s, t, slug).run();
    return json({ ok: true, data }, 200, CORS);
  }
  if (a === 'photo') {
    const k = String(b.k || ''), type = String(b.type || '');
    if (!PHOTO_KEYS.test(k) || !/^image\/(webp|jpeg|png)$/.test(type)) return json({ ok: false, error: 'Use a JPG, PNG or WebP photo.' }, 200, CORS);
    let bytes;
    try { bytes = Uint8Array.from(atob(String(b.b64 || '')), (c) => c.charCodeAt(0)); } catch { return json({ ok: false, error: 'Could not read the photo.' }, 200, CORS); }
    if (!bytes.length || bytes.length > MAX_PHOTO) return json({ ok: false, error: 'Photo is too big. Try a smaller one.' }, 200, CORS);
    if (!(await limit(db, request, 'gpphoto', 200))) return json({ ok: false, error: 'Too many uploads today. Try tomorrow.' }, 200, CORS);
    await db.prepare('INSERT INTO gym_photos (slug,k,type,data,updated_at) VALUES (?,?,?,?,?) ON CONFLICT(slug,k) DO UPDATE SET type=excluded.type, data=excluded.data, updated_at=excluded.updated_at').bind(slug, k, type, bytes, t).run();
    await db.prepare('UPDATE gym_pages SET updated_at=? WHERE slug=?').bind(t, slug).run();
    return json({ ok: true, v: t }, 200, CORS);
  }
  if (a === 'delphoto') {
    const k = String(b.k || ''); if (!PHOTO_KEYS.test(k)) return json({ ok: false }, 200, CORS);
    await db.prepare('DELETE FROM gym_photos WHERE slug=? AND k=?').bind(slug, k).run();
    return json({ ok: true }, 200, CORS);
  }
  return json({ ok: false, error: 'Unknown action' }, 200, CORS);
}

export const onRequestOptions = () => preflight();
