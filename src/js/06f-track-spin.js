  /* ---------- Track page: drag the gold body sideways to turn it round, 360 degrees ----------
     If assets/track-anim/turntable.mp4 exists (the body turning once round, starting and ending facing front),
     dragging scrubs through it; until then the body box itself turns in 3D. Lets go: eases back to the front. */
  (function(){
    var TURN = 'assets/track-anim/turntable.mp4?v=1', turnOK = null;
    function probe(){
      if(turnOK !== null) return;
      turnOK = false;
      fetch(TURN, {method:'HEAD'}).then(function(r){ turnOK = r.ok && /video/.test(r.headers.get('content-type')||''); }).catch(function(){});
    }
    var s = null, ang = 0, base = 0, x0 = 0, drag = false, moved = false, back = 0, tv = null;
    function apply(){
      if(!s) return;
      if(turnOK && tv && tv.duration){
        var a = ((ang % 360) + 360) % 360; s.style.setProperty('--rot', '0deg');
        try{ tv.currentTime = a/360 * (tv.duration - 0.05); }catch(e){}
      } else s.style.setProperty('--rot', ang.toFixed(1)+'deg');
    }
    function turnVid(){
      var box = s && s.querySelector('.tbv'); if(!box || !turnOK) return null;
      var v = box.querySelector('video.tbv-t');
      if(!v){ v = document.createElement('video'); v.className = 'tbv-v tbv-t'; v.muted = true; v.playsInline = true; v.setAttribute('playsinline',''); v.preload = 'auto'; v.src = TURN; box.appendChild(v); }
      return v;
    }
    function ease(){
      cancelAnimationFrame(back);
      var target = Math.round(ang/360)*360;
      (function step(){
        ang += (target - ang) * 0.12;
        if(Math.abs(target-ang) < 0.5){ ang = 0; apply(); if(s){ s.classList.remove('tbs-on'); } return; }
        apply(); back = requestAnimationFrame(step);
      })();
    }
    document.addEventListener('pointerdown', function(e){
      var st = e.target.closest && e.target.closest('#hello .tb3-stage');
      if(!st || e.target.closest('.tb3-pill,.tb3-chip,button,a,input')) return;
      probe(); s = st; drag = true; moved = false; x0 = e.clientX; base = ang; cancelAnimationFrame(back);
    }, {passive:true});
    document.addEventListener('pointermove', function(e){
      if(!drag) return;
      var dx = e.clientX - x0;
      if(!moved && Math.abs(dx) < 6) return;
      if(!moved){ moved = true; s.classList.add('tbs-on'); tv = turnVid(); if(tv){ s.classList.add('tbs-vid'); tv.pause(); } }
      ang = base + dx * 1.1; apply();
    }, {passive:true});
    function up(){ if(!drag) return; drag = false; if(moved) setTimeout(function(){ if(!drag) ease(); }, 1600); }
    document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up);
    setTimeout(probe, 4000);
  })();
