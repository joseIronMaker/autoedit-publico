"""Capturas reales del capítulo 7, DESPUÉS de la corrida (solo leen y corren el programa ya fusionado y sus pruebas):
la petición, en qué se fueron el tiempo y el dinero, lo que quedó escrito y el programa funcionando."""
import pathlib, sys
AQUI = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from graba_pty import Sesion

RETA = "/home/josec/tiktok/reta"
with Sesion(str(AQUI / "cast/04_peticion.cast"), cwd=RETA, cols=54, filas=44, rotulo="reta") as s:
    s.teclea("grep -c . factory/jobs/001-*/request.md", despues=1.4)
    s.teclea("head -8 factory/jobs/001-*/request.md", despues=2.0)

with Sesion(str(AQUI / "cast/05_cuentas.cast"), cwd=RETA, cols=54, filas=34, rotulo="reta") as s:
    s.teclea("factory/bin/job timeline 1", despues=2.0)
    s.teclea("clear", despues=.5)
    s.teclea("python3 -m unittest discover -s tests 2>&1 | tail -3", despues=1.6)
    s.teclea("ls factory/memoria/ factory/lessons/", despues=1.6)
    s.teclea("ls factory/jobs/001-*/round-1/evidence | wc -l", despues=1.6)

with Sesion(str(AQUI / "cast/06_funciona.cast"), cwd=RETA, cols=54, filas=34, rotulo="reta") as s:
    s.teclea("python3 reta.py Ana Luis Memo Paco Sofi", despues=1.6)
    s.teclea("python3 reta.py Ana Luis Memo Paco Sofi Toño --equipos 3", despues=1.6)
    s.teclea("python3 reta.py Ana Ana", despues=1.6)

with Sesion(str(AQUI / "cast/07_gitlog.cast"), cwd=RETA, cols=54, filas=34, rotulo="reta") as s:
    s.teclea("git log --graph --format='%h %s' -9 | cut -c1-52", despues=1.8)     # recortado: sin renglones partidos a media palabra

with Sesion(str(AQUI / "cast/08_carpeta.cast"), cwd=RETA, cols=54, filas=34, rotulo="reta") as s:
    s.teclea("ls -A", despues=1.8)
