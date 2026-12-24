  /* ==== FREE PLAN ==== a third choice on the plan screen, next to paying and coupons.
     Free: Steps (full), a few exercises each day, 2 yoga poses, the Pain finder and the Muscle explorer, 4 exercises and 4 dishes to browse.
     Locked (asks for the Individual plan or higher): diet plan, Track, KDN AI, workouts beyond today's few, family, health, senior, fight, trainer.
     People can sign in with Google first (their Gmail's paid plan opens if they have one; otherwise the Free plan starts with that Gmail saved).
     Not in the iPhone app (Apple purchases only) and never replaces a paid plan. */
  var FREELOCK = ['s-senior','s-fight','s-ai','s-family','s-health','s-trainer'];
  var FREENAME = {'s-senior':'The senior plan','s-fight':'Martial arts training','s-ai':'KDN AI','s-family':'The family tracker','s-health':'My health','s-trainer':'Trainer tools','diet':'Your diet plan','track':'Track','plan':'Your full workout plan','streak':'Badges and streaks'};
  function freeStart(email,name){
    var now = Date.now(), l = {start:now,end:now+50*365*864e5,plan:'free',code:'free'};
    if(email) l.email = email;
    licSet(l); licMem = l; if(typeof kWasOn!=='undefined') kWasOn = null; tickLic();
    if(email) acSet({email:email,kdn:'',name:name||'',plan:'free',until:l.end,at:now});
    snd('ok'); toast('Free plan started');
    payPlan = 'ind'; afterPay();
  }
  function freeLock(what){
    var old = document.getElementById('kmemlock'); if(old) old.remove();
    var d = document.createElement('div'); d.id = 'kmemlock'; d.className = 'kml'; d.setAttribute('role','dialog'); d.setAttribute('aria-modal','true'); d.setAttribute('aria-label','Upgrade needed');
    d.innerHTML = '<div class="kml-c"><div class="kml-ic" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg></div>'
      +'<h3>Upgrade to unlock</h3><p>You are on the <b>Free plan</b>. '+esc(FREENAME[what] || 'This feature')+' comes with the <b>Individual</b> plan or higher.</p>'
      +'<p>Steps, today\u2019s exercises, the Pain finder and the Muscle explorer stay free.</p>'
      +'<button type="button" class="kml-b gold" data-kml="plans">See plans</button><button type="button" class="kml-b" data-kml="x">Not now</button></div>';
    document.body.appendChild(d);
    d.addEventListener('click',function(e){ var b = e.target.closest('[data-kml]'); if(e.target===d || (b && b.getAttribute('data-kml')==='x')){ d.remove(); return; } if(b){ d.remove(); payWant = ''; show('s-pay'); } });
  }
  /* locked tab content (diet, track, full workout) */
  function freeTabHtml(kind){
    var t = {diet:['Your diet plan','A 7-day Indian meal plan at your calories and protein, with a grocery list.'], track:['Track','Daily calories, protein, water, weight and your progress chart.']}[kind];
    return '<div class="tfy"><small>Free plan</small><h2>'+t[0]+'</h2></div><div class="mg-empty mem-empty frlk"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg><b>'+t[1]+'</b><span>Comes with the Individual plan or higher.</span><button type="button" class="btn" data-frpay>See plans</button></div>';
  }
  /* a few exercises a day for free users: 3 bodyweight moves picked by the date */
  function freeExHtml(){
    var pool = ['bodyweightsquat','kneepushup','lunge','plank','birddog','wallsit','mountainclimbers','glutebridgemarch','plankshouldertap','calfraiseonastep'].filter(function(id){ return typeof EXS!=='undefined' && EXS[id]; });
    var d = new Date(), seed = d.getFullYear()*400 + d.getMonth()*31 + d.getDate(), pick = [];
    var hs = function(t){ var h = 0; for(var k=0;k<t.length;k++) h = (h*31 + t.charCodeAt(k)) % 1000003; return h; };
    pick = pool.slice().sort(function(a,b){ return hs(seed+a) - hs(seed+b); }).slice(0,3);
    pick = pick.filter(function(id){ return typeof EXS!=='undefined' && EXS[id]; });
    return '<div class="tfy"><small>'+esc(d.toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'}))+'</small><h2>Today\u2019s free exercises</h2></div>'
      +'<p class="mem-sub" style="margin:0 2px 10px">3 moves for today. Do each for 40 seconds, rest 20 seconds, and repeat 2 or 3 rounds. Tap one to see how.</p>'
      +'<div class="frexl">'+pick.map(function(id){ return libRow(id); }).join('')+'</div>'
      +'<div class="flock"><b>Get your full workout plan</b><span>A day-by-day plan for your goal, home or gym, with hundreds of exercises and a guided timer, comes with the Individual plan.</span><button type="button" class="btn" data-frpay>See plans</button></div>';
  }
  document.addEventListener('click',function(e){ if(e.target.closest && e.target.closest('[data-frpay]')){ payWant = ''; show('s-pay'); } });

  /* the Free card on the plan screen */
  function freeCardHtml(){
    return '<div class="frcard" id="fr-card"><span class="frtag">Free</span><h3>Start free</h3><p>Steps, a few exercises every day, 2 yoga poses, the Pain finder and the Muscle explorer. No payment.</p>'
      +(acGoogleOk() ? '<div class="fr-g" id="fr-g"></div><button type="button" class="fr-skip" data-frgo>Start free without signing in</button>' : '<button type="button" class="btn wide" data-frgo>Start free</button>')
      +'<p class="cpmsg" id="fr-msg" role="status" hidden></p></div>';
  }
  function freeMsg(t,bad){ var m = $('fr-msg'); if(!m) return; m.hidden = !t; m.textContent = t||''; m.className = 'cpmsg'+(bad?' bad':''); }
  function freeGoogleDone(res){
    freeMsg('Checking…');
    acApi({action:'google',credential:res && res.credential}).then(function(r){
      if(r && r.ok){ if(acApply(r)){ freeMsg(''); acDone('Logged in with Google · '+r.kdn); return; } }
      var em = (r && r.email) || ''; freeStart(em);
    }).catch(function(){ freeMsg('No internet. Connect and try again, or start without signing in.',true); });
  }
  function freeGoogleMount(){
    var box = $('fr-g'); if(!box || box.dataset.on) return; box.dataset.on = '1';
    if(!acGoogleWeb()){
      box.innerHTML = '<button type="button" class="ac-gbtn" id="fr-gbtn"><svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.5l6.7-6.7C35.6 2.4 30.2 0 24 0 14.6 0 6.6 5.4 2.7 13.2l7.8 6.1C12.4 13 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.6c0-1.6-.1-3.1-.4-4.6H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.8c4.3-4 6.9-9.9 6.9-17.1z"/><path fill="#FBBC05" d="M10.5 28.7c-.5-1.4-.8-3-.8-4.7s.3-3.2.8-4.7l-7.8-6.1C1 16.6 0 20.2 0 24s1 7.4 2.7 10.8l7.8-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.8c-2.1 1.4-4.8 2.3-8.5 2.3-6.3 0-11.6-4.2-13.5-9.9l-7.8 6.1C6.6 42.6 14.6 48 24 48z"/></svg>Continue with Google</button>';
      $('fr-gbtn').addEventListener('click',function(){
        var P = acGooglePlug(); if(!P) return; freeMsg('Opening Google…');
        (acGInit || (acGInit = P.initialize({google:{webClientId:GCID,skipAuthOnlyAuthorizationAfterSignIn:true}})))
          .then(function(){ return P.login({provider:'google',options:{}}); })
          .then(function(r){ var t = r && r.result && (r.result.idToken || (r.result.authentication && r.result.authentication.idToken)); if(!t){ freeMsg('Google sign-in did not finish. Try again.',true); return; } freeGoogleDone({credential:t}); })
          .catch(function(e){ acGInit = null; freeMsg(/cancel/i.test(String(e && (e.message||e) || '')) ? 'Google sign-in was closed.' : 'Google sign-in did not work on this phone. You can start without signing in.',true); });
      });
      return;
    }
    var draw = function(){
      if(!window.google || !google.accounts || !google.accounts.id) return;
      google.accounts.id.initialize({client_id:GCID,callback:freeGoogleDone,auto_select:false,cancel_on_tap_outside:true});
      google.accounts.id.renderButton(box,{theme:'filled_black',size:'large',shape:'pill',text:'continue_with',width:Math.min(360,box.clientWidth||320)});
    };
    if(window.google && google.accounts && google.accounts.id) return draw();
    var s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.defer = true; s.onload = draw; document.head.appendChild(s);
  }
  function freeMount(){
    var pb = $('pay-buy'); if(!pb || KIOS || APPK==='gym') return;
    var have = $('fr-card'), paid = licensed() && !isFree();
    if(paid){ if(have) have.remove(); return; }
    if(isFree()){ if(have) have.remove(); return; }
    if(have) return;
    var w = document.createElement('div'); w.innerHTML = freeCardHtml();
    var or = pb.querySelector('.or'); pb.insertBefore(w.firstChild, pb.firstChild);
    freeGoogleMount();
  }
  document.addEventListener('click',function(e){ if(e.target.closest && e.target.closest('[data-frgo]')) freeStart(''); });
  var _payShow1 = payShow; payShow = function(){ _payShow1(); freeMount(); };
