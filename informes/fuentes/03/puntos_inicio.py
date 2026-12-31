"""Escribe assets/mapa-03.js: un punto por departamento para la figura del N° 03 en la página de inicio.

Cada punto es [x, y, ganó Milei en 2023, gana Milei en 2027 según el modelo].
Los puntos muy juntos se separan apenas para que se vean todos. Uso: python puntos_inicio.py
"""
import csv
import json
import re
from pathlib import Path

AQUI = Path(__file__).resolve().parent
geo = json.loads((AQUI / "datos/geo_departamentos.json").read_text(encoding="utf-8"))["main"]
puntos = []
for f in csv.DictReader((AQUI / "datos/proyeccion_2027_departamento.csv").open(encoding="utf-8")):
    n = [float(v) for v in re.findall(r"-?\d+\.?\d*", geo.get(f["cod_depto"]) or "")]
    if n:
        xs, ys = n[::2], n[1::2]
        puntos.append([(min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2, int(float(f["milei_2023"]) > 50), int(float(f["milei_2027"]) > 50)])
x0, y0 = min(p[0] for p in puntos), min(p[1] for p in puntos)
alto = max(p[1] for p in puntos) - y0
for p in puntos:
    p[0], p[1] = (p[0] - x0) / alto * 100, (p[1] - y0) / alto * 100
MIN = 1.75
for _ in range(120):
    for i, a in enumerate(puntos):
        for b in puntos[:i]:
            dx, dy = a[0] - b[0], a[1] - b[1]
            d = (dx * dx + dy * dy) ** 0.5 or 0.01
            if d < MIN:
                k = (MIN - d) / d / 2
                a[0] += dx * k; a[1] += dy * k; b[0] -= dx * k; b[1] -= dy * k
salida = AQUI.parents[2] / "assets/mapa-03.js"
filas = [[round(p[0], 1), round(p[1], 1), p[2], p[3]] for p in puntos]
salida.write_text("/* Lo escribe informes/fuentes/03/puntos_inicio.py */\nconst MAPA_03 = " + json.dumps(filas, separators=(",", ":")) + ";\n", encoding="utf-8")
print(len(filas), "departamentos;", sum(p[2] for p in filas), "de Milei en 2023,", sum(p[3] for p in filas), "en 2027; ancho", round(max(p[0] for p in filas)))
