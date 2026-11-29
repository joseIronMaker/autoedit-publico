"""Captura real: una sesión de Claude Code (la interfaz de verdad, en un pty) que lee un archivo y después se compacta
con /compact. Gasta unos centavos de cuota (modelo Haiku). El plugin de Telegram va apagado, como en la fábrica: una
sesión que lo carga le quita el bot a la que ya lo tenía."""
import pathlib, sys
AQUI = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from graba_pty import Sesion

AJUSTES = """'{"enabledPlugins":{"telegram@claude-plugins-official":false}}'"""
# Se abre en ~/tiktok, una carpeta que Claude Code ya tiene como de confianza: en `reta` saldría el diálogo de confianza
# (la carpeta declara ganchos), y aceptarlo es un acto del dueño, no de este script.
with Sesion(str(AQUI / "cast/01_compacta.cast"), cwd="/home/josec/tiktok", cols=60, filas=34, rotulo="tiktok") as s:
    s.teclea(f"claude --model haiku --settings {AJUSTES}", enter=False)
    s.tecla("\r", 1.0)
    s.marca("claude_abre")
    s.espera_texto("shortcuts", 25)
    s.pausa(2.5)
    s.marca("pregunta")
    for ch in "Lee reta/reta.py y dime en una frase qué hace.":
        s.tecla(ch, 0.05)
    s.pausa(0.6)
    s.tecla("\r", 1.0)
    s.marca("pregunta_enter")
    s.pausa(25)                                  # la respuesta
    s.marca("respuesta")
    for ch in "/compact":
        s.tecla(ch, 0.09)
    s.pausa(0.8)
    s.tecla("\r", 1.0)
    s.marca("compact_enter")
    s.pausa(40)                                  # la compactación
    s.marca("compactado")
    for ch in "/exit":
        s.tecla(ch, 0.09)
    s.pausa(0.5)
    s.tecla("\r", 3.0)
    s.marca("sale")
