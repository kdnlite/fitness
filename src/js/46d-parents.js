  /* ==== SHARE WITH YOUR PARENTS ====
     A Professional or Family plan owner gets one parents' code in "For your family".
     The code opens For your family (gentle exercises, yoga and the care guide) on up to 2 of the parents' phones
     for as long as the owner's plan runs. Parents enter it from the first-open screen, from For your family, or by a link ?pc=CODE. */
  var PARKEY = 'kdn.par.v1', DEVKEY = 'kdn.dev.v1';
  var PARAPI = (window.Capacitor || !/^https?:$/.test(location.protocol) ? 'https://kdnfitness.com' : '') + '/api/public/family';
  var PAROK = ['s-senior','s-music','s-about','s-pay'];
  PLANNAME.par = 'Parents';
  function parGet(){ try{ return JSON.parse(localStorage.getItem(PARKEY)||'null'); }catch(e){ return null; } }
  function parSet(o){ try{ if(o) localStorage.setItem(PARKEY,JSON.stringify(o)); else localStorage.removeItem(PARKEY); }catch(e){} }
  function devId(){ var d = ''; try{ d = localStorage.getItem(DEVKEY)||''; }catch(e){} if(!d){ d = Array.from(crypto.getRandomValues(new Uint8Array(12)),function(x){ return ('0'+x.toString(16)).slice(-2); }).join(''); try{ localStorage.setItem(DEVKEY,d); }catch(e){} } return d; }
  function parLic(){ var p = parGet(); if(p && p.until > Date.now()) return {plan:'par', start:p.at||Date.now(), end:p.until, virt:true}; return null; }
  function isPar(){ var l = lic(); return !!(l && l.plan==='par'); }
  var _memLic0 = memLic; memLic = function(){ return _memLic0() || parLic(); };
  var _snOk0 = snOk; snOk = function(){ return _snOk0() || isPar(); };
  var _show0 = show; show = function(id){
    if(isPar() && PAROK.indexOf(id)<0){ if(typeof snRender==='function') snRender(); id = 's-senior'; }
    return _show0.apply(this,[id].concat([].slice.call(arguments,1)));
  };
  function parApi(b){ return fetch(PARAPI,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(b)}).then(function(r){ return r.json(); }); }
  function parOpen(){ if(typeof snRender==='function') snRender(); show('s-senior'); window.scrollTo(0,0); }
  function parJoin(code,msgEl,done){
    parApi({action:'join',code:code,dev:devId(),label:/iphone|ipad/i.test(navigator.userAgent)?'iPhone':/android/i.test(navigator.userAgent)?'Android phone':'Computer'}).then(function(r){
      if(!r || !r.ok){ if(msgEl){ msgEl.hidden = false; msgEl.textContent = (r && r.reason) || 'Could not check the code. Try again.'; } return; }
      parSet({code:r.code,until:r.until,by:r.by||'',at:Date.now(),chk:Date.now()});
      if(typeof kWasOn!=='undefined') kWasOn = null; if(typeof tickLic==='function') tickLic();
      toast(r.by ? r.by+' shared KDN with you. Welcome!' : 'Welcome to KDN For your family!');
      if(done) done(); parOpen();
    }).catch(function(){ if(msgEl){ msgEl.hidden = false; msgEl.textContent = 'No internet. Connect and try again.'; } });
  }
  /* parents: enter the code */
  function parAsk(pre){
    var m = document.createElement('div'); m.className = 'modal'; m.setAttribute('role','dialog'); m.setAttribute('aria-modal','true');
    m.innerHTML = '<div class="mbox parask"><img class="par-img" src="assets/img/family-portrait-1-768.webp" alt=""><h3>Your child shared KDN with you</h3><p>Enter the parents’ code they sent you. It opens gentle exercises, yoga and care tips for knee, back, neck and shoulder pain.</p>'
      +'<label for="par-c">Parents’ code</label><input id="par-c" type="text" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="PAR-AB12CD" maxlength="10" value="'+esc(pre||'')+'">'
      +'<p class="ac-msg bad" id="par-m" hidden></p><div class="nav"><button class="btn ghost" type="button" data-pa="no">Cancel</button><button class="btn" type="button" data-pa="ok">Open</button></div></div>';
    document.body.appendChild(m);
    var shut = function(){ m.remove(); };
    m.addEventListener('click',function(e){
      var b = e.target.closest('[data-pa]'); if(!b){ if(e.target===m) shut(); return; }
      if(b.getAttribute('data-pa')==='no'){ shut(); return; }
      var c = $('par-c').value.trim().toUpperCase().replace(/\s+/g,''); if(/^[A-Z0-9]{6}$/.test(c)) c = 'PAR-'+c;
      if(!/^PAR-[A-Z0-9]{6}$/.test(c)){ var e2 = $('par-m'); e2.hidden = false; e2.textContent = 'The code looks like PAR-AB12CD.'; return; }
      b.disabled = true; b.textContent = 'Checking…';
      parJoin(c,$('par-m'),shut);
      setTimeout(function(){ b.disabled = false; b.textContent = 'Open'; },2500);
    });
    setTimeout(function(){ try{ $('par-c').focus(); }catch(e){} },60);
  }
  /* owner: the share card in For your family */
  var PSH = {code:'',devs:[],err:'',busy:false};
  function parAcct(){ var l = lic(); var a = (typeof acGet==='function' && acGet()) || null; return a && a.kdn ? a : null; }
  function snShareRender(){
    var el = $('snshare'); if(!el) return;
    var ph = $('par-have'), pl0 = typeof licPlan==='function' ? licPlan() : '';
    if(ph) ph.hidden = isPar() || (typeof licensed==='function' && licensed() && (pl0==='pro' || pl0==='fam'));
    if(isPar()){ var p = parGet(); el.innerHTML = '<div class="parbar"><span aria-hidden="true">💚</span><div><b>'+(p && p.by ? esc(p.by)+' shared this with you' : 'Shared with you by your family')+'</b><small>Tap any exercise to see how to do it.</small></div></div>'; return; }
    var pl = typeof licPlan==='function' ? licPlan() : '', ok = typeof licensed==='function' && licensed() && (pl==='pro' || pl==='fam');
    var h = '<div class="parshare"><div class="ps-top"><img src="assets/img/family-portrait-1-768.webp" alt=""><div><small>'+(ok?'Included in your plan':'Professional and Family plans')+'</small><b>Share with your parents</b><p>Give mom and dad their own KDN on their phones: gentle exercises, yoga and care tips. One code, up to 2 phones, free with your plan.</p></div></div>';
    if(!ok) h += '<button type="button" class="btn wide" data-snup>See plans</button>';
    else if(!parAcct()) h += '<p class="ps-msg">To share, log in with the email and KDN ID from your KDN welcome email.</p><button type="button" class="btn wide" data-ps="login">Log in</button>';
    else if(!PSH.code) h += '<button type="button" class="btn wide" data-ps="get"'+(PSH.busy?' disabled':'')+'>'+(PSH.busy?'Getting your code…':'Get the parents’ code')+'</button>'+(PSH.err?'<p class="ps-msg bad">'+esc(PSH.err)+'</p>':'');
    else {
      var live = PSH.devs.length;
      h += '<div class="ps-code"><small>Parents’ code</small><b>'+esc(PSH.code)+'</b><span>'+live+' of 2 phones used</span></div>'
        +'<div class="ps-btns"><button type="button" class="btn wa" data-ps="wa">Send on WhatsApp</button><button type="button" class="btn ghost" data-ps="copy">Copy</button></div>'
        +(live ? '<ul class="ps-devs">'+PSH.devs.map(function(d){ return '<li><span>📱 '+esc(d.label||'Phone')+'</span><button type="button" class="linkbtn" data-ps="rm" data-dev="'+esc(d.id)+'">Remove</button></li>'; }).join('')+'</ul>' : '')
        +'<p class="ps-msg">Your parents open KDN, choose “My child shared KDN with me” and type this code. It works as long as your plan is active.</p>';
    }
    el.innerHTML = h + '</div>';
  }
  function parLink(){ return 'https://kdnfitness.com/?pc='+encodeURIComponent(PSH.code); }
  function psLoad(act,dev){
    var a = parAcct(); if(!a) return;
    PSH.busy = true; PSH.err = ''; snShareRender();
    parApi({action:act||'code',email:a.email||'',kdn:a.kdn,dev:dev||''}).then(function(r){
      PSH.busy = false;
      if(!r || !r.ok){ PSH.err = (r && r.reason) || 'Could not get the code. Try again.'; }
      else { PSH.code = r.code; PSH.devs = r.devices || []; }
      snShareRender();
    }).catch(function(){ PSH.busy = false; PSH.err = 'No internet. Connect and try again.'; snShareRender(); });
  }
  document.addEventListener('click',function(e){
    var b = e.target.closest && e.target.closest('[data-ps]'); if(!b) return;
    var a = b.getAttribute('data-ps');
    if(a==='get') psLoad('code');
    else if(a==='rm'){ if(confirmDel(b)) psLoad('remove',b.getAttribute('data-dev')); }
    else if(a==='login'){ show('s-pay'); setTimeout(function(){ var f = $('ac-form'); if(f){ f.scrollIntoView({behavior:'smooth',block:'center'}); try{ $('ac-em').focus(); }catch(x){} } },300); }
    else if(a==='copy'){ try{ navigator.clipboard.writeText(PSH.code); toast('Code copied.'); }catch(x){ toast(PSH.code); } }
    else if(a==='wa'){
      var nm = (typeof S!=='undefined' && S && S.name) ? String(S.name).split(' ')[0] : '';
      var t = 'Namaste! 🙏 I got KDN Fitness for you too: gentle exercises, yoga and tips for knee, back and neck pain, made for parents.\n\n1. Open this link: '+parLink()+'\n2. Or install the KDN Fitness app, tap “My child shared KDN with me” and enter this code: '+PSH.code+'\n\n'+(nm?'– '+nm:'');
      window.open('https://wa.me/?text='+encodeURIComponent(t),'_blank');
    }
  });
  function confirmDel(b){ if(b.getAttribute('data-sure')){ return true; } b.setAttribute('data-sure','1'); b.textContent = 'Tap again to remove'; setTimeout(function(){ if(b.isConnected){ b.removeAttribute('data-sure'); b.textContent = 'Remove'; } },3000); return false; }
  var _kLogout1 = kLogout; kLogout = function(x){ parSet(null); return _kLogout1(x); };
  /* the parent's phone checks the code once a day (plan renewed, ended, or this phone removed) */
  setTimeout(function(){
    var q = new URLSearchParams(location.search), pc = q.get('pc');
    if(pc){ try{ history.replaceState(null,'',location.pathname+location.hash); }catch(e){} if(!isPar()) parAsk(pc.toUpperCase()); else parOpen(); return; }
    var p = parGet(); if(!p) return;
    if(isPar() && !(typeof S!=='undefined' && S)) parOpen();
    if(p.chk && Date.now()-p.chk < 12*3600000) return;
    parApi({action:'join',code:p.code,dev:devId()}).then(function(r){
      if(r && r.ok){ p.until = r.until; p.by = r.by||p.by; p.chk = Date.now(); parSet(p); }
      else if(r && r.reason){ parSet(null); toast(r.reason); if(typeof tickLic==='function') tickLic(); }
    }).catch(function(){});
  },1200);
  /* For your family: a link for parents who got a code */
  (function(){ var h = document.querySelector('#s-senior .snhero'); if(!h || $('par-have')) return; var a = document.createElement('button'); a.type = 'button'; a.id = 'par-have'; a.className = 'par-have'; a.textContent = 'Got a parents’ code? Enter it here'; a.addEventListener('click',function(){ parAsk(); }); h.parentNode.insertBefore(a,h.nextSibling); })();
  /* ==== SHARE WITH YOUR PARENTS END ==== */
