# Fuentes del informe N° 01 — Empleo y salario real

Todo lo necesario para volver a armar `informes/01.html` y para preparar el informe siguiente.

## Qué hay en esta carpeta

| Archivo | Qué es |
| --- | --- |
| `armar.py` | Arma el informe. Lee los datos, calcula las series y une las piezas en un solo HTML. |
| `textos.py` | Calcula las cifras de los textos y controla que lo que dicen los títulos y análisis siga siendo cierto. |
| `actualizar.py` | Baja los datos nuevos (API del INDEC, planillas de SIPA y EIL), los controla contra los publicados y reescribe los CSV. |
| `mapa.py` | Une los departamentos del N° 03 en provincias. Se corre solo si cambia el contorno (necesita `shapely`). |
| `sql_bigquery.py` | Escribe el SQL que pone al día la tabla de BigQuery. |
| `actualizar_01.ipynb` | Lo mismo en un cuaderno de Colab, con descarga del borrador y carga opcional en BigQuery. |
| `piezas/cabeza.html` | Estilos: identidad Posdata: y la estética del informe de Mercedes, como en el N° 03 (tablero claro sobre Abismo, KPI alternados, apartados sobre Abismo). |
| `piezas/cuerpo.html` | Textos: cabecera, recorrido de cuatro gráficos con su explicación plegada, tablero de una pantalla (empleo, evolución, contrataciones, sueldos, canasta, brecha), enlace a la metodología y P.D. |
| `piezas/graficos.js` | Gráficos y tablero. El período elegido mueve los KPI y los gráficos de empleo, sueldos y canasta. Los cuatro gráficos del recorrido salen de los mismos datos (`recorrido(...)`) y se actualizan solos. |
| `piezas/metodologia.md` | Metodología. `armar.py` la escribe en `informes/metodologia-empleo-y-salario.md`: editar acá, no allá. |
| `../../metodologia-empleo-y-salario.md` | Fuentes, cálculos y límites. El informe lo enlaza. |
| `datos/ipc.csv` | IPC nivel general (INDEC), desde dic-2016. |
| `datos/emp.csv` | Empleo registrado por modalidad (SIPA), en miles, desde 2012. |
| `datos/ramas.csv`, `datos/provincias.csv` | Asalariados privados por sector y por provincia (SIPA, hojas A.2.2 y A.5.2), en miles y sin estacionalidad, desde 2017. |
| `datos/mapa_provincias.json` | Contorno de las 24 provincias para el mapa. Lo arma `mapa.py` con los departamentos del N° 03; no cambia cada mes. |
| `datos/rem.csv` | Remuneración bruta mediana y promedio (SIPA), desde dic-2016. |
| `datos/smvm.csv` | Salario mínimo, vital y móvil, desde dic-2016. |
| `datos/canastas.csv` | CBA y CBT por adulto equivalente (INDEC), desde dic-2016. |
| `datos/eil.json` | Contrataciones (EIL): por rama, tamaño y aglomerado, entradas, salidas, despidos y expectativas. |
| `datos/excel/` | Planillas limpias con fórmulas: ingresos y trabajo, y SMVM. |

## Cómo se arma

Desde esta carpeta:

```
python armar.py
```

Escribe `informes/01.html`, la metodología y, en `index.html`, la fecha del informe y el dato de la animación de portada. Necesita `pandas`.

## Actualización mensual

La misma página se actualiza todos los meses, con la fecha de los datos a la vista. No se crea una edición nueva.

1. **Salario mínimo.** Sumar el mes a `datos/smvm.csv` si falta. Sale en [la página del Consejo del Salario](https://www.argentina.gob.ar/trabajo/consejodelsalario).
2. **Datos.** `python actualizar.py --api --bajar /tmp/planillas --fijar-mes --exportar /tmp/base_01.csv`. Busca solo las últimas planillas de SIPA y EIL. Con `--probar` muestra los cambios sin guardar. La clave de la API va en la variable `INDEC_API_TOKEN`, nunca en el repo.
3. **Página.** `python armar.py`. Las cifras de los textos se calculan solas. Si un título o un análisis dejó de ser cierto, avisa cuál y no escribe nada: se reescribe esa frase en `piezas/cuerpo.html`, se ajusta la afirmación en `textos.py` y se corre de nuevo.
4. **Publicar.** Subir a `main`. La corrida mensual de Claude publica sola.
5. **Base.** `python sql_bigquery.py REF` escribe el SQL que pone al día la tabla `informes.posdata_01`, con `REF` = el último commit ya cargado. Con `--control` da las filas y sumas para verificar. Desde Colab se carga el CSV del paso 2. BigQuery solo guarda: el cálculo corre en Claude o en Colab.

[Abrir el cuaderno en Colab](https://colab.research.google.com/github/diego-t-araujo/posdata/blob/main/informes/fuentes/01/actualizar_01.ipynb)

`actualizar.py` ubica cada serie de SIPA por sus valores, no por el nombre de la hoja. Si una serie no coincide con lo publicado, se detiene sin guardar.

## Qué calcula `armar.py`

- Salario real: remuneración nominal llevada a pesos de `MES_PRECIOS` con el IPC.
- Variación interanual real de la mediana y el promedio.
- Índices de empleo con base `BASE_EMPLEO` = 100.
- Brecha: promedio / mediana − 1.
- SMVM real y nominal.
- Canastas por adulto equivalente. La página multiplica por las unidades de cada hogar (1; 2,46; 3,09; 3,25).

## Qué NO se actualiza solo

- El salario mínimo (`datos/smvm.csv`).
- Las frases que explican el porqué de los números. `textos.py` controla las afirmaciones principales, no la interpretación.
- Los hechos históricos de `piezas/cuerpo.html` (por ejemplo, la caída de enero de 2024 o el pico de fines de 2024).
- Los puestos que cubre la EIL (`PUESTOS_EIL` en `textos.py`, 3,7 millones).

En las piezas, `{{clave}}` es una cifra que calcula `textos.py`. No escribir a mano una cifra que cambie todos los meses.

## Decisiones de método

- El período de comparación es desde noviembre de 2023. Se marca por la fecha, sin nombrar gestiones.
- La brecha se compara contra noviembre de 2023 sin usar meses de aguinaldo ni de bonos (junio, diciembre y de enero a abril).
- El tablero arranca en noviembre de 2023.
- Los gráficos de salario excluyen junio y diciembre, que incluyen aguinaldo.
- El mapa y los sectores van sin estacionalidad, porque la serie original engaña en las provincias con zafra (Tucumán). Por eso sus sumas difieren un poco de los totales.
- En las tarjetas, la variación va en rojo si baja y en verde si sube. La brecha queda neutra: que suba no es una buena noticia.
- La serie de empleo total es original, no desestacionalizada: comparar siempre contra el mismo mes de otro año.
- Salario neto estimado = bruto × 0,83 (11% jubilación, 3% obra social, 3% PAMI). No descuenta Ganancias ni cuota sindical.
- La familia tipo es el hogar 2 del INDEC: 4 integrantes, 3,09 adultos equivalentes.
- Deflactor: IPC-INDEC, que sigue con ponderaciones de la ENGHo 2004/05.
- En la planilla original de SIPA, las filas de remuneración de 2021 a 2024 estaban fuera de orden y las fórmulas interanuales daban mal. Los CSV de acá ya están ordenados y el cálculo se hace por fecha.

## Cómo preparar el informe siguiente

1. Copiar esta carpeta como `informes/fuentes/02/`.
2. Actualizar los CSV de `datos/` con los meses nuevos (mismas columnas). Revisar que el SIPA venga en orden.
3. En `armar.py`, cambiar `MES_PRECIOS` al último mes con datos de salario.
4. Reescribir `textos.py` para las cifras y afirmaciones del informe nuevo.
5. Revisar y reescribir los textos de `piezas/cuerpo.html`, con el tema como título y la fecha de los datos en la cabecera.
6. Correr `python armar.py` y abrir `informes/02.html` para revisarlo.
7. Sumar el informe a `index.html`, con su figura (ver "Página de inicio" en el README del sitio).
8. Subir los cambios a GitHub.

## Pendientes e ideas

- Sumar una línea de sensibilidad con un IPC de canasta 2017/18 (González-Rozada o Equilibra).
- Cruzar la brecha con percentiles de la EPH y sumar a los trabajadores informales.
- Simplificar los controles del apartado de canastas.
- Aclarar en los análisis que están escritos para la vista inicial de cada gráfico.
