"""Dibuja el semicírculo de la portada y de la cabecera del informe: de cada 100 votos, cuántos irían a cada candidato en 2027.

Uso (desde esta carpeta):
    python votos_portada.py     # escribe ../../img/portada-03-votos.svg

Lee la proyección por departamento, la pondera por electores y redondea a 100 puntos.
Las cifras con decimales van escritas a mano en index.html y en piezas/cuerpo.html.
"""
import csv
import math
from pathlib import Path

AQUI = Path(__file__).resolve().parent
SALIDA = AQUI.parents[1] / "img" / "portada-03-votos.svg"
MILEI, KICILLOF = "#8F7BEA", "#F66C89"  # violeta (el color de La Libertad Avanza) y coral
FILAS, R_MIN, R_MAX, PUNTO = 5, 116, 212, 9.2

with open(AQUI / "datos" / "proyeccion_2027_departamento.csv", encoding="utf-8") as f:
    filas = [(float(r["milei_2027"]), int(r["electores"])) for r in csv.DictReader(f)]
milei = sum(v * e for v, e in filas) / sum(e for _, e in filas)

# Cantidad par de puntos por fila, proporcional al radio, para que el 50% caiga justo en el medio.
radios = [R_MIN + i * (R_MAX - R_MIN) / (FILAS - 1) for i in range(FILAS)]
por_fila = [2 * round(50 * r / sum(radios)) for r in radios]
por_fila[-1] += 100 - sum(por_fila)
puntos = sorted((math.pi * (1 - i / (n - 1)), r) for r, n in zip(radios, por_fila) for i in range(n))
puntos.reverse()  # de izquierda a derecha

ancho, alto = 2 * (R_MAX + PUNTO + 1), R_MAX + 2 * PUNTO + 2
cx, cy = ancho / 2, R_MAX + PUNTO + 1
circulos = "".join(
    f'<circle cx="{cx + r * math.cos(a):.1f}" cy="{cy - r * math.sin(a):.1f}" r="{PUNTO}" '
    f'fill="{MILEI if i < round(milei) else KICILLOF}"/>' for i, (a, r) in enumerate(puntos))
SALIDA.write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {ancho:.1f} {alto:.1f}" '
                  f'width="{ancho:.0f}" height="{alto:.0f}">{circulos}</svg>\n', encoding="utf-8")
print(f"Milei {milei:.1f}, Kicillof {100 - milei:.1f}; {len(puntos)} puntos, por fila {por_fila}")
