#!/usr/bin/env bash
# Mide solo el arranque de un capítulo de capturas (los 4 primeros segundos, a media resolución): lo que exige la puerta
# de entrega es que en los 3 primeros segundos no haya más de 20% de cuadros «parados». Tarda segundos, no minutos.
#   estudio/capturas/arranque.sh p02_jueces
set -u
RAIZ="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"; cd "$RAIZ/estudio/remotion"
export PATH="$RAIZ/.venv/bin:$PATH"
P=$1; ID=${P%%_*}; UP=$(echo "$ID" | tr a-z A-Z)
PUB=$("$RAIZ/estudio/capturas/kit/publico_minimo.sh" "$ID"); trap 'rm -rf "$PUB"' EXIT        # carpeta pública mínima: ver publico_minimo.sh
./node_modules/.bin/remotion render "src/pordentro/$ID/index.ts" "$UP" "out/${ID}_arranque.mp4" --public-dir="$PUB" --frames=0-119 --scale=0.5 --concurrency=4 --timeout=120000 --muted --crf=18 --pixel-format=yuv420p --log=error >/dev/null 2>&1
"$RAIZ/.venv/bin/python" - "out/${ID}_arranque.mp4" "$P" <<'PY'
import subprocess, sys
import numpy as np
b = subprocess.check_output(["ffmpeg", "-v", "error", "-i", sys.argv[1], "-vf", "fps=10,scale=80:142,format=gray", "-f", "rawvideo", "-"])
a = np.frombuffer(b, np.uint8).reshape(-1, 142, 80).astype(np.float32)
d = np.abs(np.diff(a, axis=0)).mean(axis=(1, 2))
print(f"{sys.argv[2]}: arranque {100 * (d[:30] < .35).mean():.0f}% parado (tope 20%) | media 3 s {d[:30].mean():.2f} | por décima: " + " ".join(f"{v:.1f}" for v in d[:30]))
PY
