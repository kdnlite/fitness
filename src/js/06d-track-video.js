  /* ---------- Track page: the gold body as video clips (idle, catching a tipping pill, skipping, dumbbells, stretch) ----------
     Clips live in assets/track-anim/. TBV lists them; tip/grab/back are seconds into the clip when the pill starts to tip,
     when the hands hold it, and when it is let go. side l/r, lvl hi (top/middle pills) or lo (bottom pill).
     If TBV is empty the photo body and the older catch animation (06c) are used. */
  var TBV = [
    {k:'idle', f:'idle.mp4', v:3},
    {k:'catch', f:'catch-left.mp4', v:3, side:'l', lvl:'hi', tip:0.9, grab:2.0, back:3.1},
    {k:'catch', f:'catch-right.mp4', v:3, side:'r', lvl:'hi', tip:0.9, grab:2.0, back:3.1},
    {k:'catch', f:'catch-low-left.mp4', v:3, side:'l', lvl:'lo', tip:0.9, grab:2.1, back:3.2},
    {k:'catch', f:'catch-low-right.mp4', v:3, side:'r', lvl:'lo', tip:0.9, grab:2.1, back:3.2},
    {k:'act', f:'skipping.mp4', v:1},
    {k:'act', f:'dumbbells.mp4', v:1},
    {k:'act', f:'stretch.mp4', v:1},
    {k:'act', f:'headphones-vibe.mp4', v:1}
  ];
  (function(){
    if(!TBV.length) return;
    var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(still) return;
    window.TBV_ON = true;
    var cur = null, vids = {};
    function stage(){ var s = document.querySelector('#hello .tb3-stage'); return s && s.offsetParent && !s.querySelector('.tb3-fig.back') ? s : null; }
    function pick(){
      var idle = TBV.filter(function(c){ return c.k==='idle'; })[0];
      if(cur && cur.k!=='idle' && idle && Math.random()<.5) return idle;
      var acts = TBV.filter(function(c){ return c.k!=='idle' && c!==cur; });
      return acts[Math.floor(Math.random()*acts.length)] || idle;
    }
    function mount(s){
      var box = s.querySelector('.tbv'); if(box) return box;
      box = document.createElement('div'); box.className = 'tbv';
      ['a','b'].forEach(function(n){ var v = document.createElement('video'); v.muted = true; v.playsInline = true; v.setAttribute('playsinline',''); v.setAttribute('muted',''); v.preload = 'auto'; v.className = 'tbv-v'; v.dataset.n = n; box.appendChild(v); });
      s.appendChild(box); s.classList.add('tbv-on'); return box;
    }
    function pillFor(s,c){
      if(!c.side) return null;
      var L = [].slice.call(s.querySelectorAll('.tb3-pill')).filter(function(p){ return new RegExp('\\b'+c.side+'\\d\\b').test(p.className); });
      if(c.lvl==='lo') return L.filter(function(p){ return /\b[lr]3\b/.test(p.className); })[0] || L[L.length-1];
      L = L.filter(function(p){ return !/\b[lr]3\b/.test(p.className); });
      return L[Math.floor(Math.random()*L.length)];
    }
    function play(){
      var s = stage(); if(!s || document.hidden){ setTimeout(play, 1200); return; }
      var box = mount(s), c = pick(); cur = c;
      var vs = box.querySelectorAll('video'), front = box.querySelector('video.on') || vs[1], next = front===vs[0] ? vs[1] : vs[0];
      next.src = 'assets/track-anim/'+c.f+'?v='+(c.v||1);
      var p = pillFor(s,c), left = c.side==='l', tipped = false, held = false;
      if(p) p.style.transformOrigin = left ? '100% 100%' : '0% 100%';
      next.ontimeupdate = function(){
        if(!p) return; var t = next.currentTime;
        if(!tipped && t >= c.tip){ tipped = true; p.classList.add('tbc-tip', left ? 'tbc-l' : 'tbc-r'); }
        if(!held && t >= c.grab){ held = true; p.classList.add('tbc-held'); }
        if(held && t >= c.back){ p.classList.remove('tbc-tip','tbc-l','tbc-r'); setTimeout(function(){ p.classList.remove('tbc-held'); p.style.transformOrigin = ''; }, 900); next.ontimeupdate = null; }
      };
      next.onended = function(){ setTimeout(play, 1500 + Math.random()*3500); };
      var go = function(){ next.play().then(function(){ next.classList.add('on'); front.classList.remove('on'); }).catch(function(){ setTimeout(play, 3000); }); };
      if(next.readyState >= 2) go(); else next.oncanplay = function(){ next.oncanplay = null; go(); };
    }
    setTimeout(play, 600);
  })();
