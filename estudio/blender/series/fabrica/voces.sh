#!/bin/bash
# Graba, acelera (x1.08) y alinea la voz de cada capítulo. Uso: voces.sh [ids...]   (sin ids = los seis)
cd "$(dirname "$0")/../../../.." && export PATH=$PWD/.venv/bin:$PATH
EST="Narradora de documental: voz limpia, cálida y segura. Ritmo ágil, con intención y energía. Sin susurrar."
for id in ${@:-f01_linea f02_leer f03_examen f04_reglas f05_maquina f06_luz}; do
  d=estudio/blender/piezas/$id
  if [ ! -s $d/voz.wav ]; then python estudio/voces/narra.py $d/guion_voz.txt $d/voz.wav "$EST" || { echo "$id: FALLO voz"; continue; }; fi
  ffmpeg -y -v error -i $d/voz.wav -af atempo=1.08 $d/voz_108.wav
  [ -s $d/palabras.json ] || python estudio/kit_alinea.py $d/guion.txt $d/voz.wav $d/palabras.json >/dev/null 2>&1
  echo "$id: $(ffprobe -v error -show_entries format=duration -of csv=p=0 $d/voz_108.wav) s, $(python -c "import json;print(len(json.load(open('$d/palabras.json'))))") palabras alineadas"
done
