  /* ==== PAIN FINDER: more parts, gym exercises with photos, daily-life care and doctor guide ====
     General self-care information (NHS self-care advice and common physiotherapy practice). Not a diagnosis. */
  /* new parts of the body, same format as PFR (n name, ic icon, s spots: n place, c what it often is, w why, d home care,
     x gentle exercises (50+ ids), a avoid, r warning sign, h heat|cold) */
  var PFR2 = {
    chest:{n:'Chest', ic:'🫁', s:{
      pec:{n:'Chest muscle',c:'Strained chest muscle (pectoral strain)',w:'Pain in the chest muscle that gets worse when you push, lift, reach the arm back or press on the spot usually comes from a strained pectoral muscle. It often follows bench press, push-ups, dips or lifting something heavy.',d:['Rest from pushing and heavy lifting for 1 to 2 weeks, but keep the arm moving gently.','Cold pack for 10 to 15 minutes, 2 or 3 times a day for the first 2 to 3 days.','After 3 days, a warm compress before gentle stretching.','Gentle doorway chest stretch: only a mild pull, never sharp pain.','Go back to push-ups and pressing slowly: light weight first, more each week.'],x:['wallpush','bladesqueeze','armcircle'],a:['Bench press, dips and push-ups until it stops hurting.','Sleeping on the painful side.'],r:'Chest pain that feels tight, heavy or crushing, spreads to the arm, jaw or back, or comes with breathlessness, sweating or feeling sick is an emergency: call 112 at once.',h:'cold'},
      sternum:{n:'On the breastbone',c:'Inflamed rib cartilage (costochondritis)',w:'Sharp or aching pain at the breastbone, tender when you press on it and worse with deep breaths, coughing or twisting, is often irritated cartilage where the ribs join the breastbone. It is harmless and settles by itself, but it can take a few weeks.',d:['Warm compress on the area for 15 minutes, 2 or 3 times a day.','Avoid the activity that started it (heavy lifting, hard workouts, repeated coughing) for a while.','Slow, comfortable breathing; gentle chest and shoulder stretches.','Sleep on your back with a pillow under the knees if lying on the side hurts.'],x:['bladesqueeze','shoulderroll','anulom'],a:['Heavy pressing and pull-ups for now.','Carrying heavy bags.'],r:'Any new chest pain with breathlessness, sweating, sickness, or pain spreading to the arm or jaw: call 112. Do not wait to see if it is the cartilage.',h:'heat'},
      side:{n:'Side of the chest, under the armpit',c:'Strained muscle on the side of the chest (serratus or rib muscles)',w:'Pain on the side of the chest near the armpit, worse when you reach, twist, cough or breathe in deeply, is usually a strained muscle between or over the ribs, after reaching, lifting or a hard cough.',d:['Warm compress for 15 minutes.','Slow, deep breaths a few times an hour to keep the ribs moving.','Gentle side bends and shoulder rolls.'],x:['chairside','shoulderroll','anulom'],a:['Sudden twisting and reaching overhead.'],r:'See a doctor if it follows a fall or blow, or comes with fever, cough or breathlessness.',h:'heat'}
    }},
    arm:{n:'Upper arm', ic:'💪', s:{
      biceps:{n:'Front of the upper arm',c:'Strained biceps muscle',w:'Pain in the front of the upper arm, worse when you bend the elbow against weight, carry or curl, is usually a strained biceps after lifting or curling too much.',d:['Rest from curls, pull-ups and heavy carrying for 1 to 2 weeks.','Cold pack for 10 to 15 minutes in the first 2 to 3 days.','Gentle elbow bending and straightening without weight.','Light curls again only when it no longer hurts, then build up slowly.'],x:['armraise','armcircle'],a:['Heavy curls, chin-ups and carrying with bent arms.'],h:'cold'},
      bicepslow:{n:'Lower biceps, just above the elbow',c:'Strain of the lower biceps tendon',w:'Pain at the front of the elbow crease, worse when turning the palm up or lifting, usually comes from the lower biceps tendon being overloaded.',d:['Rest from lifting with the palm up.','Cold pack for 10 to 15 minutes.','Lift with both hands, close to the body.'],x:['armraise','wristankle'],a:['Heavy curls and lifting with the palm up.'],r:'If you felt a sudden pop at the front of the elbow, with bruising or a bulge higher up the arm, see a doctor the same day.',h:'cold'},
      triceps:{n:'Back of the upper arm',c:'Strained triceps',w:'Pain at the back of the upper arm, worse when you straighten the elbow against weight (push-ups, dips, pressing), is usually a strained triceps.',d:['Rest from push-ups, dips and pressing for 1 to 2 weeks.','Cold pack for 10 to 15 minutes in the first days.','Gentle arm movement and stretches without pain.'],x:['armraise','wallpush'],a:['Dips, close-grip push-ups and heavy pushdowns.'],h:'cold'}
    }},
    forearm:{n:'Forearm', ic:'🦾', s:{
      flex:{n:'Front of the forearm (palm side)',c:'Overused forearm muscles (often with golfer’s elbow)',w:'Aching on the palm side of the forearm, worse when gripping, carrying or bending the wrist, comes from overused forearm muscles. Long gripping, typing, heavy pulling and hanging work them hard.',d:['Take breaks from gripping every 20 to 30 minutes.','Cold pack after use; warm water soaks for stiffness.','Gentle wrist stretches and light wrist curls as it settles.'],x:['wristankle','armraise'],a:['Long, tight gripping and heavy carrying in that hand.'],r:'See a doctor if the hand goes numb, weak or cold.',h:'cold'},
      ext:{n:'Back of the forearm',c:'Overused forearm muscles (often with tennis elbow)',w:'Aching on the back of the forearm, worse when gripping, typing, using a mouse or lifting with the palm down, is overuse of the muscles that lift the wrist.',d:['Lift with the palm facing up and use both hands.','Cold pack for 10 to 15 minutes, a few times a day.','Keep the wrist straight when typing; raise the screen and lower the keyboard.','Gentle reverse wrist curls with a light bottle once it settles.'],x:['wristankle'],a:['Wringing clothes and long mouse work without breaks.'],h:'cold'}
    }},
    abs:{n:'Stomach', ic:'⬛', s:{
      rectus:{n:'Stomach muscles, upper or middle',c:'Strained stomach muscle',w:'Pain in the stomach muscles that is worse when you sit up, cough, laugh or twist, and tender when you press on it, is usually a strained muscle from crunches, lifting or a hard cough.',d:['Rest from sit-ups, crunches and heavy lifting for 1 to 2 weeks.','Hold a pillow against the stomach when you cough or sneeze.','Warm compress for 15 minutes after the first 2 days.','Start again with gentle breathing and pelvic tilts.'],x:['pelvictilt','anulom'],a:['Sit-ups, crunches and leg raises for now.'],r:'Pain that does not change when you move, or comes with fever, vomiting, a hard swollen belly, blood in stool or urine, or pain after eating, is not a muscle: see a doctor today.',h:'heat'},
      lower:{n:'Lower stomach, below the belly button',c:'Strained lower stomach muscle',w:'Pain in the lower stomach muscles, worse with leg raises, sit-ups or getting out of bed, is usually a muscle strain.',d:['Roll onto your side to get out of bed.','Rest from leg raises and crunches for 1 to 2 weeks.','Warm compress after the first 2 days; gentle pelvic tilts.'],x:['pelvictilt','kneechest'],a:['Leg raises and hanging knee raises.'],r:'Pain low in the belly with fever, vomiting, burning urine, or, in women, unusual bleeding or a missed period, needs a doctor today.',h:'heat'},
      oblique:{n:'Side of the stomach',c:'Strained side stomach muscle (obliques)',w:'Pain at the side of the stomach, worse when you twist, bend sideways or cough, is usually a strained oblique muscle from twisting, throwing, cricket or racket sports.',d:['Avoid twisting and side bending for 1 to 2 weeks.','Warm compress after the first 2 days.','Gentle side stretches only when they do not hurt.'],x:['chairside','pelvictilt'],a:['Russian twists, side bends and wood chops for now.'],r:'Pain on one side with fever, or pain spreading to the back with burning urine, can be the kidney: see a doctor.',h:'heat'},
      groin:{n:'Lower belly, near the groin crease',c:'Groin strain, or a hernia',w:'Pain where the belly meets the top of the thigh is often a strained muscle or tendon. If you see or feel a soft bulge there that gets bigger when you cough, strain or stand, it can be a hernia, which a doctor should check.',d:['Rest from sprinting, kicking and heavy lifting.','Cold pack for 10 to 15 minutes in the first days.','Do not lift heavy things or strain on the toilet; drink water and eat fibre.'],x:['pelvictilt','kneechest'],a:['Heavy lifting and straining.'],r:'A bulge in the groin that is painful, red or will not go back in, especially with vomiting: go to a hospital today.',h:'cold'}
    }},
    thigh:{n:'Thigh', ic:'🍗', s:{
      quad:{n:'Front of the thigh',c:'Strained or bruised thigh muscle (quadriceps)',w:'Pain in the front of the thigh, worse when you kick, sprint, squat or climb stairs, is usually a strained quadriceps muscle, or a bruise from a knock. Soreness on both thighs 1 to 2 days after a hard workout is normal muscle soreness.',d:['First 2 to 3 days: rest from running and kicking, cold pack for 15 minutes every 2 to 3 hours.','Then gentle walking and the quad stretch below.','Slowly build up squats and lunges over 2 to 4 weeks.','For normal workout soreness: easy walking, stretching and sleep help most.'],x:['kneeext','sitstand','quadset'],a:['Sprinting, jumping and deep squats until it feels normal.','Massage on a fresh bruise.'],r:'A big, hard, very painful swelling after a knock, or pain that gets worse instead of better, needs a doctor.',h:'cold'},
      add:{n:'Inner thigh',c:'Groin strain (adductor strain)',w:'Pain on the inner thigh, worse when you bring the legs together, change direction quickly, kick or step wide, is a strain of the groin (adductor) muscles. Common in football, cricket and wide squats.',d:['Rest from sprinting, kicking and side steps for 1 to 2 weeks.','Cold pack for 15 minutes in the first days.','Squeeze a pillow between the knees for 5 seconds, 10 times, if it does not hurt.','Gentle side lunge stretch as it improves.'],x:['sideleg','legback'],a:['Wide sumo squats and side lunges for now.'],h:'cold'},
      ham:{n:'Back of the thigh',c:'Hamstring strain',w:'Pain at the back of the thigh, worse when you bend forward, run fast or straighten the leg, is a hamstring strain. It often starts suddenly while sprinting or kicking.',d:['First 2 to 3 days: rest from running, cold pack for 15 minutes every 2 to 3 hours.','Then easy walking and gentle hamstring stretches, never into sharp pain.','Strengthen slowly: bridges first, then hamstring curls.','Warm up well before running again.'],x:['setu50','legback','kneechest'],a:['Sprinting and deep forward bends until it is strong again.'],r:'If you felt a sudden pop with big bruising at the back of the thigh, or you cannot walk normally, see a doctor.',h:'cold'}
    }},
    leg:{n:'Lower leg', ic:'🦵', s:{
      shin:{n:'Front of the shin, outer side',c:'Tight shin muscle (tibialis anterior)',w:'Aching in the muscle on the outer front of the shin, worse when walking fast, uphill or lifting the toes, is usually a tired, tight shin muscle.',d:['Walk on flat ground and cut down speed for a while.','Warm compress and gentle massage on the muscle.','Toe raises and ankle circles.'],x:['wristankle','heelraise'],a:['Walking or running fast downhill for now.'],h:'heat'},
      shinin:{n:'Inner edge of the shin bone',c:'Shin splints (medial tibial stress)',w:'Aching along the inner edge of the shin bone, worse during and after running or jumping, is shin splints: the bone and its lining are overloaded, often after increasing running too fast, or with worn shoes.',d:['Cut down running and jumping for 2 to 4 weeks; walk, cycle or swim instead.','Cold pack for 15 minutes after activity.','Good cushioned running shoes; run on softer ground.','Build back up slowly: add no more than 10% a week.'],x:['heelraise','wristankle','heeltoe'],a:['Running on hard roads and jumping.'],r:'Pain at one exact spot on the bone that hurts even when resting or at night can be a stress fracture: see a doctor.',h:'cold'},
      calf:{n:'Calf',c:'Calf strain or a tight calf',w:'Pain in the calf, worse when you push off, walk uphill or rise on the toes, is usually a strained or tight calf muscle. A sudden sharp pain while running or jumping is often a small tear.',d:['First 2 to 3 days: rest, cold pack for 15 minutes, raise the leg.','Then gentle walking and calf stretches against a wall.','Heel raises, slowly, as it gets better.'],x:['heelraise','wristankle','seatedmarch'],a:['Running and jumping until heel raises feel normal.'],r:'A swollen, warm, red or very tender calf, especially after a long journey, bed rest or surgery, can be a blood clot: see a doctor today. With breathlessness or chest pain, call 112.',h:'cold'}
    }},
    glute:{n:'Buttock', ic:'🍑', s:{
      max:{n:'Buttock',c:'Strained or tight buttock muscle (gluteus maximus)',w:'Aching in the buttock, worse when climbing stairs, running uphill, squatting or after long sitting, is usually a tired or strained gluteus maximus.',d:['Short walks; stand up every 30 minutes when sitting.','Warm compress for 15 minutes.','Gentle knee-to-chest and bridge exercises.'],x:['kneechest','setu50','legback'],a:['Long sitting on hard seats.'],h:'heat'},
      med:{n:'Upper outer buttock',c:'Gluteus medius strain or tendon pain',w:'Pain on the upper, outer part of the buttock, worse standing on one leg, walking far, climbing stairs or lying on that side, is usually the gluteus medius muscle or its tendon.',d:['Do not lie on the painful side; pillow between the knees.','Avoid standing with your weight on one hip or crossing the legs.','Side leg raises and clamshells to strengthen it.'],x:['sideleg','setu50','legback'],a:['Lying on that side.','Sitting cross-legged.'],h:'heat'},
      piri:{n:'Deep in the middle of the buttock',c:'Tight deep buttock muscle (piriformis), can feel like sciatica',w:'A deep ache in the middle of the buttock, sometimes with tingling down the back of the thigh, worse when sitting long or climbing stairs, can come from a tight piriformis muscle pressing near the sciatic nerve.',d:['Do not sit for more than 30 minutes; avoid sitting on a wallet.','Warm compress on the buttock.','Gentle figure-4 and knee-to-chest stretches.'],x:['kneechest','setu50','pelvictilt'],a:['Long driving or sitting without breaks.'],r:'See a doctor urgently if the leg goes weak or numb, the area between the legs feels numb, or you have trouble passing urine or stool.',h:'heat'}
    }}
  };
  var PFR2SP = {upperback:{lat:{n:'Side of the back, under the armpit',c:'Strained lats (latissimus dorsi)',w:'Pain on the side of the back below the armpit, worse when you pull, reach overhead or do pull-ups and rows, is usually a strained lat muscle.',d:['Rest from pull-ups, rows and heavy pulling for 1 to 2 weeks.','Cold pack for 10 to 15 minutes in the first days, then warmth.','Gentle side stretches and arm circles.'],x:['chairside','armraise','bladesqueeze'],a:['Pull-ups and heavy lat pulldowns for now.'],h:'cold'}}};
  Object.keys(PFR2).forEach(function(k){ PFR[k] = PFR2[k]; });
  Object.keys(PFR2SP).forEach(function(k){ Object.keys(PFR2SP[k]).forEach(function(s){ PFR[k].s[s] = PFR2SP[k][s]; }); });
  /* the order of the parts in the "choose the part" grid, top of the body to the feet */
  var PFORD = ['neck','shoulder','chest','upperback','arm','elbow','forearm','wrist','abs','lowback','hip','glute','thigh','knee','leg','foot'];
  /* where each spot sits on the new figure photos: view index and map id (or x,y on an old close-up photo) */
  var PFVIEW = {
    knee:{v:[['f','Front'],['b','Back']],at:{cap:[0,'knee'],below:[0,'knee_below'],inner:[0,'knee_in'],outer:[0,'knee_out'],above:[0,'knee_above'],back:[1,'pknee']}},
    lowback:{v:[['b','Back']],at:{mid:[0,'lowb'],side:[0,'ql'],sij:[0,'sij'],tail:[0,'tail'],buttock:[0,'glute']}},
    upperback:{v:[['b','Back']],at:{between:[0,'rhomb'],blade:[0,'infra'],spine:[0,'tspine'],ribs:[0,'ribs'],lat:[0,'lat']}},
    neck:{v:[['b','Back'],['f','Front']],at:{skull:[0,'skull'],back:[0,'neckb'],base:[0,'trapb'],side:[1,'neckf']}},
    shoulder:{v:[['f','Front'],['b','Back']],at:{top:[0,'acj'],front:[0,'fdelt'],outer:[0,'sdelt'],blade:[1,'rdelt']}},
    elbow:{v:[['f','Front'],['b','Back']],at:{outer:[0,'elbout'],inner:[0,'elbin'],point:[1,'olec']}},
    wrist:{v:[['img:wrist','Palm close-up'],['f','Body']],at:{thumbside:[0,[37,34]],tingle:[0,[49,47]],thumbbase:[0,[33,51]],fingers:[0,[52,73]]}},
    hip:{v:[['f','Front'],['b','Back']],at:{outer:[0,'hipo'],groin:[0,'hipf'],thigh:[0,'itb'],buttock:[1,'glute']}},
    foot:{v:[['f','Front'],['b','Back'],['img:sole','Sole']],at:{toe:[0,'toe'],ankle:[0,'ankle'],heel:[1,'heel'],achilles:[1,'achil'],arch:[2,[44,58]],ball:[2,[54,32]]}},
    chest:{v:[['f','Front']],at:{pec:[0,'pec'],sternum:[0,'stern'],side:[0,'chestside']}},
    arm:{v:[['f','Front'],['b','Back']],at:{biceps:[0,'bicep'],bicepslow:[0,'bicep_low'],triceps:[1,'tricep']}},
    forearm:{v:[['f','Front'],['b','Back']],at:{flex:[0,'fflex'],ext:[1,'fext']}},
    abs:{v:[['f','Front']],at:{rectus:[0,'abs'],lower:[0,'abs_low'],oblique:[0,'oblq'],groin:[0,'groin']}},
    thigh:{v:[['f','Front'],['b','Back']],at:{quad:[0,'quad'],add:[0,'add'],ham:[1,'ham']}},
    leg:{v:[['f','Front'],['b','Back']],at:{shin:[0,'shin'],shinin:[0,'shin_in'],calf:[1,'calf']}},
    glute:{v:[['b','Back']],at:{max:[0,'glute'],med:[0,'gmed'],piri:[0,'piri']}}
  };
  /* the muscle drawn for each spot that has no muscle of its own on the map */
  var PFSPMU = {knee_below:'knee',knee_in:'knee',knee_out:'knee',knee_above:'knee',ribs:'lat',chestside:'pec',bicep_low:'bicep',abs_low:'abs',shin_in:'shin',piri:'glute'};
  /* the structure under each close-up spot that has no muscle of its own */
  var PFSPN = {knee_below:'Kneecap tendon (patellar tendon)',knee_in:'Inner knee ligament and joint',knee_out:'Outer knee ligament and IT band',knee_above:'Thigh tendon above the kneecap',ribs:'Muscles between the ribs',chestside:'Serratus and rib muscles',bicep_low:'Lower biceps tendon',abs_low:'Lower stomach muscles',shin_in:'Inner edge of the shin bone',piri:'Piriformis (deep buttock muscle)'};
  /* what each muscle or part does, shown on the guide */
  var PFFN = {
    neck:'Your neck muscles hold up and turn your head, about 5 kg, all day. Looking down at a phone makes them work up to 4 times harder.',
    shoulder:'The shoulder is the most mobile joint in the body. Four small rotator cuff muscles hold the ball in its socket while the deltoid lifts the arm.',
    chest:'The chest muscle (pectoralis major) pushes the arm forward and across the body: push-ups, pressing, hugging, pushing a door.',
    upperback:'The upper back muscles hold your shoulder blades in place and keep you standing tall. Slouching keeps them stretched and tired.',
    arm:'The biceps bends the elbow and turns the palm up. The triceps at the back straightens the elbow when you push.',
    elbow:'The forearm muscles that grip and lift the wrist all start at two small bony points on either side of the elbow, which is why gripping can hurt the elbow.',
    forearm:'The forearm muscles move the wrist and fingers. They work every time you grip, type, carry or lift.',
    wrist:'Nine tendons and a nerve pass through a narrow tunnel at the wrist to move the fingers and give them feeling.',
    abs:'The stomach muscles (six-pack and the obliques at the sides) bend and twist the trunk and protect the lower back.',
    lowback:'The lower back carries most of your upper body weight. Strong back, stomach and buttock muscles share the load.',
    hip:'The hip is a deep ball-and-socket joint. The hip flexors lift the leg; the outer hip muscles keep the pelvis level when you walk.',
    glute:'The buttock muscles are the strongest in the body. They push you up stairs, out of a chair and forward when you walk or run.',
    thigh:'The quadriceps at the front straighten the knee, the hamstrings at the back bend it, and the inner thigh muscles pull the legs together.',
    knee:'The knee is a hinge joint held by four main ligaments, with the kneecap gliding in a groove on the thigh bone. Strong thigh muscles protect it.',
    leg:'The calf muscles lift your heel with every step, carrying up to 3 times your body weight when you run. The shin muscle lifts the toes.',
    foot:'Each foot has 26 bones and a strong band under the sole (plantar fascia) that acts like a spring when you walk.'
  };
  /* gym and home exercises from the KDN library (photos in assets/ex), with simple steps */
  var PFEX = {
    standingquadstretch:['Standing quad stretch','Stretch','Hold 30 seconds, 2 to 3 times each leg',['Stand tall, hold a wall or chair for balance.','Bend one knee and hold the ankle behind you.','Keep the knees together and gently push the hip forward.','Feel a stretch in the front of the thigh, not pain in the knee.']],
    standinghamstringstretch:['Standing hamstring stretch','Stretch','Hold 30 seconds, 2 to 3 times each leg',['Put one heel on a low step with the leg straight.','Keep the back straight and lean forward from the hips.','Stop at a gentle pull at the back of the thigh.']],
    hipflexorstretch:['Hip flexor stretch','Stretch','Hold 30 seconds, 2 to 3 times each side',['Kneel on one knee on a soft mat, other foot in front.','Squeeze the buttock of the back leg and move the hips forward a little.','Feel the stretch at the front of the hip. Keep the back straight.']],
    childspose:['Child’s pose','Stretch','Hold 5 to 8 slow breaths, 3 times',['Kneel and sit back on your heels.','Fold forward and stretch the arms in front.','Let the forehead rest on the mat and breathe slowly.']],
    catcow:['Cat-cow','Mobility','8 to 10 slow rounds',['Start on hands and knees.','Breathe in, let the belly drop and look up a little.','Breathe out, round the back up and tuck the chin.','Move slowly, only as far as is comfortable.']],
    cobrapose:['Cobra stretch','Mobility','Hold 3 to 5 breaths, 5 times',['Lie on your front, hands under the shoulders.','Gently push the chest up, hips stay on the floor.','Only go as high as is comfortable for the lower back.']],
    birddog:['Bird dog','Strengthen','8 to 10 each side, 2 rounds',['Start on hands and knees, back flat.','Stretch one arm forward and the opposite leg back.','Hold 3 seconds without twisting the hips, then switch.']],
    deadbug:['Dead bug','Strengthen','8 to 10 each side, 2 rounds',['Lie on your back, arms up, knees bent over the hips.','Press the lower back gently into the floor.','Slowly lower one arm and the opposite leg, then switch.']],
    bridge:['Glute bridge','Strengthen','10 to 12 times, 2 to 3 rounds',['Lie on your back, knees bent, feet flat.','Squeeze the buttocks and lift the hips until the body is in a line.','Hold 2 seconds at the top, lower slowly.']],
    singlelegglutebridge:['Single-leg bridge','Strengthen','8 to 10 each leg, 2 rounds',['Lie on your back, one foot flat, other leg straight up or out.','Push through the heel and lift the hips.','Keep the hips level, lower slowly.']],
    clamshell:['Clamshell','Strengthen','12 to 15 each side, 2 rounds',['Lie on your side, knees bent, feet together.','Keep the feet touching and lift the top knee.','Do not roll the hips back. Lower slowly.']],
    sidelyinglegraise:['Side-lying leg raise','Strengthen','10 to 12 each side, 2 rounds',['Lie on your side, bottom knee bent for balance.','Lift the top leg straight up, toes facing forward.','Lower slowly without letting the hips roll back.']],
    plank:['Plank','Strengthen','Hold 20 to 40 seconds, 3 times',['Forearms on the floor, elbows under the shoulders.','Lift the body in a straight line from head to heels.','Squeeze the stomach and buttocks. Breathe normally.']],
    sideplank:['Side plank','Strengthen','Hold 15 to 30 seconds each side, 2 to 3 times',['Lie on your side, elbow under the shoulder.','Lift the hips so the body is in a straight line.','Start with the knees bent if it is too hard.']],
    wallsit:['Wall sit','Strengthen','Hold 20 to 40 seconds, 3 times',['Lean your back on a wall, feet a step forward.','Slide down until the knees are bent, only as far as is comfortable.','Keep the knees over the ankles.']],
    calfraiseonastep:['Calf raise on a step','Strengthen','12 to 15 times, 2 to 3 rounds',['Stand with the balls of the feet on a step, hold a rail.','Rise up on the toes, then lower the heels slowly below the step.','Go slowly: 2 seconds up, 3 seconds down.']],
    seatedcalfraise:['Seated calf raise','Strengthen','15 times, 2 to 3 rounds',['Sit on a chair, feet flat.','Lift both heels as high as you can.','Lower slowly. Add a weight on the knees later.']],
    tibialisraise:['Toe raise (shin)','Strengthen','15 to 20 times, 2 rounds',['Lean your back on a wall, heels a step away.','Lift the toes and front of the feet up.','Lower slowly. You will feel the front of the shin working.']],
    bandpullapart:['Band pull-apart','Strengthen','12 to 15 times, 2 to 3 rounds',['Hold a resistance band in front at shoulder height.','Pull the hands apart, squeezing the shoulder blades together.','Return slowly. Keep the shoulders down.']],
    cablefacepull:['Face pull','Strengthen','12 to 15 times, 2 to 3 rounds',['Set a rope at face height on the cable machine.','Pull the rope towards your face, elbows high and wide.','Squeeze the shoulder blades, then return slowly. Use a light weight.']],
    reversesnowangel:['Reverse snow angel','Strengthen','8 to 10 slow times, 2 rounds',['Lie face down, arms by your sides, palms down.','Lift the arms a little and sweep them in a big arc over your head.','Keep the neck long and move slowly.']],
    wallslide:['Wall slide','Mobility','10 slow times, 2 rounds',['Stand with your back and arms against a wall, elbows bent.','Slide the arms up the wall as far as is comfortable.','Keep the lower back and wrists touching the wall.']],
    proneyraise:['Prone Y raise','Strengthen','10 times, 2 rounds',['Lie face down, arms forward in a Y shape, thumbs up.','Lift the arms a little off the floor using the upper back.','Hold 2 seconds, lower slowly.']],
    pronetraise:['Prone T raise','Strengthen','10 times, 2 rounds',['Lie face down, arms out to the sides like a T.','Squeeze the shoulder blades and lift the arms a little.','Hold 2 seconds, lower slowly.']],
    superman:['Superman','Strengthen','8 to 10 times, 2 rounds',['Lie face down, arms forward.','Gently lift the arms, chest and legs a little off the floor.','Hold 2 to 3 seconds. Do not strain the neck.']],
    dumbbellwristcurl:['Wrist curl','Strengthen','15 times, 2 rounds',['Rest the forearm on your thigh, palm up, holding a light weight.','Curl the wrist up, then lower slowly.','Start very light: a water bottle is enough.']],
    reversewristcurl:['Reverse wrist curl','Strengthen','15 times, 2 rounds',['Rest the forearm on your thigh, palm down, holding a light weight.','Lift the back of the hand up, then lower slowly (3 seconds).','This helps tennis elbow; keep it light.']],
    towelwring:['Towel twist','Strengthen','10 twists each way, 2 rounds',['Hold a rolled towel with both hands.','Twist it as if wringing water out, then the other way.','Only as hard as is comfortable.']],
    hammercurl:['Hammer curl','Strengthen','10 to 12 times, 2 to 3 rounds',['Hold light dumbbells with palms facing each other.','Bend the elbows and lift the weights, elbows by your sides.','Lower slowly. Start light when coming back from pain.']],
    inclinepushup:['Incline push-up','Strengthen','8 to 12 times, 2 rounds',['Put your hands on a table, bench or wall.','Lower the chest slowly, body in a straight line.','Push back up. The higher the hands, the easier it is.']],
    isometricchestsqueezes:['Chest squeeze','Strengthen','Hold 10 seconds, 5 times',['Press the palms together in front of the chest.','Squeeze for 10 seconds at a level that does not hurt.','Relax and repeat.']],
    towelhamstringcurl:['Towel hamstring curl','Strengthen','8 to 10 times, 2 rounds',['Lie on your back, heels on a towel on a smooth floor.','Lift the hips into a bridge.','Pull the heels in towards you, then slide them out slowly.']],
    cossacksquat:['Side lunge stretch','Stretch','6 to 8 slow each side, 2 rounds',['Stand with the feet wide.','Shift the weight to one side and bend that knee, other leg straight.','Feel the stretch on the inner thigh of the straight leg. Go only as low as is comfortable.']],
    sumosquat:['Wide squat','Strengthen','10 to 12 times, 2 rounds',['Stand with the feet wide and toes turned out.','Sit down and back, knees following the toes.','Stand up by squeezing the buttocks.']],
    pallofpress:['Pallof press','Strengthen','10 each side, 2 rounds',['Hold a band or cable at chest height, standing side-on.','Press the hands straight forward and hold 2 seconds without twisting.','Bring them back slowly.']],
    reversecrunch:['Reverse crunch','Strengthen','10 times, 2 rounds',['Lie on your back, knees bent over the hips.','Use the lower stomach to curl the hips a little off the floor.','Lower slowly. Do not swing the legs.']],
    hollowbodyhold:['Hollow hold','Strengthen','Hold 15 to 30 seconds, 3 times',['Lie on your back, press the lower back into the floor.','Lift the shoulders and legs a little.','Bend the knees to make it easier.']],
    trianglepose:['Triangle pose','Stretch','Hold 5 breaths each side',['Stand with the feet wide, front toes forward.','Reach forward, then lower the hand to the shin.','Lift the other arm up and open the chest.']],
    downwarddog:['Downward dog','Stretch','Hold 5 breaths, 3 times',['Start on hands and knees.','Lift the hips up and back into an upside-down V.','Bend the knees if the back of the legs is tight.']],
    windshieldwipers:['Windshield wipers','Mobility','8 each side, 2 rounds',['Lie on your back, knees bent, feet wide.','Let both knees fall slowly to one side, then the other.','Keep the shoulders on the floor.']],
    bandedlateralwalk:['Band side walk','Strengthen','10 steps each way, 2 to 3 rounds',['Put a mini band above the knees.','Bend the knees a little and step to the side.','Keep the toes forward and the band tight.']],
    stepup:['Step-up','Strengthen','10 each leg, 2 rounds',['Stand in front of a low step.','Step up with one foot and stand tall.','Step down slowly. Use a rail if needed.']],
    splitsquat:['Split squat','Strengthen','8 to 10 each leg, 2 rounds',['Stand with one foot forward, one back.','Lower the back knee towards the floor.','Push up through the front heel. Go only as low as is comfortable.']],
    glutebridgemarch:['Bridge march','Strengthen','8 each leg, 2 rounds',['Lift into a glute bridge.','Lift one foot a little off the floor, then the other.','Keep the hips level and high.']],
    legextensionmachine:['Leg extension','Strengthen','12 times, 2 to 3 rounds',['Sit on the machine with the pad on the lower shin.','Straighten the knees slowly and squeeze the thigh.','Lower in 3 seconds. Use a light weight.']],
    dumbbellsidebend:['Side bend','Strengthen','10 each side, 2 rounds',['Stand tall with a light weight in one hand.','Bend slowly to that side, then come back up using the side of the stomach.','Do not twist forward or back.']],
    walk:['Easy walk','Move','10 to 20 minutes a day',['Walk on flat ground at an easy pace.','Short walks often are better than one long walk.','Stop and rest if the pain gets sharp.']],
    cycle:['Easy cycling','Move','10 to 20 minutes',['Cycle on a static bike with low resistance.','Set the seat so the knee is only slightly bent at the bottom.','Keep it easy and smooth.']]
  };
  /* KDN library exercises for each spot (shown with photos after the gentle 50+ exercises) */
  var PFX2 = {
    'knee.cap':['wallsit','legextensionmachine','stepup','cycle'], 'knee.below':['wallsit','legextensionmachine','cycle'], 'knee.inner':['bridge','clamshell','cycle'],
    'knee.outer':['clamshell','bandedlateralwalk','sidelyinglegraise'], 'knee.above':['wallsit','standingquadstretch','cycle'], 'knee.back':['standinghamstringstretch','bridge','seatedcalfraise'],
    'knee.whole':['cycle','wallsit','stepup'],
    'lowback.mid':['catcow','birddog','childspose','bridge'], 'lowback.side':['windshieldwipers','childspose','sideplank'], 'lowback.sij':['bridge','birddog','hipflexorstretch'],
    'lowback.buttock':['childspose','bridge','walk'], 'lowback.tail':['walk','catcow'],
    'upperback.between':['bandpullapart','wallslide','pronetraise','catcow'], 'upperback.blade':['bandpullapart','reversesnowangel','wallslide'], 'upperback.spine':['catcow','childspose','reversesnowangel'],
    'upperback.ribs':['childspose','trianglepose'], 'upperback.lat':['childspose','downwarddog','wallslide'],
    'neck.back':['wallslide','pronetraise'], 'neck.side':['wallslide'], 'neck.base':['bandpullapart','wallslide','proneyraise'], 'neck.skull':['wallslide'],
    'shoulder.front':['wallslide','bandpullapart'], 'shoulder.outer':['wallslide','bandpullapart','cablefacepull'], 'shoulder.top':['wallslide'], 'shoulder.blade':['bandpullapart','reversesnowangel','cablefacepull'], 'shoulder.stiff':['wallslide'],
    'elbow.outer':['reversewristcurl','towelwring','dumbbellwristcurl'], 'elbow.inner':['dumbbellwristcurl','towelwring'], 'elbow.point':[],
    'wrist.tingle':[], 'wrist.thumbside':[], 'wrist.thumbbase':[], 'wrist.fingers':['towelwring'],
    'hip.outer':['clamshell','sidelyinglegraise','bridge'], 'hip.groin':['hipflexorstretch','bridge','cycle'], 'hip.buttock':['bridge','childspose'], 'hip.thigh':['clamshell','sidelyinglegraise'],
    'foot.heel':['calfraiseonastep','seatedcalfraise'], 'foot.arch':['seatedcalfraise','calfraiseonastep'], 'foot.ball':['seatedcalfraise'], 'foot.achilles':['calfraiseonastep','seatedcalfraise'], 'foot.ankle':['calfraiseonastep','tibialisraise'], 'foot.toe':[],
    'chest.pec':['isometricchestsqueezes','inclinepushup','wallslide'], 'chest.sternum':['wallslide','childspose'], 'chest.side':['trianglepose','childspose'],
    'arm.biceps':['hammercurl'], 'arm.bicepslow':['hammercurl'], 'arm.triceps':['inclinepushup'],
    'forearm.flex':['dumbbellwristcurl','towelwring'], 'forearm.ext':['reversewristcurl','towelwring'],
    'abs.rectus':['deadbug','plank','hollowbodyhold'], 'abs.lower':['deadbug','reversecrunch'], 'abs.oblique':['pallofpress','sideplank','dumbbellsidebend'], 'abs.groin':['bridge','walk'],
    'thigh.quad':['standingquadstretch','wallsit','legextensionmachine'], 'thigh.add':['cossacksquat','sumosquat','bridge'], 'thigh.ham':['standinghamstringstretch','bridge','towelhamstringcurl'],
    'leg.shin':['tibialisraise','calfraiseonastep'], 'leg.shinin':['seatedcalfraise','calfraiseonastep','tibialisraise'], 'leg.calf':['seatedcalfraise','calfraiseonastep','walk'],
    'glute.max':['bridge','glutebridgemarch','childspose'], 'glute.med':['clamshell','sidelyinglegraise','bandedlateralwalk'], 'glute.piri':['bridge','windshieldwipers','childspose']
  };
  /* daily life: photo cards for each part [photo, title, text] */
  var PFDAY = {
    sleep:['sleep','Sleep position','Lie on your side with a pillow between the knees, or on your back with a pillow under the knees. Avoid sleeping on the painful side and on your stomach.'],
    pillow:['pillow','Support with pillows','Use pillows to support the sore part at night and when resting, so the muscles can relax.'],
    sit:['sit','Sitting and work','Sit tall with the back supported and feet flat. Stand up and move for 2 minutes after every 30 minutes of sitting.'],
    phone:['phone','Phone and screens','Hold the phone at eye level and keep the screen at eye height. Looking down for long strains the neck and upper back.'],
    lift:['lift','Lifting safely','Bend the knees, keep the back straight and the load close to your body. Do not twist while lifting.'],
    bags:['bags','Carrying','Split the load between both hands, or use a backpack on both shoulders. Keep bags light for now.'],
    stairs:['stairs','Stairs','Use the handrail. Going up, lead with the good leg; coming down, lead with the painful leg.'],
    shoes:['shoes','Good shoes','Wear cushioned shoes with good arch support, at home too. Avoid flat chappals, high heels and worn-out shoes.'],
    walk:['walk','Keep moving','Short, easy walks a few times a day keep the muscles and joints healthy. Movement is one of the best treatments for most pain.'],
    getup:['getup','Getting out of bed','Roll onto your side, push up with your arms and sit for a moment before you stand.'],
    massage:['massage','Gentle massage','A gentle massage with oil or a pain-relief gel can ease tight muscles. Never press hard on a fresh injury or a swollen joint.'],
    breathe:['breathe','Relax and breathe','Stress tightens muscles. Slow breathing for 2 minutes (in for 4, out for 6) helps the body relax.'],
    food:['food','Food for healing','Eat enough protein (dal, paneer, eggs, curd), fruit and vegetables, and drink 2 to 3 litres of water a day to help muscles heal.'],
    sun:['sun','Strong bones','15 minutes of morning sun and calcium-rich food (milk, curd, ragi) keep bones strong, especially after 50.']
  };
  /* who is in each daily-life photo (m man, f woman, n nobody); the pain finder never shows the other sex */
  var PFCARESEX = {bags:'m',bathroom:'n',breathe:'f',cold:'m',doctor:'m',food:'n',getup:'f',heat:'f',lift:'m',massage:'f',phone:'m',pillow:'f',shoes:'f',sit:'f',sleep:'m',stairs:'m',sun:'x',walk:'x',friends:'x'};
  /* photos made for one sex only: assets/pain/day/<id>-<m|f>.webp */
  var PFCAREG = {'breathe-m':1,'getup-m':1,'heat-m':1,'massage-m':1,'phone-f':1,'pillow-m':1,'shoes-m':1,'sit-m':1,'sleep-f':1,'sun-f':1,'sun-m':1,'walk-f':1,'walk-m':1};
  var PFDAYI = {sleep:'🛏️',pillow:'🛏️',sit:'🪑',phone:'📱',lift:'📦',bags:'🛍️',stairs:'🪜',shoes:'👟',walk:'🚶',getup:'🛏️',massage:'💆',breathe:'🌬️',food:'🥗',sun:'☀️'};
  var PFDAYR = {
    neck:['pillow','phone','sit','breathe','massage'], shoulder:['sleep','bags','lift','massage','walk'], chest:['sleep','lift','breathe','walk'],
    upperback:['phone','sit','bags','massage','breathe'], arm:['lift','bags','massage','food'], elbow:['lift','bags','massage','food'], forearm:['phone','lift','massage','food'],
    wrist:['phone','lift','massage','food'], abs:['getup','lift','breathe','food'], lowback:['sleep','sit','lift','getup','walk'], hip:['sleep','sit','stairs','shoes','walk'],
    glute:['sit','stairs','sleep','walk','massage'], thigh:['stairs','walk','massage','food'], knee:['stairs','shoes','walk','sit','food'], leg:['shoes','walk','massage','food'],
    foot:['shoes','walk','stairs','massage','sun']
  };
  /* which doctor helps most, and what they may check */
  var PFWHO = {
    neck:['physio','A physiotherapist for posture, exercises and gentle manual therapy. An orthopaedic doctor if pain or numbness goes down the arm.'],
    shoulder:['physio','A physiotherapist first. An orthopaedic (shoulder) doctor if the arm cannot be lifted, after a fall, or if it does not improve in 6 weeks.'],
    chest:['gp','A general doctor (GP) first, to rule out the heart and lungs. Then a physiotherapist for a muscle strain.'],
    upperback:['physio','A physiotherapist. A doctor first if the pain came after a fall, or comes with fever or breathlessness.'],
    arm:['physio','A physiotherapist or a sports medicine doctor. An orthopaedic doctor the same day if you felt a pop with bruising.'],
    elbow:['physio','A physiotherapist for a strengthening plan. An orthopaedic doctor if there is numbness, or no improvement in 6 to 8 weeks.'],
    forearm:['physio','A physiotherapist. A doctor if the hand goes numb, weak or cold.'],
    wrist:['ortho','An orthopaedic or hand doctor for numbness, weakness or a fall on the hand. A physiotherapist for exercises and splints.'],
    abs:['gp','A general doctor (GP) first, to check it is the muscle and not the stomach, kidney or a hernia.'],
    lowback:['physio','A physiotherapist for most back pain. A doctor quickly for leg weakness, numbness, or bladder or bowel trouble.'],
    hip:['physio','A physiotherapist first. An orthopaedic doctor if walking becomes difficult or the hip is stiff and painful every day.'],
    glute:['physio','A physiotherapist. A doctor if pain goes down the leg with weakness or numbness.'],
    thigh:['physio','A physiotherapist or sports medicine doctor. A doctor if there is a big swelling after a knock.'],
    knee:['physio','A physiotherapist for exercises. An orthopaedic doctor for a locked knee, giving way, big swelling, or after a twist with a pop.'],
    leg:['physio','A physiotherapist for strains and shin splints. A doctor the same day for a swollen, warm, red calf.'],
    foot:['physio','A physiotherapist or podiatrist for heel and arch pain. A doctor for a suspected fracture, gout, or any foot pain with diabetes.']
  };
