"""Sonido de m01. PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/m01_apex/partitura.py [--tiempos]"""
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from sonido_serie import capitulo  # noqa: E402

PAUSAS = {"y no fue en": .35, "es apex el robot": .5, "hoy ve el carril": .3, "en simulación con el": .45, "para cambiar eso": .55,
          "y luego tres redes": .5, "la que ve recibe": .45, "en promedio se": .35, "la que imagina aprendió": .55,
          "con ella simular": .3, "y ahí dentro": .4, "después la soltamos": .6, "dio la vuelta completa": .35,
          "la fórmula de siempre": .25, "todavía es simulación": .65, "lo que sigue es": .3,
          "ciento ochenta y dos horas de práctica": .7}
capitulo(AQUI, "m01_apex", PAUSAS, musica_desde=8.0)
