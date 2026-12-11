  /* ---------- Google Ads helper: the owner runs their own Google ad, step by step ---------- */
  var ADSTEPS = ['Google Maps listing','Your ad text','Area and budget','Where people land','Create the ad on Google','After it goes live'];
  function adSt(){ var g = G.gym; if(!g.ads) g.ads = {step:0, km:3, bud:300, offer:'', area:''}; return g.ads; }
  function adArea(){
    var a = adSt(); if(a.area) return a.area;
    var parts = String(G.gym.address||'').split(/[,\n]/).map(function(x){ return x.trim(); }).filter(function(x){ return x && !/^\d+$/.test(x) && !/building|house|flat|floor|plot|shop|no\.|near/i.test(x); });
    return parts.length ? parts[Math.max(0,parts.length-2)] : '';
  }
  function adCheapest(){
    var best = null;
    gPlansList().forEach(function(p){ if(p.price>0 && p.months>0){ var pm = Math.round(p.price/p.months); if(best===null || pm<best) best = pm; } });
    return best;
  }
  function adCut(s,n){ s = String(s).replace(/\s+/g,' ').trim(); if(s.length<=n) return s; s = s.slice(0,n); var i = s.lastIndexOf(' '); return (i>n*0.6 ? s.slice(0,i) : s).replace(/[,·\-–]+$/,'').trim(); }
  function adText(){
    var g = G.gym, a = adSt(), nm = g.name||'Our gym', ar = adArea(), off = (a.offer||'').trim(), pm = adCheapest();
    var H = [], D = [], K = [];
    var push = function(L,s,n){ s = adCut(s,n); if(s && L.indexOf(s)<0) L.push(s); };
    push(H,nm,30);
    if(ar) push(H,'Gym in '+ar,30);
    push(H,off || 'Free Trial Session',30);
    if(pm) push(H,'Plans from ₹'+pm.toLocaleString('en-IN')+'/month',30);
    push(H,'Expert Trainers, Modern Gym',30);
    push(H,'Join Today, Start Tomorrow',30);
    if(g.tag) push(H,g.tag,30);
    push(H,'Weight Loss and Muscle Gain',30);
    push(D,nm+(ar?' in '+ar:'')+'. Modern equipment, certified trainers and diet guidance. '+(off||'Book a free trial today.'),90);
    push(D,(pm?'Membership plans from ₹'+pm.toLocaleString('en-IN')+' a month. ':'')+'Weight loss, muscle gain and fitness for men and women.',90);
    push(D,'Call or WhatsApp us now'+(ar?' and visit our gym in '+ar:'')+'. Friendly staff, clean space, flexible timings.',90);
    var base = ['gym','gym near me','fitness centre','gym membership','weight loss gym','unisex gym','personal trainer','gym fees'];
    base.forEach(function(k){ K.push(k); if(ar && /gym|fitness|trainer/.test(k) && k!=='gym near me') K.push(k+' in '+ar.toLowerCase()); });
    if(ar) K.push('gym near '+ar.toLowerCase());
    return {h:H.slice(0,8), d:D, k:K.slice(0,14)};
  }
  function adLink(){
    if(G.gym.site) return 'https://kdnfitness.com/'+G.gym.site;
    var p = String(G.gym.phone||'').replace(/\D/g,''); if(p.length===10) p = '91'+p;
    return p ? 'https://wa.me/'+p : '';
  }
  function adCopyRow(t,lim){ return '<div class="adrow"><span>'+esc(t)+(lim?'<i>'+t.length+'/'+lim+'</i>':'')+'</span><button type="button" class="adcp" data-g="x-adcopy" data-v="'+esc(t)+'" aria-label="Copy">Copy</button></div>'; }
  function zAdsHtml(){
    var a = adSt(), g = G.gym, s = Math.max(0,Math.min(ADSTEPS.length-1,a.step|0));
    var h = '<div class="ghead2"><h3>Google Ads</h3><p>Show your gym on Google when people nearby search for a gym. Follow the steps: KDN writes the ad for you, and you run it from your own Google account.</p></div>';
    h += '<div class="adsteps">'+ADSTEPS.map(function(t,i){ return '<button type="button" class="adst'+(i===s?' on':'')+(i<s?' done':'')+'" data-g="x-adstep" data-v="'+i+'"><b>'+(i<s?'✓':(i+1))+'</b><span>'+t+'</span></button>'; }).join('')+'</div>';
    h += '<div class="gcard dark adc"><small class="adk">Step '+(s+1)+' of '+ADSTEPS.length+'</small><h4>'+ADSTEPS[s]+'</h4>';
    var addr = [g.name, g.address, g.phone].filter(Boolean).join('\n');
    if(s===0){
      h += '<p class="ghint">Do this first, it is free. A Google Business Profile puts your gym on Google Maps and in “gym near me” searches, with your photos, timings and reviews. Your ads also work better with it.</p>';
      h += '<ol class="adol"><li>Tap <b>Open Google Business</b> and sign in with your Google account.</li><li>Business name: <b>'+esc(g.name||'')+'</b>. Category: <b>Gym</b>.</li><li>Add your address, phone and website (copy them below).</li><li>Google sends a verification code (by call, SMS, video or post). Enter it to go live.</li><li>Add 10 or more photos and ask happy members for reviews.</li></ol>';
      h += (g.name?adCopyRow(g.name):'')+(g.address?adCopyRow(String(g.address).replace(/\s*\n\s*/g,', ')):'')+(g.phone?adCopyRow(String(g.phone)):'')+(adLink()?adCopyRow(adLink()):'');
      h += '<a class="gbtn gold wide" href="https://business.google.com/create" target="_blank" rel="noopener">Open Google Business</a>';
      h += '<button type="button" class="gbtn ghost wide" data-g="x-adstep" data-v="1">I already have it, next</button>';
    } else if(s===1){
      var t = adText();
      h += '<label class="gl" for="ad-area">Your area <small>(people search with it)</small></label><input class="gin" id="ad-area" maxlength="30" placeholder="Ashok Vihar" value="'+esc(adArea())+'">';
      h += '<label class="gl" for="ad-off">Your offer <small>(optional)</small></label><input class="gin" id="ad-off" maxlength="30" placeholder="Free 3-day trial" value="'+esc(a.offer||'')+'">';
      h += '<button type="button" class="gbtn ghost wide" data-g="x-adtext">Update ad text</button>';
      h += '<h5 class="adh">Headlines <small>(up to 30 letters each)</small></h5>'+t.h.map(function(x){ return adCopyRow(x,30); }).join('');
      h += '<h5 class="adh">Descriptions <small>(up to 90 letters each)</small></h5>'+t.d.map(function(x){ return adCopyRow(x,90); }).join('');
      h += '<h5 class="adh">Keywords</h5><p class="adkw">'+t.k.map(esc).join(', ')+'</p>'+adCopyRow(t.k.join(', '));
      h += '<button type="button" class="gbtn gold wide" data-g="x-adall">Copy everything</button>';
    } else if(s===2){
      h += '<p class="ghint">Most members come from within a few kilometres. Start small, see what works for a week, then increase.</p>';
      h += '<h5 class="adh">Show my ad within</h5><div class="adchips">'+[2,3,5,8].map(function(k){ return '<button type="button" class="'+(a.km===k?'on':'')+'" data-g="x-adkm" data-v="'+k+'">'+k+' km</button>'; }).join('')+'</div>';
      h += '<h5 class="adh">Spend per day</h5><div class="adchips">'+[150,300,500,1000].map(function(k){ return '<button type="button" class="'+(a.bud===k?'on':'')+'" data-g="x-adbud" data-v="'+k+'">₹'+k.toLocaleString('en-IN')+'</button>'; }).join('')+'</div>';
      h += '<div class="adsum"><b>About ₹'+(a.bud*30).toLocaleString('en-IN')+' a month</b><span>'+a.km+' km around '+esc(adArea()||'your gym')+'. Google never charges more than your daily limit on average, and you can pause any time.</span></div>';
      h += '<p class="ghint">Tip: run the ad from 6 am to 10 pm only, and pick “Calls” or “Website visits” as the goal. You will set both on Google in step 5.</p>';
    } else if(s===3){
      var L = adLink();
      h += '<p class="ghint">When someone taps your ad, this is where they go. Your KDN gym website is best: it shows your plans and photos and sends free trial requests straight to this app.</p>';
      if(L) h += adCopyRow(L);
      if(!g.site) h += '<button type="button" class="gbtn gold wide" data-g="tab" data-t="site">Make my gym website</button><p class="ghint">No website yet? The ad can also open WhatsApp chat with you (link above), or just show your phone number as a call button.</p>';
      else h += '<a class="gbtn ghost wide" href="'+esc(L)+'" target="_blank" rel="noopener">Check my page</a>';
    } else if(s===4){
      h += '<ol class="adol"><li>Tap <b>Open Google Ads</b> and sign in with the same Google account. Choose <b>Smart campaign</b> or the simple setup if Google asks (not Expert mode).</li><li>Goal: <b>Get more calls</b> or <b>Get more website visits</b>.</li><li>Business: pick your Google Business Profile from step 1.</li><li>Website: paste the link from step 4.</li><li>Ad: paste the headlines and descriptions from step 2.</li><li>Keywords or “search themes”: paste the keywords from step 2.</li><li>Location: your gym address, radius <b>'+a.km+' km</b>.</li><li>Budget: <b>₹'+a.bud.toLocaleString('en-IN')+' a day</b>.</li><li>Add your payment method and publish. Google reviews new ads, usually within a day.</li></ol>';
      h += '<button type="button" class="gbtn ghost wide" data-g="x-adall">Copy my ad text again</button>';
      h += '<a class="gbtn gold wide" href="https://ads.google.com/home/" target="_blank" rel="noopener">Open Google Ads</a>';
      h += '<p class="ghint">You pay Google directly. KDN never sees your Google account or card.</p>';
    } else {
      h += '<ol class="adol"><li>Answer every call and WhatsApp quickly. New enquiries from your website show up in <b>Enquiries</b>.</li><li>After 7 days, open Google Ads and look at clicks and calls. Keep the headlines that get clicks and remove the rest.</li><li>If calls are few, try a stronger offer (free trial, joining fee waived) or a bigger area.</li><li>Ask every new member: “How did you find us?” and note it.</li></ol>';
      h += '<button type="button" class="gbtn gold wide" data-g="tab" data-t="leads">Open Enquiries</button>';
    }
    h += '<div class="adnav">'+(s>0?'<button type="button" class="gbtn ghost" data-g="x-adstep" data-v="'+(s-1)+'">Back</button>':'<span></span>')+(s<ADSTEPS.length-1?'<button type="button" class="gbtn gold" data-g="x-adstep" data-v="'+(s+1)+'">Next</button>':'<button type="button" class="gbtn gold" data-g="x-adstep" data-v="0">Start again</button>')+'</div></div>';
    return h;
  }
  function adAct(a,b){
    if(a.indexOf('x-ad')!==0) return false;
    var st = adSt(), v = b && b.getAttribute('data-v');
    var keep = function(){ var e1 = document.getElementById('ad-area'), e2 = document.getElementById('ad-off'); if(e1) st.area = e1.value.trim().slice(0,30); if(e2) st.offer = e2.value.trim().slice(0,30); };
    if(a==='x-adstep'){ keep(); st.step = +v||0; gSave(); gRender(); try{ window.scrollTo(0,0); }catch(e){} return true; }
    if(a==='x-adtext'){ keep(); gSave(); gRender(); toast('Ad text updated.'); return true; }
    if(a==='x-adkm'){ st.km = +v; gSave(); gRender(); return true; }
    if(a==='x-adbud'){ st.bud = +v; gSave(); gRender(); return true; }
    if(a==='x-adcopy'){ adCopy(v||''); return true; }
    if(a==='x-adall'){ keep(); var t = adText(); adCopy('HEADLINES\n'+t.h.join('\n')+'\n\nDESCRIPTIONS\n'+t.d.join('\n')+'\n\nKEYWORDS\n'+t.k.join(', ')+(adLink()?'\n\nLINK\n'+adLink():'')); return true; }
    return false;
  }
  function adCopy(t){ var done = function(){ toast('Copied.'); }; if(navigator.clipboard && navigator.clipboard.writeText){ navigator.clipboard.writeText(t).then(done,function(){ kCopyOld(t,done); }); } else kCopyOld(t,done); }
