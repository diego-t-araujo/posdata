# Metodología del pronóstico del balotaje 2027

Documento metodológico del informe de Posdata: [Pronóstico electoral: el balotaje de 2027](https://diego-t-araujo.github.io/posdata/informes/03.html), diciembre de 2026.

## 1. El modelo

**De quién es y qué hace.** Es un modelo propio de Posdata:, hecho por Diego Tomás Araujo Poumé. Hace un pronóstico: aprende de cómo votó cada departamento en elecciones anteriores y con eso anticipa la siguiente. No usa encuestas.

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

% de votos para Milei según el método de pronóstico y el supuesto sobre el ingreso de los hogares.

| Método | Mediana (principal) | Promedio con rezago | Promedio | Igual a 2023 |
| --- | ---: | ---: | ---: | ---: |
| Regresión | 50,1 | 51,1 | 53,2 | 50,5 |
| Random forest | 48,8 | 49,2 | 50,4 | 48,8 |
| Regla simple | 48,6 | 48,6 | 48,6 | 48,6 |

La regla simple resta 7,1 puntos, lo que perdieron en promedio los oficialismos en 2015, 2019 y 2023, y no usa el ingreso. El escenario principal usa la mediana del ingreso de la EPH del primer semestre de 2026, que cayó 2% frente a 2023. El ingreso promedio subió 13,5%, empujado por los ingresos más altos. Los informes de Posdata: sobre salario registrado y brecha salarial muestran que el sueldo típico no se recuperó así, y por eso ese escenario no es el principal.

## 4. Voto egotrópico y voto sociotrópico

**De dónde viene la distinción.** Kinder y Kiewiet (1979 y 1981) encontraron en Estados Unidos que la evaluación de la economía nacional anticipaba el voto mucho mejor que la situación económica de cada votante. Buena parte de la literatura posterior encuentra lo mismo. Para la Argentina, es lo que explica que los fundamentos económicos nacionales pronostiquen bien las elecciones (Ratto y Lewis-Beck).

**Con departamentos.** El gráfico del informe compara el cambio del ingreso per cápita familiar real de cada departamento entre 2019 y 2023 con el cambio del voto al oficialismo (Unión por la Patria en el balotaje de 2023 frente al Frente de Todos en 2019). Ambos van como diferencia con el promedio de los departamentos. El ingreso combina la EPH con el censo (estimación en áreas pequeñas). La correlación es de 0,04, prácticamente cero. El modelo incluye ese cambio y casi no pesa.

**La falacia ecológica.** Es el riesgo principal de esta lectura. Los datos son de departamentos, no de personas. Que la nube sea plana entre departamentos no prueba que cada persona no vote con su bolsillo, porque dentro de cada departamento hay gente a la que le fue mejor y gente a la que le fue peor, y el promedio lo esconde. Del mismo modo, que el oficialismo pierda cuando cae el ingreso del país no prueba que cada votante esté juzgando la economía nacional. Kramer (1983) advirtió que en este debate el resultado depende del nivel en que se mide.

Lo que el informe afirma es más acotado. El ingreso de cada lugar no anticipa cómo vota ese lugar, y lo que sí coincide con las derrotas del oficialismo es la caída general. El ingreso promedio del país había bajado 9,1% hacia 2015, 4,8% hacia 2019 y 9,7% hacia 2023. Con tres elecciones, el lado agregado es frágil. La caída más chica, en 2019, coincidió con la pérdida más grande, aunque fue una primera vuelta. Además, el ingreso por departamento es una estimación con error, lo que tiende a achicar su efecto.

**Con personas.** Los microdatos del Latinobarómetro en Argentina suman siete olas (2011, 2013, 2015, 2018, 2020, 2023 y 2024), unas 7.100 entrevistas y cuatro gobiernos (Cristina Kirchner, Macri, Alberto Fernández y Milei). La encuesta pregunta cómo estará la economía del país en doce meses y cómo estará la propia y la de la familia. Se estimó una regresión logística de la aprobación del gobierno contra las dos evaluaciones. Con todas las olas juntas, el coeficiente de la evaluación del país es 0,73 y el de la personal, 0,29, unas dos veces y media. La situación propia no es irrelevante, pero en ninguna ola le gana a la del país. Dos salvedades. La aprobación no es el voto, y quien simpatiza con el gobierno tiende a ver mejor la economía del país, así que la causalidad puede ir en los dos sentidos.

## 5. Límites

- Los datos describen lugares, no personas. Que un departamento con más universitarios vote distinto no dice cómo vota cada universitario. El modelo predice el voto de los departamentos, y para eso no necesita suponer nada sobre cada votante.
- Son tres elecciones, una sola de prueba, y el resultado depende de que 2027 se parezca a 2015, 2019 y 2023.
- El modelo no sabe quiénes serán los candidatos, cómo será la campaña, qué pase con la economía de acá a octubre de 2027 ni cómo salgan las elecciones a gobernador de ese año. Tampoco vio nunca un balotaje que viene de otro balotaje. Todo eso puede mover el resultado más que cualquier diferencia entre métodos.

## 6. Fuentes

Elaboración propia en base a resultados electorales por departamento (escrutinio oficial), censos 2010 y 2022 y EPH (INDEC). En el mapa, en gris claro, los departamentos con datos incompletos en alguna elección. Lezama y Tolhuin, creados después de 2010, se ven dentro de los departamentos de los que se separaron. Los datos por departamento y el código del informe están en [`informes/fuentes/03`](fuentes/03).
