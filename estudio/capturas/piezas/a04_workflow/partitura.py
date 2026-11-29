"""Sonido de a04. PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a04_workflow/partitura.py [--tiempos]"""
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from sonido_serie import capitulo  # noqa: E402

# Una pausa donde la imagen cambia de sitio: corrida → código → corrida → la página → código → corrida → la página → corrida.
PAUSAS = {"una gastó más del": .35, "la primera es un": .5, "la segunda es un": .45, "tres llamadas al modelo": .45,
          "cerca de dos mil": .3, "esa es toda la": .5, "cuál conviene": .45, "el aviso del jueves": .45, "y hace lo mismo": .3,
          "pero si alguien": .4, "la recomendación de quienes": .5, "un agente no es": .5, "es otra herramienta": .35}
capitulo(AQUI, "a04_workflow", PAUSAS, musica_desde=12.0)
