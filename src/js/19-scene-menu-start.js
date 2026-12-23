  /* ---------- Home-page scene: a male and a female athlete in KDN tees walk into a gym and train (animated drawing) ---------- */
  var HERO_BG = (function(){
    var s = '<defs><linearGradient id="hwall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F3F7FF"/><stop offset="1" stop-color="#DCE7FB"/></linearGradient></defs>';
    s += '<rect width="360" height="210" fill="url(#hwall)"/>';
    s += '<rect x="0" y="168" width="360" height="42" fill="#C9D5EC"/><path d="M0 168H360" stroke="#B3C2DE" stroke-width="2"/>';
    for(var i=0;i<9;i++) s += '<path d="M'+(i*45)+' 168L'+(i*45-30+ (i-4)*10)+' 210" stroke="#BCCAE4" stroke-width="1"/>';
    /* window */
    s += '<rect x="18" y="20" width="84" height="62" rx="4" fill="#CFE6FF" stroke="#9DB2CE" stroke-width="3"/><path d="M60 20V82M18 51H102" stroke="#9DB2CE" stroke-width="2"/><circle cx="82" cy="36" r="7" fill="#FFE9A8"/>';
    /* banner */
    s += '<rect x="122" y="14" width="116" height="30" rx="6" fill="#1D4ED8"/><text x="180" y="34" text-anchor="middle" font-family="Bricolage Grotesque,Arial Black,sans-serif" font-weight="800" font-size="15" letter-spacing="1.2" fill="#fff">KDN FITNESS</text>';
    /* wall barbell + plates */
    s += '<rect x="258" y="30" width="86" height="5" rx="2.5" fill="#586774"/><rect x="262" y="22" width="7" height="21" rx="2" fill="#14202B"/><rect x="333" y="22" width="7" height="21" rx="2" fill="#14202B"/>';
    /* dumbbell rack */
    s += '<rect x="262" y="104" width="86" height="6" rx="2" fill="#586774"/><rect x="262" y="132" width="86" height="6" rx="2" fill="#586774"/><path d="M268 110V168M342 110V168" stroke="#586774" stroke-width="4"/>';
    for(var j=0;j<5;j++){ s += '<rect x="'+(270+j*15)+'" y="95" width="11" height="9" rx="2.5" fill="#1D4ED8"/><rect x="'+(270+j*15)+'" y="123" width="11" height="9" rx="2.5" fill="#14202B"/>'; }
    /* treadmill silhouette */
    s += '<path d="M126 168L150 118H196" stroke="#8795AA" stroke-width="4" fill="none" stroke-linecap="round"/><rect x="120" y="160" width="86" height="8" rx="3" fill="#8795AA"/><rect x="176" y="106" width="30" height="14" rx="3" fill="#586774"/>';
    /* plant and mat */
    s += '<rect x="342" y="150" width="10" height="18" fill="#9DB5EE"/><path d="M347 150Q338 134 330 140Q338 142 347 150ZM347 150Q356 132 360 142Q352 142 347 150Z" fill="#43A047"/>';
    return s;
  })();
  var HS = {t0:0, raf:null, last:0, el:null};
  function ease(x){x=Math.max(0,Math.min(1,x)); return 1-Math.pow(1-x,3)}
  function heroFig(g,pose,x,alpha){
    return '<g transform="translate('+x.toFixed(1)+' 49) scale(1.56)" opacity="'+alpha.toFixed(2)+'"><ellipse cx="50" cy="80.5" rx="34" ry="3" fill="#14202B" opacity=".16"/>'+body(pose,g)+'</g>';
  }
  var WALKP = null, HSEQ = [['ohpress','goblet','Shoulder press','Goblet squat'],['curl','lunge','Bicep curl','Lunge']];
  function heroPose(id,phase){
    var P = PL[EXS[id].fig].map(complete), hold = P.length===1;
    if(hold){ var B = complete(PL[EXS[id].fig][0]); B.h[1]-=1.6; B.n[1]-=1.2; P.push(B); }
    return cyc(P,phase,hold);
  }
  function heroDraw(t){
    var LOOP = 16, tt = t % LOOP, alpha = tt<0.4 ? tt/0.4 : tt>LOOP-0.5 ? (LOOP-tt)/0.5 : 1;
    var walkT = 3.4, mX, fX, mp, fp, cap = '';
    if(tt < walkT){
      mX = -175 + (188+175)*ease(tt/walkT); fX = -300 + (18+300)*ease(tt/walkT);
      var wph = tt/1.05;
      mp = heroPose('walk',wph); fp = heroPose('walk',wph+0.2);
      cap = 'Walking into the gym';
    } else {
      mX = 188; fX = 18;
      var seg = Math.floor((tt-walkT)/6) % 2, lt = tt-walkT;
      var sq = HSEQ[seg];
      mp = heroPose(sq[0], lt/DUR[sq[0]]); fp = heroPose(sq[1], lt/DUR[sq[1]]+0.1);
      cap = sq[2]+' · '+sq[3];
    }
    var s = HERO_BG + heroFig('f',fp,fX,alpha) + heroFig('m',mp,mX,alpha);
    if(HS.cap && HS.cap.textContent!==cap) HS.cap.textContent = cap;
    return s;
  }
  function heroTick(ts){
    HS.raf = null;
    if($('s-landing').hidden || document.hidden) return;
    if(ts - HS.last > 38){ HS.last = ts; HS.el.innerHTML = heroDraw((ts-HS.t0)/1000); }
    HS.raf = requestAnimationFrame(heroTick);
  }
  function heroKick(){
    if(!HS.el || $('heroscene').closest('[hidden]')) return;
    if(REDUCED){ HS.el.innerHTML = heroDraw(8); return; }
    if(!HS.raf){ if(!HS.t0) HS.t0 = performance.now(); HS.raf = requestAnimationFrame(heroTick); }
  }
  function teeSvg(fill,txt,stroke){
    return '<svg viewBox="0 0 64 60" aria-hidden="true"><path d="M20 6L6 14L11 27L18 24V54H46V24L53 27L58 14L44 6Q32 14 20 6Z" fill="'+fill+'" stroke="'+stroke+'" stroke-width="2.4" stroke-linejoin="round"/><text x="32" y="38" text-anchor="middle" font-family="Bricolage Grotesque,Arial Black,sans-serif" font-weight="800" font-size="11" fill="'+txt+'">KDN</text></svg>';
  }
  (function(){
    $('heroscene').innerHTML = '<svg viewBox="0 0 360 210" role="img" aria-label="Animated illustration of a male and a female athlete in KDN tees working out in a gym"><g id="hs-g"></g></svg>';
    HS.el = $('hs-g'); HS.cap = $('herocap');
    $('tees').innerHTML = '<div>'+teeSvg('#1D4ED8','#FFFFFF','#14202B')+'<span>KDN tee, men</span></div><div>'+teeSvg('#FFFFFF','#1D4ED8','#14202B')+'<span>KDN tee, women</span></div>';
    document.addEventListener('visibilitychange',function(){ if(!document.hidden) heroKick(); });
  })();

  /* ---------- Header menu ---------- */
  var burger = $('burger'), mlist = $('mlist');
  var menuT = null;
  function menuOpen(){ return mlist.classList.contains('open'); }
  function fitMenu(){
    try{
      var vv = window.visualViewport, vh = vv ? vv.height : window.innerHeight;
      var hd = burger.getBoundingClientRect();
      var h = Math.max(200, Math.floor(vh - hd.bottom - 24));
      mlist.style.setProperty('--mmax', h+'px');
    }catch(e){}
  }
  window.addEventListener('resize',function(){ if(menuOpen()) fitMenu(); });
  if(window.visualViewport) window.visualViewport.addEventListener('resize',function(){ if(menuOpen()) fitMenu(); });
  function openMenu(o){
    clearTimeout(menuT);
    burger.setAttribute('aria-expanded', o);
    burger.setAttribute('aria-label', o ? 'Close menu' : 'Open menu');
    document.body.classList.toggle('menuon', o);
    document.documentElement.classList.toggle('menuon', o);
    if(o){
      mlist.hidden = false;
      fitMenu();
      void mlist.offsetWidth;            /* start the opening transition from the closed state */
      mlist.classList.add('open');
    } else {
      mlist.classList.remove('open');
      menuT = setTimeout(function(){ if(!menuOpen()) mlist.hidden = true; }, 340);
    }
  }
  $('mscrim').addEventListener('click',function(){ openMenu(false); });
  $('mscrim').addEventListener('touchmove',function(e){ e.preventDefault(); },{passive:false});
  function go(where){
    if(where==='sound'){ sndToggle(); return; }
    openMenu(false);
    if(where==='home'){ if(S) openHome(); else show('s-landing'); }
    else if(where==='plan'){ if(S) openPlan('today'); else show('s-intro'); }
    else if(where==='library') show('s-library');
    else if(where==='foods') show('s-foods');
    else if(where==='mygym'){ if(typeof mgPage==='function') mgPage(); show('s-mygym'); }
    else if(where==='music'){ if(typeof kmPage==='function') kmPage(); show('s-music'); }
    else if(where==='yoga'){ if(typeof yRender==='function') yRender(); show('s-yoga'); }
    else if(where==='pain'){ pfOpen(''); }
    else if(where==='muscles'){ if(typeof mxOpen==='function') mxOpen(); }
    else if(where==='senior'){ if(typeof snRender==='function') snRender(); show('s-senior'); }
    else if(where==='fight'){ if(typeof fRender==='function') fRender(); show('s-fight'); }
    else if(where==='about') show('s-about');
    else if(where==='ai') openAI();
    else if(where==='sub') show('s-pay');
    else if(where==='plans') openPlans();
    else if(where==='family') show('s-family');
    else if(where==='gym') show('s-gym');
    else if(where==='health') show('s-health');
    else if(where==='trainer') show('s-trainer');
    else if(where==='edit'){ if(S) editSaved(); else { show('s-form'); goStep(cur) } }
    else if(where==='logout'){ askLogout(); return; }
    else if(where==='delacct'){ acDelAsk(); return; }
    else if(where==='steps'){ if(S) openPlan('steps'); else show('s-intro'); }
    Array.prototype.forEach.call(mlist.querySelectorAll('button'),function(b){
      if(b.getAttribute('data-go')===where) b.setAttribute('aria-current','page'); else b.removeAttribute('aria-current');
    });
  }
  burger.addEventListener('click',function(ev){ev.stopPropagation(); openMenu(!menuOpen())});
  mlist.addEventListener('click',function(ev){var b = ev.target.closest('button'); if(b) go(b.getAttribute('data-go'))});
  document.addEventListener('click',function(ev){ if(menuOpen() && !$('menu').contains(ev.target)) openMenu(false) });
  document.addEventListener('keydown',function(ev){ if(ev.key==='Escape'){ if(!$('lgm').hidden) closeLogout(); else if(menuOpen()){openMenu(false); burger.focus()} } });
  $('logo').addEventListener('click',function(){go('home')});
  $('b-about-go').addEventListener('click',function(){go('plan')});

  /* ---------- App feel: no pinch or double-tap zoom ---------- */
  ['gesturestart','gesturechange','gestureend'].forEach(function(n){ document.addEventListener(n,function(e){e.preventDefault()},{passive:false}); });
  document.addEventListener('touchmove',function(e){ if(e.touches && e.touches.length>1) e.preventDefault(); },{passive:false});
  document.addEventListener('wheel',function(e){ if(e.ctrlKey) e.preventDefault(); },{passive:false});
  document.addEventListener('keydown',function(e){ if((e.ctrlKey||e.metaKey) && ['+','=','-','_','0'].indexOf(e.key)>=0) e.preventDefault(); });


  /* ---------- Preview mode (no active plan): menu, library, dishes and gym manager ---------- */
  var KLOCK = ['plan','ai','steps','sub','sound','about','edit','family','trainer','music'];
  var GYMONLY_HIDE = ['home','plan','ai','steps','library','foods','yoga','senior','fight','health','family','edit','logout'];
  /* screens that belong to the personal app (Individual and Family plans) */
  var PERSONAL = ['s-home','s-intro','s-form','s-review','s-result','s-library','s-foods','s-yoga','s-senior','s-fight','s-pro','s-ai','s-family','s-health'];
  function kMenuSync(){
    var on = licensed(), lp = licPlan();
    $('m-fam').hidden = !(on && lp==='fam');
    $('m-gym').hidden = on && lp!=='gym';
    $('m-hlt').hidden = !(on && lp!=='gym' && healthOn());
    var gymPlan = on && lp==='gym';
    document.body.classList.toggle('gymplan',gymPlan);
    if(typeof renderWelcome==='function') try{ renderWelcome(); }catch(e){}
    var bs = $('b-start1'); if(bs) bs.textContent = (!gymPlan && S) ? 'Open my home' : 'Get Started';
    Array.prototype.forEach.call(document.querySelectorAll('#mlist button[data-go]'),function(b){
      var g = b.getAttribute('data-go');
      if(KLOCK.indexOf(g)>=0) b.classList.toggle('lockhide',!on);
      /* Gym plan: only the Gym Manager and account items. Individual and Family: no Gym Manager at all. */
      b.classList.toggle('planhide', gymPlan ? GYMONLY_HIDE.indexOf(g)>=0 : (on && g==='gym'));
      if(g==='library'||g==='foods'||g==='gym'){
        var t = b.querySelector('.mprev'); if(!t){ t = document.createElement('i'); t.className = 'mprev'; t.textContent = 'Preview'; var bb = b.querySelector('b'); if(bb) bb.appendChild(t); }
        t.hidden = on;
      }
    });
  }
  function kPrevCard(t1,t2){ return '<div class="kprev"><span class="kprev-l"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>Preview</span><b>'+t1+'</b><p>'+t2+'</p><button type="button" class="btn" data-unlock>See plans</button></div>'; }
  function kGymPreview(){
    var lic = licensed();
    var P = function(n){ return 'assets/gym-promo-'+n+'-800.webp'; }, PS = function(n){ return 'assets/gym-promo-'+n+'-800.webp 800w, assets/gym-promo-'+n+'.webp 1258w'; };
    var slides = [[1,'Front desk','Members check in, fees get collected, all from one screen.'],[4,'Self check-in','Members scan the QR at the door. No register, no queue.'],[5,'Reports','Income, renewals and busy hours, every day.'],[2,'Bills on WhatsApp','PDF bills and fee reminders go out in one tap.'],[3,'Trainers and PT','Trainer attendance, salaries and personal training packages.']];
    var ic = function(d){ return '<svg viewBox="0 0 24 24" aria-hidden="true">'+d+'</svg>'; };
    var feats = [
      [ic('<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0M16 5.5a3 3 0 0 1 0 5.6M17.5 13.5a5 5 0 0 1 3 4.5"/>'),'Members and fees','Plans, renewals, part payments and fee reminders'],
      [ic('<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><path d="M14 14h2v2h-2zM18 18h2v2h-2zM14 18h2M18 14h2"/>'),'Check-in kiosk','QR self check-in and daily attendance'],
      [ic('<path d="M6 21V5a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v16l-3-2-3 2-3-2z"/><path d="M9 9h6M9 13h4"/>'),'Bills','PDF bills and WhatsApp messages'],
      [ic('<path d="M7 11V7a5 5 0 0 1 10 0v4"/><rect x="4" y="11" width="16" height="10" rx="2"/>'),'Staff and salaries','Trainer and staff attendance, salary slips'],
      [ic('<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M4 9h16M9 3v4M15 3v4"/>'),'Classes and PT','Class schedule and personal training packages'],
      [ic('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),'Reports','Income, renewals and busy hours']
    ];
    $('gymroot').innerHTML = '<div class="kg2">'+
      '<header class="kg2-hero"><img src="'+P(1)+'" srcset="'+PS(1)+'" sizes="100vw" alt="KDN trainer at the gym front desk with the Gym Manager on his phone">'+
        '<div class="kg2-hc"><span class="kg2-tag">KDN Gym Manager</span><h2>Your gym,<br>in your pocket.</h2><p>Members, fees, attendance and reports in one simple app.</p>'+
        '<button type="button" class="btn kg2-btn" data-unlock>'+(lic ? 'Switch to the Gym plan' : 'Get started')+'</button>'+
        '<a class="kg2-ind" href="/?fit=1"><span aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="6" r="3"/><path d="M6 21v-5a6 6 0 0 1 12 0v5"/></svg></span><span>Just for yourself? <b>See KDN Fitness</b></span><i aria-hidden="true">→</i></a></div></header>'+
      '<ul class="kg2-pts">'+feats.slice(0,4).map(function(f){ return '<li><i>'+f[0]+'</i><span><b>'+f[1]+'</b>'+f[2]+'</span></li>'; }).join('')+'</ul>'+
      '<section class="kg2-sec"><h3>See it at work</h3><div class="kg2-rail" role="list">'+slides.slice(1,5).map(function(x){ return '<figure role="listitem"><img src="'+P(x[0])+'" srcset="'+PS(x[0])+'" sizes="(min-width:700px) 420px, 82vw" alt="'+x[1]+' with KDN Gym Manager" loading="lazy"><figcaption><b>'+x[1]+'</b><span>'+x[2]+'</span></figcaption></figure>'; }).join('')+'</div></section>'+
      '<p class="kg2-foot">'+(lic ? 'Your plan now is '+PLANNAME[licPlan()]+'. The Gym Manager comes only with the Gym plan.' : 'Up to 600 members. The Gym plan unlocks the manager for your own gym.')+'</p>'+
    '</div>';
  }
  document.addEventListener('click',function(ev){ var b = ev.target.closest('[data-unlock]'); if(b){ ev.preventDefault(); if(typeof setPlan==='function' && curScreen==='s-gym'){ payWant = 'gym'; setPlan(licensed() && licPlan()==='gym' && gymTier()==='basic' ? 'gymp' : 'gym'); } show('s-pay'); } });
  /* ---------- Landing: KDN gym reel plays only while it is on screen ---------- */
  (function(){
    var v = $('lpgym'); if(!v || !('IntersectionObserver' in window)) return;
    if(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ var p = v.play(); if(p && p.catch) p.catch(function(){}); } else v.pause(); }); },{threshold:.35}).observe(v);
  })();
  /* ---------- Landing hero: the athletes walk in once, then hold their pose ---------- */
  (function(){
    var v = $('lpwalk'); if(!v) return; var end = v.parentNode.querySelector('.lp-walk-end');
    var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function showEnd(){ end.hidden = false; v.hidden = true; }
    function play(){ if(still){ showEnd(); return; } end.hidden = true; v.hidden = false; try{ v.currentTime = 0; }catch(e){} var p = v.play(); if(p && p.catch) p.catch(showEnd); }
    v.addEventListener('error',showEnd,true);
    /* The video (0.6 MB) loads only when the landing page is on screen, after the rest of the page. */
    var started = false;
    function start(){ if(started || $('s-landing').hidden) return; started = true; if(still) showEnd(); else play(); }
    if(document.readyState==='complete') setTimeout(start,0); else window.addEventListener('load',function(){ setTimeout(start,0); });
    window.kdnWalkReplay = function(){ if($('s-landing').hidden) return; if(!started){ if(document.readyState==='complete') start(); } else if(v.ended) play(); };
  })();
  /* ---------- Start ---------- */
  (function(){
    var saved = lsGet();
    if(saved){ try{ saved = normalize(saved); if(FV.time(saved)){ saved.tmode = 'safe'; refreshTime(saved); } if(KEYS.every(function(k){return FV[k](saved)===''})){ S = saved; userKg = S.weight; if(!S.startWeight) S.startWeight = S.weight; if(!S.wlog[S.startDate]) S.wlog[S.startDate] = S.startWeight; lsSet(S); } }catch(e){ S = null; } }
    syncAuth();
    renderWelcome();
    renderLibrary();
    renderFoods();
    heroKick();
    if(APPK==='gym'){ var lsb = document.querySelector('.lgsub'); if(lsb) lsb.innerHTML = 'Gym<br>Manager'; document.title = 'KDN Gym Manager'; try{ setPlan('gym'); }catch(e){} show('s-gym'); }
    else { if(APPK==='fit' && !FITALL){ try{ if(planKey(payPlan)==='gym') setPlan('ind'); }catch(e){} } /* "See KDN Fitness" (?fit=1) opens the fitness app even when this browser has the Gym plan; it stays that way until the Gym Manager is opened again */
      var fitView = false; try{ if(/[?&]fit=1/.test(location.search)){ sessionStorage.setItem('kdn.fitview','1'); history.replaceState(null,'',location.pathname+location.hash); } if(/[?&](plan=gym|go=gym)/.test(location.search)) sessionStorage.removeItem('kdn.fitview'); fitView = sessionStorage.getItem('kdn.fitview')==='1'; }catch(e){}
      if(!fitView && (APPK!=='fit' || FITALL) && typeof planOn==='function' && planOn('gym') && !/[?&](gp|go|join)=/.test(location.search) && !location.hash){ show('s-gym'); } else if(S) openHome(); }
    document.body.classList.toggle('onland', !$('s-landing').hidden);
  })();

