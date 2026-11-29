"""a02 · ReAct: razona, actúa, observa. Y otra vuelta.

Capturas reales (la corrida de `lecciones/02_react.py`, su ciclo, la página del artículo en arxiv.org) y UN dibujo: el ciclo
de la clase 1 con los nombres de esta (razona, actúa, observa) y los pedidos de esta misma corrida.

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


def por_renglones(origen, destino, marcas, hueco=.05):
    """La corrida imprime `razona`, `actúa` y `observa` en el mismo milisegundo (el modelo ya contestó) y el reproductor los
    junta en un solo cuadro. Esta copia no cambia ni una letra de la salida: solo la parte donde empieza cada renglón de
    `marcas` y separa esos trozos `hueco` segundos, para que el `tmap` traiga cada uno cuando la voz lo nombra."""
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


MARCAS = ("razona  :", "actúa   :", "observa :", "responde:")
corre = P.term("corre", por_renglones(AQUI / "cast/01_corre.cast", AQUI / "_corre_renglones.cast", MARCAS), filas=44, cols=56)
cod = P.term("codigo", AQUI / "cast/02_codigo.cast", cols=66)      # 66: el renglón 34 mide 65 y a 64 se partía
pag = P.imagen("arxiv", AQUI / "web/arxiv_react.png")
CORRE = "terminal · python lecciones/02_react.py"
FC = corre.dur


def vis(f0, f1, c0=0, c1=40, **k):
    """La corrida de cerca: esas filas y columnas, centradas en la ventana."""
    k.setdefault("margen", .04)
    return corre.vista(f0, f1, c0, c1, libre=True, **k)


fv1, _ = corre.busca("VUELTA 1")
fv2, _ = corre.busca("VUELTA 2")
fv3, _ = corre.busca("VUELTA 3")
fq, _ = corre.busca("» Arma los equipos")
fr1, fr2, fr3 = (corre.busca("razona  :", n=0)[0], corre.busca("razona  :", desde=fv2)[0], corre.busca("razona  :", desde=fv3)[0])
fa1, fa2 = corre.busca("actúa   :")[0], corre.busca("actúa   :", desde=fv2)[0]
fo1, fo2 = corre.busca("observa :")[0], corre.busca("observa :", desde=fv2)[0]
fresp, _ = corre.busca("responde:")
flista, _ = corre.busca("['sistema'")
assert corre._pantalla()[flista].rstrip().endswith("'ai']"), "la lista de mensajes cabe en un renglón"
VUELTAS = [corre.caja_de(f"VUELTA {n}") for n in (1, 2, 3)]

# ------------------------------------------------------------------ 1 · una petición, y tres vueltas
t_arma, t_para, t_tres, t_mira, t_v1 = T("arma los equipos").s, T("y para hacerlo").s, T("tres veces").s, T("mira por qué").s, T("primera vuelta").s
P.plano(0, t_v1, corre, tmap=[(0, FC)], etiqueta=CORRE,
        cam=[vis(fq, fq, 0, 30, margen=.03, ancla=.3), vis(fq, fa1, 0, 35, t=.1, dur=1.6, ancla=.3),      # la petición llena el ancho, y abre
             vis(fq, fa1, 0, 40, t=1.45, dur=2.3, ancla=.37), vis(fv1 - 1, fv3 + 1, 0, 45, t=t_para - .1, dur=1.2),
             vis(fq, fv2 + 1, 0, 40, t=t_mira - .1, dur=1.7)],
        resaltes=[(t_arma, t_para - .2, corre.renglon("» Arma los equipos"), .35),
                  (t_tres - .7, t_v1 - .2, VUELTAS[0], .15), (t_tres - .25, t_v1 - .2, VUELTAS[1], .15), (t_tres + .2, t_v1 - .2, VUELTAS[2], .15)])
pal = lambda i, ac=0: [round(T.W[i]["s"], 3), T.W[i]["w"], ac]
P.grafico(0, t_para - .05, "titular", y=1190, tam=104, velo=430, lineas=[[pal(0), pal(1), pal(2)], [pal(3, 1), pal(4, 1)]])
P.rotulo(t_tres - .7, t_v1 - .45, "Una petición. Tres vueltas.", "Tres vueltas.")
P.acento(t_tres, "dato")

# ------------------------------------------------------------------ 2 · la corrida otra vez, renglón por renglón
ap = lambda txt, n=0: P.aparece(corre, txt, n)
esc = lambda tv, tc: [(tv - .04, tc - .015), (tv, tc + .015)]         # ese renglón aparece en el instante tv
t_raz, t_prim, t_act, t_pide, t_obs, t_van = (T("razona lo primero").s, T("lo primero es").s, T("y actúa pide").s + .24, T("pide la lista").s,
                                              T("observa el resultado").s, T("van diez").s)
t_v2, t_con, t_raz2, t_act2, t_dos, t_obs2, t_ahi = (T("segunda vuelta").s, T("con la lista").s, T("razona otra vez").s, T("actúa pide armar").s,
                                                     T("dos equipos").s, T("observa ahí están").s, T("ahí están los").s)
t_v3, t_ya, t_resp = T("tercera vuelta").s, T("ya no le").s, T("responde lo que").s
t_ves, t_entrega, t_sale, t_aunque = T("lo que ves").s, T("que entrega el").s, T("sale en inglés").s, T("aunque le hablé").s
t_ciclo = T("razonar actuar observar").s
t_react = T("react de reason").s
t_art = t_react - .15                                              # el artículo entra en la palabra «ReAct»
tmap = [(t_v1, ap("VUELTA 1") - .02)]
for tv, tc in [(t_v1 + .06, ap("VUELTA 1")), (t_raz - .05, ap("razona  :")), (t_act - .1, ap("actúa   :")), (t_obs - .05, ap("observa :")),
               (t_v2, ap("VUELTA 2")), (t_raz2 - .05, ap("razona  :", 1)), (t_act2 - .1, ap("actúa   :", 1)), (t_obs2 - .05, ap("observa :", 1)),
               (t_v3, ap("VUELTA 3")), (t_ya - .08, ap("razona  :", 2)), (t_resp - .05, ap("responde:"))]:
    tmap += esc(tv, tc)
fl, cl = corre.busca("Let's get that list")
fe, ce = corre.busca("'equipos': 2")
ff, _ = corre.busca("I'll focus on delivering")
cam = [vis(fq, fv1 + 2, 0, 36),                                                          # » Arma… y VUELTA 1
       vis(fv1, fr1 + 3, 0, 40, t=t_raz - .25, dur=.8),                                  # razona
       vis(fl - 1, fl + 1, 54 - 33, 54, t=t_prim - .15, dur=1.0),                        # «Let's get that list»
       vis(fa1 - 2, fa1 + 1, 0, 34, t=t_act - .7, dur=.8),                               # actúa : quienes_van {}
       vis(fo1 - 1, fo1 + 2, 0, 40, t=t_obs - .35, dur=.8),                              # observa : Van 10…
       vis(fo1 - 1, fo1 + 2, 0, 30, t=t_van - .3, dur=.9),                               # Van 10
       vis(fo1, fv2 + 1, 0, 40, t=t_v2 - .4, dur=.9),                                    # la lista enfrente, y VUELTA 2
       vis(fv2, fr2 + 3, 0, 40, t=t_raz2 - .3, dur=.8),                                  # razona otra vez
       vis(fa2 - 1, fa2 + 3, 0, 40, t=t_act2 - .55, dur=.8),                             # actúa : arma_equipos {…}
       vis(fa2 - 1, fa2 + 2, 2, 38, t=t_dos - .5, dur=1.1),                              # 'equipos': 2
       vis(fo2 - 1, fo2 + 2, 0, 40, t=t_obs2 - .3, dur=.8),                              # observa : Equipo 1…
       vis(fo2 - 1, fo2 + 2, 0, 50, t=t_ahi - .25, dur=1.0),                             # los dos equipos enteros
       vis(fv3 - 1, fv3 + 2, 0, 36, t=t_v3 - .35, dur=.8),                               # VUELTA 3
       vis(fv3, fr3 + 4, 0, 40, t=t_ya - .25, dur=.7),                                   # razona
       vis(fresp - 1, fresp + 3, 0, 44, t=t_resp - .3, dur=.7),                          # responde
       vis(fr3 - 1, fr3 + 4, 0, 40, t=t_ves - .5, dur=.8),                               # los tres resúmenes, de abajo hacia arriba
       vis(fr2 - 1, fr2 + 4, 0, 42, t=t_entrega - .25, dur=1.0),
       vis(fr1 - 1, fr1 + 3, 0, 40, t=t_sale - .45, dur=.9),
       vis(fq - 1, fq + 2, 0, 34, t=t_aunque + .15, dur=.7)]                             # …y la petición, en español
R1, R2, R3 = corre.caja(fr1, 0, fr1 + 2, 54), corre.caja(fr2, 0, fr2 + 3, 54), corre.caja(fr3, 0, fr3 + 3, 54)
P.plano(t_v1, t_art, corre, tmap=tmap, etiqueta=CORRE, cam=cam,
        resaltes=[(t_v1 + .1, t_raz - .2, VUELTAS[0], .3),
                  (t_prim + .1, t_act - .75, corre.caja_de("Let's get that list"), .4),
                  (t_act, t_obs - .4, corre.renglon("actúa   : quienes_van"), .4),
                  (t_obs + .1, t_van - .15, corre.caja(fo1, 0, fo1 + 1, 49), .35), (t_van, t_v2 - .45, corre.caja_de("Van 10"), .45),
                  (t_v2 + .06, t_con - .1, VUELTAS[1], .3), (t_con, t_raz2 - .3, corre.caja(fo1, 0, fo1 + 1, 49), .3),
                  (t_raz2 + .15, t_act2 - .6, corre.caja_de("`arma_equipos` function"), .35),
                  (t_act2, t_dos - .1, corre.caja_de("actúa   : arma_equipos"), .4), (t_dos, t_obs2 - .35, corre.caja_de("'equipos': 2"), .45),
                  (t_obs2 + .1, t_ahi + .15, corre.caja_de("observa :", desde=fv2), .35), (t_ahi, t_v3 - .4, corre.caja(fo2, 0, fo2 + 1, 50), .4),
                  (t_v3 + .06, t_ya - .25, VUELTAS[2], .3), (t_ya + .2, t_resp - .3, corre.caja_de("I'll focus on delivering that summary"), .35),
                  (t_resp + .05, t_ves - .55, corre.caja(fresp, 0, fresp + 3, 50), .4),
                  (t_ves + .1, t_entrega - .2, R3, .45), (t_entrega + .5, t_sale - .45, R2, .45), (t_sale, t_aunque + .2, R1, .45),
                  (t_aunque + .5, t_ciclo - .6, corre.renglon("» Arma los equipos"), .45)])
P.rotulo(t_raz, t_act - .5, "Razona: ¿quiénes van?", "Razona")
P.rotulo(t_act, t_obs - .3, "Actúa: pide la lista.", "Actúa")
P.rotulo(t_obs, t_v2 - .35, "Observa: van diez.", "Observa")
P.rotulo(t_raz2, t_obs2 - .3, "Razona otra vez, y actúa.", "y actúa")
P.rotulo(t_obs2, t_v3 - .3, "Observa: ya hay equipos.", "Observa")
P.rotulo(t_ya, t_resp - .3, "Ya no le falta nada.", "nada")
P.rotulo(t_resp, t_ves - .35, "Responde.", "Responde.")
P.rotulo(t_ves + .1, t_sale - .3, "El resumen de lo que pensó el modelo", "lo que pensó", chico=True)
P.rotulo(t_sale, t_ciclo - .75, "Sale en inglés.", "inglés")
P.acento(t_van, "dato")
P.acento(t_resp + .05, "ok")

# ------------------------------------------------------------------ 3 · el ciclo, dibujado con los pedidos de esta corrida
t_actuar, t_observar, t_otra, t_esto = T("actuar observar").s, T("observar y otra").s, T("y otra vez").s, T("a esto se").s
for dicho in ("actúa   : quienes_van {}", "observa : Van 10:", "actúa   : arma_equipos {'equipos': 2", "observa : Equipo 1:", "Equipo 2:",
              "responde: Los equipos para el jueves quedaron así:"):
    corre.busca(dicho)                                             # lo que el dibujo dice es lo que la corrida hizo
assert len(corre._pantalla()[fo1 + 1].split(",")) + len(corre._pantalla()[fo1].split(":")[2].strip(" ,").split(",")) == 10, "van 10"
t0c = t_ciclo - .85
P.grafico(t0c, t_art + .35, "ciclo", etiqueta="dibujo · el mismo ciclo, con los nombres de ReAct",
          pregunta="Arma los equipos del jueves.", t_pregunta=round(t0c + .05, 3), t_modelo=round(t0c + .2, 3), t_programa=round(t0c + .4, 3),
          izq=["MODELO", "razona"], der=["TU PROGRAMA", "ejecuta"], arriba="actúa", abajo="observa",
          pasos=[[round(t_ciclo - .74, 3), "baja", "Arma los equipos"],
                 [round(t_actuar - .2, 3), "pide", "quienes_van()"],
                 [round(t_observar - .12, 3), "recibe", "Van 10"],
                 [round(t_otra - .22, 3), "pide", "arma_equipos(10, 2)"],
                 [round(t_otra + .52, 3), "recibe", "Equipo 1 · Equipo 2"],
                 [round(t_otra + 1.3, 3), "sube", "Los equipos quedaron así"]])
P.rotulo(t_otra, t_esto - .3, "Y otra vez.", "otra vez")

# ------------------------------------------------------------------ 4 · el artículo que le puso nombre
t_reason, t_propuso, t_2022, t_idea, t_inter, t_pensar, t_volver, t_fij = (T("de reason y").s, T("lo propuso un").s, T("dos mil veintidós").s, T("y la idea").s,
                                                                           T("intercalar las dos").s, T("pensar un poco").s, T("y volver a").s, T("fíjate en lo").s)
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
c_react, c_rya, c_corto = frase(im, b_tit, TITULO, "ReAct:"), frase(im, b_tit, TITULO, "Reasoning and Acting"), frase(im, b_tit, TITULO, "ReAct: Synergizing Reasoning and Acting")
c_gen = frase(im, resto[4], L4, "generate both reasoning traces and task-specific")
c_act = frase(im, resto[5], L5, "actions in an interleaved manner,")
c_inter = frase(im, resto[5], L5, "in an interleaved manner,")
arr = lambda c, dx0=0, dy0=0, dx1=0, dy1=0: (c[0] - dx0, c[1] - dy0, c[2] + dx1, c[3] + dy1)
P.plano(t_art, t_fij, pag, etiqueta="arxiv.org/abs/2210.03629 · «ReAct», 6 oct 2022", fondo="#ffffff",
        cam=[pag.vista(caja=arr(c_react, 16, 60, 500, 110), margen=.03, ancla=.4, libre=True),             # «ReAct: Synergizing…», no la página
             pag.vista(caja=arr(c_rya, 40, 50, 40, 60), margen=.05, ancla=.42, t=t_reason - .3, dur=1.1),
             pag.vista(caja=arr(c_fecha, 10, 30, 330, 80), margen=.04, ancla=.42, t=t_propuso - .2, dur=1.0),
             pag.vista(caja=arr(c_gen, 60, 90, 30, 90), margen=.03, t=t_idea - .15, dur=1.1),
             pag.vista(caja=arr(c_act, 20, 90, 280, 60), margen=.03, t=t_pensar - .45, dur=1.2),
             pag.vista(caja=arr(c_inter, 70, 80, 150, 60), margen=.03, t=t_volver - .2, dur=2.4)],
        resaltes=[(t_art + .12, t_reason + .1, c_react, .55), (t_reason + .05, t_2022 + .1, c_rya, .6),      # el velo no se suelta: la página es blanca
                  (t_2022 - .1, t_inter + .2, c_fecha, .6),
                  (t_inter, t_pensar + .1, c_gen, .6), (t_pensar - .05, t_volver + .2, c_act, .6), (t_volver + .05, t_fij - .2, c_inter, .6)])
P.rotulo(t_reason, t_propuso - .3, "ReAct = reason + act", "reason + act")
P.rotulo(t_propuso + .5, t_idea + .3, "Un artículo de 2022.", "2022")
P.rotulo(t_inter, t_fij - .45, "Intercalar: pensar, hacer, pensar.", "Intercalar", chico=True)
P.acento(t_2022, "dato")

# ------------------------------------------------------------------ 5 · el código: no hay plan, hay un ciclo
t_trae, t_decide, t_cuando, t_puede = T("el agente no trae").s, T("decide el siguiente").s, T("cuando ve cómo").s, T("por eso puede con").s
a, e, f = cod.orden("ver lecciones/02_react.py")
fw, _ = cod.busca("while True:")
fi, ci = cod.busca("r = agente.invoke(mensajes)")
fm, cm = cod.busca("mensajes.append(obs)")
fb, _ = cod.busca("break")
cv = lambda f0, f1, c0, c1, **k: cod.vista(f0, f1, c0, c1, libre=True, **{"margen": .04, **k})
P.plano(t_fij, t_puede, cod, tmap=[(t_fij, a - .1), (t_fij + .1, a), (t_fij + 1.0, e), (t_fij + 1.08, f)], teclas=cod.teclas("ver lecciones/02_react.py"),
        etiqueta="terminal · lecciones/02_react.py",
        cam=[cv(0, 1, 0, 42), cv(fw - 1, fw + 4, 0, 40, t=t_fij + .9, dur=.9), cv(fw, fb, 0, 46, t=t_trae + 1.0, dur=2.0),
             cv(fi - 1, fi + 1, 5, 42, t=t_decide - .4, dur=.8), cv(fm - 2, fm, 5, 45, t=t_cuando - .3, dur=1.0)],
        resaltes=[(t_trae + .1, t_decide - .45, cod.caja_de("while True:"), .4),
                  (t_decide, t_cuando - .1, cod.caja_de("r = agente.invoke(mensajes)"), .45),
                  (t_cuando + .5, t_puede - .2, cod.caja_de("mensajes.append(obs)"), .45)])
P.rotulo(t_trae, t_decide - .3, "No trae un plan completo.", "un plan completo")
P.rotulo(t_decide, t_puede - .4, "Decide el siguiente paso al ver el anterior.", "el siguiente paso", chico=True)

# ------------------------------------------------------------------ 6 · lo que eso permite, y lo que cuesta
t_cuesta, t_cada, t_vuelve, t_todo, t_adiv = T("y por eso cada").s, T("en cada vuelta").s, T("el modelo vuelve").s, T("todo lo anterior").s, T("un agente no adivina").s
ai = [corre.busca("'ai'", n=k, desde=flista)[1] + 4 for k in range(3)]                                 # hasta dónde lee el modelo en cada vuelta
lee = lambda k: corre.caja(flista, 0, flista, ai[k] - 4 - 2)                             # todo lo anterior a su turno
P.plano(t_puede, t_adiv, corre, tmap=[(t_puede, FC)], etiqueta="terminal · la misma corrida: respuesta y mensajes",
        cam=[vis(fresp - 1, fresp + 4, 0, 44), vis(fresp, fresp + 3, 0, 40, t=t_puede + .2, dur=2.6),
             vis(flista - 2, flista + 1, 0, 40, t=t_cuesta - .25, dur=1.0), vis(flista - 1, flista + 1, 0, 34, t=t_cada - .4, dur=.9),
             vis(flista - 1, flista + 1, 0, 43, t=t_vuelve - .3, dur=.9), vis(flista - 1, flista + 1, 14, 56, t=t_todo - .35, dur=1.0)],
        resaltes=[(t_puede + .15, t_cuesta - .3, corre.caja(fresp, 0, fresp + 3, 50), .4),
                  (t_cuesta + .65, t_cada - .15, corre.renglon("['sistema'"), .3),
                  (t_cada, t_vuelve - .1, lee(0), .4), (t_vuelve, t_todo - .1, lee(1), .4), (t_todo, t_adiv - .2, lee(2), .4)])
P.rotulo(t_puede + .2, t_cuesta - .3, "Nadie le explicó los pasos.", "Nadie")
P.rotulo(t_cuesta + .65, t_adiv - .4, "Cada vuelta relee todo lo anterior.", "todo lo anterior", chico=True)

# ------------------------------------------------------------------ 7 · el final vuelve a las tres vueltas
t_lova, t_una = T("lo va descubriendo").s, T("una vuelta a la vez").s
P.plano(t_adiv, P.dur, corre, tmap=[(t_adiv, FC)], etiqueta=CORRE,
        cam=[vis(fv1 - 1, fv3 + 1, 0, 45), vis(fv1, fv3, 0, 41, t=t_adiv + .1, dur=4.6)],
        resaltes=[(t_lova, P.dur - .9, VUELTAS[0], .15), (t_lova + .65, P.dur - .9, VUELTAS[1], .15), (t_una, P.dur - .9, VUELTAS[2], .15)])
P.rotulo(t_adiv, t_lova - .3, "Un agente no adivina el camino.", "no adivina", chico=True)
P.rotulo(t_lova + .1, P.dur - 1.2, "Una vuelta a la vez.", "Una vuelta")
P.guarda()
