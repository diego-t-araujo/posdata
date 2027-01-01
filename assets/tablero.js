/* Movimiento de los tableros. No cambia el diseño: cada gráfico se dibuja entero en su estado final
   y acá solo se anima el camino hasta ahí. Al terminar no queda nada distinto.
   entrar: al abrir una pestaña. cambiar: al mover un control; sale desde donde está lo que se ve.
   Con «menos movimiento» activado no hace nada. */
const Mov = (() => {
  const reducido = matchMedia('(prefers-reduced-motion: reduce)');
  const SALE = 'cubic-bezier(.23,1,.32,1)', sale = t => 1 - (1 - t) ** 3;
  const ENTRA = 800, CAMBIA = 420;
  const db = document.getElementById('tablero'), entradas = [], lineasDe = new WeakMap(), cifrasDe = new WeakMap();
  let espera = !reducido.matches, actual = '';
  const activo = el => !reducido.matches && !espera && el.getClientRects().length > 0;

  /* corre f(0..1) y devuelve cómo cortarlo */
  const correr = (ms, f) => { let id, t0; const paso = t => { t0 ??= t; const x = Math.min(1, (t - t0) / ms); f(x); if (x < 1) id = requestAnimationFrame(paso); };
    f(0); id = requestAnimationFrame(paso); return () => cancelAnimationFrame(id); };

  /* ---- cifras de las tarjetas: cuentan hasta el número final ---- */
  const NUM = /([+−]?)(\d[\d.]*(?:,\d+)?)/g;
  const leer = s => [...s.matchAll(NUM)].map(m => ({ sg: m[1], dec: (m[2].split(',')[1] || '').length, v: (m[1] === '−' ? -1 : 1) * +m[2].replace(/\./g, '').replace(',', '.') }));
  const escribir = (s, ns, vs) => { let k = 0; return s.replace(NUM, () => { const { sg, dec } = ns[k], v = vs[k++], t = Math.abs(v).toLocaleString('es-AR', { minimumFractionDigits: dec, maximumFractionDigits: dec });
    return (sg ? (v < 0 ? '−' : '+') : '') + t; }); };
  function cifras(cont, modo = 'cambia') {
    const antes = cifrasDe.get(cont); antes?.cortar?.();
    const fin = [...cont.querySelectorAll('.kpi .v')].map(v => { const nodo = document.createTreeWalker(v, 4).nextNode(), s = antes?.nodos?.get(nodo) ?? nodo.nodeValue ?? ''; return { nodo, s, ns: leer(s) }; });
    const est = { ve: fin.map(f => f.ns.map(n => n.v)), nodos: new Map(fin.map(f => [f.nodo, f.s])) }; cifrasDe.set(cont, est);
    if (!activo(cont)) { fin.forEach(f => { f.nodo.nodeValue = f.s; }); return; }
    const de = fin.map((f, i) => f.ns.map((n, k) => modo === 'entra' || antes?.ve[i]?.length !== f.ns.length ? 0 : antes.ve[i][k]));
    est.cortar = correr(modo === 'entra' ? ENTRA : CAMBIA, x => { const e = sale(x);
      est.ve = fin.map((f, i) => f.ns.map((n, k) => de[i][k] + (n.v - de[i][k]) * e));
      fin.forEach((f, i) => { f.nodo.nodeValue = x === 1 ? f.s : escribir(f.s, f.ns, est.ve[i]); }); });
  }

  /* ---- líneas: cada punto va de donde estaba a donde queda ----
     series: [{n, p: posición de cada dato o null}]; fines: [{n, x, y, ty}] círculo y rótulo del final */
  function lineas(svg, { caja: [l, w, H], series, fines }, modo = 'cambia') {
    const antes = lineasDe.get(svg); antes?.cortar?.();
    const est = { p: new Map(series.map(s => [s.n, s.p])), f: new Map(fines.map(f => [f.n, f])) }; lineasDe.set(svg, est);
    if (!activo(svg) || modo === 'fijo' || (modo === 'cambia' && !antes)) return;
    const caminos = [...svg.querySelectorAll('path[data-n]')].map(el => ({ el, n: el.dataset.n, d: el.getAttribute('d') }));
    const rotulos = [...svg.querySelectorAll('[data-fin]')].map(el => ({ el, n: el.dataset.fin }));
    const clip = document.createElementNS('http://www.w3.org/2000/svg', 'clipPath'); clip.id = svg.parentNode.id + 'clip';
    clip.innerHTML = `<rect x="${l - 3}" y="-10" width="${w + 6}" height="${H + 20}"/>`; svg.append(clip);
    caminos.forEach(c => c.el.setAttribute('clip-path', `url(#${clip.id})`));
    const listo = () => { clip.remove(); caminos.forEach(c => { c.el.removeAttribute('clip-path'); c.el.setAttribute('d', c.d); }); rotulos.forEach(r => r.el.removeAttribute('transform')); };
    if (modo === 'entra') {
      rotulos.forEach(r => r.el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 250, delay: ENTRA - 250, fill: 'backwards', easing: 'ease-out' }));
      est.cortar = correr(ENTRA, x => { clip.firstChild.setAttribute('width', (w + 6) * sale(x)); if (x === 1) listo(); }); return;
    }
    const va = caminos.filter(c => antes.p.has(c.n)).map(c => ({ ...c, a: antes.p.get(c.n), b: est.p.get(c.n) }));
    const ap = el => el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 250, easing: 'ease-out' });
    caminos.forEach(c => antes.p.has(c.n) || ap(c.el)); rotulos.forEach(r => antes.f.has(r.n) || ap(r.el));
    const fa = antes.f, fb = est.f; est.p = new Map(est.p); est.f = new Map(est.f);
    est.cortar = correr(CAMBIA, x => { const e = sale(x), m = (a, b) => a + (b - a) * e;
      va.forEach(c => { const q = c.b.map((b, i) => b && (c.a[i] ? [m(c.a[i][0], b[0]), m(c.a[i][1], b[1])] : b)); est.p.set(c.n, q);
        c.el.setAttribute('d', 'M' + q.filter(Boolean).map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join('L')); });
      rotulos.forEach(r => { const a = fa.get(r.n), b = fb.get(r.n); if (!a) return; const k = r.el.tagName === 'text' ? 'ty' : 'y', v = { n: r.n, x: m(a.x, b.x), y: m(a.y, b.y), ty: m(a.ty, b.ty) };
        est.f.set(r.n, v); r.el.setAttribute('transform', `translate(${(v.x - b.x).toFixed(1)} ${(v[k] - b[k]).toFixed(1)})`); });
      if (x === 1) listo(); });
  }

  /* ---- barras y filas: data-f es el nombre de la pieza; data-g, el lado desde donde crece (l, r, b); sin data-g es texto ---- */
  const foto = cont => { const o = cont.getBoundingClientRect(); return new Map([...cont.querySelectorAll('[data-f]')].map(el => { const r = el.getBoundingClientRect(); return [el.dataset.f, { x: r.x - o.x, y: r.y - o.y, w: r.width, h: r.height }]; })); };
  const LADO = { l: ['0 50%', 'scaleX(0)'], r: ['100% 50%', 'scaleX(0)'], b: ['50% 100%', 'scaleY(0)'] };
  function piezas(cont, dibujar, modo = 'cambia') {
    const a = activo(cont) && modo === 'cambia' ? foto(cont) : new Map();
    dibujar(); if (!activo(cont) || modo === 'fijo') return;
    const b = foto(cont), els = [...cont.querySelectorAll('[data-f]')], paso = Math.min(25, 300 / els.length);
    els.forEach((el, i) => { const A = a.get(el.dataset.f), B = b.get(el.dataset.f), g = el.dataset.g; let de, op = { duration: CAMBIA, easing: SALE };
      if (el instanceof SVGElement) el.style.transformBox = 'fill-box';
      if (A && B.w && B.h) { const t = `translate(${A.x - B.x}px,${A.y - B.y}px)`; de = g ? { transformOrigin: '0 0', transform: `${t} scale(${A.w / B.w},${A.h / B.h})` } : { transform: t }; }
      else { if (modo === 'entra') op = { duration: ENTRA - 300, delay: i * paso, easing: SALE, fill: 'backwards' }; de = g ? { transformOrigin: LADO[g][0], transform: LADO[g][1] } : { opacity: 0 }; }
      el.animate([de, de.opacity === 0 ? { opacity: 1 } : { ...de, transform: 'none' }], op); });
  }

  /* ---- grupos que aparecen de a uno, sin cambiar de lugar ---- */
  const aparecer = (...grupos) => grupos.forEach(g => { if (g.length && activo(g[0])) g.forEach((el, i) => { const svg = el instanceof SVGElement; if (svg) el.style.transformBox = 'fill-box';
    el.animate([{ opacity: 0, transform: 'scale(.9)', transformOrigin: '50% 50%' }, { opacity: 1, transform: 'none', transformOrigin: '50% 50%' }], { duration: 420, delay: i * Math.min(28, 420 / g.length), easing: SALE, fill: 'backwards' }); }); });

  /* ---- entrada de cada pestaña ---- */
  const alEntrar = (el, f) => entradas.push([el.closest('.vista').id, f]);
  const entrar = h => { if (h) { if (h === actual) return; actual = h; } const v = document.getElementById('v-' + actual);
    v.querySelectorAll('.kpis').forEach(k => cifras(k, 'entra')); entradas.forEach(([id, f]) => { if (id === v.id) f(); }); };
  if (espera) { db.classList.add('espera');
    const abrir = mover => { if (!espera) return; espera = false; db.classList.remove('espera'); ver.disconnect(); if (mover) entrar(); };
    const ver = new IntersectionObserver(([e]) => { if (e.isIntersecting && (e.intersectionRatio >= .2 || e.intersectionRect.height > innerHeight * .35)) abrir(true); }, { threshold: [0, .05, .1, .2, .3] });
    ver.observe(db); addEventListener('beforeprint', () => abrir(false)); }
  return { cifras, lineas, piezas, aparecer, alEntrar, entrar };
})();
