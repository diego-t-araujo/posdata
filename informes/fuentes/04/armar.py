"""Arma el informe N° 04 de Posdata: (oferta y demanda de lotes en Mercedes): informe largo con un tablero de una pantalla en el medio.

Uso (desde esta carpeta):
    python armar.py            # escribe ../../04.html
    python armar.py salida.html

Orden: cabecera · secciones de oferta (oferta/cuerpo.html, del tablero de precios) · tablero
(v3/tablero.html: pestañas oferta, demanda, requisitos y atrasos, oferta y demanda) · relato de la
demanda y el cruce · método · P.D. Las cifras {{clave}} se completan con
oferta/valores_tablero.py desde oferta/datos_tablero.json.
"""
import json, re, sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
V, OF = AQUI / "v3", AQUI / "oferta"
sys.path.insert(0, str(OF))
from valores_tablero import valores  # noqa: E402


def leer(p):
    return Path(p).read_text(encoding="utf-8")


def armar(salida):
    T = json.loads(leer(OF / "datos_tablero.json"))
    v = valores(T)
    of = leer(OF / "cuerpo.html")
    i = of.index("</header>") + len("</header>")
    j = of.index('<section class="band"><div class="wrap">\n<div class="fighead"><div><p class="q">¿Cómo se hizo?')
    cuerpo = (leer(V / "cabecera.html") + of[i:j] + leer(V / "tablero.html") + leer(V / "relato.html")
              + leer(V / "metodo.html") + leer(V / "cierre.html"))
    cuerpo = re.sub(r"\{\{(\w+)\}\}", lambda m: str(v[m.group(1)]), cuerpo)
    D = {"hogares": json.loads(leer(AQUI / "datos/hogares.json")), "cuadros": json.loads(leer(AQUI / "datos/cuadros.json")),
         "puente": json.loads(leer(AQUI / "datos/puente.json"))}
    html = (leer(V / "cabeza.html") + cuerpo
            + "<script>window.DATOS=" + json.dumps(T, ensure_ascii=False) + ";</script>\n<script>" + leer(OF / "graficos.js") + "</script>\n"
            + '<script type="application/json" id="data">\n' + json.dumps(D, separators=(",", ":"), ensure_ascii=True)
            + "</script><script>\n" + leer(V / "app.js") + "\n</script></body></html>\n")
    Path(salida).write_text(html, encoding="utf-8")
    faltan = re.findall(r"\{\{\w+\}\}", html)
    return f"{salida}" + (f" — sin completar: {faltan}" if faltan else "")


if __name__ == "__main__":
    destino = sys.argv[1] if len(sys.argv) > 1 else str(AQUI.parent.parent / f"{AQUI.name}.html")
    print("Escrito:", armar(destino))
