
(()=>{
'use strict';
const $=id=>document.getElementById(id), model=$('model');
const levels={l:['L1–L2','L2–L3','L3–L4','L4–L5','L5–S1'],c:['C2–C3','C3–C4','C4–C5','C5–C6','C6–C7','C7–T1']};
const zones={l:['Central','Subarticular','Foraminal','Extraforaminal'],c:['Central','Posterolateral','Foraminal']};
const initial=()=>({r:'l',l:3,c:3,z:1,s:1,plane:0,labels:true,norm:false});
let state=initial(), quiz=null, drag=null;
function scenario(){
 const {r,z,s,plane,labels,norm}=state,i=state[r],c=r==='c',level=levels[r][i];
 const ex=c?'C'+(i+3):'L'+(i+1),down=c?'':level.split('–')[1],high=!c&&i===0;
 const side=s===1?'Left':'Right',zone=zones[r][z],blind=!!quiz&&!quiz.done;
 const desc=z===1&&!c;
 const root=desc?down:ex;
 const name=z?`${side} ${root} nerve root`:c?'Spinal cord':high?'Conus and cauda equina':'Cauda equina';
 const badge=z?(desc?'Descending':'Exiting'):'Central canal';
 const caption=level+' · '+(norm?'Normal anatomy':z?side+' '+zone.toLowerCase():zone);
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
 if(norm)detail=c?`The ${ex} root exits through the ${level} foramen. The cord lies posterior to the disc.`:`At ${level}, ${ex} exits through the foramen while ${down} descends through the lateral recess.`;
 return {c,z,s,ex,down,level,high,norm,labels,blind,plane,compact:model.clientWidth<620,name,badge,caption,detail};
}
function draw(){
 const p=scenario();
 const hit=p.plane||quiz?'':group(line(p.c?'M-170 213Q0 296 170 213':'M-226 176Q-146 256 0 236Q146 256 226 176','transparent',100,'class="hit" pointer-events="stroke"'),'translate(430 0)');
 model.innerHTML=diagram(p)+hit;
 model.setAttribute('aria-label',`${p.plane?'Root course':'Axial view'} at ${p.caption}. ${p.norm||p.blind?'':'At risk: '+p.name}`);
 $('acq').textContent=p.caption;
 $('hint').textContent=p.plane?(p.z?'Oblique side view':'Midline view'):quiz?'Patient right is on screen left':'Drag along the back of the disc';
 const h=p.norm?'Normal anatomy':p.blind?'Which structure is at risk?':p.name;
 const badge=p.norm||p.blind?'':`<span class="badge${p.z?'':' neutral'}">${p.badge}</span>`;
 $('answer').innerHTML=`<div class="resultHead"><h2>${h}</h2>${badge}</div><p>${p.blind?'Follow the disc to the circled contact point. Choose an answer to reveal the labels and explanation.':p.detail}</p>`;
}
function mini(z,s){
 const x=[0,7,13,17][z],y=[22,21,18,13][z];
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
 if(loc.dataset.side!==String(s)){
  loc.dataset.side=s;
  [...loc.children].forEach((b,i)=>b.innerHTML=mini(i,s)+zones[r][i]);
 }
 for(const [k,v] of Object.entries({region:r,level:state[r],zone:z,side:s,plane})){
  document.querySelectorAll(`[data-${k}]`).forEach(b=>{
   if(b.tagName!=='BUTTON')return;
   b.setAttribute('aria-pressed',String(b.dataset[k]===String(v)));
   if(k==='side')b.hidden=!z;
  });
 }
 $('mid').hidden=!!z;
 press('labels',labels);press('normal',norm);press('quiz',!!quiz);
 $('normal').hidden=!!quiz;$('labels').hidden=!!quiz&&!quiz.done;
 $('controls').hidden=!!quiz;$('practice').hidden=!quiz;
 $('quiz').querySelector('span').textContent=quiz?'Exit quiz':'Quiz';
 draw();
 if(quiz)practice();
}
function locate(e){
 const x=new DOMPoint(e.clientX,e.clientY).matrixTransform(model.getScreenCTM().inverse()).x-430;
 const d=Math.abs(x);
 const z=state.r==='c'?(d<48?0:d<121?1:2):(d<45?0:d<126?1:d<182?2:3);
 const s=z?Math.sign(x):state.s;
 if(state.norm||state.z!==z||s!==state.s){Object.assign(state,{z,s,norm:false});render()}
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
 Object.assign(state,{r,[r]:i,z,s:Math.random()<.5?1:-1,norm:false,labels:true,plane:0});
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
 (done?`<p role="status">${options[pick]===p.name?'Correct.':'Review the circled contact point.'} ${p.name} is at risk.</p><button id="next" class="next">${n===cases.length-1?'See score':'Next question'}</button>`:'');
}
const dialog=document.querySelector('dialog');
document.addEventListener('click',e=>{
 const b=e.target.closest('button');
 if(!b)return;
 const d=b.dataset;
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
 }else if(b.id==='reset'){state=initial();quiz=null}
 else if(b.id==='normal')state.norm=!state.norm;
 else if(b.id==='labels')state.labels=!state.labels;
 else if('plane' in d)state.plane=Number(d.plane);
 else if('region' in d){state.r=d.region;state.z=Math.min(state.z,zones[state.r].length-1)}
 else if('level' in d)state[state.r]=Number(d.level);
 else if('zone' in d){state.z=Number(d.zone);state.norm=false}
 else if('side' in d){state.s=Number(d.side);state.norm=false}
 else return;
 render();
 if('option' in d&&$('next'))$('next').focus({preventScroll:true});
});
render();
let compact=model.clientWidth<620;
new ResizeObserver(()=>{if(compact!==(model.clientWidth<620)){compact=!compact;draw()}}).observe(model);
})();

