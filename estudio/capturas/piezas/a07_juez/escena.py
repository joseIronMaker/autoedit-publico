"""a07 · El juez: quien escribe no debería ser quien aprueba (el patrón evaluador-optimizador).

Todo son capturas: la corrida de `lecciones/07_juez.py` (ronda 1 rechazada, ronda 2 aprobada), sus reglas y su `juzga` en el
código, y el dibujo que LangGraph genera de ese mismo archivo (`web/07_juez.png`, con la caja de cada nodo en su `.json`).
Ningún dibujo propio: las cifras que la voz dice (516, 320, 254) están en la corrida y ahí se resaltan.

    PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a07_juez/escena.py
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from clase import Clase  # noqa: E402
from edl import VP  # noqa: E402

P = Clase(AQUI, "a07", 7, "El juez")
T = P.T

corre = P.term("corre", AQUI / "cast/01_corre.cast", filas=50)           # la corrida es larga: 50 filas para que quepa entera
cod = P.term("codigo", AQUI / "cast/02_codigo.cast", cols=72)            # 72 columnas: los comentarios largos no se parten
dib = P.imagen("juez", AQUI / "web/07_juez.png")
N = {k: tuple(c) for k, c in json.loads((AQUI / "web/07_juez.json").read_text(encoding="utf-8"))["nodos"].items()}      # píxeles de la foto
E_RUN, E_COD, E_DIB = "terminal · python lecciones/07_juez.py", "terminal · lecciones/07_juez.py", "LangGraph · el dibujo que genera de 07_juez.py"
BLANCO, VELO = "#ffffff", .6                                             # en una foto blanca, lo de alrededor queda en penumbra
pal = lambda i, ac=0: [round(T.W[i]["s"], 3), T.W[i]["w"], ac]


def une(*cajas):
    return min(c[0] for c in cajas), min(c[1] for c in cajas), max(c[2] for c in cajas), max(c[3] for c in cajas)


def tinta(ruta, x0, y0, x1, y1):
    """Caja de los trazos oscuros (una flecha) dentro de esa zona de la foto: se mide en la imagen, no a ojo."""
    a = np.array(Image.open(ruta).convert("RGB")).max(axis=2)[y0:y1, x0:x1] < 120
    ys, xs = np.nonzero(a)
    return int(x0 + xs.min()), int(y0 + ys.min()), int(x0 + xs.max()) + 1, int(y0 + ys.max()) + 1


def v(cap, f0, f1, c0, c1, **k):
    """Esas filas y columnas de una terminal, centradas en la ventana."""
    return cap.vista(f0, f1, c0, c1, libre=True, **{"margen": .05, **k})


def arriba(cap, f0, f1, c0, c1, aire=1.4, margen=.05, **k):
    """Esos renglones a todo lo ancho, con el principio de la terminal pegado arriba de la ventana (a `aire` renglones del
    borde): debajo sigue el resto de lo impreso y la ventana no enseña un hueco encima de la primera orden."""
    ancho = max((c1 - c0) * cap.celda["w"], (f1 - f0 + 1) * cap.celda["h"] * VP[2] / VP[3]) * (1 + 2 * margen)
    ancla = (aire + (f0 + f1 + 1) / 2) * cap.celda["h"] / (ancho * VP[3] / VP[2])
    return cap.vista(f0, f1, c0, c1, margen=margen, libre=True, ancla=ancla, **k)


def marco(caja, vista):
    """La misma caja, metida hacia adentro lo que el reproductor le añade con esa cámara (10 px de pantalla): el borde de
    un bloque de varios renglones cae entre renglones y no tacha el de arriba ni el de abajo."""
    d = 10 * vista["w"] / VP[2]
    return caja[0], caja[1] + d, caja[2], caja[3] - d


def foto(caja, **k):
    return dib.vista(caja=caja, libre=True, **k)


def nodo(n):
    """Un nodo del dibujo, siempre al mismo tamaño (los dos miden distinto de ancho)."""
    return 100, N[n][1] - 12, 440, N[n][3] + 12


# ---- el dibujo: los dos nodos y la flecha que regresa (la punteada, de `juzga` a `escribe`: lo oscuro a la derecha del centro)
ESC, JUZ = N["escribe"], N["juzga"]
DOS, TODO = une(ESC, JUZ), une(N["__start__"], N["__end__"])
_f = tinta(AQUI / "web/07_juez.png", (ESC[0] + ESC[2]) // 2, ESC[3] + 2, ESC[2], JUZ[1] - 2)
assert 15 < _f[2] - _f[0] < 40 and _f[3] - _f[1] > 130, _f                  # una flecha sola, de nodo a nodo
FLECHA = (_f[0] - 8, _f[1] - 2, _f[2] + 8, _f[3] + 2)
VUELTA = (ESC[0], ESC[3] - 40, ESC[2], JUZ[1] + 40)                         # la flecha con el borde de los dos nodos

# ---- la corrida: renglones por su texto, y lo que la voz dice comprobado contra ella
FRASE = "Lalo debe 120, Nacho 60 y Pepe 60"
f_r1 = corre.busca("RONDA 1 · 516 caracteres")[0]
f_lalo, c_lalo = corre.busca(FRASE)
f_rech = corre.busca("RECHAZADO:")[0]
f_m1 = corre.busca("- Mide 516 caracteres y el tope es 320.")[0]
f_m2 = corre.busca("- Exhibe por su nombre")[0]
f_r2 = corre.busca("RONDA 2 · 254 caracteres")[0]
f_feria, c_feria = corre.busca("los que deban feria pendiente")
f_apr = corre.busca("APROBADO")[0]
assert f_r1 < f_lalo < f_rech < f_m1 < f_m2 < f_r2 < f_feria < f_apr and corre.busca("(Lalo, Nacho y Pepe)")[0] == f_m2 + 1
c_rech, c_r2, c_apr = P.aparece(corre, "RECHAZADO:"), P.aparece(corre, "RONDA 2"), P.aparece(corre, "APROBADO")
assert P.aparece(corre, "RONDA 1") < c_rech < c_r2 < c_apr
ABAJO = .62                                                                # el veredicto es lo último impreso: debajo no hay nada que ver
V_MOT = v(corre, f_rech, f_m2 + 1, 0, 51, margen=.04, ancla=ABAJO)          # RECHAZADO y sus dos motivos, completos
MOT1 = marco(corre.renglon("- Mide 516", c0=2), V_MOT)                      # los dos motivos, uno debajo del otro
MOT2 = marco(corre.renglon("- Exhibe por su nombre", filas=2, c0=2), V_MOT)
MOTS = une(MOT1, MOT2)
V_AVISO = v(corre, f_r1, f_rech - 1, 0, 54, margen=.04)                    # el aviso de la ronda 1, entero

# ---- el código: las reglas, `juzga` y `sigue`
FC = cod.dur                                                               # la terminal con las dos órdenes ya impresas
REGLA = ["1. Dice el día, la hora y la cancha.", "2. Trae los dos equipos completos.", "3. Dice cuánto es la cooperacha.",
         "4. No exhibe por su nombre a nadie que deba dinero."]
f_reg = cod.busca('REGLAS = """')[0]
assert [cod.busca(r)[0] for r in REGLA] == [f_reg + 1, f_reg + 2, f_reg + 3, f_reg + 4], "la voz dice «las reglas son cuatro»"
C_FIN = 5 + len(REGLA[3]) + 3                                              # hasta dónde llega el renglón más largo de las reglas
f_tope, f_rondas = cod.busca("TOPE = 320")[0], cod.busca("RONDAS = 3")[0]
f_def, f_len = cod.busca("def juzga(e):")[0], cod.busca('largo = len(e["aviso"])')[0]
f_if, c_if = cod.busca("if largo > TOPE:")
f_com, c_com = cod.busca("# lo que se cuenta, lo cuenta el código")      # el comentario es del propio código de la lección
f_inv, c_inv = cod.busca("v = juez.invoke(")
f_sig = cod.busca("def sigue(e):")[0]
f_cmp, c_cmp = cod.busca('e["ronda"] >= RONDAS')
assert f_rondas == f_tope + 1 == f_reg + 6 and f_com == f_if == f_len + 1 and f_inv == f_if + 3
assert f_cmp == f_sig + 1 and cod.busca("return END")[0] == f_sig + 2
NUM = 1                                                                    # primera columna del número de renglón: entero o nada
CUENTA = cod.caja(f_len, c_if, f_if, c_if + len('largo = len(e["aviso"])'))    # los dos renglones que cuentan el largo

# ------------------------------------------------------------------ 1 · el aviso de la ronda 1, desde el segundo 0
t_exh, t_tres, t_iba, t_no = T("exhibía con nombre").s, T("tres personas").s, T("e iba directo").s, T("no salió porque").s
t_porq, t_juez, t_pat = T("porque antes pasó").s, T("por un juez").s, T("el patrón se llama").s
P.plano(0, t_pat, corre, etiqueta=E_RUN,
        tmap=[(0, c_rech - .2), (t_no - .14, c_rech - .2), (t_no - .04, c_rech + .1)],       # RECHAZADO entra con «No salió»
        cam=[v(corre, f_lalo, f_lalo, c_lalo, c_lalo + 13, ancla=.2, margen=.12),             # «Lalo debe 120», a todo lo ancho
             v(corre, f_lalo - 1, f_lalo + 1, 3, 51, t=.1, dur=1.4, ancla=.3),                # abre: el párrafo de los pendientes
             v(corre, f_lalo, f_lalo, c_lalo, c_lalo + len(FRASE), t=t_exh - .3, dur=1.3, ancla=.3, margen=.05),
             v(corre, f_lalo, f_lalo, c_lalo, c_lalo + len(FRASE), t=t_tres - .3, dur=1.5, ancla=.33, margen=.12),
             dict(V_AVISO, t=t_iba - .4, dur=1.0),                                            # el aviso entero: iba al grupo
             v(corre, f_rech, f_rech, 0, 22, t=t_no - .95, dur=.9, margen=.1, ancla=ABAJO),
             dict(V_MOT, t=t_porq, dur=1.1)],
        resaltes=[(0, t_exh + .1, corre.caja_de("Lalo debe 120"), .4), (t_exh, t_tres + .05, corre.caja_de(FRASE), .45),
                  (t_tres, t_iba - .1, corre.caja_de("Lalo debe 120"), .16), (t_tres + .25, t_iba - .1, corre.caja_de("Nacho 60"), .16),
                  (t_tres + .5, t_iba - .1, corre.caja_de("Pepe 60"), .16),
                  (t_iba + .6, t_no - .85, marco(corre.caja_de("Qué onda raza,"), V_AVISO), .3),   # a quién le hablaba: al grupo
                  (t_no, t_porq + .55, corre.caja_de("RECHAZADO:"), .45),
                  (t_juez + .15, t_pat - .15, MOTS, .14)])
P.grafico(0, t_exh, "titular", y=1096, tam=104, velo=500, lineas=[[pal(0), pal(1), pal(2)], [pal(3), pal(4)], [pal(5), pal(6)]])
P.grafico(t_exh - .28, t_iba - .05, "titular", y=1096, tam=104, velo=500,
          lineas=[[pal(7)], [pal(8, 1), pal(9, 1)], [pal(10), pal(11), pal(12)]])
P.rotulo(t_iba + .15, t_no - .3, "Iba directo al grupo.", "al grupo")
P.rotulo(t_no, t_pat - .3, "No salió: pasó por un juez.", "un juez")
P.acento(t_no + .05, "rechazo")

# ------------------------------------------------------------------ 2 · el patrón: uno escribe, otro revisa, y regresa
t_eval, t_dos, t_uno, t_otro = T("evaluador-optimizador").s, T("son dos pasos").s, T("uno escribe").s, T("otro revisa").s
t_sino, t_regresa, t_vuelve, t_aq = T("si no pasa").s, T("lo regresa con").s, T("se vuelve a escribir").s, T("aquí las reglas").s
t_cod = t_aq - .3
P.plano(t_pat, t_cod, dib, etiqueta=E_DIB, fondo=BLANCO, corte="funde",
        cam=[foto(TODO, margen=.08), foto(DOS, margen=.13, t=t_pat + .1, dur=1.2), foto(DOS, margen=.05, t=t_dos - .35, dur=1.6),
             foto(nodo("escribe"), margen=.14, t=t_uno - .4, dur=.7), foto(nodo("juzga"), margen=.14, t=t_otro - .35, dur=.7),
             foto(VUELTA, margen=.12, t=t_sino - .15, dur=.9), foto(nodo("escribe"), margen=.14, t=t_vuelve - .3, dur=.8),
             foto(DOS, margen=.1, t=t_vuelve + .9, dur=1.2)],
        resaltes=[(t_pat + .05, t_uno + .1, DOS, VELO), (t_uno, t_otro + .1, ESC, VELO), (t_otro, t_regresa + .1, JUZ, VELO),
                  (t_regresa, t_vuelve + .1, FLECHA, VELO), (t_vuelve, t_cod - .05, ESC, VELO)])
P.rotulo(t_eval, t_uno - .3, "Evaluador-optimizador", "optimizador")
P.rotulo(t_uno, t_sino - .3, "Uno escribe. Otro revisa.", "Otro revisa.")
P.rotulo(t_sino, t_vuelve - .35, "Si no pasa, lo regresa.", "lo regresa")
P.rotulo(t_vuelve - .1, t_cod - .3, "Y se vuelve a escribir.", "se vuelve")

# ------------------------------------------------------------------ 3 · las cuatro reglas, una por frase
t_r = [T("que diga día").s, T("que traiga los").s, T("cuánto es la").s, T("y que no exhiba").s]
t_nadie, t_ronda1 = T("a nadie que deba").s, T("ronda uno rechazado").s
P.plano(t_cod, t_ronda1, cod, tmap=[(t_cod, FC)], etiqueta=E_COD,
        cam=[arriba(cod, f_reg, f_reg + 4, NUM, C_FIN, margen=.03),                           # el archivo, un instante, para ubicar
             arriba(cod, f_reg + 1, f_reg + 4, NUM, 45, t=t_aq, dur=1.1),
             arriba(cod, f_reg + 1, f_reg + 1, NUM, 6 + len(REGLA[0]), t=t_r[0] - .45, dur=.75),
             arriba(cod, f_reg + 2, f_reg + 2, NUM, 6 + len(REGLA[1]), t=t_r[1] - .4, dur=.7),
             arriba(cod, f_reg + 3, f_reg + 3, NUM, 6 + len(REGLA[2]), t=t_r[2] - .35, dur=.7),
             arriba(cod, f_reg + 4, f_reg + 4, NUM, 42, t=t_r[3] - .4, dur=.75),
             arriba(cod, f_reg + 4, f_reg + 4, C_FIN - 41, C_FIN - 1, t=t_nadie - .2, dur=1.3)],   # el renglón largo se lee de corrido
        resaltes=[(t_aq + .55, t_r[0] - .1, cod.caja(f_reg + 1, 5, f_reg + 4, 7), .3),        # 1. 2. 3. 4.: son cuatro
                  (t_r[0], t_r[1] - .05, cod.caja_de(REGLA[0]), .4), (t_r[1], t_r[2] - .05, cod.caja_de(REGLA[1]), .4),
                  (t_r[2], t_r[3] - .1, cod.caja_de(REGLA[2]), .4),
                  (t_r[3] + .15, t_nadie + .15, cod.caja_de("No exhibe por su nombre"), .4),
                  (t_nadie + .2, t_ronda1 - .2, cod.caja_de("a nadie que deba dinero"), .45)])
P.rotulo(t_aq, t_r[3] - .3, "Las reglas son cuatro.", "cuatro")
P.rotulo(t_r[3], t_ronda1 - .3, "Y que no exhiba a nadie.", "a nadie")

# ------------------------------------------------------------------ 4 · ronda 1: rechazado, por dos motivos
t_rech, t_dosm, t_mide, t_516 = T("rechazado por dos").s, T("dos motivos").s, T("mide quinientos").s, T("quinientos dieciséis").s
t_tope, t_exhibe, t_lalo = T("el tope es").s, T("y exhibe a").s, T("lalo a nacho").s
t_fij, t_quien, t_cada, t_largo = T("fíjate quién").s, T("quién encontró").s, T("cada cosa").s, T("el largo lo").s
P.plano(t_ronda1, t_largo, corre, etiqueta=E_RUN,
        tmap=[(t_ronda1, c_rech - .2), (t_rech - .12, c_rech - .2), (t_rech - .02, c_rech + .1)],
        cam=[arriba(corre, f_r1, f_r1, 0, 26, margen=.08),
             v(corre, f_rech, f_rech + 1, 0, 30, t=t_rech - .72, dur=.68, ancla=ABAJO),       # baja por todo el aviso hasta el veredicto
             dict(V_MOT, t=t_dosm - .35, dur=1.0),
             v(corre, f_m1, f_m1, 2, 41, t=t_mide - .35, dur=.7, ancla=ABAJO),
             v(corre, f_m1, f_m1, 14, 42, t=t_tope - .3, dur=.9, ancla=ABAJO),
             v(corre, f_m2, f_m2 + 1, 2, 40, t=t_exhibe - .3, dur=.8, ancla=ABAJO),
             v(corre, f_m2 + 1, f_m2 + 1, 2, 32, t=t_lalo - .15, dur=1.0, ancla=ABAJO),
             dict(V_MOT, t=t_fij - .35, dur=1.1)],
        resaltes=[(t_ronda1 + .05, t_rech - .45, corre.caja_de("RONDA 1"), .4),
                  (t_rech, t_dosm + .1, corre.caja_de("RECHAZADO:"), .45),
                  (t_dosm + .1, t_mide - .1, MOT1, .14), (t_dosm + .4, t_mide - .1, MOT2, .14),
                  (t_516 - .05, t_tope + .25, corre.caja_de("516", desde=f_m1), .45),
                  (t_tope + .25, t_exhibe - .1, corre.caja_de("320"), .45),
                  (t_exhibe + .2, t_lalo + .1, corre.caja_de("Exhibe por su nombre"), .4),
                  (t_lalo, t_fij - .3, corre.caja_de("Lalo, Nacho y Pepe"), .45),
                  (t_quien, t_largo - .15, MOT1, .14), (t_cada, t_largo - .15, MOT2, .14)])
P.rotulo(t_rech, t_mide - .3, "Ronda 1: rechazado.", "rechazado")
P.rotulo(t_516 - .05, t_exhibe - .3, "516 caracteres. El tope: 320.", "516")
P.rotulo(t_exhibe, t_fij - .3, "Exhibe a Lalo, a Nacho y a Pepe.", "Exhibe", chico=True)
P.rotulo(t_fij, t_largo - .3, "¿Quién encontró cada cosa?", "cada cosa")
P.acento(t_rech + .05, "rechazo")
P.acento(t_516, "dato")

# ------------------------------------------------------------------ 5 · quién encontró cada cosa: el código cuenta, otro modelo juzga
t_para, t_lode, t_juzgo, t_porq2, t_r2 = T("para contar no").s, T("lo de exhibir").s, T("juzgó otro modelo").s, T("porque eso no").s, T("ronda dos").s
P.plano(t_largo, t_r2, cod, tmap=[(t_largo, FC)], etiqueta=E_COD,
        cam=[v(cod, f_def, f_if + 2, NUM, 47), v(cod, f_len, f_if, 7, 43, t=t_largo + .1, dur=1.2),
             v(cod, f_if, f_if, c_com - 2, c_com + 40, t=t_para - .4, dur=1.0),               # el comentario, a la derecha
             v(cod, f_inv, f_inv, 7, 47, t=t_lode - .35, dur=.9), v(cod, f_inv, f_inv, 7, 41, t=t_juzgo - .2, dur=1.2),
             v(cod, f_len, f_inv + 1, NUM, 45, t=t_porq2 - .35, dur=1.2)],
        resaltes=[(t_largo + .25, t_para - .05, CUENTA, .4),
                  (t_para, t_lode - .3, cod.caja_de("# lo que se cuenta, lo cuenta el código"), .45),
                  (t_lode + .1, t_juzgo + .05, cod.caja_de("v = juez.invoke("), .2),
                  (t_juzgo, t_porq2 - .05, cod.caja_de("juez.invoke("), .45),
                  (t_porq2 + .1, t_r2 - .2, CUENTA, .14), (t_porq2 + .45, t_r2 - .2, cod.caja_de("v = juez.invoke("), .14)])
P.rotulo(t_largo, t_lode - .3, "El largo lo contó el código.", "el código")
P.rotulo(t_lode, t_porq2 - .3, "Exhibir a alguien: lo juzgó otro modelo.", "otro modelo", chico=True)
P.rotulo(t_porq2, t_r2 - .3, "Eso no se puede contar.", "contar")

# ------------------------------------------------------------------ 6 · ronda 2: recibe los motivos, corrige, aprobado
t_elque, t_recibe, t_corr, t_254 = T("el que escribe").s, T("recibe los motivos").s, T("corrige").s, T("doscientos cincuenta").s
t_nex, t_apr, t_dosc = T("nadie exhibido").s, T("aprobado").s, T("dos cosas hacen").s
V_NUEVO = v(corre, f_r2, f_apr - 1, 0, 52, margen=.04)
P.plano(t_r2, t_dosc, corre, etiqueta=E_RUN,
        tmap=[(t_r2, c_r2 + .1), (t_apr - .12, c_apr - .1), (t_apr - .02, c_apr + .05)],       # APROBADO entra con la palabra
        cam=[v(corre, f_r2, f_r2, 0, 26, margen=.08), v(corre, f_rech, f_r2, 0, 49, t=t_elque - .1, dur=.9, margen=.04),
             dict(V_NUEVO, t=t_corr - .3, dur=1.0),                                          # el aviso nuevo, entero
             v(corre, f_r2, f_r2, 0, 26, t=t_254 - .8, dur=.75, margen=.08),
             v(corre, f_feria, f_feria, c_feria - 1, c_feria + 31, t=t_nex - .4, dur=.7),
             v(corre, f_apr, f_apr, 0, 20, t=t_apr - .8, dur=.7, margen=.1, ancla=ABAJO)],
        resaltes=[(t_r2 + .05, t_elque, corre.caja_de("RONDA 2"), .4),
                  (t_recibe, t_corr + .05, MOTS, .3),
                  (t_corr + .1, t_254 - .7, marco(corre.caja(f_r2 + 1, 0, f_apr - 1, 52), V_NUEVO), .14),
                  (t_254, t_nex - .3, corre.caja_de("254"), .45),
                  (t_nex + .05, t_apr - .7, corre.caja_de("los que deban feria pendiente"), .4),
                  (t_apr + .03, t_dosc - .2, corre.caja_de("APROBADO"), .45)])
P.rotulo(t_elque, t_254 - .3, "Recibe los motivos, y corrige.", "corrige")
P.rotulo(t_254, t_apr - .3, "254 caracteres. Nadie exhibido.", "254", chico=True)
P.rotulo(t_apr, t_dosc - .3, "Aprobado.", "Aprobado.")
P.acento(t_254 + .05, "dato")
P.acento(t_apr + .05, "ok")

# ------------------------------------------------------------------ 7 · por qué funciona: reglas escritas y un tope de rondas
t_eljuez, t_compara, t_yhay = T("el juez no opina").s, T("compara contra").s, T("y hay un tope").s
t_paraq, t_dando, t_qe = T("para que no se").s, T("dando vueltas").s, T("quien escribe no debería").s
V_TODO = arriba(cod, f_reg, f_rondas, NUM, C_FIN, margen=.045)                 # las reglas y los dos topes
V_REG = arriba(cod, f_reg + 1, f_reg + 4, NUM, C_FIN, t=t_compara - .35, dur=1.2, margen=.03)
P.plano(t_dosc, t_qe, cod, tmap=[(t_dosc, FC)], etiqueta=E_COD,
        cam=[V_TODO, arriba(cod, f_reg, f_rondas, NUM, C_FIN, t=t_dosc + .1, dur=1.5, margen=.02),
             arriba(cod, f_reg, f_reg, 15, 55, t=t_eljuez - .4, dur=.9),                      # «Aprueba el aviso solo si cumple TODO:»
             V_REG,
             arriba(cod, f_tope, f_rondas, NUM, 30, t=t_yhay - .45, dur=.75, margen=.06),
             v(cod, f_cmp, f_cmp + 1, 9, 55, t=t_paraq - .15, dur=.9, ancla=.66)],            # baja a `sigue`: ahí se usa el tope
        resaltes=[(t_dosc + .25, t_eljuez - .3, marco(cod.caja(f_reg, 5, f_reg + 4, C_FIN), V_TODO), .14),
                  (t_dosc + .7, t_eljuez - .3, cod.caja_de("RONDAS = 3"), .14),
                  (t_eljuez + .1, t_compara - .1, cod.caja_de("Aprueba el aviso solo si cumple TODO:"), .4),
                  (t_compara, t_yhay - .3, marco(cod.caja(f_reg + 1, 5, f_reg + 4, C_FIN - 3), V_REG), .2),
                  (t_yhay + .3, t_paraq - .1, cod.caja_de("RONDAS = 3"), .45),
                  (t_paraq + .55, t_dando + .2, cod.caja_de('e["ronda"] >= RONDAS'), .45),
                  (t_dando + .25, t_qe - .2, cod.caja_de("return END"), .45)])
P.rotulo(t_dosc, t_eljuez - .3, "Dos cosas hacen que funcione.", "Dos cosas")
P.rotulo(t_eljuez, t_yhay - .3, "El juez no opina: compara.", "compara")
P.rotulo(t_yhay, t_qe - .3, "Y hay un tope de rondas.", "tope")

# ------------------------------------------------------------------ 8 · cierre: el dibujo; uno escribe, otro aprueba
t_ser, t_qapr, t_ni = T("no debería ser").s, T("quien aprueba").s, T("ni en una").s
P.plano(t_qe, P.dur, dib, etiqueta=E_DIB, fondo=BLANCO, corte="funde",
        cam=[foto(nodo("escribe"), margen=.14), foto(nodo("juzga"), margen=.14, t=t_ser, dur=.7),
             foto(DOS, margen=.14, t=t_ni - .15, dur=1.3), foto(DOS, margen=.05, t=t_ni + 1.3, dur=3.0)],
        # el último velo no se levanta: el dibujo es blanco y se iría a blanco justo al cerrar
        resaltes=[(t_qe, t_qapr + .05, ESC, VELO), (t_qapr - .05, t_ni + .3, JUZ, VELO), (t_ni + .2, P.dur + .5, DOS, VELO)])
P.rotulo(t_qe + .2, P.dur - 1.2, "Quien escribe no aprueba.", "no aprueba")
P.guarda()
