"""Sonido de a14. PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a14_limites/partitura.py [--tiempos]"""
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from sonido_serie import capitulo  # noqa: E402

# Pausas donde la imagen cambia de sitio: la larga antes de la corrida real deja que la pluma del tope termine su gesto.
PAUSAS = {"primer límite": .35, "así se ve": 2.0, "segundo cuando de": .5, "el código revisa": .4, "tercero el dinero": .3,
          "un agente no es": .5}
capitulo(AQUI, "a14_limites", PAUSAS, musica_desde=4.0)
