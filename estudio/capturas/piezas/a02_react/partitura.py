"""Sonido de a02. PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a02_react/partitura.py [--tiempos]"""
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from sonido_serie import capitulo  # noqa: E402

PAUSAS = {"y para hacerlo el": .3, "primera vuelta razona": .55, "observa el resultado": .3, "segunda vuelta con": .3,
          "tercera vuelta ya": .3, "lo que ves ahí": .45, "razonar actuar observar": .55, "a esto se le": .45,
          "fíjate en lo que": .55, "por eso puede con": .5, "y por eso cada": .3, "un agente no adivina": .55}
capitulo(AQUI, "a02_react", PAUSAS, musica_desde=6.0)
