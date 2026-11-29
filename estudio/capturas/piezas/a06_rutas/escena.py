"""a06 · Rutas y paralelo: dos grafos que se abren en ramas. En uno eliges una; en el otro las recorres todas.

Todo son capturas: las dos corridas (tres mensajes con su ruta y su tiempo; el aviso armado una tras otra y en paralelo), el
código de las dos lecciones y los dos dibujos que LangGraph genera de él (`web/06_*.png`, con la caja de cada nodo en su `.json`).

    PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a06_rutas/escena.py
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from clase import Clase  # noqa: E402

P = Clase(AQUI, "a06", 6, "Rutas y paralelo")
T = P.T

rutas = P.term("rutas", AQUI / "cast/02_rutas.cast")
par = P.term("par", AQUI / "cast/04_paralelo.cast")
codr = P.term("codr", AQUI / "cast/01_codigo_rutas.cast", cols=70)       # 70 columnas: los comentarios largos no se parten
codp = P.term("codp", AQUI / "cast/03_codigo_paralelo.cast", cols=70)
rut = P.imagen("dib_rutas", AQUI / "web/06_rutas.png")
pp = P.imagen("dib_paralelo", AQUI / "web/06_paralelo.png")
NR = json.loads((AQUI / "web/06_rutas.json").read_text(encoding="utf-8"))["nodos"]         # cajas en píxeles de la foto
NP = json.loads((AQUI / "web/06_paralelo.json").read_text(encoding="utf-8"))["nodos"]
BLANCO = "#ffffff"
E_RUT, E_PAR = "LangGraph · el dibujo que genera de 06_rutas.py", "LangGraph · el dibujo que genera de 06_paralelo.py"
E_CODR, E_CODP = "terminal · lecciones/06_rutas.py", "terminal · lecciones/06_paralelo.py"
E_RUN, E_RUNP = "terminal · python lecciones/06_rutas.py", "terminal · python lecciones/06_paralelo.py"
VELO = .58                                                               # en una foto blanca, lo de alrededor queda en penumbra


def une(*cajas):
    return min(c[0] for c in cajas), min(c[1] for c in cajas), max(c[2] for c in cajas), max(c[3] for c in cajas)


def tinta(ruta, x0, y0, x1, y1):
    """Caja de los trazos oscuros (las flechas) dentro de esa zona de la foto: se mide en la imagen, no a ojo."""
    a = np.array(Image.open(ruta).convert("RGB")).max(axis=2)[y0:y1, x0:x1] < 120
    ys, xs = np.nonzero(a)
    return int(x0 + xs.min()) - 4, int(y0 + ys.min()) - 4, int(x0 + xs.max()) + 4, int(y0 + ys.max()) + 4


def v(cap, f0, f1, c0, c1, **k):
    """Esas filas y columnas de una terminal, centradas en la ventana."""
    return cap.vista(f0, f1, c0, c1, libre=True, **{"margen": .04, **k})


def foto(cap, caja, **k):
    return cap.vista(caja=caja, libre=True, **k)


TODO_R, TODO_P = (0, 0, rut.ancho, rut.alto), (0, 0, pp.ancho, pp.alto)
TRES_R = une(NR["asistencia"], NR["pago"], NR["pregunta"])               # las tres rutas
RAMAS_R = une(NR["clasifica"], TRES_R)
TRES_P = une(NP["de_la_lista"], NP["del_clima"], NP["del_cobro"])        # las tres ramas
RAMAS_P = une(NP["__start__"], TRES_P)
# Las flechas que se abren: lo oscuro entre el nodo de arriba y los tres de abajo (debajo del texto del nodo, encima de los otros).
ABRE_R = tinta(AQUI / "web/06_rutas.png", TRES_R[0], NR["clasifica"][3] - 36, TRES_R[2], TRES_R[1] - 2)
ABRE_P = tinta(AQUI / "web/06_paralelo.png", TRES_P[0], NP["__start__"][3] - 24, TRES_P[2], TRES_P[1] - 2)
assert ABRE_R[2] - ABRE_R[0] > 800 and ABRE_P[2] - ABRE_P[0] > 900, (ABRE_R, ABRE_P)
pal = lambda i, ac=0: [round(T.W[i]["s"], 3), T.W[i]["w"], ac]

# Los renglones de la corrida de rutas, por su texto. Las cifras que dice la voz («menos de un segundo», «más de cinco») están ahí.
M1, M2, M3 = "«Yo sí le caigo el jueves»", "«Ya te deposité los 60 de la cancha»", "«¿Quiénes faltan de pagar?»"
fm1, fm2, fm3 = rutas.busca(M1)[0], rutas.busca(M2)[0], rutas.busca(M3)[0]
assert rutas.busca("ruta: asistencia (0.7 s)")[0] == fm1 + 1 and rutas.busca("ruta: pago (0.5 s)")[0] == fm2 + 1
assert rutas.busca("ruta: pregunta (5.4 s)")[0] == fm3 + 1
c1, c2, c3 = P.aparece(rutas, M1), P.aparece(rutas, M2), P.aparece(rutas, M3)
assert c1 < c2 < c3

# ------------------------------------------------------------------ 1 · tres mensajes, tres tiempos
t_dos, t_ter, t_mas, t_por, t_solo, t_enr = (T("dos se resolvieron").s, T("el tercero tardó").s, T("más de cinco").s, T("porque solo uno").s,
                                              T("solo uno necesitaba").s, T("esto se llama enrutar").s)
P.plano(0, t_enr, rutas, tmap=[(0, rutas.dur)], etiqueta=E_RUN,
        cam=[v(rutas, fm1, fm1, 0, 28, ancla=.07, margen=.05), v(rutas, fm1, fm3 + 1, 0, 38, ancla=.3, t=.06, dur=1.5),
             v(rutas, fm1, fm2 + 1, 0, 36, t=t_dos - .2, dur=1.0), v(rutas, fm3 - 1, fm3 + 2, 0, 36, t=t_ter - .25, dur=1.0),
             v(rutas, fm3, fm3 + 1, 0, 30, t=t_por - .1, dur=2.9)],
        resaltes=[(t_dos + .1, t_ter - .15, rutas.caja_de("(0.7 s)"), .22), (t_dos + .6, t_ter - .15, rutas.caja_de("(0.5 s)"), .22),
                  (t_mas, t_por - .15, rutas.caja_de("(5.4 s)"), .45), (t_solo, t_enr - .2, rutas.caja_de("ruta: pregunta"), .45)])
P.grafico(0, t_dos - .12, "titular", y=1202, tam=104, velo=470, lineas=[[pal(0), pal(1, 1)], [pal(2), pal(3), pal(4)]])
P.rotulo(t_dos + .1, t_ter - .25, "Dos: menos de un segundo.", "menos de un segundo")
P.rotulo(t_ter, t_por - .25, "El tercero: más de cinco.", "más de cinco")
P.rotulo(t_solo, t_enr - .25, "Solo uno necesitaba al agente.", "al agente")
P.acento(t_mas + .1, "dato")

# ------------------------------------------------------------------ 2 · enrutar: un modelo chico lee el mensaje y dice de qué tipo es
t_antes, t_chico, t_lee, t_que, t_yo = T("antes de trabajar").s, T("un modelo chico").s, T("lee el mensaje").s, T("de qué tipo").s, T("yo sí le caigo").s
t_cod = t_chico - .06
P.plano(t_enr, t_cod, rut, etiqueta=E_RUT, fondo=BLANCO,
        cam=[foto(rut, TODO_R, margen=.02), foto(rut, NR["clasifica"], margen=.55, t=t_enr + .6, dur=1.2),
             foto(rut, NR["clasifica"], margen=.4, t=t_antes, dur=1.4)],
        resaltes=[(t_antes, t_cod - .05, NR["clasifica"], VELO)])
P.rotulo(t_enr + .1, t_chico - .3, "Esto se llama enrutar.", "enrutar")
FR = codr.dur
f_cla, f_asi, f_pag, f_pre = (codr.busca("def clasifica(e):")[0], codr.busca("def asistencia(e):")[0], codr.busca("def pago(e):")[0],
                              codr.busca("def pregunta(e):")[0])
INVOCA = 'portero.invoke(e["mensaje"])'
assert codr.busca(INVOCA)[0] == f_cla + 1 and codr.busca(".ruta}")[0] == f_cla + 1
P.plano(t_cod, t_yo, codr, tmap=[(t_cod, FR)], etiqueta=E_CODR,
        cam=[v(codr, f_cla, f_cla + 1, 5, 60, margen=.02, ancla=.3), v(codr, f_cla, f_cla + 1, 23, 61, margen=.03, ancla=.3, t=t_chico + .7, dur=1.0)],
        resaltes=[(t_chico + .1, t_lee - .1, codr.caja_de("portero"), .45), (t_lee, t_que - .15, codr.caja_de(INVOCA), .45),
                  (t_que, t_yo - .2, codr.caja_de(".ruta"), .45)])
P.rotulo(t_chico, t_que - .25, "Un modelo chico lee el mensaje.", "lee el mensaje", chico=True)
P.rotulo(t_que, t_yo - .25, "Y contesta de qué tipo es.", "de qué tipo es")

# ------------------------------------------------------------------ 3 · los tres mensajes: su renglón, su nodo y su función
t_asis, t_anota, t_nada, t_ya = T("asistencia eso lo").s, T("eso lo anota").s, T("no hay nada").s, T("ya te deposité").s
t_pago, t_conf, t_qui = T("pago eso lo").s, T("eso lo confirma").s, T("quiénes faltan de").s
t_esa, t_soloesa, t_con, t_graf = T("esa sí es").s, T("solo esa llega").s, T("con el modelo grande").s, T("en el grafo es").s
C_ASI, C_PAG, C_PRE = "# código: aquí no hace falta un modelo", "# el dinero lo confirma una persona", "# solo aquí trabaja el agente"
assert codr.busca(C_ASI)[0] == f_asi and codr.busca(C_PAG)[0] == f_pag and codr.busca(C_PRE)[0] == f_pre
assert codr.busca('"Anotado en la lista."')[0] == f_asi + 1 and rutas.busca("Anotado en la lista.")[0] == fm1 + 2      # lo que la función devuelve es lo que se vio
# «Yo sí le caigo el jueves» → asistencia → una función
ta, tb = t_asis - .1, t_anota - .1
P.plano(t_yo, ta, rutas, tmap=[(t_yo, c1 + .02)], etiqueta=E_RUN,
        cam=[v(rutas, fm1 - 1, fm1 + 2, 0, 38), v(rutas, fm1, fm1 + 1, 0, 32, t=t_yo + .1, dur=1.3)],
        resaltes=[(t_yo + .1, ta - .05, rutas.caja_de(M1), .4)])
P.plano(ta, tb, rut, etiqueta=E_RUT, fondo=BLANCO,
        cam=[foto(rut, une(NR["clasifica"], NR["asistencia"]), margen=.1), foto(rut, NR["asistencia"], margen=.5, t=ta + .05, dur=.9)],
        resaltes=[(ta + .05, tb - .03, NR["asistencia"], VELO)])
P.plano(tb, t_ya, codr, tmap=[(tb, FR)], etiqueta=E_CODR,
        cam=[v(codr, f_asi, f_asi + 1, 5, 54, margen=.02), v(codr, f_asi, f_asi + 1, codr.busca(C_ASI)[1] - 2, 70, margen=.02, t=t_nada - .45, dur=1.0)],
        resaltes=[(t_anota, t_anota + .7, codr.caja_de("def asistencia(e):"), .4), (t_anota + .75, t_nada - .3, codr.caja_de('"Anotado en la lista."'), .4),
                  (t_nada, t_ya - .2, codr.caja_de(C_ASI), .5)])
P.rotulo(t_asis, t_ya - .25, "Asistencia: lo anota una función.", "una función", chico=True)
# «Ya te deposité» → pago → una persona
ta, tb = t_pago - .1, t_conf - .1
P.plano(t_ya, ta, rutas, tmap=[(t_ya, c2 + .02)], etiqueta=E_RUN,
        cam=[v(rutas, fm2 - 1, fm2 + 2, 0, 40), v(rutas, fm2, fm2 + 1, 0, 38, t=t_ya + .1, dur=1.1)],
        resaltes=[(t_ya + .1, ta - .05, rutas.caja_de(M2), .4)])
P.plano(ta, tb, rut, etiqueta=E_RUT, fondo=BLANCO,
        cam=[foto(rut, une(NR["clasifica"], NR["pago"]), margen=.12), foto(rut, NR["pago"], margen=.7, t=ta + .05, dur=.9)],
        resaltes=[(ta + .05, tb - .03, NR["pago"], VELO)])
P.plano(tb, t_qui, codr, tmap=[(tb, FR)], etiqueta=E_CODR,
        cam=[v(codr, f_pag, f_pag + 1, 5, 47, margen=.025), v(codr, f_pag, f_pag + 1, codr.busca(C_PAG)[1] - 3, 67, margen=.02, t=tb + .05, dur=.9)],
        resaltes=[(t_conf + .3, t_qui - .2, codr.caja_de(C_PAG), .5)])
P.rotulo(t_pago, t_qui - .25, "Pago: lo confirma una persona.", "una persona")
# «¿Quiénes faltan de pagar?» → pregunta → el agente
ta, tb = t_esa - .1, t_soloesa - .1
P.plano(t_qui, ta, rutas, tmap=[(t_qui, rutas.dur)], etiqueta=E_RUN,
        cam=[v(rutas, fm3 - 1, fm3 + 2, 0, 38), v(rutas, fm3, fm3 + 1, 0, 32, t=t_qui + .1, dur=1.4)],
        resaltes=[(t_qui + .1, ta - .05, rutas.caja_de(M3), .4)])
P.plano(ta, tb, rut, etiqueta=E_RUT, fondo=BLANCO,
        cam=[foto(rut, une(NR["clasifica"], NR["pregunta"]), margen=.1), foto(rut, NR["pregunta"], margen=.5, t=ta + .05, dur=1.2)],
        resaltes=[(ta + .25, tb - .03, NR["pregunta"], VELO)])
P.plano(tb, t_graf, codr, tmap=[(tb, FR)], etiqueta=E_CODR,
        cam=[v(codr, f_pre, f_pre + 1, codr.busca(C_PRE)[1] - 9, 61, margen=.02),
             v(codr, f_pre, f_pre + 1, 5, 46, margen=.025, t=t_con - .5, dur=1.1)],
        resaltes=[(t_soloesa, t_con - .4, codr.caja_de(C_PRE), .5), (t_con, t_graf - .2, codr.caja_de("capi.invoke("), .45)])
P.rotulo(t_esa, t_graf - .25, "Pregunta: esa sí llega al agente.", "al agente", chico=True)
P.acento(t_soloesa + .1, "ok")

# ------------------------------------------------------------------ 4 · en el grafo: una flecha con condición, y un solo camino
t_cond, t_clasif, t_toma, t_ysolo, t_seg = T("flecha con condición").s, T("el clasificador el").s + .18, T("el mensaje toma").s, T("y solo uno").s, T("el segundo patrón").s
# El dibujo entero solo un instante: la cámara entra al clasificador y de ahí recorre las tres rutas hasta quedarse en una.
P.plano(t_graf, t_seg, rut, etiqueta=E_RUT, fondo=BLANCO,
        cam=[foto(rut, TODO_R, margen=.02), foto(rut, une(NR["clasifica"], ABRE_R), margen=.1, t=t_graf + .45, dur=1.0),
             foto(rut, NR["clasifica"], margen=.6, t=t_clasif - .75, dur=1.0),
             foto(rut, NR["asistencia"], margen=.5, t=t_toma - .5, dur=.75), foto(rut, NR["pregunta"], margen=.55, t=t_toma + .35, dur=1.35)],
        resaltes=[(t_cond, t_clasif - .4, ABRE_R, VELO), (t_clasif - .6, t_toma - .1, NR["clasifica"], VELO),
                  (t_toma - .3, t_toma + .8, NR["asistencia"], VELO), (t_toma + .58, t_toma + 1.35, NR["pago"], VELO),
                  (t_toma + 1.12, t_seg - .2, NR["pregunta"], VELO)])
P.rotulo(t_cond, t_toma - .25, "Una flecha con condición.", "con condición")
P.rotulo(t_toma, t_seg - .25, "Un camino, y solo uno.", "solo uno")

# ------------------------------------------------------------------ 5 · el segundo patrón: todos los caminos, al mismo tiempo
t_noel, t_los, t_para = T("no eliges un camino").s, T("los tomas todos").s, T("para el aviso de").s
P.plano(t_seg, t_para, pp, etiqueta=E_PAR, fondo=BLANCO,
        cam=[foto(pp, TODO_P, margen=.02), foto(pp, une(NP["__start__"], NP["del_clima"]), margen=.25, t=t_seg + .6, dur=1.2),
             foto(pp, une(NP["de_la_lista"], NP["del_clima"]), margen=.08, t=t_los - .5, dur=1.0),
             foto(pp, une(NP["del_clima"], NP["del_cobro"]), margen=.08, t=t_los + .55, dur=2.2)],
        resaltes=[(t_los, t_para - .15, TRES_P, VELO)])
P.rotulo(t_seg + .2, t_noel - .25, "El segundo patrón: el contrario.", "el contrario", chico=True)
P.rotulo(t_los, t_para - .25, "Los tomas todos, al mismo tiempo.", "al mismo tiempo", chico=True)

# ------------------------------------------------------------------ 6 · el aviso: tres frases que no dependen una de otra
fy, fv, fq = par.busca("- Ya somos diez")[0], par.busca("- Va a estar fresco")[0], par.busca("- Qué onda muchachos")[0]
assert fy < fv < fq and par.busca("clima perfecto")[0] == fv + 1 and par.busca("poner a mano con la cancha")[0] == fq + 1
t_tresf, t_clima, t_cobro, t_cuan, t_ning, t_una = (T("tres frases el").s, T("clima el cobro").s, T("cobro y cuántos").s, T("cuántos van ninguna").s,
                                                    T("ninguna depende de").s, T("una tras otra tardan").s)
FRASES = [par.caja_de("clima perfecto"), par.caja_de("poner a mano con la cancha"), par.caja_de("Ya somos diez en la lista")]     # clima, cobro, cuántos van
# Las frases quedan arriba de la ventana: los dos tiempos (dos renglones más arriba) todavía no se enseñan; la voz los dice después.
P.plano(t_para, t_una, par, tmap=[(t_para, par.dur)], etiqueta=E_RUNP,
        cam=[v(par, fy, fq + 2, 0, 34, ancla=.225), v(par, fy, fq + 2, 0, 33, ancla=.235, t=t_para + .1, dur=3.0),
             v(par, fy, fq + 2, 0, 34, ancla=.225, t=t_ning - .2, dur=2.2)],
        resaltes=[(t_tresf, t_clima - .1, par.caja_de("- Ya somos"), .13), (t_tresf + .22, t_clima - .1, par.caja_de("- Va a estar"), .13),
                  (t_tresf + .44, t_clima - .1, par.caja_de("- Qué onda"), .13),
                  (t_clima, t_cobro - .05, FRASES[0], .4), (t_cobro, t_cuan, FRASES[1], .4), (t_cuan + .05, t_ning - .1, FRASES[2], .4),
                  (t_ning, t_una - .2, FRASES[0], .13), (t_ning + .15, t_una - .2, FRASES[1], .13), (t_ning + .3, t_una - .2, FRASES[2], .13)])
P.rotulo(t_tresf, t_ning - .25, "Tres frases para el aviso.", "Tres frases")
P.rotulo(t_ning, t_una - .25, "Ninguna depende de las otras.", "Ninguna")

# ------------------------------------------------------------------ 7 · una tras otra: 21 s. Las tres a la vez: 7.
c_tras, c_par = P.aparece(par, "una tras otra: 21.3 s"), P.aparece(par, "en paralelo:   7.1 s")
assert c_tras < c_par
f_tras = par.busca("una tras otra: 21.3 s")[0]
t_veinti, t_las3, t_siete, t_esel = T("veintiún segundos").s, T("las tres a la vez").s, T("siete es el").s, T("es el mismo trabajo").s
P.plano(t_una, t_esel, par, tmap=[(t_una, c_tras + .02), (t_las3 - .1, c_par - .05), (t_las3, c_par + .02)], etiqueta=E_RUNP,
        cam=[v(par, f_tras - 1, f_tras + 1, 0, 27), v(par, f_tras, f_tras, 0, 24, t=t_una + .1, dur=1.4), v(par, f_tras, f_tras + 1, 0, 24, t=t_las3 - .3, dur=1.0)],
        resaltes=[(t_veinti, t_las3 - .15, par.caja_de("21.3 s"), .45), (t_siete, t_esel - .2, par.caja_de("7.1 s"), .45)])
P.rotulo(t_una + .15, t_las3 - .25, "Una tras otra: 21 segundos.", "21 segundos")
P.rotulo(t_siete, t_esel - .25, "Las tres a la vez: 7 segundos.", "7 segundos")
P.acento(t_veinti + .1, "dato")
P.acento(t_siete + .1, "dato")

# ------------------------------------------------------------------ 8 · el mismo trabajo: nadie espera a nadie
FP = codp.dur
f_ram, f_edge = codp.busca("ramas = (del_clima, del_cobro, de_la_lista)")[0], codp.busca("g.add_edge(START, rama.__name__)")[0]
C_JUN = "# las tres salen juntas"                                        # el comentario es del propio código de la lección
assert codp.busca(C_JUN)[0] == f_edge
t_soloq, t_enru = T("solo que nadie").s, T("enrutar ahorra dinero").s
P.plano(t_esel, t_enru, codp, tmap=[(t_esel, FP)], etiqueta=E_CODP,
        cam=[v(codp, f_ram, f_edge, 5, 49, margen=.025), v(codp, f_ram, f_ram + 1, 5, 47, margen=.025, t=t_esel + .1, dur=1.1),
             v(codp, f_edge, f_edge, codp.busca(C_JUN)[1] - 17, 70, margen=.02, t=t_soloq - .4, dur=1.0)],
        resaltes=[(t_esel + .15, t_soloq - .4, codp.caja_de("(del_clima, del_cobro, de_la_lista)"), .45), (t_soloq + .3, t_enru - .2, codp.caja_de(C_JUN), .5)])
P.rotulo(t_esel + .1, t_soloq - .25, "Es el mismo trabajo.", "mismo")
P.rotulo(t_soloq, t_enru - .25, "Nadie espera a nadie.", "Nadie")

# ------------------------------------------------------------------ 9 · qué ahorra cada uno: las dos corridas, otra vez
t_caro, t_paral, t_tiempo, t_loque, t_corre, t_ylos = (T("el modelo caro").s, T("paralelizar ahorra tiempo").s, T("ahorra tiempo").s, T("lo que no se").s,
                                                       T("corre junto").s, T("y los dos son").s)
P.plano(t_enru, t_paral, rutas, tmap=[(t_enru, rutas.dur)], etiqueta=E_RUN,
        cam=[v(rutas, fm1, fm2 + 1, 0, 34), v(rutas, fm2, fm3 + 1, 0, 34, t=t_enru + .1, dur=1.5), v(rutas, fm3, fm3 + 1, 0, 30, t=t_caro + .2, dur=2.8)],
        resaltes=[(t_enru + .2, t_caro - .1, rutas.caja_de("(0.7 s)"), .2), (t_enru + .55, t_caro - .1, rutas.caja_de("(0.5 s)"), .2),
                  (t_caro, t_paral - .2, rutas.caja_de("ruta: pregunta (5.4 s)"), .45)])
P.rotulo(t_enru, t_paral - .25, "Enrutar ahorra dinero.", "dinero")
P.plano(t_paral, t_ylos, par, tmap=[(t_paral, par.dur)], etiqueta=E_RUNP,
        cam=[v(par, f_tras - 1, f_tras + 2, 0, 27), v(par, f_tras, f_tras + 1, 0, 24, t=t_paral + .1, dur=1.2), v(par, fy, fq + 1, 0, 34, t=t_loque - .2, dur=1.7)],
        resaltes=[(t_tiempo, t_loque - .15, une(par.caja_de("21.3 s"), par.caja_de("7.1 s")), .4),
                  (t_corre, t_ylos - .2, par.caja_de("- Ya somos"), .13), (t_corre + .15, t_ylos - .2, par.caja_de("- Va a estar"), .13),
                  (t_corre + .3, t_ylos - .2, par.caja_de("- Qué onda"), .13)])
P.rotulo(t_paral, t_ylos - .25, "Paralelizar ahorra tiempo.", "tiempo")

# ------------------------------------------------------------------ 10 · cierre: la misma figura. En uno eliges una; en el otro, todas
t_misma, t_ungrafo, t_abre, t_enuno, t_eliges, t_enel, t_todas = (T("la misma figura").s, T("un grafo que se abre").s, T("se abre en ramas").s, T("en uno eliges").s,
                                                                    T("eliges una en").s, T("en el otro las").s, T("recorres todas").s)
tc = t_ungrafo - .08
P.plano(t_ylos, tc, rut, etiqueta=E_RUT, fondo=BLANCO,
        cam=[foto(rut, TODO_R, margen=.02), foto(rut, RAMAS_R, margen=.04, t=t_ylos + .4, dur=1.3)],
        resaltes=[(t_misma, tc - .05, ABRE_R, VELO)])
P.plano(tc, t_enuno, pp, etiqueta=E_PAR, fondo=BLANCO,
        cam=[foto(pp, RAMAS_P, margen=.06), foto(pp, RAMAS_P, margen=.02, t=tc + .1, dur=2.3)],
        resaltes=[(t_abre - .15, t_enuno - .15, ABRE_P, VELO)])
P.plano(t_enuno, t_enel, rut, etiqueta=E_RUT, fondo=BLANCO,
        cam=[foto(rut, RAMAS_R, margen=.04), foto(rut, une(NR["pago"], NR["pregunta"]), margen=.2, t=t_enuno + .1, dur=1.7)],
        resaltes=[(t_eliges, t_enel - .15, NR["pregunta"], VELO)])
P.plano(t_enel, P.dur, pp, etiqueta=E_PAR, fondo=BLANCO,
        cam=[foto(pp, une(NP["de_la_lista"], NP["del_clima"]), margen=.08), foto(pp, une(NP["del_clima"], NP["del_cobro"]), margen=.08, t=t_enel + .15, dur=3.0)],
        resaltes=[(t_todas - .3, P.dur - .9, TRES_P, VELO)])
P.rotulo(t_ungrafo + .1, P.dur - 1.2, "Un grafo que se abre en ramas.", "en ramas")
P.acento(t_todas + .25, "ok")
P.guarda()
