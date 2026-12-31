// Original teaching illustration. Sensory landmarks follow ASIA's ISNCSCI
// key sensory points, with approximate overlapping distributions simplified
// to borders. Root sides refer to the patient in both projections.
(() => {
  let sequence = 0;
  const segmentColors = {C:'#8292ad', T:'#6c809e', L:'#8c99b6', S:'#7784a2'};
  const halfOutline = back =>
    'M0 0C10 0 16 6 16 16L15.6 21C19 19 18.2 28 15.2 29C14 33 12.8 35 11 36L11 43Q11 46 15 47L29 51C40 52 45 55 47 65Q49 73 48 81Q51 91 51 100L54 113C56 118 61 123 63 131Q65 143 71 158L74 164Q79 169 81 173L90 182Q91 185 88 185L81 180Q79 178 79 181L82 196Q82 199 79 198L75 186L77 202Q76 205 74 203L70.8 187L71 201Q70 204 68 202L66.8 187L65.4 197Q63 199 62.2 196L62.5 181Q61 173 62 166L59 159Q47 144 43 131L40 121Q37 116 36 105L33 91Q32 111 28 122Q25 128 28 138L34 159Q38 171 37 190Q36 214 31 232L27 251C26 258 29 262 27 273Q31 290 27 307L23.5 333Q23.5 337 25 341L24.5 345' +
    (back ? 'Q31 351 33 357Q34 361 27 361Q23 366 15 365Q10 365 10 359L11 346' :
     'L31 355Q34 360 30 362L19 366C13 367 9 365 10 360L11 346') +
    'C8 343 12 338 11 332L7 314Q1 296 5 281Q7 273 5.5 269Q4 260 6 251L4 239C2 225 0 218 1 202Q1 188 0 186Z';

  function hemibody(back, rightHalf, id, active) {
    const side = back===rightHalf ? 'R':'L';
    const key = id+(back?'p':'a')+side;
    const shape = halfOutline(back);
    const areas = [];
    const region = (root, d) => {
      const on = active.has(side+root);
      const fill = on ? 'url(#'+id+'hot)' : segmentColors[root[0]] || '#66738c';
      areas.push(`<path d="${d}" data-root="${root}" data-side="${side}" fill="${fill}" stroke="${on?'#ffc39d':'#445370'}" stroke-width="${on?1.05:.78}"/>`);
    };
    // Occlusion order follows the silhouette. The lateral arm is drawn last.
    region('C2','M-1 -1H25V46H-1Z');
    if(!back)region('V','M-1 -1H20L15 20Q15 30 11 35Q6 42 -1 42Z');
    region('C3',back?'M-1 30Q9 34 16 28L27 55H-1Z':'M-1 43Q9 42 14 34L27 55H-1Z');
    region('C4',back?'M-1 44C8 40 16 49 32 51L47 52V80H-1Z':'M-1 54C10 55 15 48 25 49H48V80H-1Z');
    // Curved thoracic bands, including xiphoid (T6) and umbilicus (T10).
    const bands = back ?
      [54,61,69,77,85,93,101,109,117,125,133,141] :
      [65,71,77,83,89,96,103,110,118,126,136,149];
    for(let i=0;i<bands.length;i++) {
      const y=bands[i], yn=bands[i+1]||(back?147:161);
      const border=(h,n,forward)=>{
        const lateral = back ? h+10-(n*.62) : h-4-Math.max(0,n-7)*2.2;
        const end = 34;
        const c1=back?h+1:h+1.4, c2=back?lateral-2:lateral-3;
        return forward ? `M0 ${h}C10 ${c1} 25 ${c2} ${end} ${lateral}` :
          `L${end} ${lateral}C25 ${c2} 10 ${c1} 0 ${h}Z`;
      };
      region('T'+(i+1),border(y,i,true)+border(yn,i+1,false));
    }
    if(!back){
      // Groin to anterior thigh. The medial femoral condyle falls in L3.
      region('L1','M0 161C10 162.4 25 143 34 146L41 166Q13 179 0 205Z');
      region('L2','M0 190C7 181 22 165 39 156V245H0Z');
      region('S3','M0 183L5 177Q10 182 0 193Z');
      region('S2','M0 193Q6 207 5 226L0 233Z');
      region('L3','M40 177C27 187 23 205 14 221Q9 233 0 235V287H36Z');
      region('L4','M39 206C27 225 23 243 15 256Q8 271 0 274V372H39Z');
      region('L5','M35 240C24 255 21 273 16 290Q12 307 15 327L16 346C16 354 13 358 8 361V370H40Z');
      region('S1','M32 263C24 281 24 298 22 319Q18 342 24 353L27 365H40Z');
    }else{
      // Posterolateral thigh and calf. The S2 stripe crosses the popliteal fossa.
      region('L1','M0 147C10 148 25 149 34 147L40 156L0 157Z');
      region('L2','M0 153C16 152 26 155 40 151L40 190H0Z');
      region('L3','M0 157C15 156 30 160 39 156L40 207H0Z');
      region('L4','M0 161C11 158 31 164 40 164V371H0Z');
      region('L5','M0 164C11 161 33 170 39 174L41 306L17 336L12 312L8 250Q6 231 0 219Z');
      region('S1','M0 166C11 164 22 170 28 184C30 197 25 222 24 238Q22 255 24 269Q27 286 28 310L25 337Q32 350 37 368H8L11 345Q6 313 9 289L6 257L0 216Z');
      region('S2','M0 167C12 165 20 178 19 190Q21 211 18 228L18 252Q19 266 17 280C16 297 13 309 10 311L0 280Z');
      region('S3','M0 168C13 167 19 184 15 195Q12 201 0 211Z');
      region('S4','M0 172C6 172 11 179 8 186Q6 191 0 193Z');
      region('S5','M0 176C6 177 6 185 0 187Z');
      // Medial calf and malleolus.
      region('L4','M0 254Q12 277 11 300Q10 319 14 339L14 347L5 352Z');
    }

    // Shoulder, forearm, and hand. Palm faces forward and thumb is lateral.
    region('C5',back?'M35 53Q28 61 30 76L33 92L43 129L60 121L54 52Z':
                     'M37 54Q30 59 31 74L33 93L43 129L60 121L55 50Z');
    region('T2',back?'M30 72C41 78 43 86 39 100L33 92Q33 84 30 80Z':
                     'M31 70Q39 74 40 90L35 103L33 90Q32 78 31 70Z');
    region('T1','M34 92Q39 86 40 85Q42 98 45 116L53 148L50 151L38 135Z');
    region('C6','M54 111C50 117 47 118 46 124L56 149L64 211H96V166L70 121Z');
    region('C7',back?'M42 75C40 85 39 94 40 105Q42 116 47 127Q56 150 65 174L66 209L73 209L72 182Q73 156 53 127C46 116 46 94 42 75Z':
                     'M47 117Q44 130 54 147L66 181L66 209L73 209L72 184C71 167 60 145 55 136Q50 127 47 117Z');
    region('C8','M42 115Q46 128 50 135C58 147 65 158 68 172L69 188L67 210H54L49 152L39 124Z');

    const contour = shape.slice(0,-1);
    const form = back ?
      'M0 43V147 M9 54Q21 56 26 63 M6 72Q13 80 14 93 M0 163Q7 157 19 161 M0 177Q2 199 26 191 M8 268Q17 273 25 268 M11 345Q16 349 24 345' :
      'M0 61Q8 56 23 57 M9 95Q22 98 30 90 M0 131H1 M3 260Q15 268 24 260 M11 346Q17 349 24 346 M17 359L18 366 M21 358L23 366 M25 358L27 364';
    return `<g transform="scale(${rightHalf?1:-1},1)" stroke-linejoin="round" stroke-linecap="round">
      <defs><clipPath id="${key}"><path d="${shape}"/></clipPath></defs>
      <g clip-path="url(#${key})">
        <path d="${shape}" fill="#73839e"/>
        ${areas.join('')}
        <path d="${shape}" fill="url(#${id}soft)"/>
        <path d="${form}" fill="none" stroke="#13233f" stroke-opacity=".33" stroke-width=".85"/>
      </g>
      <path d="${contour}" fill="none" stroke="#bfd1e6" stroke-width=".82" stroke-opacity=".83"/>
    </g>`;
  }

  window.dermatomeMap = function(affected=[]) {
    const id='dv'+(++sequence)+'_';
    const active=new Set(affected.map(a=>a.side+a.root));
    const figure=(back,y)=>{
      const mark=(s,at)=>{
        const lit=affected.some(a=>a.side===s);
        return `<text x="${at}" y="18" fill="${lit?'#ffab92':'#98a3bd'}" font-weight="700" font-size="15">${s}</text>`;
      };
      return `<g transform="translate(100 ${y})">
        <text x="0" y="18" fill="#e1e6f1" font-size="15" font-weight="600">${back?'Posterior':'Anterior'}</text>
        ${mark(back?'L':'R',-76)}${mark(back?'R':'L',76)}
        <g transform="translate(0 28)">${hemibody(back,false,id,active)}${hemibody(back,true,id,active)}</g>
      </g>`;
    };
    const roots=[...active].filter(v=>/^[RL][CLST]\d{1,2}$/.test(v))
      .map(v=>(v[0]==='R'?'right ':'left ')+v.slice(1)).join(', ');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 814" width="100%" style="display:block;height:auto" text-anchor="middle" font-family="Inter, system-ui, sans-serif" role="img" aria-label="Anterior and posterior dermatome map${roots?' showing '+roots:''}">
      <defs>
        <linearGradient id="${id}soft" x1="0%" y1="0%" x2="100%" y2="15%">
          <stop stop-color="#152c4d" stop-opacity=".16"/><stop offset=".26" stop-color="#ddecff" stop-opacity=".09"/><stop offset=".52" stop-color="#173251" stop-opacity=".1"/><stop offset=".77" stop-color="#e1eeff" stop-opacity=".08"/><stop offset="1" stop-color="#132643" stop-opacity=".17"/>
        </linearGradient>
        <linearGradient id="${id}hot" x1="0%" y1="0%" x2="55%" y2="100%">
          <stop stop-color="#ffae76"/><stop offset=".55" stop-color="#ff795d"/><stop offset="1" stop-color="#ff5c50"/>
        </linearGradient>
      </defs>
      ${figure(false,0)}
      <path d="M12 405H188" stroke="#41475e" stroke-width=".85"/>
      ${figure(true,412)}
    </svg>`;
  };
})();
