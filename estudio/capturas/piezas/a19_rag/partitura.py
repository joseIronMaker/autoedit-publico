"""Sonido de a19. PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a19_rag/partitura.py [--tiempos]"""
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from sonido_serie import capitulo  # noqa: E402

# Una pausa donde la imagen cambia de sitio (de la corrida al reglamento, a la respuesta inventada, al código, a cada prueba…).
PAUSAS = {"el reglamento dice": .35, "un modelo no sabe": .45, "la salida se llama": .5, "uno partir el": .3, "dos convertir cada": .4,
          "tres cuando llega": .4, "primera prueba capi": .5, "qué pasó buscó": .3, "ese es el punto": .3, "segunda prueba con": .5,
          "ahora sí llega": .45, "rag no es darle": .5}
capitulo(AQUI, "a19_rag", PAUSAS, musica_desde=17.0)
