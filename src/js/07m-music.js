  /* ---------- KDN Music: original instrumental tracks made in-house (no third-party music), played in the app ---------- */
  var KMT = [
    ['gym-power-128','Gym Power','EDM · 128 BPM','gym'],['iron-will-124','Iron Will','EDM · 124 BPM','gym'],['beast-mode-130','Beast Mode','EDM · 130 BPM','gym'],
    ['heavy-lift-126','Heavy Lift','EDM · 126 BPM','gym'],['pump-up-132','Pump Up','EDM · 132 BPM','gym'],
    ['cardio-rush-140','Cardio Rush','EDM · 140 BPM','cardio'],['sprint-150','Sprint','EDM · 150 BPM','cardio'],['treadmill-run-136','Treadmill Run','EDM · 136 BPM','cardio'],
    ['hiit-blast-145','HIIT Blast','EDM · 145 BPM','cardio'],
    ['fight-night-128','Fight Night','EDM · 128 BPM','fight'],['dojo-drums-100','Dojo Drums','Taiko drums · 100 BPM','fight'],['warrior-drums-110','Warrior Drums','Taiko drums · 110 BPM','fight'],
    ['shadow-fight-118','Shadow Fight','Taiko drums · 118 BPM','fight'],
    ['lofi-cooldown-84','Lo-fi Cool-down','Lo-fi · 84 BPM','calm'],['lofi-stretch-78','Lo-fi Stretch','Lo-fi · 78 BPM','calm'],
    ['yoga-flow','Yoga Flow','Ambient · bells','calm'],['sunrise-yoga','Sunrise Yoga','Ambient · bells','calm'],
    ['meditation-calm','Meditation Calm','Drone and bells','med'],['deep-breath','Deep Breath','Soft drone','med'],['sleep-calm','Sleep Calm','Drone and bells','med'],
    ['med-rain-calm','Rain Calm','Pad and rain','med'],['med-ocean-breath','Ocean Breath','Pad and waves','med'],['med-tibetan-bowls','Tibetan Bowls','Singing bowls','med'],
    ['med-om-chant','Om Tone','Deep om drone','med'],['med-bamboo-flute','Bamboo Flute','Flute and pad','med'],['med-night-forest','Night Forest','Rain and flute','med'],
    ['med-morning-light','Morning Light','Pad and bells','med'],['med-deep-focus','Deep Focus','Focus drone','med'],['med-heart-calm','Heart Calm','Flute and pad','med'],
    ['med-chakra-tones','Chakra Tones','Om and bowls','med'],['med-cloud-float','Cloud Float','Soft pad','med'],['med-mountain-wind','Mountain Wind','Wind and drone','med'],
    ['med-temple-bells','Temple Bells','Bells and drone','med'],['med-river-flow','River Flow','Pad and water','med'],['med-inner-peace','Inner Peace','Om, pad and flute','med'],
    ['med-starlight','Starlight','Pad and bells','med'],['med-gentle-sleep','Gentle Sleep','Sleep drone and waves','med']
  ].map(function(a){ return {id:a[0], n:a[1], m:a[2], pl:a[3]}; });
  var KMPL = {all:'All music', med:'Meditation', gym:'Gym EDM', cardio:'Cardio', fight:'Martial arts', calm:'Yoga and lo-fi'};
  /* thumbnails: assets/music/thumbs/<id>.webp when made; until then the gold equalizer icon shows */
  var KMIMG = {}; ["beast-mode-130", "cardio-rush-140", "deep-breath", "dojo-drums-100", "fight-night-128", "gym-power-128", "heavy-lift-126", "hiit-blast-145", "iron-will-124", "lofi-cooldown-84", "lofi-stretch-78", "med-bamboo-flute", "med-chakra-tones", "med-cloud-float", "med-deep-focus", "med-gentle-sleep", "med-heart-calm", "med-inner-peace", "med-morning-light", "med-mountain-wind", "med-night-forest", "med-ocean-breath", "med-om-chant", "med-rain-calm", "med-river-flow", "med-starlight", "med-temple-bells", "med-tibetan-bowls", "meditation-calm", "pump-up-132", "shadow-fight-118", "sleep-calm", "sprint-150", "sunrise-yoga", "treadmill-run-136", "warrior-drums-110", "yoga-flow"].forEach(function(k){ KMIMG[k] = 1; });
  var KM = {i:0, pl:'all', a:null};
  function kmList(){ return KM.pl==='all' ? KMT : KMT.filter(function(t){ return t.pl===KM.pl; }); }
  function kmAudio(){
    if(KM.a) return KM.a;
    var a = new Audio(); a.preload = 'none';
    a.addEventListener('ended',function(){ kmNext(1); });
    a.addEventListener('play',kmSync); a.addEventListener('pause',kmSync);
    a.addEventListener('timeupdate',function(){ var b = document.querySelectorAll('.kmbar em'); var p = a.duration ? a.currentTime/a.duration : 0; Array.prototype.forEach.call(b,function(x){ x.style.width = (p*100).toFixed(1)+'%'; }); });
    KM.a = a; return a;
  }
  function kmCur(){ var L = kmList(); if(KM.i>=L.length) KM.i = 0; return L[KM.i] || KMT[0]; }
  function kmPlay(){ var a = kmAudio(), t = kmCur(), src = 'assets/music/'+t.id+'.mp3';
    if(a.getAttribute('data-id')!==t.id){ a.src = src; a.setAttribute('data-id',t.id); }
    var p = a.play(); if(p && p.catch) p.catch(function(){ if(typeof toast==='function') toast('Tap play again to start the music.'); });
    if('mediaSession' in navigator){ try{ navigator.mediaSession.metadata = new MediaMetadata({title:t.n, artist:'KDN Music', album:KMPL[t.pl]||'KDN'}); navigator.mediaSession.setActionHandler('nexttrack',function(){ kmNext(1); }); navigator.mediaSession.setActionHandler('previoustrack',function(){ kmNext(-1); }); }catch(e){} }
    kmSync(); }
  function kmToggle(){ var a = kmAudio(); if(a.paused || !a.getAttribute('data-id')) kmPlay(); else a.pause(); }
  function kmNext(d){ var L = kmList(); KM.i = (KM.i + d + L.length) % L.length; kmPlay(); }
  function kmOn(){ return !!(KM.a && !KM.a.paused); }
  function kmSync(){
    var t = kmCur(), on = kmOn();
    Array.prototype.forEach.call(document.querySelectorAll('.kmname'),function(x){ x.textContent = t.n; });
    Array.prototype.forEach.call(document.querySelectorAll('.kmmeta'),function(x){ x.textContent = (on?'Playing · ':'')+t.m; });
    Array.prototype.forEach.call(document.querySelectorAll('[data-km="toggle"]'),function(x){ x.innerHTML = on ? kmIco('pause') : kmIco('play'); x.setAttribute('aria-label', on ? 'Pause music' : 'Play music'); });
    Array.prototype.forEach.call(document.querySelectorAll('.kmcard'),function(x){ x.classList.toggle('on',on); });
    Array.prototype.forEach.call(document.querySelectorAll('.kmrow'),function(x){ var id = x.getAttribute('data-kmt'); x.classList.toggle('cur',id===t.id); x.classList.toggle('on',id===t.id && on); });
  }
  function kmIco(k){
    if(k==='pause') return '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>';
    if(k==='next') return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5l9 7-9 7z"/><rect x="16" y="5" width="3" height="14" rx="1"/></svg>';
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg>';
  }
  function kmHomeCard(pro){
    var t = kmCur(), on = kmOn();
    return '<div class="hx-sub kmcard'+(pro?' xpro':'')+(on?' on':'')+'"><button type="button" class="kmopen" data-km="lib" aria-label="Open music library"><span class="kmart'+(KMIMG[t.id]?' img" style="background-image:url(assets/music/thumbs/'+t.id+'.webp)':'')+'" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="kmtx"><small>KDN Music library</small><b class="kmname">'+esc(t.n)+'</b><span class="kmmeta">'+(on?'Playing · ':'')+esc(t.m)+'</span></span></button>'
      +'<span class="kmbtns"><button type="button" class="kmplay" data-km="toggle" aria-label="'+(on?'Pause music':'Play music')+'">'+kmIco(on?'pause':'play')+'</button><button type="button" class="kmnext" data-km="next" aria-label="Next song">'+kmIco('next')+'</button></span>'
      +'<i class="kmbar"><em></em></i></div>';
  }
  function kmLibHtml(){
    var cur = kmCur(), on = kmOn();
    return '<div class="kmsheet"><button type="button" class="tlvx" data-km="close" aria-label="Close">×</button><small class="kmk">KDN Music</small><h3>Music library</h3>'
      +'<div class="kmpls">'+Object.keys(KMPL).map(function(k){ return '<button type="button" class="'+(KM.pl===k?'on':'')+'" data-km="pl" data-pl="'+k+'">'+esc(KMPL[k])+'</button>'; }).join('')+'</div>'
      +'<div class="kmlist">'+kmList().map(function(x,i){ return '<button type="button" class="kmrow'+(x.id===cur.id?' cur':'')+(x.id===cur.id&&on?' on':'')+'" data-km="pick" data-i="'+i+'" data-kmt="'+x.id+'">'+(KMIMG[x.id]?'<img class="kmth" src="assets/music/thumbs/'+x.id+'.webp" alt="" loading="lazy">':'<span class="kmeq" aria-hidden="true"><i></i><i></i><i></i></span>')+'<span><b>'+esc(x.n)+'</b><small>'+esc(x.m)+' · '+esc(KMPL[x.pl])+'</small></span></button>'; }).join('')+'</div>'
      +'<p class="kmnote">All tracks are original instrumentals made for KDN. Keep the volume safe while you train.</p></div>';
  }
  function kmLib(){
    var ov = document.getElementById('kmlib');
    if(!ov){ ov = document.createElement('div'); ov.id = 'kmlib'; ov.className = 'tlview kmov'; ov.setAttribute('role','dialog'); ov.setAttribute('aria-modal','true'); ov.setAttribute('aria-label','Music library'); document.body.appendChild(ov);
      ov.addEventListener('click',function(e){ if(e.target===ov){ ov.remove(); return; } kmClick(e); }); }
    ov.innerHTML = kmLibHtml();
  }
  function kmClick(e){
    var b = e.target.closest && e.target.closest('[data-km]'); if(!b) return false;
    var k = b.getAttribute('data-km');
    if(k==='toggle') kmToggle();
    else if(k==='next') kmNext(1);
    else if(k==='lib') kmLib();
    else if(k==='close'){ var ov = document.getElementById('kmlib'); if(ov) ov.remove(); }
    else if(k==='pl'){ KM.pl = b.getAttribute('data-pl'); KM.i = 0; kmLib(); }
    else if(k==='pick'){ var i = +b.getAttribute('data-i'); if(i===KM.i && kmOn()) KM.a.pause(); else { KM.i = i; kmPlay(); } }
    if(document.getElementById('kmlib') && k!=='close') document.getElementById('kmlib').innerHTML = kmLibHtml();
    kmSync(); return true;
  }
  document.addEventListener('click',function(e){ if(e.target.closest && e.target.closest('#kmlib')) return; if(e.target.closest && e.target.closest('.kmcard')) kmClick(e); });
