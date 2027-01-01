"""Arma el informe técnico de Posdata "Estudio de mercado de vivienda" (oferta y demanda de lotes en Mercedes): informe largo con un tablero de una pantalla en el medio.

Uso (desde esta carpeta):
    python armar.py            # escribe ../../../tecnica/estudio-mercado-vivienda.html
    python armar.py salida.html

Orden: cabecera · tablero (v3/tablero.html: pestañas oferta, demanda, oferta y
demanda) · lectura (dos desplegables, precio y demanda) · enlace al documento metodológico · P.D. Las cifras {{clave}} se completan con
oferta/valores_tablero.py desde oferta/datos_tablero.json.
"""
import json, re, sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
V, OF = AQUI / "v3", AQUI / "oferta"
sys.path.insert(0, str(OF))
from valores_tablero import valores  # noqa: E402


ANIMACION = """<script src="../assets/puntos.js"></script><script src="../assets/figuras.js"></script><script src="../assets/informe.js"></script>
"""


def leer(p):
    return Path(p).read_text(encoding="utf-8")


SEC = re.compile(r'<section class="band"><div class="wrap">\n(.*?)\n?</div></section>', re.S)
QH = re.compile(r'<p class="q">(.*?)</p><h2([^>]*)>(.*?)</h2>', re.S)


def plegar(html):
    """Cada sección con pregunta queda como desplegable: se ve la pregunta y el título, el resto se abre."""
    def una(m):
        body = m.group(1)
        q = QH.search(body)
        if not q:
            return m.group(0)
        resto = body[:q.start()] + body[q.end():]
        resumen = (f'<summary><p class="q">{q.group(1)}</p><h2{q.group(2)}>{q.group(3)}</h2>'
                   '<span class="abrir" aria-hidden="true"><span class="a">Abrir</span><span class="c">Cerrar</span></span></summary>')
        return f'<section class="band plega"><div class="wrap">\n<details class="sec">{resumen}<div class="secb">{resto}</div></details>\n</div></section>'
    return SEC.sub(una, html)


def armar(salida):
    T = json.loads(leer(OF / "datos_tablero.json"))
    v = valores(T)
    cuerpo = (leer(V / "cabecera.html") + leer(V / "tablero.html")
              + plegar(leer(V / "lectura.html")) + leer(V / "metodo.html") + leer(V / "cierre.html"))
    cuerpo = re.sub(r"\{\{(\w+)\}\}", lambda m: str(v[m.group(1)]), cuerpo)
    D = {"hogares": json.loads(leer(AQUI / "datos/hogares.json")), "cuadros": json.loads(leer(AQUI / "datos/cuadros.json")),
         "puente": json.loads(leer(AQUI / "datos/puente.json"))}
    T["mapa"] = json.loads(leer(AQUI / "mapa/zonas.json"))
    html = (leer(V / "cabeza.html") + cuerpo
            + ANIMACION + "<script>window.DATOS=" + json.dumps(T, ensure_ascii=False) + ";</script>\n<script>" + leer(OF / "graficos.js") + "</script>\n"
            + '<script type="application/json" id="data">\n' + json.dumps(D, separators=(",", ":"), ensure_ascii=True)
            + "</script><script>\n" + leer(V / "app.js") + "\n</script></body></html>\n")
    Path(salida).write_text(html, encoding="utf-8")
    faltan = re.findall(r"\{\{\w+\}\}", html)
    return f"{salida}" + (f" — sin completar: {faltan}" if faltan else "")


if __name__ == "__main__":
    destino = sys.argv[1] if len(sys.argv) > 1 else str(AQUI.parent.parent.parent / "tecnica" / "estudio-mercado-vivienda.html")
    print("Escrito:", armar(destino))
