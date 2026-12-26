# Fuentes del informe N° 02: sueldos por sector (noviembre 2026)

Todo lo necesario para volver a armar `informes/02.html`.

| Archivo | Qué es |
| --- | --- |
| `armar.py` | Une las piezas y los datos en un solo HTML. No necesita librerías. |
| `datos/series.json` | Series 2017 a 2026 ya calculadas. Público (`p`), privado registrado (`f`) e informal (`i`): sueldo mediano real (`med`), cocientes (`fi`, `pi`, `pf`), canastas que compra (`raz`), % de asalariados (`asal`) y de hogares (`hog`) que no llegan, y diferencia por hora a iguales características (`prima`). Además `smvm`, `cbt` e `infl`. Son las mismas que traía el informe publicado; el cálculo desde los microdatos de la EPH no está en este repositorio. |
| `piezas/cabeza.html` | Estilos: identidad Posdata: y la estética del informe de Mercedes, como en el N° 03. |
| `piezas/cuerpo.html` | Textos: cabecera, tablero (sueldos, brechas, canasta, salario mínimo), tres apartados plegables, enlace a la metodología y P.D. |
| `piezas/graficos.js` | Gráficos y tablero. El año elegido mueve los KPI de las cuatro pestañas. |
| `../../metodologia-sueldos-por-sector.md` | Fuentes, cálculos y límites. El informe lo enlaza. |

## Cómo se arma

```
python armar.py
```

Los títulos de las tarjetas, los textos de `cuerpo.html` y la metodología tienen cifras escritas a mano. Hay que revisarlos si cambian los datos.
