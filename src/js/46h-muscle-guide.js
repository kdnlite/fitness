  /* ==== MUSCLE GUIDE and PAIN PHOTOS ====
     Muscle guide (inside the Muscle explorer): 4 photos of the same KDN model with the same framing, played one into the next:
     1 outside, 2 under the skin (relaxed), 3 working (contracted), 4 stretched (where strain and pain start).
     Pain photos (inside the Pain finder "Your plan" tab): the painful structure seen from inside, and the model doing the 2 main home-care steps.
     Files: assets/mg/mg-<group>-<g>-<1..4>.webp and assets/pain/spot/<region>-<spot>-<g>-<inside|care1|care2>.webp.
     MGIMG / PFSPOTIMG list the files that exist (version numbers); anything not listed is simply not shown. */
  var MGIMG = {};
  var PFSPOTIMG = {};
  var MGF = [['Outside','What you see in the mirror.'],['Under the skin','The muscle at rest: long, soft fibres lying side by side.'],['Working','The fibres slide over each other and the muscle gets shorter and thicker. That is what moves the bone.'],['Stretched','The muscle is pulled long. A little stretch is healthy; too far or too fast strains the fibres and the tendon, and that is where pain starts (red).']];
  var MGTX = {
    shoulders:['The deltoid covers the shoulder like a cap, with front, side and back parts. Under it, four small rotator cuff muscles hold the ball of the arm in its socket.','Pain often comes from the rotator cuff tendons getting pinched when the arm is lifted overhead with weak or tired muscles.'],
    chest:['The pectorals run from the breastbone to the top of the arm. When they shorten, they push the arm forward and pull it across the body.','Long hours hunched over a phone keep the chest short and tight, which pulls the shoulders forward and strains the upper back.'],
    biceps:['The biceps start at the shoulder and end on the forearm just below the elbow. When they shorten, the elbow bends and the palm turns up.','Lifting too heavy with a straight arm, or a sudden jerk, can strain the tendon at the elbow or the shoulder.'],
    triceps:['The triceps run down the back of the upper arm to the point of the elbow. When they shorten, the elbow straightens.','Too many push-ups or dips too soon can irritate the tendon at the point of the elbow.'],
    forearms:['Many thin muscles run from the elbow to the fingers. The front ones close the hand, the back ones open it and lift the wrist.','Gripping and typing all day overloads the tendons where they join the elbow: tennis or golfer\u2019s elbow.'],
    abs:['The six-pack runs from the ribs to the pelvis and bends the trunk; the obliques on the sides twist it. A deep layer wraps around like a belt and holds the spine steady.','Weak deep core muscles leave the lower back doing all the work, which is a common cause of back pain.'],
    traps:['The trapezius is a big diamond from the skull to the mid back. The top part lifts the shoulders and holds the head up.','Looking down at a phone makes the head heavy for the neck: the upper traps stay tight all day and ache.'],
    upperback:['The lats are the widest muscles of the back and pull the arms down and back. The rhomboids squeeze the shoulder blades together.','Slouching keeps these muscles long and weak, so they tire and ache between the shoulder blades.'],
    lowback:['The erector spinae run beside the spine from the pelvis to the neck. They keep you upright and straighten the back after bending.','Lifting with a rounded back, or sitting for hours, overloads them; most simple back pain is these muscles and the small spine joints.'],
    glutes:['The glutes are the biggest muscles in the body. They straighten the hip and keep the pelvis level when you stand on one leg.','When the glutes are weak from sitting, the lower back and knees take the load and start to hurt.'],
    quads:['The four quadriceps run down the front of the thigh into one tendon over the kneecap. When they shorten, the knee straightens.','Weak quads let the kneecap rub, which is a common cause of front knee pain; strong quads protect the knee.'],
    hamstrings:['The hamstrings run from the sitting bone to just below the knee. They bend the knee and pull the hip back.','Tight hamstrings tilt the pelvis and pull on the lower back; a sudden sprint can tear them.'],
    calves:['The calf has two muscles that join into the Achilles tendon at the heel. They lift the heel in every step. The shin muscle in front lifts the toes.','Doing too much running or uphill walking too soon strains the Achilles tendon and the calf.'],
    hips:['Deep hip muscles turn the leg and keep the hip steady; the hip flexors in front lift the knee.','Long sitting keeps the hip flexors short, which pulls on the lower back and makes the front of the hip ache.']
  };
  function mgSrc(id,g,i){ var k = 'mg-'+id+'-'+g+'-'+i; return MGIMG[k] ? 'assets/mg/'+k+'.webp?v='+MGIMG[k] : ''; }
  function mgHas(id,g){ return [1,2,3,4].every(function(i){ return !!mgSrc(id,g,i); }); }
  function mgHtml(id,g){
    if(!mgHas(id,g)) g = g==='f' ? 'm' : 'f'; if(!mgHas(id,g)) return '';
    var t = MGTX[id] || ['',''];
    return '<div class="mg" id="mg" data-mg="'+id+'"><div class="mg-st" role="img" aria-label="How this muscle works">'+[1,2,3,4].map(function(i){ return '<img src="'+mgSrc(id,g,i)+'" alt="" class="'+(i===1?'on':'')+'" data-i="'+i+'" draggable="false">'; }).join('')+
      '<span class="mg-lb">'+MGF[0][0]+'</span></div><div class="mg-dots">'+MGF.map(function(f,i){ return '<button type="button" data-mgi="'+(i+1)+'" class="'+(i===0?'on':'')+'">'+f[0]+'</button>'; }).join('')+'</div>'+
      '<p class="mg-cap">'+MGF[0][1]+'</p><div class="mg-tx"><p><b>How it works.</b> '+esc(t[0])+'</p><p><b>Why it hurts.</b> '+esc(t[1])+'</p></div></div>';
  }
  /* plays 1 → 2 → 3 → 2 → 4 → 2 → … ; a tap on a step stops on it */
  var MGSEQ = [1,2,3,2,4,2], mgT = null;
  function mgShow(i){ var el = $('mg'); if(!el) return; Array.prototype.forEach.call(el.querySelectorAll('.mg-st img'),function(im){ im.classList.toggle('on', +im.getAttribute('data-i')===i); });
    Array.prototype.forEach.call(el.querySelectorAll('.mg-dots button'),function(b){ b.classList.toggle('on', +b.getAttribute('data-mgi')===i); });
    el.querySelector('.mg-lb').textContent = MGF[i-1][0]; el.querySelector('.mg-cap').textContent = MGF[i-1][1]; }
  function mgStart(){ clearInterval(mgT); var k = 0; if(!$('mg')) return; if(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    mgT = setInterval(function(){ if(!$('mg')){ clearInterval(mgT); return; } k = (k+1) % MGSEQ.length; mgShow(MGSEQ[k]); }, 1900); }
  document.addEventListener('click',function(e){ var b = e.target.closest && e.target.closest('[data-mgi]'); if(!b) return; clearInterval(mgT); mgShow(+b.getAttribute('data-mgi')); });

  function pfSpotSrc(k,part){ var f = k+'-'+part; return PFSPOTIMG[f] ? 'assets/pain/spot/'+f+'.webp?v='+PFSPOTIMG[f] : ''; }
  function pfSpotHtml(){
    if(!PF || !PF.region || !PF.spot) return '';
    var g = pfG(), k = PF.region+'-'+PF.spot+'-'+g, s = pfSp(); if(!s) return '';
    var ins = pfSpotSrc(k,'inside'), c1 = pfSpotSrc(k,'care1'), c2 = pfSpotSrc(k,'care2');
    var h = '';
    if(ins) h += '<section class="pf-sec pf-spin"><h3><span class="pf-si">🔬</span> Inside your body</h3><img src="'+ins+'" alt="" loading="lazy"><p>The part glowing red is where this pain usually comes from.</p></section>';
    if(c1 || c2) h += '<section class="pf-sec"><h3><span class="pf-si">🏠</span> Do this at home</h3><div class="pf-cr">'+[[c1,s.d[0]],[c2,s.d[1]]].filter(function(x){ return x[0]; }).map(function(x){ return '<figure><img src="'+x[0]+'" alt="" loading="lazy"><figcaption>'+esc(x[1]||'')+'</figcaption></figure>'; }).join('')+'</div></section>';
    return h;
  }
  function pfSpotHasInside(){ return !!(PF && PF.region && PF.spot && pfSpotSrc(PF.region+'-'+PF.spot+'-'+pfG(),'inside')); }
