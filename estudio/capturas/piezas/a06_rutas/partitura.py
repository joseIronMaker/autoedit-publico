"""Sonido de a06. PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a06_rutas/partitura.py [--tiempos]"""
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from sonido_serie import capitulo  # noqa: E402

PAUSAS = {"dos se resolvieron en": .3, "porque solo uno": .35, "esto se llama enrutar": .55, "yo sí le caigo": .5, "ya te deposité": .45,
          "quiénes faltan de pagar": .45, "en el grafo es": .5, "el segundo patrón": .55, "para el aviso de": .5, "una tras otra tardan": .45,
          "es el mismo trabajo": .45, "enrutar ahorra dinero": .55, "paralelizar ahorra tiempo": .4, "y los dos son": .5,
          "en uno eliges": .4, "en el otro las": .4}
capitulo(AQUI, "a06_rutas", PAUSAS, musica_desde=18.0)
