  /* ---------- Pro+ hub (bottom bar), meditation sessions, and yoga / martial arts choices in the plan questions ---------- */
  function proPicY(){ var g = yG(); var id = ['virabhadrasana2','vrikshasana','trikonasana'].filter(function(x){ return yHas(x,g) || yHas(x,g==='f'?'m':'f'); })[0]; if(!id) return ''; return ySrc(id, yHas(id,g) ? g : (g==='f'?'m':'f'), 'end'); }
  function proPicF(){ var g = fG(), ss = ['muaythai','boxing','kickboxing','karate'].filter(function(s){ return FT[s]; }); for(var i=0;i<ss.length;i++){ var sp = ss[i], m = FT[sp].m.filter(function(x){ return fHas(sp,x[0],g); })[2]; if(m) return fSrc(sp,m[0],g,'end'); } return ''; }
  function proPlanLine(c){
    var p = fpGet(c); if(!p) return '';
    var i = fpCur(p), dn = Object.keys(p.done).length, nm = c==='y' ? (YGOAL[p.goal]||YGOAL.flex).n+' yoga' : (p.sp==='mix' ? 'Mix plan' : FT[p.sp].n);
    return '<button type="button" class="prpl" data-fptoday data-ctx="'+c+'"><span><b>'+esc(nm)+' · Day '+(i+1)+' of '+p.S.length+'</b><small>'+dn+' done · tap to open today</small></span><i class="fpbar"><span style="width:'+Math.round(dn*100/p.S.length)+'%"></span></i></button>';
  }
  function proRender(){
    var el = $('prohub'); if(!el) return;
    var nm = (S && S.name) ? esc(S.name) : '', hr = new Date().getHours(), greet = hr<12 ? 'Good morning' : hr<17 ? 'Good afternoon' : 'Good evening';
    var nf = fReal().length, nmv = fReal().reduce(function(a,s){ return a+FT[s].m.length; },0), ny = YOGA.filter(function(y){ return YPH[y[0]]; }).length;
    var h = '<div class="prhero"><div class="hx-glow" aria-hidden="true"></div><div class="hx-shine" aria-hidden="true"></div><small>'+greet+(nm?', '+nm:'')+'</small><h2><span aria-hidden="true">♛</span> Pro+</h2><p>Everything extra in your Professional plan: yoga with meditation, and martial arts with day-by-day plans and guided training.</p></div>';
    h += '<div class="prgrid">'
      +'<button type="button" class="prbox" data-pro="yoga"><span class="primg">'+(proPicY()?'<img src="'+proPicY()+'" alt="" loading="lazy">':'')+'</span><span class="prtx"><small>Pro+</small><b>Yoga + Meditation</b><em>'+ny+' poses · Sun Salutation · '+MED.length+' breathing and meditation sessions</em><i class="prgo">Open ›</i></span></button>'
      +'<button type="button" class="prbox dk" data-pro="fight"><span class="primg">'+(proPicF()?'<img src="'+proPicF()+'" alt="" loading="lazy">':'')+'</span><span class="prtx"><small>Pro+</small><b>Martial Arts</b><em>'+nf+' styles · '+nmv+' moves · Mix plan</em><i class="prgo">Open ›</i></span></button>'
      +'</div>';
    h += '<div class="prdet"><h3>Yoga + Meditation</h3><ul>'
      +'<li><b>Yoga plan for your goal</b>Flexibility, stress relief, strength, weight loss or back care. Choose weeks, days and time, and get the exact poses for every day.</li>'
      +'<li><b>Sun Salutation rounds</b>Surya Namaskar with photos of every step and a round timer.</li>'
      +'<li><b>Meditation and breathing</b>Calm breathing, box breathing, 4-7-8 for sleep, Anulom Vilom, Bhramari and silent meditation, with a guided breathing circle.</li>'
      +'<li><b>Guided mode</b>One pose at a time with hold and rest timers.</li></ul>'+proPlanLine('y')+'</div>';
    h += '<div class="prdet dk"><h3>Martial Arts</h3><ul>'
      +'<li><b>'+nf+' styles</b>Muay Thai, Kickboxing, Boxing, MMA, Karate, Taekwondo, Jiu-Jitsu, Kung Fu, Krav Maga, Wrestling and Capoeira, Beginner to Advanced.</li>'
      +'<li><b>Mix plan</b>The best moves of Muay Thai, Kickboxing, Boxing, MMA and Karate in one plan.</li>'
      +'<li><b>Start and finish photos</b>Every move shown step by step by our KDN models.</li>'
      +'<li><b>Guided training</b>Warm-up, moves, timed rounds and rest, then cool-down.</li></ul>'+proPlanLine('f')+'</div>';
    el.innerHTML = h;
  }
  document.addEventListener('click',function(e){
    var b = e.target.closest && e.target.closest('[data-pro]'); if(!b) return;
    var w = b.getAttribute('data-pro');
    if(w==='yoga'){ if(typeof yRender==='function') yRender(); show('s-yoga'); }
    else { fRender(); show('s-fight'); }
    window.scrollTo(0,0);
  });

  /* ---- Meditation and breathing (Professional plan) ---- */
  var MED = [
    {id:'calm', i:'🌿', n:'Calm breathing', d:'Slow, even breaths to settle a busy mind.', min:5, pat:[['Breathe in',4,1],['Breathe out',6,0]]},
    {id:'box', i:'⬜', n:'Box breathing', d:'In, hold, out, hold. Used to stay calm under pressure.', min:5, pat:[['Breathe in',4,1],['Hold',4,1],['Breathe out',4,0],['Hold',4,0]]},
    {id:'sleep', i:'🌙', n:'4-7-8 for sleep', d:'A long out-breath that helps you fall asleep.', min:4, pat:[['Breathe in through the nose',4,1],['Hold',7,1],['Breathe out through the mouth',8,0]]},
    {id:'anulom', i:'👃', n:'Anulom Vilom', d:'Alternate nostril breathing to balance and calm.', min:5, pat:[['Close the right nostril, breathe in through the left',4,1],['Close the left, breathe out through the right',6,0],['Breathe in through the right',4,1],['Close the right, breathe out through the left',6,0]]},
    {id:'bhramari', i:'🐝', n:'Bhramari (humming bee)', d:'Hum softly as you breathe out. Quietens the mind fast.', min:3, pat:[['Breathe in deeply',4,1],['Hum “mmm” as you breathe out',8,0]]},
    {id:'still', i:'🕯️', n:'Silent meditation', d:'Sit still and watch your breath. A soft chime every minute.', min:10, pat:null}
  ];
  function medHtml(){
    var pro = fPro();
    var h = '<div class="medsec"><h3>Meditation and breathing</h3><p class="hint">Sit tall in a quiet place, close your eyes and follow the circle.</p><div class="medgrid">'
      +MED.map(function(m){ return '<button type="button" class="medc" data-med="'+m.id+'"><i aria-hidden="true">'+m.i+'</i><b>'+esc(m.n)+'</b><small>'+esc(m.d)+'</small><em>'+m.min+' min</em></button>'; }).join('')+'</div></div>';
    return pro ? h : proLock(h);
  }
  var MP = null;
  function medOpen(id){
    var m = MED.filter(function(x){ return x.id===id; })[0]; if(!m) return;
    if(!fPro()){ fUp(); return; }
    MP = {m:m, total:m.min*60, left:m.min*60, pi:0, pleft:m.pat ? m.pat[0][1] : 60, paused:false, last:Date.now()};
    var o = document.createElement('div'); o.className = 'medov'; o.setAttribute('role','dialog'); o.setAttribute('aria-label',m.n);
    o.innerHTML = '<button type="button" class="medx" data-medx aria-label="Close">×</button><small class="medk">'+esc(m.n)+'</small><div class="medwrap"><div class="medring" id="medring"></div><div class="medc2"><b id="medph">Get ready</b><span id="meds"></span></div></div><div class="medt" id="medt">'+mmss(MP.left)+' left</div><div class="medbtns"><button type="button" class="gw-ghost" data-medp>Pause</button><button type="button" class="gw-go" data-medx>End</button></div><p class="medn">Breathe gently, never strain. Stop if you feel dizzy.</p>';
    document.body.appendChild(o); document.documentElement.classList.add('gai-lock');
    if(typeof gwWake==='function') gwWake(true);
    medPhase(true);
    clearInterval(medOpen.t); medOpen.t = setInterval(medTick,250);
    o.addEventListener('click',function(e){
      if(e.target.closest('[data-medx]')){ medClose(); return; }
      var pb = e.target.closest('[data-medp]'); if(pb && MP){ MP.paused = !MP.paused; MP.last = Date.now(); pb.textContent = MP.paused ? 'Resume' : 'Pause'; var r = $('medring'); if(r) r.classList.toggle('paused',MP.paused); }
    });
  }
  function medPhase(first){
    if(!MP) return; var r = $('medring'), ph = $('medph');
    if(!MP.m.pat){ if(ph) ph.textContent = first ? 'Close your eyes' : 'Stay with your breath'; if(r){ r.style.transitionDuration = '4s'; r.className = 'medring big'; } return; }
    var p = MP.m.pat[MP.pi];
    if(ph) ph.textContent = p[0];
    if(r){ r.style.transitionDuration = p[1]+'s'; if(/^Hold/.test(p[0])) return; r.className = 'medring '+(p[2] ? 'big' : 'small'); }
  }
  function medTick(){
    if(!MP || MP.paused) return;
    var now = Date.now(), dt = (now-MP.last)/1000; MP.last = now;
    MP.left -= dt; MP.pleft -= dt;
    var t = $('medt'); if(t) t.textContent = mmss(Math.max(0,MP.left))+' left';
    var sEl = $('meds'); if(sEl) sEl.textContent = MP.m.pat ? Math.max(1,Math.ceil(MP.pleft)) : '';
    if(MP.pleft<=0){
      if(MP.m.pat){ MP.pi = (MP.pi+1)%MP.m.pat.length; MP.pleft = MP.m.pat[MP.pi][1]; }
      else { MP.pleft = 60; if(typeof snd==='function') snd('rep'); }
      medPhase(false);
    }
    if(MP.left<=0){
      clearInterval(medOpen.t); if(typeof snd==='function') snd('win');
      var ph = $('medph'); if(ph) ph.textContent = 'Well done';
      if(sEl) sEl.textContent = MP.m.min+' minutes of calm';
      var r = $('medring'); if(r) r.className = 'medring done';
      MP = null;
    }
  }
  function medClose(){ clearInterval(medOpen.t); MP = null; if(typeof gwWake==='function') gwWake(false); var o = document.querySelector('.medov'); document.documentElement.classList.remove('gai-lock'); if(o){ o.classList.add('out'); setTimeout(function(){ if(o.parentNode) o.parentNode.removeChild(o); },200); } }
  document.addEventListener('click',function(e){ var c = e.target.closest && e.target.closest('[data-med]'); if(c) medOpen(c.getAttribute('data-med')); });

  /* ---- Yoga and martial arts in the plan questions (shown to everyone, usable on the Professional plan) ---- */
  var PXKEY = 'kdn.px.v1';
  function pxGet(){ try{ var o = JSON.parse(localStorage.getItem(PXKEY)||'null'); if(o) return o; }catch(e){} return {yoga:0, fight:0, sp:'mix'}; }
  function pxSave(o){ try{ localStorage.setItem(PXKEY,JSON.stringify(o)); }catch(e){} }
  function pxRender(){
    var html = pxHtml(); ['pxbox','rvpx'].forEach(function(id){ var el = $(id); if(el) el.innerHTML = html; });
  }
  function pxHtml(){
    var o = pxGet(), pro = fPro(), sps = ['mix'].concat(fReal());
    var ch = function(name,opts,val){ return '<div class="cbs pxchips" data-pxf="'+name+'">'+opts.map(function(x){ var on = String(val)===String(x[0]); return '<button type="button" class="cb'+(on?' on':'')+'" data-pxv="'+x[0]+'" aria-pressed="'+on+'">'+esc(x[1])+'</button>'; }).join('')+'</div>'; };
    var h = '<div class="pxwrap"><div class="pxh"><span class="pxcrown" aria-hidden="true">♛</span><div><b>Add yoga and martial arts</b><small>Pro+ · Professional plan. Optional: they go next to your workout and help with weight loss too.</small></div></div>'
      +'<div class="pxcard"><div class="pxt"><img src="'+proPicY()+'" alt="" loading="lazy"><div><b>Yoga + Meditation</b><small>How many days a week will you do yoga?</small></div></div>'
      +ch('yoga',[[0,'No yoga'],[2,'2 days'],[3,'3 days'],[4,'4 days'],[5,'5 days'],[6,'6 days'],[7,'Every day']],o.yoga)
      +(o.yoga ? '<p class="hint">Yoga can be on the same days as your workout, for example yoga in the morning and the workout in the evening.</p>' : '')+'</div>'
      +'<div class="pxcard dk"><div class="pxt"><img src="'+proPicF()+'" alt="" loading="lazy"><div><b>Martial arts</b><small>How many days a week will you train martial arts?</small></div></div>'
      +ch('fight',[[0,'None'],[2,'2 days'],[3,'3 days'],[4,'4 days'],[5,'5 days'],[6,'6 days']],o.fight)
      +(o.fight ? '<p class="pxl">Which style?</p>'+ch('sp',sps.map(function(s){ return [s, s==='mix' ? '✦ Mix (5 styles)' : FT[s].n]; }),o.sp)+(o.sp==='mix'?'<p class="hint">A bit of Muay Thai, Kickboxing, Boxing, MMA and Karate in one plan.</p>':'') : '')+'</div>'
      +'</div>';
    return pro ? h : proLock(h);
  }
  document.addEventListener('click',function(e){
    var b = e.target.closest && e.target.closest('#pxbox [data-pxv], #rvpx [data-pxv]'); if(!b) return;
    e.preventDefault(); if(!fPro()){ fUp(); return; }
    var f = b.parentNode.getAttribute('data-pxf'), v = b.getAttribute('data-pxv'), o = pxGet();
    o[f] = f==='sp' ? v : parseInt(v,10); pxSave(o); pxRender();
  });
  (function(){ var st = document.querySelector('#f [data-step="10"]'); if(!st || !window.MutationObserver) return; new MutationObserver(function(){ if(!st.hidden) pxRender(); }).observe(st,{attributes:true,attributeFilter:['hidden']}); pxRender(); })();
  function pxApply(d){
    if(!fPro()) return;
    var o = pxGet(), lv = {beginner:'b', mid:'i', adv:'a'}[d.level] || 'b', applied = {};
    try{ applied = JSON.parse(localStorage.getItem('kdn.px.applied')||'{}'); }catch(e){}
    var none = {home:false,dumb:false,gym:false}, pick = {yoga:[],home:[],dumb:[],gym:[]}, keep = FPCTX;
    if(o.yoga){
      var goal = d.goal==='lose' ? 'burn' : d.goal==='gain' ? 'strong' : 'flex', sy = [o.yoga,goal,lv].join('|');
      if(applied.y!==sy || !fpGet('y')){ FPCTX = 'y'; fpSet(ypBuild({goal:goal, lv:lv, weeks:YREC[lv], dpw:o.yoga, min:30, add:none, pick:pick})); applied.y = sy; }
    }
    if(o.fight && FT[o.sp]){
      var sf = [o.fight,o.sp,lv].join('|');
      if(applied.f!==sf || !fpGet('f')){ FPCTX = 'f'; fpSet(fpBuild({sp:o.sp, lv:lv, weeks:FPREC[lv], dpw:Math.min(6,o.fight), min:45, add:{yoga:false,home:false,dumb:false,gym:false}, pick:pick})); applied.f = sf; }
    }
    FPCTX = keep;
    try{ localStorage.setItem('kdn.px.applied',JSON.stringify(applied)); }catch(e){}
  }

  /* height: after the feet digit, jump straight to the inches box */
  document.addEventListener('input',function(e){
    var t = e.target; if(!t || (t.id!=='hft' && t.id!=='ed-hft')) return;
    var v = String(t.value||'');
    if(/^[3-8]$/.test(v)){ var nx = $(t.id==='hft' ? 'hin' : 'ed-hin'); if(nx){ nx.focus(); try{ nx.select(); }catch(x){} } }
  });
