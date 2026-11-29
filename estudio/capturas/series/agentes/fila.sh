#!/bin/bash
# Renderiza, verifica y entrega varias clases, UNA a la vez.   fila.sh a02_react a03_herramientas …   (--sin-entrega al final para no copiar)
# Es un solo script a propósito: encadenar esperas con pgrep se traba (ver CLAUDE.md, «una fila de renders es UN script»).
cd "$(dirname "$0")/../../../.." && export PATH=$PWD/.venv/bin:$PATH
EXTRA=""; [ "${!#}" = "--sin-entrega" ] && { EXTRA="--sin-entrega"; set -- "${@:1:$#-1}"; }
docker ps -q --filter name=langfuse 2>/dev/null | grep -qE '^[0-9a-f]{12}$' && echo "OJO: Langfuse está corriendo (2 GB): apágalo con docker compose stop antes de una fila larga"
for id in "$@"; do
  d=estudio/capturas/piezas/$id
  python $d/escena.py | tail -1 && python $d/partitura.py | tail -1 && estudio/capturas/termina.sh $id $EXTRA 2>&1 | grep -v "^Encoded\|^Rendered\|^$" | tail -5
  echo "=== $id: $([ -s $d/final.mp4 ] && echo listo || echo SIN FINAL)"
done
