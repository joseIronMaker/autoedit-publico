"""Sonido de a18. PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a18_ontologia/partitura.py [--tiempos]"""
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from sonido_serie import capitulo  # noqa: E402

# Una pausa donde la imagen cambia de sitio: la ontología propuesta → su código → la propuesta otra vez → el código de los
# hechos → los siete hechos → el grafo dibujado → la pregunta al grafo → la cifra de la clase 11 → el grafo → el cierre.
PAUSAS = {"eso es una ontología": .5, "antes la escribía": .35, "para qué sirve": .45, "de ciento veinte mensajes": .5,
          "cada hecho es": .5, "ahora la misma pregunta": .5, "cuatrocientos veinticuatro tokens": .55, "leyendo el chat": .4,
          "y hay algo mejor": .5, "una libreta guarda": .5, "pero antes hay": .4}
capitulo(AQUI, "a18_ontologia", PAUSAS, musica_desde=14.0)
