---
name: capturas-reales
description: Produce una pieza del motor `estudio/` hecha solo con capturas reales (sesiones de terminal, páginas, la interfaz de Claude Code), con cámara y resaltes por código. Úsala cuando el video explique una herramienta, un proyecto o un sistema que existe y José pida "cosas reales". El criterio narrativo sigue en `estudio-pieza`; la voz en `voz-narradora`.
---

# Capturas reales

Referencia: la serie «La fábrica por dentro» (`estudio/capturas/series/pordentro/`, 28-nov-2026). José pidió explicar su
fábrica de software "con todo real" y, al ver que iba hacia Blender, corrigió: **"no uses blender, usa cosas reales,
capturas reales"**. Es la regla de realidad del canal llevada a toda la pieza: lo que existe se enseña con material real.

**Nada de lo que se ve se dibuja a mano.** Lo único añadido es el marco, un rótulo que dice de dónde sale la captura,
el resalte y una frase abajo.

## Cómo es una pieza
`estudio/capturas/piezas/<id>/` con `guion.txt`, `guion_voz.txt`, `copy.txt`, `cNN_*.py` (los scripts que GRABAN las
capturas: son la receta para repetirlas), `cast/` (sesiones de terminal), `web/` (páginas), `partitura.py` y `escena.py`.

- `escena.py` escribe la lista de planos (`planos.json`) con `kit/edl.py`: qué captura se ve, qué parte y cuándo.
  Los momentos salen de la voz (`T("tres palabras").s`) y las cajas, del texto real de la pantalla (`cap.busca("texto")`).
- El reproductor es uno para todas: `estudio/remotion/src/pordentro/Jugador.tsx`.
- `partitura.py` son tres renglones sobre `kit/sonido_serie.py`: las teclas suenan donde aparece cada letra.

## Las tres clases de captura (`estudio/capturas/kit/`)
- **Terminal** — `graba_pty.py`: un bash real en un pty; `s.teclea("orden")` teclea, da Enter y espera el indicador.
  Deja un asciicast (bytes + tiempos) que `web/cast_cuadros.mjs` reproduce en xterm.js. 54 columnas para vertical;
  `P.term(..., filas=66)` reproduce la misma sesión en una ventana más alta si la salida no cabe.
- **Páginas** — `web/captura_web.mjs` (`foto`, y `serie` para un tablero vivo, con la hora de cada foto),
  `captura_frase.mjs` (una página de internet centrada en una frase, con su caja), `graba_pagina.mjs` (video con teclas
  y clics de verdad), `mermaid_md.mjs` (el diagrama Mermaid de un documento, tal como está escrito).
- **Claude Code** — la interfaz real en el mismo pty (`piezas/p05_olvido/c01_compacta.py`). Con el plugin de Telegram
  apagado y en una carpeta que ya sea de confianza.

## Orden que funcionó
1. Guion contra fuentes (`fuentes.md`: cada dato con su archivo o su comando). **Grabar primero, escribir la voz después.**
2. Lo que no se puede repetir se graba EN VIVO (una corrida, un estado intermedio): pty + `captura_web.mjs serie` + copias.
3. Voz (`series/<serie>/voces.sh`) y **dos escuchas de `kit_escucha.py` sobre la toma cruda** antes de montar.
4. `partitura.py --tiempos` → `escena.py` → `tira_capturas.mjs` (hojas) → `arranque.sh <id>` → `partitura.py` → `kit_escucha`.
5. `estudio/capturas/termina.sh <id>`: render, mezcla, puerta de entrega y copia a Descargas. **Un render a la vez.**

## Lo que no se negocia
- **Cada cifra se ve en pantalla en la captura que la dice.** Si la voz dice 16, hay un `wc -l` que imprime 16.
- **El cuadro 0 ya es la imagen fuerte y la cámara viene moviéndose** (los primeros 3 s se miden: `arranque.sh`).
- **Texto legible**: terminales angostas, y la cámara cerca de lo que la voz nombra. Aire a los lados (`margen=.055`).
- **Nada ajeno ni privado**: la terminal del pty solo ve su sesión; rutas, correos y avisos de cuenta se dejan fuera del
  encuadre o se cubren con el fondo (`tapas=`), y se dice en la biblia.
- **Lo que una captura no puede mostrar no se inventa**: se enseña la línea del código o del documento que lo dice.

## Versión mixta: captura + dibujo del mecanismo (29-nov-2026)
José, con «La fábrica por dentro» entregada: "¿y una combinación de motion graphics y lo que tenemos ayuda?". Sí, en dosis
chica y con un criterio: **la captura es la prueba; el dibujo entra solo donde no hay nada que capturar** (lo que no existe,
una estructura, cómo se hablan dos piezas) y se rotula «○ dibujo · …». Referencia: el «Curso de agentes»
(`series/agentes/`): cada clase define, dibuja el mecanismo y enseguida lo prueba con la corrida real.
- `P.grafico(t0, t1, tipo, etiqueta=…)`: `titular` (la frase del arranque, palabra por palabra con la voz), `riel`, `nohay`
  (`Graficos.tsx`), `ciclo` y `pila` (`Curso.tsx`). Estética de papel y tinta, no primitivas que brillan (eso lo rechazó).
- Lo que un dibujo dice (un pedido, una cifra) coincide con la corrida real: la escena lo comprueba con `cap.busca(...)`.
- Para una serie que enseña CÓDIGO: `kit/clase.py` (`Clase`, `aparece`), el código con `bin/ver` (colores y número de renglón)
  en 64 columnas, las corridas en 54, y programas que preguntan «tú ›» en vez de órdenes largas con comillas.
- Una serie de muchas piezas se reparte: primero una propia, luego `encargo.md` con el guion gráfico de cada una y agentes en
  paralelo que escriben `escena.py` y revisan sus hojas; los renders los encola uno solo (`fila.sh`).

Trampas medidas y umbrales de la puerta: `estudio/capturas/series/pordentro/biblia.md`, `series/agentes/biblia.md` y
`estudio/capturas/termina.sh`.
