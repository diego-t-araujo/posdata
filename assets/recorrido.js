/* Recorrido de un informe: una sola línea baja por la página y la personita del logo la sigue con el scroll.
   Adentro de cada gráfico la línea es el dato (llena). Entre un gráfico y otro es el camino (punteada).
   No frena ni cambia el scroll: lo que se ve depende solo de cuánto se bajó, así que al subir se desarma.
   desde(): punto de la página donde arranca. alSalir(bool): avisa si la personita ya salió de ahí. hasta: elemento donde termina.
   Sin desde, la personita espera debajo del epígrafe. desde() devuelve {x, y, caja, espera}: el punto en la ventana, el elemento que no hay que pisar y si la personita ya se ve ahí, esperando.
   escenas: cada una lleva caja (el svg) y un tipo:
     linea (la de siempre): d, meses 'aaaa-mm' o años 'aaaa'; v, el dato, en rosa; otros: [{v, fin: [renglones]}], en gris; ref: {v, s}, línea de referencia;
       lee(valor), cómo se escribe el valor mientras avanza; fin: [cifra, aclaración]; notas: [{i, s, abajo}], que aparecen cuando la línea pasa por ese punto.
     escalones: filas: [{n: nombre, v, s: cifra, c: color, tenue, claro, dice: [tenue, fuerte]}]; base, escala y ref opcionales; pies: [izquierda, derecha].
     nube: puntos: [[x, y]]; recta: [ordenada, pendiente]; arriba y pies, qué se lee en cada eje; fin.
   Un <article class="escena ancha"> abre su explicación a todo el ancho: con ella abierta, el camino baja por el margen.
   Mientras espera, la personita invita a bajar con un globito (.globo); al salir dice «Seguime» hasta el primer gráfico.
   Con «menos movimiento» todo queda dibujado desde el principio y sin personita ni globito. */
/* Si no sale de un punto de la figura, la personita espera parada debajo del epígrafe de la cabecera */
function esperando() { const caja = document.querySelector('header .hcap'); caja.classList.add('conguia'); const r = caja.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.bottom + 48, caja, espera: true }; }
function recorrido({ desde = esperando, alSalir = () => {}, hasta, escenas }) {
  const NS = 'http://www.w3.org/2000/svg', menos = matchMedia('(prefers-reduced-motion: reduce)'), MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const mes = d => d.length < 5 ? d : MES[+d.slice(5) - 1] + '-' + d.slice(2, 4), t = d => +d.slice(0, 4) * 12 + +d.slice(5);
  const tope = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), f1 = x => x.toFixed(1), camino = ps => 'M' + ps.map(p => f1(p[0]) + ',' + f1(p[1])).join('L');
  const hilo = document.createElementNS(NS, 'svg'); hilo.setAttribute('class', 'hilo'); hilo.setAttribute('aria-hidden', 'true');
  const R = 11; // radio del cuerpo de la personita, como la rosa de la cabecera
  hilo.innerHTML = '<path class="falta"/><path class="hecho"/><g class="guia"><text text-anchor="middle"><tspan class="m"></tspan> <tspan class="n"></tspan></text>'
    + `<g class="pj"><path d="M${-R} ${-R * 1.05}a${R} ${R} 0 0 1 ${2 * R} 0v${R * .67}a${R * .38} ${R * .38} 0 0 1 ${-R * .38} ${R * .38}h${-R * 1.24}a${R * .38} ${R * .38} 0 0 1 ${-R * .38} ${-R * .38}z"/><circle cy="${-R * 2.99}" r="${R * .7}"/><line class="mano" x1="${R * .72}" y1="${-R * 1.33}" x2="${R * .72}" y2="${-R * 3.08}"/></g></g>`;
  document.body.append(hilo);
  // Lo que dice la personita mientras espera; camino al primer gráfico, solo «Seguime». El botón de la cabecera dice lo mismo para quien no la ve
  const globo = document.createElement('a'); globo.className = 'globo'; globo.href = '#recorrido'; globo.tabIndex = -1; globo.setAttribute('aria-hidden', 'true'); document.body.append(globo);
  const hablar = (v, x, y) => { const A = hilo.clientWidth, una = A <= 860, viaja = v > .002, ve = !todo && v < .97 && !(una && viaja); globo.classList.toggle('ya', ve); if (!ve) return;
    const dice = viaja ? 'Seguime' : 'Deslizá para abajo y te voy contando'; if (globo.textContent !== dice) globo.textContent = dice;
    // Si espera en la punta de un gráfico, el globito va debajo, para no tapar la línea
    const bajo = !espera && !viaja, izq = bajo || x > A / 2 + 20; globo.classList.toggle('izq', izq); globo.classList.toggle('bajo', bajo);
    globo.style.maxWidth = (bajo ? 128 : Math.min(210, (izq ? x : A - x) - 32)) + 'px';
    globo.style.transform = bajo ? `translate(${f1(x + 16)}px,${f1(y + 16)}px) translate(-100%,0)` : `translate(${f1(izq ? x - 24 : x + 24)}px,${f1(y - 25)}px) translate(${izq ? '-100%' : '0'},-50%)`; };
  // Si el lugar donde espera quedó más abajo que la pantalla, se asoma en la esquina hasta que se baja un poco
  const asoma = document.createElement('a'); asoma.className = 'asoma'; asoma.href = '#recorrido'; asoma.tabIndex = -1; asoma.setAttribute('aria-hidden', 'true');
  asoma.innerHTML = `<span>Deslizá para abajo y te voy contando</span><svg viewBox="-15 -44 30 44"><g class="pj">${hilo.querySelector('.pj').innerHTML}</g></svg>`; document.body.append(asoma);
  const asomar = () => { const y = tramos[0]?.p[0][1]; const si = !todo && y > innerHeight + 14 && scrollY < 40; asoma.classList.toggle('ya', si); globo.style.visibility = si ? 'hidden' : ''; };
  // Marca de agua sobre cada gráfico, apenas visible
  escenas.forEach(e => document.querySelector(e.caja).insertAdjacentHTML('afterend', '<span class="logo agua" aria-hidden="true">Posdata<span class="dp"></span></span>'));
  const [falta, hecho, guia, rotulo] = ['.falta', '.hecho', '.guia', 'text'].map(s => hilo.querySelector(s)), [rm, rn] = rotulo.children;
  let tramos = [], u = 0, cuadro = 0, fuera = null, espera = false, todo = menos.matches;

  /* Los tres gráficos. Cada uno dibuja en e.sv y deja: e.P, los puntos por donde pasa la personita, de izquierda a derecha;
     e.hasta(p), que lo muestra hasta p (0 a 1), y e.dice(x, i), lo que se lee sobre ella en ese lugar: [tenue, fuerte] o nada */
  const texto = (ls, x, y, mas = '') => `<text x="${x}" y="${y}" ${mas}>${[].concat(ls).map((s, i) => `<tspan x="${x}" dy="${i ? 17 : 0}">${s}</tspan>`).join('')}</text>`;
  const TIPOS = { linea(e, sv, W, H, id) {
    const ang = W < 420, m = { l: 14, r: ang ? 112 : 132, t: 52, b: 26 }, otros = e.otros || [];
    const t0 = t(e.d[0]), t1 = t(e.d.at(-1)), vals = [...e.v, ...otros.flatMap(o => o.v), ...(e.ref ? [e.ref.v] : [])], a = Math.min(...vals), b = Math.max(...vals), hol = (b - a) * .08, pie = e.notas?.some(n => n.abajo) ? hol * 2.2 : hol;
    const X = d => m.l + (t(d) - t0) / (t1 - t0) * (W - m.l - m.r), Y = v => m.t + (b + hol - v) / (b - a + hol + pie) * (H - m.t - m.b);
    const P = e.v.map((v, i) => [X(e.d[i]), Y(v)]), fx = W - m.r, [, ye] = P.at(-1), x = fx + 27, piso = H - m.b;
    // Los rótulos de las otras series se apartan de la cifra y entre sí
    const Q = otros.map(o => { const p = o.v.map((v, i) => [X(e.d[i]), Y(v)]); return { ...o, p, y: p.at(-1)[1], alto: (o.fin.length - 1) * 17 }; }).sort((a, b) => a.y - b.y);
    let techo = ye - 30, suelo = ye + 52;
    Q.filter(o => o.y < ye).reverse().forEach(o => { o.yr = Math.min(o.y + 4, techo - o.alto); techo = o.yr - 20; });
    Q.filter(o => o.y >= ye).forEach(o => { o.yr = Math.max(o.y + 4, suelo); suelo = o.yr + o.alto + 20; });
    // El rótulo de la referencia va en el primer lugar donde no lo cruza ninguna línea
    const enX = (q, x) => { let i = q.findIndex(z => z[0] >= x); i = Math.max(1, i < 0 ? q.length - 1 : i); const [a, b] = [q[i - 1], q[i]]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); };
    let ref = ''; if (e.ref) { const yr = Y(e.ref.v), an = e.ref.s.length * 7.2, lugares = [fx - 8 - an, m.l + 10, (m.l + fx - an) / 2].flatMap(x => [[x, yr - 8], [x, yr + 19]]);
      const cruces = ([x, y]) => [P, ...Q.map(o => o.p)].reduce((n, q) => { for (let u = 0; u <= 1; u += .1) { const v = enX(q, x + an * u); if (v > y - 18 && v < y + 8) n++; } return n; }, 0);
      const [rx, ry] = lugares.reduce((a, b) => cruces(b) < cruces(a) ? b : a); ref = `<line class="ref" x1="${m.l}" x2="${fx}" y1="${yr}" y2="${yr}"/><text class="rref" data-x="${rx}" data-a="${an}" x="${rx}" y="${ry}">${e.ref.s}</text>`; }
    // Una nota contra el borde izquierdo se escribe hacia adentro
    const nota = n => { const [nx, ny] = P[n.i], izq = nx < 70; return `<g class="nota" data-p="${nx}"><circle cx="${nx}" cy="${ny}" r="4"/><text x="${izq ? nx + 7 : nx}" y="${ny + (n.abajo ? 24 : -14)}" text-anchor="${izq ? 'start' : 'middle'}">${n.s}</text></g>`; };
    sv.innerHTML = `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F66C89" stop-opacity=".26"/><stop offset="1" stop-color="#F66C89" stop-opacity="0"/></linearGradient><clipPath id="${id}c"><rect x="0" y="-20" width="0" height="${H + 40}"/></clipPath></defs>`
      + `<line class="eje" x1="${m.l}" x2="${fx}" y1="${piso}" y2="${piso}"/>` + ref
      + `<g clip-path="url(#${id}c)"><path d="${camino(P)}L${fx},${piso}L${P[0][0]},${piso}Z" fill="url(#${id})"/>${Q.map(o => `<path class="otro" d="${camino(o.p)}"/>`).join('')}<path class="dato" d="${camino(P)}"/></g>` + (e.notas || []).map(nota).join('')
      + `<text x="${m.l}" y="${H - 6}">${mes(e.d[0])}</text><text x="${fx - 10}" y="${H - 6}" text-anchor="end">${mes(e.d.at(-1))}</text>`
      + `<g class="final"><text class="cifra" x="${x}" y="${ye + 10}" font-size="${ang ? 36 : 44}">${e.fin[0]}</text>${texto(e.fin[1], x, ye + 30)}${Q.map(o => texto(o.fin, x, o.yr, 'class="tenue"')).join('')}</g>`;
    const corte = sv.querySelector('clipPath rect'), notas = [...sv.querySelectorAll('.nota')], final = sv.querySelector('.final'), rref = sv.querySelector('.rref');
    e.P = P; e.hasta = p => { const cx = p <= 0 ? 0 : m.l + p * (fx - m.l); corte.setAttribute('width', p >= 1 ? W : cx); notas.forEach(n => n.classList.toggle('ya', cx >= +n.dataset.p - .5 && p > .001)); final.classList.toggle('ya', p >= .995);
      // El rótulo de la referencia se corre cuando le pasa por encima el de la personita
      rref?.classList.toggle('tapa', p < .995 && cx > +rref.dataset.x - 75 && cx < +rref.dataset.x + +rref.dataset.a + 75); };
    e.dice = (x, i) => { const j = Math.abs(P[i][0] - x) < Math.abs(P[i + 1][0] - x) ? i : i + 1; return [mes(e.d[j]), e.lee(e.v[j])]; };
  }, escalones(e, sv, W, H) {
    const F = e.filas, N = F.length, muchos = N > 8, m = { l: 14, r: 34, t: 74, b: muchos ? 34 : 62 }, gap = muchos ? 2 : Math.min(18, W * .03), an = (W - m.l - m.r + gap) / N - gap, f = e.escala || (v => v), base = f(e.base ?? 0);
    const b = Math.max(base, ...F.map(q => f(q.v))), a = Math.min(base, ...F.map(q => f(q.v))), Y = v => m.t + (b - v) / (b - a) * (H - m.t - m.b), y0 = Y(base), X = i => m.l + i * (an + gap), z = Math.min(38, an / Math.max(...F.map(q => (q.s || '').length), 1) / .5);
    let g = '';
    F.forEach((q, i) => { const y = Y(f(q.v)), h = Math.max(2, Math.abs(y - y0)), baja = y > y0, entra = h > z + 14, c = q.c || APAGADO_;
      g += `<rect class="barra${baja ? ' cuelga' : ''}" data-i="${i}" x="${X(i)}" y="${Math.min(y, y0)}" width="${an}" height="${h}" fill="${c}"${q.tenue ? ' fill-opacity=".5"' : ''}/>`;
      // La cifra va adentro; si no entra, del otro lado de la base cuando cuelga, o arriba, y aparece al pasar
      if (q.s) g += `<text class="valor" data-i="${i}" data-sale="${entra ? '' : 1}" x="${X(i) + an / 2}" y="${baja ? (entra ? y - 12 : y + z) : entra ? y + z : y - 10}" text-anchor="middle" style="font-size:${z}px;fill:${entra ? (q.claro ? '#F5F3F0' : '#013440') : '#F5F3F0'}">${q.s}</text>`;
      if (q.n) g += texto(q.n, X(i) + an / 2, (baja ? (entra ? y : y + z) : y0) + 22, 'text-anchor="middle" class="nombre"'); });
    if (e.ref) g += `<line class="ref arriba" x1="${m.l}" x2="${W - m.r}" y1="${Y(f(e.ref.v))}" y2="${Y(f(e.ref.v))}"/><text x="${m.l + 2}" y="${Y(f(e.ref.v)) - 8}">${e.ref.s}</text>`;
    if (e.pies) g += `<text x="${m.l}" y="${H - 8}">${e.pies[0]}</text><text x="${W - m.r}" y="${H - 8}" text-anchor="end">${e.pies[1]}</text>`;
    sv.innerHTML = `<line class="eje" x1="${m.l}" x2="${W - m.r}" y1="${y0}" y2="${y0}"/>` + g;
    const alto = i => Math.min(Y(f(F[i].v)), y0), P = F.flatMap((_, i) => [[X(i), alto(i)], [X(i) + an, alto(i)]]), fin = W < 420 ? W : W - 12; P.push([fin, alto(N - 1)]);
    const bs = [...sv.querySelectorAll('.barra')], vs = [...sv.querySelectorAll('.valor')];
    // Cada escalón sube un poco antes de que llegue la personita
    e.P = P; e.hasta = p => { const cx = p <= 0 ? -99 : m.l + p * (fin - m.l), ya = i => cx >= X(i) - gap - 26; bs.forEach((q, i) => q.classList.toggle('ya', ya(i))); vs.forEach(q => { const i = +q.dataset.i; q.classList.toggle('ya', q.dataset.sale ? cx > X(i) + an * .5 + 20 || p > .97 : ya(i)); }); };
    e.dice = x => { const q = F[Math.min(N - 1, Math.max(0, Math.floor((x - m.l + gap / 2) / (an + gap))))]; return q.dice || null; };
  }, nube(e, sv, W, H, id) {
    const ang = W < 420, m = { l: 14, r: ang ? 112 : 132, t: 48, b: 30 }, xs = e.puntos.map(p => p[0]), ys = e.puntos.map(p => p[1]), fx = W - m.r, [x0, x1, yA, yB] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const X = v => m.l + 6 + (v - x0) / (x1 - x0) * (fx - m.l - 12), Y = v => m.t + (yB - v) / (yB - yA) * (H - m.t - m.b), r = v => e.recta[0] + e.recta[1] * v, P = Array.from({ length: 21 }, (_, i) => { const v = x0 + (x1 - x0) * i / 20; return [X(v), Y(r(v))]; }), [, ye] = P.at(-1), x = fx + 27;
    P[0][0] = m.l; P[20][0] = fx;
    sv.innerHTML = `<defs><clipPath id="${id}c"><rect x="-10" y="-20" width="0" height="${H + 40}"/></clipPath></defs><line class="eje" x1="${m.l}" x2="${fx}" y1="${H - m.b}" y2="${H - m.b}"/><g clip-path="url(#${id}c)">${e.puntos.map(p => `<circle class="lugar" cx="${f1(X(p[0]))}" cy="${f1(Y(p[1]))}" r="${ang ? 2.4 : 3.2}"/>`).join('')}<path class="dato" d="${camino(P)}"/></g>`
      + `<text x="${m.l}" y="${H - 8}">${e.pies[0]}</text><text x="${fx}" y="${H - 8}" text-anchor="end">${e.pies[1]}</text><text x="${m.l + 10}" y="36">${e.arriba}</text><g class="final"><text class="cifra" x="${x}" y="${ye + 10}" font-size="${ang ? 36 : 44}">${e.fin[0]}</text>${texto(e.fin[1], x, ye + 30)}</g>`;
    const corte = sv.querySelector('clipPath rect'), final = sv.querySelector('.final');
    e.P = P; e.hasta = p => { corte.setAttribute('width', p <= 0 ? 0 : p >= 1 ? W + 20 : m.l + p * (fx - m.l) + 10); final.classList.toggle('ya', p >= .995); }; e.dice = () => null;
  } };
  const APAGADO_ = '#5B7F93', grafico = e => TIPOS[e.tipo || 'linea'](e, e.sv, e.sv.clientWidth, e.sv.clientHeight, 'rg' + e.caja.replace(/\W/g, ''));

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
    const A = document.documentElement.clientWidth, V = innerHeight, sy = scrollY, una = A <= 860, riel = una ? A - 20 : A - Math.max(22, (A - Math.min(A * .9, 1240)) / 4), pag = el => { const r = el.getBoundingClientRect(); return { x: r.left, y: r.top + sy, w: r.width, h: r.height }; };
    escenas.forEach(e => { e.sv = document.querySelector(e.caja); grafico(e); const c = e.c = pag(e.sv), art = pag(e.sv.closest('article')); e.bajo = art.y + art.h; e.abierta = !una && !!e.sv.closest('.ancha')?.querySelector('details').open; e.pts = e.P.map(([x, y]) => [c.x + x, c.y + y]); });
    const fin = pag(hasta), o = desde(), cab = pag(document.querySelector('header .herogrid')), ps = [];
    espera = !!o.espera; let de = [o.x, o.y + sy], baja = pag(o.caja), bajo = cab.y + cab.h, orilla = false, s0 = Math.max(0, de[1] - V * (una ? .5 : .68));
    const une = (a, s1) => {
      // En una columna el camino va por el margen, sin pisar el texto; en dos, cruza por el espacio entre un apartado y otro
      const libre = Math.max(una ? baja.y + baja.h : Math.max(baja.y + baja.h, bajo) + 14, de[1] + (espera && !ps.length ? 14 : -1e9)), y = una ? a[1] === fin.y ? a[1] - 40 : a.cy + 14 : Math.max(libre, a.cy - Math.max(30, (a.cy - libre) * .45));
      const via = orilla ? [de, [de[0], baja.y + baja.h + 8], [riel, baja.y + baja.h + 8], [riel, y], [a[0], y], a] : una ? [de, [de[0], libre], [riel, libre], [riel, y], [a[0], y], a] : [de, [de[0], y], [a[0], y], a];
      ps.push({ tipo: 'camino', p: curva(via.map(q => [q[0], q[1]]), una ? 26 : orilla ? 40 : 90), a: s0, b: Math.max(s0 + 1, s1) }); };
    escenas.forEach(e => {
      const a = [...e.pts[0]], s1 = Math.max(s0 + V * .2, e.c.y - V * .62, a[1] - V * .8), s2 = Math.max(s1 + V * .32, e.c.y + e.c.h / 2 - V * .5); a.cy = e.c.y;
      une(a, s1); ps.push({ tipo: 'dato', p: e.pts, e, a: s1, b: s2 }); de = e.pts.at(-1); baja = e.c; bajo = e.bajo; orilla = e.abierta; s0 = s2; });
    const z = [fin.x + fin.w / 2, fin.y]; z.cy = fin.y; une(z, Math.max(s0 + 40, fin.y - V * .7));
    ps.forEach(q => { if (q.tipo === 'camino') q.w = pesos(q.p); }); tramos = ps;
    const alto = fin.y + 10; hilo.setAttribute('width', A); hilo.setAttribute('height', alto); hilo.setAttribute('viewBox', `0 0 ${A} ${alto}`);
    falta.setAttribute('d', ps.filter(q => q.tipo === 'camino').map(q => camino(q.p)).join(''));
    u = meta(); pintar(); asomar();
  }
  addEventListener('scroll', asomar, { passive: true });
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
    tramos.forEach((q, j) => q.e?.hasta(j < k ? 1 : j === k ? Math.max(p, 1e-4) : j === k + 1 && p > .8 ? 1e-4 : 0));
    const sale = !todo && (v > .002 || espera);
    if (sale !== fuera) { fuera = sale; alSalir(sale); guia.style.visibility = sale ? 'visible' : 'hidden'; }
    guia.setAttribute('transform', `translate(${f1(x)} ${f1(y - 1)})`); hablar(v, x, y);
    const lee = T.tipo === 'dato' && p < .995 && T.e.dice(x - T.e.c.x, i); rotulo.style.opacity = lee ? 1 : 0;
    if (lee) [rm.textContent, rn.textContent] = lee;
  }
  /* La personita alcanza al scroll con un poco de retraso, para que la rueda del mouse no la mueva a saltos */
  const paso = () => { cuadro = 0; const m = meta(), dif = m - u; u = Math.abs(dif) < .0015 ? m : u + dif * .2; pintar(); if (u !== m) pedir(); };
  document.querySelectorAll('a[href="#recorrido"]').forEach(a => a.addEventListener('click', ev => { ev.preventDefault(); const T = tramos[1]; scrollTo({ top: T.a + (T.b - T.a) * .5, behavior: todo ? 'auto' : 'smooth' }); }));
  const pedir = () => { if (!cuadro && !todo) cuadro = requestAnimationFrame(paso); };
  addEventListener('scroll', pedir, { passive: true });
  let an = 0; const remedir = () => { cancelAnimationFrame(an); an = requestAnimationFrame(medir); };
  const tam = new ResizeObserver(remedir); tam.observe(hasta.parentElement); tam.observe(document.querySelector('header')); addEventListener('resize', remedir); document.fonts.ready.then(remedir);
  menos.addEventListener('change', () => { todo = menos.matches; remedir(); });
  addEventListener('beforeprint', () => { todo = true; pintar(); }); addEventListener('afterprint', () => { todo = menos.matches; pintar(); });
  medir();
}
