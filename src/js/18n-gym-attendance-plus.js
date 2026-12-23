  /* ==== Attendance, more ways in ====
     1. Mark by hand: "See all members" lists every active member with Present / Absent; Done saves it.
        A member marked absent who comes later in the day is simply checked in (present wins).
     2. Attendance machines: biometric fingerprint or face machines (eSSL, ZKTeco, Anviz and other ADMS / cloud-push models)
        send each punch to kdnfitness.com/iclock/cdata; the gym links a machine by its serial number here and the app pulls
        the punches while it is open. The member's ID on the machine must be their member number.
     3. A file from any machine (USB / pendrive export, Excel or CSV): member number + date + time on each line.
     4. Self check-in kiosk on a tablet.
     Each member's monthly present / absent count is shown on their profile and sent to their KDN app (if linked). ==== */
  function amAbs(){ if(!G.attAbs) G.attAbs = {}; return G.attAbs; }
  function amIn(id,day){ return (G.att[day]||[]).some(function(r){ return r[0]===id; }); }
  function amOut(id,day){ return (amAbs()[day]||[]).indexOf(id)>=0; }
  function amActive(){ return G.members.filter(function(m){ return !m.freeze && (!m.left); }).sort(function(a,b){ return (+a.no||0)-(+b.no||0); }); }
  /* this month: days present (any check-in) and days marked absent */
  function amMonth(id,mk){ mk = mk || gMk(); var p = 0, x = 0, last = '';
    Object.keys(G.att).forEach(function(d){ if(d.slice(0,7)===mk && G.att[d].some(function(r){ return r[0]===id; })){ p++; if(d>last) last = d; } });
    Object.keys(amAbs()).forEach(function(d){ if(d.slice(0,7)===mk && amAbs()[d].indexOf(id)>=0 && !amIn(id,d)) x++; });
    return {m:mk, p:p, x:x, last:last}; }
  function amIc(d){ return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>'; }

  /* top of the Attendance page */
  function amTopHtml(){
    var bio = G.bio||{devs:[]}, nd = (bio.devs||[]).length;
    var h = '<div class="amtop"><button type="button" class="gbtn gold wide" data-g="x-am-open">'+amIc('M4 6h16M4 12h16M4 18h10')+'See all members · Present / Absent</button></div>';
    h += '<div class="gcard dark ammach"><h4>Attendance machines</h4><p class="ghint">Use any of these. All of them fill the same attendance.</p><div class="amgrid">'
      + '<button type="button" class="amtile" data-g="x-am-bio">'+amIc('M12 11v3M8.5 8.5a5 5 0 0 1 7 0M6 6a8.5 8.5 0 0 1 12 0M9.5 15a3 3 0 0 0 5 0M12 20v.01')+'<b>Biometric / Face machine</b><small>'+(nd? nd+' linked'+(bio.seen?' · last punch '+esc(bio.seen):'') : 'eSSL, ZKTeco and others')+'</small></button>'
      + '<button type="button" class="amtile" data-g="tab" data-t="kiosk">'+amIc('M7 3h10v18H7zM11 18h2')+'<b>Self check-in kiosk</b><small>Members check in on a tablet</small></button>'
      + '<label class="amtile">'+amIc('M12 3v12M7 10l5 5 5-5M4 21h16')+'<b>File from a machine</b><small>Excel / CSV / pendrive file</small><input type="file" accept=".csv,.txt,.dat,.xls,.xlsx,text/plain,text/csv" data-amfile hidden></label>'
      + '</div></div>';
    if(gS.x && gS.x.ambio) h += amBioHtml();
    return h;
  }

  /* ---- 1. mark by hand ---- */
  function amMarkHtml(){
    var day = gK(gToday()), st = gS.x.am, L = amActive(), q = (st.q||'').toLowerCase();
    var shown = L.filter(function(m){ return !q || (m.name||'').toLowerCase().indexOf(q)>=0 || String(m.no)===q || (m.mobile||'').indexOf(q)>=0; });
    var np = 0, na = 0; L.forEach(function(m){ var v = st.v[m.id]; if(v==='p') np++; else if(v==='a') na++; });
    var h = gSub('Mark attendance')+'<div class="gcard dark amhead"><b>'+new Date().toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'short'})+'</b><span class="amcount"><em class="p">'+np+' present</em><em class="a">'+na+' absent</em><em>'+(L.length-np-na)+' not marked</em></span>'
      + '<label class="gsearch"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6"/><path d="M20 20l-4-4"/></svg><input id="am-q" type="search" placeholder="Search name, number or mobile" value="'+esc(st.q||'')+'" autocomplete="off"></label>'
      + '<div class="gtwo"><button type="button" class="gbtn ghost sm" data-g="x-am-all" data-v="p">All present</button><button type="button" class="gbtn ghost sm" data-g="x-am-all" data-v="a">Rest absent</button></div></div>';
    if(!L.length) h += '<p class="ghint">No members yet.</p>';
    h += '<div class="amlist">'+shown.map(function(m){ var v = st.v[m.id]||'', came = amIn(m.id,day);
      return '<div class="amrow '+(v==='p'?'isp':v==='a'?'isa':'')+'">'+gAvatar(m,'sm')+'<span class="gn"><b>'+esc(m.name)+'</b><small>No. '+esc(String(m.no||''))+(came?' · checked in':'')+'</small></span>'
        + '<span class="ambtns"><button type="button" class="amb p'+(v==='p'?' on':'')+'" data-g="x-am-set" data-id="'+m.id+'" data-v="p" aria-pressed="'+(v==='p')+'">Present</button><button type="button" class="amb a'+(v==='a'?' on':'')+'" data-g="x-am-set" data-id="'+m.id+'" data-v="a" aria-pressed="'+(v==='a')+'"'+(came?' disabled title="Already checked in today"':'')+'>Absent</button></span></div>'; }).join('')+'</div>';
    h += '<div class="amdone"><button type="button" class="gbtn gold wide" data-g="x-am-done">Done · save attendance</button><button type="button" class="gbtn ghost wide" data-g="x-am-x">Cancel</button></div>';
    return h;
  }
  function amOpen(){ var day = gK(gToday()), v = {}; amActive().forEach(function(m){ if(amIn(m.id,day)) v[m.id] = 'p'; else if(amOut(m.id,day)) v[m.id] = 'a'; }); gS.x.am = {v:v, q:''}; gRender(); window.scrollTo(0,0); }
  function amSave(){
    var day = gK(gToday()), st = gS.x.am, abs = amAbs(), now = gNow(), newIn = 0;
    if(!G.att[day]) G.att[day] = [];
    var A = (abs[day]||[]).slice();
    Object.keys(st.v).forEach(function(id){
      var v = st.v[id];
      if(v==='p'){ if(!amIn(id,day)){ G.att[day].push([id,now,'m']); newIn++; } A = A.filter(function(x){ return x!==id; }); }
      else if(v==='a'){ if(!amIn(id,day) && A.indexOf(id)<0) A.push(id); }
    });
    abs[day] = A; if(!A.length) delete abs[day];
    gS.x.am = null; gSave(); gRender(); window.scrollTo(0,0);
    toast('Attendance saved'+(newIn?' · '+newIn+' marked present':'')+'.');
    amSync(Object.keys(st.v));
  }
  /* send the monthly count to each linked member's KDN app */
  function amSync(ids){
    if(!G.gym || !G.gym.code || typeof jPost!=='function' || typeof jKey!=='function') return;
    (ids||[]).slice(0,200).forEach(function(id){ var m = gFind('members',id); if(!m || !m.ptok) return;
      jPost({a:'att-set',code:G.gym.code,key:jKey(),tok:m.ptok,name:m.name,att:amMonth(id)}).catch(function(){}); });
  }
  /* a member checks in (desk, kiosk, machine): present wins over an earlier "absent" */
  function amClearAbs(id,day){ var abs = amAbs(); if(abs[day]){ abs[day] = abs[day].filter(function(x){ return x!==id; }); if(!abs[day].length) delete abs[day]; } }

  /* ---- 2. biometric / face machines ---- */
  function amBioHtml(){
    var bio = G.bio||{devs:[]}, devs = bio.devs||[];
    var h = '<div class="gcard dark ambio"><div class="grh"><h4>Biometric / Face machine</h4><button type="button" class="glink" data-g="x-am-biox">Close</button></div>';
    if(!G.gym.code) return h+'<p class="ghint">First make your gym code (Gym code and join requests). The machine is linked to it.</p><button type="button" class="gbtn gold wide" data-g="tab" data-t="join">Get my gym code</button></div>';
    h += '<p class="ghint">Works with fingerprint and face machines that have <b>Cloud Server</b> or <b>ADMS</b> in their menu (most eSSL and ZKTeco models, and others).</p>';
    h += '<ol class="amsteps"><li>On the machine open <b>Menu → Comm. → Cloud Server Setting</b> (or ADMS).</li><li>Server address: <code>kdnfitness.com</code> · Port: <code>80</code> · turn <b>Domain name</b> on · Proxy off.</li><li>On each member’s machine profile, use their <b>member number</b> as the User ID.</li><li>Type the machine’s <b>serial number</b> below (sticker on the back, or Menu → System info → Device info).</li></ol>';
    h += devs.length ? '<div class="amdevs">'+devs.map(function(d){ return '<div class="amdev"><span class="gn"><b>'+esc(d.name||'Machine')+'</b><small>'+esc(d.sn)+' · '+(d.seen_at?'last seen '+new Date(d.seen_at*1000).toLocaleString('en-IN',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'}):'not connected yet')+'</small></span><button type="button" class="gbtn ghost sm" data-g="x-am-biodel" data-v="'+esc(d.sn)+'">Remove</button></div>'; }).join('')+'</div>' : '';
    h += '<label class="gl" for="am-sn">Machine serial number</label><input class="gin" id="am-sn" maxlength="40" autocapitalize="characters" spellcheck="false" placeholder="e.g. CQUJ203960123"><label class="gl" for="am-snn">Name (optional)</label><input class="gin" id="am-snn" maxlength="40" placeholder="e.g. Front door"><p class="gerr" id="am-err" role="alert" hidden></p><button type="button" class="gbtn gold wide" data-g="x-am-bioadd">Link this machine</button>';
    h += '<p class="ghint">Punches come in while Gym Manager is open on any of your devices. The machine keeps them until then.</p></div>';
    return h;
  }
  function amBioPull(force){
    if(!G.gym || !G.gym.code || typeof jPost!=='function' || typeof jKey!=='function') return;
    var bio = G.bio = G.bio || {devs:[], since:0};
    if(!force && !(bio.devs||[]).length) return;
    if(!force && amBioPull.at && Date.now()-amBioPull.at < 60000) return;
    amBioPull.at = Date.now();
    jPost({a:'bio-pull',code:G.gym.code,key:jKey(),since:bio.since||0}).then(function(r){
      if(!r || !r.ok) return;
      bio.devs = r.devices||[]; var added = 0, ids = {};
      (r.punches||[]).forEach(function(p){
        bio.since = Math.max(bio.since||0, +p.id);
        var m = G.members.filter(function(x){ return String(x.no)===String(p.pin); })[0]; if(!m) return;
        var day = p.ts.slice(0,10), tm = p.ts.slice(11,16);
        if(!G.att[day]) G.att[day] = [];
        if(!G.att[day].some(function(x){ return x[0]===m.id; })){ G.att[day].push([m.id,tm,'b']); added++; ids[m.id] = 1; }
        amClearAbs(m.id,day);
        bio.seen = p.ts.slice(5,16).replace('-','/');
      });
      gSave();
      if(added){ if(gS.tab==='att' || gS.tab==='home') gKeep(gRender); toast(added+' check-in'+(added===1?'':'s')+' from the attendance machine.'); amSync(Object.keys(ids)); }
      else if(force && gS.tab==='att') gKeep(gRender);
    }).catch(function(){});
  }
  setInterval(function(){ if(document.body.classList.contains('gymmode') && !document.hidden) amBioPull(false); }, 30000);

  /* ---- 3. a file from any machine: lines with member number, date and time ---- */
  function amFile(f){
    if(!f) return;
    if(/\.xlsx?$/i.test(f.name)){ toast('Save the Excel sheet as CSV (File → Save as → CSV) and choose that file.'); return; }
    var rd = new FileReader();
    rd.onload = function(){
      var lines = String(rd.result||'').split(/\r?\n/), added = 0, seen = 0, miss = {}, ids = {};
      lines.forEach(function(l){
        var dm = l.match(/(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})[ T,;\t]+(\d{1,2}):(\d{2})/) || l.match(/(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{4})[ T,;\t]+(\d{1,2}):(\d{2})/);
        if(!dm) return;
        var y, mo, d; if(dm[1].length===4){ y = dm[1]; mo = dm[2]; d = dm[3]; } else { d = dm[1]; mo = dm[2]; y = dm[3]; }
        var day = y+'-'+pad(+mo)+'-'+pad(+d), tm = pad(+dm[4])+':'+dm[5];
        var rest = l.replace(dm[0],' '), pm = rest.match(/(^|[\s,;\t"])0*(\d{1,8})(?=[\s,;\t"]|$)/); if(!pm) return;
        seen++;
        var no = pm[2], m = G.members.filter(function(x){ return String(x.no)===no; })[0];
        if(!m){ miss[no] = 1; return; }
        if(!G.att[day]) G.att[day] = [];
        if(!G.att[day].some(function(x){ return x[0]===m.id; })){ G.att[day].push([m.id,tm,'f']); added++; ids[m.id] = 1; }
        amClearAbs(m.id,day);
      });
      gSave(); gRender();
      var nm = Object.keys(miss).length;
      toast(seen ? added+' check-in'+(added===1?'':'s')+' added from the file'+(nm?' · '+nm+' ID'+(nm===1?'':'s')+' did not match a member number':'')+'.' : 'No dates and times found in this file.');
      amSync(Object.keys(ids));
    };
    rd.readAsText(f);
  }
  document.addEventListener('change',function(e){ var t = e.target; if(t && t.matches && t.matches('[data-amfile]')){ amFile(t.files && t.files[0]); t.value = ''; } });
  document.addEventListener('input',function(e){ var t = e.target; if(t && t.id==='am-q' && gS.x && gS.x.am){ gS.x.am.q = t.value; var pos = t.selectionStart; gRender(); var n = document.getElementById('am-q'); if(n){ n.focus(); try{ n.setSelectionRange(pos,pos); }catch(er){} } } });

  /* ---- actions ---- */
  function amAct(a,b){
    if(a.indexOf('x-am-')!==0) return false;
    var id = b && b.getAttribute('data-id'), v = b && b.getAttribute('data-v');
    if(a==='x-am-open'){ amOpen(); return true; }
    if(a==='x-am-x'){ gS.x.am = null; gRender(); return true; }
    if(a==='x-am-set'){ var st = gS.x.am; st.v[id] = st.v[id]===v ? '' : v; gRender(); return true; }
    if(a==='x-am-all'){ var st2 = gS.x.am, day = gK(gToday()); amActive().forEach(function(m){ if(v==='p') st2.v[m.id] = 'p'; else if(!st2.v[m.id] && !amIn(m.id,day)) st2.v[m.id] = 'a'; }); gRender(); return true; }
    if(a==='x-am-done'){ amSave(); return true; }
    if(a==='x-am-bio'){ gS.x.ambio = !gS.x.ambio; gRender(); if(gS.x.ambio) amBioPull(true); return true; }
    if(a==='x-am-biox'){ gS.x.ambio = false; gRender(); return true; }
    if(a==='x-am-bioadd'){
      var sn = (($('am-sn')||{}).value||'').trim(), nm = (($('am-snn')||{}).value||'').trim(), er = $('am-err');
      if(!/^[A-Za-z0-9_-]{4,40}$/.test(sn)){ if(er){ er.textContent = 'Type the serial number exactly as on the machine.'; er.hidden = false; } return true; }
      jPost({a:'bio-add',code:G.gym.code,key:jKey(),sn:sn,name:nm}).then(function(r){
        if(!r.ok){ if(er){ er.textContent = r.error||'Could not link the machine.'; er.hidden = false; } return; }
        toast('Machine linked. Punches will appear here.'); amBioPull(true);
      }).catch(function(){ if(er){ er.textContent = 'No internet. Try again.'; er.hidden = false; } });
      return true;
    }
    if(a==='x-am-biodel'){ if(!confirm('Remove this machine from your gym?')) return true;
      jPost({a:'bio-del',code:G.gym.code,key:jKey(),sn:v}).then(function(){ G.bio.devs = (G.bio.devs||[]).filter(function(d){ return d.sn!==v; }); gSave(); gRender(); toast('Machine removed.'); }).catch(function(){}); return true; }
    return true;
  }
