  /* ==== PAIN FINDER (Pro+ and menu) ====
     1. Tap the exact muscle on the KDN model photo (front and back, plain underwear like an anatomy chart; map in 46e1).
     2. On a zoomed view of that part, tap exactly where.
     3. What the pain feels like.  4. When it is worse.  5. Since when and how bad.  6. A quick safety check.
     Then: what it often is, the home care doctors and physiotherapists recommend (based on NHS self-care advice),
     gentle exercises, what to avoid, and when to see a doctor. Big text and buttons for people over 50. Not a diagnosis. */
  var PFDOC = 'If the pain is not better in 2 to 3 days, or it gets worse, please see a doctor.';
  /* The parts. v: close-up photos [file, tab name]. s: spots. spot: v photo index (-1 list only), n name, c what it often is, w why,
     d home care (doctor / physio recommended), x gentle exercises (senior ids), a avoid, r red flag, h heat|cold */
  var PFR = {
    knee:{n:'Knee', ic:'🦵', v:[['knee-front','Front'],['knee-back','Back']], s:{
      cap:{v:0,n:'Front, on or around the kneecap',c:'Kneecap pain, or early wear of the knee',w:'Pain around the kneecap is the most common knee pain after 40. The kneecap rubs on the thigh bone, or the cartilage is wearing (osteoarthritis). Stairs, squatting, kneeling and long sitting make it worse.',d:['Keep moving: short, flat walks a few times a day. Movement feeds the joint and eases stiffness.','Strengthen the thigh muscle every day: it takes load off the kneecap.','Warm compress (hot water bag in a towel) for 15 to 20 minutes for stiffness.','If you are overweight, losing even 5 kg takes a lot of load off the knee.','Use the handrail on stairs: up with the good leg first, down with the painful leg first.','Sit on a chair and use a western toilet, not the floor.'],x:['quadset','kneeext','sitstand'],a:['Deep squats, sitting cross-legged or on the floor.','Kneeling on a hard floor.'],h:'heat'},
      below:{v:0,n:'Just below the kneecap',c:'Strain of the kneecap tendon, or irritation from kneeling',w:'Pain just under the kneecap often comes from the strong tendon that joins the kneecap to the shin bone, or a small fluid cushion there that gets irritated by kneeling.',d:['Cut down the activity that brings it on (jumping, kneeling, long stairs) for 1 to 2 weeks.','Cold pack in a towel for 10 to 15 minutes after activity.','Slow thigh-strengthening exercises: they help the tendon heal.','Use a soft cushion if you must kneel for prayer or work.'],x:['quadset','kneeext','heelslide'],a:['Kneeling on hard floors.','Jumping and deep knee bends.'],h:'cold'},
      inner:{v:0,n:'Inner side of the knee',c:'Wear of the inner knee, or a strained ligament or tendon',w:'The inner side takes most of the body weight, so it is the most common place for knee arthritis. A ligament or the tendons just below the inner knee can also get irritated.',d:['Gentle daily movement and short walks on flat ground.','Warm compress for stiffness; cold pack if it is swollen after activity.','Soft, cushioned shoes with good support.','Sleep with a pillow between the knees if lying on the side hurts.'],x:['kneeext','heelslide','quadset'],a:['Sitting with crossed legs.','Long walks on uneven or hilly ground for now.'],h:'heat'},
      outer:{v:0,n:'Outer side of the knee',c:'Tight band on the outer thigh, or wear of the outer knee',w:'Pain on the outer knee often comes from a tight band of tissue that runs down the outside of the thigh, made worse by long walks or stairs. Wear of the outer joint is less common.',d:['Shorter walks on flat ground, a few times a day.','Strengthen the hip: strong hip muscles keep the knee in line.','Warm compress for 15 to 20 minutes, then gentle exercises.'],x:['sideleg','kneeext','legback'],a:['Walking downhill and running.','Sitting with crossed legs.'],h:'heat'},
      above:{v:0,n:'Just above the kneecap',c:'Strain of the thigh tendon above the kneecap',w:'Pain just above the kneecap is usually the big thigh tendon, strained by squatting, stairs or getting up from low seats.',d:['Rest from deep bending for a week or two, but keep walking.','Cold pack after activity; warm compress for morning stiffness.','Slow thigh exercises as the pain settles.'],x:['quadset','kneeext','seatedmarch'],a:['Low sofas and floor sitting.'],h:'cold'},
      back:{v:1,n:'Back of the knee',c:'Tight muscles, or a fluid swelling behind the knee (Baker’s cyst)',w:'Pain or a tight lump behind the knee is often a small fluid swelling (Baker’s cyst), usually linked to arthritis, or a strained hamstring tendon.',d:['Gentle heel slides to keep the knee moving.','Warm compress for tightness.','Raise the leg on a pillow in the evening.'],x:['heelslide','kneeext','legback'],a:['Bending the knee fully under you.'],r:'See a doctor the same day if the calf below is swollen, red, warm or painful: it can be a blood clot.',h:'heat'},
      whole:{v:-1,n:'All around the knee',c:'Knee osteoarthritis (wear of the joint)',w:'Pain all around the knee, with morning stiffness that eases after moving, is typical of knee osteoarthritis. It is very common after 50 and is helped most by exercise and weight control.',d:['Exercise is the main treatment doctors recommend: a little every day.','Warm compress in the morning; cold pack if it swells.','Losing 5 to 10% of body weight greatly reduces knee pain.','Pace your day: break long walks or standing into shorter bits.'],x:['kneeext','seatedmarch','sitstand'],a:['Long standing without a break.','Heavy shopping bags.'],h:'heat'}
    }},
    lowback:{n:'Lower back', ic:'🔻', v:[['lower-back','Back']], s:{
      mid:{v:0,n:'Lower back, in the middle',c:'Muscle or joint strain of the lower back (simple back pain)',w:'This is the most common back pain. It usually comes from strained muscles or stiff joints after lifting, bending or long sitting. Most of it gets better within a few weeks.',d:['Keep moving: the single best thing for back pain. Carry on daily activities as much as you can.','Short walks of 5 to 10 minutes, a few times a day.','Hot water bag in a towel for 15 to 20 minutes to ease muscle spasm.','Do the gentle back exercises below, slowly.','Do not stay in bed: it makes the back stiffer and weaker.'],x:['pelvictilt','kneechest','chaircatcow'],a:['Lying in bed all day.','Heavy lifting and sudden twisting.'],h:'heat'},
      side:{v:0,n:'Lower back, on one side',c:'Strained muscle on one side',w:'Pain on one side of the lower back is usually a strained muscle. Rarely it is the kidney: then it comes with fever, burning urine, or pain that does not change at all when you move.',d:['Warm compress on the sore side.','Gentle side stretches and short walks.','Sleep on the other side with a pillow between the knees.'],x:['chairside','seatedtwist','kneechest'],a:['Twisting and lifting on that side.'],r:'See a doctor today if you also have fever, burning or blood in the urine.',h:'heat'},
      sij:{v:0,n:'Just above the buttock, on one side',c:'Pelvic joint (sacroiliac joint) strain',w:'Pain at the dimple just above the buttock is often the joint between the spine and the pelvis. It can hurt when standing on one leg, climbing stairs or turning in bed.',d:['Keep active with short walks.','Warm compress for 15 to 20 minutes.','Gentle bridge and knee-to-chest exercises.','Take smaller steps on stairs.'],x:['setu50','kneechest','pelvictilt'],a:['Standing on one leg to put on trousers: sit down instead.'],h:'heat'},
      buttock:{v:0,n:'Buttock, or pain going down the leg',c:'Pressed nerve in the lower back (sciatica)',w:'Pain in the buttock that runs down the back of the leg, sometimes with tingling, usually comes from a nerve pressed in the lower back. Most cases get better in 4 to 6 weeks with gentle movement.',d:['Walk a little, often. Avoid sitting for more than 30 minutes at a time.','Warm compress on the lower back and buttock.','Gentle knee-to-chest and pelvic tilt exercises.','Sleep on your side with a pillow between the knees.'],x:['kneechest','pelvictilt','setu50'],a:['Bending forward with straight legs.','Sitting on low, soft sofas for long.'],r:'See a doctor urgently if the leg becomes weak or numb, the area between the legs feels numb, or you have trouble passing urine or stool.',h:'heat'},
      tail:{v:0,n:'Tailbone',c:'Bruised or strained tailbone',w:'Pain right at the tailbone, worse when sitting or getting up from sitting, often follows a fall or long sitting on hard seats.',d:['Use a soft cushion, or a ring cushion, when sitting.','Lean forward a little when you sit.','Warm compress for 15 minutes.'],x:['pelvictilt','seatedmarch'],a:['Sitting on hard chairs for long.'],h:'heat'}
    }},
    upperback:{n:'Upper back', ic:'🔺', v:[['upper-back','Back']], s:{
      between:{v:0,n:'Between the shoulder blades',c:'Tight muscles from posture',w:'Pain between the shoulder blades is usually from slouching, long phone or TV time, or tight muscles. Rarely, pain here comes from the heart or lungs.',d:['Shoulder blade squeezes, many times a day.','Sit tall with a cushion behind the lower back.','Warm compress for 15 minutes.','Phone and TV at eye level.'],x:['bladesqueeze','shoulderroll','chaircatcow'],a:['Looking down at the phone for long.'],r:'Call for help at once if this pain comes with chest pain, breathlessness, sweating or feeling sick.',h:'heat'},
      blade:{v:0,n:'On or around one shoulder blade',c:'Strained muscle around the shoulder blade, or pain from the neck',w:'Pain on the shoulder blade is often a tight or strained muscle. It can also come from the neck, especially with tingling down the arm.',d:['Warm compress for 15 to 20 minutes.','Shoulder rolls and blade squeezes.','Carry bags in both hands.'],x:['shoulderroll','bladesqueeze','chintuck'],a:['Heavy bags on one shoulder.'],h:'heat'},
      spine:{v:0,n:'Middle of the spine',c:'Stiff upper back joints',w:'Pain right on the middle of the spine is usually stiffness of the upper back joints. After 50, especially in women, a sudden sharp pain here after a small fall or lift can be a weak bone (osteoporosis) and needs a doctor.',d:['Gentle cat-cow and twisting in the chair.','Warm compress.','Walk daily and get 15 minutes of morning sun for strong bones.'],x:['chaircatcow','seatedtwist','bladesqueeze'],a:['Lifting heavy things.'],r:'See a doctor if the pain started suddenly after a minor fall, lift or cough.',h:'heat'},
      ribs:{v:0,n:'Side of the ribs',c:'Strained muscle between the ribs',w:'Pain at the side of the ribs, worse with twisting or deep breaths, is often a strained muscle after coughing, lifting or reaching.',d:['Warm compress.','Slow deep breathing a few times an hour.','Gentle side bends in the chair.'],x:['chairside','anulom'],a:['Sudden twisting and reaching.'],r:'See a doctor if it follows a fall, or comes with a cough, fever or breathlessness.',h:'heat'}
    }},
    neck:{n:'Neck', ic:'🧣', v:[['neck','Back']], s:{
      back:{v:0,n:'Back of the neck',c:'Neck strain from posture, or neck wear (spondylosis)',w:'Pain at the back of the neck is mostly from posture: looking down at the phone, reading in bed or a high pillow. Wear of the neck joints (cervical spondylosis) is also very common after 50.',d:['Keep moving the neck gently; do not hold it still.','Chin tuck many times a day.','Use one low, firm pillow that keeps the neck in line with the body.','Warm compress for 15 to 20 minutes.','Phone, book and TV at eye level.'],x:['chintuck','neckturn','necktilt'],a:['Rolling the head in big circles.','Sleeping on the stomach.'],h:'heat'},
      side:{v:0,n:'One side of the neck',c:'Stiff neck from a tight muscle',w:'Pain and stiffness on one side often comes after sleeping in an awkward position, a cold draught, or carrying a bag on one shoulder. It usually settles in a few days.',d:['Warm compress for 15 minutes, 2 or 3 times a day.','Gentle side tilts and turns, never into pain.','Carry bags in both hands.'],x:['necktilt','neckturn','shoulderroll'],a:['Cracking the neck.'],h:'heat'},
      base:{v:0,n:'Base of the neck into the shoulders',c:'Tight shoulder muscles (stress and posture)',w:'Pain where the neck meets the shoulders is usually tight muscles from stress, posture and long sitting.',d:['Shoulder rolls and blade squeezes.','Drop the shoulders away from the ears often.','Slow breathing for 2 minutes to relax.','Warm compress.'],x:['shoulderroll','bladesqueeze','chintuck'],a:['Hunching over the phone or kitchen counter.'],h:'heat'},
      skull:{v:0,n:'Base of the skull',c:'Tension at the top of the neck (can cause headaches)',w:'Pain just under the back of the head often comes with a tension headache, from tight top-of-neck muscles.',d:['Chin tucks, slowly.','Warm compress on the back of the neck.','Take regular breaks from screens; drink enough water.'],x:['chintuck','necktilt'],a:['Reading lying flat with the head propped up.'],r:'Get help at once for a sudden, very severe headache, or neck pain with fever and a stiff neck.',h:'heat'}
    }},
    shoulder:{n:'Shoulder', ic:'💪', v:[['shoulder-front','Front'],['shoulder-back','Back']], s:{
      front:{v:0,n:'Front of the shoulder',c:'Irritated shoulder tendon',w:'Pain at the front of the shoulder, worse when lifting or reaching forward, is often an irritated tendon.',d:['Keep the arm gently moving, below the point of pain.','Cold pack after use; warm compress before exercise.','Avoid lifting and reaching for 2 weeks, then build up slowly.'],x:['armcircle','wallpush','shoulderroll'],a:['Lifting things above the head.'],h:'cold'},
      outer:{v:0,n:'Outer side of the upper arm',c:'Rotator cuff tendon problem (impingement)',w:'Pain on the outer shoulder and upper arm, worse lifting the arm to the side or lying on it, is the most common shoulder pain after 50: the rotator cuff tendons.',d:['Raise the arm only as far as it is comfortable, a little more each week.','Sleep on the other side, hugging a pillow.','Cold pack for 15 minutes after use.','Gentle exercises below every day: it can take a few weeks to ease.'],x:['armraise','armcircle','bladesqueeze'],a:['Sleeping on the painful side.','Reaching behind your back or overhead.'],h:'cold'},
      top:{v:0,n:'Top of the shoulder (the bony point)',c:'Strain of the collarbone joint',w:'Pain right on top, where the collarbone meets the shoulder, often follows a fall or heavy lifting, and hurts reaching across the body.',d:['Rest from heavy lifting.','Cold pack for 10 to 15 minutes.','Gentle shoulder rolls.'],x:['shoulderroll','armcircle'],a:['Reaching across your chest.','Push-ups.'],h:'cold'},
      blade:{v:1,n:'Back of the shoulder',c:'Tight muscles around the shoulder blade',w:'Pain at the back of the shoulder often comes from tight muscles around the shoulder blade, from posture or sleeping on that side.',d:['Shoulder blade squeezes and shoulder rolls.','Warm compress for 15 minutes.','Sit tall.'],x:['bladesqueeze','shoulderroll','wallpush'],a:['Carrying heavy bags on that side.'],h:'heat'},
      stiff:{v:-1,n:'Whole shoulder, very stiff',c:'Frozen shoulder',w:'A shoulder that hurts, especially at night, and slowly gets stiffer over weeks in every direction can be a frozen shoulder. It is more common with diabetes. It does get better, but slowly, over months.',d:['Gentle movement every day, never forced.','Warm compress before moving the arm.','See a doctor or physiotherapist for a proper plan.'],x:['armcircle','armraise','shoulderroll'],a:['Keeping the arm still in a sling for long.'],h:'heat'}
    }},
    elbow:{n:'Elbow', ic:'🦾', v:[['elbow','Elbow']], s:{
      outer:{v:0,n:'Outer side of the elbow',c:'Tennis elbow',w:'Pain on the outside of the elbow, worse when gripping, lifting a bag, opening jars or squeezing clothes, is tennis elbow: an overused tendon. You do not need to play tennis to get it. It gets better, but can take months.',d:['Cut down the gripping and twisting that hurts, for a while.','Cold pack for 10 to 15 minutes, a few times a day.','Lift with the palm facing up, and use both hands.','A tennis elbow strap just below the elbow can help.','Gentle wrist and forearm exercises: research shows these help most.'],x:['wristankle','armraise'],a:['Wringing clothes and opening tight jars.','Heavy shopping bags in that hand.'],h:'cold'},
      inner:{v:0,n:'Inner side of the elbow',c:'Golfer’s elbow',w:'Pain on the inside of the elbow, worse when gripping or bending the wrist, is golfer’s elbow: an overused tendon on the inner side.',d:['Rest from the gripping that hurts.','Cold pack for 10 to 15 minutes.','Gentle wrist stretches and exercises.'],x:['wristankle','armraise'],a:['Heavy gripping and carrying.'],r:'See a doctor if the little and ring fingers go numb or weak.',h:'cold'},
      point:{v:-1,n:'Point of the elbow',c:'Swollen fluid cushion at the elbow (bursitis)',w:'A soft swelling on the point of the elbow often comes from leaning on the elbow on hard surfaces.',d:['Do not lean on that elbow; use a soft pad.','Cold pack for 10 to 15 minutes.'],x:['armcircle'],a:['Leaning on hard tables.'],r:'See a doctor today if the swelling is red and hot, or you have a fever: it can be infected.',h:'cold'}
    }},
    wrist:{n:'Wrist and hand', ic:'✋', v:[['wrist','Palm side']], s:{
      tingle:{v:0,n:'Palm and fingers tingle or go numb',c:'Carpal tunnel syndrome (pressed nerve at the wrist)',w:'Tingling, numbness or pain in the thumb, index and middle fingers, often worse at night, is usually a nerve pressed at the wrist (carpal tunnel). It is more common with diabetes, thyroid problems and after 50.',d:['Wear a wrist splint at night to keep the wrist straight (ask a pharmacist).','Avoid bending the wrist for long, and take breaks from gripping.','Shake the hand gently when it tingles.'],x:['wristankle'],a:['Sleeping with the wrist bent.','Long gripping of tools or phone.'],r:'See a doctor if the hand becomes weak, you drop things, or numbness does not go.',h:''},
      thumbside:{v:0,n:'Thumb side of the wrist',c:'Irritated thumb tendons (De Quervain’s)',w:'Pain on the thumb side of the wrist, worse when lifting, gripping or twisting (like lifting a cup or a grandchild), comes from irritated thumb tendons.',d:['Rest the thumb: a thumb splint helps.','Cold pack for 10 to 15 minutes.','Lift with both hands, palms up.'],x:['wristankle'],a:['Wringing clothes, lifting heavy pans with one hand.'],h:'cold'},
      thumbbase:{v:0,n:'Base of the thumb',c:'Thumb joint arthritis',w:'Aching at the base of the thumb, worse when pinching, writing or opening jars, is very common after 50: wear of the thumb joint.',d:['Warm water soaks for 10 minutes in the morning.','Use thick-handled pens and jar openers.','Gentle thumb circles.'],x:['wristankle'],a:['Pinching and squeezing hard.'],h:'heat'},
      fingers:{v:0,n:'Finger joints',c:'Finger arthritis',w:'Stiff, aching or knobbly finger joints, worse in the morning, are usually hand osteoarthritis.',d:['Warm water soaks and gentle finger bends every morning.','Keep the hands moving through the day.'],x:['wristankle'],a:['Long, tight gripping.'],r:'See a doctor if several joints are swollen, warm and stiff for more than 30 minutes in the morning.',h:'heat'}
    }},
    hip:{n:'Hip', ic:'🦴', v:[['hip','Side']], s:{
      outer:{v:0,n:'Outer side of the hip (bony point)',c:'Outer hip tendon pain (greater trochanteric pain)',w:'Pain on the bony point on the side of the hip, worse lying on that side, climbing stairs or standing on one leg, is very common in women over 50: irritated tendons on the outer hip.',d:['Do not lie on the painful side; put a pillow between the knees.','Do not cross your legs or stand with weight on one hip.','Gentle hip strengthening below.','Cold pack after activity, warm compress for stiffness.'],x:['sideleg','setu50','sitstand'],a:['Sitting cross-legged or on low chairs.','Lying on the painful side.'],h:'cold'},
      groin:{v:0,n:'Front of the hip, or the groin',c:'Hip osteoarthritis',w:'Pain deep in the groin or front of the hip, with stiffness putting on socks or getting out of the car, is typical of wear of the hip joint.',d:['Keep active: walking, swimming or cycling.','Warm compress in the morning.','Use a higher chair and a long shoehorn.','Weight loss helps the hip a lot.'],x:['seatedmarch','sideleg','legback'],a:['Low seats and deep bending.'],h:'heat'},
      buttock:{v:0,n:'Back of the hip, the buttock',c:'Pain from the lower back (often sciatica)',w:'Pain in the buttock is often coming from the lower back, especially if it goes down the leg.',d:['Short, frequent walks.','Warm compress.','Avoid sitting for more than 30 minutes at a time.'],x:['kneechest','pelvictilt','setu50'],a:['Long sitting.'],r:'See a doctor urgently with leg weakness, or trouble passing urine or stool.',h:'heat'},
      thigh:{v:0,n:'Outer thigh',c:'Tight band on the outer thigh',w:'Aching down the outer thigh often comes from a tight band of tissue or the outer hip tendons.',d:['Gentle side leg raises.','Warm compress.','Shorter walks on flat ground.'],x:['sideleg','legback'],a:['Lying on that side.'],h:'heat'}
    }},
    foot:{n:'Foot and ankle', ic:'🦶', v:[['sole','Sole'],['ankle','Side']], s:{
      heel:{v:0,n:'Under the heel',c:'Plantar fasciitis (heel pain)',w:'Sharp pain under the heel, worst with the first steps in the morning or after sitting, is plantar fasciitis: the band under the foot is strained. It is the most common foot pain and can take months to go, but home care works.',d:['Before getting up, stretch: pull the toes back with a towel 10 times.','Roll the foot over a cold water bottle for 10 minutes in the evening.','Wear cushioned shoes with good arch support, at home too. Do not walk barefoot.','Calf stretch against a wall, 3 times a day.','Cold pack in a towel for up to 20 minutes.'],x:['heelraise','wristankle','seatedmarch'],a:['Walking barefoot on hard floors.','Flat chappals and worn-out shoes.'],r:'People with diabetes: show any foot pain to a doctor.',h:'cold'},
      arch:{v:0,n:'Arch of the foot',c:'Strained arch (flat foot or plantar strain)',w:'Aching in the arch after standing or walking is often a strained arch, more common with flat feet and weight gain.',d:['Supportive shoes with an arch, or an arch insole.','Roll the arch over a bottle or ball.','Rest the feet up in the evening.'],x:['heelraise','wristankle'],a:['Flat, unsupportive footwear.'],h:'cold'},
      ball:{v:0,n:'Ball of the foot',c:'Pain under the toes (metatarsalgia)',w:'Burning or aching under the ball of the foot, like walking on a pebble, comes from too much pressure there.',d:['Cushioned shoes with a wide front and a soft insole.','Avoid high heels and thin soles.','Cold pack after walking.'],x:['wristankle','heeltoe'],a:['High heels and tight shoes.'],r:'With tingling or numbness in both feet, see a doctor (check for diabetes and nerves).',h:'cold'},
      achilles:{v:1,n:'Back of the heel',c:'Achilles tendon pain',w:'Pain and stiffness at the back of the heel, above the shoe, worse in the morning and when starting to walk, is the Achilles tendon.',d:['Cut down walking uphill and stairs for a while.','Slow heel raises once it settles a little.','A small heel raise in the shoe can help.','Cold pack after activity.'],x:['heelraise','wristankle'],a:['Running and jumping.','Shoes rubbing the back of the heel.'],r:'If you felt a sudden snap or kick at the back of the heel, see a doctor the same day.',h:'cold'},
      ankle:{v:1,n:'Outer ankle',c:'Ankle sprain or weak ankle',w:'Pain and swelling on the outer ankle, usually after rolling the foot, is a sprain of the ankle ligaments.',d:['First 2 to 3 days: rest, cold pack for 15 to 20 minutes every 2 to 3 hours, and keep the foot raised.','Then start gentle ankle circles and walking.','Wear supportive shoes.'],x:['wristankle','heeltoe','heelraise'],a:['Walking on uneven ground until it settles.'],r:'See a doctor today if you cannot take 4 steps, or the bone is painful to touch.',h:'cold'},
      toe:{v:0,n:'Big toe joint',c:'Bunion, big toe arthritis, or gout',w:'Pain at the big toe joint is often a bunion or wear of the joint. If it came suddenly and is red, hot and very painful, it is likely gout.',d:['Wide, soft shoes with room for the toes.','Cold pack for a hot, swollen joint; drink enough water.'],x:['wristankle'],a:['Tight, pointed shoes.'],r:'A suddenly red, hot, very painful toe needs a doctor (gout or infection).',h:'cold'}
    }}
  };
  var PFTYPE = [
    ['ache','😣','Dull, constant ache','Aches most of the time'],
    ['sharp','⚡','Sharp when I move','Certain movements hurt'],
    ['stiff','🧱','Stiff in the morning','Better after moving around'],
    ['swell','🎈','Swollen, warm or red','Looks puffy or feels hot'],
    ['tingle','✨','Tingling, numb or burning','Pins and needles, or it spreads'],
    ['injury','🤕','After a fall or a twist','It began with an injury']
  ];
  var PFWHEN = [
    ['move','🚶','When I move or use it'],['morning','🌅','First steps in the morning, or after resting'],
    ['sit','🪑','After sitting for long'],['stairs','🪜','Walking or on stairs'],
    ['night','🌙','At night, it wakes me up'],['always','⏱️','All the time, even resting']
  ];
  var PFSINCE = [['new','Less than a week'],['weeks','1 to 6 weeks'],['long','More than 6 weeks']];
  var PFSEV = [['mild','🙂','Mild','I can do my work'],['mod','😕','Moderate','It slows me down'],['bad','😫','Severe','Hard to do daily things']];
  var PFFLAG = [
    ['fever','🤒','Fever, or the area is red and hot'],['weak','🦿','Weakness, or numbness that is spreading'],
    ['fall','⚠️','A fall: I cannot put weight on it, or it looks out of shape'],['chest','❤️','Chest pain, breathlessness or sweating'],
    ['bladder','🚻','New trouble passing urine or stool'],['weight','⚖️','Losing weight without trying']
  ];
  var PFTXT = {
    ache:'A dull ache usually means tired, tight or worn tissues. Gentle heat and regular movement help most.',
    sharp:'Sharp pain with movement means that movement is irritating the area right now. Reduce it for a few days, but keep the rest of the body moving.',
    stiff:'Stiffness that eases after moving is typical of joint wear (osteoarthritis). Morning warmth and gentle movement help.',
    swell:'Swelling and warmth mean the area is inflamed. Cold, rest and raising it help in the first days.',
    tingle:'Tingling, numbness or burning usually means a nerve is pressed or irritated.',
    injury:'Pain that began with a fall or a twist can be a sprain, and sometimes a crack in the bone.'
  };
  var PF = null;
  function pfNew(){ return {step:1,face:'f',region:'',side:'',mu:'',view:0,spot:'',type:'',when:[],since:'',sev:'',flags:[],none:false,tab:'plan'}; }
  /* strictly the profile's own gender: a man's profile sees only the man, a woman's only the woman (never the library's figure switch) */
  function pfG(){ return (typeof gOf==='function' ? gOf() : 'm')==='f' ? 'f' : 'm'; }
  /* open on Pro / Family plans, for gym and trainer members (mem) and for gym owners (gym) */
  function pfOk(){ var lp = typeof licPlan==='function' ? licPlan() : ''; return (typeof fPro==='function' && fPro()) || (typeof snOk==='function' && snOk()) || lp==='par' || (typeof isMem==='function' && isMem()) || (lp==='gym' && typeof licensed==='function' && licensed()); }
  function pfImg(id){ var k = id+'-'+pfG(); return 'assets/pain/'+k+'.webp?v='+(PFV[k]||1); }
  var PFV = {};
  function pfFig(face,g){ return 'assets/pain/fig-'+(g||pfG())+'-'+face+'.webp?v=1'; }
  /* a point on the figure: [x%, y%] for the person's right (r) or left (l) side */
  function pfPt(face,key,side,g){ var p = (PFXY[g||pfG()][face]||{})[key]; if(!p) return null; return p.length===2 ? [p[0],p[1]] : side==='l' ? [p[1],p[2]] : [p[0],p[2]]; }
  function pfPair(face,key){ var p = PFXY[pfG()][face][key]; return !!(p && p.length===3); }
  function pfSideWord(side){ return side==='r' ? 'Right' : side==='l' ? 'Left' : ''; }
  function pfOpen(region){
    if(!pfOk()){ if(typeof openPlans==='function') openPlans(); else show('s-pay'); return; }
    PF = pfNew();
    if(region && PFR[region]){ PF.region = region; PF.step = 2; }
    var o = document.createElement('div'); o.className = 'pfov'; o.id = 'pfov'; o.setAttribute('role','dialog'); o.setAttribute('aria-modal','true'); o.setAttribute('aria-label','Pain finder');
    document.body.appendChild(o); document.documentElement.classList.add('gai-lock');
    pfRender(); requestAnimationFrame(function(){ o.classList.add('open'); });
  }
  function pfClose(){ var o = $('pfov'); if(!o) return; o.classList.remove('open'); document.documentElement.classList.remove('gai-lock'); setTimeout(function(){ if(o.parentNode) o.parentNode.removeChild(o); },200); PF = null; }
  function pfSp(){ var R = PFR[PF.region]; return R && R.s[PF.spot]; }
  /* a side word only for parts that come in pairs (not the middle of the neck or back) */
  function pfSideName(){
    if(PF.region && PFVIEW[PF.region] && !pfRegPaired(PF.region)) return '';
    if(PF.spot && PFVIEW[PF.region]){ var V = PFVIEW[PF.region], a = V.at[PF.spot]; if(a && typeof a[1]==='string' && !pfPair(V.v[a[0]][0],a[1])) return ''; }
    return PF.side==='r' ? 'Right ' : PF.side==='l' ? 'Left ' : ''; }
  /* the highlighted muscle: an ellipse in a 100 x 150 box (the photo is 2:3) */
  function pfEll(face,key,side,x,y,cls,scale){
    var mk = PFMU[key] ? key : PFSPMU[key], m = PFMU[mk]; if(!m) return '';
    var k = (pfG()==='f' ? .9 : 1)*(scale||1), rx = m[6]*k, ry = m[7]*k, rot = m[8];
    if(m[1]==='p' && ((face==='f' && side==='l') || (face==='b' && side==='r'))) rot = -rot;
    return '<ellipse class="'+(cls||'pf-mu')+'" cx="'+x+'" cy="'+(y*1.5)+'" rx="'+rx.toFixed(2)+'" ry="'+ry.toFixed(2)+'" transform="rotate('+rot+' '+x+' '+(y*1.5)+')"/>';
  }
  var PFDEFS = '<defs><radialGradient id="pfgr"><stop offset="0" stop-color="#ff2d3d" stop-opacity=".85"/><stop offset=".7" stop-color="#e11d2e" stop-opacity=".55"/><stop offset="1" stop-color="#b3121f" stop-opacity=".25"/></radialGradient></defs>';
  /* all the muscles you can tap on one side of the body */
  function pfHits(face){
    var g = pfG(), out = [];
    Object.keys(PFMU).forEach(function(k){ var m = PFMU[k]; if(m[0]!==face) return; var p = PFXY[g][face][k]; if(!p) return;
      if(p.length===2) out.push({k:k,side:'',x:p[0],y:p[1]}); else { out.push({k:k,side:'r',x:p[0],y:p[2]}); out.push({k:k,side:'l',x:p[1],y:p[2]}); } });
    return out;
  }
  /* step 1: the body photo, front and back, every muscle can be tapped */
  function pfFaceHtml(face){
    var hits = pfHits(face), sel = PF.mu && PFMU[PF.mu][0]===face ? hits.filter(function(h){ return h.k===PF.mu && h.side===PF.side; })[0] : null;
    return '<div class="pfb-face pfb-'+face+'" data-face="'+face+'"><img src="'+pfFig(face)+'" alt="'+(face==='f'?'Front':'Back')+' of the body" draggable="false">'
      +'<svg class="pfb-svg" viewBox="0 0 100 150" preserveAspectRatio="none" aria-hidden="true">'+PFDEFS+(sel ? pfEll(face,sel.k,sel.side,sel.x,sel.y,'pf-mu on',1.15) : '')+'</svg>'
      +hits.map(function(h){ var m = PFMU[h.k], on = sel && sel===h;
        return '<button type="button" class="pfb-dot'+(on?' on':'')+'" style="left:'+h.x+'%;top:'+h.y+'%" data-pfmu="'+h.k+'" data-pfside="'+h.side+'" aria-label="'+esc((h.side?pfSideWord(h.side)+' ':'')+m[2]+', '+m[3])+'"><i></i></button>'; }).join('')
      +'</div>';
  }
  function pfThumb(region,size){
    var V = PFVIEW[region], g = pfG(), key = null, face = 'f';
    Object.keys(V.at).some(function(s){ var a = V.at[s], v = V.v[a[0]]; if(v[0].indexOf('img:')===0) return false; face = v[0]; key = a[1]; return true; });
    var p = key ? pfPt(face,key,'r') : [50,50], W = size*5.2, H = W*1.5;
    return 'background-image:url('+pfFig(face)+');background-size:'+W.toFixed(0)+'px '+H.toFixed(0)+'px;background-position:'+(-(p[0]/100*W-size/2)).toFixed(1)+'px '+(-(p[1]/100*H-size/2)).toFixed(1)+'px';
  }
  function pfThumbAt(face,key,side,size){ var p = pfPt(face,key,side)||[50,50], W = size*4.6, H = W*1.5;
    return 'background-image:url('+pfFig(face)+');background-size:'+W.toFixed(0)+'px '+H.toFixed(0)+'px;background-position:'+(-(p[0]/100*W-size/2)).toFixed(1)+'px '+(-(p[1]/100*H-size/2)).toFixed(1)+'px'; }
  function pfBodyHtml(){
    var mu = PF.mu ? PFMU[PF.mu] : null;
    var card = mu ? '<div class="pfb-pick"><span class="pfb-pi" style="'+pfThumbAt(mu[0],PF.mu,PF.side,54)+'"></span><span class="pfb-pt"><small>'+(PF.side?esc(pfSideWord(PF.side))+' side · ':'')+esc(PFR[mu[4]].n)+'</small><b>'+esc(mu[2])+'</b><em>'+esc(mu[3])+'</em></span><button type="button" class="pfb-go" data-pf="next">This is it ›</button></div>'
      : '<div class="pfb-pick pfb-empty"><span class="pfb-hand">👆</span><span class="pfb-pt"><b>Tap the exact spot that hurts</b><em>The muscle lights up and shows its name. Swipe or tap Back to see the back.</em></span></div>';
    return '<div class="pfb"><div class="pfb-seg" role="tablist"><button type="button" data-pfturn="f" class="'+(PF.face==='f'?'on':'')+'">Front</button><button type="button" data-pfturn="b" class="'+(PF.face==='b'?'on':'')+'">Back</button><i class="pfb-segi"></i></div>'
      +'<div class="pfb-stage" id="pfbst"><div class="pfb-glow"></div><div class="pfb-flip'+(PF.face==='b'?' back':'')+'" id="pfbflip">'+pfFaceHtml('f')+pfFaceHtml('b')+'</div><span class="pfb-hint">⟲ Swipe to turn</span></div>'
      +card+'</div>'
      +'<p class="pf-or">or choose the part</p><div class="pf-chips">'+PFORD.map(function(k){ var R = PFR[k]; return '<button type="button" class="pf-chip'+(PF.region===k&&!PF.mu?' on':'')+'" data-pfreg="'+k+'"><span class="pf-cth" style="'+pfThumb(k,44)+'"></span><b>'+esc(R.n)+'</b></button>'; }).join('')+'</div>';
  }
  function pfBodyWire(){
    var st = $('pfbst'); if(!st) return; var x0 = null, y0 = 0, t0 = 0;
    st.addEventListener('pointerdown',function(e){ x0 = e.clientX; y0 = e.clientY; t0 = Date.now(); });
    st.addEventListener('pointerup',function(e){ if(x0==null) return; var dx = e.clientX-x0, dy = e.clientY-y0; x0 = null;
      if(Math.abs(dx)>40 && Math.abs(dx)>Math.abs(dy)){ pfTurn(PF.face==='f'?'b':'f'); return; }
      if(Math.abs(dx)<12 && Math.abs(dy)<12) pfTapBody(e); });
  }
  function pfTurn(face){ if(!PF || PF.face===face) return; PF.face = face; var fl = $('pfbflip'); if(fl) fl.classList.toggle('back',face==='b');
    Array.prototype.forEach.call(document.querySelectorAll('[data-pfturn]'),function(b){ b.classList.toggle('on',b.getAttribute('data-pfturn')===face); }); }
  /* a tap anywhere on the body picks the nearest muscle */
  function pfTapBody(e){
    var fc = document.querySelector('.pfb-'+PF.face); if(!fc) return; var r = fc.getBoundingClientRect(); if(!r.width) return;
    var x = (e.clientX-r.left)/r.width*100, y = (e.clientY-r.top)/r.height*100, best = null, bd = 1e9;
    var dot = e.target.closest && e.target.closest('[data-pfmu]');
    if(dot){ best = {k:dot.getAttribute('data-pfmu'),side:dot.getAttribute('data-pfside')}; }
    else pfHits(PF.face).forEach(function(h){ var d = Math.pow(h.x-x,2)+Math.pow((h.y-y)*1.5,2); if(d<bd){ bd = d; best = h; } });
    if(!best || (!dot && bd>110)) return;
    pfPickMu(best.k,best.side);
  }
  function pfPickMu(k,side){
    var m = PFMU[k]; PF.mu = k; PF.side = side||''; PF.region = m[4]; PF.spot = m[5]; PF.view = 0;
    var at = PFVIEW[m[4]].at[m[5]]; if(at) PF.view = at[0];
    if(navigator.vibrate) try{ navigator.vibrate(8); }catch(er){}
    var m0 = document.querySelector('.pf-main'), y = m0 ? m0.scrollTop : 0; pfRender(); m0 = document.querySelector('.pf-main'); if(m0) m0.scrollTop = y;
    var pk = document.querySelector('.pfb-pick'); if(pk && m0){ var r = pk.getBoundingClientRect(), mr = m0.getBoundingClientRect(); if(r.bottom>mr.bottom-4) m0.scrollTo({top:m0.scrollTop+(r.bottom-mr.bottom)+12,behavior:'smooth'}); }
  }
  /* zoomed photo of one part, with the exact spots (step 2 and the guide) */
  function pfRegPaired(region){ var V = PFVIEW[region]; return Object.keys(V.at).some(function(s){ var a = V.at[s], f = V.v[a[0]][0]; return typeof a[1]==='string' && f.indexOf('img:')<0 && pfPair(f,a[1]); }); }
  function pfZoom(region,vi,opts){
    opts = opts||{}; var V = PFVIEW[region], R = PFR[region], vw = V.v[vi], face = vw[0], side = PF.side||'r', sel = opts.spot;
    var spots = Object.keys(V.at).filter(function(s){ return V.at[s][0]===vi && R.s[s]; });
    if(face.indexOf('img:')===0){
      return '<div class="pfz pfz-img"><div class="pfz-in" style="left:0;top:0;width:100%"><img src="'+pfImg(face.slice(4))+'" alt="'+esc(R.n)+'">'
        +(opts.still ? '' : spots.map(function(s){ var p = V.at[s][1]; return '<button type="button" class="pfz-spot'+(sel===s?' on':'')+'" style="left:'+p[0]+'%;top:'+p[1]+'%" data-pfspot="'+s+'" aria-label="'+esc(R.s[s].n)+'"><i></i></button>'; }).join(''))
        +(opts.still && sel && V.at[sel] && V.at[sel][0]===vi ? '<i class="pfz-dot" style="left:'+V.at[sel][1][0]+'%;top:'+V.at[sel][1][1]+'%"></i>' : '')+'</div></div>';
    }
    var pts = {}; spots.forEach(function(s){ var p = pfPt(face,V.at[s][1],side); if(p) pts[s] = p; });
    var keys = opts.still && sel && pts[sel] ? [sel] : Object.keys(pts); if(!keys.length) return '';
    var x0 = 100, x1 = 0, y0 = 100, y1 = 0; keys.forEach(function(s){ var p = pts[s]; x0 = Math.min(x0,p[0]); x1 = Math.max(x1,p[0]); y0 = Math.min(y0,p[1]); y1 = Math.max(y1,p[1]); });
    var CH = opts.ch||125, CY = opts.cy||CH/2;  /* container height and where the spot should sit, in % of its width */
    var pad = opts.still ? 11 : 9, w = x1-x0+pad*2, h = (y1-y0)+pad*2/1.5;
    var s = Math.max(1.5,Math.min(opts.smax||(opts.still?3.4:(keys.length<2?2.8:3.8)),100/w,(CH/1.5)/h)), cx = (x0+x1)/2, cy = (y0+y1)/2;
    var left = Math.max(-(s-1)*100,Math.min(0,-(cx/100*s-.5)*100)), top = Math.max(-(150*s-CH),Math.min(0,-(cy/100*150*s-CY)));
    var ell = sel && pts[sel] ? pfEll(face,V.at[sel][1],side,pts[sel][0],pts[sel][1],'pf-mu on',PFMU[V.at[sel][1]]?1:.7) : '';
    return '<div class="pfz'+(opts.still?' still':'')+'"><div class="pfz-in" style="width:'+(s*100).toFixed(1)+'%;left:'+left.toFixed(1)+'%;top:'+top.toFixed(1)+'cqw"><img src="'+pfFig(face)+'" alt="'+esc(R.n)+'" draggable="false">'
      +'<svg class="pfb-svg" viewBox="0 0 100 150" preserveAspectRatio="none" aria-hidden="true">'+PFDEFS+ell+'</svg>'
      +(opts.still ? (sel && pts[sel] ? '<i class="pfz-dot" style="left:'+pts[sel][0]+'%;top:'+pts[sel][1]+'%"></i>' : '')
        : Object.keys(pts).map(function(k){ var p = pts[k]; return '<button type="button" class="pfz-spot'+(sel===k?' on':'')+'" style="left:'+p[0]+'%;top:'+p[1]+'%" data-pfspot="'+k+'" aria-label="'+esc(R.s[k].n)+'"><i></i></button>'; }).join(''))
      +'</div></div>';
  }
  function pfPartHtml(){
    var R = PFR[PF.region], V = PFVIEW[PF.region], paired = pfRegPaired(PF.region);
    if(paired && !PF.side) PF.side = 'r';
    var h = '<div class="pf-photo">';
    if(V.v.length>1 || paired){
      h += '<div class="pf-vbar">'+(V.v.length>1 ? '<div class="pf-vtabs">'+V.v.map(function(v,i){ return '<button type="button" data-pfview="'+i+'" class="'+(PF.view===i?'on':'')+'">'+esc(v[1])+'</button>'; }).join('')+'</div>' : '<span></span>')
        +(paired ? '<div class="pf-side"><button type="button" data-pfsd="r" class="'+(PF.side==='r'?'on':'')+'">Right</button><button type="button" data-pfsd="l" class="'+(PF.side==='l'?'on':'')+'">Left</button></div>' : '')+'</div>';
    }
    h += pfZoom(PF.region,PF.view,{spot:PF.spot})+'</div>';
    if(PF.spot && typeof pfAnatMini==='function') h += pfAnatMini();
    h += '<div class="pf-opts">'+Object.keys(R.s).map(function(k){ var s = R.s[k], at = V.at[k], mk = at && typeof at[1]==='string' ? (PFMU[at[1]] ? at[1] : PFSPMU[at[1]]) : '';
      return '<button type="button" class="pf-opt'+(PF.spot===k?' on':'')+'" data-pfspot="'+k+'"><span class="pf-oth" style="'+pfOptThumb(k,58)+'"><i></i></span><span class="pf-ot"><b>'+esc(s.n)+'</b>'+(at&&PFSPN[at[1]]?'<small>'+esc(PFSPN[at[1]])+'</small>':mk&&PFMU[mk]?'<small>'+esc(PFMU[mk][3])+'</small>':(at?'':'<small>The whole area</small>'))+'</span><span class="pf-rad"></span></button>'; }).join('')+'</div>';
    return h;
  }
  /* round photo of the exact spot, for each choice in step 2 */
  function pfOptThumb(k,size){
    var V = PFVIEW[PF.region], at = V.at[k]; if(!at) return pfThumb(PF.region,size)+';--dot:none';
    var face = V.v[at[0]][0];
    if(face.indexOf('img:')===0){ var W = size*2.6, H = W*1.25, p = at[1]; return 'background-image:url('+pfImg(face.slice(4))+');background-size:'+W.toFixed(0)+'px '+H.toFixed(0)+'px;background-position:'+(-(p[0]/100*W-size/2)).toFixed(1)+'px '+(-(p[1]/100*H-size/2)).toFixed(1)+'px'; }
    return pfThumbAt(face,at[1],PF.side||'r',size);
  }
  function pfCards(list,key,multi){
    return '<div class="pf-cards'+(list.length===3?' c3':'')+'">'+list.map(function(t){ var on = multi ? PF[key].indexOf(t[0])>=0 : PF[key]===t[0];
      return '<button type="button" class="pf-card'+(on?' on':'')+'" data-pfset="'+key+'" data-v="'+t[0]+'"'+(multi?' data-multi="1"':'')+'><span class="pf-ic">'+t[1]+'</span><b>'+esc(t[2])+'</b>'+(t[3]?'<small>'+esc(t[3])+'</small>':'')+'<i class="pf-tick">✓</i></button>'; }).join('')+'</div>';
  }
  var PFSTEPS = 6;
  function pfLabel(){ var R = PFR[PF.region], s = pfSp(); return s ? pfSideName()+R.n+' · '+s.n : ''; }
  function pfRender(){
    var o = $('pfov'); if(!o || !PF) return; var h = '', R = PFR[PF.region], s = pfSp(), lbl = pfLabel();
    var top = '<div class="pf-top"><button type="button" class="pf-x" data-pf="close" aria-label="Close">×</button><div class="pf-steps">'+[1,2,3,4,5,6].map(function(i){ return '<i class="'+(i<PF.step?'done':i===PF.step?'on':'')+'"></i>'; }).join('')+'</div><span class="pf-sn">'+(PF.step<=PFSTEPS?'Step '+PF.step+' of '+PFSTEPS:'Your guide')+'</span></div>';
    if(PF.step===1) h = '<h2>Where does it hurt?</h2><p class="pf-sub">Tap the exact spot on the body. We will show you the muscle.</p>'+pfBodyHtml();
    else if(PF.step===2) h = '<h2>Exactly where in your '+esc((pfSideName()+R.n).toLowerCase())+'?</h2><p class="pf-sub">Tap the spot on the photo, or choose below.</p>'+pfPartHtml();
    else if(PF.step===3) h = '<h2>What does the pain feel like?</h2><p class="pf-sub pf-lbl">'+esc(lbl)+'</p>'+pfCards(PFTYPE,'type');
    else if(PF.step===4) h = '<h2>When is it worse?</h2><p class="pf-sub">Tap all that are true.</p>'+pfCards(PFWHEN,'when',1);
    else if(PF.step===5) h = '<h2>Since when?</h2><div class="pf-seg3">'+PFSINCE.map(function(w){ return '<button type="button" class="'+(PF.since===w[0]?'on':'')+'" data-pfset="since" data-v="'+w[0]+'">'+esc(w[1])+'</button>'; }).join('')+'</div><h3 class="pf-h3">How bad is it?</h3>'+pfCards(PFSEV,'sev');
    else if(PF.step===6) h = '<h2>A quick safety check</h2><p class="pf-sub">Do you have any of these? Tap all that are true.</p>'+pfCards(PFFLAG,'flags',1)+'<button type="button" class="pf-none'+(PF.none?' on':'')+'" data-pfnone="1"><i>✓</i> None of these</button>';
    else h = pfAdvice();
    if(PF.step>=3 && PF.step<=PFSTEPS && typeof pfAnatMini==='function') h = pfAnatMini()+h;
    var ok = PF.step===1 ? !!PF.region : PF.step===2 ? !!PF.spot : PF.step===3 ? !!PF.type : PF.step===4 ? PF.when.length>0 : PF.step===5 ? !!(PF.since&&PF.sev) : PF.step===6 ? (PF.flags.length>0||PF.none) : true;
    var nav = PF.step<=PFSTEPS ? '<div class="pf-nav"><button type="button" class="pf-btn ghost" data-pf="back"'+(PF.step===1?' disabled':'')+'>‹ Back</button><button type="button" class="pf-btn pf-next" data-pf="next"'+(ok?'':' disabled')+'>'+(PF.step===PFSTEPS?'See my guide':'Next')+' <span>›</span></button></div>'
      : '<div class="pf-nav"><button type="button" class="pf-btn ghost" data-pf="again">Another pain</button><button type="button" class="pf-btn pf-next" data-pf="close">Done <span>✓</span></button></div>';
    o.innerHTML = '<div class="pf-in">'+top+'<div class="pf-main">'+h+'</div>'+nav+'</div>';
    if(PF.step===1) pfBodyWire();
  }
  function pfCare(id,ttl,txt){ var pic = pfCarePic(id);
    return '<div class="pf-care">'+(pic?'<img src="'+pic+'" alt="" loading="lazy">':'')+'<div><b>'+ttl+'</b>'+(txt?'<p>'+txt+'</p>':'')+'</div></div>'; }
  function pfExPics(id){ var g = pfG();
    if(g==='f') return (typeof EXPHF!=='undefined' && EXPHF[id]) ? ['assets/ex/'+id+'-f-start.webp?v='+EXPHF[id],'assets/ex/'+id+'-f-end.webp?v='+EXPHF[id]] : null;
    return (typeof EXPH!=='undefined' && EXPH[id]) ? ['assets/ex/'+id+'-start.webp?v='+EXPH[id],'assets/ex/'+id+'-end.webp?v='+EXPH[id]] : null; }
  /* daily-life photo for this profile only: a photo of the other sex is never shown */
  function pfCarePic(id){ var g = pfG(), k = id+'-'+g;
    if(typeof PFCAREG!=='undefined' && PFCAREG[k]) return 'assets/pain/day/'+k+'.webp?v='+PFCAREG[k];
    var w = typeof PFCARESEX!=='undefined' ? PFCARESEX[id] : null;
    return (w==='n' || w===g) && typeof CAREHAS!=='undefined' && CAREHAS[id] ? 'assets/care/'+id+'.webp?v='+CAREHAS[id] : ''; }
  function pfExList(){
    var s = pfSp(), g = pfG(), out = [];
    (s.x||[]).forEach(function(id){ var m = SNM.filter(function(x){ return x[0]===id; })[0]; if(m && snHas(id,g)) out.push({sn:1,id:id,n:m[2],tag:m[1]==='yoga'?'Gentle yoga':'Gentle',dose:snDose(m),pics:[snSrc(id,g,'start'),snSrc(id,g,'end')]}); });
    (PFX2[PF.region+'.'+PF.spot]||[]).forEach(function(id){ var e = PFEX[id], p = pfExPics(id); if(e && p) out.push({id:id,n:e[0],tag:e[1],dose:e[2],pics:p}); });
    return out;
  }
  function pfFlags(){
    var s = pfSp(), w = PF.when, fl = PF.flags, urgent = [], soon = [];
    if(fl.indexOf('chest')>=0) urgent.push('Chest pain, breathlessness or sweating: call an ambulance (112) now.');
    if(fl.indexOf('bladder')>=0) urgent.push('New trouble passing urine or stool with this pain: go to a hospital emergency today.');
    if(fl.indexOf('weak')>=0) urgent.push('Weakness or spreading numbness: see a doctor today.');
    if(fl.indexOf('fall')>=0) urgent.push('After a fall, if you cannot put weight on it or it looks out of shape: get it checked and X-rayed today.');
    if(fl.indexOf('fever')>=0) soon.push('Fever, or a red, hot area: see a doctor today, it may be an infection.');
    if(fl.indexOf('weight')>=0) soon.push('Pain with weight loss you did not try for: please see a doctor soon.');
    if(w.indexOf('night')>=0 && w.indexOf('always')>=0) soon.push('Pain that is there all the time and wakes you at night should be checked by a doctor.');
    if(PF.sev==='bad') soon.push('Severe pain that stops your daily work: see a doctor within a day or two.');
    if(s.r) soon.push(s.r);
    return {urgent:urgent,soon:soon};
  }
  function pfTips(){ var w = PF.when, tip = [];
    if(w.indexOf('morning')>=0) tip.push('Mornings: before getting out of bed, gently move the painful part 10 times under the blanket.');
    if(w.indexOf('sit')>=0) tip.push('Stand up and walk for 2 minutes after every 30 minutes of sitting. Set a phone reminder.');
    if(w.indexOf('stairs')>=0) tip.push('On stairs use the handrail. Going up, lead with the good leg; coming down, lead with the painful leg.');
    if(w.indexOf('night')>=0) tip.push('At night, use pillows to support the painful part. Gentle warmth before bed helps.');
    if(w.indexOf('move')>=0) tip.push('Do the movements that hurt less often, slower and with less weight, but do not stop moving altogether.');
    return tip; }
  function pfHeat(){ var s = pfSp(); return (PF.type==='swell'||PF.type==='injury'||(PF.since==='new'&&PF.type==='sharp')) ? 'cold' : PF.type==='tingle' ? '' : (s.h||'heat'); }
  var PFTAGS = {Stretch:'st',Mobility:'mo',Strengthen:'sg',Move:'mv',Gentle:'ge','Gentle yoga':'ge'};
  function pfAdvice(){
    var R = PFR[PF.region], s = pfSp(), V = PFVIEW[PF.region], at = V.at[PF.spot], heat = pfHeat(), F = pfFlags(), tips = pfTips(), exs = pfExList();
    var vi = at ? at[0] : 0, mk = at && typeof at[1]==='string' ? (PFMU[at[1]] ? at[1] : PFSPMU[at[1]]) : '', mname = at && PFSPN[at[1]] ? PFSPN[at[1]] : mk && PFMU[mk] ? PFMU[mk][3] : '';
    var sevW = {mild:'Mild',mod:'Moderate',bad:'Severe'}[PF.sev]||'', sinceW = (PFSINCE.filter(function(x){ return x[0]===PF.since; })[0]||['',''])[1];
    var typeW = (PFTYPE.filter(function(x){ return x[0]===PF.type; })[0]||['','',''])[2];
    var hero = '<div class="pf-hero">'+pfZoom(PF.region,at?vi:0,{spot:at?PF.spot:'',still:1,ch:100,cy:34,smax:2.3})
      +'<div class="pf-htx"><small>'+esc(pfSideName()+R.n)+' · '+esc(s.n)+'</small>'+(mname?'<span class="pf-hmu">'+esc(mname)+'</span>':'')+'<span class="pf-hof">Often this is</span><h2>'+esc(s.c)+'</h2>'
      +'<div class="pf-hchips">'+(typeW?'<i>'+esc(typeW)+'</i>':'')+(sinceW?'<i>'+esc(sinceW)+'</i>':'')+(sevW?'<i class="sv-'+PF.sev+'">'+esc(sevW)+'</i>':'')+'</div></div></div>';
    var urg = F.urgent.length ? '<div class="pf-urgent"><h3>🚨 Please get medical help</h3>'+F.urgent.map(function(u){ return '<p>'+esc(u)+'</p>'; }).join('')+'</div>' : '';
    var tabs = [['plan','📋','Your plan'],['ex','🏋️','Exercises'],['day','🏠','Daily life'],['doc','🩺','Doctor']];
    var tb = '<div class="pf-tabs" role="tablist">'+tabs.map(function(t){ return '<button type="button" role="tab" data-pftab="'+t[0]+'" class="'+(PF.tab===t[0]?'on':'')+'"><span>'+t[1]+'</span>'+t[2]+(t[0]==='ex'&&exs.length?'<em>'+exs.length+'</em>':'')+(t[0]==='doc'&&F.soon.length?'<em class="r">'+F.soon.length+'</em>':'')+'</button>'; }).join('')+'</div>';
    var body = '';
    if(PF.tab==='plan'){
      var d = s.d.slice(), st1 = [], st2 = [], st3 = [];
      st1.push(heat==='cold' ? 'Cold pack wrapped in a towel, 10 to 15 minutes, up to 3 times a day.' : heat==='heat' ? 'Warm compress (hot water bag in a towel), 15 to 20 minutes, 2 or 3 times a day.' : 'Rest the hand or limb in a comfortable position; avoid what brings on the tingling.');
      st1.push('Relative rest: avoid only what hurts, keep the rest of your body moving.'); if(d[0]) st1.push(d[0]);
      d.slice(1,3).forEach(function(x){ st2.push(x); }); st2.push('Start the gentle exercises in the Exercises tab, slowly, once a day.');
      d.slice(3).forEach(function(x){ st3.push(x); }); st3.push('Add the strengthening exercises, a little more each week.'); st3.push('Go back to sport or the gym slowly: start with about half your usual weight or distance.');
      body = '<section class="pf-sec"><h3><span class="pf-si">💡</span> What is going on</h3><p>'+esc(s.w)+'</p>'+(PFTXT[PF.type]?'<p>'+esc(PFTXT[PF.type])+'</p>':'')
        +(PFFN[PF.region]?'<div class="pf-fn"><b>About this part</b><span>'+esc(PFFN[PF.region])+'</span></div>':'')+'</section>'
        +(typeof pfAnatFull==='function' ? pfAnatFull() : '')
        +(heat ? '<section class="pf-sec pf-sec0">'+pfCare(heat, heat==='cold'?'🧊 Cold pack':'🔥 Warm compress', heat==='cold'?'Ice or a cold pack wrapped in a towel, 10 to 15 minutes, up to 3 times a day. Never put ice on bare skin.':'A hot water bag or warm towel for 15 to 20 minutes, 2 or 3 times a day. Wrap it in a cloth; not too hot, and never while sleeping.')+'</section>' : '')
        +(PF.since==='long' ? '<div class="pf-note">You have had this pain for more than 6 weeks, so stage 3 (strength) matters most now, ideally with a physiotherapist.</div>' : '')
        +'<section class="pf-sec"><h3><span class="pf-si">🗓️</span> Your recovery plan</h3><ol class="pf-tl">'
        +[['1','Days 1 to 3','Calm it down',st1],['2','Day 4 to week 2','Move it gently',st2],['3','Week 2 to 6','Make it strong',st3]].map(function(t){ return '<li><span class="pf-tln">'+t[0]+'</span><div><small>'+t[1]+'</small><b>'+t[2]+'</b><ul>'+t[3].map(function(x){ return '<li>'+esc(x)+'</li>'; }).join('')+'</ul></div></li>'; }).join('')+'</ol></section>'
        +'<section class="pf-sec"><h3><span class="pf-si">✅</span> What doctors recommend at home</h3><ul class="pf-do">'+s.d.concat(tips).map(function(x){ return '<li>'+esc(x)+'</li>'; }).join('')+'</ul></section>';
    } else if(PF.tab==='ex'){
      body = '<div class="pf-light"><b>Pain rule for exercise</b><div class="pf-lt"><span class="g"><i>0–3</i>Fine, carry on</span><span class="a"><i>4–5</i>Go easier</span><span class="r"><i>6+</i>Stop</span></div><small>Mild discomfort that settles by the next morning is OK. Sharp pain is not.</small></div>'
        +(exs.length ? '<div class="pf-exs">'+exs.map(function(m){ return '<button type="button" class="pf-ex" '+(m.sn?'data-sn="'+m.id+'"':'data-pfex="'+m.id+'"')+'><span class="pf-exi"><img src="'+m.pics[0]+'" alt="" loading="lazy"><img class="e2" src="'+m.pics[1]+'" alt="" loading="lazy"><i class="pf-tag t-'+(PFTAGS[m.tag]||'ge')+'">'+esc(m.tag)+'</i><i class="pf-play">▶</i></span><b>'+esc(m.n)+'</b><small>'+esc(m.dose)+'</small></button>'; }).join('')+'</div>'
          : '<section class="pf-sec"><p>For this kind of pain, rest from what brings it on and follow the home care in Your plan. A physiotherapist can give you the right exercises.</p></section>')
        +'<section class="pf-sec"><h3><span class="pf-si">🚫</span> Avoid for now</h3><ul class="pf-no">'+s.a.map(function(x){ return '<li>'+esc(x)+'</li>'; }).join('')+'</ul></section>';
    } else if(PF.tab==='day'){
      var cards = (PFDAYR[PF.region]||[]).map(function(k){ return PFDAY[k]; }).filter(Boolean);
      body = '<div class="pf-days">'+cards.map(function(c){ var pic = pfCarePic(c[0]);
          return '<div class="pf-day">'+(pic?'<img src="'+pic+'" alt="" loading="lazy">':'<span class="pf-dayi" aria-hidden="true">'+((typeof PFDAYI!=='undefined' && PFDAYI[c[0]])||'✓')+'</span>')+'<div><b>'+esc(c[1])+'</b><p>'+esc(c[2])+'</p></div></div>'; }).join('')+'</div>'
        +(tips.length ? '<section class="pf-sec"><h3><span class="pf-si">⏰</span> For the times it is worse</h3><ul class="pf-do">'+tips.map(function(x){ return '<li>'+esc(x)+'</li>'; }).join('')+'</ul></section>' : '')
        +'<section class="pf-sec"><h3><span class="pf-si">💊</span> Pain relief</h3><p>A pain-relief gel or tablet can help you keep moving. Many tablets do not suit people with stomach, kidney, heart or blood-pressure problems, or during pregnancy, so ask your pharmacist or doctor which one is safe for you.</p></section>';
    } else {
      var who = PFWHO[PF.region]||['physio',''];
      body = '<section class="pf-doc">'+pfCare('doctor','🩺 When to see a doctor','')
        +(PF.since==='long' ? '<p><b>You have had this pain for more than 6 weeks. Please show it to a doctor or physiotherapist to find the exact cause.</b></p>' : '<p><b>'+PFDOC+'</b></p>')
        +F.soon.map(function(r){ return '<p class="pf-red">⚠️ '+esc(r)+'</p>'; }).join('')+'</section>'
        +'<section class="pf-sec"><h3><span class="pf-si">👩‍⚕️</span> Who to see</h3><p>'+esc(who[1])+'</p></section>'
        +'<section class="pf-sec"><h3><span class="pf-si">🔎</span> What the doctor may do</h3><ul class="pf-do"><li>Ask how it started and what makes it better or worse, then examine and move the area.</li><li>An X-ray, ultrasound or MRI only if needed. Most muscle and joint pain does not need a scan.</li><li>Give you a plan of exercises. For most muscle and joint pain this is the main treatment.</li></ul></section>'
        +'<section class="pf-sec"><h3><span class="pf-si">❓</span> Questions to ask</h3><ul class="pf-q"><li>What is causing my pain?</li><li>Which exercises should I do, and how often?</li><li>What should I avoid, and for how long?</li><li>When can I go back to the gym or sport?</li></ul></section>'
        +'<p class="pf-fine">Advice based on NHS self-care guidance and common physiotherapy practice. It is general information to help at home, not a diagnosis, and does not replace your doctor.</p>';
    }
    return urg+hero+tb+'<div class="pf-tbody">'+body+'</div>';
  }
  /* a KDN library exercise, opened inside the pain finder */
  function pfExOpen(id){
    var e = PFEX[id], p = pfExPics(id); if(!e || !p) return;
    var v = document.createElement('div'); v.className = 'pfexv'; v.setAttribute('role','dialog'); v.setAttribute('aria-label',e[0]);
    v.innerHTML = '<div class="pfexc"><button type="button" class="pf-x pfexx" data-pfexx="1" aria-label="Close">×</button><div class="pfexp"><figure><img src="'+p[0]+'" alt=""><figcaption>Start</figcaption></figure><figure><img src="'+p[1]+'" alt=""><figcaption>Finish</figcaption></figure></div>'
      +'<div class="pfext"><i class="pf-tag t-'+(PFTAGS[e[1]]||'ge')+'">'+esc(e[1])+'</i><h3>'+esc(e[0])+'</h3><p class="pfexd">'+esc(e[2])+'</p><ol>'+e[3].map(function(x){ return '<li>'+esc(x)+'</li>'; }).join('')+'</ol><p class="pf-small">Move slowly and breathe. Stop if the pain gets sharp.</p></div></div>';
    $('pfov').appendChild(v); requestAnimationFrame(function(){ v.classList.add('open'); });
  }
  function pfSet(k,v,multi){
    if(multi){ var a = PF[k], i = a.indexOf(v); if(i>=0) a.splice(i,1); else a.push(v); if(k==='flags') PF.none = false; }
    else PF[k] = v;
    var m = document.querySelector('.pf-main'), y = m ? m.scrollTop : 0; pfRender(); m = document.querySelector('.pf-main'); if(m) m.scrollTop = y;
  }
  document.addEventListener('click',function(e){
    var st = e.target.closest && e.target.closest('[data-pfstart]'); if(st){ pfOpen(st.getAttribute('data-pfstart')||''); return; }
    if(!PF || !e.target.closest || !e.target.closest('#pfov')) return;
    if(e.target.closest('[data-pfexx]') || e.target.classList.contains('pfexv')){ var v = document.querySelector('.pfexv'); if(v){ v.classList.remove('open'); setTimeout(function(){ if(v.parentNode) v.parentNode.removeChild(v); },180); } return; }
    if(e.target.closest('#pfbst')) return;  /* taps on the body are handled by pointer events */
    var ex = e.target.closest('[data-pfex]'); if(ex){ pfExOpen(ex.getAttribute('data-pfex')); return; }
    var tb = e.target.closest('[data-pftab]'); if(tb){ PF.tab = tb.getAttribute('data-pftab'); pfRender(); var mm = document.querySelector('.pf-main'), tt = document.querySelector('.pf-tabs'); if(mm && tt) mm.scrollTop = Math.max(0,tt.offsetTop-70); return; }
    var rg = e.target.closest('[data-pfreg]');
    if(rg){ PF.region = rg.getAttribute('data-pfreg'); PF.mu = ''; PF.side = ''; PF.spot = ''; PF.view = 0; PF.step = 2; pfRender(); return; }
    var tn = e.target.closest('[data-pfturn]'); if(tn){ pfTurn(tn.getAttribute('data-pfturn')); return; }
    var sd = e.target.closest('[data-pfsd]'); if(sd){ PF.side = sd.getAttribute('data-pfsd'); pfSet('side',PF.side); return; }
    var vw = e.target.closest('[data-pfview]'); if(vw){ PF.view = +vw.getAttribute('data-pfview'); pfSet('view',PF.view); return; }
    var sp = e.target.closest('[data-pfspot]'); if(sp){ PF.spot = sp.getAttribute('data-pfspot'); var at = PFVIEW[PF.region].at[PF.spot]; if(at) PF.view = at[0]; pfSet('spot',PF.spot); return; }
    var se = e.target.closest('[data-pfset]'); if(se){ pfSet(se.getAttribute('data-pfset'),se.getAttribute('data-v'),se.hasAttribute('data-multi')); return; }
    if(e.target.closest('[data-pfnone]')){ PF.flags = []; PF.none = true; pfSet('none',true); return; }
    var b = e.target.closest('[data-pf]'); if(!b) return; var a = b.getAttribute('data-pf');
    if(a==='close') pfClose();
    else if(a==='back'){ PF.step = Math.max(1,PF.step-1); if(PF.step===1){ PF.face = PFMU[PF.mu] ? PFMU[PF.mu][0] : PF.face; } pfRender(); }
    else if(a==='next'){ PF.step++; PF.tab = 'plan'; pfRender(); var m = document.querySelector('.pf-main'); if(m) m.scrollTop = 0; }
    else if(a==='again'){ PF = pfNew(); pfRender(); }
  });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape' && PF){ var v = document.querySelector('.pfexv'); if(v){ v.parentNode.removeChild(v); return; } pfClose(); } });
  /* the Pro+ card */
  function proPainHtml(tag){
    var g = pfG(), d = [['lowb',''],['ham','l'],['infra','r']].map(function(x,i){ var p = pfPt('b',x[0],x[1]); return '<i class="ppd'+(i?' d'+(i+1):'')+'" style="left:'+p[0]+'%;top:'+p[1]+'%"></i>'; }).join('');
    return '<button type="button" class="prpain" data-pfstart="">'
      +'<span class="ppimg"><span class="ppbox"><img src="'+pfFig('b',g)+'" alt="" loading="lazy">'+d+'</span></span>'
      +'<span class="pptx"><small>'+(tag||'Pro+ · New')+'</small><b>Pain finder</b><em>Tap the exact muscle that hurts. Get a recovery plan, exercises with photos, and know when to see a doctor.</em>'
      +'<span class="pcmeta">🎯 46 muscles · 16 body parts</span><i class="pcgo">Find my pain ›</i></span></button>';
  }
  /* ==== FOR YOUR FAMILY: MEDITATION (all the Pro+ breathing and meditation sessions, as a tab) ==== */
  var _snRenderPF = snRender; snRender = function(){
    var med = SN.grp==='med'; if(med) SN.grp = 'daily';
    _snRenderPF();
    var chips = $('sngrp');
    if(med){ SN.grp = 'med'; if(chips) Array.prototype.forEach.call(chips.querySelectorAll('.cb'),function(c){ c.classList.remove('on'); c.setAttribute('aria-pressed','false'); }); }
    if(chips && typeof MED!=='undefined') chips.insertAdjacentHTML('beforeend','<button type="button" class="cb'+(med?' on':'')+'" data-sngrp="med" aria-pressed="'+med+'">Meditation</button>');
    if(!med) return;
    var ok = snOk() || pfOk();
    $('snnote').textContent = 'Calm breathing and meditation, made gentle for every age. Sit comfortably on a chair or on the bed, close your eyes and follow the circle. Breathe softly, never strain.';
    $('sncount').textContent = MED.length+' guided sessions · tap one to start';
    var cards = MED.map(function(m){ return '<button type="button" class="medc mt-'+m.id+'"'+(ok?' data-med="'+m.id+'"':' data-snup')+'><span class="medart" aria-hidden="true">'+medArt(m.id)+'<span class="medmin">'+m.min+' min</span></span><span class="medtx"><b>'+esc(m.n)+'</b><small>'+esc(m.d)+'</small></span><span class="medgo" aria-hidden="true">'+(ok?'<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>':'🔒')+'</span></button>'; }).join('');
    $('sngrid').innerHTML = '<div class="medsec snmed"><div class="medgrid">'+cards+'</div>'
      +'<div class="snmtips"><b>Tips for parents</b><ul><li>Best time: morning after waking, or before sleep.</li><li>Start with 3 to 5 minutes. Add a minute every few days.</li><li>With high blood pressure or heart problems, skip the breath holds and just breathe in and out slowly.</li><li>Stop if you feel dizzy.</li></ul></div></div>'
      +(ok ? '' : '<div class="flock"><b>Unlock For your family</b><span>Meditation, gentle exercises and yoga for parents come with the Professional and Family plans.</span><button type="button" class="flockb" data-snup>See plans</button></div>');
    var c = $('sncare'); if(c) c.innerHTML = '';
  };
  /* ==== PAIN FINDER END ==== */
