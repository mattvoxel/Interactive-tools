
(()=>{
'use strict';
const $=id=>document.getElementById(id), model=$('model');
const levels={l:['L1–L2','L2–L3','L3–L4','L4–L5','L5–S1'],c:['C2–C3','C3–C4','C4–C5','C5–C6','C6–C7','C7–T1']};
const zones={l:['Central','Subarticular','Foraminal','Extraforaminal'],c:['Central','Posterolateral','Foraminal']};
const initial=()=>({r:'l',whole:true,l:3,c:3,z:1,s:1,plane:3,size:75,labels:true,norm:false,centralSide:0,morph:"protrusion",migration:"none",zones:true});
let state=initial(), quiz=null, drag=null;
function scenario(){
 const {r,z,s,plane,labels}=state,size=state.size,norm=state.norm||!size,i=state[r],c=r==='c',level=levels[r][i];
 const ex=c?'C'+(i+3):'L'+(i+1),down=c?'':level.split('–')[1],high=!c&&i===0;
 const centralSide=c||z?0:state.centralSide, morph=c?'':state.morph;
 const migration=!norm&&!c&&z<=1&&morph==='extrusion'?state.migration:'none',moved=migration!=='none';
 const side=(centralSide||s)===1?'Left':'Right',zone=zones[r][z],blind=!!quiz&&!quiz.done;
 const desc=z===1&&!c;
 const root=desc?down:ex;
 let name=z?`${side} ${root} nerve root`:c?'Spinal cord':high?'Conus and cauda equina':'Cauda equina';
 let badge=z?(desc?'Descending':'Exiting'):'Central canal';
 const site=z||centralSide?side+' '+zone.toLowerCase():zone;
 const caption=level+' · '+(norm?'Normal anatomy':site+(c||quiz?'':' '+morph)+(moved?' · '+migration+' migration':''));
 let detail;
 if(!z){
  detail=c?'A central disc herniation may indent the ventral cord. Check the foramina separately for root involvement.':
   (high?'The conus may lie at this level. Check its position and the descending roots on the sagittal images.':'A large central disc herniation can compress several roots within the thecal sac, sometimes on both sides.');
 }else if(c){
  detail=(ex==='C8'?'C8 exits between C7 and T1. There is no C8 vertebra.':`The ${ex} root exits above the ${ex} vertebra through the ${level} foramen.`)+' '+
   (z===1?'A posterolateral disc may reach this root or the adjacent cord.':`A foraminal disc can compress it on the ${side.toLowerCase()}.`);
 }else if(desc){
  detail=`The ${down} root descends through the ${level} lateral recess before exiting ${i===4?'through the first sacral foramen':'at '+levels.l[i+1]}. A foraminal disc at ${level} would put ${ex} at risk.`;
 }else{
  detail=`The ${ex} root exits at ${level}. A disc herniation ${z===2?'within':'lateral to'} the foramen can compress ${ex}. The ${down} root descends in the lateral recess.`;
 }
 if(!c&&!z&&centralSide){
  detail='A '+side.toLowerCase()+' central herniation may displace several roots in the thecal sac. '+(high?'Check the location of the conus.':'Check for extension into the '+side.toLowerCase()+' lateral recess before assigning a single root.');
 }
 if(moved){
  const up=migration==='cranial';
  name=up?'Infrapedicular level':'Suprapedicular level';
  badge=up?'Cranial migration':'Caudal migration';
  const trace=z===1?`Follow the descending ${down} and exiting ${ex} roots to check for contact with the fragment.`:'Assess the thecal sac and adjacent neural structures at the fragment’s final position.';
  detail='The extrusion extends '+(up?'above':'below')+' '+level+' behind '+(up?level.split('–')[0]:down)+'. '+(plane===0?'This view shows the disc of origin. Switch to sagittal or coronal to trace the fragment.':trace);
 }
 if(plane===3&&!z&&!c&&!moved&&!high){
  detail='The '+down+' and more caudal roots may be affected'+(centralSide?' near the '+side.toLowerCase()+' lateral recess.':' on either side.')+' Follow each root through the thecal sac to check for compression.';
 }
 if(norm)detail=c?`The ${ex} root exits through the ${level} foramen. The cord lies posterior to the disc.`:`At ${level}, ${ex} exits through the foramen while ${down} descends through the lateral recess.`;
 return {whole:state.whole,size,c,z,s,ex,down,centralSide,morph,migration,moved,zones:!c&&state.zones&&!quiz,level,high,norm,labels,blind,plane,compact:model.clientWidth<620,name,badge,caption,detail};
}
function sizeControl(){
 const amount=state.norm?0:state.size;
 $('sizeBox').hidden=!!quiz;
 $('herniaSize').value=amount;
 $('herniaSize').style.setProperty('--fill',amount+'%');
 $('sizeValue').textContent=amount+'%';
 $('herniaSize').setAttribute('aria-valuetext',amount?amount+'% of model maximum':'No herniation');
}
function effectText(p,response){
 const {roots,canal}=response;
 const target=roots.find(a=>a.k===p.s&&a.name===(p.z===1&&!p.c?p.down:p.ex));
 const generic=p.moved||!p.z;
 const degree=generic?Math.max(canal,...roots.map(a=>a.grade)):target.grade;
 const stage=['No contact','Contact','Displaced','Compressed'][degree];
 const shown=roots.filter(a=>a.grade>0).map(a=>(a.k===1?'Left ':'Right ')+a.name+' '+a.role+' '+['','in contact','displaced','compressed'][a.grade]);
 let text=generic&&shown.length?shown.join(' · '):stage;
 if(!p.z&&degree===2&&!shown.length)text=p.c?'Cord indentation':'Displacement';
 if(!p.z&&!p.c&&degree===3&&!shown.length)text='Root compression';
 return '<span id="effect" class="'+(degree===3?'pinched':'')+'">'+text+'</span>';
}
// One source of truth for the 2D drawings, 3D model and sensory illustration.
const sensoryLandmarks={
 C3:'Lower neck above the clavicle',C4:'Top of the shoulder',C5:'Lateral upper arm and elbow',
 C6:'Lateral forearm and thumb',C7:'Middle finger',C8:'Ulnar hand and little finger',
 L1:'Groin and upper thigh',L2:'Anterior thigh',L3:'Distal thigh and medial knee',
 L4:'Medial leg and ankle',L5:'Anterolateral leg and dorsum of the foot',S1:'Posterior calf and lateral foot'
};
// Typical findings in isolated radiculopathy. Multiple roots supply most muscles.
// See Guide for the cervical and lumbar exam tables and the L5 reflex study.
const noDTR='No consistent routine change';
const rootExam={
 C3:{motor:'No typical limb weakness',reflex:noDTR},
 C4:{motor:'No typical limb weakness',reflex:noDTR,
     note:'Rarely, C4 involvement weakens the diaphragm on the affected side.'},
 C5:{motor:'Shoulder abduction and elbow flexion',reflex:'Reduced biceps',
     note:'Compare deltoid and biceps strength on both sides.'},
 C6:{motor:'Wrist extension and elbow flexion',reflex:'Reduced brachioradialis or biceps',
     note:'Forearm supination may also be weak.'},
 C7:{motor:'Elbow extension, wrist flexion and finger extension',reflex:'Reduced triceps',
     note:'Test the triceps by asking the patient to straighten the elbow against resistance.'},
 C8:{motor:'Finger flexion and grip',reflex:noDTR,
     note:'Check flexion at the distal finger joints. Intrinsic hand weakness can overlap with T1.'},
 L1:{motor:'Hip flexion',reflex:noDTR,
     note:'Hip flexion also recruits L2 and L3. Isolated L1 weakness can be subtle.'},
 L2:{motor:'Hip flexion',reflex:noDTR,
     note:'Compare resisted hip flexion on both sides. The iliopsoas receives input from several roots.'},
 L3:{motor:'Knee extension and hip adduction',reflex:'Reduced patellar',
     note:'Check quadriceps strength and compare the knee jerks. These findings overlap with L4.'},
 L4:{motor:'Knee extension and ankle dorsiflexion',reflex:'Reduced patellar',
     note:'The quadriceps and tibialis anterior share innervation with adjacent roots.'},
 L5:{motor:'Great toe extension and ankle dorsiflexion',reflex:'Medial hamstring may be reduced',
     note:'Check the extensor hallucis longus and tibialis anterior. Routine knee and ankle jerks are usually preserved in isolated L5 radiculopathy.'},
 S1:{motor:'Ankle plantar flexion',reflex:'Reduced or absent Achilles',
     note:'Weakness of the gastrocnemius and soleus can make a single-leg heel raise difficult.'}
};
function rootLabel(r){
 return (r.side==='L'?'Left ':'Right ')+r.root;
}
function examTable(roots){
 if(!roots.length)return '';
 const rows=roots.map(r=>{
  const {motor,reflex}=rootExam[r.root];
  return `<tr><th scope="row">${rootLabel(r)}</th><td>${motor}</td><td>${reflex}</td></tr>`;
 }).join('');
 return `<table class="rootExam" aria-label="Possible findings with root compression">
 <thead><tr><th scope="col">Root</th><th scope="col">Possible weakness</th><th scope="col">Reflex changes</th></tr></thead>
 <tbody>${rows}</tbody></table>`;
}
function examDetail(r){
 const {motor,reflex,note}=rootExam[r.root];
 return `<section class="rootDetail"><h4>${rootLabel(r)}</h4>
 <dl><dt>Sensory</dt><dd>${sensoryLandmarks[r.root]}</dd>
 <dt>Motor</dt><dd>${motor}</dd><dt>Reflex</dt><dd>${reflex}</dd></dl>
 ${note?'<p>'+note+'</p>':''}</section>`;
}
let lastMap='',displayedRoots=[];
function showDermatomes(p){
 const panel=$('dermaPanel');
 panel.hidden=p.blind;
 if(p.blind){
  if($('dermaDialog').open)$('dermaDialog').close();
  lastMap='';displayedRoots=[];
  $('dermaOpen').setAttribute('aria-label','Enlarge dermatome map');
  $('dermaDetail').replaceChildren();$('dermaSites').replaceChildren();
  $('dermaResult').textContent='';$('dermaCase').textContent='';
  $('dermaBody').replaceChildren();$('dermaTitle').textContent='';$('dermaHint').textContent='';
  return;
 }
 const {roots,canal}=p.response;
 const affected=p.norm?[]:roots.filter(r=>r.grade===3).map(r=>({root:r.name,side:r.k>0?'L':'R'}));
 const key=JSON.stringify([affected,p.norm,p.c,p.high,p.z,canal,...roots.map(r=>r.grade)]);
 if(key===lastMap)return;
 lastMap=key;displayedRoots=affected;
 const names=affected.map(rootLabel);
 const landmarks=affected.map(r=>sensoryLandmarks[r.root]);
 let title=names.join(' + '),hint=[...new Set(landmarks)].join(' · ');
 if(!affected.length){
  title='No root compression';
  hint='Increase the herniation size or change its location.';
  if(p.norm)hint='Normal anatomy';
  else if(canal&&!p.z){
   title=p.c?'Cord involvement':p.high?'Conus or cauda equina':'Cauda equina';
   hint='No specific compressed root identified.';
  }else if(roots.some(r=>r.grade>0)){
   hint=roots.some(r=>r.grade===2)?'Root displacement only':'Root contact only';
  }
 }
 $('dermaBody').innerHTML=window.dermatomeMap(affected);
 $('dermaTitle').textContent=title;$('dermaHint').textContent=hint;
 panel.classList.toggle('affected',!!affected.length);
 $('dermaOpen').setAttribute('aria-label','Enlarge dermatome map and examine root findings. '+title+'. '+hint);
}
$('dermaOpen').onclick=()=>{
 if($('dermaPanel').hidden)return;
 $('dermaDetail').innerHTML=window.dermatomeMap(displayedRoots);
 $('dermaCase').textContent=$('acq').textContent;
 $('dermaResult').textContent=displayedRoots.length?'Possible exam findings':$('dermaTitle').textContent;
 if(displayedRoots.length)$('dermaSites').innerHTML=displayedRoots.map(examDetail).join('');
 else $('dermaSites').textContent=$('dermaHint').textContent;
 $('dermaDialog').scrollTop=0;
 $('dermaDialog').showModal();
};
$('dermaClose').onclick=()=>$('dermaDialog').close();
$('dermaDialog').onclick=e=>{
 if(e.target!==$('dermaDialog'))return;
 const r=e.target.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close();
};

function draw(resizing=false){
 const p=scenario();
 const three=p.plane===3;
 let effect='';
 $('space').hidden=$('angles').hidden=$('layers').hidden=$('boneFade').hidden=!three;
 $('field').hidden=!three;
 $('wholeSpine').textContent=p.c?'Full cervical':'Full lumbar';
 press('wholeSpine',p.whole);press('discDetail',!p.whole);
 $('threeTools').hidden=!three;
 if(!three)$('threeTools').open=false;
 sizeControl();
 model.style.display=three?'none':'block';
 $('stage').classList.toggle('three',three);
 if(three){
  $('volume').setAttribute('aria-label','Rotatable 3D model · '+(p.whole?$('wholeSpine').textContent:'Disc detail')+' · '+p.caption+(p.norm||p.blind?'':' · '+p.name));
  const response=p.response=Spine3D.show(p,resizing);
  if(!p.norm&&!p.blind)effect=effectText(p,response);
 }else{
 p.response=Spine3D.assess(p);
 if(!p.norm&&!p.blind)effect=effectText(p,p.response);
 const hit=p.plane===1||quiz?'':group(line(p.plane===2?(p.c?'M-192 250H192':'M-241 250H241'):p.c?'M-170 213Q0 296 170 213':'M-226 176Q-146 256 0 236Q146 256 226 176','transparent',100,'class="hit" pointer-events="stroke"'),'translate(430 0)');
 if(!model.firstElementChild)model.innerHTML=defs()+'<g></g>';
 model.lastElementChild.innerHTML=diagram(p,false)+hit;
 model.setAttribute('aria-label',`${p.plane===2?'Coronal view':p.plane?'Sagittal view':'Axial view'} at ${p.caption}. ${p.norm||p.blind?'':(p.moved?'Fragment at ':'At risk ')+p.name}`);
 }
 showDermatomes(p);
 $('acq').textContent=p.caption;
 $('hint').textContent=three?'Drag to rotate · Pinch or scroll to zoom':p.plane===1?(p.z||p.centralSide?'Oblique side view':'Midline view'):quiz?'Patient right is on screen left':p.moved&&p.plane===0?'Disc of origin':p.plane===2?'Drag across the disc':'Drag along the back of the disc';
 const key=$('key');key.hidden=three||!p.zones||p.plane===1;
 key.innerHTML=key.hidden?'':['CCZ','SAZ','FZ','EFZ'].map((code,i)=>`<span class="${!p.norm&&i===p.z?'active':''}"><b>${code}</b> ${zones.l[i]}</span>`).join('');
 const h=p.norm?'Normal anatomy':p.blind?'Which structure is at risk?':p.z&&!p.moved&&!quiz?'At risk · '+p.name:p.name;
 const badge=p.norm||p.blind?'':`<span class="badge${p.z&&!p.moved?'':' neutral'}">${p.badge}</span>`;
 const explanation=`<div class="resultHead"><h2>${h}</h2>${badge}${effect}</div><p>${p.blind?(three?'Rotate the model to follow the roots beside the orange disc material. Choose an answer to reveal the labels.':'Follow the roots beside the orange disc material. Choose an answer to reveal the labels and explanation.'):p.detail}</p>`;
 const summary=displayedRoots.length?`<div>${explanation}</div>${examTable(displayedRoots)}`:explanation;
 if($('answer').dataset.summary!==summary){
  $('answer').innerHTML=summary;$('answer').dataset.summary=summary;
 }
}
function mini(z,s){
 const x=[state.r==='l'&&state.centralSide&&state.z===0?3:0,7,13,17][z],y=[22,21,18,13][z];
 return `<svg viewBox="0 0 48 34" aria-hidden="true"><g transform="translate(24 0) scale(${s} 1)">
 <ellipse cx="0" cy="25" rx="9" ry="6" fill="#3c576e" stroke="#8a9fae"/>
 ${line('M-20 17L-11 23M11 23L20 17','#eac277',3)}
 ${path('M-17 15C-21-3 21-3 17 15C15 24 7 20 0 20S-13 24-17 15Z','#869bb6','#c7d7e9',1)}
 ${el(0,11,11,6,'#bfcfe3')}${el(x,y,4.6,5,'#ff786d','#ffc3ad',.8)}</g></svg>`;
}
function press(id,v){$(id).setAttribute('aria-pressed',String(v))}
function render(){
 const {r,z,s,plane,labels,norm}=state;
 const list=$('levels'),loc=$('zones');
 if(list.className!==r){
  list.className=r;
  list.innerHTML=levels[r].map((v,i)=>`<button data-level="${i}">${v}</button>`).join('');
  loc.innerHTML=zones[r].map((v,i)=>`<button data-zone="${i}">${mini(i,s)}${v}</button>`).join('');
 }
 const signature=[s,state.centralSide,z===0].join("/");
 if(loc.dataset.side!==signature){
  loc.dataset.side=signature;
  [...loc.children].forEach((b,i)=>b.innerHTML=mini(i,s)+zones[r][i]);
 }
 const lumbar=r==='l',center=lumbar&&z===0;
 const sides=center?state.centralSide:s;
 $('controls').classList.toggle('lumbar',lumbar);
 $('viewer').classList.toggle('lumbar',lumbar);
 $('regionPickText').textContent=lumbar?'Lumbar':'Cervical';
 $('levelPickText').textContent=levels[r][state[r]];
 $('zonePickText').textContent=zones[r][z];
 $('zoneIcon').innerHTML=mini(z,s);
 $('shapeText').textContent=state.morph==='extrusion'?'Extrusion':'Protrusion';
 $('travelText').textContent={none:'None',cranial:'Cranial',caudal:'Caudal'}[state.migration];
 $('shape').hidden=!lumbar;
 $('travel').hidden=!lumbar||z>1||state.morph!=='extrusion';
 $('sagittal').textContent='Sagittal';
 $('coronal').hidden=false;
 $('overlay').hidden=!lumbar||!!quiz||plane===3;
 $('overlay').querySelector('span').textContent=plane===1?'Levels':plane===2?'Grid':'Zones';
 press('overlay',state.zones);
 for(const [k,v] of Object.entries({region:r,level:state[r],zone:z,side:sides,plane,morph:state.morph,migration:state.migration})){
  document.querySelectorAll(`[data-${k}]`).forEach(b=>{
   if(b.tagName!=='BUTTON')return;
   b.setAttribute('aria-pressed',String(b.dataset[k]===String(v)));
   if(k==='side')b.hidden=b.dataset.side==='0'?!center:!lumbar&&!z;
  });
 }
 $('mid').hidden=lumbar||!!z;
 press('labels',labels);press('normal',norm||!state.size);press('quiz',!!quiz);
 $('normal').hidden=!!quiz;$('labels').hidden=!!quiz&&!quiz.done;
 $('controls').hidden=!!quiz;$('practice').hidden=!quiz;
 $('quiz').querySelector('span').textContent=quiz?'Exit quiz':'Quiz';
 draw();
 if(quiz)practice();
}
let sizeFrame;
$('herniaSize').oninput=e=>{
 if(quiz)return;
 state.size=Number(e.target.value);state.norm=false;
 press('normal',!state.size);sizeControl();
 cancelAnimationFrame(sizeFrame);
 sizeFrame=requestAnimationFrame(()=>{if(!quiz)draw(true)});
};
function locate(e){
 const x=new DOMPoint(e.clientX,e.clientY).matrixTransform(model.getScreenCTM().inverse()).x-430;
 const d=Math.abs(x);
 const z=state.r==='c'?(d<48?0:d<121?1:2):(d<76?0:d<126?1:d<183?2:3);
 const centralSide=state.r==='l'&&!z&&d>=21?Math.sign(x):0;
 const s=z||centralSide?Math.sign(x):state.s;
 if(state.norm||state.z!==z||s!==state.s||centralSide!==state.centralSide){
  Object.assign(state,{z,s,centralSide,norm:false});if(z>1)state.migration='none';render()
 }
}
model.onpointerdown=e=>{
 if(!e.target.closest('.hit')||quiz||!e.isPrimary||e.button!==0)return;
 drag=e.pointerId;model.setPointerCapture(drag);locate(e);
};
model.onpointermove=e=>{if(drag===e.pointerId)locate(e)};
model.onlostpointercapture=model.onpointercancel=model.onpointerup=()=>{drag=null};
const shuffled=a=>{
 for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a;
};
function start(){
 const before=quiz?quiz.before:{...state};
 const cases=shuffled([['l',3,1],['l',4,2],['l',Math.floor(Math.random()*4),3],['c',5,2],['c',3,1],['c',4,0],['l',2,0]]);
 quiz={before,cases,n:0,score:0};
 question();
}
function question(){
 const [r,i,z]=quiz.cases[quiz.n];
 Object.assign(state,{size:75,centralSide:0,morph:"protrusion",migration:"none",r,[r]:i,z,s:Math.random()<.5?1:-1,norm:false,labels:true,plane:quiz.before.plane===3?3:0});
 const p=scenario();
 let choices=p.c?[p.ex,p.ex==='C8'?'T1':'C'+(i+4),'C'+(i+2)]:[p.ex,p.down,i===4?'L4':i===3?'S1':'L'+(i+3)];
 quiz.options=shuffled(choices.map(k=>(p.z?(p.s>0?'Left ':'Right '):'')+k+' nerve root').concat(p.c?'Spinal cord':'Cauda equina'));
 quiz.done=false;quiz.pick=-1;
 render();
}
function exit(){state=quiz.before;quiz=null;render()}
function practice(){
 const {n,score,options,done,pick,cases,finished}=quiz;
 const p=scenario();
 const pane=$('practice');
 if(finished){
  pane.innerHTML=`<h2>Quiz complete</h2><strong class="endScore">${score} / ${cases.length} correct</strong><button id="again" class="next">Try again</button><button id="explore">Back to explorer</button>`;
  return;
 }
 pane.innerHTML=`<div class="questionHead"><span>Question ${n+1} of ${cases.length}</span><span>${score} correct</span></div>
 <h2>${p.caption} disc herniation</h2>`+
 options.map((v,i)=>`<button class="option ${done?(v===p.name?'correct':i===pick?'incorrect':''):''}" data-option="${i}" ${done?'disabled':''}>${v}</button>`).join('')+
 (done?`<p role="status">${options[pick]===p.name?'Correct.':'Review the disc and nearby roots.'} ${p.name} is at risk.</p><button id="next" class="next">${n===cases.length-1?'See score':'Next question'}</button>`:'');
}
let focused=false;
function dismissMenus(restore=false,except=null){
 for(const panel of document.querySelectorAll('details[open]')){
  if(panel===except)continue;
  panel.open=false;
  if(restore)panel.querySelector('summary').focus({preventScroll:true});
 }
}
function focusMode(value){
 focused=value;
 dismissMenus();
 press('focusView',value);
 const caption=value?'Exit focus':'Focus on anatomy';
 $('focusView').setAttribute('title',caption);
 $('focusView').setAttribute('aria-label',caption);
 $('focusView').querySelector('span').textContent=value?'Exit focus':'Focus';
}
// Open toward the available space on short screens and scrolled pages.
document.querySelectorAll('#controls details').forEach(menu=>menu.addEventListener('toggle',()=>{
 if(!menu.open)return;
 const el=menu.querySelector('.choices'),r=menu.querySelector('summary').getBoundingClientRect();
 const top=r.top-12,bottom=window.innerHeight-r.bottom-12;
 menu.classList.toggle('openDown',bottom>top);
 el.style.maxHeight=Math.max(80,Math.max(top,bottom))+'px';
}));
document.addEventListener('pointerdown',e=>dismissMenus(false,e.target.closest('details')));
document.addEventListener('focusin',e=>dismissMenus(false,e.target.closest('details')));
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape'||document.querySelector('dialog[open]'))return;
 if(document.querySelector('details[open]'))dismissMenus(true);
 else if(focused){focusMode(false);$('focusView').focus({preventScroll:true})}
});

const dialog=document.querySelector('dialog');
document.addEventListener('click',e=>{
 const b=e.target.closest('button');
 if(!b)return;
 const d=b.dataset;
 if(b.id==='focusView'){focusMode(!focused);return}
 if(b.id==='quiz'||b.id==='reset')focusMode(false);
 const menu=b.closest('details');
 if(menu&&menu.id!=='threeTools')dismissMenus(true);
 if('camera' in d){
  dismissMenus(true);
  if(d.camera==='top'&&state.whole){state.whole=false;draw()}
  return;
 }
 if(b.id==='wholeSpine'||b.id==='discDetail'){
  state.whole=b.id==='wholeSpine';draw();return;
 }
 if(b.id==='guide')return dialog.showModal();
 if(b.id==='close')return dialog.close();
 if(b.id==='quiz')return quiz?exit():start();
 if(b.id==='explore')return exit();
 if(b.id==='again')return start();
 if(b.id==='next'){
  if(quiz.n+1<quiz.cases.length){quiz.n++;return question()}
  quiz.finished=true;return practice();
 }
 if('option' in d&&quiz&&!quiz.done){
  quiz.pick=Number(d.option);quiz.done=true;
  if(quiz.options[quiz.pick]===scenario().name)quiz.score++;
 }else if(b.id==='reset'){Spine3D.reset();state=initial();quiz=null}
 else if(b.id==='overlay')state.zones=!state.zones;
 else if(b.id==='normal'){
  if(!state.size){state.size=75;state.norm=false}
  else state.norm=!state.norm;
 }
 else if(b.id==='labels')state.labels=!state.labels;
 else if('plane' in d)state.plane=Number(d.plane);
 else if('region' in d){state.r=d.region;state.z=Math.min(state.z,zones[state.r].length-1);if(state.r==='c'){state.centralSide=0;state.migration='none'}}
 else if('level' in d)state[state.r]=Number(d.level);
 else if('zone' in d){
  state.z=Number(d.zone);state.norm=false;state.centralSide=0;
  if(state.z>1)state.migration='none';
 }
 else if('morph' in d){state.morph=d.morph;state.norm=false;if(d.morph==='protrusion')state.migration='none'}
 else if('migration' in d){
  state.migration=d.migration;state.norm=false;
  if(state.migration!=='none'&&!state.plane)state.plane=1;
 }
 else if('side' in d){
  const side=Number(d.side);if(!state.z)state.centralSide=side;
  if(side)state.s=side;state.norm=false
 }
 else return;
 render();
 if('option' in d&&$('next'))$('next').focus({preventScroll:true});
});
render();
let compact=model.clientWidth<620;
new ResizeObserver(()=>{if(compact!==(model.clientWidth<620)){compact=!compact;draw()}}).observe(model);
})();
