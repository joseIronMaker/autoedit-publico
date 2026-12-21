# Biblia de «Cálculo, el idioma del cambio»

15 capítulos (`k01`…`k15`), de la velocidad de un instante a las ecuaciones diferenciales. Pedida por José el
30-nov-2026: "desde cero a entender ecuaciones diferenciales… algo hermoso y donde cada video se explique solo… temas
llamativos aplicados a IA si se puede, si no, no; quiero la viralidad en estos". Al ver el temario de 12: "sí, agrega
más sobre integrales" → k09-k11, y los cuatro de ecuaciones diferenciales pasaron a k12-k15.
Ya entregados los 15, el 1-dic-2026: "me refería a hablar de machine learning, no de IA generativa… machine learning, deep
learning". **La IA de esta serie es machine learning y deep learning: entrenar, error, gradientes, capas, clasificar. Nada
de ChatGPT, modelos que escriben ni imágenes generadas.** Se rehicieron k05, k06, k11 y k15; las versiones viejas están en
`<id>/_v1_generativa/` y `_descartados/k15_difusion/`.

Guiones y copys: `guiones_calculo.py` (única fuente; `revisa_solo` bloquea los que dependan de otro video).
Voces: `voces_calculo.sh`. Música: `musica_calculo.py`. Animación: `remotion/src/serie/kNN/Pieza.tsx` con la base
común `remotion/src/serie/calculo.ts`. Render y entrega: `termina_calculo.sh <id>`. Reparto a agentes: `encargo_calculo.md`.
Voces que salen con fallos: `voz_limpia_calculo.sh <id>` (graba, escucha y repite hasta 4 veces).

## La regla que manda: cada video se entiende solo
- El problema va en el primer segundo, dicho por la voz y visto en pantalla.
- Cada término (derivada, límite, integral, ecuación diferencial…) se explica en ESE video, aunque otro lo explique mejor.
- Nada de «como vimos». «Parte N de 12» va solo como etiqueta (cabecera y copy).
- Cada video cierra su propio problema y termina en una frase completa.

## Lo que une a la serie
- **La noche tibia.** Fondo grafito cálido con UNA lámpara arriba (viñeta radial) y polvo flotando en su luz: el mundo
  de la clase 1 del curso de agentes v2, que José llamó "una belleza". Debajo, una cuadrícula de papel milimétrico casi
  invisible, anclada al mundo (se mueve con la cámara, no con la pantalla).
- **Objetos tangibles, no diagramas.** Un velocímetro con aguja y cristal, un vaso griego, un azulejo de Talavera, engranes
  de latón, una taza con vapor. Sombreado con degradados (como las perillas del capítulo 3 de la serie 1), nunca planos.
  Cada objeto explica algo; si no explica nada, no entra.
- **El color significa lo mismo en toda la serie.** `BRASA` (cálido) es la cantidad: la curva, lo que se acumula, el término
  que se bautiza. `AGUA` (frío) es el cambio: la recta tangente, las flechas, la derivada, la pendiente. `CREMA` para el
  resto. Nada más se pinta de color.
- **Tipografía.** Instrument Serif: redonda para decir, cursiva BRASA para bautizar («se llama *derivada*»). JetBrains Mono
  para números y lecturas de instrumentos.
- **Cabecera** mono pequeña: `CÁLCULO · EL IDIOMA DEL CAMBIO` y `N / 15`, con una raya fina, como el curso de agentes.
- **Sin subtítulos corridos.** La frase clave entra en la animación, con el término en cursiva. Nunca dos frases encimadas
  ni texto sobre objetos.
- **El renglón.** Cada capítulo termina reduciendo su idea a UN renglón de matemáticas escrito a mano, que en ese momento
  el espectador ya entiende. Es la firma visual de la serie (`renglon()` en `calculo.ts`).
- **Nunca quieto.** Respiración de cámara con periodos que no coinciden, la lámpara que late apenas, el polvo. Un corte a
  negro por capítulo como máximo, en el giro.
- **Sonido.** Foley sintetizado desde el mismo tiempo que el dibujo (`kit_sonido.py`); música electrónica con pulso, una
  pista por capítulo, comprobada sin voces.

## Lo que cambia en cada uno: la imagen central

| Id | Gancho (primer segundo) | Imagen central | Renglón final |
|---|---|---|---|
| k01 instante | Tu velocímetro marca 80… ¿en qué hora? | Un velocímetro de noche: aguja, cristal, números. Una regla de tiempo cuyo tramo se encoge y un lector que pasa de 76 a 79.6 a 79.996. «0/0» enorme que se tacha. La aguja se vuelve una perilla que mueve el error | v = lím Δd/Δt, con Δt → 0 |
| k02 aquiles | Un griego probó que nadie alcanza a una tortuga | Friso de vaso griego de figuras negras sobre barro: Aquiles y la tortuga pintados. Los tramos 100, 10, 1, 0.1 encogiéndose bajo una lupa; los tramos se apilan en una barra que se pega a una pared en 111.1̄ sin pasarla | 100 + 10 + 1 + … = 111.1̄ |
| k03 recta | Toda curva, de cerca, es una recta | Cordillera de noche en capas, con luna. Una lupa baja a la ladera hasta que es un tablón recto (AGUA); extendido de más, se despega al vacío. Luego una lucecita baja por la montaña de error en niebla, a pasitos | f(x + h) ≈ f(x) + f′(x)·h |
| k04 cuadrado | Nadie te dijo por qué x² da 2x | Un azulejo de Talavera azul y blanco que crece: dos tiras que brillan en AGUA y una esquina bajo la lupa que se esfuma. Luego una diana: el error entre lo dicho y lo real levanta un cuadrado sobre sí mismo; la flecha de corrección mide 2× el error | (x + h)² = x² + 2xh + h² |
| k05 engranes | La regla que entrena a las redes neuronales se ve con tres engranes | Engranes de latón con dientes reales (proporciones verdaderas 3:1 y 2:1), contadores ×3, ×2, ×6. Después, un muro inmenso de engranes ordenado EN CAPAS (columnas: eso es la red; muchas capas, deep learning) y un pulso de luz que viaja AL REVÉS desde el error, multiplicando en cada eslabón | dz/dx = dz/dy · dy/dx |
| k06 e | Cuando una red neuronal decide qué hay en una foto, pasa por 2.718 | Un peso de cobre que se multiplica; un contador mecánico 2.00 → 2.25 → 2.61 → 2.71 → 2.718. La curva de e con su tangente igual a su altura. Luego un 7 escrito a mano y diez fichas de dígitos (0-9) con puntajes negativos y desordenados que pasan por una «e», se dividen entre la suma y salen como barras de probabilidad; el 7 se despega | d/dx eˣ = eˣ |
| k07 integral | Un submarino sabe dónde está sin ver | Submarino en el océano negro, instrumentos que brillan. La gráfica de velocidad en una pantalla del casco, rebanadas cada vez más delgadas debajo. La ∫ dibujándose como una S de suma. La elipse de incertidumbre que crece | d = ∫ v dt |
| k08 rodillo | A Arquímedes le costó un libro; hoy, un renglón | Una pared de borde irregular y un rodillo de verdad (mango, felpa) que pinta en BRASA. La franja delgada que gana en cada paso, con la altura de la pared marcada en AGUA | d/dx ∫ f = f(x) |
| k09 luz | Tu recibo de luz te cobra una integral | Un medidor de disco giratorio (genérico, sin logo) que gira más rápido con más potencia y cuyo contador suma vueltas. La curva de potencia de un día (foco, refri, plancha); el área BRASA bajo ella. Las dos áreas iguales con formas distintas: foco 7 W × 24 h y plancha 1000 W × 10 min | E = ∫ P dt |
| k10 dardos | Puedes calcular π tirando dardos | Un cuadrado con un cuarto de círculo, dardos que caen al azar (semilla 112: 10 → 3.2, mil → 3.14…, un millón → 3.14152), el contador que se afina. Luego un puñado de ejemplos al azar que empuja la corrección de una IA | π ≈ 4 · adentro / total |
| k11 probabilidad | ¿12 minutos exactos? Probabilidad cero | Una parada de camión; viajes que se apilan en un histograma que se vuelve curva suave; el área total = 1; el pedazo entre 10 y 15 min en BRASA; la línea de «12 exactos» sin ancho. Al final, un modelo que aprende: los viajes reales como alfileres sobre el eje y la curva que se moldea, sube donde caen y baja en otra parte con el área fija en 1 | P(10 ≤ t ≤ 15) = ∫ f(t) dt |
| k12 café | Tu café obedece una ley de Newton | Taza de cerámica con vapor, un termómetro. Flechas de enfriamiento (AGUA) cuyo largo es la diferencia con el cuarto; la curva que se desliza hacia 20° sin llegar | dT/dt = −k (T − 20) |
| k13 sismo | En el 85 sufrieron los edificios medianos | Un resorte con su pesa, una regla que vibra, un columpio, maquetas de edificios de varias alturas sobre una capa de lodo que se mece. La amplitud que crece cuando el ritmo coincide. Tono respetuoso: nada de escombros ni víctimas | x″ = −k x |
| k14 curva | «Aplanar la curva» salió de una ecuación | Una ciudad de ventanas de noche (cada ventana, una persona: CREMA sana, BRASA enferma, AGUA recuperada). La curva sobre el perfil de la ciudad; la línea de camas; la curva que se aplana bajo ella | dS/dt = −βSI · dI/dt = βSI − γI · dR/dt = γI |
| k15 euler | Las redes neuronales más profundas por dentro son un método de 1768 | Dos espirales de puntos enredadas que ninguna recta separa; un campo de flechitas (AGUA); una hoja en un río; pasos grandes que se salen y chicos que siguen la corriente; las capas como láminas que los puntos cruzan, cada una un paso; las espirales desenredadas y una recta que por fin las separa | x ← x + h · f(x) |

## Rigor (comprobado contra la fuente)
- k01: con aceleración constante de 8 km/h por segundo, el promedio del último segundo antes de marcar 80 es 76; de la
  última décima, 79.6; de la última milésima, 79.996. Newton (1665-66, publicado después) y Leibniz (1684) por separado.
- k02: Zenón de Elea, s. V a. C. Con Aquiles 10 veces más rápido, 100 + 10 + 1 + … = 1000/9 = 111.1̄ m. El límite riguroso
  es del siglo XIX (Cauchy, Weierstrass).
- k03: la idea es la aproximación lineal. El descenso por gradiente da pasos chicos porque la tangente solo vale de cerca.
- k04: (x + h)² = x² + 2xh + h²; el error cuadrático medio y su derivada 2·(error) en regresión.
- k05: regla de la cadena. Backpropagation: Rumelhart, Hinton y Williams, Nature 1986. «Deep learning» = redes de muchas capas.
- k06: Jacob Bernoulli, 1683, interés compuesto (encontró que el límite está entre 2 y 3; Euler lo calculó después).
  (1 + 1/2)² = 2.25; (1 + 1/12)¹² = 2.613; (1 + 1/365)³⁶⁵ = 2.7146. Softmax: p_i = e^{z_i} / Σ e^{z_j}, la capa de
  salida de un clasificador de imágenes (dígitos 0-9, como MNIST). Softmax respeta el orden: no cambia qué dígito gana, da
  la confianza y hace que el entrenamiento (entropía cruzada) funcione; por eso la voz dice «qué tan segura está», no «decide».
- k07: navegación inercial: acelerómetros y giróscopos, doble integración, deriva que se corrige con referencias externas.
  El GPS no atraviesa el agua. ∫ viene de la S larga de «summa» (Leibniz).
- k08: Arquímedes, «La cuadratura de la parábola». Teorema fundamental: Newton y Leibniz (Barrow tenía una versión
  geométrica); disputa de prioridad desde ~1699 hasta la muerte de Leibniz (1716).
- k09 luz: potencia × tiempo = energía; 7 W × 24 h = 168 Wh; 1000 W × 10 min = 166.7 Wh. Medidor de inducción: el disco gira
  a una velocidad proporcional a la potencia y el registro cuenta vueltas (integra). La facturación doméstica en México es
  bimestral (no se dice en la voz). La energía de entrenar una IA grande se reporta en MWh (Patterson et al. 2021 estimó
  ~1,287 MWh para GPT-3); la voz no da cifra.
- k10 dardos: método de Montecarlo (Ulam, von Neumann y Metropolis, Los Álamos, años cuarenta; el nombre es por el casino).
  Descenso de gradiente estocástico: el gradiente del error promedio se estima con un lote de ejemplos al azar.
- k11 probabilidad: densidad de probabilidad, área total 1, P(valor exacto) = 0 para una variable continua. Un modelo
  probabilístico se entrena por máxima verosimilitud: sube la densidad donde cayeron los datos observados, y como el área
  sigue valiendo 1, la baja en otra parte. Las curvas que se muestran se calculan (p. ej. una mezcla de normales ajustada).
- k12: ley de enfriamiento de Newton (1701), aproximada para una taza (también evapora). Farmacocinética de primer orden;
  estimación forense de la hora de muerte (algor mortis), aproximada.
- k13: sismo del 19-sep-1985. Daño concentrado en edificios de ~8 a 15 pisos en la zona del antiguo lago; el suelo
  vibró con periodos de ~1.5 a 3 s según el sitio (Gaceta UNAM; Expansión, 17-sep-2026). Por eso la voz dice «unos dos
  segundos» y «más o menos de ocho a quince pisos». Reglamento de Construcciones del DF de 1987: zonificación sísmica.
- k14: modelo SIR, Kermack y McKendrick, 1927.
- k15 (rehecho el 1-dic-2026; el de difusión vive en `_descartados/k15_difusion`): un bloque residual
  x_{l+1} = x_l + F(x_l) es un paso de Euler con h = 1 de dx/dt = F(x, t) (Weinan E 2017; Haber y Ruthotto 2017; Chen et
  al., «Neural Ordinary Differential Equations», NeurIPS 2018, premio al mejor artículo). He et al. 2015: redes residuales de
  hasta 152 capas; un conjunto de ellas ganó la clasificación de ILSVRC 2015 (ImageNet, 3.57% de error top-5). Las espirales:
  clase A en θ = a·r, clase B en θ = a·r + π; el campo v(x) = −a·|x|·J·x (giro que crece con el radio) las desenreda exacto
  en t = 1: A cae en el rayo θ = 0, B en θ = π, y una recta vertical las separa. Euler sobre un giro multiplica el radio por
  √(1 + (ωh)²) en cada paso: con pasos grandes los puntos salen disparados hacia afuera («te sales de la corriente»). El
  campo que se dibuja es ilustrativo (uno válido), no uno entrenado. Euler, «Institutionum calculi integralis» (1768).
