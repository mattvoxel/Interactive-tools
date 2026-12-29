
// Patient coordinates. In the axial projection, positive x is patient left.
const txt=(x,y,str,c='#b8bccf',size=17,anchor='middle')=>`<text x="${x}" y="${y}" fill="${c}" font-size="${size}" text-anchor="${anchor}" dominant-baseline="middle">${str}</text>`;
const path=(d,fill,stroke='none',width=1,extra='')=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
const el=(x,y,rx,ry,fill,stroke='none',width=1,extra='')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" ${extra}/>`;
const group=(x,transform='',extra='')=>`<g transform="${transform}" ${extra}>${x}</g>`;
const both=f=>[-1,1].map(s=>group(f(s),`scale(${s} 1)`)).join('');
const line=(d,col,w=1,extra='')=>path(d,'none',col,w,extra);
const url=id=>'url(#'+id+')';
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const butter='#ffd77b',hot='#ff8b83',ice='#aed9f2';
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
 ${lg('lesion',['#9d324600','#ec5b55','#ff7a66','#c23841'])}
 ${rg('lesionCore',['#ffb299','#ff7861','#f74e4c','#9d253d'])}
 ${rg('bundle',['#fff1b5','#fed380','#b67f41','#684327'])}
 ${rg('artery',['#f99083','#b32d3f','#5e192f'])}
 ${rg('vein',['#81bfff','#3665ae','#1c3e84'])}
 ${rg('focus',['#ff89515c','#ff694d22','#ff6d4d00'])}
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
function target(x,y,r=23){
 return el(x,y,r*1.7,r*1.7,url('focus'))+el(x,y,r,r,'none','#ffcec6',1.9,'stroke-dasharray="4 4"');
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
function sac(c,central,high){
 const roof=central?255:228;
 const d=`M-91 280Q-93 240 -57 234Q0 ${roof*2-234} 57 234Q93 240 91 280Q93 342 0 353Q-92 342-91 280Z`;
 return path(d,url('csf'),'#19262f',9)+path(d,'none','#84a8c1',3)+
 (c?cord(0,central?297:288,1.19):both(()=>[[19,12],[45,4],[62,19],[36,26],[56,39],[25,44],[13,60],[38,56],[71,-2],[52,-14],[8,29]].map(([x,y],i)=>{
 if(high&&x<37&&y<40)return '';
 return el(x,268+y+(central&&y<15?12:0),5.7+i%2,5.2+i%3,url('bundle'),'#122531',1.9)
 }).join(''))+(high?cord(0,central?292:284,.64):''));
}


// Disc surface and roots are rendered from the same zone coordinates.
function locationAt(c,z){
 return (c?[[0,262,83,52,0],[94,271,67,50,-7],[148,255,53,42,-23]]:
 [[0,266,89,67,0],[92,266,73,56,-3],[159,244,65,53,-32],[204,205,61,50,-55]])[z];
}
function fragment(x,y,w,h,angle){
 const d='M-47 -12C-48 6-35 18-30 32C-18 65 28 64 35 30C39 11 49 4 48 -12Q5 -34-47 -12Z';
 const blob=path(d,url('lesion'),'#ff8e8230',1.5)+
 el(2,31,31,24,url('lesionCore'),'none',0,'opacity=".67"')+
 line('M-33 12Q-27 28-20 36T6 48Q25 47 30 31','#ffc3aa',2.2,'opacity=".52"')+
 line('M-15 23Q-9 38 8 36','#ffd8b1',4,'opacity=".47"')+path(d,url('silk'));
 return group(blob,`translate(${x} ${y}) rotate(${angle}) scale(${w/96} ${h/56}) translate(0 -56)`);
}
function axial(p){
 const {c,z,s,ex,down,norm,labels,blind,high}=p;
 const active=!norm,mid=z===0&&active,compact=p.compact;
 const [x,y,w,h,angle]=locationAt(c,z);
 const affected=active&&z!==0;
 const gold=blind?'Nerve':ex+' exiting';
 const va=c&&!['C6–C7','C7–T1'].includes(p.level);
 let out=arch(c,va)+sac(c,mid,high);
 out+=both(k=>{
  const on=affected&&s===k,near=on&&z===1,foram=on&&z===2,far=on&&z===3;
  let fiber=c?`M52 280Q74 277 95 ${near?280:258}C120 ${near?279:244} 134 ${foram?265:246} 168 ${foram?269:247}S233 226 272 219`:
  `M118 259C147 249 151 ${foram?255:228} 170 ${foram?250:220}C191 ${foram?247:far?216:210} 229 ${far?216:191} 268 166`;
  let bundle=c?line(`M48 299Q73 305 109 ${near?281:254}`,'#e0bf80',5)+line('M49 286Q61 288 70 278','#d7a765',3):'';
  bundle+=cable(fiber,c?16:18,on&&(c||z>=2));
  if(!c)bundle+=nerveEnd(92,near?274:254,near?14:11,near?8:12,near);
  return bundle;
 });
 out+=disc(c);
 if(active)out+=group(fragment(x,y,w,h,angle),`scale(${s} 1)`);
 if(active)out+=target(s*x,y,z===0?26:22);
 if(labels){
   const lab=(side,yy,xx,py,label,color)=>callout(side,yy,xx,py,label,color,compact);
   const other=-s;
   if(!compact&&!blind){
    out+=lab(other,78,other*56,c?164:121,'Disc','#d6e4fa');
    out+=lab(other,c?338:342,other*(c?160:131),c?314:303,'Facet joint');
    out+=lab(s,401,s*38,318,c?'Spinal cord':high?'Conus region':'Thecal sac',ice);
   }
   const showRoot=!blind||norm;
   if(showRoot){
    if(c){
     out+=lab(other,compact?138:417,other*116,249,ex+' root',butter);
     if(!compact&&va)out+=lab(other,149,other*203,194,'Vertebral artery','#e9c4b3');
     if(compact)out+=lab(s,415,s*25,298,'Cord',butter);
    }else{
     out+=lab(other,131,other*175,217,gold,butter);
     out+=lab(other,compact?365:410,other*92,254,down+' descending',butter);
    }
    if(affected)out+=lab(s,c?348:345,s*x,y+7,c?ex+' root':z===1?down+' descending':ex+' exiting',butter);
   }
   if(active)out+=lab(s,113,s*(x-(z>1?10:2)),y-(z>1?16:25),'Herniation',hot);
   if(compact&&!c&&mid&&!blind)out+=lab(s,350,s*39,309,high?'Conus region':'Thecal sac',ice);
 }
 return out+txt(-375,259,'R','#999fad',compact?26:18)+txt(375,259,'L','#999fad',compact?26:18)+txt(0,18,'A','#989fb3',compact?20:15)+txt(0,535,'P','#989fb3',compact?20:15);
}
function course(p){
 const {c,z,s,ex,down,norm,labels,blind,high,level,compact}=p;
 const hit=!norm,central=z===0&&hit,sub=hit&&!c&&z===1,foram=hit&&z>0&&!sub;
 
 const [top,bottom]=level.split('–');
 let out='',w=compact?25:18;
 const box='M-169 -56Q-164 -63-144 -59Q-84 -53-19 -59Q-5 -60-7 -43Q-13 -12-5 35Q-1 53-14 56Q-82 51-160 57Q-175 59-172 45Q-164 -12-169 -56Z';
 const joint='M-170 -15Q-95 -21-4 -15Q9 -7-4 16Q-87 22-169 17Q-176 5-170 -15Z';
 const archPath='M68 -33Q84 -45 113 -33L140 -16L202 6Q227 17 211 35L125 26Q107 33 91 44L74 38Q46 12 68 -33Z';
 const discAt=y=>group(path(joint,url('disc'),'#95acc7',2)+repeat(5,i=>line('M-162 '+(i*5-11)+'q75 5 153 0','#c0d5ec',1.3,'opacity=".38"')),`translate(0 ${y})`);
 out+=line('M-206 250H230','#8070b5',1.8,'stroke-dasharray="5 6"');
 for(let i=-1;i<=1;i++){
   const yy=325+i*150;
   const sacral=bottom==='S1'&&i>=0;
   if((sacral&&i===1)||(bottom==='L5'&&i===1)){if(bottom==='L5')out+=group(bone('M-165 -57Q-70 -53-12 -59Q55 -33 78 23L92 70L-20 70Q-140 37-165 -57Z'),'translate(0 475)');continue;}
   out+=group((sacral?bone('M-165 -57Q-70 -53-12 -59Q55 -33 78 23L111 155Q115 177 82 178Q12 126-35 89Q-140 37-165 -57Z'):bone(box))+
   (!sacral&&z!==0?bone(archPath,5)+el(72,-4,17,21,'#4a3e38','#c2ae93',5):'')+
   (i===1?'':txt(-91,0,i===-1?top:bottom,'#fff4d8',compact?32:26)),`translate(0 ${yy})`);
 }
 if(!c&&bottom==='S1')out+=el(46,357,30,23,'#0c1017','#c6ae90',5);
 out+=(top==='C2'?'':discAt(100))+discAt(250)+(bottom==='S1'?'':discAt(400));
 if(z===0){
  out+=path('M7 29H86V516H7Z',url('csf'),'#557894',3);
  if(c||high)out+=path(c?`M21 31H67V514H21V310Q${central?64:22} 250 21 190Z`:`M21 32H69V155Q67 219 ${central?57:44} 298Q20 238 21 154Z`,url('cord'),'#f4d797',2);
  if(!c)out+=repeat(6,i=>{let xx=16+i*11;return cable(`M${xx} ${high?193:32}Q${xx+5} ${high?199:171} ${xx} 207Q${xx+(central?52-7*i:4)} 250 ${xx} 314L${xx+4} 518`,4)});
  if(hit)out+=fragment(41,250,62,59,-90)+target(41,250);
  if(labels&&!blind)out+=callout(1,165,52,166,c?'Spinal cord':high?'Conus':'Cauda equina',butter,compact);
 }else{
  if(c)out+=path('M10 32H43V520H10Z',url('cord'),'#d8bd8c',2);
  const contactX=z===3?140:z===2?74:37;
  const exitPath=c?`M28 218C66 233 84 231 116 235L190 249`:`M22 38Q22 194 55 215C86 231 123 230 198 248`;
  const exitOn=c?`M28 213Q${contactX} 200 126 225L190 248`:`M24 38Q18 161 55 205Q${contactX} ${z===3?202:185} 198 244`;
  if(foram && z>=2){
   const edge=z===3?125:67;
   out+=path(`M-20 233Q${edge} 220 ${edge+13} 236Q${edge+24} 254 ${edge+5} 264Q${edge-22} 277 -20 267Z`,url('disc'),'#a3b5cb',1.6,'opacity=".88"');
  }
  if(!c){
   const lower=bottom==='S1'?'C16 340 37 355 53 360L159 392':'C17 343 30 365 66 370L199 391';
   out+=cable('M12 32C11 192 11 213 '+(sub?28:15)+' 230Q'+(sub?47:16)+' 251 18 304'+lower,16,sub);
  }else out+=cable('M31 370Q98 376 173 405',12);
  out+=cable(foram?exitOn:exitPath,15,foram);
  if(hit){
   if(sub)out+=fragment(31,250,57,49,-90)+target(31,250);
   else{
    // Oblique surface of the lateral disc behind the exiting root.
    const tip=z===3?132:z===2?76:40,yy=c?(z===2?214:211):z===3?219:205;
    out+=group(path('M-40 36Q-27 19-19 10Q3-12 21 12Q31 30 25 43Q-5 51-40 36Z',url('lesion'),'#fa7568',1.1)+el(0,20,16,15,url('lesionCore')), `translate(${tip} ${yy})`)+target(tip,yy);
   }
  }
  if(labels&&!blind){
   out+=callout(1,145,166,c?239:240,ex+(c?' root':' exiting'),butter,compact);
   if(!c)out+=callout(1,450,bottom==='S1'?25:22,334,down+' descending',butter,compact);
  }
 }
 if(labels){
  out+=callout(-1,250,-121,250,level,'#ddd0ff',compact);
  if(hit)out+=callout(1,318,central?19:sub?10:z===3?130:z===2?72:36,foram?(c?234:z===3?240:225):250,'Herniation',hot,compact);
 }
 return out+txt(-310,65,'Anterior','#a4a8bb',w)+txt(310,65,'Posterior','#a4a8bb',w);
}
function diagram(p){
 const render=p.c?(p.plane?course:axial):[lumbarAxial,lumbarCourse,lumbarCoronal][p.plane];
 return defs()+group(render(p),'translate(430 0)');
}

