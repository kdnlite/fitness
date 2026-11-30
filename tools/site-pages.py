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
            f'<nav class="sn" aria-label="Main">{links}<a class="cta" href="/#lp-p-h">Get started</a>'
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
<link rel="icon" href="/assets/icon-192.png">
{FONTS}
<link rel="stylesheet" href="/assets/site.css?v=7">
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
<div class="row" style="margin-top:18px"><a class="btn" href="/?plan=gym">Choose the Gym plan</a><a class="btn ghost" href="/contact?topic=gym">Ask for a demo</a></div></div></section>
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
<h2>One price for the whole gym</h2>
<div class="g2">
<div class="card gold"><div class="eye">Gym plan · 3 months</div><div class="price" id="gp"><s>₹7,999</s><b>₹6,399</b></div><p>Up to 600 members. All Gym Manager features. Works on phone, tablet and computer.</p><div class="row" style="margin-top:14px"><a class="btn" href="/?plan=gym">Choose the Gym plan</a></div></div>
<div class="card"><h3 style="margin-top:0">How to start</h3><ol style="margin:6px 0 0"><li>Choose the Gym plan and pay once.</li><li>Open Gym Manager, add your gym name and a 4-digit PIN.</li><li>Add your members and start collecting fees.</li></ol><p style="margin-top:10px">Want to see it first? <a href="/contact?topic=gym">Ask for a free demo</a> and we will walk you through it.</p></div>
</div>

<h2>Questions gym owners ask</h2>
<div class="card"><h3 style="margin-top:0">Do my members need to pay for the app?</h3><p>No. Members get their KDN plan from your gym's QR code. The Gym plan covers it.</p>
<h3>Can I use it on a tablet or computer?</h3><p>Yes. It works in the browser on any phone, tablet or computer, and in the KDN Android app.</p><h3>What if I change my phone?</h3><p>Your gym data is saved on the device you use. Save a backup file, open Gym Manager on the new device and restore it.</p>
<h3>What happens to my data if I stop?</h3><p>Your data stays on your device. Save a backup file before you stop, and you can bring it back any time you return.</p>
</div>
{endcta('See Gym Manager in action', 'Tell us your gym name and city and we will set up a free demo.', 'Ask for a demo', '/contact?topic=gym')}
</div>
<script>fetch('/api/public/content').then(function(r){{return r.json()}}).then(function(c){{var p=c&&c.plans&&c.plans.gym;if(p&&p.price){{var f=function(n){{return '₹'+Number(n).toLocaleString('en-IN')}};document.getElementById('gp').innerHTML=(p.mrp?'<s>'+f(p.mrp)+'</s>':'')+'<b>'+f(p.price)+'</b>'}}}}).catch(function(){{}});</script>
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
POSTS = []

def post(slug, title, desc, date, mins, body, faq=None):
    POSTS.append((slug, title, desc, date, mins))
    art = (f'<div class="w nw hero"><a class="meta" href="/blog/" style="text-decoration:none">← ब्लॉग</a><h1 style="margin-top:14px">{title}</h1>'
           f'<p class="meta">{date} · {mins} मिनट पढ़ें · KDN Fitness</p></div><article class="w nw art">{body}'
           f'<p class="muted" style="font-size:.9rem;margin-top:30px">यह लेख सामान्य जानकारी के लिए है, डॉक्टर की सलाह की जगह नहीं। कोई बीमारी हो, दवा चल रही हो या गर्भावस्था हो तो पहले डॉक्टर से पूछें।</p>'
           + endcta('अपना पूरा प्लान बनवाएँ', 'आपके वज़न, लक्ष्य और खाने की पसंद के हिसाब से रोज़ का डाइट और वर्कआउट।', 'प्लान शुरू करें') + '</article>')
    ld = {"@context": "https://schema.org", "@type": "Article", "headline": title, "description": desc, "datePublished": TODAY, "dateModified": TODAY,
          "inLanguage": "hi", "author": {"@type": "Organization", "name": "KDN Fitness"}, "publisher": {"@type": "Organization", "name": "KDN Fitness"},
          "mainEntityOfPage": SITE + '/blog/' + slug}
    urls.append(page(f'blog/{slug}.html', title + ' · KDN Fitness', desc, art, 'blog', lang='hi', jsonld=ld))

post('ghar-par-pet-kam-kaise-kare', 'घर पर पेट की चर्बी कैसे कम करें', 'बिना जिम, घर पर पेट की चर्बी कम करने का सच्चा और आसान तरीका: खाना, चलना और 20 मिनट की कसरत।', '30 नवंबर 2026', 6, '''
<p>पेट की चर्बी सबसे ज़िद्दी लगती है, और इंटरनेट पर इसके लिए हज़ारों “जादुई” नुस्खे हैं। सच यह है कि पेट कम करने का तरीका वही है जो पूरे शरीर की चर्बी कम करने का है। अच्छी बात यह है कि इसके लिए जिम ज़रूरी नहीं।</p>
<h2>1. सिर्फ़ पेट की चर्बी अलग से कम नहीं होती</h2>
<p>क्रंचेस करने से सिर्फ़ पेट की चर्बी नहीं जलती। शरीर पूरे शरीर से चर्बी कम करता है, और पेट अक्सर सबसे आख़िर में जाता है। इसलिए लक्ष्य रखें: <b>पूरे शरीर का वज़न धीरे-धीरे कम करना</b>, हफ़्ते में लगभग आधा किलो।</p>
<h2>2. खाने से शुरुआत करें</h2>
<p>चर्बी कम करने में खाना सबसे बड़ा हिस्सा है। रोज़ जितनी कैलोरी शरीर को चाहिए, उससे लगभग 400–500 कम खाएँ। अपनी ज़रूरत जानने के लिए हमारा <a href="/calculators#cal">कैलोरी कैलकुलेटर</a> देखें।</p>
<ul><li><b>हर खाने में प्रोटीन:</b> दाल, पनीर, दही, सोया, चना, अंडा। प्रोटीन से भूख कम लगती है और मांसपेशियाँ बची रहती हैं।</li>
<li><b>आधी थाली सब्ज़ी:</b> सलाद, सब्ज़ी, रायता। पेट भरता है, कैलोरी कम।</li>
<li><b>रोटी-चावल गिनकर:</b> बंद नहीं करने, बस मात्रा तय करनी है, जैसे 2 रोटी या 1 कटोरी चावल।</li>
<li><b>मीठे पेय कम:</b> चाय में चीनी, कोल्ड ड्रिंक और पैकेट जूस में बहुत कैलोरी छिपी होती है।</li>
<li><b>तला हुआ हफ़्ते में 1–2 बार:</b> समोसा, पकौड़े, नमकीन रोज़ न हों।</li></ul>
<h2>3. रोज़ चलें</h2>
<p>रोज़ 7,000–10,000 कदम चलना सबसे आसान और असरदार आदत है। खाने के बाद 10–15 मिनट टहलना शुगर को भी काबू में रखता है। फ़ोन पर कदम गिनें और हर हफ़्ते थोड़ा बढ़ाएँ।</p>
<h2>4. घर पर 20 मिनट की कसरत (हफ़्ते में 3–4 दिन)</h2>
<div class="tbl"><table><tr><th>कसरत</th><th>कितना</th></tr>
<tr><td>स्क्वाट (कुर्सी पर बैठने जैसा)</td><td>12–15 बार</td></tr>
<tr><td>पुश-अप (घुटनों पर भी चलेगा)</td><td>8–12 बार</td></tr>
<tr><td>लंज (एक-एक पैर आगे)</td><td>हर पैर 10 बार</td></tr>
<tr><td>प्लैंक</td><td>20–40 सेकंड</td></tr>
<tr><td>माउंटेन क्लाइंबर</td><td>30 सेकंड</td></tr></table></div>
<p>पूरा सेट 3–4 बार करें, बीच में 1 मिनट आराम। जब आसान लगने लगे, तो बार बढ़ाएँ। मांसपेशियाँ बनने से आराम के समय भी ज़्यादा कैलोरी जलती है।</p>
<h2>5. नींद और तनाव</h2>
<p>7–8 घंटे की नींद लें। कम नींद से भूख बढ़ाने वाले हार्मोन बढ़ते हैं और मीठा खाने का मन ज़्यादा करता है।</p>
<div class="note"><b>कितना समय लगेगा?</b> ज़्यादातर लोगों को 4–6 हफ़्ते में कपड़ों में फ़र्क दिखने लगता है। वज़न रोज़ ऊपर-नीचे होता है, इसलिए हफ़्ते में एक बार, सुबह खाली पेट नापें।</div>
''')

post('veg-protein-diet', 'शाकाहारी लोगों के लिए प्रोटीन: रोज़ कितना और कहाँ से', 'शाकाहारी भारतीय खाने से रोज़ का प्रोटीन कैसे पूरा करें: पनीर, दाल, सोया, दही और एक दिन का सैंपल मेन्यू।', '30 नवंबर 2026', 5, '''
<p>“वेज खाने में प्रोटीन नहीं मिलता” यह आम बात है, पर सही नहीं। थोड़ी प्लानिंग से शाकाहारी भारतीय खाने से भी रोज़ का पूरा प्रोटीन मिल जाता है।</p>
<h2>रोज़ कितना प्रोटीन चाहिए?</h2>
<ul><li>बिना कसरत, सामान्य सेहत के लिए: शरीर के हर किलो पर लगभग <b>0.8–1 ग्राम</b>।</li>
<li>वज़न कम करते समय: <b>1.2–1.6 ग्राम</b> प्रति किलो।</li>
<li>जिम में मसल बनाने के लिए: <b>1.6–2.2 ग्राम</b> प्रति किलो।</li></ul>
<p>जैसे 60 किलो की महिला जो वज़न कम कर रही है, उसे रोज़ लगभग 72–96 ग्राम प्रोटीन चाहिए। अपना नंबर <a href="/calculators#pro">प्रोटीन कैलकुलेटर</a> से निकालें।</p>
<h2>भारतीय शाकाहारी प्रोटीन (लगभग मात्रा)</h2>
<div class="tbl"><table><tr><th>खाना</th><th>मात्रा</th><th>प्रोटीन</th></tr>
<tr><td>सोया चंक्स (सूखे)</td><td>50 ग्राम</td><td>~26 ग्राम</td></tr>
<tr><td>पनीर</td><td>100 ग्राम</td><td>~18 ग्राम</td></tr>
<tr><td>टोफ़ू</td><td>100 ग्राम</td><td>~10–12 ग्राम</td></tr>
<tr><td>पकी हुई राजमा / छोले</td><td>1 कटोरी</td><td>~8–10 ग्राम</td></tr>
<tr><td>पकी हुई दाल</td><td>1 कटोरी</td><td>~7–9 ग्राम</td></tr>
<tr><td>दूध</td><td>1 गिलास (250 मि.ली.)</td><td>~8 ग्राम</td></tr>
<tr><td>दही</td><td>1 कटोरी (200 ग्राम)</td><td>~7–8 ग्राम</td></tr>
<tr><td>मूँगफली</td><td>30 ग्राम (मुट्ठी भर)</td><td>~7 ग्राम</td></tr>
<tr><td>बेसन चीला</td><td>2 चीले</td><td>~10 ग्राम</td></tr>
<tr><td>अंकुरित मूँग</td><td>1 कटोरी</td><td>~7 ग्राम</td></tr></table></div>
<h2>एक दिन का सैंपल मेन्यू (~90 ग्राम प्रोटीन)</h2>
<ul><li><b>नाश्ता:</b> 2 बेसन चीले + 1 कटोरी दही (~18 ग्राम)</li>
<li><b>दोपहर:</b> 2 रोटी + 1 कटोरी दाल + 100 ग्राम पनीर भुर्जी + सलाद (~30 ग्राम)</li>
<li><b>शाम:</b> 1 गिलास दूध + मुट्ठी भर भुनी मूँगफली (~15 ग्राम)</li>
<li><b>रात:</b> सोया चंक्स की सब्ज़ी (50 ग्राम सूखे) + 1 कटोरी चावल + रायता (~30 ग्राम)</li></ul>
<h2>आसान टिप्स</h2>
<ul><li>हर खाने में एक प्रोटीन वाली चीज़ ज़रूर रखें, सारा प्रोटीन एक बार में नहीं।</li>
<li>दाल को अनाज (रोटी, चावल) के साथ खाएँ, इससे प्रोटीन की क्वालिटी बेहतर होती है।</li>
<li>सोया हफ़्ते में 3–4 बार काफ़ी है, बाकी दिन पनीर, दाल और छोले बदल-बदलकर।</li>
<li>प्रोटीन पाउडर ज़रूरी नहीं, पर खाने से पूरा न हो तो एक स्कूप मदद कर सकता है।</li></ul>
<div class="note">किडनी की बीमारी हो तो प्रोटीन बढ़ाने से पहले डॉक्टर से ज़रूर पूछें।</div>
''')

post('gym-beginner-plan', 'जिम का पहला महीना: शुरुआत करने वालों का पूरा प्लान', 'जिम में नए हैं? पहले 4 हफ़्तों का आसान वर्कआउट प्लान, सही वज़न कैसे चुनें और कौन सी गलतियाँ न करें।', '30 नवंबर 2026', 6, '''
<p>जिम का पहला दिन सबसे मुश्किल लगता है: इतनी मशीनें, इतने लोग, और समझ नहीं आता कहाँ से शुरू करें। यह प्लान पहले 4 हफ़्तों के लिए है, ताकि आप सही तरीका सीखें और चोट से बचें।</p>
<h2>हफ़्ते का ढाँचा</h2>
<p>हफ़्ते में <b>3 दिन</b> पूरे शरीर की कसरत करें, बीच में एक दिन आराम। जैसे सोमवार, बुधवार, शुक्रवार। आराम वाले दिन 30 मिनट टहलें।</p>
<h2>हर दिन का वर्कआउट (45–60 मिनट)</h2>
<div class="tbl"><table><tr><th>कसरत</th><th>सेट × बार</th><th>किस हिस्से के लिए</th></tr>
<tr><td>5–10 मिनट वार्म-अप (ट्रेडमिल या साइकिल)</td><td>-</td><td>शरीर गरम करना</td></tr>
<tr><td>लेग प्रेस या गॉब्लेट स्क्वाट</td><td>3 × 10–12</td><td>पैर</td></tr>
<tr><td>चेस्ट प्रेस मशीन या डंबल बेंच प्रेस</td><td>3 × 10–12</td><td>छाती</td></tr>
<tr><td>लैट पुलडाउन</td><td>3 × 10–12</td><td>पीठ</td></tr>
<tr><td>सीटेड रो</td><td>3 × 10–12</td><td>पीठ</td></tr>
<tr><td>शोल्डर प्रेस (डंबल)</td><td>2 × 10–12</td><td>कंधे</td></tr>
<tr><td>रोमानियन डेडलिफ्ट (हल्के डंबल)</td><td>2 × 10–12</td><td>पैर का पिछला हिस्सा, कमर</td></tr>
<tr><td>प्लैंक</td><td>3 × 20–40 सेकंड</td><td>पेट और कोर</td></tr></table></div>
<h2>सही वज़न कैसे चुनें</h2>
<p>ऐसा वज़न लें जिससे 10–12 बार सही तरीके से उठा सकें, और आख़िरी 2 बार थोड़े मुश्किल लगें। अगर 12 से ज़्यादा आसानी से हो रहे हैं, तो अगले हफ़्ते थोड़ा वज़न बढ़ाएँ। यही <b>धीरे-धीरे बढ़ाना</b> मसल और ताक़त बनाता है।</p>
<h2>4 हफ़्तों में कैसे बढ़ें</h2>
<ul><li><b>हफ़्ता 1:</b> हल्का वज़न, सिर्फ़ सही तरीका सीखें। 2 सेट काफ़ी हैं।</li>
<li><b>हफ़्ता 2:</b> 3 सेट करें।</li>
<li><b>हफ़्ता 3:</b> जिन कसरतों में 12 बार आसान हो गए, वहाँ वज़न थोड़ा बढ़ाएँ।</li>
<li><b>हफ़्ता 4:</b> यही जारी रखें और हर कसरत का वज़न एक डायरी या ऐप में लिखें।</li></ul>
<h2>5 गलतियाँ जो नए लोग करते हैं</h2>
<ol><li>पहले दिन ही बहुत भारी वज़न उठाना।</li><li>वार्म-अप छोड़ देना।</li><li>रोज़ एक ही हिस्सा (जैसे सिर्फ़ बाइसेप्स) करना।</li><li>कम सोना और कम प्रोटीन खाना।</li><li>2 हफ़्ते में नतीजा न दिखे तो छोड़ देना। फ़र्क दिखने में 6–8 हफ़्ते लगते हैं।</li></ol>
<div class="note">दर्द और थकान में फ़र्क समझें। मांसपेशियों में हल्की जकड़न 1–2 दिन रहना सामान्य है, पर जोड़ों में तेज़ दर्द हो तो वह कसरत रोकें और ट्रेनर या डॉक्टर से पूछें।</div>
<p>KDN ऐप में हर कसरत की फ़ोटो और स्टेप-बाय-स्टेप तरीका है, और सेट के बीच आराम का टाइमर भी।</p>
''')

post('roz-kitni-calories', 'रोज़ कितनी कैलोरी खानी चाहिए? आसान भाषा में', 'कैलोरी क्या होती है, आपको रोज़ कितनी चाहिए, और वज़न घटाने या बढ़ाने के लिए कितना कम या ज़्यादा खाएँ।', '30 नवंबर 2026', 5, '''
<p>कैलोरी खाने से मिलने वाली ऊर्जा का नाप है। जितनी ऊर्जा आप खाते हैं और जितनी शरीर खर्च करता है, उसी के फ़र्क से वज़न घटता या बढ़ता है।</p>
<h2>आपको रोज़ कितनी चाहिए?</h2>
<p>यह आपकी उम्र, लंबाई, वज़न, लिंग और दिन भर की मेहनत पर निर्भर है। मोटे तौर पर:</p>
<ul><li>कम चलने-फिरने वाली महिलाएँ: लगभग <b>1,600–2,000</b> कैलोरी</li>
<li>कम चलने-फिरने वाले पुरुष: लगभग <b>2,000–2,400</b> कैलोरी</li>
<li>रोज़ कसरत या मेहनत वाला काम करने वाले: इससे <b>300–600 ज़्यादा</b></li></ul>
<p>अपना सही अंदाज़ा पाने के लिए <a href="/calculators#cal">कैलोरी कैलकुलेटर</a> में अपनी जानकारी डालें।</p>
<h2>वज़न घटाना है?</h2>
<p>अपनी ज़रूरत से रोज़ लगभग <b>500 कैलोरी कम</b> खाएँ। इससे हफ़्ते में करीब आधा किलो वज़न कम होता है। बहुत कम खाना (जैसे 1,000 से नीचे) ठीक नहीं: थकान, कमज़ोरी, बाल झड़ना और बाद में वज़न वापस आना आम है।</p>
<h2>वज़न बढ़ाना है?</h2>
<p>ज़रूरत से <b>250–400 कैलोरी ज़्यादा</b> खाएँ और साथ में वज़न उठाने वाली कसरत करें, ताकि बढ़ा हुआ वज़न चर्बी नहीं, मसल हो।</p>
<h2>भारतीय खाने में कैलोरी (लगभग)</h2>
<div class="tbl"><table><tr><th>खाना</th><th>मात्रा</th><th>कैलोरी</th></tr>
<tr><td>रोटी (बिना घी)</td><td>1 मध्यम</td><td>~80–100</td></tr>
<tr><td>पके चावल</td><td>1 कटोरी</td><td>~180–200</td></tr>
<tr><td>दाल</td><td>1 कटोरी</td><td>~120–150</td></tr>
<tr><td>पनीर</td><td>100 ग्राम</td><td>~265–300</td></tr>
<tr><td>समोसा</td><td>1</td><td>~250</td></tr>
<tr><td>चीनी वाली चाय</td><td>1 कप</td><td>~80–100</td></tr>
<tr><td>घी</td><td>1 चम्मच</td><td>~45</td></tr></table></div>
<div class="note">कैलोरी गिनना हमेशा ज़रूरी नहीं। शुरुआत में 1–2 हफ़्ते गिनने से अंदाज़ा हो जाता है कि कितना खाना सही है। उसके बाद थाली की मात्रा से ही काम चल जाता है।</div>
<p>KDN ऐप आपकी कैलोरी के हिसाब से 185 भारतीय व्यंजनों में से रोज़ की थाली बनाता है, ताकि आपको गिनना न पड़े।</p>
''')

BLOG = ('<div class="w nw hero"><div class="eye">Blog · हिंदी</div><h1>फ़िटनेस, <span class="sf">आसान भाषा में</span></h1>'
        '<p class="lead">भारतीय खाने और रोज़ की ज़िंदगी के हिसाब से डाइट, वज़न और कसरत की सच्ची जानकारी।</p></div><div class="w nw"><div class="posts">'
        + ''.join(f'<a class="card post" href="/blog/{s}"><span class="meta">{d} · {m} मिनट</span><h3>{t}</h3><p>{ds}</p></a>' for s, t, ds, d, m in POSTS)
        + '</div>' + endcta('मुफ़्त कैलकुलेटर', 'अपना BMI, रोज़ की कैलोरी और प्रोटीन एक मिनट में जानें।', 'कैलकुलेटर खोलें', '/calculators') + '</div>')
urls.insert(0, page('blog/index.html', 'KDN Fitness Blog · फ़िटनेस और डाइट हिंदी में', 'भारतीय खाने के हिसाब से डाइट, वज़न घटाने और जिम की आसान जानकारी, हिंदी में।', BLOG, 'blog', lang='hi'))

# ------------------------------------------------------------------ sitemap + robots
allurls = [SITE + '/', SITE + '/privacy.html'] + urls
sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(
    f'  <url><loc>{u}</loc><lastmod>{TODAY}</lastmod></url>\n' for u in allurls) + '</urlset>\n'
open(os.path.join(ROOT, 'sitemap.xml'), 'w').write(sm)
open(os.path.join(ROOT, 'robots.txt'), 'w').write(f'User-agent: *\nAllow: /\nDisallow: /admin/\nDisallow: /api/\nSitemap: {SITE}/sitemap.xml\n')
print('\n'.join(allurls))
