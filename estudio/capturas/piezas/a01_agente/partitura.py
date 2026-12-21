"""Sonido de a01. PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a01_agente/partitura.py [--tiempos]"""
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from sonido_serie import capitulo  # noqa: E402

PAUSAS = {"primero mira qué": .35, "ahora le doy": .45, "y aquí está": .3, "así se ve": 2.0, "este es el": .4, "otra vuelta el": .35,
          "eso es un agente": .4, "no es una inteligencia": .35, "y el cliente se": .4}
capitulo(AQUI, "a01_agente", PAUSAS, musica_desde=4.0)
