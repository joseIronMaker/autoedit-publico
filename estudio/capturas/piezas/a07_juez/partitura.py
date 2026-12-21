"""Sonido de a07. PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a07_juez/partitura.py [--tiempos]"""
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from sonido_serie import capitulo  # noqa: E402

# Una pausa donde la imagen cambia de sitio y donde la animación necesita su tiempo: el borrador viaja a la mesa del
# juez antes de que la voz diga cuántos caracteres mide (1.4 s), y regresa con los motivos antes de la ronda dos.
PAUSAS = {"quien contesta es": .3, "pero la pastelería": .3, "y si el": .3, "por eso miga": .5, "si no pasa": .4,
          "las reglas reponer": .5, "y el código cuenta": .4, "ronda uno se": .6, "doscientos veintiún caracteres": 1.2,
          "el juez la": .5, "ronda dos corregida": 1.8, "doscientos cuarenta y": 1.3, "así se ve": .9, "el largo lo": .5,
          "lo que no se cuenta": .3, "y hay tope": .4, "en el dibujo": .4, "quien escribe no": .6, "y karla recibe": .5}
capitulo(AQUI, "a07_juez", PAUSAS, musica_desde=1.64)  # elegido con scratchpad/elige_musica.py sobre la toma 5 (114.1 s): silencios y regresos de la pista fuera de las pausas
