  /* ==== Reviews: shown only when real member reviews exist in assets/reviews.json
     ([{"name":"Ritu","city":"Pune","plan":"Individual","stars":5,"text":"..."}]). Never add made-up reviews. ==== */
  (function(){
    var sec = document.querySelector('.lp-rev'); if(!sec || !window.fetch) return;
    fetch((window.Capacitor ? 'https://kdnfitness.com/' : '') + 'assets/reviews.json', {cache:'no-cache'}).then(function(r){ return r.ok ? r.json() : []; }).then(function(list){
      if(!Array.isArray(list) || !list.length) return;
      sec.querySelector('.lp-revs').innerHTML = list.slice(0,6).map(function(r){
        var st = Math.max(1, Math.min(5, r.stars|0 || 5));
        return '<figure class="lp-rv"><span class="st" aria-label="'+st+' out of 5">'+'★★★★★'.slice(0,st)+'</span><blockquote>'+esc(r.text||'')+'</blockquote><figcaption><b>'+esc(r.name||'')+'</b>'+(r.city?', '+esc(r.city):'')+(r.plan?' · '+esc(r.plan)+' plan':'')+'</figcaption></figure>';
      }).join('');
      sec.hidden = false;
    }).catch(function(){});
  })();
