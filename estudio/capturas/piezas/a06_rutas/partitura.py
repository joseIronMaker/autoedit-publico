"""Sonido de a06. PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a06_rutas/partitura.py [--tiempos]"""
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from sonido_serie import capitulo  # noqa: E402

# Pausas donde la comanda necesita tiempo (el portero sella y la canaleta la deja en su charola) y antes de cada captura.
PAUSAS = {"quien contesta es": .3, "miga es un": .3, "los cuatro tienen": .4, "primero los lee": .3, "y el grafo lo": .2,
          "don ramiro quiere": .5, "el betún llegó": .7, "qué pasteles tienen": .7, "un iphone gratis": .7,
          "el agente despertó": 1.0, "así se ve": 1.2, "en el código la": .4, "y en el dibujo": .3, "ahora otro grafo": .6,
          "son tres consultas": .4, "una tras otra": .4, "este grafo las": .9, "cada rama escribe": .6, "en el código las": .6,
          "enrutar ahorra dinero": .4, "lanzar a la": .2, "y en el teléfono": .7, "la queja recibe": .2, "el spam nada": .2,
          "y quien preguntó": .3}
capitulo(AQUI, "a06_rutas", PAUSAS, musica_desde=3.0)  # 4 no alcanzaba: 114 s de capítulo y 117.8 de pista
