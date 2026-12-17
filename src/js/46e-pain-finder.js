  /* ==== FOR YOUR FAMILY: PAIN FINDER ====
     Step 1: tap exactly where it hurts on the body. Step 2: what the pain feels like. Step 3: since when.
     Then simple advice for that spot and that kind of pain, the gentle exercises that help, what to avoid,
     and when to see a doctor. Big text and big buttons, written for people over 50. Not a diagnosis. */
  var PFT = [
    ['ache','😣','Dull, constant ache','It aches most of the time'],
    ['sharp','⚡','Sharp pain when I move','It hurts with certain movements'],
    ['stiff','🧱','Stiff, mostly in the morning','Stiff after sleep or sitting, better after moving'],
    ['swell','🎈','Swollen or warm','It looks puffy or feels warm'],
    ['tingle','✨','Tingling, numbness or burning','Pins and needles, or it spreads'],
    ['injury','🤕','Started after a fall or a twist','It began with an injury']
  ];
  var PFW = [['new','Less than a week'],['weeks','1 to 6 weeks'],['long','More than 6 weeks']];
  var PFB = {
    knee:{n:'Knee',view:'legs',vb:'12 30 48 46',spots:[
      {id:'front',n:'Front, around the kneecap',x:36,y:52,why:'Pain around the kneecap is very common after 50. It is often from the kneecap rubbing on the thigh bone, or from early wear of the knee (arthritis). Stairs, squatting and sitting for long usually make it worse.',
        do:['Strengthen the thigh muscle: Seated Knee Extension and Straight Leg Raise, every day.','Use the handrail on stairs, one step at a time.','Sit on a chair, not on the floor. Use a western toilet.'],ex:['kneeext','quadset','sitstand'],av:['Deep squats and sitting cross-legged.','Kneeling on a hard floor.']},
      {id:'inner',n:'Inner side of the knee',x:44,y:55,why:'Pain on the inner side often comes from wear of the inner part of the knee joint (the most common place for knee arthritis), or a strained ligament or tendon.',
        do:['Warm compress for stiffness, cold pack after walking if it swells.','Soft, cushioned shoes. Keep weight in check.','Gentle exercises below, slowly.'],ex:['kneeext','heelslide','quadset'],av:['Long walks on uneven ground for now.','Sitting with crossed legs.']},
      {id:'outer',n:'Outer side of the knee',x:28,y:55,why:'Pain on the outer side often comes from a tight band of tissue running down the outside of the thigh, or from wear of the outer joint. Long walks and stairs may bring it on.',
        do:['Warm compress, then the gentle exercises below.','Shorter walks on flat ground, a few times a day.','Side Leg Raise to strengthen the hip, which supports the knee.'],ex:['sideleg','kneeext','heelslide'],av:['Walking downhill and running.','Sitting with legs crossed.']},
      {id:'back',n:'Back of the knee',x:36,y:66,back:true,why:'Pain or tightness behind the knee can come from tight muscles, or a small fluid swelling behind the knee (a Baker’s cyst), often linked to arthritis.',
        do:['Gentle Heel Slides to keep the knee moving.','Warm compress for tightness.','Raise the leg on a pillow in the evening.'],ex:['heelslide','kneeext'],av:['Bending the knee fully under you.'],red:'See a doctor soon if the calf below is swollen, red, hot or painful: it can be a blood clot.'},
      {id:'whole',n:'All around the knee',x:36,y:41,why:'Pain all around the knee is often from knee arthritis, especially with morning stiffness. If it is swollen and warm it can also be inflammation that needs a doctor.',
        do:['Daily gentle movement, little and often.','Warm compress in the morning, cold pack if swollen.','Lose a little weight if you can: every kg helps the knee a lot.'],ex:['kneeext','seatedmarch','sitstand'],av:['Long standing without a break.','Heavy shopping bags.']}
    ]},
    back:{n:'Back',view:'back',vb:'18 12 64 66',spots:[
      {id:'low',n:'Lower back, in the middle',x:50,y:56,why:'Middle lower back pain is the most common back pain. It is usually from tight or strained muscles, long sitting or lifting the wrong way, and gets better in a few days to weeks with gentle movement.',
        do:['Keep moving: short walks, 5 to 10 minutes, a few times a day.','Warm compress for 15 to 20 minutes.','Gentle exercises below, slowly.'],ex:['pelvictilt','kneechest','chaircatcow'],av:['Lying in bed all day.','Lifting heavy things and sudden twists.']},
      {id:'side',n:'Lower back, on one side',x:38,y:56,why:'Pain on one side of the lower back is often a strained muscle. If it comes with fever, burning urine, or pain that does not change when you move, it can be the kidney: see a doctor.',
        do:['Warm compress on the sore side.','Gentle side stretches and walking.','Sleep on the other side with a pillow between the knees.'],ex:['chairside','seatedtwist','kneechest'],av:['Twisting and lifting on that side.']},
      {id:'hip',n:'Buttock or down the leg',x:44,y:66,why:'Pain in the buttock or going down the back of the leg often comes from a pressed nerve in the lower back (sciatica). Many cases settle in a few weeks with gentle movement.',
        do:['Walk a little, often. Avoid long sitting.','Warm compress on the lower back and buttock.','Knee to Chest and Pelvic Tilt, gently.'],ex:['kneechest','pelvictilt','setu50'],av:['Bending forward with straight legs.','Sitting on soft low sofas for long.'],red:'See a doctor soon if the leg feels weak or numb, or you have trouble passing urine or stool.'},
      {id:'upper',n:'Upper back, between the shoulder blades',x:50,y:34,why:'Pain between the shoulder blades is often from slouching, long phone or TV time, or tight muscles. Rarely, pain here comes from the heart or lungs.',
        do:['Shoulder Blade Squeeze, many times a day.','Sit tall with a cushion behind the lower back.','Warm compress for 15 minutes.'],ex:['bladesqueeze','shoulderroll','chaircatcow'],av:['Looking down at the phone for long.'],red:'Get help at once if this pain comes with chest pain, breathlessness or sweating.'}
    ]},
    neck:{n:'Neck',view:'back',vb:'30 3 40 32',spots:[
      {id:'back',n:'Back of the neck',x:50,y:17,why:'Pain at the back of the neck is mostly from posture: looking down at the phone, reading in bed, or a high pillow. Wear of the neck bones (spondylosis) is also common after 50.',
        do:['Chin Tuck many times a day.','Phone and TV at eye level.','One pillow that keeps the neck straight.'],ex:['chintuck','neckturn','necktilt'],av:['Rolling the head in full circles.','Sleeping on the stomach.']},
      {id:'side',n:'One side of the neck',x:41,y:17,why:'Pain on one side is often a tight muscle from sleeping in a bad position, a draft of cold air, or carrying a bag on one shoulder.',
        do:['Warm compress for 15 minutes.','Gentle Neck Side Tilt, never into pain.','Carry bags in both hands.'],ex:['necktilt','neckturn','shoulderroll'],av:['Cracking the neck.']},
      {id:'base',n:'Base of the neck into the shoulders',x:60,y:23,why:'Pain where the neck meets the shoulders is usually tight shoulder muscles from stress and posture.',
        do:['Shoulder Shrugs and Blade Squeezes.','Drop the shoulders away from the ears often.','Slow breathing for 2 minutes to relax.'],ex:['shoulderroll','bladesqueeze','chintuck'],av:['Hunching over the phone or kitchen counter.']}
    ]},
    shoulder:{n:'Shoulder',view:'front',vb:'14 12 46 34',spots:[
      {id:'front',n:'Front of the shoulder',x:36,y:29,why:'Pain at the front of the shoulder often comes from the tendons of the shoulder getting irritated, especially when lifting the arm or reaching up.',
        do:['Keep the arm moving below the point of pain.','Warm compress before exercise, cold pack after if it aches.','Wall Push-up and Arm Circles, small and slow.'],ex:['armcircle','wallpush','shoulderroll'],av:['Lifting things above the head.']},
      {id:'top',n:'Top or outer side of the shoulder',x:25,y:25,why:'Pain on the outer side that gets worse when you lift the arm to the side is very common after 50 (rotator cuff tendon problems).',
        do:['Raise the arm only as far as it is comfortable.','Sleep on the other side, hugging a pillow.','Gentle Seated Arm Raise, a little higher each week.'],ex:['armraise','armcircle','bladesqueeze'],av:['Sleeping on the painful side.','Jerky movements of the arm.']},
      {id:'stiff',n:'Whole shoulder, very stiff',x:27,y:35,why:'A shoulder that hurts and gets more and more stiff over weeks can be a frozen shoulder. It is more common with diabetes. It slowly gets better with gentle daily stretching.',
        do:['Gentle movement every day, never forced.','Warm compress before moving the arm.','See a doctor or physiotherapist for a plan.'],ex:['armcircle','armraise','shoulderroll'],av:['Keeping the arm still in a sling for long.']},
      {id:'back',n:'Back of the shoulder',x:44,y:24,back:true,why:'Pain at the back of the shoulder often comes from tight muscles around the shoulder blade, from posture or from sleeping on that side.',
        do:['Shoulder Blade Squeeze and Shrugs.','Warm compress for 15 minutes.','Sit tall.'],ex:['bladesqueeze','shoulderroll','wallpush'],av:['Carrying heavy bags on that side.']}
    ]}
  };
  var PFTX = {
    ache:{why:'A dull, constant ache usually means tired, tight or worn tissues.',do:['Warm compress for 15 to 20 minutes, once or twice a day.']},
    sharp:{why:'Sharp pain with movement means that movement is irritating the area right now.',do:['Rest from the movement that hurts for 2 to 3 days, but keep gently moving the rest of the body.','Cold pack for 10 minutes after activity.']},
    stiff:{why:'Stiffness that eases after moving is typical of wear of the joint (arthritis).',do:['Warm compress or a warm bath in the morning.','Move gently before getting up fully: the exercises below are perfect.']},
    swell:{why:'Swelling and warmth mean the area is inflamed.',do:['Cold pack wrapped in a cloth for 10 to 15 minutes, 3 times a day.','Rest it and keep it raised on a pillow.'],red:'See a doctor if the swelling is big, red and hot, or comes with fever.'},
    tingle:{why:'Tingling, numbness or burning usually means a nerve is pressed or irritated.',do:['Avoid positions that bring on the tingling.','Gentle movement and walking.'],red:'See a doctor within a few days. Get help at once if there is weakness, or trouble with urine or stool.'},
    injury:{why:'Pain that started with a fall or a twist can be a sprain, and sometimes a crack in the bone.',do:['Cold pack for 10 to 15 minutes, 3 times a day for the first 2 days.','Rest it.'],red:'See a doctor today if you cannot put weight on it, it looks out of shape, or it is badly swollen or bruised.'}
  };
  var PF = null;
  function pfSvg(view,spots,sel,vb){
    vb = vb || '0 0 100 104'; var vw = +vb.split(' ')[2], R = vw*0.075, r = vw*0.038, fs = vw*0.045;
    var skin = 'url(#pfskin)';
    var front = '<g fill="'+skin+'" stroke="#c99a72" stroke-width=".6">'
      +'<ellipse cx="50" cy="9" rx="6.5" ry="7.5"/><rect x="46" y="15" width="8" height="5" rx="2"/>'
      +'<path d="M34 21 Q50 17 66 21 L70 27 Q72 40 66 50 L64 62 Q50 66 36 62 L34 50 Q28 40 30 27 Z"/>'
      +'<path d="M30 23 Q24 25 22 33 L19 50 Q18 56 21 57 L24 50 L28 36 Z"/><path d="M70 23 Q76 25 78 33 L81 50 Q82 56 79 57 L76 50 L72 36 Z"/>'
      +'<path d="M36 62 Q35 76 35 84 Q34 92 36 100 L44 100 Q46 90 46 82 L49 64 Z"/><path d="M64 62 Q65 76 65 84 Q66 92 64 100 L56 100 Q54 90 54 82 L51 64 Z"/></g>';
    var legs = '<g fill="url(#pfskin)" stroke="#c99a72" stroke-width=".6">'
      +'<path d="M22 4 Q36 0 50 4 L48 40 Q46 48 44 52 Q46 60 44 66 L42 96 L30 96 L28 66 Q26 60 28 52 Q26 46 24 40 Z"/>'
      +'<path d="M54 4 Q68 0 80 4 L78 40 Q76 48 74 52 Q76 60 74 66 L72 96 L60 96 L58 66 Q56 60 58 52 Q56 46 56 40 Z" opacity=".55"/>'
      +'<ellipse cx="36" cy="52" rx="6" ry="5" fill="#e8bf9a" stroke="#c99a72"/></g>';
    var shape = view==='legs' ? legs : front;
    var dots = spots.map(function(s,i){ var on = sel===s.id;
      return '<g class="pf-dot'+(on?' on':'')+'" data-pfspot="'+s.id+'" tabindex="0" role="button" aria-label="'+esc(s.n)+'"><circle cx="'+s.x+'" cy="'+s.y+'" r="'+R+'" class="pf-ring" stroke-width="'+(vw*0.008)+'"/><circle cx="'+s.x+'" cy="'+s.y+'" r="'+r+'" class="pf-core"/>'+(s.back?'<text x="'+(s.x)+'" y="'+(s.y+fs*0.36)+'" text-anchor="middle" class="pf-bk" font-size="'+fs+'">B</text>':'')+'</g>'; }).join('');
    return '<svg viewBox="'+vb+'" class="pf-body" aria-hidden="false"><defs><radialGradient id="pfskin" cx="45%" cy="35%" r="70%"><stop offset="0" stop-color="#f6d8bc"/><stop offset=".7" stop-color="#e7b893"/><stop offset="1" stop-color="#cf9b74"/></radialGradient></defs>'+shape+dots+'</svg>';
  }
  function pfOpen(part){
    var B = PFB[part]; if(!B) return;
    PF = {part:part,step:1,spot:'',type:'',when:''};
    var o = document.createElement('div'); o.className = 'pfov'; o.id = 'pfov'; o.setAttribute('role','dialog'); o.setAttribute('aria-modal','true'); o.setAttribute('aria-label','Find your pain');
    document.body.appendChild(o); document.documentElement.classList.add('gai-lock');
    pfRender(); requestAnimationFrame(function(){ o.classList.add('open'); });
  }
  function pfClose(){ var o = $('pfov'); if(!o) return; o.classList.remove('open'); document.documentElement.classList.remove('gai-lock'); setTimeout(function(){ if(o.parentNode) o.parentNode.removeChild(o); },200); PF = null; }
  function pfSpot(){ var B = PFB[PF.part]; return B.spots.filter(function(s){ return s.id===PF.spot; })[0]; }
  function pfRender(){
    var o = $('pfov'); if(!o || !PF) return; var B = PFB[PF.part], h = '';
    var top = '<div class="pf-top"><button type="button" class="pf-x" data-pf="close" aria-label="Close">×</button><div class="pf-steps">'+[1,2,3,4].map(function(i){ return '<i class="'+(i<PF.step?'done':i===PF.step?'on':'')+'"></i>'; }).join('')+'</div><span class="pf-sn">'+(PF.step<4?'Step '+PF.step+' of 3':'Your advice')+'</span></div>';
    if(PF.step===1){
      h = '<h2>Where exactly does your '+B.n.toLowerCase()+' hurt?</h2><p class="pf-sub">Tap the spot on the body. You can also pick from the list.</p>'
        +'<div class="pf-stage">'+pfSvg(B.view,B.spots,PF.spot,B.vb)+(B.spots.some(function(s){ return s.back; })?'<small class="pf-leg">B = back side</small>':'')+'</div>'
        +'<div class="pf-opts">'+B.spots.map(function(s){ return '<button type="button" class="pf-opt'+(PF.spot===s.id?' on':'')+'" data-pfspot="'+s.id+'"><span class="pf-rad"></span>'+esc(s.n)+'</button>'; }).join('')+'</div>';
    } else if(PF.step===2){
      h = '<h2>What does the pain feel like?</h2><p class="pf-sub">'+esc(pfSpot().n)+'</p><div class="pf-cards">'+PFT.map(function(t){ return '<button type="button" class="pf-card'+(PF.type===t[0]?' on':'')+'" data-pftype="'+t[0]+'"><span class="pf-ic">'+t[1]+'</span><b>'+esc(t[2])+'</b><small>'+esc(t[3])+'</small></button>'; }).join('')+'</div>';
    } else if(PF.step===3){
      h = '<h2>Since when?</h2><p class="pf-sub">'+esc(pfSpot().n)+'</p><div class="pf-opts big">'+PFW.map(function(w){ return '<button type="button" class="pf-opt'+(PF.when===w[0]?' on':'')+'" data-pfwhen="'+w[0]+'"><span class="pf-rad"></span>'+esc(w[1])+'</button>'; }).join('')+'</div>';
    } else h = pfAdvice();
    var nav = PF.step<4 ? '<div class="pf-nav"><button type="button" class="btn ghost" data-pf="back"'+(PF.step===1?' disabled':'')+'>‹ Back</button><button type="button" class="btn pf-next" data-pf="next"'+((PF.step===1&&!PF.spot)||(PF.step===2&&!PF.type)||(PF.step===3&&!PF.when)?' disabled':'')+'>Next ›</button></div>'
      : '<div class="pf-nav"><button type="button" class="btn ghost" data-pf="again">Start again</button><button type="button" class="btn pf-next" data-pf="close">Done</button></div>';
    o.innerHTML = '<div class="pf-in">'+top+'<div class="pf-main">'+h+'</div>'+nav+'</div>';
  }
  function pfAdvice(){
    var B = PFB[PF.part], s = pfSpot(), t = PFTX[PF.type], tl = PFT.filter(function(x){ return x[0]===PF.type; })[0], g = snG();
    var dos = t.do.concat(s.do), reds = [s.red, t.red].filter(Boolean);
    var exs = (s.ex||[]).map(function(id){ return SNM.filter(function(m){ return m[0]===id; })[0]; }).filter(function(m){ return m && snHas(m[0],g); });
    var heat = PF.type==='swell' || PF.type==='injury' || PF.when==='new' && PF.type==='sharp' ? 'cold' : 'heat';
    var careimg = CAREHAS[heat] ? 'assets/care/'+heat+'.webp?v='+CAREHAS[heat] : '';
    return '<div class="pf-res"><small>'+esc(B.n)+' · '+esc(s.n)+'</small><h2>'+esc(tl[2])+'</h2></div>'
      +'<section class="pf-sec"><h3><span>💡</span> What it often means</h3><p>'+esc(s.why)+'</p><p>'+esc(t.why)+'</p></section>'
      +'<section class="pf-sec pf-hc">'+(careimg?'<img src="'+careimg+'" alt="">':'')+'<div><h3><span>'+(heat==='cold'?'🧊':'🔥')+'</span> '+(heat==='cold'?'Use a cold pack':'Use warm heat')+'</h3><p>'+(heat==='cold'?'Ice or a cold pack wrapped in a cloth, 10 to 15 minutes, up to 3 times a day. Never put ice on bare skin.':'A hot water bag or warm towel for 15 to 20 minutes. Not too hot, and not while sleeping.')+'</p></div></section>'
      +'<section class="pf-sec"><h3><span>✅</span> Do this at home</h3><ul>'+dos.map(function(d){ return '<li>'+esc(d)+'</li>'; }).join('')+'</ul></section>'
      +(exs.length?'<section class="pf-sec"><h3><span>🧘</span> Gentle exercises for this</h3><div class="pf-exs">'+exs.map(function(m){ return '<button type="button" class="pf-ex" data-sn="'+m[0]+'"><img src="'+snSrc(m[0],g,'end')+'" alt="" loading="lazy"><b>'+esc(m[2])+'</b><small>'+esc(snDose(m))+'</small></button>'; }).join('')+'</div></section>':'')
      +'<section class="pf-sec"><h3><span>🚫</span> Avoid for now</h3><ul>'+s.av.map(function(d){ return '<li>'+esc(d)+'</li>'; }).join('')+'</ul></section>'
      +'<section class="pf-doc"><h3><span>🩺</span> When to see a doctor</h3>'
        +(PF.when==='long' ? '<p><b>You have had this pain for more than 6 weeks. Please show it to a doctor or physiotherapist</b> to find the exact cause.</p>' : '<p><b>If the pain is not better in 2 to 3 days, or it gets worse, see a doctor.</b></p>')
        +reds.map(function(r){ return '<p class="pf-red">⚠️ '+esc(r)+'</p>'; }).join('')
        +'<p class="pf-fine">This advice is general information to help you at home. It is not a diagnosis and does not replace your doctor.</p></section>';
  }
  document.addEventListener('click',function(e){
    var st = e.target.closest && e.target.closest('[data-pfstart]'); if(st){ pfOpen(st.getAttribute('data-pfstart')); return; }
    if(!PF) return;
    var sp = e.target.closest('[data-pfspot]'); if(sp){ PF.spot = sp.getAttribute('data-pfspot'); pfRender(); return; }
    var ty = e.target.closest('[data-pftype]'); if(ty){ PF.type = ty.getAttribute('data-pftype'); pfRender(); return; }
    var wh = e.target.closest('[data-pfwhen]'); if(wh){ PF.when = wh.getAttribute('data-pfwhen'); pfRender(); return; }
    var b = e.target.closest('[data-pf]'); if(!b) return; var a = b.getAttribute('data-pf');
    if(a==='close') pfClose();
    else if(a==='back'){ PF.step = Math.max(1,PF.step-1); pfRender(); }
    else if(a==='next'){ PF.step++; pfRender(); var m = document.querySelector('.pf-main'); if(m) m.scrollTop = 0; }
    else if(a==='again'){ PF.step = 1; PF.spot = PF.type = PF.when = ''; pfRender(); }
  });
  /* the big "Find your pain" button at the top of each pain tab */
  var _snCareHtml0 = snCareHtml; snCareHtml = function(grp){
    var B = PFB[grp], btn = B ? '<button type="button" class="pf-start" data-pfstart="'+grp+'"><span class="pfs-ic">🎯</span><span class="pfs-tx"><b>Find your '+B.n.toLowerCase()+' pain</b><small>Show exactly where it hurts and how. Get advice made for you in 3 easy steps.</small></span><i aria-hidden="true">›</i></button>' : '';
    return btn + _snCareHtml0(grp);
  };
  /* ==== PAIN FINDER END ==== */
