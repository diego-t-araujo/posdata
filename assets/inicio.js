/* Página de inicio: qué cuenta cada figura de puntos.
   El N° 01 se actualiza solo con su informe. Los demás se cambian en DATOS y en el texto de index.html. */
{
const DATOS = {
  // N° 03: votos en el balotaje, en %
  votos: { antes: { anio: '2023', a: 55.7, na: 'Milei', nb: 'Massa' },
           ahora: { anio: '2027, proyección', a: 50.1, na: 'Milei', nb: 'Kicillof' } },
  // N° 02: cuánto perdió el sueldo mediano real entre 2017 y 2026, en %
  sueldos: [['Público', 34], ['Privado registrado', 14], ['Informal', 9]],
  // N° 02: sueldo público mediano, con el privado registrado = 100, en 2017 y en 2026
  publico: [110, 83],
  // Técnica: hogares sin vivienda propia que pueden pagar el lote, y condados que cambiaron de partido
  vivienda: { hogares: 9643, pagan: 1203 },
  modelo: { total: 429, cambian: 29 },
  // N° 01: salario mediano real, ago-2017 = 100, sin junio ni diciembre. Lo escribe informes/fuentes/01/armar.py en index.html
  salario: JSON.parse(document.getElementById('datos-01').textContent)
};
const N = 300, G1 = 298; // en la portada, los dos últimos son los dos puntos de "Pd:"
const uno = s => document.querySelector(s), todos = s => [...document.querySelectorAll(s)];
let letras = null;

/* ---------- Figuras de la portada ---------- */
const escala = m => Math.min(m.w / 520, m.h / 400);

function muestrearLetras() {
  // Puntos repartidos parejo adentro de "Pd", con la letra del logo
  const c = document.createElement('canvas'), k = c.getContext('2d', { willReadFrequently: true });
  c.width = 520; c.height = 400;
  k.font = '400 400px "Instrument Serif", Georgia, serif'; k.letterSpacing = '-8px';
  const ancho = k.measureText('Pd').width, x0 = (520 - ancho - 92) / 2;
  k.fillText('Pd', x0, 338);
  const img = k.getImageData(0, 0, 520, 400).data, cand = [];
  for (let y = 0; y < 400; y += 3) for (let x = 0; x < 520; x += 3) if (img[(y * 520 + x) * 4 + 3] > 200) cand.push([x, y]);
  const d = new Float32Array(cand.length).fill(1e9), out = [];
  let i = 0;
  for (let n = 0; n < G1; n++) {
    const q = cand[i]; out.push(q);
    let mejor = -1, sig = 0;
    for (let j = 0; j < cand.length; j++) {
      const e = (cand[j][0] - q[0]) ** 2 + (cand[j][1] - q[1]) ** 2;
      if (e < d[j]) d[j] = e;
      if (d[j] > mejor) { mejor = d[j]; sig = j; }
    }
    i = sig;
  }
  letras = { out, xp: x0 + ancho + 60 };
}

function pd(m) {
  if (!letras) muestrearLetras();
  const s = escala(m), ox = m.x + (m.w - 520 * s) / 2, oy = m.y + (m.h - 400 * s) / 2;
  const t = letras.out.map(([x, y]) => ({ x: ox + x * s, y: oy + y * s, r: Math.max(1.9, 4.3 * s), c: ROSA }));
  t.push({ x: ox + letras.xp * s, y: oy + 178 * s, r: 21 * s, c: ROSA }, { x: ox + letras.xp * s, y: oy + 310 * s, r: 28 * s, c: ROSA });
  return { t, rot: [] };
}

function votos(m, k) {
  const d = k ? DATOS.votos.ahora : DATOS.votos.antes, filas = 8, s = Math.min(m.w / 520, m.h / 330);
  const R = 236 * s, r0 = 104 * s, cx = m.x + m.w / 2, cy = m.y + m.h / 2 + 96 * s, radios = [], sitios = [];
  for (let f = 0; f < filas; f++) radios.push(r0 + (R - r0) * f / (filas - 1));
  const suma = radios.reduce((a, b) => a + b, 0);
  let quedan = N;
  radios.forEach((r, f) => {
    const n = f === filas - 1 ? quedan : Math.round(N * r / suma); quedan -= n;
    for (let i = 0; i < n; i++) sitios.push([Math.PI * (1 - i / (n - 1)), r]);
  });
  sitios.sort((a, b) => b[0] - a[0] || a[1] - b[1]);
  const corte = Math.round(N * d.a / 100);
  const t = sitios.map(([a, r], i) => ({ x: cx + Math.cos(a) * r, y: cy - Math.sin(a) * r, r: Math.max(2.3, 5.2 * s), c: i < corte ? VIOLETA : ROSA }));
  const f = v => v.toFixed(1).replace('.', ','), y = cy + 34 * s;
  return { t, rot: [
    { s: d.anio, x: cx, y: cy - 6 * s, c: PAPEL, z: 30 * s, al: 'center', w: 180 * s },
    { s: `${d.na} ${f(d.a)}%`, x: cx - R, y, c: VIOLETA, al: 'left' },
    { s: `${d.nb} ${f(100 - d.a)}%`, x: cx + R, y, c: ROSA, al: 'right' } ] };
}

function sueldos(m, k) {
  const s = escala(m), g = 14.4 * s, bloque = g * 9, sep = (520 * s - bloque * 3) / 2 * .8, tot = bloque * 3 + sep * 2;
  const x0 = m.x + (m.w - tot) / 2, y0 = m.y + (m.h - 400 * s) / 2 + 22 * s, piso = y0 + 300 * s, t = [], rot = [];
  DATOS.sueldos.forEach(([nombre, cae], b) => {
    const bx = x0 + b * (bloque + sep);
    for (let i = 0; i < 100; i++) {
      const col = i % 10, fila = Math.floor(i / 10), cayo = i >= 100 - cae, j = i - (100 - cae);
      const q = { x: bx + col * g, y: y0 + fila * g, r: Math.max(2, 5 * s), c: PAPEL };
      if (cayo) q.c = b ? NIEBLA : ROSA;
      // Lo perdido cae y se apila en el piso
      if (cayo && k) { q.x = bx + (j % 10) * g; q.y = piso - Math.floor(j / 10) * g; q.cae = 1; }
      t.push(q);
    }
    const cx = bx + bloque / 2;
    rot.push({ s: nombre, x: cx, y: piso + 32 * s, c: PAPEL, al: 'center', w: bloque + sep * .9 });
    if (k) rot.push({ s: `−${cae}%`, x: cx, y: piso + 68 * s, c: b ? NIEBLA : ROSA, z: 34 * s, al: 'center' });
  });
  return { t, rot };
}

function mediana(m, k) {
  const { mediana: v, mes } = DATOS.salario, filas = v.length * 3 <= G1 ? 3 : 2, alto = Math.min(8.2, 240 / (100 - Math.min(...v))), s = escala(m), an = Math.min(m.w, 540 * s) - 24 * s, x0 = m.x + (m.w - an) / 2, y0 = m.y + (m.h - 400 * s) / 2 + 84 * s;
  const Y = q => y0 + (100 - q) * alto * s, X = i => x0 + an * i / (v.length - 1), t = [], fin = v[v.length - 1], g = 5.4 * s;
  for (let i = 0; i < v.length; i++) for (let f = 0; f < filas; f++) t.push({ x: X(i), y: Y(k ? v[i] : 100) + (f - (filas - 1) / 2) * g, r: Math.max(1.4, 2.5 * s), c: PAPEL });
  for (let i = 0; t.length < G1; i++) t.push({ x: x0 + an * (i + 1) / 23, y: y0, r: Math.max(1.2, 1.9 * s), c: k ? APAGADO : PAPEL });
  t.push({ x: X(0), y: y0, r: 9 * s, c: PAPEL }, { x: X(v.length - 1), y: Y(k ? fin : 100), r: 15 * s, c: ROSA });
  const rot = [{ s: 'Agosto de 2017', x: X(0) - 8 * s, y: y0 - 26 * s, c: PAPEL, al: 'left' }];
  if (k) rot.push({ s: mes, x: x0 + an + 8 * s, y: Y(fin) + 92 * s, c: PAPEL, al: 'right' },
    { s: `−${DATOS.salario.cae}%`, x: x0 + an + 8 * s, y: Y(fin) + 62 * s, c: ROSA, z: 48 * s, al: 'right' });
  return { t, rot };
}
/* ---------- Figuras de los informes, sobre fondo claro ---------- */
const punto = (x, y, r, c, mas) => ({ x, y, r, c, ...mas });

// N° 03: un punto por departamento, primero con el resultado de 2023 y después con la proyección
function mapa(m, k) {
  const s = Math.min(m.h * .94 / 100, m.w / 62), ox = m.x + (m.w - 46 * s) / 2, oy = m.y + (m.h - 100 * s) / 2, xr = ox + 31 * s;
  return { t: MAPA_03.map(([x, y, a, b]) => punto(ox + x * s, oy + y * s, .8 * s, (k ? b : a) ? VIOLETA_OSC : ROSA)),
    rot: [{ s: k ? '2027' : '2023', x: xr, y: oy + 74 * s, c: ABISMO, z: 11 * s },
      { s: 'Milei', x: xr, y: oy + 81 * s, c: VIOLETA_OSC }, { s: k ? 'Kicillof' : 'Massa', x: xr, y: oy + 81 * s + 22, c: [199,55,90] },
      ...(k ? [{ s: 'Proyección', x: xr, y: oy + 81 * s + 44, c: APAGADO }] : [])] };
}

// Vivienda: 300 hogares sin casa propia dibujan una; en rosa, los que pueden pagar el lote (1.203 de 9.643)
function casa(m, k) {
  const filas = [1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21], sitios = [];
  filas.forEach((n, f) => { for (let i = 0; i < n; i++) sitios.push([i - (n - 1) / 2, f]); });
  for (let f = 11; f < 23; f++) for (let i = -8; i <= 8; i++) if (!(f > 15 && Math.abs(i) < 2)) sitios.push([i, f]);
  const g = Math.min(m.w / 24, m.h / 25), cx = m.x + m.w / 2, oy = m.y + (m.h - 22 * g) / 2;
  const pagan = Math.round(sitios.length * DATOS.vivienda.pagan / DATOS.vivienda.hogares);
  // Los que pueden, elegidos parejo por toda la casa
  return { t: sitios.map(([x, f], i) => punto(cx + x * g, oy + f * g, g * .36, k && (i * pagan) % sitios.length < pagan ? ROSA : ABISMO)) };
}

// Modelo: 429 condados; los 29 que cambiaron de partido se separan del resto
function condados(m, k) {
  const { total, cambian } = DATOS.modelo, col = 22, fil = Math.ceil(total / col), g = Math.min(m.w / 25, m.h / 27), ox = m.x + (m.w - (col - 1) * g) / 2, oy = m.y + (m.h - 25 * g) / 2, t = [];
  let j = 0;
  for (let i = 0; i < total; i++) {
    const cambia = (i * cambian) % total < cambian;
    const q = punto(ox + (i % col) * g, oy + Math.floor(i / col) * g, g * .34, cambia ? ROSA : ABISMO);
    if (cambia && k) { q.x = ox + (j % col) * g; q.y = oy + (fil + 3 + Math.floor(j / col)) * g; q.cae = 1; j++; }
    t.push(q);
  }
  return { t };
}

// N° 02: el sueldo público contra el privado registrado, que vale 100 puntos en los dos momentos
function pilas(m, k) {
  const g = Math.min(m.w / 27, m.h / 16), oy = m.y + (m.h - 13.5 * g) / 2 + 11 * g, x1 = m.x + m.w / 2 - 11.5 * g, x2 = m.x + m.w / 2 + 2.5 * g;
  const pila = (x, n, c) => Array.from({ length: n }, (_, i) => punto(x + (i % 10) * g, oy - Math.floor(i / 10) * g, g * .37, c));
  const pub = DATOS.publico[k ? 1 : 0], t = pila(x1, DATOS.publico[0], ROSA).map((q, i) => i < pub ? q : { ...q, r: 0, y: q.y + 14 * g });
  const yl = oy + 1.9 * g;
  return { t: [...t, ...pila(x2, 100, ABISMO)], rot: [
    { s: 'Estado', x: x1 - g * .4, y: yl, c: [199,55,90] }, { s: 'Privado registrado', x: x2 - g * .4, y: yl, c: ABISMO },
    { s: k ? '2026' : '2017', x: m.x + m.w / 2, y: oy - 11.6 * g, c: ABISMO, z: 2 * g, al: 'center' } ] };
}

// N° 01: la canasta de una familia de cuatro son 100 puntos; faltan los que el sueldo mediano no cubre
function canasta(m, k) {
  const g = Math.min(m.w / 12, m.h / 12), ox = m.x + (m.w - 9 * g) / 2, oy = m.y + (m.h - 9 * g) / 2, t = [];
  for (let i = 0; i < 100; i++) t.push(punto(ox + (i % 10) * g, oy + (9 - Math.floor(i / 10)) * g, g * .37, k && i >= DATOS.salario.cubre ? ROSA : ABISMO));
  return { t };
}

/* ---------- Portada: una vuelta y se queda en "Pd:" ---------- */
function portada() {
  const FIG = [pd, votos, sueldos, mediana], textos = todos('.lectura > *'), marco = uno('#marco');
  const f = new Puntos({ lienzo: uno('#puntos'), zona: uno('.hero'), marco, n: N, fijos: 2 });
  let escena = 0, reloj = 0, vista = false, espera = null;
  const luego = (g, ms) => { clearTimeout(reloj); reloj = setTimeout(g, ms); };
  function mostrar(n, fin) {
    escena = n; espera = null;
    textos.forEach((e, i) => { e.classList.toggle('activa', i === n); e.inert = i !== n; });
    if (!n || quieto.matches) { f.ir(FIG[n], 1); if (fin) luego(fin, 2600); return; }
    f.ir(FIG[n], 0);
    luego(() => { f.ir(FIG[n], 1); if (fin) luego(fin, 4700); }, 2300);
  }
  function seguir(n) {
    // En el celular la figura queda más abajo: el recorrido la espera hasta que se vea
    mostrar(n, () => { const g = () => n < 3 ? seguir(n + 1) : mostrar(0); if (vista) g(); else espera = g; });
  }
  const ver = new IntersectionObserver(([e]) => { vista = e.isIntersecting; if (vista && espera) { const g = espera; espera = null; g(); } }, { threshold: .6 });
  ver.observe(uno('.lectura'));
  // Un clic en la figura corta el recorrido y pasa al dato siguiente
  marco.addEventListener('click', () => { clearTimeout(reloj); mostrar((escena + 1) % 4); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { clearTimeout(reloj); if (escena) mostrar(0); } });
  if (quieto.matches) mostrar(0); else luego(() => seguir(0), 350);
}

/* ---------- Informes: la misma multitud cambia con el informe que estás leyendo ---------- */
function informes() {
  const FIG = { mapa, casa, condados, pilas, canasta }, notas = todos('.informe-nota'), f = new Puntos({ lienzo: uno('#puntos-informes'), zona: uno('.figura-fija'), marco: uno('#marco-informes'), n: MAPA_03.length, reposo: CELESTE });
  let activa = null, reloj = 0;
  const entrar = nota => {
    if (nota === activa) return;
    activa = nota; clearTimeout(reloj);
    notas.forEach(n => n.classList.toggle('activa', n === nota));
    const g = FIG[nota.dataset.figura];
    if (quieto.matches) return f.ir(g, 1);
    f.ir(g, 0); reloj = setTimeout(() => f.ir(g, 1), 1900);
  };
  // La línea de lectura: el medio de la pantalla, o más abajo en el celular, donde la figura ocupa la parte de arriba
  let ojo = null;
  const chico = matchMedia('(max-width:860px)'), mirar = () => {
    ojo?.disconnect();
    ojo = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && entrar(e.target)), { rootMargin: chico.matches ? '-68% 0px -31% 0px' : '-50% 0px -49% 0px' });
    notas.forEach(n => ojo.observe(n));
  };
  chico.addEventListener('change', mirar); mirar();
  // Apenas se ve la figura, arranca con el informe más nuevo
  const primera = new IntersectionObserver(([e]) => { if (e.isIntersecting) { primera.disconnect(); if (!activa) entrar(notas[0]); } }, { threshold: .5 });
  primera.observe(uno('.figura-fija'));
}

/* ---------- Contacto: la multitud termina en los dos puntos de "Posdata:" ---------- */
function contacto() {
  const f = new Puntos({ lienzo: uno('#puntos-contacto'), zona: uno('.contacto'), marco: uno('#marco-contacto'), n: 220, reposo: CELESTE });
  const dos = m => {
    const R = Math.min(m.w * .3, m.h * .24), t = [], cx = m.x + m.w / 2;
    [[m.y + R * .9, R * .78, 85], [m.y + m.h - R, R, 135]].forEach(([y, r, n]) => {
      for (let i = 0; i < n; i++) { const a = i * 2.39996, l = r * Math.sqrt((i + .5) / n); t.push(punto(cx + Math.cos(a) * l, y + Math.sin(a) * l, r / Math.sqrt(n) * .74, ROSA)); }
    });
    return { t };
  };
  const ver = new IntersectionObserver(([e]) => { if (e.isIntersecting) { ver.disconnect(); f.ir(dos, 1); } }, { threshold: .5 });
  ver.observe(uno('#marco-contacto'));
}

const letra = f => document.fonts.load(f, 'Pd').catch(() => {});
Promise.race([Promise.all([letra('400 40px "Instrument Serif"'), letra('500 16px "Instrument Sans"')]), new Promise(r => setTimeout(r, 1500))])
  .then(() => { portada(); informes(); contacto(); });
}
