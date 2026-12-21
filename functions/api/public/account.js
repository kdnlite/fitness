import { json, ensureSchema, CORS, preflight, cleanEmail, now, PLANS, activate, getContent, sendMail, welcomeText } from '../../_lib/kdn.js';

// Public account API used by the apps.
//   POST {action:'login', email, kdn}           -> the plan bought on the website (or in the iPhone app)
//   POST {action:'iap', txid, jws?, email?, name?, app?} -> an App Store purchase, checked with Apple, then activated
//   POST {action:'google', credential}       -> Sign in with Google: the Gmail's plan (Google ID token checked with Google)
//   POST {action:'delete', email, kdn}          -> deletes the account (payment records stay for tax law, without the email)
//
// App Store purchases are checked with the App Store Server API. Secrets (Cloudflare Pages -> Settings -> Variables):
//   APPLE_IAP_ISSUER  (Issuer ID, App Store Connect -> Users and Access -> Integrations -> In-App Purchase)
//   APPLE_IAP_KEY_ID  (Key ID of the In-App Purchase key)
//   APPLE_IAP_P8      (the .p8 file's text, BEGIN/END lines included)

// Google sign-in (Google Cloud project kdn-fitness, OAuth client "KDN Fitness Sign-in"). The client ID is public.
const GOOGLE_CLIENT_ID = '313104349880-mp8sa7pg0j2ijb97m1ae4h0l7n2ok90c.apps.googleusercontent.com';

const BUNDLES = { 'com.kdnfitness.app': 'fit', 'com.kdnfitness.gym': 'gym' };
// Product ids: com.kdnfitness.app.ind.3m  (plan ind|fam|pro, months 1|3|6|12)
const PROD = /^com\.kdnfitness\.(app|gym)\.(ind|fam|pro|gym|gymp|gyme)\.(1|3|6|12)m$/;

const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const b64uStr = (s) => b64u(new TextEncoder().encode(s));
function b64uJson(part) {
  const s = part.replace(/-/g, '+').replace(/_/g, '/');
  return JSON.parse(decodeURIComponent(escape(atob(s + '='.repeat((4 - (s.length % 4)) % 4)))));
}

async function appleToken(env, bid) {
  const pem = String(env.APPLE_IAP_P8 || '').replace(/-----[^-]+-----/g, '').replace(/\s+/g, '');
  const der = Uint8Array.from(atob(pem), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey('pkcs8', der, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const t = Math.floor(Date.now() / 1000);
  const head = b64uStr(JSON.stringify({ alg: 'ES256', kid: env.APPLE_IAP_KEY_ID, typ: 'JWT' }));
  const body = b64uStr(JSON.stringify({ iss: env.APPLE_IAP_ISSUER, iat: t, exp: t + 600, aud: 'appstoreconnect-v1', bid }));
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, new TextEncoder().encode(`${head}.${body}`));
  return `${head}.${body}.${b64u(sig)}`;
}

// Ask Apple for the transaction: production first, then sandbox (App Review and TestFlight buy in sandbox).
async function appleTx(env, txid, bid) {
  const tok = await appleToken(env, bid);
  for (const host of ['api.storekit.itunes.apple.com', 'api.storekit-sandbox.itunes.apple.com']) {
    const r = await fetch(`https://${host}/inApps/v1/transactions/${encodeURIComponent(txid)}`, { headers: { authorization: `Bearer ${tok}` } });
    if (r.status === 404) continue;
    if (!r.ok) throw new Error(`Apple answered ${r.status}`);
    const j = await r.json();
    const tx = b64uJson(String(j.signedTransactionInfo || '').split('.')[1] || '');
    return { tx, env: host.includes('sandbox') ? 'sandbox' : 'production' };
  }
  return null;
}

function userOut(u) {
  return { ok: true, email: /@ios\.kdnfitness\.com$/.test(u.email) ? '' : u.email, kdn: u.kdn_id, name: u.name || '', plan: u.plan, until: u.valid_until, status: u.status };
}

export async function onRequestPost({ request, env }) {
  if (!env.DB) return json({ error: 'Unavailable' }, 503, CORS);
  await ensureSchema(env.DB);
  let b = {};
  try { b = await request.json(); } catch {}
  const db = env.DB, act = String(b.action || '');
  const no = (reason, extra = {}) => json({ ok: false, reason, ...extra }, 200, CORS);

  if (act === 'login' || act === 'delete') {
    const kdn = String(b.kdn || '').trim().toUpperCase();
    const em = cleanEmail(b.email);
    if (!/^KDN-[A-Z0-9]{6}$/.test(kdn)) return no('Enter your KDN ID, for example KDN-AB12CD.');
    // The KDN ID is the password; the email is optional for accounts made in the iPhone app without one.
    const u = await db.prepare('SELECT * FROM users WHERE kdn_id=?').bind(kdn).first();
    if (!u || (em && u.email !== em) || (!em && !/@ios\.kdnfitness\.com$/.test(u.email))) return no('This email and KDN ID do not match an account. Check both and try again.');
    if (act === 'delete') {
      const t = now(), stamp = new Date(t).toISOString().slice(0, 10);
      await db.prepare("UPDATE payments SET email=NULL, note=COALESCE(NULLIF(note,'') || ' ','') || ? WHERE email=?").bind(`Account deleted ${stamp}.`, u.email).run();
      await db.prepare('DELETE FROM users WHERE id=?').bind(u.id).run();
      return json({ ok: true, deleted: true }, 200, CORS);
    }
    if (u.status !== 'active') return no('This account is not active. Reply to your KDN email for help.');
    return json(userOut(u), 200, CORS);
  }

  if (act === 'google') {
    const cred = String(b.credential || '');
    if (!/^[\w-]+\.[\w-]+\.[\w-]+$/.test(cred)) return no('Google sign-in did not finish. Try again.');
    let t = null;
    try {
      const r = await fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(cred));
      if (r.ok) t = await r.json();
    } catch {}
    if (!t || t.aud !== GOOGLE_CLIENT_ID || !/^(https:\/\/)?accounts\.google\.com$/.test(t.iss || '') ||
        String(t.email_verified) !== 'true' || !(Number(t.exp) * 1000 > Date.now())) return no('Google sign-in did not finish. Try again.');
    const em = cleanEmail(t.email);
    const u = em && await db.prepare('SELECT * FROM users WHERE email=?').bind(em).first();
    if (!u) return no('No KDN plan was found for ' + (em || 'this Google account') + '. Pick a plan below, or log in with your KDN ID.', { email: em || '' });
    if (u.status !== 'active') return no('This account is not active. Reply to your KDN email for help.');
    return json(userOut(u), 200, CORS);
  }

  if (act === 'iap') {
    const txid = String(b.txid || '').replace(/[^0-9]/g, '');
    if (!txid) return no('No purchase was found.');
    let tx = null, where = '';
    if (env.APPLE_IAP_P8 && env.APPLE_IAP_KEY_ID && env.APPLE_IAP_ISSUER) {
      try {
        const bid = b.app === 'gym' ? 'com.kdnfitness.gym' : 'com.kdnfitness.app';
        const r = await appleTx(env, txid, bid);
        if (!r) return no('Apple does not know this purchase yet. Try Restore purchases in a minute.');
        tx = r.tx; where = r.env;
      } catch (e) { return no('Could not check the purchase with Apple. Try Restore purchases in a minute.', { retry: true }); }
    } else {
      // Apple key not added yet: read the signed transaction from the phone and keep the payment for review.
      try { tx = b64uJson(String(b.jws || '').split('.')[1] || ''); where = 'unverified'; } catch { return no('No purchase was found.'); }
      if (String(tx.transactionId) !== txid) return no('No purchase was found.');
    }
    const m = PROD.exec(String(tx.productId || ''));
    if (!BUNDLES[tx.bundleId] || !m) return no('This purchase is not for KDN.');
    if (tx.revocationDate) return no('This purchase was refunded by Apple.');
    const plan = m[2], months = Number(m[3]);
    if (!PLANS[plan]) return no('This purchase is not for KDN.');
    const ref = `apple:${tx.transactionId}`;
    const seen = await db.prepare('SELECT email FROM payments WHERE ref=?').bind(ref).first();
    let u;
    if (seen && seen.email) {
      u = await db.prepare('SELECT * FROM users WHERE email=?').bind(seen.email).first();
    } else {
      const email = cleanEmail(b.email) || `apple-${tx.originalTransactionId || tx.transactionId}@ios.kdnfitness.com`;
      u = await activate(env, { email, name: String(b.name || '').slice(0, 60) || null, plan, months });
      const paise = Math.round(Number(tx.price || 0) / 10); // Apple sends price in milli-units
      await db.prepare(
        `INSERT INTO payments (ref,source,email,plan,amount,currency,status,method,coupon,note,created_at)
         VALUES (?, 'apple', ?, ?, ?, ?, ?, 'app_store', NULL, ?, ?) ON CONFLICT(ref) DO NOTHING`
      ).bind(ref, email, plan, paise, tx.currency || 'INR', where === 'unverified' ? 'review' : 'captured',
        where === 'unverified' ? 'Not checked with Apple: add the App Store key (APPLE_IAP_*).' : (where === 'sandbox' ? 'Sandbox (test) purchase.' : null),
        Number(tx.purchaseDate) || now()).run();
      if (!/@ios\.kdnfitness\.com$/.test(email)) {
        try { const c = await getContent(db); await sendMail(env, { to: email, subject: 'Your KDN Fitness plan is active', text: welcomeText(u, c.signature) }); } catch {}
      }
    }
    if (!u) return no('Could not find the account for this purchase.');
    return json(userOut(u), 200, CORS);
  }

  return no('Unknown request.');
}

export const onRequestOptions = () => preflight();
