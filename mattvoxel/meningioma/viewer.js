'use strict'
const $=id=>document.getElementById(id),scene=$('scene'),canvas=$('static'),motion=$('motion'),svg=$('callouts')
const ctx=canvas.getContext('2d'),worker=new Worker('skull.js')
const colors={bone:'#f4e3c9',tumor:'#ffb4a5',nerve:'#ffe1a1',pit:'#f3b1c6',artery:'#ff9280'}
let buffer,gpu,site=1,view='oblique',cam,parts,coarse,bonePart,cap,frame=0,timer,delay
try{gpu=preview(motion)}catch{gpu=null}
const stateSize=()=>$('tumor').checked?Number($('size').value):0
function rebuild(){
 const s=stateSize();parts=anatomy(site,s)
 $('value').textContent=s?s<65?'Small':s<98?'Medium':'Large':'Absent'
 $('size').setAttribute('aria-valuetext',$('value').textContent)
}
function visible(fast){
 const list=[fast?coarse:bonePart]
 if(cam.cut&&cap)list.push(cap)
 for(const p of parts){
  if(cam.cut&&p.side===1)continue
  if(p.type==='artery'&&!$('vessels').checked)continue
  if((p.type==='nerve'||p.type==='tract')&&!$('nerves').checked)continue
  if(p.type==='pituitary'&&!$('pit').checked)continue
  if(fast&&p.type==='vein')continue
  list.push(p)
 }
 return list
}
function marks(){
 const s=stateSize()/100,c=cases[site],items=[],nerve=$('nerves').checked,artery=$('vessels').checked
 const add=(text,point,side,kind='bone',priority=1)=>items.push({text,point,side,kind,priority})
 const d=cam.cut?-1:1,spread=site===0?max(0,11*s-3.4):0
 if(s)add('Meningioma',[0,c.p[1],c.p[2]+1.23*c.r[2]*s],-1,'tumor',5)
 if(cam.cut){
  add('Cribriform plate',[-2.1,-28,-3.6],-1,'bone',4)
  add('Planum sphenoidale',[-2.1,-11,-1.93],-1,'bone',4)
  add('Tuberculum sellae',[-2.1,0,.46],-1,'bone',4)
  add('Dorsum sellae',[-2.1,13,1.9],1,'bone',2)
  add('Sella turcica',[-2.1,6.3,-5.2],1,'bone',3)
  add('Sphenoid sinus',[-2.1,-4,-11.6],-1,'bone',3)
  add('Clivus',[-2.1,23,-12],1)
 }else{
  if(!s||site!==0)add('Crista galli',[0,-32,6.85],-1,'bone',3)
  if(!s||site!==0)add('Cribriform plate',[2.3,-23,-2.64],-1,'bone',2)
  if(!s||site!==1)add('Planum sphenoidale',[0,-11,-1.74],-1,'bone',4)
  if(!s||site!==2)add('Tuberculum sellae',[0,0,.9],-1,'bone',3)
  add('Dorsum sellae',[0,14,2.17],1,'bone',2)
  add('Anterior clinoid',[12.4,4.4,2.41],-1,'bone',2)
  if(nerve)add('Olfactory bulb',[-4-spread,-31,.6+spread*.64],1,'nerve',4)
  if(!nerve)add('Optic canal',[-8,-1,.4],1,'bone',4)
  if(artery)add('Internal carotid',[-10.5,5,5.6],1,'artery',4)
 }
 if(nerve)add('Optic chiasm',[0,5.85+(site===2?s*3.8:0),6.35+(site===2?s*1.5:0)],1,'nerve',4)
 if($('pit').checked)add('Pituitary',[0,6.6,-2.72],1,'pit',cam.cut?2:1)
 return items
}
function labels(w,h){
 svg.replaceChildren()
 if($('labels').getAttribute('aria-pressed')!=='true')return
 const small=w<590,font=small?10.8:13,step=font+14,pad=small?5:14
 const {project,s:scale}=camera(cam,w,h)
 const items=marks().map(o=>{
  let [x,y,z]=project(o.point)
  // Only anchor a callout on the correct visible tissue at the end of a drag.
  if(buffer&&o.text!=='Sphenoid sinus'){
   const id={bone:1,nerve:2,pit:3,artery:4,tumor:5}[o.kind]
   const ratio=buffer.w/w,r=Math.ceil(scale*ratio*(id===1?2.2:2.8)),px=Math.round(x*ratio),py=Math.round(y*ratio)
   let best=r*r+1,anchor=null
   for(let j=max(0,py-r);j<=min(buffer.h-1,py+r);j++)for(let i=max(0,px-r);i<=min(buffer.w-1,px+r);i++){
    const k=j*buffer.w+i
    if(buffer.ids[k]!==id||abs(buffer.depth[k]-z)>(id===1?3.4:6.2))continue
    const cost=(j-py)**2+(i-px)**2
    if(cost<best){best=cost;anchor=[i/ratio,j/ratio]}
   }
   if(!anchor)return null
   ;[x,y]=anchor
  }
  if(!cam.cut&&abs(cam.yaw)>55)o.side=x<w*.5?-1:1
  return {...o,x,y}
 }).filter(o=>o&&o.x>1&&o.x<w-1&&o.y>1&&o.y<h-1)
 function create(tag,attr,text){
  const el=document.createElementNS('http://www.w3.org/2000/svg',tag)
  for(const k in attr)el.setAttribute(k,attr[k])
  if(text)el.textContent=text
  svg.appendChild(el)
  return el
 }
 for(const side of [-1,1]){
  const list=items.filter(o=>o.side===side).sort((a,b)=>b.priority-a.priority).slice(0,min(small?(cam.cut?4:3):6,Math.floor(h/step))).sort((a,b)=>a.y-b.y)
  let start=step*.6
  for(let i=0;i<list.length;i++){
   const o=list[i],y=clamp(h*.5+(o.y-h*.5)*(cam.cut?1.75:1.15)+(i-(list.length-1)/2)*(cam.cut?26:10),start,h-step*(list.length-i-.4))
   start=y+step
   const color=colors[o.kind],left=side<0
   const text=create('text',{x:0,y:0,'font-size':font,fill:color},o.text),width=text.getComputedTextLength()+15
   const x=left?pad:w-width-pad,ex=left?x+width:x
   const mx=ex-side*min(26,abs(o.x-ex)*.33)
   const line='M'+o.x+' '+o.y+' L'+mx+' '+y+' H'+ex
   create('path',{d:line,stroke:'#11101c','stroke-width':2.75,fill:'none',opacity:.75})
   create('path',{d:line,stroke:color,'stroke-width':1.12,fill:'none',opacity:.88})
   create('circle',{cx:o.x,cy:o.y,r:small?2.25:3,fill:color,stroke:'#201b23','stroke-width':1.2})
   create('rect',{x,y:y-step*.423,width,height:step*.846,rx:5,fill:'#13141d','fill-opacity':.94,stroke:'#44424d','stroke-width':.85})
   text.setAttribute('x',x+7.5);text.setAttribute('y',y+font*.35);svg.appendChild(text)
  }
 }
}
function paint(fast){
 if(!bonePart)return
 const w=scene.clientWidth,h=scene.clientHeight
 if(!w||!h)return
 const useGPU=fast&&gpu
 const ratio=min(useGPU?1.3:fast?.82:1.75,Math.sqrt((fast?820000:1350000)/(w*h)))
 const c=useGPU?motion:canvas,W=Math.round(w*ratio),H=Math.round(h*ratio)
 if(c.width!==W||c.height!==H){c.width=W;c.height=H}
 const proj=camera(cam,W,H),list=visible(fast)
 buffer=null
 if(useGPU)gpu(list,proj)
 else{
  const im=ctx.createImageData(W,H)
  buffer=raster(list,proj,im.data,fast)
  ctx.putImageData(im,0,0)
 }
 motion.hidden=!useGPU;canvas.hidden=!!useGPU
 $('loading').hidden=true
 labels(w,h)
}
function draw(fast=true){
 cancelAnimationFrame(frame);clearTimeout(timer)
 frame=requestAnimationFrame(()=>paint(fast))
 if(fast)timer=setTimeout(()=>draw(false),190)
}
function setView(v){
 view=v
 const cut=v==='cut'
 cam={yaw:cut?90:v==='top'?0:28,pitch:cut?0:v==='top'?90:59,pan:[0,0],cut,center:cut?[0,-6,-3]:[0,-6,-1],zoom:cut?1:.89}
 for(const b of document.querySelectorAll('[data-view]'))b.setAttribute('aria-pressed',b.dataset.view===v)
 $('hint').textContent=(cut?'Anterior at left':'Drag to rotate')+' · '+(matchMedia('(pointer:coarse)').matches?'Pinch':'Scroll')+' to zoom'
 draw()
}
function selectSite(i){
 site=i
 for(const b of document.querySelectorAll('[data-case]'))b.setAttribute('aria-pressed',+b.dataset.case===site)
 const c=cases[site]
 $('site').textContent=c.site;$('note').textContent=c.note
 if(!$('tumor').checked){$('tumor').checked=true;if(+$('size').value===0)$('size').value=95}
 rebuild();draw()
}
function reset(){
 $('size').value=95
 for(const id of ['tumor','nerves','pit'])$(id).checked=true
 $('vessels').checked=false
 $('labels').setAttribute('aria-pressed','true')
 setView('oblique');selectSite(1)
}
for(const b of document.querySelectorAll('[data-case]'))b.onclick=()=>selectSite(+b.dataset.case)
for(const b of document.querySelectorAll('[data-view]'))b.onclick=()=>setView(b.dataset.view)
$('reset').onclick=reset
$('fit').onclick=()=>setView(view)
$('size').oninput=()=>{
 $('tumor').checked=+$('size').value>0
 cancelAnimationFrame(delay)
 delay=requestAnimationFrame(()=>{rebuild();draw()})
}
$('tumor').onchange=()=>{
 if($('tumor').checked&&!+$('size').value)$('size').value=95
 rebuild();draw()
}
for(const id of ['nerves','pit','vessels'])$(id).onchange=()=>draw()
$('labels').onclick=()=>{
 const b=$('labels');b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true')
 labels(scene.clientWidth,scene.clientHeight)
}
function zoom(k){cam.zoom=clamp(cam.zoom*k,.53,3.6);draw()}
function rotate(dx,dy){
 if(cam.cut){
  cam.yaw=clamp(cam.yaw+dx,53,127);cam.pitch=clamp(cam.pitch+dy,-34,38)
  $('hint').textContent='Sagittal cutaway'
 }else{
  cam.yaw=(cam.yaw+dx+540)%360-180;cam.pitch=clamp(cam.pitch+dy,-85,90)
 }
 for(const b of document.querySelectorAll('[data-view]'))b.setAttribute('aria-pressed',cam.cut&&b.dataset.view==='cut')
 draw()
}
$('in').onclick=()=>zoom(1.2);$('out').onclick=()=>zoom(1/1.2)
scene.addEventListener('wheel',e=>{e.preventDefault();zoom(exp(-clamp(e.deltaY,-180,180)*.0018))},{passive:false})
scene.onkeydown=e=>{
 const map={ArrowLeft:[-6,0],ArrowRight:[6,0],ArrowUp:[0,6],ArrowDown:[0,-6]}
 if(map[e.key])rotate(...map[e.key])
 else if(e.key==='+'||e.key==='=')zoom(1.17)
 else if(e.key==='-')zoom(.85)
 else if(e.key==='Home')setView(view)
 else return
 e.preventDefault()
}
const pointers=new Map()
function pair(){
 const [a,b]=pointers.values()
 return [(a.x+b.x)/2,(a.y+b.y)/2,max(1,hypot(b.x-a.x,b.y-a.y))]
}
function pan(dx,dy){
 cam.pan[0]=clamp(cam.pan[0]+dx/scene.clientWidth,-1.35,1.35)
 cam.pan[1]=clamp(cam.pan[1]+dy/scene.clientHeight,-1.35,1.35);draw()
}
scene.onpointerdown=e=>{
 scene.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e)
}
scene.onlostpointercapture=scene.onpointercancel=scene.onpointerup=e=>pointers.delete(e.pointerId)
scene.onpointermove=e=>{
 const last=pointers.get(e.pointerId)
 if(!last)return
 const prev=pointers.size>1?pair():null
 pointers.set(e.pointerId,e)
 if(prev){
  const now=pair();pan(now[0]-prev[0],now[1]-prev[1]);zoom(now[2]/prev[2])
 }else if(e.shiftKey||e.buttons===2)pan(e.x-last.x,e.y-last.y)
 else rotate((e.x-last.x)*.45,(e.y-last.y)*.38)
}
scene.oncontextmenu=e=>e.preventDefault()
motion.onwebglcontextlost=()=>{gpu=null;draw(false)}
worker.onmessage=({data})=>{
 if(data.cap)cap={...data.cap,type:'section'}
 if(data.part){
  bonePart={...data.part,type:'bone'};coarse??=bonePart;draw(!data.dx||data.dx>.6)
  if(data.dx<.6)worker.terminate()
 }
}
worker.onerror=()=>{$('loading').querySelector('span').textContent='Unable to build the model. Reload to retry.'}
reset()
function link(){
 const [key,axis]=location.hash.slice(1).split('/')
 const id=cases.findIndex(c=>c.key===key)
 if(id>=0)selectSite(id)
 if(['oblique','cut','top'].includes(axis))setView(axis)
}
link();window.addEventListener('hashchange',link)
new ResizeObserver(()=>draw()).observe(scene)
worker.postMessage([.79,matchMedia('(max-width:780px)').matches?.445:.36])
