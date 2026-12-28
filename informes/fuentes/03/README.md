# Fuentes del informe N° 03: proyección del balotaje 2027 (diciembre 2026)

Todo lo necesario para volver a armar `informes/03.html`.

## Qué hay en esta carpeta

| Archivo | Qué es |
| --- | --- |
| `armar.py` | Arma el informe. Lee los datos, calcula los totales por provincia y une las piezas en un solo HTML. |
| `votos_portada.py` | Dibuja el semicírculo de 100 votos de la portada y de la cabecera del informe (`informes/img/portada-03-votos.svg`). Si cambia la proyección, correrlo y actualizar a mano las cifras de `index.html` y `cuerpo.html`. |
| `piezas/cabeza.html` | Estilos: identidad Posdata: y la estética del informe de Mercedes (`../04/v3/cabeza.html`): tablero claro sobre Abismo, KPI alternados y apartados sobre Abismo. Violeta para Milei (el color de La Libertad Avanza), coral para Kicillof. |
| `piezas/cuerpo.html` | Textos: cabecera, tablero de una pantalla (pestañas mapa, quiénes cambian de lado, provincias), tres apartados plegables, enlace a la metodología y P.D. |
| `piezas/graficos.js` | Gráficos y tablero. El lugar elegido (país o provincia) mueve los KPI, el mapa, los flujos 2023 → 2027 y las provincias; todo se calcula desde los datos por departamento. |
| `../../metodologia-balotaje-2027.md` | El método completo (modelo, validación, escenarios, falacia ecológica, límites y fuentes). El informe lo enlaza. |
| `datos/proyeccion_2027_departamento.csv` | Por departamento: electores, % Milei 2023 (real) y 2027 (proyectado), % Unión por la Patria 2023 real y predicho por el modelo entrenado con 2015 y 2019. |
| `datos/escenarios.csv` | % Milei 2027 según método (regresión, random forest, regla simple) y supuesto de ingreso. |
| `datos/intervalo_2027_departamento.csv`, `datos/intervalo_2027_provincia.csv` | Intervalo del 95% de Milei 2027 por departamento, por provincia y del país (`PAIS`). Salen de `src/extra/intervalo_2027.py`, en el repositorio del trabajo. |
| `datos/intervalo_validacion.csv` | Control del intervalo con los balotajes de 2015 y 2023 escondidos. No lo usa `armar.py`; respalda las cifras del texto. |
| `datos/geo_departamentos.json` | Contornos de los departamentos como trazos SVG ya proyectados (mapa del país y detalle del AMBA). `armar.py` pone los contornos finos del AMBA en el mapa del país, para que la Ciudad se lea al acercarse. |

## Cómo se arma

Desde esta carpeta:

```
python armar.py
```

Escribe `informes/03.html`. Necesita `pandas`.

## De dónde salen los datos

- **Proyección y escenarios**: trabajo final "Predicción de elecciones presidenciales por departamento" (Modelado y Gestión de Datos, UNTREF). Modelo predictivo: regresión lineal del % del oficialismo nacional con voto anterior, nueve indicadores de posición social (censos 2010 y 2022) y cambio del ingreso real (EPH + censo), sin efectos fijos de provincia. Escenario principal de ingreso: mediana del IPCF de la EPH, 1er semestre de 2026 (−2% frente a 2023).
- **Mapa**: radios censales 2010 (INDEC, copia en source.coop `nlebovits/censo-argentino`) unidos por provincia y departamento, proyección cónica conforme de Lambert y simplificados (2,5 km el país, 120 m el AMBA). Se sacan 94021 y 94028 (Antártida e islas del Atlántico Sur). De 94999 se dibujan solo las Islas Malvinas, como sin dato. Lezama y Tolhuin no tienen contorno propio en 2010 y quedan dentro de sus departamentos de origen.
- **Cuánto pesa cada lugar** (pestaña Mapa): la diferencia entre los dos candidatos en cada provincia o departamento, en puntos, por su parte del padrón. Los puntos de todos los lugares suman el resultado del país o de la provincia. Usa electores y no votos emitidos, igual que los totales del informe.
- **Latinobarómetro** (latinobarometro.org): regresión logística de la aprobación del gobierno contra la evaluación económica del país y la personal, Argentina, olas 2011, 2013, 2015, 2018, 2020, 2023 y 2024. Coeficientes con todas las olas: país a futuro 0,73, personal a futuro 0,29 (≈ 2,5 veces). Los microdatos no se redistribuyen; el cálculo está en el repositorio del trabajo.
- **Zuban Córdoba**: última encuesta nacional publicada antes de cada elección (informes en zubancordoba.com).

## Para actualizar

Cuando haya EPH nueva o candidatos confirmados, volver a correr la proyección en el repositorio del trabajo y también los intervalos, y reemplazar los CSV de `datos/`. Los textos de `cuerpo.html`, algunos títulos de `graficos.js` y `metodologia-balotaje-2027.md` tienen cifras escritas a mano: revisarlos.
