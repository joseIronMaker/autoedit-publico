"""Sonido de a05. PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a05_grafo/partitura.py [--tiempos]"""
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from sonido_serie import capitulo  # noqa: E402

# Pausas donde el vagón necesita tiempo (corre de un andén a otro, la máquina teclea) y donde la imagen cambia de sitio.
PAUSAS = {"quien contesta es": .3, "por dentro miga": .3, "el estado una": .3, "los nodos funciones": .3, "lee anota el": .2,
          "y las flechas": .3, "checa anota el": .2, "calcula el anticipo": .4, "y redacta la": .3, "este grafo va": .5,
          "ahora un agente": .5, "aquí la hoja": .2, "primera vuelta el": .4, "al salir hay": .5, "sí va a": .2, "y una flecha": .7,
          "segunda vuelta pide": .6, "herramientas y de": .8, "tercera ya no": .6, "y sale al": .8, "así se ve": 1.0,
          "en el código el": .4, "langgraph dibuja el": .3, "el agente corriendo": .4, "en su código": .4, "y esta es": .2,
          "en el dibujo": .3, "un workflow es": .4, "un agente es": .2, "y sofía recibe": .6}
capitulo(AQUI, "a05_grafo", PAUSAS, musica_desde=4.0)
