// Orthographic patient-space camera, shared by labels and both renderers.
function camera(cam,w,h){
 const a=cam.yaw*PI/180,b=cam.pitch*PI/180
 const R=[-cos(a),sin(a),0],U=[-sin(a)*sin(b),-cos(a)*sin(b),cos(b)],E=[sin(a)*cos(b),cos(a)*cos(b),sin(b)]
 const s=min(w/(cam.cut?100:108),h/(cam.cut?68:85))*cam.zoom
 const center=cam.center,cx=w*(.5+cam.pan[0])-dot(R,center)*s,cy=h*(.5+cam.pan[1])+dot(U,center)*s
 const project=p=>[cx+dot(R,p)*s,cy-dot(U,p)*s,dot(E,p)]
 return {R,U,E,s,cx,cy,project,w,h,cut:cam.cut}
}
function raster(parts,view,data,fast=false){
 const {R,U,E,s,cx,cy,w,h,cut}=view
 const depth=new Float32Array(w*h).fill(-200),ids=new Uint8Array(w*h)
 const tag={bone:1,section:1,nerve:2,tract:2,pituitary:3,artery:4,tumor:5,vein:5,dura:5}
 for(const part of parts){
  const {v,t,type}=part,clip=cut&&type==='bone',bone=type==='bone'||type==='section'
  const [red,green,blue,gloss]=material[type],id=tag[type]
  const p=part.screen??=new Float32Array(v.length)
  for(let i=0;i<v.length;i+=7){
   const x=v[i],y=v[i+1],z=v[i+2],a=v[i+3],b=v[i+4],c=v[i+5]
   p[i]=cx+s*(R[0]*x+R[1]*y);p[i+1]=cy-s*(U[0]*x+U[1]*y+U[2]*z)
   p[i+2]=E[0]*x+E[1]*y+E[2]*z
   p[i+3]=R[0]*a+R[1]*b;p[i+4]=U[0]*a+U[1]*b+U[2]*c;p[i+5]=E[0]*a+E[1]*b+E[2]*c
  }
  for(let m=0;m<t.length;m+=3){
   const a=t[m]*7,b=t[m+1]*7,c=t[m+2]*7
   if(clip&&(v[a]>-2.1&&v[b]>-2.1&&v[c]>-2.1||v[a]<-6.8&&v[b]<-6.8&&v[c]<-6.8))continue
   const ax=p[a],ay=p[a+1],bx=p[b],by=p[b+1],dx=p[c],dy=p[c+1]
   const L=max(0,Math.ceil(min(ax,bx,dx))),H=min(w-1,Math.floor(max(ax,bx,dx))),T=max(0,Math.ceil(min(ay,by,dy))),B=min(h-1,Math.floor(max(ay,by,dy)))
   if(L>H||T>B)continue
   const det=(bx-ax)*(dy-ay)-(dx-ax)*(by-ay)
   if(abs(det)<.000001)continue
   const du=(dy-ay)/det,dv=(ay-by)/det,eu=(ax-dx)/det,ev=(bx-ax)/det
   for(let y=T;y<=B;y++){
    let u=du*(L-ax)+eu*(y-ay),j=dv*(L-ax)+ev*(y-ay),k=y*w+L
    for(let x=L;x<=H;x++,u+=du,j+=dv,k++){
     const l=1-u-j
     if(l<-.0001||u<-.0001||j<-.0001)continue
     const z=p[a+2]*l+p[b+2]*u+p[c+2]*j
     if(z<=depth[k]||clip&&(v[a]*l+v[b]*u+v[c]*j>-2.1||v[a]*l+v[b]*u+v[c]*j< -6.8))continue
     depth[k]=z;ids[k]=id
     let nx=p[a+3]*l+p[b+3]*u+p[c+3]*j,ny=p[a+4]*l+p[b+4]*u+p[c+4]*j,nz=p[a+5]*l+p[b+5]*u+p[c+5]*j
     const inv=(nz<0?-1:1)/sqrt(nx*nx+ny*ny+nz*nz+.00001)
     nx*=inv;ny*=inv;nz*=inv
     const seed=((x*17777+y*339871)^(x*y*259111))&255,grain=(seed/255-.5)*(bone?.096:.048)
     const occ=v[a+6]*l+v[b+6]*u+v[c+6]*j
     const key=max(0,-.43*nx+.61*ny+.668*nz),fill=max(0,.87*nx+.44*ny+.19*nz)
     const rim=(1-nz)*(1-nz)
     let spec=max(0,-.235*nx+.334*ny+.912*nz)
     spec*=spec;spec*=spec;spec*=spec;spec*=spec
     const shine=(spec*spec*gloss+rim*32)*occ
     const lit=(clip?.58:1)*(.39+.727*key+.21*fill+.085*ny+grain)*occ
     const i=k*4
     data[i]=lit*red+shine;data[i+1]=lit*green+shine+fill*3
     data[i+2]=lit*blue+shine+fill*17+(1-key)*8;data[i+3]=255
    }
   }
  }
 }
 if(!fast){
  // Depth-aware contact shade, two sampling radii for crevices and soft shadows.
  const taps=[]
  for(let n=0;n<40;n++){
   const r=(.15+6.8*((n+1)/40)**2)*s,b=n*2.39996
   taps.push([Math.round(cos(b)*r),Math.round(sin(b)*r),r/s])
  }
  for(let i=0;i<depth.length;i++){
   const z=depth[i]
   if(z===-200)continue
   const x=i%w,y=i/w|0
   let occ=0
   for(let j=0;j<taps.length;j++){
    const t=taps[j],dx=t[0],dy=t[1],r=t[2]
    if(x+dx<0||x+dx>=w||y+dy<0||y+dy>=h)continue
    const d=depth[i+dy*w+dx]-z
    if(d>.16+r*.32&&d<14)occ+=min(1,d/r)*(1-d/14)*(dx<0&&dy<0?1.55:.77)
   }
   const f=max(.34,1-occ*.035),k=i*4
   data[k]*=f;data[k+1]*=f;data[k+2]*=f
  }
 }
 return {depth,ids,w,h}
}
// GPU preview during camera motion. A refined surface pass follows at rest.
function preview(canvas){
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:true})
 if(!gl)return null
 const program=gl.createProgram()
 function shader(type,text){
  const s=gl.createShader(type)
  gl.shaderSource(s,'#version 300 es\nprecision highp float;\n'+text)
  gl.compileShader(s)
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
  gl.attachShader(program,s)
 }
 shader(gl.VERTEX_SHADER,`
 layout(location=0) in vec3 pos;
 layout(location=1) in vec3 normal;
 layout(location=2) in float light;
 uniform mat3 basis;
 uniform vec4 viewport;
 out vec3 n;
 out float ao;
 out float side;
 void main(){
  vec3 p=basis*pos;
  gl_Position=vec4(p.xy*viewport.xy+viewport.zw,-p.z/128.,1.);
  n=basis*normal;ao=light;side=pos.x;
 }`)
 shader(gl.FRAGMENT_SHADER,`
 in vec3 n;
 in float ao;
 in float side;
 uniform vec4 rgb;
 uniform bool section;
 out vec4 pixel;
 void main(){
  if(section && (side > -2.1 || side < -6.8))discard;
  vec3 f=normalize(n)*(n.z<0.?-1.:1.);
  float key=max(0.,dot(f,vec3(-.43,.61,.668)));
  float fill=max(0.,dot(f,vec3(.87,.44,.19)));
  float spec=pow(max(0.,dot(f,vec3(-.235,.334,.912))),32.);
  float shine=(spec*rgb.a+pow(max(0.,1.-f.z),2.)*32.)*ao;
  vec3 c=rgb.rgb*(.39+.727*key+.21*fill+.085*f.y)*ao+shine+vec3(0.,fill*3.,fill*17.+(1.-key)*8.);
  pixel=vec4(c/255.,1.);
 }`)
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))return null
 gl.useProgram(program);gl.enable(gl.DEPTH_TEST)
 const loc=k=>gl.getUniformLocation(program,k)
 const basis=loc('basis'),vp=loc('viewport'),rgb=loc('rgb'),section=loc('section')
 const cache=new WeakMap()
 return (parts,{R,U,E,cx,cy,s,w,h,cut})=>{
  gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  gl.uniformMatrix3fv(basis,false,[R[0],U[0],E[0],R[1],U[1],E[1],R[2],U[2],E[2]])
  gl.uniform4f(vp,2*s/w,2*s/h,2*cx/w-1,1-2*cy/h)
  for(const p of parts){
   if(!cache.has(p)){
    const a=gl.createVertexArray()
    gl.bindVertexArray(a)
    for(const [target,array] of [[gl.ARRAY_BUFFER,p.v],[gl.ELEMENT_ARRAY_BUFFER,p.t]]){
     gl.bindBuffer(target,gl.createBuffer());gl.bufferData(target,array,gl.STATIC_DRAW)
    }
    for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,i===2?1:3,gl.FLOAT,false,28,i*12)}
    cache.set(p,a)
   }
   gl.bindVertexArray(cache.get(p))
   gl.uniform4fv(rgb,material[p.type]);gl.uniform1i(section,cut&&p.type==='bone'?1:0)
   gl.drawElements(gl.TRIANGLES,p.t.length,gl.UNSIGNED_INT,0)
  }
 }
}
