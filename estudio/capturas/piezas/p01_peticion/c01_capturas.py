"""Capturas reales del capítulo 1. Solo leen: la carpeta de la fábrica, la recepción del trabajo 001 de `reta`
y el resumen de los 14 trabajos de Cascarita."""
import pathlib, sys
AQUI = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from graba_pty import Sesion

with Sesion(str(AQUI / "cast/01_carpeta.cast"), cwd="/home/josec/factory", cols=54, filas=34, rotulo="factory") as s:
    s.teclea("ls")
    s.teclea("ls .claude/agents/")
    s.teclea("ls .claude/agents/ | wc -l")
    s.teclea("head -6 .claude/agents/intake.md", despues=1.6)
    s.teclea("ls factory/bin/", despues=1.6)

with Sesion(str(AQUI / "cast/02_recepcion.cast"), cwd="/home/josec/tiktok/reta", cols=54, filas=34, rotulo="reta") as s:
    s.teclea("head -5 factory/jobs/001-repartir-a-los-jugadores/intake.md", despues=1.6)
    s.teclea("git log --oneline --graph -9", despues=1.6)

with Sesion(str(AQUI / "cast/03_cascarita.cast"), cwd="/home/josec/cascarita", cols=80, filas=24, rotulo="cascarita") as s:
    s.teclea("factory/bin/job summary | head -16", despues=2.0)
