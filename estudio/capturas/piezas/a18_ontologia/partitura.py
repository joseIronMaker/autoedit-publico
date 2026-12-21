"""Sonido de a18. PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a18_ontologia/partitura.py [--tiempos]"""
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from sonido_serie import capitulo  # noqa: E402

# Pausas donde la imagen cambia de sitio: el dibujo (el chat que se relee) → el código de la ontología y la propuesta →
# el dibujo (fichas, hechos y la consulta por relación) → la corrida (lo que llegó, la respuesta, el error) → el dibujo.
PAUSAS = {"mejor leerlo una": .4, "aquí la propone": .2, "segundo paso sacar": .3, "de ciento veintinueve": .2, "cada hecho es": .2,
          "ahora miga ya": .4, "le llegan dieciséis": .2, "y el grafo se": .4, "un chat guarda": .4}
capitulo(AQUI, "a18_ontologia", PAUSAS, musica_desde=4.0)
