{
const D=JSON.parse(document.getElementById('data').textContent);
const nf=(v,dec=0)=>v==null?'–':v.toLocaleString('es-AR',{minimumFractionDigits:dec,maximumFractionDigits:dec}).replace('-','−');
const sg=v=>(v>0?'+':'')+nf(v,1);
const css=v=>getComputedStyle(document.documentElement).getPropertyValue(v).trim();
const mill=v=>v>=1e6?nf(v/1e6,1)+' M':v>=1000?nf(v/1000)+' mil':nf(v);
/* redibujar al cambiar tamaño o tema */
function vivo(el,draw){new ResizeObserver(draw).observe(el);matchMedia('(prefers-color-scheme: dark)').addEventListener('change',draw);
  new MutationObserver(draw).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});draw();return draw}
function tipAt(box,tip,html,x,y){tip.innerHTML=html;tip.style.display='block';const W=box.clientWidth,tw=tip.offsetWidth;
  let l=x+14;if(l+tw>W)l=x-tw-14;tip.style.left=Math.max(0,l)+'px';tip.style.top=Math.max(0,y-10)+'px'}
const P=D.deptos,G=D.geo;
const $=id=>document.getElementById(id);
const MILEI='#8F7BEA',KICILLOF='#F66C89';
/* diferencia entre las cifras ya redondeadas, para que cierre con lo que se lee */
const resta=q=>Math.round(q.m27*10)/10-Math.round(q.m23*10)/10;
const flip=r=>r[3]>50&&r[4]<=50;
const mediana=a=>{const b=[...a].sort((x,y)=>x-y),n=b.length;return n?(b[(n-1)>>1]+b[n>>1])/2:null};
const gente=v=>v>=1e6?[nf(v/1e6,1),'millones']:v>=1000?[nf(v/1000),'mil']:[nf(v),''];
const dep=n=>nf(n)+(n===1?' departamento':' departamentos');
/* lugar elegido ('' es todo el país) y sus cuentas: todos los KPI salen de acá */
let lugar='';const redibujar=[];
const cuentas=()=>{const R=Object.values(P).filter(r=>!lugar||r[1]===lugar),F=R.filter(flip),suma=a=>a.reduce((t,r)=>t+r[2],0);
  const p=lugar?D.prov.find(q=>q[0]===lugar):[0,D.pais.m23,D.pais.m27];
  return {R,F,n:R.length,g23:R.filter(r=>r[3]>50).length,g27:R.filter(r=>r[4]>50).length,m23:p[1],m27:p[2],el:suma(R),elF:suma(F),
    med:mediana(R.map(r=>r[4]-r[3])),f23:mediana(F.map(r=>r[3])),f27:mediana(F.map(r=>r[4]))}};
const kpi=(id,h,v,c)=>{$(id+'h').textContent=h;$(id).innerHTML=v;$(id+'c').textContent=c};
const un=(v,u)=>`${v}<span class="u"> ${u}</span>`;
function elegir(l){lugar=l;$('lugar').value=l;panel();redibujar.forEach(f=>f())}

/* 2. mapa */
const BINS={m:[[40,'--ki3'],[45,'--ki2'],[50,'--ki1'],[55,'--mi1'],[60,'--mi2'],[Infinity,'--mi3']],
  d:[[-9,'--ki3'],[-6,'--ki2'],[-3,'--ki1'],[0,'--mid'],[Infinity,'--mi1']]};
const LAB={m:['menos de 40','40 a 45','45 a 50','50 a 55','55 a 60','60 o más'],d:['−9 o más','−9 a −6','−6 a −3','−3 a 0','sube']};
let modo='m27';
const valor=r=>modo==='m27'?r[4]:modo==='m23'?r[3]:r[4]-r[3];
const color=v=>{const b=BINS[modo==='dif'?'d':'m'];return css(b.find(x=>v<x[0])[1])};
/* el mapa viaja del país a la provincia: 280 ms, se puede interrumpir y no se mueve con movimiento reducido */
function encuadre(sv){let hoy=null,meta='',id=0;return caja=>{const clave=caja.map(v=>v.toFixed(1)).join(' ');if(clave===meta)return;meta=clave;cancelAnimationFrame(id);
  const pone=c=>{hoy=c;sv.setAttribute('viewBox',c.join(' '))};
  if(!hoy||matchMedia('(prefers-reduced-motion: reduce)').matches)return pone(caja);
  const de=hoy,t0=performance.now(),paso=t=>{const x=Math.min(1,Math.max(0,(t-t0)/280)),e=x<.5?4*x**3:1-(2-2*x)**3/2;
    pone(caja.map((v,i)=>x===1?v:de[i]+(v-de[i])*e));if(x<1)id=requestAnimationFrame(paso)};
  id=requestAnimationFrame(paso)}}
function mapa(id,paths,H,W,acerca){
  const box=$(id),sv=box.querySelector('svg'),tip=box.querySelector('.tip');
  sv.setAttribute('viewBox',`0 0 ${W} ${H}`);
  sv.innerHTML=Object.entries(paths).map(([c,d])=>`<path class="d" data-c="${c}" d="${d}"/>`).join('');
  const ps=[...sv.querySelectorAll('path')],encuadrar=encuadre(sv);
  const paint=()=>{const na=css('--na');ps.forEach(p=>{const r=P[p.dataset.c],f=!!r&&modo!=='m23'&&flip(r);
    p.setAttribute('fill',r?color(valor(r)):na);p.classList.toggle('flip',f);
    p.classList.toggle('fuera',acerca&&!!lugar&&(!r||r[1]!==lugar));
    if(f)p.parentNode.appendChild(p)});
    if(!acerca||!sv.clientWidth)return;
    /* con una provincia elegida, el mapa se acerca a ella */
    const bs=ps.filter(p=>!lugar||P[p.dataset.c]?.[1]===lugar).map(p=>p.getBBox());
    let x0=Math.min(...bs.map(b=>b.x)),y0=Math.min(...bs.map(b=>b.y)),w=Math.max(...bs.map(b=>b.x+b.width))-x0,h=Math.max(...bs.map(b=>b.y+b.height))-y0;
    const L=Math.max(w,h),pad=!lugar?2:lugar==='CABA'?L*.12:Math.max(6,(45-L)/2,L*.06);
    encuadrar([x0-pad,y0-pad,w+2*pad,h+2*pad])};
  sv.addEventListener('pointermove',ev=>{const p=ev.target.closest('path');if(!p){tip.style.display='none';return}
    const r=P[p.dataset.c],b=box.getBoundingClientRect();
    const html=r?`<b>${r[0]} · ${r[1]}</b><div>Milei 2023: ${nf(r[3],1)}%</div><div>Milei 2027: ${nf(r[4],1)}% (${sg(r[4]-r[3])})</div><div>Intervalo del 95%: ${nf(r[9],0)}% a ${nf(r[10],0)}%</div><div style="color:var(--ink2)">${nf(r[2])} electores</div>${flip(r)?'<div><b style="display:inline">Pasaría a Kicillof</b></div>':''}`
      :p.dataset.c==='94999'?'<b>Islas Malvinas</b><div style="color:var(--ink2)">sin dato electoral</div>'
      :'<b>Sin dato</b><div style="color:var(--ink2)">datos incompletos en alguna elección</div>';
    tipAt(box,tip,html,ev.clientX-b.left,ev.clientY-b.top)});
  sv.addEventListener('pointerleave',()=>tip.style.display='none');
  sv.addEventListener('click',ev=>{const r=P[ev.target.closest('path')?.dataset.c];if(!r)return;tip.style.display='none';elegir(r[1]===lugar?'':r[1])});
  return paint}
const pintores=[mapa('mapa',G.main,G.H,420,true)];
/* cuánto pesa cada lugar: su diferencia de votos por su parte del padrón, en puntos del total (los puntos de todos suman el resultado) */
{const box=$('peso'),sv=box.querySelector('svg'),tip=box.querySelector('.tip'),TOPE=12;let filas=[];
 const dibujar=()=>{const q=cuentas(),riv=modo==='m23'?'Massa':'Kicillof',k={};
  q.R.forEach(r=>{const n=lugar?r[0]:r[1],o=k[n]??={n,el:0,a:0,b:0,x:0};o.el+=r[2];o.a+=r[2]*r[3];o.b+=r[2]*r[4]});
  const T=Object.values(k);T.forEach(o=>{o.a/=o.el;o.b/=o.el;const d=v=>2*v-100;o.x=(modo==='m27'?d(o.b):modo==='m23'?d(o.a):2*(o.b-o.a))*o.el/q.el});
  T.sort((a,b)=>Math.abs(b.x)-Math.abs(a.x));const corta=T.length>TOPE+1,resto=corta?T.slice(TOPE):[];
  filas=(corta?T.slice(0,TOPE):T.slice()).sort((a,b)=>b.x-a.x);
  const cosa=lugar==='CABA'?['comuna','Las otras']:lugar?['departamento','Los otros']:['provincia','Las otras'];
  if(corta)filas.push({n:`${cosa[1]} ${resto.length}`,x:resto.reduce((t,o)=>t+o.x,0),otros:true});
  const la=n=>n.replace(/^Comuna/,'la Comuna'),M=T.filter(o=>o.x>0)[0],K=T.filter(o=>o.x<0)[0],gana=q.m27>50?['Milei',M]:['Kicillof',K],gano=q.m23>50?['Milei',M]:['Massa',K];
  $('tPeso').textContent=lugar?(modo==='dif'?(K?`Milei pierde más ventaja en ${la(K.n)}`:'Milei no pierde ventaja en ningún lugar'):modo==='m27'?`${gana[0]} saca más ventaja en ${la(gana[1].n)}`:`${gano[0]} sacó más ventaja en ${la(gano[1].n)}`)
   :{m27:'Córdoba, Mendoza y Santa Fe compensan la ventaja de Kicillof en Buenos Aires',m23:'Córdoba y Santa Fe le dieron a Milei más de la mitad de su ventaja',dif:'Casi un tercio de la ventaja que pierde Milei está en la provincia de Buenos Aires'}[modo];
  $('subPeso').textContent=(modo==='dif'?`Cuántos puntos de ventaja pierde o gana Milei por cada ${cosa[0]} en el resultado ${lugar?'de '+lugar:'del país'}.`:`Cuántos puntos suma cada ${cosa[0]} en el resultado ${lugar?'de '+lugar:'del país'}. Cuenta cómo vota y cuántos electores tiene.`);
  const r1=v=>Math.round(v*10)/10,f27=r1(2*r1(q.m27)-100),f23=r1(2*r1(q.m23)-100),por=(v,g,p)=>v===0?'empatan':`${v>0?'Milei':riv} ${g} por ${nf(Math.abs(v),1)} ${p}`;
  $('pePeso').textContent=modo==='dif'?`Todo sumado, la diferencia de Milei pasa de ${nf(f23,1)} a ${nf(f27,1)} puntos.`:`Todo sumado, ${por(modo==='m27'?f27:f23,modo==='m27'?'gana':'ganó','puntos')}.`;
  const W=sv.clientWidth,H=sv.clientHeight;if(!W)return;
  const m={l:Math.min(142,W*.38),r:8,t:modo==='dif'?4:24,b:4},xs=filas.map(o=>o.x),lo=Math.min(0,...xs),hi=Math.max(0,...xs),hN=lo<0?42:0,hP=hi>0?42:0;
  const X=v=>m.l+hN+(v-lo)/(hi-lo||1)*(W-m.l-m.r-hN-hP),rh=Math.min(38,(H-m.t-m.b)/filas.length),fin=m.t+rh*filas.length;let g='';
  if(modo!=='dif')g+=`<text x="${X(0)-7}" y="13" text-anchor="end" font-size="12" fill="${css('--mute')}">${lo<0?riv:''}</text><text x="${X(0)+7}" y="13" font-size="12" fill="${css('--mute')}">${hi>0?'Milei':''}</text>`;
  const corto=(s,n)=>s.length>n?s.slice(0,n-1).trimEnd()+'…':s;
  filas.forEach((o,i)=>{const y=m.t+rh*(i+.5),a=X(Math.min(o.x,0)),z=X(Math.max(o.x,0)),h=Math.min(16,rh*.62),neg=o.x<0;
   g+=`<g data-i="${i}"${o.otros?'':' style="cursor:pointer"'}><rect class="fd" x="0" y="${y-rh/2}" width="${W}" height="${rh}" rx="4" fill="transparent"/><text class="rl" x="${m.l-8}" y="${y+4}" text-anchor="end" font-size="13" fill="${css(o.otros?'--mute':'--ink')}">${corto(o.n,Math.floor(m.l/6.6))}</text>
    <rect x="${a}" y="${y-h/2}" width="${Math.max(z-a,1)}" height="${h}" rx="2" fill="${o.otros?'#B9C4CC':neg?KICILLOF:MILEI}"/><text x="${neg?a-6:z+6}" y="${y+4}" text-anchor="${neg?'end':'start'}" font-size="12" font-weight="500" fill="${css('--ink')}">${modo==='dif'?sg(o.x):nf(Math.abs(o.x),1)}</text></g>`});
  g+=`<line x1="${X(0)}" x2="${X(0)}" y1="${m.t}" y2="${fin}" stroke="${css('--ink2')}"/>`;sv.innerHTML=g};
 /* al pasar por una barra, el lugar se marca en el mapa */
 const marcar=o=>$('mapa').querySelectorAll('path.d').forEach(p=>{const r=P[p.dataset.c];p.classList.toggle('luz',!!o&&!!r&&(lugar?r[1]===lugar&&r[0]===o.n:r[1]===o.n))});
 let ult=null;const fuera=()=>{tip.style.display='none';if(ult!==null){ult=null;marcar(null);sv.querySelectorAll('.fd').forEach(f=>f.setAttribute('fill','transparent'))}};
 sv.addEventListener('pointermove',ev=>{const g=ev.target.closest('g[data-i]'),o=g&&filas[+g.dataset.i];if(!o||o.otros)return fuera();
  if(ult!==o){fuera();ult=o;marcar(o);g.querySelector('.fd').setAttribute('fill',css('--sel'))}
  const b=box.getBoundingClientRect();tipAt(box,tip,`<b>${o.n}</b><div>Milei 2023: ${nf(o.a,1)}%</div><div>Milei 2027: ${nf(o.b,1)}%</div><div style="color:var(--ink2)">${nf(o.el)} electores</div>`,ev.clientX-b.left,ev.clientY-b.top)});
 sv.addEventListener('pointerleave',fuera);
 sv.addEventListener('click',ev=>{const g=ev.target.closest('g[data-i]'),o=g&&filas[+g.dataset.i];if(!o||o.otros||lugar)return;fuera();elegir(o.n)});
 pintores.push(dibujar);new ResizeObserver(dibujar).observe(sv);}
const escala=()=>{const k=modo==='dif'?'d':'m';
  $('escala').innerHTML=`<span>${modo==='dif'?'Cambio de Milei, en puntos':'% de votos para Milei'}</span><span class="bar">${BINS[k].map((b,i)=>`<i style="background:var(${b[1]})" title="${LAB[k][i]}"></i>`).join('')}</span><span class="ext">${modo==='dif'?`<span>${LAB.d[0]}</span><span>${LAB.d[4]}</span>`:'<span>Kicillof</span><span>50</span><span>Milei</span>'.replace('Kicillof',modo==='m23'?'Massa':'Kicillof')}</span>${modo!=='m23'?'<span class="flipkey"><b></b>Pasaría de Milei a Kicillof</span>':''}<span class="flipkey"><b style="border:0;background:var(--na)"></b>Sin dato</span>`;
  const q=cuentas(),en=lugar?`En ${lugar}, `:'';
  $('tMapa').textContent=modo==='m27'?(lugar?`${en}Milei ganaría en ${q.g27} de ${dep(q.n)}`:'Milei conserva el centro del país y Cuyo; Kicillof gana la provincia de Buenos Aires, el noreste y casi todo el noroeste')
    :modo==='m23'?`${lugar?en+'Milei':'Milei'} ganó en ${q.g23} de ${dep(q.n)} en 2023`
    :lugar?`${en}Milei pasaría de ${nf(q.m23,1)}% a ${nf(q.m27,1)}%`:'El modelo le resta votos a Milei casi en todas partes';
  $('subMapa').textContent=(modo==='m27'?'% de votos para Milei en el balotaje 2027 proyectado. Con borde oscuro, los departamentos que pasarían a Kicillof.'
    :modo==='m23'?'% de votos para Milei en el balotaje de 2023, resultado real.'
    :'Proyección de 2027 menos resultado de 2023, en puntos. Con borde oscuro, los departamentos que pasarían a Kicillof.')+(lugar?' Tocá la provincia para volver al país.':' Tocá una provincia para acercarte.');
  const e=gente(q.elF);
  const d=lugar||'el país',real=modo==='m23';
  if(real)kpi('m1','Departamentos donde ganó Massa',un(q.n-q.g23,'de '+q.n),`Milei ganó en ${q.g23}`);
  else kpi('m1','Departamentos donde ganaría Kicillof',un(q.n-q.g27,'de '+q.n),`Milei, en ${q.g27}, y en 2023 en ${q.g23}`);
  if(real)kpi('m2',`Voto a Milei en ${d}, 2023`,nf(q.m23,1)+'%',`${nf(q.m27,1)}% en 2027, según el modelo`);
  else kpi('m2',`Voto a Milei en ${d}, 2027`,nf(q.m27,1)+'%',`${nf(q.m23,1)}% en 2023`);
  kpi('m3','Pasarían de Milei a Kicillof',nf(q.F.length),`${e.filter(Boolean).join(' ')}${e[1]==='millones'?' de':''} electores`);
  kpi('m4','Cambio de Milei en el departamento mediano',un(sg(q.med),'puntos'),'2027 frente a 2023')};
const pintar=()=>{escala();pintores.forEach(f=>f())};
$('segMapa').onclick=ev=>{const b=ev.target.closest('button');if(!b)return;modo=b.dataset.m;
  [...b.parentNode.children].forEach(x=>x.setAttribute('aria-pressed',x===b));pintar()};
redibujar.push(pintar);vivo($('mapa'),pintar);

/* 3. sankey 2023 → 2027 */
{const box=document.getElementById('sankey'),sv=box.querySelector('svg'),tip=box.querySelector('.tip');let u='el';
 const draw=()=>{const q=cuentas(),F=[];
   [['Milei',1],['Massa',0]].forEach(([de,a])=>[['Milei',1],['Kicillof',0]].forEach(([a27,b])=>{
     const x=q.R.filter(r=>(r[3]>50)==a&&(r[4]>50)==b);if(x.length)F.push({de,a:a27,n:x.length,el:x.reduce((t,r)=>t+r[2],0)})}));
   const e=gente(q.elF),nF=q.F.length,vuelta=q.R.filter(r=>r[3]<=50&&r[4]>50).length;
   $('tSk').textContent=lugar?`En ${lugar}, ${dep(nF)} ${nF===1?'pasaría':'pasarían'} de Milei a Kicillof`:'103 departamentos donde ganó Milei en 2023 pasarían a Kicillof, y ninguno hace el camino inverso';
   $('subSk').textContent=`Cada franja junta departamentos, no votantes, según quién ganó en 2023 y quién ganaría en 2027. El ancho es la cantidad de ${u==='el'?'electores que viven ahí':'departamentos'}.`;
   kpi('c1','Pasarían de Milei a Kicillof',un(nf(nF),nF===1?'departamento':'departamentos'),vuelta?`y ${vuelta} al revés`:'ninguno al revés');
   kpi('c3','Electores que viven en ellos',un(...e),`el ${nf(q.elF/q.el*100,1)}% del padrón ${lugar?'provincial':'del país'}`);
   kpi('c4','Milei en 2023, en el mediano del grupo',nF?nf(q.f23,1)+'%':'–',nF?`en 2027 bajaría a ${nf(q.f27,1)}%`:'');
   kpi('c2','Milei seguiría ganando en',un(nf(q.g27),q.g27===1?'departamento':'departamentos'),q.g23===1?'del único que ganó en 2023':`de los ${q.g23} que ganó en 2023`);
   const W=sv.clientWidth,H=sv.clientHeight;if(!W)return;const narrow=W<560;
   const nw=14,gap=26,m={t:28,b:24,l:narrow?62:150,r:narrow?66:150};
   const tot=F.reduce((a,f)=>a+f[u],0),k=(H-m.t-m.b-gap)/tot;
   const izq=['Milei','Massa'],der=['Milei','Kicillof'];
   const col={Milei:'--mi',Massa:'--ki',Kicillof:'--ki'};
   const nodos=(lista,lado)=>{let y=m.t;return lista.map(n=>{const v=F.filter(f=>f[lado]===n).reduce((a,f)=>a+f[u],0);const o={n,v,y,h:v*k};if(v)y+=v*k+gap;return o}).filter(o=>o.v)};
   const L=nodos(izq,'de'),R=nodos(der,'a');const x0=m.l,x1=W-m.r;
   const oy={};L.forEach(n=>oy['L'+n.n]=n.y);R.forEach(n=>oy['R'+n.n]=n.y);
   let g=`<defs><linearGradient id="skG" gradientUnits="userSpaceOnUse" x1="${x0+nw}" x2="${x1-nw}" y1="0" y2="0"><stop offset="0" stop-color="${MILEI}"/><stop offset="1" stop-color="${KICILLOF}"/></linearGradient></defs><text x="${x0+nw/2}" y="14" text-anchor="middle" font-size="12" fill="${css('--mute')}">2023 (real)</text><text x="${x1-nw/2}" y="14" text-anchor="middle" font-size="12" fill="${css('--mute')}">2027 (proyectado)</text>`;
   const orden=[...F].sort((a,b)=>(a.de===b.de?der.indexOf(a.a)-der.indexOf(b.a):izq.indexOf(a.de)-izq.indexOf(b.de)));
   const cintas=orden.map(f=>{const h=f[u]*k,ya=oy['L'+f.de],yb=oy['R'+f.a];oy['L'+f.de]+=h;oy['R'+f.a]+=h;return {f,h,ya,yb}});
   cintas.forEach((c,i)=>{const xa=x0+nw,xb=x1-nw,xm=(xa+xb)/2,hot=c.f.de!==c.f.a&&c.f.de==='Milei';
     const d=`M${xa},${c.ya}C${xm},${c.ya} ${xm},${c.yb} ${xb},${c.yb}L${xb},${c.yb+c.h}C${xm},${c.yb+c.h} ${xm},${c.ya+c.h} ${xa},${c.ya+c.h}Z`;
     g+=`<path data-i="${i}" d="${d}" fill="${hot?'url(#skG)':css(col[c.f.de])}" fill-opacity="${hot?1:.28}" stroke="${css('--bg')}" stroke-width="1.5"/>`;
     if(c.h>22)g+=`<text x="${xm}" y="${(c.ya+c.yb)/2+c.h/2+4}" text-anchor="middle" font-size="12" font-weight="600" fill="${css('--ink')}" pointer-events="none">${u==='el'?mill(c.f.el):c.f.n}</text>`});
   const nodo=(n,x,lado)=>{g+=`<rect x="${x}" y="${n.y}" width="${nw}" height="${Math.max(n.h,1)}" rx="2" fill="${css(col[n.n])}"/>`;
     const tx=lado==='L'?x-8:x+nw+8,an=lado==='L'?'end':'start';
     g+=`<text x="${tx}" y="${n.y+n.h/2-2}" text-anchor="${an}" font-size="13" font-weight="600" fill="${css('--ink')}">${n.n}</text><text x="${tx}" y="${n.y+n.h/2+14}" text-anchor="${an}" font-size="12" fill="${css('--ink2')}">${u==='el'?mill(n.v)+(narrow?'':' electores'):n.v+(narrow?'':' deptos.')}</text>`};
   L.forEach(n=>nodo(n,x0,'L'));R.forEach(n=>nodo(n,x1-nw,'R'));
   sv.innerHTML=g;
   sv.onpointermove=ev=>{const p=ev.target.closest('path[data-i]');if(!p){tip.style.display='none';return}const c=cintas[+p.dataset.i],b=box.getBoundingClientRect();
     tipAt(box,tip,`<b>${c.f.de} en 2023 → ${c.f.a} en 2027</b><div>${c.f.n} departamentos</div><div>${nf(c.f.el)} electores</div>`,ev.clientX-b.left,ev.clientY-b.top)};
   sv.onpointerleave=()=>tip.style.display='none'};
 document.getElementById('segSk').onclick=ev=>{const b=ev.target.closest('button');if(!b)return;u=b.dataset.m;[...b.parentNode.children].forEach(x=>x.setAttribute('aria-pressed',x===b));draw()};
 redibujar.push(draw);vivo(sv,draw);}

/* 4. provincias: 2023 → 2027 */
{const box=document.getElementById('prov'),sv=box.querySelector('svg'),tip=box.querySelector('.tip');
 const rows=[...D.prov].reverse();
 const draw=()=>{const q=cuentas(),T=D.prov;
   if(lugar){const e=gente(q.el);
     kpi('p1',`Kicillof en ${lugar}, 2027`,nf(100-q.m27,1)+'%',`Massa, ${nf(100-q.m23,1)}% en 2023`);
     kpi('p2',`Milei en ${lugar}, 2027`,nf(q.m27,1)+'%',`${nf(q.m23,1)}% en 2023`);
     kpi('p3','Peso en el padrón',nf(q.el/D.pais.el*100,1)+'%',`${e.filter(Boolean).join(' ')}${e[1]==='millones'?' de':''} electores`);
     kpi('p4','Cambio de Milei',un(sg(resta(q)),'puntos'),`en el país, ${sg(resta(D.pais))}`)}
   else{
     kpi('p1','Provincias donde ganaría Kicillof',un(T.filter(r=>r[2]<=50).length,'de 24'),'con más margen, Santiago del Estero');
     kpi('p2','Provincias donde Milei baja',un(T.filter(r=>r[2]<r[1]).length,'de 24'),'CABA es la que menos se mueve');
     kpi('p3','Provincias entre 47% y 51%',nf(T.filter(r=>r[2]>=47&&r[2]<=51).length),'en todas había ganado Milei');
     kpi('p4','Cambio de Milei en el país',un(sg(resta(D.pais)),'puntos'),`de ${nf(D.pais.m23,1)}% a ${nf(D.pais.m27,1)}%`)}
   const W=sv.clientWidth,H=sv.clientHeight;if(!W)return;const narrow=W<560;
   const m={l:narrow?118:140,r:narrow?44:60,t:26,b:26},lo=25,hi=80,X=v=>m.l+(v-lo)/(hi-lo)*(W-m.l-m.r);
   const rh=(H-m.t-m.b)/rows.length;let g='';
   [30,40,50,60,70,80].forEach(v=>{g+=`<line x1="${X(v)}" x2="${X(v)}" y1="${m.t}" y2="${H-m.b}" stroke="${css(v===50?'--ink2':'--rule')}" ${v===50?'stroke-dasharray="3 3"':''}/><text x="${X(v)}" y="${H-8}" text-anchor="middle" font-size="12" fill="${css('--mute')}">${v}%</text>`});
   g+=`<text x="${X(50)-6}" y="16" text-anchor="end" font-size="12" fill="${css('--mute')}">← gana Kicillof</text><text x="${X(50)+6}" y="16" font-size="12" fill="${css('--mute')}">gana Milei →</text>`;
   rows.forEach((r,i)=>{const y=m.t+rh*(i+.5),c=r[2]>50?MILEI:KICILLOF;
     g+=`<g data-i="${i}"><rect x="0" y="${y-rh/2}" width="${W}" height="${rh}" rx="4" fill="${r[0]===lugar?css('--sel'):'transparent'}"/>`;
     g+=`<text class="rl" x="${m.l-12}" y="${y+4}" text-anchor="end" font-size="13" fill="${css('--ink')}">${narrow?r[0].replace('Santiago del Estero','Sgo. del Estero').replace('Tierra del Fuego','T. del Fuego'):r[0]}</text>`;
     g+=`<line x1="${X(r[1])}" x2="${X(r[2])}" y1="${y}" y2="${y}" stroke="${css('--mute')}" stroke-width="2"/>`;
     g+=`<circle cx="${X(r[1])}" cy="${y}" r="5" fill="${css('--bg')}" stroke="${css('--ink2')}" stroke-width="2"/><circle cx="${X(r[2])}" cy="${y}" r="6" fill="${c}" stroke="${css('--bg')}" stroke-width="2"/>`;
     const izq=r[2]<r[1]&&X(r[2])-48>m.l;g+=`<text x="${izq?X(r[2])-12:X(Math.max(r[1],r[2]))+12}" y="${y+4}" text-anchor="${izq?'end':'start'}" font-size="12" fill="${css('--ink2')}" stroke="${r[0]===lugar?css('--sel'):css('--bg')}" stroke-width="4" paint-order="stroke">${nf(r[2],1)}</text></g>`});
   sv.innerHTML=g;
   sv.onpointermove=ev=>{const gg=ev.target.closest('g[data-i]');if(!gg){tip.style.display='none';return}const r=rows[+gg.dataset.i],b=box.getBoundingClientRect();
     tipAt(box,tip,`<b>${r[0]}</b><div>Milei 2023: ${nf(r[1],1)}%</div><div>Milei 2027: ${nf(r[2],1)}% (${sg(r[2]-r[1])})</div><div>Intervalo del 95%: ${nf(r[5],0)}% a ${nf(r[6],0)}%</div><div style="color:var(--ink2)">${r[4]} deptos. · ${nf(r[3])} electores</div>`,ev.clientX-b.left,ev.clientY-b.top)};
   sv.onpointerleave=()=>tip.style.display='none'};
 sv.style.cursor='pointer';sv.onclick=ev=>{const x=ev.target.closest('g[data-i]');if(x){const n=rows[+x.dataset.i][0];elegir(n===lugar?'':n)}};
 redibujar.push(draw);vivo(sv,draw);}

/* 4b. ingreso del departamento vs. cambio del voto (2023) */
{const box=document.getElementById('bols'),sv=box.querySelector('svg'),tip=box.querySelector('.tip');
 const pts=Object.values(P).filter(r=>r[7]!=null&&r[8]!=null).map(r=>({r,x:r[7],y:r[8]}));
 const n=pts.length,mx=pts.reduce((a,p)=>a+p.x,0)/n,my=pts.reduce((a,p)=>a+p.y,0)/n;
 const b1=pts.reduce((a,p)=>a+(p.x-mx)*(p.y-my),0)/pts.reduce((a,p)=>a+(p.x-mx)**2,0),b0=my-b1*mx;
 const draw=()=>{const W=sv.clientWidth,H=sv.clientHeight;if(!W)return;const narrow=W<560;
   const m={l:44,r:narrow?12:24,t:14,b:44},xl=-15,xh=20,yl=-20,yh=20;
   const X=v=>m.l+(v-xl)/(xh-xl)*(W-m.l-m.r),Y=v=>m.t+(yh-v)/(yh-yl)*(H-m.t-m.b);let g='';
   [-15,-10,-5,0,5,10,15,20].forEach(v=>{g+=`<line x1="${X(v)}" x2="${X(v)}" y1="${m.t}" y2="${H-m.b}" stroke="${css(v?'--rule':'--ink2')}" ${v?'':'stroke-dasharray="3 3"'}/><text x="${X(v)}" y="${H-m.b+16}" text-anchor="middle" font-size="12" fill="${css('--mute')}">${v>0?'+':''}${nf(v)}</text>`});
   [-20,-10,0,10,20].forEach(v=>{g+=`<line x1="${m.l}" x2="${W-m.r}" y1="${Y(v)}" y2="${Y(v)}" stroke="${css(v?'--rule':'--ink2')}" ${v?'':'stroke-dasharray="3 3"'}/><text x="${m.l-8}" y="${Y(v)+4}" text-anchor="end" font-size="12" fill="${css('--mute')}">${v>0?'+':''}${nf(v)}</text>`});
   g+=`<text x="${X(xl)}" y="${H-6}" font-size="12" fill="${css('--ink2')}">← el ingreso cayó más</text><text x="${X(xh)}" y="${H-6}" text-anchor="end" font-size="12" fill="${css('--ink2')}">cayó menos →</text>`;
   g+=`<text x="${m.l+6}" y="${m.t+12}" font-size="12" fill="${css('--ink2')}">el oficialismo ganó más ↑</text><text x="${m.l+6}" y="${Y(yl)-6}" font-size="12" fill="${css('--ink2')}">perdió más ↓</text>`;
   pts.forEach((p,i)=>{g+=`<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="3.2" fill="${css('--s2')}" fill-opacity=".35" stroke="${css('--bg')}" stroke-width="1"/>`});
   g+=`<line x1="${X(xl)}" y1="${Y(b0+b1*xl)}" x2="${X(xh)}" y2="${Y(b0+b1*xh)}" stroke="${css('--ink')}" stroke-width="2.5"/>`;
   g+=`<text x="${X(xh)-4}" y="${Y(b0+b1*xh)-10}" text-anchor="end" font-size="12" font-weight="600" fill="${css('--ink')}">tendencia: casi plana</text>`;
   sv.innerHTML=g;
   sv.onpointermove=ev=>{const bb=box.getBoundingClientRect(),x=ev.clientX-bb.left,y=ev.clientY-bb.top;let best=null,bd=144;
     pts.forEach(p=>{const d=(X(p.x)-x)**2+(Y(p.y)-y)**2;if(d<bd){bd=d;best=p}});
     if(!best){tip.style.display='none';return}const r=best.r;
     tipAt(box,tip,`<b>${r[0]} · ${r[1]}</b><div>Ingreso: ${sg(r[7])} puntos frente al promedio</div><div>Voto al oficialismo: ${sg(r[8])} puntos frente al promedio</div>`,x,y)};
   sv.onpointerleave=()=>tip.style.display='none'};
 vivo(sv,draw);}
/* 5. predicción vs. resultado 2023 */
{const box=document.getElementById('disp'),sv=box.querySelector('svg'),tip=box.querySelector('.tip');
 const PERD=['San Juan','San Luis','Chubut','Santa Cruz','Chaco','Santa Fe','Entre Ríos'];
 const pts=Object.values(P).map(r=>({r,x:r[6],y:r[5],hot:PERD.includes(r[1])})).sort((a,b)=>a.hot-b.hot);
 const draw=()=>{const W=sv.clientWidth,H=sv.clientHeight;if(!W)return;
   const side=Math.min(W,H+80),m={l:48,r:16,t:12,b:40},lo=0,hi=90;
   const w=Math.min(W-m.l-m.r,H-m.t-m.b),X=v=>m.l+(v-lo)/(hi-lo)*w,Y=v=>m.t+(hi-v)/(hi-lo)*w;
   let g='';[0,15,30,45,60,75,90].forEach(v=>{g+=`<line x1="${X(lo)}" x2="${X(hi)}" y1="${Y(v)}" y2="${Y(v)}" stroke="${css('--rule')}"/><text x="${m.l-8}" y="${Y(v)+4}" text-anchor="end" font-size="12" fill="${css('--mute')}">${v}</text><text x="${X(v)}" y="${Y(lo)+18}" text-anchor="middle" font-size="12" fill="${css('--mute')}">${v}</text>`});
   g+=`<line x1="${X(lo)}" y1="${Y(lo)}" x2="${X(hi)}" y2="${Y(hi)}" stroke="${css('--ink2')}" stroke-dasharray="3 3"/>`;
   g+=`<text x="${X(lo)+w/2}" y="${Y(lo)+36}" text-anchor="middle" font-size="12" fill="${css('--ink2')}">Predicción para Massa (%)</text>`;
   g+=`<text transform="translate(12,${Y(hi/2)}) rotate(-90)" text-anchor="middle" font-size="12" fill="${css('--ink2')}">Resultado real (%)</text>`;
   pts.forEach((p,i)=>{g+=`<circle data-i="${i}" cx="${X(p.x)}" cy="${Y(p.y)}" r="${p.hot?4:3.2}" fill="${css(p.hot?'--pk':'--s2')}" fill-opacity="${p.hot?.9:.35}" stroke="${css('--bg')}" stroke-width="1"/>`});
   const lx=X(lo)+w+16;if(W-lx>150){g+=`<circle cx="${lx+5}" cy="${m.t+10}" r="4" fill="${css('--pk')}"/><text x="${lx+16}" y="${m.t+14}" font-size="12" fill="${css('--ink')}">Provincias donde el</text><text x="${lx+16}" y="${m.t+30}" font-size="12" fill="${css('--ink')}">peronismo perdió la</text><text x="${lx+16}" y="${m.t+46}" font-size="12" fill="${css('--ink')}">gobernación en 2023</text>`;
     g+=`<circle cx="${lx+5}" cy="${m.t+70}" r="3.2" fill="${css('--s2')}" fill-opacity=".35"/><text x="${lx+16}" y="${m.t+74}" font-size="12" fill="${css('--ink')}">Resto</text>`;
     g+=`<text x="${lx}" y="${m.t+104}" font-size="12" fill="${css('--ink2')}">Sobre la diagonal,</text><text x="${lx}" y="${m.t+120}" font-size="12" fill="${css('--ink2')}">acierto perfecto.</text>`}
   sv.innerHTML=g;
   sv.onpointermove=ev=>{const b=box.getBoundingClientRect(),x=ev.clientX-b.left,y=ev.clientY-b.top;let best=null,bd=144;
     pts.forEach(p=>{const d=(X(p.x)-x)**2+(Y(p.y)-y)**2;if(d<bd){bd=d;best=p}});
     if(!best){tip.style.display='none';return}const r=best.r;
     tipAt(box,tip,`<b>${r[0]} · ${r[1]}</b><div>Predicción: ${nf(r[6],1)}%</div><div>Real: ${nf(r[5],1)}%</div><div style="color:var(--ink2)">Error: ${sg(r[6]-r[5])} puntos</div>`,x,y)};
   sv.onpointerleave=()=>tip.style.display='none'};
 vivo(sv,draw);}

/* 6. escenarios */
{const box=document.getElementById('esc'),sv=box.querySelector('svg'),tip=box.querySelector('.tip');
 const met=[...new Set(D.esc.map(r=>r[0]))],ESC=[...new Set(D.esc.map(r=>r[1]))];
 const corto={'Regresión (modelo predictivo)':'Regresión','Random forest':'Random forest','Regla simple (voto anterior − pérdida media)':'Regla simple'};
 const sty=[{c:'--mi',f:1},{c:'--s2',f:1},{c:'--s3',f:1},{c:'--s2',f:0}];
 document.getElementById('legEsc').innerHTML=ESC.map((e,i)=>`<span><i style="width:10px;height:10px;border-radius:50%;${sty[i].f?`background:var(${sty[i].c})`:`border:2px solid var(${sty[i].c});box-sizing:border-box`}"></i>${e}</span>`).join('');
 const draw=()=>{const W=sv.clientWidth,H=sv.clientHeight;if(!W)return;const narrow=W<560;
   const m={l:narrow?104:150,r:24,t:20,b:30},lo=47,hi=54,X=v=>m.l+(v-lo)/(hi-lo)*(W-m.l-m.r),rh=(H-m.t-m.b)/met.length;let g='';
   for(let v=lo;v<=hi;v++)g+=`<line x1="${X(v)}" x2="${X(v)}" y1="${m.t}" y2="${H-m.b}" stroke="${css(v===50?'--ink2':'--rule')}" ${v===50?'stroke-dasharray="3 3"':''}/><text x="${X(v)}" y="${H-8}" text-anchor="middle" font-size="12" fill="${css('--mute')}">${v}%</text>`;
   const pts=[];
   met.forEach((mt,i)=>{const y=m.t+rh*(i+.5);g+=`<text x="${m.l-14}" y="${y+4}" text-anchor="end" class="rl" font-size="13" fill="${css('--ink')}">${corto[mt]||mt}</text>`;
     const rr=D.esc.filter(r=>r[0]===mt);const vs=rr.map(r=>r[2]);g+=`<line x1="${X(Math.min(...vs))}" x2="${X(Math.max(...vs))}" y1="${y}" y2="${y}" stroke="${css('--mute')}" stroke-width="2"/>`;
     const seen={};[...rr].reverse().forEach(r=>{const j=ESC.indexOf(r[1]),s=sty[j],key=r[2].toFixed(2);const dy=(seen[key]=(seen[key]||0)+1)>1?0:0;
       g+=`<circle cx="${X(r[2])}" cy="${y+dy}" r="${j===0?7:6}" fill="${s.f?css(s.c):css('--bg')}" stroke="${s.f?css('--bg'):css(s.c)}" stroke-width="2"/>`;pts.push({x:X(r[2]),y,r})});
     const p0=rr.find(r=>ESC.indexOf(r[1])===0);g+=`<text x="${X(p0[2])}" y="${y-13}" text-anchor="middle" font-size="12" font-weight="600" fill="${css('--ink')}">${nf(p0[2],1)}</text>`});
   sv.innerHTML=g;
   sv.onpointermove=ev=>{const b=box.getBoundingClientRect(),x=ev.clientX-b.left,y=ev.clientY-b.top;const near=pts.filter(p=>Math.abs(p.y-y)<rh/2&&Math.abs(p.x-x)<12);
     if(!near.length){tip.style.display='none';return}
     tipAt(box,tip,`<b>${corto[near[0].r[0]]||near[0].r[0]}</b>`+near.map(p=>`<div>${p.r[1]}: ${nf(p.r[2],1)}%</div>`).join(''),x,y)};
   sv.onpointerleave=()=>tip.style.display='none'};
 vivo(sv,draw);}

/* 7. intervalos del 95%: el país y cada provincia. Con color, solo donde el rango entero queda de un lado del 50% */
{const box=document.getElementById('ic'),sv=box.querySelector('svg'),tip=box.querySelector('.tip');
 const rows=[['Todo el país',D.pais.m27,D.pais.lo,D.pais.hi],...[...D.prov].reverse().map(r=>[r[0],r[2],r[5],r[6]])];
 const draw=()=>{const W=sv.clientWidth,H=sv.clientHeight;if(!W)return;const narrow=W<560;
   const m={l:narrow?118:140,r:14,t:26,b:26},lo=20,hi=80,X=v=>m.l+(v-lo)/(hi-lo)*(W-m.l-m.r),rh=(H-m.t-m.b)/(rows.length+.6);let g='';
   [20,30,40,50,60,70,80].forEach(v=>{g+=`<line x1="${X(v)}" x2="${X(v)}" y1="${m.t}" y2="${H-m.b}" stroke="${css(v===50?'--ink2':'--rule')}" ${v===50?'stroke-dasharray="3 3"':''}/><text x="${X(v)}" y="${H-8}" text-anchor="middle" font-size="12" fill="${css('--mute')}">${v}%</text>`});
   g+=`<text x="${X(50)-6}" y="16" text-anchor="end" font-size="12" fill="${css('--mute')}">← gana Kicillof</text><text x="${X(50)+6}" y="16" font-size="12" fill="${css('--mute')}">gana Milei →</text>`;
   rows.forEach((r,i)=>{const y=m.t+rh*(i+.5+(i?.6:0)),c=r[2]>50?MILEI:r[3]<50?KICILLOF:css('--mute');
     g+=`<g data-i="${i}"><rect x="0" y="${y-rh/2}" width="${W}" height="${rh}" fill="transparent"/>`;
     g+=`<text class="rl" x="${m.l-12}" y="${y+4}" text-anchor="end" font-size="13" font-weight="${i?400:600}" fill="${css('--ink')}">${narrow?r[0].replace('Santiago del Estero','Sgo. del Estero').replace('Tierra del Fuego','T. del Fuego'):r[0]}</text>`;
     g+=`<line x1="${X(r[2])}" x2="${X(r[3])}" y1="${y}" y2="${y}" stroke="${c}" stroke-width="${i?4:7}" stroke-linecap="round"/><circle cx="${X(r[1])}" cy="${y}" r="${i?5:6}" fill="${css('--ink')}" stroke="${css('--bg')}" stroke-width="2"/></g>`});
   sv.innerHTML=g;
   sv.onpointermove=ev=>{const gg=ev.target.closest('g[data-i]');if(!gg){tip.style.display='none';return}const r=rows[+gg.dataset.i],b=box.getBoundingClientRect();
     tipAt(box,tip,`<b>${r[0]}</b><div>Milei 2027: ${nf(r[1],1)}%</div><div>Intervalo del 95%: ${nf(r[2],1)}% a ${nf(r[3],1)}%</div>`,ev.clientX-b.left,ev.clientY-b.top)};
   sv.onpointerleave=()=>tip.style.display='none'};
 vivo(sv,draw);}

/* provincias que definen */
{const F=D.prov.filter(r=>r[2]>=47&&r[2]<=51).sort((a,b)=>b[2]-a[2]),X=v=>(v-45)/10*100;
 const draw=()=>{$('filo').innerHTML='<div class="hd"><span></span><span><span>45%</span><span>50%</span><span>55%</span></span><span>Milei</span></div>'+F.map(r=>{const a=Math.min(r[2],50),z=Math.max(r[2],50);
  return `<div class="r${r[0]===lugar?' sel':''}" data-p="${r[0]}"><span>${r[0]}</span><div class="t"><b style="left:${X(a)}%;width:${X(z)-X(a)}%;background:${r[2]>50?MILEI:KICILLOF}"></b></div><span class="n">${nf(r[2],1)}</span></div>`}).join('')};
 $('filo').onclick=ev=>{const x=ev.target.closest('[data-p]');if(x)elegir(x.dataset.p===lugar?'':x.dataset.p)};
 redibujar.push(draw);draw();}
/* departamentos que cambian de lado, por provincia */
{const n={};Object.values(P).filter(flip).forEach(r=>n[r[1]]=(n[r[1]]||0)+1);
 const F=Object.entries(n).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'es')),corte=F[7][1],T=F.filter(f=>f[1]>=corte);
 $('flipProv').innerHTML=T.map(f=>`<div class="r"><span>${f[0]}</span><div class="t"><div class="f" style="width:${f[1]/F[0][1]*100}%"></div></div><span class="n">${f[1]}</span></div>`).join('')}
/* controles y pestañas del tablero: un solo panel que pasa de pestaña en pestaña */
const FUENTE={mapa:'Fuente: elaboración propia en base al escrutinio oficial, los censos 2010 y 2022 y la EPH (INDEC). Escenario principal de ingreso.',
  cambios:'El gráfico no sigue a votantes, sigue a lugares.',prov:'Totales provinciales ponderados por electores.'};
function panel(){const q=cuentas();$('paisH').textContent=`${lugar||'El país'} en 2027, según el modelo`;
  $('pbMi').style.width=q.m27+'%';$('pbMi').textContent=nf(q.m27,1);$('pbKi').textContent=nf(100-q.m27,1)}
{const VS=['mapa','cambios','prov'],ctl=$('ctl');
 $('lugar').insertAdjacentHTML('beforeend',D.prov.map(r=>r[0]).sort((a,b)=>a.localeCompare(b,'es')).map(n=>`<option>${n}</option>`).join(''));
 $('lugar').onchange=ev=>elegir(ev.target.value);
 const hh=()=>$('tablero').style.setProperty('--hh',$('dbtop').offsetHeight+'px');
 const ver=h=>{VS.forEach(k=>{$('v-'+k).hidden=k!==h;document.querySelector(`.db .tl a[data-v="${k}"]`).setAttribute('aria-current',k===h?'page':'false')});
   $('slot-'+h).appendChild(ctl);ctl.querySelectorAll('[data-solo]').forEach(x=>x.hidden=x.dataset.solo!==h);$('fuente').textContent=FUENTE[h];hh()};
 addEventListener('resize',hh);
 document.addEventListener('click',e=>{const a=e.target.closest('.db .tl a[data-v],a[data-ir]');if(!a)return;e.preventDefault();ver(a.dataset.v||a.dataset.ir);
   $('tablero').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})});
 panel();ver('mapa');}
}
