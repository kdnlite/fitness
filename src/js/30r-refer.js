  /* ==== REFER A FRIEND (in the app) ==== someone with a paid KDN plan shares their KDN ID; a friend who enters it on the plans
     screen gets 7 extra days and so do they (coupon kind 'refer' on the server, REFER_DAYS). Not for gym members or gym plans. */
  function refId(){ if(window.KDN_IOS) return ''; var l = lic(); return l && l.acct && /^KDN-[A-Z0-9]{6}$/.test(l.acct) && l.plan!=='mem' && l.plan!=='gym' ? l.acct : ''; }
  function refBtn(){ return refId() ? '<button type="button" data-e="refer">'+kIco('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5"/><path d="M18 8v6M15 11h6"/>')+'Refer <em>+7 days</em></button>' : ''; }
  function refMsg(id){ return 'I use KDN Fitness for my diet and workout plan. Use my code '+id+' when you buy a plan at https://kdnfitness.com and we both get 7 extra days.'; }
  function refSheet(){
    var id = refId(); if(!id) return;
    var h = '<div class="rf-hero"><b>Bring a friend,<br>both get a week free</b><p>Your friend enters your code on the plans screen when they buy any KDN plan. You both get 7 extra days.</p></div>'+
      '<div class="rf-code"><div style="flex:1"><small>Your code</small><strong>'+id+'</strong></div><button type="button" class="hh-btn" data-k="rfcopy">Copy</button></div>'+
      '<p class="hint">Your friend pays the normal price. The extra days are added after their payment.</p>';
    kSheet('Refer a friend',h,'<button type="button" class="hh-gold wide" data-k="rfshare">Share my code</button>');
  }
  document.addEventListener('click',function(e){
    var b = e.target.closest && e.target.closest('[data-k="rfshare"],[data-k="rfcopy"]'); if(!b) return;
    var id = refId(); if(!id) return; var msg = refMsg(id);
    function copy(t){ try{ navigator.clipboard.writeText(t).then(function(){ toast('Copied'); },function(){ toast(t); }); }catch(x){ toast(t); } }
    if(b.getAttribute('data-k')==='rfcopy'){ copy(id); return; }
    var SP = window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.Share;
    if(SP) SP.share({title:'KDN Fitness', text:msg}).catch(function(){});
    else if(navigator.share) navigator.share({title:'KDN Fitness', text:msg}).catch(function(){});
    else copy(msg);
  });
