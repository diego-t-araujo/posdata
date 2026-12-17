(function(){
const D=window.DATOS, NS="http://www.w3.org/2000/svg";
const nf=(v,d=0)=>v==null?"—":v.toLocaleString("es-AR",{minimumFractionDigits:d,maximumFractionDigits:d});
const usd=v=>"USD "+nf(v);
function el(tag,attrs,parent,text){const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(text!=null)e.textContent=text;if(parent)parent.appendChild(e);return e}
function clear(svg){while(svg.firstChild)svg.removeChild(svg.firstChild)}
function tip(fig,html,evt){const t=fig.querySelector(".tip");if(!html){t.style.display="none";return}
  t.innerHTML=html;t.style.display="block";const r=fig.getBoundingClientRect();let x=evt.clientX-r.left+14,y=evt.clientY-r.top+12;
  if(x+t.offsetWidth>r.width)x=evt.clientX-r.left-t.offsetWidth-14;t.style.left=x+"px";t.style.top=y+"px"}
function width(fig){return Math.max(300,fig.clientWidth||fig.parentNode.clientWidth||600)}

/* Dot + rango intercuartil horizontal. rows:[{lab,med,lo,hi,n,hot,tipHtml}] */
function dotRange(id,rows,o){
  const fig=document.getElementById(id),svg=fig.querySelector("svg");clear(svg);
  const W=width(fig),labW=o.labW||(W<520?118:170),rowH=o.rowH||34,top=8,bot=30,H=top+rows.length*rowH+bot,R=W-(o.right||64);
  svg.setAttribute("viewBox",`0 0 ${W} ${H}`);svg.setAttribute("height",H);
  const vals=rows.flatMap(r=>[r.lo,r.hi,r.med]);let lo=o.min??Math.min(...vals),hi=o.max??Math.max(...vals);
  const log=!!o.log;if(log){lo=Math.log10(lo);hi=Math.log10(hi)}
  const sx=v=>labW+((log?Math.log10(v):v)-lo)/(hi-lo)*(R-labW);
  const ax=el("g",{class:"axis"},svg);
  (o.ticks).forEach(t=>{const x=sx(t);el("line",{x1:x,x2:x,y1:top,y2:H-bot,"stroke-dasharray":"2 3"},ax);el("text",{x:x,y:H-bot+18,"text-anchor":"middle"},ax,o.tickFmt?o.tickFmt(t):nf(t))});
  rows.forEach((r,i)=>{const y=top+i*rowH+rowH/2,g=el("g",{class:"grp"},svg);
    el("text",{x:0,y:y+4,class:"rowlab"},g,r.lab);
    el("line",{x1:sx(r.lo),x2:sx(r.hi),y1:y,y2:y,stroke:r.hot?"var(--pk)":"currentColor","stroke-width":2,"stroke-linecap":"round",style:r.hot?"":"color:var(--ink)",opacity:r.hot?1:.55},g);
    el("circle",{cx:sx(r.med),cy:y,r:6,class:"mk",fill:r.hot?"var(--pk)":"var(--ink)",stroke:"var(--bg)","stroke-width":2},g);
    el("text",{x:Math.min(sx(r.hi),R)+10,y:y+4,class:"val"},g,o.valFmt?o.valFmt(r.med):nf(r.med));
    const hit=el("rect",{x:0,y:y-rowH/2,width:W,height:rowH,class:"hit"},g);
    hit.addEventListener("mousemove",e=>tip(fig,r.tip,e));hit.addEventListener("mouseleave",()=>tip(fig,null));
  });
}

/* Barras horizontales simples. rows:[{lab,v,hot,tip}] */
function bars(id,rows,o){
  const fig=document.getElementById(id),svg=fig.querySelector("svg");clear(svg);
  const W=width(fig),labW=o.labW||(W<520?120:190),rowH=o.rowH||36,top=6,bot=o.axis?28:6,H=top+rows.length*rowH+bot,R=W-60;
  svg.setAttribute("viewBox",`0 0 ${W} ${H}`);svg.setAttribute("height",H);
  const max=o.max||Math.max(...rows.map(r=>r.v)),sx=v=>labW+v/max*(R-labW);
  if(o.axis){const ax=el("g",{class:"axis"},svg);o.ticks.forEach(t=>{const x=sx(t);el("line",{x1:x,x2:x,y1:top,y2:H-bot,"stroke-dasharray":"2 3"},ax);el("text",{x,y:H-bot+18,"text-anchor":"middle"},ax,o.tickFmt(t))})}
  rows.forEach((r,i)=>{const y=top+i*rowH,g=el("g",{class:"grp"},svg),bh=rowH-14;
    el("text",{x:0,y:y+bh/2+5,class:"rowlab"},g,r.lab);
    const w=Math.max(2,sx(r.v)-labW);
    el("path",{d:`M${labW},${y} h${w-4} a4,4 0 0 1 4,4 v${bh-8} a4,4 0 0 1 -4,4 h${-(w-4)} z`,class:"mk",fill:r.hot?"var(--pk)":"var(--ink)",opacity:r.hot?1:(r.dim?.35:.85)},g);
    el("text",{x:labW+w+8,y:y+bh/2+5,class:"val"},g,o.fmt(r.v));
    const hit=el("rect",{x:0,y:y-6,width:W,height:rowH,class:"hit"},g);
    hit.addEventListener("mousemove",e=>tip(fig,r.tip,e));hit.addEventListener("mouseleave",()=>tip(fig,null));
  });
}

/* Dispersión servicios vs efecto zona */
function scatter(){
  const fig=document.getElementById("dispersion"),svg=fig.querySelector("svg");clear(svg);
  const pts=D.zonas.filter(z=>z.serv!=null&&z.n>=3);
  const W=width(fig),H=Math.round(Math.min(360,W*.75)),L=52,Rr=W-16,T=14,B=H-40;
  svg.setAttribute("viewBox",`0 0 ${W} ${H}`);svg.setAttribute("height",H);
  const sx=v=>L+(v-20)/(100-20)*(Rr-L),ymin=-60,ymax=180,sy=v=>B-(v-ymin)/(ymax-ymin)*(B-T);
  const ax=el("g",{class:"axis"},svg);
  [20,40,60,80,100].forEach(t=>{el("line",{x1:sx(t),x2:sx(t),y1:T,y2:B,"stroke-dasharray":"2 3"},ax);el("text",{x:sx(t),y:B+18,"text-anchor":"middle"},ax,t+"%")});
  [-50,0,50,100,150].forEach(t=>{el("line",{x1:L,x2:Rr,y1:sy(t),y2:sy(t),"stroke-dasharray":t===0?"":"2 3",style:t===0?"stroke:var(--ink2)":""},ax);el("text",{x:L-8,y:sy(t)+4,"text-anchor":"end"},ax,(t>0?"+":"")+t+"%")});
  el("text",{x:Rr,y:B+34,"text-anchor":"end"},ax,"hogares con servicios de red →");
  pts.forEach(z=>{const x=sx(z.serv),y=sy(z.efecto),r=4+Math.sqrt(z.n)*2.2,g=el("g",{class:"grp"},svg);
    const hot=z.z==="Expansión Este";
    el("circle",{cx:x,cy:y,r,class:"mk",fill:hot?"var(--pk)":"var(--ink)","fill-opacity":hot?1:.8,stroke:"var(--bg)","stroke-width":2},g);
    const right=x<W*.62,up=Math.abs(z.efecto)<12;el("text",{x:up?x:(right?x+r+6:x-r-6),y:up?y-r-8:y+4,"text-anchor":up?"middle":(right?"start":"end"),class:"rowlab"},g,z.z.replace("Expansión ","Exp. "));
    const hit=el("circle",{cx:x,cy:y,r:r+8,class:"hit"},g);
    const h=`<b>${z.z}</b>Servicios de red: ${nf(z.serv,1)}%<br>Diferencia de precio: ${z.efecto>0?"+":""}${z.efecto}%<br>Avisos: ${z.n}`;
    hit.addEventListener("mousemove",e=>tip(fig,h,e));hit.addEventListener("mouseleave",()=>tip(fig,null));
  });
}

function tabla(id,rows){document.querySelector("#"+id+" tbody").innerHTML=rows.map(r=>`<tr${r.hl?' class="hl"':''}>${r.c.map(c=>`<td>${c}</td>`).join("")}</tr>`).join("")}

let modoZ="m2";
function dibujar(){
  const tr=D.tramos;
  const trRows=tr.map((t,i)=>({lab:t.t,med:t.med,lo:t.p25,hi:t.p75,hot:i===0,tip:`<b>${t.t}</b>Mediana: USD ${nf(t.med,1)} por m²<br>Cuartiles: ${nf(t.p25,1)} a ${nf(t.p75,1)}<br>Superficie mediana: ${nf(t.sup)} m²<br>Avisos: ${t.n}`}));
  const lt={log:true,min:.8,max:150,ticks:[1,3,10,30,100],valFmt:v=>"USD "+nf(v,v<10?1:0)};
  dotRange("hero",trRows,Object.assign({labW:width(document.getElementById("hero"))<520?110:140,rowH:30},lt));
  dotRange("tramos",trRows,lt);
  tabla("tabTramos",tr.map(t=>({c:[t.t,t.n,nf(t.sup)+" m²",nf(t.p25,1),nf(t.med,1),nf(t.p75,1)]})));

  const zs=D.zonas.filter(z=>z.n>=3);
  if(modoZ==="m2"){
    document.getElementById("subZonas").textContent="Mediana y rango intercuartil de dólares por m² en lotes de menos de 5.000 m², por zona. Sin ajustar por tamaño.";
    dotRange("zonas",zs.map(z=>({lab:z.z,med:z.med,lo:z.p25,hi:z.p75,hot:z.z==="Primer anillo",tip:`<b>${z.z}</b>Mediana: USD ${nf(z.med,1)} por m²<br>Cuartiles: ${nf(z.p25,1)} a ${nf(z.p75,1)}<br>Superficie mediana: ${nf(z.sup)} m²<br>Avisos: ${z.n}`})),
      {log:true,min:10,max:300,ticks:[10,30,100,300],valFmt:v=>"USD "+nf(v)});
  }else{
    document.getElementById("subZonas").textContent="Precio estimado por el modelo para un lote de 300 m², sin vivienda ni financiación. Compara a igual tamaño.";
    const rows=zs.slice().sort((a,b)=>b.p300-a.p300).map(z=>({lab:z.z,v:z.p300,hot:z.z==="Primer anillo",tip:`<b>${z.z}</b>Lote de 300 m²: ${usd(z.p300)}<br>Frente al primer anillo: ${z.efecto>0?"+":""}${z.efecto}%<br>Avisos de la zona: ${z.n}`}));
    bars("zonas",rows,{fmt:usd,axis:true,ticks:[0,20000,40000,60000,80000],max:85000,tickFmt:t=>t?nf(t/1000)+" mil":"0"});
  }
  const sh=D.shap;
  bars("shap",sh.map(s=>({lab:s.g,v:s.v,hot:s.g==="Ubicación (zona)",tip:`<b>${s.g}</b>Aporte al R²: ${nf(s.v,2)}<br>${nf(100*s.v/D.kpi.r2)}% de lo explicado`})),{fmt:v=>nf(v,2),max:.42});
  bars("escalera",D.esc.map((e,i)=>({lab:e.l,v:e.r2,hot:i===1||i===2,dim:i===3,tip:`<b>${e.l}</b>R²: ${nf(e.r2,2)}`})),{fmt:v=>nf(v,2),max:1,labW:width(document.getElementById("escalera"))<520?190:250});
  scatter();
  tabla("tabAcceso",D.zonas.filter(z=>z.serv!=null).map(z=>({hl:z.z==="Primer anillo",c:[z.z,nf(z.hog),nf(z.km,1),nf(z.cloaca,1),nf(z.agua,1),nf(z.gas,1),z.paradas==null?"—":nf(z.paradas,1),z.n>=3?nf(z.med,1):"—"]})));
}
document.querySelectorAll("#segZonas button").forEach(b=>b.addEventListener("click",()=>{modoZ=b.dataset.m;document.querySelectorAll("#segZonas button").forEach(x=>x.setAttribute("aria-pressed",x===b));dibujar()}));
dibujar();let rt;addEventListener("resize",()=>{clearTimeout(rt);rt=setTimeout(dibujar,150)});
})();
