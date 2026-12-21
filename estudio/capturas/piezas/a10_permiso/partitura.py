"""Sonido de a10. PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a10_permiso/partitura.py [--tiempos]"""
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from sonido_serie import capitulo  # noqa: E402

PAUSAS = {"quien contesta es": .35, "pero devolver dinero": .35, "el modelo lee el": .4, "pero adentro de": .3,
          "ahí el agente se": .3, "y el programa termina": .35, "cuando lucía contesta": .5, "así se ve": 1.5,
          "otro programa trae": .5, "en el código el": 1.0, "no es una frase": .4, "dónde va un": .8, "y sofía recibe": .5}
capitulo(AQUI, "a10_permiso", PAUSAS, musica_desde=10.0)
