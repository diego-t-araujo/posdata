/* Portada: 300 puntos que arman "Pd:" y después cuentan el dato de cada informe.
   Cada escena tiene dos pasos: cómo era antes y cómo es ahora.
   Para actualizar una escena se cambian los datos de DATOS y el texto en index.html. */
{
const DATOS = {
  // N° 03: votos en el balotaje, en %
  votos: { antes: { anio: '2023', a: 55.7, na: 'Milei', nb: 'Massa' },
           ahora: { anio: '2027, proyección', a: 50.1, na: 'Milei', nb: 'Kicillof' } },
  // N° 02: cuánto perdió el sueldo mediano real entre 2017 y 2026, en %
  sueldos: [['Público', 34], ['Privado registrado', 14], ['Informal', 9]],
  // N° 01: salario mediano real, ago-2017 = 100, sin junio ni diciembre
  mediana: [100,98.4,98.7,97.6,96.9,94,93.2,95.1,95.5,92,91.8,86.5,87.2,89.6,90.1,84.5,84.7,83.7,85.5,86.5,84.9,83.1,85.1,82,86,86.2,85.3,81.5,81.5,81.7,80.7,80.3,83.5,81.7,81,81.6,81.2,80.8,81.8,81.6,82.9,82.3,81.5,83.5,83.2,81.4,82.1,81.5,83.4,79.2,81.9,82.3,79.2,80.9,80,79.2,80.7,82.3,83.1,83.6,86,83.5,82.3,80.8,72.3,72.1,71.6,75.9,76.6,79.6,79.2,79,81.8,80.9,83,81,81,80.7,80.9,82.1,82.3,81.3,81.5,79.7,81.2,79.3,78,79.2,77.9,79,79.5,79.3]
};
const N = 300, G1 = 298, G2 = 299; // los dos últimos son los dos puntos de "Pd:"
const ROSA = [246,108,137], PAPEL = [245,243,240], NIEBLA = [143,179,209], VIOLETA = [166,149,242], APAGADO = [86,107,129];

const hero = document.querySelector('.hero'), lienzo = document.getElementById('puntos'),
  marco = document.getElementById('marco'), ctx = lienzo.getContext('2d'),
  botones = [...document.querySelectorAll('.escenas [data-escena]')],
  textos = [...document.querySelectorAll('.lectura > *')], control = document.getElementById('control'),
  quieto = matchMedia('(prefers-reduced-motion: reduce)');

let W = 0, H = 0, m = { x: 0, y: 0, w: 1, h: 1 }, letras = null, rotulos = [], cuadro = 0;
let escena = 0, paso = 0, recorrido = false, visible = true, raton = null, relojes = [], aVista = false, espera = null;

const azar = (s => () => (s = s * 16807 % 2147483647) / 2147483647)(1711);
const p = Array.from({ length: N }, () => ({ x: 0, y: 0, r: 2, c: [...PAPEL], dx: 0, dy: 0, vx: 0, vy: 0, a: azar(), b: azar(), t: null }));

/* ---------- Formas: cada una devuelve 300 destinos {x, y, r, c} dentro del marco ---------- */
const escala = () => Math.min(m.w / 520, m.h / 400);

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

function formaPd() {
  if (!letras) muestrearLetras();
  const s = escala(), ox = m.x + (m.w - 520 * s) / 2, oy = m.y + (m.h - 400 * s) / 2;
  const t = letras.out.map(([x, y]) => ({ x: ox + x * s, y: oy + y * s, r: Math.max(1.9, 4.3 * s), c: ROSA }));
  t.push({ x: ox + letras.xp * s, y: oy + 178 * s, r: 21 * s, c: ROSA }, { x: ox + letras.xp * s, y: oy + 310 * s, r: 28 * s, c: ROSA });
  return { t, rot: [] };
}

function formaVotos(k) {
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
    { s: d.anio, x: cx, y: cy - 6 * s, c: PAPEL, serif: 1, z: 30 * s, al: 'center', w: 180 * s },
    { s: `${d.na} ${f(d.a)}%`, x: cx - R, y, c: VIOLETA, al: 'left' },
    { s: `${d.nb} ${f(100 - d.a)}%`, x: cx + R, y, c: ROSA, al: 'right' } ] };
}

function formaSueldos(k) {
  const s = escala(), g = 14.4 * s, bloque = g * 9, sep = (520 * s - bloque * 3) / 2 * .8, tot = bloque * 3 + sep * 2;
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
    if (k) rot.push({ s: `−${cae}%`, x: cx, y: piso + 68 * s, c: b ? NIEBLA : ROSA, serif: 1, z: 34 * s, al: 'center' });
  });
  return { t, rot };
}

function formaMediana(k) {
  const v = DATOS.mediana, s = escala(), an = Math.min(m.w, 540 * s) - 24 * s, x0 = m.x + (m.w - an) / 2, y0 = m.y + (m.h - 400 * s) / 2 + 84 * s;
  const Y = q => y0 + (100 - q) * 8.2 * s, X = i => x0 + an * i / (v.length - 1), t = [], fin = v[v.length - 1], g = 5.4 * s;
  for (let i = 0; i < v.length; i++) for (let f = 0; f < 3; f++) t.push({ x: X(i), y: Y(k ? v[i] : 100) + (f - 1) * g, r: Math.max(1.4, 2.5 * s), c: PAPEL });
  for (let i = 0; t.length < G1; i++) t.push({ x: x0 + an * (i + 1) / 23, y: y0, r: Math.max(1.2, 1.9 * s), c: k ? APAGADO : PAPEL });
  t.push({ x: X(0), y: y0, r: 9 * s, c: PAPEL }, { x: X(v.length - 1), y: Y(k ? fin : 100), r: 15 * s, c: ROSA });
  const rot = [{ s: 'Agosto de 2017', x: X(0) - 8 * s, y: y0 - 26 * s, c: PAPEL, al: 'left' }];
  if (k) rot.push({ s: 'Septiembre de 2026', x: x0 + an + 8 * s, y: Y(fin) + 92 * s, c: PAPEL, al: 'right' },
    { s: `−${Math.round(100 - fin)}%`, x: x0 + an + 8 * s, y: Y(fin) + 62 * s, c: ROSA, serif: 1, z: 48 * s, al: 'right' });
  return { t, rot };
}
const FORMAS = [formaPd, formaVotos, formaSueldos, formaMediana];

/* ---------- Movimiento ---------- */
const suave = u => u < .5 ? 8 * u ** 4 : 1 - (-2 * u + 2) ** 4 / 2;
const caida = u => u < .72 ? (u / .72) ** 2 : 1 - .07 * (1 - ((u - .86) / .14) ** 2); // cae y rebota apenas

function ir(nueva, k, salto) {
  const { t, rot } = FORMAS[nueva](k), ahora = performance.now(), mismo = nueva === escena && p[0].t;
  // Al cambiar de escena, cada punto va al destino que le queda en el mismo orden de izquierda a derecha.
  if (!mismo) {
    const o = [...Array(G1).keys()], de = [...o].sort((a, b) => p[a].x - p[b].x || a - b), a = [...o].sort((q, r) => t[q].x - t[r].x || t[q].y - t[r].y);
    de.forEach((i, j) => p[i].i = a[j]); p[G1].i = G1; p[G2].i = G2;
  }
  p.forEach(q => {
    const d = t[q.i], u = (d.x - m.x) / m.w;
    q.o = { x: q.x, y: q.y, r: q.r, c: [...q.c] }; q.t = d; q.f = d.cae && mismo ? caida : suave;
    q.t0 = ahora + (mismo ? (d.cae ? q.a * 420 : u * 260) : u * 300 + q.a * 160);
    q.dur = salto ? 0 : mismo ? (d.cae ? 760 : 900) : 1050 + q.b * 250;
    q.arco = mismo ? 0 : (q.b - .5) * .35;
    if (salto) { q.x = d.x; q.y = d.y; q.r = d.r; q.c = [...d.c]; q.t0 = 0; }
  });
  const viejos = new Set(rotulos.filter(r => r.o > .5).map(r => r.s));
  rotulos = rot.map(r => ({ ...r, o: salto || (mismo && viejos.has(r.s)) ? 1 : 0, t0: ahora + (mismo ? 520 : 900) }));
  escena = nueva; paso = k; pedir();
}

function dibujar(ahora) {
  cuadro = 0;
  let vivo = false;
  ctx.clearRect(0, 0, W, H);
  for (const q of p) {
    if (q.t) {
      const u = q.dur ? Math.min(1, Math.max(0, (ahora - q.t0) / q.dur)) : 1, e = q.f(u), o = q.o, d = q.t;
      if (u < 1) vivo = true;
      const ex = d.x - o.x, ey = d.y - o.y, h = Math.sin(Math.PI * e) * q.arco;
      q.x = o.x + ex * e - ey * h; q.y = o.y + ey * e + ex * h; q.r = o.r + (d.r - o.r) * e;
      for (let i = 0; i < 3; i++) q.c[i] = o.c[i] + (d.c[i] - o.c[i]) * e;
    }
    // El cursor aparta los puntos, que vuelven con un resorte
    let fx = -q.dx * .09, fy = -q.dy * .09;
    if (raton) {
      const x = q.x + q.dx - raton.x, y = q.y + q.dy - raton.y, l = Math.hypot(x, y) || 1;
      if (l < 80) { const f = (1 - l / 80) * 3.2; fx += x / l * f; fy += y / l * f; }
    }
    q.vx = (q.vx + fx) * .8; q.vy = (q.vy + fy) * .8; q.dx += q.vx; q.dy += q.vy;
    if (Math.abs(q.vx) + Math.abs(q.vy) > .02) vivo = true;
    ctx.fillStyle = `rgb(${q.c[0] | 0},${q.c[1] | 0},${q.c[2] | 0})`;
    ctx.beginPath(); ctx.arc(q.x + q.dx, q.y + q.dy, Math.max(.1, q.r), 0, 7); ctx.fill();
  }
  const base = Math.max(13, Math.min(17, 17 * escala()));
  for (const r of rotulos) {
    if (ahora > r.t0 || r.o === 1) r.o = Math.min(1, r.o + .07);
    if (r.o < 1) vivo = true;
    ctx.globalAlpha = r.o; ctx.fillStyle = `rgb(${r.c})`; ctx.textAlign = r.al;
    ctx.font = r.serif ? `400 ${Math.max(18, r.z)}px "Instrument Serif", Georgia, serif` : `500 ${base}px "Instrument Sans", system-ui, sans-serif`;
    ctx.fillText(r.s, r.x, r.y, r.w || 400);
  }
  ctx.globalAlpha = 1;
  if (vivo) pedir();
}
function pedir() { if (!cuadro && visible) cuadro = requestAnimationFrame(dibujar); }

/* ---------- Recorrido: una vuelta y se queda en "Pd:" ---------- */
const DURA = [2600, 7000, 7000, 7000];
const luego = (f, ms) => relojes.push(setTimeout(f, ms));
function frenarRelojes() { relojes.forEach(clearTimeout); relojes = []; espera = null; }

function mostrar(n, salto) {
  frenarRelojes();
  textos.forEach((e, i) => { e.classList.toggle('activa', i === n); e.inert = i !== n; });
  botones.forEach((b, i) => { b.setAttribute('aria-pressed', i === n); b.classList.toggle('corre', recorrido && i === n && n > 0); });
  if (quieto.matches || salto) return ir(n, 1, true);
  if (n) { ir(n, 0); luego(() => ir(n, 1), 2300); } else ir(0, 1);
}
function seguir(n) {
  mostrar(n);
  // En el celular la figura queda más abajo: el recorrido la espera hasta que se vea
  luego(() => { const f = () => n < 3 ? seguir(n + 1) : terminar(); if (aVista) f(); else espera = f; }, DURA[n]);
}
function terminar() { poner(false); mostrar(0); }
function poner(v) {
  recorrido = v; control.textContent = v ? 'Pausar' : 'Ver recorrido';
  if (!v) botones.forEach(b => b.classList.remove('corre'));
}
botones.forEach((b, i) => b.addEventListener('click', () => { poner(false); mostrar(i); }));
control.addEventListener('click', () => {
  if (recorrido) { poner(false); mostrarFinal(); } else { poner(true); seguir(escena || 1); }
});
// Al pausar, la escena llega a su final y se queda ahí
function mostrarFinal() { frenarRelojes(); if (!paso) ir(escena, 1); }

function medir() {
  const h = hero.getBoundingClientRect(), r = marco.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
  if (h.width === W && h.height === H) return false;
  W = h.width; H = h.height; lienzo.width = W * dpr; lienzo.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  m = { x: r.left - h.left, y: r.top - h.top, w: r.width, h: r.height };
  return true;
}

if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
  hero.addEventListener('pointermove', e => { if (quieto.matches) return; const h = hero.getBoundingClientRect(); raton = { x: e.clientX - h.left, y: e.clientY - h.top }; pedir(); });
  hero.addEventListener('pointerleave', () => { raton = null; pedir(); });
}

const letra = f => document.fonts.load(f, 'Pd').catch(() => {});
Promise.race([Promise.all([letra('400 40px "Instrument Serif"'), letra('500 16px "Instrument Sans"')]), new Promise(r => setTimeout(r, 1500))]).then(() => {
  medir();
  // Arrancan desparramados por toda la portada, como una multitud
  p.forEach(q => { q.x = azar() * W; q.y = azar() * H; q.r = 1.6 + q.a * 1.6; q.c = [...(q.b > .97 ? ROSA : APAGADO)]; });
  if (quieto.matches) { poner(false); mostrar(0, true); }
  else { poner(true); pedir(); luego(() => seguir(0), 350); }
  const tam = new ResizeObserver(() => { if (medir()) ir(escena, paso, true); });
  tam.observe(hero);
  // Fuera de la pantalla no trabaja: deja el recorrido y espera en "Pd:"
  const ver = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (!visible && recorrido) { poner(false); mostrar(0, true); }
    if (visible) pedir();
  });
  ver.observe(hero);
  const verLectura = new IntersectionObserver(([e]) => {
    aVista = e.isIntersecting;
    if (aVista && espera) { const f = espera; espera = null; f(); }
  }, { threshold: .6 });
  verLectura.observe(document.querySelector('.lectura'));
});
document.addEventListener('visibilitychange', () => { if (document.hidden && recorrido) { poner(false); mostrar(0, true); } });
}
