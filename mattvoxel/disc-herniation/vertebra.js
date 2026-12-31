// Two-level bony cutaway. Coordinates are normalized to the selected disc.
// x is patient left, y cranial, z anterior. Posterior elements use distinct
// materials so that removing the arches leaves both endplates intact.
function vertebrae3D(g,p) {
 const {sin,cos,PI,pow,abs,sign,max}=Math;
 const ring=(n,fn)=>Array.from({length:n},(_,i)=>fn(2*PI*i/n));
 const soft=(q,e)=>sign(q)*pow(abs(q),e);
 const shape=(material,sections,fn,n=14)=>g.loft(material,sections.map(a=>ring(n,t=>fn(a,soft(cos(t),.84),soft(sin(t),.84)))));
 // Along x, y, or z. Each cross section has a center and two radii.
 function strut(axis,mat,sections,side=1,n=14) {
  const a=sections[0], b=sections[sections.length-1];
  shape(mat,[[...a.slice(0,3),.001,.001],...sections,[...b.slice(0,3),.001,.001]],
   ([x,y,z,u,v],cs,sn)=>axis==='y'?[side*(x+cs*u),y,z+sn*v]:
    axis==='z'?[side*(x+cs*u),y+sn*v,z]:[side*x,y+cs*u,z+sn*v],n);
 }
 const ids=p.level.split('–');
 for(let i=0;i<2;i++) {
  if(p.single!=null&&p.single!==i)continue;
  const id=ids[i],c=p.c&&id!=='T1',sac=id==='S1',y=i?-15:15, h=y+4;
  // Vertebral body tapers in its middle and flares at the ring apophyses.
  // The posterior kidney-shaped contour matches the modeled disc margin.
  const contour=([height,scale],t)=>{
   const sn=sin(t),cs=cos(t),f=max(0,cs),q=(11-height)/22;
   const ridge=c&&id!=='C2'?pow(abs(sn),10)*max(0,cs+.36)*3.4:0;
   const width=sac?1-q*.25-.36*max(0,(q-.37)/.63):1;
   const dz=sac?-6.5*q:0;
   const x=22*sn*scale*width;
   const z=4+dz-scale*(13*cs+15*sn*sn*f*f);
   const u=y+height+ridge*max(0,(height-3)/8)*scale;
   return [x,u,z];
  };
  function cortex(mat,profile) {
   g.loft(mat,profile.map(a=>ring(48,t=>contour(a,t))));
  }
  cortex('bone',[[-10,1],[-8.8,.984],[-6.5,.96],[-2,.928],[1,.922],[5,.94],[8,.964],[10,1]]);
  for(const k of [-1,1]){
   cortex('rim',[[10*k,1],[10.36*k,1.007],[10.88*k,.993],[11*k,.968],[10.96*k,.91],[10.76*k,.864]]);
   cortex('marrow',[[10.76*k,.864],[10.54*k,.70],[10.34*k,.49],[10.21*k,.24],[10.16*k,.0001]]);
  }
  if(sac){
   // The cut ends in the upper sacrum, below the first sacral foramina.
   strut('y','bone',[[0,-34,-6,6.8,6],[0,-32,-5.2,8,7.5],[0,-27,-3.3,8.7,9.4],[0,-24,-2,9.3,10.3],[0,-21,-1,9.8,10.3]]);
   strut('z','arch',[[0,y,-27,5.2,6.1],[0,y-3,-31,4.4,6],[0,y-4,-34,3.1,4.4],[0,y-4,-35,1,1]]);
  }
  if(id==='C2')strut('y','bone',[[0,23,5,7,6],[0,27,5,5.5,5],[0,30,5,4.8,4.6],[0,34,4,5,4.5],[0,36,4,4,3.7],[0,38,4,.9,1]],1,18);
  for(const side of [-1,1]){
   const x=(mat,arr,n)=>strut('x',mat,arr,side,n);
   const v=(mat,arr,n)=>strut('y',mat,arr,side,n);
   const z=(mat,arr,n)=>strut('z',mat,arr,side,n);
   // The notches above and below successive pedicles form the foramen.
   z('arch',[[14,h,-4,5.8,6],[14.6,h,-8.8,4.9,5.6],[15,h,-12.6,4,5],[15.6,h-.3,-16.4,4.5,5.2],[16,h-.5,-19.6,5,5.8],[16,h-1.2,-22,4.6,4.9]]);
   if(c){
    // Anterior and posterior roots of the transverse process surround
    // an open transverse foramen on each side of the vertebral body.
    x('arch',[[16,h+1,1.5,5,4],[21,h,.5,3.9,3.3],[25,h-.6,-.4,3.3,2.5],[29,h-.8,-1,3,2.7],[31,h-1,-2,2.4,2.5],[32,h-1,-2,.6,1.4]]);
    x('arch',[[15,h,-14,5.2,5],[19,h-.4,-13,4.5,4.6],[23.5,h-1,-12.7,3.5,3],[29,h-1.9,-11.3,3,3],[31,h-2,-11.3,3.5,3.5],[33,h-2,-11.5,2.4,2.8],[34,h-2,-11.6,.5,.6]]);
    z('arch',[[29,h-1,-1,2.3,2.4],[29,h-1.3,-4,2.3,1.9],[29.3,h-1.7,-8,2.3,1.8],[30,h-2,-11,2.6,2.2]]);
   }else if(!sac){
    // Flattened transverse processes, broad roots and small cortical tips.
    x('arch',[[15,h-1,-19,5.7,5.4],[20,h-1,-18.6,5.6,4.9],[24,h-1.8,-18.3,4.2,3.7],[30,h-2.5,-17.2,3.3,2.6],[36,h-1.6,-16.1,3.3,2.4],[39,h-1,-16,3.5,2.5],[40.5,h-1,-16,2.7,2.1],[41.4,h-1,-16,.6,.7]]);
   }
   if(sac){
    // A continuous annular loft leaves a real opening for the S1 root.
    // The paired alae flare laterally and taper towards the caudal edge.
    const wings=[[0,-17.2],[.14,-19],[.40,-18.8],[.79,-16.8],[1,-12.7],[1,-2.6],[.88,1.3],[.58,2.5],[.24,.5],[.04,-1],[0,-2.4],[0,-17.2]];
    g.loft('arch',wings.map(([u,z0])=>ring(24,t=>{
     const a=cos(t),b=sin(t);
     const X=14+4.3*a,Y=-25+3.9*b;
     const x=19.5+15.8*soft(a,.8)+2*b,y=-21.7+13.1*soft(b,.75)+1.6*a;
     return [side*(X+u*(x-X)),Y+u*(y-Y),z0+u*(2*a+1.7*b)];
    })));
   }
   // Laminae converge behind the thecal sac without closing the canal.
   x('arch',[[0,y-.7,-29,7.8,3.4],[4,y,-28.4,7.6,3.1],[8,y+.3,-27.4,7.3,2.9],[11.5,y+1,-25.6,7.1,3.4],[15,y+2.5,-22.8,6.5,4.3],[18,y+2.9,-20,5,3.7]]);
   if(c){
    // Sloping lateral masses and the paired zygapophyseal facets.
    v('arch',[[17,y-12,-22,4,3.4],[17,y-10,-22,5.7,4.9],[17,y-6,-21,5.2,4.3],[17,y,-21,5.1,4.9],[17,y+6,-20,6.6,5.5],[17,y+11,-19,6.3,4.9],[17,y+13,-19,4,3.2]]);
    for(const k of [-1,1]){
     const center=y+15*k;
     shape('facet',[[.56,1],[.64,5],[1.28,5.8],[2.2,6],[4,5.4],[6,3],[6.3,.01]],
      ([a,b],cs,sn)=>[side*(17+b*cs),center-k*a*.78+sn*b*.58,-21+k*a*.62+sn*b*.72]);
    }
    if(!i)shape('joint',[[-.62,.01],[-.61,4.7],[0,4.9],[.61,4.7],[.62,.01]],([a,b],cs,sn)=>[side*(17+b*cs),a*.78+sn*b*.58,-21-a*.62+sn*b*.72]);
   }else{
    // In the lumbar spine the upper facet faces posteromedially.
    v('arch',[[16,y+1,-21,5.2,5],[16,y+6,-21.6,5.6,5.4],[17,y+11,-21.8,4.9,5.3],[17.5,y+16,-22,4.2,4.3],[18,y+19,-22.5,3.2,3.6],[18,y+20.2,-22.5,.3,.6]]);
    if(!sac)v('arch',[[11,y-17,-25,1.4,2.1],[11,y-16,-25,3.1,3.6],[11.4,y-12,-25,3.7,4],[12.2,y-7,-25,3.8,4.6],[13,y-3,-24.9,4.3,4.9],[14.4,y+2,-23,4,4.1]]);
    const face=(mat,cy,profile)=>shape(mat,profile,([a,b],cs,sn)=>[side*(14.6+.88*a-.46*b*cs),cy+sn*b*1.38,-23.7+.46*a+.88*b*cs]);
    face('facet',y+14,[[.45,.01],[.55,3.8],[1.35,4.5],[3,4.1],[4.2,.01]]);
    if(!sac)face('facet',y-16,[[-.45,.01],[-.55,3.8],[-1.35,4.5],[-3,3.9],[-4,.01]]);
    if(!i)face('joint',-1,[[-.58,.01],[-.55,3.6],[0,3.9],[.55,3.6],[.58,.01]]);
   }
  }
  if(c&&!['C6','C7'].includes(id)){
   strut('z','arch',[[0,y,-27,6,6],[0,y-1,-31,4.5,4.9],[0,y-3,-35,4,3.5]]);
   for(const s of [-1,1])strut('z','arch',[[1.6,y-2,-32,2.5,3.4],[2.5,y-3,-35,2.5,3.8],[3.4,y-4,-38,2.5,3.3],[3.6,y-4,-39.4,1,1]],s,10);
  }else if(!sac){
   const drop=p.c?5:0;
   strut('z','arch',[[0,y,-26,6.4,7],[0,y-.5,-30,4.8,8.1],[0,y-2,-34,3.3,8],[0,y-3.4-drop*.5,-39,2.9,7.3],[0,y-4-drop,-43,3.6,6.7],[0,y-4-drop,-45,3.5,5.2],[0,y-4-drop,-46.5,2,2.8],[0,y-4-drop,-47,.6,.9]]);
  }
 }
}
