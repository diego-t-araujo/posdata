/* Formulario para recibir cada informe por mail. Va en la portada (.seguir) y al final de cada informe (.ps .pd).
   ACCION es la dirección del formulario de MailerLite. Mientras esté vacía, la web queda como estaba: no se muestra nada.
   SUSCRIBIR_PRUEBA (solo en las vistas previas) lo muestra sin mandar nada. */
{
  const ACCION = '', prueba = !!window.SUSCRIBIR_PRUEBA;
  const base = document.currentScript.src.replace(/[^/]*$/, '');
  const portada = document.querySelector('.informes .seguir'), cierre = document.querySelector('.ps .pd');
  if ((ACCION || prueba) && (portada || cierre)) {
    const css = document.createElement('link');
    css.rel = 'stylesheet'; css.href = base + 'suscribir.css'; document.head.append(css);

    const caja = document.createElement('div');
    caja.className = 'suscribir ' + (portada ? 'en-portada' : 'en-informe');
    caja.innerHTML = `
      <form novalidate>
        <label for="mail-suscribir">${portada ? 'Cuando sale uno nuevo, te lo mando por mail' : '¿Te mando el próximo por mail?'}</label>
        <div class="fila">
          <input id="mail-suscribir" name="fields[email]" type="email" autocomplete="email" inputmode="email" placeholder="tu@mail.com" aria-describedby="aviso-suscribir nota-suscribir" required>
          <button type="submit">Anotarme</button>
        </div>
        <p class="aviso" id="aviso-suscribir" role="alert"></p>
        <p class="nota" id="nota-suscribir">Uno por mes, y te das de baja cuando quieras. Tu mail lo uso solo para esto y lo guarda MailerLite.</p>
      </form>
      <div class="listo" role="status" tabindex="-1"></div>`;
    if (portada) { portada.before(caja); portada.firstChild.data = 'También los comparto '; }
    else cierre.after(caja);

    const form = caja.querySelector('form'), mail = form.querySelector('input'), boton = form.querySelector('button');
    const aviso = form.querySelector('.aviso'), listo = caja.querySelector('.listo');
    const error = t => { aviso.textContent = t; mail.toggleAttribute('aria-invalid', !!t); if (t) mail.focus(); };
    mail.addEventListener('input', () => aviso.textContent && error(''));

    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (boton.disabled) return;
      const dir = mail.value.trim();
      if (!dir) return error('Escribí tu mail.');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(dir)) return error('Revisá el mail: tiene que ser como nombre@sitio.com.');
      error(''); boton.disabled = true; boton.textContent = 'Anotando…';
      try {
        if (prueba) await new Promise(r => setTimeout(r, 600));
        else {
          const datos = new FormData();
          datos.set('fields[email]', dir); datos.set('ml-submit', '1'); datos.set('anticsrf', 'true');
          const r = await fetch(ACCION, { method: 'POST', body: datos });
          if (!r.ok || (await r.json()).success !== true) throw 0;
        }
        listo.innerHTML = '<span class="dp" aria-hidden="true"></span><p><b>Falta un paso.</b> <span></span></p>';
        listo.querySelector('p span').textContent = `Te mandé un mail a ${dir}: abrilo y confirmá. Si no lo ves, buscalo en spam.`;
        caja.classList.add('enviado'); listo.focus({ preventScroll: true });
      } catch {
        boton.disabled = false; boton.textContent = 'Anotarme';
        error('No se pudo anotar. Probá de nuevo en un rato.');
      }
    });
  }
}
