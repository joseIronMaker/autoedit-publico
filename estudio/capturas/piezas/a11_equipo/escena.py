"""a11 · Un equipo: un segundo agente no es más inteligencia, es otro contexto.

Capturas reales (la corrida de `11_equipo.py` y el código del lector) y UN dibujo: Capi encargándole el chat a un lector, que no
se puede fotografiar. La corrida viene justo después del dibujo y dice lo mismo con sus cifras (464 y 2516).

    PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a11_equipo/escena.py
"""
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from clase import Clase  # noqa: E402
from edl import VP  # noqa: E402

P = Clase(AQUI, "a11", 11, "Un equipo")
T = P.T

corre = P.term("corre", AQUI / "cast/01_corre.cast")
cod = P.term("codigo", AQUI / "cast/02_codigo.cast")
CORRE = "terminal · python lecciones/11_equipo.py"
DOS = "terminal · la misma pregunta, de las dos formas"
ARCH = "terminal · lecciones/11_equipo.py"

# Los renglones de la corrida, por su texto (las cifras son las de ESTA grabación: las que dice la voz).
f120, _ = corre.busca("120 datos/chat_grupo.txt")
f_q, _ = corre.busca("» Revisa el chat: ¿quién avisó que llega tarde")
f_solo, _ = corre.busca("CAPI SOLO")
f_ctx, _ = corre.busca("su contexto llegó a 2674 tokens")
f_g1, _ = corre.busca("gasto total: 3404 tokens")
f_lec, _ = corre.busca("CAPI CON UN LECTOR")
f_c1, _ = corre.busca("contexto de Capi:    464 tokens")
f_c2, _ = corre.busca("contexto del lector: 2516 tokens")
f_g2, _ = corre.busca("gasto total: 4492 tokens")
F_ULT = max(i for i, l in enumerate(corre._pantalla()) if l.strip())      # la última fila impresa (el indicador del final)
C_SOLO = P.aparece(corre, "De confirmados vamos diez") + .2               # CAPI SOLO ya contestó; la segunda forma aún no corre
C_LEC = P.aparece(corre, "CAPI CON UN LECTOR")
assert C_SOLO < C_LEC
F_SOLO = max(i for i, l in enumerate(corre._pantalla(C_SOLO)) if l.strip()) + 1    # hasta dónde hay texto en ese momento (y el cursor)


def enc(cap, ult, f0, f1, c0, c1, margen=.06, **k):
    """Clave de cámara sobre esas filas y columnas, sin enseñar el vacío de la terminal: si lo impreso (filas 0..ult) cabe
    entero a lo alto, queda centrado en la ventana; si no, la cámara va a lo encuadrado sin salirse de lo impreso."""
    v = cap.vista(f0, f1, c0, c1, margen=margen, libre=True, **k)
    alto, total = v["w"] * VP[3] / VP[2], (ult + 1) * cap.celda["h"]
    v["cy"] = round(total / 2 if alto >= total else min(max(v["cy"], alto * .46), total - alto * .46), 1)
    return v


def de(f0, f1, c0=0, c1=54, ult=F_ULT, **k):
    return enc(corre, ult, f0, f1, c0, c1, **k)


def arriba(f0, f1, c0, c1, ancla, **k):
    """Mientras está el titular: lo encuadrado queda en el tercio de arriba de la ventana."""
    return corre.vista(f0, f1, c0, c1, ancla=ancla, libre=True, **k)


def codigo(f0, f1, c0=5, c1=63, **k):
    return enc(cod, 15, f0, f1, c0, c1, **k)


pal = lambda i, ac=0: [round(T.W[i]["s"], 3), T.W[i]["w"], ac]

# ------------------------------------------------------------------ 1 · la primera forma: Capi lee los 120 mensajes
t_preg, t_120, t_chat, t2 = T("una pregunta").s, T("ciento veinte mensajes").s, T("del chat del grupo").s, T("su contexto se fue").s
t_2700, t_todo, t_est, t_seg = T("dos mil setecientos").s, T("todo eso se queda").s - .2, T("estorbando").s - .15, T("segunda forma").s
_, c_llego = corre.busca("llegó a 2674 tokens")
_, c_de = corre.busca("de Capi:")
assert corre.busca("del lector:")[1] == c_de
CERCA = de(f_ctx, f_ctx, c_llego - .5, 33.7, ult=F_SOLO, margen=0)       # «llegó a 2674 tokens», llenando el ancho
P.plano(0, t_seg, corre, tmap=[(0, C_SOLO)], etiqueta=CORRE,
        cam=[arriba(f120, f120, 0, 8, .2, margen=.14),             # cuadro 0: el «120», llenando el ancho
             arriba(0, f_q + 1, 0, 50, .3, t=.1, dur=1.4),         # se abre: la orden, su 120 y la pregunta
             arriba(0, f120, 0, 32, .24, t=1.1, dur=1.3),          # ya está en el 120 cuando la voz lo dice
             arriba(f120, f120, 0, 24, .24, t=1.8, dur=2.6, margen=.05),          # y sigue acercándose, sin pararse
             de(f_solo, f_g1, 0, 34, ult=F_SOLO, t=t2 - .4, dur=1.2, margen=.04),
             de(f120, f_g1, 0, 42, ult=F_SOLO, t=t_todo - .2, dur=1.4), dict(CERCA, t=t_est - .3, dur=3.4)],
        resaltes=[(t_preg, t_120 - .75, corre.renglon("» Revisa el chat", filas=2), .3),
                  (t_120, t_chat - .05, corre.caja_de("120"), .45),
                  (t_chat, t2 - .5, corre.renglon("120 datos/chat_grupo.txt"), .4),
                  (t2 + .15, t_2700 - .1, corre.renglon("su contexto llegó a", c0=2), .35),
                  (t_2700, t_todo - .2, corre.caja_de("2674 tokens"), .5),
                  (t_todo + .1, t_est - .25, corre.renglon("120 datos/chat_grupo.txt"), .28),     # «todo eso»: los 120 mensajes…
                  (t_todo + .25, t_est - .25, corre.caja_de("2674 tokens"), .28),                # …siguen en su contexto
                  (t_est, t_seg - .25, corre.caja_de("2674 tokens"), .5)])
P.grafico(0, t2 - .05, "titular", y=1096, tam=104, velo=500,
          lineas=[[pal(0), pal(1)], [pal(2), pal(3)], [[round(t_120, 3), "120", 1], pal(10)]])
P.rotulo(t2, t_todo - .25, "Su contexto: casi 2,700 tokens", "casi 2,700 tokens")
P.rotulo(t_todo, t_seg - .3, "Y ahí se queda, estorbando.", "estorbando")
P.acento(t_2700, "dato")

# ------------------------------------------------------------------ 2 · la segunda forma, dibujada (no hay nada que fotografiar)
t_capi, t_enc, t_otro, t_ell = T("capi ya no lee").s, T("se lo encarga").s, T("otro agente").s, T("el lector abre").s
t_lee, t_reg, t_rafa, t_ahora = T("lee los ciento veinte").s, T("regresa una sola").s - .15, T("toño llegan tarde").s - .45, T("ahora el contexto").s
# Debajo del dibujo la terminal sigue donde estaba (el corte suena al entrar el dibujo), y cambia antes de que el dibujo se vaya.
P.plano(t_seg, t_ahora - .3, corre, tmap=[(t_seg, C_SOLO)], etiqueta=CORRE, cam=[CERCA])
# Lo que el dibujo dice es lo que la corrida y el código dicen:
corre.busca("¿quién avisó que llega tarde")
corre.busca("Avisaron Rafa"), corre.busca("Toño")
cod.busca("def pregunta_al_lector(duda"), cod.busca("Pásale la duda")
corre.busca("120 datos/chat_grupo.txt"), corre.busca("464 tokens"), corre.busca("2516 tokens")
P.grafico(t_seg, t_ahora + .1, "ciclo", etiqueta="dibujo · Capi le encarga el chat a un lector",
          quien="EL GRUPO", pregunta="¿Quién avisó que llega tarde?",
          t_pregunta=round(t_seg + .1, 3), t_modelo=round(t_seg + .45, 3), t_programa=round(t_enc + .15, 3),
          izq=["CAPI", "encarga"], der=["LECTOR", "lee el chat"], arriba="encarga", abajo="resume",
          pasos=[[round(t_capi - .35, 3), "baja", "¿quién llega tarde?"],
                 [round(t_otro - .45, 3), "pide", "la duda"],
                 [round(t_rafa - .2, 3), "recibe", "Rafa y Toño llegan tarde"]],
          notas=[[round(t_lee + .3, 3), round(t_rafa + .1, 3), "der", "120 mensajes"],
                 [round(t_rafa + .75, 3), round(t_ahora + .1, 3), "der", "2,516 tokens: se tiran"],
                 [round(t_rafa + 1.25, 3), round(t_ahora + .1, 3), "izq", "464 tokens"]])
P.rotulo(t_capi, t_enc - .25, "Capi ya no lee el chat.", "ya no lee")
P.rotulo(t_enc, t_ell - .25, "Se lo encarga a un lector.", "un lector")
P.rotulo(t_ell, t_reg - .25, "El lector abre el chat.", "abre el chat")
P.rotulo(t_reg, t_ahora - .3, "Y regresa una sola línea.", "una sola línea")

# ------------------------------------------------------------------ 3 · la corrida dice lo mismo: 464 y 2516
t_nollega, t_500, t_eldel, t_2500 = T("no llega a quinientos").s, T("quinientos tokens").s, T("el del lector").s, T("dos mil quinientos").s
t_pero, t_eso, t_fij = T("pero ese se").s, T("eso es un sistema").s, T("fíjate en lo").s - .25
P.plano(t_ahora - .3, t_fij, corre, tmap=[(t_ahora - .3, C_LEC + .1)], etiqueta=CORRE,
        cam=[de(f_lec, f_g2, 0, 38), de(f_c1, f_c2, 0, 34, t=t_ahora + .35, dur=1.3, margen=.05),
             de(f_c2, f_c2, c_de - .5, 34.5, t=t_pero - .25, dur=1.5, margen=0),          # «ese»: «del lector: 2516 tokens»
             de(f_lec, f_g2, 0, 36, t=t_eso - .3, dur=1.3), de(f_lec, f_c2, 0, 27, t=t_eso + 1.1, dur=2.2, margen=.08)],
        resaltes=[(t_ahora + .45, t_500 - .1, corre.renglon("contexto de Capi:", c0=2), .35),
                  (t_500, t_eldel - .2, corre.caja_de("464 tokens"), .5),
                  (t_eldel + .2, t_2500 - .1, corre.renglon("contexto del lector:", c0=2), .35),
                  (t_2500, t_pero - .2, corre.caja_de("2516 tokens"), .5),
                  (t_pero + .3, t_eso - .3, corre.caja_de("2516 tokens"), .5),
                  (t_eso + .3, t_fij - .15, corre.caja_de("CAPI CON UN LECTOR"), .4)])
P.rotulo(t_nollega, t_eldel - .25, "Capi: no llega a 500 tokens", "no llega a 500")
P.rotulo(t_eldel, t_pero - .25, "El lector: más de 2,500", "más de 2,500")
P.rotulo(t_pero, t_eso - .25, "Y ese se tira cuando termina.", "se tira")
P.rotulo(t_eso, t_fij - .25, "Eso es un sistema multiagente.", "sistema multiagente")
P.acento(t_500, "dato")

# ------------------------------------------------------------------ 4 · el código: el lector y su herramienta
t_noson, t_mismo, t_ctxs = T("no son dos inteligencias").s, T("es el mismo modelo").s, T("con dos contextos").s
t_para, t_herr, t_manda, t_recibe = T("para capi el lector").s, T("una herramienta más").s, T("le manda una duda").s, T("recibe una respuesta").s
t_vale, t_mete, t_desp = T("cuándo vale la pena").s, T("mete mucha información").s, T("que después ya").s
t_leer, t_buscar, t_revisar, t_ycu = T("leer un chat").s, T("buscar en documentos").s, T("revisar un archivo").s, T("y cuándo no").s
a, e, _f = cod.orden("ver lecciones/11_equipo.py")
r_lec, _ = cod.busca("lector = create_agent(")
r_mod, _ = cod.busca("modelo(), [chat_del_grupo],")
r_sp, c_sp = cod.busca('system_prompt="Lees el chat del grupo')
r_tool, _ = cod.busca("@tool")
r_def, c_def = cod.busca("pregunta_al_lector(duda: str) -> str:")
r_doc, c_pas = cod.busca("Pásale la duda")
r_doc2, c_con = cod.busca("contesta en una línea.")
r_inv, c_inv = cod.busca('invoke({"messages": [("user", duda)]})')
r_ret, _ = cod.busca('return final["messages"][-1].text')
assert (r_sp + 1, r_doc2) == (cod.busca('"duda en una línea, solo con lo que encontraste.")')[0], r_doc + 1)
P.plano(t_fij, t_ycu, cod, tmap=[(t_fij, a - .05), (t_fij + .85, e + .02), (t_fij + 1.0, cod.dur)], teclas=cod.teclas("ver lecciones/11_equipo.py"),
        etiqueta=ARCH,
        cam=[cod.vista(0, 0, 9, 43, libre=True),                                                         # la orden, tecleándose
             codigo(r_lec, r_sp + 1, 5, 43, t=t_fij + .85, dur=1.1),                                    # el lector: create_agent(…)
             codigo(r_lec, r_mod, 5, 27, t=t_mismo - .5, dur=1.2, margen=.08),                          # modelo(), enorme
             codigo(r_sp, r_sp + 1, 9, 47, t=t_ctxs - .4, dur=1.1), codigo(r_sp, r_sp + 1, 25, 63, t=t_ctxs + .8, dur=1.5),   # su prompt, leído
             codigo(r_tool, r_doc2, 5, 46, t=t_para - .4, dur=1.3, margen=.04),                         # la herramienta
             codigo(r_def, r_doc2, c_con, 46, t=t_manda - .35, dur=1.2, margen=.1),                     # (duda: str) y «contesta en una línea»
             codigo(r_inv, r_ret, 9, 45, t=t_vale - .3, dur=1.6),                                       # lo que regresa: solo el último mensaje
             codigo(r_lec, r_doc2, 9, 46, t=t_leer - .4, dur=1.1), codigo(r_lec, r_mod, 9, 37, t=t_buscar + .1, dur=3.2, margen=.08)],
        resaltes=[(t_noson + .15, t_mismo - .25, cod.caja_de("lector = create_agent("), .35),
                  (t_mismo + .25, t_ctxs - .2, cod.caja_de("modelo()"), .5),
                  (t_ctxs + .15, t_para - .25, cod.renglon('system_prompt="Lees', filas=2, c0=c_sp), .3),
                  (t_para + .7, t_herr - .1, cod.caja_de("pregunta_al_lector"), .4),
                  (t_herr, t_manda - .2, cod.caja_de("@tool"), .5),
                  (t_manda + .15, t_recibe - .2, cod.caja_de("duda: str"), .5),
                  (t_recibe, t_vale - .3, cod.caja_de("contesta en una línea."), .5),
                  (t_mete, t_desp - .1, cod.caja_de("final = lector.invoke("), .4),
                  (t_desp + .1, t_leer - .2, cod.caja_de('final["messages"][-1].text'), .5),
                  (t_leer, t_buscar + .3, cod.caja_de("Busca algo en el chat del grupo."), .28),
                  (t_leer + .12, t_ycu - .2, cod.caja_de("[chat_del_grupo]"), .28)])      # la herramienta del lector: leer
P.rotulo(t_noson, t_mismo - .25, "No son dos inteligencias discutiendo.", "discutiendo", chico=True)
P.rotulo(t_mismo, t_ctxs - .25, "Es el mismo modelo, dos veces.", "el mismo modelo")
P.rotulo(t_ctxs, t_para - .25, "Con dos contextos separados.", "separados")
P.rotulo(t_para, t_manda - .25, "Para Capi, es una herramienta más.", "una herramienta más", chico=True)
P.rotulo(t_manda, t_vale - .25, "Manda una duda; recibe una respuesta corta.", "respuesta corta", chico=True)
P.rotulo(t_vale, t_mete - .25, "¿Cuándo vale la pena?", "vale la pena")
P.rotulo(t_mete, t_leer - .25, "Mucha información que después no sirve.", "después no sirve", chico=True)
P.rotulo(t_leer, t_buscar - .25, "Leer un chat.", "chat")
P.rotulo(t_buscar, t_revisar - .25, "Buscar en documentos.", "documentos")
P.rotulo(t_revisar, t_ycu - .25, "Revisar un archivo largo.", "archivo largo")

# ------------------------------------------------------------------ 5 · ¿y cuándo no? El gasto total
t_mira, t_gasto, t_con, t_nomenos, t_yel = T("mira el gasto").s, T("gasto total").s, T("con dos agentes").s, T("no menos").s, T("y el lector no sabe").s
P.plano(t_ycu, t_yel, corre, tmap=[(t_ycu, corre.dur)], etiqueta=DOS,
        cam=[de(f_solo, f_g2, 0, 54, margen=.04), de(f_solo, f_g2, 0, 40, t=t_ycu + .1, dur=1.3),
             de(f_g1, f_g2, 0, 28, t=t_mira - .35, dur=1.2), de(f_g1, f_g2, 0, 26, t=t_con, dur=3.2, margen=.05)],
        resaltes=[(t_gasto, t_con - .15, corre.caja_de("gasto total: 3404 tokens"), .28),
                  (t_gasto + .15, t_con - .15, corre.caja_de("gasto total: 4492 tokens"), .28),
                  (t_con + .2, t_nomenos - .15, corre.caja_de("4492 tokens"), .5),
                  (t_nomenos, t_yel - .2, corre.caja_de("3404 tokens"), .28), (t_nomenos, t_yel - .2, corre.caja_de("4492 tokens"), .28)])
P.rotulo(t_ycu + .2, t_mira - .25, "¿Y cuándo no? Casi siempre.", "Casi siempre.")
P.rotulo(t_con, t_yel - .25, "Con dos agentes: más tokens, no menos.", "más tokens", chico=True)
P.acento(t_gasto + .1, "dato")

# ------------------------------------------------------------------ 6 · lo que el lector sabe: solo el encargo
t_nosabe, t_solo, t_escr, t_un = T("no sabe nada").s, T("solo lo que le").s, T("le escriban en").s, T("un segundo agente").s
P.plano(t_yel, t_un, cod, tmap=[(t_yel, cod.dur)], etiqueta=ARCH,
        cam=[codigo(r_def, r_inv, 9, 63, margen=.03), codigo(r_inv, r_inv, c_inv, 63, t=t_yel + .1, dur=1.1, margen=.05),   # lo único que recibe
             codigo(r_doc, r_doc2, 9, 60, t=t_solo - .4, dur=1.2, margen=.03),                                          # la descripción, entera
             codigo(r_doc, r_doc, c_pas - 16, c_pas + 15, t=t_escr + .1, dur=2.2)],                                     # «Pásale la duda»
        resaltes=[(t_nosabe, t_solo - .3, cod.caja_de('{"messages": [("user", duda)]}'), .5),
                  (t_escr - .2, t_un - .2, cod.caja_de("Pásale la duda"), .28), (t_escr - .05, t_escr + .75, cod.caja_de("completa;"), .28)])   # se apaga antes de salir del cuadro
P.rotulo(t_yel + .15, t_solo - .25, "El lector no sabe nada de esa plática.", "no sabe nada", chico=True)
P.rotulo(t_solo, t_un - .25, "Solo lo que le escriban en el encargo.", "en el encargo", chico=True)

# ------------------------------------------------------------------ 7 · el cierre: los dos renglones de contexto
t_te, t_limpio, t_justo = T("te da un contexto").s, T("contexto limpio").s, T("es justo lo que").s - .3
P.plano(t_un, P.dur, corre, tmap=[(t_un, corre.dur)], etiqueta=DOS,
        cam=[de(f_solo, f_g2, 0, 44), de(f_lec, f_g2, 0, 36, t=t_un + .15, dur=2.0),
             de(f_c1, f_c2, 0, 34, t=t_te - .3, dur=1.3, margen=.05), de(f_c1, f_c2, c_de - .5, 34.5, t=t_justo - .2, dur=3.0, margen=0)],
        resaltes=[(t_un + .5, t_te - .25, corre.caja_de("CAPI CON UN LECTOR"), .3),
                  (t_limpio - .1, t_justo - .1, corre.renglon("contexto de Capi:", c0=2), .4),
                  (t_justo, P.dur - .9, corre.caja_de("464 tokens"), .5)])
P.rotulo(t_un, t_te - .25, "No te da más inteligencia.", "más inteligencia")
P.rotulo(t_te + .1, P.dur - 1.2, "Un contexto limpio.", "limpio")
P.acento(t_limpio + .1, "ok")
P.guarda()
