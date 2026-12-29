
// Oblique cutaway. Pedicles are projected onto the side view for orientation.
// Endplates and pedicle margins define the levels in Fardon et al., Fig. 12.
function lumbarCourse(p){
 const {z,ex,down,level,norm,labels,blind,high,compact,zones}=p;
 const [upper,lower]=level.split('–');
 const sacral=lower==='S1', central=z===0, lateral=z>=2;
 const extrusion=!norm&&p.morph==='extrusion';
 const direction=extrusion&&!lateral?(p.migration==='cranial'?-1:p.migration==='caudal'?1:0):0;
 const migrated=direction!==0;
 const center=250+direction*42;
 const discLine='#c9b6ff', pale='#b5b9ce';
 const size=compact?22:18;
 const display=labels&&!blind;
 let out='';
 const vertebra='M-181 10Q-181 -1 -167 0Q-92 5 -19 0Q-2 -1 -4 15Q-12 70 -4 119Q0 136 -17 136Q-107 131 -172 136Q-185 137 -183 120Q-173 68 -181 10Z';
 const projected='M-12 36Q-4 42 13 42H75L97 51Q108 57 123 51L144 18Q154 7 164 14L179 33Q182 40 172 50L156 64Q150 74 165 80L202 94Q214 99 211 119L160 115L142 145Q132 154 126 144L134 119Q144 107 124 101L91 93Q78 91 60 92H15Q3 92 -9 104Z';
 const sacrum='M-181 9Q-182 -1 -166 0Q-105 5 -11 0Q-1 0 1 10C2 54 21 105 45 140L113 232Q119 244 102 240Q23 226 -61 156Q-160 74 -181 9Z';
 const pedicle=bone(projected,4)+path('M75 42Q100 49 93 72Q89 91 64 92H13Q0 92 -8 101L-9 36Q1 42 14 42Z','#806854','#f0d6a4',2,'opacity=".65"')+
   path('M2 46L68 46Q92 46 88 69Q85 86 69 88H2Z',url('matrix'))+
   line('M5 42H68M5 92H64','#f0d7b6',2);
 const discAt=(y,selected=false)=>{
  const edge='M-179 -17Q-103 -21 -7 -17Q6 -4 -6 17Q-95 22 -179 17Q-187 2 -179 -17Z';
  return group(path(edge,url('disc'),selected?'#c1d5ea':'#839bb6',2)+
   repeat(7,i=>line(`M-176 ${i*4.4-13}Q-94 ${(i*4.4-13)*1.43} -8 ${i*4.4-13}`,'#e0edfb',1,'opacity=".36"'))+
   el(-87,0,58,10,url('core'),'none',0,'opacity=".65"')+path(edge,url('silk')),`translate(0 ${y})`);
 };
 for(let i=0;i<3;i++){
  const y=94+176*i;
  const isSacrum=(sacral&&i===1)||(lower==='L5'&&i===2);
  if(sacral&&i===2)break;
  if(i<2){
   const arch=isSacrum?bone('M-12 36Q26 43 72 42Q115 42 119 87Q126 125 162 178Q180 214 157 230L103 231Q70 175 39 140L18 92H-9Z',4)+
    line('M12 42H72M18 92H72','#f2ddbd',2)+el(59,117,29,21,'#1a1a21','#d8bfa3',5):pedicle;
   out+=group(arch,`translate(0 ${y})`,`opacity="${central ? .55 : .91}"`);
  }
  if(isSacrum&&i===2)out+=group(bone('M-181 9Q-182 -1 -166 0Q-105 5 -11 0Q-1 0 1 10L19 72H-132Z'),`translate(0 ${y})`);
  else if(i===2)out+=group(bone('M-181 10Q-181 -1 -167 0Q-92 5 -19 0Q-2 -1 -4 15L-9 72H-178Z'),`translate(0 ${y})`);
  else out+=group(bone(isSacrum?sacrum:vertebra),`translate(0 ${y})`);
  if(i<2)out+=txt(isSacrum?-71:-95,y+68,i===0?upper:lower,'#fff3d8',compact?29:24);
 }
 out+=discAt(74)+discAt(250,true)+(sacral?'':discAt(426));
 if(lateral){
  // The exposed lateral annulus follows the selected oblique plane.
  const end=z===3?161:107;
  out+=path(`M-16 233Q${end*.64} 224 ${end} 240Q${end+14} 248 ${end} 262Q54 274 -16 267Z`,url('disc'),'#99b5d0',1.4)+
   repeat(4,i=>line(`M-13 ${238+6*i}Q65 ${235+7*i} ${end} ${243+5*i}`,'#acc5df',1.4,'opacity=".46"'));
 }
 // Render the level bars behind the roots. In a projection, the pedicles
 // remain visible through the canal as landmarks rather than true sections.
 if(zones){
  const edges=[136,186,230,270,312,362];
  const bands=['Pedicular','Infrapedicular','Disc','Suprapedicular','Pedicular'];
  bands.forEach((name,i)=>{
   const y=edges[i],h=edges[i+1]-y,selected=i===2+direction||(!norm&&lateral&&i===1);
   const color=selected?(migrated?hot:discLine):'#aeb8da';
   if(selected)out+=path(`M-385 ${y+2}H210V${y+h-2}H-385Z`,color,'none',0,'opacity=".12"');
   out+=line(`M-206 ${y+5}v${h-10}`,color,selected?4:2);
   out+=txt(-220,y+h/2,name,color,size,'end');
  });
  for(const y of edges)out+=line(`M-387 ${y}H211`,'#e1d8ff',1.3,'stroke-dasharray="5 6" opacity=".66"');
  if(labels)out+=txt(-96,251,level,'#151b29',compact?24:20);
 }else if(labels){
  out+=callout(-1,250,-119,250,level,discLine,compact);
 }
 const fraction=norm?0:(p.size??75)/100, breadth=Math.sqrt(fraction);
 const canal=impact(p,'canal',p.s),desc=impact(p,down,p.s),exit=impact(p,ex,p.s);
 const force=central?canal:lateral?exit:desc;
 // Keep the projected dome beside the same root as the axial and 3D models.
 // A smaller disc can occupy the gap without touching the root.
 const gap=central?13:lateral?(z===3?15:10):10;
 const growth=central?(migrated?29:38):lateral?(z===3?31:40):migrated?26:38;
 const reach=force.grade?Math.max(gap,growth*fraction):Math.min(gap-.5,growth*fraction);
 const tip=z===3?136:75,base=z===3?243:235;
 const width=(extrusion?21:18)*breadth;
 let nerves='',notes='',exiting='';
 if(central){
  const Y=center;
  const dist=Math.max(0,reach-6);
  // Thecal sac indentation precedes displacement of the enclosed roots.
  const vertical=(x,bend)=>`M${x} 34V${Y-74}C${x} ${Y-35} ${x+bend} ${Y-31} ${x+bend} ${Y}C${x+bend} ${Y+31} ${x} ${Y+32} ${x} ${Y+79}`;
  const caudal=sacral?'Q32 442 112 497Q159 509 134 469Q89 397 84 343':'V514H84';
  out+=path(vertical(6,dist)+caudal+'V34Z',url('csf'),'#789cb3',2.5);
  const bend=Math.max(0,reach-gap);
  nerves+=repeat(6,i=>{
   const x=16+i*12,dx=bend*(1-i*.17);
   const curve=sacral?`Q${x+11} 428 ${109+i*4} ${494-i*6}`:'V512';
   const d=vertical(x,dx)+curve;
   return i===0?swollenCable(d,5.5,[x+dx,Y],canal,blind):cable(d,4.6);
  });
  if(high){
   // The conus position varies. This example tapers near the L1–L2 disc.
   const shift=direction<0?dist*.68:direction===0?dist*.5:0;
   nerves+=path(`M20 34H70V135Q71 187 ${47+shift} 250Q${20+shift} 186 20 135Z`,url('cord'),'#ebcfa6',2);
   nerves+=line(`M30 36V132Q31 193 ${47+shift} 238`,'#fff1bd',2.6,'opacity=".5"');
  }
  if(display)notes+=callout(1,121,high?46:51,134,high?'Conus':'Cauda equina',butter,compact);
 }else{
  const bend=18+(desc.grade?Math.max(0,reach-10)-5*desc.squeeze:0);
  const stem=`M18 34V${center-72}C18 ${center-34} ${bend} ${center-33} ${bend} ${center}C${bend} ${center+32} 16 ${center+36} 18 344`;
  const lowerPath=sacral?'C20 371 35 383 60 387Q98 395 175 423':'C20 384 55 391 85 394Q125 399 193 422';
  nerves+=swollenCable(stem+lowerPath,15,[bend,center],desc,blind);
  // The exiting root arches over the lateral annulus. A cranial fragment
  // can also reach this root in the infrapedicular region.
  const lift=lateral?Math.max(0,reach-gap)-5*exit.squeeze:0;
  const contactY=base-gap-8-lift;
  const cranial=direction===-1;
  const turn=cranial?40+exit.push*11:40;
  const exitStart=`M40 34C40 118 ${turn} 158 ${turn} 196`;
  const through=cranial?
   `C${turn} 217 89 221 136 228Q166 233 195 252`:
   z===3?`C60 216 104 ${contactY-4} 136 ${contactY}Q166 ${contactY+3} 195 252`:
   `C46 208 59 ${contactY-2} 75 ${contactY}C112 ${contactY+4} 166 ${235-lift*.5} 195 252`;
  exiting=swollenCable(exitStart+through,15,cranial?[turn,196]:[tip,contactY],exit,blind);
  if(display){
   const exitLabelY=cranial?243:z===3?239-lift*.47:242-lift*.26;
   notes+=callout(1,133,179,exitLabelY,ex+' exiting',butter,compact);
   notes+=callout(1,461,20,351,down+' descending',butter,compact);
  }
 }
 if(!norm){
  // A protrusion has a broad base. An extrusion has a narrow attachment
  // and a wider dome. Both profiles end exactly at the selected reach.
  const broad='M-.32 -1C.43 -1 1 -.72 1 0C1 .72 .43 1 -.32 1Z';
  const narrow='M-.32 -.33H.2C.39 -1.46 1 -1.03 1 0C1 1.03 .39 1.46 .2 .33H-.32Z';
  const shape=extrusion?narrow:broad;
  const tissue=d=>path(d,'#ec813d','#ffa875',1,'vector-effect="non-scaling-stroke"')+path(d,url('lesion'));
  let ax,ay;
  if(migrated){
   const top=!central&&direction===-1;
   const lobe=top?Math.min(32,fraction*97)+exit.push*11+exit.squeeze*5:reach;
   const shape=`M-9 ${-6*breadth}Q4 ${-8*breadth} ${reach*.28} 18C${reach*.3} 27 ${reach} ${42-width} ${reach} 42Q${reach} ${42+width} ${reach*.47} ${42+width*.95}Q1 ${42+width*.84} 1 42L1 20Q1 ${7*breadth} -9 ${6*breadth}Z`;
   out+=group(tissue(shape),`translate(0 250) scale(1 ${direction})`);
   if(top){
    // The cranial shoulder crosses in front of the descending root in
    // this oblique projection and lies deep to the exiting root.
    const h=8*breadth;
    nerves+=path(`M${reach*.44} 202Q${lobe} ${196+h*.56} ${lobe} 196Q${lobe} ${196-h*1.4} ${reach*.48} ${196-h*.7}Q1 193 ${reach*.44} 202Z`,url('lesion'),'#ffac74',.85);
   }
   ax=reach*.55;ay=center;
  }else{
   const transform=lateral?`translate(${tip} ${base}) rotate(-90)`:'translate(0 250)';
   out+=group(tissue(shape)+el(.54,0,.36,.56,url('lesionCore')),`${transform} scale(${reach} ${width})`);
   ax=lateral?tip:reach*.54;ay=lateral?base-reach*.54:center;
  }
  if(labels){
   const label=migrated?'Migrated disc':extrusion?'Extrusion':'Protrusion';
   notes+=callout(1,migrated?center+63:304,ax,ay,label,hot,compact);
  }
 }
 out+=nerves+exiting+notes;
 const side=central?p.centralSide:p.s;
 const view=side===1?'Left':side===-1?'Right':'Midline';
 return out+txt(-296,53,'Anterior',pale,size)+txt(294,53,'Posterior',pale,size)+txt(-296,493,view,pale,size);
}

