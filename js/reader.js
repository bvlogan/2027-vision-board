
/* Magazine reader — each spread has its own interaction. */
const startReading=()=>open(order[0]);
for(const id of ['open-magazine','read-board'])document.getElementById(id).addEventListener('click',startReading);
function mountGraduation(canvas,visible){
 const ctx=canvas.getContext('2d'),W=660,H=640;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let rotation=!reduced,theta=-.5,last=performance.now(),start=null,nextAuto=performance.now()+550,running=false,soundTriggered=false,raf=0,alive=true;
 const graduate=new Image();graduate.src=assetUrl('assets/graduate.png');
const globe=document.createElement('canvas'),gs=364;globe.width=globe.height=gs;const gc=globe.getContext('2d'),gdata=gc.createImageData(gs,gs);
const texture=document.createElement('canvas');texture.width=1024;texture.height=512;const tc=texture.getContext('2d');
const tw=texture.width,th=texture.height;tc.fillStyle='#853d4b';tc.fillRect(0,0,tw,th);
const xy=(lon,lat)=>[(lon+180)/360*tw,(90-lat)/180*th];
function land(points){tc.beginPath();points.forEach(([lo,la],i)=>{const [x,y]=xy(lo,la);i?tc.lineTo(x,y):tc.moveTo(x,y)});tc.closePath();tc.fill()}
tc.fillStyle='#e9cdb7';
// Stylized, geographically recognizable continental silhouettes.
[
[[-167,67],[-153,71],[-136,69],[-127,55],[-124,41],[-117,32],[-111,29],[-107,24],[-98,19],[-91,20],[-84,15],[-82,9],[-77,8],[-80,19],[-86,23],[-89,30],[-81,30],[-78,34],[-74,41],[-63,46],[-59,54],[-65,60],[-81,66],[-96,71],[-113,72],[-127,70],[-143,73],[-158,71]],
[[-79,9],[-68,12],[-60,8],[-52,5],[-48,-1],[-35,-7],[-38,-16],[-47,-25],[-53,-34],[-62,-43],[-68,-54],[-74,-48],[-73,-34],[-76,-19],[-81,-5]],
[[-53,60],[-61,72],[-52,82],[-31,83],[-19,75],[-27,63],[-43,60]],
[[-11,36],[-9,43],[-3,48],[-5,53],[5,56],[14,60],[24,70],[36,71],[48,63],[58,67],[74,73],[97,77],[121,74],[141,72],[165,65],[179,64],[178,52],[164,51],[155,58],[140,49],[140,38],[128,34],[123,23],[111,19],[106,8],[101,4],[98,14],[91,19],[86,21],[79,8],[76,7],[69,23],[57,26],[52,14],[44,13],[39,27],[32,31],[25,37],[17,40],[10,37],[2,43],[-3,42]],
[[-17,36],[7,37],[24,31],[33,30],[43,12],[51,11],[43,1],[38,-12],[30,-25],[20,-34],[12,-32],[9,-18],[1,-4],[-11,4],[-17,20]],
[[112,-11],[130,-11],[139,-16],[150,-20],[153,-28],[147,-39],[134,-35],[125,-34],[116,-34],[112,-22]],
[[48,-13],[51,-16],[49,-24],[45,-26],[44,-18]],
[[95,5],[104,1],[105,-6],[100,-4]],
[[106,-6],[118,-8],[116,-10],[105,-8]],
[[119,2],[117,-5],[110,-3],[109,3]],[[130,-2],[141,-3],[150,-6],[145,-10],[136,-9]],
[[129,34],[138,36],[143,44],[146,44],[141,34],[133,31]],
[[-10,50],[-6,58],[-2,57],[0,51],[-5,50]],[[166,-35],[175,-37],[179,-42],[170,-46],[165,-47]],
[[-180,-76],[-140,-70],[-100,-76],[-60,-70],[-20,-73],[20,-71],[60,-74],[100,-69],[140,-72],[180,-76],[180,-90],[-180,-90]]
].forEach(land);
tc.strokeStyle='rgba(255,237,209,.24)';tc.lineWidth=.7;
for(let lat=-60;lat<=60;lat+=30){let [,y]=xy(0,lat);tc.beginPath();tc.moveTo(0,y);tc.lineTo(tw,y);tc.stroke()}
for(let lon=-180;lon<180;lon+=30){let [x]=xy(lon,0);tc.beginPath();tc.moveTo(x,0);tc.lineTo(x,th);tc.stroke()}
const tex=tc.getImageData(0,0,tw,th).data;
const u=new Float32Array(gs*gs),v=new Int16Array(gs*gs),light=new Float32Array(gs*gs),inside=new Uint8Array(gs*gs);
for(let y=0;y<gs;y++)for(let x=0;x<gs;x++){let i=y*gs+x,nx=(x+.5-gs/2)/(gs/2),ny=(y+.5-gs/2)/(gs/2),r=nx*nx+ny*ny;if(r>1)continue;inside[i]=1;let z=Math.sqrt(1-r);u[i]=Math.atan2(nx,z)/(2*Math.PI)+.5;v[i]=Math.min(th-1,Math.max(0,Math.round((.5+Math.asin(ny)/Math.PI)*(th-1))));light[i]=Math.min(1.19,.64+.47*z-.17*nx-.14*ny);}
let lastGlobe=-1;
function renderGlobe(){let turn=theta/(2*Math.PI),d=gdata.data;for(let i=0;i<inside.length;i++){if(!inside[i]){d[i*4+3]=0;continue}let x=((Math.floor((u[i]+turn)*tw)%tw)+tw)%tw,p=(v[i]*tw+x)*4,k=light[i],q=i*4;d[q]=Math.min(255,tex[p]*k+6);d[q+1]=Math.min(255,tex[p+1]*k+3);d[q+2]=Math.min(255,tex[p+2]*k+2);d[q+3]=255}gc.putImageData(gdata,0,0)}
const lerp=(a,b,t)=>a+(b-a)*t;const ease=x=>x<.5?2*x*x:1-2*(1-x)*(1-x);const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const dur=3.15,contact=1.12,hold=1.40;
function arm(t){
  let mix=t<contact?ease(clamp(t/contact)):t<hold?1:1-ease(clamp((t-hold)/1.0));
  if(reduced)mix=t<contact?0:t<hold?1:0;
  // The separately rigged arm is anchored at her shoulder. Only it carries the degree certificate.
  const sh={x:297,y:163},el={x:lerp(357,360,mix),y:lerp(213,177,mix)},hand={x:lerp(429,405,mix),y:lerp(251,112,mix)};
  ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='#080707';ctx.fillStyle='#080707';
  ctx.lineWidth=25;ctx.beginPath();ctx.moveTo(sh.x,sh.y);ctx.quadraticCurveTo(lerp(338,347,mix),lerp(185,160,mix),el.x,el.y);ctx.stroke();
  ctx.lineWidth=15;ctx.beginPath();ctx.moveTo(el.x,el.y);ctx.quadraticCurveTo(lerp(383,367,mix),lerp(241,140,mix),hand.x,hand.y);ctx.stroke();
  ctx.save();ctx.translate(hand.x,hand.y);ctx.rotate(lerp(-.30,-.09,mix));
  // The palm and tapered wrist sit behind the degree certificate.
  ctx.fillStyle='#080707';
  ctx.beginPath();ctx.moveTo(-9,3);ctx.bezierCurveTo(-10,-3,-7,-8,-2,-11);ctx.bezierCurveTo(4,-14,13,-12,17,-7);ctx.bezierCurveTo(21,-2,21,7,15,12);ctx.bezierCurveTo(10,17,0,17,-4,12);ctx.bezierCurveTo(-7,10,-8,7,-9,3);ctx.closePath();ctx.fill();
  // A flat, landscape master's degree certificate (an aspirational illustration).
  const certX=-85,certY=-37,certW=103,certH=66;
  ctx.shadowColor='#42251e66';ctx.shadowBlur=6;ctx.shadowOffsetY=2;
  ctx.fillStyle='#fffbef';ctx.fillRect(certX,certY,certW,certH);
  ctx.shadowBlur=0;ctx.shadowOffsetY=0;
  ctx.strokeStyle='#a27d5b';ctx.lineWidth=.95;ctx.strokeRect(certX+.5,certY+.5,certW-1,certH-1);
  ctx.strokeStyle='#6d2639';ctx.lineWidth=1.3;ctx.strokeRect(certX+4,certY+4,certW-8,certH-8);
  ctx.strokeStyle='#ae895a';ctx.lineWidth=.55;ctx.strokeRect(certX+7,certY+7,certW-14,certH-14);
  ctx.textAlign='center';ctx.textBaseline='middle';
  const cx=certX+certW*.5;
  ctx.fillStyle='#6d2639';ctx.font='italic 7px Georgia, serif';ctx.fillText('Degree of',cx,-23);
  ctx.font='bold 9px Georgia, serif';ctx.fillText('MASTER OF SCIENCE',cx,-13,certW-18);
  ctx.fillStyle='#49333a';ctx.font='6.8px Georgia, serif';ctx.fillText('Supply Chain',cx,-3);ctx.fillText('Management',cx,5);
  ctx.strokeStyle='#a78460';ctx.lineWidth=.75;ctx.beginPath();ctx.moveTo(cx-31,17);ctx.lineTo(cx-14,17);ctx.moveTo(cx+14,17);ctx.lineTo(cx+31,17);ctx.stroke();
  // A subtle gold academic seal, without impersonating a real institution.
  ctx.fillStyle='#b78d46';ctx.beginPath();for(let i=0;i<24;i++){const a=i*Math.PI/12,r=i%2?6.2:7.6;const x=cx+Math.cos(a)*r,y=16+Math.sin(a)*r;i?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.closePath();ctx.fill();
  ctx.strokeStyle='#f7e5ae';ctx.lineWidth=.7;ctx.beginPath();ctx.arc(cx,16,4.3,0,Math.PI*2);ctx.stroke();
  ctx.fillStyle='#f7e5ae';ctx.font='5.5px Georgia, serif';ctx.fillText('✦',cx,16);
  // Four individually shaped curling fingers, separated by fine tonal creases.
  // Their rounded fingertips curl around the certificate’s right edge.
  ctx.fillStyle='#080707';ctx.strokeStyle='#1e1919';ctx.lineWidth=.85;
  const fingers=[{x:-3,y:-8,w:5.2,end:9},{x:2.5,y:-10,w:5.7,end:11},{x:8.6,y:-9,w:5.3,end:11},{x:14.0,y:-6,w:4.5,end:9}];
  for(const f of fingers){
    ctx.beginPath();ctx.moveTo(f.x-1,f.end);
    ctx.bezierCurveTo(f.x-1.3,5,f.x-.4,f.y+3,f.x+.5,f.y+1.2);
    ctx.bezierCurveTo(f.x+1.4,f.y-1.1,f.x+f.w-1,f.y-1.1,f.x+f.w,f.y+1.6);
    ctx.bezierCurveTo(f.x+f.w+1,f.y+4,f.x+f.w-.2,6,f.x+f.w-.8,f.end+1);
    ctx.quadraticCurveTo(f.x+2,f.end+4,f.x-1,f.end);ctx.closePath();ctx.fill();ctx.stroke();
  }
  // Opposing thumb, with a little knuckle contour, closes the grip.
  ctx.fillStyle='#080707';ctx.beginPath();ctx.moveTo(-8,7);
  ctx.bezierCurveTo(-10,3,-10,-2,-7,-4);ctx.bezierCurveTo(-5,-6,-2,-5,0,-2);
  ctx.lineTo(5,4);ctx.bezierCurveTo(7,7,5,10,2,10);
  ctx.bezierCurveTo(-1,10,-3,6,-5,5);ctx.bezierCurveTo(-5,10,-6,12,-8,12);ctx.closePath();ctx.fill();
  ctx.strokeStyle='#302626';ctx.lineWidth=.9;ctx.beginPath();ctx.moveTo(-7,0);ctx.quadraticCurveTo(-3,-1,1,5);ctx.stroke();
  ctx.strokeStyle='#282020';ctx.lineWidth=.7;
  for(const f of fingers){ctx.beginPath();ctx.moveTo(f.x+.1,-2);ctx.quadraticCurveTo(f.x+2,-3,f.x+f.w-.9,-2);ctx.stroke();}
  ctx.restore();
}
function lips(age){
 if(age<0||age>1.85)return;const k=clamp(age/1.85),alpha=(k<.08?k/.08:k<.48?1:Math.pow((1-k)/.52,.85));const x=350+72*k,y=100-62*k;
 ctx.save();ctx.translate(x,y);ctx.rotate(-.12-.34*k);const s=.56+.55*ease(clamp(age/.5));ctx.scale(s,s);ctx.globalAlpha=alpha;ctx.fillStyle='#b75436';
 // Lip-print, not a cartoon speech balloon.
 ctx.beginPath();ctx.moveTo(-28,2);ctx.bezierCurveTo(-17,-10,-6,-21,0,-11);ctx.bezierCurveTo(9,-24,18,-10,30,0);ctx.bezierCurveTo(16,-1,8,4,0,1);ctx.bezierCurveTo(-9,5,-16,0,-28,2);ctx.closePath();ctx.fill();
 ctx.beginPath();ctx.moveTo(-27,5);ctx.bezierCurveTo(-12,9,-5,5,0,6);ctx.bezierCurveTo(9,8,22,1,29,3);ctx.bezierCurveTo(19,16,9,23,-2,21);ctx.bezierCurveTo(-17,21,-24,11,-27,5);ctx.closePath();ctx.fill();
 ctx.globalAlpha=alpha*.42;ctx.strokeStyle='#f2cabe';ctx.lineWidth=.8;for(let i=-18;i<=18;i+=5){ctx.beginPath();ctx.moveTo(i,10);ctx.lineTo(i*.84,16);ctx.stroke()}ctx.restore();
}

 function begin(now){start=now;running=true;soundTriggered=false;}
 function draw(now){
  if(!alive||!canvas.isConnected||!visible()){alive=false;return}
  let dt=Math.min(.05,(now-last)/1000);last=now;if(rotation)theta+=dt*.29;
  if(now-lastGlobe>32||lastGlobe<0){renderGlobe();lastGlobe=now}
  ctx.clearRect(0,0,W,H);
  ctx.strokeStyle='#6d26393b';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(321,335,278,124,-.2,0,Math.PI*2);ctx.stroke();
  ctx.save();ctx.shadowColor='#6d26395b';ctx.shadowBlur=24;ctx.shadowOffsetY=9;ctx.drawImage(globe,132,265,364,364);ctx.restore();
  if(!document.hidden&&!reduced&&!running&&now>=nextAuto&&graduate.complete&&graduate.naturalWidth)begin(now);
  let t=start==null?0:(now-start)/1000;
  if(running&&t>=contact&&!soundTriggered){soundTriggered=true;if(!document.hidden)playMagazineSound('graduationKiss')}
  if(t>dur){running=false;start=null;nextAuto=now+4000;t=0;}
  if(graduate.complete&&graduate.naturalWidth)ctx.drawImage(graduate,120,7,402,502);
  arm(t);if(start!=null&&t>=contact)lips(t-contact);
  raf=requestAnimationFrame(draw);
 }
 raf=requestAnimationFrame(draw);
 return {replay:()=>{if(alive)begin(performance.now())},stop:()=>{alive=false;cancelAnimationFrame(raf)}};
}

function renderExperience(f){
  const stage=$('#spread-visual'),controls=$('#spread-experience'),page=$('#reader-page');
  controls.replaceChildren();
  $('#prev-spread').disabled=order.indexOf(f.id)===0;
  $('#next-spread').textContent=order.indexOf(f.id)===order.length-1?'Future letter':'Next';
  page.classList.remove('page-turn');void page.offsetWidth;page.classList.add('page-turn');
  if(f.id==='design'){
    stage.innerHTML=embeddedMarkup('<div class="compare-visual" id="compare-stage" tabindex="0" role="slider" aria-label="Slide the presser foot and needle from left to right to join the two fabric panels and reveal the collection" aria-orientation="horizontal" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><div class="sketch-panel sketch-top"><img src="assets/sketch2.webp" alt="Brit’s four original fashion sketches" draggable="false"></div><div class="sketch-panel sketch-bottom" aria-hidden="true"><img src="assets/sketch2.webp" alt="" draggable="false"></div><div class="compare-overlay"><img src="assets/lookbook.webp" alt="An imagined future collection brought to life from Brit’s original designs" draggable="false"></div><div class="sew-edge" aria-hidden="true"></div><div class="compare-line" aria-hidden="true"></div><div class="compare-handle" aria-hidden="true"><div class="presser-assembly" aria-hidden="true"><i class="foot-shadow"></i><i class="foot-shank"></i><i class="foot-mount"></i><i class="foot-ankle"></i><span class="needle-carriage"><i class="needle-thread"></i><i class="needle-bar"></i><i class="needle-clamp"></i><i class="needle-steel"></i><i class="needle-eye"></i></span><i class="foot-sole"></i></div></div><span class="compare-left">Original sketches</span><span class="compare-right">Future collection</span></div>');
    controls.innerHTML='<div class="experience-panel"><div class="experience-heading"><strong>Collection brought to life</strong><span id="compare-value">0% revealed</span></div><div class="experience-actions"><button id="show-sketch" class="button outline">Sketch</button><button id="show-look" class="button primary">Reveal collection</button></div><p class="stitch-note">From sketch to stitch.</p><p class="experience-note">Guide the needle along the seam to bring the collection to life.</p></div>';
    const frame=$('#compare-stage'),line=frame.querySelector('.compare-line'),handle=frame.querySelector('.compare-handle'),overlay=frame.querySelector('.compare-overlay');
    let revealed=0,pointer=null,sewTimer,grabOffset=0,autoFrame=0;
    function stopStitch(){
      clearTimeout(sewTimer);frame.classList.remove('is-sewing');stopSewingSound();
    }
    function stitch(){
      frame.classList.add('is-sewing');startSewingSound();clearTimeout(sewTimer);
      sewTimer=setTimeout(stopStitch,150);
    }
    function cancelAuto(){if(autoFrame)cancelAnimationFrame(autoFrame);autoFrame=0}
    activeSewCleanup=()=>{cancelAuto();stopStitch()};
    function change(value){
      revealed=Math.max(0,Math.min(100,Number(value)||0));
      frame.style.setProperty('--sewn',revealed+'%');
      frame.style.setProperty('--ahead',Math.min(100,revealed+8)+'%');
      
      frame.classList.toggle('is-start',revealed===0);
      frame.classList.toggle('is-complete',revealed===100);
      frame.setAttribute('aria-valuenow',Math.round(revealed));frame.setAttribute('aria-valuetext',Math.round(revealed)+'% of the future collection revealed');
      $('#compare-value').textContent=Math.round(revealed)+'% revealed';
    }
    function dragAt(e,move=true){
      const r=frame.getBoundingClientRect();
      if(r.width>0){const before=revealed;let progress=(e.clientX-r.left-grabOffset)/r.width*100;if(e.clientX>=r.right-12)progress=100;if(e.clientX<=r.left+12)progress=0;change(progress);if(move&&Math.abs(revealed-before)>.1)stitch()}
    }
    frame.addEventListener('pointerdown',e=>{
      if(!e.isPrimary|| (e.pointerType==='mouse'&&e.button!==0))return;
      cancelAuto();stopStitch();pointer=e.pointerId;frame.classList.add('is-dragging');frame.focus({preventScroll:true});
      try{frame.setPointerCapture(e.pointerId)}catch{}
      const r=frame.getBoundingClientRect(),h=handle.getBoundingClientRect();
      const grabbed=e.clientX>=h.left-10&&e.clientX<=h.right+10&&e.clientY>=h.top-10&&e.clientY<=h.bottom+10;
      // Hold onto the spot the reader actually touched, like a zipper pull.
      grabOffset=grabbed?e.clientX-r.left-r.width*revealed/100:0;
      if(!grabbed)dragAt(e,false);e.preventDefault();
    });
    frame.addEventListener('pointermove',e=>{if(e.pointerId===pointer)dragAt(e)});
    function end(e){if(e.pointerId!==pointer)return;pointer=null;frame.classList.remove('is-dragging');stopStitch();try{if(frame.hasPointerCapture(e.pointerId))frame.releasePointerCapture(e.pointerId)}catch{}}
    frame.addEventListener('pointerup',end);frame.addEventListener('pointercancel',end);frame.addEventListener('lostpointercapture',end);
    frame.addEventListener('keydown',e=>{
      const k=e.key,step=e.shiftKey?20:5;
      cancelAuto();
      if(k==='ArrowUp'||k==='ArrowRight'){const before=revealed;change(revealed+step);if(before!==revealed)stitch();e.preventDefault()}
      else if(k==='ArrowDown'||k==='ArrowLeft'){const before=revealed;change(revealed-step);if(before!==revealed)stitch();e.preventDefault()}
      else if(k==='Home'){change(0);e.preventDefault()}
      else if(k==='End'){change(100);e.preventDefault()}
    });
    $('#show-sketch').onclick=()=>{cancelAuto();change(0);stopStitch()};
    $('#show-look').onclick=()=>{
      cancelAuto();stopStitch();
      if(revealed>=100||matchMedia('(prefers-reduced-motion: reduce)').matches){change(100);return}
      const initial=revealed,start=performance.now(),duration=Math.max(450,1800*(100-initial)/100);
      function run(now){const t=Math.min(1,(now-start)/duration);change(initial+(100-initial)*(t*t*(3-2*t)));
        if(t<1){stitch();autoFrame=requestAnimationFrame(run)}else{autoFrame=0;stopStitch()}}
      autoFrame=requestAnimationFrame(run);
    };change(0);
  }else if(f.id==='dance'){
    stage.innerHTML=embeddedMarkup('<div class="motion-stage roots-stage"><img id="dance-still" src="assets/dance.webp" alt="A dancer joyfully practicing in a sunlit studio"><video id="dance-video" playsinline muted loop preload="auto" aria-label="Black and white dance animation" hidden></video><img id="dance-fallback" alt="Black and white animated dance sequence" hidden></div>');
    controls.innerHTML='<div class="experience-panel"><div class="experience-heading"><strong>Movement study</strong></div><button id="motion-toggle" class="button primary" aria-pressed="false">Play motion</button><p class="experience-note">A three-second black-and-white dance loop.</p><span id="motion-status" class="motion-status" role="status" aria-live="polite"></span></div>';
    const player=$('#dance-video'),still=$('#dance-still'),fallback=$('#dance-fallback'),button=$('#motion-toggle'),status=$('#motion-status');
    let mode='video',playing=false,busy=false;
    player.muted=true;player.loop=true;
    function tell(on){playing=on;button.setAttribute('aria-pressed',String(on));button.textContent=on?'Pause motion':'Play motion';status.textContent=''}
    function showFallback(){
      mode='gif';player.pause();player.hidden=true;still.hidden=true;
      fallback.hidden=false;fallback.src=assetUrl('assets/dance-loop.gif');tell(true);
    }
    async function toggleDance(){
      if(busy)return;
      if(playing){
        if(mode==='video')player.pause();
        else{fallback.hidden=true;fallback.removeAttribute('src');still.hidden=false}
        tell(false);return;
      }
      busy=true;button.textContent='Loading motion…';
      try{
        if(mode==='gif'){showFallback();return}
        if(!player.src)player.src=assetUrl('assets/dance-loop.mp4');
        await player.play();
        if(!player.isConnected||!dialog.open){player.pause();return}
        still.hidden=true;fallback.hidden=true;player.hidden=false;tell(true);
      }catch(error){
        if(player.isConnected&&dialog.open)showFallback();
      }finally{busy=false;if(!playing&&button.isConnected)button.textContent='Play motion'}
    }
    button.addEventListener('click',toggleDance);
    // Respect the operating system's reduced-motion preference.
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)toggleDance();
  }else if(f.id==='scholar'){
    stage.innerHTML=embeddedMarkup('<div class="results-stage"><img src="assets/study.webp" alt="A sunlit academic desk"><button class="results-envelope" id="results-envelope"><span class="result-fold" aria-hidden="true"></span><span class="result-slip" aria-hidden="true"></span><span class="result-title">Fall 2027</span><span class="result-seal"><svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="currentColor"><path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.2-6.2 3.2 1.2-6.8-5-4.9 6.9-1z"/></svg></span><strong>Open results</strong></button><div class="results-reveal graduation-reveal" hidden><div class="graduation-art"><canvas id="graduation-art" width="660" height="640" role="img" aria-label="A graduate with a curly Afro wearing a gown and stilettos sits on a spinning Earth and kisses her master’s degree certificate."></canvas><div class="degree-grade">4.0<small>× 2 semesters</small></div></div><div class="graduation-footer"><span class="degree-caption">On top of the world.</span><div class="graduation-actions"><button class="text-button" id="replay-graduation">Replay kiss</button><button class="text-button" id="close-result">Close</button></div></div></div></div>');
    controls.innerHTML='<div class="experience-panel"><strong>Open the envisioned result.</strong><p class="experience-note">MS in Supply Chain Management · Two consecutive 4.0 semesters. An envisioned milestone.</p></div>';
    const resultEnvelope=stage.querySelector('#results-envelope'),resultReveal=stage.querySelector('.results-reveal'),closeResult=stage.querySelector('#close-result');
    let graduation=null;
    function stopGraduation(){if(graduation){graduation.stop();graduation=null}}
    activeGraduationCleanup=stopGraduation;
    resultEnvelope.setAttribute('aria-expanded','false');
    resultEnvelope.onclick=()=>{
      if(resultEnvelope.classList.contains('opening'))return;
      playMagazineSound('envelopeOpen');resultEnvelope.classList.add('opening');resultEnvelope.setAttribute('aria-expanded','true');
      setTimeout(()=>{if(!resultEnvelope.isConnected)return;resultEnvelope.hidden=true;resultReveal.hidden=false;closeResult.focus({preventScroll:true});
      stopGraduation();graduation=mountGraduation(stage.querySelector('#graduation-art'),()=>!resultReveal.hidden&&dialog.open);},matchMedia('(prefers-reduced-motion: reduce)').matches?0:570);
    };
    stage.querySelector('#replay-graduation').onclick=()=>graduation?.replay();
    closeResult.onclick=()=>{stopGraduation();playMagazineSound('envelopeClose');resultReveal.hidden=true;resultEnvelope.classList.remove('opening');resultEnvelope.setAttribute('aria-expanded','false');resultEnvelope.hidden=false;resultEnvelope.focus({preventScroll:true})};
  }else if(f.id==='travel'){
    const cards=[['Sights','assets/postcard-sights.webp','A colorful city street with sunlit architecture.'],['New foods','assets/postcard-food.webp','Beautiful food on a café table.'],['Fashion inspiration','assets/postcard-style.webp','A stylish traveler passing textiles in an urban district.'],['New friendships','assets/travel.webp','Two friends enjoying a café with a view.']];
    stage.innerHTML='<div class="suitcase-stage"><div class="case-shell"><div class="case-base"><div class="suitcase-open" id="suitcase-contents" hidden><div class="postcard-large"><img id="postcard-main" alt=""><span id="postcard-caption"></span></div><div class="postcard-grid" id="postcards"></div></div></div><button class="suitcase-closed case-lid" id="suitcase-open" aria-expanded="false" aria-controls="suitcase-contents" aria-label="Open suitcase"><span class="case-face case-front"><span class="case-handle"></span><span aria-hidden="true" class="case-corner tl"></span><span aria-hidden="true" class="case-corner tr"></span><span aria-hidden="true" class="case-corner bl"></span><span aria-hidden="true" class="case-corner br"></span><span class="case-buckle left"></span><span class="case-buckle right"></span><span class="luggage-tag">2027</span><strong>Open suitcase</strong></span><span class="case-face case-inner" aria-hidden="true"><span class="case-pocket"></span></span></button></div></div>';
    controls.innerHTML='<div class="experience-panel"><div class="experience-heading"><strong>Travel scrapbook</strong><button class="text-button case-close" id="case-close" hidden>Close suitcase</button></div><p class="experience-note">Explore imagined moments of culture, food, friends and inspiration.</p></div>';
    const list=$('#postcards');function choose(idx){const [title,src,alt]=cards[idx];$('#postcard-main').src=assetUrl(src);$('#postcard-main').alt=alt;$('#postcard-caption').textContent=title;[...list.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===idx)))}
    cards.forEach(([title,src,alt],i)=>{let b=document.createElement('button');b.className='postcard';b.innerHTML='<img alt=""><span></span>';b.querySelector('img').src=assetUrl(src);b.querySelector('span').textContent=title;b.onclick=()=>choose(i);list.append(b)});
    const suitcase=stage.querySelector('.suitcase-stage'),lid=stage.querySelector('#suitcase-open'),contents=stage.querySelector('#suitcase-contents'),closeCase=$('#case-close');let isOpen=false,caseTimer;
    function setCase(on){
      clearTimeout(caseTimer);isOpen=on;playMagazineSound(on?'suitcaseOpen':'suitcaseClose');
      suitcase.classList.toggle('is-open',on);lid.tabIndex=on?-1:0;lid.querySelector('strong').textContent=on?'Close suitcase':'Open suitcase';lid.setAttribute('aria-expanded',String(on));lid.setAttribute('aria-label',on?'Close suitcase':'Open suitcase');closeCase.hidden=!on;
      if(on){contents.hidden=false;choose(0);caseTimer=setTimeout(()=>{if(isOpen&&lid.isConnected&&document.activeElement===lid)(suitcase.querySelector(".case-packing:not([hidden]) .pack-choice")||list.firstElementChild).focus({preventScroll:true})},650)}
      else{caseTimer=setTimeout(()=>{if(!isOpen)contents.hidden=true},matchMedia('(prefers-reduced-motion: reduce)').matches?0:640);lid.focus({preventScroll:true})}
    }
    lid.onclick=()=>setCase(!isOpen);closeCase.onclick=()=>setCase(false);choose(0);
  }else if(f.id==='muse'){
    const shots=[['assets/modern-cover.webp','Modern editorial portrait'],['assets/cover.webp','Studio fashion portrait'],['assets/street.webp','Street-style portrait'],['assets/cafe.webp','Café portrait']];let shot=0;
    stage.innerHTML='<div class="camera-stage"><div class="viewfinder"><span class="focus-frame"></span><span class="camera-flash"></span></div><div class="contact-strip" id="contact-strip"></div></div>';
    controls.innerHTML='<div class="experience-panel"><div class="experience-heading"><strong>Modeling contact sheet</strong><span id="frame-count"></span></div><button id="shutter" class="button primary shutter">Take a frame <span aria-hidden="true">◉</span></button></div>';
    const strip=$('#contact-strip'),finder=stage.querySelector('.viewfinder'),fl=finder.querySelector('.camera-flash');
    // All frames have images ready before navigation, so the shutter and flash
    // are triggered together with an immediate frame swap instead of a reload.
    const frames=shots.map(([src,title],i)=>{const img=document.createElement('img');img.className='camera-frame';img.src=assetUrl(src);img.alt=title;img.setAttribute('aria-hidden',String(i!==0));img.classList.toggle('is-current',i===0);if(i===0)img.id='camera-photo';finder.insertBefore(img,finder.firstChild);if(img.decode)img.decode().catch(()=>{});return img});
    function show(i,flash){
      shot=i;if(flash)playMagazineSound('shutter');
      for(const [k,img] of frames.entries()){img.classList.toggle('is-current',k===i);img.setAttribute('aria-hidden',String(k!==i));if(k===i)img.id='camera-photo';else img.removeAttribute('id')}
      $('#frame-count').textContent=(i+1)+' / '+shots.length;[...strip.children].forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)));
      if(flash){fl.classList.remove('flashing');void fl.offsetWidth;fl.classList.add('flashing')}
    }
    shots.forEach(([src,title],i)=>{let b=document.createElement('button');b.className='contact-thumb';b.setAttribute('aria-label',title);let img=document.createElement('img');img.src=assetUrl(src);img.alt='';b.append(img);b.onclick=()=>show(i,true);strip.append(b)});$('#shutter').onclick=()=>show((shot+1)%shots.length,true);show(0,false);
  }else if(f.id==='free'){
    stage.innerHTML=embeddedMarkup('<div class="peace-stage"><img src="assets/peace.webp" alt="A quiet morning with breakfast, a journal and warm window light"><div class="peace-light"></div><div class="peace-note" hidden><p>Setting boundaries.</p><p>Taking opportunities without worrying about everyone else.</p></div></div>');
    controls.innerHTML='<div class="experience-panel"><button id="peace-toggle" class="button primary" aria-pressed="false">Open my intentions</button></div>';
    $('#peace-toggle').onclick=()=>{let note=stage.querySelector('.peace-note'),isOpen=note.hidden;note.hidden=!isOpen;$('#peace-toggle').setAttribute('aria-pressed',String(isOpen));$('#peace-toggle').textContent=isOpen?'Close intentions':'Open my intentions'};
  }
}
const envelope=$('#envelope'),paper=$('#letter-paper'),letterPreview=$('#letter-preview');
let letterTimer;
function showLetter(on){
 clearTimeout(letterTimer);playMagazineSound(on?'envelopeOpen':'envelopeClose');envelope.setAttribute('aria-expanded',String(on));envelope.classList.toggle('opened',on);envelope.querySelector('.envelope-open').textContent=on?'Close letter':'Open letter';
 if(on){letterTimer=setTimeout(()=>{if(envelope.getAttribute('aria-expanded')!=='true')return;paper.hidden=false;letterPreview.hidden=true;paper.classList.remove('letter-unfold');void paper.offsetWidth;paper.classList.add('letter-unfold');if(!dialog.open||dialog.contains(paper))paper.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'nearest'})},matchMedia('(prefers-reduced-motion: reduce)').matches?0:780)}
 else{paper.hidden=true;letterPreview.hidden=false;envelope.focus({preventScroll:true})}
}
envelope.onclick=()=>showLetter(envelope.getAttribute('aria-expanded')!=='true');$('#close-letter').onclick=()=>showLetter(false);
const hero=$('.hero-frame');hero.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const b=hero.getBoundingClientRect();hero.style.setProperty('--mx',((e.clientX-b.left)/b.width-.5)*18+'px');hero.style.setProperty('--my',((e.clientY-b.top)/b.height-.5)*18+'px')});hero.addEventListener('pointerleave',()=>{hero.style.setProperty('--mx','0px');hero.style.setProperty('--my','0px')});

