/* Figuras de personitas que comparten la página de inicio y los informes.
   figuras(DATOS) devuelve las funciones (caja, paso) que dibuja el motor (puntos.js). Cada una lee de DATOS solo lo suyo.
   Siempre sobre abismo: el rosa marca el dato que importa y el resto va en papel o apagado. */
function figuras(DATOS) {
const escala = m => Math.min(m.w / 520, m.h / 400);
const punto = (x, y, r, c, mas) => ({ x, y, r, c, ...mas });
// Todas las personitas van en la misma celda, más alta que ancha
const RADIO = .34, FILA = 1.62;

function votos(m, k) {
  const d = k ? DATOS.votos.ahora : DATOS.votos.antes, filas = 4, total = 100, s = Math.min(m.w / 500, m.h / 330);
  const R = 236 * s, r0 = 104 * s, cx = m.x + m.w / 2, cy = m.y + m.h / 2 + 96 * s, radios = [], sitios = [];
  for (let f = 0; f < filas; f++) radios.push(r0 + (R - r0) * f / (filas - 1));
  const suma = radios.reduce((a, b) => a + b, 0);
  let quedan = total;
  radios.forEach((r, f) => {
    const n = f === filas - 1 ? quedan : Math.round(total * r / suma); quedan -= n;
    for (let i = 0; i < n; i++) sitios.push([Math.PI * (1 - i / (n - 1)), r]);
  });
  sitios.sort((a, b) => b[0] - a[0] || a[1] - b[1]);
  const corte = Math.round(total * d.a / 100);
  const t = sitios.map(([a, r], i) => ({ x: cx + Math.cos(a) * r, y: cy - Math.sin(a) * r, r: 5.8 * s, c: i < corte ? VIOLETA : ROSA }));
  const f = v => v.toFixed(1).replace('.', ','), y = cy + 34 * s;
  return { t, rot: [
    ...(d.nota ? [{ s: d.nota, x: cx, y: cy - 2 * s, c: PAPEL, al: 'center' }] : []),
    { s: d.anio, x: cx, y: cy - 8 * s - (d.nota ? 16 : 0), c: PAPEL, z: 30 * s, al: 'center', w: 180 * s },
    { s: `${d.na} ${f(d.a)}%`, x: cx - R, y, c: VIOLETA, al: 'left' },
    { s: `${d.nb} ${f(100 - d.a)}%`, x: cx + R, y, c: ROSA, al: 'right' } ] };
}

function sueldos(m, k) {
  const s = escala(m), gx = 14.4 * s, gy = 23 * s, bloque = gx * 9, sep = 52 * s, tot = bloque * 3 + sep * 2;
  const x0 = m.x + (m.w - tot) / 2, y0 = m.y + (m.h - 400 * s) / 2 + 12 * s, piso = y0 + 296 * s, t = [], rot = [];
  DATOS.sueldos.forEach(([nombre, cae], b) => {
    const bx = x0 + b * (bloque + sep), cx = bx + bloque / 2;
    for (let i = 0; i < 100; i++) {
      const cayo = i >= 100 - cae, j = i - (100 - cae), q = { x: bx + (i % 10) * gx, y: y0 + Math.floor(i / 10) * gy, r: 4.8 * s, c: cayo ? (b ? NIEBLA : ROSA) : PAPEL };
      // Lo perdido cae y se apila en el piso
      if (cayo && k) { q.x = bx + (j % 10) * gx; q.y = piso - Math.floor(j / 10) * gy; q.cae = 1; }
      t.push(q);
    }
    rot.push({ s: nombre, x: cx, y: piso + 38 * s, c: PAPEL, al: 'center', w: bloque + sep * .8 });
    if (k) rot.push({ s: `−${cae}%`, x: cx, y: piso + 76 * s, c: b ? NIEBLA : ROSA, z: 36 * s, al: 'center' });
  });
  return { t, rot };
}

// Dos modelos: una casa de cien personitas. Primero el hedónico la desarma en lo que forma su precio; después SAE muestra cuánto ganan los hogares de cada zona
function dosModelos(m, k) {
  const cx = m.x + m.w / 2;
  if (!k) {
    const sitios = [];
    [3, 6, 9, 12, 14].forEach((n, f) => { for (let i = 0; i < n; i++) sitios.push([i - (n - 1) / 2, f]); });
    for (let f = 5; f < 11; f++) for (let i = 0; i < 10; i++) if (f < 9 || i < 4 || i > 5) sitios.push([i - 4.5, f]);
    const g = Math.min(m.w / 14, m.h / (11 * FILA), 36), oy = m.y + (m.h - 10 * FILA * g) / 2;
    return { t: sitios.map(([x, f]) => punto(cx + x * g, oy + f * FILA * g, g * RADIO, PAPEL)) };
  }
  // Columnas que se apilan desde el piso. En cada una, las primeras `rosa` son el dato
  const col = k === 1 ? 5 : 4, grupos = k === 1 ? DATOS.precio.map(([s, n], i) => ({ s, n, rosa: i ? 0 : n, v: n })) : DATOS.ingreso.map(([s, n]) => ({ s, n: 20, rosa: n, v: n }));
  const hueco = 1.5, ancho = grupos.length * col + (grupos.length - 1) * hueco, altas = Math.max(...grupos.map(q => Math.ceil(q.n / col)));
  const g = Math.min(m.w / ancho, (m.h - 130) / (altas * FILA), 27), v = g * FILA, piso = m.y + (m.h + altas * v - 20) / 2, t = [], z = Math.min(40, g * 2.1);
  const rot = [{ s: k === 1 ? 'Qué explica el precio de un terreno, de cada 100' : 'Hogares que ganan $ 3,5 millones o más, de cada 20', x: cx, y: piso - altas * v - z - 12, c: PAPEL, al: 'center', w: m.w }];
  grupos.forEach((q, b) => {
    const x0 = cx - ancho * g / 2 + b * (col + hueco) * g, medio = x0 + col * g / 2;
    for (let i = 0; i < q.n; i++) t.push(punto(x0 + (i % col + .5) * g, piso - (Math.floor(i / col) + .5) * v, g * RADIO, i < q.rosa ? ROSA : k === 1 ? PAPEL : APAGADO));
    rot.push({ s: `${q.v}`, x: medio, y: piso - Math.ceil(q.n / col) * v - 8, c: q.rosa ? ROSA : PAPEL, z, al: 'center' }, { s: q.s, x: medio, y: piso + 24, c: PAPEL, al: 'center', w: (col + hueco * .8) * g });
  });
  return { t, rot };
}

// Parsimonia: un random forest es un bosque de árboles de decisión. Crecen de a uno, y abajo los espera una sola personita, la regla más simple
// Cada árbol se abre distinto: [nodo, de qué nodo sale, corrimiento, altura]. Las puntas son las que votan
const ARBOLES = [
  [[0, -1, 0, .36], [1, 0, -.24, .62], [2, 0, .24, .6], [3, 1, -.38, .9], [4, 1, -.13, .96], [5, 2, .13, .9], [6, 2, .38, .86]],
  [[0, -1, 0, .34], [1, 0, -.27, .58], [2, 0, .2, .64], [3, 2, .02, .96], [4, 2, .36, .9]],
  [[0, -1, 0, .4], [1, 0, -.2, .66], [2, 0, .28, .62], [3, 1, -.37, .92], [4, 1, -.06, .98]],
  [[0, -1, 0, .32], [1, 0, -.22, .56], [2, 0, .22, .6], [3, 1, -.38, .82], [4, 1, -.12, .9], [5, 2, .12, .94], [6, 2, .38, .88]]
];
function bosque(m, k) {
  const col = 4, fil = 2, abajo = Math.min(118, m.h * .28), g = Math.min(m.w / col, (m.h - abajo) / fil / 1.02, 165), r = Math.min(g * .058, 8), alto = Math.min((m.h - abajo) / fil, g * 1.12);
  const x0 = m.x + (m.w - col * g) / 2, y0 = m.y + (m.h - abajo - fil * alto) / 2, t = [], trazos = [], NODO = [143, 179, 209];
  for (let a = 0; a < col * fil; a++) {
    const nodos = ARBOLES[(a * 3 + Math.floor(a / col)) % 4], lado = a % 3 === 1 ? -1 : 1, x = x0 + (a % col + .5) * g, piso = y0 + (Math.floor(a / col) + 1) * alto - 6;
    const pos = i => i < 0 ? [x, piso] : [x + nodos[i][2] * g * lado, piso - nodos[i][3] * (alto - r * 5)], nivel = i => i < 0 ? 0 : 1 + nivel(nodos[i][1]);
    const turno = a * 170;
    nodos.forEach(([i, de]) => {
      const A = pos(de), B = pos(i), n = nivel(i) - 1, hoja = !nodos.some(q => q[1] === i), espera = turno + n * 420;
      trazos.push({ pts: [A, k ? B : A], c: APAGADO, w: Math.max(1.5, r * (n ? .55 : .95)), espera });
      // En el primer paso cada árbol es una sola personita parada en el piso
      const semilla = !i && !k;
      t.push(punto(...(k ? B : semilla ? [x, piso - r * 2] : A), k || semilla ? r * (hoja ? 1.12 : 1) : 0, hoja ? PAPEL : NODO, { espera }));
    });
  }
  const [regla, rf] = DATOS.modelo, R = Math.min(17, abajo * .15), y = m.y + m.h - R * 2.4, xs = m.x + Math.max(R * 1.6, (m.w - 420) / 2), f = v => `${v.toFixed(1).replace('.', ',')}%`, z = Math.min(38, m.w / 10), xr = Math.min(m.x + m.w, xs + 420);
  t.push(punto(xs, y, R, ROSA, { saluda: !!k, espera: 1500 }));
  return { t, trazos, ola: false, rot: k ? [
    { s: f(regla[1]), x: xs + R * 2.4, y: y + 2, c: ROSA, z }, { s: 'acierta la regla', x: xs + R * 2.4, y: y + 24, c: PAPEL },
    { s: f(rf[1]), x: xr, y: y + 2, c: PAPEL, z, al: 'right' }, { s: 'acierta el bosque', x: xr, y: y + 24, c: PAPEL, al: 'right', w: m.w * .46 }] : [] };
}

// N° 02: el sueldo público contra el privado registrado, que vale 100 en los dos momentos
function pilas(m, k) {
  const g = Math.min(26, m.w / 24, (m.h - 40) / (12 * FILA)), v = g * FILA, piso = m.y + (m.h + 11 * v) / 2 - v * .6 - 8, x1 = m.x + m.w / 2 - 11.5 * g, x2 = x1 + 14 * g;
  const pila = (x, n, c) => Array.from({ length: n }, (_, i) => punto(x + (i % 10) * g, piso - Math.floor(i / 10) * v, g * RADIO, c));
  const pub = DATOS.publico[k ? 1 : 0], d = pub - 100, t = pila(x1, DATOS.publico[0], ROSA).map((q, i) => i < pub ? q : { ...q, r: 0, y: piso });
  return { t: [...t, ...pila(x2, 100, PAPEL)], rot: [
    { s: `Estado, ${k ? 2026 : 2017}`, x: x1 - g * .4, y: piso + v * .6 + 18, c: ROSA }, { s: 'Privado registrado', x: x2 - g * .4, y: piso + v * .6 + 18, c: PAPEL },
    { s: `${d > 0 ? '+' : '−'}${Math.abs(d)}%`, x: x1 - g * .4, y: piso - (Math.ceil(pub / 10) - .5) * v - g * .5, c: ROSA, z: 44 } ] };
}

// N° 02, página de inicio: los mismos sueldos en una balanza. Cada personita es un 5% del sueldo privado, que siempre pesa 20
function balanza(m, k) {
  const g = Math.min(26, m.w / 21.6, (m.h - 84) / 16.6), v = g * FILA, r = g * RADIO, cx = m.x + m.w / 2, eje = m.y + (m.h - 84 - 16.6 * g) / 2 + 1.6 * g, piso = eje + 15 * g;
  const [antes, hoy] = DATOS.publico, pub = k ? hoy : antes, d = pub - 100, L = 6.2 * g, cuelga = 11 * g, medio = 4.5 * g;
  // Se inclina en proporción a la diferencia entre los dos sueldos
  const an = d * 1.1 * Math.PI / 180, izq = [cx - L * Math.cos(an), eje + L * Math.sin(an)], der = [cx + L * Math.cos(an), eje - L * Math.sin(an)];
  const sitio = i => i < 8 ? [i - 3.5, 0] : i < 15 ? [i - 11, 1] : i < 20 ? [i - 17, 2] : [i - 20.5, 3];
  const plato = ([x, y], n, c) => Array.from({ length: n }, (_, i) => { const [a, f] = sitio(i), corre = f === 2 && n < 20 ? (20 - n) / 2 : 0; return punto(x + (a + corre) * g, y + cuelga - 1.845 * r - 2 - f * v, r, c); });
  const quedan = Math.round(pub / 5), total = Math.round(antes / 5), caen = total - Math.round(hoy / 5);
  // Lo que perdió el sueldo del Estado se cae del plato
  const t = [...plato(izq, quedan, ROSA), ...Array(total - quedan).fill(0)].map((q, i) => i < quedan ? q : punto(cx - L + (i - quedan - (caen - 1) / 2) * 1.25 * g, piso - 1.845 * r - 1, r, APAGADO, { cae: 1 }));
  const cuerda = ([x, y]) => ({ pts: [[x - medio, y + cuelga], [x, y], [x + medio, y + cuelga]], c: APAGADO, w: 1.5 }), base = ([x, y], c) => ({ pts: [[x - medio, y + cuelga], [x + medio, y + cuelga]], c, w: Math.max(3, g * .22) });
  const z = Math.min(44, m.w / 7);
  return { balancea: true, t: [...t, ...plato(der, 20, PAPEL)],
    trazos: [{ pts: [[m.x, piso], [m.x + m.w, piso]], c: APAGADO, w: 1.5 }, cuerda(izq), cuerda(der), base(izq, ROSA), base(der, PAPEL),
      { pts: [[cx, eje - .9 * g], [cx, piso]], c: NIEBLA, w: Math.max(3, g * .26) }, { pts: [[cx - 1.8 * g, piso], [cx + 1.8 * g, piso]], c: NIEBLA, w: Math.max(4, g * .36) }, { pts: [izq, [cx, eje], der], c: NIEBLA, w: Math.max(3, g * .26) }],
    rot: [{ s: `Estado, ${k ? 2026 : 2017}`, x: cx - L, y: piso + 26, c: ROSA, al: 'center' }, { s: 'Privado registrado', x: cx + L, y: piso + 26, c: PAPEL, al: 'center' },
      { s: `${d > 0 ? '+' : '−'}${Math.abs(d)}%`, x: cx - L, y: piso + 34 + z * .85, c: ROSA, z, al: 'center' }] };
}

/* ---------- Figuras de la P.D. ---------- */
// Filas de gente centradas en la caja. quien(i) da el color y lo demás de cada una
const filas = (m, n, col, quien, tope = 40) => {
  const f = Math.ceil(n / col), g = Math.min(tope, m.w / col, m.h / (f * FILA)), ox = m.x + (m.w - col * g) / 2, oy = m.y + (m.h - f * g * FILA) / 2;
  return Array.from({ length: n }, (_, i) => { const { c, ...mas } = quien(i, g); return punto(ox + (i % col + .5) * g, oy + (Math.floor(i / col) + .5) * g * FILA, g * RADIO, c, mas); });
};
// N° 01: de cada 100 pesos de la canasta, los que cubre un sueldo; los que faltan se apagan
const cobertura = (m, k) => ({ t: filas(m, 100, 10, i => ({ c: k && i >= DATOS.cubre ? APAGADO : ROSA })) });
// N° 03: las 24 provincias, con el color de quien ganaría; las parejas levantan la mano
const provincias = (m, k) => ({ t: filas(m, DATOS.provincias.length, 6, i => { const v = DATOS.provincias[i]; return { c: v > 50 ? VIOLETA : ROSA, saluda: !!k && v >= 47 && v <= 51 }; }, 54), ola: false });
// Vivienda: los meses de ahorro que lleva el anticipo, un año por fila
const meses = (m, k) => ({ t: filas(m, DATOS.meses, 12, (i, g) => ({ c: ROSA, ...(k ? { cae: 1 } : {}) })).map(q => k ? q : { ...q, y: q.y - 60, r: 0 }) });
// Técnica: los condados que cambiaron; los que el modelo encontró levantan la mano
const encontrados = (m, k) => ({ t: filas(m, DATOS.condados.cambian, 6, i => { const si = i < DATOS.condados.encontro; return { c: k && si ? ROSA : APAGADO, saluda: !!k && si }; }), ola: false });

return { escala, punto, RADIO, FILA, votos, sueldos, dosModelos, bosque, pilas, balanza, cobertura, provincias, meses, encontrados };
}

/* N° 01: el gráfico del salario mediano con la gente parada sobre la línea. Lo usan la apertura del informe y su nota en la página de inicio.
   v: mediana y p: promedio, mes a mes y en la misma unidad. cambio, desde y anios son los textos.
   Devuelve la figura de personitas (gente) y la función que mueve la línea con ella (baja). */
function lineaSalario(sv, { v, p, cambio, desde, anios }) {
  const N = v.length, ult = N - 1, series = { v, p }, todos = [...v, ...p], lo = Math.min(...todos) * .93, hi = Math.max(...todos) * 1.03;
  const geo = (W, H) => { const m = { l: 12, r: W < 420 ? 92 : 104, t: 12, b: 24 }; return { m, X: i => m.l + i / ult * (W - m.l - m.r), Y: q => m.t + (hi - q) / (hi - lo) * (H - m.t - m.b) }; };
  // e: cuánto bajó cada punto, de 0 (todos como en el primer mes) a 1 (el valor real). Baja con el mismo ritmo que la gente (puntos.js)
  let e = v.map(() => 0), paso = 0, id = 0;
  const dibujar = () => {
    const W = sv.clientWidth, H = sv.clientHeight; if (!W) return;
    const angosto = W < 420, { m, X, Y } = geo(W, H), y = (c, i) => Y(series[c][0] + (series[c][i] - series[c][0]) * e[i]);
    const traza = c => 'M' + v.map((_, i) => X(i).toFixed(1) + ',' + y(c, i).toFixed(1)).join('L'), ye = y('v', ult), x = X(ult) + (angosto ? 14 : 18);
    let g = '<defs><linearGradient id="hg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F66C89" stop-opacity=".28"/><stop offset="1" stop-color="#F66C89" stop-opacity="0"/></linearGradient></defs>';
    for (const q of [.25, .5, .75]) { const yy = m.t + q * (H - m.t - m.b); g += `<line x1="${m.l}" x2="${W - m.r}" y1="${yy}" y2="${yy}" stroke="#2A5A68" stroke-dasharray="2 5"/>`; }
    g += `<path d="${traza('p')}" fill="none" stroke="#C9D3DC" stroke-opacity=".45" stroke-width="1.5"/><path d="${traza('v')}L${X(ult)},${H - m.b}L${X(0)},${H - m.b}Z" fill="url(#hg)"/><path d="${traza('v')}" fill="none" stroke="#F66C89" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>`;
    g += `<g font-family='"Instrument Sans",system-ui,sans-serif' font-size="13" fill="#C9D3DC"><g opacity="${Math.max(0, e[ult] * 2 - 1)}"><text x="${x}" y="${ye - 2}" font-family='"Instrument Serif",serif' font-size="${angosto ? 34 : 42}" fill="#F66C89">${cambio}</text><text x="${x}" y="${ye + 17}">desde ${desde}</text></g><text x="${x}" y="${y('p', ult) + 4}" fill="#9FB0C0">promedio</text><text x="${m.l}" y="${H - 4}" fill="#9FB0C0">${anios[0]}</text><text x="${W - m.r}" y="${H - 4}" text-anchor="end" fill="#9FB0C0">${anios[1]}</text></g>`;
    sv.innerHTML = g;
  };
  const gente = (m, k) => {
    const { m: mm, X, Y } = geo(m.w, m.h), an = m.w - mm.l - mm.r, cada = Math.max(3, Math.ceil(13 * ult / an)), r = Math.min(5.4, an * cada / ult * .36), t = [];
    const pone = (i, r, c, mas) => t.push({ x: m.x + X(i), y: m.y + Y(k ? v[i] : v[0]) - 1.845 * r - 1, r, c, ...mas });
    for (let i = cada; i < N - 2; i += cada) pone(i, r, PAPEL);
    pone(0, r * 1.5, PAPEL); pone(ult, r * 2, ROSA, { saluda: !!k });
    return { t };
  };
  const baja = k => {
    if (k === paso && !quieto.matches) return;
    cancelAnimationFrame(id); paso = k;
    if (quieto.matches) { e = e.map(() => k); return dibujar(); }
    const de = e.slice(), t0 = performance.now();
    const cuadro = t => {
      let va = false;
      e = de.map((a, i) => { const u = Math.min(1, Math.max(0, (t - t0 - i / ult * 260) / 900)); if (u < 1) va = true; return a + (k - a) * suave(u); });
      dibujar(); if (va) id = requestAnimationFrame(cuadro);
    };
    id = requestAnimationFrame(cuadro);
  };
  new ResizeObserver(dibujar).observe(sv);
  return { gente, baja };
}
