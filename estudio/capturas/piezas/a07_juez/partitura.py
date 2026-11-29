"""Sonido de a07. PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a07_juez/partitura.py [--tiempos]"""
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from sonido_serie import capitulo  # noqa: E402

# Una pausa donde la imagen cambia de sitio: corrida → dibujo → reglas → corrida → código → corrida → reglas → dibujo.
PAUSAS = {"no salió porque": .35, "el patrón se llama": .5, "aquí las reglas son": .5, "ronda uno rechazado": .5,
          "el largo lo contó": .4, "ronda dos el que": .5, "dos cosas hacen": .5, "quien escribe no debería": .5}
capitulo(AQUI, "a07_juez", PAUSAS, musica_desde=1.0)
