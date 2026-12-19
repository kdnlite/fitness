  /* ---------- Body journey 3D: a real 3D body that takes the exact shape of a weight and a height ----------
     Files from tools/body3d/make_body3d.py (Anny body model, built from measured MakeHuman bodies).
     The body for a weight is a mix of 9 measured bodies (thin..heavy x soft..muscular) plus a height shape:
     the app picks the mix whose own volume (x 1000 kg per m3) is your weight, at your own height.
     Drawn with three.js (loaded only when a body is shown). Turns under the finger and keeps spinning when flicked. */
  var B3 = (function(){
    var V = '1', DIR = 'assets/body3d/', META = null, MP = null, BODY = {}, TH = null, OK = null;
    function supported(){
      if(OK!==null) return OK;
      try{ var c = document.createElement('canvas'); OK = !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); }catch(e){ OK = false; }
      return OK;
    }
    function three(){ if(!TH) TH = import('./assets/vendor/three-kdn.min.js?v=187'); return TH; }
    function meta(){ if(!MP) MP = fetch(DIR+'body3d.json?v='+V).then(function(r){ if(!r.ok) throw new Error('meta'); return r.json(); }).then(function(j){ META = j; return j; }); return MP; }
    function body(g){
      g = g==='f' ? 'f' : 'm';
      if(!BODY[g]) BODY[g] = meta().then(function(M){ return fetch(DIR+'body-'+g+'.bin?v='+V).then(function(r){ if(!r.ok) throw new Error('bin'); return r.arrayBuffer(); }).then(function(b){ return parse(M,b,g); }); });
      return BODY[g];
    }
    function parse(M,buf,g){
      var nv = M.nv, ns = M.ns, nf = M.nf, o = 0, n3 = nv*3, i, k;
      var i16 = function(n){ var a = new Int16Array(buf,o,n); o += n*2; return a; };
      var b = i16(n3), base = new Float32Array(n3), ps = 1/M.posScale, ds = 1/M.deltaScale;
      for(i=0;i<n3;i++) base[i] = b[i]*ps;
      var D = []; for(k=0;k<12;k++){ var d = i16(n3), f = new Float32Array(n3); for(i=0;i<n3;i++) f[i] = d[i]*ds; D.push(f); }
      var uvr = new Uint16Array(buf,o,ns*2); o += ns*4; var uv = new Float32Array(ns*2); for(i=0;i<ns*2;i++) uv[i] = uvr[i]/65535;
      var map = new Uint16Array(buf,o,ns); o += ns*2;
      var fs = new Uint16Array(buf,o,nf*3); o += nf*6;
      var hair = new Uint8Array(buf,o,nv); o += nv; var arm = new Uint8Array(buf,o,nv); o += nv;
      var fo = new Uint16Array(nf*3); for(i=0;i<nf*3;i++) fo[i] = map[fs[i]];
      return {g:g, nv:nv, ns:ns, nf:nf, base:base, D:D, uv:uv, map:map, fs:fs, fo:fo, hair:hair, arm:arm, kp:M.kp, density:M.density||1000};
    }
    /* p: w = weight shape (0 thin, .5 average, 1 heavy; a little past both ends is allowed), mu = muscle (0..1), h = height shape (0..1), arm = -1 arms out .. 1 arms in */
    function shape(B,p,out){
      var n3 = B.nv*3, o = out || new Float32Array(n3), D = B.D, i, j;
      var G = [[D[0],D[3],D[5]],[D[1],null,D[6]],[D[2],D[4],D[7]]];
      var w = Math.max(-0.45,Math.min(1.6,p.w)), mu = Math.max(0,Math.min(1,p.mu||0)), h = Math.max(0,Math.min(1,p.h==null?.5:p.h)), a = Math.max(-1,Math.min(1,p.arm||0));
      var wi = w<=.5 ? 0 : 1, u = (w-wi*.5)/.5, mi = mu<=.5 ? 0 : 1, v = (mu-mi*.5)/.5;
      var L = [[G[wi][mi],(1-u)*(1-v)],[G[wi+1][mi],u*(1-v)],[G[wi][mi+1],(1-u)*v],[G[wi+1][mi+1],u*v]];
      if(h<.5) L.push([D[8],(.5-h)*2]); else if(h>.5) L.push([D[9],(h-.5)*2]);
      if(a<0) L.push([D[10],-a]); else if(a>0) L.push([D[11],a]);
      L = L.filter(function(x){ return x[0] && Math.abs(x[1])>1e-6; });
      o.set(B.base);
      for(j=0;j<L.length;j++){ var d = L[j][0], c = L[j][1]; for(i=0;i<n3;i++) o[i] += d[i]*c; }
      return o;
    }
    function height(B,P){ var lo = 1e9, hi = -1e9; for(var i=1;i<P.length;i+=3){ var y = P[i]; if(y<lo) lo = y; if(y>hi) hi = y; } return hi-lo; }
    function volume(B,P){
      var f = B.fo, s = 0;
      for(var i=0;i<f.length;i+=3){ var a = f[i]*3, b = f[i+1]*3, c = f[i+2]*3;
        var ax = P[a], ay = P[a+1], az = P[a+2], bx = P[b], by = P[b+1], bz = P[b+2], cx = P[c], cy = P[c+1], cz = P[c+2];
        s += ax*(by*cz-bz*cy) - ay*(bx*cz-bz*cx) + az*(bx*cy-by*cx); }
      return Math.abs(s)/6;
    }
    function kgOf(B,P){ return volume(B,P)*B.density; }
    /* find the body for a height (cm) and a weight (kg) at a given muscle level */
    var SOLVED = {};
    function solve(B,cm,kg,mu,arm){
      mu = mu||0; arm = arm||0; cm = Math.max(120,Math.min(215,cm||170));
      var key = B.g+'|'+cm.toFixed(1)+'|'+mu.toFixed(3)+'|'+arm.toFixed(3), S = SOLVED[key], P, p, lo, hi, it, mid, i;
      if(!S){
        /* the height shape for this height, then how many kg each weight shape weighs at that height (kept, so moving a slider is instant) */
        P = new Float32Array(B.nv*3); p = {w:.5, mu:mu, h:.5, arm:arm};
        lo = 0; hi = 1; for(it=0;it<18;it++){ mid = (lo+hi)/2; p.h = mid; shape(B,p,P); if(height(B,P)<cm/100) lo = mid; else hi = mid; } p.h = (lo+hi)/2;
        var ws = [], ks = []; for(i=0;i<=41;i++){ p.w = -0.45+i*0.05; shape(B,p,P); ws.push(p.w); ks.push(kgOf(B,P)); }
        S = SOLVED[key] = {h:p.h, ws:ws, ks:ks};
        var n = Object.keys(SOLVED); if(n.length>40) delete SOLVED[n[0]];
      }
      var ks = S.ks, ws = S.ws, w;
      if(kg<=ks[0]) w = ws[0]; else if(kg>=ks[ks.length-1]) w = ws[ws.length-1];
      else for(i=1;i<ks.length;i++) if(kg<=ks[i]){ w = ws[i-1]+(ws[i]-ws[i-1])*(kg-ks[i-1])/(ks[i]-ks[i-1]); break; }
      return {w:w, mu:mu, h:S.h, arm:arm, kg:kg, cm:cm, fit: kg>=ks[0] && kg<=ks[ks.length-1]};
    }
    function normals(B,P,N){
      var f = B.fo, n = N || new Float32Array(P.length), i; n.fill(0);
      for(i=0;i<f.length;i+=3){ var a = f[i]*3, b = f[i+1]*3, c = f[i+2]*3;
        var ux = P[b]-P[a], uy = P[b+1]-P[a+1], uz = P[b+2]-P[a+2], vx = P[c]-P[a], vy = P[c+1]-P[a+1], vz = P[c+2]-P[a+2];
        var x = uy*vz-uz*vy, y = uz*vx-ux*vz, z = ux*vy-uy*vx;
        n[a]+=x; n[a+1]+=y; n[a+2]+=z; n[b]+=x; n[b+1]+=y; n[b+2]+=z; n[c]+=x; n[c+1]+=y; n[c+2]+=z; }
      for(i=0;i<n.length;i+=3){ var l = Math.hypot(n[i],n[i+1],n[i+2])||1; n[i]/=l; n[i+1]/=l; n[i+2]/=l; }
      return n;
    }
    function kp(B,P,name){ var L = B.kp[name], x = 0, y = 0, z = 0; for(var i=0;i<L.length;i++){ var j = L[i][0]*3, w = L[i][1]; x += P[j]*w; y += P[j+1]*w; z += P[j+2]*w; } return [x,y,z]; }
    /* the final body on screen: hair volume, standing on the floor, centred on the hips */
    function finish(B,P,opt){
      var N = normals(B,P), i, amt = opt.hair==null ? (B.g==='f' ? 0.007 : 0.015) : opt.hair;
      if(amt>0) for(i=0;i<B.nv;i++){ var hw = B.hair[i]/255; if(!hw) continue; var j = i*3, bump = 1+0.35*Math.sin(P[j]*230)*Math.sin(P[j+1]*190+P[j+2]*170); var d = amt*hw*bump; P[j]+=N[j]*d; P[j+1]+=N[j+1]*d; P[j+2]+=N[j+2]*d; }
      var lo = 1e9; for(i=1;i<P.length;i+=3) if(P[i]<lo) lo = P[i];
      var hl = kp(B,P,'left_hip'), hr = kp(B,P,'right_hip'), cx = (hl[0]+hr[0])/2, cz = (hl[2]+hr[2])/2;
      for(i=0;i<P.length;i+=3){ P[i]-=cx; P[i+1]-=lo; P[i+2]-=cz; }
      return normals(B,P,N);
    }

    /* ---------- drawing ---------- */
    var TEXC = {}, LIVE = [];
    function texture(T,src){
      if(src && typeof src!=='string'){ var t = new T.CanvasTexture(src); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return Promise.resolve(t); }
      if(TEXC[src]) return TEXC[src];
      return TEXC[src] = new Promise(function(ok,no){ var im = new Image(); im.decoding = 'async'; im.onload = function(){ var t = new T.Texture(im); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; ok(t); }; im.onerror = function(){ delete TEXC[src]; no(new Error('tex')); }; im.src = src; });
    }
    function floorTex(T){
      var c = document.createElement('canvas'); c.width = c.height = 256; var x = c.getContext('2d');
      var g = x.createRadialGradient(128,128,0,128,128,128); g.addColorStop(0,'rgba(0,0,0,.55)'); g.addColorStop(.45,'rgba(0,0,0,.25)'); g.addColorStop(.7,'rgba(0,0,0,0)'); g.addColorStop(1,'rgba(0,0,0,0)');
      x.fillStyle = g; x.fillRect(0,0,256,256);
      x.strokeStyle = 'rgba(233,207,156,.85)'; x.lineWidth = 3; x.beginPath(); x.arc(128,128,112,0,6.283); x.stroke();
      x.strokeStyle = 'rgba(233,207,156,.3)'; x.lineWidth = 8; x.beginPath(); x.arc(128,128,104,0,6.283); x.stroke();
      var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
    }
    /* el: an empty box; o: {g, kg, cm, mu, arm, tex, hair, floor, onReady}. Returns a handle: set({kg,cm,mu,arm}, ms), spin(deg), destroy() */
    function view(el,o){
      var H = {el:el, dead:false, o:o, ang:0.35, vel:0, pending:null};
      if(!supported()){ H.failed = true; return H; }
      var T, B, ren, scene, cam, grp, mesh, geo, pos, nor, P, cur = null, tgt = null, tw = null, raf = 0, last = 0, bun = null, W = 0, Ht = 0, ro = null;
      H.set = function(q,ms){ H.pending = {q:q, ms:ms==null?450:ms}; if(B) apply(); };
      H.spin = function(dv){ H.vel += dv; kick(); };
      H.destroy = function(){ H.dead = true; cancelAnimationFrame(raf); if(ro) ro.disconnect(); if(ren){ ren.dispose(); if(geo) geo.dispose(); try{ ren.forceContextLoss(); }catch(e){} if(ren.domElement.parentNode) ren.domElement.parentNode.removeChild(ren.domElement); } };
      Promise.all([three(), body(o.g)]).then(function(r){
        if(H.dead) return; T = r[0]; B = r[1];
        ren = new T.WebGLRenderer({antialias:true, alpha:true, powerPreference:'low-power'});
        ren.setPixelRatio(Math.min(2,window.devicePixelRatio||1)); ren.outputColorSpace = T.SRGBColorSpace; ren.toneMapping = T.ACESFilmicToneMapping; ren.toneMappingExposure = 1.08;
        var cv = ren.domElement; cv.className = 'b3cv'; cv.setAttribute('aria-hidden','true'); el.appendChild(cv);
        scene = new T.Scene(); cam = new T.PerspectiveCamera(18,1,0.05,30);
        scene.add(new T.HemisphereLight(0xfff6ea,0x3b3328,1.35));
        var key = new T.DirectionalLight(0xfff1de,2.1); key.position.set(1.6,2.6,2.8); scene.add(key);
        var rim = new T.DirectionalLight(0xe9c88a,1.9); rim.position.set(-2.2,2.2,-2.6); scene.add(rim);
        var fill = new T.DirectionalLight(0xdfe8ff,0.55); fill.position.set(-2.5,1.2,1.5); scene.add(fill);
        geo = new T.BufferGeometry(); pos = new Float32Array(B.ns*3); nor = new Float32Array(B.ns*3);
        geo.setAttribute('position',new T.BufferAttribute(pos,3)); geo.setAttribute('normal',new T.BufferAttribute(nor,3)); geo.setAttribute('uv',new T.BufferAttribute(B.uv,2));
        geo.setIndex(new T.BufferAttribute(B.fs,1));
        var mat = new T.MeshStandardMaterial({color:0xffffff, roughness:0.72, metalness:0.0});
        mesh = new T.Mesh(geo,mat); grp = new T.Group(); grp.add(mesh); scene.add(grp);
        if(o.floor!==false){ var fl = new T.Mesh(new T.CircleGeometry(0.46,48), new T.MeshBasicMaterial({map:floorTex(T), transparent:true, depthWrite:false})); fl.rotation.x = -Math.PI/2; fl.position.y = 0.002; scene.add(fl); H.floor = fl; }
        if(B.g==='f' && o.bun!==false){ bun = new T.Mesh(new T.SphereGeometry(0.052,20,14), new T.MeshStandardMaterial({color:0x221610, roughness:0.85})); grp.add(bun); }
        texture(T,o.tex || DIR+'skin-'+B.g+'.webp?v='+V).then(function(t){ if(H.dead) return; mat.map = t; mat.needsUpdate = true; kick(); }).catch(function(){ mat.color.set(0xb07a58); kick(); });
        P = new Float32Array(B.nv*3);
        cur = solve(B,o.cm,o.kg,o.mu,o.arm); build(cur); size();
        if(window.ResizeObserver){ ro = new ResizeObserver(function(){ size(); kick(); }); ro.observe(el); }
        wire(); if(H.pending) apply(); kick();
        el.classList.add('b3on'); if(o.onReady) o.onReady(H);
      }).catch(function(e){ H.failed = true; if(o.onFail) o.onFail(e); });
      function build(p){
        shape(B,p,P); var N = finish(B,P,o), m = B.map, i, j, s;
        for(s=0;s<B.ns;s++){ i = m[s]*3; j = s*3; pos[j] = P[i]; pos[j+1] = P[i+1]; pos[j+2] = P[i+2]; nor[j] = N[i]; nor[j+1] = N[i+1]; nor[j+2] = N[i+2]; }
        geo.attributes.position.needsUpdate = true; geo.attributes.normal.needsUpdate = true; geo.computeBoundingSphere();
        var top = 0; for(i=1;i<P.length;i+=3) if(P[i]>top) top = P[i]; H.top = top;
        if(bun){ var a = kp(B,P,'left_ear'), b = kp(B,P,'right_ear'); bun.position.set((a[0]+b[0])/2, Math.max(a[1],b[1])+0.065, (a[2]+b[2])/2-0.085); }
        H.p = p;
      }
      function size(){
        var w = el.clientWidth||100, h = el.clientHeight||150; if(w===W && h===Ht) return; W = w; Ht = h;
        ren.setSize(w,h,false); cam.aspect = w/h;
        var bh = (H.top||1.75)*1.1, tf = Math.tan(cam.fov*Math.PI/360), dist = Math.max(bh/(2*tf), (0.75)/(2*tf*cam.aspect));
        if(o.zoom) dist /= o.zoom;
        cam.position.set(0,bh*0.52,dist); cam.lookAt(0,bh*0.47,0); cam.updateProjectionMatrix();
      }
      function apply(){
        var q = H.pending.q, ms = H.pending.ms; H.pending = null;
        if(q.tex!==undefined && mesh){ texture(T,q.tex || DIR+'skin-'+B.g+'.webp?v='+V).then(function(t){ mesh.material.map = t; mesh.material.needsUpdate = true; kick(); }); }
        if(q.kg==null && q.cm==null && q.mu==null && q.arm==null) return;
        o.kg = q.kg!=null ? q.kg : o.kg; o.cm = q.cm!=null ? q.cm : o.cm; if(q.mu!=null) o.mu = q.mu; if(q.arm!=null) o.arm = q.arm;
        tgt = solve(B,o.cm,o.kg,o.mu,o.arm);
        if(!ms){ cur = tgt; build(cur); kick(); return; }
        tw = {a:cur, b:tgt, t0:performance.now(), ms:ms}; kick();
      }
      function frame(t){
        raf = 0; if(H.dead) return;
        if(!el.isConnected){ H.destroy(); return; }
        var dt = last ? Math.min(0.05,(t-last)/1000) : 0.016; last = t; var more = false;
        if(tw){ var k = Math.min(1,(t-tw.t0)/tw.ms), e = k<.5 ? 2*k*k : 1-Math.pow(-2*k+2,2)/2, a = tw.a, b = tw.b;
          cur = {w:a.w+(b.w-a.w)*e, mu:a.mu+(b.mu-a.mu)*e, h:a.h+(b.h-a.h)*e, arm:(a.arm||0)+((b.arm||0)-(a.arm||0))*e}; build(cur);
          if(k>=1){ cur = b; tw = null; } else more = true; }
        if(!H.drag && Math.abs(H.vel)>0.02){ H.ang += H.vel*dt; H.vel *= Math.exp(-dt*2.2); more = true; } else if(!H.drag) H.vel = 0;
        grp.rotation.y = H.ang;
        ren.render(scene,cam);
        if(more || H.drag) raf = requestAnimationFrame(frame); else last = 0;
      }
      function kick(){ if(!raf && ren) raf = requestAnimationFrame(frame); }
      H.kick = kick;
      /* PUBG-lobby turning: follows the finger 1:1, keeps spinning after a flick and slows down by itself */
      function wire(){
        var lx = 0, lt = 0, sx = 0, sy = 0, dir = 0;
        el.addEventListener('pointerdown',function(e){ H.drag = true; dir = 0; lx = sx = e.clientX; sy = e.clientY; lt = performance.now(); H.vel = 0; el.__mv = 0; kick(); });
        el.addEventListener('pointermove',function(e){ if(!H.drag) return;
          if(!dir){ var ax = Math.abs(e.clientX-sx), ay = Math.abs(e.clientY-sy); if(ax<4 && ay<4) return; dir = ax>=ay ? 1 : 2; if(dir===1 && el.setPointerCapture) try{ el.setPointerCapture(e.pointerId); }catch(x){} }
          if(dir!==1){ H.drag = false; return; }
          var now = performance.now(), dx = e.clientX-lx, dtt = Math.max(1,now-lt); lx = e.clientX; lt = now; el.__mv = (el.__mv||0)+Math.abs(dx);
          var k = 6.5/Math.max(160,el.clientWidth); H.ang += dx*k; H.vel = H.vel*0.4 + (dx*k/(dtt/1000))*0.6; kick(); });
        var up = function(){ if(!H.drag) return; H.drag = false; if(performance.now()-lt>90) H.vel = 0; H.vel = Math.max(-28,Math.min(28,H.vel)); kick(); };
        el.addEventListener('pointerup',up); el.addEventListener('pointercancel',up);
      }
      LIVE.push(H);
      if(!view.sweep) view.sweep = setInterval(function(){ for(var i=LIVE.length-1;i>=0;i--){ var h = LIVE[i]; if(h.dead || !h.el.isConnected){ if(!h.dead) h.destroy(); LIVE.splice(i,1); } } },3000);
      return H;
    }
    return {supported:supported, body:body, shape:shape, solve:solve, height:height, volume:volume, kgOf:kgOf, normals:normals, finish:finish, kp:kp, view:view, three:three, meta:meta, live:LIVE};
  })();
