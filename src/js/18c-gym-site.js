  /* ==== Gym website ====
     Each gym can have its own page at kdnfitness.com/<name> (plans, photos, timings, trainers, a free-trial form)
     and edit it at kdnfitness.com/<name>admin with a password set here. Ownership is proved with the gym code's
     secret key that stays on this device. ==== */
  var SAPI = (window.Capacitor || !/^https?:$/.test(location.protocol) ? 'https://kdnfitness.com' : '') + '/api/public/gympage';
  var SST = {slug:undefined, busy:false, err:'', at:0};
  function sPost(body){ if(PV) return Promise.resolve({ok:false,preview:1}); return fetch(SAPI,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}).then(function(r){ return r.json(); }); }
  function sUrl(adm){ return 'https://kdnfitness.com/'+SST.slug+(adm?'admin':''); }
  function sSuggest(){ return String((G.gym && G.gym.name) || 'mygym').toLowerCase().replace(/[^a-z0-9]+/g,'').slice(0,30) || 'mygym'; }
  function sLoad(force){
    if(!G.gym.code || SST.busy) return;
    if(!force && SST.slug!==undefined && Date.now()-SST.at < 60000) return;
    SST.busy = true;
    sPost({a:'info',code:G.gym.code,key:jKey()}).then(function(r){
      SST.busy = false; SST.at = Date.now();
      if(r.ok){ SST.slug = r.slug||null; SST.err = ''; if(r.slug && G.gym.site!==r.slug){ G.gym.site = r.slug; gSave(); } }
      else SST.err = r.error||'Could not load your website.';
      if(gS.tab==='site') gKeep(gRender);
    }).catch(function(){ SST.busy = false; SST.err = 'No internet. Connect to manage your website.'; if(gS.tab==='site') gKeep(gRender); });
  }
  function sPassFields(){
    return '<label class="gl2"><span>Editor password</span><input class="gin" id="s-pw" type="password" autocomplete="new-password" maxlength="64" placeholder="At least 6 characters"></label>'+
      '<label class="gl2"><span>Type it again</span><input class="gin" id="s-pw2" type="password" autocomplete="new-password" maxlength="64"></label>';
  }
  function zSiteHtml(){
    var h = '<div class="ghead2"><h3>Gym website</h3><p>Your own page on the internet with your plans, photos, timings and trainers. People can WhatsApp you, call you or book a free trial from it.</p></div>';
    if(typeof gymHasWebsite==='function' && !gymHasWebsite() && !G.gym.site){
      return h+'<div class="gcard dark"><h4>Comes with Gym Pro and Gym Elite</h4><p class="ghint">Your plan is Gym Basic. Move to Gym Pro to get your own website at kdnfitness.com/yourgym, with free trial requests coming straight here.</p><button type="button" class="gbtn gold wide" data-g="x-upgrade">See Gym Pro</button></div>';
    }
    if(!G.gym.code){
      return h+'<div class="gcard dark"><h4>First, get your gym code</h4><p class="ghint">Your website is linked to your gym code. It takes one tap.</p><button type="button" class="gbtn gold wide" data-g="tab" data-t="join">Get my gym code</button></div>';
    }
    sLoad(false);
    if(SST.err) h += '<div class="gwarn">'+esc(SST.err)+'</div>';
    if(SST.slug===undefined) return h+'<div class="gcard dark"><p class="ghint">Loading…</p></div>';
    if(!SST.slug){
      var sg = gS.x.ssug || (gS.x.ssug = sSuggest());
      h += '<div class="gcard dark scard"><small class="jlbl">Your website address</small><div class="surl"><span>kdnfitness.com/</span><input class="gin" id="s-slug" maxlength="30" value="'+esc(sg)+'" autocomplete="off" autocapitalize="none" spellcheck="false" aria-label="Website name"></div>'+
        '<p class="ghint">Small letters and numbers, for example rockongym. You can change it later.</p>'+sPassFields()+
        '<p class="ghint">You will use this password to edit your website at kdnfitness.com/<b>yourname</b>admin.</p>'+
        '<button type="button" class="gbtn gold wide" data-g="x-screate">Create my website</button></div>';
      h += '<div class="gcard dark"><h4>What you get</h4><ol class="jsteps"><li>A fast, good-looking page at kdnfitness.com/yourgym.</li><li>Your plans and prices, photos, trainers, timings and map.</li><li>WhatsApp, Call and Free trial buttons. Trial requests come here, under Gym code and join requests.</li><li>Edit it any time from your phone or computer.</li></ol></div>';
      return h;
    }
    var link = sUrl(false), msg = 'See '+G.gym.name+' online: '+link;
    h += '<div class="gcard dark scard"><small class="jlbl">Your website is live</small><a class="sbig" href="'+link+'" target="_blank" rel="noopener">kdnfitness.com/<b>'+esc(SST.slug)+'</b></a>';
    h += '<div class="jqr">'+(typeof qrMake==='function' && qrMake(link,'M')?qrSvg(link,{label:'QR code for '+G.gym.name+' website'}):'')+'</div>';
    h += '<button type="button" class="gbtn gold wide sadm" data-g="x-sadmin"><svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4"/></svg>Your web page admin</button>';
    h += '<div class="gtwo"><a class="gbtn ghost" href="'+sUrl(true)+'" target="_blank" rel="noopener">Edit in browser</a><a class="gbtn ghost" href="'+link+'" target="_blank" rel="noopener">Open website</a></div>';
    h += '<div class="gtwo"><a class="gbtn ghost" href="'+gWa('',msg)+'" target="_blank" rel="noopener">Share on WhatsApp</a><button type="button" class="gbtn ghost" data-g="x-scopy">Copy link</button></div>';
    h += '<p class="ghint">Tap <b>Your web page admin</b> to edit your page right here, no password needed. On a computer, open kdnfitness.com/'+esc(SST.slug)+'admin and log in with your editor password.</p></div>';
    h += '<div class="gcard dark"><h4>Web page admin</h4><button type="button" class="gbtn gold wide sadm" data-g="x-sadmin"><svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4"/></svg>Your web page admin</button><details class="jedit"><summary>Set a new editor password</summary>'+sPassFields()+'<button type="button" class="gbtn ghost wide" data-g="x-spass">Save new password</button><p class="ghint">Anyone logged in to the editor is signed out.</p></details>';
    h += '<details class="jedit"><summary>Change website address</summary><div class="surl"><span>kdnfitness.com/</span><input class="gin" id="s-slug" maxlength="30" value="'+esc(SST.slug)+'" autocapitalize="none" spellcheck="false" aria-label="Website name"></div><button type="button" class="gbtn ghost wide" data-g="x-sren">Save new address</button><p class="ghint">The old address stops working. Update links you have shared.</p></details></div>';
    return h;
  }
  function sAdmin(b){
    /* The app (Android / iPhone) and kdnfitness.com open the editor inside the app; only other places (desktop file app) use a browser window. */
    var cap = !!window.Capacitor, onSite = /^https?:$/.test(location.protocol) && location.host.replace(/^www\./,'')==='kdnfitness.com';
    var native = !cap && !onSite;
    var w = native ? window.open('about:blank','_blank') : null;
    if(b) b.disabled = true;
    sPost({a:'apptoken',code:G.gym.code,key:jKey()}).then(function(r){
      if(b) b.disabled = false;
      if(!r.ok){ if(w) w.close(); toast(r.error||'Could not open the editor.'); return; }
      var base = onSite ? '' : 'https://kdnfitness.com', url = base+'/'+r.slug+'admin#t='+r.token;
      if(native){ if(w) w.location.href = url; else window.open(url,'_blank'); return; }
      var o = document.createElement('div'); o.className = 'sadmov';
      o.innerHTML = '<div class="sadmbar"><b>Your web page admin</b><a class="sadmop" href="'+base+'/'+r.slug+'" target="_blank" rel="noopener">View page</a><button type="button" class="sadmx" aria-label="Close">Done</button></div><iframe title="Web page admin" src="'+url+'"></iframe>';
      document.body.appendChild(o); document.body.classList.add('sadmon');
      o.querySelector('.sadmx').onclick = function(){ o.remove(); document.body.classList.remove('sadmon'); };
    }).catch(function(){ if(b) b.disabled = false; if(w) w.close(); toast('No internet. Connect and try again.'); });
  }
  function sPw(){
    var a = $('s-pw'), b = $('s-pw2'), p = a ? a.value : '';
    if(p.length < 6){ toast('Use a password of at least 6 characters.'); if(a) a.focus(); return null; }
    if(!b || b.value !== p){ toast('The two passwords do not match.'); if(b) b.focus(); return null; }
    return p;
  }
  function sAct(a,b){
    if(a.indexOf('x-s')!==0 || ['x-screate','x-spass','x-sren','x-scopy','x-sadmin'].indexOf(a)<0) return false;
    if(a==='x-scopy'){ kCopy(sUrl(false)); return true; }
    if(a==='x-sadmin'){ sAdmin(b); return true; }
    var slug = $('s-slug') ? String($('s-slug').value).toLowerCase().trim().replace(/[^a-z0-9-]/g,'') : SST.slug, pw = null;
    if(a==='x-screate' || a==='x-spass'){ pw = sPw(); if(!pw) return true; }
    if((a==='x-screate' || a==='x-sren') && (slug.length < 3)){ toast('Use at least 3 letters or numbers.'); return true; }
    var body = a==='x-spass' ? {a:'setpass',code:G.gym.code,key:jKey(),password:pw} :
      {a:'create',code:G.gym.code,key:jKey(),slug:slug,password:pw||'',name:G.gym.name||'',city:String(G.gym.address||'').split(',').pop().trim().slice(0,60),phone:G.gym.phone||'',address:G.gym.address||''};
    b.disabled = true;
    sPost(body).then(function(r){
      b.disabled = false;
      if(!r.ok){ toast(r.error||'Could not save.'); return; }
      if(a==='x-spass') toast('New password saved.');
      else { SST.slug = r.slug; G.gym.site = r.slug; gSave(); toast(a==='x-screate' ? 'Your website is live at kdnfitness.com/'+r.slug : 'New address saved.'); }
      gRender();
    }).catch(function(){ b.disabled = false; toast('No internet. Connect and try again.'); });
    return true;
  }
