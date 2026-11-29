"""El tablero real de la fábrica durante una corrida: sus fotos con hora y dónde está la tarjeta en cada una."""
import json
from pathlib import Path


def fotos(carpeta):
    """[(segundos desde la primera foto, ruta)] de una carpeta de `captura_web.mjs serie`."""
    carpeta = Path(carpeta)
    idx = [json.loads(l) for l in (carpeta / "indice.jsonl").read_text().splitlines() if l.strip()]
    t0 = idx[0]["t"]
    return [(e["t"] - t0, carpeta / e["archivo"]) for e in idx], t0


def tarjeta(cap, t):
    """Caja (x0, y0, x1, y1) de la primera tarjeta de trabajo en la foto del tiempo t: se busca su fondo, no se mide a ojo.
    En la columna x = 60 una tarjeta es el primer tramo largo que no es fondo de página (un título de estación mide ~25 px)."""
    from PIL import Image
    archivo = [a for tc, a in cap.cuadros if tc <= t + 1e-6][-1]
    im = Image.open(cap.dir / archivo).convert("RGB")
    fondo = im.getpixel((3, 3))
    col = [sum(abs(a - b) for a, b in zip(im.getpixel((60, y)), fondo)) > 14 for y in range(im.height)]
    y = 100
    while y < im.height:
        if col[y]:
            y1 = y
            while y1 < im.height and col[y1]:
                y1 += 1
            if y1 - y >= 120:
                return 30, y - 2, im.width - 30, y1 + 2
            y = y1
        y += 1
    raise SystemExit(f"no encontré una tarjeta en {archivo}")


def casillas(cap, t, n=0):
    """Caja (x0, y0, x1, y1) de la n-ésima fila de casillas (gate · code · verif · adv) de la tarjeta, en la foto del tiempo t.
    Una casilla es verde o naranja y el resto de la tarjeta es gris azulado: se buscan las franjas donde domina el rojo o el verde."""
    from PIL import Image
    x0, y0, x1, y1 = tarjeta(cap, t)
    archivo = [a for tc, a in cap.cuadros if tc <= t + 1e-6][-1]
    im = Image.open(cap.dir / archivo).convert("RGB")
    con_color = []
    for y in range(int(y0), int(y1)):
        fila = [im.getpixel((x, y)) for x in range(80, im.width - 60, 6)]
        # El gris de la tarjeta tira a azul (32, 34, 44); una casilla, a verde (38, 64, 54) o a naranja (67, 58, 53).
        con_color.append(sum(1 for r, g, b in fila if max(r, g) > b + 4) > 12)
    franjas, y = [], 0
    while y < len(con_color):
        if con_color[y]:
            z = y
            while z < len(con_color) and con_color[z]:
                z += 1
            if z - y >= 14:
                franjas.append((y0 + y, y0 + z))
            y = z
        y += 1
    if n >= len(franjas):
        raise SystemExit(f"la tarjeta de {archivo} tiene {len(franjas)} filas de casillas, no {n + 1}")
    a, b = franjas[n]
    return x0 + 20, a - 6, x1 - 20, b + 6
