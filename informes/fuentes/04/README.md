# Fuentes del informe técnico "Estudio de mercado de vivienda: modelo hedónico y SAE" (Mercedes, diciembre 2026)

Todo lo necesario para volver a armar `tecnica/estudio-mercado-vivienda.html` (antes `informes/04.html`, que ahora redirige): un informe largo con la estética de Posdata:
y, en el medio, un tablero que ocupa una pantalla (pestañas oferta, demanda, oferta y demanda).

| Archivo | Qué es |
| --- | --- |
| `armar.py` | Une todo en un solo HTML. Solo usa la biblioteca estándar. |
| `v3/cabeza.html` | Estilos: base Posdata: (N° 03), estilos del tablero de precios y estilos del tablero, estos últimos limitados a `.db`. |
| `v3/cabecera.html` | Cabecera con la curva, cifras clave y botón al tablero. |
| `oferta/graficos.js` | Gráfico de servicios y precio por zona. |
| `v3/tablero.html` | El tablero de una pantalla. |
| `v3/lectura.html`, `v3/metodo.html`, `v3/cierre.html` | Los dos desplegables (precio y demanda), el enlace a `tecnica/metodologia-estudio-mercado-vivienda.md` y la P.D. Cifras escritas a mano: revisarlas si cambian los datos. |
| `mapa/armar_zonas.py`, `mapa/zonas.json` | Zonas según la zonificación municipal y calles, para el mapa de la pestaña Oferta. Solo zonas, ningún aviso. El precio de cada rótulo sale de `oferta/datos_tablero.json`, que tiene que estar calculado con esta misma división. |
| `mapa/armar_mapa.py`, `mapa/radios.csv`, `mapa/calles.json` | Calles de la ciudad pintadas por zona del mapa anterior, ya no se usan. Solo zonas, ningún aviso. |
| `v3/app.js` | Tablero (selector de zona, simulador, cruce), gráficos del relato y curva de la cabecera. |
| `oferta/datos_tablero.json`, `oferta/valores_tablero.py` | Agregados del tablero de precios del estudio (por tramo y zona) y la función que arma las cifras del texto. |
| `datos/hogares.json` | Población sintética de Mercedes agrupada: `[zona, tenencia (0 propietario, 1 inquilino, 2 otro), ingreso familiar medio en $ de oct-2026, adultos equivalentes, hogares, de ellos con jefe asalariado registrado, con 2+ perceptores, con jefe < 45 años]`. |
| `datos/cuadros.json` | Canasta básica, dólar, rasgos, panel de atrasos y validación. |
| `datos/puente.json` | Precio de un lote de 300 m² por zona según el modelo de oferta. |

## De dónde salen los datos

- Oferta: relevamiento semanal de Zonaprop, Argenprop y Mercado Libre y modelo de precios hedónicos (repositorio del estudio, `analisis/tablero/` y `dashboard/`).
- Demanda: hogares de la EPH (INDEC, 2025-T3 a 2026-T2, región pampeana y partidos del GBA) recalibrados por *raking* a los totales del censo 2022 de cada radio de Mercedes (`analisis/demanda_solvente/`, que genera `hogares.json` y `cuadros.json`).

## Cómo se arma

```
python armar.py
```
