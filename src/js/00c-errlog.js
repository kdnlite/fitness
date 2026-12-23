  /* ==== ERROR REPORTS ==== when something breaks on a phone, send the error message (no personal data) to /api/public/err so it
     shows in the admin dashboard and can be fixed. At most 5 a session, each message once. Not on the local test server. */
  (function(){
    if(/^(localhost|127\.)/.test(location.hostname) && !window.Capacitor) return;
    var sent = {}, n = 0, BASE = (window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()) ? 'https://kdnfitness.com' : '';
    function rep(m, s){
      m = String(m||'').slice(0,300); if(!m || sent[m] || n >= 5 || /Script error\.?$|ResizeObserver|extension:\/\/|Failed to fetch|NetworkError|Load failed|AbortError|cancel/i.test(m)) return; sent[m] = 1; n++;
      var app = window.KDN_IOS ? 'ios' : (window.KDN_APP || 'web');
      var body = JSON.stringify({m:m, s:String(s||'').slice(0,1500), p:location.pathname+(document.querySelector('.screen.active')?'#'+document.querySelector('.screen.active').id:''), app:app, v:document.documentElement.getAttribute('data-v')||''});
      try{ fetch(BASE+'/api/public/err',{method:'POST',headers:{'Content-Type':'application/json'},body:body,keepalive:true}).catch(function(){}); }catch(e){}
    }
    window.addEventListener('error',function(e){ rep(e.message, e.error && e.error.stack); });
    window.addEventListener('unhandledrejection',function(e){ var r = e.reason; rep('Promise: '+(r && r.message || r), r && r.stack); });
  })();
