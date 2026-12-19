  /* ==== PAIN FINDER: INSIDE YOUR BODY ====
     For each body part: an anatomy picture (assets/pain/anat/<img>.webp, muscles shown under the skin),
     the muscles on it (mu: id -> [name, x%, y%, what it does, how it gets hurt]),
     and for each pain spot (sp): which muscles to light up (m) and the 3-step story of the pain (t):
     [what sets it off, what happens inside, how it heals]. Shown as a thumbnail beside the later steps and as a full section in the guide. */
  var PFAN = {
    neck:{img:'neck', cap:'Back of the neck, seen from behind', mu:{
      utrap:['Upper trapezius',24,62,'Lifts and holds up the shoulders and the head.','Gets tight and sore from long phone and laptop use, stress and carrying heavy bags.'],
      utrap2:['Upper trapezius',76,62,'',''],
      splen:['Splenius capitis',40,30,'Turns and tilts the head, and holds it up.','Strained by a sudden turn, a bad pillow or sleeping awkwardly.'],
      levs:['Levator scapulae',31,46,'Lifts the shoulder blade towards the neck.','The classic "crick in the neck": stiff and painful when you turn the head.'],
      subo:['Suboccipital muscles',50,10,'Small muscles under the skull that make fine head movements.','Tighten when the chin pokes forward at a screen, causing headaches.'],
      spine:['Neck spine (cervical)',50,22,'Seven small bones with discs, carrying the head.','Discs and small joints wear with age and bad posture.']
    }, sp:{
      back:{m:['splen','spine'],t:['Long hours looking down at a phone or laptop, or a sudden jerk.','The neck muscles and the small spine joints are overloaded and go into a protective spasm.','With gentle movement and heat, the spasm relaxes in a few days; posture habits stop it coming back.']},
      side:{m:['levs','utrap'],t:['Sleeping in a twisted position, or turning the head quickly.','The levator scapulae tightens like a knot, so turning the head pulls on it.','Warmth, slow side stretches and a better pillow let it release in 2 to 7 days.']},
      base:{m:['utrap','utrap2','levs'],t:['Stress, raised shoulders at a desk, or heavy bags on one shoulder.','The upper trapezius stays tense all day, builds tight knots and gets less blood.','Shoulder rolls, breaks every 30 minutes and heat loosen it within days.']},
      skull:{m:['subo'],t:['Chin poking forward at a screen for hours.','The small muscles under the skull shorten and squeeze the nerves there, giving a headache.','Chin tucks and lifting the screen to eye level ease it in 1 to 2 weeks.']}
    }},
    shoulder:{img:'shoulder', cap:'Right shoulder, seen from the front', mu:{
      delt:['Deltoid',22,40,'The round cap of the shoulder that lifts the arm.','Overworked by lifting overhead and heavy pressing.'],
      cuff:['Rotator cuff (supraspinatus)',52,22,'Four small muscles that hold the ball of the shoulder in its socket.','Pinched or worn when the arm is used overhead a lot; the most common cause of shoulder pain.'],
      bten:['Biceps tendon',36,56,'Joins the biceps to the shoulder at the front.','Irritated by lifting, pull-ups and carrying with bent arms.'],
      ac:['AC joint (collarbone joint)',63,12,'Where the collarbone meets the top of the shoulder blade.','Hurt by a fall on the shoulder, or by heavy bench press and dips.'],
      pec:['Pectoralis major',60,27,'The chest muscle that pulls the arm forward and across.','Strained by heavy pressing and push-ups.']
    }, sp:{
      front:{m:['bten','delt'],t:['Lifting, pulling or pressing with the arm in front of the body.','The biceps tendon at the front of the shoulder rubs in its groove and gets irritated.','Rest from heavy lifting plus gentle exercises settle it in 2 to 6 weeks.']},
      outer:{m:['cuff','delt'],t:['Reaching overhead, sleeping on that side, or lifting with straight arms.','The rotator cuff tendon is pinched under the bony roof of the shoulder, which refers pain to the outer arm.','Strengthening the cuff and avoiding overhead work for a while lets it heal in 4 to 8 weeks.']},
      top:{m:['ac'],t:['A fall on the shoulder, or heavy bench press, dips and push-ups.','The small joint between the collarbone and shoulder blade is sprained or worn.','Ice, rest from pressing and slow return to training help over 2 to 6 weeks.']},
      blade:{m:['cuff','delt'],t:['Repeated reaching back, throwing, or poor posture with rounded shoulders.','The back of the rotator cuff and the rear deltoid get tired and tight.','Posture work and band exercises strengthen them in 2 to 4 weeks.']},
      stiff:{m:['cuff','delt','bten'],t:['Often no clear reason; more common with diabetes and after 40.','The capsule around the joint gets inflamed, thickens and shrinks (frozen shoulder).','It slowly frees itself over months; daily gentle stretches and a physiotherapist help a lot.']}
    }},
    chest:{img:'chest', cap:'Chest, seen from the front', mu:{
      pec:['Pectoralis major',25,40,'Pushes and hugs: bench press, push-ups, pushing doors.','Strained by heavy pressing or a sudden push.'],
      pec2:['Pectoralis major',75,40,'',''],
      stern:['Breastbone and rib cartilage',50,42,'The breastbone, where the ribs join through soft cartilage.','The cartilage joints can get inflamed (costochondritis).'],
      pmin:['Pectoralis minor',17,22,'A small muscle under the chest that tilts the shoulder blade forward.','Gets tight with rounded shoulders and desk work.'],
      serr:['Serratus anterior and ribs',9,66,'Holds the shoulder blade on the ribs; finger-like strips on the side.','Strained by coughing, twisting or heavy rowing.']
    }, sp:{
      pec:{m:['pec','pec2'],t:['Heavy bench press, push-ups, dips or a sudden push.','Some fibres of the chest muscle tear slightly and the area becomes sore and swollen.','Cold for 2 to 3 days, then gentle stretching and slow return to pressing: healed in 2 to 6 weeks.']},
      sternum:{m:['stern'],t:['A hard workout, heavy lifting, a bad cough or a chest infection.','The cartilage where the ribs join the breastbone gets inflamed, so pressing on it hurts.','It is harmless and settles by itself in a few weeks; warmth and rest help.']},
      side:{m:['serr','pmin'],t:['Coughing, twisting, rowing or lifting overhead.','The serratus and the muscles between the ribs are strained.','Gentle movement and slow breathing let it heal in 1 to 3 weeks.']}
    }},
    upperback:{img:'upperback', cap:'Upper back, seen from behind', mu:{
      mtrap:['Trapezius (middle)',50,20,'Pulls the shoulder blades back and holds the shoulders up.','Gets tired and tight from slouching.'],
      rhom:['Rhomboids',40,34,'Squeeze the shoulder blades together.','Overstretched and sore from rounded shoulders at a desk.'],
      rhom2:['Rhomboids',60,34,'',''],
      infra:['Infraspinatus (rotator cuff)',21,40,'Turns the arm outward and steadies the shoulder.','Tight knots here send pain into the shoulder and arm.'],
      lat:['Latissimus dorsi (lats)',28,70,'The big wing-shaped muscle that pulls the arm down and back.','Strained by pull-ups, rowing and heavy pulling.'],
      tspine:['Upper back spine (thoracic)',50,56,'Twelve bones that carry the ribs.','Gets stiff with long sitting and little movement.']
    }, sp:{
      between:{m:['rhom','rhom2','mtrap'],t:['Hours of sitting with rounded shoulders, or carrying a heavy bag.','The rhomboids are held stretched for long, get tired and form painful knots.','Shoulder-blade squeezes, posture breaks and heat ease it in 1 to 2 weeks.']},
      blade:{m:['infra'],t:['Overhead work, throwing, or sleeping on the arm.','Tight knots in the infraspinatus refer a deep ache over the shoulder blade.','Massage with a ball on the wall and band exercises release it in days to weeks.']},
      spine:{m:['tspine'],t:['Long sitting with little movement, or a sudden twist.','The small joints of the upper spine get stiff and the muscles beside them guard.','Gentle twists, extension over a chair back and walks loosen it in 1 to 3 weeks.']},
      ribs:{m:['lat','tspine'],t:['Twisting, coughing, or a heavy lift.','A rib joint near the spine or the muscles between ribs get strained.','Slow breathing and gentle movement let it heal in 2 to 6 weeks.']},
      lat:{m:['lat'],t:['Pull-ups, rowing, swimming or heavy pulling.','Fibres in the lat muscle under the armpit are strained.','Rest from pulling, then light stretches and rows: 2 to 4 weeks.']}
    }},
    arm:{img:'arm', cap:'Right upper arm, seen from the front', mu:{
      bic:['Biceps',68,40,'Bends the elbow and turns the palm up.','Strained by heavy curls or a sudden heavy lift.'],
      tri:['Triceps',42,44,'Straightens the elbow: push-ups, dips, pressing.','Strained by dips, heavy pressing or a sudden push.'],
      dten:['Lower biceps tendon',72,88,'Joins the biceps to the forearm just past the elbow.','Can tear with a sudden heavy lift; a pop and bruising need a doctor.'],
      delt:['Deltoid',58,10,'Lifts the arm.','']
    }, sp:{
      biceps:{m:['bic'],t:['Heavy curls, pull-ups or lifting something heavy with bent arms.','Small tears in the biceps fibres make it sore, tight and painful to bend the elbow against weight.','Rest from curls and pulls for 1 to 2 weeks, then light exercise: heals in 2 to 4 weeks.']},
      bicepslow:{m:['dten','bic'],t:['A sudden heavy lift or catching a falling weight with the elbow bent.','The tendon joining the biceps to the forearm is strained, or in rare cases torn.','Strain: rest and slow return in 4 to 6 weeks. A pop with bruising: see a doctor within days.']},
      triceps:{m:['tri'],t:['Dips, close-grip press, push-ups or a sudden push.','The triceps fibres or its tendon near the elbow get strained.','Rest from pressing, then light extensions: 2 to 4 weeks.']}
    }},
    elbow:{img:'elbow', cap:'Right elbow, seen from the outer side', mu:{
      lepi:['Outer elbow bone (lateral epicondyle)',16,54,'The bony bump where the forearm extensor tendons attach.','The site of tennis elbow.'],
      exten:['Forearm extensor tendons',36,50,'Join the wrist and finger lifting muscles to the elbow.','Overused by gripping, typing, the mouse and lifting with palm down.'],
      exm:['Forearm extensor muscles',66,54,'Lift the wrist and fingers.','Tire from repeated gripping.'],
      olec:['Elbow point (olecranon)',12,72,'The tip of the elbow, with a small fluid cushion over it.','The cushion swells if you lean on the elbow a lot.']
    }, sp:{
      outer:{m:['lepi','exten'],t:['Repeated gripping, lifting with palm down, mouse work, racket sports.','The extensor tendon at the outer elbow gets tiny tears and wears faster than it repairs (tennis elbow).','Less gripping, a strap and slow wrist strengthening help over 6 to 12 weeks.']},
      inner:{m:['exm'],t:['Gripping, lifting with palm up, golf, pull-ups.','The flexor tendon on the inner elbow gets overloaded (golfer\u2019s elbow).','Rest from gripping, then wrist-curl exercises: 6 to 12 weeks.']},
      point:{m:['olec'],t:['Leaning on the elbow on a desk or a fall on it.','The small fluid cushion over the elbow point fills and swells (bursitis).','Stop leaning on it, use a soft pad; it settles in 2 to 6 weeks. Red and hot needs a doctor.']}
    }},
    forearm:{img:'forearm', cap:'Right forearm, palm side', mu:{
      flex:['Forearm flexor muscles',50,30,'Bend the wrist and grip with the fingers.','Overworked by gripping, typing and phone use.'],
      mepi:['Inner elbow (medial epicondyle)',52,4,'Where the flexor muscles start.','Golfer\u2019s elbow begins here.'],
      wten:['Wrist tendons',50,84,'Long tendons running from the forearm into the hand.','Rub and get irritated with repeated wrist work.']
    }, sp:{
      flex:{m:['flex','mepi'],t:['Long gripping, heavy carrying, typing or rock climbing.','The grip muscles stay tight and tired, with sore knots.','Breaks, light stretching and massage ease them in days; build grip strength slowly.']},
      ext:{m:['wten'],t:['Typing, mouse work, or lifting with the palm down.','The wrist-lifting muscles on the back of the forearm get overloaded.','Rest from the activity, stretches and slow strengthening: 2 to 6 weeks.']}
    }},
    wrist:{img:'wrist', cap:'Right wrist and hand, palm side', mu:{
      ctun:['Carpal tunnel',52,22,'A tight tunnel at the wrist that carries tendons and the median nerve.','When it swells, the nerve is squeezed and the fingers tingle.'],
      nerve:['Median nerve',49,42,'Gives feeling to the thumb, index and middle fingers.','Squeezed in carpal tunnel syndrome.'],
      thumb:['Thumb muscles (thenar)',70,32,'Move the thumb for pinching and gripping.','Tire with phone use and pinching.'],
      dq:['Thumb-side tendons',57,16,'Two tendons that lift the thumb, at the thumb side of the wrist.','Inflamed by lifting a baby, phone texting and wringing (De Quervain\u2019s).'],
      fj:['Finger joints',45,72,'Small hinge joints of the fingers.','Wear with age (arthritis), stiff in the morning.']
    }, sp:{
      tingle:{m:['ctun','nerve'],t:['Repeated wrist bending, typing, pregnancy, diabetes, thyroid problems.','Swelling inside the carpal tunnel squeezes the median nerve, so the fingers tingle or go numb, worse at night.','A night wrist splint and nerve gliding exercises help most people; a doctor if it is constant or weak.']},
      thumbside:{m:['dq'],t:['Lifting a baby, texting with the thumb, wringing clothes.','The two thumb tendons rub inside their tunnel and get inflamed.','A thumb splint and rest settle it in 2 to 6 weeks.']},
      thumbbase:{m:['thumb'],t:['Pinching, opening jars, years of use; common after 50.','The joint at the base of the thumb wears (arthritis).','A splint, warm water and gentle exercises ease pain; it is managed, not cured.']},
      fingers:{m:['fj'],t:['Age, family history, or heavy hand work.','The cartilage in the small finger joints wears, so they get stiff and swollen.','Warm water exercises every morning keep the fingers moving.']}
    }},
    abs:{img:'abs', cap:'Stomach muscles, seen from the front', mu:{
      rect:['Rectus abdominis (six-pack)',50,40,'Bends the trunk forward and protects the organs.','Strained by crunches, sit-ups, heavy lifting or a hard cough.'],
      rectl:['Lower rectus abdominis',50,72,'The lower part of the six-pack, below the belly button.','Overworked by leg raises and sit-ups.'],
      obl:['Obliques',17,46,'Side stomach muscles that twist and bend the trunk sideways.','Strained by twisting, throwing, cricket and sudden turns.'],
      obl2:['Obliques',83,46,'',''],
      ing:['Groin crease (inguinal area)',33,86,'Where the stomach wall meets the thigh; a weak spot in some people.','A bulge here that grows when you cough can be a hernia.']
    }, sp:{
      rectus:{m:['rect'],t:['Too many crunches or sit-ups, a heavy lift, or a bad cough.','Fibres of the six-pack muscle are strained, so sitting up, laughing and coughing hurt.','Rest from ab work for 1 to 2 weeks, then gentle core work: heals in 2 to 4 weeks.']},
      lower:{m:['rectl'],t:['Leg raises, heavy lifting, or straining.','The lower part of the stomach muscle is strained near the pelvis.','Rest from leg raises; gentle breathing and core work after a week: 2 to 4 weeks.']},
      oblique:{m:['obl','obl2'],t:['Twisting quickly, throwing, swinging a bat or racket.','The side stomach muscle is strained, so twisting and bending sideways hurt.','Avoid twisting for 1 to 2 weeks, then gentle side bends: 2 to 6 weeks.']},
      groin:{m:['ing'],t:['Heavy lifting, kicking, sudden sprints, or long-term straining.','The lower stomach wall or groin muscles are strained; sometimes a weak spot lets a small hernia push through.','A strain heals in 2 to 6 weeks. A bulge that grows when you cough needs a doctor to check.']}
    }},
    lowback:{img:'lowback', cap:'Lower back, seen from behind', mu:{
      erec:['Erector spinae',36,32,'Long muscles beside the spine that keep you upright.','Strained by lifting with a bent back, twisting and long sitting.'],
      erec2:['Erector spinae',60,32,'',''],
      ql:['Quadratus lumborum',22,48,'A deep muscle between the lowest rib and the pelvis that tilts the pelvis.','Goes into spasm on one side, often after bending and twisting.'],
      lsp:['Lumbar spine and discs',47,50,'Five big bones with cushioning discs between them.','A disc can bulge and press a nerve, sending pain down the leg.'],
      sij:['Sacroiliac joint',40,77,'Joins the base of the spine (sacrum) to the pelvis.','Gets irritated in pregnancy, after a fall or with uneven walking.'],
      sac:['Sacrum and tailbone',47,90,'The triangle bone at the base of the spine, ending in the tailbone.','The tailbone hurts after a fall or long sitting on hard seats.']
    }, sp:{
      mid:{m:['erec','erec2','lsp'],t:['Lifting with a rounded back, a sudden twist, or long sitting.','The muscles beside the spine go into spasm to protect it; sometimes a disc is irritated.','Keep moving gently: most back pain gets much better in 1 to 2 weeks and gone in 6.']},
      side:{m:['ql','erec'],t:['Bending and twisting together, like picking something up from the side.','The quadratus lumborum on one side locks into a tight spasm, making it hard to stand straight.','Heat, gentle side stretches and walking release it in a few days to 2 weeks.']},
      sij:{m:['sij'],t:['Pregnancy, a fall on the buttock, standing on one leg, or uneven walking.','The joint between the spine and pelvis gets irritated and the muscles around it tighten.','Gentle glute and core exercises and a pelvic belt help over 2 to 6 weeks.']},
      buttock:{m:['lsp'],t:['A disc bulge in the lower back, often after lifting or long sitting.','The disc presses on a nerve root, so pain, tingling or numbness runs down the buttock and leg (sciatica).','Walking, nerve gliding and time help most people in 6 to 12 weeks. Weakness or bladder problems: see a doctor today.']},
      tail:{m:['sac'],t:['A fall onto the bottom, or long sitting on hard seats.','The tailbone or its ligaments are bruised or strained.','A ring cushion, leaning forward when sitting and time: 4 to 8 weeks.']}
    }},
    hip:{img:'hip', cap:'Right hip, seen from the front and side', mu:{
      gmed:['Gluteus medius',12,40,'Holds the pelvis level when you stand on one leg.','Its tendon at the outer hip gets irritated with walking, stairs and lying on that side.'],
      troch:['Outer hip bone (greater trochanter)',34,62,'The bony point on the outer hip, with a fluid cushion over it.','The cushion and tendons here get sore when lying on that side.'],
      psoas:['Hip flexor (iliopsoas)',57,30,'Lifts the knee up and bends the hip.','Gets tight from long sitting; strained by kicking and sprinting.'],
      itb:['IT band',15,82,'A strong band down the outer thigh from the hip to the knee.','Tight and painful with running and long walks.'],
      joint:['Hip joint',58,70,'A deep ball-and-socket joint.','Wears with age (arthritis), giving groin pain and stiffness.']
    }, sp:{
      outer:{m:['troch','gmed'],t:['Lying on that side, long walks, stairs, or weak hip muscles.','The tendons of the gluteus medius and the fluid cushion over the outer hip bone get irritated.','Pillow between the knees at night, hip strengthening: 6 to 12 weeks.']},
      groin:{m:['joint','psoas'],t:['Age-related wear, or a strained hip flexor from kicking and sprinting.','The hip joint cartilage wears, or the hip flexor muscle is strained.','Gentle exercise, cycling and weight control help arthritis; a strain heals in 2 to 6 weeks.']},
      buttock:{m:['gmed'],t:['Long sitting, climbing, or a stiff lower back.','The buttock muscles at the back of the hip get tight and tired; sometimes the pain comes from the back.','Glute stretches, bridges and walking ease it in 1 to 3 weeks.']},
      thigh:{m:['itb'],t:['Running, long walks, or downhill walking.','The IT band rubs and gets tight along the outer thigh.','Strengthen the hip, foam roll gently, shorten walks: 2 to 6 weeks.']}
    }},
    glute:{img:'glute', cap:'Buttocks, seen from behind (right side shows the deep muscles)', mu:{
      gmax:['Gluteus maximus',30,52,'The biggest muscle in the body; straightens the hip for standing up, stairs and running.','Strained by sprints, heavy squats and deadlifts.'],
      gmed:['Gluteus medius',78,30,'Holds the pelvis level when walking.','Tired or weak, it causes upper buttock and outer hip pain.'],
      piri:['Piriformis',76,48,'A small deep muscle that turns the leg outward.','When tight it can squeeze the sciatic nerve next to it.'],
      sci:['Sciatic nerve',74,66,'The body\u2019s largest nerve, running down the back of the leg.','Squeezed by a disc or a tight piriformis, giving shooting pain and tingling.']
    }, sp:{
      max:{m:['gmax'],t:['Heavy squats, deadlifts, sprints, or a fall on the buttock.','Fibres of the big buttock muscle are strained or bruised.','Rest from heavy leg work, then bridges and walking: 1 to 4 weeks.']},
      med:{m:['gmed'],t:['Long walks, running, standing on one leg, or weak hips.','The gluteus medius gets overworked and forms tight, sore knots.','Side-lying leg lifts and clams strengthen it in 2 to 6 weeks.']},
      piri:{m:['piri','sci'],t:['Long sitting (wallet in the back pocket), running, or a tight hip.','The piriformis tightens and can press on the sciatic nerve, giving a deep ache and tingling down the leg.','Piriformis stretches, ball massage and fewer long sits help in 2 to 6 weeks.']}
    }},
    thigh:{img:'thigh', cap:'Right thigh', mu:{
      rf:['Rectus femoris (quadriceps)',46,30,'The middle quad muscle; straightens the knee and lifts the thigh.','Strained by sprinting, kicking and jumping.'],
      vl:['Vastus lateralis',36,52,'The big outer quad muscle.','Tight from running and cycling; can pull the kneecap outward.'],
      vm:['Vastus medialis (teardrop)',55,74,'The teardrop above the inner knee; keeps the kneecap on track.','Gets weak after knee pain, which makes the knee worse.'],
      add:['Adductors (inner thigh)',58,24,'Pull the legs together and steady the hip.','Strained by sudden side steps, kicking and splits (groin strain).'],
      itb:['IT band',30,40,'A tough band down the outer thigh.','Tight and sore with running and long walks.'],
      bf:['Biceps femoris (hamstring)',58,45,'The outer hamstring; bends the knee and straightens the hip.','The most often torn hamstring in sprinters and footballers.','thighb'],
      st:['Semitendinosus (hamstring)',42,45,'The inner hamstrings.','Strained by sprinting, high kicks and heavy deadlifts.','thighb'],
      am:['Adductor magnus',33,28,'A large inner-thigh muscle that also helps straighten the hip.','Strained with the hamstrings in deep squats.','thighb']
    }, sp:{
      quad:{m:['rf','vl','vm'],t:['Sprinting, kicking a ball, jumping, or a hard knock on the thigh.','A quad muscle is strained (fibres tear) or bruised, so bending the knee and climbing stairs hurt.','Cold for 2 to 3 days, then gentle stretching and strengthening: 2 to 6 weeks.']},
      add:{m:['add'],t:['A sudden side step, kicking, slipping into a split, or cricket fielding.','The inner thigh muscles are strained near the groin.','Rest from side movements, then gentle squeezes and stretches: 2 to 6 weeks.']},
      ham:{m:['bf','st','am'],t:['Sprinting, high kicks, or heavy deadlifts without a warm-up.','Fibres of a hamstring muscle tear, often with a sudden sharp pull at the back of the thigh.','Walk gently, then slow bridges and hamstring work: 2 to 8 weeks. Large bruising needs a doctor.']}
    }},
    knee:{img:'knee', cap:'Right knee', mu:{
      pat:['Kneecap (patella)',47,45,'Slides in a groove on the thigh bone and gives the thigh muscle more power.','Rubs and gets sore when the thigh is weak or tight.'],
      qten:['Quadriceps tendon',47,14,'Joins the thigh muscle to the top of the kneecap.','Strained by squatting and jumping.'],
      pten:['Patellar tendon',47,76,'Joins the kneecap to the shin bone.','Overloaded by jumping and running ("jumper\u2019s knee").'],
      mcl:['Inner knee ligament (MCL)',64,58,'Holds the inner side of the knee steady.','Sprained by a knock to the outside of the knee or a twist.'],
      lat:['Outer knee and IT band',28,58,'The outer ligament and the end of the IT band.','Sore with running and downhill walking.'],
      pop:['Back of the knee (popliteal hollow)',49,50,'A hollow with nerves, blood vessels and a fluid sac.','A fluid swelling here is a Baker\u2019s cyst.','kneeb'],
      hten:['Hamstring tendons',33,38,'The hamstrings cross the back of the knee on both sides.','Strained with hamstring tears.','kneeb'],
      gas:['Calf muscle (top)',65,84,'The calf starts just below the back of the knee.','Cramps and strains here are felt behind the knee.','kneeb']
    }, sp:{
      cap:{m:['pat','qten','pten'],t:['Stairs, squatting, kneeling, long sitting, or weak thigh muscles.','The kneecap presses harder on the thigh bone, and the cartilage behind it gets sore or worn.','Strengthen the thigh every day and keep walking: better in 6 to 12 weeks.']},
      below:{m:['pten'],t:['Jumping, running, kneeling, or a sudden rise in training.','The patellar tendon gets overloaded and irritated just under the kneecap.','Less jumping, slow squats and leg extensions help the tendon heal over 6 to 12 weeks.']},
      inner:{m:['mcl','pat'],t:['A twist, a knock from the side, or wear with age.','The inner ligament is sprained, or the inner joint cartilage wears (the most common place for arthritis).','A sprain heals in 2 to 6 weeks; arthritis improves with daily exercise and weight control.']},
      outer:{m:['lat'],t:['Running, cycling, long walks, downhill.','The IT band rubs over the outer knee and gets irritated.','Hip strengthening and shorter walks: 2 to 6 weeks.']},
      above:{m:['qten'],t:['Deep squats, stairs, getting up from low seats.','The quadriceps tendon above the kneecap is strained.','Avoid deep bending for a while, then slow thigh exercises: 2 to 6 weeks.']},
      back:{m:['pop','hten','gas'],t:['Arthritis in the knee, a hamstring strain, or a calf cramp.','Fluid can collect in a sac at the back of the knee (Baker\u2019s cyst), or a tendon is strained.','Gentle bending and calf stretches; a swollen, hot calf needs a doctor the same day.']},
      whole:{m:['pat','mcl','lat'],t:['Age, old injuries, extra body weight, little exercise.','The cartilage covering the joint thins (osteoarthritis), so the knee is stiff and aches.','Daily exercise is the main treatment; weight loss and heat help a lot.']}
    }},
    leg:{img:'calf', cap:'Right lower leg', mu:{
      gas:['Gastrocnemius (calf)',41,24,'The big two-headed calf muscle; pushes you up on your toes.','Tears or cramps with sprints, jumps and sudden pushes ("tennis leg").'],
      gas2:['Gastrocnemius (calf)',59,24,'',''],
      sol:['Soleus',40,47,'A flat muscle under the calf that works all day when you stand and walk.','Gets tight and sore with long walks, running and stairs.'],
      ach:['Achilles tendon',50,74,'Joins the calf to the heel bone.','Thickens and hurts when the calf is overloaded.'],
      tib:['Tibialis anterior',42,30,'Lifts the foot and toes; runs along the outer shin.','Sore with fast walking, running and downhill walks.','shin'],
      tibb:['Inner edge of the shin bone',54,58,'Where the deep calf muscles attach to the shin bone.','Shin splints: sore along the inner edge after running more than usual.','shin']
    }, sp:{
      shin:{m:['tib'],t:['Fast walking, running on hard ground, or a sudden increase in distance.','The muscle along the outer shin gets overworked and its covering becomes sore.','Less running, ice after activity and calf strength: 2 to 4 weeks.']},
      shinin:{m:['tibb'],t:['Running more, harder or on hard ground; worn-out shoes; flat feet.','The deep calf muscles pull on the inner edge of the shin bone and the bone lining gets sore (shin splints).','Rest from running, cushioned shoes and slow return: 2 to 6 weeks. Pain at one tiny spot can be a stress fracture.']},
      calf:{m:['gas','gas2','sol'],t:['A sudden push-off, sprint, jump, or a long day on your feet; also night cramps.','Calf fibres tear, or the muscle cramps and stays tight.','Gentle walking, calf raises and stretches: 1 to 6 weeks. A swollen, hot, red calf needs a doctor the same day.']}
    }},
    foot:{img:'sole', cap:'Right foot', mu:{
      pf:['Plantar fascia',47,58,'A strong band under the foot from the heel to the toes that holds up the arch.','Gets inflamed where it joins the heel: sharp heel pain with the first steps in the morning.'],
      heel:['Heel bone',47,88,'Takes your weight with every step.','The fascia pulls on it; a heel spur can form.'],
      ball:['Ball of the foot',50,28,'The pad under the toe joints that takes weight when you push off.','Sore with high heels, thin soles and long standing.'],
      btj:['Big toe joint',60,15,'The joint at the base of the big toe.','Can stiffen with wear, or flare with gout or a bunion.'],
      atfl:['Outer ankle ligaments',35,52,'Hold the outer ankle steady.','Torn in a sprained ankle when the foot rolls inward.','ankle'],
      pero:['Peroneal tendons',19,47,'Run behind the outer ankle bone and steady the foot.','Irritated after sprains and on uneven ground.','ankle'],
      ach:['Achilles tendon',4,62,'Joins the calf to the heel.','Hurts with running, hills and tight calves.','ankle']
    }, sp:{
      heel:{m:['heel','pf'],t:['Long standing, walking barefoot on hard floors, weight gain, tight calves, flat shoes.','The plantar fascia is overloaded and gets irritated where it joins the heel bone.','Calf and foot stretches, cushioned shoes, rolling a bottle under the foot: 6 to 12 weeks.']},
      arch:{m:['pf'],t:['Flat or high arches, worn shoes, long walks.','The plantar fascia and arch muscles get strained along the middle of the foot.','Supportive shoes, arch insoles and toe exercises help in 2 to 6 weeks.']},
      ball:{m:['ball'],t:['High heels, thin soles, long standing, or a sudden rise in walking.','Pressure irritates the joints or a nerve between the toes under the ball of the foot.','Cushioned, wide shoes and a pad under the foot ease it in weeks.']},
      achilles:{m:['ach'],t:['Running, hills, tight calves, or a sudden jump in training.','The Achilles tendon is overloaded and thickens; it hurts in the morning and after activity.','Slow calf raises done daily rebuild the tendon over 6 to 12 weeks. A sudden snap needs a doctor.']},
      ankle:{m:['atfl','pero'],t:['Rolling the foot inward on a step, pothole or in sport.','The outer ankle ligaments are stretched or torn and the ankle swells.','Ice, a support, walking as soon as you can and balance exercises: 2 to 6 weeks.']},
      toe:{m:['btj'],t:['Wear with age, tight shoes, a bunion, or a gout flare (sudden, red, very painful).','The cartilage of the big toe joint wears, or crystals inflame it (gout).','Wide shoes and gentle movement help; a sudden red hot toe needs a doctor.']}
    }},
  };
  /* which muscles and which picture belong to the picked spot */
  function pfAnatOf(region,spot){
    var A = PFAN[region]; if(!A) return null;
    var sp = (A.sp||{})[spot] || null, ids = sp ? sp.m.slice() : Object.keys(A.mu).filter(function(k){ return A.mu[k][3]; });
    ids = ids.filter(function(k){ return A.mu[k]; }); if(!ids.length) return null;
    var img = A.mu[ids[0]][5] || A.img;
    var on = ids.filter(function(k){ return (A.mu[k][5]||A.img)===img; });
    var all = ids.filter(function(k){ return A.mu[k][3]; });
    return {A:A, sp:sp, img:img, on:on, list:all};
  }
  function pfAnatImg(img){ return 'assets/pain/anat/'+img+'.webp?v=1'; }
  /* the picture with pulsing red rings on the muscles (numbered) */
  function pfAnatPic(d,cls){
    return '<div class="pfan-pic '+(cls||'')+'"><img src="'+pfAnatImg(d.img)+'" alt="'+esc(d.A.cap)+'" loading="lazy">'
      +d.on.map(function(k,i){ var m = d.A.mu[k]; return '<i class="pfan-pin" style="left:'+m[1]+'%;top:'+m[2]+'%;animation-delay:'+(i*0.35)+'s"><b>'+(d.list.indexOf(k)+1||'')+'</b></i>'; }).join('')
      +'<span class="pfan-scan" aria-hidden="true"></span></div>';
  }
  /* small card beside the later questions: the muscles under the spot, tap to see more */
  function pfAnatMini(){
    var d = pfAnatOf(PF.region,PF.spot); if(!d) return '';
    var names = d.list.map(function(k){ return d.A.mu[k][0]; }).filter(function(n,i,a){ return a.indexOf(n)===i; });
    return '<button type="button" class="pfan-mini" data-pfanat="1">'+pfAnatPic(d,'sm')
      +'<span class="pfan-mt"><small>Inside your body</small><b>'+esc(names.slice(0,2).join(' · '))+'</b><em>'+(names.length>2?'+'+(names.length-2)+' more · ':'')+'See why it hurts ›</em></span></button>';
  }
  /* full section in the guide, and the pop-up from the small card */
  function pfAnatFull(){
    var d = pfAnatOf(PF.region,PF.spot); if(!d) return '';
    var seen = {}, rows = d.list.filter(function(k){ var n = d.A.mu[k][0]; if(seen[n]) return false; seen[n] = 1; return true; });
    var h = '<section class="pf-sec pfan"><h3><span class="pf-si">🔬</span> Inside your body</h3><p class="pfan-cap">'+esc(d.A.cap)+'. The glowing rings show where your pain comes from.</p>'+pfAnatPic(d,'lg');
    h += '<ol class="pfan-list">'+rows.map(function(k){ var m = d.A.mu[k]; return '<li><span class="pfan-n">'+(d.list.indexOf(k)+1)+'</span><div><b>'+esc(m[0])+'</b><p>'+esc(m[3])+'</p>'+(m[4]?'<p class="pfan-hurt">⚠️ '+esc(m[4])+'</p>':'')+'</div></li>'; }).join('')+'</ol>';
    if(d.sp && d.sp.t) h += '<h4 class="pfan-h4">How this pain happens</h4><ol class="pfan-story">'+[['⚡','What sets it off'],['🔬','What happens inside'],['🌱','How it heals']].map(function(x,i){ return '<li style="animation-delay:'+(0.15+i*0.25)+'s"><span class="pfan-si">'+x[0]+'</span><div><small>'+x[1]+'</small><p>'+esc(d.sp.t[i])+'</p></div></li>'; }).join('')+'</ol>';
    return h+'</section>';
  }
  function pfAnatOpen(){
    var html = pfAnatFull(); if(!html) return;
    var v = document.createElement('div'); v.className = 'pfexv pfanv'; v.setAttribute('role','dialog'); v.setAttribute('aria-label','Inside your body');
    v.innerHTML = '<div class="pfexc"><button type="button" class="pf-x pfexx" data-pfexx="1" aria-label="Close">×</button>'+html+'<p class="pf-small">General information, not a diagnosis. See a doctor or physiotherapist for severe, sudden or lasting pain.</p></div>';
    $('pfov').appendChild(v); requestAnimationFrame(function(){ v.classList.add('open'); });
  }
  document.addEventListener('click',function(e){ var b = e.target.closest && e.target.closest('[data-pfanat]'); if(b){ e.preventDefault(); pfAnatOpen(); } });
