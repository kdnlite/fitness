  /* ==== KDN COACH START ==== Pro+: today's workout taught out loud.
     For each exercise the coach explains every step (voice + big caption), shows it once on the model's video,
     then counts the reps of every set out loud, times holds and rests, and moves on by itself.
     Voice: Hindi or English (user's choice), male voice for the male athlete and female voice for the female athlete. */
  var KCKEY = 'kdn.coach.v1';
  var KC = null;   /* running session */
  function kcPref(){ try{ var o = JSON.parse(localStorage.getItem(KCKEY)||'null'); if(o) return o; }catch(e){} return {lang:(typeof kLang==='function' && kLang()==='hi') ? 'hi' : 'en', mute:0}; }
  function kcPrefSet(o){ try{ localStorage.setItem(KCKEY,JSON.stringify(o)); }catch(e){} }
  var HINUM = ['शून्य','एक','दो','तीन','चार','पाँच','छह','सात','आठ','नौ','दस','ग्यारह','बारह','तेरह','चौदह','पंद्रह','सोलह','सत्रह','अठारह','उन्नीस','बीस','इक्कीस','बाईस','तेईस','चौबीस','पच्चीस','छब्बीस','सत्ताईस','अट्ठाईस','उनतीस','तीस'];
  function kcNum(n,hi){ return hi && n<HINUM.length ? HINUM[n] : String(n); }

  /* ---- voice ---- */
  var KCV = {list:[], nat:null};
  function kcVoices(){
    try{ if(window.speechSynthesis) KCV.list = speechSynthesis.getVoices() || []; }catch(e){}
    var T = NATIVE && window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.TextToSpeech;
    if(T && !KCV.nat && T.getSupportedVoices) T.getSupportedVoices().then(function(r){ KCV.nat = (r && r.voices) || []; }).catch(function(){ KCV.nat = []; });
  }
  if(window.speechSynthesis){ try{ speechSynthesis.addEventListener('voiceschanged',kcVoices); }catch(e){} }
  var FEM = /female|woman|lekha|veena|swara|neerja|kalpana|heera|aditi|raveena|samantha|karen|moira|tessa|zira|susan|serena|kate|fiona|victoria|allison|ava|-x-[a-z]{2}[ac]-|#female/i;
  var MAL = /\bmale\b|\bman\b|rishi|madhur|prabhat|hemant|ravi|daniel|alex|fred|david|mark|arthur|oliver|aaron|thomas|-x-[a-z]{2}[de]-|#male/i;
  function kcPick(list,lang,g){
    var base = lang.slice(0,2), pool = list.map(function(v,i){ return {v:v,i:i,l:String(v.lang||'').replace('_','-').toLowerCase(),n:String(v.name||v.voiceURI||'')}; })
      .filter(function(x){ return x.l.indexOf(base)===0; });
    if(!pool.length) return null;
    function score(x){ var s = 0, fem = FEM.test(x.n) && !/\bmale\b/i.test(x.n.replace(/female/ig,'')), mal = MAL.test(x.n) && !/female/i.test(x.n);
      if(g==='f' && fem) s += 20; if(g==='m' && mal) s += 20;
      if(g==='f' && mal) s -= 20; if(g==='m' && fem) s -= 20;
      if(x.l===lang.toLowerCase()) s += 4;
      if(/natural|neural|premium|enhanced|wavenet|google/i.test(x.n)) s += 3;
      if(/compact|eloquence|novelty|bad news|bells|bubbles|whisper|zarvox|jester/i.test(x.n)) s -= 30;
      return s; }
    pool.sort(function(a,b){ return score(b)-score(a); });
    var best = pool[0]; best.gender = score(best)>=15 ? g : '';
    return best;
  }
  /* speaks and resolves when finished (or after a time limit) */
  function kcSay(text,lang){
    var pr = kcPref(); if(!KC || pr.mute || !text) return kcWait(Math.min(5000,400+text.length*45));
    var g = KC.g, tok = KC.tok, hi = /^hi/.test(lang);
    if(text.length>4){ KC.cap = text; kcCap(); }
    return new Promise(function(res){
      var done = false, fin = function(){ if(done) return; done = true; clearTimeout(t); res(); };
      var t = setTimeout(fin, 2500 + text.length*120);
      var T = NATIVE && window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.TextToSpeech;
      if(T){
        var v = kcPick(KCV.nat||[],lang,g), pitch = v && v.gender ? 1 : (g==='f' ? 1.18 : 0.82);
        var o = {text:text,lang:lang,rate:hi?0.98:1.04,pitch:pitch,volume:1,category:'playback'}; if(v) o.voice = v.i;
        T.speak(o).then(fin,fin); return;
      }
      if(!window.speechSynthesis){ setTimeout(fin, 400+text.length*55); return; }
      try{
        var u = new SpeechSynthesisUtterance(text), w = kcPick(KCV.list,lang,g);
        u.lang = lang; if(w) u.voice = w.v; u.rate = hi ? 1 : 1.05; u.pitch = w && w.gender ? 1 : (g==='f' ? 1.2 : 0.8);
        u.onend = fin; u.onerror = fin;
        speechSynthesis.speak(u);
      }catch(e){ fin(); }
    }).then(function(){ if(KC && KC.tok!==tok) throw 'kc-stop'; });
  }
  function kcHush(){
    try{ if(KCAUD) KCAUD.pause(); }catch(e){}
    try{ if(window.speechSynthesis) speechSynthesis.cancel(); }catch(e){}
    try{ if(typeof kTTSStop==='function') kTTSStop(); }catch(e){}
  }
  /* waits, but stops when the session moves on, and holds while paused */
  function kcWait(ms){
    var tok = KC && KC.tok;
    return new Promise(function(res,rej){
      var left = ms, last = Date.now();
      (function step(){
        if(!KC || KC.tok!==tok) return rej('kc-stop');
        var n = Date.now(); if(!KC.paused) left -= n-last; last = n;
        if(left<=0) return res();
        setTimeout(step, Math.min(100,left));
      })();
    });
  }
  function kcHold(){ return KC && KC.paused ? kcWait(150).then(kcHold) : Promise.resolve(); }


  /* ---- recorded voices (assets/voice): real coach recordings stream from the website ----
     Exercise guides: ex-m (male model) / ex-f (female model), voice = language + the user's gender.
     Short coach lines (count, rest, next exercise...) are clips in assets/voice/cl/<voice>/<key>.mp3;
     until a clip exists the phone voice says the line instead. */
  var KCVB = 'https://media.kdnfitness.com/assets/voice/'; /* voice files live on the media site (kdnlite/kdn-media) */
  var KCMISS = {}, KCAUD = null;
  function kcVoiceKey(){ return (KC.lang==='hi'?'hi':'en')+'-'+(KC.g==='f'?'f':'m'); }
  function kcRec(id){
    var r = typeof KCVM!=='undefined' && KCVM[id]; if(!r) return '';
    if(!r[0] && !r[1] && r[2]) return KCVB+'ex-x/'+kcVoiceKey()+'/X'+('00'+r[2]).slice(-3)+'.mp3?v=3';
    var fm = KC.g==='f', n = fm ? (r[1]||r[0]) : (r[0]||r[1]), set = (fm ? (r[1]?'ex-f':'ex-m') : (r[0]?'ex-m':'ex-f'));
    var pre = set==='ex-f' ? 'F' : 'M';
    return KCVB+set+'/'+kcVoiceKey()+'/'+pre+('000'+n).slice(-4)+'.mp3?v=2';
  }
  /* plays a recording; resolves at the end, holds while paused, stops when the session moves on; rejects 'miss' if the file is missing */
  function kcPlay(url,onTime){
    var tok = KC.tok;
    if(kcPref().mute) return kcWait(1200);
    if(KCMISS[url]) return Promise.reject('miss');
    return new Promise(function(res,rej){
      var a = KCAUD || (KCAUD = new Audio()), done = false, started = false;
      var fin = function(ok){ if(done) return; done = true; clearInterval(iv); a.onended = a.onerror = null; ok ? res() : rej('miss'); };
      a.preload = 'auto'; a.src = url; a.currentTime = 0;
      a.onended = function(){ fin(true); };
      a.onerror = function(){ KCMISS[url] = 1; fin(false); };
      var iv = setInterval(function(){
        if(!KC || KC.tok!==tok){ try{ a.pause(); }catch(e){} clearInterval(iv); done = true; return rej('kc-stop'); }
        if(KC.paused){ if(!a.paused) try{ a.pause(); }catch(e){} return; }
        if(a.paused && started && !a.ended) a.play().catch(function(){});
        if(onTime && a.duration) onTime(a.currentTime/a.duration);
      },200);
      a.play().then(function(){ started = true; }).catch(function(){ /* autoplay blocked: fall back */ KCMISS[url] = 1; fin(false); });
    }).then(function(){ if(KC && KC.tok!==tok) throw 'kc-stop'; });
  }
  /* a short coach line: the recorded clip if there is one, otherwise the phone voice */
  var KCL = {first:'CL02',next:'CL01',lastEx:'CL03',ready:'CL04',good:['CL05','CL06','CL07'],half:'CL08',last:'CL09',rest:'CL10',side:'CL11',restEnd:'CL12',end:'CL13',watch:'CL14',nextSet:'CL15'};
  function kcLine(key,text,lang,r){
    var c = KCL[key]; if(c && typeof c!=='string') c = c[(r||0)%c.length];
    if(key==='num') c = 'N'+('0'+text).slice(-2);
    if(key==='set') c = 'S'+r;
    if(!c) return kcSay(text,lang);
    var url = KCVB+'cl/'+kcVoiceKey()+'/'+c+'.mp3?v=2';
    if(KCMISS[url]) return kcSay(key==='num' ? kcNum(+text,KC.lang==='hi') : text,lang);
    return kcPlay(url).catch(function(e){ if(e==='kc-stop') throw e; return kcSay(key==='num' ? kcNum(+text,KC.lang==='hi') : text,lang); });
  }

  /* ---- texts ---- */
  function kcEx(id){
    var e = EXS[id], h = HICO[id], hi = KC.lang==='hi';
    return {n: hi && h ? h.n : e.n, m: hi && h ? h.m : (e.m||''), st: hi && h ? h.st : (e.st||[]), mi: hi && h ? h.mi : (e.mi||''),
      stLang: hi && h ? 'hi-IN' : 'en-IN', ok: !hi || !!h};
  }
  function kcT(key,a){
    a = a || {}; var hi = KC.lang==='hi';
    var T = {
      intro: hi ? 'एक्सरसाइज़ '+kcNum(a.i,1)+', कुल '+kcNum(a.n,1)+' में से। '+a.name+'। इससे '+a.m+' पर काम होता है।' : 'Exercise '+a.i+' of '+a.n+'. '+a.name+'. It works your '+String(a.m).toLowerCase()+'.',
      enOnly: 'अभी इसके steps अंग्रेज़ी में सुनिए।',
      step: hi ? 'स्टेप '+kcNum(a.k,1)+'।' : 'Step '+a.k+'.',
      care: hi ? 'ध्यान रखिए। ' : 'Be careful. ',
      watch: hi ? 'अब मुझे एक बार करते हुए देखिए।' : 'Now watch me do it once.',
      set: hi ? 'सेट '+kcNum(a.s,1)+', कुल '+kcNum(a.n,1)+' में से। '+a.tg+'।' : 'Set '+a.s+' of '+a.n+'. '+a.tg+'.',
      ready: hi ? 'तैयार? तीन, दो, एक, शुरू!' : 'Ready? Three, two, one, go!',
      side: hi ? 'अब दूसरी साइड।' : 'Now the other side.',
      good: hi ? ['शाबाश! सेट पूरा।','बहुत बढ़िया!','बढ़िया, ऐसे ही!'][a.r%3] : ['Great set!','Well done!','Nice work, keep it up!'][a.r%3],
      half: hi ? 'आधा हो गया, लगे रहिए।' : 'Halfway there. Keep going.',
      last: hi ? 'आख़िरी दस सेकंड।' : 'Last ten seconds.',
      rest: hi ? 'आराम कीजिए, '+a.sec+' सेकंड। '+a.nx : 'Rest for '+a.sec+' seconds. '+a.nx,
      nextSet: hi ? 'अगला: सेट '+kcNum(a.s,1)+'।' : 'Next: set '+a.s+'.',
      nextEx: hi ? 'अगली एक्सरसाइज़: '+a.name+'।' : 'Next exercise: '+a.name+'.',
      cardio: hi ? a.min+' मिनट शुरू कीजिए। मैं बीच-बीच में समय बताता रहूँगा।' : 'Start your '+a.min+' minutes. I will tell you the time as you go.',
      minLeft: hi ? a.min+' मिनट बाकी।' : a.min+' minutes left.',
      end: hi ? 'आज का वर्कआउट पूरा! बहुत बढ़िया, '+a.name+'। कल फिर मिलते हैं।' : 'Today’s workout is done! Brilliant work'+(a.name?', '+a.name:'')+'. See you tomorrow.'
    };
    return T[key];
  }
  function kcTarget(it){
    var hi = KC.lang==='hi', side = CAL[it.id] && CAL[it.id].side;
    if(it.kind==='reps') return hi ? kcNum(+it.r||12,1)+' रेप्स'+(side?' हर साइड':'') : (it.r||12)+' reps'+(side?' each side':'');
    if(it.kind==='hold') return hi ? kcNum(+it.t||30,1)+' सेकंड' : (it.t||30)+' seconds';
    return hi ? (it.m||10)+' मिनट' : (it.m||10)+' minutes';
  }

  /* ---- screen ---- */
  function kcFig(id){
    var P = (typeof ephOf==='function') ? ephOf(id) : null, vg = KC.g;
    if(typeof VIDS!=='undefined' && VIDS[vg] && VIDS[vg][id])
      return '<div class="kc-fig vid"><video id="kc-vid" src="'+VBASE+vg+'/'+id+'.mp4?v='+VIDS[vg][id]+'"'+(P&&P.length?' poster="'+P[0]+'"':'')+' autoplay muted loop playsinline webkit-playsinline preload="auto" disablepictureinpicture></video></div>';
    if(P && P.length) return '<div class="kc-fig ph" id="kc-ph"><img src="'+P[0]+'" alt=""><img src="'+(P[1]||P[0])+'" alt="" class="b"></div>';
    var f = figs(id,KC.g); return '<div class="kc-fig draw" id="kc-ph"><span>'+f[0]+'</span><span class="b">'+(f[1]||f[0])+'</span></div>';
  }
  function kcRender(){
    if(!KC) return;
    var el = $('kc'), it = KC.items[KC.i], x = kcEx(it.id), hi = KC.lang==='hi', pr = kcPref();
    var tot = KC.items.reduce(function(a,b){ return a+b.sets; },0), did = KC.items.slice(0,KC.i).reduce(function(a,b){ return a+b.sets; },0) + (KC.phase==='set'||KC.phase==='rest' ? KC.set-1 : 0);
    var PH = {learn:hi?'सीखिए':'Learn', watch:hi?'देखिए':'Watch', set:hi?'आपकी बारी':'Your turn', rest:hi?'आराम':'Rest'};
    var h = '<div class="kc-top"><button type="button" class="kc-x" data-kc="quit" aria-label="'+(hi?'बंद करें':'Close')+'">×</button>'+
      '<div class="kc-pr"><small>'+(hi?'एक्सरसाइज़ ':'Exercise ')+(KC.i+1)+(hi?' / ':' of ')+KC.items.length+'</small><span class="kc-bar"><i style="width:'+Math.round(did/Math.max(1,tot)*100)+'%"></i></span></div>'+
      '</div>'+
      '<div class="gv-bar kc-vbar"><button type="button" class="gv-sw'+(pr.mute?'':' on')+'" data-kc="mute" aria-pressed="'+(!pr.mute)+'"><i aria-hidden="true">🎧</i><b>'+(pr.mute?(hi?'कोच की आवाज़ बंद':'Coach voice off'):(hi?'कोच बोल रहे हैं':'Coach speaking'))+'</b><span class="gv-knob" aria-hidden="true"></span></button>'+
      '<button type="button" class="gv-chip" data-kc="lang" aria-label="Language">'+(hi?'हिं':'EN')+'</button></div>';
    h += '<div class="kc-stage">'+kcFig(it.id)+'<span class="kc-ph-tag ph-'+KC.phase+'">'+PH[KC.phase]+'</span>';
    if(KC.phase==='set' || KC.phase==='rest') h += '<div class="kc-big" id="kc-big"></div>';
    h += '</div>';
    h += '<div class="kc-mid"><h2>'+esc(x.n)+'</h2><p class="kc-mu">'+esc(x.m)+' · '+esc(kcTarget(it))+' · '+(hi?it.sets+' सेट':it.sets+' sets')+'</p>';
    h += '<div class="kc-steps">'+x.st.map(function(s,k){ return '<span class="kc-dot'+(KC.phase==='learn'&&KC.step===k?' on':(KC.phase!=='learn'||KC.step>k?' done':''))+'">'+(k+1)+'</span>'; }).join('')+'</div>';
    h += '<p class="kc-cap" id="kc-cap" aria-live="polite"></p></div>';
    h += '<div class="kc-foot"><button type="button" class="kc-b" data-kc="prev" aria-label="'+(hi?'पिछली':'Previous')+'"'+(KC.i?'':' disabled')+'>⏮</button>'+
      '<button type="button" class="kc-b main" data-kc="pause">'+(KC.paused?(hi?'▶ जारी रखें':'▶ Resume'):(hi?'❚❚ रोकें':'❚❚ Pause'))+'</button>'+
      '<button type="button" class="kc-b" data-kc="'+(KC.phase==='rest'?'skiprest':'next')+'" aria-label="'+(hi?'आगे':'Next')+'">'+(KC.phase==='rest'?(hi?'आगे':'Skip'):'⏭')+'</button></div>';
    el.innerHTML = h; kcCap(); kcBig();
  }
  function kcCap(){ var c = $('kc-cap'); if(c && KC) c.textContent = KC.cap || ''; }
  function kcBig(){
    var b = $('kc-big'); if(!b || !KC) return;
    if(KC.phase==='rest') b.innerHTML = '<small>'+(KC.lang==='hi'?'आराम':'Rest')+'</small><b>'+mmss(KC.left)+'</b>';
    else if(KC.mode==='reps') b.innerHTML = '<b>'+KC.rep+'</b><small>/ '+KC.goal+(KC.sideTxt?' · '+KC.sideTxt:'')+'</small>';
    else if(KC.mode==='hold' || KC.mode==='time') b.innerHTML = '<b>'+mmss(KC.left)+'</b><small>'+(KC.lang==='hi'?'बाकी':'left')+'</small>';
    else b.innerHTML = '<small>'+(KC.lang==='hi'?'सेट ':'Set ')+KC.set+'</small>';
  }
  function kcPhase(p){ KC.phase = p; kcRender(); }
  function kcVidRestart(){ var v = $('kc-vid'); if(v){ try{ v.currentTime = 0; v.play(); }catch(e){} } }
  function kcVidLen(){ var v = $('kc-vid'); return v && isFinite(v.duration) && v.duration>1 ? Math.min(10,v.duration)*1000 : 6000; }

  /* ---- the session ---- */
  function kcRunEx(){
    var tok = KC.tok, it = KC.items[KC.i], x = kcEx(it.id), c = CAL[it.id] || {}, L = KC.lang==='hi'?'hi-IN':'en-IN', rec = kcRec(it.id);
    KC.step = -1; KC.set = 1; KC.mode = ''; kcPhase('learn');
    /* a short break between exercises, then the coach line for the next one */
    var lead = KC.i===0 ? kcLine('first', KC.lang==='hi'?'चलिए, आज का वर्कआउट शुरू करते हैं।':'Let’s begin today’s workout.', L)
      : kcWait(1500).then(function(){ return kcLine(KC.i===KC.items.length-1?'lastEx':'next', KC.i===KC.items.length-1 ? (KC.lang==='hi'?'आज की आख़िरी एक्सरसाइज़। पूरा ज़ोर लगाइए!':'Last exercise of the day. Give it your best!') : (KC.lang==='hi'?'बहुत बढ़िया! एक छोटी सी साँस लीजिए। अगली एक्सरसाइज़ आ रही है।':'Great work! Take a short breath. Next exercise coming up.'), L); });
    var learn = function(){
      if(rec){
        KC.cap = '🎧 '+x.n; KC.rec = 1; kcRender(); kcCap();
        return kcPlay(rec,function(f){ var k = Math.min(x.st.length-1, Math.floor(f*x.st.length)); if(k!==KC.step){ KC.step = k; kcRender(); } })
          .then(function(){ KC.rec = 0; KC.step = x.st.length; kcRender(); return kcWait(2000); })
          .catch(function(e){ KC.rec = 0; if(e==='kc-stop') throw e; return ttsLearn(); });
      }
      return ttsLearn();
    };
    var ttsLearn = function(){
      return kcSay(kcT('intro',{i:KC.i+1,n:KC.items.length,name:x.n,m:x.m}), L)
      .then(function(){ return x.ok ? null : kcSay(kcT('enOnly'),'hi-IN'); })
      .then(function(){
        var p = Promise.resolve();
        x.st.forEach(function(s,k){ p = p.then(kcHold).then(function(){ KC.step = k; kcRender(); return kcSay(s, x.stLang); }).then(function(){ return kcWait(150); }); });
        return p;
      })
      .then(function(){ KC.step = x.st.length; if(!x.mi) return null; return x.ok ? kcSay(kcT('care')+x.mi, x.stLang) : kcSay(kcT('care'),'hi-IN').then(function(){ return kcSay(x.mi,'en-IN'); }); });
    };
    return lead.then(kcHold).then(function(){ return kcWait(800); }).then(learn)
    .then(kcHold)
    .then(function(){ kcPhase('watch'); kcVidRestart(); return kcLine('watch', kcT('watch'), L); })
    .then(function(){ return kcWait(kcVidLen()); })
    .then(function(){
      var p = Promise.resolve();
      for(var s=1; s<=it.sets; s++) (function(s){ p = p.then(function(){ return kcRunSet(it,s,c); }); })(s);
      return p;
    })
    .then(function(){ if(KC.tok!==tok) throw 'kc-stop'; });
  }
  function kcRunSet(it,s,c){
    var L = KC.lang==='hi' ? 'hi-IN' : 'en-IN';
    KC.set = s; KC.mode = ''; kcPhase('set');
    return kcHold()
    .then(function(){ return s<=5 && !KCMISS[KCVB+'cl/'+kcVoiceKey()+'/S'+s+'.mp3?v=2'] ? kcLine('set', kcT('set',{s:s,n:it.sets,tg:kcTarget(it)}), L, s) : kcSay(kcT('set',{s:s,n:it.sets,tg:kcTarget(it)}), L); })
    .then(function(){ kcVidRestart(); return kcLine('ready', kcT('ready'), L); })
    .then(function(){
      if(it.kind==='reps'){
        var goal = +it.r || 12, per = Math.max(1.6, Math.min(5, c.sr || 3)) * 1000, sides = c.side ? 2 : 1, p = Promise.resolve();
        for(var sd=0; sd<sides; sd++) (function(sd){
          p = p.then(function(){ KC.mode = 'reps'; KC.goal = goal; KC.rep = 0; KC.sideTxt = sides>1 ? (KC.lang==='hi' ? (sd?'दूसरी साइड':'पहली साइड') : (sd?'side 2':'side 1')) : ''; kcBig();
            return sd ? kcLine('side', kcT('side'), L) : null; });
          for(var r=1; r<=goal; r++) (function(r){
            p = p.then(function(){ return kcWait(per); }).then(function(){ KC.rep = r; kcBig(); buzz('tap'); return r<=20 ? kcLine('num', String(r), L) : kcSay(kcNum(r,KC.lang==='hi'), L); });
          })(r);
        })(sd);
        return p;
      }
      var secs = it.kind==='hold' ? (+it.t || 30) : (+it.m || 10)*60;
      KC.mode = it.kind==='hold' ? 'hold' : 'time'; KC.left = secs; kcBig();
      var start = it.kind==='time' ? kcSay(kcT('cardio',{min:+it.m||10}), L) : Promise.resolve();
      return start.then(function(){ return kcCount(secs, it.kind==='time'); });
    })
    .then(function(){ KC.mode = ''; return kcLine('good', kcT('good',{r:s+KC.i}), L, s+KC.i); })
    .then(function(){
      var last = s>=it.sets, lastEx = KC.i>=KC.items.length-1;
      if(last && lastEx) return;
      var rest = Math.max(15, it.rest || (CAL[it.id]||{}).rest || 45);
      var nx = last ? kcT('nextEx',{name:kcEx(KC.items[KC.i+1].id).n}) : kcT('nextSet',{s:s+1});
      KC.phase = 'rest'; KC.left = rest; kcRender();
      return (KCMISS[KCVB+'cl/'+kcVoiceKey()+'/'+KCL.rest+'.mp3?v=2']===undefined ? kcLine('rest', kcT('rest',{sec:KC.lang==='hi'?kcNum(rest,1)+'':rest,nx:nx}), L) : kcSay(kcT('rest',{sec:KC.lang==='hi'?kcNum(rest,1)+'':rest,nx:nx}), L)).then(function(){ return kcCount(KC.left, false, true); });
    });
  }
  /* counts down KC.left, speaking at halfway, the last 10 s and 3-2-1 */
  function kcCount(secs,long,rest){
    var L = KC.lang==='hi' ? 'hi-IN' : 'en-IN', said = {};
    KC.left = Math.min(KC.left, secs);
    function tick(){
      if(KC.left<=0) return Promise.resolve();
      return kcWait(1000).then(function(){
        if(KC.skipRest && rest){ KC.skipRest = false; KC.left = 0; kcBig(); return; }
        KC.left--; kcBig(); var t = KC.left, say = null, key = '';
        if(long && t>0 && t%300===0) say = kcT('minLeft',{min:t/60});
        else if(!rest && !long && secs>=20 && t===Math.floor(secs/2) && !said.h){ said.h = 1; say = kcT('half'); key = 'half'; }
        else if(!rest && secs>=20 && t===10){ say = kcT('last'); key = 'last'; }
        else if(t>0 && t<=3){ say = String(t); key = 'num'; }
        if(say){ var w = key ? kcLine(key,say,L) : kcSay(say,L); return (t<=3 ? Promise.resolve() : w).then(tick); }
        return tick();
      });
    }
    return tick();
  }
  function kcLoop(){
    if(!KC) return;
    var tok = KC.tok;
    kcRunEx().then(function(){
      if(!KC || KC.tok!==tok) return;
      if(KC.i < KC.items.length-1){ KC.i++; kcLoop(); }
      else kcFinish();
    }).catch(function(e){ if(e!=='kc-stop') console.warn(e); });
  }
  /* jump to another exercise (or restart this one) */
  function kcGo(i){
    if(!KC) return;
    KC.tok++; kcHush(); KC.paused = false; KC.skipRest = false;
    KC.i = Math.max(0, Math.min(KC.items.length-1, i));
    kcLoop();
  }
  function kcFinish(){
    var t = todayKey(), lg = logOf(t); lg.wo = 1; lsSet(S);
    KC.phase = 'done';
    var hi = KC.lang==='hi', mins = Math.max(1, Math.round((Date.now()-KC.start)/60000));
    $('kc').innerHTML = '<div class="kc-done"><div class="kc-trophy" aria-hidden="true">🏆</div><h2>'+(hi?'वर्कआउट पूरा!':'Workout done!')+'</h2>'+
      '<p>'+KC.items.length+(hi?' एक्सरसाइज़ · ':' exercises · ')+mins+(hi?' मिनट':' min')+'</p>'+
      '<button type="button" class="kc-b main" data-kc="quit">'+(hi?'बंद करें':'Close')+'</button></div>';
    snd('win'); buzz('ok'); if(typeof kConfetti==='function') setTimeout(function(){ kConfetti($('kc')); },200);
    var nm = (S && S.name) ? String(S.name).split(' ')[0] : '';
    KC.tok++; var tk = KC.tok; kcLine('end', kcT('end',{name:nm}), hi?'hi-IN':'en-IN').catch(function(){});
    renderHome(); if(typeof renderToday==='function' && typeof curR!=='undefined' && curR) renderToday(S,curR);
  }
  function kcOpen(){
    if(!S){ toast('Make your plan first.'); return; }
    var items = (typeof gwItems==='function') ? gwItems() : [];
    if(!items.length){ toast(kcPref().lang==='hi' ? 'आज आराम का दिन है। कल का वर्कआउट कल यहाँ मिलेगा।' : 'Today is a rest day. Come back tomorrow for your next workout.'); return; }
    kcVoices();
    /* unlock audio on this tap so the recordings can play later (iPhone needs this) */
    try{ KCAUD = KCAUD || new Audio(); KCAUD.src = 'data:audio/mp3;base64,SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjU4Ljc2LjEwMAAAAAAAAAAAAAAA//tQAAAAAAAAAAAAAAAAAAAAAAAASW5mbwAAAA8AAAACAAABIADAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDV1dXV1dXV1dXV1dXV1dXV1dXV1dXV1dXV6urq6urq6urq6urq6urq6urq6urq6urq6v////////////////////////////////8AAAAATGF2YzU4LjEzAAAAAAAAAAAAAAAAJAAAAAAAAAAAASDs90hvAAAAAAAAAAAAAAAAAAAA//sQZAAP8AAAaQAAAAgAAA0gAAABAAABpAAAACAAADSAAAAETEFNRTMuMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV'; var up = KCAUD.play(); if(up && up.then) up.then(function(){ try{ KCAUD.pause(); }catch(e){} }).catch(function(){}); }catch(e){}
    var pr = kcPref();
    KC = {items:items, i:0, tok:1, g:fg(), lang:pr.lang, phase:'learn', step:-1, set:1, paused:false, start:Date.now(), cap:''};
    var el = $('kc'); if(!el){ el = document.createElement('div'); el.id = 'kc'; el.className = 'kc'; el.setAttribute('role','dialog'); el.setAttribute('aria-modal','true'); el.setAttribute('aria-label','KDN Coach'); document.body.appendChild(el); }
    el.hidden = false; document.documentElement.classList.add('hlock');
    requestAnimationFrame(function(){ el.classList.add('open'); });
    if(typeof gwWake==='function') gwWake(true);
    clearInterval(kcOpen.p); kcOpen.p = setInterval(function(){ var f = $('kc-ph'); if(f) f.classList.toggle('alt'); },1400);
    kcRender();
    /* a short pause lets the phone load its voices */
    setTimeout(function(){ if(KC) kcLoop(); }, 600);
  }
  function kcClose(){
    if(KC) KC.tok++; kcHush(); KC = null; clearInterval(kcOpen.p);
    if(typeof gwWake==='function') gwWake(false);
    var el = $('kc'); if(el){ el.classList.remove('open'); setTimeout(function(){ el.hidden = true; el.innerHTML = ''; },200); }
    document.documentElement.classList.remove('hlock');
  }
  document.addEventListener('click',function(ev){
    var o = ev.target.closest && ev.target.closest('[data-coach]'); if(o){ kcOpen(); return; }
    var b = ev.target.closest && ev.target.closest('[data-kc]'); if(!b || !KC && b.getAttribute('data-kc')!=='quit') return;
    var a = b.getAttribute('data-kc'), pr = kcPref();
    if(a==='quit') kcClose();
    else if(a==='pause'){ KC.paused = !KC.paused; if(KC.paused) kcHush(); var v = $('kc-vid'); if(v) try{ KC.paused ? v.pause() : v.play(); }catch(e){} kcRender(); }
    else if(a==='next') kcGo(KC.i+1 < KC.items.length ? KC.i+1 : KC.i);
    else if(a==='prev') kcGo(KC.i-1);
    else if(a==='skiprest'){ KC.skipRest = true; kcHush(); }
    else if(a==='lang'){ pr.lang = pr.lang==='hi' ? 'en' : 'hi'; kcPrefSet(pr); KC.lang = pr.lang; kcGo(KC.i); }
    else if(a==='mute'){ pr.mute = pr.mute ? 0 : 1; kcPrefSet(pr); if(pr.mute){ kcHush(); kcRender(); } else kcGo(KC.i); /* on: the coach starts this exercise again from the beginning */ }
  });
  /* ==== KDN COACH END ==== */
