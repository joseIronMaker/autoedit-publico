"""Captura real, CON LA CORRIDA VIVA: el worktree, la rama y la sesión del trabajo 001 de `reta` mientras se construye.
Solo lee: `git worktree list`, `git branch`, `ls` y `cat` de session.json. No se puede repetir después de la fusión."""
import pathlib, sys
AQUI = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from graba_pty import Sesion

with Sesion(str(AQUI / "cast/01_durante.cast"), cwd="/home/josec/tiktok/reta", cols=64, filas=34, rotulo="reta") as s:
    s.teclea("git worktree list")
    s.teclea("git branch")
    s.teclea("ls .worktrees/")
    s.teclea("ls .worktrees/001-repartir-a-los-jugadores/")
    s.teclea("ls factory/jobs/001-repartir-a-los-jugadores/")
    s.teclea("cat factory/jobs/001-repartir-a-los-jugadores/session.json", despues=2.0)
    s.teclea("git -C .worktrees/001-repartir-a-los-jugadores status --short")
    s.teclea("git -C .worktrees/001-repartir-a-los-jugadores log --oneline -5")
    s.teclea("ps -eo args | grep 'claude -p' | grep -v grep | cut -c1-200", despues=2.0)
