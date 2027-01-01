/* Página de inicio: qué cuenta cada figura de puntos.
   El N° 01 se actualiza solo con su informe. Los demás se cambian en DATOS y en el texto de index.html. */
{
const DATOS = {
  // N° 03: votos en el balotaje, en %
  votos: { antes: { anio: '2023', a: 55.7, na: 'Milei', nb: 'Massa' },
           ahora: { anio: '2027', nota: 'pronóstico', a: 50.1, na: 'Milei', nb: 'Kicillof' } },
  // N° 02: sueldo público mediano, con el privado registrado = 100, en 2017 y en 2026
  publico: [110, 83],
  // Técnica, dos modelos: de cada 100 partes del precio que explica el hedónico, las de cada grupo de variables (informes/fuentes/04/oferta/datos_tablero.json),
  // y hogares de cada 20 que ganan $ 3,5 millones o más según SAE, por zona (informes/fuentes/04/datos/hogares.json)
  precio: [['Tamaño', 47], ['Zona', 30], ['Lote o campo', 19], ['Lo demás', 4]],
  ingreso: [['Casco', 4], ['Anillo', 3], ['Este', 6], ['Sur', 5], ['Oeste', 2]],
  // Técnica, parsimonia: aciertos de cada forma de predecir, en %
  modelo: [['Repetir el ganador', 93.2], ['Random forest', 89.5], ['Regresión logística', 82.3]],
  // N° 01: salario mediano y promedio reales (mediano de ago-2017 = 100, sin junio ni diciembre) y cambio del empleo desde nov-2023, en miles. Lo escribe informes/fuentes/01/armar.py en index.html
  salario: JSON.parse(document.getElementById('datos-01').textContent)
};
const N = 300, G1 = 298; // en la portada, la última es la persona que hace de dos puntos en "Pd:"
const uno = s => document.querySelector(s), todos = s => [...document.querySelectorAll(s)];
const LETRAS = 135; // unidades que dibujan "Pd"; las demás esperan escondidas
let letras = null;
const { escala, punto, RADIO, FILA, votos, dosModelos, bosque, balanza } = figuras(DATOS);
const balotaje = votos; // N° 03: el mismo gráfico de votos de la portada
// N° 01: el gráfico que abre el informe. La línea va en un SVG, detrás de la gente
const lineaEn = caja => { const { mediana: v, promedio: p, cae, mes } = DATOS.salario; return lineaSalario(caja.firstElementChild, { v, p, cambio: `−${cae}%`, desde: 'ago-17', anios: ['2017', mes.slice(-4)] }); };

/* ---------- Figuras de la portada ---------- */

function muestrearLetras() {
  // Puntos repartidos parejo adentro de "Pd", con la letra del logo
  const c = document.createElement('canvas'), k = c.getContext('2d', { willReadFrequently: true });
  c.width = 520; c.height = 400;
  k.font = '400 400px "Instrument Serif", Georgia, serif'; k.letterSpacing = '-8px';
  const ancho = k.measureText('Pd').width, x0 = (520 - ancho - 134) / 2;
  k.fillText('Pd', x0, 338);
  const img = k.getImageData(0, 0, 520, 400).data, cand = [];
  for (let y = 0; y < 400; y += 3) for (let x = 0; x < 520; x += 3) if (img[(y * 520 + x) * 4 + 3] > 200) cand.push([x, y]);
  const d = new Float32Array(cand.length).fill(1e9), out = [];
  let i = 0;
  for (let n = 0; n < LETRAS; n++) {
    const q = cand[i]; out.push(q);
    let mejor = -1, sig = 0;
    for (let j = 0; j < cand.length; j++) {
      const e = (cand[j][0] - q[0]) ** 2 + ((cand[j][1] - q[1]) * .52) ** 2;
      if (e < d[j]) d[j] = e;
      if (d[j] > mejor) { mejor = d[j]; sig = j; }
    }
    i = sig;
  }
  letras = { out, xp: x0 + ancho + 62 };
}

function pd(m) {
  if (!letras) muestrearLetras();
  const s = escala(m), ox = m.x + (m.w - 520 * s) / 2, oy = m.y + (m.h - 400 * s) / 2;
  const t = letras.out.map(([x, y]) => ({ x: ox + x * s, y: oy + y * s, r: Math.max(2, 4.9 * s), c: ROSA }));
  // Los dos puntos son una persona más grande, parada sobre el renglón, que levanta la mano
  const uno = { x: ox + letras.xp * s, y: oy + 264 * s, r: 40 * s, c: ROSA };
  t.push({ ...uno, r: 0 }, { ...uno, saluda: true });
  return { t, rot: [] };
}

/* ---------- Portada: una vuelta y se queda en "Pd:" ---------- */
function portada() {
  // Los tres informes que se actualizan, con las mismas figuras de sus notas
  const caja = uno('.hero .marco-linea'), linea = lineaEn(caja), FIG = [pd, votos, balanza, linea.gente], textos = todos('.lectura > *'), marco = uno('#marco');
  const f = new Puntos({ lienzo: uno('#puntos'), zona: uno('.hero'), marco, n: N, fijos: 2 });
  let escena = 0, reloj = 0, vista = false, espera = null;
  const luego = (g, ms) => { clearTimeout(reloj); reloj = setTimeout(g, ms); };
  function mostrar(n, fin) {
    escena = n; espera = null;
    textos.forEach((e, i) => { e.classList.toggle('activa', i === n); e.inert = i !== n; });
    const g = FIG[n], ir = k => { f.ir(g, k); if (g === linea.gente) linea.baja(k); };
    caja.classList.toggle('activa', g === linea.gente);
    if (!n || quieto.matches) { ir(1); if (fin) luego(fin, n ? 2600 : 4400); return; }
    ir(0);
    luego(() => { ir(1); if (fin) luego(fin, 4700); }, 2300);
  }
  function seguir(n) {
    // En el celular la figura queda más abajo: el recorrido la espera hasta que se vea
    mostrar(n, () => { const g = () => n < 3 ? seguir(n + 1) : mostrar(0); if (vista) g(); else espera = g; });
  }
  const ver = new IntersectionObserver(([e]) => { vista = e.isIntersecting; if (vista && espera) { const g = espera; espera = null; g(); } }, { threshold: .6 });
  ver.observe(uno('.lectura'));
  // Un clic en la figura corta el recorrido y pasa al dato siguiente
  for (const e of [marco, uno('.pista')]) e.addEventListener('click', () => { clearTimeout(reloj); mostrar((escena + 1) % 4); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { clearTimeout(reloj); if (escena) mostrar(0); } });
  if (quieto.matches) mostrar(0); else luego(() => seguir(0), 350);
}

/* ---------- Informes: la misma multitud cambia con el informe que estás leyendo ---------- */
function informes() {
  const { cae, cae_prom } = DATOS.salario, caja = uno('.figura-fija .marco-linea'), linea = lineaEn(caja);
  const FIG = { balotaje, modelos: dosModelos, bosque, balanza, salario: linea.gente }, notas = todos('.informe-nota'), f = new Puntos({ lienzo: uno('#puntos-informes'), zona: uno('.figura-fija'), marco: uno('#marco-informes'), n: N });
  // El remate es un dato que el gráfico no dice. Aparece cuando la figura terminó de armarse
  const remates = todos('.remates p'), rematar = n => remates.forEach(p => p.classList.toggle('activa', p.dataset.de === n));
  // El del N° 01 sale de los datos del mes. Si el promedio se recupera o cae más que el mediano, no se muestra
  if (cae > cae_prom && cae_prom > 0) uno('#remate-01').textContent = `${cae_prom}%`; else uno('#remate-01').parentNode.remove();
  let activa = null, reloj = 0, vista = false;
  const entrar = nota => {
    if (nota === activa) return;
    activa = nota; clearTimeout(reloj);
    notas.forEach(n => n.classList.toggle('activa', n === nota));
    const g = FIG[nota.dataset.figura], ir = k => { f.ir(g, k); if (g === linea.gente) linea.baja(k); };
    caja.classList.toggle('activa', g === linea.gente);
    if (quieto.matches) { rematar(nota.dataset.figura); return ir(1); }
    rematar(null); ir(0);
    reloj = setTimeout(() => { ir(1); reloj = setTimeout(() => { rematar(nota.dataset.figura);
      // Dos modelos: después del hedónico viene SAE, con su propio remate
      if (g === dosModelos) reloj = setTimeout(() => { rematar(null); ir(2); reloj = setTimeout(() => rematar('modelos-sae'), 1300); }, 4600); }, g === bosque ? 2600 : 1300); }, 1900);
  };
  // Los informes se pasan de costado: con las flechas, el dedo, el trackpad o un clic en la figura
  const riel = uno('.notas'), flechas = todos('.pasar button'), cual = () => Math.round(riel.scrollLeft / riel.clientWidth);
  let destino = 0, quietud = 0; // a dónde va: dos toques seguidos pasan dos informes
  const pasar = d => { const n = destino = Math.max(0, Math.min(notas.length - 1, destino + d)); riel.scrollTo({ left: n * riel.clientWidth, behavior: quieto.matches ? 'auto' : 'smooth' }); };
  const mirar = () => {
    const n = cual();
    clearTimeout(quietud); quietud = setTimeout(() => { destino = cual(); }, 200);
    flechas[0].disabled = n === 0; flechas[1].disabled = n === notas.length - 1;
    if (vista) entrar(notas[n]);
  };
  riel.addEventListener('scroll', mirar, { passive: true });
  flechas.forEach(b => b.addEventListener('click', () => pasar(+b.dataset.paso)));
  const fija = uno('.figura-fija'); let desde = null;
  fija.addEventListener('pointerdown', e => { desde = e.clientX; });
  fija.addEventListener('pointerup', e => {
    if (desde === null) return;
    const d = e.clientX - desde; desde = null;
    pasar(Math.abs(d) > 30 ? -Math.sign(d) : destino === notas.length - 1 ? -notas.length : 1);
  });
  const ver = new IntersectionObserver(([e]) => { if (e.isIntersecting) { ver.disconnect(); vista = true; mirar(); } }, { threshold: .5 });
  ver.observe(fija); mirar();
}

/* ---------- Contacto: entre todos arman a la que levanta la mano ---------- */
function contacto() {
  const f = new Puntos({ lienzo: uno('#puntos-contacto'), zona: uno('.contacto'), marco: uno('#marco-contacto'), n: 460, reposo: APAGADO });
  const gente = m => {
    const R = Math.min(m.w / 3.6, m.h / 4.1), g = R / 8, v = g * FILA, t = [], cx = m.x + m.w / 2 - R * .4, hombros = m.y + m.h - 2.3 * R;
    // Hombro y mano del brazo levantado
    const hx = .72 * R, hy = .62 * R, bx = hx + .78 * R, by = hy - 1.75 * R, lb = Math.hypot(bx - hx, by - hy);
    const cuerpo = (x, y) => Math.hypot(x, y + 1 * R) < .72 * R || (Math.abs(x) < R && y > 0 && y < 2.2 * R && (y > R || Math.hypot(x, y - R) < R));
    const brazo = (x, y) => {
      const u = Math.max(0, Math.min(1, ((x - hx) * (bx - hx) + (y - hy) * (by - hy)) / lb ** 2));
      return Math.hypot(x - hx - u * (bx - hx), y - hy - u * (by - hy)) < .25 * R;
    };
    for (let y = -2 * R; y < 2.3 * R; y += v) for (let x = -8 * g; x < 2 * R; x += g) {
      if (cuerpo(x, y)) t.push(punto(cx + x, hombros + y, g * RADIO, ROSA));
      // La gente del brazo saluda, y el brazo entero también
      else if (brazo(x, y)) t.push(punto(cx + x, hombros + y, g * RADIO, ROSA, { saluda: true, gira: { x: cx + hx, y: hombros + hy } }));
    }
    return { t };
  };
  const ver = new IntersectionObserver(([e]) => { if (e.isIntersecting) { ver.disconnect(); f.ir(gente, 1); } }, { threshold: .5 });
  ver.observe(uno('#marco-contacto'));
}

/* ---------- Servicios: una personita investiga el mapa con una lupa ---------- */
// La Argentina en personitas: cada # es una. Sale de los contornos de informes/fuentes/03/datos/geo_departamentos.json
const MAPA = `
.....###.##
.....########
...############
...##############
...##############....##
...###################
..#################
..################
.################
.###############
..##############
..##############
..###############
.################
.################
.##########
.##########
.#######
.#######
.#######
.#######
.#####
.#####
.######
.#####
#####
.###.........##
............##

.....##`.slice(1).split('\n');
// Por dónde pasa la lupa, en columnas y filas del mapa: norte, Cuyo, Patagonia y provincia de Buenos Aires
const PARADAS = [[8, 3], [4.5, 10.5], [4.5, 19.5], [13, 12.5]];
function servicios() {
  const lienzo = uno('#puntos-servicios'), ctx = lienzo.getContext('2d'), TINTA = '#F5F3F0', TENUE = '#6E8699', CORAL = '#F66C89', FONDO = '#013440';
  const gente = MAPA.flatMap((s, f) => [...s].flatMap((c, k) => c === '#' ? [{ k, f, a: (k * 7 + f * 13) % 17 / 17, b: (k * 11 + f * 5) % 19 / 19 }] : []));
  let W = 0, H = 0, g = 0, ox = 0, oy = 0, R = 0, cuadro = 0, visible = false, empezo = 0, parada = 0, llega = 0, cursor = null, antes = 0, pasos = 0;
  const L = { x: 0, y: 0, vx: 0, vy: 0 }; // centro de la lupa
  const X = k => ox + (k + .5) * g, Y = f => oy + (f + .5) * g * FILA;
  const sitio = n => ({ x: X(PARADAS[n][0]), y: Y(PARADAS[n][1]) });
  // La misma personita del motor, sin ola ni resorte
  const persona = (x, y, r, extra) => Puntos.prototype.persona.call({ ctx, m: { x: 0, w: 1 }, raton: null, ola: 0 }, { x, y, r, g: 0, h: 1, a: .5, b: 0, mano: 0, dx: 0, dy: 0, ...extra }, 0);
  const pedir = () => { if (!cuadro && visible) cuadro = requestAnimationFrame(dibujar); };
  function medir() {
    const c = lienzo.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
    if (c.width === W && c.height === H) return;
    W = c.width; H = c.height; lienzo.width = W * dpr; lienzo.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    g = Math.min(W / 24, H / (MAPA.length * FILA)); ox = (W - 23 * g) / 2; oy = (H - MAPA.length * FILA * g) / 2; R = g * 4.6;
    Object.assign(L, sitio(parada), { vx: 0, vy: 0 }); pedir();
  }
  function dibujar(ahora) {
    cuadro = 0;
    const dt = Math.min(2, (ahora - antes) / 16.7), meta = cursor || sitio(parada); antes = ahora;
    // La lupa va hacia su próxima parada, o hacia el cursor, con un resorte sin rebote
    const k = cursor ? .02 : .0035, freno = cursor ? .76 : .89;
    L.vx = (L.vx + (meta.x - L.x) * k * dt) * freno ** dt; L.vy = (L.vy + (meta.y - L.y) * k * dt) * freno ** dt;
    L.x += L.vx * dt; L.y += L.vy * dt;
    const rapidez = Math.hypot(L.vx, L.vy), lejos = Math.hypot(meta.x - L.x, meta.y - L.y); pasos += rapidez * dt;
    if (!cursor && lejos < 3 && rapidez < .15) { if (!llega) llega = ahora; } else llega = 0;
    if (llega && ahora - llega > 1100 && parada < PARADAS.length - 1) { parada++; llega = 0; }

    ctx.clearRect(0, 0, W, H);
    const entra = q => quieto.matches ? 1 : 1 - (1 - Math.min(1, Math.max(0, (ahora - empezo - q.f * 28 - q.a * 200) / 420))) ** 3;
    ctx.fillStyle = TENUE;
    for (const q of gente) { const e = entra(q); if (e) persona(X(q.k), Y(q.f), g * RADIO * e, q); }

    // Adentro de la lupa la gente se ve de cerca, y saluda
    ctx.save(); ctx.beginPath(); ctx.arc(L.x, L.y, R, 0, 7); ctx.fillStyle = FONDO; ctx.fill(); ctx.clip(); ctx.fillStyle = CORAL;
    for (const q of gente) {
      const x = (X(q.k) - L.x) * 2.3, y = (Y(q.f) - L.y) * 2.3;
      if (Math.hypot(x, y) < R + g * 3) persona(L.x + x, L.y + y, g * RADIO * 2.3, { ...q, mano: quieto.matches ? q.b > .6 : Math.max(0, Math.sin(ahora / 420 + q.b * 6.3)) * 1.1 });
    }
    ctx.restore();

    // Aro, mango y la que investiga
    const s = Math.SQRT1_2, mx = L.x + s * R * 1.72, my = L.y + s * R * 1.72, r = g * 1.45, camina = Math.min(1, rapidez);
    const bx = mx + r * 1.95, by = my + r * 1.5 - Math.abs(Math.sin(pasos / 13)) * r * .22 * camina;
    ctx.strokeStyle = TINTA; ctx.lineCap = 'round';
    ctx.lineWidth = g * .42; ctx.beginPath(); ctx.arc(L.x, L.y, R, 0, 7); ctx.stroke();
    // Primero un borde del color del fondo, que la despega del mapa
    for (const [c, mas] of [[FONDO, g * .3], [TINTA, 0]]) {
      ctx.fillStyle = ctx.strokeStyle = c;
      persona(bx, by, r + mas, {});
      ctx.lineWidth = r * .5 + mas * 2; ctx.beginPath(); ctx.moveTo(bx - r * .7, by + r * .5); ctx.lineTo(mx, my); ctx.stroke();
      ctx.lineWidth = g * .8 + mas * 2; ctx.beginPath(); ctx.moveTo(L.x + s * (R + g * .4 + mas), L.y + s * (R + g * .4 + mas)); ctx.lineTo(mx, my); ctx.stroke();
    }
    // Se queda quieta cuando termina la recorrida
    const fin = !cursor && parada === PARADAS.length - 1 && llega && ahora - llega > 2600;
    if (!fin && !quieto.matches) pedir();
  }
  if (quieto.matches) parada = PARADAS.length - 1;
  medir(); new ResizeObserver(medir).observe(lienzo);
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    lienzo.addEventListener('pointermove', e => { if (quieto.matches) return; const c = lienzo.getBoundingClientRect(); cursor = { x: e.clientX - c.left, y: e.clientY - c.top }; pedir(); });
    lienzo.addEventListener('pointerleave', () => { cursor = null; pedir(); });
  }
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) { empezo = empezo || performance.now(); pedir(); } }, { threshold: .25 }).observe(lienzo);
}

const letra = f => document.fonts.load(f, 'Pd').catch(() => {});
Promise.race([Promise.all([letra('400 40px "Instrument Serif"'), letra('500 16px "Instrument Sans"')]), new Promise(r => setTimeout(r, 1500))])
  .then(() => { portada(); informes(); servicios(); contacto(); });
}
