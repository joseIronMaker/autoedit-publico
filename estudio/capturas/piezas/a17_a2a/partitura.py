"""Sonido de a17. PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a17_a2a/partitura.py [--tiempos]"""
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from sonido_serie import capitulo  # noqa: E402

# Pausas donde la imagen cambia de sitio: el dibujo → el comunicado de la Linux Foundation → la tarjeta servida → el dibujo
# (el mensaje cruza la ventanilla) → la corrida → la agenda de Rayo → el dibujo. Antes de «¿Y MCP?», más aire: el docstring de
# agenda() se tiene que alcanzar a leer.
PAUSAS = {"para eso existe": .5, "tiene dos piezas": .2, "y los mensajes": .5, "así pasó en": .8, "esta es la agenda": .2,
          "y mcp con": 1.6, "mcp le da": .3}
capitulo(AQUI, "a17_a2a", PAUSAS, musica_desde=4.0)
