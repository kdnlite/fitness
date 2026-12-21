  /* ==== KDN ACCOUNT START ====
     1. Log in with the email and KDN ID from the welcome email: the plan bought on the website (or on another phone) opens here.
     2. iPhone app (window.KDN_IOS): plans are bought with Apple In-App Purchase. Coupons, trainer codes and website
        prices are not shown there. Gym plans are not sold in the iPhone app; gyms log in with their KDN ID.
     3. Delete my account, from the menu. */
  var KIOS = !!window.KDN_IOS;
  var ACKEY = 'kdn.acct.v1', IAPQ = 'kdn.iapq.v1';
  var ACAPI = (window.Capacitor || !/^https?:$/.test(location.protocol) ? 'https://kdnfitness.com' : '') + '/api/public/account';
  var IAPP = function(){ return NATIVE && window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.NativePurchases; };
  var iapProd = {}, iapBusy = false, iapLoaded = false;
  if(KIOS) document.body.classList.add('kios');

  function acGet(){ try{ return JSON.parse(localStorage.getItem(ACKEY)||'null'); }catch(e){ return null; } }
  function acSet(o){ try{ if(o) localStorage.setItem(ACKEY,JSON.stringify(o)); else localStorage.removeItem(ACKEY); }catch(e){} }
  function acApi(body){
    return fetch(ACAPI,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)})
      .then(function(r){ return r.json(); });
  }
  function acTier(p){ return p==='gyme'?'elite':p==='gymp'?'pro':p==='gym'?'basic':''; }
  /* the account's plan becomes this phone's plan */
  function acApply(r){
    acSet({email:r.email||'',kdn:r.kdn,name:r.name||'',plan:r.plan,until:r.until,at:Date.now()});
    if(!r.until || r.until<=Date.now()) return false;
    var l = {start:Date.now(),end:r.until,plan:planKey(r.plan),acct:r.kdn};
    if(acTier(r.plan)) l.tier = acTier(r.plan);
    licSet(l); licMem = l; kWasOn = null; tickLic();
    return true;
  }

  /* ---- Log in card on the plan screen ---- */
  function acCardHtml(){
    return '<form class="accard" id="ac-form" novalidate>'+
      '<b class="ac-h" id="ac-h">Already have a KDN plan?</b>'+
      '<p class="ac-p" id="ac-p">Log in with the email and KDN ID from your KDN welcome email.</p>'+
      '<label for="ac-em">Email</label><input id="ac-em" type="email" autocomplete="email" autocapitalize="off" spellcheck="false" placeholder="you@example.com">'+
      '<label for="ac-id">KDN ID</label><input id="ac-id" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="KDN-AB12CD" maxlength="10">'+
      '<button class="btn wide" type="submit" id="ac-go">Log in</button>'+
      (acGoogleOk() ? '<div class="ac-or" id="ac-or"><span>or</span></div><div class="ac-g" id="ac-g"></div>' : '')+
      '<p class="ac-msg" id="ac-msg" role="status" hidden></p>'+
      (KIOS ? '<button type="button" class="linkbtn" id="iap-restore">Restore purchases</button>' : '')+
    '</form>';
  }
  /* ---- Sign in with Google (website only: Google does not allow its button inside the app's web view) ---- */
  var GCID = '313104349880-mp8sa7pg0j2ijb97m1ae4h0l7n2ok90c.apps.googleusercontent.com';
  function acGoogleWeb(){ return !KIOS && !window.Capacitor && /^https:$/.test(location.protocol) && /(^|\.)kdnfitness\.com$/.test(location.hostname); }
  /* Android app: Google's own sign-in sheet (Credential Manager) through the SocialLogin plugin */
  function acGooglePlug(){ return !KIOS && NATIVE && window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.SocialLogin; }
  function acGoogleOk(){ return acGoogleWeb() || !!acGooglePlug(); }
  var acGInit = null;
  function acGoogleNative(){
    var P = acGooglePlug(), m = $('ac-msg'); if(!P || !m) return;
    m.hidden = false; m.className = 'ac-msg'; m.textContent = 'Opening Google…';
    (acGInit || (acGInit = P.initialize({google:{webClientId:GCID,skipAuthOnlyAuthorizationAfterSignIn:true}})))
      .then(function(){ return P.login({provider:'google',options:{}}); })
      .then(function(r){
        var t = r && r.result && (r.result.idToken || (r.result.authentication && r.result.authentication.idToken));
        if(!t){ m.textContent = 'Google sign-in did not finish. Try again.'; m.classList.add('bad'); return; }
        acGoogleDone({credential:t});
      })
      .catch(function(e){
        acGInit = null;
        var s = String(e && (e.message||e) || '');
        m.textContent = /cancel/i.test(s) ? 'Google sign-in was closed.' : 'Google sign-in did not work on this phone. Log in with your email and KDN ID.';
        m.classList.add('bad');
      });
  }
  function acGoogleMount(){
    var box = $('ac-g'); if(!box || box.dataset.on) return; box.dataset.on = '1';
    if(!acGoogleWeb()){
      box.innerHTML = '<button type="button" class="ac-gbtn" id="ac-gbtn"><svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.5l6.7-6.7C35.6 2.4 30.2 0 24 0 14.6 0 6.6 5.4 2.7 13.2l7.8 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z"/><path fill="#FBBC05" d="M10.5 28.7c-.5-1.4-.8-3-.8-4.7s.3-3.2.8-4.7l-7.8-6.1C1 16.6 0 20.2 0 24s1 7.4 2.7 10.8l7.8-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.8 2.3-8.4 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.8 6.1C6.6 42.6 14.6 48 24 48z"/></svg><span>Sign in with Google</span></button>';
      $('ac-gbtn').addEventListener('click',acGoogleNative);
      return;
    }
    var draw = function(){
      if(!window.google || !google.accounts || !google.accounts.id) return;
      google.accounts.id.initialize({client_id:GCID,callback:acGoogleDone,auto_select:false,cancel_on_tap_outside:true});
      google.accounts.id.renderButton(box,{theme:'outline',size:'large',shape:'pill',text:'signin_with',width:Math.min(360,box.clientWidth||320)});
    };
    if(window.google && google.accounts && google.accounts.id) return draw();
    var s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.defer = true;
    s.onload = draw; s.onerror = function(){ var o = $('ac-or'); if(o) o.hidden = true; box.hidden = true; };
    document.head.appendChild(s);
  }
  function acGoogleDone(res){
    var m = $('ac-msg'); if(!m) return;
    m.hidden = false; m.className = 'ac-msg'; m.textContent = 'Checking…';
    acApi({action:'google',credential:res && res.credential}).then(function(r){
      if(!r || !r.ok){ m.textContent = (r && r.reason) || 'Could not log in. Try again.'; m.classList.add('bad'); if(r && r.email && $('ac-em')) $('ac-em').value = r.email; return; }
      if(!acApply(r)){ m.textContent = 'Your '+(PLANNAME[planKey(r.plan)]||'')+' plan ended. Pick a plan to continue.'; m.classList.add('bad'); return; }
      m.hidden = true;
      acDone('Logged in with Google · '+r.kdn);
    }).catch(function(){ m.textContent = 'No internet. Connect and try again.'; m.classList.add('bad'); });
  }
  function acMount(){
    var pb = $('pay-buy'); if(!pb || $('ac-form')) return;
    var w = document.createElement('div'); w.innerHTML = acCardHtml(); pb.appendChild(w.firstChild);
    if(KIOS){
      var lg = document.createElement('div'); lg.className = 'iaplegal'; lg.id = 'iap-legal';
      lg.innerHTML = '<p>One payment for the time you pick. It does not renew by itself. Payment is charged to your Apple Account.</p>'+
        '<p>KDN gives fitness and diet guidance, not medical advice. Check with a doctor before big changes.</p>'+
        '<p><a href="https://kdnfitness.com/terms" target="_blank" rel="noopener">Terms of Use</a> · <a href="https://kdnfitness.com/privacy.html" target="_blank" rel="noopener">Privacy Policy</a></p>';
      pb.appendChild(lg);
    }
    $('ac-form').addEventListener('submit',function(ev){
      ev.preventDefault();
      var em = $('ac-em').value.trim(), id = $('ac-id').value.trim().toUpperCase().replace(/\s+/g,''), m = $('ac-msg');
      if(/^[A-Z0-9]{6}$/.test(id)) id = 'KDN-'+id;
      m.hidden = false; m.className = 'ac-msg';
      if(!/^KDN-[A-Z0-9]{6}$/.test(id)){ m.textContent = 'Enter your KDN ID, for example KDN-AB12CD.'; m.classList.add('bad'); return; }
      $('ac-go').disabled = true; m.textContent = 'Checking…';
      acApi({action:'login',email:em,kdn:id}).then(function(r){
        $('ac-go').disabled = false;
        if(!r || !r.ok){ m.textContent = (r && r.reason) || 'Could not log in. Try again.'; m.classList.add('bad'); return; }
        if(!acApply(r)){ m.textContent = 'Your '+(PLANNAME[planKey(r.plan)]||'')+' plan ended. Pick a plan to continue.'; m.classList.add('bad'); return; }
        m.hidden = true; $('ac-id').value = '';
        acDone('Logged in · '+r.kdn);
      }).catch(function(){ $('ac-go').disabled = false; m.textContent = 'No internet. Connect and try again.'; m.classList.add('bad'); });
    });
    var rs = $('iap-restore'); if(rs) rs.addEventListener('click',iapRestore);
    if(acGoogleOk()) acGoogleMount();
  }
  function acDone(t){
    var l = lic();
    $('done-until').textContent = 'Valid until '+untilTxt(l)+'.'+(l.acct ? ' Your KDN ID is '+l.acct+'. Keep it safe: it logs you in on any phone.' : '');
    var p = $('pay-done').querySelector('p'); if(p) p.textContent = t || 'Your plan is active.';
    payPlan = l.plan==='gym' ? (l.tier==='elite'?'gyme':l.tier==='pro'?'gymp':'gym') : l.plan;
    paySetMode('done'); window.scrollTo(0,0); snd('ok'); toast('Your plan is active.');
  }

  /* refresh the account's plan now and then (a renewal on the website shows up here) */
  function acRefresh(){
    var a = acGet(); if(!a || !a.kdn || (a.at && Date.now()-a.at < 6*3600000)) return;
    acApi({action:'login',email:a.email||'',kdn:a.kdn}).then(function(r){
      if(r && r.ok) acApply(r);
      else if(r && r.reason && /do not match/.test(r.reason)) acSet(null);
    }).catch(function(){});
  }

  /* ---- Apple In-App Purchase (iPhone app only) ---- */
  function iapId(p,m){ return (APPK==='gym'?'com.kdnfitness.gym.':'com.kdnfitness.app.')+p+'.'+m+'m'; }
  function iapLoad(){
    var P = IAPP(); if(!KIOS || !P || iapLoaded) return Promise.resolve();
    var ids = []; ['ind','fam','pro'].forEach(function(p){ [1,3,6,12].forEach(function(m){ ids.push(iapId(p,m)); }); });
    return P.getProducts({productIdentifiers:ids,productType:'inapp'}).then(function(r){
      iapLoaded = true; ((r && r.products)||[]).forEach(function(x){ iapProd[x.identifier] = x; }); iapPaint();
    }).catch(function(){ iapPaint(); });
  }
  function iapPaint(){
    if(!KIOS) return;
    var gymScope = /^gym/.test(curPlan);
    document.body.classList.toggle('kios-gym',gymScope);
    var h = $('ac-h'), p = $('ac-p');
    if(h) h.textContent = gymScope ? 'Log in to Gym Manager' : 'Already have a KDN plan?';
    if(p) p.textContent = gymScope ? 'Log in with your gym’s email and KDN ID.' : 'Log in with the email and KDN ID from your KDN welcome email.';
    if(gymScope) return;
    Array.prototype.forEach.call(document.querySelectorAll('#durpick button'),function(b){
      var x = iapProd[iapId(curPlan,+b.getAttribute('data-m'))];
      b.hidden = iapLoaded && !x; var em = b.querySelector('em'); if(em) em.textContent = x ? x.priceString : '';
    });
    var x = iapProd[iapId(curPlan,curMonths)];
    if(!x && iapLoaded){ var first = document.querySelector('#durpick button:not([hidden])'); if(first && +first.getAttribute('data-m')!==curMonths){ curMonths = +first.getAttribute('data-m'); setPlan(curPlan); return; } }
    $('pc-now').textContent = x ? x.priceString : '…';
    $('pay-lbl').textContent = x ? 'Buy for '+x.priceString : (iapLoaded ? 'Not available right now' : 'Loading…');
    $('pay-btn').disabled = !x;
  }
  var _setPlan0 = setPlan; setPlan = function(k){ _setPlan0(k); iapPaint(); };
  var _payShow0 = payShow; payShow = function(){ _payShow0(); acMount(); if(KIOS){ iapPaint(); iapLoad(); } };
  var _kLogout0 = kLogout; kLogout = function(s){ acSet(null); _kLogout0(s); };

  function iapAsk(){
    return new Promise(function(res){
      var a = acGet(), m = document.createElement('div');
      m.className = 'modal'; m.setAttribute('role','dialog'); m.setAttribute('aria-modal','true');
      m.innerHTML = '<div class="mbox iapask"><h3>Your KDN account</h3><p>Add your email to get a receipt and to log in on another phone. You can leave it empty.</p>'+
        '<label for="iq-em">Email (optional)</label><input id="iq-em" type="email" autocomplete="email" autocapitalize="off" value="'+esc(a&&a.email||'')+'" placeholder="you@example.com">'+
        '<label for="iq-nm">Name (optional)</label><input id="iq-nm" type="text" autocomplete="name" value="'+esc(a&&a.name||'')+'">'+
        '<div class="nav"><button class="btn ghost" type="button" data-q="no">Cancel</button><button class="btn" type="button" data-q="ok">Continue</button></div></div>';
      document.body.appendChild(m);
      m.addEventListener('click',function(ev){
        var b = ev.target.closest('[data-q]'); if(!b && ev.target!==m) return;
        var ok = b && b.getAttribute('data-q')==='ok', em = $('iq-em').value.trim(), nm = $('iq-nm').value.trim();
        if(ok && em && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)){ toast('Check the email, or leave it empty.'); return; }
        m.remove(); res(ok ? {email:em,name:nm} : null);
      });
      setTimeout(function(){ try{ $('iq-em').focus(); }catch(e){} },50);
    });
  }
  function iapQ(){ try{ return JSON.parse(localStorage.getItem(IAPQ)||'[]'); }catch(e){ return []; } }
  function iapQSet(q){ try{ localStorage.setItem(IAPQ,JSON.stringify(q.slice(-10))); }catch(e){} }
  /* send a purchase to KDN; keeps it to try again if the internet drops */
  function iapSend(t,who){
    var a = acGet() || {};
    var body = {action:'iap',txid:String(t.transactionId||''),jws:t.jwsRepresentation||'',email:(who&&who.email)||a.email||'',name:(who&&who.name)||a.name||'',app:APPK==='gym'?'gym':'fit'};
    var q = iapQ().filter(function(x){ return x.txid!==body.txid; }); q.push(body); iapQSet(q);
    return acApi(body).then(function(r){
      if(r && r.ok){ iapQSet(iapQ().filter(function(x){ return x.txid!==body.txid; })); return r; }
      throw new Error((r && r.reason) || 'failed');
    });
  }
  function iapFlush(){ var q = iapQ(); if(!q.length) return; q.forEach(function(b){ acApi(b).then(function(r){ if(r && r.ok){ iapQSet(iapQ().filter(function(x){ return x.txid!==b.txid; })); acApply(r); } }).catch(function(){}); }); }
  function iapErr(t){ var e = $('pay-err'); e.textContent = t; e.hidden = false; }
  function iapBuy(){
    var P = IAPP(), x = iapProd[iapId(curPlan,curMonths)];
    if(iapBusy || !P || !x) return;
    $('pay-err').hidden = true;
    iapAsk().then(function(who){
      if(!who) return;
      iapBusy = true; $('pay-btn').disabled = true; $('pay-spin').hidden = false; $('pay-lbl').textContent = 'Processing…';
      var a = acGet(); if(who.email || who.name) acSet(Object.assign({},a||{},{email:who.email||(a&&a.email)||'',name:who.name||(a&&a.name)||''}));
      return P.purchaseProduct({productIdentifier:x.identifier,productType:'inapp',quantity:1}).then(function(t){
        return iapSend(t,who);
      }).then(function(r){
        acApply(r); acDone('Thank you! Your '+(PLANNAME[planKey(r.plan)]||'')+' plan is active.');
      }).catch(function(e){
        var msg = String(e && (e.message||e.code) || '');
        if(/cancel/i.test(msg)) return;
        iapErr(/pending|deferred/i.test(msg) ? 'The purchase is waiting for approval. It will open here once it is approved.' :
          /failed|network|internet/i.test(msg) ? 'Paid, but KDN could not be reached. Open the app again with internet, or tap Restore purchases.' :
          msg && msg.length<140 ? msg : 'The purchase did not go through. You were not charged.');
      }).then(function(){ iapBusy = false; $('pay-spin').hidden = true; iapPaint(); });
    });
  }
  function iapRestore(){
    var m = $('ac-msg'); m.hidden = false; m.className = 'ac-msg'; m.textContent = 'Restoring…';
    var a = acGet();
    var viaAcct = a && a.kdn ? acApi({action:'login',email:a.email||'',kdn:a.kdn}).then(function(r){ return r && r.ok && acApply(r) ? r : null; }).catch(function(){ return null; }) : Promise.resolve(null);
    viaAcct.then(function(r){
      if(r){ m.hidden = true; acDone('Your plan is restored.'); return; }
      var P = IAPP(); if(!P){ m.textContent = 'No purchases found.'; return; }
      return P.restorePurchases().catch(function(){}).then(function(){ return P.getPurchases({productType:'inapp'}); }).then(function(res){
        var list = ((res && res.purchases)||[]).filter(function(t){ return /^com\.kdnfitness\./.test(t.productIdentifier||''); });
        if(!list.length){ m.textContent = 'No KDN purchases were found for this Apple Account. If you bought on another account, log in with your email and KDN ID above.'; return; }
        return Promise.all(list.map(function(t){ return iapSend(t).catch(function(){ return null; }); })).then(function(rs){
          var best = rs.filter(Boolean).sort(function(x,y){ return (y.until||0)-(x.until||0); })[0];
          if(best && acApply(best)){ m.hidden = true; acDone('Your plan is restored.'); }
          else m.textContent = 'Your KDN purchases have ended. Pick a plan to continue.';
        });
      }).catch(function(){ m.textContent = 'Could not restore right now. Try again with internet.'; });
    });
  }
  if(KIOS) document.addEventListener('click',function(ev){
    if(ev.target.closest && ev.target.closest('#pay-btn')){ ev.stopPropagation(); ev.preventDefault(); iapBuy(); }
  },true);

  /* ---- Delete my account ---- */
  function acDelAsk(){
    var a = acGet(), m = document.createElement('div');
    m.className = 'modal'; m.setAttribute('role','dialog'); m.setAttribute('aria-modal','true');
    m.innerHTML = '<div class="mbox"><h3>Delete your account?</h3><p>This deletes everything KDN keeps on this phone (your plan, logs, health records and gym data)'+
      (a && a.kdn ? ' and your KDN account '+esc(a.kdn)+' with its email and plan on our side. A plan you paid for cannot be used after this.' : '.')+
      ' This cannot be undone.</p><div class="nav"><button class="btn ghost" type="button" data-d="no">Keep my account</button><button class="btn danger" type="button" data-d="yes">Delete</button></div><p class="ac-msg" hidden></p></div>';
    document.body.appendChild(m);
    m.addEventListener('click',function(ev){
      var b = ev.target.closest('[data-d]'); if(!b){ if(ev.target===m) m.remove(); return; }
      if(b.getAttribute('data-d')!=='yes'){ m.remove(); return; }
      b.disabled = true; b.textContent = 'Deleting…';
      var srv = a && a.kdn ? acApi({action:'delete',email:a.email||'',kdn:a.kdn}) : Promise.resolve({ok:true});
      srv.then(function(r){
        if(!r || !r.ok) throw new Error((r && r.reason) || 'failed');
        try{ sensorStop(); }catch(e){} try{ if(typeof hClearAll==='function') hClearAll(); }catch(e){}
        try{ localStorage.clear(); sessionStorage.clear(); }catch(e){}
        try{ if(window.indexedDB && indexedDB.databases) indexedDB.databases().then(function(d){ d.forEach(function(x){ indexedDB.deleteDatabase(x.name); }); }); }catch(e){}
        toast('Your account is deleted.');
        setTimeout(function(){ location.reload(); },900);
      }).catch(function(e){
        var p = m.querySelector('.ac-msg'); p.hidden = false; p.className = 'ac-msg bad';
        p.textContent = /internet|fetch|network/i.test(String(e)) ? 'No internet. Connect and try again.' : String(e.message||e);
        b.disabled = false; b.textContent = 'Delete';
      });
    });
  }
  (function(){
    var out = $('m-out'); if(!out || $('m-del')) return;
    var b = document.createElement('button'); b.type = 'button'; b.id = 'm-del'; b.setAttribute('data-go','delacct'); b.className = 'out';
    b.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg><span><b>Delete account</b><small>Deletes your account and data</small></span>';
    out.parentNode.insertBefore(b,out.nextSibling);
  })();

  setTimeout(function(){ acRefresh(); if(KIOS) iapFlush(); },2500);
  /* ==== KDN ACCOUNT END ==== */
