"""Sonido de a05. PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a05_grafo/partitura.py [--tiempos]"""
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from sonido_serie import capitulo  # noqa: E402

PAUSAS = {"la diferencia entre": .3, "los dos están hechos": .5, "un grafo tiene tres": .4, "estado una hoja": .35, "nodos funciones cada": .45,
          "y flechas quién": .4, "el aviso del jueves": .55, "el estado pasa": .45, "ahora el agente": .55, "del modelo sale": .5,
          "y de las herramientas": .45, "esa flecha es": .5, "y para qué dibujarlo": .55, "con eso se construyen": .35,
          "un workflow es un grafo": .55, "un agente es un grafo": .45}
capitulo(AQUI, "a05_grafo", PAUSAS, musica_desde=15.0)
