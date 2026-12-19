  /* ==== Preview helper for screenshots (test copy only) ====
     Works only on the test copy (*.pages.dev) and on this computer (localhost), never on kdnfitness.com or in the apps.
     ?pv=ind   a person on the Individual plan (home page)
     ?pv=pro   a person on the Professional plan; add &pvpf=1 to open the pain finder, &pvpf=guide:knee.cap.r to open a guide (&pvtab=ex|day|doc), &pvg=f for the woman
     ?pv=gym   a member who joined a gym with a gym code (My gym page)
     ?pv=tr    a client who joined a trainer with a trainer code (My trainer page)
     ?pv=own   a gym owner on the Gym plan (opens Gym Manager)
     ?pv=clear wipe this browser's KDN data
     ?pvj=gym / ?pvj=tr  the join page with a sample gym or trainer found and the name and mobile filled in
     The sample data is made up and nothing is sent anywhere. ==== */
  var PVJ = '';
  var PV = (function(){
    var h = location.hostname;
    if(!/\.pages\.dev$|^localhost$|^127\.0\.0\.1$/.test(h) || window.Capacitor || window.KDN_APP) return '';
    var PROF = JSON.stringify({name:'Aarav',weight:78,height:175,age:28,gender:'male',diet:'veg',goal:'lose',amt:8,tmode:'safe',budget:'mid',loc:'gym',level:'beginner',days:4,weeks:16,motion:'later'});
    var pv = '', pvj = ''; try{ var q = new URLSearchParams(location.search); pv = q.get('pv') || ''; pvj = q.get('pvj') || ''; }catch(e){}
    if(/^(gym|tr)$/.test(pvj)){ try{ localStorage.removeItem('kdn.gp.v1'); localStorage.setItem('kdn.start.v1','1'); localStorage.setItem('kdn.theme','light'); localStorage.setItem('kdn.profile.v1',PROF); localStorage.removeItem('kdn.lic.v1'); }catch(e){} PVJ = pvj; }
    if(!/^(ind|pro|gym|tr|own|clear|gymp|trp)$/.test(pv)) return '';
    try{
      if(pv==='clear'){ localStorage.clear(); return ''; }
      var now = Date.now(), day = 86400000;
      localStorage.setItem('kdn.theme','light'); localStorage.setItem('kdn.start.v1','1');
      localStorage.setItem('kdn.profile.v1',PROF);
      if(pv==='own'){ localStorage.removeItem('kdn.gp.v1'); localStorage.setItem('kdn.lic.v1',JSON.stringify({plan:'gym',start:now-2*day,end:now+28*day})); setTimeout(function(){ try{ show('s-gym'); }catch(e){} },1500); }
      else if(pv==='ind' || pv==='pro'){ localStorage.removeItem('kdn.gp.v1'); localStorage.setItem('kdn.lic.v1',JSON.stringify({plan:pv,start:now-2*day,end:now+28*day})); }
      else {
        localStorage.removeItem('kdn.lic.v1');
        if(pv==='gymp' || pv==='trp'){ var tp = pv==='trp'; localStorage.setItem('kdn.gp.v1',JSON.stringify({code: tp ? 'ROHIT21' : 'CURL205', tok:'previewtoken00m', pv:1, pending:true, kind: tp ? 'tr' : 'gym', gym: tp ? 'Rohit Verma' : 'Curl Fitness', me:'Aarav Sharma', city: tp ? 'Personal trainer · Gurugram' : 'Sector 14, Gurugram', info: tp ? {phone:'98110 54321', email:'rohit.trainer@gmail.com', address:'Sector 56, Gurugram'} : {address:'SCO 21, Sector 14, Gurugram, Haryana', phone:'98100 12345', phone2:'0124 400 1234', email:'hello@curlfitness.in'}, req:now-600000})); return pv; }
        var tr = pv==='tr';
        var data = {
          me: tr ? {name:'Aarav Sharma', plan:'Fat loss, 3 months', next:now+9*day} : {name:'Aarav Sharma', no:'112', trainer:'Rohit Verma', tmob:'9800000000', batch:'Morning 7 to 8', plan:'Gym + PT, 3 months', next:now+9*day},
          info: tr ? {tag:'Personal trainer · Home and park sessions', hours:'Mon to Sat, 6 to 10 am'} : {tag:'Strength · Cardio · CrossFit', hours:'5 am to 11 pm', address:'Sector 14, Gurugram'},
          days: 'Mon, Wed, Fri',
          note: tr ? 'Warm up for 5 minutes first. Send me your weight every Sunday.' : 'Start light this week. Ask the floor trainer before heavy sets.',
          ex: [{id:'squat',s:3,r:12},{id:'pushup',s:3,r:10},{id:'row',s:3,r:12},{id:'plank',s:3,t:40},{id:'walk',m:20}],
          diet: {b:['besanoatschilla'], l:['chanapalakrice'], s:['curdmuesli'], d:['chanaspinachsoup']},
          msgs: tr
            ? [{t:now-3*3600000,k:'track',x:'Good work on Monday. Try 10 more squats today.'},{t:now-day,k:'fee',x:'Your fee for January is due on the 26th.'},{t:now-2*day,k:'plan',x:'Your plan: 3 sessions a week, diet check every Sunday.'}]
            : [{t:now-5*3600000,k:'fee',x:'Your fee is due on the 26th. Pay at the desk or on UPI.'},{t:now-day,k:'track',x:'Great attendance this week. Keep it up!'}],
          music: tr ? 'Rohit\'s workout mix' : ''
        };
        localStorage.setItem('kdn.gp.v1',JSON.stringify({code: tr ? 'ROHIT21' : 'CURL205', tok:'preview', pv:1, kind: tr ? 'tr' : 'gym', gym: tr ? 'Rohit Verma' : 'Curl Fitness', name:'Aarav Sharma', data:data, at:now-3600000, fetched:now, seen:now}));
      }
    }catch(e){}
    return pv;
  })();
  if(PV){ try{ var pfq = new URLSearchParams(location.search); if(pfq.get('pvg')==='f'){ var pp = JSON.parse(localStorage.getItem('kdn.profile.v1')||'{}'); pp.gender='female'; pp.name='Anaya'; localStorage.setItem('kdn.profile.v1',JSON.stringify(pp)); } if(pfq.get('pvpf')) setTimeout(function(){ try{ var v = pfq.get('pvpf'), m = /^guide:(\w+)\.(\w+)\.?([rl]?)$/.exec(v);
      if(m){ pfOpen(''); PF.region = m[1]; PF.spot = m[2]; PF.side = m[3]||''; var at = PFVIEW[m[1]].at[m[2]]; PF.view = at ? at[0] : 0; PF.type = pfq.get('pvt')||'sharp'; PF.when = ['move']; PF.since = 'new'; PF.sev = 'mod'; PF.none = true; PF.step = 7; PF.tab = pfq.get('pvtab')||'plan'; pfRender(); }
      else pfOpen(v==='1'?'':v); }catch(e){} },1800); }catch(e){} }
  /* test copy only: &pvgain=1 makes the sample plan 78 to 83 kg, &pvkg=96&pvlose=20 a weight-loss plan, &pvbj=1 opens the 3D body journey, &pvtab=plan opens Track */
  if(PV){ try{ var bq = new URLSearchParams(location.search);
    if(bq.get('pvgain')){ var bp = JSON.parse(localStorage.getItem('kdn.profile.v1')||'{}'); bp.goal = 'gain'; bp.amt = 5; bp.weeks = 19; localStorage.setItem('kdn.profile.v1',JSON.stringify(bp)); }
    if(bq.get('pvkg')){ var bk = JSON.parse(localStorage.getItem('kdn.profile.v1')||'{}'); bk.weight = +bq.get('pvkg'); bk.goal = 'lose'; bk.amt = +(bq.get('pvlose')||10); localStorage.setItem('kdn.profile.v1',JSON.stringify(bk)); }
    if(bq.get('pvbj')) setTimeout(function(){ try{ bjOpen(); }catch(e){} },2200);
  }catch(e){} }
  /* test copy only: ?pvw=360 narrows the Gym Manager home to a phone width, ?pvs=song-id picks the song shown */
  if(PV){ try{ var pq = new URLSearchParams(location.search), pw = +pq.get('pvw') || 0, ps = pq.get('pvs') || '';
    if(pw>=300 && pw<=600){ var st = document.createElement('style'); st.textContent = 'body.gymmode #gymroot{max-width:'+pw+'px!important;margin:0 auto!important;outline:1px dashed #d33}'; document.head.appendChild(st); }
    if(ps) setTimeout(function(){ try{ for(var i=0;i<KMT.length;i++) if(KMT[i].id===ps){ KM.pl='all'; KM.i=i; kmSync(); break; } }catch(e){} },1800);
  }catch(e){} }
