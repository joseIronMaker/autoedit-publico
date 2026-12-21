"""Sonido de a03. PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a03_herramientas/partitura.py [--tiempos]"""
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from sonido_serie import capitulo  # noqa: E402

PAUSAS = {"quien contesta es": .3, "una herramienta es": .3, "el modelo no ve": .3, "primero una ficha": .35, "adivinó nadie le": .3,
          "ahora la ficha": .45, "misma petición ahora": .3, "tu programa ejecuta": .35, "así se ve": 1.6, "la misma petición con": .3,
          "la ficha sale": .35, "con la ficha clara": .35, "un error bien": .4, "el modelo lo lee": .45, "y paty recibe": .6}
capitulo(AQUI, "a03_herramientas", PAUSAS, musica_desde=4.0)
