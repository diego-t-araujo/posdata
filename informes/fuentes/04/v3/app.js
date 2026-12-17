{
const D=JSON.parse(document.getElementById('data').textContent),H=D.hogares,C=D.cuadros;
const $=i=>document.getElementById(i);
const fmt=n=>Math.round(n).toLocaleString('es-AR');
const usd=n=>'USD '+fmt(n);
const pct=n=>n.toLocaleString('es-AR',{maximumFractionDigits:1})+'%';
const DEF={precio:28000,tc:1645,anticipo:30,ahorro:10000,alfa:30,beta:1,universo:'noprop',compra:5};
const IDS=Object.keys(DEF);
const T=window.DATOS;
const OFM=`<p><b>Avisos.</b> Todos los terrenos y campos en venta en el partido de Mercedes en Zonaprop, Argenprop y Mercado Libre desde el 30/11/2026, actualizados cada semana. Un mismo terreno publicado en varios portales cuenta una vez. Se excluyen superficies inválidas, repetidos y precios simbólicos o en pesos.</p><p><b>Ubicación y acceso.</b> Cada aviso se asignó a una zona a partir de sus calles. Para cada zona, el porcentaje de hogares con cloaca, agua de red y gas (censo 2022) y las paradas de colectivo cada 1.000 hogares (SUBE).</p><p><b>Modelo.</b> Regresión lineal del logaritmo del precio por m², con errores robustos; el aporte de cada grupo de variables se mide con la descomposición de Shapley del R². Son precios pedidos, no pagados.</p>`;
const LECT=`<h2>Lecturas</h2><p><b>Requisitos.</b> Un loteo no puede pedir declaraciones de ingresos que nadie verifica, pero sí rasgos que se pueden acreditar. Tener dos o más personas con ingresos es lo que más separa; que el jefe sea asalariado registrado duplica la chance y se comprueba con un recibo de sueldo. Personas solas y hogares monoparentales casi no llegan, aunque suman 4.700 de los 9.600 hogares sin vivienda propia.</p><p><b>Precio.</b> El lote de USD 28.000 queda al nivel del primer anillo, la zona que más hogares nuevos sumó entre 2010 y 2022. Entre USD 28.000 y USD 19.000 los hogares que pueden pagar se triplican: es la franja donde está la mayor parte de los ingresos medios. Pero en la ciudad la mitad de la diferencia de precio entre zonas se explica por cloaca, agua, gas y colectivo: un lote más barato porque no tiene servicios no es el mismo producto.</p>`;
const ZL=T.zonas.filter(z=>z.n>=3&&z.z!=='Ciudad sin ubicar');let zsel='Primer anillo',modo='m2';
const lg=(x,a,b)=>(Math.log(x)-Math.log(a))/(Math.log(b)-Math.log(a))*100;
function rngRow(lab,sub,r,a,b,sel,val,click){return `<div class="r${sel?' sel':''}"${click?` role="button" tabindex="0" data-z="${click}" style="cursor:pointer"`:''}><span>${lab}${sub?`<small>${sub}</small>`:''}</span><div class="rng"><i style="left:${lg(r.p25,a,b)}%;width:${lg(r.p75,a,b)-lg(r.p25,a,b)}%"></i><b style="left:${lg(r.med,a,b)}%"></b></div><span class="n">${val}</span></div>`}
function ofertaPinta(){
 $('zl').innerHTML=ZL.slice().sort((a,b)=>b.p300-a.p300).map(z=>`<button type="button" data-z="${z.z}" aria-pressed="${z.z===zsel}">${z.z}<span>${z.n} avisos</span></button>`).join('');
 const zs=ZL.slice().sort((a,b)=>modo==='m2'?b.med-a.med:b.p300-a.p300);
 if(modo==='m2'){$('zC').textContent='USD por m² (mediana y rango intercuartil), lotes de menos de 5.000 m², escala logarítmica. Tocá una zona.';
  $('zb').innerHTML=zs.map(z=>rngRow(z.z,'',z,10,300,z.z===zsel,'USD '+nf(z.med),z.z)).join('');$('zax').innerHTML=['10','30','100','300'].map(x=>`<span>${x}</span>`).join('');$('zax').style.display='flex';}
 else{$('zC').textContent='Lote de 300 m² estimado por el modelo, sin vivienda ni financiación. Tocá una zona.';
  const mx=Math.max(...zs.map(z=>z.p300));$('zb').innerHTML=zs.map(z=>`<div class="r${z.z===zsel?' sel':''}" role="button" tabindex="0" data-z="${z.z}" style="cursor:pointer"><span>${z.z}</span><div class="t"><div class="f${z.z===zsel?' a':''}" style="width:${z.p300/mx*100}%"></div></div><span class="n">${nf(z.p300/1000,1)} mil</span></div>`).join('');$('zax').style.display='none';}
 $('zT').textContent=modo==='m2'?'El casco cuesta el doble que el primer anillo; Sur y Oeste, entre un cuarto y la mitad':'A igual tamaño, el casco vale 2,5 veces el primer anillo y el Oeste, un tercio menos';
 $('tb').innerHTML=T.tramos.map((t,i)=>rngRow(t.t,'',t,1,300,i===0,'USD '+nf(t.med,t.med<10?1:0))).join('');$('tax').innerHTML=['1','3','10','30','100','300'].map(x=>`<span>${x}</span>`).join('');
 const sm=Math.max(...T.shap.map(x=>x.v));$('sb').innerHTML=T.shap.map(x=>`<div class="r"><span>${x.g}</span><div class="t"><div class="f${x.g==='Ubicación (zona)'?' a':''}" style="width:${x.v/sm*100}%"></div></div><span class="n">${nf(x.v,2)}</span></div>`).join('');
 const z=T.zonas.find(x=>x.z===zsel),pl=plan(z.p300,DEF.anticipo);let hp=0;H.forEach(r=>{if(r[1]!==0&&needed(r[2],r[3],pl,DEF)<=DEF.ahorro)hp+=r[4]});
 const sv=z.serv!=null;
 $('zd').innerHTML=`<h2>${z.z}</h2><div class="big" style="font-size:clamp(26px,2.4vw,34px);margin-top:2px">${usd(z.p300)}</div><p class="cap" style="margin:0">lote de 300 m², estimado por el modelo</p>
 <div class="zk"><div><b>USD ${nf(z.med)}</b>por m², mediana</div><div><b>${z.efecto>0?'+':''}${z.efecto}%</b>frente al primer anillo</div>${sv?`<div class="xs-hide"><b>${nf(z.hog)}</b>hogares (censo 2022)</div><div class="xs-hide"><b>${z.paradas==null?'—':nf(z.paradas,1)}</b>paradas cada 1.000 hogares</div>`:''}</div>
 ${sv?`<div class="bars" style="flex:none">${[['Cloaca',z.cloaca],['Agua de red',z.agua],['Gas de red',z.gas]].map(([n,x])=>`<div class="r"><span>${n}</span><div class="t"><div class="f" style="width:${x}%"></div></div><span class="n">${nf(x)}%</span></div>`).join('')}</div>`:'<p class="cap">Sin datos de acceso para este grupo.</p>'}
 <p style="margin:auto 0 0;padding-top:6px;font-size:12.5px;color:var(--ink2)">A este precio, con el plan municipal y USD 10.000 ahorrados, podrían pagarlo <b style="color:var(--ink);font-family:'IBM Plex Mono',monospace">${fmt(hp)}</b> hogares sin vivienda propia.</p>`;
}
const nf=(v,d=0)=>v==null?'—':v.toLocaleString('es-AR',{minimumFractionDigits:d,maximumFractionDigits:d});
document.addEventListener('click',e=>{const b=e.target.closest('[data-z]');if(b){zsel=b.dataset.z;ofertaPinta()}const m=e.target.closest('#segM button');if(m){modo=m.dataset.m;document.querySelectorAll('#segM button').forEach(x=>x.setAttribute('aria-pressed',x===m));ofertaPinta()}});
document.addEventListener('keydown',e=>{const b=e.target.closest&&e.target.closest('.r[data-z]');if(b&&(e.key==='Enter'||e.key===' ')){e.preventDefault();zsel=b.dataset.z;ofertaPinta()}});
function plan(P,ant){
 const a=ant/100,cu=.30+(.30-a),p=new Map(),add=(m,v)=>p.set(m,(p.get(m)||0)+v);
 add(0,a*P);for(let k=0;k<7;k++)add(3+3*k,cu*P/7);add(15,.2*P);add(27,.2*P);
 const m=[...p.keys()].sort((x,y)=>x-y);let s=0;const acc=m.map(k=>s+=p.get(k));
 return{m,acc,a,cu};
}
function needed(itf,adeq,pl,v){
 const c=Math.max(0,Math.min(v.alfa/100*itf,itf-v.beta*C.cbt_ae*adeq))/v.tc;
 let mx=-1e9;for(let i=0;i<pl.m.length;i++){const d=pl.acc[i]-c*pl.m[i];if(d>mx)mx=d}
 return mx;
}
const inU=(t,u)=>u==='todos'||(u==='inq'?t===1:t!==0);
const vals=()=>{const o={};IDS.forEach(k=>o[k]=k==='universo'?$(k).value:+$(k).value);return o};
function curva(S,v){const xs=[];for(let a=0;a<=30000;a+=1000){let s=0;H.forEach((r,i)=>{if(inU(r[1],v.universo)&&S[i]<=a)s+=r[4]});xs.push([a,s])}return xs}
let last=null;
function draw(svg,xs,sel,okSel,dark){
 const W=svg.clientWidth||600,Hh=svg.clientHeight||280,L=54,R=34,T=16,B=30;
 const ymax=Math.max(...xs.map(x=>x[1]),100)*1.1,X=a=>L+a/30000*(W-L-R),Y=y=>T+(1-y/ymax)*(Hh-T-B);
 const step=ymax>4000?1000:ymax>1500?500:ymax>600?200:100,ax=dark?'#9FB0C0':'currentColor',ln=dark?'#F5F3F0':'#234D68';let g='';
 for(let y=0;y<=ymax;y+=step)g+=`<line x1="${L}" x2="${W-R}" y1="${Y(y)}" y2="${Y(y)}" stroke="${ax}" stroke-opacity=".18"/><text x="${L-8}" y="${Y(y)+4}" text-anchor="end" font-size="11" fill="${ax}">${fmt(y)}</text>`;
 for(let a=0;a<=30000;a+=5000)g+=`<text x="${X(a)}" y="${Hh-8}" text-anchor="middle" font-size="11" fill="${ax}">${a?a/1000+' mil':'0'}</text>`;
 g+=`<line x1="${L}" x2="${W-R}" y1="${Y(84)}" y2="${Y(84)}" stroke="${ax}" stroke-dasharray="3 4"/><text x="${W-R}" y="${Y(84)-6}" text-anchor="end" font-size="11" fill="${ax}">84</text>`;
 g+=`<path d="${xs.map((p,i)=>(i?'L':'M')+X(p[0]).toFixed(1)+' '+Y(p[1]).toFixed(1)).join('')}" fill="none" stroke="${ln}" stroke-width="2.5"/>`;
 const r=X(sel)>W*.65;
 g+=`<circle cx="${X(sel)}" cy="${Y(okSel)}" r="6" fill="#F66C89"/><text x="${X(sel)+(r?-10:10)}" y="${Y(okSel)-10}" text-anchor="${r?'end':'start'}" font-size="13" font-weight="600" fill="${dark?'#F5F3F0':'currentColor'}">${fmt(okSel)} hogares</text>`;
 svg.innerHTML=g;
}
function run(){
 const v=vals(),pl=plan(v.precio,v.anticipo);
 $('o_precio').textContent=usd(v.precio);$('o_tc').textContent='$ '+fmt(v.tc);$('o_anticipo').textContent=v.anticipo+'%';
 $('o_ahorro').textContent=usd(v.ahorro);$('o_alfa').textContent=v.alfa+'%';$('o_beta').textContent=v.beta.toLocaleString('es-AR',{minimumFractionDigits:1});$('o_compra').textContent=v.compra+'%';
 $('plan').innerHTML=[['A',pl.a,'#F66C89'],['C',pl.cu,'#8FB3D1'],['R',.2,'#566B81'],['E',.2,'#B5AEA4']].filter(x=>x[1]>0).map(([n,s,c])=>`<div style="width:${s*100}%;background:${c};color:#013440" title="${{A:'Anticipo',C:'Cuotas',R:'Refuerzo',E:'Entrega'}[n]}">${Math.round(s*100)}%</div>`).join('');
 $('plantxt').textContent=(pl.a?`Anticipo (rosa) al firmar: ${usd(pl.a*v.precio)}. `:'')+`Siete cuotas trimestrales de ${usd(pl.cu*v.precio/7)} desde el mes 3, refuerzo de ${usd(.2*v.precio)} en el mes 15 y ${usd(.2*v.precio)} contra entrega en el mes 27.`;
 const S=H.map(r=>needed(r[2],r[3],pl,v));
 let ok=0;const z=C.zonas.map(()=>0),u=[0,0,0,0],q=[0,0,0,0];
 H.forEach((r,i)=>{if(!inU(r[1],v.universo))return;for(let k=0;k<4;k++)u[k]+=r[4+k];if(S[i]<=v.ahorro){ok+=r[4];z[r[0]]+=r[4];for(let k=0;k<4;k++)q[k]+=r[4+k]}});
 $('k1').textContent=fmt(ok);$('k1c').textContent=`con ${usd(v.ahorro)} ahorrados`;
 $('k3').textContent=ok>=84?fmt(ok/84):'–';
 const mes=ok*v.compra/100/12;$('k4').textContent=mes>0?fmt(84/mes):'–';
 {const PU=D.puente,hs=PU.map(x=>{const pz=plan(x.z==='Lote del informe'?v.precio:x.p,v.anticipo);let s=0;H.forEach(r=>{if(inU(r[1],v.universo)&&needed(r[2],r[3],pz,v)<=v.ahorro)s+=r[4]});return s}),pm=Math.max(...hs,1);
 $('puente').innerHTML=PU.map((x,i)=>`<div class="r"><span>${x.z==='Lote del informe'?'Precio del simulador':x.z}<small>${usd(x.z==='Lote del informe'?v.precio:x.p)}</small></span><div class="t"><div class="f${x.z==='Lote del informe'?' a':''}" style="width:${hs[i]/pm*100}%"></div></div><span class="n">${fmt(hs[i])}</span></div>`).join('');
 const io=PU.findIndex(x=>x.z==='Expansión Oeste'),ia=PU.findIndex(x=>x.z==='Primer anillo');
 $('pk1').textContent=fmt(hs[io]);$('pk1c').textContent=`lote a ${usd(PU[io].p)}`;$('pk2').textContent=fmt(hs[ia]);$('pk2c').textContent=`lote a ${usd(PU[ia].p)}`;
 $('pk3').textContent=hs[ia]>0?(hs[io]/hs[ia]).toLocaleString('es-AR',{maximumFractionDigits:1}):'–';
 $('puenteH').textContent=hs[io]<1?'Con estos valores, ni al precio más bajo de la ciudad alcanza para pagar el lote':(hs[ia]>0?`Al precio de un lote en la expansión Oeste podrían pagarlo ${fmt(hs[io])} hogares; al del primer anillo, ${fmt(hs[ia])}`:`Al precio de un lote en la expansión Oeste podrían pagarlo ${fmt(hs[io])} hogares; al del primer anillo, ninguno`);
 $('puenteS').textContent=`${{noprop:'Hogares sin vivienda propia',inq:'Hogares inquilinos',todos:'Hogares'}[v.universo]} que pueden pagar un lote de 300 m² al precio que estima el modelo de oferta para cada zona, con ${usd(v.ahorro)} ahorrados y hasta ${v.alfa}% del ingreso.`;
 }
 const xs=curva(S,v);last=[xs,v.ahorro,ok];draw($('curva'),xs,v.ahorro,ok,false);
 $('cT').textContent=xs[0][1]<1?'Sin ahorro previo no llega nadie: el anticipo filtra más que la cuota':`Sin ahorro previo ya pueden pagar ${fmt(xs[0][1])} hogares`;
 const mx=Math.max(...z,1);
 $('zonasDem').innerHTML=C.zonas.map((n,i)=>[n,z[i]]).filter(x=>x[1]>=1).sort((a,b)=>b[1]-a[1]).map(([n,x])=>`<div class="r"><span>${n}</span><div class="t"><div class="f a" style="width:${x/mx*100}%"></div></div><span class="n">${fmt(x)}</span></div>`).join('')||'<p class="note">Con estos valores, ningún hogar puede pagar.</p>';
 $('perfil').innerHTML=['Jefe asalariado registrado','Dos o más con ingresos','Jefe menor de 45 años'].map((n,k)=>{const a=q[0]?q[k+1]/q[0]*100:0,b=u[0]?u[k+1]/u[0]*100:0;
  return `<div class="r"><span>${n}</span><div class="t"><div class="f a" style="width:${a}%"></div><i class="tick" style="left:${b}%"></i></div><span class="n">${Math.round(a)}% <small>vs ${Math.round(b)}%</small></span></div>`}).join('');
}
const ro=new ResizeObserver(()=>last&&draw($('curva'),...last,false));ro.observe($('curva'));
// requisitos
Object.values(C.rasgos).forEach((rows,k)=>{if(rows.length<4)$('rq'+k).classList.add('few');$('rq'+k).innerHTML=rows.map(r=>`<div class="r"><span>${r.grupo}</span><div class="t"><div class="f${r.pct>=19?' a':''}" style="width:${Math.min(r.pct/40*100,100)}%"></div></div><span class="n">${pct(r.pct)}</span></div>`).join('')});
{const R=Object.values(C.rasgos);$('m2').textContent=pct(R[1][1].pct);$('m2c').textContent=`contra ${pct(R[1][0].pct)} con uno solo`;$('m3').textContent=pct(R[0][1].pct);$('m3c').textContent=`contra ${pct(R[0][0].pct)} si no lo es`}
$('mora').classList.add('few');const m=C.mora;$('m1').textContent=pct(m.estres);
$('mora').innerHTML=[['Todos los que pueden pagar',m.estres,1],['Jefe asalariado registrado',m.estres_reg,0],['Jefe no registrado',m.estres_noreg,0]].map(([n,x,a])=>`<div class="r"><span>${n}</span><div class="t"><div class="f${a?' a':''}" style="width:${x/15*100}%"></div></div><span class="n">${pct(x)}</span></div>`).join('');
$('moratxt').innerHTML=`Sale de ${fmt(m.pares)} hogares de la EPH que pueden pagar y que la encuesta volvió a ver tres meses después. Es <b>un techo de la mora por trimestre, no la mora</b>: muchos recuperan el ingreso o se atrasan sin dejar de pagar. Si se mira solo la caída del ingreso, sin que nadie pierda el trabajo, la cifra sube a ${pct(m.cae_ingreso)}, pero ahí también entra el ruido de la propia encuesta.`;
const vl=C.validacion;
$('metodo').innerHTML=[['Ingresos por radio',`Se tomaron ${fmt(C.donantes)} hogares de la EPH de la región pampeana y de los partidos del Gran Buenos Aires, entre el tercer trimestre de 2025 y el segundo de 2026. Para cada uno de los 126 radios censales de Mercedes, se ajustó cuánto pesa cada hogar hasta reproducir lo que dice el censo 2022 de ese radio: tenencia de la vivienda, educación y edad del jefe, jefatura femenina, tamaño y tipo de hogar, hacinamiento, agua, cloaca, combustible, piso y educación del cónyuge. Es una técnica de estimación para áreas pequeñas llamada microsimulación espacial.`],
['Si funciona',`Antes de aplicarla a Mercedes, se probó en ${vl.aglomerados.length} ciudades de la región que la EPH sí encuesta, como Concordia, Río Cuarto o San Nicolás: cada una se estimó con el resto de la muestra y se comparó con su dato real. El error medio en el porcentaje de hogares con ingresos de $3,5 millones o más fue de ${pct(vl.calibrado).replace('%','')} puntos, contra ${pct(vl.sin).replace('%','')} sin ajustar por el censo. Lo que no se corrige es el nivel salarial propio de cada ciudad: en Mercedes, eso equivale a unos 250 hogares para arriba o para abajo.`],
['Quién puede pagar',`Cada hogar destina al lote lo menor entre la parte elegida de su ingreso y lo que le sobra después de cubrir la canasta básica total ($ ${fmt(C.cbt_ae)} por adulto equivalente en octubre de 2026). Con eso se calcula cuánto necesita tener ahorrado al firmar para cumplir todos los pagos. Las cuotas se ajustan por salarios, así que se toman constantes en términos reales, al dólar de $ ${fmt(C.tc)}.`],
['Límites',`La EPH no pregunta por ahorros ni patrimonio, así que el ahorro previo es un supuesto: es lo que más falta saber. Tampoco entran los hijos adultos que viven con sus padres y podrían formar un hogar propio. La compra anual del simulador es un supuesto.`]].map(([t,x])=>`<p><b>${t}.</b> ${x}</p>`).join('');
IDS.forEach(i=>$(i).addEventListener('input',run));
$('reset').addEventListener('click',()=>{for(const[k,x]of Object.entries(DEF))$(k).value=x;run()});
run();ofertaPinta();
// relato (valores del plan municipal)
{const R=C.rasgos;$('rasgosN').innerHTML=Object.entries(R).map(([t,rows])=>`<div><h3>${t}</h3><div class="bars">`+rows.map(r=>`<div class="r"><span>${r.grupo}</span><div class="t"><div class="f${r.pct>=19?' a':''}" style="width:${Math.min(r.pct/40*100,100)}%"></div></div><span class="n">${pct(r.pct)}</span></div>`).join('')+'</div></div>').join('');
 $('moraN').innerHTML=[['Todos los que pueden pagar',m.estres,1],['Jefe asalariado registrado',m.estres_reg,0],['Jefe no registrado',m.estres_noreg,0]].map(([n,x,a])=>`<div class="r"><span>${n}</span><div class="t"><div class="f${a?' a':''}" style="width:${x/15*100}%"></div></div><span class="n">${pct(x)}</span></div>`).join('');
 $('moratxtN').innerHTML=$('moratxt').innerHTML;
 const PU=D.puente,pm=Math.max(...PU.map(x=>x.h));$('puenteN').innerHTML=PU.map(x=>`<div class="r"><span>${x.z}<br><small style="color:var(--mute);font-family:'IBM Plex Mono',monospace">${usd(x.p)}</small></span><div class="t"><div class="f${x.z==='Lote del informe'?' a':''}" style="width:${x.h/pm*100}%"></div></div><span class="n">${fmt(x.h)}</span></div>`).join('');}
// curva de la cabecera (plan original)
{const pl=plan(DEF.precio,DEF.anticipo),S=H.map(r=>needed(r[2],r[3],pl,DEF)),xs=curva(S,DEF),hv=[xs,DEF.ahorro,xs[DEF.ahorro/1000][1]];$('hk1').textContent=fmt(hv[2]);
 const roH=new ResizeObserver(()=>draw($('curvaH'),...hv,true));roH.observe($('curvaH'));}
// pestañas del tablero
const VS=['oferta','demanda','requisitos','cruce'],form=$('f');
function ver(h){VS.forEach(k=>{$('v-'+k).hidden=k!==h;document.querySelector(`.db .tl a[data-v="${k}"]`).setAttribute('aria-current',k===h?'page':'false')});
 (h==='cruce'?$('slotCruce'):$('slotD')).appendChild(form);hh();requestAnimationFrame(()=>last&&draw($('curva'),...last,false));}
function hh(){$('tablero').style.setProperty('--hh',$('dbtop').offsetHeight+'px')}
addEventListener('resize',hh);
document.addEventListener('click',e=>{const a=e.target.closest('.db .tl a[data-v],a[data-ir]');if(!a)return;e.preventDefault();ver(a.dataset.v||a.dataset.ir);$('tablero').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})});
ver('oferta');
document.querySelectorAll('details.sec').forEach(d=>d.addEventListener('toggle',()=>{if(d.open)dispatchEvent(new Event('resize'))}));
}
