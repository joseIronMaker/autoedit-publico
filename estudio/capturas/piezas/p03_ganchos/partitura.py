"""Sonido de p03. PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/p03_ganchos/partitura.py [--tiempos]"""
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from sonido_serie import capitulo  # noqa: E402

PAUSAS = {"ni borrar el": .35, "ni leer tu": .35, "y no es porque": .55, "lo que escribes en un": .55, "por eso aquí": .5,
          "un gancho es": .5, "esta fábrica usa": .5, "antes de cada comando": .45, "después de cada edición": .45,
          "cuando el agente quiere": .45, "y uno para ti": .45, "hay un detalle": .6, "lo que de verdad": .4, "pero la idea": .5,
          "lo que le pides": .5, "lo que escribes en código": .45}
capitulo(AQUI, "p03_ganchos", PAUSAS, musica_desde=38.0)
