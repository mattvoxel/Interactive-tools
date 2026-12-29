
// Anterior coronal projection. Positive x is patient left, as on the axial map.
function lumbarCoronal(p){
 const {level,ex,down,s,z,centralSide,norm,morph,migration,compact,labels,blind,high}=p;
 const [,lower]=level.split('–'),sacral=lower==='S1',mid=!z&&!centralSide;
 const migrated=!norm&&migration!=='none',cranial=migrated&&migration==='cranial';
 const t=norm?0:(p.size??75)/100,scale=Math.pow(t,.76);
 const y=migrated?(cranial?208:292):z===2?232-6*t:z===3?259+2*Math.sin(Math.PI*t):250;
 const x=z?s*[0,cranial?102:(migrated?79:80)+6*t,155,186+18*Math.min(1,t/.53)][z]:46*centralSide;
 const canal=impact(p,'canal',1);
 const side=mid?1:z?s:centralSide;
 const rootTips={};
 const f=compact?23:17,lav='#d3baff';
 let out='';
 // Posterior vertebral margins and pedicles are projected at the same depth.
 const body='M-177 -54Q-105 -64 0 -56Q134 -61 177 -54Q189 -50 183 -25Q175 -5 184 35Q190 58 166 56Q0 49 -166 56Q-187 56 -183 35Q-175 2-183 -32Q-187 -49-177 -54Z';
 const joint='M-186 -15Q0 -25 186 -15Q198 -5 186 16Q0 24 -186 16Q-199 -5-186 -15Z';
 const plate=yy=>group(path(joint,url('disc'),'#9eafbe',2)+repeat(5,i=>line(`M-182 ${i*5-10}q182 ${i*2-5} 364 0`,'#d9ecff',1.2,'opacity=".38"')),`translate(0 ${yy})`);
 for(const cy of [174,326,478]){
  const sac=(sacral&&cy===326)||(lower==='L5'&&cy===478);
  const shape=sac?'M-170 -54Q0 -63 170 -54L230 -28Q252 -6 211 25Q149 60 106 159Q0 189 -106 159Q-149 60 -211 25Q-252 -6 -230 -28Z':body;
  out+=group(bone(shape,6)+both(()=>el(154,-12,27,26,'#362d28','#e9d7b5',5)+el(154,-12,22,21,url('marrow'))+el(154,-12,22,21,url('matrix'))+(sac?el(122,70,28,21,'#14131b','#dcc09c',4):'')),`translate(0 ${cy})`);
  if(sac)break;
 }
 out+=plate(98)+plate(250)+(sacral?'':plate(402));
 const sacD='M-83 56Q-95 206-71 363Q-63 457-23 500H23Q63 457 71 363Q95 206 83 56Z';
 out+=path(sacD,url('csf'),'#9ac8e7',2.6,'opacity=".93"');
 if(high){
  const shift=z?0:centralSide*canal.push*12;
  out+=path(`M-38 56H38Q43 195 ${-shift} ${268-canal.push*12}Q-43 195-38 56Z`,url('cord'),'#f4d797',2);
 }
 // Cubic interpolation keeps the neighboring segments tangent through the
 // focal bend. Both roots use the same contact state as the 3D model.
 function trace(points){
  let d='M'+points[0].join(' ');
  for(let i=1;i<points.length;i++){
   const a=points[Math.max(0,i-2)],b=points[i-1],c=points[i],e=points[Math.min(points.length-1,i+1)];
   d+='C'+b.map((v,j)=>v+(c[j]-a[j])/6).join(' ')+' '+c.map((v,j)=>v-(e[j]-b[j])/6).join(' ')+' '+c.join(' ');
  }
  return d;
 }
 const bell=(d,w)=>Math.exp(-.5*(d/w)**2);
 const nerves=both(k=>{
  const exiting=impact(p,ex,k),descending=impact(p,down,k);
  const exX=cranial?104:z===3?204:155;
  const downY=cranial?208:y;
  const through=[[62,67],[70,137],[85,174],[104,191],[128,202],[155,213],[182,226],[204,241],[234,261],[270,289]];
  const lower=[[40,high?165:60],[49,high?175:151],[61,187],[79,208],[94,228],[102,250],[103,272],[102,292],[101,309],[100,333]];
  const exit=through.map(([u,v])=>[u,v+exiting.push*(z===3?-15:-21)*bell(u-exX,26)]);
  const desc=lower.map(([u,v])=>[u+descending.push*(cranial&&z?-14:18)*bell(v-downY,23),v]);
  const exitSite=exit.find(pt=>pt[0]===exX),descSite=desc.find(pt=>pt[1]===downY)||desc[4];
  rootTips[k]={exit:exit[6],desc:desc[8],exitSite,descSite,exiting,descending};
  const low=sacral?'C100 363 108 385 123 394Q158 420 220 449':'C99 365 194 350 259 429';
  return swollenCable(trace(exit),16,exitSite,exiting,blind)+swollenCable(trace(desc)+low,15,descSite,descending,blind);
 });
 const threads=both(k=>repeat(6,i=>{
  const u=7+i*12,distance=Math.abs(k*u-x);
  const near=!z&&distance<18;
  const shift=z?0:canal.push*16*(k*u<x?-k:k)*bell(distance,26);
  const start=high?Math.min(229-i*18,y-22):56;
  const pt=[u+shift,y],begin=Math.max(start,y-60);
  const strand=`M${u} ${start}C${u} ${begin} ${pt[0]} ${y-19} ${pt[0]} ${y}C${pt[0]} ${y+31} ${u} ${y+36} ${4+i*4} 498`;
  return near?swollenCable(strand,5,pt,canal,blind):line(strand,'#f3d78d',2.6,'opacity=".73"');
 }));
 if(p.zones){
  const left=[-76,76,126,183][z],right=[76,126,183,269][z];
  const extent=z?s:centralSide||1,lo=!z&&centralSide?0:left;
  const edges=[136,186,230,270,312,362],band=migrated?(cranial?1:3):2;
  const shade=(a,b,w,h,col,alpha)=>`<rect x="${a}" y="${b}" width="${w}" height="${h}" fill="${col}" opacity="${alpha}"/>`;
  out+=(norm?'':group(shade(lo,49,right-lo,418,'#b08bff',.16),`scale(${extent} 1)`))+shade(-231,edges[band],462,edges[band+1]-edges[band],'#b9a0ff',.15);
  out+=both(()=>[76,126,183].map(xx=>line(`M${xx} 47V466`,'#d8cbff',1.6,'stroke-dasharray="5 6" opacity=".9"')).join(''));
  out+=line('M0 48V465','#ddd0ff',1.25,'stroke-dasharray="4 8" opacity=".65"');
  out+=edges.map(yy=>line(`M-231 ${yy}H231`,lav,1.3,'stroke-dasharray="5 6" opacity=".83"')).join('');
  for(const [i,label] of ['EFZ','FZ','SAZ','CCZ','SAZ','FZ','EFZ'].entries()){
   const xx=[-221,-154,-101,0,101,154,221][i];
   const on=!norm&&Math.abs(i-3)===z&&(!z||Math.sign(xx)===s);
   if(on)out+=`<rect x="${xx-28}" y="9" width="56" height="32" fill="#483968" rx="6"/>`;
   out+=txt(xx,26,label,on?'#faf6ff':lav,compact?21:16);
  }
  out+='<rect x="-128" y="500" width="256" height="37" rx="10" fill="#0f1019" opacity=".94"/>'+txt(0,519,`${['','Infrapedicular','Disc','Suprapedicular'][band]} level`,lav,f);
 }
 if(!norm){
  // Place the lesion behind the neural outlines so the focal change in
  // caliber remains visible even at maximum projected width.
  const shape=morph==='extrusion'?'M-9 14Q-6 9 -15 7C-36 -16 28 -26 20 2Q16 10 9 11L9 14Z':'M-27 6C-26 -16 18 -21 26 2Q31 14 2 14Q-19 15 -27 6Z';
  const {exitSite,descSite,exiting,descending}=rootTips[side];
  const extruded=morph==='extrusion';
  // In the projection the apex follows the displaced neural surface.
  // The other dimension grows continuously with fragment size.
  let width=scale*(z?1.15:centralSide?2.24:1.65),height=scale*1.54;
  if(z===1){
   const distance=Math.abs(descSite[0]-Math.abs(x));
   const reach=descending.grade?1:Math.min(1,t/(migrated?(cranial?.47:.4):.26));
   width=reach*(distance-7.5+4*descending.squeeze)/(extruded?19:25);
  }
  if(z>=2||(cranial&&z===1)){
   const distance=y-exitSite[1];
   const reach=exiting.grade?1:Math.min(1,t/(cranial?.36:z===3?.49:extruded?.23:.26));
   height=reach*(distance-7.5+4*exiting.squeeze)/(extruded?15:13);
  }
  if(migrated)out+=line(`M${x} 250Q${x+7*side} ${(250+y)/2} ${x} ${y}`,'#ed803d',14*scale);
  out+=group(path(shape,url('lesion'),'#ffb283',1.4)+el(0,0,15,9,url('lesionCore')),`translate(${x} ${y}) scale(${width} ${migration==='caudal'?-height:height})`);
 }
 out+=threads+nerves;
 if(labels){
  const lab=(k,yy,xx,py,label,col)=>callout(k,yy,xx,py,label,col,compact);
  if(!blind){
   for(const k of [-side,side]){
    const {exit,desc}=rootTips[k];
    out+=lab(k,210,k*exit[0],exit[1],ex+' exiting',butter);
    out+=lab(k,352,k*desc[0],desc[1],down+' descending',butter);
   }
   if(!compact)out+=lab(-side,99,-side*154,162,'Pedicle','#f5e4ca');
  }
  if(!norm)out+=lab(side,133,x,y-6*scale,migrated?'Migration':morph==='extrusion'?'Extrusion':'Protrusion',hot);
  out+=lab(-side,307,-side*122,250,level,'#daeaff');
 }
 return out+txt(-357,37,'R','#bdc2d2',f+4)+txt(357,37,'L','#bdc2d2',f+4);
}

