"""Baja materiales fotográficos CC0 de Poly Haven (sin cuenta ni clave) para usarlos en Blender.

    python estudio/blender/polyhaven.py metal_plate concrete_floor_worn_001 [--res 2k]

Deja cada material en <cache>/assets/polyhaven/<id>/ con nombres fijos: diff, nor, rough, metal, disp, ao (.jpg).
Los assets son CC0 (uso libre, sin crédito obligatorio). Se usa la API pública de polyhaven.com.
"""
import json
import sys
import urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from bl import cache_win  # noqa: E402

MAPAS = {"Diffuse": "diff", "nor_gl": "nor", "Rough": "rough", "Metal": "metal", "Displacement": "disp", "AO": "ao"}


def pide(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "autoedit-estudio/1.0"}), timeout=90).read()


def baja(ident, res="2k"):
    d = cache_win() / "assets" / "polyhaven" / ident
    d.mkdir(parents=True, exist_ok=True)
    info = json.loads(pide(f"https://api.polyhaven.com/files/{ident}"))
    hechos = []
    for mapa, corto in MAPAS.items():
        f = info.get(mapa, {}).get(res, {}).get("jpg")
        if not f:
            continue
        dest = d / f"{corto}.jpg"
        if not dest.exists():
            dest.write_bytes(pide(f["url"]))
        hechos.append(corto)
    print(f"{ident}: {', '.join(hechos)}")
    return d


if __name__ == "__main__":
    a = [x for x in sys.argv[1:] if not x.startswith("--")]
    res = sys.argv[sys.argv.index("--res") + 1] if "--res" in sys.argv else "2k"
    for i in a:
        if i != res:
            baja(i, res)
