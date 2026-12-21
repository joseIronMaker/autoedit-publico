"""a02 · ReAct: razona, actúa, observa. Y otra vuelta (segunda versión: la pastelería).

Se entiende solo: abre con el WhatsApp de un cliente de Texas que quiere el precio en dólares y cierra con la respuesta en el
teléfono. Dos tramos animados (`anim/a02.ts`: la comanda recibe tres sellos por vuelta, RAZONA, ACTÚA y OBSERVA; el 690 que
observó la vuelta 1 brinca al argumento de la vuelta 2) y, entre los dos, la prueba: la corrida real, el código y la página
del artículo en arxiv.org. Los textos de la animación salen de la corrida real (`cast/01_corre.cast`) y los tiempos, de la voz.
La corrida hizo TRES llamadas al modelo, una tras otra (VUELTA 1 a los 7.3 s, VUELTA 2 a los 10.4, VUELTA 3 a los 16.1): la
segunda pidió el tipo de cambio de 690 pesos, el precio que observó la primera.

    PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a02_react/escena.py
"""
import json
import re
import sys
from pathlib import Path

import numpy as np
from PIL import Image

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from clase import Clase  # noqa: E402

P = Clase(AQUI, "a02", 2, "ReAct")
T = P.T
CURSO = Path.home() / "tiktok/curso-agentes"
DIBUJO = "dibujo · con los datos de la corrida real"


def por_renglones(origen, destino, marcas, hueco=.05):
    """La corrida imprime `VUELTA`, `razona`, `actúa` y `observa` en el mismo milisegundo (el modelo ya contestó) y el
    reproductor los junta en un solo cuadro. Esta copia no cambia ni una letra de la salida: solo parte donde empieza cada
    renglón de `marcas` y separa esos trozos `hueco` segundos, para que el `tmap` traiga cada uno cuando la voz lo nombra."""
    lineas = Path(origen).read_text(encoding="utf-8").splitlines()
    corta = re.compile("(?<=\r\n)(?=" + "|".join(re.escape(m) for m in marcas) + ")")
    sal, corr, ultimo = [lineas[0]], 0.0, -9.0
    for l in lineas[1:]:
        t, tipo, dato = json.loads(l)
        for trozo in (corta.split(dato) if tipo == "o" else [dato]):
            if tipo == "o" and len(trozo) > 2:                     # una salida del programa (una tecla es una sola letra)
                corr += max(0.0, hueco - (t + corr - ultimo))
                ultimo = t + corr
            sal.append(json.dumps([round(t + corr, 4), tipo, trozo]))
    texto = "\n".join(sal) + "\n"
    if not Path(destino).exists() or Path(destino).read_text(encoding="utf-8") != texto:
        Path(destino).write_text(texto, encoding="utf-8")
    return Path(destino)


# ---- medir una foto: renglones y palabras salen de la tinta de la propia imagen, y se comprueban contra su texto
def bandas(im, y0, y1, umbral=110):
    """Los renglones de texto entre y0 e y1: tramos de filas con tinta."""
    tinta = (im[y0:y1] < umbral).any(axis=1)
    out, ini = [], None
    for i, v in enumerate(list(tinta) + [False]):
        if v and ini is None:
            ini = i
        elif not v and ini is not None:
            out.append((y0 + ini, y0 + i))
            ini = None
    return out


def frase(im, banda, renglon, texto, umbral=110):
    """Caja de `texto` dentro del renglón `renglon` (su texto completo): las palabras se separan por los huecos sin tinta."""
    y0, y1 = banda
    tinta = (im[y0:y1] < umbral).any(axis=0)
    espacio = round(.23 * (y1 - y0))
    ws, ini, ult = [], None, None
    for x in np.flatnonzero(tinta):
        if ini is None:
            ini = x
        elif x - ult > espacio:
            ws.append((ini, ult + 1))
            ini = x
        ult = x
    ws.append((ini, ult + 1))
    pal, q = renglon.split(), texto.split()
    assert len(ws) == len(pal), f"{renglon!r}: {len(ws)} palabras medidas, {len(pal)} en el texto"
    i = next(k for k in range(len(pal)) if pal[k:k + len(q)] == q)
    return int(ws[i][0]), y0, int(ws[i + len(q) - 1][1]), y1


MARCAS = ("VUELTA", "razona  :", "actúa   :", "observa :", "responde:", "La lista")
corre = P.term("corre", por_renglones(AQUI / "cast/01_corre.cast", AQUI / "_corre_renglones.cast", MARCAS), filas=44)
cod = P.term("codigo", AQUI / "cast/02_codigo.cast", cols=66)      # 66: el renglón 42 mide 65 y a 64 se partía
pag = P.imagen("arxiv", AQUI / "web/arxiv_react.png")

# ------------------------------------------------------------------ los textos de la animación: los de la corrida real
pant = [l.rstrip() for l in corre._pantalla()]
ROTULOS = ("VUELTA", "razona", "actúa", "observa", "responde", "La lista", "agentes $", "[")


def tras(rotulo, n=0):
    """Lo que la corrida imprimió después de la n-ésima aparición de `rotulo`, uniendo los renglones partidos."""
    idx = [k for k, l in enumerate(pant) if rotulo in l]
    i = idx[n]
    txt = [pant[i].split(rotulo, 1)[1].strip()]
    for l in pant[i + 1:]:
        if not l.strip() or l.lstrip().startswith(ROTULOS):
            break
        txt.append(l.strip())
    return " ".join(x for x in txt if x)


assert [l for l in pant if l.startswith("VUELTA")] == ["VUELTA 1", "VUELTA 2", "VUELTA 3"], "tres llamadas al modelo"
assert sum(l.startswith("actúa") for l in pant) == 2, "una herramienta por vuelta, en las vueltas 1 y 2"
r3 = tras("razona  :", 2)
TXT = {"pregunta": tras("» "), "razona1": tras("razona  :", 0), "actua1": tras("actúa   :", 0), "observa1": tras("observa :", 0),
       "razona2": tras("razona  :", 1), "actua2": tras("actúa   :", 1), "observa2": tras("observa :", 1),
       "razona3": "…" + r3[r3.rindex('" ') + 2:],                   # el final de lo que resumió (antes cita su propio borrador)
       "respuesta": tras("responde:"), "dato1": "690"}
TXT["tasa"] = re.search(r"1 USD = ([\d.]+)", TXT["observa2"]).group(1)
assert "mediano (20) $690" in TXT["observa1"] and "'pesos': 690" in TXT["actua2"], "la vuelta 2 usa el 690 de la 1"
assert TXT["observa2"].startswith("690 pesos = 35.36 USD") and TXT["tasa"] == "19.5117", TXT["observa2"]
assert TXT["razona3"][1:] in r3 and "35.36" in TXT["respuesta"] and "690" in TXT["respuesta"]
assert TXT["actua1"] == "catalogo {'producto': 'tres leches'}", TXT["actua1"]
CAT = json.loads((CURSO / "datos/catalogo.json").read_text(encoding="utf-8"))["productos"]
pz = {p["nombre"]: [t["precio"] for t in p["tamanos"]] for p in CAT}
fmt = lambda v: f"${v:,}"
TXT["cat"] = [["tres leches", f"{fmt(pz['tres leches'][0])} · {fmt(pz['tres leches'][1])}"],
              ["chocolate", f"{fmt(pz['chocolate'][0])} · {fmt(pz['chocolate'][1])}"],
              ["zanahoria", f"{fmt(pz['zanahoria con nuez'][0])} · {fmt(pz['zanahoria con nuez'][1])}"],
              ["pay de queso", fmt(pz["pay de queso"][0])]]
assert TXT["cat"][0][1] == "$380 · $690"
CPS, CPS_O, CPS_R = 26, 45, 50                                     # la máquina teclea: razona/actúa a 26, la respuesta a 50

# ------------------------------------------------------------------ las marcas, de la voz
s = lambda f, d=0.0: round(T(f).s + d, 3)
M = {"msg": -.12, "puntos": 2.3, "miga": s("quien contesta es"), "entra": s("miga no trae"), "nR": s("razona actúa y"), "nA": s("actúa y observa"), "nO": s("y observa primera", .35),
     "v1": s("primera vuelta"), "r1": s("razona empiezo", -.4), "a1": s("actúa pide el", -.4), "lleva1": s("una herramienta"),
     "o1": s("observa el mediano", -.4), "vuelve1": s("pesos segunda", .55),
     "v2": s("segunda vuelta"), "r2": s("razona otra vez", -.4), "liga": s("sin ese seiscientos", .4), "a2": s("así que actúa", .03),
     "o2": s("observa treinta", -.4), "vuelve2": s("por dólar", .7),
     "v3": s("tercera vuelta"), "r3": s("razona y ya", -.4), "nopide": s("ya no pide"), "contesta": s("que contesta", .2),
     "sale": s("y el cliente de"), "fin": P.dur}
pos690 = TXT["actua2"].index("690")
t_llega = M["a2"] + .55 + pos690 / CPS                             # la ficha del 690 aterriza en el argumento
M["lleva2"] = round(max(t_llega + .35, M["a2"] + .55 + len(TXT["actua2"]) / CPS + .1), 3)
fin_t = lambda t0, k, cps=CPS: t0 + .55 + len(TXT[k]) / cps
assert fin_t(M["r1"], "razona1") < M["a1"] + .4 and fin_t(M["a1"], "actua1") < M["lleva1"], "vuelta 1: cada texto antes del siguiente sello"
assert M["lleva1"] + 1.1 < M["o1"] and fin_t(M["o1"], "observa1", CPS_O) < M["vuelve1"] and M["vuelve1"] + 1.1 < M["r2"]
assert fin_t(M["r2"], "razona2") < M["a2"] + .4 and M["lleva2"] + 1.1 < M["o2"] + .3 and fin_t(M["o2"], "observa2", CPS_O) < M["vuelve2"]
assert M["vuelve2"] + 1.1 < M["r3"] and fin_t(M["r3"], "razona3") < M["contesta"]
assert abs(t_llega - s("seiscientos noventa pesos a")) < .6, "el 690 aterriza cuando la voz lo dice"
t_asi = s("así se ve")
assert M["contesta"] + len(TXT["respuesta"]) / CPS_R + .3 < t_asi - .35, "la respuesta se termina de teclear antes de la corrida real"

tec = lambda t0, k, cps=CPS: [round(t0 + .55, 3), round(fin_t(t0, k, cps), 3)]
SON = {"maquina": [tec(M["r1"], "razona1"), tec(M["a1"], "actua1"), tec(M["r2"], "razona2"), tec(M["a2"], "actua2"), tec(M["r3"], "razona3"),
                   [M["contesta"], round(M["contesta"] + len(TXT["respuesta"]) / CPS_R, 3)]],
       "sellos": [round(M[k] + .4, 3) for k in ("r1", "a1", "o1", "r2", "a2", "o2", "r3")],
       "vuelos": [M["entra"], M["lleva1"], M["vuelve1"], round(t_llega - .85, 3), M["lleva2"], M["vuelve2"]],
       "fichas": [round(M["o2"] + .1, 3)],
       "tarjetas": [M["nR"], M["nA"], M["nO"], M["nopide"]],
       "burbujas": [0.0]}
COMUN = dict(escena="a02", m=M, txt=TXT, cps_resp=CPS_R)

# ------------------------------------------------------------------ A · el mensaje y las tres vueltas, dibujadas
P.grafico(0, t_asi, "anim", etiqueta=DIBUJO, entra=0, sonidos=SON, **COMUN)
P.rotulo(s("quien contesta es"), M["entra"] - .3, "Contesta Miga, un agente de IA.", "agente de IA")
P.rotulo(M["entra"], M["nR"] - .3, "El modelo: la IA que lee y escribe texto.", "El modelo", chico=True)
P.rotulo(M["lleva1"], M["o1"] - .2, "Herramienta: una función de tu programa.", "función", chico=True)
P.rotulo(s("esta no podía"), M["a2"] - .2, "Sin el 690, no hay nada que convertir.", "690", chico=True)
P.rotulo(s("observa treinta", .6), M["v3"] - .3, "Tipo de cambio real (Banco Central Europeo).", "real", chico=True)

# ------------------------------------------------------------------ B · la prueba: así se ve corriendo de verdad
a, e, f = corre.orden("python lecciones/02_react.py")
t_tres, t_una, t_seg, t_lode, t_cod = s("tres llamadas"), s("una tras otra"), s("la segunda con"), s("lo de razona"), s("este es el código")
c_q = P.aparece(corre, "» Hi!")
c_v1, c_v2, c_v3 = P.aparece(corre, "VUELTA 1"), P.aparece(corre, "VUELTA 2"), P.aparece(corre, "VUELTA 3")
c_resp = P.aparece(corre, "responde:")
c_lista = P.aparece(corre, "La lista")
fq, _ = corre.busca("» Hi!")
fv1, _ = corre.busca("VUELTA 1")
fv2, _ = corre.busca("VUELTA 2")
fv3, _ = corre.busca("VUELTA 3")
fo1, _ = corre.busca("observa : Tres leches")
fa2, _ = corre.busca("actúa   : tipo_de_cambio")
fr1, _ = corre.busca("razona  : …I'll")
fresp, _ = corre.busca("responde:")
flis, _ = corre.busca("La lista")
C = 54
c690o = corre.caja_de("$690,")
c690a = corre.caja_de("690}")
P.plano(t_asi - .35, t_cod, corre, etiqueta="terminal · python lecciones/02_react.py",
        tmap=[(t_asi - .35, a - .1), (t_asi + .4, e + .05), (t_asi + .9, c_q + .3), (t_tres - .05, c_v1 - .02), (t_tres + .1, c_v1 + .25),
              (t_una - .25, c_v2 - .02), (t_una - .1, c_v2 + .25), (t_seg - .5, c_v3 - .02), (t_seg - .35, c_resp + .1)],
        teclas=corre.teclas("python lecciones/02_react.py"),
        cam=[corre.vista(0, 3, 0, 40, libre=True), corre.vista(fq, fv2 + 2, 0, C, t=t_asi + .7, dur=1.0, margen=.05, libre=True),
             corre.vista(fq, fresp + 3, 0, C, t=t_una - .4, dur=1.0, margen=.04, libre=True),
             corre.vista(fv1, fa2 + 2, 0, C, t=t_seg - .2, dur=1.0, margen=.05, libre=True),
             corre.vista(fv1, fv3 + 3, 0, C, t=t_lode - .3, dur=1.0, margen=.04, libre=True)],
        resaltes=[(t_tres, t_una - .1, corre.caja(fv1, 0, fv1, 8), .3), (t_una - .2, t_seg - .2, corre.caja(fv2, 0, fv2, 8), .3),
                  (t_una + .1, t_seg - .2, corre.caja(fv3, 0, fv3, 8), .3),
                  (t_seg, t_lode - .15, c690o, .45), (t_seg + .5, t_lode - .15, c690a, .45),
                  (t_lode, t_cod - .15, corre.caja(fr1, 0, fr1 + 1, C - 4), .35)])
P.rotulo(t_tres, t_seg - .3, "Tres llamadas al modelo, una tras otra.", "una tras otra", chico=True)
P.rotulo(t_seg, t_lode - .3, "La segunda usa el 690 de la primera.", "690")
P.rotulo(t_lode - .1, t_cod - .3, "El modelo resume lo que pensó: eso es lo que ves en «razona».", "resume", chico=True)
P.acento(t_seg + .55, "dato")

# ------------------------------------------------------------------ el código: no hay plan, hay un ciclo
fw, _ = cod.busca("while True:")
fi, _ = cod.busca("r = agente.invoke(mensajes)")
ffor, _ = cod.busca("for pedido in r.tool_calls")
fapp, _ = cod.busca("mensajes.append(obs)")
fif, _ = cod.busca("if not r.tool_calls")
fb, _ = cod.busca("break")
FC, ANCHO = cod.dur, 66
t_while, t_llama, t_sip, t_sino, t_art = s("un while"), s("llama al modelo"), s("si pidió una"), s("si no termina"), s("a esto se le")


def codigo(f0, f1, c0=0, c1=ANCHO, **k):
    return cod.vista(f0, f1, c0, c1, libre=True, **{"margen": .04, **k})


P.plano(t_cod, t_art, cod, tmap=[(t_cod, FC)], etiqueta="terminal · lecciones/02_react.py",
        # la cámara se queda en el while (Gemini: «pasa muy rápido, con nombres propios»); solo los resaltes siguen a la voz
        cam=[codigo(fw, fb, margen=.05), codigo(fw, fb, t=t_while + .3, dur=t_art - t_while - .6, margen=.025)],
        resaltes=[(t_while, t_llama - .1, cod.caja_de("while True:"), .6), (t_llama, t_sip - .1, cod.renglon("r = agente.invoke", c0=5), .6),
                  (t_sip, t_sino - .15, cod.caja(ffor, 5, fapp, ANCHO - 2), .6), (t_sino, t_art - .2, cod.caja(fif, 5, fb, 40), .6)])
P.rotulo(t_while, t_llama - .15, "Un while.", "while")
P.rotulo(t_llama, t_sip - .2, "Llama al modelo.", "modelo", chico=True)
P.rotulo(t_sip, t_sino - .2, "Si pidió algo: lo ejecuta y se lo regresa.", "lo ejecuta", chico=True)
P.rotulo(t_sino, t_art - .3, "Si no pidió nada: termina.", "termina", chico=True)

# ------------------------------------------------------------------ el artículo que le puso nombre
t_reason, t_propuso, t_2022, t_pensar, t_volver, t_cada = (s("de reason y"), s("lo propuso un"), s("dos mil veintidós"), s("pensar un poco"),
                                                            s("y volver a"), s("cada vuelta cuesta"))
J = json.loads((AQUI / "web/arxiv_react.json").read_text(encoding="utf-8"))
im = np.asarray(Image.open(AQUI / "web/arxiv_react.png").convert("L")).astype(int)
tit = J["lineas"][0]                                                                     # el primer renglón del título, según la página
b_fecha = bandas(im, int(J["parrafo"]["y"]), int(tit["y"]), umbral=190)[0]              # gris claro: «[Submitted on…]»
b_tit = bandas(im, int(tit["y"]), int(tit["y"] + tit["h"]))[0]
resto = bandas(im, int(J["lineas"][1]["y"] + J["lineas"][1]["h"]) + 4, pag.alto)         # autores y, después, el resumen
L4 = "topics. In this paper, we explore the use of LLMs to generate both reasoning traces and task-specific"
L5 = "actions in an interleaved manner, allowing for greater synergy between the two: reasoning traces help"
c_fecha = frase(im, b_fecha, "[Submitted on 6 Oct 2022 (v1), last revised 10 Mar 2023 (this version, v3)]", "[Submitted on 6 Oct 2022", umbral=190)
TITULO = "ReAct: Synergizing Reasoning and Acting in Language"
c_react, c_rya = frase(im, b_tit, TITULO, "ReAct:"), frase(im, b_tit, TITULO, "Reasoning and Acting")
c_gen = frase(im, resto[4], L4, "generate both reasoning traces and task-specific")
c_act = frase(im, resto[5], L5, "actions in an interleaved manner,")
c_inter = frase(im, resto[5], L5, "in an interleaved manner,")
arr = lambda c, dx0=0, dy0=0, dx1=0, dy1=0: (c[0] - dx0, c[1] - dy0, c[2] + dx1, c[3] + dy1)
P.plano(t_art, t_cada, pag, etiqueta="arxiv.org/abs/2210.03629 · «ReAct», 6 oct 2022", fondo="#ffffff", corte="funde",
        cam=[pag.vista(caja=arr(c_react, 16, 60, 500, 110), margen=.03, ancla=.4, libre=True),
             pag.vista(caja=arr(c_rya, 40, 50, 40, 60), margen=.05, ancla=.42, t=t_reason - .3, dur=1.1),
             pag.vista(caja=arr(c_fecha, 10, 30, 330, 80), margen=.04, ancla=.42, t=t_propuso - .2, dur=1.0),
             pag.vista(caja=arr(c_gen, 60, 90, 30, 90), margen=.03, t=t_pensar - .5, dur=1.0),
             pag.vista(caja=arr(c_act, 20, 90, 280, 60), margen=.03, t=t_volver - .4, dur=1.2)],
        resaltes=[(t_art + .12, t_reason + .1, c_react, .55), (t_reason + .05, t_propuso + .1, c_rya, .6),
                  (t_propuso + .1, t_pensar - .2, c_fecha, .6),
                  (t_pensar - .1, t_volver + .1, c_gen, .6), (t_volver, t_cada - .2, c_inter, .6)])
P.rotulo(t_reason, t_propuso - .3, "ReAct = reason + act", "reason + act")
P.rotulo(t_propuso + .4, t_pensar - .3, "Un artículo de 2022.", "2022")
P.rotulo(t_pensar, t_cada - .35, "Pensar, hacer, y volver a pensar.", "volver a pensar", chico=True)
P.acento(t_2022, "dato")

# ------------------------------------------------------------------ cada vuelta cuesta: la lista que se relee entera
t_lista, t_larga, t_adiv = s("toda la lista"), s("cada vez más"), s("miga no adivinó")
fl1 = flis + 1
P.plano(t_cada, t_adiv - .1, corre, etiqueta="terminal · python lecciones/02_react.py", corte="funde",
        tmap=[(t_cada, c_lista - .05), (t_cada + .6, c_lista + .4)],
        cam=[corre.vista(fresp, fl1 + 1, 0, C, margen=.05, libre=True), corre.vista(flis, fl1 + 1, 0, C, t=t_lista - .3, dur=1.0, margen=.06, libre=True)],
        resaltes=[(t_lista, t_adiv - .3, corre.caja(fl1, 0, fl1, C - 4), .4), (t_larga, t_adiv - .3, corre.caja(fl1 + 1, 0, fl1 + 1, 8), .4),
                  (t_larga, t_adiv - .3, corre.caja_de("'sistema'"), .4)])
P.rotulo(t_cada, t_larga - .3, "Cada vuelta relee la lista entera.", "entera", chico=True)
P.rotulo(t_larga, t_adiv - .4, "«sistema»: las instrucciones de Miga.", "instrucciones", chico=True)

# ------------------------------------------------------------------ C · una vuelta a la vez; la respuesta llega
P.grafico(t_adiv - .1, P.dur, "anim", etiqueta=DIBUJO, sonidos={"vuelos": [M["sale"]], "burbujas": [round(M["sale"] + 1.3, 3)]}, **COMUN)
P.rotulo(s("una vuelta a"), M["sale"] - .2, "Una vuelta a la vez.", "a la vez")
P.guarda()
anim = t_asi + (P.dur - t_adiv + .1)
print(f"A: 0 → {t_asi:.2f} · B: {t_asi:.2f} → {t_adiv - .1:.2f} · C: {t_adiv - .1:.2f} → {P.dur:.2f} · animación {anim:.1f} s de {P.dur:.1f} ({anim / P.dur:.0%})")
print("textos:", json.dumps({k: v for k, v in TXT.items() if k != "cat"}, ensure_ascii=False)[:900])
