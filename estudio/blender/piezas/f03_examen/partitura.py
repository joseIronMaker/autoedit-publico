"""Sonido de f03. PATH=.venv/bin:$PATH .venv/bin/python estudio/blender/piezas/f03_examen/partitura.py [--tiempos]"""
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[2]))
from kit_sonido import *  # noqa: E402,F401

PAUSAS = {"los agentes lo": .3, "si la prueba solo": .5, "en código son": .35, "el equipo de": .5, "y ellos tienen": .45,
          "entonces cómo saben": .45, "escondieron el examen": .45, "le llaman escenarios": .4, "como el examen": .35,
          "y para no": .5, "la calificación tampoco": .5, "pero en stanford": .55, "esconder el examen": .55,
          "mientras alguien sepa": .5}
m = Mezcla("f03_examen", pausas=PAUSAS, cola=3.0, ruta=AQUI).exporta_blender()
T = m.T
if "--tiempos" in sys.argv:
    print("DUR", round(m.dur, 2))
    for l in (AQUI / "guion.txt").read_text(encoding="utf-8").splitlines():
        w = l.split()
        if w:
            print(round(T(" ".join(w[:3])).s, 2), l[:70])
    raise SystemExit

import math

c = {k: T(f).s for k, f in (
    ("examen", "un examen es"), ("tarea", "no hacer la"), ("agentes", "los agentes lo"), ("sila", "si la prueba solo"),
    ("func", "funcionó basta"), ("basta", "basta un programa"), ("si", "sí en código"), ("encod", "en código son"),
    ("ret", "return true"), ("equipo", "el equipo de"), ("sdm", "strongdm lo dejó"), ("nobast", "las pruebas no"),
    ("modelo", "el modelo hace"), ("junto", "y si la prueba"), ("reesc", "reescribirla a"), ("ellos", "y ellos tienen"),
    ("ning1", "ningún humano escribe"), ("escribe", "escribe el código ningún"), ("lolee", "lo lee"), ("lee", "lee entonces"),
    ("entonces", "entonces cómo"), ("escond", "escondieron el examen"), ("llaman", "le llaman"), ("escen", "escenarios historias"),
    ("hist", "historias completas"), ("guard", "guardadas fuera"), ("lejos", "lejos del agente"), ("como", "como el examen"),
    ("guarda", "guarda en el"), ("cajon", "cajón y para"), ("ypara", "y para no"), ("constr", "construyeron una"),
    ("slack", "de slack"), ("jira", "de jira"), ("okta", "de okta"), ("docs", "de los documentos"), ("ahi", "ahí corren"),
    ("miles", "miles de escenarios"), ("calif", "la calificación"), ("paso", "pasó o no"), ("nopaso", "no pasó es"),
    ("esque", "es qué fracción"), ("satis", "satisfecho a"), ("pero", "pero en stanford"), ("stan", "stanford eran"),
    ("kah", "eran kahana"), ("misma", "la misma clase"), ("quees", "escribe el código decide"), ("decide", "decide si"),
    ("fin1", "esconder el examen"), ("fin2", "mientras alguien"), ("alguien", "alguien sepa"), ("preg", "qué preguntar"))}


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


def servo(d=.45, f0=420, f1=900):
    return fade(trazo(d, f0, f1) * .7, .02, .06)


def chicharra(d, f=92):
    """La compuerta en rojo: zumbador grave y áspero, a pulsos."""
    n = int(d * SR); tt = np.arange(n) / SR
    return fade(banda(np.sign(np.sin(2 * np.pi * f * tt)), 80, 1400) * (.5 + .5 * np.sign(np.sin(2 * np.pi * 2.4 * tt))), .02, .08)


def desliza(d, lo=300, hi=1600):
    """Una gaveta de acero corriendo sobre sus rieles."""
    n = int(d * SR); tt = np.linspace(0, 1, n)
    return fade(banda(ruido(n), lo, hi) * (.4 + .6 * tt) * (.8 + .2 * np.sin(2 * np.pi * 31 * tt * d)), .03, .03)


def corte(t, g=.4):
    m.pon(t - .3, soplo(.55, 300, 3000, .7), g)
    m.pon(t - .32, golpe(84, 44, .4, .4), g)


def verde(t, g=.2, pan=.2):
    m.pon(t, tic(.025, 1800, 6000), g * 1.3, pan)
    m.pon(t + .02, campana((659.3, 987.8), 1.1, (1, .4)), g, pan)


def cruces(t0, t1, v, y, esp=2.2, y0=8.8):
    """Instantes en que una caja de la retícula de la imagen (y = y0 + n*esp + v*t % esp) pasa por y."""
    r = ((y - y0) % esp) / v
    k = math.ceil((t0 - r) * v / esp)
    out = []
    while r + k * esp / v < t1:
        out.append(r + k * esp / v)
        k += 1
    return out


# A · la caja pasa en verde, y está vacía
m.pon(0.0, golpe(60, 32, .9, .15), .7)
m.pon(0.0, motor(c["agentes"] - .4, 46), .14)
m.pon(.02, servo(.4, 500, 300), .16)
verde(.42, .26)
m.pon(c["examen"] - .35, servo(.4, 380, 820), .2)
m.pon(c["tarea"] - .08, toc(210), .5)
m.pon(c["tarea"] + .6, soplo(1.4, 140, 900, .3), .16)
# B · el brazo solo baja la tapa
corte(c["agentes"])
m.pon(c["agentes"] - .3, motor(c["sila"] - c["agentes"], 50), .2)
for q in cruces(c["agentes"] - .3, c["sila"] - .35, 1.25, 12.05):
    m.pon(q - .28, servo(.26), .12, .25)
    m.pon(q, golpe(120, 60, .2, .6), .3, .2)
for q in cruces(c["agentes"] - .3, c["sila"] - .35, 1.25, 14.2):
    verde(q, .12, .4)
# C · ¿funcionó? sí, sí, sí
corte(c["sila"], .34)
m.pon(c["sila"] - .3, motor(c["encod"] - c["sila"], 46), .12)
q = c["sila"] + .2
while q < c["basta"] - .5:
    m.pon(q, toc(330), .16, .2)
    q += .7
m.pon(c["func"], toc(392), .3)
m.pon(c["func"] + .16, toc(523), .3)
for i, q in enumerate((c["basta"] - .45, c["basta"] + .8, c["si"])):
    verde(q, .2 + .06 * (i == 2), .1)
# D · return true
corte(c["encod"], .3)
m.pon(c["encod"] - .1, servo(.5, 380, 820), .2)
m.pon(c["encod"] + .6, toc(210), .4)
m.pon(c["ret"] - .03, tic(.03, 1400, 5000), .45)
m.pon(c["ret"], campana((523.3, 784, 1046.5), 2.0, (1, .5, .3)), .2)
m.pon(c["ret"] + .1, fade(np.sin(2 * np.pi * 98 * np.arange(int(1.6 * SR)) / SR) * .5, .1, .9), .16)
# E · las pruebas no bastaban
corte(c["equipo"], .36)
m.pon(c["equipo"] - .3, motor(c["modelo"] - c["equipo"], 42), .13)
m.pon(c["sdm"], golpe(70, 36, .6, .3), .38)
m.pon(c["nobast"], toc(300), .26)
# F · el brazo le cambia la luz a la compuerta
corte(c["modelo"], .36)
t0 = c["modelo"] - .3
m.pon(t0, motor(1.3, 46), .12)
m.pon(t0 + 1.2, golpe(96, 50, .25, .5), .22)
m.pon(t0 + 1.25, chicharra(c["reesc"] - t0 - 1.25), .07, .2)
m.pon(c["junto"] + .7, servo(c["reesc"] - c["junto"] - .7, 300, 760), .2, .2)
m.pon(c["reesc"] + .03, toc(260), .36, .2)
verde(c["reesc"] + .07, .3)
m.pon(c["reesc"] + .5, servo(.8, 760, 320), .12, .2)
# G · las dos reglas: se apagan las lámparas
corte(c["ellos"], .36)
m.pon(c["ellos"] - .3, motor(c["entonces"] - c["ellos"], 50), .13)
for q in cruces(c["ellos"] - .3, c["entonces"] - .35, 1.1, 12.05):
    m.pon(q, golpe(120, 60, .2, .6), .14, .5)
m.pon(c["ning1"], golpe(70, 36, .6, .3), .3)
for q in (c["escribe"], c["lee"]):
    m.pon(q, tic(.03, 900, 3000), .42, -.3)
    m.pon(q + .02, toc(240), .22, -.3)
# H · la banda entra al muro
corte(c["entonces"], .3)
m.pon(c["entonces"] - .3, motor(c["escond"] - c["entonces"], 44), .15)
m.pon(c["entonces"] + .2, soplo(2.2, 120, 900, .8), .16)
# I y J · el cajón, las fichas, una historia completa
corte(c["escond"], .42)
m.pon(c["escond"] + .05, golpe(52, 26, 1.2, .12), .4)
m.pon(c["llaman"] + .05, desliza(.75), .22, -.1)
m.pon(c["llaman"] + .8, golpe(110, 60, .2, .5), .26, -.1)
m.pon(c["escen"], toc(392), .22)
m.pon(c["hist"] - .15, fade(trazo(.5, 500, 900), .02, .1), .22)
for k in range(5):
    m.pon(c["hist"] + .3 + .2 * k, toc(440 * 1.122 ** k), .2, -.3 + .15 * k)
m.pon(c["guard"], fade(trazo(.45, 900, 480), .02, .1), .2)
# K · la grúa: el brazo no alcanza
corte(c["lejos"], .34)
m.pon(c["lejos"] - .3, motor(c["como"] - c["lejos"], 48), .14)
m.pon(c["lejos"] - .1, servo(.6, 300, 700), .16, .5)
m.pon(c["lejos"] + .7, servo(.5, 420, 620), .12, .5)
m.pon(c["lejos"], soplo(2.0, 160, 1400, .7), .18)
# L · se cierra
corte(c["como"], .3)
m.pon(c["guarda"], desliza(c["cajon"] - c["guarda"], 400, 2000), .22)
m.pon(c["cajon"], golpe(74, 38, .5, .6), .44)
m.pon(c["cajon"] + .26, tic(.03, 1200, 4000), .4)
m.pon(c["cajon"] + .3, toc(620), .2)
# M · la ciudad de mentira
corte(c["ypara"], .38)
m.pon(c["ypara"] - .3, motor(c["calif"] - c["ypara"], 54), .13)
m.pon(c["ypara"], soplo(2.4, 200, 2200, .6), .14)
m.pon(c["constr"] - .15, golpe(90, 46, .3, .5), .3)
m.pon(c["constr"] + .2, toc(180), .3, -.3)
m.pon(c["constr"] + .62, toc(160), .24, -.4)
for k, f in enumerate(("slack", "jira", "okta", "docs")):
    m.pon(c[f] - .15, golpe(100, 52, .22, .5), .2, (-.3, .3)[k % 2])
    m.pon(c[f] + .12, tic(.02, 1800, 6000), .3, (-.3, .3)[k % 2])
    m.pon(c[f] + .14, campana((440 * 1.189 ** k, 660 * 1.189 ** k), .9, (1, .4)), .16, (-.3, .3)[k % 2])
m.pon(c["ahi"] - .25, golpe(84, 44, .4, .4), .3)
q = c["ahi"] - .2
while q < c["calif"] - .5:                           # las cajas pasan una fachada cada 3 m / 6 m/s = 0.5 s; cuatro fachadas
    m.pon(q, tic(.02, 2400, 7500), .14, math.sin(q * 7) * .6)
    m.pon(q + .01, toc(700 + 300 * math.sin(q * 5)), .07, math.sin(q * 7) * .6)
    q += .125
m.pon(c["miles"], golpe(66, 34, .7, .3), .38)
# N · pasó o no pasó
corte(c["calif"], .34)
m.pon(c["calif"] - .3, motor(c["esque"] - c["calif"], 46), .12)
verde(c["paso"], .28)
m.pon(c["nopaso"], chicharra(.5, 98), .14)
# O · la aguja
corte(c["esque"], .34)
m.pon(c["esque"] - .28, motor(c["fin1"] - c["esque"], 52), .12)
q = 64.9                                             # T_JUEZ de la escena: una caja por segundo bajo el brazo que califica
while q < c["fin1"] - .4:
    if not (c["misma"] - .3 <= q < c["decide"] - .15) and q > c["esque"] - .2:
        m.pon(q - .25, servo(.25), .08, .3)
        m.pon(q, golpe(104, 54, .22, .5), .17, .3)
        m.pon(q + .06, tic(.015, 3000, 8000), .16, -.1)
    q += 1.0
# P · Kahana: el mismo brazo
corte(c["pero"], .34)
m.pon(c["kah"], golpe(70, 36, .6, .3), .34)
corte(c["misma"], .36)
for q in cruces(c["misma"] - .3, c["decide"] - .2, 1.25, 12.05):
    m.pon(q - .28, servo(.26), .1, .3)
    m.pon(q, golpe(120, 60, .2, .6), .22, .3)
m.pon(c["quees"], toc(330), .26)
corte(c["decide"] + .15, .36)
m.pon(c["decide"], toc(330), .26)
# Q · el cajón cerrado y la lámpara que se prende
corte(c["fin1"], .4)
m.pon(c["fin1"] + .1, soplo(2.4, 120, 800, .5), .16)
m.pon(c["alguien"] - .02, tic(.03, 900, 3000), .5, -.2)
m.pon(c["alguien"], toc(280), .22, -.2)
m.pon(c["alguien"] + .05, campana((330, 495, 660), 2.6, (1, .5, .25)), .16)
m.pon(c["preg"] + 1.0, golpe(52, 26, 1.4, .12), .4)

m.musica([("fabrica", 31.0, 0, m.dur, .05, 3.2)], nivel=-25.0)
m.cierra()
