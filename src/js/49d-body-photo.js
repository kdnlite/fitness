  /* ---------- "Make it look like me": a 3D character from 4 photos, made on this phone ----------
     1. Finds you in each photo with MediaPipe pose (body outline + 33 body points). The photos never leave the phone:
        only the finder program and its model file are downloaded (from jsDelivr and Google), once.
     2. Picks the 3D body (49c-body3d.js) that has your weight and height AND the outline of your photos:
        your shoulders, chest, waist, hips and thighs, seen from the front and from the side.
     3. Paints your photos onto that body (front, back and both sides, each where it faces the camera; hidden parts are
        not painted from the wrong photo), with your face lined up on the face. The plain wall is never used.
     Because the paint sits on the 3D body, the body itself gets thinner or heavier with your plan, not the picture. */
  var BP = (function(){
    /* MediaPipe tasks-vision 1.5.0 + pose_landmarker_full, kept in /mp on kdnfitness.com (not inside the phone app, which loads them from the website) */
    var MPB = ((window.Capacitor || window.KDN_APP) ? 'https://kdnfitness.com' : '')+'/mp', MODEL = MPB+'/pose_landmarker_full.task';
    var TS = 1024, WORK = 960, LM = null;
    function sleep(){ return new Promise(function(ok){ setTimeout(ok,0); }); }
    function fail(msg){ var e = new Error(msg); e.user = msg; throw e; }
    function landmarker(){
      if(LM) return LM;
      LM = import(MPB+'/vision_bundle.mjs?v=150').then(function(V){
        return V.FilesetResolver.forVisionTasks(MPB).then(function(fs){
          var mk = function(dg){ return V.PoseLandmarker.createFromOptions(fs,{baseOptions:{modelAssetPath:MODEL, delegate:dg}, runningMode:'IMAGE', numPoses:1, outputSegmentationMasks:true, minPoseDetectionConfidence:0.4}); };
          return mk('GPU').catch(function(){ return mk('CPU'); });
        });
      });
      LM.catch(function(){ LM = null; });
      return LM;
    }
    function loadImg(file){
      return new Promise(function(ok,no){ var u = URL.createObjectURL(file), im = new Image();
        im.onload = function(){ var sc = Math.min(1,WORK/Math.max(im.naturalWidth,im.naturalHeight)), W = Math.round(im.naturalWidth*sc), H = Math.round(im.naturalHeight*sc);
          var c = document.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im,0,0,W,H); URL.revokeObjectURL(u); ok(c); };
        im.onerror = function(){ URL.revokeObjectURL(u); no(new Error('img')); }; im.src = u; });
    }
    /* body outline: smooth the finder's mask, keep the biggest piece (you), shrink it 2 px so no wall colour is kept at the edge */
    function cleanMask(raw,W,H,px){
      var N = W*H, m = new Uint8Array(N), i, x, y;
      for(i=0;i<N;i++) m[i] = raw[i]>0.5 ? 1 : 0;
      var lab = new Int32Array(N), Q = new Int32Array(N), best = 0, bestN = 0, id = 0;
      for(i=0;i<N;i++){ if(!m[i] || lab[i]) continue; id++; var qh = 0, qt = 0, cnt = 0; Q[qt++] = i; lab[i] = id;
        while(qh<qt){ var q = Q[qh++], qx = q%W, qy = (q/W)|0; cnt++;
          if(qx>0 && m[q-1] && !lab[q-1]){ lab[q-1] = id; Q[qt++] = q-1; } if(qx<W-1 && m[q+1] && !lab[q+1]){ lab[q+1] = id; Q[qt++] = q+1; }
          if(qy>0 && m[q-W] && !lab[q-W]){ lab[q-W] = id; Q[qt++] = q-W; } if(qy<H-1 && m[q+W] && !lab[q+W]){ lab[q+W] = id; Q[qt++] = q+W; } }
        if(cnt>bestN){ bestN = cnt; best = id; } }
      for(i=0;i<N;i++) m[i] = lab[i]===best ? 1 : 0;
      if(px) wallOff(m,px,W,H);
      var full = m.slice(), e = m;
      for(var k=0;k<2;k++){ var n2 = e.slice(); for(y=1;y<H-1;y++) for(x=1;x<W-1;x++){ i = y*W+x; if(e[i] && (!e[i-1] || !e[i+1] || !e[i-W] || !e[i+W])) n2[i] = 0; } e = n2; }
      return {full:full, core:e, n:bestN};
    }
    /* the finder's outline can take in a few pixels of wall (a green or white line round you, the gap between arm and body):
       learn the wall and floor colours from the photo's edges, then remove wall-coloured pixels near the outline and in closed gaps */
    function wallOff(m,p,W,H){
      var bins = {}, tot = 0, x, y, i, k;
      var add = function(q){ var key = (p[q*4]>>4)+'_'+(p[q*4+1]>>4)+'_'+(p[q*4+2]>>4); bins[key] = (bins[key]||0)+1; tot++; };
      for(x=0;x<W;x+=2){ add(x); add(W+x); add((H-1)*W+x); add((H-2)*W+x); } for(y=0;y<H;y+=2){ add(y*W); add(y*W+1); add(y*W+W-1); add(y*W+W-2); }
      var keys = Object.keys(bins).sort(function(a,b){ return bins[b]-bins[a]; }), pal = [], acc = 0;
      for(k=0;k<keys.length && acc<tot*0.85 && pal.length<16;k++){ acc += bins[keys[k]]; var c = keys[k].split('_'); pal.push([+c[0]*16+8,+c[1]*16+8,+c[2]*16+8]); }
      var near = function(q,t){ var r = p[q*4], g = p[q*4+1], b = p[q*4+2]; for(var j=0;j<pal.length;j++){ if(Math.abs(r-pal[j][0])+Math.abs(g-pal[j][1])+Math.abs(b-pal[j][2])<t) return true; } return false; };
      /* 1. from the outline inward, at most 14 px */
      var N = W*H, dist = new Int16Array(N).fill(-1), Q = new Int32Array(N), qh = 0, qt = 0;
      for(i=0;i<N;i++){ if(!m[i]) continue; x = i%W; y = (i/W)|0; if(x===0 || y===0 || x===W-1 || y===H-1 || !m[i-1] || !m[i+1] || !m[i-W] || !m[i+W]){ if(near(i,60)){ dist[i] = 0; Q[qt++] = i; } } }
      while(qh<qt){ var q = Q[qh++], qx = q%W, qy = (q/W)|0; m[q] = 0; if(dist[q]>=14) continue;
        var nb = [qx>0?q-1:-1, qx<W-1?q+1:-1, qy>0?q-W:-1, qy<H-1?q+W:-1];
        for(k=0;k<4;k++){ var r = nb[k]; if(r<0 || !m[r] || dist[r]>=0) continue; if(near(r,60)){ dist[r] = dist[q]+1; Q[qt++] = r; } } }
      /* 2. closed gaps (between arm and body) that are clearly wall */
      var seen = new Uint8Array(N), list = new Int32Array(N), area = 0; for(i=0;i<N;i++) if(m[i]) area++;
      for(i=0;i<N;i++){ if(!m[i] || seen[i] || !near(i,34)) continue; var n = 0; qh = qt = 0; Q[qt++] = i; seen[i] = 1;
        while(qh<qt){ var a = Q[qh++]; list[n++] = a; var ax = a%W, ay = (a/W)|0, nb2 = [ax>0?a-1:-1, ax<W-1?a+1:-1, ay>0?a-W:-1, ay<H-1?a+W:-1];
          for(k=0;k<4;k++){ var b2 = nb2[k]; if(b2<0 || seen[b2] || !m[b2] || !near(b2,34)) continue; seen[b2] = 1; Q[qt++] = b2; } }
        if(n>=40 && n<area*0.04) for(k=0;k<n;k++) m[list[k]] = 0; }
    }
    /* every wall pixel takes the colour of the nearest body pixel, so a point that falls just outside your outline still gets your colour */
    function fillOut(img,core,W,H){
      var p = img.data, N = W*H, have = core.slice(), Q = new Int32Array(N), qh = 0, qt = 0, i;
      for(i=0;i<N;i++) if(have[i]){ var x = i%W, y = (i/W)|0; if((x>0 && !have[i-1]) || (x<W-1 && !have[i+1]) || (y>0 && !have[i-W]) || (y<H-1 && !have[i+W])) Q[qt++] = i; }
      while(qh<qt){ var q = Q[qh++], qx = q%W, qy = (q/W)|0, nb = [qx>0?q-1:-1, qx<W-1?q+1:-1, qy>0?q-W:-1, qy<H-1?q+W:-1];
        for(var k=0;k<4;k++){ var r = nb[k]; if(r<0 || have[r]) continue; have[r] = 1; p[r*4] = p[q*4]; p[r*4+1] = p[q*4+1]; p[r*4+2] = p[q*4+2]; Q[qt++] = r; } }
      return img;
    }
    function detect(lm,cv,name){
      var r = lm.detect(cv), W = cv.width, H = cv.height;
      if(!r || !r.landmarks || !r.landmarks.length || !r.segmentationMasks || !r.segmentationMasks.length) fail('We could not find your whole body in the '+name+' photo. Stand back so your head and feet are in the photo.');
      var mk = r.segmentationMasks[0], raw = mk.getAsFloat32Array(), mw = mk.width, mh = mk.height;
      var M = raw; if(mw!==W || mh!==H){ M = new Float32Array(W*H); for(var y=0;y<H;y++) for(var x=0;x<W;x++) M[y*W+x] = raw[Math.min(mh-1,(y*mh/H)|0)*mw+Math.min(mw-1,(x*mw/W)|0)]; }
      var L = r.landmarks[0].map(function(p){ return {x:p.x*W, y:p.y*H, v:p.visibility==null?1:p.visibility}; });
      try{ mk.close(); }catch(e){}
      var img = cv.getContext('2d').getImageData(0,0,W,H), c = cleanMask(M,W,H,img.data); if(c.n < W*H*0.03) fail('The '+name+' photo is too far away or too dark. Please take it again closer, in good light.');
      var minY = H, maxY = 0, i; for(i=0;i<W*H;i++) if(c.full[i]){ var yy = (i/W)|0; if(yy<minY) minY = yy; if(yy>maxY) maxY = yy; }
      if(minY<2 || maxY>H-3) fail('In the '+name+' photo part of your body is cut off. Please keep your head and feet inside the photo.');
      fillOut(img,c.core,W,H);
      return {W:W, H:H, L:L, mask:c.full, core:c.core, img:img.data, top:minY, bot:maxY, name:name};
    }
    /* each view: which way the camera looks and how a 3D point lands in the photo (person faces +z, their left is +x) */
    var VIEWS = {front:{a:[1,0,0], d:[0,0,1]}, back:{a:[-1,0,0], d:[0,0,-1]}, right:{a:[0,0,1], d:[-1,0,0]}, left:{a:[0,0,-1], d:[1,0,0]}};
    function horiz(v,x,y,z){ var a = VIEWS[v].a; return a[0]*x+a[2]*z; }
    function depth(v,x,y,z){ var d = VIEWS[v].d; return d[0]*x+d[2]*z; }
    /* line the photo up with the body: mirror it if needed, same height from head to feet, centred on the hips */
    function align(ph,v,P,B,top,ff){
      var L = ph.L, f = 1, ear = (L[7].v>L[8].v ? L[7] : L[8]);
      if(v==='front') f = L[11].x > L[12].x ? 1 : -1;
      else if(v==='back') f = ff||1;   /* the finder can swap left and right from behind: use the front photo's camera */
      else if(v==='right') f = L[0].x > ear.x ? 1 : -1;
      else f = L[0].x < ear.x ? 1 : -1;
      /* height scale from the floor to the eyes (ears from behind): hair does not change it */
      var ry, my;
      if(v==='back'){ ry = (L[7].y+L[8].y)/2; my = (B3.kp(B,P,'left_ear')[1]+B3.kp(B,P,'right_ear')[1])/2; }
      else if(v==='front'){ ry = (L[2].y+L[5].y)/2; my = (B3.kp(B,P,'left_eye')[1]+B3.kp(B,P,'right_eye')[1])/2; }
      else { var e = L[2].v>L[5].v ? L[2] : L[5]; ry = e.y; my = (B3.kp(B,P,'left_eye')[1]+B3.kp(B,P,'right_eye')[1])/2; }
      var s = (ph.bot-ry)/Math.max(0.5,my); if(!(s>0) || Math.abs(s-(ph.bot-ph.top)/top)/s>0.25) s = (ph.bot-ph.top)/(top+0.02);
      ph.T = {f:f, s:s, cx:(L[23].x+L[24].x)/2, oy:ph.bot};
      return ph.T;
    }
    function toImg(ph,v,x,y,z){ var T = ph.T; return [T.cx + T.f*T.s*horiz(v,x,y,z), T.oy - T.s*y]; }
    /* outline widths in metres at a height y (metres from the floor) in a photo; the arms are cut off */
    function photoWidth(ph,v,y){
      var T = ph.T, row = Math.round(T.oy - T.s*y), W = ph.W; if(row<0 || row>=ph.H) return 0;
      var cx = Math.round(T.cx), m = ph.mask, o = row*W; if(!m[o+cx]){ for(var k=1;k<25 && !m[o+cx];k++){ if(m[o+cx+k]){ cx += k; break; } if(m[o+cx-k]){ cx -= k; break; } } }
      if(!m[o+cx]) return 0;
      var a = cx, b = cx; while(a>0 && m[o+a-1]) a--; while(b<W-1 && m[o+b+1]) b++;
      if(v==='front' || v==='back'){
        /* arms pressed against the sides: stop at the inner edge of each arm line */
        var L = ph.L, cut = function(sh,el,wr){ var pts = [L[sh],L[el],L[wr]], xs = null;
          for(var i=0;i<2;i++){ var p = pts[i], q = pts[i+1]; if((row-p.y)*(row-q.y)<=0 && q.y!==p.y){ xs = p.x+(q.x-p.x)*(row-p.y)/(q.y-p.y); break; } } return xs; };
        var aw = 0.04*T.s, x1 = cut(11,13,15), x2 = cut(12,14,16);
        [x1,x2].forEach(function(xa){ if(xa==null) return; if(xa>cx && b>xa-aw) b = Math.max(cx+1,Math.round(xa-aw)); if(xa<cx && a<xa+aw) a = Math.min(cx-1,Math.round(xa+aw)); });
      }
      return (b-a+1)/T.s;
    }
    function meshWidth(B,P,v,y){
      var lo = 1e9, hi = -1e9, n = 0;
      for(var i=0;i<B.nv;i++){ if(B.arm[i]>60) continue; var j = i*3; if(Math.abs(P[j+1]-y)>0.012) continue; var h = horiz(v,P[j],P[j+1],P[j+2]); if(h<lo) lo = h; if(h>hi) hi = h; n++; }
      return n ? hi-lo : 0;
    }
    function levels(B,P){
      var sh = B3.kp(B,P,'left_shoulder')[1], hp = B3.kp(B,P,'left_hip')[1], kn = B3.kp(B,P,'left_knee')[1];
      return [['chest',hp+0.72*(sh-hp),1], ['waist',hp+0.42*(sh-hp),1.4], ['belly',hp+0.22*(sh-hp),1.4], ['hips',hp,1.2], ['thigh',hp-0.3*(hp-kn),1]];
    }
    /* where your arms are in a photo (thick lines along shoulder, elbow, wrist, hand): body points never take arm colours and arm points never take body colours */
    function armMask(ph){
      var c = document.createElement('canvas'); c.width = ph.W; c.height = ph.H; var x = c.getContext('2d'), L = ph.L;
      x.strokeStyle = '#fff'; x.lineCap = 'round'; x.lineJoin = 'round'; x.lineWidth = Math.max(6,0.095*ph.T.s);
      [[11,13,15,19],[12,14,16,20]].forEach(function(a){ if(L[a[1]].v<0.3 && L[a[2]].v<0.3) return; x.beginPath(); x.moveTo((L[a[0]].x*2+L[a[1]].x)/3,(L[a[0]].y*2+L[a[1]].y)/3); for(var i=1;i<a.length;i++) x.lineTo(L[a[i]].x,L[a[i]].y); x.stroke(); });
      var d = x.getImageData(0,0,ph.W,ph.H).data, m = new Uint8Array(ph.W*ph.H); for(var i=0;i<m.length;i++) m[i] = d[i*4+3]>100 ? 1 : 0; ph.arm = m;
    }
    /* raster helpers */
    function zbuf(ph,v,B,P){
      var W = ph.W, H = ph.H, Z = new Float32Array(W*H).fill(-1e9), f = B.fo, X = new Float32Array(B.nv), Y = new Float32Array(B.nv), D = new Float32Array(B.nv), i;
      for(i=0;i<B.nv;i++){ var j = i*3, q = toImg(ph,v,P[j],P[j+1],P[j+2]); X[i] = q[0]; Y[i] = q[1]; D[i] = depth(v,P[j],P[j+1],P[j+2]); }
      for(i=0;i<f.length;i+=3){ var a = f[i], b = f[i+1], c = f[i+2];
        var x0 = Math.max(0,Math.floor(Math.min(X[a],X[b],X[c]))), x1 = Math.min(W-1,Math.ceil(Math.max(X[a],X[b],X[c]))), y0 = Math.max(0,Math.floor(Math.min(Y[a],Y[b],Y[c]))), y1 = Math.min(H-1,Math.ceil(Math.max(Y[a],Y[b],Y[c])));
        var dd = (Y[b]-Y[c])*(X[a]-X[c])+(X[c]-X[b])*(Y[a]-Y[c]); if(Math.abs(dd)<1e-9) continue;
        for(var yy=y0;yy<=y1;yy++) for(var xx=x0;xx<=x1;xx++){ var px = xx+.5, py = yy+.5;
          var l1 = ((Y[b]-Y[c])*(px-X[c])+(X[c]-X[b])*(py-Y[c]))/dd, l2 = ((Y[c]-Y[a])*(px-X[c])+(X[a]-X[c])*(py-Y[c]))/dd, l3 = 1-l1-l2;
          if(l1<0 || l2<0 || l3<0) continue; var z = l1*D[a]+l2*D[b]+l3*D[c], k = yy*W+xx; if(z>Z[k]) Z[k] = z; } }
      ph.Z = Z;
    }
    function sample(ph,u,v,out,w){
      var W = ph.W, H = ph.H; u = Math.max(0,Math.min(W-1.001,u)); v = Math.max(0,Math.min(H-1.001,v));
      var x0 = u|0, y0 = v|0, fx = u-x0, fy = v-y0, p = ph.img, i00 = (y0*W+x0)*4, i10 = i00+4, i01 = i00+W*4, i11 = i01+4;
      for(var c=0;c<3;c++) out[c] += w*((p[i00+c]*(1-fx)+p[i10+c]*fx)*(1-fy)+(p[i01+c]*(1-fx)+p[i11+c]*fx)*fy);
    }

    function make(files,o,prog){
      var t0 = Date.now(), B, phs = {}, order = ['front','right','back','left'], names = {front:'front', right:'right side', back:'back', left:'left side'};
      var tick = setInterval(function(){ var e = (Date.now()-t0)/1000; if(!phs.front) prog('Downloading the body finder (once, about 20 MB)', Math.min(0.28,0.02+e/120)); },500);
      return Promise.all([landmarker(), B3.body(o.g)]).then(function(r){
        clearInterval(tick); var lm = r[0]; B = r[1];
        return order.reduce(function(pr,v,i){ return pr.then(function(){ prog('Finding your body in the '+names[v]+' photo', 0.3+i*0.06);
          return loadImg(files[v]).then(function(cv){ return sleep().then(function(){ phs[v] = detect(lm,cv,names[v]); }); }); }); }, Promise.resolve());
      }).then(function(){
        prog('Measuring your shoulders, chest, waist and hips', 0.55); return sleep();
      }).then(function(){
        /* arm angle from the front photo */
        var L = phs.front.L, ang = function(s,w){ return Math.atan2(Math.abs(L[w].x-L[s].x), Math.abs(L[w].y-L[s].y)); };
        var pa = (ang(11,15)+ang(12,16))/2, P = new Float32Array(B.nv*3), meshAng = function(a){ B3.shape(B,{w:.5,mu:.2,h:.5,arm:a},P); var s = B3.kp(B,P,'left_shoulder'), w = B3.kp(B,P,'left_wrist'); return Math.atan2(Math.abs(w[0]-s[0]),Math.abs(w[1]-s[1])); };
        var a0 = meshAng(-1), a1 = meshAng(0), a2 = meshAng(1), arm = pa>=a1 ? -Math.min(1,(pa-a1)/Math.max(1e-3,a0-a1)) : Math.min(1,(a1-pa)/Math.max(1e-3,a1-a2));
        /* which body shape has your outline at your weight and height */
        var best = null, mu, k;
        for(mu=0;mu<=1.0001;mu+=0.05){
          var p = B3.solve(B,o.cm,o.kg,mu,arm); B3.shape(B,p,P); B3.finish(B,P,{hair:0});
          var top = 0; for(k=1;k<P.length;k+=3) if(P[k]>top) top = P[k];
          var ff = align(phs.front,'front',P,B,top).f; order.forEach(function(v){ if(v!=='front') align(phs[v],v,P,B,top,ff); });
          var err = 0, n = 0;
          levels(B,P).forEach(function(lv){ ['front','right'].forEach(function(v){ var a = photoWidth(phs[v],v,lv[1]), b = meshWidth(B,P,v,lv[1]); if(a>0.05 && b>0.05){ var e = (b-a)/a; err += lv[2]*e*e; n += lv[2]; } }); });
          err = n ? err/n : 9;
          if(!best || err<best.err) best = {mu:mu, arm:arm, err:err, p:p};
        }
        return best;
      }).then(function(best){
        prog('Building your 3D body', 0.62);
        var P = B3.shape(B,best.p), N = B3.finish(B,P,{hair:0}), top = 0, k;
        for(k=1;k<P.length;k+=3) if(P[k]>top) top = P[k];
        var ff = align(phs.front,'front',P,B,top).f; order.forEach(function(v){ if(v!=='front') align(phs[v],v,P,B,top,ff); zbuf(phs[v],v,B,P); armMask(phs[v]); });
        /* your face on the model's face: line up the eyes and the nose in the front photo */
        var F = phs.front, L = F.L, me = B3.kp(B,P,'left_eye'), re = B3.kp(B,P,'right_eye'), mn = B3.kp(B,P,'nose');
        var pe = toImg(F,'front',(me[0]+re[0])/2,(me[1]+re[1])/2,(me[2]+re[2])/2), pd = Math.hypot.apply(null,(function(){ var a = toImg(F,'front',me[0],me[1],me[2]), b = toImg(F,'front',re[0],re[1],re[2]); return [a[0]-b[0],a[1]-b[1]]; })());
        var pn = toImg(F,'front',mn[0],mn[1],mn[2]), fe = {x:(L[2].x+L[5].x)/2, y:(L[2].y+L[5].y)/2}, fd = Math.hypot(L[2].x-L[5].x,L[2].y-L[5].y), fn = L[0];
        var fs = (pd>2 && fd>2) ? Math.max(0.6,Math.min(1.6,fd/pd)) : 1, fsy = Math.abs(pn[1]-pe[1])>1 ? Math.max(0.6,Math.min(1.6,(fn.y-fe.y)/(pn[1]-pe[1]))) : fs;
        var neckY = B3.kp(B,P,'left_shoulder')[1]+0.03, chinY = mn[1]-0.05;
        if(/pvdbg/.test(location.search)) window.__bp = {phs:phs, P:P, B:B, best:best, toImg:toImg, order:order};
        return {P:P, N:N, best:best, face:{pe:pe, fe:fe, s:fs, sy:fsy, neckY:neckY, chinY:chinY}};
      }).then(function(st){
        prog('Painting your photos on your 3D body', 0.68);
        var P = st.P, N = st.N, fc = st.face, cv = document.createElement('canvas'); cv.width = cv.height = TS;
        var x = cv.getContext('2d'), out = x.createImageData(TS,TS), D = out.data, cov = new Uint8Array(TS*TS);
        var uv = B.uv, map = B.map, fs = B.fs, nt = fs.length/3, t = 0, col = [0,0,0], VV = order;
        var step = function(){
          var end = Math.min(nt,t+1400);
          for(;t<end;t++){
            var s0 = fs[t*3], s1 = fs[t*3+1], s2 = fs[t*3+2], u0 = uv[s0*2]*TS, v0 = (1-uv[s0*2+1])*TS, u1 = uv[s1*2]*TS, v1 = (1-uv[s1*2+1])*TS, u2 = uv[s2*2]*TS, v2 = (1-uv[s2*2+1])*TS;
            var x0 = Math.max(0,Math.floor(Math.min(u0,u1,u2))), x1 = Math.min(TS-1,Math.ceil(Math.max(u0,u1,u2))), y0 = Math.max(0,Math.floor(Math.min(v0,v1,v2))), y1 = Math.min(TS-1,Math.ceil(Math.max(v0,v1,v2)));
            var dd = (v1-v2)*(u0-u2)+(u2-u1)*(v0-v2); if(Math.abs(dd)<1e-9) continue;
            var a = map[s0]*3, b = map[s1]*3, c = map[s2]*3, tArm = (B.arm[map[s0]]+B.arm[map[s1]]+B.arm[map[s2]])/765;
            for(var yy=y0;yy<=y1;yy++) for(var xx=x0;xx<=x1;xx++){
              var px = xx+.5, py = yy+.5, l1 = ((v1-v2)*(px-u2)+(u2-u1)*(py-v2))/dd, l2 = ((v2-v0)*(px-u2)+(u0-u2)*(py-v2))/dd, l3 = 1-l1-l2;
              if(l1<-0.02 || l2<-0.02 || l3<-0.02) continue;
              var X = l1*P[a]+l2*P[b]+l3*P[c], Y = l1*P[a+1]+l2*P[b+1]+l3*P[c+1], Z = l1*P[a+2]+l2*P[b+2]+l3*P[c+2];
              var nx = l1*N[a]+l2*N[b]+l3*N[c], ny = l1*N[a+1]+l2*N[b+1]+l3*N[c+1], nz = l1*N[a+2]+l2*N[b+2]+l3*N[c+2], nl = Math.hypot(nx,ny,nz)||1; nx/=nl; nz/=nl;
              col[0] = col[1] = col[2] = 0; var ws = 0;
              for(var vi=0;vi<4;vi++){ var v = VV[vi], dv = VIEWS[v].d, dot = dv[0]*nx+dv[2]*nz; if(dot<=0.05) continue;   /* d points from the body to the camera */
                var ph = phs[v], q = toImg(ph,v,X,Y,Z);
                if(v==='front' && Y>fc.neckY){ var k = Math.max(0,Math.min(1,(Y-fc.neckY)/Math.max(0.02,fc.chinY-fc.neckY)));
                  var fu = fc.fe.x+(q[0]-fc.pe[0])*fc.s, fv = fc.fe.y+(q[1]-fc.pe[1])*fc.sy; q = [q[0]+(fu-q[0])*k, q[1]+(fv-q[1])*k]; }
                var qi = Math.round(q[1])*ph.W+Math.round(q[0]); if(q[0]<0 || q[1]<0 || q[0]>=ph.W || q[1]>=ph.H) continue;
                if(ph.Z[qi]-depth(v,X,Y,Z) > 0.02) continue;   /* something is in front of this point in this photo */
                if(tArm<0.3 ? ph.arm[qi] : (tArm>0.7 && v!=='front' && v!=='back' && !ph.arm[qi])) continue;
                var w = dot*dot*dot; sample(ph,q[0],q[1],col,w); ws += w; }
              if(ws>0){ var o = (yy*TS+xx)*4; D[o] = col[0]/ws; D[o+1] = col[1]/ws; D[o+2] = col[2]/ws; D[o+3] = 255; cov[yy*TS+xx] = 1; }
            }
          }
          prog(null, 0.68+0.24*t/nt);
          return t<nt ? sleep().then(step) : Promise.resolve();
        };
        return step().then(function(){
          /* fill what no photo saw (under the arms, soles of the feet) from the nearest painted colour */
          prog('Finishing your character', 0.94);
          var Q = new Int32Array(TS*TS), qh = 0, qt = 0, i;
          for(i=0;i<TS*TS;i++) if(cov[i]) Q[qt++] = i;
          while(qh<qt){ var q = Q[qh++], qx = q%TS, qy = (q/TS)|0, nb = [qx>0?q-1:-1, qx<TS-1?q+1:-1, qy>0?q-TS:-1, qy<TS-1?q+TS:-1];
            for(var k=0;k<4;k++){ var r = nb[k]; if(r<0 || cov[r]) continue; cov[r] = 1; D[r*4] = D[q*4]; D[r*4+1] = D[q*4+1]; D[r*4+2] = D[q*4+2]; D[r*4+3] = 255; Q[qt++] = r; } }
          x.putImageData(out,0,0); if(window.__bp) window.__bp.tex = cv.toDataURL('image/png');
          /* game-character finish: cleaner colours, a little more contrast */
          var c2 = document.createElement('canvas'); c2.width = c2.height = TS; var x2 = c2.getContext('2d');
          try{ x2.filter = 'saturate(1.15) contrast(1.07)'; }catch(e){}
          x2.drawImage(cv,0,0);
          return new Promise(function(ok){ c2.toBlob(function(bl){ ok(bl); },'image/webp',0.92); }).then(function(bl){
            if(!bl) return new Promise(function(ok){ c2.toBlob(ok,'image/png'); }); return bl; })
          .then(function(bl){ if(!bl) fail('Your phone could not save the character.'); prog('Done', 1);
            return {ok:true, g:o.g, mu:st.best.mu, arm:st.best.arm, tex:bl, kg:o.kg, cm:o.cm}; });
        });
      }).catch(function(e){ clearInterval(tick); if(e && e.user) return {ok:false, msg:e.user};
        return {ok:false, msg: navigator.onLine===false ? 'The first time, the body finder needs the internet. Please connect and try again.' : 'Please try again with clear photos against a plain wall.'}; });
    }
    return {make:make};
  })();
