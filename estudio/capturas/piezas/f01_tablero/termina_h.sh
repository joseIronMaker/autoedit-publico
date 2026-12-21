#!/usr/bin/env bash
# Versión horizontal (1920×1080, LinkedIn) de f01: mismo contenido, misma voz y la misma mezcla que la vertical.
#   FORMATO=h PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/f01_tablero/escena.py && estudio/capturas/piezas/f01_tablero/termina_h.sh
# kit_verifica no aplica (exige 1080×1920); el movimiento se mide igual. Un render a la vez (el mismo candado que termina.sh).
set -u
RAIZ="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../../.." && pwd)"; cd "$RAIZ"
export PATH="$RAIZ/.venv/bin:$PATH"
P=f01_tablero; D=estudio/capturas/piezas/$P
( flock 9
  PUB=$("$RAIZ/estudio/capturas/kit/publico_minimo.sh" f01h); trap 'rm -rf "$PUB"' EXIT
  cd estudio/remotion && mkdir -p out && timeout 2400 ./node_modules/.bin/remotion render src/pordentro/f01h/index.ts F01H out/f01h.mp4 --public-dir="$PUB" --concurrency=6 --timeout=180000 --muted --crf=16 --pixel-format=yuv420p --log=error
) 9>/tmp/estudio_capturas_render.lock || { echo "f01h: FALLÓ EL RENDER"; exit 1; }
ffmpeg -y -v error -i estudio/remotion/out/f01h.mp4 -i "$D/mezcla.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -movflags +faststart -shortest "$D/final_h.mp4" || exit 1
.venv/bin/python estudio/kit_movimiento.py "$D/final_h.mp4" | tee "$D/movimiento_final_h.txt"
[ "${1:-}" = "--sin-entrega" ] && { echo "f01h: final listo en $D/final_h.mp4 (sin copiar a Descargas)"; exit 0; }
DESC=$(wslpath -u "$(cmd.exe /c 'echo %USERPROFILE%' 2>/dev/null | tr -d '\r')" 2>/dev/null)/Downloads
[ -d "$DESC" ] || DESC=/mnt/c/Users/$(whoami)/Downloads
mkdir -p "$DESC/videos/$P" && cp "$D/final_h.mp4" "$DESC/videos/$P/${P}_horizontal.mp4" && cp "$D/copy.txt" "$DESC/videos/$P/copy.txt" && echo "ENTREGADO: $DESC/videos/$P/${P}_horizontal.mp4"
