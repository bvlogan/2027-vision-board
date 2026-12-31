
/* Action steps are a separate enhancement. No information is sent or exported. */
const motionSteps={
 design:['Complete my first garment sample.','Finalize my collection lineup.','Launch my first collection.'],
 dance:['Book my first dance class.','Attend four dance classes.','Learn a new routine.'],
 scholar:['Establish a weekly study routine.','Finish an assignment ahead of time.','Review my grades after midterms.'],
 travel:['Choose a solo travel destination.','Plan my trip budget and itinerary.','Book my solo trip.'],
 muse:['Schedule a creative photoshoot.','Practice three new poses.','Curate my favorite photos.'],
 free:['Protect time for myself every week.','Say no to one unwanted commitment.','Take one opportunity for myself.']
};
const motionStorageKey='brit-2027-in-motion-editors-experiment-v1';
let motionRecords={},motionStorageAvailable=true;
try{
 const raw=localStorage.getItem(motionStorageKey);
 if(raw){const parsed=JSON.parse(raw);if(parsed&&typeof parsed==='object')motionRecords=parsed}
}catch(e){motionStorageAvailable=false}
function motionRecord(id){
 const old=motionRecords[id];
 if(!old||typeof old!=='object')motionRecords[id]={done:[false,false,false],note:''};
 const rec=motionRecords[id];
 if(!Array.isArray(rec.done))rec.done=[];
 rec.done=Array.from({length:3},(_,i)=>rec.done[i]===true);
 if(typeof rec.note!=='string')rec.note='';
 return rec;
}
function motionStatus(){const el=$('#motion-storage-status');if(el)el.textContent=motionStorageAvailable?'Saved in this browser only.':'Browser storage unavailable; changes last for this visit.'}
function saveMotion(){try{localStorage.setItem(motionStorageKey,JSON.stringify(motionRecords));motionStorageAvailable=true}catch(e){motionStorageAvailable=false}motionStatus()}
function motionMeter(el,n,max){el.setAttribute('aria-valuenow',String(n));el.firstElementChild.style.width=(n/max*100)+'%'}
function updateMotionProgress(){
 const total=Object.keys(motionSteps).reduce((sum,id)=>sum+motionRecord(id).done.filter(Boolean).length,0);
 $('#motion-total').textContent=total+'/18 steps';
 motionMeter($('#motion-total-meter'),total,18);
 if(activeId&&motionSteps[activeId]){
  const n=motionRecord(activeId).done.filter(Boolean).length;
  $('#motion-journal-count').textContent=n+'/3 steps';
  motionMeter($('#motion-spread-meter'),n,3);
 }
}
function motionStepRow(id,i){
 const row=document.createElement('div'),link=document.createElement('button'),label=document.createElement('label'),box=document.createElement('input'),copy=document.createElement('span'),words=document.createElement('span'),stamp=document.createElement('span');
 label.className='motion-step';
 row.className='motion-step-row';link.type='button';link.className='moment-link text-button';link.textContent='Write about this moment';
 link.onclick=()=>window.openMomentDraft(id,motionSteps[id][i]);
 box.type='checkbox';box.checked=motionRecord(id).done[i];box.id='motion-step-'+id+'-'+i;
 copy.className='motion-step-copy';words.className='motion-words';words.textContent=motionSteps[id][i];
 stamp.className='motion-celebrate';stamp.textContent='DID THAT ✓';stamp.setAttribute('aria-hidden','true');
 stamp.addEventListener('animationend',()=>{stamp.classList.remove('motion-celebrate-pop');label.classList.remove('just-marked')});
 box.addEventListener('change',()=>{
  label.classList.remove('just-marked');stamp.classList.remove('motion-celebrate-pop');
  motionRecord(id).done[i]=box.checked;
  if(box.checked){void label.offsetWidth;playMagazineSound('checkmark');label.classList.add('just-marked');stamp.classList.add('motion-celebrate-pop')}
  link.hidden=!box.checked;saveMotion();updateMotionProgress();
 });
 copy.append(words);label.append(box,copy,stamp);link.hidden=!box.checked;row.append(label,link);return row;
}
function renderMotion(f){
 const id=f.id;
 if(!motionSteps[id])return;
 $('#motion-details').open=false;
 const kicker=document.createElement('span');kicker.className='motion-step-label';kicker.textContent='First move';
 $('#motion-first').replaceChildren(kicker,motionStepRow(id,0));
 $('#motion-extra').replaceChildren(motionStepRow(id,1),motionStepRow(id,2));
 const note=$('#motion-reflection');note.value=motionRecord(id).note;
 note.oninput=()=>{motionRecord(id).note=note.value;saveMotion()};
 motionStatus();updateMotionProgress();
}
updateMotionProgress();

