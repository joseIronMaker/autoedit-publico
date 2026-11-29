#!/bin/bash
# Graba, acelera (x1.08) y alinea la voz de cada capítulo. Uso: voces.sh [ids...]   (sin ids = los siete)
cd "$(dirname "$0")/../../../.." && export PATH=$PWD/.venv/bin:$PATH
EST="Narradora de documental: voz limpia, cálida y segura. Ritmo ágil, con intención y energía. Sin susurrar."
for id in ${@:-p01_peticion p02_jueces p03_ganchos p04_cuarto p05_olvido p06_modelo p07_reta}; do
  d=estudio/capturas/piezas/$id
  if [ ! -s $d/voz.wav ]; then python estudio/voces/narra.py $d/guion_voz.txt $d/voz.wav "$EST" || { echo "$id: FALLO voz"; continue; }; fi
  ffmpeg -y -v error -i $d/voz.wav -af atempo=1.08 $d/voz_108.wav
  [ -s $d/palabras.json ] || python estudio/kit_alinea.py $d/guion.txt $d/voz.wav $d/palabras.json 2>&1 | tail -2
  echo "$id: $(ffprobe -v error -show_entries format=duration -of csv=p=0 $d/voz_108.wav) s, $(python -c "import json;print(len(json.load(open('$d/palabras.json'))))") palabras alineadas"
done
