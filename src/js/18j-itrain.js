  /* ==== Independent trainers: "KDN for Trainers" page ====
     Opened from the first-open chooser ("Are you an independent trainer?").
     What a trainer gets, and how their clients join with a trainer code.
     Trainer plan prices are not set yet, so the page says they are coming soon (no buy button). ==== */
  function itOpen(){
    var root = $('itrainroot'); if(!root) return;
    var P = function(n){ return 'assets/gym-promo-'+n+'-800.webp'; }, PS = function(n){ return 'assets/gym-promo-'+n+'-800.webp 800w, assets/gym-promo-'+n+'.webp 1258w'; };
    var ic = function(d){ return '<svg viewBox="0 0 24 24" aria-hidden="true">'+d+'</svg>'; };
    var feats = [
      [ic('<path d="M6.5 7v10M17.5 7v10M3.5 9.5v5M20.5 9.5v5M6.5 12h11"/>'),'Add exercises','Build each client\'s workout from the KDN exercise library'],
      [ic('<path d="M4 11h16a8 8 0 0 1-16 0zM8 7c0-1.5 1-2 1-3.5M12 7c0-1.5 1-2 1-3.5M16 7c0-1.5 1-2 1-3.5"/>'),'Give a diet plan','Set meals and a diet for every client'],
      [ic('<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>'),'Give music','Share workout music. Music stays free for everyone'],
      [ic('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),'Tracking messages','Check on workouts, steps and weight, and send a note'],
      [ic('<path d="M6 21V5a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v16l-3-2-3 2-3-2z"/><path d="M9 9h6M9 13h4"/>'),'Fee messages and reminders','Fee due, renewal and session reminders on WhatsApp'],
      [ic('<path d="M4 5h16v11H8l-4 4z"/><path d="M8 9h8M8 12.5h5"/>'),'Explain your plans','Show your packages and what each one includes'],
      [ic('<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>'),'Your clients download KDN','They join you with your trainer code']
    ];
    var steps = [['1','You get your trainer code','Share it on WhatsApp or show the QR.'],['2','Your client downloads KDN Fitness','From the Play Store, free to start.'],['3','They join with your code','They tap "Join your gym with your gym code", pick "Trainer\'s code" and you approve them.']];
    root.innerHTML = '<div class="kg2 it2">'+
      '<header class="kg2-hero"><img src="'+P(3)+'" srcset="'+PS(3)+'" sizes="100vw" alt="An independent trainer with client plans on a tablet in the gym">'+
        '<div class="kg2-hc"><span class="kg2-tag">KDN for Trainers</span><h2>Your clients,<br>in your pocket.</h2><p>For independent trainers. Train your clients at home, in the park or at any gym, all from one app.</p>'+
        '<span class="it2-soon">Trainer plans: prices coming soon</span>'+
        '<button type="button" class="kg2-ind" data-it="self"><span aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="6" r="3"/><path d="M6 21v-5a6 6 0 0 1 12 0v5"/></svg></span><span>Just for yourself? <b>See KDN Fitness</b></span><i aria-hidden="true">→</i></button></div></header>'+
      '<section class="kg2-sec"><h3>What you can do</h3></section>'+
      '<ul class="kg2-pts">'+feats.map(function(f){ return '<li><i>'+f[0]+'</i><span><b>'+f[1]+'</b>'+f[2]+'</span></li>'; }).join('')+'</ul>'+
      '<section class="kg2-sec"><h3>How your clients join</h3><ol class="it2-steps">'+steps.map(function(x){ return '<li><i>'+x[0]+'</i><span><b>'+x[1]+'</b>'+x[2]+'</span></li>'; }).join('')+'</ol></section>'+
      '<p class="kg2-foot">Trainer plan prices are coming soon. Coupons work the same as on every KDN plan.</p>'+
    '</div>';
  }
  document.addEventListener('click',function(ev){
    var b = ev.target.closest('[data-it]'); if(!b) return; ev.preventDefault();
    if(b.getAttribute('data-it')==='self'){ if(typeof S!=='undefined' && S && typeof openHome==='function') openHome(); else if(typeof openPlans==='function') openPlans(); else show('s-landing'); }
  });
