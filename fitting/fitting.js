(()=>{
'use strict';
const source='fitting/';
const credit='Original designs and sketches © 2026 Brittney Logan. All rights reserved.';
const descriptions=[
 ['The Corset Dress','One-shoulder bodice, seamed corset waist with a pointed hem, and a fitted pencil skirt.'],
 ['The Laced Set','Halter corset top with contrast side panels and a small flared hem. Laced details at the ribs and thigh, with flared trousers.'],
 ['The Wrap Jacket Suit','Asymmetrical two-button front, curved seams, a pointed hem and split cuffs, with straight-leg trousers.'],
 ['The Peplum Set','Crisscross halter straps, sweetheart neckline, fitted bodice and a full ruffled peplum over a mini skirt.']
];
const names=['Blush one-shoulder dress','Teal halter and brown trousers','Pink wrap jacket and blue-gray trousers','Mint crisscross peplum and pink skirt'];
// Tailoring guides follow the real garment seams and silhouette in the registered portraits.
const lines=[
 ['M357 622 L374 625 Q379 678 477 709 Q549 729 592 741 L589 805 Q581 835 541 845 Q506 848 474 823 Q446 849 408 849 Q363 850 351 823 L338 757 Q338 700 357 622','M351 823 Q379 893 369 940 L355 961 Q411 993 478 1022 Q540 1000 584 963 Q562 909 591 824','M382 843 Q408 915 387 978 M414 846 Q443 916 421 991 M474 823 L478 1022 M517 845 Q488 910 532 998 M558 844 Q533 920 566 976','M355 961 Q323 1035 318 1130 L317 1421 Q449 1436 616 1423 Q636 1316 639 1111 Q628 1023 584 963'],
 ['M420 616 Q390 662 352 732 Q344 775 352 827','M526 616 Q557 664 589 732 Q600 775 593 827','M420 616 Q437 688 467 749 Q497 688 526 616','M352 827 Q382 908 362 961 L349 995 Q416 1021 488 1036 Q550 1024 611 994 Q581 942 593 828','M413 790 Q429 888 417 1019','M488 750 L488 1036','M550 790 Q532 891 550 1020','M349 995 Q317 1063 327 1161 L301 1448','M611 994 Q651 1067 638 1158 L619 1448','M485 1036 L475 1118 L470 1448','M326 1160 Q385 1193 460 1198'],
 ['M418 604 Q383 617 332 629 L293 647 Q275 653 275 704 L275 1129 L294 1152 L306 1073 L326 1137 L343 940 M518 604 Q558 614 620 629 Q648 642 650 700 L652 1119 L669 1149 L648 1069 L630 1134 L602 938','M418 604 Q439 635 484 683 L521 724 Q546 770 520 818 L473 942 L448 999 L353 941 Q367 875 352 819 L313 655 M518 604 L484 683 M473 942 L520 1004 L580 946 Q570 867 590 792 L626 647','M395 615 Q360 676 381 759 Q413 871 395 965 M559 616 Q587 691 547 786 Q514 886 555 967 M354 941 Q329 1040 321 1130 L301 1448 M580 946 Q633 1026 639 1135 L618 1448 M473 942 L474 1108 L469 1448'],
 ['M373 617 L409 611 L590 723 L581 749 L373 635 Z M527 611 L570 625 L352 752 L343 730 Z','M343 752 Q388 725 421 740 Q449 748 468 765 Q499 736 532 734 Q565 730 591 752 L593 813 Q581 842 546 833 Q502 837 468 807 Q438 842 390 834 Q353 835 340 808 Z','M344 811 Q375 902 366 962 Q346 1020 312 1084 Q338 1107 372 1093 Q410 1127 440 1104 Q480 1140 513 1108 Q555 1129 575 1095 Q620 1117 647 1070 Q601 1005 568 958 Q562 891 590 810','M468 765 L468 1094 M411 834 Q428 923 395 1006 L370 1088 M526 834 Q508 925 546 1006 L574 1095','M327 1092 L311 1275 Q456 1300 637 1278 L630 1094']
];
const oldRender=renderExperience,oldClear=clearSpreadEnhancements;
let teardown=null,autoPlayed=false;
const cleanup=()=>{teardown?.();teardown=null};
clearSpreadEnhancements=function(){cleanup();oldClear()};
renderExperience=function(feature){cleanup();oldRender(feature);if(feature.id==='fitting')teardown=mount()};
window.addEventListener('pagehide',cleanup);
dialog.addEventListener('close',cleanup);
function mount(){
 const host=document.querySelector('#book-theme-visual'), root=document.createElement('section');
 root.className='fitting';root.id='the-fitting';root.setAttribute('aria-labelledby','fitting-title');
 root.innerHTML='<h3 id="fitting-title">The Fitting</h3><div class="fitting-stage"><img class="fitting-base" alt="Brit in her original navy top, against a warm cream studio wall"><svg class="fitting-pencil" viewBox="0 0 1086 1448" aria-hidden="true"></svg><div class="fitting-flash" aria-hidden="true"></div></div><p class="fitting-instruction">Tap a sketch. Watch me wear it.</p><div class="fitting-swatches" role="group" aria-label="Choose an original design"></div><button class="fitting-save" type="button" disabled><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M5 16v5h14v-5"/></svg>Save this look</button><p class="fitting-status" role="status">Original photograph</p>';
 host.append(root);
 const creditLine=document.createElement('p');creditLine.className='fitting-credit';creditLine.textContent=credit;root.append(creditLine);
 const stage=root.querySelector('.fitting-stage'),base=root.querySelector('.fitting-base'),pencil=root.querySelector('.fitting-pencil'),swatches=root.querySelector('.fitting-swatches'),save=root.querySelector('.fitting-save'),status=root.querySelector('.fitting-status');
 const side=document.createElement('section');side.className='fitting dedicated-fitting-choices';
 document.querySelector('#book-theme-copy').append(side);
 const descriptionList=document.createElement('ol');descriptionList.className='fitting-descriptions';descriptionList.setAttribute('aria-label','Design descriptions');
 const mobileDescription=document.createElement('div');mobileDescription.className='fitting-mobile-description';mobileDescription.setAttribute('aria-live','polite');
 const makeDescription=(title,copy,i)=>{const b=document.createElement('button');b.type='button';b.className='fitting-description';b.setAttribute('aria-pressed','false');const marker=document.createElement('span');marker.className='fitting-description-marker';const name=document.createElement('strong');name.textContent=(i+1)+'. '+title+': ';marker.append(name,document.createTextNode(copy));b.append(marker);b.addEventListener('click',()=>choose(i,true));return b};
 const descriptionButtons=descriptions.map(([title,copy],i)=>{const li=document.createElement('li');const b=makeDescription(title,copy,i);li.append(b);descriptionList.append(li);return b});
 const mobileButtons=descriptions.map(([title,copy],i)=>{const b=makeDescription(title,copy,i);b.setAttribute('aria-hidden','true');b.tabIndex=-1;mobileDescription.append(b);return b});
 function highlightDescription(i){descriptionButtons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));mobileButtons.forEach((b,j)=>{b.setAttribute('aria-pressed',String(j===i));b.setAttribute('aria-hidden',String(j!==i));b.tabIndex=j===i?0:-1})}
 root.append(mobileDescription);
 side.append(root.querySelector('h3'),root.querySelector('.fitting-instruction'),swatches,descriptionList,save,status,creditLine);
 base.src=assetUrl(source+'original.webp');
 const images=names.map((name,i)=>{const el=new Image();el.className='fitting-outfit';el.alt='';el.setAttribute('aria-hidden','true');el.src=assetUrl(source+'look'+(i+1)+'.webp');stage.insertBefore(el,pencil);return el});
 const buttons=names.map((name,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label','Look '+(i+1)+': '+name);b.setAttribute('aria-pressed','false');const im=new Image();im.src=assetUrl(source+'sketch'+(i+1)+'.webp');im.alt='';const cap=document.createElement('span');cap.textContent=String(i+1);b.append(im,cap);b.addEventListener('click',()=>choose(i,true));swatches.append(b);return b});
 let active=-1,selected=-1,token=0,finishTimer=0,dead=false,observ,raf=0,busy=false,queued=null;
 const flash=stage.querySelector('.fitting-flash')||root.querySelector('.fitting-flash');
 const reveal=document.createElement('canvas');reveal.className='fitting-reveal';reveal.width=543;reveal.height=724;reveal.setAttribute('aria-hidden','true');stage.insertBefore(reveal,pencil);
 const target=document.createElement('canvas');target.width=543;target.height=724;
 const mask=document.createElement('canvas');mask.width=543;mask.height=724;
 const rctx=reveal.getContext('2d'),tctx=target.getContext('2d'),mctx=mask.getContext('2d');
 const W=543,H=724;
 const clamp=x=>Math.max(0,Math.min(1,x));
 const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
 // The three growing, feather-edged tailoring areas overlap at their seams.
 // We composite the target over the previous complete portrait, never the navy top.
 const regions=[[235,345,185,139,1000,1600],[235,472,180,155,1510,2080],[235,627,195,190,1980,2540]];
 function renderReveal(ms){
  if(!rctx||!mctx)return;
  mctx.clearRect(0,0,W,H);
  for(const [x,y,rx,ry,start,end] of regions){
   const p=ease((ms-start)/(end-start));if(p<=0)continue;
   mctx.save();mctx.translate(x,y);mctx.scale(rx*p,ry*p);
   const g=mctx.createRadialGradient(0,0,0,0,0,1.23);
   g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(.94,'rgba(0,0,0,1)');g.addColorStop(1,'rgba(0,0,0,0)');
   mctx.fillStyle=g;mctx.fillRect(-1.23,-1.23,2.46,2.46);mctx.restore();
  }
  // Never dissolve the full portrait: the three opaque garment regions expand
  // with only a narrow soft edge; the finished look is committed in one frame.
  rctx.clearRect(0,0,W,H);rctx.globalCompositeOperation='source-over';rctx.drawImage(target,0,0);rctx.globalCompositeOperation='destination-in';rctx.drawImage(mask,0,0);rctx.globalCompositeOperation='source-over';
 }
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const loaded=img=>img.complete&&img.naturalWidth>0?Promise.resolve():img.decode?img.decode():new Promise((res,rej)=>{img.addEventListener('load',res,{once:true});img.addEventListener('error',rej,{once:true})});
 async function choose(i,manual=false){
  if(dead)return;if(manual){autoPlayed=true;observ?.disconnect()}
  if(busy){queued=i;return}
  if(i===active)return;
  busy=true;let t=++token;selected=i;save.disabled=true;
  buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
  status.textContent='Fitting look '+(i+1)+'…';
  try{await Promise.all([loaded(base),loaded(images[i])])}catch{if(t===token){status.textContent='This look couldn’t load. Tap to retry.';busy=false;selected=active;save.disabled=active<0;buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===active)));}return}
  if(dead||t!==token)return;
  const apply=()=>{images.forEach((img,j)=>{img.className='fitting-outfit'+(i===j?' is-current':'')});reveal.classList.remove('is-active');active=i;};
  const finish=()=>{if(dead||t!==token)return;apply();pencil.classList.remove('is-drawing');flash?.classList.remove('is-flashing');busy=false;save.disabled=false;status.textContent=names[i];highlightDescription(i);const next=queued;queued=null;if(next!==null&&next!==active)choose(next,true)};
  if(reduce||!rctx||!tctx||!mctx){finish();return}
  // Keep the prior finished look visible while the chalk is drawn.
  pencil.classList.remove('is-drawing');pencil.replaceChildren();
  const segments=lines[i].flatMap(d=>d.match(/M[^M]+/g)||[]);
  segments.forEach((d,n)=>{const path=document.createElementNS('http://www.w3.org/2000/svg','path');path.setAttribute('d',d);path.setAttribute('pathLength','1');path.style.animationDelay=(.07+n*(.98/Math.max(1,segments.length-1)))+'s';pencil.append(path)});
  tctx.clearRect(0,0,W,H);tctx.drawImage(base,0,0,W,H);tctx.drawImage(images[i],0,0,W,H);
  renderReveal(0);reveal.classList.add('is-active');flash?.classList.remove('is-flashing');void stage.offsetWidth;pencil.classList.add('is-drawing');
  const start=performance.now();let flashed=false,last=-100;
  const frame=now=>{if(dead||t!==token)return;const ms=now-start;
   if(ms>=2700&&!flashed){apply();flash?.classList.add('is-flashing');flashed=true}
   if(!flashed&&ms-last>=30){renderReveal(ms);last=ms}
   if(ms>=3050){finish();return}raf=requestAnimationFrame(frame);
  };
  raf=requestAnimationFrame(frame);
 }
 // Intersection is based on the visible portion of the portrait, not the top of the spread.
 if(!autoPlayed){observ=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting&&e.intersectionRatio>=.35)&&dialog.open&&!dead){autoPlayed=true;observ.disconnect();choose(0)}},{root:dialog,threshold:[.35]});observ.observe(stage)}
 save.addEventListener('click',()=>{
  if(dead||active!==selected||active<0||save.disabled)return;
  try{
   const w=1080,h=2340,canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;const ctx=canvas.getContext('2d');
   ctx.fillStyle='#fff9ef';ctx.fillRect(0,0,w,h);
   ctx.fillStyle='#682d3d';ctx.textAlign='center';ctx.textBaseline='middle';
   ctx.font='190px Bodoni, Georgia, serif';ctx.fillText('2027',w/2,285);
   const fy=440,fw=1000,fh=fw*1448/1086,fx=(w-fw)/2;
   ctx.drawImage(base,fx,fy,fw,fh);ctx.drawImage(images[active],fx,fy,fw,fh);
   ctx.strokeStyle='#682d3d';ctx.lineWidth=2;ctx.strokeRect(fx,fy,fw,fh);
   ctx.font='74px Bodoni, Georgia, serif';ctx.fillText('More audacity',w/2,1915);
   ctx.font='28px DM, Arial, sans-serif';ctx.fillText('THE FITTING   /   LOOK '+(active+1),w/2,2010);
   ctx.strokeStyle='#b65332';ctx.beginPath();ctx.moveTo(430,2070);ctx.lineTo(650,2070);ctx.stroke();
   ctx.font='22px DM, Arial, sans-serif';ctx.fillStyle='#682d3d';ctx.fillText(credit,w/2,2240,1000);
   const link=document.createElement('a');link.href=canvas.toDataURL('image/png');link.download='2027-The-Fitting-Look-'+(active+1)+'.png';document.body.append(link);link.click();link.remove();status.textContent='Wallpaper prepared • Look '+(active+1);
  }catch(e){status.textContent='Wallpaper could not be saved. Please try again.'}
 });
 return()=>{dead=true;token++;clearTimeout(finishTimer);cancelAnimationFrame(raf);observ?.disconnect();root.remove();side.remove()};
}
})();
