"""Perfil de movimiento por segundo (misma medida que kit_verifica) con la palabra que suena ahí."""
import json, subprocess, sys
import numpy as np
mp4, pal = sys.argv[1], json.load(open(sys.argv[2]))
b = subprocess.check_output(["ffmpeg", "-v", "error", "-i", mp4, "-vf", "fps=10,scale=80:142,format=gray", "-f", "rawvideo", "-"])
x = np.frombuffer(b, np.uint8).reshape(-1, 142, 80).astype(np.float32)
d = np.abs(np.diff(x, axis=0)).mean(axis=(1, 2))
W = pal if isinstance(pal, list) else pal.get("palabras", pal)
for s in range(0, len(d) // 10 + 1):
    q = d[s * 10:(s + 1) * 10]
    if not len(q): break
    par = (q < .35).mean()
    w = " ".join(p["w"] for p in W if s <= p["s"] < s + 1)
    print(f"{s:3d}s {q.mean():5.2f} {'#' * int(par * 10):10s} {w}")
