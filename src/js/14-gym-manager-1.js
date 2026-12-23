  /* ---------- Gym manager ----------
     Everything is stored in this browser (IndexedDB). The PIN is stored as a salted hash, but this is a convenience lock,
     not bank-grade security: anyone with access to the browser profile and developer tools can read the stored data. */
  var GREM = 3;
  /* Members allowed by the Gym plan: Basic 600, Pro 1,500, Elite unlimited */
  function gMax(){ var m = typeof gymMaxMembers==='function' ? gymMaxMembers() : 600; return m || 100000; }
  function gLimitTxt(){ var t = typeof gymTierName==='function' ? gymTierName() : 'Gym'; return t+' allows up to '+gMax().toLocaleString('en-IN')+' members. Move to a bigger Gym plan to add more.'; }
  function gLimitHit(){ toast(gLimitTxt()); }
  var GDB = {db:null,tried:false,mem:null}, G = null, gT = null, gTO = null, gLock = {n:0,until:0};
  var gS = {mf:'all',x:{},prefill:null,leadId:'',wa:null,bill:null,view:'loading',tab:'members',q:'',n:50,ov:null,tmp:{},pin:'',err:'',nextTouched:false,del:false,reset:false};
  var GPLANS = [['m1','Monthly',1],['m3','Quarterly (3 months)',3],['m6','Half-yearly (6 months)',6],['m12','Yearly',12]];
  var GKIND = {
    members:{one:'member',many:'Members',list:'members'},
    trainers:{one:'trainer',many:'Trainers',list:'trainers'},
    employees:{one:'employee',many:'Employees',list:'employees'}
  };

  /* --- storage --- */
  function gOpen(cb){
    if(GDB.tried){ cb(); return; }
    GDB.tried = true;
    try{
      var rq = indexedDB.open('kdn-gym',1);
      rq.onupgradeneeded = function(){ rq.result.createObjectStore('kv'); };
      rq.onsuccess = function(){ GDB.db = rq.result; cb(); };
      rq.onerror = function(){ cb(); }; rq.onblocked = function(){ cb(); };
    }catch(e){ cb(); }
  }
  function gLoad(cb){
    gOpen(function(){
      if(!GDB.db){ cb(GDB.mem||null); return; }
      try{ var r = GDB.db.transaction('kv').objectStore('kv').get(yBrKey()); r.onsuccess = function(){ cb(r.result||GDB.mem||null); }; r.onerror = function(){ cb(GDB.mem||null); }; }
      catch(e){ cb(GDB.mem||null); }
    });
  }
  function gSave(){ GDB.mem = G; clearTimeout(gT); gT = setTimeout(gFlush,200); }
  function gFlush(){
    clearTimeout(gT);
    if(!G) return;
    GDB.mem = G;
    if(!GDB.db) return;
    try{ GDB.db.transaction('kv','readwrite').objectStore('kv').put(G,yBrKey()); }catch(e){}
  }
  function gWipe(){ G = null; GDB.mem = null; if(GDB.db){ try{ GDB.db.transaction('kv','readwrite').objectStore('kv').delete(yBrKey()); }catch(e){} } }
  function gFH(s){ var h = 2166136261; for(var i=0;i<s.length;i++){ h ^= s.charCodeAt(i); h = Math.imul(h,16777619)>>>0; } return 'f'+h.toString(16); }
  function gHash(pin,salt,useFallback,cb){
    var s = salt+':'+pin;
    if(!useFallback){
      try{
        if(window.crypto && crypto.subtle && window.TextEncoder){
          crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)).then(function(b){ cb(Array.prototype.map.call(new Uint8Array(b),function(x){return ('0'+x.toString(16)).slice(-2)}).join('')); }).catch(function(){ cb(gFH(s)); });
          return;
        }
      }catch(e){}
    }
    cb(gFH(s));
  }
  function gImg(file,max,q,cb){
    var fr = new FileReader();
    fr.onload = function(){
      var im = new Image();
      im.onload = function(){
        var k = Math.min(1,max/Math.max(im.width,im.height)), c = document.createElement('canvas');
        c.width = Math.max(1,Math.round(im.width*k)); c.height = Math.max(1,Math.round(im.height*k));
        c.getContext('2d').drawImage(im,0,0,c.width,c.height);
        cb(c.toDataURL('image/jpeg',q));
      };
      im.onerror = function(){ cb(null); };
      im.src = fr.result;
    };
    fr.onerror = function(){ cb(null); };
    fr.readAsDataURL(file);
  }

  /* --- dates and money --- */
  function gD(s){ var a = s.split('-'); return new Date(+a[0],+a[1]-1,+a[2],12,0,0); }
  function gK(d){ return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()); }
  function gToday(){ var d = new Date(); return new Date(d.getFullYear(),d.getMonth(),d.getDate(),12,0,0); }
  function gDiff(a,b){ return Math.round((a-b)/86400000); }
  function gAddM(s,n){
    var d = gD(s), day = d.getDate(); d.setDate(1); d.setMonth(d.getMonth()+n);
    d.setDate(Math.min(day,new Date(d.getFullYear(),d.getMonth()+1,0).getDate())); return gK(d);
  }
  function gFmt(s){ return gD(s).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'}); }
  function gOk(s){ return /^\d{4}-\d{2}-\d{2}$/.test(s||'') && !isNaN(gD(s).getTime()); }
  function gMoney(n){ return '₹'+fmt(Math.round(n)); }
  function gSince(s){
    var a = gD(s), b = gToday(), days = gDiff(b,a);
    if(days<0) return 'Starts in '+(-days)+' day'+(days===-1?'':'s');
    if(days===0) return 'Joined today';
    var y = b.getFullYear()-a.getFullYear(), m = b.getMonth()-a.getMonth(), d = b.getDate()-a.getDate();
    if(d<0){ m--; d += new Date(b.getFullYear(),b.getMonth(),0).getDate(); }
    if(m<0){ y--; m += 12; }
    var parts = []; if(y) parts.push(y+' yr'+(y>1?'s':'')); if(m) parts.push(m+' mo'); if(d) parts.push(d+' day'+(d>1?'s':''));
    return fmt(days)+' day'+(days===1?'':'s')+(parts.length>1||y||m ? ' · '+parts.join(' ') : '');
  }
  function gDue(s){
    var dd = gDiff(gD(s),gToday());
    if(dd<0) return {cls:'over',txt:'Overdue by '+(-dd)+' day'+(dd===-1?'':'s'),dd:dd};
    if(dd===0) return {cls:'soon',txt:'Due today',dd:dd};
    if(dd<=GREM) return {cls:'soon',txt:'Due in '+dd+' day'+(dd===1?'':'s'),dd:dd};
    return {cls:'ok',txt:'In '+dd+' days',dd:dd};
  }
  function gPlansList(){ return (G && G.plans && G.plans.length) ? G.plans : GPLANS.map(function(p){ return {id:p[0],name:p[1],months:p[2],price:0}; }); }
  function gPlanById(id){ return gPlansList().filter(function(x){return x.id===id})[0]; }
  function gDur(id){ var p = gPlanById(id); return p ? p.months : 1; }
  function gPlanName(id){ var p = gPlanById(id); return p ? p.name : 'Monthly'; }
  function gId(){ return 'g'+Date.now().toString(36)+Math.random().toString(36).slice(2,6); }
  function gAvatar(e,cls){
    return e.photo ? '<img loading="lazy" decoding="async" class="gav '+(cls||'')+'" src="'+e.photo+'" alt="">' : '<span class="gav '+(cls||'')+'">'+esc((e.name||'?').charAt(0).toUpperCase())+'</span>';
  }
  function gBg(u){ return u ? ' style="--bg:url(\''+u+'\')"' : ''; }
  function gList(k){ return G[GKIND[k].list]; }
  function gFind(k,id){ return gList(k).filter(function(x){return x.id===id})[0]; }
  function gPayable(k,e){ return k==='members' ? (e.fee>0 && !e.freeze) : (e.pay==='sal' && e.salary>0); }
  function gReminders(){
    var out = [];
    ['members','trainers','employees'].forEach(function(k){
      gList(k).forEach(function(e){
        if(!gPayable(k,e) || !gOk(e.next)) return;
        var d = gDue(e.next); if(d.dd<=GREM) out.push({k:k,e:e,d:d,amt:k==='members'?e.fee:e.salary});
      });
    });
    out.sort(function(a,b){ return a.d.dd-b.d.dd; });
    return out;
  }

  /* --- entry and exit --- */
  function gymEnter(){
    gS.ov = null; gS.pin = ''; gS.err = ''; gS.tab = 'home'; gS.q = ''; gS.n = 50; gS.del = false; gS.reset = false;
    gS.view = 'loading'; gRender();
    gLoad(function(d){
      G = d;
      if(PV==='own' && (!G || !G.gym || G.pv)){ G = {gym:{name:'Curl Fitness',address:'Plot 21, Sector 14, Gurugram, Haryana',phone:'9800000000',phone2:'9811000000',email:'hello@curlfitness.in',tag:'Strength · Cardio · CrossFit',hours:'5 am to 11 pm',logo:'',bg:(/[?&]pvbg=1/.test(location.search)?'/assets/gym-band-mountains.webp':''),cover:'photo'},members:[],trainers:[],employees:[],pv:1}; gMig(); if(/[?&]pvn=1/.test(location.search) && typeof gNotifSample==='function') gNotifSample(); gS.view = 'dash'; if(curScreen==='s-gym') gRender(); return; } /* test copy sample only */
      if(!G || !G.gym){ G = null; gS.view = 'setup'; gS.tmp = {logo:'',bg:'',mode:'new'}; }
      else { if(!G.members) G.members = []; if(!G.trainers) G.trainers = []; if(!G.employees) G.employees = []; gMig(); gS.view = 'login'; }
      if(curScreen==='s-gym') gRender();
    });
  }
  function gymLeave(){ gClearSet(); gFlush(); gS.view = 'loading'; document.body.classList.remove('noscroll'); clearTimeout(gTO); }
  function gLockNow(){ gS.admAt = 0; gS.admChg = false; gFlush(); gS.view = 'login'; gS.pin = ''; gS.err = ''; gS.ov = null; document.body.classList.remove('noscroll'); gRender(); window.scrollTo(0,0); }

  /* --- live cameras as the cover (up to 6): grid, one camera, or rotating every 30 seconds --- */
  var GCAMMAX = 12, GROT = 30000;
  function gCams(g){ var l = Array.isArray(g && g.cams) ? g.cams.filter(function(c){ return c && c.u; }) : []; if(!l.length && g && g.cam) l = [{u:g.cam,n:''}]; return l.slice(0,GCAMMAX); }
  function gsV(id){ var e = document.getElementById(id); return e ? e.value.trim() : ''; }
  function gCamPref(g){ var v = null; try{ v = localStorage.getItem('kdn.gym.camon'); }catch(e){} return v==null ? g.cover==='cam' : v==='1'; }
  function gCamOn(g){ return !!(g && gCams(g).length && gCamPref(g)); }
  /* CCTV pop-up over the PIN page (does not redraw the page, so no keyboard and nothing moves) */
  function gCamPop(on){
    var old = document.querySelector('.glk-campop');
    if(!on){ if(old){ gCamMin(); old.classList.add('out'); setTimeout(function(){ if(old.parentNode) old.parentNode.removeChild(old); clearInterval(gRotT); },260); } return; }
    if(old) return;
    var ae = document.activeElement; if(ae && ae.blur) ae.blur();
    var g = G.gym, d = document.createElement('div');
    d.className = 'glk-campop'; d.setAttribute('role','dialog'); d.setAttribute('aria-modal','true'); d.setAttribute('aria-label','CCTV cameras');
    d.innerHTML = '<div class="gcp-bg" data-g="cctv-x"></div><div class="gcp-p"><div class="gcp-h"><b><i class="glk-cctv-dot"></i>CCTV</b><span>'+esc(g.name)+'</span><button type="button" class="gcp-x" data-g="cctv-x" aria-label="Close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>'+gCamHtml(g)+'</div>';
    (document.getElementById('gymroot')||document.body).appendChild(d);
    gCamStart();
    var x = d.querySelector('.gcp-x'); if(x) try{ x.focus({preventScroll:true}); }catch(e){}
  }
  function gCamSwitch(on){ try{ localStorage.setItem('kdn.gym.camon',on?'1':'0'); }catch(e){} var ae = document.activeElement; if(ae && ae.blur) ae.blur(); gS.noFocus = 1; gRender(); gS.noFocus = 0; }
  function gCamKind(u){
    if(/(^|\.)youtu(\.be|be\.com)\//i.test(u.replace(/^https?:\/\/(www\.|m\.)?/i,''))) return 'yt';
    if(/\.m3u8(\?|#|$)/i.test(u)) return 'hls';
    if(/\.(mp4|webm|mov)(\?|#|$)/i.test(u)) return 'vid';
    if(/\.(jpe?g|png|webp)(\?|#|$)|mjpe?g|snapshot|\.cgi(\?|#|$)|action=stream|faststream|video\.mjpg/i.test(u)) return 'img';
    return 'web';
  }
  function gYtId(u){ var m = u.match(/(?:v=|youtu\.be\/|\/live\/|\/embed\/|\/shorts\/)([\w-]{11})/); return m ? m[1] : ''; }
  /* LIVE shows only for a real live feed: camera snapshots/MJPEG, a YouTube live link, or an .m3u8 stream that turns out to be live.
     Recorded videos (mp4, normal YouTube videos) and pages we cannot check show just the camera name. */
  function gCamLive0(k,u){ return k==='img' ? 'y' : k==='yt' ? (/\/live(\/|$|\?)|[?&]live=1/i.test(u) ? 'y' : 'n') : k==='hls' ? '?' : 'n'; }
  function gCamMode(){ var m = ''; try{ m = localStorage.getItem('kdn.gym.cammode')||''; }catch(e){} var p = m.split(':'); return {m:/^(grid|one|rot)$/.test(p[0])?p[0]:'grid',i:parseInt(p[1],10)||0,snd:p[2]==='1'}; }
  function gCamModeSet(o){ try{ localStorage.setItem('kdn.gym.cammode',o.m+':'+o.i+':'+(o.snd?1:0)); }catch(e){} }
  function gCamTile(c,i,many){
    var u = c.u, k = gCamKind(u), m = '', nm = (c.n && !/^\s*(https?:|www\.)/i.test(c.n)) ? c.n : (many ? 'Camera '+(i+1) : '');
    if(k==='yt'){ var id = gYtId(u); m = id ? '<iframe src="https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&mute=1&controls=0&playsinline=1&rel=0&modestbranding=1&loop=1&playlist='+id+'&enablejsapi=1&origin='+encodeURIComponent(location.origin)+'" title="'+esc(nm||'Camera')+'" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin"></iframe>' : ''; }
    else if(k==='hls' || k==='vid') m = '<video class="gcam-v" data-k="'+k+'" data-src="'+esc(u)+'" autoplay muted playsinline loop disablepictureinpicture></video>';
    else if(k==='img') m = '<img class="gcam-i" data-src="'+esc(u)+'" alt="'+esc(nm||'Camera')+'">';
    else m = '<iframe src="'+esc(u)+'" title="'+esc(nm||'Camera')+'" allow="autoplay; fullscreen" referrerpolicy="no-referrer" sandbox="allow-scripts allow-same-origin allow-presentation"></iframe>';
    var lv = gCamLive0(k,u);
    return '<div class="gcam'+(lv==='y'?' live':'')+'" data-k="'+k+'" data-i="'+i+'"><span class="gcam-tag"><i></i><b>LIVE</b>'+(nm?'<em>'+esc(nm)+'</em>':'')+'</span>'+m+
      '<button type="button" class="gcam-hit" data-g="cam-max" aria-label="Open '+esc(nm||'camera')+' full screen"><span class="gcam-ex" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></span></button>'+
      '<div class="gcam-off" hidden><b>Camera is offline</b><span>Check the camera link in Gym profile.</span></div></div>';
  }
  function gCamHtml(g){
    var l = gCams(g), key = l.map(function(c){ return c.u; }).join('|'), st = gCamMode(), many = l.length>1;
    if(st.i>=l.length) st.i = 0;
    var ic = {grid:'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',one:'M4 5h16v14H4z',rot:'M4 12a8 8 0 0 1 14-5l2-2v6h-6l2-2a5 5 0 1 0 1 5'};
    var h = '<div class="gcams n'+l.length+' m-'+(many?st.m:'one')+(st.snd?' snd':'')+'" data-cams="'+esc(key)+'" data-cur="'+st.i+'">';
    h += l.map(function(c,i){ return gCamTile(c,i,many).replace('class="gcam','class="gcam'+(i===st.i?' cur':'')); }).join('');
    h += '<div class="gcam-brand" aria-hidden="true">'+(g.logo?'<img src="'+g.logo+'" alt="">':'<span>'+esc(g.name.charAt(0).toUpperCase())+'</span>')+'<b>'+esc(g.name)+'</b></div>';
    h += '<i class="gcam-prog" aria-hidden="true"></i>';
    h += '<div class="gcam-bar">';
    if(many) h += '<div class="gcam-seg" role="radiogroup" aria-label="Camera view">'+[['grid','All'],['one','One'],['rot','Rotate']].map(function(x){ return '<button type="button" role="radio" aria-checked="'+(st.m===x[0])+'" class="'+(st.m===x[0]?'on':'')+'" data-g="cam-mode" data-v="'+x[0]+'" title="'+x[1]+'"><svg viewBox="0 0 24 24"><path d="'+ic[x[0]]+'"/></svg><span>'+x[1]+'</span></button>'; }).join('')+'</div>';
    if(many) h += '<div class="gcam-pick">'+l.map(function(c,i){ return '<button type="button" class="'+(i===st.i?'on':'')+'" data-g="cam-pick" data-v="'+i+'" title="'+esc(c.n||'Camera '+(i+1))+'">'+(i+1)+'</button>'; }).join('')+'</div>';
    h += '<button type="button" class="gcam-snd" data-g="cam-snd" aria-pressed="'+st.snd+'" aria-label="Sound '+(st.snd?'off':'on')+'"><svg viewBox="0 0 24 24"><path class="s-on" d="M4 9h4l5-4v14l-5-4H4zM16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/><path class="s-off" d="M4 9h4l5-4v14l-5-4H4zM16 9l5 6M21 9l-5 6"/></svg></button>';
    h += '<button type="button" class="gcam-close" data-g="cam-min" aria-label="Close full screen"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
    return h+'</div></div>';
  }
  var gCamT = 0, gHlsP = null, gRotT = 0;
  function gCamOff(box){ var o = box.querySelector('.gcam-off'); if(o) o.hidden = false; box.classList.add('off'); }
  function gCamSetLive(box,on){ box.classList.toggle('live',!!on); }
  function gYtCmd(fr,f){ try{ fr.contentWindow.postMessage(JSON.stringify({event:'command',func:f,args:[]}),'*'); }catch(e){} }
  /* sound: only one camera plays sound, the one you are looking at (the chosen/rotating one, the one full screen, or the first in the grid) */
  function gCamAudio(wrap){
    if(!wrap) return; var snd = wrap.classList.contains('snd'), mx = wrap.querySelector('.gcam.max'), cur = mx || wrap.querySelector('.gcam.cur') || wrap.querySelector('.gcam');
    Array.prototype.forEach.call(wrap.querySelectorAll('.gcam'),function(t){
      var on = snd && t===cur, v = t.querySelector('video'), fr = t.querySelector('iframe');
      if(v){ v.muted = !on; if(on){ try{ v.play().catch(function(){}); }catch(e){} } }
      if(fr && t.getAttribute('data-k')==='yt') gYtCmd(fr,on?'unMute':'mute');
      t.classList.toggle('aud',on);
    });
  }
  /* in "One" mode the hidden cameras pause to save data; grid and rotate keep all of them running */
  function gCamVis(wrap){
    var m = wrap.classList.contains('m-grid') ? 'grid' : 'x';
    Array.prototype.forEach.call(wrap.querySelectorAll('.gcam'),function(t){ var v = t.querySelector('video'); if(!v || !v.src && !v._hls) return; var show = m==='grid' || t.classList.contains('cur') || wrap.classList.contains('m-rot'); if(show){ try{ v.play().catch(function(){}); }catch(e){} } else { try{ v.pause(); }catch(e){} } });
  }
  function gCamShow(wrap,i,anim){
    var tiles = wrap.querySelectorAll('.gcam'); if(!tiles.length) return; i = (i+tiles.length)%tiles.length;
    var go = function(){
      Array.prototype.forEach.call(tiles,function(t,j){ t.classList.toggle('cur',j===i); });
      Array.prototype.forEach.call(wrap.querySelectorAll('.gcam-pick button'),function(b,j){ b.classList.toggle('on',j===i); });
      wrap.setAttribute('data-cur',i); var st = gCamMode(); st.i = i; gCamModeSet(st); gCamVis(wrap); gCamAudio(wrap);
    };
    if(!anim){ go(); return; }
    var br = wrap.querySelector('.gcam-brand'); wrap.classList.remove('swap'); void wrap.offsetWidth; wrap.classList.add('swap');
    setTimeout(go,480); setTimeout(function(){ wrap.classList.remove('swap'); },1000);
  }
  function gCamRot(wrap){
    clearInterval(gRotT); if(!wrap || !wrap.classList.contains('m-rot')) return;
    var pr = wrap.querySelector('.gcam-prog'); var restart = function(){ if(pr){ pr.classList.remove('run'); void pr.offsetWidth; pr.classList.add('run'); } };
    restart();
    gRotT = setInterval(function(){ if(!document.body.contains(wrap)){ clearInterval(gRotT); return; } if(document.hidden) return; gCamShow(wrap,(parseInt(wrap.getAttribute('data-cur'),10)||0)+1,true); restart(); },GROT);
  }
  function gCamSetMode(wrap,m){
    if(!wrap) return; ['grid','one','rot'].forEach(function(x){ wrap.classList.toggle('m-'+x,x===m); });
    Array.prototype.forEach.call(wrap.querySelectorAll('.gcam-seg button'),function(b){ var on = b.getAttribute('data-v')===m; b.classList.toggle('on',on); b.setAttribute('aria-checked',on); });
    var st = gCamMode(); st.m = m; gCamModeSet(st); gCamVis(wrap); gCamAudio(wrap); gCamRot(wrap);
  }
  function gCamStart(){
    clearInterval(gCamT);
    Array.prototype.forEach.call(document.querySelectorAll('#gymroot .gcam'),function(box){
      if(box._on) return; box._on = 1;
      var v = box.querySelector('video.gcam-v'), im = box.querySelector('img.gcam-i');
      if(v){
        var u = v.getAttribute('data-src'), hls = v.getAttribute('data-k')==='hls';
        v.addEventListener('error',function(){ gCamOff(box); });
        if(hls) v.addEventListener('loadedmetadata',function(){ if(v.duration===Infinity) gCamSetLive(box,true); });
        if(!hls || v.canPlayType('application/vnd.apple.mpegurl')){ v.src = u; try{ v.play().catch(function(){}); }catch(e){} return; }
        gHlsP = gHlsP || new Promise(function(res,rej){ if(window.Hls) return res(window.Hls); var sc = document.createElement('script'); sc.src = 'https://cdn.jsdelivr.net/npm/hls.js@1.5.17/dist/hls.min.js'; sc.onload = function(){ res(window.Hls); }; sc.onerror = rej; document.head.appendChild(sc); });
        gHlsP.then(function(H){ if(!H || !H.isSupported()) return gCamOff(box); var h = new H({lowLatencyMode:true,liveSyncDurationCount:2}); v._hls = h; h.loadSource(u); h.attachMedia(v); h.on(H.Events.LEVEL_LOADED,function(e,d){ gCamSetLive(box,!!(d && d.details && d.details.live)); }); h.on(H.Events.ERROR,function(e,d){ if(d && d.fatal) gCamOff(box); }); v.play().catch(function(){}); }).catch(function(){ gCamOff(box); });
      }
      if(im){
        var u2 = im.getAttribute('data-src'), still = /\.(jpe?g|png|webp)(\?|#|$)|snapshot/i.test(u2) && !/mjpe?g|stream/i.test(u2);
        im.onerror = function(){ gCamOff(box); gCamSetLive(box,false); }; im.onload = function(){ box.classList.remove('off'); var o = box.querySelector('.gcam-off'); if(o) o.hidden = true; };
        im.src = u2;
        if(still) box._still = function(){ im.src = u2+(u2.indexOf('?')<0?'?':'&')+'t='+Date.now(); };
      }
    });
    var stills = Array.prototype.filter.call(document.querySelectorAll('#gymroot .gcam'),function(b){ return b._still; });
    if(stills.length) gCamT = setInterval(function(){ if(document.hidden) return; stills.forEach(function(b){ if(document.body.contains(b) && b.offsetParent) b._still(); }); },2000);
    var wrap = document.querySelector('#gymroot .gcams');
    if(wrap && !wrap._on){ wrap._on = 1; setTimeout(function(){ gCamVis(wrap); gCamAudio(wrap); },600); gCamRot(wrap);
      Array.prototype.forEach.call(wrap.querySelectorAll('iframe'),function(fr){ fr.addEventListener('load',function(){ setTimeout(function(){ gCamAudio(wrap); },800); }); }); }
  }
  /* full screen: in "All" one camera, in "One"/"Rotate" the whole view (so rotating carries on) */
  function gCamMax(el){
    if(!el) return;
    el.classList.add('max'); document.body.classList.add('gcam-maxed');
    var fs = el.requestFullscreen || el.webkitRequestFullscreen;
    if(fs){ try{ var r = fs.call(el); if(r && r.catch) r.catch(function(){}); }catch(e){} }
    gCamAudio(el);
  }
  function gCamMin(){
    Array.prototype.forEach.call(document.querySelectorAll('.gcam.max,.gcams.max'),function(t){ t.classList.remove('max','zoom'); });
    document.body.classList.remove('gcam-maxed');
    var fe = document.fullscreenElement || document.webkitFullscreenElement;
    if(fe){ try{ (document.exitFullscreen || document.webkitExitFullscreen).call(document); }catch(e){} }
    gCamAudio(document.querySelector('#gymroot .gcams'));
  }
  function gCamFsOut(){ if(!(document.fullscreenElement || document.webkitFullscreenElement) && document.querySelector('.gcam.max,.gcams.max')){ Array.prototype.forEach.call(document.querySelectorAll('.gcam.max,.gcams.max'),function(t){ t.classList.remove('max','zoom'); }); document.body.classList.remove('gcam-maxed'); gCamAudio(document.querySelector('#gymroot .gcams')); } }
  document.addEventListener('fullscreenchange',gCamFsOut);
  document.addEventListener('webkitfullscreenchange',gCamFsOut);
  document.addEventListener('keydown',function(ev){ if(ev.key!=='Escape') return; if(document.querySelector('.gcam.max,.gcams.max')) gCamMin(); else if(document.querySelector('.g6-infopop')) gInfoPop(false); else if(document.querySelector('.glk-campop')) gCamPop(false); });
  function gCamClick(a,b){
    var wrap = b.closest('.gcams');
    if(a==='cam-max'){ if(!wrap) return true; if(wrap.classList.contains('max')){ gCamMin(); return true; } if(wrap.classList.contains('m-grid')){ wrap.classList.add('zoom'); gCamShow(wrap,parseInt(b.closest('.gcam').getAttribute('data-i'),10)||0); } gCamMax(wrap); return true; }
    if(a==='cam-min'){ gCamMin(); return true; }
    if(a==='cam-mode'){ gCamSetMode(wrap,b.getAttribute('data-v')); return true; }
    if(a==='cam-pick'){ var i = parseInt(b.getAttribute('data-v'),10)||0; if(wrap.classList.contains('m-grid')) gCamSetMode(wrap,'one'); gCamShow(wrap,i,wrap.classList.contains('m-rot')); gCamRot(wrap); return true; }
    if(a==='cam-snd'){ var on = !wrap.classList.contains('snd'); wrap.classList.toggle('snd',on); b.setAttribute('aria-pressed',on); b.setAttribute('aria-label','Sound '+(on?'off':'on')); var st = gCamMode(); st.snd = on; gCamModeSet(st); gCamAudio(wrap); return true; }
    return false;
  }
  /* the cameras keep playing when the page is drawn again (switching tabs, typing the PIN) */
  function gCamKeep(){ var b = document.querySelector('#gymroot .gcams'); return b && b.querySelector('.gcam') && b.querySelector('.gcam')._on ? b : null; }
  function gCamPut(old){ if(!old) return; var nb = document.querySelector('#gymroot .gcams'); if(nb && nb.getAttribute('data-cams')===old.getAttribute('data-cams')) nb.parentNode.replaceChild(old,nb); }

  /* --- rendering --- */
  function gRender(){
    var root = $('gymroot'), v = gS.view, keepCam = gCamKeep();
    gApplySet();
    if(v==='loading') root.innerHTML = '<div class="gcenter"><div class="gspin"></div></div>';
    else if(v==='setup') root.innerHTML = gSetupHtml();
    else if(v==='login'){ root.innerHTML = gLoginHtml(); gClockTick(); var pi = $('gl-pin'); if(pi && !gS.noFocus && !(window.matchMedia && matchMedia('(pointer:coarse)').matches)){ try{ pi.focus({preventScroll:true}); }catch(e){} } }
    else if(v==='opening') root.innerHTML = '<div class="glogin"'+gBg(G.gym.bg)+'><div class="gshade"></div><div class="gl-in"><div class="gcenter in"><div class="gspin big"></div><h2>Opening your dashboard…</h2><p>'+esc(G.gym.name)+'</p></div></div></div>';
    else if(v==='dash') root.innerHTML = gDashHtml();
    if(v==='dash' && typeof gBillAfter==='function') gBillAfter();
    document.body.classList.toggle('noscroll',v==='dash' && !!gS.ov);
    gCamPut(keepCam); gCamStart();
    gAfterRender();
    if(typeof stAfter==='function') stAfter();
  }
  function gPhotoPick(id,label,val,round){
    return '<div class="gph"><div class="gphv'+(round?' round':'')+'" id="gp-'+id+'">'+(val?'<img loading="lazy" decoding="async" src="'+val+'" alt="">':'<span>'+(id==='logo'?'Logo':'Photo')+'</span>')+'</div><label class="gbtn ghost sm" for="gf-'+id+'">'+label+'</label><input type="file" id="gf-'+id+'" data-gph="'+id+'" accept="image/*" hidden></div>';
  }
  function gSetupHtml(){
    var edit = gS.tmp.mode==='edit', g = edit ? G.gym : {};
    var h = '<div class="gsetup"><div class="gbanner"'+gBg(gS.tmp.bg)+' id="gp-bgbox"><div class="gshade"></div><div class="gbn"><small>KDN Gym manager</small><h2>'+(edit?'Gym profile':'Set up your gym')+'</h2><p>'+(edit?'Update your gym’s details.':'Add your gym’s details once. Your members, trainers and employees will be saved under this gym.')+'</p></div></div>';
    h += '<div class="gcard"><div class="gphrow">'+gPhotoPick('logo','Profile photo',gS.tmp.logo,true)+gPhotoPick('bg','Background photo',gS.tmp.bg,false)+'</div>';
    var cov = gS.tmp.cover || g.cover || 'photo', cams = gCams(g);
    h += '<div class="gcovpick"><span class="gl">Cover on the PIN page and dashboard</span><div class="gseg" role="radiogroup"><button type="button" role="radio" aria-checked="'+(cov==='photo')+'" class="'+(cov==='photo'?'on':'')+'" data-g="cov" data-v="photo">Background photo</button><button type="button" role="radio" aria-checked="'+(cov==='cam')+'" class="'+(cov==='cam'?'on':'')+'" data-g="cov" data-v="cam"><i class="gcam-dot"></i>Live CCTV camera</button></div>';
    h += '<div class="gcamf"'+(cov==='cam'?'':' hidden')+'><span class="gl">Camera live links <small>(up to 6; show them all, one, or rotating every 30 seconds; tap to see full screen)</small></span>';
    for(var ci=0;ci<GCAMMAX;ci++){ var cc = cams[ci]||{u:'',n:''}; h += '<div class="gcamrow"><span class="gcamno">'+(ci+1)+'</span><input class="gin gcam-n" id="gs-camn'+ci+'" maxlength="24" placeholder="'+['Entrance','Weights area','Cardio area','Reception','Locker room','Parking','Studio','Corridor','Office','Store room','Back exit','Terrace'][ci]+'" value="'+esc(cc.n||'')+'" autocomplete="off" aria-label="Camera '+(ci+1)+' name"><input class="gin gcam-u" id="gs-cam'+ci+'" type="url" inputmode="url" placeholder="'+(ci?'https://… (optional)':'https://… live link')+'" value="'+esc(cc.u||'')+'" autocomplete="off" spellcheck="false" aria-label="Camera '+(ci+1)+' link"></div>'; }
    h += '<p class="ghelp">Works with a link that starts with <b>https://</b>: a live stream ending in .m3u8, an MJPEG or snapshot link from your camera or DVR, a YouTube Live link, or the share link of your camera’s cloud viewer. A plain DVR address like <b>rtsp://</b> or <b>http://192.168…</b> cannot play in a browser. The link is saved only on this device. The camera is visible to anyone who can see this screen.</p><p class="gerr" id="gs-camerr" hidden></p></div></div>';
    h += '<label class="gl" for="gs-name">Gym name</label><input class="gin" id="gs-name" maxlength="50" placeholder="For example, Iron House Fitness" value="'+esc(g.name||'')+'" autocomplete="off">';
    h += '<label class="gl" for="gs-addr">Address</label><textarea class="gin" id="gs-addr" rows="3" maxlength="200" placeholder="Street, area, city">'+esc(g.address||'')+'</textarea>';
    h += '<label class="gl" for="gs-phone">Gym phone number</label><input class="gin" id="gs-phone" type="tel" inputmode="numeric" maxlength="18" placeholder="10-digit number" value="'+esc(g.phone||'')+'" autocomplete="off">';
    h += '<label class="gl" for="gs-phone2">Other phone number <small>(optional)</small></label><input class="gin" id="gs-phone2" type="tel" inputmode="numeric" maxlength="18" placeholder="Second number, if any" value="'+esc(g.phone2||'')+'" autocomplete="off">';
    h += '<label class="gl" for="gs-email">Email <small>(optional)</small></label><input class="gin" id="gs-email" type="email" inputmode="email" maxlength="60" placeholder="gym@example.com" value="'+esc(g.email||'')+'" autocomplete="off">';
    h += '<label class="gl" for="gs-agent">Agent code <small>(optional, from the KDN agent who helped you sign up)</small></label><input class="gin" id="gs-agent" maxlength="12" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="For example AG7K2QM" value="'+esc(g.agent||'')+'">';
    h += '<label class="gl" for="gs-tag">Tagline <small>(optional, shown under the name)</small></label><input class="gin" id="gs-tag" maxlength="32" placeholder="Unisex gym and fitness" value="'+esc(g.tag||'')+'" autocomplete="off">';
    h += '<label class="gl" for="gs-hours">Opening hours <small>(optional)</small></label><input class="gin" id="gs-hours" maxlength="80" placeholder="Mon to Sat 5 AM to 10 PM, Sun 6 AM to 12 PM" value="'+esc(g.hours||'')+'" autocomplete="off">';
    h += '<label class="gl" for="gs-about">About the gym <small>(optional, for visitors)</small></label><textarea class="gin" id="gs-about" rows="3" maxlength="300" placeholder="Facilities, trainers, parking, AC, steam room…">'+esc(g.about||'')+'</textarea>';
    h += '<label class="gl" for="gs-pin">'+(edit?'New 4-digit PIN (leave empty to keep your current PIN)':'Choose a 4-digit PIN')+'</label><input class="gin pin" id="gs-pin" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="4" placeholder="••••" autocomplete="new-password">';
    h += '<label class="gl" for="gs-pin2">Enter the PIN again</label><input class="gin pin" id="gs-pin2" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="4" placeholder="••••" autocomplete="new-password">';
    h += '<div class="gwarn"><b>Save your PIN somewhere safe.</b> Without the PIN you cannot open your gym’s data, and it cannot be recovered. Choose it carefully and write it down.</div>';
    h += '<label class="gchk"><input type="checkbox" id="gs-ok"><span>I have noted my PIN</span></label>';
    h += '<p class="gerr" id="gs-err" role="alert" hidden></p><div class="grow"><button type="button" class="gbtn gold wide" data-g="setup-save">'+(edit?'Save changes':'Save and continue')+'</button>'+(edit?'<button type="button" class="gbtn ghost" data-g="setup-cancel">Cancel</button>':'')+'</div></div></div>';
    return h;
  }
  /* ---- PIN page (v6): KDN · GYM MANAGER header, info button, CCTV and time cards, big gym photo over the cover photo band ---- */
  var G6I = {
    info:'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 11v6M12 7.5v.5',
    cam:'M3 7l12-3 2 6-12 3zM9 12l1 4H6v4M17 7l4-1v5l-4 1',
    chev:'M9 5l7 7-7 7',
    clock:'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 7v5l3 2',
    phone:'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z',
    pin:'M12 21s7-6.2 7-11a7 7 0 0 0-14 0c0 4.8 7 11 7 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
    lock:'M6 11h12v10H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3',
    eye:'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
    eyeoff:'M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6A17 17 0 0 0 2 12s3.5 7 10 7a9.6 9.6 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2',
    key:'M15 4a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM11.5 12.5L3 21M6 18l2 2M8 16l2 2',
    home:'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10',
    clockS:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
    web:'M3 12a9 9 0 1 0 18 0 9 9 0 0 0-18 0zM3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18',
    wa:'M4 20l1.3-4A8 8 0 1 1 8 18.7zM9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .8a4 4 0 0 1-2-2l.8-1-1-2z',
    tag:'M3 12V4h8l10 10-8 8zM7.5 8.5h.01'
  };
  function g6(i,c){ return '<svg viewBox="0 0 24 24" class="'+(c||'')+'" aria-hidden="true"><path d="'+G6I[i]+'"/></svg>'; }
  /* tablets and computers: the earlier side-by-side PIN page (details + PIN on the left, cover photo or cameras on the right) */
  function gLoginWide(){
    var g = G.gym, d = new Date();
    /* With a cover photo the photo gets its own area (whole photo, nothing on top of it) and the
       clock, gym details and PIN sit beside it on wide screens, below it on phones. */
    var h = gCamOn(g) ? '<div class="glogin lock v2 cam"'+gBg(g.bg)+'><div class="glk-photo">'+gCamHtml(g)+'</div><div class="glk glk-side">'
          : g.bg ? '<div class="glogin lock v2"'+gBg(g.bg)+'><div class="glk-photo"><img src="'+g.bg+'" alt="'+esc(g.name)+' cover photo" decoding="async"></div><div class="glk glk-side">'
                 : '<div class="glogin lock"><div class="gshade lk"></div><div class="glk">';
    var camN = gCams(g).length, camOn = gCamOn(g);
    if(g.bg || camN) h += '<button type="button" class="glk-camsw'+(camOn?' on':'')+(camN?'':' none')+'" data-g="camtoggle" role="switch" aria-checked="'+(camOn?'true':'false')+'" aria-label="CCTV on the PIN page"><i class="glk-camsw-ic" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M3 7h12v10H3zM15 10l6-3v10l-6-3"/></svg></i><span><b>CCTV</b><small>'+(camN ? (camOn?'On · live cameras':'Off · cover photo') : 'Add camera links first')+'</small></span><em class="glk-tg" aria-hidden="true"><i></i></em></button>';
    h += '<div class="glk-clock"><b id="glk-time">'+gClockTxt(d)+'</b><span id="glk-date">'+d.toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'})+'</span></div>';
    h += '<div class="glk-brand">'+(g.logo?'<img loading="lazy" decoding="async" class="gl-logo xl" src="'+g.logo+'" alt="">':'<span class="gl-logo xl ph">'+esc(g.name.charAt(0).toUpperCase())+'</span>')+'<h1>'+esc(g.name)+'</h1>';
    if(g.phone) h += '<p class="glk-ph"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/></svg>'+esc(g.phone)+'</p>';
    if(g.address) h += '<p class="glk-ad"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s7-6.2 7-11a7 7 0 0 0-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>'+esc(g.address)+'</p>';
    h += '</div>';
    if(gS.reset){
      h += '<div class="gcard dark glk-card"><h3>Forgot your PIN?</h3><p>A forgotten PIN cannot be recovered. You can erase this gym’s saved data on this device and set up again. This cannot be undone.</p><label class="gl" for="gr-in">Type DELETE to confirm</label><input class="gin" id="gr-in" autocomplete="off" autocapitalize="characters"><div class="grow"><button type="button" class="gbtn danger" data-g="reset-yes">Erase everything</button><button type="button" class="gbtn ghost" data-g="reset-no">Back</button></div></div>';
    } else {
      h += '<form class="glk-pin" id="gl-form" autocomplete="off" novalidate><label for="gl-pin" class="glk-l">Enter PIN to unlock</label><div class="glk-f'+(gS.err==='bad'?' shake':'')+'"><input id="gl-pin" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" placeholder="PIN" aria-label="4-digit PIN" value="'+esc(gS.pin)+'"><button type="submit" class="glk-go" aria-label="Unlock"><svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></div><p class="gerr" id="gl-err" role="alert"'+(gS.err?'':' hidden')+'>'+(gS.err==='bad' ? 'Wrong PIN. Please try again.' : esc(gS.err))+'</p></form>';
      h += '<div class="glk-links"><button type="button" class="glink" data-g="forgot">Forgot PIN?</button><button type="button" class="glink gexit2" data-g="s-exit">Exit to KDN home</button></div>';
    }
    return h+'</div></div>';
  }
  function gWide(){ return !!(window.matchMedia && matchMedia('(min-width:700px)').matches); }
  var gWideWas = null;
  window.addEventListener('resize',function(){ var w = gWide(); if(gWideWas!==null && w!==gWideWas && gS && gS.view==='login'){ gS.noFocus = 1; gRender(); gS.noFocus = 0; } gWideWas = w; });
  function gLoginHtml(){
    gWideWas = gWide();
    if(gWideWas) return gLoginWide();
    var g = G.gym, d = new Date(), cams = gCams(g).length;
    var dTxt = d.toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'});
    var h = '<div class="glogin lock v6'+(g.bg?'':' nobg')+'"'+gBg(g.bg)+'><div class="glk6 g7">';
    h += '<header class="g6-top g7-top"><span class="g6-ib g6-sp" aria-hidden="true"></span>';
    h += '<div class="g6-brand"><img class="g6-kdn" src="assets/kdn-logo-900.webp" srcset="assets/kdn-logo-900.webp 900w, assets/kdn-logo-hd.webp 1781w" sizes="200px" alt="KDN" width="900" height="316" decoding="async"><span class="g6-sub"><i></i>GYM MANAGER<i></i></span></div><span class="g6-ib g6-sp" aria-hidden="true"></span></header>';

    h += '<div class="g6-hero"><div class="g6-band" aria-hidden="true"></div><div class="g6-ring">'+(g.logo?'<img src="'+g.logo+'" alt="'+esc(g.name)+'" decoding="async">':'<span>'+esc(g.name.charAt(0).toUpperCase())+'</span>')+'</div></div>';
    h += '<h1 class="g6-name g7-name"><span>'+esc(g.name)+'</span></h1><div class="g7-mid'+(cams?'':' one')+'">'+(cams?'<button type="button" class="g7-cctv" data-g="cctv" aria-haspopup="dialog" aria-label="Open CCTV cameras"><i class="g7-live" aria-hidden="true"></i><span>LIVE</span>'+g6('cam','g7-ci')+'<b>CCTV</b>'+g6('chev','g7-chev')+'</button>':'')+'<div class="g7-clock"><b id="glk-time">'+gClockTxt(d)+'</b><small id="glk-date" data-s="1">'+dTxt+'</small></div></div>';
    var g7i = function(d){ return '<i class="g7-ic" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="'+d+'"/></svg></i>'; };
    if(g.phone || g.email || g.address) h += '<div class="g7-contact g7c2">'+((g.phone||g.email)?'<div class="g7-l1">'+(g.phone?'<a class="g7-it" href="tel:'+esc(String(g.phone).replace(/[^\d+]/g,''))+'">'+g7i(G6I.phone)+'<span>'+esc(g.phone)+'</span></a>':'')+(g.phone&&g.email?'<i class="g7-sep" aria-hidden="true"></i>':'')+(g.email?'<a class="g7-it" href="mailto:'+esc(g.email)+'">'+g7i('M3 6h18v12H3zM3 7l9 6 9-6')+'<span>'+esc(g.email)+'</span></a>':'')+'</div>':'')+(g.address?'<div class="g7-l2">'+g7i(G6I.pin)+'<span>'+esc(g.address)+'</span></div>':'')+'</div>';
    if(gS.reset){
      h += '<div class="gcard dark glk-card"><h3>Forgot your PIN?</h3><p>A forgotten PIN cannot be recovered. You can erase this gym’s saved data on this device and set up again. This cannot be undone.</p><label class="gl" for="gr-in">Type DELETE to confirm</label><input class="gin" id="gr-in" autocomplete="off" autocapitalize="characters"><div class="grow"><button type="button" class="gbtn danger" data-g="reset-yes">Erase everything</button><button type="button" class="gbtn ghost" data-g="reset-no">Back</button></div></div>';
    } else {
      h += '<form class="glk-pin g6-form" id="gl-form" autocomplete="off" novalidate><label for="gl-pin" class="glk-l sr">Enter PIN to unlock</label><div class="glk-f g6-f'+(gS.err==='bad'?' shake':'')+'">'+g6('lock','g6-lk')+'<input id="gl-pin" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" placeholder="Enter PIN" aria-label="4-digit PIN" value="'+esc(gS.pin)+'"><button type="button" class="g6-eye" data-g="pin-eye" aria-label="Show PIN" aria-pressed="false">'+g6('eye','e-on')+g6('eyeoff','e-off')+'</button><button type="submit" class="glk-go" aria-label="Unlock"><svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></div><p class="gerr" id="gl-err" role="alert"'+(gS.err?'':' hidden')+'>'+(gS.err==='bad' ? 'Wrong PIN. Please try again.' : esc(gS.err))+'</p></form>';
      h += '<div class="g6-links"><button type="button" class="glink" data-g="forgot">'+g6('key')+'<span>Forgot PIN?</span></button><i class="g6-div" aria-hidden="true"></i><button type="button" class="glink gexit2" data-g="s-exit">'+g6('home')+'<span>Exit to KDN home</span></button></div>';
    }
    h += '</div><svg class="g6-wave" viewBox="0 0 400 90" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="g6w" x1="0" x2="1"><stop offset="0" stop-color="#E9C05A" stop-opacity=".9"/><stop offset=".45" stop-color="#E9C05A" stop-opacity=".08"/><stop offset=".55" stop-color="#E9C05A" stop-opacity=".08"/><stop offset="1" stop-color="#E9C05A" stop-opacity=".9"/></linearGradient></defs><path d="M0 30 C110 75 290 75 400 30 V90 H0Z" fill="rgba(0,0,0,.55)"/><path d="M0 30 C110 75 290 75 400 30" fill="none" stroke="url(#g6w)" stroke-width="1.6"/><path d="M0 44 C120 84 280 84 400 44" fill="none" stroke="url(#g6w)" stroke-width=".8" opacity=".6"/></svg>';
    return h+'</div>';
  }
  /* public gym info pop-up (only what a visitor may see: no members, money or staff) */
  function gInfoPop(on){
    var old = document.querySelector('.g6-infopop');
    if(!on){ if(old){ old.classList.add('out'); setTimeout(function(){ if(old.parentNode) old.parentNode.removeChild(old); },260); } return; }
    if(old) return;
    var ae = document.activeElement; if(ae && ae.blur) ae.blur();
    var g = G.gym, ph = String(g.phone||'').replace(/\D/g,''), wa = ph.length===10 ? '91'+ph : ph;
    var plans = (G.plans||[]).filter(function(x){ return x && x.price>0; });
    var row = function(ic,label,val,act){ return '<div class="g6-row">'+g6(ic)+'<div><small>'+label+'</small><b>'+val+'</b>'+(act||'')+'</div></div>'; };
    var h = '<div class="gcp-bg" data-g="ginfo-x"></div><div class="g6-ip"><button type="button" class="gcp-x" data-g="ginfo-x" aria-label="Close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
    h += '<div class="g6-ip-cov"'+(g.bg?gBg(g.bg):'')+'></div><div class="g6-ip-head"><div class="g6-ring sm">'+(g.logo?'<img src="'+g.logo+'" alt="">':'<span>'+esc(g.name.charAt(0).toUpperCase())+'</span>')+'</div><h2>'+esc(g.name)+'</h2><span class="g6-pill">'+esc(g.tag||'Gym & Fitness')+'</span></div><div class="g6-ip-body">';
    if(g.about) h += '<p class="g6-about">'+esc(g.about)+'</p>';
    if(g.address) h += row('pin','Address',esc(g.address),'<a class="g6-act" href="https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(g.name+', '+g.address)+'" target="_blank" rel="noopener">Get directions</a>');
    if(ph) h += row('phone','Phone',esc(g.phone),'<span class="g6-acts"><a class="g6-act" href="tel:+'+(ph.length===10?'91'+ph:ph)+'">Call</a><a class="g6-act" href="https://wa.me/'+wa+'" target="_blank" rel="noopener">WhatsApp</a></span>');
    if(g.hours) h += row('clockS','Opening hours',esc(g.hours));
    if(g.site) h += row('web','Website','kdnfitness.com/'+esc(g.site),'<a class="g6-act" href="https://kdnfitness.com/'+encodeURIComponent(g.site)+'" target="_blank" rel="noopener">Open website</a>');
    if(plans.length) h += '<div class="g6-plans"><small>Membership plans</small>'+plans.map(function(x){ return '<div class="g6-plan"><span>'+esc(x.name)+'</span><b>₹'+Number(x.price).toLocaleString('en-IN')+'</b></div>'; }).join('')+'</div>';
    if(!g.about && !g.hours && !plans.length) h += '<p class="g6-note">More details coming soon. Ask at the front desk.</p>';
    h += '</div></div>';
    var d = document.createElement('div'); d.className = 'g6-infopop glk-campop'; d.setAttribute('role','dialog'); d.setAttribute('aria-modal','true'); d.setAttribute('aria-label','About '+g.name);
    d.innerHTML = h; (document.getElementById('gymroot')||document.body).appendChild(d);
    var x = d.querySelector('.gcp-x'); if(x) try{ x.focus({preventScroll:true}); }catch(e){}
  }
  function gClockTxt(d){ return d.toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit',hour12:true}).replace(/\s?(am|pm)/i,function(m){ return ' '+m.trim().toUpperCase(); }); }
  var gClkT = 0;
  function gClockTick(){
    clearInterval(gClkT); if(!$('glk-time')) return;
    gClkT = setInterval(function(){ var e = $('glk-time'); if(!e){ clearInterval(gClkT); return; } var d = new Date(); e.textContent = gClockTxt(d); var f = $('glk-date'); if(f) f.textContent = f.getAttribute('data-s') ? d.toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'}) : d.toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'}); },15000);
  }
  function gStat(n,l,cls){ return '<div class="gst '+(cls||'')+'"><b>'+n+'</b><span>'+l+'</span></div>'; }
  function gRemCount(){ return gReminders().length + gRemExtra().length; }
  var GNAV = [['home','Home','M4 11l8-7 8 7v9H4zM10 20v-5h4v5'],['members','Members','M5 20c0-3 3-5 7-5s7 2 7 5M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8'],['trainers','Staff','M3 9v6M6 6v12M18 6v12M21 9v6M6 12h12'],['money','Money','M4 6h16v12H4zM4 10h16M8 15h3'],['profile','Profile','M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 3.6-6 8-6s8 2 8 6']];
  function gNavOn(t){ var k = gS.tab; if(t==='trainers') return k==='trainers'||k==='employees'; if(t==='money') return k==='money'||k==='bills'; if(t==='profile') return k==='profile' || k==='notif'; return k===t; }
  function gDashHtml(){
    var g = G.gym, n = gRemCount();
    var h = '<div class="gdash'+(g.bg?' gdbg':'')+'">'+(g.bg?'<button type="button" class="gside gside-l" data-g="drawer" aria-label="Open menu"><svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h10"/></svg><span>Menu</span></button><button type="button" class="gside gside-r" data-g="lock" aria-label="Lock"><svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg><span>Lock</span></button>':'')+'<div class="gtop'+(g.bg?' hasbg v2':'')+'"'+gBg(g.bg)+'>'+(g.bg?'<div class="gcov"><img src="'+g.bg+'" alt="'+esc(g.name)+' cover photo" decoding="async"></div>'+(typeof kmPanelHtml==='function'?kmPanelHtml():''):'<div class="gshade"></div>')+'<div class="ghfx" aria-hidden="true"><i class="a1"></i><i class="a2"></i><i class="a3"></i><b class="sw"></b><span class="dust"></span><em class="tw"></em><em class="tw"></em><em class="tw"></em><em class="tw"></em><em class="tw"></em><em class="tw"></em></div><div class="gtin"><button type="button" class="giconb gmenu" data-g="drawer" aria-label="Open menu" aria-expanded="false"><svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h10"/></svg></button><div class="gbrand">'+(g.logo?'<img loading="lazy" decoding="async" class="gl-logo sm" src="'+g.logo+'" alt="">':'<span class="gl-logo sm ph">'+esc(g.name.charAt(0).toUpperCase())+'</span>')+'<div><small class="gkick">KDN Gym Manager</small><h1>'+esc(g.name)+'</h1>'+(g.tag?'<p class="gtag">'+esc(g.tag)+'</p>':'')+(g.address?'<p class="gadr">'+esc(g.address)+'</p>':'')+(g.phone?'<p class="gph">'+esc(g.phone)+'</p>':'')+'</div></div>'+gHdInfo(g)+'<span class="gkh"><img src="assets/img/ff436bebdcd8.jpg" alt="KDN" width="91" height="40"><small>Gym Manager</small></span><div class="gtb"><button type="button" class="giconb" data-g="lock" aria-label="Lock"><svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg></button></div></div></div>';
    if(!GDB.db) h += '<p class="gwarn">Saving is not available in this browser, so data will be lost when you close the page.</p>';
    h += '<div class="gbody" id="gbody">'+gTabHtml()+'</div></div>';
    h += '<nav class="gnav" aria-label="Gym sections"><i class="gnav-ind" aria-hidden="true"></i>'+GNAV.map(function(t){ return '<button type="button" class="'+(gNavOn(t[0])?'on':'')+'" data-g="tab" data-t="'+t[0]+'"><svg viewBox="0 0 24 24"><path d="'+t[2]+'"/></svg><span>'+t[1]+'</span>'+(t[0]==='more' && n ? '<em>'+n+'</em>' : '')+(t[0]==='profile' && typeof gNotifNew==='function' && gNotifNew() ? '<em class="gnbd">'+(gNotifNew()>99?'99+':gNotifNew())+'</em>' : '')+'</button>'; }).join('')+'</nav>';
    h += gDrawerHtml();
    if(gS.ov) h += gOvHtml();
    return h;
  }
  /* Side menu: every section in one place, opened from the menu button */
  /* phone header corners: phone + email on the left, address on the right */
  function gHdInfo(g){
    var ic = function(d){ return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>'; };
    var L = (g.phone?'<span>'+ic('M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2')+esc(g.phone)+'</span>':'')+(g.email?'<span>'+ic('M3 6h18v12H3zM3 7l9 6 9-6')+esc(g.email)+'</span>':'');
    var R = g.address ? '<span>'+ic('M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5')+esc(g.address)+'</span>' : '';
    return (L?'<div class="ghi l">'+L+'</div>':'')+(R?'<div class="ghi r">'+R+'</div>':'');
  }
  function gDrawerHtml(){
    var g = G.gym, n = gRemCount(), on = function(t){ return gS.tab===t ? ' on' : ''; };
    var it = function(t,l,d,badge){ return '<button type="button" class="gdw-i'+on(t)+'" data-g="tab" data-t="'+t+'"><svg viewBox="0 0 24 24"><path d="'+d+'"/></svg><span>'+l+'</span>'+(badge?'<em>'+badge+'</em>':'')+'</button>'; };
    var more = {}; (typeof zMoreItems==='function' ? zMoreItems() : []).forEach(function(x){ more[x[0]] = x; });
    var mi = function(t){ var x = more[t]; return x ? it(t,x[1],x[3]) : ''; };
    var h = '<div class="gdw" id="gdw" aria-hidden="true"><div class="gdw-bg" data-g="drawer"></div><aside class="gdw-p" role="dialog" aria-label="Menu">';
    h += '<div class="gdw-h">'+(g.logo?'<img class="gl-logo sm" src="'+g.logo+'" alt="">':'<span class="gl-logo sm ph">'+esc(g.name.charAt(0).toUpperCase())+'</span>')+'<div><b>'+esc(g.name)+'</b><small>Gym manager</small></div><button type="button" class="giconb sm" data-g="drawer" aria-label="Close menu"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>';
    h += '<div class="gdw-s gdw-main"><h5 class="gdw-bar"><i aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M3 11l9-7 9 7v9H3z"/></svg></i><span>Main</span></h5>'+it('home','Home',GNAV[0][2])+'<button type="button" class="gdw-i gdw-ai" data-g="drawer" data-gfm="ai"><svg viewBox="0 0 24 24"><path d="M12 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/></svg><span>'+esc(g.name)+' AI assistant</span></button>'+it('members','Members',GNAV[1][2])+it('trainers','Trainers and staff',GNAV[2][2])+it('money','Money and bills',GNAV[3][2])+it('rem','Reminders','M12 4a6 6 0 0 0-6 6v4l-2 3h16l-2-3v-4a6 6 0 0 0-6-6zM10 20a2 2 0 0 0 4 0',n||'')+mi('yq')+it('join',g.code?'Gym code and join requests':'Get your gym code','M4 7h16v10H4zM8 11h2M12 11h4',(g.code&&G.joinN)||'')+'</div>';
    h += '<div class="gdw-s gdw-desk"><h5 class="gdw-bar"><i aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 20V9l8-5 8 5v11M9 20v-6h6v6"/></svg></i><span>Front desk</span></h5>'+it('att','Attendance','M5 12l5 5 9-10')+mi('cctv')+mi('kiosk')+mi('pass')+mi('cls')+mi('pt')+mi('store')+mi('lock')+'</div>';
    h += '<div class="gdw-s gdw-grow"><h5 class="gdw-bar"><i aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 18l6-6 4 4 6-8M14 8h6v6"/></svg></i><span>Grow</span></h5>'+it('leads','Enquiries','M4 6h16v10H8l-4 4z')+it('ren','Renewals','M4 12a8 8 0 0 1 14-5l2-2v6h-6l2-2a5 5 0 1 0 1 5')+mi('yfees')+mi('yref')+mi('yrev')+mi('ypost')+mi('site')+mi('gads')+mi('rep')+mi('bc')+mi('eng')+it('plans','Plans and offers','M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8')+it('studio','Social studio','M4 6h11a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4zM17 10l4-2v8l-4-2')+'</div>';
    h += '<div class="gdw-s gdw-train"><h5 class="gdw-bar"><i aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M6 8v8M18 8v8M3 10v4M21 10v4M6 12h12"/></svg></i><span>Training</span></h5>'+it('tlex','Exercises','M6 8v8M18 8v8M3 10v4M21 10v4M6 12h12')+it('tldi','Diets','M7 3v8a3 3 0 0 0 6 0V3M10 3v18M17 3c-1.7 0-3 2-3 5s1.3 4 3 4v9')+it('tlyo','Yoga','M12 5a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM4 10l8 2 8-2M12 12v4l-4 6M12 16l4 6')+it('tlma','MMA and martial arts','M7 11V6a2 2 0 0 1 4 0v4M11 9V5a2 2 0 0 1 4 0v6M15 10a2 2 0 0 1 4 0v4a7 7 0 0 1-7 7h-1a6 6 0 0 1-6-6v-3a2 2 0 0 1 3-1.7')+'<button type="button" class="gdw-i" data-g="drawer" data-mxopen="1"><svg viewBox="0 0 24 24"><path d="M12 4a2 2 0 1 0 0 .1M8 8h8l-1 6h-6zM9 14l-1 7M15 14l1 7M8 8L5 12M16 8l3 4"/></svg><span>Muscle Explorer</span></button><button type="button" class="gdw-i gdw-pf" data-g="drawer" data-pfstart=""><svg viewBox="0 0 24 24"><path d="M12 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM8 22l1-9-3-4h12l-3 4 1 9M10 13h4"/></svg><span>Pain finder</span><em>New</em></button></div>';
    h += '<div class="gdw-s gdw-setup"><h5 class="gdw-bar"><i aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/></svg></i><span>Setup</span></h5>'+it('admin','Admin: gym code and website','M6 11h12v10H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3')+''+mi('ybr')+mi('satt')+it('equip','Equipment','M6 8v8M18 8v8M3 10v4M21 10v4M6 12h12')+it('backup','Backup and export','M12 4v11M7 11l5 5 5-5M5 20h14')+it('settings','Settings','M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z')+'<button type="button" class="gdw-i" data-g="edit-gym"><svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg><span>Gym profile</span></button><button type="button" class="gdw-i glogout" data-g="logout"><svg viewBox="0 0 24 24"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3"/></svg><span>Log out</span></button></div>';
    return h+'</aside></div>';
  }
  function gDrawer(open){
    var d = $('gdw'); if(!d) return; if(open===undefined) open = !d.classList.contains('open');
    d.classList.toggle('open',open); d.setAttribute('aria-hidden',open?'false':'true');
    var mb = document.querySelector('.gmenu'); if(mb) mb.setAttribute('aria-expanded',open?'true':'false');
    document.body.classList.toggle('noscroll',open || !!gS.ov);
  }
  function gTabHtml(){
    var t = gS.tab;
    if(t!=='money' && t!=='bills') gS.monOk = false;
    var ag = typeof admGate==='function' ? admGate(t) : ''; if(ag) return ag;
    if(t==='admin' && typeof admHubHtml==='function') return admHubHtml();
    if(t==='members'||t==='trainers'||t==='employees') return gPeopleHtml(t);
    var fn = {home:gHomeHtml,money:gMoneyHtml,bills:gMoneyHtml,more:gMoreHtml,rem:gRemHtml,settings:gSetHtml,att:gAttHtml,ren:gRenHtml,plans:gPlansHtml,equip:gEquipHtml,leads:gLeadsHtml,backup:gBackupHtml,studio:stStudioHtml}[t];
    var out = (fn||zTab(t)||gHomeHtml)();
    if((t==='money'||t==='bills') && typeof monBar==='function' && G.gym && G.gym.admH) out = monBar()+out;
    return out;
  }
  function gPeopleHtml(k){
    var K = GKIND[k], h = '';
    if(k!=='members') h += '<div class="gseg two" role="tablist">'+['trainers','employees'].map(function(x){ return '<button type="button" role="tab" aria-selected="'+(k===x)+'" class="'+(k===x?'on':'')+'" data-g="tab" data-t="'+x+'">'+GKIND[x].many+'</button>'; }).join('')+'</div>';
    h += '<div class="gbar"><label class="gsearch"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6"/><path d="M20 20l-4-4"/></svg><input id="g-q" type="search" placeholder="Search '+K.many.toLowerCase()+'…" value="'+esc(gS.q)+'" autocomplete="off" aria-label="Search '+K.many.toLowerCase()+'"></label><button type="button" class="gbtn gold" data-g="add" data-k="'+k+'">+ Add '+K.one+'</button></div>';
    if(k==='members'){
      h += '<div class="gchips" role="group" aria-label="Filter members">'+[['all','All'],['due','Fee due'],['exp','Expired'],['bal','Balance due'],['frozen','Frozen']].map(function(f){ return '<button type="button" class="'+(gS.mf===f[0]?'on':'')+'" aria-pressed="'+(gS.mf===f[0])+'" data-g="x-mf" data-v="'+f[0]+'">'+f[1]+'</button>'; }).join('')+'</div>';
    }
    h += '<div id="g-list">'+gListHtml(k)+'</div>';
    return h;
  }
  function gListHtml(k){
    var q = gS.q.trim().toLowerCase(), all = gList(k).slice();
    if(k==='members') all.sort(function(a,b){return a.no-b.no});
    if(k==='members' && gS.mf==='bal') all = all.filter(function(e){ return e.bal>0; }); else if(k==='members' && gS.mf!=='all') all = all.filter(function(e){ var d = gOk(e.next) ? gDue(e.next).dd : 99; return gS.mf==='frozen' ? !!e.freeze : (!e.freeze && (gS.mf==='exp' ? d<0 : d<=GREM)); });
    var list = all.filter(function(e){ return !q || (e.name+' '+e.mobile+' '+(e.no||'')+' '+(e.role||'')).toLowerCase().indexOf(q)>=0; });
    var shown = list.slice(0,gS.n), h = '';
    if(!all.length) return '<div class="gempty"><b>No '+GKIND[k].many.toLowerCase()+' yet</b><span>Tap “Add '+GKIND[k].one+'” to create the first one.</span></div>';
    if(!list.length) return '<div class="gempty"><b>No match</b><span>Try another name or number.</span></div>';
    h += '<div class="gsheet"><div class="gsh">'+(k==='members'?'<span>No.</span>':'')+'<span class="gn">'+GKIND[k].one.charAt(0).toUpperCase()+GKIND[k].one.slice(1)+'</span><span class="gr">'+(k==='members'?'Next fee':'Salary due')+'</span></div>';
    h += shown.map(function(e){
      var due = gPayable(k,e) && gOk(e.next) ? gDue(e.next) : null;
      var sub = k==='members' ? gPlanName(e.plan)+' · '+gMoney(e.fee) : (e.role||GKIND[k].one)+(e.mobile?' · '+e.mobile:'');
      return '<button type="button" class="grow2" data-g="open" data-k="'+k+'" data-id="'+e.id+'">'+(k==='members'?'<span class="gno">'+e.no+'</span>':'')+gAvatar(e,'sm')+'<span class="gn"><b>'+esc(e.name)+'</b><small>'+esc(sub)+'</small></span><span class="gr">'+(due ? '<b>'+gFmt(e.next)+'</b><i class="gchip '+due.cls+'">'+due.txt+'</i>' : (k==='members' ? (e.freeze ? '<i class="gchip soon">Frozen</i>' : '<i class="gchip none">No fee date</i>') : '<i class="gchip none">No salary</i>'))+'</span></button>';
    }).join('')+'</div>';
    if(list.length>shown.length) h += '<button type="button" class="gbtn ghost wide" data-g="more">Show more ('+(list.length-shown.length)+' left)</button>';
    return h;
  }
  function gTel(m){ return String(m||'').replace(/\D/g,''); }
  function gWa(m,txt){ var n = gTel(m); if(n.length===10) n = '91'+n; return 'https://wa.me/'+n+'?text='+encodeURIComponent(txt); }
  function gRemHtml(){
    var rem = gReminders(), h = gSub('Reminders')+'<div class="ghead2"><p>Fees, salaries, service and follow-ups due in the next '+GREM+' days, or already overdue.</p></div>';
    var ex = gRemExtra();
    if(!rem.length && !ex.length) return h+'<div class="gempty"><b>Nothing due</b><span>You will see a member’s fee here '+GREM+' days before the date it is due.</span></div>';
    h += rem.map(function(x){
      var e = x.e, isM = x.k==='members', what = isM ? 'Fee' : 'Salary';
      var msg = 'Hello '+e.name+', your '+G.gym.name+' membership fee of '+gMoney(x.amt)+' is due on '+gFmt(e.next)+'. Please pay at the earliest.'+(isM?yPayTxt(x.amt,e):'')+' Thank you.';
      return '<div class="grem '+x.d.cls+'"><div class="grh">'+gAvatar(e,'sm')+'<div class="gn"><b>'+esc(e.name)+'</b><small>'+(isM?'Member no. '+e.no+' · '+gPlanName(e.plan):esc(e.role||GKIND[x.k].one)+' · '+GKIND[x.k].one)+'</small></div><div class="gr"><b>'+gMoney(x.amt)+'</b><i class="gchip '+x.d.cls+'">'+x.d.txt+'</i></div></div><p class="gdt">'+what+' date: <b>'+gFmt(e.next)+'</b></p><div class="gra">'+(e.mobile?'<a class="gbtn ghost sm" href="tel:'+gTel(e.mobile)+'">Call</a>':'')+(isM && e.mobile?'<a class="gbtn ghost sm" href="'+gWa(e.mobile,msg)+'" target="_blank" rel="noopener">WhatsApp</a>':'')+'<button type="button" class="gbtn gold sm" data-g="paid" data-k="'+x.k+'" data-id="'+e.id+'">Mark '+(isM?'fee received':'salary paid')+'</button></div></div>';
    }).join('');
    return h+gRemExtraHtml(ex);
  }

  /* --- detail and form overlays --- */
  function gOvHtml(){
    var o = gS.ov;
    return '<div class="gov" role="dialog" aria-modal="true">'+(o.type==='form' ? gFormHtml(o.k,o.id) : o.type==='bill' ? gBillHtml() : o.type==='inv' ? gInvHtml(o.id) : o.type==='x' ? gXOvHtml(o) : gDetailHtml(o.k,o.id))+'</div>';
  }
  function gRow(l,v){ return '<div class="gdr"><span>'+l+'</span><b>'+v+'</b></div>'; }
  function gDetailHtml(k,id){
    var e = gFind(k,id), K = GKIND[k]; if(!e) return '';
    var due = gPayable(k,e) && gOk(e.next) ? gDue(e.next) : null, isM = k==='members';
    var h = '<div class="govh"><button type="button" class="giconb" data-g="close" aria-label="Back"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><span>'+(isM?'Member no. '+e.no:K.one.charAt(0).toUpperCase()+K.one.slice(1))+'</span><span></span></div>';
    h += '<div class="govb"><div class="gprof">'+gAvatar(e,'xl')+'<h2>'+esc(e.name)+'</h2>'+(e.role?'<p>'+esc(e.role)+'</p>':'')+'</div>';
    h += '<div class="gcard dark">'+gRow('Mobile',e.mobile?'<a href="tel:'+gTel(e.mobile)+'">'+esc(e.mobile)+'</a>':'—')+gRow('Address',esc(e.address||'—'))+gRow('Joining date',gFmt(e.join))+gRow('Time with the gym','<span class="gdays">'+gSince(e.join)+'</span>');
    if(isM) h += gRow('Membership plan',esc(gPlanName(e.plan)))+gRow('Fee',gMoney(e.fee))+gDetailRows(e);
    if(!isM) h += gRow('Pay type',e.pay==='sal'?'Monthly salary':'Not on salary')+(e.pay==='sal'?gRow('Salary',gMoney(e.salary)):'');
    h += '</div>';
    if(due){
      var paid = e.paid||[], tot = 0; paid.forEach(function(p){tot += p.amt});
      h += '<div class="gcard dark gnext '+due.cls+'"><small>'+(isM?'Next fee':'Next salary')+'</small><h3>'+gFmt(e.next)+'</h3><i class="gchip '+due.cls+'">'+due.txt+'</i><p>'+(isM?'Fee':'Salary')+' amount: <b>'+gMoney(isM?e.fee:e.salary)+'</b></p><button type="button" class="gbtn gold wide" data-g="paid" data-k="'+k+'" data-id="'+e.id+'">'+(isM?'Mark fee received':'Mark salary paid')+'</button></div>';
      h += '<div class="gcard dark"><h4>'+(isM?'Fees received':'Salary paid')+'</h4><p class="gsum">'+gMoney(tot)+' in '+paid.length+' payment'+(paid.length===1?'':'s')+'</p>'+(paid.length?paid.slice().reverse().slice(0,12).map(function(p){return '<div class="gdr"><span>'+gFmt(p.d)+'</span><b>'+gMoney(p.amt)+'</b></div>'}).join(''):'<p class="ghint">No payments recorded yet.</p>')+'</div>';
    }
    h += gDetailExtra(k,e);
    h += '<div class="grow"><button type="button" class="gbtn ghost wide" data-g="edit" data-k="'+k+'" data-id="'+e.id+'">Edit details</button>'+(gS.del ? '<button type="button" class="gbtn danger wide" data-g="del-yes" data-k="'+k+'" data-id="'+e.id+'">Tap again to delete</button>' : '<button type="button" class="gbtn ghost wide" data-g="del" data-k="'+k+'" data-id="'+e.id+'">Delete '+K.one+'</button>')+'</div></div>';
    return h;
  }
  function gFormHtml(k,id){
    var K = GKIND[k], e = id ? gFind(k,id) : null, isM = k==='members', tmp = gS.tmp;
    var d = e || {name:'',mobile:'',address:'',join:gK(gToday()),plan:'m1',fee:'',next:'',role:'',pay:'sal',salary:'',photo:''};
    if(!id){ d.next = gAddM(d.join,1); if(gS.prefill){ d.name = gS.prefill.name||''; d.mobile = gS.prefill.mobile||''; if(gS.prefill.addr) d.address = gS.prefill.addr; } if(isM){ var pl0 = gPlanById(d.plan); if(pl0 && pl0.price) d.fee = pl0.price; } }
    var h = '<div class="govh"><button type="button" class="giconb" data-g="close" aria-label="Back"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><span>'+(id?'Edit ':'Add ')+K.one+'</span><span></span></div><div class="govb"><div class="gcard dark">';
    h += '<div class="gphrow">'+gPhotoPick('p','Photo',tmp.photo,true)+'</div>';
    h += '<label class="gl" for="gf-name">Full name</label><input class="gin" id="gf-name" maxlength="40" value="'+esc(d.name)+'" autocomplete="off">';
    h += '<label class="gl" for="gf-mob">Mobile number</label><input class="gin" id="gf-mob" type="tel" inputmode="numeric" maxlength="18" value="'+esc(d.mobile)+'" placeholder="10-digit number" autocomplete="off">';
    h += '<label class="gl" for="gf-addr">Address</label><textarea class="gin" id="gf-addr" rows="2" maxlength="200">'+esc(d.address)+'</textarea>';
    h += '<label class="gl" for="gf-join">Joining date</label><input class="gin" id="gf-join" type="date" value="'+esc(d.join)+'">';
    if(isM){
      h += '<label class="gl" for="gf-plan">Membership plan</label><select class="gin" id="gf-plan">'+gPlansList().map(function(p){return '<option value="'+p.id+'"'+(d.plan===p.id?' selected':'')+'>'+esc(p.name)+(p.price?' · '+gMoney(p.price):'')+'</option>'}).join('')+'</select>';
      h += gFormExtra(d);
      h += '<label class="gl" for="gf-fee">Fee for this plan (₹)</label><input class="gin" id="gf-fee" type="number" inputmode="numeric" min="1" value="'+(d.fee||'')+'" placeholder="For example, 1500">';
      h += '<label class="gl" for="gf-next">Next fee date</label><input class="gin" id="gf-next" type="date" value="'+esc(d.next)+'">';
      h += zFormExtra(d);
    } else {
      h += '<label class="gl" for="gf-role">'+(k==='trainers'?'Specialty (for example, Strength, Yoga)':'Job role (for example, Receptionist)')+'</label><input class="gin" id="gf-role" maxlength="40" value="'+esc(d.role||'')+'">';
      h += '<label class="gl" for="gf-pay">Pay type</label><select class="gin" id="gf-pay"><option value="sal"'+(d.pay==='sal'?' selected':'')+'>Monthly salary</option><option value="none"'+(d.pay==='none'?' selected':'')+'>Not on salary</option></select>';
      h += '<div id="gf-salbox"'+(d.pay==='none'?' hidden':'')+'><label class="gl" for="gf-sal">Monthly salary (₹)</label><input class="gin" id="gf-sal" type="number" inputmode="numeric" min="1" value="'+(d.salary||'')+'"><label class="gl" for="gf-next">Next salary date</label><input class="gin" id="gf-next" type="date" value="'+esc(d.next)+'"></div>';
    }
    h += '<p class="gerr" id="gf-err" role="alert" hidden></p><button type="button" class="gbtn gold wide" data-g="save" data-k="'+k+'" data-id="'+(id||'')+'">Save '+K.one+'</button></div></div>';
    return h;
  }

  /* --- actions --- */
  function gNextNo(){
    var used = {}; G.members.forEach(function(m){ used[m.no] = 1; });
    for(var i=1;i<=gMax();i++) if(!used[i]) return i;
    return 0;
  }
  function gSaveForm(k,id){
    var isM = k==='members', err = '', e = id ? gFind(k,id) : null;
    var name = $('gf-name').value.trim(), mob = $('gf-mob').value.replace(/[\s-]/g,'').replace(/^\+?91(?=\d{10}$)/,''), addr = $('gf-addr').value.trim(), join = $('gf-join').value;
    if(!name) err = 'Enter the name.';
    else if(!/^\d{10}$/.test(mob)) err = 'Enter a 10-digit mobile number.';
    else if(!gOk(join)) err = 'Choose the joining date.';
    var o = {name:name,mobile:mob,address:addr,join:join,photo:gS.tmp.photo||''};
    if(!err){
      if(isM){
        var fee = parseFloat($('gf-fee').value), next = $('gf-next').value;
        if(!(fee>0)) err = 'Enter the fee amount.'; else if(!gOk(next)) err = 'Choose the next fee date.';
        o.plan = $('gf-plan').value; o.fee = Math.round(fee); o.next = next; o.trainer = $('gf-trainer') ? $('gf-trainer').value : ''; o.offer = $('gf-offer') ? $('gf-offer').value : ''; o.batch = $('gf-batch') ? $('gf-batch').value.trim().slice(0,40) : (o.batch||''); zFormRead(o);
      } else {
        o.role = $('gf-role').value.trim(); o.pay = $('gf-pay').value;
        if(o.pay==='sal'){
          var sal = parseFloat($('gf-sal').value), nx = $('gf-next').value;
          if(!(sal>0)) err = 'Enter the monthly salary.'; else if(!gOk(nx)) err = 'Choose the next salary date.';
          o.salary = Math.round(sal); o.next = nx;
        } else { o.salary = 0; o.next = ''; }
      }
    }
    if(err){ var el = $('gf-err'); el.textContent = err; el.hidden = false; return; }
    if(e){ Object.keys(o).forEach(function(key){ e[key] = o[key]; }); }
    else {
      if(isM){ var no = gNextNo(); if(!no){ var el2 = $('gf-err'); el2.textContent = gLimitTxt(); el2.hidden = false; return; } o.no = no; }
      o.id = gId(); o.paid = []; gList(k).push(o);
      if(isM && gS.leadId){ var ld = (G.leads||[]).filter(function(x){return x.id===gS.leadId})[0]; if(ld){ ld.status = 'joined'; ld.mid = o.id; } }
      var jrid = 0; if(isM && gS.prefill && gS.prefill.ptok){ o.ptok = gS.prefill.ptok; jrid = gS.prefill.rid||0; } if(isM && gS.prefill){ if(gS.prefill.wa) o.wa = gS.prefill.wa; if(gS.prefill.addr && !o.address) o.address = gS.prefill.addr; if(gS.prefill.intake) o.intake = String(gS.prefill.intake).slice(0,1200); if(gS.prefill.prof) o.iprof = gS.prefill.prof; }
      gS.leadId = ''; gS.prefill = null;
    }
    gSave(); gS.tmp = {}; gS.ov = {type:'detail',k:k,id:e?e.id:o.id}; gS.del = false; gRender();
    if(isM && typeof jApproved==='function'){ var jm = e||o; if(jm.ptok && (!e || jm.linked)) jApproved(jm, e ? 0 : jrid); }
    toast(e ? 'Saved.' : name+' added.');
  }
  function gMarkPaid(k,id){
    var e = gFind(k,id); if(!e) return;
    var amt = k==='members' ? e.fee : e.salary, dur = k==='members' ? gDur(e.plan) : 1;
    if(!e.paid) e.paid = [];
    e.paid.push({d:gK(gToday()),amt:amt,f:e.next});
    e.next = gAddM(e.next,dur);
    gSave(); gRender();
    toast((k==='members'?'Fee':'Salary')+' recorded. Next date: '+gFmt(e.next)+'.');
  }
  function gTryPin(){
    if(Date.now()<gLock.until){ gS.err = 'Too many tries. Wait '+Math.ceil((gLock.until-Date.now())/1000)+' seconds.'; gS.pin = ''; gRender(); return; }
    var pin = gS.pin, g = G.gym;
    gHash(pin,g.salt,g.hash.length<20,function(h){
      if(gS.view!=='login') return;
      if(h===g.hash){
        gLock.n = 0; gS.err = ''; gS.view = 'opening'; gRender();
        clearTimeout(gTO); gTO = setTimeout(function(){ if(gS.view==='opening' && curScreen==='s-gym'){ gS.view = 'dash'; gS.tab = 'home'; gRender(); window.scrollTo(0,0); } },2000);
      } else {
        gLock.n++; gS.pin = ''; gS.err = 'bad'; if(typeof snd==='function') snd('err');
        if(gLock.n>=5){ gLock.until = Date.now()+30000; gLock.n = 0; gS.err = 'Too many wrong tries. Wait 30 seconds.'; }
        gRender();
      }
    });
  }
  function gPinInput(v){
    if(gS.view!=='login' || gS.reset) return;
    if(Date.now()<gLock.until){ gS.err = 'Too many tries. Wait '+Math.ceil((gLock.until-Date.now())/1000)+' seconds.'; gS.pin = ''; gRender(); return; }
    v = String(v||'').replace(/\D/g,'').slice(0,4);
    var grew = v.length>gS.pin.length; gS.pin = v;
    if(gS.err){ gS.err = ''; var er = $('gl-err'); if(er){ er.hidden = true; } var ff = document.querySelector('.glk-f'); if(ff) ff.classList.remove('shake'); }
    if(grew && typeof snd==='function') snd('key');
    if(v.length===4){ var pi = $('gl-pin'); if(pi) pi.blur(); setTimeout(gTryPin,120); }
  }
  document.addEventListener('keydown',function(ev){
    if(ev.key==='Escape' && curScreen==='s-gym' && gS.view==='dash'){ var dw = $('gdw'); if(dw && dw.classList.contains('open')){ gDrawer(false); return; } }
    if(curScreen!=='s-gym' || gS.view!=='login' || gS.reset) return;
    var pi = $('gl-pin'); if(pi && document.activeElement!==pi && /^\d$/.test(ev.key) && !/^(INPUT|TEXTAREA)$/.test((document.activeElement||{}).tagName||'')){ pi.focus(); }
  });
  $('gymroot').addEventListener('input',function(ev){ if(ev.target.id==='gl-pin'){ var v = ev.target.value.replace(/\D/g,'').slice(0,4); if(v!==ev.target.value) ev.target.value = v; gPinInput(v); } });
  $('gymroot').addEventListener('submit',function(ev){
    if(ev.target.id!=='gl-form') return; ev.preventDefault();
    if(gS.pin.length===4) gTryPin(); else { gS.err = 'Enter all 4 digits.'; gS.noFocus = false; gRender(); }
  });

  /* Agent code: links this gym to the KDN agent who signed it up (shows on kdnfitness.com/agent) */
  function gSetupSave(){
    var el = $('gs-agent'), code = el ? el.value.toUpperCase().replace(/[^A-Z0-9]/g,'') : '';
    var edit = gS.tmp.mode==='edit', prev = edit && G.gym ? (G.gym.agent||'') : '';
    var done = function(){
      var er = $('gs-err'); if(er && !er.hidden) return;
      var tries = 0;
      (function fin(){
        if(!(G && G.gym && G.gym.name)){ if(++tries < 40) setTimeout(fin,150); return; }
        G.gym.agent = code; if(!G.gym.aid) G.gym.aid = gAid(); gSave();
        if(code) gAgentSync(true);
      })();
    };
    if(!code || code===prev){ gSetupSave0(); done(); return; }
    var er = $('gs-err'), btn = document.querySelector('[data-g="setup-save"]');
    if(btn) btn.disabled = true;
    fetch('/api/public/agent',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({a:'check',code:code})})
      .then(function(r){ return r.json(); })
      .then(function(r){
        if(btn) btn.disabled = false;
        if(!r.ok){ er.textContent = r.error || 'This agent code was not found.'; er.hidden = false; return; }
        gSetupSave0(); done();
      })
      .catch(function(){ if(btn) btn.disabled = false; er.textContent = 'Could not check the agent code. Check your internet and try again, or leave it empty.'; er.hidden = false; });
  }
  function gAid(){ var a = 'abcdefghijklmnopqrstuvwxyz0123456789', s = ''; for(var i=0;i<24;i++) s += a[Math.floor(Math.random()*a.length)]; return s; }
  function gAgentSync(force){
    if(!(G && G.gym && G.gym.agent)) return;
    var day = new Date().toISOString().slice(0,10);
    try{ if(!force && localStorage.getItem('kdn.gym.agsync')===day) return; }catch(e){}
    if(!G.gym.aid){ G.gym.aid = gAid(); gSave(); }
    var lic = null, ac = null;
    try{ lic = JSON.parse(localStorage.getItem('kdn.lic.v1')||'null'); }catch(e){}
    try{ ac = JSON.parse(localStorage.getItem('kdn.acct.v1')||'null'); }catch(e){}
    var g = G.gym;
    fetch('/api/public/agent',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({a:'link',code:g.agent,dev:g.aid,kdn:(ac&&ac.kdn)||(lic&&lic.acct)||'',
      gym:{name:g.name,address:g.address,phone:g.phone,phone2:g.phone2||'',email:g.email||''},plan:lic&&lic.plan||'',until:lic&&lic.end||0})})
      .then(function(r){ return r.json(); })
      .then(function(r){ if(r.ok){ try{ localStorage.setItem('kdn.gym.agsync',day); }catch(e){} if(force && typeof toast==='function') toast('Linked to your agent'+(r.name?' '+r.name:'')+'.'); } })
      .catch(function(){});
  }
  setTimeout(function(){ try{ gAgentSync(false); }catch(e){} }, 4000);

  function gSetupSave0(){
    var edit = gS.tmp.mode==='edit', name = $('gs-name').value.trim(), addr = $('gs-addr').value.trim(), phone = $('gs-phone').value.replace(/[\s-]/g,'').replace(/^\+?91(?=\d{10}$)/,''), p1 = $('gs-pin').value, p2 = $('gs-pin2').value, err = '';
    if(!name) err = 'Enter your gym’s name.';
    else if(!addr) err = 'Enter your gym’s address.';
    else if(!/^\d{10}$/.test(phone)) err = 'Enter your gym’s 10-digit phone number.';
    else if((!edit || p1 || p2) && !/^\d{4}$/.test(p1)) err = 'The PIN must be exactly 4 digits.';
    else if((!edit || p1 || p2) && p1!==p2) err = 'The two PINs do not match.';
    else if((!edit || p1) && !$('gs-ok').checked) err = 'Please tick the box to confirm that you have noted your PIN.';
    var covV = gS.tmp.cover || (edit ? G.gym.cover : '') || 'photo', camsV = [];
    for(var cj=0;cj<GCAMMAX;cj++){ var cu = $('gs-cam'+cj), cn = $('gs-camn'+cj); if(cu && cu.value.trim()) camsV.push({u:cu.value.trim(),n:cn?cn.value.trim():''}); }
    if(!err && covV==='cam'){
      if(!camsV.length) err = 'Paste at least one camera live link, or choose Background photo.';
      camsV.some(function(c,ix){
        var w = 'Camera '+(ix+1)+': ';
        if(/^(rtsp|rtmp|rtp):/i.test(c.u)) err = w+'an rtsp:// link cannot play in a browser. Use the https:// live or share link from your camera app or DVR.';
        else if(/^http:\/\//i.test(c.u)) err = w+'the link must start with https://. Browsers block http:// cameras on a secure site.';
        else if(!/^https:\/\/[^\s]+$/i.test(c.u)) err = w+'enter a full link that starts with https://';
        return !!err;
      });
    }
    var camV = camsV.length ? camsV[0].u : '';
    if(err){ var el = $('gs-err'); el.textContent = err; el.hidden = false; return; }
    if(edit){
      G.gym.name = name; G.gym.address = addr; G.gym.phone = phone; G.gym.logo = gS.tmp.logo||''; G.gym.bg = gS.tmp.bg||''; G.gym.cover = covV; G.gym.cam = camV; G.gym.cams = camsV; G.gym.tag = gsV('gs-tag'); G.gym.email = gsV('gs-email'); G.gym.phone2 = gsV('gs-phone2'); G.gym.hours = gsV('gs-hours'); G.gym.about = gsV('gs-about'); try{ localStorage.removeItem('kdn.gym.camon'); }catch(e){}
      if(p1){ gHash(p1,G.gym.salt,false,function(h){ G.gym.hash = h; gSave(); gS.view = 'dash'; gRender(); toast('Saved. Your PIN was changed.'); }); return; }
      gSave(); gS.view = 'dash'; gRender(); toast('Saved.'); return;
    }
    var salt = Math.random().toString(36).slice(2)+Date.now().toString(36);
    gHash(p1,salt,false,function(h){
      try{ localStorage.removeItem('kdn.gym.camon'); }catch(e){}
      G = {invoices:[],billSeq:0,gym:{name:name,phone:phone,address:addr,logo:gS.tmp.logo||'',bg:gS.tmp.bg||'',cover:covV,cam:camV,cams:camsV,tag:gsV('gs-tag'),email:gsV('gs-email'),phone2:gsV('gs-phone2'),hours:gsV('gs-hours'),about:gsV('gs-about'),salt:salt,hash:h,created:Date.now()},members:[],trainers:[],employees:[]};
      gMig(); gSave(); gFlush(); gS.view = 'login'; gS.pin = ''; gS.err = ''; gS.tmp = {}; gRender(); window.scrollTo(0,0); toast('Gym saved. Enter your PIN to log in.');
    });
  }

  $('gymroot').addEventListener('click',function(ev){
    var b = ev.target.closest('[data-g]'); if(!b || b.tagName==='A') return;
    var a = b.getAttribute('data-g'), k = b.getAttribute('data-k'), id = b.getAttribute('data-id');
    if(a==='setup-save'){ gSetupSave(); return; }
    if(a==='setup-cancel'){ gS.view = 'dash'; gS.tmp = {}; gRender(); return; }
    if(a==='forgot'){ gS.reset = true; gRender(); return; }
    if(a==='reset-no'){ gS.reset = false; gRender(); return; }
    if(a==='reset-yes'){
      if($('gr-in').value.trim().toUpperCase()!=='DELETE'){ toast('Type DELETE to confirm.'); return; }
      gWipe(); gS.view = 'setup'; gS.tmp = {logo:'',bg:'',mode:'new'}; gS.reset = false; gRender(); toast('Gym data erased.'); return;
    }
    if(a==='ginfo'){ gInfoPop(true); return; }
    if(a==='ginfo-x'){ gInfoPop(false); return; }
    if(a==='pin-eye'){ var pi = $('gl-pin'); if(pi){ var shw = pi.type==='password'; pi.type = shw ? 'text' : 'password'; b.setAttribute('aria-pressed',shw); b.setAttribute('aria-label',shw?'Hide PIN':'Show PIN'); b.classList.toggle('on',shw); } return; }
    if(a==='cctv'){ gCamPop(true); return; }
    if(a==='camtoggle'){ if(!gCams(G.gym).length){ if(typeof toast==='function') toast('Add your CCTV camera links in Gym profile first.'); return; } gCamSwitch(!gCamOn(G.gym)); return; }
    if(a==='cctv-x'){ gCamPop(false); return; }
    if(a.indexOf('cam-')===0 && gCamClick(a,b)) return;
    if(a==='cov'){ var cv = b.getAttribute('data-v'); gS.tmp.cover = cv; Array.prototype.forEach.call(b.parentNode.children,function(x){ var on = x===b; x.classList.toggle('on',on); x.setAttribute('aria-checked',on); }); var cf = document.querySelector('.gcamf'); if(cf){ cf.hidden = cv!=='cam'; if(cv==='cam'){ var ci = $('gs-cam0'); if(ci) ci.focus(); } } return; }
    if(gS.view!=='dash') return;
    if(a.indexOf('b-')===0 && gBillAct(a,b)) return;
    if(a==='drawer'){ gDrawer(); return; }
    if(a==='lock'){ gLockNow(); return; }
    if(a==='logout'){ var dw0 = $('gdw'); if(dw0 && dw0.classList.contains('open')) gDrawer(false); gLockNow(); if(typeof kLogout==='function') kLogout('gym'); toast('Logged out. Enter your coupon code to log in again. Your gym data is safe on this device.'); return; }
    if(a==='x-upgrade'){ show('s-pay'); var up = $('act-up'); if(up && !up.hidden) up.click(); return; }
    if(a==='edit-gym'){ gS.view = 'setup'; gS.tmp = {logo:G.gym.logo||'',bg:G.gym.bg||'',mode:'edit'}; gRender(); window.scrollTo(0,0); return; }
    if(a==='tab'){ var dw = $('gdw'), fromDw = dw && dw.classList.contains('open'); gS.tab = b.getAttribute('data-t'); gS.q = ''; gS.n = 50; gS.ov = null; var go = function(){ gRender(); window.scrollTo(0,0); }; if(fromDw){ gDrawer(false); setTimeout(go,180); } else go(); return; }
    if(a==='more'){ gS.n += 50; var l = $('g-list'); if(l) l.innerHTML = gListHtml(gS.tab); return; }
    if(a==='add'){
      if(k==='members' && G.members.length>=gMax()){ gLimitHit(); return; }
      gS.tmp = {photo:''}; gS.ov = {type:'form',k:k,id:''}; gRender(); var ov = document.querySelector('.gov'); if(ov) ov.scrollTop = 0; return;
    }
    if(a==='open'){ gS.ov = {type:'detail',k:k,id:id}; gS.del = false; gRender(); return; }
    if(a==='close'){ var ovEl = document.querySelector('#gymroot .gov'), shut = function(){ gS.wa = null; gS.leadId = ''; gS.prefill = null; gS.ov = null; gS.tmp = {}; gS.del = false; gRender(); };
      if(ovEl && !(typeof REDUCED!=='undefined' && REDUCED) && !ovEl.classList.contains('out')){ ovEl.classList.add('out'); setTimeout(shut,170); } else shut(); return; }
    if(a==='edit'){ var e = gFind(k,id); gS.tmp = {photo:e.photo||''}; gS.ov = {type:'form',k:k,id:id}; gRender(); return; }
    if(a==='save'){ gSaveForm(k,id); return; }
    if(a==='paid'){ gMarkPaid(k,id); return; }
    if(a==='del'){ gS.del = true; gRender(); return; }
    if(a==='del-yes'){
      var arr = gList(k), i = arr.map(function(x){return x.id}).indexOf(id);
      if(i>=0){ gArch(k,arr[i]); arr.splice(i,1); }
      gSave(); gS.ov = null; gS.del = false; gRender(); toast('Deleted.'); return;
    }
  });
  $('gymroot').addEventListener('input',function(ev){
    if(ev.target.id==='g-q'){ gS.q = ev.target.value; gS.n = 50; var l = $('g-list'); if(l) l.innerHTML = gListHtml(gS.tab); }
  });
  $('gymroot').addEventListener('change',function(ev){
    var t = ev.target;
    if(t.getAttribute && t.getAttribute('data-gph')){
      var which = t.getAttribute('data-gph'), f = t.files && t.files[0]; if(!f) return;
      if(f.size>25*1024*1024){ toast('That photo is too large. Choose one under 25 MB.'); return; }
      gImg(f,which==='bg'?1000:which==='logo'?320:260,which==='bg'?0.7:0.75,function(u){
        if(!u){ toast('That file could not be read as a photo.'); return; }
        var box = $('gp-'+which);
        if(which==='bg'){ gS.tmp.bg = u; var bb = $('gp-bgbox'); if(bb) bb.style.setProperty('--bg',"url('"+u+"')"); }
        else if(which==='logo') gS.tmp.logo = u; else gS.tmp.photo = u;
        if(box) box.innerHTML = '<img loading="lazy" decoding="async" src="'+u+'" alt="">';
      });
      return;
    }
    if(t.id==='gf-pay'){ $('gf-salbox').hidden = (t.value==='none'); return; }
    if(t.id==='gf-plan' || t.id==='gf-join'){
      var nx = $('gf-next');
      if(nx && !gS.nextTouched && gOk($('gf-join').value) && !(gS.ov && gS.ov.id)) nx.value = gAddM($('gf-join').value,gDur($('gf-plan')?$('gf-plan').value:'m1'));
      return;
    }
    if(t.id==='gf-next') gS.nextTouched = true;
  });

  /* ---------- Gym bills: invoice maker + real PDF download ----------
     The invoice is drawn once on a canvas. The same picture is shown on screen and placed inside an A4 PDF,
     so what you see is exactly what you download. */
  var BONES = ['','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen'];
  var BTENS = ['','','Twenty','Thirty','Forty','Fifty','Sixty','Seventy','Eighty','Ninety'];
  function bW99(n){ return n<20 ? BONES[n] : BTENS[Math.floor(n/10)]+(n%10?' '+BONES[n%10]:''); }
  function bW999(n){ var h = Math.floor(n/100), r = n%100; return (h?BONES[h]+' Hundred'+(r?' ':''):'')+(r?bW99(r):''); }
  function bWords(n){
    n = Math.round(n); if(n<=0) return 'Zero';
    var parts = [], cr = Math.floor(n/10000000); n %= 10000000;
    var lk = Math.floor(n/100000); n %= 100000;
    var th = Math.floor(n/1000); n %= 1000;
    if(cr) parts.push(bW999(cr)+' Crore'); if(lk) parts.push(bW99(lk)+' Lakh'); if(th) parts.push(bW99(th)+' Thousand'); if(n) parts.push(bW999(n));
    return parts.join(' ');
  }
  var BKIND = {members:'Member',trainers:'Trainer',employees:'Employee'};
  var bImgs = {}, bBusy = {};
  function bNo(n){ return 'INV-'+('0000'+n).slice(-4); }
  function bSnap(k,e){ return {name:e.name,mobile:e.mobile||'',address:e.address||'',tag:k==='members'?'Member no. '+e.no:(e.role?e.role+' · ':'')+BKIND[k]}; }

  /* --- canvas drawing --- */
  function bWrap(ctx,text,maxW,maxLines){
    var words = String(text).split(/\s+/), lines = [], cur = '';
    words.forEach(function(w){
      var t = cur ? cur+' '+w : w;
      if(ctx.measureText(t).width<=maxW){ cur = t; return; }
      if(cur) lines.push(cur);
      while(ctx.measureText(w).width>maxW && w.length>1){ var i = w.length-1; while(i>1 && ctx.measureText(w.slice(0,i)).width>maxW) i--; lines.push(w.slice(0,i)); w = w.slice(i); }
      cur = w;
    });
    if(cur) lines.push(cur);
    if(maxLines && lines.length>maxLines){ lines = lines.slice(0,maxLines); var l = lines[maxLines-1]; while(l.length>1 && ctx.measureText(l+'…').width>maxW) l = l.slice(0,-1); lines[maxLines-1] = l+'…'; }
    return lines;
  }
  function bDraw(inv,cb){
    var W = 794, H = 1123, S = 2, cv = document.createElement('canvas'); cv.width = W*S; cv.height = H*S;
    var ctx = cv.getContext('2d'); ctx.scale(S,S);
    var F = '"DM Sans","Segoe UI",Roboto,Helvetica,Arial,sans-serif', D = '"Bricolage Grotesque","DM Sans","Segoe UI",Roboto,Helvetica,Arial,sans-serif';
    var GOLD = '#E9C05A', DARK = '#14110A', INK = '#1B1710', MUTE = '#6B6247', LINE = '#E8E0C8';
    function txt(t,x,y,font,color,align){ ctx.font = font; ctx.fillStyle = color; ctx.textAlign = align||'left'; ctx.textBaseline = 'alphabetic'; ctx.fillText(t,x,y); }
    function rr(x,y,w,h,r){ ctx.beginPath(); ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r); ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath(); }
    var logo = null;
    function go(){
      ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0,0,W,H);
      /* header */
      var hg = ctx.createLinearGradient(0,0,W,190); hg.addColorStop(0,'#1E1810'); hg.addColorStop(1,'#0B0A07');
      ctx.fillStyle = hg; ctx.fillRect(0,0,W,184);
      var sg = ctx.createLinearGradient(0,0,W,0); sg.addColorStop(0,'#B98A1E'); sg.addColorStop(.5,'#F3D77F'); sg.addColorStop(1,'#B98A1E');
      ctx.fillStyle = sg; ctx.fillRect(0,184,W,6);
      ctx.save(); ctx.beginPath(); ctx.arc(88,92,44,0,Math.PI*2); ctx.closePath(); ctx.fillStyle = '#2A2110'; ctx.fill(); ctx.clip();
      if(logo){ var k = Math.max(88/logo.width,88/logo.height); ctx.drawImage(logo,88-logo.width*k/2,92-logo.height*k/2,logo.width*k,logo.height*k); }
      else txt((inv.g.name||'G').charAt(0).toUpperCase(),88,108,'800 44px '+D,GOLD,'center');
      ctx.restore(); ctx.beginPath(); ctx.arc(88,92,44,0,Math.PI*2); ctx.strokeStyle = GOLD; ctx.lineWidth = 3; ctx.stroke();
      ctx.font = '800 26px '+D; var nl = bWrap(ctx,inv.g.name,360,2), y = nl.length>1 ? 62 : 78;
      nl.forEach(function(l,i){ txt(l,150,y+i*30,'800 26px '+D,'#FFFFFF'); }); y += nl.length*30-6;
      ctx.font = '400 12.5px '+F; bWrap(ctx,inv.g.address||'',360,2).forEach(function(l,i){ txt(l,150,y+i*17,'400 12.5px '+F,'#D9CBA0'); y += 0; });
      var al = bWrap(ctx,inv.g.address||'',360,2).length; y += al*17;
      if(inv.g.phone) txt('Phone: '+inv.g.phone,150,y+2,'600 12.5px '+F,GOLD);
      txt('INVOICE',W-48,86,'800 38px '+D,GOLD,'right');
      txt(inv.no,W-48,114,'600 15px '+F,'#FFFFFF','right');
      txt(gFmt(inv.date),W-48,136,'400 13px '+F,'#D9CBA0','right');
      /* billed to */
      txt('BILLED TO',48,236,'700 11px '+F,'#9A7A24');
      ctx.fillStyle = GOLD; ctx.fillRect(48,244,28,2);
      txt(inv.c.name,48,274,'800 22px '+D,INK);
      var by = 296; txt(inv.c.tag,48,by,'600 13px '+F,MUTE); by += 20;
      if(inv.c.mobile){ txt('Mobile: '+inv.c.mobile,48,by,'400 13px '+F,INK); by += 19; }
      ctx.font = '400 13px '+F; bWrap(ctx,inv.c.address||'',330,3).forEach(function(l){ if(inv.c.address){ txt(l,48,by,'400 13px '+F,INK); by += 18; } });
      /* details box */
      rr(446,222,300,128,14); ctx.fillStyle = '#FBF7EA'; ctx.fill(); ctx.strokeStyle = LINE; ctx.lineWidth = 1; ctx.stroke();
      var rows = [['Invoice no.',inv.no],['Invoice date',gFmt(inv.date)],['Bill type',BKIND[inv.k]],['Status',inv.status==='paid'?'Paid':'Unpaid']];
      rows.forEach(function(r,i){ var yy = 252+i*26; txt(r[0],466,yy,'400 13px '+F,MUTE); txt(r[1],726,yy,'700 13.5px '+F,r[0]==='Status'?(inv.status==='paid'?'#1F7A55':'#B3261E'):INK,'right'); });
      /* table */
      var ty = 400; ctx.fillStyle = DARK; rr(48,ty,698,38,8); ctx.fill();
      txt('DESCRIPTION',66,ty+24,'700 11.5px '+F,GOLD); txt('AMOUNT',728,ty+24,'700 11.5px '+F,GOLD,'right');
      ctx.font = '600 15px '+F; var dl = bWrap(ctx,inv.desc,520,3), rh = Math.max(58,dl.length*22+28);
      dl.forEach(function(l,i){ txt(l,66,ty+38+30+i*22-8,'600 15px '+F,INK); });
      txt(gMoney(inv.amt),728,ty+38+30-8,'800 16px '+F,INK,'right');
      ctx.fillStyle = LINE; ctx.fillRect(48,ty+38+rh,698,1);
      var yy = ty+38+rh+34;
      txt('Subtotal',500,yy,'400 14px '+F,MUTE); txt(gMoney(inv.amt),728,yy,'600 14px '+F,INK,'right'); yy += 16;
      var tg = ctx.createLinearGradient(470,0,746,0); tg.addColorStop(0,'#F3D77F'); tg.addColorStop(1,'#C99A2B');
      rr(470,yy,276,56,12); ctx.fillStyle = tg; ctx.fill();
      txt('TOTAL',490,yy+34,'800 13px '+F,'#3A2D10'); txt(gMoney(inv.amt),728,yy+37,'800 26px '+D,'#14110A','right');
      /* amount in words */
      txt('AMOUNT IN WORDS',48,yy+8,'700 11px '+F,'#9A7A24');
      ctx.font = 'italic 600 14px '+F; bWrap(ctx,'Rupees '+bWords(inv.amt)+' only',380,3).forEach(function(l,i){ txt(l,48,yy+30+i*20,'italic 600 14px '+F,INK); });
      /* stamp */
      var sy = yy+130; ctx.save(); ctx.translate(150,sy+30); ctx.rotate(-0.2);
      var sc = inv.status==='paid' ? '#1F7A55' : '#B3261E'; ctx.strokeStyle = sc; ctx.lineWidth = 4; rr(-70,-28,140,56,10); ctx.stroke();
      ctx.lineWidth = 1.5; rr(-65,-23,130,46,7); ctx.stroke();
      txt(inv.status==='paid'?'PAID':'UNPAID',0,11,'800 30px '+D,sc,'center'); ctx.restore();
      /* signature + footer */
      ctx.fillStyle = INK; ctx.fillRect(540,960,206,1);
      txt('Authorised signatory',643,980,'400 12px '+F,MUTE,'center');
      txt('For '+inv.g.name,643,950,'700 13px '+F,INK,'center');
      ctx.fillStyle = LINE; ctx.fillRect(48,1016,698,1);
      txt('Thank you for being a part of '+inv.g.name+'.',W/2,1044,'600 13.5px '+F,INK,'center');
      txt('This is a computer-generated invoice.',W/2,1064,'400 11.5px '+F,MUTE,'center');
      ctx.fillStyle = DARK; ctx.fillRect(0,H-20,W,20); ctx.fillStyle = sg; ctx.fillRect(0,H-20,W,3);
      cb(cv.toDataURL('image/jpeg',0.92));
    }
    function start(){
      if(G && G.gym && G.gym.logo){ var im = new Image(); im.onload = function(){ logo = im; go(); }; im.onerror = function(){ go(); }; im.src = G.gym.logo; }
      else go();
    }
    try{ if(document.fonts && document.fonts.ready){ var done = false, fin = function(){ if(!done){ done = true; start(); } }; setTimeout(fin,900); Promise.all([document.fonts.load('800 26px "Bricolage Grotesque"'),document.fonts.load('400 13px "DM Sans"'),document.fonts.load('700 13px "DM Sans"')]).then(fin,fin); } else start(); }catch(e){ start(); }
  }
  function bPaint(inv,cb){
    if(bImgs[inv.id]){ cb(bImgs[inv.id]); return; }
    if(bBusy[inv.id]){ bBusy[inv.id].push(cb); return; }
    bBusy[inv.id] = [cb];
    bDraw(inv,function(u){ bImgs[inv.id] = u; var q = bBusy[inv.id]; delete bBusy[inv.id]; q.forEach(function(f){ f(u); }); });
  }

  /* --- PDF (one A4 page holding the invoice picture) --- */
  function bPdf(dataUrl){
    var b64 = dataUrl.split(',')[1], bin = atob(b64), jpg = new Uint8Array(bin.length), i;
    for(i=0;i<bin.length;i++) jpg[i] = bin.charCodeAt(i);
    var W = 1588, H = 2246, chunks = [], offs = [], len = 0;
    function put(x){ if(typeof x==='string'){ var u = new Uint8Array(x.length); for(var j=0;j<x.length;j++) u[j] = x.charCodeAt(j)&255; x = u; } chunks.push(x); len += x.length; }
    function obj(n,body){ offs[n] = len; put(n+' 0 obj\n'+body+'\nendobj\n'); }
    put('%PDF-1.4\n');
    obj(1,'<< /Type /Catalog /Pages 2 0 R >>');
    obj(2,'<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
    obj(3,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im0 5 0 R >> >> /Contents 4 0 R >>');
    var cs = 'q 595.28 0 0 841.89 0 0 cm /Im0 Do Q';
    obj(4,'<< /Length '+cs.length+' >>\nstream\n'+cs+'\nendstream');
    offs[5] = len; put('5 0 obj\n<< /Type /XObject /Subtype /Image /Width '+W+' /Height '+H+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpg.length+' >>\nstream\n'); put(jpg); put('\nendstream\nendobj\n');
    obj(6,'<< /Title (Invoice) /Producer (KDN Fitness Tracker) >>');
    var xr = len; put('xref\n0 7\n0000000000 65535 f \n');
    for(i=1;i<=6;i++) put(('0000000000'+offs[i]).slice(-10)+' 00000 n \n');
    put('trailer\n<< /Size 7 /Root 1 0 R /Info 6 0 R >>\nstartxref\n'+xr+'\n%%EOF');
    return new Blob(chunks,{type:'application/pdf'});
  }
  function bDownload(inv,done){
    toast('Preparing the PDF…');
    bPaint(inv,function(u){
      var blob = bPdf(u), fn = 'Invoice-'+inv.no+'-'+inv.c.name.replace(/[^A-Za-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,30)+'.pdf';
      function fallback(){
        try{
          var url = URL.createObjectURL(blob), a = document.createElement('a'); a.href = url; a.download = fn; document.body.appendChild(a); a.click();
          setTimeout(function(){ a.remove(); URL.revokeObjectURL(url); },4000);
          toast('PDF downloaded: '+fn); if(done) done();
        }catch(e){ toast('Could not create the PDF in this browser.'); }
      }
      try{
        if(window.claude && typeof window.claude.use==='function'){
          window.claude.use('downloads').then(function(d){
            if(!d){ fallback(); return; }
            d.save({filename:fn,data:blob}).then(function(){ toast('PDF saved.'); if(done) done(); },function(er){ if(er && er.code==='declined') return; fallback(); });
          },function(){ fallback(); });
          return;
        }
      }catch(e){}
      fallback();
    });
  }

  /* --- screens --- */
  function bFields(){ if(!G.invoices) G.invoices = []; if(!G.billSeq) G.billSeq = G.invoices.length; }
  function bResults(){
    var B = gS.bill, q = B.q.trim().toLowerCase(), all = gList(B.k).slice();
    if(B.k==='members') all.sort(function(a,b){ return a.no-b.no; });
    var list = all.filter(function(e){ return !q || (e.name+' '+(e.mobile||'')+' '+(e.no||'')+' '+(e.role||'')).toLowerCase().indexOf(q)>=0; });
    if(!all.length) return '<div class="gempty"><b>No '+GKIND[B.k].many.toLowerCase()+' yet</b><span>Add a '+GKIND[B.k].one+' first, then come back to make a bill.</span></div>';
    if(!list.length) return '<div class="gempty"><b>No match</b><span>Try another name or number.</span></div>';
    return '<div class="gsheet">'+list.slice(0,8).map(function(e){
      return '<button type="button" class="grow2" data-g="b-pick" data-id="'+e.id+'">'+(B.k==='members'?'<span class="gno">'+e.no+'</span>':'')+gAvatar(e,'sm')+'<span class="gn"><b>'+esc(e.name)+'</b><small>'+esc((e.role||BKIND[B.k])+(e.mobile?' · '+e.mobile:''))+'</small></span><span class="gr"><i class="gchip ok">Select</i></span></button>';
    }).join('')+'</div>'+(list.length>8?'<p class="ghint">Showing 8 of '+list.length+'. Type more of the name to narrow it down.</p>':'');
  }
  function bDefaults(k,e){
    var d = gK(gToday());
    if(k==='members') return {amt:e.fee||'',desc:'Membership fee · '+gPlanName(e.plan)+' plan',date:d};
    var m = gD(d).toLocaleDateString('en-IN',{month:'long',year:'numeric'});
    return {amt:e.salary||'',desc:'Salary for '+m,date:d};
  }
  function gBillHtml(){
    var B = gS.bill, g = G.gym, e = B.pid ? gFind(B.k,B.pid) : null;
    var h = '<div class="govh"><button type="button" class="giconb" data-g="close" aria-label="Back"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><span>Make a bill</span><span></span></div><div class="govb"><div class="gcard dark">';
    h += '<h3>Who is this bill for?</h3><div class="gseg" role="tablist">'+['members','trainers','employees'].map(function(k){ return '<button type="button" role="tab" aria-selected="'+(B.k===k)+'" class="'+(B.k===k?'on':'')+'" data-g="b-kind" data-k="'+k+'">'+BKIND[k]+'</button>'; }).join('')+'</div>';
    if(!e){
      h += '<label class="gsearch big"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6"/><path d="M20 20l-4-4"/></svg><input id="gb-q" type="search" placeholder="Search by name, number or mobile" value="'+esc(B.q)+'" autocomplete="off" aria-label="Search"></label><div id="gb-res">'+bResults()+'</div></div></div>';
      return h;
    }
    h += '<div class="gpick">'+gAvatar(e,'sm')+'<div class="gn"><b>'+esc(e.name)+'</b><small>'+esc(B.k==='members'?'Member no. '+e.no:(e.role||BKIND[B.k]))+'</small></div><button type="button" class="gbtn ghost sm" data-g="b-clear">Change</button></div>';
    h += '<div class="gauto"><small>Filled in automatically</small>'+gRow('Name',esc(e.name))+gRow('Mobile',esc(e.mobile||'—'))+gRow('Address',esc(e.address||'—'))+gRow('Gym',esc(g.name))+gRow('Gym address',esc(g.address||'—'))+gRow('Gym phone',esc(g.phone||'—'))+'</div>';
    if(!g.phone) h += '<p class="gwarn">Your gym phone number is not saved yet, so it will not appear on the bill. <button type="button" class="glink" data-g="edit-gym">Add it in Gym profile</button></p>';
    h += '<label class="gl" for="gb-desc">Bill for</label><input class="gin" id="gb-desc" maxlength="80" value="'+esc(B.desc)+'">';
    h += '<div class="gtwo"><div><label class="gl" for="gb-amt">Amount (₹)</label><input class="gin" id="gb-amt" type="number" inputmode="numeric" min="1" value="'+esc(B.amt)+'" placeholder="For example, 1500"></div><div><label class="gl" for="gb-date">Date</label><input class="gin" id="gb-date" type="date" value="'+esc(B.date)+'"></div></div>';
    h += '<label class="gl" for="gb-status">Payment status</label><select class="gin" id="gb-status"><option value="paid"'+(B.status==='paid'?' selected':'')+'>Paid</option><option value="unpaid"'+(B.status==='unpaid'?' selected':'')+'>Unpaid</option></select>';
    h += '<p class="gerr" id="gb-err" role="alert" hidden></p><button type="button" class="gbtn gold wide" data-g="b-gen">Generate invoice</button></div></div>';
    return h;
  }
  function gInvHtml(id){
    var inv = (G.invoices||[]).filter(function(x){ return x.id===id; })[0]; if(!inv) return '';
    var h = '<div class="govh"><button type="button" class="giconb" data-g="close" aria-label="Back"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><span>'+esc(inv.no)+'</span><span></span></div><div class="govb"><div class="ginv"><div class="ginv-sp" id="gv-sp"><div class="gspin"></div></div><img loading="lazy" decoding="async" id="gv-img" alt="Invoice '+esc(inv.no)+' for '+esc(inv.c.name)+'" '+(bImgs[inv.id]?'src="'+bImgs[inv.id]+'"':'hidden')+'></div>';
    h += '<div class="gbills"><div class="gtwo"><button type="button" class="gbtn gold" data-g="b-pdf" data-id="'+inv.id+'"><svg viewBox="0 0 24 24" class="gbi"><path d="M12 4v11M7 11l5 5 5-5M5 20h14"/></svg>Download</button><button type="button" class="gbtn wa" data-g="b-wa" data-id="'+inv.id+'"><svg viewBox="0 0 24 24" class="gbi"><path d="M4 20l1.4-4.2A8 8 0 1 1 8.4 18.7z"/></svg>Send</button></div><button type="button" class="gbtn ghost wide" data-g="b-new">Make another bill</button>'+(gS.del ? '<button type="button" class="gbtn danger wide" data-g="b-del-yes" data-id="'+inv.id+'">Tap again to delete this bill</button>' : '<button type="button" class="gbtn ghost wide" data-g="b-del" data-id="'+inv.id+'">Delete this bill</button>')+'</div></div>'+(gS.wa && gS.wa.id===inv.id ? bWaHtml(inv) : '');
    return h;
  }
  /* --- WhatsApp: opens the chat with the message ready. A web page cannot attach a file or press send inside WhatsApp. --- */
  function bWaNum(v){
    var d = String(v||'').replace(/\D/g,''); if(d.length===11 && d.charAt(0)==='0') d = d.slice(1);
    if(d.length===10) d = '91'+d;
    return (d.length>=11 && d.length<=15) ? d : '';
  }
  function bWaMsg(inv){ return 'Hello '+inv.c.name+', your invoice '+inv.no+' from '+inv.g.name+' for '+gMoney(inv.amt)+' ('+inv.desc+') dated '+gFmt(inv.date)+' is ready. Please find the PDF attached. Thank you!'; }
  function bWaLink(){ var w = gS.wa, n = bWaNum(w.num); return n ? 'https://wa.me/'+n+'?text='+encodeURIComponent(w.msg) : '#'; }
  function bWaHtml(inv){
    var w = gS.wa, canShare = false;
    try{ canShare = !!(navigator.canShare && window.File && navigator.canShare({files:[new File(['x'],'a.pdf',{type:'application/pdf'})]})); }catch(e){}
    return '<div class="gwa" role="dialog" aria-modal="true" aria-label="Send on WhatsApp"><div class="gwa-in"><div class="gwa-h"><b>Send on WhatsApp</b><button type="button" class="giconb" data-g="b-wa-x" aria-label="Close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>'+
      '<label class="gl" for="gwa-num">WhatsApp number (you can change it)</label><input class="gin" id="gwa-num" type="tel" inputmode="numeric" maxlength="18" value="'+esc(w.num)+'" placeholder="10-digit number" autocomplete="off">'+
      '<label class="gl" for="gwa-msg">Message</label><textarea class="gin" id="gwa-msg" rows="4" maxlength="600">'+esc(w.msg)+'</textarea>'+
      '<div class="gsteps"><div class="gstep'+(w.dl?' done':'')+'"><span>1</span><div><b>Save the invoice PDF</b><small>You will attach this file in WhatsApp.</small></div><button type="button" class="gbtn ghost sm" data-g="b-wa-dl" data-id="'+inv.id+'">'+(w.dl?'Saved ✓':'Download')+'</button></div>'+
      (canShare?'<div class="gstep"><span>·</span><div><b>Or share the PDF directly</b><small>Pick WhatsApp and the contact from your phone’s share sheet.</small></div><button type="button" class="gbtn ghost sm" data-g="b-wa-share" data-id="'+inv.id+'">Share</button></div>':'')+
      '<div class="gstep"><span>2</span><div><b>Open the WhatsApp chat</b><small>The chat opens with the message ready. Tap the paperclip, choose Document, pick the PDF, then press send.</small></div></div></div>'+
      '<p class="gerr" id="gwa-err" role="alert" hidden></p><a class="gbtn wa wide" id="gwa-go" data-g="b-wa-go" target="_blank" rel="noopener" href="'+esc(bWaLink())+'">Open WhatsApp chat</a></div></div>';
  }
  function gBillsListHtml(){
    var all = (G.invoices||[]).slice().reverse(), tot = 0; all.forEach(function(x){ if(x.status==='paid') tot += x.amt; });
    var h = '<div class="ghead2"><h3>Bills</h3><p>Every invoice you have made. Tap one to open it or download the PDF.</p></div><button type="button" class="gmake" data-g="b-new"><span class="gmk"><svg viewBox="0 0 24 24"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"/></svg></span><span><b>Make a bill</b><small>For a member, trainer or employee</small></span><i>›</i></button>';
    if(!all.length) return h+'<div class="gempty"><b>No bills yet</b><span>Your invoices will be listed here.</span></div>';
    h += '<p class="gsum">'+all.length+' bill'+(all.length===1?'':'s')+' · '+gMoney(tot)+' marked paid</p><div class="gsheet">'+all.slice(0,gS.n).map(function(x){
      return '<button type="button" class="grow2" data-g="b-view" data-id="'+x.id+'"><span class="gn"><b>'+esc(x.c.name)+'</b><small>'+esc(x.no+' · '+BKIND[x.k]+' · '+gFmt(x.date))+'</small></span><span class="gr"><b>'+gMoney(x.amt)+'</b><i class="gchip '+(x.status==='paid'?'ok':'soon')+'">'+(x.status==='paid'?'Paid':'Unpaid')+'</i></span></button>';
    }).join('')+'</div>'+(all.length>gS.n?'<button type="button" class="gbtn ghost wide" data-g="more">Show more</button>':'');
    return h;
  }
  function gBillAfter(){
    var o = gS.ov; if(!o || o.type!=='inv') return;
    var inv = (G.invoices||[]).filter(function(x){ return x.id===o.id; })[0]; if(!inv) return;
    bPaint(inv,function(u){ var im = $('gv-img'), sp = $('gv-sp'); if(im && gS.ov && gS.ov.id===inv.id){ im.src = u; im.hidden = false; if(sp) sp.hidden = true; } });
  }
  function bCreate(k,e,desc,amt,date,st){
    bFields(); G.billSeq++;
    var inv = {id:gId(),no:bNo(G.billSeq),k:k,pid:e.id,c:bSnap(k,e),g:{name:G.gym.name,address:G.gym.address||'',phone:G.gym.phone||''},desc:desc,amt:Math.round(amt),date:date,status:st,created:Date.now()};
    G.invoices.push(inv); return inv;
  }
  function bGen(){
    var B = gS.bill, e = gFind(B.k,B.pid), err = '';
    var desc = $('gb-desc').value.trim(), amt = parseFloat($('gb-amt').value), date = $('gb-date').value, st = $('gb-status').value;
    if(!e) err = 'Choose who the bill is for.'; else if(!desc) err = 'Write what the bill is for.'; else if(!(amt>0)) err = 'Enter the amount.'; else if(amt>99999999) err = 'That amount is too large.'; else if(!gOk(date)) err = 'Choose the date.';
    if(err){ var el = $('gb-err'); el.textContent = err; el.hidden = false; return; }
    var inv = bCreate(B.k,e,desc,amt,date,st); gSave(); gS.del = false; gS.ov = {type:'inv',id:inv.id}; gRender(); var ov = document.querySelector('.gov'); if(ov) ov.scrollTop = 0;
    toast('Invoice '+inv.no+' created.');
  }
  /* returns true when the action belongs to bills */
  function gBillAct(a,b){
    var k = b.getAttribute('data-k'), id = b.getAttribute('data-id');
    if(a==='b-new'){ bFields(); gS.bill = {k:'members',q:'',pid:'',amt:'',desc:'',date:gK(gToday()),status:'paid'}; gS.ov = {type:'bill'}; gRender(); var ov = document.querySelector('.gov'); if(ov) ov.scrollTop = 0; return true; }
    if(a==='b-kind'){ gS.bill.k = k; gS.bill.q = ''; gS.bill.pid = ''; gRender(); return true; }
    if(a==='b-clear'){ gS.bill.pid = ''; gRender(); return true; }
    if(a==='b-pick'){ var e = gFind(gS.bill.k,id); if(!e) return true; var d = bDefaults(gS.bill.k,e); gS.bill.pid = id; gS.bill.amt = d.amt; gS.bill.desc = d.desc; gS.bill.date = d.date; gRender(); return true; }
    if(a==='b-gen'){ bGen(); return true; }
    if(a==='b-view'){ gS.del = false; gS.ov = {type:'inv',id:id}; gRender(); return true; }
    if(a==='b-pdf'){ var inv = (G.invoices||[]).filter(function(x){ return x.id===id; })[0]; if(inv) bDownload(inv); return true; }
    if(a==='b-wa'){ var iv = (G.invoices||[]).filter(function(x){ return x.id===id; })[0]; if(!iv) return true; gS.wa = {id:id,num:iv.c.mobile||'',msg:bWaMsg(iv),dl:false}; gRender(); return true; }
    if(a==='b-wa-x'){ gS.wa = null; gRender(); return true; }
    if(a==='b-wa-dl'){ var i2 = (G.invoices||[]).filter(function(x){ return x.id===id; })[0]; if(i2) bDownload(i2,function(){ if(gS.wa){ gS.wa.dl = true; var bt = document.querySelector('[data-g=b-wa-dl]'); if(bt){ bt.textContent = 'Saved ✓'; bt.closest('.gstep').classList.add('done'); } } }); return true; }
    if(a==='b-wa-share'){
      var i3 = (G.invoices||[]).filter(function(x){ return x.id===id; })[0]; if(!i3) return true;
      bPaint(i3,function(u){
        try{
          var fn = 'Invoice-'+i3.no+'.pdf', f = new File([bPdf(u)],fn,{type:'application/pdf'});
          navigator.share({files:[f],text:gS.wa?gS.wa.msg:''}).then(function(){ gS.wa = null; gS.ov = null; gRender(); toast('Shared.'); },function(){});
        }catch(e){ toast('Sharing is not available here. Use Download instead.'); }
      });
      return true;
    }
    if(a==='b-del'){ gS.del = true; gRender(); return true; }
    if(a==='b-del-yes'){ G.invoices = (G.invoices||[]).filter(function(x){ return x.id!==id; }); delete bImgs[id]; gSave(); gS.ov = null; gS.del = false; gRender(); toast('Bill deleted.'); return true; }
    return false;
  }
  $('gymroot').addEventListener('click',function(ev){
    var go = ev.target.closest('#gwa-go'); if(!go || !gS.wa) return;
    var n = bWaNum($('gwa-num').value), er = $('gwa-err');
    if(!n){ ev.preventDefault(); er.textContent = 'Enter a valid WhatsApp number with 10 digits.'; er.hidden = false; return; }
    go.setAttribute('href',bWaLink());
    setTimeout(function(){ gS.wa = null; gS.ov = null; gS.tab = 'members'; gRender(); window.scrollTo(0,0); toast('Attach the PDF in WhatsApp and press send.'); },700);
  });
  $('gymroot').addEventListener('input',function(ev){
    if(gS.wa && (ev.target.id==='gwa-num' || ev.target.id==='gwa-msg')){
      if(ev.target.id==='gwa-num') gS.wa.num = ev.target.value; else gS.wa.msg = ev.target.value;
      var g2 = $('gwa-go'); if(g2) g2.setAttribute('href',bWaLink()); var e2 = $('gwa-err'); if(e2) e2.hidden = true; return;
    }
    if(ev.target.id==='gb-q' && gS.bill){ gS.bill.q = ev.target.value; var r = $('gb-res'); if(r) r.innerHTML = bResults(); }
  });

