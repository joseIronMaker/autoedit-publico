"""Sonido de a14. PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a14_limites/partitura.py [--tiempos]"""
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from sonido_serie import capitulo  # noqa: E402

# Una pausa donde la imagen cambia de sitio (de la corrida al dibujo, del dibujo al código, del código a la corrida…).
PAUSAS = {"nadie le puso": .45, "primer límite": .5, "se detuvo al cuarto": .35, "segundo límite": .5, "así que la regla": .5,
          "mismo mensaje": .5, "lo que pides en": .45, "y con eso capi": .55, "mira lo que lleva": .55, "catorce clases": .5,
          "un agente no es": .45, "y todavía falta": .5}
capitulo(AQUI, "a14_limites", PAUSAS, musica_desde=2.0)
