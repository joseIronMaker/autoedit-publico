"""Sonido de a20. PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a20_servicio/partitura.py [--tiempos]"""
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from sonido_serie import capitulo  # noqa: E402

# Una pausa donde la imagen cambia de sitio: la plática en la terminal → el riel de las tres cosas → bin/revisa → su corrida →
# uvicorn → el código del servicio → las tres llamadas → arma() → la traza → las evals → ls lecciones/ → el while → el cierre.
PAUSAS = {"para que le sirva": .4, "primera una puerta": .5, "aquí pruebas bien": .4, "segunda un servicio": .5, "el mismo agente detrás": .35,
          "le mando un mensaje": .5, "le pido apartar": .4, "la persona aprueba": .3, "todo lo que construimos": .5,
          "tercera no soltarlo": .5, "y evals cada vez": .35, "veinte clases": .5, "y en el centro": .5, "un agente no es": .5}
capitulo(AQUI, "a20_servicio", PAUSAS, musica_desde=0.0)
