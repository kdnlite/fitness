  /* ---------- Gym manager, growth tools: UPI fees, today's messages, referrals, Google reviews,
     joining + health form with signature, progress report, post maker, branches ----------
     Data lives under G.y (older backups still load). */
  function yMig(){
    if(!G.y || typeof G.y!=='object') G.y = {};
    var y = G.y;
    if(typeof y.upi!=='string') y.upi = ''; if(typeof y.payee!=='string') y.payee = '';
    if(typeof y.review!=='string') y.review = ''; if(!(y.refDays>=0)) y.refDays = 15;
    if(!y.sent || typeof y.sent!=='object') y.sent = {};
    return y;
  }
  function yDays(s){ return gOk(s) ? gDiff(gToday(),gD(s)) : null; }
  function yFirst(m){ return (m.name||'').split(' ')[0]; }
  function yWaBtn(m,txt,key,label){
    if(!m.mobile) return '<span class="ghint">No mobile number</span>';
    var sent = key && G.y.sent[key]===gK(gToday());
    return '<a class="gbtn '+(sent?'ghost':'gold')+' ysend" href="'+gWa(m.mobile,txt)+'" target="_blank" rel="noopener" data-g="x-ysent" data-v="'+esc(key||'')+'">'+(sent?'Sent ✓':(label||'Send on WhatsApp'))+'</a>';
  }

  /* --- UPI fees --- */
  function yUpiUrl(amt,note){
    var y = yMig(); if(!y.upi) return '';
    return 'upi://pay?pa='+encodeURIComponent(y.upi)+'&pn='+encodeURIComponent(y.payee||G.gym.name||'Gym')+(amt>0?'&am='+Math.round(amt):'')+'&cu=INR&tn='+encodeURIComponent((note||'Gym fee').slice(0,40));
  }
  function yPayLink(amt,note){
    var y = yMig(); if(!y.upi) return '';
    return 'https://kdnfitness.com/pay.html?pa='+encodeURIComponent(y.upi)+'&pn='+encodeURIComponent(y.payee||G.gym.name||'Gym')+(amt>0?'&am='+Math.round(amt):'')+'&tn='+encodeURIComponent((note||'Gym fee').slice(0,40));
  }
  function yPayTxt(amt,m){ var l = yPayLink(amt,(m&&m.no?'Member '+m.no+' fee':'Gym fee')); return l ? ' Pay by UPI (Google Pay, PhonePe, Paytm): '+l : ''; }
  function yFeesHtml(){
    var y = yMig(), h = gSub('Online fees')+'<div class="ghead2"><h3>Online fees by UPI</h3><p>Add your UPI ID once. Every fee reminder then carries a pay link: the member taps it, their UPI app opens with your name and the amount filled in, and the money comes straight to your bank. No fee for KDN or anyone.</p></div>';
    h += '<div class="gcard dark"><label class="gl" for="y-upi">Your UPI ID</label><input class="gin" id="y-upi" autocapitalize="off" autocomplete="off" placeholder="yourname@okhdfcbank" value="'+esc(y.upi)+'">';
    h += '<label class="gl" for="y-payee">Name shown to members</label><input class="gin" id="y-payee" maxlength="40" placeholder="'+esc(G.gym.name||'')+'" value="'+esc(y.payee)+'">';
    h += '<button type="button" class="gbtn gold wide" data-g="x-yupi">Save UPI ID</button></div>';
    if(y.upi){
      var amt = gS.yAmt||0, url = yUpiUrl(amt,'Gym fee');
      h += '<div class="gcard dark yqr"><h4>Desk QR</h4><p class="ghint">Members scan this with any UPI app.'+(amt?' Amount: '+gMoney(amt)+'.':'')+'</p><div class="yqrbox">'+(typeof qrSvg==='function'?qrSvg(url,{}):'')+'</div>';
      h += '<label class="gl" for="y-amt">Amount on the QR (optional)</label><div class="gtwo"><input class="gin" id="y-amt" type="number" inputmode="numeric" placeholder="₹" value="'+(amt||'')+'"><button type="button" class="gbtn ghost" data-g="x-yamt">Update QR</button></div>';
      h += '<a class="gbtn ghost wide" href="'+esc(yPayLink(amt,'Gym fee'))+'" target="_blank" rel="noopener">Open the pay page members see</a></div>';
      h += '<div class="gcard dark"><h4>After a member pays</h4><p class="ghint">Check the money in your bank or UPI app, then open the member and tap <b>Receive fee + make bill</b>. Fee reminders and Today’s messages already include the pay link.</p></div>';
    }
    return h;
  }

  /* --- Today's messages --- */
  function yLastVisit(m){
    var keys = Object.keys(G.att||{}).sort().reverse();
    for(var i=0;i<keys.length && i<120;i++){ if((G.att[keys[i]]||[]).some(function(x){ return (Array.isArray(x)?x[0]:(x.id||x))===m.id; })) return keys[i]; }
    return '';
  }
  function yQueue(){
    var y = yMig(), out = [], today = gToday(), tk = gK(today);
    G.members.forEach(function(m){
      if(m.freeze || !m.mobile) return;
      var nm = yFirst(m);
      if(m.fee>0 && gOk(m.next)){
        var dd = gDiff(gD(m.next),today);
        if(dd<=3) out.push({k:'fee:'+m.id+':'+m.next, m:m, kind:dd<0?'Fee overdue':'Fee due', cls:dd<0?'late':'soon', why:dd<0?(-dd)+' day'+(dd===-1?'':'s')+' late':(dd===0?'Due today':'Due in '+dd+' day'+(dd===1?'':'s')),
          txt:'Hello '+nm+', your '+G.gym.name+' fee of '+gMoney(m.fee)+(dd<0?' was due on ':' is due on ')+gFmt(m.next)+'.'+yPayTxt(m.fee,m)+' Thank you!'});
      }
      if(m.dob && m.dob.slice(5)===tk.slice(5)) out.push({k:'bday:'+m.id+':'+tk.slice(0,4), m:m, kind:'Birthday', cls:'ok', why:'Today', txt:'Happy birthday '+nm+'! 🎉 Everyone at '+G.gym.name+' wishes you a great year ahead. Your workout today is on us: come celebrate!'});
      var lv = yLastVisit(m), away = lv ? gDiff(today,gD(lv)) : null, joined = yDays(m.join||m.start);
      if(away!==null && away>=10 && away<=60 && !(m.fee>0 && gOk(m.next) && gDiff(gD(m.next),today)<0)) out.push({k:'miss:'+m.id+':'+lv, m:m, kind:'Not coming', cls:'soon', why:'Last came '+away+' days ago', txt:'Hello '+nm+', we miss you at '+G.gym.name+'! It has been '+away+' days. Come in this week and your trainer will help you get back on track. 💪'});
      if(y.review && joined!==null && joined>=21 && joined<=120 && !m.revAsk) out.push({k:'rev:'+m.id, m:m, kind:'Ask for a Google review', cls:'ok', why:'Member for '+joined+' days', txt:'Hello '+nm+', thank you for training with '+G.gym.name+'! If you like the gym, could you leave us a quick Google review? It takes 30 seconds and helps us a lot: '+y.review});
    });
    var ord = {'Fee overdue':0,'Fee due':1,'Birthday':2,'Not coming':3,'Ask for a Google review':4};
    out.sort(function(a,b){ return ord[a.kind]-ord[b.kind]; });
    return out;
  }
  function yQueueHtml(){
    var y = yMig(), q = yQueue(), tk = gK(gToday()), left = q.filter(function(x){ return y.sent[x.k]!==tk; });
    var h = gSub("Today's messages")+'<div class="ghead2"><h3>Today’s messages</h3><p>KDN lists everyone who needs a message today: fees, birthdays, members who stopped coming and review requests. Tap Send: WhatsApp opens with the message ready. Come back and tap the next one.</p></div>';
    if(!y.upi) h += '<button type="button" class="ytip" data-g="tab" data-t="yfees">Add your UPI ID so fee messages carry a pay link →</button>';
    if(!q.length) return h+'<div class="gempty"><b>All done for today</b><span>No fee, birthday or follow-up message is due.</span></div>';
    h += '<div class="gcard dark yprog"><b>'+(q.length-left.length)+' of '+q.length+' sent</b><div class="zbr-t"><i style="width:'+Math.round((q.length-left.length)*100/q.length)+'%"></i></div>'+(left.length?'<a class="gbtn gold wide" href="'+gWa(left[0].m.mobile,left[0].txt)+'" target="_blank" rel="noopener" data-g="x-ysent" data-v="'+esc(left[0].k)+'">Send next: '+esc(left[0].m.name)+'</a>':'')+'</div>';
    h += q.map(function(x){ return '<div class="grem '+x.cls+'"><div class="grh">'+gAvatar(x.m,'sm')+'<div class="gn"><b>'+esc(x.m.name)+'</b><small>'+esc(x.kind)+' · '+esc(x.why)+'</small></div></div><p class="gdt ymsg">'+esc(x.txt)+'</p><div class="gbills">'+yWaBtn(x.m,x.txt,x.k)+'</div></div>'; }).join('');
    return h;
  }

  /* --- Referrals --- */
  function yRefHtml(){
    var y = yMig(), h = gSub('Referrals')+'<div class="ghead2"><h3>Member referrals</h3><p>Members bring friends; both get a reward. When a new member joins through someone, open the new member and pick who referred them. Then tap Give reward.</p></div>';
    h += '<div class="gcard dark"><label class="gl" for="y-refd">Reward for the member who refers (free days added to their membership)</label><div class="gtwo"><input class="gin" id="y-refd" type="number" inputmode="numeric" value="'+y.refDays+'"><button type="button" class="gbtn ghost" data-g="x-yrefd">Save</button></div></div>';
    var by = {}; G.members.forEach(function(m){ if(m.ref){ (by[m.ref] = by[m.ref]||[]).push(m); } });
    var top = Object.keys(by).map(function(id){ return [gFind('members',id),by[id]]; }).filter(function(x){ return x[0]; }).sort(function(a,b){ return b[1].length-a[1].length; });
    h += '<div class="gcard dark"><h4>Top referrers</h4>'+(top.length?top.map(function(x){ var due = x[1].filter(function(n){ return !n.refR; }).length; return '<button type="button" class="grow2 plain" data-g="open" data-k="members" data-id="'+x[0].id+'">'+gAvatar(x[0],'sm')+'<span class="gn"><b>'+esc(x[0].name)+'</b><small>'+x[1].length+' friend'+(x[1].length===1?'':'s')+' joined'+(due?' · '+due+' reward'+(due===1?'':'s')+' to give':'')+'</small></span></button>'; }).join(''):'<p class="ghint">No referrals yet. Send the invite below to your members.</p>')+'</div>';
    var link = G.gym.site ? 'https://kdnfitness.com/'+G.gym.site : (G.gym.code ? 'https://kdnfitness.com/join?c='+encodeURIComponent(G.gym.code) : '');
    var act = G.members.filter(function(m){ return m.mobile && !m.freeze; }).slice(0,60);
    h += '<div class="gcard dark"><h4>Invite members to refer friends</h4><p class="ghint">Each message tells the member about the reward and gives a link their friend can use.</p>'+act.map(function(m){
      var t = 'Hello '+yFirst(m)+'! Bring a friend to '+G.gym.name+': when they join, you get '+y.refDays+' free days. Ask them to mention your name ('+m.name+') at the desk.'+(link?' Our page: '+link:'');
      return '<div class="gdr yrow"><span>'+esc(m.name)+'</span>'+yWaBtn(m,t,'refinv:'+m.id+':'+gK(gToday()).slice(0,7),'Send invite')+'</div>'; }).join('')+'</div>';
    return h;
  }

  /* --- Google reviews --- */
  function yRevHtml(){
    var y = yMig(), h = gSub('Google reviews')+'<div class="ghead2"><h3>Google reviews</h3><p>More good reviews push your gym up on Google Maps. Paste your review link once, then ask happy members with one tap.</p></div>';
    h += '<div class="gcard dark"><label class="gl" for="y-rev">Your Google review link</label><input class="gin" id="y-rev" autocapitalize="off" placeholder="https://g.page/r/..." value="'+esc(y.review)+'"><button type="button" class="gbtn gold wide" data-g="x-yrev">Save link</button><p class="ghint">Where to find it: open Google Maps or Google Business Profile → your gym → <b>Ask for reviews</b> (or Share review form) → Copy link.</p></div>';
    if(!y.review) return h;
    var list = G.members.filter(function(m){ return m.mobile && !m.freeze; });
    var asked = list.filter(function(m){ return m.revAsk; }).length;
    h += '<div class="gcard dark"><div class="grh"><h4>Ask members</h4><span class="ghint">'+asked+' asked</span></div>'+list.slice(0,80).map(function(m){
      var t = 'Hello '+yFirst(m)+', thank you for training with '+G.gym.name+'! Could you leave us a quick Google review? It takes 30 seconds and helps us a lot: '+y.review;
      return '<div class="gdr yrow"><span>'+esc(m.name)+(m.revAsk?' <small class="ghint">asked '+gFmt(m.revAsk)+'</small>':'')+'</span>'+yWaBtn(m,t,'rev:'+m.id,m.revAsk?'Ask again':'Ask')+'</div>'; }).join('')+'</div>';
    return h;
  }

  /* --- member detail additions --- */
  function yDetail(e){
    var y = yMig(), h = '';
    var d = e.decl;
    h += '<button type="button" class="gbtn '+(d?'ghost':'gold')+' wide" data-g="x-open" data-p="y-decl" data-id="'+e.id+'">'+(d?'Joining and health form ✓ signed '+gFmt(d.at):'Joining and health form (sign on phone)')+'</button>';
    var pr = typeof gProgData==='function' ? gProgData(e) : [];
    if(pr.length>=1 && e.mobile){
      var a = pr[0], b = pr[pr.length-1], parts = [];
      if(a.w && b.w) parts.push('Weight: '+a.w+' → '+b.w+' kg ('+(b.w-a.w>0?'+':'')+(Math.round((b.w-a.w)*10)/10)+')');
      if(a.wa && b.wa) parts.push('Waist: '+a.wa+' → '+b.wa+' in');
      if(a.c && b.c) parts.push('Chest: '+a.c+' → '+b.c+' in');
      var t = 'Hello '+yFirst(e)+'! Your progress at '+G.gym.name+' ('+gFmt(a.d)+' to '+gFmt(b.d)+'):\n'+(parts.join('\n')||'Keep going, we will measure again next month!')+'\nGreat work, keep it up! 💪';
      h += '<a class="gbtn ghost wide" href="'+gWa(e.mobile,t)+'" target="_blank" rel="noopener">Send progress report on WhatsApp</a>';
    }
    var opts = [['','No one']].concat(G.members.filter(function(m){ return m.id!==e.id; }).map(function(m){ return [m.id,m.name+' (No. '+m.no+')']; }));
    h += '<div class="gcard dark"><h4>Referred by</h4>'+gSel('Who brought this member?','y-ref-'+e.id,opts,e.ref||'')+'<button type="button" class="gbtn ghost wide" data-g="x-yref" data-id="'+e.id+'">Save</button>';
    if(e.ref){ var r = gFind('members',e.ref); if(r) h += e.refR ? '<p class="ghint">Reward given to '+esc(r.name)+'.</p>' : '<button type="button" class="gbtn gold wide" data-g="x-yreward" data-id="'+e.id+'">Give '+esc(r.name)+' '+y.refDays+' free days</button>'; }
    h += '</div>';
    if(y.review && e.mobile){ var t2 = 'Hello '+yFirst(e)+', thank you for training with '+G.gym.name+'! Could you leave us a quick Google review? It helps us a lot: '+y.review; h += yWaBtn(e,t2,'rev:'+e.id,e.revAsk?'Ask for a Google review again':'Ask for a Google review'); }
    return h;
  }

  /* --- joining and health form with signature --- */
  var YPARQ = ['Has a doctor ever said you have a heart condition?','Do you feel chest pain during physical activity?','Have you felt chest pain at rest in the last month?','Do you lose balance from dizziness or ever lose consciousness?','Do you have a bone, joint or back problem that exercise could make worse?','Are you taking medicine for blood pressure or a heart condition?','Do you know any other reason you should not exercise (pregnancy, recent surgery, diabetes)?'];
  function yDeclHtml(id){
    var m = gFind('members',id); if(!m) return '';
    var d = m.decl || {}, a = d.ans || [];
    var h = gXHead('Joining and health form')+'<div class="govb"><div class="gprof">'+gAvatar(m,'xl')+'<h2>'+esc(m.name)+'</h2><p>No. '+m.no+'</p></div>';
    h += '<div class="gcard dark"><h4>Health questions</h4><p class="ghint">Hand the phone to the member. Answer honestly; a “Yes” means check with a doctor before hard training.</p>'+YPARQ.map(function(q,i){ return '<div class="ydq"><span>'+(i+1)+'. '+esc(q)+'</span><div class="ydyn"><label><input type="radio" name="yd'+i+'" value="n"'+(a[i]!=='y'?' checked':'')+'> No</label><label><input type="radio" name="yd'+i+'" value="y"'+(a[i]==='y'?' checked':'')+'> Yes</label></div></div>'; }).join('');
    h += '<label class="gl" for="yd-note">Illness, injury or allergy (if any)</label><textarea class="gin" id="yd-note" rows="2" maxlength="300">'+esc(d.note||'')+'</textarea></div>';
    h += '<div class="gcard dark"><h4>Emergency contact</h4>'+gFld('Name','yd-ecn',d.ecn||'','text','maxlength="60"')+gFld('Mobile','yd-ecm',d.ecm||'','tel','maxlength="15" inputmode="tel"')+'</div>';
    h += '<div class="gcard dark"><h4>Agreement</h4><p class="ghint">I confirm the answers above are true. I will follow the gym rules and the trainer’s guidance, tell the staff about any health change, and I understand that exercise has some risk. Fees once paid follow the gym’s refund rules.</p><label class="ydok"><input type="checkbox" id="yd-ok"'+(d.at?' checked':'')+'> I agree</label>';
    h += '<label class="gl">Signature <small>(sign with your finger)</small></label><div class="ysigw">'+(d.sig?'<img src="'+d.sig+'" alt="Signature" class="ysigold">':'')+'<canvas id="y-sig" width="600" height="200"></canvas></div><button type="button" class="glink" data-g="x-ysigclr">Clear signature</button></div>';
    h += '<p class="gerr" id="xf-err" hidden></p><button type="button" class="gbtn gold wide" data-g="x-save" data-p="y-decl" data-id="'+id+'">Save signed form</button>';
    if(d.at) h += '<button type="button" class="gbtn ghost wide" data-g="x-ydeclprint" data-id="'+id+'">Print or save as PDF</button>';
    return h+'</div>';
  }
  var YSIG = {drawn:false};
  function ySigInit(){
    var c = document.getElementById('y-sig'); if(!c || c._y) return; c._y = 1; YSIG.drawn = false;
    var x = c.getContext('2d'); x.lineWidth = 3.2; x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = '#111';
    var dn = false, pt = function(e){ var r = c.getBoundingClientRect(); return [(e.clientX-r.left)*c.width/r.width,(e.clientY-r.top)*c.height/r.height]; };
    c.addEventListener('pointerdown',function(e){ dn = true; c.setPointerCapture(e.pointerId); var p = pt(e); x.beginPath(); x.moveTo(p[0],p[1]); e.preventDefault(); });
    c.addEventListener('pointermove',function(e){ if(!dn) return; var p = pt(e); x.lineTo(p[0],p[1]); x.stroke(); YSIG.drawn = true; var o = document.querySelector('.ysigold'); if(o) o.remove(); e.preventDefault(); });
    var up = function(){ dn = false; }; c.addEventListener('pointerup',up); c.addEventListener('pointercancel',up);
  }
  setInterval(function(){ if(document.getElementById('y-sig')) ySigInit(); },400);
  function yDeclSave(id){
    var m = gFind('members',id); if(!m) return 'Member not found.';
    var ans = YPARQ.map(function(q,i){ var r = document.querySelector('input[name="yd'+i+'"]:checked'); return r ? r.value : 'n'; });
    if(!document.getElementById('yd-ok').checked) return 'Tick “I agree” first.';
    var c = document.getElementById('y-sig'), sig = YSIG.drawn && c ? c.toDataURL('image/png') : (m.decl && m.decl.sig) || '';
    if(!sig) return 'Please sign in the box.';
    m.decl = {at:gK(gToday()), ans:ans, note:(document.getElementById('yd-note').value||'').trim().slice(0,300), ecn:(document.getElementById('yd-ecn').value||'').trim().slice(0,60), ecm:(document.getElementById('yd-ecm').value||'').trim().slice(0,15), sig:sig};
    gSave(); gS.ov = {type:'detail',k:'members',id:id}; gRender(); toast(ans.indexOf('y')>=0 ? 'Saved. A “Yes” answer: ask for a doctor’s note before hard training.' : 'Form signed and saved.');
    return '';
  }
  function yDeclPrint(id){
    var m = gFind('members',id); if(!m || !m.decl) return; var d = m.decl;
    var w = window.open('','_blank'); if(!w) return;
    w.document.write('<!doctype html><meta charset="utf-8"><title>'+esc(m.name)+' · joining form</title><style>body{font:14px/1.5 system-ui,sans-serif;max-width:720px;margin:30px auto;padding:0 20px;color:#111}h1{font-size:20px}td{padding:4px 8px;border-bottom:1px solid #ddd;vertical-align:top}img{max-width:300px;border-bottom:1px solid #111}</style><h1>'+esc(G.gym.name)+' · Joining and health form</h1><p><b>'+esc(m.name)+'</b> · Member no. '+m.no+(m.mobile?' · '+esc(m.mobile):'')+'<br>Signed on '+gFmt(d.at)+'</p><table>'+YPARQ.map(function(q,i){ return '<tr><td>'+(i+1)+'. '+esc(q)+'</td><td><b>'+(d.ans[i]==='y'?'Yes':'No')+'</b></td></tr>'; }).join('')+'</table><p><b>Notes:</b> '+esc(d.note||'None')+'</p><p><b>Emergency contact:</b> '+esc(d.ecn||'')+' '+esc(d.ecm||'')+'</p><p>I confirm the answers are true, will follow the gym rules and the trainer’s guidance, and understand that exercise has some risk.</p><p><img src="'+d.sig+'" alt="Signature"><br>Signature</p><script>setTimeout(function(){print()},400)<\/script>');
    w.document.close();
  }

  /* --- post maker (Instagram / WhatsApp status images) --- */
  var YPT = {kind:'offer', t1:'', t2:'', theme:'gold', img:null};
  var YPK = [['offer','Offer'],['join','Join now'],['fest','Festival wish'],['tip','Fitness tip'],['holiday','Holiday notice'],['transform','Transformation']];
  var YPD = {offer:['FLAT 20% OFF','On 3, 6 and 12 month plans · This week only'],join:['START TODAY','Expert trainers · Modern machines · Free trial'],fest:['HAPPY DIWALI','Wishing you health and strength'],tip:['DRINK 3 LITRES','Water every day helps fat loss and recovery'],holiday:['GYM CLOSED','On Sunday for maintenance · Open again Monday 6 AM'],transform:['10 KG DOWN','In 12 weeks with our coaches · You can too']};
  var YTH = {gold:['#0b0b0d','#1c160a','#E9C05A','#fff'],red:['#1a0505','#5c0f0f','#ff5a4e','#fff'],blue:['#04102a','#0d2a66','#4fa3ff','#fff'],light:['#fbf7ee','#efe3c6','#8a6414','#16130c']};
  function yPostDraw(){
    var c = document.getElementById('y-post'); if(!c) return; var x = c.getContext('2d'), W = 1080, H = 1080, th = YTH[YPT.theme]||YTH.gold;
    var d = YPD[YPT.kind], t1 = (YPT.t1||d[0]).toUpperCase(), t2 = YPT.t2||d[1];
    var g = x.createLinearGradient(0,0,W,H); g.addColorStop(0,th[0]); g.addColorStop(1,th[1]); x.fillStyle = g; x.fillRect(0,0,W,H);
    var draw = function(){
      if(YPT.img){ var im = YPT.img, r = Math.max(W/im.width,H/im.height), w = im.width*r, h = im.height*r; x.globalAlpha = .55; x.drawImage(im,(W-w)/2,(H-h)/2,w,h); x.globalAlpha = 1; var sh = x.createLinearGradient(0,H*.25,0,H); sh.addColorStop(0,'rgba(0,0,0,0)'); sh.addColorStop(1,YPT.theme==='light'?'rgba(251,247,238,.95)':'rgba(0,0,0,.88)'); x.fillStyle = sh; x.fillRect(0,0,W,H); }
      x.strokeStyle = th[2]; x.lineWidth = 6; x.strokeRect(40,40,W-80,H-80);
      x.fillStyle = th[2]; x.font = '800 40px system-ui,sans-serif'; x.textAlign = 'center'; x.fillText((G.gym.name||'').toUpperCase(),W/2,140);
      var fs = 150; x.font = '900 '+fs+'px system-ui,sans-serif'; var words = t1.split(' '), lines = [], cur = '';
      words.forEach(function(wd){ var tt = cur?cur+' '+wd:wd; if(x.measureText(tt).width>W-200 && cur){ lines.push(cur); cur = wd; } else cur = tt; }); if(cur) lines.push(cur);
      while(lines.length>3 || lines.some(function(l){ return x.measureText(l).width>W-160; })){ fs -= 10; x.font = '900 '+fs+'px system-ui,sans-serif'; if(fs<70) break; }
      x.fillStyle = th[3]; var y0 = H/2-(lines.length-1)*fs*0.55; lines.forEach(function(l,i){ x.fillText(l,W/2,y0+i*fs*1.05); });
      x.fillStyle = th[2]; x.fillRect(W/2-90,y0+lines.length*fs*1.05-fs*0.55,180,8);
      x.fillStyle = th[3]; x.font = '500 44px system-ui,sans-serif'; var sub = t2, sy = y0+lines.length*fs*1.05+40, sw = sub.split(' '), sl = [], sc = '';
      sw.forEach(function(wd){ var tt = sc?sc+' '+wd:wd; if(x.measureText(tt).width>W-220 && sc){ sl.push(sc); sc = wd; } else sc = tt; }); if(sc) sl.push(sc);
      sl.slice(0,3).forEach(function(l,i){ x.fillText(l,W/2,sy+i*58); });
      x.fillStyle = th[2]; x.font = '700 38px system-ui,sans-serif'; x.fillText([G.gym.phone,G.gym.site?'kdnfitness.com/'+G.gym.site:''].filter(Boolean).join('  ·  '),W/2,H-100);
    };
    if(G.gym.logo){ var lg = new Image(); lg.onload = function(){ draw(); x.save(); x.beginPath(); x.arc(W/2,250-30,60,0,7); x.clip(); x.drawImage(lg,W/2-60,160,120,120); x.restore(); }; lg.onerror = draw; lg.src = G.gym.logo; } else draw();
  }
  function yPostHtml(){
    var h = gSub('Post maker')+'<div class="ghead2"><h3>Post maker</h3><p>Make a square post for Instagram, Facebook or WhatsApp status with your gym name, logo and phone. Pick a type, change the words, add a photo, download.</p></div>';
    h += '<div class="gcard dark"><div class="adchips">'+YPK.map(function(k){ return '<button type="button" class="'+(YPT.kind===k[0]?'on':'')+'" data-g="x-ypk" data-v="'+k[0]+'">'+k[1]+'</button>'; }).join('')+'</div>';
    h += '<label class="gl" for="y-pt1">Big text</label><input class="gin" id="y-pt1" maxlength="40" placeholder="'+esc(YPD[YPT.kind][0])+'" value="'+esc(YPT.t1)+'">';
    h += '<label class="gl" for="y-pt2">Small text</label><input class="gin" id="y-pt2" maxlength="90" placeholder="'+esc(YPD[YPT.kind][1])+'" value="'+esc(YPT.t2)+'">';
    h += '<h5 class="adh">Colour</h5><div class="adchips">'+[['gold','Black and gold'],['red','Red'],['blue','Blue'],['light','Light']].map(function(k){ return '<button type="button" class="'+(YPT.theme===k[0]?'on':'')+'" data-g="x-ypth" data-v="'+k[0]+'">'+k[1]+'</button>'; }).join('')+'</div>';
    h += '<label class="gaimg-add ywide"><input type="file" id="y-pimg" accept="image/*" hidden>'+(YPT.img?'Change photo':'+ Add a photo (optional)')+'</label><button type="button" class="gbtn ghost wide" data-g="x-ypup">Update preview</button></div>';
    h += '<div class="gcard dark"><canvas id="y-post" width="1080" height="1080" class="ypost"></canvas><button type="button" class="gbtn gold wide" data-g="x-ypdl">Download post</button></div>';
    setTimeout(yPostDraw,30);
    return h;
  }

  /* --- branches --- */
  function yBrList(){ try{ return JSON.parse(localStorage.getItem('kdn.gym.branches')||'[]'); }catch(e){ return []; } }
  function yBrCur(){ try{ return localStorage.getItem('kdn.gym.branch')||''; }catch(e){ return ''; } }
  function yBrKey(){ var b = yBrCur(); return b ? 'data:'+b : 'data'; }
  function yBrHtml(){
    var list = yBrList(), cur = yBrCur();
    var h = gSub('Branches')+'<div class="ghead2"><h3>Branches</h3><p>Run more than one gym from this app. Each branch has its own members, fees, staff and PIN. Switch any time.</p></div>';
    var main = {id:'', name:(cur==='' ? G.gym.name : (yBrMainName()||'Main gym'))};
    h += '<div class="gcard dark">'+[main].concat(list).map(function(b){ var on = b.id===cur; return '<div class="gdr yrow"><span><b>'+esc(b.name||'Branch')+'</b>'+(on?' <i class="gchip ok">Open now</i>':'')+'</span>'+(on?'':'<button type="button" class="gbtn ghost" data-g="x-ybr" data-v="'+esc(b.id)+'">Switch</button>')+'</div>'; }).join('')+'</div>';
    h += '<div class="gcard dark"><label class="gl" for="y-brn">New branch name</label><input class="gin" id="y-brn" maxlength="40" placeholder="'+esc((G.gym.name||'Gym')+' · Sector 9')+'"><button type="button" class="gbtn gold wide" data-g="x-ybrnew">Add branch and set it up</button></div>';
    return h;
  }
  function yBrMainName(){ try{ return localStorage.getItem('kdn.gym.mainname')||''; }catch(e){ return ''; } }
  function yBrSwitch(id){
    try{ if(yBrCur()==='') localStorage.setItem('kdn.gym.mainname',G.gym.name||''); }catch(e){}
    var list = yBrList(); list.forEach(function(b){ if(b.id===yBrCur()) b.name = G.gym.name||b.name; }); try{ localStorage.setItem('kdn.gym.branches',JSON.stringify(list)); }catch(e){}
    gFlush(); setTimeout(function(){ try{ localStorage.setItem('kdn.gym.branch',id); }catch(e){} G = null; GDB.mem = null; gymEnter(); },150);
  }

  /* --- actions --- */
  function yAct(a,b){
    if(a.indexOf('x-y')!==0) return false;
    var y = yMig(), v = b && b.getAttribute('data-v'), id = b && b.getAttribute('data-id'), val = function(i){ var e = document.getElementById(i); return e ? e.value.trim() : ''; };
    if(a==='x-ysent'){ if(v){ y.sent[v] = gK(gToday()); var p = v.split(':'); if(p[0]==='rev'){ var m = gFind('members',p[1]); if(m) m.revAsk = gK(gToday()); } gSave(); setTimeout(gRender,600); } return false; }
    if(a==='x-yupi'){ var u = val('y-upi').replace(/\s+/g,''); if(u && !/^[\w.\-]{2,64}@[a-zA-Z][\w]{1,64}$/.test(u)){ toast('That UPI ID does not look right. It looks like name@bank.'); return true; } y.upi = u; y.payee = val('y-payee').slice(0,40); gSave(); gRender(); toast(u?'UPI ID saved. Fee messages now carry a pay link.':'UPI ID removed.'); return true; }
    if(a==='x-yamt'){ gS.yAmt = Math.max(0,Math.round(+val('y-amt')||0)); gRender(); return true; }
    if(a==='x-yrefd'){ y.refDays = Math.max(0,Math.min(90,Math.round(+val('y-refd')||0))); gSave(); toast('Saved.'); gRender(); return true; }
    if(a==='x-yrev'){ var r = val('y-rev'); if(r && !/^https:\/\//.test(r)){ toast('Paste the full link starting with https://'); return true; } y.review = r; gSave(); gRender(); toast('Review link saved.'); return true; }
    if(a==='x-yref'){ var m2 = gFind('members',id); if(m2){ var nv = val('y-ref-'+id); if(nv!==(m2.ref||'')){ m2.ref = nv; m2.refR = false; } gSave(); gRender(); toast('Saved.'); } return true; }
    if(a==='x-yreward'){ var m3 = gFind('members',id), r3 = m3 && gFind('members',m3.ref); if(m3 && r3){ if(gOk(r3.next)){ var dt = gD(r3.next); dt.setDate(dt.getDate()+y.refDays); r3.next = gK(dt); } m3.refR = true; gSave(); gRender(); toast(r3.name+' gets '+y.refDays+' free days'+(gOk(r3.next)?': next fee date is now '+gFmt(r3.next):'')+'.'); } return true; }
    if(a==='x-ysigclr'){ var c = document.getElementById('y-sig'); if(c){ c.getContext('2d').clearRect(0,0,c.width,c.height); YSIG.drawn = false; } var o = document.querySelector('.ysigold'); if(o) o.remove(); var mm = gFind('members',(gS.ov||{}).id); if(mm && mm.decl) mm.decl.sig = ''; return true; }
    if(a==='x-ydeclprint'){ yDeclPrint(id); return true; }
    if(a==='x-ypk'){ YPT.t1 = val('y-pt1'); YPT.t2 = val('y-pt2'); if(YPT.kind!==v){ YPT.t1 = ''; YPT.t2 = ''; } YPT.kind = v; gRender(); return true; }
    if(a==='x-ypth'){ YPT.t1 = val('y-pt1'); YPT.t2 = val('y-pt2'); YPT.theme = v; gRender(); return true; }
    if(a==='x-ypup'){ YPT.t1 = val('y-pt1'); YPT.t2 = val('y-pt2'); yPostDraw(); return true; }
    if(a==='x-ypdl'){ YPT.t1 = val('y-pt1'); YPT.t2 = val('y-pt2'); yPostDraw(); setTimeout(function(){ var c2 = document.getElementById('y-post'); if(!c2) return; c2.toBlob(function(bl){ var f = null; try{ f = new File([bl],'kdn-post.png',{type:'image/png'}); }catch(e){} if(f && navigator.canShare && navigator.canShare({files:[f]})){ navigator.share({files:[f]}).catch(function(){}); return; } var u2 = URL.createObjectURL(bl), l = document.createElement('a'); l.href = u2; l.download = (G.gym.name||'gym').replace(/\W+/g,'-').toLowerCase()+'-post.png'; document.body.appendChild(l); l.click(); l.remove(); setTimeout(function(){ URL.revokeObjectURL(u2); },4000); },'image/png'); },120); return true; }
    if(a==='x-ybr'){ yBrSwitch(v||''); return true; }
    if(a==='x-ybrnew'){ var n = val('y-brn').slice(0,40); if(!n){ toast('Enter the branch name.'); return true; } var list = yBrList(); if(list.length>=9){ toast('Up to 10 branches.'); return true; } var nid = 'b'+Date.now().toString(36); list.push({id:nid,name:n}); try{ localStorage.setItem('kdn.gym.branches',JSON.stringify(list)); }catch(e){} toast('Set up '+n+' now. Switch back any time from Branches.'); yBrSwitch(nid); return true; }
    return false;
  }
  document.addEventListener('change',function(e){
    var t = e.target; if(!t || t.id!=='y-pimg' || !t.files || !t.files[0]) return;
    var fr = new FileReader(); fr.onload = function(){ var im = new Image(); im.onload = function(){ YPT.img = im; var a = document.getElementById('y-pt1'), b = document.getElementById('y-pt2'); if(a) YPT.t1 = a.value.trim(); if(b) YPT.t2 = b.value.trim(); gRender(); }; im.src = fr.result; }; fr.readAsDataURL(t.files[0]);
  });
