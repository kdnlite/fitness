  /* ==== First open: five picture buttons ====
     1. Get fit for yourself               -> personal plans
     2. Are you a gym owner?               -> KDN Gym Manager
     3. Join your gym with your gym code   -> My gym (gym code or trainer's code)
     4. Join as a family plan              -> family code
     5. Are you an independent trainer?    -> KDN for Trainers page
     Shown once in the app (and on the website with ?start=1), never to someone already on a plan or linked to a gym. ==== */
  var STKEY = 'kdn.start.v1';
  function stHtml(){
    /* small gold line icons, one per choice */
    var IC = {
      self:'<path d="M6.5 7v10M17.5 7v10M3.5 9.5v5M20.5 9.5v5M6.5 12h11"/>',
      owner:'<path d="M3 21h18M5 21V9l7-5 7 5v12M9.5 21v-5.5h5V21M9 11.5h.01M15 11.5h.01"/>',
      gym:'<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2.5v2.5H14zM18 18h2v2h-2zM14 19.5h1.5M19.5 14v1.5"/>',
      par:'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
      trainer:'<path d="M9 3.5h6v3H9zM7.5 5H5.5v16h13V5h-2M8.5 11h7M8.5 14.5h7M8.5 18h4"/>'
    };
    var c = function(act,img,t,s){ return '<button type="button" class="st-c" data-st="'+act+'"><img src="'+img+'" alt="" decoding="async"><span class="st-sh"></span><i class="st-ic" aria-hidden="true"><svg viewBox="0 0 24 24">'+IC[act]+'</svg></i><span class="st-t"><b>'+t+'</b><em>'+s+'</em></span><i class="st-go" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></i></button>'; };
    return '<div class="st-in"><div class="st-h"><img class="st-logo" src="assets/img/ff436bebdcd8.jpg" alt="KDN" width="100" height="44"><h2>Welcome to <span>KDN Fitness</span></h2><p>How do you want to start?</p></div>'
      + c('self','assets/gym-train-1280.webp','Get fit for yourself','At home or at the gym: workouts, diet and walks')
      + c('owner','assets/gym-owner-1280.webp','Are you a gym owner?','This is for you: manage your gym')
      + c('gym','assets/gym-arrive-1280.webp','Join your gym with your gym code','Or join your trainer with a trainer code')
      + c('par','assets/img/family-portrait-1-768.webp','Join as a family plan','Use the code your family sent you')
      + c('trainer','assets/gym-promo-3-800.webp','Are you an independent trainer?','Train your clients with KDN')
      + '</div>';
  }
  function stClose(){ try{ localStorage.setItem(STKEY,String(Date.now())); }catch(e){} var o = document.getElementById('kstart'); if(o){ o.classList.add('out'); setTimeout(function(){ if(o.parentNode) o.parentNode.removeChild(o); },300); } document.documentElement.classList.remove('st-lock'); }
  function stOpen(){
    if(document.getElementById('kstart')) return;
    var o = document.createElement('div'); o.id = 'kstart'; o.className = 'kstart'; o.setAttribute('role','dialog'); o.setAttribute('aria-modal','true'); o.setAttribute('aria-label','Choose how to start');
    o.innerHTML = stHtml(); document.body.appendChild(o); document.documentElement.classList.add('st-lock');
    o.addEventListener('click',function(e){
      var b = e.target.closest('[data-st]'); if(!b) return; var a = b.getAttribute('data-st');
      stClose();
      if(a==='self'){ if(typeof S!=='undefined' && S && typeof openHome==='function') openHome(); else if(typeof openPlans==='function') openPlans(); else show('s-landing'); }
      else if(a==='owner'){ show('s-gym'); }
      else if(a==='par'){ if(typeof parAsk==='function') parAsk(); }
      else if(a==='trainer'){ show('s-itrain'); }
      else { var mb = document.querySelector('[data-go="mygym"]'); if(mb) mb.click(); setTimeout(function(){ var i = document.getElementById('mg-lc'); if(i) i.focus(); },400); }
      window.scrollTo(0,0);
    });
  }
  setTimeout(function(){
    var q = new URLSearchParams(location.search), force = q.get('start')==='1';
    if(force){ try{ history.replaceState(null,'',location.pathname+location.hash); }catch(e){} stOpen(); return; }
    var app = NATIVE || (window.matchMedia && matchMedia('(display-mode: standalone)').matches);
    var seen = false; try{ seen = !!localStorage.getItem(STKEY); }catch(e){}
    if(!app || seen || APPK==='gym' || q.get('lc') || q.get('jg') || q.get('mygym') || q.get('pc')) return;
    if((typeof licensed==='function' && licensed()) || (typeof gpGet==='function' && gpGet()) || (typeof S!=='undefined' && S)) return;
    stOpen();
  },900);
