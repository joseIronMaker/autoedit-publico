---
name: animar-con-blender
description: Produce una pieza del motor `estudio/` en Blender (EEVEE) con acabado de cine y todo modelado por código - decorados de superficie dura, materiales de foto CC0, niebla, foco corto. Úsala cuando la idea pida objetos 3D con luz y reflejos de verdad. El criterio narrativo sigue en `estudio-pieza`; la voz en `voz-narradora`.
---

# Animar con Blender

Referencia aprobada por José: `estudio/blender/piezas/r03_riemann` ("así está chingón", 21-nov-2026). Antes rechazó dos
cosas, y las dos importan más que cualquier técnica:

- **La gráfica minimalista** (primitivas que emiten luz sobre negro): "lo tuyo está horrible".
- **Un personaje bonito sin papel en la explicación**: "se ve hermoso, pero ¿qué tiene que ver el robot con Riemann?…
  que se entienda bien el tema, no amarrado a los modelos".

De ahí la regla: **cada decorado explica una sola cosa del tema, y nada entra al plano sin un papel en la explicación.**
En r03: monolito = 17 millones de líneas; nave de pilares = los primos; escalera = contar primos, armada con ondas;
valle = ln|zeta| real con los ceros como pozos en línea; el robot = las computadoras revisando cero por cero.

## Cómo es una pieza

`estudio/blender/piezas/<id>/` con `guion.txt`, `guion_voz.txt` (nombres escritos como suenan), `copy.txt`, `fuentes.md`,
`datos.py` → `datos.npz` (lo científico se CALCULA, no se dibuja a ojo), `escena.py`, `partitura.py`, `musica.py`.

`escena.py` define `monta(K)` (construye el mundo una vez) y `cuadro(K, t)` (deja el mundo como va en el segundo t).
Sin keyframes: función pura de t, igual que `dibuja(ctx, t)` en Remotion. Los momentos salen de la voz:
`c["pozo"] = T("como un pozo").s`. Imagen y sonido leen el mismo `tiempos.json`.

## Orden que funcionó

1. Guion verificado contra fuentes (`fuentes.md`), como pide `estudio-pieza`.
2. Voz: `estudio/voces/narra.py guion_voz.txt voz.wav "<estilo>"` → `atempo=1.08` → `kit_alinea.py`. La narradora da ~143 ppm
   con "ritmo ágil"; 240 palabras son ~97 s ya acelerada. Pásale la toma a Argon antes de animar.
3. `partitura.py` con solo `Mezcla(..., ruta=AQUI).exporta_blender()` para tener `tiempos.json` real. (Si aún no hay voz:
   `provisional.py`, que marca `"provisional": true`.)
4. Decorados y planos, mirando hojas: `bl.py <id> tira 1 8.5 21 44` (10-40 s). Tres o cuatro pasadas por decorado.
5. Sonido completo en `partitura.py` y `kit_escucha.py` sobre la mezcla.
6. Borrador: `bl.py <id> render --escala 50 --fps 24 --muestras 32` (~25 min) + mux, para verlo CON AUDIO.
7. Final: `estudio/blender/termina.sh <id>` (1080×1920, 30 fps, 64 muestras; horas). Verifica y deja el mp4 en Descargas.

## Lo que hace que se vea caro (todo está en `kit_bl.py`)

- **Superficie dura, no orgánica.** Máquinas, naves, piedra, rótulos. Una cara humana no sale por código; un robot de
  piezas rígidas sí, y se anima por jerarquía de vacíos (`vacio`, `cuelga`, `posa`) sin pesar mallas.
- **Bisel real en todo** (`bloque`, `cilindro` con `bisel=`): es lo que atrapa la luz. Sin bisel se ve a maqueta.
- **Materiales de foto**: `polyhaven.py <id>` baja PBR CC0 y `mat_ph` los proyecta en caja, sin UV. `charcos=1` moja el suelo.
  `pintura()` da pintura industrial gastada procedural.
- **Niebla** (`niebla`, densidad 0.004-0.009; a 0.016 se ve lechoso) + focos colgantes: los conos de luz dan la escala.
- **Contraluz** al personaje con `volume_factor` bajo (si no, enciende la niebla de ese lado) y relleno mínimo.
- **Foco corto** (`foco_camara`, f/1.8-2.8) y `brillo` (bloom en el compositor). Motas de polvo DIMINUTAS (r 2-4 mm).
- **AgX blanquea lo que emite fuerte**: emisiones de 1.5-5 para superficies, 10-16 para tubos de luz finos.
- **Luces en vatios reales**: un área de 150,000 W deja el plano en blanco. Llave 6-14 mil a 30 m; focos 3-5 mil a 15 m.
- **Un haz de luz falso** = cono translúcido con emisión ~1 y alfa ~0.16 que se deshace en el borde (`mat_haz` en r03).
  A emisión 5 parece un sólido naranja.
- **Encender por frontera**: un material que emite donde Y < valor (`mat_frontera`) enciende filas enteras en orden con
  un solo número por cuadro; sirve para "se van encendiendo" y para "todo de golpe".
- **Rótulos** colgados de la cámara A LA DISTANCIA DE FOCO (`_rotulo`), o el foco corto los desenfoca.
- **Decorados separados**: `K.decorado("x")` y `K.ve_decorado(col, False)`; el apagado no cuesta.

## Trampas medidas

- El render va por el **Blender de Windows** llamado desde WSL (EEVEE 0.74 s/cuadro contra 26 s del de WSL). Ver `bl.py`.
- La vista previa de un PNG grande llega **posterizada**: las bandas en la niebla no están en el archivo. Mira un recorte JPG.
- Blender vuelca avisos después de nuestro "BL fin"; `bl.py` ya no da el render por fallido por eso.
- "Shadow buffer full": demasiadas luces con sombra. `cine()` sube el pozo; aun así, sombra solo en las luces cercanas.
- Los números se leen en rótulos **en bandera** hacia la cámara; pintados en una cara lateral se ven de canto.
- Un personaje sobre terreno con relieve debe seguir la altura (`alt_v` en r03) o se hunde.
- Mezcla: los golpes de corte van EN la pausa (0.3 s antes de la frase) y a ganancia ≤ 0.5, o tapan la voz.
- Nunca entregar una muestra muda sin decirlo: José juzga con voz y sonido.

## Lo que NO da este camino

Personajes orgánicos con actuación (personas, animales). Para eso hacen falta modelos de artista o generados (Tripo y
similares son de pago; imagen→3D local no cabe en 8 GB de VRAM con texturas) o tomas de video por IA. Dilo de entrada.
