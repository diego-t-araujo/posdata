"""Cifras y afirmaciones de los textos del informe N° 01.

`cifras()` calcula todo lo que en piezas/ aparece como {{clave}}.
`afirmaciones()` revisa que lo que el texto dice con palabras (títulos, "no alcanza", "la más alta") siga
siendo cierto. Si una deja de serlo, armar.py no escribe la página: hay que reescribir ese texto en
piezas/cuerpo.html y ajustar acá la afirmación.
"""
import pandas as pd

MESES = "enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre".split()
NOV23 = pd.Timestamp("2023-11-01")
NETO, HOGAR = 0.83, 3.09
PRIV, PUB = "Empleo asalariado en el sector privado", "Empleo asalariado en el sector público"
MONO = "Trabajo Independientes Monotributo"
PUESTOS_EIL = 3.7  # millones de puestos que cubre la EIL, según su informe

# Cómo se nombra cada grupo de la EIL dentro de una oración: (nombre, es plural)
GRUPO = {
    "Industria manufacturera": ("la Industria", False), "Construcción": ("la Construcción", False),
    "Comercio, restaurantes y hoteles": ("Comercio", False),
    "Transporte, almacenamiento y comunicaciones": ("Transporte", False),
    "Servicios financieros y a las empresas": ("los Servicios financieros y a empresas", True),
    "Servicios comunales, sociales y personales": ("los Servicios comunales", True),
    "10 a 49 trabajadores": ("las empresas chicas", True), "50 a 199 trabajadores": ("las medianas", True),
    "200 y más trabajadores": ("las empresas grandes", True),
}


def n(v, dec=0):
    """Número con formato argentino, sin signo."""
    return f"{abs(v):,.{dec}f}".replace(",", "_").replace(".", ",").replace("_", ".")


def signo(v):
    return ("+" if v > 0 else "−" if v < 0 else "") + n(v, 1) + "%"


def largo(f):
    return f"{MESES[f.month - 1]} de {f.year}"


def corto(f):
    return f"{MESES[f.month - 1][:3]}-{f:%y}"


def lista(xs):
    return xs[0] if len(xs) == 1 else ", ".join(xs[:-1]) + " y " + xs[-1]


def _titulo(filas, col, cuando):
    sube = [f for f in filas if f[col] > 0]
    baja = [f for f in filas if f[col] < 0]
    if not sube and not baja:
        return f"{cuando}, el empleo quedó igual en todos los grupos"
    if len(sube) == len(filas) or len(baja) == len(filas):
        return f"{cuando}, el empleo {'creció' if sube else 'cayó'} en todos los grupos"
    usa, verbo = (sube, ("creció", "crecieron")) if sube and (len(sube) <= len(baja) or not baja) else (baja, ("cayó", "cayeron"))
    usa = sorted(usa, key=lambda f: -abs(f[col]))
    nombres = [GRUPO[f[0]] for f in usa]
    plural = len(usa) > 1 or nombres[0][1]
    return f"{cuando}, solo {verbo[plural]} {lista([x[0] for x in nombres])}"


def _titulo_agl(eil, col, cuando):
    g, i = eil["agl"][1][col], eil["agl"][2][col]
    v = lambda x: "creció" if x > 0 else "cayó" if x < 0 else "quedó igual"
    if v(g) == v(i):
        return f"{cuando}, " + {"creció": "crecieron", "cayó": "cayeron", "quedó igual": "quedaron igual"}[v(g)] + " el Gran Buenos Aires y el interior"
    return f"{cuando}, el Gran Buenos Aires {v(g)} y el interior {v(i)}"


def para_graficos(eil):
    """Lo que el gráfico de contrataciones necesita de la EIL."""
    f = pd.Timestamp(eil["mes"] + "-01")
    a, p = f - pd.DateOffset(years=1), f - pd.DateOffset(months=1)
    t = {"agl": [_titulo_agl(eil, 1, "En un mes"), _titulo_agl(eil, 2, "En un año")]}
    for k in ("rama", "tam"):
        t[k] = [_titulo(eil[k][1:], 1, "En un mes"), _titulo(eil[k][1:], 2, "En un año")]
    return {"rama": eil["rama"], "tam": eil["tam"], "agl": eil["agl"], "titulos": t,
            "mes": largo(f).capitalize(), "mesAnio": largo(a), "mesPrevio": largo(p),
            "corto": corto(f), "cortoAnio": corto(a), "cortoPrevio": corto(p),
            "entra": round(eil["serie"][eil["mes"]][2], 1), "sale": round(eil["serie"][eil["mes"]][3], 1)}


def calcular(ipc, emp, rem, smvm, can, eil):
    """Valores sin redondear, para los textos y para el control."""
    v = {}
    ipc = ipc.ipc
    e = emp.pivot(index="fecha", columns="tipo", values="cant").sort_index()
    r = rem.pivot(index="fecha", columns="medida", values="corr").sort_index()
    r.columns = ["med", "prom"]
    mes = v["mes"] = r.index[-1]
    s = v["sal"] = mes - pd.DateOffset(months=1) if mes.month in (6, 12) else mes  # sin aguinaldo
    anio = pd.DateOffset(years=1)
    real = r.div(ipc.reindex(r.index), axis=0)
    ia = (real.pct_change(12) * 100).round(1)
    cambio = lambda col, desde: (real[col][s] / real[col][desde] - 1) * 100
    ago17 = pd.Timestamp("2017-08-01")
    v["med_ia"], v["prom_nov"], v["med_nov"] = ia.med[s], cambio("prom", NOV23), cambio("med", NOV23)
    v["med_2017"], v["prom_2017"] = cambio("med", ago17), cambio("prom", ago17)
    x = ia.med[:s][::-1]
    v["racha"] = int((x < 0).cumprod().sum())

    v["priv"], v["pub"], v["mono"] = (e[k][mes] - e[k][NOV23] for k in (PRIV, PUB, MONO))
    v["asal"], v["asal_total"] = v["priv"] + v["pub"], e[PRIV][mes] + e[PUB][mes]
    v["priv_hoy"], v["priv_max"], v["priv_max_mes"] = e[PRIV][mes], e[PRIV].max(), e[PRIV].idxmax()
    v["priv_2019"], v["priv_ia"] = e[PRIV][pd.Timestamp(2019, mes.month, 1)], e[PRIV][mes] - e[PRIV][mes - anio]
    for a in (2019, 2024, 2026):
        v[f"abr{a % 100}"] = e[PRIV][pd.Timestamp(a, 4, 1)] - e[PRIV][pd.Timestamp(a, 3, 1)]
    v["otros_crecen"] = [k for k in e if k not in (MONO, "Total") and e[k][mes] > e[k][NOV23]]

    cob = (r.med * NETO / (can.cbt_ae.reindex(r.index) * HOGAR) * 100)[lambda c: ~c.index.month.isin([6, 12])]
    v["cob"], v["cob_antes"], v["cob_bruto"] = cob[s], cob[s - anio], cob[s] / NETO
    v["sueldo"], v["canasta"] = r.med[s] * NETO, can.cbt_ae[s] * HOGAR
    v["mal"], v["meses"] = int((cob < 100).sum()), len(cob)
    v["bien"], v["cob_max"], v["cob_min"] = cob[cob >= 100].index, cob.idxmax(), cob.idxmin()
    v["cbt_ia"], v["ipc_ia"] = ((z[s] / z[s - anio] - 1) * 100 for z in (can.cbt_ae, ipc))

    sr = smvm.index.intersection(ipc.index)[-1]
    v["smvm"], v["smvm_mes"], v["smvm_real_mes"] = smvm.iloc[-1], smvm.index[-1], sr
    v["smvm_real"] = ((smvm[sr] / ipc[sr]) / (smvm[NOV23] / ipc[NOV23]) - 1) * 100
    v["smvm_med"], v["smvm_med17"] = smvm[s] / r.med[s] * 100, smvm[ago17] / r.med[ago17] * 100
    v["ipc_mes"] = (ipc.pct_change() * 100).iloc[-2:]

    # La brecha se compara con noviembre de 2023: el último mes no puede ser de aguinaldo ni de bonos (enero a abril).
    b = (r.prom / r.med - 1) * 100
    bm = v["br_mes"] = [f for f in b.index if f.month not in (1, 2, 3, 4, 6, 12)][-1]
    v["br"], v["br_nov"], v["br_antes"] = b[bm], b[NOV23], b[bm - anio]
    v["br_prom"], v["br_med"] = ((real[k][bm] / real[k][NOV23] - 1) * 100 for k in ("prom", "med"))
    v["br_anios"] = b[b.index.month <= s.month].groupby(lambda f: f.year).mean().loc[2017:]
    por_mes = b["2017":].groupby(b["2017":].index.month).mean()
    v["br_verano"], v["br_resto"] = por_mes[:4].mean(), por_mes[4:]

    v["eil"], t = eil, eil["serie"]
    v["eil_mes"] = pd.Timestamp(eil["mes"] + "-01")
    v["ent"], v["sale"] = (round(x, 1) for x in t[eil["mes"]][2:])
    v["ent_mismo_mes"] = [t[f"{a}{eil['mes'][4:]}"][2] for a in range(2005, 2013) if f"{a}{eil['mes'][4:]}" in t]
    anual = lambda k: [t[m][k] for m in sorted(t)]
    v["flujo"] = [sum(anual(k)[-12:]) / sum(anual(k)[:12]) for k in (2, 3)]  # último año contra el primero: entradas y salidas
    v["eil_racha"] = 0
    for k in sorted(t, reverse=True):
        if round(t[k][0], 1) > 0:
            break
        v["eil_racha"] += 1
    return v


def cifras(v):
    """Lo que reemplaza a cada {{clave}} de las piezas."""
    eil, s, mes, em = v["eil"], v["sal"], v["mes"], v["eil_mes"]
    anio = pd.DateOffset(years=1)
    x = eil["expectativas"]
    saldo = x["suma"] - x["resta"]
    mensual = eil["rama"][0][1]
    resto = eil["rama"][1:]
    con = lambda fs: lista([f"{GRUPO[f[0]][0]} ({signo(f[2])})" for f in fs])
    caen = sorted([f for f in resto if f[2] < 0], key=lambda f: f[2])
    crecen = sorted([f for f in resto if f[2] > 0], key=lambda f: -f[2])
    tb = [f for f in eil["tam"][1:] if f[2] < 0]
    gba, inte = eil["agl"][1][2], eil["agl"][2][2]
    d, d0 = eil["despidos"], eil["despidos_hace_un_anio"]
    ventana = f"enero a {MESES[s.month - 1]}" if s.month > 1 else "enero"
    # la variación anual de la EIL va con signo invertido: el texto dice "x% menos puestos"
    return {
        "mes": largo(mes), "mes_antes": largo(mes - anio), "sal_mes": largo(s), "sal_corto": f"{MESES[s.month - 1][:3]}-{s.year}", "anio": str(s.year),
        "asal_M": n(v["asal_total"] / 1000, 2), "asal_baja": n(v["asal"]), "mono_sube": n(v["mono"]),
        "priv_baja": n(v["priv"]), "pub_baja": n(v["pub"]), "priv_M": n(v["priv_hoy"] / 1000, 2), "priv_max": n(v["priv_max"] / 1000, 2),
        "priv_ia": n(v["priv_ia"]), "abr26": n(v["abr26"]), "abr24": n(v["abr24"]), "abr19": n(v["abr19"]),
        "med_ia": n(v["med_ia"], 1), "med_nov": n(v["med_nov"], 1), "prom_nov": n(v["prom_nov"], 1),
        "med_2017": n(v["med_2017"]), "prom_2017": n(v["prom_2017"]), "racha": str(v["racha"]),
        "cob": n(v["cob"]), "cob_antes": n(v["cob_antes"]), "cob_bruto": n(v["cob_bruto"]), "cob_can": n(v["cob"] / 100, 2),
        "sueldo": n(round(v["sueldo"], -3)), "canasta": n(round(v["canasta"], -3)),
        "mal": str(v["mal"]), "meses": str(v["meses"]), "anios_sin": str(((v["sal"].year - 2018) * 12 + v["sal"].month - 8) // 12),
        "cbt_ia": n(v["cbt_ia"], 1), "ipc_ia": n(v["ipc_ia"], 1),
        "smvm": n(v["smvm"]), "smvm_mes": largo(v["smvm_mes"]), "smvm_real": n(v["smvm_real"]), "smvm_real_mes": largo(v["smvm_real_mes"]),
        "smvm_med": n(v["smvm_med"]), "smvm_med17": n(v["smvm_med17"]),
        "ipc_ant": n(v["ipc_mes"].iloc[0], 1), "ipc_ult": n(v["ipc_mes"].iloc[1], 1),
        "ipc_ant_mes": MESES[v["ipc_mes"].index[0].month - 1], "ipc_ult_mes": largo(v["ipc_mes"].index[1]),
        "br": n(v["br"], 1), "br_mes": largo(v["br_mes"]), "br_prom": n(v["br_prom"], 1), "br_med": n(v["br_med"], 1), "br_nov": n(v["br_nov"], 1), "br_sube": n(round(v["br"], 1) - round(v["br_nov"], 1), 1),
        "br_ia": n(round(v["br"], 1) - round(v["br_antes"], 1), 1), "br_anio": n(v["br_anios"].iloc[-1], 1), "br_2017": n(v["br_anios"].iloc[0], 1),
        "br_verano": n(v["br_verano"]), "br_resto": f"{n(v['br_resto'].min())} a {n(v['br_resto'].max())}", "ventana": ventana,
        "eil_mes": largo(em), "eil_mes_antes": largo(em - anio), "ent": n(v["ent"], 1), "sal": n(v["sale"], 1),
        "eil_mensual": f"quedó igual que en {MESES[(em.month - 2) % 12]}" if mensual == 0 else
                       f"{'creció' if mensual > 0 else 'cayó'} {n(mensual, 1)}% contra {MESES[(em.month - 2) % 12]}",
        "eil_ia": n(eil["rama"][0][2], 1), "eil_racha": str(v["eil_racha"]),
        "ent_min": n(min(v["ent_mismo_mes"]), 1), "ent_max": n(max(v["ent_mismo_mes"]), 1),
        "desp_mil": n(d * 10), "desp_miles": n(d / 100 * PUESTOS_EIL * 1000),
        "desp_comp": "menos que hace un año" if d < d0 else "igual que hace un año" if d == d0 else "más que hace un año",
        "ramas_caen": "perdieron puestos " + con(caen),
        "ramas_crecen": ("Solo " + ("crecieron " if len(crecen) > 1 or GRUPO[crecen[0][0]][1] else "creció ") + con(crecen) + ".") if crecen else "Ninguna actividad creció.",
        "tamanos": f"Por tamaño, cayeron {con(tb)}.".replace(" y las empresas grandes", " y las grandes") if tb else "Por tamaño, ningún grupo cayó.",
        "gba": f"El Gran Buenos Aires {'cae' if gba < 0 else 'crece'} más que el interior ({signo(gba)} contra {signo(inte)})."
               if gba * inte > 0 and abs(gba) > abs(inte) else f"El Gran Buenos Aires varió {signo(gba)} y el interior, {signo(inte)}.",
        "exp_igual": n(x["igual"]), "exp_suma": n(x["suma"], 1), "exp_resta": n(x["resta"], 1),
        **{f"exp_{k}_css": str(x[k]) for k in x},
        "exp_de_diez": {8: "Ocho", 9: "Nueve"}.get(int(x["igual"] // 10), "?"),
        "exp_texto": "Para los próximos tres meses, son " + ("más las empresas que esperan achicarse que las que esperan tomar gente"
                     if saldo < 0 else "más las empresas que esperan tomar gente que las que esperan achicarse")
                     + f" ({n(max(x['suma'], x['resta']), 1)}% contra {n(min(x['suma'], x['resta']), 1)}%).",
    }


def afirmaciones(v):
    """(lo que dice el texto, si sigue siendo cierto)"""
    eil, x = v["eil"], v["eil"]["expectativas"]
    return [
        ("Título: hay menos asalariados, privados y públicos, que en noviembre de 2023", v["priv"] < 0 and v["pub"] < 0),
        ("Título: creció el monotributo", v["mono"] > 0),
        ("Tablero: el monotributo es la única modalidad que crece", not v["otros_crecen"]),
        ("Título: el salario mediano no se recupera (abajo de nov-2023 y de 2017)", v["med_nov"] < 0 and v["med_2017"] < 0),
        ("El salario mediano compra menos que hace un año", v["med_ia"] < 0),
        ("Tablero: hace {racha} meses que el sueldo típico pierde contra la inflación (al menos 2)", v["racha"] >= 2),
        ("«Desde fines de 2025 vuelve a perder»", v["racha"] >= (v["sal"].year - 2025) * 12 + v["sal"].month - 11),
        ("La brecha entre promedio y mediana es la más alta desde 2017", v["br_anios"].idxmax() == v["br_anios"].index[-1]),
        ("Desde noviembre de 2023 el promedio sube y la mediana baja", v["br_prom"] > 0 > v["br_med"]),
        ("La brecha se abrió desde noviembre de 2023 y en el último año", v["br"] > v["br_nov"] and v["br"] > v["br_antes"]),
        ("La brecha es más alta de enero a abril", v["br_verano"] > v["br_resto"].max()),
        ("Un sueldo típico de bolsillo no cubre la canasta y en bruto sí", v["cob"] < 99.5 and v["cob_bruto"] >= 100),
        ("La cobertura cayó en el último año porque la canasta subió más que el IPC", v["cob"] < v["cob_antes"] and v["cbt_ia"] > v["ipc_ia"]),
        ("La canasta solo se cubrió entre 2017 y agosto de 2018", v["bien"][0].year == 2017 and v["bien"][-1] == pd.Timestamp("2018-08-01")),
        ("Cobertura: máximo en julio de 2017 y mínimo en marzo de 2024", v["cob_max"] == pd.Timestamp("2017-07-01") and v["cob_min"] == pd.Timestamp("2024-03-01")),
        ("El empleo privado llegó a su máximo en agosto de 2023", v["priv_max_mes"] == pd.Timestamp("2023-08-01")),
        ("El empleo privado está casi igual que en 2019 (hasta 1%)", abs(v["priv_hoy"] / v["priv_2019"] - 1) <= 0.01),
        ("Casi todo lo que se ganó entre 2019 y 2023 ya se perdió", (v["priv_max"] - v["priv_hoy"]) / (v["priv_max"] - v["priv_2019"]) >= 0.85),
        ("Hay menos asalariados privados que hace un año", v["priv_ia"] < 0),
        ("El salario mínimo perdió poder de compra desde noviembre de 2023 y pesa menos que en 2017", v["smvm_real"] < 0 and v["smvm_med"] < v["smvm_med17"]),
        ("EIL: hay menos puestos que hace un año y van varios meses sin crecer", eil["rama"][0][2] < 0 and v["eil_racha"] >= 2),
        ("EIL: entra casi la misma gente que sale (hasta 0,2)", round(abs(v["ent"] - v["sale"]), 1) <= 0.2),
        ("EIL: se contrata menos que en el mismo mes de 2005 a 2012", v["ent"] < min(v["ent_mismo_mes"])),
        ("Recorrido: entra y sale mucha menos gente que al comienzo de la serie (2005)", v["flujo"][0] < .75 and v["flujo"][1] < .75),
        ("EIL: se despide poco (hasta 0,8 cada 100 y no más que hace un año)", eil["despidos"] <= min(0.8, eil["despidos_hace_un_anio"])),
        ("EIL: «la caída no es pareja»: hay ramas que caen", any(f[2] < 0 for f in eil["rama"][1:])),
        ("EIL: ocho o nueve de cada diez empresas no esperan cambios", 80 <= x["igual"] < 100),
        ("P.D.: desde septiembre de 2018 el sueldo no cubrió la canasta ningún mes", v["bien"][-1] < pd.Timestamp("2018-09-01")),
    ]
