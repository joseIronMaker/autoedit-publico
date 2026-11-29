"""Imprime el texto de una grabación de terminal (sin colores), para escribir el guion con la captura enfrente."""
import json, re, sys
for ruta in sys.argv[1:]:
    filas = [json.loads(l) for l in open(ruta, encoding="utf-8").read().splitlines()[1:]]
    t = "".join(f[2] for f in filas if f[1] == "o")
    t = re.sub(r"\x1b\[[0-9;?]*[a-zA-Z]|\x1b\]133;A\x07", "", t).replace("\r", "")
    t = t.split("agentes $ exit")[0]
    print(f"######## {ruta}  ({filas[-1][0]:.0f} s)"); print(t.strip()); print()
