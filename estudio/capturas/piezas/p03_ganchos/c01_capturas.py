"""Capturas reales del capítulo 3: los ganchos de la fábrica, corriendo de verdad.
`guard --check` y `risk --prompt` son los mismos scripts que Claude Code llama como hooks; aquí se les pasa la
entrada a mano. Nada se sube, se borra ni se lee: `--check` solo contesta allow o deny."""
import pathlib, sys
AQUI = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from graba_pty import Sesion

RETA = "/home/josec/tiktok/reta"
with Sesion(str(AQUI / "cast/01_guarda.cast"), cwd=RETA, cols=54, filas=34, rotulo="reta") as s:
    s.teclea('factory/bin/guard --check "git push origin main"', despues=1.2)
    s.teclea('factory/bin/guard --check "rm -rf ~"', despues=1.2)
    s.teclea('factory/bin/guard --check "cat .env"', despues=1.2)
    s.teclea('factory/bin/guard --check "git status"', despues=1.4)

with Sesion(str(AQUI / "cast/02_prompt.cast"), cwd="/home/josec/factory", cols=54, filas=34, rotulo="factory") as s:
    s.teclea('grep -n -m1 -A1 "never run" .claude/skills/factory/SKILL.md', despues=1.6)
    s.teclea("clear", despues=.5)
    s.teclea("""grep --color=always -o '"PreToolUse"\\|"PostToolUse"\\|"Stop"\\|"SessionStart"' factory/bin/session""", despues=1.6)
    s.teclea("clear", despues=.5)
    s.teclea('grep -n "seat belt" factory/bin/guard', despues=1.6)
    s.teclea('grep -n -A1 "What actually protects" factory/bin/guard', despues=1.8)

with Sesion(str(AQUI / "cast/03_cuatro.cast"), cwd=RETA, cols=54, filas=34, rotulo="reta") as s:
    s.teclea("""echo '{"tool_name":"Bash","tool_input":{"command":"git push"}}' | factory/bin/guard | python3 -m json.tool""", despues=1.8)
    s.teclea("clear", despues=.5)
    s.teclea('grep -n -o "Fix it now, before any other edit" factory/bin/checkpoint', despues=1.6)
    s.teclea("clear", despues=.5)
    s.teclea("grep stop factory/jobs/001-*/runs.jsonl", despues=1.8)
    s.teclea("clear", despues=.5)
    s.teclea("""echo '{"prompt":"conecta con password = \\"No-Es-Real-12345\\""}' | factory/bin/risk --prompt""", despues=2.0)
