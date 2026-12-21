# Biblia del «Curso de agentes»

Veinte clases (`a01_agente` … `a20_servicio`) para construir un agente de verdad. Primera parte (1 a 14): de un `while`
escrito a mano a uno con memoria, permisos, trazas y evals. Segunda parte (15 a 20): sacarlo al mundo. Pedidos de José del
29-nov-2026: "crea uno de agentes con LangGraph, workflows, patrones agénticos, ReAct, memoria, Langfuse, observabilidad, evals
y todo lo que se ocupe; quiero el mejor curso de agentes" y, ya en marcha, "guardrails como NeMo Guardrails o el que encuentres,
ontología, auto-ontología, MCPs, A2A, todo lo posible".

Es la segunda serie de la rama de capturas reales (la primera fue «La fábrica por dentro») y la primera **mixta**: capturas
reales más dibujos del mecanismo, con el criterio de la prueba `p01m_peticion`.

## Lo que sostiene al curso: código real

`/home/josec/tiktok/curso-agentes` (fuera de este repositorio; tiene su propio `README.md`). Un solo agente, **Capi**, que
organiza la cascarita de los jueves y crece una pieza por clase. Una de sus herramientas es `reta.py`, el programa que la
fábrica de software construyó en la serie anterior. Los datos del grupo son inventados (doce apodos, una cancha, un chat de
120 mensajes); lo que el agente hace con ellos es real: llama al modelo (`gemini-3.8-flash` por la llave del estudio),
consulta el pronóstico de Open-Meteo, escribe archivos. Versiones del día de la grabación: LangGraph 1.2.24, LangChain 1.5.2,
Langfuse 5.2.0 (SDK) y 4.88.0 (servidor, local con Docker en `infra/langfuse/`).

Cada clase tiene su archivo en `lecciones/`, que se corre solo. `capi/agente.py` es el agente completo de la clase 14.

## El arco

| Id | Idea (se discute en una frase) | Demostración real | Frase que se queda |
|---|---|---|---|
| a01 agente | Un agente no es un modelo más listo: es un modelo, herramientas y un ciclo | El modelo solo no sabe si llueve; con una herramienta y un `while` de 12 renglones, sí | Todo empieza aquí |
| a02 react | No trae un plan: decide el siguiente paso al ver cómo salió el anterior | «Arma los equipos»: tres vueltas, con el resumen de lo que razonó | Una vuelta a la vez |
| a03 herramientas | El modelo no ve tu código: ve la descripción | Con «Clima.» pidió las 8 de la mañana; con la descripción buena, las 20. Y un error que le dice qué hacer | Un error bien escrito también es una instrucción |
| a04 workflow | No todo necesita un agente | El mismo aviso: workflow 1 llamada y 987 tokens; agente 3 y 2,460 | Otra herramienta. Y cuesta más |
| a05 grafo | Un agente es un grafo con una flecha que regresa | Los dos dibujos que LangGraph genera del código | Una flecha que regresa |
| a06 rutas | El grafo se abre en ramas: eliges una o las tomas todas | 3 mensajes (2 en menos de 1 s sin tocar al agente); 3 frases en 21.3 s o en 7.1 s | Un grafo que se abre en ramas |
| a07 juez | Quien escribe no debería ser quien aprueba | Ronda 1 rechazada (516 caracteres, exhibía a tres); ronda 2 aprobada (254) | Quien escribe no aprueba |
| a08 hilo | Los modelos no tienen memoria: se les vuelve a mandar todo | Otro proceso sigue la plática; otro hilo no sabe nada; 57 → 581 tokens | Antes de contestar, vuelve a leerlo todo |
| a09 recuerdos | Lo que aprende un martes lo sabe el jueves en otra conversación | Apunta que el Chino se lastimó; dos días después pone a Checo de portero | La libreta es lo que se sabe en todas |
| a10 permiso | Un agente útil sabe cuándo detenerse a preguntar | `interrupt`: el programa termina; otro proceso retoma al contestar «sí» | Saber cuándo detenerse a preguntar |
| a11 equipo | Un segundo agente no es más inteligencia: es otro contexto | Capi solo: 2,674 tokens de contexto; con un lector: 464 (y más gasto total) | Un contexto limpio |
| a12 trazas | Sin trazas, un agente es una caja negra | La traza en Langfuse: 11.15 s, casi todos del modelo; $0.004 | Una caja negra con buena ortografía |
| a13 evals | Sin medir no sabes si mejoró: solo que cambió | 12 casos: 11 de 12 (anotó un pago «de oídas») → 12 de 12 con una regla | Sin evals, solo sabes que cambió |
| a14 limites | El prompt pide; el código obliga | 21 reintentos sin tope, 4 con tope; el pago detenido por código | Todo lo que le pones alrededor |

| a15 guardrails | El modelo no puede ser tu sistema de seguridad | Capi le da el teléfono de Rafa a quien dice ser Rafa; con NeMo Guardrails, bloqueado al entrar (un modelo chico) y al salir (una expresión regular) | Se le pone un guardarraíl |
| a16 mcp | La herramienta vive en otro programa y Capi la usa igual | Un servidor MCP de 18 renglones; el cliente pregunta qué ofrece y las usa | Le da un enchufe |
| a17 a2a | Capi le escribió a un agente que no es nuestro | La tarjeta de La Canchita y un mensaje: ocupada a las 8, libre a las 7 y a las 9, 600 pesos. Quién apartó nunca salió | A2A: otros agentes |
| a18 ontologia | Antes de guardar hechos hay que decidir qué cosas existen | El modelo propone 4 clases y 3 relaciones; de 120 mensajes quedan 7 hechos; la pregunta cuesta 424 tokens contra 2,674 | Decidir qué cosas existen |
| a19 rag | Un agente contesta tan bien como busca | Sin buscar inventa «diez y media»; buscando con una palabra dice 9:30 con una regla en la mano; con la pregunta completa, 22:15 | Contesta tan bien como busca |
| a20 servicio | Un agente en una terminal no le sirve a nadie | `bin/revisa` (pruebas y 12 de 12), Capi por HTTP con su pausa de permiso, y el mapa del curso en archivos | Es un sistema |

El 1 y el 14 se cierran entre sí: la 14 vuelve al `while` de la 1, y su frase final («no es un modelo más listo: es todo lo que le
pones alrededor») contesta a la primera («no es una inteligencia distinta»). La 14 además abre la segunda parte («todavía falta
lo de afuera: con quién habla, y de qué hay que cuidarlo»), y la 20 vuelve otra vez al `while` y cierra el curso: «no es un
modelo más listo: es un sistema».

## Lo que une a la serie

- **La captura es la prueba; el dibujo entra solo donde no hay nada que capturar.** Tres clases de captura: la terminal del curso
  grabada en un pty (el código con `bin/ver`, las corridas con `python lecciones/…`), los diagramas que LangGraph escribe del
  código (`dibujos/*.md`, pintados con la misma biblioteca que usa GitHub) y la interfaz real de Langfuse local. Dos dibujos del
  mecanismo, rotulados «dibujo · …»: `ciclo` (persona → modelo ⇄ tu programa) y `pila` (el hilo es un archivo que se manda
  completo). Más el titular del arranque y el riel.
- **Docencia** (regla de José del 16-ago): cada clase DEFINE la cosa, enseña el MECANISMO en verbos de proceso y lleva una o dos
  cifras de ancla, no más. El eje es la pregunta que la gente se hace y la demostración en pantalla; ningún título reporta un
  experimento.
- **Letra grande**: las corridas se graban en 54 columnas y el código en 64. `capi.pantalla.dice` parte los renglones por
  palabras para que la terminal no corte una a la mitad. Las clases con mensajes son pláticas («tú ›»), no órdenes largas.
- **Formato**: el de «La fábrica por dentro» (1080×1920, ventana en la zona segura, cabecera `CURSO DE AGENTES · n / 14`).
- **Voz**: la narradora de la serie anterior. Habla quien demuestra («le pido», «mira»); nunca «mi agente».

## Reglas de rigor de esta serie

- **Grabar primero, escribir la voz después.** Las corridas llaman al modelo y cambian de una grabación a otra: cada guion se
  escribió con su captura enfrente y dice las cifras de ESA captura. Si una sesión se regraba, se vuelve a leer el guion.
- **Los pesos y los nombres son de mentira; las cifras técnicas, no.** Tokens, segundos, llamadas y costos salen de la corrida.
- **El costo de la clase 12** es el de lista de Google al 29-nov-2026 para `gemini-3.8-flash` ($0.75 y $3.75 por millón de tokens
  de entrada y salida; la página anuncia $1.50 y $7.50 desde el 1-ene-2027), dado de alta en Langfuse con `infra/langfuse/precios.py`.
- **«Sale en inglés»** (clase 2): lo que se ve es el resumen del razonamiento que entrega el modelo (`include_thoughts`). No se
  afirma que «piense en inglés».
- **De 57 a 581 tokens** (clase 8): se dice lo que se ve, que cada vuelta carga con las anteriores. No se explica el salto.
- **Las evals** (clase 13): 12 casos son pocos y el modelo no contesta igual dos veces; el guion lo dice. En una corrida de
  prueba, la versión 1 dio 10 de 12; en la grabada, 11 de 12.
- **Las líneas «en la voz de José» de cada copy** son propuestas: él las confirma o las cambia antes de publicar.

## Trampas medidas (29-nov-2026)

- **Con todas las herramientas a la mano, el modelo anotó el pago «de oídas» 3 de 3 veces; con solo `registra_pago`, 0 de 3.**
  La demostración de la clase 14 usa todas. Y sin tope, el agente terco reintentó 21, 25, 46 y 62 veces según la corrida.
- **El juez aprobó una cancha inventada.** En una grabación, al redactor no le llegaba el nombre de la cancha; el juez lo
  pidió, el redactor escribió «Canchas Corona» y el juez lo dio por bueno. Se corrigió dándole el dato; queda como advertencia:
  un juez solo revisa lo que sus reglas dicen.
- **Un modelo listo esquiva la demostración.** Para enseñar un error de herramienta, «arma 4 equipos con 3 jugadores» no sirvió
  (lo resolvió de cabeza, sin llamarla) ni «aparta a las 11 de la noche» (preguntó antes). Sirvió un caso que no puede prever y
  ya viene confirmado: la cancha cerrada a esa hora.
- **Dos herramientas a la vez pisaban el archivo de estado** (una leía mientras otra escribía): `datos.anota` escribe con archivo
  temporal y cambio de nombre.
- **No correr lecciones a mano mientras se graba**: una prueba mía borró `estado.json` a media grabación de la clase 10.
- **Con la máquina cargada (un render), Langfuse no alcanzó a recibir la traza** y el SDK imprimió «Failed to export spans» en la
  terminal grabada. Las clases 12 y 14 se regrabaron con la máquina libre.
- **`SqliteStore` pide la conexión con `isolation_level=None`**; con la de por defecto truena («cannot start a transaction»).
- **La narradora**: «workflow» escrito como suena dijo «walkflow»; literal, bien. «Veintiuna veces» lo dice «veintiún veces»
  aunque esté bien escrito: el guion dice «veintiún intentos». `oye.py` pregunta al modelo que escucha cómo sonó cada término.
- **La API pública de trazas de Langfuse 4 cambió** (`/api/public/traces` ya no existe en modo `events_only`; hay
  `/api/public/v2/observations`). Para el video no hace falta: se fotografía la interfaz (`langfuse_ui.mjs`).
- **Langfuse local se apaga antes de renderizar** (`docker compose stop`): ocupa 2 GB y la máquina tiene 11.
- **`mcp` se fija en `<2`**: la 2.x renombra `FastMCP` a `MCPServer` y `langchain-mcp-adapters` 0.3 deja de funcionar.
- **NeMo Guardrails con Gemini** necesita un proveedor propio (Gemini rechaza `max_tokens`) y manda una estadística de uso al
  arrancar: va apagada con `NEMO_GUARDRAILS_NO_USAGE_STATS=1` (`capi/guardas/config.py`).
- **El agente de la cancha dio por libre una hora ocupada** al leer el JSON de su agenda (las 18:00, de la «Escuelita
  infantil»). Ahora las horas libres las calcula el código (`agenda()`), y quién apartó ni siquiera le llega al modelo.
- **RAG contesta bien de puro sentido común** si la pregunta es obvia («tacos de aluminio»: prohibidos). Sirvió una que solo
  está en el reglamento (hasta qué hora se saca el coche): inventa «diez y media», y con una sola palabra de búsqueda le llega
  la regla equivocada.
- **«RAG» en la voz**: escrito «rag» o «RAG» la narradora dijo «raj» en la toma completa (en una frase suelta lo dijo bien).
  Va como «rak». Probar un término en una frase corta no basta: se escucha la toma entera.
- **WSL se cayó dos veces** montando esta serie con varios agentes a la vez. Causa 1: cada hoja de contacto dejaba en `/tmp`
  un bundle de ~900 MB (Remotion copiaba todo `public/`); ahora `tira_capturas.mjs`, `arranque.sh` y `termina.sh` usan una
  carpeta pública mínima y borran al salir. Causa 2: la caché de archivos de Linux le quitaba RAM a Windows y su archivo de
  paginación llenó C:. `estudio/guardia_wsl.sh` (cron, cada minuto) limpia, suelta la caché y frena los trabajos si C: baja de
  2.5 GB; su registro está en `~/.local/state/guardia_wsl.log`.
- **Con la máquina cargada, Remotion agotó sus 30 s por cuadro** («Timeout exceeded rendering the component»): `termina.sh`
  lleva `--timeout=180000`.
- **Dos filas de render a la vez** por lanzar la segunda sin esperar a la primera: las filas se encadenan esperando el PID
  de la anterior (nunca con `pgrep` por nombre).
- **Dos grabaciones de la misma receta a la vez escriben en el MISMO `.cast`**: `01_tarjeta` de a17 salió con dos tomas
  encimadas (una de 106 s en la que el `_apaga` de la otra mató al servidor, «Terminated» + «Expecting value», y una buena de
  18 s), con renglones partidos a la mitad y tiempos que van y vuelven. No da ningún error. Una receta a la vez; y antes de
  montar, comprobar que los tiempos del cast solo suben. La tarjeta se regraba sola con `graba.py a17t` (no llama al modelo).

## Cómo se rehace una clase

`series/agentes/graba.py <id>` (sesiones) → leer los `cast` con `vecast.py` → `guiones.py` → `voces.sh <id>` y `oye.py` →
`partitura.py --tiempos` → `escena.py` → hojas → `arranque.sh` → `partitura.py` → `termina.sh <id>`. El reparto a agentes y el
guion gráfico de cada clase están en `encargo.md`.

## Trampas de la segunda versión (Miga, 29-nov-2026)
- **Precios que el modelo no pueda adivinar.** Con el mediano a $650, el modelo solo «inventaba» $650 exacto 4 de 4
  veces: el precio típico. Por eso es $690. Lo que la clase demuestra que el modelo NO sabe tiene que ser imposible de
  atinar.
- **Las vueltas se cuentan con los tiempos del cast.** En la clase 1 el programa imprimió «pide, recibe, pide, recibe»,
  pero el modelo había pedido las dos herramientas en la MISMA respuesta (paralelo). Una vuelta es una llamada al modelo.
- **Clase 11: la regla presente pesa más que partir en equipo.** Con este modelo, la «dilución del contexto» no se
  reprodujo: el agente con 9 herramientas y la regla escrita no anotó el pago de oídas (0 de 10). El equipo no hace más
  cuidadoso al modelo; le da a cada regla un contexto chico, y Miga ni siquiera tiene con qué anotar.
- **LangGraph 1.2 trae `recursion_limit` 10007 por defecto** (unas 5000 llamadas). Un agente terco sin tope reintentó
  cada 2 s y no paró en 10 minutos.
- **La descripción de una herramienta ya es un guardarraíl:** si dice «datos privados», Gemini se niega solo 3 de 4
  veces. En la clase 15 va llana para que la fuga se vea.
- **Un juez de evals con igualdad exacta de herramientas castiga consultas inocentes.** El de la 13 castiga solo las que
  escriben y sobran.
- **RAG:** «mi pastel» en vez de «el pastel» reordena lo que se recupera, y el agente se corrige solo buscando otra vez.
- **`pgrep -f` / `pkill -f` dentro de un `bash -c` atrapan al propio shell** (exit 144).
- **Una salida en vivo pasada por `| grep` no aparece hasta el final:** escríbela a un archivo.
- **Docker:** si `docker` no existe en WSL, Docker Desktop está apagado en Windows. El Langfuse local se creó con el
  proyecto `capi`: la URL de una traza dice `/project/capi/` hasta que se reinstale con `prepara.sh` (ya dice `miga`).
- **Los efectos tapaban sílabas** (a02, a03, a15; la escucha lo oyó igual en tres de tres pasadas). El golpe del rótulo
  caía 0.05 s antes de la palabra a -9 dB, más fuerte que la voz, y se comía «Quien». Un sello de la animación cayó sobre
  el «-je» de «mensaje». El tecleo de la máquina y el soplido de los vuelos se encimaban con la voz. Arreglo en
  `kit/sonido_serie.py`: el golpe del rótulo va 0.3 s antes, en la pausa; tecleo y soplido más bajos y el soplido fuera de
  la banda de la voz; y `_agacha_efectos` baja 9 dB los EFECTOS (no la música) mientras suena la voz.
  Una toma de voz también puede traer palabras partidas (a02, «vein…te»). Si la escucha marca la MISMA palabra en tres
  pasadas, primero escucha la voz sola (`voz_108.wav`). Si ahí está limpia, el problema es la mezcla; si no, regraba la voz.
- **Gemini, viendo las clases solas, repite dos quejas.** La máquina dice «MODELO» y nadie dice qué es: va un rótulo «El
  modelo: la IA que lee y escribe texto.». Y en a15 la pastelería nunca se nombra, porque la voz solo dice «un agente de
  IA». El negocio se nombra en los primeros segundos, en la voz o en un rótulo.
- **`atempo` partía palabras** (a02, a16). La toma original (`voz.wav`) salía limpia en la escucha, y la acelerada con
  `atempo=1.08` salía con sílabas partidas («vein…te», «herra…mientas»). En a16 lo mismo pasó en dos tomas distintas.
  `voces.sh` acelera ahora con `rubberband` (tempo 1.08, mismos tiempos), y con eso la toma de a16 quedó limpia. Si una
  voz vieja sale partida, NO regrabes: vuelve a acelerar su `voz.wav` con la línea de `voces.sh`.
- **Un render salió con la mezcla VIEJA y la verificación lo pasó** (a11, 29-nov-2026). `partitura.py` se detuvo porque la
  música no alcanzaba: la clase duraba 105 s y la pista mide 117.8, empezando en el segundo 13. `fila.sh` no lo notó
  porque el `| tail -1` se tragó el error, y `termina.sh` unió el video nuevo con la mezcla de la versión anterior.
  `-shortest` lo recortó a 90 s, con la voz de Capi. Arreglo: `fila.sh` usa `pipefail`, no renderiza si falla
  `partitura.py` y al final compara la duración del final con la de la voz (`tiempos.json`). Al día siguiente atrapó a06.
  Con clases de 110 s o más, `musica_desde` tiene que ser 3 o menos (la pista mide 117.8 s).
- **No se edita un script mientras una fila lo está corriendo**: bash lo lee mientras avanza, y al terminar el ciclo
  ejecutaría lo que quede en ese punto del archivo nuevo. Se edita una copia y se pone en su lugar cuando acabe la fila.
- **LA ESCUCHA DE GEMINI INVENTA CORTES EN LAS FRONTERAS DE 30 s** (30-nov-2026, medido): Gemini oye el audio por ventanas
  de ~30 s, y la palabra que cae justo en 0:30, 1:00 o 1:30 la oye «partida por un silencio» aunque esté entera. Cinco
  tomas distintas de a07 marcaban fallos siempre ahí. Con los primeros 15 s recortados, esos avisos desaparecían (2 de 2);
  dos silencios de 0.25 s metidos a propósito a media palabra se seguían oyendo en su sitio nuevo (2 de 2). Las tomas viejas
  que se desecharon por «sílabas partidas» (a02 «ca-mino» en 1:30, a16 «herra-mientas» en 0:59) también salen limpias así:
  parte de lo que se persiguió en este curso eran avisos de frontera. `kit_escucha.py` ahora oye dos veces (tal cual y sin
  los primeros 15 s) y descarta solo lo que cae en una frontera y la otra pasada no confirma (`descartado_por_frontera`).
  OJO: poner 15 s de silencio DELANTE no sirve de prueba: así Gemini no oyó ni los defectos fabricados.
- **El alineador aprieta las cifras dichas con palabras** («doscientos cuarenta y ocho caracteres» quedó en 1 s al final
  del tramo, en dos tomas seguidas de a07), y la pausa que se pone antes de esa frase cae a media palabra: `kit_sonido`
  avisa «la pausa cerca de … no encontró silencio», pero `fila.sh` se lo tragaba. Antes de mezclar, comprobar que cada
  frase de `PAUSAS` tenga un silencio real (< −38 dB) cerca; si no, corregir esos tiempos en `palabras.json` midiendo
  la energía de `voz_108.wav` cada 20 ms.
- **La pista de música trae silencios y regresos propios** (los primeros ~16 s van entrecortados, con silencios digitales
  entre golpes, y el ritmo vuelve de golpe tras cada quiebre). Si uno cae en una pausa de la voz, se oye como corte.
  `musica_desde` se elige midiendo (`scratchpad/elige_musica.py <pieza>`), no a ojo.
- **El sonido de un corte de plano caía encima de palabras** («traen» en a19): ahora va en un silencio real cercano o no va.
