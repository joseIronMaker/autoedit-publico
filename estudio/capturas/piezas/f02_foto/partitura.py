"""Sonido de f02. PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/f02_foto/partitura.py [--tiempos]

La voz (`voz.wav`) no es una toma entera: es la segunda toma con la frase «De vuelta a construcción. Cinco rondas, hasta que
ningún revisor encontró nada.» de la tercera, injertada en los silencios de cada lado y al mismo nivel (la frase cambió después
de grabar, cuando el tablero real mostró que el verificador ya pasaba en la ronda 2). `palabras.json` lleva los tiempos de las
dos. En la segunda toma el alineador se saltó esa frase y dejó diez palabras sin duración: después de alinear hay que buscar
palabras con `e - s` menor a 0.04 s, porque una pausa puesta sobre una palabra mal alineada corta la voz a media frase."""
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from sonido_serie import capitulo  # noqa: E402

PAUSAS = {"en mi fábrica": .3, "y estas son": .35, "una fábrica de software es": .45, "sigue una petición": .5, "recepción la clasifica": .35,
          "otro agente la": .3, "construcción el único": .35, "la puerta no": .35, "y entonces llegan": .4, "y da doble": .5, "el segundo cae": .45,
          "quién le da": .45, "tu tía": .4, "diario": .3, "de vuelta a": .45, "y por ser": .35, "esa fue la": .55,
          "lo que la cuida": .7, "y piezas que": .9, "dieciséis agentes": .8, "y otro revisa": .3, "en este proyecto": .4, "ahora sí": .35, "foto o no": .45}
# Entre «…la cuida,» y «lo que recuerda» la voz no deja silencio: una pausa ahí partía la frase («lo… que recuerda»). El aire
# para ver el plano va antes de «lo que la cuida» y antes de «y piezas», donde la toma sí calla.
capitulo(AQUI, "f02_foto", PAUSAS, musica_desde=.3)
