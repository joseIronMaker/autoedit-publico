# Biblia de «La fábrica por dentro»

Serie de 7 capítulos sobre cómo funciona y de qué está hecha una fábrica de software real: la de José
(`/home/josec/factory`). Pedido del 28-nov-2026: "una serie de videos de una fábrica con todo real, diagramas,
estructura… usando temas de Claude reales, y al final un mini proyecto que use la factory". Cuando vio que iba a
usar el mundo de Blender de «La fábrica sin luz», corrigió: **"no uses blender, usa cosas reales, capturas reales"**.

Sigue a «La fábrica sin luz» (f01–f06), que contó las fábricas de otros con metáforas de cine. Aquí no hay metáfora:
**todo lo que se ve es una captura**. Guiones en `guiones.py`; de dónde sale cada dato, en `fuentes.md`.

## El arco
| Id | Tema real de Claude Code | Idea (se discute en una frase) | Captura central | Frase que se queda |
|---|---|---|---|---|
| p01 petición | `claude -p`: Claude Code sin pantalla | Una fábrica de software no es una IA más lista: es una fila de pasos | El tablero real con la tarjeta bajando de estación en estación | No es una inteligencia más grande. Es un proceso |
| p02 jueces | Subagentes, cada uno en su contexto | El código estaba bien y aun así lo regresaron | Las tres revisiones reales de la ronda 1 | Quien construye nunca tiene la última palabra |
| p03 ganchos | Hooks | Lo que pides en el prompt es una sugerencia; lo que va en código se cumple | El script negando `git push`, borrar y leer el `.env` | Lo que escribes en código, se cumple |
| p04 cuarto | Worktrees y `--resume` | Cada cambio tiene su copia del proyecto y su propia sesión | `git worktree list` con la corrida viva | No inventó una forma nueva de programar. Copió una que ya funcionaba |
| p05 olvido | Compactación, skills y memoria | Claude olvida, y la fábrica está armada alrededor de eso | Una sesión real de Claude Code haciendo `/compact` | Confía en lo que quedó escrito |
| p06 modelo | `--model`, `--effort`, `model:` | El modelo más caro no fue el mejor | El `git log` con la regla reescrita 6 veces en 5 días | Eso lo decide una persona |
| p07 reta | Todo junto | 15 renglones, 27 minutos, y revisar costó más que construir | La corrida completa del mini producto | Una carpeta, y un proceso que nadie se salta |

El 1 y el 7 se cierran entre sí: el tablero que aparece en p01 es el de la corrida que p07 cuenta minuto a minuto.

## El mini producto: `reta`
`/home/josec/tiktok/reta`. Un programa de terminal que arma los equipos de la cascarita. Lo sembré con 12 líneas y
3 pruebas («pasa lista»), instalé la fábrica (`factory/bin/install`, 107 archivos), escribí sus checks y dejé UNA
petición de 15 renglones en la cola. La fábrica la llevó sola hasta `main`: 27 minutos, vía 2, riesgo medio, 2 rondas
(el revisor de código encontró que ninguna prueba cuidaba los bordes de `--equipos`), de 3 a 20 pruebas, $11.66 al
precio de la API según `job summary` (sin la sesión que coordina, que reportó $11.99 con sus subagentes dentro).
La corrida se grabó en vivo: la terminal, el tablero cada 8 s y una copia de `factory/jobs` cada 20 s.

## Lo que une a la serie
- **Solo capturas reales.** Tres clases, y ninguna se dibuja a mano:
  - *Terminal*: un bash de verdad en un pty (`kit/graba_pty.py`); lo grabado son los bytes que escribió cada programa,
    con su tiempo, y se reproducen en xterm.js, el emulador de terminal de VS Code (`kit/web/cast_cuadros.mjs`).
  - *Páginas*: el tablero de la fábrica, el juego Cascarita, la documentación oficial de Claude Code y los diagramas de
    los documentos de José, fotografiados con Chrome sin ventana (`kit/web/captura_web.mjs`, `captura_frase.mjs`,
    `graba_pagina.mjs`, `mermaid_md.mjs`).
  - *La interfaz de Claude Code*: una sesión real (`claude --model haiku`) en ese mismo pty.
- **Lo único añadido encima**: el marco de la ventana, un rótulo que dice de dónde sale lo que se ve
  («terminal · ~/reta · …»), el resalte naranja y UNA frase abajo. Nada de código inventado ni de pantallas simuladas.
- **La cámara explica**: se acerca a lo que la voz nombra en ese momento. Las cajas de resalte salen del texto real de
  la pantalla (`cap.busca("texto")`), no de medir a ojo.
- **Formato**: 1080×1920, ventana en la zona segura de TikTok (arriba 318 px, abajo 474 px libres, derecha 104 px).
- **Sonido**: cada tecla suena en el instante en que su letra aparece (el tiempo sale de la grabación de la sesión);
  golpe bajo antes de cada corte; la cama es la de «La fábrica sin luz» (`estudio/serie/musica/fabrica.mp3`).

## Reglas de rigor de esta serie
- **Cada cifra se ve en pantalla en la misma captura que la dice.** Si la voz dice 16, hay un `wc -l` que imprime 16.
- **El costo es «al precio de la API» y es el del trabajo**: `job summary` dice `(API-equivalent, factory agents only)`.
  La sesión que coordina no entra ahí; el guion de p07 lo dice.
- **Cascarita**: 14 trabajos, 13 de 14 en la primera ronda, $240.58. Salen de `factory/bin/job summary` en `~/cascarita`.
  No se dice que «ninguna persona escribió código»: no se puede comprobar con el repositorio.
- **Hooks**: `PostToolUse` no puede impedir una edición (la herramienta ya corrió): el guion dice «revisa el archivo».
  El propio `guard` dice que es «a seat belt, not a wall» y el capítulo lo cita.
- **5,000 tokens**: es la frase de la documentación oficial (`code.claude.com/docs/en/skills`), fotografiada el 28-nov-2026.
  El tope de 16,000 bytes y el peso de 15,995 son del día de la captura: si `SKILL.md` cambia, el número del video ya no.
- **Modelos**: «seis veces en cinco días» son los seis commits `feat`/`fix` del 24 al 28 de noviembre que cambian la
  regla. «56 minutos y $36» es la frase del documento de la fábrica, no una medición mía.
- **No se enseña** nada de UO Business School (el otro producto donde corrió la fábrica), ni llaves, ni correos. En la
  sesión de Claude Code de p05 se cubrió un aviso de la cuenta (cuándo vence el inicio de sesión) con el fondo de la terminal.
- El copy de cada capítulo trae una línea en la voz de José: es propuesta, él la confirma o la cambia antes de publicar.

## Trampas medidas (28-nov-2026)
- **La narradora dice bien «Claude Code» y «hooks» tal cual.** Escritos como suenan («Clod Cóud», «juks») dijo
  «Claude Cloud» y «jux». La tabla `SUENA` de `guiones.py` ya no los toca.
- **Una pausa de `PAUSAS` busca la PRIMERA vez que aparece la frase** y el punto más callado alrededor: con una frase
  repetida («confía en lo») o pegada a una oclusiva («proyec|to», «cons|truyó») parte una palabra. `kit_escucha` lo oye;
  se arregla alargando la clave o quitando la pausa.
- **Un acento tonal encima de una palabra se oye como si la voz se rompiera** (el «ok» de p06 caía sobre «Fable»):
  `sonido_serie.fuera_de_palabra` lo corre al hueco más cercano. Y la tecla ya no lleva cuerpo grave.
- **El crítico de audio cambia de opinión de una escucha a otra.** Se actuó solo con lo repetido: «en momentos fijos» (p03,
  en dos tomas distintas) y «solo construye» (p06) se reescribieron y se regrabaron; lo demás salió una sola vez.
- **La pista de música mide 120 s**: `musica_desde + duración` no puede pasarse o la cama se corta antes del final
  (`sonido_serie.py` ya se niega).
- **La cámara necesita aire a los lados** (`margen=.055`) o su vaivén corta la primera y la última letra de un renglón.
- **El arranque**: una terminal quieta en el segundo 0 no pasa la puerta. El cuadro 0 ya trae la imagen fuerte y la cámara
  viene moviéndose (`estudio/capturas/arranque.sh <id>` lo mide en segundos, sin render completo).
- **Un render de Remotion a la vez.** Dos a la vez dejaron uno sin terminar («FALLÓ EL RENDER» en p06).
- **En `reta`, Claude Code interactivo pide confianza** (la carpeta declara ganchos). Aceptarla es del dueño: la sesión de
  p05 se grabó desde `~/tiktok`, que ya es de confianza. En modo `-p` los ganchos de `--settings` sí corren ahí.
- **Los símbolos de la interfaz de Claude Code** (⎿ ⏵ ✻) no están en ninguna fuente de WSL: `term.html` toma
  Segoe UI Symbol de Windows como respaldo.

## La crítica de Argon (28-nov-2026) y qué se hizo con ella
`kit_critica.py` sobre p07, con f01 de «La fábrica sin luz» como listón: **3 de 10**. Su primer cambio era quitar las capturas
reales y rehacer todo como gráficos en movimiento. Eso NO se hizo: es justo lo contrario de lo que pidió José para esta serie.
Lo que sí tenía razón, dentro del formato, se aplicó a los siete capítulos:
- *El arranque no detiene el pulgar* (p07 abría con un `grep`): ahora abre con la corrida entera en el tablero, 27 minutos en
  5 segundos, con la tarjeta bajando de estación en estación.
- *Letra ilegible en el tablero a todo lo ancho*: la cámara mira la tarjeta más de cerca (`mira` en p01, p02 y p07).
- *Un muro de texto con el aviso de carpetas de confianza* en «Corre el comando»: el plano se queda en la orden; el aviso ya no sale.
- *El tecleo suena a ametralladora*: como mucho una tecla cada 75 ms y más bajas (`sonido_serie.py`).
- *El rechazo y la aprobación no suenan*: `P.acento(t, "rechazo" | "ok" | "fusion" | "dato")` en cada capítulo.
- *El `git log` parte palabras*: en p07 va recortado a un renglón por commit (`cut -c1-52`).
- *Se teclea otra orden encima de la frase de cierre*: quitada. *El final sobre la misma pantalla*: ahora pasa por `ls -A`
  («es una carpeta») antes de volver al tablero.
- *Jerga*: el rótulo «vía 2» pasó a «No queda ninguna decisión abierta».
Lo que queda dicho y no se cambió: la pieza sigue siendo una ventana con capturas (el crítico la ve «claustrofóbica» frente a
un corto de Blender), la franja de abajo va vacía porque ahí cae la interfaz de TikTok, y 27 minutos y $11.66 por un programa
de juguete se cuentan tal cual: el capítulo dice que lo caro es comprobar, no escribir.

## Prueba mixta: `p01m_peticion` (28-nov-2026, pendiente de que José elija)
José, con los siete capítulos ya entregados: "¿y una combinación de motion graphics y lo que tenemos ayuda, o lo dejamos así y en
una siguiente versión lo agregamos?". Se hizo UNA prueba, solo del capítulo 1, con la misma voz y las mismas capturas
(`Pieza(..., publico="p01")` reúsa los cuadros). La de solo capturas no se tocó. **Criterio: la captura es la prueba; el dibujo
entra solo donde no hay nada que capturar.** Tres sitios, y cada uno es una clase distinta de dibujo (`Graficos.tsx`, `P.grafico`):
- *Titular* (segundo 0 a 3.4): la frase del arranque entra palabra por palabra con la voz, encima del juego, que ahora empieza ya
  en la jugada (segundo 3.3 de la grabación) y mete el gol en el segundo 2 del video.
- *Riel* (el recorrido): en lugar del rótulo fijo «recepción → … → fusión», una hoja avanza de parada en parada cuando la voz la
  nombra. La ventana baja 152 px (`vp=VPR`) para hacerle sitio.
- *Lo que no hay*: «un prompt gigante» (una hoja que se acuesta y se va al horizonte) y «un agente genial que lo hace todo»
  (`genio.md` con los cinco trabajos encima), los dos tachados. No existen, así que no hay captura posible, y el rótulo de
  procedencia cambia a «○ dibujo, no captura». Al llegar a «hay una fila de pasos», las cinco etiquetas vuelan y caen encima de
  las cajas 2, 4, 5, 6 y 8 del diagrama real (`enPantalla` usa la misma cuenta de cámara que la ventana), que entra por debajo.
Trampas de esta prueba: si la hoja crece mientras aún está de frente, la punta se sale por arriba y tapa la cabecera (primero se
acuesta, luego crece); un dibujo que cae sobre una captura tiene que llevar el mismo vaivén de cámara o se despega; con un solo
movimiento de cámara en el arranque el final de los 3 s medía quieto (17% parado): van dos encadenados (0%).
