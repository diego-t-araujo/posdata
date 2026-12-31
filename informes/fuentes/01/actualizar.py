"""Actualiza los datos del informe N° 01 de Posdata: con lo último publicado.

Uso (desde esta carpeta):
    python actualizar.py --api                      # IPC y canastas, desde la API del INDEC
    python actualizar.py --sipa planilla.xlsx       # empleo y sueldos, desde la planilla de SIPA
    python actualizar.py --base base_informes.csv   # IPC y canastas, desde la base ya descargada
    python actualizar.py --exportar base_01.csv     # junta todas las series en una tabla para BigQuery

Las opciones se pueden combinar. Con --probar muestra qué cambiaría y no escribe nada.
Con --fijar-mes pone en armar.py, como MES_PRECIOS, el último mes con sueldos.

La clave de la API se lee de la variable de entorno INDEC_API_TOKEN. No escribirla en el código.
Sin esa variable el pedido sale sin clave: sirve cuando la agrega el entorno donde corre Claude.

Control: antes de guardar, cada serie nueva se compara con la que ya está en datos/. Si los meses
en común no coinciden (salvo revisiones chicas), el programa se detiene y no guarda nada.

No cubre el salario mínimo (datos/smvm.csv) ni la EIL (piezas/graficos.js), que se cargan a mano.
Requiere pandas, requests y openpyxl.
"""
import argparse
import datetime as dt
import os
import re
import sys
import time
import unicodedata
from pathlib import Path

import pandas as pd

AQUI = Path(__file__).resolve().parent
DATOS = AQUI / "datos"
API = "https://api.indec.gob.ar/v1/"
DIC23 = pd.Timestamp("2023-12-01")
MESES = {m: i for i, m in enumerate("ene feb mar abr may jun jul ago sep oct nov dic".split(), 1)}

TIPOS = {
    "Empleo asalariado en el sector privado": "empleo.privado",
    "Empleo asalariado en el sector público": "empleo.publico",
    "Empleo en casas particulares": "empleo.casas_particulares",
    "Trabajo Independientes Autónomos": "empleo.autonomos",
    "Trabajo Independientes Monotributo": "empleo.monotributo",
    "Trabajo Independientes Monotributo Social": "empleo.monotributo_social",
    "Total": "empleo.total",
}
MEDIDAS = {
    "Remuneración mediana": "remuneracion.mediana",
    "Remuneración promedio": "remuneracion.promedio",
}


class ErrorDeDatos(Exception):
    """Los datos nuevos no pasan un control."""


# ---------- lectura de lo que ya está ----------

def leer():
    def csv(nombre):
        return pd.read_csv(DATOS / nombre, parse_dates=["fecha"])
    ipc = csv("ipc.csv").set_index("fecha").ipc.sort_index()
    can = csv("canastas.csv").set_index("fecha").sort_index()
    emp = csv("emp.csv").pivot(index="fecha", columns="tipo", values="cant").sort_index()
    rem = csv("rem.csv").pivot(index="fecha", columns="medida", values="corr").sort_index()
    smvm = csv("smvm.csv").set_index("fecha").smvm.sort_index()
    return {"ipc": ipc, "can": can, "emp": emp, "rem": rem, "smvm": smvm}


# ---------- fuentes ----------

def _sin_tildes(texto):
    return unicodedata.normalize("NFKD", str(texto)).encode("ascii", "ignore").decode().lower().strip()


def _mes(periodo):
    return pd.to_datetime(str(periodo)[:6], format="%Y%m")


def pedir_api(servicio, token, **filtros):
    """Baja todas las filas de un servicio de la API del INDEC, de a 1.000."""
    import requests

    cabeceras = {"Accept": "application/json"}
    if token:
        cabeceras["Authorization"] = f"Bearer {token}"
    filas = []
    while True:
        parametros = {**filtros, "order": "periodo,codigo,tipo_de_indicador", "limit": 1000, "offset": len(filas)}
        for intento in range(4):
            r = requests.get(API + servicio, params=parametros, timeout=60, headers=cabeceras)
            if r.status_code not in (429, 502, 503, 504):
                break
            time.sleep(5 * 3 ** intento)
        if r.status_code == 401:
            raise ErrorDeDatos("La API del INDEC rechazó la clave o no la recibió. Vence a los seis meses: se renueva en api.indec.gob.ar.")
        r.raise_for_status()
        pagina = r.json()
        filas += pagina
        if len(pagina) < 1000:
            return pd.DataFrame(filas)


def _serie(filas, nombre):
    """Pasa filas de la API a una serie mensual y controla que haya un solo valor por mes."""
    if filas.empty:
        raise ErrorDeDatos(f"La API no devolvió datos de {nombre}.")
    s = filas.dropna(subset=["valor"]).assign(fecha=lambda d: d.periodo.map(_mes)).set_index("fecha").valor.astype(float)
    if s.index.has_duplicates:
        raise ErrorDeDatos(f"La API devolvió más de un valor por mes para {nombre}.")
    return s.sort_index()


def desde_api(token):
    f = pedir_api("ipc_nacional", token, region="eq.Nacional", codigo="eq.0")
    ipc = _serie(f[f.tipo_de_indicador.map(_sin_tildes) == "indice"], "IPC").round(1)
    canastas = {}
    for codigo, columna in (("CBA", "cba_ae"), ("CBT", "cbt_ae")):
        f = pedir_api("valorizacion_canastas_cba_cbt", token, codigo=f"eq.{codigo}")
        canastas[columna] = _serie(f[f.tipo_de_indicador == codigo], codigo).round(2)
    return ipc, pd.DataFrame(canastas)


def desde_base(ruta):
    b = pd.read_csv(ruta, parse_dates=["periodo"])

    def s(clave, decimales):
        x = b[b.serie_id == clave].sort_values("fecha_captura").drop_duplicates("periodo", keep="last")
        if x.empty:
            raise ErrorDeDatos(f"La base no tiene la serie {clave}.")
        return x.set_index("periodo").valor.sort_index().round(decimales)

    return s("ipc.indice", 1), pd.DataFrame({"cba_ae": s("canasta.cba.valor", 2), "cbt_ae": s("canasta.cbt.valor", 2)})


def _fecha_de_celda(v):
    if isinstance(v, (dt.datetime, dt.date)):
        return pd.Timestamp(v.year, v.month, 1)
    m = re.fullmatch(r"([a-z]{3})[a-z]*[-./ ]+(\d{2}|\d{4})\s*\**", _sin_tildes(v)) if isinstance(v, str) else None
    if m and m[1] in MESES:
        a = int(m[2])
        return pd.Timestamp(a if a > 99 else 2000 + a, MESES[m[1]], 1)
    return None


def columnas_mensuales(planilla):
    """Recorre todas las hojas y devuelve cada columna numérica que acompaña a una columna de meses."""
    import openpyxl

    libro = openpyxl.load_workbook(planilla, data_only=True, read_only=True)
    for hoja in libro:
        datos = {}
        for fila in hoja.iter_rows(values_only=True):
            fecha = next((f for f in map(_fecha_de_celda, fila[:3]) if f is not None), None)
            if fecha is None:
                continue
            for j, v in enumerate(fila):
                if isinstance(v, (int, float)) and not isinstance(v, bool):
                    datos.setdefault(j, {}).setdefault(fecha, float(v))
        for j, valores in datos.items():
            if len(valores) >= 24:
                yield f"{hoja.title}, columna {j + 1}", pd.Series(valores).sort_index()


def desde_sipa(planilla, viejo):
    """Ubica cada serie por sus valores: es la columna que coincide con la que ya está publicada."""
    columnas = list(columnas_mensuales(planilla))

    def buscar(serie, nombre):
        ref = serie.dropna().iloc[-24:]
        mejor = None
        for lugar, c in columnas:
            comun = ref.index.intersection(c.index)
            if len(comun) < 18:
                continue
            error = (c[comun] / ref[comun] - 1).abs()
            if error.max() <= 0.02 and error.median() <= 0.003 and (mejor is None or error.mean() < mejor[0]):
                mejor = (error.mean(), lugar, c)
        if mejor is None:
            raise ErrorDeDatos(f"No encontré «{nombre}» en la planilla de SIPA. Puede haber cambiado el formato.")
        print(f"  {nombre}: {mejor[1]}, hasta {mejor[2].index[-1]:%m/%Y}")
        return mejor[2]

    emp = pd.DataFrame({t: buscar(viejo["emp"][t], t) for t in TIPOS})
    rem = pd.DataFrame({m: buscar(viejo["rem"][m], m) for m in MEDIDAS})
    partes = emp.drop(columns="Total").sum(axis=1)
    if ((partes / emp.Total - 1).abs() > 0.002).any():
        raise ErrorDeDatos("Las modalidades de empleo no suman el total.")
    return emp, rem


# ---------- control y escritura ----------

def unir(vieja, nueva, nombre, tolerancia):
    """Suma los meses nuevos y toma las revisiones, si los meses en común son parecidos."""
    vieja, nueva = pd.DataFrame(vieja), pd.DataFrame(nueva).dropna()
    comun = vieja.index.intersection(nueva.index)
    if len(comun) < 12:
        raise ErrorDeDatos(f"{nombre}: hay menos de 12 meses en común para comparar.")
    if nueva.index[-1] < vieja.index[-1]:
        raise ErrorDeDatos(f"{nombre}: la fuente llega hasta {nueva.index[-1]:%m/%Y} y ya había datos posteriores.")
    dif = (nueva.loc[comun] / vieja.loc[comun] - 1).abs()
    if dif.max().max() > tolerancia:
        raise ErrorDeDatos(f"{nombre}: hay diferencias de hasta {dif.max().max():.1%} con lo publicado.")
    total = nueva.combine_first(vieja)
    faltan = pd.date_range(total.index[0], total.index[-1], freq="MS").difference(total.index)
    if len(faltan):
        raise ErrorDeDatos(f"{nombre}: falta {faltan[0]:%m/%Y}.")
    meses = nueva.index.difference(vieja.index)
    revisados = int((dif.max(axis=1) > 1e-9).sum())
    print(f"{nombre}: {len(meses)} mes(es) nuevo(s)"
          + (f", hasta {meses[-1]:%m/%Y}" if len(meses) else "")
          + (f"; {revisados} revisado(s)" if revisados else ""))
    return total


def _diez_cifras(s):
    return s.map(lambda v: round(float(f"{v:.10g}"), 9))


def guardar(d):
    def csv(tabla, nombre):
        tabla.to_csv(DATOS / nombre, index=False, date_format="%Y-%m-%d", lineterminator="\n")

    factor = d["ipc"] / d["ipc"][DIC23]
    csv(pd.DataFrame({"fecha": d["ipc"].index, "ipc": d["ipc"].values, "ipc_dic23": _diez_cifras(factor).values})[::-1], "ipc.csv")
    csv(d["can"].rename_axis("fecha").reset_index(), "canastas.csv")

    emp = d["emp"][list(TIPOS)].rename_axis("fecha").reset_index().melt("fecha", var_name="tipo", value_name="cant")
    emp["b100"] = _diez_cifras(emp.cant / emp.tipo.map(d["emp"].loc[DIC23]) * 100)
    emp["orden"] = emp.tipo.map(list(TIPOS).index)
    csv(emp.sort_values(["fecha", "orden"], ascending=[False, True]).drop(columns="orden"), "emp.csv")

    rem = d["rem"][list(MEDIDAS)].rename_axis("fecha").reset_index().melt("fecha", var_name="medida", value_name="corr")
    rem["const"] = _diez_cifras(rem["corr"] / rem.fecha.map(factor))
    csv(rem.sort_values(["fecha", "medida"], ascending=[False, True]), "rem.csv")


def exportar(d, ruta):
    """Una fila por serie y mes, para cargar en BigQuery."""
    def largo(s, serie, nombre, unidad, fuente):
        s = s.dropna()
        return pd.DataFrame({"serie_id": serie, "nombre": nombre, "unidad": unidad, "fuente": fuente,
                             "periodo": s.index.strftime("%Y-%m-%d"), "valor": s.values})
    partes = [
        largo(d["ipc"], "ipc.nivel_general", "IPC nivel general", "Índice dic-2016 = 100", "INDEC"),
        largo(d["can"].cba_ae, "canasta.alimentaria", "Canasta básica alimentaria, por adulto equivalente", "Pesos", "INDEC"),
        largo(d["can"].cbt_ae, "canasta.total", "Canasta básica total, por adulto equivalente", "Pesos", "INDEC"),
        largo(d["smvm"], "salario_minimo", "Salario mínimo, vital y móvil", "Pesos", "Secretaría de Trabajo"),
        *(largo(d["emp"][t], c, t, "Miles", "SIPA") for t, c in TIPOS.items()),
        *(largo(d["rem"][m], c, m + " bruta, sector privado", "Pesos", "SIPA") for m, c in MEDIDAS.items()),
    ]
    tabla = pd.concat(partes, ignore_index=True)
    if ruta:
        tabla.to_csv(ruta, index=False, lineterminator="\n")
        print(f"Tabla para BigQuery: {ruta} ({len(tabla)} filas)")
    return tabla


def resumen(d):
    """Las cifras principales del informe, para revisar los textos escritos a mano."""
    mes = d["rem"].index[-1]
    nov23 = pd.Timestamp("2023-11-01")
    real = d["rem"].div(d["ipc"], axis=0)
    med, prom = d["rem"].loc[mes, "Remuneración mediana"], d["rem"].loc[mes, "Remuneración promedio"]
    # Igual que en el informe: sin casas particulares ni monotributo social.
    asal = d["emp"][["Empleo asalariado en el sector privado", "Empleo asalariado en el sector público"]]
    mono = d["emp"]["Trabajo Independientes Monotributo"]
    print(f"\nCifras con datos hasta {mes:%m/%Y}")
    print(f"  Sueldo mediano real, contra nov-2023: {real.loc[mes].iloc[0] / real.loc[nov23].iloc[0] - 1:+.1%}")
    print(f"  Sueldo promedio real, contra nov-2023: {real.loc[mes].iloc[1] / real.loc[nov23].iloc[1] - 1:+.1%}")
    print(f"  Sueldo mediano real, contra un año atrás: {real.loc[mes].iloc[0] / real.loc[mes - pd.DateOffset(years=1)].iloc[0] - 1:+.1%}")
    print(f"  Brecha promedio/mediana: {prom / med - 1:.1%}")
    print(f"  Canastas de una familia de cuatro que compra un sueldo mediano neto: {med * 0.83 / (d['can'].cbt_ae[mes] * 3.09):.2f}")
    print(f"  Asalariados registrados: {asal.loc[mes].sum():,.0f} mil ({asal.loc[mes].sum() - asal.loc[nov23].sum():+,.0f} mil desde nov-2023)")
    print(f"  Monotributo: {mono[mes] - mono[nov23]:+,.0f} mil desde nov-2023")
    if mes.month in (6, 12):
        print("  Ojo: este mes incluye aguinaldo.")


def main(argumentos=None):
    p = argparse.ArgumentParser(description="Actualiza los datos del informe N° 01.")
    fuente = p.add_mutually_exclusive_group()
    fuente.add_argument("--api", action="store_true", help="IPC y canastas desde la API del INDEC")
    fuente.add_argument("--base", metavar="CSV", help="IPC y canastas desde la base descargada")
    p.add_argument("--sipa", metavar="XLSX", help="empleo y sueldos desde la planilla de SIPA")
    p.add_argument("--exportar", metavar="CSV", help="escribe la tabla para BigQuery")
    p.add_argument("--fijar-mes", action="store_true", help="actualiza MES_PRECIOS en armar.py")
    p.add_argument("--probar", action="store_true", help="muestra los cambios sin guardar")
    a = p.parse_args(argumentos)

    d = leer()
    if a.api or a.base:
        if a.api:
            ipc, can = desde_api(os.environ.get("INDEC_API_TOKEN"))
        else:
            ipc, can = desde_base(a.base)
        d["ipc"] = unir(d["ipc"].rename("ipc"), ipc.rename("ipc"), "IPC", 0.001).ipc
        d["can"] = unir(d["can"], can, "Canastas", 0.001)
    if a.sipa:
        print("Planilla de SIPA:")
        emp, rem = desde_sipa(a.sipa, d)
        d["emp"] = unir(d["emp"], emp, "Empleo", 0.02)
        d["rem"] = unir(d["rem"], rem, "Remuneraciones", 0.02)
    ultimo = d["rem"].index[-1]
    if ultimo > d["ipc"].index[-1]:
        raise ErrorDeDatos("Hay sueldos de un mes que todavía no tiene IPC.")

    resumen(d)
    if a.probar:
        print("\nPrueba: no se guardó nada.")
        return
    if a.api or a.base or a.sipa:
        guardar(d)
    if a.exportar:
        exportar(d, a.exportar)
    if a.fijar_mes:
        ruta = AQUI / "armar.py"
        texto, n = re.subn(r'(?m)^MES_PRECIOS = "[\d-]+"', f'MES_PRECIOS = "{ultimo:%Y-%m-%d}"', ruta.read_text(encoding="utf-8"))
        if n != 1:
            raise ErrorDeDatos("No encontré MES_PRECIOS en armar.py.")
        ruta.write_text(texto, encoding="utf-8")
        print(f"MES_PRECIOS: {ultimo:%m/%Y}")


if __name__ == "__main__":
    try:
        main()
    except ErrorDeDatos as e:
        sys.exit(f"No se guardó nada. {e}")
