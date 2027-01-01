{
const D=JSON.parse(document.getElementById('data').textContent);
const MES=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
const lab=d=>MES[+d.slice(5)-1]+'-'+d.slice(2,4);
const nf=(v,dec=0)=>v==null?'–':v.toLocaleString('es-AR',{minimumFractionDigits:dec,maximumFractionDigits:dec});
const css=v=>getComputedStyle(document.getElementById('tablero')).getPropertyValue(v).trim();
const $=id=>document.getElementById(id);
const sig=(v,d=0)=>(v>0?'+':v<0?'−':'')+nf(Math.abs(v),d);
/* tarjetas de cifras: [título, valor, aclaración]; rosa y Abismo se alternan por CSS */
/* lo que baja va en rojo y lo que sube en verde; un cuarto elemento en true deja la tarjeta neutra */
const va=s=>s.replace(/([+−])\d[\d.,]*(%| mil)?/g,(m,g)=>`<b class="va ${g==='+'?'sube':'baja'}">${m}</b>`);
const kpis=(id,f)=>{$(id).innerHTML=f.map(k=>{const q=k[3]?x=>x:va;return `<div class="kpi"><h3>${k[0]}</h3><div class="v">${q(k[1])}</div><div class="c">${q(k[2])}</div></div>`}).join('');Mov.cifras($(id))};
const segs=(id,opts,def,fn)=>{const el=$(id);el.innerHTML=opts.map((o,i)=>`<button type="button" data-i="${i}" aria-pressed="${i===def}">${o[0]}</button>`).join('');
  el.onclick=ev=>{const b=ev.target.closest('button');if(!b)return;[...el.children].forEach(x=>x.setAttribute('aria-pressed',x===b));fn(opts[+b.dataset.i][1])}};
function nice(lo,hi,n){const st=(hi-lo)/n,p=10**Math.floor(Math.log10(st)),m=[1,2,2.5,5,10].find(k=>k*p>=st)*p;const out=[];for(let v=Math.ceil(lo/m)*m;v<=hi+1e-9;v+=m)out.push(+v.toFixed(6));return out}
function chart(id,o){
  const box=document.getElementById(id),s=box.querySelector('svg'),tip=box.querySelector('.tip');
  let st={};const vis=()=>o.series.filter(se=>!se.off);
  const draw=modo=>{
    const W=s.clientWidth,H=s.clientHeight;if(!W)return;
    const narrow=W<520,ends=!narrow&&o.ends!==false;
    const m={l:narrow?44:58,r:ends?(o.endW||150):12,t:12,b:28};
    const iEnd=o.to?o.to():o.dates.length-1;const idx=o.dates.map((d,i)=>i).filter(i=>i>=o.from()&&i<=iEnd&&o.keep(i));
    const vals=vis().flatMap(se=>idx.map(i=>se.v[i]).filter(v=>v!=null));
    let lo=Math.min(...vals,o.ref??Infinity),hi=Math.max(...vals,o.ref??-Infinity);const pad=(hi-lo)*.08;lo-=pad;hi+=pad;
    let ty=nice(lo,hi,narrow?4:5);if(ty.length<4)ty=nice(lo,hi,narrow?5:8);lo=Math.min(lo,ty[0]);hi=Math.max(hi,ty[ty.length-1]);
    const i0=o.from(),i1=Math.max(iEnd,i0+1);
    const X=i=>m.l+(i-i0)/(i1-i0)*(W-m.l-m.r),Y=v=>m.t+(hi-v)/(hi-lo)*(H-m.t-m.b);
    let g='';
    ty.forEach(v=>{g+=`<line x1="${m.l}" x2="${W-m.r}" y1="${Y(v)}" y2="${Y(v)}" stroke="${css('--rule')}"/><text x="${m.l-8}" y="${Y(v)+4}" text-anchor="end" font-size="12" fill="${css('--mute')}">${o.fy(v)}</text>`});
    if(o.shade&&lo<o.shade.at){const t=Math.min(o.shade.at,hi);g+=`<rect x="${m.l}" y="${Y(t)}" width="${W-m.l-m.r}" height="${Y(lo)-Y(t)}" fill="${css('--neg')}" fill-opacity=".1"/><text x="${W-m.r-8}" y="${Y(lo)-8}" text-anchor="end" font-size="12" fill="${css('--neg')}">${W-m.l-m.r>250?o.shade.label:'Pierde'}</text>`}
    if(o.ref!=null)g+=`<line x1="${m.l}" x2="${W-m.r}" y1="${Y(o.ref)}" y2="${Y(o.ref)}" stroke="${css('--ink2')}" stroke-dasharray="3 3"/>`;
    const span=(i1-i0)/12,stepY=span>6?(narrow?3:2):1;
    const short=span<=2.5,mstep=[2,3,6].find(k=>(W-m.l-m.r)*k/12/span>=56)||6;
    o.dates.forEach((d,i)=>{if(i<i0||i>i1)return;const mo=+d.slice(5),y=+d.slice(0,4);let t;
      if(short){if((mo-1)%mstep)return;t=mo==1?String(y):lab(d)}else{if(mo!==1||y%stepY)return;t=String(y)}
      g+=`<line x1="${X(i)}" x2="${X(i)}" y1="${H-m.b}" y2="${H-m.b+4}" stroke="${css('--mute')}"/><text x="${X(i)}" y="${H-8}" text-anchor="middle" font-size="12" fill="${css('--mute')}">${t}</text>`});
    const endsY=[];
    vis().forEach(se=>{const pts=idx.filter(i=>se.v[i]!=null).map(i=>[X(i),Y(se.v[i])]);if(!pts.length)return;
      const dstr='M'+pts.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join('L');
      g+=`<path ${se.dash?`stroke-dasharray="${se.dash}"`:''} data-n="${se.n}" d="${dstr}" fill="none" stroke="${css(se.c)}" stroke-width="${se.w||2}" stroke-linejoin="round" stroke-linecap="round"/>`;
      const last=pts[pts.length-1];endsY.push({y:last[1],x:last[0],se,v:se.v[idx[idx.length-1]],i:idx[idx.length-1]})});
    if(ends){endsY.sort((a,b)=>a.y-b.y);for(let k=1;k<endsY.length;k++)if(endsY[k].y-endsY[k-1].y<17)endsY[k].y=endsY[k-1].y+17;
      endsY.forEach(e=>{g+=`<circle data-fin="${e.se.n}" cx="${e.x}" cy="${Y(e.v)}" r="4" fill="${css(e.se.c)}" stroke="${css('--bg')}" stroke-width="2"/><text data-fin="${e.se.n}" x="${e.x+10}" y="${e.y+4}" font-size="13" fill="${css('--ink')}"><tspan font-weight="600">${o.fv(e.v)}</tspan> <tspan fill="${css('--ink2')}">${e.se.s||e.se.n}</tspan>${!o.sinIa&&e.se.ia&&e.se.ia[e.i]!=null?`<tspan fill="${css('--ink2')}"> · </tspan><tspan font-weight="600" fill="${css(e.se.ia[e.i]<0?'--neg':'--ink')}">${e.se.ia[e.i]>0?'+':''}${nf(e.se.ia[e.i],1)}% i.a.</tspan>`:''}</text>`})}
    g+=`<g id="${id}h"></g><rect x="${m.l}" y="${m.t}" width="${W-m.l-m.r}" height="${H-m.t-m.b}" fill="transparent"/>`;
    s.innerHTML=g;st={X,Y,idx,m,H,W};
    Mov.lineas(s,{caja:[m.l,W-m.l-m.r,H],series:vis().map(se=>({n:se.n,p:se.v.map((v,i)=>v==null||!o.keep(i)?null:[X(i),Y(v)])})),fines:ends?endsY.map(e=>({n:e.se.n,x:e.x,y:Y(e.v),ty:e.y})):[]},typeof modo==='string'?modo:'cambia');
  };
  const move=ev=>{const r=s.getBoundingClientRect(),x=ev.clientX-r.left;const {X,Y,idx,m,H,W}=st;if(!idx)return;
    let best=idx[0];idx.forEach(i=>{if(Math.abs(X(i)-x)<Math.abs(X(best)-x))best=i});
    if(x<m.l-10||x>W-m.r+10){hide();return}
    const h=s.querySelector('#'+o.idh);let g=`<line x1="${X(best)}" x2="${X(best)}" y1="${m.t}" y2="${H-m.b}" stroke="${css('--ink2')}"/>`;
    vis().forEach(se=>{const v=se.v[best];if(v!=null)g+=`<circle cx="${X(best)}" cy="${Y(v)}" r="4.5" fill="${css(se.c)}" stroke="${css('--bg')}" stroke-width="2"/>`});
    h.innerHTML=g;
    tip.innerHTML=`<b>${lab(o.dates[best])}</b>`+vis().map(se=>`<div><span style="background:${css(se.c)}"></span>${se.n}: ${o.fv(se.v[best])}</div>`).join('')+(o.extra?o.extra(best):'');
    tip.style.display='block';const tw=tip.offsetWidth;let left=X(best)+14;if(left+tw>W)left=X(best)-tw-14;tip.style.left=Math.max(0,left)+'px';tip.style.top=m.t+'px'};
  const hide=()=>{tip.style.display='none';const h=s.querySelector('#'+o.idh);if(h)h.innerHTML=''};
  o.idh=id+'h';s.addEventListener('pointermove',move);s.addEventListener('pointerleave',hide);
  new ResizeObserver(()=>{if(s.clientWidth!==st.W||s.clientHeight!==st.H)draw('fijo')}).observe(s);Mov.alEntrar(box,()=>draw('entra'));
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change',draw);
  new MutationObserver(draw).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  return draw;
}
const sw=se=>se.dash?`background:repeating-linear-gradient(90deg,var(${se.c}) 0 ${se.dash.split(' ')[0]}px,transparent 0 ${(+se.dash.split(' ')[0])+(+se.dash.split(' ')[1])}px)`:`background:var(${se.c})`;
const legend=(id,ser)=>document.getElementById(id).innerHTML=ser.map(se=>`<span><i style="${sw(se)}"></i>${se.n}</span>`).join('');
const E=D.emp,R=D.rem;
const isSac=i=>/-(06|12)$/.test(R.d[i]);
/* período: uno solo para Empleo, Sueldos y Canasta */
const N23='2023-11',per={a:E.d.indexOf(N23),b:E.d.length-1};
const oyentes=[];
{const el=$('slP'),F=E.d,N=F.length-1,PRE=[[N-12,'1 año'],[F.indexOf(N23),'nov-23'],[N-60,'5 años'],[0,'Todo']];
 el.classList.add('slicer');
 el.innerHTML=`<div class="hd2"><h3>Período</h3><span class="rng"></span></div><div class="dual"><div class="trk"><div class="fl"></div></div><input type="range" aria-label="Inicio del período"><input type="range" aria-label="Fin del período"></div><div class="seg" role="group" aria-label="Períodos rápidos">${PRE.map(p=>`<button type="button" data-a="${p[0]}">${p[1]}</button>`).join('')}</div>`;
 const [A,B]=el.querySelectorAll('input'),fl=el.querySelector('.fl'),bt=[...el.querySelectorAll('button')];
 [A,B].forEach(x=>{x.min=0;x.max=N;x.step=1});A.value=per.a;B.value=per.b;
 const upd=src=>{let a=+A.value,b=+B.value;if(b-a<6){if(src===A)a=Math.max(0,b-6);else b=Math.min(N,a+6);if(b-a<6)a=b-6<0?0:b-6,b=a+6;A.value=a;B.value=b}
  per.a=a;per.b=b;const p=v=>v/N*100;fl.style.left=p(a)+'%';fl.style.width=p(b)-p(a)+'%';
  el.querySelector('.rng').textContent=lab(F[a])+' a '+lab(F[b]);A.setAttribute('aria-valuetext',lab(F[a]));B.setAttribute('aria-valuetext',lab(F[b]));
  bt.forEach(x=>x.setAttribute('aria-pressed',b===N&&+x.dataset.a===a));oyentes.forEach(f=>f())};
 A.oninput=()=>upd(A);B.oninput=()=>upd(B);bt.forEach(x=>x.onclick=()=>{A.value=x.dataset.a;B.value=N;upd()});
 var iniciar=upd;}
/* el mismo período en la serie de remuneraciones; las comparaciones saltean los meses con aguinaldo */
const rI=k=>Math.max(0,R.d.indexOf(E.d[k])),rem=()=>{let a=rI(per.a),b=rI(per.b);const a0=a,b0=b;while(isSac(a))a++;while(isSac(b))b--;return {a,b,a0,b0}};
/* cabecera: el gráfico del salario mediano, con la gente parada sobre la línea */
{const sv=document.querySelector('header .marco-f svg'),pts=R.d.map((d,i)=>({d,v:R.med[i],p:R.prom[i]})).filter(o=>!/-(06|12)$/.test(o.d)&&o.d>='2017-08'),N=pts.length,f=pts[0],l=pts[N-1];
 const geo=(W,H)=>{const m={l:12,r:W<420?92:104,t:12,b:24},all=pts.flatMap(o=>[o.v,o.p]),lo=Math.min(...all)*.93,hi=Math.max(...all)*1.03;return {m,X:k=>m.l+k/(N-1)*(W-m.l-m.r),Y:v=>m.t+(hi-v)/(hi-lo)*(H-m.t-m.b)}};
 /* e: cuánto bajó cada punto, de 0 (todos como en agosto de 2017) a 1 (el valor real). Baja con el mismo ritmo que la gente (assets/puntos.js) */
 let e=pts.map(()=>0),k=0,id=0;const T='"Instrument Sans",system-ui,sans-serif';
 const draw=()=>{const W=sv.clientWidth,H=sv.clientHeight;if(!W)return;const narrow=W<420,{m,X,Y}=geo(W,H),y=(o,i,c)=>Y(f[c]+(o[c]-f[c])*e[i]),path=c=>'M'+pts.map((o,i)=>X(i).toFixed(1)+','+y(o,i,c).toFixed(1)).join('L'),fin=e[N-1],ye=y(l,N-1,'v'),yp=y(l,N-1,'p'),x=X(N-1)+(narrow?14:18);
  let g='<defs><linearGradient id="hg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F66C89" stop-opacity=".28"/><stop offset="1" stop-color="#F66C89" stop-opacity="0"/></linearGradient></defs>';
  [.25,.5,.75].forEach(q=>{const yy=m.t+q*(H-m.t-m.b);g+=`<line x1="${m.l}" x2="${W-m.r}" y1="${yy}" y2="${yy}" stroke="#2A5A68" stroke-dasharray="2 5"/>`});
  g+=`<path d="${path('p')}" fill="none" stroke="#C9D3DC" stroke-opacity=".45" stroke-width="1.5"/><path d="${path('v')}L${X(N-1)},${H-m.b}L${X(0)},${H-m.b}Z" fill="url(#hg)"/><path d="${path('v')}" fill="none" stroke="#F66C89" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>`;
  g+=`<g font-family='${T}' font-size="13" fill="#C9D3DC"><g opacity="${Math.max(0,fin*2-1)}"><text x="${x}" y="${ye-2}" font-family='"Instrument Serif",serif' font-size="${narrow?34:42}" fill="#F66C89">${sig(Math.round((l.v/f.v-1)*100))}%</text><text x="${x}" y="${ye+17}">desde ${lab(f.d)}</text></g><text x="${x}" y="${yp+4}" fill="#9FB0C0">promedio</text><text x="${m.l}" y="${H-4}" fill="#9FB0C0">${f.d.slice(0,4)}</text><text x="${W-m.r}" y="${H-4}" text-anchor="end" fill="#9FB0C0">${l.d.slice(0,4)}</text></g>`;
  sv.innerHTML=g};
 const gente=(m,q)=>{const {m:mm,X,Y}=geo(m.w,m.h),an=m.w-mm.l-mm.r,cada=Math.max(3,Math.ceil(13*(N-1)/an)),r=Math.min(5.4,an*cada/(N-1)*.36),pie=x=>1.845*x+1,t=[];
  const pone=(i,r,c,mas)=>t.push({x:m.x+X(i),y:m.y+Y(q?pts[i].v:f.v)-pie(r),r,c,...mas});
  for(let i=cada;i<N-2;i+=cada)pone(i,r,PAPEL);pone(0,r*1.5,PAPEL);pone(N-1,r*2,ROSA,{saluda:!!q});return {t}};
 const baja=q=>{cancelAnimationFrame(id);k=q;if(quieto.matches){e=e.map(()=>q);return draw()}
  const de=e.slice(),t0=performance.now(),paso=t=>{let va=false;e=de.map((a,i)=>{const u=Math.min(1,Math.max(0,(t-t0-i/(N-1)*260)/900));if(u<1)va=true;return a+(q-a)*suave(u)});draw();if(va)id=requestAnimationFrame(paso)};id=requestAnimationFrame(paso)};
 new ResizeObserver(draw).observe(sv);
 animarFigura({caja:'header .marco-f',n:48,figura:gente,alPaso:q=>{if(q!==k||quieto.matches)baja(q)}});
 animarFigura({caja:'.pdn .marco-f',n:100,figura:figuras({cubre:D.cubre}).cobertura});}
/* empleo */
const serE=[{n:'Total registrado',s:'Total',c:'--ink',v:E.total.map(v=>+(v/E.total[E.d.indexOf('2023-11')]*100).toFixed(2)),w:2.75},{n:'Asalariados privados',s:'Privados',c:'--s1',v:E.priv_i},{n:'Asalariados públicos',s:'Públicos',c:'--s2',v:E.pub_i,off:true,dash:'7 4'},{n:'Casas particulares',s:'Casas part.',c:'--s3',v:E.casas_i,off:true,dash:'2 4',w:2.5},{n:'Monotributo',s:'Monotributo',c:'--s4',v:E.mono_i},{n:'Autónomos',s:'Autónomos',c:'--s5',v:E.auto_i,off:true,dash:'10 4'}];
const keyE=['total','priv','pub','casas','mono','auto'];
const drawE=chart('figE',{dates:E.d,series:serE,from:()=>per.a,to:()=>per.b,keep:()=>true,ref:100,fy:v=>nf(v,Number.isInteger(v)?0:1),fv:v=>nf(v,1),endW:140,
  extra:i=>`<div style="color:var(--ink2);margin-top:4px">Puestos: ${serE.filter(se=>!se.off).map((se,k)=>`${se.s} ${nf(E[keyE[serE.indexOf(se)]][i],0)} mil`).join(' · ')}</div>`});
{const box=$('legE');
 const paint=()=>{box.innerHTML=serE.map((se,k)=>`<button type="button" class="chip" data-k="${k}" aria-pressed="${!se.off}"><i style="${sw(se)}"></i>${se.n}</button>`).join('')};
 paint();
 box.onclick=ev=>{const b=ev.target.closest('button');if(!b)return;const se=serE[+b.dataset.k];if(!se.off&&serE.filter(x=>!x.off).length===1)return;se.off=!se.off;const k=b.dataset.k;paint();box.querySelector(`[data-k="${k}"]`).focus({preventScroll:true});drawE()};
 oyentes.push(()=>{const {a,b}=per,sum=i=>E.priv[i]+E.pub[i],k=(t,f)=>[t,nf(f(b),0)+'<span class="u"> mil</span>',`${sig(Math.round(f(b)-f(a)))} mil desde ${lab(E.d[a])}`];
  kpis('kE',[k('Asalariados privados',i=>E.priv[i]),k('Asalariados públicos',i=>E.pub[i]),k('Monotributistas, sin el social',i=>E.mono[i]),k('Asalariados, privados y públicos',sum)]);drawE()});}
/* empleo privado por provincia y por sector, sin estacionalidad */
{const PR=D.prov,RA=D.ramas,np=Object.keys(PR),nr=Object.keys(RA),CORTO={'Ciudad de Buenos Aires':'CABA','Santiago del Estero':'Sgo. del Estero'};
 let med='pct';const sv=$('figM').querySelector('svg'),tipM=$('figM').querySelector('.tip'),mos=$('figS');
 const dif=s=>{const a=s[per.a],b=s[per.b];return {a,b,d:b-a,p:(b/a-1)*100}};
 /* color: del gris neutro al coral si baja y al azul si sube; el tope se ajusta al período */
 const BAJA=[[236,232,226],[246,108,137],[150,24,58]],SUBE=[[236,232,226],[126,168,202],[1,52,64]];
 const rgb=t=>{const P=t<0?BAJA:SUBE,x=Math.min(1,Math.abs(t))*2,i=Math.min(1,Math.floor(x)),u=x-i;return P[i].map((c,k)=>Math.round(c+(P[i+1][k]-c)*u))};
 const color=t=>`rgb(${rgb(t)})`,tinta=t=>{const [r,g,b]=rgb(t).map(v=>(v/=255)<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*r+.7152*g+.0722*b>.2?'#013440':'#fff'};
 const tope=()=>{const v=[...np.map(k=>PR[k]),...nr.map(k=>RA[k])].map(s=>Math.abs(dif(s).p)).sort((a,b)=>a-b),q=v[Math.floor(v.length*.85)];return [2,5,10,15,20,30,50].find(x=>x>=q)||80};
 const pc=v=>sig(v,1)+'%',mil=v=>Math.abs(v)<.05?'0':sig(v,Math.abs(v)<10?1:0)+' mil',ver=x=>med==='pct'?pc(x.p):mil(x.d);
 /* mapa */
 const caja=Object.values(D.mapa).flatMap(o=>[...o.t.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map(m=>[+m[1],+m[2]])),X0=Math.min(...caja.map(p=>p[0])),X1=Math.max(...caja.map(p=>p[0])),Y0=Math.min(...caja.map(p=>p[1])),Y1=Math.max(...caja.map(p=>p[1]));
 let T=null;
 const armar=()=>{const W=sv.clientWidth,H=sv.clientHeight;if(!W)return false;if(T&&T.W===W&&T.H===H)return true;
  const lado=Math.min(66,W*.2),s=Math.min((W-2*lado)/(X1-X0),(H-6)/(Y1-Y0)),ox=(W-(X1-X0)*s)/2-X0*s,oy=(H-(Y1-Y0)*s)/2-Y0*s;T={W,H,s,x:v=>ox+v*s,y:v=>oy+v*s};
  sv.innerHTML=`<g transform="translate(${ox} ${oy}) scale(${s})">${np.map(k=>`<path class="pv" data-f="${k}" data-p="${k}" d="${D.mapa[k].t}"/>`).join('')}<path d="${D.mapa.Malvinas.t}" fill="#D9D4CC"/></g>${np.map(k=>{const [x,y]=D.mapa[k].c;return `<circle class="ci" data-c="${k}" cx="${T.x(x)}" cy="${T.y(y)}" r="0"/>`}).join('')}<g class="tx"></g>`;
  return true};
 const rotulos=E=>{/* se nombran los extremos; el resto, al tocar */
  const o=np.slice().sort((a,b)=>(med==='pct'?E[a].p-E[b].p:E[a].d-E[b].d)),q=[...new Set([o[0],o[1],o[o.length-1]])].filter(k=>med==='pct'?Math.abs(E[k].p)>=.05:Math.abs(E[k].d)>=.05),pos={i:[],d:[]};
  q.forEach(k=>{const [cx,cy]=D.mapa[k].c,l=(cx-X0)/(X1-X0)<.42&&cy<(Y0+Y1)*.62?'i':'d';pos[l].push({k,x:T.x(cx),y:T.y(cy)})});
  let g='';for(const l of ['i','d']){const L=pos[l].sort((a,b)=>a.y-b.y);L.forEach((e,i)=>{e.t=Math.max(14,Math.min(T.H-36,e.y));if(i&&e.t-L[i-1].t<38)e.t=L[i-1].t+38});
   L.forEach(e=>{const tx=l==='i'?0:T.W,nom=(CORTO[e.k]||e.k),an=l==='i'?'start':'end',pal=nom.length>11&&nom.includes(' ')?[nom.slice(0,nom.lastIndexOf(' ')),nom.slice(nom.lastIndexOf(' ')+1)]:[nom],w=Math.max(...pal.map(p=>p.length))*6.3+6;
    g+=`<path d="M${l==='i'?w:T.W-w} ${e.t-4}L${e.x} ${e.y}" stroke="${css('--ink2')}" stroke-width="1" fill="none"/><circle cx="${e.x}" cy="${e.y}" r="2.5" fill="${css('--ink')}"/><text font-size="12" style="font-family:inherit" fill="${css('--ink')}" text-anchor="${an}">${pal.map((p,i)=>`<tspan x="${tx}" y="${e.t+i*13}">${p}</tspan>`).join('')}<tspan x="${tx}" y="${e.t+pal.length*13+2}" font-weight="600" font-size="13">${ver(E[e.k])}</tspan></text>`})}
  sv.querySelector('.tx').innerHTML=g};
 /* mosaico: rectángulos de área proporcional a los puestos, lo más cuadrados que se pueda */
 const cuadrar=(it,x,y,w,h)=>{const out=[],S=it.reduce((s,i)=>s+i.v,0);it=it.map(i=>({...i,a:i.v/S*w*h}));
  while(it.length){const c=Math.min(w,h),peor=f=>{const s=f.reduce((q,i)=>q+i.a,0),l=s/c;return Math.max(...f.map(i=>Math.max(l*l/i.a,i.a/(l*l))))};let n=1;while(n<it.length&&peor(it.slice(0,n+1))<=peor(it.slice(0,n)))n++;
   const f=it.splice(0,n),l=f.reduce((q,i)=>q+i.a,0)/c;let p=0;f.forEach(i=>{const k=i.a/l;out.push(w>=h?{...i,x,y:y+p,w:l,h:k}:{...i,x:x+p,y,w:k,h:l});p+=k});if(w>=h){x+=l;w-=l}else{y+=l;h-=l}}return out};
 const mosaico=(E,M)=>{const W=mos.clientWidth,H=mos.clientHeight;if(!W)return;
  const c=cuadrar(nr.map(k=>({k,v:E[k].b})).sort((a,b)=>b.v-a.v),0,0,W,H);
  if(!mos.children.length)mos.innerHTML=nr.map(k=>`<div class="tl2" data-f="${k}" data-s="${k}"><div><span class="no"></span><span><span class="nu"></span><span class="pu"></span></span></div></div>`).join('')+'<div class="tip"></div>';
  c.forEach(q=>{const el=mos.querySelector(`[data-s="${q.k}"]`),t=E[q.k].p/M,d=el.firstChild;
   el.className='tl2 '+(q.w<34||q.h<20?'xs nada':q.w<62||q.h<46?'xs':q.w<92||q.h<62?'s':q.w<130||q.h<88?'m':'');Object.assign(el.style,{left:q.x+'px',top:q.y+'px',width:q.w+'px',height:q.h+'px'});
   d.style.background=color(t);d.style.color=tinta(t);d.querySelector('.no').textContent=q.w<92||q.h<62?q.k.split(/,| y /)[0]:q.k;d.querySelector('.nu').textContent=ver(E[q.k]);d.querySelector('.pu').textContent=nf(E[q.k].b)+' mil puestos'})};
 const dibujar=modo=>{const P=Object.fromEntries(np.map(k=>[k,dif(PR[k])])),S=Object.fromEntries(nr.map(k=>[k,dif(RA[k])])),M=tope(),ds=`${lab(E.d[per.a])} a ${lab(E.d[per.b])}`;
  const baja=np.filter(k=>P[k].p<=-.05).length,sube=np.filter(k=>P[k].p>=.05).length,porD=nr.slice().sort((a,b)=>S[a].d-S[b].d),porP=np.slice().sort((a,b)=>P[a].p-P[b].p),s0=porD[0],s1=porD[nr.length-1],p1=porP[np.length-1],i0=per.a,i1=per.b;
  $('tM').textContent=baja>=sube?`Hay menos empleo privado en ${baja} de las 24 provincias`:`Hay más empleo privado en ${sube} de las 24 provincias`;
  $('subM').textContent=`Asalariados registrados, ${ds}, sin estacionalidad.`;
  const pl=k=>/^(Servicios|Hoteles|Finanzas)| y /.test(k);$('tS').textContent=-S[s0].d>S[s1].d?`${s0} ${pl(s0)?'perdieron':'perdió'} ${nf(-S[s0].d)} mil puestos, más que ningún otro sector`:`${s1} ${pl(s1)?'sumaron':'sumó'} ${nf(S[s1].d)} mil puestos, más que ningún otro sector`;
  const dp=E.priv[i1]-E.priv[i0];
  kpis('kM',[['Asalariados privados',nf(E.priv[i1])+'<span class="u"> mil</span>',`${sig(Math.round(dp))} mil desde ${lab(E.d[i0])}`],['Provincias que perdieron puestos',`${baja}<span class="u"> de 24</span>`,P[porP[0]].p<0?`${porP[0]} ${pc(P[porP[0]].p)}`:'ninguna bajó'],
   ['Sector que más '+(S[s0].d<0?'perdió':'tardó'),`<span class="n">${s0}</span>`,`${mil(S[s0].d)} ${pc(S[s0].p)}`],['Provincia que más '+(P[p1].p>0?'creció':'resistió'),`<span class="n">${p1}</span>`,`${pc(P[p1].p)} ${mil(P[p1].d)}`]]);
  $('eEsc').innerHTML=`<div class="ba" style="background:linear-gradient(90deg,${[-1,-.5,0,.5,1].map(color)})"></div><div class="li"><span>−${M}% o más</span><span>0</span><span>+${M}% o más</span></div>`+(med==='pct'?'':`<div class="ci"><i style="background:#F66C89"></i>Puestos perdidos en la provincia</div><div class="ci"><i style="background:#5B93BF"></i>Puestos ganados</div>`);
  if(armar()){const R=Math.min(T.W*.13,T.H*.085),mx=Math.max(...np.map(k=>Math.abs(P[k].d)));
   np.forEach(k=>{sv.querySelector(`[data-p="${k}"]`).style.fill=med==='pct'?color(P[k].p/M):'#E4E0DA';const c=sv.querySelector(`[data-c="${k}"]`);c.style.r=(med==='pct'?0:Math.sqrt(Math.abs(P[k].d)/mx)*R)+'px';c.style.fill=P[k].d<0?'#F66C89':'#5B93BF'});rotulos(P)}
  mosaico(S,M);if(modo==='entra')Mov.aparecer([...sv.querySelectorAll('.pv')],[...mos.querySelectorAll('.tl2')])};
 segs('eMed',[['%','pct'],['Puestos','abs']],0,v=>{med=v;dibujar()});
 /* detalle al pasar o tocar, con la serie desde 2017 */
 const chispa=s=>{const a=Math.min(...s),b=Math.max(...s),x=i=>(i/(s.length-1)*150).toFixed(1),y=v=>(30-(v-a)/(b-a||1)*26).toFixed(1);return `<svg width="156" height="34" style="position:static;display:block;margin-top:6px;overflow:visible"><rect x="${x(per.a)}" y="0" width="${(x(per.b)-x(per.a)).toFixed(1)}" height="33" fill="${css('--plane')}"/><path d="M${s.map((v,i)=>x(i)+','+y(v)).join('L')}" fill="none" stroke="${css('--ink')}" stroke-width="1.5"/></svg><div style="color:var(--mute);font-size:11px;display:flex;justify-content:space-between;width:150px"><i style="font-style:normal">2017</i><i style="font-style:normal">${E.d[E.d.length-1].slice(0,4)}</i></div>`};
 const mostrar=(box,tip,k,s,ev)=>{const x=dif(s);tip.innerHTML=`<b>${k}</b><div>${nf(x.b,x.b<100?1:0)} mil puestos</div><div style="font-weight:600;color:${x.d<0?'#C4122F':'#0A7A3E'}">${mil(x.d)} (${pc(x.p)})</div>${chispa(s)}`;tip.style.display='block';const r=box.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight;
  let l=ev.clientX-r.left+14,t=ev.clientY-r.top+14;if(l+w>r.width)l=Math.max(0,ev.clientX-r.left-w-14);if(t+h>r.height)t=Math.max(0,r.height-h);tip.style.left=l+'px';tip.style.top=t+'px'};
 const oir=(box,tip,sel,attr,datos)=>{const f=ev=>{const el=ev.target.closest(sel);box.querySelectorAll('.on').forEach(x=>x!==el&&x.classList.remove('on'));if(!el){tip().style.display='none';return}el.classList.add('on');mostrar(box,tip(),el.dataset[attr],datos[el.dataset[attr]],ev)};
  box.addEventListener('pointermove',f);box.addEventListener('pointerdown',f);box.addEventListener('pointerleave',()=>{tip().style.display='none';box.querySelectorAll('.on').forEach(x=>x.classList.remove('on'))})};
 oir($('figM'),()=>tipM,'.pv','p',PR);oir(mos,()=>mos.querySelector('.tip'),'.tl2','s',RA);
 let m0=0,m1=0;new ResizeObserver(()=>{if(mos.clientWidth&&(mos.clientWidth!==m0||mos.clientHeight!==m1||!T||sv.clientWidth!==T.W||sv.clientHeight!==T.H)){m0=mos.clientWidth;m1=mos.clientHeight;dibujar('fijo')}}).observe(mos);
 oyentes.push(()=>dibujar());Mov.alEntrar($('figM'),()=>dibujar('entra'));}
/* entradas y salidas de trabajadores, desde 2005 */
{const F=D.flujos,N=F.d.length-1,box=$('figH'),s=box.querySelector('svg'),tip=box.querySelector('.tip');let st={};
 const pico=F.entra.reduce((m,v,i)=>v>F.entra[m]?i:m,0);
 $('tH').textContent=`En ${F.d[pico].slice(0,4)} las empresas tomaban ${nf(F.entra[pico],1)} trabajadores por mes cada 100; hoy, ${nf(F.entra[N],1)}`;
 $('legH').innerHTML='<span><i style="background:var(--s2)"></i>Entran</span><span><i style="background:var(--s1)"></i>Salen</span>';
 const draw=modo=>{const W=s.clientWidth,H=s.clientHeight;if(!W)return;const m={l:34,r:12,t:12,b:28},v=[...F.entra,...F.sale],ty=nice(0,Math.max(...v)*1.05,4),hi=Math.max(Math.max(...v)*1.05,ty[ty.length-1]),X=i=>m.l+i/N*(W-m.l-m.r),Y=q=>m.t+(hi-q)/hi*(H-m.t-m.b),L=a=>a.map((q,i)=>X(i).toFixed(1)+','+Y(q).toFixed(1));
  let g=ty.map(q=>`<line x1="${m.l}" x2="${W-m.r}" y1="${Y(q)}" y2="${Y(q)}" stroke="${css('--rule')}"/><text x="${m.l-8}" y="${Y(q)+4}" text-anchor="end" font-size="12" fill="${css('--mute')}">${nf(q,Number.isInteger(q)?0:1)}</text>`).join('');
  const cada=W<420?6:4;F.d.forEach((d,i)=>{if(d.endsWith('-01')&&(+d.slice(0,4)-2006)%cada===0)g+=`<text x="${X(i)}" y="${H-8}" text-anchor="middle" font-size="12" fill="${css('--mute')}">${d.slice(0,4)}</text>`});
  /* la franja entre las dos líneas: coral donde salen más de los que entran */
  const tr=[];for(let i=0;i<N;i++){const c=F.entra[i]+F.entra[i+1]>=F.sale[i]+F.sale[i+1]?'--s2':'--s1';if(tr.length&&tr[tr.length-1].c===c)tr[tr.length-1].b=i+1;else tr.push({c,a:i,b:i+1})}
  tr.forEach((t,j)=>{const a=L(F.entra).slice(t.a,t.b+1),b=L(F.sale).slice(t.a,t.b+1).reverse();g+=`<path data-n="f${j}" d="M${a.join('L')}L${b.join('L')}Z" fill="${css(t.c)}" fill-opacity=".28"/>`});
  g+=`<path data-n="Salen" d="M${L(F.sale).join('L')}" fill="none" stroke="${css('--s1')}" stroke-width="2"/><path data-n="Entran" d="M${L(F.entra).join('L')}" fill="none" stroke="${css('--s2')}" stroke-width="2"/><g class="hl"></g><rect x="${m.l}" y="${m.t}" width="${W-m.l-m.r}" height="${H-m.t-m.b}" fill="transparent"/>`;
  s.innerHTML=g;st={W,H,m,X,Y};Mov.lineas(s,{caja:[m.l,W-m.l-m.r,H],series:[],fines:[]},modo)};
 s.addEventListener('pointermove',ev=>{const {W,H,m,X,Y}=st;if(!W)return;const x=ev.clientX-s.getBoundingClientRect().left,i=Math.max(0,Math.min(N,Math.round((x-m.l)/(W-m.l-m.r)*N)));
  s.querySelector('.hl').innerHTML=`<line x1="${X(i)}" x2="${X(i)}" y1="${m.t}" y2="${H-m.b}" stroke="${css('--ink2')}"/>`+[['entra','--s2'],['sale','--s1']].map(([k,c])=>`<circle cx="${X(i)}" cy="${Y(F[k][i])}" r="4.5" fill="${css(c)}" stroke="#fff" stroke-width="2"/>`).join('');
  tip.innerHTML=`<b>12 meses hasta ${lab(F.d[i])}</b><div>Entran ${nf(F.entra[i],1)} cada 100 por mes</div><div>Salen ${nf(F.sale[i],1)}</div>`;tip.style.display='block';const w=tip.offsetWidth;let l=X(i)+14;if(l+w>W)l=X(i)-w-14;tip.style.left=Math.max(0,l)+'px';tip.style.top=m.t+'px'});
 s.addEventListener('pointerleave',()=>{tip.style.display='none';const h=s.querySelector('.hl');if(h)h.innerHTML=''});
 new ResizeObserver(()=>{if(s.clientWidth!==st.W||s.clientHeight!==st.H)draw('fijo')}).observe(s);Mov.alEntrar(box,()=>draw('entra'));}
/* flujos EIL */
{const EIL=D.eil;
 let corte='rama',col=2;const box=$('figF'),sub=$('subF');
 const draw=modo=>{let rows=EIL[corte].slice();const nfix=corte==='agl'?3:1;const head=rows.splice(0,nfix);rows.sort((a,b)=>b[col]-a[col]);rows=[...head,...rows];
   const M=Math.max(...rows.map(r=>Math.abs(r[col])),0.5)*1.75;
   sub.textContent=EIL.mes+' contra '+(col===2?EIL.mesAnio:EIL.mesPrevio)+(corte==='rama'?', por rama de actividad.':corte==='tam'?', por tamaño de empresa.':', por aglomerado.');
   Mov.piezas(box,()=>{box.innerHTML=rows.map((r,k)=>{const v=r[col],w=Math.abs(v)/M*50,l=v<0?50-w:50,c=v<0?'--pk':'--s2';
     const lbl=(v>0?'+':v<0?'−':'')+nf(Math.abs(v),1)+'%';
     return `<div data-f="n${r[0]}" class="nm${k<nfix?' tot':''}"${k===nfix-1&&nfix>1?' style="padding-bottom:8px"':''}>${r[0]}</div><div class="tr"><div class="z"></div>${v!==0?`<div data-f="b${r[0]}" data-g="${v<0?'r':'l'}" class="br" style="left:${l}%;width:${Math.max(w,.4)}%;background:var(${c})"></div>`:''}<div data-f="v${r[0]}" class="vl" style="${v<0?`right:${100-l}%;margin-right:6px`:`left:${l+w}%;margin-left:6px`}">${lbl}</div></div>`}).join('')},modo)};
 Mov.alEntrar(box,()=>draw('entra'));
 const G={rama:'rama',tam:'tamaño',agl:'aglomerado'};
 const todo=()=>{draw();const T=EIL[corte][0],F=EIL[corte].slice(corte==='agl'?3:1).sort((a,b)=>a[col]-b[col]),mn=F[0],mx=F[F.length-1],v=r=>sig(r[col],1)+'%',cmp='contra '+(col===2?EIL.cortoAnio:EIL.cortoPrevio);
  $('tF').textContent=EIL.titulos[corte][col-1];
  kpis('kF',[['Empleo privado en empresas',v(T),`en ${EIL.corto}, ${cmp}`],['Entradas y salidas en el mes',`${nf(EIL.entra,1)} y ${nf(EIL.sale,1)}`,'cada 100 trabajadores'],[col===2||mn[col]<0?`Donde más cae, por ${G[corte]}`:`Donde menos crece, por ${G[corte]}`,v(mn),mn[0].split(',')[0]],[`Donde ${mx[col]>0?'más crece':'no cayó'}, por ${G[corte]}`,v(mx),mx[0].split(',')[0]]])};
 $('fCorte').onchange=ev=>{corte=ev.target.value;todo()};
 segs('fPer',[['Un año atrás',2],['Un mes atrás',1]],0,v=>{col=v;todo()});
 todo();}
/* salarios */
const yoy=a=>a.map((v,i)=>i<12||v==null||a[i-12]==null?null:+((v/a[i-12]-1)*100).toFixed(1));
const smvm_ia=yoy(R.smvm);
const i23r=R.d.indexOf('2023-11');
let modo='pesos',conSM=false;
const money=v=>'$'+nf(v/1000,0)+' mil';
const base=[{n:'Promedio',c:'--s2',v:R.prom,ia:R.prom_ia},{n:'Mediana',c:'--s1',v:R.med,ia:R.med_ia}],sm={n:'Salario mínimo',s:'SMVM',c:'--s4',v:R.smvm,ia:smvm_ia};
const idxv=a=>a.map(v=>+(v/a[i23r]*100).toFixed(1));
const serR=[];
const oR={dates:R.d,series:serR,from:()=>rem().a0,to:()=>rem().b0,keep:i=>!isSac(i),endW:166,sinIa:true,
  extra:i=>`<div style="color:var(--ink2);margin-top:4px">Var. real i.a.: mediana ${nf(R.med_ia[i],1)}% · promedio ${nf(R.prom_ia[i],1)}%${conSM?` · SMVM ${nf(smvm_ia[i],1)}%`:''}</div><div style="color:var(--ink2)">Nominal: mediana $${nf(R.med_n[i])} · promedio $${nf(R.prom_n[i])}${conSM?` · SMVM $${nf(R.smvm_n[i])} (${nf(R.smvm_n[i]/R.med_n[i]*100,0)}% de la mediana)`:''}</div>`};
const setR=()=>{serR.length=0;(conSM?[...base,sm]:base).forEach(se=>serR.push({...se,v:modo=='pesos'?se.v:idxv(se.v)}));
  if(modo=='pesos'){oR.fy=v=>'$'+nf(v/1e6,Math.round(v/1e4)%10?2:1)+'M';oR.fv=money;oR.ref=null}else{oR.fy=v=>nf(v,0);oR.fv=v=>nf(v,1);oR.ref=100}
  legend('legR',serR);
  $('subR').textContent=(modo=='pesos'?`Remuneración bruta mensual, en pesos de ${D.mes}.`:'Remuneración bruta real, noviembre de 2023 = 100.')+' Sin junio ni diciembre, los meses con aguinaldo.'};
setR();
const drawR=chart('figR',oR);
segs('rUni',[['En pesos','pesos'],['Base 100','idx']],0,v=>{modo=v;setR();drawR()});
segs('rSM',[['Sin mínimo',false],['Con mínimo',true]],0,v=>{conSM=v;setR();drawR()});
/* cobertura de canastas */
{const HOG=[{ae:1,n:'1 adulto',d:'Un adulto equivalente: varón de 30 a 45 años.'},{ae:2.46,n:'3 personas',d:'Hogar de 3 integrantes: mujer de 35 años, su hijo de 18 y su madre de 61 (2,46 adultos equivalentes).'},{ae:3.09,n:'4 personas',d:'Hogar de 4 integrantes: varón de 35 años, mujer de 31, un hijo de 6 y una hija de 8 (3,09 adultos equivalentes).'},{ae:3.25,n:'5 personas',d:'Hogar de 5 integrantes: pareja de 30 años con tres hijos de 5, 3 y 1 año (3,25 adultos equivalentes).'}];
 let can='cbt',hog=HOG[2],neto=true,sal='med';const NETO=0.83;
 const cov=k=>R[k+'_n'].map((v,i)=>R[can][i]==null||isNaN(R[can][i])?null:(v*(neto?NETO:1))/(R[can][i]*hog.ae)*100);
 const pc=v=>nf(v,0)+'%';
 const box=document.getElementById('figC'),sv=box.querySelector('svg'),tip=box.querySelector('.tip');let st={};
 const draw=modo=>{const W=sv.clientWidth,H=sv.clientHeight;if(!W)return;const narrow=W<520;
   const v=cov(sal);const idx=[];for(let i=rem().a0;i<=rem().b0;i++)if(!isSac(i)&&v[i]!=null)idx.push(i);if(!idx.length)return;
   const m={l:narrow?40:52,r:narrow?10:16,t:22,b:28};
   const hi=Math.max(115,...idx.map(i=>v[i]))*1.06;
   let ty=nice(0,hi,narrow?4:5);const top=Math.max(hi,ty[ty.length-1]);
   const bw=(W-m.l-m.r)/idx.length,Y=x=>m.t+(top-x)/top*(H-m.t-m.b),X=k=>m.l+k*bw;
   let g='';
   ty.forEach(t=>{g+=`<line x1="${m.l}" x2="${W-m.r}" y1="${Y(t)}" y2="${Y(t)}" stroke="${css('--rule')}"/><text x="${m.l-8}" y="${Y(t)+4}" text-anchor="end" font-size="12" fill="${css('--mute')}">${t}%</text>`});
   const span=idx.length/10,step=span>6?(narrow?3:2):1;
   idx.forEach((i,k)=>{const val=v[i],y=Y(val),w=Math.max(1,bw*(idx.length>60?.7:.62));
     g+=`<rect class="cb" data-f="${i}" data-g="b" data-k="${k}" x="${X(k)+(bw-w)/2}" y="${y}" width="${w}" height="${Y(0)-y}" rx="${Math.min(2,w/3)}" fill="${css(val>=100?'--s2':'--pk')}"/>`;
     const d=R.d[i],mo=+d.slice(5),yy=+d.slice(0,4);
     if(idx.length<=14){if((k%(narrow?3:2))===0)g+=`<text x="${X(k)+bw/2}" y="${H-8}" text-anchor="middle" font-size="12" fill="${css('--mute')}">${lab(d)}</text>`}
     else if(mo===1&&yy%step===0)g+=`<line x1="${X(k)+bw/2}" x2="${X(k)+bw/2}" y1="${Y(0)}" y2="${Y(0)+4}" stroke="${css('--mute')}"/><text x="${X(k)+bw/2}" y="${H-8}" text-anchor="middle" font-size="12" fill="${css('--mute')}">${yy}</text>`});
   g+=`<line x1="${m.l}" x2="${W-m.r}" y1="${Y(0)}" y2="${Y(0)}" stroke="${css('--ink2')}"/>`;
   g+=`<line x1="${m.l}" x2="${W-m.r}" y1="${Y(100)}" y2="${Y(100)}" stroke="${css('--ink')}" stroke-width="1.5" stroke-dasharray="5 4"/><text x="${m.l+6}" y="${Y(100)-7}" font-size="12" fill="${css('--ink')}" stroke="${css('--bg')}" stroke-width="5" paint-order="stroke" stroke-linejoin="round">100% = la canasta completa</text>`;
   const L=idx[idx.length-1],kL=idx.length-1;
   g+=`<text x="${Math.min(X(kL)+bw/2,W-m.r-2)}" y="${Y(v[L])-8}" text-anchor="end" font-size="13" font-weight="600" fill="${css('--ink')}">${pc(v[L])}</text>`;
   g+=`<g id="cHl"></g><rect x="${m.l}" y="${m.t}" width="${W-m.l-m.r}" height="${H-m.t-m.b}" fill="transparent"/>`;
   Mov.piezas(sv,()=>{sv.innerHTML=g},typeof modo==='string'?modo:'cambia');st={idx,v,bw,m,X,Y,W,H}};
 sv.addEventListener('pointermove',ev=>{const {idx,v,bw,m,X,Y,W}=st;if(!idx)return;const r=sv.getBoundingClientRect(),x=ev.clientX-r.left;
   const k=Math.max(0,Math.min(idx.length-1,Math.floor((x-m.l)/bw))),i=idx[k];
   sv.querySelector('#cHl').innerHTML=`<rect x="${X(k)}" y="${m.t}" width="${bw}" height="${Y(0)-m.t}" fill="${css('--ink')}" fill-opacity=".06"/>`;
   const fac=neto?NETO:1;
   tip.innerHTML=`<b>${lab(R.d[i])}</b><div>Cubre el ${pc(v[i])} de la canasta</div><div style="color:var(--ink2);margin-top:4px">Canasta del hogar: $${nf(R[can][i]*hog.ae)}</div><div style="color:var(--ink2)">Sueldo ${sal==='med'?'mediano':'promedio'} ${neto?'neto estimado':'bruto'}: $${nf(R[sal+'_n'][i]*fac)}</div>`;
   tip.style.display='block';const tw=tip.offsetWidth;let left=X(k)+bw+10;if(left+tw>W)left=X(k)-tw-10;tip.style.left=Math.max(0,left)+'px';tip.style.top=m.t+'px'});
 sv.addEventListener('pointerleave',()=>{tip.style.display='none';const h=sv.querySelector('#cHl');if(h)h.innerHTML=''});
 new ResizeObserver(()=>{if(sv.clientWidth!==st.W||sv.clientHeight!==st.H)draw('fijo')}).observe(sv);Mov.alEntrar(box,()=>draw('entra'));
 matchMedia('(prefers-color-scheme: dark)').addEventListener('change',draw);
 new MutationObserver(draw).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
 const upd=()=>{$('hogDesc').textContent=hog.d;const {a0,b0,b:L}=rem(),vm=cov('med'),vp=cov('prom'),vs=cov(sal),P=L-12;
   const nb=neto?'neto':'bruto',nc=v=>nf(v/100,2)+'<span class="u"> canastas</span>',ant=v=>`en ${lab(R.d[L])}${P>=0&&v[P]!=null?`, ${nf(v[P]/100,2)} un año antes`:''}`,qs=sal==='med'?'mediano':'promedio';
   let n=0,ok=0;for(let i=a0;i<=b0;i++)if(!isSac(i)&&vs[i]!=null){n++;if(vs[i]>=100)ok++}
   $('tC').textContent=`Un sueldo ${qs} ${nb} ${vs[L]<200?`cubre el ${pc(vs[L])} de la canasta`:`compra ${nf(vs[L]/100,1)} canastas`} de ${can==='cbt'?'pobreza':'indigencia'} de ${hog.ae===1?'un adulto':'una familia de '+{3:'tres',4:'cuatro',5:'cinco'}[hog.n[0]]}`;
   kpis('kC',[[`Compra un sueldo mediano ${nb}`,nc(vm[L]),ant(vm)],[`Compra un sueldo promedio ${nb}`,nc(vp[L]),ant(vp)],[`Meses en que alcanzó un sueldo ${qs}`,`${ok}<span class="u"> de ${n}</span>`,`de ${lab(R.d[a0])} a ${lab(R.d[b0])}`],[`${can==='cbt'?'Canasta total':'Canasta alimentaria'} del hogar`,'$'+nf(R[can][L]*hog.ae),`por mes, en ${lab(R.d[L])}`]]);
   draw()};
 segs('cSal',[['Mediano','med'],['Promedio','prom']],0,v=>{sal=v;upd()});
 segs('cNet',[['Neto',true],['Bruto',false]],0,v=>{neto=v;upd()});
 segs('cCan',[['Pobreza','cbt'],['Indigencia','cba']],0,v=>{can=v;upd()});
 $('cHog').innerHTML=HOG.map((h,i)=>`<option value="${i}"${h===hog?' selected':''}>${h.n}</option>`).join('');$('cHog').onchange=ev=>{hog=HOG[ev.target.value];upd()};
 oyentes.push(upd);}
/* variación interanual */
const serV=[{n:'Promedio',c:'--s2',v:R.prom_ia},{n:'Mediana',c:'--s1',v:R.med_ia}];
const drawV=chart('figV',{dates:R.d,series:serV,from:()=>rem().a0,to:()=>rem().b0,keep:()=>true,ref:0,shade:{at:0,label:'Pierde contra la inflación'},fy:v=>(v>0?'+':'')+nf(v,Number.isInteger(v)?0:1)+'%',fv:v=>(v>0?'+':'')+nf(v,1)+'%',endW:120});
oyentes.push(()=>{const {a,b}=rem(),v=(k,x=b,y=a)=>(R[k][x]/R[k][y]-1)*100,ds='desde '+lab(R.d[a]);let n=0;for(let i=b;i>=0&&R.med_ia[i]<0&&R.med_ia[i]!=null;i--)n++;
 kpis('kR',[['Sueldo mediano real',sig(v('med'),1)+'%',`${ds}, hoy $${nf(R.med[b])} brutos`],['Sueldo promedio real',sig(v('prom'),1)+'%',`${ds}, hoy $${nf(R.prom[b])} brutos`],['Mediano contra un año atrás',R.med_ia[b]==null?'–':sig(R.med_ia[b],1)+'%',R.med_ia[b]==null?'sin dato del año anterior':n>1?`${n} meses seguidos en baja`:`en ${lab(R.d[b])}`],['Salario mínimo real',sig(v('smvm'),1)+'%',`${ds}, es el ${nf(R.smvm[b]/R.med[b]*100,0)}% del mediano`]].map(k=>(k[2]=b===rI(E.d.length-1)?k[2]:k[2].replace('hoy',`en ${lab(R.d[b])},`),k)));
 drawR();drawV()});
/* brecha */
const UL=R.d.length-1-(isSac(R.d.length-1)?1:0);/* último mes sin aguinaldo */
const MB=+R.d[UL].slice(5);
const UB=R.d.findLastIndex(d=>!/-(01|02|03|04|06|12)$/.test(d));/* último mes sin aguinaldo ni bonos, para la brecha */
const br=R.ratio.map(v=>+((v-1)*100).toFixed(1));
const yrs=[...new Set(R.d.map(d=>d.slice(0,4)))].filter(y=>y>='2017');
const ea=yrs.map(y=>{const v=R.d.map((d,k)=>d.slice(0,4)===y&&+d.slice(5)<=MB?br[k]:null).filter(v=>v!=null);return {y,v:v.reduce((a,b)=>a+b,0)/v.length,n:v.length}}).filter(r=>r.n===MB);
{const box=document.getElementById('figB');
 const rows=ea;const mx=Math.max(...rows.map(r=>r.v))*1.1;
 box.innerHTML=rows.map((r,k)=>`<div class="yc${k===rows.length-1?' last':''}" title="${r.y}: ${nf(r.v,1)}%"><div class="yv">${nf(r.v,1)}</div><div data-f="y${r.y}" data-g="b" class="ybar" style="height:${r.v/mx*100}%"></div><div class="yy"><span class="pc">${r.y.slice(0,2)}</span>${r.y.slice(2)}</div></div>`).join('');Mov.alEntrar(box,()=>Mov.piezas(box,()=>{},'entra'));}
{const L=UB,P=L-12;
 const PER=[[N23,R.d[L],'Desde noviembre de 2023'],[R.d[P],R.d[L],'Último año'],['2023-08',N23,'Agosto a noviembre de 2023'],['2019-08','2023-08','Pandemia y alta inflación'],['2017-08','2019-08','Crisis de 2018 y 2019']];
 let sel=0;const at=d=>R.d.indexOf(d),vr=(k,a,b)=>(R[k][at(b)]/R[k][at(a)]-1)*100,pct=v=>sig(v,1)+'%';
 const F=PER.map(([a,b,t])=>({a,b,t,m:vr('med',a,b),p:vr('prom',a,b),s:br[at(a)],e:br[at(b)]}));
 const M=Math.max(...F.flatMap(r=>[Math.abs(r.m),Math.abs(r.p)]))*2.4,lo=Math.min(...F.flatMap(r=>[r.s,r.e]))-1.5,hi=Math.max(...F.flatMap(r=>[r.s,r.e]))+1.5,X=v=>(v-lo)/(hi-lo)*100;
 const bar=(v,c,i)=>{const w=Math.abs(v)/M*50,l=v<0?50-w:50;return `<div data-f="${c}${i}" data-g="${v<0?'r':'l'}" class="bar ${c}" style="left:${l}%;width:${w}%"></div><div class="lb ${c}" style="${v<0?`right:${100-l}%;margin-right:5px`:`left:${l+w}%;margin-left:5px`}">${pct(v)}</div>`};
 $('perSel').innerHTML=F.map((r,i)=>`<option value="${i}">${lab(r.a)} a ${lab(r.b)}</option>`).join('');
 $('perB').innerHTML='<div class="hd"><span></span><span>Variación real</span><span>Brecha, en %</span><span style="text-align:right">Cambio</span></div>'+F.map((r,i)=>`<button type="button" class="r" data-i="${i}"><span class="t"><b>${r.t}</b><span>${lab(r.a)} a ${lab(r.b)}</span></span>
 <span class="dv" style="display:block"><span class="z"></span>${bar(r.m,'m',i)}${bar(r.p,'p',i)}</span>
 <span class="mz" style="display:block"><span class="ln" style="left:${X(Math.min(r.s,r.e))}%;width:${Math.abs(X(r.e)-X(r.s))}%"></span><span class="dt" style="left:${X(r.s)}%"></span><span class="dt e" style="left:${X(r.e)}%"></span><span class="lb" style="left:${X(r.s)}%;top:0;color:var(--ink2)">${nf(r.s,1)}</span><span class="lb e" style="left:${X(r.e)}%;top:30px">${nf(r.e,1)}</span></span>
 <span class="dd">${sig(r.e-r.s,1)} pp</span></button>`).join('').replace(/<(\/?)div/g,'<$1span');
 Mov.alEntrar($('perB'),()=>Mov.piezas($('perB'),()=>{},'entra'));
 const pinta=()=>{const r=F[sel],t=`de ${lab(r.a)} a ${lab(r.b)}`;$('perSel').value=sel;$('perB').querySelectorAll('.r').forEach((x,i)=>x.setAttribute('aria-pressed',i===sel));
  kpis('kB',[['Sueldo mediano real',pct(r.m),t],['Sueldo promedio real',pct(r.p),t],[`Brecha en ${lab(r.b)}`,nf(r.e,1)+'%',`${nf(r.s,1)}% en ${lab(r.a)}`],['La brecha se movió',sig(r.e-r.s,1)+'<span class="u"> puntos</span>',t,true]])};
 $('perSel').onchange=ev=>{sel=+ev.target.value;pinta()};$('perB').onclick=ev=>{const x=ev.target.closest('.r');if(x){sel=+x.dataset.i;pinta()}};pinta();}
iniciar();
/* pestañas: un solo panel de controles que pasa de una a otra */
const FUENTE={empleo:'Fuente: SIPA. Mapa y sectores, sin estacionalidad; las tarjetas de totales, serie original.',evolucion:'Fuente: SIPA, serie original. Entradas y salidas: EIL, empresas privadas de 10 o más trabajadores.',contrata:'Fuente: Encuesta de Indicadores Laborales, '+D.eil.mes.toLowerCase()+'. Empresas privadas de 10 o más trabajadores en 11 aglomerados.',
 sueldos:'Fuente: SIPA e IPC-INDEC. Asalariados privados registrados.',canasta:'Fuente: SIPA y canastas del INDEC. Neto estimado, 83% del bruto.',brecha:'Fuente: SIPA e IPC-INDEC. Se comparan meses sin aguinaldo ni bonos: quedan afuera junio, diciembre y de enero a abril.'};
{const VS=Object.keys(FUENTE),ctl=$('ctl'),hh=()=>$('tablero').style.setProperty('--hh',$('dbtop').offsetHeight+'px');
 const ver=h=>{VS.forEach(k=>{$('v-'+k).hidden=k!==h;document.querySelector(`.db .tl a[data-v="${k}"]`).setAttribute('aria-current',k===h?'page':'false')});
  $('slot-'+h).appendChild(ctl);ctl.querySelectorAll('[data-solo]').forEach(x=>x.hidden=!x.dataset.solo.split(' ').includes(h));$('fuente').textContent=FUENTE[h];hh();Mov.entrar(h)};
 addEventListener('resize',hh);
 document.addEventListener('click',e=>{const a=e.target.closest('.db .tl a[data-v],a[data-ir]');if(!a)return;e.preventDefault();ver(a.dataset.v||a.dataset.ir);
  $('tablero').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})});
 document.querySelectorAll('.db .vista .bars').forEach((c,j)=>{c.querySelectorAll('.f').forEach((x,i)=>{x.dataset.f=j+'-'+i;x.dataset.g='l'});Mov.alEntrar(c,()=>Mov.piezas(c,()=>{},'entra'))});
 ver('empleo');}
}
