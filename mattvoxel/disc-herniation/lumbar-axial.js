// Sagittal reference planes projected onto a composite axial section.
// Fardon et al. 2014, figs. 4, 5 and 11. Coordinates are schematic.
function lumbarZones(p,side){
 const {compact,z,norm}=p;
 const codes=['CCZ','SAZ','FZ','EFZ'];
 const edges=[0,76,126,183,266];
 const ink='#e8d6ff',lit='#ceb0ff',dim='#cbd2e4';
 let out='';
 for(const sign of [-1,1]){
  // The pedicles are projected from the adjacent section, not cut at disc level.
  out+=group(path('M126 250C126 229 134 212 155 212S183 229 183 250S175 288 155 288S126 271 126 250Z',
    '#c5afff0d','#f6f2ff',1.5,'stroke-dasharray="3 5" opacity=".62"'),`scale(${sign} 1)`);
  for(let i=0;i<4;i++){
   const selected=!norm&&i===z&&(!side||sign===side);
   const x0=sign*edges[i],x1=sign*edges[i+1];
   if(selected)out+=path(`M${x0} 68H${x1}V${i<2?291:250}H${x0}Z`,'#bc93ff21');
   out+=line(`M${x0+sign*2} 67H${x1-sign*2}`,selected?lit:'#737a91',selected?4:1.5);
   if(i!==0){
    const boundary=`M${x0} 67V${i===1?292:250}`;
    const active=!norm&&(!side||sign===side)&&(i===z||i===z+1);
    out+=line(boundary,'#0e1025',3,'opacity=".48" stroke-dasharray="6 5"')+
         line(boundary,active?ink:'#f3f3ff',active?2.3:1.55,`opacity="${active?1:.73}" stroke-dasharray="6 5"`);
    out+=el(x0,i===1?292:250,3.2,3.2,active?ink:dim,'#302742',1);
   }
   if(i||sign===1){
    const pos=i?(x0+x1)/2:0;
    const on=i?selected:!norm&&!z;
    // Text on a dark backing remains legible over the anterior annulus.
    const half=i===0?34:i===1?24:i===2?21:28;
    if(on)out+=path(`M${pos-half} 32h${2*half}v28h-${2*half}Z`,lit,lit,2);
    out+=group(txt(pos,46,codes[i],on?'#241633':dim,compact?22:18),'',on?'font-weight="700"':'font-weight="700" stroke="#10121e" stroke-width="4" paint-order="stroke"');
   }
  }
 }
 out+=line('M0 68V241','#f2eaff',1.35,'stroke-dasharray="2 6" opacity=".77"');
 return out;
}

// The external portion tapers from a broad base for protrusion. For
// extrusion it expands past a narrow neck at the outer disc margin.
function lumbarFragment(x,y,depth,angle,width,extruded){
 const border=extruded?
  'M-12 -13C-9 2-7 10-15 15C-36 22-32 50-8 55C15 61 34 43 24 25C18 15 6 15 10 -13Q0 -24-12 -13Z':
  'M-36 -13C-33 11-28 33-17 46C-8 59 8 59 17 46C28 33 33 11 36 -13Q0 -34-36 -13Z';
 const body=path(border,url('lesion'),'#ffaaa738',1.5)+path(border,url('silk'))+
  el(0,34,extruded?23:18,extruded?18:15,url('lesionCore'),'none',0,'opacity=".74"')+
  line(extruded?'M-22 29Q-24 44-8 50Q6 55 18 43':'M-25 17Q-16 53 0 52Q13 53 21 32','#ffcead',2.1,'opacity=".6"')+
  line('M-9 33Q-5 43 6 41','#ffdeba',4,'opacity=".47"');
 return group(body,`translate(${x} ${y}) rotate(${angle}) scale(${width/66} ${depth/56}) translate(0 -56)`);
}

// A transverse section shows widening across the compressed root and
// flattening along the AP axis. The red core is restricted to that section.
function axialRoot(x,y,rx,ry,e,blind){
 const flatten=Math.sqrt(e.squeeze);
 const a=rx*(1+.65*flatten),b=ry*(1-.54*flatten);
 if(blind||e.grade!==3)return nerveEnd(x,y,a,b,false);
 return el(x,y,a+5,b+5,'#ff14302c')+el(x,y,a+2,b+2,'#ff233b54')+
  el(x,y,a,b,'#ff233b','#ff8189',1.4)+
  repeat(6,i=>el(x+a*.54*Math.cos(i*1.047),y+b*.5*Math.sin(i*1.047),a*.16,b*.21,'#99112799','#ffb593a0',.5));
}

// Composite section through the sac. Deflect the ventral contour and the
// adjacent rootlets together, including for eccentric central examples.
function axialSac(p,cx,tip,e){
 const bend=Math.max(0,tip-228);
 const amount=x=>Math.exp(-(((x-cx)/35)**2));
 const roof=x=>228+.00155*x*x+bend*amount(x);
 const edge='M-78 280Q-78 242 -54 '+roof(-54)+
  repeat(18,i=>{const x=-48+6*i;return 'L'+x+' '+roof(x)})+
  'Q78 242 78 280Q79 342 0 353Q-79 342-78 280Z';
 let out=path(edge,url('csf'),'#19262f',9)+path(edge,'none','#84a8c1',3);
 const rows=[[14,254],[39,255],[60,267],[29,281],[48,291],[18,310],[9,328],[36,321],[60,286],[45,309],[8,293]];
 for(const k of [-1,1])rows.forEach(([u,v],i)=>{
  if(p.high&&i>0&&u<36&&v<302)return;
  const x=k*u,near=amount(x),affected=i<2&&near>.6;
  const y=v+(affected?1:near)*Math.max(0,tip-248)*Math.max(0,(330-v)/76);
  out+=affected?axialRoot(x,y,5.6,6,e,p.blind):
   el(x,y,4.9+i%2,5.2+i%3,url('bundle'),'#122531',1.9);
 });
 if(p.high)out+=group(cord(0,0,.64),`translate(0 ${284+Math.max(0,tip-253)*amount(0)}) scale(.85 1)`);
 return out;
}

function lumbarAxial(p){
 const {z,ex,down,norm,labels,blind,high,compact}=p;
 const side=z?p.s:p.centralSide||0,s=side||1;
 const migrated=!!p.moved,active=!migrated&&!norm;
 const extruded=p.morph==='extrusion',t=norm?0:(p.size??75)/100;
 const rest={grade:0,push:0,squeeze:0};
 const e=active?impact(p,z?(z===1?down:ex):'canal',s):rest;
 // Radius, trajectory and projected clearance at the resting root.
 // Contact and deformation follow the same response as the 3D model.
 const [rx,ry,angle,width,gap,approach,travel]=[
  [side?39:0,248,0,side?65:76,side?19:28,extruded?.35:.34,34],
  [99,256,0,53,8,.26,18],
  [156,235,-30,52,11,extruded?.23:.26,24],
  [205,202,-48,57,27,.49,20]
 ][z];
 const theta=angle*Math.PI/180,dx=-Math.sin(theta),dy=Math.cos(theta);
 const radius=[0,12,9,9][z];
 const ox=rx-(gap+radius)*dx,oy=ry-(gap+radius)*dy;
 const shift=e.push*travel;
 const nx=rx+shift*dx,ny=ry+shift*dy;
 const depth=e.grade?gap+shift+radius*(z===1?.54*Math.sqrt(e.squeeze):.48*e.squeeze):gap*Math.min(t/approach,1);
 const x=ox+depth*dx,y=oy+depth*dy;
 let out=group(arch(false,false),'translate(0 10) scale(.85 1)');
 out+=!z&&active?axialSac(p,s*x,y,e):axialSac(p,0,220,rest);
 out+=disc(false);
 if(p.zones)out+=lumbarZones(p,side);
 if(!norm&&migrated){
  // The migrated fragment itself lies outside this axial section.
  out+=group(path('M-16 -24Q0 -33 16 -24L10 3Q0 12 -10 3Z',url('lesion'))+
   el(0,0,8,6,url('lesionCore'),'#fbb5a9',1.3),`translate(${s*ox} ${oy}) scale(${Math.sqrt(t/.75)})`);
 }else if(active){
  out+=group(lumbarFragment(x,y,depth,angle,width*Math.sqrt(t/.75),extruded),`scale(${s} 1)`);
 }
 out+=both(k=>{
  const selected=active&&side===k,sub=selected&&z===1;
  const exit=selected&&z>=2;
  const [ax,ay]=exit&&z===2?[nx,ny]:[156,235];
  const [bx,by]=exit&&z===3?[nx,ny]:[205,202];
  const fiber=`M124 260C133 253 ${ax-14} ${ay+8} ${ax} ${ay}C${ax+13} ${ay-8} ${bx-14} ${by+11} ${bx} ${by}Q${bx+17} ${by-13} 269 164`;
  return (exit?swollenCable(fiber,17,[nx,ny],e,blind):cable(fiber,17))+
   axialRoot(99,sub?ny:256,11,12,sub?e:rest,blind);
 });
 if(labels){
  const lab=(k,yy,xx,py,label,color)=>callout(k,yy,xx,py,label,color,compact);
  if(!blind){
   if(!compact){
    out+=lab(-s,89,-s*56,121,'Disc','#d6e4fa');
    out+=lab(-s,344,-s*117,313,'Facet joint');
   }
   out+=lab(-s,133,-s*175,216,ex+' exiting',butter);
   if(compact)out+=lab(-s,365,-s*99,256,down+' descending',butter);
   else{
    out+=group(line('M99 256L86 366L126 406H228',butter,1.25,'opacity=".8"')+
     el(99,256,3.5,3.5,butter,'#13131e'),`scale(${-s} 1)`)+
     txt(-s*238,406,down+' descending',butter,18,s>0?'end':'start');
   }
   if(z&&!migrated)out+=lab(s,343,s*nx,ny,z===1?down+' descending':ex+' exiting',butter);
   if(!compact||!z)out+=lab(s,compact?358:400,s*(high?9:34),high?284:318,high?'Conus':'Thecal sac',ice);
  }
  if(!norm&&migrated)out+=lab(s,113,s*ox,oy,'Origin',hot);
  else if(!norm)out+=lab(s,113,s*(ox+dx*depth*.58),oy+dy*depth*.58,extruded?'Extrusion':'Protrusion',hot);
 }
 return out+txt(-375,259,'R','#999fad',compact?26:18)+txt(375,259,'L','#999fad',compact?26:18)+txt(0,16,'A','#989fb3',compact?20:15)+txt(0,535,'P','#989fb3',compact?20:15);
}
