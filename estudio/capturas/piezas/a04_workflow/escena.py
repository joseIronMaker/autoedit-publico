"""a04 · Workflow o agente: el mismo aviso hecho de dos formas, y cuánto costó cada una.

Capturas reales: la corrida de `lecciones/04_workflow.py` (los dos encabezados con sus cifras), el código de `workflow()` y de
`agente()`, y la página de Anthropic que los distingue. Un solo dibujo, debajo de la ventana: el riel con los pasos fijos del
workflow, mientras la voz los nombra sobre el código.

    PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a04_workflow/escena.py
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

P = Clase(AQUI, "a04", 4, "Workflow o agente")
T = P.T
VPR = (36, 318, 940, 976)                                          # ventana más baja mientras se enseña workflow(): debajo va el riel

cod = P.term("codigo", AQUI / "cast/01_codigo.cast")
corre = P.term("corre", AQUI / "cast/02_corre.cast", filas=44)
define = P.imagen("define", AQUI / "web/anthropic_define.png")
simple = P.imagen("simple", AQUI / "web/anthropic_simple.png")
E_COR = "terminal · python lecciones/04_workflow.py"
E_COD = "terminal · lecciones/04_workflow.py"
E_PAG = "anthropic.com · «Building effective agents»"
PAPEL = "#faf9f5"
FC = cod.dur                                                       # la terminal con el código ya impreso


def w(frase, k=0, fin=False):
    """Segundo en que empieza (o termina) la palabra k de esa frase del guion."""
    return T.W[T(frase).i + k]["e" if fin else "s"]


def C(f0, f1, c0=0, c1=54, **k):
    """La corrida (54 columnas), centrada en la ventana."""
    k.setdefault("margen", .06)
    return corre.vista(f0, f1, c0, c1, libre=True, **k)


def K(f0, f1, c0, c1, **k):
    """El código (64 columnas con 5 de número de renglón)."""
    k.setdefault("margen", .05)
    return cod.vista(f0, f1, c0, c1, libre=True, **k)


def F(cap, x0, y0, x1, y1, **k):
    """Una zona de la foto de una página."""
    k.setdefault("margen", .03)
    return cap.vista(caja=(x0, y0, x1, y1), libre=True, **k)


# ---- las cajas de las fotos salen de la foto: el `.json` trae la frase buscada; los demás renglones y palabras se miden en la tinta
def renglones(ruta, umbral=120):
    """(tinta, [caja de cada renglón de texto]) de una foto de página clara."""
    a = np.asarray(Image.open(ruta).convert("L")) < umbral
    out, y0 = [], None
    for y, v in enumerate(list(a.any(axis=1)) + [False]):
        if v and y0 is None:
            y0 = y
        elif not v and y0 is not None:
            xs = np.where(a[y0:y].any(axis=0))[0]
            out.append((int(xs[0]), y0, int(xs[-1]) + 1, y))
            y0 = None
    return a, out


def palabras(a, caja, hueco=7):
    """Las palabras de un renglón: tramos de tinta separados por más de `hueco` px (un espacio mide 8 o 9)."""
    x0, y0, x1, y1 = caja
    out, ini, ult = [], None, None
    for i, v in enumerate(a[y0:y1, x0:x1].any(axis=0)):
        if v:
            if ini is None:
                ini = i
            elif i - ult > hueco:
                out.append((x0 + ini, x0 + ult + 1))
                ini = i
            ult = i
    out.append((x0 + ini, x0 + ult + 1))
    return out


def tramo(L, pal, a, b, aire=5):
    """Caja de las palabras a..b (inclusive) del renglón L."""
    return pal[a][0] - aire, L[1] - aire, pal[b][1] + aire, L[3] + aire


def cadena(pasos, fin, velo=.6):
    """Resaltes de una página clara, uno tras otro: cada uno se va mientras entra el siguiente, y el último aguanta hasta `fin`.
    Así el velo no se levanta nunca (una página blanca sin velo, aunque sea dos décimas, deslumbra)."""
    return [(t, pasos[i + 1][0] + .25 if i + 1 < len(pasos) else fin, caja, velo) for i, (t, caja) in enumerate(pasos)]


def del_json(ruta):
    j = json.loads(Path(ruta).read_text(encoding="utf-8"))
    return [(l["x"], l["y"], l["x"] + l["w"], l["y"] + l["h"]) for l in j["lineas"]]


def renglon_de(L, caja):
    """Índice del renglón medido que cae dentro de esa caja del `.json`."""
    cy = (caja[1] + caja[3]) / 2
    return next(i for i, r in enumerate(L) if r[1] <= cy + 6 and r[3] >= cy - 6 and r[1] > caja[1] - 4)


tinta_d, LD = renglones(AQUI / "web/anthropic_define.png")
jd1, jd2 = del_json(AQUI / "web/anthropic_define.json")            # «are systems where LLMs… orchestrated» / «through predefined code paths.»
iw = renglon_de(LD, jd1)
assert renglon_de(LD, jd2) == iw + 1
D_DIST, D_W1, D_W2, D_A1, D_A2, D_A3 = LD[iw - 1], LD[iw], LD[iw + 1], LD[iw + 2], LD[iw + 3], LD[iw + 4]
pw1, pa1, pa2 = palabras(tinta_d, D_W1), palabras(tinta_d, D_A1), palabras(tinta_d, D_A2)
# «• Workflows are systems where LLMs and tools are orchestrated» / «• Agents, on the other hand, are systems where LLMs dynamically»
# / «direct their own processes and tool usage, maintaining control»: si la cuenta de palabras no sale, la medida no sirve.
assert (len(palabras(tinta_d, D_DIST)), len(pw1), len(pa1), len(pa2)) == (6, 10, 11, 9), "renglones de anthropic_define.png"
assert abs(pw1[2][0] - jd1[0]) < 4, "la palabra que sigue a «Workflows» empieza donde dice el .json"
pd = palabras(tinta_d, D_DIST)
B_DIST = tramo(D_DIST, pd, 0, 5)                                   # «architectural distinction between workflows and agents:»
B_WORD = tramo(D_W1, pw1, 1, 1)                                    # «Workflows»
B_PATHS = (jd2[0] - 4, jd2[1], jd2[2] + 4, jd2[3] + 2)             # «through predefined code paths.»
B_AGENTS = tramo(D_A1, pa1, 1, 1)                                  # «Agents,»
B_DIRECT = tramo(D_A2, pa2, 0, 6)                                  # «direct their own processes and tool usage,»
B_DOS = (D_W1[0] - 6, D_W1[1] - 8, max(D_W1[2], D_A1[2]) + 6, D_A3[3] + 8)       # las dos definiciones

tinta_s, LS = renglones(AQUI / "web/anthropic_simple.png")
js1, js2 = del_json(AQUI / "web/anthropic_simple.json")            # «we recommend finding the» / «simplest solution possible»
i1 = renglon_de(LS, js1)
assert renglon_de(LS, js2) == i1 + 1
S_L1, S_L2, S_L3 = LS[i1], LS[i1 + 1], LS[i1 + 2]
ps1, ps2, ps3 = palabras(tinta_s, S_L1), palabras(tinta_s, S_L2), palabras(tinta_s, S_L3)
# «When building applications with LLMs, we recommend finding the» / «simplest solution possible, and only increasing complexity when»
# / «needed. This might mean not building agentic systems at all. Agentic»
assert (len(ps1), len(ps2), len(ps3)) == (9, 8, 11), "renglones de anthropic_simple.png"
assert abs(ps1[5][0] - js1[0]) < 4 and abs(ps2[0][0] - js2[0]) < 4
B_REC = (js1[0] - 4, js1[1], js1[2] + 4, js1[3] + 2)               # «we recommend finding the»
B_SIMPLE = (js2[0] - 4, js2[1], ps2[2][1] + 4, js2[3] + 2)         # «simplest solution possible,»
B_ONLY = (ps2[3][0] - 5, js2[1], ps2[7][1] + 5, js2[3] + 2)        # «and only increasing complexity when»
B_NEEDED = (ps3[0][0] - 5, js2[1] + S_L3[1] - S_L2[1], ps3[0][1] + 5, js2[3] + 2 + S_L3[1] - S_L2[1])       # «needed.», un renglón más abajo

# ---- los renglones de las terminales, por su texto
fW, _ = corre.busca("WORKFLOW:")
fA, _ = corre.busca("AGENTE:")
f_q, _ = corre.busca("Qué onda banda,")
f_wfin = max(i for i, l in enumerate(corre._pantalla()) if l.strip() and i < fA)       # último renglón del aviso del workflow
f_afin = max(i for i, l in enumerate(corre._pantalla()) if l.strip() and not l.startswith("agentes $"))
f_e1, _ = corre.busca("Equipo 1:")
f_gr, _ = corre.busca("15 grados y nada de lluvia")
# Lo que la voz dice de la corrida tiene que estar en la corrida: «tres llamadas en lugar de una», «cerca de dos mil
# quinientos tokens, contra menos de mil», «más del doble», «más barato, más rápido».
dato = lambda f: re.search(r"(\d+) llamadas? al modelo, (\d+) tokens, ([\d.]+) s", corre._pantalla()[f]).groups()
(n_w, k_w, s_w), (n_a, k_a, s_a) = dato(fW), dato(fA)
assert (int(n_w), int(n_a)) == (1, 3) and int(k_w) < 1000 and 2400 <= int(k_a) <= 2600 and int(k_a) > 2 * int(k_w) and float(s_w) < float(s_a)
TOK_W, TOK_A = f"{k_w} tokens", f"{k_a} tokens"

f_dw, _ = cod.busca("def workflow():")
f_van, _ = cod.busca("quienes_van")
f_equ, c_equ = cod.busca("arma_equipos")
f_tie, _ = cod.busca("clima.invoke")
f_mod, _ = cod.busca("modelo().invoke")
f_ret, _ = cod.busca("return [r]")
f_da, _ = cod.busca("def agente():")
f_doc, _ = cod.busca("El modelo decide qué pedir y en qué orden.")
f_cre, _ = cod.busca("create_agent(")
f_lis, c_lis = cod.busca("[quienes_van, arma_equipos, clima]")
f_inv, c_inv = cod.busca("ENCARGO", desde=f_da)
assert f_van < f_equ < f_tie < f_mod, "la voz dice: primero la lista, luego los equipos, luego el clima, y el modelo al final"

# Los dos encabezados no empiezan en la misma columna («WORKFLOW:» tiene dos letras más): de cerca, la ventana se corta donde
# los dos renglones tienen un espacio. CIF = «modelo, 987 tokens, 10.2 s»; LLA = hasta «…tokens,».
CIF, LLA = (24, 50.6), (0, 41.2)
assert corre._pantalla()[fW][22] == " " and corre._pantalla()[fA][22] == "m" and corre._pantalla()[fW][42] == corre._pantalla()[fA][42] == " "

# ------------------------------------------------------------------ 1 · la corrida ya impresa: el mismo aviso, dos veces
t_una, t_ylas, t1 = T("una gastó más").s, T("y las dos usan").s, T("la primera es un").s
t_dos = w("hecho de dos formas", 2)
P.plano(0, t1, corre, tmap=[(0, corre.dur)], etiqueta=E_COR,
        cam=[C(f_q, f_q, 0, 15, ancla=.2, margen=.14),                               # «Qué onda banda,» llenando el ancho
             C(fW, fA, 0, 54, t=.1, dur=1.6, ancla=.25, margen=.04),                 # se abre: los dos encabezados
             C(fW, fA, 0, 54, t=1.85, dur=1.7, ancla=.265, margen=.012),             # y sigue acercándose: nada quieto bajo el titular
             C(fW, fA, *CIF, t=t_una - .2, dur=1.0),                                 # las dos cifras, grandes
             C(fW, fA, *LLA, t=t_ylas - .2, dur=1.1, margen=.03)],                   # «…al modelo», en los dos
        resaltes=[(t_dos - .1, t_una - .15, corre.caja_de("WORKFLOW:"), .15), (t_dos + .15, t_una - .15, corre.caja_de("AGENTE:"), .15),
                  (w("una gastó más", 1), t_ylas - .1, corre.caja_de(TOK_A), .25), (w("que la otra", 1), t_ylas - .1, corre.caja_de(TOK_W), .25),
                  (w("y las dos usan", 1), t1 - .25, corre.caja_de("modelo", desde=fW), .22),
                  (w("y las dos usan", 2), t1 - .25, corre.caja_de("modelo", desde=fA), .22)])
pal = lambda i, ac=0: [round(T.W[i]["s"], 3), T.W[i]["w"], ac]
P.grafico(0, t_una - .1, "titular", y=1006, tam=104, velo=640,
          lineas=[[pal(0), pal(1), pal(2)], [pal(3), pal(4), pal(5)], [pal(6), pal(7)], [pal(8, 1), pal(9, 1)]])
P.rotulo(t_una + .1, t_ylas - .3, "Una gastó más del doble.", "más del doble")
P.rotulo(t_ylas + .1, t1 - .35, "Y es el mismo modelo.", "el mismo modelo")
P.acento(w("una gastó más", 1), "dato")

# ------------------------------------------------------------------ 2 · workflow(): el camino escrito, paso por paso (y el riel debajo)
t2 = T("la segunda es un").s
t_cam, t_pri, t_lue, t_cli, t_sie = T("el camino está").s, T("primero la lista").s, T("luego los equipos").s, T("luego el clima").s, T("siempre en ese").s
t_mod, t_alf, t_solo = T("el modelo entra").s, T("al final y").s, T("y solo redacta").s
a, e, _f = cod.orden("ver lecciones/04_workflow.py")
P.plano(t1, t2, cod, vp=VPR, tmap=[(t1, a - .05), (t1 + .65, e), (t1 + .75, FC)], teclas=cod.teclas("ver lecciones/04_workflow.py"), etiqueta=E_COD,
        cam=[K(0, 2, 0, 45, vp=VPR, ancla=.42),
             K(f_dw, f_dw, 5, 21, t=t1 + .6, dur=1.0, vp=VPR, margen=.12),                         # «def workflow():»
             K(f_dw, f_ret, 0, 46, t=t_cam - .25, dur=1.3, vp=VPR, margen=.03),                    # la función, de «def» a «return»
             K(f_van, f_mod, 0, 38, t=t_pri - .35, dur=1.0, vp=VPR, margen=.04),                   # los tres pasos, con su número de renglón
             K(f_mod, f_mod, 5, 35, t=t_mod - .3, dur=1.0, vp=VPR, margen=.05),                    # «r = modelo().invoke([»
             K(f_dw, f_ret, 5, 41, t=t_alf - .1, dur=1.8, vp=VPR, margen=.04)],                    # y se aleja: es el último paso
        resaltes=[(w("es un workflow", 2), t_cam - .2, cod.caja_de("def workflow():"), .45),
                  (w("el camino está escrito", 3), t_pri - .2, cod.caja_de("Tres pasos fijos."), .4),
                  (t_pri, t_lue - .05, cod.caja_de("quienes_van"), .4), (t_lue, t_cli - .05, cod.caja_de("arma_equipos"), .4),
                  (t_cli, t_sie - .05, cod.caja_de("clima", desde=f_tie), .4),
                  (t_sie, t_mod - .25, cod.caja(f_van, 1, f_tie, c_equ + len("arma_equipos")), .3),
                  (t_mod + .2, t2 - .2, cod.caja_de("modelo().invoke"), .45)])
P.grafico(t1, t2, "riel", y=1400, tam=40, sello=round(w("y solo redacta", 2) + .1, 3),
          paradas=[[round(w("primero la lista", 2), 3), "lista"], [round(w("luego los equipos", 2), 3), "equipos"],
                   [round(w("luego el clima", 2), 3), "clima"], [round(w("el modelo entra", 2), 3), "redacta"]])
P.rotulo(t_cam, t_pri - .3, "El camino está escrito en código.", "escrito en código", chico=True)
P.rotulo(t_sie, t_mod + .2, "Siempre en ese orden.", "en ese orden")
P.rotulo(w("el modelo entra", 2), t_solo, "El modelo entra una sola vez.", "una sola vez")
P.rotulo(w("y solo redacta", 1), t2 - .35, "Y solo redacta.", "solo redacta")

# ------------------------------------------------------------------ 3 · agente(): las mismas herramientas, y él decide
t3 = T("tres llamadas al modelo").s
t_rec, t_enc, t_el = T("recibe las mismas").s, T("y el mismo encargo").s, T("y él decide").s
P.plano(t2, t3, cod, tmap=[(t2, FC)], etiqueta=E_COD,
        cam=[K(f_da, f_da, 5, 19, margen=.14),                                                     # «def agente():»
             K(f_cre, f_lis + 1, c_lis, c_lis + 35, t=t_rec - .3, dur=1.1, margen=.015),           # la lista de herramientas (columna 26: ahí
             K(f_inv, f_inv, c_lis, c_lis + 35, t=t_enc - .15, dur=.9, margen=.015),               # empiezan también «modelo(),» y «{"messages"…»)
             K(f_doc, f_doc, 9, 57, t=t_el - .1, dur=1.1, margen=.02),                             # «El modelo decide qué pedir y en qué orden.»
             K(f_doc, f_inv, 9, 57, t=w("y en qué orden", 0), dur=2.2, margen=.02)],
        resaltes=[(w("es un agente", 2), t_rec - .2, cod.caja_de("def agente():"), .45),
                  (w("recibe las mismas", 2), t_enc + .05, cod.caja_de("[quienes_van, arma_equipos, clima]"), .45),
                  (w("y el mismo encargo", 2), t_el + .3, cod.caja(f_inv, c_inv, f_inv, c_inv + 7), .45),
                  (w("y él decide", 1), t3 - .2, cod.caja_de("El modelo decide qué pedir y en qué orden."), .4)])
P.rotulo(t_rec + .2, t_el + .2, "Mismas herramientas, mismo encargo.", "mismo encargo", chico=True)
P.rotulo(w("y él decide", 1), t3 - .35, "Él decide qué pedir, y en qué orden.", "Él decide", chico=True)

# ------------------------------------------------------------------ 4 · lo que costó: los dos encabezados
t4 = T("esa es toda").s
t_lug, t_cer, t_con = T("en lugar de una").s, T("cerca de dos mil").s, T("contra menos de").s
P.plano(t3, t4, corre, tmap=[(t3, corre.dur)], etiqueta=E_COR,
        cam=[C(fW, fA, 0, 54, margen=.04), C(fW, fA, *LLA, t=t3 + .05, dur=1.0, margen=.03), C(fW, fA, *CIF, t=t_cer - .35, dur=1.0)],
        resaltes=[(t3 + .15, t_lug + .1, corre.caja_de(f"{n_a} llamadas al modelo"), .4), (t_lug + .05, t_cer - .3, corre.caja_de(f"{n_w} llamada al modelo"), .4),
                  (w("cerca de dos mil", 2), t_con + .1, corre.caja_de(TOK_A), .4), (t_con + .05, t4 - .2, corre.caja_de(TOK_W), .4)])
P.rotulo(t3, t_cer - .35, "Tres llamadas en lugar de una.", "Tres llamadas")
P.rotulo(w("cerca de dos mil", 2), t4 - .35, f"{k_a} tokens contra {k_w}.", f"{k_a} tokens")
P.acento(w("cerca de dos mil", 2), "dato")

# ------------------------------------------------------------------ 5 · la fuente: cómo los distingue Anthropic
t5 = T("cuál conviene").s
t_yan, t_enw, t_esc, t_ena, t_dec = T("y anthropic la").s, T("en un workflow").s, T("escrito en el código").s, T("en un agente").s, T("el camino lo decide").s
X0, X1 = 92, 800                                                   # de cerca: la mitad izquierda de las dos definiciones
P.plano(t4, t5, define, etiqueta=E_PAG, fondo=PAPEL, corte="funde",
        # Página clara: nunca entera. Entra ya en «distinction between workflows and agents:», se abre al renglón completo, baja a
        # las dos definiciones y lee cada una de cerca. `ancla` baja: arriba de la frase solo hay cabecera del sitio.
        cam=[F(define, pd[1][0] - 20, D_DIST[1] - 10, D_DIST[2] + 20, D_DIST[3] + 10, ancla=.22),
             F(define, D_DIST[0] - 12, D_DIST[1] - 10, D_DIST[2] + 20, D_DIST[3] + 10, t=t4 + .1, dur=1.5, ancla=.22),
             F(define, B_DOS[0] - 10, B_DOS[1], B_DOS[2] + 10, B_DOS[3], t=t_yan - .2, dur=1.2, ancla=.3),           # las dos definiciones
             F(define, X0, D_W1[1] - 10, X1, D_W2[3] + 10, t=t_enw - .25, dur=1.0, ancla=.3),
             F(define, X0, D_A1[1] - 10, X1, D_A3[3] + 10, t=t_ena - .25, dur=1.0, ancla=.36)],
        resaltes=cadena([(t4 + .02, B_DIST), (t_yan, B_DOS), (t_enw, B_WORD), (t_esc - .15, B_PATHS), (t_ena, B_AGENTS), (t_dec, B_DIRECT)], t5 + .3))
P.rotulo(t_enw + .1, t_ena - .3, "Workflow: el camino está en el código.", "en el código", chico=True)
P.rotulo(t_ena + .1, t5 - .35, "Agente: el camino lo decide el modelo.", "lo decide el modelo", chico=True)

# ------------------------------------------------------------------ 6 · la pregunta, sobre el código
t6 = T("el aviso del jueves").s
t_con2 = T("conoces los pasos").s
P.plano(t5, t6, cod, tmap=[(t5, FC)], etiqueta=E_COD,
        cam=[K(f_dw, f_da, 5, 37, margen=.07), K(f_dw, f_da, 5, 35, t=t5 + .1, dur=2.4, margen=.03),          # las dos funciones
             K(f_dw, f_mod, 0, 38, t=t_con2 - .35, dur=1.1, margen=.04)],                                      # los pasos de workflow()
        resaltes=[(t5 + .05, t_con2 - .2, cod.caja_de("def workflow():"), .2), (t5 + .3, t_con2 - .2, cod.caja_de("def agente():"), .2),
                  (w("conoces los pasos", 2), t6 - .2, cod.caja(f_van, 1, f_tie, c_equ + len("arma_equipos")), .3)])
P.rotulo(t5, t_con2 - .3, "¿Cuál conviene?", "conviene")
P.rotulo(t_con2, t6 - .35, "¿Conoces los pasos de antemano?", "de antemano")

# ------------------------------------------------------------------ 7 · el aviso de cada jueves: workflow, más barato y más rápido
t7 = T("pero si alguien").s
t_los, t_wf, t_bar, t_rap, t_hace = T("los pasos se saben").s, w("entonces workflow", 1), T("más barato").s, T("más rápido").s, T("y hace lo mismo").s
# De cerca, la ventana se corta donde los renglones del aviso tienen un espacio (columna 18: «…está todo listo para hoy jueves a»).
assert corre._pantalla()[f_q][18] == corre._pantalla()[f_q + 1][18] == " "
P.plano(t6, t_hace, corre, tmap=[(t6, corre.dur)], etiqueta=E_COR,
        cam=[C(fW, f_wfin, 0, 54, margen=.04, ancla=.3),                                                      # el aviso entero, un instante
             C(f_q, f_q + 2, 19.6, 53.6, t=t6 + .1, dur=1.3, margen=.02, ancla=.3),                           # «…para hoy jueves a»
             C(f_gr, f_e1 + 1, 0, 43, t=t_los - .45, dur=1.1, margen=.03, ancla=.4),                          # el clima y los equipos: los pasos
             C(fW, fW, 0, 29, t=t_wf - .8, dur=.8, margen=.04, ancla=.28),                                    # «WORKFLOW: 1 llamada al modelo,»
             C(fW, fW, 23, 49.4, t=t_bar - .3, dur=.8, margen=.03, ancla=.28)],                               # «modelo, 987 tokens, 10.2 s»
        resaltes=[(w("el aviso del jueves", 3), t_los - .35, corre.caja_de("hoy jueves"), .35),
                  (t_los, t_los + .8, corre.caja_de("15 grados y nada de lluvia"), .35), (t_los + .65, t_wf - .7, corre.caja(f_e1, 0, f_e1 + 1, 42), .35),
                  (t_wf - .05, t_bar - .1, corre.caja_de("WORKFLOW:"), .45), (t_bar, t_rap - .05, corre.caja_de(TOK_W), .45),
                  (t_rap, t_hace + .3, corre.caja_de(f"{s_w} s"), .45)])
P.rotulo(t_los, t_wf - .35, "Los pasos se saben.", "se saben")
P.rotulo(t_wf, t_hace - .3, "Workflow: más barato, más rápido.", "Workflow", chico=True)
P.acento(t_wf, "ok")

# ------------------------------------------------------------------ 8 · los dos docstrings: pasos fijos, o el modelo decide
# «Hace lo mismo cada vez» y «nadie sabe qué pasos van a hacer falta» están escritos en el propio código, uno en cada función:
# la cámara baja de `workflow()` a `agente()` en un solo plano. La corrida del agente entra en «Ahí sí: agente».
t8 = T("la recomendación de").s
t_pre, t_nad, t_ahi, t_ag = T("pregunta cualquier cosa").s, T("nadie sabe qué").s, T("ahí sí").s, w("ahí sí agente", 2)
P.plano(t_hace, t_ahi - .15, cod, tmap=[(t_hace, FC)], etiqueta=E_COD,
        cam=[K(f_dw, f_mod, 5, 43, margen=.04, ancla=.3), K(f_dw, f_tie, 5, 37, t=t_hace + .1, dur=2.3, margen=.04, ancla=.3),   # «"""Tres pasos fijos.»
             K(f_inv, f_inv, c_lis, c_lis + 35, t=t7 + .1, dur=1.3, margen=.015, ancla=.6),                   # lo que le llega: un mensaje
             K(f_doc, f_doc, 9, 57, t=t_nad - .4, dur=1.1, margen=.02, ancla=.55)],                           # «El modelo decide qué pedir…»
        resaltes=[(w("y hace lo mismo", 1), t7 - .2, cod.caja_de("Tres pasos fijos."), .45),
                  (t_pre - .1, t_nad - .3, cod.caja_de('("user", ENCARGO)', desde=f_da), .45),
                  (t_nad + .05, t_ahi - .3, cod.caja_de("El modelo decide qué pedir y en qué orden."), .45)])
P.plano(t_ahi - .15, t8, corre, tmap=[(t_ahi - .15, corre.dur)], etiqueta=E_COR,
        cam=[C(fA, f_afin, 0, 54, margen=.04, ancla=.45), C(fA, fA, 0, 28, t=t_ahi - .05, dur=1.2, margen=.04, ancla=.3)],   # «AGENTE: 3 llamadas al modelo,»
        resaltes=[(t_ag - .05, t8 - .2, corre.caja_de("AGENTE:"), .45)])
P.rotulo(t_hace + .15, t7 - .35, "Y hace lo mismo cada vez.", "lo mismo")
P.rotulo(t7 + .4, t_nad - .3, "¿Y si pregunta cualquier cosa?", "cualquier cosa")
P.rotulo(t_nad, t_ahi - .3, "Nadie sabe qué pasos harán falta.", "qué pasos", chico=True)
P.rotulo(t_ahi, t8 - .35, "Ahí sí: agente.", "agente")
P.acento(t_ag, "ok")

# ------------------------------------------------------------------ 9 · la recomendación: empezar por lo más simple
t9 = T("un agente no es").s
t_emp, t_sub, t_scu = T("es empezar por").s, T("y subir de").s, T("solo cuando haga").s
P.plano(t8, t9, simple, etiqueta=E_PAG, fondo=PAPEL, corte="funde",
        cam=[F(simple, S_L1[0] + 280, S_L1[1] - 10, S_L1[2] + 40, S_L1[3] + 10, ancla=.3),
             F(simple, B_REC[0] - 190, B_REC[1] - 10, B_REC[2] + 40, B_REC[3] + 10, t=t8 + .1, dur=1.5, ancla=.3),         # «…we recommend finding the»
             F(simple, S_L2[0] - 15, S_L2[1] - 10, S_L2[0] + 660, S_L2[3] + 10, t=t_emp - .1, dur=1.1, ancla=.3),           # «simplest solution possible,»
             F(simple, B_ONLY[0] - 40, S_L2[1] - 10, B_ONLY[2] + 30, S_L2[3] + 10, t=t_sub - .15, dur=1.2, ancla=.3),       # «and only increasing complexity when»
             F(simple, S_L3[0] - 15, S_L3[1] - 10, S_L3[0] + 660, S_L3[3] + 10, t=t_scu - .1, dur=1.0, ancla=.3)],          # «needed.»
        resaltes=cadena([(t8 + .02, B_REC), (w("es empezar por", 1), B_SIMPLE), (t_sub + .15, B_ONLY), (w("solo cuando haga", 1), B_NEEDED)], t9 + .3))
P.rotulo(t_emp, w("y subir de", 1) - .3, "Empieza por lo más simple.", "lo más simple")
P.rotulo(w("y subir de", 1), t9 - .35, "Y sube solo cuando haga falta.", "solo cuando haga falta")

# ------------------------------------------------------------------ 10 · el cierre: los dos encabezados, con sus cifras
t10, t_cue = T("es otra herramienta").s, T("y cuesta más").s
P.plano(t9, P.dur, corre, tmap=[(t9, corre.dur)], etiqueta=E_COR,
        cam=[C(fW, fA, 0, 54, margen=.04), C(fW, fA, *LLA, t=t9 + .1, dur=1.5, margen=.03), C(fW, fA, *CIF, t=t10 + .1, dur=1.4),
             C(fW, fA, CIF[0], CIF[1], t=t_cue + .5, dur=2.4, margen=.1)],
        resaltes=[(w("un agente no es", 1), t10 + .2, corre.caja_de("AGENTE:"), .2), (w("nivel de un workflow", 3), t10 + .2, corre.caja_de("WORKFLOW:"), .2),
                  (w("y cuesta más", 1), P.dur - .9, corre.caja_de(TOK_A), .3)])
P.rotulo(t10, t_cue - .3, "Es otra herramienta.", "otra herramienta")
P.rotulo(t_cue, P.dur - 1.2, "Otra herramienta. Y cuesta más.", "Y cuesta más.")
P.acento(w("y cuesta más", 1), "dato")
P.guarda()
