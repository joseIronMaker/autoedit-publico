"""Capturas reales del capítulo 5 (solo leen, y corren la prueba real que cuida el tamaño de la skill):
las líneas de la fábrica sobre la compactación, el peso del orquestador y la memoria que dejó el trabajo 001 de `reta`."""
import pathlib, sys
AQUI = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from graba_pty import Sesion

with Sesion(str(AQUI / "cast/02_fabrica.cast"), cwd="/home/josec/factory", cols=54, filas=34, rotulo="factory") as s:
    s.teclea("wc -l .claude/agents/builder.md", despues=1.4)
    s.teclea('grep -n -A2 "A long turn gets compacted" factory/bin/session', despues=1.8)
    s.teclea("clear", despues=.5)
    s.teclea('grep -n -A3 "just compacted" factory/bin/session', despues=1.8)
    s.teclea("clear", despues=.5)
    s.teclea("head -2 .claude/skills/factory/SKILL.md", despues=1.2)
    s.teclea("wc -c .claude/skills/factory/SKILL.md", despues=1.4)
    s.teclea('grep -n "BUDGET = " factory/tests/test_column.py', despues=1.4)
    s.teclea('python3 -B -m unittest discover -s factory/tests -p "test_column.py" -k Compaction 2>&1 | tail -3', espera=120, despues=1.8)

with Sesion(str(AQUI / "cast/03_memoria.cast"), cwd="/home/josec/tiktok/reta", cols=54, filas=34, rotulo="reta") as s:
    s.teclea("ls factory/memoria/", despues=1.4)
    s.teclea('grep "^## " factory/memoria/001-*.md', despues=1.6)
    s.teclea("clear", despues=.5)
    s.teclea('grep -o "Para tocar algo que ya existe, se empieza aquí" factory/memoria/indice.md', despues=1.4)
    s.teclea('grep -o "La escribe[^.]*\\." factory/memoria/indice.md', despues=1.6)
    s.teclea("git log --oneline -1 718cf2f", despues=1.6)
