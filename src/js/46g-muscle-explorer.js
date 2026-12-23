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
  var MX = null, mxFigG0 = null;
  function mxG(){ return MX && MX.g ? MX.g : pfG(); }
  function mxHi(){ return typeof kLang==='function' && kLang()==='hi'; }
  function mxGrp(id){ return MXG.filter(function(x){ return x.id===id; })[0]; }
  function mxName(gr){ return mxHi() ? gr.hi : gr.n; }
  function mxSpots(face){
    var g = mxG(), out = [];
    MXG.forEach(function(gr){ gr.k.forEach(function(k){
      var m = PFMU[k]; if(!m || m[0]!==face) return;
      (m[1]==='p' ? ['r','l'] : ['']).forEach(function(sd){ var p = pfPt(face,k,sd,g); if(p) out.push({gr:gr.id,k:k,x:p[0],y:p[1],rx:m[6],ry:m[7],rot:(m[1]==='p' && ((face==='f' && sd==='l') || (face==='b' && sd==='r'))) ? -m[8] : m[8]}); });
    }); });
    return out;
  }
  function mxSpot(gr){ var f = PFMU[gr.k[0]][0]; return {face:f, s:mxSpots(f).filter(function(x){ return x.gr===gr.id; })[0]}; }
  /* ---- the turning body ---- */
  function mxBodyHtml(){
    var face = MX.face, g = mxG(), k = g==='f' ? .9 : 1;
    var ell = mxSpots(face).map(function(s){
      var cy = s.y*1.5;
      return '<ellipse class="mx-sp'+(MX.sel===s.gr?' on':'')+'" data-mxm="'+s.gr+'" cx="'+s.x+'" cy="'+cy+'" rx="'+(s.rx*k)+'" ry="'+(s.ry*k)+'" transform="rotate('+s.rot+' '+s.x+' '+cy+')"><title>'+esc(mxName(mxGrp(s.gr)))+'</title></ellipse>';
    }).join('');
    return '<img src="'+pfFig(face,g)+'" alt="" draggable="false"><svg viewBox="0 0 100 150">'+PFDEFS+ell+'</svg>';
  }
  function mxPaintBody(){ var b = $('mxbody'); if(b) b.innerHTML = mxBodyHtml(); }
  function mxPaintCtl(){
    var c = $('mxctl'); if(!c) return; var hi = mxHi();
    c.innerHTML = MX.zoom
      ? '<button type="button" class="pri" data-mxa="out">⤢ '+(hi?'बाहर आएँ':'Zoom out')+'</button>'
      : '<button type="button" data-mxa="flip">↻ '+(MX.face==='f'?(hi?'पीछे':'Back'):(hi?'आगे':'Front'))+'</button><button type="button" data-mxa="tour">✦ '+(hi?'360° घुमाएँ':'360° tour')+'</button>'+(MX.sel?'<button type="button" class="pri" data-mxa="in">⤡ '+(hi?'अंदर देखें':'Look inside')+'</button>':'');
    var h = $('mxhint'); if(h) h.hidden = !!MX.sel || !!MX.zoom;
  }
  /* ---- outside and inside, side by side ---- */
  function mxCrop(gr){
    var o = mxSpot(gr), s = o.s; if(!s) return '';
    var Z = 3.2, px = Math.max(0,Math.min(1,(s.x/100*Z-.5)/(Z-1))), py = Math.max(0,Math.min(1,(s.y/100*1.5*Z-4/3*.5)/(1.5*Z-4/3)));
    return 'background-image:url('+pfFig(o.face,mxG())+')" data-sx="'+s.x+'" data-sy="'+s.y;
  }
  /* place the body photo inside the "outside" frame so the muscle sits in the middle, at about 2.6x */
  function mxFitCrop(){
    var c = document.querySelector('#mxsplit .mx-crop'); if(!c) return;
    var W = c.clientWidth, H = c.clientHeight, sx = +c.getAttribute("data-sx"), sy = +c.getAttribute("data-sy"); if(!W || !H) return; sx += (50-sx)*.3;
    var IH = H*3.6, IW = IH/1.5;
    var x = Math.min(0,Math.max(W-IW, W/2 - sx/100*IW)), y = Math.min(0,Math.max(H-IH, H/2 - sy/100*IH));
    c.style.backgroundSize = IW.toFixed(0)+'px '+IH.toFixed(0)+'px'; c.style.backgroundPosition = x.toFixed(0)+'px '+y.toFixed(0)+'px';
  }
  window.addEventListener('resize',function(){ if(MX && MX.zoom) mxFitCrop(); });
  function mxSplitHtml(gr){
    var A = PFAN[gr.an], hi = mxHi(); if(!A) return '';
    var dots = gr.mk.map(function(k,i){ var m = A.mu[k]; return m ? '<i class="mx-dot" style="left:'+m[1]+'%;top:'+m[2]+'%;animation-delay:'+(.9+i*.2)+'s"></i>' : ''; }).join('');
    var lab = A.mu[gr.mk[0]] ? A.mu[gr.mk[0]][0] : gr.n;
    return '<div class="mx-split" id="mxsplit">'
      +'<figure class="mx-fr out"><div class="mx-crop" style="'+mxCrop(gr)+'"></div><figcaption>'+(hi?'बाहर से':'Outside')+'</figcaption></figure>'
      +'<figure class="mx-fr ins"><div class="mx-anbox"><img src="'+pfAnatImg(A.img)+'" alt="'+esc(lab)+'">'+dots+'</div><figcaption>'+(hi?'अंदर: ':'Inside: ')+esc(lab)+'</figcaption></figure>'
      +'</div>';
  }
  /* ---- the list under the body ---- */
  function mxList(gr){
    var g = mxG(), hi = mxHi();
    var ids = Object.keys(EXS).filter(function(id){ var e = EXS[id]; return e && e.mu && gr.ex(e); });
    var hasP = function(id){ return typeof ephOf==='function' && ephOf(id) ? 1 : 0; };
    ids.sort(function(a,b){ return hasP(b)-hasP(a) || (EXS[a].lv||0)-(EXS[b].lv||0); });
    var str = ids.filter(function(id){ return EXS[id].mu==='Mobility' || /stretch/i.test(EXS[id].n); });
    var wk = ids.filter(function(id){ return str.indexOf(id)<0; });
    var yo = gr.y.filter(function(id){ return typeof yHas==='function' && (yHas(id,g) || yHas(id,g==='f'?'m':'f')); });
    var n = MX.more ? 40 : 8;
    var h = '<div class="mx-sec"><h3>💪 '+(hi?'एक्सरसाइज़':'Exercises')+' <small>'+wk.length+'</small></h3><div class="mxwl">'+wk.slice(0,n).map(function(id){ return mxEx(id); }).join('')+'</div>'
      +(wk.length>n ? '<button type="button" class="mx-more" data-mxa="more">'+(hi?'और एक्सरसाइज़ दिखाएँ':'Show more exercises')+'</button>' : '')+'</div>';
    if(yo.length) h += '<div class="mx-sec"><h3>🧘 '+(hi?'योग':'Yoga')+' <small>'+yo.length+'</small></h3><div class="mx-yg">'+yo.map(function(id){
      var y = YOGA.filter(function(x){ return x[0]===id; })[0], gg = yHas(id,g) ? g : (g==='f'?'m':'f');
      return '<button type="button" class="mx-yc" data-yoga="'+id+'"><img src="'+ySrc(id,gg,'end')+'" alt="" loading="lazy"><b>'+esc(y?y[1]:id)+'</b></button>'; }).join('')+'</div></div>';
    if(str.length) h += '<div class="mx-sec"><h3>🤸 '+(hi?'स्ट्रेच और मोबिलिटी':'Stretch and mobility')+' <small>'+str.length+'</small></h3><div class="mxwl">'+str.slice(0,6).map(function(id){ return mxEx(id); }).join('')+'</div></div>';
    return h;
  }
  /* the same card as the Workout tab (start and end photos, sets x reps, kcal), drawn smaller */
  function mxEx(id){ try{ return exItem(id,libItem(id),false); }catch(e){ return libRow(id); } }
  function mxPaintInfo(){
    var gr = MX.sel ? mxGrp(MX.sel) : null, hi = mxHi(), inf = $('mxinfo'), ls = $('mxlist'); if(!inf || !ls) return;
    if(typeof figG!=='undefined') figG = mxG();
    inf.innerHTML = gr ? '<h2>'+esc(mxName(gr))+'</h2><p>'+esc(gr.d)+'</p>'+(typeof mgHtml==='function' ? mgHtml(gr.id,mxG()) : '')
      : '<h2>'+(hi?'हर मसल के लिए एक्सरसाइज़':'Find exercises for any muscle')+'</h2><p>'+(hi?'शरीर पर किसी भी मसल को टैप करें या ऊपर से चुनें। हम उसके अंदर ले जाकर मसल दिखाएँगे, फिर उसकी एक्सरसाइज़, योग और स्ट्रेच।':'Tap a muscle on the body or pick one above. We zoom in, show the muscle under the skin, then list the exercises, yoga poses and stretches that work it.')+'</p>';
    ls.innerHTML = gr ? mxList(gr) : '';
    if(typeof mgStart==='function') mgStart();
    Array.prototype.forEach.call(document.querySelectorAll('#mxchips .cb'),function(c){ var on = c.getAttribute('data-mxm')===MX.sel; c.classList.toggle('on',on); c.setAttribute('aria-pressed',on); });
  }
  function mxShell(){
    var o = $('mxov'), g = mxG(), hi = mxHi();
    o.innerHTML = '<header class="mx-top"><button type="button" class="mx-x" data-mxa="close" aria-label="Close">✕</button><div class="mx-tt"><small>Pro+</small><b>Muscle Explorer</b></div>'
      +'<div class="mx-seg" role="group" aria-label="Body"><button type="button" data-mxa="g" data-v="m">'+(hi?'पुरुष':'Male')+'</button><button type="button" data-mxa="g" data-v="f">'+(hi?'महिला':'Female')+'</button></div></header>'
      +'<div class="mx-sc" id="mxsc"><div class="mx-wrap"><div class="mx-stage" id="mxstage"><div class="mx-turn" id="mxturn"><div class="mx-body" id="mxbody"></div></div>'
      +'<p class="mx-hint" id="mxhint">'+(hi?'शरीर पर किसी मसल को टैप करें':'Tap any muscle on the body')+'</p><div class="mx-ctl" id="mxctl"></div></div>'
      +'<div class="mx-chips scrollx" id="mxchips">'+MXG.map(function(x){ return '<button type="button" class="cb" data-mxm="'+x.id+'" aria-pressed="false">'+esc(mxName(x))+'</button>'; }).join('')+'</div>'
      +'<div class="mx-info" id="mxinfo"></div><div id="mxlist"></div></div></div>';
    mxSeg(); mxPaintBody(); mxPaintCtl(); mxPaintInfo(); mxWire();
  }
  function mxSeg(){ Array.prototype.forEach.call(document.querySelectorAll('.mx-seg button'),function(b){ var on = b.getAttribute('data-v')===mxG(); b.classList.toggle('on',on); b.setAttribute('aria-pressed',on); }); }
  /* drag sideways to turn the body; a long drag turns it around */
  var mxMove = null, mxUp = null;
  function mxWire(){
    var t = $('mxturn'); if(!t) return; var sx = null, dx = 0;
    t.addEventListener('pointerdown',function(e){ if(MX.zoom || MX.busy) return; sx = e.clientX; dx = 0; t.classList.add('drag'); });
    window.addEventListener('pointermove',mxMove = function(e){ if(sx===null) return; dx = e.clientX-sx; if(Math.abs(dx)>6) t.style.transform = 'rotateY('+Math.max(-60,Math.min(60,dx/3))+'deg)'; });
    window.addEventListener('pointerup',mxUp = function(){ if(sx===null) return; sx = null; t.classList.remove('drag'); t.style.transform = ''; if(Math.abs(dx)>140) mxFlip(); if(Math.abs(dx)>6) MX.drag = Date.now(); });
  }
  function mxUnwire(){ if(mxMove) window.removeEventListener('pointermove',mxMove); if(mxUp) window.removeEventListener('pointerup',mxUp); mxMove = mxUp = null; }
  function mxFlip(cb){
    var t = $('mxturn'); if(!t || MX.flipping) return; MX.flipping = 1;
    t.classList.add('half');
    setTimeout(function(){ MX.face = MX.face==='f'?'b':'f'; mxPaintBody(); mxPaintCtl(); t.classList.remove('half'); t.classList.add('from');
      t.offsetWidth; t.classList.remove('from'); setTimeout(function(){ MX.flipping = 0; if(cb) cb(); },460); },420);
  }
  function mxTour(){
    if(MX.busy) return; MX.busy = 1; var s = $('mxstage'); s.classList.add('touring');
    var done = function(){ MX.busy = 0; s.classList.remove('touring'); };
    if(MX.zoom) mxZoomOut(function(){ mxFlip(function(){ mxFlip(done); }); }); else mxFlip(function(){ mxFlip(done); });
  }
  /* 1. fly in on the real body, 2. open two frames: outside and inside */
  function mxZoomIn(){
    var gr = mxGrp(MX.sel); if(!gr || MX.zoom || MX.busy) return; MX.busy = 1;
    var o = mxSpot(gr);
    var go = function(){
      var sp = mxSpot(gr).s, b = $('mxbody'), st = $('mxstage'); if(!sp || !b){ MX.busy = 0; return; }
      b.style.transformOrigin = sp.x+'% '+sp.y+'%'; st.classList.add('flying'); b.classList.add('fly');
      setTimeout(function(){
        MX.zoom = 1; st.insertAdjacentHTML('beforeend',mxSplitHtml(gr)); mxPaintCtl();
        var sl = $('mxsplit'); mxFitCrop(); sl.offsetWidth; sl.classList.add('in');
        setTimeout(function(){ sl.classList.add('two'); setTimeout(mxFitCrop,30); setTimeout(mxFitCrop,720); MX.busy = 0; },650);
      },1250);
    };
    if(MX.face!==o.face) mxFlip(go); else go();
  }
  function mxZoomOut(cb){
    var sl = $('mxsplit'), b = $('mxbody'), st = $('mxstage');
    if(sl){ sl.classList.remove('two'); setTimeout(function(){ sl.classList.remove('in'); },250); }
    setTimeout(function(){ if(sl && sl.parentNode) sl.parentNode.removeChild(sl); if(b) b.classList.remove('fly'); if(st) st.classList.remove('flying'); MX.zoom = 0; mxPaintCtl(); setTimeout(function(){ if(cb) cb(); },900); },650);
  }
  function mxPick(id,auto){
    if(MX.busy) return;
    var next = function(){ MX.sel = id; MX.more = 0; mxPaintBody(); mxPaintCtl(); mxPaintInfo(); if(auto) setTimeout(mxZoomIn,120); else { var o = mxSpot(mxGrp(id)); if(o.face!==MX.face) mxFlip(); } };
    if(MX.zoom) mxZoomOut(next); else next();
  }
  function mxOpen(){
    if(!pfOk()){ if(typeof openPlans==='function') openPlans(); else show('s-pay'); return; }
    MX = {face:'f', g:'', sel:'', zoom:0, more:0};
    mxFigG0 = typeof figG!=='undefined' ? figG : null;
    var o = document.createElement('div'); o.className = 'pfov mxov'; o.id = 'mxov'; o.setAttribute('role','dialog'); o.setAttribute('aria-modal','true'); o.setAttribute('aria-label','Muscle Explorer');
    document.body.appendChild(o); document.documentElement.classList.add('gai-lock');
    /* no pinch-zoom or page bounce behind it: only the inside scrolls */
    o.addEventListener('gesturestart',function(e){ e.preventDefault(); });
    o.addEventListener('touchmove',function(e){ if(e.touches && e.touches.length>1) e.preventDefault(); },{passive:false});
    mxShell(); requestAnimationFrame(function(){ o.classList.add('open'); });
  }
  function mxClose(){ var o = $('mxov'); if(!o) return; mxUnwire(); if(typeof figG!=='undefined') figG = mxFigG0; o.classList.remove('open'); document.documentElement.classList.remove('gai-lock'); setTimeout(function(){ if(o.parentNode) o.parentNode.removeChild(o); },250); MX = null; }
  document.addEventListener('click',function(e){
    if(e.target.closest && e.target.closest('[data-mxopen]')){ mxOpen(); return; }
    var o = $('mxov'); if(!o || !o.contains(e.target) || !MX) return;
    var m = e.target.closest('[data-mxm]');
    if(m){ if(MX.drag && Date.now()-MX.drag<300) return; var body = m.tagName.toLowerCase()==='ellipse'; mxPick(m.getAttribute('data-mxm'),body); return; }
    var b = e.target.closest('[data-mxa]'); if(!b) return;
    var a = b.getAttribute('data-mxa');
    if(a==='close') mxClose();
    else if(a==='g'){ if(MX.busy) return; var v = b.getAttribute('data-v'); var go = function(){ MX.g = v; mxSeg(); mxPaintBody(); mxPaintInfo(); }; if(MX.zoom) mxZoomOut(go); else go(); }
    else if(a==='flip'){ if(!MX.busy) mxFlip(); }
    else if(a==='tour') mxTour();
    else if(a==='in') mxZoomIn();
    else if(a==='out'){ if(!MX.busy) mxZoomOut(); }
    else if(a==='more'){ var sc = $('mxsc'), y = sc ? sc.scrollTop : 0; MX.more = 1; mxPaintInfo(); if(sc) sc.scrollTop = y; }
  });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape' && $('mxov') && !document.querySelector('.yov')) mxClose(); });
  /* the card on the Pro+ page, under the pain finder */
  function mxCardHtml(){
    var g = pfG(), d = [['pec','r'],['abs',''],['quad','l'],['fdelt','l']].map(function(x,i){ var p = pfPt('f',x[0],x[1],g); return p ? '<i class="ppd'+(i?' d'+(i%3+1):'')+'" style="left:'+p[0]+'%;top:'+p[1]+'%"></i>' : ''; }).join('');
    return '<button type="button" class="prpain prmx" data-mxopen="1">'
      +'<span class="ppimg"><span class="ppbox"><img src="'+pfFig('f',g)+'" alt="" loading="lazy">'+d+'</span></span>'
      +'<span class="pptx"><small>Pro+ · New</small><b>Muscle Explorer</b><em>Tap any muscle on the body, zoom inside it, and get the exercises, yoga and stretches that train it.</em>'
      +'<span class="pcmeta">💪 '+MXG.length+' muscle groups · male and female</span><i class="pcgo">Explore muscles ›</i></span></button>';
  }
