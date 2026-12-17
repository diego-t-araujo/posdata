"""Arma el tablero "Cuánto vale la tierra en Mercedes" en un solo HTML con la identidad de Posdata:.

Uso (desde esta carpeta):
    python armar.py                 # escribe mercedes.html
    python armar.py salida.html

Lee datos_tablero.json (agregados por tramo y zona, aportes del modelo y escalera de acceso;
lo genera analisis/tablero/datos_tablero.py) y une piezas/cabeza.html + estilos_posdata.css +
cuerpo.html + graficos.js. Las cifras del texto se completan desde el JSON ({{clave}}).
"""
import json, re, sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
P = AQUI / "piezas"
FECHA = "14/12/2026"


def miles(v):
    return f"{v:,.0f}".replace(",", ".")


def valores(D):
    k, z = D["kpi"], {x["z"]: x for x in D["zonas"]}
    e = D["esc"]
    v = dict(fecha=FECHA, n=k["n"], terrenos=k["terrenos"], campos=k["campos"], activos=k["activos"], bajas=k["bajas"],
             chicos_med=k["chicos_med"], chicos_precio=miles(k["chicos_precio"]), chicos_n=k["chicos_n"],
             r2=str(k["r2"]).replace(".", ","), r2pct=round(k["r2"] * 100), share_acc=k["share_acc"],
             t1=round(D["tramos"][0]["med"]),
             p300_pa=miles(z["Primer anillo"]["p300"]), p300_es=miles(z["Expansión Sur"]["p300"]),
             p300_eo=miles(z["Expansión Oeste"]["p300"]), p300_eo_k=miles(z["Expansión Oeste"]["p300"]),
             ef_n=D["ef"]["n"], ef_serv=D["ef"]["serv10"], ef_par=D["ef"]["parada"],
             otros_fin=D["otros"]["fin"], otros_viv=D["otros"]["viv"],
             e0=round(e[0]["r2"] * 100), e1=round(e[1]["r2"] * 100), e2=round(e[2]["r2"] * 100), e3=round(e[3]["r2"] * 100))
    sig = lambda x: f"+{x}" if x > 0 else f"{x}".replace("-", "−")
    v["ef_cc"], v["ef_ee"] = z["Casco central"]["efecto"], z["Expansión Este"]["efecto"]
    v["otros_fin"] = sig(D["otros"]["fin"])
    for clave, nombre in [("es", "Expansión Sur"),
("eo", "Expansión Oeste"), ("pe", "Periurbano"), ("ol", "Otras localidades")]:
        v["ef_" + clave] = sig(z[nombre]["efecto"])
    return v


def armar(salida):
    D = json.loads((AQUI / "datos_tablero.json").read_text(encoding="utf-8"))
    html = (P / "cabeza.html").read_text(encoding="utf-8").replace(
        "/*__CSS_POSDATA__*/", (P / "estilos_posdata.css").read_text(encoding="utf-8"))
    cuerpo = (P / "cuerpo.html").read_text(encoding="utf-8")
    v = valores(D)
    cuerpo = re.sub(r"\{\{(\w+)\}\}", lambda m: str(v[m.group(1)]), cuerpo)
    js = (P / "graficos.js").read_text(encoding="utf-8")
    html += cuerpo + "<script>window.DATOS=" + json.dumps(D, ensure_ascii=False) + ";</script>\n<script>" + js + "</script>\n</body></html>\n"
    Path(salida).write_text(html, encoding="utf-8")
    faltan = re.findall(r"\{\{\w+\}\}", html)
    print(f"escrito {salida}" + (f" — sin completar: {faltan}" if faltan else ""))


if __name__ == "__main__":
    armar(sys.argv[1] if len(sys.argv) > 1 else AQUI / "mercedes.html")
