# Encargo: animar UN capítulo de «La fábrica sin luz» (rama Blender)

Eres el animador y director de UN capítulo. El capítulo 1 (`estudio/blender/piezas/f01_linea`) ya está hecho y es tu
referencia de nivel y de forma. José aprobó este look ("así está chingón") y rechazó dos cosas: la gráfica minimalista
y los objetos bonitos que no explican nada. **Cada plano tiene que explicar lo que la voz dice en ese momento.**

## Lee antes de empezar (en este orden)
1. `.claude/skills/animar-con-blender/SKILL.md` — el método, la receta de cine y las trampas medidas.
2. `estudio/blender/series/fabrica/biblia.md` — el mundo de la serie, la imagen central de tu capítulo y las reglas de rigor.
3. `estudio/blender/series/fabrica/mundo.py` — el mundo compartido. **Léelo entero**: es tu caja de herramientas.
4. `estudio/blender/piezas/f01_linea/escena.py` y `partitura.py` — cómo se escribe un capítulo sobre ese mundo.
5. Tu guion: `estudio/blender/piezas/<id>/guion.txt` (ya tiene `voz_108.wav` y `palabras.json`; NO regrabes la voz).
6. `estudio/blender/kit_bl.py` (herramientas de modelado: `bloque`, `cilindro`, `toro`, `cable`, `texto`, `luz`, `foco`, `material`,
   `pintura`, `mat_ph`, `vacio`, `cuelga`, `ve`, curvas de animación) y `estudio/kit_sonido.py` (sonidos sintetizados).

## Cómo se trabaja (todo desde `/home/josec/tiktok/autoedit-publico`, con `export PATH=$PWD/.venv/bin:$PATH`)
1. `partitura.py`: copia la cabecera de f01. Decide las `PAUSAS` (0.3-0.55 s, siempre ENTRE frases) y corre
   `.venv/bin/python estudio/blender/piezas/<id>/partitura.py --tiempos`: deja `tiempos.json` e imprime cuándo empieza cada renglón.
2. `escena.py` con `monta(K)` y `cuadro(K, t)`. `monta` llama a `W.monta_base(K, AQUI)` y luego construye lo propio del capítulo
   (pon `K.COL = W.C["est"]` o un `K.decorado("x")` antes de crear objetos). `cuadro` es función pura de t: en cada cuadro
   deja TODO en su estado (qué se ve, dónde, de qué color), porque los cuadros se renderizan sueltos y en cualquier orden.
   Los momentos salen de la voz: `c["x"] = T("tres palabras del guion").s`.
3. Mira cuadros: `.venv/bin/python estudio/blender/bl.py <id> tira 2 8 13 ... --columnas 4` y abre `piezas/<id>/out/tira.jpg` con Read.
   **La tarjeta gráfica se comparte con otros renders: máximo 12 cuadros por tira, una tira a la vez, y espera a que termine**
   (10-15 s por cuadro). Haz al menos tres pasadas cubriendo todo el video; la primera siempre tiene fallos.
4. Sonido completo en `partitura.py` (cada acción visible suena, amarrada al mismo tiempo que la imagen; música:
   `m.musica([("fabrica", <inicio en la pista>, 0, m.dur, .05, 3.2)], nivel=-25.0)`; la pista dura 120 s, elige un inicio
   distinto de 0 para que tu capítulo no arranque igual que el 1) y `m.cierra()`.
   Luego `.venv/bin/python estudio/kit_escucha.py estudio/blender/piezas/<id>/mezcla.wav estudio/blender/piezas/<id>/guion.txt`
   hasta que diga `"limpio":true`. Si reporta un corte, quita o mueve la pausa cercana; si un efecto tapa la voz, bájalo o adelántalo.
5. **No lances `render` ni `termina.sh`**: los renders largos los encola quien te encargó el capítulo.

## Lo que no se negocia
- **El primer cuadro ya engancha y ya se mueve**: la voz arranca en 0.0 y la imagen del segundo 0 es la tesis del capítulo.
- **Nunca quieto**: cámara siempre con deriva (mira `r1` en f01), banda corriendo, brazos trabajando. Ningún plano dura más de ~7 s
  sin que cambie algo importante.
- **Se tiene que VER**: la nave es oscura a propósito, pero el sujeto del plano va iluminado (focos de la nave con `W.luces_nave`,
  `o["relleno"]`, luces propias). Si en la tira un plano sale negro o no se entiende qué es, corrígelo.
- **Rótulos** (`W.rotulo_nuevo` en `monta`, `W.rotulo` en `cuadro`, después de `W.camara`): pocos, grandes, en mayúsculas, solo
  nombres propios, cifras y la palabra clave. Zona segura: x entre -0.38 y 0.3, y entre -0.28 y 0.4. Que no los tape el decorado
  (usa `dist=` y cierra el diafragma, como en el plano de Fanuc de f01) ni se encimen entre sí.
- **Cifras y nombres exactos**: solo los del guion y de `fuentes.md`. Nada de datos decorativos inventados que parezcan reales.
  No uses logotipos; los nombres de empresas van como texto.
- **Sin personas**: el humano es un banco con lámpara y silla vacía (`W.banco`). Una lámpara prendida = alguien mirando ahí.
- **Final cerrado**: la última frase coincide con un gesto visual que remata, y `W.fundido` apaga la imagen (ya deja cola).
- Mezcla: golpes de corte EN la pausa (0.3 s antes de la frase) y a ganancia ≤ 0.5.

## Lo que no debes tocar
- El guion, la voz, `mundo.py`, `kit_bl.py`, `kit_sonido.py`, `bl.py` ni las carpetas de otros capítulos. Si necesitas una
  herramienta nueva, escríbela dentro de tu `escena.py`. (Si `mundo.py` tiene un fallo real, repórtalo; no lo edites.)
- Nada de TikTok, nada de publicar, nada de git. No toques `.env` ni imprimas claves.
- Temporales y logs: dentro de `piezas/<id>/out/`.

## Tu reporte final (máximo 10 líneas)
La idea visual plano por plano en una línea cada grupo, qué dijo `kit_escucha`, la duración, y qué quedó débil con
honestidad. No digas que está bien si no abriste las tiras.
