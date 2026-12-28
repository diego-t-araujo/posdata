# Metodología de la proyección del balotaje 2027

Documento metodológico del informe N° 03 de Posdata, [El modelo de Posdata, que le erró a 2023 por un punto, ve el balotaje de 2027 empatado](https://diego-t-araujo.github.io/posdata/informes/03.html), diciembre de 2026.

## 1. El modelo

**De quién es.** Es un modelo propio, construido por Diego Tomás Araujo Poumé para Posdata. No es de una consultora ni una encuesta.

**Qué se predice.** El porcentaje de votos afirmativos del oficialismo nacional en cada departamento, en la vuelta que definió cada elección. Son el balotaje de 2015 (Scioli), la primera vuelta de 2019 (Macri) y el balotaje de 2023 (Massa). Para 2027, el oficialismo es Milei.

**Con qué.** El voto al mismo espacio en la elección anterior; nueve indicadores de posición social de los censos 2010 y 2022 (necesidades básicas insatisfechas, nivel educativo, cobertura de salud, asalariados, inquilinos, edad, sexo, ruralidad y computadora en el hogar); y el cambio del ingreso real de cada departamento, estimado combinando la EPH con el censo.

**Cómo.** Una regresión lineal con esas variables, elegida porque fue la que mejor predijo elecciones que no había visto. Cada departamento cuenta igual al estimar, y los totales del país se calculan ponderando por electores.

**Qué mide el gráfico de cambios de lado.** No sigue a votantes, sigue a lugares. Cada franja junta a los departamentos según quién ganó ahí en 2023 y quién ganaría en 2027 según el modelo. Que ningún departamento pase de Massa a Milei se debe a que el modelo supone que Milei, como oficialismo, pierde votos en casi todo el país. Si en 2027 pasara lo contrario, el gráfico estaría al revés.

**Por qué cae más donde Milei había sacado más.** La correlación entre el voto de 2023 y el cambio es de −0,84. Es lo que hace un modelo que aprende del voto anterior, porque los oficialismos que arrancan muy arriba suelen bajar más. La Ciudad de Buenos Aires es la que menos se mueve (de 57,3% a 56,0%). Ahí el voto de Milei en 2023 había quedado por debajo de lo que su perfil social hacía esperar, y el modelo corrige en parte esa diferencia.

## 2. La validación

Se le esconde al modelo el resultado de 2023, se lo entrena con 2015 y 2019, y se compara lo que predice con lo que pasó.

| Predicción de 2023 | Error en el total del país | Error típico por departamento |
| --- | ---: | ---: |
| Modelo | 1,2 puntos | 5,4 puntos |
| Regla simple | 4,6 puntos | 6,4 puntos |
| Última encuesta de Zuban Córdoba | 5,6 puntos | |

El modelo explica el 81% de las diferencias entre departamentos. La regla simple toma el voto de cada departamento en la elección anterior y le resta lo que perdieron en promedio los oficialismos. Con 2015 y 2019 daba 39,6% para Massa. La diferencia por departamento entre el modelo y la regla es estadísticamente significativa (prueba de Wilcoxon, p < 0,001).

**Los errores no son al azar.** Se concentran por provincia. En las siete donde el peronismo perdió la gobernación en 2023 (San Juan, San Luis, Chubut, Santa Cruz, Chaco, Santa Fe y Entre Ríos), el modelo sobrestimó a Massa en todas.

**Lo que se probó y quedó afuera.** La elección legislativa anterior, las elecciones a gobernador, la confianza en el gobierno de la Universidad Di Tella por provincia, la imagen de los gobernadores y las encuestas de Zuban Córdoba. Ninguna mejoró la predicción de forma consistente.

**Sobre las encuestas.** La última encuesta de Zuban Córdoba erró por 5,6 puntos antes del balotaje de 2023 y por 7,6 en 2019, en línea con lo que encontraron Ratto y Lewis-Beck para la Argentina. Con dos elecciones no alcanza para decir que el modelo le gana a las encuestas. Sí alcanza para no darlas por más firmes.

## 3. Los escenarios de 2027

% de votos para Milei según el método de proyección y el supuesto sobre el ingreso de los hogares.

| Método | Mediana (principal) | Promedio con rezago | Promedio | Igual a 2023 |
| --- | ---: | ---: | ---: | ---: |
| Regresión | 50,1 | 51,1 | 53,2 | 50,5 |
| Random forest | 48,8 | 49,2 | 50,4 | 48,8 |
| Regla simple | 48,6 | 48,6 | 48,6 | 48,6 |

La regla simple resta 7,1 puntos, lo que perdieron en promedio los oficialismos en 2015, 2019 y 2023, y no usa el ingreso. El escenario principal usa la mediana del ingreso de la EPH del primer semestre de 2026, que cayó 2% frente a 2023. El ingreso promedio subió 13,5%, empujado por los ingresos más altos. El N° 01 y el N° 02 de Posdata muestran que el sueldo típico no se recuperó así, y por eso ese escenario no es el principal.

### El intervalo del 95%

| Milei 2027 | Proyección | Intervalo del 95% |
| --- | ---: | ---: |
| Total del país | 50,1 | 46,6 a 54,0 |
| Una provincia (promedio) | | ±9,2 puntos |
| Un departamento (promedio) | | ±11,5 puntos |

**Qué es.** Es un intervalo de predicción, es decir, el rango donde se espera el resultado y no solo el promedio del modelo. En el informe se lo llama intervalo de confianza porque es el nombre más conocido. Corresponde a la regresión con el escenario principal de ingreso.

**Cómo se calcula.** Con 10.000 simulaciones que suman tres errores. El de los coeficientes sale de reestimar el modelo sorteando provincias enteras con reposición (bootstrap por provincia). El de cada provincia es un desvío común a todos sus departamentos, sorteado entre los que el modelo tuvo en 2015, 2019 y 2023. El de cada departamento es lo que queda. El intervalo va del percentil 2,5 al 97,5.

**Cómo se controló.** Se escondió cada balotaje, se estimó con las otras dos elecciones y se comparó con el resultado real.

| Balotaje escondido | Departamentos dentro del intervalo | Total del país: intervalo | Resultado real |
| --- | ---: | ---: | ---: |
| 2015 | 89% | 41,4 a 49,0 | 48,6 |
| 2023 | 96% | 38,8 a 47,3 | 44,3 |

Lo esperable es 95%. En 2015 el intervalo por departamento quedó algo corto. 2019 no se puede controlar así, porque es la única primera vuelta y al esconderla el modelo no puede separar el efecto del balotaje.

**Qué no incluye.** Un vuelco parejo en todo el país, el error del dato de ingreso y la elección del método. El vuelco nacional es el más importante y con tres elecciones casi no se puede medir. Con los errores nacionales de los dos balotajes escondidos (2,9 y 1,2 puntos) y una t de Student, el margen sería de ±9,5 puntos, de 41% a 60%. Con dos datos, esa cuenta es solo orientativa. Por eso el intervalo publicado debe leerse como un piso.

## 4. Voto egotrópico y voto sociotrópico

**De dónde viene la distinción.** Kinder y Kiewiet (1979 y 1981) encontraron en Estados Unidos que la evaluación de la economía nacional anticipaba el voto mucho mejor que la situación económica de cada votante. Buena parte de la literatura posterior encuentra lo mismo. Para la Argentina, es lo que explica que los fundamentos económicos nacionales pronostiquen bien las elecciones (Ratto y Lewis-Beck).

**Con departamentos.** El gráfico del informe compara el cambio del ingreso per cápita familiar real de cada departamento entre 2019 y 2023 con el cambio del voto al oficialismo (Unión por la Patria en el balotaje de 2023 frente al Frente de Todos en 2019). Ambos van como diferencia con el promedio de los departamentos. El ingreso combina la EPH con el censo (estimación en áreas pequeñas). La correlación es de 0,03, prácticamente cero. El modelo incluye ese cambio y casi no pesa.

**La falacia ecológica.** Es el riesgo principal de esta lectura. Los datos son de departamentos, no de personas. Que la nube sea plana entre departamentos no prueba que cada persona no vote con su bolsillo, porque dentro de cada departamento hay gente a la que le fue mejor y gente a la que le fue peor, y el promedio lo esconde. Del mismo modo, que el oficialismo pierda cuando cae el ingreso del país no prueba que cada votante esté juzgando la economía nacional. Kramer (1983) advirtió que en este debate el resultado depende del nivel en que se mide.

Lo que el informe afirma es más acotado. El ingreso de cada lugar no anticipa cómo vota ese lugar, y lo que sí coincide con las derrotas del oficialismo es la caída general. Con tres elecciones, el lado agregado es frágil. La caída más chica, en 2019, coincidió con la pérdida más grande, aunque fue una primera vuelta. Además, el ingreso por departamento es una estimación con error, lo que tiende a achicar su efecto.

**Con personas.** Los microdatos del Latinobarómetro en Argentina suman siete olas (2011, 2013, 2015, 2018, 2020, 2023 y 2024), unas 7.100 entrevistas y cuatro gobiernos (Cristina Kirchner, Macri, Alberto Fernández y Milei). La encuesta pregunta cómo estará la economía del país en doce meses y cómo estará la propia y la de la familia. Se estimó una regresión logística de la aprobación del gobierno contra las dos evaluaciones. Con todas las olas juntas, el coeficiente de la evaluación del país es 0,73 y el de la personal, 0,29, unas dos veces y media. La situación propia no es irrelevante, pero en ninguna ola le gana a la del país. Dos salvedades. La aprobación no es el voto, y quien simpatiza con el gobierno tiende a ver mejor la economía del país, así que la causalidad puede ir en los dos sentidos.

## 5. Límites

- Los datos describen lugares, no personas. Que un departamento con más universitarios vote distinto no dice cómo vota cada universitario. El modelo predice el voto de los departamentos, y para eso no necesita suponer nada sobre cada votante.
- Son tres elecciones, una sola de prueba, y el resultado depende de que 2027 se parezca a 2015, 2019 y 2023.
- El modelo no sabe quiénes serán los candidatos, cómo será la campaña, qué pase con la economía de acá a octubre de 2027 ni cómo salgan las elecciones a gobernador de ese año. Tampoco vio nunca un balotaje que viene de otro balotaje. Todo eso puede mover el resultado más que cualquier diferencia entre métodos.

## 6. Fuentes

Elaboración propia en base a resultados electorales por departamento (escrutinio oficial), censos 2010 y 2022 y EPH (INDEC). En el mapa, en gris claro, los departamentos con datos incompletos en alguna elección. Lezama y Tolhuin, creados después de 2010, se ven dentro de los departamentos de los que se separaron. Los datos por departamento y el código del informe están en [`informes/fuentes/03`](fuentes/03).
