  /* ---------- Body journey (Professional): a realistic 3D character that follows your plan week by week ----------
     Renders of the KDN models (or, later, of you from 4 photos) at set BMI stages, with turntable views.
     The body shown is always the one your plan expects for today: it changes by itself as the weeks pass. */
  /* Stages by BMI (renders made at 178 cm for men, 165 cm for women): 0=BMI 20, 1=23, 2=26, 3=29, 4=32, 5=36 */
  /* functions, not vars: the home card is drawn at start-up before this part of the file has run */
  function avB(){ return [20,23,26,29,32,36,17,21.5,24.5,27.5,30.5,34,40]; }   /* 6-12: in-between sizes and very thin / very heavy, used once their renders are in */
  function avStages(){ return {"m":[0,1,2,3,4,5],"f":[0,1,2,3,4,5]}; }   /* stages made so far */
  function avDiag(){ return {"m":[0,1,2,3,4,5],"f":[0,1,2,3,4,5]}; }   /* stages that also have the 4 three-quarter views */
  function avViews(g,st){ return avDiag()[g].indexOf(st)>=0 ? ["front","fr","right","br","back","bl","left","fl"] : ["front","right","back","left"]; }
  function avList(g){ return avStages()[g]; }
  function avSrc(g,st,v){ return 'assets/avatar/b-'+g+'-'+st+'-'+v+'.webp?v=cut2'; }  /* ?v: new version of the renders with the background cut out (old copies stay in phone caches) */
  function avNear(g,bmi){ var L = avList(g), best = L[0]; L.forEach(function(st){ if(Math.abs(avB()[st]-bmi) < Math.abs(avB()[best]-bmi)) best = st; }); return best; }
  /* only the body for this BMI is loaded; small differences inside a stage and your height are shown by gently resizing it */
  function avImgs(g,id,bmi,hcm){ var st = avNear(g,bmi), vs = avViews(g,st), h = '';
    vs.forEach(function(v,vi){ h += '<img class="avim" data-st="'+st+'" data-a="'+(vi*360/vs.length)+'" src="'+avSrc(g,st,v)+'" alt="" decoding="async" loading="'+(vi?'lazy':'eager')+'" draggable="false">'; });
    var sx = Math.max(0.95,Math.min(1.05,1+(bmi-avB()[st])*0.014)), sy = Math.max(0.92,Math.min(1.06,(hcm||(g==='f'?165:178))/(g==='f'?165:178)));
    return '<div class="avbox" id="'+id+'" style="--sx:'+sx.toFixed(3)+';--sy:'+sy.toFixed(3)+'">'+h+'</div>'; }
  /* one clean view at a time (no blending, which left ghost outlines) */
  function avPaint(box,g,bmi,ang){ if(!box) return; var st = avNear(g,bmi), n = avViews(g,st).length, step = 360/n;
    ang = ((ang%360)+360)%360; var a0 = (Math.round(ang/step)%n)*step;
    var fr = Math.max(-1,Math.min(1,(((ang-a0+540)%360)-180)/(step/2)));   /* how far between this view and the next: squeeze a little, as a real body narrows while it turns */
    Array.prototype.forEach.call(box.querySelectorAll('.avim'),function(im){ var on = +im.getAttribute('data-st')===st && +im.getAttribute('data-a')===a0; im.style.opacity = on ? 1 : 0; if(on) im.style.transform = 'scaleX('+(1-0.09*Math.abs(fr)).toFixed(3)+')'; }); }
  /* turns only while you drag it, slowly, the way your finger moves; stays still otherwise */
  function avSpin(box,g,getBmi){
    if(!box) return; var x0 = null, ang = 0, lastX = 0, tilt = 0;
    var paint = function(){ avPaint(box,g,getBmi(),ang); box.style.setProperty('--tilt',tilt.toFixed(1)+'deg'); };
    box.addEventListener('pointerdown',function(e){ x0 = e.clientX; lastX = e.clientX; box.__mv = 0; if(box.setPointerCapture) box.setPointerCapture(e.pointerId); });
    box.addEventListener('pointermove',function(e){ if(x0==null) return; var dx = e.clientX-lastX; lastX = e.clientX; box.__mv = (box.__mv||0)+Math.abs(dx); ang -= dx*0.45; tilt = Math.max(-10,Math.min(10,-dx*1.2)); paint(); });
    var up = function(){ x0 = null; tilt = 0; paint(); };
    box.addEventListener('pointerup',up); box.addEventListener('pointercancel',up);
    paint();
  }

  /* ---- 3D body (49c-body3d.js): the real shape for a weight and height; the photo turntable above is kept only for phones without 3D ---- */
  /* functions, not vars: the home card is drawn at start-up, before this part of the file (and 49c) has run */
  function av3(){ return av3.s || (av3.s = {}); }
  function b3On(){
    if(b3On.ok==null){ try{ var c = document.createElement('canvas'); b3On.ok = !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); }catch(e){ b3On.ok = false; } }
    return b3On.ok;
  }
  /* a body box for kg on this plan (d from bjData) */
  function avAny(d,id,kg){
    if(!b3On()) return avImgs(d.g,id,bjBmi(d,kg),d.h);
    av3()[id] = {g:d.g, kg:kg, cm:d.h};
    return '<div class="avbox b3box" id="'+id+'"><i class="b3load" aria-hidden="true"></i></div>';
  }
  function avWire(box,d,getKg){
    if(!box || box.__w3) return; box.__w3 = 1;
    if(!box.classList.contains('b3box')){ avSpin(box,d.g,function(){ return bjBmi(d,getKg()); }); return; }
    var sp = av3()[box.id] || {g:d.g, kg:getKg(), cm:d.h}, my = myOn();
    box.__h = B3.view(box,{g: my ? MY.g : sp.g, kg: sp.kg, cm: sp.cm, mu: my ? MY.mu : bjMu(d), arm: my ? MY.arm : 0, tex: my ? MY.tex : null, hair: my ? 0 : null, bun: !my,
      onReady: function(){ var l = box.querySelector('.b3load'); if(l) l.remove(); },
      onFail: function(){ box.classList.remove('b3box'); box.innerHTML = avImgs(d.g,box.id+'x',bjBmi(d,sp.kg),d.h).replace(/^<div[^>]*>|<\/div>$/g,''); box.__w3 = 0; avSpin(box,d.g,function(){ return bjBmi(d,getKg()); }); }});
  }
  /* move a body on screen to another weight (week slider, check-in) */
  function avTo(id,kg,ms){ var b = document.getElementById(id); if(!b) return; if(b.__h && b.__h.set){ b.__h.set({kg:kg},ms==null?160:ms); return; } }
  /* muscle level of the KDN model: a little more for people who train for weight gain */
  function bjMu(d){ return d && d.tw>d.sw ? 0.22 : 0.1; }

  function bjOk(){ return typeof fPro==='function' && fPro(); }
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

  /* ---- full-screen view (fits the screen, no scrolling) ---- */
  function bjHtml(d){
    var kg = bjNow(d), wk = Math.min(d.wks||0, Math.floor(d.nowWk)+1), lose = d.tw<d.sw;
    var h = '<div class="bjtop"><div><small>Pro+ · Body journey</small><b>'+(d.wks ? 'Week '+wk+' of '+d.wks : 'Your body')+'</b></div><button type="button" class="bjx" data-bjx aria-label="Close">×</button></div>';
    h += '<div class="bjstage">'+avAny(d,'bjav',kg)+'<div class="bjtag" id="bjtag"><b>'+bjR1(kg)+' kg</b><small>BMI '+bjR1(kg/Math.pow(d.h/100,2))+' · plan for today</small></div><div class="bjgoal"><small>Goal</small><b>'+bjR1(d.tw)+' kg</b><small>'+(d.wks?'by '+bjWkDate(d,d.wks):'')+'</small></div><p class="bjhint">Drag or flick to turn 360°</p></div>';
    var pct = d.wks ? Math.round(Math.min(1,d.nowWk/d.wks)*100) : 0;
    if(d.wks) h += '<div class="bjwk"><input type="range" id="bjwk" min="0" max="'+d.wks+'" step="0.05" value="'+bjR1(d.nowWk)+'" aria-label="Move through the weeks of your plan" style="--p:'+pct+'%"></div><div class="bjbarl"><span>Start '+bjR1(d.sw)+' kg</span><span id="bjwkl">Slide to see any week</span><span>Goal '+bjR1(d.tw)+' kg</span></div>';
    else h += '<div class="bjbar"><i style="width:0%"></i></div>';
    var diff = d.last ? d.last.kg - kg : 0, ahead = lose ? diff<0 : diff>0;
    h += '<div class="bjrow"><div class="bjcheck"><b>Weekly check-in</b>'
      +(d.last ? '<span class="bjmsg '+(Math.abs(diff)<0.6||ahead?'ok':'warn')+'">Last: '+d.last.kg+' kg · '+(Math.abs(diff)<0.6 ? 'right on track' : ahead ? bjR1(Math.abs(diff))+' kg ahead' : bjR1(Math.abs(diff))+' kg behind plan')+'</span>' : '<span class="bjmsg">Weigh in once a week, in the morning.</span>')
      +'<div class="bjin"><input type="number" id="bjkg" inputmode="decimal" step="0.1" min="20" max="300" placeholder="Today’s weight (kg)"><button type="button" class="bjsave" data-bjsave>Save</button></div><p class="bjerr" id="bjerr"></p></div>'
      +'<button type="button" class="bjme" data-bjme><span aria-hidden="true">📷</span><b>'+(myOn()?'Retake my photos':'Make it look like me')+'</b><small>'+(myOn()?'Your character is made from your photos'+'</small><em class="bjkdn" data-bjkdn role="button" tabindex="0">Use the KDN model instead</em>':'4 photos → your own 3D character</small>')+'</button></div>';
    h += '<p class="bjfoot">The body follows your plan and changes by itself each week. It is an estimate for your height, weight and age: where the change shows first is different for everyone.</p>';
    return h;
  }
  /* full screen: the week slider shows the body your plan expects in that week */
  function bjWeek(d,w){
    var kg = bjAt(d,w), r = $('bjwk'), t = $('bjtag'), l = $('bjwkl'), wk = Math.round(w);
    if(r) r.style.setProperty('--p',(d.wks?Math.min(100,w/d.wks*100):0).toFixed(1)+'%');
    if(t) t.innerHTML = '<b>'+bjR1(kg)+' kg</b><small>BMI '+bjR1(kg/Math.pow(d.h/100,2))+' · '+(wk<=0?'start':'week '+wk+' · '+bjWkDate(d,w))+'</small>';
    if(l) l.textContent = Math.abs(w-d.nowWk)<0.3 ? 'Today' : (wk<=0 ? 'Start' : 'Week '+wk+' of '+d.wks);
    avTo('bjav',kg);
  }
  function bjOpen(){
    if(!bjOk()){ if(typeof fUp==='function') fUp(); return; }
    var d = bjData(); if(!d){ if(typeof toast==='function') toast('Make your plan first.'); return; }
    var o = document.createElement('div'); o.className = 'bjov'; o.setAttribute('role','dialog'); o.setAttribute('aria-label','Body journey');
    o.innerHTML = '<div class="bjfull" id="bjfull">'+bjHtml(d)+'</div>';
    document.body.appendChild(o); document.documentElement.classList.add('gai-lock');
    var wire = function(){ avWire($('bjav'),d,function(){ return bjNow(d); }); var r = $('bjwk'); if(r) r.addEventListener('input',function(){ bjWeek(d,+r.value); }); };
    wire();
    var shut = function(){ o.classList.add('out'); document.documentElement.classList.remove('gai-lock'); setTimeout(function(){ if(o.parentNode) o.parentNode.removeChild(o); },180); };
    o.addEventListener('click',function(e){
      if(e.target.closest('[data-bjx]')){ shut(); return; }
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
  /* building takes 1 to 3 minutes on a phone (the body finder is downloaded once, about 20 MB): the ring shows the real progress and the time left */
  function bjBuild(el){
    var files = {front:BJP.front.file, back:BJP.back.file, left:BJP.left.file, right:BJP.right.file};
    el.innerHTML = '<div class="bjbuild"><div class="bjring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" class="bg"/><circle cx="60" cy="60" r="52" class="fg" id="bjrg"/></svg><b id="bjct">0%</b></div><p id="bjst">Getting ready</p><small class="bjeta" id="bjeta">About 2 minutes. Keep this screen open.</small></div>';
    var t0 = Date.now(), set = function(txt,fr){
      var rg = $('bjrg'); if(!rg) return; fr = Math.max(0,Math.min(1,fr));
      rg.style.strokeDashoffset = String(327*(1-fr)); $('bjct').textContent = Math.round(fr*100)+'%'; if(txt) $('bjst').textContent = txt;
      var el2 = (Date.now()-t0)/1000, left = fr>0.08 ? el2/fr*(1-fr) : 120;
      $('bjeta').textContent = fr>=1 ? 'Done' : left>90 ? 'About '+Math.ceil(left/60)+' minutes left. Keep this screen open.' : left>40 ? 'About a minute left' : 'Less than a minute left';
    };
    if(typeof BP==='undefined' || !b3On()){ bjBuilt(el,{ok:false,msg:'This phone cannot show 3D. Please update Chrome or the app.'}); return; }
    var d = bjData(); if(!d){ bjBuilt(el,{ok:false,msg:'Make your plan first.'}); return; }
    BP.make(files,{g:d.g, cm:d.h, kg:d.last ? d.last.kg : bjNow(d)},set)
      .then(function(r){ if(!r.ok) return r; set('Saving your character',1); return myPut({v:3, g:r.g, mu:r.mu, arm:r.arm, tex:r.tex, kg:r.kg, cm:r.cm, t:Date.now()}).then(function(){ return myLoad(); }).then(function(ok){ return ok ? {ok:true} : {ok:false,msg:'Your phone could not keep the character. Please try again.'}; }); })
      .then(function(r){ bjBuilt(el,r); })
      .catch(function(e){ bjBuilt(el,{ok:false, msg: (e && e.user) || 'Please try again with clear photos against a plain wall.'}); });
  }
  function bjBuilt(el,r){
    Object.keys(BJP).forEach(function(k){ if(BJP[k]) URL.revokeObjectURL(BJP[k].url); BJP[k] = null; });
    if(r && r.ok){ myRefresh();
      el.innerHTML = '<div class="bjbuild"><b class="bjdone">Your 3D character is ready</b><p>It is built from your own photos and now follows your plan: as your weight goes down or up, your body on screen changes shape with it.</p><button type="button" class="bjgo" data-bjpx>See it</button></div>'; return; }
    el.innerHTML = '<div class="bjbuild"><b class="bjdone">We could not read your photos</b><p>'+esc((r&&r.msg)||'Please try again.')+'</p><button type="button" class="bjgo" data-bjpx>OK</button></div>';
  }

  /* ---- Your own character (49d-body-photo.js): a 3D body with your shape, painted from your 4 photos. Kept only on this phone. ---- */
  var MY = {on:false, g:'m', mu:0.1, arm:0, tex:null};
  function myOn(){ return typeof MY!=="undefined" && !!MY && MY.on; }
  function myDb(){ return new Promise(function(ok,no){ try{ var q = indexedDB.open('kdn-me',1); q.onupgradeneeded = function(){ q.result.createObjectStore('av'); }; q.onsuccess = function(){ ok(q.result); }; q.onerror = function(){ no(q.error); }; }catch(e){ no(e); } }); }
  function myPut(v){ return myDb().then(function(db){ return new Promise(function(ok,no){ var t = db.transaction('av','readwrite'), st = t.objectStore('av'); st.delete('set'); if(v) st.put(v,'set3'); else st.delete('set3'); t.oncomplete = function(){ ok(); }; t.onerror = function(){ no(t.error); }; }); }); }
  function myGet(){ return myDb().then(function(db){ return new Promise(function(ok){ var q = db.transaction('av').objectStore('av').get('set3'); q.onsuccess = function(){ ok(q.result||null); }; q.onerror = function(){ ok(null); }; }); }).catch(function(){ return null; }); }
  function myLoad(){
    return myGet().then(function(v){
      if(!v || v.v!==3 || !v.tex){ MY.on = false; return false; }
      return new Promise(function(ok){ var im = new Image(); im.onload = function(){ MY.tex = im; MY.g = v.g; MY.mu = v.mu; MY.arm = v.arm||0; MY.on = true; ok(true); }; im.onerror = function(){ MY.on = false; ok(false); }; im.src = URL.createObjectURL(v.tex); });
    });
  }
  function myForget(){ return myPut(null).then(function(){ MY.on = false; MY.tex = null; myRefresh(); }); }
  /* redraw every body on screen (home card, full screen, Track) */
  function myRefresh(){
    var d = bjData(); if(!d) return;
    ['bjhav','bjav','bjpav'].forEach(function(id){ var b = document.getElementById(id); if(!b) return;
      if(b.__h && b.__h.destroy) b.__h.destroy();
      var kg = av3()[id] ? av3()[id].kg : bjNow(d), w = document.createElement('div'); w.innerHTML = avAny(d,id,kg); var nb = w.firstChild; b.parentNode.replaceChild(nb,b);
      avWire(nb,d,function(){ return bjNow(d); }); nb.__w = 1; });
  }
  myLoad().then(function(ok){ if(ok) myRefresh(); });

  /* ---- Home: 3D character card that turns 360 when you drag it ---- */
  function bjGreet(){ var hr = new Date().getHours(); return hr<12 ? 'Good morning' : hr<17 ? 'Good afternoon' : 'Good evening'; }
  function bjCardHtml(top){
    if(!bjOk()) return ''; var d = bjData(); if(!d) return '';
    var kg = bjNow(d), wk = Math.min(d.wks||0,Math.floor(d.nowWk)+1), pct = d.wks ? Math.round(Math.min(1,d.nowWk/d.wks)*100) : 0;
    return '<div class="bjhome'+(top?' top':'')+'"><i class="bjshine" aria-hidden="true"></i>'
      +'<div class="bjhs"><i class="bjspot" aria-hidden="true"></i><i class="bjplat" aria-hidden="true"></i>'+avAny(d,'bjhav',kg)+'</div>'
      +'<div class="bjht"><span class="bjhi">'+bjGreet()+(S&&S.name?', <b>'+esc(S.name)+'</b>':'')+'</span><small>Pro+ · Body journey</small><b>'+bjR1(kg)+'<em> kg</em></b><span class="bjbmi">BMI '+bjR1(kg/Math.pow(d.h/100,2))+' · your body today</span>'
      +(d.wks ? '<span class="bjwk">Week '+wk+' of '+d.wks+'</span><i class="bjmini"><em style="width:'+pct+'%"></em></i><span class="bjgl">Goal <b>'+bjR1(d.tw)+' kg</b> by '+bjWkDate(d,d.wks)+'</span>' : '')
      +'<button type="button" class="bjopen" data-bjopen>Open ›</button><em class="bjdrag">↔ Drag the body to turn it</em></div>'
      +(top && typeof hmSubTxt==='function' ? (function(){ var sb = hmSubTxt(); return sb.on ? '<button type="button" class="bjplan" data-hm="sub"><span class="bjpb"><span aria-hidden="true">♛</span>Pro+ · Professional plan</span><span class="bjpt">'+esc(sb.small.replace(/^Professional plan · /,''))+'</span><span class="bjpgo" aria-hidden="true">›</span><i class="bjpbar"><em style="width:'+Math.round(sb.pct*100)+'%"></em></i></button>' : ''; })() : '')
      +'</div>';
  }
  /* Track tab ("Your plan"): the body sits where the profile photo was */
  function bjMiniHtml(){ if(!bjOk()) return ''; var d = bjData(); if(!d) return '';
    return '<div class="ph-art phav bjmini3" data-bjopen role="button" tabindex="0" aria-label="Open your body journey">'+avAny(d,'bjpav',bjNow(d))+'<i class="bjm3t">↔ 360°</i></div>'; }
  function bjMiniWire(){ var b = document.getElementById('bjpav'); if(!b || b.__w) return; b.__w = 1; var d = bjData(); if(d){ avWire(b,d,function(){ return bjNow(d); }); var r = document.querySelector('.jslide input'); if(r) setTimeout(function(){ r.dispatchEvent(new Event('input',{bubbles:true})); },0); } }
  function bjHomeWire(){ var b = document.getElementById('bjhav'); if(!b || b.__w) return; b.__w = 1; var d = bjData(); if(d) avWire(b,d,function(){ return bjNow(d); }); }
  document.addEventListener('click',function(e){ var o = e.target.closest && e.target.closest('[data-bjopen]'); if(!o) return; var bx = o.querySelector('.avbox'); if(bx && bx.__mv>6 && e.target.closest('.avbox')){ bx.__mv = 0; return; } bjOpen(); });
  /* Track: the plan's week slider (06-profile-diet-progress.js) moves the body above it */
  document.addEventListener('input',function(e){ var r = e.target; if(!r || !r.closest || !r.closest('.jslide')) return; var w = r.closest('.jslide'), wks = +w.getAttribute('data-wks'), a = +w.getAttribute('data-a'), b = +w.getAttribute('data-b'), v = +r.value, kg = a+(b-a)*(wks?v/wks:0), wk = Math.round(v);
    r.style.setProperty('--p',(wks?v/wks*100:0).toFixed(1)+'%'); var bub = w.querySelector('.jsl-b'); if(bub){ bub.innerHTML = (wk<=0?'Now':'Week '+wk)+' · <b>'+bjR1(kg)+' kg</b>'; var pc = (wks?v/wks*100:0).toFixed(1); bub.style.left = pc+'%'; bub.style.transform = 'translateX(-'+pc+'%)'; }
    avTo('bjpav',kg); });
  new MutationObserver(function(){ if(document.getElementById('bjhav')) bjHomeWire(); if(document.getElementById('bjpav')) bjMiniWire(); }).observe(document.documentElement,{childList:true,subtree:true});
