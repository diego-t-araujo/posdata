"""Arma el informe N° 01 de Posdata: a partir de los datos y las piezas.

Uso (desde esta carpeta):
    python armar.py            # escribe ../../<nombre de esta carpeta>.html (acá, 01.html)
    python armar.py salida.html
    python armar.py --igual    # escribe aunque alguna afirmación del texto ya no se cumpla (solo para mirar)

Qué hace:
1. Lee los CSV de datos/ (IPC, empleo SIPA, remuneración SIPA, SMVM y canastas).
2. Calcula las series que usan los gráficos (salario real, variaciones interanuales,
   índices de empleo, brecha promedio/mediana, SMVM real y canastas) y las guarda
   como JSON dentro de la página.
3. Une cabeza.html + cuerpo.html + datos + graficos.js en un solo HTML.

4. Reemplaza cada {{clave}} de las piezas por la cifra que calcula textos.py, y controla que lo que
   dicen los títulos y los análisis siga siendo cierto. Si no, avisa qué frase falla y no escribe nada.
5. Al armar 01.html, también escribe la metodología y, en la página de inicio, la fecha del informe
   y el dato de la animación de portada.

Requiere pandas.
"""
import json
import re
import sys
from pathlib import Path

import pandas as pd

import textos

AQUI = Path(__file__).resolve().parent
DATOS = AQUI / "datos"
PIEZAS = AQUI / "piezas"
INFORMES = AQUI.parent.parent
ANIMACION = """<script src="../assets/puntos.js"></script><script src="../assets/figuras.js"></script><script src="../assets/informe.js"></script><script src="../assets/tablero.js"></script><script src="../assets/mosaico.js"></script><script src="../assets/recorrido.js"></script>
"""

# Parámetros del informe. MES_PRECIOS es el último mes con salario: lo cambia actualizar.py --fijar-mes.
MES_PRECIOS = "2026-09-01"   # los salarios reales se expresan en pesos de este mes
BASE_EMPLEO = "2023-11-01"   # índice de empleo = 100 en este mes
INICIO_EMPLEO = "2017-01-01" # primer mes de las series de empleo

TIPOS = {
    "Empleo asalariado en el sector privado": "priv",
    "Empleo asalariado en el sector público": "pub",
    "Empleo en casas particulares": "casas",
    "Trabajo Independientes Monotributo": "mono",
    "Trabajo Independientes Autónomos": "auto",
    "Trabajo Independientes Monotributo Social": "monosoc",
    "Total": "total",
}


def leer():
    ipc = pd.read_csv(DATOS / "ipc.csv", parse_dates=["fecha"]).set_index("fecha").sort_index()
    emp = pd.read_csv(DATOS / "emp.csv", parse_dates=["fecha"])
    rem = pd.read_csv(DATOS / "rem.csv", parse_dates=["fecha"])
    smvm = pd.read_csv(DATOS / "smvm.csv", parse_dates=["fecha"]).set_index("fecha")["smvm"]
    can = pd.read_csv(DATOS / "canastas.csv", parse_dates=["fecha"]).set_index("fecha")
    return ipc, emp, rem, smvm, can


def series(ipc, emp, rem, smvm, can):
    r = rem.pivot(index="fecha", columns="medida", values="corr").sort_index()
    r.columns = ["med", "prom"]  # Remuneración mediana, Remuneración promedio
    base = ipc.ipc.loc[MES_PRECIOS]
    f = base / ipc.ipc.reindex(r.index)
    real = r.mul(f, axis=0)
    ia = real.pct_change(12) * 100
    ratio = r.prom / r.med

    e = emp.pivot(index="fecha", columns="tipo", values="cant").sort_index()
    e = e.loc[INICIO_EMPLEO:].rename(columns=TIPOS)
    b = e.loc[BASE_EMPLEO]

    sm = smvm.reindex(r.index)
    out = {
        "emp": {
            "d": [d.strftime("%Y-%m") for d in e.index],
            **{k: [round(v, 3) for v in e[k]] for k in TIPOS.values()},
            **{k + "_i": [round(v, 2) for v in (e[k] / b[k] * 100)] for k in ["priv", "pub", "casas", "mono", "auto"]},
        },
        "rem": {
            "d": [d.strftime("%Y-%m") for d in real.index],
            "med": [round(v) for v in real.med],
            "prom": [round(v) for v in real.prom],
            "med_n": [round(v) for v in r.med],
            "prom_n": [round(v) for v in r.prom],
            "med_ia": [None if pd.isna(v) else round(v, 1) for v in ia.med],
            "prom_ia": [None if pd.isna(v) else round(v, 1) for v in ia.prom],
            "ratio": [round(v, 3) for v in ratio],
            "smvm": [round(v) for v in sm * f],
            "smvm_n": [int(v) for v in sm],
            "cba": [round(v, 2) for v in can.cba_ae.reindex(r.index)],
            "cbt": [round(v, 2) for v in can.cbt_ae.reindex(r.index)],
        },
    }
    return out


def desgloses(meses):
    """Empleo privado por rama y por provincia, en miles y sin estacionalidad, en los mismos meses que el resto del empleo."""
    salida = {}
    for clave, archivo in (("ramas", "ramas.csv"), ("prov", "provincias.csv")):
        t = pd.read_csv(DATOS / archivo, parse_dates=["fecha"]).set_index("fecha").sort_index()
        if [d.strftime("%Y-%m") for d in t.index] != meses:
            sys.exit(f"No se escribió nada. {archivo} no tiene los mismos meses que emp.csv: corré actualizar.py con la planilla de SIPA.")
        salida[clave] = {c: [round(v, 2) for v in t[c]] for c in t}
    return salida


def flujos(eil):
    """Entradas y salidas de trabajadores cada 100 (EIL), promedio de 12 meses para sacar la estacionalidad."""
    s = pd.DataFrame(eil["serie"], index=["m", "a", "entra", "sale"]).T.sort_index().rolling(12).mean().dropna()
    return {"d": list(s.index), "entra": [round(v, 3) for v in s.entra], "sale": [round(v, 3) for v in s.sale]}


def completar(texto, c):
    faltan = sorted(set(re.findall(r"{{(\w+)}}", texto)) - set(c))
    if faltan:
        sys.exit(f"No se escribió nada. Las piezas piden cifras que textos.py no calcula: {', '.join(faltan)}")
    return re.sub(r"{{(\w+)}}", lambda m: c[m[1]], texto)


def dato_portada(rem, mes, asal, mono):
    """Datos de la página de inicio: salario mediano y promedio reales (mediano de ago-2017 = 100, sin los meses de aguinaldo)
    y cambio de asalariados y monotributistas desde nov-2023, en miles."""
    s = [v for d, v in zip(rem["d"], rem["med"]) if d >= "2017-08" and d[5:] not in ("06", "12")]
    p = [v for d, v in zip(rem["d"], rem["prom"]) if d >= "2017-08" and d[5:] not in ("06", "12")]
    cae, cae_prom = round(100 - s[-1] / s[0] * 100), round(100 - p[-1] / p[0] * 100)
    if asal >= 0 or mono <= 0:
        sys.exit("No se escribió nada. Ya no hay menos asalariados y más monotributistas que en nov-2023: reescribí la nota del N° 01 en index.html.")
    if cae <= 0:
        sys.exit("No se escribió nada. El salario ya no está por debajo de agosto de 2017: reescribí la escena y el remate del N° 01 en index.html y assets/inicio.js.")
    return {"mes": mes[0].upper() + mes[1:], "cae": cae, "asal": round(-asal), "mono": round(mono), "cae_prom": cae_prom, "mediana": [round(v / s[0] * 100, 1) for v in s], "promedio": [round(v / s[0] * 100, 1) for v in p]}


def armar(salida=None, igual=False):
    tablas = leer()
    eil = json.loads((DATOS / "eil.json").read_text(encoding="utf-8"))
    datos = series(*tablas)
    v = textos.calcular(*tablas, eil)
    if f"{v['mes']:%Y-%m-%d}" != MES_PRECIOS:
        sys.exit(f"No se escribió nada. MES_PRECIOS es {MES_PRECIOS} y los sueldos llegan a {v['mes']:%Y-%m-%d}.")
    caidas = [t for t, vale in textos.afirmaciones(v) if not vale]
    if caidas:
        print("Estas afirmaciones del texto ya no se cumplen:", *caidas, sep="\n  - ")
        if not igual:
            sys.exit("No se escribió nada. Reescribí esas frases en piezas/cuerpo.html y ajustá textos.py.")
    c = textos.cifras(v)
    datos["mes"], datos["eil"] = c["mes"], textos.para_graficos(eil)
    datos["cubre"] = round(v["cob"])
    datos.update(desgloses(datos["emp"]["d"]), mapa=json.loads((DATOS / "mapa_provincias.json").read_text(encoding="utf-8")), flujos=flujos(eil))
    pieza = lambda nombre: (PIEZAS / nombre).read_text(encoding="utf-8")
    portada = dato_portada(datos["rem"], c["mes"], v["asal"], v["mono"])
    html = (
        completar(pieza("cabeza.html") + pieza("cuerpo.html"), c)
        + ANIMACION
        + '<script type="application/json" id="data">\n'
        + json.dumps(datos, separators=(",", ":"), ensure_ascii=True)
        + "</script><script>\n"
        + pieza("graficos.js")
        + "\n</script></body></html>\n"
    )
    destino = Path(salida) if salida else INFORMES / f"{AQUI.name}.html"
    destino.write_text(html, encoding="utf-8")
    if not salida:
        (INFORMES / "metodologia-empleo-y-salario.md").write_text(completar(pieza("metodologia.md"), c), encoding="utf-8")
        inicio = INFORMES.parent / "index.html"
        texto, cambios = re.subn(r'(data-figura="salario">.*?<span class="fecha">)[^<]*', rf"\g<1>Datos a {c['mes']}", inicio.read_text(encoding="utf-8"), count=1, flags=re.S)
        if cambios != 1:
            sys.exit("No encontré la nota del informe de salario (data-figura=\"salario\") en index.html.")
        for patron, valor in [
            (r'(<script type="application/json" id="datos-01">)[^<]*', json.dumps(portada, separators=(",", ":"), ensure_ascii=False)),
            (r'(<span id="cae-01">)[^<]*', f"{portada['cae']}%"),
            (r'(<span id="asal-01">)[^<]*', str(portada["asal"])),
            (r'(<span id="mono-01">)[^<]*', str(portada["mono"])),
        ]:
            texto, cambios = re.subn(patron, lambda m: m[1] + valor, texto, count=1)
            if cambios != 1:
                sys.exit("No encontré el dato del N° 01 en la portada (index.html).")
        inicio.write_text(texto, encoding="utf-8")
    return destino


if __name__ == "__main__":
    args = sys.argv[1:]
    igual = "--igual" in args
    args = [a for a in args if a != "--igual"]
    print("Escrito:", armar(args[0] if args else None, igual))
