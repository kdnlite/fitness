  /* ==== REPORT AN AI ANSWER ==== every answer written by the AI has a small Report button (Google Play rule for AI chat).
     The person picks a reason; the answer text and the reason go to /api/public/ai-report (not the question, no name, no ID). */
  document.addEventListener('click',function(e){
    var b = e.target.closest && e.target.closest('[data-airep]'); if(!b) return;
    var msg = b.closest('.amsg'), tx = msg && msg.querySelector('.aitx'); if(!tx || b.disabled) return;
    var old = document.getElementById('airepw'); if(old) old.remove();
    var w = document.createElement('div'); w.id = 'airepw'; w.className = 'kml'; w.setAttribute('role','dialog'); w.setAttribute('aria-modal','true'); w.setAttribute('aria-label','Report this answer');
    w.innerHTML = '<div class="kml-c"><h3>Report this answer</h3><p>What is wrong with it?</p>'
      +[['wrong','Wrong or unsafe advice'],['offensive','Offensive or harmful'],['other','Something else']].map(function(r){ return '<button type="button" class="kml-b" data-airr="'+r[0]+'">'+r[1]+'</button>'; }).join('')
      +'<button type="button" class="kml-b" data-airr="x">Cancel</button></div>';
    document.body.appendChild(w);
    w.addEventListener('click',function(ev){
      var r = ev.target.closest('[data-airr]'); if(ev.target===w || (r && r.getAttribute('data-airr')==='x')){ w.remove(); return; } if(!r) return;
      var reason = r.getAttribute('data-airr'); w.remove();
      b.disabled = true; b.textContent = '✓ Reported';
      try{ fetch(kApi('/api/public/ai-report'),{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({a:tx.textContent.slice(0,2000),r:reason,app:window.KDN_IOS?'ios':(window.KDN_APP||'web')})}).catch(function(){}); }catch(x){}
      toast('Thanks. We will check this answer.');
    });
  });
