  /* Gym Manager on a computer (1024px+): Home stays still; on other pages a thin bar with the gym name appears once the
     gold gym box has scrolled away, and the Menu / Lock side buttons stay where they are. Phones and tablets are not touched. */
  (function(){
    var mq = window.matchMedia ? matchMedia('(min-width:1024px)') : {matches:false};
    function els(){ var root = document.getElementById('gymroot'); return root && document.body.classList.contains('gymmode') ? {root:root, dash:root.querySelector('.gdash'), top:root.querySelector('.gdash > .gtop')} : null; }
    function bar(dash){
      var b = document.querySelector('.gthin');
      if(!b){ b = document.createElement('div'); b.className = 'gthin'; b.setAttribute('aria-hidden','true'); b.innerHTML = '<b></b>'; document.body.appendChild(b); }
      var name = (typeof G!=='undefined' && G.gym && G.gym.name) || ''; if(b.firstChild.textContent !== name) b.firstChild.textContent = name;
      var r = dash.getBoundingClientRect(); b.style.left = Math.round(r.left)+'px'; b.style.width = Math.round(r.width)+'px';
      return b;
    }
    function tick(){
      var e = els(), on = mq.matches && e && e.dash && e.top;
      var home = on && typeof gS!=='undefined' && gS.tab==='home' && !gS.ov;
      document.documentElement.classList.toggle('ghome-still', !!home);
      var b = document.querySelector('.gthin');
      if(!on){ if(b) b.classList.remove('on'); return; }
      if(home && window.scrollY) window.scrollTo(0,0);
      var r = e.dash.getBoundingClientRect();
      Array.prototype.forEach.call(e.root.querySelectorAll('.gside'), function(s){
        if(!s.classList.contains('gfix')){ s.dataset.dx = Math.round(s.getBoundingClientRect().left - r.left); s.classList.add('gfix'); }
        s.style.left = Math.round(r.left + (+s.dataset.dx||0))+'px'; s.style.right = 'auto';
      });
      b = bar(e.dash);
      b.classList.toggle('on', !home && e.top.getBoundingClientRect().bottom < 6);
    }
    window.addEventListener('scroll', tick, {passive:true});
    window.addEventListener('resize', tick);
    setInterval(tick, 700);   /* also after page changes and re-draws */
  })();
