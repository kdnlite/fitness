  /* ==== Gym admin (inside the app) ====
     One place, locked with an admin password the owner chooses, for the gym code, the gym website and
     editing the web page. No browser needed: the web page editor opens inside the app. ==== */
  var ADM_TABS = ['admin','site','money','bills'];   /* Gym code and join requests opens straight away, no password. Money is locked too (it can be switched off). */
  function monTab(t){ return t==='money' || t==='bills'; }
  function monFree(){ var g = G.gym||{}; return !!g.monOff || (g.monUntil && Date.now() < g.monUntil); }
  var ADM_MIN = 15*60000;
  function admOk(){ return !!(gS.admAt && Date.now()-gS.admAt < ADM_MIN); }
  function admHas(){ return !!(G.gym && G.gym.admH && G.gym.admS); }
  function admTouch(){ if(admOk()) gS.admAt = Date.now(); }
  function admIc(d){ return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>'; }
  var ADI = {
    lock:'M6 11h12v10H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3',
    code:'M4 7V4h3M17 4h3v3M20 17v3h-3M7 20H4v-3M8 8h3v3H8zM13 13h3v3h-3zM13 8h3M8 13v3',
    web:'M3 12a9 9 0 1 0 18 0 9 9 0 0 0-18 0zM3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18',
    edit:'M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4',
    key:'M15 4a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM11.5 12.5L3 21M6 18l2 2M8 16l2 2',
    agent:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 3.6-7 8-7s8 3 8 7',
    chev:'M9 5l7 7-7 7'
  };
  /* gate for the admin tabs; returns html or '' when unlocked */
  function admGate(t){
    if(ADM_TABS.indexOf(t)<0) return '';
    if(monTab(t) && (monFree() || gS.monOk)) return '';   /* Money asks every time it is opened */
    if(!monTab(t) && admOk()){ admTouch(); return ''; }
    var h = monTab(t) ? '<div class="ghead2"><h3>Money</h3><p>Fees, payments and bills are private. Only someone with the admin password can open them.</p></div>'
      : '<div class="ghead2"><h3>Admin</h3><p>Gym code, gym website and your web page, all in one place. Only someone with the admin password can open it.</p></div>';
    if(!admHas()){
      return h+'<div class="gcard dark admc"><div class="admic">'+admIc(ADI.key)+'</div><h4>Set your admin password</h4><p class="ghint">You choose it. Keep it different from your 4-digit gym PIN, so staff who open the gym cannot change your website or gym code.</p>'+
        '<label class="gl2"><span>Admin password</span><input class="gin" id="adm-p1" type="password" autocomplete="new-password" maxlength="64" placeholder="At least 6 characters"></label>'+
        '<label class="gl2"><span>Type it again</span><input class="gin" id="adm-p2" type="password" autocomplete="new-password" maxlength="64"></label>'+
        '<p class="gerr" id="adm-err" role="alert" hidden></p><button type="button" class="gbtn gold wide" data-g="x-adm-set" data-t="'+esc(t)+'">Save admin password</button></div>';
    }
    if(gS.admForgot){
      return h+'<div class="gcard dark admc"><div class="admic">'+admIc(ADI.key)+'</div><h4>Forgot the admin password?</h4><p class="ghint">Enter your 4-digit gym PIN. Then choose a new admin password.</p>'+
        '<label class="gl2"><span>Gym PIN</span><input class="gin pin" id="adm-pin" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off"></label>'+
        '<label class="gl2"><span>New admin password</span><input class="gin" id="adm-p1" type="password" autocomplete="new-password" maxlength="64" placeholder="At least 6 characters"></label>'+
        '<label class="gl2"><span>Type it again</span><input class="gin" id="adm-p2" type="password" autocomplete="new-password" maxlength="64"></label>'+
        '<p class="gerr" id="adm-err" role="alert" hidden></p><button type="button" class="gbtn gold wide" data-g="x-adm-reset" data-t="'+esc(t)+'">Save new admin password</button>'+
        '<button type="button" class="gbtn ghost wide" data-g="x-adm-back">Back</button></div>';
    }
    return h+'<div class="gcard dark admc"><div class="admic">'+admIc(ADI.lock)+'</div><h4>Enter the admin password</h4>'+
      '<label class="gl2"><span>Admin password</span><input class="gin" id="adm-pw" type="password" autocomplete="current-password" maxlength="64"></label>'+
      '<p class="gerr" id="adm-err" role="alert" hidden></p><button type="button" class="gbtn gold wide" data-g="x-adm-in" data-t="'+esc(t)+'">'+(monTab(t)?'Open Money':'Open admin')+'</button>'+
      '<button type="button" class="gbtn ghost wide" data-g="x-adm-forgot">Forgot the admin password?</button></div>';
  }
  /* top of the Money page: switch its password off, for 2 hours, or back on */
  function monBar(){
    var g = G.gym||{};
    if(g.monOff) return '<div class="monbar off"><span>Money opens without a password.</span><button type="button" class="gbtn gold sm" data-g="x-adm-mon" data-v="on">Turn the password back on</button></div>';
    if(g.monUntil && Date.now() < g.monUntil){ var m = Math.max(1,Math.round((g.monUntil-Date.now())/60000)); return '<div class="monbar off"><span>Password off for '+(m>=60?Math.floor(m/60)+' h '+(m%60)+' min':m+' min')+' more.</span><button type="button" class="gbtn gold sm" data-g="x-adm-mon" data-v="on">Turn it back on now</button></div>'; }
    return '<div class="monbar"><span>Money is locked with your admin password.</span><span class="monbtns"><button type="button" class="gbtn ghost sm" data-g="x-adm-mon" data-v="2h">Turn off for 2 hours</button><button type="button" class="gbtn ghost sm" data-g="x-adm-mon" data-v="off">Turn off the password for Money</button></span></div>';
  }
  function admRow(ic,title,sub,attrs,badge){
    return '<button type="button" class="admrow" '+attrs+'><span class="admric">'+admIc(ic)+'</span><span class="admrt"><b>'+title+'</b><small>'+sub+'</small></span>'+(badge?'<em>'+badge+'</em>':'')+'<span class="admch">'+admIc(ADI.chev)+'</span></button>';
  }
  function admHubHtml(){
    var g = G.gym, site = g.site || (typeof SST!=='undefined' && SST.slug) || '';
    if(g.code && typeof sLoad==='function') sLoad(false);
    var canWeb = !(typeof gymHasWebsite==='function' && !gymHasWebsite() && !g.site);
    var h = '<div class="ghead2"><h3>Admin</h3><p>Everything for your gym’s code and website, right here in the app.</p></div>';
    h += '<div class="admgrid">';
    h += admRow(ADI.code,'Gym code',g.code ? 'Your code: <b>'+esc(g.code)+'</b> · members join with it' : 'Not made yet · tap to get it in one tap','data-g="tab" data-t="join"', g.code ? '' : 'New');
    h += admRow(ADI.web,'Gym website', site ? 'Live at kdnfitness.com/'+esc(site) : (canWeb ? (g.code ? 'Not made yet · tap to create it' : 'Get your gym code first') : 'Comes with Gym Pro and Gym Elite'),'data-g="tab" data-t="site"', site ? 'Live' : '');
    if(site && g.code) h += admRow(ADI.edit,'Edit your web page','Plans, prices, photos, timings, trainers, offers and more','data-g="x-sadmin"');
    h += admRow(ADI.agent,'Agent code', g.agent ? 'Linked to agent code <b>'+esc(g.agent)+'</b>' : 'Add the code of the KDN agent who helped you','data-g="edit-gym"');
    h += admRow(ADI.key,'Change admin password','Choose a new admin password','data-g="x-adm-chg"');
    h += '</div>';
    if(gS.admChg){
      h += '<div class="gcard dark admc"><h4>New admin password</h4><label class="gl2"><span>Current admin password</span><input class="gin" id="adm-old" type="password" autocomplete="current-password" maxlength="64"></label>'+
        '<label class="gl2"><span>New admin password</span><input class="gin" id="adm-p1" type="password" autocomplete="new-password" maxlength="64" placeholder="At least 6 characters"></label>'+
        '<label class="gl2"><span>Type it again</span><input class="gin" id="adm-p2" type="password" autocomplete="new-password" maxlength="64"></label>'+
        '<p class="gerr" id="adm-err" role="alert" hidden></p><div class="gtwo"><button type="button" class="gbtn gold" data-g="x-adm-chgsave">Save</button><button type="button" class="gbtn ghost" data-g="x-adm-chgx">Cancel</button></div></div>';
    }
    h += '<button type="button" class="gbtn ghost wide admlock" data-g="x-adm-lock">'+admIc(ADI.lock)+'Lock admin</button>';
    h += '<p class="ghint">Admin locks by itself after 15 minutes, and whenever the gym is locked.</p>';
    return h;
  }
  function admErr(m){ var e = $('adm-err'); if(e){ e.textContent = m; e.hidden = false; } else toast(m); }
  function admNew(cb){
    var p1 = ($('adm-p1')||{}).value || '', p2 = ($('adm-p2')||{}).value || '';
    if(p1.length < 6){ admErr('Use an admin password of at least 6 characters.'); return; }
    if(p1 !== p2){ admErr('The two passwords do not match.'); return; }
    if(G.gym && G.gym.salt){ var pinLike = /^\d{4}$/.test(p1); if(pinLike){ admErr('Use more than 4 digits, so it is not the same as a PIN.'); return; } }
    var salt = Math.random().toString(36).slice(2)+Date.now().toString(36);
    gHash('adm:'+p1, salt, false, function(hh){ G.gym.admH = hh; G.gym.admS = salt; gSave(); cb(); });
  }
  function admGo(t){ if(monTab(t)) gS.monOk = true; else gS.admAt = Date.now(); gS.admForgot = false; gS.tab = t || 'admin'; gRender(); window.scrollTo(0,0); }
  function admAct(a,b){
    if(a.indexOf('x-adm-')!==0) return false;
    var t = b && b.getAttribute('data-t') || 'admin';
    if(a==='x-adm-set'){ admNew(function(){ toast('Admin password saved.'); admGo(t); }); return true; }
    if(a==='x-adm-in'){
      var pw = ($('adm-pw')||{}).value || '';
      if(!pw){ admErr('Enter the admin password.'); return true; }
      gHash('adm:'+pw, G.gym.admS, false, function(hh){ if(hh===G.gym.admH) admGo(t); else { admErr('Wrong admin password.'); var i = $('adm-pw'); if(i){ i.value = ''; i.focus(); } } });
      return true;
    }
    if(a==='x-adm-mon'){ var v = b && b.getAttribute('data-v');
      if(v==='off'){ if(!confirm('Turn off the password for Money? Anyone who opens the gym app will see fees and payments.')) return true; G.gym.monOff = true; G.gym.monUntil = 0; toast('Money opens without a password now.'); }
      else if(v==='2h'){ G.gym.monOff = false; G.gym.monUntil = Date.now()+2*3600000; toast('Password off for Money for 2 hours.'); }
      else { G.gym.monOff = false; G.gym.monUntil = 0; gS.monOk = true; toast('Money is locked with the admin password again.'); }
      gSave(); gRender(); return true; }
    if(a==='x-adm-forgot'){ gS.admForgot = true; gRender(); return true; }
    if(a==='x-adm-back'){ gS.admForgot = false; gRender(); return true; }
    if(a==='x-adm-reset'){
      var pin = ($('adm-pin')||{}).value || '';
      if(!/^\d{4}$/.test(pin)){ admErr('Enter your 4-digit gym PIN.'); return true; }
      gHash(pin, G.gym.salt, false, function(hh){
        if(hh!==G.gym.hash){ admErr('Wrong gym PIN.'); return; }
        admNew(function(){ toast('New admin password saved.'); admGo(t); });
      });
      return true;
    }
    if(a==='x-adm-lock'){ gS.admAt = 0; gS.admChg = false; gS.tab = 'home'; gRender(); window.scrollTo(0,0); toast('Admin locked.'); return true; }
    if(a==='x-adm-chg'){ gS.admChg = true; gRender(); setTimeout(function(){ var i = $('adm-old'); if(i) i.focus(); },50); return true; }
    if(a==='x-adm-chgx'){ gS.admChg = false; gRender(); return true; }
    if(a==='x-adm-chgsave'){
      var old = ($('adm-old')||{}).value || '';
      gHash('adm:'+old, G.gym.admS, false, function(hh){
        if(hh!==G.gym.admH){ admErr('The current admin password is wrong.'); return; }
        admNew(function(){ gS.admChg = false; toast('Admin password changed.'); admGo('admin'); });
      });
      return true;
    }
    return true;
  }
