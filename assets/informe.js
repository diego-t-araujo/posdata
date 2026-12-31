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
