# Posdata:

**Ah, y una cosa más: el dato.**

Sitio de Posdata:, informes mensuales de sociología con datos, por Diego Tomás Araujo Poumé.

## Cómo está organizado

- `index.html`: la página principal (presentación, informes, servicios, sobre mí, contacto).
- `assets/posdata.css`: colores, tipografías y estilos de la marca. Todas las páginas lo usan.
- `assets/puntos.js`, `figuras.js` e `informe.js`: el motor de las personitas, las figuras que comparten el inicio y los informes, y el que las anima en cada informe.
- `assets/recorrido.js` y `assets/recorrido.css`: la línea que baja por el informe y arma los gráficos con el scroll.
- `assets/informe.css`: la identidad de los informes (letra, logo, colores, cabecera y P.D.). Se carga después de los estilos propios de cada uno.
- `informes/plantilla.html`: la plantilla de un informe. No se publica en el menú.
- `informes/01.html`, `02.html`…: un archivo por informe.
- `tecnica/`: piezas didácticas sobre cómo se hace un trabajo con datos (por ejemplo, `modelo-predictivo.html`). Van en la página de inicio con la etiqueta "Técnica".
- `informes/img/`: los gráficos de los informes.
- `informes/fuentes/NN/`: datos, piezas y script (`armar.py`) de cada informe interactivo. Cada carpeta tiene su README con los pasos.

## Cómo publicar un informe nuevo

Los informes interactivos (desde el N° 01) se arman con `informes/fuentes/NN/armar.py`: copiá la carpeta del informe anterior y seguí su README. Para un informe simple, sin gráficos interactivos:

1. Copiá `informes/plantilla.html` con el número de archivo que sigue, por ejemplo `informes/05.html`.
2. Reemplazá todo lo que está entre corchetes.
3. Subí los gráficos a `informes/img/`.
4. Sumá el informe a `index.html` (ver "Página de inicio").

## Títulos y tipos de informe

- Los informes no llevan número a la vista. `01`, `02`, `03` y `04` son solo nombres de archivo y de carpeta, y no se cambian para no romper enlaces.
- **Los que se actualizan** se titulan por tema ("Empleo y salario registrado: situación y evolución", "Pronóstico electoral: el balotaje de 2027"). El hallazgo del momento va en la bajada (`.h1sub`) y la fecha de los datos, a la vista.
- **Los que no se actualizan son técnicos.** Cuentan el método y la forma de trabajar. El resultado aparece como ejemplo, y cierran con una conclusión técnica y de opinión.
- El informe de los dos modelos no nombra la ciudad del ejemplo: cuenta el método y lo que permite hacer.
- El modelo electoral es propio de Posdata: y lo que hace se llama pronóstico.

## Cómo se escribe

Los informes los lee gente que no sabe estadística. El rigor no se pierde: pasa a la explicación plegada y a la metodología.

- **Dos capas.** Cabecera, título, bajada y epígrafe de cada gráfico se entienden solos, sin ningún término técnico. El nombre técnico aparece una vez, adentro de la explicación y después de decirlo en criollo ("se llama voto egotrópico").
- **La explicación plegada suma, no repite.** Quien la abre ya leyó el título, la bajada y el epígrafe. Contesta lo que viene después: por qué pasó, cómo se sabe, a quién le toca y qué no se puede afirmar. Cuatro o cinco párrafos cortos, uno por idea. La negrita del comienzo es la respuesta y el resto la justifica. Una cifra que no ayuda a entender va a la metodología o al tablero.
- **El título responde la pregunta** que tiene arriba. La bajada enseña a leer el gráfico: qué es cada punto o barra y qué quiere decir que suba o baje.
- **Una palabra por cosa**, igual en el texto y en el tablero: sueldo típico (mediana; se explica la primera vez: la mitad cobra más y la mitad, menos), en blanco (registrado), informal (sin aportes), Estado (sector público), de bolsillo (neto), canasta (lo que una familia necesita gastar para no ser pobre), compra menos (en términos reales), gobierno (oficialismo), "2023, lo que pasó" y "2027, el pronóstico" (real y proyectado), rubro o actividad (rama).
- **Departamento** se explica siempre: cada parte en que se divide una provincia, partido en Buenos Aires y comuna en la Ciudad.
- **Números que se puedan imaginar:** "43 de cada 100 votos" antes que un coeficiente. La correlación y el R² van en la explicación, con una frase que diga qué miden.
- Los límites se dicen igual ("no alcanza para decir que uno causó al otro"). Simplificar no es afirmar más de lo que dicen los datos.
- En los informes técnicos vale lo mismo para la cabecera y el recorrido. El paso completo puede usar los términos del método.

## Paleta

Abismo #013440 · Petróleo #234D68 · Pizarra #566B81 · Rosa #F66C89 · Rosa texto #C7375A · Papel #F5F3F0.

Regla: una sola cosa en rosa por pieza, el dato.

## Estética de los informes

- Cabecera sobre Abismo: a la izquierda, título y resumen; a la derecha, una figura de personitas con el dato principal. Sin círculos ni líneas decorativas.
- El tablero conserva su diseño propio: panel claro sobre Abismo, KPI alternados en rosa y Abismo, IBM Plex. `assets/informe.css` no lo toca (reglas con `:not(.db *)`). Las cifras destacadas van solo ahí y cambian con los controles.
- La estética no saca información: si una figura reemplaza a un gráfico, el dato que se pierde va en el epígrafe.
- Las figuras van en la cabecera. En el tablero no hay personitas. La P.D. cierra con el logo grande, y la personita saluda.
- El movimiento del tablero (`assets/tablero.js`; N° 01, N° 02 y modelo predictivo) solo muestra el camino hasta el dato: al abrir una pestaña las líneas se dibujan, y al mover un control cada punto va de donde estaba a donde queda. Dura menos de un segundo y el final es igual al tablero sin movimiento.
- En las tarjetas del N° 01, el N° 02 y el modelo predictivo la variación va en negrita sobre una etiqueta blanca: roja si baja, verde si sube. El fondo de la tarjeta no cambia. Una suba que no es buena noticia (la brecha) queda neutra.
- Los mapas y mosaicos del N° 01 y el N° 02 (`assets/mosaico.js`) usan una misma escala: coral si baja, gris si no se mueve, azul si sube. El título dice el dato y se recalcula con el período.
- Cada pestaña del tablero lleva "Posdata:" como marca de agua, detrás del gráfico y sin tapar rótulos. El lugar se elige en `assets/informe.js`. Los gráficos del recorrido la llevan también, encima y apenas visible (`.agua` en `assets/recorrido.css`).
- En la computadora el tablero entra entero en la pantalla y mide lo mismo en todas las pestañas (probar desde 1024 × 640 y 1280 × 600). Si algo no entra, se acorta el texto o se saca contenido antes de achicar la letra. En el celular sigue el scroll normal.
- **Recorrido (`assets/recorrido.js` y `assets/recorrido.css`).** Lo llevan todos los informes menos el de vivienda. El informe cuenta primero una historia que se arma al bajar y deja el tablero al final ("Ahora explorá los datos a tu manera"). Una línea sale del gráfico de la cabecera y la personita del logo la sigue: llena es el dato, punteada es el camino al gráfico siguiente. Depende solo del scroll, no lo frena ni lo cambia, y con «menos movimiento» queda todo dibujado. La línea pasa siempre por debajo de los botones de la cabecera y no cruza textos. Mientras espera, la personita invita a bajar con un globito ("Deslizá para abajo y te voy contando") y hasta el primer gráfico dice "Seguime" (en el celular se calla al salir, para no tapar el texto). Si su lugar quedó debajo de la primera pantalla, se asoma en la esquina con el mismo globito hasta que se baja un poco. Hay tres tipos de gráfico: `linea`, `escalones` (barras que la personita sube o baja) y `nube` (puntos con su recta). La explicación larga de cada apartado va plegada al lado de su gráfico, o debajo y a todo el ancho con la clase `ancha`.
- En el informe de vivienda, sin recorrido, después del tablero van pocos apartados plegables, sin anidar, y el P.D. Todo el informe va sobre Abismo. El método va en un documento aparte.
- Pocas etiquetas sobre los títulos, solo las que informan.
- Las negritas, leídas solas, forman un texto que se entiende de corrido.
- En temas electorales, violeta para La Libertad Avanza.
- Las skills de diseño que usa Claude están en `.claude/skills/`.

## Página de inicio

- La animación es una multitud que pasa de una figura a otra. Cada unidad son los dos puntos del logo hechos personita. Cuando la figura está armada, saludan en ola. `assets/puntos.js` es el motor, `assets/figuras.js` tiene las figuras y `assets/inicio.js`, los datos (`DATOS`) y el recorrido.
- La portada abre y cierra con "Pd:" y la personita que saluda. En el medio muestra solo los tres informes que se actualizan, con la misma figura de su nota.
- Las figuras de los informes técnicos cuentan el método: `bosque` (un random forest contra la regla más simple) y `dosModelos` (el precio separado en partes y el ingreso estimado por zona, en tres pasos).
- Las secciones alternan abismo y blanco, para que se note dónde empieza cada una.
- El mapa con la lupa de servicios está en `servicios()` de `assets/inicio.js`. Es un dibujo de la Argentina, no un dato: cada personita ocupa un pedazo de territorio.
- El dato del N° 01 lo escribe `informes/fuentes/01/armar.py` en `index.html` con cada actualización mensual. Los demás se cambian en `DATOS` y en la frase de `index.html`.
- Para sumar un informe: copiar un `<article class="informe-nota">`, ponerlo primero y darle una figura propia en `figuras.js`. Cada figura muestra un antes y un después con un dato del informe. Sumar también su remate en `.remates` (`data-de` con el nombre de la figura): un número que el gráfico no dice. El del N° 01 se calcula solo, y su figura es el mismo gráfico que abre el informe (`lineaSalario` en `figuras.js`).
- Tipografías: Instrument Serif para títulos y cifras grandes, Instrument Sans para todo lo demás. Sin letra de máquina de escribir.
- Lo que no usamos: tarjetas numeradas, barritas de color, etiquetas en mayúsculas sobre los títulos, flechas decorativas y contenido repetido.
