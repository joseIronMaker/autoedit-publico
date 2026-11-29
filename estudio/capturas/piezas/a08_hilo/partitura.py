"""Sonido de a08. PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a08_hilo/partitura.py [--tiempos]"""
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from sonido_serie import capitulo  # noqa: E402

PAUSAS = {"lo abro otra vez": .4, "pero el modelo no": .5, "lo que pasó fue": .35, "esa es la memoria": .35,
          "en langgraph son dos": .55, "mira la misma pregunta": .5, "y esto tiene un": .45, "por eso las conversaciones": .45,
          "la memoria corta de un agente es": .5}
capitulo(AQUI, "a08_hilo", PAUSAS, musica_desde=4.0)
