const tools = [
  [
    "willis",
    "Circle of Willis",
    "Vascular",
    "3D model",
    "Explore arterial variants and compare Lie types A to F with normal carotid anatomy.",
    "https://mattvoxel.github.io/Circle-of-Willis/",
    "cow Willis cerebral arteries variants anatomy vascular collateral agenesis Lie rete mirabile",
    "255,126,121"
  ],
  [
    "ct",
    "Cerebral Arterial Territories",
    "Vascular",
    "Atlas",
    "Map arterial territories on axial CT and match stroke symptoms to the supplying vessel.",
    "cerebral-territories/",
    "cta stroke brain mca anterior choroidal anatomy",
    "116,184,255"
  ],
  [
    "headct",
    "Head CT Anatomy",
    "Anatomy",
    "Atlas",
    "Explore a head CT in three linked planes. Zoom in to identify brain structures and skull base foramina.",
    "head-ct-anatomy/",
    "noncontrast head ct axial sagittal coronal bone window cranial nerves lobes basal ganglia brainstem cerebellum skull base anatomy foramina",
    "180,151,255"
  ],
  [
    "ica",
    "ICA Aneurysm Atlas",
    "Vascular",
    "Atlas",
    "Locate nine aneurysms on MRA using a linked 3D model of the internal carotid artery.",
    "https://mattvoxel.github.io/ICA-Aneurysm-Atlas/",
    "aneurysm carotid imaging angiography cases",
    "75,223,223"
  ],
  [
    "cerebellar",
    "Cerebellar Arteries",
    "Vascular",
    "3D model",
    "Explore SCA and PICA variants and compare the model with simulated angiograms.",
    "https://mattvoxel.github.io/Circle-of-Willis/cerebellar/",
    "posterior circulation dsa anatomy",
    "170,146,255"
  ],
  [
    "carotid",
    "Carotid Pseudo-occlusion",
    "Vascular",
    "Simulator",
    "Compare contrast filling in normal flow, distal ICA occlusion, and true bulb occlusion.",
    "carotid-pseudo-occlusion/",
    "cta stroke clot pseudoocclusion simulation",
    "255,125,134"
  ],
  [
    "mma",
    "MMA & Ophthalmic Artery",
    "Vascular",
    "3D model",
    "Trace orbital and dural supply through six middle meningeal and ophthalmic variants.",
    "https://mattvoxel.github.io/Circle-of-Willis/mma-ophthalmic/",
    "ECA skull base anatomy",
    "252,176,85"
  ],
  [
    "avf",
    "Spinal Dural AVF",
    "Vascular",
    "Cases",
    "Follow shunt flow in five fistulas and compare the 3D anatomy with angiograms.",
    "https://mattvoxel.github.io/Circle-of-Willis/spinal-dural-avf/",
    "spine fistula sdavf neuroangio dsa",
    "102,195,251"
  ],
  [
    "disc",
    "Disc Herniation & Nerve Roots",
    "Spine",
    "3D model",
    "Rotate the cervical or lumbar spine and trace the nerve root at risk from a herniated disc.",
    "disc-herniation/",
    "radiculopathy cervical lumbar descending exiting nerve root foraminal lateral recess compression",
    "255,143,105"
  ],
  [
    "tension",
    "Posterior Tension Band",
    "Spine",
    "Simulator",
    "Break a crane’s wire, mast or boom to see how the spine fails under load.",
    "tension-band/",
    "thoracolumbar trauma biomechanics flexion PLC Chance compression fracture AO Spine B1 B2 A1",
    "255,196,92"
  ],
  [
    "spine",
    "AO Spine Thoracolumbar Classification",
    "Spine",
    "Algorithm",
    "Work through the injury pattern step by step to classify thoracolumbar spine trauma.",
    "https://mattvoxel.github.io/Interactive-tools/",
    "aospine fracture algorithm",
    "100,222,197"
  ]
].map(([id,title,cat,kind,desc,url,tags,color,access])=>({id,title,cat,kind,desc,url,tags,color,access}));
const $=s=>document.querySelector(s),q=$('#query'), catalog=$('#catalog');
const shapes={
bookmark:'M6 4a1 1 0 011-1h10a1 1 0 011 1v17l-6-4-6 4z',
lock:'M6 10h12q2 0 2 2v8q0 1-2 1H6q-2 0-2-2v-7q0-2 2-2zm1 0V7a5 5 0 0110 0v3m-5 4v3',
'3D model':'M12 2l9 5v10l-9 5-9-5V7zm0 20V12L3 7m9 5 9-5',
Atlas:'M12 2l10 5-10 5L2 7zM2 12l10 5 10-5M2 17l10 5 10-5',
Simulator:'M8 5l11 7-11 7Z',Viewer:'M2 8V3h6m8 0h6v5m0 8v5h-6m-8 0H2v-5M6 12h12m-6-6v12',
Dashboard:'M3 3v18h18M8 16v-5m5 5V5m5 11V8',Search:'M16 16l6 6M17 10A7 7 0 1 1 3 10a7 7 0 1 1 14 0',
doc:'M5 2h9l5 5v15H5zM14 2v6h5M8 12h8m-8 5h6'};
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+(shapes[k]||shapes.doc)+'"/></svg>';
const drawings={
 tension:'M34 89H88a6 6 0 0 0 0-12H34a6 6 0 0 0 0 12Z M38 77V58h17l6 9h27v10M48 58V44L17 8 8 12l35 46m5-14-12 3 1-15-14 1 2-15-14 1M12 9l69 32-19 26m19-26 7 26M12 10v30m0 0-8 10h16l-8-10M2 50h20v10H2z',
 spine:'M50 11v11m0 0L25 36v16m25-30 25 14v16M14 52h22v13H14zM64 52h22v13H64zM25 65v12m50-12v12M20 77h10v10H20zm50 0h10v10H70z',
};
function art(id){
 if(!drawings[id])return '<img alt="" class="'+id+'" src="art/'+id+'.webp'+'" '+(['willis','ica','ct','headct'].includes(id)?'':'loading="lazy"')+'>';
 return '<svg class="illustration" viewBox="0 0 200 110" stroke="rgb(var(--tone))"><g opacity=".24" stroke-width=".6"><circle cx="100" cy="55" r="50" stroke-dasharray="1 4"/><circle cx="100" cy="55" r="45"/><path d="M32 55h17m102 0h17"/></g><g transform="translate(60 15) scale(.8)" stroke-width="4"><path transform="translate(1 4)" opacity=".24" d="'+drawings[id]+'"/><path d="'+drawings[id]+'" fill="rgba(var(--tone),.07)"/></g></svg>';
}
function read(k,fallback){try{return JSON.parse(localStorage.getItem('mattvoxel.public.'+k))??fallback}catch{return fallback}}
function write(k,v){try{localStorage.setItem('mattvoxel.public.'+k,JSON.stringify(v))}catch{}}
let saved=new Set(read('saved',[])),topic='All tools',onlySaved=false;
const clean=s=>s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'');
// Keep external teaching resources separate from the MattVoxel tool count and bookmarks.
const related=document.createElement('aside');
related.className='card';
related.style.marginTop='22px';
related.setAttribute('aria-label','Related resource');
related.innerHTML=`<a class="details" href="https://breensmachines.github.io/" target="_blank" rel="noopener noreferrer">
  <span style="color:var(--lav);font-size:.85rem;font-weight:700">Related resource</span>
  <h2 style="display:flex;align-items:center;gap:8px;margin-top:6px">Anatomy Playgrounds
    <svg viewBox="0 0 24 24" aria-hidden="true" style="color:var(--lav)"><path d="M6 18 18 6M7 6h11v11"/></svg>
  </h2>
  <p>Explore Matt Breen’s interactive 3D neuroanatomy models built from hand-segmented scans.</p>
</a>`;
catalog.after(related);
const relatedKeywords=clean(related.textContent+' BreensMachines Matt Breen neuroanatomy brain gyri sulci');
function changeView(isList){
 catalog.classList.toggle('rows',isList);$('#grid').setAttribute('aria-pressed',!isList);$('#list').setAttribute('aria-pressed',isList);
}
changeView(read('rows',false));
for(let id of ['grid','list'])$('#'+id).onclick=()=>{changeView(id==='list');write('rows',id==='list')};
const filters=['All tools','Vascular','Spine','Anatomy'].map(name=>{
 let b=document.createElement('button');b.type='button';$('#filters').append(b);b.onclick=()=>{topic=name;render();b.scrollIntoView({block:'nearest',inline:'nearest'})};return {b,name}
});
function saveLabel(b,t){
 const on=saved.has(t.id);b.setAttribute('aria-pressed',on);b.title=on?'Remove from saved':'Save tool';b.setAttribute('aria-label',(on?'Unsave ':'Save ')+t.title)
}
function card(t){
 const el=document.createElement('article');el.className='card';el.style.setProperty('--tone',t.color);
 el.innerHTML='<a target="_blank" rel="noopener noreferrer" href="'+t.url+'"><div class="art">'+art(t.id)+'</div><span class="kind">'+icon(t.kind)+t.kind+'</span><div class="details"><h2>'+t.title+'</h2><p>'+t.desc+'</p>'+(t.access?'<small>'+icon('lock')+t.access+'</small>':'')+'</div></a><button class="save">'+icon('bookmark')+'</button>';
 const b=el.querySelector('button');saveLabel(b,t);
 b.onclick=()=>{
 let i=[...catalog.children].indexOf(el);
 if(saved.has(t.id))saved.delete(t.id);else saved.add(t.id);
 write('saved',[...saved]);saveLabel(b,t);
 if(onlySaved){render();(catalog.children[Math.min(i,catalog.children.length-1)]?.querySelector('button')||$('#empty button')).focus({preventScroll:true})}
 $('#status').textContent=t.title+(saved.has(t.id)?' saved.':' removed from saved tools.')
 };
 return el
}
const menu=$('#topic');
for(let {name} of filters)menu.add(new Option(name,name));
menu.onchange=()=>{topic=menu.value;render()};
function render(){
 menu.value=topic;
 let terms=q.value.trim().split(/\s+/).map(clean);
 const pool=tools.filter(t=>(!onlySaved||saved.has(t.id))&&terms.every(s=>clean([t.title,t.cat,t.kind,t.tags,t.desc].join(' ')).includes(s)));
 const current=pool.filter(t=>topic==='All tools'||t.cat===topic);
 filters.forEach(({b,name},i)=>{
 menu.options[i].text=name+' ('+(i===0?pool.length:pool.filter(t=>t.cat===name).length)+')';
 b.innerHTML=name+(i===0?'<span>'+pool.length+'</span>':'');b.setAttribute('aria-pressed',name===topic)});
 $('#clear').hidden=!q.value;$('kbd').hidden=!!q.value;
 catalog.replaceChildren(...current.map(card));
 related.hidden=onlySaved||topic!=='All tools'||!terms.every(s=>relatedKeywords.includes(s));
 $('#empty').hidden=current.length>0||!related.hidden;
 let none=onlySaved&&!saved.size;
 $('#empty h2').textContent=none?'No saved tools yet':'No matching tools';
 $('#empty p').textContent=none?'Select the bookmark on a tool to keep it here in this browser.':'Try a different term or clear your filters.';
 $('#empty button').textContent=none?'Browse all tools':'Clear filters';
 $('#status').textContent=current.length+(current.length===1?' tool':' tools')+' shown.'+(related.hidden?'':' One related resource.');
}
function section(s){
 onlySaved=s;topic='All tools';q.value='';
 $('#heading').innerHTML=(s?'Saved':'Radiology')+' <span>tools</span>';
 $('#sub').innerHTML=s?'Your bookmarked tools on this browser.':'Interactive anatomy, imaging atlases, and simulations<br class="desktop"> by Matthew Young, DO.';
 $(s?'#saved':'#tools').setAttribute('aria-current','page');$(s?'#tools':'#saved').removeAttribute('aria-current');
 $('#filters').scrollLeft=0;render()
}
$('#tools').onclick=()=>section(false);$('#saved').onclick=()=>section(true);
$('#empty button').onclick=()=>{section(onlySaved&&saved.size>0);q.focus()};
$('#about').onclick=()=>$('dialog').showModal();$('#close').onclick=()=>$('dialog').close();
$('dialog').onclick=e=>{if(e.target===$('dialog')){let r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close()}};
q.oninput=render;$('#clear').onclick=()=>{q.value='';render();q.focus()};
document.addEventListener('keydown',e=>{if($('dialog').open||e.ctrlKey||e.altKey||e.metaKey)return;
 if(e.key==='/'&&document.activeElement!==q){e.preventDefault();q.focus();q.select()}
 if(e.key==='Escape'&&document.activeElement===q){q.value='';render();q.blur()}
});
window.addEventListener('storage',e=>{if(e.key==='mattvoxel.public.saved'){saved=new Set(read('saved',[]));render()}});
render();
