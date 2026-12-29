'use strict';
const {abs,sqrt,max,min,cos,sin,PI,hypot,pow,exp}=Math
const clamp=(x,a=0,b=1)=>min(b,max(a,x)),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const sum=(a,b,s=1)=>a.map((v,i)=>v+s*b[i]),norm=a=>a.map(v=>v/(hypot(...a)||1))
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const TAU=2*PI
const cases=[
 {key:'og',name:'Olfactory groove',site:'Cribriform plate',p:[0,-27,-2.5],r:[10.8,10,11],h:3.2,
  note:'The dural base overlies the cribriform plate around the crista galli, anterior to the planum. Follow the olfactory bulbs and tracts along the floor of the anterior cranial fossa.'},
 {key:'ps',name:'Planum sphenoidale',site:'Roof of the sphenoid sinus',p:[0,-11,-1.98],r:[9,7.5,9],h:2.7,
  note:'The dural base lies on the flat sphenoid roof between the cribriform plate and the chiasmatic sulcus. The optic canals lie near its posterolateral margins.'},
 {key:'ts',name:'Tuberculum sellae',site:'Anterior sellar rim',p:[0,0,1.29],r:[6.5,5.4,6.35],h:2.55,
  note:'The dural base sits on the ridge behind the chiasmatic sulcus and in front of the pituitary fossa. The optic nerves and chiasm are immediately adjacent.'}
]
const material={bone:[224,201,167,28],section:[211,176,135,6],nerve:[247,208,127,48],tract:[246,221,160,53],pituitary:[200,115,131,46],artery:[189,52,49,79],tumor:[225,123,112,64],vein:[148,54,62,53],fiber:[255,234,189,26],dura:[197,104,88,33]}
function make(type,rows,cols,point,side=0){
 const v=new Float32Array((rows+1)*cols*7),t=new Uint32Array(rows*cols*6)
 let a=0,k=0
 for(let i=0;i<=rows;i++)for(let j=0;j<cols;j++){
  const p=point(i/rows,j*TAU/cols)
  v[k++]=p[0];v[k++]=p[1];v[k++]=p[2];k+=3;v[k++]=p[3]??1
  if(i<rows){
   const b=i*cols+j,c=i*cols+(j+1)%cols
   t[a++]=b;t[a++]=c;t[a++]=b+cols;t[a++]=c;t[a++]=c+cols;t[a++]=b+cols
  }
 }
 for(let i=0;i<=rows;i++)for(let j=0;j<cols;j++){
  const at=(r,c)=>(clamp(r,0,rows)*cols+(c+cols)%cols)*7
  const diff=(a,b)=>[v[a]-v[b],v[a+1]-v[b+1],v[a+2]-v[b+2]]
  const n=norm(cross(diff(at(i,j+1),at(i,j-1)),diff(at(i+1,j),at(i-1,j))))
  v.set(n,at(i,j)+3)
 }
 return {type,v,t,side}
}
function oval(type,p,r,side){
 return make(type,30,48,(v,u)=>{
  const a=(v-.5)*(PI-.001)
  return [p[0]+r[0]*cos(a)*cos(u),p[1]+r[1]*cos(a)*sin(u),p[2]+r[2]*sin(a)]
 },side)
}
function tube(type,pts,side=0,cols=18,steps=6){
 const count=(pts.length-1)*steps
 function sample(q){
  const i=min(pts.length-2,q|0),u=q-i,a=pts[max(i-1,0)],b=pts[i],c=pts[i+1],d=pts[min(pts.length-1,i+2)]
  return b.map((x,j)=>x+u*.5*(c[j]-a[j]+u*(2*a[j]-5*x+4*c[j]-d[j]+u*(3*(x-c[j])+d[j]-a[j]))))
 }
 const path=Array.from({length:count+1},(_,i)=>sample(i/steps))
 let A=[0,0,1],B
 const frame=path.map((p,i)=>{
  const dir=norm(sum(path[min(count,i+1)].slice(0,3),path[max(0,i-1)],-1))
  if(abs(dot(dir,A))>.995)A=[1,0,0]
  B=norm(cross(dir,A));A=norm(cross(B,dir))
  return [A,B]
 })
 const tubePart=make(type,count,cols,(v,u)=>{
  const i=Math.round(v*count),[x,y,z,r]=path[i],[a,b]=frame[i]
  const off=sum(a.map(x=>x*cos(u)),b,sin(u))
  return [...sum([x,y,z],off,r),1+.045*sin(12*u+v*7)+.022*cos(u*9-v*11)]
 },side)
 if(type!=='vein'){
  const index=Array.from(tubePart.t)
  for(let i=1;i<cols-1;i++)index.push(0,i+1,i,count*cols,count*cols+i,count*cols+i+1)
  tubePart.t=new Uint32Array(index)
 }
 return tubePart
}
function anatomy(site,size){
 const shapes=[],C=cases[site],s=size/100,r=C.r.map(x=>x*s),[X,Y,Z]=C.p
 const lift=(site===2?s:0),posterior=lift*3.8
 shapes.push(oval('pituitary',[0,6.6,-2.82],[5.4,4.5,2.54]))
 shapes.push(tube('pituitary',[[0,6.4,-1.7,1.35],[0,7,.6,1],[0,8.5+posterior,5,.87],[0,10+posterior,9.2,1.1]]))
 shapes.push(oval('tract',[0,5.85+posterior,5.2+lift*1.5],[5.7,2.86,1.53]))
 for(const d of [-1,1]){
  const line=(type,list,n=22)=>shapes.push(tube(type,list.map(([x,...rest])=>[d*x,...rest]),d,n))
  line('tract',[[21,-19,-4.8,1.76],[15.1,-11,-3.15,1.7],[10,-4,-.94,1.78],[7.5,-.2,1.15,1.78],[6.2+lift*2.4,2.4+posterior*.7,3.28+lift*1.4,1.78],[3,5.65+posterior,5.2+lift*1.5,1.62],[.4,5.85+posterior,5.2+lift*1.5,1.22]])
  line('tract',[[2,6+posterior,5.15+lift*1.5,1.36],[6,9.4+posterior,6+lift*1.5,1.66],[9,15+posterior,7.5,1.5],[13,21,9.3,1.25]])
  const spread=site===0?max(0,s*11-3.4):0,front=site===1?max(0,9*s-6):0
  const bx=4+spread
  shapes.push(oval('nerve',[d*bx,-30.7,-.53+spread*.64],[1.84,4.58,1.3],d))
  line('nerve',[[bx,-30,-.52+spread*.64,1.32],[4.6+spread,-25,-.98+spread*.65,1.1],[5.7+spread*.8+front*.55,-19,-.7+spread*.66+front*.49,1],[8.2+front,-13,1.12+front*.69,1],[11+front,-8,3.6,.89],[15,-5,4.8,.76],[20,-4,5.8,.29]])
  line('nerve',[[14,-5.6,4.65,.65],[13,-3,4.75,.48],[14.9,-.56,5.55,.21]],12)
  line('artery',[[19,22,-12,2.59],[15,16,-9.7,2.33],[10.8,10,-6,2.24],[10.7,3.5,-5.13,2.23],[10.5,1.5,-2.2,2.12],[9.5,3,.39,2.04],[9.2,5,3.4,1.97],[11.62,5.73,6.8,1.82]])
  line('artery',[[11.62,5.73,6.8,1.65],[17,4.9,6.3,1.59],[21,4.6,5.9,1.5],[26,5.3,6.8,1.35],[31.5,4.7,9.1,1.31]])
  const rise=lift*6.8+max(0,s-1)*8*(site===2)
  line('artery',[[11.62,5.73,6.8,1.31],[8.8,4.91+lift,8.6+rise*.45,1.28],[5.3,3.62+lift,9+rise*.84,1.2],[1.45,3+lift,9.8+rise,1.2],[1.7,1.6+lift,14.4+rise,1.14],[2.42,-1.3,19+rise*.83,1.04],[2,-1,24+rise*.7,.87]])
  line('artery',[[9.35,5,3.33,.76],[9,10,1,.66],[9.2,14.2,.3,.54],[10,19,-.8,.45]],14)
 }
 const ac=lift*6.8+max(0,s-1)*8*(site===2)
 shapes.push(tube('artery',[[-1.45,3+lift,9.8+ac,.68],[0,3.12+lift,9.96+ac,.68],[1.45,3+lift,9.8+ac,.69]]))
 if(s>0){
  // A broad, fixed dural origin and a lobulated enhancing mass.
  const slope=site===1?.135:site===0?.021:0
  function skin(t,u,out=0){
   const a=-.44+2.0105*t,x=cos(u)*cos(a),y=sin(u)*cos(a),z=sin(a)
   const w=1+.057*sin(6*x+y)*sin(5*z+2*y)+.044*sin(6*y+z)*cos(4.5*x-z)+.017*cos(14*y+3*x)*sin(11*z)+.008*sin(27*x+4*z)*cos(23*y-7*z)
   const k=w+out
   return [X+x*r[0]*k,Y+y*r[1]*k,Z-.18+max(-.12,(z*k+.425)*r[2])+y*r[1]*slope,
    .97+.064*sin(x*14+y*9)*sin(z*17)+.043*sin(z*33+5*y)*cos(37*x)]
  }
  shapes.push(make('tumor',84,144,skin))
  shapes.push(oval('dura',[X,Y,Z-.15],[r[0]*.96,r[1]*.95,min(.51,s*1.8)]))
  if(site===1)shapes.push(oval('dura',[0,Y-2*s,Z-.4],[r[0]*.79,r[1]*.61,min(.73,s*2)]))
  for(let a=0;a<13;a++){
   const u=a*2.398
   const pts=Array.from({length:26},(_,i)=>{
    const t=i/25
    return [...skin(.015+t*(.3+.55*(.5+.5*sin(a*17))),u+.22*sin(t*5+u)+.07*sin(t*12+2*u),.003).slice(0,3),(.14-.115*t)*s]
   })
   shapes.push(tube('vein',pts,0,7,2))
  }
 }
 return shapes
}
