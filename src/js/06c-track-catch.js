  /* ---------- Track page: a number pill slowly tips over, the gold body leans and a glowing hand steadies it ---------- */
  (function(){
    var busy = false, timer = 0;
    var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    function stage(){ var s = document.querySelector('#hello .tb3-stage'); return s && s.offsetParent ? s : null; }
    function hand(){
      return '<svg class="tbc-hand" viewBox="0 0 40 40" aria-hidden="true"><defs><radialGradient id="tbcG" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#FFF6DA"/><stop offset=".55" stop-color="#EBC77A"/><stop offset="1" stop-color="#A97C2E"/></radialGradient></defs>'+
        '<path fill="url(#tbcG)" d="M14 38c-4-2-8-8-9-13-.5-2 1.5-3 3-2l4 4V8a2.4 2.4 0 0 1 4.8 0v11h1V5a2.4 2.4 0 0 1 4.8 0v14h1V7a2.4 2.4 0 0 1 4.8 0v13h1v-8a2.4 2.4 0 0 1 4.8 0v13c0 7-4 13-11 13z"/></svg>';
    }
    function once(){
      if(window.TBV_ON) return;
      var s = stage(); if(!s || busy || document.hidden) return;
      var pills = s.querySelectorAll('.tb3-pill'); if(!pills.length) return;
      var p = pills[Math.floor(Math.random()*pills.length)], fig = s.querySelector('.tb3-fig');
      var left = /\bl\d\b/.test(p.className); busy = true;
      var sr = s.getBoundingClientRect(), pr = p.getBoundingClientRect(), fr = fig.getBoundingClientRect();
      // where the model's hand is, and the edge of the pill nearest to the body
      var hx = left ? fr.left + fr.width*0.15 : fr.right - fr.width*0.15, hy = fr.top + fr.height*0.57;
      var tx = left ? pr.right - 6 : pr.left + 6, ty = pr.top + pr.height*0.62;
      hx -= sr.left; hy -= sr.top; tx -= sr.left; ty -= sr.top;
      var cx = (hx+tx)/2 + (left?-14:14), cy = ty < hy ? ty - 26 : (hy+ty)/2 - 10;
      var ov = document.createElement('div'); ov.className = 'tbc-ov';
      ov.innerHTML = '<svg class="tbc-arc" width="100%" height="100%"><path d="M'+hx+' '+hy+' Q'+cx+' '+cy+' '+tx+' '+ty+'"/></svg>'+hand();
      s.appendChild(ov);
      var path = ov.querySelector('path'), hd = ov.querySelector('.tbc-hand'), L = path.getTotalLength();
      path.style.strokeDasharray = L; path.style.strokeDashoffset = L;
      p.style.transformOrigin = left ? '100% 100%' : '0% 100%';
      p.classList.add('tbc-tip', left ? 'tbc-l' : 'tbc-r');
      var front = !fig.classList.contains('back');
      // timeline (ms): pill tips 0-1800 · body starts turning at 700 · hand reaches 1500-2400 · pill set right 2400 · hand pulls back 3000-3800 · body back upright 3600-4800
      var t0 = performance.now(), A = 700, R1 = 1500, R2 = 2400, B1 = 3000, B2 = 3800, U = 3600, END = 4900;
      var ease = function(k){ return k<.5 ? 4*k*k*k : 1-Math.pow(-2*k+2,3)/2; };
      function put(at){ var pt = path.getPointAtLength(L*at); hd.style.transform = 'translate('+(pt.x-15)+'px,'+(pt.y-17)+'px) scale('+(left?-1:1)+',1) rotate('+((left?-1:1)*(8+12*at))+'deg)'; }
      (function step(now){
        var e = now - t0;
        if(e > A && front && !fig.classList.contains('tbc-lean')){ fig.classList.add('tbc-lean', left ? 'tbc-lean-l' : 'tbc-lean-r'); }
        if(e > R1 && e <= R2){ var q = ease((e-R1)/(R2-R1)); path.style.strokeDashoffset = L*(1-q); hd.style.opacity = Math.min(1,q*3); put(q); }
        if(e > R2 && !p.classList.contains('tbc-held')){ path.style.strokeDashoffset = 0; put(1); p.classList.add('tbc-held'); hd.classList.add('tbc-grip'); }
        if(e > B1 && e <= B2){ var q2 = 1-ease((e-B1)/(B2-B1)); path.style.strokeDashoffset = L*(1-q2); put(q2); hd.style.opacity = Math.min(1,q2*3); }
        if(e > B2){ hd.style.opacity = 0; path.style.strokeDashoffset = L; }
        if(e > U && fig.classList.contains('tbc-lean')){ fig.classList.remove('tbc-lean-l','tbc-lean-r'); fig.classList.add('tbc-settle'); }
        if(e < END){ requestAnimationFrame(step); return; }
        ov.remove(); fig.classList.remove('tbc-lean','tbc-settle'); p.classList.remove('tbc-tip','tbc-l','tbc-r','tbc-held'); p.style.transformOrigin = ''; busy = false;
      })(t0);
    }
    function loop(){ clearTimeout(timer); timer = setTimeout(function(){ try{ once(); }catch(e){ busy = false; } loop(); }, 3500 + Math.random()*4500); }
    if(!still) loop();
  })();
