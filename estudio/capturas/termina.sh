#!/usr/bin/env bash
# Render final de un capítulo de capturas reales: renderiza, une la mezcla, verifica y lo deja en Descargas.
#   estudio/capturas/termina.sh p01_peticion [--sin-entrega]
# Hermano de estudio/kit_termina.sh y de estudio/blender/termina.sh. Requiere planos.json (escena.py), mezcla.wav
# (partitura.py), copy.txt y guion.txt. Un render a la vez (candado), para no pelear por los núcleos.
set -u
RAIZ="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"; cd "$RAIZ"
export PATH="$RAIZ/.venv/bin:$PATH"
P=$1; ID=${P%%_*}; UP=$(echo "$ID" | tr a-z A-Z); D=estudio/capturas/piezas/$P
# --solo-audio: la imagen no cambió (solo la mezcla): no se vuelve a renderizar.
[ "${2:-}" = "--solo-audio" ] && [ -s "estudio/remotion/out/$ID.mp4" ] || ( flock 9
  PUB=$("$RAIZ/estudio/capturas/kit/publico_minimo.sh" "$ID"); trap 'rm -rf "$PUB"' EXIT       # carpeta pública mínima: ver publico_minimo.sh
  cd estudio/remotion && mkdir -p out && timeout 2400 ./node_modules/.bin/remotion render "src/pordentro/$ID/index.ts" "$UP" "out/$ID.mp4" --public-dir="$PUB" --concurrency=6 --timeout=180000 --muted --crf=16 --pixel-format=yuv420p --log=error
) 9>/tmp/estudio_capturas_render.lock || { echo "$P: FALLÓ EL RENDER"; exit 1; }
ffmpeg -y -v error -i "estudio/remotion/out/$ID.mp4" -i "$D/mezcla.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -movflags +faststart -shortest "$D/final.mp4" || exit 1
# Una captura real sobre fondo oscuro cambia pocos píxeles aunque la cámara se mueva y el texto se teclee. La referencia
# de este formato es el tutorial de pantalla que José aprobó ("estuvo perfecto el video", uo-plataforma): medido con el
# mismo kit, 73% de cuadros «parados» y un tramo quieto de 5.9 s (uo-video2: 61% y 12.7 s). El tope de esta rama es ese:
# 70% y 6 s. El arranque sí se exige igual que a todos (los 3 primeros segundos se tienen que mover), y lo demás de la
# puerta (audio, final cerrado, copy) también. p01 quedó en 30%; p02, el más de lectura, en 65% antes de ajustarlo.
VERIFICA_PARADOS=70 VERIFICA_RACHA=6.0 .venv/bin/python estudio/kit_verifica.py "$D/final.mp4" "$D/copy.txt" || { echo "$P: NO PASA LA VERIFICACIÓN"; exit 1; }
.venv/bin/python estudio/kit_movimiento.py "$D/final.mp4" | tee "$D/movimiento_final.txt"
.venv/bin/python estudio/kit_escucha.py "$D/mezcla.wav" "$D/guion.txt" | tee "$D/escucha_final.txt"
[ "${2:-}" = "--sin-entrega" ] && { echo "$P: final listo en $D/final.mp4 (sin copiar a Descargas)"; exit 0; }
# Si WSL arrancó sin puente a Windows (cmd.exe no corre), la carpeta de Descargas se toma por su ruta de siempre.
DESC=$(wslpath -u "$(cmd.exe /c 'echo %USERPROFILE%' 2>/dev/null | tr -d '\r')" 2>/dev/null)/Downloads
[ -d "$DESC" ] || DESC=/mnt/c/Users/$(whoami)/Downloads
mkdir -p "$DESC/videos/$P" && cp "$D/final.mp4" "$DESC/videos/$P/$P.mp4" && cp "$D/copy.txt" "$DESC/videos/$P/copy.txt" && echo "ENTREGADO: $DESC/videos/$P/$P.mp4"
