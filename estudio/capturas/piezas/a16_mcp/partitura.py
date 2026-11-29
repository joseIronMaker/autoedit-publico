"""Sonido de a16. PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a16_mcp/partitura.py [--tiempos]"""
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from sonido_serie import capitulo  # noqa: E402

# Una pausa donde la imagen cambia de sitio: la corrida → el anuncio de Anthropic → la página de MCP → el servidor → el cliente →
# la corrida (la lista) → la firma con sus parámetros → el dibujo → el servidor → el cliente → la lista otra vez.
PAUSAS = {"hasta ahora cada herramienta": .35, "mcp resuelve eso": .5, "un enchufe estándar": .4, "de un lado un servidor": .5,
          "del otro un cliente": .45, "y al conectarse": .3, "el servidor contesta con": .5, "y sus parámetros": .3,
          "y con eso capi": .5, "qué ganas": .5, "y qué arriesgas": .5, "mcp no hace": .5, "le da un enchufe": .35}
capitulo(AQUI, "a16_mcp", PAUSAS, musica_desde=8.0)
