#!/usr/bin/env bash
# Renders finales de «La fábrica sin luz», uno tras otro. Reanudable: termina.sh salta los cuadros ya hechos.
cd "$(dirname "${BASH_SOURCE[0]}")/../.."
sed -i 's/GAL_TXT = ("REGLA 12", "REGLA 13", "REGLA 14")/GAL_TXT = ("REGLA", "REGLA", "REGLA")/' estudio/blender/piezas/f04_reglas/escena.py
for p in f01_linea f02_leer f03_examen f04_reglas f05_maquina f06_luz; do
  [ -s "/mnt/c/Users/josec/Downloads/videos/$p/$p.mp4" ] && { echo "$p: ya entregado"; continue; }
  echo "== $p empieza $(date +%H:%M)"
  estudio/blender/termina.sh "$p" 2>&1 | tail -5
  # entregado: fuera sus cuadros (15-18 GB por capítulo; el 22-nov llenaron el disco C: y tumbaron la fila)
  [ -s "/mnt/c/Users/josec/Downloads/videos/$p/$p.mp4" ] && rm -rf "/mnt/c/Users/josec/AppData/Local/autoedit-blender/$p"
done
echo "FILA TERMINADA $(date +%H:%M)"
