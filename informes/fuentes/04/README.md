# Fuentes del informe N° 04: oferta y demanda de lotes en Mercedes (diciembre 2026)

Todo lo necesario para volver a armar `informes/04.html`.

| Archivo | Qué es |
| --- | --- |
| `armar.py` | Une las piezas y los datos en un solo HTML: cabecera, Parte 1 oferta, Parte 2 demanda, Parte 3 cruce, método y P.D. Solo usa la biblioteca estándar. |
| `piezas/cabeza.html` | Estilos (identidad Posdata:, base del N° 03) más los del tablero de oferta y del simulador. |
| `piezas/cabecera.html`, `demanda.html`, `puente.html`, `metodo_demanda.html`, `cierre.html` | Textos. Tienen cifras escritas a mano: revisarlas si cambian los datos. |
| `piezas/graficos.js` | Curva de la cabecera, simulador (recalcula en el navegador), rasgos, atrasos, cruce y método. |
| `oferta/` | Copia del tablero de precios del estudio (`dashboard/` del repositorio): `cuerpo.html` (se toman sus secciones), `graficos.js`, `estilos.css`, `datos_tablero.json` (agregados por tramo y zona) y `valores_tablero.py` (completa las cifras `{{clave}}`). |
| `datos/puente.json` | Hogares que pueden pagar un lote de 300 m² al precio de cada zona según el modelo de oferta. |
| `datos/hogares.json` | Población sintética de Mercedes agrupada: `[zona, tenencia (0 propietario, 1 inquilino, 2 otro), ingreso familiar medio en $ de oct-2026, adultos equivalentes, hogares, de ellos con jefe asalariado registrado, con 2+ perceptores, con jefe < 45 años]`. |
| `datos/cuadros.json` | Canasta básica, dólar, rasgos, panel de atrasos y validación. |

## De dónde salen los datos

Estimación para áreas pequeñas: hogares de la EPH (INDEC, 2025-T3 a 2026-T2, región pampeana y partidos del GBA) recalibrados por *raking* a los totales del censo 2022 de cada radio de Mercedes. Código y validación en el repositorio del estudio (`analisis/demanda_solvente/`); los dos JSON se generan con `exportar_simulador.py`.

## Cómo se arma

```
python armar.py
```
