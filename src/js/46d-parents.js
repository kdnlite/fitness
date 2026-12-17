  /* ==== FAMILY SHARING: FOR MOM AND DAD ====
     A Professional or Family plan owner activates family sharing in "For your family" and gets two codes,
     one For Mom and one For Dad (one phone each). On the parent's phone, "Join as a family member" + the code opens
     a simple KDN made for them: gentle yoga first, then easy exercises and care tips, with the model of their own gender.
     It works as long as the owner's plan is active. A link ?fc=CODE opens the join box. */
  var PARKEY = 'kdn.par.v1', DEVKEY = 'kdn.dev.v1';
  var PARAPI = (window.Capacitor || !/^https?:$/.test(location.protocol) ? 'https://kdnfitness.com' : '') + '/api/public/family';
  var PAROK = ['s-senior','s-music','s-about','s-pay'];
  PLANNAME.par = 'Family member';
  function parGet(){ try{ return JSON.parse(localStorage.getItem(PARKEY)||'null'); }catch(e){ return null; } }
  function parSet(o){ try{ if(o) localStorage.setItem(PARKEY,JSON.stringify(o)); else localStorage.removeItem(PARKEY); }catch(e){} parMode(); }
  function devId(){ var d = ''; try{ d = localStorage.getItem(DEVKEY)||''; }catch(e){} if(!d){ d = Array.from(crypto.getRandomValues(new Uint8Array(12)),function(x){ return ('0'+x.toString(16)).slice(-2); }).join(''); try{ localStorage.setItem(DEVKEY,d); }catch(e){} } return d; }
  function parLic(){ var p = parGet(); if(p && p.until > Date.now()) return {plan:'par', start:p.at||Date.now(), end:p.until, virt:true}; return null; }
  function isPar(){ var l = lic(); return !!(l && l.plan==='par'); }
  var _memLic0 = memLic; memLic = function(){ return _memLic0() || parLic(); };
  var _snOk0 = snOk; snOk = function(){ return _snOk0() || isPar(); };
  /* the parent's app: simple, their own model, yoga first */
  function parMode(){
    var on = isPar(), p = parGet();
    document.documentElement.classList.toggle('parmode',on);
    if(on && p && p.slot!=='sib'){ SN.g = p.slot==='mom' ? 'f' : 'm'; }
    var hi = $('par-hello');
    if(on && p){
      if(!hi){ hi = document.createElement('div'); hi.id = 'par-hello'; hi.className = 'par-hello'; var h = document.querySelector('#s-senior .snhero'); if(h) h.parentNode.insertBefore(hi,h); }
      hi.innerHTML = '<span class="ph-n">'+(p.slot==='sib'?'👋':'🙏')+'</span><div><b>'+(p.slot==='sib'?'Hello':'Namaste')+(p.slot==='mom'?', Mummy':p.slot==='dad'?', Papa':'')+'!</b><small>'+(p.by?esc(p.by)+' has gifted you KDN. ':'')+'Start with today’s gentle yoga.</small></div>';
    } else if(hi) hi.remove();
  }
  function parApi(b){ return fetch(PARAPI,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(b)}).then(function(r){ return r.json(); }); }
  /* after joining: the same questions as everyone, then their own plan (or their home if already done) */
  function parStart(){ parMode(); if(typeof S!=='undefined' && S){ if(typeof openHome==='function') openHome(); else show('s-home'); } else if(typeof afterPay==='function') afterPay(); else show('s-landing'); window.scrollTo(0,0); }
  function parOpen(){ SN.grp = 'yoga'; parMode(); if(typeof snRender==='function') snRender(); show('s-senior'); window.scrollTo(0,0); }
  function parJoin(code,msgEl,done){
    parApi({action:'join',code:code,dev:devId(),label:/iphone|ipad/i.test(navigator.userAgent)?'iPhone':/android/i.test(navigator.userAgent)?'Android phone':'Computer'}).then(function(r){
      if(!r || !r.ok){ if(msgEl){ msgEl.hidden = false; msgEl.textContent = (r && r.reason) || 'Could not check the code. Try again.'; } return; }
      parSet({code:r.code,slot:r.slot,until:r.until,by:r.by||'',at:Date.now(),chk:Date.now()});
      if(typeof kWasOn!=='undefined') kWasOn = null; if(typeof tickLic==='function') tickLic();
      toast(r.by ? r.by+' shared KDN with you. Welcome!' : 'Welcome to KDN!');
      if(done) done(); parStart();
    }).catch(function(){ if(msgEl){ msgEl.hidden = false; msgEl.textContent = 'No internet. Connect and try again.'; } });
  }
  /* parent: "Join as a family member" */
  function parAsk(pre){
    var m = document.createElement('div'); m.className = 'modal'; m.setAttribute('role','dialog'); m.setAttribute('aria-modal','true');
    m.innerHTML = '<div class="mbox parask"><img class="par-img" src="assets/img/family-portrait-1-768.webp" alt=""><h3>Join as a family member</h3><p>Enter the family code your son or daughter sent you. It opens gentle yoga, easy exercises and care tips made for you.</p>'
      +'<label for="par-c">Family code</label><input id="par-c" type="text" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="FAM-AB12CD" maxlength="10" value="'+esc(pre||'')+'">'
      +'<p class="ac-msg bad" id="par-m" hidden></p><div class="nav"><button class="btn ghost" type="button" data-pa="no">Cancel</button><button class="btn" type="button" data-pa="ok">Join</button></div></div>';
    document.body.appendChild(m);
    var shut = function(){ m.remove(); };
    m.addEventListener('click',function(e){
      var b = e.target.closest('[data-pa]'); if(!b){ if(e.target===m) shut(); return; }
      if(b.getAttribute('data-pa')==='no'){ shut(); return; }
      var c = $('par-c').value.trim().toUpperCase().replace(/\s+/g,''); if(/^[A-Z0-9]{6}$/.test(c)) c = 'FAM-'+c;
      if(!/^FAM-[A-Z0-9]{6}$/.test(c)){ var e2 = $('par-m'); e2.hidden = false; e2.textContent = 'The code looks like FAM-AB12CD.'; return; }
      b.disabled = true; b.textContent = 'Checking…';
      parJoin(c,$('par-m'),shut);
      setTimeout(function(){ b.disabled = false; b.textContent = 'Join'; },2500);
    });
    setTimeout(function(){ try{ $('par-c').focus(); }catch(e){} },60);
  }
  /* owner: activate and share */
  var PSH = {codes:null,err:'',busy:false,asked:false};
  function parAcct(){ var a = (typeof acGet==='function' && acGet()) || null; return a && a.kdn ? a : null; }
  /* who is sharing: the KDN account if logged in, otherwise this phone's plan */
  function parOwner(){
    var a = parAcct(); if(a) return {email:a.email||'',kdn:a.kdn};
    var o = ''; try{ o = localStorage.getItem('kdn.own.v1')||''; }catch(e){}
    if(!o){ o = Array.from(crypto.getRandomValues(new Uint8Array(12)),function(x){ return ('0'+x.toString(16)).slice(-2); }).join(''); try{ localStorage.setItem('kdn.own.v1',o); }catch(e){} }
    var l = lic() || {};
    return {own:o, plan:typeof licPlan==='function' ? licPlan() : '', until:l.end||0, name:(typeof S!=='undefined' && S && S.name) ? S.name : ''};
  }
  function parCanShare(){ var pl = typeof licPlan==='function' ? licPlan() : ''; return typeof licensed==='function' && licensed() && !isPar() && (pl==='pro' || pl==='fam'); }
  var WHO = {mom:{n:'For your Mom',i:'👩',pic:'assets/senior/armraise-f-end.webp'},dad:{n:'For your Dad',i:'👨',pic:'assets/senior/armraise-m-end.webp'},sib:{n:'For your Sibling',i:'🧑',pic:'assets/img/family-portrait-1-768.webp'}};
  function snShareRender(){
    var el = $('snshare'); if(!el) return; parMode();
    var ph = $('par-have'); if(ph) ph.hidden = isPar() || parCanShare();
    if(isPar()){ el.innerHTML = ''; return; }
    var ok = parCanShare(), act = PSH.codes && Object.keys(PSH.codes).length;
    if(ok && !PSH.asked){ PSH.asked = true; psLoad('codes',{}); }
    var h = '<div class="parshare"><div class="ps-top"><img src="assets/img/family-portrait-1-768.webp" alt=""><div><small>'+(ok?'Included in your plan':'Professional and Family plans')+'</small><b>Share with your family</b><p>Give Mom, Dad and your sibling their own KDN on their phones: their own plan, gentle yoga, easy exercises and care tips. Free with your plan.</p></div></div>';
    if(!ok) h += '<button type="button" class="btn wide" data-snup>See plans</button>';
    else if(!act) h += '<button type="button" class="btn wide ps-act" data-ps="make"'+(PSH.busy?' disabled':'')+'>'+(PSH.busy?'<span class="ps-spin" aria-hidden="true"></span> Making your family codes…':'✨ Activate family sharing')+'</button>'+(PSH.err?'<p class="ps-msg bad">'+esc(PSH.err)+'</p>':'');
    else {
      h += '<div class="ps-two">'+['mom','dad','sib'].map(function(s){ var c = PSH.codes[s] || {}, w = WHO[s];
        return '<div class="ps-card"><div class="ps-ch"><img src="'+w.pic+'" alt=""><span class="ps-cs"></span><b>'+w.i+' '+w.n+'</b></div>'
          +'<div class="ps-cb"><small>Family code</small><strong>'+esc(c.code||'…')+'</strong><span class="ps-st'+(c.used?' on':'')+'">'+(c.used?'✓ Joined on '+esc(c.label||'a phone'):'Not joined yet')+'</span>'
          +'<button type="button" class="btn wa" data-ps="wa" data-slot="'+s+'">Send on WhatsApp</button>'
          +'<div class="ps-row"><button type="button" class="linkbtn" data-ps="copy" data-slot="'+s+'">Copy code</button><button type="button" class="linkbtn" data-ps="renew" data-slot="'+s+'">New code</button></div></div></div>'; }).join('')+'</div>'
        +(PSH.err?'<p class="ps-msg bad">'+esc(PSH.err)+'</p>':'')
        +'<p class="ps-msg">Each code works on one phone. They open KDN (the app or kdnfitness.com), go to See plans › Family, tap Join and type their code. New code stops the old one, for example if they change phones.</p>';
    }
    el.innerHTML = h + '</div>';
  }
  function psLoad(act,x){
    var a = parOwner(), t0 = Date.now(), slow = act!=='codes' || (x && x.make);
    PSH.busy = true; PSH.err = ''; if(slow) snShareRender();
    parApi(Object.assign({action:act},a,x||{})).then(function(r){
      return new Promise(function(res){ setTimeout(function(){ res(r); }, slow ? Math.max(0,2500-(Date.now()-t0)) : 0); });
    }).then(function(r){
      PSH.busy = false;
      if(!r || !r.ok){ PSH.err = (r && r.reason) || 'Could not load the codes. Try again.'; }
      else PSH.codes = r.codes || {};
      snShareRender();
    }).catch(function(){ PSH.busy = false; PSH.err = 'No internet. Connect and try again.'; snShareRender(); });
  }
  function psLink(code){ return 'https://kdnfitness.com/?fc='+encodeURIComponent(code); }
  document.addEventListener('click',function(e){
    var b = e.target.closest && e.target.closest('[data-ps]'); if(!b) return;
    var a = b.getAttribute('data-ps'), s = b.getAttribute('data-slot'), c = s && PSH.codes && PSH.codes[s];
    if(a==='make') psLoad('codes',{make:true});
    else if(a==='login'){ show('s-pay'); setTimeout(function(){ var f = $('ac-form'); if(f){ f.scrollIntoView({behavior:'smooth',block:'center'}); try{ $('ac-em').focus(); }catch(x){} } },300); }
    else if(a==='renew'){ if(b.getAttribute('data-sure')) psLoad('renew',{slot:s}); else { b.setAttribute('data-sure','1'); b.textContent = 'Tap again: the old code stops'; setTimeout(function(){ if(b.isConnected){ b.removeAttribute('data-sure'); b.textContent = 'New code'; } },3500); } }
    else if(a==='copy' && c){ try{ navigator.clipboard.writeText(c.code); toast('Code copied.'); }catch(x){ toast(c.code); } }
    else if(a==='wa' && c){
      var nm = (typeof S!=='undefined' && S && S.name) ? String(S.name).split(' ')[0] : '';
      var t = (s==='mom'?'Mummy, namaste! 🙏':s==='dad'?'Papa, namaste! 🙏':'Hey! 👋')+' I got KDN Fitness for you: your own diet and workout plan, gentle yoga and easy exercises.\n\n1. Open this link: '+psLink(c.code)+'\n2. Or install the KDN Fitness app, tap “Join as a family member” and enter your code: '+c.code+'\n\n'+(nm?'– '+nm:'');
      window.open('https://wa.me/?text='+encodeURIComponent(t),'_blank');
    }
  });
  /* plans screen, Family plan picked: "Have a family code? Join" */
  function parPayCard(){
    var pb = $('pay-buy'); if(!pb) return;
    var c = $('par-paycard');
    if(!c){ c = document.createElement('div'); c.id = 'par-paycard'; c.className = 'par-paycard';
      c.innerHTML = '<img src="assets/img/family-portrait-1-768.webp" alt=""><div><b>Have a family code?</b><span>Your son or daughter shared KDN with you? Join with the code they sent.</span></div><button type="button" class="btn" data-parjoin>Join</button>';
      var pc = pb.querySelector('.pricecard'); pb.insertBefore(c, pc ? pc.nextSibling : null); }
    c.hidden = !(typeof curPlan!=='undefined' && curPlan==='fam') || isPar();
  }
  var _setPlan2 = setPlan; setPlan = function(k){ _setPlan2(k); parPayCard(); };
  document.addEventListener('click',function(e){ if(e.target.closest && e.target.closest('[data-parjoin]')) parAsk(); });
  var _kLogout1 = kLogout; kLogout = function(x){ parSet(null); return _kLogout1(x); };
  /* the parent's phone checks its code once a day (plan renewed or ended, code changed) */
  setTimeout(function(){
    var q = new URLSearchParams(location.search), fc = q.get('fc') || q.get('pc');
    if(fc){ try{ history.replaceState(null,'',location.pathname+location.hash); }catch(e){} if(!isPar()) parAsk(fc.toUpperCase()); else parStart(); return; }
    var p = parGet(); if(!p) return;
    if(p.chk && Date.now()-p.chk < 12*3600000) return;
    parApi({action:'join',code:p.code,dev:devId()}).then(function(r){
      if(r && r.ok){ p.until = r.until; p.by = r.by||p.by; p.slot = r.slot||p.slot; p.chk = Date.now(); parSet(p); }
      else if(r && r.reason){ parSet(null); toast(r.reason); if(typeof tickLic==='function') tickLic(); }
    }).catch(function(){});
  },1200);
  (function(){ var h = document.querySelector('#s-senior .snhero'); if(!h || $('par-have')) return; var a = document.createElement('button'); a.type = 'button'; a.id = 'par-have'; a.className = 'par-have'; a.textContent = 'Got a family code? Join as a family member'; a.addEventListener('click',function(){ parAsk(); }); h.parentNode.insertBefore(a,h.nextSibling); })();
  /* ==== FAMILY SHARING END ==== */
