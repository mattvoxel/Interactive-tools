// Orthographic triangle meshes. Positive X = patient left, Y = superior, Z = anterior.
const Spine3D=(()=>{
'use strict';

const {sin,cos,PI,sqrt,min,max,round,abs,hypot}=Math,T=2*PI;
const clamp=(x,a,b)=>max(a,min(x,b));
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const diff=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const unit=a=>{const h=hypot(...a)||1;return a.map(t=>t/h)};
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const colors={
 bone:[213,191,159,19],rim:[244,221,188,23],marrow:[177,141,111,14],
 arch:[210,184,151,19],facet:[237,211,175,19],joint:[110,132,146,24],
 annulus:[87,133,178,35],strand:[129,173,209,36],neural:[245,188,85,42],
 thread:[242,201,122,35],cord:[230,196,139,23],focus:[255,17,36,99],
 lesion:[249,120,67,58],neck:[209,81,46,34]
};
const ids=Object.keys(colors);
function geometry(){
 const groups=ids.map(()=>({v:[],t:[]}));
 function loft(mat,rings){
  const points=rings.flat(),cols=rings[0].length;
  const m=groups[ids.indexOf(mat)],base=m.v.length/6,n=new Float32Array(points.length*3);
  function tri(a,b,c){
   const pa=points[a],pb=points[b],pc=points[c],q=cross(diff(pb,pa),diff(pc,pa));
   if(dot(q,q)<1e-16)return;
   for(const k of [a,b,c]){n[k*3]+=q[0];n[k*3+1]+=q[1];n[k*3+2]+=q[2]}
   m.t.push(base+a,base+b,base+c);
  }
  for(let y=0;y<rings.length-1;y++)for(let x=0;x<cols;x++){
   const i=y*cols+x,j=y*cols+(x+1)%cols;tri(i,j,i+cols);tri(i+cols,j,j+cols)
  }
  points.forEach((v,i)=>m.v.push(...v,...unit([n[3*i],n[3*i+1],n[3*i+2]])));
 }
 const ring=(k,fn)=>Array.from({length:k},(_,i)=>fn(T*i/k));
 function oval(mat,[x,y,z],[a,b,c]){
  loft(mat,Array.from({length:15},(_,i)=>{
   const t=PI*(i/14-.5);
   return ring(24,u=>[x+a*cos(t)*cos(u),y+b*sin(t),z+c*cos(t)*sin(u)])
  }));
 }
 function tube(mat,list,k=12){
  const pts=[],N=list.length-1;
  for(let j=0;j<N;j++){
   const a=list[max(j-1,0)],b=list[j],c=list[j+1],d=list[min(j+2,N)];
   for(let i=0;i<4;i++){
    const t=i/4;
    pts.push(b.map((x,f)=>x+.5*t*((c[f]-a[f])+t*(2*a[f]-5*x+4*c[f]-d[f]+t*(3*(x-c[f])+d[f]-a[f])))))
   }
  }
  pts.push(list[N]);let ax;
  const rings=pts.map((p,j)=>{
   const dir=unit(diff(pts[min(j+1,pts.length-1)],pts[max(0,j-1)]));
   if(!ax)ax=abs(dir[2])>.91?[1,0,0]:[0,0,1];
   const ay=unit(cross(dir,ax));ax=unit(cross(ay,dir));
   return ring(k,t=>[0,1,2].map(f=>p[f]+max(.001,p[3])*(ax[f]*cos(t)+ay[f]*sin(t))));
  });
  const cap=p=>ring(k,()=>p.slice(0,3));
  loft(mat,[cap(pts[0]),...rings,cap(pts.at(-1))]);
 }
 const marks=[];
 function mark(str,xyz,col,kind){marks.push({str,xyz,col,kind})}
 function finish(){
  const parts=groups.flatMap(({v,t},i)=>v.length?[{v:new Float32Array(v),t:new Uint32Array(t),id:i,name:ids[i],color:colors[ids[i]],screen:new Float32Array(v.length)}]:[]);
  return {parts,marks}
 }
 return {loft,oval,tube,ring,mark,finish}
}
function surface(a,f=1){
 const u=sin(a),v=cos(a);
 return [22*u*f,4-(13*v+15*u*u*max(0,v)**2)*f];
}
function build(p){
 const g=geometry(),{loft,tube,oval,ring,mark}=g;
 const {c,z,ex,down,level,s,norm,high,centralSide,morph,migration}=p;
 const [upper,lower]=level.split('–'),sacral=lower==='S1',side=z?s:centralSide||1;
 const moved=p.moved,active=!norm&&!moved;
 const glow='#ff6978',gold='#ffda8c',bone='#ebdac1',blue='#b2d6ff',red='#ffb384';
 vertebrae3D(g,p);
 const discRing=(y,f)=>ring(80,a=>{const [x,b]=surface(a,f);return [x,y,b]});
 loft('annulus',[[4,.001],[4,.96],[3.7,1],[2.8,1.014],[1,1.026],[-1,1.026],[-2.8,1.014],[-3.7,1],[-4,.96],[-4,.001]].map(([h,r])=>discRing(h,r)));
 for(let k=-3;k<=3;k++){
  const y=k*.87,f=1.033-.002*y*y;
  loft('strand',[discRing(y-.11,f-.007),discRing(y,f),discRing(y+.11,f-.007)]);
 }
 const angle=z===0?Math.asin(centralSide*4/22):s*Math.asin((c?[0,9.6,16]:[0,10.1,15.9,20.6])[z]/22);
 const [ox,oz]=surface(angle,1.016),isEx=morph==='extrusion',dy=migration==='cranial'?7.8:migration==='caudal'?-7.8:0;
 const lateral=z===3?.86:z===2?.46:0,vx=side*lateral,vz=-sqrt(1-lateral*lateral);
 const depth=z===0?5.6:z===1?4.7:z===2?4.5:4.9;
 let peak=[ox+vx*depth,dy,vz*depth+oz];
 if(!norm){
  if(moved){
   peak=[ox,dy,-13.6];
   tube('neck',[[ox,0,oz+1.8,1.8],[ox,0,-10.6,1.75],[ox,dy*.28,-12,1.6],[ox,dy*.83,-12,1.65]],18);
   oval('lesion',[ox,dy,-12.6],[3.45,3.5,2.55]);
  }else{
   const y0=z===2?2.9:z===3?-1:0;
   const w=z===0?6:z===1?4.5:4.25;
   const profile=isEx?[[-.34,.4],[-.1,.36],[.15,.36],[.27,.53],[.4,.74],[.56,.84],[.72,.79],[.85,.66],[.96,.4],[1,.01]]:[[-.44,1.11],[0,1],[.23,.91],[.49,.79],[.7,.66],[.88,.46],[.98,.23],[1,.01]];
   loft('lesion',profile.map(([r,k])=>ring(36,a=>{
    const h=(isEx?4.35:3.45)*k*sin(a),t=w*k*cos(a);
    return [ox+vx*depth*r-vz*t,h+y0*r,oz+vz*depth*r+vx*t];
   })));
   peak[1]=y0;
  }
 }
 neural3D(g,p,ox,dy);
 if(!p.blind&&p.labels){
  mark(upper,[side*17,16,5],bone,'body');
  mark(lower,[side*16,-16,6],bone,'body');
  mark(level+' disc',[side*21,0,3],blue,'disc');
  mark(ex+(c?' root':' exiting'),[side*25,c?-.4:-1.7,c?-9.4:-6.5],active&&z&&(c||z>=2)?glow:gold,'root');
  if(!c)mark(down+' descending',[side*10,-11,-14.6],active&&z===1?glow:gold,'root');
  mark(c?'Cord':high?'Conus':'Cauda equina',[0,19,-18],gold,'canal');
 }
 if(!norm&&p.labels)mark(moved?'Migration':c?'Herniation':isEx?'Extrusion':'Protrusion',moved?peak:[ox+vx*depth*.54,peak[1]*.6,oz+vz*depth*.54],red,'lesion');
 return {...g.finish(),peak,side};
}


function neural3D(g,p,ox,dy){
 const {loft,tube,ring}=g,{c,high,z,s,norm,moved}=p,sacral=p.level==='L5–S1',active=!norm&&!moved;
 if(c||high){
  const rings=[];
  for(let n=0;n<=36;n++){
   const f=n/36,y=29-f*(c?58:34),taper=c?1:max(.008,1-f**3);
   rings.push(ring(40,a=>{
    const x=cos(a)*(c?7.1:4.9)*taper;
    const indent=active&&!z?2.35*Math.exp(-((y*y/29)+(x-ox)**2/32)):0;
    return [x,y,(c?-16.65:-17.7)+(c?4.65:3.9)*taper*sin(a)-indent]
   }));
  }
  loft('cord',[ring(40,()=>[0,29,-17]),...rings,ring(40,()=>[0,c?-29:-5,-17])]);
 }else{
  for(let i=0;i<13;i++){
   const a=T*i/13,rx=5.7*cos(a),rz=-17.3+4.25*sin(a);
   tube('thread',[29,18,9,1,-8,-19,-29].map((y,j)=>{
    const d=!norm&&!z?3.6*Math.exp(-((y-dy)**2/62+(rx-ox)**2/34)):0;
    return [rx*(1+.073*sin(j*2+i))+.65*sin(i+j),y,rz+.54*cos(i+j)-d,.66+.12*sin(i)]
   }),8)
  }
 }
 if(high)for(let i=-4;i<=4;i++)tube('thread',[[i*1.26,10,-17+sin(i)*3,.48],[i*1.2,-6,-18+sin(i)*3,.56],[i*1.05,-30,-18+sin(i)*3,.5]],8);
 for(const k of [-1,1]){
  const hit=active&&s===k&&z>0,exit=hit&&(c||z>=2),sub=hit&&z===1&&!c;
  const push=hit&&z===2?1.95:0;
  const points=c?[[4.5,2,-16.7,1.16],[7,1.2,-15.8,1.42],[10,.3,hit&&z===1?-15.9:-13.84,1.53],[14,1+push,-12.65,1.68],[18,1.75+push,-11.45,1.96],[23,.2,-10,1.62],[29,-1,-8,1.33]]:
  [[5.7,29,-17.6,1.21],[6.6,20,-16.4,1.38],[9.3,12,-14.6,1.52],[12.6,7.7,-13.4,1.64],[16.5,4.25+push*.56,-12.2-push*.43,2.05],[20.6,1.65,-10.4,1.88],[24,-1,hit&&z===3?-7.65:-7.03,1.71],[29,-4,-4.1,1.5],[33,-5.8,-2.5,1.34]];
  const mirror=arr=>arr.map(([x,...args])=>[k*x,...args]);
  tube(exit&&!p.blind?'focus':'neural',mirror(points),18);
  if(c){
   for(let i=0;i<4;i++)tube('thread',mirror([[4,5-i*2,-15.4,.39],[7,2.4-i*.97,-15.3,.48],[10,1-i*.4,hit&&z===1?-15.9:-13.84,.55]]),8);
   tube('thread',mirror([[4,-26,-16,.8],[9,-27,-14,1.1],[16,-28,-12,1.3],[24,-29,-10,1.1]]));
  }else{
   const path=[[3.6,29,-18.6,1.06],[5.1,19,-18,1.1],[7,10,-16.6,1.36],[9.9,1,sub?-15.88:-13.45,sub?1.16:1.44],[10.05,-6,-14.1,1.5],[10.1,-13,-14.6,1.59]];
   if(sacral)path.push([11,-19,-14,1.6],[14,-25,-11,1.74],[19,-28,-3,1.43]);
   else path.push([12.8,-21,-13.72,1.63],[16.5,-25,-11.8,1.96],[22,-29,-9.3,1.47],[29,-32,-5,1.37]);
   tube(sub&&!p.blind?'focus':'neural',mirror(path),18);
  }
 }
}


function camera(cam,w,h){
 const {yaw:a,pitch:b,zoom,bones}=cam;
 const right=[-cos(a),0,-sin(a)],up=[-sin(a)*sin(b),cos(b),cos(a)*sin(b)],eye=[sin(a)*cos(b),sin(b),-cos(a)*cos(b)];
 const sc=min(w/(bones===2?108:90),h/(bones===2?94:80))*zoom;
 const center=cam.center||[0,0,bones===2?-13:-3];
 const cx=w*.5-dot(center,right)*sc,cy=h*.49+dot(center,up)*sc;
 const project=v=>[cx+sc*dot(v,right),cy-sc*dot(v,up),dot(v,eye)];
 return {right,up,eye,sc,cx,cy,project};
}
// Vertex transformation, depth testing and per-pixel smooth shading.
function raster(scene,cam,w,h,data,fast,bonePass){
 const {right:R,up:U,eye:E,sc,cx,cy}=camera(cam,w,h);
 const depth=new Float32Array(w*h).fill(-1000),surfaceId=new Uint8Array(w*h);
 for(const {v,t,id,screen:a,color} of scene.parts){
  if((id<6)!==bonePass)continue;
  if(id<3&&!cam.bones||id>=3&&id<6&&cam.bones!==2)continue;
  if(cam.nerves===false&&id>=8&&id<=11)continue;
  for(let i=0;i<v.length;i+=6){
   const x=v[i],y=v[i+1],z=v[i+2],nx=v[i+3],ny=v[i+4],nz=v[i+5];
   a[i]=cx+sc*(R[0]*x+R[2]*z);a[i+1]=cy-sc*(U[0]*x+U[1]*y+U[2]*z);
   a[i+2]=E[0]*x+E[1]*y+E[2]*z;
   a[i+3]=R[0]*nx+R[2]*nz;a[i+4]=U[0]*nx+U[1]*ny+U[2]*nz;a[i+5]=E[0]*nx+E[1]*ny+E[2]*nz;
  }
  const [cr,cg,cb,gloss]=color;
  for(let j=0;j<t.length;j+=3){
   const ia=t[j]*6,ib=t[j+1]*6,ic=t[j+2]*6;
   const ax=a[ia],ay=a[ia+1],bx=a[ib],by=a[ib+1],dx=a[ic],dy=a[ic+1];
   const left=max(0,Math.ceil(min(ax,bx,dx))),right=min(w-1,Math.floor(max(ax,bx,dx))),top=max(0,Math.ceil(min(ay,by,dy))),bottom=min(h-1,Math.floor(max(ay,by,dy)));
   if(right<left||bottom<top)continue;
   const det=(bx-ax)*(dy-ay)-(dx-ax)*(by-ay);
   if(abs(det)<.00001)continue;
   const du=(dy-ay)/det,dv=(ay-by)/det,eu=(ax-dx)/det,ev=(bx-ax)/det;
   for(let y=top;y<=bottom;y++){
    let u=du*(left-ax)+eu*(y-ay),b=dv*(left-ax)+ev*(y-ay),k=y*w+left;
    for(let x=left;x<=right;x++,k++,u+=du,b+=dv){
     const l=1-u-b;
     if(l<-.00001||u<-.00001||b<-.00001)continue;
     const z=l*a[ia+2]+u*a[ib+2]+b*a[ic+2];
     if(z<=depth[k])continue;
     depth[k]=z;surfaceId[k]=id+1;
     let nx=l*a[ia+3]+u*a[ib+3]+b*a[ic+3],ny=l*a[ia+4]+u*a[ib+4]+b*a[ic+4],nz=l*a[ia+5]+u*a[ib+5]+b*a[ic+5];
     const inv=(nz<0?-1:1)/sqrt(nx*nx+ny*ny+nz*nz+.00001);
     nx*=inv;ny*=inv;nz*=inv;
     const key=max(0,-nx*.41+ny*.59+nz*.695),fill=max(0,.83*nx+.45*ny+.12*nz);
     let spec=max(0,-.226*nx+.318*ny+.92*nz);
     spec*=spec;spec*=spec;spec*=spec;spec*=spec;spec*=spec;
     const rim=(1-nz)*(1-nz),shine=spec*gloss+rim*23;
     const grain=id<6&&!fast?((((x*15731+y*789221)^(x*y*137631))&255)/255-.5)*.068:0;
     const lit=.44+.649*key+.22*fill+.065*ny+grain;
     const i=k*4;
     data[i]=lit*cr+shine;data[i+1]=lit*cg+shine+fill*5;data[i+2]=lit*cb+shine+fill*19+(1-key)*10;data[i+3]=255;
    }
   }
  }
 }
 if(fast)return {surfaceId,depth};
 // Screen-space ambient occlusion. Small creases darken where surfaces meet.
 const offsets=[];
 for(let i=0;i<24;i++){
  const a=i*2.4,r=.22+4*(i/24)**1.6;
  offsets.push([round(r*cos(a)*sc),round(r*sin(a)*sc)*w,r]);
 }
 for(let k=0;k<depth.length;k++){
  const z=depth[k];if(z===-1000)continue;
  let occ=0;
  for(let i=0;i<24;i++){
   const a=offsets[i],d=depth[k+a[0]+a[1]]-z;
   if(d>a[2]*.66&&d<13)occ+=min(1,(d/a[2]-.66)*1.8)*(1-d*.074)
  }
  const light=1-min(.56,occ*.053),j=k*4;
  data[j]*=light;data[j+1]*=light;data[j+2]*=light;
 }
 return {surfaceId,depth};
}



// Blur a mask of only the visible portion of the selected nerve.
// The halo is composited below the bone layer so the slider attenuates both.
const rootId=ids.indexOf('focus')+1;
function rootGlow(data,surfaceId,w,h,sc){
 let left=w,right=-1,top=h,bottom=-1;
 for(let i=0;i<surfaceId.length;i++){
  if(surfaceId[i]!==rootId)continue;
  const x=i%w,y=(i/w)|0;
  left=min(left,x);right=max(right,x);top=min(top,y);bottom=max(bottom,y);
 }
 if(right<left)return;
 const radius=clamp(round(sc*1.38),3,36),pad=radius*2+2;
 left=max(0,left-pad);top=max(0,top-pad);
 const width=min(w,right+pad+1)-left,height=min(h,bottom+pad+1)-top;
 const mask=new Float32Array(width*height),tmp=new Float32Array(mask.length);
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  if(surfaceId[(y+top)*w+x+left]===rootId)mask[y*width+x]=1;
 }
 // Separable running sums avoid per-pixel radius-sized loops.
 function blur(src,dst,n,lines,dx,dy){
  const f=1/(radius*2+1);
  for(let l=0;l<lines;l++){
   const start=l*dy;
   let sum=0;
   for(let i=0;i<min(n,radius);i++)sum+=src[start+i*dx];
   for(let i=0;i<n;i++){
    if(i+radius<n)sum+=src[start+(i+radius)*dx];
    if(i>radius)sum-=src[start+(i-radius-1)*dx];
    dst[start+i*dx]=sum*f;
   }
  }
 }
 for(let i=0;i<2;i++){
  blur(mask,tmp,width,height,1,width);
  blur(tmp,mask,height,width,width,1);
 }
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const a=mask[y*width+x],k=(y+top)*w+x+left,j=k*4;
  if(a<.002)continue;
  if(surfaceId[k]===rootId){
   data[j]=max(236,data[j]+40);data[j+1]+=10*a;data[j+2]+=14*a;
  }else if(!surfaceId[k]){
   data[j]=255;data[j+1]=14;data[j+2]=38;data[j+3]=min(195,350*a);
  }else{
   const f=min(.78,a*1.2);
   data[j]+=(255-data[j])*f+60*f;
   data[j+1]*=1-f*.87;data[j+2]*=1-f*.59;
  }
 }
}
// Resolve each layer once. Alpha blending every triangle would darken
// overlapping posterior elements and obscure the roots as the model rotates.
function paint(scene,cam,w,h,data,fast){
 const t=clamp((cam.transparency??0)/100,0,1);
 const key=[w,h,cam.yaw,cam.pitch,cam.zoom,cam.bones,cam.nerves,cam.center,fast].join('|');
 let layers=scene.layers;
 if(!layers||key!==layers.key){
  const softPixels=new Uint8ClampedArray(w*h*4);
  const soft=raster(scene,cam,w,h,softPixels,fast,false);
  if(cam.nerves!==false&&scene.parts.some(m=>m.name==='focus')){
   rootGlow(softPixels,soft.surfaceId,w,h,camera(cam,w,h).sc);
  }
  const bonePixels=cam.bones?new Uint8ClampedArray(w*h*4):null;
  const hard=bonePixels?raster(scene,cam,w,h,bonePixels,fast,true):null;
  scene.layers=layers={key,soft,hard,softPixels,bonePixels};
 }
 const {soft,hard,softPixels,bonePixels}=layers;
 data.set(softPixels);
 if(!hard||t===1)return soft;
 const depth=soft.depth.slice(),surfaceId=soft.surfaceId.slice();
 for(let k=0;k<depth.length;k++){
  if(hard.depth[k]<=depth[k])continue;
  const j=k*4,bg=t*data[j+3]/255,alpha=1-t+bg;
  const weight=bg/alpha;
  for(let channel=j;channel<j+3;channel++){
   data[channel]=bonePixels[channel]+weight*(data[channel]-bonePixels[channel]);
  }
  data[j+3]=alpha*255;
  if(!surfaceId[k]||t<.18){
   surfaceId[k]=hard.surfaceId[k];depth[k]=hard.depth[k];
  }
 }
 return {surfaceId,depth};
}


// UI controls and labels
const defaults=()=>({yaw:.68,pitch:.17,zoom:1,bones:2,transparency:65,nerves:true,preset:'oblique'});
let cam=defaults(),scene,p,canvas,overlay,frame,timer,ctx;
const $=id=>document.getElementById(id);
function preset(name){
 const side=scene.side;
 const [yaw,pitch]=({oblique:[(!p.z?1.29:p.z===3?1.1:.68)*side,p.z?.17:-.45],back:[0,0],side:[side*PI/2,0],top:[PI,-PI/2]})[name];
 Object.assign(cam,{yaw,pitch,zoom:1,preset:name});
}
function sync(){
 document.querySelectorAll('[data-camera]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.camera===cam.preset));
 const amount=cam.transparency;
 $('bones').value=amount===100?'0':String(cam.bones);
 $('transparency').value=amount;
 $('transparency').setAttribute('aria-valuetext',amount+'% transparent');
 $('transparency').style.setProperty('--fill',amount+'%');
 $('boneValue').textContent=amount+'%';
 $('nerves').setAttribute('aria-pressed',cam.nerves);
 $('zoomPlus').disabled=cam.zoom>=3.5;$('zoomMinus').disabled=cam.zoom<=.62;
}
function render(fast=false){
 if(!scene||!canvas.clientWidth)return;
 const W=canvas.clientWidth,H=canvas.clientHeight;
 const focus=clamp(1-1/cam.zoom,0,1),base=cam.bones===2?-13:-3;
 cam.center=[scene.peak[0]*focus,scene.peak[1]*focus,base+(scene.peak[2]-base)*focus];
 const scale=min(fast?1:2,max(1.6,devicePixelRatio),sqrt((fast?230000:1480000)/(W*H)));
 const w=round(W*scale),h=round(H*scale);
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 const img=ctx.createImageData(w,h);
 const {surfaceId,depth}=paint(scene,cam,w,h,img.data,fast);
 ctx.putImageData(img,0,0);
 const {sc,project,right,up,eye}=camera(cam,W,H);
 const small=W<590,fs=small?11:W<770?13:15;
 let out='';
 const sideLabels=[[],[]];
 for(const mark of scene.marks){
  if((!cam.bones&&mark.kind==='body')||(!cam.nerves&&['root','canal'].includes(mark.kind)))continue;
  if(small&&['body','disc'].includes(mark.kind))continue;
  const [mx,my,mz]=project(mark.xyz);
  const group={body:[1,2,3],disc:[7,8],root:[9,12],canal:[10,11],lesion:[13,14]}[mark.kind];
  const radius=({body:10,disc:6,root:4.5,lesion:7,canal:7})[mark.kind];
  const r=round(sc*scale*radius),xx=round(mx*scale),yy=round(my*scale);
  let x,y,score=Infinity;
  const step=max(1,round(scale*1.2));
  for(let j=max(2,yy-r);j<min(h-2,yy+r);j+=step){
   for(let i=max(2,xx-r);i<min(w-2,xx+r);i+=step){
    const idx=i+j*w,mat=surfaceId[idx];
    if(!group.includes(mat)||abs(depth[idx]-mz)>radius*1.6)continue;
    let cost=(i-xx)**2+(j-yy)**2;
    if(mat!==surfaceId[idx+step]||mat!==surfaceId[idx-step]||mat!==surfaceId[idx+w*step]||mat!==surfaceId[idx-w*step])cost+=r*r*.22;
    if(cost<score){score=cost;x=i/scale;y=j/scale}
   }
  }
  if(x===undefined)continue;
  let k=x<W*.5?0:1;
  if(cam.preset==='oblique'&&(mark.kind==='lesion'||mark.str.endsWith('descending')))k=scene.side>0?1:0;
  sideLabels[k].push({...mark,x,y});
 }
 for(let k=0;k<2;k++){
  const items=sideLabels[k].sort((a,b)=>a.y-b.y);
  const gap=min(fs*2.45,(H-58)/max(1,items.length-1));
  let pos=small?48:70;
  for(const m of items){m.ly=max(m.y,pos);pos=m.ly+gap}
  pos=H-19;
  for(let i=items.length-1;i>=0;i--){
   const m=items[i],ly=min(m.ly,pos),anchor=k?'end':'start',tx=k?W-12:12;
   const len=m.str.length*fs*.54+6;
   const end=tx+(k?-len:len),bend=(m.x*2+end)/3;
   pos=ly-gap;
   out+=`<g fill="${m.col}"><path d="M${m.x} ${m.y}L${bend} ${ly}H${end}" stroke="${m.col}" fill="none" stroke-width="1.2" opacity=".86"/><circle cx="${m.x}" cy="${m.y}" r="3" stroke="#171726"/><text x="${tx}" y="${ly}" text-anchor="${anchor}" font-size="${fs}" dominant-baseline="central" stroke="#0c0d15" stroke-linejoin="round" stroke-width="4" paint-order="stroke">${m.str}</text></g>`;
  }
 }
 // Patient orientation widget with a depth-sorted triad.
 const len=small?15:22,pad=len+15;
 const axes=['LR','SI','AP'].flatMap((pair,i)=>[1,-1].map(d=>({n:pair[d===1?0:1],x:right[i]*d,y:-up[i]*d,z:eye[i]*d,col:['#deb6ff','#a8eacc','#9dc6ff'][i]}))).sort((a,b)=>a.z-b.z);
 out+=`<g transform="translate(${pad} ${pad+2})">`;
 for(const a of axes){
  if(abs(a.z)>.97||a.z<-.25)continue;
  out+=`<g opacity="${a.z<-.2?.62:1}"><path d="M0 0L${a.x*len} ${a.y*len}" stroke="${a.col}" stroke-width="1.4"/><text x="${a.x*(len+7)}" y="${a.y*(len+7)}" fill="${a.col}" text-anchor="middle" dominant-baseline="central" font-size="${small?10:11}" font-weight="bold">${a.n}</text></g>`;
 }
 out+='</g>';
 overlay.setAttribute('viewBox',`0 0 ${W} ${H}`);overlay.innerHTML=out;
}
function redraw(moving=false){
 cancelAnimationFrame(frame);clearTimeout(timer);
 frame=requestAnimationFrame(()=>render(moving));
 if(moving)timer=setTimeout(()=>render(),160);
}
function rotate(dx,dy){
 cam.yaw=(cam.yaw+dx)%T;cam.pitch=clamp(cam.pitch+dy,-PI/2,PI/2);cam.preset='';
 sync();redraw(true);
}
function zoom(factor){
 cam.zoom=clamp(cam.zoom*factor,.62,3.5);sync();redraw(true)
}
function init(){
 canvas=$('volume');ctx=canvas.getContext('2d');overlay=$('annotations');
 new ResizeObserver(()=>redraw()).observe(canvas);
 const fingers=new Map();
 const span=()=>{const [a,b]=[...fingers.values()];return max(1,hypot(a[0]-b[0],a[1]-b[1]))};
 canvas.onpointerdown=e=>{
  if(e.button!==0)return;
  canvas.setPointerCapture(e.pointerId);fingers.set(e.pointerId,[e.clientX,e.clientY]);
 };
 canvas.onpointermove=e=>{
  const pos=fingers.get(e.pointerId);if(!pos)return;
  const old=fingers.size===2?span():0;
  fingers.set(e.pointerId,[e.clientX,e.clientY]);
  if(old)zoom(span()/old);
  else if(fingers.size===1)rotate((e.clientX-pos[0])*.011,(e.clientY-pos[1])*.009);
 };
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(fingers.delete(e.pointerId))redraw()};
 canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-clamp(e.deltaY,-100,100)*.002))},{passive:false});
 canvas.onkeydown=e=>{
  const k=e.key,steps={ArrowLeft:[-.15,0],ArrowRight:[.15,0],ArrowUp:[0,-.15],ArrowDown:[0,.15]};
  if(steps[k])rotate(...steps[k]);
  else if(k==='+'||k==='=')zoom(1.2);else if(k==='-')zoom(1/1.2);else if(k==='Home')fit();else return;
  e.preventDefault();
 };
 function fit(){preset('oblique');sync();redraw()}
 canvas.ondblclick=fit;
 $('zoomPlus').onclick=()=>zoom(1.25);$('zoomMinus').onclick=()=>zoom(.8);
 $('bones').onchange=e=>{
  const mode=Number(e.target.value);
  if(mode===0)cam.transparency=100;
  else{
   cam.bones=mode;
   if(cam.transparency===100)cam.transparency=65;
  }
  sync();redraw();
 };
 $('transparency').oninput=e=>{
  cam.transparency=Number(e.target.value);
  sync();redraw();
 };
 $('nerves').onclick=()=>{cam.nerves=!cam.nerves;sync();redraw()};
 document.querySelectorAll('[data-camera]').forEach(b=>b.onclick=()=>{preset(b.dataset.camera);sync();redraw()});
}
function show(next){
 if(!canvas)init();
 const orient=!p||next.z!==p.z||next.s!==p.s||next.centralSide!==p.centralSide||next.c!==p.c;
 p=next;scene=build(p);
 if(orient&&['side','oblique'].includes(cam.preset))preset(cam.preset);
 if(p.blind)cam.nerves=true;
 sync();redraw();
}
return {show,reset(){cam=defaults();p=null}};

})();
