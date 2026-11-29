"""Capturas reales del capítulo 6 (solo leen): el historial de la regla de qué modelo hace qué, la frase del documento
con lo que costó la primera spec, y las líneas donde se escribe el modelo y el esfuerzo."""
import pathlib, sys
AQUI = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from graba_pty import Sesion

LOG = """git log --since="2026-11-24 00:00" --format='%ad %s' --date=format:'%d-%b %H:%M' | grep -E "(feat|fix): .*Fable" | cut -c1-100"""
with Sesion(str(AQUI / "cast/01_historial.cast"), cwd="/home/josec/factory", cols=54, filas=34, rotulo="factory") as s:
    s.teclea(LOG, despues=2.0)
    s.teclea("clear", despues=.5)
    s.teclea('grep -n -B1 "56 minutos" docs/como-funciona-la-fabrica.md', despues=1.8)

with Sesion(str(AQUI / "cast/02_reglas.cast"), cwd="/home/josec/factory", cols=54, filas=34, rotulo="factory") as s:
    s.teclea('grep -n "^MODEL, EFFORT" factory/bin/run', despues=1.4)
    s.teclea('grep -h "^model:" .claude/agents/*.md | sort | uniq -c', despues=1.4)
    s.teclea("""grep -A2 '"claude-fable-5-2"\\|"claude-opus-5-5"' factory/config.json""", despues=1.8)
    s.teclea("clear", despues=.5)
    s.teclea('grep -n "^model:" .claude/agents/builder.md', despues=1.4)
    s.teclea("""grep -n -o '"--model", model, "--effort", EFFORT' factory/bin/session""", despues=1.6)
    s.teclea("clear", despues=.5)
    s.teclea('grep -n -A1 "ningún revisor corre" docs/como-funciona-la-fabrica.md', despues=1.6)
    s.teclea("clear", despues=.5)
    s.teclea('grep -n -o "agrega una línea que diga .Crítico: sí." docs/como-funciona-la-fabrica.md', despues=1.6)
    s.teclea('grep -n -o "Ningún agente lo decide" docs/como-funciona-la-fabrica.md', despues=1.8)
