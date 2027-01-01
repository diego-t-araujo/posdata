{
const D=JSON.parse(document.getElementById('data').textContent),H=D.hogares,C=D.cuadros;
const $=i=>document.getElementById(i);
const fmt=n=>Math.round(n).toLocaleString('es-AR');
const usd=n=>'USD '+fmt(n);
const pct=n=>n.toLocaleString('es-AR',{maximumFractionDigits:1})+'%';
const DEF={precio:28000,tc:1645,anticipo:30,ahorro:10000,alfa:30,beta:1,universo:'noprop',compra:3};
const IDS=Object.keys(DEF);
const T=window.DATOS;
// nombres que se muestran; los datos conservan la clave. En gráficos va "Primer anillo" y en los textos "primer anillo de consolidación urbana"
const NOM={'Casco central':'Casco urbano'},nom=k=>NOM[k]||k;
const ZL=T.zonas.filter(z=>z.n>=3&&z.z!=='Ciudad sin ubicar');let zsel='Primer anillo',modo='m2';
const lg=(x,a,b)=>(Math.log(x)-Math.log(a))/(Math.log(b)-Math.log(a))*100;
function rngRow(lab,sub,r,a,b,sel,val,click){return `<div class="r${sel?' sel':''}"${click?` role="button" tabindex="0" data-z="${click}" style="cursor:pointer"`:''}><span>${lab}${sub?`<small>${sub}</small>`:''}</span><div class="rng"><i style="left:${lg(r.p25,a,b)}%;width:${lg(r.p75,a,b)-lg(r.p25,a,b)}%"></i><b style="left:${lg(r.med,a,b)}%"></b></div><span class="n">${val}</span></div>`}
function ofertaPinta(){
 $('zl').innerHTML=ZL.slice().sort((a,b)=>b.p300-a.p300).map(z=>`<button type="button" data-z="${z.z}" aria-pressed="${z.z===zsel}">${nom(z.z)}<span>${z.n} avisos</span></button>`).join('');
 const zs=ZL.slice().sort((a,b)=>modo==='m2'?b.med-a.med:b.p300-a.p300);
 if(modo==='m2'){$('zC').textContent='Precio pedido por m² en lotes de menos de 5.000 m².';
  $('zb').innerHTML=zs.map(z=>rngRow(nom(z.z),'',z,10,300,z.z===zsel,'USD '+nf(z.med),z.z)).join('');$('zax').innerHTML=['10','30','100','300'].map(x=>`<span>${x}</span>`).join('');$('zax').style.display='flex';}
 else{$('zC').textContent='En USD, estimado por el modelo.';
  const mx=Math.max(...zs.map(z=>z.p300));$('zb').innerHTML=zs.map(z=>`<div class="r${z.z===zsel?' sel':''}" role="button" tabindex="0" data-z="${z.z}" style="cursor:pointer"><span>${nom(z.z)}</span><div class="t"><div class="f${z.z===zsel?' a':''}" style="width:${z.p300/mx*100}%"></div></div><span class="n">${nf(z.p300/1000,1)} mil</span></div>`).join('');$('zax').style.display='none';}
 mapaPinta();
 $('zT').textContent=modo==='m2'?'El casco urbano cuesta el doble que el primer anillo':'A igual tamaño, el casco urbano vale más del doble que el primer anillo';
 $('tb').innerHTML=T.tramos.map((t,i)=>rngRow(t.t,'',t,1,300,i===0,'USD '+nf(t.med,t.med<10?1:0))).join('');$('tax').innerHTML=['1','3','10','30','100','300'].map(x=>`<span>${x}</span>`).join('');
 const sm=Math.max(...T.shap.map(x=>x.v));$('sb').innerHTML=T.shap.map(x=>`<div class="r"><span>${x.g}</span><div class="t"><div class="f${x.g==='Ubicación (zona)'?' a':''}" style="width:${x.v/sm*100}%"></div></div><span class="n">${nf(x.v,2)}</span></div>`).join('');
 const z=T.zonas.find(x=>x.z===zsel),pl=plan(z.p300,DEF.anticipo);let hp=0;H.forEach(r=>{if(r[1]!==0&&needed(r[2],r[3],pl,DEF)<=DEF.ahorro)hp+=r[4]});
 const sv=z.serv!=null;
 $('z1h').textContent=`Lote de 300 m² en ${nom(z.z)}`;$('z1').textContent=usd(z.p300);$('z1c').textContent=z.chicos<2?'estimado, casi no hay lotes chicos':'estimado por el modelo';
 $('z2').textContent='USD '+nf(z.med);$('z2c').textContent=`la mitad pide entre ${nf(z.p25)} y ${nf(z.p75)} · ${z.n} avisos`;
 {const d=Math.round((z.p300/DEF.precio-1)*100);$('z3').textContent=(d>0?'+':d<0?'−':'')+Math.abs(d)+'%';}
 $('z4').textContent=fmt(hp);
 $('zd').innerHTML=`<h2>Cómo es la zona: ${nom(z.z)}</h2>${sv?'<p class="cap">Hogares con cada servicio (censo 2022) y colectivos (SUBE).</p>':''}
 ${sv?`<div class="bars" style="flex:none">${[['Cloaca',z.cloaca],['Agua de red',z.agua],['Gas de red',z.gas]].map(([n,x])=>`<div class="r"><span>${n}</span><div class="t"><div class="f" style="width:${x}%"></div></div><span class="n">${nf(x)}%</span></div>`).join('')}</div>
 <div class="zk" style="margin-top:auto!important"><div><b>${nf(z.hog)}</b>hogares</div><div><b>${z.paradas==null||z.z==='Rural'||z.z==='Otras localidades'?'—':nf(z.paradas,1)}</b>paradas cada 1.000 hogares</div><div><b>${nf(z.inq)}%</b>alquila</div><div><b>${z.efecto>0?'+':z.efecto<0?'−':''}${Math.abs(z.efecto)}%</b>${z.efecto===0?'es la zona de referencia':'de precio frente al primer anillo'}</div></div>`:`<p style="margin:4px 0 0">No hay datos de servicios, porque estos avisos se agrupan por el nombre del lugar y no por radio censal.</p><div class="zk" style="margin-top:auto!important"><div><b>${nf(z.n)}</b>avisos</div><div><b>${z.efecto>0?'+':z.efecto<0?'−':''}${Math.abs(z.efecto)}%</b>de precio frente al primer anillo</div></div>`}`;
}
// mapa: las zonas según la zonificación municipal, un color por zona. El precio va en el rótulo.
const KM={'Casco central':[5,-38],'Primer anillo':[92,-172],'Expansión Este':[372,-150],'Expansión Sur':[-90,290],'Expansión Oeste':[-352,150],'Rural':[352,350]};
// paleta de Posdata: la zona elegida va en rosa (el dato) y el resto en Abismo y tonos de Papel
const ROSA=['#F66C89','#FBC4CF'],EXP=['#EAE5DC','#B7AFA3'];
const ZC={'Casco central':['#013440','#5E7F88'],'Primer anillo':['#CDC5B9','#8C8478'],'Expansión Este':EXP,'Expansión Sur':EXP,'Expansión Oeste':EXP,'Rural':['#FFFFFF','#D5D0C8']},tono=k=>k===zsel?(k==='Rural'?['#FFFFFF','#E0486A']:ROSA):ZC[k];
const REGLA=[[['Casco central'],'Casco urbano, dentro de las cuatro avenidas'],[['Primer anillo'],'Primer anillo, lote mínimo menor a 1.000 m²'],[['Expansión Este','Expansión Sur','Expansión Oeste'],'Expansión, de 1.000 a 2.000 m²'],[['Rural'],'Rural, de ahí hacia afuera']];
const mpS=document.querySelector('#mapaz svg'),mpTip=document.querySelector('#mapaz .tip'),conMapa=z=>KM[z.z],zona=k=>T.zonas.find(x=>x.z===k)||{z:k};
{const Z=T.mapa;
 mpS.setAttribute('viewBox','-480 -280 960 760');
 mpS.innerHTML=Object.keys(KM).map(k=>`<path class="zona" data-g="${k}" data-z="${k}" fill-rule="evenodd" d="${Z.zonas[k]||''}"/>`).join('')
  +Object.keys(KM).map(k=>`<path class="calle" data-c="${k}" d="${Z.calles[k]}"/>`).join('')+`<path class="elegida" d=""/><path class="borde" d="${Z.zonas['Primer anillo']}"/><path class="borde casco" d="${Z.zonas['Casco central']}"/>`
  +'<g class="loteo"><path d="M-46-139l9 9-9 9-9-9z"/><path class="guia" d="M-55-139L-190-222"/></g><g class="fijo" data-x="-196" data-y="-232"><text>El loteo</text></g>'
  +Object.keys(KM).map(k=>`<g class="rot" data-r="${k}" data-z="${k}" role="button" tabindex="0"><rect rx="6" y="-22"/><text class="nom">${nom(k)}</text><text class="val" y="25"></text></g>`).join('');
 mpS.addEventListener('mousemove',e=>{const h=e.target.closest('[data-z]');if(!h){mpTip.style.display='none';return}
  const z=zona(h.dataset.z),r=mpS.parentNode.getBoundingClientRect();mpTip.innerHTML=`<b>${nom(z.z)}</b>`+(z.med==null?'':`USD ${nf(z.med)} por m²<br>Lote de 300 m², USD ${nf(z.p300)}<br>${z.n} avisos`);mpTip.style.display='block';
  let x=e.clientX-r.left+14;if(x+mpTip.offsetWidth>r.width)x-=mpTip.offsetWidth+28;mpTip.style.left=Math.max(0,x)+'px';mpTip.style.top=Math.min(e.clientY-r.top+12,r.height-mpTip.offsetHeight)+'px'});
 mpS.addEventListener('mouseleave',()=>mpTip.style.display='none');
 mpS.addEventListener('keydown',e=>{const b=e.target.closest('.rot');if(b&&(e.key==='Enter'||e.key===' ')){e.preventDefault();zsel=b.dataset.z;ofertaPinta()}});}
function mapaPinta(){
 const hay=Object.keys(KM).some(k=>zona(k).med!=null);
 mpS.querySelectorAll('.zona').forEach(c=>c.style.setProperty('--c',tono(c.dataset.g)[0]));mpS.querySelectorAll('.calle').forEach(c=>c.style.setProperty('--l',tono(c.dataset.c)[1]));
 {const e=mpS.querySelector('.elegida');e.setAttribute('d',T.mapa.zonas[zsel]||'');e.classList.toggle('halo',zsel==='Primer anillo'||zsel==='Casco central')}
 const esc=Math.min(mpS.clientWidth/960,mpS.clientHeight/760)||.56,am=Math.max(1,.56/esc); // en pantallas chicas los nombres no bajan de 12 px
 mpS.querySelectorAll('.fijo').forEach(g=>g.setAttribute('transform',`translate(${g.dataset.x} ${g.dataset.y}) scale(${am})`));
 mpS.querySelectorAll('.rot').forEach(r=>{const k=r.dataset.r,z=zona(k),s=k===zsel,[x,y]=KM[k],con=z.med!=null;
  r.classList.toggle('sel',s);r.setAttribute('aria-pressed',s);r.querySelector('.val').textContent=con?'USD '+(modo==='m2'?nf(z.med):nf(z.p300/1000,1)+' mil'):'';
  r.setAttribute('transform',`translate(${x} ${y}) scale(${am})`);
  const w=Math.max(...[...r.querySelectorAll('text')].map(t=>t.getBBox().width))+16,q=r.querySelector('rect');q.setAttribute('width',w);q.setAttribute('x',-w/2);q.setAttribute('height',con?54:32)});
 $('mpT').textContent=!hay?'Las zonas siguen el lote mínimo que permite la norma':modo==='m2'?'El metro se abarata al alejarse del centro':'El mismo lote cuesta mucho más en el casco urbano que en la expansión';
 $('mpC').textContent=(!hay?'División según la norma de uso del suelo.':modo==='m2'?'Precio mediano por m² de los lotes de menos de 5.000 m².':'Lote de 300 m², estimado por el modelo.')+' Tocá una zona.';
 $('mpL').innerHTML=`<span class="esc">${REGLA.map(([z,t])=>`<span>${[...new Set(z.map(k=>tono(k)[0]))].map(c=>`<i style="background:${c}"></i>`).join('')}${t}</span>`).join('')}</span>${KM[zsel]?'':`<span>${zsel} no está en el mapa.</span>`}`;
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
// ingreso mediano (ponderado) de los hogares del universo que cumplen f
const HI=H.map((r,i)=>i).sort((a,b)=>H[a][2]-H[b][2]);
function mediana(f,v){const L=HI.filter(i=>inU(H[i][1],v.universo)&&f(i)),t=L.reduce((s,i)=>s+H[i][4],0);let a=0;for(const i of L){a+=H[i][4];if(a>=t/2)return H[i][2]}return null}
let last=null;
function draw(svg,xs,sel,okSel,dark){
 const W=svg.clientWidth||600,Hh=svg.clientHeight||280,L=54,R=34,T=16,B=30;
 const ymax=Math.max(...xs.map(x=>x[1]),100)*1.1,X=a=>L+a/30000*(W-L-R),Y=y=>T+(1-y/ymax)*(Hh-T-B);
 const step=ymax>4000?1000:ymax>1500?500:ymax>600?200:100,ax=dark?'#9FB0C0':'currentColor',ln=dark?'#F5F3F0':'#013440';let g='';
 for(let y=0;y<=ymax;y+=step)g+=`<line x1="${L}" x2="${W-R}" y1="${Y(y)}" y2="${Y(y)}" stroke="${ax}" stroke-opacity=".18"/><text x="${L-8}" y="${Y(y)+4}" text-anchor="end" font-size="11" fill="${ax}">${fmt(y)}</text>`;
 for(let a=0;a<=30000;a+=W<420?10000:5000)g+=`<text x="${X(a)}" y="${Hh-8}" text-anchor="middle" font-size="11" fill="${ax}">${a?a/1000+' mil':'0'}</text>`;
 g+=`<line x1="${L}" x2="${W-R}" y1="${Y(84)}" y2="${Y(84)}" stroke="${ax}" stroke-dasharray="3 4"/><text x="${W-R}" y="${Y(84)-6}" text-anchor="end" font-size="11" fill="${ax}">84</text>`;
 g+=`<path d="${xs.map((p,i)=>(i?'L':'M')+X(p[0]).toFixed(1)+' '+Y(p[1]).toFixed(1)).join('')}" fill="none" stroke="${ln}" stroke-width="2.5"/>`;
 const r=X(sel)-L>110; // a la izquierda del punto, donde la curva no lo tapa
 g+=`<circle cx="${X(sel)}" cy="${Y(okSel)}" r="6" fill="#F66C89"/><text x="${X(sel)+(r?-10:10)}" y="${Y(okSel)-10}" text-anchor="${r?'end':'start'}" font-size="13" font-weight="600" fill="${dark?'#F5F3F0':'currentColor'}">${fmt(okSel)} hogares</text>`;
 svg.innerHTML=g;
}
function run(){
 const v=vals(),pl=plan(v.precio,v.anticipo);
 $('o_precio').textContent=usd(v.precio);$('o_tc').textContent='$ '+fmt(v.tc);$('o_anticipo').textContent=v.anticipo+'%';
 $('o_ahorro').textContent=usd(v.ahorro);$('o_alfa').textContent=v.alfa+'%';$('o_beta').textContent=v.beta.toLocaleString('es-AR',{minimumFractionDigits:1});$('o_compra').textContent=v.compra+'%';
 $('plan').innerHTML=[['A',pl.a,'#F66C89'],['C',pl.cu,'#F5F3F0'],['R',.2,'#D5CEC3'],['E',.2,'#B5AEA4']].filter(x=>x[1]>0).map(([n,s,c])=>`<div style="width:${s*100}%;background:${c};color:#013440" title="${{A:'Anticipo',C:'Cuotas',R:'Refuerzo',E:'Entrega'}[n]}">${Math.round(s*100)}%</div>`).join('');
 $('plantxt').textContent=(pl.a?`Anticipo (rosa) al firmar: ${usd(pl.a*v.precio)}. `:'')+`Siete cuotas trimestrales de ${usd(pl.cu*v.precio/7)} desde el mes 3, refuerzo de ${usd(.2*v.precio)} en el mes 15 y ${usd(.2*v.precio)} contra entrega en el mes 27.`;
 const S=H.map(r=>needed(r[2],r[3],pl,v));
 let ok=0;const z=C.zonas.map(()=>0),u=[0,0,0,0],q=[0,0,0,0];
 H.forEach((r,i)=>{if(!inU(r[1],v.universo))return;for(let k=0;k<4;k++)u[k]+=r[4+k];if(S[i]<=v.ahorro){ok+=r[4];z[r[0]]+=r[4];for(let k=0;k<4;k++)q[k]+=r[4+k]}});
 $('k1').textContent=fmt(ok);$('k1c').textContent=`con ${usd(v.ahorro)} ahorrados`;
 $('k3').textContent=ok>=84?fmt(ok/84):'–';
 const mes=ok*v.compra/100/12;$('k4').textContent=mes>0?fmt(84/mes):'–';$('k4c').textContent=`si compra el ${v.compra}% por año`;
 const mill=x=>x==null?'–':'$'+nf(x/1e6,1);
 $('k5').innerHTML=(x=>x==null?'–':mill(x)+'<span class="u"> millones</span>')(mediana(i=>S[i]<=v.ahorro,v));$('k5c').textContent=`por mes, contra ${mill(mediana(()=>1,v))} del total`;
 $('pk0').textContent=fmt(ok);$('pk0c').textContent=`lote a ${usd(v.precio)}`;
 {const cuenta=(X,a)=>H.reduce((s,r,i)=>s+(inU(r[1],v.universo)&&X[i]<=a?r[4]:0),0),n0=cuenta(S,0),pz=plan(v.precio,0),n1=cuenta(H.map(r=>needed(r[2],r[3],pz,v)),0),hog=n=>Math.round(n)<1?'no llega ningún hogar':`llegan ${fmt(n)} hogares`;
 $('pdN').textContent=usd(pl.a*v.precio);
 $('pdH').textContent=pl.a?(n1>n0*1.1+1?'El anticipo frena, y el plazo también':'Con estos valores, lo que frena es la cuota'):'Sin anticipo, lo que decide es la cuota';
 $('pdT').textContent=pl.a?`Es lo que hay que tener al firmar. Sin ahorro previo ${hog(n0)}. Si todo el anticipo pasara a las cuotas, ${n1<1?'tampoco llegaría ninguno':`podrían entrar ${fmt(n1)} hogares sin ahorros`}.`:`No hay que juntar nada antes de firmar. Sin ahorro previo ${hog(n0)}.`;}
 {const PU=D.puente,hs=PU.map(x=>{const pz=plan(x.z==='Lote del informe'?v.precio:x.p,v.anticipo);let s=0;H.forEach(r=>{if(inU(r[1],v.universo)&&needed(r[2],r[3],pz,v)<=v.ahorro)s+=r[4]});return s}),pm=Math.max(...hs,1);
 $('puente').innerHTML=PU.map((x,i)=>`<div class="r"><span>${x.z==='Lote del informe'?'Precio del simulador':nom(x.z)}<small>${usd(x.z==='Lote del informe'?v.precio:x.p)}</small></span><div class="t"><div class="f${x.z==='Lote del informe'?' a':''}" style="width:${hs[i]/pm*100}%"></div></div><span class="n">${fmt(hs[i])}</span></div>`).join('');
 const io=PU.findIndex(x=>x.z==='Expansión Oeste'),ia=PU.findIndex(x=>x.z==='Primer anillo');
 $('pk1').textContent=fmt(hs[io]);$('pk1c').textContent=`lote a ${usd(PU[io].p)}`;$('pk2').textContent=fmt(hs[ia]);$('pk2c').textContent=`lote a ${usd(PU[ia].p)}`;
 $('pk3').textContent=hs[ia]>0?(hs[io]/hs[ia]).toLocaleString('es-AR',{maximumFractionDigits:1}):'–';
 $('puenteH').textContent=hs[io]<1?'Con estos valores, ni al precio más bajo de la ciudad alcanza para pagar el lote':(hs[ia]>0?`Al precio de un lote en la expansión Oeste podrían pagarlo ${fmt(hs[io])} hogares; al del primer anillo, ${fmt(hs[ia])}`:`Al precio de un lote en la expansión Oeste podrían pagarlo ${fmt(hs[io])} hogares; al del primer anillo, ninguno`);
 $('puenteS').textContent=`${{noprop:'Hogares sin vivienda propia',inq:'Hogares inquilinos',todos:'Hogares'}[v.universo]} que pueden pagar un lote de 300 m² al precio que estima el modelo de oferta para cada zona, con ${usd(v.ahorro)} ahorrados y hasta ${v.alfa}% del ingreso. En Este, Sur y rural casi no hay lotes de ese tamaño y el precio es una extrapolación.`;
 }
 const xs=curva(S,v);last=[xs,v.ahorro,ok];draw($('curva'),xs,v.ahorro,ok,false);
 $('cT').textContent=xs[0][1]<1?'Sin ahorro previo no llega nadie':`Sin ahorro previo ya pueden pagar ${fmt(xs[0][1])} hogares`;
 const mx=Math.max(...z,1);
 $('zonasDem').innerHTML=C.zonas.map((n,i)=>[nom(n),z[i]]).filter(x=>x[1]>=1).sort((a,b)=>b[1]-a[1]).map(([n,x])=>`<div class="r"><span>${n}</span><div class="t"><div class="f a" style="width:${x/mx*100}%"></div></div><span class="n">${fmt(x)}</span></div>`).join('')||'<p class="note">Con estos valores, ningún hogar puede pagar.</p>';
 $('perfil').innerHTML=['Jefe asalariado registrado','Dos o más con ingresos','Jefe menor de 45 años'].map((n,k)=>{const a=q[0]?q[k+1]/q[0]*100:0,b=u[0]?u[k+1]/u[0]*100:0;
  return `<div class="r"><span>${n}</span><div class="t"><div class="f a" style="width:${a}%"></div><i class="tick" style="left:${b}%"></i></div><span class="n">${Math.round(a)}% <small>vs ${Math.round(b)}%</small></span></div>`}).join('');
}
new ResizeObserver(()=>mapaPinta()).observe($('mapaz'));
const ro=new ResizeObserver(()=>last&&draw($('curva'),...last,false));ro.observe($('curva'));
IDS.forEach(i=>$(i).addEventListener('input',run));
$('reset').addEventListener('click',()=>{for(const[k,x]of Object.entries(DEF))$(k).value=x;run()});
run();ofertaPinta();
// relato (valores del plan municipal)
{const R=C.rasgos,g=(t,n)=>R[t].find(r=>r.grupo===n).pct;
 $('rasgosN').innerHTML=[['Dos o más con ingresos','Uno o ninguno',g('Perceptores de ingreso','Dos o más'),g('Perceptores de ingreso','Uno o ninguno')],
  ['Jefe con empleo registrado','Sin empleo registrado',g('Jefe asalariado registrado','Sí'),g('Jefe asalariado registrado','No')],
  ['Jefe universitario','Secundario incompleto o menos',g('Educación del jefe','Universitario completo'),g('Educación del jefe','Hasta secundario incompleto')],
  ['Pareja con hijos','Personas solas',g('Tipo de hogar','Pareja con hijos'),g('Tipo de hogar','Unipersonal')]]
 .map(([a,b,x,y])=>`<div class="par">`+[[a,x,1],[b,y,0]].map(([n,v,h])=>`<div class="r"><span>${n}</span><div class="t"><div class="f${h?' a':''}" style="width:${v/40*100}%"></div></div><span class="n">${pct(v)}</span></div>`).join('')+'</div>').join('');}
// figuras de la cabecera y de la P.D. (assets/figuras.js), con el plan original
{const suma=T.shap.reduce((s,x)=>s+x.v,0),parte=i=>Math.round(T.shap[i].v/suma*100),p=[parte(0),parte(1),parte(2)];
 const rico=z=>{let a=0,b=0;H.forEach(r=>{if(C.zonas[r[0]]===z){b+=r[4];if(r[2]>=3.5e6)a+=r[4]}});return Math.round(20*a/b)};
 const F=figuras({precio:[['Tamaño',p[0]],['Zona',p[1]],['Lote o campo',p[2]],['Lo demás',100-p[0]-p[1]-p[2]]],ingreso:[['Casco','Casco central'],['Anillo','Primer anillo'],['Este','Expansión Este'],['Sur','Expansión Sur'],['Oeste','Expansión Oeste']].map(([n,z])=>[n,rico(z)]),meses:35});
 animarFigura({caja:'header .marco-f',n:100,pasos:[0,1,2],llega:2,pausa:5200,figura:F.dosModelos,
  alPaso:k=>{$('figH').textContent=['Un terreno o una casa llegan al aviso con un solo precio.','El modelo hedónico separa ese precio en partes. El tamaño es la que más pesa.','SAE estima cuánto ganan los hogares de cada zona, en una ciudad que la EPH no encuesta.'][k]}});
 animarFigura({caja:'.pdn .marco-f',n:35,figura:F.meses});}
// pestañas del tablero
const VS=['oferta','demanda','cruce'],form=$('f');
function ver(h){VS.forEach(k=>{$('v-'+k).hidden=k!==h;document.querySelector(`.db .tl a[data-v="${k}"]`).setAttribute('aria-current',k===h?'page':'false')});
 if(h==='oferta')ofertaPinta();(h==='cruce'?$('slotCruce'):$('slotD')).appendChild(form);hh();requestAnimationFrame(()=>last&&draw($('curva'),...last,false));}
function hh(){$('tablero').style.setProperty('--hh',$('dbtop').offsetHeight+'px')}
addEventListener('resize',hh);
document.addEventListener('click',e=>{const a=e.target.closest('.db .tl a[data-v],a[data-ir]');if(!a)return;e.preventDefault();ver(a.dataset.v||a.dataset.ir);$('tablero').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})});
ver('oferta');
document.querySelectorAll('details.sec').forEach(d=>d.addEventListener('toggle',()=>{if(d.open)dispatchEvent(new Event('resize'))}));
}
