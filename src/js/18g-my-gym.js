  /* ==== Member app: "My gym" ====
     A member joins their gym with the gym code (or the QR / WhatsApp link from the gym). The app makes a
     private token and sends it with the join request. When the gym approves the request in Gym Manager,
     the gym sends its details, the member's trainer and batch, and the workout and diet plan to that token.
     This page then shows the member's gym dashboard with two tabs: Workout plan and Diet plan. ==== */
  var MG = {tab:'ex', info:false, found:null, busy:false, msg:''};
  function mgTok(){ var a = new Uint8Array(14); crypto.getRandomValues(a); return Array.prototype.map.call(a,function(x){ return 'abcdefghijkmnpqrstuvwxyz23456789'.charAt(x%32); }).join('')+'m'; }
  function mgIc(p){ return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+p+'"/></svg>'; }
  function mgState(){ var o = gpGet(); if(!o || !o.code || !o.tok) return 'join'; if(o.data) return 'in'; if(o.pending || (o.req && !o.err)) return 'wait'; return o.req ? 'no' : 'join'; }
  function mgJoinHtml(note){
    var o = gpGet() || {}, code = MG.code || o.code || '', f = MG.found;
    var tr = MG.via==='tr', who = tr ? 'trainer' : 'gym';
    var h = tr
      ? '<div class="mg-hero"><span class="mg-k">KDN · My trainer</span><h2>Join your trainer</h2><p>Enter the code your trainer gave you. Your trainer approves you, then your workouts, diet, music and messages from your trainer show up here.</p></div>'
      : '<div class="mg-hero"><span class="mg-k">KDN · My gym</span><h2>Join your gym</h2><p>Enter the code your gym gave you, or scan the QR at the front desk. Your gym approves you, then your trainer, batch, workout and diet show up here.</p></div>';
    h += '<div class="mg-via" role="tablist" aria-label="How do you want to join?"><button type="button" role="tab" data-mg="via-gym" aria-selected="'+(!tr)+'">Join your gym with a code</button><button type="button" role="tab" data-mg="via-tr" aria-selected="'+tr+'">Join your trainer\'s code</button></div>';
    if(note) h += '<div class="mg-note">'+note+'</div>';
    h += '<div class="mg-card mg-lc"><h3>I have a code from my '+who+'</h3><p class="mg-fine" style="margin-top:0">Your '+who+' sends it on WhatsApp, like '+(tr?'ROHIT21':'CURL205')+'-K3M9X2P7QA.</p><label class="mg-l" for="mg-lc">Your login code</label><div class="mg-row"><input class="mg-in mg-code" id="mg-lc" maxlength="40" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="'+(tr?'TRAINERCODE':'GYMCODE')+'-XXXXXXXXXX" value="'+esc(MG.lc||'')+'"><button type="button" class="mg-btn ghost" data-mg="paste">Paste</button></div>'
      +'<button type="button" class="mg-btn gold wide" data-mg="login"'+(MG.lbusy?' disabled':'')+'>'+(MG.lbusy?'Checking…':'Log in to my '+who)+'</button>'+(MG.lmsg?'<div class="mg-err" role="alert">'+esc(MG.lmsg)+'</div>':'')+'</div>'
      +'<p class="mg-or"><span>New here? Join with a code</span></p>';
    h += '<div class="mg-card"><label class="mg-l" for="mg-code">'+(tr?'Trainer code':'Gym code')+'</label><div class="mg-row"><input class="mg-in mg-code" id="mg-code" maxlength="14" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="'+(tr?'e.g. RAHUL21':'e.g. CURL205')+'" value="'+esc(code)+'"><button type="button" class="mg-btn ghost" data-mg="find">Find</button></div>';
    if(f) h += '<div class="mg-found">'+mgIc('M5 12l5 5 9-10')+'<span><b>'+esc(f.name)+'</b>'+(f.city?'<small>'+esc(f.city)+'</small>':'')+'</span></div>'
      +'<label class="mg-l" for="mg-name">Your name</label><input class="mg-in" id="mg-name" maxlength="60" autocomplete="name" value="'+esc(MG.name||'')+'">'
      +'<label class="mg-l" for="mg-mob">Mobile number</label><input class="mg-in" id="mg-mob" type="tel" inputmode="numeric" maxlength="14" autocomplete="tel" placeholder="10-digit number" value="'+esc(MG.mob||'')+'">'
      +'<button type="button" class="mg-btn gold wide" data-mg="cont">Continue</button><p class="mg-fine">Next, a few questions about you, the same as the KDN app. Your answers go only to this '+who+'.</p>';
    if(MG.msg) h += '<div class="mg-err" role="alert">'+esc(MG.msg)+'</div>';
    return h+'</div>';
  }
  function mgWaitHtml(){
    var o = gpGet();
    return '<div class="mg-hero"><span class="mg-k">KDN · My gym</span><h2>'+esc(o.gym||'Your gym')+'</h2><p>Request sent'+(o.me?' as '+esc(o.me):'')+'.</p></div>'
      +'<div class="mg-card mg-wait"><div class="mg-pulse" aria-hidden="true">'+mgIc('M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z')+'</div><h3>Waiting for your gym to approve</h3><p>Your gym will see your request in KDN Gym Manager. As soon as they approve it, this page opens your gym dashboard by itself.</p>'
      +'<button type="button" class="mg-btn gold wide" data-mg="check">Check now</button><button type="button" class="mg-btn ghost wide" data-mg="reset">Use a different gym code</button></div>';
  }
  function mgInHtml(){
    var o = gpGet(), d = o.data || {}, me = d.me || {}, inf = d.info || {}, first = String(me.name||o.name||'').split(' ')[0], tr = o.kind==='tr';
    var card = function(ic,lbl,val,sub,extra){ return '<div class="mg-tile"><i>'+mgIc(ic)+'</i><span><small>'+lbl+'</small><b>'+val+'</b>'+(sub?'<em>'+sub+'</em>':'')+'</span>'+(extra||'')+'</div>'; };
    var h = '<div class="mg-hero in"><span class="mg-k">'+(tr?'My trainer':'My gym')+'</span><h2>'+esc(o.gym||d.gym||(tr?'Your trainer':'Your gym'))+'</h2>'+(inf.tag?'<p class="mg-tag">'+esc(inf.tag)+'</p>':'')+'<p>Welcome'+(first?', '+esc(first):'')+(me.no?' · Member no. '+esc(me.no):'')+'</p>'
      +'<button type="button" class="mg-about" data-mg="about" aria-expanded="'+(MG.info?'true':'false')+'">'+mgIc('M12 8h.01M11 12h1v5h1M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z')+(tr?'About trainer':'About gym')+'</button></div>';
    if(MG.info){
      var row = function(ic,t,href){ return href ? '<a class="mg-ir" href="'+href+'" target="_blank" rel="noopener">'+mgIc(ic)+'<span>'+esc(t)+'</span></a>' : '<div class="mg-ir">'+mgIc(ic)+'<span>'+esc(t)+'</span></div>'; };
      h += '<div class="mg-card mg-info">'+(inf.phone?row('M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2',inf.phone,'tel:'+String(inf.phone).replace(/[^\d+]/g,'')):'')
        +(inf.email?row('M3 6h18v12H3zM3 7l9 6 9-6',inf.email,'mailto:'+inf.email):'')
        +(inf.address?row('M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5',inf.address,'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent((o.gym||'')+' '+inf.address)):'')
        +(inf.hours?row('M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z',inf.hours):'')
        +(inf.about?'<p class="mg-ab">'+esc(inf.about)+'</p>':'')
        +(!inf.phone&&!inf.email&&!inf.address&&!inf.hours&&!inf.about?'<p class="mg-fine">Your gym has not added its contact details yet.</p>':'')+'</div>';
    }
    var memb = (me.plan||me.next) ? card('M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8','Membership',me.plan?esc(me.plan):'Member',me.next?'Next fee '+new Date(me.next).toLocaleDateString('en-IN',{day:'numeric',month:'short'}):'') : '';
    var attC = (me.att ? card('M5 4h14v16H5zM9 2v4M15 2v4M5 9h14M9 13l2 2 4-4','Attendance this month',esc(String(me.att.p))+' days at the gym',(me.att.x?me.att.x+' days off · ':'')+(me.att.last?'last visit '+new Date(me.att.last).toLocaleDateString('en-IN',{day:'numeric',month:'short'}):'')) : '');
    if(tr) h += '<div class="mg-tiles">'
      + card('M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0','Your trainer',esc(o.gym||'Your trainer'),inf.phone?esc(inf.phone):'', inf.phone?'<a class="mg-call" href="tel:'+esc(String(inf.phone).replace(/[^\d+]/g,''))+'" aria-label="Call your trainer">'+mgIc('M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2')+'</a>':'')
      + card('M4 6h16v14H4zM4 10h16M8 3v4M16 3v4','Your batch',me.batch?esc(me.batch):'Any time',d.days?'Train on '+esc(d.days):'')
      + card('M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z','Exercise timing',inf.hours?esc(inf.hours):'Ask your trainer','')
      + memb + attC
      + '</div>';
    else h += '<div class="mg-tiles">'
      + card('M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0','Assigned trainer',me.trainer?esc(me.trainer):'Not assigned yet',me.trainer?'':'Ask at the front desk', me.trainer&&me.tmob?'<a class="mg-call" href="tel:'+esc(String(me.tmob).replace(/[^\d+]/g,''))+'" aria-label="Call '+esc(me.trainer)+'">'+mgIc('M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2')+'</a>':'')
      + card('M4 6h16v14H4zM4 10h16M8 3v4M16 3v4','Your batch',me.batch?esc(me.batch):'Any time',d.days?'Train on '+esc(d.days):'')
      + card('M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z','Gym timings',inf.hours?esc(inf.hours):'Ask your gym','')
      + memb + attC
      + '</div>';
    var MSGIC = {track:'M4 20V10M10 20V4M16 20v-7M22 20H2', fee:'M6 21V5a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v16l-3-2-3 2-3-2zM9 9h6M9 13h4', plan:'M4 5h16v11H8l-4 4zM8 9h8M8 12.5h5'};
    if((d.msgs||[]).length) h += '<div class="mg-card mg-msgs"><h3>'+mgIc('M4 5h16v11H8l-4 4z')+'Messages from your '+(tr?'trainer':'gym')+'</h3>'+d.msgs.slice(0,3).map(function(m){ return '<div class="mg-msg"><i>'+mgIc(MSGIC[m.k]||MSGIC.plan)+'</i><span><b>'+esc(m.x)+'</b><small>'+(m.t?new Date(m.t).toLocaleString('en-IN',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'}):'')+'</small></span></div>'; }).join('')+'</div>';
    if(d.music) h += '<button type="button" class="mg-music" data-mg="music"><i>'+mgIc('M9 18V5l11-2v13M6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM17 19a3 3 0 1 0 0-6 3 3 0 0 0 0 6z')+'</i><span><small>Music from your trainer</small><b>'+esc(d.music)+'</b></span><em>Play</em></button>';
    /* the workout plan lives in the Workout tab (diet in the Diet tab), so here is just a button to it */
    h += '<button type="button" class="mg-wk" data-mg="wk"><i>'+mgIc('M6 8v8M18 8v8M3 10v4M21 10v4M6 12h12')+'</i><span><small>From your '+(tr?'trainer':'gym')+'</small><b>Workout plan</b></span><em>Open ›</em></button>';
    h += '<button type="button" class="mg-btn gold wide" data-mg="app">'+(typeof S!=='undefined' && S ? 'Open my fitness app' : 'Set up my fitness app')+'</button>';
    h += '<p class="mg-fine cen">Updated '+(o.at?new Date(o.at).toLocaleString('en-IN',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'}):'just now')+' · <button type="button" class="mg-link" data-mg="check">Refresh</button> · <button type="button" class="mg-link" data-mg="leave">'+(tr?'Leave this trainer':'Leave this gym')+'</button></p>';
    return h;
  }
  /* free for every member: Pain finder and Muscle explorer */
  function mgFreeHtml(){
    var o = gpGet()||{}, tr = o.kind==='tr', who = tr ? 'your trainer' : 'your gym';
    return '<div class="mg-free"><blockquote class="mg-q">“This is from '+who+', for every member.”</blockquote>'
      + '<button type="button" class="mg-ft" data-mg="pain"><i>'+mgIc('M12 21s-7-4.5-7-10a7 7 0 0 1 14 0c0 5.5-7 10-7 10zM12 8v4M12 15h.01')+'</i><span><b>Pain finder</b><small>Tap the muscle that hurts · recovery plan and exercises</small></span><em>›</em></button>'
      + '<button type="button" class="mg-ft" data-mg="muscles"><i>'+mgIc('M12 4a2 2 0 1 0 0 .01M8 8h8l-1 6 2 6M8 8l1 6-2 6M12 14v6')+'</i><span><b>Muscle explorer</b><small>See every muscle, what it does and how to train it</small></span><em>›</em></button></div>';
  }
  function mgPaint(){
    var r = $('mygymroot'); if(!r) return;
    var st = mgState();
    r.innerHTML = '<div class="mg">'+(st==='in' ? mgInHtml() : st==='wait' ? mgWaitHtml() : mgJoinHtml(st==='no' ? 'Your last request is no longer with the gym. Check the code with your gym and send it again.' : ''))+(st==='in' ? mgFreeHtml() : (typeof proPainHtml==='function' ? '<div class="mg-pain">'+proPainHtml('Free · New')+'</div>' : ''))+'</div>';
  }
  function mgPage(){ mgPaint(); var o = gpGet(); if(o && o.tok) gpLoad(true); }
  /* Home card for a member: their gym or trainer, what was sent today, and the newest message. Taps open My gym. */
  function mgHomeCard(){
    var o = (typeof gpGet==='function') ? gpGet() : null; if(!o || !o.code || !o.data) return '';
    var d = o.data, tr = o.kind==='tr', ex = (d.ex||[]).length, di = d.diet ? Object.keys(d.diet).filter(function(k){ return (d.diet[k]||[]).length; }).length : 0;
    var m = (d.msgs||[])[0], who = tr ? 'From your trainer' : 'From your gym';
    var bits = []; if(ex) bits.push(ex+' exercises'); if(di) bits.push('your diet');
    return '<button type="button" class="mg-home" data-mg="open"><span class="mg-home-t"><small>'+(tr?'My trainer':'My gym')+'</small><b>'+esc(o.gym||(tr?'Your trainer':'Your gym'))+'</b>'
      +'<em>'+(bits.length ? who+': '+bits.join(' and ') : who)+'</em></span><span class="mg-home-go" aria-hidden="true">›</span>'
      +(m ? '<span class="mg-home-m"><i aria-hidden="true"></i>'+esc(m.x)+'</span>' : '')+'</button>';
  }
  function mgOpen(){ var b = document.querySelector('[data-go="mygym"]'); if(b) b.click(); }
  function mgAfterLoad(c){
    if(c && c.data && !c.seen){ c.seen = Date.now(); gpSet(c); if(typeof toast==='function') toast('Welcome to '+(c.gym||'your gym')+'!'); mgOpen(); }
    if(typeof curScreen!=='undefined' && curScreen==='s-mygym') mgPaint();
    var mb = document.querySelector('#m-mygym b'); if(mb) mb.textContent = c && c.data ? (c.gym||'My gym') : 'My gym';
  }
  /* login code = GYMCODE-KEY (the key is the member's private token the gym made when it sent the invite) */
  function mgLogin(v){
    var inp = $('mg-lc'), raw = String(v || (inp ? inp.value : '') || '').trim(), m = raw.match(/([A-Za-z0-9]{4,14})\s*[-.]\s*([A-Za-z0-9]{10,24})/);
    MG.lc = raw.toUpperCase(); MG.lmsg = '';
    if(!m){ MG.lmsg = 'Check the code. It looks like CURL205-K3M9X2P7QA.'; mgPaint(); return; }
    var code = m[1].toUpperCase(), tok = m[2].toLowerCase(); MG.lbusy = true; mgPaint();
    fetch(JAPI,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({a:'plan-get',code:code,tok:tok})}).then(function(r){ return r.json(); }).then(function(r){
      MG.lbusy = false;
      if(r.ok){ gpSet({code:code, tok:tok, gym:r.gym, name:r.name, data:r.data, at:r.at, fetched:Date.now(), err:''}); MG.lc = ''; gpPaint(); mgAfterLoad(gpGet()); mgPaint(); if(typeof toast==='function') toast('Welcome to '+(r.gym||'your gym')+'!'); }
      else if(r.pending){ gpSet({code:code, tok:tok, req:Date.now(), pending:true}); mgPaint(); }
      else { MG.lmsg = 'This code is not active yet. Ask your gym to send the app invite again.'; mgPaint(); }
    }).catch(function(){ MG.lbusy = false; MG.lmsg = 'Could not check. Please check your internet.'; mgPaint(); });
  }
  function mgFind(){
    var inp = $('mg-code'), code = String(inp ? inp.value : '').toUpperCase().replace(/[^A-Z0-9]/g,'');
    MG.code = code; MG.msg = '';
    if(code.length<4){ MG.found = null; MG.msg = 'Enter the gym code (4 to 14 letters or numbers).'; mgPaint(); return; }
    fetch(JAPI+'?code='+encodeURIComponent(code)).then(function(r){ return r.json(); }).then(function(r){
      if(r.ok){ MG.found = {code:r.code, name:r.name, city:r.city||'', info:r.info||{}}; MG.code = r.code; } else { MG.found = null; MG.msg = r.error||'No gym has this code.'; }
      mgPaint(); var n = $('mg-name'); if(n && !n.value) n.focus();
    }).catch(function(){ MG.msg = 'Could not check. Please check your internet.'; mgPaint(); });
  }
  function mgSend(){
    var f = MG.found; if(!f) return;
    MG.name = ($('mg-name')||{}).value||''; MG.mob = ($('mg-mob')||{}).value||'';
    if(MG.name.trim().length<2){ MG.msg = 'Please write your name.'; mgPaint(); return; }
    if(MG.mob.replace(/\D/g,'').length<10){ MG.msg = 'Please write your 10-digit mobile number.'; mgPaint(); return; }
    var tok = mgTok(); MG.busy = true; MG.msg = ''; mgPaint();
    fetch(JAPI,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({a:'join',code:f.code,kind:'member',name:MG.name.trim(),mobile:MG.mob,note:'Joined from the KDN app',tok:tok})}).then(function(r){ return r.json(); }).then(function(r){
      MG.busy = false;
      if(r.ok){ gpSet({code:f.code, tok:tok, gym:r.gym||f.name, me:MG.name.trim(), req:Date.now(), pending:true}); MG.found = null; mgPaint(); }
      else { MG.msg = r.error||'Something went wrong.'; mgPaint(); }
    }).catch(function(){ MG.busy = false; MG.msg = 'Could not send. Please check your internet.'; mgPaint(); });
  }
  document.addEventListener('click',function(e){
    var b = e.target.closest && e.target.closest('[data-mg]'); if(!b) return;
    var a = b.getAttribute('data-mg');
    if(a==='find'){ e.preventDefault(); mgFind(); }
    else if(a==='send'){ e.preventDefault(); mgSend(); }
    else if(a==='cont'){ e.preventDefault(); mgFlowStart(); }
    else if(a==='via-gym' || a==='via-tr'){ e.preventDefault(); MG.via = a==='via-tr' ? 'tr' : 'gym'; MG.found = null; MG.msg = ''; MG.lmsg = ''; mgPaint(); }
    else if(a==='check'){ e.preventDefault(); gpLoad(true); if(typeof toast==='function') toast('Checking with your gym…'); }
    else if(a==='reset'){ e.preventDefault(); if(confirm('Cancel this request and use a different gym code?')){ gpSet(null); MG.found = null; mgPaint(); } }
    else if(a==='leave'){ e.preventDefault(); if(confirm('Leave this gym on this phone? Your plans from the gym will be removed from this app.')){ gpSet(null); MG.found = null; mgPaint(); gpPaint(); } }
    else if(a==='paste'){ e.preventDefault(); try{ navigator.clipboard.readText().then(function(t){ var m = String(t||'').match(/[A-Za-z0-9]{4,14}-[A-Za-z0-9]{10,24}/); MG.lc = m ? m[0].toUpperCase() : String(t||'').trim().slice(0,40); mgPaint(); }).catch(function(){ toast('Long-press the box and tap Paste.'); }); }catch(x){ toast('Long-press the box and tap Paste.'); } }
    else if(a==='login'){ e.preventDefault(); mgLogin(); }
    else if(a==='pain'){ e.preventDefault(); if(typeof pfOpen==='function') pfOpen(''); }
    else if(a==='muscles'){ e.preventDefault(); if(typeof mxOpen==='function') mxOpen(); }
    else if(a==='wk'){ e.preventDefault(); var nb = document.querySelector('.bnav [data-nav="ex"]'); if(nb) nb.click(); window.scrollTo(0,0); }
    else if(a==='app'){ e.preventDefault(); if(typeof S!=='undefined' && S && typeof openHome==='function') openHome(); else { show('s-intro'); } window.scrollTo(0,0); }
    else if(a==='music'){ e.preventDefault(); var mu = document.querySelector('[data-go="music"]'); if(mu) mu.click(); else show('s-music'); }
    else if(a==='open'){ e.preventDefault(); mgOpen(); }
    else if(a==='about'){ e.preventDefault(); MG.info = !MG.info; mgPaint(); }
    else if(a==='tab'){ e.preventDefault(); MG.tab = b.getAttribute('data-v')==='di' ? 'di' : 'ex'; mgPaint(); }
  });
  document.addEventListener('keydown',function(e){ if(e.key==='Enter' && e.target && e.target.id==='mg-code'){ e.preventDefault(); mgFind(); } if(e.key==='Enter' && e.target && e.target.id==='mg-lc'){ e.preventDefault(); mgLogin(); } });
  /* links: kdnfitness.com/?jg=CODE (from the gym QR or WhatsApp) opens Join with the code filled in; ?mygym=1 opens My gym */
  (function(){
    var q = new URLSearchParams(location.search), jg = q.get('jg'), my = q.get('mygym'), lc = q.get('lc');
    if(lc){ MG.lc = String(lc).toUpperCase().slice(0,40); my = '1'; setTimeout(function(){ mgLogin(MG.lc); },1500); }
    if(jg){ MG.code = String(jg).toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,14); }
    if(PVJ){ MG.via = PVJ; MG.found = PVJ==='tr' ? {code:'ROHIT21', name:'Rohit Verma', city:'Personal trainer · Gurugram', info:{phone:'98110 54321', email:'rohit.trainer@gmail.com', address:'Sector 56, Gurugram'}} : {code:'CURL205', name:'Curl Fitness', city:'Sector 14, Gurugram', info:{address:'SCO 21, Sector 14, Gurugram, Haryana', phone:'98100 12345', phone2:'0124 400 1234', email:'hello@curlfitness.in'}}; MG.code = MG.found.code; MG.name = 'Aarav Sharma'; MG.mob = '9800000000'; my = '1'; }
    if(jg || my){ try{ history.replaceState(null,'',location.pathname+location.hash); }catch(e){} setTimeout(function(){ mgOpen(); if(jg && mgState()==='join') mgFind(); },1200); }
    setTimeout(function(){ var o = gpGet(); if(o && o.tok && !o.data) gpLoad(true); mgAfterLoad(gpGet()); },2500);
    setInterval(function(){ var o = gpGet(); if(o && o.unsent){ mgFlowSend(); return; } if(o && o.tok && !o.data && !document.hidden) gpLoad(true); },60000);
  })();

  /* ==== Gym member plan (approved by the gym, no paid plan) ====
     The fitness app works as usual (home, steps, track, music), but the workout and diet show only what the
     trainer chose. Pro+, KDN AI, family, yoga, martial arts, dish guide and exercise library ask to upgrade. ==== */
  var MEMNAME = {'s-library':'The exercise library','s-foods':'The dish guide','s-yoga':'Yoga','s-senior':'Senior fitness','s-fight':'Martial arts','s-pro':'Pro+','s-ai':'KDN AI','s-family':'The family tracker','s-health':'My health','s-trainer':'Trainer tools','streak':'Badges, challenges and reminders'};
  function kMemLock(id){
    var o = gpGet() || {}, gym = o.gym || 'your gym', what = MEMNAME[id] || 'This feature';
    var old = document.getElementById('kmemlock'); if(old) old.remove();
    var d = document.createElement('div'); d.id = 'kmemlock'; d.className = 'kml'; d.setAttribute('role','dialog'); d.setAttribute('aria-modal','true'); d.setAttribute('aria-label','Upgrade needed');
    d.innerHTML = '<div class="kml-c"><div class="kml-ic" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg></div>'
      +'<h3>Upgrade to unlock</h3><p>Right now you are using <b>'+esc(gym)+'’s member plan</b>. '+esc(what)+' is not part of it.</p>'
      +'<p>To get it, take the <b>Individual</b> or <b>Pro+</b> plan separately. Anything your trainer adds for you (workout, diet, yoga) still shows up free.</p>'
      +'<button type="button" class="kml-b gold" data-kml="plans">See plans</button><button type="button" class="kml-b" data-kml="x">Not now</button></div>';
    document.body.appendChild(d);
    d.addEventListener('click',function(e){ var b = e.target.closest('[data-kml]'); if(e.target===d || (b && b.getAttribute('data-kml')==='x')){ d.remove(); return; } if(b){ d.remove(); payWant = ''; show('s-pay'); } });
  }
  function memPlanHtml(kind,r){
    var o = gpGet() || {}, d = o.data || {}, gym = o.gym || 'your gym', dt = new Date();
    var h = '<div class="tfy"><small>'+esc(dt.toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'}))+'</small><h2>'+(kind==='ex' ? 'Your exercise plan' : 'Your diet plan')+'</h2></div>';
    var body = kind==='ex' ? gpExHtml() : gpDietHtml();
    if(kind==='diet' && r && body) h += '<div class="wohero"><small>Your daily target</small><h3>'+fmt(Math.round(r.target))+' kcal'+(r.protein?' · '+Math.round(r.protein)+' g protein':'')+'</h3><p class="mem-sub">Your trainer plans your meals around this.</p></div>';
    if(kind==='ex' && (d.days || (d.me && d.me.trainer))) h += '<div class="wohero"><small>'+(d.me && d.me.trainer ? 'Trainer · '+esc(d.me.trainer) : 'Your plan')+'</small><h3>'+(d.days ? 'Train on '+esc(d.days) : 'Your trainer’s plan')+'</h3>'+(d.me && d.me.batch ? '<p class="mem-sub">Batch: '+esc(d.me.batch)+'</p>' : '')+'</div>';
    var tr = o.kind==='tr', what = kind==='ex' ? 'an exercise plan' : 'a diet plan';
    var line = tr ? 'Your trainer '+esc(gym)+' has not shared '+what+' with you yet.' : esc(gym)+' has not shared '+what+' with you yet.';
    var sub = (o.pending ? (tr ? 'Your details are with your trainer. ' : 'Your details are with your gym. ') : '')+(kind==='ex' ? 'Your exercises' : 'Your meals')+' show up here by themselves as soon as '+(tr ? 'your trainer' : 'your gym')+' shares them.';
    h += body || '<div class="mg-empty mem-empty"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+(kind==='ex'?'M6 8v8M18 8v8M3 10v4M21 10v4M6 12h12':'M5 11h14a7 7 0 0 1-14 0zM8 11V7M12 11V5M16 11V7')+'"/></svg><b>'+line+'</b><span>'+sub+'</span></div>';
    return h+'<p class="foot wofoot">Plans come from '+(o.kind==='tr'?'your trainer':esc(gym))+'. Ask '+(o.kind==='tr'?'them':'your trainer')+' to change anything.</p>';
  }


  /* member with nothing shared yet: Track shows no auto-made targets, only that the plan is on its way */
  function memNone(){ if(!(typeof isMem==='function' && isMem())) return false; try{ return !(gpExHtml() || gpDietHtml()); }catch(e){ return true; } }
  function memTrackHtml(){
    var o = gpGet() || {}, gym = o.gym || 'your gym', tr = o.kind==='tr', dt = new Date();
    var line = tr ? 'Your trainer '+esc(gym)+' has not shared your plan with you yet.' : esc(gym)+' has not shared your plan with you yet.';
    return '<div class="tfy"><small>'+esc(dt.toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'}))+'</small><h2>Your tracker</h2></div>'
      +'<div class="mg-empty mem-empty"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19V5M4 19h16M7 15l4-4 3 3 5-6"/></svg><b>'+line+'</b><span>Your daily targets, meals and workouts show up here once '+(tr ? 'your trainer' : 'your gym')+' gives them to you.</span></div>'
      +'<p class="foot wofoot">Your steps still count in Steps.</p>';
  }

  /* ==== Joining with a gym or trainer code (no plan bought) ====
     Code → name and mobile → the same plan questions and review as the KDN app → Submit.
     On Submit the answers go to the gym (or trainer) as a join request with every detail in it, and the
     member lands on the fitness home on the gym's member plan: 3D body model on top, gym or trainer card
     below, diet and exercise wait for the gym, Pro+ shows with every option locked. ==== */
  function mgFlowStart(){
    var f = MG.found; if(!f) return;
    MG.name = ($('mg-name')||{}).value||''; MG.mob = ($('mg-mob')||{}).value||'';
    if(MG.name.trim().length<2){ MG.msg = 'Please write your name.'; mgPaint(); return; }
    if(MG.mob.replace(/\D/g,'').length<10){ MG.msg = 'Please write your 10-digit mobile number.'; mgPaint(); return; }
    MG.msg = '';
    MG.flow = {code:f.code, gym:f.name, city:f.city||'', info:f.info||{}, via:MG.via==='tr'?'tr':'gym', me:MG.name.trim(), mob:MG.mob.replace(/[^\d+]/g,'')};
    var base = (typeof S!=='undefined' && S) ? clone(S) : {name:''}; base.name = MG.flow.me;
    try{ fillForm(base); }catch(e){}
    mgHint(true);
    if(typeof kQuick==='function') kQuick(false);
    show('s-form'); goStep(0); window.scrollTo(0,0);
  }
  /* the line above the questions: says where the answers go while joining */
  function mgHint(on){
    var hn = document.querySelector('#s-form .fhead .hint'); if(!hn) return;
    if(!hn.getAttribute('data-orig')) hn.setAttribute('data-orig', hn.textContent);
    hn.textContent = on && MG.flow ? 'Your answers go only to '+(MG.flow.via==='tr' ? 'your trainer, '+MG.flow.gym : MG.flow.gym)+'.' : hn.getAttribute('data-orig');
  }
  function mgLbl(k,v){ var r = document.querySelector('#s-form input[name='+k+'][value="'+v+'"]'), sp = r && r.parentNode && r.parentNode.querySelector('span'); if(!sp) return v||''; var t = sp.firstChild && sp.firstChild.nodeType===3 ? sp.firstChild.nodeValue : sp.textContent; return String(t).replace(/\s+/g,' ').trim(); }
  function mgNote(d){
    var ft = d.height>0 ? (function(t){ var a = Math.floor(t/12); return a+' ft '+Math.round(t-a*12)+' in'; })(d.height/2.54) : '';
    var bits = [
      'Goal: '+goalLine(d),
      [d.weight>0?d.weight+' kg':'', ft, d.age>0?d.age+' yrs':'', d.gender?mgLbl('gender',d.gender):''].filter(Boolean).join(', '),
      d.diet ? 'Food: '+mgLbl('diet',d.diet) : '',
      d.loc ? 'Workout: '+[mgLbl('loc',d.loc), d.level?mgLbl('level',d.level):'', d.days?d.days+' days a week':''].filter(Boolean).join(', ') : '',
      d.budget ? 'Food budget: '+mgLbl('budget',d.budget).replace(/\s*·.*$/,'') : '',
      (d.prefs && d.prefs.allergy && d.prefs.allergy.length) ? 'Allergies: '+d.prefs.allergy.join(', ') : '',
      'WhatsApp: '+(MG.flow ? MG.flow.mob : ''),
      'Joined from the KDN app'+(MG.flow && MG.flow.via==='tr' ? ' with your trainer code' : ' with your gym code')
    ];
    var pf = {}; ['gender','age','weight','height','diet','goal','amt','loc','level','days','budget'].forEach(function(k){ if(d[k]!=null && d[k]!=='') pf[k] = typeof d[k]==='number' ? Math.round(d[k]*10)/10 : String(d[k]).slice(0,12); });
    var tag = ' · #KDN'+JSON.stringify(pf);
    return bits.filter(Boolean).join(' · ').slice(0,1190-tag.length)+tag;
  }
  /* called by Submit on the review screen, before the home opens */
  function mgFlowSubmit(d){
    var fl = MG.flow; if(!fl) return;
    MG.flow = null;
    mgHint(false);
    var pv = !!PVJ, o = {code:fl.code, tok:pv?'previewtoken00m':mgTok(), gym:fl.gym, me:fl.me, kind:fl.via, info:fl.info||{}, city:fl.city, req:Date.now(), pending:true, unsent:!pv, note:mgNote(d), mob:fl.mob};
    if(pv) o.pv = 1;
    gpSet(o);
    if(!pv) mgFlowSend();
  }
  function mgFlowSend(){
    var o = gpGet(); if(!o || !o.unsent || o.pv || MG.sending) return;
    MG.sending = true;
    fetch(JAPI,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({a:'join',code:o.code,kind:'member',name:o.me||'Member',mobile:o.mob||'',note:o.note||'',tok:o.tok})}).then(function(r){ return r.json(); }).then(function(r){
      MG.sending = false; var c = gpGet(); if(!c || c.tok!==o.tok) return;
      if(r.ok){ c.unsent = false; if(r.gym) c.gym = r.gym; gpSet(c); if(typeof toast==='function') toast('Your details are with '+(c.kind==='tr'?'your trainer':(c.gym||'your gym'))+'.'); }
      else if(r.error){ c.sendErr = r.error; gpSet(c); }
    }).catch(function(){ MG.sending = false; });
  }
  /* home card for a member: the gym's (or trainer's) card, like the one the owner sees on Gym Manager */
  function mgMemCard(){
    var o = gpGet(); if(!o || !o.code) return '';
    var tr = o.kind==='tr', d = o.data || {}, inf = Object.assign({}, o.info||{}, d.info||{}), name = o.gym || d.gym || (tr?'Your trainer':'Your gym');
    var ic = function(p){ return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+p+'"/></svg>'; };
    var tel = function(n){ return 'tel:'+String(n).replace(/[^\d+]/g,''); };
    var adr = String(inf.address||'').trim(), ph = String(inf.phone||'').trim(), ph2 = String(inf.phone2||'').trim(), em = String(inf.email||'').trim();
    var rows = (adr?'<span class="mgc-li">'+ic('M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5')+'<b>'+esc(adr)+'</b></span>':'')
      +((ph||ph2)?'<span class="mgc-li">'+ic('M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2')+'<b>'+(ph?'<a href="'+tel(ph)+'">'+esc(ph)+'</a>':'')+(ph&&ph2?'<i class="mgc-dot" aria-hidden="true"></i>':'')+(ph2?'<a href="'+tel(ph2)+'">'+esc(ph2)+'</a>':'')+'</b></span>':'')
      +(em?'<span class="mgc-li">'+ic('M3 6h18v12H3zM3 7l9 6 9-6')+'<b><a href="mailto:'+esc(em)+'">'+esc(em)+'</a></b></span>':'');
    if(!rows) rows = '<span class="mgc-li dim">'+ic('M12 8h.01M11 12h1v5h1M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z')+'<b>'+(tr?'Your trainer':'Your gym')+' has not added contact details yet.</b></span>';
    var st = o.data ? (tr?'Your trainer':'Member') : 'Request sent';
    return '<div class="mgc'+(tr?' tr':'')+'"><i class="mgc-db" aria-hidden="true"></i><span class="mgc-k">'+(tr?'Your trainer':'Your gym')+'<em class="'+(o.data?'on':'')+'">'+st+'</em></span>'
      +'<span class="mgc-nm'+(name.length>26?' xl':name.length>16?' lg':'')+'"><i aria-hidden="true"></i><b>'+esc(name)+'</b><i aria-hidden="true"></i></span>'
      +'<div class="mgc-in">'+rows+'</div>'
      +'<div class="mgc-ft"><img class="mgc-kdn" src="assets/kdn-logo-240.webp" alt="KDN" width="240" height="80"><button type="button" class="mgc-go" data-mg="open">'+(tr?'My trainer':'My gym')+' ›</button></div></div>';
  }
  /* Pro+ for a member: every option shows, each with a lock, and none opens */
  function memProLock(el){
    if(!el || !(typeof isMem==='function' && isMem())) { if(el) el.classList.remove('memlk'); return; }
    el.classList.add('memlk');
    var lk = '<i class="prlk" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg></i>';
    Array.prototype.forEach.call(el.querySelectorAll('button,a,[data-pro],[data-coach]'),function(b){ if(b.querySelector('.prlk') || b.closest('.prpain')) return; b.classList.add('islk'); b.setAttribute('aria-disabled','true'); b.insertAdjacentHTML('beforeend',lk); Array.prototype.forEach.call(b.querySelectorAll('.prgo,.pcgo'),function(g){ g.textContent = 'Locked'; }); });
    var bd = el.querySelector('.prh-badge'); if(bd) bd.textContent = 'Locked';
    var sm = el.querySelector('.prt-tx small'); if(sm) sm.textContent = 'Not part of your '+((gpGet()||{}).kind==='tr'?'trainer':'gym')+' member plan';
  }
  document.addEventListener('click',function(e){
    var h = e.target.closest && e.target.closest('#prohub'); if(!h || !h.classList.contains('memlk')) return;
    if(!e.target.closest('button,a,[data-pro],[data-coach],label,input') || e.target.closest('.prpain')) return;  /* the pain finder stays open for gym and trainer members */
    e.preventDefault(); e.stopPropagation(); if(e.stopImmediatePropagation) e.stopImmediatePropagation();
    if(typeof buzz==='function') buzz();
    if(typeof toast==='function') toast('Locked. Pro+ is not part of your '+((gpGet()||{}).kind==='tr'?'trainer':'gym')+' member plan.');
  },true);

  /* tapping a locked preview card in the libraries asks to upgrade */
  document.addEventListener('click',function(e){ var k = e.target.closest && e.target.closest('.kmlk'); if(!k) return; e.preventDefault(); e.stopPropagation(); if(typeof kMemLock==='function') kMemLock(k.getAttribute('data-kmlk')); },true);
