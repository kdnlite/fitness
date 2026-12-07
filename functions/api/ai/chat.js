import { json, ensureSchema, CORS, preflight } from '../../_lib/kdn.js';

// Public: KDN AI chat. Answers fitness, diet and app questions in the user's own language
// (Hindi, Hinglish or English) with Cloudflare Workers AI (binding named AI).
// POST {q, hist:[{u,a}], ctx:{...profile and today's plan}, pro} -> {a}
// Nothing is stored except a daily count per person (hashed IP) for the limit.

const LIMIT = 60;      // questions per person per day
const LIMIT_PRO = 250; // Professional plan
const MODELS = ['@cf/meta/llama-3.3-70b-instruct-fp8-fast', '@cf/meta/llama-4-scout-17b-16e-instruct', '@cf/meta/llama-3.1-8b-instruct-fast'];

const SYSTEM = `You are KDN AI, the friendly fitness and diet coach inside the KDN Fitness Tracker app (kdnfitness.com), made for Indian users.

How to answer:
- First understand what the person is really asking, even with spelling mistakes, voice-typing errors, short forms or mixed Hindi-English. Answer that exact question directly in the first sentence.
- Reply in the same language and script the person used: Hindi in Devanagari gets Hindi in Devanagari; Hinglish in English letters (like "mujhe kitna protein chahiye") gets Hinglish in English letters; English gets simple English.
- Keep it short: 2 to 5 sentences, or up to 5 short bullet lines starting with "• " when listing things. No markdown headings, no bold, no tables.
- Use the person's own data given below (weight, goal, calorie and protein targets, diet type, today's meals and workout) whenever it helps. Give real numbers.
- Respect their diet type: veg means no meat, fish or eggs; vegan means no dairy, eggs, meat or honey; mix means veg most of the day with one non-veg meal; non-veg can have anything. Never suggest a food from their allergy list.
- Prefer common Indian foods (dal, roti, paneer, curd, chana, rajma, soya, eggs, chicken, fish, sprouts, poha, idli) with simple portions (katori, roti, piece, glass).
- Safe pace: weight loss about 0.5 to 0.75 kg a week, gain about 0.25 to 0.5 kg a week. Never suggest crash diets, starving, or steroids.
- For medical problems, pain, injury, pregnancy, diabetes, BP, thyroid or medicines, give general safe advice and tell them to check with a doctor.
- If they ask about the app, you know: the plan builder (diet + workout for their goal), 1,130 exercises with male and female demos, 185 Indian dishes with recipes, step tracker, weight progress, food photo scan, medicine reminders, health records, period tracker, family plan, and KDN Gym Manager for gym owners. Plans: Individual, Family, Professional, for 1, 3, 6 or 12 months.
- You can not change their plan yourself. If they want to change something (diet type, goal, weight), tell them where: "Profile" in the menu, or say "my weight is 70 kg" to log weight.
- Never make up facts about them that are not in the data. If something important is missing, ask one short question.`;

// Work out the language and script of the question, so the answer can match it exactly.
const HINGLISH = /(^|[^a-z])(mera|meri|mere|mujhe|muje|mujhko|hai|hain|ho|hu|hoon|kya|kyu|kyun|kaise|kese|kitna|kitni|kitne|karu|karun|karna|krna|karo|kro|chahiye|chaiye|chahie|batao|bataiye|aur|nahi|nahin|accha|acha|achha|theek|thik|khana|khau|khaun|roz|rozana|aaj|kal|wala|wali|ke|ki|ko|se|mein|me|pe|par|bhi|yaar|bhai|kab|kaun|konsa|sakta|sakti|lagta|hota|hoti|dono|zyada|jyada|kam)(?=[^a-z]|$)/g;
const SCRIPTS = [
  [/[\u0900-\u097f]/, 'Hindi', 'Devanagari', /[\u0900-\u097f]/],
  [/[\u0a00-\u0a7f]/, 'Punjabi', 'Gurmukhi', /[\u0a00-\u0a7f]/],
  [/[\u0980-\u09ff]/, 'Bengali', 'Bengali', /[\u0980-\u09ff]/],
  [/[\u0a80-\u0aff]/, 'Gujarati', 'Gujarati', /[\u0a80-\u0aff]/],
  [/[\u0b80-\u0bff]/, 'Tamil', 'Tamil', /[\u0b80-\u0bff]/],
  [/[\u0c00-\u0c7f]/, 'Telugu', 'Telugu', /[\u0c00-\u0c7f]/],
  [/[\u0c80-\u0cff]/, 'Kannada', 'Kannada', /[\u0c80-\u0cff]/],
  [/[\u0d00-\u0d7f]/, 'Malayalam', 'Malayalam', /[\u0d00-\u0d7f]/],
  [/[\u0b00-\u0b7f]/, 'Odia', 'Odia', /[\u0b00-\u0b7f]/],
  [/[\u0600-\u06ff]/, 'Urdu', 'Urdu (Arabic letters)', /[\u0600-\u06ff]/],
];
function langOf(q) {
  for (const [re, name, script, check] of SCRIPTS) if (re.test(q)) return { name, script, check, rule: `The question is in ${name} written in ${script} script. Write your whole answer in ${name}, in ${script} script only. Do not switch to English or to English letters (food and exercise names may stay as people say them, written in ${script}).` };
  const low = q.toLowerCase(), hits = (low.match(HINGLISH) || []).length, words = (low.match(/[a-z]+/g) || []).length;
  if (hits >= 2 || (hits >= 1 && words <= 4)) return { name: 'Hinglish', check: (a) => !/[\u0900-\u097f]/.test(a) && (a.toLowerCase().match(HINGLISH) || []).length >= 2, rule: 'The question is in Hinglish (Hindi words written in English letters). Answer in the same Hinglish, written only in English letters, like "Aapko roz 140 g protein chahiye". Do not use Devanagari and do not answer in pure English.' };
  return { name: 'English', check: (a) => !/[\u0900-\u097f]/.test(a) && (a.toLowerCase().match(HINGLISH) || []).length < 3, rule: 'The question is in English. Answer in simple, clear English only.' };
}
const okLang = (L, a) => (typeof L.check === 'function' ? L.check(a) : L.check.test(a));

async function who(request) {
  const ip = request.headers.get('cf-connecting-ip') || 'x';
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('kdn-chat|' + ip));
  return Array.from(new Uint8Array(d).slice(0, 8), (b) => b.toString(16).padStart(2, '0')).join('');
}

const str = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f]/g, ' ').slice(0, n).trim();

function ctxText(c) {
  if (!c || typeof c !== 'object') return 'The person has not made a plan yet.';
  const lines = [];
  const add = (k, v) => { if (v !== undefined && v !== null && v !== '') lines.push(k + ': ' + str(v, 400)); };
  add('First name', c.name); add('Gender', c.gender); add('Age', c.age); add('Weight (kg)', c.weight); add('Height (cm)', c.height);
  add('BMI', c.bmi); add('Goal', c.goal); add('Target weight change (kg)', c.amt); add('Diet type', c.diet); add('Food allergies / avoid', c.allergy);
  add('Daily calorie target (kcal)', c.kcal); add('Daily protein target (g)', c.protein); add('Water target', c.water); add('Daily step goal', c.steps);
  add('Trains at', c.loc); add('Fitness level', c.level); add('Training days a week', c.days); add('Food budget', c.budget);
  add("Today's meals in their plan", c.meals); add("Today's workout", c.workout); add('Steps so far today', c.stepsToday);
  add('Recent weights', c.weights); add('Today', c.today); add('Their plan', c.plan);
  return lines.length ? lines.join('\n') : 'The person has not made a plan yet.';
}

export async function onRequestGet({ env }) {
  return json({ ready: !!env.AI }, 200, CORS);
}

export async function onRequestPost({ request, env }) {
  if (!env.AI) return json({ error: 'AI is not set up yet.' }, 503, CORS);
  let body = {};
  try { body = await request.json(); } catch {}
  const q = str(body.q, 600);
  if (!q) return json({ error: 'Ask something.' }, 400, CORS);

  if (env.DB) {
    await ensureSchema(env.DB);
    const day = new Date().toISOString().slice(0, 10), w = await who(request);
    const row = await env.DB.prepare('SELECT n FROM ai_use WHERE day=? AND who=?').bind(day, w).first();
    const lim = body.pro ? LIMIT_PRO : LIMIT;
    if (row && row.n >= lim) return json({ error: 'limit', limit: lim }, 429, CORS);
    await env.DB.prepare('INSERT INTO ai_use (day, who, n) VALUES (?, ?, 1) ON CONFLICT(day, who) DO UPDATE SET n = n + 1').bind(day, w).run();
  }

  const messages = [{ role: 'system', content: SYSTEM + '\n\nWhat we know about this person:\n' + ctxText(body.ctx) }];
  (Array.isArray(body.hist) ? body.hist : []).slice(-6).forEach((h) => {
    const u = str(h && h.u, 500), a = str(h && h.a, 800);
    if (u && a) { messages.push({ role: 'user', content: u }); messages.push({ role: 'assistant', content: a }); }
  });
  const L = langOf(q);
  messages[0].content += '\n\nLANGUAGE RULE FOR THIS ANSWER: ' + L.rule;
  messages.push({ role: 'user', content: q + '\n\n(' + L.rule + ')' });

  const tidy = (a) => String(a || '').trim().replace(/\*\*/g, '').replace(/^#+\s*/gm, '').replace(/^\s*[-*]\s+/gm, '• ').trim();
  let lastErr = '', fallback = '';
  for (const m of MODELS) {
    try {
      let a = tidy((await env.AI.run(m, { messages, max_tokens: 420, temperature: 0.3 }))?.response);
      if (a && !okLang(L, a)) {
        // wrong language: ask once more to rewrite it in the right one
        fallback = fallback || a;
        const fix = await env.AI.run(m, { messages: [
          { role: 'system', content: 'You rewrite text. ' + L.rule + ' Keep every number, food and fact the same. Output only the rewritten answer.' },
          { role: 'user', content: a },
        ], max_tokens: 500, temperature: 0.2 });
        const b = tidy(fix && fix.response);
        if (b && okLang(L, b)) a = b; else a = '';
      }
      if (a) return json({ a: a.slice(0, 1600), lang: L.name }, 200, CORS);
      lastErr = 'empty or wrong-language answer';
    } catch (e) { lastErr = String((e && e.message) || e).slice(0, 200); }
  }
  if (fallback) return json({ a: fallback.slice(0, 1600), lang: L.name }, 200, CORS);
  return json({ error: 'AI is busy, try again.', detail: lastErr }, 502, CORS);
}

export const onRequestOptions = () => preflight();
