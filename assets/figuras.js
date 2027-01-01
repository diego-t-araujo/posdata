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

function mediana(m, k) {
  const { mediana: v, mes } = DATOS.salario, alto = Math.min(8.2, 240 / (100 - Math.min(...v))), s = escala(m), an = Math.min(m.w, 540 * s) - 24 * s, x0 = m.x + (m.w - an) / 2, y0 = m.y + (m.h - 400 * s) / 2 + 84 * s;
  const Y = q => y0 + (100 - q) * alto * s, X = i => x0 + an * i / (v.length - 1), t = [], fin = v[v.length - 1];
  // Una persona cada tres meses; el mes más bajo va siempre
  const piso = v.indexOf(Math.min(...v));
  for (let i = 3; i < v.length - 2; i++) if (i === piso || (i % 3 === 0 && Math.abs(i - piso) > 1)) t.push({ x: X(i), y: Y(k ? v[i] : 100), r: 5 * s, c: PAPEL });
  for (let i = 1; i < 23; i++) t.push({ x: x0 + an * i / 23, y: y0, r: Math.max(1.2, 1.9 * s), h: 0, c: k ? APAGADO : PAPEL });
  t.push({ x: X(0), y: y0, r: 9 * s, c: PAPEL }, { x: X(v.length - 1), y: Y(k ? fin : 100), r: 13 * s, c: ROSA });
  const rot = [{ s: 'Agosto de 2017', x: X(0) - 8 * s, y: y0 - 26 * s, c: PAPEL, al: 'left' }];
  if (k) rot.push({ s: mes, x: x0 + an + 8 * s, y: Y(fin) + 92 * s, c: PAPEL, al: 'right' },
    { s: `−${DATOS.salario.cae}%`, x: x0 + an + 8 * s, y: Y(fin) + 62 * s, c: ROSA, z: 48 * s, al: 'right' });
  return { t, rot };
}

// Vivienda: una casa hecha de hogares sin casa propia; en claro, la parte que puede pagar el lote
function casa(m, k) {
  const sitios = [];
  [3, 7, 11, 15, 19, 23].forEach((n, f) => { for (let i = 0; i < n; i++) sitios.push([i - (n - 1) / 2, f]); });
  for (let f = 6; f < 12; f++) for (let i = -8; i <= 8; i++) if (!(f > 7 && Math.abs(i) < 2)) sitios.push([i, f]);
  const g = Math.min(m.w / 23, m.h / (12 * FILA)), cx = m.x + m.w / 2, oy = m.y + (m.h - 11 * FILA * g) / 2;
  const pagan = Math.round(sitios.length * DATOS.vivienda.pagan / DATOS.vivienda.hogares);
  // Los que pueden, repartidos parejo por toda la casa
  return { t: sitios.map(([x, f], i) => punto(cx + x * g, oy + f * FILA * g, g * RADIO, k && (i * pagan) % sitios.length < pagan ? ROSA : PAPEL)) };
}

// Modelo: de cada 100 condados, los que falló cada forma de predecir
function errores(m, k) {
  const g = Math.min(32, m.w / 18), v = g * FILA, t = [], rot = [];
  if (!k) {
    const oy = m.y + (m.h - 4 * v) / 2;
    for (let i = 0; i < 100; i++) t.push(punto(m.x + g * (i % 18 + .5), oy + Math.floor(i / 18) * v, g * RADIO, PAPEL));
    return { t, rot: [{ s: 'De cada 100 condados…', x: m.x, y: oy - v, c: PAPEL }] };
  }
  const alto = Math.min(m.h / 3, 160), oy = m.y + (m.h - alto * 3) / 2;
  DATOS.modelo.forEach(([nombre, acierta], l) => {
    const y = oy + l * alto + 38, n = 100 - Math.round(acierta);
    for (let i = 0; i < n; i++) t.push(punto(m.x + g * (i + .5), y + 16 + g * .7, g * RADIO, l ? PAPEL : ROSA));
    rot.push({ s: `${n}`, x: m.x, y, c: l ? PAPEL : ROSA, z: 44 }, { s: l ? nombre : `errores: ${nombre.toLowerCase()}`, x: m.x + 48, y, c: l ? PAPEL : ROSA });
  });
  return { t, rot };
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

// Técnica: los 429 condados de la prueba; los que cambiaron de partido levantan la mano
function condados(m, k) {
  const { total, cambian } = DATOS.condados;
  let c = 12, g = 0;
  for (let n = 12; n <= 60; n++) { const q = Math.min(m.w / n, m.h / (Math.ceil(total / n) * FILA)); if (q > g) { g = q; c = n; } }
  let s = 7; const azar = () => (s = s * 16807 % 2147483647) / 2147483647, elegidos = new Set();
  while (elegidos.size < cambian) elegidos.add(Math.floor(azar() * total));
  const oy = m.y + (m.h - Math.ceil(total / c) * g * FILA) / 2, ox = m.x + (m.w - c * g) / 2;
  return { t: Array.from({ length: total }, (_, i) => punto(ox + (i % c + .5) * g, oy + (Math.floor(i / c) + .5) * g * FILA, g * RADIO, k && elegidos.has(i) ? ROSA : APAGADO, { saluda: k && elegidos.has(i) })), ola: false };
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

return { escala, punto, RADIO, FILA, votos, sueldos, mediana, casa, errores, pilas, balanza, condados, cobertura, provincias, meses, encontrados };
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
