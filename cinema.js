/* Restrained cinematic edition: three-scene screens and living postcards. */
(()=>{
'use strict';
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const c=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e};
const button=(label,fn,cls='cinema-mini')=>{const b=c('button',cls,label);b.type='button';b.addEventListener('click',fn);return b};
const icons={play:'<path d="M7 4l14 8-14 8z"/>',pause:'<path d="M6 4h4v16H6zm8 0h4v16h-4z"/>',prev:'<path d="M4 5h3v14H4zm16 0L8 12l12 7z"/>',next:'<path d="M17 5h3v14h-3zM4 5l12 7-12 7z"/>',replay:'<path d="M12 3a9 9 0 1 1-8.4 12.3l2.2-.8A6.7 6.7 0 1 0 7 7.5L11 8V1L3 7l2 2.3A9 9 0 0 1 12 3z"/>',left:'<path d="m15 4-8 8 8 8 2-2-6-6 6-6z"/>',right:'<path d="m9 4 8 8-8 8-2-2 6-6-6-6z"/>'};
const setIcon=(el,kind)=>{el.innerHTML='<svg class="ui-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">'+icons[kind]+'</svg>'};
const inside=(node)=>node?.isConnected&&dialog.open;
const file=(name)=>assetUrl('cinema/'+name);
// One scene voice at a time. The original music-note remains the master switch.
const sceneAudio=(()=>{
 let desired=null,desiredClock=null,current=null,serial=0,unlocked=false;
 const clips={pencil:['cinema/audio/pencil.mp3',true,.40],sewing:['assets/sewing-loop.wav',true,.42],editorial:['assets/shutter-v2.wav',false,.45],door:['cinema/audio/door.mp3',false,.44],dance:['cinema/audio/dance.mp3',true,.35],sights:['cinema/audio/birds.mp3',true,.32],food:['cinema/audio/food.mp3',true,.48],street:['cinema/audio/street.mp3',true,.27],friends:['cinema/audio/clink.mp3',false,.52],foodMotion:['cinema/audio/food-burgundy-sync.wav',true,.48],friendsMotion:['cinema/audio/friends-burgundy-sync.wav',true,.52]};
 const cache=new Map();
 function buffer(key){if(cache.has(key))return cache.get(key);const ctx=magazineSound.context;const p=fetch(assetUrl(clips[key][0])).then(r=>{if(!r.ok)throw Error('Audio unavailable');return r.arrayBuffer()}).then(b=>ctx.decodeAudioData(b));cache.set(key,p);p.catch(()=>cache.delete(key));return p}
 function silence(immediate=false){const old=current;current=null;if(!old)return Promise.resolve();const ctx=magazineSound.context;const t=ctx.currentTime;try{old.gain.gain.cancelScheduledValues(t);old.gain.gain.setValueAtTime(old.gain.gain.value,t);old.gain.gain.linearRampToValueAtTime(0,t+(immediate?0:.5));old.source.stop(t+(immediate?0:.5))}catch{}return new Promise(ok=>setTimeout(ok,immediate?0:500))}
 let ending=Promise.resolve();
 function switchTo(key,{force=false,immediate=false,clock=null}={}){if(!force&&desired===key&&desiredClock===clock)return;desired=key;desiredClock=clock;const ticket=++serial;
  if(current){const fade=silence(immediate||current.key==='foodMotion'||current.key==='friendsMotion');ending=Promise.all([ending,fade]).then(()=>{})}
  if(!key||!unlocked||!magazineSound.enabled||document.hidden)return;
  const ctx=magazineSound.context;if(!ctx)return;
  Promise.all([ending,buffer(key),ctx.resume()]).then(([,data])=>{if(ticket!==serial||desired!==key||!magazineSound.enabled||document.hidden||(clock&&clock.paused))return;const source=ctx.createBufferSource(),gain=ctx.createGain(),[,loop,volume]=clips[key];source.buffer=data;source.loop=loop;gain.gain.setValueAtTime(0,ctx.currentTime);gain.gain.linearRampToValueAtTime(volume,ctx.currentTime+.10);source.connect(gain);gain.connect(ctx.destination);current={source,gain,key};source.onended=()=>{if(current?.source===source)current=null;try{source.disconnect();gain.disconnect()}catch{}};source.start(0,clock?clock.currentTime%data.duration:0)}).catch(()=>{});
 }
 function activate(){if(unlocked)return;unlocked=true;unlockMagazineSound();if(magazineSound.context)Object.keys(clips).forEach(k=>buffer(k).catch(()=>{}));if(desired)switchTo(desired,{force:true,clock:desiredClock})}
 for(const ev of ['pointerdown','touchend','click','keydown'])document.addEventListener(ev,activate,{capture:true,passive:true});
 for(const b of soundToggles)b.addEventListener('click',()=>{if(!magazineSound.enabled){const keep=desired,keepClock=desiredClock;switchTo(null,{force:true,immediate:true});desired=keep;desiredClock=keepClock}else if(desired)switchTo(desired,{force:true,clock:desiredClock})});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)switchTo(null,{force:true,immediate:true})});
 window.addEventListener('pagehide',()=>switchTo(null,{force:true,immediate:true}));
 return {play:(key,clock=null)=>switchTo(key,{clock}),stop:()=>switchTo(null),quiet:()=>ending};
})();
const originalRender=renderExperience,originalClear=clearSpreadEnhancements,originalArt=artDirectSpread;
artDirectSpread=function(i){originalArt(i);if(order[i]==='design')document.querySelector('#book-theme-copy .editorial-photo-row')?.remove()};
let activeCinema=null;
clearSpreadEnhancements=function(){if(activeCinema){activeCinema();activeCinema=null}originalClear()};
dialog.addEventListener('close',()=>{if(activeCinema){activeCinema();activeCinema=null}});
function prepareSprite(name,num,cols,rows,element=null){
 const e=element||c('div','cinema-sprite');
 e.style.backgroundImage='url("'+file(name)+'")';
 e.style.backgroundSize=(cols*100)+'% '+(rows*100)+'%';
 e.style.backgroundPosition=(cols===1?0:num%cols/(cols-1)*100)+'% '+(rows===1?0:Math.floor(num/cols)/(rows-1)*100)+'%';
 return e;
}
function flash(parent){let f=c('div','cinema-flash');parent.append(f);setTimeout(()=>f.remove(),450)}
function layer(stage){const e=c('div','cinema-layer');stage.append(e);return e}
/* Three scenes, one screen. A single sequence replaces the old interactions. */
const fashionFilm=[
 {label:'The sketch',thumb:'draw2-poster.webp',shots:[
  {video:'draw2.mp4',rate:.8,alt:'Overhead view of Brit progressively sketching the garments'},
  {exact:'assets/sketch2.webp',time:2500,caption:'My original sketch.',alt:'Brit’s four original fashion illustrations'}]},
 {label:'The making',thumb:'sew2-poster.webp',shots:[
  {video:'sew2.mp4',rate:.82,sew:true,alt:'Brit guiding the fabric beneath the sewing machine needle'},
  {video:'sew.mp4',rate:.7,sew:true,alt:'Close-up of the fabric being stitched'}]},
 {label:'The editorial',thumb:'look4-poster.webp',shots:[
  {video:'look4.mp4',rate:.8,caption:'The collection, imagined.',alt:'Four models posing individually in distinct stances in the envisioned garments'},
  {exact:'assets/lookbook.webp',time:2100,caption:'The collection, imagined.',alt:'The complete imagined fashion collection'}]}
];
const danceFilm=[
 {label:'The door',thumb:'arrival2-poster.webp',shots:[
  {video:'door2.mp4',rate:.62,alt:'First-person view of a hand opening the dance studio door'}]},
 {label:'The arrival',thumb:'mirror-arrival-poster.webp',shots:[
  {video:'arrival-class-walk.mp4',poster:'arrival-class-walk.webp',rate:.8,alt:'First-person walk across the studio floor'},
  {video:'mirror-arrival.mp4',rate:.65,alt:'Brit walks up to the mirror, raises her phone to record herself, and waves'}]},
 {label:'The class',thumb:'fame-class.webp',shots:[
  {video:'fame-class.mp4',rate:1,repeat:Infinity,alt:'Brit practices a jazz pas de bourrée and controlled kick in the studio'}]}
];
function mountScreen(stage,controls,scenes,{dance=false}={}){
 const shell=c('section','film-screen-shell'),screen=c('div','film-screen'),media=c('div','film-screen-media'),ui=c('div','film-screen-ui'),reel=c('div','film-three');
 shell.setAttribute('aria-label',dance?'Back to my roots — three scenes':'From sketch to editorial — three scenes');
 const status=c('span','film-current');status.setAttribute('aria-live','polite');
 const remoteTray=c('div','film-remote-tray'),remote=c('div','film-remote'),indicator=c('i','remote-indicator');
 remote.setAttribute('role','group');remote.setAttribute('aria-label','Film remote control');indicator.setAttribute('aria-hidden','true');
 const prev=button('',()=>{if(i>0)select(i-1)},'remote-skip');prev.setAttribute('aria-label','Previous scene');setIcon(prev,'prev');
 const nextScene=button('',()=>{if(i<scenes.length-1)select(i+1)},'remote-skip');nextScene.setAttribute('aria-label','Next scene');setIcon(nextScene,'next');
 const play=button('',toggle,'remote-play'),playIcon=c('span','remote-play-icon'),playLabel=c('span','remote-play-label','Play');
 playIcon.setAttribute('aria-hidden','true');play.append(playIcon,playLabel);
 remote.append(indicator,prev,play,nextScene);remoteTray.append(remote);
 const caption=c('span','film-caption');caption.hidden=true;ui.append(status);screen.append(media,ui,caption);shell.append(screen);stage.replaceChildren(shell);controls.replaceChildren(remoteTray,reel);
 let i=0,j=0,playing=false,finished=false,dead=false,timer=0,video=null,remaining=0,started=0,playCount=0,token=0;
 const buttons=scenes.map((scene,k)=>{
  const b=button('',()=>select(k),'film-thumb');b.setAttribute('aria-label','Play scene '+(k+1)+': '+scene.label);b.setAttribute('aria-pressed',String(k===0));
  const thumb=c('img');thumb.src=file(scene.thumb);thumb.alt='';thumb.loading='eager';
  b.append(thumb);reel.append(b);return b;
 });
 function mark(){
  status.textContent=String(i+1).padStart(2,'0')+' / '+scenes[i].label;
  buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)));
  prev.disabled=i===0;nextScene.disabled=i===scenes.length-1;
  remote.classList.toggle('is-playing',playing);
  setIcon(playIcon,playing?'pause':finished?'replay':'play');
  playLabel.textContent=playing?'Pause':finished?'Replay':'Play';
  play.setAttribute('aria-label',playing?'Pause film':finished?'Replay film':video||remaining?'Resume film':'Play film');
  screen.classList.toggle('is-playing',playing);
 }
 let pendingVideo=null,visibleVideo=null;const filmCache=new Map();
 function releaseVideo(v){if(!v)return;v.pause();v.remove();/* retain decoded resource until spread closes */}
 function preload(shot){if(!shot.video)return null;if(filmCache.has(shot.video))return filmCache.get(shot.video);
  const v=c('video','film-video');v.preload='auto';v.muted=true;v.defaultMuted=true;v.playsInline=true;v.setAttribute('playsinline','');v.setAttribute('muted','');v.src=file(shot.video);v.playbackRate=shot.rate||1;v.setAttribute('aria-label',shot.alt);v.load();filmCache.set(shot.video,v);return v
 }
 function clearShot(){token++;clearTimeout(timer);if(pendingVideo&&pendingVideo!==visibleVideo)releaseVideo(pendingVideo);pendingVideo=null;if(visibleVideo)visibleVideo.pause();video=null;remaining=0}
 function fitFrame(w,h){if(w&&h)screen.style.setProperty('--film-ratio',w+'/'+h)}
 function showPoster(){
  clearShot();caption.hidden=true;const img=c('img');img.onload=()=>fitFrame(img.naturalWidth,img.naturalHeight);img.src=file(scenes[i].thumb);img.alt=scenes[i].label;media.replaceChildren(img);mark();
 }
 function select(k){if(dead)return;unlockMagazineSound();sceneAudio.stop();i=k;j=0;playing=true;finished=false;show()}
 function soundFor(){return dance?(i===0?'door':'dance'):i===0?(j===0?'pencil':null):i===1?'sewing':j===0?'editorial':null}
 function toggle(){
  if(dead)return;
  if(playing){playing=false;if(video)video.pause();if(pendingVideo)pendingVideo.pause();if(!video){clearTimeout(timer);remaining=Math.max(0,remaining-(performance.now()-started))}sceneAudio.stop();mark();return}
  unlockMagazineSound();playing=true;
  if(finished){i=j=0;finished=false;show();return}
  if(video){sceneAudio.play(soundFor());video.play().catch(()=>{});mark()}
  else if(pendingVideo){pendingVideo.play().catch(()=>{});mark()}
  else if(remaining){sceneAudio.play(soundFor());startTimer();mark()}
  else show();
 }
 function next(){if(dead||!playing)return;if(j+1<scenes[i].shots.length){j++;show()}else if(i<scenes.length-1){i++;j=0;show()}else{sceneAudio.stop();clearTimeout(timer);remaining=0;playing=false;finished=true;mark()}}
 function startTimer(){clearTimeout(timer);started=performance.now();timer=setTimeout(next,remaining)}
 function show(){
  if(dead)return;
  clearShot();const shot=scenes[i].shots[j],myToken=token;caption.textContent=shot.caption||'';caption.hidden=!shot.caption;mark();playCount=0;
  if(shot.video){
   const v=preload(shot);pendingVideo=v;v.pause();try{v.currentTime=0}catch{}
   v.classList.add('film-pending');if(v.parentElement!==media)media.append(v);
   const commit=()=>{if(token!==myToken||dead||!playing)return;
    const old=visibleVideo;visibleVideo=v;video=v;pendingVideo=null;fitFrame(v.videoWidth,v.videoHeight);v.classList.remove('film-pending');for(const child of [...media.children])if(child!==v)child.remove();if(old&&old!==v)old.pause();sceneAudio.play(soundFor());mark()};
   v.onplaying=()=>{if(v.requestVideoFrameCallback)v.requestVideoFrameCallback(commit);else requestAnimationFrame(commit)};
   v.onended=()=>{if(token!==myToken||!playing)return;playCount++;if(playCount<(shot.repeat||1)){v.currentTime=0;v.play().catch(()=>{})}else next()};
   v.onerror=()=>{if(token!==myToken)return;releaseVideo(v);video=null;pendingVideo=null;remaining=1450;if(playing)startTimer()};
   if(playing)v.play().catch(()=>{if(token===myToken){playing=false;mark()}});
  }else{
   const img=c('img','film-still'+(shot.pan&&!reduced?' has-pan':''));img.alt=shot.alt;img.src=shot.exact?assetUrl(shot.exact):file(shot.still);(img.decode?img.decode():Promise.resolve()).catch(()=>{}).then(()=>{if(token!==myToken||dead)return;fitFrame(img.naturalWidth,img.naturalHeight);media.replaceChildren(img);visibleVideo=null;remaining=shot.time||1500;sceneAudio.play(soundFor());if(playing)startTimer()});
  }
 }
 for(const scene of scenes)for(const shot of scene.shots)preload(shot);

 showPoster();
 return ()=>{dead=true;playing=false;sceneAudio.stop();clearShot();for(const v of filmCache.values()){v.pause();v.removeAttribute('src');v.load()}filmCache.clear()};
}
function mountFashion(stage,controls){return mountScreen(stage,controls,fashionFilm)}
function mountDance(stage,controls){return mountScreen(stage,controls,danceFilm,{dance:true})}
function mountScholar(stage){
 const bg=stage.querySelector('.results-stage > img');
 if(bg){const original=bg.src;bg.parentElement.classList.add('cinema-campus');bg.src=file('umd.webp');bg.alt='An editorial interpretation of the floral M landmark on the University of Maryland campus';bg.addEventListener('error',()=>{bg.src=original},{once:true})}
 return ()=>{};
}
/* Light, camera-space details carry the postcards beyond their borders. */
function postcardAtmosphere(card,kind,video){
 if(reduced)return ()=>{};
 const canvas=c('canvas','postcard-atmosphere');canvas.setAttribute('aria-hidden','true');dialog.append(canvas);
 const ctx=canvas.getContext('2d');if(!ctx){canvas.remove();return ()=>{}}
 const gull=new Image();gull.src=file('gull.webp');
 let raf=0,start=performance.now(),w=0,h=0,dpr=1;
 function fit(){let W=window.innerWidth,H=window.innerHeight,D=Math.min(devicePixelRatio||1,2);if(W!==w||H!==h||D!==dpr){w=W;h=H;dpr=D;canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0)}}
 // The original toast footage has a square image inside a responsive postcard.
 // Use the actual painted video rectangle, not the outer card, to register the liquid.
 function glassSplash(){
  if(!video||video.readyState<2||!video.videoWidth||!video.videoHeight)return;
  const t=video.currentTime,age=t-.94;
  if(age<0||age>.72)return;
  const box=video.getBoundingClientRect(),ratio=Math.min(box.width/video.videoWidth,box.height/video.videoHeight);
  const vw=video.videoWidth*ratio,vh=video.videoHeight*ratio;
  if(!vw||!vh)return;
  const left=box.left+(box.width-vw)/2,top=box.top+(box.height-vh)/2;
  ctx.save();ctx.translate(left,top);ctx.scale(vw,vh);
  // Keyframes sampled from toast2.mp4: center of the wine surface and tilted mouth
  // of the glass on the right, from the instant the rims meet through separation.
  const keys=[
   [.94,.574,.589,.565,.486],
   [1.04,.562,.593,.548,.478],
   [1.16,.554,.590,.540,.474],
   [1.28,.554,.591,.544,.475],
   [1.42,.562,.595,.552,.481],
   [1.66,.588,.605,.579,.496]
  ];
  let j=0;while(j<keys.length-2&&t>keys[j+1][0])j++;
  const a=keys[j],b=keys[j+1],f=Math.max(0,Math.min(1,(t-a[0])/(b[0]-a[0])));
  const q=k=>a[k]+(b[k]-a[k])*f;
  const sx=q(1),sy=q(2),rx=q(3),ry=q(4);
  // A tapered, translucent ribbon rises from the liquid meniscus, clears the rim,
  // and bends away; it pinches off before the glasses move apart.
  if(age<.32){
   const rise=Math.min(1,age/.12),burst=Math.max(0,Math.min(1,(age-.09)/.18));
   const fade=Math.min(1,age/.025,Math.max(0,(.32-age)/.10));
   const tipX=age<.12?sx+(rx-sx)*rise:rx+.145*burst;
   const tipY=age<.12?sy+(ry-sy)*rise:ry-.114*Math.sin(burst*1.72)-.012;
   const thick=.006+.010*Math.sin(Math.PI*Math.min(1,age/.32));
   const neckY=sy+(ry-sy)*Math.min(1,rise);
   const g=ctx.createLinearGradient(sx-.012,sy,tipX+.012,tipY);
   g.addColorStop(0,'rgba(62,9,20,.82)');g.addColorStop(.45,'rgba(116,29,42,.78)');g.addColorStop(.78,'rgba(154,57,64,.63)');g.addColorStop(1,'rgba(121,28,43,.35)');
   ctx.globalAlpha=fade;
   ctx.beginPath();
   ctx.moveTo(sx-.014,sy+.003);
   ctx.bezierCurveTo(sx-.020,sy-.052,rx-.019,neckY+.014,rx-.010,neckY);
   ctx.quadraticCurveTo(rx+.040*burst,ry-.101*burst,tipX,tipY);
   ctx.quadraticCurveTo(tipX-.024,tipY+.016+thick,rx+.010,neckY+.011);
   ctx.bezierCurveTo(rx+.022,neckY+.026,sx+.009,sy-.035,sx+.014,sy+.003);
   ctx.quadraticCurveTo(sx,sy+.009,sx-.014,sy+.003);
   ctx.fillStyle=g;ctx.fill();
   ctx.strokeStyle='rgba(229,155,137,.50)';ctx.lineWidth=.0016;ctx.lineCap='round';
   ctx.beginPath();ctx.moveTo(sx-.009,sy-.004);ctx.quadraticCurveTo(sx-.012,sy-.060,rx-.006,neckY);
   if(age>.12)ctx.quadraticCurveTo(rx+.050*burst,ry-.100*burst,tipX-.006,tipY+.002);
   ctx.stroke();
  }
  // Fine, unequal droplets detach AFTER the ribbon clears the rim. Gravity pulls
  // them down; velocity is normalized to the footage so the effect stays aligned
  // on desktop, touch screens and after resize. The furthest few escape the card.
  const drops=[
   [.13,.42,-.86,.006,.48], [.14,.56,-.80,.005,.48],
   [.16,.72,-.78,.004,.52], [.17,.82,-.59,.0048,.50],
   [.18,.38,-.64,.003,.38], [.20,.96,-.72,.0032,.49],
   [.21,.67,-.54,.0036,.42], [.22,1.34,-.54,.0031,.47],
   [.24,1.55,-.66,.0026,.43], [.25,.52,-.40,.0022,.34],
   [.28,1.48,-.47,.0018,.40], [.29,.84,-.70,.0024,.38]
  ];
  for(const [emit,vx,vy,size,life] of drops){
   const d=age-emit;if(d<0||d>life)continue;
   const x=.548+.018+vx*d,y=.474-.026+vy*d+1.72*d*d;
   const opacity=Math.min(1,d/.016,(life-d)/.12);
   const angle=Math.atan2(vy+3.44*d,vx);
   ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.globalAlpha=.88*opacity;
   const glint=ctx.createRadialGradient(-size*.18,-size*.27,0,0,0,size*1.6);
   glint.addColorStop(0,'#e5b9a5');glint.addColorStop(.19,'#aa4d50');glint.addColorStop(.57,'#741d30');glint.addColorStop(1,'#450b16');
   ctx.fillStyle=glint;ctx.beginPath();ctx.ellipse(0,0,size*1.55,size*.66,0,0,2*Math.PI);ctx.fill();
   ctx.restore();
  }
  ctx.restore();
 }
 function loop(now){
  if(!card.isConnected||!dialog.open){canvas.remove();return}
  fit();ctx.clearRect(0,0,w,h);const r=card.getBoundingClientRect(),sec=(now-start)/1000;
  if(document.getElementById('reader-page')?.getAttribute('aria-busy')==='true'){raf=requestAnimationFrame(loop);return}
  if(r.width&&r.height&&r.bottom>0&&r.top<h){
   if(kind==='wind'){
    // Air currents and tiny petals slip out of the card into the magazine.
    for(let k=0;k<8;k++){
     const t=((sec*.33+k*.147)%1),x=r.left+r.width*(.10+t*1.33),y=r.top+r.height*(.22+(k%4)*.146)-Math.sin(t*Math.PI)*r.height*.13;
     const alpha=Math.sin(t*Math.PI)*.23;
     ctx.strokeStyle='rgba(255,245,218,'+alpha+')';ctx.lineWidth=.8+(k%2)*.25;ctx.beginPath();ctx.moveTo(x-30,y+5);ctx.quadraticCurveTo(x-12,y-8,x+18,y-4);ctx.stroke();
     if(k%2===0){ctx.save();ctx.translate(x,y);ctx.rotate(sec*1.7+k);ctx.fillStyle='rgba(180,88,109,'+(alpha*.85)+')';ctx.beginPath();ctx.ellipse(0,0,2.3,1.15,0,0,2*Math.PI);ctx.fill();ctx.restore()}
    }
    for(let k=0;k<3;k++){
     const t=((sec*.19+k*.19)%1);if(t<.04||t>.92)continue;
     // From the distant sky to past the actual outer edge of the postcard.
     const phone=w<750;const x=r.left+r.width*(phone?(.58+.27*t):(.48+1.03*t))+38*t*(phone?0:1),y=r.top+r.height*(.29-(phone?.94:.47)*t)+Math.sin(t*4+k)*9-k*8;
     const size=Math.min(66,Math.max(18,r.width*.11))*(.28+1.6*t)*(1-k*.12);
     ctx.save();ctx.translate(x,y);ctx.rotate(-.13+Math.sin(t*5+k)*.10);ctx.globalAlpha=Math.min(1,(t-.04)*14,(.92-t)*9);
     if(gull.complete&&gull.naturalWidth){
      const flap=.82+Math.sin(sec*8+k*2)*.16;ctx.scale(1,flap);ctx.drawImage(gull,-size/2,-size/2,size,size);
     }
     ctx.restore();
    }
   }else if(kind==='wine'){
    glassSplash();
   }
  }
  raf=requestAnimationFrame(loop);
 }
 raf=requestAnimationFrame(loop);
 return ()=>{cancelAnimationFrame(raf);canvas.remove()};
}
function mountTravel(stage,controls){
 const suitcase=stage.querySelector('.suitcase-stage'),card=stage.querySelector('.postcard-large'),caption=stage.querySelector('#postcard-caption'),contents=stage.querySelector('#suitcase-contents'),thumbs=stage.querySelector('#postcards');
 const labels=['Sights','New foods','Fashion inspiration','New friendships'];
 const keys=['striped','uncapped','denim','burgundy','pink'];
 const names={striped:'Bonafide',uncapped:'Uncapped',denim:'Black denim',burgundy:'Burgundy',pink:'Pink'};
 let lastPaint='',clip=null,cleanup=null,dead=false,packing=true,outfit=null,selection=0,wasOpen=false,sceneIndex=0,returnIndex=2,original=false,grabCleanup=null,grabBusy=false;
 const sightThumb=thumbs.querySelector('button:first-child img');if(sightThumb)sightThumb.src=file('sights-denim.webp');
 function syncSightThumb(){if(sightThumb)sightThumb.src=file(outfit&&!(sceneIndex===0&&original)?'sights-look-'+outfit+'.webp':'sights-denim.webp')}
 const pack=c('div','case-packing five-packing');pack.hidden=true;
 const question=c('h3','pack-question','What should I pack?'),choices=c('div','pack-choices'),status=c('p','pack-status','');status.setAttribute('role','status');
 const skip=button('Skip to scrapbook',()=>{if(grabBusy||!wasOpen)return;selection++;grabCleanup?.();packing=false;outfit=null;original=true;pack.hidden=true;contents.classList.remove('packing-hidden');suitcase.classList.add('collection-scenes');setSize();thumbs.children[0].click();sceneIndex=0;syncCaseUI();paint()},'pack-skip');
 const buttons=new Map();
 for(const key of keys){
  const b=button('',()=>chooseOutfit(key),'pack-choice');b.setAttribute('aria-label','Pack '+names[key]);
  b.dataset.look=key;b.append(c('span','',names[key]));choices.append(b);buttons.set(key,b);
 }
 // Keep the original case, its hinged lid and its burgundy base intact.
 // The packing still and unmodified films share a clipped interior viewport.
 suitcase.classList.add('photo-suitcase','restored-suitcase');
 const frame=c('div','case-photo-frame'),first=c('img','case-photo-first');first.src=file('packing-first.png');first.alt='Five folded outfits in the mauve suitcase lining';
 const shell=suitcase.querySelector('.case-shell'),base=shell.querySelector('.case-base');
 const foot=c('div','case-photo-footer');
 frame.append(contents,shell);
 pack.append(first,choices);base.append(pack);foot.append(status,skip,thumbs);
 suitcase.append(question,frame,foot);
 let openReadyAt=0;
 function syncCaseUI(){
  const open=suitcase.classList.contains('is-open');
  question.textContent=packing?'What should I pack?':labels[sceneIndex];
  question.style.visibility=open?'visible':'hidden';
  foot.hidden=!open;choices.hidden=!packing||grabBusy;skip.hidden=!packing;thumbs.hidden=packing;
 }
 const outfitControls=c('div','packed-outfit-controls');outfitControls.hidden=true;
 const change=button('Change my outfit',()=>showPack(true),'text-button packed-change');
 const see=button('See original',()=>{if(!outfit)return;original=!original;paint()},'text-button packed-original');
 const credit=c('p','packed-credit','Original designs and sketches © 2026 Brittney Logan. All rights reserved.');
 const loading=c('p','packed-loading','');loading.setAttribute('role','status');outfitControls.append(change,see,credit,loading);controls.append(outfitControls);
 const photoCache=new Map(),videoCache=new Map();
 function photo(url){
  if(photoCache.has(url))return photoCache.get(url);
  const im=new Image();im.decoding='async';im.src=file(url);
  const ready=(im.decode?im.decode():new Promise((yes,no)=>{im.onload=yes;im.onerror=no})).then(()=>{if(!im.naturalWidth)throw Error('Photo unavailable');return im});
  photoCache.set(url,ready);ready.catch(()=>photoCache.delete(url));return ready;
 }
 function spec(idx,look,orig){
  if(idx===0)return look&&!orig?{photo:'sights-look-'+look+'.webp',drift:true,wind:true}:{photo:'original-sights.webp',video:'sights-denim-motion.mp4',wind:true};
  if(!look||orig)return {photo:'original-'+['','food','street','friends'][idx]+'.webp',video:['','food.mp4','street.mp4','toast2.mp4'][idx],wine:idx===3,walk:idx===2};
  if(idx===1||idx===3)return {photo:(idx===1?'food-':'friends-')+look+'.webp',video:(idx===1?'food-':'friends-')+look+'-motion.mp4',cue:idx===1?'foodMotion':'friendsMotion'};
  return idx===2?{photo:'packed-'+look+'.webp',video:'walk-'+look+'.mp4',walk:true}: {photo:(idx===1?'food-':'friends-')+look+'.webp',effect:idx===1?'steam':'sunset'};
 }
 function video(url){
  if(videoCache.has(url))return videoCache.get(url);
  const v=c('video');v.muted=true;v.defaultMuted=true;v.playsInline=true;v.setAttribute('muted','');v.setAttribute('playsinline','');v.setAttribute('webkit-playsinline','');v.preload='auto';v.controls=false;v.src=file(url);
  const ready=new Promise((yes,no)=>{
   const finish=()=>{clearTimeout(timer);v.removeEventListener('error',fail);yes(v)};
   const fail=()=>{clearTimeout(timer);v.removeEventListener('loadeddata',finish);no(Error('Film unavailable'))};
   const timer=setTimeout(fail,7000);v.addEventListener('loadeddata',finish,{once:true});v.addEventListener('error',fail,{once:true});if(v.readyState>=2)finish();else v.load();
  });
  videoCache.set(url,ready);ready.catch(()=>videoCache.delete(url));return ready;
 }
 function warmLook(k){for(let i=0;i<=3;i++){const s=spec(i,k,false);photo(s.photo).catch(()=>{});if(s.video&&!reduced)video(s.video).catch(()=>{})}}
 function remove(){lastPaint='';cleanup?.();cleanup=null;clip?.querySelector('video')?.pause();clip?.remove();clip=null;card.classList.remove('cinema-live')}
 function setSize(){suitcase.style.setProperty('--case-width',suitcase.clientWidth+'px')}
 const resize=new ResizeObserver(setSize);resize.observe(suitcase);setSize();
 function showPack(changing=false){
  sceneAudio.stop();
  if(dead||!suitcase.classList.contains('is-open'))return;
  selection++;grabCleanup?.();pack.querySelector('video')?.remove();grabBusy=false;returnIndex=changing?sceneIndex:2;packing=true;
  pack.hidden=false;pack.scrollTop=0;pack.scrollLeft=0;contents.classList.add('packing-hidden');if(suitcase.classList.contains('collection-scenes'))suitcase.classList.remove('collection-scenes');outfitControls.hidden=true;status.textContent='';loading.textContent='';
  for(const [k,b] of buttons){b.hidden=false;b.disabled=false;b.classList.remove('is-folding');}
  skip.disabled=false;remove();setSize();syncCaseUI();
 }
 async function grabPacking(k){
  if(reduced)return false;
  const token=selection;let v;
  try{v=await video('pack-'+k+'.mp4')}catch{return false}
  if(dead||token!==selection||pack.hidden)return true;
  v.pause();v.loop=false;v.className='pack-burgundy-test';v.setAttribute('aria-label','Overhead '+names[k]+' packing film');v.currentTime=0;choices.hidden=true;pack.append(v);pack.scrollTop=0;pack.scrollLeft=0;
  return await new Promise(resolve=>{
   let done=false,started=false,timeout;
   const finish=result=>{if(done)return;done=true;clearTimeout(timeout);v.removeEventListener('playing',ready);v.removeEventListener('ended',ended);v.removeEventListener('error',failed);v.pause();if(!result)v.remove();grabCleanup=null;resolve(result)};
   const ready=()=>{started=true;v.classList.add('is-ready')};
   const ended=()=>finish(true),failed=()=>finish(false);
   grabCleanup=()=>finish(true);
   v.addEventListener('playing',ready);v.addEventListener('ended',ended);v.addEventListener('error',failed);
   timeout=setTimeout(()=>finish(false),4500);v.play().catch(failed);
  });
 }
 async function grab(k){if(!reduced)await grabPacking(k)}
 async function chooseOutfit(k){
  if(!packing||dead||grabBusy)return;
  grabBusy=true;syncCaseUI();const token=++selection;status.textContent='Loading outfit…';buttons.forEach(b=>b.disabled=true);skip.disabled=true;
  try{
   const s=spec(returnIndex,k,false);await Promise.all([photo(s.photo),photo('sights-look-'+k+'.webp'),photo('folded-'+k+'.webp')]);
   if(s.video&&!reduced)await video(s.video).catch(()=>null);
   if(dead||token!==selection||!suitcase.classList.contains('is-open'))return;const settle=Math.max(0,openReadyAt-performance.now());if(settle)await new Promise(r=>setTimeout(r,settle));if(dead||token!==selection||!suitcase.classList.contains('is-open'))return;status.textContent='';await grab(k);
   if(dead||token!==selection||!suitcase.classList.contains('is-open'))return;
   outfit=k;original=false;packing=false;grabBusy=false;contents.classList.remove('packing-hidden');suitcase.classList.add('collection-scenes');setSize();sceneIndex=returnIndex;thumbs.children[sceneIndex].click();syncCaseUI();paint();warmLook(k);
  }catch{if(token===selection){status.textContent='Outfit could not load. Try again.';grabBusy=false;buttons.forEach(b=>b.disabled=false);skip.disabled=false;syncCaseUI()}}
  finally{if(token===selection)grabBusy=false}
 }
 async function paint(){
  const opened=suitcase.classList.contains('is-open');
  if(!opened){sceneAudio.stop();if(wasOpen){selection++;grabCleanup?.();grabBusy=false;packing=true;outfit=null;original=false}wasOpen=false;pack.hidden=true;pack.querySelector('video')?.remove();contents.classList.remove('packing-hidden');if(suitcase.classList.contains('collection-scenes'))suitcase.classList.remove('collection-scenes');outfitControls.hidden=true;remove();syncCaseUI();return}
  if(!wasOpen){wasOpen=true;openReadyAt=performance.now()+(reduced?0:720);showPack();return}if(packing)return;
  const idx=Math.max(0,labels.indexOf(caption.textContent));if(idx!==sceneIndex){sceneIndex=idx;original=false}syncCaseUI();
  const renderKey=idx+'|'+outfit+'|'+original;if(lastPaint===renderKey)return;lastPaint=renderKey;const token=++selection,s=spec(idx,outfit,original);sceneAudio.stop();outfitControls.hidden=idx===0&&!outfit;syncSightThumb();see.textContent=original&&outfit?'See my outfit':'See original';see.disabled=!outfit;loading.textContent='Loading scene…';
  try{
   const base=await photo(s.photo);if(dead||token!==selection||packing||!wasOpen)return;
   const next=c('div','cinema-travel-clip collection-scene');const media=c('div','collection-scene-media');const still=base.cloneNode();still.className='collection-scene-still';still.alt=labels[idx]+(outfit&&!original?' — '+names[outfit]:' — original');media.append(still);next.append(media);
   if(!reduced&&s.drift)media.classList.add('scene-slow-zoom');
   if(!reduced&&s.effect){media.classList.add('scene-slow-zoom');const fx=c('div','collection-'+s.effect);fx.setAttribute('aria-hidden','true');if(s.effect==='steam')for(let i=0;i<3;i++)fx.append(c('i'));next.append(fx)}
   remove();lastPaint=renderKey;clip=next;card.classList.add('cinema-live');card.append(next);pack.hidden=true;pack.querySelector('video')?.remove();loading.textContent='';const normalSound=['sights','food','street','friends'][idx];if(!s.cue||reduced)sceneAudio.play(normalSound);
   if(!reduced&&s.drift&&s.wind)cleanup=postcardAtmosphere(card,'wind');
   if(!reduced&&s.video){try{
    const v=await video(s.video);if(dead||token!==selection||clip!==next||packing)return;v.pause();v.className='collection-scene-video';v.setAttribute('aria-label',still.alt+' motion');v.loop=true;if(s.walk)v.poster=file(s.photo);v.playbackRate=s.wind?.75:1;media.append(v);try{v.currentTime=0}catch{}
    const ready=()=>{if(clip!==next||token!==selection||packing||v.paused||v.seeking)return;v.classList.add('is-ready');if(s.cue)sceneAudio.play(s.cue,v)};const suspendCue=()=>{if(s.cue&&clip===next&&token===selection)sceneAudio.stop()};v.addEventListener('playing',ready);if(s.cue){v.addEventListener('waiting',suspendCue);v.addEventListener('pause',suspendCue);v.addEventListener('seeking',suspendCue);v.addEventListener('seeked',ready)};const guardWalk=()=>{if(s.walk&&v.readyState<2)v.classList.remove('is-ready')};if(s.walk){v.addEventListener('waiting',guardWalk);v.addEventListener('seeking',guardWalk);v.addEventListener('seeked',ready);v.addEventListener('loadeddata',ready)};let walkCanvas=null,walkFrame=null,walkAlive=true,walkRAF=0;
    if(s.walk){
      walkCanvas=c('canvas','collection-walk-canvas');walkCanvas.width=v.videoWidth;walkCanvas.height=v.videoHeight;walkCanvas.setAttribute('aria-hidden','true');media.append(walkCanvas);
      v.classList.add('walk-decoder');
      const ctx=walkCanvas.getContext('2d');
      const drawWalk=()=>{if(!walkAlive||clip!==next)return;if(ctx&&v.readyState>=2&&!v.seeking&&v.videoWidth>0&&v.videoHeight>0){try{ctx.drawImage(v,0,0,walkCanvas.width,walkCanvas.height);walkCanvas.classList.add('is-painted')}catch{}}};
      if(v.requestVideoFrameCallback){const step=()=>{if(!walkAlive)return;drawWalk();walkFrame=v.requestVideoFrameCallback(step)};walkFrame=v.requestVideoFrameCallback(step)}
      else{const step=()=>{if(!walkAlive)return;drawWalk();walkRAF=requestAnimationFrame(step)};walkRAF=requestAnimationFrame(step)}
    }
    let atmosphere=s.wind?postcardAtmosphere(card,'wind'):s.wine?postcardAtmosphere(card,'wine',v):null;
    cleanup=()=>{walkAlive=false;if(walkFrame!==null&&v.cancelVideoFrameCallback)v.cancelVideoFrameCallback(walkFrame);cancelAnimationFrame(walkRAF);walkCanvas?.remove();v.classList.remove('walk-decoder');v.removeEventListener('playing',ready);v.removeEventListener('waiting',suspendCue);v.removeEventListener('pause',suspendCue);v.removeEventListener('seeking',suspendCue);v.removeEventListener('seeked',ready);v.removeEventListener('waiting',guardWalk);v.removeEventListener('seeking',guardWalk);v.removeEventListener('loadeddata',ready);atmosphere?.();v.pause();v.classList.remove('is-ready');v.remove()};
    if(s.cue)await sceneAudio.quiet();if(dead||token!==selection||clip!==next||packing)return;v.play().catch(()=>{if(clip===next&&s.cue)sceneAudio.play(normalSound)});
   }catch{if(clip===next&&s.cue)sceneAudio.play(normalSound);/* decoded poster remains */}}
  }catch{if(token===selection){lastPaint='';loading.textContent='Scene could not load. Choose it again.'}}
 }
 const observer=new MutationObserver(paint);observer.observe(caption,{childList:true,subtree:true});observer.observe(suitcase,{attributes:true,attributeFilter:['class']});
 // Readiness caches are only populated on the travel spread, not the cover.
 keys.forEach(k=>{photo('folded-'+k+'.webp').catch(()=>{});if(!reduced)video('pack-'+k+'.mp4').catch(()=>{})});paint();
 return()=>{sceneAudio.stop();dead=true;selection++;grabCleanup?.();observer.disconnect();resize.disconnect();remove();videoCache.forEach(p=>p.then(v=>{v.pause();v.removeAttribute('src');v.load()}).catch(()=>{}));pack.remove();outfitControls.remove()};
}
/* A compact instant-digital camera: the shutter photographs the *current*
   decoded frame, not the next portrait in the contact strip. */
function mountMuse(stage,controls){
 const shots=[
  {asset:'assets/modern-cover.webp',motion:'muse-subtle.mp4',title:'Modern editorial portrait'},
  {asset:'assets/cover.webp',motion:'muse-1.mp4',title:'Studio fashion portrait'},
  {asset:'assets/street.webp',motion:'muse-2.mp4',title:'Street-style portrait'},
  {asset:'assets/cafe.webp',motion:'muse-3.mp4',title:'Café portrait'}
 ];
 const camera=c('section','instant-camera'),deck=c('div','instant-deck'),body=c('div','instant-body'),top=c('div','instant-top'),mode=c('span','instant-mode','PHOTO'),power=c('i','instant-power'),screen=c('div','instant-lcd'),picture=c('div','instant-picture'),ui=c('div','instant-ui'),counter=c('span','instant-counter'),state=c('span','instant-state','LIVE'),focus=c('span','instant-focus'),glare=c('span','instant-glare'),hardware=c('div','instant-hardware'),grip=c('div','instant-grip'),ring=c('div','instant-ring'),slot=c('div','instant-slot'),tray=c('div','instant-tray'),strip=c('div','instant-contacts'),hint=c('div','instant-hint','');
 let index=0,dead=false,held=false,serial=0,holdTimer=0,vid=null,poster=null,printTimers=new Set();
 camera.setAttribute('aria-label','Interactive instant digital camera');
 top.append(mode,power);state.setAttribute('aria-live','polite');focus.setAttribute('aria-hidden','true');glare.setAttribute('aria-hidden','true');
 ui.append(state,counter);screen.append(picture,focus,ui,glare);
 const shutter=button('',take,'instant-shutter');
 shutter.id='shutter';shutter.setAttribute('aria-label','Take photo');
 shutter.append(c('span','instant-shutter-center'));const shutterLabel=c('span','instant-shutter-label','Take photo');
 const previous=button('‹',()=>select((index+shots.length-1)%shots.length),'instant-rocker');previous.setAttribute('aria-label','Previous portrait');setIcon(previous,'left');
 const following=button('›',()=>select((index+1)%shots.length),'instant-rocker');following.setAttribute('aria-label','Next portrait');setIcon(following,'right');
 ring.append(previous,following);
 hardware.append(shutter,shutterLabel,ring,grip);body.append(screen,hardware);deck.append(top,body,slot);
 tray.setAttribute('aria-hidden','true');camera.append(deck,tray);stage.replaceChildren(camera);
 const thumbnails=shots.map((shot,k)=>{
  const b=button('',()=>select(k),'instant-thumb');b.setAttribute('aria-label',shot.title);
  const img=c('img');img.src=assetUrl(shot.asset);img.alt='';b.append(img);strip.append(b);return b;
 });
 hint.textContent='Frame the moment. Press the shutter.';
 controls.replaceChildren(strip,hint);
 function setStatus(msg){state.textContent=msg;camera.classList.toggle('is-held',held)}
 function stopVideo(){if(vid){vid.pause();vid.removeAttribute('src');vid.load();vid=null}}
 function loadShot(){
  if(dead)return;stopVideo();const shot=shots[index];
  poster=c('img','instant-still');poster.alt=shot.title;poster.src=assetUrl(shot.asset);picture.replaceChildren(poster);
  // When motion is unavailable, retain the original portrait and gently animate the focus indicator.
  camera.classList.toggle('portrait-locked',!shot.motion);
  counter.textContent=String(index+1).padStart(2,'0')+' / 04';
  thumbnails.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===index)));
  if(!reduced&&shot.motion){
   const v=c('video','instant-motion');v.src=file(shot.motion);v.muted=true;v.loop=true;v.playsInline=true;v.preload='auto';v.setAttribute('aria-label',shot.title+' — subtle posing motion');v.playbackRate=.78;vid=v;picture.append(v);
   v.addEventListener('playing',()=>{if(vid===v)v.classList.add('is-ready')});
   v.addEventListener('error',()=>{if(vid===v){v.remove();vid=null}},{once:true});
   v.play().catch(()=>{});
  }
  setStatus('LIVE');
 }
 function select(k){
  if(dead)return;clearTimeout(holdTimer);held=false;shutter.disabled=false;index=k;loadShot();
 }
 function snapshot(){
  if(!shots[index].motion)return poster.src;
  const source=vid?.readyState>=2&&vid.classList.contains('is-ready')?vid:poster;
  const w=source.videoWidth||source.naturalWidth,h=source.videoHeight||source.naturalHeight;
  if(w&&h){
   const canvas=c('canvas');const fit=Math.min(1,840/Math.max(w,h));canvas.width=Math.round(w*fit);canvas.height=Math.round(h*fit);
   try{canvas.getContext('2d').drawImage(source,0,0,canvas.width,canvas.height);return canvas.toDataURL('image/jpeg',.9)}catch{}
  }
  return poster.src;
 }
 function take(){
  if(dead||held)return;
  const capture=snapshot();held=true;shutter.disabled=true;vid?.pause();setStatus('CAPTURED');
  playMagazineSound('shutter');flash(screen);
  const print=c('figure','instant-print'),img=c('img'),caption=c('figcaption','',String(++serial).padStart(2,'0')+'  •  2027');
  img.src=capture;img.alt='';print.style.setProperty('--print-rotation',serial%2===0?'5deg':'-6deg');print.append(img,caption);tray.append(print);
  while(tray.children.length>2)tray.firstElementChild.remove();
  let timer=setTimeout(()=>{print.remove();printTimers.delete(timer)},reduced?2800:5400);printTimers.add(timer);
  holdTimer=setTimeout(()=>{if(dead)return;held=false;shutter.disabled=false;index=(index+1)%shots.length;loadShot()},reduced?1400:2100);
 }
 loadShot();
 return ()=>{dead=true;clearTimeout(holdTimer);for(const t of printTimers)clearTimeout(t);stopVideo();tray.replaceChildren()};
}

function mountIntentions(stage,controls){
 const panel=stage.querySelector('.peace-stage'),toggle=controls.querySelector('#peace-toggle');
 const old=panel?.querySelector('.peace-note');if(!panel||!toggle||!old)return ()=>{};
 old.remove();panel.classList.add('intentions-stage');
 const chair=c('div','intentions-chair');chair.setAttribute('aria-hidden','true');
 const portrait=c('img','intentions-portrait');portrait.alt='';portrait.src=file('intentions-chair.webp');
 const hands=c('div','intentions-hands');hands.style.backgroundImage='url("'+file('intentions-typing.webp')+'")';
 chair.append(portrait,hands);
 const note=button('',()=>{if(opened&&typing)finish()},'peace-note intentions-note');
 note.setAttribute('aria-label','Show full intentions');note.tabIndex=-1;note.setAttribute('aria-hidden','true');
 const text1=c('span','intentions-line'),text2=c('span','intentions-line'),cursor=c('span','intentions-cursor');cursor.setAttribute('aria-hidden','true');
 const line1='Setting boundaries.',line2='Taking opportunities without worrying about everyone else.',message=line1+' '+line2;
 note.append(text1,text2);panel.append(chair,note);
 let opened=false,typing=false,dead=false,timer=0,frameTimer=0,keyIndex=0,frame=0;
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 let tapSources=new Set(),tapBuffer=null;
 function stopTaps(){for(const src of tapSources){try{src.stop()}catch{}}tapSources.clear()}
 function tap(){
  if(!magazineSound.enabled||!opened||!typing||document.hidden)return;
  const ctx=magazineSound.context;if(!ctx||ctx.state!=='running')return;
  // A very short, damped laptop-key transient, varied softly per keystroke.
  if(!tapBuffer){tapBuffer=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.038),ctx.sampleRate);
   const a=tapBuffer.getChannelData(0);let last=0;
   for(let i=0;i<a.length;i++){const t=i/ctx.sampleRate;last=.38*last+.62*(Math.random()*2-1);a[i]=last*(Math.exp(-t*170)+.23*Math.exp(-Math.abs(t-.018)*410))}}
  const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();src.buffer=tapBuffer;src.playbackRate.value=.88+Math.random()*.27;
  filter.type='lowpass';filter.frequency.value=1900+Math.random()*700;gain.gain.value=.025+Math.random()*.014;
  src.connect(filter);filter.connect(gain);gain.connect(ctx.destination);tapSources.add(src);src.onended=()=>{tapSources.delete(src);src.disconnect();filter.disconnect();gain.disconnect()};src.start()
 }
 function setFrame(n){hands.style.backgroundPosition=(n%2*100)+'% '+(Math.floor(n/2)*100)+'%'}
 function stop(){clearTimeout(timer);clearInterval(frameTimer);stopTaps();typing=false;chair.classList.remove('is-typing');cursor.remove()}
 function write(n){text1.textContent=message.slice(0,Math.min(n,line1.length));text2.textContent=n>line1.length+1?message.slice(line1.length+1,n):'';(n<=line1.length?text1:text2).append(cursor)}
 function finish(){stop();text1.textContent=line1;text2.textContent=line2;note.setAttribute('aria-label',message);note.classList.add('is-finished')}
 function tick(){
  if(!opened||dead||!inside(panel)){stop();return}
  keyIndex++;write(keyIndex);if(message[keyIndex-1]!==' ')tap();
  if(keyIndex>=message.length){finish();return}
  timer=setTimeout(tick,message[keyIndex-1]==='.'?430:65)
 }
 function show(){
  stop();opened=true;keyIndex=0;frame=0;setFrame(0);note.classList.remove('is-finished');
  note.setAttribute('aria-label','Show full intentions');note.removeAttribute('aria-hidden');note.tabIndex=0;
  toggle.setAttribute('aria-pressed','true');toggle.textContent='Close intentions';panel.classList.add('intentions-open');
  if(motion.matches){finish();return}
  typing=true;write(0);chair.classList.add('is-typing');frameTimer=setInterval(()=>{frame=(frame+1)%4;setFrame(frame)},125);timer=setTimeout(tick,180)
 }
 function hide(){opened=false;stop();panel.classList.remove('intentions-open');note.setAttribute('aria-hidden','true');note.tabIndex=-1;toggle.setAttribute('aria-pressed','false');toggle.textContent='Open my intentions'}
 toggle.onclick=()=>{if(opened)hide();else show()};
 function mute(){if(!magazineSound.enabled)stopTaps()}
 function visibility(){if(document.hidden){stopTaps();if(typing)finish()}}
 for(const b of soundToggles)b.addEventListener('click',mute);
 document.addEventListener('visibilitychange',visibility);
 return ()=>{dead=true;hide();for(const b of soundToggles)b.removeEventListener('click',mute);document.removeEventListener('visibilitychange',visibility)}
}

renderExperience=function(f){
 const stage=document.getElementById('spread-visual'),controls=document.getElementById('spread-experience');
 // Do not instantiate the old slider or looping dancer on the film spreads.
 if(f.id==='design'||f.id==='dance'){
  const page=document.getElementById('reader-page');
  document.getElementById('prev-spread').disabled=order.indexOf(f.id)===0;
  document.getElementById('next-spread').textContent='Next';
  page.classList.remove('page-turn');void page.offsetWidth;page.classList.add('page-turn');
  activeCinema=(f.id==='design'?mountFashion:mountDance)(stage,controls);
  return;
 }
 originalRender(f);
 const mounts={scholar:mountScholar,travel:mountTravel,muse:mountMuse,free:mountIntentions};
 if(mounts[f.id]){try{activeCinema=mounts[f.id](stage,controls)}catch(err){console.warn('Cinematic enhancement unavailable; original spread remains usable',err)}}
};
// When mute is toggled while a film runs, the original foley manager stops
// the audio. Never add background music or alter original sound effects.
})();
