"""Sonido de p06. PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/p06_modelo/partitura.py [--tiempos]"""
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from sonido_serie import capitulo  # noqa: E402

PAUSAS = {"escribir una sola": .5, "más grande no": .6, "en cinco días": .6, "y quedó así": .5, "la sesión principal": .35,
          "todo lo demás": .45, "en claude code eso": .55, "en el archivo de": .3, "y el script que": .4, "hay dos reglas": .55,
          "ningún revisor corre": .3, "ningún agente puede": .5, "porque elegir el": .55, "es decidir cuánto": .4}
capitulo(AQUI, "p06_modelo", PAUSAS, musica_desde=34.0)
