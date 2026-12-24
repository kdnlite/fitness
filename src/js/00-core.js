
(function(){
  var $ = function(id){return document.getElementById(id)};
  var NATIVE = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  /* Medicines and medical records are on the website only. Google Play treats them as "Medical" apps,
     which need an organization developer account, so the Android app keeps just the period tracker. */
  var HMED = !NATIVE;
  /* Android app: music, videos and the full-size photos are not packed in the app (the Play Store size limit);
     they play and load from kdnfitness.com. The normal photos stay inside, so plans still show offline. */
  var KREM = (NATIVE && !window.KDN_IOS) || (/[?&]pvrem=1/.test(location.search) && /\.pages\.dev$/.test(location.hostname)) ? 'https://kdnfitness.com/' : '';   /* ?pvrem=1 on the test copy acts like the app */
  if(KREM) Array.prototype.forEach.call(document.querySelectorAll('video source[src], video[src]'),function(el){ var s = el.getAttribute('src'); if(s && /\.mp4(\?|$)/.test(s)) el.setAttribute('src', kRem(s)); });
  function kRem(p){ p = String(p||''); return KREM && p && !/^[a-z]+:/i.test(p) ? KREM+p.replace(/^\.?\//,'') : p; }
  var screens = ['s-landing','s-music','s-mygym','s-pay','s-ai','s-family','s-gym','s-trainer','s-itrain','s-share','s-home','s-intro','s-form','s-review','s-result','s-library','s-foods','s-yoga','s-senior','s-fight','s-pro','s-about','s-health'];
  var curScreen = 's-landing';
  var planDone = false;
  var OPENSCR = ['s-landing','s-pay','s-about','s-trainer','s-itrain','s-share','s-mygym'];
  var KPREV = ['s-library','s-foods','s-yoga','s-senior','s-fight','s-pro','s-gym'];
  /* screens a gym member (approved by their gym, no paid plan) cannot open: they ask to upgrade */
  var MEMLOCK = ['s-yoga','s-senior','s-fight','s-ai','s-family','s-health','s-trainer'];
  /* Which Android app this is: 'gym' = KDN Gym Manager, 'fit' = KDN Fitness Tracker, '' = the website (both) */
  var APPK = window.KDN_APP || (function(){ try{ var q = new URLSearchParams(location.search).get('app'); if(/^(gym|fit|desk)$/.test(q||'')) sessionStorage.setItem('kdn.app',q); return sessionStorage.getItem('kdn.app')||''; }catch(e){ return ''; } })();
  if(APPK==='desk') APPK = '';   /* KDN Fitness for Windows shows the full website */
  /* Android KDN Fitness now carries the Gym Manager too (one app: for yourself, gym owner, gym member).
     The iPhone app stays fitness only. The separate KDN Gym Manager app (APPK 'gym') is unchanged. */
  var FITALL = APPK==='fit' && !window.KDN_IOS;
  /* Windows app (Tauri): links that leave KDN (WhatsApp, maps, other sites) open in the normal browser */
  (function(){
    var T = window.__TAURI__; if(!T) return;
    var open = function(u){ try{ T.opener.openUrl(u); return true; }catch(e){ return false; } };
    var away = function(u){ try{ var x = new URL(u, location.href); return x.protocol!=='blob:' && x.protocol!=='data:' && x.host!==location.host; }catch(e){ return false; } };
    var wo = window.open; window.open = function(u){ if(u && away(u) && open(new URL(u,location.href).href)) return null; return wo.apply(window,arguments); };
    document.addEventListener('click',function(e){ var a = e.target.closest && e.target.closest('a[href]'); if(!a || a.hasAttribute('download')) return; if(away(a.href) || a.target==='_blank' && away(a.href)){ if(open(a.href)) e.preventDefault(); } },true);
  })();
  if(APPK) document.documentElement.classList.add('app-'+(FITALL ? 'fitall' : APPK));
  function show(id){
    if(id==='s-gym'){ try{ sessionStorage.removeItem('kdn.fitview'); }catch(e){} }   /* opening the Gym Manager again ends the "See KDN Fitness" view */
    if(APPK==='gym' && (id==='s-landing' || (typeof PERSONAL!=='undefined' && PERSONAL && PERSONAL.indexOf(id)>=0))) id = 's-gym';
    if(APPK==='fit' && !FITALL && id==='s-gym'){ if(S && typeof openHome==='function'){ openHome(); return; } id = 's-landing'; }
    if(typeof isMem==='function' && isMem() && MEMLOCK.indexOf(id)>=0){ if(typeof kMemLock==='function') kMemLock(id); return; }
    if(typeof isFree==='function' && isFree() && FREELOCK.indexOf(id)>=0){ freeLock(id); return; }
    /* someone joining with a gym or trainer code answers the plan questions before they have any plan */
    var mgFlowOk = typeof MG!=='undefined' && MG && MG.flow && (id==='s-form' || id==='s-review');
    if(!mgFlowOk && OPENSCR.indexOf(id)<0 && KPREV.indexOf(id)<0 && typeof licensed==='function' && !licensed()){ id = 's-pay'; payGateNote(); }
    if(typeof licensed==='function' && licensed()){
      /* Gym plan opens only the Gym Manager. Individual and Family plans never see the Gym Manager. */
      if(licPlan()==='gym' && PERSONAL.indexOf(id)>=0) id = 's-gym';
      else if(licPlan()!=='gym' && id==='s-gym' && APPK!=='gym'){ if(S && typeof openHome==='function'){ openHome(); return; } id = 's-intro'; }
      if(id==='s-family' && licPlan()!=='fam'){ payNoteTxt = 'The family tracker comes with the Family plan. Your plan now is '+PLANNAME[licPlan()]+'.'; id = 's-pay'; }
      else if(id==='s-health' && licPlan()==='gym'){ payNoteTxt = 'My health (medicines, records and period tracker) comes with the Individual and Family plans.'; id = 's-pay'; }
    }
    var prevScreen = curScreen;
    if(id!=='s-pay' && typeof payWant!=='undefined' && prevScreen==='s-pay') payWant = '';
    if(id==='s-pay' && prevScreen!=='s-pay' && typeof payFrom!=='undefined') payFrom = prevScreen;
    curScreen = id;
    document.body.classList.toggle('onland', id==='s-landing');
    var gymOn = id==='s-gym' && typeof licensed==='function' && licensed() && licPlan()==='gym';
    document.body.classList.toggle('gymmode',gymOn||id==='s-trainer');
    if(!gymOn && typeof gymLeave==='function') gymLeave();
    screens.forEach(function(s){$(s).hidden = (s !== id)});
    window.scrollTo(0,0);
    var h = $(id).querySelector('h1,h2');
    if(h){h.setAttribute('tabindex','-1');h.focus({preventScroll:true})}
    syncNav();
    if(id==='s-landing'){ heroKick(); if(window.kdnWalkReplay) setTimeout(window.kdnWalkReplay,50); }
    if(id==='s-pay'){ payShow(); if(typeof kPayNote==='function') kPayNote(); }
    if(id==='s-family') renderFamily();
    if(id==='s-gym'){ if(gymOn) gymEnter(); else kGymPreview(); }
    if(id==='s-health' && typeof hOpen==='function') hOpen();
    if(id!==prevScreen && typeof kdnScreenIn==='function') kdnScreenIn(id);
    if(id==='s-trainer') trOpen();
    if(id==='s-itrain') itOpen();
  }
  function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function fmt(n){return n.toLocaleString('en-IN')}

