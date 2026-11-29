import { json, ensureSchema, cleanEmail, now, CORS, preflight } from '../../_lib/kdn.js';

// Public: contact form and account-deletion requests from kdnfitness.com/contact and /delete-account.
// POST {name, email, topic, message, website}. The message is saved to the admin inbox (messages table)
// so it can be answered from kdnfitness.com/admin. "website" is a hidden trap field for bots.
const TOPICS = {
  help: 'Help with my plan',
  pay: 'Payment or refund',
  gym: 'Gym Manager demo',
  delete: 'Delete my account and data',
  other: 'Something else',
};

export async function onRequestPost({ request, env }) {
  if (!env.DB) return json({ ok: false, error: 'Unavailable' }, 503, CORS);
  await ensureSchema(env.DB);
  let b = {};
  try { b = await request.json(); } catch {}
  if (b.website) return json({ ok: true }, 200, CORS);
  const email = cleanEmail(b.email);
  const name = String(b.name || '').trim().slice(0, 80);
  const topic = TOPICS[b.topic] ? b.topic : 'other';
  const message = String(b.message || '').trim().slice(0, 4000);
  if (!email) return json({ ok: false, error: 'Please enter a valid email address.' }, 200, CORS);
  if (topic !== 'delete' && message.length < 5) return json({ ok: false, error: 'Please write your message.' }, 200, CORS);

  // At most 5 messages a day from one address on the internet.
  const ip = request.headers.get('cf-connecting-ip') || 'x';
  const day = new Date().toISOString().slice(0, 10);
  const who = 'contact:' + ip;
  const row = await env.DB.prepare('SELECT n FROM ai_use WHERE day=? AND who=?').bind(day, who).first();
  if (row && row.n >= 5) return json({ ok: false, error: 'You have sent several messages today. Please email support@kdnfitness.com instead.' }, 200, CORS);
  await env.DB.prepare('INSERT INTO ai_use (day,who,n) VALUES (?,?,1) ON CONFLICT(day,who) DO UPDATE SET n=n+1').bind(day, who).run();

  const subject = (topic === 'delete' ? '[Delete request] ' : '[Website] ') + TOPICS[topic];
  const text = `${TOPICS[topic]}\nFrom: ${name || '(no name)'} <${email}>\n\n${message || '(no message)'}`;
  await env.DB.prepare(
    `INSERT INTO messages (direction,message_id,peer_email,peer_name,subject,text_body,is_read,status,created_at)
     VALUES ('in',?,?,?,?,?,0,'received',?)`
  ).bind('form-' + crypto.randomUUID(), email, name || null, subject, text, now()).run();
  return json({ ok: true }, 200, CORS);
}

export const onRequestOptions = () => preflight();
