/* Parametric teaching model. Local coordinates run left, posterior and superior.
   The tuberculum sellae is the origin. All dimensions are illustrative. */
'use strict';
const {sin,cos,exp,sqrt,abs,PI,hypot,min,max,floor}=Math
const sq=x=>x*x, sat=x=>max(0,min(1,x)), mix=(a,b,t)=>a+(b-a)*t
const smooth=(a,b,k)=>min(a,b)-sq(max(0,k-abs(a-b)))*.25/k
const cut=(a,b,k)=>-smooth(-a,b,k)
let seed=22661
const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
const map=Float32Array.from({length:64**3},()=>rand()-.5)
function noise(x,y,z){
 let i=floor(x),j=floor(y),k=floor(z)
 x-=i;y-=j;z-=k;x=x*x*(3-2*x);y=y*y*(3-2*y);z=z*z*(3-2*z)
 const a=(i+64*j+4096*k)&262143
 return mix(mix(mix(map[a],map[(a+1)&262143],x),mix(map[(a+64)&262143],map[(a+65)&262143],x),y),
 mix(mix(map[(a+4096)&262143],map[(a+4097)&262143],x),mix(map[(a+4160)&262143],map[(a+4161)&262143],x),y),z)
}
const ell=(x,y,z,a,b,c)=>(sqrt(sq(x/a)+sq(y/b)+sq(z/c))-1)*min(a,b,c)
function ridge(x,y,z,a,b,c,d,e,f,r,R=r){
 const u=d-a,v=e-b,w=f-c
 x-=a;y-=b;z-=c
 const t=sat((x*u+y*v+z*w)/(u*u+v*v+w*w))
 return sqrt(sq(x-t*u)+sq(y-t*v)+sq(z-t*w))-mix(r,R,t)
}
const holes=[]
for(let row=0;row<3;row++)for(let i=0;i<10;i++)holes.push([1.95+row*1.55+rand()*.8,-37.1+i*1.81+rand(),.31+rand()*.29])
function floorBone(X,y,z){
 const x=abs(X),bump=noise(X*.19,y*.19,z*.19)
 let v=20
 // Frontal bone and paired orbital roofs, sloping into the olfactory fossae.
 if(y<6){
  const r=sqrt(sq(x*.92)+sq(y+1))
  const rim=44+.057*x
  const inner=rim-4.2+.085*z+.013*sq(max(0,7-z))
  const wall=max(inner-r,r-rim-1,-z-8,z-14-3*sin(x*.11),y+8)
  const height=-2.6+7.9*exp(-sq((x-22)/14)-sq((y+22)/20))+.0018*sq(y+11)+
   (1.42*noise(X*.12,y*.12,1)+.44*sin(y*.73+x*.28))*sat((x-6)*.3)
  const plate=max(abs(z-height+.82)-.9,r-rim,x*-1+6.1,y+8.3-.04*x)
  v=smooth(wall,plate,3.5)
  // Cribriform plate, crista galli and anterior falx attachment.
  if(x<12){
   const roof=-2.82+.018*(y+28)
   const crib=max(abs(z-roof+.63)-.71,x-7.8,-y-42,y+17)
   v=smooth(v,crib,1.38)
   v=smooth(v,ell(x,y+32.3,z-1.2,1.19,6.4,5.95),1.32)
   v=smooth(v,ridge(x,y,z,0,-40,10,0,-36,-1,.45,1.48),1.6)
   if(y<-17&&y>-39&&z>-6&&z<0&&x<7.4)
    for(const [a,b,c] of holes)if(abs(y-b)<1)v=cut(v,sqrt(sq(x-a)+sq(y-b))-c,.22)
  }
  // Orbital walls, ethmoid labyrinth and midline septum.
  if(z<1&&y<-10&&x<18){
   const stay=max(abs(x-8.35+.07*z)-.54,y+11,-y-38,-z-19,z+2.8)
   v=smooth(v,stay,1.25)
   v=smooth(v,max(x-.48,y+15.5,-y-39,-z-23,z+3.6),1.1)
   if(x<11&&z<-3){
    const maze=abs(sin(y*.59+.7*sin(z*.52)+x*.28)*cos(x*.39-z*.24)+sin(z*.68+x*.37)*.74)
    v=smooth(v,max(maze*2.4-.36,1.6-x,x-8.7,-y-36,y+14,z+4,-z-14+sin(y)),.47)
   }
  }
 }
 // Body of sphenoid with the planum, chiasmatic sulcus and sellar fossa.
 if(x<21){
  const planum=-.22+.138*y-.98*exp(-sq((y+2.4)/1.45))+.56*exp(-sq(y/1.02))
  const fossa=5.65*sqrt(max(0,1-sq((y-6.34)/6.37)-sq(x/7.82)))
  const body=max(x-10.4+.6*sin(.46*y),-y-18.9,y-15.6,-z-20+sq(y/7)*.66,
    z-(y<0?planum:.2-.05*x)-.12*bump+fossa)
  v=smooth(v,body,2.5)
  v=smooth(v,ridge(x,y,z,0,0,.35,6,-.3,.13,.81,1.1),.86)
  v=smooth(v,ell(x,y-13.25,z+.54,8.7,2.02,3.33),1.92)
  v=smooth(v,ell(x-6.82,y-12.53,z-1.76,1.85,2.26,1.88),1.16)
  // Clivus.
  v=smooth(v,max(x-9.5-.19*(y-13),12.8-y,y-34,z+.99*(y-13)+.49,-z-16.1-.52*(y-13)),2.3)
  // Asymmetric sphenoid sinus with an off-midline septum.
  if(z<-1.1){
   const sx=X-1.7-.143*y
   const sinus=max(ell(X,y+1,z+10.52,9.47,17.7,8.14), .68-abs(sx),z+7.85-sq((y-6.4)*.31)-sq(x*.21),z-planum+1.5)
   v=cut(v,sinus+.54*bump,.67)
  }
  v=cut(v,ridge(x,y,z,10.9,12,-5.2,10.5,.4,-4.9,2.46,2.6),1.4)
 }
 // Sphenoid wings, anterior clinoids, optic struts and canals.
 if(y>-22&&y<12){
  const edge=-.95-.128*x+2.7*exp(-sq((x-14)/4.4))
  const H=.14+.047*x+1.6*exp(-sq((x-13)/4.1))+.47*sin(.3*x)
  v=smooth(v,max(x-42,7.4-x,y-edge,-y-14,abs(z-H+1.11-.18*(y-edge))-1.32-.02*(43-x)),2.1)
  v=smooth(v,ridge(x,y,z,13.5,-3,1.65,12.48,4.61,2.25,2.76,1.31),1.27)
  v=smooth(v,ridge(x,y,z,8,-2,-3.36,14,-2,1.65,2.12,1.66),.84)
  v=cut(v,ridge(x,y,z,6,2.4,.94,15.4,-11,-3.16,2.49,2.01),.6)
 }
 if(y>-15&&x>8){
  const h=-16.7+.012*sq(x-24)+.019*sq(y-5)+.95*bump
  v=smooth(v,max(9.4-x,abs(z-h)-2.83,-y-10.1,y-23+.1*x,x-44+.011*sq(y-3)),2.4)
  v=smooth(v,max(abs(y+7+.11*x)-2.52,z+4,-z-17,x-42,11-x),1.74)
  v=cut(v,ridge(x,y,z,14,-12,-5,26,-3,-3,2.5,1.32),.72)
  v=cut(v,ridge(x,y,z,17,2,-11,16,-5,-21,1.57),.82)
  v=cut(v,ell(x-24,y-9,z+17,2.3,3.25,7),.77)
  v=cut(v,ell(x-28.3,y-12,z+17,1.2,1.2,6),.55)
  if(y>6){
   const petrous=max(z+7.9-.33*(x-13)+1.2*abs(y-10-.31*x)+.65*bump,11-x,7+.12*x-y,-19-z)
   v=smooth(v,max(petrous,y-25,x-44+.013*sq(y-9)),2.2)
   v=cut(v,ridge(x,y,z,10.35,10,-8,21,20,-10,2.56,2.2),.81)
  }
 }
 if(x>27&&y<25&&y>-33){
  const rim=44.2-.008*sq(y)+.35*sin(y*.31)
  v=smooth(v,max(abs(x-rim)-2.28,z-10+.35*y+1.3*sin(y*.17),-17-z,y-23),3.5)
  if(y>-17){
   v=cut(v,ridge(x,y,z,28.3,12,-12,40,2,-5,.86,1.05),.6)
   v=cut(v,ridge(x,y,z,40,2,-5,41,-8,5,1.12,.69),.52)
  }
 }
 return v
}
function bone(X,y,z){
 const f=floorBone(X,y,z)
 if(abs(f)>1.6)return min(f,5)
 const protect=.44+.56*sat((abs(X)-7)/12)
 return f+protect*(.66*noise(.32*X,.32*y,.32*z)+.32*noise(.7*X,.7*y,.7*z)+.16*noise(X*1.6,y*1.6,z*1.6))
}
// Surface nets interpolate edge crossings and share vertices across adjacent voxels.
function mesh(dx,x0,y0,z0,ex,ey,ez,field){
 const w=Math.ceil((ex-x0)/dx)+1,h=Math.ceil((ey-y0)/dx)+1,l=Math.ceil((ez-z0)/dx)+1,n=w*h
 const vol=new Float32Array(n*l),index=new Int32Array(n*l),V=[],F=[]
 for(let k=0,t=0;k<l;k++)for(let j=0;j<h;j++)for(let i=0;i<w;i++)
  vol[t++]=i&&j&&k&&i<w-1&&j<h-1&&k<l-1?field(x0+i*dx,y0+j*dx,z0+k*dx):1
 const off=[0,1,w,1+w,n,n+1,n+w,n+w+1],step=[1,w,n]
 for(let k=0;k<l-1;k++)for(let j=0;j<h-1;j++)for(let i=0;i<w-1;i++){
  const t=i+j*w+k*n,m=vol[t]<0
  if((vol[t+1]<0)===m&&(vol[t+w]<0)===m&&(vol[t+w+1]<0)===m&&(vol[t+n]<0)===m&&(vol[t+n+1]<0)===m&&(vol[t+n+w]<0)===m&&(vol[t+n+w+1]<0)===m)continue
  let x=0,y=0,z=0,count=0
  for(let a=0;a<8;a++)for(let b=1;b<=4;b*=2)if(!(a&b)){
   const p=vol[t+off[a]],q=vol[t+off[a+b]]
   if((p<0)===(q<0))continue
   const f=p/(p-q)
   x+=(a&1)+(b===1?f:0);y+=((a>>1)&1)+(b===2?f:0);z+=(a>>2)+(b===4?f:0);count++
  }
  x=x0+(i+x/count)*dx;y=y0+(j+y/count)*dx;z=z0+(k+z/count)*dx
  const id=index[t]=V.length/7
  V.push(x,y,z,0,0,0,1)
  for(let a=0;a<3;a++)if((vol[t+step[a]]<0)!==m){
   const u=step[(a+1)%3],v=step[(a+2)%3],b=index[t-u],c=index[t-u-v],d=index[t-v]
   if(m)F.push(id,b,c,id,c,d);else F.push(id,d,c,id,c,b)
  }
 }
 const vertices=new Float32Array(V),faces=new Uint32Array(F)
 for(let t=0;t<faces.length;t+=3){
  const a=7*faces[t],b=7*faces[t+1],c=7*faces[t+2]
  const x=V[b]-V[a],y=V[b+1]-V[a+1],z=V[b+2]-V[a+2],u=V[c]-V[a],v=V[c+1]-V[a+1],s=V[c+2]-V[a+2]
  for(let j=t;j<t+3;j++){
   const k=7*faces[j]
   vertices[k+3]+=y*s-z*v;vertices[k+4]+=z*u-x*s;vertices[k+5]+=x*v-y*u
  }
 }
 for(let k=0;k<vertices.length;k+=7){
  const inv=1/(hypot(vertices[k+3],vertices[k+4],vertices[k+5])||1)
  const a=vertices[k+3]*=inv,b=vertices[k+4]*=inv,c=vertices[k+5]*=inv
  const x=vertices[k],y=vertices[k+1],z=vertices[k+2]
  let occ=0
  for(let j=0;j<28;j++){
   let u=rand()*2-1,v=rand()*2-1,w=rand()*2-1
   if(a*u+b*v+c*w<0){u=-u;v=-v;w=-w}
   const r=(1.1+sq(rand())*9)/dx
   const X=Math.round((x-x0)/dx+u*r),Y=Math.round((y-y0)/dx+v*r),Z=Math.round((z-z0)/dx+w*r)
   if(X>=0&&X<step[1]&&Y>=0&&Y<h&&Z>=0&&Z<l&&vol[X+Y*step[1]+Z*n]<0)occ++
  }
  vertices[k+6]=(1-.022*occ)*(1+.13*noise(x*.6,y*.6,z*.6)+.09*noise(x*1.7,y*1.7,z*1.7))
 }
 return {v:vertices,t:faces}
}
function build(dx){
 const skull=mesh(dx,-49,-50,-29,49,36,16,bone)
 return skull
}
// Thin parasagittal section avoids the sphenoid sinus septum.
function cutSurface(){
 const v=[],t=[],x=-2.1,dx=.14
 for(let j=0;j<330;j++)for(let i=0;i<622;i++){
  const y=-50+dx*i,z=-29+dx*j,f=bone(x,y,z)
  if(f>.08)continue
  const k=v.length/7,l=f>-.44?1.25:.7+noise(2*x,2*y,2*z)*.81+noise(x,y,z)*.34
  for(const [a,b] of [[0,0],[1,0],[1,1],[0,1]])v.push(x,y+(a-.5)*dx,z+(b-.5)*dx,1,0,0,l)
  t.push(k,k+1,k+2,k,k+2,k+3)
 }
 return {v:new Float32Array(v),t:new Uint32Array(t)}
}
if(typeof self!=='undefined')self.onmessage=e=>{
 const cap=cutSurface()
 self.postMessage({cap},[cap.v.buffer,cap.t.buffer])
 for(const dx of e.data){
  const part=build(dx)
  self.postMessage({part,dx},[part.v.buffer,part.t.buffer])
 }
}
if(typeof module!=='undefined')module.exports={build,cutSurface}
