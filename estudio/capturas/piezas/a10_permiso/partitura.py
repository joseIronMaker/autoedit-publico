"""Sonido de a10. PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a10_permiso/partitura.py [--tiempos]"""
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from sonido_serie import capitulo  # noqa: E402

PAUSAS = {"mira el archivo de": .45, "y esto no fue": .4, "es una línea de": .5, "cuando el grafo llega": .45,
          "y el programa termina": .4, "cuando la persona contesta": .5, "contesto que sí": .4, "y ahora sí": .35,
          "y el archivo ya": .4, "dónde van estas pausas": .55, "consultar el clima": .3, "y fíjate que esto": .45,
          "un agente útil no": .55}
capitulo(AQUI, "a10_permiso", PAUSAS, musica_desde=10.0)
