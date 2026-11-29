"""Sonido de a01. PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a01_agente/partitura.py [--tiempos]"""
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from sonido_serie import capitulo  # noqa: E402

PAUSAS = {"para entenderlo mira": .45, "ahora le doy": .5, "y aquí está": .4, "tu programa la": .3, "el modelo lo lee": .3,
          "así se ve": .55, "regresa al código": .55, "eso es un agente": .55, "anthropic lo dice": .4,
          "no es una inteligencia": .45, "en este curso": .5, "y todo empieza": .4}
capitulo(AQUI, "a01_agente", PAUSAS, musica_desde=4.0)
