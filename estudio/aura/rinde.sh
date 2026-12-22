#!/bin/bash
# rinde.sh <video> [sub] [tramos] : tramos en paralelo → une → sonido. Solo borra los tramos que él mismo creó.
A="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"; B="$(cd "$A/../../.venv/bin" && pwd)"; export PATH="$B:$PATH"; R="$A"; cd $R/motor; V=$1; SUB=${2:-4}; N=${3:-2}; F=ffmpeg; T=salida/tr_$V; mkdir -p $T; rm -f $T/*.mp4 $T/*.ok $T/*.log $T/l.txt
D=$(python3 -c "import json;print(json.load(open('src/$V/duracion.json'))['dur'])")
for i in $(seq 0 $((N-1))); do r=$(python3 -c "d=$D;n=$N;i=$i;q=lambda k:round(round(d*k/n*30)/30,4);print(q(i),q(i+1))"); ( for k in 1 2 3; do LIMITE=320 node motor.mjs video $V $T/$i.mp4 $r $SUB > $T/$i.log 2>&1; grep -E "ERROR|LÍMITE|dibujado|falta" $T/$i.log; grep -q dibujado $T/$i.log && { touch $T/$i.ok; break; }; done ) & sleep .5; done; wait
for i in $(seq 0 $((N-1))); do [ -f $T/$i.ok ] && [ -s $T/$i.mp4 ] || { echo "FALTA TRAMO $i"; exit 1; }; echo "file '$i.mp4'"; done > $T/l.txt
mkdir -p $R/finales; $F -y -v error -f concat -i $T/l.txt -i $R/$V/mezcla.wav -map 0:v -map 1:a -c:v libx264 -preset medium -crf 20 -maxrate 16M -bufsize 32M -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -c:a aac -b:a 256k -shortest -movflags +faststart $R/finales/$V.mp4 && rm -rf $T && ls -la $R/finales/$V.mp4
