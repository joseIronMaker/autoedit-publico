"""Sonido de a11. PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a11_equipo/partitura.py [--tiempos]"""
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from sonido_serie import capitulo  # noqa: E402

# Una pausa donde la imagen cambia de sitio: terminal → dibujo → terminal → código (el lector, su herramienta) →
# terminal (el gasto) → código (el encargo) → terminal.
PAUSAS = {"segunda forma capi": .5, "ahora el contexto": .5, "eso es un sistema": .4, "y fíjate en lo": .45,
          "para capi el lector": .35, "cuándo vale la pena": .4, "y cuándo no": .3, "mira el gasto": .5,
          "y el lector no sabe": .45, "un segundo agente": .5, "te da un contexto": .3}
capitulo(AQUI, "a11_equipo", PAUSAS, musica_desde=13.0)        # (11 * 3) % 20
