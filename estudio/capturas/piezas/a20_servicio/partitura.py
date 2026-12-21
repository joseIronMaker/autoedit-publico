"""Sonido de a20. PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a20_servicio/partitura.py [--tiempos]"""
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from sonido_serie import capitulo  # noqa: E402

# Pausas donde la imagen cambia de sitio: el dibujo (el local cerrado, la placa de bin/revisa) → la corrida de bin/revisa y el
# código del servicio → el dibujo (la puerta se abre, los sobres con su hilo, la pausa del reembolso) → las llamadas de verdad
# → el dibujo (el cierre en el teléfono).
PAUSAS = {"para atender clientes": .3, "primera una puerta": .5, "si algo falla": .5, "segunda una dirección": .4,
          "ahora cualquier programa": .5, "tercera un permiso": .4, "así pasó en": .6, "lucía escribe devuélvele": .3,
          "lucía aprueba con": .3, "un agente no es": .5}
capitulo(AQUI, "a20_servicio", PAUSAS, musica_desde=12.26)  # elegido con scratchpad/elige_musica.py sobre la toma 2 (castigo 21.8 → 6.4)
