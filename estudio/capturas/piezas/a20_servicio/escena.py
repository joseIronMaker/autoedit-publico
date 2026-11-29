"""a20 · El servicio: un agente en una terminal no le sirve a nadie. Y el cierre del curso: no es un modelo más listo, es un sistema.

Todo son capturas: la puerta (`bin/revisa`), el servicio (`uvicorn` y tres `curl`), su código (`capi/api.py`) y el mapa del
curso (`ls lecciones/`); y, de otras clases, la plática con Capi y `arma()` (clase 14), una traza (12), la comparación de las
evals (13) y el `while` de la clase 1. Esas solo se leen: sus cuadros se hacen en la carpeta pública de esta pieza.
Un dibujo, debajo de la ventana: el riel con las tres cosas que son «salir», que dice en cuál va la clase.

    PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a20_servicio/escena.py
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

P = Clase(AQUI, "a20", 20, "El servicio")
T = P.T
VPR = (36, 318, 940, 976)                                          # ventana más baja mientras el riel va debajo
A01, A12, A13, A14 = (AQUI.parent / n for n in ("a01_agente", "a12_trazas", "a13_evals", "a14_limites"))

capi = P.term("capi", A14 / "cast/03_capi.cast")                    # la plática de la clase 14
rev = P.term("revisa", AQUI / "cast/01_revisa.cast", cols=80)      # 80: los renglones de bin/revisa miden hasta 78 y a 54 se partían
srv = P.term("servicio", AQUI / "cast/02_servicio.cast")           # grabada a 78 columnas: se encuadra el trozo que la voz nombra
cod = P.term("codigo", AQUI / "cast/03_codigo.cast", cols=68)      # 68: el renglón 55 de capi/api.py mide 65 y a 64 se partía
arma = P.term("arma", A14 / "cast/02_codigo.cast", cols=66)        # como en a14: el renglón 39 mide 65
c1 = P.term("ciclo1", A01 / "cast/01_codigo.cast")                 # el ciclo de la clase 1
arb = P.imagen("arbol", A12 / "web/arbol.png")
cmp_ = P.imagen("compara", A13 / "web/compara.png")
BLANCO = "#ffffff"


def r3(x):
    return round(x, 3)


def esc(tv, tc):
    """Ese renglón de la corrida aparece en el instante tv del video."""
    return [(tv - .04, tc - .015), (tv, tc + .015)]


def K(f0, f1, c0=0, c1=54, **k):
    return capi.vista(f0, f1, c0, c1, libre=True, **{"margen": .04, **k})


def R(f0, f1, c0=0, c1=40, **k):
    return rev.vista(f0, f1, c0, c1, libre=True, vp=VPR, **{"margen": .04, **k})


def S(f0, f1, c0=0, c1=40, **k):
    return srv.vista(f0, f1, c0, c1, libre=True, vp=VPR, **{"margen": .04, **k})


def C(f0, f1, c0=5, c1=48, **k):
    return cod.vista(f0, f1, c0, c1, libre=True, **{"margen": .04, **k})


def A(f0, f1, c0=5, c1=66, **k):
    return arma.vista(f0, f1, c0, c1, libre=True, vp=VPR, **{"margen": .03, **k})


# ---- cajas de las fotos (mismo criterio que en a12 y a13): del .json cuando el texto está ahí; lo demás, a la tinta real
@lru_cache(None)
def _foto(ruta):
    return np.asarray(Image.open(ruta).convert("RGB")).astype(int)


def tinta(ruta, x0, y0, x1, y1, umbral=40):
    z = _foto(ruta)[y0:y1, x0:x1]
    m = np.abs(z - np.median(z.reshape(-1, 3), axis=0)).sum(axis=2) > umbral
    ys, xs = np.where(m.any(axis=1))[0], np.where(m.any(axis=0))[0]
    if not len(ys):
        raise SystemExit(f"{ruta}: no hay nada escrito en {(x0, y0, x1, y1)}")
    return int(x0 + xs[0]), int(y0 + ys[0]), int(x0 + xs[-1] + 1), int(y0 + ys[-1] + 1)


def une(*cajas):
    return min(c[0] for c in cajas), min(c[1] for c in cajas), max(c[2] for c in cajas), max(c[3] for c in cajas)


# ------------------------------------------------------------------ los renglones, por su texto
fc_tu, _ = capi.busca("tú › Aparta la cancha del jueves y dime quién debe.")
fc_fin, _ = capi.busca("Pepe 60.")
assert fc_tu == 1 and capi.busca("agentes $ python -m capi jueves")[0] == 0

a_c, e_c, f_c = rev.orden("cat bin/revisa")
a_r, e_r, f_r = rev.orden("bin/revisa")
r_cat, _ = rev.busca("agentes $ cat bin/revisa | tail -5")
r_unit, _ = rev.busca("python -m unittest discover -s tests")       # «las pruebas de las herramientas»
r_pipe, c_ns1 = rev.busca("NO SUBE: fallan las pruebas")             # «si algo falla, no sube»
r_ev, c_ns2 = rev.busca("NO SUBE: fallan las evals")
assert rev.busca("python evals/puerta.py") == (r_ev, 0)             # «y las evals de la clase trece»
r_echo, _ = rev.busca('echo "LISTO PARA SUBIR"')
r_run, _ = rev.busca("agentes $ bin/revisa")
r_pok, _ = rev.busca("pruebas: OK")                                 # «pruebas bien»
r_e12, _ = rev.busca("evals: 12 de 12")                             # «doce de doce»
r_listo, _ = rev.busca("LISTO PARA SUBIR", n=1)                     # «listo para subir» (la primera vez está en el texto del script)
assert (r_cat, r_unit, r_pipe, r_ev, r_echo, r_run, r_pok, r_e12, r_listo) == (0, 2, 3, 4, 5, 6, 7, 8, 9), "bin/revisa: un renglón por orden"
c_pok, c_e12, c_listo = P.aparece(rev, "pruebas: OK"), P.aparece(rev, "evals: 12 de 12"), P.aparece(rev, "LISTO PARA SUBIR", 1)
assert e_r < c_pok < c_e12 < c_listo

a_u, e_u, f_u = srv.orden("uvicorn capi.api:app")
a1, e1, _f = srv.orden("curl -s localhost:8000/mensaje")
a2, e2, _f = srv.orden("curl -s localhost:8000/mensaje", 1)
a3, e3, _f = srv.orden("curl -s -X POST localhost:8000/aprueba/jueves")
q1, c_hilo = srv.busca('"hilo": "jueves"')                           # «con el nombre del hilo»
m1, c_m1 = srv.busca("¿Cuántos vamos el jueves?")                    # «le mando un mensaje»
s1, c_s1 = srv.busca('{"respuesta":"Vamos diez confirmados')         # «contesta: vamos diez»
q2, _ = srv.busca('"hilo": "jueves"', n=1)
m2, c_m2 = srv.busca("Aparta la cancha del jueves.")                 # «le pido apartar la cancha»
s2, c_s2 = srv.busca('{"pausa":[{"quiere":"aparta_cancha"')          # «hay una pausa, y qué quiere hacer»
q3, c_q3 = srv.busca("curl -s -X POST localhost:8000/aprueba/jueves")
s3, c_s3 = srv.busca('{"respuesta":"Listo, ya quedó apartada La Canchita')   # «y ahora sí: apartada»
assert (m1, s1, m2, s2, s3) == (q1 + 1, q1 + 2, q2 + 1, q2 + 2, q3 + 1) and c_s1 == c_s2 == c_s3 == 0, "cada respuesta empieza en su renglón"
c_r1, c_r2, c_r3 = P.aparece(srv, '{"respuesta":"Vamos diez'), P.aparece(srv, '{"pausa":'), P.aparece(srv, '{"respuesta":"Listo')
assert e1 < c_r1 < a2 < e2 < c_r2 < a3 < e3 < c_r3

_a, _e, f_v = cod.orden("ver capi/api.py 46 56")
a_l, e_l, f_l = cod.orden("ls lecciones/")
g46, _ = cod.busca('@app.post("/mensaje")')
g47, _ = cod.busca("def mensaje(m: Mensaje):")
g48, c_inv = cod.busca("agente.invoke(")
g49, c_usr = cod.busca('("user", m.texto)')
g53, _ = cod.busca('@app.post("/aprueba/{hilo}")')
g56, _ = cod.busca("return _contesta(agente.invoke(si, vigila(hilo)))")
assert (g47, g48, g49, g53, g56) == (g46 + 1, g46 + 2, g46 + 3, g46 + 7, g46 + 10)
l_cmd, _ = cod.busca("agentes $ ls lecciones/")
ARCH = {n: cod.busca(n) for n in ("01_agente.py", "03_herramientas.py", "05_grafo.py", "08_hilo.py", "09_recuerdos.py", "10_permiso.py",
                                  "12_trazas.py", "13_evals.py", "15_guardrails.py", "16_mcp.py", "17_a2a.py", "19_rag.py", "06_paralelo.py")}
l0, l7 = ARCH["01_agente.py"][0], ARCH["06_paralelo.py"][0]
assert l0 == l_cmd + 1 and l7 == l0 + 7 and ARCH["09_recuerdos.py"][0] == ARCH["08_hilo.py"][0] + 1 and ARCH["17_a2a.py"][0] == ARCH["16_mcp.py"][0] + 1
L_FIN = max(c + len(n) for n, (_f, c) in ARCH.items())            # hasta dónde llega la lista (tres columnas)
LISTA = cod.caja(l0, 0, l7, L_FIN)


def arch(*nombres):
    """Caja de uno o dos archivos de la lista (dos, cuando van uno debajo del otro en la misma columna)."""
    return une(*(cod.caja_de(n) for n in nombres))


_a, _e, fin_arma = arma.orden("ver capi/agente.py")
FA = fin_arma + .5                                                 # `arma()` ya impreso, antes de que se pida lo demás
fa_ret, _ = arma.busca("return create_agent(", FA)
fa_her, ca_her = arma.busca("[*TODAS, apunta],", FA)
fa_lib, ca_lib = arma.busca("con_libreta,", FA)
fa_hum, ca_hum = arma.busca("HumanInTheLoopMiddleware(", FA)
fa_int, _ = arma.busca("interrupt_on=CON_PERMISO", FA)
fa_tope, ca_tope = arma.busca("ModelCallLimitMiddleware(", FA)
fa_run, _ = arma.busca("run_limit=8", FA)
fa_chk, ca_chk = arma.busca("checkpointer=SqliteSaver(", FA)
fa_hil, _ = arma.busca('_abre("hilos.db")', FA)
fa_sto, _ = arma.busca("store=libreta)", FA)
COM = {k: arma.busca(k, FA) for k in ("# herramientas", "# memoria larga", "# permiso", "# tope de vueltas", "# memoria corta")}
assert (COM["# memoria larga"][0], COM["# permiso"][0], COM["# tope de vueltas"][0], COM["# memoria corta"][0]) == (fa_lib, fa_hum, fa_tope, fa_chk), \
    "cada pieza de arma() lleva su comentario en su renglón"
c_fin = max(c + len(k) for k, (_f, c) in COM.items())             # hasta dónde llegan los comentarios

fw, _ = c1.busca("while True:")
f17, _ = c1.busca("agente = solo.bind_tools")
f28, _ = c1.busca("dice(respuesta.text)")
pal = lambda i, ac=0: [round(T.W[i]["s"], 3), T.W[i]["w"], ac]

# ------------------------------------------------------------------ 1 · hasta hoy, Capi vivía en una terminal
t_para = T("para que le sirva").s
t2 = t_para - .28
P.plano(0, t2, capi, tmap=[(0, capi.dur)], etiqueta="terminal · python -m capi jueves (clase 14)",
        # Muy cerca de la orden y del «tú ›» (a 33 columnas los dos renglones acaban en «jueves»), y la cámara abre sin parar hasta
        # que se ve la plática entera: tres claves solapadas, porque una sola empieza y acaba despacio.
        cam=[K(fc_tu, fc_tu, 0, 33, ancla=.2, margen=.02), K(fc_tu, fc_tu, 0, 44, t=.02, dur=1.5, ancla=.17),
             K(fc_tu, fc_tu, 0, 54, t=1.0, dur=1.5, ancla=.13), K(fc_tu, fc_tu, 0, 50, t=2.0, dur=1.5, ancla=.2)],
        resaltes=[(T("vivía en una").s, t2 - .15, capi.caja_de("tú › Aparta la cancha del jueves y dime quién debe."), .2)])
P.grafico(0, t2 - .05, "titular", y=1096, tam=104, velo=500, lineas=[[pal(0), pal(1)], [pal(2), pal(3), pal(4)], [pal(5), pal(6, 1)]])

# ------------------------------------------------------------------ 2 · tiene que salir de ahí; y salir son tres cosas (entra el riel)
t_alguien, t_tiene, t_ysalir, t_prim = T("a alguien").s, T("tiene que salir").s, T("y salir son").s, T("primera una puerta").s
t_seg, t_terc, t_veinte = T("segunda un servicio").s, T("tercera no soltarlo").s, T("veinte clases").s
t3, t10 = t_prim - .3, t_veinte - .35
fc_prompt, _ = capi.busca("agentes $", n=2)                         # el indicador del final: la terminal, esperando
assert fc_prompt == fc_fin + 1
P.plano(t2, t3, capi, vp=VPR, tmap=[(t2, capi.dur)], etiqueta="terminal · python -m capi jueves (clase 14)",
        # «a alguien» → el «tú ›» de cerca; «tiene que salir de ahí» → el indicador `agentes $` (eso es «ahí»), también de cerca;
        # «y salir son tres cosas» → se abre a la plática entera mientras el riel de abajo presenta las tres.
        cam=[K(0, fc_fin, 0, 54, vp=VPR), K(0, fc_tu, 0, 34, t=t_alguien - .45, dur=1.0, vp=VPR, margen=.03),
             K(fc_fin - 1, fc_prompt, 0, 32, t=t_tiene - .35, dur=.9, vp=VPR, margen=.03),
             K(0, fc_prompt, 0, 54, t=t_ysalir - .1, dur=2.4, vp=VPR)],
        resaltes=[(t_alguien - .1, t_tiene - .05, capi.caja_de("tú ›"), .45),
                  (t_tiene + .05, t_ysalir - .1, capi.caja(fc_prompt, 0, fc_prompt, 9), .45),
                  (t_ysalir + .2, t3 - .15, capi.caja(0, 0, fc_fin, 53), .15)])
# El riel entra aquí y se queda hasta que la tercera cosa está dicha: dice en cuál va la clase. Va debajo de la ventana, sin
# taparla, así que no lleva etiqueta: la de arriba sigue diciendo de dónde sale la captura (igual que en a04 y a10).
PARADAS = [[r3(t_prim + .2), "una puerta"], [r3(t_seg + .2), "un servicio"], [r3(t_terc + .2), "no soltarlo"]]
P.grafico(t2, t10, "riel", y=1400, tam=40, x0=150, x1=862, paradas=PARADAS, sello=r3(T("o el modelo").e + .05))
P.rotulo(t_tiene, t_ysalir - .25, "Tiene que salir de ahí.", "salir")
P.rotulo(t_ysalir, t3 - .05, "Salir son tres cosas.", "tres cosas")

# ------------------------------------------------------------------ 3 · primera: una puerta (bin/revisa)
t_antes, t_corre, t_solo, t_pruebas, t_evals, t_si, t_nosube, t_aqui, t_pbien, t_doce, t_listo = (
    T("antes de subir").s, T("corre un solo").s, T("un solo comando").s, T("las pruebas de las").s, T("las evals de la").s, T("si algo falla").s,
    T("no sube").s, T("aquí pruebas bien").s, T("pruebas bien").s, T("doce de doce").s, T("listo para subir").s)
t4 = t_seg - .35
tmap = [(t3, a_c - .1), (t3 + .05, a_c), (t3 + .8, e_c), (t3 + .88, f_c), (t_aqui - .5, a_r - .1), (t_aqui - .45, a_r), (t_aqui + .2, e_r + .02)]
for tv, tc in [(t_pbien - .1, c_pok), (t_doce - .05, c_e12), (t_listo - .05, c_listo)]:
    tmap += esc(tv, tc)
P.plano(t3, t4, rev, vp=VPR, tmap=tmap, teclas=rev.teclas("cat bin/revisa") + rev.teclas("bin/revisa"), etiqueta="terminal · bin/revisa",
        cam=[R(r_cat, r_cat + 1, 0, 36), R(r_cat, r_echo, 0, 40, t=t3 + .75, dur=.9), R(r_cat, r_unit, 0, 38, t=t_antes, dur=2.6),
             R(r_unit, r_unit, 0, 38, t=t_pruebas - .35, dur=.8, margen=.05), R(r_unit, r_ev, 0, 38, t=t_evals - .5, dur=.9),
             R(r_pipe, r_ev, c_ns2 - 10, c_ns1 + 31, t=t_si - .45, dur=.9, margen=.03),
             R(r_run, r_listo, 0, 30, t=t_aqui - .6, dur=.9), R(r_pok, r_listo, 0, 24, t=t_doce - .3, dur=1.2, margen=.06),
             R(r_run, r_listo, 0, 27, t=t_listo + .35, dur=1.4)],
        resaltes=[(t_solo - .1, t_pruebas - .2, rev.caja_de("bin/revisa"), .45),
                  (t_pruebas + .2, t_evals - .25, rev.caja_de("python -m unittest discover -s tests"), .45),
                  (t_evals, t_si - .3, rev.caja_de("python evals/puerta.py"), .45),
                  (t_si + .1, t_nosube + .1, rev.caja_de("NO SUBE: fallan las pruebas"), .45),
                  (t_nosube + .05, t_aqui - .55, rev.caja_de("NO SUBE: fallan las evals"), .45),
                  (t_pbien, t_doce - .15, rev.caja_de("pruebas: OK"), .4), (t_doce, t_listo - .15, rev.caja_de("12 de 12"), .45),
                  (t_listo, t4 - .15, rev.caja_de("LISTO PARA SUBIR", n=1), .45)])
P.rotulo(t_prim, t_antes - .25, "Primera: una puerta.", "una puerta")
P.rotulo(t_corre, t_pruebas - .25, "Un solo comando.", "Un solo")
P.rotulo(t_pruebas + .2, t_si - .25, "Las pruebas. Y las evals.", "las evals")
P.rotulo(t_si, t_aqui - .3, "Si algo falla, no sube.", "no sube")
P.rotulo(t_listo, t4 - .1, "Listo para subir.", "Listo")
P.acento(t_nosube + .1, "rechazo")
P.acento(t_listo + .1, "ok")

# ------------------------------------------------------------------ 4 · segunda: un servicio (uvicorn)
t_unserv, t_mismo = T("un servicio").s, T("mismo agente").s
t5 = t_mismo - .5
P.plano(t4, t5, srv, vp=VPR, tmap=[(t4, a_u - .1), (t4 + .05, a_u), (t4 + 1.1, e_u - .02), (t4 + 1.2, f_u)], teclas=srv.teclas("uvicorn capi.api:app"),
        etiqueta="terminal · uvicorn capi.api:app --port 8000",
        cam=[S(0, 1, 0, 43), S(0, 0, 0, 43, t=t_unserv, dur=1.6, margen=.02)],
        resaltes=[(t_unserv + .1, t5 - .15, srv.caja_de("uvicorn capi.api:app --port 8000"), .45)])
P.rotulo(t_seg, t5 - .2, "Segunda: un servicio.", "un servicio")

# ------------------------------------------------------------------ 5 · el mismo agente, detrás de una dirección (capi/api.py)
t_detras, t_direc, t_yano, t_pers, t_leesc, t_bot, t_pagina, t_otro, t_mando = (
    T("detrás de una").s, T("una dirección").s, T("ya no le escribe").s, T("una persona en").s, T("le escribe cualquier").s, T("un bot de").s,
    T("una página").s, T("otro agente").s, T("le mando un").s)
t6 = t_mando - .45
P.plano(t5, t6, cod, vp=VPR, tmap=[(t5, f_v)], etiqueta="terminal · capi/api.py",
        # «un bot, una página, otro agente»: todos tocan la misma puerta, `POST /mensaje`; la cámara recorre esa función despacio
        # (la otra puerta, `/aprueba`, es la de la persona que aprueba: se enseña con su llamada, más adelante).
        cam=[C(g46, g46 + 4, 5, 48, vp=VPR), C(g48, g48, 5, 37, t=t_mismo - .2, dur=.9, vp=VPR, margen=.06),
             C(g46, g47, 5, 37, t=t_detras - .1, dur=.9, vp=VPR, margen=.06), C(g47, g49, 5, 49, t=t_yano - .1, dur=2.4, vp=VPR),
             C(g47, g47, 5, 37, t=t_leesc - .3, dur=1.0, vp=VPR, margen=.06), C(g46, g47, 5, 33, t=t_bot - .3, dur=1.0, vp=VPR, margen=.05),
             C(g46, g46 + 4, 5, 49, t=t_pagina - .2, dur=2.4, vp=VPR, margen=.03)],
        resaltes=[(t_mismo, t_detras + .1, cod.caja_de("agente.invoke("), .45),
                  (t_direc - .15, t_yano - .2, cod.caja_de('@app.post("/mensaje")'), .45),
                  (t_pers, t_leesc - .2, cod.caja_de('("user", m.texto)'), .4),
                  (t_leesc + .2, t_bot - .2, cod.caja_de("def mensaje(m: Mensaje):"), .45),
                  (t_bot + .05, t6 - .15, une(cod.caja_de('@app.post("/mensaje")'), cod.caja_de("def mensaje(m: Mensaje):")), .35)])
P.rotulo(t_mismo, t_yano - .25, "El mismo agente, en una dirección.", "una dirección", chico=True)
P.rotulo(t_yano, t_leesc - .25, "Ya no: una persona en una terminal.", "Ya no", chico=True)
P.rotulo(t_leesc, t_bot - .25, "Le escribe cualquier programa.", "cualquier programa")
P.rotulo(t_bot, t6 - .15, "Un bot, una página, otro agente.", "otro agente", chico=True)

# ------------------------------------------------------------------ 6 · tres llamadas: un mensaje, una pausa, la aprobación
t_unmens, t_nombre, t_delhilo, t_contesta, t_vamos, t_pido, t_yel, t_texto, t_cont2, t_pausa, t_yque, t_persona, t_aprueba, t_ahora, t_apart = (
    T("un mensaje").s, T("con el nombre").s, T("del hilo").s, T("contesta vamos diez").s, T("vamos diez").s, T("le pido apartar").s,
    T("y el servicio").s, T("con texto").s, T("contesta que hay").s, T("una pausa").s, T("qué quiere hacer").s, T("la persona aprueba").s,
    T("aprueba con otra").s, T("y ahora sí").s, T("apartada").s)
t_constr = T("lo que construimos").s
t7 = t_constr - .6
tmap = [(t6, a1 - .1), (t6 + .05, a1), (t6 + 1.15, e1 + .02)] + esc(t_contesta - .12, c_r1)
tmap += [(t_pido - .5, a2 - .1), (t_pido - .45, a2), (t_pido + .6, e2 + .02)] + esc(t_cont2 - .2, c_r2)
tmap += [(t_persona - .3, a3 - .1), (t_persona - .25, a3), (t_persona + .7, e3 + .02)] + esc(t_ahora + .15, c_r3)
P.plano(t6, t7, srv, vp=VPR, tmap=tmap, etiqueta="terminal · curl localhost:8000 (tres llamadas)",
        teclas=srv.teclas("curl -s localhost:8000/mensaje") + srv.teclas("curl -s localhost:8000/mensaje", 1) + srv.teclas("curl -s -X POST"),
        # De la segunda llamada en adelante, lo nuevo sale abajo y arriba queda la historia: `ancla` baja el renglón que se mira
        # para que la ventana enseñe las llamadas anteriores en vez de la terminal vacía de debajo.
        cam=[S(q1, m1, 0, 41), S(m1, m1, 0, 36, t=t_unmens + .1, dur=.7), S(q1, m1, c_hilo - 10, c_hilo + 30, t=t_nombre + .05, dur=.7),
             S(s1, s1 + 1, 0, 39, t=t_contesta - .5, dur=.8), S(q2, m2, 0, 41, t=t_pido - .65, dur=.8, ancla=.58),
             S(s1, m2 + 2, 0, 40, t=t_yel - .1, dur=1.5, ancla=.58), S(s2, s2, 0, 38, t=t_cont2 - .35, dur=.8, ancla=.6),
             S(s2, s2, 9, 39, t=t_yque - .3, dur=1.0, margen=.06, ancla=.6), S(q3, q3, c_q3 - 1, c_q3 + 46, t=t_persona - .45, dur=.8, margen=.02, ancla=.6),
             S(s3, s3, 13, 52, t=t_ahora - .25, dur=.9, ancla=.6)],
        resaltes=[(t_unmens + .25, t_nombre + .25, srv.caja_de("¿Cuántos vamos el jueves?"), .4),
                  (t_delhilo - .5, t_contesta - .35, srv.caja_de('"hilo": "jueves"'), .45),
                  (t_vamos - .1, t_pido - .55, srv.caja_de("Vamos diez confirmados"), .45),
                  (t_pido + .65, t_yel + .2, srv.caja_de("Aparta la cancha del jueves."), .4),
                  (t_texto - .15, t_cont2 - .2, srv.caja_de('{"respuesta":"Vamos diez confirmados'), .3),
                  (t_pausa - .15, t_yque - .1, srv.caja_de('"pausa"'), .5),
                  (t_yque, t_persona - .35, srv.caja_de('"quiere":"aparta_cancha"'), .45),
                  (t_aprueba, t_ahora - .15, srv.caja_de("/aprueba/jueves"), .45),
                  (t_apart - .1, t7 - .15, srv.caja_de("ya quedó apartada La Canchita"), .45)])
P.rotulo(t_unmens, t_contesta - .3, "Un mensaje, y el nombre del hilo.", "el nombre del hilo", chico=True)
P.rotulo(t_contesta, t_pido - .4, "Contesta: vamos diez.", "vamos diez")
P.rotulo(t_pido, t_yel - .1, "Le pido apartar la cancha.", "apartar")
P.rotulo(t_yel + .25, t_cont2 - .3, "No contesta con texto.", "con texto")
P.rotulo(t_cont2, t_persona - .3, "Contesta: hay una pausa.", "una pausa")
P.rotulo(t_persona, t_ahora - .25, "La persona aprueba.", "aprueba")
P.rotulo(t_ahora, t7 - .15, "Ahora sí: apartada.", "apartada")
P.acento(t_vamos, "dato")
P.acento(t_pausa, "rechazo")
P.acento(t_apart + .1, "ok")

# ------------------------------------------------------------------ 7 · todo lo que construimos sigue ahí: arma() (clase 14)
t_elhilo, t_lib, t_perm, t_tope = T("el hilo la libreta").s, T("la libreta").s, T("el permiso").s, T("el tope").s
t8 = t_terc - .35


def pieza(f0, f1, c0, com):
    """Una pieza de arma() con su comentario: de donde empieza el código a donde acaba el comentario."""
    return arma.caja(f0, c0, f1, COM[com][1] + len(com))


P.plano(t7, t8, arma, vp=VPR, tmap=[(t7, FA)], etiqueta="terminal · capi/agente.py (clase 14)",
        # Cada pieza va de donde empieza su código a donde acaba su comentario (~50 columnas): la cámara baja y sube por arma()
        # a la pieza que la voz nombra, sin abrirse más que eso.
        cam=[A(fa_ret, fa_sto, 5, c_fin + 1, margen=.02), A(fa_her, fa_sto, ca_chk - 1, c_fin + 1, t=t_constr + .7, dur=1.2),
             A(fa_chk, fa_hil, ca_chk - 1, c_fin + 1, t=t_elhilo - .3, dur=.7),
             A(fa_lib, fa_lib + 1, ca_lib - 1, c_fin + 1, t=t_lib - .25, dur=.7),
             A(fa_hum, fa_int, ca_hum - 1, c_fin + 1, t=t_perm - .25, dur=.7),
             A(fa_tope, fa_run, ca_tope - 1, c_fin + 1, t=t_tope - .25, dur=.7)],
        resaltes=[(t_constr + .1, t_elhilo - .2, arma.caja(fa_her, ca_her, fa_sto, c_fin), .15),
                  (t_elhilo, t_lib - .1, pieza(fa_chk, fa_hil, ca_chk, "# memoria corta"), .4),
                  (t_lib, t_perm - .1, pieza(fa_lib, fa_lib, ca_lib, "# memoria larga"), .4),
                  (t_perm, t_tope - .1, pieza(fa_hum, fa_int, ca_hum, "# permiso"), .4),
                  (t_tope, t8 - .15, pieza(fa_tope, fa_run, ca_tope, "# tope de vueltas"), .4)])
P.rotulo(t_constr, t_elhilo - .25, "Todo sigue ahí.", "sigue ahí")
P.rotulo(t_elhilo, t8 - .1, "Hilo, libreta, permiso, tope.", "tope")

# ------------------------------------------------------------------ 8 · tercera: no soltarlo. Trazas (clase 12)…
t_trazas, t_yevals, t_evals2, t_cambies, t_prompt, t_herr = (T("trazas de cada").s, T("y evals cada").s, T("evals cada vez").s, T("que cambies").s,
                                                           T("el prompt").s, T("una herramienta").s)
t9 = t_evals2 - .5
ARB = A12 / "web/arbol.png"
JA = json.loads((A12 / "web/arbol.json").read_text(encoding="utf-8"))["cajas"]
A_T = tinta(ARB, 120, 185, 225, 226)                               # cabecera: 11.15s
A_K = tinta(ARB, 350, 185, 510, 226)                               # 2k tokens
A_RAIZ = tinta(ARB, 110, 356, 330, 440)                            # LangGraph · 11.15s
y_arma = JA["arma_equipos"][1]
A_M3 = tinta(ARB, 160, y_arma + 88, 600, y_arma + 268)             # el último paso: model 4.83s
ARBOL = une(A_RAIZ, A_M3)                                          # el árbol completo: una conversación, paso por paso
arbol = lambda y0, y1, **k: arb.vista(caja=(104, y0, 716, y1), vp=VPR, **{"margen": .02, **k})
P.plano(t8, t9, arb, vp=VPR, etiqueta="Langfuse (local) · una traza (clase 12)", fondo=BLANCO,
        cam=[arbol(150, 640), arbol(330, 900, t=t8 + .15, dur=1.6), arbol(820, 1540, t=t_trazas - .1, dur=2.0)],
        resaltes=[(t8, t_trazas + .2, une(A_T, A_K), .55), (t_trazas - .05, t9 - .1, ARBOL, .5)])
P.rotulo(t_terc, t_trazas - .25, "Tercera: no soltarlo.", "no soltarlo")
P.rotulo(t_trazas, t9 - .15, "Trazas de cada conversación.", "Trazas")

# ------------------------------------------------------------------ 9 · …y evals cada vez que cambies algo (clase 13)
CMP = A13 / "web/compara.png"
JK = {k: tuple(v) for k, v in json.loads((A13 / "web/compara.json").read_text(encoding="utf-8"))["cajas"].items()}
K_V1 = tinta(CMP, 668, JK["prompt-v1"][1] + 276, 1000, JK["prompt-v1"][1] + 326)        # prompt-v1 · Baseline (la cabecera de la columna)
K_V2 = tinta(CMP, 1505, K_V1[1] - 6, 1800, K_V1[3] + 6)                                 # prompt-v2 · Comp
K_092 = tinta(CMP, JK["0.92"][0] - 6, JK["0.92"][1] - 6, 1495, JK["0.92"][3] + 6)       # 0.92 AVG
K_100 = tinta(CMP, 1515, JK["+0.08"][1] - 6, JK["+0.08"][2] + 6, JK["+0.08"][3] + 6)    # 1.00 +0.08
compara = lambda caja, **k: cmp_.vista(caja=caja, vp=VPR, **{"margen": .03, **k})
# La foto mide 2360 px de ancho: entera, «0.92» sale de 20 px en el teléfono. Se queda en la esquina que importa: la nota de
# la versión vieja (0.92), la columna de la nueva (prompt-v2) y su nota (1.00 +0.08), las tres a más de 50 px.
ZONA = (K_092[0] - 30, K_V2[1] - 20, max(K_V2[2], K_100[2] + 150) + 25, K_092[3] + 40)
P.plano(t9, t10, cmp_, vp=VPR, etiqueta="Langfuse (local) · las evals (clase 13)", fondo=BLANCO,
        cam=[compara(une(K_092, K_100), margen=.08), compara(ZONA, t=t9 + .1, dur=1.4),
             compara(une(K_V2, K_100), t=t_prompt - .35, dur=.9, margen=.06), compara(ZONA, t=t_herr + .3, dur=1.6)],
        resaltes=[(t9, t_evals2 + .55, K_092, .6), (t_evals2 + .3, t_prompt - .15, K_100, .6), (t_prompt - .1, t_herr + .35, K_V2, .6),
                  (t_herr + .3, t10 - .1, une(K_092, K_100), .55)])
P.rotulo(t_evals2, t10 - .15, "Evals cada vez que cambies algo.", "cada vez", chico=True)

# ------------------------------------------------------------------ 10 · veinte clases: el mapa completo, en archivos
i0 = T("el ciclo").i
t_yeste, t_mapa, t_ciclo, t_lasherr, t_grafo, t_mem, t_perms, t_traz, t_ev, t_guard, t_puertas, t_otros, t_centro = (
    T("y este es").s, T("el mapa completo").s, T("el ciclo").s, T("las herramientas", desde=i0).s, T("el grafo").s, T("la memoria").s,
    T("los permisos").s, T("las trazas").s, T("las evals", desde=i0).s, T("los guardarraíles").s, T("las puertas hacia").s, T("hacia otros").s,
    T("y en el centro").s)
t11 = t_centro - .3
L = lambda f0, f1, c0=0, c1=54, **k: cod.vista(f0, f1, c0, c1, libre=True, **{"margen": .06, **k})
c2, c3 = ARCH["08_hilo.py"][1], ARCH["16_mcp.py"][1]              # dónde empiezan la segunda y la tercera columna de la lista
P.plano(t10, t11, cod, tmap=[(t10, a_l - .1), (t10 + .05, a_l), (t10 + .6, e_l), (t10 + .68, f_l)], teclas=cod.teclas("ls lecciones/"),
        etiqueta="terminal · ls lecciones/ (clases 1 a 19)",
        cam=[L(l_cmd, l_cmd + 1, 0, 26, ancla=.25), L(l0, l7, 0, L_FIN + 1, t=t10 + .5, dur=.9), L(l0, l7, 0, L_FIN + 1, t=t_yeste, dur=2.8, margen=.03),
             L(l0, l7, 0, c3 - 1, t=t_ciclo - .55, dur=.9, margen=.05), L(l0 + 2, l7, 0, c3 - 1, t=t_mem - .3, dur=2.6, margen=.05),
             L(l0, l7 - 2, c2 - 1, L_FIN + 1, t=t_guard - .55, dur=1.0, margen=.05)],
        # velo .3 en la lista: encima quedó el código de la orden anterior (capi/api.py) y no es lo que se mira ahora
        resaltes=[(t_mapa, t_ciclo - .6, LISTA, .3),
                  (t_ciclo, t_lasherr - .1, arch("01_agente.py"), .45), (t_lasherr, t_grafo - .1, arch("03_herramientas.py"), .45),
                  (t_grafo, t_mem - .1, arch("05_grafo.py"), .45), (t_mem, t_perms - .1, arch("08_hilo.py", "09_recuerdos.py"), .45),
                  (t_perms, t_traz - .1, arch("10_permiso.py"), .45), (t_traz, t_ev - .1, arch("12_trazas.py"), .45),
                  (t_ev, t_guard - .1, arch("13_evals.py"), .45), (t_guard, t_puertas + .2, arch("15_guardrails.py"), .45),
                  (t_puertas + .25, t11 - .15, arch("16_mcp.py", "17_a2a.py"), .45)])
P.rotulo(t_veinte, t_mapa - .45, "Veinte clases.", "Veinte")      # dura hasta que entra el siguiente (con 0.6 s no se alcanzaba a leer)
P.rotulo(t_mapa - .2, t_ciclo - .3, "El mapa completo, en archivos.", "en archivos")
P.rotulo(t_puertas, t11 - .15, "Y las puertas hacia otros.", "hacia otros")

# ------------------------------------------------------------------ 11 · y en el centro, el mismo while del primer día
t_while, t_unag = T("mismo while").s, T("un agente no es").s
t12 = t_unag - .3
P.plano(t11, t12, c1, tmap=[(t11, c1.dur)], etiqueta="terminal · lecciones/01_agente.py (la clase 1)",
        cam=[c1.vista(f17, f28, 0, 48, libre=True, margen=.06), c1.vista(fw - 1, fw + 3, 0, 40, libre=True, t=t11 + .15, dur=1.3, margen=.04),
             c1.vista(fw, fw, 5, 19, libre=True, t=t_while - .45, dur=1.8, margen=.16)],
        resaltes=[(t_while - .1, t12 - .15, c1.caja_de("while True:"), .5)])
P.rotulo(t_centro + .25, t12 - .15, "El mismo while del primer día.", "while")

# ------------------------------------------------------------------ 12 · el cierre: el mapa completo. No es un modelo más listo: es un sistema
t_essis, t_yahora = T("es un sistema").s, T("y ahora sabes").s
P.plano(t12, P.dur, cod, tmap=[(t12, f_l)], etiqueta="terminal · ls lecciones/ (clases 1 a 19)",
        cam=[L(l0, l7, 0, L_FIN + 1, margen=.07), L(l0, l7, 0, L_FIN + 1, t=t12 + .1, dur=3.0, margen=.02),
             L(l0, l7, 0, L_FIN + 1, t=t_yahora + .2, dur=2.6, margen=.05)],
        resaltes=[(t12 + .15, t_essis + .25, LISTA, .15), (t_essis, P.dur - .9, LISTA, .35)])     # «es un sistema»: la lista entera se aísla
P.rotulo(t_unag, t_essis - .25, "No es un modelo más listo.", "más listo")
P.rotulo(t_essis, P.dur - 1.2, "Es un sistema.", "un sistema")
P.guarda()

# ------------------------------------------------------------------ comprobaciones de la vara (no cambian nada: solo avisan)
rot = sorted(P.g["rotulos"], key=lambda r: r["t0"])
for a, b in zip(rot, rot[1:]):
    if b["t0"] - a["t1"] < .245:
        print(f"  AVISO rótulos pegados: «{a['txt']}» termina {a['t1']} y «{b['txt']}» empieza {b['t0']}")
for r in rot:
    if len(r["txt"]) > (44 if r.get("chico") else 30) or r["t1"] - r["t0"] < .6:
        print(f"  AVISO rótulo: «{r['txt']}» ({len(r['txt'])} car., {r['t1'] - r['t0']:.2f} s)")
for g in P.g.get("graficos", []):
    if len(g.get("etiqueta", "")) > 52:
        print(f"  AVISO etiqueta larga: {g['etiqueta']}")
for p in P.g["planos"]:
    if len(p.get("etiqueta", "")) > 52:
        print(f"  AVISO etiqueta larga: {p['etiqueta']}")
    for r in p["resaltes"]:
        if not p["t0"] - .01 <= r["t0"] < r["t1"] <= p["t1"] + .01:
            print(f"  AVISO resalte fuera de su plano: {r['t0']} a {r['t1']} en el plano {p['t0']} a {p['t1']}")
    for (a, _x), (b, _y) in zip(p["tmap"], p["tmap"][1:]):
        if b < a:
            print(f"  AVISO tmap desordenado en el plano de {p['t0']}: {a} > {b}")
    cambios = sorted({p["t0"], p["t1"]} | {c["t"] for c in p["cam"]} | {r["t0"] for r in p["resaltes"]} | {a for a, _b in p["tmap"]})
    for a, b in zip(cambios, cambios[1:]):
        if b - a > 4:
            print(f"  AVISO más de 4 s sin clave ni resalte: {a:.2f} a {b:.2f} ({p['src']})")
if "--tiempos" in sys.argv:
    for p in P.g["planos"]:
        print(f"{p['t0']:6.2f} {p['t1']:6.2f}  {p['src'].split('/')[-1]:9s} cam {[c['t'] for c in p['cam']]}  res {[(r['t0'], r['t1']) for r in p['resaltes']]}")
