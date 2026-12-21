"""Sonido de a04. PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a04_workflow/partitura.py [--tiempos]"""
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from sonido_serie import capitulo  # noqa: E402

# Pausas donde la animación necesita tiempo (la máquina teclea, la banda corre) y donde la imagen cambia de sitio.
PAUSAS = {"quien contesta es": .3, "se resuelve de": .3, "dos el código": .45, "tres el código": .3, "cuatro el modelo": .3,
          "siempre esos cuatro": .35, "la segunda es": .45, "primera vuelta": .3, "segunda vuelta": .3, "tercera vuelta": .3,
          "así se ve": 1.2, "el workflow dos": .3, "en el código el": .4, "anthropic lo define": .4, "cuál conviene": .4,
          "para cotizar un": .35, "si el mensaje": .3, "y sofía recibe": .6}
capitulo(AQUI, "a04_workflow", PAUSAS, musica_desde=4.0)
