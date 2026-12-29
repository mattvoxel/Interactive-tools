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

function lumbarAxial(p){
 const {z,ex,down,norm,labels,blind,high,compact}=p;
 const side=z?p.s:p.centralSide||0, s=side||1;
 const migrated=!!p.migration&&p.migration!=='none';
 const central=!migrated&&!norm&&z===0;
 const extruded=p.morph==='extrusion';
 const [x,y,depth,angle,width]=[
  side?[39,266,41,-6,65]:[0,264,44,0,76],
  [99,267,31,0,53],[155,245,25,-28,58],[204,205,37,-56,61]
 ][z];
 // The medial facet margin falls at x = 76, just medial to the
 // descending root and medial to the projected pedicle.
 let out=group(arch(false,false),'translate(0 10) scale(.85 1)');
 out+=group(sac(false,central&&!side,high),'scale(.85 1)');
 out+=both(k=>{
  const affected=!norm&&!migrated&&side===k,sub=affected&&z===1;
  const foram=affected&&z===2,far=affected&&z===3;
  const fiber=foram?'M124 260C149 249 157 263 184 236Q217 205 269 164':
   far?'M124 260C153 237 159 221 198 215Q224 211 269 164':
   'M124 260C151 246 155 226 181 212Q226 194 269 164';
  return cable(fiber,17,foram||far)+nerveEnd(99,sub?275:256,sub?14:11,sub?8:12,sub);
 });
 out+=disc(false);
 if(p.zones)out+=lumbarZones(p,side);
 // A migrated fragment is localized in the longitudinal view. Mark
 // only the origin here to avoid suggesting contact at the disc level.
 const theta=angle*Math.PI/180;
 const originX=s*(x+depth*Math.sin(theta)),originY=y-depth*Math.cos(theta);
 if(!norm&&migrated){
  out+=group(path('M-16 -24Q0 -33 16 -24L10 3Q0 12 -10 3Z',url('lesion'))+
   el(0,0,8,6,url('lesionCore'),'#fbb5a9',1.3),`translate(${originX} ${originY}) rotate(${s*angle})`);
 }else if(!norm){
  out+=group(lumbarFragment(x,y,depth,angle,width,extruded),`scale(${s} 1)`);
  out+=target(s*x,y,z===0?25:21);
 }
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
   if(z&&!norm&&!migrated)out+=lab(s,343,s*x,y+8,z===1?down+' descending':ex+' exiting',butter);
   if(!compact||!z)out+=lab(s,compact?358:400,s*(high?9:34),high?(central&&!side?292:285):318,high?'Conus':'Thecal sac',ice);
  }
  if(!norm&&migrated)out+=lab(s,113,originX,originY,'Origin',hot);
  else if(!norm)out+=lab(s,113,s*(x-(z>1?10:0)),y-(z>1?14:19),extruded?'Extrusion':'Protrusion',hot);
 }
 return out+txt(-375,259,'R','#999fad',compact?26:18)+txt(375,259,'L','#999fad',compact?26:18)+txt(0,16,'A','#989fb3',compact?20:15)+txt(0,535,'P','#989fb3',compact?20:15);
}

