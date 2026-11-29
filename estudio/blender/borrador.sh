#!/usr/bin/env bash
# Borrador CON AUDIO de una o varias piezas de Blender (mitad de tamaño, 24 fps, 32 muestras), en fila.
#   estudio/blender/borrador.sh f02_leer f03_examen     → piezas/<id>/out/borrador.mp4 y Descargas/videos/borradores/
set -u
RAIZ="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"; cd "$RAIZ"
export PATH="$RAIZ/.venv/bin:$PATH"
DESC=$(wslpath -u "$(cmd.exe /c 'echo %USERPROFILE%' 2>/dev/null | tr -d '\r')")/Downloads/videos/borradores
mkdir -p "$DESC"
for P in "$@"; do
  D=estudio/blender/piezas/$P
  .venv/bin/python estudio/blender/bl.py "$P" render --escala 50 --fps 24 --muestras 32 --procesos 1 --salida "$D/out/borrador_mudo.mp4" > "$D/out/borrador.log" 2>&1
  [ -s "$D/out/borrador_mudo.mp4" ] || { echo "$P: FALLÓ ($(tail -1 "$D/out/borrador.log"))"; continue; }
  ffmpeg -y -v error -i "$D/out/borrador_mudo.mp4" -i "$D/mezcla.wav" -c:v copy -c:a aac -b:a 192k -shortest "$D/out/borrador.mp4" \
    && cp "$D/out/borrador.mp4" "$DESC/${P}_borrador.mp4" && echo "$P: borrador listo ($(date +%H:%M))"
done
