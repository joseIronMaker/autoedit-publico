#!/usr/bin/env bash
# Render final de una pieza de Blender: renderiza (reanudable), une la mezcla, verifica y la deja en Descargas.
#   estudio/blender/termina.sh r03_riemann
# Hermano de estudio/kit_termina.sh (Remotion). Requiere mezcla.wav, copy.txt y guion.txt en la pieza.
set -u
RAIZ="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"; cd "$RAIZ"
export PATH="$RAIZ/.venv/bin:$PATH"
P=$1; ID=${P%%_*}; D=estudio/blender/piezas/$P
.venv/bin/python estudio/blender/bl.py "$P" render --escala 100 --fps 30 --muestras 64 --salida "$D/out/${ID}_imagen.mp4"
[ -s "$D/out/${ID}_imagen.mp4" ] || { echo "$P: FALLÓ EL RENDER"; exit 1; }
ffmpeg -y -v error -i "$D/out/${ID}_imagen.mp4" -i "$D/mezcla.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -movflags +faststart -shortest "$D/final.mp4" || exit 1
.venv/bin/python estudio/kit_verifica.py "$D/final.mp4" "$D/copy.txt" || { echo "$P: NO PASA LA VERIFICACIÓN"; exit 1; }
.venv/bin/python estudio/kit_escucha.py "$D/mezcla.wav" "$D/guion.txt" | tee "$D/escucha_final.txt"
DESC=$(wslpath -u "$(cmd.exe /c 'echo %USERPROFILE%' 2>/dev/null | tr -d '\r')")/Downloads
mkdir -p "$DESC/videos/$P" && cp "$D/final.mp4" "$DESC/videos/$P/$P.mp4" && cp "$D/copy.txt" "$DESC/videos/$P/copy.txt" && echo "ENTREGADO: $DESC/videos/$P/$P.mp4"
