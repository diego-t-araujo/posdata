"""Pinta las calles de la ciudad por zona del estudio, para el mapa del tablero. Escribe calles.json.

Uso (desde esta carpeta):
    python armar_mapa.py mercedes_ejes.json

- mercedes_ejes.json: ejes de calle del visor de planeamiento de la Municipalidad, en
  https://geonube.com.ar/geoserver/ows?service=WFS&version=1.0.0&request=GetFeature&typeName=cambalache:mercedes_ejes&outputFormat=application/json
- radios.csv: centroide de cada radio del censo 2022 y su zona (casco a menos de 1 km de la plaza,
  primer anillo hasta 2,5 km, y expansiones por rumbo).

Cada tramo toma la zona del radio con el centroide más cercano, así que el límite entre zonas es aproximado.
Solo salen zonas, ningún aviso.
"""
import csv, json, math, sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
PLAZA = (-34.6513, -59.4300)
KX, KY = 111.19 * math.cos(math.radians(34.65)), 111.19  # km por grado
ESC = 100  # unidades por km
MARCO = (-7.0, 6.0, -5.5, 5.5)  # oeste, este, sur, norte, en km desde la plaza


def km(lat, lon):
    return (lon - PLAZA[1]) * KX, (lat - PLAZA[0]) * KY


radios = [(r["zona"], *km(float(r["lat"]), float(r["lon"]))) for r in csv.DictReader(open(AQUI / "radios.csv", encoding="utf-8"))]


def zona(x, y):
    d, z = min((math.hypot(x - a, y - b), z) for z, a, b in radios)
    return "" if z == "Rural" or d > 1.5 else z


def main(ejes):
    trazos = {}
    for f in json.load(open(ejes, encoding="utf-8"))["features"]:
        for linea in f["geometry"]["coordinates"]:
            p = [km(la, lo) for lo, la in linea]
            actual, z0 = None, None
            for a, b in zip(p, p[1:]):
                mx, my = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
                if not (MARCO[0] < mx < MARCO[1] and MARCO[2] < my < MARCO[3]):
                    actual = None
                    continue
                z = zona(mx, my)
                A, B = [(round(q[0] * ESC), round(-q[1] * ESC)) for q in (a, b)]
                if A == B:
                    continue
                t = trazos.setdefault(z, [])
                if actual is None or z != z0 or t[-1][-1] != A:
                    t.append([A])
                t[-1].append(B)
                actual, z0 = True, z
    salida = {}
    for z, ts in trazos.items():
        s = ""
        for t in ts:
            s += f"M{t[0][0]} {t[0][1]}l" + " ".join(f"{b[0]-a[0]} {b[1]-a[1]}" for a, b in zip(t, t[1:]))
        salida[z] = s.replace(" -", "-")
    (AQUI / "calles.json").write_text(json.dumps(salida, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print({z: len(s) for z, s in salida.items()})


if __name__ == "__main__":
    main(sys.argv[1])
