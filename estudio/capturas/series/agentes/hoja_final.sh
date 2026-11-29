#!/bin/bash
# Una hoja con 12 cuadros repartidos del video FINAL de una clase (para la última mirada antes de entregar).
#   hoja_final.sh a05_grafo [salida.jpg]
cd "$(dirname "$0")/../../../.." && export PATH=$PWD/.venv/bin:$PATH
f=estudio/capturas/piezas/$1/final.mp4
sal=${2:-/tmp/claude-1000/-home-josec-tiktok/19f43e6b-733a-4c60-9e09-96c43682201a/scratchpad/finales/$1.jpg}
mkdir -p "$(dirname "$sal")"
n=$(ffprobe -v error -select_streams v:0 -count_packets -show_entries stream=nb_read_packets -of csv=p=0 "$f")
n=${n//[^0-9]/}; paso=$(( (n - 40) / 11 ))
ffmpeg -y -v error -i "$f" -vf "select='not(mod(n-12\,$paso))',scale=600:-2,tile=6x2:padding=4:color=0x555555" -vsync 0 -frames:v 1 -q:v 3 "$sal" && echo "$sal"
