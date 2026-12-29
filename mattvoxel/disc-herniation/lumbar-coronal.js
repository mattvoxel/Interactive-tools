
// Anterior coronal projection. Positive x is patient left, as on the axial map.
function lumbarCoronal(p){
 const {level,ex,down,s,z,centralSide,norm,morph,migration,compact,labels,blind,high}=p;
 const [,lower]=level.split('–'),sacral=lower==='S1',mid=!z&&!centralSide;
 const migrated=!norm&&migration!=='none',y=migrated?(migration==='cranial'?208:292):250;
 const x=z?s*[0,99,155,204][z]:39*centralSide;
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
 if(high)out+=path('M-38 56H38Q43 195 0 268Q-43 195-38 56Z',url('cord'),'#f4d797',2);
 out+=both(k=>{
  const active=k===s&&!norm&&!migrated;
  const recess=active&&z===1,foram=active&&z===2,far=active&&z===3;
  let threads=repeat(6,i=>line(`M${10+i*13} ${high?245-i*21:56}Q${16+i*10} 312 ${4+i*4} 498`,'#f3d78d',2.6,'opacity=".73"'));
  const exit=`M62 67C67 171 89 184 128 202 Q158 ${foram?222:207} 182 ${foram?246:225}T270 ${far?322:289}`;
  const low=sacral?'C96 365 108 385 123 394Q158 420 220 449':'C96 365 194 350 259 429';
  const descend=`M44 ${high?168:60}Q55 183 86 222C${recess?140:104} 249 98 277 98 306`+low;
  return threads+cable(exit,16,foram||far)+cable(descend,15,recess);
 });
 if(p.zones){
  const left=[-76,76,126,183][z],right=[76,126,183,269][z];
  const extent=z?s:centralSide||1,lo=!z&&centralSide?0:left;
  const edges=[136,186,230,270,312,362],band=y===208?1:y===292?3:2;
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
  const shape=morph==='extrusion'?'M-9 14Q-6 9 -15 7C-36 -16 28 -26 20 2Q16 10 9 11L9 14Z':'M-27 6C-26 -16 18 -21 26 2Q31 14 2 14Q-19 15 -27 6Z';
  if(migrated)out+=line(`M${x} 250Q${x+7*s} ${(250+y)/2} ${x} ${y}`,'#f96c60',14);
  out+=group(path(shape,url('lesion'),'#ff9682',1.4)+el(0,0,15,9,url('lesionCore')),`translate(${x} ${y}) scale(1 ${migration==='caudal'?-1:1})`,'opacity=".78"');
  if(!migrated)out+=target(x,y,25);
 }
 if(labels){
  const lab=(k,yy,xx,py,label,col)=>callout(k,yy,xx,py,label,col,compact);
  const side=mid?1:z?s:centralSide;
  if(!blind){
   out+=lab(-side,212,-side*156,214,ex+' exiting',butter);
   out+=lab(-side,349,-side*98,305,down+' descending',butter);
   if(z&&!norm&&!migrated)out+=lab(side,358,side*(z===1?98:243),z===1?299:z===3?294:280,z===1?down+' descending':ex+' exiting',butter);
   if(!compact)out+=lab(-side,99,-side*154,162,'Pedicle','#f5e4ca');
  }
  if(!norm)out+=lab(side,133,x,y-6,migrated?'Migration':morph==='extrusion'?'Extrusion':'Protrusion',hot);
  out+=lab(-side,307,-side*122,250,level,'#daeaff');
 }
 return out+txt(-357,37,'R','#bdc2d2',f+4)+txt(357,37,'L','#bdc2d2',f+4);
}

