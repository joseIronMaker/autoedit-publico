"""a05 · LangGraph: el programa escrito como un grafo. Un workflow va derecho; un agente tiene una flecha que regresa.

Todo son capturas: los dos dibujos que LangGraph genera del código (`web/05_*.png`, con la caja de cada nodo en su `.json`),
el código de las dos lecciones y sus dos corridas. Ningún dibujo propio.

    PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a05_grafo/escena.py
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from clase import Clase  # noqa: E402

P = Clase(AQUI, "a05", 5, "LangGraph")
T = P.T

wf = P.imagen("workflow", AQUI / "web/05_workflow.png")
ag = P.imagen("agente", AQUI / "web/05_agente.png")
cod = P.term("codigo", AQUI / "cast/01_codigo.cast", cols=70)            # 70 columnas: los comentarios largos no se parten
corre = P.term("corre", AQUI / "cast/02_corre.cast")
codag = P.term("codag", AQUI / "cast/03_codigo_agente.cast", cols=70)
corag = P.term("corag", AQUI / "cast/04_corre_agente.cast")
NW = json.loads((AQUI / "web/05_workflow.json").read_text(encoding="utf-8"))["nodos"]      # cajas en píxeles de la foto
NA = json.loads((AQUI / "web/05_agente.json").read_text(encoding="utf-8"))["nodos"]
BLANCO = "#ffffff"
E_WF, E_AG = "LangGraph · el dibujo que genera de 05_grafo.py", "LangGraph · el dibujo que genera de 05_agente.py"
E_COD, E_CODAG = "terminal · lecciones/05_grafo.py", "terminal · lecciones/05_agente.py"
E_RUN, E_RUNAG = "terminal · python lecciones/05_grafo.py", "terminal · python lecciones/05_agente.py"
VELO = .58                                                               # en una foto blanca, lo de alrededor queda en penumbra


def une(*cajas):
    return min(c[0] for c in cajas), min(c[1] for c in cajas), max(c[2] for c in cajas), max(c[3] for c in cajas)


def tinta(ruta, x0, y0, x1, y1):
    """Caja de los trazos oscuros (una flecha) dentro de esa zona de la foto: se mide en la imagen, no a ojo."""
    a = np.array(Image.open(ruta).convert("RGB")).max(axis=2)[y0:y1, x0:x1] < 120
    ys, xs = np.nonzero(a)
    return int(x0 + xs.min()) - 4, int(y0 + ys.min()) - 4, int(x0 + xs.max()) + 4, int(y0 + ys.max()) + 4


def v(cap, f0, f1, c0, c1, **k):
    """Esas filas y columnas de una terminal, centradas en la ventana."""
    return cap.vista(f0, f1, c0, c1, libre=True, **{"margen": .04, **k})


def foto(cap, caja, **k):
    return cap.vista(caja=caja, libre=True, **k)


# La flecha que regresa: de `herramientas` a `modelo`. Es lo único oscuro entre los dos nodos a la derecha del rótulo «tools».
FLECHA = tinta(AQUI / "web/05_agente.png", NA["modelo"][2] - 25, NA["modelo"][3] - 2, NA["herramientas"][2], NA["herramientas"][1] - 2)
assert FLECHA[2] - FLECHA[0] > 120 and FLECHA[3] - FLECHA[1] > 180, FLECHA
TODO_WF, TODO_AG = (0, 0, wf.ancho, wf.alto), (0, 0, ag.ancho, ag.alto)
DOS = une(NA["modelo"], NA["herramientas"])                              # los dos nodos del agente
# el modelo, la flecha que le llega y el borde de `herramientas` del que sale
VUELTA = (NA["modelo"][0], NA["modelo"][1], FLECHA[2] + 140, NA["herramientas"][1] + 130)
pal = lambda i, ac=0: [round(T.W[i]["s"], 3), T.W[i]["w"], ac]

# ------------------------------------------------------------------ 1 · los dos dibujos, desde el segundo 0
# Dos titulares de dos líneas (uno por dibujo): el velo solo tapa el tercio de abajo y el dibujo se ve grande arriba.
t_este, t_dif, t_fle, t_los = T("este un agente").s - .2, T("la diferencia entre").s, T("una flecha").s, T("los dos están hechos").s
P.plano(0, t_este, wf, etiqueta=E_WF, fondo=BLANCO,
        cam=[foto(wf, NW["lista"], margen=.35, ancla=.28),
             foto(wf, une(NW["lista"], NW["redacta"]), margen=.4, ancla=.29, t=.06, dur=1.5),
             foto(wf, une(NW["__start__"], NW["__end__"]), margen=.36, ancla=.29, t=1.45, dur=1.3)])
P.plano(t_este, t_los, ag, etiqueta=E_AG, fondo=BLANCO,
        cam=[foto(ag, NA["modelo"], margen=.35, ancla=.28),
             foto(ag, une(*NA.values()), margen=.4, ancla=.29, t=t_este + .04, dur=1.15),
             foto(ag, DOS, margen=.08, t=t_dif - .25, dur=1.3),
             foto(ag, VUELTA, margen=.1, t=t_fle - .4, dur=1.5)],
        resaltes=[(t_fle + .2, t_los - .15, FLECHA, VELO)])
P.grafico(0, t_este, "titular", y=1202, tam=104, velo=470, lineas=[[pal(0), pal(1)], [pal(2), pal(3), pal(4, 1)]])
P.grafico(t_este, t_dif - .12, "titular", y=1202, tam=104, velo=470, lineas=[[pal(5), pal(6)], [pal(7), pal(8, 1)]])
P.rotulo(t_fle - .1, t_los - .25, "La diferencia: una flecha.", "una flecha")
P.acento(t_fle + .3, "dato")

# ------------------------------------------------------------------ 2 · LangGraph: el programa, escrito como un grafo
FC = cod.dur
f_sg, _ = cod.busca("g = StateGraph(Estado)")
f_for, _ = cod.busca("for nodo in")
f_e0, _ = cod.busca('g.add_edge(START, "lista")')
f_e4, _ = cod.busca('g.add_edge("redacta", END)')
f_comp, _ = cod.busca("grafo = g.compile()")
f_cls, _ = cod.busca("class Estado")
assert f_e4 - f_e0 == 4 and cod.busca("aviso: str")[0] == f_cls + 4 and cod.busca("g.add_node(nodo.__name__, nodo)")[0] == f_for + 1
t_lg, t_esc, t_como, t_tres, t_est = T("langgraph que sirve").s, T("escribir tu programa").s, T("como un grafo").s, T("un grafo tiene tres").s, T("estado una hoja").s
P.plano(t_los, t_tres, cod, tmap=[(t_los, FC)], etiqueta=E_COD,
        # de cerca en la primera línea del armado, y la cámara baja por él hasta `grafo = g.compile()`
        cam=[v(cod, f_sg, f_sg + 1, 5, 41, margen=.025), v(cod, f_sg, f_sg, 5, 35, t=t_los + .15, dur=1.4, margen=.03),
             v(cod, f_for, f_e0 + 1, 5, 43, t=t_lg + .9, dur=1.7, margen=.025),
             v(cod, f_e4 - 1, f_comp, 5, 41, t=t_esc - .1, dur=1.6, margen=.025)],
        resaltes=[(t_lg, t_lg + 1.2, cod.caja_de("StateGraph"), .45),
                  (t_como, t_tres - .15, cod.caja_de("grafo = g.compile()"), .45)])
P.rotulo(t_lg, t_esc - .3, "Hechos con LangGraph.", "LangGraph")
P.rotulo(t_esc, t_tres - .25, "Tu programa, escrito como un grafo.", "como un grafo", chico=True)
# «Un grafo tiene tres cosas»: un vistazo al archivo con las tres marcadas, y la cámara aterriza en la primera
t_hoja, t_todo, t_nod = T("una hoja compartida").s, T("con todo lo que").s, T("nodos funciones cada").s
P.plano(t_tres, t_nod, cod, tmap=[(t_tres, FC)], etiqueta=E_COD,
        cam=[v(cod, f_cls, f_comp, 0, 58, margen=.03), v(cod, f_cls, f_comp, 0, 57, t=t_tres + .1, dur=1.4, margen=.01),
             v(cod, f_cls, f_cls + 4, 0, 36, t=t_est - 1.15, dur=1.1, margen=.03, ancla=.34),
             v(cod, f_cls, f_cls + 4, 0, 31, t=t_est + .1, dur=4.2, margen=.03, ancla=.34)],
        resaltes=[(t_tres + .15, t_est - .95, cod.caja(f_cls, 5, f_cls + 4, 29), .14),
                  (t_tres + .5, t_est - .95, cod.caja(f_for, 5, f_for + 1, 56), .14),
                  (t_tres + .85, t_est - .95, cod.caja(f_e0, 5, f_e4, 43), .14),
                  (t_est, t_hoja - .1, cod.caja_de("Estado"), .45),
                  (t_hoja, t_todo, cod.caja(f_cls, 5, f_cls + 4, 29), .14),
                  (t_todo + .25, t_nod - .2, cod.caja(f_cls + 1, 9, f_cls + 4, 23), .4)])
P.rotulo(t_tres, t_est - .25, "Un grafo tiene tres cosas.", "tres cosas")
P.rotulo(t_est, t_nod - .25, "Estado: una hoja compartida.", "Estado")

# ------------------------------------------------------------------ 4 · nodos: funciones que devuelven lo que cambió
t_fun, t_cada, t_hace, t_dev, t_fl = T("funciones cada una").s, T("cada una lee").s, T("hace su parte").s, T("devuelve lo que").s, T("y flechas quién").s
P.plano(t_nod, t_cada, cod, tmap=[(t_nod, FC)], etiqueta=E_COD,
        cam=[v(cod, f_for, f_for + 1, 5, 57, margen=.03), v(cod, f_for, f_for + 1, 5, 56, t=t_nod + .1, dur=1.7, margen=.012)],
        resaltes=[(t_nod, t_fun - .1, cod.caja_de("g.add_node"), .45),
                  (t_fun, t_cada - .15, cod.caja_de("(lista, equipos, pronostico, redacta)"), .55)])
P.rotulo(t_nod, t_cada - .25, "Nodos: funciones.", "Nodos")
c_lista = P.aparece(corre, "[lista]")
assert c_lista < P.aparece(corre, "[equipos]")
fl, _ = corre.busca("[lista]")
assert corre.busca("van = [")[0] == fl + 1 and corre.busca("'Kike']")[0] == fl + 2
P.plano(t_cada, t_fl, corre, tmap=[(t_cada, c_lista + .01)], etiqueta=E_RUN,
        cam=[v(corre, fl - 1, fl + 3, 0, 38), v(corre, fl, fl + 2, 0, 36, t=t_cada + .1, dur=1.6),
             v(corre, fl, fl + 2, 0, 51, t=t_dev - .5, dur=1.6, margen=.03)],
        resaltes=[(t_cada + .1, t_dev - .2, corre.caja_de("[lista]"), .4),
                  (t_dev, t_fl - .2, corre.caja(fl + 1, 2, fl + 2, 49), .4)])
P.rotulo(t_cada + .3, t_fl - .25, "Lee el estado. Devuelve lo que cambió.", "lo que cambió", chico=True)

# ------------------------------------------------------------------ 5 · flechas: quién sigue después de quién
t_flechas, t_quien, t_desp, t_aviso = T("flechas quién sigue").s, T("quién sigue después").s, T("después de quién").s, T("el aviso del jueves").s
P.plano(t_fl, t_aviso, cod, tmap=[(t_fl, FC)], etiqueta=E_COD,
        cam=[v(cod, f_e0, f_e4, 5, 45, margen=.025), v(cod, f_e0 + 1, f_e0 + 2, 5, 41, t=t_quien - .45, dur=1.4, margen=.025)],
        resaltes=[(t_flechas, t_quien - .1, cod.caja(f_e0, 5, f_e4, 43), .14),
                  (t_quien, t_desp + .15, cod.renglon('g.add_edge("lista", "equipos")', c0=5), .4),
                  (t_desp + .2, t_aviso - .2, cod.renglon('g.add_edge("equipos", "pronostico")', c0=5), .4)])
P.rotulo(t_flechas, t_aviso - .25, "Flechas: quién sigue de quién.", "Flechas")

# ------------------------------------------------------------------ 6 · el aviso del jueves: cuatro nodos en fila
t_cuatro, t_pasa, t_ahora = T("cuatro nodos en").s, T("el estado pasa").s, T("ahora el agente").s
t_n = [T("lista equipos pronóstico").s, T("equipos pronóstico redacta").s, T("pronóstico redacta").s, T("redacta el estado").s]
FILA = ["lista", "equipos", "pronostico", "redacta"]
P.plano(t_aviso, t_pasa, wf, etiqueta=E_WF, fondo=BLANCO,
        cam=[foto(wf, TODO_WF, margen=.03),
             foto(wf, une(NW["lista"], NW["equipos"]), margen=.3, t=t_aviso + .4, dur=1.5),
             foto(wf, une(NW["pronostico"], NW["redacta"]), margen=.3, t=t_n[1] - .2, dur=1.9)],
        resaltes=[(t_n[i], (t_n[i + 1] + .05) if i < 3 else t_pasa - .15, NW[FILA[i]], VELO) for i in range(4)])
P.rotulo(t_cuatro, t_pasa - .25, "Cuatro nodos en fila.", "en fila")
# …y la corrida: cada bloque es lo que ese nodo le agregó al estado
c_eq, c_pr, c_re = P.aparece(corre, "[equipos]"), P.aparece(corre, "[pronostico]"), P.aparece(corre, "[redacta]")
fe, fp, fr = corre.busca("[equipos]")[0], corre.busca("[pronostico]")[0], corre.busca("[redacta]")[0]
t_uno, t_cadan, t_agrega = T("de uno a otro").s, T("cada nodo le").s, T("agrega su parte").s
P.plano(t_pasa, t_ahora, corre, etiqueta=E_RUN,
        tmap=[(t_pasa, c_lista + .01), (t_uno - .1, c_eq - .02), (t_uno, c_eq + .02), (t_cadan - .1, c_pr - .02), (t_cadan, c_pr + .02),
              (t_agrega - .1, c_re - .02), (t_agrega, c_re + .02), (t_ahora, corre.dur)],
        cam=[v(corre, fl - 1, fe + 2, 0, 40), v(corre, fe, fp + 2, 0, 40, t=t_uno - .2, dur=1.3), v(corre, fp, fr + 4, 0, 40, t=t_cadan - .1, dur=1.5)],
        resaltes=[(t_pasa + .15, t_uno, une(corre.caja_de("[lista]"), corre.caja_de("van =")), .3),
                  (t_uno + .1, t_cadan, une(corre.caja_de("[equipos]"), corre.caja_de("equipos =")), .3),
                  (t_cadan + .1, t_agrega, une(corre.caja_de("[pronostico]"), corre.caja_de("clima =")), .3),
                  (t_agrega + .1, t_ahora - .2, une(corre.caja_de("[redacta]"), corre.caja_de("aviso =")), .3)])
P.rotulo(t_pasa + .1, t_ahora - .25, "Cada nodo le agrega su parte.", "su parte")

# ------------------------------------------------------------------ 7 · el agente: solo dos nodos
t_solo, t_mod, t_her, t_del = T("solo dos nodos").s, T("modelo y las").s, T("herramientas del modelo").s, T("del modelo sale").s
P.plano(t_ahora, t_del, ag, etiqueta=E_AG, fondo=BLANCO,
        cam=[foto(ag, TODO_AG, margen=.0), foto(ag, DOS, margen=.1, t=t_ahora + .45, dur=1.3),
             foto(ag, NA["modelo"], margen=.5, t=t_mod - .45, dur=.9), foto(ag, NA["herramientas"], margen=.12, t=t_her - .4, dur=1.0)],
        resaltes=[(t_mod, t_her - .1, NA["modelo"], VELO), (t_her, t_del - .15, NA["herramientas"], VELO)])
P.rotulo(t_solo, t_del - .25, "Solo dos nodos.", "dos")

# ------------------------------------------------------------------ 8 · las dos flechas del agente, en el código
FA = codag.dur
f_cond, _ = codag.busca("g.add_conditional_edges(")
f_reg, c_reg = codag.busca('g.add_edge("herramientas", "modelo")')
_, c_com = codag.busca("# la flecha que regresa")                       # el comentario es del propio código de la lección
assert f_reg == f_cond + 3 and codag.busca("# la flecha que regresa")[0] == f_reg and codag.busca('"tools": "herramientas"')[0] == f_cond + 2
t_cond, t_si, t_sino, t_yde = T("flecha con condición").s, T("si pidió una").s, T("si no termina").s, T("y de las herramientas").s
t_sale, t_cambia, t_reg, t_esa = T("sale la flecha").s, T("que lo cambia").s, T("regresa al modelo").s, T("esa flecha es").s
t_dib = t_reg - .2                                                       # corte al dibujo: «…regresa al modelo»
P.plano(t_del, t_dib, codag, tmap=[(t_del, FA)], etiqueta=E_CODAG,
        cam=[v(codag, f_cond, f_cond + 2, 5, 47, margen=.025), v(codag, f_cond, f_cond + 1, 5, 41, t=t_del + .1, dur=1.6, margen=.025),
             v(codag, f_cond + 1, f_cond + 2, 8, 47, t=t_si - .4, dur=1.1),
             v(codag, f_reg, f_reg, 5, 43, t=t_yde - .35, dur=1.1, margen=.025),
             v(codag, f_reg, f_reg, c_com - 15, 70, t=t_cambia - .5, dur=1.2)],
        resaltes=[(t_del + .15, t_cond - .1, codag.caja_de('"modelo"', desde=f_cond), .4),
                  (t_cond, t_si - .1, codag.caja_de("g.add_conditional_edges("), .4),
                  (t_si, t_sino - .1, codag.caja_de('"tools": "herramientas"'), .45),
                  (t_sino, t_yde - .25, codag.caja_de("END: END"), .45),
                  (t_yde + .2, t_cambia - .15, codag.caja_de('g.add_edge("herramientas", "modelo")'), .4),
                  (t_cambia + .3, t_dib - .05, codag.caja_de("# la flecha que regresa"), .5)])
P.rotulo(t_cond, t_si - .25, "Una flecha con condición.", "con condición")
P.rotulo(t_si, t_sino - .25, "¿Pidió una herramienta? Va para allá.", "Va para allá", chico=True)
P.rotulo(t_sino, t_yde - .25, "Si no, termina.", "termina")
P.acento(t_sino + .3, "rechazo")
P.plano(t_dib, t_esa, ag, etiqueta=E_AG, fondo=BLANCO,
        cam=[foto(ag, VUELTA, margen=.1), foto(ag, une(FLECHA, NA["modelo"]), margen=.14, t=t_dib + .1, dur=2.2)],
        resaltes=[(t_dib + .15, t_esa - .15, FLECHA, VELO)])
P.rotulo(t_sale, t_esa - .25, "La flecha que lo cambia todo.", "lo cambia todo")
P.acento(t_dib + .25, "ok")

# ------------------------------------------------------------------ 9 · esa flecha es el ciclo: modelo, herramientas, modelo
c_q, c_m1, c_h, c_m2 = P.aparece(corag, "» ¿Cuántos"), P.aparece(corag, "[modelo]"), P.aparece(corag, "[herramientas]"), P.aparece(corag, "[modelo]", 1)
fm1, fh = corag.busca("[modelo]")[0], corag.busca("[herramientas]")[0]
fm2 = corag.busca("[modelo]", desde=fh)[0]
ffa = max(i for i, l in enumerate(corag._pantalla()) if l.strip() and not l.startswith("agentes $"))
assert c_q < c_m1 < c_h < c_m2 and fm1 < fh < fm2
t_mismo, t_para = T("el mismo while").s, T("y para qué dibujarlo").s
t_a, t_b, t_c = t_esa + .3, t_esa + 1.05, t_esa + 1.8                    # modelo, herramientas, modelo: una vuelta completa
P.plano(t_esa, t_para, corag, etiqueta=E_RUNAG,
        tmap=[(t_esa, c_q + .02), (t_a - .1, c_m1 - .02), (t_a, c_m1 + .02), (t_b - .1, c_h - .02), (t_b, c_h + .02),
              (t_c - .1, c_m2 - .02), (t_c, c_m2 + .02), (t_para, corag.dur)],
        cam=[v(corag, fm1 - 2, fm1 + 2, 0, 38), v(corag, fm1, fm2 + 1, 0, 38, t=t_a, dur=1.6), v(corag, fm1 - 1, ffa, 0, 41, t=t_mismo - .1, dur=2.8)],
        resaltes=[(t_a + .05, t_b, corag.caja_de("[modelo]"), .35),
                  (t_b + .05, t_c, corag.caja_de("[herramientas]"), .35),
                  (t_c + .05, t_mismo - .1, corag.caja_de("[modelo]", desde=fm2), .35),
                  # las tres etiquetas a la vez, sin apagar lo demás: esa es la vuelta del while
                  (t_mismo + .1, t_para - .2, corag.caja_de("[modelo]"), .13), (t_mismo + .3, t_para - .2, corag.caja_de("[herramientas]"), .13),
                  (t_mismo + .5, t_para - .2, corag.caja_de("[modelo]", desde=fm2), .13)])
P.rotulo(t_a, t_mismo - .25, "Modelo, herramientas, modelo.", "modelo.")
P.rotulo(t_mismo, t_para - .25, "El mismo while, pero dibujado.", "while")

# ------------------------------------------------------------------ 10 · para qué dibujarlo: se puede pausar, guardar y retomar
t_det, t_gua, t_ret, t_con, t_wf = T("detener en un").s, T("guardarse a la").s, T("retomarse después").s, T("con eso se construyen").s, T("un workflow es un grafo").s
t_ag = T("un agente es un grafo").s
P.plano(t_para, t_wf, ag, etiqueta=E_AG, fondo=BLANCO,
        cam=[foto(ag, TODO_AG, margen=.0),
             foto(ag, NA["herramientas"], margen=.16, t=t_para + .8, dur=1.5),
             foto(ag, NA["herramientas"], margen=.06, t=t_gua - .3, dur=1.4),
             foto(ag, une(FLECHA, NA["modelo"]), margen=.14, t=t_ret - .45, dur=1.3),
             foto(ag, DOS, margen=.06, t=t_con - .1, dur=4.4)],
        resaltes=[(t_det, t_ret - .15, NA["herramientas"], VELO), (t_ret, t_con - .1, FLECHA, VELO)])
P.rotulo(t_para, t_det - .5, "¿Y para qué dibujarlo?", "dibujarlo")
P.rotulo(t_det, t_con - .25, "Pausar. Guardar. Retomar.", "Retomar.")
P.rotulo(t_con + .2, t_wf - .25, "Así se hacen la memoria y los permisos.", "la memoria y los permisos", chico=True)
P.acento(t_ret + .1, "ok")

# ------------------------------------------------------------------ 11 · cierre: va derecho; una flecha que regresa
P.plano(t_wf, t_ag, wf, etiqueta=E_WF, fondo=BLANCO,
        cam=[foto(wf, une(NW["__start__"], NW["lista"]), margen=.6), foto(wf, une(NW["redacta"], NW["__end__"]), margen=.6, t=t_wf + .1, dur=2.8)])
P.rotulo(t_wf + .2, t_ag - .25, "Un workflow va derecho.", "va derecho")
t_freg = T("flecha que regresa", desde=T("un agente es un grafo").i).s
P.plano(t_ag, P.dur, ag, etiqueta=E_AG, fondo=BLANCO,
        cam=[foto(ag, DOS, margen=.1), foto(ag, VUELTA, margen=.1, t=t_ag + .2, dur=2.8)],
        resaltes=[(t_freg, P.dur - .9, FLECHA, VELO)])
P.rotulo(t_ag + .2, P.dur - 1.2, "Un agente: una flecha que regresa.", "que regresa", chico=True)
P.acento(t_freg + .1, "dato")
P.guarda()
