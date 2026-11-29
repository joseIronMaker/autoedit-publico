"""Lanza Blender (el de Windows, que es el que ve la GPU) desde WSL y arma el resultado.

    python estudio/blender/bl.py <pieza> tira 1.5 8 20 33.2      hoja de contacto de esos segundos
    python estudio/blender/bl.py <pieza> foto 12.4               un cuadro a tamaño completo
    python estudio/blender/bl.py <pieza> render [--escala 50] [--procesos 2] [--desde 10 --hasta 20]

MEDIDO el 21-nov-2026 en esta máquina (RTX 5050, 1080x1920, misma escena):
  Blender 5.2 de Windows  EEVEE 0.74 s/cuadro | Cycles OptiX 3.1 s/cuadro
  Blender 4.5 de WSL      EEVEE 26 s/cuadro (sin GPU para dibujar: cae a software) | Cycles CUDA 10.4 s/cuadro
Por eso el render va por `blender.exe`, y los cuadros se escriben en disco de Windows (no por \\\\wsl.localhost).

Los cuadros se guardan en una carpeta cuyo nombre lleva la firma de escena + kit + tiempos + datos:
si algo de eso cambia, la carpeta es otra y no se puede colar un cuadro viejo. Un render cortado se
reanuda solo (los cuadros que ya existen se saltan).
"""
import argparse
import hashlib
import json
import shutil
import subprocess
import sys
import time
from pathlib import Path

import yaml

AQUI = Path(__file__).resolve().parent
RAIZ = AQUI.parents[1]
CFG = yaml.safe_load((RAIZ / "config.yaml").read_text(encoding="utf-8"))["estudio"]["blender"]
VENV = RAIZ / ".venv" / "bin"
FFMPEG = str(VENV / "ffmpeg") if (VENV / "ffmpeg").exists() else "ffmpeg"


def win(p):
    return subprocess.check_output(["wslpath", "-w", str(p)], text=True).strip()


def cache_win():
    """Carpeta de cuadros en disco de Windows, vista desde WSL."""
    if CFG.get("cache"):
        return Path(CFG["cache"])
    local = subprocess.check_output(["cmd.exe", "/c", "echo %LOCALAPPDATA%"], text=True, stderr=subprocess.DEVNULL, cwd="/mnt/c").strip()
    return Path(subprocess.check_output(["wslpath", "-u", local], text=True).strip()) / "autoedit-blender"


def firma(pieza):
    h = hashlib.sha1()
    comunes = sorted((AQUI / "series").glob("*/mundo.py"))          # el mundo compartido de una serie también cuenta
    for f in [AQUI / "kit_bl.py", AQUI / "corre.py", pieza / "escena.py", pieza / "tiempos.json", pieza / "datos.npz", *comunes]:
        if f.exists():
            h.update(f.read_bytes())
    return h.hexdigest()[:10]


def lanza(pieza, cuadros, escala, muestras=None, procesos=1, etiqueta="bl"):
    """cuadros = [(t, ruta_wsl)]. Reparte intercalado entre procesos y espera."""
    ps = []
    for k in range(procesos):
        mios = cuadros[k::procesos]
        if not mios:
            continue
        trabajo = Path(mios[0][1]).parent / f"_trabajo_{etiqueta}_{k}.json"
        trabajo.write_text(json.dumps({"pieza": win(pieza), "escala": escala, "muestras": muestras, "assets": win(cache_win() / "assets"),
                                       "cuadros": [(t, win(r)) for t, r in mios]}), encoding="utf-8")
        ps.append(subprocess.Popen([CFG["exe"], "-b", "--factory-startup", "-P", win(AQUI / "corre.py"), "--", win(trabajo)],
                                   stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, errors="replace"))
    # Cada proceso se lee en SU hilo. Leerlos uno tras otro dejaba al segundo bloqueado en cuanto llenaba su tubería
    # (64 KB): seguía "vivo" pero sin renderizar hasta que acababa el primero, y el render tardaba casi el doble
    # sin ningún error (21-nov-2026: el borrador cayó de 1.26 a 0.55 cuadros/s a medio camino).
    import threading
    estado = [{"cola": [], "fin": False} for _ in ps]
    hechos = [0]
    t_ini = time.time()

    def lee(k, p):
        for linea in p.stdout:
            linea = linea.rstrip()
            e = estado[k]
            e["cola"] = (e["cola"] + [linea])[-25:]
            e["fin"] = e["fin"] or linea.startswith("BL fin")
            if linea.startswith("BL cuadro"):
                hechos[0] += 1
                if hechos[0] % 100 == 0:
                    falta = (len(cuadros) - hechos[0]) * (time.time() - t_ini) / hechos[0]
                    print(f"  {hechos[0]}/{len(cuadros)} cuadros · faltan ~{falta / 60:.0f} min", flush=True)
            elif linea.startswith("BL "):
                print(f"  [{k}] {linea}", flush=True)

    hilos = [threading.Thread(target=lee, args=(k, p), daemon=True) for k, p in enumerate(ps)]
    for h in hilos:
        h.start()
    for h in hilos:
        h.join()
    mal = False
    for k, p in enumerate(ps):
        if p.wait() != 0 or not estado[k]["fin"]:
            mal = True
            print(f"  [{k}] BLENDER FALLÓ:\n    " + "\n    ".join(estado[k]["cola"][-18:]))
    if mal:
        raise SystemExit(1)


def main():
    a = argparse.ArgumentParser()
    a.add_argument("pieza")
    a.add_argument("modo", choices=["tira", "foto", "render"])
    a.add_argument("tiempos", nargs="*", type=float)
    a.add_argument("--escala", type=int)
    a.add_argument("--muestras", type=int)
    a.add_argument("--procesos", type=int, default=CFG.get("procesos", 2))
    a.add_argument("--desde", type=float, default=0.0)
    a.add_argument("--hasta", type=float)
    a.add_argument("--fps", type=int, default=30)
    a.add_argument("--salida")
    a.add_argument("--columnas", type=int, default=4)
    o = a.parse_args()
    pieza = AQUI / "piezas" / o.pieza
    if not (pieza / "escena.py").exists():
        raise SystemExit(f"No existe {pieza / 'escena.py'}")
    out = pieza / "out"
    out.mkdir(exist_ok=True)
    base = cache_win() / o.pieza
    f = firma(pieza)
    t0 = time.time()

    if o.modo in ("tira", "foto"):
        escala = o.escala or (50 if o.modo == "tira" else 100)
        d = base / f"{f}_fotos_{escala}"
        d.mkdir(parents=True, exist_ok=True)
        cuadros = [(t, d / f"t_{t:08.3f}.png") for t in o.tiempos]
        lanza(pieza, cuadros, escala, o.muestras, 1, "foto")
        from PIL import Image, ImageDraw
        if o.modo == "foto":
            for t, r in cuadros:
                dest = Path(o.salida) if o.salida else out / f"foto_{t:07.2f}.png"
                shutil.copy(r, dest)
                print(dest)
        else:
            ims = [Image.open(r).convert("RGB") for _, r in cuadros]
            w, h = ims[0].size
            col = min(len(ims), o.columnas)
            fil = -(-len(ims) // col)
            hoja = Image.new("RGB", (col * w + (col + 1) * 8, fil * (h + 34) + 8), (20, 20, 22))
            dib = ImageDraw.Draw(hoja)
            for i, ((t, _), im) in enumerate(zip(cuadros, ims)):
                x, y = 8 + (i % col) * (w + 8), 8 + (i // col) * (h + 34)
                hoja.paste(im, (x, y + 26))
                dib.text((x + 4, y + 6), f"{t:.2f} s", fill=(235, 235, 235))
            dest = Path(o.salida) if o.salida else out / "tira.jpg"
            hoja.save(dest, quality=90)
            print(dest)
        print(f"{time.time() - t0:.0f} s")
        return

    # render completo
    tj = json.loads((pieza / "tiempos.json").read_text(encoding="utf-8"))
    escala = o.escala or 100
    hasta = o.hasta if o.hasta is not None else tj["dur"]
    for viejo in base.glob("*_render_*") if base.exists() else []:
        if not viejo.name.startswith(f):
            shutil.rmtree(viejo, ignore_errors=True)      # cuadros de una versión anterior de la escena
    d = base / f"{f}_render_{escala}_{o.fps}"
    d.mkdir(parents=True, exist_ok=True)
    n0, n1 = int(round(o.desde * o.fps)), int(round(hasta * o.fps))
    cuadros = [(n / o.fps, d / f"f_{n:06d}.png") for n in range(n0, n1)]
    faltan = [c for c in cuadros if not c[1].exists()]
    print(f"{o.pieza}: {len(cuadros)} cuadros ({len(faltan)} por hacer), escala {escala}%, firma {f}"
          + ("  ·  TIEMPOS PROVISIONALES (aún sin voz)" if tj.get("provisional") else ""), flush=True)
    if faltan:
        lanza(pieza, faltan, escala, o.muestras, o.procesos, "render")
    sufijo = "" if (o.desde == 0 and o.hasta is None and escala == 100) else f"_{escala}_{o.desde:g}-{hasta:g}"
    mp4 = Path(o.salida) if o.salida else out / f"{o.pieza.split('_')[0]}{sufijo}.mp4"
    subprocess.run([FFMPEG, "-y", "-v", "error", "-framerate", str(o.fps), "-start_number", str(n0), "-i", str(d / "f_%06d.png"),
                    "-frames:v", str(len(cuadros)), "-c:v", "libx264", "-crf", "15", "-preset", "slow", "-pix_fmt", "yuv420p",
                    "-movflags", "+faststart", str(mp4)], check=True)
    print(f"{mp4}  ({time.time() - t0:.0f} s)")


if __name__ == "__main__":
    main()
