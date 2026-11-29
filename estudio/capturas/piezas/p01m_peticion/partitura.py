"""Sonido de p01m (la versión mixta de p01: misma voz). PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/p01m_peticion/partitura.py [--tiempos]"""
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from sonido_serie import capitulo  # noqa: E402

PAUSAS = {"y la fábrica": .45, "adentro no hay": .35, "se usa así": .5, "corres un comando": .45, "ese comando abre": .4,
          "tu petición llega": .5, "después se construye": .3, "un script corre": .3, "otros agentes que": .3,
          "y solo entonces": .3, "con este juego hizo": .55, "ahora fíjate": .6, "hay una fila": .4, "una fábrica de software no": .55,
          "es un proceso": .35}
capitulo(AQUI, "p01m_peticion", PAUSAS, musica_desde=6.0)
