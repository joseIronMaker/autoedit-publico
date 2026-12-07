"""Fotografía las páginas del artículo (ProyectoFinal_Balbuena_Palma_Jose_Angel.pdf) que respaldan las cifras del video,
y deja en articulo/cajas.json la caja en píxeles de cada texto buscado (para encuadrar y resaltar sin medir a ojo).
    ~/.venvs/apex-nn/bin/python c03_articulo.py"""
import json, pathlib
import pymupdf

AQUI = pathlib.Path(__file__).resolve().parent
PDF = "/home/josec/APEX/simulation/paper/ProyectoFinal_Balbuena_Palma_Jose_Angel.pdf"
DPI = 220
BUSCA = ["TABLA I", "TABLA IV", "CNN propuesta", "U-Net ajustada", "Fig. 6.", "Fig. 7.", "Fig. 2.", "CNN + PPO", "Actual (clásico + ley P)",
         "sale a 19", "sale a 53", "0.66", "0.58", "5.18", "1.92", "NARX", "Control neuronal basado"]
d = pymupdf.open(PDF)
out = AQUI / "articulo"; out.mkdir(exist_ok=True)
k = DPI / 72
cajas = {}
for i, pg in enumerate(d):
    pg.get_pixmap(dpi=DPI).save(out / f"pag{i + 1}.png")
    for t in BUSCA:
        for r in pg.search_for(t):
            cajas.setdefault(t, []).append({"pag": i + 1, "caja": [round(r.x0 * k), round(r.y0 * k), round(r.x1 * k), round(r.y1 * k)]})
    # figuras: cajas de las imágenes y dibujos de la página
    for j, im in enumerate(pg.get_image_info()):
        b = im["bbox"]; cajas.setdefault("_img", []).append({"pag": i + 1, "caja": [round(b[0] * k), round(b[1] * k), round(b[2] * k), round(b[3] * k)]})
(out / "cajas.json").write_text(json.dumps(cajas, indent=0, ensure_ascii=False))
print(len(d), "páginas;", {t: [c["pag"] for c in v] for t, v in cajas.items() if t != "_img"})
