#!/bin/bash
# Graba, acelera (x1.08) y alinea la voz de cada capítulo de «Cálculo, el idioma del cambio». Reanudable.
#   estudio/serie/voces_calculo.sh            todos (dos a la vez)
#   estudio/serie/voces_calculo.sh k01_instante k03_recta
# Hermano de voces_lote.sh (serie 1, rutas de la otra máquina) y de capturas/series/agentes/voces.sh, del que toma la
# dirección "ágil" y el estiramiento con rubberband, que conserva el timbre mejor que atempo.
cd "$(dirname "$0")/../.." && export PATH=$PWD/.venv/bin:$PATH
export EST="Narradora de documental: voz limpia, cálida y segura. Ritmo ágil, con intención y energía. Sin susurrar."
uno() {
  id=$1; d=estudio/serie/$id
  if [ ! -s $d/voz.wav ]; then python estudio/voces/narra.py $d/guion_voz.txt $d/voz.wav "$EST" || { echo "$id: FALLÓ la voz"; return; }; fi
  [ -s $d/voz_108.wav ] || ffmpeg -y -v error -i $d/voz.wav -af "rubberband=tempo=1.08:transients=mixed:detector=compound:phase=laminar:formant=preserved:pitchq=quality" -ar 24000 $d/voz_108.wav
  [ -s $d/palabras.json ] || HILOS=4 python estudio/kit_alinea.py $d/guion.txt $d/voz.wav $d/palabras.json 2>&1 | tail -2 | sed "s/^/$id: /"
  echo "$id: $(ffprobe -v error -show_entries format=duration -of csv=p=0 $d/voz_108.wav) s con la voz a 1.08"
}
export -f uno
if [ $# -gt 0 ]; then printf '%s\n' "$@"; else ls -d estudio/serie/k[0-9][0-9]_* | xargs -n1 basename; fi | xargs -P 2 -I{} bash -c 'uno {}'
echo "VOCES FIN"
