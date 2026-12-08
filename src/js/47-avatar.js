  /* ---------- Home photo: your own photo (gallery or camera), a cute animal, or the KDN athlete ---------- */
  /* functions, not vars: home is drawn on start-up before this part of the file has run */
  function avKey(){ return 'kdn.avatar.v1'; }
  function avAni(){ return [['🦁','#FDE7B0'],['🐯','#FFD9B3'],['🐼','#E6ECF5'],['🐨','#DDE3EA'],['🦊','#FFD8C2'],['🐻','#EAD7C3'],['🐰','#FBE3EE'],['🐶','#F6E6CF'],['🐱','#FFF1C9'],['🐸','#D8F3D0'],['🐵','#EFDCC8'],['🦄','#EFE2FF'],['🐧','#D9ECFF'],['🐺','#E3E6EC'],['🐘','#E2E8F0'],['🦉','#F2E3CC']]; }
  function avGet(){ try{ return localStorage.getItem(avKey())||''; }catch(e){ return ''; } }
  function avSet(v){ try{ if(v) localStorage.setItem(avKey(),v); else localStorage.removeItem(avKey()); }catch(e){ toast('Could not save the photo on this device.'); } }
  function avHtml(v){
    if(v===undefined) v = avGet();
    if(/^data:image\//.test(v)) return '<img class="hx-avimg" src="'+v+'" alt="Your photo">';
    if(/^ani:/.test(v)){ var A = avAni(), a = A[+v.slice(4)] || A[0]; return '<span class="hx-avani" style="background:'+a[1]+'">'+a[0]+'</span>'; }
    return frame(PL.ohpress[1],gOf());
  }
  function avShrink(file,done){
    var r = new FileReader();
    r.onload = function(){ var im = new Image(); im.onload = function(){ var S2 = 320, c = document.createElement('canvas'); c.width = c.height = S2; var x = c.getContext('2d'), m = Math.min(im.width,im.height); x.imageSmoothingQuality = 'high'; x.drawImage(im,(im.width-m)/2,(im.height-m)/2,m,m,0,0,S2,S2); done(c.toDataURL('image/jpeg',0.86)); }; im.onerror = function(){ toast('That file is not a photo.'); }; im.src = r.result; };
    r.readAsDataURL(file);
  }
  function avPop(){
    var pend = avGet(), o = document.createElement('div'); o.className = 'avov'; o.setAttribute('role','dialog'); o.setAttribute('aria-label','Choose your photo');
    o.innerHTML = '<div class="avsh"><div class="avh"><b>Your photo</b><button type="button" class="avx" data-av="x" aria-label="Close">×</button></div>'
      +'<div class="avpv" id="avpv">'+avHtml(pend)+'</div>'
      +'<div class="avrow"><label class="avbtn"><input type="file" accept="image/*" data-av="file" hidden><svg viewBox="0 0 24 24"><path d="M4 5h16v14H4zM4 15l4-4 4 4 3-3 5 5M15 9h.01"/></svg><span>Upload photo</span></label>'
      +'<label class="avbtn"><input type="file" accept="image/*" capture="user" data-av="file" hidden><svg viewBox="0 0 24 24"><path d="M4 8h3l2-3h6l2 3h3v11H4zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8"/></svg><span>Take a selfie</span></label></div>'
      +'<p class="avlab">Or pick an animal</p><div class="avgrid">'+avAni().map(function(a,i){ return '<button type="button" data-av="ani" data-i="'+i+'" style="background:'+a[1]+'" aria-label="Animal '+(i+1)+'">'+a[0]+'</button>'; }).join('')+'</div>'
      +'<div class="avfoot"><button type="button" class="avreset" data-av="reset">KDN athlete</button><button type="button" class="avsave" data-av="save">Save</button></div></div>';
    document.body.appendChild(o); document.documentElement.classList.add('gai-lock');
    var shut = function(){ o.classList.add('out'); document.documentElement.classList.remove('gai-lock'); setTimeout(function(){ if(o.parentNode) o.parentNode.removeChild(o); },180); };
    var pick = function(v){ pend = v; var pv = o.querySelector('#avpv'); pv.innerHTML = avHtml(v); pv.classList.remove('pop'); void pv.offsetWidth; pv.classList.add('pop'); o.querySelector('.avsave').classList.add('ready'); };
    o.addEventListener('click',function(e){
      if(e.target===o){ shut(); return; }
      var b = e.target.closest('[data-av]'); if(!b) return; var a = b.getAttribute('data-av');
      [].forEach.call(o.querySelectorAll('.avgrid button'),function(x){ x.classList.toggle('on',x===b); });
      if(a==='x') shut();
      else if(a==='ani') pick('ani:'+b.getAttribute('data-i'));
      else if(a==='reset') pick('');
      else if(a==='save'){
        avSet(pend); var ok = avGet()===(pend||'');
        shut(); if(typeof renderHome==='function') try{ renderHome(); }catch(x){}
        [].forEach.call(document.querySelectorAll('[data-av="open"]'),function(el){ var cam = el.querySelector('.hx-avcam'); el.innerHTML = avHtml()+(cam?cam.outerHTML:''); });
        toast(ok ? 'Photo saved.' : 'Could not save the photo on this device.');
      }
    });
    o.addEventListener('change',function(e){ var f = e.target.files && e.target.files[0]; if(f) avShrink(f,pick); });
  }
  document.addEventListener('click',function(e){ var b = e.target.closest && e.target.closest('[data-av="open"]'); if(b){ e.preventDefault(); avPop(); } });
