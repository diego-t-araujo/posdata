"""Dibuja las zonas definidas por la zonificación municipal, para el mapa del tablero. Escribe zonas.json.

Uso (desde esta carpeta, necesita shapely):
    python armar_zonas.py poligonos.geojson mercedes_ejes.json

- poligonos.geojson: casco (dentro de las avenidas 1, 2, 40 y 47), primer anillo (lote mínimo menor a
  1.000 m²), franja con mínimo de 1.000 m² y expansión (mínimo de 2.000 m²), de la capa municipal.
- mercedes_ejes.json: ejes de calle del visor municipal, el mismo que usa armar_mapa.py.

La franja de 1.000 m² va como expansión. La expansión se divide por el rumbo desde la plaza, con cortes a
45 grados. Los bordes angostos que quedan al norte se suman al Este o al Oeste según el lado.
Solo salen zonas y calles, ningún aviso.
"""
import json, math, sys
from pathlib import Path
from shapely.geometry import LineString, Polygon, box, shape
from shapely.ops import linemerge, transform, unary_union

AQUI = Path(__file__).resolve().parent
PLAZA = (-34.6515, -59.4307)
KX, KY = 111.32 * math.cos(math.radians(34.65)), 110.93  # km por grado
ESC = 100  # unidades por km
MARCO = box(-560, -420, 560, 520)


def plano(g):
    return transform(lambda x, y, z=None: ((x - PLAZA[1]) * KX * ESC, -(y - PLAZA[0]) * KY * ESC), g)


def ruta(g, cierre=""):
    s = ""
    for linea in g:
        p = []
        for x, y in linea:
            q = (round(x), round(y))
            if not p or q != p[-1]:
                p.append(q)
        if cierre and p[0] == p[-1]:
            p.pop()
        if len(p) > 1:
            s += f"M{p[0][0]} {p[0][1]}l" + " ".join(f"{b[0]-a[0]} {b[1]-a[1]}" for a, b in zip(p, p[1:])) + cierre
    return s.replace(" -", "-")


def poligono(g):
    return ruta([a.coords for q in getattr(g, "geoms", [g]) if q.geom_type == "Polygon" and q.area > 30
                 for a in [q.exterior, *q.interiors]], "z")


def main(poligonos, ejes):
    P = {f["properties"]["pieza"]: plano(shape(f["geometry"]).buffer(0)).buffer(0)
         for f in json.load(open(poligonos, encoding="utf-8"))["features"]}
    casco = P["Casco (cuatro avenidas)"]
    anillo = P["Primer anillo, mínimo menor a 1.000"].difference(casco)
    dentro = casco.union(anillo)
    exp = unary_union([P["Franja con mínimo de 1.000"], P["Expansión, mínimo de 2.000"]]).buffer(.6).buffer(-.6).difference(dentro)
    R = 3000
    sector = {"Este": [(0, -R), (R, -R), (R, R)], "Sur": [(R, R), (-R, R)], "Oeste": [(-R, R), (-R, -R), (0, -R)]}
    zonas = {"Casco central": casco, "Primer anillo": anillo}
    for n, v in sector.items():
        zonas["Expansión " + n] = exp.intersection(Polygon([(0, 0), *v]))
    # Un recorte de menos de 20 ha que el corte por rumbo separa de su barrio pasa a la expansión vecina
    for n in [k for k in zonas if k.startswith("Exp")]:
        for q in [q for q in getattr(zonas[n], "geoms", [zonas[n]]) if .5 < q.area < 2000]:
            v = max((k for k in zonas if k.startswith("Exp") and k != n), key=lambda k: q.buffer(.5).intersection(zonas[k]).area)
            if q.buffer(.5).intersection(zonas[v]).area > .5:
                zonas[v], zonas[n] = zonas[v].union(q.buffer(.05)), zonas[n].difference(q.buffer(.05))
    calles = []
    for f in json.load(open(ejes, encoding="utf-8"))["features"]:
        c = plano(shape(f["geometry"])).intersection(MARCO)
        calles += [q for q in getattr(c, "geoms", [c]) if isinstance(q, LineString) and q.length]
    calles = linemerge(calles).simplify(.6)
    lineas = lambda g: [q.coords for q in getattr(g, "geoms", [g]) if q.geom_type == "LineString" and q.length > 1]
    por_zona = {k: ruta(lineas(calles.intersection(g))) for k, g in zonas.items()}
    por_zona["Rural"] = ruta(lineas(calles.difference(dentro.union(exp))))
    # Sin contar los cortes entre expansiones, el borde de afuera de la ciudad
    ciudad = dentro.union(exp).buffer(1.5).buffer(-1.5)
    sal = {"zonas": {k: poligono(g) for k, g in zonas.items()}, "borde": poligono(ciudad), "calles": por_zona}
    (AQUI / "zonas.json").write_text(json.dumps(sal, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print({k: (len(poligono(g)), round(g.area / 100), [round(b) for b in g.bounds]) for k, g in zonas.items()}, "calles", {k: len(v) for k, v in por_zona.items()})


if __name__ == "__main__":
    main(*sys.argv[1:3])
