  /* ==== Gym Manager: exercise and diet library, and plans sent to a member's app ====
     The owner or a trainer opens Training > Exercises and diets, picks exercises (female or male photos) and dishes,
     and assigns them to a member. The plan is saved on the member here and, when the gym has a gym code, sent to the
     KDN server under a random per-member link. The member opens that link once in the KDN Fitness app; after that the
     app shows "From your gym" at the top of Workout and Diet and refreshes it. ==== */
  var TLMEAL = [['b','Breakfast'],['l','Lunch'],['d','Dinner'],['s','Snacks']];
  function tlSt(){ return gS.x.tl || (gS.x.tl = {seg:'ex', g:'f', mu:'all', q:'', diet:'all', cat:'b', n:40, sel:{}, dsel:{}, ysel:{}, msel:{}, sp:'', mid:''}); }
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
    var L = DISHES.filter(function(x){ if(x.cat!==st.cat) return false; if(st.diet==='vegan' && x.d!=='v') return false; if(st.diet==='veg' && x.d==='n') return false; if(st.diet==='nonveg' && x.d!=='n') return false; if(st.diet==='mix' && x.d==='v') return false; if(q && x.n.toLowerCase().indexOf(q)<0) return false; return true; })
      .sort(function(a,b){ return (DPH[a.id]?0:1)-(DPH[b.id]?0:1); });
    if(st.diet==='mix'){ var V = L.filter(function(x){ return x.d!=='n'; }), N = L.filter(function(x){ return x.d==='n'; }), M = []; for(var i=0;i<Math.max(V.length,N.length);i++){ if(V[i]) M.push(V[i]); if(N[i]) M.push(N[i]); } return M; }
    return L;
  }
  function tlCnt(o){ return Object.keys(o).filter(function(k){ return o[k]; }).length; }
  function tlSelN(){ var st = tlSt(); return {ex:tlCnt(st.sel), di:tlCnt(st.dsel), yo:tlCnt(st.ysel), ma:tlCnt(st.msel)}; }
  function tlSelTxt(n){ var a = []; if(n.ex) a.push(n.ex+' exercise'+(n.ex===1?'':'s')); if(n.di) a.push(n.di+' dish'+(n.di===1?'':'es')); if(n.yo) a.push(n.yo+' yoga pose'+(n.yo===1?'':'s')); if(n.ma) a.push(n.ma+' martial arts move'+(n.ma===1?'':'s')); return a.join(' · '); }
  function tlYoga(){ var st = tlSt(), q = st.q.trim().toLowerCase(); return YOGA.filter(function(y){ return yHas(y[0],st.g) && (!q || y[1].toLowerCase().indexOf(q)>=0); }); }
  function tlSports(){ return typeof fSportsAll==='function' ? fSportsAll().filter(function(s){ return s!=='family' || (typeof gymTier==='function' && gymTier()==='elite'); }) : []; }
  function tlMoves(){ var st = tlSt(), sp = st.sp || tlSports()[0], q = st.q.trim().toLowerCase(); if(!sp || !FT[sp]) return []; return FT[sp].m.filter(function(m){ return fHas(sp,m[0],st.g) && (!q || m[2].toLowerCase().indexOf(q)>=0); }); }
  function tlChips(act,list,cur){ return '<div class="gchips tlchips">'+list.map(function(x){ var on = String(cur)===String(x[0]); return '<button type="button" class="'+(on?'on':'')+'" aria-pressed="'+on+'" data-g="'+act+'" data-v="'+x[0]+'">'+esc(x[1])+'</button>'; }).join('')+'</div>'; }
  function tlHtml(){
    var st = tlSt(), h = gSub('Training','more'), m = st.mid ? gFind('members',st.mid) : null;
    h += '<div class="ghead2"><h3>Training library</h3><p>Exercises, diets, yoga and MMA with female and male photos. Pick what a member should do and eat, and send it straight to their KDN Fitness app.</p></div>';
    if(typeof proPainHtml==='function') h += '<div class="tlpain">'+proPainHtml('For you and your members')+'</div>';
    if(m) h += '<div class="tlfor">'+gAvatar(m,'sm')+'<span>Choosing for <b>'+esc(m.name)+'</b></span><button type="button" class="glink" data-g="x-tlfor" data-id="">Change</button></div>';
    h += '<div class="gseg tlseg" role="tablist">'+[['ex','Exercises'],['di','Diets'],['yo','Yoga'],['ma','MMA'],['pl','Plans']].map(function(x){ return '<button type="button" role="tab" aria-selected="'+(st.seg===x[0])+'" class="'+(st.seg===x[0]?'on':'')+'" data-g="x-tlseg" data-v="'+x[0]+'">'+x[1]+'</button>'; }).join('')+'</div>';
    if(st.seg==='pl') return h + tlPlansHtml();
    h += '<label class="gsearch"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6"/><path d="M20 20l-4-4"/></svg><input id="tl-q" type="search" placeholder="'+({ex:'Search exercises…',di:'Search dishes…',yo:'Search yoga poses…',ma:'Search moves…'}[st.seg])+'" value="'+esc(st.q)+'" autocomplete="off"></label>';
    if(st.seg==='ex'){
      h += tlChips('x-tlg',[['f','Female photos'],['m','Male photos']],st.g);
      h += tlChips('x-tlmu',[['all','All']].concat(MUS.map(function(x){ return [x,x]; })),st.mu);
    } else if(st.seg==='yo'){
      h += tlChips('x-tlg',[['f','Female photos'],['m','Male photos']],st.g);
    } else if(st.seg==='ma'){
      h += tlChips('x-tlg',[['f','Female photos'],['m','Male photos']],st.g);
      var sps = tlSports(); if(!st.sp || sps.indexOf(st.sp)<0) st.sp = sps[0]||'';
      h += tlChips('x-tlsp',sps.map(function(x){ return [x,FT[x].n]; }),st.sp);
    } else {
      h += tlChips('x-tldiet',[['all','All'],['vegan','Vegan'],['veg','Veg'],['nonveg','Non-veg'],['mix','Mix (veg + non-veg)']],st.diet);
      h += tlChips('x-tlcat',TLMEAL,st.cat);
    }
    h += '<div id="tl-list">'+tlListHtml()+'</div>';
    var n = tlSelN();
    if(n.ex || n.di || n.yo || n.ma) h += '<div class="tlbar"><span><b>'+tlSelTxt(n)+'</b><small>selected</small></span><button type="button" class="glink" data-g="x-tlclear">Clear</button><button type="button" class="gbtn gold" data-g="x-tlassign">'+(m?'Add to '+esc(m.name.split(' ')[0])+'’s plan':'Assign to a member')+'</button></div>';
    return h;
  }
  function tlCard(on,act,id,img,title,sub,vk){
    return '<div class="tlcard'+(on?' on':'')+'"><span class="tlimg">'+img+'<i class="tlck" aria-hidden="true">✓</i></span><b>'+title+'</b><small>'+sub+'</small>'
      +'<span class="tlact"><button type="button" class="tlbv" data-g="x-tlv" data-id="'+vk+'">View</button><button type="button" class="tlba'+(on?' on':'')+'" data-g="'+act+'" data-id="'+id+'" aria-pressed="'+on+'">'+(on?'✓ Added':'+ Add')+'</button></span></div>';
  }
  function tlViewHtml(vk){
    var st = tlSt(), g = st.g, i = vk.indexOf('|'), seg = vk.slice(0,i), id = vk.slice(i+1), t = '', a = '', b = '', txt = [];
    if(seg==='ex'){ var e = EXS[id]; if(!e) return ''; t = e.n; var p = tlPh(id,g); if(p){ a = p[0]; b = p[1]; } txt = (e.st||[]).slice(0,2); if(e.need) txt.unshift('Equipment: '+e.need); }
    else if(seg==='yo'){ var y = YOGA.filter(function(q){ return q[0]===id; })[0]; if(!y) return ''; t = y[1]; a = ySrc(id,g,'start'); b = ySrc(id,g,'end'); txt = [y[2]]; }
    else if(seg==='ma'){ var sp = id.split(':')[0], mid = id.split(':')[1], m = (FT[sp]&&FT[sp].m||[]).filter(function(q){ return q[0]===mid; })[0]; if(!m) return ''; t = m[2]; a = fSrc(sp,mid,g,'start'); b = fSrc(sp,mid,g,'end'); if(typeof m[3]==='string') txt.push(m[3]); if(typeof m[4]==='string') txt.push(m[4]); }
    else { var x = tlDishes().filter(function(q){ return q.cat+':'+q.id===id; })[0]; if(!x) return ''; t = x.n; txt = [DIETN[x.d]+' · '+x.k+' kcal · '+x.p+' g protein']; return '<div class="tlvbox"><button type="button" class="tlvx" data-g="x-tlvx" aria-label="Close">×</button><h3>'+esc(t)+'</h3><div class="tlvdish">'+(typeof dishPic==='function'?dishPic(x):'')+'</div>'+txt.map(function(q){ return '<p>'+esc(q)+'</p>'; }).join('')+'</div>'; }
    var pics = (a ? '<figure><img src="'+a+'" alt=""><figcaption>Start</figcaption></figure>' : '')+(b ? '<figure><img src="'+b+'" alt=""><figcaption>End</figcaption></figure>' : '');
    if(!pics && seg==='ex'){ var f = (typeof figs==='function') ? figs(id,g) : []; pics = '<figure>'+(f[0]||'')+'<figcaption>Start</figcaption></figure><figure>'+(f[1]||'')+'<figcaption>End</figcaption></figure>'; }
    return '<div class="tlvbox"><button type="button" class="tlvx" data-g="x-tlvx" aria-label="Close">×</button><h3>'+esc(t)+'</h3><div class="tlvpics">'+pics+'</div>'+txt.filter(Boolean).map(function(q){ return '<p>'+esc(q)+'</p>'; }).join('')+'</div>';
  }
  function tlListHtml(){
    var st = tlSt();
    if(st.seg==='ex'){
      var ids = tlExIds(), shown = ids.slice(0,st.n);
      var h = '<p class="ghint">'+ids.length+' exercises · tap to select</p><div class="tlgrid">'+shown.map(function(id){ var e = EXS[id], on = !!st.sel[id];
        return tlCard(on,'x-tlpick',id,tlThumb(id,st.g),esc(e.n),esc(e.mu)+' · '+tlRxTxt(tlRx(id)),'ex|'+id); }).join('')+'</div>';
      if(ids.length>shown.length) h += '<button type="button" class="gbtn ghost wide" data-g="x-tlmore">Show more ('+(ids.length-shown.length)+' left)</button>';
      return h;
    }
    if(st.seg==='yo'){ var Y = tlYoga(); return '<p class="ghint">'+Y.length+' yoga poses · tap to select</p><div class="tlgrid">'+Y.map(function(y){ var on = !!st.ysel[y[0]];
      return tlCard(on,'x-tlyo',y[0],'<img src="'+ySrc(y[0],st.g,'end')+'" alt="" loading="lazy">',esc(y[1].replace(/ \(Surya Namaskar step \d+\)/,'')),esc(y[2])+' · hold 30 s','yo|'+y[0]); }).join('')+'</div>'; }
    if(st.seg==='ma'){ var MV = tlMoves(); return '<p class="ghint">'+MV.length+' '+esc((FT[st.sp]||{n:''}).n)+' moves · tap to select</p><div class="tlgrid">'+MV.map(function(m){ var k = st.sp+':'+m[0], on = !!st.msel[k];
      return tlCard(on,'x-tlma',k,'<img src="'+fSrc(st.sp,m[0],st.g,'end')+'" alt="" loading="lazy">',esc(m[2]),FLV[m[1]]+' · 3 × 10','ma|'+k); }).join('')+'</div>'; }
    var L = tlDishes();
    return '<p class="ghint">'+L.length+' dishes · tap to select</p><div class="tlgrid">'+L.map(function(x){ var on = !!st.dsel[x.cat+':'+x.id];
      return tlCard(on,'x-tldish',x.cat+':'+x.id,(typeof dishPic==='function'?dishPic(x):''),esc(x.n),DIETN[x.d]+' · '+x.k+' kcal · '+x.p+' g protein','di|'+x.cat+':'+x.id); }).join('')+'</div>';
  }
  function tlPlansHtml(){
    var ms = G.members.filter(function(m){ return m.tp && ((m.tp.ex||[]).length || tlDietN(m.tp) || (m.tp.yoga||[]).length || (m.tp.ma||[]).length); });
    var h = '<p class="ghint">Members who have exercises or a diet from you. Open one to change it or send it again.</p>';
    if(!ms.length) return h+'<div class="gcard dark"><p class="ghint">No plans yet. Pick exercises or dishes, then tap “Assign to a member”.</p></div>';
    return h+'<div class="gsheet">'+ms.map(function(m){ var t = m.tp; return '<button type="button" class="grow2" data-g="x-tlview" data-id="'+m.id+'">'+gAvatar(m,'sm')+'<span class="gn"><b>'+esc(m.name)+'</b><small>'+(t.ex||[]).length+' exercises · '+tlDietN(t)+' dishes · '+(t.yoga||[]).length+' yoga · '+(t.ma||[]).length+' MMA · '+(t.sent?'sent to app':'not sent yet')+'</small></span><i>›</i></button>'; }).join('')+'</div>';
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
    t.yoga = t.yoga||[]; t.ma = t.ma||[];
    Object.keys(st.ysel).forEach(function(id){ if(st.ysel[id] && !t.yoga.some(function(x){ return x.id===id; })) t.yoga.push({id:id,t:30}); });
    Object.keys(st.msel).forEach(function(k){ if(!st.msel[k]) return; var sp = k.split(':')[0], id = k.split(':')[1]; if(!t.ma.some(function(x){ return x.sp===sp && x.id===id; })) t.ma.push({sp:sp,id:id,s:3,r:10}); });
    t.at = Date.now(); t.sent = false; st.sel = {}; st.dsel = {}; st.ysel = {}; st.msel = {}; gSave();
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
    h += '</div><div class="gcard dark"><div class="grh"><h4>Yoga ('+(t.yoga||[]).length+')</h4><button type="button" class="glink" data-g="x-tladd" data-id="'+m.id+'" data-v="yo">+ Add</button></div>';
    h += (t.yoga||[]).length ? t.yoga.map(function(it,i){ var y = YOGA.filter(function(x){ return x[0]===it.id; })[0]; if(!y) return ''; var yg = yHas(it.id,g) ? g : (g==='f'?'m':'f'); return '<div class="tlrow"><span class="tlth"><img src="'+ySrc(it.id,yg,'end')+'" alt=""></span><span class="gn"><b>'+esc(y[1].replace(/ \(Surya Namaskar step \d+\)/,''))+'</b><small>'+esc(y[2])+'</small></span><span class="tlrx"><button type="button" class="giconb sm" data-g="x-tlyrx" data-id="'+m.id+'" data-v="'+i+':-1" aria-label="Shorter">−</button><b>'+it.t+' s</b><button type="button" class="giconb sm" data-g="x-tlyrx" data-id="'+m.id+'" data-v="'+i+':1" aria-label="Longer">+</button></span><button type="button" class="giconb sm" data-g="x-tldel" data-id="'+m.id+'" data-v="yo:'+i+'" aria-label="Remove">×</button></div>'; }).join('') : '<p class="ghint">No yoga yet.</p>';
    h += '</div><div class="gcard dark"><div class="grh"><h4>MMA and martial arts ('+(t.ma||[]).length+')</h4><button type="button" class="glink" data-g="x-tladd" data-id="'+m.id+'" data-v="ma">+ Add</button></div>';
    h += (t.ma||[]).length ? t.ma.map(function(it,i){ var mv = FT[it.sp] && FT[it.sp].m.filter(function(x){ return x[0]===it.id; })[0]; if(!mv) return ''; var mg = fHas(it.sp,it.id,g) ? g : (g==='f'?'m':'f'); return '<div class="tlrow"><span class="tlth"><img src="'+fSrc(it.sp,it.id,mg,'end')+'" alt=""></span><span class="gn"><b>'+esc(mv[2])+'</b><small>'+esc(FT[it.sp].n)+' · '+FLV[mv[1]]+'</small></span><span class="tlrx"><button type="button" class="giconb sm" data-g="x-tlmrx" data-id="'+m.id+'" data-v="'+i+':-1" aria-label="Fewer">−</button><b>'+it.s+' × '+it.r+'</b><button type="button" class="giconb sm" data-g="x-tlmrx" data-id="'+m.id+'" data-v="'+i+':1" aria-label="More">+</button></span><button type="button" class="giconb sm" data-g="x-tldel" data-id="'+m.id+'" data-v="ma:'+i+'" aria-label="Remove">×</button></div>'; }).join('') : '<p class="ghint">No martial arts moves yet.</p>';
    h += '</div><div class="gcard dark"><label class="gl" for="tl-days">Training days</label><input class="gin" id="tl-days" placeholder="e.g. Mon, Wed, Fri" value="'+esc(t.days||'')+'"><label class="gl" for="tl-note">Note for the member</label><textarea class="gin" id="tl-note" rows="3" placeholder="e.g. Warm up 5 minutes first. Drink 3 litres of water.">'+esc(t.note||'')+'</textarea></div>';
    h += '<button type="button" class="gbtn gold wide" data-g="x-tlsend" data-id="'+m.id+'">'+(t.sent?'Send the changes to their app':'Send to their KDN app')+'</button>';
    if(t.sent && G.gym.code) h += '<div class="gcard dark tlsent"><p class="ghint">Sent. If '+esc(m.name.split(' ')[0])+' has not opened it yet, share this link once. After that the app updates by itself.</p><div class="gtwo"><a class="gbtn ghost" href="'+gWa(m,'Hello '+m.name+', your workout and diet from '+G.gym.name+' are ready in the KDN Fitness app. Open this link once on your phone: '+tlLink(m))+'" target="_blank" rel="noopener">Share on WhatsApp</a><button type="button" class="gbtn ghost" data-g="x-tlcopy" data-id="'+m.id+'">Copy link</button></div></div>';
    if(!G.gym.code) h += '<p class="ghint">To send plans to members’ apps, first get your gym code in Gym code and join requests. The plan is saved here either way.</p>';
    h += '<button type="button" class="gbtn ghost wide" data-g="x-tlclr" data-id="'+m.id+'">Remove this plan</button>';
    return h+'</div>';
  }
  function tlSaveNote(m){ var d = $('tl-days'), n = $('tl-note'); if(m.tp){ if(d) m.tp.days = d.value.trim().slice(0,60); if(n) m.tp.note = n.value.trim().slice(0,600); } }
  function tlData(m){ var t = m.tp || {}, g = G.gym, tr = m.trainer ? gFind('trainers',m.trainer) : null;
    return {gym:g.name||'', by:'', ex:t.ex||[], diet:t.diet||{}, yoga:t.yoga||[], ma:t.ma||[], note:t.note||'', days:t.days||'', at:t.at||Date.now(),
      info:{phone:g.phone||'', email:g.email||'', address:g.address||'', hours:g.hours||'', about:String(g.about||'').slice(0,600), tag:g.tag||'', site:g.site||''},
      me:{name:m.name||'', no:m.no||'', plan:(typeof gPlanById==='function' && gPlanById(m.plan)) ? gPlanById(m.plan).name : '', next:m.next||'', batch:m.batch||'', trainer:tr?tr.name:'', tmob:tr&&tr.mobile?String(tr.mobile):''}}; }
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
    if(a==='x-tlv'){ var ov = document.getElementById('tlview'); if(!ov){ ov = document.createElement('div'); ov.id = 'tlview'; ov.className = 'tlview'; ov.setAttribute('role','dialog'); ov.setAttribute('aria-modal','true'); document.body.appendChild(ov); ov.addEventListener('click',function(ev){ if(ev.target===ov || ev.target.closest('.tlvx')) ov.remove(); }); } ov.innerHTML = tlViewHtml(id); return true; }
    if(a==='x-tlpick'){ st.sel[id] = !st.sel[id]; gKeep(gRender); return true; }
    if(a==='x-tldish'){ st.dsel[id] = !st.dsel[id]; gKeep(gRender); return true; }
    if(a==='x-tlyo'){ st.ysel[id] = !st.ysel[id]; gKeep(gRender); return true; }
    if(a==='x-tlma'){ st.msel[id] = !st.msel[id]; gKeep(gRender); return true; }
    if(a==='x-tlsp'){ st.sp = v; gRender(); return true; }
    if(a==='x-tlclear'){ st.sel = {}; st.dsel = {}; st.ysel = {}; st.msel = {}; gKeep(gRender); return true; }
    if(a==='x-tlfor'){ st.mid = id||''; gRender(); return true; }
    if(a==='x-tlassign'){
      if(st.mid && (m = gFind('members',st.mid))){ tlAddSel(m); gS.ov = {type:'x',page:'tl-plan',id:m.id}; gRender(); return true; }
      if(!G.members.length){ toast('Add a member first.'); return true; }
      st.mq = ''; gS.ov = {type:'x',page:'tl-assign',id:''}; gRender(); return true;
    }
    if(a==='x-tlto'){ m = gFind('members',id); if(!m) return true; tlAddSel(m); st.mid = m.id; gS.ov = {type:'x',page:'tl-plan',id:m.id}; gRender(); toast('Added to '+m.name+'’s plan.'); return true; }
    if(a==='x-tlview' || a==='x-tlmem'){ m = gFind('members',id); if(!m) return true; st.mid = m.id; if(!m.tp && a==='x-tlmem'){ gS.ov = null; gS.tab = 'tlib'; gRender(); window.scrollTo(0,0); toast('Pick exercises or dishes for '+m.name+'.'); return true; } gS.ov = {type:'x',page:'tl-plan',id:m.id}; gRender(); return true; }
    if(a==='x-tladd'){ m = gFind('members',id); if(m){ tlSaveNote(m); gSave(); st.mid = m.id; st.seg = ['di','yo','ma'].indexOf(v)>=0 ? v : 'ex'; } gS.ov = null; gS.tab = 'tlib'; gRender(); window.scrollTo(0,0); return true; }
    if(a==='x-tlrx'){ m = gFind('members',id); if(!m||!m.tp) return true; tlSaveNote(m); var p = v.split(':'), it = m.tp.ex[+p[0]], d = +p[1]; if(!it) return true;
      if(it.m) it.m = Math.max(1, it.m+d*5); else if(it.t) it.t = Math.max(10, it.t+d*10); else it.r = Math.max(1,(it.r||12)+d*2);
      m.tp.sent = false; gSave(); gRender(); return true; }
    if(a==='x-tlyrx' || a==='x-tlmrx'){ m = gFind('members',id); if(!m||!m.tp) return true; tlSaveNote(m); var pp = v.split(':'), d2 = +pp[1];
      if(a==='x-tlyrx'){ var yi = m.tp.yoga[+pp[0]]; if(yi) yi.t = Math.max(10, Math.min(180, yi.t+d2*10)); } else { var mi2 = m.tp.ma[+pp[0]]; if(mi2) mi2.r = Math.max(1, mi2.r+d2*2); }
      m.tp.sent = false; gSave(); gRender(); return true; }
    if(a==='x-tldel'){ m = gFind('members',id); if(!m||!m.tp) return true; tlSaveNote(m); var q = v.split(':'); if(q[0]==='ex') m.tp.ex.splice(+q[1],1); else if(q[0]==='yo') m.tp.yoga.splice(+q[1],1); else if(q[0]==='ma') m.tp.ma.splice(+q[1],1); else if(m.tp.diet[q[0]]) m.tp.diet[q[0]].splice(+q[1],1); m.tp.sent = false; gSave(); gRender(); return true; }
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
    var o = gpGet(); if(!o || !o.code || o.pv) return;
    if(!force && o.fetched && Date.now()-o.fetched < 30*60000) return;
    fetch(JAPI,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({a:'plan-get',code:o.code,tok:o.tok})}).then(function(r){ return r.json(); }).then(function(r){
      var c = gpGet() || o; c.fetched = Date.now();
      if(r.ok){ c.gym = r.gym; c.name = r.name; c.data = r.data; c.at = r.at; c.err = ''; c.pending = false; } else { c.err = r.error||''; c.pending = !!r.pending; if(r.gone){ c.data = null; } }
      gpSet(c); gpPaint(); if(typeof mgAfterLoad==='function') mgAfterLoad(c);
    }).catch(function(){});
  }
  function gpHas(kind,a,b){ var o = gpGet(); if(!o || !o.data) return false; if(kind==='yo') return (o.data.yoga||[]).some(function(x){ return x.id===a; }); return (o.data.ma||[]).some(function(x){ return x.sp===a && x.id===b; }); }
  function gpExHtml(){
    var o = gpGet(); if(!o || !o.data) return ''; var d = o.data, ex = (d.ex||[]).filter(function(it){ return EXS[it.id]; }), yo = (d.yoga||[]).filter(function(it){ return YPH[it.id]; }), ma = (d.ma||[]).filter(function(it){ return FT[it.sp]; });
    if(!ex.length && !yo.length && !ma.length) return '';
    var g = (function(){ try{ return fG(); }catch(e){ return (typeof fg==='function' && fg()==='f') ? 'f' : 'm'; } })(), cnt = [ex.length?ex.length+' exercises':'', yo.length?yo.length+' yoga':'', ma.length?ma.length+' martial arts':''].filter(Boolean).join(' · ');
    var h = '<div class="gpcard"><div class="gph"><span class="gpbadge">From your '+(o.kind==='tr'?'trainer':'gym')+'</span><b>'+esc(o.gym||(o.kind==='tr'?'Your trainer':'Your gym'))+'</b><small>'+(d.days?'Train on '+esc(d.days)+' · ':'')+cnt+'</small></div>'+(d.note?'<p class="gpnote">'+esc(d.note)+'</p>':'');
    h += ex.map(function(it){ return exItem(it.id,it,false); }).join('');
    if(yo.length) h += '<h4 class="gpmeal">Yoga</h4><div class="gpgrid">'+yo.map(function(it){ var y = YOGA.filter(function(x){ return x[0]===it.id; })[0], yg = yHas(it.id,g) ? g : (g==='f'?'m':'f'); return '<button type="button" class="gpit" data-yoga="'+it.id+'"><img src="'+ySrc(it.id,yg,'end')+'" alt="" loading="lazy"><b>'+esc(y?y[1].replace(/ \(Surya Namaskar step \d+\)/,''):it.id)+'</b><small>Hold '+it.t+' s</small></button>'; }).join('')+'</div>';
    if(ma.length) h += '<h4 class="gpmeal">Martial arts</h4><div class="gpgrid">'+ma.map(function(it){ var mv = FT[it.sp].m.filter(function(x){ return x[0]===it.id; })[0], mg = fHas(it.sp,it.id,g) ? g : (g==='f'?'m':'f'); return mv ? '<button type="button" class="gpit" data-fpmv="'+it.id+'" data-fpsp="'+it.sp+'"><img src="'+fSrc(it.sp,it.id,mg,'end')+'" alt="" loading="lazy"><b>'+esc(mv[2])+'</b><small>'+esc(FT[it.sp].n)+' · '+it.s+' × '+it.r+'</small></button>' : ''; }).join('')+'</div>';
    return h+'</div>';
  }
  function gpDietHtml(){
    var o = gpGet(); if(!o || !o.data) return ''; var d = o.data, any = false, h = '';
    TLMEAL.forEach(function(ml){ var L = ((d.diet||{})[ml[0]]||[]).filter(function(id){ return DISHMAP[id]; }); if(!L.length) return; any = true; h += '<h4 class="gpmeal">'+ml[1]+'</h4>'+L.map(function(id){ return dishCard(DISHMAP[id]); }).join(''); });
    if(!any) return '';
    return '<div class="gpcard"><div class="gph"><span class="gpbadge">From your '+(o.kind==='tr'?'trainer':'gym')+'</span><b>'+esc(o.gym||(o.kind==='tr'?'Your trainer':'Your gym'))+'</b><small>Diet chosen for you by your trainer</small></div>'+(d.note?'<p class="gpnote">'+esc(d.note)+'</p>':'')+h+'</div>';
  }
  function gpPaint(){ var a = $('gp-ex'); if(a) a.innerHTML = gpExHtml(); var b = $('gp-diet'); if(b) b.innerHTML = gpDietHtml(); }
  (function(){
    var p = gpParse(location.search);
    if(p){ var o = gpGet(); if(!o || o.code!==p.code || o.tok!==p.tok){ gpSet({code:p.code, tok:p.tok}); } try{ history.replaceState(null,'',location.pathname+location.hash); }catch(e){} setTimeout(function(){ gpLoad(true); if(typeof toast==='function') toast('Linked to your gym. Your workout and diet from the gym are in Workout and Diet.'); },800); }
    else setTimeout(function(){ gpLoad(false); },1500);
    document.addEventListener('visibilitychange',function(){ if(!document.hidden) gpLoad(false); });
  })();
  function tlTabFn(seg){ return function(){ var st = tlSt(); if(st.lastTab!==gS.tab){ st.seg = seg; st.q = ''; st.n = 40; st.lastTab = gS.tab; } return tlHtml(); }; }

  /* Profile tab (bottom bar): the gym's profile, edit button, account. More fields will be added here later. */
  function gProfHtml(){
    var g = G.gym, tn = typeof gymTierName==='function' ? gymTierName() : 'Gym', mx = gMax();
    var h = '<div class="gprof"><div class="gprof-h">'+(g.logo?'<img class="gl-logo" src="'+g.logo+'" alt="">':'<span class="gl-logo ph">'+esc((g.name||'G').charAt(0).toUpperCase())+'</span>')+'<div><b>'+esc(g.name||'Your gym')+'</b>'+(g.tag?'<small>'+esc(g.tag)+'</small>':'')+'</div></div>';
    h += '<div class="gprof-i">'+(g.phone?'<span><svg viewBox="0 0 24 24"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>'+esc(g.phone)+'</span>':'')+(g.email?'<span><svg viewBox="0 0 24 24"><path d="M3 6h18v12H3zM3 7l9 6 9-6"/></svg>'+esc(g.email)+'</span>':'')+(g.address?'<span><svg viewBox="0 0 24 24"><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5"/></svg>'+esc(g.address)+'</span>':'')+'</div>';
    h += '<button type="button" class="gbtn gold wide" data-g="edit-gym">Edit profile</button></div>';
    var row = function(attr,ic,t,s){ return '<button type="button" class="gmk2" '+attr+'><span class="gmk"><svg viewBox="0 0 24 24"><path d="'+ic+'"/></svg></span><span><b>'+t+'</b><small>'+s+'</small></span><i>›</i></button>'; };
    h += '<div class="zgrp"><h4>Gym</h4>'+row('data-g="tab" data-t="notif"','M12 4a6 6 0 0 0-6 6v4l-2 3h16l-2-3v-4a6 6 0 0 0-6-6zM10 20a2 2 0 0 0 4 0','Notifications'+(typeof gNotifNew==='function' && gNotifNew() ? ' <em class="gnrow">'+gNotifNew()+'</em>' : ''),'Join requests, enquiries, fees and birthdays')+row('data-g="tab" data-t="more"','M4 7h16M4 12h16M4 17h10','All sections','Front desk, growth, training and setup')+row('data-g="tab" data-t="settings"','M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z','Settings','PIN, theme, reminders')+row('data-g="tab" data-t="backup"','M12 4v11M7 11l5 5 5-5M5 20h14','Backup and export','Keep a copy of your gym data')+'</div>';
    h += '<div class="zgrp"><h4>Account</h4><div class="gplanc"><div><b>'+esc(tn)+'</b><small>'+G.members.length.toLocaleString('en-IN')+(mx<100000?' of '+mx.toLocaleString('en-IN'):'')+' members</small></div></div>'+row('data-g="logout"','M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3','Log out','Your gym data stays safe on this device')+'</div>';
    return h;
  }
