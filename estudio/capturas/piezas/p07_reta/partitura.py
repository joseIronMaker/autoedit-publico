"""Sonido de p07. PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/p07_reta/partitura.py [--tiempos]"""
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from sonido_serie import capitulo  # noqa: E402

PAUSAS = {"pedían un programa": .45, "minuto cero": .6, "minuto tres": .55, "minuto ocho": .55, "entran tres revisores": .45,
          "minuto veintiuno": .55, "minuto veintisiete": .55, "el programa pasó": .5, "el trabajo costó": .5, "y fíjate en": .4,
          "aquí lo caro": .55, "y el programa": .6, "funciona": .45, "quince renglones veintisiete": .6, "una fábrica de software no": .55,
          "es una carpeta": .4}
capitulo(AQUI, "p07_reta", PAUSAS, musica_desde=10.0)
