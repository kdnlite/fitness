  /* ==== FOR YOUR FAMILY: CARE GUIDE ==== a short, friendly guide under each pain tab: home care without medicine,
     heat or cold, daily habits, food and water, what to avoid and when to see a doctor. Free for everyone. */
  var SNCARE = {
    daily:{t:'Healthy habits after 50', p:'Small things done every day matter more than a hard workout once a week.', pic:'armraise',
      s:[
        ['💧','Water','About 8 to 10 glasses (2 to 2.5 litres) a day for most people, more in summer. Sip through the day instead of drinking a lot at once. People with heart or kidney problems should drink the amount their doctor says.'],
        ['🚶','Walk every day','Aim for 30 minutes of easy walking on most days, in one go or in three walks of 10 minutes after meals. A walk after dinner also helps blood sugar.'],
        ['😴','Sleep','7 to 8 hours a night. Keep the same sleep and wake time, keep tea and coffee to the morning and put the phone away 30 minutes before bed.'],
        ['🥗','Food','Half the plate vegetables and salad, a quarter dal, paneer, curd, eggs or fish, a quarter roti or rice. Less sugar, less fried food and less salt for blood pressure.'],
        ['🦴','Strong bones','Milk, curd, paneer, ragi and green leaves for calcium. 15 to 20 minutes of morning sun on the arms and face for vitamin D, or a supplement if the doctor advises.'],
        ['🧘','Stay calm and social','Talk to friends, go to the temple or the park, play with grandchildren. A few minutes of slow breathing each day lowers stress and blood pressure.'],
        ['🩺','Yearly check-up','Once a year: blood pressure, sugar, cholesterol, thyroid, vitamin D and B12, eyes and a dental check.']
      ]},
    knee:{t:'Knee pain: care at home', p:'Most everyday knee pain gets better with the right movement, a little heat or cold, and less load on the knee.', pic:'kneeext',
      s:[
        ['🔥','Heat or cold?','Warm compress (hot water bag or a warm towel) for 15 to 20 minutes for stiffness and morning pain. Cold pack (ice wrapped in a cloth, never on bare skin) for 10 to 15 minutes if the knee is swollen or warm after walking.'],
        ['🏠','Home care','Light oil massage around the knee, not on a swollen spot. A knee cap or crepe bandage for long walks. Keep the legs up on a pillow for 15 minutes in the evening if the knee swells.'],
        ['🪑','Daily habits','Use a western toilet or a commode chair. Sit on a chair instead of the floor, and avoid sitting cross-legged or squatting for long. Use the handrail on stairs and go one step at a time.'],
        ['👟','Shoes and weight','Soft, cushioned shoes with a firm back. Every 1 kg of weight you lose takes about 4 kg of load off the knee when you walk.'],
        ['🥛','Food','Plenty of water, vegetables and protein to keep the leg muscles strong. Haldi doodh (turmeric milk) is a comforting habit, but it does not replace exercise or the doctor’s advice.'],
        ['🚫','Avoid','Deep squats, kneeling on a hard floor, jumping, running downhill and long standing without a break.'],
        ['🩺','See a doctor if','The knee is very swollen, red or hot, you cannot put weight on it, it locks or gives way, there is fever, or the pain is not better after 2 weeks.']
      ]},
    back:{t:'Back pain: care at home', p:'Gentle movement heals most back pain faster than bed rest.', pic:'chaircatcow',
      s:[
        ['🔥','Heat or cold?','Cold pack wrapped in a cloth for 10 to 15 minutes in the first 2 days after a strain. After that, a warm compress or hot water bag for 15 to 20 minutes relaxes tight muscles.'],
        ['🚶','Keep moving','Short walks of 5 to 10 minutes a few times a day. Do not lie in bed all day, it makes the back stiffer.'],
        ['🪑','Sitting','Sit back in the chair with a small cushion or rolled towel behind the lower back and feet flat on the floor. Get up and walk for a minute every 30 minutes.'],
        ['🛏️','Sleeping','A firm mattress. Sleep on the side with a pillow between the knees, or on the back with a pillow under the knees. Roll to the side and push up with the arms to get out of bed.'],
        ['🏋️','Lifting','Bend the knees, not the back. Hold things close to the body, do not twist while lifting, and share heavy bags like buckets and shopping.'],
        ['🚫','Avoid','Bending forward to touch the floor with straight legs, sudden twists and lifting heavy things above the head.'],
        ['🩺','See a doctor if','Pain goes down the leg below the knee, there is numbness or weakness in a leg, trouble passing urine or stool, fever, weight loss, or pain after a fall.']
      ]},
    neck:{t:'Neck pain: care at home', p:'Most neck pain comes from posture and stress, and settles with small changes.', pic:'seatedtwist',
      s:[
        ['🔥','Heat','A warm towel or hot water bag on the neck and shoulders for 15 minutes relaxes tight muscles, especially in the evening.'],
        ['📱','Phone and TV','Hold the phone at eye level instead of looking down. Keep the TV straight in front of you, not to one side.'],
        ['🛏️','Pillow','One pillow that keeps the neck in line with the body, not two stacked pillows. Avoid sleeping on the stomach.'],
        ['🧘','Relax','Drop the shoulders away from the ears a few times an hour. Slow breathing for 2 minutes helps tension in the neck.'],
        ['🚫','Avoid','Rolling the head in full circles, cracking the neck and carrying heavy bags on one shoulder.'],
        ['🩺','See a doctor if','Pain or tingling runs down the arm, the hands feel weak, there is dizziness, a bad headache, fever, or pain after a fall or accident.']
      ]},
    shoulder:{t:'Shoulder pain: care at home', p:'A stiff shoulder needs gentle daily movement. Resting it completely makes it stiffer.', pic:'armcircle',
      s:[
        ['🔥','Heat or cold?','Warm compress for 15 minutes before the exercises to loosen the joint. Cold pack in a cloth for 10 minutes after, if it aches.'],
        ['🙆','Move a little every day','Small arm swings and the exercises above, below the point of pain. Go a little higher each week.'],
        ['🛏️','Sleeping','Do not sleep on the painful side. Hug a pillow to support the arm when lying on the other side.'],
        ['👜','Daily habits','Keep things you use often on lower shelves. Carry bags in both hands or close to the body.'],
        ['🚫','Avoid','Lifting heavy things above the head, hanging from bars and sudden jerks of the arm.'],
        ['🩺','See a doctor if','You cannot lift the arm at all, the pain started after a fall, there is swelling or redness, or pain in the left shoulder with chest pain or breathlessness (get help at once).']
      ]},
    balance:{t:'Stay steady: prevent falls', p:'Falls are the biggest cause of injury after 60. A safe home and strong legs prevent most of them.', pic:'heeltoe',
      s:[
        ['🏠','Safe home','Good light at night, especially to the bathroom. Remove loose rugs and wires from the floor. Non-slip mats in the bathroom.'],
        ['🛁','Bathroom','A grab bar near the toilet and in the bathing area. A plastic stool to sit while bathing.'],
        ['👟','Footwear','Slippers with a back strap and a non-slip sole. Avoid walking in socks on smooth floors.'],
        ['🧍','Get up slowly','Sit on the side of the bed for a minute before standing, especially at night, so you do not feel dizzy.'],
        ['👓','Eyes and medicines','Check the eyes every year. Some sleeping, blood pressure and sugar medicines can cause dizziness, so ask the doctor if you feel unsteady.'],
        ['🩺','See a doctor if','You have had a fall, often feel dizzy or faint, or feel unsteady when walking.']
      ]}
  };
  SNCARE.yoga = {t:'Gentle yoga: good to know', p:'Yoga after 50 is about comfort and breath, not flexibility.', pic:'tadasana50',
    s:[
      ['⏰','Best time','Morning before breakfast or evening, 2 hours after a meal.'],
      ['🌬️','Breath','Breathe slowly through the nose. Never hold the breath in a pose.'],
      ['🪑','Use support','A chair, a wall or a cushion is always fine. Skip any pose that hurts.'],
      ['🚫','Avoid','Headstands, deep backbends and fast breathing (kapalbhati) if you have high blood pressure, heart problems, glaucoma or recent surgery.']
    ]};
  /* real photos for the care cards (assets/care/<id>.webp); others use the group's exercise photo */
  var CAREPIC = {'Water':'water','Walk every day':'walk','Sleep':'sleep','Food':'food','Strong bones':'sun','Stay calm and social':'friends','Yearly check-up':'doctor',
    'Heat or cold?':'heat','Home care':'massage','Daily habits':'stairs','Shoes and weight':'shoes','See a doctor if':'doctor','Keep moving':'walk','Sitting':'sit','Sleeping':'sleep',
    'Lifting':'lift','Heat':'heat','Phone and TV':'phone','Pillow':'pillow','Relax':'breathe','Move a little every day':'breathe','Safe home':'bathroom','Bathroom':'bathroom',
    'Footwear':'shoes','Get up slowly':'getup','Best time':'sun','Breath':'breathe','Use support':'sit','Avoid':'','Eyes and medicines':'doctor'};
  var CAREHAS = {"bags":1,"bathroom":1,"breathe":1,"cold":1,"doctor":1,"food":1,"friends":1,"getup":1,"heat":1,"lift":1,"massage":1,"phone":1,"pillow":1,"shoes":1,"sit":1,"sleep":1,"stairs":1,"sun":1,"walk":1};
  function carePic(grp,x){ var id = CAREPIC[x[1]]; if(grp==='back' && x[1]==='Heat or cold?') id = 'cold'; if(grp==='shoulder' && x[1]==='Daily habits') id = 'bags'; if(grp==='back' && x[1]==='Avoid') id = ''; return id && CAREHAS[id] ? 'assets/care/'+id+'.webp?v='+CAREHAS[id] : ''; }
  function snCareHtml(grp){
    var c = SNCARE[grp]; if(!c) return '';
    var g = snG(), pic = c.pic && snHas(c.pic,g) ? snSrc(c.pic,g,'end') : '';
    return '<section class="sncare" aria-label="'+esc(c.t)+'">'
      +'<div class="snc-top">'+(pic?'<img src="'+pic+'" alt="" loading="lazy">':'')+'<div class="snc-tx"><small>Care guide · no medicine</small><h3>'+esc(c.t)+'</h3><p>'+esc(c.p)+'</p></div></div>'
      +'<div class="snc-tiles">'+c.s.map(function(x,i){ var im = carePic(grp,x) || pic, dr = /doctor/i.test(x[1]);
          return '<button type="button" class="snc-tile'+(dr?' dr':'')+'" data-snc="'+i+'"><img src="'+im+'" alt="" loading="lazy"><span class="snc-tsh"></span><span class="snc-tt"><i aria-hidden="true">'+x[0]+'</i><b>'+esc(x[1])+'</b></span></button>'; }).join('')+'</div>'
      +'<p class="snc-note">This guide is general information, not medical advice. For strong, new or long-lasting pain, see a doctor or physiotherapist.</p>'
      +'</section>';
  }
  function snCareRender(){ var el = $('sncare'); if(el) el.innerHTML = snCareHtml(SN.grp); }
  var _snRender0 = snRender; snRender = function(){ _snRender0(); snCareRender(); if(typeof snShareRender==='function') snShareRender(); };
  document.addEventListener('click',function(e){
    var b = e.target.closest && e.target.closest('[data-snc]'); if(!b) return;
    var c = SNCARE[SN.grp], x = c && c.s[+b.getAttribute('data-snc')]; if(!x) return;
    var im = carePic(SN.grp,x) || (c.pic && snHas(c.pic,snG()) ? snSrc(c.pic,snG(),'end') : ''), dr = /doctor/i.test(x[1]);
    var o = document.createElement('div'); o.className = 'yov sncov'; o.setAttribute('role','dialog'); o.setAttribute('aria-label',x[1]);
    o.innerHTML = '<div class="ysh snc-sheet'+(dr?' dr':'')+'"><button type="button" class="yx" data-yx aria-label="Close">×</button>'+(im?'<img class="snc-big" src="'+im+'" alt="">':'')
      +'<div class="snc-body"><small>'+esc(c.t)+'</small><h3><span aria-hidden="true">'+x[0]+'</span> '+esc(x[1])+'</h3><p>'+esc(x[2])+'</p>'
      +'<div class="snc-nav"><button type="button" class="btn ghost" data-sncgo="-1">‹ Back</button><button type="button" class="btn" data-sncgo="1">Next ›</button></div></div></div>';
    document.body.appendChild(o); document.documentElement.classList.add('gai-lock');
    var i0 = +b.getAttribute('data-snc');
    var shut = function(){ o.classList.add('out'); document.documentElement.classList.remove('gai-lock'); setTimeout(function(){ if(o.parentNode) o.parentNode.removeChild(o); },180); };
    o.addEventListener('click',function(ev){
      if(ev.target===o || ev.target.closest('[data-yx]')){ shut(); return; }
      var g = ev.target.closest('[data-sncgo]'); if(!g) return;
      var n = (i0 + +g.getAttribute('data-sncgo') + c.s.length) % c.s.length; shut();
      setTimeout(function(){ var t = document.querySelector('[data-snc="'+n+'"]'); if(t) t.click(); },200);
    });
  });
  /* ==== FOR YOUR FAMILY: CARE GUIDE END ==== */
