"""Sonido de a09. PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a09_recuerdos/partitura.py [--tiempos]"""
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from sonido_serie import capitulo  # noqa: E402

PAUSAS = {"quien contesta es": .35, "días después ana": .35, "cada plática se": .3, "con una libreta": .3, "el lunes el": .4,
          "pero no escribe": .2, "contesta ya lo": .25, "el jueves otra": .6, "pero antes de llamar": .25, "el jueves en": .35,
          "así se ve": 1.5, "en el código son": .7, "el hilo es una": .7, "y ana recibe": .4}
capitulo(AQUI, "a09_recuerdos", PAUSAS, musica_desde=7.0)
