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

PARTE = '<div class="parte"><div class="wrap"><span>{t}</span><p>{x}</p></div></div>\n'


def leer(p):
    return Path(p).read_text(encoding="utf-8")


def armar(salida):
    T = json.loads(leer(OF / "datos_tablero.json"))
    v = valores(T)
    of = leer(OF / "cuerpo.html")
    a = of.index("</header>") + len("</header>")
    b = of.index('<section class="band"><div class="wrap">\n<div class="fighead"><div><p class="q">¿Cómo se hizo?')
    oferta = of[a:b].strip() + "\n"
    k0 = of.index('<div class="kpis">'); k1 = of.index("</div></div></header>")
    kpis_of = of[k0:k1] + "</div>"
    cuerpo = (leer(P / "cabecera.html") + leer(P / "pestanas.html")
              + '<div class="vista" id="v-oferta">' + PARTE.format(t="Cuánto vale la tierra", x="Precios pedidos en tres portales, por tamaño, zona y acceso a servicios.")
              + '<div class="band" style="padding-top:0;padding-bottom:0"><div class="wrap">' + kpis_of + "</div></div>" + oferta + "</div>"
              + '<div class="vista" id="v-demanda" hidden>' + PARTE.format(t="Quién puede pagar un lote", x="Ingresos estimados por radio censal y un simulador del plan de pagos.") + leer(P / "demanda.html") + "</div>"
              + '<div class="vista" id="v-cruce" hidden>' + PARTE.format(t="A qué precio cuadran oferta y demanda", x="La demanda solvente al precio de mercado de cada zona, con los controles del simulador.") + leer(P / "puente.html") + "</div>"
              + '<div class="vista" id="v-metodo" hidden>' + leer(P / "metodo_demanda.html") + "</div>"
              + leer(P / "cierre.html"))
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
