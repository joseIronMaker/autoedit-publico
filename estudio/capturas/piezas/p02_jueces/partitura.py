"""Sonido de p02. PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/p02_jueces/partitura.py [--tiempos]"""
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from sonido_serie import capitulo  # noqa: E402

PAUSAS = {"pasó en esta": .5, "el agente que lo": .35, "pero aquí hay": .55, "lo revisan otros": .4, "un subagente es": .4,
          "y lo que importa": .4, "aquí fueron tres": .5, "uno corrió": .3, "otro tiene este": .4, "y el tercero": .45,
          "las dieciséis pruebas siguieron": .5, "o sea": .45, "antes de regresarlo": .45, "lo era": .45, "si el que construye": .6,
          "por eso aquí": .4}
capitulo(AQUI, "p02_jueces", PAUSAS, musica_desde=24.0)
