{
const D=JSON.parse(document.getElementById('data').textContent);
const nf=(v,dec=0)=>v==null?'–':v.toLocaleString('es-AR',{minimumFractionDigits:dec,maximumFractionDigits:dec}).replace('-','−');
const sg=v=>(v>0?'+':'')+nf(v,1);
const css=v=>getComputedStyle(document.documentElement).getPropertyValue(v).trim();
const mill=v=>nf(v/1e6,1)+' M';
/* redibujar al cambiar tamaño o tema */
function vivo(el,draw){new ResizeObserver(draw).observe(el);matchMedia('(prefers-color-scheme: dark)').addEventListener('change',draw);
  new MutationObserver(draw).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});draw();return draw}
function tipAt(box,tip,html,x,y){tip.innerHTML=html;tip.style.display='block';const W=box.clientWidth,tw=tip.offsetWidth;
  let l=x+14;if(l+tw>W)l=x-tw-14;tip.style.left=Math.max(0,l)+'px';tip.style.top=Math.max(0,y-10)+'px'}
const P=D.deptos,G=D.geo;

/* 1. barra del balotaje (cabecera, fondo oscuro fijo) */
{const sv=document.getElementById('barra');const m27=D.pais.m27;
 const ES=D.esc.filter(r=>r[1]===D.esc[0][1]).map(r=>r[2]),lo=Math.min(...ES),hi=Math.max(...ES);
 const draw=()=>{const W=sv.clientWidth;if(!W)return;const H=96,y0=34,h=30,X=v=>v/100*W;let g='';
   g+=`<rect x="0" y="${y0}" width="${X(m27)-1}" height="${h}" fill="#D9B47E"/><rect x="${X(m27)+1}" y="${y0}" width="${W-X(m27)-1}" height="${h}" fill="#A9C8E2"/>`;
   g+=`<rect x="${X(lo)}" y="${y0-12}" width="${X(hi)-X(lo)}" height="6" fill="#F66C89"/>`;
   g+=`<text x="${X(lo)-6}" y="${y0-6}" text-anchor="end" font-family="IBM Plex Mono,monospace" font-size="11" fill="#C9D3DC">rango ${nf(lo,1)}–${nf(hi,1)}</text>`;
   g+=`<line x1="${X(50)}" x2="${X(50)}" y1="${y0-20}" y2="${y0+h+8}" stroke="#F5F3F0" stroke-width="1.5" stroke-dasharray="3 3"/>`;
   g+=`<text x="${X(50)}" y="${y0+h+22}" text-anchor="middle" font-family="IBM Plex Mono,monospace" font-size="11" fill="#C9D3DC">50%</text>`;
   g+=`<text x="8" y="${y0+21}" font-family="IBM Plex Mono,monospace" font-size="17" font-weight="500" fill="#013440">${nf(m27,1)}%</text>`;
   g+=`<text x="${W-8}" y="${y0+21}" text-anchor="end" font-family="IBM Plex Mono,monospace" font-size="17" font-weight="500" fill="#013440">${nf(100-m27,1)}%</text>`;
   sv.innerHTML=g};
 vivo(sv,draw);}

/* 2. mapa */
const BINS={m:[[40,'--ki3'],[45,'--ki2'],[50,'--ki1'],[55,'--mi1'],[60,'--mi2'],[Infinity,'--mi3']],
  d:[[-9,'--ki3'],[-6,'--ki2'],[-3,'--ki1'],[0,'--mid'],[Infinity,'--mi1']]};
const LAB={m:['menos de 40','40 a 45','45 a 50','50 a 55','55 a 60','60 o más'],d:['−9 o más','−9 a −6','−6 a −3','−3 a 0','sube']};
let modo='m27';
const valor=r=>modo==='m27'?r[4]:modo==='m23'?r[3]:r[4]-r[3];
const color=v=>{const b=BINS[modo==='dif'?'d':'m'];return css(b.find(x=>v<x[0])[1])};
const flip=r=>r[3]>50&&r[4]<=50;
function mapa(id,paths,H,W){
  const box=document.getElementById(id),sv=box.querySelector('svg'),tip=box.querySelector('.tip');
  sv.setAttribute('viewBox',`0 0 ${W} ${H}`);
  sv.innerHTML=Object.entries(paths).map(([c,d])=>`<path class="d" data-c="${c}" d="${d}"/>`).join('');
  const ps=[...sv.querySelectorAll('path')];
  const paint=()=>{const na=css('--na')||css('--plane');ps.forEach(p=>{const r=P[p.dataset.c];
    p.setAttribute('fill',r?color(valor(r)):na);p.classList.toggle('flip',!!r&&modo!=='m23'&&flip(r));
    if(r&&modo!=='m23'&&flip(r))p.parentNode.appendChild(p)})};
  sv.addEventListener('pointermove',ev=>{const p=ev.target.closest('path');if(!p){tip.style.display='none';return}
    const r=P[p.dataset.c],b=box.getBoundingClientRect();
    const html=r?`<b>${r[0]} · ${r[1]}</b><div>Milei 2023: ${nf(r[3],1)}%</div><div>Milei 2027: ${nf(r[4],1)}% (${sg(r[4]-r[3])})</div><div style="color:var(--ink2)">${nf(r[2])} electores</div>${flip(r)?'<div style="color:var(--neg)">Pasaría a Kicillof</div>':''}`
      :p.dataset.c==='94999'?'<b>Islas Malvinas</b><div style="color:var(--ink2)">sin dato electoral</div>'
      :'<b>Sin dato</b><div style="color:var(--ink2)">datos incompletos en alguna elección</div>';
    tipAt(box,tip,html,ev.clientX-b.left,ev.clientY-b.top)});
  sv.addEventListener('pointerleave',()=>tip.style.display='none');
  return paint}
const pintores=[mapa('mapa',G.main,G.H,420),mapa('amba',G.amba,G.H2,300)];
const escala=()=>{const k=modo==='dif'?'d':'m';
  document.getElementById('escala').innerHTML=`<span>${modo==='dif'?'Cambio de Milei, puntos':'% Milei'}</span><span class="bar">${BINS[k].map((b,i)=>`<i style="background:var(${b[1]})" title="${LAB[k][i]}"></i>`).join('')}</span><span>${modo==='dif'?LAB.d[0]+' → '+LAB.d[4]:'Kicillof ← 50 → Milei'}</span>${modo!=='m23'?'<span class="flipkey"><b></b>pasaría de Milei a Kicillof</span>':''}<span class="flipkey"><b style="border:0;background:var(--na)"></b>sin dato</span>`;
  document.getElementById('subMapa').textContent=modo==='m27'?'% de votos para Milei en el balotaje 2027 proyectado, por departamento. Con borde rosa, los 103 departamentos que en 2023 ganó Milei y en 2027 ganaría Kicillof.'
    :modo==='m23'?'% de votos para Milei en el balotaje de 2023 (resultado real), por departamento.'
    :'Diferencia entre la proyección para 2027 y el resultado de 2023, en puntos porcentuales. Con borde rosa, los departamentos que cambiarían de lado.'};
const pintar=()=>{escala();pintores.forEach(f=>f())};
document.getElementById('segMapa').onclick=ev=>{const b=ev.target.closest('button');if(!b)return;modo=b.dataset.m;
  [...b.parentNode.children].forEach(x=>x.setAttribute('aria-pressed',x===b));pintar()};
vivo(document.getElementById('mapa'),pintar);

/* 3. sankey 2023 → 2027 */
{const box=document.getElementById('sankey'),sv=box.querySelector('svg'),tip=box.querySelector('.tip');let u='el';
 const F=D.flujos.filter(f=>f.n>0);
 const draw=()=>{const W=sv.clientWidth,H=sv.clientHeight;if(!W)return;const narrow=W<560;
   const nw=14,gap=26,m={t:28,b:10,l:narrow?62:150,r:narrow?66:150};
   const tot=F.reduce((a,f)=>a+f[u],0),k=(H-m.t-m.b-gap)/tot;
   const izq=['Milei','Massa'],der=['Milei','Kicillof'];
   const col={Milei:'--mi2',Massa:'--ki2',Kicillof:'--ki2'};
   const nodos=(lista,lado)=>{let y=m.t;return lista.map(n=>{const v=F.filter(f=>f[lado]===n).reduce((a,f)=>a+f[u],0);const o={n,v,y,h:v*k};y+=v*k+gap;return o})};
   const L=nodos(izq,'de'),R=nodos(der,'a');const x0=m.l,x1=W-m.r;
   const oy={};L.forEach(n=>oy['L'+n.n]=n.y);R.forEach(n=>oy['R'+n.n]=n.y);
   let g=`<text x="${x0+nw/2}" y="14" text-anchor="middle" font-size="12" fill="${css('--mute')}">2023 (real)</text><text x="${x1-nw/2}" y="14" text-anchor="middle" font-size="12" fill="${css('--mute')}">2027 (proyectado)</text>`;
   const orden=[...F].sort((a,b)=>(a.de===b.de?der.indexOf(a.a)-der.indexOf(b.a):izq.indexOf(a.de)-izq.indexOf(b.de)));
   const cintas=orden.map(f=>{const h=f[u]*k,ya=oy['L'+f.de],yb=oy['R'+f.a];oy['L'+f.de]+=h;oy['R'+f.a]+=h;return {f,h,ya,yb}});
   cintas.forEach((c,i)=>{const xa=x0+nw,xb=x1-nw,xm=(xa+xb)/2,hot=c.f.de!==c.f.a&&c.f.de==='Milei';
     const d=`M${xa},${c.ya}C${xm},${c.ya} ${xm},${c.yb} ${xb},${c.yb}L${xb},${c.yb+c.h}C${xm},${c.yb+c.h} ${xm},${c.ya+c.h} ${xa},${c.ya+c.h}Z`;
     g+=`<path data-i="${i}" d="${d}" fill="${hot?css('--pk'):css(col[c.f.de])}" fill-opacity="${hot?.85:.35}" stroke="${css('--bg')}" stroke-width="1.5"/>`;
     if(c.h>22)g+=`<text x="${xm}" y="${(c.ya+c.yb)/2+c.h/2+4}" text-anchor="middle" font-size="12" font-weight="600" fill="${css('--ink')}" pointer-events="none">${u==='el'?mill(c.f.el):c.f.n}</text>`});
   const nodo=(n,x,lado)=>{g+=`<rect x="${x}" y="${n.y}" width="${nw}" height="${Math.max(n.h,1)}" rx="2" fill="${css(col[n.n])}"/>`;
     const tx=lado==='L'?x-8:x+nw+8,an=lado==='L'?'end':'start';
     g+=`<text x="${tx}" y="${n.y+n.h/2-2}" text-anchor="${an}" font-size="13" font-weight="600" fill="${css('--ink')}">${n.n}</text><text x="${tx}" y="${n.y+n.h/2+14}" text-anchor="${an}" font-size="12" fill="${css('--ink2')}">${u==='el'?mill(n.v)+(narrow?'':' electores'):n.v+(narrow?'':' deptos.')}</text>`};
   L.forEach(n=>nodo(n,x0,'L'));R.forEach(n=>nodo(n,x1-nw,'R'));
   sv.innerHTML=g;
   sv.onpointermove=ev=>{const p=ev.target.closest('path[data-i]');if(!p){tip.style.display='none';return}const c=cintas[+p.dataset.i],b=box.getBoundingClientRect();
     tipAt(box,tip,`<b>${c.f.de} en 2023 → ${c.f.a} en 2027</b><div>${c.f.n} departamentos</div><div>${nf(c.f.el)} electores</div>`,ev.clientX-b.left,ev.clientY-b.top)};
   sv.onpointerleave=()=>tip.style.display='none';
   const fl=F.find(f=>f.de==='Milei'&&f.a==='Kicillof');
   document.getElementById('subSk').textContent=`Departamentos según quién ganó en el balotaje de 2023 y quién ganaría en 2027, medidos por ${u==='el'?'cantidad de electores':'cantidad de departamentos'}. En rosa, los que pasarían de Milei a Kicillof: ${fl.n} departamentos y ${mill(fl.el)} de electores.`};
 document.getElementById('segSk').onclick=ev=>{const b=ev.target.closest('button');if(!b)return;u=b.dataset.m;[...b.parentNode.children].forEach(x=>x.setAttribute('aria-pressed',x===b));draw()};
 vivo(sv,draw);}

/* 4. provincias: 2023 → 2027 */
{const box=document.getElementById('prov'),sv=box.querySelector('svg'),tip=box.querySelector('.tip');
 const rows=[...D.prov].reverse();
 const draw=()=>{const W=sv.clientWidth,H=sv.clientHeight;if(!W)return;const narrow=W<560;
   const m={l:narrow?118:160,r:narrow?44:60,t:26,b:26},lo=25,hi=80,X=v=>m.l+(v-lo)/(hi-lo)*(W-m.l-m.r);
   const rh=(H-m.t-m.b)/rows.length;let g='';
   [30,40,50,60,70,80].forEach(v=>{g+=`<line x1="${X(v)}" x2="${X(v)}" y1="${m.t}" y2="${H-m.b}" stroke="${css(v===50?'--ink2':'--rule')}" ${v===50?'stroke-dasharray="3 3"':''}/><text x="${X(v)}" y="${H-8}" text-anchor="middle" font-size="12" fill="${css('--mute')}">${v}%</text>`});
   g+=`<text x="${X(50)-6}" y="16" text-anchor="end" font-size="12" fill="${css('--mute')}">← gana Kicillof</text><text x="${X(50)+6}" y="16" font-size="12" fill="${css('--mute')}">gana Milei →</text>`;
   rows.forEach((r,i)=>{const y=m.t+rh*(i+.5),c=css(r[2]>50?'--mi3':'--ki3');
     g+=`<g data-i="${i}"><rect x="0" y="${y-rh/2}" width="${W}" height="${rh}" fill="transparent"/>`;
     g+=`<text x="${m.l-12}" y="${y+4}" text-anchor="end" font-size="13" font-family="IBM Plex Sans,sans-serif" fill="${css('--ink')}">${narrow?r[0].replace('Santiago del Estero','Sgo. del Estero').replace('Tierra del Fuego','T. del Fuego'):r[0]}</text>`;
     g+=`<line x1="${X(r[1])}" x2="${X(r[2])}" y1="${y}" y2="${y}" stroke="${css('--mute')}" stroke-width="2"/>`;
     g+=`<circle cx="${X(r[1])}" cy="${y}" r="5" fill="${css('--bg')}" stroke="${css('--ink2')}" stroke-width="2"/><circle cx="${X(r[2])}" cy="${y}" r="6" fill="${c}" stroke="${css('--bg')}" stroke-width="2"/>`;
     const izq=r[2]<r[1]&&X(r[2])-48>m.l;g+=`<text x="${izq?X(r[2])-12:X(Math.max(r[1],r[2]))+12}" y="${y+4}" text-anchor="${izq?'end':'start'}" font-size="12" fill="${css('--ink2')}">${nf(r[2],1)}</text></g>`});
   sv.innerHTML=g;
   sv.onpointermove=ev=>{const gg=ev.target.closest('g[data-i]');if(!gg){tip.style.display='none';return}const r=rows[+gg.dataset.i],b=box.getBoundingClientRect();
     tipAt(box,tip,`<b>${r[0]}</b><div>Milei 2023: ${nf(r[1],1)}%</div><div>Milei 2027: ${nf(r[2],1)}% (${sg(r[2]-r[1])})</div><div style="color:var(--ink2)">${r[4]} deptos. · ${nf(r[3])} electores</div>`,ev.clientX-b.left,ev.clientY-b.top)};
   sv.onpointerleave=()=>tip.style.display='none'};
 vivo(sv,draw);}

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
   g+=`<line x1="${X(xl)}" y1="${Y(b0+b1*xl)}" x2="${X(xh)}" y2="${Y(b0+b1*xh)}" stroke="${css('--pk')}" stroke-width="2.5"/>`;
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
 const sty=[{c:'--pk',f:1},{c:'--s2',f:1},{c:'--s3',f:1},{c:'--s2',f:0}];
 document.getElementById('legEsc').innerHTML=ESC.map((e,i)=>`<span><i style="width:10px;height:10px;border-radius:50%;${sty[i].f?`background:var(${sty[i].c})`:`border:2px solid var(${sty[i].c});box-sizing:border-box`}"></i>${e}</span>`).join('');
 const draw=()=>{const W=sv.clientWidth,H=sv.clientHeight;if(!W)return;const narrow=W<560;
   const m={l:narrow?104:150,r:24,t:20,b:30},lo=47,hi=54,X=v=>m.l+(v-lo)/(hi-lo)*(W-m.l-m.r),rh=(H-m.t-m.b)/met.length;let g='';
   for(let v=lo;v<=hi;v++)g+=`<line x1="${X(v)}" x2="${X(v)}" y1="${m.t}" y2="${H-m.b}" stroke="${css(v===50?'--ink2':'--rule')}" ${v===50?'stroke-dasharray="3 3"':''}/><text x="${X(v)}" y="${H-8}" text-anchor="middle" font-size="12" fill="${css('--mute')}">${v}%</text>`;
   const pts=[];
   met.forEach((mt,i)=>{const y=m.t+rh*(i+.5);g+=`<text x="${m.l-14}" y="${y+4}" text-anchor="end" font-size="13" font-family="IBM Plex Sans,sans-serif" fill="${css('--ink')}">${corto[mt]||mt}</text>`;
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

/* provincias que definen (tarjeta oscura) */
{const F=D.prov.filter(r=>r[2]>=47&&r[2]<=51).sort((a,b)=>b[2]-a[2]),X=v=>(v-45)/10*100;
 document.getElementById('filo').innerHTML='<div class="hd"><span></span><span><span>45%</span><span>50%</span><span>55%</span></span><span>Milei</span></div>'+F.map(r=>{const a=Math.min(r[2],50),z=Math.max(r[2],50),c=r[2]>50?'#D9B47E':'#A9C8E2';
  return `<div class="r"><span>${r[0]}</span><div class="t"><b style="left:${X(a)}%;width:${X(z)-X(a)}%;background:${c}"></b></div><span class="n">${nf(r[2],1)}</span></div>`}).join('');}
/* pestañas del tablero */
{const $=id=>document.getElementById(id),VS=['mapa','cambios','prov'];
 const hh=()=>$('tablero').style.setProperty('--hh',$('dbtop').offsetHeight+'px');
 const ver=h=>{VS.forEach(k=>{$('v-'+k).hidden=k!==h;document.querySelector(`.db .tl a[data-v="${k}"]`).setAttribute('aria-current',k===h?'page':'false')});hh()};
 addEventListener('resize',hh);
 document.addEventListener('click',e=>{const a=e.target.closest('.db .tl a[data-v],a[data-ir]');if(!a)return;e.preventDefault();ver(a.dataset.v||a.dataset.ir);
   $('tablero').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})});
 ver('mapa');}
}
