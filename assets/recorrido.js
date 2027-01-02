/* Recorrido de un informe: una sola línea baja por la página y la personita del logo la sigue con el scroll.
   Adentro de cada gráfico la línea es el dato (llena). Entre un gráfico y otro es el camino (punteada).
   No frena ni cambia el scroll: lo que se ve depende solo de cuánto se bajó, así que al subir se desarma.
   desde(): punto de la página donde arranca. alSalir(bool): avisa si la personita ya salió de ahí. hasta: elemento donde termina.
   escenas: [{caja, d, v, otro, ref, lee, fin, finOtro, notas}]
     d: meses 'aaaa-mm' (marcan el lugar en el eje). v: el dato, en rosa. otro: serie de comparación, en gris.
     ref: {v, s} línea de referencia. lee(valor): cómo se escribe el valor mientras avanza.
     fin: [cifra, aclaración]. finOtro: [renglones]. notas: [{i, s, abajo}] aparecen cuando la línea pasa por ese punto.
   Con «menos movimiento» todo queda dibujado desde el principio y sin personita. */
function recorrido({ desde, alSalir = () => {}, hasta, escenas }) {
  const NS = 'http://www.w3.org/2000/svg', menos = matchMedia('(prefers-reduced-motion: reduce)'), MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const mes = d => MES[+d.slice(5) - 1] + '-' + d.slice(2, 4), t = d => +d.slice(0, 4) * 12 + +d.slice(5);
  const tope = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), f1 = x => x.toFixed(1), camino = ps => 'M' + ps.map(p => f1(p[0]) + ',' + f1(p[1])).join('L');
  const hilo = document.createElementNS(NS, 'svg'); hilo.setAttribute('class', 'hilo'); hilo.setAttribute('aria-hidden', 'true');
  const R = 11; // radio del cuerpo de la personita, como la rosa de la cabecera
  hilo.innerHTML = '<path class="falta"/><path class="hecho"/><g class="guia"><text text-anchor="middle"><tspan class="m"></tspan> <tspan class="n"></tspan></text>'
    + `<g class="pj"><path d="M${-R} ${-R * 1.05}a${R} ${R} 0 0 1 ${2 * R} 0v${R * .67}a${R * .38} ${R * .38} 0 0 1 ${-R * .38} ${R * .38}h${-R * 1.24}a${R * .38} ${R * .38} 0 0 1 ${-R * .38} ${-R * .38}z"/><circle cy="${-R * 2.99}" r="${R * .7}"/><line class="mano" x1="${R * .72}" y1="${-R * 1.33}" x2="${R * .72}" y2="${-R * 3.08}"/></g></g>`;
  document.body.append(hilo);
  const [falta, hecho, guia, rotulo] = ['.falta', '.hecho', '.guia', 'text'].map(s => hilo.querySelector(s)), [rm, rn] = rotulo.children;
  let tramos = [], u = 0, cuadro = 0, fuera = null, todo = menos.matches;

  /* Un gráfico. Deja puntos en coordenadas del svg y devuelve cómo mostrarlo hasta p (0 a 1) */
  function grafico(e) {
    const sv = e.sv, W = sv.clientWidth, H = sv.clientHeight, ang = W < 420, m = { l: 14, r: ang ? 112 : 132, t: 52, b: 26 };
    const t0 = t(e.d[0]), t1 = t(e.d.at(-1)), vals = [...e.v, ...(e.otro || []), ...(e.ref ? [e.ref.v] : [])], a = Math.min(...vals), b = Math.max(...vals), hol = (b - a) * .08, pie = e.notas?.some(n => n.abajo) ? hol * 2.2 : hol;
    const X = d => m.l + (t(d) - t0) / (t1 - t0) * (W - m.l - m.r), Y = v => m.t + (b + hol - v) / (b - a + hol + pie) * (H - m.t - m.b);
    const P = e.v.map((v, i) => [X(e.d[i]), Y(v)]), Q = e.otro?.map((v, i) => [X(e.d[i]), Y(v)]), fx = W - m.r, [, ye] = P.at(-1), x = fx + 27, piso = H - m.b, id = 'rg' + e.caja.replace(/\W/g, '');
    let yo = 0; if (Q) { yo = Q.at(-1)[1]; const alto = (e.finOtro.length - 1) * 17; yo = yo < ye ? Math.min(yo + 4, ye - 30 - alto) : Math.max(yo + 4, ye + 52); }
    // Una nota contra el borde izquierdo se escribe hacia adentro
    const nota = n => { const [nx, ny] = P[n.i], izq = nx < 70; return `<g class="nota" data-p="${nx}"><circle cx="${nx}" cy="${ny}" r="4"/><text x="${izq ? nx + 7 : nx}" y="${ny + (n.abajo ? 24 : -14)}" text-anchor="${izq ? 'start' : 'middle'}">${n.s}</text></g>`; };
    sv.innerHTML = `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F66C89" stop-opacity=".26"/><stop offset="1" stop-color="#F66C89" stop-opacity="0"/></linearGradient><clipPath id="${id}c"><rect x="0" y="-20" width="0" height="${H + 40}"/></clipPath></defs>`
      + `<line class="eje" x1="${m.l}" x2="${fx}" y1="${piso}" y2="${piso}"/>` + (e.ref ? `<line class="ref" x1="${m.l}" x2="${fx}" y1="${Y(e.ref.v)}" y2="${Y(e.ref.v)}"/><text class="rref" x="${fx - 8}" y="${Y(e.ref.v) - 8}" text-anchor="end">${e.ref.s}</text>` : '')
      + `<g clip-path="url(#${id}c)"><path d="${camino(P)}L${fx},${piso}L${P[0][0]},${piso}Z" fill="url(#${id})"/>${Q ? `<path class="otro" d="${camino(Q)}"/>` : ''}<path class="dato" d="${camino(P)}"/></g>`
      + (e.notas || []).map(nota).join('')
      + `<text x="${m.l}" y="${H - 6}">${mes(e.d[0])}</text><text x="${fx - 10}" y="${H - 6}" text-anchor="end">${mes(e.d.at(-1))}</text>`
      + `<g class="final"><text class="cifra" x="${x}" y="${ye + 10}" font-size="${ang ? 36 : 44}">${e.fin[0]}</text><text x="${x}" y="${ye + 30}">${e.fin[1]}</text>${Q ? e.finOtro.map((s, i) => `<text class="tenue" x="${x}" y="${yo + i * 17}">${s}</text>`).join('') : ''}</g>`;
    const corte = sv.querySelector('clipPath rect'), notas = [...sv.querySelectorAll('.nota')], final = sv.querySelector('.final'), rref = sv.querySelector('.rref');
    e.P = P; e.hasta = p => { const cx = p <= 0 ? 0 : m.l + p * (fx - m.l); corte.setAttribute('width', p >= 1 ? W : cx); notas.forEach(n => n.classList.toggle('ya', cx >= +n.dataset.p - .5 && p > 0)); final.classList.toggle('ya', p >= .995);
      // El rótulo de la referencia se corre cuando le pasa por encima el de la personita
      rref?.classList.toggle('tapa', p < .995 && cx > fx - 210); };
  }

  /* Camino con esquinas redondas, cortado en puntos cada pocos píxeles */
  function curva(ps, r = 90) {
    ps = ps.filter((p, i) => !i || Math.hypot(p[0] - ps[i - 1][0], p[1] - ps[i - 1][1]) > 1);
    let d = `M${ps[0]}`;
    for (let i = 1; i < ps.length - 1; i++) {
      const [a, b, c] = [ps[i - 1], ps[i], ps[i + 1]], la = Math.hypot(a[0] - b[0], a[1] - b[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]), q = Math.min(r, la / 2, lc / 2);
      d += `L${b[0] + (a[0] - b[0]) / la * q},${b[1] + (a[1] - b[1]) / la * q}Q${b} ${b[0] + (c[0] - b[0]) / lc * q},${b[1] + (c[1] - b[1]) / lc * q}`;
    }
    hecho.setAttribute('d', d + `L${ps.at(-1)}`);
    const L = hecho.getTotalLength(), n = Math.max(2, Math.ceil(L / 7)); return Array.from({ length: n + 1 }, (_, i) => { const q = hecho.getPointAtLength(L * i / n); return [q.x, q.y]; });
  }

  function medir() {
    const A = document.documentElement.clientWidth, V = innerHeight, sy = scrollY, una = A <= 860, riel = A - 20, pag = el => { const r = el.getBoundingClientRect(); return { x: r.left, y: r.top + sy, w: r.width, h: r.height }; };
    escenas.forEach(e => { e.sv = document.querySelector(e.caja); grafico(e); const c = e.c = pag(e.sv), art = pag(e.sv.closest('article')); e.bajo = art.y + art.h; e.pts = e.P.map(([x, y]) => [c.x + x, c.y + y]); });
    const fin = pag(hasta), o = desde(), ps = [];
    let de = [o.x, o.y + sy], baja = pag(o.caja), bajo = 0, s0 = Math.max(0, de[1] - V * .68);
    const une = (a, s1) => {
      // En una columna el camino va por el margen, sin pisar el texto; en dos, cruza por el espacio entre un apartado y otro
      const libre = una ? baja.y + baja.h : Math.max(baja.y + baja.h, bajo) + 14, y = una ? a[1] === fin.y ? a[1] - 40 : a.cy + 14 : Math.max(libre, a.cy - Math.max(30, (a.cy - libre) * .45));
      const via = una ? [de, [de[0], libre], [riel, libre], [riel, y], [a[0], y], a] : [de, [de[0], y], [a[0], y], a];
      ps.push({ tipo: 'camino', p: curva(via.map(q => [q[0], q[1]]), una ? 26 : 90), a: s0, b: Math.max(s0 + 1, s1) }); };
    escenas.forEach(e => {
      const a = [...e.pts[0]], s1 = Math.max(s0 + V * .2, e.c.y - V * .62, a[1] - V * .8), s2 = Math.max(s1 + V * .32, e.c.y + e.c.h / 2 - V * .5); a.cy = e.c.y;
      une(a, s1); ps.push({ tipo: 'dato', p: e.pts, e, a: s1, b: s2 }); de = e.pts.at(-1); baja = e.c; bajo = e.bajo; s0 = s2; });
    const z = [fin.x + fin.w / 2, fin.y]; z.cy = fin.y; une(z, Math.max(s0 + 40, fin.y - V * .7));
    ps.forEach(q => { if (q.tipo === 'camino') q.w = pesos(q.p); }); tramos = ps;
    const alto = fin.y + 10; hilo.setAttribute('width', A); hilo.setAttribute('height', alto); hilo.setAttribute('viewBox', `0 0 ${A} ${alto}`);
    falta.setAttribute('d', ps.filter(q => q.tipo === 'camino').map(q => camino(q.p)).join(''));
    u = meta(); pintar();
  }
  const meta = () => { const s = scrollY; for (let i = 0; i < tramos.length; i++) if (s < tramos[i].b) return i + tope((s - tramos[i].a) / (tramos[i].b - tramos[i].a)); return tramos.length; };

  /* Cuánto del camino va a cada altura: bajar pesa más que cruzar, así la personita no se escapa de la pantalla */
  const pesos = q => { let s = 0; const a = q.map((z, i) => s += i ? Math.abs(z[1] - q[i - 1][1]) + .25 * Math.abs(z[0] - q[i - 1][0]) : 0); return a.map(x => x / s); };
  /* Punto a una parte p de un tramo: en los datos cuenta el tiempo (x); en el camino, la altura */
  function en({ tipo, p: q, w }, p) {
    if (tipo === 'camino') { let i = w.findIndex(z => z > p); i = i < 0 ? q.length - 2 : i - 1; const r = (p - w[i]) / (w[i + 1] - w[i]); return [q[i][0] + (q[i + 1][0] - q[i][0]) * r, q[i][1] + (q[i + 1][1] - q[i][1]) * r, i]; }
    const x = q[0][0] + p * (q.at(-1)[0] - q[0][0]); let i = q.findIndex(z => z[0] > x); i = i < 0 ? q.length - 2 : Math.max(0, i - 1);
    return [x, q[i][1] + (q[i + 1][1] - q[i][1]) * (x - q[i][0]) / (q[i + 1][0] - q[i][0]), i];
  }
  function pintar() {
    if (!tramos.length) return;
    const v = todo ? tramos.length : u, k = Math.min(tramos.length - 1, Math.floor(v)), p = v - k, T = tramos[k], [x, y, i] = en(T, p);
    hecho.setAttribute('d', tramos.slice(0, k + 1).filter(q => q.tipo === 'camino').map(q => q === T ? p ? camino([...q.p.slice(0, i + 1), [x, y]]) : '' : camino(q.p)).join(''));
    tramos.forEach((q, j) => q.e?.hasta(j < k ? 1 : j > k ? 0 : p));
    const sale = !todo && v > .002;
    if (sale !== fuera) { fuera = sale; alSalir(sale); guia.style.visibility = sale ? 'visible' : 'hidden'; }
    guia.setAttribute('transform', `translate(${f1(x)} ${f1(y - 1)})`);
    const lee = T.tipo === 'dato' && p < .995; rotulo.style.opacity = lee ? 1 : 0;
    if (lee) { const j = Math.abs(T.p[i][0] - x) < Math.abs(T.p[i + 1][0] - x) ? i : i + 1; rm.textContent = mes(T.e.d[j]); rn.textContent = T.e.lee(T.e.v[j]); }
  }
  /* La personita alcanza al scroll con un poco de retraso, para que la rueda del mouse no la mueva a saltos */
  const paso = () => { cuadro = 0; const m = meta(), dif = m - u; u = Math.abs(dif) < .0015 ? m : u + dif * .2; pintar(); if (u !== m) pedir(); };
  document.querySelectorAll('a[href="#recorrido"]').forEach(a => a.addEventListener('click', ev => { ev.preventDefault(); const T = tramos[1]; scrollTo({ top: T.a + (T.b - T.a) * .5, behavior: todo ? 'auto' : 'smooth' }); }));
  const pedir = () => { if (!cuadro && !todo) cuadro = requestAnimationFrame(paso); };
  addEventListener('scroll', pedir, { passive: true });
  let an = 0; const remedir = () => { cancelAnimationFrame(an); an = requestAnimationFrame(medir); };
  new ResizeObserver(remedir).observe(hasta.parentElement); addEventListener('resize', remedir); document.fonts.ready.then(remedir);
  menos.addEventListener('change', () => { todo = menos.matches; remedir(); });
  addEventListener('beforeprint', () => { todo = true; pintar(); }); addEventListener('afterprint', () => { todo = menos.matches; pintar(); });
  medir();
}
