import { json, ensureSchema, now, CORS, preflight } from '../../_lib/kdn.js';
import { gadsCfg, signState, authUrl, unseal, accessToken, listCustomers, search, mutate } from '../../_lib/gads.js';

// Gym owner's Google Ads, run from Gym Manager. Owner auth = gym code + the device key (same as /api/public/gym).
//   {a:'status'}  -> {ok, ready, linked, email, cid, cname, cur, ids:[...], camp}
//   {a:'url'}     -> {ok, url}                (Google sign-in page)
//   {a:'choose', cid} | {a:'unlink'}
//   {a:'run', ad:{h,d,k,url,km,bud,days,pin,city,street,phone,imgs}} -> {ok, camp, warn}
//   {a:'report'}  -> {ok, camp:{status,review,budget,days:[...], tot:{...}}}
//   {a:'pause'} | {a:'resume'} | {a:'budget', bud}
const CODE = /^[A-Z0-9]{4,14}$/;
const clean = (c) => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 14);
async function sha(t) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('kdn-gym:' + t)); return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join(''); }
async function owner(db, code, key) { const g = await db.prepare('SELECT * FROM gym_codes WHERE code=?').bind(code).first(); return g && key && g.key_hash === (await sha(key)) ? g : null; }
const str = (v, n) => String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, n);
const day = (ms) => new Date(ms + 5.5 * 3600e3).toISOString().slice(0, 10);

export const onRequestOptions = () => preflight();

export async function onRequestPost({ request, env }) {
  if (!env.DB) return json({ ok: false, error: 'Unavailable' }, 503, CORS);
  await ensureSchema(env.DB);
  let b = {}; try { b = await request.json(); } catch {}
  const db = env.DB, code = clean(b.code);
  if (!CODE.test(code) || !(await owner(db, code, String(b.key || '')))) return json({ ok: false, error: 'Get your gym code first (menu → Gym code).' }, 200, CORS);
  const cfg = await gadsCfg(env);
  if (!cfg) return json({ ok: true, ready: false }, 200, CORS);
  const row = await db.prepare('SELECT * FROM gads_links WHERE code=?').bind(code).first();
  const info = row && row.info ? JSON.parse(row.info) : {};

  if (b.a === 'url') {
    const origin = new URL(request.url).origin;
    return json({ ok: true, url: authUrl(cfg, origin + '/api/gads/callback', await signState(cfg, code)) }, 200, CORS);
  }
  if (b.a === 'unlink') { await db.prepare('DELETE FROM gads_links WHERE code=?').bind(code).run(); return json({ ok: true }, 200, CORS); }
  if (!row || !row.refresh) return json({ ok: true, ready: true, linked: false }, 200, CORS);

  try {
    const at = await accessToken(cfg, await unseal(cfg, row.refresh));
    const camp = row.camp ? { id: row.camp, at: row.camp_at, end: row.end_at } : null;

    if (b.a === 'status') {
      let ids = info.ids || [];
      if (!ids.length) { try { ids = ((await listCustomers(cfg, at)).resourceNames || []).map((r) => r.split('/')[1]); info.ids = ids; await db.prepare('UPDATE gads_links SET info=? WHERE code=?').bind(JSON.stringify(info), code).run(); } catch {} }
      let cid = row.cid, cname = row.cname, cur = row.cur;
      if (!cid && ids.length === 1) cid = ids[0];
      if (cid && !cname) {
        try { const r = await search(cfg, at, cid, 'SELECT customer.descriptive_name, customer.currency_code, customer.manager FROM customer LIMIT 1'); const c = r[0] && r[0].customer || {}; cname = c.descriptiveName || cid; cur = c.currencyCode || 'INR'; } catch { cname = cid; }
        await db.prepare('UPDATE gads_links SET cid=?, cname=?, cur=? WHERE code=?').bind(cid, cname, cur, code).run();
      }
      return json({ ok: true, ready: true, linked: true, email: row.email || '', ids, cid: cid || null, cname: cname || '', cur: cur || 'INR', camp }, 200, CORS);
    }
    if (b.a === 'choose') {
      const cid = String(b.cid || '').replace(/\D/g, '');
      if (!(info.ids || []).includes(cid)) return json({ ok: false, error: 'Pick one of your accounts.' }, 200, CORS);
      await db.prepare('UPDATE gads_links SET cid=?, cname=NULL, cur=NULL, camp=NULL WHERE code=?').bind(cid, code).run();
      return json({ ok: true }, 200, CORS);
    }
    const cid = row.cid;
    if (!cid) return json({ ok: false, error: 'Choose your Google Ads account first.' }, 200, CORS);
    const C = 'customers/' + cid;

    if (b.a === 'run') {
      const ad = b.ad || {};
      const H = (ad.h || []).map((x) => str(x, 30)).filter(Boolean).slice(0, 15), D = (ad.d || []).map((x) => str(x, 90)).filter(Boolean).slice(0, 4);
      const K = (ad.k || []).map((x) => str(x, 80).toLowerCase().replace(/[^a-z0-9 ऀ-ॿ]/g, '')).filter(Boolean).slice(0, 30);
      const url = str(ad.url, 300), km = Math.max(1, Math.min(50, +ad.km || 3)), bud = Math.max(50, Math.min(50000, Math.round(+ad.bud || 300))), days = [0, 7, 15, 30].includes(+ad.days) ? +ad.days : 0;
      const pin = String(ad.pin || '').replace(/\D/g, '').slice(0, 6), city = str(ad.city, 60), street = str(ad.street, 120);
      if (H.length < 3) return json({ ok: false, error: 'Add at least 3 headlines.' }, 200, CORS);
      if (D.length < 2) return json({ ok: false, error: 'Add at least 2 descriptions.' }, 200, CORS);
      if (!K.length) return json({ ok: false, error: 'Add a few keywords.' }, 200, CORS);
      if (!/^https:\/\/[^\s]+\.[^\s]+/.test(url)) return json({ ok: false, error: 'Add the link people open (your website or WhatsApp link).' }, 200, CORS);
      if (pin.length !== 6 || !city) return json({ ok: false, error: 'Add your gym’s pincode and city so Google shows the ad near you.' }, 200, CORS);
      const t = now(), nm = 'KDN · ' + str(ad.name || code, 60) + ' · ' + day(t) + ' ' + String(t).slice(-4);
      const ops = [
        { campaignBudgetOperation: { create: { resourceName: C + '/campaignBudgets/-1', name: nm, amountMicros: String(bud * 1e6), deliveryMethod: 'STANDARD', explicitlyShared: false } } },
        { campaignOperation: { create: Object.assign({ resourceName: C + '/campaigns/-2', name: nm, status: 'ENABLED', advertisingChannelType: 'SEARCH', campaignBudget: C + '/campaignBudgets/-1', targetSpend: {}, containsEuPoliticalAdvertising: 'DOES_NOT_CONTAIN_EU_POLITICAL_ADVERTISING', networkSettings: { targetGoogleSearch: true, targetSearchNetwork: false, targetContentNetwork: false, targetPartnerSearchNetwork: false } }, days ? { endDateTime: day(t + days * 864e5) + ' 23:59:59' } : {}) } },
        { adGroupOperation: { create: { resourceName: C + '/adGroups/-3', name: 'Gym near me', campaign: C + '/campaigns/-2', status: 'ENABLED', type: 'SEARCH_STANDARD' } } },
        { adGroupAdOperation: { create: { adGroup: C + '/adGroups/-3', status: 'ENABLED', ad: { finalUrls: [url], responsiveSearchAd: { headlines: H.map((text) => ({ text })), descriptions: D.map((text) => ({ text })) } } } } },
        ...K.map((text) => ({ adGroupCriterionOperation: { create: { adGroup: C + '/adGroups/-3', status: 'ENABLED', keyword: { text, matchType: 'PHRASE' } } } })),
        { campaignCriterionOperation: { create: { campaign: C + '/campaigns/-2', proximity: { address: { postalCode: pin, cityName: city, streetAddress: street || undefined, countryCode: 'IN' }, radius: km, radiusUnits: 'KILOMETERS' } } } },
        ...['1000', '1023'].map((l) => ({ campaignCriterionOperation: { create: { campaign: C + '/campaigns/-2', language: { languageConstant: 'languageConstants/' + l } } } })),
        ...['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'].map((d) => ({ campaignCriterionOperation: { create: { campaign: C + '/campaigns/-2', adSchedule: { dayOfWeek: d, startHour: 6, startMinute: 'ZERO', endHour: 22, endMinute: 'ZERO' } } } }))
      ];
      let res;
      try { res = await mutate(cfg, at, cid, ops); }
      catch (e) {
        if (days && /end_date_time|endDateTime/i.test(e.message)) { delete ops[1].campaignOperation.create.endDateTime; res = await mutate(cfg, at, cid, ops); }
        else throw e;
      }
      const campRn = res.mutateOperationResponses[1].campaignResult.resourceName, campId = campRn.split('/').pop();
      // Extras: call button and photos. A failure here does not stop the ad.
      const warn = [], extra = [];
      const phone = String(ad.phone || '').replace(/\D/g, '').slice(-10);
      if (phone.length === 10) extra.push({ assetOperation: { create: { resourceName: C + '/assets/-11', callAsset: { countryCode: 'IN', phoneNumber: phone } } } }, { campaignAssetOperation: { create: { campaign: campRn, asset: C + '/assets/-11', fieldType: 'CALL' } } });
      (ad.imgs || []).slice(0, 4).forEach((im, i) => {
        const data = String(im && im.d || '').replace(/^data:image\/\w+;base64,/, '');
        if (data.length > 1000 && data.length < 1600000) extra.push({ assetOperation: { create: { resourceName: C + '/assets/-' + (20 + i), name: 'KDN gym photo ' + day(t) + ' ' + t + '-' + i, imageAsset: { data } } } }, { campaignAssetOperation: { create: { campaign: campRn, asset: C + '/assets/-' + (20 + i), fieldType: 'AD_IMAGE' } } });
      });
      if (extra.length) { try { await mutate(cfg, at, cid, extra); } catch (e) { warn.push('The ad is live, but Google did not take the call button or photos: ' + e.message); } }
      await db.prepare('UPDATE gads_links SET camp=?, camp_at=?, end_at=? WHERE code=?').bind(campId, t, days ? t + days * 864e5 : null, code).run();
      return json({ ok: true, camp: { id: campId, at: t }, warn }, 200, CORS);
    }

    if (!camp) return json({ ok: false, error: 'No ad yet.' }, 200, CORS);
    const campRn = C + '/campaigns/' + camp.id;
    if (b.a === 'pause' || b.a === 'resume') {
      await mutate(cfg, at, cid, [{ campaignOperation: { update: { resourceName: campRn, status: b.a === 'pause' ? 'PAUSED' : 'ENABLED' }, updateMask: 'status' } }]);
      return json({ ok: true }, 200, CORS);
    }
    if (b.a === 'budget') {
      const bud = Math.max(50, Math.min(50000, Math.round(+b.bud || 0)));
      const r = await search(cfg, at, cid, 'SELECT campaign.campaign_budget FROM campaign WHERE campaign.id = ' + camp.id);
      const brn = r[0] && r[0].campaign && r[0].campaign.campaignBudget; if (!brn) return json({ ok: false, error: 'Budget not found.' }, 200, CORS);
      await mutate(cfg, at, cid, [{ campaignBudgetOperation: { update: { resourceName: brn, amountMicros: String(bud * 1e6) }, updateMask: 'amount_micros' } }]);
      return json({ ok: true }, 200, CORS);
    }
    if (b.a === 'report') {
      const M = 'metrics.impressions, metrics.clicks, metrics.cost_micros, metrics.phone_calls, metrics.conversions';
      const tot = await search(cfg, at, cid, 'SELECT campaign.id, campaign.status, campaign.serving_status, campaign.primary_status, campaign_budget.amount_micros, ' + M + ' FROM campaign WHERE campaign.id = ' + camp.id + ' AND segments.date DURING LAST_30_DAYS');
      const daily = await search(cfg, at, cid, 'SELECT segments.date, ' + M + ' FROM campaign WHERE campaign.id = ' + camp.id + ' AND segments.date DURING LAST_14_DAYS ORDER BY segments.date');
      let review = '';
      try { const a = await search(cfg, at, cid, 'SELECT ad_group_ad.policy_summary.approval_status, ad_group_ad.policy_summary.review_status FROM ad_group_ad WHERE campaign.id = ' + camp.id + ' LIMIT 1'); const p = a[0] && a[0].adGroupAd && a[0].adGroupAd.policySummary || {}; review = p.approvalStatus || p.reviewStatus || ''; } catch {}
      let base = null;
      if (!tot.length) { const r = await search(cfg, at, cid, 'SELECT campaign.status, campaign.primary_status, campaign_budget.amount_micros FROM campaign WHERE campaign.id = ' + camp.id); base = r[0] || {}; }
      const sum = { imp: 0, clk: 0, cost: 0, calls: 0, conv: 0 };
      tot.forEach((r) => { const m = r.metrics || {}; sum.imp += +m.impressions || 0; sum.clk += +m.clicks || 0; sum.cost += (+m.costMicros || 0) / 1e6; sum.calls += +m.phoneCalls || 0; sum.conv += +m.conversions || 0; });
      const f = tot[0] || base || {};
      return json({ ok: true, cur: row.cur || 'INR', camp: { id: camp.id, at: camp.at, end: camp.end, status: (f.campaign || {}).status || '', primary: (f.campaign || {}).primaryStatus || '', review, budget: ((+(f.campaignBudget || {}).amountMicros) || 0) / 1e6, tot: sum,
        days: daily.map((r) => ({ d: r.segments.date, imp: +r.metrics.impressions || 0, clk: +r.metrics.clicks || 0, cost: (+r.metrics.costMicros || 0) / 1e6, calls: +r.metrics.phoneCalls || 0 })) } }, 200, CORS);
    }
    return json({ ok: false, error: 'Unknown action' }, 200, CORS);
  } catch (e) {
    if (e.relink) { await db.prepare('UPDATE gads_links SET refresh=NULL WHERE code=?').bind(code).run(); return json({ ok: false, relink: true, error: e.message }, 200, CORS); }
    let msg = e.message || 'Google Ads error';
    if (/billing|payment/i.test(msg)) msg = 'Add a payment method in your Google Ads account first (Billing), then tap Run again. ' + msg;
    if (/NOT_ADS_USER|not associated with any Ads accounts/i.test(msg)) msg = 'This Google account has no Google Ads account yet. Create one free at ads.google.com, then connect again.';
    if (/DEVELOPER_TOKEN|access level|PERMISSION_DENIED.*project|not approved/i.test(msg)) msg = 'KDN is still waiting for Google’s approval to run ads from the app. Use the step-by-step guide for now. (' + msg + ')';
    return json({ ok: false, error: msg }, 200, CORS);
  }
}
