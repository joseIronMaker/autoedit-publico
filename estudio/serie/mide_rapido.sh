#!/bin/bash
# Mide el movimiento de una pieza SIN el render final: la renderiza a medio tamaño (~3-4 min), corre la misma
# medida que la puerta (kit_verifica) e imprime los segundos quietos con la palabra que suena ahí.
#   estudio/serie/mide_rapido.sh k01            (id de remotion/src/serie/<id>)
# Por qué (30-nov-2026): el primer render de k01 salió con 62% de cuadros parados y solo se supo al final, tras 12 min.
# La medida baja la imagen a 80×142, pero a un cuarto de tamaño salía MÁS movida que el final (k01: 7% contra 13% parados): a medio tamaño se parece más. Toma el mismo candado que los renders.
cd "$(dirname "$0")/../remotion" && export PATH=$(cd ../.. && pwd)/.venv/bin:$PATH
ID=$1; UP=$(echo "$ID" | tr a-z A-Z); OUT=/tmp/mide_${ID}_$$.mp4; PUB=$(mktemp -d /tmp/pub_vacio_XXXXXX)
( flock 9; timeout 1200 ./node_modules/.bin/remotion render src/serie/$ID/index.ts $UP $OUT --public-dir=$PUB --scale=0.5 --concurrency=4 --muted --log=error > /dev/null 2>&1 ) 9>/tmp/estudio_capturas_render.lock
rm -rf $PUB
[ -s $OUT ] || { echo "$ID: no salió el render rápido"; exit 1; }
python ../kit_movimiento.py $OUT
echo "segundos con 5+ de 10 cuadros parados (# = cuadros parados):"
python ../serie/perfil_mov.py $OUT src/serie/$ID/palabras.json | awk '{ if ($3 ~ /#####/) print }'
rm -f $OUT
