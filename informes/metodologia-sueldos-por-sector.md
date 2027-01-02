# Metodología del informe de sueldos por sector

Documento metodológico del informe de Posdata: [Brecha salarial en la Argentina: situación y evolución](https://diego-t-araujo.github.io/posdata/informes/02.html), noviembre de 2026.

## 1. Fuentes y universo

- **EPH-INDEC**, primer trimestre de cada año, 2017 a 2026. Los ingresos corresponden a diciembre, enero y febrero.
- **IPC, canasta básica total y salario mínimo**, promedio de diciembre a febrero de cada año.
- **Tres sectores de asalariados.** Privado registrado (con descuento jubilatorio), privado informal (sin descuento) y público (establecimiento estatal). Sin servicio doméstico ni planes de empleo.

## 2. Cálculos

- **Palabras del informe.** El texto dice «sueldo típico» por la mediana, «en blanco» por registrado, «Estado» por sector público y «personas parecidas» por la comparación a igual educación, edad, sexo y región.
- **Sueldo.** Ingreso mensual mediano de la ocupación principal, en pesos de comienzos de 2026, deflactado por IPC. Es lo que la persona cobra, así que no hace falta pasar de bruto a neto como en el informe de empleo y salario registrado.
- **Brechas.** Cociente entre los sueldos medianos de dos sectores.
- **A iguales características.** Diferencia en el sueldo por hora frente al privado registrado entre trabajadores con la misma educación, edad, sexo y región. En 2026, para el sector público, el rango de error va de −11% a −2%.
- **Canasta.** Canasta básica total de un hogar de cuatro integrantes, 3,09 adultos equivalentes. La vista por hogares usa el ingreso total del hogar según el sector de quien lo encabeza.
- **Salario mínimo.** Canastas de una familia de cuatro que compra un salario mínimo.

- **Regiones y ramas.** Sueldo mediano con el mismo universo y el mismo deflactor, para las seis regiones de la EPH (aglomerados urbanos, sin zonas rurales) y para doce ramas de actividad. Solo se muestran las ramas con 100 casos o más en todos los años; el resto va en «Otras ramas», sin cifra. En las regiones, cada sector tiene al menos 170 casos por año.

## 3. Límites

- Por región y por rama hay menos casos que en el total del país. Diferencias de pocos puntos pueden ser azar.

- Es el ingreso declarado en la encuesta, no el que figura en un recibo.
- Las respuestas se concentran en números redondos, y a veces la mediana de dos sectores cae en el mismo valor. Con promedios el resultado es parecido.
- Con el sueldo promedio, la diferencia entre el Estado y el privado en blanco es nula hasta 2020 y después queda 6%, 15% y 20% abajo en cada etapa.
- En 2017, la mitad de lo que el Estado pagaba de más por hora se explicaba por quiénes trabajaban ahí. Hoy sigue teniendo gente con más estudios y más edad, pero paga menos por eso.
- Diez años no alcanzan para afirmar que con más inflación el informal quede más lejos del que está en blanco. Los datos lo apoyan solo en parte.
- La EPH junta en una sola categoría a la Nación, las provincias y los municipios.
- La diferencia a iguales características no es el precio puro de trabajar en un sector. También recoge lo que la encuesta no mide, como la estabilidad del puesto.
- La vista por hogares usa la canasta de una familia de cuatro, no la composición real de cada hogar.
- La relación entre el sueldo público y el salario mínimo (correlación de 0,88) se apoya en diez años. Describe que se movieron juntos, no que uno cause al otro.

## 4. Reproducción

Las series, los textos y el código están en [`informes/fuentes/02`](fuentes/02). Los sueldos por región y por rama se calculan con `regiones.py` desde los microdatos públicos de la EPH. El cálculo del resto de las series no está publicado en el repositorio.
