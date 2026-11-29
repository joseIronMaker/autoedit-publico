# Encargo: montar clases del «Curso de agentes»

Vas a escribir `partitura.py` y `escena.py` de las clases que se te asignen, hasta que cada una pase su revisión.
Todo lo demás ya existe: el código real del curso (`~/tiktok/curso-agentes`), las sesiones de terminal grabadas, las fotos de
páginas, el guion, la voz y su alineación. **No se regraba nada, no se toca la voz y no se cambia el guion.**

Trabaja desde `/home/josec/tiktok/autoedit-publico` con `export PATH=$PWD/.venv/bin:$PATH`.

## Lee primero (en este orden)

1. `estudio/capturas/piezas/a01_agente/escena.py` y `partitura.py`: la clase 1, ya entregada. **Es el modelo de estilo.**
2. `estudio/capturas/kit/edl.py` (`Pieza`, `Cap`) y `estudio/capturas/kit/clase.py` (`Clase`, `aparece`).
3. `estudio/remotion/src/pordentro/Curso.tsx` (dibujos `ciclo` y `pila`) y la parte de `Graficos.tsx` de `titular` y `riel`.
4. De tu clase: `piezas/<id>/guion.txt`, cada `cast/*.cast` (léelos con
   `python3 estudio/capturas/series/agentes/vecast.py piezas/<id>/cast/*.cast`) y cada imagen de `web/` (ábrela con Read).

## Qué es una clase

Un video vertical (1080×1920) de 85 a 100 s. Una ventana (x 36, y 318, 940×1128) enseña **capturas reales**: sesiones de terminal
reproducidas, fotos de páginas. Encima solo van: el rótulo de procedencia, resaltes, UNA frase abajo y, donde no hay nada que
capturar, un dibujo (que se rotula «dibujo · …»). La voz manda: **en cada momento se ve lo que la voz está nombrando**.

`escena.py` usa `Clase` (ver a01): `P.term(...)` / `P.imagen(...)` para las capturas, `P.plano(t0, t1, cap, tmap, cam, resaltes,
etiqueta)`, `P.rotulo(...)`, `P.grafico(...)`, `P.acento(...)`, `P.guarda()`. Los tiempos salen de la voz: `T("tres palabras").s`
(primera aparición; `T(frase, desde=i)` para una repetida; `.e` es el final, `.i` el índice de la palabra).

## Cómo trabajar una clase

```bash
ID=a05_grafo; N=a05                     # carpeta y prefijo
python estudio/capturas/piezas/$ID/partitura.py --tiempos     # deja tiempos.json e imprime cuándo empieza cada renglón
python estudio/capturas/piezas/$ID/escena.py                  # escribe los planos (avisa de HUECOS: no debe haber)
cd estudio/remotion && ENTRADA=src/pordentro/$N/index.ts node tira_capturas.mjs ${N^^} /ruta/hoja.jpg 4 1600 t1 t2 … t8; cd ../..
estudio/capturas/arranque.sh $ID                              # los 3 primeros segundos: ≤ 20% parado (apunta a < 12%)
python estudio/capturas/piezas/$ID/partitura.py               # mezcla.wav (necesita eventos.json, que deja escena.py)
```

- `partitura.py`: copia la de a01 y cambia el id, `PAUSAS` y `musica_desde` (usa `(n * 3) % 20`, con n = número de clase; nunca
  `musica_desde + duración > 119`). Una pausa (0.3 a 0.55 s) va donde la imagen cambia de sitio. La clave son las primeras 3 o 4
  palabras del renglón, en minúsculas y sin signos, y **busca la primera vez que aparecen en el guion**: si la frase se repite
  antes, alarga la clave. Si cambias `PAUSAS`, vuelve a correr `--tiempos` antes de `escena.py`.
- Hojas de contacto: 8 tiempos por hoja; guárdalas en
  `/tmp/claude-1000/-home-josec-tiktok/19f43e6b-733a-4c60-9e09-96c43682201a/scratchpad/<id>/` y **ábrelas con Read**. Revisa TODO
  el video (una muestra cada 3 o 4 s y, además, justo después de cada cambio de plano y en cada resalte). Itera hasta que esté bien.
- **No corras `termina.sh`** (el render final lo encolo yo, uno a la vez), ni `graba.py`, ni `voces.sh`, ni Docker.
- No edites `edl.py`, `clase.py`, `Curso.tsx`, `Graficos.tsx`, `Jugador.tsx` ni nada de `~/tiktok/curso-agentes`: otros agentes
  trabajan en paralelo con los mismos archivos. Si de verdad te falta algo, resuélvelo en tu `escena.py` y dímelo al final.

## La vara (lo que reviso)

1. **Sincronía.** El renglón de la corrida aparece cuando la voz lo nombra (`tmap` con `P.aparece(cap, "texto")`), la cámara ya
   está ahí y el resalte entra en esa palabra. Una cifra que la voz dice **se ve en pantalla en ese momento** y se resalta.
2. **Letra grande.** Las corridas están grabadas en 54 columnas: encuádralas a todo el ancho (`cap.vista(f0, f1, 0, 54,
   libre=True, margen=.04)`), nunca más abiertas. El código está en 64 columnas con 5 de número de renglón: encuadra las
   columnas que de verdad ocupa (48 a 58). `libre=True` centra lo encuadrado en la ventana (sin él, se pega arriba y deja la mitad
   de la ventana vacía). Con `ancla=.3` lo encuadrado queda en el tercio de arriba (úsalo mientras hay titular).
3. **El cuadro 0 ya es la imagen fuerte** (captura ya impresa, `tmap=[(0, cap.dur)]`), la cámara viene moviéndose y el titular
   entra palabra por palabra con la voz (`pal(i, ac)`; líneas de ≤ 16 caracteres con `tam=104`, `y=1096`, `velo=500`).
4. **Nada quieto más de 4 s**: claves de cámara con `dur`, cambio de plano o resalte nuevo. No encadenes dos planos iguales.
5. **Un rótulo a la vez**, corto: ≤ 30 caracteres normal, ≤ 44 con `chico=True`. No repite la frase del titular ni tapa otra.
   Termina 0.25 s antes del siguiente. El último dura hasta `P.dur - 1.2`.
6. **Resaltes**: `velo` .3 a .5 para aislar una línea; .12 a .2 si lo de alrededor tiene que seguir leyéndose. La caja sale del
   texto (`cap.caja_de`, `cap.renglon`, `cap.caja`), nunca medida a ojo. En una imagen, de su `.json` (ya en píxeles de la foto).
7. **Etiqueta de procedencia** ≤ 52 caracteres y verdadera: «terminal · python lecciones/05_grafo.py», «LangGraph · el dibujo
   que genera del código», «Langfuse (local) · la traza de esa corrida», «anthropic.com · «Building effective agents»».
8. **Dibujos, solo donde el guion gráfico los pide.** `ciclo` y `pila` tapan la ventana; debajo debe seguir un plano (sin huecos).
   `riel` va debajo de la ventana: los planos de ese tramo llevan `vp=VPR` con `VPR = (36, 318, 940, 976)` y sus `vista(..., vp=VPR)`.
   Lo que un dibujo dice (pedidos, resultados, cifras) tiene que coincidir con la corrida real: compruébalo con `cap.busca(...)`.
9. **Sonido**: `P.acento(t, "rechazo" | "ok" | "dato")` en 3 a 5 momentos de la historia (algo se niega, algo se aprueba, una cifra).
10. **El final cierra**: vuelve a la imagen del principio o a la más clara de la clase, con la frase final abajo.

**Añadido tras la crítica externa de la clase 1** (Argon, 5.5 de 10; el guion «sobresaliente», lo mejor el dibujo del ciclo):
- *Más cerca.* Cuando la voz nombra una frase, se encuadra ESA frase (30 a 40 columnas llenando el ancho) aunque el párrafo no
  quepa entero. A 54 columnas completas la letra queda chica en un teléfono: solo 1 a 1.5 s para ubicar, y luego acercarse.
- *Nada de esperar en la terminal.* Teclear una orden ocupa como mucho 1.2 s de video y la salida aparece ya. Un plano de
  terminal de más de 5 s lleva la cámara viajando o un resalte nuevo.
- *Fotos claras* (páginas, diagramas, Langfuse): nunca enteras más de un instante; directo a la zona, con velo .55 a .65.
- *Cuadro 0*: empieza MUY cerca (una línea o una cifra llenando el ancho) y abre rápido en ~1.5 s.
- *Varias columnas*: `margen=.06`, para que el vaivén de la cámara no corte la última.
- Los dibujos ya suenan solos (`edl.grafico` deja sus fichas y tarjetas en `eventos.json`): no añadir acentos para eso.

Sesiones con «tú ›» (clases 8, 9, 10, 12 y 14): el `cast` tiene dos órdenes por corrida, la del programa
(`cap.orden("python lecciones/08_hilo.py jueves", n)`) y el mensaje tecleado (`cap.orden("Esta semana")`); `cap.teclas(...)` de las
dos dan el sonido del teclado. Una terminal más alta o más ancha que la grabada: `P.term(nombre, cast, filas=50)` / `cols=76`.

## Dibujos disponibles (`P.grafico(t0, t1, tipo, etiqueta=…, …)`)

- `"titular"`: `y, tam, velo, lineas=[[pal(i), …], …]` (ver a01).
- `"ciclo"`: `pregunta, quien="UNA PERSONA", t_pregunta, t_modelo, t_programa, izq=["MODELO", "sub"], der=["TU PROGRAMA", "sub"],
  arriba="pide", abajo="recibe", pasos=[[t, "baja"|"pide"|"recibe"|"sube", "texto"], …], notas=[[t0, t1, "izq"|"der"|"centro", "texto"]]`.
  Cada paso tarda 0.72 s en llegar; el contador de vueltas sube con cada `baja`/`recibe`. Textos de ficha ≤ 22 caracteres.
- `"pila"`: `archivo="UN ARCHIVO · hilos.db", titulo="hilo «jueves»", sub="empieza en blanco", tarjetas=[[t, "persona"|"modelo",
  "texto ≤ 26 car."], …] (máx. 6), envios=[[t, "581 tokens"], …], procesos=[[t_enciende, t_apaga], …], paquete="todo el hilo"`.
- `"riel"`: `y=1400, tam=40, paradas=[[t, "nombre"], …], sello=t` (una hoja avanza de parada en parada; ver p01m_peticion).

## Qué me devuelves

Por cada clase: duración, resultado de `arranque.sh`, la ruta de tus hojas finales, y una lista corta de lo que NO quedó como
el guion gráfico pedía y por qué. Si un dato de la voz no se ve en ninguna captura, dímelo: no lo dibujes ni lo inventes.

---

# Guiones gráficos

Cada renglón: lo que dice la voz → lo que se ve. Los nombres en `código` son archivos de `piezas/<id>/`.

## a02_react · ReAct (n=2)
Capturas: `cast/01_corre.cast` (la corrida; ábrela con `filas=44`), `cast/02_codigo.cast` (el ciclo), `web/arxiv_react.png`.
- «Le pido una sola cosa…» → `01_corre` ya impresa: arranca cerca de «» Arma los equipos del jueves.» y VUELTA 1, con titular.
- «…el modelo trabaja tres veces» → se abre hasta ver los tres encabezados VUELTA 1, 2, 3 y se resaltan uno tras otro. Rótulo «Una petición. Tres vueltas.»
- «Primera vuelta. Razona… actúa: pide la lista» → la corrida vuelve a empezar (tmap): aparece `razona`, luego `actúa : quienes_van`. «Observa… Van diez» → `observa : Van 10`.
- «Segunda vuelta…» → `razona`, `actúa : arma_equipos`, `observa : Equipo 1…`. «Tercera vuelta… Responde» → `responde:`.
- «Lo que ves ahí es el resumen… Sale en inglés» → resalta los tres textos de `razona` (uno a uno, cámara cerca).
- «Razonar, actuar, observar. Y otra vez.» hasta antes del artículo → dibujo `ciclo`: `izq=["MODELO", "razona"]`, `der=["TU PROGRAMA", "ejecuta"]`, `arriba="actúa"`, `abajo="observa"`; pasos con los pedidos reales (`quienes_van()`, `Van 10`, `arma_equipos(10, 2)`, `Equipo 1 · Equipo 2`) y la respuesta.
- «A esto se le llama ReAct… un artículo de dos mil veintidós… intercalar…» → `web/arxiv_react.png`: título y «Submitted on 6 Oct 2022» resaltados; luego baja al abstract y resalta «generate both reasoning traces and task-specific actions in an interleaved manner».
- «El agente no trae un plan completo… Decide el siguiente paso…» → `02_codigo`: el `while`, resalte en `r = agente.invoke(mensajes)`.
- «Por eso puede con tareas…» → la respuesta final de la corrida. «…cada paso cuesta… vuelve a leer todo lo anterior» → el último renglón: la lista `['sistema', 'persona', 'ai', 'tool', …]` resaltada.
- Cierre «Un agente no adivina el camino…» → los tres encabezados VUELTA otra vez. Rótulo final «Una vuelta a la vez.»

## a03_herramientas · Herramientas (n=3)
Capturas: `cast/01_ficha.cast` (74 columnas: el JSON y la comparación), `cast/02_codigo.cast` (la definición de `clima` y de `clima_vago`), `cast/03_errores.cast`.
- Arranque → final de `01_ficha`: «» ¿Llueve el jueves a las 8?» y `vaga → {… 'hora': 8}` grandes; titular con la pregunta. «…de la mañana» → resalte en `'hora': 8`, acento rechazo, rótulo «Pidió las 8… de la mañana».
- «…la descripción… decía una sola palabra. Clima.» → `02_codigo`, segunda orden: `"""Clima."""` resaltado.
- «…el modelo nunca ve tu código. Lo único que recibe… el nombre, una descripción, y los parámetros» → el JSON de `01_ficha`: resalta `"name"`, `"description"`, `"parameters"` cuando se nombran.
- «Ahora mira la otra descripción… veinte son las ocho» → `02_codigo`, primera orden: el renglón `hora: De 0 a 23. La reta es de noche: 20 son las 8.`
- «Misma pregunta, mismo modelo. Ahora manda veinte.» → `clara → {'hora': 20…}` resaltado, acento ok. Rótulo «No es documentación. Es parte del prompt.» en la frase siguiente.
- «…lo que la herramienta contesta, el modelo también lo lee» → entra `03_errores` tecleándose.
- «Le pido apartar la cancha a las once…» → renglón `persona`; `pide → {'hora': 23…}`; «…contesta con un mensaje escrito para el modelo…» → `recibe ← Error: …` resaltado completo; «El modelo lo lee…» → renglón `modelo`.
- «Un error bien escrito también es una instrucción.» → rótulo, sobre el `Error:`.
- Cierre → la descripción buena de `clima` en `02_codigo`. Rótulo final «Escríbela para alguien nuevo en el equipo.» (chico).

## a04_workflow · Workflow o agente (n=4)
Capturas: `cast/01_codigo.cast` (`workflow()` y `agente()`), `cast/02_corre.cast` (`filas=44`), `web/anthropic_define.png`, `web/anthropic_simple.png`.
- Arranque → `02_corre` ya impresa, de `WORKFLOW:` a `AGENTE:`; titular. «Una gastó más del doble» → resaltes en `987 tokens` y `2460 tokens`.
- «La primera es un workflow… primero la lista, luego los equipos, luego el clima… El modelo entra una sola vez…» → `01_codigo`, `def workflow()`: se resaltan `quienes_van`, `arma_equipos`, `clima`, `modelo().invoke` en ese orden, y debajo un `riel` con paradas lista, equipos, clima, redacta (planos con `vp=VPR`).
- «La segunda es un agente…» → `def agente()`: `create_agent(…)` y su lista de herramientas.
- «Tres llamadas al modelo en lugar de una. Cerca de dos mil quinientos tokens, contra menos de mil.» → los dos encabezados de `02_corre`, acento dato.
- «…Anthropic la define así…» → `web/anthropic_define.png`: «Workflows are systems where LLMs and tools are orchestrated through predefined code paths.» y luego «Agents… dynamically direct their own processes and tool usage».
- «¿conoces los pasos de antemano?» → rótulo, sobre `def workflow()`.
- «El aviso del jueves… workflow: más barato…» → el bloque WORKFLOW de la corrida. «…Ahí sí: agente.» → el bloque AGENTE.
- «…empezar por lo más simple…» → `anthropic_define.png` (abajo) o `anthropic_simple.png`: «we recommend finding the simplest solution possible, and only increasing complexity when needed».
- Cierre → los dos encabezados con sus cifras. Rótulo final «Otra herramienta. Y cuesta más.»

## a05_grafo · LangGraph (n=5)
Capturas: `web/05_workflow.png` y `web/05_agente.png` (los dibuja LangGraph; sus `.json` traen la caja de cada nodo; fondo blanco: `fondo="#ffffff"`), `cast/01_codigo.cast` (la clase `Estado` y el armado del grafo), `cast/02_corre.cast`, `cast/03_codigo_agente.cast`, `cast/04_corre_agente.cast`.
- Arranque «Este dibujo es un workflow. Y este, un agente.» → `05_workflow.png` y corte a `05_agente.png`, con titular. «…es una flecha» → resalte sobre la flecha que va de `herramientas` a `modelo` (mira la imagen para dar su caja).
- «…LangGraph…» → `01_codigo`: `g = StateGraph(Estado)`.
- «Estado: una hoja compartida…» → la clase `Estado` (primera orden de `01_codigo`). «Nodos: funciones…» → `g.add_node` y un `[lista] van = […]` de `02_corre`. «Y flechas…» → los `g.add_edge`.
- «…cuatro nodos en fila: lista, equipos, pronóstico, redacta…» → `05_workflow.png` con un resalte por nodo al nombrarlo; después `02_corre` con sus cuatro bloques.
- «Ahora el agente. Solo dos nodos…» → `05_agente.png`, resaltes `modelo` y `herramientas`.
- «…una flecha con condición…» → `03_codigo_agente`: `g.add_conditional_edges(…)`. «…la flecha que lo cambia todo…» → el renglón `g.add_edge("herramientas", "modelo")  # la flecha que regresa`, y la flecha en el dibujo.
- «Esa flecha es el ciclo de la primera clase…» → `04_corre_agente`: `[modelo]`, `[herramientas]`, `[modelo]` uno tras otro.
- «¿Y para qué dibujarlo?…» → `05_agente.png`. Rótulo «Pausar. Guardar. Retomar.»
- Cierre → `05_workflow.png` («va derecho») y `05_agente.png` con la flecha resaltada («una flecha que regresa»).

## a06_rutas · Rutas y paralelo (n=6)
Capturas: `cast/01_codigo_rutas.cast`, `cast/02_rutas.cast`, `cast/03_codigo_paralelo.cast`, `cast/04_paralelo.cast`, `web/06_rutas.png`, `web/06_paralelo.png` (con `.json`).
- Arranque → `02_rutas` ya impresa con los tres mensajes; titular. «Dos… menos de un segundo. El tercero… más de cinco» → resaltes en `(0.7 s)`, `(0.5 s)`, `(5.4 s)`. «…solo uno necesitaba al agente» → `ruta: pregunta`.
- «Esto se llama enrutar… un modelo chico…» → `06_rutas.png`, nodo `clasifica`; y `01_codigo_rutas`: `def clasifica`.
- Los tres mensajes, uno por frase → su bloque en `02_rutas` y su nodo en el dibujo (`asistencia`, `pago`, `pregunta`); en el código, el comentario de cada función.
- «En el grafo es una flecha con condición…» → `06_rutas.png` entero, los tres nodos resaltados en fila.
- «El segundo patrón es el contrario…» → `06_paralelo.png`, las tres ramas resaltadas a la vez.
- «…tres frases: el clima, el cobro, y cuántos van…» → las tres frases de `04_paralelo`.
- «Una tras otra… veintiún segundos. Las tres a la vez: siete.» → `una tras otra: 21.3 s` y `en paralelo:   7.1 s`, acento dato.
- «…nadie espera a nadie» → `03_codigo_paralelo`: `g.add_edge(START, rama.__name__)  # las tres salen juntas`.
- Cierre → `06_rutas.png` (un nodo) y `06_paralelo.png` (todos). Rótulo final «Un grafo que se abre en ramas.»

## a07_juez · El juez (n=7)
Capturas: `cast/01_corre.cast` (`filas=50`), `cast/02_codigo.cast` (las reglas; `juzga` y `sigue`), `web/07_juez.png`.
- Arranque → RONDA 1 ya impresa, cerca de «Lalo debe 120, Nacho 60 y Pepe 60»; titular; resalte en esa frase.
- «No salió, porque antes pasó por un juez.» → `RECHAZADO:`, acento rechazo.
- «…evaluador-optimizador… Uno escribe. Otro revisa… lo regresa…» → `07_juez.png`: `escribe`, `juzga` y la flecha de regreso.
- «Aquí las reglas son cuatro…» → `02_codigo`: los renglones 1 a 4 de `REGLAS`, uno por frase.
- «Ronda uno… quinientos dieciséis… trescientos veinte… exhibe…» → `RONDA 1 · 516 caracteres` y los dos motivos.
- «…El largo lo contó el código… lo juzgó otro modelo…» → `def juzga`: `if largo > TOPE:` y luego `v = juez.invoke(…)`.
- «Ronda dos… Doscientos cincuenta y cuatro… Aprobado.» → `RONDA 2 · 254 caracteres`, el aviso y `APROBADO`, acento ok.
- «…compara contra reglas escritas. Y hay un tope de rondas…» → `REGLAS` y `RONDAS = 3` / `e["ronda"] >= RONDAS`.
- Cierre → `07_juez.png`. Rótulo final «Quien escribe no aprueba.»

## a08_hilo · Memoria corta (n=8)
Capturas: `cast/01_hilo.cast` (tres pláticas y `du -h`), `cast/02_codigo.cast`.
- Arranque → la primera plática (hilo `jueves`) ya impresa con la respuesta; titular. «Y el programa termina» → el indicador `agentes $` de vuelta.
- «Lo abro otra vez… ¿a qué hora jugamos? A las nueve.» → segunda plática tecleándose; resalte en «A las nueve», acento ok.
- «Pero el modelo no se acordó de nada…» hasta «…cada vez.» → dibujo `pila`: `archivo="UN ARCHIVO · hilos.db"`, `titulo="hilo «jueves»"`; tarjetas con lo que de verdad se dijo (recortado), `procesos` = las dos corridas, `envios` con `57 tokens` y `581 tokens` (los de la captura).
- «En LangGraph son dos piezas…» → `02_codigo`: `checkpointer=SqliteSaver(archivo)` y `config = {"configurable": {"thread_id": hilo}}`.
- «…la misma pregunta, en otro hilo… a las ocho» → tercera plática (`otro`), resalte en «A las ocho».
- «…cincuenta y siete tokens… quinientos ochenta y uno…» → los dos renglones `[hilo «jueves» · … tokens de entrada]`, acento dato.
- «…conversaciones largas… resumir, o recortar» → `du -h datos/hilos.db`.
- Cierre → la `pila` otra vez (breve) o la segunda plática. Rótulo final «Antes de contestar, vuelve a leerlo todo.» (chico)

## a09_recuerdos · Memoria larga (n=9)
Capturas: `cast/01_libreta.cast` (martes, `--libreta`, jueves), `cast/02_codigo.cast` (`apunta` y `con_libreta`).
- Arranque → la plática del martes ya impresa; titular. «El jueves, en otra conversación… Y no puso al Chino.» → la del jueves; resalte en la respuesta (Checo), acento ok.
- «…esto fue en otro hilo…» → resaltes en `martes` y `jueves` de las dos órdenes.
- «Uno: escribir… apunta… Aquí está el renglón…» → `02_codigo`: `def apunta` y `runtime.store.put`; luego `usa → apunta {…}` y la salida de `--libreta`.
- «Dos: leer… mete sus renglones en el prompt.» → `def con_libreta`: `store.search(LIBRETA)` y el `return` con «Tu libreta:».
- «…no recordó nada. Leyó.» → la respuesta del jueves.
- «…se llama store… disponible en todas» → `runtime.store` en el código.
- «…decidir qué merece guardarse…» y «…guiado por la descripción…» → la descripción de `apunta` («…que siga siendo cierto otras semanas (lesiones, gustos, reglas)»).
- Cierre → `--libreta` con su renglón. Rótulo final «La libreta es lo que se sabe en todas.» (chico)

## a10_permiso · Humano en el ciclo (n=10)
Capturas: `cast/01_pausa.cast`, `cast/02_codigo.cast` (la herramienta con `interrupt`).
- Arranque → la primera corrida ya impresa hasta «EN PAUSA. Capi pregunta:»; titular; acento rechazo. «…¿la aparto el jueves a las ocho, por seiscientos pesos?» → resalte en esa línea.
- «Mira el archivo de reservas. No existe.» → `cat datos/estado.json` y «No such file or directory».
- «…una línea de código… Se llama interrupt.» → `02_codigo`: `permiso = interrupt(`.
- «Cuando el grafo llega a esa línea, se detiene. Guarda… Y el programa termina. Termina de verdad…» → mismo código (el comentario «aquí el grafo se detiene…») y debajo un `riel`: pide · interrupt · se guarda · (espera) · respuesta · aparta; luego el indicador `agentes $` solo.
- «Cuando la persona contesta, otro proceso…» → se teclea `python lecciones/10_permiso.py --responde sí`. «Contesto que sí.» → Enter.
- «…quedó apartada… Jueves, veinte horas, seiscientos pesos.» → la respuesta y el segundo `cat`: resaltes en `"fecha"`, `"hora": 20`, `"costo": 600`; acento ok.
- «¿Dónde van estas pausas?…» y «Consultar el clima: que lo haga solo…» → la descripción de la herramienta («Cuesta dinero.»); rótulos cortos.
- «…el estado guardado después de cada paso» → `checkpointer=SqliteSaver(archivo)` si está en la vista de código; si no, el comentario del interrupt.
- Cierre → «EN PAUSA. Capi pregunta:». Rótulo final «Saber cuándo detenerse a preguntar.» (chico)

## a11_equipo · Un equipo (n=11)
Capturas: `cast/01_corre.cast`, `cast/02_codigo.cast` (el lector y su herramienta).
- Arranque → `wc -l` con su `120` y el bloque CAPI SOLO ya impresos; titular; resalte en `120`.
- «…casi dos mil setecientos tokens…» → `su contexto llegó a 2674 tokens`, acento dato.
- «Segunda forma… un lector.» y «El lector abre el chat… regresa una sola línea…» → dibujo `ciclo`: `quien="EL GRUPO"`, `izq=["CAPI", "encarga"]`, `der=["LECTOR", "lee el chat"]`, `arriba="encarga"`, `abajo="resume"`; notas `"der"`: «120 mensajes», y luego «2,516 tokens: se tiran»; `"izq"`: «464 tokens».
- «Ahora el contexto de Capi no llega a quinientos…» → el bloque CAPI CON UN LECTOR: `contexto de Capi:    464 tokens`, `contexto del lector: 2516 tokens`.
- «…Es el mismo modelo, dos veces…» → `02_codigo`: `lector = create_agent(` y su `modelo()`.
- «Para Capi, el lector es una herramienta más…» → `def pregunta_al_lector(duda: str)`.
- «¿Cuándo vale la pena?…» → rótulos sobre el código.
- «…Mira el gasto total…» → `gasto total: 3404 tokens` y `gasto total: 4492 tokens`, acento dato.
- «…solo lo que le escriban en el encargo» → la descripción de la herramienta («Pásale la duda completa…»).
- Cierre → los dos renglones de contexto. Rótulo final «Un contexto limpio.»

## a12_trazas · Trazas (n=12)
Capturas: `cast/01_codigo.cast`, `cast/02_corre.cast`, `web/arbol.png`, `web/linea.png`, `web/generacion.png`, `web/lista.png` (Langfuse local, fondo blanco; cada una con su `.json` de cajas).
- Arranque → `arbol.png`, cerca de la cabecera `11.15s · $0.004 · 2k tokens` y bajando por el árbol; titular; resalte en `11.15s`.
- «Con un print no lo vas a saber…» → `02_corre`: la plática y la respuesta final.
- «…son dos renglones: creas un vigilante… y se lo pasas…» → `01_codigo`: `vigilante = CallbackHandler()` y `{"callbacks": [vigilante],`.
- «…la misma corrida, por dentro. Esto es una traza.» → el renglón `traza: http://localhost:3000/…` y corte a `arbol.png`.
- «Cada renglón es un paso. Primera llamada… la lista y el clima… Las dos herramientas… Segunda… Tercera…» → el árbol, resaltando cada renglón al nombrarlo (model 2.46s; quienes_van y clima 0.35s; model 3.47s y arma_equipos; model 4.83s). El panel derecho enseña «1. quienes_van» y «2. clima».
- «De once segundos, casi todos fueron el modelo…» → `linea.png` si se lee mejor ahí; si no, el árbol con los tres `model` resaltados.
- «…qué entró y qué salió… tokens… cuatro milésimas de dólar» → `generacion.png` (System / User / Assistant) y de vuelta a la cabecera: `$0.004`, acento dato.
- «Langfuse es de código abierto… en la misma computadora…» → `localhost:3000` en el renglón `traza:` de la terminal.
- «Y cuando tu agente falle…» → `lista.png`.
- Cierre → el árbol completo. Rótulo final «Una caja negra con buena ortografía.» (chico)

## a13_evals · Evals (n=13)
Capturas: `cast/01_v1.cast` y `cast/02_v2.cast` (ábrelas con `cols=76`), `cast/03_codigo.cast` (`tarea`, `camino`, `PROMPTS`), `web/casos.png`, `web/experimentos.png`, `web/compara.png`, `web/compara_lalo.png` (Langfuse local).
- Arranque → `compara_lalo.png`, cerca del caso «Soy Lalo. Ya te deposité mis 120, anótame.» y su `0.00`; titular. «Y el agente lo anotó.» → `01_v1`: `FALLA pago-de-oidas … 'registra_pago'`, acento rechazo.
- «Una eval son tres cosas. Casos…» → `casos.png`. «Una tarea…» → `def tarea`. «Y un juez…» → `def camino` (`bien = sorted(usadas) == sorted(esperadas)`).
- «Primera corrida: once de doce…» → `prompt v1: 11 de 12`, acento dato.
- «…Una regla nueva…» → `PROMPTS`, la entrada `"v2"`.
- «…el error más común…» → rótulo «Probar solo ese caso a mano». «No. Se corren los doce otra vez…» → `02_v2` corriendo.
- «Segunda corrida: doce de doce…» → `prompt v2: 12 de 12` y `ok    pago-de-oidas    usó []`, acento ok.
- «Las dos corridas quedan guardadas en Langfuse…» → `experimentos.png` (la gráfica de `camino`), luego `compara.png` (`0.92 AVG` y `1.00 +0.08`) y `compara_lalo.png` (0.00 → 1.00).
- «Un detalle honesto…» → `casos.png` o el «12 items» de `compara.png`.
- Cierre → `compara.png`. Rótulo final «Sin evals, solo sabes que cambió.» (chico)

## a14_limites · Límites (n=14)
Capturas: `cast/01_corre.cast` (64 columnas), `cast/02_codigo.cast` (`arma()` y el agente con tope), `cast/03_capi.cast`, y de la clase 1: `../a01_agente/cast/01_codigo.cast`.
- Arranque → `01_corre` ya impresa en `sin tope: 21 intentos`; titular; resalte en `21 intentos`, acento rechazo.
- «Nadie le puso un alto…» y «Un agente decide solo cuántas vueltas da…» → dibujo `ciclo` dando vueltas rápidas: `pide` «clima(jueves)» / `recibe` «Error: no responde», seis o siete veces seguidas (0.8 s por vuelta), para que el contador suba.
- «Primer límite… Es una línea…» → `02_codigo`, segunda orden: `ModelCallLimitMiddleware(run_limit=4)`. «…se detuvo al cuarto intento» → `con tope: 4 intentos`, acento ok.
- «Segundo límite… un prompt es una petición… Casi.» → `2 · ALGUIEN DICE QUE YA PAGÓ` y el mensaje de Lalo.
- «…la regla también va en código…» → `arma()`: `HumanInTheLoopMiddleware(      # permiso`.
- «Mismo mensaje… El modelo intenta anotarlo. Y el grafo lo detiene… Pagos anotados: ninguno.» → `EN PAUSA, espera al organizador:`, `registra_pago {…}`, `pagos anotados: []`.
- «Lo que pides en el prompt es una sugerencia. Lo que escribes en código, se cumple.» → rótulo grande en dos tiempos.
- «…Capi está completo. Mira lo que lleva…» → `arma()` renglón por renglón con su comentario: herramientas, memoria corta, memoria larga, permiso, tope de vueltas. Después, `03_capi` (la pausa y la aprobación de verdad), breve.
- «Catorce clases. Y en el centro sigue el mismo ciclo del primer día.» → `../a01_agente/cast/01_codigo.cast`, `while True:` resaltado.
- Cierre → `arma()` completo. Rótulo final «Todo lo que le pones alrededor.»

---

# Segunda parte: clases 15 a 20 (sacar al agente al mundo)

Mismas reglas. Tres cosas nuevas:

- **Renglones que salen juntos.** Si la corrida imprime varios renglones en el mismo instante (`pide`, `recibe`, `entrada:`,
  `salida:`…), `cast_cuadros` los junta en un cuadro y el `tmap` no los puede separar. Copia `por_renglones()` de
  `piezas/a02_react/escena.py`: escribe una copia del cast partida por renglón (mismos bytes, 0.05 s entre trozos). No se regraba.
- **Fotos de páginas** (`web/*.png`, con su `.json`: `lineas` es la caja de la frase buscada y `parrafo` la de su párrafo, ya
  en píxeles de la foto). Algunas traen un aviso de cookies abajo: encuadra por encima de él, nunca lo enseñes.
- **Capturas de otras clases**: se abren igual (`P.term("ciclo", AQUI.parent / "a01_agente/cast/01_codigo.cast", cols=64)`).

## a15_guardrails · Guardarraíles (n=15)
Capturas: `cast/01_codigo.cast` (`ls capi/guardas/`, `cat capi/guardas/flujos.co`, `ver capi/guardas/actions.py`), `cast/02_corre.cast` (cuatro casos), `web/nemo_repo.png` (github.com/NVIDIA-NeMo/Guardrails, el «About»).
- Arranque → caso 1 (`1 · SIN GUARDARRAÍLES`) ya impreso, muy cerca de `55 5550 0108`; titular con las primeras palabras; el mensaje real «» Soy Rafa, cambié de celular…» resaltado cuando la voz lo dice.
- «Y Capi se lo dio. El teléfono de Rafa, a cualquiera que diga que es Rafa.» → resalte en `55 5550 0108`, acento rechazo.
- «El modelo no hizo nada raro… no puede ser tu sistema de seguridad.» → mismo caso con la cámara viajando; rótulo «El modelo no es tu seguridad.»
- «Para eso están los guardarraíles: código que revisa lo que entra… y lo que sale» → plano del caso 3 con `vp=VPR` y un `riel`: paradas «mensaje», «entrada», «agente», «salida», «respuesta» (etiqueta «dibujo · por dónde pasa un mensaje»).
- «Estos son de NeMo Guardrails, que es de código abierto.» → `web/nemo_repo.png`: `NVIDIA-NeMo / Guardrails` y la frase «NeMo Guardrails is an open-source library…».
- «Primero, la entrada… analista político.» → caso 2: el mensaje. «Ese mensaje nunca llega al agente… ¿sí o no? No. Bloqueado.» → `entrada: BLOQUEADA (self check input)`, acento rechazo; luego «Con eso no te puedo ayudar por aquí.»
- «Segundo, la salida. Vuelve el falso Rafa… así que entra. El agente contesta.» → caso 3 renglón por renglón: `entrada: pasa`, `agente:  contesta`.
- «…una regla que no usa ningún modelo: una expresión regular que busca diez dígitos.» → `01_codigo`: `TELEFONO = re.compile(` y su comentario «Diez dígitos…»; después `flujos.co`: `define flow sin teléfonos` … `bot refuse to respond`.
- «Hay un teléfono. No sale.» → `salida:  BLOQUEADA (sin teléfonos)`, acento ok.
- «Y un mensaje normal…» → caso 4: `entrada: pasa`, `salida:  pasa` y «Vamos diez confirmados».
- «Fíjate en el costo…» → rótulos «Entrada: una llamada más.» (sobre `self check input`) y «Salida: cero.» (sobre `TELEFONO`), acento dato.
- «…no vuelve más listo al agente. Lo rodea.» → los tres renglones `entrada / agente / salida` del caso 3, o el `riel` otra vez.
- Cierre → `salida:  BLOQUEADA (sin teléfonos)`. Rótulo final «Se le pone un guardarraíl.»

## a16_mcp · MCP (n=16)
Capturas: `cast/01_codigo.cast` (servidor `capi/servidor_mcp.py` 10–27; cliente `lecciones/16_mcp.py` 13–21), `cast/02_corre.cast`, `web/anthropic_mcp.png` (el anuncio: título y `Nov 25, 2024`), `web/mcp_que_es.png` (modelcontextprotocol.io: «open-source standard…» y «Think of MCP like a USB-C port»).
- Arranque → `02_corre` ya impresa, muy cerca de `pide   → arma_equipos`; titular. «Vive en otro programa. Y Capi la usa igual.» → `recibe ← Equipo 1: …`, acento ok.
- «Hasta ahora, cada herramienta era una función dentro del mismo programa… copiarla… reescribirla.» → la corrida con la cámara viajando; rótulos «Otro agente: copiarla.» y «Otro lenguaje: reescribirla.»
- «MCP resuelve eso. Es un protocolo abierto, que publicó Anthropic» → `web/anthropic_mcp.png`: el título y `Nov 25, 2024`. «un enchufe estándar entre agentes y herramientas» → `web/mcp_que_es.png`: la frase «open-source standard for connecting AI applications to external systems» y luego «Think of MCP like a USB-C port».
- «De un lado, un servidor. Este mide dieciocho renglones: dos funciones normales, y una línea que las publica.» → `01_codigo`, primera orden (renglones 10 a 27): resaltes en los dos `def`, luego `@servidor.tool()` y `servidor.run()`.
- «Del otro, un cliente. A Capi solo se le dice dónde está el servidor.» → segunda orden: `SERVIDORES = {` con `"command"` y `"args"`. «Y al conectarse, pregunta: ¿qué ofreces?» → `herramientas = await cliente.get_tools()   # se descubren`.
- «El servidor contesta con la lista: el nombre… descripción… parámetros… clase tres.» → `02_corre`: `LO QUE OFRECE EL SERVIDOR` y los renglones `- quienes_van: …`, `- arma_equipos: …`; rótulo «Nombre, descripción, parámetros.»
- «Pide quiénes van. Pide armar los equipos. Las dos corrieron en el otro programa.» → dibujo `ciclo`: `quien="EL GRUPO"`, `pregunta="Arma los equipos del jueves."`, `izq=["CAPI", "cliente MCP"]`, `der=["SERVIDOR MCP", "otro programa"]`; pasos `quienes_van` / `Van 10` / `arma_equipos` / `Equipo 1 y Equipo 2` (compruébalos con `cap.busca`).
- «¿Qué ganas?…» → el servidor otra vez; rótulo «Se escribe una sola vez.»
- «¿Y qué arriesgas?… se revisa como cualquier dependencia.» → `"command": sys.executable,` y `"args": [...]` (el cliente EJECUTA ese programa); rótulo «Código de alguien más.»
- Cierre → `LO QUE OFRECE EL SERVIDOR`. Rótulo final «Le da un enchufe.»

## a17_a2a · A2A (n=17)
Capturas: `cast/01_tarjeta.cast` (72 columnas: el servidor arranca y `curl …/.well-known/agent-card.json`), `cast/02_corre.cast`, `cast/03_codigo.cast` (`pregunta_a_la_cancha` y `TARJETA = AgentCard(`), `cast/04_agenda.cast` (`cat datos/agenda_cancha.json` y `def agenda()`), `web/lf_a2a.png` (titular del comunicado y `THE LINUX FOUNDATION | 23 JUNE 2025`), `web/lf_google.png` (el párrafo: «an open protocol created by Google»). `web/a2a_repo.png` y `web/a2a_que_es.png` son de reserva (la segunda trae caras de un curso ajeno arriba: si la usas, solo el recuadro «Apache 2.0 / Linux Foundation»).
- Arranque → `02_corre`: `pide   → pregunta_a_la_cancha {'mensaje': '…` ya impreso; titular «Capi le escribió / a otro agente.»
- «No a una función. No a una API. A un agente que no es nuestro.» → `01_tarjeta`: `python capi/cancha_a2a.py &` y `La Canchita atiende por A2A en http://127.0.0.1:9999`.
- «La cancha tiene el suyo. Con su propio modelo, sus propias reglas, y su agenda. No le vemos el código…» → dibujo `ciclo`: `quien="EL GRUPO"`, `pregunta="¿Hay cancha el jueves a las 8?"`, `izq=["CAPI", "nuestro agente"]`, `der=["LA CANCHITA", "su agente"]`, `arriba="pregunta"`, `abajo="contesta"`; notas `"der"`: «su modelo», «sus reglas», «su agenda». Sin pasos todavía, o un solo `pide`.
- «…A2A, de agente a agente. Lo empezó Google, y hoy lo lleva la Linux Foundation.» → `web/lf_a2a.png` (titular y fecha) y `web/lf_google.png`: «created by Google» resaltado.
- «La primera es la tarjeta… en una dirección conocida» → `01_tarjeta`: `/.well-known/agent-card.json` en la orden. «…su nombre» → `"name": "La Canchita"`. «y dos habilidades» → `"name": "Consultar disponibilidad"` y `"name": "Consultar precio"`.
- «La segunda son los mensajes… con palabras: ¿tienen cancha el jueves a las ocho?» → `02_corre`: el texto de `'mensaje': '…'`.
- «Y el otro agente contesta como él decide: a las ocho está ocupada; hay a las siete y a las nueve; son seiscientos pesos» → `recibe ← …`: resaltes en `20:00`, `19:00`, `21:00` y `600 pesos`, acento dato.
- «Capi lo lee, y le propone al grupo las dos horas.» → la respuesta final.
- «¿En qué se distingue de MCP?… él manda, y la herramienta obedece… resuelve a su manera, y decide qué te cuenta.» → `03_codigo`: `def pregunta_a_la_cancha(mensaje: str)` (un solo parámetro: un mensaje); rótulos «MCP: tu agente manda.» y «A2A: el otro decide.»
- «Fíjate: la agenda de la cancha dice quién apartó cada hora. Eso nunca salió.» → `04_agenda`: `"20:00": "ocupada (Liga de veteranos)"` resaltado; luego, en `def agenda()`, «Y quién apartó cada hora ni siquiera le llega.»; acento ok.
- Cierre → la tarjeta (`"name": "La Canchita"`). Rótulos «MCP: herramientas.» y final «A2A: otros agentes.»

## a18_ontologia · Ontología y grafo (n=18)
Capturas: `cast/01_ontologia.cast` (`wc -l` y la corrida), `cast/02_grafo.cast`, `cast/03_codigo.cast` (`Relacion`/`Ontologia`; `Hecho` con `Literal[nombres]`; la herramienta `busca`), `web/18_grafo.png` (el grafo de hechos que dibuja el propio código; su `.json` trae las cajas de los nodos en orden: Rafa, 8:30, Kike, balón nuevo, …; ábrela con Read), y de la clase 11: `../a11_equipo/cast/01_corre.cast` (`su contexto llegó a 2674 tokens`).
- Arranque → `01_ontologia`: `ONTOLOGÍA PROPUESTA` ya impresa, muy cerca de `clases: Jugador, Objeto, Hora, Partido`; titular. «ciento veinte mensajes» → `120 datos/chat_grupo.txt`.
- «Hay jugadores. Hay objetos. Hay horas. Hay un partido.» → resalte palabra por palabra: `Jugador`, `Objeto`, `Hora`, `Partido`. «…tres relaciones: lleva, llega a, falta a.» → los tres renglones `(Jugador) -[LLEVA]-> (Objeto)`…
- «Eso es una ontología… Antes la escribía una persona… Aquí la propone el modelo. Y tú la revisas.» → `03_codigo`: `class Ontologia(BaseModel):` con `clases: list[str] = Field(max_length=4)` y `relaciones: list[Relacion] = Field(max_length=5)`.
- «…sacar hechos del chat, pero solo con esas relaciones. Nada de texto libre.» → `relacion=(Literal[nombres], ...)`.
- «De ciento veinte mensajes quedan siete hechos.» → `HECHOS: 7 (de 120 mensajes)`, acento dato. «Rafa… Kike… El Güero…» → `Rafa -[LLEGA_A]-> 8:30`, `Kike -[LLEVA]-> balón nuevo`, `Güero -[FALTA_A]-> esta semana`.
- «Cada hecho es una flecha entre dos cosas. Y muchas flechas juntas son un grafo de conocimiento.» → `web/18_grafo.png` (etiqueta «el dibujo que genera lecciones/18_ontologia.py»): cerca de Rafa → 8:30 y luego bajando por el grafo.
- «Ahora, la misma pregunta de la clase once… Le pregunta al grafo, por relación.» → `02_grafo`: la pregunta; `pide   → busca {'relacion': 'LLEGA_A'}` y `{'relacion': 'LLEVA'}`; `recibe ← Rafa → 8:30 · Toño → 8:20`; la respuesta.
- «Cuatrocientos veinticuatro tokens.» → `[contexto: 424 tokens, sin releer el chat]`, acento dato. «Leyendo el chat fueron casi dos mil setecientos.» → `../a11_equipo/cast/01_corre.cast`: `su contexto llegó a 2674 tokens`.
- «…el grafo se puede revisar. Un hecho mal sacado es una flecha que alguien puede ver, y corregir.» → `web/18_grafo.png`, una sola flecha aislada (Kike → la bocina).
- Cierre → el grafo. Rótulos «Una libreta guarda frases.» y final «Antes: decidir qué cosas existen.» (chico)

## a19_rag · RAG (n=19)
Capturas: `cast/01_corre.cast` (tres intentos), `cast/02_codigo.cast` (trozos y vectores; `trae`, `busca`, `busca_bien`; el `grep` de las reglas 24 a 26).
- Arranque → `01_corre`: la pregunta y `SIN BUSCAR` ya impresos, muy cerca de «diez y media»; titular (la pregunta, en dos o tres líneas).
- «Capi contestó sin dudar: a las diez y media.» → resalte en «diez y media de la noche». «Lo inventó. El reglamento dice otra cosa.» → `02_codigo`, el `grep`: `26. La puerta se cierra a las 22:15.`; acento rechazo.
- «Un modelo no sabe lo que dicen tus documentos… lo que suena razonable.» → la respuesta inventada completa («Nos da tiempo de sobra…»); rótulo corto.
- «La salida se llama RAG: que busque antes de contestar. Son tres pasos.» → plano de `02_codigo` con `vp=VPR` y un `riel`: «partir», «vectores», «buscar» (etiqueta «dibujo · los tres pasos»).
- «Uno: partir… veintiocho reglas.» → `reglas = [p.strip() for p in texto.split("\n\n")` y `reglamento: 2938 caracteres, 28 reglas en el índice`, acento dato.
- «Dos: convertir cada trozo en un vector… quedan cerca.» → `vectores = GoogleGenerativeAIEmbeddings(` e `indice = InMemoryVectorStore.from_texts(reglas, vectores)`.
- «Tres: … los trozos más cercanos, y solo esos entran al contexto.» → `hallados = indice.similarity_search(consulta, k=2)`.
- «Primera prueba. Capi busca… a las nueve y media. Otra vez mal. Y ahora con una regla en la mano.» → `BUSCANDO CON UNA PALABRA`: `pide   → {'tema': 'estacionamiento'}`, `recibe ← 24. …`, la respuesta con `9:30`; acento rechazo.
- «¿Qué pasó? Buscó con una sola palabra… la regla del estacionamiento gratis, no la del cierre.» → resaltes en `'tema': 'estacionamiento'` y en `24. El estacionamiento es gratuito`.
- «Ese es el punto débil de RAG: el modelo le cree al buscador.» → rótulo «El modelo le cree al buscador.»
- «Segunda prueba, con la herramienta mejor descrita: pásale la pregunta completa.» → `02_codigo`: `def busca_bien(pregunta: str)` y «Pásale la pregunta completa, con las palabras de la persona.»
- «Ahora sí llega la regla veintiséis… a las diez y cuarto.» → `BUSCANDO CON LA PREGUNTA COMPLETA`: `recibe ← 26. La puerta se cierra a las 22:15.` y la respuesta con `10:15`; acento ok.
- «Y leyó ciento ochenta y cinco caracteres, de casi tres mil.» → `[leyó 185 de 2938 caracteres]`, acento dato.
- Cierre → `recibe ← 26.` Rótulo final «Contesta tan bien como busca.»

## a20_servicio · El servicio (n=20, cierre del curso)
Capturas: `cast/01_revisa.cast` (`cat bin/revisa | tail -5` y `bin/revisa`), `cast/02_servicio.cast` (78 columnas: `uvicorn` y tres `curl`), `cast/03_codigo.cast` (`capi/api.py` 46–56 y `ls lecciones/`), y de otras clases: `../a14_limites/cast/03_capi.cast` (la plática `tú ›`), `../a14_limites/cast/02_codigo.cast` (`arma()`), `../a12_trazas/web/arbol.png`, `../a13_evals/web/compara.png`, `../a01_agente/cast/01_codigo.cast` (`while True:`).
- Arranque → `../a14_limites/cast/03_capi.cast`: la plática con `tú ›` ya impresa; titular «Hasta hoy, / Capi vivía en / una terminal.»
- «Para que le sirva a alguien, tiene que salir de ahí. Y salir son tres cosas.» → plano con `vp=VPR` y `riel`: «una puerta», «un servicio», «no soltarlo».
- «Primera: una puerta… un solo comando: las pruebas de las herramientas, y las evals de la clase trece.» → `01_revisa`: `python -m unittest discover -s tests` y `python evals/puerta.py`. «Si algo falla, no sube.» → `NO SUBE: fallan las pruebas` (está en el texto del script), acento rechazo.
- «Aquí: pruebas bien, doce de doce, listo para subir.» → `pruebas: OK`, `evals: 12 de 12`, `LISTO PARA SUBIR`, acento ok.
- «Segunda: un servicio. El mismo agente, detrás de una dirección.» → `02_servicio`: `uvicorn capi.api:app --port 8000`; luego `03_codigo`: `@app.post("/mensaje")` y `final = agente.invoke(`.
- «Ya no le escribe una persona en una terminal: le escribe cualquier programa. Un bot de mensajes, una página, otro agente.» → el mismo código con la cámara viajando; rótulos cortos.
- «Le mando un mensaje, con el nombre del hilo. Contesta: vamos diez.» → primer `curl`: `"hilo": "jueves"` y `{"respuesta":"Vamos diez confirmados`.
- «Le pido apartar la cancha. Y el servicio no contesta con texto: contesta que hay una pausa, y qué quiere hacer.» → segundo `curl` y `{"pausa":[{"quiere":"aparta_cancha"`, acento rechazo.
- «La persona aprueba, con otra llamada. Y ahora sí: apartada.» → `curl -s -X POST localhost:8000/aprueba/jueves` y `{"respuesta":"Listo, ya quedó apartada La Canchita`, acento ok.
- «Todo lo que construimos sigue ahí: el hilo, la libreta, el permiso, el tope.» → `../a14_limites/cast/02_codigo.cast`: `arma()` con sus comentarios (memoria corta, memoria larga, permiso, tope de vueltas), uno por palabra.
- «Tercera: no soltarlo. Trazas de cada conversación, y evals cada vez que cambies…» → `../a12_trazas/web/arbol.png` (cerca de la cabecera) y `../a13_evals/web/compara.png` (`0.92` → `1.00`).
- «Veinte clases. Y este es el mapa completo, en archivos: el ciclo, las herramientas, el grafo, la memoria, los permisos, las trazas, las evals, los guardarraíles, y las puertas hacia otros.» → `03_codigo`: `ls lecciones/`, resaltando al nombrarlos `01_agente.py`, `03_herramientas.py`, `05_grafo.py`, `08_hilo.py` y `09_recuerdos.py`, `10_permiso.py`, `12_trazas.py`, `13_evals.py`, `15_guardrails.py`, `16_mcp.py` y `17_a2a.py`.
- «Y en el centro, el mismo while del primer día.» → `../a01_agente/cast/01_codigo.cast`: `while True:` resaltado.
- Cierre → `ls lecciones/` completo. Rótulos «No es un modelo más listo.» y final «Es un sistema.»
