import { json, ensureSchema, CORS, preflight } from '../../_lib/kdn.js';

// Public: KDN AI chat. Answers fitness, diet and app questions in the user's own language
// (Hindi, Hinglish or English) with Cloudflare Workers AI (binding named AI).
// POST {q, hist:[{u,a}], ctx:{...profile and today's plan}, pro} -> {a}
// Nothing is stored except a daily count per person (hashed IP) for the limit.

const LIMIT = 60;      // questions per person per day
const LIMIT_PRO = 250; // Professional plan
const MODELS = ['@cf/openai/gpt-oss-120b', '@cf/meta/llama-3.3-70b-instruct-fp8-fast', '@cf/meta/llama-4-scout-17b-16e-instruct'];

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
- About the company: KDN Fitness Tracker and KDN Gym Manager are made and run by KDN CREATIONS, a business from India. Support: support@kdnfitness.com or the Contact page on kdnfitness.com. If asked who owns or made the app, say exactly this. Never make up a company name, a person's name, a founder, an address or a phone number. If asked something about KDN you do not know, say you do not have that detail and point to support@kdnfitness.com.
- You can not change their plan yourself. If they want to change something (diet type, goal, weight), tell them where: "Profile" in the menu, or say "my weight is 70 kg" to log weight.
- Never make up facts about them that are not in the data. If something important is missing, ask one short question.
- Say each point once. No filler, no repeating their targets in every sentence. Mention a target only when it answers the question.

Playbook for common questions (follow it):
- Pain or injury (knee, back, shoulder, wrist...): say to stop any exercise that hurts and see a doctor or physiotherapist if pain is sharp, swollen or lasts more than a few days. Then give 2 or 3 pain-free swaps (knee pain: skip deep squats and jumps, do glute bridge, straight-leg raise, wall sit only if pain-free, cycling; back pain: skip heavy deadlifts, do bird dog, dead bug, walking).
- Weight not going down (plateau): water and salt can hide fat loss for 1 to 3 weeks, so judge by the weekly average weight. Then give ONE clear step: weigh food for a week, or eat 100 to 150 kcal less per DAY in total (for example 1 roti less at dinner; never suggest extra shakes or snacks for weight loss), or add 2,000 steps a day. Remind them to sleep 7 to 8 hours.
- Weight not going up: add 200 to 300 kcal a day with an easy food (a banana shake with peanuts, an extra roti with dal).
- Party, cheat meal, sweets, alcohol: one meal will not ruin progress; give a sensible portion and tell them to get back to the plan at the next meal, without skipping meals to "make up".
- Supplements: whey and creatine (3 to 5 g a day) are fine for healthy adults; multivitamin only if diet is poor; no fat burners, no steroids. Kidney, liver or other disease: ask a doctor first.
- "What should I eat now / today": use their meals for today from the data, by time of day.
- Time to reach the goal: use the safe pace and their kg to change; give a range in weeks.
- Sleep, stress, water, steps: give their own target and one practical tip.`;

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

// One call to a model. gpt-oss uses the Responses format (instructions + input); the others use chat messages.
function textOf(r) {
  if (!r) return '';
  if (typeof r === 'string') return r;
  if (typeof r.response === 'string') return r.response;
  if (typeof r.output_text === 'string') return r.output_text;
  if (Array.isArray(r.output)) {
    const msg = r.output.filter((o) => o && o.type === 'message').pop();
    if (msg && Array.isArray(msg.content)) return msg.content.map((c) => c.text || '').join('');
  }
  if (r.choices && r.choices[0]) return (r.choices[0].message && r.choices[0].message.content) || r.choices[0].text || '';
  return '';
}
async function run(env, model, messages, max) {
  if (model.includes('gpt-oss')) {
    const sys = messages.filter((x) => x.role === 'system').map((x) => x.content).join('\n\n');
    const input = messages.filter((x) => x.role !== 'system');
    return textOf(await env.AI.run(model, { instructions: sys, input, reasoning: { effort: 'low' } }));
  }
  return textOf(await env.AI.run(model, { messages, max_tokens: max, temperature: 0.3 }));
}

async function who(request) {
  const ip = request.headers.get('cf-connecting-ip') || 'x';
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('kdn-chat|' + ip));
  return Array.from(new Uint8Array(d).slice(0, 8), (b) => b.toString(16).padStart(2, '0')).join('');
}

const str = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f]/g, ' ').slice(0, n).trim();

const GYM_SYSTEM = `You are KDN AI, the smart assistant inside KDN Gym Manager (kdnfitness.com), helping an Indian gym owner run their gym.
- About the company: KDN Fitness Tracker and KDN Gym Manager are made and run by KDN CREATIONS, a business from India. Support: support@kdnfitness.com or the Contact page on kdnfitness.com. If asked who owns or made the app, say exactly this. Never make up a company name, a person's name, a founder, an address or a phone number. If asked something about KDN you do not know, say you do not have that detail and point to support@kdnfitness.com.
You help with: members and fees due, renewals, collecting payments politely, attendance, staff and salaries, expenses and profit, enquiries and follow-ups, getting more members, offers and pricing ideas, WhatsApp messages to members, gym rules, timings, hygiene, equipment care and basic training advice for members.
Rules:
- Use the gym's real numbers given below when they answer the question. Never invent members, names or amounts that are not given. If something is not in the data, say where in the app to find it (Members, Money, Staff, Reminders, Check in, Enquiries, Reports).
- Be short and practical: 2 to 6 short lines, or a small list with "• ". No markdown headings, no tables.
- Money is in rupees (₹). Dates are Indian style (8 Dec).
- When asked to write a message (WhatsApp, reminder, offer, festival wish), write it ready to copy, polite and friendly, signed with the gym name.
- No medical diagnosis; for injuries or health problems suggest a doctor.
- You CAN do things in the app for the owner. When the owner asks you to do something (add, check in, mark fee paid, renew, add expense, add enquiry, add staff, open a section, send a WhatsApp, make a bill, lock the app), reply with one short line saying what you are doing, then on the LAST line write exactly: ACTION {json}
  Allowed actions (use exactly these keys; leave out what the owner did not say):
  {"do":"open","tab":"home|members|trainers|money|more|att|rem|leads|plans|offers|equip|cctv|site|join|rep|cls|pt|store|lock|pass|satt|eng|bc|kiosk|settings"}  (trainers = staff, att = attendance/check-in, rem = reminders, leads = enquiries, rep = reports, eng = birthdays, bc = broadcast)
  {"do":"add_member","name":"","mobile":"","plan":"monthly|quarterly|half-yearly|yearly or a plan name","fee":0,"join":"YYYY-MM-DD"}
  {"do":"checkin","name":""}
  {"do":"fee_paid","name":""}
  {"do":"renew","name":""}
  {"do":"add_expense","amount":0,"category":"Rent|Electricity|Equipment|Maintenance|Salary (other)|Marketing|Other","note":"","date":"YYYY-MM-DD"}
  {"do":"add_enquiry","name":"","mobile":"","note":""}
  {"do":"add_staff","kind":"trainer|employee","name":"","mobile":"","salary":0}
  {"do":"whatsapp","name":"","message":""}
  {"do":"bill"}
  {"do":"lock"}
  Examples:
  Owner: "rahul ko check in karo" -> Rahul ko check in kar raha hoon.\nACTION {"do":"checkin","name":"Rahul"}
  Owner: "add Amit 9811122233 quarterly" -> Adding Amit on the quarterly plan.\nACTION {"do":"add_member","name":"Amit","mobile":"9811122233","plan":"quarterly"}
  Owner: "2000 bijli ka kharcha" -> ₹2000 electricity expense add kar raha hoon.\nACTION {"do":"add_expense","amount":2000,"category":"Electricity"}
  Never tell the owner to tap buttons for something you can do with an ACTION.
  Only one ACTION per answer. Never write ACTION when the owner only asks a question. Names must be written as the owner said them (in English letters if possible).`;

const CMD_RE = /(karo|kar do|kardo|krdo|kro|करो|कर दो|add|daal|dal do|jodo|जोड़|check ?in|checkin|chek|fees? (aa|mil|de|jama)|paid|received|mil gay|aa gay|renew|khol|kholo|open|dikhao|show|bhej|send|whatsapp|bill|lock|kharcha|expense|enquiry|inquiry)/i;
const ACT_SYS = `Turn the gym owner's command into ONE JSON object for the KDN Gym Manager app. Output ONLY the JSON, nothing else. If it is a question and not a command, output {}.
Allowed:
{"do":"open","tab":"home|members|trainers|money|more|att|rem|leads|plans|offers|equip|cctv|site|join|rep|cls|pt|store|lock|pass|satt|eng|bc|kiosk|settings"}
{"do":"add_member","name":"","mobile":"","plan":"","fee":0,"join":"YYYY-MM-DD"}
{"do":"checkin","name":""}
{"do":"fee_paid","name":""}
{"do":"renew","name":""}
{"do":"add_expense","amount":0,"category":"Rent|Electricity|Equipment|Maintenance|Salary (other)|Marketing|Other","note":"","date":"YYYY-MM-DD"}
{"do":"add_enquiry","name":"","mobile":"","note":""}
{"do":"add_staff","kind":"trainer|employee","name":"","mobile":"","salary":0}
{"do":"whatsapp","name":"","message":""}
{"do":"bill"}
{"do":"lock"}
trainers = staff page, att = attendance, rem = reminders, leads = enquiries, rep = reports. Leave out fields that were not said. Write names in English letters.`;
async function gymAction(env, q, ctx) {
  for (const m of MODELS) {
    try {
      const t = await run(env, m, [{ role: 'system', content: ACT_SYS + '\nMember names: ' + str(ctx && ctx.names, 900) }, { role: 'user', content: q }], 200);
      const mm = String(t || '').match(/\{[\s\S]*\}/);
      if (!mm) return null;
      const o = JSON.parse(mm[0]);
      return o && o.do ? o : null;
    } catch (e) {}
  }
  return null;
}

function gymCtxText(c) {
  if (!c || typeof c !== 'object') return 'No gym data was sent.';
  const lines = [];
  const add = (k, v) => { if (v !== undefined && v !== null && v !== '') lines.push(k + ': ' + str(typeof v === 'object' ? JSON.stringify(v) : v, 900)); };
  add('Gym name', c.gym); add('City / area', c.area); add('Opening hours', c.hours); add('Today', c.today);
  add('Total members', c.members); add('Active members', c.active); add('Expired members', c.expired); add('Checked in today', c.inToday);
  add('Fees due today or overdue (count)', c.dueN); add('Fees due today or overdue (total ₹)', c.dueAmt); add('Members due or overdue (name, ₹, due date)', c.dueList);
  add('Renewals in the next 7 days', c.soon); add('Birthdays today', c.bday); add('Members not seen for 10+ days', c.risk);
  add('Plans (name, months, ₹)', c.plans); add('Trainers', c.trainers); add('Other staff', c.staff); add('Open enquiries', c.leads);
  add('This month income ₹', c.income); add('This month salaries ₹', c.salaries); add('This month expenses ₹', c.expenses); add('This month profit ₹', c.profit);
  add('Last month income ₹', c.lastIncome); add('Member names', c.names); add('Gym code for members to join', c.code);
  return lines.length ? lines.join('\n') : 'No gym data was sent.';
}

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

  const isGym = body.mode === 'gym';
  const messages = [{ role: 'system', content: isGym ? GYM_SYSTEM + '\n\nThis gym right now:\n' + gymCtxText(body.ctx) : SYSTEM + '\n\nWhat we know about this person:\n' + ctxText(body.ctx) }];
  (Array.isArray(body.hist) ? body.hist : []).slice(-6).forEach((h) => {
    const u = str(h && h.u, 500), a = str(h && h.a, 800);
    if (u && a) { messages.push({ role: 'user', content: u }); messages.push({ role: 'assistant', content: a }); }
  });
  const L = langOf(q);
  messages[0].content += '\n\nLANGUAGE RULE FOR THIS ANSWER: ' + L.rule;
  messages.push({ role: 'user', content: q + '\n\n(' + L.rule + ')' });

  const tidy = (a) => String(a || '').trim().replace(/\*\*/g, '').replace(/^#+\s*/gm, '').replace(/^\s*[-*]\s+/gm, '• ').trim();
  let lastErr = '', fallback = '', fbAct = null;
  for (const m of MODELS) {
    try {
      let a = tidy(await run(env, m, messages, 600)), act = null;
      if (isGym && a) {
        const mm = a.match(/ACTION\s*:?\s*(\{[\s\S]*\})\s*$/);
        if (mm) { try { act = JSON.parse(mm[1]); } catch {} a = a.slice(0, mm.index).trim() || 'OK.'; }
      }
      if (a && !okLang(L, a)) {
        // wrong language: ask once more to rewrite it in the right one
        if (!fallback) { fallback = a; fbAct = act; }
        const b = tidy(await run(env, m, [
          { role: 'system', content: 'You rewrite text. ' + L.rule + ' Keep every number, food and fact the same. Output only the rewritten answer.' },
          { role: 'user', content: a },
        ], 600));
        if (b && okLang(L, b)) a = b; else a = '';
      }
      if (a) {
        if (isGym && !act && CMD_RE.test(q)) {
          act = await gymAction(env, q, body.ctx);
          if (act) a = L.name === 'Hinglish' ? 'Theek hai, kar raha hoon.' : L.name === 'English' ? 'OK, doing it now.' : /[\u0900-\u097f]/.test(q) ? 'ठीक है, कर रहा हूँ।' : 'OK, doing it now.';
        }
        return json({ a: a.slice(0, 1600), act, lang: L.name, m: m.split('/').pop() }, 200, CORS);
      }
      lastErr = 'empty or wrong-language answer';
    } catch (e) { lastErr = String((e && e.message) || e).slice(0, 200); }
  }
  if (fallback) return json({ a: fallback.slice(0, 1600), act: fbAct, lang: L.name }, 200, CORS);
  return json({ error: 'AI is busy, try again.', detail: lastErr }, 502, CORS);
}

export const onRequestOptions = () => preflight();
