# aura: cine corto con imágenes + código

Ocho historias verticales de unos 75 s sobre agentes de IA (dic-2026). Cada una es una película de otro género y se entiende sola.
La lista, las reglas de historia, las fuentes y la opción de clips con Omni están en `SERIE.md`; el orden de publicación, en `ENTREGA.md`.

Costo medido: ~0.80 USD por video (imágenes 0.05 cada una, voz ~0.02 por toma, una pista de música). Nada de clips de video.

## Cómo está hecho
| Paso | Archivo | Qué hace |
|---|---|---|
| Guion | `v_*/guion.txt` | Una sola voz. Dato real comprobado en la fuente |
| Voz | `serie_voz.py`, `oido3.py`, `alinea.py` | Varias tomas, escucha a ciegas con IA, tiempo de cada palabra (faster-whisper) |
| Arte | `serie_arte.py`, `arte_*.py` | Imágenes clave; la primera fija al personaje y las demás la usan de referencia |
| Profundidad | `hondo.py` | En local y gratis: mapa de profundidad + recorte. Con eso una imagen fija se vuelve 2.5D |
| Animación | `motor/src/eco.js`, `motor/src/v_*/pieza.js` | three.js: cámara, paralaje, viento, humo, partículas, textos. Función pura del tiempo |
| Sonido | `sonido.py`, `v_*/sonido.py` | Golpes sintetizados y música, con los mismos tiempos que el dibujo |
| Render | `cola.sh`, `rinde.sh`, `motor/motor.mjs` | Chrome de Windows desde WSL, con la GPU. ~3 min por video |
| Revisión | `revisa_final.sh`, `critico.py`, `cortes_voz.py` | Integridad, reglas del estudio, crítico externo, pausas que no parten palabras |

## Rehacer un video
```bash
cd estudio/aura && (cd motor && npm ci) && source ../../.venv/bin/activate
python v_paz/sonido.py                                   # mezcla y tiempos
cd motor && node motor.mjs tira v_paz salida/x.jpg 0 10 30 60; cd ..   # hoja de cuadros
./cola.sh v_paz                                          # finales/v_paz.mp4
./revisa_final.sh v_paz && python critico.py v_paz
```

## Qué NO está en el repo
- Los MP4 y WAV (se regeneran). De la voz va solo la toma elegida, en m4a.
- Los PNG originales de 2K: van los JPG de `motor/cuadros`, que son los que usa el render. Los scripts `arte_*.py` piden los PNG para volver a editarlos.
- Las clases y videos ajenos que sirvieron de estudio.
- La muestra `p01` lleva código y música, sin sus imágenes ni sus clips.
- `modelos/depth.onnx`, solo para calcular profundidad de imágenes nuevas (junto con `pip install rembg`):
  `curl -L --create-dirs -o modelos/depth.onnx https://huggingface.co/onnx-community/depth-anything-v2-small/resolve/main/onnx/model.onnx`

## Trampas medidas
- **Pausas a media palabra:** `kit_sonido._silencio_cercano` puede elegir el cierre de una t o una p («cuaren…ta»). Aquí `sonido.py` lo reemplaza por el silencio más largo cercano. El kit compartido sigue igual.
- **Frases repetidas:** el ancla toma la PRIMERA aparición («todos los…»). Usar una frase más larga.
- **El giro no se adelanta:** si el personaje resulta ser una IA, antes del giro se dibuja humano, con el mismo encuadre (`arte_giro.py`), y el corte cae en la palabra. La fuente en pantalla tampoco sale antes.
- **Memoria:** 7.9 GB en WSL. Dos tramos en paralelo, no cuatro, y Whisper nunca junto con un render.
- **Primer cuadro = portada:** sin destello blanco y sin texto a medio entrar.
- **TikTok tapa** lo que quede debajo de y≈1590 y 104 px a la derecha.
