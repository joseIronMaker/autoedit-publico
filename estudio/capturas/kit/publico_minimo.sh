#!/bin/bash
# Arma en /tmp una carpeta pública MÍNIMA para renderizar una pieza de capturas: solo enlaces a los cuadros que usa.
#   PUB=$(estudio/capturas/kit/publico_minimo.sh a05)   …   remotion render … --public-dir="$PUB"   …   rm -rf "$PUB"
# Por qué: Remotion copia la carpeta pública ENTERA a /tmp en cada empaquetado. Con todas las piezas dentro eran ~900 MB
# por llamada; varias a la vez llenaron el disco C: y tumbaron WSL (29-nov-2026). Con esto son los MB de una sola pieza.
RAIZ="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd)"
REM="$RAIZ/estudio/remotion"
PUB=$(mktemp -d /tmp/pub_min_XXXXXX)
"$RAIZ/.venv/bin/python" - "$REM/src/pordentro/$1/planos.json" <<'PY' | while read -r u; do mkdir -p "$PUB/$(dirname "$u")"; ln -s "$REM/public/$u" "$PUB/$u"; done
import json, sys
for u in sorted({"/".join(p["src"].split("/")[:2]) for p in json.load(open(sys.argv[1]))["planos"]}):
    print(u)
PY
echo "$PUB"
