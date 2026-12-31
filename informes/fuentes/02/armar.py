"""Arma el informe N° 02 de Posdata: une las piezas y los datos en un solo HTML.

Uso (desde esta carpeta):
    python armar.py            # escribe ../../02.html
    python armar.py salida.html
"""
import json
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
PIEZAS = AQUI / "piezas"
ANIMACION = """<script src="../assets/puntos.js"></script><script src="../assets/figuras.js"></script><script src="../assets/informe.js"></script>
"""


def armar(salida):
    datos = json.loads((AQUI / "datos" / "series.json").read_text(encoding="utf-8"))
    pieza = lambda n: (PIEZAS / n).read_text(encoding="utf-8")
    html = (
        pieza("cabeza.html")
        + pieza("cuerpo.html")
        + ANIMACION
        + '<script type="application/json" id="data">\n'
        + json.dumps(datos, separators=(",", ":"))
        + "</script><script>\n"
        + pieza("graficos.js")
        + "</script></body></html>\n"
    )
    Path(salida).write_text(html, encoding="utf-8")
    return salida


if __name__ == "__main__":
    destino = sys.argv[1] if len(sys.argv) > 1 else str(AQUI.parent.parent / "02.html")
    print("Escrito:", armar(destino))
