# Fuentes del informe N° 04: oferta y demanda de lotes en Mercedes (diciembre 2026)

Todo lo necesario para volver a armar `informes/04.html`, un tablero con cinco pestañas
(oferta, demanda, requisitos y atrasos, oferta y demanda, cómo se hizo). En pantallas de
escritorio cada pestaña entra en una sola pantalla.

| Archivo | Qué es |
| --- | --- |
| `armar.py` | Une `v2/cabeza.html` + `v2/cuerpo.html` + datos + `v2/app.js` en un solo HTML. Solo usa la biblioteca estándar. |
| `v2/cabeza.html` | Estilos: identidad Posdata:, tarjetas elevadas y grillas de cada pestaña. |
| `v2/cuerpo.html` | Estructura y textos fijos. Las cifras `{{clave}}` salen del tablero de oferta; otras están escritas a mano. |
| `v2/app.js` | Oferta (selector de zona, USD/m² o lote de 300 m²), simulador de demanda, requisitos, atrasos, cruce oferta-demanda, pestañas y método. |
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
