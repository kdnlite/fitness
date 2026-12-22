// Gym website pages: kdnfitness.com/<slug> is the gym's public page, kdnfitness.com/<slug>admin is the owner's editor.
// Everything a gym owner types is escaped before it reaches HTML.

export const SLUG = /^[a-z0-9](?:[a-z0-9-]{1,28}[a-z0-9])$/;
// Paths the main site uses, plus words that would confuse people. A slug may not end in "admin".
export const RESERVED = new Set(('index get gym gyms join calculators calculator contact refer refund terms privacy delete-account blog assets app apps desktop admin agent agents api db ' +
  'functions src tools gymsite sitemap robots sw kdn-live email-worker www kdn kdnfitness fitness login logout signup register about help support pricing ' +
  'plans plan home shop store pay payment checkout account accounts settings dashboard static cdn mail email blog-post news offers offer careers jobs ' +
  'download downloads android ios play appstore legal policy policies cookie cookies test demo').split(' '));

export const cleanSlug = (s) => String(s || '').toLowerCase().trim().replace(/[^a-z0-9-]/g, '').replace(/-+/g, '-').slice(0, 30);
export function slugError(s) {
  if (!SLUG.test(s)) return 'Use 3 to 30 small letters, numbers or dashes, for example rockongym.';
  if (RESERVED.has(s)) return 'This name is used by the KDN site. Try another, for example ' + s + 'gym.';
  if (/admin$/.test(s)) return 'The name cannot end with "admin".';
  return '';
}

export const PHOTO_KEYS = /^(c|l|g[1-8]|t[1-8])$/;
export const ACCENTS = ['#E9C05A', '#E0533D', '#2FB67C', '#3D8BF2', '#A46BF5', '#F2994A', '#EC4899', '#14B8A6'];
export const FACILITIES = ['Air conditioned', 'Cardio zone', 'Free weights', 'Strength machines', 'Personal training', 'Group classes', 'Yoga', 'Zumba', 'CrossFit', 'Steam room', 'Sauna', 'Lockers', 'Showers', 'Parking', 'Diet guidance', 'Supplement store', 'Women only batch', 'CCTV', 'Music system', 'Changing rooms'];

const str = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, n);
const phone = (v) => String(v || '').replace(/[^\d+]/g, '').slice(0, 15);
function url(v) {
  const s = str(v, 400);
  if (!s) return '';
  try { const u = new URL(/^https?:\/\//i.test(s) ? s : 'https://' + s); return /^https?:$/.test(u.protocol) ? u.href : ''; } catch { return ''; }
}
const insta = (v) => str(v, 60).replace(/^@/, '').replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/[^A-Za-z0-9._]/g, '').slice(0, 30);

// Keep only known fields, with limits. Photo keys are kept only if they look like our keys.
export function cleanData(d) {
  d = d && typeof d === 'object' ? d : {};
  const pk = (k) => (PHOTO_KEYS.test(String(k || '')) ? String(k) : '');
  const out = {
    name: str(d.name, 80), tagline: str(d.tagline, 120), about: str(d.about, 1500), city: str(d.city, 60), address: str(d.address, 240),
    map: url(d.map), phone: phone(d.phone), wa: phone(d.wa), insta: insta(d.insta), hours: str(d.hours, 400), offer: str(d.offer, 140),
    accent: ACCENTS.includes(d.accent) ? d.accent : ACCENTS[0], join: d.join !== false, cover: pk(d.cover), logo: pk(d.logo),
    plans: (Array.isArray(d.plans) ? d.plans : []).slice(0, 8).map((p) => ({ n: str(p && p.n, 40), p: str(p && p.p, 20), d: str(p && p.d, 30), f: str(p && p.f, 200), hot: !!(p && p.hot) })).filter((p) => p.n || p.p),
    fac: (Array.isArray(d.fac) ? d.fac : []).map((x) => str(x, 40)).filter(Boolean).filter((x, i, a) => a.indexOf(x) === i).slice(0, 24),
    trainers: (Array.isArray(d.trainers) ? d.trainers : []).slice(0, 8).map((t) => ({ n: str(t && t.n, 50), r: str(t && t.r, 60), img: pk(t && t.img) })).filter((t) => t.n),
    gallery: (Array.isArray(d.gallery) ? d.gallery : []).map(pk).filter(Boolean).filter((x, i, a) => a.indexOf(x) === i).slice(0, 8)
  };
  if (!out.name) out.name = 'My Gym';
  return out;
}

export function starterData(name, city) {
  return cleanData({
    name: name || 'My Gym', city: city || '', tagline: 'Train hard. Feel great.',
    about: 'A friendly neighbourhood gym with modern equipment, expert trainers and flexible timings. Come for a free trial and see the difference.',
    hours: 'Mon to Sat: 5:30 AM to 10:30 PM\nSunday: 7:00 AM to 12:00 PM',
    plans: [{ n: 'Monthly', p: '1,500', d: '1 month', f: 'Full gym access' }, { n: 'Quarterly', p: '4,000', d: '3 months', f: 'Full gym access, diet chart', hot: true }, { n: 'Yearly', p: '12,000', d: '12 months', f: 'Full gym access, diet chart, 2 PT sessions' }],
    fac: ['Air conditioned', 'Cardio zone', 'Free weights', 'Strength machines', 'Personal training', 'Lockers'], join: true
  });
}

// ---------- crypto helpers ----------
const enc = new TextEncoder();
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
export function randHex(n) { const a = new Uint8Array(n); crypto.getRandomValues(a); return hex(a); }
export async function hashPass(pass, salt) {
  const key = await crypto.subtle.importKey('raw', enc.encode(pass), 'PBKDF2', false, ['deriveBits']);
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode('kdn-gympage:' + salt), iterations: 100000 }, key, 256));
}
async function hmac(secret, msg) {
  const k = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', k, enc.encode(msg)));
}
export async function makeToken(page) { const exp = Date.now() + 30 * 86400000; return exp + '.' + (await hmac(page.tok_secret, page.slug + '.' + exp)); }
export async function checkToken(page, tok) {
  const m = /^(\d{12,15})\.([0-9a-f]{64})$/.exec(String(tok || ''));
  if (!m || +m[1] < Date.now()) return false;
  const want = await hmac(page.tok_secret, page.slug + '.' + m[1]);
  let r = 0; for (let i = 0; i < 64; i++) r |= want.charCodeAt(i) ^ m[2].charCodeAt(i);
  return r === 0;
}

// ---------- public page ----------
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nl = (s) => esc(s).replace(/\n/g, '<br>');
const tel = (p) => (p.length === 10 ? '+91' + p : p);
const waNum = (p) => { const d = p.replace(/\D/g, ''); return d.length === 10 ? '91' + d : d; };
const ICON = {
  wa: '<path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.6-2-1-1 .8a4 4 0 0 1-2-2l.8-1-1-2z"/>',
  call: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
  pin: '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  ig: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1"/>',
  check: '<path d="M5 12l5 5 9-10"/>',
  join: '<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3"/>'
};
const ic = (k) => '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICON[k] + '</svg>';

export function photoUrl(slug, k, v) { return '/api/public/gympage?img=' + encodeURIComponent(slug) + '&k=' + k + '&v=' + (v || 0); }

export function renderPage(page, code, origin, photos) {
  const d = JSON.parse(page.data), slug = page.slug, v = page.updated_at, has = (k) => k && photos.has(k);
  const img = (k) => photoUrl(slug, k, photos.get(k) || v);
  const A = d.accent, title = d.name + (d.city ? ' · Gym in ' + d.city : ' · Gym');
  const desc = (d.tagline ? d.tagline + '. ' : '') + (d.about || '').slice(0, 140);
  const canon = origin + '/' + slug, joinUrl = 'https://kdnfitness.com/join?c=' + encodeURIComponent(code);
  const cta = [];
  if (d.wa) cta.push('<a class="b gold" href="https://wa.me/' + waNum(d.wa) + '?text=' + encodeURIComponent('Hi ' + d.name + ', I saw your website. I want to know about membership.') + '" target="_blank" rel="noopener">' + ic('wa') + 'WhatsApp us</a>');
  if (d.phone) cta.push('<a class="b ghost" href="tel:' + esc(tel(d.phone)) + '">' + ic('call') + 'Call now</a>');
  if (d.join && code) cta.push('<a class="b ghost" href="#join">' + ic('join') + 'Join online</a>');
  const ld = { '@context': 'https://schema.org', '@type': 'HealthClub', name: d.name, url: canon, description: desc };
  if (d.address) ld.address = d.address; if (d.phone) ld.telephone = tel(d.phone); if (has(d.cover)) ld.image = origin + img(d.cover);
  let h = '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">' +
    '<title>' + esc(title) + '</title><meta name="description" content="' + esc(desc) + '"><link rel="canonical" href="' + esc(canon) + '">' +
    '<meta property="og:title" content="' + esc(d.name) + '"><meta property="og:description" content="' + esc(desc) + '"><meta property="og:url" content="' + esc(canon) + '"><meta property="og:type" content="website">' +
    (has(d.cover) ? '<meta property="og:image" content="' + esc(origin + img(d.cover)) + '">' : '') +
    '<meta name="theme-color" content="#0A0D14">' + (has(d.logo) ? '<link rel="icon" href="' + esc(img(d.logo)) + '">' : '<link rel="icon" href="/assets/icon-192.png">') +
    '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800&family=DM+Sans:wght@400;500;700&display=swap" rel="stylesheet">' +
    '<script type="application/ld+json">' + JSON.stringify(ld).replace(/</g, '\\u003c') + '</script>' +
    '<style>' + CSS.replace(/#ACC/g, A) + '</style></head><body>';
  h += '<header class="top"><a class="kdnb" href="https://kdnfitness.com/gym" target="_blank" rel="noopener" aria-label="Powered by KDN Fitness"><img src="/assets/kdn-logo-240.webp" alt="KDN" width="120" height="42"></a>' +
    '<a class="brand" href="#top"><b>' + esc(d.name) + '</b>' + (d.city ? '<small>' + esc(d.city) + '</small>' : '') + '</a>' +
    '<a class="glogo" href="#top" aria-label="' + esc(d.name) + '">' + (has(d.logo) ? '<img src="' + esc(img(d.logo)) + '" alt="">' : '<span class="mono">' + esc(d.name.charAt(0)) + '</span>') + '</a></header>';
  h += '<main id="top">' + (has(d.cover) ? '<div class="covw"><img class="cov" src="' + esc(img(d.cover)) + '" alt="' + esc(d.name) + '" fetchpriority="high"></div>' : '') + '<section class="hero plain' + (has(d.cover) ? ' after' : '') + '">' +
    '<div class="hin">' + (d.city ? '<span class="eye">' + ic('pin') + esc(d.city) + '</span>' : '') + '<h1>' + esc(d.name) + '</h1>' + (d.tagline ? '<p class="tag">' + esc(d.tagline) + '</p>' : '') +
    ((d.address || d.phone) ? '<div class="hdet">' + (d.address ? '<span>' + ic('pin') + esc(d.address.replace(/\s*\n\s*/g, ', ')) + '</span>' : '') + (d.phone ? '<a href="tel:' + esc(tel(d.phone)) + '">' + ic('call') + esc(d.phone) + '</a>' : '') + '</div>' : '') +
    (cta.length ? '<div class="cta">' + cta.join('') + '</div>' : '') + '</div></section>';
  if (d.offer) h += '<div class="offer"><span>Offer</span>' + esc(d.offer) + '</div>';
  if (d.about) h += '<section class="sec rv"><h2>About us</h2><p class="about">' + nl(d.about) + '</p></section>';
  if (d.plans.length) h += '<section class="sec rv" id="plans"><h2>Membership plans</h2><div class="plans">' + d.plans.map((p) =>
    '<article class="plan' + (p.hot ? ' hot' : '') + '">' + (p.hot ? '<em>Most popular</em>' : '') + '<h3>' + esc(p.n) + '</h3><div class="pr">' + (p.p ? '<b>₹' + esc(p.p.replace(/^₹\s*/, '')) + '</b>' : '') + (p.d ? '<span>/ ' + esc(p.d) + '</span>' : '') + '</div>' +
    (p.f ? '<ul>' + p.f.split(/[,\n]/).map((x) => x.trim()).filter(Boolean).map((x) => '<li>' + ic('check') + esc(x) + '</li>').join('') + '</ul>' : '') +
    (d.wa ? '<a class="b ' + (p.hot ? 'gold' : 'ghost') + ' wide" href="https://wa.me/' + waNum(d.wa) + '?text=' + encodeURIComponent('Hi ' + d.name + ', I want the ' + p.n + ' plan.') + '" target="_blank" rel="noopener">Choose ' + esc(p.n) + '</a>' : '') + '</article>').join('') + '</div></section>';
  if (d.fac.length) h += '<section class="sec rv"><h2>Facilities</h2><div class="fac">' + d.fac.map((f) => '<span>' + ic('check') + esc(f) + '</span>').join('') + '</div></section>';
  const gal = d.gallery.filter(has);
  if (gal.length) h += '<section class="sec rv" id="gallery"><h2>Inside the gym</h2><div class="gal">' + gal.map((k, i) => '<button type="button" class="gi" data-i="' + i + '" aria-label="Open photo ' + (i + 1) + '"><img src="' + esc(img(k)) + '" alt="' + esc(d.name) + ' photo ' + (i + 1) + '" loading="lazy"></button>').join('') + '</div></section>';
  if (d.trainers.length) h += '<section class="sec rv"><h2>Our trainers</h2><div class="tr">' + d.trainers.map((t) => '<article>' + (has(t.img) ? '<img src="' + esc(img(t.img)) + '" alt="' + esc(t.n) + '" loading="lazy">' : '<span class="mono big">' + esc(t.n.charAt(0)) + '</span>') + '<b>' + esc(t.n) + '</b>' + (t.r ? '<small>' + esc(t.r) + '</small>' : '') + '</article>').join('') + '</div></section>';
  h += '<section class="sec rv" id="visit"><h2>Visit us</h2><div class="visit">';
  if (d.hours) h += '<div class="vc">' + ic('clock') + '<div><b>Timings</b><p>' + nl(d.hours) + '</p></div></div>';
  if (d.address) h += '<div class="vc">' + ic('pin') + '<div><b>Address</b><p>' + nl(d.address) + '</p>' + (d.map ? '<a class="lnk" href="' + esc(d.map) + '" target="_blank" rel="noopener">Open in Maps →</a>' : '') + '</div></div>';
  if (d.phone || d.wa) h += '<div class="vc">' + ic('call') + '<div><b>Contact</b><p>' + (d.phone ? '<a href="tel:' + esc(tel(d.phone)) + '">' + esc(d.phone) + '</a>' : '') + (d.wa && d.wa !== d.phone ? '<br>WhatsApp: ' + esc(d.wa) : '') + '</p></div></div>';
  if (d.insta) h += '<div class="vc">' + ic('ig') + '<div><b>Instagram</b><p><a href="https://instagram.com/' + esc(d.insta) + '" target="_blank" rel="noopener">@' + esc(d.insta) + '</a></p></div></div>';
  h += '</div></section>';
  if (code) h += '<section class="sec rv" id="join"><div class="enq"><div><span class="jk">Join ' + esc(d.name) + '</span><h2>Become a member</h2><p>Fill in your details and send. Your request goes straight to ' + esc(d.name) + ', and the gym will contact you on WhatsApp.</p></div>'+ '<form id="ef" novalidate><div class="jdone" hidden><div class="jtick">' + ic('check') + '</div><h3>Request submitted</h3><p>Your request has been sent to <b>' + esc(d.name) + '</b>. They will contact you soon on WhatsApp.</p></div>'+ '<label>Full name<input name="name" required maxlength="60" placeholder="Your name" autocomplete="name"></label>'+ '<label>Address<input name="addr" maxlength="120" placeholder="House, area, city" autocomplete="street-address"></label>'+ '<label>Mobile number<input name="mobile" required type="tel" inputmode="tel" maxlength="15" placeholder="10-digit number" autocomplete="tel"></label>'+ '<label class="jchk"><input type="checkbox" name="same" checked> My WhatsApp number is the same</label>'+ '<label class="jwa" hidden>WhatsApp number<input name="wa" type="tel" inputmode="tel" maxlength="15" placeholder="WhatsApp number"></label>'+ '<div class="jtwo"><label>I am interested in<select name="plan">' + (d.plans.length ? d.plans.map((p) => '<option>' + esc(p.n) + (p.p ? ' · ' + esc(p.p) : '') + '</option>').join('') : '<option>Monthly membership</option>') + '<option>Personal training</option><option>Free trial first</option><option>Not sure yet</option>' + '</select></label>'+ '<label>Preferred time<select name="slot"><option>Morning</option><option>Afternoon</option><option>Evening</option><option>Any time</option></select></label></div>'+ '<input name="website" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true"><button class="b gold wide" type="submit">Send join request</button><p class="fm" role="status"></p></form></div></section>';
  h += '</main><footer><p>© ' + new Date().getFullYear() + ' ' + esc(d.name) + '</p><a href="https://kdnfitness.com/gym" target="_blank" rel="noopener">Website by <b>KDN Gym Manager</b></a></footer>';
  if (cta.length) h += '<div class="dock">' + cta.slice(0, 2).join('') + '</div>';
  h += '<div class="lb" id="lb" hidden><button type="button" class="lbx" aria-label="Close">×</button><img alt=""></div>';
  h += '<script>(function(){var C=' + JSON.stringify(code || '').replace(/</g, '\\u003c') + ';' + JS + '})();</script></body></html>';
  return h;
}

const CSS = `
*{box-sizing:border-box}html{scroll-behavior:smooth;-webkit-text-size-adjust:100%}
body{margin:0;background:#0A0D14;color:#E8ECF4;font:400 16px/1.6 "DM Sans",system-ui,sans-serif;-webkit-font-smoothing:antialiased}
a{color:inherit}img{display:block;max-width:100%}
svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex:0 0 auto}
h1,h2,h3{font-family:"Bricolage Grotesque",system-ui,sans-serif;line-height:1.08;margin:0;letter-spacing:-.01em}
.top{position:sticky;top:0;z-index:20;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:12px;padding:12px max(18px,calc((100% - 1100px)/2));background:rgba(10,13,20,.78);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);border-bottom:1px solid rgba(255,255,255,.06)}
.brand{display:flex;flex-direction:column;align-items:center;text-align:center;text-decoration:none;min-width:0;max-width:56vw}
.top:after{content:"";position:absolute;left:0;right:0;bottom:-1px;height:2px;background:linear-gradient(90deg,transparent,#ACC 30%,#FFF1C9 50%,#ACC 70%,transparent);opacity:.8}
.brand small{font:700 .62rem "DM Sans",sans-serif;letter-spacing:.22em;text-transform:uppercase;color:#ACC;margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
.glogo{justify-self:end;display:block;text-decoration:none}.glogo img,.glogo .mono{width:42px;height:42px;border-radius:50%;object-fit:cover;box-shadow:0 0 0 2px #ACC,0 0 16px color-mix(in srgb,#ACC 45%,transparent)}
.brand img,.mono{width:38px;height:38px;border-radius:11px;object-fit:cover}
.mono{display:grid;place-items:center;background:#ACC;color:#0A0D14;font:800 1.1rem "Bricolage Grotesque",sans-serif}
.mono.big{width:100%;aspect-ratio:1;height:auto;border-radius:18px;font-size:2.6rem}
.brand b{font:800 clamp(1.1rem,4.6vw,1.45rem) "Bricolage Grotesque",sans-serif;letter-spacing:.01em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;background:linear-gradient(180deg,#fff 0%,#FFF1C9 45%,#ACC 100%);-webkit-background-clip:text;background-clip:text;color:transparent}
.top nav{display:flex;gap:4px}.top nav a{text-decoration:none;color:#AEB6C6;padding:8px 12px;border-radius:10px;font-size:.92rem}.top nav a:hover{color:#fff;background:rgba(255,255,255,.06)}
@media (max-width:680px){.top nav{display:none}}
.b{display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:13px 20px;border-radius:14px;font:700 .98rem "DM Sans",sans-serif;text-decoration:none;border:1px solid transparent;cursor:pointer;transition:transform .15s,filter .2s,background .2s}
.b:active{transform:scale(.97)}.b.gold{background:#ACC;color:#0A0D14}.b.gold:hover{filter:brightness(1.07)}
.b.ghost{border-color:rgba(255,255,255,.22);color:#fff;background:rgba(255,255,255,.04)}.b.ghost:hover{background:rgba(255,255,255,.1)}
.b.sm{padding:9px 14px;font-size:.88rem;border-radius:12px}.b.wide{width:100%}
.hero{position:relative;min-height:min(86vh,720px);display:flex;align-items:flex-end;overflow:hidden}
.hero.plain{min-height:auto;background:radial-gradient(120% 90% at 85% 0%,color-mix(in srgb,#ACC 28%,transparent),transparent 60%),#0A0D14}
.cov{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;animation:zoom 14s ease-out both}
.covw{position:relative;overflow:hidden;aspect-ratio:16/9;max-height:62vh;width:100%;background:#05070C}
.covw:after{content:"";position:absolute;inset:auto 0 0;height:30%;background:linear-gradient(0deg,#0A0D14,transparent)}
.hero.plain.after{background:#0A0D14}.hero.plain.after .hin{padding-top:6px}
.hdet{display:flex;flex-direction:column;gap:8px;margin-top:16px;color:#C8CFDC;font-size:.98rem}
.hdet span,.hdet a{display:flex;align-items:flex-start;gap:8px;text-decoration:none;color:inherit}.hdet svg{color:#ACC;margin-top:2px}
.kdnb{display:flex;align-items:center;justify-self:start;opacity:.95}.kdnb img{height:24px;width:auto}
@media (max-width:380px){.kdnb img{height:18px}.glogo img,.glogo .mono{width:36px;height:36px}}
@keyframes zoom{from{transform:scale(1.08)}to{transform:none}}
.hero:after{content:"";position:absolute;inset:0;background:linear-gradient(0deg,#0A0D14 4%,rgba(10,13,20,.55) 45%,rgba(10,13,20,.15) 100%)}
.hin{position:relative;z-index:1;width:100%;max-width:1100px;margin:0 auto;padding:140px 18px 46px;animation:up .8s cubic-bezier(.2,.8,.2,1) both}
.hero.plain .hin{padding-top:90px}
@keyframes up{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}
.eye{display:inline-flex;align-items:center;gap:6px;font:700 .78rem "DM Sans",sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#ACC;margin-bottom:12px}
.hero h1{font-size:clamp(2.4rem,9vw,4.6rem);color:#fff}
.tag{font-size:clamp(1.05rem,3.6vw,1.35rem);color:#D3D9E4;max-width:620px;margin:12px 0 0}
.cta{display:flex;flex-wrap:wrap;gap:10px;margin-top:26px}
.offer{max-width:1100px;margin:8px auto 0;padding:14px 18px;display:flex;gap:12px;align-items:center;font-weight:600}
.offer span{background:#ACC;color:#0A0D14;font:800 .72rem "DM Sans",sans-serif;letter-spacing:.1em;text-transform:uppercase;padding:5px 9px;border-radius:8px;flex:0 0 auto}
.sec{max-width:1100px;margin:0 auto;padding:56px 18px 8px}
.sec h2{font-size:clamp(1.7rem,6vw,2.5rem);margin-bottom:22px}
.sec h2:after{content:"";display:block;width:44px;height:4px;border-radius:4px;background:#ACC;margin-top:12px}
.about{font-size:1.08rem;color:#C8CFDC;max-width:760px;margin:0}
.plans{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px}
.plan{position:relative;padding:24px;border-radius:22px;background:linear-gradient(160deg,#141A26,#0E121B);border:1px solid rgba(255,255,255,.08);display:flex;flex-direction:column;gap:12px;transition:transform .25s,border-color .25s}
.plan:hover{transform:translateY(-4px);border-color:rgba(255,255,255,.18)}
.plan.hot{border-color:#ACC;box-shadow:0 18px 50px -20px #ACC}
.plan em{position:absolute;top:-12px;left:20px;background:#ACC;color:#0A0D14;font:800 .7rem "DM Sans",sans-serif;letter-spacing:.08em;text-transform:uppercase;padding:5px 10px;border-radius:8px;font-style:normal}
.plan h3{font-size:1.25rem}.pr b{font:800 2.1rem "Bricolage Grotesque",sans-serif;color:#fff}.pr span{color:#97A0B2;margin-left:6px}
.plan ul{list-style:none;margin:0 0 6px;padding:0;display:flex;flex-direction:column;gap:8px;color:#C8CFDC;flex:1}
.plan li{display:flex;gap:8px;align-items:flex-start}.plan li svg,.fac svg{color:#ACC;margin-top:3px;width:16px;height:16px}
.fac{display:flex;flex-wrap:wrap;gap:10px}
.fac span{display:inline-flex;align-items:center;gap:8px;padding:10px 14px;border-radius:12px;background:#121722;border:1px solid rgba(255,255,255,.07);font-weight:500}
.fac span svg{margin:0}
.gal{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:10px}
.gi{padding:0;border:0;border-radius:16px;overflow:hidden;cursor:zoom-in;background:#121722;aspect-ratio:4/3}
.gi img{width:100%;height:100%;object-fit:cover;transition:transform .5s}.gi:hover img{transform:scale(1.06)}
@media (min-width:700px){.gal{grid-template-columns:repeat(4,1fr)}.gal .gi:first-child{grid-column:span 2;grid-row:span 2;aspect-ratio:auto}}
.tr{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:16px}
.tr article{display:flex;flex-direction:column;gap:4px}.tr img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:18px;margin-bottom:8px}
.tr small{color:#97A0B2}
.visit{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px}
.vc{display:flex;gap:14px;padding:20px;border-radius:18px;background:#121722;border:1px solid rgba(255,255,255,.07)}
.vc>svg{width:22px;height:22px;color:#ACC;margin-top:2px}.vc b{display:block;margin-bottom:4px}.vc p{margin:0;color:#C8CFDC}
.lnk{display:inline-block;margin-top:8px;color:#ACC;font-weight:700;text-decoration:none}
.enq{display:grid;grid-template-columns:1fr;gap:20px;padding:28px;border-radius:24px;background:linear-gradient(135deg,color-mix(in srgb,#ACC 18%,#121722),#121722 60%);border:1px solid rgba(255,255,255,.08)}
@media (min-width:800px){.enq{grid-template-columns:1fr 1.1fr;align-items:center}}
.enq h2:after{display:none}.enq p{color:#C8CFDC;margin:8px 0 0}
#ef{display:flex;flex-direction:column;gap:10px}
#ef [hidden]{display:none!important}
#ef label{display:flex;flex-direction:column;gap:6px;font-size:13px;font-weight:600;color:#C8CFDC}
#ef .jchk{flex-direction:row;align-items:center;gap:10px;font-size:14px}
#ef .jchk input{width:20px;height:20px;padding:0}
#ef .jtwo{display:grid;grid-template-columns:1fr 1fr;gap:10px}
#ef select{width:100%;padding:14px 12px;border-radius:13px;border:1px solid rgba(255,255,255,.14);background:rgba(10,13,20,.6);color:#fff;font:inherit;font-size:16px}
.jk{display:inline-block;font-size:12px;letter-spacing:.14em;text-transform:uppercase;font-weight:700;color:#ACC;margin-bottom:6px}
.jdone{text-align:center;padding:10px 4px}.jdone h3{margin:12px 0 6px;font-size:1.4rem;color:#fff}.jdone p{margin:0;color:#C8CFDC}
.jtick{width:70px;height:70px;margin:0 auto;border-radius:50%;display:flex;align-items:center;justify-content:center;background:#1F7A4A;box-shadow:0 0 0 8px rgba(91,214,154,.15)}.jtick svg{width:36px;height:36px;color:#fff;stroke-width:3}
#join{scroll-margin-top:84px}
#join.hl .enq{box-shadow:0 0 0 2px #ACC,0 20px 60px rgba(0,0,0,.4)}
#ef input{width:100%;padding:14px 16px;border-radius:13px;border:1px solid rgba(255,255,255,.14);background:rgba(10,13,20,.6);color:#fff;font:inherit;font-size:16px}
#ef input:focus{outline:2px solid #ACC;outline-offset:1px}
.hp{position:absolute;left:-9999px;width:1px;height:1px;opacity:0}
.fm{min-height:1.4em;margin:0;font-weight:600}.fm.ok{color:#5BD69A}.fm.err{color:#FF8A7A}
footer{max-width:1100px;margin:60px auto 0;padding:26px 18px calc(110px + env(safe-area-inset-bottom));display:flex;flex-wrap:wrap;justify-content:space-between;gap:10px;color:#7F889A;font-size:.88rem;border-top:1px solid rgba(255,255,255,.07)}
footer a{text-decoration:none}footer b{color:#ACC}
.dock{position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:30;display:flex;gap:10px;padding:8px;border-radius:20px;background:rgba(18,23,34,.86);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);border:1px solid rgba(255,255,255,.1);box-shadow:0 14px 40px rgba(0,0,0,.45);transform:translateY(140%);transition:transform .4s cubic-bezier(.2,.8,.2,1)}
.dock.on{transform:none}.dock .b{flex:1;padding:12px 10px}
@media (min-width:900px){.dock{display:none}footer{padding-bottom:30px}}
.rv{opacity:0;transform:translateY(26px);transition:opacity .7s,transform .7s cubic-bezier(.2,.8,.2,1)}.rv.in{opacity:1;transform:none}
.lb{position:fixed;inset:0;z-index:50;background:rgba(0,0,0,.92);display:grid;place-items:center;padding:20px}
.lb[hidden]{display:none}.lb img{max-height:86vh;border-radius:14px}
.lbx{position:absolute;top:14px;right:16px;width:44px;height:44px;border-radius:50%;border:0;background:rgba(255,255,255,.12);color:#fff;font-size:1.6rem;cursor:pointer}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}.rv{opacity:1;transform:none}}
`;

const JS = `
var io='IntersectionObserver' in window?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}})},{rootMargin:'0px 0px -8% 0px'}):null;
document.querySelectorAll('.rv').forEach(function(el){io?io.observe(el):el.classList.add('in');});
var dock=document.querySelector('.dock');if(dock){var t=function(){dock.classList.toggle('on',scrollY>window.innerHeight*.6);};addEventListener('scroll',t,{passive:true});t();}
var lb=document.getElementById('lb'),li=lb.querySelector('img');
document.querySelectorAll('.gi').forEach(function(b){b.addEventListener('click',function(){li.src=b.querySelector('img').src;lb.hidden=false;});});
lb.addEventListener('click',function(e){if(e.target!==li)lb.hidden=true;});addEventListener('keydown',function(e){if(e.key==='Escape')lb.hidden=true;});
var f=document.getElementById('ef');if(f){var wa=f.querySelector('.jwa');f.same.addEventListener('change',function(){wa.hidden=f.same.checked;});
if(/[?&]join=1/.test(location.search)){var js=document.getElementById('join');setTimeout(function(){js.scrollIntoView({behavior:'smooth',block:'start'});js.classList.add('hl');setTimeout(function(){f.name.focus();},600);},400);}
f.addEventListener('submit',function(e){e.preventDefault();var m=f.querySelector('.fm'),bt=f.querySelector('button[type=submit]');m.className='fm';
var mob=f.mobile.value.replace(/[^\\d+]/g,''),w=f.same.checked?mob:f.wa.value.replace(/[^\\d+]/g,'');if(f.name.value.trim().length<2){m.textContent='Please write your name.';m.className='fm err';return;}
if(mob.replace(/\\D/g,'').length<10){m.textContent='Please write your 10-digit mobile number.';m.className='fm err';return;}
if(w.replace(/\\D/g,'').length<10){m.textContent='Please write your 10-digit WhatsApp number.';m.className='fm err';return;}
var note=['WhatsApp: '+w,f.addr.value.trim()?'Address: '+f.addr.value.trim():'','Wants: '+f.plan.value,'Time: '+f.slot.value].filter(Boolean).join(' · ');
bt.disabled=true;m.textContent='Sending…';
fetch('/api/public/gym',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({a:'join',code:C,kind:'member',name:f.name.value.trim(),mobile:mob,note:note,website:f.website.value})})
.then(function(r){return r.json();}).then(function(r){bt.disabled=false;if(r.ok){Array.prototype.forEach.call(f.children,function(x){if(!x.classList.contains('jdone'))x.hidden=true;});f.querySelector('.jdone').hidden=false;f.closest('.enq').scrollIntoView({behavior:'smooth',block:'center'});}else{m.textContent=r.error||'Could not send. Please call the gym.';m.className='fm err';}})
.catch(function(){bt.disabled=false;m.textContent='No internet. Please try again.';m.className='fm err';});});}
`;
