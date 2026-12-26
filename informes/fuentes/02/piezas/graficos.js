{
const D=JSON.parse(document.getElementById('data').textContent),Y=D.anios;
const $=id=>document.getElementById(id);
/* año elegido: mueve los KPI de las cuatro pestañas y se marca en los gráficos */
let k0=Y.length-1;const oyentes=[];
/* tarjetas de cifras: [título, valor, aclaración]; rosa y Abismo se alternan por CSS */
const kpis=(id,f)=>{$(id).innerHTML=f.map(k=>`<div class="kpi"><h3>${k[0]}</h3><div class="v">${k[1]}</div><div class="c">${k[2]}</div></div>`).join('')};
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
 const box=document.getElementById(id),s=box.querySelector('svg'),tip=box.querySelector('.tip');let st=null,t0;
 const draw=()=>{const o=get(),W=s.clientWidth,H=s.clientHeight;if(!W)return;t0??=performance.now();/* el trazo se anima solo la primera vez */const narrow=W<520,ends=!narrow;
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
   g+=`<path ${se.dash?'stroke-dasharray="6 4"':(performance.now()-t0<300?'class="line" pathLength="1000"':'')} d="M${pts.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join('L')}" fill="none" stroke="${css(se.c)}" stroke-width="${se.w||2.25}" stroke-linejoin="round" stroke-linecap="round"/>`;
   const L=se.v.length-1;e.push({y:Yp(se.v[L]),x:X(L),y0:Yp(se.v[L]),se,v:se.v[L]})});
  if(ends){e.sort((a,b)=>a.y-b.y);for(let k=1;k<e.length;k++)if(e[k].y-e[k-1].y<17)e[k].y=e[k-1].y+17;
   e.forEach(t=>{g+=`<circle cx="${t.x}" cy="${t.y0}" r="4" fill="${css(t.se.c)}" stroke="${css('--bg')}" stroke-width="2"/><text x="${t.x+10}" y="${t.y+4}" font-size="13" fill="${css('--ink')}"><tspan font-weight="600">${o.fv(t.v)}</tspan> <tspan fill="${css('--ink2')}">${t.se.s||t.se.n}</tspan></text>`})}
  if(k0<Y.length-1)g+=`<line x1="${X(k0)}" x2="${X(k0)}" y1="${m.t}" y2="${H-m.b}" stroke="${css('--ink')}" stroke-width="1" stroke-opacity=".45"/>`+o.series.filter(se=>se.v[k0]!=null).map(se=>`<circle cx="${X(k0)}" cy="${Yp(se.v[k0])}" r="4.5" fill="${css(se.c)}" stroke="${css('--bg')}" stroke-width="2"/>`).join('');
  g+=`<g class="hl"></g>`;s.innerHTML=g;st={X,Yp,m,W,H,o}};
 s.addEventListener('pointermove',ev=>{if(!st)return;const {X,Yp,m,W,H,o}=st,x=ev.clientX-s.getBoundingClientRect().left;
  let k=0;Y.forEach((y,j)=>{if(Math.abs(X(j)-x)<Math.abs(X(k)-x))k=j});
  let h=`<line x1="${X(k)}" x2="${X(k)}" y1="${m.t}" y2="${H-m.b}" stroke="${css('--ink2')}"/>`;
  o.series.forEach(se=>{if(se.v[k]!=null)h+=`<circle cx="${X(k)}" cy="${Yp(se.v[k])}" r="4.5" fill="${css(se.c)}" stroke="${css('--bg')}" stroke-width="2"/>`});
  s.querySelector('.hl').innerHTML=h;
  tip.innerHTML=`<b>${Y[k]}</b>`+o.series.map(se=>`<div><span style="background:${css(se.c)}"></span>${se.n}: ${o.fv(se.v[k])}</div>`).join('')+(o.extra?o.extra(k):'');
  tip.style.display='block';const tw=tip.offsetWidth;let l=X(k)+14;if(l+tw>W)l=X(k)-tw-14;tip.style.left=Math.max(0,l)+'px';tip.style.top=m.t+'px'});
 s.addEventListener('click',ev=>{if(!st)return;const x=ev.clientX-s.getBoundingClientRect().left;let k=0;Y.forEach((y,j)=>{if(Math.abs(st.X(j)-x)<Math.abs(st.X(k)-x))k=j});ponerAnio(k)});
 s.addEventListener('pointerleave',()=>{tip.style.display='none';const h=s.querySelector('.hl');if(h)h.innerHTML=''});
 const ro=new ResizeObserver(draw);ro.observe(s);
 matchMedia('(prefers-color-scheme: dark)').addEventListener('change',draw);
 const mo=new MutationObserver(draw);mo.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
 return draw;
}
const SEC=[['p','Público','Público','--s1'],['f','Privado registrado','Registrado','--s2'],['i','Privado informal','Informal','--s3',1]];
const ser=src=>SEC.map(([k,n,s,c,d])=>({n,s,c,v:src[k],dash:!!d}));
/* cabecera */
{const sv=document.querySelector('.hero svg');const I={p:idx(D.med.p),f:idx(D.med.f),i:idx(D.med.i)};
 const draw=()=>{const W=sv.clientWidth,H=sv.clientHeight;if(!W)return;const narrow=W<420,m={l:4,r:narrow?110:150,t:24,b:22};
  const lo=55,hi=112,X=k=>m.l+k/9*(W-m.l-m.r),Yp=v=>m.t+(hi-v)/(hi-lo)*(H-m.t-m.b),path=a=>'M'+a.map((v,k)=>X(k).toFixed(1)+','+Yp(v).toFixed(1)).join('L');
  let g=`<defs><linearGradient id="hg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F66C89" stop-opacity=".28"/><stop offset="1" stop-color="#F66C89" stop-opacity="0"/></linearGradient></defs>`;
  [100,80,60].forEach(v=>{g+=`<line x1="${m.l}" x2="${W-m.r}" y1="${Yp(v)}" y2="${Yp(v)}" stroke="#2A5A68" stroke-dasharray="2 5"/><text x="${m.l+30}" y="${Yp(v)-4}" font-family="IBM Plex Mono,monospace" font-size="10" fill="#5E8494">${v}</text>`});
  g+=`<path d="${path(I.f)}" fill="none" stroke="#C9D3DC" stroke-opacity=".55" stroke-width="1.5"/><path d="${path(I.i)}" fill="none" stroke="#C9D3DC" stroke-opacity=".55" stroke-width="1.5" stroke-dasharray="5 4"/>`;
  g+=`<path d="${path(I.p)}L${X(9)},${H-m.b}L${X(0)},${H-m.b}Z" fill="url(#hg)"/><path d="${path(I.p)}" fill="none" stroke="#F66C89" stroke-width="3" stroke-linejoin="round"/>`;
  g+=`<circle cx="${X(0)}" cy="${Yp(100)}" r="4" fill="#013440" stroke="#F66C89" stroke-width="2"/><circle cx="${X(9)}" cy="${Yp(I.p[9])}" r="6" fill="#F66C89"/>`;
  const tx=X(9)+(narrow?10:26);
  g+=`<text x="${tx}" y="${Yp(I.p[9])+4}" font-family="IBM Plex Mono,monospace" font-size="${narrow?20:26}" fill="#F66C89">−34%</text><text x="${tx}" y="${Yp(I.p[9])+21}" font-family="IBM Plex Mono,monospace" font-size="11" fill="#C9D3DC">público</text>`;
  g+=`<text x="${tx}" y="${Yp(I.f[9])-2}" font-family="IBM Plex Mono,monospace" font-size="11" fill="#9FB0C0">registrado −14%</text><text x="${tx}" y="${Yp(I.i[9])-18}" font-family="IBM Plex Mono,monospace" font-size="11" fill="#9FB0C0">informal −9%</text>`;
  g+=`<text x="${m.l}" y="${H-4}" font-family="IBM Plex Mono,monospace" font-size="11" fill="#9FB0C0">2017</text><text x="${X(9)}" y="${H-4}" text-anchor="end" font-family="IBM Plex Mono,monospace" font-size="11" fill="#9FB0C0">2026</text>`;
  sv.innerHTML=g};
 const ro=new ResizeObserver(draw);ro.observe(sv);}
const pesos=v=>'$'+nf(v),veces=v=>nf(v,2)+'<span class="u"> veces</span>',ult=()=>k0===Y.length-1,es0=()=>k0===0;
const dif=v=>{const d=Math.round((v-1)*100);return d?`${Math.abs(d)}% ${d<0?'menos':'más'} por mes`:'cobran lo mismo por mes'};
/* sueldos */
{let modo='idx';const I={p:idx(D.med.p),f:idx(D.med.f),i:idx(D.med.i)};
 const draw=chart('figA',()=>modo==='idx'?{series:ser(I),ref:100,fy:v=>sg(v-100),fv:v=>sg(v-100),endW:130}:{series:ser(D.med),fy:v=>'$'+nf(v/1e6,1)+'M',fv:v=>'$'+nf(v/1000,0)+' mil',endW:170});
 const tx=()=>$('subA').textContent=modo==='idx'?'Cambio del ingreso mensual real mediano respecto de 2017.':'Ingreso mensual mediano, en pesos de comienzos de 2026.';
 legend('legA',ser(D.med));tx();segs('sA',[['Desde 2017','idx'],['En pesos','pesos']],0,v=>{modo=v;tx();draw()});
 oyentes.push(()=>{const f=(t,s)=>[t,es0()?pesos(D.med[s][0]):sg(I[s][k0]-100),es0()?'por mes, el punto de partida':`contra 2017, ${pesos(D.med[s][k0])} por mes`];
  kpis('kA',[f('Sueldo mediano público','p'),f('Privado registrado','f'),f('Privado informal','i'),['Público por cada peso de un registrado',nf(D.pf[k0],2),es0()?dif(D.pf[0]):`en 2017 eran ${nf(D.pf[0],2)}`]]);draw()});}
/* brechas */
{let par='pf';const T={pf:['El sueldo público pasó de estar 10% arriba del privado registrado a 17% abajo','Sueldo público mediano por cada peso del privado registrado.','A trabajadores parecidos, el Estado hoy paga menos por hora'],
   fi:['Un registrado cobra casi el doble que un informal, y cambió poco en diez años','Sueldo registrado mediano por cada peso de uno informal.','A trabajadores parecidos, el informal cobra bastante menos por hora']};
 const S={pf:[{n:'Público / privado registrado',s:'público / reg.',c:'--s1',v:D.pf,w:3}],fi:[{n:'Registrado / informal',s:'reg. / inf.',c:'--s1',v:D.fi,w:3},{n:'Público / informal',s:'púb. / inf.',c:'--s4',v:D.pi,dash:true}]};
 const dB=chart('figB',()=>({series:S[par],ref:1,refL:'1 = cobran lo mismo',refBelow:par==='pf',fy:v=>nf(v,par==='pf'?2:1),fv:v=>nf(v,2),endW:138,
  extra:k=>par==='pf'?`<div style="color:var(--ink2);margin-top:4px">Público ${pesos(D.med.p[k])} · Registrado ${pesos(D.med.f[k])}</div>`:''}));
 const dF=chart('figF',()=>({series:par==='pf'?[{n:'Público',s:'Público',c:'--s1',v:D.prima.p,w:3}]:[{n:'Privado informal',s:'Informal',c:'--s1',v:D.prima.i,w:3}],ref:0,refL:'0 = igual que un registrado',refBelow:true,shade:true,fy:v=>sg(v),fv:v=>sg(Math.round(v)),endW:112}));
 const upd=()=>{const pr=D.prima[par==='pf'?'p':'i'],q=par==='pf'?'Un estatal':'Un informal',y=Y[k0];
  $('tB').textContent=T[par][0];$('subB').textContent=T[par][1];$('tF').textContent=T[par][2];legend('legB',S[par]);
  kpis('kB',[[`${par==='pf'?'Público / registrado':'Registrado / informal'} en ${y}`,veces(D[par][k0]),par==='pf'?dif(D.pf[k0]):`por mes, ${pesos(D.med.f[k0])} contra ${pesos(D.med.i[k0])}`],
   ['El mismo cociente en 2017',veces(D[par][0]),dif(D[par][0])],
   [`${q} por hora, a iguales características, en ${y}`,sg(Math.round(pr[k0])),'frente a un privado registrado'],['La misma diferencia en 2017',sg(Math.round(pr[0])),'por hora, a iguales características']]);dB();dF()};
 segs('sB',[['Público y registrado','pf'],['Registrado e informal','fi']],0,v=>{par=v;upd()});oyentes.push(upd);}
/* canasta */
const sc=D.smvm.map((v,k)=>v/D.cbt[k]);
{let modo='raz';const TX={raz:['Ni el sueldo mediano registrado ni el público alcanzan la canasta de una familia de cuatro','Canastas básicas totales que compra un sueldo mediano. Debajo de 1, un solo sueldo no alcanza para que el hogar no sea pobre.'],
   asal:['Siete de cada diez estatales cobran menos que una canasta','Asalariados cuyo sueldo no alcanza una canasta básica total de una familia de cuatro.'],
   hog:['Con todos los ingresos del hogar, uno de cada cinco hogares estatales no llega','Hogares cuyo ingreso total no alcanza una canasta de una familia de cuatro, según el sector de quien lo encabeza.']};
 const draw=chart('figD',()=>{const r=modo==='raz';return {series:ser(D[modo]),ref:r?1:null,refL:r?'1 = la canasta completa':'',refBelow:true,zero:!r,fy:v=>r?nf(v,Math.round(v*100)%10?2:1):nf(v,0)+'%',fv:v=>r?nf(v,2):nf(v,1)+'%',endW:140}});
 const upd=()=>{const r=modo==='raz',y=Y[k0],f=(t,s)=>[t,r?nf(D.raz[s][k0],2)+'<span class="u"> canastas</span>':nf(D[modo][s][k0],0)+'%',es0()?(r?'compra en 2017':'no llega en 2017'):`${r?'compra':'no llega'} en ${y}, ${r?nf(D.raz[s][0],2):nf(D[modo][s][0],0)+'%'} en 2017`];
  $('tD').textContent=TX[modo][0];$('subD').textContent=TX[modo][1];const h=modo==='hog',a=modo==='asal';
  kpis('kD',[f(h?'Hogares de estatales':a?'Asalariados públicos':'Sueldo mediano público','p'),f(h?'Hogares de registrados':a?'Asalariados registrados':'Privado registrado','f'),f(h?'Hogares de informales':a?'Asalariados informales':'Privado informal','i'),['Un salario mínimo',nf(sc[k0],2)+'<span class="u"> canastas</span>',es0()?'compra en 2017':`compra en ${y}, ${nf(sc[0],2)} en 2017`]]);draw()};
 legend('legD',ser(D.raz));segs('sD',[['Canastas que compra','raz'],['Asalariados que no llegan','asal'],['Hogares que no llegan','hog']],0,v=>{modo=v;upd()});oyentes.push(upd);}
/* salario mínimo e inflación */
{const s=[{n:'Público / privado registrado',s:'público / reg.',c:'--s1',v:idx(D.pf),w:3},{n:'Canastas que compra un salario mínimo',s:'mínimo / canasta',c:'--s2',v:idx(sc),dash:true}];
 legend('legE',[...s,{n:'Inflación interanual',c:'--plane'}]);
 const draw=chart('figE',()=>({series:s,ref:100,bars:{v:D.infl},fy:v=>nf(v,0),fv:v=>nf(v,0),endW:170,
  extra:k=>`<div style="color:var(--ink2);margin-top:4px">Cociente ${nf(D.pf[k],2)} · El mínimo compra ${nf(sc[k],2)} canastas${D.infl[k]!=null?` · inflación ${nf(D.infl[k],0)}%`:''}</div>`}));
 oyentes.push(()=>{const y=Y[k0];kpis('kE',[['Un salario mínimo compra',nf(sc[k0],2)+'<span class="u"> canastas</span>',es0()?'en 2017':`en ${y}, ${nf(sc[0],2)} en 2017`],['Salario mínimo',pesos(D.smvm[k0]),`por mes a comienzos de ${y}, en pesos de entonces`],['Público por cada peso de un registrado',nf(D.pf[k0],2),es0()?'en 2017':`en ${y}, ${nf(D.pf[0],2)} en 2017`],['Inflación interanual',D.infl[k0]==null?'–':nf(D.infl[k0],0)+'%',D.infl[k0]==null?'sin dato para 2017':`de diciembre a febrero, ${y}`]]);draw()});}
/* año y pestañas: un solo panel de controles que pasa de una a otra */
function ponerAnio(k){k0=k;$('anio').value=k;$('anio').setAttribute('aria-valuetext',Y[k]);$('anioT').textContent=Y[k];oyentes.forEach(f=>f())}
$('anio').max=Y.length-1;$('anio').oninput=ev=>ponerAnio(+ev.target.value);ponerAnio(k0);
const FU='Fuente: elaboración propia en base a EPH-INDEC, primer trimestre de cada año.',FUENTE={sueldos:FU+' Asalariados, sin servicio doméstico ni planes de empleo.',brechas:FU+' A iguales características quiere decir misma educación, edad, sexo y región.',canasta:FU+' Canasta del INDEC para 3,09 adultos equivalentes.',minimo:FU+' Salario mínimo, IPC y canastas, promedio de diciembre a febrero.'};
{const VS=Object.keys(FUENTE),ctl=$('ctl'),hh=()=>$('tablero').style.setProperty('--hh',$('dbtop').offsetHeight+'px');
 const ver=h=>{VS.forEach(k=>{$('v-'+k).hidden=k!==h;document.querySelector(`.db .tl a[data-v="${k}"]`).setAttribute('aria-current',k===h?'page':'false')});
  $('slot-'+h).appendChild(ctl);ctl.querySelectorAll('[data-solo]').forEach(x=>x.hidden=x.dataset.solo!==h);$('fuente').textContent=FUENTE[h];hh()};
 addEventListener('resize',hh);
 document.addEventListener('click',e=>{const a=e.target.closest('.db .tl a[data-v],a[data-ir]');if(!a)return;e.preventDefault();ver(a.dataset.v||a.dataset.ir);
  $('tablero').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})});
 ver('sueldos');}
}
