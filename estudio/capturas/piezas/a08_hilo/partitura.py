"""Sonido de a08. PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a08_hilo/partitura.py [--tiempos]"""
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from sonido_serie import capitulo  # noqa: E402

PAUSAS = {"quien contesta es": .35, "pero el modelo no": .35, "cómo sigue la": .3, "primer mensaje hilo": .45,
          "contesta sí hay": .25, "el hilo se guarda": .3, "llega la segunda": 1.2, "ahora sí sabe": 1.4, "así se ve de": .6,
          "el hilo es solo": .7, "doscientos un tokens": .3, "en el código la": 1.8, "el modelo no recuerda antes": .8,
          "y ana recibe": .5}
capitulo(AQUI, "a08_hilo", PAUSAS, musica_desde=4.0)
