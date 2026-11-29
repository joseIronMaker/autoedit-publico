"""Sonido de a15. PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a15_guardrails/partitura.py [--tiempos]"""
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from sonido_serie import capitulo  # noqa: E402

# Una pausa donde la imagen cambia de sitio: caso 1 → caso 3 con el riel → la página de NeMo → caso 2 → caso 3 → el código de la
# regla → caso 3 (no sale) → caso 4 → entrada y salida (el costo) → caso 3 → el cierre.
PAUSAS = {"para eso están": .5, "estos son de": .45, "primero la entrada": .5, "ese mensaje nunca": .3, "segundo la salida": .5,
          "pero antes de que": .45, "hay un teléfono": .4, "y un mensaje normal": .5, "fíjate en el costo": .5,
          "el de salida": .3, "y fíjate en lo": .45, "lo que no debe": .5}
capitulo(AQUI, "a15_guardrails", PAUSAS, musica_desde=5.0)
