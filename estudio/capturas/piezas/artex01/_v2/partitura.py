"""Sonido de artex01. PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/artex01/partitura.py [--tiempos]"""
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from sonido_serie import capitulo  # noqa: E402

PAUSAS = {"Esto es Angel": .5, "Lee el objetivo": .45, "Le di una": .55, "Solo encontró y": .45,
          "No las adivinó": .45, "Pero darle una": .6, "Antes de cada": .45, "Y más candados": .5,
          "No lo hicimos": .6}
capitulo(AQUI, "artex01", PAUSAS, musica_desde=0.0)
