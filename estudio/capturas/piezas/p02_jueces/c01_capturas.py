"""Capturas reales del capítulo 2. Solo leen lo que dejó el trabajo 001 de `reta` (sus revisiones de la ronda 1) y los
archivos de los revisores en la fábrica."""
import pathlib, sys
AQUI = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from graba_pty import Sesion

RETA = "/home/josec/tiktok/reta"
JOB = f"{RETA}/factory/jobs/001-repartir-a-los-jugadores"

with Sesion(str(AQUI / "cast/01_programa.cast"), cwd=RETA, cols=54, filas=34, rotulo="reta") as s:
    s.teclea("python3 reta.py Ana Luis Memo Paco Sofi", despues=1.4)
    s.teclea("head -1 factory/jobs/001-*/build.md", despues=1.2)
    s.teclea("tail -3 factory/jobs/001-*/round-1/checks.log", despues=1.4)

with Sesion(str(AQUI / "cast/02_ronda1.cast"), cwd=f"{JOB}/round-1", cols=54, filas=40, rotulo="ronda-1") as s:
    s.teclea("ls", despues=1.2)
    s.teclea("head -1 review-*.md", despues=1.6)
    s.teclea("clear", despues=.5)
    s.teclea('grep --color=always "375 veces" review-verify.md', despues=1.6)
    s.teclea("clear", despues=.5)
    s.teclea('grep --color=always "20 000 argv al azar" review-refute.md', despues=1.6)
    s.teclea("clear", despues=.5)
    s.teclea('grep --color=always -m1 "numero == 0" review-code.md', despues=1.6)
    s.teclea("clear", despues=.5)
    s.teclea("head -3 findings.md", despues=1.2)
    s.teclea('grep -c "| real |" findings.md', despues=1.2)

with Sesion(str(AQUI / "cast/03_cierre.cast"), cwd=RETA, cols=54, filas=34, rotulo="reta") as s:
    s.teclea("git log --oneline -1 73a589d", despues=1.2)
    s.teclea("head -1 factory/jobs/001-*/round-2/review-*.md", despues=1.4)
    s.teclea("head -1 factory/jobs/001-*/decision.md", despues=1.4)

with Sesion(str(AQUI / "cast/04_agentes.cast"), cwd="/home/josec/factory", cols=54, filas=34, rotulo="factory") as s:
    s.teclea('grep -n "no se califica" docs/como-funciona-la-fabrica.md', despues=1.4)
    s.teclea("ls .claude/agents/ | grep reviewer", despues=1.4)
    s.teclea("clear", despues=.5)
    s.teclea("head -16 .claude/agents/reviewer-code.md", despues=1.6)
    s.teclea("clear", despues=.5)
    s.teclea('grep -n "never saw" factory/bin/session', despues=1.6)
    s.teclea("clear", despues=.5)
    s.teclea('grep --color=always -B1 -A1 "assume the change is wrong" .claude/agents/reviewer-refute.md', despues=1.6)
