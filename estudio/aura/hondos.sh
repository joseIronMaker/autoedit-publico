#!/bin/bash
# hondos.sh v…: profundidad y recorte de todas las imágenes de cada video
A="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"; B="$(cd "$A/../../.venv/bin" && pwd)"; export PATH="$B:$PATH"
cd "$A"; for v in "$@"; do nice python hondo.py $v $(ls $v/arte/*.png | xargs -n1 basename | sed "s/.png//"); done; echo LISTO
