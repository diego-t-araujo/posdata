# Posdata:

**Ah, y una cosa más: el dato.**

Sitio de Posdata:, informes mensuales de sociología con datos, por Diego Tomás Araujo Poumé.

## Cómo está organizado

- `index.html`: la página principal (presentación, informes, servicios, sobre mí, contacto).
- `assets/posdata.css`: colores, tipografías y estilos de la marca. Todas las páginas lo usan.
- `assets/puntos.js`, `figuras.js` e `informe.js`: el motor de las personitas, las figuras que comparten el inicio y los informes, y el que las anima en cada informe.
- `assets/informe.css`: la identidad de los informes (letra, logo, colores, cabecera y P.D.). Se carga después de los estilos propios de cada uno.
- `informes/plantilla.html`: la plantilla de un informe. No se publica en el menú.
- `informes/01.html`, `02.html`…: un archivo por informe.
- `tecnica/`: piezas didácticas sobre cómo se hace un trabajo con datos (por ejemplo, `modelo-predictivo.html`). Van en el archivo de informes con la etiqueta "Técnica", sin número.
- `informes/img/`: los gráficos de los informes.
- `informes/fuentes/NN/`: datos, piezas y script (`armar.py`) de cada informe interactivo. Cada carpeta tiene su README con los pasos.

## Cómo publicar un informe nuevo

Los informes interactivos (desde el N° 01) se arman con `informes/fuentes/NN/armar.py`: copiá la carpeta del informe anterior y seguí su README. Para un informe simple, sin gráficos interactivos:

1. Copiá `informes/plantilla.html` con el número que sigue, por ejemplo `informes/02.html`.
2. Reemplazá todo lo que está entre corchetes.
3. Subí los gráficos a `informes/img/`.
4. Sumá el informe a `index.html` (ver "Página de inicio").

## Paleta

Abismo #013440 · Petróleo #234D68 · Pizarra #566B81 · Rosa #F66C89 · Rosa texto #C7375A · Papel #F5F3F0.

Regla: una sola cosa en rosa por pieza, el dato.

## Estética de los informes

- Cabecera sobre Abismo: a la izquierda, título y resumen; a la derecha, una figura de personitas con el dato principal. Sin círculos ni líneas decorativas.
- El tablero conserva su diseño propio: panel claro sobre Abismo, KPI alternados en rosa y Abismo, IBM Plex. `assets/informe.css` no lo toca (reglas con `:not(.db *)`). Las cifras destacadas van solo ahí y cambian con los controles.
- La estética no saca información: si una figura reemplaza a un gráfico, el dato que se pierde va en el epígrafe.
- Las figuras van en la cabecera y en la P.D. En el tablero no hay personitas.
- El movimiento del tablero (`assets/tablero.js`, por ahora en el N° 01) solo muestra el camino hasta el dato: al abrir una pestaña las líneas se dibujan, y al mover un control cada punto va de donde estaba a donde queda. Dura menos de un segundo y el final es igual al tablero sin movimiento.
- En las tarjetas del N° 01 la variación va en negrita sobre una etiqueta blanca: roja si baja, verde si sube. El fondo de la tarjeta no cambia. Una suba que no es buena noticia (la brecha) queda neutra.
- El mapa y el mosaico de sectores del N° 01 usan una misma escala: coral si baja, gris si no se mueve, azul si sube. El título dice el dato y se recalcula con el período.
- Cada pestaña del tablero lleva "Posdata:" como marca de agua, detrás del gráfico y sin tapar rótulos. El lugar se elige en `assets/informe.js`.
- En la computadora el tablero entra entero en la pantalla y mide lo mismo en todas las pestañas (probar desde 1024 × 640 y 1280 × 600). Si algo no entra, se acorta el texto o se saca contenido antes de achicar la letra. En el celular sigue el scroll normal.
- Después del tablero, pocos apartados plegables, sin anidar, y el P.D. Todo el informe va sobre Abismo. El método va en un documento aparte.
- Pocas etiquetas sobre los títulos, solo las que informan.
- Las negritas, leídas solas, forman un texto que se entiende de corrido.
- En temas electorales, violeta para La Libertad Avanza.
- Las skills de diseño que usa Claude están en `.claude/skills/`.

## Recibir los informes por mail

- `assets/suscribir.js` dibuja el formulario en la portada (debajo de la lista de informes) y al final de cada informe (debajo de la P.D., lo carga `assets/informe.js`). El estilo está en `assets/suscribir.css`.
- Mientras `ACCION` esté vacía, no se muestra nada. Para activarlo, poner ahí la dirección del formulario integrado de MailerLite y probar un alta real antes de publicar.
- En MailerLite, dejar activada la confirmación por mail (doble opt-in): el mensaje del formulario la anuncia.

## Página de inicio

- La animación es una multitud que pasa de una figura a otra. Cada unidad son los dos puntos del logo hechos personita. Cuando la figura está armada, saludan en ola. `assets/puntos.js` es el motor, `assets/figuras.js` tiene las figuras y `assets/inicio.js`, los datos (`DATOS`) y el recorrido.
- Las secciones alternan abismo y blanco, para que se note dónde empieza cada una.
- El mapa con la lupa de servicios está en `servicios()` de `assets/inicio.js`. Es un dibujo de la Argentina, no un dato: cada personita ocupa un pedazo de territorio.
- El dato del N° 01 lo escribe `informes/fuentes/01/armar.py` en `index.html` con cada actualización mensual. Los demás se cambian en `DATOS` y en la frase de `index.html`.
- Para sumar un informe: copiar un `<article class="informe-nota">`, ponerlo primero y darle una figura propia en `figuras.js`. Cada figura muestra un antes y un después con un dato del informe. Sumar también su remate en `.remates` (`data-de` con el nombre de la figura): un número que el gráfico no dice. El del N° 01 se calcula solo.
- Tipografías: Instrument Serif para títulos y cifras grandes, Instrument Sans para todo lo demás. Sin letra de máquina de escribir.
- Lo que no usamos: tarjetas numeradas, barritas de color, etiquetas en mayúsculas sobre los títulos, flechas decorativas y contenido repetido.
