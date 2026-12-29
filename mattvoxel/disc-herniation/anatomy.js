
// Patient coordinates. In the axial projection, positive x is patient left.
const txt=(x,y,str,c='#b8bccf',size=17,anchor='middle')=>`<text x="${x}" y="${y}" fill="${c}" font-size="${size}" text-anchor="${anchor}" dominant-baseline="middle">${str}</text>`;
const path=(d,fill,stroke='none',width=1,extra='')=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
const el=(x,y,rx,ry,fill,stroke='none',width=1,extra='')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" ${extra}/>`;
const group=(x,transform='',extra='')=>`<g transform="${transform}" ${extra}>${x}</g>`;
const both=f=>[-1,1].map(s=>group(f(s),`scale(${s} 1)`)).join('');
const line=(d,col,w=1,extra='')=>path(d,'none',col,w,extra);
const url=id=>'url(#'+id+')';
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const butter='#ffd77b',hot='#ffac77',ice='#aed9f2';
function defs(){
 const grad=(type,k,colors,params='')=>`<${type}Gradient id="${k}" ${params}>`+colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')+`</${type}Gradient>`;
 const rg=(k,c)=>grad('radial',k,c,'cx=".43" cy=".4" r=".65"');
 const lg=(k,c)=>grad('linear',k,c,'x1="0" y1="0" x2=".22" y2="1"');
 let seed=1834;const ran=()=>((seed=seed*16807%2147483647)/2147483647);
 let mesh=repeat(145,()=>{let x=ran()*72,y=ran()*72;return line(`M${x} ${y}q${ran()*4-2} ${ran()*5-2} ${ran()*9-4} ${ran()*9-4}`,ran()>.5?'#332520':'#fff7d4',ran()*2+.3,`opacity="${ran()*.36}"`)});
 return `<defs>
 ${lg('cortex',['#fff5d9','#ceba9d','#ffeece','#867366'])}
 ${rg('marrow',['#877261','#b6a185','#b09b83','#706154'])}
 ${rg('disc',['#bacddd','#99adc6','#778faa','#526983','#20334a'])}
 ${lg('edge',['#a3b5c8','#576d87','#263d57'])}
 ${rg('core',['#d5e5ed','#b6cbdd','#9ab6cd','#6f8ba6'])}
 ${rg('csf',['#567996','#405f7b','#2b485e','#132837'])}
 ${lg('cord',['#f6e4b2','#c5a980','#786148'])}
 ${lg('lesion',['#a14b1a','#f98e43','#ffb062','#d65c24'])}
 ${rg('lesionCore',['#ffe09e','#ffa85a','#fe873d','#bd461c'])}
 ${rg('bundle',['#fff1b5','#fed380','#b67f41','#684327'])}
 ${rg('artery',['#f99083','#b32d3f','#5e192f'])}
 ${rg('vein',['#81bfff','#3665ae','#1c3e84'])}
 <pattern id="matrix" x="0" y="0" width="72" height="72" patternUnits="userSpaceOnUse">${mesh}</pattern>
 <pattern id="silk" width="5" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(28)"><path d="M1 0V6" stroke="#fff" opacity=".07"/><path d="M3 0V6" stroke="#000" opacity=".055"/></pattern>
 </defs>`;
}
function bone(d,rim=6){
 return group(path(d,'#15171f','#080b10',rim+5),'translate(1 3)')+
 path(d,url('marrow'),url('cortex'),rim)+path(d,url('matrix'))+path(d,'none','#ffebcc',1.2,'opacity=".56"');
}
function cable(d,w,on=false){
 return [[1.2,'#0b0a0e',0],[1.04,on?'#a56121':'#7f5c35',0],[.89,on?'#ffae30':'#bd9254',0],[.64,on?'#ffcd50':'#dfb869',-.08],[.37,on?'#ffeb96':'#f8da91',-.15],[.09,'#fff2bd',-.19]].map(([f,c,y])=>line(d,c,w*f,`transform="translate(0 ${w*y})"`)).join('');
}
function nerveEnd(x,y,rx,ry,on){
 return el(x,y,rx+2,ry+2,'#1b172160','#17100b',2)+el(x,y,rx,ry,url('bundle'),on?'#ffe389':'#ac7f45',1.5)+repeat(6,i=>el(x+rx*.54*Math.cos(i*1.047),y+ry*.52*Math.sin(i*1.047),rx*.19,ry*.2,'#74552387','#fff3a760',.5));
}
function callout(side,y,x0,y0,label,col='#d8dce5',large=false){
 const end=side*228, elbow=side*Math.min(222,Math.abs(x0)+48);
 return line(`M${x0} ${y0}L${elbow} ${y}H${end}`,col,1.25,'opacity=".8"')+el(x0,y0,3.5,3.5,col,'#13131e',1)+
 txt(side*238,y,label,col,large?21.5:18,side<0?'end':'start');
}
function disc(c){
 const d=c?'M-154 188C-158 140-108 102-17 102C75 98 143 125 153 176C159 210 151 239 125 241C83 244 62 229 0 232C-60 231-87 243-126 240Q-154 233-154 188Z':
 'M-189 155C-194 89-126 41-17 39C78 35 169 64 187 134C205 192 156 237 93 236C62 236 41 220 1 220C-38 219-60 237-102 236C-155 234-187 203-189 155Z';
 const nucleus=c?'M-87 183C-94 151-39 137 12 138C74 139 112 173 84 193C64 209 28 194-6 198C-41 201-76 209-87 183Z':
 'M-113 153C-123 114-62 83-17 85C43 78 111 109 113 146C117 176 73 190 36 183C0 175-10 179-57 186Q-99 190-113 153Z';
 const yc=c?170:137;
 return group(path(d,'#233248','#10151e',8),'translate(0 6)')+path(d,url('disc'),url('edge'),6)+
 repeat(19,i=>{let z=1-i*.018;return path(d,'none',i%2?'#263952':'#d9eafa',i%3===0?1.6:1,`opacity="${i%2?.43:.28}" transform="translate(0 ${yc}) scale(${z} ${1-i*.024}) translate(0 ${-yc})"`)})+
 path(d,url('silk'))+path(nucleus,url('core'),'#a0bcd6',2)+
 repeat(5,i=>path(nucleus,'none','#e4f3ff',1,`opacity=".17" transform="translate(0 ${yc}) scale(${.96-i*.052}) translate(0 ${-yc})"`));
}
function arch(c,va){
 const spin=c?'M-47 360L-17 401Q-47 446-34 467Q-21 479 0 452Q21 480 35 467Q43 447 17 401L47 360Z':
 'M-67 354Q-28 362-29 407L-24 477Q-25 504-9 510Q9 518 21 505L30 418Q27 372 68 354Z';
 return bone(spin)+both(()=> {
 let plate=c?'M-6 363C47 363 107 337 129 307L177 325Q133 378 48 399L0 411Z':
 'M-5 363Q64 364 103 317L145 326C113 351 106 395 32 406L0 422Z';
 let wing=c?'M127 280Q154 237 192 246L278 260Q296 271 270 283L221 299Q190 327 156 333Q121 331 127 280Z':
 'M109 286Q146 251 187 260L260 238Q290 228 308 244Q318 258 283 265L215 292Q177 313 151 325L102 315Z';
 let upper=c?'M110 304Q109 275 137 269Q162 262 180 278L206 303Q182 297 159 304Q119 330 110 304Z':
 'M90 282Q95 267 118 271Q166 281 177 319Q148 301 128 306Q85 308 90 282Z';
 let lower=c?'M123 333Q167 304 205 314Q210 332 175 346Q154 365 123 333Z':
 'M99 317Q128 302 164 327Q157 347 126 353Q97 350 99 317Z';
 return bone(wing)+bone(plate)+bone(upper,5)+bone(lower,5)+line(c?'M119 329Q166 299 206 310':'M96 309Q139 294 171 324','#222430',5)+line(c?'M120 330Q166 302 205 311':'M97 311Q139 296 169 326','#91a4b6',1.2);
 })+path('M-45 370Q0 376 45 370Q36 397 0 418Q-34 394-45 370Z',url('marrow'))+path('M-45 370Q0 376 45 370Q36 397 0 418Q-34 394-45 370Z',url('matrix'))+
 both(()=>line('M4 361Q56 365 96 321','#93834d',9)+line('M3 359Q56 363 93 320','#dbbf71',3))+
 (c?both(()=>bone('M127 190L155 162Q167 158 182 180C197 157 232 164 240 188L274 188Q291 198 271 207L239 213Q214 235 187 212L154 226Z',5)+el(210,198,28,23,'#111524','#deceaf',4)+ (va?el(203,194,12,12,url('artery'),'#ea8783',1.5):'')+el(221,202,9,10,url('vein'),'#6f91c6',1.5)):'');
}
function cord(x,y,scale=1){
 const horn='M0 -4Q9 -3 23 -18Q20 -9 13 -2Q15 4 27 16Q16 10 9 6L0 5Z';
 return group(path('M0 -29C13 -34 55 -27 55 -1C55 24 18 32 0 30C-22 31-54 24-54 0C-53-26-16-34 0-29Z',url('cord'),'#f7db9f',2.4)+both(()=>path(horn,'#80614bab'))+line('M0 -30L0 -20M0 30V23','#755940',1.8),`translate(${x} ${y}) scale(${scale})`);
}
function fragment(x,y,w,h,angle){
 const d='M-47 -12C-48 6-35 18-30 32C-18 65 28 64 35 30C39 11 49 4 48 -12Q5 -34-47 -12Z';
 const blob=path(d,url('lesion'),'#ff8e8230',1.5)+
 el(2,31,31,24,url('lesionCore'),'none',0,'opacity=".67"')+
 line('M-33 12Q-27 28-20 36T6 48Q25 47 30 31','#ffc3aa',2.2,'opacity=".52"')+
 line('M-15 23Q-9 38 8 36','#ffd8b1',4,'opacity=".47"')+path(d,url('silk'));
 return group(blob,`translate(${x} ${y}) rotate(${angle}) scale(${w/96} ${h/56}) translate(0 -56)`);
}
// Cervical views. Distances are illustrative, the contact stage is shared.
function cervicalSize(p){
 const u=p.norm?0:p.size/100,e=impact(p,p.z?p.ex:'canal');
 const t=Math.min(1,u/[.347,.30,.184][p.z]);
 return {u,e,w:Math.sqrt(u/.75),t};
}
function axial(p){
 const {z,s,ex,norm,labels,blind,compact}=p;
 const {e,w,t}=cervicalSize(p),central=!z;
 const va=!['C6–C7','C7–T1'].includes(p.level);
 const x=[0,94,145][z],base=[230,235,230][z],gap=[22,15,10][z];
 const dy=23*e.push;
 const tip=base+gap*t+dy+(z?4*e.squeeze:0);
 const angle=[0,-7,-14][z],height=(tip-base)/Math.cos(angle*Math.PI/180);
 const shift=central?dy:0;
 let out=arch(true,va);
 const sacPath=`M-91 280Q-93 240 -57 234Q0 ${222+shift*2} 57 234Q93 240 91 280Q93 342 0 353Q-92 342-91 280Z`;
 out+=path(sacPath,url('csf'),'#19262f',9)+path(sacPath,'none','#84a8c1',3);
 out+=group(cord(0,0,1.19),`translate(0 ${288+shift*.59}) scale(1 ${1-shift*.011})`);
 out+=disc(true);
 if(!norm)out+=group(fragment(x,tip,[86,63,51][z]*w,height,angle),`scale(${s} 1)`);
 out+=both(k=>{
  const a=impact(p,ex,k),d=a.push*23;
  const near=z===1?d:0,far=z===2?d:0;
  const fiber=`M52 ${280+shift*.5}Q74 277 94 ${258+near}C112 ${243+near} 127 ${248+far} 145 ${248+far}Q198 ${246+far*.4} 272 219`;
  return line(`M48 ${299+shift*.4}Q73 305 102 ${261+near}`,'#e0bf80',5)+line('M49 286Q61 288 70 278','#d7a765',3)+
   swollenCable(fiber,16,[x,(z===1?258:248)+d],a,blind);
 });
 if(labels){
  const lab=(k,yy,xx,py,label,color)=>callout(k,yy,xx,py,label,color,compact);
  if(!blind){
   if(!compact){
    out+=lab(-s,78,-s*56,164,'Disc','#d6e4fa')+lab(-s,338,-s*160,314,'Facet joint');
    if(va)out+=lab(-s,149,-s*203,194,'Vertebral artery','#e9c4b3');
   }
   for(const k of [-1,1])out+=lab(k,compact?354:k===s?348:417,k*(k===s&&z?x:145),k===s&&z?(z===1?258:248)+dy:248,(k===1?'Left ':'Right ')+ex+' root',butter);
   out+=lab(s,413,s*31,301+shift*.5,'Cord',ice);
  }
  if(!norm)out+=lab(s,113,s*(x-height*.08),tip-height*.45,'Herniation',hot);
 }
 return out+txt(-375,259,'R','#999fad',compact?26:18)+txt(375,259,'L','#999fad',compact?26:18)+txt(0,18,'A','#989fb3',compact?20:15)+txt(0,535,'P','#989fb3',compact?20:15);
}
function course(p){
 const {z,s,ex,norm,labels,blind,level,compact}=p;
 const {e,w,t}=cervicalSize(p);
 const [top,bottom]=level.split('–');
 let out='',fs=compact?24:18;
 const box='M-169 -56Q-164 -63-144 -59Q-84 -53-19 -59Q-5 -60-7 -43Q-13 -12-5 35Q-1 53-14 56Q-82 51-160 57Q-175 59-172 45Q-164 -12-169 -56Z';
 const joint='M-170 -15Q-95 -21-4 -15Q9 -7-4 16Q-87 22-169 17Q-176 5-170 -15Z';
 const archPath='M68 -33Q84 -45 113 -33L140 -16L202 6Q227 17 211 35L125 26Q107 33 91 44L74 38Q46 12 68 -33Z';
 const discAt=y=>group(path(joint,url('disc'),'#95acc7',2)+repeat(5,i=>line('M-162 '+(i*5-11)+'q75 5 153 0','#c0d5ec',1.3,'opacity=".38"')),`translate(0 ${y})`);
 out+=line('M-206 250H230','#8070b5',1.8,'stroke-dasharray="5 6"');
 for(let i=-1;i<=1;i++)out+=group(bone(box)+(z?bone(archPath,5)+el(72,-4,17,21,'#4a3e38','#c2ae93',5):'')+(i===1?'':txt(-91,0,i===-1?top:bottom,'#fff4d8',compact?32:26)),`translate(0 ${325+i*150})`);
 out+=(top==='C2'?'':discAt(100))+discAt(250)+discAt(400);
 let ax,ay;
 if(!z){
  const d=22*e.push,end=21*t+d;
  out+=path('M7 29H86V516H7Z',url('csf'),'#557894',3)+path(`M21 31H67V514H21V310Q${21+2*d} 250 21 190Z`,url('cord'),'#f4d797',2);
  if(!norm)out+=fragment(end,250,61*w,end+2,-90);
  ax=end*.64;ay=250;
  if(labels&&!blind)out+=callout(1,165,52,166,'Spinal cord',butter,compact);
 }else{
  const x=z===1?50:95,y=z===1?222:232,bend=25*e.push;
  const rootY=y-bend,tip=251-(251-y-8)*t-bend-4.8*e.squeeze;
  out+=path('M10 32H43V520H10Z',url('cord'),'#d8bd8c',2);
  out+=path(`M-18 238Q${x} 244 ${x+15} 254Q${x+23} 276 -17 267Z`,url('disc'),'#a3b5cb',1.6);
  if(!norm)out+=fragment(x,tip,50*w,258-tip,180);
  const fiber=`M28 218C${x-12} 218 ${x-14} ${rootY} ${x} ${rootY}C${x+29} ${rootY} ${x+22} 236 190 249`;
  out+=swollenCable(fiber,15,[x,rootY],e,blind)+cable('M31 370Q98 376 173 405',12);
  if(labels&&!blind)out+=callout(1,145,x,rootY,ex+' exiting',butter,compact);
  ax=x;ay=(tip+253)/2;
 }
 if(labels){
  out+=callout(-1,250,-121,250,level,'#ddd0ff',compact);
  if(!norm)out+=callout(1,318,ax,ay,'Herniation',hot,compact);
 }
 return out+txt(-310,65,'Anterior','#a4a8bb',fs)+txt(310,65,'Posterior','#a4a8bb',fs)+txt(-300,478,z?(s>0?'Left':'Right'):'Midline','#a4a8bb',fs);
}

function cervicalCoronal(p){
 const {level,z,s,ex,norm,labels,blind,compact}=p;
 const {e,w,t}=cervicalSize(p);
 const [upper,lower]=level.split('–');
 const box='M-151 -52Q-174 -46 -159 -23L-158 38Q-157 58 -136 54Q0 45 136 54Q157 58 158 38L159 -23Q174 -46 151 -52Q0 -43 -151 -52Z';
 let out='';
 for(let i=0;i<3;i++){
  const cy=177+i*146;
  out+=group(bone(box)+both(()=>el(145,-4,29,27,'#493828','#ead2ac',5)+el(145,-4,24,21,url('marrow'))+el(145,-4,24,21,url('matrix'))),`translate(0 ${cy})`);
  if(i<2)out+=txt(-102,cy,i?lower:upper,'#fff3d8',compact?26:22);
 }
 for(const y of upper==='C2'?[250,396]:[104,250,396])out+=group(path('M-157 -19Q-169 0 -157 19Q0 27 157 19Q169 0 157 -19Q0 -27 -157 -19Z',url('disc'),'#a3b5cb',2)+repeat(6,i=>line(`M-155 ${i*5-13}q155 ${i*3-8} 310 0`,'#d9ecff',1.2,'opacity=".35"')),`translate(0 ${y})`);
 out+=path('M-88 52H88V516H-88Z',url('csf'),'#a7d6fa',2,'opacity=".81"');
 const bend=z?0:10*e.push;
 out+=path(`M-54 52H54V190Q${54+bend} 250 54 310V516H-54V310Q${-54-bend} 250 -54 190Z`,url('cord'),'#ffd9a2',2);
 const x=[0,94,145][z],y=z===2?239:229;
 if(!norm){
  const h=z?16*t+10*e.push:22*w,cy=z?y+24:250;
  out+=el(s*x,cy,(z?28:45)*w,h,url('lesion'),'#ffb279',1.6,'opacity=".9"')+el(s*x,cy,17*w,h*.68,url('lesionCore'));
 }
 out+=both(k=>{
  const a=impact(p,ex,k),d=9*a.push;
  const location=z?x:94;
  const fiber=`M48 217C65 218 ${location-19} ${y-d} ${location} ${y-d}C${location+30} ${y-d} 183 258 257 271`;
  return swollenCable(fiber,16,[location,y-d],a,blind)+cable('M48 363Q119 370 250 415',13);
 });
 if(labels){
  if(!blind){
   for(const k of [-1,1])out+=callout(k,160,k*(z?x:94),y-9*impact(p,ex,k).push,(k===1?'Left ':'Right ')+ex+' root',butter,compact);
   out+=callout(-s,78,0,90,'Spinal cord',ice,compact);
  }
  if(!norm)out+=callout(s,337,s*x,z?y+24:250,'Herniation',hot,compact);
  out+=callout(-s,319,-s*118,254,level,'#daeaff',compact);
 }
 return out+txt(-355,43,'R',ice,22)+txt(355,43,'L',ice,22);
}
function diagram(p,withDefs=true){
 const render=(p.c?[axial,course,cervicalCoronal]:[lumbarAxial,lumbarCourse,lumbarCoronal])[p.plane];
 return (withDefs?defs():'')+group(render(p),'translate(430 0)');
}

// All projections use the same collision field and pressure response.
function impact(p,name,k=p.s){
 const response=p.response||(p.response=Spine3D.assess(p));
 const state=name==='canal'?{grade:response.canal,push:response.canalPush,squeeze:response.canalSqueeze}:
  response.roots.find(a=>a.k===k&&a.name===name);
 return {...(state||{grade:0,push:0,squeeze:0}),broad:p.plane===2};
}

// Sample absolute SVG curves to vary the nerve diameter along its course.
function cablePoints(d){
 const tokens=d.match(/[A-Za-z]|-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/g);
 let i=0,a=[0,0],prev=null,cmd,old;
 const n=()=>Number(tokens[i++]),pair=()=>[n(),n()],pts=[];
 while(i<tokens.length){
  if(/^[A-Za-z]$/.test(tokens[i]))cmd=tokens[i++];
  const controls=[a];
  if(cmd==='C'||cmd==='Q')controls.push(pair());
  if(cmd==='S'||cmd==='T'){
   const reflected=prev&&(cmd==='S'?['C','S']:['Q','T']).includes(old);
   controls.push(reflected?[2*a[0]-prev[0],2*a[1]-prev[1]]:a);
  }
  if(cmd==='C'||cmd==='S')controls.push(pair());
  const b=cmd==='V'?[a[0],n()]:cmd==='H'?[n(),a[1]]:pair();
  if(cmd==='M')pts.push(b);
  else{
   const count=Math.max(2,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/2));
   for(let j=1;j<=count;j++){
    const t=j/count,u=1-t;
    pts.push([0,1].map(k=>controls.length===3?
     u**3*a[k]+3*u*u*t*controls[1][k]+3*u*t*t*controls[2][k]+t**3*b[k]:
     controls.length===2?u*u*a[k]+2*u*t*controls[1][k]+t*t*b[k]:u*a[k]+t*b[k]));
   }
  }
  prev=controls.at(-1);old=cmd;a=b;
 }
 return pts;
}
function swollenCable(d,w,at,e,blind){
 if(e.grade!==3||!e.squeeze)return cable(d,w);
 const pts=cablePoints(d);
 let near=Infinity,mid=0;
 const distance=[0];
 for(let i=0;i<pts.length;i++){
  const [x,y]=pts[i],r=(x-at[0])**2+(y-at[1])**2;
  if(i)distance[i]=distance[i-1]+Math.hypot(x-pts[i-1][0],y-pts[i-1][1]);
  if(r<near){near=r;mid=distance[i]}
 }
 const strength=e.squeeze;
 const extent=Math.max(6,w*(.48+.38*strength));
 const rows=pts.map(([x,y],i)=>{
  const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)];
  const l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;
  const ds=Math.abs(distance[i]-mid);
  const focal=Math.exp(-((ds/(extent*1.1))**4));
  const swell=Math.exp(-(((ds-extent-w*1.04)/(.78*w))**2));
  const radius=.5*w*(1+strength*(.53*swell+(e.broad?.66:-.68)*focal));
  return [x,y,(a[1]-b[1])*radius/l,(b[0]-a[0])*radius/l,ds<=extent];
 });
 const strip=(arr,start,end,col)=>{
  const point=([x,y,nx,ny],f)=>(x+nx*f).toFixed(1)+' '+(y+ny*f).toFixed(1);
  return path('M'+arr.map(q=>point(q,start)).join('L')+'L'+arr.slice().reverse().map(q=>point(q,end)).join('L')+'Z',col);
 };
 let out=strip(rows,-1.16,1.16,'#17141c')+strip(rows,-1,1,'#af7e3e')+strip(rows,-.88,.69,'#e0b864')+strip(rows,-.68,.04,'#f8da91')+strip(rows,-.5,-.32,'#fff1bc');
 if(!blind){
  const red=rows.filter(q=>q[4]);
  if(red.length>1)out+=strip(red,-1.46,1.46,'#ff1a3438')+strip(red,-1.12,1.12,'#c8092b')+strip(red,-.94,.73,'#ff243b')+strip(red,-.69,-.24,'#ff9294');
 }
 return out;
}
