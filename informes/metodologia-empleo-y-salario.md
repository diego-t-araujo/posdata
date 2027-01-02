# Metodología del informe de empleo y salario real

Documento metodológico del informe de Posdata: [Empleo y salario registrado: situación y evolución](https://diego-t-araujo.github.io/posdata/informes/01.html), con datos a septiembre de 2026.

## 1. Fuentes

- **Empleo y remuneraciones.** SIPA, Secretaría de Trabajo. Datos hasta septiembre de 2026. El mapa por provincia y el gráfico por sector del tablero usan las series sin estacionalidad; los totales por modalidad, la serie original. Por eso las sumas pueden diferir un poco.
- **Contrataciones.** Encuesta de Indicadores Laborales (EIL), Secretaría de Trabajo, con datos de octubre de 2026. Cubre empresas privadas registradas de 10 o más trabajadores (5 o más en algunos aglomerados) de 11 aglomerados urbanos, unos 3,7 millones de puestos. Las entradas y salidas del tablero son promedios de 12 meses.
- **Precios y canastas.** IPC nivel general y canastas básicas (INDEC), hasta noviembre de 2026.
- **Salario mínimo, vital y móvil.** Hasta diciembre de 2026.

## 2. Cálculos

- **Período de comparación.** Desde noviembre de 2023.
- **Empleo.** Puestos registrados por modalidad, noviembre de 2023 = 100. El monotributo social no se grafica porque cayó a un tercio por cambios en el régimen, pero sí está en el total registrado.
- **Salario real.** Remuneración bruta de los asalariados privados registrados, en pesos de septiembre de 2026, deflactada por IPC.
- **Palabras del informe.** El texto dice «sueldo típico» por la mediana, «en blanco» por registrado, «de bolsillo» por neto y «canasta» por la canasta básica total de una familia de cuatro.
- **Aguinaldo.** Los gráficos de nivel y de canasta excluyen junio y diciembre. Si el período elegido empieza o termina en uno de esos meses, las cifras toman el mes más cercano dentro del período.
- **Salario neto estimado.** 83% del bruto (11% de jubilación, 3% de obra social y 3% de PAMI). No descuenta Ganancias ni cuota sindical.
- **Canasta del hogar.** Canasta por adulto equivalente multiplicada por las unidades de cada hogar del INDEC (1 para un adulto, 2,46, 3,09 y 3,25 para hogares de 3, 4 y 5 personas). La familia de cuatro es el hogar 2 del INDEC.
- **Brecha.** Salario promedio dividido el mediano, menos uno. Por año se comparan siempre los mismos meses, de enero a septiembre, que son los que ya tienen datos en 2026, porque la brecha cambia según la época del año.

## 3. Límites

- El SIPA cuenta puestos, no sigue a personas. No permite decir si quien perdió un empleo asalariado se hizo monotributista.
- La serie de empleo no está desestacionalizada. Para leer la tendencia hay que comparar contra el mismo mes de otro año.
- Las remuneraciones no incluyen a los informales ni a los estatales.
- El IPC todavía usa la canasta de consumo de 2004.
- La EIL y el SIPA no cubren el mismo universo. El SIPA llega a unos 6,1 millones de asalariados privados, y la EIL llega un mes más tarde.
- La cobertura de la canasta supone un solo ingreso en el hogar.
- La brecha entre promedio y mediana no es una medida completa de desigualdad, y puede subir por un cambio en la composición del empleo.

## 4. Reproducción

Los datos, los textos y el código están en [`informes/fuentes/01`](fuentes/01). El informe se actualiza todos los meses.
