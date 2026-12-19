  /* ==== Gym full card (phone home): "Edit full card" opens the card full screen ====
     The owner edits the gym details, plans and fees, can add a member's name and a message,
     and Share on WhatsApp sends the whole card as a picture with the same details as text. ==== */
  var GC = {to:'', msg:''};
  function gcEditBtn(){
    return '<button type="button" class="gqt-edit" data-g="x-open" data-p="gcard"><span class="gqe-ic" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="3" y="5" width="13" height="14" rx="2.5"/><path d="M6.5 9.5h6M6.5 13h4"/><path d="M14.5 17.5l1-3.5 5-5a1.5 1.5 0 0 1 2.1 2.1l-5 5z"/></svg></span><span class="gqe-t">Edit full card</span><s class="gqe-st" aria-hidden="true"><em>\u2726</em><em>\u2727</em><em>\u2726</em><em>\u2727</em><em>\u2726</em></s></button>';
  }
  /* the card's details: from the form while the popup is open, otherwise from the saved gym */
  function gcData(fromForm){
    var g = G.gym, v = function(id,d){ var e = document.getElementById(id); return e ? e.value.trim() : d; };
    var d = {name:g.name||'', address:String(g.address||'').replace(/\s*\n\s*/g,', '), phone:g.phone||'', phone2:g.phone2||'', email:g.email||'', hours:g.hours||'', site:g.site||''};
    var plans = gPlansList().map(function(p){ return {id:p.id, name:p.name, months:p.months, price:p.price||0}; });
    if(fromForm && document.getElementById('gc-name')){
      d.name = v('gc-name',d.name); d.address = v('gc-adr',d.address); d.phone = v('gc-ph',d.phone); d.phone2 = v('gc-ph2',d.phone2); d.email = v('gc-em',d.email); d.hours = v('gc-hrs',d.hours);
      plans = Array.prototype.map.call(document.querySelectorAll('.gc-pl'),function(r){ var q = function(c){ var e = r.querySelector(c); return e ? e.value.trim() : ''; }; return {id:r.getAttribute('data-id')||gId(), name:q('.gc-pn'), months:Math.max(1,Math.min(36,parseInt(q('.gc-pm'),10)||1)), price:Math.max(0,Math.round(parseFloat(q('.gc-pp'))||0))}; }).filter(function(p){ return p.name; });
      GC.to = v('gc-to',GC.to); GC.msg = v('gc-msg',GC.msg);
    }
    d.plans = plans; d.offers = (G.offers||[]).filter(function(o){ return typeof gOfferOn==='function' && gOfferOn(o); });
    return d;
  }
  function gcPlanLine(p){ return p.name+(p.price ? ' \u2014 '+gMoney(p.price) : ''); }
  function gcText(d){
    var L = [];
    if(GC.to) L.push('Hi '+GC.to+','); if(GC.msg) L.push(GC.msg); if(GC.to || GC.msg) L.push('');
    L.push('*'+(d.name||'Our gym')+'*');
    if(d.address) L.push('\uD83D\uDCCD '+d.address);
    if(d.phone || d.phone2) L.push('\uD83D\uDCDE '+[d.phone,d.phone2].filter(Boolean).join(', '));
    if(d.email) L.push('\u2709\uFE0F '+d.email);
    if(d.hours) L.push('\uD83D\uDD52 '+d.hours);
    var pl = d.plans.filter(function(p){ return p.price; });
    if(pl.length){ L.push(''); L.push('*Membership plans*'); pl.forEach(function(p){ L.push('\u2022 '+gcPlanLine(p)); }); }
    if(d.offers.length){ L.push(''); d.offers.forEach(function(o){ L.push('\uD83C\uDF81 '+o.name+' ('+gOfferTxt(o)+')'); }); }
    if(d.site) L.push('', '\uD83C\uDF10 kdnfitness.com/'+d.site);
    return L.join('\n');
  }
  function gcPrevHtml(d){
    var ic = function(p){ return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+p+'"/></svg>'; };
    var pl = d.plans.filter(function(p){ return p.price; });
    return '<div class="gc-card"><i class="gc-db" aria-hidden="true"></i>'+((GC.to||GC.msg)?'<p class="gc-hi">'+(GC.to?'Hi '+esc(GC.to)+(GC.msg?',':''):'')+(GC.msg?' '+esc(GC.msg):'')+'</p>':'')
      +'<h3 class="gc-nm"><i aria-hidden="true"></i><b>'+esc(d.name||'Your gym')+'</b><i aria-hidden="true"></i></h3>'
      +'<div class="gc-rows">'+(d.address?'<span>'+ic('M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5')+'<b>'+esc(d.address)+'</b></span>':'')
      +((d.phone||d.phone2)?'<span>'+ic('M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2')+'<b>'+esc([d.phone,d.phone2].filter(Boolean).join('  \u2022  '))+'</b></span>':'')
      +(d.email?'<span>'+ic('M3 6h18v12H3zM3 7l9 6 9-6')+'<b>'+esc(d.email)+'</b></span>':'')
      +(d.hours?'<span>'+ic('M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2')+'<b>'+esc(d.hours)+'</b></span>':'')+'</div>'
      +(pl.length?'<div class="gc-pls"><small>Membership plans</small>'+pl.map(function(p){ return '<div><span>'+esc(p.name)+'</span><b>'+gMoney(p.price)+'</b></div>'; }).join('')+'</div>':'<p class="gc-nopl">Add your plan prices below. They show here and go in the WhatsApp card.</p>')
      +(d.offers.length?'<div class="gc-off">'+d.offers.map(function(o){ return '<span>\uD83C\uDF81 '+esc(o.name)+' \u00b7 '+esc(gOfferTxt(o))+'</span>'; }).join('')+'</div>':'')
      +'<img class="gc-kdn" src="assets/kdn-logo-240.webp" alt="KDN" width="240" height="80"></div>';
  }
  function gCardHtml(){
    var d = gcData(false), g = G.gym;
    var f = function(l,id,val,type,ph,extra){ return '<label class="gl" for="'+id+'">'+l+'</label><input class="gin" id="'+id+'" type="'+(type||'text')+'" value="'+esc(val||'')+'"'+(ph?' placeholder="'+esc(ph)+'"':'')+' '+(extra||'')+' autocomplete="off">'; };
    var h = gXHead('Your full card')+'<div class="govb gcpage"><div id="gc-prev">'+gcPrevHtml(d)+'</div>';
    h += '<div class="gcard dark"><h4>Send to someone (optional)</h4>'+f('Their name','gc-to',GC.to,'text','For example, Aarav','maxlength="40"')+'<label class="gl" for="gc-msg">Message on top</label><textarea class="gin" id="gc-msg" rows="2" maxlength="200" placeholder="For example, Welcome! Here are our plans.">'+esc(GC.msg)+'</textarea></div>';
    h += '<div class="gcard dark"><h4>Gym details</h4>'+f('Gym name','gc-name',d.name,'text','','maxlength="60"')+f('Address','gc-adr',d.address,'text','Building, street, area, city','maxlength="160"')+'<div class="gtwo">'+f('Phone','gc-ph',d.phone,'tel','','inputmode="tel" maxlength="16"')+f('Second phone','gc-ph2',d.phone2,'tel','Optional','inputmode="tel" maxlength="16"')+'</div>'+f('Email','gc-em',d.email,'email','Optional','maxlength="80"')+f('Timings','gc-hrs',d.hours,'text','For example, 5 am to 11 pm','maxlength="60"')+'</div>';
    h += '<div class="gcard dark"><div class="grh"><h4>Plans and fees</h4><button type="button" class="glink" data-g="x-gcadd">+ Add a plan</button></div><div class="gc-plh"><span>Plan</span><span>Months</span><span>Fee (₹)</span></div><div id="gc-pls">'+d.plans.map(gcPlRow).join('')+'</div><p class="ghint">Plans with a fee show on the card. These are the same plans you pick when adding a member.</p></div>';
    h += '<div class="gc-acts"><button type="button" class="gbtn ghost" data-g="x-gcsave">Save card</button><button type="button" class="gbtn gold gc-wa" data-g="x-cshare" data-f="1"><svg viewBox="0 0 24 24" class="gbi" aria-hidden="true"><path d="M4 20l1.3-4A8 8 0 1 1 8 18.7zM9 9.5c0 3 2.5 5.5 5.5 5.5l1.2-1.4-2-1-1 .9a4 4 0 0 1-2.2-2.2l.9-1-1-2z"/></svg>Share on WhatsApp</button></div>';
    return h+'</div>';
  }
  function gcPlRow(p){ return '<div class="gc-pl" data-id="'+esc(p.id)+'"><input class="gin gc-pn" value="'+esc(p.name)+'" maxlength="40" aria-label="Plan name" placeholder="Plan name"><input class="gin gc-pm" type="number" inputmode="numeric" min="1" max="36" value="'+(p.months||1)+'" aria-label="Months"><input class="gin gc-pp" type="number" inputmode="numeric" min="0" value="'+(p.price||'')+'" aria-label="Fee in rupees" placeholder="0"><button type="button" class="gc-px" data-g="x-gcdel" aria-label="Remove '+esc(p.name||'plan')+'">\u00d7</button></div>'; }
  function gcPaint(){ var p = document.getElementById('gc-prev'); if(p) p.innerHTML = gcPrevHtml(gcData(true)); }
  document.addEventListener('input',function(e){ var t = e.target; if(t && t.closest && t.closest('.gcpage')){ clearTimeout(gcPaint.t); gcPaint.t = setTimeout(gcPaint,120); } });
  function gcSave(quiet){
    var d = gcData(true), g = G.gym;
    if(!d.name){ toast('Write the gym name.'); return false; }
    g.name = d.name.slice(0,60); g.address = d.address; g.phone = d.phone; g.phone2 = d.phone2; g.email = d.email; g.hours = d.hours;
    G.plans = d.plans.map(function(p){ return {id:p.id, name:p.name.slice(0,40), months:p.months, price:p.price}; });
    gSave(); if(!quiet) toast('Card saved.');
    return true;
  }
  /* the picture that goes on WhatsApp: the whole card, 1080 x 1350 */
  function gcDraw(d){
    var W = 1080, c = document.createElement('canvas'), x = c.getContext('2d'), pl = d.plans.filter(function(p){ return p.price; });
    var lines = [], hi = (GC.to||GC.msg) ? ((GC.to?'Hi '+GC.to+(GC.msg?',':''):'')+(GC.msg?' '+GC.msg:'')) : '';
    var H = 1350; c.width = W; c.height = H;
    var gr = x.createLinearGradient(0,0,W,H); gr.addColorStop(0,'#1C1508'); gr.addColorStop(.5,'#0E1524'); gr.addColorStop(1,'#070B14'); x.fillStyle = gr; x.fillRect(0,0,W,H);
    var glow = x.createRadialGradient(W*.8,H*.12,10,W*.8,H*.12,620); glow.addColorStop(0,'rgba(242,212,138,.22)'); glow.addColorStop(1,'rgba(242,212,138,0)'); x.fillStyle = glow; x.fillRect(0,0,W,H);
    x.strokeStyle = 'rgba(232,190,92,.75)'; x.lineWidth = 4; var r = 48; x.beginPath(); x.moveTo(36+r,36); x.arcTo(W-36,36,W-36,H-36,r); x.arcTo(W-36,H-36,36,H-36,r); x.arcTo(36,H-36,36,36,r); x.arcTo(36,36,W-36,36,r); x.closePath(); x.stroke();
    var F = function(w,s,fam){ return w+' '+s+'px '+(fam||'"DM Sans", system-ui, sans-serif'); };
    var wrap = function(t,maxW){ var ws = String(t).split(' '), out = [], cur = ''; ws.forEach(function(w){ var tt = cur ? cur+' '+w : w; if(x.measureText(tt).width > maxW && cur){ out.push(cur); cur = w; } else cur = tt; }); if(cur) out.push(cur); return out; };
    var y = 130;
    if(hi){ x.font = F('500',38); x.fillStyle = '#E9CF9C'; wrap(hi,900).slice(0,3).forEach(function(l){ x.fillText(l,90,y); y += 52; }); y += 30; }
    /* gym name, gold, with dumbbells */
    var nm = String(d.name||'Our gym').toUpperCase(), ns = 84; x.font = F('800',ns,'"Bricolage Grotesque", "DM Sans", sans-serif'); while(x.measureText(nm).width > 760 && ns > 44){ ns -= 4; x.font = F('800',ns,'"Bricolage Grotesque", "DM Sans", sans-serif'); }
    var ng = x.createLinearGradient(0,y-ns,0,y+10); ng.addColorStop(0,'#FBE9B4'); ng.addColorStop(.55,'#E2B65A'); ng.addColorStop(1,'#B8892E'); x.fillStyle = ng; x.textAlign = 'center'; x.fillText(nm,W/2,y+ns*.35); x.textAlign = 'left';
    var nw = x.measureText(nm).width, db = function(cx,cy){ x.fillStyle = '#E2B65A'; x.fillRect(cx-22,cy-4,44,8); x.fillRect(cx-30,cy-16,10,32); x.fillRect(cx+20,cy-16,10,32); };
    db(W/2-nw/2-60,y+ns*.35-ns*.3); db(W/2+nw/2+60,y+ns*.35-ns*.3);
    y += ns*.35+40; var ul = x.createLinearGradient(W/2-260,0,W/2+260,0); ul.addColorStop(0,'rgba(232,190,92,0)'); ul.addColorStop(.5,'#E8BE5C'); ul.addColorStop(1,'rgba(232,190,92,0)'); x.fillStyle = ul; x.fillRect(W/2-260,y,520,3); y += 80;
    var row = function(sym,t){ if(!t) return; x.fillStyle = 'rgba(242,212,138,.14)'; x.beginPath(); x.arc(118,y-14,30,0,Math.PI*2); x.fill(); x.strokeStyle = 'rgba(242,212,138,.6)'; x.lineWidth = 2; x.stroke(); x.fillStyle = '#F2D48A'; x.font = F('700',28); x.textAlign = 'center'; x.fillText(sym,118,y-4); x.textAlign = 'left'; x.fillStyle = '#FFFFFF'; x.font = F('600',36); var ls = wrap(t,800).slice(0,2); ls.forEach(function(l,i){ x.fillText(l,172,y+i*46); }); y += 46*ls.length+34; };
    row('\u2302',d.address); row('\u260E',[d.phone,d.phone2].filter(Boolean).join('   \u2022   ')); row('@',d.email); row('\u25F7',d.hours);
    if(pl.length){
      y += 10; x.fillStyle = '#F2D48A'; x.font = F('800',30); x.fillText('MEMBERSHIP PLANS',90,y); y += 30;
      var bh = Math.min(pl.length,6)*78+24; x.fillStyle = 'rgba(255,255,255,.06)'; x.strokeStyle = 'rgba(242,212,138,.35)'; x.lineWidth = 2; x.beginPath(); x.moveTo(110,y); x.arcTo(W-90,y,W-90,y+bh,28); x.arcTo(W-90,y+bh,90,y+bh,28); x.arcTo(90,y+bh,90,y,28); x.arcTo(90,y,W-90,y,28); x.closePath(); x.fill(); x.stroke();
      y += 62; pl.slice(0,6).forEach(function(p,i){ x.fillStyle = '#FFFFFF'; x.font = F('600',36); x.fillText(p.name.length>28?p.name.slice(0,27)+'\u2026':p.name,130,y); x.fillStyle = '#F2D48A'; x.font = F('800',40); x.textAlign = 'right'; x.fillText(gMoney(p.price),W-130,y); x.textAlign = 'left'; if(i<Math.min(pl.length,6)-1){ x.fillStyle = 'rgba(255,255,255,.08)'; x.fillRect(130,y+26,W-260,2); } y += 78; });
      y += 10;
    }
    if(d.offers.length){ y += 30; x.fillStyle = '#FBE9B4'; x.font = F('700',34); d.offers.slice(0,2).forEach(function(o){ x.fillText('\u2605 '+o.name+' \u00b7 '+gOfferTxt(o),90,y); y += 50; }); }
    /* sparkles and footer */
    x.fillStyle = 'rgba(242,212,138,.8)'; [[160,90,10],[930,190,14],[980,640,9],[70,700,8],[880,1050,11]].forEach(function(s){ x.font = F('400',s[2]*3); x.fillText('\u2726',s[0],s[1]); });
    x.fillStyle = 'rgba(255,255,255,.6)'; x.font = F('600',26); x.fillText(d.site ? 'kdnfitness.com/'+d.site : 'Made with KDN Gym Manager',90,H-80);
    return new Promise(function(res){
      var logo = new Image(); logo.onload = function(){ try{ x.drawImage(logo,W-90-150,H-125,150,50); }catch(e){} c.toBlob(res,'image/png'); }; logo.onerror = function(){ c.toBlob(res,'image/png'); }; logo.src = 'assets/kdn-logo-240.webp';
    });
  }
  function gcShare(fromForm){
    if(fromForm && !gcSave(true)) return;
    var keep = GC; if(!fromForm) GC = {to:'', msg:''};   /* the home card's button sends the card without a name */
    var d = gcData(fromForm), txt = gcText(d), drawn = gcDraw(d); GC = keep;
    var fn = (String(d.name||'gym').replace(/[^A-Za-z0-9]+/g,'-').replace(/^-|-$/g,'')||'gym')+'-card.png';
    var link = function(){ var w = window.open('https://wa.me/?text='+encodeURIComponent(txt),'_blank','noopener'); if(!w) location.href = 'https://wa.me/?text='+encodeURIComponent(txt); };
    drawn.then(function(blob){
      if(!blob){ link(); return; }
      if(/[?&]pvcard=1/.test(location.search) && /\.pages\.dev$/.test(location.hostname)){   /* test copy only: show the picture and the text instead of sharing */
        var ov = document.createElement('div'); ov.className = 'gc-test'; ov.innerHTML = '<img alt="Card picture" src="'+URL.createObjectURL(blob)+'"><pre>'+esc(txt)+'</pre>'; ov.addEventListener('click',function(){ ov.remove(); }); document.body.appendChild(ov); return;
      }
      if(typeof NATIVE!=='undefined' && NATIVE && typeof NP!=='undefined' && NP.Filesystem && NP.Share){
        nBlobB64(blob).then(function(b64){ return NP.Filesystem.writeFile({path:fn,data:b64,directory:'CACHE'}); }).then(function(r){ return NP.Share.share({title:d.name, text:txt, files:[r.uri], dialogTitle:'Share on WhatsApp'}); }).catch(function(e){ if(!/cancel/i.test(String(e && (e.message||e)))) link(); });
        return;
      }
      try{ var f = new File([blob],fn,{type:'image/png'}); if(navigator.canShare && navigator.canShare({files:[f]})){ navigator.share({files:[f], text:txt, title:d.name}).catch(function(e){ if(e && e.name!=='AbortError') link(); }); return; } }catch(e){}
      link();
    });
  }
  function gcAct(a,b){
    if(a==='x-cshare'){ gcShare(gS.ov && gS.ov.page==='gcard'); return true; }
    if(a==='x-gcsave'){ if(gcSave(false)){ gS.ov = null; gRender(); } return true; }
    if(a==='x-gcadd'){ var box = document.getElementById('gc-pls'); if(box){ box.insertAdjacentHTML('beforeend',gcPlRow({id:gId(),name:'',months:1,price:''})); var n = box.lastElementChild && box.lastElementChild.querySelector('.gc-pn'); if(n) n.focus(); } return true; }
    if(a==='x-gcdel'){ var rw = b.closest('.gc-pl'); if(rw) rw.remove(); gcPaint(); return true; }
    return false;
  }
