  /* ---------- Body journey (Professional): a realistic 3D character that follows your plan week by week ----------
     Renders of the KDN models (or, later, of you from 4 photos) at set BMI stages, with turntable views.
     The body shown is always the one your plan expects for today: it changes by itself as the weeks pass. */
  /* Stages by BMI (renders made at 178 cm for men, 165 cm for women): 0=BMI 20, 1=23, 2=26, 3=29, 4=32, 5=36 */
  /* functions, not vars: the home card is drawn at start-up before this part of the file has run */
  function avB(){ return [20,23,26,29,32,36]; }
  function avStages(){ return {"m":[0,1,3],"f":[0,1,3]}; }   /* stages made so far */
  function avDiag(){ return {"m":[],"f":[]}; }   /* stages that also have the 4 three-quarter views */
  function avViews(g,st){ return avDiag()[g].indexOf(st)>=0 ? ["front","fr","right","br","back","bl","left","fl"] : ["front","right","back","left"]; }
  function avList(g){ return avStages()[g]; }
  function avSrc(g,st,v){ return 'assets/avatar/b-'+g+'-'+st+'-'+v+'.webp?v=cut2'; }  /* ?v: new version of the renders with the background cut out (old copies stay in phone caches) */
  function avNear(g,bmi){ var L = avList(g), best = L[0]; L.forEach(function(st){ if(Math.abs(avB()[st]-bmi) < Math.abs(avB()[best]-bmi)) best = st; }); return best; }
  function avImgs(g,id){ var h = '';
    avList(g).forEach(function(st){ var vs = avViews(g,st); vs.forEach(function(v,vi){ h += '<img class="avim" data-st="'+st+'" data-a="'+(vi*360/vs.length)+'" src="'+avSrc(g,st,v)+'" alt="" decoding="async" loading="'+(vi?'lazy':'eager')+'" draggable="false">'; }); });
    return '<div class="avbox" id="'+id+'">'+h+'</div>'; }
  /* show the body for this BMI at angle ang (degrees): the two nearest views are blended, so turning is smooth */
  function avPaint(box,g,bmi,ang){ if(!box) return; var st = avNear(g,bmi), n = avViews(g,st).length, step = 360/n;
    ang = ((ang%360)+360)%360; var i0 = Math.floor(ang/step), t = (ang-i0*step)/step, a0 = (i0*step)%360, a1 = ((i0+1)*step)%360;
    t = t<0.4 ? 0 : t>0.6 ? 1 : (t-0.4)*5;   /* hold each view, blend only in the middle */
    Array.prototype.forEach.call(box.querySelectorAll('.avim'),function(im){ var o = 0;
      if(+im.getAttribute('data-st')===st){ var a = +im.getAttribute('data-a'); if(a===a0) o = 1-t; else if(a===a1) o = t; }
      im.style.opacity = o; }); }
  /* touch and drag turns the body the way your finger moves (like a game lobby); it keeps a little spin and slowly turns by itself */
  function avSpin(box,g,getBmi){
    if(!box) return; var x0 = null, ang = 0, vel = 0, last = 0, lastX = 0, lastT = 0;
    var paint = function(){ avPaint(box,g,getBmi(),ang); box.style.setProperty('--tilt',(Math.max(-14,Math.min(14,vel*0.6))).toFixed(1)+'deg'); };
    box.addEventListener('pointerdown',function(e){ x0 = e.clientX; lastX = e.clientX; lastT = performance.now(); vel = 0; last = Date.now(); if(box.setPointerCapture) box.setPointerCapture(e.pointerId); });
    box.addEventListener('pointermove',function(e){ if(x0==null) return; var now = performance.now(), dx = e.clientX-lastX; ang -= dx*1.1; vel = -dx*1.1/Math.max(8,now-lastT)*16; lastX = e.clientX; lastT = now; paint(); });
    box.addEventListener('pointerup',function(){ x0 = null; last = Date.now(); });
    box.addEventListener('pointercancel',function(){ x0 = null; });
    paint();
    (function tick(){ if(!box.isConnected) return;
      if(x0==null && Math.abs(vel)>0.05){ ang += vel; vel *= 0.9; if(Math.abs(vel)<=0.05){ vel = 0; } paint(); }  /* turns only when you turn it */
      requestAnimationFrame(tick); })();
  }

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
    h += '<div class="bjstage">'+avImgs(d.g,'bjav')+'<div class="bjtag"><b>'+bjR1(kg)+' kg</b><small>BMI '+bjR1(kg/Math.pow(d.h/100,2))+' · plan for today</small></div><div class="bjgoal"><small>Goal</small><b>'+bjR1(d.tw)+' kg</b><small>'+(d.wks?'by '+bjWkDate(d,d.wks):'')+'</small></div><p class="bjhint">Drag to turn 360°</p></div>';
    var pct = d.wks ? Math.round(Math.min(1,d.nowWk/d.wks)*100) : 0;
    h += '<div class="bjbar"><i style="width:'+pct+'%"></i></div><div class="bjbarl"><span>Start '+bjR1(d.sw)+' kg</span><span>'+pct+'% of the plan</span><span>Goal '+bjR1(d.tw)+' kg</span></div>';
    var diff = d.last ? d.last.kg - kg : 0, ahead = lose ? diff<0 : diff>0;
    h += '<div class="bjrow"><div class="bjcheck"><b>Weekly check-in</b>'
      +(d.last ? '<span class="bjmsg '+(Math.abs(diff)<0.6||ahead?'ok':'warn')+'">Last: '+d.last.kg+' kg · '+(Math.abs(diff)<0.6 ? 'right on track' : ahead ? bjR1(Math.abs(diff))+' kg ahead' : bjR1(Math.abs(diff))+' kg behind plan')+'</span>' : '<span class="bjmsg">Weigh in once a week, in the morning.</span>')
      +'<div class="bjin"><input type="number" id="bjkg" inputmode="decimal" step="0.1" min="20" max="300" placeholder="Today’s weight (kg)"><button type="button" class="bjsave" data-bjsave>Save</button></div><p class="bjerr" id="bjerr"></p></div>'
      +'<button type="button" class="bjme" data-bjme><span aria-hidden="true">📷</span><b>Make it look like me</b><small>4 photos → your own 3D character</small></button></div>';
    h += '<p class="bjfoot">The body follows your plan and changes by itself each week. It is an estimate for your height, weight and age: where the change shows first is different for everyone.</p>';
    return h;
  }
  function bjOpen(){
    if(!bjOk()){ if(typeof fUp==='function') fUp(); return; }
    var d = bjData(); if(!d){ if(typeof toast==='function') toast('Make your plan first.'); return; }
    var o = document.createElement('div'); o.className = 'bjov'; o.setAttribute('role','dialog'); o.setAttribute('aria-label','Body journey');
    o.innerHTML = '<div class="bjfull" id="bjfull">'+bjHtml(d)+'</div>';
    document.body.appendChild(o); document.documentElement.classList.add('gai-lock');
    var wire = function(){ avSpin($('bjav'),d.g,function(){ return bjBmi(d,bjNow(d)); }); };
    wire();
    var shut = function(){ o.classList.add('out'); document.documentElement.classList.remove('gai-lock'); setTimeout(function(){ if(o.parentNode) o.parentNode.removeChild(o); },180); };
    o.addEventListener('click',function(e){
      if(e.target.closest('[data-bjx]')){ shut(); return; }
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
      +'<p class="bjfoot">Your photos are used only to build your character and are deleted right after. Not for anyone under 18.</p>';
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
    var end = Date.now()+120000, steps = ['Reading your 4 photos','Measuring your shoulders, waist and hips','Matching your body shape','Building your 3D character','Making every week of your plan'];
    el.innerHTML = '<div class="bjbuild"><div class="bjring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" class="bg"/><circle cx="60" cy="60" r="52" class="fg" id="bjrg"/></svg><b id="bjct">2:00</b></div><p id="bjst">'+steps[0]+'</p></div>';
    var sent = bjSend(), iv = setInterval(function(){
      var left = Math.max(0,end-Date.now()), s = Math.ceil(left/1000), rg = $('bjrg');
      if(!rg){ clearInterval(iv); return; }
      $('bjct').textContent = Math.floor(s/60)+':'+('0'+(s%60)).slice(-2);
      rg.style.strokeDashoffset = String(327*(left/120000));
      $('bjst').textContent = steps[Math.min(steps.length-1, Math.floor((120000-left)/24000))];
      if(left<=0){ clearInterval(iv); sent.then(function(r){ bjBuilt(el,r); }); }
    },250);
  }
  /* sends the photos to the server, which builds the character and deletes the photos; returns {ok, set} */
  function bjSend(){
    var fd = new FormData(); Object.keys(BJP).forEach(function(k){ if(BJP[k]) fd.append(k,BJP[k].file); });
    var d = bjData(); if(d){ fd.append('g',d.g); fd.append('h',d.h); fd.append('kg',bjR1(bjNow(d))); fd.append('age',d.age); }
    return fetch('/api/avatar/build',{method:'POST',body:fd}).then(function(r){ return r.json(); }).catch(function(){ return {ok:false,msg:'net'}; });
  }
  function bjBuilt(el,r){
    Object.keys(BJP).forEach(function(k){ if(BJP[k]) URL.revokeObjectURL(BJP[k].url); BJP[k] = null; });
    if(r && r.ok && r.set){ try{ localStorage.setItem('kdn.myav',JSON.stringify(r.set)); }catch(e){}
      el.innerHTML = '<div class="bjbuild"><b class="bjdone">Your 3D character is ready</b><button type="button" class="bjgo" data-bjpx>See it</button></div>'; return; }
    el.innerHTML = '<div class="bjbuild"><b class="bjdone">Personal characters are almost here</b><p>We are switching on the service that turns your photos into your own 3D character. Your photos were not kept. Until then, your body journey uses the KDN character with your height, weight and age.</p><button type="button" class="bjgo" data-bjpx>OK</button></div>';
  }

  /* ---- Home: 3D character card that turns 360 when you drag it ---- */
  function bjGreet(){ var hr = new Date().getHours(); return hr<12 ? 'Good morning' : hr<17 ? 'Good afternoon' : 'Good evening'; }
  function bjCardHtml(top){
    if(!bjOk()) return ''; var d = bjData(); if(!d) return '';
    var kg = bjNow(d), wk = Math.min(d.wks||0,Math.floor(d.nowWk)+1), pct = d.wks ? Math.round(Math.min(1,d.nowWk/d.wks)*100) : 0;
    return '<div class="bjhome'+(top?' top':'')+'"><i class="bjshine" aria-hidden="true"></i>'
      +'<div class="bjhs"><i class="bjspot" aria-hidden="true"></i><i class="bjplat" aria-hidden="true"></i>'+avImgs(d.g,'bjhav')+'</div>'
      +'<div class="bjht"><span class="bjhi">'+bjGreet()+(S&&S.name?', <b>'+esc(S.name)+'</b>':'')+'</span><small>Pro+ · Body journey</small><b>'+bjR1(kg)+'<em> kg</em></b><span class="bjbmi">BMI '+bjR1(kg/Math.pow(d.h/100,2))+' · your body today</span>'
      +(d.wks ? '<span class="bjwk">Week '+wk+' of '+d.wks+'</span><i class="bjmini"><em style="width:'+pct+'%"></em></i><span class="bjgl">Goal <b>'+bjR1(d.tw)+' kg</b> by '+bjWkDate(d,d.wks)+'</span>' : '')
      +'<button type="button" class="bjopen" data-bjopen>Open ›</button><em class="bjdrag">↔ Drag the body to turn it</em></div></div>';
  }
  function bjHomeWire(){ var b = document.getElementById('bjhav'); if(!b || b.__w) return; b.__w = 1; var d = bjData(); if(d) avSpin(b,d.g,function(){ return bjBmi(d,bjNow(d)); }); }
  document.addEventListener('click',function(e){ if(e.target.closest && e.target.closest('[data-bjopen]')) bjOpen(); });
  new MutationObserver(function(){ if(document.getElementById('bjhav')) bjHomeWire(); }).observe(document.documentElement,{childList:true,subtree:true});
