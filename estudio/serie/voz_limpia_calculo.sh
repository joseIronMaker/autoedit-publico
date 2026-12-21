#!/bin/bash
# Graba una toma, la oye Gemini contra el guion y, si pide regenerar, vuelve a grabar. Hasta 4 intentos por capítulo.
#   estudio/serie/voz_limpia_calculo.sh k05_engranes k07_integral …
# Por qué (30-nov-2026): el TTS Lite metió artefactos o palabras deformadas en 7 de 16 tomas («pe-ya» por «perilla»,
# «segulundo», cortes al final). Las tomas rechazadas se guardan en <pieza>/_tomaN/ para poder compararlas.
cd "$(dirname "$0")/../.." && export PATH=$PWD/.venv/bin:$PATH
for id in "$@"; do
  d=estudio/serie/$id
  for intento in 1 2 3 4; do
    if [ ! -s $d/voz.wav ]; then estudio/serie/voces_calculo.sh $id | grep -v "VOCES FIN"; fi
    [ -s $d/escucha.json ] || python estudio/serie/escucha_lote.py $id | grep -v "ESCUCHA FIN"
    if python -c "import json,sys; q=json.load(open('$d/escucha.json')); sys.exit(1 if q.get('regenerar_toma') else 0)"; then
      echo "$id: TOMA LIMPIA (intento $intento)"; break
    fi
    n=$(ls -d $d/_toma* 2>/dev/null | wc -l); mkdir -p $d/_toma$((n + 1))
    mv $d/voz.wav $d/voz_108.wav $d/palabras.json $d/escucha.json $d/_toma$((n + 1))/ 2>/dev/null
    [ $intento = 4 ] && echo "$id: SIN TOMA LIMPIA tras 4 intentos"
  done
done
