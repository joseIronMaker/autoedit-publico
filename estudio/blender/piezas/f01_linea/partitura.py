"""Sonido de f01. PATH=.venv/bin:$PATH .venv/bin/python estudio/blender/piezas/f01_linea/partitura.py [--tiempos]"""
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[2]))
from kit_sonido import *  # noqa: E402,F401

PAUSAS = {"es de fanuc": .3, "y en dos mil veintiséis": .55, "funciona como": .45, "un agente lo": .3, "y por el otro": .3,
          "así describe": .5, "y la idea": .5, "en mil novecientos": .35, "lo nuevo es": .45,
          "y las personas": .55, "ya no construyen": .5, "construyen la fábrica": .3}
m = Mezcla("f01_linea", pausas=PAUSAS, cola=3.0, ruta=AQUI).exporta_blender()
T = m.T
if "--tiempos" in sys.argv:
    print("DUR", round(m.dur, 2))
    for l in (AQUI / "guion.txt").read_text(encoding="utf-8").splitlines():
        w = l.split()
        if w:
            print(round(T(" ".join(w[:3])).s, 2), l[:70])
    raise SystemExit

import math

c = {k: T(f).s for k, f in (("fanuc", "es de fanuc"), ("dias", "hasta treinta"), ("oscura", "le dicen fábrica"),
     ("y2026", "y en dos mil veintiséis"), ("fabrica", "esa misma"), ("soft", "de software"), ("banda", "funciona como"),
     ("pedido", "entra un pedido"), ("sale", "y por el otro"), ("programa", "sale un programa"), ("warp", "así describe"),
     ("factory", "factory y augment"), ("strong", "strongdm publicó"), ("idea", "y la idea"), ("a1968", "en mil novecientos"),
     ("hitachi", "un año después"), ("pero", "pero en aquellas"), ("nuevo", "lo nuevo es"), ("personas", "y las personas"),
     ("ya", "ya no construyen"), ("constr", "construyen la fábrica"))}
ag = [T(f).s for f in ("un agente lo", "otro escribe el plan", "otro escribe el código", "otro lo revisa", "otro lo prueba")]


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
    """Arco de soldadura: chisporroteo áspero que entra y sale."""
    n = int(d * SR); tt = np.arange(n) / SR
    return fade(banda(ruido(n), 1800, 9000) * (.5 + .5 * np.sign(np.sin(2 * np.pi * 61 * tt))) * (.6 + .4 * np.sin(2 * np.pi * 13 * tt)), .02, .08)


def servo(d=.45, f0=420, f1=900):
    """Un brazo que se mueve: silbido eléctrico que sube y un tope."""
    return fade(trazo(d, f0, f1) * .7, .02, .06)


def corte(t, g=.42):
    m.pon(t - .3, soplo(.55, 300, 3000, .7), g)
    m.pon(t - .32, golpe(84, 44, .4, .4), g)


# A · a oscuras: soldadura por ráfagas (las mismas ráfagas que la imagen: periodo 1/0.55 s, 78% encendido)
m.pon(0.0, golpe(60, 32, .9, .15), .8)
k = 0
while k / .55 < c["y2026"] - .4:
    m.pon(k / .55, soldar(.78 / .55 - .05), .2, .25)
    k += 1
m.pon(c["dias"] + .3, golpe(70, 36, .6, .3), .4)
m.pon(c["oscura"] + .35, soplo(1.6, 140, 1200, .3), .25)
# B · la banda se enciende, estación por estación
corte(c["y2026"])
m.pon(c["y2026"], motor(c["sale"] + 3.4 - c["y2026"]), .2)
for k in range(5):
    t = c["y2026"] + .25 + .42 * k
    m.pon(t, np.concatenate([tic(.02, 1800, 6000) * .8, np.zeros(int(.012 * SR))]), .3, -.3 + .15 * k)
    m.pon(t + .02, campana((392 * 1.122 ** k, 587.3 * 1.122 ** k), 1.2, (1, .4)), .16, -.3 + .15 * k)
m.pon(c["fabrica"] + .55, golpe(66, 34, .7, .3), .4)
# C y D · el pedido recorre las cinco estaciones
corte(c["banda"], .3)
m.pon(c["pedido"] + .25, campana((440, 660), 1.0, (1, .4)), .14)
for k in range(5):
    m.pon(ag[k] - .3, servo(.3), .2, .2)
    m.pon(ag[k], golpe(90 + 8 * k, 48, .3, .5), .42, .1)
    m.pon(ag[k] + .03, campana((523.3 * 1.122 ** k, 784 * 1.122 ** k), 1.1, (1, .35)), .2)
    m.pon(ag[k] + .45, servo(.35, 900, 480), .14, .2)
# E · sale un programa
corte(c["sale"], .3)
m.pon(c["programa"] + .3, campana((523.3, 659.3, 784, 1046.5), 2.2, (1, .6, .5, .3)), .22)
# F · la línea entera
corte(c["warp"], .32)
m.pon(c["warp"], motor(c["a1968"] - c["warp"] - .2, 52), .22)
t = c["warp"] + .4
while t < c["a1968"] - .6:                       # las cajas pasan una estación cada ESP / v = 3 / 1.7 s
    m.pon(t, golpe(96, 50, .25, .5), .16, math.sin(t * 3) * .5)
    m.pon(t - .25, servo(.25), .07, math.sin(t * 3) * .5)
    t += 3 / 1.7 / 2
for f in ("warp", "factory", "strong"):
    m.pon(c[f] + (.55 if f == "warp" else 0), toc(520), .22)
# H · 1969: banda lenta, lámparas de banco
corte(c["a1968"], .34)
m.pon(c["a1968"], motor(c["nuevo"] + 1.7 - c["a1968"], 38), .15)
m.pon(c["a1968"] + .1, golpe(70, 36, .6, .3), .35)
m.pon(c["hitachi"], golpe(70, 36, .6, .3), .3)
for k in range(5):                               # se apagan una por una
    m.pon(c["nuevo"] + .1 + .27 * k, tic(.03, 900, 3000), .34, -.4 + .2 * k)
    m.pon(c["nuevo"] + .12 + .27 * k, toc(300 - 20 * k), .16, -.4 + .2 * k)
# el presente y el banco que queda
corte(c["nuevo"] + 1.7, .26)
m.pon(c["nuevo"] + 1.7, motor(m.dur - c["nuevo"] - 2.2, 52), .18)
corte(c["personas"], .28)
m.pon(c["personas"] - .05, tic(.03, 900, 3000), .4)
m.pon(c["personas"], campana((330, 495), 2.0, (1, .4)), .14)
m.pon(c["constr"] + .2, soplo(3.0, 140, 1100, .5), .14)
m.pon(c["constr"] + 1.6, golpe(52, 26, 1.4, .12), .4)

m.musica([("fabrica", 0, 0, m.dur, .05, 3.2)], nivel=-25.0)
m.cierra()
