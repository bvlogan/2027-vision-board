
const features=[
{id:'design',theme:'Building My Creative Legacy',scene:'I’m standing in a photoshoot wearing a piece from my first clothing collection. My designs are finally out in the world, and people recognize my personal touch in my clothing.',art:'<img class="sketch" src="assets/sketch.webp" alt="Brit’s original fashion sketches"><img class="sketch2" src="assets/sketch2.webp" alt="More original fashion design sketches by Brit"><img class="pattern" src="assets/pattern.webp" alt="Pattern pieces for the corset set Brit made">'},
{id:'dance',theme:'Going Back to My Roots',scene:'Dance was my passion, and as I got older, I stopped dancing when life got serious. I want to go back to doing the thing I was most passionate about.',art:'<img class="main-image" src="assets/dance.webp" alt="A dancer joyfully practicing in a sunlit studio, imagined future scene">'},
{id:'scholar',theme:'Academic Excellence & Self-Belief',scene:'I’m graduating with my MS in Supply Chain Management and earning a 4.0 for two consecutive semesters. I kept the promises I made to myself and proved that I can do hard things.',art:'<img class="main-image" src="assets/study.webp" alt="An editorial study desk with a laptop, books and notebook"><span class="grade">4.0</span>'},
{id:'travel',theme:'A World Beyond My Comfort Zone',scene:'I’m sitting at an outdoor café in a city I’ve never visited, trying new foods with new friends I met while traveling. My camera roll is full of sights, street style, and fashion inspiration.',art:'<img class="main-image" src="assets/travel.webp" alt="A lively sidewalk café, unfamiliar architecture and new connections"><img class="snapshot" src="assets/street.webp" alt="Brit’s street-style photography"><span class="color-tab" aria-hidden="true"></span>'},
{id:'muse',theme:'Becoming My Own Muse',scene:'I’m on set during a fashion editorial photoshoot, improving my posing and telling stories through pictures.',art:'<img class="main-image" src="assets/cover.webp" alt="Brit in silver sunglasses and a black dress"><img class="portrait2" src="assets/modern-cover.webp" alt="Brit with curly hair against a modern cream and burnt-orange backdrop"><img class="portrait3" src="assets/street.webp" alt="Brit in a blue street-style outfit"><img class="mini-ornament" src="assets/ornament.png" alt="">'},
{id:'free',theme:'Unapologetically Choosing Myself',scene:'It’s a peaceful Sunday morning. I’m enjoying breakfast and planning an exciting opportunity I have chosen to pursue. I’m setting boundaries and taking opportunities without worrying about everyone else.',art:'<img class="main-image" src="assets/peace.webp" alt="A peaceful sunlit apartment with breakfast and an open journal"><img class="mini-ornament" src="assets/ornament.png" alt="">'}
];

const $=s=>document.querySelector(s);
const board=$('#board'),dialog=$('#spread-dialog'),order=['design','fitting','dance','scholar','travel','muse','turntable','free'];
let activeId=null;
const specialSpreads={fitting:{id:'fitting',theme:'The Fitting',scene:'',art:''},turntable:{id:'turntable',theme:'The Turntable',scene:'',art:''}};
const feature=id=>features.find(f=>f.id===id)||specialSpreads[id];
function art(f){
 let e=document.createElement('div');e.className='card-art '+f.id+'-art';
 e.innerHTML=embeddedMarkup(f.art);return e;
}
function render(){
 board.replaceChildren();
 features.map(f=>f.id).forEach((id,i)=>{
  const f=feature(id),card=document.createElement('article'),hit=document.createElement('button');
  card.className='card';card.dataset.id=id;card.dataset.wide=String([0,3,4].includes(i));
  hit.className='card-hit';hit.type='button';hit.setAttribute('aria-label','Read '+f.theme);hit.append(art(f));
  const heading=document.createElement('div'),h=document.createElement('h3'),read=document.createElement('span');
  heading.className='card-header';h.textContent=f.theme;read.textContent='View';heading.append(h,read);hit.append(heading);hit.onclick=()=>open(id);card.append(hit);board.append(card)
 })
}
// Self-contained foley. All bytes decode without a network request, and
// mobile Safari gets a direct media fallback if Web Audio is not ready.
const magazineSound={enabled:true,clips:{},buffers:{},sources:new Map(),context:null,decoded:false};
try{magazineSound.enabled=localStorage.getItem('brit2027-sound')!=='off'}catch{}
const cueFiles={"paper":"assets/paper-turn-v2.wav","shutter":"assets/shutter-v2.wav","envelopeOpen":"assets/envelope-open-v2.wav","envelopeClose":"assets/envelope-close-v2.wav","suitcaseOpen":"assets/suitcase-open-v2.wav","suitcaseClose":"assets/suitcase-close-v2.wav","checkmark":"assets/checkmark-v2.wav","sewing":"assets/sewing-loop.wav","graduationKiss":"assets/graduation-kiss.wav"};
for(const [key,path] of Object.entries(cueFiles)){
 const clip=new Audio(assetUrl(path));clip.preload='auto';clip.volume=1;magazineSound.clips[key]=clip;
}
function prepareMagazineSound(){
 if(!magazineSound.context){
  try{const AudioEngine=window.AudioContext||window.webkitAudioContext;if(AudioEngine)magazineSound.context=new AudioEngine({latencyHint:'interactive'})}catch{}
 }
 const ctx=magazineSound.context;
 if(!ctx||magazineSound.decoded)return;
 magazineSound.decoded=true;
 for(const [key,path] of Object.entries(cueFiles)){
  try{
   fetch(assetUrl(path)).then(response=>{if(!response.ok)throw Error('Audio unavailable');return response.arrayBuffer()}).then(bytes=>{
    const decoded=ctx.decodeAudioData(bytes,buffer=>{magazineSound.buffers[key]=buffer},()=>{});
    if(decoded&&typeof decoded.catch==='function')decoded.catch(()=>{});
   }).catch(()=>{});
  }catch{}
 }
}
prepareMagazineSound();
function unlockMagazineSound(){
 if(!magazineSound.enabled)return;
 prepareMagazineSound();
 const ctx=magazineSound.context;
 if(ctx&&ctx.state!=='running'&&ctx.state!=='closed'){try{ctx.resume().catch(()=>{})}catch{}}
}
for(const event of ['pointerdown','pointerup','touchend','click','keydown'])document.addEventListener(event,unlockMagazineSound,{capture:true,passive:true});
function stopMagazineSound(keepShutter=false){
 for(const [source,key] of magazineSound.sources)if(!keepShutter||key!=='shutter'){
  try{source.stop()}catch{}magazineSound.sources.delete(source);
 }
 for(const clip of Object.values(magazineSound.clips)){try{clip.pause();clip.currentTime=0}catch{}}
}
function playMagazineSound(key){
 if(!magazineSound.enabled)return;
 const clip=magazineSound.clips[key];if(!clip)return;
 unlockMagazineSound();stopMagazineSound(key==='shutter');
 const ctx=magazineSound.context,buffer=magazineSound.buffers[key];
 // Only start Web Audio when the context is actually running. Otherwise the
 // first user gesture plays media directly; no silent suspended source queue.
 if(ctx&&buffer&&ctx.state==='running'){
  try{
   const shutters=[...magazineSound.sources].filter(([,k])=>k==='shutter');
   if(shutters.length>=3){const oldest=shutters[0][0];try{oldest.stop()}catch{}magazineSound.sources.delete(oldest)}
   const source=ctx.createBufferSource();source.buffer=buffer;source.connect(ctx.destination);
   magazineSound.sources.set(source,key);source.onended=()=>{magazineSound.sources.delete(source);try{source.disconnect()}catch{}};
   source.start(0);return;
  }catch{}
 }
 try{clip.currentTime=0;const playing=clip.play();if(playing&&typeof playing.catch==='function')playing.catch(()=>{})}catch{}
}
const soundToggles=[$('#sound-toggle'),$('#cover-sound-toggle')];
function syncMagazineSound(){for(const t of soundToggles){t.setAttribute('aria-pressed',String(magazineSound.enabled));t.setAttribute('aria-label',magazineSound.enabled?'Sound effects on':'Sound effects off');t.title=magazineSound.enabled?'Mute sound effects':'Unmute sound effects';t.querySelector('.sound-label').textContent=magazineSound.enabled?'Sound on':'Sound off'}}
for(const toggle of soundToggles)toggle.onclick=()=>{magazineSound.enabled=!magazineSound.enabled;try{localStorage.setItem('brit2027-sound',magazineSound.enabled?'on':'off')}catch{}if(!magazineSound.enabled)stopMagazineSound();else{unlockMagazineSound();playMagazineSound('checkmark')}syncMagazineSound()};
syncMagazineSound();

// A loop is audible only while the seam actually changes. The global music-note
// switch and existing foley manager still control all audio.
let sewingSource=null,sewingGain=null;
function startSewingSound(){
 if(!magazineSound.enabled)return;
 const clip=magazineSound.clips.sewing;
 if(sewingSource||!clip.paused)return;
 unlockMagazineSound();
 const ctx=magazineSound.context,buffer=magazineSound.buffers.sewing;
 if(ctx&&buffer&&ctx.state==='running'){
  try{
   const source=ctx.createBufferSource(),gain=ctx.createGain();
   source.buffer=buffer;source.loop=true;gain.gain.setValueAtTime(0,ctx.currentTime);
   gain.gain.linearRampToValueAtTime(.68,ctx.currentTime+.015);
   source.connect(gain);gain.connect(ctx.destination);sewingSource=source;sewingGain=gain;
   magazineSound.sources.set(source,'sewing');
   source.onended=()=>{magazineSound.sources.delete(source);try{source.disconnect();gain.disconnect()}catch{}if(sewingSource===source){sewingSource=null;sewingGain=null}};
   source.start();return;
  }catch{}
 }
 try{clip.loop=true;clip.volume=.68;clip.currentTime=0;const p=clip.play();if(p&&p.catch)p.catch(()=>{})}catch{}
}
function stopSewingSound(){
 const source=sewingSource,gain=sewingGain,ctx=magazineSound.context;
 if(source){
  sewingSource=null;sewingGain=null;
  try{gain.gain.cancelScheduledValues(ctx.currentTime);gain.gain.setTargetAtTime(0,ctx.currentTime,.009);source.stop(ctx.currentTime+.045)}catch{try{source.stop()}catch{}}
 }
 const clip=magazineSound.clips.sewing;
 if(clip){try{clip.pause();clip.currentTime=0}catch{}}
}
let activeSewCleanup=null,activeGraduationCleanup=null;
function clearSpreadEnhancements(){
 if(activeSewCleanup){activeSewCleanup();activeSewCleanup=null}
 if(activeGraduationCleanup){activeGraduationCleanup();activeGraduationCleanup=null}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden){stopSewingSound()}});
dialog.addEventListener('close',clearSpreadEnhancements);

function open(id){
 clearSpreadEnhancements();
 const f=feature(id);if(!f)return;const wasBookOpen=dialog.open;if(typeof exitBookLetter==='function')exitBookLetter();activeId=id;
 $('#spread-title').textContent=f.theme;$('#spread-scene').textContent=f.scene;
 $('#spread-visual video')?.pause();
 $('#spread-visual').replaceChildren(...(specialSpreads[id]?[]:[art(f)]));
 $('#position').textContent=(order.indexOf(id)+1)+' / '+order.length;
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;
 if(typeof renderExperience==='function')renderExperience(f);
 if(typeof renderMotion==='function')renderMotion(f);
 if(typeof syncBook==='function'){try{syncBook(order.indexOf(id));if(!wasBookOpen&&id===order[0]&&typeof turnCover==='function')turnCover()}catch(error){console.warn('Page-turn decoration unavailable',error)}}
}
$('#close-dialog').onclick=()=>dialog.close();
dialog.addEventListener('close',()=>{const v=$('#spread-visual video');if(v)v.pause();const gif=$('#dance-fallback');if(gif)gif.removeAttribute('src')});
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
$('#prev-spread').onclick=()=>{let i=order.indexOf(activeId);if(i>0)open(order[i-1])};
$('#next-spread').onclick=()=>{let i=order.indexOf(activeId);if(i<order.length-1)open(order[i+1]);else{dialog.close();$('#future-letter').scrollIntoView({behavior:'smooth'});$('#envelope').focus({preventScroll:true})}};
render();
