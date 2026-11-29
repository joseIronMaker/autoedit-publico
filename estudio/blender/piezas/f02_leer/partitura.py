"""Sonido de f02. PATH=.venv/bin:$PATH .venv/bin/python estudio/blender/piezas/f02_leer/partitura.py [--tiempos]"""
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[2]))
from kit_sonido import *  # noqa: E402,F401

PAUSAS = {"haz la cuenta": .35, "antes lo lento": .5, "dan shapiro ordenó": .5, "en el nivel tres": .35, "y dice que": .35,
          "porque el cuello": .5, "y qué pasa": .45, "faros midió": .55, "es una correlación": .4, "si ya no": .55,
          "frenar la banda": .35, "o encontrar otra": .4}
m = Mezcla("f02_leer", pausas=PAUSAS, cola=3.0, ruta=AQUI).exporta_blender()
T = m.T
if "--tiempos" in sys.argv:
    print("DUR", round(m.dur, 2))
    for w in m.W:
        print(round(w["s"], 2), w["w"], end=" | ")
    raise SystemExit

import math
import types

sys.modules.setdefault("bpy", types.ModuleType("bpy"))      # `escena` solo usa bpy dentro de Blender; aquí hace falta su simulación
sys.path.insert(0, str(AQUI))
import escena as E  # noqa: E402

E.tiempos(T, m.dur)
c = E.c
CORTE = c["antes"] - .1                                       # hasta aquí la apertura (S1); después, la línea de tiempo (S2)
E._sim("S1", CORTE)
E._sim("S2", m.dur)
EV = [(t, k) for t, k in E._SIM["S1"]["ev"] if 0 <= t < CORTE] + [(t, k) for t, k in E._SIM["S2"]["ev"] if t >= CORTE]


def fade(x, a=.01, b=.05):
    x = x.copy(); na, nb = int(a * SR), int(b * SR)
    if na: x[:na] *= np.linspace(0, 1, na)
    if nb: x[-nb:] *= np.linspace(1, 0, nb)
    return x


def motor(d, f=48):
    """La banda corriendo: zumbido grave con traqueteo de rodillos."""
    n = int(d * SR); tt = np.arange(n) / SR
    return fade((np.sin(2 * np.pi * f * tt) * .45 + np.sin(2 * np.pi * f * 2.01 * tt) * .18 + banda(ruido(n), 500, 1800) * .06)
                * (.75 + .25 * np.sin(2 * np.pi * 5.5 * tt)), .4, .6)


def soldar(d):
    n = int(d * SR); tt = np.arange(n) / SR
    return fade(banda(ruido(n), 1800, 9000) * (.5 + .5 * np.sign(np.sin(2 * np.pi * 61 * tt))) * (.6 + .4 * np.sin(2 * np.pi * 13 * tt)), .02, .08)


def servo(d=.3, f0=420, f1=900):
    return fade(trazo(d, f0, f1) * .7, .02, .06)


def corte(t, g=.36):
    m.pon(t - .55, soplo(.4, 300, 3000, .6), g * .7)        # entero dentro de la pausa: a t - .3 tapaba el arranque de la frase
    m.pon(t - .52, golpe(84, 44, .3, .4), g * .8)


def palanca(t, g=.3, pan=-.2):
    m.pon(t, tic(.03, 900, 3000), g, pan)
    m.pon(t + .015, toc(260), g * .6, pan)


# la banda: su zumbido sigue la velocidad (lenta «antes», rápida cuando ya nadie alcanza a leer) y se calla al frenar
for t0, t1, f, g in ((0, CORTE, 50, .17), (CORTE, c["ya"], 38, .13), (c["ya"], c["ypasa"] + .6, 48, .16),
                     (c["ypasa"] + .4, c["frenar"] + .25, 62, .19), (c["otra"] + .15, m.dur, 54, .16)):
    m.pon(t0, motor(t1 - t0, f), g)
# el contador sube a 800 mientras ella lo dice
for k in range(14):
    m.pon(.02 + k * .068, tic(.018, 2200 + 180 * k, 7000), .1, -.2 + .03 * k)
m.pon(.98, golpe(70, 36, .7, .3), .42)
# lo que pasa en la banda, tomado de la misma simulación que la imagen
for t, k in EV:
    lento = CORTE <= t < c["ya"] + .2
    if k in ("banda", "pila"):                               # el brazo termina de escribir una caja
        if lento:
            m.pon(t - 1.3, soldar(1.25), .13, .3)
        m.pon(t - .16, servo(.16), .05 if not lento else .09, .3)
        m.pon(t, golpe(96 if k == "banda" else 80, 50, .22, .5), .13 if not lento else .2, .3)
    elif k == "leida":                                       # la lupa suelta una caja ya leída
        fuerte = c["escribe2"] - .2 < t < c["dice"]
        m.pon(t, campana((659.3, 987.8), .9, (1, .35)), .13 if fuerte else .07, -.25)
        m.pon(t, tic(.02, 1500, 5000), .16 if fuerte else .08, -.25)
    elif k == "desvio":
        m.pon(t, soplo(.4, 500, 2600, .4), .07, .45)
    elif k == "mala" and c["errores"] - .3 < t < c["si"]:
        m.pon(t + .45, golpe(58, 30, .7, .15), .22, 0)
        m.pon(t + .45, campana((196, 207.7), 1.3, (1, .8)), .1)
# rótulos y cortes
for clave, g in (("eso", .34), ("haz", .34), ("antes", .36), ("agente", .3), ("dan", .36), ("escribe2", .3), ("resume", .32), ("dice", .34),
                 ("porque", .36), ("ypasa", .36), ("faros", .36), ("cambios2", .28), ("corr", .34), ("si", .34), ("otra", .3)):
    corte(c[clave], g)
m.pon(c["open"] - .1, toc(520), .2)
m.pon(c["diez"] - .1, toc(420), .16)
for i in range(5):                                           # las cinco lámparas que a veces están
    m.pon(c["quince"] + .07 * (3 * i + 2), tic(.025, 900, 3000), .14, -.5)
m.pon(c["ya"] + .1, golpe(74, 38, .5, .4), .42)
m.pon(c["minutos"] + .1, toc(560), .18)
m.pon(c["tarde"], toc(380), .2)
for k in range(6):                                           # los números del tablero, 0 a 5
    m.pon(c["niveles"] - .2 + .2 * k, tic(.02, 1800, 6000), .2, -.3)
    m.pon(c["niveles"] - .18 + .2 * k, campana((330 * 1.122 ** k, 495 * 1.122 ** k), .7, (1, .3)), .08, -.3)
for k in range(4):                                           # suben las palancas hasta el tres
    palanca(c["tres"] - .42 + .14 * k, .3 if k < 3 else .44)
m.pon(c["tres"], campana((440, 660), 1.4, (1, .4)), .13)
m.pon(c["diffs"] - .05, golpe(70, 36, .6, .3), .34)
for d in (.0, .8):                                           # el cuatro intenta prender y se cae
    palanca(c["atora"] - .5 + d + .2, .26)
    m.pon(c["atora"] - .5 + d + .42, toc(170), .2, -.2)
m.pon(c["mudo"], soplo(.5, 300, 2400, .5), .22)
m.pon(c["mudo"] + .02, toc(300), .22)
m.pon(c["leer"], golpe(66, 34, .8, .3), .44)
m.pon(c["leer"] + .02, campana((220, 330), 1.8, (1, .5)), .12)
m.pon(c["ypasa"] + .4, fade(trazo(1.4, 180, 520) * .7, .2, .3), .12)
m.pon(c["faros"], toc(520), .2)
m.pon(c["p31"], golpe(70, 36, .6, .3), .38)
m.pon(c["p54"], golpe(62, 32, .8, .3), .42)
m.pon(c["noprueba"], toc(420), .2)
m.pon(c["frenar"], fade(trazo(.8, 420, 90) * .8, .02, .2), .2)     # la banda se detiene
m.pon(c["frenar"] + .68, golpe(60, 32, .5, .5), .34)
m.pon(c["otra"] + .1, fade(trazo(1.0, 110, 330) * .7, .1, .3), .12)
for d in (.0, .25, .39):                                          # el letrero de la salida parpadea y prende: una pregunta
    m.pon(c["sirve"] + d, tic(.03, 900, 3000), .3)
m.pon(c["sirve"] + .4, campana((440, 622.3), 2.6, (1, .7)), .16)
m.pon(c["sirve"] + 1.3, golpe(52, 26, 1.4, .12), .38)

m.musica([("fabrica", 37, 0, m.dur, .05, 3.2)], nivel=-25.0)
m.cierra()
