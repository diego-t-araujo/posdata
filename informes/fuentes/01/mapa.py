"""Une los departamentos del mapa del N° 03 en provincias y escribe datos/mapa_provincias.json.

Se corre una sola vez; hace falta shapely. Los trazos quedan ya proyectados, en las unidades del mapa del N° 03.
"""
import json
import re
from pathlib import Path

from shapely.geometry import Polygon
from shapely.ops import unary_union

AQUI = Path(__file__).resolve().parent
CODIGOS = {"02": "Ciudad de Buenos Aires", "06": "Buenos Aires", "10": "Catamarca", "14": "Córdoba", "18": "Corrientes", "22": "Chaco", "26": "Chubut",
           "30": "Entre Ríos", "34": "Formosa", "38": "Jujuy", "42": "La Pampa", "46": "La Rioja", "50": "Mendoza", "54": "Misiones", "58": "Neuquén",
           "62": "Río Negro", "66": "Salta", "70": "San Juan", "74": "San Luis", "78": "Santa Cruz", "82": "Santa Fe", "86": "Santiago del Estero",
           "90": "Tucumán", "94": "Tierra del Fuego"}


def poligonos(trazo):
    for parte in trazo.split("M")[1:]:
        p = [tuple(map(float, x)) for x in re.findall(r"(-?[\d.]+) (-?[\d.]+)", parte)]
        if len(p) > 3:
            yield Polygon(p).buffer(0)


geo = json.loads((AQUI.parent / "03" / "datos" / "geo_departamentos.json").read_text(encoding="utf-8"))["main"]
salida = {}
for cod, nombre in CODIGOS.items():
    deptos = [p for c, t in geo.items() if c[:2] == cod and c != "94999" for p in poligonos(t)]
    # Se agranda y se achica apenas para cerrar las rendijas entre departamentos
    u = unary_union([p.buffer(.45, join_style="mitre") for p in deptos]).buffer(-.45, join_style="mitre").simplify(.35)
    partes = sorted(getattr(u, "geoms", [u]), key=lambda g: -g.area)
    partes = [g for i, g in enumerate(partes) if i == 0 or g.area > 2]
    c = partes[0].representative_point() if nombre != "Ciudad de Buenos Aires" else u.centroid
    salida[nombre] = {"t": "".join("M" + "L".join(f"{x:.1f} {y:.1f}" for x, y in g.exterior.coords[:-1]) + "Z" for g in partes), "c": [round(c.x, 1), round(c.y, 1)]}
# De las islas del Atlántico Sur se dibujan las Malvinas, sin dato propio (el contorno trae también Georgias y Sandwich, más al este)
malv = [g for p in poligonos(geo["94999"]) for g in getattr(p, "geoms", [p]) if p.centroid.x < 200 and g.area > .5]
salida["Malvinas"] = {"t": "".join("M" + "L".join(f"{x:.1f} {y:.1f}" for x, y in p.simplify(.3).exterior.coords[:-1]) + "Z" for p in malv)}
(AQUI / "datos" / "mapa_provincias.json").write_text(json.dumps(salida, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
print({k: len(v["t"]) for k, v in salida.items()})
