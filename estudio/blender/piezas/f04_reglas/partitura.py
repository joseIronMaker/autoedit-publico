"""Sonido de f04. PATH=.venv/bin:$PATH .venv/bin/python estudio/blender/piezas/f04_reglas/partitura.py [--tiempos]"""
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[2]))
from kit_sonido import *  # noqa: E402,F401

PAUSAS = {"se llama lauren": .4, "su equipo completo": .35, "y hubo que": .4, "su plática se": .45, "el truco": .5,
          "en las fábricas": .5, "la pieza solo": .45, "ella hizo eso": .5, "cada regla del": .3, "si el agente": .5,
          "prohibieron casi todos": .45, "dos avisos honestos": .55, "y a ella": .4, "no revisa cada": .5,
          "construyó una banda": .45}
m = Mezcla("f04_reglas", pausas=PAUSAS, cola=3.0, ruta=AQUI).exporta_blender()
T = m.T
if "--tiempos" in sys.argv:
    print("DUR", round(m.dur, 2))
    for w in m.W:
        print(round(w["s"], 2), w["w"], end=" | ")
    raise SystemExit

import math
import types

sys.modules.setdefault("bpy", types.ModuleType("bpy"))      # `escena` solo usa bpy dentro de Blender; aquí hacen falta sus tiempos
sys.path.insert(0, str(AQUI))
import escena as E  # noqa: E402

E.tiempos(T, m.dur)
c = E.c


def fade(x, a=.01, b=.05):
    x = x.copy(); na, nb = min(int(a * SR), len(x) // 2), min(int(b * SR), len(x) // 2)
    if na: x[:na] *= np.linspace(0, 1, na)
    if nb: x[-nb:] *= np.linspace(1, 0, nb)
    return x


def motor(d, f=48):
    """La banda corriendo: zumbido grave con traqueteo de rodillos."""
    n = int(d * SR); tt = np.arange(n) / SR
    return fade((np.sin(2 * np.pi * f * tt) * .45 + np.sin(2 * np.pi * f * 2.01 * tt) * .18 + banda(ruido(n), 500, 1800) * .06)
                * (.75 + .25 * np.sin(2 * np.pi * 5.5 * tt)), .4, .6)


def servo(d=.3, f0=420, f1=900):
    return fade(trazo(d, f0, f1) * .7, .02, .06)


def soldar(d):
    n = int(d * SR); tt = np.arange(n) / SR
    return fade(banda(ruido(n), 1800, 9000) * (.5 + .5 * np.sign(np.sin(2 * np.pi * 61 * tt))) * (.6 + .4 * np.sin(2 * np.pi * 13 * tt)), .02, .08)


def chicharra(d, f=92):
    """Alarma de la galga: zumbador grave y áspero, a pulsos."""
    n = int(d * SR); tt = np.arange(n) / SR
    return fade(banda(np.sign(np.sin(2 * np.pi * f * tt)), 80, 1400) * (.5 + .5 * np.sign(np.sin(2 * np.pi * 3.0 * tt))), .02, .08)


def papel(d=.22):
    """Una nota de papel que se va: roce corto y agudo."""
    n = int(d * SR); tt = np.linspace(0, 1, n)
    return fade(banda(ruido(n), 2500, 9000) * (1 - tt) ** 1.5 * (.6 + .4 * np.sin(2 * np.pi * 37 * tt * d)), .005, .05)


def corte(t, g=.34):
    """Golpe de cambio de plano, entero dentro de la pausa (a t - .3 tapaba el arranque de la frase en f02)."""
    m.pon(t - .55, soplo(.4, 300, 3000, .6), g * .7)
    m.pon(t - .52, golpe(84, 44, .3, .4), g * .8)


def verde(t, g=.2, pan=.2):
    m.pon(t, tic(.025, 1800, 6000), g * 1.3, pan)
    m.pon(t + .02, campana((659.3, 987.8), 1.1, (1, .4)), g, pan)


def clic(t, g=.4, pan=-.3):
    """Una lámpara que se prende o se apaga."""
    m.pon(t, tic(.03, 900, 3000), g, pan)
    m.pon(t + .02, toc(240), g * .5, pan)


def cruces(t0, t1, v, y, esp, ref=0.0):
    """Instantes en [t0, t1) en que una caja de la retícula de la imagen (y = j*esp + v*t + ref) pasa por y."""
    out, j = [], math.ceil((y - ref - v * t1) / esp)          # al subir j, la caja pasó antes
    while True:
        q = (y - ref - j * esp) / v
        if q < t0:
            break
        if q < t1:
            out.append(q)
        j += 1
    return sorted(out)


S = {k: c[k] for k in ("sA2", "sB", "sC", "sD", "sE", "sF", "sG", "sH", "sI", "sJ", "sJ2", "sK", "sL", "sL2", "sM", "sN", "sO", "sP")}
# la banda: su zumbido sigue la velocidad de cada plano; calla en el banco, en el molde y cuando la galga la frena
for t0, t1, f, g in ((0, S["sB"], 56, .16), (S["sB"], S["sC"], 46, .07), (S["sC"], S["sD"], 54, .15), (S["sD"], S["sE"], 48, .13),
                     (S["sE"], S["sF"], 46, .08), (S["sF"], S["sG"], 70, .17), (S["sI"], S["sJ"], 44, .12), (S["sJ2"], S["sK"], 48, .12),
                     (S["sK"], c["frena"], 44, .12), (c["kb"], S["sL"], 44, .1), (S["sL"], S["sL2"], 54, .14), (S["sL2"], S["sM"], 52, .15),
                     (S["sM"], S["sN"], 48, .12), (S["sO"], S["sP"], 60, .14), (S["sP"], c["cabe"], 42, .13)):
    m.pon(t0, motor(t1 - t0, f), g)
for clave, g in (("sB", .34), ("sC", .36), ("sD", .34), ("sE", .34), ("sF", .32), ("sG", .38), ("sH", .3), ("sI", .32), ("sJ", .34),
                 ("sK", .34), ("sL", .32), ("sM", .36), ("sN", .34), ("sO", .32), ("sP", .38)):
    corte(S[clave] + .3, g)                                  # S = frase - .3: el golpe cae a frase - .55

# A · la banda llena cruza las galgas y el contador sube a 3,000
m.pon(0.0, golpe(60, 32, .9, .15), .6)
for k in range(13):
    m.pon(.02 + k * .074, tic(.018, 2200 + 180 * k, 7000), .1, -.2 + .03 * k)
m.pon(1.0, golpe(70, 36, .7, .3), .42)
for q in cruces(0, S["sA2"], 2.2, 14.0, 1.3):
    verde(q, .09, .3)
clic(c["sola"] - .35, .28)
m.pon(c["sola"] - .3, campana((330, 495), 1.6, (1, .4)), .1)
# B · su banco
m.pon(c["lauren"] - .05, golpe(70, 36, .6, .3), .36)
m.pon(c["equipode"] - .1, toc(420), .2)
# C · el equipo: 11,000, y los brazos sueldan
for k in range(12):
    m.pon(c["once"] - .35 + k * .07, tic(.018, 2400 + 200 * k, 7500), .11, -.2 + .03 * k)
m.pon(c["t11"], golpe(64, 33, .8, .3), .44)
for q in cruces(S["sC"], S["sD"], 2.0, 12.0, 1.5):
    m.pon(q, golpe(120, 60, .18, .5), .1, .3)
m.pon(c["hechos"] - .1, soldar(S["sD"] - c["hechos"] - .1), .1, .3)
m.pon(c["hechos"] - .15, toc(360), .2)
# D · un brazo saca la caja roja: uno de cada doscientos
m.pon(c["tp"] - .7, servo(.6, 380, 760), .16, .2)
m.pon(c["tp"], golpe(110, 56, .22, .6), .3, .2)
m.pon(c["tp"] + .05, servo(1.1, 760, 300), .14, .3)
m.pon(c["cae"], golpe(72, 38, .5, .5), .42, .3)
m.pon(c["cae"] + .04, campana((196, 207.7), 1.4, (1, .8)), .1, .3)
m.pon(c["deshacer"] - .1, toc(300), .18)
m.pon(c["uno"] - .05, toc(420), .2)
# E · el bote y su caja
m.pon(c["todo"] - .05, toc(300), .2)
m.pon(c["tira"], soplo(.6, 300, 2400, .7), .14, .4)
m.pon(c["basura"], golpe(66, 34, .6, .6), .4, -.1)
m.pon(c["basura"] + .12, golpe(120, 70, .2, .7), .2, -.2)
clic(c["mio"] - .12, .4, .1)
m.pon(c["mio"] - .08, campana((523.3, 784, 1046.5), 2.0, (1, .5, .3)), .14)
# F · no es leer más rápido
m.pon(S["sF"] + .1, fade(trazo(.9, 160, 520) * .7, .1, .3), .1)
for q in cruces(S["sF"], S["sG"], 4.2, 15.0, 1.3):
    m.pon(q, soplo(.2, 500, 3000, .4), .06, 0)
clic(c["noes"] + .02, .44, -.3)
# G y H · el molde
m.pon(S["sG"] + .4, servo(.7, 300, 520), .12)
for tb, tg in ((c["tb1"], c["tg1"]), (c["tb2"], c["tg2"])):
    m.pon(tb - .5, servo(.45, 620, 380), .12)
    m.pon(tb, golpe(150, 90, .16, .8), .34)                   # no entra: metal contra el saliente
    m.pon(tb + .01, toc(180), .3)
    m.pon(tb + .05, chicharra(.36, 98), .07)
    m.pon(tb + .45, servo(max(tg - .3 - tb - .45, .15), 420, 880), .14)
    m.pon(tg, golpe(74, 38, .45, .5), .42)                    # asienta
    verde(tg + .03, .22, 0)
m.pon(c["poka"] + .12, campana((220, 330), 1.8, (1, .5)), .1)
m.pon(c["aprueba"], toc(420), .18)
m.pon(c["tr"], servo(1.0, 360, 700), .12)
clic(c["alguien"] - .02, .44, .2)
# I · la caja entra justa
verde(c["codigo"], .24, 0)
m.pon(c["codigo"] - .25, soplo(.4, 400, 2600, .7), .08)
# J1 · las notas se van y la libreta se cierra
for k in range(6):
    m.pon(c["coment"] + .05 + .09 * k, papel(), .26, -.2 + .08 * k)
m.pon(c["odoc"] + .2, papel(.45), .16)
m.pon(c["nadie"], golpe(96, 52, .3, .5), .4)
m.pon(c["nadie"] + .01, toc(200), .3)
clic(c["lee"] + .15, .36, -.2)
# J2 · las galgas caen sobre la banda y se atornillan
for k in range(3):
    td = c[f"td{k}"]
    m.pon(td - .28, soplo(.3, 200, 1800, .9), .12, -.2 + .2 * k)
    m.pon(td, golpe(58 - 4 * k, 30, .7, .5), .5, -.2 + .2 * k)
    m.pon(td + .01, toc(150 + 20 * k), .3, -.2 + .2 * k)
    for q in range(7):
        m.pon(td + .15 + q * .085, tic(.015, 1500, 5000), .16, -.2 + .2 * k)
    m.pon(c["auto"] + .12 * k, tic(.02, 1800, 6000), .28, -.2 + .2 * k)
    m.pon(c["auto"] + .12 * k + .01, toc(440 * 1.122 ** k), .16, -.2 + .2 * k)
verde(c["pasa"], .22, -.1)
# K · el brazo la tuerce, la galga la frena, la placa dice cuál regla
m.pon(c["si"], servo(c["rompe"] - c["si"], 320, 240), .16, .2)
m.pon(c["rompe"], toc(170), .26, .2)
m.pon(c["frena"], golpe(140, 60, .3, .9), .46)
m.pon(c["frena"] + .01, golpe(62, 32, .7, .3), .4)
m.pon(c["frena"] + .03, fade(trazo(.6, 300, 70) * .8, .01, .2), .14)       # la banda se para
m.pon(c["frena"] + .12, chicharra(c["dice"] - c["frena"] - .2, 92), .06)
for d in (0, .16, .32):
    m.pon(c["dice"] + d, toc(880), .16, -.1)                # la placa avisa
m.pon(c["ka"] - .4, servo(.4, 380, 760), .14, .2)
m.pon(c["ka"], servo(c["kb"] - c["ka"], 760, 420), .14, .2)
m.pon(c["kb"], golpe(110, 56, .2, .5), .22, .2)
# L1 · la galga barre las notas
for j in range(-40, 40):
    q = (E.Y_BARRE - j * 1.3) / 2.0
    if S["sL"] <= q < S["sL2"] and j % 4:
        m.pon(q, papel(.2), .26, -.2)
        m.pon(q, tic(.015, 1800, 6000), .14, -.1)
# L2 · todo corre solo
for q in cruces(S["sL2"], S["sM"], 1.8, 14.0, 1.5):
    verde(q, .1, 0)
m.pon(c["reglas"] - .05, toc(420), .18)
# M · lo que se cuenta y lo que no
clic(c["dos"], .3, .2)
m.pon(c["dos"] + .02, campana((196, 207.7), 1.6, (1, .8)), .1, .2)
m.pon(c["uno2"] - .05, toc(420), .2)
m.pon(c["cuenta"], toc(300), .16)
for q in cruces(c["nolo"] - .3, S["sN"], 1.4, E.YP, 1.6):
    m.pon(q - .3, soldar(.6), .13, -.3)
    m.pon(q, golpe(110, 56, .2, .5), .14, -.3)
m.pon(c["nolo"], toc(240), .2)
# N · seis meses: seis focos y la banda acelera
m.pon(S["sN"], motor(S["sO"] - S["sN"], 40), .08)
m.pon(S["sN"] + .3, fade(trazo(2.2, 110, 420) * .8, .2, .3), .12)
for k in range(6):
    m.pon(c["seis"] - .95 + .2 * k, tic(.02, 1800, 6000), .2, -.3 + .1 * k)
    m.pon(c["seis"] - .94 + .2 * k, toc(330 * 1.122 ** k), .12, -.3 + .1 * k)
m.pon(c["seis"] + .05, golpe(70, 36, .6, .3), .36)
# O · la lámpara se apaga
clic(c["revisa"] - .02, .46, -.3)
for q in cruces(S["sO"], S["sP"], 3.0, 14.0, 1.4):
    verde(q, .07, .2)
# P · no cabe
m.pon(c["cabe"], golpe(140, 60, .3, .9), .5)
m.pon(c["cabe"] + .01, golpe(56, 28, 1.0, .3), .46)
m.pon(c["cabe"] + .03, fade(trazo(.6, 300, 70) * .8, .01, .2), .14)
m.pon(c["cabe"] + .15, chicharra(.9, 92), .05)
m.pon(c["cabe"] + .7, servo(.8, 380, 760), .12, .2)
m.pon(c["cabe"] + 1.5, golpe(52, 26, 1.4, .12), .38)

m.musica([("fabrica", 44.0, 0, m.dur, .05, 3.2)], nivel=-25.0)
m.cierra()
