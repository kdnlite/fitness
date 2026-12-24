  /* ---------- Subscription screen: 3-month price, coupon, 30-day access with a running timer ----------
     This is a front-end demo. No payment is ever taken: the Pay button only shows a loading state and then an error.
     The coupon and its expiry are checked in this browser only. */
  var LICKEY = 'kdn.lic.v1', COUPON = 'maingaribhu', COUPONS = ['maingaribhu','5001'], LIC_DAYS = 30;  /* 5001 = tester coupon */
  function licGet(){ try{ var t = localStorage.getItem(LICKEY); var o = t ? JSON.parse(t) : null; return (o && o.end>0 && o.start>0) ? o : null; }catch(e){ return null; } }
  function licSet(o){ if(o && (o.plan==='gymp' || o.plan==='gyme')){ o.tier = o.plan==='gyme' ? 'elite' : 'pro'; o.plan = 'gym'; } try{ localStorage.setItem(LICKEY,JSON.stringify(o)); }catch(e){} }
  var licMem = null; /* fallback when storage is blocked */
  function lic(){ var l = licGet() || licMem; if(l && (l.plan==='gymp' || l.plan==='gyme')){ l.tier = l.plan==='gyme' ? 'elite' : 'pro'; l.plan = 'gym'; }
    /* A member whose gym approved them gets the fitness app on the gym's "member plan" (no payment). A paid plan always wins. */
    if(!(l && Date.now() < l.end)){ var m = memLic(); if(m) return m; }
    return l; }
  function memLic(){ try{ var o = typeof gpGet==='function' ? gpGet() : null; if(o && o.code && o.tok && (o.data || o.pending)){ var st = o.seen || o.req || o.fetched || Date.now(); return {plan:'mem', start:st, end:Math.max(st,Date.now())+365*86400000, virt:true, gym:o.gym||''}; } }catch(e){} return null; }
  function isMem(){ var l = lic(); return !!(l && l.plan==='mem'); }
  function isFree(){ var l = lic(); return !!(l && l.plan==='free' && Date.now() < l.end); }
  function licensed(){ var l = lic(); return !!l && Date.now() < l.end; }
  /* Each licence is for one plan: ind, fam or gym. Older licences without a plan count as Individual. */
  var payPlan = 'ind', payWant = '', payFrom = '', PAYHERO = null;
  /* The plan screen header follows the plan picked: Gym Manager wording for the Gym plan */
  function payHero(k){
    var a = $('pay-k'), h = $('pay-h'), p = $('pay-p'); if(!a||!h||!p) return;
    if(!PAYHERO) PAYHERO = [a.textContent,h.textContent,p.textContent];
    if(planKey(k)==='gym'){ a.textContent = 'KDN Gym Manager'; h.textContent = 'Run your gym from one app'; p.textContent = 'One payment unlocks Gym Manager for 1, 3, 6 or 12 months: members, fees, attendance, trainers, salaries, bills, reports and WhatsApp reminders, with a plan for every size of gym.'; }
    else { a.textContent = PAYHERO[0]; h.textContent = PAYHERO[1]; p.textContent = PAYHERO[2]; }
  }
  var PLANNAME = {ind:'Individual',fam:'Family',pro:'Professional',gym:'Gym',mem:'Gym member',free:'Free'};
  /* Gym Manager has three tiers on the same Gym license: Basic, Pro and Elite (stored as lic.tier) */
  var GYMTIERS = {gym:{k:'basic',n:'Gym Basic',max:600},gymp:{k:'pro',n:'Gym Pro',max:1500},gyme:{k:'elite',n:'Gym Elite',max:0}};
  function planKey(k){ return /^gym/.test(String(k||'')) ? 'gym' : k; }
  function gymTier(){ var l = lic(); return l && l.plan==='gym' && /^(pro|elite)$/.test(l.tier) ? l.tier : 'basic'; }
  function gymTierName(t){ t = t||gymTier(); return t==='elite' ? 'Gym Elite' : t==='pro' ? 'Gym Pro' : 'Gym Basic'; }
  function gymMaxMembers(){ var t = gymTier(); return t==='elite' ? 0 : t==='pro' ? 1500 : 600; }
  function gymHasWebsite(){ return gymTier()!=='basic'; }
  function licPlan(){ var l = lic(); return l && PLANNAME[l.plan] ? l.plan : 'ind'; }
  function planOn(p){ return licensed() && licPlan()===p; }
  function healthOn(){ return licensed() && licPlan()!=='gym' && licPlan()!=='mem' && (HMED || hPeople().length>0); }
  function licOf(p){ return lic(); }
  function licSetPlan(p,l){ var c = lic(); if(!l.plan) l.plan = p; if(!c){ /* fresh login: start in the light theme; they can change it later */ try{ localStorage.setItem('kdn.theme','light'); localStorage.setItem('kdn.glight','1'); }catch(e){} try{ kThemeApply(); }catch(e){} } if(!c || c.end<l.end){ licSet(l); licMem = l; } }
  function licSwitch(p){ var l = lic(); if(!l || !PLANNAME[p]) return; l.plan = p; licSet(l); licMem = l; kWasOn = null; tickLic(); }
  function openPlans(){ show('s-pay'); }
  /* Log out = this device forgets the plan. It stays logged out until a coupon (or payment) is entered again. Saved data is kept. */
  function kLogout(scope){
    try{ localStorage.removeItem(LICKEY); }catch(e){} licMem = null;
    payWant = scope==='gym' ? 'gym' : ''; payNoteTxt = window.KDN_IOS ? 'You are logged out. Log in with your email and KDN ID, or pick a plan.' : 'You are logged out. Enter your coupon code or pick a plan to log in again.';
    kWasOn = null; tickLic(); show('s-pay');
  }
  function two(n){ return n<10 ? '0'+n : ''+n; }
  function cdParts(ms){
    var s = Math.max(0,Math.floor(ms/1000));
    return {d:Math.floor(s/86400),h:Math.floor(s%86400/3600),m:Math.floor(s%3600/60),s:s%60};
  }
  function cdHtml(ms){
    var p = cdParts(ms);
    return [[p.d,'days'],[two(p.h),'hours'],[two(p.m),'min'],[two(p.s),'sec']].map(function(x){return '<div><b>'+x[0]+'</b><span>'+x[1]+'</span></div>'}).join('');
  }
  function untilTxt(l){
    if(l && l.plan==='free') return 'no end date (Free plan)';
    var d = new Date(l.end);
    return d.toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'})+' at '+d.toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit'});
  }
  var payTimer = null, payBusy = false, doneTimer = null, payNoteTxt = '';
  function payGateNote(){
    var l = lic();
    payNoteTxt = l ? (l.acct ? 'Your plan ended on '+untilTxt(l)+'. Pick a plan to continue.' : window.KDN_IOS ? 'Your access ended on '+untilTxt(l)+'. Pick a plan to continue.' : 'Your 30-day coupon access ended on '+untilTxt(l)+'. Apply a coupon again or buy the 3-month plan to continue.') : 'Please unlock KDN Fitness Tracker to continue.';
  }
  function paySetMode(m){ /* 'buy' | 'active' | 'done' */
    $('pay-buy').hidden = (m!=='buy'); $('pay-active').hidden = (m!=='active'); $('pay-done').hidden = (m!=='done');
  }
  function payShow(){
    var l = lic(), on = licensed();
    /* The page decides which plans show: Gym Manager pages show the Gym plan, fitness pages show the fitness plans */
    var sc = payWant ? (planKey(payWant)==='gym'?'gym':'fit') : (APPK==='gym' || payFrom==='s-gym' || payFrom==='s-trainer') ? 'gym' : 'fit';
    payScope(sc);
    var note = $('pay-note');
    if(payNoteTxt){ note.textContent = payNoteTxt; note.hidden = false; payNoteTxt = ''; } else note.hidden = true;
    var inScope = on && ((sc==='gym') === (licPlan()==='gym'));
    if(on && !inScope){
      /* e.g. a gym owner on the fitness page: show the fitness plans to buy, not the gym coupon */
      paySetMode('buy'); payHero(curPlan); payPlan = curPlan;
      note.textContent = sc==='gym' ? 'This phone has the '+PLANNAME[licPlan()]+' plan. Gym Manager needs its own Gym plan.' : 'This phone has the Gym plan, which opens only Gym Manager. Fitness plans are separate.';
      note.hidden = false;
    } else if(on){
      paySetMode('active');
      payPlan = licPlan(); payHero(payWant||payPlan); if(payPlan==='gym') payPlan = gymTier()==='elite'?'gyme':gymTier()==='pro'?'gymp':'gym';
      var pn = planKey(payPlan)==='gym' ? gymTierName() : PLANNAME[payPlan]+' plan';
      $('act-title').textContent = (l.acct||window.KDN_IOS ? 'Plan active · ' : 'Coupon active · ')+pn;
      $('act-sub').textContent = 'Full access to '+pn+' until '+untilTxt(l)+'.'+(planKey(payPlan)==='gym' && gymTier()!=='elite' ? ' Need more members or the gym website? Pick a bigger Gym plan below.' : '');
      var isG = planKey(payPlan)==='gym';
      $('act-up').hidden = !!payWant || (isG ? gymTier()==='elite' : false);
      $('act-up').textContent = isG ? 'Upgrade · see bigger Gym plans' : (payPlan==='pro' ? 'See other fitness plans' : 'Upgrade · see bigger plans');
      $('act-go').textContent = planKey(payPlan)==='gym' ? 'Open Gym Manager' : payPlan==='fam' ? 'Open my family plan' : 'Open my plan';
      if(payWant && planKey(payWant)!==planKey(payPlan) && PLANNAME[planKey(payWant)]){
        /* came here for another plan (e.g. from Gym Manager): each plan gives access only to itself */
        var wk = planKey(payWant); $('act-title').textContent = PLANNAME[wk]+' plan needed';
        $('act-sub').textContent = 'This phone has the '+(planKey(payPlan)==='gym'?gymTierName():PLANNAME[payPlan]+' plan')+'. '+(wk==='gym'?'Gym Manager':'The '+PLANNAME[wk]+' plan')+' needs its own '+PLANNAME[wk]+' plan.';
        $('act-go').textContent = 'Get the '+PLANNAME[wk]+' plan';
      }
    } else { paySetMode('buy'); payHero(curPlan); }
    $('payart').innerHTML = '<div class="pa m">'+frame(PL.ohpress[1],'m')+'</div><div class="pa f">'+frame(PL.ohpress[1],'f')+'</div>';
    tickLic();
  }
  var kWasOn = null;
  function tickLic(){
    var l = lic(), on = licensed();
    if(on!==kWasOn){ var first = kWasOn===null; kWasOn = on; kMenuSync(); if(!first){ renderLibrary(); renderFoods(); if(curScreen==='s-gym') show('s-gym'); } }
    var el = $('m-lic');
    if(el) el.textContent = on ? 'Active · '+(function(){var p = cdParts(l.end-Date.now()); return p.d+'d '+two(p.h)+':'+two(p.m)+':'+two(p.s)+' left'})() : (l ? 'Expired' : 'Not active');
    if(curScreen==='s-pay'){
      if(on){
        if(!$('pay-active').hidden) $('act-cd').innerHTML = cdHtml(l.end-Date.now());
        if(!$('pay-done').hidden) $('done-cd').innerHTML = cdHtml(l.end-Date.now());
      } else if(!$('pay-active').hidden || !$('pay-done').hidden){ payShow(); }
    } else if(!on && OPENSCR.indexOf(curScreen)<0 && KPREV.indexOf(curScreen)<0 && !(typeof MG!=='undefined' && MG && MG.flow && (curScreen==='s-form' || curScreen==='s-review'))){
      payGateNote(); show('s-pay');
    }
  }
  setInterval(tickLic,1000);

  /* Pay button: loading for 5 seconds, then an error. Nothing is charged. */
  $('pay-btn').addEventListener('click',function(){
    if(payBusy) return;
    payBusy = true;
    var btn = $('pay-btn'); btn.disabled = true; btn.classList.add('busy');
    $('pay-spin').hidden = false; $('pay-lbl').textContent = 'Processing…';
    $('pay-err').hidden = true;
    setTimeout(function(){
      payBusy = false; btn.disabled = false; btn.classList.remove('busy');
      $('pay-spin').hidden = true; $('pay-lbl').textContent = 'Pay '+PLANS[curPlan].now;
      var e = $('pay-err'); e.textContent = 'Payment could not be completed. Online payments are not available in this version. Please use a coupon code to continue.'; e.hidden = false;
    },5000);
  });


  /* Trainer's Offer: HAPPY + 6 digits. Shows the 90% offer and trainer card; the offer itself is not live yet. */
  var TRCODES = ["happy015194", "happy017084", "happy025355", "happy025485", "happy067423", "happy081554", "happy089272", "happy149584", "happy208155", "happy247503", "happy267664", "happy309139", "happy337716", "happy346523", "happy361225", "happy374353", "happy377466", "happy378367", "happy399808", "happy435417", "happy487530", "happy487822", "happy492852", "happy500014", "happy513618", "happy528202", "happy554839", "happy557157", "happy559342", "happy561616", "happy596275", "happy630181", "happy641059", "happy679740", "happy696778", "happy696879", "happy698214", "happy721971", "happy730347", "happy736547", "happy775668", "happy782490", "happy832963", "happy902842", "happy904718", "happy925135", "happy925625", "happy962952", "happy967053", "happy979392", "happy986602"];
  $('tr-form').addEventListener('submit',function(ev){
    ev.preventDefault();
    var v = $('tr-in').value.trim().toLowerCase().replace(/\s+/g,''), m = $('tr-msg'), r = $('tr-rev');
    if(/^\d{6}$/.test(v)) v = 'happy'+v;
    if(!v){ r.hidden = true; m.textContent = 'Enter your trainer code first.'; m.hidden = false; return; }
    if(TRCODES.indexOf(v)<0){ r.hidden = true; m.textContent = 'That trainer code is not valid. Check it and try again.'; m.hidden = false; return; }
    m.hidden = true; r.hidden = false;
    r.scrollIntoView({behavior:'smooth',block:'nearest'});
    toast("Winter Trainer's Offer unlocked.");
  });

