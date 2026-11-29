"""Captura real: instalar la fábrica en el producto `reta` y escribir sus checks. Se corre UNA vez (la instalación es de verdad)."""
import sys, pathlib
AQUI = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from graba_pty import Sesion

RETA = "/home/josec/tiktok/reta"
with Sesion(str(AQUI / "cast/01_producto.cast"), cwd=RETA, cols=64, filas=30, rotulo="reta") as s:
    s.teclea("ls")
    s.teclea("cat reta.py", despues=1.5)
    s.teclea("python3 reta.py Ana Luis Memo Paco Sofi", despues=1.5)
    s.teclea("python3 -m unittest discover -s tests 2>&1 | tail -3", despues=1.2)
    s.teclea("git log --oneline", despues=1.0)

with Sesion(str(AQUI / "cast/02_instala.cast"), cwd="/home/josec/factory", cols=64, filas=30, rotulo="factory") as s:
    s.teclea(f"factory/bin/install {RETA}", espera=120, despues=2.0)
