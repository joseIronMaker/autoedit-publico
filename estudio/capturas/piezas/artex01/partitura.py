"""Sonido de artex01 (tercera versión, acabado de luz).
PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/artex01/partitura.py [--tiempos]"""
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from sonido_serie import capitulo  # noqa: E402

# El aire va donde cambia la idea: antes de cada candado hay tiempo para que el dibujo anterior termine.
PAUSAS = {"Si dudaste haces": .3, "Mira cómo se": .5, "Esto es Angel": .3, "No repite una": .5, "Le di una": .6,
          "Solo encontró y": .4, "No las adivinó": .4, "Ahora los candados": .7, "Uno Antes de": .5, "Dos Salirse del": .9,
          "Tres Cada prueba": .9, "Y uno más": .9, "No hizo falta": 1.0, "Antes de soltar": .6}
capitulo(AQUI, "artex01", PAUSAS, musica_desde=0.0)
