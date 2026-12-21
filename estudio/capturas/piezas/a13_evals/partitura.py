"""Sonido de a13. PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a13_evals/partitura.py [--tiempos]"""
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from sonido_serie import capitulo  # noqa: E402

# Una pausa donde la imagen cambia de sitio: dibujo → terminal (las dos corridas) → Langfuse → código → dibujo; y antes de
# cada corrida dibujada, para que el juez alcance a pasar por los doce.
PAUSAS = {"quien contesta es": .35, "entonces a sus": .4, "se arregló sin": .4, "los casos doce": 1.8, "la tarea correr": .4,
          "y el juez código": .4, "sin la regla once": .6, "con la regla otra": .7, "doce de doce": .4, "así se ve": 2.0,
          "langfuse un programa": .5, "en el código el": .9, "ojo doce casos": .9, "y luis recibe": .5}
capitulo(AQUI, "a13_evals", PAUSAS, musica_desde=1.70)  # elegido con scratchpad/elige_musica.py (castigo 20.4 → 11.2); pista útil hasta 115.9 s
