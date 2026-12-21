"""Sonido de a12. PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a12_trazas/partitura.py [--tiempos]"""
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from sonido_serie import capitulo  # noqa: E402

# Una pausa donde la imagen cambia de sitio: dibujo → terminal y Langfuse → dibujo (los renglones) → Langfuse (qué entró
# y qué salió) → código → dibujo (el cierre).
PAUSAS = {"quien contesta es": .35, "en qué se le": .4, "para verlo cada": .35, "primer paso el": .4, "contestan al instante": .25,
          "segundo paso el": .35, "así se ve": 2.2, "cada renglón es": .35, "las tres llamadas": .35, "las herramientas todas": .7,
          "ahí está la": .4, "y cada paso": 1.0, "miga ofreció sábado": .25, "en la respuesta no": .3, "en el código son": .9,
          "toda la corrida": .7, "y paty recibe": .5}
capitulo(AQUI, "a12_trazas", PAUSAS, musica_desde=1.0)  # pista de 117.8 s, clase de 115.6; con 1.5 el bajón del segundo 62 de la pista caía en la pausa tras «modelo»
