#!/bin/bash
# revisa_final.sh <video> : integridad, reglas del estudio y hoja de cuadros sacada del MP4 final
A="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"; B="$(cd "$A/../../.venv/bin" && pwd)"; export PATH="$B:$PATH"; cd "$A"; mkdir -p rev; v=$1; f=finales/$v.mp4
e=$(ffmpeg -v error -i $f -f null - 2>&1 | wc -l); i=$(ffmpeg -i $f 2>&1 | grep -oE "Duration: [0-9:.]+|[0-9]{3,4}x[0-9]{3,4}|[0-9.]+ fps" | tr '\n' ' ')
k=$(python ../kit_verifica.py $f copys/$v.txt 2>&1 | tr '\n' ' ')
ffmpeg -y -v error -skip_frame nokey -i $f -vf "fps=1/2.3,scale=170:-2,tile=12x3" -frames:v 1 -q:v 3 rev/final_$v.jpg 2>/dev/null
echo "$v | errores $e | $i | $k"
