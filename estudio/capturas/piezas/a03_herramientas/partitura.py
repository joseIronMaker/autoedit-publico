"""Sonido de a03. PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a03_herramientas/partitura.py [--tiempos]"""
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from sonido_serie import capitulo  # noqa: E402

PAUSAS = {"y el error no": .5, "lo único que recibe": .45, "ahora mira la otra": .5, "misma pregunta mismo modelo": .5,
          "la descripción de una": .35, "y hay una segunda": .5, "le pido apartar la": .35, "pero la herramienta no": .3,
          "el modelo lo lee": .4, "un error bien escrito": .5, "así que si tu": .5, "escríbela como se la": .5,
          "porque eso es exactamente": .3}
capitulo(AQUI, "a03_herramientas", PAUSAS, musica_desde=9.0)
