/* Motor de puntos: dibuja una multitud en un lienzo y la lleva de una figura a otra.
   Cada unidad son los dos puntos del logo hechos personita: el de arriba es la cabeza y el de abajo, el cuerpo.
   Mientras viaja es una bolita. Al llegar, se para.
   Una figura es una función (caja, paso) que devuelve { t: [{x, y, r, c, g, h}], rot: [rótulos] }:
   r es el radio del cuerpo, g la inclinación, h: 0 deja un punto solo y saluda: true la deja saludando siempre.
   oculta: función que dice si en este momento no se dibuja, por ejemplo porque salió a recorrer la página (recorrido.js).
   gira: {x, y} hace que gire alrededor de ese hombro, para que un brazo hecho de gente también salude.
   Cuando la figura está armada, la gente hace la ola: saludan una detrás de la otra. También saludan al cursor.
   Con ola: false no la hace, para las figuras donde la mano levantada es el dato.
   trazos: [{pts, c, w}] son líneas que se dibujan detrás de la gente y se mueven con ella.
   espera: milisegundos que una persona o una línea aguarda antes de pasar al paso siguiente, para que algo crezca por partes.
   Con balancea: true todo pasa de un paso a otro a la vez y oscila antes de quedarse quieto, como una balanza. */
const CABEZA = .7, CUELLO = .24, TORSO = 2.05; // en radios del cuerpo
const ROSA = [246,108,137], PAPEL = [245,243,240], NIEBLA = [143,179,209], VIOLETA = [166,149,242],
  APAGADO = [86,107,129];
const quieto = matchMedia('(prefers-reduced-motion: reduce)');
const suave = u => u < .5 ? 8 * u ** 4 : 1 - (-2 * u + 2) ** 4 / 2;
const caida = u => u < .72 ? (u / .72) ** 2 : 1 - .07 * (1 - ((u - .86) / .14) ** 2); // cae y rebota apenas
// Llega, se pasa y vuelve, cada vez menos
const vaiven = u => u < 1 ? 1 - Math.exp(-5 * u) * (Math.cos(9 * u) + 5 / 9 * Math.sin(9 * u)) : 1;
// Agita tres veces, descansa con la mano arriba y vuelve a empezar. Es el mismo saludo del logo (posdata.css)
const saludo = (s, vuelta) => { const c = Math.max(0, s) % vuelta / vuelta / .75; return c < 1 ? Math.sin(c * 6 * Math.PI) : 0; };

class Puntos {
  /* zona: sección que ocupa el lienzo. marco: caja donde va la figura. fijos: cuántos puntos del final conservan su lugar. junta: esperan en el marco y no por toda la zona */
  constructor({ lienzo, zona, marco, n, fijos = 0, reposo = APAGADO, semilla = 1711, junta = false }) {
    Object.assign(this, { lienzo, zona, marco, n, fijos, reposo, junta, ctx: lienzo.getContext('2d'), W: 0, H: 0, m: null, rotulos: [], trazos: [], cuadro: 0, visible: false, raton: null, figura: null, paso: 0 });
    let s = semilla; const azar = this.azar = () => (s = s * 16807 % 2147483647) / 2147483647;
    this.p = Array.from({ length: n }, () => ({ x: 0, y: 0, r: 0, g: 0, h: 1, mano: 0, c: [...reposo], dx: 0, dy: 0, vx: 0, vy: 0, a: azar(), b: azar(), i: 0, t: null }));
    this.dibujar = this.dibujar.bind(this);
    this.medir(); this.desparramar();
    this.tam = new ResizeObserver(() => { if (this.medir() && this.figura) this.ir(this.figura, this.paso, true); });
    this.tam.observe(zona); this.tam.observe(marco);
    this.ver = new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; if (this.visible) this.pedir(); });
    this.ver.observe(lienzo);
    if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
      zona.addEventListener('pointermove', e => { if (quieto.matches) return; const h = lienzo.getBoundingClientRect(); this.raton = { x: e.clientX - h.left, y: e.clientY - h.top }; this.pedir();
        // Con el cursor quieto, la figura se vuelve a armar
        clearTimeout(this.calma); this.calma = setTimeout(() => { this.raton = null; this.pedir(); }, 500); });
      zona.addEventListener('pointerleave', () => { this.raton = null; this.pedir(); });
    }
  }
  medir() {
    const h = this.lienzo.getBoundingClientRect(), r = this.marco.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
    const m = { x: r.left - h.left, y: r.top - h.top, w: r.width, h: r.height };
    if (h.width === this.W && h.height === this.H && JSON.stringify(m) === JSON.stringify(this.m)) return false;
    this.W = h.width; this.H = h.height; this.m = m;
    this.lienzo.width = h.width * dpr; this.lienzo.height = h.height * dpr; this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.pedir();
    return true;
  }
  desparramar() {
    // En una columna (celular), la gente espera en su marco y no encima del texto
    const c = this.junta ? this.m : { x: 0, y: 0, w: this.W, h: this.H };
    for (const q of this.p) { q.x = c.x + this.azar() * c.w; q.y = c.y + this.azar() * c.h; q.r = 1.5 + q.a * 1.5; q.c = [...(q.b > .97 ? ROSA : this.reposo)]; }
  }
  /* Sale siempre desde donde está cada punto, así que se puede interrumpir en cualquier momento */
  ir(figura, paso = 1, salto = quieto.matches) {
    // Con el marco todavía sin tamaño no hay dónde armarla: queda anotada y la arma el ResizeObserver
    if (!this.m.w || !this.m.h) { this.figura = figura; this.paso = paso; return; }
    const { t, rot = [], ola = true, trazos = [], balancea = false } = figura(this.m, paso), ahora = performance.now(), mismo = figura === this.figura && this.p[0].t, libres = this.n - this.fijos, { p, m } = this;
    // Los puntos que sobran se esconden detrás de otro
    for (let i = 0, k = t.length - this.fijos; t.length < this.n; i++) t.splice(k, 0, { ...t[i % k], r: 0 });
    if (!mismo) {
      const o = [...Array(libres).keys()], de = [...o].sort((a, b) => p[a].x - p[b].x || a - b), a = [...o].sort((q, r) => t[q].x - t[r].x || t[q].y - t[r].y);
      de.forEach((i, j) => p[i].i = a[j]);
      for (let i = libres; i < this.n; i++) p[i].i = i;
    }
    for (const q of p) {
      const d = t[q.i], u = (d.x - m.x) / m.w;
      q.o = { x: q.x, y: q.y, r: q.r, g: q.g, h: q.h, c: [...q.c] }; q.t = d; q.f = d.cae && mismo ? caida : balancea && mismo ? vaiven : suave; q.rigido = balancea && mismo && !d.cae;
      q.t0 = ahora + (mismo && d.espera || 0) + (mismo ? (d.cae ? q.a * 420 : balancea ? 0 : u * 260) : u * 300 + q.a * 160);
      q.dur = salto ? 0 : mismo ? (d.cae ? 760 : balancea ? 2200 : 900) : 1050 + q.b * 250;
      q.arco = mismo ? 0 : (q.b - .5) * .35;
      if (salto) { q.x = d.x; q.y = d.y; q.r = d.r; q.g = d.g || 0; q.h = d.h ?? 1; q.c = [...d.c]; q.t0 = 0; }
    }
    this.trazos = trazos.map((r, i) => ({ ...r, a: r.pts, de: mismo && !salto && this.trazos[i] ? this.trazos[i].pts : r.pts, o: mismo || salto ? 1 : 0, t0: ahora + (mismo ? r.espera || 0 : 800), f: balancea ? vaiven : suave, dur: balancea ? 2200 : 900 }));
    const viejos = new Set(this.rotulos.filter(r => r.o > .5).map(r => r.s));
    this.rotulos = rot.map(r => ({ ...r, o: salto || (mismo && viejos.has(r.s)) ? 1 : 0, t0: ahora + (mismo ? 520 : 900) }));
    this.figura = figura; this.paso = paso; this.armada = ahora + 1800;
    // Dos olas: una al terminar de armarse y otra un rato después
    clearTimeout(this.repite); this.ola = 0;
    if (paso && ola && !quieto.matches) {
      this.ola = ahora + (salto ? 300 : mismo ? 1450 : 1800);
      this.repite = setTimeout(() => { this.ola = performance.now(); this.pedir(); }, this.ola - ahora + 5200);
    }
    this.pedir();
  }
  /* Cabeza, cuerpo y brazo. Con h = 0 queda un círculo */
  persona(q, ahora) {
    const { ctx, m, raton } = this, { h } = q, r = q.r * (1 + (q.a - .5) * .12 * h); // no todas miden lo mismo
    const x = q.x + q.dx, t = this.ola ? ahora - this.ola - (q.x - m.x) / m.w * 1300 - q.b * 90 : -1;
    let vivo = !!this.ola && t < 760, brazo = 0, ola = 0, agita = 0;
    if (h > .5) {
      if (t > 0 && t < 760) ola = Math.sin(Math.PI * t / 760);
      const cerca = raton && Math.hypot(x - raton.x, q.y - raton.y) < 110 ? 1 : 0;
      q.mano += (cerca - q.mano) * .16;
      if (Math.abs(cerca - q.mano) > .01) vivo = true; else q.mano = cerca;
      brazo = Math.max(ola, q.mano);
      if (q.t?.saluda) {
        const s = quieto.matches ? 9e9 : ahora - q.t0 - q.dur;
        brazo = Math.max(brazo, suave(Math.min(1, Math.max(0, s / 520))));
        if (!quieto.matches) { vivo = true; agita = saludo(s - 520, 2400) * .31; }
      }
    }
    const alto = r * (2 + (TORSO - 2) * h), pie = r * (1 - .62 * h), sube = r * (CABEZA * 2 + CUELLO) * h, top = (sube - alto) / 2; // top: hombros
    const y = q.y + q.dy - ola * r * .7, g = q.g + q.dx * .012 * h;
    ctx.save(); ctx.translate(x, y); if (g) ctx.rotate(g);
    ctx.beginPath(); ctx.roundRect(-r, top, 2 * r, alto, [r, r, pie, pie]); ctx.fill();
    if (h > .02) { ctx.beginPath(); ctx.arc(0, top - r * (CUELLO + CABEZA) * h + r * CABEZA * (1 - h), r * CABEZA, 0, 7); ctx.fill(); }
    if (brazo > .02) {
      // El brazo sale del hombro hacia arriba, sin cruzarse con el de al lado
      const an = .8 - .35 * brazo + (ola ? Math.sin(t / 60) * .16 * ola : agita), hx = r * .72, hy = top + r * .72, l = r * 1.75 * brazo;
      ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = r * .5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + Math.sin(an) * l, hy - Math.cos(an) * l); ctx.stroke();
    }
    ctx.restore();
    return vivo;
  }
  pedir() { if (!this.cuadro && this.visible) this.cuadro = requestAnimationFrame(this.dibujar); }
  dibujar(ahora) {
    const { ctx, raton } = this; let vivo = false;
    this.cuadro = 0;
    ctx.clearRect(0, 0, this.W, this.H);
    for (const r of this.trazos) {
      const u = Math.min(1, Math.max(0, (ahora - r.t0) / r.dur)), e = r.f(u);
      if (u < 1) vivo = true;
      if (r.o < 1 && ahora > r.t0) r.o = Math.min(1, r.o + .05);
      r.pts = r.a.map(([x, y], i) => [r.de[i][0] + (x - r.de[i][0]) * e, r.de[i][1] + (y - r.de[i][1]) * e]);
      // Una línea que todavía no creció no se dibuja
      if (r.pts.every(([x, y]) => Math.hypot(x - r.pts[0][0], y - r.pts[0][1]) < 1)) continue;
      ctx.globalAlpha = r.o; ctx.strokeStyle = `rgb(${r.c})`; ctx.lineWidth = r.w; ctx.lineCap = ctx.lineJoin = 'round';
      ctx.beginPath(); for (const [x, y] of r.pts) ctx.lineTo(x, y); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    for (const q of this.p) {
      if (q.t) {
        const u = q.dur ? Math.min(1, Math.max(0, (ahora - q.t0) / q.dur)) : 1, e = q.f(u), o = q.o, d = q.t;
        if (u < 1) vivo = true;
        const ex = d.x - o.x, ey = d.y - o.y, h = Math.sin(Math.PI * e) * q.arco;
        q.x = o.x + ex * e - ey * h; q.y = o.y + ey * e + ex * h; q.r = o.r + (d.r - o.r) * e;
        const viaja = q.rigido ? 0 : Math.min(1, Math.hypot(ex, ey) / 40), dh = d.h ?? 1;
        q.g = o.g + ((d.g || 0) - o.g) * e; q.h = (o.h + (dh - o.h) * e) * (1 - Math.sin(Math.PI * e) * viaja);
        for (let i = 0; i < 3; i++) q.c[i] = o.c[i] + (d.c[i] - o.c[i]) * e;
      }
      if (q.t?.gira && !quieto.matches) {
        vivo = true;
        const { gira, x, y } = q.t, an = saludo(ahora - this.armada, 3200) * .2;
        if (an) { const c = Math.cos(an), s = Math.sin(an), dx = x - gira.x, dy = y - gira.y; q.x = gira.x + dx * c - dy * s; q.y = gira.y + dx * s + dy * c; q.g = an; }
      }
      // El cursor aparta los puntos, que vuelven con un resorte
      let fx = -q.dx * .09, fy = -q.dy * .09;
      if (raton) {
        const x = q.x + q.dx - raton.x, y = q.y + q.dy - raton.y, l = Math.hypot(x, y) || 1;
        if (l < 80) { const f = (1 - l / 80) * 3.2; fx += x / l * f; fy += y / l * f; }
      }
      q.vx = (q.vx + fx) * .8; q.vy = (q.vy + fy) * .8; q.dx += q.vx; q.dy += q.vy;
      if (Math.abs(q.vx) + Math.abs(q.vy) > .02) vivo = true;
      if (q.r < .1 || q.t?.oculta?.()) continue;
      ctx.fillStyle = `rgb(${q.c[0] | 0},${q.c[1] | 0},${q.c[2] | 0})`;
      if (this.persona(q, ahora)) vivo = true;
    }
    const base = Math.max(14, Math.min(17, this.m.w / 30));
    for (const r of this.rotulos) {
      if (ahora > r.t0) r.o = Math.min(1, r.o + .07);
      if (r.o < 1) vivo = true;
      if (r.linea) { ctx.globalAlpha = r.o; ctx.fillStyle = `rgb(${r.c})`; ctx.fillRect(...r.linea); continue; }
      ctx.globalAlpha = r.o; ctx.fillStyle = `rgb(${r.c})`; ctx.textAlign = r.al || 'left';
      ctx.font = r.z ? `400 ${Math.max(20, r.z)}px "Instrument Serif", Georgia, serif` : `500 ${base}px "Instrument Sans", system-ui, sans-serif`;
      ctx.fillText(r.s, r.x, r.y, r.w || 400);
    }
    ctx.globalAlpha = 1;
    if (vivo) this.pedir();
  }
}
