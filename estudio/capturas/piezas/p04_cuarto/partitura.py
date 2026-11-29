"""Sonido de p04. PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/p04_cuarto/partitura.py [--tiempos]"""
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from sonido_serie import capitulo  # noqa: E402

PAUSAS = {"esta fábrica lo": .55, "un worktree es": .5, "aquí cada cambio": .5, "y en ese cuarto": .45, "la primera vez": .45,
          "cuando hay que": .4, "así lo que": .45, "mientras tanto": .5, "solo cuando el": .4, "lo curioso es": .6,
          "así trabajaba ya": .4, "la fábrica no inventó": .55, "copió una que": .4}
capitulo(AQUI, "p04_cuarto", PAUSAS, musica_desde=30.0)
