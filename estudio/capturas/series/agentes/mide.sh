#!/bin/bash
# Vista rápida de una clase (escala 0.25, sin audio, ~2 min) y sus tramos quietos, con la misma medida que la verificación.
#   ./mide.sh a07
# Usa la carpeta pública MÍNIMA (kit/publico_minimo.sh): sin ella, cada llamada copiaba ~520 MB de public/ a /tmp.
cd "$(dirname "$0")/../../../remotion" && export PATH=/home/josec/tiktok/autoedit-publico/.venv/bin:$PATH
id=$1; S=/tmp/claude-1000/-home-josec-tiktok/19f43e6b-733a-4c60-9e09-96c43682201a/scratchpad/anim; mkdir -p $S
PUB=$(../capturas/kit/publico_minimo.sh "$id"); trap 'rm -rf "$PUB"' EXIT
timeout 900 npx remotion render src/pordentro/$id/index.ts ${id^^} $S/${id}_rapida.mp4 --scale=0.25 --concurrency=2 --log=error --public-dir="$PUB" || exit 1
python ../capturas/series/agentes/quietos.py $S/${id}_rapida.mp4
