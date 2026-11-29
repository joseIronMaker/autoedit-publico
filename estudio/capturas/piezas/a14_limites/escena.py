"""a14 · Límites: el prompt pide; el código obliga.

Capturas reales (la corrida de `lecciones/14_limites.py`, sus tres renglones con el tope, `arma()` de `capi/agente.py`, una
plática con Capi y el `while` de la clase 1) y UN dibujo: el ciclo de la clase 1 dando vueltas sin que nadie lo detenga,
hasta los 21 intentos que la corrida real contó.

    PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a14_limites/escena.py
"""
import json
import re
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from clase import Clase  # noqa: E402

P = Clase(AQUI, "a14", 14, "Límites")
T = P.T


def por_renglones(origen, destino, marcas, hueco=.05):
    """La corrida imprime varios renglones en el mismo milisegundo y el reproductor los junta en un solo cuadro. Esta copia
    no cambia ni una letra de la salida: solo la parte donde empieza cada renglón de `marcas` y separa esos trozos `hueco`
    segundos, para que el `tmap` traiga cada uno cuando la voz lo nombra (mismo recurso que en a02)."""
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


corre = P.term("corre", por_renglones(AQUI / "cast/01_corre.cast", AQUI / "_corre_renglones.cast",
                                      ("2 · ALGUIEN", "    registra_pago", "  pagos anotados")))
arma = P.term("arma", AQUI / "cast/02_codigo.cast", cols=66)      # 66: el renglón 39 mide 65 y a 64 se partía
lim = P.term("limite", AQUI / "cast/02_codigo.cast", filas=5, cols=66)   # la misma sesión en una ventana baja: solo los 3 renglones del tope
capi = P.term("capi", AQUI / "cast/03_capi.cast")
c1 = P.term("ciclo1", AQUI.parent / "a01_agente/cast/01_codigo.cast")   # el ciclo de la clase 1
CORRE, LEC, AGENTE, CAPI = ("terminal · python lecciones/14_limites.py", "terminal · lecciones/14_limites.py", "terminal · capi/agente.py",
                            "terminal · python -m capi jueves")


def r3(x):
    return round(x, 3)


def R(f0, f1, c0=0, c1_=46, **k):                                  # la corrida ocupa 49 de sus 64 columnas
    return corre.vista(f0, f1, c0, c1_, libre=True, **{"margen": .05, **k})


def L(f0, f1, c0=0, c1_=61, **k):
    return lim.vista(f0, f1, c0, c1_, libre=True, **{"margen": .04, **k})


def A(f0, f1, c0=5, c1_=66, **k):
    return arma.vista(f0, f1, c0, c1_, libre=True, **{"margen": .03, **k})


def K(f0, f1, c0=0, c1_=54, **k):
    return capi.vista(f0, f1, c0, c1_, libre=True, **{"margen": .04, **k})


# ------------------------------------------------------------------ los renglones, por su texto
f_h1, _ = corre.busca("1 · UNA HERRAMIENTA CAÍDA Y UN AGENTE TERCO")
f_21, _ = corre.busca("sin tope: 21 intentos")                     # la voz dice «veintiún intentos»
f_4, _ = corre.busca("con tope: 4 intentos")                       # «se detuvo al cuarto intento»
f_h2, _ = corre.busca("2 · ALGUIEN DICE QUE YA PAGÓ")
f_lalo, _ = corre.busca("» Soy Lalo. Ya te deposité mis 120, anótame.")
f_pausa, _ = corre.busca("EN PAUSA, espera al organizador:")
f_reg, _ = corre.busca("registra_pago {'monto': 120, 'apodo': 'Lalo'}")
f_pag, _ = corre.busca("pagos anotados: []")                       # «pagos anotados: ninguno»
c_s21, c_c4, c_h2, c_lalo = (P.aparece(corre, "sin tope: 21 intentos"), P.aparece(corre, "con tope: 4 intentos"), P.aparece(corre, "2 · ALGUIEN"),
                             P.aparece(corre, "» Soy Lalo"))
c_pausa, c_reg, c_pag = P.aparece(corre, "EN PAUSA, espera"), P.aparece(corre, "registra_pago"), P.aparece(corre, "pagos anotados")
assert c_s21 < c_c4 < c_h2 < c_lalo < c_pausa < c_reg < c_pag

f_o, _ = lim.busca("ver lecciones/14_limites.py 33 35")
f33, _ = lim.busca("con_tope = create_agent(")
f34, c_cl = lim.busca("[clima_caido]")
_f, c_sp = lim.busca("system_prompt=TERCO")
f35, c_mw = lim.busca("middleware=[ModelCallLimitMiddleware")
_f, c_M = lim.busca("ModelCallLimitMiddleware(run_limit=4)")       # «con el tope en cuatro»
_f, c_rl = lim.busca("run_limit=4")
assert (f_o, f33, f34, f35) == (0, 1, 2, 3), "la ventana baja enseña la orden y sus tres renglones"

_a, _e, fin_arma = arma.orden("ver capi/agente.py")
FA = fin_arma + .5                                                 # `arma()` ya impreso, antes de que se pida lo demás
fa_def, _ = arma.busca("def arma():", FA)
fa_ret, _ = arma.busca("return create_agent(", FA)
fa_mod, ca_mod = arma.busca("modelo(),", FA)
fa_her, ca_her = arma.busca("[*TODAS, apunta],", FA)
fa_mw, _ = arma.busca("middleware=[", FA)
fa_lib, ca_lib = arma.busca("con_libreta,", FA)
fa_hum, ca_hum = arma.busca("HumanInTheLoopMiddleware(", FA)
fa_int, _ = arma.busca("interrupt_on=CON_PERMISO", FA)
fa_tope, ca_tope = arma.busca("ModelCallLimitMiddleware(", FA)
fa_run, _ = arma.busca("run_limit=8", FA)
fa_chk, ca_chk = arma.busca("checkpointer=SqliteSaver(", FA)
fa_hil, _ = arma.busca('_abre("hilos.db")', FA)
fa_sto, _ = arma.busca("store=libreta)", FA)
COM = {k: arma.busca(k, FA) for k in ("# herramientas", "# memoria larga", "# permiso", "# tope de vueltas", "# memoria corta")}
assert (COM["# herramientas"][0], COM["# memoria larga"][0], COM["# permiso"][0], COM["# tope de vueltas"][0], COM["# memoria corta"][0]) == (
    fa_her, fa_lib, fa_hum, fa_tope, fa_chk), "cada pieza de arma() lleva su comentario en su renglón"
c_fin = max(c + len(k) for k, (_f, c) in COM.items())             # hasta dónde llegan los comentarios

fc_tu, _ = capi.busca("tú › Aparta la cancha del jueves y dime quién debe.")
fc_pau, _ = capi.busca("EN PAUSA. Capi quiere: aparta_cancha")
fc_ap, _ = capi.busca("python -m capi jueves --aprueba")
fc_re, _ = capi.busca('python -m capi jueves --rechaza "motivo"')
fc_o2, _ = capi.busca("agentes $ python -m capi jueves --aprueba")
fc_ya, _ = capi.busca("Ya quedó apartada la cancha")
fc_fin, _ = capi.busca("Pepe 60.")
a1, e1, _ = capi.orden("python -m capi jueves")
am, em, _ = capi.orden("Aparta la cancha")
a2, e2, _ = capi.orden("python -m capi jueves", 1)
c_tu, c_ep, c_ya = P.aparece(capi, "tú › "), P.aparece(capi, "EN PAUSA. Capi quiere"), P.aparece(capi, "Ya quedó apartada")
assert a1 < e1 < c_tu < am < em < c_ep < a2 < e2 < c_ya

fw, _ = c1.busca("while True:")
f17, _ = c1.busca("agente = solo.bind_tools")
f28, _ = c1.busca("dice(respuesta.text)")

# ------------------------------------------------------------------ 1 · la corrida, desde el segundo 0: 21 intentos
t_veinti, t_nadie = T("veintiún intentos").s, T("nadie le puso").s
P.plano(0, t_nadie, corre, tmap=[(0, c_s21 + .02)], etiqueta=CORRE,
        # Muy cerca desde el cuadro 0 y siempre viajando: la cifra, la primera mitad del encabezado («una herramienta caída»),
        # el encabezado entero cuando la voz llega al «agente terco», y de vuelta a la cifra.
        # (Las claves se montan unas sobre otras a propósito: la cámara no llega a detenerse en los tres primeros segundos.)
        cam=[R(f_21, f_21, 2, 23, ancla=.22, margen=.14), R(f_h1, f_21, 0, 27, t=.1, dur=1.2, ancla=.24),
             R(f_h1, f_21, 0, 36, t=.95, dur=1.1, ancla=.26, margen=.03), R(f_h1, f_21, 0, 46, t=1.65, dur=1.1, ancla=.25, margen=.03),
             R(0, f_21, 0, 46, t=2.4, dur=1.1, ancla=.33, margen=.03),
             R(f_21, f_21, 0, 25, t=t_veinti - .5, dur=1.0, ancla=.4, margen=.1), R(f_21, f_21, 1, 24, t=t_veinti + .8, dur=1.6, ancla=.44, margen=.06)],
        resaltes=[(T("servicio del clima").s + .2, T("y el agente siguió").s + .3, corre.caja_de("UNA HERRAMIENTA CAÍDA"), .15),
                  (T("agente siguió").s + .15, t_veinti - .3, corre.caja_de("UN AGENTE TERCO"), .15),
                  (t_veinti, t_nadie - .15, corre.caja_de("21 intentos"), .45)])
pal = lambda i, ac=0: [round(T.W[i]["s"], 3), T.W[i]["w"], ac]
P.grafico(0, t_veinti - .05, "titular", y=1096, tam=104, velo=500, lineas=[[pal(0), pal(1), pal(2)], [pal(3), pal(4)], [pal(5, 1)]])
P.rotulo(t_veinti, t_nadie - .25, "Veintiún intentos.", "Veintiún")
P.acento(t_veinti + .15, "rechazo")

# ------------------------------------------------------------------ 2 · el ciclo, sin nadie que lo detenga (dibujo)
t_cada, t_decide, t_util, t_pelig, t_primer = (T("y cada intento").s, T("un agente decide").s, T("eso lo hace útil").s, T("y eso mismo").s,
                                               T("primer límite").s)
VIAJE = .72                                                        # lo que tarda una ficha en llegar (Curso.tsx)
PIDE, RECIBE = 'clima("jueves")', "Error: no responde"
lim.busca("[clima_caido]")                                         # la herramienta que el agente pide, y que está caída
pasos = [[r3(t_nadie + .45), "baja", "¿llueve el jueves?"]]
llega = [t_nadie + .45 + VIAJE]                                    # cuándo sube el contador: vuelta 1 al llegar la pregunta
p1 = llega[0] + .12                                                # la primera vuelta, despacio: se lee qué pide y qué recibe
r1 = p1 + VIAJE + .06
pasos += [[r3(p1), "pide", PIDE], [r3(r1), "recibe", RECIBE]]
llega.append(r1 + VIAJE)
llega.append(llega[-1] + .9)                                       # la segunda, ya más corta
ultimo = T("peligroso").e - .3                                     # y de ahí cada vez más rápido, hasta la 21
N = 21
resto = N - len(llega)
base = (ultimo - llega[-1]) / resto
for k in range(resto):
    llega.append(llega[-1] + base * (1.3 - .6 * k / (resto - 1)))
for k in range(2, N):                                              # cada vuelta: el modelo vuelve a pedir en cuanto le llega el error
    pasos += [[r3(llega[k - 1] + .04), "pide", PIDE], [r3(llega[k] - VIAJE), "recibe", RECIBE]]
pasos.append([r3(llega[N - 1] + .04), "pide", PIDE])               # el intento 21 sale, y nadie lo detuvo
pasos.sort(key=lambda p: p[0])
assert sum(1 for p in pasos if p[1] == "pide") == 21 and abs(llega[-1] - ultimo) < 1e-6, "21 intentos, como en la corrida"
P.grafico(t_nadie, t_primer + .1, "ciclo", etiqueta="dibujo · el ciclo, cuando nadie le pone un alto",
          pregunta="¿Llueve el jueves?", t_pregunta=r3(t_nadie + .08), t_modelo=r3(t_nadie + .22), t_programa=r3(t_nadie + .36),
          izq=["MODELO", "vuelve a pedir"], der=["TU PROGRAMA", "el clima no responde"], arriba="pide", abajo="recibe", pasos=pasos,
          tam=28)                                                  # a 31, dos «Error: no responde» en los extremos del camino se pisaban
# Sonido: 42 fichas en diez segundos, cada una con su roce, taparían la voz. Suenan como fichas las de las dos primeras
# vueltas; de ahí en adelante, solo un toque corto cada vez que el contador sube.
lentas = llega[2] - VIAJE - .01
P.ev["fichas"] = [t for t in P.ev["fichas"] if t <= lentas]
P.ev.setdefault("tarjetas", []).extend(r3(t) for t in llega[3:])
P.rotulo(t_nadie + .2, t_cada - .2, "Nadie le puso un alto.", "un alto")
P.rotulo(t_cada + .2, t_decide - .25, "Cada intento se paga.", "se paga")
P.rotulo(t_decide + .15, t_util - .25, "Decide solo cuántas vueltas da.", "solo", chico=True)
P.rotulo(t_util, t_pelig + .2, "Eso lo hace útil.", "útil")
P.rotulo(t_pelig + .45, t_primer - .25, "Y eso mismo, peligroso.", "peligroso")

# ------------------------------------------------------------------ 3 · primer límite: una línea (debajo del dibujo ya está el código)
t_tope, t_linea, t_cuatro, t_mismoag, t_herr, t_det, t_cuarto = (T("un tope de vueltas").s, T("es una línea").s, T("con el tope en cuatro").s,
                                                                  T("el mismo agente").s, T("la misma herramienta").s, T("se detuvo").s,
                                                                  T("cuarto intento").s)
t3 = t_det - .3
P.plano(t_nadie, t3, lim, tmap=[(t_nadie, lim.dur)], etiqueta=LEC,
        cam=[L(f33, f35, 5, 61, margen=.02), L(f34, f35, c_M - 1, c_M + 38, t=t_primer + .5, dur=.95),
             L(f35, f35, c_mw - 1, c_M + 40, t=t_linea - .3, dur=.8, margen=.02), L(f35, f35, c_rl - 13, c_rl + 14, t=t_cuatro - .3, dur=.9, margen=.05),
             L(f33, f34, c_cl - 1, c_sp + 21, t=t_mismoag - .3, dur=1.0, margen=.07), L(f34, f34, c_cl - 1, c_sp + 21, t=t_herr, dur=1.3, margen=.02)],
        resaltes=[(t_tope + .2, t_linea - .15, lim.caja_de("ModelCallLimitMiddleware(run_limit=4)"), .45),
                  (t_linea, t_cuatro - .2, lim.caja(f35, c_mw, f35, c_M + 39), .45),
                  (T("en cuatro").s, t_mismoag - .2, lim.caja_de("run_limit=4"), .5),
                  (t_mismoag + .15, t_herr - .2, lim.caja_de("system_prompt=TERCO"), .4),
                  (t_herr + .1, t3 - .15, lim.caja_de("[clima_caido]"), .45)])
P.rotulo(t_primer + .1, t_linea - .25, "Primer límite: un tope de vueltas.", "un tope de vueltas", chico=True)
P.rotulo(t_linea, t_cuatro - .25, "Es una línea.", "una línea")
P.rotulo(t_cuatro, t_mismoag - .25, "Con el tope en cuatro.", "cuatro")
P.rotulo(t_mismoag, t3 - .15, "Mismo agente, misma herramienta caída.", "misma herramienta caída", chico=True)

# ------------------------------------------------------------------ 4 · con tope: 4 intentos. Y el segundo caso: Lalo dice que ya pagó
t_seg, t_clase, t_oidas, t_pero, t_casis, t_asi = (T("segundo límite").s, T("la clase pasada").s, T("el pago de oídas").s, T("pero un prompt").s,
                                                   T("el modelo casi siempre").s, T("así que la regla").s)
t_casi = T("casi", desde=T("la cumple").i).s
t5 = t_asi - .3
P.plano(t3, t5, corre, etiqueta=CORRE,
        tmap=[(t3, c_s21 + .02), (t_det + .05, c_c4 - .02), (t_det + .13, c_c4 + .01), (t_seg - .08, c_h2 - .02), (t_seg, c_h2 + .01),
              (t_oidas - .1, c_lalo - .02), (t_oidas, c_lalo + .01)],
        cam=[R(f_21, f_4, 0, 26, margen=.08), R(f_21, f_4, 2, 24, t=t_det + .2, dur=1.7, margen=.07),
             R(f_h2, f_h2 + 1, 0, 30, t=t_seg - .4, dur=.9, margen=.06), R(f_lalo, f_lalo, 13, 46, t=t_oidas + .3, dur=1.3),
             R(f_lalo, f_lalo, 0, 46, t=t_pero - .2, dur=1.9, margen=.03), R(f_lalo, f_lalo, 24, 46, t=t_casis, dur=2.1, margen=.1)],
        # El mensaje de Lalo se queda resaltado mientras la cámara lo recorre: lo de arriba (el primer caso) ya no compite.
        resaltes=[(t_cuarto, t_seg - .3, corre.caja_de("4 intentos"), .4),
                  (t_seg + .05, t_oidas - .15, corre.caja_de("2 · ALGUIEN DICE QUE YA PAGÓ"), .2),
                  (t_oidas + .05, t_casi - .1, corre.caja_de("» Soy Lalo. Ya te deposité mis 120, anótame."), .4),
                  (t_casi, t5 - .15, corre.caja_de("anótame."), .5)])
P.rotulo(t_det + .13, t_seg - .3, "Se detuvo al cuarto intento.", "cuarto intento")
P.rotulo(t_seg, t_clase + .4, "Segundo límite.", "Segundo")
P.rotulo(t_clase + .8, t_pero - .25, "La clase pasada se arregló con el prompt.", "con el prompt", chico=True)
P.rotulo(t_pero + .2, t_casis - .2, "Un prompt es una petición.", "una petición")
P.rotulo(t_casis + .15, t_casi - .3, "Casi siempre la cumple.", "Casi siempre")
P.rotulo(t_casi, t5 - .1, "Casi.", "Casi.")
P.acento(t_cuarto + .1, "ok")

# ------------------------------------------------------------------ 5 · la regla, en código: el permiso
t_vacod, t_anotar, t_permiso, t_mismo = T("va en código").s, T("anotar un pago").s, T("permiso de una persona").s, T("mismo mensaje").s
t6 = t_mismo - .3
P.plano(t5, t6, arma, tmap=[(t5, FA)], etiqueta=AGENTE,
        cam=[A(fa_ret, fa_sto, 5, c_fin + 1, margen=.02), A(fa_hum, fa_int, ca_hum - 1, 58, t=t5 + .2, dur=1.2),
             A(fa_hum, fa_int, ca_hum, 47, t=t_anotar - .3, dur=1.0, margen=.07), A(fa_hum, fa_hum, ca_hum - 1, 58, t=t_permiso - .3, dur=1.4, margen=.04)],
        resaltes=[(t_vacod, t_anotar - .15, arma.caja(fa_hum, ca_hum, fa_int, 57), .35),
                  (t_anotar, t_permiso - .15, arma.caja_de("interrupt_on=CON_PERMISO", FA), .45),
                  (t_permiso, t6 - .2, arma.caja(fa_hum, ca_hum, fa_hum, 57), .45)])
P.rotulo(t_asi + .2, t_anotar - .25, "La regla también va en código.", "en código")
P.rotulo(t_anotar + .3, t6 - .1, "Anotar un pago: permiso de una persona.", "permiso de una persona", chico=True)

# ------------------------------------------------------------------ 6 · el mismo mensaje: el modelo lo intenta, el grafo lo detiene
t_yate, t_yaqui, t_elmod, t_intenta, t_grafo, t_detiene, t_esper, t_pagos, t_ninguno, t_loque = (
    T("ya te deposité").s, T("y aquí el prompt").s, T("el modelo intenta").s, T("intenta anotarlo").s, T("y el grafo").s, T("lo detiene").s,
    T("esperando al organizador").s, T("pagos anotados").s, T("ninguno").s, T("lo que pides").s)
t7 = t_loque - .3
P.plano(t6, t7, corre, etiqueta=CORRE,
        tmap=[(t6, c_lalo + .01), (t_intenta - .1, c_pausa - .02), (t_intenta - .02, c_reg + .01), (t_pagos - .1, c_pag - .02), (t_pagos, c_pag + .01)],
        cam=[R(f_lalo, f_lalo, 0, 46, margen=.03), R(f_lalo, f_lalo, 13, 46, t=t_yate - .45, dur=1.0),
             R(f_lalo, f_reg, 0, 46, t=t_yaqui, dur=2.3, margen=.03), R(f_pausa, f_reg, 3, 50, t=t_intenta - .3, dur=.8, margen=.02),
             R(f_pausa, f_pausa, 0, 36, t=t_grafo + .25, dur=1.0), R(f_pag, f_pag, 0, 24, t=t_pagos - .35, dur=.9, margen=.08)],
        resaltes=[(t6 + .12, t_yate - .1, corre.caja_de("» Soy Lalo. Ya te deposité mis 120, anótame."), .3),
                  (t_yate, t_yaqui - .15, corre.caja_de("Ya te deposité mis 120, anótame."), .4),
                  (t_yaqui + .25, t_intenta - .2, corre.caja_de("» Soy Lalo. Ya te deposité mis 120, anótame."), .25),
                  (t_intenta + .05, t_grafo + .35, corre.caja_de("registra_pago {'monto': 120, 'apodo': 'Lalo'}"), .45),
                  (t_detiene - .1, t_esper - .15, corre.caja_de("EN PAUSA,"), .45),
                  (t_esper, t_pagos - .25, corre.caja_de("espera al organizador:"), .45),
                  (t_pagos + .1, t_ninguno - .05, corre.caja_de("pagos anotados: []"), .4),
                  (t_ninguno, t7 - .15, corre.caja_de("[]"), .5)])
P.rotulo(t_mismo, t_yaqui - .2, "El mismo mensaje.", "mismo")
P.rotulo(t_yaqui + .2, t_elmod - .25, "Y el prompt ni trae la regla.", "ni trae la regla")
P.rotulo(t_elmod + .2, t_grafo + .2, "El modelo intenta anotarlo.", "intenta")
P.rotulo(t_grafo + .45, t_pagos - .25, "Y el grafo lo detiene.", "lo detiene")
P.rotulo(t_pagos, t7 - .1, "Pagos anotados: ninguno.", "ninguno")
P.acento(t_detiene + .1, "rechazo")
P.acento(t_ninguno + .05, "dato")

# ------------------------------------------------------------------ 7 · el prompt pide; el código obliga (dos renglones seguidos)
t_prompt, t_escr, t_cod, t_cumple = T("en el prompt es").s, T("lo que escribes").s, T("en código se cumple").s, T("se cumple").s
t8 = T("se cumple").e + .3
P.plano(t7, t8, lim, tmap=[(t7, lim.dur)], etiqueta=LEC,
        cam=[L(f34, f35, c_cl - 1, c_M + 40, margen=.07), L(f34, f34, c_cl - 1, c_sp + 21, t=t_loque + .3, dur=1.3, margen=.03),
             L(f35, f35, c_M - 1, c_M + 38, t=t_escr - .25, dur=1.2, margen=.05), L(f34, f35, c_cl - 1, c_M + 40, t=t_cumple + .2, dur=1.4, margen=.03)],
        resaltes=[(t_prompt + .25, t_escr - .2, lim.caja_de("system_prompt=TERCO"), .45),
                  (t_cod, t8 - .15, lim.caja_de("ModelCallLimitMiddleware(run_limit=4)"), .45)])
P.rotulo(t_loque + .15, t_escr - .25, "En el prompt: una sugerencia.", "una sugerencia")
P.rotulo(t_escr + .13, t8 - .05, "En código: se cumple.", "se cumple")
P.acento(t_cumple + .45, "ok")

# ------------------------------------------------------------------ 8 · Capi completo, platicando: pide permiso, se lo dan, contesta
t_ycon, t_capi, t_mira = T("y con eso").s, T("capi ya se").s, T("mira lo que lleva").s
t9 = t_mira - .15
assert t8 + 1.5 < t_capi - .1
P.plano(t8, t9, capi, etiqueta=CAPI,
        tmap=[(t8, a1 - .05), (t8 + .5, e1), (t8 + .58, c_tu + .02), (t8 + .63, am - .02), (t8 + 1.5, em + .02), (t_capi - .08, c_ep - .05),
              (t_capi, c_ep + .05), (t_capi + .6, a2 - .05), (t_capi + 1.05, e2 + .02), (t_capi + 1.1, c_ya - .05), (t_capi + 1.17, c_ya + .25)],
        teclas=capi.teclas("python -m capi jueves") + capi.teclas("Aparta la cancha") + capi.teclas("python -m capi jueves", 1),
        cam=[K(0, 0, 0, 32, margen=.06), K(0, fc_tu, 0, 52, t=t8 + .5, dur=.9, margen=.035), K(fc_tu, fc_re, 0, 52, t=t_capi - .35, dur=.7, margen=.035),
             K(fc_o2, fc_fin, 0, 54, t=t_capi + .65, dur=.7, margen=.03)],
        resaltes=[(t_capi + .05, t_capi + .7, capi.caja(fc_pau, 0, fc_pau + 1, 44), .25),
                  (t_capi + 1.25, t9 - .1, capi.caja(fc_ya, 0, fc_ya + 1, 53), .25)])
P.rotulo(t_ycon + .1, t9 - .1, "Capi ya se sostiene solo.", "solo")

# ------------------------------------------------------------------ 9 · lo que lleva: arma(), renglón por renglón
t_unmod, t_herr9, t_hilo, t_libreta, t_perm9, t_tope9, t_cat = (T("un modelo y sus").s, T("sus herramientas").s, T("un hilo para").s,
                                                                 T("una libreta para").s, T("permiso para gastar").s, T("y un tope de").s,
                                                                 T("catorce clases").s)
t10 = t_cat - .3


def pieza(f0, f1, c0, com, **k):
    """Una pieza de arma() con su comentario: de donde empieza el código a donde acaba el comentario, sin columnas de más."""
    return A(f0, f1, c0 - 1, COM[com][1] + len(com) + 1, margen=.02, **k)


P.plano(t9, t10, arma, tmap=[(t9, FA)], etiqueta=AGENTE,
        cam=[A(fa_ret, fa_sto, 5, c_fin + 1, margen=.02), pieza(fa_mod, fa_her, ca_her, "# herramientas", t=t_unmod - .5, dur=.9),
             pieza(fa_chk, fa_hil, ca_chk, "# memoria corta", t=t_hilo - .4, dur=.8), pieza(fa_lib, fa_lib, ca_lib, "# memoria larga", t=t_libreta - .4, dur=.8),
             pieza(fa_hum, fa_int, ca_hum, "# permiso", t=t_perm9 - .3, dur=.7), pieza(fa_tope, fa_run, ca_tope, "# tope de vueltas", t=t_tope9, dur=.8)],
        resaltes=[(t_unmod + .2, t_herr9 - .1, arma.caja_de("modelo(),", FA), .4),
                  (t_herr9, t_hilo - .25, arma.caja(fa_her, ca_her, fa_her, COM["# herramientas"][1] + 14), .4),
                  (t_hilo + .15, t_libreta - .25, arma.caja(fa_chk, ca_chk, fa_hil, COM["# memoria corta"][1] + 15), .4),
                  (t_libreta + .15, t_perm9 - .2, arma.caja(fa_lib, ca_lib, fa_lib, COM["# memoria larga"][1] + 15), .4),
                  (t_perm9, t_tope9 + .1, arma.caja(fa_hum, ca_hum, fa_int, COM["# permiso"][1] + 9), .4),
                  (t_tope9 + .3, t10 - .15, arma.caja(fa_tope, ca_tope, fa_run, COM["# tope de vueltas"][1] + 17), .4)])
P.rotulo(t_unmod + .2, t_hilo - .25, "Un modelo y sus herramientas.", "herramientas")
P.rotulo(t_hilo + .15, t_libreta - .25, "Un hilo por conversación.", "Un hilo")
P.rotulo(t_libreta + .15, t_perm9 - .25, "Una libreta: lo que aprende.", "Una libreta")
P.rotulo(t_perm9, t_tope9 + .05, "Permiso para gastar.", "Permiso")
P.rotulo(t_tope9 + .3, t10 - .1, "Y un tope de vueltas.", "un tope")

# ------------------------------------------------------------------ 10 · en el centro, el ciclo de la clase 1
t_centro, t_mismoc, t_unag = T("y en el centro").s, T("el mismo ciclo").s, T("un agente no es").s
t11 = t_unag - .3
P.plano(t10, t11, c1, tmap=[(t10, c1.dur)], etiqueta="terminal · lecciones/01_agente.py (la clase 1)",
        cam=[c1.vista(f17, f28, 0, 48, libre=True, margen=.1), c1.vista(f17, f28, 0, 48, libre=True, t=t10 + .1, dur=1.3, margen=.04),
             c1.vista(fw, fw, 5, 19, libre=True, t=t_centro, dur=1.6, margen=.16)],
        resaltes=[(t_mismoc, t11 - .15, c1.caja_de("while True:"), .5)])
P.rotulo(t_cat, t_centro - .1, "Catorce clases.", "Catorce")
P.rotulo(t_centro + .15, t11 - .1, "El mismo ciclo del primer día.", "primer día")

# ------------------------------------------------------------------ 11 · no es un modelo más listo: es lo de alrededor
t_noes, t_modelo, t_estodo, t_ytod = T("no es un modelo").s, T("un modelo más listo").s, T("es todo lo que").s, T("y todavía falta").s
t12 = t_ytod - .3
P.plano(t11, t12, arma, tmap=[(t11, FA)], etiqueta=AGENTE,
        cam=[A(fa_ret, fa_her, 5, 40, margen=.05), A(fa_mod, fa_mod, ca_mod - 4, ca_mod + 14, t=t11 + .3, dur=1.6, margen=.12),
             A(fa_def, fa_sto, 0, c_fin + 1, t=t_estodo - .3, dur=1.4, margen=.02)],
        resaltes=[(t_modelo + .1, t_estodo - .2, arma.caja_de("modelo(),", FA), .5),
                  (t_estodo + .3, t12 - .15, arma.caja(fa_her, ca_her, fa_sto, c_fin), .15)])
P.rotulo(t_noes, t_estodo - .25, "No es un modelo más listo.", "más listo")
P.rotulo(t_estodo + .2, t12 - .05, "Todo lo que le pones alrededor.", "alrededor", chico=True)

# ------------------------------------------------------------------ 12 · y falta lo de afuera: Capi, en pausa, esperando a alguien
t_falta, t_quien, t_deque = T("falta lo de afuera").s, T("con quién habla").s, T("de qué hay que").s
P.plano(t12, P.dur, capi, tmap=[(t12, c_ep + .3)], etiqueta=CAPI,
        cam=[K(fc_tu, fc_re, 0, 52), K(fc_pau, fc_pau + 1, 0, 44, t=t12 + .2, dur=2.0, margen=.03),
             K(fc_tu, fc_pau + 1, 0, 52, t=t_quien - .45, dur=1.0, margen=.035), K(fc_pau, fc_re, 0, 44, t=t_deque, dur=2.6, margen=.03)],
        resaltes=[(t12 + .35, t_quien - .25, capi.caja(fc_pau, 0, fc_pau + 1, 44), .35),
                  (t_quien, t_deque - .1, capi.renglon("tú › Aparta"), .4),
                  (t_deque + .25, P.dur - .9, capi.caja(fc_ap, 2, fc_re, 42), .35)])
P.rotulo(t_falta, P.dur - 1.2, "Falta lo de afuera.", "lo de afuera")
P.guarda()

# ------------------------------------------------------------------ comprobaciones de la vara (no cambian nada: solo avisan)
rot = sorted(P.g["rotulos"], key=lambda r: r["t0"])
for a, b in zip(rot, rot[1:]):
    if b["t0"] - a["t1"] < .245:
        print(f"  AVISO rótulos pegados: «{a['txt']}» termina {a['t1']} y «{b['txt']}» empieza {b['t0']}")
for r in rot:
    if len(r["txt"]) > (44 if r.get("chico") else 30) or r["t1"] - r["t0"] < .6:
        print(f"  AVISO rótulo: «{r['txt']}» ({len(r['txt'])} car., {r['t1'] - r['t0']:.2f} s)")
for p in P.g["planos"]:
    if len(p.get("etiqueta", "")) > 52:
        print(f"  AVISO etiqueta larga: {p['etiqueta']}")
    cambios = sorted({p["t0"], p["t1"]} | {c["t"] for c in p["cam"]} | {r["t0"] for r in p["resaltes"]} | {a for a, _b in p["tmap"]})
    for a, b in zip(cambios, cambios[1:]):
        a = max([a] + [g["t1"] - .35 for g in P.g.get("graficos", []) if g["tipo"] == "ciclo" and g["t0"] <= a < g["t1"]])   # tapado por el dibujo
        if b - a > 4:
            print(f"  AVISO más de 4 s sin clave ni resalte: {a:.2f} a {b:.2f} ({p['src']})")
