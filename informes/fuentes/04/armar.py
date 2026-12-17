"""Arma el informe N° 04 de Posdata: oferta y demanda de lotes en Mercedes.

Uso (desde esta carpeta):
    python armar.py            # escribe ../../04.html
    python armar.py salida.html

Orden: cabecera · Parte 1 oferta (secciones del tablero de precios, oferta/) · Parte 2 demanda
(simulador, rasgos, atrasos) · Parte 3 oferta y demanda juntas · método · P.D.
Las cifras {{clave}} se completan con oferta/valores_tablero.py desde oferta/datos_tablero.json.
"""
import json, re, sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
P, OF = AQUI / "piezas", AQUI / "oferta"
sys.path.insert(0, str(OF))
from valores_tablero import valores  # noqa: E402

PARTE = '<div class="parte"><div class="wrap"><b>Parte {n}</b><span>{t}</span></div></div>\n'


def leer(p):
    return Path(p).read_text(encoding="utf-8")


def armar(salida):
    T = json.loads(leer(OF / "datos_tablero.json"))
    v = valores(T)
    of = leer(OF / "cuerpo.html")
    a = of.index("</header>") + len("</header>")
    b = of.index('<section class="band"><div class="wrap">\n<div class="fighead"><div><p class="q">¿Cómo se hizo?')
    oferta = of[a:b].strip() + "\n"
    cuerpo = (leer(P / "cabecera.html") + PARTE.format(n=1, t="La oferta: cuánto vale la tierra") + oferta
              + PARTE.format(n=2, t="La demanda: quién puede pagar") + leer(P / "demanda.html")
              + leer(P / "puente.html") + leer(P / "metodo_demanda.html") + leer(P / "cierre.html"))
    cuerpo = re.sub(r"\{\{(\w+)\}\}", lambda m: str(v[m.group(1)]), cuerpo)
    D = {"hogares": json.loads(leer(AQUI / "datos/hogares.json")), "cuadros": json.loads(leer(AQUI / "datos/cuadros.json")),
         "puente": json.loads(leer(AQUI / "datos/puente.json"))}
    html = (leer(P / "cabeza.html") + cuerpo
            + "<script>window.DATOS=" + json.dumps(T, ensure_ascii=False) + ";</script>\n<script>" + leer(OF / "graficos.js") + "</script>\n"
            + '<script type="application/json" id="data">\n' + json.dumps(D, separators=(",", ":"), ensure_ascii=True)
            + "</script><script>\n" + leer(P / "graficos.js") + "\n</script></body></html>\n")
    Path(salida).write_text(html, encoding="utf-8")
    faltan = re.findall(r"\{\{\w+\}\}", html)
    return f"{salida}" + (f" — sin completar: {faltan}" if faltan else "")


if __name__ == "__main__":
    destino = sys.argv[1] if len(sys.argv) > 1 else str(AQUI.parent.parent / f"{AQUI.name}.html")
    print("Escrito:", armar(destino))
