  /* ==== RATE KDN START ==== the Android app asks people who keep using it (5 different days, a week after first open) to rate it on Google Play. Asked at most 3 times, never again after "Rate" or "No thanks". */
  (function(){
    if(!NATIVE || APPK==='gym') return;
    var K = 'kdn.rate.v1', d; try{ d = JSON.parse(localStorage.getItem(K)||'{}'); }catch(e){ d = {}; }
    var today = new Date().toISOString().slice(0,10);
    d.first = d.first || today; d.days = d.days || [];
    if(d.days.indexOf(today) < 0){ d.days.push(today); if(d.days.length > 10) d.days = d.days.slice(-10); }
    function save(){ try{ localStorage.setItem(K, JSON.stringify(d)); }catch(e){} }
    save();
    function due(){
      if(d.done || (d.asked||0) >= 3) return false;
      if(d.days.length < 5) return false;
      if((Date.now() - new Date(d.first).getTime()) < 7*864e5) return false;
      if(d.next && Date.now() < d.next) return false;
      return true;
    }
    function ask(){
      if(!due() || document.querySelector('.krate')) return;
      /* never on top of another sheet or popup: try again a bit later */
      var c = document.elementFromPoint(innerWidth/2, innerHeight/2);
      if(curScreen !== 's-home' || !c || !c.closest('#s-home')){ if((ask.n = (ask.n||0)+1) < 6) setTimeout(ask, 20000); return; }
      d.asked = (d.asked||0) + 1; d.next = Date.now() + 14*864e5; save();
      var w = document.createElement('div'); w.className = 'krate';
      w.innerHTML = '<div class="krate-b" role="dialog" aria-label="Rate KDN"><div class="krate-s">★★★★★</div><h3>Enjoying KDN?</h3><p>A quick rating on Google Play helps more people find KDN.</p><button type="button" class="krate-go">Rate on Google Play</button><div class="krate-r"><button type="button" class="krate-later">Later</button><button type="button" class="krate-no">No thanks</button></div></div>';
      document.body.appendChild(w);
      requestAnimationFrame(function(){ w.classList.add('on'); });
      function close(){ w.classList.remove('on'); setTimeout(function(){ w.remove(); }, 250); }
      w.addEventListener('click', function(e){
        if(e.target.closest('.krate-go')){ d.done = 1; save(); close(); window.open('https://play.google.com/store/apps/details?id=com.kdnfitness.app'); }
        else if(e.target.closest('.krate-no')){ d.done = 1; save(); close(); }
        else if(e.target.closest('.krate-later') || e.target === w){ close(); }
      });
    }
    setTimeout(ask, 6000);
  })();
  /* ==== RATE KDN END ==== */
