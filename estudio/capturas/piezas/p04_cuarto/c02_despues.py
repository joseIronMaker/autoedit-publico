"""Capturas reales del capítulo 4, DESPUÉS de la fusión: el worktree ya no existe, la sesión quedó anotada con sus dos
turnos, y las líneas del script que abre o retoma la sesión. (`c01_durante.py` se grabó con la corrida viva.)"""
import pathlib, sys
AQUI = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from graba_pty import Sesion

with Sesion(str(AQUI / "cast/02_fabrica.cast"), cwd="/home/josec/factory", cols=54, filas=34, rotulo="factory") as s:
    s.teclea("""grep -n '"concurrency"' factory/config.json""", despues=1.4)
    s.teclea("clear", despues=.5)
    s.teclea("""grep -n -o '"--session-id", session_id\\|"--resume", session_id' factory/bin/session""", despues=1.6)
    s.teclea("clear", despues=.5)
    s.teclea('grep -n -A2 "works by hand" factory/bin/session', despues=1.8)

with Sesion(str(AQUI / "cast/03_despues.cast"), cwd="/home/josec/tiktok/reta", cols=54, filas=34, rotulo="reta") as s:
    s.teclea("""grep -n '"id"\\|"step"\\|"session"' factory/jobs/001-*/session.json""", despues=1.8)
    s.teclea("clear", despues=.5)
    s.teclea("git log --oneline --graph -9", despues=1.6)
    s.teclea("clear", despues=.5)
    s.teclea("git worktree list", despues=1.2)
    s.teclea("ls .worktrees/ | wc -l", despues=1.4)
