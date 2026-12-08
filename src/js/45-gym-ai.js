  /* ---------- KDN AI for gym owners: a small assistant card on the gym home page ---------- */
  var GAI = {msgs:[], busy:false};
  var GAI_CHIPS = [
    ['Who has fees due?','किसकी फीस बाकी है?'],
    ['How is this month going?','इस महीने का हिसाब बताओ'],
    ['Write a fee reminder message','फीस रिमाइंडर मैसेज लिखो'],
    ['How do I get more members?','नए मेंबर कैसे बढ़ाऊं?']
  ];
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
    }catch(e){}
    return o;
  }
  function gAiMsgHtml(m){
    return '<div class="gai-m '+(m.who==='u'?'u':'a')+'">'+(m.who==='u'?'':'<i class="gai-ic sm" aria-hidden="true">'+GAI_SPARK+'</i>')+'<p>'+esc(m.t).replace(/\n+/g,'<br>')+'</p></div>';
  }
  var GAI_SPARK = '<svg viewBox="0 0 24 24"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/></svg>';
  function gAiHtml(){
    var hi = false; try{ hi = typeof kLang==='function' && kLang()==='hi'; }catch(e){}
    var h = '<div class="gsec gsec-ai"><div class="gai" id="gai">';
    h += '<div class="gai-h"><i class="gai-ic" aria-hidden="true">'+GAI_SPARK+'</i><div><b>KDN AI</b><small>Your gym assistant · ask in any language</small></div></div>';
    h += '<div class="gai-log" id="gai-log">'+(GAI.msgs.length ? GAI.msgs.slice(-6).map(gAiMsgHtml).join('') : '<p class="gai-hi">Ask about fees, members, money or growth. I can also write WhatsApp messages for you.</p>')+'</div>';
    h += '<div class="gai-chips">'+GAI_CHIPS.map(function(c){ return '<button type="button" data-gai="chip" data-q="'+esc(hi?c[1]:c[0])+'">'+esc(hi?c[1]:c[0])+'</button>'; }).join('')+'</div>';
    h += '<form class="gai-f" data-gai="form" autocomplete="off"><input id="gai-in" type="text" enterkeyhint="send" maxlength="500" placeholder="Ask KDN AI…" aria-label="Ask KDN AI"><button type="submit" aria-label="Send"><svg viewBox="0 0 24 24"><path d="M4 12l16-8-6 16-2.5-6.5z"/></svg></button></form>';
    return h+'</div></div>';
  }
  function gAiRedraw(){ var l = document.getElementById('gai-log'); if(!l) return; l.innerHTML = GAI.msgs.slice(-6).map(gAiMsgHtml).join('') + (GAI.busy ? '<div class="gai-m a"><i class="gai-ic sm" aria-hidden="true">'+GAI_SPARK+'</i><p class="gai-dots"><span></span><span></span><span></span></p></div>' : ''); l.scrollTop = l.scrollHeight; }
  function gAiAsk(q){
    q = String(q||'').trim(); if(!q || GAI.busy) return;
    GAI.msgs.push({who:'u',t:q}); GAI.busy = true; gAiRedraw();
    var hist = []; for(var i=0;i+1<GAI.msgs.length-1;i++){ if(GAI.msgs[i].who==='u' && GAI.msgs[i+1] && GAI.msgs[i+1].who==='a') hist.push({u:GAI.msgs[i].t,a:GAI.msgs[i+1].t}); }
    var done = function(t){ GAI.busy = false; GAI.msgs.push({who:'a',t:t}); if(GAI.msgs.length>20) GAI.msgs.splice(0,2); gAiRedraw(); };
    if(navigator.onLine===false){ done('You are offline. Connect to the internet and ask again.'); return; }
    var pro = false; try{ pro = typeof planOn==='function' && planOn('pro'); }catch(e){}
    fetch(kApi('/api/ai/chat'),{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({mode:'gym',q:q,hist:hist.slice(-6),ctx:gAiCtx(),pro:pro})})
      .then(function(r){ return r.json().then(function(o){ return {s:r.status,o:o||{}}; }); })
      .then(function(x){
        if(x.s===429){ done('You have asked a lot today. Let’s continue tomorrow.'); return; }
        var a = String(x.o.a||'').trim(); done(a || 'KDN AI is busy right now. Please try again in a moment.');
      })
      .catch(function(){ done('KDN AI could not connect. Please try again.'); });
  }
  document.addEventListener('click',function(e){
    var b = e.target.closest && e.target.closest('[data-gai="chip"]'); if(!b) return;
    e.preventDefault(); gAiAsk(b.getAttribute('data-q'));
  });
  document.addEventListener('submit',function(e){
    var f = e.target.closest && e.target.closest('[data-gai="form"]'); if(!f) return;
    e.preventDefault(); var i = f.querySelector('input'); var q = i.value; i.value = ''; i.blur(); gAiAsk(q);
  });
