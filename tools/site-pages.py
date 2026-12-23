#!/usr/bin/env python3
"""Builds the extra pages of kdnfitness.com (calculators, gym owners, blog, refer, legal pages, sitemap).
Run: python3 tools/site-pages.py   (writes the .html files in the site root and blog/)."""
import os, json, html, datetime

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = 'https://kdnfitness.com'
TODAY = datetime.date.today().isoformat()
UPDATED = '30 November 2026'

FONTS = ('<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
         '<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800&family=DM+Sans:wght@400;500;700&family=DM+Mono:wght@500&family=Instrument+Serif:ital@1&family=Noto+Sans+Devanagari:wght@400;600;700&display=swap" rel="stylesheet">')

NAV = [('/calculators', 'Calculators', 'calc'), ('/gym', 'For gyms', 'gym'), ('/join', 'Join a gym', 'join'), ('/blog/', 'Blog', 'blog'), ('/refer', 'Refer', 'refer'), ('/contact', 'Contact', 'contact')]

def header(active):
    links = ''.join(f'<a href="{u}"{" aria-current=page" if k == active else ""}>{t}</a>' for u, t, k in NAV)
    mob = ''.join(f'<a href="{u}">{t}</a>' for u, t, k in NAV)
    return (f'<header class="sh"><div class="w"><a class="logo" href="/" aria-label="KDN Fitness Tracker, home"><img src="/assets/img/ff436bebdcd8.jpg" alt="KDN" width="91" height="40"><span>Fitness<br>Tracker</span></a>'
            f'<nav class="sn" aria-label="Main">{links}<a class="cta" href="{"/?plan=gym" if active == "gym" else "/#lp-p-h"}">Get started</a>'
            f'<button class="mm" type="button" aria-label="Menu" aria-expanded="false" onclick="var p=document.getElementById(\'mp\');p.classList.toggle(\'on\');this.setAttribute(\'aria-expanded\',p.classList.contains(\'on\'))"><svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button></nav></div>'
            f'<nav class="mp" id="mp" aria-label="Menu">{mob}<a href="/">Home</a></nav></header>')

FOOTER = ('<footer class="sf2"><div class="w"><div class="cols">'
          '<div><a class="logo" href="/" aria-label="KDN Fitness Tracker, home"><img src="/assets/img/ff436bebdcd8.jpg" alt="KDN" width="91" height="40"><span>Fitness<br>Tracker</span></a><p class="muted" style="margin:10px 0 0">Indian diet plans, workouts and a Hindi-speaking AI coach, in one app.</p></div>'
          '<div><h4>Product</h4><a href="/#lp-p-h">Plans</a><a href="/calculators">Free calculators</a><a href="/gym">For gyms</a><a href="/refer">Refer a friend</a></div>'
          '<div><h4>Help</h4><a href="/blog/">Blog</a><a href="/contact">Contact us</a><a href="/#lp-q-h">FAQ</a><a href="/delete-account">Delete account</a></div>'
          '<div><h4>Legal</h4><a href="/terms">Terms of use</a><a href="/refund">Refund policy</a><a href="/privacy.html">Privacy policy</a></div>'
          '</div><div class="bot"><span>© 2026 KDN Fitness</span><span>Estimates only, not medical advice.</span></div></div></footer>')

def page(path, title, desc, body, active='', lang='en', head='', jsonld=None):
    url = SITE + '/' + path.replace('index.html', '').replace('.html', '')
    ld = f'<script type="application/ld+json">{json.dumps(jsonld, ensure_ascii=False)}</script>' if jsonld else ''
    doc = f'''<!doctype html>
<html lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<title>{html.escape(title)}</title>
<meta name="description" content="{html.escape(desc)}">
<link rel="canonical" href="{url}">
<meta property="og:title" content="{html.escape(title)}"><meta property="og:description" content="{html.escape(desc)}"><meta property="og:url" content="{url}"><meta property="og:type" content="website"><meta property="og:image" content="{SITE}/assets/kdn-hero-4k-1200.webp">
<meta name="theme-color" content="#0B1220">
<script>(function(){{try{{var t=localStorage.getItem('kdn.theme')||'auto';if(t==='light'||(t==='auto'&&!matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('lt')}}catch(e){{}}}})();</script>
<link rel="icon" href="/assets/icon-192.png">
{FONTS}
<link rel="stylesheet" href="/assets/site.css?v=11">
{head}{ld}
</head>
<body>
{header(active)}
<main>
{body}
</main>
{FOOTER}
</body>
</html>
'''
    out = os.path.join(ROOT, path)
    os.makedirs(os.path.dirname(out), exist_ok=True)
    with open(out, 'w', encoding='utf-8') as f:
        f.write(doc)
    return url

ICON = {
    'users': '<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.8c2 .8 3.2 2.5 3.6 5.2"/></svg>',
    'rupee': '<svg viewBox="0 0 24 24"><path d="M6 4h12M6 9h12M9 4c4.5 0 6 2.2 6 5s-2 5-6 5H7l8 7"/></svg>',
    'wa': '<svg viewBox="0 0 24 24"><path d="M4 20l1.3-4A8 8 0 1 1 8.2 19z"/><path d="M9 9.5c.3 2.4 2.1 4.3 4.5 4.8l1.2-1.2 2 .8"/></svg>',
    'check': '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="17" rx="3"/><path d="M3 9h18M8 2v4M16 2v4M8.5 14.5l2.2 2.2 4.8-4.8"/></svg>',
    'qr': '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3M21 14v7h-4M14 18v3"/></svg>',
    'bill': '<svg viewBox="0 0 24 24"><path d="M6 2h12v20l-3-2-3 2-3-2-3 2z"/><path d="M9 7h6M9 11h6M9 15h4"/></svg>',
    'chart': '<svg viewBox="0 0 24 24"><path d="M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6"/></svg>',
    'staff': '<svg viewBox="0 0 24 24"><circle cx="12" cy="7" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/><path d="M12 15l-1.5 3 1.5 3 1.5-3z"/></svg>',
    'lock': '<svg viewBox="0 0 24 24"><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>',
    'phone': '<svg viewBox="0 0 24 24"><rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/></svg>',
    'gift': '<svg viewBox="0 0 24 24"><rect x="3" y="8" width="18" height="5" rx="1"/><path d="M5 13v8h14v-8M12 8v13M12 8c-2-4-6-4-6-1.5S10 8 12 8c2 0 6-.5 6-1.5S14 4 12 8"/></svg>',
    'mail': '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>',
    'clock': '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    'trash': '<svg viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
}

def card(icon, title, text):
    return f'<div class="card"><div class="ic">{ICON[icon]}</div><h3>{title}</h3><p>{text}</p></div>'

def endcta(title='Get your own plan', text='A daily Indian diet and a workout for home or the gym, built for your body and goal.', btn='Get started', href='/#lp-p-h'):
    return f'<section class="card gold endcta"><h2>{title}</h2><p>{text}</p><a class="btn" href="{href}">{btn}</a></section>'

urls = []

# ------------------------------------------------------------------ Calculators
CALC = r'''
<div class="w nw hero"><div class="eye">Free tools</div><h1>Fitness <span class="sf">calculators</span></h1>
<p class="lead">Work out your BMI, how many calories you need each day and how much protein to eat. Free, quick and private: nothing you type leaves your phone.</p>
<nav class="tabs" aria-label="Calculators"><a href="#bmi" aria-current="true">BMI</a><a href="#cal">Daily calories</a><a href="#pro">Protein</a></nav></div>
<div class="w nw">
<section class="card sec" id="bmi"><h2 style="margin-top:4px">BMI calculator</h2>
<p class="muted">Body Mass Index compares your weight with your height. For Indian adults, doctors use slightly lower cut-offs than the global ones, and we show those.</p>
<div class="g2"><div><label for="b-h">Height (cm)</label><input id="b-h" type="number" inputmode="decimal" min="100" max="230" placeholder="e.g. 170"></div>
<div><label for="b-w">Weight (kg)</label><input id="b-w" type="number" inputmode="decimal" min="25" max="250" placeholder="e.g. 70"></div></div>
<div id="b-out" aria-live="polite"></div></section>

<section class="card sec" id="cal" style="margin-top:16px"><h2 style="margin-top:4px">Daily calorie calculator</h2>
<p class="muted">Uses the Mifflin-St Jeor formula, the one most dietitians start with.</p>
<label>Gender</label><div class="seg" data-k="sex"><button type="button" data-v="m" aria-pressed="true">Male</button><button type="button" data-v="f" aria-pressed="false">Female</button></div>
<div class="g2"><div><label for="c-a">Age (years)</label><input id="c-a" type="number" inputmode="numeric" min="15" max="90" placeholder="e.g. 28"></div>
<div><label for="c-h">Height (cm)</label><input id="c-h" type="number" inputmode="decimal" min="100" max="230" placeholder="e.g. 170"></div>
<div><label for="c-w">Weight (kg)</label><input id="c-w" type="number" inputmode="decimal" min="25" max="250" placeholder="e.g. 70"></div>
<div><label for="c-act">How active are you?</label><select id="c-act"><option value="1.2">Mostly sitting, little exercise</option><option value="1.375" selected>Light exercise 1–3 days a week</option><option value="1.55">Exercise 3–5 days a week</option><option value="1.725">Hard exercise 6–7 days a week</option><option value="1.9">Physical job and daily training</option></select></div></div>
<div id="c-out" aria-live="polite"></div></section>

<section class="card sec" id="pro" style="margin-top:16px"><h2 style="margin-top:4px">Protein calculator</h2>
<p class="muted">How many grams of protein to eat each day, based on your weight and training.</p>
<div class="g2"><div><label for="p-w">Weight (kg)</label><input id="p-w" type="number" inputmode="decimal" min="25" max="250" placeholder="e.g. 70"></div>
<div><label for="p-g">Your goal</label><select id="p-g"><option value="0.8,1.0">Stay healthy, no gym</option><option value="1.2,1.6" selected>Lose fat</option><option value="1.6,2.2">Build muscle</option><option value="1.0,1.2">Over 60, stay strong</option></select></div></div>
<div id="p-out" aria-live="polite"></div></section>

<p class="muted" style="font-size:.88rem;margin-top:16px">These numbers are estimates from standard formulas, not medical advice. If you have a health condition, are pregnant or are under 18, check with a doctor or dietitian first.</p>
''' + endcta('Turn these numbers into meals', 'KDN builds a daily plan from 185 Indian dishes that hits your calories and protein, veg, vegan or non-veg.', 'Get my plan') + r'''
</div>
<script>
(function(){
  function $(i){return document.getElementById(i)}
  function n(i){var v=parseFloat($(i).value);return isFinite(v)?v:0}
  function fmt(x){return Math.round(x).toLocaleString('en-IN')}
  function sync(src,dst){$(src).addEventListener('input',function(){dst.forEach(function(d){if(!$(d).dataset.t){$(d).value=$(src).value}});all()})}
  ['b-h','c-h'].forEach(function(a){['b-h','c-h'].forEach(function(b){if(a!==b){$(b).addEventListener('input',function(){this.dataset.t=1})}})});
  sync('b-h',['c-h']);sync('b-w',['c-w','p-w']);sync('c-w',['b-w','p-w']);sync('c-h',['b-h']);sync('p-w',['b-w','c-w']);
  var sex='m';
  document.querySelectorAll('.seg button').forEach(function(b){b.addEventListener('click',function(){sex=b.dataset.v;document.querySelectorAll('.seg button').forEach(function(x){x.setAttribute('aria-pressed',x===b)});all()})});
  ['b-h','b-w','c-a','c-h','c-w','c-act','p-w','p-g'].forEach(function(i){$(i).addEventListener('input',all);$(i).addEventListener('change',all)});
  function bmi(){var h=n('b-h')/100,w=n('b-w'),o=$('b-out');if(h<1||w<25){o.innerHTML='';return}
    var b=w/(h*h),lab=b<18.5?'Underweight':b<23?'Healthy':b<25?'Overweight':'Obese',
        lo=18.5*h*h,hi=22.9*h*h,pos=Math.max(0,Math.min(100,(b-12)/(38-12)*100));
    o.innerHTML='<div class="res"><div class="tile hi"><small>Your BMI</small><b>'+b.toFixed(1)+'</b><span>'+lab+'</span></div><div class="tile"><small>Healthy weight</small><b>'+Math.round(lo)+'–'+Math.round(hi)+' kg</b><span>for your height</span></div></div>'+
      '<div class="bar" style="background:linear-gradient(90deg,#6FB7FF 0 '+((18.5-12)/26*100)+'%,#7BE0A3 0 '+((23-12)/26*100)+'%,#F2C14E 0 '+((25-12)/26*100)+'%,#FF8A80 0)"><i style="left:'+pos+'%"></i></div><div class="bl"><span>Under 18.5</span><span>18.5–22.9</span><span>23–24.9</span><span>25+</span></div>';}
  function cal(){var a=n('c-a'),h=n('c-h'),w=n('c-w'),f=parseFloat($('c-act').value),o=$('c-out');if(a<15||h<100||w<25){o.innerHTML='';return}
    var bmr=10*w+6.25*h-5*a+(sex==='m'?5:-161),t=bmr*f,lose=Math.max(t-500,sex==='m'?1500:1200);
    o.innerHTML='<div class="res"><div class="tile"><small>Lose fat</small><b>'+fmt(lose)+'</b><span>kcal a day, about 0.5 kg a week</span></div><div class="tile hi"><small>Stay the same</small><b>'+fmt(t)+'</b><span>kcal a day</span></div><div class="tile"><small>Build muscle</small><b>'+fmt(t+300)+'</b><span>kcal a day, with training</span></div></div><p class="muted" style="font-size:.88rem;margin:10px 0 0">Your body uses about '+fmt(bmr)+' kcal a day at full rest.</p>';}
  function pro(){var w=n('p-w'),g=$('p-g').value.split(',').map(Number),o=$('p-out');if(w<25){o.innerHTML='';return}
    var lo=w*g[0],hi=w*g[1];
    o.innerHTML='<div class="res"><div class="tile hi"><small>Protein a day</small><b>'+fmt(lo)+'–'+fmt(hi)+' g</b><span>spread over 3–4 meals</span></div><div class="tile"><small>Per meal</small><b>'+fmt(lo/4)+'–'+fmt(hi/3)+' g</b><span>if you eat 3–4 times</span></div></div><p class="muted" style="font-size:.9rem;margin:10px 0 0">Indian sources, roughly: 100 g paneer ≈ 18 g · 50 g dry soya chunks ≈ 26 g · 1 bowl cooked dal ≈ 7–9 g · 1 glass milk ≈ 8 g · 1 bowl curd ≈ 8 g · 2 eggs ≈ 12 g.</p>';}
  function all(){bmi();cal();pro()}
  var tabs=document.querySelectorAll('.tabs a');
  if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){tabs.forEach(function(t){t.toggleAttribute('aria-current',t.getAttribute('href')==='#'+e.target.id)})}})},{rootMargin:'-40% 0px -55% 0px'});['bmi','cal','pro'].forEach(function(i){io.observe($(i))})}
})();
</script>
'''
urls.append(page('calculators.html', 'Free BMI, calorie and protein calculator · KDN Fitness',
                 'Free BMI calculator with Indian cut-offs, daily calorie calculator and protein calculator with Indian food examples.',
                 CALC, 'calc', jsonld={"@context": "https://schema.org", "@type": "WebApplication", "name": "KDN Fitness calculators", "url": SITE + "/calculators", "applicationCategory": "HealthApplication", "operatingSystem": "Any", "offers": {"@type": "Offer", "price": "0", "priceCurrency": "INR"}}))

# ------------------------------------------------------------------ Gym owners
GYM = f'''
<section class="ghero"><picture><source media="(max-width:719px)" srcset="/assets/gym-promo-6-800.webp"><img src="/assets/gym-promo-6.webp" width="1258" height="704" alt="Gym owner in a KDN tank top leaning on the reception desk of a premium gym, phone in hand" fetchpriority="high"></picture>
<div class="w ghero-in"><div class="eye">KDN Gym Manager</div><h1>Run your gym from <span class="sf">one app</span></h1>
<p class="lead">Members, fees, attendance, trainers, salaries, bills and WhatsApp reminders in one premium dashboard. Made for Indian gyms.</p>
<div class="row" style="margin-top:18px"><a class="btn" href="/?plan=gym">Choose the Gym plan</a><a class="btn ghost" href="/contact?topic=gym">Ask for a demo</a></div>
<a class="gind" href="/"><span class="gind-ic" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="6" r="3"/><path d="M6 21v-5a6 6 0 0 1 12 0v5"/></svg></span><span>Just for yourself? <b>See KDN Fitness</b></span><i aria-hidden="true">→</i></a></div></section>
<div class="w">
<section class="sec"><div class="eye" style="margin-top:28px">Every screen</div><h2 style="margin-top:8px">Phone, tablet or <span class="sf">computer</span></h2>
<p class="lead">Use Gym Manager in the KDN Android app on your phone, on a tablet at the front desk, or on a big computer screen in your office. The layout fits each screen.</p>
<div class="dev"><figure class="dev-pc"><img src="/assets/gym-shot-desktop.webp" width="1440" height="900" loading="lazy" alt="Gym Manager on a computer screen: home with fees to collect, visits this week and quick actions"><figcaption>On a computer: everything side by side</figcaption></figure>
<figure class="dev-ph"><img src="/assets/gym-shot-home.webp" width="780" height="1688" loading="lazy" alt="Gym Manager on a phone"><figcaption>In the app on your phone</figcaption></figure></div>
<div class="g3" style="margin-top:16px">
{card('phone', 'Owner app on your phone', 'Check today’s collection, mark fees received and send reminders from anywhere, in the KDN Android app.')}
{card('check', 'Tablet at the front desk', 'Keep a tablet at reception so members check themselves in while your staff handles fees.')}
{card('chart', 'Computer in the office', 'Wide screens show the full dashboard at once, perfect for month-end reports and bills.')}
</div><p class="muted" style="font-size:.88rem;margin-top:10px">Your gym data is saved on the device you use, locked with your PIN. To move to another phone, tablet or computer, save a backup file and restore it there.</p></section>
<section class="sec"><div class="pgal">
<figure><img src="/assets/gym-promo-1-800.webp" srcset="/assets/gym-promo-1-800.webp 800w, /assets/gym-promo-1.webp 1258w" sizes="(min-width:900px) 50vw, 100vw" width="800" height="448" loading="lazy" alt="Gym owner at the reception desk checking the app on his phone"><figcaption>Fees and check-ins, right at the desk</figcaption></figure>
<figure><img src="/assets/gym-promo-2-800.webp" srcset="/assets/gym-promo-2-800.webp 800w, /assets/gym-promo-2.webp 1258w" sizes="(min-width:900px) 50vw, 100vw" width="800" height="448" loading="lazy" alt="Front desk manager with a laptop and a check-in tablet"><figcaption>Front desk with a check-in tablet</figcaption></figure>
<figure><img src="/assets/gym-promo-4-800.webp" srcset="/assets/gym-promo-4-800.webp 800w, /assets/gym-promo-4.webp 1258w" sizes="(min-width:900px) 50vw, 100vw" width="800" height="448" loading="lazy" alt="Gym manager showing a member check-in QR code on her phone"><figcaption>Member plans by QR code</figcaption></figure>
<figure><img src="/assets/gym-promo-5-800.webp" srcset="/assets/gym-promo-5-800.webp 800w, /assets/gym-promo-5.webp 1258w" sizes="(min-width:900px) 50vw, 100vw" width="800" height="448" loading="lazy" alt="Gym owner in his office looking at the dashboard on a large monitor"><figcaption>Reports on the big screen</figcaption></figure>
</div><p class="muted" style="font-size:.82rem">Photos are illustrations featuring the KDN models.</p></section>
<h2>Inside the app</h2>
<section class="sec"><div class="shots">
<figure><img src="/assets/gym-shot-home.webp" width="780" height="1688" loading="lazy" alt="Gym Manager home: members checked in today, fees due and money collected"><figcaption>Today at a glance</figcaption></figure>
<figure><img src="/assets/gym-shot-collect.webp" width="780" height="1688" loading="lazy" alt="Collect now card listing members whose fees are due, with WhatsApp and Received buttons"><figcaption>Collect fees in one tap</figcaption></figure>
<figure><img src="/assets/gym-shot-members.webp" width="780" height="1688" loading="lazy" alt="Members list with search, filters and fee status for each member"><figcaption>Every member, every due date</figcaption></figure>
<figure><img src="/assets/gym-shot-money.webp" width="780" height="1688" loading="lazy" alt="Money screen with fees collected, salaries, expenses and profit for the month"><figcaption>Profit, month by month</figcaption></figure>
</div><p class="muted" style="font-size:.84rem">Screens from the real app, filled with sample names.</p></section>

<h2>Everything a gym owner needs</h2>
<div class="g3">
{card('users', 'Members and plans', 'Add members in seconds with photo, plan, fee and joining date. Search, filter and see who is due.')}
{card('rupee', 'Fees that get paid', 'See who owes what today. Mark a fee received and the next due date is set for you.')}
{card('wa', 'WhatsApp reminders', 'Send a polite fee reminder, birthday wish or comeback message on WhatsApp with one tap.')}
{card('check', 'Attendance and check-in', 'Members check in themselves on a tablet at the front desk, or you tap their name. See who has stopped coming.')}
{card('staff', 'Trainers and staff', 'Trainers, cleaners and front desk with their salaries, due dates and payments.')}
{card('bill', 'Bills and receipts', 'Make a clean bill for any member, trainer or employee and download it as a PDF.')}
{card('chart', 'Reports', 'Money in, money out and profit for every month. Visits by day and your busiest hours.')}
{card('qr', 'A KDN plan for every member', 'Each member scans a QR code and gets their own KDN diet and workout plan on their phone.')}
{card('lock', 'Private and backed up', 'Your gym data stays on your device, locked with your PIN. Save a backup file any time.')}
</div>

<section class="sec"><div class="g2 gcode">
<div><div class="eye" style="margin-top:30px">Gym code</div><h2 style="margin-top:8px">One code for your <span class="sf">whole gym</span></h2>
<p class="lead">Every gym gets its own code made from its name, like <b class="codepill">IRONHOUSE27</b>. Print the QR at your front desk.</p>
<ol class="steps"><li><b>Members and trainers</b> open kdnfitness.com/join, enter your code, their name and mobile.</li><li><b>You get a join request</b> in Gym Manager and add them with one tap.</li><li><b>Members get their KDN plan</b> by QR code. <b>Trainers get their own access</b> on their phone.</li></ol></div>
<div class="card gold trn"><div class="ic">{ICON['staff']}</div><h3>Trainers work from their own phone</h3><p>Give a trainer access by QR. They see only their assigned members, make each member’s diet and workout plan, and send it to the member’s phone by QR or WhatsApp.</p>
<ul><li>Only their own members, nothing else</li><li>Plans in Hindi and English</li><li>Works in the KDN app or any browser</li></ul></div>
</div></section>

<section class="sec" id="download"><div class="card gold dlcard"><div class="dlhead"><img src="/assets/icon-gym-192.png" width="64" height="64" alt=""><div><div class="eye">Download</div><h2 style="margin:6px 0 4px">Get KDN Gym Manager</h2><p class="muted" style="margin:0">You can download it on your Android phone and on your Windows computer, or use it in any browser.</p></div></div>
<div class="dlbs"><span class="dlb soon" aria-disabled="true"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 3.5v17l9-8.5z" fill="#2FD27A"/><path d="M4 3.5l12.5 7L13 12z" fill="#4FC3F7"/><path d="M4 20.5l12.5-7L13 12z" fill="#FF5252"/><path d="M16.5 10.5L20 12.5l-3.5 2L13 12z" fill="#FFD54F"/></svg><span><small>Get it on</small><b>Google Play</b></span><em>Coming soon</em></span><a class="dlb win" href="https://github.com/kdnlite/fitness/releases/download/desktop/KDN-Gym-Manager-Setup.exe" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4FC3F7" d="M3 5.3l7.5-1v7.3H3zM11.5 4.2L21 3v8.6h-9.5zM3 12.5h7.5v7.3L3 18.7zM11.5 12.5H21V21l-9.5-1.3z"/></svg><span><small>Download for</small><b>Windows</b></span><em>Download now</em></a></div>
<p class="muted" style="font-size:.84rem;margin:12px 0 0">Windows 10 and 11. If Windows says “Windows protected your PC”, click More info, then Run anyway.</p></div></section>
<h2>Gym plans</h2>
<p class="muted" style="margin-top:-6px">Prices are for 3 months. Every plan also comes for 1, 6 or 12 months, and longer plans cost less each month.</p>
<div class="g3">
<div class="card"><div class="eye">Gym Basic</div><div class="price" id="gp-gym"><s>₹7,999</s><b>₹6,399</b></div><p class="muted" style="font-size:.82rem;margin:4px 0 0">1 month ₹2,599 · 6 months ₹11,499 · 12 months ₹20,499</p><ul class="tick"><li>Up to 600 members</li><li>Members, fees, attendance, staff and salaries</li><li>Bills, reports, Social studio and WhatsApp reminders</li><li>A KDN plan for each member by QR code</li></ul><a class="btn ghost wide" href="/?plan=gym">Choose Basic</a></div>
<div class="card gold"><div class="eye">Gym Pro · Most popular</div><div class="price" id="gp-gymp"><s>₹12,499</s><b>₹10,000</b></div><p class="muted" style="font-size:.82rem;margin:4px 0 0">1 month ₹3,999 · 6 months ₹17,999 · 12 months ₹31,999</p><ul class="tick"><li>Everything in Basic</li><li>Up to 1,500 members</li><li>Your own gym website: kdnfitness.com/yourgym</li><li>Free trial requests from the website come to Gym Manager</li></ul><a class="btn wide" href="/?plan=gymp">Choose Pro</a></div>
<div class="card"><div class="eye">Gym Elite</div><div class="price" id="gp-gyme"><s>₹18,749</s><b>₹15,000</b></div><p class="muted" style="font-size:.82rem;margin:4px 0 0">1 month ₹5,999 · 6 months ₹26,999 · 12 months ₹47,999</p><ul class="tick"><li>Everything in Pro</li><li>Unlimited members</li><li>Priority help on WhatsApp</li><li>We help you move your old member list into KDN</li></ul><a class="btn ghost wide" href="/?plan=gyme">Choose Elite</a></div>
</div>
<div class="card" style="margin-top:14px"><h3 style="margin-top:0">How to start</h3><ol style="margin:6px 0 0"><li>Choose a Gym plan and pay once.</li><li>Open Gym Manager, add your gym name and a 4-digit PIN.</li><li>Add your members and start collecting fees.</li></ol></div>

<h2>Questions gym owners ask</h2>
<div class="card"><h3 style="margin-top:0">Do my members need to pay for the app?</h3><p>No. Members get their KDN plan from your gym's QR code. The Gym plan covers it.</p>
<h3>Can I use it on a tablet or computer?</h3><p>Yes. It works in the browser on any phone, tablet or computer, and in the KDN Android app.</p><h3>What if I change my phone?</h3><p>Your gym data is saved on the device you use. Save a backup file, open Gym Manager on the new device and restore it.</p>
<h3>What happens to my data if I stop?</h3><p>Your data stays on your device. Save a backup file before you stop, and you can bring it back any time you return.</p>
</div>
{endcta('See Gym Manager in action', 'Tell us your gym name and city and we will set up a free demo.', 'Ask for a demo', '/contact?topic=gym')}
</div>
<script>fetch('/api/public/content').then(function(r){{return r.json()}}).then(function(c){{var f=function(n){{return '₹'+Number(n).toLocaleString('en-IN')}};['gym','gymp','gyme'].forEach(function(k){{var p=c&&c.plans&&c.plans[k],e=document.getElementById('gp-'+k);if(p&&p.price&&e)e.innerHTML=(p.mrp?'<s>'+f(p.mrp)+'</s>':'')+'<b>'+f(p.price)+'</b>'}})}}).catch(function(){{}});</script>
'''
urls.append(page('gym.html', 'KDN Gym Manager · Gym management app for Indian gyms',
                 'Manage gym members, fees, attendance, trainers, salaries, bills and WhatsApp reminders from one phone. One price for up to 600 members.',
                 GYM, 'gym', jsonld={"@context": "https://schema.org", "@type": "SoftwareApplication", "name": "KDN Gym Manager", "applicationCategory": "BusinessApplication", "operatingSystem": "Android, Web", "url": SITE + "/gym", "offers": {"@type": "Offer", "price": "6399", "priceCurrency": "INR"}}))

# ------------------------------------------------------------------ Join a gym
JOIN = f'''
<div class="w nw hero"><div class="eye">Join your gym</div><h1>Join your gym on <span class="sf">KDN</span></h1>
<p class="lead">Enter the code your gym gave you. Your gym gets your request and adds you, then you get your KDN plan on your phone.</p></div>
<div class="w nw">
<form class="card" id="jf" novalidate>
<label for="j-c">Gym code</label><div class="jrow"><input id="j-c" name="code" maxlength="14" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="e.g. IRONHOUSE27" style="text-transform:uppercase;letter-spacing:.08em;font-weight:700"><button class="btn ghost" type="button" id="j-find">Find gym</button></div>
<div id="j-gym" aria-live="polite"></div>
<div id="j-more" hidden>
<label>I am joining as</label><div class="seg" id="j-kind"><button type="button" data-v="member" aria-pressed="true">Member</button><button type="button" data-v="trainer" aria-pressed="false">Trainer</button></div>
<div class="g2"><div><label for="j-n">Your name</label><input id="j-n" maxlength="60" autocomplete="name"></div>
<div><label for="j-m">Mobile number</label><input id="j-m" type="tel" inputmode="numeric" maxlength="14" autocomplete="tel" placeholder="10-digit number"></div></div>
<label for="j-note">Anything for the gym? (optional)</label><input id="j-note" maxlength="300" placeholder="e.g. Morning batch, weight loss">
<div class="hp" aria-hidden="true"><input id="j-x" tabindex="-1" autocomplete="off"></div>
<div class="row" style="margin-top:16px"><button class="btn" type="submit" id="j-b">Send request</button></div>
<p class="muted" style="font-size:.86rem;margin-top:10px">Your name and mobile go only to this gym, so they can add you.</p>
</div>
<div id="j-o" aria-live="polite"></div>
</form>
<div class="g3" style="margin-top:16px">
{card('qr', '1. Enter the code', 'Ask the front desk for the gym code, or scan the QR at the gym.')}
{card('check', '2. The gym adds you', 'Your request reaches the gym owner, who adds you in one tap.')}
{card('phone', '3. Get your plan', 'Members get their KDN plan by QR. Trainers get access to their members.')}
</div>
{endcta('Own a gym?', 'Get your own gym code with KDN Gym Manager.', 'See Gym Manager', '/gym')}
</div>
''' + r'''<script>
(function(){
  var $=function(i){return document.getElementById(i)},kind='member',found=null;
  var q=new URLSearchParams(location.search).get('c');if(q)$('j-c').value=q.toUpperCase();
  function say(el,ok,m){$(el).innerHTML=m?'<div class="msg '+(ok?'ok':'bad')+'">'+m+'</div>':''}
  function clean(){return $('j-c').value.toUpperCase().replace(/[^A-Z0-9]/g,'')}
  function find(){var c=clean();if(c.length<4){say('j-gym',false,'Enter the gym code (4 to 14 letters or numbers).');return}
    $('j-find').disabled=true;fetch('/api/public/gym?code='+encodeURIComponent(c)).then(function(r){return r.json()}).then(function(r){
      if(r.ok){found=r.code;$('j-gym').innerHTML='<div class="msg ok">'+r.name.replace(/[<>&]/g,'')+(r.city?' · '+r.city.replace(/[<>&]/g,''):'')+'</div>';$('j-more').hidden=false;$('j-n').focus()}
      else{found=null;$('j-more').hidden=true;say('j-gym',false,r.error||'No gym has this code.')}
    }).catch(function(){say('j-gym',false,'Could not check. Please check your internet.')}).then(function(){$('j-find').disabled=false})}
  $('j-find').addEventListener('click',find);
  $('j-c').addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();find()}});
  if(q)find();
  document.querySelectorAll('#j-kind button').forEach(function(b){b.addEventListener('click',function(){kind=b.dataset.v;document.querySelectorAll('#j-kind button').forEach(function(x){x.setAttribute('aria-pressed',x===b)})})});
  $('jf').addEventListener('submit',function(e){e.preventDefault();if(!found){find();return}
    var d={a:'join',code:found,kind:kind,name:$('j-n').value,mobile:$('j-m').value,note:$('j-note').value,website:$('j-x').value};
    if(d.name.trim().length<2){say('j-o',false,'Please write your name.');return}
    if(d.mobile.replace(/\D/g,'').length<10){say('j-o',false,'Please write your 10-digit mobile number.');return}
    $('j-b').disabled=true;$('j-b').textContent='Sending…';
    fetch('/api/public/gym',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(d)}).then(function(r){return r.json()}).then(function(r){
      if(r.ok){$('j-more').hidden=true;say('j-o',true,'Request sent to '+String(r.gym||'your gym').replace(/[<>&]/g,'')+'. The gym will add you and share your '+(kind==='trainer'?'trainer access':'KDN plan')+'.')}
      else say('j-o',false,r.error||'Something went wrong.')
    }).catch(function(){say('j-o',false,'Could not send. Please check your internet.')}).then(function(){$('j-b').disabled=false;$('j-b').textContent='Send request'})});
})();
</script>
'''
urls.append(page('join.html', 'Join your gym · KDN Fitness', 'Enter your gym code to join your gym on KDN as a member or trainer.', JOIN, 'join'))

# ------------------------------------------------------------------ Refer
REFER = f'''
<div class="w nw hero"><div class="eye">Refer a friend</div><h1>Bring a friend, <span class="sf">both get a week free</span></h1>
<p class="lead">When a friend buys any KDN plan with your KDN ID, your plan gets 7 extra days and so does theirs.</p></div>
<div class="w nw">
<div class="g3">
{card('mail', '1. Find your KDN ID', 'It is in the welcome email we sent when your plan started. It looks like KDN-XXXXXX.')}
{card('wa', '2. Share it', 'Send your KDN ID to a friend on WhatsApp, along with kdnfitness.com.')}
{card('gift', '3. Both get 7 days', 'Your friend enters your KDN ID in the coupon box when paying. Once the payment goes through, 7 days are added to both plans.')}
</div>
<div class="card" style="margin-top:16px"><h3 style="margin-top:0">The rules</h3><ul>
<li>Works with online payments for the Individual, Family and Gym plans.</li>
<li>Your friend pays the normal price. The reward is 7 extra days for each of you.</li>
<li>Your own plan must be active when your friend pays. You cannot use your own KDN ID.</li>
<li>There is no limit: every friend who joins adds another 7 days to your plan.</li>
<li>If a payment is refunded, the extra days for that payment are removed.</li>
<li>We email you each time a friend joins with your KDN ID.</li></ul>
<p class="muted" style="margin-bottom:0">Online payment is opening soon. Until then, plans are unlocked with a coupon and referrals are not counted.</p></div>
{endcta('Not on KDN yet?', 'Start your own plan first, then share your KDN ID with friends.')}
</div>
'''
urls.append(page('refer.html', 'Refer a friend · KDN Fitness', 'Share your KDN ID. When a friend joins, both of you get 7 extra days on your plan.', REFER, 'refer'))

# ------------------------------------------------------------------ Contact
CONTACT_FORM = '''
<form class="card" id="cf" novalidate>
<div class="g2"><div><label for="f-n">Your name</label><input id="f-n" name="name" autocomplete="name" maxlength="80"></div>
<div><label for="f-e">Email</label><input id="f-e" name="email" type="email" autocomplete="email" required maxlength="120" placeholder="you@example.com"></div></div>
<label for="f-t">What is it about?</label><select id="f-t" name="topic"><option value="help">Help with my plan</option><option value="pay">Payment or refund</option><option value="gym">Gym Manager demo</option><option value="delete">Delete my account and data</option><option value="other">Something else</option></select>
<label for="f-m">Message</label><textarea id="f-m" name="message" maxlength="4000" placeholder="Tell us how we can help"></textarea>
<div class="hp" aria-hidden="true"><label for="f-x">Leave empty</label><input id="f-x" name="website" tabindex="-1" autocomplete="off"></div>
<div class="row" style="margin-top:16px"><button class="btn" type="submit" id="f-b">Send message</button></div>
<div id="f-o" aria-live="polite"></div>
</form>
<script>
(function(){
  var f=document.getElementById('cf'),o=document.getElementById('f-o'),b=document.getElementById('f-b');
  var t=new URLSearchParams(location.search).get('topic');if(t){var s=document.getElementById('f-t');if(s.querySelector('option[value="'+t+'"]'))s.value=t}
  function say(ok,m){o.innerHTML='<div class="msg '+(ok?'ok':'bad')+'">'+m+'</div>'}
  f.addEventListener('submit',function(e){e.preventDefault();
    var d={name:f.name.value,email:f.email.value,topic:f.topic.value,message:f.message.value,website:f.website.value};
    if(!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(d.email.trim())){say(false,'Please enter a valid email address.');f.email.focus();return}
    b.disabled=true;b.textContent='Sending…';
    fetch('/api/public/contact',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(d)}).then(function(r){return r.json()}).then(function(r){
      if(r.ok){f.reset();say(true,'Thank you. Your message has reached us and we will reply to your email within 1–2 working days.')}else say(false,r.error||'Something went wrong. Please email support@kdnfitness.com.')
    }).catch(function(){say(false,'Could not send. Please check your internet, or email support@kdnfitness.com.')}).then(function(){b.disabled=false;b.textContent='Send message'})});
})();
</script>'''

CONTACT = f'''
<div class="w nw hero"><div class="eye">Contact</div><h1>Talk to <span class="sf">KDN</span></h1>
<p class="lead">Questions about your plan, a payment, or a demo for your gym? Write to us and a real person will reply.</p></div>
<div class="w nw">
<div class="g2" style="margin-bottom:16px">
{card('mail', 'Email', '<a href="mailto:support@kdnfitness.com">support@kdnfitness.com</a>')}
{card('clock', 'Reply time', 'Within 1–2 working days, Monday to Saturday.')}
</div>
{CONTACT_FORM}
</div>
'''
urls.append(page('contact.html', 'Contact us · KDN Fitness', 'Contact KDN Fitness for help with your plan, payments, refunds or a Gym Manager demo.', CONTACT, 'contact'))

# ------------------------------------------------------------------ Delete account
DELETE = f'''
<div class="w nw hero"><div class="eye">KDN Fitness app · by KDN CREATIONS</div><h1>Delete your <span class="sf">account and data</span></h1>
<p class="lead">This page explains how to delete your KDN Fitness account and the data linked to it, for the website and the Android app.</p></div>
<div class="w nw legal">
<div class="card gold"><b>In short:</b> most of your data is only on your phone, and you can delete it yourself in a few taps. To delete the little we keep on our side (email, name and subscription), send the request below.</div>
<h2>1. Delete the data on your phone</h2>
<p>Your plan, meals, workouts, steps, weight log, medicines, medical records, period tracker, family members and Gym Manager data are saved only on your device.</p>
<ul><li><b>Android app:</b> open Android Settings → Apps → KDN Fitness → Storage → <b>Clear storage</b>, then uninstall the app.</li>
<li><b>Website:</b> open the menu and tap <b>Log out</b>, then clear the site data for kdnfitness.com in your browser settings.</li>
<li><b>Gym Manager:</b> its data is removed with the app storage or site data above. Save a backup file first if you may need it later.</li></ul>
<h2>2. Delete your account on our side</h2>
<p>When you buy a plan we keep your email address, name, KDN ID, plan and validity, payment records and any emails you send us. Send the form below from the email address you used to buy the plan. We will confirm by email and delete your account within 30 days.</p>
<p><b>What we keep:</b> payment and invoice records, as long as Indian tax law requires us to keep them (usually up to 8 years). They are not used for anything else.</p>
<p>Deleting your account ends your plan. Unused days are not refunded unless our <a href="/refund">refund policy</a> allows it.</p>
<h2>3. Send a deletion request</h2>
{CONTACT_FORM.replace('placeholder="Tell us how we can help"', 'placeholder="Optional: anything we should know"').replace('Send message', 'Send request')}
<script>document.getElementById('f-t').value='delete';</script>
<p class="muted" style="margin-top:14px">You can also email <a href="mailto:support@kdnfitness.com?subject=Delete%20my%20account">support@kdnfitness.com</a> with the subject “Delete my account”.</p>
</div>
'''
urls.append(page('delete-account.html', 'Delete your account · KDN Fitness', 'How to delete your KDN Fitness account and data, for the website and the Android app.', DELETE))

# ------------------------------------------------------------------ Terms
TERMS = f'''
<div class="w nw hero"><div class="eye">Legal</div><h1>Terms of use</h1><p class="muted">Last updated: {UPDATED}. These terms cover the KDN Fitness website (kdnfitness.com) and the KDN Fitness Android app.</p></div>
<div class="w nw legal">
<div class="card"><b>In short:</b> KDN gives you diet and workout plans based on standard formulas. It is not medical advice. Pay once for 3 months, use it for yourself (or your family or gym on those plans), and be kind to others.</div>
<h2>1. Who we are</h2><p>KDN Fitness (“KDN”, “we”) is run by KDN CREATIONS from India. You can reach us at <a href="mailto:support@kdnfitness.com">support@kdnfitness.com</a> or through our <a href="/contact">contact page</a>. By using KDN you agree to these terms.</p>
<h2>2. Not medical advice</h2><p>Calorie targets, diets, workouts, step goals and the KDN AI assistant give general fitness information based on standard formulas and the details you enter. They are estimates, not a diagnosis or treatment. Check with a doctor or dietitian before starting if you have a health condition, take medicines, are pregnant or breastfeeding, have had an eating disorder, or are under 18. Stop exercising and get help if you feel pain, dizziness or shortness of breath.</p>
<h2>3. Plans and payment</h2><ul>
<li>Plans (Individual, Family and Gym) are paid once and last 3 months from the day they start. They do not renew on their own.</li>
<li>Prices are in Indian rupees and are shown on the website before you pay. Payments are handled by our payment partner (Razorpay); we do not see or store your card or UPI details.</li>
<li>The Family plan is for up to 4 people in one home. The Gym plan is for one gym with up to 600 members.</li>
<li>Coupons and trainer codes give the access written on them, for the time written on them. A coupon cannot be exchanged for money.</li>
<li>Refunds follow our <a href="/refund">refund policy</a>.</li></ul>
<h2>4. Your account</h2><p>Keep your KDN ID and your Gym Manager PIN private. Most of your data is saved only on your device, so if you clear your browser or phone without a backup, we cannot bring it back. See our <a href="/privacy.html">privacy policy</a>.</p>
<h2>5. Fair use</h2><p>Do not copy, resell or share the content of KDN (plans, recipes, exercise photos and videos) outside your own use, try to break or overload the service, use the AI assistant for anything harmful, or upload content that is illegal or belongs to someone else. We may suspend access for misuse.</p>
<h2>6. Gym Manager</h2><p>Gym owners are responsible for the member data they add, for getting their members' consent, and for following the law on fees, receipts and taxes. Messages sent through WhatsApp are sent by you from your own WhatsApp.</p>
<h2>7. Changes and availability</h2><p>We keep improving KDN and may change features. We try to keep it running all the time but cannot promise it will never be interrupted. If we change these terms, we will update the date at the top.</p>
<h2>8. Liability</h2><p>KDN is provided “as is”. To the extent the law allows, we are not responsible for injury, health problems or losses from following a plan, and our total liability is limited to the amount you paid for your current plan.</p>
<h2>9. Law</h2><p>These terms follow the laws of India. Any dispute will be handled by the courts in India.</p>
</div>
'''
urls.append(page('terms.html', 'Terms of use · KDN Fitness', 'The terms for using the KDN Fitness website and Android app.', TERMS))

# ------------------------------------------------------------------ Refund
REFUND = f'''
<div class="w nw hero"><div class="eye">Legal</div><h1>Refund and cancellation policy</h1><p class="muted">Last updated: {UPDATED}. This policy covers every plan bought on kdnfitness.com or in the KDN Fitness app.</p></div>
<div class="w nw legal">
<div class="card gold"><b>In short:</b> changed your mind? Ask within 7 days of your first payment and we will refund it in full. Plans never renew on their own, so there is nothing to cancel later.</div>
<h2>1. 7-day refund on your first payment</h2><p>If you are not happy, email <a href="mailto:support@kdnfitness.com?subject=Refund%20request">support@kdnfitness.com</a> or use the <a href="/contact?topic=pay">contact form</a> within 7 days of your first payment for a plan. Send it from the email you used to pay and tell us the payment date. We will refund the full amount.</p>
<h2>2. After 7 days</h2><p>After 7 days, payments are not refunded, because your plan has been open to you from the start. You keep full access until the end of your 3 months.</p>
<h2>3. Payment problems</h2><ul><li><b>Charged twice</b> or <b>charged but plan not active</b>: write to us with the payment ID or UPI reference. We will activate your plan or refund the extra charge in full, whatever the date.</li>
<li><b>Payment failed but money left your account:</b> your bank or UPI app usually returns it on its own within 5–7 working days. If it does not, write to us.</li></ul>
<h2>4. How refunds are paid</h2><p>Approved refunds go back to the same card, UPI or bank account you paid from, through Razorpay. Your bank usually shows it within 5–7 working days after we approve it.</p>
<h2>5. Cancellation</h2><p>Plans are paid once for 3 months and do not renew on their own, so you never need to cancel. To stop early, simply stop using KDN. If you also want your account deleted, see <a href="/delete-account">delete your account</a>.</p>
<h2>6. Coupons and free access</h2><p>Access given by a coupon, a trainer code or a referral is free, so there is nothing to refund. When a payment is refunded, any referral days it gave are removed.</p>
<h2>7. Physical goods</h2><p>KDN is a digital service. Nothing is shipped.</p>
</div>
'''
urls.append(page('refund.html', 'Refund and cancellation policy · KDN Fitness', 'Full refund within 7 days of your first payment. KDN plans do not renew on their own.', REFUND))

# ------------------------------------------------------------------ Blog
import json as _json, re as _re
_DPH = _json.loads(_re.search(r'var DPH = (\{.*?\});', open(os.path.join(ROOT, 'src/js/02-dish-library.js'), encoding='utf-8').read()).group(1))
POSTS = []

def dish(*items):
    """items: (key, caption). Food photos from the KDN dish library."""
    figs = ''.join(f'<figure><img src="/{_DPH[k]}" width="600" height="600" loading="lazy" alt="{html.escape(c)}"><figcaption>{c}</figcaption></figure>' for k, c in items)
    return f'<div class="pics p{len(items)}">{figs}</div>'

def ex(id, name, f=False, note=''):
    """Start and end photos of an exercise from the KDN library."""
    g = '-f' if f else ''
    return (f'<figure class="expair"><div><img src="/assets/ex/{id}{g}-start.webp" width="600" height="400" loading="lazy" alt="{html.escape(name)}: start position"><span>Start</span></div>'
            f'<div><img src="/assets/ex/{id}{g}-end.webp" width="600" height="400" loading="lazy" alt="{html.escape(name)}: end position"><span>End</span></div>'
            f'<figcaption><b>{name}</b>{(" · " + note) if note else ""}</figcaption></figure>')

def post(slug, title, desc, date, mins, body, cover=None):
    POSTS.append((slug, title, desc, date, mins, cover))
    art = (f'<div class="w nw hero"><a class="meta" href="/blog/" style="text-decoration:none">← Blog</a><h1 style="margin-top:14px">{title}</h1>'
           f'<p class="meta">{date} · {mins} min read · KDN Fitness</p></div><article class="w nw art">{body}'
           f'<p class="muted" style="font-size:.9rem;margin-top:30px">This article is general information, not medical advice. If you have a health condition, take medicines or are pregnant, check with your doctor first.</p>'
           + endcta('Get your full plan', 'A daily diet and workout built for your weight, goal and food choices.', 'Start my plan') + '</article>')
    ld = {"@context": "https://schema.org", "@type": "Article", "headline": title, "description": desc, "datePublished": TODAY, "dateModified": TODAY,
          "inLanguage": "en-IN", "author": {"@type": "Organization", "name": "KDN Fitness"}, "publisher": {"@type": "Organization", "name": "KDN Fitness"},
          "mainEntityOfPage": SITE + '/blog/' + slug}
    if cover: ld["image"] = SITE + cover
    urls.append(page(f'blog/{slug}.html', title + ' · KDN Fitness', desc, art, 'blog', jsonld=ld))

post('lose-belly-fat-at-home', 'How to lose belly fat at home', 'The honest, simple way to lose belly fat without a gym: food, walking and a 20-minute home workout.', '30 November 2026', 6, f'''
<p>Belly fat feels like the most stubborn fat, and the internet is full of “magic” fixes for it. The truth is that losing belly fat works the same way as losing fat anywhere else on your body. The good news: you do not need a gym.</p>
<h2>1. You cannot burn belly fat on its own</h2>
<p>Crunches do not burn fat only from your stomach. Your body loses fat from everywhere, and the belly is often the last place to go. So set the goal to <b>lose weight slowly from your whole body</b>, about half a kilo a week.</p>
<h2>2. Start with your food</h2>
<p>Food is the biggest part of fat loss. Eat about 400 to 500 calories less than your body needs each day. To find your number, use our <a href="/calculators#cal">calorie calculator</a>.</p>
<ul><li><b>Protein in every meal:</b> dal, paneer, curd, soya, chana, eggs. Protein keeps you full and protects your muscles.</li>
<li><b>Half the plate vegetables:</b> salad, sabzi, raita. Filling and low in calories.</li>
<li><b>Count your roti and rice:</b> you do not have to stop them, just fix the amount, like 2 rotis or 1 bowl of rice.</li>
<li><b>Fewer sweet drinks:</b> sugar in tea, cold drinks and packaged juice hide a lot of calories.</li>
<li><b>Fried food once or twice a week:</b> samosa, pakora and namkeen should not be daily.</li></ul>
{dish(('sproutschaat', 'Sprouts chaat: high protein, low calorie'), ('mixdalroti', 'Mixed dal with roti and salad'), ('paneertikka', 'Paneer tikka instead of fried snacks'))}
<h2>3. Walk every day</h2>
<p>Walking 7,000 to 10,000 steps a day is the easiest habit that works. A 10 to 15 minute walk after meals also helps keep blood sugar in check. Count your steps on your phone and add a little more each week.</p>
<h2>4. A 20-minute home workout (3 to 4 days a week)</h2>
<div class="tbl"><table><tr><th>Exercise</th><th>How much</th></tr>
<tr><td>Squat (like sitting on a chair)</td><td>12 to 15 reps</td></tr>
<tr><td>Push-up (on your knees is fine)</td><td>8 to 12 reps</td></tr>
<tr><td>Lunge (one leg forward at a time)</td><td>10 reps each leg</td></tr>
<tr><td>Plank</td><td>20 to 40 seconds</td></tr>
<tr><td>Mountain climber</td><td>30 seconds</td></tr></table></div>
{ex('squat', 'Squat', note='push your hips back, chest up')}
{ex('kneepushup', 'Knee push-up', f=True, note='an easier start for push-ups')}
{ex('lunge', 'Lunge')}
{ex('plank', 'Plank', f=True, note='keep your back straight')}
<p>Do the full set 3 to 4 times with 1 minute of rest in between. When it feels easy, add more reps. Building muscle means you burn more calories even while resting.</p>
<h2>5. Sleep and stress</h2>
<p>Sleep 7 to 8 hours. Poor sleep raises the hormones that make you hungry and makes you crave sweets.</p>
<div class="note"><b>How long will it take?</b> Most people see a difference in their clothes in 4 to 6 weeks. Your weight goes up and down every day, so weigh yourself once a week, in the morning on an empty stomach.</div>
''', cover='/assets/ex/plank-f-start.webp')

post('vegetarian-protein-indian-diet', 'Protein for vegetarians: how much and from where', 'How to get enough protein from vegetarian Indian food: paneer, dal, soya, curd, and a sample one-day menu.', '30 November 2026', 5, f'''
<p>“You can’t get protein from veg food” is a common belief, but it is not true. With a little planning, vegetarian Indian food gives you all the protein you need.</p>
<h2>How much protein do you need each day?</h2>
<ul><li>For general health without exercise: about <b>0.8 to 1 gram</b> for every kilo of body weight.</li>
<li>While losing weight: <b>1.2 to 1.6 grams</b> per kilo.</li>
<li>To build muscle in the gym: <b>1.6 to 2.2 grams</b> per kilo.</li></ul>
<p>For example, a 60 kg woman who is losing weight needs about 72 to 96 grams of protein a day. Find your number with the <a href="/calculators#pro">protein calculator</a>.</p>
<h2>Indian vegetarian protein (approximate)</h2>
<div class="tbl"><table><tr><th>Food</th><th>Amount</th><th>Protein</th></tr>
<tr><td>Soya chunks (dry)</td><td>50 g</td><td>~26 g</td></tr>
<tr><td>Paneer</td><td>100 g</td><td>~18 g</td></tr>
<tr><td>Tofu</td><td>100 g</td><td>~10–12 g</td></tr>
<tr><td>Cooked rajma or chole</td><td>1 bowl</td><td>~8–10 g</td></tr>
<tr><td>Cooked dal</td><td>1 bowl</td><td>~7–9 g</td></tr>
<tr><td>Milk</td><td>1 glass (250 ml)</td><td>~8 g</td></tr>
<tr><td>Curd</td><td>1 bowl (200 g)</td><td>~7–8 g</td></tr>
<tr><td>Peanuts</td><td>30 g (a handful)</td><td>~7 g</td></tr>
<tr><td>Besan chilla</td><td>2 chillas</td><td>~10 g</td></tr>
<tr><td>Sprouted moong</td><td>1 bowl</td><td>~7 g</td></tr></table></div>
{dish(('soyacurry', 'Soya chunk curry'), ('paneerbhurji', 'Paneer bhurji'), ('rajmachawal', 'Rajma chawal'))}
<h2>A sample day (~90 g protein)</h2>
<ul><li><b>Breakfast:</b> 2 besan chillas + 1 bowl curd (~18 g)</li>
<li><b>Lunch:</b> 2 rotis + 1 bowl dal + 100 g paneer bhurji + salad (~30 g)</li>
<li><b>Evening:</b> 1 glass milk + a handful of roasted peanuts (~15 g)</li>
<li><b>Dinner:</b> soya chunk curry (50 g dry) + 1 bowl rice + raita (~30 g)</li></ul>
{dish(('besanchilla', 'Breakfast: besan chilla'), ('daltadkaroti', 'Lunch: dal tadka with roti'))}
<h2>Simple tips</h2>
<ul><li>Have one protein food in every meal instead of all of it at once.</li>
<li>Eat dal with grains (roti, rice) for better protein quality.</li>
<li>Soya 3 to 4 times a week is enough; rotate paneer, dal and chole on other days.</li>
<li>Protein powder is not needed, but one scoop can help if food falls short.</li></ul>
<div class="note">If you have kidney disease, ask your doctor before eating more protein.</div>
''', cover='/'+_DPH['paneerbhurji'])

post('gym-beginner-plan', 'Your first month in the gym: a complete beginner plan', 'New to the gym? An easy 4-week workout plan, how to pick the right weight and the mistakes to avoid.', '30 November 2026', 6, f'''
<p>The first day in the gym feels the hardest: so many machines, so many people, and no idea where to start. This plan is for your first 4 weeks, so you learn the right way and avoid injury.</p>
<h2>Your week</h2>
<p>Train your <b>whole body 3 days a week</b>, with a rest day in between, like Monday, Wednesday and Friday. On rest days, walk for 30 minutes.</p>
<h2>Each workout (45 to 60 minutes)</h2>
<div class="tbl"><table><tr><th>Exercise</th><th>Sets × reps</th><th>Works</th></tr>
<tr><td>5–10 min warm-up (treadmill or cycle)</td><td>-</td><td>Warms the body</td></tr>
<tr><td>Leg press or goblet squat</td><td>3 × 10–12</td><td>Legs</td></tr>
<tr><td>Chest press machine or dumbbell bench press</td><td>3 × 10–12</td><td>Chest</td></tr>
<tr><td>Lat pulldown</td><td>3 × 10–12</td><td>Back</td></tr>
<tr><td>Seated row</td><td>3 × 10–12</td><td>Back</td></tr>
<tr><td>Shoulder press</td><td>2 × 10–12</td><td>Shoulders</td></tr>
<tr><td>Romanian deadlift (light dumbbells)</td><td>2 × 10–12</td><td>Back of legs, lower back</td></tr>
<tr><td>Plank</td><td>3 × 20–40 seconds</td><td>Core</td></tr></table></div>
{ex('machinechestpress', 'Chest press machine')}
{ex('widegriplatpulldown', 'Lat pulldown', f=True)}
{ex('cablerow', 'Seated cable row')}
{ex('machineshoulderpress', 'Shoulder press machine', f=True)}
<h2>How to pick the right weight</h2>
<p>Choose a weight you can lift 10 to 12 times with good form, where the last 2 reps feel a little hard. If you can easily do more than 12, add a little weight next week. This <b>slow, steady increase</b> is what builds muscle and strength.</p>
<h2>Growing over 4 weeks</h2>
<ul><li><b>Week 1:</b> light weights, just learn the right form. 2 sets are enough.</li>
<li><b>Week 2:</b> do 3 sets.</li>
<li><b>Week 3:</b> add a little weight to exercises where 12 reps feel easy.</li>
<li><b>Week 4:</b> keep going and write down every weight in a diary or the app.</li></ul>
<h2>5 mistakes beginners make</h2>
<ol><li>Lifting too heavy on day one.</li><li>Skipping the warm-up.</li><li>Training the same muscle (like only biceps) every day.</li><li>Sleeping too little and eating too little protein.</li><li>Quitting after 2 weeks with no results. Changes show in 6 to 8 weeks.</li></ol>
<div class="note">Know the difference between pain and tiredness. Mild muscle soreness for 1 to 2 days is normal, but sharp pain in a joint means stop that exercise and ask a trainer or doctor.</div>
<p>The KDN app shows every exercise with photos and step-by-step instructions, plus a rest timer between sets.</p>
''', cover='/assets/ex/machinechestpress-start.webp')

post('how-many-calories-per-day', 'How many calories should you eat in a day?', 'What a calorie is, how many you need each day, and how much less or more to eat to lose or gain weight.', '30 November 2026', 5, f'''
<p>A calorie is a measure of the energy in food. The difference between the energy you eat and the energy your body uses decides whether your weight goes down or up.</p>
<h2>How many do you need?</h2>
<p>It depends on your age, height, weight, gender and how active you are. Roughly:</p>
<ul><li>Women who are not very active: about <b>1,600 to 2,000</b> calories</li>
<li>Men who are not very active: about <b>2,000 to 2,400</b> calories</li>
<li>People who exercise daily or do physical work: <b>300 to 600 more</b></li></ul>
<p>For your own estimate, enter your details in the <a href="/calculators#cal">calorie calculator</a>.</p>
<h2>Want to lose weight?</h2>
<p>Eat about <b>500 calories less</b> than you need each day. That loses about half a kilo a week. Eating very little (for example under 1,000) is not a good idea: tiredness, weakness, hair fall and the weight coming back are common.</p>
<h2>Want to gain weight?</h2>
<p>Eat <b>250 to 400 calories more</b> than you need and lift weights, so the extra weight is muscle, not fat.</p>
<h2>Calories in Indian food (approximate)</h2>
<div class="tbl"><table><tr><th>Food</th><th>Amount</th><th>Calories</th></tr>
<tr><td>Roti (no ghee)</td><td>1 medium</td><td>~80–100</td></tr>
<tr><td>Cooked rice</td><td>1 bowl</td><td>~180–200</td></tr>
<tr><td>Dal</td><td>1 bowl</td><td>~120–150</td></tr>
<tr><td>Paneer</td><td>100 g</td><td>~265–300</td></tr>
<tr><td>Samosa</td><td>1</td><td>~250</td></tr>
<tr><td>Tea with sugar</td><td>1 cup</td><td>~80–100</td></tr>
<tr><td>Ghee</td><td>1 teaspoon</td><td>~45</td></tr></table></div>
{dish(('dalrice', 'Dal rice: a balanced everyday plate'), ('curdrice', 'Curd rice'), ('cholerotis', 'Chole with roti'))}
<div class="note">You do not have to count calories forever. Counting for 1 to 2 weeks teaches you what the right amount looks like. After that, the size of your plate is usually enough.</div>
<p>The KDN app builds your daily plate from 185 Indian dishes to match your calories, so you do not have to count.</p>
''', cover='/'+_DPH['dalrice'])

post('1500-calorie-indian-diet-chart', '1500 calorie Indian diet chart (vegetarian)', 'A simple full day of Indian vegetarian food that adds up to about 1,500 calories, with protein in every meal.', '24 December 2026', 5, f'''
<p>1,500 calories a day suits many women who want to lose weight, and some smaller or less active men. It is not right for everyone: check your own number in the <a href="/calculators#cal">calorie calculator</a> first. Eating much less than your body needs makes you tired and hungry, and the weight usually comes back.</p>
<h2>A sample day (about 1,500 calories)</h2>
<div class="tbl"><table><tr><th>Meal</th><th>What to eat</th><th>About</th></tr>
<tr><td>Breakfast</td><td>1 plate poha with a handful of peanuts and vegetables, tea with little or no sugar</td><td>~320</td></tr>
<tr><td>Mid-morning</td><td>1 fruit (apple, guava or orange)</td><td>~80</td></tr>
<tr><td>Lunch</td><td>2 rotis without ghee, 1 bowl dal, 1 bowl sabzi, salad, 1 small bowl curd</td><td>~510</td></tr>
<tr><td>Evening</td><td>A small handful of roasted chana and a glass of buttermilk</td><td>~150</td></tr>
<tr><td>Dinner</td><td>1 bowl vegetable khichdi, raita and a bowl of sabzi</td><td>~440</td></tr>
<tr><th colspan="2">Total</th><th>~1,500</th></tr></table></div>
{dish(('poha', 'Poha with peanuts'), ('dalrice', 'Dal with rice or roti'), ('vegkhichdi', 'Vegetable khichdi'))}
<h2>Why this works</h2>
<ul><li><b>Protein in every meal:</b> peanuts, dal, curd, chana and buttermilk keep you full for longer and protect your muscles while you lose fat.</li>
<li><b>Vegetables at lunch and dinner:</b> lots of food on the plate for few calories.</li>
<li><b>Measured oil and ghee:</b> one teaspoon of oil or ghee is about 45 calories. Cooking with 3 to 4 teaspoons in a whole day is enough.</li></ul>
<h2>Easy swaps</h2>
<ul><li>Poha → upma, besan chilla or 2 idlis with sambar.</li>
<li>Khichdi → moong dal chilla with paneer bhurji.</li>
<li>Roasted chana → sprouts chaat or a bowl of makhana.</li></ul>
<div class="note">Hungry all the time, dizzy or very tired? You may need more. Add a roti or a bowl of dal, and check your number again. If you are pregnant, breastfeeding or have diabetes, ask your doctor or dietitian before following a fixed calorie plan.</div>
<p>The KDN app makes a full 7-day plan like this from 185 Indian dishes, at exactly your calories, with a grocery list.</p>
''', cover='/'+_DPH['poha'])

post('home-workout-no-equipment', '20-minute home workout for beginners (no equipment)', 'A simple full-body workout you can do at home in 20 minutes, with photos of every exercise.', '24 December 2026', 5, f'''
<p>You do not need a gym or any equipment to get fitter. This full-body workout takes about 20 minutes. Do it 3 days a week, with a rest day in between.</p>
<h2>Warm up (3 minutes)</h2>
<p>March on the spot, roll your shoulders, swing your arms and do a few slow squats.</p>
<h2>The workout</h2>
<p>Do each exercise for <b>40 seconds</b>, rest <b>20 seconds</b>, then move to the next. After all six, rest one minute. Do <b>2 rounds</b> in week 1 and 3 rounds from week 3.</p>
{ex('bodyweightsquat', 'Squats', note='sit back like into a chair, chest up')}
{ex('kneepushup', 'Knee push-ups', note='body straight from knees to head')}
{ex('lunge', 'Lunges', f=True, note='step forward, both knees bend to about 90 degrees')}
{ex('plank', 'Plank', note='hold, keep the hips level')}
{ex('birddog', 'Bird dog', f=True, note='opposite arm and leg, slow and steady')}
{ex('wallsit', 'Wall sit', note='back flat on the wall')}
<h2>Cool down (2 minutes)</h2>
<p>Gentle stretches for the thighs, calves, chest and shoulders. Breathe slowly.</p>
<h2>Making it harder</h2>
<ul><li>Add a round.</li><li>Work 45 seconds and rest 15.</li><li>Move from knee push-ups to full push-ups when 15 knee push-ups feel easy.</li></ul>
<div class="note">Mild muscle soreness for a day or two is normal. Sharp pain in a joint is not: stop that exercise. If you have heart problems, high blood pressure or a recent injury, check with your doctor first.</div>
<p>The KDN app gives you a new day-by-day workout for home or the gym, with a timer that guides you through every exercise.</p>
''', cover='/assets/ex/bodyweightsquat-start.webp')

post('knee-pain-exercises-at-home', 'Knee pain: simple exercises and care at home', 'Why the knee hurts, the gentle exercises physiotherapists often suggest, and when to see a doctor.', '24 December 2026', 6, f'''
<p>Knee pain is very common, especially after 40. Most everyday knee pain comes from tired or weak thigh muscles, a strained tendon or early wear of the joint. Gentle, regular movement usually helps more than complete rest.</p>
<h2>See a doctor first if</h2>
<ul><li>The knee is very swollen, red and hot, or you have a fever.</li>
<li>You cannot put weight on it, or it gave way or locked after a fall or twist.</li>
<li>The pain is getting worse, or is not better after 2 weeks of home care.</li></ul>
<h2>Home care</h2>
<ul><li><b>Keep moving:</b> short walks on flat ground a few times a day.</li>
<li><b>Warm compress</b> (a hot water bag in a towel) for 15 to 20 minutes for stiffness. Use a <b>cold pack</b> in a towel for 10 to 15 minutes if it is swollen after activity.</li>
<li><b>Avoid for now:</b> deep squats, sitting cross-legged on the floor and kneeling on hard floors.</li>
<li>Use the handrail on stairs: up with the good leg first, down with the painful leg first.</li></ul>
<h2>Gentle exercises</h2>
<p>Do these once or twice a day. Some effort is fine, but stop if the pain goes above 4 out of 10.</p>
<ol><li><b>Thigh squeeze:</b> sit with the leg straight, press the back of the knee down and tighten the thigh. Hold 5 seconds, 10 times.</li>
<li><b>Knee straightening:</b> sit on a chair, slowly straighten one knee, hold 3 seconds, lower. 10 times each leg.</li>
<li><b>Sit to stand:</b> stand up from a chair and sit back down slowly, using your hands if needed. 8 to 10 times.</li>
<li><b>Heel slides:</b> lying down, slide the heel towards you to bend the knee, then straighten. 10 times.</li></ol>
<p>Strong thigh muscles take load off the knee joint. Most people feel a difference after 4 to 6 weeks of regular practice.</p>
<div class="note">Not sure what your knee pain is? The <b>Pain finder</b> in the KDN app lets you tap exactly where it hurts and shows the home care, exercises and warning signs for that spot.</div>
''', cover='/assets/pain/anat/knee.webp')

post('how-much-water-per-day', 'How much water should you drink in a day?', 'A simple way to know if you are drinking enough water, and when you need more.', '24 December 2026', 4, f'''
<p>There is no single number that is right for everyone. How much water you need depends on your size, the weather and how much you move.</p>
<h2>A simple starting point</h2>
<ul><li>Most adults do well with about <b>2 to 3 litres</b> of fluid a day, or roughly <b>8 to 12 glasses</b>.</li>
<li>Add <b>2 to 3 extra glasses</b> on hot days and for every hour of exercise or sweaty work.</li>
<li>Tea, milk, buttermilk, dal and fruits also count towards your fluid.</li></ul>
<h2>The easiest check</h2>
<p>Look at the colour of your urine. <b>Pale yellow</b> means you are drinking enough. Dark yellow means drink more. Feeling thirsty, a dry mouth, headaches and tiredness can also mean you need more water.</p>
<h2>Tips that help</h2>
<ul><li>Drink a glass of water when you wake up and with every meal.</li>
<li>Keep a bottle where you can see it.</li>
<li>Drinking water before a meal can help you eat a little less.</li></ul>
<div class="note">If you have kidney or heart problems, your doctor may want you to drink a set amount, so follow their advice. Drinking huge amounts very fast is not safe either.</div>
<p>The KDN app sets a daily water goal for your weight and can remind you through the day.</p>
''', cover='/'+_DPH['watermelonbowl'])

post('10000-steps-a-day', 'Do you really need 10,000 steps a day?', 'What walking does for your health, how many steps are enough, and how to walk more without trying hard.', '24 December 2026', 4, f'''
<p>10,000 steps is a popular goal, but it is not a magic number. Walking more is good for almost everyone, and the benefits start well before 10,000.</p>
<h2>How many steps are enough?</h2>
<ul><li>Large studies find that the risk of early death and heart disease keeps going down as daily steps go up, and then levels off at around <b>8,000 to 10,000 steps for younger adults</b> and around <b>6,000 to 8,000 for people over 60</b>.</li>
<li>Even <b>going from 3,000 to 5,000</b> steps makes a real difference.</li>
<li>For weight loss, more steps help, but food matters most.</li></ul>
<h2>What walking does</h2>
<ul><li>Helps the heart, blood pressure and blood sugar.</li>
<li>Burns roughly 30 to 50 calories for every 1,000 steps, depending on your weight and pace.</li>
<li>Eases stiffness in the back and knees, and lifts your mood.</li></ul>
<h2>Easy ways to walk more</h2>
<ul><li>A 10-minute walk after each meal (it also helps blood sugar).</li>
<li>Walk while you talk on the phone.</li>
<li>Use the stairs for one or two floors.</li>
<li>Add 1,000 steps a day each week until you reach your goal.</li></ul>
<p>The KDN app counts your steps, sets a goal that fits you and turns it into a daily ring and streak.</p>
''', cover='/assets/ex/lunge-start.webp')


BLOG = ('<div class="w nw hero"><div class="eye">Blog</div><h1>Fitness, <span class="sf">made simple</span></h1>'
        '<p class="lead">Honest advice on diet, weight and training, built around Indian food and everyday life.</p></div><div class="w nw"><div class="posts">'
        + ''.join(f'<a class="card post" href="/blog/{s}">' + (f'<img class="pcov" src="{cv}" width="600" height="400" loading="lazy" alt="">' if cv else '') + f'<span class="meta">{d} · {m} min read</span><h3>{t}</h3><p>{ds}</p></a>' for s, t, ds, d, m, cv in POSTS)
        + '</div>' + endcta('Free calculators', 'Find your BMI, daily calories and protein in one minute.', 'Open calculators', '/calculators') + '</div>')
urls.insert(0, page('blog/index.html', 'KDN Fitness Blog · Diet, weight loss and gym tips', 'Simple, honest advice on diet, weight loss and gym training, built around Indian food.', BLOG, 'blog'))

# old Hindi article addresses go to the new English ones
open(os.path.join(ROOT, '_redirects'), 'w').write(
    '/blog/ghar-par-pet-kam-kaise-kare /blog/lose-belly-fat-at-home 301\n'
    '/blog/veg-protein-diet /blog/vegetarian-protein-indian-diet 301\n'
    '/blog/roz-kitni-calories /blog/how-many-calories-per-day 301\n')
for _old in ('ghar-par-pet-kam-kaise-kare', 'veg-protein-diet', 'roz-kitni-calories'):
    _f = os.path.join(ROOT, 'blog', _old + '.html')
    if os.path.exists(_f): os.remove(_f)

# ------------------------------------------------------------------ sitemap + robots
allurls = [SITE + '/', SITE + '/privacy.html'] + urls
sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(
    f'  <url><loc>{u}</loc><lastmod>{TODAY}</lastmod></url>\n' for u in allurls) + '</urlset>\n'
open(os.path.join(ROOT, 'sitemap.xml'), 'w').write(sm)
open(os.path.join(ROOT, 'robots.txt'), 'w').write(f'User-agent: *\nAllow: /\nDisallow: /admin/\nDisallow: /api/\nSitemap: {SITE}/sitemap.xml\n')
print('\n'.join(allurls))
