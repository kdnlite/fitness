  /* ==== GUIDED WORKOUT: COACH VOICE ON / OFF ====
     A "Coach voice" switch in the guided workout. On: each exercise's real recording plays from the start as soon as the
     exercise appears (and straight away when you switch it on). Off: silence. English/Hindi chip. Remembered on this phone.
     Exercises without a recording yet are read by the phone voice. Between exercises the recorded "next exercise" line plays. */
  var GVKEY = 'kdn.gwv.v1', GV = {aud:null, cur:'', said:''};
  function gvPref(){ try{ var o = JSON.parse(localStorage.getItem(GVKEY)||'null'); if(o) return o; }catch(e){} return {on:0, lang:kcPref().lang||'en'}; }
  function gvSave(o){ try{ localStorage.setItem(GVKEY,JSON.stringify(o)); }catch(e){} }
  function gvVoice(){ return (gvPref().lang==='hi'?'hi':'en')+'-'+(fg()==='f'?'f':'m'); }
  function gvUrl(id){
    var r = typeof KCVM!=='undefined' && KCVM[id]; if(!r) return '';
    if(!r[0] && !r[1] && r[2]) return KCVB+'ex-x/'+gvVoice()+'/X'+('00'+r[2]).slice(-3)+'.mp3?v=3';
    var fm = fg()==='f', n = fm ? (r[1]||r[0]) : (r[0]||r[1]), set = fm ? (r[1]?'ex-f':'ex-m') : (r[0]?'ex-m':'ex-f');
    return KCVB+set+'/'+gvVoice()+'/'+(set==='ex-f'?'F':'M')+('000'+n).slice(-4)+'.mp3?v=2';
  }
  function gvStop(){ try{ if(GV.aud){ GV.aud.pause(); } }catch(e){} try{ if(window.speechSynthesis) speechSynthesis.cancel(); }catch(e){} GV.playing = 0; gvBtn(); }
  function gvPlay(url,fallbackText){
    gvStop(); if(!gvPref().on) return;
    var a = GV.aud || (GV.aud = new Audio()); a.src = url; a.currentTime = 0; GV.playing = 1; gvBtn();
    a.onended = function(){ GV.playing = 0; gvBtn(); };
    a.onerror = function(){ GV.playing = 0; gvBtn(); if(fallbackText) gvSay(fallbackText); };
    var p = a.play(); if(p && p.catch) p.catch(function(){ GV.playing = 0; gvBtn(); });
  }
  function gvSay(t){
    try{ var ss = window.speechSynthesis; if(!ss || !t) return; ss.cancel(); var u = new SpeechSynthesisUtterance(t); u.lang = gvPref().lang==='hi' ? 'hi-IN' : 'en-IN'; u.rate = .95;
      u.onend = function(){ GV.playing = 0; gvBtn(); }; GV.playing = 1; gvBtn(); ss.speak(u); }catch(e){}
  }
  function gvExText(id){ var e = EXS[id]; return e ? e.n+'. '+(e.st||[]).join(' ')+(e.mi?' Avoid: '+e.mi:'') : ''; }
  function gvPlayEx(id){
    var u = gvUrl(id);
    if(u) gvPlay(u, gvExText(id)); else { gvStop(); gvSay(gvExText(id)); }
  }
  function gvBtn(){
    var b = document.querySelector('#gw .gv-sw'); if(!b) return; var on = !!gvPref().on;
    b.classList.toggle('on',on); b.setAttribute('aria-pressed',on);
    b.querySelector('b').textContent = on ? (GV.playing ? 'Coach speaking' : 'Coach voice on') : 'Coach voice off';
  }
  function gvBar(){
    var pr = gvPref(), on = !!pr.on;
    return '<div class="gv-bar"><button type="button" class="gv-sw'+(on?' on':'')+'" data-gv="tog" aria-pressed="'+on+'"><i aria-hidden="true">🎧</i><b>'+(on?'Coach voice on':'Coach voice off')+'</b><span class="gv-knob" aria-hidden="true"></span></button>'
      +'<button type="button" class="gv-chip" data-gv="lang" aria-label="Voice language">'+(pr.lang==='hi'?'हिं':'EN')+'</button>'
      +'<button type="button" class="gv-chip" data-gv="again" aria-label="Play from the start"'+(on?'':' hidden')+'>↻</button></div>';
  }
  var _gwRenderGV = gwRender; gwRender = function(){
    _gwRenderGV();
    var s = gwSt(), el = $('gw'); if(!s || !el) return;
    if(s.phase==='done'){ gvStop(); GV.cur = ''; return; }
    var top = el.querySelector('.gw-top'); if(top && !el.querySelector('.gv-bar')) top.insertAdjacentHTML('afterend', gvBar());
    gvBtn();
    if(!gvPref().on) return;
    var it = gwCur();
    if(s.phase==='rest'){
      var nx = s.restNext; /* moving on to a new exercise: the recorded "next exercise" line */
      if(nx && nx.set===1 && GV.said!==s.i+':'+nx.it.id){ GV.said = s.i+':'+nx.it.id; gvPlay(KCVB+'cl/'+gvVoice()+'/'+(s.i===s.items.length-1?'CL03':'CL01')+'.mp3?v=2'); }
      return;
    }
    var key = s.i+':'+it.id;
    if(GV.cur!==key){ GV.cur = key; gvPlayEx(it.id); }
  };
  var _gwCloseGV = gwClose; gwClose = function(){ gvStop(); GV.cur = ''; GV.said = ''; _gwCloseGV(); };
  var _gwOpenGV = gwOpen; gwOpen = function(){ GV.cur = ''; GV.said = ''; /* unlock audio on this tap (iPhone) */ try{ GV.aud = GV.aud || new Audio(); }catch(e){} _gwOpenGV(); };
  document.addEventListener('click',function(ev){
    var b = ev.target.closest && ev.target.closest('#gw [data-gv]'); if(!b) return;
    var a = b.getAttribute('data-gv'), pr = gvPref(), s = gwSt(); if(!s) return;
    if(a==='tog'){ pr.on = pr.on ? 0 : 1; gvSave(pr);
      if(pr.on){ var it = gwCur(); GV.cur = s.i+':'+it.id; gvPlayEx(it.id); } else gvStop();
      var ag = document.querySelector('#gw [data-gv=again]'); if(ag) ag.hidden = !pr.on; gvBtn(); return; }
    if(a==='lang'){ pr.lang = pr.lang==='hi' ? 'en' : 'hi'; gvSave(pr); b.textContent = pr.lang==='hi' ? 'हिं' : 'EN'; if(pr.on && s.phase!=='rest'){ var it2 = gwCur(); gvPlayEx(it2.id); } return; }
    if(a==='again'){ if(s.phase!=='rest'){ var it3 = gwCur(); gvPlayEx(it3.id); } return; }
  });
  /* ==== END guided workout voice ==== */
