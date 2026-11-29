"""a12 · Trazas: la misma corrida, por dentro.

Todo son capturas: la terminal del curso (la corrida y los dos renglones que la graban) y cuatro fotos de Langfuse
corriendo en esta misma computadora (el árbol de la traza, su línea de tiempo, una llamada al modelo y la lista).
Las fotos son páginas densas y claras: la cámara va siempre a la zona que la voz nombra, y el resalte apaga lo demás.

    PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a12_trazas/escena.py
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

P = Clase(AQUI, "a12", 12, "Trazas")
T = P.T

cod = P.term("codigo", AQUI / "cast/01_codigo.cast")
corre = P.term("corre", AQUI / "cast/02_corre.cast")
arb = P.imagen("arbol", AQUI / "web/arbol.png")
lin = P.imagen("linea", AQUI / "web/linea.png")
gen = P.imagen("generacion", AQUI / "web/generacion.png")
lis = P.imagen("lista", AQUI / "web/lista.png")
BLANCO = "#ffffff"
E_ARB = "Langfuse (local) · la traza de esa corrida"
E_TERM = "terminal · python lecciones/12_trazas.py"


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


JA = json.loads((AQUI / "web/arbol.json").read_text(encoding="utf-8"))["cajas"]
# El árbol: cada paso son dos renglones (nombre y tiempo). Los nombres vienen del .json; el bloque se cierra con su tiempo.
y_chat, y_qv, y_clima, y_arma = JA["ChatGoogleGenerativeAI"][1], JA["quienes_van"][1], JA["clima"][1], JA["arma_equipos"][1]
PASO = y_clima - y_qv - 56                                        # alto de un renglón con tiempo (quienes_van no lo trae)
A_T = tinta("arbol", 120, 185, 225, 226)                           # cabecera: 11.15s
A_C = tinta("arbol", 230, 185, 345, 226)                           # $0.004
A_K = tinta("arbol", 350, 185, 510, 226)                           # 2k tokens
A_RAIZ = tinta("arbol", 110, 356, 330, 440)                        # LangGraph · 11.15s
A_M1 = tinta("arbol", 160, y_chat - 104, 600, y_chat + 76)         # model 2.46s · ChatGoogleGenerativeAI 2.45s
A_T1 = tinta("arbol", 160, y_qv - 104, 600, y_qv + 34)             # tools 0.00s · quienes_van
A_T2 = tinta("arbol", 160, y_clima - 104, 600, y_clima + 76)       # tools 0.35s · clima 0.35s
A_M2 = tinta("arbol", 160, y_clima + 88, 600, y_clima + 268)       # model 3.47s · ChatGoogleGenerativeAI 3.47s
A_T3 = tinta("arbol", 160, y_arma - 104, 600, y_arma + 76)         # tools 0.02s · arma_equipos 0.02s
A_M3 = tinta("arbol", 160, y_arma + 88, 600, y_arma + 268)         # model 4.83s · ChatGoogleGenerativeAI 4.83s
A_035 = tinta("arbol", 200, y_clima - 56, 300, y_clima - 24)       # el 0.35s de las dos herramientas
A_QV, A_CL, A_AR = tuple(JA["quienes_van"]), tuple(JA["clima"]), tuple(JA["arma_equipos"])
ARBOL = une(A_RAIZ, A_M3)                                          # el árbol completo
TX0, TX1 = 104, 716                                                # la franja del árbol que tiene letra (lo demás es blanco)


def arbol(y0, y1, x0=TX0, x1=TX1, **k):
    return arb.vista(caja=(x0, y0, x1, y1), **{"margen": .02, **k})


# ------------------------------------------------------------------ 1 · la cifra, y el árbol debajo
t_once, t_que, t_print = T("once segundos").s, T("en qué se le").s, T("con un print").s
P.plano(0, t_print, arb, etiqueta="Langfuse (local) · la traza de una corrida de Capi", fondo=BLANCO,
        cam=[arb.vista(caja=une(A_T, A_C), margen=.14, ancla=.13), arbol(150, 640, t=.1, dur=1.4, ancla=.3),      # la cifra, y abre
             arbol(330, 800, t=1.25, dur=2.1, ancla=.3), arbol(980, 1560, t=t_que - .1, dur=2.0)],                 # y baja por el árbol sin parar
        resaltes=[(t_once - .15, t_once + .85, A_T, .55), (t_once + .75, t_que - .1, tinta("arbol", 160, 404, 270, 440), .55)])     # 11.15s, dos veces
pal = lambda i, ac=0: [round(T.W[i]["s"], 3), T.W[i]["w"], ac]
P.grafico(0, t_que - .1, "titular", y=1096, tam=104, velo=500,
          lineas=[[pal(0), pal(1)], [pal(2), pal(3, 1)], [pal(4, 1)]])
P.rotulo(t_que, t_print - .25, "¿En qué se le fueron?", "se le fueron")
P.acento(t_once, "dato")

# ------------------------------------------------------------------ 2 · con un print: solo la respuesta
t_agente, t_cuantas, t_herr, t_sino, t_unico, t_final, t_grabar = (T("un agente decide").s, T("cuántas vueltas").s, T("qué herramientas pide").s,
                                                                    T("si no lo grabas").s, T("lo único que ves").s, T("la respuesta final").s,
                                                                    T("grabar eso se llama").s)
a, e, _ = corre.orden("python lecciones/12_trazas.py")
a2, e2, _ = corre.orden("Arma los equipos")
c_resp, c_traza = P.aparece(corre, "Para el jueves"), P.aparece(corre, "traza:")
fr, _ = corre.busca("Para el jueves")
fe, _ = corre.busca("Equipo dos")
ft, _ = corre.busca("traza:")
RESP = corre.caja(fr, 0, fe, 54)
P.plano(t_print, t_grabar, corre, etiqueta=E_TERM,
        tmap=[(t_print, a - .1), (t_print + 1.0, e + .1), (t_print + 1.1, a2 - .1), (t_print + 2.2, e2 + .05),
              (t_print + 2.3, c_resp - .03), (t_print + 2.4, (c_resp + c_traza) / 2)],                # la respuesta, sin el renglón «traza:»
        teclas=corre.teclas("python lecciones/12_trazas.py") + corre.teclas("Arma los equipos"),
        cam=[corre.vista(0, 1, 0, 40, libre=True), corre.vista(0, 2, 0, 50, t=t_print + 1.0, dur=1.0, libre=True),
             corre.vista(fr - 1, fe, 0, 46, t=t_print + 2.2, dur=.8, libre=True),
             corre.vista(fr, fr + 1, 0, 40, t=t_agente + .45, dur=1.2, libre=True),                     # se recorre lo único que hay: la respuesta
             corre.vista(fe - 2, fe, 0, 44, t=t_herr - .3, dur=1.4, libre=True),
             corre.vista(fr - 1, fe, 0, 54, t=t_sino - .2, dur=1.0, margen=.04, libre=True),            # un momento entera, para ubicar
             corre.vista(fr, fe, 0, 44, t=t_unico + .25, dur=1.5, libre=True)],
        resaltes=[(t_unico, t_grabar - .15, RESP, .4)])
P.rotulo(t_print + .15, t_agente - .25, "Con un print no lo vas a saber.", "print", chico=True)
P.rotulo(t_cuantas, t_sino - .25, "¿Cuántas vueltas? ¿Qué herramientas?", "¿Qué herramientas?", chico=True)
P.rotulo(t_unico, t_grabar - .3, "Solo ves la respuesta final.", "respuesta final")

# ------------------------------------------------------------------ 3 · trazar: dos renglones
t_dos, t_creas, t_pasas, t_llamas, t_ahora = T("y aquí son dos").s, T("creas un vigilante").s, T("y se lo pasas").s, T("cuando lo llamas").s, T("ahora mira la misma").s
ca, ce, _ = cod.orden("ver lecciones/12_trazas.py")
fv, cv = cod.busca("vigilante = CallbackHandler()")
fc, cc = cod.busca('{"callbacks": [vigilante],')
assert fc - fv == 3
R_VIG, R_CB = cod.caja_de("vigilante = CallbackHandler()"), cod.caja_de('{"callbacks": [vigilante],')
P.plano(t_grabar, t_ahora, cod, etiqueta="terminal · lecciones/12_trazas.py",
        tmap=[(t_grabar, ca - .1), (t_grabar + 1.0, ce + .02), (t_grabar + 1.08, cod.dur)], teclas=cod.teclas("ver lecciones/12_trazas.py"),
        cam=[cod.vista(0, 1, 0, 42, libre=True), cod.vista(fv, fv + 5, 0, 58, t=t_grabar + .95, dur=1.0, margen=.04, libre=True),
             cod.vista(fv, fc, 1, 46, t=t_dos + .1, dur=1.2, libre=True),
             cod.vista(fv, fv + 1, 1, 36, t=t_creas - .35, dur=1.0, libre=True),
             cod.vista(fv + 1, fc, 3, 46, t=t_pasas - .3, dur=1.2, libre=True)],
        resaltes=[(t_dos + .35, t_creas - .4, R_VIG, .3), (t_dos + .6, t_creas - .4, R_CB, .3),
                  (t_creas, t_pasas - .35, R_VIG, .45), (t_pasas + .35, t_llamas - .1, R_CB, .45),
                  (t_llamas, t_ahora - .15, cod.caja_de("capi.invoke("), .45)])
P.rotulo(t_grabar + .1, t_dos - .25, "Grabar eso se llama trazar.", "trazar")
P.rotulo(t_dos, t_creas - .25, "Aquí son dos renglones.", "dos renglones")
P.rotulo(t_creas, t_pasas - .25, "Uno: creas un vigilante.", "vigilante")
P.rotulo(t_pasas, t_ahora - .25, "Dos: se lo pasas al agente.", "se lo pasas")

# ------------------------------------------------------------------ 4 · la misma corrida deja una dirección…
t_esto, t_cada = T("esto es una traza").s, T("cada renglón es un").s
P.plano(t_ahora, t_esto, corre, tmap=[(t_ahora, corre.dur)], etiqueta=E_TERM,
        cam=[corre.vista(fe - 1, ft + 1, 0, 54, margen=.04, libre=True), corre.vista(ft, ft + 1, 0, 41, t=t_ahora + .25, dur=1.1, libre=True)],
        resaltes=[(t_ahora + .6, t_esto - .1, corre.renglon("traza:", filas=2), .4)])
P.rotulo(t_ahora + .1, t_esto - .25, "La misma corrida, por dentro.", "por dentro")

# ------------------------------------------------------------------ 5 · …y esto es la traza: cada renglón, un paso
t_prim, t_lista, t_clima, t_mismo, t_lasdos, t_menos = (T("primera llamada al modelo").s, T("la lista y").s, T("el clima al mismo").s, T("al mismo tiempo").s,
                                                         T("las dos herramientas").s, T("menos de medio segundo").s)
t_seg, t_equipos, t_terc, t_ahi = T("segunda llamada").s, T("pidió los equipos").s, T("tercera redactó").s, T("y ahí está la").s
P.plano(t_esto, t_ahi, arb, etiqueta=E_ARB, fondo=BLANCO, corte="funde",
        cam=[arbol(250, 1560, x0=96, x1=978), arbol(350, 1000, t=t_esto + .15, dur=1.3),
             arbol(900, 1560, t=t_cada - .2, dur=1.9),                                        # baja por todos los pasos
             arbol(A_M1[1] - 110, A_M1[3] + 190, t=t_prim - .4, dur=.9),
             arbol(A_T1[1] - 60, A_T2[3] + 60, t=t_lista - .45, dur=.9),
             arbol(A_T1[1] - 20, A_T2[3] + 20, x0=150, x1=600, t=t_menos - .3, dur=1.2),
             arbol(A_M2[1] - 60, A_T3[3] + 60, t=t_seg - .3, dur=.9),
             arbol(A_M3[1] - 250, A_M3[3] + 130, t=t_terc - .3, dur=.9)],
        resaltes=[(t_esto + .5, t_prim - .3, ARBOL, .55),
                  (t_prim, t_lista - .3, A_M1, .6),
                  (t_lista, t_clima - .05, A_T1, .6), (t_clima, t_mismo + .1, A_T2, .6), (t_mismo + .15, t_menos - .1, une(A_T1, A_T2), .6),
                  (t_menos, t_seg - .25, A_035, .6),
                  (t_seg, t_equipos - .1, A_M2, .6), (t_equipos, t_terc - .15, A_T3, .6),
                  (t_terc, t_ahi - .15, A_M3, .6)])
P.rotulo(t_esto + .1, t_cada - .25, "Esto es una traza.", "traza")
P.rotulo(t_cada, t_prim - .25, "Cada renglón es un paso.", "un paso")
P.rotulo(t_prim, t_lasdos - .25, "1 · pide la lista y el clima", "la lista y el clima")
P.rotulo(t_lasdos, t_seg - .25, "Las dos herramientas: 0.35 s", "0.35 s")
P.rotulo(t_seg, t_terc - .25, "2 · pide los equipos", "los equipos")
P.rotulo(t_terc, t_ahi - .25, "3 · redacta la respuesta", "la respuesta")
P.acento(T("medio segundo").s, "dato")

# ------------------------------------------------------------------ 6 · la respuesta a la pregunta: la línea de tiempo
t_de, t_casi, t_las, t_quien = T("de once segundos").s, T("casi todos fueron").s, T("las herramientas no llegaron").s, T("quien hubiera querido").s
FILA = 52                                                          # cada barra de la línea de tiempo ocupa 52 px
L_RAIZ = tinta("linea", 122, 424, 380, 458)                        # 11.15s $0.004078, escrito dentro de la barra
y_m1 = tinta("linea", 320, 470, 530, 512)[1] - 6                   # la primera barra de «model»
L_M1 = tinta("linea", 122, y_m1, 540, y_m1 + 2 * FILA - 8)
L_M2 = tinta("linea", 330, y_m1 + 6 * FILA, 830, y_m1 + 8 * FILA - 8)
L_M3 = tinta("linea", 390, y_m1 + 10 * FILA, 976, y_m1 + 12 * FILA - 8)
L_H12 = tinta("linea", 300, y_m1 + 2 * FILA, 450, y_m1 + 6 * FILA - 8)       # 2ms, 0ms, 353ms, 351ms
L_H3 = tinta("linea", 520, y_m1 + 8 * FILA, 624, y_m1 + 10 * FILA - 8)       # 22ms, 20ms
P.plano(t_ahi, t_quien, lin, etiqueta="Langfuse (local) · la traza, en línea de tiempo", fondo=BLANCO,
        cam=[lin.vista(caja=(96, 400, 978, 1096), margen=.02), lin.vista(caja=(100, 400, 720, 800), margen=.02, t=t_ahi + .3, dur=1.6),
             lin.vista(caja=(100, L_M1[1] - 30, 840, L_M3[3] + 30), margen=.02, t=t_casi - .45, dur=1.0),
             lin.vista(caja=(250, L_M1[1] - 30, 990, L_M3[3] + 30), margen=.02, t=t_casi + .7, dur=.9),          # la tercera barra llega al final
             lin.vista(caja=(250, L_H12[1] - 60, 700, L_H3[3] + 60), margen=.02, t=t_las - .25, dur=1.1)],
        resaltes=[(t_de, t_casi - .2, L_RAIZ, .55),
                  (t_casi, t_casi + .62, L_M1, .6), (t_casi + .55, t_casi + 1.2, L_M2, .6), (t_casi + 1.1, t_las - .25, L_M3, .6),
                  (t_las + .2, T("no llegaron a medio").s + .5, L_H12, .6), (T("no llegaron a medio").s + .55, t_quien - .2, L_H3, .6)])
P.rotulo(t_ahi + .1, t_de - .25, "Ahí está la respuesta.", "la respuesta")
P.rotulo(t_casi - .1, t_las - .25, "Casi todo: el modelo pensando.", "el modelo")
P.rotulo(t_las, t_quien - .25, "Las herramientas: milisegundos.", "milisegundos", chico=True)
P.acento(T("el modelo pensando").s, "dato")

# ------------------------------------------------------------------ 7 · optimizar tu código no era el camino
t_opt, t_perd, t_guarda = T("optimizando su código").s, T("habría perdido").s, T("cada paso guarda además").s
P.plano(t_quien, t_guarda, arb, etiqueta=E_ARB, fondo=BLANCO,
        cam=[arbol(A_T1[1] - 40, A_T3[3] + 20), arbol(A_T1[1] + 30, A_T3[3] + 50, x0=120, x1=700, t=t_quien + .2, dur=4.0)],
        resaltes=[(t_quien + .25, t_opt - .1, A_T1, .6), (t_opt, t_perd - .1, A_T2, .6), (t_perd, t_guarda - .2, A_T3, .6)])
P.rotulo(t_quien + .2, t_guarda - .25, "Optimizar tu código: tiempo perdido.", "tiempo perdido", chico=True)
P.acento(t_perd, "rechazo")

# ------------------------------------------------------------------ 8 · cada paso guarda qué entró, qué salió, tokens y costo
t_entro, t_salio, t_pal, t_tok, t_costo, t_toda = (T("qué entró").s, T("qué salió").s, T("palabra por palabra").s, T("cuántos tokens usó").s,
                                                    T("y cuánto costó").s, T("toda la respuesta").s)
JG = json.loads((AQUI / "web/generacion.json").read_text(encoding="utf-8"))["cajas"]
G_TIT = tinta("generacion", 1005, 268, 1560, 328)                  # ChatGoogleGenerativeAI (el título del panel)
G_CAB = tinta("generacion", 1365, 344, 1750, 384)                  # 2.45s  $0.001  536 tokens
G_COSTO = tinta("generacion", 1460, 344, 1580, 384)
G_TOK = tinta("generacion", 1585, 344, 1750, 384)
G_SYS = tinta("generacion", 1005, 722, 2310, 876)                  # System + sus dos renglones
G_USER = tinta("generacion", 1005, 922, 1640, 1036)                # User + lo que escribió la persona
G_USER = (G_USER[0], G_USER[1], G_USER[2] + 10, G_USER[3])
G_SYS_TXT = tinta("generacion", 1030, 796, 2310, 876)              # los dos renglones del prompt de sistema
G_ASIS = tinta("generacion", 1005, 1082, 1500, 1520)               # Assistant: 1. quienes_van · 2. clima
assert JG["gemini-3.8-flash"][0] > G_TOK[2]                         # el modelo va a la derecha de los tokens
P.plano(t_guarda, t_toda, gen, etiqueta="Langfuse (local) · la primera llamada al modelo", fondo=BLANCO,
        cam=[gen.vista(caja=(1000, 262, 1700, 1050), margen=.02), gen.vista(caja=(1000, G_SYS[1] - 30, 1680, G_USER[3] + 30), margen=.02, t=t_guarda + .9, dur=1.0),
             gen.vista(caja=(1000, G_ASIS[1] - 30, 1680, G_ASIS[3] + 30), margen=.02, t=t_salio - .3, dur=.9),
             gen.vista(caja=(1020, G_SYS[1] + 50, 1600, G_SYS[3] + 20), margen=.02, t=t_pal - .2, dur=.7),            # el prompt de sistema…
             gen.vista(caja=(1640, G_SYS[1] + 50, 2230, G_SYS[3] + 20), margen=.02, t=t_pal + .5, dur=1.0),           # …leído hasta el final
             gen.vista(caja=G_CAB, margen=.1, t=t_tok - .3, dur=.8)],
        resaltes=[(t_guarda + .25, t_guarda + 1.0, G_TIT, .55),
                  (t_entro + .25, t_salio - .25, G_USER, .6), (t_salio + .1, t_pal - .15, G_ASIS, .6), (t_pal + .05, t_tok + .05, G_SYS_TXT, .55),
                  (t_tok + .2, t_costo - .05, G_TOK, .6), (t_costo + .1, t_toda - .15, G_COSTO, .6)])
P.rotulo(t_entro, t_pal - .25, "Qué entró. Qué salió.", "Qué salió.")
P.rotulo(t_pal, t_tok - .25, "Palabra por palabra.", "palabra")
P.rotulo(t_tok, t_costo - .25, "Esta llamada: 536 tokens", "536 tokens")
P.rotulo(t_costo, t_toda - .25, "Y cuánto costó.", "costó")

# ------------------------------------------------------------------ 9 · de vuelta a la cabecera: toda la respuesta, $0.004
t_cuatro, t_lang = T("cuatro milésimas").s, T("langfuse es de código").s
P.plano(t_toda, t_lang, arb, etiqueta=E_ARB, fondo=BLANCO,
        cam=[arbol(104, 240, x1=880), arb.vista(caja=une(A_T, A_K), margen=.08, t=t_toda + .15, dur=1.0)],
        resaltes=[(t_cuatro - .1, t_lang - .2, A_C, .6)])
P.rotulo(t_toda + .1, t_lang - .25, "Toda la respuesta: $0.004", "$0.004")
P.acento(t_cuatro, "dato")

# ------------------------------------------------------------------ 10 · corre aquí mismo: localhost
t_aqui, t_no, t_cuando = T("y aquí corre en").s, T("las trazas no salieron").s, T("y cuando tu agente").s
P.plano(t_lang, t_cuando, corre, tmap=[(t_lang, corre.dur)], etiqueta=E_TERM,
        cam=[corre.vista(fe - 2, ft + 1, 0, 54, margen=.04, libre=True), corre.vista(ft, ft + 1, 0, 40, t=t_lang + .2, dur=1.2, libre=True),
             corre.vista(ft, ft + 1, 5, 37, t=t_aqui - .2, dur=1.3, libre=True),
             corre.vista(ft, ft + 1, 0, 44, t=t_no - .1, dur=2.2, libre=True)],
        resaltes=[(t_lang + 1.0, t_aqui - .1, corre.caja_de("traza:"), .3),
                  (t_aqui, t_no - .1, corre.caja_de("http://localhost:3000"), .45),
                  (t_no, t_cuando - .15, corre.renglon("traza:", filas=2), .4)])
P.rotulo(t_lang + .1, t_aqui - .25, "Langfuse: código abierto.", "código abierto")
P.rotulo(t_aqui, t_no - .25, "Corre aquí: localhost:3000", "localhost:3000")
P.rotulo(t_no, t_cuando - .25, "Las trazas no salieron de ella.", "no salieron", chico=True)

# ------------------------------------------------------------------ 11 · cuando falle: la lista de trazas
t_adiv, t_abrir, t_sin = T("no vas a adivinar").s, T("vas a abrir la traza").s, T("sin trazas un agente").s
JL = json.loads((AQUI / "web/lista.json").read_text(encoding="utf-8"))["cajas"]
S_TIT = tuple(JL["Tracing"])
y_f1 = tinta("lista", 700, 668, 970, 712)[1]                       # el primer renglón de la tabla
PASO_L = tinta("lista", 700, 726, 970, 770)[1] - y_f1              # y cuánto baja cada renglón
S_FILAS = (700, y_f1 - 12, 1250, y_f1 + 8 * PASO_L + 38)           # los nueve renglones: fecha, tipo, nombre
S_ESTA = tinta("lista", 700, y_f1 + 2 * PASO_L - 8, 1250, y_f1 + 2 * PASO_L + 34)      # la corrida de esta clase (00:50:36)
P.plano(t_cuando, t_sin, lis, etiqueta="Langfuse (local) · todas las trazas guardadas", fondo=BLANCO, corte="funde",
        cam=[lis.vista(caja=(S_TIT[0] - 10, S_TIT[1] - 20, 700, 250), margen=.03), lis.vista(caja=(690, S_FILAS[1] - 80, 1260, S_FILAS[1] + 420), margen=.03, t=t_cuando + .2, dur=1.2),
             lis.vista(caja=(690, S_FILAS[3] - 500, 1260, S_FILAS[3] + 10), margen=.03, t=t_adiv - .5, dur=1.8),
             lis.vista(caja=(690, S_ESTA[1] - 150, 1260, S_ESTA[3] + 150), margen=.03, t=t_abrir - .35, dur=1.0)],
        resaltes=[(t_cuando + 1.3, t_abrir - .3, une(S_FILAS, tinta("lista", 700, 600, 1250, 646)), .55),
                  (t_abrir, t_sin - .15, S_ESTA, .62)])
P.rotulo(t_cuando + .2, t_adiv - .25, "Va a fallar.", "fallar")
P.rotulo(t_adiv, t_abrir - .25, "No vas a adivinar qué pasó.", "adivinar")
P.rotulo(t_abrir, t_sin - .25, "Abres la traza, y lo lees.", "lo lees")
P.acento(T("vas a abrir la traza").e, "ok")

# ------------------------------------------------------------------ 12 · el cierre: el árbol completo
t_caja = T("es una caja negra").s
P.plano(t_sin, P.dur, arb, etiqueta=E_ARB, fondo=BLANCO, corte="funde",
        cam=[arbol(A_RAIZ[1] - 60, A_M1[3] + 200), arbol(A_M2[1] - 200, A_M3[3] + 60, t=t_sin + .1, dur=1.9),      # baja por los pasos…
             arbol(ARBOL[1] - 70, ARBOL[3] + 60, x0=96, x1=900, t=t_sin + 2.0, dur=1.2),                           # …abre al árbol completo…
             arbol(150, 780, t=t_sin + 3.25, dur=1.75, ancla=.45)],                                                # …y cierra donde empezó: 11.15s
        resaltes=[(t_sin + .4, P.dur - .9, ARBOL, .55)])
P.rotulo(t_caja - .2, P.dur - 1.2, "Una caja negra con buena ortografía.", "buena ortografía", chico=True)
print({k: v for k, v in dict(A_T=A_T, A_C=A_C, A_K=A_K, A_RAIZ=A_RAIZ, A_M1=A_M1, A_T1=A_T1, A_T2=A_T2, A_M2=A_M2, A_T3=A_T3, A_M3=A_M3, A_035=A_035,
                             L_RAIZ=L_RAIZ, L_M1=L_M1, L_M2=L_M2, L_M3=L_M3, L_H12=L_H12, L_H3=L_H3, G_TIT=G_TIT, G_CAB=G_CAB, G_COSTO=G_COSTO, G_TOK=G_TOK,
                             G_SYS=G_SYS, G_USER=G_USER, G_ASIS=G_ASIS, S_FILAS=S_FILAS, S_ESTA=S_ESTA).items()}) if "--cajas" in sys.argv else None
P.guarda()
