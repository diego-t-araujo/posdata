"""Escribe el SQL que pone al día la tabla informes.posdata_01 de BigQuery.

Uso (desde esta carpeta, después de actualizar los datos):
    python sql_bigquery.py REF            # REF: commit con los datos que ya están en BigQuery
    python sql_bigquery.py REF --control  # cuántas filas y qué suma debe tener cada serie

El SQL solo lleva las filas nuevas o corregidas; el resto lo copia de la tabla que ya existe. Rehacerla
renueva los 60 días de vencimiento. Si la tabla venció, cargar entera la de `actualizar.py --exportar`.
"""
import subprocess
import sys
import tempfile
from pathlib import Path

import actualizar

TABLA = "`durable-firefly-492919-t8.informes.posdata_01`"
DETALLE = """OPTIONS(description="Posdata: informe N° 01, empleo y salario real. Fuente y programa: github.com/diego-t-araujo/posdata, informes/fuentes/01")"""
CLAVE = ["serie_id", "periodo"]


def tabla_de(ref):
    with tempfile.TemporaryDirectory() as carpeta:
        for f in ("ipc", "canastas", "emp", "rem", "smvm"):
            r = subprocess.run(["git", "show", f"{ref}:./datos/{f}.csv"], cwd=actualizar.AQUI, capture_output=True, check=True)
            (Path(carpeta) / f"{f}.csv").write_bytes(r.stdout)
        propia, actualizar.DATOS = actualizar.DATOS, Path(carpeta)
        try:
            return actualizar.exportar(actualizar.leer(), None)
        finally:
            actualizar.DATOS = propia


ref = sys.argv[1]
nueva = actualizar.exportar(actualizar.leer(), None)
if "--control" in sys.argv:
    print(nueva.groupby("serie_id").agg(filas=("valor", "size"), hasta=("periodo", "max"), suma=("valor", "sum")).round(2).to_string())
    sys.exit()
j = nueva.merge(tabla_de(ref)[CLAVE + ["valor"]], on=CLAVE, how="left", suffixes=("", "_viejo"))
cambia = j[~((j.valor / j.valor_viejo - 1).abs() < 1e-7)]
if cambia.empty:
    print(f"CREATE OR REPLACE TABLE {TABLA} {DETALLE} AS SELECT * FROM {TABLA}")
    sys.exit()
grupos = ",\n".join(f"('{s}',[" + ",".join(f"('{p}',{float(f'{v:.10g}')!r})" for p, v in zip(g.periodo, g.valor)) + "])" for s, g in cambia.groupby("serie_id", sort=False))
print(f"""CREATE OR REPLACE TABLE {TABLA} {DETALLE} AS
WITH n AS (SELECT g.s serie_id, DATE(x.p) periodo, x.v valor FROM UNNEST(ARRAY<STRUCT<s STRING, f ARRAY<STRUCT<p STRING, v FLOAT64>>>>[
{grupos}]) g, UNNEST(g.f) x),
v AS (SELECT * FROM {TABLA}),
d AS (SELECT DISTINCT serie_id, nombre, unidad, fuente FROM v)
SELECT v.* FROM v LEFT JOIN n USING (serie_id, periodo) WHERE n.serie_id IS NULL
UNION ALL SELECT serie_id, d.nombre, d.unidad, d.fuente, n.periodo, n.valor FROM n JOIN d USING (serie_id)""")
