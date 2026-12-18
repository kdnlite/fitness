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
    var fit = function(list){ for(var q=0;q<list.length;q++) if(list[q].length<=90) return list[q]; return adCut(list[list.length-1],90); };
    var o2 = off ? ' '+off.replace(/[.!]+$/,'')+'.' : ' Free trial today.';
    push(D,fit([nm+(ar?' in '+ar:'')+'. Modern gym, expert trainers.'+o2, nm+'. Modern gym, expert trainers.'+o2, 'Modern gym, expert trainers.'+o2]),90);
    push(D,fit([(pm?'Plans from ₹'+pm.toLocaleString('en-IN')+'/month. ':'')+'Weight loss and muscle gain for men and women.', 'Weight loss and muscle gain for men and women.']),90);
    push(D,fit(['Call or WhatsApp now'+(ar?' and visit us in '+ar:'')+'. Clean gym, friendly staff.', 'Call or WhatsApp now. Clean gym, friendly staff, flexible timings.']),90);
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
  function adGuideHtml(){
    var a = adSt(), g = G.gym, s = Math.max(0,Math.min(ADSTEPS.length-1,a.step|0));
    var h = '';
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
    if(gaAct(a,b)) return true;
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

  /* ---------- Run the ad from the app (owner's own Google Ads account, owner pays Google) ---------- */
  var GAPI = (window.Capacitor || !/^https?:$/.test(location.protocol) ? 'https://kdnfitness.com' : '') + '/api/public/gads';
  var GA = {st:null, busy:false, err:'', rep:null, poll:0, loading:false};
  Object.defineProperty(GA,'imgs',{get:function(){ var a = adSt(); if(!a.imgs) a.imgs = []; return a.imgs; }, set:function(v){ adSt().imgs = v; gSave(); }});
  function gaPost(body){ if(PV) return Promise.resolve({ok:false,preview:1}); body.code = G.gym.code; body.key = jKey(); return fetch(GAPI,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}).then(function(r){ return r.json(); }); }
  function gaLoad(force){
    if(GA.loading || (!force && GA.st)) return; if(!G.gym.code) return;
    GA.loading = true;
    gaPost({a:'status'}).then(function(r){ GA.loading = false; GA.st = r; if(r.ok && r.camp) gaReport(); if(gS.tab==='gads') gRender(); })
      .catch(function(){ GA.loading = false; GA.st = {ok:false, error:'No internet. Connect and try again.'}; if(gS.tab==='gads') gRender(); });
  }
  function gaReport(){ gaPost({a:'report'}).then(function(r){ GA.rep = r; if(gS.tab==='gads') gRender(); }).catch(function(){}); }
  function adForm(){
    var a = adSt(); if(!a.f){ var t = adText(); var ad0 = String(G.gym.address||''), pin0 = (ad0.match(/\b\d{6}\b/)||[''])[0], segs = ad0.replace(/\b\d{6}\b/g,'').split(/[,\n]/).map(function(x){ return x.trim(); }).filter(function(x){ return x && /[a-z]/i.test(x); });
      a.f = {h:t.h.slice(0,10), d:t.d.slice(0,4), k:t.k.join(', '), url:adLink(), pin:pin0, city:(segs.length>1?segs[segs.length-1]:''), street:ad0.split(/\n/)[0].slice(0,120), km:a.km||3, bud:a.bud||300, days:7}; }
    return a.f;
  }
  function adReadForm(){
    var f = adForm(), v = function(id){ var e = document.getElementById(id); return e ? e.value : null; };
    if(!document.getElementById('gf-h0')){ var p0 = v('gf-pin'), c0 = v('gf-city'); if(p0!==null) f.pin = p0.replace(/\D/g,''); if(c0!==null) f.city = c0.trim(); gSave(); return f; }
    var H = [], D = []; for(var i=0;i<10;i++){ var x = v('gf-h'+i); if(x!==null) H.push(x.trim()); } for(var j=0;j<4;j++){ var y = v('gf-d'+j); if(y!==null) D.push(y.trim()); }
    f.h = H; f.d = D; f.k = v('gf-k')||''; f.url = (v('gf-url')||'').trim(); f.pin = (v('gf-pin')||'').replace(/\D/g,''); f.city = (v('gf-city')||'').trim(); f.street = (v('gf-st')||'').trim();
    gSave(); return f;
  }
  function gaMoney(n,cur){ return (cur && cur!=='INR' ? cur+' ' : '₹')+Math.round(n).toLocaleString('en-IN'); }
  function gaPreview(f){
    var H = f.h.filter(Boolean), host = String(f.url||'kdnfitness.com').replace(/^https?:\/\//,'').split('/')[0];
    return '<div class="gaprev"><small>Preview on Google</small><div class="gaprev-c"><div class="gaprev-u"><span class="gaprev-ic">'+esc((G.gym.name||'G').charAt(0))+'</span><div><b>Sponsored</b><i>'+esc(host)+'</i></div></div><h5>'+esc(H.slice(0,3).join(' | ')||'Your headline')+'</h5><p>'+esc((f.d.filter(Boolean)[0])||'Your description')+'</p>'+(G.gym.phone?'<span class="gaprev-call">Call '+esc(String(G.gym.phone))+'</span>':'')+'</div></div>';
  }
  function gaPhotos(){ return '<div class="gaimgs">'+(GA.imgs||[]).map(function(im,i){ return '<span><img src="'+im.d+'" alt=""><button type="button" data-g="x-gaimgx" data-v="'+i+'" aria-label="Remove">×</button></span>'; }).join('')+((GA.imgs||[]).length<4?'<label class="gaimg-add"><input type="file" id="ga-img" accept="image/*" multiple hidden>+ Add photo</label>':'')+'</div>'; }
  function gaSimpleHtml(){
    var f = adForm(), st = GA.st, h = '';
    var near = (f.city||adArea()||'your gym');
    h += '<div class="gcard dark adc gasimple"><small class="adk">Your ad draft · saved in this app</small><h4>This is how people will see it on Google</h4>'+gaPreview(f);
    h += '<button type="button" class="glink gaedit" data-g="x-gaedit">Edit headlines, description and keywords</button>';
    h += '<h5 class="adh">Photos for the ad <small>(up to 4)</small></h5>'+gaPhotos();
    h += '<h5 class="adh">How much a day?</h5><div class="gabud">'+[[150,'Small'],[300,'Recommended'],[500,'More members']].map(function(k){ return '<button type="button" class="'+(f.bud===k[0]?'on':'')+'" data-g="x-gaf" data-f="bud" data-v="'+k[0]+'"><b>₹'+k[0]+'</b><small>'+k[1]+'</small></button>'; }).join('')+'</div>';
    h += '<div class="adchips gadays">'+[[7,'7 days'],[15,'15 days'],[30,'30 days']].map(function(k){ return '<button type="button" class="'+(f.days===k[0]?'on':'')+'" data-g="x-gaf" data-f="days" data-v="'+k[0]+'">'+k[1]+'</button>'; }).join('')+'</div>';
    h += '<p class="ghint">Shown to people searching within '+f.km+' km of '+esc(near)+', 6 am to 10 pm. Total up to ₹'+(f.bud*f.days).toLocaleString('en-IN')+', paid by you directly to Google. Stop any time.</p>';
    if(!f.pin || !f.city){
      h += '<div class="gtwo"><div><label class="gl" for="gf-pin">Gym pincode</label><input class="gin" id="gf-pin" inputmode="numeric" maxlength="6" placeholder="110052" value="'+esc(f.pin)+'"></div><div><label class="gl" for="gf-city">City</label><input class="gin" id="gf-city" maxlength="60" placeholder="Delhi" value="'+esc(f.city)+'"></div></div>';
    }
    if(GA.bill) h += '<div class="gapay"><b>One last step: add payment on Google</b><span>Google needs your card or UPI once. It opens Google’s own page; KDN never sees it.</span><a class="gbtn gold wide" href="https://ads.google.com/aw/billing/summary?__e='+esc(st.cid||'')+'" target="_blank" rel="noopener">Add payment on Google</a></div>';
    else if(GA.err) h += '<p class="gaerr">'+esc(GA.err)+'</p>';
    var linked = st && st.linked && st.cid;
    if(linked) h += '<button type="button" class="gbtn gold wide gago" data-g="x-garun"'+(GA.busy?' disabled':'')+'>'+(GA.busy?'Sending everything to Google…':(GA.bill?'I added payment, run my ad':'Send to Google and run my ad'))+'</button>';
    else h += '<p class="ghint gasaved">Draft saved. Next, connect Google once and KDN will send all of this (text, photos, area and budget) to Google for you.</p>';
    h += '</div>';
    return h;
  }
  function gaFormHtml(){
    var f = adForm(), h = '';
    h += '<button type="button" class="glink gaedit" data-g="x-gaedit">← Back to the ad draft</button>';
    h += '<div class="gcard dark adc"><small class="adk">Step 1 · Your ad</small><h4>What people will see</h4><p class="ghint">KDN AI has filled this in from your gym details. Change anything you like.</p>';
    h += '<h5 class="adh">Headlines <small>(3 to 10, up to 30 letters)</small></h5>';
    for(var i=0;i<10;i++) h += '<input class="gin gfin" id="gf-h'+i+'" maxlength="30" placeholder="Headline '+(i+1)+'" value="'+esc(f.h[i]||'')+'">';
    h += '<h5 class="adh">Descriptions <small>(2 to 4, up to 90 letters)</small></h5>';
    for(var j=0;j<4;j++) h += '<textarea class="gin gfin" id="gf-d'+j+'" maxlength="90" rows="3" placeholder="Description '+(j+1)+'">'+esc(f.d[j]||'')+'</textarea>';
    h += '<h5 class="adh">Keywords <small>(what people type on Google, comma between)</small></h5><textarea class="gin" id="gf-k" rows="3">'+esc(f.k)+'</textarea>';
    h += '<h5 class="adh">Photos <small>(optional, up to 4, shown with your ad)</small></h5><div class="gaimgs">'+(GA.imgs||[]).map(function(im,i){ return '<span><img src="'+im.d+'" alt=""><button type="button" data-g="x-gaimgx" data-v="'+i+'" aria-label="Remove">×</button></span>'; }).join('')+((GA.imgs||[]).length<4?'<label class="gaimg-add"><input type="file" id="ga-img" accept="image/*" multiple hidden>+ Add photo</label>':'')+'</div>';
    h += gaPreview(f)+'</div>';
    h += '<div class="gcard dark adc"><small class="adk">Step 2 · Where and how much</small><h4>Area, budget and days</h4>';
    h += '<label class="gl" for="gf-st">Gym street address</label><input class="gin" id="gf-st" maxlength="120" value="'+esc(f.street)+'">';
    h += '<div class="gtwo"><div><label class="gl" for="gf-pin">Pincode</label><input class="gin" id="gf-pin" inputmode="numeric" maxlength="6" placeholder="110052" value="'+esc(f.pin)+'"></div><div><label class="gl" for="gf-city">City</label><input class="gin" id="gf-city" maxlength="60" placeholder="Delhi" value="'+esc(f.city)+'"></div></div>';
    h += '<h5 class="adh">Show my ad within</h5><div class="adchips">'+[2,3,5,8,10].map(function(k){ return '<button type="button" class="'+(f.km===k?'on':'')+'" data-g="x-gaf" data-f="km" data-v="'+k+'">'+k+' km</button>'; }).join('')+'</div>';
    h += '<h5 class="adh">Spend per day</h5><div class="adchips">'+[150,300,500,1000].map(function(k){ return '<button type="button" class="'+(f.bud===k?'on':'')+'" data-g="x-gaf" data-f="bud" data-v="'+k+'">₹'+k.toLocaleString('en-IN')+'</button>'; }).join('')+'</div>';
    h += '<h5 class="adh">Run for</h5><div class="adchips">'+[[7,'7 days'],[15,'15 days'],[30,'30 days'],[0,'Until I stop']].map(function(k){ return '<button type="button" class="'+(f.days===k[0]?'on':'')+'" data-g="x-gaf" data-f="days" data-v="'+k[0]+'">'+k[1]+'</button>'; }).join('')+'</div>';
    h += '<div class="adsum"><b>Up to about ₹'+(f.bud*(f.days||30)).toLocaleString('en-IN')+(f.days?' in '+f.days+' days':' a month')+'</b><span>'+f.km+' km around your gym, 6 am to 10 pm. You pay Google directly. Pause any time from here.</span></div>';
    h += '<label class="gl" for="gf-url">When someone taps the ad, open</label><input class="gin" id="gf-url" value="'+esc(f.url)+'" placeholder="https://kdnfitness.com/yourgym">';
    h += '</div>';
    var st = GA.st || {};
    if(st.ok && st.linked && st.cid){
      h += '<div class="gcard dark adc"><small class="adk">Go live</small><h4>Run my ad</h4><p class="ghint">Google checks every new ad, usually within a day, then it starts showing.</p>';
      if(GA.bill) h += '<div class="gapay"><b>One last step: add payment on Google</b><span>Google needs your card or UPI once. KDN never sees it.</span><a class="gbtn gold wide" href="https://ads.google.com/aw/billing/summary?__e='+esc(st.cid)+'" target="_blank" rel="noopener">Add payment on Google</a></div>';
      else if(GA.err) h += '<p class="gaerr">'+esc(GA.err)+'</p>';
      h += '<button type="button" class="gbtn gold wide gago" data-g="x-garun"'+(GA.busy?' disabled':'')+'>'+(GA.busy?'Sending everything to Google…':(GA.bill?'I added payment, run my ad':'Send to Google and run my ad'))+'</button></div>';
    } else h += '<p class="ghint gasaved">Draft saved. Connect Google below and KDN sends all of this to Google for you.</p>';
    return h;
  }
  function gaReportHtml(){
    var r = GA.rep, st = GA.st, h = '';
    if(!r) return '<div class="gcard dark adc"><p class="ghint">Loading your ad report…</p></div>';
    if(!r.ok) return '<div class="gcard dark adc"><p class="gaerr">'+esc(r.error||'Could not load the report.')+'</p><button type="button" class="gbtn ghost wide" data-g="x-gare">Try again</button></div>';
    var c = r.camp, cur = r.cur, rv = String(c.review||''), live = c.status==='ENABLED';
    var badge = !live ? ['Paused','off'] : /DISAPPROVED/.test(rv) ? ['Not approved','bad'] : /APPROVED/.test(rv) && !/UNDER|REVIEW/.test(rv) ? ['Live','on'] : ['Google is checking your ad','wait'];
    if(c.end && Date.now()>c.end) badge = ['Finished','off'];
    h += '<div class="gcard dark adc"><div class="gahead"><div><small class="adk">Your Google ad</small><h4>'+esc(G.gym.name||'')+'</h4></div><span class="gabadge '+badge[1]+'">'+badge[0]+'</span></div>';
    var T = c.tot;
    h += '<div class="gatiles"><div><b>'+T.imp.toLocaleString('en-IN')+'</b><span>Saw your ad</span></div><div><b>'+T.clk.toLocaleString('en-IN')+'</b><span>Tapped</span></div><div><b>'+T.calls.toLocaleString('en-IN')+'</b><span>Called you</span></div><div><b>'+gaMoney(T.cost,cur)+'</b><span>Spent</span></div></div><p class="ghint">Last 30 days. Google updates these numbers every few hours.</p>';
    var mx = Math.max.apply(null,[1].concat(c.days.map(function(d){ return d.clk; })));
    if(c.days.length) h += '<h5 class="adh">Taps per day</h5><div class="gabars">'+c.days.map(function(d){ return '<span title="'+esc(d.d)+': '+d.clk+' taps"><i style="height:'+Math.max(4,Math.round(d.clk/mx*100))+'%"></i><small>'+esc(d.d.slice(8))+'</small></span>'; }).join('')+'</div>';
    h += '<h5 class="adh">Budget per day · now '+gaMoney(c.budget,cur)+'</h5><div class="adchips">'+[150,300,500,1000].map(function(k){ return '<button type="button" class="'+(Math.round(c.budget)===k?'on':'')+'" data-g="x-gabud" data-v="'+k+'">₹'+k.toLocaleString('en-IN')+'</button>'; }).join('')+'</div>';
    if(GA.err) h += '<p class="gaerr">'+esc(GA.err)+'</p>';
    h += '<div class="gtwo">'+(live?'<button type="button" class="gbtn ghost" data-g="x-gapause"'+(GA.busy?' disabled':'')+'>Pause ad</button>':'<button type="button" class="gbtn gold" data-g="x-garesume"'+(GA.busy?' disabled':'')+'>Turn ad on</button>')+'<button type="button" class="gbtn ghost" data-g="x-gare">Refresh</button></div>';
    h += '<button type="button" class="gbtn ghost wide" data-g="x-ganew">Make a new ad</button>';
    h += '<a class="gbtn ghost wide" href="https://ads.google.com/aw/overview" target="_blank" rel="noopener">Open Google Ads</a></div>';
    return h;
  }
  function gaAppHtml(){
    if(!G.gym.code) return '<div class="gcard dark adc"><h4>First, get your gym code</h4><p class="ghint">Google Ads is linked to your gym code. It takes one tap.</p><button type="button" class="gbtn gold wide" data-g="tab" data-t="join">Get my gym code</button></div>';
    gaLoad(false);
    var st = GA.st || {};
    var G_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.3z"/><path fill="#34A853" d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6A10 10 0 0 0 12 22z"/><path fill="#FBBC05" d="M6.4 14c-.2-.6-.3-1.3-.3-2s.1-1.4.3-2V7.4H3.1a10 10 0 0 0 0 9.2z"/><path fill="#EA4335" d="M12 6c1.5 0 2.8.5 3.8 1.5l2.8-2.8A10 10 0 0 0 3.1 7.4L6.4 10C7.2 7.7 9.4 6 12 6z"/></svg>';
    var steps = function(n){ return '<div class="gaflow">'+['Ad draft','Connect Google','Ad is live'].map(function(t,i){ return '<span class="'+(i<n?'done':i===n?'on':'')+'"><b>'+(i<n?'✓':i+1)+'</b>'+t+'</span>'; }).join('<i></i>')+'</div>'; };
    var acct = '';
    if(st.ok && st.linked) acct = '<div class="galink"><span>Google: <b>'+esc(st.email||'')+'</b></span><button type="button" class="glink" data-g="x-gaunlink">Disconnect</button></div>';
    if(st.ok && st.camp && !GA.fresh) return steps(3)+gaReportHtml()+acct;
    var draft = GA.edit ? gaFormHtml() : gaSimpleHtml();
    var conn = '';
    if(!GA.st) conn = '<div class="gcard dark adc"><p class="ghint">Checking your Google connection…</p></div>';
    else if(!st.ok) conn = '<div class="gcard dark adc"><p class="gaerr">'+esc(st.error||'Something went wrong.')+'</p><button type="button" class="gbtn ghost wide" data-g="x-gare">Try again</button></div>';
    else if(!st.ready) conn = '<div class="gcard dark adc"><span class="gabadge wait">Coming soon</span><p class="ghint">Your draft is saved. Sending it to Google from KDN switches on very soon.</p></div>';
    else if(!st.linked) conn = '<div class="gcard dark adc gahero"><small class="adk">Step 2 · one time only</small><h4>Connect Google</h4><p class="ghint">Sign in with Google once. KDN then puts your draft, photos, area and budget into your Google Ads by itself. You pay Google directly, no commission.</p>'+(GA.poll?'<p class="gawait">Finish the Google sign-in in the window that opened. This screen moves on by itself.</p>':'')+'<button type="button" class="gbtn wide gagoogle" data-g="x-galink">'+G_ICON+'Connect with Google</button></div>';
    else if(!st.cid && !(st.ids||[]).length){
      if(!GA.poll2) gaWaitAccount();
      var link = adLink();
      conn = '<div class="gcard dark adc"><small class="adk">Step 2 · one time only</small><h4>Make your free Google Ads account</h4><p class="ghint">'+esc(st.email||'This Google login')+' has no Google Ads account yet. Google will ask for these, tap to copy each one. Skip any campaign Google suggests: KDN sends your ad after this. This screen moves on by itself when the account is ready.</p>'+adCopyRow(G.gym.name||'')+(link?adCopyRow(link):'')+(G.gym.phone?adCopyRow(String(G.gym.phone)):'')+'<a class="gbtn gold wide" href="https://ads.google.com/aw/signup/aboutyourbusiness" target="_blank" rel="noopener">Make my free account</a><button type="button" class="glink gaedit" data-g="x-gaunlink">Use a different Google login</button></div>';
    }
    else if(!st.cid) conn = '<div class="gcard dark adc"><h4>Which Google Ads account?</h4>'+st.ids.map(function(id){ return '<button type="button" class="gbtn ghost wide" data-g="x-gacid" data-v="'+esc(id)+'">'+esc(id.replace(/(\d{3})(\d{3})(\d{4})/,'$1-$2-$3'))+'</button>'; }).join('')+'</div>';
    var n = st.ok && st.linked && st.cid ? 2 : (adSt().f ? 1 : 0);
    return steps(n)+draft+conn+acct;
  }
  function gaWaitAccount(){
    clearInterval(GA.poll2); var n = 0;
    GA.poll2 = setInterval(function(){
      n++; if(gS.tab!=='gads' || n>90){ clearInterval(GA.poll2); GA.poll2 = 0; return; }
      gaPost({a:'status', fresh:1}).then(function(s){ if(s.ok && (s.ids||[]).length){ clearInterval(GA.poll2); GA.poll2 = 0; GA.st = s; gRender(); toast('Google Ads account found.'); } }).catch(function(){});
    },6000);
  }
  function zAdsHtml(){
    var a = adSt(), mode = a.mode || 'app';
    var h = '<div class="ghead2"><h3>Google Ads</h3><p>'+(mode==='guide'?'Do it yourself on Google, step by step.':'Show your gym at the top of Google when people nearby search for a gym.')+'</p></div>';
    h += mode==='guide' ? adGuideHtml() : gaAppHtml();
    h += '<p class="gaalt"><button type="button" class="glink" data-g="x-gamode" data-v="'+(mode==='guide'?'app':'guide')+'">'+(mode==='guide'?'Back to: run the ad from KDN':'Prefer doing it yourself on Google? Open the guide')+'</button></p>';
    return h;
  }
  function gaAct(a,b){
    if(a.indexOf('x-ga')!==0) return false;
    var v = b && b.getAttribute('data-v'), st = adSt();
    var done = function(r,okMsg){ GA.busy = false; if(r && r.ok){ GA.err = ''; if(okMsg) toast(okMsg); } else { GA.err = (r && r.error) || 'Something went wrong.'; if(r && r.relink) GA.st = null; } gRender(); };
    var fail = function(){ GA.busy = false; GA.err = 'No internet. Connect and try again.'; gRender(); };
    if(a==='x-gamode'){ adReadForm(); st.mode = v; gSave(); gRender(); return true; }
    if(a==='x-gare'){ GA.err = ''; GA.st = null; GA.rep = null; gaLoad(true); gRender(); return true; }
    if(a==='x-galink'){
      var w = window.open('about:blank','_blank');
      gaPost({a:'url'}).then(function(r){
        if(!r.ok || !r.url){ if(w) w.close(); toast(r.error||'Could not open Google.'); return; }
        if(w) w.location.href = r.url; else location.href = r.url;
        clearInterval(GA.poll); var n = 0;
        GA.poll = setInterval(function(){ n++; gaPost({a:'status'}).then(function(s){ if((s.ok && s.linked) || n>45){ clearInterval(GA.poll); GA.poll = 0; GA.st = s; gRender(); if(s.linked) toast('Google account connected.'); } }).catch(function(){}); },4000);
        gRender();
      }).catch(function(){ if(w) w.close(); toast('No internet. Connect and try again.'); });
      return true;
    }
    if(a==='x-gaunlink'){ if(!confirmTap(b)) return true; gaPost({a:'unlink'}).then(function(){ GA.st = null; GA.rep = null; gaLoad(true); }); return true; }
    if(a==='x-gacid'){ gaPost({a:'choose',cid:v}).then(function(){ GA.st = null; gaLoad(true); }); return true; }
    if(a==='x-gaf'){ var f = adReadForm(); f[b.getAttribute('data-f')] = +v; gSave(); gRender(); return true; }
    if(a==='x-gaimgx'){ adReadForm(); (GA.imgs||[]).splice(+v,1); gSave(); gRender(); return true; }
    if(a==='x-garun'){
      var F = adReadForm(); GA.busy = true; GA.err = ''; gRender();
      var ad = {name:G.gym.name||'', h:F.h, d:F.d, k:String(F.k||'').split(/[,\n]/).map(function(x){ return x.trim(); }).filter(Boolean), url:F.url, km:F.km, bud:F.bud, days:F.days, pin:F.pin, city:F.city, street:F.street, phone:G.gym.phone||'', imgs:(GA.imgs||[]).map(function(im){ return {d:im.d}; })};
      gaPost({a:'run', ad:ad}).then(function(r){ GA.bill = !r.ok && /payment|billing/i.test(r.error||''); if(r.ok){ GA.bill = false; GA.edit = false; GA.fresh = false; GA.st = null; GA.rep = null; if(r.warn && r.warn.length) setTimeout(function(){ toast(r.warn[0]); },1500); } done(r,'Your ad is created. Google will check it, usually within a day.'); if(r.ok) gaLoad(true); if(GA.bill){ GA.err=''; gRender(); } }).catch(fail);
      return true;
    }
    if(a==='x-gapause' || a==='x-garesume'){ GA.busy = true; gRender(); gaPost({a:a==='x-gapause'?'pause':'resume'}).then(function(r){ done(r, a==='x-gapause'?'Ad paused.':'Ad is on again.'); if(r.ok) gaReport(); }).catch(fail); return true; }
    if(a==='x-gabud'){ GA.busy = true; gRender(); gaPost({a:'budget', bud:+v}).then(function(r){ done(r,'Budget changed.'); if(r.ok) gaReport(); }).catch(fail); return true; }
    if(a==='x-gaedit'){ adReadForm(); GA.edit = !GA.edit; gRender(); return true; }
    if(a==='x-ganew'){ GA.fresh = true; adSt().f = null; adSt().imgs = null; gRender(); return true; }
    return false;
  }
  function confirmTap(b){ if(b.getAttribute('data-sure')) return true; b.setAttribute('data-sure','1'); b.textContent = 'Tap again to disconnect'; setTimeout(function(){ try{ b.removeAttribute('data-sure'); b.textContent = 'Disconnect'; }catch(e){} },4000); return false; }
  function gaImg(file){
    return new Promise(function(res){
      var fr = new FileReader(); fr.onload = function(){ var im = new Image(); im.onload = function(){
        var W = 1200, H = 628, c = document.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d');
        var r = Math.max(W/im.width, H/im.height), w = im.width*r, h = im.height*r; x.drawImage(im,(W-w)/2,(H-h)/2,w,h);
        res({d:c.toDataURL('image/jpeg',0.82)});
      }; im.onerror = function(){ res(null); }; im.src = fr.result; }; fr.onerror = function(){ res(null); }; fr.readAsDataURL(file);
    });
  }
  document.addEventListener('change', function(e){
    var t = e.target; if(!t || t.id!=='ga-img' || !t.files) return;
    adReadForm(); GA.imgs = GA.imgs || [];
    Promise.all(Array.prototype.slice.call(t.files,0,4-GA.imgs.length).map(gaImg)).then(function(list){ list.forEach(function(x){ if(x) GA.imgs.push(x); }); gSave(); gRender(); });
  });
