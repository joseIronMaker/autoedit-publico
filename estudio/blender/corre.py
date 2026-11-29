"""Lo que Blender ejecuta: carga la pieza, monta el mundo y renderiza los cuadros pedidos.

No se llama a mano: lo lanza `bl.py`.  blender -b --factory-startup -P corre.py -- <trabajo.json>
"""
import importlib.util
import json
import os
import sys
import time
from pathlib import Path

import bpy

trabajo = json.loads(Path(sys.argv[sys.argv.index("--") + 1]).read_text(encoding="utf-8"))
sys.path.insert(0, str(Path(__file__).parent))
import kit_bl as K  # noqa: E402

pieza = Path(trabajo["pieza"])
K.ASSETS = Path(trabajo["assets"])
spec = importlib.util.spec_from_file_location("escena", pieza / "escena.py")
escena = importlib.util.module_from_spec(spec)
spec.loader.exec_module(escena)

t0 = time.time()
escena.monta(K)
sc = bpy.context.scene
sc.render.resolution_percentage = trabajo["escala"]
if trabajo.get("muestras"):
    sc.eevee.taa_render_samples = trabajo["muestras"]
print(f"BL montada en {time.time() - t0:.1f} s", flush=True)
fps = sc.render.fps
hechos = 0
for n, (t, salida) in enumerate(trabajo["cuadros"]):
    if os.path.exists(salida):
        continue
    sc.frame_current = int(round(t * fps))
    escena.cuadro(K, t)
    sc.render.filepath = salida
    t1 = time.time()
    bpy.ops.render.render(write_still=True)
    hechos += 1
    print(f"BL cuadro {n + 1}/{len(trabajo['cuadros'])} t={t:.2f} {time.time() - t1:.2f} s", flush=True)
print(f"BL fin: {hechos} cuadros en {time.time() - t0:.1f} s", flush=True)
