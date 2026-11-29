"""a09 · Memoria larga: una libreta que se escribe con una herramienta y se lee antes de cada llamada.

Todo son capturas reales: la plática del martes, la libreta, la plática del jueves (en otro hilo) y el código de la lección.
No hay dibujo: lo que la voz nombra está en la terminal o en el código, y la cámara va a esa frase.

    PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a09_recuerdos/escena.py
"""
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from clase import Clase  # noqa: E402

P = Clase(AQUI, "a09", 9, "Memoria larga")
T = P.T

lib = P.term("libreta", AQUI / "cast/01_libreta.cast")
cod = P.term("codigo", AQUI / "cast/02_codigo.cast", cols=76)      # a 76 columnas los renglones largos no se parten
PROG = "python lecciones/09_recuerdos.py "
ARCH = "terminal · lecciones/09_recuerdos.py"
RENGLON = "El Chino se lastimó y ya no va de portero."


def V(f0, f1, c0=0, c1=54, **k):
    return lib.vista(f0, f1, c0, c1, libre=True, **{"margen": .05, **k})


def C(f0, f1, c0, c1, **k):
    return cod.vista(f0, f1, c0, c1, libre=True, **{"margen": .05, **k})


# Los renglones de la terminal, por su texto.
f_c1, _ = lib.busca("agentes $ " + PROG + "martes")
f_m1, _ = lib.busca("tú › El Chino se lastimó")
f_u1, c_u1 = lib.busca("usa → apunta")
f_r1, _ = lib.busca("Enterado, ya lo apunté")
f_cl, c_cl = lib.busca(PROG + "--libreta")
f_lib, c_lib = lib.busca(RENGLON)
f_c3, _ = lib.busca("agentes $ " + PROG + "jueves")
f_q3, _ = lib.busca("tú › ¿Quién va de portero hoy?")
f_r3, _ = lib.busca("Checo va a la portería hoy.")
assert (f_lib, f_c3, f_q3) == (f_cl + 1, f_cl + 2, f_cl + 3)
FL = lib.dur

# Tiempos de la captura.
c_r1 = P.aparece(lib, "Enterado, ya lo apunté")
c_ind1 = P.aparece(lib, "agentes $", 1)
a3, e3, _ = lib.orden(PROG + "jueves")
aq3, eq3, _ = lib.orden("¿Quién va de portero hoy?")
c_tu3 = P.aparece(lib, "tú › ", 1)
c_r3 = P.aparece(lib, "Checo va a la portería")
assert c_r1 < c_ind1 and a3 < e3 < c_tu3 < aq3 < eq3 < c_r3

# Los renglones del código.
f_tool, _ = cod.busca("@tool")
f_def, _ = cod.busca("def apunta(")
f_doc, _ = cod.busca('"""Guarda en la libreta')
f_put, _ = cod.busca("runtime.store.put(LIBRETA")
f_ret, _ = cod.busca('return "Apuntado."')
f_dyn, _ = cod.busca("@dynamic_prompt")
f_con, _ = cod.busca("def con_libreta(pedido):")
f_doc2, _ = cod.busca('"""Antes de cada llamada')
f_not, _ = cod.busca("notas = pedido.runtime.store.search(LIBRETA)")
f_ret2, _ = cod.busca("Tu libreta:")
assert f_doc + 1 == cod.busca("siendo cierto otras semanas (lesiones, gustos, reglas)")[0]
FC = cod.dur

# ------------------------------------------------------------------ 1 · el martes le conté que el Chino se lastimó
t_jue = T("el jueves en otra").s
P.plano(0, t_jue, lib, tmap=[(0, c_r1 + .05)], etiqueta="terminal · " + PROG + "martes",
        cam=[V(f_m1, f_m1, 5, 25, ancla=.2, margen=.1), V(f_c1, f_r1 + 1, t=.1, dur=1.5, ancla=.3, margen=.02),
             V(f_c1, f_r1 + 1, 0, 52, t=1.45, dur=1.6, ancla=.4, margen=.02)],
        resaltes=[(T("le conté").s, t_jue - .15, lib.caja_de("El Chino se lastimó: ya no va de portero."), .18)])
pal = lambda i, ac=0: [round(T.W[i]["s"], 3), T.W[i]["w"], ac]
P.grafico(0, t_jue - .05, "titular", y=1096, tam=104, velo=500,
          lineas=[[pal(0), pal(1), pal(2)], [pal(3), pal(4), pal(5)], [pal(6, 1), pal(7), pal(8)]])

# ------------------------------------------------------------------ 2 · el jueves, en otra conversación: «Checo va a la portería»
t_preg, t_no, t_clase, t_guardah = T("le pregunté quién").s, T("y no puso").s, T("la clase pasada vimos").s, T("el hilo guarda").s
t_hilos = t_guardah - .3                                            # la respuesta se queda mientras la voz dice «la clase pasada vimos que…»
P.plano(t_jue, t_hilos, lib,
        tmap=[(t_jue, a3 - .05), (t_jue + 1.0, e3 + .02), (t_jue + 1.15, c_tu3 + .05), (t_preg + .25, aq3 - .02), (t_preg + 1.4, eq3 + .02),
              (t_no - .35, c_r3 - .05), (t_no - .25, c_r3 + .1)],
        teclas=lib.teclas(PROG + "jueves") + lib.teclas("¿Quién va de portero hoy?"), etiqueta="terminal · " + PROG + "jueves",
        cam=[V(f_c3 - 1, f_c3, 10, 48, margen=.04), V(f_q3 - 1, f_q3 + 1, 0, 34, t=t_jue + 1.1, dur=1.0),
             V(f_r3 - 1, f_r3 + 2, 0, 34, t=t_no - .6, dur=.9), V(f_r3, f_r3 + 2, 0, 30, t=t_no + .7, dur=2.4)],
        resaltes=[(t_no + .1, t_hilos - .15, lib.caja_de("Checo va a la portería hoy."), .45)])
P.rotulo(t_no, t_clase - .25, "Y no puso al Chino.", "no puso")
P.acento(t_no + .2, "ok")

# ------------------------------------------------------------------ 3 · fue en otro hilo: martes y jueves no se ven entre sí
t_pero, t_otroh, t_delm, t_otra, t_dosmov = (T("pero esto fue").s, T("en otro hilo").s, T("del martes").s, T("esta es otra memoria").s,
                                             T("y son dos movimientos").s)
t_cod0 = t_dosmov - .65                                             # el código se pide en la pausa, antes de «dos movimientos»
P.plano(t_hilos, t_cod0, lib, tmap=[(t_hilos, FL)], etiqueta="terminal · dos pláticas, dos hilos: martes y jueves",
        cam=[V(f_c3 - 2, f_c3 + 3, 10, 48), V(f_c1, f_c3, 10, 48, t=t_pero - .2, dur=1.2),
             V(f_c1, f_c3, 12, 48, t=t_delm - .4, dur=1.6, ancla=.46), V(f_cl, f_lib, c_cl, 53, t=t_otra - .1, dur=1.0, margen=.065)],
        resaltes=[(t_guardah + .1, t_otra - .2, lib.caja_de("jueves", desde=f_c3), .3),
                  (t_delm, t_otra - .2, lib.caja_de("martes"), .3),
                  (t_otra + .4, t_cod0 - .1, lib.caja_de("--libreta"), .3)])
P.rotulo(t_guardah, t_pero - .25, "El hilo guarda una conversación.", "una conversación", chico=True)
P.rotulo(t_otroh, t_otra - .25, "Otro hilo: el martes no estaba ahí.", "no estaba ahí", chico=True)
P.rotulo(t_otra, t_dosmov - .25, "Otra memoria: la larga.", "la larga")

# ------------------------------------------------------------------ 4 · uno: escribir (la herramienta `apunta`)
ac, ec, _ = cod.orden("ver lecciones/09_recuerdos.py")
t_uno, t_capi, t_herr, t_llama, t_cuando, t_oye, t_seguir, t_guarda, t_aqui = (
    T("uno escribir").s, T("capi tiene una").s, T("una herramienta que").s, T("se llama apunta").s, T("cuando oye algo").s, T("oye algo").s,
    T("seguir siendo cierto").s, T("lo guarda en").s, T("aquí está el renglón").s)
P.plano(t_cod0, t_aqui, cod, tmap=[(t_cod0, ac - .05), (t_cod0 + .75, ec + .02), (t_cod0 + .85, FC)], teclas=cod.teclas("ver lecciones/09_recuerdos.py"),
        etiqueta=ARCH,
        cam=[C(0, 1, 0, 45), C(f_tool, f_ret2, 0, 58, t=t_cod0 + .7, dur=.8, margen=.03), C(f_tool, f_def, 4, 40, t=t_uno - .25, dur=1.0),
             C(f_doc, f_doc + 1, 8, 48, t=t_cuando - .2, dur=1.0), C(f_put, f_put + 1, 8, 46, t=t_guarda - .3, dur=.9)],
        resaltes=[(t_dosmov + .35, t_uno - .3, cod.caja_de("def apunta("), .2), (t_dosmov + .65, t_uno - .3, cod.caja_de("def con_libreta("), .2),
                  (t_herr, t_cuando - .15, cod.caja_de("@tool"), .25), (t_llama + .3, t_cuando - .15, cod.caja_de("apunta", desde=f_def), .25),
                  (t_seguir - .1, t_guarda - .25, cod.caja_de("siendo cierto otras semanas"), .45),
                  (t_guarda + .1, t_aqui - .15, cod.caja_de("runtime.store.put(LIBRETA"), .45)])
P.rotulo(t_dosmov, t_uno - .25, "Son dos movimientos.", "dos")
P.rotulo(t_uno, t_capi - .25, "Uno: escribir.", "escribir")
P.rotulo(t_capi + .4, t_cuando - .25, "Una herramienta: apunta.", "apunta")
P.rotulo(t_oye, t_guarda - .25, "Lo que seguirá siendo cierto.", "seguirá siendo cierto")
P.rotulo(t_guarda, t_aqui - .25, "Lo guarda en una libreta.", "una libreta")

# ------------------------------------------------------------------ 5 · aquí está el renglón
t_elch, t_dosl = T("el chino se lastimó y").s, T("dos leer antes de").s
P.plano(t_aqui, t_dosl, lib, tmap=[(t_aqui, FL)], etiqueta="terminal · lo que apuntó, y la libreta (--libreta)",
        cam=[V(f_u1, f_u1 + 1, 2, 40), V(f_cl, f_lib, c_cl, 53, t=t_elch - .45, dur=.9, margen=.065),
             V(f_cl, f_lib, c_cl, 53, t=t_elch + .9, dur=2.2, ancla=.42, margen=.075)],
        resaltes=[(t_aqui + .15, t_elch - .4, lib.caja_de("usa → apunta"), .35), (t_elch, t_dosl - .15, lib.caja_de(RENGLON), .45)])
P.rotulo(t_aqui, t_dosl - .25, "Aquí está el renglón.", "el renglón")
P.acento(t_elch + .15, "ok")

# ------------------------------------------------------------------ 6 · dos: leer (antes de cada llamada, la libreta entra al prompt)
t_antes, t_prog, t_abre, t_mete, t_sus, t_asi = (T("antes de cada llamada").s, T("el programa abre").s, T("abre la libreta").s,
                                                         T("y mete sus").s, T("sus renglones").s, T("así que el jueves").s)
P.plano(t_dosl, t_asi, cod, tmap=[(t_dosl, FC)], etiqueta=ARCH,
        cam=[C(f_dyn, f_con, 4, 38), C(f_doc2, f_doc2, 8, 47, t=t_antes - .35, dur=.9), C(f_not, f_not, 16, 54, t=t_abre - .6, dur=.9),
             C(f_ret2, f_ret2, 16, 56, t=t_mete - .3, dur=.9)],
        resaltes=[(t_dosl + .4, t_antes - .1, cod.caja_de("def con_libreta(pedido):"), .4), (t_antes + .05, t_abre - .6, cod.caja_de("Antes de cada llamada"), .45),
                  (t_abre, t_mete - .25, cod.caja_de("store.search(LIBRETA)"), .45), (t_sus, t_asi - .15, cod.caja_de("Tu libreta:\\n{renglones"), .45)])
P.rotulo(t_dosl, t_antes - .25, "Dos: leer.", "leer")
P.rotulo(t_antes, t_prog - .25, "Antes de cada llamada al modelo.", "Antes de cada llamada", chico=True)
P.rotulo(t_prog, t_mete - .25, "Abre la libreta.", "libreta")
P.rotulo(t_mete, t_asi - .25, "Mete sus renglones en el prompt.", "en el prompt", chico=True)

# ------------------------------------------------------------------ 7 · el jueves no recordó: leyó
t_norec, t_leyo, t_lang = T("no recordó nada").s, T("leyó").s, T("en langgraph esa libreta").s
P.plano(t_asi, t_lang, lib, tmap=[(t_asi, FL)], etiqueta="terminal · la respuesta del jueves, y la libreta",
        cam=[V(f_q3, f_r3 + 1, 0, 38), V(f_r3, f_r3 + 1, 0, 37, t=t_asi + 1.0, dur=1.6, ancla=.45), V(f_cl, f_lib, c_cl, 53, t=t_leyo - .5, dur=.9, margen=.065)],
        resaltes=[(t_norec, t_leyo - .45, lib.caja_de("lastimado y ya no se pone de portero"), .4), (t_leyo, t_lang - .15, lib.caja_de(RENGLON), .45)])
P.rotulo(t_norec - .35, t_leyo - .25, "No recordó nada.", "nada")
P.rotulo(t_leyo, t_lang - .25, "Leyó. Otra vez.", "Leyó.")

# ------------------------------------------------------------------ 8 · se llama store: no es de una conversación
t_esalib, t_store, t_adif, t_noper, t_esta, t_parte, t_noes, t_esdec, t_que = (
    T("esa libreta se llama").s, T("store").s, T("y a diferencia").s, T("no pertenece a").s, T("está disponible en").s, T("la parte difícil").s,
    T("no es guardar").s, T("es decidir qué").s, T("que el chino se lastimó sí").s)
t_todas, t_dif = t_esta - .15, t_parte - .1
P.plano(t_lang, t_todas, cod, tmap=[(t_lang, FC)], etiqueta=ARCH,
        cam=[C(f_put, f_put + 1, 8, 37), C(f_not, f_not, 16, 54, t=t_adif - .2, dur=1.0)],
        resaltes=[(t_store - .1, t_adif - .2, cod.caja_de("runtime.store"), .45), (t_noper, t_todas - .15, cod.caja_de("runtime.store", n=1), .45)])
P.rotulo(t_esalib, t_adif - .25, "Esa libreta se llama store.", "store")
P.rotulo(t_noper, t_esta - .25, "No pertenece a una conversación.", "una conversación", chico=True)
# …está en todas: se escribió el martes y se leyó el jueves.
P.plano(t_todas, t_dif, lib, tmap=[(t_todas, FL)], etiqueta="terminal · la libreta, entre el martes y el jueves",
        cam=[V(f_c1, f_c3, c_cl, 53, margen=.065), V(f_c1, f_c3, c_cl, 53, t=t_esta + .3, dur=2.0, ancla=.43, margen=.065)],
        resaltes=[(t_esta, t_dif - .15, lib.caja_de("martes"), .2), (t_esta + .3, t_dif - .15, lib.caja_de("--libreta"), .2),
                  (t_esta + .6, t_dif - .15, lib.caja_de("jueves", desde=f_c3), .2)])
P.rotulo(t_esta, t_parte - .25, "Está disponible en todas.", "en todas")

# ------------------------------------------------------------------ 9 · lo difícil no es guardar: es decidir qué
P.plano(t_dif, t_que, cod, tmap=[(t_dif, FC)], etiqueta=ARCH,
        cam=[C(f_put, f_ret, 8, 46), C(f_doc, f_doc + 1, 8, 48, t=t_esdec - .3, dur=1.0)],
        resaltes=[(t_noes + .2, t_esdec - .3, cod.caja_de("runtime.store.put("), .4),
                  (t_esdec + .3, t_que - .15, cod.caja_de("siendo cierto otras semanas"), .4)])
P.rotulo(t_parte + .1, t_esdec - .25, "Lo difícil no es guardar.", "guardar")
P.rotulo(t_esdec, t_que - .25, "Es decidir qué merece guardarse.", "qué merece", chico=True)

# ------------------------------------------------------------------ 10 · que el Chino se lastimó, sí: lo decidió el modelo
t_si, t_frio, t_nof, t_esa, t_guiado = T("lastimó sí").e - .3, T("que hoy hizo frío").s, T("frío no").e - .3, T("esa decisión la toma").s, T("guiado por la").s
t_desc = t_guiado - .15
P.plano(t_que, t_desc, lib, tmap=[(t_que, FL)], etiqueta="terminal · lo que Capi decidió apuntar",
        cam=[V(f_m1, f_u1 + 1, 0, 36), V(f_cl, f_lib, c_cl, 53, t=t_frio - .3, dur=1.0, margen=.065), V(f_u1, f_u1 + 1, 2, 38, t=t_esa - .3, dur=1.0)],
        resaltes=[(t_que + .3, t_frio - .3, lib.caja_de("usa → apunta"), .4), (t_frio + .2, t_esa - .3, lib.caja_de("--libreta"), .2),
                  (t_esa + .3, t_desc - .15, lib.caja_de("usa → apunta"), .4)])
P.rotulo(t_que, t_frio - .25, "Que el Chino se lastimó: sí.", "sí")
P.rotulo(t_frio, t_esa - .25, "Que hoy hizo frío: no.", "no")
P.rotulo(t_esa, t_guiado - .25, "Esa decisión la toma el modelo.", "el modelo", chico=True)
P.acento(t_si, "ok")
P.acento(t_nof, "rechazo")

# ------------------------------------------------------------------ 11 · guiado por la descripción de la herramienta
t_ladesc, t_otrav, t_hilo = T("la descripción de").s, T("sí otra vez").s, T("el hilo es lo").s
P.plano(t_desc, t_hilo, cod, tmap=[(t_desc, FC)], etiqueta=ARCH,
        cam=[C(f_doc, f_doc + 1, 8, 67, margen=.03), C(f_doc + 1, f_doc + 1, 28, 67, t=t_otrav - 1.2, dur=1.2)],
        resaltes=[(t_desc + .25, t_otrav - .4, cod.caja(f_doc, 9, f_doc + 1, 67), .3),
                  (t_otrav + .3, t_hilo - .15, cod.caja_de("(lesiones, gustos, reglas)"), .45)])
P.rotulo(t_guiado, t_otrav - .25, "Guiado por la descripción.", "la descripción")
P.rotulo(t_otrav, t_hilo - .25, "Sí: otra vez la descripción.", "otra vez")

# ------------------------------------------------------------------ 12 · el hilo, lo que se dijo; la libreta, lo que se sabe
t_lalib = T("la libreta es lo").s
P.plano(t_hilo, P.dur, lib, tmap=[(t_hilo, FL)], etiqueta="terminal · la plática del martes, y la libreta",
        cam=[V(f_m1, f_m1, 4, 46, margen=.06), V(f_m1, f_m1 + 1, 4, 46, t=t_hilo + .2, dur=1.8, margen=.09),
             V(f_cl, f_lib, c_cl, 53, t=t_lalib - .4, dur=1.1, margen=.065),
             V(f_lib, f_lib, c_lib - 1, 53, t=t_lalib + 1.0, dur=2.6, margen=.07)],
        resaltes=[(t_hilo + .3, t_lalib - .35, lib.caja_de("El Chino se lastimó: ya no va de portero."), .35),
                  (t_lalib + .35, P.dur - .9, lib.caja_de(RENGLON), .45)])
P.rotulo(t_hilo, t_lalib - .25, "El hilo: lo dicho en esta conversación.", "esta conversación", chico=True)
P.rotulo(t_lalib, P.dur - 1.2, "La libreta es lo que se sabe en todas.", "en todas", chico=True)
P.guarda()
