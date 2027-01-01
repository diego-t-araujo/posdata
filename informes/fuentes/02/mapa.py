"""Une los departamentos del mapa del N° 03 en las seis regiones de la EPH y escribe datos/mapa_regiones.json.

Se corre una sola vez; hace falta shapely. El Gran Buenos Aires es la Ciudad más los 24 partidos.
"""
import json
import re
from pathlib import Path

from shapely.geometry import Polygon
from shapely.ops import unary_union

AQUI = Path(__file__).resolve().parent
PROVINCIAS = {"NOA": "10 38 46 66 86 90", "NEA": "18 22 34 54", "Cuyo": "50 70 74", "Pampeana": "06 14 30 42 82", "Patagonia": "26 58 62 78 94"}
PARTIDOS = ["06" + c for c in "028 035 091 260 270 274 371 408 410 412 427 434 490 515 539 560 568 658 749 756 760 805 840 861".split()]


def poligonos(trazo):
    for parte in trazo.split("M")[1:]:
        p = [tuple(map(float, x)) for x in re.findall(r"(-?[\d.]+) (-?[\d.]+)", parte)]
        if len(p) > 3:
            yield Polygon(p).buffer(0)


def region(cod):
    return "Gran Buenos Aires" if cod[:2] == "02" or cod in PARTIDOS else next(r for r, ps in PROVINCIAS.items() if cod[:2] in ps.split())


def trazo(partes):
    return "".join("M" + "L".join(f"{x:.1f} {y:.1f}" for x, y in g.exterior.coords[:-1]) + "Z" for g in partes)


geo = json.loads((AQUI.parent / "03" / "datos" / "geo_departamentos.json").read_text(encoding="utf-8"))["main"]
salida = {}
for r in ("Pampeana", "NOA", "NEA", "Cuyo", "Patagonia", "Gran Buenos Aires"):  # el Gran Buenos Aires al final, para que quede encima
    deptos = [p for c, t in geo.items() if c != "94999" and region(c) == r for p in poligonos(t)]
    u = unary_union([p.buffer(.45, join_style="mitre") for p in deptos]).buffer(-.45, join_style="mitre").simplify(.35)
    partes = sorted(getattr(u, "geoms", [u]), key=lambda g: -g.area)
    partes = [g for i, g in enumerate(partes) if i == 0 or g.area > 2]
    c = partes[0].centroid
    salida[r] = {"t": trazo(partes), "c": [round(c.x, 1), round(c.y, 1)]}
malv = [g.simplify(.3) for p in poligonos(geo["94999"]) for g in getattr(p, "geoms", [p]) if p.centroid.x < 200 and g.area > .5]
salida["Malvinas"] = {"t": trazo(malv)}
(AQUI / "datos" / "mapa_regiones.json").write_text(json.dumps(salida, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
print({k: (len(v["t"]), v.get("c")) for k, v in salida.items()})
