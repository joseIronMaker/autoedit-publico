"""Tiempos PROVISIONALES para animar antes de tener la voz: reparte el guion a un ritmo fijo.

    python estudio/blender/provisional.py <pieza> [ppm]

Escribe `tiempos.json` con "provisional": true. NO sustituye a la voz real: en cuanto exista `voz.wav`,
`partitura.py` reescribe `tiempos.json` con los tiempos alineados y el render se rehace solo (la firma cambia).
"""
import json
import sys
from pathlib import Path

pieza = Path(__file__).resolve().parent / "piezas" / sys.argv[1]
ppm = float(sys.argv[2]) if len(sys.argv) > 2 else 172      # 160 ppm de la narradora x 1.08 del lote
palabras, t = [], 0.35
for w in (pieza / "guion.txt").read_text(encoding="utf-8").split():
    d = 60 / ppm * (0.55 + 0.45 * min(len(w), 12) / 5.2)   # las palabras largas duran más
    palabras.append({"w": w, "s": round(t, 3), "e": round(t + d * .92, 3)})
    t += d + (0.42 if w[-1] in ".?" else 0.2 if w[-1] in ",:" else 0)
(pieza / "tiempos.json").write_text(json.dumps({"provisional": True, "dur": round(t + 2.2, 3), "palabras": palabras}, ensure_ascii=False), encoding="utf-8")
print(f"{len(palabras)} palabras, {t + 2.2:.1f} s (provisional, {ppm:g} ppm)")
