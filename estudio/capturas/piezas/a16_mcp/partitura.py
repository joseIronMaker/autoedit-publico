"""Sonido de a16. PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a16_mcp/partitura.py [--tiempos]"""
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from sonido_serie import capitulo  # noqa: E402

# Pausas donde la imagen cambia de sitio: el dibujo → el anuncio de MCP → el servidor → el dibujo (la tienda se conecta)
# → la corrida (con la máquina terminando de escribir la respuesta) → el cliente → el dibujo.
PAUSAS = {"para eso existe": .6, "de un lado un": .3, "del otro el": .5, "con la pregunta del": .3, "así pasó en": 1.4,
          "y esto es todo": .3, "qué ganas la": .6, "qué arriesgas le": .3, "mcp no hace": .4}
capitulo(AQUI, "a16_mcp", PAUSAS, musica_desde=4.0)
