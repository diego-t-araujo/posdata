{
const D=JSON.parse(document.getElementById('data').textContent),Y=D.anios;
const $=id=>document.getElementById(id);
/* año elegido: mueve los KPI de las cuatro pestañas y se marca en los gráficos */
let k0=Y.length-1;const oyentes=[];
/* tarjetas de cifras: [título, valor, aclaración]; rosa y Abismo se alternan por CSS */
const kpis=(id,f)=>{$(id).innerHTML=f.map(k=>{const q=k[3]?x=>x:Mos.va;/* un cuarto elemento en true deja la tarjeta neutra */return `<div class="kpi"><h3>${k[0]}</h3><div class="v">${q(k[1])}</div><div class="c">${q(k[2])}</div></div>`}).join('');Mov.cifras($(id))};
const segs=(id,opts,def,fn)=>{const el=$(id);el.innerHTML=opts.map((o,i)=>`<button type="button" data-i="${i}" aria-pressed="${i===def}">${o[0]}</button>`).join('');
 el.onclick=ev=>{const b=ev.target.closest('button');if(!b)return;[...el.children].forEach(x=>x.setAttribute('aria-pressed',x===b));fn(opts[+b.dataset.i][1])}};
const nf=(v,d=0)=>v==null?'–':v.toLocaleString('es-AR',{minimumFractionDigits:d,maximumFractionDigits:d});
const sg=v=>(v>0?'+':v<0?'−':'')+nf(Math.abs(v),0)+'%';
const css=v=>getComputedStyle($('tablero')).getPropertyValue(v).trim();
const idx=a=>a.map(v=>v/a[0]*100);
function nice(lo,hi,n){const st=(hi-lo)/n,p=10**Math.floor(Math.log10(st)),m=[1,2,2.5,5,10].find(k=>k*p>=st)*p,o=[];for(let v=Math.ceil(lo/m)*m;v<=hi+1e-9;v+=m)o.push(+v.toFixed(6));return o}
const sw=se=>se.dash?`background:repeating-linear-gradient(90deg,var(${se.c}) 0 4px,transparent 0 7px)`:`background:var(${se.c})`;
const legend=(id,ser)=>{document.getElementById(id).innerHTML=ser.map(se=>`<span><i style="${sw(se)}"></i>${se.n}</span>`).join('')};
function chart(id,get){
 const box=document.getElementById(id),s=box.querySelector('svg'),tip=box.querySelector('.tip');let st={};
 const draw=modo=>{const o=get(),W=s.clientWidth,H=s.clientHeight;if(!W)return;const narrow=W<520,ends=!narrow;
  const m={l:narrow?44:58,r:ends?(o.endW||150):14,t:14,b:28};
  const vals=o.series.flatMap(se=>se.v.filter(v=>v!=null));if(o.ref!=null)vals.push(o.ref);
  let lo=Math.min(...vals),hi=Math.max(...vals);const pad=(hi-lo)*.1||1;lo-=pad;hi+=pad;if(o.zero)lo=Math.min(lo,0);
  const ty=nice(lo,hi,narrow?4:5);lo=Math.min(lo,ty[0]);hi=Math.max(hi,ty[ty.length-1]);
  const X=k=>m.l+k/(Y.length-1)*(W-m.l-m.r),Yp=v=>m.t+(hi-v)/(hi-lo)*(H-m.t-m.b);let g='';
  ty.forEach(v=>{g+=`<line x1="${m.l}" x2="${W-m.r}" y1="${Yp(v)}" y2="${Yp(v)}" stroke="${css('--rule')}"/><text x="${m.l-8}" y="${Yp(v)+4}" text-anchor="end" font-size="12" fill="${css('--mute')}">${o.fy(v)}</text>`});
  if(o.bars){const bh=o.bars,bm=Math.max(...bh.v.filter(v=>v!=null)),bw=(W-m.l-m.r)/(Y.length-1)*.42;
   bh.v.forEach((v,k)=>{if(v==null)return;const h=v/bm*(H-m.t-m.b)*.55;g+=`<rect x="${X(k)-bw/2}" y="${H-m.b-h}" width="${bw}" height="${h}" fill="${css('--plane')}"/>${narrow||k===bh.v.length-1?'':`<text x="${X(k)}" y="${H-m.b-h-5}" text-anchor="middle" font-size="11" fill="${css('--mute')}">${nf(v,0)}%</text>`}`})}
  if(o.shade&&lo<0)g+=`<rect x="${m.l}" y="${Yp(0)}" width="${W-m.l-m.r}" height="${Yp(lo)-Yp(0)}" fill="${css('--neg')}" fill-opacity=".08"/>`;
  if(o.ref!=null)g+=`<line x1="${m.l}" x2="${W-m.r}" y1="${Yp(o.ref)}" y2="${Yp(o.ref)}" stroke="${css('--ink2')}" stroke-dasharray="3 3"/>${o.refL?`<text x="${m.l+6}" y="${Yp(o.ref)+(o.refBelow?17:-7)}" font-size="12" fill="${css('--ink2')}" stroke="${css('--bg')}" stroke-width="5" paint-order="stroke">${o.refL}</text>`:''}`;
  Y.forEach((y,k)=>{if(narrow&&k%3&&k!==Y.length-1)return;g+=`<text x="${X(k)}" y="${H-8}" text-anchor="middle" font-size="12" fill="${css('--mute')}">${narrow?"'"+String(y).slice(2):y}</text>`});
  const e=[];
  o.series.forEach(se=>{const pts=se.v.map((v,k)=>v==null?null:[X(k),Yp(v)]).filter(Boolean);
   g+=`<path ${se.dash?'stroke-dasharray="6 4"':''} data-n="${se.n}" d="M${pts.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join('L')}" fill="none" stroke="${css(se.c)}" stroke-width="${se.w||2.25}" stroke-linejoin="round" stroke-linecap="round"/>`;
   const L=se.v.length-1;e.push({y:Yp(se.v[L]),x:X(L),y0:Yp(se.v[L]),se,v:se.v[L]})});
  if(ends){e.sort((a,b)=>a.y-b.y);for(let k=1;k<e.length;k++)if(e[k].y-e[k-1].y<17)e[k].y=e[k-1].y+17;
   e.forEach(t=>{g+=`<circle data-fin="${t.se.n}" cx="${t.x}" cy="${t.y0}" r="4" fill="${css(t.se.c)}" stroke="${css('--bg')}" stroke-width="2"/><text data-fin="${t.se.n}" x="${t.x+10}" y="${t.y+4}" font-size="13" fill="${css('--ink')}"><tspan font-weight="600">${o.fv(t.v)}</tspan> <tspan fill="${css('--ink2')}">${t.se.s||t.se.n}</tspan></text>`})}
  if(k0<Y.length-1)g+=`<line x1="${X(k0)}" x2="${X(k0)}" y1="${m.t}" y2="${H-m.b}" stroke="${css('--ink')}" stroke-width="1" stroke-opacity=".45"/>`+o.series.filter(se=>se.v[k0]!=null).map(se=>`<circle cx="${X(k0)}" cy="${Yp(se.v[k0])}" r="4.5" fill="${css(se.c)}" stroke="${css('--bg')}" stroke-width="2"/>`).join('');
  g+=`<g class="hl"></g>`;s.innerHTML=g;st={X,Yp,m,W,H,o};
  Mov.lineas(s,{caja:[m.l,W-m.l-m.r,H],series:o.series.map(se=>({n:se.n,p:se.v.map((v,k)=>v==null?null:[X(k),Yp(v)])})),fines:ends?e.map(t=>({n:t.se.n,x:t.x,y:t.y0,ty:t.y})):[]},typeof modo==='string'?modo:'cambia')};
 s.addEventListener('pointermove',ev=>{if(!st.W)return;const {X,Yp,m,W,H,o}=st,x=ev.clientX-s.getBoundingClientRect().left;
  let k=0;Y.forEach((y,j)=>{if(Math.abs(X(j)-x)<Math.abs(X(k)-x))k=j});
  let h=`<line x1="${X(k)}" x2="${X(k)}" y1="${m.t}" y2="${H-m.b}" stroke="${css('--ink2')}"/>`;
  o.series.forEach(se=>{if(se.v[k]!=null)h+=`<circle cx="${X(k)}" cy="${Yp(se.v[k])}" r="4.5" fill="${css(se.c)}" stroke="${css('--bg')}" stroke-width="2"/>`});
  s.querySelector('.hl').innerHTML=h;
  tip.innerHTML=`<b>${Y[k]}</b>`+o.series.map(se=>`<div><span style="background:${css(se.c)}"></span>${se.n}: ${o.fv(se.v[k])}</div>`).join('')+(o.extra?o.extra(k):'');
  tip.style.display='block';const tw=tip.offsetWidth;let l=X(k)+14;if(l+tw>W)l=X(k)-tw-14;tip.style.left=Math.max(0,l)+'px';tip.style.top=m.t+'px'});
 s.addEventListener('click',ev=>{if(!st.W)return;const x=ev.clientX-s.getBoundingClientRect().left;let k=0;Y.forEach((y,j)=>{if(Math.abs(st.X(j)-x)<Math.abs(st.X(k)-x))k=j});ponerAnio(k)});
 s.addEventListener('pointerleave',()=>{tip.style.display='none';const h=s.querySelector('.hl');if(h)h.innerHTML=''});
 new ResizeObserver(()=>{if(s.clientWidth!==st.W||s.clientHeight!==st.H)draw('fijo')}).observe(s);Mov.alEntrar(box,()=>draw('entra'));
 matchMedia('(prefers-color-scheme: dark)').addEventListener('change',draw);
 const mo=new MutationObserver(draw);mo.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
 return draw;
}
const SEC=[['p','Estado','Estado','--s1'],['f','Privado en blanco','En blanco','--s2'],['i','Informal','Informal','--s3',1]];
const ser=src=>SEC.map(([k,n,s,c,d])=>({n,s,c,v:src[k],dash:!!d}));
/* figuras de la cabecera (assets/figuras.js) */
{const pub=i=>Math.round(D.med.p[i]/D.med.f[i]*100);
 const F=figuras({publico:[pub(0),pub(9)]});
 animarFigura({caja:'header .marco-f',n:42,figura:F.balanza});}
/* recorrido: la línea que baja por la página y arma un gráfico en cada apartado (assets/recorrido.js) */
{const d=Y.map(String),z=v=>v[v.length-1],real=k=>idx(D.med[k]).map(v=>v-100),pct=(v,n=0)=>(v>0?'+':v<0?'−':'')+nf(Math.abs(v),n)+'%',frente=D.pf.map(v=>(v-1)*100),m0=D.smvm.map((v,i)=>v/D.cbt[i]);
 const dos=(f,g)=>[{v:f('f'),fin:[g(z(f('f'))),'privado']},{v:f('i'),fin:[g(z(f('i'))),'informal']}],can=v=>nf(v,2);
 recorrido({hasta:$('cierre'),escenas:[
  {caja:'#r-perdio',d,v:real('p'),otros:dos(real,v=>pct(v)),ref:{v:0,s:'Igual que en 2017'},lee:v=>pct(v),fin:[pct(z(real('p'))),'el Estado']},
  {caja:'#r-canasta',d,v:D.raz.p,otros:dos(k=>D.raz[k],can),ref:{v:1,s:'Una canasta'},lee:v=>can(v)+' canastas',fin:[can(z(D.raz.p)),'el Estado']},
  {caja:'#r-frente',d,v:frente,ref:{v:0,s:'Igual que el privado'},lee:v=>pct(v),fin:[pct(z(frente)),'de diferencia']},
  {caja:'#r-minimo',d,v:idx(D.pf),otros:[{v:idx(m0),fin:[nf(z(idx(m0))),'mínimo']}],lee:v=>nf(v),fin:[nf(z(idx(D.pf))),['sueldo','del Estado']]},
  {caja:'#r-iguales',d,v:D.prima.p,otros:[{v:D.prima.i,fin:[pct(z(D.prima.i)),'informal']}],ref:{v:0,s:'Igual que el privado'},lee:v=>pct(v),fin:[pct(z(D.prima.p)),'el Estado']}]});}
const pesos=v=>'$'+nf(v),veces=v=>nf(v,2)+'<span class="u"> veces</span>',ult=()=>k0===Y.length-1,es0=()=>k0===0;
/* cuánto cambió contra 2017, para las tarjetas */
const contra=(v,d=2)=>es0()?'en 2017, el punto de partida':`${sg(Math.round((v[k0]/v[0]-1)*100))} (${nf(v[0],d)} en 2017)`;
const dif=v=>{const d=Math.round((v-1)*100);return d?`${Math.abs(d)}% ${d<0?'menos':'más'} por mes`:'cobran lo mismo por mes'};
/* regiones y ramas */
{const Z=D.zonas,NR=Object.keys(Z.reg.t),sv=$('figM').querySelector('svg'),mos=$('figR'),PAL={'Gran Buenos Aires':['Gran','Buenos Aires']};
 const SE={t:'trabajador',p:'empleado del Estado',f:'trabajador privado en blanco',i:'trabajador informal'};
 let sec='t',medida='idx';const pct=()=>medida==='idx'&&!es0(),cam=v=>Math.round((v[k0]/v[0]-1)*100),M$=v=>v>=999500?'$'+(v/1e6).toLocaleString('es-AR',{maximumFractionDigits:2})+' M':'$'+nf(v/1000)+' mil';
 const caja=Object.values(D.mapa).flatMap(o=>[...o.t.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map(m=>[+m[1],+m[2]])),X0=Math.min(...caja.map(p=>p[0])),X1=Math.max(...caja.map(p=>p[0])),Y0=Math.min(...caja.map(p=>p[1])),Y1=Math.max(...caja.map(p=>p[1]));
 let T=null;
 const armar=()=>{const W=sv.clientWidth,H=sv.clientHeight;if(!W)return false;if(T&&T.W===W&&T.H===H)return true;
  const lado=Math.min(86,Math.max(56,W*.2)),s=Math.min((W-2*lado)/(X1-X0),(H-6)/(Y1-Y0)),ox=(W-(X1-X0)*s)/2-X0*s,oy=(H-(Y1-Y0)*s)/2-Y0*s;T={W,H,x:v=>ox+v*s,y:v=>oy+v*s};
  sv.innerHTML=`<g transform="translate(${ox} ${oy}) scale(${s})">${Object.keys(D.mapa).filter(k=>k!=='Malvinas').map(k=>`<path class="pv" data-f="${k}" data-p="${k}" d="${D.mapa[k].t}"/>`).join('')}<path d="${D.mapa.Malvinas.t}" fill="#D9D4CC"/></g><g class="tx"></g>`;return true};
 const rotulos=R=>{let g='';for(const [l,L] of [['i',['NOA','Cuyo','Patagonia']],['d',['NEA','Gran Buenos Aires','Pampeana']]]){let ant=-99;
   L.map(k=>({k,x:T.x(D.mapa[k].c[0]),y:T.y(D.mapa[k].c[1])})).sort((a,b)=>a.y-b.y||(a.k<b.k?-1:1)).forEach(e=>{const pal=PAL[e.k]||[e.k],t=Math.max(14,ant+21,Math.min(T.H-36,e.y-8)),tx=l==='i'?0:T.W,w=Math.max(...pal.map(p=>p.length*6.4),58)+6;ant=t+pal.length*13+2;
    g+=`<path d="M${l==='i'?w:T.W-w} ${t-4+(pal.length-1)*7}L${e.x} ${e.y}" stroke="${css('--ink2')}" fill="none"/><circle cx="${e.x}" cy="${e.y}" r="2.5" fill="${css('--ink')}"/><text style="font-family:inherit" font-size="12" fill="${css('--ink')}" text-anchor="${l==='i'?'start':'end'}">${pal.map((p,i)=>`<tspan x="${tx}" y="${t+i*13}">${p}</tspan>`).join('')}<tspan x="${tx}" y="${ant}" font-weight="600" font-size="13">${pct()?sg(cam(R[e.k])):M$(R[e.k][k0])}</tspan></text>`})}
  sv.querySelector('.tx').innerHTML=g};
 const dibujar=modo=>{const R=Z.reg[sec],A=Z.ramas[sec],na=Object.keys(A).filter(k=>A[k].v),P=Z.pais[sec],y=Y[k0],o=f=>(a,b)=>f(a)-f(b),q=v=>v[k0]/v[0];
  const todos=[...NR.map(k=>R[k]),...na.map(k=>A[k].v)],M=Mos.tope(todos.map(cam)),pesosV=todos.map(v=>v[k0]),lo=Math.min(...pesosV),hi=Math.max(...pesosV),t=v=>pct()?cam(v)/M:.12+.88*(v[k0]-lo)/(hi-lo);
  const rp=NR.slice().sort(o(k=>q(R[k]))),ap=na.slice().sort(o(k=>q(A[k].v))),rm=NR.slice().sort(o(k=>-R[k][k0])),am=na.slice().sort(o(k=>-A[k].v[k0])),cae=NR.filter(k=>cam(R[k])<=-1).length,a0=ap[0],a1=ap[ap.length-1],pl=k=>/^(Servicios|Hoteles|Finanzas|Otros)| y com/.test(k);
  $('tM').textContent=pct()?(cae?`El sueldo típico perdió en ${cae===6?'las 6 regiones':`${cae} de las 6 regiones`}`:'El sueldo típico no perdió en ninguna región'):`El sueldo típico más alto está en ${/^Gran/.test(rm[0])?'el '+rm[0]:/^N/.test(rm[0])?'el '+rm[0]:rm[0]}`;
  $('subM').textContent=pct()?`Cuánto más o menos compra el sueldo de un ${SE[sec]}, ${y} contra 2017.`:`Lo que cobra por mes un ${SE[sec]} en ${y}, en pesos de comienzos de 2026.`;
  $('tR').textContent=pct()?(cam(A[a0].v)<0?`${a0} ${pl(a0)?'perdieron':'perdió'} ${-cam(A[a0].v)}%, más que ninguna otra actividad`:`${a1} ${pl(a1)?'ganaron':'ganó'} ${cam(A[a1].v)}%, más que ninguna otra actividad`):`${am[0]}: la actividad con el sueldo típico más alto`;
  const n=k=>`<span class="n">${k}</span>`,c=v=>es0()?pesos(v[0]):`${sg(cam(v))} hasta ${M$(v[k0])}`;
  kpis('kM',[[{t:'Sueldo típico, entre todos',p:'Sueldo típico del Estado',f:'Sueldo típico privado en blanco',i:'Sueldo típico informal'}[sec],pesos(P[k0]),es0()?'en 2017, el punto de partida':`${sg(cam(P))} contra 2017`],
   es0()?['Región donde más se cobra',n(rm[0]),pesos(R[rm[0]][0])]:['Regiones donde cayó',`${cae}<span class="u"> de 6</span>`,`${rp[0]} ${sg(cam(R[rp[0]]))}`],
   ...(es0()?[['Rubro que mejor paga',n(am[0]),pesos(A[am[0]].v[0])],['Rubro que peor paga',n(am[am.length-1]),pesos(A[am[am.length-1]].v[0])]]:[[`Rubro que más ${cam(A[a0].v)<0?'perdió':'tardó'}`,n(a0),c(A[a0].v)],[`Rubro que ${cam(A[a1].v)>0?'más ganó':'menos perdió'}`,n(a1),c(A[a1].v)]])]);
  $('eEsc').innerHTML=pct()?`<div class="ba" style="background:${Mos.barra(-1,-.5,0,.5,1)}"></div><div class="li"><span>−${M}% o más</span><span>0</span><span>+${M}% o más</span></div>`:`<div class="ba" style="background:${Mos.barra(.12,.34,.5,.75,1)}"></div><div class="li"><span>${M$(lo)}</span><span>${M$(hi)}</span></div>`;
  if(armar()){NR.forEach(k=>{sv.querySelector(`[data-p="${k}"]`).style.fill=Mos.color(t(R[k]))});rotulos(R)}
  Mos.pintar(mos,Object.keys(A).map(k=>{const v=A[k].v;return {k,v:A[k].o[k0],t:v?t(v):0,nu:v?(pct()?sg(cam(v)):M$(v[k0])):'',pu:v?(pct()?M$(v[k0]):nf(A[k].o[k0])+' mil personas'):'pocos casos para medirlas'}}));
  if(modo==='entra')Mov.aparecer([...sv.querySelectorAll('.pv')],[...mos.querySelectorAll('.tl2')])};
 const chispa=v=>{const a=Math.min(...v),b=Math.max(...v),x=i=>(i/9*150).toFixed(1),yy=q=>(30-(q-a)/(b-a||1)*26).toFixed(1);return `<svg width="156" height="36" style="position:static;display:block;margin-top:6px;overflow:visible"><path d="M${v.map((q,i)=>x(i)+','+yy(q)).join('L')}" fill="none" stroke="${css('--ink')}" stroke-width="1.5"/><circle cx="${x(k0)}" cy="${yy(v[k0])}" r="3.5" fill="${css('--s1')}"/></svg><div style="color:var(--mute);font-size:11px;display:flex;justify-content:space-between;width:150px"><i style="font-style:normal">2017</i><i style="font-style:normal">2026</i></div>`};
 const ficha=(k,v,mas)=>`<b>${k}</b><div>${pesos(v[k0])} en ${Y[k0]}</div>${es0()?'':`<div style="font-weight:600;color:${cam(v)<0?'#C4122F':'#0A7A3E'}">${sg(cam(v))} contra 2017</div>`}${mas}${chispa(v)}`;
 Mos.detalle($('figM'),'.pv',e=>{const k=e.dataset.p;return ficha(k,Z.reg[sec][k],sec==='t'?['p','f','i'].map(s=>`<div>${{p:'Estado',f:'En blanco',i:'Informal'}[s]} ${M$(Z.reg[s][k][k0])}</div>`).join(''):'')});
 Mos.detalle(mos,'.tl2',e=>{const k=e.dataset.s,r=Z.ramas[sec][k],g=`<div>${nf(r.o[k0])} mil personas</div>`;return r.v?ficha(k,r.v,g):`<b>${k}</b>${g}<div>Hay pocos casos en la encuesta<br>para medir su sueldo.</div>`});
 segs('sS',[['Todos','t'],['Estado','p'],['Privado en blanco','f'],['Informal','i']],0,v=>{sec=v;dibujar()});
 segs('sM',[['Desde 2017','idx'],['En pesos','pesos']],0,v=>{medida=v;dibujar()});
 let m0='';new ResizeObserver(()=>{const m=[mos.clientWidth,mos.clientHeight,sv.clientWidth,sv.clientHeight].join();if(mos.clientWidth&&m!==m0){m0=m;dibujar()}}).observe(mos);
 oyentes.push(()=>dibujar());Mov.alEntrar($('figM'),()=>dibujar('entra'));}
/* sueldos */
{let modo='idx';const I={p:idx(D.med.p),f:idx(D.med.f),i:idx(D.med.i)};
 const draw=chart('figA',()=>modo==='idx'?{series:ser(I),ref:100,fy:v=>sg(v-100),fv:v=>sg(v-100),endW:130}:{series:ser(D.med),fy:v=>'$'+nf(v/1e6,1)+'M',fv:v=>'$'+nf(v/1000,0)+' mil',endW:170});
 const tx=()=>$('subA').textContent=modo==='idx'?'Cuánto más o menos compra cada sueldo típico que en 2017. Típico es el del medio: la mitad cobra más y la mitad, menos.':'Lo que cobra por mes el trabajador del medio, en pesos de comienzos de 2026.';
 legend('legA',ser(D.med));tx();segs('sA',[['Desde 2017','idx'],['En pesos','pesos']],0,v=>{modo=v;tx();draw()});
 oyentes.push(()=>{const f=(t,s)=>[t,es0()?pesos(D.med[s][0]):sg(I[s][k0]-100),es0()?'por mes, el punto de partida':`contra 2017, ${pesos(D.med[s][k0])} por mes`];
  kpis('kA',[f('Sueldo típico del Estado','p'),f('Privado en blanco','f'),f('Informal','i'),['Por cada $100 del privado en blanco, el Estado paga','$'+nf(D.pf[k0]*100),es0()?'en 2017, el punto de partida':`$${nf(D.pf[0]*100)} en 2017`]]);draw()});}
/* brechas */
{let par='pf';const T={pf:['El Estado pagaba 10% más que el privado en blanco y hoy paga 17% menos','Cuántos pesos cobra el empleado típico del Estado por cada peso que cobra el del privado en blanco.','Entre personas parecidas, el Estado hoy paga menos por hora'],
   fi:['El que está en blanco cobra casi el doble que el informal, y cambió poco en diez años','Cuántos pesos cobra el trabajador típico en blanco, o del Estado, por cada peso de un informal.','Entre personas parecidas, el informal cobra bastante menos por hora']};
 const S={pf:[{n:'Estado, por cada peso del privado en blanco',s:'Estado',c:'--s1',v:D.pf,w:3}],fi:[{n:'En blanco, por cada peso de un informal',s:'En blanco',c:'--s1',v:D.fi,w:3},{n:'Estado, por cada peso de un informal',s:'Estado',c:'--s4',v:D.pi,dash:true}]};
 const dB=chart('figB',()=>({series:S[par],ref:1,refL:'1 = cobran lo mismo',refBelow:par==='pf',fy:v=>nf(v,par==='pf'?2:1),fv:v=>nf(v,2),endW:152,
  extra:k=>par==='pf'?`<div style="color:var(--ink2);margin-top:4px">Estado ${pesos(D.med.p[k])} · En blanco ${pesos(D.med.f[k])}</div>`:''}));
 const dF=chart('figF',()=>({series:par==='pf'?[{n:'Estado',s:'Estado',c:'--s1',v:D.prima.p,w:3}]:[{n:'Informal',s:'Informal',c:'--s1',v:D.prima.i,w:3}],ref:0,refL:'0 = igual que en blanco',refBelow:true,shade:true,fy:v=>sg(v),fv:v=>sg(Math.round(v)),endW:112}));
 const cuanto=k=>par==='pf'?`$${nf(D.pf[k]*100)}<span class="u"> por cada $100</span>`:veces(D.fi[k]);
 const upd=()=>{const pr=D.prima[par==='pf'?'p':'i'],q=par==='pf'?'Alguien del Estado':'Un informal',y=Y[k0];
  $('tB').textContent=T[par][0];$('subB').textContent=T[par][1];$('tF').textContent=T[par][2];legend('legB',S[par]);
  kpis('kB',[[`${par==='pf'?'El Estado frente al privado en blanco':'En blanco frente al informal'}, ${y}`,cuanto(k0),par==='pf'?dif(D.pf[k0]):dif(D.fi[k0])],
   ['Lo mismo, en 2017',cuanto(0),dif(D[par][0])],
   [`${q}, por hora, en ${y}`,sg(Math.round(pr[k0])),'contra alguien parecido en blanco'],['Lo mismo, en 2017',sg(Math.round(pr[0])),'contra alguien parecido en blanco']]);dB();dF()};
 segs('sB',[['Estado y privado en blanco','pf'],['En blanco e informal','fi']],0,v=>{par=v;upd()});oyentes.push(upd);}
/* canasta */
const sc=D.smvm.map((v,k)=>v/D.cbt[k]);
{let modo='raz';const TX={raz:['Un solo sueldo típico no alcanza la canasta de una familia de cuatro','Cuántas canastas compra un sueldo típico. La canasta es lo que una familia necesita gastar para no ser pobre. Debajo de 1, no alcanza.'],
   asal:['Siete de cada diez empleados del Estado cobran menos que una canasta','De cada 100 trabajadores, a cuántos su sueldo no les paga la canasta de una familia de cuatro.'],
   hog:['Sumando todo lo que entra en la casa, no llega uno de cada cinco hogares de empleados del Estado','De cada 100 hogares, cuántos no llegan a la canasta de una familia de cuatro, según dónde trabaja quien lo sostiene.']};
 const draw=chart('figD',()=>{const r=modo==='raz';return {series:ser(D[modo]),ref:r?1:null,refL:r?'1 = la canasta completa':'',refBelow:true,zero:!r,fy:v=>r?nf(v,Math.round(v*100)%10?2:1):nf(v,0)+'%',fv:v=>r?nf(v,2):nf(v,1)+'%',endW:140}});

 /* tabla de calor: una fila por año, un color más fuerte cuantos más no llegan */
 const calor=()=>{const q=modo==='hog'?'hog':'asal',box=$('figH');$('tH').textContent=q==='hog'?'De cada 100 hogares, cuántos no llegan a una canasta':'De cada 100 trabajadores, cuántos cobran menos que una canasta';
  if(!box.children.length){box.innerHTML='<i></i>'+SEC.map(s=>`<b>${s[2]}</b>`).join('')+Y.map((y,k)=>`<button type="button" data-k="${k}" aria-label="Elegir ${y}">${y}</button>`+SEC.map(()=>`<span data-f data-k="${k}"></span>`).join('')).join('');box.querySelectorAll('[data-f]').forEach((e,i)=>e.dataset.f='c'+i);
   box.onclick=e=>{const k=e.target.closest('[data-k]');if(k)ponerAnio(+k.dataset.k)}}
  box.querySelectorAll('span').forEach((e,i)=>{const v=D[q][SEC[i%3][0]][Math.floor(i/3)],t=-Math.max(0,v-5)/92;e.textContent=nf(v,0);e.style.background=Mos.color(t);e.style.color=Mos.tinta(t)});
  box.querySelectorAll('[data-k]').forEach(e=>e.classList.toggle('sel',+e.dataset.k===k0))};
 const upd=()=>{const r=modo==='raz',y=Y[k0],f=(t,s)=>[t,r?nf(D.raz[s][k0],2)+'<span class="u"> canastas</span>':nf(D[modo][s][k0],0)+'%',r?contra(D.raz[s]):es0()?'no llega en 2017':`no llega en ${y}, ${nf(D[modo][s][0],0)}% en 2017`];
  $('tD').textContent=TX[modo][0];$('subD').textContent=TX[modo][1];const h=modo==='hog',a=modo==='asal';
  calor();kpis('kD',[f(h?'Hogares de empleados del Estado':a?'Empleados del Estado':'Sueldo típico del Estado','p'),f(h?'Hogares con trabajo en blanco':a?'Trabajadores en blanco':'Privado en blanco','f'),f(h?'Hogares con trabajo informal':a?'Trabajadores informales':'Informal','i'),['Un salario mínimo',nf(sc[k0],2)+'<span class="u"> canastas</span>',contra(sc)]]);draw()};
 legend('legD',ser(D.raz));segs('sD',[['Canastas que compra','raz'],['Trabajadores que no llegan','asal'],['Hogares que no llegan','hog']],0,v=>{modo=v;upd()});oyentes.push(upd);Mov.alEntrar($('figH'),()=>Mov.aparecer([...$('figH').querySelectorAll('span')]));}
/* salario mínimo e inflación */
{const s=[{n:'Sueldo del Estado, contra el privado en blanco',s:'sueldo del Estado',c:'--s1',v:idx(D.pf),w:3},{n:'Salario mínimo, medido en canastas',s:'salario mínimo',c:'--s2',v:idx(sc),dash:true}];
 legend('legE',[...s,{n:'Inflación en un año',c:'--plane'}]);
 const draw=chart('figE',()=>({series:s,ref:100,bars:{v:D.infl},fy:v=>nf(v,0),fv:v=>nf(v,0),endW:170,
  extra:k=>`<div style="color:var(--ink2);margin-top:4px">El Estado paga $${nf(D.pf[k]*100)} por cada $100 del privado · El mínimo compra ${nf(sc[k],2)} canastas${D.infl[k]!=null?` · inflación ${nf(D.infl[k],0)}%`:''}</div>`}));
 oyentes.push(()=>{const y=Y[k0];kpis('kE',[['Un salario mínimo compra',nf(sc[k0],2)+'<span class="u"> canastas</span>',contra(sc)],['Salario mínimo',pesos(D.smvm[k0]),`por mes, en pesos de ${y}`],['Por cada $100 del privado en blanco, el Estado paga','$'+nf(D.pf[k0]*100),es0()?'en 2017, el punto de partida':`$${nf(D.pf[0]*100)} en 2017`],['Inflación en un año',D.infl[k0]==null?'–':nf(D.infl[k0],0)+'%',D.infl[k0]==null?'sin dato para 2017':`de diciembre a febrero, ${y}`]]);draw()});}
/* año y pestañas: un solo panel de controles que pasa de una a otra */
function ponerAnio(k){k0=k;$('anio').value=k;$('anio').setAttribute('aria-valuetext',Y[k]);$('anioT').textContent=Y[k];oyentes.forEach(f=>f())}
$('anio').max=Y.length-1;$('anio').oninput=ev=>ponerAnio(+ev.target.value);ponerAnio(k0);
const FU='Fuente: elaboración propia en base a EPH-INDEC, primer trimestre de cada año.',FUENTE={mapa:FU+' Informal: sin aportes jubilatorios. Es una encuesta: pocos puntos de diferencia pueden ser azar.',sueldos:FU+' Informal: sin aportes jubilatorios. No incluye servicio doméstico ni planes de empleo.',brechas:FU+' Parecido quiere decir con la misma educación, edad, sexo y región.',canasta:FU+' Canasta básica total del INDEC para una familia de cuatro.',minimo:FU+' Salario mínimo, IPC y canastas, promedio de diciembre a febrero.'};
{const VS=Object.keys(FUENTE),ctl=$('ctl'),hh=()=>$('tablero').style.setProperty('--hh',$('dbtop').offsetHeight+'px');
 const ver=h=>{VS.forEach(k=>{$('v-'+k).hidden=k!==h;document.querySelector(`.db .tl a[data-v="${k}"]`).setAttribute('aria-current',k===h?'page':'false')});
  $('slot-'+h).appendChild(ctl);ctl.querySelectorAll('[data-solo]').forEach(x=>x.hidden=x.dataset.solo!==h);$('fuente').textContent=FUENTE[h];hh();Mov.entrar(h)};
 addEventListener('resize',hh);
 document.addEventListener('click',e=>{const a=e.target.closest('.db .tl a[data-v],a[data-ir]');if(!a)return;e.preventDefault();ver(a.dataset.v||a.dataset.ir);
  $('tablero').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})});
 ver('mapa');}
}
