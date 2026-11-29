"""Sonido de a09. PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a09_recuerdos/partitura.py [--tiempos]"""
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from sonido_serie import capitulo  # noqa: E402

PAUSAS = {"el jueves en otra": .4, "la clase pasada vimos": .5, "esta es otra memoria": .4, "uno escribir capi tiene": .5,
          "aquí está el renglón": .4, "dos leer antes de": .5, "así que el jueves": .5, "en langgraph esa libreta": .5,
          "la parte difícil no": .5, "esa decisión la toma": .35, "el hilo es lo": .5, "la libreta es lo": .35}
capitulo(AQUI, "a09_recuerdos", PAUSAS, musica_desde=7.0)
