  /* ==== Gym Manager notifications (Profile > Notifications) ====
     Join requests, enquiries, fees due, birthdays and backups in one list, newest on top.
     The red number on Profile counts the ones not opened yet. ==== */
  var NTYPES = [['all','All'],['join','Join requests'],['enq','Enquiries'],['fee','Fees'],['bday','Birthdays'],['oth','Other']];
  function gNotifs(){
    if(!G || !G.gym) return [];
    var out = [], today = gK(gToday()), ms = function(s){ var d = gD(s); return d ? d.getTime() : 0; };
    (typeof JST!=='undefined' && JST.items || []).forEach(function(r){
      var tr = r.kind==='trainer', txt = typeof jNoteTxt==='function' ? jNoteTxt(r.note) : (r.note||''), goal = (txt.match(/Goal: ([^·]+)/)||[0,''])[1].trim();
      out.push({k:'join', key:'join:'+r.id, at:new Date(r.created_at).getTime()||0, t:esc(r.name)+(tr?' wants to join as a trainer':' wants to join'), s:(goal?esc(goal)+' · ':'')+esc(r.mobile||''), go:'data-g="tab" data-t="join"', ic:'M4 7h16v10H4zM8 11h2M12 11h4'});
    });
    (G.leads||[]).forEach(function(l){
      if(l.status!=='open') return;
      var fresh = gOk(l.created) && gDiff(gToday(),gD(l.created))<=7, due = gOk(l.follow) ? gDue(l.follow) : null;
      if(!fresh && !(due && due.dd<=0)) return;
      out.push({k:'enq', key:'enq:'+l.id+':'+(l.follow||''), at:Math.max(ms(l.created), due && due.dd<=0 ? ms(l.follow) : 0), t:'Enquiry from '+esc(l.name), s:(due && due.dd<=0 ? 'Follow up '+due.txt.toLowerCase() : 'New enquiry')+(l.note?' · '+esc(l.note):''), go:'data-g="x-open" data-p="lead-form" data-id="'+l.id+'"', ic:'M4 6h16v10H8l-4 4zM8 10h8'});
    });
    G.members.forEach(function(m){
      if(!(gPayable('members',m) && gOk(m.next))) return; var d = gDue(m.next); if(d.dd>0) return;
      out.push({k:'fee', key:'fee:'+m.id+':'+m.next, at:ms(m.next), t:esc(m.name)+'’s fee is due', s:(m.fee?gMoney(m.fee)+' · ':'')+esc(d.txt), go:'data-g="open" data-k="members" data-id="'+m.id+'"', ic:'M4 6h16v12H4zM4 10h16M8 15h3'});
    });
    G.members.forEach(function(m){
      if(!(gOk(m.dob) && m.dob.slice(5)===today.slice(5))) return;
      out.push({k:'bday', key:'bday:'+m.id+':'+today.slice(0,4), at:ms(today), t:esc(m.name)+'’s birthday today', s:'Send a wish on WhatsApp', go:'data-g="open" data-k="members" data-id="'+m.id+'"', ic:'M5 21h14v-8H5zM12 13V8'});
    });
    if(G.members.length>=3 && (!G.lastBackup || gDiff(gToday(),gD(G.lastBackup))>=30)) out.push({k:'oth', key:'bk:'+today.slice(0,7), at:ms(today)-1, t:'Back up your data', s:G.lastBackup?'Last backup '+gDiff(gToday(),gD(G.lastBackup))+' days ago':'No backup saved yet', go:'data-g="tab" data-t="backup"', ic:'M12 4v11M7 11l5 5 5-5M5 20h14'});
    return out.sort(function(a,b){ return b.at-a.at; });
  }
  function gNotifNew(){ var s = (G && G.nseen) || {}; return gNotifs().filter(function(n){ return !s[n.key]; }).length; }
  function gNotifHtml(){
    if(typeof jLoad==='function' && G.gym.code) jLoad(false);
    var all = gNotifs(), seen = G.nseen || {}, f = gS.x.nf || 'all', cnt = {all:all.length};
    all.forEach(function(n){ cnt[n.k] = (cnt[n.k]||0)+1; });
    var h = gSub('Notifications','profile')+'<div class="gnf-chips" role="tablist">'+NTYPES.filter(function(t){ return t[0]==='all' || cnt[t[0]]; }).map(function(t){ var nw = all.filter(function(n){ return (t[0]==='all' || n.k===t[0]) && !seen[n.key]; }).length; return '<button type="button" role="tab" aria-selected="'+(f===t[0])+'" class="'+(f===t[0]?'on':'')+'" data-g="x-nf" data-f="'+t[0]+'">'+t[1]+' <b>'+(cnt[t[0]]||0)+'</b>'+(nw?'<em>'+nw+'</em>':'')+'</button>'; }).join('')+'</div>';
    var list = all.filter(function(n){ return f==='all' || n.k===f; });
    if(!list.length) h += '<div class="gempty"><b>No notifications</b><span>New join requests, enquiries and fees due show up here.</span></div>';
    else h += '<div class="gnf-list">'+list.map(function(n){ return '<button type="button" class="gnf '+n.k+(seen[n.key]?'':' new')+'" '+n.go+'><span class="gnf-i"><svg viewBox="0 0 24 24"><path d="'+n.ic+'"/></svg></span><span class="gnf-t"><b>'+n.t+'</b><small>'+n.s+'</small></span><span class="gnf-r">'+(seen[n.key]?'':'<i class="gnf-dot" aria-label="New"></i>')+'<small>'+gNotifWhen(n.at)+'</small></span></button>'; }).join('')+'</div>';
    /* opening the list marks everything as seen; the dots stay until you leave */
    var keep = {}; all.forEach(function(n){ keep[n.key] = 1; }); setTimeout(function(){ if(gS.tab==='notif'){ G.nseen = keep; gSave(); var em = document.querySelector('.gnav button[data-t="profile"] em.gnbd'); if(em) em.remove(); } },400);
    return h;
  }
  function gNotifWhen(t){ if(!t) return ''; var d = new Date(t), now = new Date(), day = 86400000, a = new Date(d.getFullYear(),d.getMonth(),d.getDate()).getTime(), b = new Date(now.getFullYear(),now.getMonth(),now.getDate()).getTime(), x = Math.round((b-a)/day);
    var dateOnly = d.getHours()===12 && !d.getMinutes() && !d.getSeconds();
    if(x===0) return dateOnly ? 'Today' : d.toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit'}); if(x===1) return 'Yesterday'; return d.toLocaleDateString('en-IN',{day:'numeric',month:'short'}); }
  function nAct(a,b){ if(a!=='x-nf') return false; gS.x.nf = b.getAttribute('data-f')||'all'; gKeep(gRender); return true; }
  /* test copy only (?pv=own&pvn=1): a few sample notifications and a member who joined from the app */
  function gNotifSample(){
    var now = Date.now(), day = 86400000, k = function(o){ return gK(new Date(now+o*day)); };
    G.gym.code = 'CURL205';
    var note = 'Goal: Lose 8 kg (78 to 70 kg) · 78 kg, 5 ft 9 in, 28 yrs, Male · Food: Vegetarian · Workout: Gym, Beginner, 4 days a week · Food budget: Medium · WhatsApp: 9800000000 · Joined from the KDN app with your gym code · #KDN{"gender":"male","age":28,"weight":78,"height":175,"diet":"veg","goal":"lose","amt":8,"loc":"gym","level":"beginner","days":4,"budget":"mid"}';
    JST.items = [{id:901, kind:'member', name:'Aarav Sharma', mobile:'9800000000', note:note, created_at:now-40*60000, tok:'previewtoken00m'},{id:902, kind:'member', name:'Neha Gupta', mobile:'9811122233', note:'Goal: Stay stable at 58 kg · 58 kg, 5 ft 4 in, 31 yrs, Female · Food: Mix (veg + non-veg) · #KDN{"gender":"female","age":31,"weight":58,"diet":"mix","goal":"maintain"}', created_at:now-3*3600000}];
    JST.at = now; G.joinN = 2;
    G.leads = [{id:'l1', name:'Karan Mehta', mobile:'9822233344', note:'Asked about the 3 month plan', follow:k(0), status:'open', created:k(-1)},{id:'l2', name:'Pooja Rana', mobile:'9833344455', note:'Wants morning batch', follow:k(2), status:'open', created:k(0)}];
    G.members = [{id:'mS', no:1, name:'Soman Kumar', mobile:'9844455566', address:'', join:k(-90), plan:'m3', fee:2500, next:k(-1), paid:[], intake:note.replace(/\s*·\s*#KDN\{.*\}$/,''), iprof:{gender:'male',age:28,weight:78,height:175,diet:'veg',goal:'lose',amt:8,loc:'gym',level:'beginner',days:4,budget:'mid'}}];
  }
