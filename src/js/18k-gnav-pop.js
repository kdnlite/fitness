  /* Gym Manager bottom bar: the same tap animation as the KDN Fitness bar (icon bounce and a glow).
     The bar is drawn again after a tap, so the animation goes on the new button with the same tab. */
  (function(){
    function pop(b){ if(!b) return; b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); setTimeout(function(){ b.classList.remove('pop'); },520); }
    document.addEventListener('click',function(e){
      var b = e.target.closest && e.target.closest('.gnav button[data-t]'); if(!b) return;
      var t = b.getAttribute('data-t');
      pop(b);
      setTimeout(function(){
        if(document.body.contains(b)) return;
        var nb = document.querySelector('#gymroot .gnav button[data-t="'+t+'"]') || document.querySelector('.gnav button[data-t="'+t+'"]');
        pop(nb);
      },0);
    },true);
  })();
