  /* ---------- KDN AI for gym owners ----------
     Home card: chips, text box, mic and a Show chat button. The conversation lives in a pop-up
     (show / hide). Voice in (mic) and voice out (speaker toggle). It can also do things in the app:
     the server answers with an action, and we run it here or open the right form, filled in. */
  var GAI = {msgs:[], busy:false, open:false, voice:true, mic:false};
  try{ var gaiS = JSON.parse(localStorage.getItem('kdn.gai')||'{}'); if(Array.isArray(gaiS.m)) GAI.msgs = gaiS.m.slice(-20); if(gaiS.v===false) GAI.voice = false; }catch(e){}
  function gAiStore(){ try{ localStorage.setItem('kdn.gai',JSON.stringify({m:GAI.msgs.slice(-20).map(function(m){ return {who:m.who,t:m.t}; }),v:GAI.voice})); }catch(e){} }
  var GAI_CHIPS = [
    ['Who has fees due?','किसकी फीस बाकी है?'],
    ['How is this month going?','इस महीने का हिसाब बताओ'],
    ['Write a fee reminder message','फीस रिमाइंडर मैसेज लिखो'],
    ['Add a new member','नया मेंबर जोड़ो'],
    ['Open reminders','रिमाइंडर खोलो'],
    ['How do I get more members?','नए मेंबर कैसे बढ़ाऊं?']
  ];
  var GAI_SPARK = '<svg viewBox="0 0 24 24"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/></svg>';
  var GAI_MIC = '<svg viewBox="0 0 24 24"><path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
  var GAI_SEND = '<svg viewBox="0 0 24 24"><path d="M4 12l16-8-6 16-2.5-6.5z"/></svg>';
  var GAI_SPK = '<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4zM16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/></svg>';
  var GAI_MUTE = '<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4zM17 9l5 6M22 9l-5 6"/></svg>';
  function gAiHi(){ try{ return typeof kLang==='function' && kLang()==='hi'; }catch(e){ return false; } }

  function gAiCtx(){
    var o = {};
    try{
      var today = gK(gToday()), mk = gMk();
      o.gym = G.gym.name; o.area = G.gym.address ? String(G.gym.address).split(',').slice(-2).join(',').trim() : '';
      o.hours = G.gym.hours || ''; o.today = today; o.code = G.gym.code || '';
      o.members = G.members.length;
      var exp = G.members.filter(function(m){ return gOk(m.next) && gDue(m.next).dd < 0; });
      o.expired = exp.length; o.active = G.members.length - exp.length;
      o.inToday = (G.att[today]||[]).length;
      var due = G.members.filter(function(m){ return gPayable('members',m) && gOk(m.next) && gDue(m.next).dd<=0; }).sort(function(a,b){ return gD(a.next)-gD(b.next); });
      o.dueN = due.length; o.dueAmt = due.reduce(function(t,m){ return t+(m.fee||0); },0);
      o.dueList = due.slice(0,12).map(function(m){ return m.name+' ₹'+(m.fee||0)+' '+gFmt(m.next); }).join('; ');
      var soon = G.members.filter(function(m){ if(!gOk(m.next)) return false; var d = gDue(m.next).dd; return d>0 && d<=7; });
      o.soon = soon.length ? soon.length+' ('+soon.slice(0,8).map(function(m){ return m.name+' '+gFmt(m.next); }).join('; ')+')' : '0';
      var bd = G.members.filter(function(m){ return gOk(m.dob) && m.dob.slice(5)===today.slice(5); });
      o.bday = bd.length ? bd.map(function(m){ return m.name; }).join(', ') : '';
      o.risk = typeof zRisk==='function' ? zRisk().length : '';
      o.plans = gPlansList().map(function(p){ return p.name+' '+p.months+'m ₹'+(p.price||0); }).join('; ');
      o.trainers = G.trainers.length; o.staff = G.employees.length;
      o.leads = (G.leads||[]).filter(function(l){ return l.status==='open'; }).length;
      var f = gFin(mk); o.income = f.col; o.salaries = f.sal; o.expenses = f.exp; o.profit = f.profit;
      var d = gToday(), lm = gK(new Date(d.getFullYear(), d.getMonth()-1, 1)).slice(0,7); o.lastIncome = gFin(lm).col;
      o.names = G.members.slice(0,80).map(function(m){ return m.name; }).join(', ');
    }catch(e){}
    return o;
  }

  /* ---------- home card ---------- */
  function gAiHtml(){
    var hi = gAiHi(), n = GAI.msgs.length;
    var h = '<div class="gsec gsec-ai"><div class="gai" id="gai">';
    h += '<div class="gai-h"><i class="gai-ic" aria-hidden="true">'+GAI_SPARK+'</i><div class="gai-tt"><b>KDN AI</b><small>Speak or type · your gym assistant</small></div>';
    h += '<button type="button" class="gai-show" data-gai="show">'+(n?'Show chat <em>'+Math.ceil(n/2)+'</em>':'Show chat')+'</button></div>';
    h += '<div class="gai-mid" aria-hidden="true">'+GAI_SPARK+'</div>'+gAiForm('gai-in');
    setTimeout(gTopH,0); setTimeout(gTopH,450);
    return h+'</div></div>';
  }
  function gAiChips(hi){ return '<div class="gai-chips">'+GAI_CHIPS.map(function(c){ var q = hi?c[1]:c[0]; return '<button type="button" data-gai="chip" data-q="'+esc(q)+'">'+esc(q)+'</button>'; }).join('')+'</div>'; }
  function gAiForm(id){
    var mic = (window.SpeechRecognition || window.webkitSpeechRecognition || (typeof NATIVE!=='undefined' && NATIVE)) ? '<button type="button" class="gai-mic'+(GAI.mic?' on':'')+'" data-gai="mic" aria-label="Speak">'+GAI_MIC+'</button>' : '';
    return '<form class="gai-f" data-gai="form" autocomplete="off"><input id="'+id+'" type="text" enterkeyhint="send" maxlength="500" placeholder="Ask or tell KDN AI…" aria-label="Ask KDN AI">'+mic+'<button type="submit" class="gai-go" aria-label="Send">'+GAI_SEND+'</button></form>';
  }

  /* ---------- pop-up conversation ---------- */
  function gAiMsgHtml(m,i){
    var h = '<div class="gai-m '+(m.who==='u'?'u':'a')+'">'+(m.who==='u'?'':'<i class="gai-ic sm" aria-hidden="true">'+GAI_SPARK+'</i>')+'<div class="gai-b"><p>'+esc(m.t).replace(/\n+/g,'<br>')+'</p>';
    if(m.btns && m.btns.length) h += '<div class="gai-acts">'+m.btns.map(function(b,j){ return '<button type="button" class="'+(b.ghost?'ghost':'')+'" data-gai="act" data-i="'+i+'" data-j="'+j+'">'+esc(b.l)+'</button>'; }).join('')+'</div>';
    return h+'</div></div>';
  }
  function gAiPop(on){
    GAI.open = on; var p = document.getElementById('gai-pop');
    if(!on){ if(p){ p.classList.add('out'); setTimeout(function(){ if(p.parentNode) p.parentNode.removeChild(p); },180); } document.documentElement.classList.remove('gai-lock'); try{ speechSynthesis.cancel(); }catch(e){} gAiCardCount(); return; }
    if(!p){
      p = document.createElement('div'); p.id = 'gai-pop'; p.className = 'gai-pop'; p.setAttribute('role','dialog'); p.setAttribute('aria-label','KDN AI chat');
      p.innerHTML = '<div class="gai-sheet"><div class="gai-ph"><i class="gai-ic" aria-hidden="true">'+GAI_SPARK+'</i><div class="gai-tt"><b>KDN AI</b><small>'+esc((G&&G.gym&&G.gym.name)||'Gym')+' assistant</small></div>'
        +'<button type="button" class="gai-ib" data-gai="voice" aria-label="Voice replies">'+(GAI.voice?GAI_SPK:GAI_MUTE)+'</button>'
        +'<button type="button" class="gai-hide" data-gai="hide">Hide</button></div>'
        +'<div class="gai-log" id="gai-log"></div>'+gAiChips(gAiHi())+gAiForm('gai-pin')+'</div>';
      document.body.appendChild(p);
      p.addEventListener('click',function(e){ if(e.target===p) gAiPop(false); });
    }
    document.documentElement.classList.add('gai-lock'); gAiRedraw();
  }
  function gAiCardCount(){ var b = document.querySelector('#gai [data-gai="show"]'); if(b){ var n = GAI.msgs.length; b.innerHTML = n?'Show chat <em>'+Math.ceil(n/2)+'</em>':'Show chat'; } }
  function gAiRedraw(){
    gAiCardCount();
    var l = document.getElementById('gai-log'); if(!l) return;
    l.innerHTML = (GAI.msgs.length ? '' : '<p class="gai-hi">Hi! Ask about fees, members, money or growth — or tell me what to do and I’ll do it.</p>')
      + GAI.msgs.map(gAiMsgHtml).join('')
      + (GAI.busy ? '<div class="gai-m a"><i class="gai-ic sm" aria-hidden="true">'+GAI_SPARK+'</i><div class="gai-b"><p class="gai-dots"><span></span><span></span><span></span></p></div></div>' : '');
    l.scrollTop = l.scrollHeight;
  }
  function gAiSay(t,btns){ GAI.msgs.push({who:'a',t:t,btns:btns||null}); if(GAI.msgs.length>30) GAI.msgs.splice(0,2); gAiStore(); gAiRedraw(); }

  /* ---------- ask ---------- */
  function gAiAsk(q){
    q = String(q||'').trim(); if(!q || GAI.busy) return;
    if(!GAI.open) gAiPop(true);
    GAI.msgs.push({who:'u',t:q}); GAI.busy = true; gAiStore(); gAiRedraw();
    var hist = []; for(var i=0;i+1<GAI.msgs.length-1;i++){ if(GAI.msgs[i].who==='u' && GAI.msgs[i+1].who==='a') hist.push({u:GAI.msgs[i].t,a:GAI.msgs[i+1].t}); }
    var done = function(t,act){
      GAI.busy = false; var btns = act ? gAiAct(act) : null; gAiSay(t,btns);
      if(GAI.voice && typeof aiSpeak==='function') aiSpeak(String(t).replace(/•/g,''),/[ऀ-ॿ]/.test(t));
    };
    if(navigator.onLine===false){ done('You are offline. Connect to the internet and ask again.'); return; }
    var pro = false; try{ pro = typeof planOn==='function' && planOn('pro'); }catch(e){}
    fetch(kApi('/api/ai/chat'),{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({mode:'gym',q:q,hist:hist.slice(-6),ctx:gAiCtx(),pro:pro})})
      .then(function(r){ return r.json().then(function(o){ return {s:r.status,o:o||{}}; }); })
      .then(function(x){
        if(x.s===429){ done('You have asked a lot today. Let’s continue tomorrow.'); return; }
        var a = String(x.o.a||'').trim(); done(a || 'KDN AI is busy right now. Please try again in a moment.', x.o.act||null);
      })
      .catch(function(){ done('KDN AI could not connect. Please try again.'); });
  }

  /* ---------- actions ---------- */
  var GAI_TABS = {home:1,members:1,trainers:1,money:1,more:1,att:1,rem:1,leads:1,plans:1,offers:1,equip:1,cctv:1,site:1,join:1,rep:1,cls:1,pt:1,store:1,lock:1,pass:1,satt:1,eng:1,bc:1,kiosk:1,settings:1};
  function gAiNorm(s){ return String(s||'').toLowerCase().replace(/[^a-z0-9ऀ-ॿ ]/g,' ').replace(/\s+/g,' ').trim(); }
  function gAiFind(name,list){
    var n = gAiNorm(name); list = list || G.members; if(!n) return [];
    var ex = list.filter(function(m){ return gAiNorm(m.name)===n; }); if(ex.length) return ex;
    var st = list.filter(function(m){ return gAiNorm(m.name).indexOf(n)===0; }); if(st.length) return st;
    var w = n.split(' ');
    return list.filter(function(m){ var mn = gAiNorm(m.name); return w.every(function(x){ return mn.indexOf(x)>=0; }); });
  }
  /* run an app action through the gym's own buttons, so every check and screen stays the same */
  function gAiClick(attrs){
    var root = document.getElementById('gymroot'); if(!root) return;
    var b = document.createElement('button'); b.type = 'button'; b.hidden = true;
    Object.keys(attrs).forEach(function(k){ b.setAttribute(k,attrs[k]); });
    root.appendChild(b); b.click(); if(b.parentNode) b.parentNode.removeChild(b);
  }
  function gAiFill(map){
    setTimeout(function(){
      Object.keys(map).forEach(function(id){
        var v = map[id], el = document.getElementById(id); if(!el || v===undefined || v===null || v==='') return;
        if(el.tagName==='SELECT'){ var opt = [].slice.call(el.options).filter(function(o){ return o.value===v || gAiNorm(o.textContent).indexOf(gAiNorm(v))>=0; })[0]; if(!opt) return; el.value = opt.value; }
        else el.value = v;
        el.dispatchEvent(new Event('input',{bubbles:true})); el.dispatchEvent(new Event('change',{bubbles:true}));
      });
    },120);
  }
  function gAiPlan(p){
    if(!p) return ''; var n = gAiNorm(p), L = gPlansList();
    var m = L.filter(function(x){ return gAiNorm(x.name).indexOf(n)>=0 || n.indexOf(gAiNorm(x.name))>=0; })[0];
    if(!m){ var mo = /year|sal|12/.test(n)?12:/half|6|chhe|chh/.test(n)?6:/quart|3|teen/.test(n)?3:/month|mahin|1/.test(n)?1:0; if(mo) m = L.filter(function(x){ return +x.months===mo; })[0]; }
    return m ? m.id : '';
  }
  var GAI_RUN = [];
  function gAiGo(fn){ gAiPop(false); setTimeout(fn,200); }
  /* returns buttons for the chat (or null). Opening and safe steps run straight away. */
  function gAiAct(a){
    if(!a || typeof a!=='object' || gS.view!=='dash') return null;
    var d = String(a.do||''), hi = gAiHi(), btn = function(l,fn,ghost){ GAI_RUN.push(fn); return {l:l,f:GAI_RUN.length-1,ghost:!!ghost}; };
    var who = function(fn,label){
      var L = gAiFind(a.name);
      if(!a.name || !L.length){ return [btn(hi?'मेंबर देखें':'Find in Members',function(){ gAiGo(function(){ gAiClick({'data-g':'tab','data-t':'members'}); }); },true)]; }
      return L.slice(0,4).map(function(m){ return btn(label+' · '+m.name,function(){ gAiGo(function(){ fn(m); }); }); });
    };
    if(d==='open' && GAI_TABS[a.tab]){ gAiGo(function(){ gAiClick({'data-g':'tab','data-t':a.tab}); }); return null; }
    if(d==='lock'){ gAiGo(function(){ gAiClick({'data-g':'lock'}); }); return null; }
    if(d==='bill'){ gAiGo(function(){ gAiClick({'data-g':'b-new'}); }); return null; }
    if(d==='add_member'){
      gAiGo(function(){ gAiClick({'data-g':'add','data-k':'members'}); gAiFill({'gf-name':a.name,'gf-mob':a.mobile,'gf-join':a.join,'gf-plan':gAiPlan(a.plan)}); setTimeout(function(){ gAiFill({'gf-fee':a.fee>0?String(Math.round(a.fee)):''}); },200); });
      return null;
    }
    if(d==='add_staff'){
      var k = /employ|staff|recep|clean/.test(String(a.kind||''))?'employees':'trainers';
      gAiGo(function(){ gAiClick({'data-g':'add','data-k':k}); gAiFill({'gf-name':a.name,'gf-mob':a.mobile,'gf-sal':a.salary>0?String(Math.round(a.salary)):''}); });
      return null;
    }
    if(d==='add_expense'){
      gAiGo(function(){ gAiClick({'data-g':'x-new','data-p':'exp-form'}); gAiFill({'xf-amt':a.amount>0?String(Math.round(a.amount)):'','xf-cat':a.category,'xf-note':a.note,'xf-d':a.date}); });
      return null;
    }
    if(d==='add_enquiry'){
      gAiGo(function(){ gAiClick({'data-g':'x-new','data-p':'lead-form'}); gAiFill({'xf-name':a.name,'xf-mob':a.mobile,'xf-note':a.note}); });
      return null;
    }
    if(d==='checkin') return who(function(m){ gCheckin(m.id); },hi?'चेक-इन':'Check in');
    if(d==='fee_paid') return who(function(m){ gMarkPaid('members',m.id); },hi?'फीस मिली':'Fee received');
    if(d==='renew') return who(function(m){ gRenew(m.id); },hi?'रिन्यू':'Renew');
    if(d==='whatsapp'){
      var L2 = gAiFind(a.name).filter(function(m){ return m.mobile; }), msg = String(a.message||'');
      if(!L2.length) return msg ? [btn(hi?'मैसेज कॉपी करें':'Copy message',function(){ try{ navigator.clipboard.writeText(msg); toast('Copied.'); }catch(e){} })] : null;
      return L2.slice(0,3).map(function(m){ return btn('WhatsApp · '+m.name,function(){ window.open(gWa(m.mobile,msg),'_blank'); }); });
    }
    return null;
  }

  /* ---------- voice in ---------- */
  function gAiMic(btn){
    if(GAI.mic){ try{ kListen.r && kListen.r.stop(); }catch(e){} return; }
    var lang = gAiHi() ? 'hi-IN' : 'en-IN';
    if(typeof kListen!=='function'){ toast('Voice is not available here. Please type.'); return; }
    try{ speechSynthesis.cancel(); }catch(e){}
    GAI.mic = true; document.querySelectorAll('.gai-mic').forEach(function(b){ b.classList.add('on'); });
    var inp = btn && btn.closest('form') && btn.closest('form').querySelector('input'); if(inp) inp.placeholder = gAiHi()?'बोलिए…':'Listening…';
    var stop = function(){ GAI.mic = false; document.querySelectorAll('.gai-mic').forEach(function(b){ b.classList.remove('on'); }); if(inp) inp.placeholder = 'Ask or tell KDN AI…'; };
    kListen(lang,function(t){ stop(); gAiAsk(t); },function(msg){ stop(); toast(msg); });
    setTimeout(function(){ if(GAI.mic) stop(); },15000);
  }

  /* ---------- events ---------- */
  document.addEventListener('click',function(e){
    var b = e.target.closest && e.target.closest('[data-gai]'); if(!b || b.tagName==='FORM') return;
    var a = b.getAttribute('data-gai');
    if(a==='chip'){ e.preventDefault(); gAiAsk(b.getAttribute('data-q')); return; }
    if(a==='show'){ e.preventDefault(); gAiPop(true); return; }
    if(a==='hide'){ e.preventDefault(); gAiPop(false); return; }
    if(a==='mic'){ e.preventDefault(); gAiMic(b); return; }
    if(a==='voice'){ e.preventDefault(); GAI.voice = !GAI.voice; gAiStore(); b.innerHTML = GAI.voice?GAI_SPK:GAI_MUTE; if(!GAI.voice){ try{ speechSynthesis.cancel(); }catch(x){} } toast(GAI.voice?'Voice replies on.':'Voice replies off.'); return; }
    if(a==='act'){
      e.preventDefault(); var m = GAI.msgs[+b.getAttribute('data-i')], bt = m && m.btns && m.btns[+b.getAttribute('data-j')];
      if(bt && GAI_RUN[bt.f]){ var fn = GAI_RUN[bt.f]; m.btns = null; gAiStore(); gAiRedraw(); fn(); }
      else toast('This step has expired. Ask again.');
    }
  });
  document.addEventListener('submit',function(e){
    var f = e.target.closest && e.target.closest('[data-gai="form"]'); if(!f) return;
    e.preventDefault(); var i = f.querySelector('input'); var q = i.value; i.value = ''; gAiAsk(q);
  });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape' && GAI.open) gAiPop(false); });
  /* the home page fills the space between the top bar and the bottom bar */
  function gTopH(){
    var R = document.documentElement.style, t = document.querySelector('#gymroot .gtop'); if(t) R.setProperty('--gtopH',t.offsetHeight+'px');
    var h = document.querySelector('#gymroot .ghome');
    if(!h || (innerWidth>=700 && innerWidth<1024)){ R.setProperty('--ghz','1'); return; }
    R.setProperty('--ghz','1');
    if(innerWidth>=1024){
      /* desktop: the home is one fixed screen between the banner and the task bar; shrink it a little when the window is short */
      var nav = document.querySelector('#gymroot .gnav'), fh = nav ? nav.offsetHeight : 76;
      if(window.scrollY) window.scrollTo(0,0);
      var top = h.getBoundingClientRect().top, avail = Math.max(260, innerHeight - top - fh - 14);
      if(document.documentElement.classList.contains('gtab') && innerHeight>innerWidth) avail = Math.min(avail, 600);   /* tablet held upright: keep the desktop home its normal size */
      R.setProperty('--ghH',avail+'px');
      h.classList.add('gfit-m'); var need = h.offsetHeight + 2; h.classList.remove('gfit-m');
      R.setProperty('--ghz',Math.max(.5, Math.min(1, avail/need)).toFixed(3));
      return;
    }
    /* phones: shrink the home a little when it would not fit on one screen */
    h.style.justifyContent = 'flex-start';
    var need2 = h.scrollHeight + 12, z = Math.max(.4, Math.min(1, h.clientHeight/need2));
    h.style.justifyContent = ''; R.setProperty('--ghz',z.toFixed(3));
  }
  window.addEventListener('resize',function(){ setTimeout(gTopH,60); });
  window.addEventListener('orientationchange',function(){ setTimeout(gTopH,300); });
  try{ document.fonts && document.fonts.ready.then(function(){ setTimeout(gTopH,50); }); }catch(e){}
  /* re-fit whenever the top bar or the home changes size (logo loads, fonts, theme, rotation) */
  if(window.ResizeObserver){ var gRO = new ResizeObserver(function(){ clearTimeout(gRO.t); gRO.t = setTimeout(gTopH,40); }), gROseen = null;
    setInterval(function(){ var t = document.querySelector('#gymroot .gtop'); if(t && t!==gROseen){ gROseen = t; gRO.observe(t); } },700); }
  document.addEventListener('load',function(e){ if(e.target && e.target.closest && e.target.closest('#gymroot .gtop')) setTimeout(gTopH,30); },true);

/* phone home orb: open KDN AI and start listening */
document.addEventListener('click',function(e){
  var b = e.target.closest && e.target.closest('[data-gfm="ai"]'); if(!b) return;
  e.preventDefault(); gAiPop(true);
  setTimeout(function(){ var m = document.querySelector('.gai-sheet .gai-mic'); if(m) gAiMic(m); },300);
});
