  /* ---------- Track page: slide the white ball from today's weight to the target; the gold body gets fuller or leaner ---------- */
  (function(){
    function set(inp){
      var tr = inp.closest('.tbj'), s = document.querySelector('#hello .tb3-stage'); if(!tr || !s) return;
      var w0 = +tr.dataset.w, wt = +tr.dataset.t, f = (+inp.value)/1000, w = w0 + (wt-w0)*f;
      var val = tr.querySelector('.tbj-val'); val.textContent = (Math.round(w*10)/10)+' kg'; val.style.left = (f*100)+'%';
      inp.setAttribute('aria-valuetext', val.textContent);
      tr.style.setProperty('--f', f);
      // width follows weight (roughly with the square root of the change), a little more round the middle
      var k = w/w0, sx = Math.max(.82, Math.min(1.3, Math.pow(k, 1.15)));
      s.style.setProperty('--tbw', sx.toFixed(3));
      s.style.setProperty('--tbwm', Math.max(.8, Math.min(1.45, Math.pow(k, 1.9))).toFixed(3));
      var fat = Math.max(0, Math.min(1, (k-1)/0.12)), lean = Math.max(0, Math.min(1, (1-k)/0.10));
      s.style.setProperty('--tbfat', fat.toFixed(3)); s.style.setProperty('--tblean', lean.toFixed(3));
      s.classList.toggle('tbw-on', f > 0.001);
    }
    document.addEventListener('input', function(e){ var t = e.target; if(t && t.classList && t.classList.contains('tbj-in')) set(t); });
    // add the glow layers once the stage is drawn
    var mo = new MutationObserver(function(){
      var s = document.querySelector('#hello .tb3-stage'); if(!s || s.querySelector('.tbfat')) return;
      var g = document.createElement('div'); g.className = 'tbfat'; g.setAttribute('aria-hidden','true'); s.appendChild(g);
    });
    mo.observe(document.documentElement, {childList:true, subtree:true});
  })();
