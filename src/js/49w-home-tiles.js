  /* Home tiles (KDN AI, Edit your plan, My health) stay navy for a moment after a tap, like the day buttons */
  document.addEventListener('pointerdown', function(e){
    var b = e.target.closest && e.target.closest('#home .hx-protile, #home .hx-health'); if(!b) return;
    b.classList.add('tap'); setTimeout(function(){ b.classList.remove('tap'); }, 450);
  }, {passive:true});
