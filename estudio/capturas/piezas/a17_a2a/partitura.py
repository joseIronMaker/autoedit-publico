"""Sonido de a17. PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a17_a2a/partitura.py [--tiempos]"""
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from sonido_serie import capitulo  # noqa: E402

# Una pausa donde la imagen cambia de sitio: la corrida → el servidor que arranca → el dibujo de los dos agentes → el comunicado
# de la Linux Foundation → la corrida (las dos piezas) → la dirección de la tarjeta → su código → la tarjeta servida → el mensaje
# → la respuesta → la clase 16 (MCP) → la herramienta de A2A → la agenda → su código → el cierre.
PAUSAS = {"no a una función": .35, "la cancha tiene el": .45, "para que dos agentes": .5, "lo empezó google": .35,
          "funciona con dos piezas": .45, "cada agente publica": .35, "quién es y qué": .3, "y dos habilidades": .3,
          "la segunda son los": .5, "y el otro agente": .35, "capi lo lee": .3, "en qué se distingue": .5, "con a2a tu agente": .4,
          "fíjate la agenda": .5, "eso nunca salió": .3, "mcp es para darle": .5, "a2a es para": .35}
capitulo(AQUI, "a17_a2a", PAUSAS, musica_desde=11.0)
