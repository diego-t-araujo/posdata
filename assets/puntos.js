/* Motor de puntos: dibuja una multitud en un lienzo y la lleva de una figura a otra.
   Cada unidad son los dos puntos del logo hechos personita: el de arriba es la cabeza y el de abajo, el cuerpo.
   Mientras viaja es una bolita. Al llegar, se para.
   Una figura es una función (caja, paso) que devuelve { t: [{x, y, r, c, g, h}], rot: [rótulos] }:
   r es el radio del cuerpo, g la inclinación, h: 0 deja un punto solo (para plata o lugares) y saluda: true levanta la mano. */
const CABEZA = .7, CUELLO = .24, TORSO = 2.05; // en radios del cuerpo
const ROSA = [246,108,137], PAPEL = [245,243,240], NIEBLA = [143,179,209], VIOLETA = [166,149,242], VIOLETA_OSC = [91,69,192],
  APAGADO = [86,107,129], ROSA_OSC = [176,38,76], ABISMO = [1,52,64], CELESTE = [120,150,172];
const quieto = matchMedia('(prefers-reduced-motion: reduce)');
const suave = u => u < .5 ? 8 * u ** 4 : 1 - (-2 * u + 2) ** 4 / 2;
const caida = u => u < .72 ? (u / .72) ** 2 : 1 - .07 * (1 - ((u - .86) / .14) ** 2); // cae y rebota apenas

class Puntos {
  /* zona: sección que ocupa el lienzo. marco: caja donde va la figura. fijos: cuántos puntos del final conservan su lugar */
  constructor({ lienzo, zona, marco, n, fijos = 0, reposo = APAGADO, semilla = 1711 }) {
    Object.assign(this, { lienzo, zona, marco, n, fijos, reposo, ctx: lienzo.getContext('2d'), W: 0, H: 0, m: null, rotulos: [], cuadro: 0, visible: false, raton: null, figura: null, paso: 0 });
    let s = semilla; const azar = this.azar = () => (s = s * 16807 % 2147483647) / 2147483647;
    this.p = Array.from({ length: n }, () => ({ x: 0, y: 0, r: 0, g: 0, h: 1, c: [...reposo], dx: 0, dy: 0, vx: 0, vy: 0, a: azar(), b: azar(), i: 0, t: null }));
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
    for (const q of this.p) { q.x = this.azar() * this.W; q.y = this.azar() * this.H; q.r = 1.5 + q.a * 1.5; q.c = [...(q.b > .97 ? ROSA : this.reposo)]; }
  }
  /* Sale siempre desde donde está cada punto, así que se puede interrumpir en cualquier momento */
  ir(figura, paso = 1, salto = quieto.matches) {
    const { t, rot = [] } = figura(this.m, paso), ahora = performance.now(), mismo = figura === this.figura && this.p[0].t, libres = this.n - this.fijos, { p, m } = this;
    // Los puntos que sobran se esconden detrás de otro
    for (let i = 0, k = t.length - this.fijos; t.length < this.n; i++) t.splice(k, 0, { ...t[i % k], r: 0 });
    if (!mismo) {
      const o = [...Array(libres).keys()], de = [...o].sort((a, b) => p[a].x - p[b].x || a - b), a = [...o].sort((q, r) => t[q].x - t[r].x || t[q].y - t[r].y);
      de.forEach((i, j) => p[i].i = a[j]);
      for (let i = libres; i < this.n; i++) p[i].i = i;
    }
    for (const q of p) {
      const d = t[q.i], u = (d.x - m.x) / m.w;
      q.o = { x: q.x, y: q.y, r: q.r, g: q.g, h: q.h, c: [...q.c] }; q.t = d; q.f = d.cae && mismo ? caida : suave;
      q.t0 = ahora + (mismo ? (d.cae ? q.a * 420 : u * 260) : u * 300 + q.a * 160);
      q.dur = salto ? 0 : mismo ? (d.cae ? 760 : 900) : 1050 + q.b * 250;
      q.arco = mismo ? 0 : (q.b - .5) * .35;
      if (salto) { q.x = d.x; q.y = d.y; q.r = d.r; q.g = d.g || 0; q.h = d.h ?? 1; q.c = [...d.c]; q.t0 = 0; }
    }
    const viejos = new Set(this.rotulos.filter(r => r.o > .5).map(r => r.s));
    this.rotulos = rot.map(r => ({ ...r, o: salto || (mismo && viejos.has(r.s)) ? 1 : 0, t0: ahora + (mismo ? 520 : 900) }));
    this.figura = figura; this.paso = paso; this.pedir();
  }
  /* Cabeza, cuerpo y, si saluda, el brazo. Con h = 0 queda un círculo */
  persona(q, ahora) {
    const { ctx } = this, { r, h } = q, alto = r * (2 + (TORSO - 2) * h), pie = r * (1 - .62 * h), sube = r * (CABEZA * 2 + CUELLO) * h;
    const x = q.x + q.dx, y = q.y + q.dy, g = q.g + q.dx * .012 * h; // se inclina cuando el cursor la empuja
    let vivo = false;
    ctx.save(); ctx.translate(x, y); if (g) ctx.rotate(g);
    const top = (sube - alto) / 2; // hombros
    ctx.beginPath(); ctx.roundRect(-r, top, 2 * r, alto, [r, r, pie, pie]); ctx.fill();
    if (h > .02) { ctx.beginPath(); ctx.arc(0, top - r * (CUELLO + CABEZA) * h + r * CABEZA * (1 - h), r * CABEZA, 0, 7); ctx.fill(); }
    if (q.t?.saluda && h > .5) {
      const t = quieto.matches ? 9e9 : ahora - q.t0 - q.dur, a = suave(Math.min(1, Math.max(0, t / 520)));
      const ola = t > 520 && t < 2320 ? Math.sin((t - 520) / 1800 * Math.PI * 6) * .2 * (1 - (t - 520) / 1800) : 0;
      if (t < 2320) vivo = true;
      const an = 2.75 - 2.3 * a + ola, hx = r * .72, hy = top + r * .72, l = r * 1.75;
      if (a > 0) {
        ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = r * .5; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + Math.sin(an) * l, hy - Math.cos(an) * l); ctx.stroke();
      }
    }
    ctx.restore();
    return vivo;
  }
  pedir() { if (!this.cuadro && this.visible) this.cuadro = requestAnimationFrame(this.dibujar); }
  dibujar(ahora) {
    const { ctx, raton } = this; let vivo = false;
    this.cuadro = 0;
    ctx.clearRect(0, 0, this.W, this.H);
    for (const q of this.p) {
      if (q.t) {
        const u = q.dur ? Math.min(1, Math.max(0, (ahora - q.t0) / q.dur)) : 1, e = q.f(u), o = q.o, d = q.t;
        if (u < 1) vivo = true;
        const ex = d.x - o.x, ey = d.y - o.y, h = Math.sin(Math.PI * e) * q.arco;
        q.x = o.x + ex * e - ey * h; q.y = o.y + ey * e + ex * h; q.r = o.r + (d.r - o.r) * e;
        const viaja = Math.min(1, Math.hypot(ex, ey) / 40), dh = d.h ?? 1;
        q.g = o.g + ((d.g || 0) - o.g) * e; q.h = (o.h + (dh - o.h) * e) * (1 - Math.sin(Math.PI * e) * viaja);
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
      if (q.r < .1) continue;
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
