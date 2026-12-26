"""Dibuja el mapa de la portada: quién ganaría en cada departamento en 2027.

Uso (desde esta carpeta):
    python mapa_portada.py     # escribe ../../img/portada-03-mapa.svg

Usa los mismos datos, cortes y colores (fondo oscuro) que el mapa del informe.
También muestra los totales que se citan en el bloque P.D. de index.html.
"""
import csv
import json
import re
from pathlib import Path

AQUI = Path(__file__).resolve().parent
SALIDA = AQUI.parents[1] / "img" / "portada-03-mapa.svg"
# (tope, color): Kicillof en azules, Milei en ocres; más oscuro cerca de 50.
CORTES = [(40, "#A9C8E2"), (45, "#6F9CC0"), (50, "#3F6A86"),
          (55, "#7A6447"), (60, "#B8935F"), (float("inf"), "#D9B47E")]
SIN_DATO = "#163F4B"

with open(AQUI / "datos" / "proyeccion_2027_departamento.csv", encoding="utf-8") as f:
    filas = list(csv.DictReader(f))
voto = {r["cod_depto"]: float(r["milei_2027"]) for r in filas}

geo = json.loads((AQUI / "datos" / "geo_departamentos.json").read_text(encoding="utf-8"))["main"]
# 94999 no tiene datos electorales y estira el mapa hacia el sur (igual que en armar.py).
geo = {c: t for c, t in geo.items() if t and c != "94999"}

grupos = {}
for cod, trazo in geo.items():
    v = voto.get(cod)
    color = SIN_DATO if v is None else next(c for tope, c in CORTES if v < tope)
    grupos.setdefault(color, []).append(trazo)

puntos = [(float(x), float(y)) for t in geo.values()
          for x, y in re.findall(r"(-?[\d.]+) (-?[\d.]+)", t)]
xs, ys = zip(*puntos)
x0, y0 = min(xs) - 1, min(ys) - 1
ancho, alto = max(xs) + 1 - x0, max(ys) + 1 - y0

trazos = "".join(f'<path fill="{c}" d="{"".join(t)}"/>' for c, t in grupos.items())
SALIDA.write_text(
    f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x0:.1f} {y0:.1f} {ancho:.1f} {alto:.1f}" '
    f'width="{ancho:.0f}" height="{alto:.0f}" stroke="#013440" stroke-width=".35" '
    f'stroke-linejoin="round">{trazos}</svg>\n', encoding="utf-8")

electores = sum(int(r["electores"]) for r in filas)
for anio in ("2023", "2027"):
    pais = sum(float(r[f"milei_{anio}"]) * int(r["electores"]) for r in filas) / electores
    gana = sum(float(r[f"milei_{anio}"]) > 50 for r in filas)
    print(f"{anio}: Milei {pais:.1f}% del voto, gana en {gana} de {len(filas)} departamentos")
print(f"{SALIDA.name}: {ancho:.0f} x {alto:.0f}, {SALIDA.stat().st_size / 1024:.0f} KB")
