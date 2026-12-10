  /* ==== Gym Manager: exercise and diet library, and plans sent to a member's app ====
     The owner or a trainer opens Training > Exercises and diets, picks exercises (female or male photos) and dishes,
     and assigns them to a member. The plan is saved on the member here and, when the gym has a gym code, sent to the
     KDN server under a random per-member link. The member opens that link once in the KDN Fitness app; after that the
     app shows "From your gym" at the top of Workout and Diet and refreshes it. ==== */
  var TLMEAL = [['b','Breakfast'],['l','Lunch'],['d','Dinner'],['s','Snacks']];
  function tlSt(){ return gS.x.tl || (gS.x.tl = {seg:'ex', g:'f', mu:'all', q:'', diet:'all', cat:'b', n:40, sel:{}, dsel:{}, mid:''}); }
  function tlPh(id,g){
    if(g==='f' && typeof EXPHF!=='undefined' && EXPHF[id]) return ['assets/ex/'+id+'-f-start.webp?v='+EXPHF[id],'assets/ex/'+id+'-f-end.webp?v='+EXPHF[id]];
    if(typeof EXPH!=='undefined' && EXPH[id]) return ['assets/ex/'+id+'-start.webp?v='+EXPH[id],'assets/ex/'+id+'-end.webp?v='+EXPH[id]];
    return null;
  }
  function tlThumb(id,g){ var p = tlPh(id,g); if(p) return '<img src="'+p[1]+'" alt="" loading="lazy" decoding="async">'; var f = (typeof figs==='function') ? figs(id,g) : []; return f[1]||f[0]||''; }
  function tlRx(id){ var c = (typeof CAL!=='undefined' && CAL[id]) || {}; return c.k==='time' ? {m:10} : c.k==='hold' ? {s:3,t:30} : {s:3,r:12}; }
  function tlRxTxt(it){ return it.m ? it.m+' min' : it.t ? (it.s||3)+' × '+it.t+' s' : (it.s||3)+' × '+(it.r||12); }
  function tlExIds(){
    var st = tlSt(), q = st.q.trim().toLowerCase();
    return Object.keys(EXS).filter(function(id){ var e = EXS[id]; if(st.mu!=='all' && e.mu!==st.mu) return false; if(q && (e.n+' '+e.mu+' '+e.m).toLowerCase().indexOf(q)<0) return false; return true; })
      .sort(function(a,b){ var pa = tlPh(a,st.g)?0:1, pb = tlPh(b,st.g)?0:1; return pa-pb || MUS.indexOf(EXS[a].mu)-MUS.indexOf(EXS[b].mu) || (EXS[a].n<EXS[b].n?-1:1); });
  }
  function tlDishes(){
    var st = tlSt(), q = st.q.trim().toLowerCase();
    return DISHES.filter(function(x){ if(x.cat!==st.cat) return false; if(st.diet==='vegan' && x.d!=='v') return false; if(st.diet==='veg' && x.d==='n') return false; if(st.diet==='nonveg' && x.d!=='n') return false; if(q && x.n.toLowerCase().indexOf(q)<0) return false; return true; })
      .sort(function(a,b){ return (DPH[a.id]?0:1)-(DPH[b.id]?0:1); });
  }
  function tlSelN(){ var st = tlSt(), d = 0; Object.keys(st.dsel).forEach(function(k){ d += st.dsel[k] ? 1 : 0; }); return {ex:Object.keys(st.sel).filter(function(k){ return st.sel[k]; }).length, di:d}; }
  function tlChips(act,list,cur){ return '<div class="gchips tlchips">'+list.map(function(x){ var on = String(cur)===String(x[0]); return '<button type="button" class="'+(on?'on':'')+'" aria-pressed="'+on+'" data-g="'+act+'" data-v="'+x[0]+'">'+esc(x[1])+'</button>'; }).join('')+'</div>'; }
  function tlHtml(){
    var st = tlSt(), h = gSub('Exercises and diets','more'), m = st.mid ? gFind('members',st.mid) : null;
    h += '<div class="ghead2"><h3>Exercises and diets</h3><p>Every exercise with female and male photos, and every dish. Pick what a member should do and eat, and send it straight to their KDN Fitness app.</p></div>';
    if(m) h += '<div class="tlfor">'+gAvatar(m,'sm')+'<span>Choosing for <b>'+esc(m.name)+'</b></span><button type="button" class="glink" data-g="x-tlfor" data-id="">Change</button></div>';
    h += '<div class="gseg three" role="tablist">'+[['ex','Exercises'],['di','Diets'],['pl','Member plans']].map(function(x){ return '<button type="button" role="tab" aria-selected="'+(st.seg===x[0])+'" class="'+(st.seg===x[0]?'on':'')+'" data-g="x-tlseg" data-v="'+x[0]+'">'+x[1]+'</button>'; }).join('')+'</div>';
    if(st.seg==='pl') return h + tlPlansHtml();
    h += '<label class="gsearch"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6"/><path d="M20 20l-4-4"/></svg><input id="tl-q" type="search" placeholder="'+(st.seg==='ex'?'Search exercises…':'Search dishes…')+'" value="'+esc(st.q)+'" autocomplete="off"></label>';
    if(st.seg==='ex'){
      h += tlChips('x-tlg',[['f','Female photos'],['m','Male photos']],st.g);
      h += tlChips('x-tlmu',[['all','All']].concat(MUS.map(function(x){ return [x,x]; })),st.mu);
    } else {
      h += tlChips('x-tldiet',[['all','All'],['vegan','Vegan'],['veg','Veg'],['nonveg','Non-veg']],st.diet);
      h += tlChips('x-tlcat',TLMEAL,st.cat);
    }
    h += '<div id="tl-list">'+tlListHtml()+'</div>';
    var n = tlSelN();
    if(n.ex || n.di) h += '<div class="tlbar"><span><b>'+(n.ex?n.ex+' exercise'+(n.ex===1?'':'s'):'')+(n.ex&&n.di?' · ':'')+(n.di?n.di+' dish'+(n.di===1?'':'es'):'')+'</b><small>selected</small></span><button type="button" class="glink" data-g="x-tlclear">Clear</button><button type="button" class="gbtn gold" data-g="x-tlassign">'+(m?'Add to '+esc(m.name.split(' ')[0])+'’s plan':'Assign to a member')+'</button></div>';
    return h;
  }
  function tlListHtml(){
    var st = tlSt();
    if(st.seg==='ex'){
      var ids = tlExIds(), shown = ids.slice(0,st.n);
      var h = '<p class="ghint">'+ids.length+' exercises · tap to select</p><div class="tlgrid">'+shown.map(function(id){ var e = EXS[id], on = !!st.sel[id];
        return '<button type="button" class="tlcard'+(on?' on':'')+'" data-g="x-tlpick" data-id="'+id+'" aria-pressed="'+on+'"><span class="tlimg">'+tlThumb(id,st.g)+'<i class="tlck" aria-hidden="true">✓</i></span><b>'+esc(e.n)+'</b><small>'+esc(e.mu)+' · '+tlRxTxt(tlRx(id))+'</small></button>'; }).join('')+'</div>';
      if(ids.length>shown.length) h += '<button type="button" class="gbtn ghost wide" data-g="x-tlmore">Show more ('+(ids.length-shown.length)+' left)</button>';
      return h;
    }
    var L = tlDishes();
    return '<p class="ghint">'+L.length+' dishes · tap to select</p><div class="tlgrid">'+L.map(function(x){ var on = !!st.dsel[x.cat+':'+x.id];
      return '<button type="button" class="tlcard'+(on?' on':'')+'" data-g="x-tldish" data-id="'+x.cat+':'+x.id+'" aria-pressed="'+on+'"><span class="tlimg">'+(typeof dishPic==='function'?dishPic(x):'')+'<i class="tlck" aria-hidden="true">✓</i></span><b>'+esc(x.n)+'</b><small>'+DIETN[x.d]+' · '+x.k+' kcal · '+x.p+' g protein</small></button>'; }).join('')+'</div>';
  }
  function tlPlansHtml(){
    var ms = G.members.filter(function(m){ return m.tp && ((m.tp.ex||[]).length || tlDietN(m.tp)); });
    var h = '<p class="ghint">Members who have exercises or a diet from you. Open one to change it or send it again.</p>';
    if(!ms.length) return h+'<div class="gcard dark"><p class="ghint">No plans yet. Pick exercises or dishes, then tap “Assign to a member”.</p></div>';
    return h+'<div class="gsheet">'+ms.map(function(m){ var t = m.tp; return '<button type="button" class="grow2" data-g="x-tlview" data-id="'+m.id+'">'+gAvatar(m,'sm')+'<span class="gn"><b>'+esc(m.name)+'</b><small>'+(t.ex||[]).length+' exercises · '+tlDietN(t)+' dishes · '+(t.sent?'sent to app':'not sent yet')+'</small></span><i>›</i></button>'; }).join('')+'</div>';
  }
  function tlDietN(t){ var n = 0; TLMEAL.forEach(function(x){ n += ((t.diet||{})[x[0]]||[]).length; }); return n; }
  function tlAssignHtml(){
    var st = tlSt(), q = (st.mq||'').toLowerCase(), list = G.members.filter(function(m){ return !q || (m.name+' '+(m.mobile||'')+' '+m.no).toLowerCase().indexOf(q)>=0; }).slice(0,60);
    var h = gXHead('Choose a member')+'<div class="govb"><label class="gsearch"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6"/><path d="M20 20l-4-4"/></svg><input id="tl-mq" type="search" placeholder="Search name, mobile or number…" value="'+esc(st.mq||'')+'" autocomplete="off"></label><div class="gsheet" id="tl-mlist">';
    h += list.map(function(m){ return '<button type="button" class="grow2" data-g="x-tlto" data-id="'+m.id+'">'+gAvatar(m,'sm')+'<span class="gn"><b>'+esc(m.name)+'</b><small>No. '+m.no+(m.mobile?' · '+esc(m.mobile):'')+(m.tp?' · has a plan':'')+'</small></span><i>›</i></button>'; }).join('') || '<p class="ghint">No member found.</p>';
    return h+'</div></div>';
  }
  function tlTok(m){ if(!m.ptok){ var a = new Uint8Array(10); crypto.getRandomValues(a); m.ptok = Array.prototype.map.call(a,function(x){ return 'abcdefghijkmnpqrstuvwxyz23456789'.charAt(x%32); }).join('')+'k'; gSave(); } return m.ptok; }
  function tlLink(m){ return 'https://kdnfitness.com/?gp='+encodeURIComponent((G.gym.code||'')+'.'+tlTok(m)); }
  function tlAddSel(m){
    var st = tlSt(), t = m.tp || (m.tp = {ex:[], diet:{b:[],l:[],d:[],s:[]}, note:'', days:''});
    Object.keys(st.sel).forEach(function(id){ if(st.sel[id] && !t.ex.some(function(x){ return x.id===id; })){ var rx = tlRx(id); rx.id = id; t.ex.push(rx); } });
    Object.keys(st.dsel).forEach(function(k){ if(!st.dsel[k]) return; var c = k.split(':')[0], id = k.split(':')[1]; t.diet[c] = t.diet[c]||[]; if(t.diet[c].indexOf(id)<0) t.diet[c].push(id); });
    t.at = Date.now(); t.sent = false; st.sel = {}; st.dsel = {}; gSave();
  }
  function tlPlanHtml(id){
    var m = gFind('members',id); if(!m) return gXHead('Plan')+'<div class="govb"></div>';
    var t = m.tp || {ex:[], diet:{}}, g = (m.prof && m.prof.gender==='female') ? 'f' : (m.gender==='female'||m.gender==='f') ? 'f' : 'm';
    var h = gXHead('Plan for '+esc(m.name))+'<div class="govb">';
    h += '<div class="gcard dark"><div class="grh"><h4>Exercises ('+(t.ex||[]).length+')</h4><button type="button" class="glink" data-g="x-tladd" data-id="'+m.id+'" data-v="ex">+ Add</button></div>';
    h += (t.ex||[]).length ? (t.ex||[]).map(function(it,i){ var e = EXS[it.id]; if(!e) return ''; return '<div class="tlrow"><span class="tlth">'+tlThumb(it.id,g)+'</span><span class="gn"><b>'+esc(e.n)+'</b><small>'+esc(e.mu)+'</small></span><span class="tlrx"><button type="button" class="giconb sm" data-g="x-tlrx" data-id="'+m.id+'" data-v="'+i+':-1" aria-label="Fewer">−</button><b>'+tlRxTxt(it)+'</b><button type="button" class="giconb sm" data-g="x-tlrx" data-id="'+m.id+'" data-v="'+i+':1" aria-label="More">+</button></span><button type="button" class="giconb sm" data-g="x-tldel" data-id="'+m.id+'" data-v="ex:'+i+'" aria-label="Remove">×</button></div>'; }).join('') : '<p class="ghint">No exercises yet.</p>';
    h += '</div><div class="gcard dark"><div class="grh"><h4>Diet ('+tlDietN(t)+' dishes)</h4><button type="button" class="glink" data-g="x-tladd" data-id="'+m.id+'" data-v="di">+ Add</button></div>';
    var any = false;
    TLMEAL.forEach(function(ml){ var L = (t.diet||{})[ml[0]]||[]; if(!L.length) return; any = true; h += '<h5 class="tlmh">'+ml[1]+'</h5>'+L.map(function(did,i){ var x = DISHMAP[did]; if(!x) return ''; return '<div class="tlrow"><span class="tlth">'+(typeof dishPic==='function'?dishPic(x):'')+'</span><span class="gn"><b>'+esc(x.n)+'</b><small>'+x.k+' kcal · '+x.p+' g protein</small></span><button type="button" class="giconb sm" data-g="x-tldel" data-id="'+m.id+'" data-v="'+ml[0]+':'+i+'" aria-label="Remove">×</button></div>'; }).join(''); });
    if(!any) h += '<p class="ghint">No dishes yet.</p>';
    h += '</div><div class="gcard dark"><label class="gl" for="tl-days">Training days</label><input class="gin" id="tl-days" placeholder="e.g. Mon, Wed, Fri" value="'+esc(t.days||'')+'"><label class="gl" for="tl-note">Note for the member</label><textarea class="gin" id="tl-note" rows="3" placeholder="e.g. Warm up 5 minutes first. Drink 3 litres of water.">'+esc(t.note||'')+'</textarea></div>';
    h += '<button type="button" class="gbtn gold wide" data-g="x-tlsend" data-id="'+m.id+'">'+(t.sent?'Send the changes to their app':'Send to their KDN app')+'</button>';
    if(t.sent && G.gym.code) h += '<div class="gcard dark tlsent"><p class="ghint">Sent. If '+esc(m.name.split(' ')[0])+' has not opened it yet, share this link once. After that the app updates by itself.</p><div class="gtwo"><a class="gbtn ghost" href="'+gWa(m,'Hello '+m.name+', your workout and diet from '+G.gym.name+' are ready in the KDN Fitness app. Open this link once on your phone: '+tlLink(m))+'" target="_blank" rel="noopener">Share on WhatsApp</a><button type="button" class="gbtn ghost" data-g="x-tlcopy" data-id="'+m.id+'">Copy link</button></div></div>';
    if(!G.gym.code) h += '<p class="ghint">To send plans to members’ apps, first get your gym code in Gym code and join requests. The plan is saved here either way.</p>';
    h += '<button type="button" class="gbtn ghost wide" data-g="x-tlclr" data-id="'+m.id+'">Remove this plan</button>';
    return h+'</div>';
  }
  function tlSaveNote(m){ var d = $('tl-days'), n = $('tl-note'); if(m.tp){ if(d) m.tp.days = d.value.trim().slice(0,60); if(n) m.tp.note = n.value.trim().slice(0,600); } }
  function tlData(m){ var t = m.tp; return {gym:G.gym.name||'', by:'', ex:t.ex||[], diet:t.diet||{}, note:t.note||'', days:t.days||'', at:t.at||Date.now()}; }
  function tlSend(m,b){
    tlSaveNote(m); gSave();
    if(!G.gym.code){ toast('Saved. Get your gym code first to send it to the member’s app.'); gRender(); return; }
    if(b) b.disabled = true;
    jPost({a:'plan-set',code:G.gym.code,key:jKey(),tok:tlTok(m),name:m.name,data:tlData(m)}).then(function(r){
      if(b) b.disabled = false;
      if(r.ok){ m.tp.sent = true; m.tp.sentAt = Date.now(); gSave(); toast('Sent to '+m.name+'’s app.'); gRender(); }
      else toast(r.error==='not owner' ? 'This gym code is not linked to this device. Save your gym code again.' : (r.error||'Could not send.'));
    }).catch(function(){ if(b) b.disabled = false; toast('No internet. Connect and try again.'); });
  }
  function tlAct(a,b,id,v){
    if(a.indexOf('x-tl')!==0) return false;
    var st = tlSt(), m;
    if(a==='x-tlseg'){ st.seg = v; st.q = ''; st.n = 40; gRender(); return true; }
    if(a==='x-tlg'){ st.g = v; gRender(); return true; }
    if(a==='x-tlmu'){ st.mu = v; st.n = 40; gRender(); return true; }
    if(a==='x-tldiet'){ st.diet = v; gRender(); return true; }
    if(a==='x-tlcat'){ st.cat = v; gRender(); return true; }
    if(a==='x-tlmore'){ st.n += 40; var l = $('tl-list'); if(l) l.innerHTML = tlListHtml(); return true; }
    if(a==='x-tlpick'){ st.sel[id] = !st.sel[id]; gKeep(gRender); return true; }
    if(a==='x-tldish'){ st.dsel[id] = !st.dsel[id]; gKeep(gRender); return true; }
    if(a==='x-tlclear'){ st.sel = {}; st.dsel = {}; gKeep(gRender); return true; }
    if(a==='x-tlfor'){ st.mid = id||''; gRender(); return true; }
    if(a==='x-tlassign'){
      if(st.mid && (m = gFind('members',st.mid))){ tlAddSel(m); gS.ov = {type:'x',page:'tl-plan',id:m.id}; gRender(); return true; }
      if(!G.members.length){ toast('Add a member first.'); return true; }
      st.mq = ''; gS.ov = {type:'x',page:'tl-assign',id:''}; gRender(); return true;
    }
    if(a==='x-tlto'){ m = gFind('members',id); if(!m) return true; tlAddSel(m); st.mid = m.id; gS.ov = {type:'x',page:'tl-plan',id:m.id}; gRender(); toast('Added to '+m.name+'’s plan.'); return true; }
    if(a==='x-tlview' || a==='x-tlmem'){ m = gFind('members',id); if(!m) return true; st.mid = m.id; if(!m.tp && a==='x-tlmem'){ gS.ov = null; gS.tab = 'tlib'; gRender(); window.scrollTo(0,0); toast('Pick exercises or dishes for '+m.name+'.'); return true; } gS.ov = {type:'x',page:'tl-plan',id:m.id}; gRender(); return true; }
    if(a==='x-tladd'){ m = gFind('members',id); if(m){ tlSaveNote(m); gSave(); st.mid = m.id; st.seg = v==='di' ? 'di' : 'ex'; } gS.ov = null; gS.tab = 'tlib'; gRender(); window.scrollTo(0,0); return true; }
    if(a==='x-tlrx'){ m = gFind('members',id); if(!m||!m.tp) return true; tlSaveNote(m); var p = v.split(':'), it = m.tp.ex[+p[0]], d = +p[1]; if(!it) return true;
      if(it.m) it.m = Math.max(1, it.m+d*5); else if(it.t) it.t = Math.max(10, it.t+d*10); else it.r = Math.max(1,(it.r||12)+d*2);
      m.tp.sent = false; gSave(); gRender(); return true; }
    if(a==='x-tldel'){ m = gFind('members',id); if(!m||!m.tp) return true; tlSaveNote(m); var q = v.split(':'); if(q[0]==='ex') m.tp.ex.splice(+q[1],1); else if(m.tp.diet[q[0]]) m.tp.diet[q[0]].splice(+q[1],1); m.tp.sent = false; gSave(); gRender(); return true; }
    if(a==='x-tlsend'){ m = gFind('members',id); if(m) tlSend(m,b); return true; }
    if(a==='x-tlcopy'){ m = gFind('members',id); if(m) kCopy(tlLink(m)); return true; }
    if(a==='x-tlclr'){ m = gFind('members',id); if(!m) return true; if(!confirm('Remove '+m.name+'’s exercises and diet?')) return true;
      var had = m.tp && m.tp.sent && G.gym.code; m.tp = null; gSave(); gS.ov = null; gRender();
      if(had) jPost({a:'plan-del',code:G.gym.code,key:jKey(),tok:tlTok(m)}).catch(function(){}); toast('Plan removed.'); return true; }
    return true;
  }
  $('gymroot').addEventListener('input',function(ev){
    var t = ev.target;
    if(t.id==='tl-q'){ var st = tlSt(); st.q = t.value; st.n = 40; var l = $('tl-list'); if(l) l.innerHTML = tlListHtml(); }
    if(t.id==='tl-mq'){ tlSt().mq = t.value; var ml = $('tl-mlist'); if(ml){ var tmp = document.createElement('div'); tmp.innerHTML = tlAssignHtml(); var nl = tmp.querySelector('#tl-mlist'); if(nl) ml.innerHTML = nl.innerHTML; } }
  });

  /* ---- member app: "From your gym" in Workout and Diet ---- */
  var GPKEY = 'kdn.gp.v1';
  function gpGet(){ try{ return JSON.parse(localStorage.getItem(GPKEY)||'null'); }catch(e){ return null; } }
  function gpSet(o){ try{ if(o) localStorage.setItem(GPKEY,JSON.stringify(o)); else localStorage.removeItem(GPKEY); }catch(e){} }
  function gpParse(s){ s = String(s||'').trim(); var m = s.match(/gp=([A-Za-z0-9]+)\.([a-z0-9]{10,24})/) || s.match(/^([A-Za-z0-9]{4,14})\.([a-z0-9]{10,24})$/); return m ? {code:m[1].toUpperCase(), tok:m[2]} : null; }
  function gpLoad(force){
    var o = gpGet(); if(!o || !o.code) return;
    if(!force && o.fetched && Date.now()-o.fetched < 30*60000) return;
    fetch(JAPI,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({a:'plan-get',code:o.code,tok:o.tok})}).then(function(r){ return r.json(); }).then(function(r){
      var c = gpGet() || o; c.fetched = Date.now();
      if(r.ok){ c.gym = r.gym; c.name = r.name; c.data = r.data; c.at = r.at; c.err = ''; } else { c.err = r.error||''; if(r.gone){ c.data = null; } }
      gpSet(c); gpPaint();
    }).catch(function(){});
  }
  function gpExHtml(){
    var o = gpGet(); if(!o || !o.data || !(o.data.ex||[]).length) return '';
    var d = o.data;
    return '<div class="gpcard"><div class="gph"><span class="gpbadge">From your gym</span><b>'+esc(o.gym||'Your gym')+'</b><small>'+(d.days?'Train on '+esc(d.days)+' · ':'')+d.ex.length+' exercises</small></div>'+(d.note?'<p class="gpnote">'+esc(d.note)+'</p>':'')+
      d.ex.filter(function(it){ return EXS[it.id]; }).map(function(it){ return exItem(it.id,it,false); }).join('')+'</div>';
  }
  function gpDietHtml(){
    var o = gpGet(); if(!o || !o.data) return ''; var d = o.data, any = false, h = '';
    TLMEAL.forEach(function(ml){ var L = ((d.diet||{})[ml[0]]||[]).filter(function(id){ return DISHMAP[id]; }); if(!L.length) return; any = true; h += '<h4 class="gpmeal">'+ml[1]+'</h4>'+L.map(function(id){ return dishCard(DISHMAP[id]); }).join(''); });
    if(!any) return '';
    return '<div class="gpcard"><div class="gph"><span class="gpbadge">From your gym</span><b>'+esc(o.gym||'Your gym')+'</b><small>Diet chosen for you by your trainer</small></div>'+(d.note?'<p class="gpnote">'+esc(d.note)+'</p>':'')+h+'</div>';
  }
  function gpPaint(){ var a = $('gp-ex'); if(a) a.innerHTML = gpExHtml(); var b = $('gp-diet'); if(b) b.innerHTML = gpDietHtml(); }
  (function(){
    var p = gpParse(location.search);
    if(p){ var o = gpGet(); if(!o || o.code!==p.code || o.tok!==p.tok){ gpSet({code:p.code, tok:p.tok}); } try{ history.replaceState(null,'',location.pathname+location.hash); }catch(e){} setTimeout(function(){ gpLoad(true); if(typeof toast==='function') toast('Linked to your gym. Your workout and diet from the gym are in Workout and Diet.'); },800); }
    else setTimeout(function(){ gpLoad(false); },1500);
    document.addEventListener('visibilitychange',function(){ if(!document.hidden) gpLoad(false); });
  })();
