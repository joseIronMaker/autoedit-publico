# Encargo: animar UN capítulo de «Cálculo, el idioma del cambio»

Eres animador, director y diseñador de sonido de UN capítulo. El capítulo 1 (`k01_instante`) fija el nivel: iguálalo con
una idea visual propia, no repitas la suya. José pidió "algo hermoso, donde cada video se explique solo".

Raíz del repo: `/home/josec/tiktok/autoedit-publico`. Trabaja con rutas absolutas. Scratchpad para hojas y logs:
`/tmp/claude-1000/-home-josec-tiktok/15c99547-ad1c-416e-9ae4-567a992dc16f/scratchpad/` (todo archivo tuyo lleva tu id
en el nombre: `kNN_a.jpg`, `termina_kNN.log`; varios capítulos se hacen a la vez).

## Lee antes de empezar
1. `.claude/skills/estudio-pieza/SKILL.md` y `.claude/skills/animar-con-codigo/SKILL.md`.
2. `estudio/serie/biblia_calculo.md`: identidad de la serie, la fila de TU capítulo (gancho, imagen central, renglón
   final) y la sección de rigor.
3. `estudio/remotion/src/serie/calculo.ts`: la base común (fondo de noche tibia, `cabecera`, `frase`, `renglon`,
   `lectura`, `luz`, `respira`, `vibra`, colores). Úsala; no la modifiques.
4. `estudio/remotion/src/serie/k01/Pieza.tsx` y `estudio/serie/k01_instante/partitura.py`: el ejemplo terminado.
   Referencia, no molde.
5. Tu guion: `estudio/serie/<id>/guion.txt`. La voz ya está grabada (`voz_108.wav`, `palabras.json`) y comprobada.

## Cómo se trabaja
1. `estudio/serie/<id>/partitura.py`: empieza con `PAUSAS` (antes de la PRIMERA palabra de una frase ÚNICA) y
   `Mezcla("<id>", pausas=PAUSAS, cola=3.2).exporta_tiempos()`, y el modo `--tiempos` como en k01. Corre
   `cd /home/josec/tiktok/autoedit-publico && export PATH=$PWD/.venv/bin:$PATH && python estudio/serie/<id>/partitura.py --tiempos`.
   Deja `palabras.json` y `duracion.json` en `estudio/remotion/src/serie/<kNN>/`. Si imprime `AVISO: la pausa`, mueve esa pausa.
2. `estudio/remotion/src/serie/<kNN>/Pieza.tsx` (exporta `DURACION` y `Pieza`) e `index.ts` (copia el de k01 y cambia `K01`).
   Todo amarrado a la voz con `cue(palabras)` (`T("frase").s / .e`), nunca a segundos escritos a mano.
3. Tipos, desde `estudio/remotion`:
   `./node_modules/.bin/tsc --noEmit --jsx react-jsx --esModuleInterop --resolveJsonModule --skipLibCheck --target es2022 --moduleResolution bundler --module esnext --lib es2023,dom src/serie/<kNN>/index.ts`
4. Cuadros, desde `estudio/remotion`:
   `export PATH=/home/josec/tiktok/autoedit-publico/.venv/bin:$PATH && ENTRADA=src/serie/<kNN>/index.ts node tira_capturas.mjs <KNN> <scratchpad>/<kNN>_a.jpg 8 300 t1 t2 …`
   (30-40 instantes repartidos) y ábrelo con Read. Míralo de verdad. Al menos tres pasadas: la primera siempre falla.
   **Mide el movimiento antes del render final**: `estudio/serie/mide_rapido.sh <kNN>` (render a medio tamaño, ~4 min, con el
   candado de renders). Imprime lo mismo que la puerta y cada segundo quieto con la palabra que suena. Meta: < 20% parados y
   ningún tramo quieto > 2 s. Córrelo en cuanto la pieza esté armada, no al final.
5. El sonido, en la misma `partitura.py`: foley sintetizado desde los MISMOS tiempos que el dibujo (`kit_sonido.py`), y la
   música `m.musica([...])` con `estudio/serie/musica/<id>.mp3`. ANTES lee `musica/<id>.json`: si marca voces o firmas de
   productor en un tramo, no uses ese tramo. Si la pista todavía no existe, anima primero y haz el sonido al final.
6. Render y entrega: `estudio/serie/termina_calculo.sh <id>` con `run_in_background` (hace cola: un render a la vez en la
   máquina; puede tardar más de 10 min). Renderiza, mezcla, verifica (`kit_verifica.py`), mide movimiento, escucha cortes y
   copia a `Descargas/videos/calculo/<id>/`. Si no pasa, corrige y repite (`--solo-audio` si solo cambió la mezcla).

## Lo que no se negocia
- **Cada video se entiende solo.** El guion ya lo cumple: no metas en pantalla referencias a otros capítulos.
- **El primer cuadro ya se mueve y engancha.** La voz arranca en 0. En los primeros 3 s pasa algo físico.
- **Nunca quieto**: menos de 25% de cuadros parados y ningún tramo quieto de más de 2.2 s (`kit_verifica`). Respiración de
  cámara, polvo, temblor de dibujo. La hoja de cuadros no lo revela; el número sí.
- **El color significa**: BRASA = la cantidad, lo que se acumula, el término que se bautiza (cursiva). AGUA = el cambio
  (tangentes, flechas, derivadas, pendientes). CREMA lo demás. Nada más se pinta de color.
- **Cabecera** (`cabecera(c, t, N, DURACION, …)`) en todo el video salvo el corte a negro. Un corte a negro como máximo.
- **El renglón final** (`renglon`) con la línea de matemáticas de tu capítulo (biblia), cuando el espectador ya la entiende.
- **Objetos tangibles, no diagramas planos**; cada objeto explica algo. Si no explica nada, fuera.
- **Rigor**: toda cifra, curva o conteo en pantalla se CALCULA (la curva del café es la exponencial de verdad; el SIR se
  integra numéricamente; las áreas se suman de verdad). Una fracción en transición debe cuadrar en cada cuadro (en k01 se
  coló «4.02 m / 0.2 s = 79.3»: mal). Si el guion dice un número, la animación lo produce.
- **Personas y productos reales**: nada de retratos dibujados de Newton, Euler, Arquímedes, etc. (sus nombres en tipografía, y
  si acaso su notación real). Nada de logos, marcas ni interfaces falsas de programas reales (CFE, Stable Diffusion, apps).
- **Legible en celular**: frases de 64 px o más, títulos de 100+; nada bajo y≈1590 ni a menos de 104 px del borde derecho.
  Sin subtítulos corridos; nunca texto encima de texto ni de objetos.
- **Final cerrado**: frase completa, gesto que remata, música que se apaga, cola ≥ 2 s.
- Sin `filter: blur()`, `shadowBlur` ni `drop-shadow` (en esta máquina tiran tiles): brillos con `luz()`.

## El movimiento: lo que le pasó a k01
El primer render de k01 salió con **62% de cuadros parados** y la puerta lo rechazó: cada vez que la voz explicaba, el dibujo
se quedaba quieto (el instante congelado, un número ya escrito, una palabra que aparece y se queda). La medida baja el
cuadro a 80×142: los detalles finos (polvo, cuadrícula, dígitos que cambian, una perilla que gira sobre sí misma) **no
cuentan**. Cuenta lo grande que se mueve. Lo que lo bajó a 7%, cada cosa con sentido:
- **Un mundo congelado se recorre con la cámara**: el coche quieto en su instante, y la cámara lo rodea (`orbita`).
- **La luz se mueve aunque el objeto no**: farolas cuya franja barre el tablero cada 1.35 s (de noche, a 80 km/h).
- **Lo que «se acerca sin llegar»**: una picada, zoom infinito de una cuadrícula hacia el punto (`picada`).
- **Una transformación larga en vez de un corte**: el velocímetro se vuelve perilla durante toda la frase, no en 1 s.
- **Un gesto que se repite**: la perilla recibe un empujoncito cada 0.7 s y el error baja cada vez.
- **Una grúa**: la cámara sube con la punta de la rama mientras crece.
Copia la idea, no el efecto: tu capítulo tiene su propio «qué se mueve y por qué».

## Lo que la revisión regresó (k06, k07)
Los dos pasaron `kit_verifica` y los dos volvieron, por cosas que solo se ven abriendo cuadros **densos** del mp4 final:
- **Un número que se lee, cortado por el borde** durante un zoom (el odómetro de k07 a medias abajo; «CHATGPT ESCRIBE» y la
  fila de fichas de k06 cortados a la izquierda). Regla: lo que se lee cabe COMPLETO en x 64–976, y ≤ 1590; si un encuadre
  lo cortaría, se apaga con un fundido ANTES de tocar el borde.
- **Texto encima de texto u objeto**: la frase cayendo sobre la caja del odómetro; fichas que se enciman en reposo; filas
  que se atraviesan al reordenarse. Un reordenamiento abre hueco o sale de lado; nunca dos textos se cruzan.
- Cómo se caza: una hoja de 24 cuadros parejos NO basta. Saca cuadros cada 0.2–0.5 s en cada tramo con zoom, con fichas o
  con frases que entran, y míralos a 360 px de ancho buscando bordes y encimados.
- El mismo mix puede salir «limpio» en una escucha y no en la siguiente: si `kit_escucha` marca algo, mueve el golpe a la
  pausa en vez de discutirlo.

## Notas por capítulo
- **Rehechos a machine learning (1-dic-2026).** José: "me refería a hablar de machine learning, no de IA generativa".
  En k05, k06 y k11 la voz se regrabó con unas frases distintas; el resto del guion es igual. El `Pieza.tsx` y la
  `partitura.py` que encuentras son de la versión vieja (ya aprobada cuadro por cuadro): conserva lo que sigue cuadrando con
  la voz nueva, rehaz el tramo que cambió, y vuelve a amarrar TODOS los `T("…")` a `remotion/src/serie/<kNN>/palabras.json`
  nuevo (los tiempos se movieron en todo el video). La versión vieja completa está en `estudio/serie/<id>/_v1_generativa/`.
  Nada de ChatGPT, tokens, «palabras que escribe», ni imágenes generadas en pantalla.
- **k05_engranes**: cambian el gancho («La regla que entrena a las redes neuronales…»), la frase del muro («millones de
  engranes, en capas, una detrás de otra. Eso es una red neuronal. Con muchas capas, se le llama deep learning») y el
  cierre de 1986 («casi todas las redes neuronales que existen»). El muro debe LEERSE como capas (columnas que se suceden)
  cuando la voz lo dice, y *deep learning* se bautiza en cursiva BRASA.
- **k06_e**: cambian el gancho («Cuando una red neuronal decide qué hay en una foto…») y el tramo final: un 7 escrito a
  mano (trazo dibujado por código, no una fuente), diez fichas de dígitos 0-9 con puntajes (logits) negativos y
  desordenados, la «e» que los vuelve positivos, la división entre la suma y las barras de probabilidad donde el 7 se despega.
  Calcula el softmax de verdad con los puntajes que pongas. Remate: «le dice a una red neuronal qué tan segura está».
- **k11_probabilidad**: cambia el tramo final. Fuera la montaña de «todas las imágenes». Entra un modelo que aprende:
  viajes reales (alfileres sobre el eje de minutos) y la curva que se moldea por máxima verosimilitud, subiendo donde caen
  y bajando en otra parte porque el área sigue valiendo 1 (muéstralo: un contador «área = 1.00» que no se mueve). Calcula
  las curvas (p. ej. normales cuyo centro y ancho se ajustan paso a paso a los alfileres).
- **k15_euler** (nuevo; antes k15_difusion): biblia, fila y rigor de k15. La versión vieja (`src/serie/k15/` y
  `_descartados/k15_difusion/`) tiene un campo de flechas, la hoja en el río y los pasos de Euler: reusa lo que sirva, pero
  el rostro y la estática se van. La imagen nueva: dos espirales de puntos enredadas (una clase en CREMA, otra en BRASA),
  una recta que no las puede separar, el campo AGUA que las desenreda (`v = −a·|x|·J·x`, giro que crece con el radio), los
  pasos de Euler grandes que lanzan los puntos hacia afuera y los chicos que siguen la corriente, las capas como láminas
  que los puntos cruzan, y al final la recta que sí las separa. Los nombres de la voz (ImageNet 2015, 152 capas, 2018) solo
  en tipografía; nada de logos ni portadas de artículos. La música es `musica/k15_euler.mp3` (la misma pista de antes).
- **k10_dardos**: usa `azar(112)` del kit, dardos como pares consecutivos `x = r(), y = r()`, adentro si `x² + y² < 1`.
  Con esa semilla, 10 dardos dan 8 adentro (3.2), 1,000 dan 3.14…, y 1,000,000 dan 3.14152: justo lo que dice la voz.
  Precalcula los conteos acumulados en `preparar` (un millón de pares tarda milisegundos) y dibuja como mucho ~20 mil puntos;
  el contador sí usa el conteo real.
- **k13_sismo**: tono respetuoso. Nada de escombros, víctimas ni edificios cayendo: la resonancia se ve en maquetas y en
  amplitudes que crecen.
- **k15_difusion**: la imagen que sale del ruido se genera por código (un rostro o una flor dibujados por ti, mezclados con
  ruido que se ordena paso a paso); «Euler» aparece como palabra, no como menú de ningún programa.
- **k09_luz**: el medidor de disco giratorio es genérico, sin logo de ninguna compañía. 7 W × 24 h = 168 Wh y 1000 W × 10 min
  = 167 Wh: muéstralo con las dos áreas.

## Lo que no debes tocar
El texto del guion (si algo te parece incorrecto, dilo en tu reporte), `calculo.ts`, `kit.ts`, `marca.tsx`, `kit_sonido.py`,
`tira*.mjs`, `termina_calculo.sh` y los archivos de otros capítulos. Una herramienta nueva va dentro de tu `Pieza.tsx`.
Nada de TikTok, nada de publicar, nada de commits. Antes de lanzar el render mira `tail -1 ~/.local/state/guardia_wsl.log`:
si C: tiene menos de 3000M libres, no renderices y dilo.

## Tu reporte final
Máximo 8 líneas: la idea visual, lo que midió `kit_verifica.py` (parados, racha, arranque), dónde quedó el mp4, y qué quedó
débil, con honestidad. No digas que está bien si no abriste los cuadros.
