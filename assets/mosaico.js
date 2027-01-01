/* Color y mosaico de los tableros (N° 01, N° 02 y modelo predictivo). Los estilos están en informe.css. */
const Mos = (() => {
  /* del gris neutro al coral si baja y al azul si sube; t va de −1 a 1 */
  const BAJA = [[236, 232, 226], [246, 108, 137], [150, 24, 58]], SUBE = [[236, 232, 226], [126, 168, 202], [1, 52, 64]];
  const rgb = t => { const P = t < 0 ? BAJA : SUBE, x = Math.min(1, Math.abs(t)) * 2, i = Math.min(1, Math.floor(x)), u = x - i; return P[i].map((c, k) => Math.round(c + (P[i + 1][k] - c) * u)); };
  const color = t => `rgb(${rgb(t)})`;
  const tinta = t => { const [r, g, b] = rgb(t).map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b > .2 ? '#013440' : '#fff'; };
  /* el tope de la escala deja afuera solo al 15% más extremo */
  const tope = v => { const o = v.map(Math.abs).sort((a, b) => a - b), q = o[Math.floor(o.length * .85)]; return [2, 5, 10, 15, 20, 30, 50].find(x => x >= q) || 80; };
  const barra = (...ts) => `linear-gradient(90deg,${ts.map(color)})`;
  /* rectángulos de área proporcional a v, lo más cuadrados que se pueda */
  const cuadrar = (it, x, y, w, h) => { const out = [], S = it.reduce((s, i) => s + i.v, 0); it = it.map(i => ({ ...i, a: i.v / S * w * h }));
    while (it.length) { const c = Math.min(w, h), peor = f => { const l = f.reduce((q, i) => q + i.a, 0) / c; return Math.max(...f.map(i => Math.max(l * l / i.a, i.a / (l * l)))); }; let n = 1; while (n < it.length && peor(it.slice(0, n + 1)) <= peor(it.slice(0, n))) n++;
      const f = it.splice(0, n), l = f.reduce((q, i) => q + i.a, 0) / c; let p = 0; f.forEach(i => { const k = i.a / l; out.push(w >= h ? { ...i, x, y: y + p, w: l, h: k } : { ...i, x: x + p, y, w: k, h: l }); p += k; }); if (w >= h) { x += l; w -= l; } else { y += l; h -= l; } } return out; };
  /* piezas: [{k: nombre, v: tamaño, t: color de −1 a 1, nu: cifra, pu: aclaración, corto}]. Las que ya estaban se mueven a su lugar nuevo */
  const pintar = (box, piezas) => { const W = box.clientWidth, H = box.clientHeight; if (!W) return;
    if (!box.querySelector('.tip')) box.insertAdjacentHTML('beforeend', '<div class="tip"></div>');
    const ya = new Map([...box.querySelectorAll('.tl2')].map(e => [e.dataset.s, e]));
    ya.forEach((e, k) => { if (!piezas.some(p => p.k === k)) e.remove(); });
    cuadrar(piezas.filter(p => p.v > 0).sort((a, b) => b.v - a.v), 0, 0, W, H).forEach(q => { let el = ya.get(q.k);
      if (!el || !el.isConnected) { el = document.createElement('div'); el.dataset.f = el.dataset.s = q.k; el.innerHTML = '<div><span class="no"></span><span><span class="nu"></span><span class="pu"></span></span></div>'; box.querySelector('.tip').before(el); }
      const d = el.firstChild, chico = q.w < 92 || q.h < 62;
      el.className = 'tl2 ' + (q.w < 34 || q.h < 20 ? 'xs nada' : q.w < 62 || q.h < 46 ? 'xs' : chico ? 's' : q.w < 130 || q.h < 88 ? 'm' : '');
      Object.assign(el.style, { left: q.x + 'px', top: q.y + 'px', width: q.w + 'px', height: q.h + 'px' });
      d.style.background = color(q.t); d.style.color = tinta(q.t); d.querySelector('.no').textContent = chico ? q.corto || q.k.split(/,| y /)[0] : q.k; d.querySelector('.nu').textContent = q.nu; d.querySelector('.pu').textContent = q.pu; }); };
  /* detalle al pasar o tocar: f(elemento) devuelve el HTML */
  const detalle = (box, sel, f) => { const tip = () => box.querySelector('.tip'), nada = () => { const t = tip(); if (t) t.style.display = 'none'; box.querySelectorAll('.on').forEach(x => x.classList.remove('on')); };
    const ver = ev => { const el = ev.target.closest(sel); if (!el) return nada(); box.querySelectorAll('.on').forEach(x => x !== el && x.classList.remove('on')); el.classList.add('on');
      const t = tip(); t.innerHTML = f(el); t.style.display = 'block'; const r = box.getBoundingClientRect(), w = t.offsetWidth, h = t.offsetHeight, x = ev.clientX - r.left, y = ev.clientY - r.top;
      t.style.left = (x + 14 + w > r.width ? Math.max(0, x - w - 14) : x + 14) + 'px'; t.style.top = (y + 14 + h > r.height ? Math.max(0, r.height - h) : y + 14) + 'px'; };
    box.addEventListener('pointermove', ver); box.addEventListener('pointerdown', ver); box.addEventListener('pointerleave', nada); };
  /* variaciones de las tarjetas: lo que baja en rojo y lo que sube en verde */
  const va = s => s.replace(/([+−])\d[\d.,]*(%| mil)?/g, (m, g) => `<b class="va ${g === '+' ? 'sube' : 'baja'}">${m}</b>`);
  return { color, tinta, tope, barra, cuadrar, pintar, detalle, va };
})();
