#!/usr/bin/env bash
# Render final de un capítulo de «Cálculo, el idioma del cambio»: renderiza, une la mezcla, verifica y lo deja en Descargas.
#   estudio/serie/termina_calculo.sh k01_instante [--solo-audio] [--sin-entrega]
# Hermano de estudio/kit_termina.sh (serie 1, rutas de la otra máquina y /usr/bin/google-chrome, que aquí no existe) y de
# estudio/capturas/termina.sh, del que toma el navegador que descarga Remotion y el candado de render compartido.
# Requiere mezcla.wav (partitura.py), copy.txt y guion.txt. Un render a la vez en toda la máquina.
set -u
RAIZ="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"; cd "$RAIZ"
export PATH="$RAIZ/.venv/bin:$PATH"
P=$1; ID=${P%%_*}; UP=$(echo "$ID" | tr a-z A-Z); D=estudio/serie/$P
SOLO=0; ENTREGA=1; for a in "${@:2}"; do [ "$a" = "--solo-audio" ] && SOLO=1; [ "$a" = "--sin-entrega" ] && ENTREGA=0; done
if [ $SOLO = 0 ] || [ ! -s "estudio/remotion/out/$ID.mp4" ]; then
  ( flock 9
    # Carpeta pública VACÍA: estas piezas no usan archivos, y Remotion copiaría a /tmp los 656 MB de public/ en cada render
    # (lo que llenó C: y tumbó WSL el 29-nov-2026).
    PUB=$(mktemp -d /tmp/pub_vacio_XXXXXX); trap 'rm -rf "$PUB"' EXIT
    cd estudio/remotion && mkdir -p out && timeout 2400 ./node_modules/.bin/remotion render "src/serie/$ID/index.ts" "$UP" "out/$ID.mp4" --public-dir="$PUB" --concurrency=6 --timeout=180000 --muted --crf=15 --pixel-format=yuv420p --log=error
  ) 9>/tmp/estudio_capturas_render.lock || { echo "$P: FALLÓ EL RENDER"; exit 1; }
fi
ffmpeg -y -v error -i "estudio/remotion/out/$ID.mp4" -i "$D/mezcla.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -movflags +faststart -shortest "$D/final.mp4" || exit 1
.venv/bin/python estudio/kit_verifica.py "$D/final.mp4" "$D/copy.txt" || { echo "$P: NO PASA LA VERIFICACIÓN"; exit 1; }
.venv/bin/python estudio/kit_movimiento.py "$D/final.mp4" | tee "$D/movimiento_final.txt"
.venv/bin/python estudio/kit_escucha.py "$D/mezcla.wav" "$D/guion.txt" | tee "$D/escucha_final.txt"
[ $ENTREGA = 0 ] && { echo "$P: final listo en $D/final.mp4 (sin copiar a Descargas)"; exit 0; }
DESC=$(wslpath -u "$(cmd.exe /c 'echo %USERPROFILE%' 2>/dev/null | tr -d '\r')" 2>/dev/null)/Downloads
[ -d "$DESC" ] || DESC=/mnt/c/Users/$(whoami)/Downloads
mkdir -p "$DESC/videos/calculo/$P" && cp "$D/final.mp4" "$DESC/videos/calculo/$P/$P.mp4" && cp "$D/copy.txt" "$DESC/videos/calculo/$P/copy.txt" && echo "ENTREGADO: $DESC/videos/calculo/$P/$P.mp4"
