/* Anima las figuras de un informe: la de la cabecera y la de la P.D.
   figura: función (caja, paso). pasos: por dónde pasa; arranca en el primero y sigue solo hasta `llega`.
   Un clic en la figura pasa al paso siguiente. alPaso(paso) sirve para cambiar el texto de abajo. */
function animarFigura({ caja, n, figura, pasos = [0, 1], llega = 1, alPaso = () => {} }) {
  const marco = document.querySelector(caja), zona = marco.closest('.band'), lienzo = document.createElement('canvas');
  lienzo.className = 'gente'; lienzo.setAttribute('aria-hidden', 'true'); zona.prepend(lienzo);
  let f, i = 0, reloj = 0;
  const ir = q => { i = q; f.ir(figura, pasos[i]); alPaso(pasos[i]); };
  const seguir = () => { reloj = setTimeout(() => { ir(i + 1); if (i < llega) seguir(); }, 1900); };
  const empezar = () => { if (quieto.matches) return ir(llega); ir(0); seguir(); };
  const letra = document.fonts.load('400 40px "Instrument Serif"').catch(() => {});
  Promise.race([letra, new Promise(r => setTimeout(r, 1500))]).then(() => {
    f = new Puntos({ lienzo, zona, marco, n });
    const ver = new IntersectionObserver(([e]) => { if (e.isIntersecting) { ver.disconnect(); empezar(); } }, { threshold: .4 });
    ver.observe(marco);
    marco.addEventListener('click', () => { if (!f.figura) return; clearTimeout(reloj); ir((i + 1) % pasos.length); });
  });
}
/* Marca de agua en una tarjeta de cada pestaña del tablero. Va al medio, detrás de las líneas;
   donde el gráfico llena la tarjeta, chica y en el rincón libre: [tarjeta, lugar]. */
{const LUGAR = { 'v-empleo': [0, 'ab-i'], 'v-contrata': [0, 'ab-d'], 'v-canasta01': [0, 'ar-d'], 'v-brecha': [0, 'ab-d'], 'v-mapa': [0, 'ab-i'], 'v-cambios': [0, 'ab-i'], 'v-prov': [0, 'ab-d sobre'], 'v-oferta': [0, 'ar-d'], 'v-cruce': [1, 'ab-d'] };
 document.querySelectorAll('.db .vista').forEach(v => { const [i, l] = LUGAR[v.id + (v.querySelector('#figC') ? '01' : '')] || [0, 'medio'];
  v.querySelectorAll('.card')[i].insertAdjacentHTML('beforeend', `<span class="logo agua ${l}" aria-hidden="true">Posdata<span class="dp"></span></span>`); });}
/* Formulario para recibir los informes por mail, debajo de la P.D. */
document.head.append(Object.assign(document.createElement('script'), { src: document.currentScript.src.replace('informe.js', 'suscribir.js') }));
