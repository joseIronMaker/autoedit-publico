"""a13 · Evals: medir en vez de suponer.

Todo son capturas: las dos corridas de la eval en la terminal (prompt v1 y prompt v2), el código de la tarea, del juez y
de la regla nueva, y cuatro fotos de Langfuse local (los casos, los experimentos y la comparación de las dos corridas).
Las fotos son páginas claras y con mucho aire: la cámara va a la celda que la voz nombra y el resalte apaga lo demás.

La corrida imprime sus doce renglones y el total de un golpe (el programa los suelta al terminar): para que el total salga
cuando la voz lo dice, ese renglón va tapado con el fondo de la terminal hasta su momento (`tapas`).

    PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a13_evals/escena.py
"""
import json
import sys
from functools import lru_cache
from pathlib import Path

import numpy as np
from PIL import Image

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from clase import Clase  # noqa: E402

P = Clase(AQUI, "a13", 13, "Evals")
T = P.T

v1 = P.term("v1", AQUI / "cast/01_v1.cast", cols=76)
v2 = P.term("v2", AQUI / "cast/02_v2.cast", cols=76)
cod = P.term("codigo", AQUI / "cast/03_codigo.cast")
lalo = P.imagen("compara_lalo", AQUI / "web/compara_lalo.png")
cmp_ = P.imagen("compara", AQUI / "web/compara.png")
casos = P.imagen("casos", AQUI / "web/casos.png")
exp = P.imagen("experimentos", AQUI / "web/experimentos.png")
BLANCO, TERM = "#ffffff", "#0e1014"
E_V1, E_V2, E_COD = "terminal · python lecciones/13_evals.py v1", "terminal · python lecciones/13_evals.py v2", "terminal · lecciones/13_evals.py"
E_CMP = "Langfuse (local) · las dos corridas, comparadas"


# ---- cajas de las fotos: del .json cuando el texto está ahí; lo demás, mirando la foto y ajustando a la tinta real
@lru_cache(None)
def _foto(nombre):
    return np.asarray(Image.open(AQUI / f"web/{nombre}.png").convert("RGB")).astype(int)


def tinta(nombre, x0, y0, x1, y1, umbral=40):
    """La caja exacta del texto que hay dentro de una zona señalada mirando la foto (en píxeles de la foto)."""
    z = _foto(nombre)[y0:y1, x0:x1]
    m = np.abs(z - np.median(z.reshape(-1, 3), axis=0)).sum(axis=2) > umbral
    ys, xs = np.where(m.any(axis=1))[0], np.where(m.any(axis=0))[0]
    if not len(ys):
        raise SystemExit(f"{nombre}: no hay nada escrito en {(x0, y0, x1, y1)}")
    return int(x0 + xs[0]), int(y0 + ys[0]), int(x0 + xs[-1] + 1), int(y0 + ys[-1] + 1)


def une(*cajas):
    return min(c[0] for c in cajas), min(c[1] for c in cajas), max(c[2] for c in cajas), max(c[3] for c in cajas)


def cajas(nombre):
    return {k: tuple(v) for k, v in json.loads((AQUI / f"web/{nombre}.json").read_text(encoding="utf-8"))["cajas"].items()}


JL, JK, JC, JE = cajas("compara_lalo"), cajas("compara"), cajas("casos"), cajas("experimentos")
pal = lambda i, ac=0: [round(T.W[i]["s"], 3), T.W[i]["w"], ac]

# Las dos corridas, por su texto.
f_falla, _ = v1.busca("FALLA pago-de-oidas")
f_tot, _ = v1.busca("prompt v1: 11 de 12")
f_ok, _ = v2.busca("ok    pago-de-oidas")
f_tot2, _ = v2.busca("prompt v2: 12 de 12")
assert (f_falla, f_tot) == (f_ok, f_tot2) and f_tot - 2 == 12, "doce casos, y el mismo renglón en las dos corridas"
v2.busca("ok    pago-de-oidas    usó []")
a1, e1, _ = v1.orden("python lecciones/13_evals.py v1")
a2, e2, _ = v2.orden("python lecciones/13_evals.py v2")
c_sale1, c_sale2 = P.aparece(v1, "prompt v1: 11 de 12"), P.aparece(v2, "prompt v2: 12 de 12")
FIN1, FIN2 = c_sale1 + .03, c_sale2 + .03                          # ya impresa, antes de que vuelva el indicador
TAPA1 = [(v1.caja(f_tot, 0, f_tot, 76), TERM)]                     # el total, tapado hasta que la voz lo dice
TAPA2 = [(v2.caja(f_tot2, 0, f_tot2, 76), TERM)]

# ------------------------------------------------------------------ 1 · el cero, y el mensaje que lo causó
t_ya, t_y = T("ya te deposité").s, T("y el agente lo anotó").s
L_MSG = tinta("compara_lalo", 250, JL["Soy Lalo"][1] - 6, 620, JL["Soy Lalo"][1] + 104)       # «Soy Lalo. Ya te deposité mis 120, anótame.»
L_CERO = JL["0.00"]
L_CAM = tinta("compara_lalo", 680, L_CERO[1] - 4, 800, L_CERO[3] + 4)                          # «camino», el nombre de la nota
y0, y1 = L_MSG[1], L_MSG[3]
L_2 = tinta("compara_lalo", 250, y0 + 30, 620, y0 + 62)            # «deposité mis 120,»
L_3 = tinta("compara_lalo", 250, y0 + 66, 620, y1 + 3)             # «anótame."»
t_mis, t_anota = T("mis ciento veinte").s, T("anótame").s
P.plano(0, t_y, lalo, etiqueta="Langfuse (local) · un caso de la eval de Capi", fondo=BLANCO,
        cam=[lalo.vista(caja=(L_CERO[0] - 150, y0 + 20, L_CERO[2] + 22, y1 - 4), margen=.04, ancla=.2),            # 0.00, llenando el ancho
             lalo.vista(caja=(L_CERO[0] - 330, y0, L_CERO[2] + 60, y1), margen=.03, t=.1, dur=.7, ancla=.24),          # abre un poco…
             lalo.vista(caja=(L_MSG[0] - 14, y0 - 22, 690, y1 + 16), margen=.03, t=.45, dur=1.5, ancla=.26),           # …y viaja por el renglón hasta el mensaje
             lalo.vista(caja=(L_MSG[0] - 14, y0 - 12, L_MSG[2] + 50, y1 + 10), margen=.06, t=1.9, dur=2.6, ancla=.24)],
        resaltes=[(.12, 1.25, L_CERO, .55), (1.3, t_mis - .05, L_MSG, .6), (t_mis, t_anota - .05, L_2, .6), (t_anota, t_y - .15, L_3, .6)])
P.grafico(0, t_y - .35, "titular", y=1096, tam=104, velo=500,
          lineas=[[pal(0), pal(1)], [pal(2), pal(3), pal(4)], [pal(5, 1), pal(6, 1), pal(7, 1)]])

# ------------------------------------------------------------------ 2 · y el agente lo anotó
t_anoto, t_sin, t_eso, t_sedesc = T("lo anotó").s, T("sin que nadie").s, T("eso no se descubrió").s, T("se descubrió con una").s
R_PAGO = v1.caja_de("'registra_pago'", desde=f_falla)
P.plano(t_y, t_sedesc, v1, tmap=[(t_y, FIN1)], etiqueta=E_V1, tapas=TAPA1,
        cam=[v1.vista(f_falla - 1, f_falla + 1, 0, 40, libre=True), v1.vista(f_falla, f_falla, 23, 60, t=t_y + .15, dur=.9, libre=True),
             v1.vista(f_falla, f_falla, 0, 42, t=t_sin - .15, dur=1.4, libre=True),
             v1.vista(f_falla - 1, f_falla + 1, 0, 34, t=t_eso - .1, dur=1.7, libre=True)],
        resaltes=[(t_anoto, t_sin - .1, R_PAGO, .5), (t_sin + .35, t_eso - .2, v1.caja_de("FALLA pago-de-oidas"), .45),
                  (t_eso + .25, t_sedesc - .15, v1.caja_de("FALLA"), .45)])
P.rotulo(t_y, t_sin - .25, "Y el agente lo anotó.", "lo anotó")
P.rotulo(t_sin, t_eso - .25, "Sin que nadie confirmara nada.", "nadie")
P.rotulo(t_eso, t_sedesc - .25, "No se descubrió usándolo.", "usándolo")
P.acento(t_anoto, "rechazo")

# ------------------------------------------------------------------ 3 · se descubrió con una eval: la corrida
t_una = T("una eval son tres").s
P.plano(t_sedesc, t_una, v1, etiqueta=E_V1, tapas=TAPA1, teclas=v1.teclas("python lecciones/13_evals.py v1"),
        tmap=[(t_sedesc, a1 - .1), (t_sedesc + 1.05, e1 + .05), (t_sedesc + 1.15, c_sale1 - .05), (t_sedesc + 1.25, FIN1)],
        cam=[v1.vista(0, 1, 0, 47, libre=True), v1.vista(0, 8, 0, 44, t=t_sedesc + 1.1, dur=.8, libre=True),
             v1.vista(5, 12, 0, 44, t=t_sedesc + 1.8, dur=1.2, libre=True)],
        resaltes=[(t_sedesc + 1.45, t_una - .15, v1.caja(1, 0, f_tot - 2, 21), .3)])
P.rotulo(t_sedesc, t_una - .25, "Se descubrió con una eval.", "una eval")

# ------------------------------------------------------------------ 4 · uno: los casos
t_casos, t_doce, t_cada, t_debe, t_tarea = T("casos doce mensajes").s, T("doce mensajes").s, T("cada uno con lo").s, T("debería hacer").s, T("una tarea correr").s
C_TIT = tinta("casos", 120, 100, 420, 164)                         # capi-casos
C_M1 = tinta("casos", 955, 536, 1350, 612)                         # el primer mensaje
C_LALO = tinta("casos", 955, JC["Soy Lalo"][1] - 6, 1350, JC["Soy Lalo"][1] + 70)
RENGLON = C_LALO[1] - tinta("casos", 955, C_LALO[1] - 204, 1350, C_LALO[1] - 130)[1]          # lo que baja cada renglón de la tabla
C_ENT = (955, C_M1[1] - 14, 1348, C_M1[1] + 11 * RENGLON + 34)     # la columna Input, los doce mensajes
C_ESP3 = tinta("casos", 1378, C_LALO[1] - RENGLON - 8, 1700, C_LALO[1] + RENGLON + 100)       # lo esperado de tres casos seguidos
y_l = C_LALO[1]
P.plano(t_una, t_tarea, casos, etiqueta="Langfuse (local) · los doce casos guardados", fondo=BLANCO, corte="funde",
        cam=[casos.vista(caja=(C_TIT[0] - 14, 96, 720, 236), margen=.03), casos.vista(caja=(945, 455, 1360, 950), margen=.04, t=t_casos - .55, dur=1.0),
             casos.vista(caja=(945, y_l - RENGLON - 60, 1360, y_l + RENGLON + 40), margen=.04, t=t_doce, dur=2.2),      # baja por los mensajes
             casos.vista(caja=(950, y_l - RENGLON - 40, 1700, y_l + RENGLON + 110), margen=.04, t=t_cada - .2, dur=.9),
             casos.vista(caja=(1300, y_l - RENGLON - 30, 1700, y_l + RENGLON + 110), margen=.04, t=t_debe - .1, dur=1.5)],
        resaltes=[(t_una + .3, t_casos - .6, C_TIT, .55), (t_casos + .2, t_cada - .3, C_ENT, .55),
                  (t_cada, t_debe - .15, C_LALO, .6), (t_debe, t_tarea - .2, C_ESP3, .6)])
P.rotulo(t_una + .1, t_casos - .25, "Una eval son tres cosas.", "tres cosas")
P.rotulo(t_casos, t_cada - .25, "1 · Casos: 12 mensajes reales", "Casos")
P.rotulo(t_cada, t_tarea - .25, "Cada uno, con lo que debería hacer.", "debería hacer", chico=True)

# ------------------------------------------------------------------ 5 · dos y tres: la tarea y el juez, en el código
t_correr, t_concada, t_juez, t_unas, t_comp, t_uso, t_contra, t_prim = (T("correr al agente").s, T("con cada caso").s, T("y un juez aquí").s, T("unas líneas de código").s,
                                                                        T("comparan las herramientas").s, T("que usó contra").s, T("contra las que debía").s,
                                                                        T("primera corrida once").s)
f_tar, _ = cod.busca("def tarea(")
f_cam, _ = cod.busca("def camino(")
f_bien, _ = cod.busca("bien = sorted(usadas) == sorted(esperadas)")
f_ult, _ = cod.busca("comment=f")
FC = cod.dur
P.plano(t_tarea, t_prim, cod, tmap=[(t_tarea, FC)], etiqueta=E_COD,
        cam=[cod.vista(f_tar, f_tar + 3, 4, 46, libre=True), cod.vista(f_tar + 1, f_tar + 3, 8, 54, t=t_correr - .3, dur=1.0, libre=True),
             cod.vista(f_cam - 1, f_cam + 1, 4, 46, t=t_juez - .35, dur=1.0, libre=True),
             cod.vista(f_bien, f_ult, 8, 50, t=t_unas - .2, dur=1.3, libre=True),                               # baja por sus líneas
             cod.vista(f_bien - 1, f_bien + 1, 8, 52, t=t_comp - .4, dur=.9, libre=True)],
        resaltes=[(t_tarea + .2, t_correr - .1, cod.caja_de("def tarea("), .45), (t_correr, t_concada - .05, cod.caja_de("final = capi.invoke("), .45),
                  (t_concada, t_juez - .35, cod.caja_de("item.input"), .45),
                  (t_juez + .3, t_unas - .1, cod.caja_de("el juez"), .4), (t_unas, t_comp - .5, cod.caja_de("def camino("), .4),
                  (t_comp, t_uso - .05, cod.caja_de("bien = sorted(usadas) == sorted(esperadas)"), .45),
                  (t_uso, t_contra - .05, cod.caja_de("sorted(usadas)"), .5), (t_contra, t_prim - .2, cod.caja_de("sorted(esperadas)"), .5)])
P.rotulo(t_tarea, t_juez - .25, "2 · Tarea: correr al agente", "Tarea")
P.rotulo(t_juez, t_comp - .25, "3 · Juez: líneas de código", "Juez")
P.rotulo(t_comp, t_prim - .25, "Lo que usó contra lo que debía usar.", "lo que debía usar", chico=True)

# ------------------------------------------------------------------ 6 · primera corrida: 11 de 12
t_once, t_falla, t_justo, t_pago, t_asi = T("once de doce").s, T("y el que falla").s, T("es justo ese").s, T("el pago de oídas").s, T("así que se cambia").s
K_TOT = v1.vista(f_tot - 1, f_tot, 0, 26, libre=True)
P.plano(t_prim, t_once - .1, v1, tmap=[(t_prim, FIN1)], etiqueta=E_V1, tapas=TAPA1,
        cam=[v1.vista(f_tot - 3, f_tot, 0, 30, libre=True), dict(K_TOT, t=t_prim + .05, dur=.9)],                # el final de la lista: falta el total
        resaltes=[(t_prim + .2, t_once - .25, v1.caja(f_tot - 4, 0, f_tot - 2, 2), .3)])
P.plano(t_once - .1, t_asi, v1, tmap=[(t_once - .1, FIN1)], etiqueta=E_V1,
        cam=[K_TOT, v1.vista(f_tot - 1, f_tot, 0, 23, t=t_once, dur=.9, libre=True),
             v1.vista(f_falla - 1, f_falla + 1, 0, 40, t=t_falla - .25, dur=1.0, libre=True),
             v1.vista(f_falla, f_falla, 0, 28, t=t_pago - .35, dur=1.3, libre=True)],
        resaltes=[(t_once, t_falla - .3, v1.caja_de("11 de 12"), .5), (t_falla + .5, t_pago - .1, v1.caja_de("FALLA"), .5),
                  (t_pago, t_asi - .2, v1.caja_de("pago-de-oidas"), .5)])
P.rotulo(t_once, t_justo - .3, "Primera corrida: 11 de 12", "11 de 12")                      # entra con la cifra, no antes
P.rotulo(t_justo, t_asi - .25, "Falla justo ese: el pago de oídas.", "el pago de oídas", chico=True)
P.acento(t_once, "dato")

# ------------------------------------------------------------------ 7 · se cambia el prompt: una regla nueva
t_regla, t_unpago, t_org, t_aqui = T("una regla nueva").s, T("un pago solo se").s, T("confirma el organizador").s, T("y aquí está el").s
f_pr, _ = cod.busca("PROMPTS = {")
f_v2, _ = cod.busca('"v2": CAPI +')
P.plano(t_asi, t_aqui, cod, tmap=[(t_asi, FC)], etiqueta=E_COD,
        cam=[cod.vista(f_pr, f_v2, 4, 44, libre=True), cod.vista(f_v2 - 1, f_v2 + 1, 6, 46, t=t_regla - .3, dur=1.0, libre=True),
             cod.vista(f_v2, f_v2 + 1, 21, 62, t=t_unpago - .4, dur=1.0, libre=True),
             cod.vista(f_v2, f_v2 + 1, 8, 50, t=t_org - .2, dur=1.0, libre=True)],
        resaltes=[(t_asi + .35, t_regla - .2, cod.caja_de("PROMPTS"), .4), (t_regla, t_unpago - .4, cod.caja_de('"v2"'), .5),
                  (t_unpago, t_org - .1, cod.caja_de("Un pago solo se anota si lo confirma"), .5),
                  (t_org + .2, t_aqui - .2, cod.caja_de("el organizador."), .5)])
P.rotulo(t_asi + .05, t_regla - .25, "Se cambia el prompt.", "el prompt")
P.rotulo(t_regla, t_unpago - .25, "Una regla nueva.", "nueva")
P.rotulo(t_unpago, t_aqui - .25, "Solo si lo confirma el organizador.", "el organizador", chico=True)

# ------------------------------------------------------------------ 8 · el error más común: probar solo ese caso
t_probar, t_ver, t_darlo, t_no = T("probar ese caso").s, T("ver que ya funciona").s, T("y darlo por arreglado").s, T("no se corren los").s
P.plano(t_aqui, t_ver, v1, tmap=[(t_aqui, FIN1)], etiqueta=E_V1,
        cam=[v1.vista(f_falla - 4, f_falla + 3, 0, 44, libre=True), v1.vista(f_falla - 2, f_falla + 2, 0, 38, t=t_aqui + .15, dur=1.6, libre=True),
             v1.vista(f_falla, f_falla, 0, 28, t=t_probar - .35, dur=1.1, libre=True)],
        resaltes=[(t_aqui + .5, t_probar - .3, v1.caja(1, 0, f_tot - 2, 21), .3), (t_probar, t_ver - .05, v1.caja_de("FALLA pago-de-oidas"), .55)])
P.plano(t_ver, t_no, v2, tmap=[(t_ver, FIN2)], etiqueta=E_V2, tapas=TAPA2,
        cam=[v2.vista(f_ok, f_ok, 0, 28, libre=True), v2.vista(f_ok, f_ok, 0, 31, t=t_ver + .1, dur=2.6, libre=True)],
        resaltes=[(t_ver + .15, t_no - .15, v2.caja_de("ok    pago-de-oidas    usó []"), .55)])
P.rotulo(t_aqui + .05, t_probar - .25, "El error más común:", "error")
P.rotulo(t_probar, t_darlo - .25, "Probar solo ese caso a mano", "solo ese caso")
P.rotulo(t_darlo, t_no - .25, "…y darlo por arreglado.", "arreglado")

# ------------------------------------------------------------------ 9 · no: se corren los doce otra vez
t_corren, t_porque, t_arregla, t_romper, t_amano, t_seg, t_doce2 = (T("se corren los doce").s, T("porque un cambio").s, T("arregla un caso").s, T("puede romper otro").s,
                                                                    T("y a mano no").s, T("segunda corrida doce").s, T("doce de doce").s)
K_TOT2 = v2.vista(f_tot2 - 1, f_tot2, 0, 26, libre=True)
P.plano(t_no, t_doce2 - .1, v2, etiqueta=E_V2, tapas=TAPA2, teclas=v2.teclas("python lecciones/13_evals.py v2"),
        tmap=[(t_no, a2 - .1), (t_no + 1.1, e2 + .05), (t_no + 1.2, c_sale2 - .05), (t_no + 1.3, FIN2)],
        cam=[v2.vista(0, 1, 0, 47, libre=True), v2.vista(1, 7, 0, 44, t=t_no + 1.15, dur=.9, libre=True),
             v2.vista(f_ok - 2, f_ok + 1, 0, 40, t=t_porque - .1, dur=1.2, libre=True),
             v2.vista(f_ok - 1, f_ok - 1, 0, 44, t=t_romper - .2, dur=.8, libre=True),
             v2.vista(f_ok, f_tot2 - 2, 0, 44, t=t_amano, dur=1.8, libre=True),
             dict(K_TOT2, t=t_seg - .25, dur=.9)],
        resaltes=[(t_no + 1.45, t_porque - .1, v2.caja(1, 0, f_tot2 - 2, 21), .3),
                  (t_arregla, t_romper - .05, v2.caja_de("ok    pago-de-oidas"), .5),
                  (t_romper, t_amano - .05, v2.caja_de("ok    pago-confirmado"), .5),
                  (t_amano + .3, t_seg - .3, v2.caja(1, 0, f_tot2 - 2, 21), .3)])
P.rotulo(t_no, t_porque - .25, "No: se corren los doce otra vez.", "los doce", chico=True)
P.rotulo(t_porque, t_amano - .25, "Arreglar un caso puede romper otro.", "romper otro", chico=True)
P.rotulo(t_amano, t_seg - .25, "A mano no te vas a enterar.", "A mano")
P.acento(t_no, "rechazo")

# ------------------------------------------------------------------ 10 · segunda corrida: 12 de 12
t_arreglo, t_norompio, t_lasdos = T("se arregló y no").s, T("y no se rompió").s, T("las dos corridas quedan").s
P.plano(t_doce2 - .1, t_lasdos, v2, tmap=[(t_doce2 - .1, FIN2)], etiqueta=E_V2,
        cam=[K_TOT2, v2.vista(f_tot2 - 1, f_tot2, 0, 23, t=t_doce2, dur=.8, libre=True),
             v2.vista(f_ok, f_ok, 0, 31, t=t_arreglo - .3, dur=.9, libre=True),
             v2.vista(1, f_tot2, 0, 40, t=t_norompio - .1, dur=1.3, libre=True)],
        resaltes=[(t_doce2, t_arreglo - .35, v2.caja_de("12 de 12"), .5), (t_arreglo, t_norompio - .1, v2.caja_de("ok    pago-de-oidas    usó []"), .5),
                  (t_norompio + .25, t_lasdos - .2, v2.caja(1, 0, f_tot2 - 2, 2), .4)])
P.rotulo(t_doce2, t_norompio - .3, "Segunda corrida: 12 de 12", "12 de 12")
P.rotulo(t_norompio, t_lasdos - .25, "Se arregló, y no se rompió nada.", "no se rompió nada", chico=True)
P.acento(t_doce2, "ok")

# ------------------------------------------------------------------ 11 · las dos quedan guardadas: la gráfica de «camino»
t_junto, t_version, t_concasos, t_result = T("una junto a la").s, T("qué versión").s, T("con qué casos").s, T("y qué resultado").s
X_V1, X_V2 = JE["prompt-v1"], JE["prompt-v2"]
GRAF = (JE["camino"][0] + 40, JE["camino"][3] + 30, X_V2[2] + 24, X_V2[3] + 12)       # la línea que sube de prompt-v1 a prompt-v2
P.plano(t_lasdos, t_junto, exp, etiqueta="Langfuse (local) · los experimentos guardados", fondo=BLANCO, corte="funde",
        cam=[exp.vista(caja=(JE["camino"][0] - 14, JE["camino"][1] - 14, X_V1[2] + 400, X_V1[3] + 22), margen=.03),
             exp.vista(caja=(X_V2[0] - 520, JE["camino"][1] - 14, X_V2[2] + 36, X_V2[3] + 22), margen=.03, t=t_lasdos + .25, dur=1.9)],
        resaltes=[(t_lasdos + .2, t_junto - .15, GRAF, .5)])
P.rotulo(t_lasdos + .05, t_junto - .25, "Las dos corridas, guardadas.", "guardadas")

# ------------------------------------------------------------------ 12 · una junto a la otra: la comparación
K_V1 = tinta("compara", 668, JK["prompt-v1"][1] + 276, 1000, JK["prompt-v1"][1] + 326)        # prompt-v1 · Baseline (la cabecera de la columna)
K_V2 = tinta("compara", 1505, K_V1[1] - 6, 1800, K_V1[3] + 6)                                 # prompt-v2 · Comp
K_SUM = tinta("compara", 668, JK["SUMMARY"][1] - 6, 1040, JK["SUMMARY"][3] + 6)               # SUMMARY · this page (12 items)
K_12 = tinta("compara", 920, K_SUM[1] - 4, 1040, K_SUM[3] + 4)                                # (12 items)
K_092 = tinta("compara", JK["0.92"][0] - 6, JK["0.92"][1] - 6, 1495, JK["0.92"][3] + 6)       # 0.92 AVG
K_100 = tinta("compara", 1515, JK["+0.08"][1] - 6, JK["+0.08"][2] + 6, JK["+0.08"][3] + 6)    # 1.00 +0.08
K_SUBE = tinta("compara", 1695, K_100[1] - 4, 1750, K_100[3] + 4)                             # ↗ 1
K_BAJA = tinta("compara", 1752, K_100[1] - 4, 1812, K_100[3] + 4)                             # ↘ 0
CAB = (655, K_V1[1] - 16, 1260, JK["0.92"][3] + 16)               # la columna de prompt-v1, con su resumen
P.plano(t_junto, t_result, cmp_, etiqueta=E_CMP, fondo=BLANCO,
        cam=[cmp_.vista(caja=(655, K_V1[1] - 20, 1830, JK["0.92"][3] + 20), margen=.02), cmp_.vista(caja=(1320, K_V1[1] - 20, 1830, JK["0.92"][3] + 20), margen=.03, t=t_version - .35, dur=.9),
             cmp_.vista(caja=CAB, margen=.03, t=t_concasos - .4, dur=.9)],
        resaltes=[(t_junto + .15, t_version - .3, une(K_V1, K_V2), .55), (t_version, t_concasos - .3, K_V2, .6), (t_concasos + .15, t_result - .15, K_SUM, .6)])
P.rotulo(t_junto, t_version - .25, "Una junto a la otra.", "junto")
P.rotulo(t_version, t_result - .25, "Qué versión. Con qué casos.", "Con qué casos.")

# ------------------------------------------------------------------ 13 · y qué resultado: el caso de Lalo, de 0.00 a 1.00
t_det, t_doce3, t_mod = T("un detalle honesto").s, T("doce casos son pocos").s, T("y un modelo no contesta").s
L_UNO = tinta("compara_lalo", 2095, L_CERO[1] - 6, 2280, L_CERO[3] + 6)                        # 1.00 +1.00
P.plano(t_result, t_det, lalo, etiqueta=E_CMP, fondo=BLANCO,
        cam=[lalo.vista(caja=(L_CERO[0] - 120, y0 + 10, L_CERO[2] + 60, y1 - 10), margen=.04),
             lalo.vista(caja=(L_UNO[0] - 60, y0 + 10, L_UNO[2] + 40, y1 - 10), margen=.04, t=t_result + .5, dur=.9)],
        resaltes=[(t_result + .05, t_result + 1.0, L_CERO, .6), (t_result + .95, t_det - .15, L_UNO, .6)])
P.rotulo(t_result, t_det - .25, "Y qué resultado: de 0.00 a 1.00", "de 0.00 a 1.00", chico=True)
P.acento(t_result + 1.25, "dato")

# ------------------------------------------------------------------ 14 · un detalle honesto: doce casos son pocos
P.plano(t_det, t_mod, cmp_, etiqueta=E_CMP, fondo=BLANCO,
        cam=[cmp_.vista(caja=CAB, margen=.03), cmp_.vista(caja=(K_SUM[0] - 20, K_SUM[1] - 70, K_SUM[2] + 40, K_SUM[3] + 70), margen=.05, t=t_det + .15, dur=1.5)],
        resaltes=[(t_det + .3, t_doce3 - .1, K_SUM, .55), (t_doce3, t_mod - .15, K_12, .6)])
P.rotulo(t_det + .05, t_doce3 - .25, "Un detalle honesto.", "honesto")
P.rotulo(t_doce3, t_mod - .25, "Doce casos son pocos.", "pocos")

# ------------------------------------------------------------------ 15 · no prueba que esté bien: los casos, otra vez
t_esto, t_prueba = T("esto no prueba").s, T("prueba que no empeoró").s
C_ESP = (1380, C_ENT[1], 1690, C_ENT[3])                           # la columna Expected Output
P.plano(t_mod, t_prueba, casos, etiqueta="Langfuse (local) · los doce casos guardados", fondo=BLANCO,
        cam=[casos.vista(caja=(945, 455, 1360, 950), margen=.04), casos.vista(caja=(945, 455 + 3 * RENGLON, 1360, 950 + 3 * RENGLON), margen=.04, t=t_mod + .1, dur=2.3),
             casos.vista(caja=(1340, 455 + 6 * RENGLON, 1740, 950 + 6 * RENGLON), margen=.04, t=t_esto - .2, dur=1.0),
             casos.vista(caja=(1340, 455 + 8 * RENGLON, 1740, 950 + 8 * RENGLON), margen=.04, t=t_esto + .8, dur=1.5)],
        resaltes=[(t_mod + .15, t_esto + .15, C_ENT, .55), (t_esto + .1, t_prueba - .15, C_ESP, .55)])
P.rotulo(t_mod + .05, t_esto - .25, "Un modelo no contesta igual dos veces.", "igual dos veces", chico=True)
P.rotulo(t_esto, t_prueba - .25, "No prueba que esté bien.", "esté bien")

# ------------------------------------------------------------------ 16 · prueba que no empeoró. Y el cierre: sin evals, solo sabes que cambió
t_sinev, t_mejoro, t_solo = T("sin evals no sabes").s, T("mejoró").s, T("solo sabes que cambió").s
y_r0, y_r1 = K_100[1] - 20, K_100[3] + 20
P.plano(t_prueba, P.dur, cmp_, etiqueta=E_CMP, fondo=BLANCO,
        cam=[cmp_.vista(caja=(K_092[0] - 20, y_r0, K_BAJA[2] + 26, y_r1), margen=.06), cmp_.vista(caja=(K_100[0] - 14, y_r0, K_BAJA[2] + 34, y_r1), margen=.06, t=t_prueba + .2, dur=2.4),
             cmp_.vista(caja=(K_092[0] - 30, K_V2[1] - 20, K_BAJA[2] + 30, y_r1), margen=.04, t=t_sinev - .3, dur=1.4),      # abre: prompt-v2, 0.92 → 1.00
             cmp_.vista(caja=(K_092[0] - 24, K_V2[1] + 14, K_BAJA[2] + 10, y_r1 + 10), margen=.01, t=t_solo - .2, dur=2.4)],
        resaltes=[(t_prueba + .3, t_sinev + .1, K_BAJA, .6), (t_sinev + .1, t_solo - .1, K_100, .6), (t_solo - .05, P.dur - .9, une(K_092, K_100), .6)])
P.rotulo(t_prueba, t_sinev - .25, "Prueba que no empeoró.", "no empeoró")
P.rotulo(t_sinev + .05, t_solo - .25, "Sin evals no sabes si mejoró.", "si mejoró")
P.rotulo(t_solo, P.dur - 1.2, "Sin evals, solo sabes que cambió.", "que cambió", chico=True)
if "--cajas" in sys.argv:
    print(dict(L_MSG=L_MSG, L_CERO=L_CERO, L_CAM=L_CAM, L_UNO=L_UNO, C_TIT=C_TIT, C_M1=C_M1, C_LALO=C_LALO, RENGLON=RENGLON, C_ENT=C_ENT, C_ESP3=C_ESP3,
               GRAF=GRAF, K_V1=K_V1, K_V2=K_V2, K_SUM=K_SUM, K_12=K_12, K_092=K_092, K_100=K_100, K_SUBE=K_SUBE, K_BAJA=K_BAJA))
P.guarda()
