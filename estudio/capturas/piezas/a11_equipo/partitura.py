"""Sonido de a11. PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a11_equipo/partitura.py [--tiempos]"""
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from sonido_serie import capitulo  # noqa: E402

# Una pausa donde la imagen cambia de sitio: terminal → dibujo → terminal → código (el lector, su herramienta) →
# terminal (el gasto) → código (el encargo) → terminal.
PAUSAS = {"quien contesta es": .35, "pero la regla de": .35, "primera forma un": .5, "el modelo revisa": .3,
          "segunda forma un": .7, "miga atiende y": .3, "la cobranza empieza": .35, "revisa lo pendiente no": .3,
          "así se ve": 1.5, "con las veintiocho": .4, "con el equipo cero": .5, "en el código la": 1.0,
          "partir al agente": .8, "y luis recibe": .5}
capitulo(AQUI, "a11_equipo", PAUSAS, musica_desde=11.0)        # 13 no alcanzaba: la pista mide 117.8 s y el capítulo 105.4
