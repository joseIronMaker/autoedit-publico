"""Sonido de a02. PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a02_react/partitura.py [--tiempos]"""
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from sonido_serie import capitulo  # noqa: E402

PAUSAS = {"miga no trae": .25, "primera vuelta razona": .3, "segunda vuelta razona": .4, "así que actúa": .3,
          "tercera vuelta razona": .4, "así se ve": 3.0, "este es el": .4, "a esto se le": .4, "cada vuelta cuesta": .35,
          "miga no adivinó": .45, "y el cliente de": .4}
capitulo(AQUI, "a02_react", PAUSAS, musica_desde=4.0)
