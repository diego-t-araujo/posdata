# Metodología del estudio de mercado de vivienda

Documento metodológico del informe técnico [Estudio de mercado de vivienda: modelo hedónico y SAE](https://diego-t-araujo.github.io/posdata/tecnica/estudio-mercado-vivienda.html), aplicado a Mercedes (Buenos Aires), diciembre de 2026.

El estudio junta dos estimaciones. La oferta sale de los avisos de terrenos y un modelo de precios. La demanda sale de estimar cuánto ganan los hogares de cada radio censal. El cruce calcula cuántos hogares podrían pagar un lote según su precio y su plan de pagos.

## 1. La oferta

**Avisos.** Son los terrenos y campos en venta en el partido de Mercedes publicados en Zonaprop, Argenprop y Mercado Libre desde el 30/11/2026, actualizados cada semana. El informe usa 285 avisos (219 terrenos y 66 campos), con datos al 28/12/2026. Un mismo terreno publicado en varios portales cuenta una vez. Se excluyen superficies inválidas, avisos repetidos y precios simbólicos o en pesos.

**Zonas.** Cada aviso se asignó a una zona por la ubicación que marca el portal y, si no la trae, por sus calles o por el nombre del lugar. Quedaron 8 terrenos de la ciudad sin ubicar. El casco central está a menos de 1 km de la plaza, el primer anillo entre 1 y 2,5 km, y la expansión se divide por sector. El análisis es por zona, no por lote.

**Acceso.** Para cada zona se calculó el porcentaje de hogares con cloaca, agua de red y gas (censo 2022) y las paradas de colectivo cada 1.000 hogares (SUBE).

**Modelo hedónico.** Es una regresión lineal del logaritmo del precio por m², con errores robustos. Incluye el tamaño (con un término cuadrático, porque la caída se suaviza en superficies grandes), si es lote o campo, la zona, si tiene vivienda o mejoras, si ofrece financiación y si está sobre ruta o en un barrio cerrado. Explica 86% de la variación.

El aporte de cada grupo de variables se mide con la descomposición de Shapley del R², que promedia cuánto suma cada grupo al entrar en todos los órdenes posibles. Así no depende de cuál se pone primero.

| Grupo de variables | Aporte al R² |
| --- | ---: |
| Superficie | 0,37 |
| Ubicación (zona) | 0,28 |
| Lote o campo | 0,17 |
| Vivienda o mejoras | 0,03 |
| Ruta o barrio cerrado | 0,01 |
| Financiación | 0,01 |

**Cuánto pesa el acceso.** Se compararon cuatro modelos sobre los 111 lotes de la ciudad ubicados en una zona. El último usa la zona como categoría y marca el techo.

| Modelo | R² |
| --- | ---: |
| Tamaño y financiación | 0,66 |
| Más servicios del barrio | 0,71 |
| Más transporte público | 0,75 |
| Zona como categoría | 0,84 |

El acceso explica 52% de lo que agrega saber en qué zona está el lote. El efecto de las paradas de colectivo depende de los 9 avisos de la expansión Este, y sin ellos es casi nulo. El de los servicios se mantiene.

## 2. La demanda

**Ingresos por radio.** Se tomaron 19.747 hogares de la EPH de la región pampeana y de los partidos del Gran Buenos Aires, entre el tercer trimestre de 2025 y el segundo de 2026. Para cada uno de los 126 radios censales de Mercedes se ajustó cuánto pesa cada hogar hasta reproducir lo que dice el censo 2022 de ese radio. Las variables de ajuste son tenencia de la vivienda, educación y edad del jefe, jefatura femenina, tamaño y tipo de hogar, hacinamiento, agua, cloaca, combustible, piso y educación del cónyuge. Es una técnica de estimación para áreas pequeñas (SAE) llamada microsimulación espacial, y el ajuste se hace por *raking*.

**Validación.** Antes de aplicarla a Mercedes se probó en nueve aglomerados que la EPH sí encuesta: Gran La Plata, Bahía Blanca, Gran Santa Fe, Gran Paraná, Concordia, Santa Rosa–Toay, Mar del Plata, Río Cuarto y San Nicolás–Villa Constitución. Cada uno se estimó con el resto de la muestra y se comparó con su dato real. El error medio en el porcentaje de hogares con ingresos de $3,5 millones o más fue de 2,8 puntos, contra 3,8 sin ajustar por el censo.

**Quién puede pagar.** Cada hogar destina al lote lo menor entre una parte de su ingreso (30% en el caso base) y lo que le sobra después de cubrir la canasta básica total ($ 546.926 por adulto equivalente en octubre de 2026). Con eso se calcula cuánto necesita tener ahorrado al firmar para cumplir todos los pagos. Las cuotas se ajustan por salarios, así que se toman constantes en términos reales, al dólar de $ 1.645.

**Cuánto puede ahorrar un hogar.** Con esa misma regla, el hogar mediano sin vivienda propia puede destinar hasta USD 235 por mes, y al 26% no le sobra nada. A ese ritmo, juntar el anticipo de USD 8.400 lleva unos 36 meses. Es un techo, no el ahorro observado, porque no descuenta el alquiler que paga cada hogar. Los USD 726 por mes son el promedio del 70% restante del lote (USD 19.600) repartido en los 27 meses del plan. El caso de 48 cuotas mantiene el 30% de anticipo y reparte el saldo en 48 pagos mensuales de USD 408, sin interés. Con USD 10.000 ahorrados pueden pagarlo 3.129 hogares, contra 1.206 con el plan municipal.

**Atrasos.** Se siguieron 687 hogares de la EPH que pueden pagar el lote y que la encuesta volvió a ver al trimestre siguiente. El 7,8% perdió un ocupado y quedó sin margen para la cuota media (5,6% con jefe asalariado registrado y 10,3% sin registrar). Es un techo de la mora por trimestre, no la mora, porque muchos recuperan el ingreso o se atrasan sin dejar de pagar.

## 3. Límites

- Los precios son pedidos, no pagados.
- Unos pocos avisos de la ciudad no se pudieron ubicar en una zona.
- En las expansiones Este y Sur y en el periurbano casi no se venden lotes chicos. Ahí el precio de un lote de 300 m² es una extrapolación del modelo a partir de terrenos más grandes.
- En el mapa del tablero, cada calle toma la zona del radio censal con el centroide más cercano. Los límites entre zonas son aproximados. Periurbano y Otras localidades no se dibujan, porque se asignan por el nombre del lugar y no por un límite.
- El acceso se mide por zona, y son pocas zonas. Los coeficientes dicen cómo se ordenan, no cuánto subiría un lote puntual si le llegara la cloaca.
- La estimación de ingresos no corrige el nivel salarial propio de cada ciudad. En Mercedes eso equivale a unos 250 hogares para arriba o para abajo.
- La EPH no pregunta por ahorros ni patrimonio, así que el ahorro previo es un supuesto. Es lo que más falta saber.
- No entran los hijos adultos que viven con sus padres y podrían formar un hogar propio.
- La compra anual del simulador es un supuesto.

## 4. Fuentes y código

- INDEC, Censo Nacional de Población, Hogares y Viviendas 2022, por radio.
- INDEC, Encuesta Permanente de Hogares, tercer trimestre de 2025 a segundo trimestre de 2026.
- Relevamiento propio de avisos en Zonaprop, Argenprop y Mercado Libre.
- Paradas de colectivo con datos SUBE.
- Los datos agregados y el código que arma el informe están en [`informes/fuentes/04`](../informes/fuentes/04).
