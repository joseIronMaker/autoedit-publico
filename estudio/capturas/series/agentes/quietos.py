"""Dónde se queda quieto un video: la misma medida que kit_verifica.py (10 cuadros/s, 80x142, diferencia < .35)."""
import subprocess, sys
import numpy as np
b = subprocess.check_output(["ffmpeg", "-v", "error", "-i", sys.argv[1], "-vf", "fps=10,scale=80:142,format=gray", "-f", "rawvideo", "-"])
x = np.frombuffer(b, np.uint8).reshape(-1, 142, 80).astype(np.float32)
d = np.abs(np.diff(x, axis=0)).mean(axis=(1, 2))
print(f"arranque: {100 * (d[:30] < .35).mean():.0f}% quieto (tope 20%)")
q, i0 = d < .35, None
for i, v in enumerate(list(q) + [False]):
    if v and i0 is None: i0 = i
    if not v and i0 is not None:
        if (i - i0) / 10 >= 3: print(f"quieto {i0 / 10:.1f} → {i / 10:.1f} s ({(i - i0) / 10:.1f} s)")
        i0 = None
