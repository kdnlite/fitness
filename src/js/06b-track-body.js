  /* ---------- Track page: 3D gold body with today's numbers around it ---------- */
  var TB_SPOTS = {
    front:[['Shoulders',212,175,26,32,1],['Chest',300,192,72,30],['Biceps',200,240,17,33,1],['Forearms',168,315,17,42,1],['Abs & core',300,282,45,72],['Quads',262,452,33,66,1],['Calves',249,605,20,50,1]],
    back:[['Back',300,215,72,72],['Shoulders',212,172,24,28,1],['Triceps',198,245,17,35,1],['Forearms',165,315,17,42,1],['Glutes',300,340,62,38],['Hamstrings',262,447,30,56,1],['Calves',255,566,24,46,1]]
  };
  var tbBack = false;
  function tbHi(){ return typeof kLang==='function' && kLang()==='hi'; }
  function tbT(en,hi){ return tbHi() ? hi : en; }
  function tbFace(side,on,all){
    var sp = TB_SPOTS[side].filter(function(s){ return all || on[s[0]]; }).map(function(s){
      return [s[1]].concat(s[5]?[600-s[1]]:[]).map(function(x){ return '<ellipse cx="'+x+'" cy="'+s[2]+'" rx="'+s[3]+'" ry="'+s[4]+'"/>'; }).join('');
    }).join('');
    return '<div class="tb3-face tb3-'+side+'"><img src="assets/kdn-body-gold-'+side+'.webp" alt="" width="900" height="1200" decoding="async" draggable="false"><svg viewBox="0 0 600 800" aria-hidden="true">'+sp+'</svg></div>';
  }
  function tbPill(cls,lbl,val,sub){
    return '<div class="tb3-pill '+cls+'"><span>'+lbl+'</span><b>'+val+'</b>'+(sub?'<i>'+sub+'</i>':'')+'</div>';
  }
  function tbHtml(d,r,o){
    o = o || {};
    var dow = todayDow(), day = weekPlan(d).days[dow];
    var items = day.items.slice();
    try{ exAdds(dow).forEach(function(a){ items.push(a.it); }); }catch(e){}
    var tt = exTotals(items), rest = day.kind==='REST' && !items.length;
    var on = {}, all = false;
    items.forEach(function(it){ var m = (EXS[it.id]||{}).mu; if(m==='Full body') all = true; else if(m) on[m] = 1; });
    var tw = targetOf(d);
    var h = '<div class="tb3w">';
    h += '<div class="tb3-top"><div><small>'+tbT('Your plan','आपका प्लान')+(o.pro?' · <span class="tb3-pp">Pro+ '+tbT('member','मेंबर')+'</span>':'')+'</small><h3>'+tbT('Here is your plan, ','आपका प्लान, ')+esc(d.name||'')+'.</h3><p class="tb3-sub">'+tbT('Your body today','आज आपका शरीर')+' · '+esc(DAYN[dow])+'</p></div>'+
      '<button type="button" class="tb3-flip" data-tb="flip" aria-pressed="'+tbBack+'">'+(tbBack ? tbT('⟲ Front','⟲ आगे') : tbT('⟳ Back','⟳ पीछे'))+'</button></div>';
    h += '<div class="tb3-stage"><div class="tb3-halo" aria-hidden="true"></div><div class="tb3-ring" aria-hidden="true"></div><div class="tb3-floor" aria-hidden="true"></div>'+
      '<div class="tb3-fig'+(tbBack?' back':'')+'" role="img" aria-label="'+tbT('3D body model','3D बॉडी मॉडल')+'">'+tbFace('front',on,all)+tbFace('back',on,all)+'</div>';
    h += tbPill('l1',tbT('Daily target','रोज़ का लक्ष्य'),fmt(r.target),'kcal');
    h += tbPill('r1',tbT('Protein','प्रोटीन'),r.protein+' g',tbT('a day','रोज़'));
    h += tbPill('l2',tbT('Carbs','कार्ब्स'),r.carbs+' g',tbT('a day','रोज़'));
    h += tbPill('r2 wide',tbT('Today trains','आज की ट्रेनिंग'),esc(rest ? tbT('Rest day','आराम का दिन') : day.t),rest ? tbT('Light movement','हल्की हलचल') : items.length+' '+tbT('moves','एक्सरसाइज़')+' · '+Math.round(tt.min)+' min');
    h += tbPill('l3',tbT('Fat','फैट'),r.fat+' g',tbT('a day','रोज़'));
    h += tbPill('r3',tbT('Weight','वज़न'),r1(d.weight),'→ '+r1(tw)+' kg');
    h += '</div>';
    h += '<div class="tb3-mini"><span>'+tbT('Fibre','फाइबर')+' <b>'+r.fibre+' g</b></span><span>'+tbT('Water','पानी')+' <b>'+r.water.toFixed(1)+' L</b></span><span>BMI <b>'+r.bmi.toFixed(1)+'</b> '+esc(r.cat)+'</span></div>';
    if(typeof journeyHtml==='function') h += '<div class="tb3-jr">'+journeyHtml(d,r)+'</div>';
    var wk = r.weeks>0 ? Math.round(r.weeks) : 0;
    var chips = [];
    if(o.diet) chips.push(['🥗',tbT('Diet','डाइट'),o.diet]);
    var gl = d.goal==='lose' ? tbT('Lose ','घटाना ')+d.amt+' kg' : d.goal==='gain' ? tbT('Gain ','बढ़ाना ')+d.amt+' kg' : tbT('Stay at ','बनाए रखें ')+d.amt+' kg';
    chips.push(['🎯',tbT('Goal','लक्ष्य'),gl,d.goal==='maintain'?'':r1(d.weight)+' → '+r1(targetOf(d))+' kg']);
    if(wk) chips.push(['📅',tbT('Plan length','प्लान की अवधि'),wk+' '+tbT('weeks','हफ़्ते')]);
    if(d.days) chips.push(['💪',tbT('Workouts','वर्कआउट'),d.days+' '+tbT('days a week','दिन / हफ़्ता')]);
    if(o.pro) chips.push(['♛',tbT('Membership','मेंबरशिप'),'Pro+ · '+tbT('Professional plan','प्रोफेशनल प्लान')]);
    h += '<div class="tb3-chips">'+chips.map(function(c){ return '<div class="tb3-chip"><span class="tb3-ce" aria-hidden="true">'+c[0]+'</span><span><small>'+c[1]+'</small><b>'+esc(c[2])+'</b>'+(c[3]?'<em>'+esc(c[3])+'</em>':'')+'</span></div>'; }).join('')+'</div>';
    h += '<div class="tb3-row">'+
      '<button type="button" class="tb3-orb" data-tb="food"><span class="tb3-ic" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 3v8a3 3 0 0 0 6 0V3M7 3v18M17 3c-2 2-3 5-3 8h3v10"/></svg></span><b>'+tbT('Add food','खाना जोड़ें')+'</b><i>'+tbT('What you ate','जो खाया')+'</i></button>'+
      '<button type="button" class="tb3-orb" data-tb="prog"><span class="tb3-ic" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 12l5 5L20 6"/></svg></span><b>'+tbT('On track?','ट्रैक पर?')+'</b><i>'+tbT('Check today','आज चेक करें')+'</i></button>'+
      '<button type="button" class="tb3-orb" data-tb="weight"><span class="tb3-ic" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="15" rx="3"/><path d="M9 10l3 3 3-5"/></svg></span><b>'+tbT('Weigh in','वज़न लिखें')+'</b><i>'+tbT('See your chart','चार्ट देखें')+'</i></button></div>';
    h += '<button type="button" class="tb3-go" data-tb="go">▶ '+(rest ? tbT('See today’s light workout','आज की हल्की एक्सरसाइज़ देखें') : tbT('Start','शुरू करें')+' '+esc(day.t))+'</button>';
    return h+'</div>';
  }
  function tbOpenToday(fn){
    if(typeof setTab==='function' && curTab!=='today') setTab('today');
    viewDow = todayDow(); fn(); renderToday(S,curR);
  }
  document.addEventListener('click',function(ev){
    var b = ev.target.closest && ev.target.closest('[data-tb]'); if(!b || !S || !curR) return;
    var a = b.getAttribute('data-tb');
    if(a==='flip'){
      tbBack = !tbBack;
      var f = document.querySelector('.tb3-fig'); if(f) f.classList.toggle('back',tbBack);
      b.setAttribute('aria-pressed',String(tbBack));
      b.textContent = tbBack ? tbT('⟲ Front','⟲ आगे') : tbT('⟳ Back','⟳ पीछे');
      return;
    }
    if(a==='food' || a==='prog'){
      tbOpenToday(function(){ tkOpen = (a==='food') ? 'x' : 'p'; });
      setTimeout(function(){ var pn = document.querySelector('#p-today .tkpanel'); if(pn && pn.scrollIntoView) pn.scrollIntoView({block:'start',behavior:'smooth'}); },40);
      return;
    }
    if(a==='weight'){ setTab('prog'); var p = $('p-prog'); if(p && p.scrollIntoView) setTimeout(function(){ p.scrollIntoView({block:'start',behavior:'smooth'}); },40); return; }
    if(a==='go'){
      var day = weekPlan(S).days[todayDow()];
      if(day.kind==='REST' || typeof gwOpen!=='function'){
        tbOpenToday(function(){ tdOpen.w = true; });
        setTimeout(function(){ var w = document.querySelector('#p-today .tddwk'); if(w && w.scrollIntoView) w.scrollIntoView({block:'start',behavior:'smooth'}); },40);
        return;
      }
      gwOpen();
    }
  });
