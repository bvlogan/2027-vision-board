
/* All existing interactive content remains live, in the same DOM. Only the
   temporary, inert page faces are cloned for the paper-flip animation. */
let bookIndex=0,bookLetter=false,bookTurning=false,bookTurnTimer=0;
const bookPage=$('#reader-page'),bookLeft=$('#book-left'),bookRight=$('#book-right');
const originalLetterSection=$('#future-letter'),letterSide=originalLetterSection.querySelector('.letter-side');
letterSide.querySelector('h2').id='book-future-title';
const bookReduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const bookMobile=()=>matchMedia('(max-width: 750px)').matches;

function artDirectSpread(i){
 const left=$('#book-left'),right=$('#book-right'),written=$('#book-theme-copy'),visual=$('#book-theme-visual');
 const id=order[i]||'letter',keys=['design','fitting','dance','scholar','travel','muse','turntable','free','letter'];
 bookPage.classList.toggle('dedicated-spread',!!specialSpreads[id]);
 bookPage.dataset.spread=id;
 dialog.classList.toggle('dedicated-dialog',!!specialSpreads[id]);
 for(const page of [left,right]){page.classList.remove(...keys.map(k=>'editorial-'+k),'editorial-written','editorial-visual');page.classList.add('editorial-page','editorial-'+id)}
 const onLeft=['design','scholar','travel','free'].includes(id);
 function place(node,page){page.insertBefore(node,page.querySelector('.book-letter-slot'))}
 if(id==='letter'){place(visual,left);place(written,right);return}
 const copyPage=onLeft?left:right,visualPage=onLeft?right:left;
 place(written,copyPage);place(visual,visualPage);copyPage.classList.add('editorial-written');visualPage.classList.add('editorial-visual');
 written.querySelector('.editorial-photo-row')?.remove();
 const details={
 design:[['assets/pattern.webp','Pattern pieces','Pattern pieces for Brit’s corset set'],['assets/sketch.webp','Original sketches','Brit’s original fashion sketches']],
 travel:[['assets/postcard-sights.webp','Sights','Imagined travel sights'],['assets/postcard-food.webp','New foods','Imagined travel food'],['assets/postcard-style.webp','Fashion inspiration','Imagined travel street style']],
 muse:[['assets/street.webp','Street style','Brit’s original street-style portrait'],['assets/cover.webp','Portrait study','Brit’s original studio portrait']]
 }[id];
 if(details){let row=document.createElement('div');row.className='editorial-photo-row';for(const [src,caption,alt] of details){let fig=document.createElement('figure'),img=document.createElement('img'),cap=document.createElement('figcaption');img.src=assetUrl(src);img.alt=alt;cap.textContent=caption;fig.append(img,cap);row.append(fig)}written.insertBefore(row,$('#motion-journal'))}
}

function syncBook(i){
 bookIndex=i;
 artDirectSpread(i);
 for(const id of ['book-theme-copy','book-theme-visual','book-letter-left','book-letter-right'])$('#'+id).scrollTop=0;
 $('#position').textContent=(String(i+1).padStart(2,'0'))+' / '+String(order.length+1).padStart(2,'0');
 $('#folio-left').textContent=String(2*i+2).padStart(2,'0');
 $('#folio-right').textContent=String(2*i+3).padStart(2,'0');
 for(const id of ['prev-spread','corner-prev','corner-prev-mobile'])$('#'+id).disabled=false;
 for(const id of ['corner-prev','corner-prev-mobile'])$('#'+id).setAttribute('aria-label',i===0?'Return to cover':'Turn to previous spread');
 $('#next-spread').innerHTML=i===order.length?'Back to cover':'Next page <svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="currentColor"><path d="m14 5 7 7-7 7-1.8-1.8 3.9-3.9H3v-2.6h13.1l-3.9-3.9z"/></svg>';
 $('#prev-spread').innerHTML='<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="currentColor"><path d="m10 5-7 7 7 7 1.8-1.8-3.9-3.9H21v-2.6H7.9l3.9-3.9z"/></svg> '+(i===0?'Cover':'Previous');
 $('#corner-next').setAttribute('aria-label',i===order.length?'Close magazine and return to cover':'Turn to next spread');
 dialog.setAttribute('aria-labelledby',bookLetter?'book-future-title':specialSpreads[order[i]]?order[i]+'-title':'spread-title');
}
function enterBookLetter(){
 clearSpreadEnhancements();
 const v=$('#spread-visual video');if(v)v.pause();
 const gif=$('#dance-fallback');if(gif)gif.removeAttribute('src');
 bookLetter=true;activeId=null;
 $('#book-theme-visual').hidden=true;$('#book-theme-copy').hidden=true;
 $('#book-letter-left').hidden=false;$('#book-letter-right').hidden=false;
 $('#book-letter-left').append(paper,letterPreview);
 $('#book-letter-right').append(letterSide);
 if(!dialog.open)dialog.showModal();
 syncBook(order.length);dialog.scrollTop=0;
}
function exitBookLetter(){
 if(!bookLetter)return;
 originalLetterSection.append(letterSide,paper,letterPreview);
 $('#book-letter-left').hidden=true;$('#book-letter-right').hidden=true;
 $('#book-theme-visual').hidden=false;$('#book-theme-copy').hidden=false;
 bookLetter=false;
}
/* Navigation is independent of the animation. A sketch, checkbox or media
   interaction never needs to wait for a page-turn timer. */

function finishBookTurn(){
 clearTimeout(bookTurnTimer);
 bookPage.querySelectorAll('.flip-stage').forEach(e=>e.remove());
 bookPage.querySelectorAll('.book-turn-layer').forEach(e=>e.remove());
 bookPage.removeAttribute('aria-busy');bookTurning=false;
}
/* The turning paper is a copy, so it carries its finished layout with it. */
const printProps='display position top right bottom left float clear width height min-width min-height max-width max-height box-sizing margin-top margin-right margin-bottom margin-left padding-top padding-right padding-bottom padding-left grid-template-columns grid-template-rows grid-column-start grid-column-end grid-row-start grid-row-end grid-auto-flow column-gap row-gap flex-direction flex-wrap flex-grow flex-shrink flex-basis order align-items align-content align-self justify-content justify-items justify-self font-family font-size font-weight font-style line-height letter-spacing text-align text-transform text-decoration-line text-indent white-space color background-color background-image background-size background-position background-repeat border-top-width border-right-width border-bottom-width border-left-width border-top-style border-right-style border-bottom-style border-left-style border-top-color border-right-color border-bottom-color border-left-color border-top-left-radius border-top-right-radius border-bottom-left-radius border-bottom-right-radius outline-width outline-style outline-color outline-offset box-shadow opacity visibility overflow-x overflow-y transform transform-origin object-fit object-position aspect-ratio z-index clip-path list-style-type fill stroke stroke-width stroke-dasharray stroke-dashoffset'.split(' ');
function freezePrint(source,copy){
 const from=[source,...source.querySelectorAll('*')],to=[copy,...copy.querySelectorAll('*')];
 const css=from.map(e=>{const cs=getComputedStyle(e);return cs.display==='none'?'display:none!important':printProps.map(k=>k+':'+cs.getPropertyValue(k)).join(';')+';animation:none;transition:none'});
 to.forEach((e,i)=>e.setAttribute('style',css[i]));
}
function printedClone(el){
 const c=el.cloneNode(true);
 if(el.classList.contains('book-page'))freezePrint(el,c);
 c.setAttribute('aria-hidden','true');c.setAttribute('inert','');
 // Keep clones isolated from live controls; preserve styling via matching classes.
 for(const e of [c,...c.querySelectorAll('[id]')]){if(e.id){e.dataset.printedId=e.id;e.removeAttribute('id')}}
 const sourceCanvases=el.querySelectorAll('canvas');c.querySelectorAll('canvas').forEach((canvas,i)=>{try{canvas.getContext('2d').drawImage(sourceCanvases[i],0,0)}catch{}});
 c.querySelectorAll('video').forEach(v=>{v.removeAttribute('src');v.hidden=true;const still=v.parentElement.querySelector('img');if(still)still.hidden=false});
 return c;
}
function capturePrint(forward,cover=false){
 if(bookReduced())return null;
 if(cover){
  const hero=document.querySelector('.hero-frame');if(!hero)return null;
  if(bookMobile())return {front:printedClone(hero)};
  // A closed magazine has nothing to its left until the cover lands there.
  const blank=document.createElement('div');blank.className='flip-blank';blank.style.cssText='width:100%;height:100%;background:#e5dbce';
  return {front:printedClone(hero),stationary:blank};
 }
 if(bookMobile()){
  const wrap=document.createElement('div');wrap.className='flip-mobile-spread';
  wrap.append(printedClone(bookLeft),printedClone(bookRight));return {front:wrap};
 }
 return {front:printedClone(forward?bookRight:bookLeft),stationary:printedClone(forward?bookLeft:bookRight)};
}
function animateBookTurn(forward,print){
 if(!print||bookReduced())return;
 try{
  const stage=document.createElement('div');stage.className='flip-stage '+(forward?'next':'prev');stage.setAttribute('aria-hidden','true');stage.setAttribute('inert','');
  const sheet=document.createElement('div');sheet.className='flip-sheet';
  const front=document.createElement('div');front.className='flip-face flip-front';front.append(print.front);
  const back=document.createElement('div');back.className='flip-face flip-back';
  if(!bookMobile())back.append(printedClone(forward?bookLeft:bookRight));
  sheet.append(front,back);
  if(print.stationary){
   const still=document.createElement('div');still.className='flip-stationary';still.append(print.stationary);stage.append(still);
   // Stays in place until the turning page lands, so the new page never shows twice.
  }
  stage.append(sheet);bookPage.append(stage);
  bookTurning=true;
  sheet.addEventListener('animationend',()=>{if(stage.isConnected)finishBookTurn()},{once:true});
  bookTurnTimer=setTimeout(()=>{if(stage.isConnected)finishBookTurn()},1180);
 }catch(error){finishBookTurn();console.warn('Page-turn animation unavailable',error)}
}
function turnCover(){playMagazineSound('paper');finishBookTurn();animateBookTurn(true,capturePrint(true,true))}
function turnBook(delta){
 if(!dialog.open)return;
 const current=bookLetter?order.length:order.indexOf(activeId);
 const target=(current<0?bookIndex:current)+delta;
 finishBookTurn();
 playMagazineSound('paper');
 if(target<0||target>order.length){dialog.close();document.querySelector('#cover').scrollIntoView({behavior:bookReduced()?'auto':'smooth'});return}
 let print=null;try{print=capturePrint(delta>0)}catch(error){console.warn('Page snapshot unavailable',error)}
 if(target===order.length)enterBookLetter();else open(order[target]);
 animateBookTurn(delta>0,print);
}
$('#prev-spread').onclick=()=>turnBook(-1);$('#next-spread').onclick=()=>turnBook(1);
for(const [id,delta] of [['corner-prev',-1],['corner-prev-mobile',-1],['corner-next',1]]){
 const btn=$('#'+id);btn.addEventListener('click',()=>turnBook(delta));
}
dialog.addEventListener('close',()=>{finishBookTurn();exitBookLetter();dialog.setAttribute('aria-labelledby','spread-title')});
dialog.addEventListener('keydown',e=>{
 if(e.target.closest('input,textarea,select,a,summary,[role=slider],.turntable-stage')||(e.target.closest('button')&&!e.target.closest('.dialog-bar,.page-corner')))return;
 if(e.key==='ArrowLeft'){e.preventDefault();turnBook(-1)}
 if(e.key==='ArrowRight'){e.preventDefault();turnBook(1)}
});
// Swipe across the paper; preserve native vertical scrolling and interactive controls.
const swipeControls='button,input,textarea,select,label,a,summary,[contenteditable],[role=slider],[role=button],video[controls],audio[controls],.compare-visual,.turntable-stage';
function enablePaperSwipes(surface,onSwipe){
 let start=null;
 surface.style.touchAction='pan-y pinch-zoom';
 surface.addEventListener('pointerdown',e=>{
  if(e.pointerType==='mouse')return;
  if(!e.isPrimary){start=null;return}
  start=null;
  if(e.target.closest(swipeControls))return;
  start={x:e.clientX,y:e.clientY,id:e.pointerId};
 });
 surface.addEventListener('pointermove',e=>{
  if(!start||e.pointerId!==start.id)return;
  const dx=e.clientX-start.x,dy=e.clientY-start.y;
  if(Math.abs(dy)>16&&Math.abs(dy)>1.15*Math.abs(dx))start=null;
 });
 surface.addEventListener('pointerup',e=>{
  if(!start||e.pointerId!==start.id)return;
  const origin=start;start=null;
  const dx=e.clientX-origin.x,dy=e.clientY-origin.y;
  if(Math.abs(dx)>=48&&Math.abs(dx)>1.35*Math.abs(dy)){
   if(e.cancelable)e.preventDefault();
   onSwipe(dx<0?1:-1);
  }
 });
 const cancel=e=>{if(start&&e.pointerId===start.id)start=null};
 surface.addEventListener('pointercancel',cancel);
 surface.addEventListener('lostpointercapture',cancel);
}
enablePaperSwipes(bookPage,turnBook);
enablePaperSwipes($('#cover'),delta=>{if(delta>0&&!dialog.open)startReading()});
syncBook(0);

