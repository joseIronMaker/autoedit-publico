"""La terminal real del curso, lista para grabar: `~/tiktok/curso-agentes` con su entorno y la llave de Gemini del estudio.

La llave se lee de `.env` y se pasa al shell grabado como variable: nunca se imprime ni se teclea (no grabar `env`).
"""
import os
import sys
from pathlib import Path

from dotenv import dotenv_values

RAIZ = Path(__file__).resolve().parents[4]
PIEZAS = RAIZ / "estudio/capturas/piezas"
CURSO = Path.home() / "tiktok/curso-agentes"
sys.path.insert(0, str(RAIZ / "estudio/capturas/kit"))
from graba_pty import Sesion  # noqa: E402


def entorno():
    """Lo que necesita un programa del curso para correr: su venv, la llave del modelo y NADA de trazas si Langfuse está apagado
    (con las llaves puestas y el servidor caído, el SDK escribe «Failed to export spans» en la terminal que se graba)."""
    env = {"PATH": f"{CURSO}/.venv/bin:{CURSO}/bin:{os.environ['PATH']}", "PYTHONWARNINGS": "ignore", "PYTHONUNBUFFERED": "1",
           "PYTHONDONTWRITEBYTECODE": "1", "GEMINI_API_KEY": dotenv_values(RAIZ / ".env")["GEMINI_API_KEY"]}
    try:
        import urllib.request
        urllib.request.urlopen("http://localhost:3000/api/public/health", timeout=2)
    except OSError:
        env["LANGFUSE_TRACING_ENABLED"] = "false"
        env["LANGFUSE_PUBLIC_KEY"] = ""
    return env


def abre(pieza, nombre, cols=54, filas=30):
    """Una corrida va en 54 columnas (letra grande en vertical); el código, en 64 (`codigo`)."""
    d = PIEZAS / pieza / "cast"
    d.mkdir(parents=True, exist_ok=True)
    return Sesion(str(d / f"{nombre}.cast"), cwd=str(CURSO), cols=cols, filas=filas, rotulo="agentes", env=entorno())


def rango(archivo, desde, hasta):
    """«archivo a b»: los renglones entre el que contiene `desde` y el que contiene `hasta` (para `ver`)."""
    lineas = (CURSO / archivo).read_text(encoding="utf-8").splitlines()
    a = next(i for i, l in enumerate(lineas, 1) if desde in l)
    b = next(i for i, l in enumerate(lineas, 1) if hasta in l and i >= a)
    return f"{archivo} {a} {b}"


def limpia(*nombres):
    """Borra el estado que dejan las corridas (hilos, libreta, reservas) para grabar desde cero."""
    for n in nombres:
        for p in (CURSO / "datos").glob(n):
            p.unlink()


def codigo(pieza, nombre, filas=30):
    return abre(pieza, nombre, cols=64, filas=filas)


def chat(s, orden, mensaje, espera=240, despues=2.5):
    """Corre un programa que pregunta «tú ›» y le teclea el mensaje, como lo haría una persona."""
    s.teclea(orden, enter=False)
    s.pausa(0.35)
    s.buf = ""
    s.tecla("\r")
    s.marca("enter")
    if not s.espera_texto("tú ›", tope=90):
        raise SystemExit(f"{orden}: nunca preguntó")
    s.pausa(0.6)
    return s.teclea(mensaje, espera=espera, despues=despues, antes=0.3)
