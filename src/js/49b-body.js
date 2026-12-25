  /* ---------- Body journey (Professional): a realistic 3D character that follows your plan week by week ----------
     Renders of the KDN models (or, later, of you from 4 photos) at set BMI stages, with turntable views.
     The body shown is always the one your plan expects for today: it changes by itself as the weeks pass. */
  /* Stages by BMI (renders made at 178 cm for men, 165 cm for women): 0=BMI 20, 1=23, 2=26, 3=29, 4=32, 5=36 */
  /* functions, not vars: the home card is drawn at start-up before this part of the file has run */
  function avB(){ return [20,23,26,29,32,36,17,21.5,24.5,27.5,30.5,34,40,38,17,18.5,20,22,24,26,28,30,32.5,35,0,0,0,0,0,0,15,17,18.5,20,22,24,26,28,30,32.5,35,38,41,45,50,55,62,70]; }   /* 30-47: the full 36-angle set, BMI 15 to 70, men and women */   /* 13: BMI 38, the first of the new 36-angle renders */   /* 6-12: in-between sizes and very thin / very heavy, used once their renders are in */
  function avStages(){ var L = []; for(var i=30;i<=47;i++) L.push(i); return {"m":L,"f":L}; }   /* stages made so far */
  function avDiag(){ return {"m":[0,1,2,3,4,5],"f":[0,1,2,3,4,5]}; }   /* stages that also have the 4 three-quarter views */
  function avViews(g,st){ if(st>=13){ var A=[]; for(var a=0;a<360;a+=10) A.push('a'+('00'+a).slice(-3)); return A; } return avDiag()[g].indexOf(st)>=0 ? ["front","fr","right","br","back","bl","left","fl"] : ["front","right","back","left"]; }
  function avList(g){ return avStages()[g]; }
  /* 40 frames round the body (every 9 degrees): the 8 real renders plus 4 in-between frames made from them, for a smooth turn.
     When you let go it settles on the nearest real render, so the still picture is always a sharp one. */
  function avFrames(g,st){ var vs = avViews(g,st); if(vs.length!==8) return vs.map(function(v){ return {src:avSrc(g,st,v), real:1}; });
    /* only the in-between frames next to a real render are used (the middle ones were blurry) */
    var L = []; for(var k=0;k<40;k++){ var j = k%5===2 ? k-1 : k%5===3 ? k+1 : k; L.push(k%5===0 ? {src:avSrc(g,st,vs[k/5]), real:1} : {src:'assets/avatar/i-'+g+'-'+st+'-'+(j<10?'0':'')+j+'.webp?v=2', real:0}); } return L; }
  function avSrc(g,st,v){ return 'assets/avatar/b-'+g+'-'+st+'-'+v+'.webp?v=cut2'; }  /* ?v: new version of the renders with the background cut out (old copies stay in phone caches) */
  function avNear(g,bmi){ var L = avList(g), best = L[0]; L.forEach(function(st){ if(Math.abs(avB()[st]-bmi) < Math.abs(avB()[best]-bmi)) best = st; }); return best; }
  /* only the body for this BMI is loaded; small differences inside a stage and your height are shown by gently resizing it */
  function avImgs(g,id,bmi,hcm){ if(myOn()) return myImgs(id,bmi,hcm); var st = avNear(g,bmi), vs = avViews(g,st), h = '';
    avFrames(g,st).forEach(function(f,vi,all){ h += '<img class="avim'+(f.real?'':' avin')+'" data-st="'+st+'" data-a="'+(vi*360/all.length)+'" '+(vi?'data-src':'src')+'="'+f.src+'" alt="" decoding="async" draggable="false">'; });
    /* only the front view loads with the page; the other angles load a moment later (or at the first touch), so the page opens faster */
    setTimeout(function(){ avWarm(document.getElementById(id)); }, 2500);
    /* real height: the frame stands for 190 cm, so a 6 ft man is visibly taller than a 5 ft 3 in woman */
    var k = Math.max(0.7,Math.min(1.02,(hcm||(g==='f'?165:178))/190));
    var d = bmi-avB()[st], wx = d>0 && avB()[st]>=36 ? Math.min(1.45,1+d*0.014) : d<0 && avB()[st]<=20 ? Math.max(0.86,1+d*0.02) : Math.max(0.95,Math.min(1.05,1+d*0.014));   /* beyond the heaviest / thinnest render: widen or narrow it until those renders are in */
    var sx = k*wx, sy = k;
    return '<div class="avbox" id="'+id+'" style="--sx:'+sx.toFixed(3)+';--sy:'+sy.toFixed(3)+'">'+h+'</div>'; }
  function avWarm(box){ if(!box || box.__warm) return; box.__warm = 1; Array.prototype.forEach.call(box.querySelectorAll('img[data-src]'),function(im){ im.src = im.getAttribute('data-src'); im.removeAttribute('data-src'); }); }
  document.addEventListener('pointerdown',function(e){ var b = e.target.closest && e.target.closest('.avbox'); if(b) avWarm(b); },true);
  /* one clean view at a time (no blending, which left ghost outlines) */
  function avPaint(box,g,bmi,ang){ if(!box) return; if(box.classList.contains('mine')){ myPaint(box,bmi,ang); return; } var st = avNear(g,bmi), n = avFrames(g,st).length, step = 360/n;
    if(!box.__dec){ box.__dec = 1; var ims = box.querySelectorAll('.avim.avin'), left = ims.length;   /* in-between frames are used only when all are decoded: no blank (blinking) frames */
      Array.prototype.forEach.call(ims,function(im){ im.loading = 'eager'; (im.decode ? im.decode() : Promise.resolve()).catch(function(){}).then(function(){ if(--left<=0) box.__ready = 1; }); }); }
    if(!box.__ready && n===40){ n = 8; step = 45; }
    ang = ((ang%360)+360)%360; var a0 = (Math.round(ang/step)%n)*step;
    var fr = Math.max(-1,Math.min(1,(((ang-a0+540)%360)-180)/(step/2)));   /* how far between this view and the next: squeeze a little, as a real body narrows while it turns */
    /* blend into the next view only in the middle of the step, so turning is smooth without ghost outlines */
    var tgt = box.querySelector('.avim[data-st="'+st+'"][data-a="'+a0+'"]'); if(tgt && !(tgt.complete && tgt.naturalWidth)){ var cur = box.__shown; if(cur!=null) a0 = cur; }   /* that angle hasn't arrived yet: keep the last one shown */
    box.__shown = a0;
    var a1 = (((a0 + (fr>=0?1:-1)*step) % 360) + 360) % 360, w1 = 0;   /* hard switch (no ghosts); smooth once the 36-angle renders are in */
    Array.prototype.forEach.call(box.querySelectorAll('.avim'),function(im){ if(+im.getAttribute('data-st')!==st){ im.style.opacity = 0; return; } var a = +im.getAttribute('data-a'), o = a===a0 ? 1-w1 : a===a1 ? w1 : 0; im.style.opacity = o.toFixed(3); im.style.transform = ''; }); }
  /* turns only while you drag it, slowly, the way your finger moves; stays still otherwise */
  function avSpin(box,g,getBmi){
    if(!box) return; var x0 = null, ang = 0, lastX = 0, tilt = 0;
    var paint = function(){ avPaint(box,g,getBmi(),ang); box.style.setProperty('--tilt',tilt.toFixed(1)+'deg'); };
    box.addEventListener('pointerdown',function(e){ x0 = e.clientX; lastX = e.clientX; box.__mv = 0; if(box.setPointerCapture) box.setPointerCapture(e.pointerId); });
    box.addEventListener('pointermove',function(e){ if(x0==null) return; var dx = e.clientX-lastX; lastX = e.clientX; box.__mv = (box.__mv||0)+Math.abs(dx); ang -= dx*0.45; tilt = Math.max(-10,Math.min(10,-dx*1.2)); paint(); });
    var settle = 0;
    var up = function(){ x0 = null; tilt = 0; cancelAnimationFrame(settle);
      var sn = box.querySelector('.avim.avin') ? 45 : 10, target = Math.round(ang/sn)*sn;   /* the nearest real render */
      (function go(){ ang += (target-ang)*0.25; if(Math.abs(target-ang) < 0.6){ ang = target; paint(); return; } paint(); settle = requestAnimationFrame(go); })(); };
    box.addEventListener('pointerup',up); box.addEventListener('pointercancel',up);
    paint();
  }

  function bjOk(){ return (typeof fPro==='function' && fPro()) || (typeof isMem==='function' && isMem()) || (typeof isFree==='function' && isFree()); }   /* gym members get the body model too */
  function bjData(){
    if(typeof S==='undefined' || !S || typeof calc!=='function') return null;
    var r = calc(S), sw = S.startWeight>0 ? S.startWeight : S.weight, wks = r.weeks>0 ? r.weeks : 0;
    var start = S.startDate || todayKey(), el = Math.max(0,(dayNum(todayKey())-dayNum(start))/7);
    var list = wEntries(), last = list.length ? list[list.length-1] : null;
    return {r:r, sw:sw, tw:r.tw, wks:wks, start:start, nowWk:Math.min(wks||0, el), last:last, h:S.height||170, g:S.gender==='female'?'f':'m', age:S.age||30};
  }
  function bjAt(d,w){ if(!(d.wks>0)) return d.sw; return d.sw + (d.tw-d.sw)*Math.min(1,Math.max(0,w/d.wks)); }
  function bjBmi(d,kg){ return kg/Math.pow(d.h/100,2) + Math.max(0,Math.min(1.5,(d.age-30)*0.05)); } /* older bodies carry a little more fat round the middle at the same BMI */
  function bjNow(d){ return bjAt(d,d.nowWk); }
  function bjWkDate(d,w){ var t = new Date(d.start+'T12:00:00'); t.setDate(t.getDate()+Math.round(w*7)); return t.toLocaleDateString('en-IN',{day:'numeric',month:'short'}); }
  function bjR1(x){ return Math.round(x*10)/10; }

  /* ---- other views in the full screen: inside (muscle and fat, front and side) and where the fat sits (belly or hips and thighs) ---- */
  var BJM = 'out';
  function bjAlt(g,st,mode,hcm){
    var L = mode==='in' ? ['000','090'].map(function(a){ return 'assets/avatar/in-'+g+'-'+st+'-'+a+'.webp?v=1'; })
      : ['000','090','180','270'].map(function(a){ return 'assets/avatar/sh-'+g+'-'+st+'-'+mode+'-'+a+'.webp?v=1'; });
    var k = Math.max(0.7,Math.min(1.02,(hcm||(g==='f'?165:178))/190));
    return '<div class="avbox bjalt" id="bjav" style="--sx:'+k.toFixed(3)+';--sy:'+k.toFixed(3)+'">'+L.map(function(s,i){ return '<img class="avim" data-i="'+i+'" src="'+s+'" alt="" draggable="false" style="opacity:'+(i?0:1)+'" onerror="this.remove()">'; }).join('')+'</div>';
  }
  function bjAltSpin(box){
    if(!box) return; var x0 = null, acc = 0, i = 0;
    var show = function(){ var ims = box.querySelectorAll('.avim'), n = ims.length; if(!n) return; i = ((i%n)+n)%n; Array.prototype.forEach.call(ims,function(im,j){ im.style.opacity = j===i ? 1 : 0; }); };
    box.addEventListener('pointerdown',function(e){ x0 = e.clientX; acc = 0; if(box.setPointerCapture) box.setPointerCapture(e.pointerId); });
    box.addEventListener('pointermove',function(e){ if(x0==null) return; acc += e.clientX-x0; x0 = e.clientX; if(Math.abs(acc)>40){ i += acc<0 ? 1 : -1; acc = 0; show(); } });
    var up = function(){ if(x0!=null && Math.abs(acc)<6 && !box.__mvd){ i++; show(); } x0 = null; };
    box.addEventListener('pointerup',up); box.addEventListener('pointercancel',function(){ x0 = null; });
    show();
  }
  /* ---- full-screen view (fits the screen, no scrolling) ---- */
  function bjHtml(d){
    var kg = bjNow(d), wk = Math.min(d.wks||0, Math.floor(d.nowWk)+1), lose = d.tw<d.sw;
    var h = '<div class="bjtop"><div><small>Pro+ · Body journey</small><b>'+(d.wks ? 'Week '+wk+' of '+d.wks : 'Your body')+'</b></div><button type="button" class="bjx" data-bjx aria-label="Close">×</button></div>';
    var stN = avNear(d.g,bjBmi(d,kg)), canShape = avB()[stN]>=24;
    h += '<div class="bjmodes" role="tablist">'+[['out','Outside'],['in','Inside']].concat(canShape?[['belly','Belly fat'],['lower','Hips & thighs']]:[]).map(function(x){ return '<button type="button" role="tab" data-bjm="'+x[0]+'" class="'+((BJM===x[0]||(!canShape&&x[0]==='out'&&BJM!=='in'))?'on':'')+'">'+x[1]+'</button>'; }).join('')+'</div>';
    h += '<div class="bjstage">'+(BJM==='out'||(!canShape&&BJM!=='in') ? avImgs(d.g,'bjav',bjBmi(d,kg),d.h) : bjAlt(d.g,stN,BJM,d.h))+(BJM==='in'?'<div class="bjlegend"><span><i class="m"></i>Muscle</span><span><i class="f"></i>Fat</span></div>':'')+'<div class="bjtag"><b>'+bjR1(kg)+' kg</b><small>BMI '+bjR1(kg/Math.pow(d.h/100,2))+' · plan for today</small></div><div class="bjgoal"><small>Goal</small><b>'+bjR1(d.tw)+' kg</b><small>'+(d.wks?'by '+bjWkDate(d,d.wks):'')+'</small></div><p class="bjhint">Drag to turn 360°</p></div>';
    var pct = d.wks ? Math.round(Math.min(1,d.nowWk/d.wks)*100) : 0;
    h += '<div class="bjbar"><i style="width:'+pct+'%"></i></div><div class="bjbarl"><span>Start '+bjR1(d.sw)+' kg</span><span>'+pct+'% of the plan</span><span>Goal '+bjR1(d.tw)+' kg</span></div>';
    var diff = d.last ? d.last.kg - kg : 0, ahead = lose ? diff<0 : diff>0;
    h += '<div class="bjrow"><div class="bjcheck"><b>Weekly check-in</b>'
      +(d.last ? '<span class="bjmsg '+(Math.abs(diff)<0.6||ahead?'ok':'warn')+'">Last: '+d.last.kg+' kg · '+(Math.abs(diff)<0.6 ? 'right on track' : ahead ? bjR1(Math.abs(diff))+' kg ahead' : bjR1(Math.abs(diff))+' kg behind plan')+'</span>' : '<span class="bjmsg">Weigh in once a week, in the morning.</span>')
      +'<div class="bjin"><input type="number" id="bjkg" inputmode="decimal" step="0.1" min="20" max="300" placeholder="Today’s weight (kg)"><button type="button" class="bjsave" data-bjsave>Save</button></div><p class="bjerr" id="bjerr"></p></div>'
      +'</div>';
    h += '<p class="bjfoot">The body follows your plan and changes by itself each week. It is an estimate for your height, weight and age: where the change shows first is different for everyone.</p>';
    return h;
  }
  function bjOpen(){
    if(!bjOk()){ if(typeof fUp==='function') fUp(); return; }
    var d = bjData(); if(!d){ if(typeof toast==='function') toast('Make your plan first.'); return; }
    var o = document.createElement('div'); o.className = 'bjov'; o.setAttribute('role','dialog'); o.setAttribute('aria-label','Body journey');
    o.innerHTML = '<div class="bjfull" id="bjfull">'+bjHtml(d)+'</div>';
    document.body.appendChild(o); document.documentElement.classList.add('gai-lock');
    BJM = 'out';
    var wire = function(){ var b = $('bjav'); if(b && b.classList.contains('bjalt')) bjAltSpin(b); else avSpin(b,d.g,function(){ return bjBmi(d,bjNow(d)); }); };
    wire();
    var shut = function(){ o.classList.add('out'); document.documentElement.classList.remove('gai-lock'); setTimeout(function(){ if(o.parentNode) o.parentNode.removeChild(o); },180); };
    o.addEventListener('click',function(e){
      if(e.target.closest('[data-bjx]')){ shut(); return; }
      var mb = e.target.closest('[data-bjm]'); if(mb){ BJM = mb.getAttribute('data-bjm'); $('bjfull').innerHTML = bjHtml(d); wire(); return; }
      if(e.target.closest('[data-bjkdn]')){ myForget().then(function(){ d = bjData(); $('bjfull').innerHTML = bjHtml(d); wire(); if(typeof toast==='function') toast('Back to the KDN model.'); }); return; }
      if(e.target.closest('[data-bjme]')){ bjPhotos(); return; }
      if(e.target.closest('[data-bjsave]')){
        var kg = parseFloat(($('bjkg')||{}).value), err = addWeight(todayKey(),kg);
        if(err){ $('bjerr').textContent = err; return; }
        if(typeof toast==='function') toast('Weight saved.');
        d = bjData(); $('bjfull').innerHTML = bjHtml(d); wire();
      }
    });
  }

  /* ---- "Make it look like me": 4 photos, 2-minute build ---- */
  var BJP = {front:null, back:null, left:null, right:null};
  function bjPhotosHtml(){
    var slot = function(k,lab){ var f = BJP[k]; return '<label class="bjps'+(f?' on':'')+'"><input type="file" accept="image/*" data-bjp="'+k+'" hidden>'+(f?'<img src="'+f.url+'" alt="">':'<span class="bjpsi" aria-hidden="true">＋</span>')+'<b>'+lab+'</b></label>'; };
    var all = BJP.front && BJP.back && BJP.left && BJP.right;
    return '<div class="bjtop"><div><small>Pro+ · Body journey</small><b>Make it look like me</b></div><button type="button" class="bjx" data-bjpx aria-label="Close">×</button></div>'
      +'<ul class="bjrules"><li>Wear fitted clothes: a gym T-shirt and track pants or leggings. Not loose, not too tight.</li><li>Stand straight against a plain wall in good light, arms a little away from your body.</li><li>Your whole body, head to feet, must be in each photo.</li></ul>'
      +'<div class="bjpgrid">'+slot('front','Front')+slot('right','Right side')+slot('back','Back')+slot('left','Left side')+'</div>'
      +'<button type="button" class="bjgo" data-bjbuild'+(all?'':' disabled')+'>Build my 3D character</button>'
      +'<p class="bjfoot">Your photos stay on this phone. They are never uploaded. Not for anyone under 18.</p>';
  }
  function bjPhotos(){
    var o = document.createElement('div'); o.className = 'bjov bjov2'; o.innerHTML = '<div class="bjfull" id="bjpf">'+bjPhotosHtml()+'</div>'; document.body.appendChild(o);
    var shut = function(){ o.classList.add('out'); setTimeout(function(){ if(o.parentNode) o.parentNode.removeChild(o); },180); };
    o.addEventListener('change',function(e){ var k = e.target.getAttribute && e.target.getAttribute('data-bjp'); if(!k || !e.target.files[0]) return;
      var f = e.target.files[0]; BJP[k] = {file:f, url:URL.createObjectURL(f)}; $('bjpf').innerHTML = bjPhotosHtml(); });
    o.addEventListener('click',function(e){
      if(e.target.closest('[data-bjpx]')){ shut(); return; }
      if(e.target.closest('[data-bjbuild]')) bjBuild($('bjpf'));
    });
  }
  function bjBuild(el){
    var end = Date.now()+120000, steps = ['Reading your 4 photos','Finding your body in each photo','Measuring your shoulders, waist and hips','Building your 3D character','Making every week of your plan'];
    el.innerHTML = '<div class="bjbuild"><div class="bjring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" class="bg"/><circle cx="60" cy="60" r="52" class="fg" id="bjrg"/></svg><b id="bjct">2:00</b></div><p id="bjst">'+steps[0]+'</p></div>';
    var made = myMake(), iv = setInterval(function(){
      var left = Math.max(0,end-Date.now()), s = Math.ceil(left/1000), rg = $('bjrg');
      if(!rg){ clearInterval(iv); return; }
      $('bjct').textContent = Math.floor(s/60)+':'+('0'+(s%60)).slice(-2);
      rg.style.strokeDashoffset = String(327*(left/120000));
      $('bjst').textContent = steps[Math.min(steps.length-1, Math.floor((120000-left)/24000))];
      if(left<=0){ clearInterval(iv); made.then(function(r){ bjBuilt(el,r); }); }
    },250);
  }
  function bjBuilt(el,r){
    Object.keys(BJP).forEach(function(k){ if(BJP[k]) URL.revokeObjectURL(BJP[k].url); BJP[k] = null; });
    if(r && r.ok){ myRefresh();
      el.innerHTML = '<div class="bjbuild"><b class="bjdone">Your 3D character is ready</b><p>It is built from your own photos and now follows your plan: as your weight goes down or up, your body on screen changes with it.</p><button type="button" class="bjgo" data-bjpx>See it</button></div>'; return; }
    el.innerHTML = '<div class="bjbuild"><b class="bjdone">We could not read your photos</b><p>'+esc((r&&r.msg)||'Please try again.')+'</p><button type="button" class="bjgo" data-bjpx>OK</button></div>';
  }

  /* ---- Your own character, made on this phone from your 4 photos (nothing is uploaded) ----
     Each photo: the plain wall behind you is cut away, the body is lined up the same way in all 4,
     then saved on this phone. When your plan weight changes, the body is drawn wider or slimmer,
     most at the belly, waist and hips, less at the chest and thighs, least at the head, arms' ends and feet. */
  var MY = {on:false, im:{}, meta:null, cache:{}};
  var MYV = ['front','right','back','left'];
  function myOn(){ return false; }   /* own-photo characters are switched off: everyone sees the KDN model */
  function myDb(){ return new Promise(function(ok,no){ try{ var q = indexedDB.open('kdn-me',1); q.onupgradeneeded = function(){ q.result.createObjectStore('av'); }; q.onsuccess = function(){ ok(q.result); }; q.onerror = function(){ no(q.error); }; }catch(e){ no(e); } }); }
  function myPut(v){ return myDb().then(function(db){ return new Promise(function(ok,no){ var t = db.transaction('av','readwrite'); if(v) t.objectStore('av').put(v,'set'); else t.objectStore('av').delete('set'); t.oncomplete = function(){ ok(); }; t.onerror = function(){ no(t.error); }; }); }); }
  function myGet(){ return myDb().then(function(db){ return new Promise(function(ok){ var q = db.transaction('av').objectStore('av').get('set'); q.onsuccess = function(){ ok(q.result||null); }; q.onerror = function(){ ok(null); }; }); }).catch(function(){ return null; }); }
  function myLoad(){
    return myGet().then(function(v){
      if(!v || !v.views){ MY.on = false; return false; }
      return Promise.all(MYV.map(function(k){ return new Promise(function(ok){ var im = new Image(); im.onload = function(){ ok([k,im]); }; im.onerror = function(){ ok([k,null]); }; im.src = URL.createObjectURL(v.views[k]); }); }))
        .then(function(L){ var im = {}, good = true; L.forEach(function(x){ im[x[0]] = x[1]; if(!x[1]) good = false; }); if(!good) return false; MY.im = im; MY.meta = v.meta; MY.cache = {}; MY.cen = {}; MY.on = true; return true; });
    });
  }
  function myImgs(id,bmi,hcm){
    var m = MY.meta, sy = Math.max(0.94,Math.min(1.06,(hcm||m.h)/m.h));
    return '<div class="avbox mine" id="'+id+'" style="--sx:1;--sy:'+sy.toFixed(3)+'"><canvas class="avim" width="600" height="900" style="opacity:1"></canvas></div>'; }
  /* how much each height band of the body widens with fat: 0 = top of head, 1 = soles of the feet */
  function myBand(t){
    var P = [[0,.15],[.12,.2],[.17,.45],[.27,.7],[.36,.95],[.44,1.1],[.52,1.05],[.6,.85],[.7,.6],[.8,.35],[.9,.2],[1,.12]];
    for(var i=1;i<P.length;i++) if(t<=P[i][0]){ var a = P[i-1], b = P[i], u = (t-a[0])/(b[0]-a[0]); return a[1]+(b[1]-a[1])*u; }
    return .12; }
  function myWarp(k,f){
    var key = k+'|'+f.toFixed(3); if(MY.cache[key]) return MY.cache[key];
    var im = MY.im[k], m = MY.meta.v[k], c = document.createElement('canvas'); c.width = 600; c.height = 900; var x = c.getContext('2d');
    if(Math.abs(f-1)<0.004){ x.drawImage(im,0,0); }
    else { var top = m.t, bot = m.b, C = myCentres(k);
      for(var y=0;y<900;y++){ var t = Math.max(0,Math.min(1,(y-top)/Math.max(1,bot-top))), s = 1+(f-1)*myBand(t), cx = C[y];
        x.drawImage(im,0,y,600,1,cx-cx*s,y,600*s,1); } }
    var n = Object.keys(MY.cache); if(n.length>24) MY.cache = {};
    MY.cache[key] = c; return c; }
  /* the middle of the body on every row, so each part widens around itself (not around one line down the photo) */
  function myCentres(k){ MY.cen = MY.cen || {}; if(MY.cen[k]) return MY.cen[k];
    var c = document.createElement('canvas'); c.width = 600; c.height = 900; var x = c.getContext('2d'); x.drawImage(MY.im[k],0,0);
    var p = x.getImageData(0,0,600,900).data, C = new Float32Array(900), last = 300;
    for(var y=0;y<900;y++){ var a = -1, b = -1; for(var xx=0;xx<600;xx++){ if(p[(y*600+xx)*4+3]>100){ if(a<0) a = xx; b = xx; } }
      C[y] = a<0 ? last : (a+b)/2; last = C[y]; }
    /* smooth it so the outline stays clean */
    var S = new Float32Array(900); for(y=0;y<900;y++){ var sum = 0, n = 0; for(var d=-12;d<=12;d++){ var yy = y+d; if(yy>=0 && yy<900){ sum += C[yy]; n++; } } S[y] = sum/n; }
    MY.cen[k] = S; return S; }
  function myPaint(box,bmi,ang){
    var cv = box.querySelector('canvas'); if(!cv || !MY.on) return;
    ang = ((ang%360)+360)%360; var k = MYV[Math.round(ang/90)%4];
    /* width of a body section grows with the square root of the weight it carries */
    var f = Math.max(0.72,Math.min(1.4,Math.sqrt(bmi/MY.meta.bmi)));
    var src = myWarp(k,f), x = cv.getContext('2d'); x.clearRect(0,0,600,900); x.drawImage(src,0,0);
    var fr = Math.max(-1,Math.min(1,(((ang-Math.round(ang/90)*90)+540)%360-180)/45)); cv.style.transform = 'scaleX('+(1-0.09*Math.abs(fr)).toFixed(3)+')'; }
  /* cut the plain background away: flood from the photo's edges through pixels that look like the wall */
  function myCut(file){
    return new Promise(function(ok,no){
      var u = URL.createObjectURL(file), im = new Image();
      im.onerror = function(){ no('One of the photos could not be opened. Please use a normal JPG or PNG photo.'); };
      im.onload = function(){
        var sc = Math.min(1,1000/Math.max(im.naturalWidth,im.naturalHeight)), W = Math.round(im.naturalWidth*sc), H = Math.round(im.naturalHeight*sc);
        var c = document.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d'); x.drawImage(im,0,0,W,H); URL.revokeObjectURL(u);
        var D = x.getImageData(0,0,W,H), p = D.data, N = W*H, bg = new Uint8Array(N), Q = new Int32Array(N), qh = 0, qt = 0;
        var br = [], i, j;
        for(i=0;i<W;i++){ br.push(i); br.push((H-1)*W+i); } for(j=0;j<H;j++){ br.push(j*W); br.push(j*W+W-1); }
        var lum = function(q){ return p[q*4]*0.3+p[q*4+1]*0.59+p[q*4+2]*0.11; };
        var near = function(a,b2,t){ return Math.abs(p[a*4]-p[b2*4])+Math.abs(p[a*4+1]-p[b2*4+1])+Math.abs(p[a*4+2]-p[b2*4+2])<t; };
        br.forEach(function(q){ if(!bg[q]){ bg[q] = 1; Q[qt++] = q; } });
        while(qh<qt){ var q = Q[qh++], qx = q%W, qy = (q/W)|0;
          var nb = [qx>0?q-1:-1, qx<W-1?q+1:-1, qy>0?q-W:-1, qy<H-1?q+W:-1];
          for(var z=0;z<4;z++){ var r = nb[z]; if(r<0 || bg[r]) continue; if(near(q,r,26)){ bg[r] = 1; Q[qt++] = r; } } }
        /* keep only the biggest piece that is not wall: that is you */
        var lab = new Int32Array(N), best = 0, bestN = 0, id = 0;
        for(i=0;i<N;i++){ if(bg[i] || lab[i]) continue; id++; var cnt = 0; qh = qt = 0; Q[qt++] = i; lab[i] = id;
          while(qh<qt){ var q2 = Q[qh++], x2 = q2%W, y2 = (q2/W)|0; cnt++;
            var n2 = [x2>0?q2-1:-1, x2<W-1?q2+1:-1, y2>0?q2-W:-1, y2<H-1?q2+W:-1];
            for(var z2=0;z2<4;z2++){ var r2 = n2[z2]; if(r2>=0 && !bg[r2] && !lab[r2]){ lab[r2] = id; Q[qt++] = r2; } } }
          if(cnt>bestN){ bestN = cnt; best = id; } }
        var frac = bestN/N, cut = frac>0.04 && frac<0.8;
        var minX = W, maxX = 0, minY = H, maxY = 0, sx = 0;
        for(i=0;i<N;i++){ var on = cut ? lab[i]===best : true; if(cut) p[i*4+3] = on ? 255 : 0;
          if(on){ var xx = i%W, yy = (i/W)|0; if(xx<minX) minX = xx; if(xx>maxX) maxX = xx; if(yy<minY) minY = yy; if(yy>maxY) maxY = yy; sx += xx; } }
        var cxs = bestN ? sx/(cut?bestN:N) : W/2;
        /* soften the cut edge by one pixel */
        if(cut){ for(i=W;i<N-W;i++){ if(p[i*4+3]===255 && (p[(i-1)*4+3]===0 || p[(i+1)*4+3]===0 || p[(i-W)*4+3]===0 || p[(i+W)*4+3]===0)) p[i*4+3] = 150; } }
        x.putImageData(D,0,0);
        /* line the body up: head near the top, feet near the bottom, centred */
        var bh = maxY-minY+1, s2 = 820/bh, o = document.createElement('canvas'); o.width = 600; o.height = 900; var ox = o.getContext('2d');
        var dx = 300-cxs*s2, dy = 40-minY*s2; ox.imageSmoothingQuality = 'high'; ox.drawImage(c,dx,dy,W*s2,H*s2);
        var meta = {t:40, b:860, cx:300, cut:cut};
        o.toBlob(function(bl){ if(!bl){ no('Your phone could not save the photo.'); return; } ok({blob:bl, meta:meta}); },'image/png');
      };
      im.src = u;
    });
  }
  function myMake(){
    var d = bjData(); if(!d) return Promise.resolve({ok:false,msg:'Make your plan first.'});
    var kg0 = d.last ? d.last.kg : bjNow(d), out = {views:{}, meta:{v:{}, h:d.h, kg:kg0, bmi:bjBmi(d,kg0), t:Date.now()}};
    return MYV.reduce(function(pr,k){ return pr.then(function(){ return myCut(BJP[k].file).then(function(r){ out.views[k] = r.blob; out.meta.v[k] = r.meta; }); }); }, Promise.resolve())
      .then(function(){ return myPut(out); }).then(function(){ return myLoad(); })
      .then(function(ok){ return ok ? {ok:true} : {ok:false,msg:'Your phone could not keep the character. Please try again.'}; })
      .catch(function(e){ return {ok:false, msg: typeof e==='string' ? e : 'Please try again with clear photos against a plain wall.'}; });
  }
  function myForget(){ return myPut(null).then(function(){ MY.on = false; MY.im = {}; MY.cache = {}; MY.cen = {}; myRefresh(); }); }
  /* redraw every body on screen (home card, full screen, Track) */
  function myRefresh(){
    var d = bjData(); if(!d) return;
    ['bjhav','bjav','bjpav'].forEach(function(id){ var b = document.getElementById(id); if(!b) return;
      var w = document.createElement('div'); w.innerHTML = avImgs(d.g,id,bjBmi(d,bjNow(d)),d.h); var nb = w.firstChild; b.parentNode.replaceChild(nb,b);
      avSpin(nb,d.g,function(){ return bjBmi(d,bjNow(d)); }); nb.__w = 1; });
  }
  myLoad().then(function(ok){ if(ok) myRefresh(); });

  /* ---- Home: 3D character card that turns 360 when you drag it ---- */
  function bjGreet(){ var hr = new Date().getHours(); return hr<12 ? 'Good morning' : hr<17 ? 'Good afternoon' : 'Good evening'; }
  function bjCardHtml(top){
    if(!bjOk()) return ''; var d = bjData(); if(!d) return '';
    var kg = bjNow(d), wk = Math.min(d.wks||0,Math.floor(d.nowWk)+1), pct = d.wks ? Math.round(Math.min(1,d.nowWk/d.wks)*100) : 0;
    return '<div class="bjhome'+(top?' top':'')+'"><i class="bjshine" aria-hidden="true"></i>'
      +'<div class="bjhs"><i class="bjspot" aria-hidden="true"></i><i class="bjplat" aria-hidden="true"></i>'+avImgs(d.g,'bjhav',bjBmi(d,kg),d.h)+'</div>'
      +'<div class="bjht"><span class="bjhi">'+bjGreet()+(S&&S.name?', <b>'+esc(S.name)+'</b>':'')+'</span><small>'+((typeof isMem==='function' && isMem()) ? ((gpGet()||{}).kind==='tr' ? 'Trainer member' : 'Gym member')+' · '+esc((gpGet()||{}).gym||'')+'' : (typeof isFree==='function' && isFree()) ? 'Free plan · Body journey' : 'Pro+ · Body journey')+'</small><b>'+bjR1(kg)+'<em> kg</em></b><span class="bjbmi">BMI '+bjR1(kg/Math.pow(d.h/100,2))+' · your body today</span>'
      +(d.wks ? '<span class="bjwk">Week '+wk+' of '+d.wks+'</span><i class="bjmini"><em style="width:'+pct+'%"></em></i><span class="bjgl">Goal <b>'+bjR1(d.tw)+' kg</b> by '+bjWkDate(d,d.wks)+'</span>' : '')
      +'<button type="button" class="bjopen" data-bjopen>Open ›</button><em class="bjdrag">↔ Drag the body to turn it</em></div>'
      +(top && typeof hmSubTxt==='function' && !(typeof isMem==='function' && isMem()) && !(typeof isFree==='function' && isFree()) ? (function(){ var sb = hmSubTxt(); return sb.on ? '<button type="button" class="bjplan" data-hm="sub"><span class="bjpb"><span aria-hidden="true">♛</span>Pro+ · Professional plan</span><span class="bjpt">'+esc(sb.small.replace(/^Professional plan · /,''))+'</span><span class="bjpgo" aria-hidden="true">›</span><i class="bjpbar"><em style="width:'+Math.round(sb.pct*100)+'%"></em></i></button>' : ''; })() : '')
      +'</div>';
  }
  /* Track tab ("Your plan"): the body sits where the profile photo was */
  function bjMiniHtml(){ if(!bjOk()) return ''; var d = bjData(); if(!d) return '';
    return '<div class="ph-art phav bjmini3" data-bjopen role="button" tabindex="0" aria-label="Open your body journey">'+avImgs(d.g,'bjpav',bjBmi(d,bjNow(d)),d.h)+'<i class="bjm3t">↔ 360°</i></div>'; }
  function bjMiniWire(){ var b = document.getElementById('bjpav'); if(!b || b.__w) return; b.__w = 1; var d = bjData(); if(d) avSpin(b,d.g,function(){ return bjBmi(d,bjNow(d)); }); }
  function bjHomeWire(){ var b = document.getElementById('bjhav'); if(!b || b.__w) return; b.__w = 1; var d = bjData(); if(d) avSpin(b,d.g,function(){ return bjBmi(d,bjNow(d)); }); }
  document.addEventListener('click',function(e){ var o = e.target.closest && e.target.closest('[data-bjopen]'); if(!o) return; var bx = o.querySelector('.avbox'); if(bx && bx.__mv>6 && e.target.closest('.avbox')){ bx.__mv = 0; return; } bjOpen(); });
  new MutationObserver(function(){ if(document.getElementById('bjhav')) bjHomeWire(); if(document.getElementById('bjpav')) bjMiniWire(); }).observe(document.documentElement,{childList:true,subtree:true});
