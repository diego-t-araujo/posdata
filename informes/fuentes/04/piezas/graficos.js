{
const D=JSON.parse(document.getElementById('data').textContent),H=D.hogares,C=D.cuadros;
const $=i=>document.getElementById(i);
const fmt=n=>Math.round(n).toLocaleString('es-AR');
const usd=n=>'USD '+fmt(n);
const pct=n=>n.toLocaleString('es-AR',{maximumFractionDigits:1})+'%';
const DEF={precio:28000,tc:1645,anticipo:30,ahorro:10000,alfa:30,beta:1,universo:'noprop',compra:5};
const IDS=Object.keys(DEF);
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
let hero=null;
function draw(svg,xs,sel,okSel,dark){
 const W=svg.clientWidth||600,Hh=svg.clientHeight||280,L=54,R=12,T=16,B=30;
 const ymax=Math.max(...xs.map(x=>x[1]),100)*1.1,X=a=>L+a/30000*(W-L-R),Y=y=>T+(1-y/ymax)*(Hh-T-B);
 const step=ymax>4000?1000:ymax>1500?500:ymax>600?200:100,ax=dark?'#9FB0C0':'currentColor',ln=dark?'#F5F3F0':'#234D68';let g='';
 for(let y=0;y<=ymax;y+=step)g+=`<line x1="${L}" x2="${W-R}" y1="${Y(y)}" y2="${Y(y)}" stroke="${ax}" stroke-opacity=".18"/><text x="${L-8}" y="${Y(y)+4}" text-anchor="end" font-size="11" fill="${ax}">${fmt(y)}</text>`;
 for(let a=0;a<=30000;a+=5000)g+=`<text x="${X(a)}" y="${Hh-8}" text-anchor="middle" font-size="11" fill="${ax}">${a?'USD '+a/1000+' mil':'0'}</text>`;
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
 $('plan').innerHTML=[['Anticipo',pl.a,'#013440'],['Cuotas',pl.cu,'#234D68'],['Ref.',.2,'#566B81'],['Entr.',.2,'#6F8599']].filter(x=>x[1]>0).map(([n,s,c])=>`<div style="width:${s*100}%;background:${c}">${n} ${Math.round(s*100)}%</div>`).join('');
 $('plantxt').textContent=(pl.a?`Al firmar, ${usd(pl.a*v.precio)}. `:'')+`Siete cuotas trimestrales de ${usd(pl.cu*v.precio/7)} desde el mes 3, refuerzo de ${usd(.2*v.precio)} en el mes 15 y ${usd(.2*v.precio)} contra entrega en el mes 27.`;
 const S=H.map(r=>needed(r[2],r[3],pl,v));
 let ok=0;const z=C.zonas.map(()=>0),u=[0,0,0,0],q=[0,0,0,0];
 H.forEach((r,i)=>{if(!inU(r[1],v.universo))return;for(let k=0;k<4;k++)u[k]+=r[4+k];if(S[i]<=v.ahorro){ok+=r[4];z[r[0]]+=r[4];for(let k=0;k<4;k++)q[k]+=r[4+k]}});
 $('k1').textContent=fmt(ok);$('k1c').textContent=`con ${usd(v.ahorro)} ahorrados`;
 $('k3').textContent=ok>=84?fmt(ok/84):'–';
 const mes=ok*v.compra/100/12;$('k4').textContent=mes>0?fmt(84/mes):'–';
 {const PU=D.puente,hs=PU.map(x=>{const pz=plan(x.z==='Lote del informe'?v.precio:x.p,v.anticipo);let s=0;H.forEach(r=>{if(inU(r[1],v.universo)&&needed(r[2],r[3],pz,v)<=v.ahorro)s+=r[4]});return s}),pm=Math.max(...hs,1);
 $('puente').innerHTML=PU.map((x,i)=>`<div class="r"><span>${x.z==='Lote del informe'?'Precio del simulador':x.z}<br><small style="color:var(--mute);font-family:'IBM Plex Mono',monospace">${usd(x.z==='Lote del informe'?v.precio:x.p)}</small></span><div class="t"><div class="f${x.z==='Lote del informe'?' a':''}" style="width:${hs[i]/pm*100}%"></div></div><span class="n">${fmt(hs[i])}</span></div>`).join('');
 const io=PU.findIndex(x=>x.z==='Expansión Oeste'),ia=PU.findIndex(x=>x.z==='Primer anillo');
 $('pk1').textContent=fmt(hs[io]);$('pk1c').textContent=`lote a ${usd(PU[io].p)}`;$('pk2').textContent=fmt(hs[ia]);$('pk2c').textContent=`lote a ${usd(PU[ia].p)}`;
 $('pk3').textContent=hs[ia]>0?(hs[io]/hs[ia]).toLocaleString('es-AR',{maximumFractionDigits:1}):'–';
 $('puenteH').textContent=hs[io]<1?'Con estos valores, ni al precio más bajo de la ciudad alcanza para pagar el lote':(hs[ia]>0?`Al precio de un lote en la expansión Oeste podrían pagarlo ${fmt(Math.round(hs[io]/10)*10)} hogares; al del primer anillo, ${fmt(Math.round(hs[ia]/10)*10)}`:`Al precio de un lote en la expansión Oeste podrían pagarlo ${fmt(Math.round(hs[io]/10)*10)} hogares; al del primer anillo, ninguno`);
 $('puenteS').textContent=`${{noprop:'Hogares sin vivienda propia',inq:'Hogares inquilinos',todos:'Hogares'}[v.universo]} que pueden pagar un lote de 300 m² al precio que estima el modelo de oferta para cada zona, con ${usd(v.ahorro)} ahorrados y hasta ${v.alfa}% del ingreso.`;
 $('sOk').textContent=fmt(ok);$('sPr').textContent=usd(v.precio);$('sAh').textContent=usd(v.ahorro);}
 const mx=Math.max(...z,1);
 $('zonasDem').innerHTML=C.zonas.map((n,i)=>[n,z[i]]).filter(x=>x[1]>=1).sort((a,b)=>b[1]-a[1]).map(([n,x])=>`<div class="r"><span>${n}</span><div class="t"><div class="f a" style="width:${x/mx*100}%"></div></div><span class="n">${fmt(x)}</span></div>`).join('')||'<p class="note">Con estos valores, ningún hogar puede pagar.</p>';
 $('perfil').innerHTML=['Jefe asalariado registrado','Dos o más con ingresos','Jefe menor de 45 años'].map((n,k)=>{const a=q[0]?q[k+1]/q[0]*100:0,b=u[0]?u[k+1]/u[0]*100:0;
  return `<div style="font-size:14px;margin-top:10px">${n}</div><div class="r"><span>Pueden pagar</span><div class="t"><div class="f a" style="width:${a}%"></div></div><span class="n">${Math.round(a)}%</span></div><div class="r"><span>Todos</span><div class="t"><div class="f" style="width:${b}%"></div></div><span class="n">${Math.round(b)}%</span></div>`}).join('');
}
// curva de la cabecera: plan original, fija
{const pl=plan(DEF.precio,DEF.anticipo),S=H.map(r=>needed(r[2],r[3],pl,DEF));const xs=curva(S,DEF);hero=[xs,DEF.ahorro,xs[DEF.ahorro/1000][1]];$('hk1').textContent=fmt(hero[2])}
const ro=new ResizeObserver(()=>draw($('curva'),...hero,true));ro.observe($('curva'));
// rasgos
$('rasgos').innerHTML=Object.entries(C.rasgos).map(([t,rows])=>`<div><h3>${t}</h3><div class="bars">`+rows.map(r=>`<div class="r"><span>${r.grupo}</span><div class="t"><div class="f${r.pct>=19?' a':''}" style="width:${Math.min(r.pct/40*100,100)}%"></div></div><span class="n">${pct(r.pct)}</span></div>`).join('')+'</div></div>').join('');
const m=C.mora;
$('mora').innerHTML=[['Todos los que pueden pagar',m.estres,1],['Jefe asalariado registrado',m.estres_reg,0],['Jefe no registrado',m.estres_noreg,0]].map(([n,x,a])=>`<div class="r"><span>${n}</span><div class="t"><div class="f${a?' a':''}" style="width:${x/15*100}%"></div></div><span class="n">${pct(x)}</span></div>`).join('');
$('moratxt').textContent=`Sale de ${fmt(m.pares)} hogares de la EPH que pueden pagar y que la encuesta volvió a ver tres meses después. Es un techo de la mora por trimestre, no la mora: muchos recuperan el ingreso o se atrasan sin dejar de pagar. Si se mira solo la caída del ingreso, sin que nadie pierda el trabajo, la cifra sube a ${pct(m.cae_ingreso)}, pero ahí también entra el ruido de la propia encuesta.`;
const vl=C.validacion;
$('metodo').innerHTML=[['Ingresos por radio',`Se tomaron ${fmt(C.donantes)} hogares de la EPH de la región pampeana y de los partidos del Gran Buenos Aires, entre el tercer trimestre de 2025 y el segundo de 2026. Para cada uno de los 126 radios censales de Mercedes, se ajustó cuánto pesa cada hogar hasta reproducir lo que dice el censo 2022 de ese radio: tenencia de la vivienda, educación y edad del jefe, jefatura femenina, tamaño y tipo de hogar, hacinamiento, agua, cloaca, combustible, piso y educación del cónyuge. Es una técnica de estimación para áreas pequeñas llamada microsimulación espacial.`],
['Si funciona',`Antes de aplicarla a Mercedes, se probó en ${vl.aglomerados.length} ciudades de la región que la EPH sí encuesta, como Concordia, Río Cuarto o San Nicolás: cada una se estimó con el resto de la muestra y se comparó con su dato real. El error medio en el porcentaje de hogares con ingresos de $3,5 millones o más fue de ${pct(vl.calibrado).replace('%','')} puntos, contra ${pct(vl.sin).replace('%','')} sin ajustar por el censo. Lo que no se corrige es el nivel salarial propio de cada ciudad: en Mercedes, eso equivale a unos 250 hogares para arriba o para abajo.`],
['Quién puede pagar',`Cada hogar destina al lote lo menor entre la parte elegida de su ingreso y lo que le sobra después de cubrir la canasta básica total ($ ${fmt(C.cbt_ae)} por adulto equivalente en octubre de 2026). Con eso se calcula cuánto necesita tener ahorrado al firmar para cumplir todos los pagos. Las cuotas se ajustan por salarios, así que se toman constantes en términos reales, al dólar de $ ${fmt(C.tc)}.`],
['Límites',`La EPH no pregunta por ahorros ni patrimonio, así que el ahorro previo es un supuesto: es lo que más falta saber. Tampoco entran los hijos adultos que viven con sus padres y podrían formar un hogar propio. La compra anual del simulador es un supuesto.`]].map(([t,x])=>`<p><b>${t}.</b> ${x}</p>`).join('');
IDS.forEach(i=>$(i).addEventListener('input',run));
$('reset').addEventListener('click',()=>{for(const[k,x]of Object.entries(DEF))$(k).value=x;run()});
run();
// pestañas
const VS=['oferta','demanda','cruce','metodo'],form=$('f'),slotD=form.parentNode,first=form.nextElementSibling;
function ver(){let h=location.hash.slice(1);if(!VS.includes(h))h='oferta';
 VS.forEach(k=>{$('v-'+k).hidden=k!==h;document.querySelector(`.tabs a[href="#${k}"]`).setAttribute('aria-current',k===h?'page':'false')});
 if(h==='cruce')$('slotCruce').appendChild(form);else if(form.parentNode!==slotD)slotD.insertBefore(form,first);
 $('strip').hidden=!(h==='demanda'||h==='cruce');
 requestAnimationFrame(()=>dispatchEvent(new Event('resize')));}
addEventListener('hashchange',()=>{ver();document.querySelector('.tabs').scrollIntoView({block:'start'})});ver();
}
