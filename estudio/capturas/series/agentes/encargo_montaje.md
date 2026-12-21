# Encargo: montar una clase del «Curso de agentes», segunda versión

Tu clase ya tiene su escena animada (`estudio/remotion/src/pordentro/anim/aNN.ts`) y su lección de código
(`~/tiktok/curso-agentes/lecciones/NN_*.py`). Falta todo lo demás: grabar la corrida, escribir el guion con esa corrida
enfrente, grabar la voz y armar el montaje (animación + capturas). **La clase 1 ya está hecha así y es el modelo**: lee y
copia su estructura.

- `piezas/a01_agente/escena.py`: el montaje.
- `piezas/a01_agente/partitura.py`: las pausas y el sonido.
- La entrada `C["a01_agente"]` de `series/agentes/guiones.py`: el guion y el copy.
- `remotion/src/pordentro/anim/a01.ts`: la escena.

Lee también `v2_pasteleria.md` (el negocio, la regla «se entiende solo», tu fila de la tabla) y `biblia.md` (las trampas
ya medidas de esta serie).

Rutas: el repo es `/home/josec/tiktok/autoedit-publico` y todo corre con `export PATH=/home/josec/tiktok/autoedit-publico/.venv/bin:$PATH`.

## Los pasos, en orden

### 1. Grabar
`cd estudio/capturas/series/agentes && python graba.py aNN`. La receta de cada clase la pone al día el agente que escribe
el código; tú NO edites `graba.py`. Si tu receta todavía apunta al código viejo (rutas `capi/`, comandos de la cancha),
espera y avísame.

Luego lee lo que de verdad pasó. Con un script, imprime el texto de cada `.cast` con sus tiempos, como hice en la clase 1, y
comprueba que los tiempos solo crecen (dos grabaciones simultáneas se mezclan en un archivo).

**Cuenta las vueltas como llamadas al modelo, no como renglones.** En la clase 1 el programa imprimió «pide, recibe, pide,
recibe», y parecían dos vueltas; los tiempos del cast mostraron que el modelo pidió las dos herramientas en la misma
respuesta (llamadas en paralelo). El guion y la animación cuentan lo que pasó, no lo que parecía.

### 2. El guion
Escríbelo en `C["aNN_…"]` de `guiones.py` y vuélcalo con `python3 guiones.py aNN_…` (solo tu clase: otros agentes editan el
mismo archivo, así que usa Edit, nunca reescribas el archivo entero).

- **Se entiende solo:**
  - el primer segundo es el WhatsApp de tu fila de la tabla;
  - la segunda frase presenta a Miga: «Quien contesta es Miga, un agente de IA» (o equivalente);
  - cada término se explica ahí mismo;
  - nada de «como vimos» ni «en la clase N»;
  - cierra con el cliente recibiendo su respuesta, o con por qué no la recibe.
- **Largo:** 240 a 265 palabras, unos 95 a 100 s ya acelerada. Frases que se dicen de un aliento.
- **Toda cifra sale de la corrida grabada.** Si el modelo hace algo distinto de lo que el diseño esperaba, el guion cuenta
  lo que hizo.
- **El copy:** sigue el modelo de la clase 1. Lleva UNA frase en primera persona de José, que él tiene que confirmar;
  márcala en tu reporte. Termina con `T(n)`, una pregunta y `TAGS`.
- `revisa_solo` tiene que pasar; si no pasa, `guiones.py` no escribe el archivo.

### 3. La voz
```
cd estudio/capturas/piezas/aNN_… && rm -f voz.wav voz_108.wav palabras.json
cd ../../series/agentes && ./voces.sh aNN_…
```
Así se graba, se acelera y se alinea. La voz vieja de la versión de futbol se borra primero; si no, `voces.sh` la reusa.

Luego `python oye.py ../../piezas/aNN_…/voz_108.wav "Término" …` con cada palabra en inglés o rara. Si una se oye mal,
corrige cómo se escribe en la función `voz()` de `guiones.py` y vuelve a grabar.

### 4. Las pausas y los tiempos
En `partitura.py` pon `PAUSAS` con frases de TU guion; las de la versión vieja ya no existen. Antes de una captura real
conviene una pausa larga, como la de 2 s antes de «así se ve» en la clase 1, para que la animación termine su gesto. Luego
`python estudio/capturas/piezas/aNN_…/partitura.py --tiempos` (desde la raíz del repo) e imprime cada palabra con su
segundo.

### 5. El montaje (`escena.py`)
- **De la mitad a dos tercios del tiempo es animación**, en dos o tres ventanas
  `P.grafico(t0, t1, "anim", escena="aNN", m=M, txt=TXT, sonidos=SON, etiqueta="dibujo · con los datos de la corrida real")`.
  - Entre una ventana y otra va la prueba: la corrida real, el código o la página de la fuente.
  - El video ABRE en la animación, con `entra=0` para que el primer cuadro ya tenga el mensaje en el teléfono, y CIERRA en
    la animación, con la respuesta llegando al teléfono.
- **Las marcas `M` salen de la voz:** `s = lambda f, d=0: round(T(f).s + d, 3)`.
  - `T()` encuentra la PRIMERA vez que aparece la frase; usa frases que solo aparezcan una vez.
  - En la clase 1, `T("otra vuelta")` encontró la de otra frase y encimó dos letreros.
- **Los textos `TXT` salen de la corrida real:** lee la pantalla del cast con `corre._pantalla()`, y comprueba cada cifra
  con `assert`, como hace la clase 1. Nunca escribas a mano lo que la corrida imprimió.
- **Los sonidos** salen de las mismas marcas (los eventos están en la cabecera de tu `aNN.ts`). En una segunda ventana pasa
  solo los sonidos de esa ventana.
- **Los rótulos** (`P.rotulo`) no repiten lo que ya dice un letrero o un sello de la animación: la misma frase dos veces en
  pantalla no funciona.
- **El modelo se explica en cada clase.** Gemini, viendo las clases sin contexto, marcó lo mismo en todas: la máquina dice
  «MODELO» y nadie dice qué es. Si la voz no lo explica, va un rótulo de unos 3 s la primera vez que aparece la máquina:
  «El modelo: la IA que lee y escribe texto.» (acento en «El modelo»), en un solo renglón. Igual con cada palabra en inglés
  que se lea en pantalla y que la voz no traduzca (`string`, `middleware`, `SqliteSaver`…): un rótulo corto que diga qué es.
- **Las capturas**, como en la clase 1:
  - `tmap` para que cada renglón aparezca cuando la voz lo nombra;
  - cámara cerca de lo que se lee;
  - resaltes en lo que la voz dice.
  - Los resaltes se dibujan de izquierda a derecha en unos 0.4 s: si en un cuadro se ven cortos, no es error.
- **Si tu escena necesita un cambio** para amarrarse a la voz (una marca opcional, un parámetro como `paralelo` en la clase
  1), hazlo en TU `aNN.ts` y mantén la vista previa funcionando.
- `python estudio/capturas/piezas/aNN_…/escena.py` avisa «HUECOS sin plano» en los tramos que cubre la animación; es
  normal.

### 6. Revisar
Saca hojas de cuadros de tu composición real, una a la vez y nunca en segundo plano:
```
cd estudio/remotion && ENTRADA=src/pordentro/aNN/index.ts timeout 500 node tira_capturas.mjs ANN <scratchpad>/anim/aNN_m1.jpg 4 450 0 …
```
El scratchpad está en `/tmp/claude-1000/-home-josec-tiktok/19f43e6b-733a-4c60-9e09-96c43682201a/scratchpad/anim/`; borra
tus hojas viejas. Mira cada hoja con Read y comprueba:
- el primer cuadro;
- cada momento que la voz nombra;
- que nada se encime;
- que el texto se lea en un celular (26 px o más);
- que no haya un tramo quieto;
- el cierre en el teléfono.

### 6b. Medir el movimiento (obligatorio antes de reportar)
`./mide.sh aNN` hace una vista rápida (escala 0.25, sin audio, unos 2 min) y lista los tramos quietos. Usa la MISMA medida
que la verificación final, que rechaza la clase si:
- más del 20% de los primeros 3 s está quieto;
- hay un tramo quieto de más de 6 s (apunta a 4 o menos).

**El arranque es lo que más falla.** Las clases 1 y 2 salieron «paradas» porque el teléfono con el mensaje se queda quieto.
La clase 1 lo resolvió así (copia la idea en `a01.ts`):
- al llegar el mensaje, el teléfono vibra dos veces sobre el mostrador (`bzz`);
- la cámara se aleja desde el cuadro 0: z 1.62 → 1.1 en 2.7 s;
- los puntitos de «escribiendo…» aparecen desde el segundo 2.3.

Un plano quieto de terminal también cuenta: dale cámara o `tmap` que avance.

### 7. NO renderices
El render final lo lanzo yo, uno a la vez (`fila.sh`). Cuando tu clase esté lista, repórtamela y sigue con la siguiente.

## Cuidados
- WSL tiene 8 GB y trabajan varios agentes a la vez: nada en segundo plano y una hoja de cuadros a la vez.
- No corras `fila.sh` ni `termina.sh`. No hagas commits. No busques ni imprimas llaves.
- No toques `graba.py`, `mostrador.ts`, `Anim.tsx`, `prueba/`, ni las clases ni escenas de otros.
- Langfuse (Docker) solo lo necesitan las clases de trazas y evals; si tu grabación lo pide, avísame y no lo prendas tú.

## Qué devuelves, por clase
1. Qué pasó de verdad en la corrida, con sus cifras y sus vueltas.
2. El guion final.
3. La frase en primera persona del copy que José debe confirmar.
4. La duración.
5. Cuánto es animación y cuánto captura.
6. La ruta de tu última hoja de cuadros.
7. Lo que no te convence.
