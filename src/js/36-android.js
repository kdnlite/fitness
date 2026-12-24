  /* ==== KDN ANDROID EXTRAS START ==== Health Connect steps and the home screen widget (app only) */
  var HCNAME = window.KDN_IOS ? 'Apple Health' : 'Health Connect';
  function hcP(){ return NATIVE && window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Health; }
  function hcOf(){ if(!S) return {}; if(!S.hc || typeof S.hc!=='object') S.hc = {}; return S.hc; }
  /* read daily step totals for the last 30 days; keep the higher of Health Connect and KDN's own count */
  function hcSync(ask){
    var H = hcP(); if(!H || !S) return Promise.resolve(false);
    var st = hcOf(); if(!ask && !st.on) return Promise.resolve(false);
    if(hcSync.busy) return hcSync.busy;
    hcSync.busy = H.isAvailable().then(function(a){
      if(!a || !a.available){ st.err = 'na'; throw new Error('na'); }
      return ask ? H.requestAuthorization({read:['steps']}) : H.checkAuthorization({read:['steps']});
    }).then(function(r){
      if(!window.KDN_IOS && (!r || (r.readAuthorized||[]).indexOf('steps')<0)){ st.on = false; st.err = 'denied'; lsSet(S); throw new Error('denied'); }
      st.on = true; st.err = '';
      var end = new Date(), start = new Date(); start.setDate(start.getDate()-29); start.setHours(0,0,0,0);
      return H.queryAggregated({dataType:'steps',startDate:start.toISOString(),endDate:end.toISOString(),bucket:'day',aggregation:'sum'});
    }).then(function(res){
      var n = 0;
      ((res && res.samples)||[]).forEach(function(x){
        var k = dkey(new Date(x.startDate)), v = Math.round((x.values && x.values.sum) || x.value || 0);
        /* past days: Health Connect's daily total is exact, so it replaces KDN's own count; today: keep the higher one (KDN may be a few minutes ahead) */
        if(v>0){ var lg = logOf(k); if(k!==todayKey()){ if(lg.st!==v){ lg.st = v; n++; } } else if(!(lg.st>=v)){ lg.st = v; n++; } lg.hc = v; }
      });
      st.at = Date.now(); lsSet(S);
      if(curScreen==='s-result' && curTab==='steps') renderSteps();
      renderHome();
      return true;
    }).catch(function(e){
      var m = String(e && (e.message||e));
      if(ask){ if(window.KDN_IOS) toast(/na/.test(m) ? 'Apple Health is not available on this device.' : 'Could not read steps. Allow KDN in the Health app: Sharing › Apps › KDN Fitness.'); else if(/na/.test(m)) toast('Health Connect is not on this phone. Install “Health Connect by Android” from the Play Store, then try again.'); else if(/denied/.test(m)) toast('Steps permission was not given. You can turn it on in Health Connect settings.'); else toast('Could not read steps from Health Connect.'); }
      if(curScreen==='s-result' && curTab==='steps') renderSteps();
      return false;
    }).then(function(x){ hcSync.busy = null; return x; });
    return hcSync.busy;
  }
  function hcAgo(t){ var m = Math.round((Date.now()-t)/60000); return m<1 ? 'just now' : m<60 ? m+' min ago' : Math.round(m/60)+' h ago'; }
  function hcCard(){
    if(!hcP() || !S) return '';
    var st = hcOf();
    if(st.on) return '<div class="hc on"><span class="hc-ic">'+kIco('<path d="M12 21s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.6-7 10-7 10z"/>')+'</span><span class="hc-tx"><b>All-day steps from '+HCNAME+'</b><small>Updated '+(st.at?hcAgo(st.at):'—')+'</small></span><button type="button" class="hh-btn" data-hc="sync">Sync</button></div>';
    return '<div class="hc"><span class="hc-ic">'+kIco('<path d="M12 21s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.6-7 10-7 10z"/>')+'</span><span class="hc-tx"><b>Count steps all day</b><small>Use your phone’s own step counter (and watch) through '+HCNAME+'. KDN only reads your step count.</small></span><button type="button" class="hh-gold" data-hc="on">Connect</button></div>'+(st.err==='na'?'<p class="hint">Health Connect is not installed. Get “Health Connect by Android” from the Play Store.</p>':'');
  }
  document.addEventListener('click',function(ev){
    var b = ev.target.closest && ev.target.closest('[data-hc]'); if(!b || !S) return;
    buzz(); var a = b.getAttribute('data-hc');
    b.disabled = true;
    hcSync(true).then(function(ok){ if(ok) toast(a==='on'?'Connected. Your steps for the last 30 days are in.':'Steps updated.'); });
  });
  /* ---- home screen widget ---- */
  function kWidgetPush(now){
    var W = NATIVE && window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.KdnWidget; if(!W || !S || !curR) return;
    clearTimeout(kWidgetPush.t);
    kWidgetPush.t = setTimeout(function(){
      try{
        var t = todayKey(), lg = (S.log||{})[t]||{}, sc = dayScore(t), si = streakInfo(), g = stepGoal(), wg = waterGoal();
        var next = (lg.st||0)<g ? fmt(g-(lg.st||0))+' steps to go' : (lg.wa||0)<wg ? (wg-(lg.wa||0))+' more glasses of water' : !lg.wo && !sc.rest ? 'Workout left for today' : 'All done for today. Great work!';
        W.update({day:t,steps:lg.st||0,goal:g,water:lg.wa||0,wgoal:wg,score:sc.total,streak:si.n,next:next}).catch(function(){});
      }catch(e){}
    },now?0:800);
  }
  /* refresh steps a few seconds after the app opens */
  if(hcP()) setTimeout(function(){ hcSync(false); },2500);
  /* ---- the phone's step sensor (Android TYPE_STEP_COUNTER): counts only real walking steps,
         and steps taken while KDN is closed are added the next time it opens ---- */
  function ksP(){ return NATIVE && window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.KdnSteps; }
  function khwRe(){ if(curScreen==='s-result' && curTab==='steps') renderSteps(); }
  function khwSteps(r){
    if(!S || !r) return;
    var t = Math.round(r.total||0), boot = r.boot||0, st = S.ks || (S.ks = {}), d = 0;
    var rebooted = st.boot && Math.abs(boot - st.boot) > 120000;   /* the sensor restarts from 0 after a reboot */
    if(st.last!=null) d = rebooted ? t : t - st.last;
    /* the app was closed over midnight: these steps belong partly to yesterday. With Health Connect on, its exact daily totals
       fill both days, so nothing is added here (no double count); without it they go to today. */
    var lastDay = st.at ? dkey(new Date(st.at)) : null;
    if(lastDay && lastDay!==todayKey() && S.hc && S.hc.on) d = 0;
    if(!(d>0) || d>100000) d = 0;
    st.last = t; st.boot = boot; st.at = Date.now();
    if(d>0) addSteps(d); else lsSet(S);
    if(lastDay && lastDay!==todayKey() && typeof hcSync==='function') hcSync(false);
  }
  window.khwStart = function(ask){
    var P = ksP(); if(!P || KHW.busy) return; KHW.busy = 1;
    P.info().then(function(i){
      if(!i || !i.available){ KHW.avail = false; KHW.busy = 0; khwRe(); if(typeof motionAuto==='function') motionAuto(); return; }
      return (i.granted || !ask ? Promise.resolve(i) : P.requestAccess()).then(function(j){
        KHW.granted = !!(j && j.granted);
        if(!KHW.granted){ KHW.busy = 0; if(ask) toast('“Physical activity” was not allowed. Allow it for KDN in the phone settings to count steps.'); khwRe(); return; }
        if(!KHW.lis) KHW.lis = P.addListener('steps', khwSteps);
        return P.start().then(function(){ KHW.on = true; KHW.busy = 0; if(S){ S.motion = 'granted'; lsSet(S); } if(ask) toast('Step counting is on.'); khwRe(); });
      });
    }).catch(function(){ KHW.busy = 0; });
  };
  window.khwCard = function(){
    if(KHW.on) return '';
    return '<div class="mpcard"><div class="mph"><span class="mpdot"></span><b>Step counting is off</b></div><span>Allow “Physical activity” so KDN can use your phone’s own step sensor. It counts only real walking steps, not shaking or moving the phone, and keeps counting while KDN is closed.</span><button type="button" class="btn" data-st="motion">Allow step counting</button></div>';
  };
  if(ksP()) setTimeout(function(){ khwStart(false); },1500);
  /* ==== KDN ANDROID EXTRAS END ==== */
