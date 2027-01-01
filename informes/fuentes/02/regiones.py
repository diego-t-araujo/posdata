"""Calcula los sueldos medianos por región y por rama de actividad para la pestaña «Regiones y ramas».

Uso (desde esta carpeta):
    python regiones.py /tmp/eph        # baja las bases que falten a esa carpeta, controla y escribe datos/regiones.json

Fuente: microdatos de la EPH (INDEC), primer trimestre de cada año. Necesita pandas.
Mismo universo que el resto del informe: ocupados asalariados con ingreso en la ocupación principal, sin servicio doméstico
(PP04B1) ni planes de empleo (PP07E). Mediana ponderada con PONDIIO. Antes de escribir, controla que las medianas
nacionales por sector den lo mismo que datos/series.json; si no, se detiene.
"""
import io
import json
import sys
import urllib.request
import zipfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np
import pandas as pd

AQUI = Path(__file__).resolve().parent
SERIES = json.loads((AQUI / "datos" / "series.json").read_text(encoding="utf-8"))
ANIOS = SERIES["anios"]
URL = "https://www.indec.gob.ar/ftp/cuadros/menusuperior/eph/EPH_usu_{}_Trim_{}_txt.zip"
MINIMO = 100  # casos por año para mostrar una rama
COLUMNAS = ["REGION", "ESTADO", "CAT_OCUP", "PP04A", "PP04B_COD", "PP04B1", "PP07E", "PP07H", "P21", "PONDIIO", "PONDERA"]
REGIONES = {1: "Gran Buenos Aires", 40: "NOA", 41: "NEA", 42: "Cuyo", 43: "Pampeana", 44: "Patagonia"}
RAMAS = [(10, 33, "Industria"), (40, 43, "Construcción"), (45, 48, "Comercio"), (49, 53, "Transporte"), (55, 56, "Hoteles y restaurantes"),
         (58, 63, "Información y comunicaciones"), (64, 66, "Finanzas"), (68, 82, "Servicios a empresas"), (84, 84, "Administración pública"),
         (85, 85, "Enseñanza"), (86, 88, "Salud"), (90, 96, "Otros servicios")]


def leer(carpeta, anio):
    archivo = carpeta / f"{anio}.zip"
    if not archivo.exists():
        for trimestre in ("1", "1er"):
            datos = urllib.request.urlopen(URL.format(trimestre, anio), timeout=120).read()
            if zipfile.is_zipfile(io.BytesIO(datos)):
                archivo.write_bytes(datos)
                break
        else:
            sys.exit(f"No se pudo bajar la base de {anio}.")
    with zipfile.ZipFile(archivo) as z:
        nombre = next(n for n in z.namelist() if "individual" in n.lower())
        with z.open(nombre) as f:
            d = pd.read_csv(f, sep=";", encoding="latin1", decimal=",", low_memory=False, usecols=lambda c: c.strip('"').upper() in COLUMNAS)
    d.columns = [c.strip('"').upper() for c in d.columns]
    d = d.apply(pd.to_numeric, errors="coerce")
    d = d[(d.ESTADO == 1) & (d.CAT_OCUP == 3) & (d.P21 > 0) & (d.PP04B1 != 1) & (d.PP07E != 1)].copy()
    d["sector"] = np.select([d.PP04A == 1, (d.PP04A == 2) & (d.PP07H == 1), (d.PP04A == 2) & (d.PP07H == 2)], ["p", "f", "i"], "")
    d["region"] = d.REGION.map(REGIONES)
    division = d.PP04B_COD.where(d.PP04B_COD < 100, d.PP04B_COD // 100)
    d["rama"] = "Otras ramas"
    for desde, hasta, nombre in RAMAS:
        d.loc[division.between(desde, hasta), "rama"] = nombre
    return d[d.sector != ""]


def mediana(d):
    o = d.sort_values("P21", kind="stable")
    c = o.PONDIIO.cumsum().to_numpy()
    return float(o.P21.iloc[int(np.searchsorted(c, c[-1] / 2))])


def main(carpeta):
    carpeta.mkdir(parents=True, exist_ok=True)
    with ThreadPoolExecutor(5) as ex:
        bases = list(ex.map(lambda a: leer(carpeta, a), ANIOS))
    # pesos de comienzos de 2026: el mismo deflactor que las series publicadas
    precios = [SERIES["med"]["f"][i] / mediana(b[b.sector == "f"]) for i, b in enumerate(bases)]
    for s in "pfi":
        for i, b in enumerate(bases):
            v, p = mediana(b[b.sector == s]) * precios[i], SERIES["med"][s][i]
            if abs(v / p - 1) > .002:
                sys.exit(f"No se escribió nada. La mediana de {ANIOS[i]}, sector {s}, da {v:,.0f} y la publicada es {p:,.0f}.")
    salida = {"pais": {}, "reg": {}, "ramas": {}}
    for s in "tpfi":
        de = [b if s == "t" else b[b.sector == s] for b in bases]
        real = lambda d, i: round(mediana(d) * precios[i])
        salida["pais"][s] = [real(d, i) for i, d in enumerate(de)]
        salida["reg"][s] = {r: [real(d[d.region == r], i) for i, d in enumerate(de)] for r in REGIONES.values()}
        casos = {n: min((d.rama == n).sum() for d in de) for *_, n in RAMAS}
        ven = [n for *_, n in RAMAS if casos[n] >= MINIMO]
        miles = lambda m, d: round(d.PONDERA[m].sum() / 1000)
        salida["ramas"][s] = {n: {"v": [real(d[d.rama == n], i) for i, d in enumerate(de)], "o": [miles(d.rama == n, d) for d in de]} for n in ven}
        salida["ramas"][s]["Otras ramas"] = {"v": None, "o": [miles(~d.rama.isin(ven), d) for d in de]}
        print(s, "casos mínimos por región:", min((d.region == r).sum() for d in de for r in REGIONES.values()), "· ramas:", ", ".join(ven))
    (AQUI / "datos" / "regiones.json").write_text(json.dumps(salida, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main(Path(sys.argv[1] if len(sys.argv) > 1 else "/tmp/eph"))
