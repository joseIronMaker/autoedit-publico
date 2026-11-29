"""Sonido de a13. PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a13_evals/partitura.py [--tiempos]"""
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from sonido_serie import capitulo  # noqa: E402

PAUSAS = {"y el agente lo anotó": .4, "eso no se descubrió": .4, "una eval son tres": .5, "una tarea correr": .35, "y un juez aquí": .35,
          "primera corrida once de": .5, "así que se cambia": .5, "y aquí está el": .45, "no se corren los": .4,
          "segunda corrida doce de": .45, "las dos corridas quedan": .5, "un detalle honesto": .5, "sin evals no sabes": .5}
capitulo(AQUI, "a13_evals", PAUSAS, musica_desde=19.0)
