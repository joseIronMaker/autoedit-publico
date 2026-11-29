"""Sonido de a12. PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a12_trazas/partitura.py [--tiempos]"""
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from sonido_serie import capitulo  # noqa: E402

PAUSAS = {"con un print no": .45, "grabar eso se llama": .5, "ahora mira la misma": .45, "cada renglón es un": .35,
          "y ahí está la": .45, "quien hubiera querido": .3, "cada paso guarda además": .5, "langfuse es de código": .45,
          "y cuando tu agente": .45, "sin trazas un agente": .5}
capitulo(AQUI, "a12_trazas", PAUSAS, musica_desde=16.0)
