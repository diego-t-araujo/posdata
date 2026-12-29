(function(){
const D=window.DATOS, NS="http://www.w3.org/2000/svg";
const nf=(v,d=0)=>v==null?"—":v.toLocaleString("es-AR",{minimumFractionDigits:d,maximumFractionDigits:d});
function el(tag,attrs,parent,text){const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(text!=null)e.textContent=text;if(parent)parent.appendChild(e);return e}
function clear(svg){while(svg.firstChild)svg.removeChild(svg.firstChild)}
function tip(fig,html,evt){const t=fig.querySelector(".tip");if(!html){t.style.display="none";return}
  t.innerHTML=html;t.style.display="block";const r=fig.getBoundingClientRect();let x=evt.clientX-r.left+14,y=evt.clientY-r.top+12;
  if(x+t.offsetWidth>r.width)x=evt.clientX-r.left-t.offsetWidth-14;t.style.left=x+"px";t.style.top=y+"px"}
function width(fig){return Math.max(300,fig.clientWidth||fig.parentNode.clientWidth||600)}

/* Dispersión servicios vs efecto zona */
function scatter(){
  const fig=document.getElementById("dispersion"),svg=fig.querySelector("svg");clear(svg);
  const pts=D.zonas.filter(z=>z.serv!=null&&z.n>=3&&z.z!=="Rural"&&z.z!=="Otras localidades");
  const W=width(fig),H=Math.round(Math.min(360,W*.75)),L=52,Rr=W-16,T=14,B=H-40;
  svg.setAttribute("viewBox",`0 0 ${W} ${H}`);svg.setAttribute("height",H);
  const sx=v=>L+(v-20)/(100-20)*(Rr-L),ymin=-60,ymax=180,sy=v=>B-(v-ymin)/(ymax-ymin)*(B-T);
  const ax=el("g",{class:"axis"},svg);
  [20,40,60,80,100].forEach(t=>{el("line",{x1:sx(t),x2:sx(t),y1:T,y2:B,"stroke-dasharray":"2 3"},ax);el("text",{x:sx(t),y:B+18,"text-anchor":"middle"},ax,t+"%")});
  [-50,0,50,100,150].forEach(t=>{el("line",{x1:L,x2:Rr,y1:sy(t),y2:sy(t),"stroke-dasharray":t===0?"":"2 3",style:t===0?"stroke:var(--ink2)":""},ax);el("text",{x:L-8,y:sy(t)+4,"text-anchor":"end"},ax,(t>0?"+":"")+t+"%")});
  el("text",{x:Rr,y:B+34,"text-anchor":"end"},ax,"hogares con servicios de red →");
  pts.forEach(z=>{const x=sx(z.serv),y=sy(z.efecto),r=4+Math.sqrt(z.n)*2.2,g=el("g",{class:"grp"},svg);
    const hot=z.z==="Expansión Oeste";
    el("circle",{cx:x,cy:y,r,class:"mk",fill:hot?"var(--pk)":"var(--ink)","fill-opacity":hot?1:.8,stroke:"var(--bg)","stroke-width":2},g);
    const right=x<W*.62,up=Math.abs(z.efecto)<12;el("text",{x:up?x:(right?x+r+6:x-r-6),y:up?y-r-8:y+4,"text-anchor":up?"middle":(right?"start":"end"),class:"rowlab"},g,z.z.replace("Expansión ","Exp. ").replace("Casco central","Casco urbano"));
    const hit=el("circle",{cx:x,cy:y,r:r+8,class:"hit"},g);
    const h=`<b>${z.z.replace("Casco central","Casco urbano").replace("Primer anillo","Primer anillo de consolidación urbana")}</b>Servicios de red: ${nf(z.serv,1)}%<br>Diferencia de precio: ${z.efecto>0?"+":""}${z.efecto}%<br>Avisos: ${z.n}`;
    hit.addEventListener("mousemove",e=>tip(fig,h,e));hit.addEventListener("mouseleave",()=>tip(fig,null));
  });
}

scatter();let rt;new ResizeObserver(()=>{clearTimeout(rt);rt=setTimeout(scatter,60)}).observe(document.getElementById("dispersion"));
})();
