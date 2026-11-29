import { json, ensureSchema, CORS, preflight, referrer, REFER_DAYS } from '../../_lib/kdn.js';

// Public: check a coupon code. POST {code, plan}. Does not use up the coupon;
// a use is counted when the Razorpay payment (with notes.coupon) is captured.
export async function onRequestPost({ request, env }) {
  if (!env.DB) return json({ error: 'Unavailable' }, 503, CORS);
  await ensureSchema(env.DB);
  let b = {};
  try { b = await request.json(); } catch {}
  const code = String(b.code || '').trim().toLowerCase();
  if (!code) return json({ valid: false, reason: 'Enter a coupon code first.' }, 200, CORS);
  const c = await env.DB.prepare('SELECT * FROM coupons WHERE code=?').bind(code).first();
  const no = (reason) => json({ valid: false, reason }, 200, CORS);
  if (!c && /^kdn-/.test(code)) {
    const r = await referrer(env.DB, code);
    if (!r) return no('That KDN ID is not active. Check it with your friend.');
    return json({ valid: true, code: r.kdn_id, kind: 'refer', value: REFER_DAYS, plan: null }, 200, CORS);
  }
  if (!c || !c.active) return no('That coupon is not valid. Check the spelling and try again.');
  if (c.expires_at && c.expires_at < Date.now()) return no('This coupon has expired.');
  if (c.max_uses != null && c.used >= c.max_uses) return no('This coupon has been fully used.');
  if (c.plan && b.plan && c.plan !== b.plan) return no('This coupon does not apply to this plan.');
  return json({ valid: true, code: c.code, kind: c.kind, value: c.value, plan: c.plan }, 200, CORS);
}

export const onRequestOptions = () => preflight();
