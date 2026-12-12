  /* ---------- Body journey (Professional): a 3D figure built from your height, weight and gender that changes week by week with your plan, plus weekly check-ins ----------
     Drawn with a small WebGL ray marcher (no library). The shape is an estimate from BMI, not a scan. */
  var BJ = {wk:null, rot:0.35, drag:null, raf:0, gl:null, prog:null, cv:null, u:{}, t0:0, cur:null, aim:null};
  /* Realistic game-style 3D renders of the KDN models at 5 body-fat stages (0 lean .. 4 heavy), 4 turntable views each */
  /* Stages are set by BMI (height 178 cm men / 165 cm women in the renders): 0=BMI 20, 1=23, 2=26, 3=29, 4=32, 5=36 */
  var AVB = [20,23,26,29,32,36];
  var AVH = {"m":[0,1,3],"f":[0,1,3]};          /* stages made so far */
  var AVP = {"m":1,"f":1};  /* only used if a set has fewer than two stages */            /* placeholder render (one body) shown until two stages exist */
  var AVVG = {"m":["front","right","back","left"],"f":["front","right","back","left"]};
  var AVV = AVVG.m;
  function avList(g){ return AVH[g].length>=2 ? AVH[g] : ['p']; }
  function avHas(g){ return true; }
  function avSrc(g,st,v){ return st==='p' ? 'assets/avatar/b-'+g+'-'+AVP[g]+'-'+v+'.webp' : 'assets/avatar/b-'+g+'-'+st+'-'+v+'.webp'; }
  /* your BMI -> the two nearest stages and how much of each to show */
  function avPick(g,bmi){ var L = avList(g); if(L[0]==='p') return ['p','p',0];
    var lo = L[0], hi = L[L.length-1];
    for(var i=0;i<L.length;i++){ if(AVB[L[i]]<=bmi) lo = L[i]; }
    for(var j=L.length-1;j>=0;j--){ if(AVB[L[j]]>=bmi) hi = L[j]; }
    var t = hi===lo ? 0 : (bmi-AVB[lo])/(AVB[hi]-AVB[lo]); return [lo,hi,Math.max(0,Math.min(1,t))]; }
  function avStageHtml(g){ var h = '';
    avList(g).forEach(function(st){ AVVG[g].forEach(function(v,vi){ h += '<img class="avim" data-st="'+st+'" data-v="'+vi+'" src="'+avSrc(g,st,v)+'" alt="" decoding="async"'+(vi?' loading="lazy"':'')+'>'; }); });
    return '<div class="avbox" id="avbox">'+h+'</div><p class="avnote" id="avnote">Body stages for every weight are being added. Until then this shows one body.</p>'; }
  function avShow(g,f,vi){ var p = avPick(g,f), box = $('avbox'); if(!box) return;
    Array.prototype.forEach.call(box.querySelectorAll('.avim'),function(im){ var st = im.getAttribute('data-st'), v = +im.getAttribute('data-v'), o = 0; if(st!=='p') st = +st;
      if(v===vi){ var near = p[2]<0.5 ? p[0] : p[1]; if(st===near) o = 1; }  /* one body at a time: blending two body sizes leaves ghost outlines */
      im.style.opacity = o; });
    var nt = $('avnote'); if(nt) nt.hidden = avList(g)[0]!=='p'; }
  function bjOk(){ return typeof fPro==='function' && fPro(); }
  function bjData(){
    if(typeof S==='undefined' || !S || typeof calc!=='function') return null;
    var r = calc(S), sw = S.startWeight>0 ? S.startWeight : S.weight, wks = r.weeks>0 ? r.weeks : 0;
    var start = S.startDate || todayKey(), el = Math.max(0,(dayNum(todayKey())-dayNum(start))/7);
    var list = wEntries(), last = list.length ? list[list.length-1] : null;
    return {r:r, sw:sw, tw:r.tw, wks:wks, start:start, nowWk:Math.min(wks||0, el), last:last, h:S.height||170, g:S.gender==='female'?1:0};
  }
  function bjAt(d,w){ if(!(d.wks>0)) return d.sw; return d.sw + (d.tw-d.sw)*Math.min(1,Math.max(0,w/d.wks)); }
  /* body fat look from BMI: 0 = very lean, 1 = heavy */
  function bjFat(kg,h){ var b = kg/Math.pow(h/100,2); return Math.max(0,Math.min(1,(b-18.5)/14)); }
  function bjWkDate(d,w){ var t = new Date(d.start+'T12:00:00'); t.setDate(t.getDate()+Math.round(w*7)); return t.toLocaleDateString('en-IN',{day:'numeric',month:'short'}); }

  var BJ_VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  var BJ_FS = [
    'precision mediump float;uniform vec2 R;uniform float A,F,G;',
    'float sm(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}',
    'float cap(vec3 p,vec3 a,vec3 b,float r){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-r;}',
    'float ell(vec3 p,vec3 r){float k0=length(p/r),k1=length(p/(r*r));return k0*(k0-1.)/k1;}',
    'float body(vec3 p){vec3 q=vec3(abs(p.x),p.y,p.z);float f=F,g=G;',
    ' float d=ell(p-vec3(0.,.83,0.),vec3(.088,.112,.1));',
    ' d=sm(d,cap(p,vec3(0.,.64,0.),vec3(0.,.74,0.),.042+.02*f),.03);',
    ' d=sm(d,ell(p-vec3(0.,.46,0.),vec3(.18+.05*f-.025*g,.15,.1+.05*f)),.06);',
    ' d=sm(d,ell(p-vec3(0.,.24,.01+.045*f),vec3(.145+.075*f-.015*g,.16,.09+.075*f)),.07);',
    ' d=sm(d,ell(p-vec3(0.,.04,-.005),vec3(.16+.06*f+.045*g,.13,.1+.05*f+.015*g)),.06);',
    ' d=sm(d,cap(q,vec3(.05,.57,0.),vec3(.2-.02*g,.56,0.),.055+.012*f),.05);',
    ' if(g>.5)d=sm(d,length(q-vec3(.072,.43,.085+.02*f))-(.055+.02*f),.04);',
    ' d=sm(d,cap(q,vec3(.215-.02*g,.55,0.),vec3(.27,.27,-.01),.044+.028*f-.006*g),.04);',
    ' d=sm(d,cap(q,vec3(.27,.27,-.01),vec3(.3,.0,.03),.035+.016*f-.005*g),.03);',
    ' d=sm(d,ell(q-vec3(.305,-.06,.035),vec3(.03,.055,.018)),.02);',
    ' d=sm(d,cap(q,vec3(.085+.01*g,.0,0.),vec3(.095,-.47,.01),.072+.05*f+.012*g),.05);',
    ' d=sm(d,cap(q,vec3(.095,-.47,.01),vec3(.1,-.9,-.01),.05+.022*f),.04);',
    ' d=sm(d,ell(q-vec3(.1,-.955,.04),vec3(.042,.03,.095)),.03);',
    ' if(g>.5)d=sm(d,length(p-vec3(0.,.86,-.11))-.045,.02);',
    ' return d;}',
    'float arm(vec3 p){vec3 q=vec3(abs(p.x),p.y,p.z);float f=F,g=G;float d=cap(q,vec3(.215-.02*g,.55,0.),vec3(.27,.27,-.01),.044+.028*f-.006*g);d=min(d,cap(q,vec3(.27,.27,-.01),vec3(.3,.0,.03),.035+.016*f-.005*g));d=min(d,ell(q-vec3(.305,-.06,.035),vec3(.03,.055,.018)));return d;}',
    'vec3 nrm(vec3 p){vec2 e=vec2(.002,0.);return normalize(vec3(body(p+e.xyy)-body(p-e.xyy),body(p+e.yxy)-body(p-e.yxy),body(p+e.yyx)-body(p-e.yyx)));}',
    'void main(){vec2 uv=(gl_FragCoord.xy-.5*R)/R.y;float c=cos(A),s=sin(A);',
    ' vec3 ro=vec3(3.5*s,-.06,3.5*c),fw=normalize(vec3(0.,-.07,0.)-ro),rt=normalize(cross(fw,vec3(0.,1.,0.))),up=cross(rt,fw);',
    ' vec3 rd=normalize(fw*1.75+uv.x*rt+uv.y*up);float t=1.8,h=1.;vec3 p;',
    ' for(int i=0;i<80;i++){p=ro+rd*t;h=body(p);if(h<.0015||t>5.)break;t+=h*.9;}',
    ' if(h>.01){gl_FragColor=vec4(0.);return;}',
    ' vec3 n=nrm(p),L=normalize(vec3(.6,.8,.7));float dif=max(dot(n,L),0.),rim=pow(1.-max(dot(n,-rd),0.),2.5),amb=.38+.25*n.y;',
    ' vec3 col=vec3(.86,.64,.48);',
    ' float sx=smoothstep(.0,.02,arm(p)-.004);col=mix(col,vec3(.07,.08,.11),sx*smoothstep(-.31,-.29,p.y)*(1.-smoothstep(.12,.14,p.y)));',
    ' if(G>.5)col=mix(col,vec3(.07,.08,.11),sx*smoothstep(.32,.34,p.y)*(1.-smoothstep(.5,.52,p.y)));',
    ' if(p.y<-.9)col=vec3(.95);',
    ' if((p.y>.86&&p.z<.07)||(p.y>.78&&p.z<-.04&&p.y<.95))col=vec3(.12,.09,.07);',
    ' if(G>.5&&p.y>.7&&p.y<.86&&p.z<-.03)col=vec3(.12,.09,.07);',
    ' vec3 o=col*(amb+dif*.75)+rim*vec3(.85,.7,.4)*.55;',
    ' gl_FragColor=vec4(pow(o,vec3(.95)),1.);}'
  ].join('\n');

  function bjGL(cv){
    var gl = cv.getContext('webgl',{alpha:true,premultipliedAlpha:false,antialias:true}); if(!gl) return null;
    function sh(t,src){ var s = gl.createShader(t); gl.shaderSource(s,src); gl.compileShader(s); return gl.getShaderParameter(s,gl.COMPILE_STATUS) ? s : null; }
    var v = sh(gl.VERTEX_SHADER,BJ_VS), f = sh(gl.FRAGMENT_SHADER,BJ_FS); if(!v||!f) return null;
    var pr = gl.createProgram(); gl.attachShader(pr,v); gl.attachShader(pr,f); gl.linkProgram(pr); if(!gl.getProgramParameter(pr,gl.LINK_STATUS)) return null;
    gl.useProgram(pr); var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,b); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(pr,'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
    BJ.u = {R:gl.getUniformLocation(pr,'R'), A:gl.getUniformLocation(pr,'A'), F:gl.getUniformLocation(pr,'F'), G:gl.getUniformLocation(pr,'G')};
    return gl;
  }
  function bjDraw(){
    var gl = BJ.gl, cv = BJ.cv; if(!gl || !cv || !cv.isConnected){ BJ.raf = 0; return; }
    if(BJ.aim!=null){ BJ.cur = BJ.cur==null ? BJ.aim : BJ.cur + (BJ.aim-BJ.cur)*0.12; }
    if(!BJ.drag) BJ.rot += 0.006;
    gl.viewport(0,0,cv.width,cv.height); gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(BJ.u.R,cv.width,cv.height); gl.uniform1f(BJ.u.A,BJ.rot); gl.uniform1f(BJ.u.F,BJ.cur||0); gl.uniform1f(BJ.u.G,BJ.g||0);
    gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    BJ.raf = requestAnimationFrame(bjDraw);
  }
  function bjMount(cv){
    BJ.cv = cv; var dpr = Math.min(2,window.devicePixelRatio||1), w = cv.clientWidth||300, h = cv.clientHeight||420;
    cv.width = Math.round(w*dpr); cv.height = Math.round(h*dpr);
    BJ.gl = bjGL(cv);
    if(!BJ.gl){ cv.outerHTML = '<p class="hint">Your phone could not draw the 3D figure. The weekly targets below still work.</p>'; return; }
    var x0 = 0;
    cv.addEventListener('pointerdown',function(e){ BJ.drag = true; x0 = e.clientX; cv.setPointerCapture && cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove',function(e){ if(!BJ.drag) return; BJ.rot += (e.clientX-x0)*0.012; x0 = e.clientX; });
    cv.addEventListener('pointerup',function(){ BJ.drag = null; }); cv.addEventListener('pointercancel',function(){ BJ.drag = null; });
    if(!BJ.raf) BJ.raf = requestAnimationFrame(bjDraw);
  }

  function bjHtml(){
    var d = bjData(); if(!d) return '<p class="hint">Make your plan first to see your body journey.</p>';
    var w = BJ.wk==null ? Math.round(d.nowWk) : BJ.wk, kg = bjAt(d,w), lose = d.tw<d.sw;
    var h = '<div class="bjhead"><small>Pro+ · Body journey</small><h3>Your body, week by week</h3><p>A 3D figure from your height, weight and plan. Slide through the weeks to see how you should look '+(lose?'as the weight comes off':'as you build up')+'. Swipe or tap the figure to turn it around.</p></div>';
    h += '<div class="bjstage'+(avHas(d.g?'f':'m')?' av':'')+'">'+(avHas(d.g?'f':'m') ? avStageHtml(d.g?'f':'m') : '<canvas id="bjcv" aria-label="3D body figure"></canvas>')+'<div class="bjtag"><b>'+(Math.round(kg*10)/10)+' kg</b><small>'+(w===0?'Start':(d.wks&&w>=d.wks?'Goal':'Week '+w))+' · '+bjWkDate(d,w)+'</small></div></div>';
    if(d.wks>0){
      h += '<div class="bjsl"><input type="range" id="bjwk" min="0" max="'+d.wks+'" step="1" value="'+w+'" aria-label="Week"><div class="bjsll"><span>Start '+(Math.round(d.sw*10)/10)+' kg</span><span>Goal '+(Math.round(d.tw*10)/10)+' kg</span></div></div>';
      h += '<div class="cbs bjq"><button type="button" class="cb" data-bjw="0">Start</button><button type="button" class="cb" data-bjw="'+Math.round(d.nowWk)+'">This week</button>'+(d.last?'<button type="button" class="cb" data-bjw="me">My real weight</button>':'')+'<button type="button" class="cb" data-bjw="'+d.wks+'">Goal</button></div>';
    }
    /* check-in */
    var exp = bjAt(d,d.nowWk), diff = d.last ? d.last.kg - exp : 0;
    h += '<div class="bjcheck"><b>Weekly check-in</b><p>Weigh yourself once a week, in the morning before breakfast. Expected now: <b>'+(Math.round(exp*10)/10)+' kg</b>'+(d.last?' · your last: <b>'+d.last.kg+' kg</b> ('+d.last.k+')':'')+'.</p>'
      +(d.last ? '<p class="bjmsg '+(Math.abs(diff)<0.6?'ok':((lose?diff<0:diff>0)?'ok':'warn'))+'">'+(Math.abs(diff)<0.6 ? 'You are right on track. Keep going.' : (lose?diff<0:diff>0) ? 'You are ahead of plan by '+(Math.round(Math.abs(diff)*10)/10)+' kg. Great work, keep protein high.' : 'You are '+(Math.round(Math.abs(diff)*10)/10)+' kg behind plan. Stick to your calories this week and add a 20-minute walk a day. Your Progress page can adjust your calories once you have two weeks of weigh-ins.')+'</p>' : '')
      +'<div class="bjin"><input type="number" id="bjkg" inputmode="decimal" step="0.1" min="20" max="300" placeholder="Today’s weight (kg)"><button type="button" class="bjsave" data-bjsave>Save</button></div><p class="bjerr" id="bjerr"></p></div>';
    if(d.wks>0){
      var rows = '', step = d.wks>16 ? 2 : 1;
      for(var i=step;i<=d.wks;i+=step){ var e = bjAt(d,i), prev = bjAt(d,i-step); rows += '<tr'+(i===Math.ceil(d.nowWk)?' class="now"':'')+'><td>Week '+i+'</td><td>'+bjWkDate(d,i)+'</td><td>'+(Math.round(e*10)/10)+' kg</td><td>'+(e<prev?'−':'+')+(Math.round(Math.abs(e-prev)*10)/10)+' kg</td></tr>'; }
      h += '<div class="bjtbl"><b>Your weekly targets</b><table><thead><tr><th>Week</th><th>By</th><th>Weight</th><th>Change</th></tr></thead><tbody>'+rows+'</tbody></table></div>';
    }
    h += '<p class="ynote">The figure is an estimate from your BMI and plan, on average. Where your body changes first (belly, face, arms) is different for everyone. A body scan from your photos is coming soon.</p>';
    return h;
  }
  function bjSet(d,w,kg){ BJ.wk = w; BJ.aim = bjFat(kg!=null?kg:bjAt(d,w), d.h); BJ.g = d.g; BJ.bmi = (kg!=null?kg:bjAt(d,w))/Math.pow(d.h/100,2) + Math.max(0,Math.min(1.5,((S&&S.age||30)-30)*0.05)); /* at the same BMI, older bodies carry a little more fat round the middle */ if($('avbox')) avShow(d.g?'f':'m',BJ.bmi,BJ.vi||0);
    var t = document.querySelector('.bjtag'); if(t) t.innerHTML = '<b>'+(Math.round((kg!=null?kg:bjAt(d,w))*10)/10)+' kg</b><small>BMI '+(Math.round((kg!=null?kg:bjAt(d,w))/Math.pow(d.h/100,2)*10)/10)+' · '+(kg!=null?'Your real weight':(w===0?'Start':(d.wks&&w>=d.wks?'Goal':'Week '+w)))+' · '+(kg!=null&&d.last?d.last.k:bjWkDate(d,w))+'</small>';
    var sl = $('bjwk'); if(sl && w!=null) sl.value = w; }
  function bjOpen(){
    if(!bjOk()){ if(typeof fUp==='function') fUp(); return; }
    var d = bjData(); var o = document.createElement('div'); o.className = 'yov bjov'; o.setAttribute('role','dialog'); o.setAttribute('aria-label','Body journey');
    o.innerHTML = '<div class="ysh bjsh"><button type="button" class="yx" data-yx aria-label="Close">×</button><div id="bjbody">'+bjHtml()+'</div></div>';
    document.body.appendChild(o); document.documentElement.classList.add('gai-lock');
    function wire(){
      var box = $('avbox');
      if(box && d){ BJ.vi = BJ.vi||0; var w0 = BJ.wk==null ? Math.round(d.nowWk) : BJ.wk; bjSet(d,w0);
        var x0 = null, acc = 0, nv = AVVG[d.g?'f':'m'].length, turn = function(n){ BJ.vi = (BJ.vi+n+nv)%nv; avShow(d.g?'f':'m',BJ.bmi,BJ.vi); };
        box.addEventListener('pointerdown',function(e){ x0 = e.clientX; acc = 0; BJ.hold = Date.now(); box.setPointerCapture && box.setPointerCapture(e.pointerId); });
        box.addEventListener('pointermove',function(e){ if(x0==null) return; acc += e.clientX-x0; x0 = e.clientX; while(acc>50){ turn(-1); acc -= 50; } while(acc<-50){ turn(1); acc += 50; } });
        box.addEventListener('pointerup',function(e){ if(x0!=null && Math.abs(acc)<6 && Date.now()-BJ.hold<300) turn(1); x0 = null; BJ.hold = Date.now(); });
        box.addEventListener('pointercancel',function(){ x0 = null; });
        clearInterval(BJ.spin); BJ.spin = setInterval(function(){ if(!box.isConnected){ clearInterval(BJ.spin); return; } if(x0==null && Date.now()-(BJ.hold||0)>4000) turn(1); },2600);
        return; }
      var cv = $('bjcv'); if(cv && d){ BJ.cur = null; var w = BJ.wk==null ? Math.round(d.nowWk) : BJ.wk; bjSet(d,w); bjMount(cv); } }
    wire();
    var shut = function(){ cancelAnimationFrame(BJ.raf); BJ.raf = 0; BJ.gl = null; o.classList.add('out'); document.documentElement.classList.remove('gai-lock'); setTimeout(function(){ if(o.parentNode) o.parentNode.removeChild(o); },180); };
    o.addEventListener('click',function(e){
      if(e.target===o || e.target.closest('[data-yx]')){ shut(); return; }
      var q = e.target.closest('[data-bjw]'); if(q && d){ var v = q.getAttribute('data-bjw'); if(v==='me' && d.last) bjSet(d,null,d.last.kg); else bjSet(d,+v); return; }
      if(e.target.closest('[data-bjsave]')){
        var kg = parseFloat(($('bjkg')||{}).value), err = addWeight(todayKey(),kg);
        if(err){ $('bjerr').textContent = err; return; }
        if(typeof toast==='function') toast('Weight saved.');
        cancelAnimationFrame(BJ.raf); BJ.raf = 0; d = bjData(); $('bjbody').innerHTML = bjHtml(); wire(); if(d.last) bjSet(d,null,d.last.kg);
      }
    });
    o.addEventListener('input',function(e){ if(e.target.id==='bjwk' && d) bjSet(d,+e.target.value); });
  }
  function bjCardHtml(){
    if(!bjOk()) return '';
    return '<button type="button" class="bjcard" data-bjopen><span class="bjci" aria-hidden="true"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="4.5" r="2"/><path d="M8 9.5c1-1.2 2.4-1.8 4-1.8s3 .6 4 1.8M9.5 9v5.5l-1 6.5M14.5 9v5.5l1 6.5M9.5 14.5h5"/></svg></span><span><small>Pro+</small><b>Body journey</b><em>See your 3D body week by week and check in</em></span><i>›</i></button>';
  }
  document.addEventListener('click',function(e){ if(e.target.closest && e.target.closest('[data-bjopen]')) bjOpen(); });
