  /* ==== Gym code and join requests ====
     Each gym gets a short code made from its name (e.g. IRONHOUSE27). Members and trainers enter it at
     kdnfitness.com/join (or in the app) to send a join request. The owner sees the requests here and
     adds them as a member or trainer in one tap. The code is registered on the KDN server with a secret
     key that stays on this device. ==== */
  var JAPI = (window.Capacitor || !/^https?:$/.test(location.protocol) ? 'https://kdnfitness.com' : '') + '/api/public/gym';
  var JST = {items:null, busy:false, err:'', at:0};
  function jSuggest(){
    var w = String((G && G.gym && G.gym.name) || 'GYM').toUpperCase().replace(/[^A-Z0-9 ]/g,'').split(/\s+/).filter(Boolean);
    var base = w.join('').replace(/(FITNESS|GYM|CLUB|HEALTH|STUDIO|CENTRE|CENTER)$/,'') || w.join('') || 'GYM';
    return base.slice(0,10) + String(10 + Math.floor(Math.random()*90));
  }
  function jKey(){ if(!G.gym.ckey){ var a = new Uint8Array(18); crypto.getRandomValues(a); G.gym.ckey = Array.prototype.map.call(a,function(x){ return ('0'+x.toString(16)).slice(-2); }).join(''); gSave(); } return G.gym.ckey; }
  function jLink(){ return G.gym.site ? 'https://kdnfitness.com/'+G.gym.site+'?join=1' : 'https://kdnfitness.com/join?c='+encodeURIComponent(G.gym.code||''); }
  function jPost(body){ if(PV) return Promise.resolve({ok:false,preview:1}); /* test copy samples never reach the server */ return fetch(JAPI,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}).then(function(r){ return r.json(); }); }
  function jClaim(code,old){
    return jPost({a:'claim',code:code,old:old||'',key:jKey(),name:G.gym.name||'',city:String(G.gym.address||'').split(',').pop().trim().slice(0,60),info:jInfo()});
  }
  /* the gym card people see after joining with the code: address, phones, email */
  function jInfo(){ var g = G.gym||{}; return {address:String(g.address||'').replace(/\s*\n\s*/g,', ').trim(), phone:g.phone||'', phone2:g.phone2||'', email:g.email||''}; }
  function jInfoSync(){
    if(!G.gym.code || PV) return;
    var sig = JSON.stringify([G.gym.name, jInfo()]), k = 'kdn.jsig.'+G.gym.code;
    try{ if(localStorage.getItem(k)===sig || JST.sig===sig) return; }catch(e){}
    JST.sig = sig;
    jClaim(G.gym.code).then(function(r){ if(r && r.ok){ try{ localStorage.setItem(k,sig); }catch(e){} } else JST.sig = ''; }).catch(function(){ JST.sig = ''; });
  }
  function jLoad(force){
    if(!G.gym.code || JST.busy || G.pv) return;
    jInfoSync();
    if(!force && JST.items && Date.now()-JST.at < 60000) return;
    JST.busy = true;
    jPost({a:'list',code:G.gym.code,key:jKey()}).then(function(r){
      JST.busy = false; JST.at = Date.now();
      if(r.ok){ JST.items = r.items||[]; JST.err = ''; G.joinN = JST.items.length; gSave(); }
      else if(r.error==='not owner'){ JST.items = []; JST.err = 'This code is not linked to this device. Save your code again below.'; }
      else JST.err = r.error||'Could not load requests.';
      if(gS.tab==='join' || gS.tab==='home' || gS.tab==='notif' || gS.tab==='profile') gKeep(gRender);
    }).catch(function(){ JST.busy = false; JST.err = 'No internet. Requests will load when you are online.'; if(gS.tab==='join') gKeep(gRender); });
  }
  function jHomeBanner(){
    if(!G.gym.code){ return '<button type="button" class="gbanner2 jcode" data-g="tab" data-t="join"><b>Get your gym code</b><span>Members and trainers join your gym with one code</span><i>›</i></button>'; }
    jLoad(false);
    var n = G.joinN||0;
    return n ? '<button type="button" class="gbanner2 jcode" data-g="tab" data-t="join"><b>'+n+' join request'+(n===1?'':'s')+'</b><span>People who used your gym code '+esc(G.gym.code)+'</span><i>›</i></button>' : '';
  }
  function zJoinHtml(){
    var code = G.gym.code||'', h = '<div class="ghead2"><h3>Gym code</h3><p>One code for your gym. Members and trainers enter it at kdnfitness.com/join to send you a request, and you add them here in one tap.</p></div>';
    if(!code){
      var s = gS.x.jsug || (gS.x.jsug = jSuggest());
      h += '<div class="gcard dark jcard"><small class="jlbl">Your gym code</small><input class="gin jin" id="j-code" maxlength="14" value="'+esc(s)+'" autocomplete="off" autocapitalize="characters" spellcheck="false"><p class="ghint">Made from your gym name. 4 to 14 letters or numbers, you can change it.</p><button type="button" class="gbtn gold wide" data-g="x-jsave">Create my gym code</button>'+(JST.err?'<div class="gwarn">'+esc(JST.err)+'</div>':'')+'</div>';
      return h + jHowHtml();
    }
    jLoad(false);
    var msg = 'Join '+G.gym.name+': open '+jLink()+' , fill your name, address and WhatsApp number and tap Send join request. Our gym code is '+code+'.';
    h += '<div class="gcard dark jcard"><small class="jlbl">Your gym code</small><div class="jbig">'+esc(code)+'</div>';
    h += '<div class="jqr">'+(qrMake(jLink(),'M')?qrSvg(jLink(),{label:'QR code to join '+G.gym.name}):'')+'</div><p class="ghint cen">'+(G.gym.site?'Print this QR at the front desk. Scanning it opens your gym website with the join form: name, address, mobile and WhatsApp number.':'Print this QR at the front desk. Scanning it opens the join page with your code filled in. Make your gym website to get the join form on your own page.')+'</p>';
    h += '<div class="gtwo"><a class="gbtn gold" href="'+gWa('',msg)+'" target="_blank" rel="noopener">Share on WhatsApp</a><button type="button" class="gbtn ghost" data-g="x-jcopy">Copy link</button></div>';
    h += '<details class="jedit"><summary>Change code</summary><input class="gin jin" id="j-code" maxlength="14" value="'+esc(code)+'" autocapitalize="characters" spellcheck="false"><button type="button" class="gbtn ghost wide" data-g="x-jsave">Save new code</button><p class="ghint">The old code stops working. Pending requests move to the new code.</p></details></div>';
    var it = JST.items;
    h += '<div class="gcard dark"><div class="grh"><h4>Join requests'+(it&&it.length?' ('+it.length+')':'')+'</h4><button type="button" class="glink" data-g="x-jload">Refresh</button></div>';
    if(JST.err) h += '<div class="gwarn">'+esc(JST.err)+'</div>';
    if(!it) h += '<p class="ghint">Loading…</p>';
    else if(!it.length) h += '<p class="ghint">No requests yet. Share your code or QR with members and trainers.</p>';
    else h += it.map(function(r){
      var tr = r.kind==='trainer', when = new Date(r.created_at).toLocaleDateString('en-IN',{day:'numeric',month:'short'});
      return '<div class="jreq">'+gAvatar({name:r.name},'sm')+'<span class="gn"><b>'+esc(r.name)+'</b><small>'+(tr?'Trainer':'Member')+' · '+esc(r.mobile)+' · '+when+'</small>'+(r.note?'<small class="jnote">'+esc(jNoteTxt(r.note))+'</small>':'')+'</span>'+
        '<span class="jact"><button type="button" class="gbtn gold sm" data-g="x-jadd" data-id="'+r.id+'">Add as '+(tr?'trainer':'member')+'</button><a class="gbtn ghost sm" href="'+gWa(((r.note||'').match(/WhatsApp: ([\d+]{10,15})/)||[0,r.mobile])[1],'Hello '+r.name+', this is '+G.gym.name+'. We got your request on KDN.')+'" target="_blank" rel="noopener">WhatsApp</a><button type="button" class="gbtn ghost sm" data-g="x-jdel" data-id="'+r.id+'" aria-label="Remove request from '+esc(r.name)+'">Remove</button></span></div>';
    }).join('');
    h += '</div>';
    return h + jHowHtml();
  }
  /* the member's answers ride at the end of the note as #KDN{...}: hidden from the text, used to fill the plan form */
  function jNoteTxt(n){ return String(n||'').replace(/\s*·?\s*#KDN\{.*\}\s*$/,'').trim(); }
  function jNoteProf(n){ var m = String(n||'').match(/#KDN(\{.*\})\s*$/); if(!m) return null; try{ var o = JSON.parse(m[1]); return o && typeof o==='object' ? o : null; }catch(e){ return null; } }
  function jHowHtml(){
    return '<div class="gcard dark"><h4>How it works</h4><ol class="jsteps"><li>Share your gym code or the QR at your front desk.</li><li>A member or trainer opens kdnfitness.com/join, enters the code, their name and mobile.</li><li>Their request appears here. Tap “Add” to create the member or trainer.</li><li>Then share their KDN plan (members) or trainer access (trainers) by QR from their profile. Trainers can make and send plans to their members from their own phone.</li></ol></div>';
  }
  function jAct(a,b,id){
    if(a.indexOf('x-j')!==0) return false;
    if(a==='x-jinv'){ var im = gFind('members',id); if(im) jInvite(im); return true; }
    if(a==='x-jsave'){
      var inp = $('j-code'), code = String(inp ? inp.value : '').toUpperCase().replace(/[^A-Z0-9]/g,'');
      if(code.length<4 || code.length>14){ toast('Use 4 to 14 letters or numbers.'); return true; }
      if(code===G.gym.code){ toast('That is already your code.'); return true; }
      var old = G.gym.code||''; b.disabled = true;
      jClaim(code,old).then(function(r){
        b.disabled = false;
        if(r.ok){ G.gym.code = r.code||code; G.joinN = 0; JST.items = null; JST.err = ''; gSave(); toast('Your gym code is '+G.gym.code+'.'); gRender(); jLoad(true); }
        else { JST.err = r.error||'Could not save the code.'; gKeep(gRender); }
      }).catch(function(){ b.disabled = false; toast('No internet. Connect and try again.'); });
      return true;
    }
    if(a==='x-jcopy'){ kCopy(jLink()); return true; }
    if(a==='x-jload'){ JST.at = 0; jLoad(true); toast('Checking for new requests…'); return true; }
    var r = (JST.items||[]).filter(function(x){ return String(x.id)===String(id); })[0];
    if(!r) return true;
    var done = function(){ JST.items = JST.items.filter(function(x){ return x!==r; }); G.joinN = JST.items.length; gSave(); jPost({a:'done',code:G.gym.code,key:jKey(),ids:[r.id]}).catch(function(){}); };
    if(a==='x-jdel'){ done(); gKeep(gRender); return true; }
    if(a==='x-jadd'){
      var k = r.kind==='trainer' ? 'trainers' : 'members';
      if(k==='members' && G.members.length>=gMax()){ gLimitHit(); return true; }
      if(k!=='members' || !r.tok) done();
      gS.prefill = {name:r.name, mobile:String(r.mobile).replace(/^\+?91(?=\d{10}$)/,''), ptok:(k==='members' && r.tok) ? r.tok : '', rid:(k==='members' && r.tok) ? r.id : 0, wa:((r.note||'').match(/WhatsApp: \+?(?:91)?(\d{10})/)||[0,''])[1], addr:((r.note||'').match(/Address: ([^·]+)/)||[0,''])[1].trim(), intake:(k==='members' ? jNoteTxt(r.note) : ''), prof:(k==='members' ? jNoteProf(r.note) : null)}; gS.tmp = {photo:''}; gS.nextTouched = false; gS.ov = {type:'form',k:k,id:''}; gRender();
      var ov = document.querySelector('.gov'); if(ov) ov.scrollTop = 0;
      return true;
    }
    return true;
  }

  /* A member who joined from the KDN app: link their app to this member and send the gym details (and any plan) right away */
  function jApproved(m,rid){
    if(!m || !m.ptok || !G.gym.code) return;
    jPost({a:'plan-set',code:G.gym.code,key:jKey(),tok:m.ptok,name:m.name,data:tlData(m)}).then(function(r){
      if(r.ok){ if(m.tp){ m.tp.sent = true; m.tp.sentAt = Date.now(); } m.linked = Date.now(); gSave(); toast(m.name+' can now open '+G.gym.name+' in their KDN app.');
        if(rid){ JST.items = (JST.items||[]).filter(function(x){ return String(x.id)!==String(rid); }); G.joinN = JST.items.length; gSave(); jPost({a:'done',code:G.gym.code,key:jKey(),ids:[rid]}).catch(function(){}); } }
      else toast(r.error==='not owner' ? 'This gym code is not linked to this device. Save your gym code again.' : (r.error||'Could not link the member’s app.'));
    }).catch(function(){ toast('No internet. The member’s app will link when you save them again online.'); });
  }

  /* App invite on WhatsApp: greeting + app link + the member's own login code (gym code + private key).
     The member installs the KDN Fitness app, taps "Join my gym with a code", types the code and is in. */
  function jLoginCode(m){
    if(!m.ptok){ var a = new Uint8Array(10); crypto.getRandomValues(a); m.ptok = Array.prototype.map.call(a,function(x){ return 'abcdefghijkmnpqrstuvwxyz23456789'.charAt(x%32); }).join(''); gSave(); }
    return (G.gym.code+'-'+m.ptok).toUpperCase();
  }
  function jInvite(m){
    if(!G.gym.code){ toast('First make your gym code in Gym code and join requests.'); return; }
    var lc = jLoginCode(m), link = 'https://kdnfitness.com/get?c='+encodeURIComponent(lc), num = String(m.wa||m.mobile||'').replace(/\D/g,'');
    var msg = 'Hello '+String(m.name||'').split(' ')[0]+', welcome to '+G.gym.name+'!\n\n1. Install the KDN Fitness app: '+link+'\n2. Open it, tap "Join my gym with a code" and enter your code: '+lc+'\n\nYour trainer, batch, workout and diet plan from '+G.gym.name+' will be waiting there.';
    if(num.length===10) num = '91'+num;
    window.open('https://wa.me/'+num+'?text='+encodeURIComponent(msg),'_blank');
    jPost({a:'plan-set',code:G.gym.code,key:jKey(),tok:m.ptok,name:m.name,data:tlData(m)}).then(function(r){
      if(r.ok){ m.linked = m.linked || Date.now(); m.invited = Date.now(); gSave(); gKeep(gRender); }
      else toast(r.error==='not owner' ? 'This gym code is not linked to this device. Save your gym code again.' : (r.error||'Could not set up the app login.'));
    }).catch(function(){ toast('No internet. The code works once you are online and send the invite again.'); });
  }
