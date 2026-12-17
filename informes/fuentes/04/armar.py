"""Arma el informe N° 04 de Posdata: (oferta y demanda de lotes en Mercedes) en formato tablero.

Uso (desde esta carpeta):
    python armar.py            # escribe ../../04.html
    python armar.py salida.html

Une v2/cabeza.html + v2/cuerpo.html + datos + v2/app.js en un solo HTML. Pestañas: oferta, demanda,
requisitos y atrasos, oferta y demanda, método. Las cifras {{clave}} se completan con
oferta/valores_tablero.py desde oferta/datos_tablero.json.
"""
import json, re, sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
V, OF = AQUI / "v2", AQUI / "oferta"
sys.path.insert(0, str(OF))
from valores_tablero import valores  # noqa: E402


def leer(p):
    return Path(p).read_text(encoding="utf-8")


def armar(salida):
    T = json.loads(leer(OF / "datos_tablero.json"))
    v = valores(T)
    cuerpo = re.sub(r"\{\{(\w+)\}\}", lambda m: str(v[m.group(1)]), leer(V / "cuerpo.html"))
    D = {"hogares": json.loads(leer(AQUI / "datos/hogares.json")), "cuadros": json.loads(leer(AQUI / "datos/cuadros.json")),
         "puente": json.loads(leer(AQUI / "datos/puente.json"))}
    html = (leer(V / "cabeza.html") + cuerpo
            + "<script>window.DATOS=" + json.dumps(T, ensure_ascii=False) + ";</script>\n"
            + '<script type="application/json" id="data">\n' + json.dumps(D, separators=(",", ":"), ensure_ascii=True)
            + "</script><script>\n" + leer(V / "app.js") + "\n</script></body></html>\n")
    Path(salida).write_text(html, encoding="utf-8")
    faltan = re.findall(r"\{\{\w+\}\}", html)
    return f"{salida}" + (f" — sin completar: {faltan}" if faltan else "")


if __name__ == "__main__":
    destino = sys.argv[1] if len(sys.argv) > 1 else str(AQUI.parent.parent / f"{AQUI.name}.html")
    print("Escrito:", armar(destino))
