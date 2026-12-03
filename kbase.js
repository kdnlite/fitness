(()=>{
const sl=ms=>new Promise(r=>setTimeout(r,ms));
window.sl=sl;
window.K=window.K||{q:[],log:[],buf:[],zn:18,tok:0,running:false,note:'',n:0,refs:{}};
const crcT=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
const crc32=u=>{let c=0xFFFFFFFF;for(let i=0;i<u.length;i++)c=crcT[(c^u[i])&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0};
window.kZip=async(files,name)=>{const enc=new TextEncoder();const parts=[],cen=[];let off=0;for(const f of files){const d=new Uint8Array(await f.blob.arrayBuffer());const nm=enc.encode(f.name);const crc=crc32(d);const h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint32(14,crc,true);h.setUint32(18,d.length,true);h.setUint32(22,d.length,true);h.setUint16(26,nm.length,true);parts.push(h.buffer,nm,d);const c=new DataView(new ArrayBuffer(46));c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint32(16,crc,true);c.setUint32(20,d.length,true);c.setUint32(24,d.length,true);c.setUint16(28,nm.length,true);c.setUint32(42,off,true);cen.push(c.buffer,nm);off+=30+nm.length+d.length}let cl=0;cen.forEach(x=>cl+=x.byteLength);const e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,cl,true);e.setUint32(16,off,true);const blob=new Blob([...parts,...cen,e.buffer],{type:'application/zip'});K.lastZip={name,blob};const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();return blob.size};
const toWebp=async(blob)=>{const bm=await createImageBitmap(blob);const c=document.createElement('canvas');c.width=bm.width;c.height=bm.height;c.getContext('2d').drawImage(bm,0,0);return await new Promise(r=>c.toBlob(r,'image/webp',0.92))};
const refFile=g=>K.refs[g]?Promise.resolve(K.refs[g]):new Promise((res,rej)=>{const im=new Image();im.crossOrigin='anonymous';im.onload=()=>{const c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;c.getContext('2d').drawImage(im,0,0);c.toBlob(b=>{K.refs[g]=new File([b],'reference-'+g+'.png',{type:'image/png'});res(K.refs[g])},'image/png')};im.onerror=()=>rej('ref load');im.src='https://kdnfitness.com/assets/ex/curl'+(g==='f'?'-f':'')+'-start-hd.webp?r=1'});
const ed=()=>document.querySelector('.ProseMirror[contenteditable=true]');
const sendBtn=()=>document.querySelector('button[data-testid="send-button"],button[aria-label="Send prompt"],button[aria-label="Send"]');
const stopBtn=()=>document.querySelector('button[data-testid="stop-button"],button[aria-label^="Stop"]');
const gens=()=>[...document.querySelectorAll('img[alt^="Generated image"]')];
async function clearComposer(){
  for(let i=0;i<6;i++){const rm=[...document.querySelectorAll('form button,[data-testid*="composer"] button')].find(b=>/remove/i.test(b.getAttribute('aria-label')||''));if(!rm)break;rm.click();await sl(400)}
  const e=ed();e.focus();document.execCommand('selectAll',false);document.execCommand('delete',false);await sl(200);
}
async function attach(file){
  const inp=[...document.querySelectorAll('input[type=file]')].find(i=>/image/.test(i.accept)&&i.multiple)||document.querySelector('input[type=file]');
  const dt=new DataTransfer();dt.items.add(file);inp.files=dt.files;inp.dispatchEvent(new Event('change',{bubbles:true}));
  for(let i=0;i<60;i++){await sl(1000);const sb=sendBtn();if(sb&&!sb.disabled&&!document.querySelector('[role=progressbar], circle[stroke-dashoffset]'))return}
}
async function one(it){
  await clearComposer();
  if(/-start\.png$/.test(it.file)) await attach(await refFile(it.g));
  const e=ed();e.focus();document.execCommand('insertText',false,it.prompt);await sl(700);
  const before=new Set(gens().map(i=>i.src));const nBefore=gens().length;
  let sb=sendBtn();for(let i=0;i<20&&(!sb||sb.disabled);i++){await sl(1000);sb=sendBtn()}
  if(!sb) throw 'no send button';
  sb.click();const t0=Date.now();await sl(8000);
  while(Date.now()-t0<7*60e3){
    await sl(3000);
    if(stopBtn()) continue;
    const g=gens();const nw=g.filter(i=>!before.has(i.src));
    if(g.length>nBefore||nw.length){await sl(4000);const last=gens().pop();if(last&&last.complete&&last.naturalWidth>400){const r=await fetch(last.src);return [await toWebp(await r.blob()),Date.now()-t0]}}
    const msgs=document.querySelectorAll('[data-message-author-role="assistant"]');const lt=(msgs.length?msgs[msgs.length-1].innerText:document.querySelector('main')?.innerText.slice(-600))||'';
    if(Date.now()-t0>40e3&&!stopBtn()&&/limit|try again (later|in)|limit reached/i.test(lt.slice(-400).replace(/[^\n]*(storage|free up space|Upgrade\nManage)[^\n]*/gi,''))) throw 'LIMIT: '+lt.slice(-200);
  }
  throw 'timeout';
}
window.kFlush=async()=>{if(!K.buf.length)return;const nm='kdn-batch-'+String(K.zn).padStart(3,'0')+'.zip';await kZip(K.buf,nm);K.zn++;K.log.push(['ZIP '+nm,K.buf.length]);K.buf=[]};
window.kRun=async()=>{const tok=Math.random();K.tok=tok;K.running=true;K.note='';
  try{while(K.q.length&&K.tok===tok){const it=K.q[0];K.cur=it.file;K.t0=Date.now();
    try{const [b,ms]=await one(it);if(K.tok!==tok)return;K.buf.push({name:it.file.replace(/\.png$/,'.webp'),blob:b});K.n++;K.log.push([it.file,Math.round(ms/1000),new Date().toISOString().slice(11,19)]);K.q.shift();K.fails=0;
      if(K.buf.length>=20)await kFlush();await sl(3000)}
    catch(e){K.log.push(['ERR '+it.file,String(e).slice(0,160)]);if(String(e).startsWith('LIMIT')){K.note='LIMIT';await kFlush();K.limitAt=Date.now();break}
      K.fails=(K.fails||0)+1;if(K.fails>=3){K.q.push(K.q.shift());K.fails=0}await sl(15000)}}
    if(K.tok===tok&&!K.q.length){K.note='done';await kFlush()}}
  finally{if(K.tok===tok)K.running=false}};
window.kStop=async()=>{K.tok=-1;K.running=false;K.note='stopped';await kFlush()};
window.kStatus=()=>({running:K.running,note:K.note,cur:K.cur,secs:K.t0?Math.round((Date.now()-K.t0)/1000):0,left:K.q.length,made:K.n,buf:K.buf.length,last:K.log.slice(-3)});

window.kMake=list=>{const out=[];for(const [id,g,name,need,a,b] of list){const he=g==='f'?'woman':'man',his=g==='f'?'her':'his',hb=g==='f'?'same face, same very dark brown almost black hair in a ponytail, same body':'same face, same black curly hair, same beard, same body';
out.push({g,file:'kdn-'+id+'-'+g+'-start.png',prompt:`Exercise: ${name}. Make image 1 – START position only. The same ${he} as in the attached reference image (${hb}), same black outfit with the yellow KDN logo, same plain dark grey studio and lighting.${need?' Equipment: '+need+'.':''}\nCamera: full body in frame, head to feet with space around; choose the side or three-quarter angle that shows this movement most clearly, and keep that angle for the END image too.\n\nStarting position (use your knowledge of this exercise): ${a}\n\nCorrect, natural form and anatomy. It's fine if ${his} face is partly hidden. If the logo is visible it must read exactly KDN. Landscape 3:2. One image only.`});
out.push({g,file:'kdn-'+id+'-'+g+'-end.png',prompt:`Now make image 2 – END position of the same exercise (${name}): ${b}\nSame ${he}, ${hb}, the same KDN outfit, same equipment, same camera angle and studio lighting, full body in frame. Landscape 3:2. One image only.`})}return out};
window.kDog=window.kDog||setInterval(()=>{if(!K.running&&K.note==='LIMIT'&&K.q.length&&Date.now()-(K.limitAt||0)>45*60e3){K.note='';kRun()}},60e3);
