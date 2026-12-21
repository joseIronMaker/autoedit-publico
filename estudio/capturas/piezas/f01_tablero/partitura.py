"""Sonido de f01. PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/f01_tablero/partitura.py [--tiempos]"""
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from sonido_serie import capitulo  # noqa: E402

PAUSAS = {"es el tablero": .4, "adentro agentes de": .3, "pero pasar la": .4, "en la ronda dos": .35, "son noventa metas": .3,
          "diez rondas después": .45, "las pruebas en verde": .45, "por eso aquí": .5}
capitulo(AQUI, "f01_tablero", PAUSAS, musica_desde=6.5)
