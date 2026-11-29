"""Sonido de f05. PATH=.venv/bin:$PATH .venv/bin/python estudio/blender/piezas/f05_maquina/partitura.py [--tiempos]"""
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[2]))
from kit_sonido import *  # noqa: E402,F401

PAUSAS = {"pasó en warp": .35, "lo normal sería": .45, "no hicieron eso": .4, "porque en warp": .45, "otro sistema leyó": .5,
          "una persona lo": .45, "es la regla": .55, "y la idea": .5, "strongdm publicó": .3, "el producto ya": .5,
          "zach lloyd": .55, "y fue honesto": .45, "el trabajo no": .55, "subió un piso": .45}
m = Mezcla("f05_maquina", pausas=PAUSAS, cola=3.0, ruta=AQUI).exporta_blender()
T = m.T
if "--tiempos" in sys.argv:
    print("DUR", round(m.dur, 2))
    for l in (AQUI / "guion.txt").read_text(encoding="utf-8").splitlines():
        w = l.split()
        if w:
            print(round(T(" ".join(w[:3])).s, 2), l[:70])
    if "--palabras" in sys.argv:
        print(" ".join(f"{w['w']}@{w['s']:.2f}" for w in m.W))
    raise SystemExit

import math
import types

sys.modules.setdefault("bpy", types.ModuleType("bpy"))      # `escena` solo usa bpy dentro de Blender; aquí se leen sus tiempos
sys.path.insert(0, str(AQUI))
import escena as E  # noqa: E402

E.tiempos(T, m.dur)
c, TS = E.c, E.TS


def fade(x, a=.01, b=.05):
    x = x.copy(); na, nb = int(a * SR), int(b * SR)
    if na: x[:na] *= np.linspace(0, 1, na)
    if nb: x[-nb:] *= np.linspace(1, 0, nb)
    return x


def motor(d, f=48):
    """La nave de fondo: zumbido grave con traqueteo de rodillos."""
    n = int(d * SR); tt = np.arange(n) / SR
    return fade((np.sin(2 * np.pi * f * tt) * .45 + np.sin(2 * np.pi * f * 2.01 * tt) * .18 + banda(ruido(n), 500, 1800) * .06)
                * (.75 + .25 * np.sin(2 * np.pi * 5.5 * tt)), .4, .6)


def soldar(d):
    n = int(d * SR); tt = np.arange(n) / SR
    return fade(banda(ruido(n), 1800, 9000) * (.5 + .5 * np.sign(np.sin(2 * np.pi * 61 * tt))) * (.6 + .4 * np.sin(2 * np.pi * 13 * tt)), .02, .08)


def servo(d=.3, f0=420, f1=900):
    return fade(trazo(d, f0, f1) * .7, .02, .06)


def desliza(d, lo=300, hi=1600):
    """Algo de acero que corre sobre un riel, o papel que se desenrolla (con lo/hi más altos)."""
    n = int(d * SR); tt = np.linspace(0, 1, n)
    return fade(banda(ruido(n), lo, hi) * (.4 + .6 * np.sin(np.pi * tt)) * (.8 + .2 * np.sin(2 * np.pi * 31 * tt * d)), .04, .06)


def corte(t, g=.36, ant=.55):
    """Golpe de corte, entero dentro de la pausa (a t - 0.3 tapaba el arranque de la frase en el capítulo 2)."""
    m.pon(t - ant, soplo(.38, 300, 3000, .6), g * .7)
    m.pon(t - ant + .03, golpe(84, 44, .3, .4), g * .8)


def palanca(t, g=.3, pan=0.0):
    m.pon(t, tic(.03, 900, 3000), g, pan)
    m.pon(t + .015, toc(260), g * .6, pan)


def cerca(t):
    """Qué tan cerca de la estación ESCRIBE está la cámara en el segundo t (para el volumen de sus ruidos)."""
    for a, b, g in ((0, c["k_B"], 1.0), (c["k_C"], c["k_D"], .7), (c["k_F1"], c["k_F2"], .45), (c["k_F3"], c["k_F4"], .7),
                    (c["k_G2"], c["k_H1"], 1.0), (c["k_H1"], c["k_H2"], .6), (c["k_H2"], c["k_I"], 1.0)):
        if a <= t < b:
            return g
    return .3


# ---- la banda: un salto por estación (el mismo `TS` que la imagen), el brazo que baja y su soldadura
m.pon(0.0, motor(m.dur - .4, 48), .13)
for i, ts in enumerate(TS):
    sig = TS[i + 1] if i + 1 < len(TS) else m.dur
    if ts + E.MOV < 0 or ts > m.dur - 2.2:
        continue
    g = cerca(ts)
    if ts > 0:
        m.pon(ts, desliza(E.MOV, 180, 900), .04 + .1 * g)                 # la banda corre
    m.pon(ts + E.MOV - .03, golpe(96, 50, .22, .5), .03 + .17 * g, -.2)    # y se detiene: las cajas quedan en su estación
    lee = ts >= c["fix"] - .2                                            # después del cambio el brazo primero lee
    baja = ts + (1.75 if lee else .95)
    if lee and g > .5:
        m.pon(ts + .2, servo(.32, 500, 760), .12 * g, .2)                # gira hacia el tablero
        for k in range(6):
            m.pon(ts + .7 + .133 * k, tic(.02, 2600, 7000), .16 * g, .1)  # lee renglón por renglón
        m.pon(ts + 1.5, servo(.28, 760, 520), .1 * g, .2)
    m.pon(baja, servo(.24), .1 + .08 * g, .25)
    m.pon(baja + .24, golpe(110, 56, .2, .5), .03 + .15 * g, .25)
    d = sig - .6 - (baja + .3)
    if d > .3 and g > .5:
        m.pon(baja + .3, soldar(d), .09 * g, .25)
    m.pon(sig - .6, servo(.3, 900, 480), .06 + .05 * g, .25)

# A · 37 veces: el contador sube y cae en 37; el piloto del tablero parpadea sin que nadie lo lea
m.pon(0.0, golpe(60, 32, .9, .15), .7)
for k in range(7):
    m.pon(.02 + .6 * (k + 1) / 8, tic(.02, 2200, 7000), .18)               # el contador: 31, 32... 37
m.pon(.6, golpe(72, 38, .5, .35), .4)
m.pon(.62, campana((233.1, 349.2), 1.6, (1, .5)), .16)
k = 0
while k / 1.1 < c["k_B"] - .3:
    if k / 1.1 > c["k_A2"]:
        m.pon(k / 1.1, toc(700), .1, .5)
    k += 1
m.pon(c["sinleer"] - .05, toc(300), .3, .3)
# B · Warp: la línea desde arriba
corte(c["paso"], .32, .65)
m.pon(c["warp"] - .1, toc(520), .1)
m.pon(c["fabag"] - .1, campana((392, 587.3), 1.4, (1, .4)), .12)
# C · lo normal: un banco, una lámpara, una por una
corte(c["normal"], .26, .7)
palanca(c["normal"] + .2, .13, .2)
for k in range(36):
    m.pon(c["unopor"] + .045 * k, tic(.015, 1800 + 40 * k, 6000), .05, -.3 + .6 * k / 36)
palanca(c["nohic"] - .15, .36, .2)                                        # se apaga, en la pausa: «no hicieron eso»
m.pon(c["nohic"] - .11, golpe(64, 34, .5, .2), .24)
# D · la cámara sube al entrepiso y la mesa de planos se enciende
m.pon(c["k_D"] - .1, soplo(c["porque"] - c["k_D"], 160, 1500, .7), .16)
m.pon(c["archivo"] + .42, campana((261.6, 392, 523.3), 1.2, (1, .6, .4)), .07)
m.pon(c["tambien"] + .1, toc(480), .2)
# E · qué agente, qué herramientas, qué instrucciones
corte(c["ahi"], .14, .5)
for k, clave in enumerate(("qagente", "qherr", "qinst")):
    m.pon(c[clave] - .06, tic(.025, 2000, 6500), .1)
    m.pon(c[clave] - .04, campana((523.3 * 1.189 ** k, 784 * 1.189 ** k), .9, (1, .35)), .08)
# F · otro sistema lee los registros, encuentra el patrón y propone un cambio: a la fábrica
corte(c["otro"], .24, .45)
m.pon(c["leyo"] - .55, fade(trazo(c["patron"] - c["leyo"] + .35, 300, 1200) * .5, .1, .1), .06, .3)
for k in range(2):
    m.pon(c["patron"] + .16 * k, toc(660), .05, .4)
m.pon(c["patron"] + .02, golpe(80, 42, .4, .3), .08)
m.pon(c["propuso"] - .5, servo(.45, 600, 1100), .16, .3)
m.pon(c["propuso"] + .02, tic(.03, 1500, 5000), .3, .2)
m.pon(c["propuso"] + .1, servo(.9, 1100, 700), .13, .0)
m.pon(c["propuso"] + 1.0, toc(420), .32, -.2)
m.pon(c["noal"] - .12, golpe(70, 36, .4, .3), .3)
m.pon(c["f_ala"], golpe(66, 34, .6, .3), .34)
m.pon(c["f_ala"] + .03, campana((392, 587.3, 784), 1.0, (1, .5, .3)), .07)
# G · una persona lo revisa; la estación se reacomoda y la siguiente corrida empieza leyendo
palanca(c["persona"] - .12, .34, -.1)                                     # en la pausa: se prende la lámpara del que revisa
m.pon(c["persona"] - .09, campana((330, 495), 1.2, (1, .4)), .06)
m.pon(c["aprob"], toc(360), .12)
m.pon(c["fix"], desliza(1.1, 260, 1300), .12, .2)                         # el tablero corre por el riel
m.pon(c["fix"] + 1.08, golpe(120, 60, .25, .6), .15, -.2)
# H · la regla más vieja; de la pila a la máquina
corte(c["regla"], .28, .7)
m.pon(c["sila"] + .7, golpe(72, 38, .5, .35), .14)
m.pon(c["noarr"] - .1, soplo(c["arregla"] - c["noarr"] + .15, 200, 1800, .8), .1)
m.pon(c["f_arregla"], golpe(62, 32, .8, .25), .42)
m.pon(c["f_arregla"] + .03, campana((293.7, 440, 587.3), 2.2, (1, .5, .35)), .15)
# I y J · más lejos: el embalaje de StrongDM, sus tres pliegos, y el brazo que construye con ellos
corte(c["idea"], .26, .7)
m.pon(c["k_I"], soplo(c["k_J1"] - c["k_I"], 180, 1600, .7), .12)
m.pon(c["cae"], fade(trazo(.68, 260, 140) * .5, .03, .05), .22, -.3)        # rechina la bisagra
m.pon(c["cae"] + .85 * .82, golpe(58, 30, .5, .5), .36, -.3)                # y el frente cae al suelo (en la pausa)
m.pon(c["notrae"] - .05, campana((196, 293.7), 1.2, (1, .5)), .06)
for k in range(3):
    m.pon(c["trae"] + .05 + .22 * k, desliza(1.1, 1400, 6000), .04, -.4 + .3 * k)
    m.pon(c["trae"] + 1.12 + .22 * k, toc(340 + 60 * k), .045, -.4 + .3 * k)
m.pon(c["selos"] - .1, servo(.45, 420, 820), .17, .2)
for k in range(3):
    m.pon(c["selos"] + .35 + .3 * k, tic(.025, 2400, 7000), .08, -.3 + .3 * k)
    m.pon(c["selos"] + .37 + .3 * k, toc(640 + 80 * k), .06, -.3 + .3 * k)
m.pon(c["constr"] - .4, servo(.6, 500, 950), .16, .2)
m.pon(c["obra0"] - .04, golpe(110, 56, .2, .5), .28, .3)
m.pon(c["obra0"], soldar(c["obra1"] - c["obra0"]), .07, .3)
m.pon(c["obra1"], campana((659.3, 987.8), .9, (1, .4)), .13, .3)
# K · el producto ya no es el programa: es el plano
m.pon(c["producto"] + .9, soplo(c["plano"] - c["producto"] - .9, 200, 1800, .8), .13)
m.pon(c["f_plano"], golpe(62, 32, .6, .25), .4)
m.pon(c["f_plano"] + .03, campana((261.6, 392, 523.3, 784), 1.1, (1, .6, .45, .3)), .1)
# L · Lloyd se lo escribe a su equipo: ingenieros de fábrica
corte(c["zach"], .22, .85)
for k in range(6):
    m.pon(c["equipo"] - .3 + .2 * k, fade(banda(ruido(int(.16 * SR)), 2500, 7000), .02, .06), .1, -.2)   # la pluma
m.pon(c["yano"] + .5, toc(480), .2)
m.pon(c["somos"] - .5, soplo(1.0, 220, 2000, .6), .13)
m.pon(c["remate"], golpe(64, 34, .7, .3), .38)
m.pon(c["remate"] + .03, campana((293.7, 440, 587.3), 2.0, (1, .5, .35)), .14)
# M · a medias: se prenden lámparas en la línea
corte(c["honesto"], .24, .65)
for k in range(4):
    palanca(c["medias"] + .12 + .1 * k, .24, -.5 + .3 * k)
m.pon(c["tercio"] + .15, golpe(70, 36, .6, .3), .16)
# N · el trabajo no desapareció: la cámara sube un piso y allá arriba se prende la lámpara
corte(c["trabajo"], .18, .75)
m.pon(c["trabajo"] + .3, soplo(c["subio"] - c["trabajo"] - .75, 140, 1300, .8), .13)
palanca(c["subio"] - .12, .45)                                            # en la pausa, justo antes de «subió un piso»
m.pon(c["subio"] - .09, campana((220, 330, 440), 3.2, (1, .5, .35)), .11)
m.pon(c["f_piso"] + .1, golpe(52, 26, 1.4, .12), .42)

m.musica([("fabrica", 18.0, 0, m.dur, .05, 3.2)], nivel=-25.0)
m.cierra()
