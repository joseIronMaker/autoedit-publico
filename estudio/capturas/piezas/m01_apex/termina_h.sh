#!/usr/bin/env bash
# Versión horizontal (1920×1080, clase) de m01: mismo render que termina.sh, con la mezcla de m01_apex.
# kit_verifica no aplica (exige 1080×1920); se miden movimiento y escucha igual que en la vertical.
set -u
RAIZ="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../../.." && pwd)"; cd "$RAIZ"
export PATH="$RAIZ/.venv/bin:$PATH"
D=estudio/capturas/piezas/m01_apex
( flock 9
  PUB=$("$RAIZ/estudio/capturas/kit/publico_minimo.sh" m01h); trap 'rm -rf "$PUB"' EXIT
  cd estudio/remotion && mkdir -p out && timeout 2400 ./node_modules/.bin/remotion render src/pordentro/m01h/index.ts M01H out/m01h.mp4 --public-dir="$PUB" --concurrency=6 --timeout=180000 --muted --crf=16 --pixel-format=yuv420p --log=error
) 9>/tmp/estudio_capturas_render.lock || { echo "m01h: FALLÓ EL RENDER"; exit 1; }
ffmpeg -y -v error -i estudio/remotion/out/m01h.mp4 -i "$D/mezcla.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -movflags +faststart -shortest "$D/final_h.mp4" || exit 1
.venv/bin/python estudio/kit_movimiento.py "$D/final_h.mp4" | tee "$D/movimiento_final_h.txt"
echo "m01h: final listo en $D/final_h.mp4"
