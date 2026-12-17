  /* ==== Gym Manager on tablets: the same desktop design, fitted to the screen ====
     A tablet (touch screen, short side 600 to 1099 px) gets a 1440 px wide layout viewport, so the desktop dashboard
     is laid out exactly as on a computer and the tablet shrinks it to fit: every button stays inside the screen.
     Phones keep the phone design; computers are unchanged (they ignore the viewport tag). */
  var GTVP_W = 1440, GTVP_STD = 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover';
  function gTabDev(){
    var s = Math.min(screen.width||0,screen.height||0), touch = (navigator.maxTouchPoints||0)>0 || !!(window.matchMedia && matchMedia('(pointer:coarse)').matches);
    return touch && s>=600 && s<1100;
  }
  function gTabVp(){
    var m = document.querySelector('meta[name=viewport]'); if(!m) return;
    var sc = $('s-gym'), on = gTabDev() && (APPK==='gym' || (sc && !sc.hidden));
    var want = on ? 'width='+GTVP_W+', user-scalable=no, viewport-fit=cover' : GTVP_STD;
    if(m.getAttribute('content')!==want){ m.setAttribute('content',want); document.documentElement.classList.toggle('gtab',on); setTimeout(function(){ try{ window.dispatchEvent(new Event('resize')); }catch(e){} },60); }
  }
  var _showGT = show; show = function(){ var r = _showGT.apply(this,arguments); gTabVp(); return r; };
  gTabVp();
  window.addEventListener('orientationchange',function(){ setTimeout(gTabVp,300); });
  /* ==== END Gym Manager tablets ==== */
