"""Arma el informe N° 04 de Posdata: (quién puede pagar un lote en Mercedes).

Uso (desde esta carpeta):
    python armar.py            # escribe ../../04.html
    python armar.py salida.html

Une cabeza.html + cuerpo.html + datos (hogares.json, cuadros.json) + graficos.js en un solo HTML.
Los datos salen del repositorio del estudio (analisis/demanda_solvente/exportar_simulador.py). Ver README.md.
"""
import json, sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent


def armar(salida):
    datos = {"hogares": json.loads((AQUI / "datos/hogares.json").read_text(encoding="utf-8")),
             "cuadros": json.loads((AQUI / "datos/cuadros.json").read_text(encoding="utf-8"))}
    p = AQUI / "piezas"
    html = (p / "cabeza.html").read_text(encoding="utf-8") + (p / "cuerpo.html").read_text(encoding="utf-8") \
        + '<script type="application/json" id="data">\n' + json.dumps(datos, separators=(",", ":"), ensure_ascii=True) \
        + "</script><script>\n" + (p / "graficos.js").read_text(encoding="utf-8") + "\n</script></body></html>\n"
    Path(salida).write_text(html, encoding="utf-8")
    return salida


if __name__ == "__main__":
    destino = sys.argv[1] if len(sys.argv) > 1 else str(AQUI.parent.parent / f"{AQUI.name}.html")
    print("Escrito:", armar(destino))
