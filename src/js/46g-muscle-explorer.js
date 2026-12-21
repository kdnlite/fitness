  /* ==== MUSCLE EXPLORER (Pro+) ====
     A body you can turn and tap: tap a muscle, the camera flies into it and shows the muscle under the skin,
     then lists what trains it: exercises from the library, yoga poses and stretches.
     Uses the pain finder figures (assets/pain/fig-*), its muscle spots (PFMU / PFXY) and its anatomy art (PFAN). */
  var MXG = [
    {id:'shoulders', n:'Shoulders', hi:'कंधे', k:['fdelt','sdelt','rdelt'], an:'shoulder', mk:['delt','cuff'], d:'The deltoids lift the arm forward, out to the side and back. Strong shoulders protect the joint and give a wide, upright look.',
      ex:function(e){ return e.mu==='Shoulders' && !/trap|shrug/i.test(e.n+' '+e.m); }, y:['adhomukha','gomukhasana','purvottanasana','phalakasana','vasisthasana','garudasana']},
    {id:'chest', n:'Chest', hi:'छाती', k:['pec'], an:'chest', mk:['pec','pec2','pmin'], d:'The pectoral muscles push and hug: push-ups, pressing, pushing a door. They also open the chest when stretched.',
      ex:function(e){ return e.mu==='Chest'; }, y:['bhujangasana','urdhvamukha','ustrasana','matsyasana','setubandhasana','chaturanga']},
    {id:'biceps', n:'Biceps', hi:'बाइसेप्स', k:['bicep'], an:'arm', mk:['bic'], d:'The biceps bend the elbow and turn the palm up. They help in every pull and every lift towards you.',
      ex:function(e){ return e.mu==='Biceps'; }, y:['purvottanasana','gomukhasana','vasisthasana']},
    {id:'triceps', n:'Triceps', hi:'ट्राइसेप्स', k:['tricep'], an:'arm', mk:['tri'], d:'The triceps straighten the elbow. They are two thirds of the upper arm and power every push.',
      ex:function(e){ return e.mu==='Triceps'; }, y:['chaturanga','bakasana','phalakasana','ashtanganamaskara']},
    {id:'forearms', n:'Forearms', hi:'फोरआर्म', k:['fflex','fext'], an:'forearm', mk:['flex'], d:'The forearm muscles close and open the hand and move the wrist. They decide how strong your grip is.',
      ex:function(e){ return e.mu==='Forearms'; }, y:['bakasana','phalakasana','vasisthasana']},
    {id:'abs', n:'Abs and core', hi:'पेट और कोर', k:['abs','oblq'], an:'abs', mk:['rect','obl','obl2'], d:'The six-pack bends the trunk and the obliques twist it. Together they hold the spine steady in every movement.',
      ex:function(e){ return e.mu==='Abs & core'; }, y:['navasana','phalakasana','vasisthasana','parivrttatrikonasana','ardhamatsyendrasana','pawanmuktasana']},
    {id:'traps', n:'Neck and traps', hi:'गर्दन और ट्रैप्स', k:['trapf','trapb','neckb'], an:'neck', mk:['utrap','utrap2','levs'], d:'The upper trapezius lifts the shoulders and holds the head up. It gets tight with phones, laptops and stress.',
      ex:function(e){ return /trap|shrug|neck/i.test(e.n+' '+e.m); }, y:['matsyasana','balasana','gomukhasana','garudasana','marjaryasana']},
    {id:'upperback', n:'Upper back and lats', hi:'ऊपरी पीठ', k:['lat','rhomb','infra'], an:'upperback', mk:['lat','rhom','rhom2','mtrap'], d:'The lats pull the arms down and back; the rhomboids squeeze the shoulder blades. A strong upper back keeps you standing tall.',
      ex:function(e){ return e.mu==='Back' && !/lower back|erector|hyperext|good ?morning/i.test(e.n+' '+e.m); }, y:['marjaryasana','bitilasana','balasana','adhomukha','shalabhasana','ardhamatsyendrasana']},
    {id:'lowback', n:'Lower back', hi:'कमर', k:['lowb','ql'], an:'lowback', mk:['erec','erec2','ql'], d:'The erector spinae run beside the spine and keep it straight. They work in every lift and every bend.',
      ex:function(e){ return /lower back|erector|hyperext|good ?morning|superman|bird ?dog/i.test(e.n+' '+e.m); }, y:['shalabhasana','bhujangasana','dhanurasana','balasana','suptamatsyendrasana','makarasana']},
    {id:'glutes', n:'Glutes', hi:'ग्लूट्स', k:['glute','gmed'], an:'glute', mk:['gmax','gmed'], d:'The glutes are the strongest muscles in the body. They straighten the hips, power walking, running and climbing stairs.',
      ex:function(e){ return e.mu==='Glutes'; }, y:['setubandhasana','utkatasana','virabhadrasana3','malasana','anandabalasana','natarajasana']},
    {id:'quads', n:'Thighs (quads)', hi:'जांघ का अगला हिस्सा', k:['quad','add'], an:'thigh', mk:['rf','vl','vm'], d:'The quadriceps straighten the knee: standing up, squats, stairs. Strong quads protect the knees.',
      ex:function(e){ return e.mu==='Quads'; }, y:['utkatasana','virabhadrasana1','virabhadrasana2','vajrasana','ustrasana','natarajasana']},
    {id:'hamstrings', n:'Hamstrings', hi:'हैमस्ट्रिंग', k:['ham'], an:'thigh', mk:['bf','st'], d:'The hamstrings bend the knee and pull the hip back. Tight hamstrings often cause a stiff lower back.',
      ex:function(e){ return e.mu==='Hamstrings'; }, y:['paschimottanasana','padahastasana','janusirsasana','prasarita','adhomukha','trikonasana']},
    {id:'calves', n:'Calves and shins', hi:'पिंडली', k:['calf','shin'], an:'leg', mk:['gas','gas2','sol'], d:'The calves lift the heel in every step and jump. The shin muscle lifts the toes.',
      ex:function(e){ return e.mu==='Calves'; }, y:['adhomukha','tadasana','vrikshasana','malasana','ashwasanchalanasana']},
    {id:'hips', n:'Hips', hi:'कूल्हे', k:['hipf','hipo','itb'], an:'hip', mk:['psoas','gmed','itb'], d:'The hip flexors lift the knee; the outer hip keeps the pelvis level when you walk. They get tight from long sitting.',
      ex:function(e){ return e.mu==='Mobility' && /hip|groin|adduct|glute|piriform|it band/i.test(e.n+' '+e.m); }, y:['baddhakonasana','malasana','ashwasanchalanasana','upavisthakonasana','gomukhasana','suptabaddhakonasana']}
  ];
  var MX = null;
  function mxG(){ return MX && MX.g ? MX.g : pfG(); }
  function mxGrp(id){ return MXG.filter(function(x){ return x.id===id; })[0]; }
  function mxSpots(face){
    var g = mxG(), out = [];
    MXG.forEach(function(gr){ gr.k.forEach(function(k){
      var m = PFMU[k]; if(!m || m[0]!==face) return;
      (m[1]==='p' ? ['r','l'] : ['']).forEach(function(sd){ var p = pfPt(face,k,sd,g); if(p) out.push({gr:gr.id,k:k,x:p[0],y:p[1],rx:m[6],ry:m[7],rot:(m[1]==='p' && ((face==='f' && sd==='l') || (face==='b' && sd==='r'))) ? -m[8] : m[8]}); });
    }); });
    return out;
  }
  function mxFigHtml(){
    var face = MX.face, g = mxG();
    var ell = mxSpots(face).map(function(s){
      var on = MX.sel===s.gr, k = g==='f' ? .9 : 1, cy = s.y*1.5;
      return '<ellipse class="mx-sp'+(on?' on':'')+'" data-mxm="'+s.gr+'" cx="'+s.x+'" cy="'+cy+'" rx="'+(s.rx*k)+'" ry="'+(s.ry*k)+'" transform="rotate('+s.rot+' '+s.x+' '+cy+')"><title>'+esc(mxGrp(s.gr).n)+'</title></ellipse>';
    }).join('');
    return '<div class="mx-turn" id="mxturn"><div class="mx-body" id="mxbody"><img src="'+pfFig(face,g)+'" alt="'+(g==='f'?'Female':'Male')+' body, '+(face==='f'?'front':'back')+'" draggable="false">'
      +'<svg viewBox="0 0 100 150" aria-hidden="false">'+PFDEFS+''+ell+'</svg></div></div>';
  }
  function mxAnatHtml(gr){
    var A = PFAN[gr.an]; if(!A) return '';
    var dots = gr.mk.map(function(k,i){ var m = A.mu[k]; if(!m) return ''; return '<i class="mx-dot" style="left:'+m[1]+'%;top:'+m[2]+'%;animation-delay:'+(i*.18)+'s"></i>'; }).join('');
    var lab = A.mu[gr.mk[0]] ? A.mu[gr.mk[0]][0] : gr.n;
    return '<div class="mx-anat" id="mxanat"><div class="mx-anbox"><img src="'+pfAnatImg(A.img)+'" alt="'+esc(gr.n)+' muscles under the skin">'+dots+'</div>'
      +'<span class="mx-lab">'+esc(lab)+'</span><small class="mx-cap">'+esc(A.cap)+'</small></div>';
  }
  function mxList(gr){
    var g = mxG();
    var ids = Object.keys(EXS).filter(function(id){ var e = EXS[id]; return e && e.mu && gr.ex(e); });
    var hasP = function(id){ return typeof ephOf==='function' && ephOf(id) ? 1 : 0; };
    ids.sort(function(a,b){ return hasP(b)-hasP(a) || (EXS[a].lv||0)-(EXS[b].lv||0); });
    var str = ids.filter(function(id){ return EXS[id].mu==='Mobility' || /stretch/i.test(EXS[id].n); });
    var wk = ids.filter(function(id){ return str.indexOf(id)<0; });
    var yo = gr.y.filter(function(id){ return typeof yHas==='function' && (yHas(id,g) || yHas(id,g==='f'?'m':'f')); });
    var n = MX.more ? 40 : 8;
    var h = '<div class="mx-sec"><h3>💪 Exercises <small>'+wk.length+'</small></h3>'+wk.slice(0,n).map(function(id){ return libRow(id); }).join('')
      +(wk.length>n ? '<button type="button" class="mx-more" data-mxa="more">Show more exercises</button>' : '')+'</div>';
    if(yo.length) h += '<div class="mx-sec"><h3>🧘 Yoga for '+esc(gr.n.toLowerCase())+' <small>'+yo.length+'</small></h3><div class="mx-yg">'+yo.map(function(id){
      var y = YOGA.filter(function(x){ return x[0]===id; })[0], gg = yHas(id,g) ? g : (g==='f'?'m':'f');
      return '<button type="button" class="mx-yc" data-yoga="'+id+'"><img src="'+ySrc(id,gg,'end')+'" alt="" loading="lazy"><b>'+esc(y?y[1]:id)+'</b></button>'; }).join('')+'</div></div>';
    if(str.length) h += '<div class="mx-sec"><h3>🤸 Stretch and mobility <small>'+str.length+'</small></h3>'+str.slice(0,6).map(function(id){ return libRow(id); }).join('')+'</div>';
    return h;
  }
  function mxRender(){
    var o = $('mxov'); if(!o) return;
    var gr = MX.sel ? mxGrp(MX.sel) : null, g = mxG();
    o.innerHTML = '<div class="mx-wrap">'
      +'<header class="mx-top"><button type="button" class="mx-x" data-mxa="close" aria-label="Close">✕</button><div><small>Pro+ · New</small><b>Muscle Explorer</b></div>'
      +'<div class="mx-seg" role="group" aria-label="Body"><button type="button" data-mxa="g" data-v="m" aria-pressed="'+(g==='m')+'"'+(g==='m'?' class="on"':'')+'>Male</button><button type="button" data-mxa="g" data-v="f" aria-pressed="'+(g==='f')+'"'+(g==='f'?' class="on"':'')+'>Female</button></div></header>'
      +'<div class="mx-stage'+(MX.zoom?' zoomed':'')+'" id="mxstage">'+mxFigHtml()+(gr && MX.zoom ? mxAnatHtml(gr) : '')
      +'<div class="mx-ctl"><button type="button" data-mxa="flip">↻ '+(MX.face==='f'?'Back':'Front')+'</button><button type="button" data-mxa="tour">✦ 360° tour</button>'+(MX.zoom?'<button type="button" class="pri" data-mxa="out">⤢ Zoom out</button>':(gr?'<button type="button" class="pri" data-mxa="in">⤡ Look inside</button>':''))+'</div>'
      +(gr ? '' : '<p class="mx-hint">Tap any muscle on the body</p>')+'</div>'
      +'<div class="mx-chips scrollx">'+MXG.map(function(x){ return '<button type="button" class="cb'+(MX.sel===x.id?' on':'')+'" data-mxm="'+x.id+'" aria-pressed="'+(MX.sel===x.id)+'">'+esc(x.n)+'</button>'; }).join('')+'</div>'
      +(gr ? '<div class="mx-info"><h2>'+esc(gr.n)+' <span lang="hi">'+gr.hi+'</span></h2><p>'+esc(gr.d)+'</p></div>'+mxList(gr)
        : '<div class="mx-info"><h2>Find exercises for any muscle</h2><p>Tap a muscle on the body or pick one above. We fly inside to show the muscle, then list the gym and home exercises, yoga poses and stretches that work it.</p></div>')
      +'</div>';
    mxWire();
  }
  /* drag to turn the body a little (a 3D tilt); a full drag past the edge turns it around */
  function mxWire(){
    var t = $('mxturn'); if(!t) return;
    var sx = null, dx = 0;
    t.addEventListener('pointerdown',function(e){ if(MX.zoom) return; sx = e.clientX; dx = 0; t.classList.add('drag'); });
    window.addEventListener('pointermove',mxMove = function(e){ if(sx===null) return; dx = e.clientX-sx; t.style.transform = 'rotateY('+Math.max(-70,Math.min(70,dx/3))+'deg)'; });
    window.addEventListener('pointerup',mxUp = function(){ if(sx===null) return; sx = null; t.classList.remove('drag'); t.style.transform = ''; if(Math.abs(dx)>140) mxFlip(); });
  }
  var mxMove = null, mxUp = null;
  function mxUnwire(){ if(mxMove) window.removeEventListener('pointermove',mxMove); if(mxUp) window.removeEventListener('pointerup',mxUp); mxMove = mxUp = null; }
  function mxFlip(cb){
    var t = $('mxturn'); if(!t){ MX.face = MX.face==='f'?'b':'f'; mxUnwire(); mxRender(); return; }
    t.classList.add('half');
    setTimeout(function(){ MX.face = MX.face==='f'?'b':'f'; mxUnwire(); mxRender(); var t2 = $('mxturn'); if(!t2){ if(cb) cb(); return; } t2.classList.add('from'); requestAnimationFrame(function(){ requestAnimationFrame(function(){ t2.classList.remove('from'); if(cb) setTimeout(cb,420); }); }); },380);
  }
  function mxTour(){
    if(MX.busy) return; MX.busy = 1; MX.zoom = 0; mxUnwire(); mxRender();
    var s = $('mxstage'); if(s) s.classList.add('touring');
    mxFlip(function(){ mxFlip(function(){ MX.busy = 0; var s2 = $('mxstage'); if(s2) s2.classList.remove('touring'); }); });
  }
  /* fly into the muscle: zoom the body towards it, then show the anatomy art */
  function mxZoomIn(){
    var gr = mxGrp(MX.sel); if(!gr) return;
    var face = PFMU[gr.k[0]] ? PFMU[gr.k[0]][0] : 'f';
    var go = function(){
      var sp = mxSpots(MX.face).filter(function(s){ return s.gr===gr.id; })[0], b = $('mxbody'); if(!sp || !b){ MX.zoom = 1; mxUnwire(); mxRender(); return; }
      b.style.transformOrigin = sp.x+'% '+(sp.y)+'%'; b.classList.add('fly');
      setTimeout(function(){ MX.zoom = 1; mxUnwire(); mxRender(); var a = $('mxanat'); if(a) requestAnimationFrame(function(){ a.classList.add('in'); }); },650);
    };
    if(MX.face!==face) mxFlip(go); else go();
  }
  function mxZoomOut(){
    var a = $('mxanat'); if(a) a.classList.remove('in');
    setTimeout(function(){ MX.zoom = 0; mxUnwire(); mxRender(); var b = $('mxbody'), gr = mxGrp(MX.sel);
      var sp = gr && mxSpots(MX.face).filter(function(s){ return s.gr===gr.id; })[0];
      if(b && sp){ b.style.transformOrigin = sp.x+'% '+sp.y+'%'; b.classList.add('fly','nt'); requestAnimationFrame(function(){ requestAnimationFrame(function(){ b.classList.remove('nt'); b.classList.remove('fly'); }); }); } },260);
  }
  function mxOpen(){
    if(!pfOk()){ if(typeof openPlans==='function') openPlans(); else show('s-pay'); return; }
    MX = {face:'f', g:'', sel:'', zoom:0, more:0};
    var o = document.createElement('div'); o.className = 'pfov mxov'; o.id = 'mxov'; o.setAttribute('role','dialog'); o.setAttribute('aria-modal','true'); o.setAttribute('aria-label','Muscle Explorer');
    document.body.appendChild(o); document.documentElement.classList.add('gai-lock');
    mxRender(); requestAnimationFrame(function(){ o.classList.add('open'); });
  }
  function mxClose(){ var o = $('mxov'); if(!o) return; mxUnwire(); o.classList.remove('open'); document.documentElement.classList.remove('gai-lock'); setTimeout(function(){ if(o.parentNode) o.parentNode.removeChild(o); },200); MX = null; }
  document.addEventListener('click',function(e){
    if(e.target.closest && e.target.closest('[data-mxopen]')){ mxOpen(); return; }
    var o = $('mxov'); if(!o || !o.contains(e.target)) return;
    var m = e.target.closest('[data-mxm]');
    if(m){ var id = m.getAttribute('data-mxm'), fromBody = m.tagName.toLowerCase()==='ellipse'; MX.sel = id; MX.more = 0; MX.zoom = 0; mxUnwire(); mxRender();
      if(fromBody) setTimeout(mxZoomIn,60); else { var gr = mxGrp(id), face = PFMU[gr.k[0]][0]; if(MX.face!==face) mxFlip(); }
      var inf = o.querySelector('.mx-info'); if(inf && !fromBody) inf.scrollIntoView({block:'nearest',behavior:'smooth'});
      return; }
    var b = e.target.closest('[data-mxa]'); if(!b) return;
    var a = b.getAttribute('data-mxa');
    if(a==='close') mxClose();
    else if(a==='g'){ MX.g = b.getAttribute('data-v'); MX.zoom = 0; mxUnwire(); mxRender(); }
    else if(a==='flip'){ MX.zoom = 0; mxFlip(); }
    else if(a==='tour') mxTour();
    else if(a==='in') mxZoomIn();
    else if(a==='out') mxZoomOut();
    else if(a==='more'){ MX.more = 1; var y = o.scrollTop; mxUnwire(); mxRender(); o.scrollTop = y; }
  });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape' && $('mxov') && !document.querySelector('.yov')) mxClose(); });
  /* the card on the Pro+ page, under the pain finder */
  function mxCardHtml(){
    var g = pfG(), d = [['pec','r'],['abs',''],['quad','l'],['fdelt','l']].map(function(x,i){ var p = pfPt('f',x[0],x[1],g); return p ? '<i class="ppd'+(i?' d'+(i%3+1):'')+'" style="left:'+p[0]+'%;top:'+p[1]+'%"></i>' : ''; }).join('');
    return '<button type="button" class="prpain prmx" data-mxopen="1">'
      +'<span class="ppimg"><span class="ppbox"><img src="'+pfFig('f',g)+'" alt="" loading="lazy">'+d+'</span></span>'
      +'<span class="pptx"><small>Pro+ · New</small><b>Muscle Explorer</b><em>Tap any muscle on a 3D body, fly inside it, and get the exercises, yoga and stretches that train it.</em>'
      +'<span class="pcmeta">💪 '+MXG.length+' muscle groups · male and female</span><i class="pcgo">Explore muscles ›</i></span></button>';
  }
