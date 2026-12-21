"""Sonido de a19. PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a19_rag/partitura.py [--tiempos]"""
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from sonido_serie import capitulo  # noqa: E402

# Pausas donde la imagen cambia de sitio: el dibujo (contesta sin buscar) → la corrida y el código (los tres pasos) → el
# dibujo (el archivero: una palabra, luego la pregunta completa) → la corrida (las búsquedas de verdad) → el teléfono.
PAUSAS = {"la salida se": .5, "uno partir el": .2, "dos guardar cada": .2, "tres con la": .2, "primera prueba la": .5,
          "segunda prueba la": .4, "así pasó en": .6, "con la pregunta completa": .2, "el modelo le cree": .5}
capitulo(AQUI, "a19_rag", PAUSAS, musica_desde=7.54)  # elegido con elige_musica.py (castigo 13.8 → 3.8)
