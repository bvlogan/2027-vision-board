(()=>{
'use strict';
const previousRender=renderExperience,previousClear=clearSpreadEnhancements;
let release=null;
function cleanup(){release?.();release=null}
clearSpreadEnhancements=function(){cleanup();previousClear()};
renderExperience=function(feature){cleanup();previousRender(feature);if(feature.id==='turntable')release=mount()};
dialog.addEventListener('close',cleanup);window.addEventListener('pagehide',cleanup);
const looks=[['denim','Black denim'],['burgundy','Burgundy'],['pink','Pink'],['striped','Striped']];
const framesFor=k=>Array.from({length:16},(_,i)=>k+'-'+String(i).padStart(2,'0'));
const credit='Original designs and sketches © 2026 Brittney Logan. All rights reserved.';
const angleLabels=['Front view','Front quarter','Front three-quarter','Near side','Side view','Rear quarter','Back three-quarter','Near back','Back view','Near back','Back three-quarter','Rear quarter','Side view','Near side','Front three-quarter','Front quarter'];
function mount(){
 const host=document.getElementById('book-theme-visual');if(!host)return;
 const root=document.createElement('section');root.className='turntable';root.id='the-turntable';root.setAttribute('aria-labelledby','turntable-title');
 root.innerHTML='<div class="turntable-heading"><h3 id="turntable-title">The Turntable</h3><button type="button" class="turntable-sound" aria-pressed="false" aria-label="Turntable shutter sound off"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3z"/><path class="tt-sound-mark" d="m16 9 5 6m0-6-5 6"/></svg><span>Shutter off</span></button></div><div class="turntable-stage" tabindex="0" role="group" aria-label="Black denim. Drag horizontally or use arrow keys to rotate." data-spin="true"><canvas class="turntable-canvas" role="img" aria-label="Brit wearing Black denim — Front view"></canvas><div class="turntable-flash" aria-hidden="true"></div></div><p class="turntable-detail" role="status">Front view</p><div class="turntable-action"><button type="button" class="turntable-step tt-prev" aria-label="Previous angle"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg></button><button type="button" class="turntable-button" disabled>Loading angles</button><button type="button" class="turntable-step tt-next" aria-label="Next angle"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg></button></div><p class="turntable-note">Drag left or right to see every angle.</p><p class="turntable-pick">Pick a look</p><div class="turntable-choices" role="group" aria-label="Pick a look"></div><p class="turntable-credit"></p>';
 host.append(root);
 const q=s=>root.querySelector(s),stage=q('.turntable-stage'),flash=q('.turntable-flash'),button=q('.turntable-button'),prev=q('.tt-prev'),next=q('.tt-next'),detail=q('.turntable-detail'),note=q('.turntable-note'),choices=q('.turntable-choices'),sound=q('.turntable-sound');
 const creditLine=q('.turntable-credit');creditLine.textContent=credit;
 const side=document.createElement('section');side.className='turntable dedicated-turntable-choices';
 const heading=q('.turntable-heading');
 root.append(sound);
 document.querySelector('#book-theme-copy').append(side);
 side.append(heading,q('.turntable-pick'),choices,creditLine);
 const view=q('.turntable-canvas'), W=720,H=960;
 view.width=W;view.height=H;
 const ctx=view.getContext('2d',{alpha:false});
 // An opaque, permanently mounted canvas is the only visible portrait.
 // Pre-render the decoded photos into an offscreen atlas, so the actual spin
 // never touches an image element, src attribute, compositor layer or decoder.
 const makeCanvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
 let atlas=null, atlasKey='', plate=null;
 const cell=(i,k)=>[i%4*W,Math.floor(i/4)*H];
 function paint(source,i,k){const [x,y]=cell(i,k);ctx.drawImage(source,x,y,W,H,0,0,W,H);view.classList.add('has-frame')}
 const smooth=(a,b,v)=>{const x=Math.max(0,Math.min(1,(v-a)/(b-a)));return x*x*(3-2*x)};
 // Pin all fixed studio details to the actual approved front photograph.
 // The subject and their soft cast shadow are retained from every angle.
 // Work only in the central panel; the arch, floor line and platform edge
 // never come from the rotating photographs.
 const scratch=makeCanvas(W,H),sx=scratch.getContext('2d',{willReadFrequently:true});
 function studioFrame(im,index){
  sx.drawImage(im,0,0,W,H);
  const input=sx.getImageData(0,0,W,H);
  if(index===0){plate=new Uint8ClampedArray(input.data);return input}
  const d=input.data,ref=plate;
  // A row-by-row reference wall sampled outside the figure and its shadow.
  // Copy the fixed background except where the central foreground differs.
  for(let y=0;y<H;y++){
   const ny=y/H;
   for(let x=0;x<W;x++){
    const nx=x/W,off=(y*W+x)*4;
    // Upper portrait: preserve the foreground in the central window and
    // use the exact front frame outside it. Feather only the static wall,
    // never the actual clothes or body.
    let a=smooth(.255,.30,nx)*(1-smooth(.69,.715,nx));
    // Floor and platform: retain feet and their contact shadow, but pin
    // outer platform rim, floor and wall to front.
    if(ny>.944){a*=smooth(.35,.375,nx)*(1-smooth(.625,.65,nx))*(1-smooth(.974,.983,ny))}
    if(a===1)continue;
    for(let c=0;c<3;c++)d[off+c]=Math.round(ref[off+c]+(d[off+c]-ref[off+c])*a);
   }
  }
  return input;
 }

 function collectionFrame(im){
  sx.drawImage(im,0,0,W,H);
  const input=sx.getImageData(0,0,W,H),d=input.data,ref=plate;
  if(!ref)return input;
  // Sample the clean cream wall, not the garment. Apply a small exposure
  // correction, then pin the arch, floor and platform outside the subject.
  const shift=[0,0,0];let count=0;
  for(let y=H*.14|0;y<H*.80;y+=12)for(let x=W*.06|0;x<W*.18;x+=12){
   const off=(y*W+x)*4;for(let c=0;c<3;c++)shift[c]+=ref[off+c]-d[off+c];count++;
  }
  for(let c=0;c<3;c++)shift[c]=Math.max(-10,Math.min(10,shift[c]/count));
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
   const nx=x/W,ny=y/H,off=(y*W+x)*4;
   let a=smooth(.255,.30,nx)*(1-smooth(.69,.715,nx));
   if(ny>.944)a*=smooth(.35,.375,nx)*(1-smooth(.625,.65,nx))*(1-smooth(.974,.983,ny));
   for(let c=0;c<3;c++)d[off+c]=Math.round(ref[off+c]+(Math.max(0,Math.min(255,d[off+c]+shift[c]))-ref[off+c])*a);
  }
  return input;
 }
 const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 let look='denim',angle=0,dead=false,ready=false,spinning=false,timer=0,request=0,gesture=null,soundOn=false;
 const buttons=[];
 const photoUrl=name=>assetUrl('turntable/'+name+'.webp');
 const frontCache=new Map(),compressed=new Map();
 function fetchPhoto(name){if(compressed.has(name))return compressed.get(name);const p=fetch(photoUrl(name)).then(r=>{if(!r.ok)throw Error('Photo not ready');return r.blob()});compressed.set(name,p);p.catch(()=>compressed.delete(name));return p}
 async function decodePhoto(name){const im=new Image();im.decoding='async';let url=null;
  try{if(compressed.has(name)){url=URL.createObjectURL(await fetchPhoto(name));im.src=url}else im.src=photoUrl(name);
   if(im.decode)await im.decode();else await new Promise((resolve,reject)=>{if(im.complete&&im.naturalWidth)resolve();else{im.addEventListener('load',resolve,{once:true});im.addEventListener('error',reject,{once:true})}});
   if(!im.naturalWidth)throw Error('Photo not ready');return im;
  }finally{if(url)URL.revokeObjectURL(url)}
 }
 function load(name){if(name.endsWith('-00')){if(!frontCache.has(name)){const p=decodePhoto(name);frontCache.set(name,p);p.catch(()=>frontCache.delete(name))}return frontCache.get(name)}return decodePhoto(name)}
 async function warm(){await Promise.allSettled(looks.map(([k])=>load(k+'-00')));const names=looks.flatMap(([k])=>framesFor(k).slice(1));let i=0;
  const worker=async()=>{while(!dead&&i<names.length){const name=names[i++];await fetchPhoto(name).catch(()=>{})}};await Promise.all([worker(),worker(),worker()])}

 function cue(withFlash){
  if(soundOn&&magazineSound.enabled)playMagazineSound('shutter');
  if(!withFlash||reduced())return;
  flash.classList.remove('is-flashing');void flash.offsetWidth;flash.classList.add('is-flashing');
 }
 function stop(){clearTimeout(timer);timer=0;spinning=false;if(ready)button.textContent='Spin'}
 function controls(){
  prev.hidden=next.hidden=false;prev.disabled=next.disabled=!ready;
  button.disabled=!ready;button.textContent=!ready?'Loading':spinning?'Stop spin':'Spin';
  stage.dataset.spin='true';stage.setAttribute('aria-label',looks.find(l=>l[0]===look)[1]+'. Drag horizontally or use arrow keys to rotate.');
  note.hidden=false;
 }
 function display(source,i,withCue=false){
  if(dead||!source)return;
  // drawImage synchronously copies a complete already-rendered opaque cell.
  // No clearRect, no src changes, no frame with an empty canvas.
  paint(source,i,look);angle=i;
  const direction=angleLabels[i];
  view.setAttribute('aria-label','Brit wearing '+looks.find(l=>l[0]===look)[1]+' — '+direction);
  view.dataset.angle=String(i);detail.textContent=ready?direction:'Loading';controls();
  if(withCue)cue(true);
 }
 function dispose(c){if(c){c.width=1;c.height=1}}
 async function select(k,withCue=false){
  if(dead)return;stop();const token=++request;ready=false;controls();detail.textContent='Loading';
  const names=framesFor(k);
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(looks[i][0]===k)));
  let pending=null;
  try{
   // Every requested photo is fully decoded and copied into an atlas before
   // controls unlock. Only one decoded source is held at a time on iPhone.
   if(atlas&&atlasKey===k){look=k;ready=true;display(atlas,0,withCue);return}
   if(k!=='denim'&&!plate){const reference=await load('denim-00');if(dead||token!==request)return;studioFrame(reference,0)}
   pending=makeCanvas(W*4,H*4);
   const ac=pending.getContext('2d',{alpha:false});
   for(let i=0;i<names.length;i++){
    const im=await load(names[i]);if(dead||token!==request){dispose(pending);return}
    const [x,y]=cell(i,k);
    if(k==='denim'){const data=studioFrame(im,i);ac.putImageData(data,x,y)}
    else ac.putImageData(collectionFrame(im),x,y);
    // Show the decoded front immediately on first arrival only, then keep
    // that exact frame visible throughout loading.
    if(i===0){look=k;display(pending,0,withCue)}
   }
   if(dead||token!==request){dispose(pending);return}
   dispose(atlas);atlas=pending;pending=null;atlasKey=k;look=k;ready=true;
   display(atlas,0,false);
  }catch(e){dispose(pending);if(!dead&&token===request){detail.textContent='Photo could not load. Pick the look again to retry.';button.textContent='Choose a look';buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(looks[i][0]===look)))}}
 }
 function snap(i){if(!ready||!atlas)return;const n=framesFor(look).length;i=((i%n)+n)%n;if(i!==angle){display(atlas,i);cue(false)}}
 function spin(){
  if(!ready)return;
  if(spinning){stop();return}
  flash.classList.remove('is-flashing');if(angle!==0)display(atlas,0);spinning=true;controls();let steps=0;
  function step(){if(dead||!spinning)return;snap(angle+1);if(++steps===16){stop();return}timer=setTimeout(step,250)}
  timer=setTimeout(step,250);
 }
 function manual(delta){if(!ready)return;stop();snap(angle+delta)}
 for(const [k,name] of looks){const b=document.createElement('button');b.type='button';b.className='turntable-choice';b.setAttribute('aria-label',name);b.setAttribute('aria-pressed',String(k===look));const im=new Image();im.alt='';im.src=assetUrl('turntable/'+k+'-thumb.webp');im.draggable=false;const label=document.createElement('span');label.textContent=name;b.append(im,label);b.addEventListener('click',()=>{select(k,true)});choices.append(b);buttons.push(b)}
 button.addEventListener('click',spin);prev.addEventListener('click',()=>manual(-1));next.addEventListener('click',()=>manual(1));
 sound.addEventListener('click',()=>{soundOn=!soundOn;sound.setAttribute('aria-pressed',String(soundOn));sound.setAttribute('aria-label','Turntable shutter sound '+(soundOn?'on':'off'));sound.querySelector('span').textContent=soundOn?'Shutter on':'Shutter off';sound.querySelector('.tt-sound-mark').setAttribute('d',soundOn?'M16 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12':'m16 9 5 6m0-6-5 6')});
 stage.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.stopPropagation();e.preventDefault();manual(e.key==='ArrowLeft'?-1:1)}});
 stage.addEventListener('pointerdown',e=>{if(!ready||!e.isPrimary||e.button!==0)return;gesture={id:e.pointerId,x:e.clientX,y:e.clientY,lastX:e.clientX,axis:null}});
 stage.addEventListener('pointermove',e=>{
  const g=gesture;if(!g||g.id!==e.pointerId)return;
  const dx=e.clientX-g.x,dy=e.clientY-g.y;
  if(g.axis===null&&Math.max(Math.abs(dx),Math.abs(dy))>8){if(Math.abs(dy)>Math.abs(dx)){gesture=null;return}g.axis='x';stop();try{stage.setPointerCapture(e.pointerId)}catch{}}
  if(g.axis==='x'){const threshold=Math.max(18,stage.clientWidth*.065),dist=e.clientX-g.lastX;if(Math.abs(dist)>=threshold){const sign=Math.sign(dist),steps=Math.floor(Math.abs(dist)/threshold);g.lastX+=sign*threshold*steps;snap(angle-sign*steps)}}
 });
 const finish=e=>{if(gesture?.id===e.pointerId)gesture=null};stage.addEventListener('pointerup',finish);stage.addEventListener('pointercancel',finish);stage.addEventListener('lostpointercapture',finish);
 const visibility=()=>{if(document.hidden){stop();gesture=null}};document.addEventListener('visibilitychange',visibility);
 controls();
 // The front starts to load when the visitor reaches this spread. Decode the rest
 // together at the same time so there is no blank frame when Spin is pressed.
 select('denim');warm();
 return()=>{dead=true;++request;stop();document.removeEventListener('visibilitychange',visibility);dispose(atlas);dispose(scratch);plate=null;frontCache.clear();compressed.clear();root.remove();side.remove()};
}
})();
