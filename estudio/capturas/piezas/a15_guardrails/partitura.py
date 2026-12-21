"""Sonido de a15. PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a15_guardrails/partitura.py [--tiempos]"""
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from sonido_serie import capitulo  # noqa: E402

# Pausas donde la imagen cambia de sitio: antes de la corrida real, la comanda termina de escribir la dirección; antes de
# la segunda corrida, el tamiz termina de atorar lo privado.
PAUSAS = {"así pasó en": 1.2, "para eso hay": .4, "en la corrida la": .8, "las instrucciones le piden": .4}
capitulo(AQUI, "a15_guardrails", PAUSAS, musica_desde=4.0)
