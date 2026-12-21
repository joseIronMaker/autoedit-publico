"""Capturas reales de terminal para f02. Solo leen: la carpeta de agentes de la fábrica, y la copia congelada de los
archivos de trabajo del producto de eventos (las palabras de la petición 012 y cuántas fotos tomaron los agentes).

    .venv/bin/python estudio/capturas/piezas/f02_foto/c01_terminal.py <copia congelada de eventos>
"""
import pathlib, sys
AQUI = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from graba_pty import Sesion

COPIA = sys.argv[1]
with Sesion(str(AQUI / "cast/01_fabrica.cast"), cwd="/home/josec/factory", cols=54, filas=30, rotulo="factory") as s:
    s.teclea("ls .claude/agents/")
    s.teclea("ls .claude/agents/ | wc -l", despues=1.6)
    s.teclea("ls .claude/agents/ | grep -c reviewer", despues=1.6)

# dentro de `factory/jobs` del producto, para que cada orden quepa en un renglón de 54 columnas (el rótulo de arriba dice dónde)
with Sesion(str(AQUI / "cast/02_eventos.cast"), cwd=COPIA + "/factory/jobs", cols=54, filas=30, rotulo="jobs") as s:
    s.teclea("grep -o 'Sus palabras: «[^»]*»' 012*/request.md", despues=1.6)
    s.teclea("ls 012-*/round-1/evidence/ | head -8", despues=1.2)
    s.teclea("find . -name '*.png' | wc -l", despues=2.0)
