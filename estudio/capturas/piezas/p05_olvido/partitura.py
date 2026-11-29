"""Sonido de p05. PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/p05_olvido/partitura.py [--tiempos]"""
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from sonido_serie import capitulo  # noqa: E402

PAUSAS = {"el problema es": .5, "después de compactar": .45, "esta fábrica está": .55, "uno hay un": .55, "le dice al": .35,
          "dos el orquestador": .6, "y tras compactar": .35, "así que ese": .45, "y hay una prueba": .35, "tres lo que": .6,
          "al fusionar": .35, "el siguiente trabajo": .35, "esa página no": .5, "la fábrica no confía": .6, "confía en lo que quedó": .4}
capitulo(AQUI, "p05_olvido", PAUSAS, musica_desde=14.0)
