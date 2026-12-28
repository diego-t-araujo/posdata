"""Arma el informe N° 03 de Posdata: (proyección del balotaje 2027 por departamento).

Uso (desde esta carpeta):
    python armar.py            # escribe ../../03.html
    python armar.py salida.html

Qué hace:
1. Lee la proyección por departamento (datos/proyeccion_2027_departamento.csv),
   los intervalos del 95% (datos/intervalo_2027_*.csv), los escenarios por
   método (datos/escenarios.csv) y los contornos de los
   departamentos ya proyectados como trazos SVG (datos/geo_departamentos.json).
2. Calcula los totales del país y de cada provincia (ponderados por electores).
   Los KPI del tablero y los flujos 2023 → 2027 se calculan en graficos.js, para
   el país o la provincia elegida.
3. Une cabeza.html + cuerpo.html + datos + graficos.js en un solo HTML. Cada
   apartado con pregunta queda plegado (se ve la pregunta y el título, el
   análisis se abre), como en el informe de Mercedes (fuentes/04).

Requiere pandas. Ver README.md para el origen de cada archivo.
"""
import json
import re
import sys
from pathlib import Path

import pandas as pd

AQUI = Path(__file__).resolve().parent
DATOS = AQUI / "datos"
PIEZAS = AQUI / "piezas"

PROVINCIAS = {
    "BUENOS AIRES": "Buenos Aires", "CATAMARCA": "Catamarca", "CHACO": "Chaco", "CHUBUT": "Chubut",
    "CIUDAD AUTONOMA DE BUENOS AIRES": "CABA", "CORDOBA": "Córdoba", "CORRIENTES": "Corrientes",
    "ENTRE RIOS": "Entre Ríos", "FORMOSA": "Formosa", "JUJUY": "Jujuy", "LA PAMPA": "La Pampa",
    "LA RIOJA": "La Rioja", "MENDOZA": "Mendoza", "MISIONES": "Misiones", "NEUQUEN": "Neuquén",
    "RIO NEGRO": "Río Negro", "SALTA": "Salta", "SAN JUAN": "San Juan", "SAN LUIS": "San Luis",
    "SANTA CRUZ": "Santa Cruz", "SANTA FE": "Santa Fe", "SANTIAGO DEL ESTERO": "Santiago del Estero",
    "TIERRA DEL FUEGO": "Tierra del Fuego", "TUCUMAN": "Tucumán",
}
# Los nombres de departamento vienen en mayúsculas y sin tildes: se recuperan las más comunes.
TILDES = {
    "Lanus": "Lanús",
    "Chascomus": "Chascomús",
    "Suarez": "Suárez",
    "Exaltacion": "Exaltación",
    "Guamini": "Guaminí",
    "Hipolito": "Hipólito",
    "Loberia": "Lobería",
    "Pueyrredon": "Pueyrredón",
    "Rio": "Río",
    "Jose": "José",
    "Martin": "Martín",
    "Maria": "María",
    "Garcia": "García",
    "Lopez": "López",
    "Gonzalez": "González",
    "Perez": "Pérez",
    "Fernandez": "Fernández",
    "Rodriguez": "Rodríguez",
    "Marmol": "Mármol",
    "Moron": "Morón",
    "Ramon": "Ramón",
    "Simon": "Simón",
    "Union": "Unión",
    "Concepcion": "Concepción",
    "Constitucion": "Constitución",
    "Ituzaingo": "Ituzaingó",
    "Bahia": "Bahía",
    "Lujan": "Luján",
    "Cordoba": "Córdoba",
    "Tucuman": "Tucumán",
    "Neuquen": "Neuquén",
    "Junin": "Junín",
    "Colon": "Colón",
    "Pehuajo": "Pehuajó",
    "Bolivar": "Bolívar",
    "Nicolas": "Nicolás",
    "Andres": "Andrés",
    "Ines": "Inés",
    "Gualeguaychu": "Gualeguaychú",
    "Cristobal": "Cristóbal",
    "Maipu": "Maipú",
    "Saenz": "Sáenz",
    "Echeverria": "Echeverría",
    "Avila": "Ávila",
    "Gomez": "Gómez",
    "Sanchez": "Sánchez",
    "Tafi": "Tafí",
    "Gutierrez": "Gutiérrez",
    "Ramirez": "Ramírez",
    "Diaz": "Díaz",
    "Jimenez": "Jiménez",
    "Martinez": "Martínez",
    "Dominguez": "Domínguez",
    "Vazquez": "Vázquez",
    "Guemes": "Güemes",
    "Famailla": "Famaillá",
    "Oran": "Orán",
    "Calchaqui": "Calchaquí",
    "Capitan": "Capitán",
    "Apostoles": "Apóstoles",
    "Obera": "Oberá",
    "Guarani": "Guaraní",
    "Cainguas": "Cainguás",
    "Iguazu": "Iguazú",
    "Frias": "Frías",
    "Parana": "Paraná",
    "Federacion": "Federación",
    "Tobias": "Tobías",
    "Pirane": "Pirané",
    "Futaleufu": "Futaleufú",
    "Martires": "Mártires",
    "Picun": "Picún",
    "Leufu": "Leufú",
    "Ñorquin": "Ñorquín",
    "Alumine": "Aluminé",
    "Lacar": "Lácar",
    "Catan": "Catán",
    "Loncopue": "Loncopué",
    "Ñorquinco": "Ñorquincó",
    "Tunuyan": "Tunuyán",
    "Malargue": "Malargüe",
    "Guaymallen": "Guaymallén",
    "Juarez": "Juárez",
    "Ischilin": "Ischilín",
    "Belen": "Belén",
    "Andalgala": "Andalgalá",
    "Fiambala": "Fiambalá",
    "Poman": "Pomán",
    "Paclin": "Paclín",
    "Capayan": "Capayán",
    "Esquiu": "Esquiú",
    "Barbara": "Bárbara",
    "Atreuco": "Atreucó",
    "Utracan": "Utracán",
    "Catrilo": "Catriló",
    "Quemu": "Quemú",
    "Chapaleufu": "Chapaleufú",
    "Maraco": "Maracó",
    "Loventue": "Loventué",
    "Curaco": "Curacó",
    "Realico": "Realicó",
}
MINUS = {"De", "Del", "La", "Las", "Los", "Y", "El"}


def nombre(s):
    out = []
    for i, w in enumerate(str(s).title().split()):
        w = TILDES.get(w, w)
        if i and w in MINUS:
            w = w.lower()
        out.append(w)
    return " ".join(out)


def malvinas(trazo):
    """Deja solo las Islas Malvinas: el contorno 94999 trae también Georgias y Sandwich, más al este."""
    islas = re.findall(r"M[^M]*", trazo)
    return "".join(i for i in islas if float(re.match(r"M([\d.]+)", i).group(1)) < 200)


def cajas(trazo):
    xy = [(float(x), float(y)) for x, y in re.findall(r"(-?[\d.]+) (-?[\d.]+)", trazo)]
    xs, ys = zip(*xy)
    return (min(xs), max(xs)), (min(ys), max(ys))


def detallar(main, amba):
    """Pone los contornos finos de la Ciudad y el conurbano en el mapa del país.

    Los dos mapas tienen la misma proyección y cambian de escala y origen: se ajustan con los
    departamentos que están en ambos. Así la Ciudad se lee al acercarse y no le faltan comunas.
    """
    comunes = [c for c in amba if main.get(c)]
    ejes = []
    for eje in (0, 1):
        p = pd.DataFrame([(a, m) for c in comunes for a, m in zip(cajas(amba[c])[eje], cajas(main[c])[eje])],
                         columns=["a", "m"])
        for _ in range(4):  # se descartan los contornos que la simplificación deformó
            k = p.a.cov(p.m) / p.a.var()
            b = p.m.mean() - k * p.a.mean()
            p = p[(p.m - k * p.a - b).abs() < 0.15]
        ejes.append((k, b))
    (kx, bx), (ky, by) = ejes
    fino = lambda t: re.sub(r"(-?[\d.]+) (-?[\d.]+)",
                            lambda m: f"{float(m[1]) * kx + bx:.3f} {float(m[2]) * ky + by:.3f}", t)
    return {**main, **{c: fino(t) for c, t in amba.items()}}


def preparar():
    d = pd.read_csv(DATOS / "proyeccion_2027_departamento.csv", dtype={"cod_depto": str})
    esc = pd.read_csv(DATOS / "escenarios.csv")
    ic = pd.read_csv(DATOS / "intervalo_2027_departamento.csv")[["id", "bajo", "alto"]]
    ic_lugar = pd.read_csv(DATOS / "intervalo_2027_provincia.csv").set_index("lugar")
    d = d.merge(ic, on="id", how="left", validate="one_to_one")
    assert d.bajo.notna().all(), "hay departamentos sin intervalo"
    geo = json.loads((DATOS / "geo_departamentos.json").read_text(encoding="utf-8"))

    # De 94999 (islas del Atlántico Sur) quedan las Malvinas, sin dato; el resto estira el mapa.
    geo["main"] = {c: malvinas(t) if c == "94999" else t for c, t in geo["main"].items() if t}
    geo["H"] = round(max(float(y) for t in geo["main"].values()
                         for y in re.findall(r"[ML]?[\d.]+ ([\d.]+)", t)) + 8, 1)
    geo = {"main": detallar(geo["main"], geo["amba"]), "H": geo["H"]}
    d["prov"] = d.provincia.map(PROVINCIAS)
    assert d.prov.notna().all(), d.provincia[d.prov.isna()].unique()
    d["nom"] = d.departamento.map(nombre)
    w = lambda x, c: (x[c] * x.electores).sum() / x.electores.sum()

    deptos = {
        r.cod_depto: [r.nom, r.prov, int(r.electores), round(r.milei_2023, 2), round(r.milei_2027, 2),
                      round(r.uxp_2023_real, 1), round(r.uxp_2023_pred, 1),
                      round(r.ing_desvio_2023, 1), round(r.cambio_desvio_2023, 1),
                      round(r.bajo, 1), round(r.alto, 1)]
        for r in d.itertuples()
    }
    prov = (
        d.groupby("prov")
        .apply(lambda x: pd.Series({"m23": w(x, "milei_2023"), "m27": w(x, "milei_2027"),
                                    "el": x.electores.sum(), "n": len(x)}), include_groups=False)
        .sort_values("m27")
    )
    pais = {"m23": round(w(d, "milei_2023"), 2), "m27": round(w(d, "milei_2027"), 2),
            "uxp_real": round(w(d, "uxp_2023_real"), 2), "uxp_pred": round(w(d, "uxp_2023_pred"), 2),
            "n": len(d), "el": int(d.electores.sum()),
            "lo": round(ic_lugar.bajo["PAIS"], 1), "hi": round(ic_lugar.alto["PAIS"], 1)}
    rango = {PROVINCIAS[k]: (round(r.bajo, 1), round(r.alto, 1)) for k, r in ic_lugar.iterrows() if k != "PAIS"}
    return {
        "pais": pais,
        "deptos": deptos,
        "geo": geo,
        "prov": [[k, round(r.m23, 1), round(r.m27, 1), int(r.el), int(r.n), *rango[k]] for k, r in prov.iterrows()],
        "esc": esc.values.tolist(),
    }


SEC = re.compile(r'<section class="band"><div class="wrap">\n(.*?)\n?</div></section>', re.S)
QH = re.compile(r'<p class="q">(.*?)</p><h2([^>]*)>(.*?)</h2>', re.S)


def plegar(html):
    """Cada sección con pregunta queda como desplegable: se ve la pregunta y el título, el resto se abre."""
    def una(m):
        body = m.group(1)
        q = QH.search(body)
        if not q:
            return m.group(0)
        resto = body[:q.start()] + body[q.end():]
        resumen = (f'<summary><p class="q">{q.group(1)}</p><h2{q.group(2)}>{q.group(3)}</h2>'
                   '<span class="abrir" aria-hidden="true"><span class="a">Abrir</span><span class="c">Cerrar</span></span></summary>')
        return f'<section class="band plega"><div class="wrap">\n<details class="sec">{resumen}<div class="secb">{resto}</div></details>\n</div></section>'
    return SEC.sub(una, html)


def armar(salida):
    datos = preparar()
    print("País:", datos["pais"])
    html = (
        (PIEZAS / "cabeza.html").read_text(encoding="utf-8")
        + plegar((PIEZAS / "cuerpo.html").read_text(encoding="utf-8"))
        + '<script type="application/json" id="data">\n'
        + json.dumps(datos, separators=(",", ":"), ensure_ascii=True)
        + "</script><script>\n"
        + (PIEZAS / "graficos.js").read_text(encoding="utf-8")
        + "\n</script></body></html>\n"
    )
    Path(salida).write_text(html, encoding="utf-8")
    return salida


if __name__ == "__main__":
    destino = sys.argv[1] if len(sys.argv) > 1 else str(AQUI.parent.parent / f"{AQUI.name}.html")
    print("Escrito:", armar(destino))
