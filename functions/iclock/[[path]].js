import { bioSchema, SN } from '../_lib/bio.js';
// ADMS / iClock push endpoint for attendance machines. Set on the machine: Cloud Server / ADMS -> server kdnfitness.com, port 80 (or 443), path /iclock/cdata.
//   GET  /iclock/cdata?SN=..&options=all   -> settings for the machine
//   POST /iclock/cdata?SN=..&table=ATTLOG  -> punches, one per line: PIN <tab> YYYY-MM-DD HH:MM:SS <tab> ...
//   GET  /iclock/getrequest?SN=..          -> no commands ("OK")
// Punches are kept only for machines a gym has linked in Gym Manager; others are answered "OK" and dropped.
const txt = (s) => new Response(s, { headers: { 'content-type': 'text/plain' } });
export async function onRequest({ request, env, params }) {
  const url = new URL(request.url), part = (params.path || []).join('/').toLowerCase(), sn = url.searchParams.get('SN') || url.searchParams.get('sn') || '';
  const db = env.DB;
  if (!db || !SN.test(sn)) return txt('OK');
  await bioSchema(db);
  const dev = await db.prepare('SELECT sn, code FROM bio_dev WHERE sn=?').bind(sn).first();
  const t = Math.floor(Date.now() / 1000);
  if (dev) { try { await db.prepare('UPDATE bio_dev SET seen_at=?, ip=? WHERE sn=?').bind(t, request.headers.get('cf-connecting-ip') || '', sn).run(); } catch {} }
  if (part.startsWith('cdata') && request.method === 'GET') {
    return txt(['GET OPTION FROM: ' + sn, 'ATTLOGStamp=None', 'OPERLOGStamp=9999', 'ATTPHOTOStamp=None', 'ErrorDelay=30', 'Delay=10', 'TransTimes=00:00;14:05',
      'TransInterval=1', 'TransFlag=TransData AttLog', 'TimeZone=5.5', 'Realtime=1', 'Encrypt=None'].join('\n') + '\n');
  }
  if (part.startsWith('cdata') && request.method === 'POST') {
    const table = (url.searchParams.get('table') || '').toUpperCase();
    const body = await request.text();
    if (table !== 'ATTLOG' || !dev) return txt('OK');
    const lines = body.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).slice(0, 2000);
    let n = 0;
    for (const l of lines) {
      const f = l.split('\t'), pin = String(f[0] || '').trim().replace(/^0+(?=\d)/, ''), ts = String(f[1] || '').trim();
      if (!/^\w{1,24}$/.test(pin) || !/^\d{4}-\d\d-\d\d \d\d:\d\d(:\d\d)?$/.test(ts)) continue;
      try { await db.prepare('INSERT OR IGNORE INTO bio_punch (sn,pin,ts,at) VALUES (?,?,?,?)').bind(sn, pin, ts.slice(0, 16), t).run(); n++; } catch {}
    }
    try { await db.prepare('DELETE FROM bio_punch WHERE sn=? AND at<?').bind(sn, t - 45 * 86400).run(); } catch {}
    return txt('OK: ' + n);
  }
  return txt('OK');
}
