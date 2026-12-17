  /* ==== PAIN FINDER (Pro+ and menu) ====
     1. Turn the 3D body and tap the part that hurts.  2. On a close-up HD photo of that part, tap exactly where.
     3. What the pain feels like.  4. When it is worse.  5. Since when and how bad.  6. A quick safety check.
     Then: what it often is, the home care doctors and physiotherapists recommend (based on NHS self-care advice),
     gentle exercises, what to avoid, and when to see a doctor. Big text and buttons for people over 50. Not a diagnosis. */
  var PFDOC = 'If the pain is not better in 2 to 3 days, or it gets worse, please see a doctor.';
  /* 3D body hotspots, % of the 640x960 renders. f = front, b = back. Side = the person's own right / left. 5th item = small dot */
  var PFHOT = {
    m:{f:[['neck',49.7,16,''],['shoulder',33.6,21.4,'r'],['shoulder',65.6,21.4,'l'],['elbow',29.7,34.9,'r'],['elbow',70.3,34.9,'l'],['wrist',25.8,48.4,'r'],['wrist',73.4,48.4,'l'],['hip',38.3,49,'r'],['hip',61.7,49,'l'],['knee',39.8,65,'r'],['knee',60,65,'l'],['foot',37.5,85,'r'],['foot',62.5,85,'l']],
       b:[['neck',50,15,''],['upperback',50,27.6,''],['shoulder',34.4,21.9,'l'],['shoulder',65.6,21.9,'r'],['lowback',50,40,''],['elbow',30,35.4,'l'],['elbow',70,35.4,'r'],['lowback',42,49,'l',1],['lowback',57.8,49,'r',1],['knee',40.3,66.7,'l',1],['knee',60.6,66.7,'r',1],['foot',37.5,87,'l',1],['foot',63.3,87,'r',1]]},
    f:{f:[['neck',49.7,17.7,''],['shoulder',36.7,21.4,'r'],['shoulder',63.3,21.4,'l'],['elbow',32,36,'r'],['elbow',68,36,'l'],['wrist',26.5,49,'r'],['wrist',73.4,49,'l'],['hip',40,45.8,'r'],['hip',61,45.8,'l'],['knee',40.3,65.6,'r'],['knee',61,65.6,'l'],['foot',38,83.3,'r'],['foot',61.7,83.3,'l']],
       b:[['neck',49.7,16.7,''],['upperback',49.7,29,''],['shoulder',37.5,21.9,'l'],['shoulder',62.5,21.9,'r'],['lowback',49.7,40,''],['elbow',32,36,'l'],['elbow',67.5,36,'r'],['lowback',42,45.8,'l',1],['lowback',57.8,45.8,'r',1],['knee',41,64.6,'l',1],['knee',60,64.6,'r',1],['foot',38.3,85.4,'l',1],['foot',61.7,85.4,'r',1]]}
  };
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
  /* spots on the close-up photos: region: [[spot id, photo index, x%, y%], ...] */
  var PFPT = {
    knee:[['back',1,27,49],['cap',0,29,47],['below',0,29,58],['inner',0,41,52],['outer',0,16.5,50],['above',0,29,36]],
    lowback:[['mid',0,50,52],['side',0,37,52],['sij',0,43,64],['tail',0,50,67],['buttock',0,36,76]],
    upperback:[['between',0,50,55],['blade',0,37,60],['spine',0,50,75],['ribs',0,31,84]],
    neck:[['skull',0,50,42],['back',0,50,56],['side',0,37.5,54],['base',0,73,69]],
    shoulder:[['top',0,50,24],['front',0,44,36],['outer',0,24,45],['blade',1,57,52]],
    elbow:[['outer',0,46.5,47],['inner',0,61,42]],
    wrist:[['thumbside',0,37,34],['tingle',0,49,47],['thumbbase',0,33,51],['fingers',0,52,73]],
    foot:[['heel',0,50,84],['arch',0,44,58],['ball',0,54,32],['toe',0,45,21],['achilles',1,8,68],['ankle',1,26,67]],
    hip:[['outer',0,44,35],['groin',0,64,30],['buttock',0,31,40],['thigh',0,44,56]]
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
  function pfNew(){ return {step:1,face:'f',ang:0,region:'',side:'',view:0,spot:'',type:'',when:[],since:'',sev:'',flags:[],none:false}; }
  function pfG(){ return (typeof fg==='function' ? fg() : 'm')==='f' ? 'f' : 'm'; }
  function pfOk(){ return (typeof fPro==='function' && fPro()) || (typeof snOk==='function' && snOk()) || (typeof licPlan==='function' && licPlan()==='par'); }
  function pfImg(id){ return 'assets/pain/'+id+'.webp?v='+(PFV[id]||1); }
  var PFV = {};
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
  function pfSideName(){ return PF.side==='r' ? 'Right ' : PF.side==='l' ? 'Left ' : ''; }
  /* step 1: the 3D body you can turn; hotspots show on the front and the back */
  function pfBodyHtml(){
    var g = pfG(), vs = ['front','fr','right','br','back','bl','left','fl'], h = '';
    vs.forEach(function(v,i){ h += '<img class="avim" data-st="1" data-a="'+(i*45)+'" src="'+avSrc(g,1,v)+'" alt="" draggable="false" decoding="async">'; });
    var dots = ['f','b'].map(function(face){ return '<div class="pf3-dots" data-face="'+face+'">'+PFHOT[g][face].map(function(p){ var R = PFR[p[0]];
      return '<button type="button" class="pf3-dot'+(p[4]?' sm':'')+'" style="left:'+p[1]+'%;top:'+p[2]+'%" data-pfreg="'+p[0]+'" data-pfside="'+p[3]+'" data-pfface="'+face+'" aria-label="'+esc((p[3]==='r'?'Right ':p[3]==='l'?'Left ':'')+R.n)+'"><i></i></button>'; }).join('')+'</div>'; }).join('');
    return '<div class="pf3"><div class="pf3-stage" id="pf3" data-show="f"><div class="pf3-glow"></div><div class="avbox pf3-box" id="pf3box">'+h+'</div>'+dots+'<div class="pf3-floor"></div><span class="pf3-hint">⟲ Drag to turn</span></div>'
      +'<div class="pf3-face"><button type="button" data-pfturn="f" class="on">Front</button><button type="button" data-pfturn="b">Back</button></div></div>'
      +'<p class="pf-or">or pick the part</p><div class="pf-chips">'+Object.keys(PFR).map(function(k){ var R = PFR[k]; return '<button type="button" class="pf-chip'+(PF.region===k?' on':'')+'" data-pfreg="'+k+'"><span>'+R.ic+'</span>'+esc(R.n)+'</button>'; }).join('')+'</div>';
  }
  function pfSpin(){
    var st = $('pf3'), box = $('pf3box'); if(!st || !box) return; var g = pfG(), x0 = null, last = 0;
    var paint = function(){ avPaint(box,g,avB()[1],PF.ang); var a = ((PF.ang%360)+360)%360; st.setAttribute('data-show',(a<20||a>340) ? 'f' : (a>160&&a<200) ? 'b' : ''); };
    var anim = function(to,ms){ var from = PF.ang, base = Math.round((from-to)/360)*360+to, t0 = performance.now(); PF.face = to ? 'b' : 'f'; pfFaceBtns();
      (function step(t){ if(!PF) return; var k = Math.min(1,(t-t0)/ms); PF.ang = from+(base-from)*(k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2); paint(); if(k<1) requestAnimationFrame(step); else { PF.ang = base; paint(); } })(t0); };
    st.addEventListener('pointerdown',function(e){ if(e.target.closest('.pf3-dot')) return; x0 = e.clientX; last = e.clientX; if(st.setPointerCapture) st.setPointerCapture(e.pointerId); });
    st.addEventListener('pointermove',function(e){ if(x0==null) return; var dx = e.clientX-last; last = e.clientX; PF.ang -= dx*0.6; paint(); });
    var up = function(){ if(x0==null) return; x0 = null; var a = ((PF.ang%360)+360)%360; anim((a>90&&a<270) ? 180 : 0, 300); };
    st.addEventListener('pointerup',up); st.addEventListener('pointercancel',up);
    PF.turnTo = function(face){ anim(face==='b' ? 180 : 0, 800); };
    paint();
  }
  function pfFaceBtns(){ Array.prototype.forEach.call(document.querySelectorAll('[data-pfturn]'),function(b){ b.classList.toggle('on',b.getAttribute('data-pfturn')===PF.face); }); }
  /* step 2: HD close-up photo of the part, with the exact spots */
  function pfPartHtml(){
    var R = PFR[PF.region], pts = (PFPT[PF.region]||[]).filter(function(p){ return p[1]===PF.view; });
    var h = '<div class="pf-photo">'+(R.v.length>1?'<div class="pf-vtabs">'+R.v.map(function(v,i){ return '<button type="button" data-pfview="'+i+'" class="'+(PF.view===i?'on':'')+'">'+esc(v[1])+'</button>'; }).join('')+'</div>':'')
      +'<div class="pf-pimg"><img src="'+pfImg(R.v[PF.view][0])+'" alt="'+esc(R.n)+'">'
      +pts.map(function(p){ var s = R.s[p[0]]; return '<button type="button" class="pf-spot'+(PF.spot===p[0]?' on':'')+'" style="left:'+p[2]+'%;top:'+p[3]+'%" data-pfspot="'+p[0]+'" aria-label="'+esc(s.n)+'"><i></i></button>'; }).join('')
      +'</div></div>';
    h += '<div class="pf-opts">'+Object.keys(R.s).map(function(k){ var s = R.s[k]; return '<button type="button" class="pf-opt'+(PF.spot===k?' on':'')+'" data-pfspot="'+k+'"><span class="pf-rad"></span>'+esc(s.n)+'</button>'; }).join('')+'</div>';
    return h;
  }
  function pfCards(list,key,multi){
    return '<div class="pf-cards">'+list.map(function(t){ var on = multi ? PF[key].indexOf(t[0])>=0 : PF[key]===t[0];
      return '<button type="button" class="pf-card'+(on?' on':'')+'" data-pfset="'+key+'" data-v="'+t[0]+'"'+(multi?' data-multi="1"':'')+'><span class="pf-ic">'+t[1]+'</span><b>'+esc(t[2])+'</b>'+(t[3]?'<small>'+esc(t[3])+'</small>':'')+(multi?'<i class="pf-tick">✓</i>':'')+'</button>'; }).join('')+'</div>';
  }
  var PFSTEPS = 6;
  function pfRender(){
    var o = $('pfov'); if(!o || !PF) return; var h = '', R = PFR[PF.region], s = pfSp(), lbl = s ? pfSideName()+R.n+' · '+s.n : '';
    var top = '<div class="pf-top"><button type="button" class="pf-x" data-pf="close" aria-label="Close">×</button><div class="pf-steps">'+[1,2,3,4,5,6].map(function(i){ return '<i class="'+(i<PF.step?'done':i===PF.step?'on':'')+'"></i>'; }).join('')+'</div><span class="pf-sn">'+(PF.step<=PFSTEPS?'Step '+PF.step+' of '+PFSTEPS:'Your guide')+'</span></div>';
    if(PF.step===1) h = '<h2>Where does it hurt?</h2><p class="pf-sub">Turn the body and tap the painful part.</p>'+pfBodyHtml();
    else if(PF.step===2) h = '<h2>Exactly where in your '+esc((pfSideName()+R.n).toLowerCase())+'?</h2><p class="pf-sub">Tap the exact spot on the photo, or choose below.</p>'+pfPartHtml();
    else if(PF.step===3) h = '<h2>What does the pain feel like?</h2><p class="pf-sub">'+esc(lbl)+'</p>'+pfCards(PFTYPE,'type');
    else if(PF.step===4) h = '<h2>When is it worse?</h2><p class="pf-sub">Tap all that are true.</p>'+pfCards(PFWHEN,'when',1);
    else if(PF.step===5) h = '<h2>Since when?</h2><div class="pf-opts big">'+PFSINCE.map(function(w){ return '<button type="button" class="pf-opt'+(PF.since===w[0]?' on':'')+'" data-pfset="since" data-v="'+w[0]+'"><span class="pf-rad"></span>'+esc(w[1])+'</button>'; }).join('')+'</div><h3 class="pf-h3">How bad is it?</h3>'+pfCards(PFSEV,'sev');
    else if(PF.step===6) h = '<h2>A quick safety check</h2><p class="pf-sub">Do you have any of these? Tap all that are true.</p>'+pfCards(PFFLAG,'flags',1)+'<button type="button" class="pf-none'+(PF.none?' on':'')+'" data-pfnone="1">✓ None of these</button>';
    else h = pfAdvice();
    var ok = PF.step===1 ? !!PF.region : PF.step===2 ? !!PF.spot : PF.step===3 ? !!PF.type : PF.step===4 ? PF.when.length>0 : PF.step===5 ? !!(PF.since&&PF.sev) : PF.step===6 ? (PF.flags.length>0||PF.none) : true;
    var nav = PF.step<=PFSTEPS ? '<div class="pf-nav"><button type="button" class="btn ghost" data-pf="back"'+(PF.step===1?' disabled':'')+'>‹ Back</button><button type="button" class="btn pf-next" data-pf="next"'+(ok?'':' disabled')+'>'+(PF.step===PFSTEPS?'See my guide ›':'Next ›')+'</button></div>'
      : '<div class="pf-nav"><button type="button" class="btn ghost" data-pf="again">Another pain</button><button type="button" class="btn pf-next" data-pf="close">Done</button></div>';
    o.innerHTML = '<div class="pf-in">'+top+'<div class="pf-main">'+h+'</div>'+nav+'</div>';
    if(PF.step===1){ var keep = PF.face; PF.ang = keep==='b' ? 180 : 0; pfSpin(); pfFaceBtns(); }
  }
  function pfCare(id,ttl,txt){ var pic = (typeof CAREHAS!=='undefined' && CAREHAS[id]) ? 'assets/care/'+id+'.webp?v='+CAREHAS[id] : '';
    return '<div class="pf-care">'+(pic?'<img src="'+pic+'" alt="" loading="lazy">':'')+'<div><b>'+ttl+'</b><p>'+txt+'</p></div></div>'; }
  function pfAdvice(){
    var R = PFR[PF.region], s = pfSp(), g = snG(), w = PF.when, fl = PF.flags;
    var heat = (PF.type==='swell'||PF.type==='injury'||(PF.since==='new'&&PF.type==='sharp')) ? 'cold' : PF.type==='tingle' ? '' : (s.h||'heat');
    var exs = (s.x||[]).map(function(id){ return SNM.filter(function(m){ return m[0]===id; })[0]; }).filter(function(m){ return m && snHas(m[0],g); });
    var urgent = [], soon = [];
    if(fl.indexOf('chest')>=0) urgent.push('Chest pain, breathlessness or sweating: call an ambulance (112) now.');
    if(fl.indexOf('bladder')>=0) urgent.push('New trouble passing urine or stool with this pain: go to a hospital emergency today.');
    if(fl.indexOf('weak')>=0) urgent.push('Weakness or spreading numbness: see a doctor today.');
    if(fl.indexOf('fall')>=0) urgent.push('After a fall, if you cannot put weight on it or it looks out of shape: get it checked and X-rayed today.');
    if(fl.indexOf('fever')>=0) soon.push('Fever, or a red, hot area: see a doctor today, it may be an infection.');
    if(fl.indexOf('weight')>=0) soon.push('Pain with weight loss you did not try for: please see a doctor soon.');
    if(w.indexOf('night')>=0 && w.indexOf('always')>=0) soon.push('Pain that is there all the time and wakes you at night should be checked by a doctor.');
    if(PF.sev==='bad') soon.push('Severe pain that stops your daily work: see a doctor within a day or two.');
    if(s.r) soon.push(s.r);
    var tip = [];
    if(w.indexOf('morning')>=0) tip.push('Mornings: before getting out of bed, gently move the painful part 10 times under the blanket.');
    if(w.indexOf('sit')>=0) tip.push('Stand up and walk for 2 minutes after every 30 minutes of sitting. Set a phone reminder.');
    if(w.indexOf('stairs')>=0) tip.push('On stairs use the handrail. Going up, lead with the good leg; coming down, lead with the painful leg.');
    if(w.indexOf('night')>=0) tip.push('At night, use pillows to support the painful part. Gentle warmth before bed helps.');
    if(w.indexOf('move')>=0) tip.push('Do the movements that hurt less often, slower and with less weight, but do not stop moving altogether.');
    var vi = s.v>=0 ? s.v : 0, pt = (PFPT[PF.region]||[]).filter(function(p){ return p[0]===PF.spot && p[1]===vi; })[0];
    return (urgent.length ? '<div class="pf-urgent"><h3>🚨 Please get medical help</h3>'+urgent.map(function(u){ return '<p>'+esc(u)+'</p>'; }).join('')+'</div>' : '')
      +'<div class="pf-res"><div class="pf-rimg" style="--y:'+(pt?pt[3]:50)+'"><img src="'+pfImg(R.v[vi][0])+'" alt="">'+(pt?'<i class="pf-rdot" style="left:'+pt[2]+'%"></i>':'')+'</div>'
        +'<div class="pf-rtx"><small>'+esc(pfSideName()+R.n)+' · '+esc(s.n)+'</small><span>Often this is</span><h2>'+esc(s.c)+'</h2></div></div>'
      +'<section class="pf-sec"><h3><span>💡</span> What is going on</h3><p>'+esc(s.w)+'</p><p>'+esc(PFTXT[PF.type])+'</p></section>'
      +(heat ? '<section class="pf-sec pf-sec0">'+pfCare(heat, heat==='cold'?'🧊 Cold pack':'🔥 Warm compress', heat==='cold'?'Ice or a cold pack wrapped in a towel, 10 to 15 minutes, up to 3 times a day. Never put ice on bare skin.':'A hot water bag or warm towel for 15 to 20 minutes, 2 or 3 times a day. Wrap it in a cloth; not too hot, and never while sleeping.')+'</section>' : '')
      +'<section class="pf-sec"><h3><span>✅</span> What doctors recommend at home</h3><ul class="pf-do">'+s.d.concat(tip).map(function(d){ return '<li>'+esc(d)+'</li>'; }).join('')+'</ul></section>'
      +(exs.length ? '<section class="pf-sec"><h3><span>🧘</span> Gentle exercises for this</h3><p class="pf-small">Slow and easy. Mild discomfort is OK; stop if the pain gets sharp.</p><div class="pf-exs">'+exs.map(function(m){ return '<button type="button" class="pf-ex" data-sn="'+m[0]+'"><img src="'+snSrc(m[0],g,'end')+'" alt="" loading="lazy"><b>'+esc(m[2])+'</b><small>'+esc(snDose(m))+'</small><i>▶</i></button>'; }).join('')+'</div></section>' : '')
      +'<section class="pf-sec"><h3><span>🚫</span> Avoid for now</h3><ul class="pf-no">'+s.a.map(function(d){ return '<li>'+esc(d)+'</li>'; }).join('')+'</ul></section>'
      +'<section class="pf-sec"><h3><span>💊</span> Pain relief</h3><p>A pain-relief gel or tablet can help you keep moving. After 50, many tablets do not suit people with stomach, kidney, heart or blood-pressure problems, so ask your pharmacist or doctor which one is safe for you.</p></section>'
      +'<section class="pf-doc">'+pfCare('doctor','🩺 When to see a doctor','')
        +(PF.since==='long' ? '<p><b>You have had this pain for more than 6 weeks. Please show it to a doctor or physiotherapist to find the exact cause.</b></p>' : '<p><b>'+PFDOC+'</b></p>')
        +soon.map(function(r){ return '<p class="pf-red">⚠️ '+esc(r)+'</p>'; }).join('')
        +'<p class="pf-fine">Advice based on NHS self-care guidance and common physiotherapy practice. It is general information to help at home, not a diagnosis, and does not replace your doctor.</p></section>';
  }
  function pfSet(k,v,multi){
    if(multi){ var a = PF[k], i = a.indexOf(v); if(i>=0) a.splice(i,1); else a.push(v); if(k==='flags') PF.none = false; }
    else PF[k] = v;
    var m = document.querySelector('.pf-main'), y = m ? m.scrollTop : 0; pfRender(); m = document.querySelector('.pf-main'); if(m) m.scrollTop = y;
  }
  document.addEventListener('click',function(e){
    var st = e.target.closest && e.target.closest('[data-pfstart]'); if(st){ pfOpen(st.getAttribute('data-pfstart')||''); return; }
    if(!PF || !e.target.closest || !e.target.closest('#pfov')) return;
    var rg = e.target.closest('[data-pfreg]');
    if(rg){ var reg = rg.getAttribute('data-pfreg'), face = rg.getAttribute('data-pfface');
      PF.region = reg; PF.side = rg.getAttribute('data-pfside')||''; PF.spot = ''; PF.view = 0;
      if(face==='b'){ var names = PFR[reg].v.map(function(v){ return v[1]; }), vb = names.indexOf('Back'); if(vb<0 && reg==='foot') vb = 1; if(vb>0) PF.view = vb; }
      if(face){ var stg = $('pf3'); if(stg){ stg.style.setProperty('--zx',rg.style.left); stg.style.setProperty('--zy',rg.style.top); stg.classList.add('zoom'); }
        setTimeout(function(){ if(PF){ PF.step = 2; pfRender(); } },560); }
      else { PF.step = 2; pfRender(); }
      return; }
    var tn = e.target.closest('[data-pfturn]'); if(tn){ if(PF.turnTo) PF.turnTo(tn.getAttribute('data-pfturn')); return; }
    var vw = e.target.closest('[data-pfview]'); if(vw){ PF.view = +vw.getAttribute('data-pfview'); pfRender(); return; }
    var sp = e.target.closest('[data-pfspot]'); if(sp){ PF.spot = sp.getAttribute('data-pfspot'); var s = pfSp(); if(s && s.v>=0) PF.view = s.v; pfSet('spot',PF.spot); return; }
    var se = e.target.closest('[data-pfset]'); if(se){ pfSet(se.getAttribute('data-pfset'),se.getAttribute('data-v'),se.hasAttribute('data-multi')); return; }
    if(e.target.closest('[data-pfnone]')){ PF.flags = []; PF.none = true; pfRender(); return; }
    var b = e.target.closest('[data-pf]'); if(!b) return; var a = b.getAttribute('data-pf');
    if(a==='close') pfClose();
    else if(a==='back'){ PF.step = Math.max(1,PF.step-1); pfRender(); }
    else if(a==='next'){ PF.step++; pfRender(); var m = document.querySelector('.pf-main'); if(m) m.scrollTop = 0; }
    else if(a==='again'){ PF = pfNew(); pfRender(); }
  });
  /* the Pro+ card */
  function proPainHtml(){
    var g = pfG();
    return '<button type="button" class="prpain" data-pfstart="">'
      +'<span class="ppimg"><span class="ppbox"><img src="'+avSrc(g,1,'back')+'" alt="" loading="lazy"><i class="ppd" style="left:50%;top:40%"></i><i class="ppd d2" style="left:'+(g==='f'?41:40.3)+'%;top:'+(g==='f'?64.6:66.7)+'%"></i><i class="ppd d3" style="left:'+(g==='f'?37.5:34.4)+'%;top:22%"></i></span></span>'
      +'<span class="pptx"><small>Pro+ · New</small><b>Pain finder</b><em>Show exactly where it hurts on a 3D body. Get the home care doctors recommend, and know when to see one.</em>'
      +'<span class="pcmeta">🎯 Knee · Back · Neck · Shoulder · Hip · Foot · Hand</span><i class="pcgo">Find my pain ›</i></span></button>';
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
