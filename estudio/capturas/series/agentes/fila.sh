#!/bin/bash
# Renderiza, verifica y entrega varias clases, UNA a la vez.   fila.sh a02_react a03_herramientas …   (--sin-entrega al final para no copiar)
# Es un solo script a propósito: encadenar esperas con pgrep se traba (ver CLAUDE.md, «una fila de renders es UN script»).
cd "$(dirname "$0")/../../../.." && export PATH=$PWD/.venv/bin:$PATH
EXTRA=""; [ "${!#}" = "--sin-entrega" ] && { EXTRA="--sin-entrega"; set -- "${@:1:$#-1}"; }
docker ps -q --filter name=langfuse 2>/dev/null | grep -qE '^[0-9a-f]{12}$' && echo "OJO: Langfuse está corriendo (2 GB): apágalo con docker compose stop antes de una fila larga"
for id in "$@"; do
  d=estudio/capturas/piezas/$id
  # pipefail: sin él, el `| tail -1` se traga el error de partitura.py y el render usa la mezcla VIEJA (a11, 29-nov-2026:
  # salió con la voz de la versión anterior, recortado a 90 s de 105, y la verificación lo pasó).
  set -o pipefail
  python $d/escena.py | tail -1 || { echo "=== $id: FALLÓ escena.py"; continue; }
  python $d/partitura.py | grep -a "AVISO\|LUFS" | tail -6 || { echo "=== $id: FALLÓ partitura.py (no se renderiza con la mezcla vieja)"; continue; }
  estudio/capturas/termina.sh $id $EXTRA 2>&1 | grep -v "^Encoded\|^Rendered\|^$" | tail -5
  set +o pipefail
  # El final dura lo que dice la voz: si no, algo viejo se coló.
  python3 -c "
import json, subprocess, sys
t = json.load(open('$d/tiempos.json'))['dur']
f = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', '$d/final.mp4']))
sys.exit(0 if abs(f - t) < .3 else print(f'=== $id: DURACIÓN MAL: final {f:.1f} s, voz {t:.1f} s') or 1)" || continue
  echo "=== $id: $([ -s $d/final.mp4 ] && echo listo || echo SIN FINAL)"
done
