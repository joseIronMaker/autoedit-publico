"""Sonido de f06. PATH=.venv/bin:$PATH .venv/bin/python estudio/blender/piezas/f06_luz/partitura.py [--tiempos]"""
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[2]))
from kit_sonido import *  # noqa: E402,F401

PAUSAS = {"agentes escribiendo": .35, "meses después": .5, "y para arreglarlo": .4, "su fundador": .4, "volvieron a prender": .55,
          "el director de": .3, "ahora mira dos": .5, "en robinhood": .4, "pero los permisos": .35,
          "en warp": .4, "te acuerdas de": .55, "treinta no para": .45, "la pregunta nunca": .55,
          "es cuál dejas": .55}
m = Mezcla("f06_luz", pausas=PAUSAS, cola=3.4, ruta=AQUI).exporta_blender()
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
    ("hl", "humanlayer apagó"), ("completo", "por completo"), ("ag1", "agentes escribiendo"), ("ag2", "agentes revisando"),
    ("nadie", "y nadie leyendo"), ("meses", "meses después"), ("sitio", "su sitio"), ("cayo", "se cayó"), ("ypara", "y para arreglarlo"),
    ("fund", "su fundador"), ("dex", "dex horthy"), ("casi", "casi dos semanas"), ("volv", "volvieron a prender"), ("hoy", "hoy revisan"),
    ("revisan", "revisan otra"), ("ydec", "y deciden"), ("deciden", "deciden más"), ("empiece", "empiece"), ("cuenta", "y está la"),
    ("sdm", "strongdm dice"), ("mil", "mil dólares"), ("dir", "el director"), ("cr", "coderabbit dice"), ("cuarto", "un cuarto"),
    ("millon", "millón al"), ("ahora", "ahora mira"), ("rob", "en robinhood"), ("seis", "seis de cada"), ("pero", "pero los permisos"),
    ("decide", "decide una persona"), ("warp", "en warp"), ("warp2", "warp una"), ("plan", "revisa el plan"),
    ("res", "revisa el resultado"), ("yuna", "y una persona"), ("estas", "estas no"), ("apagaron2", "apagaron lo que"), ("ydej", "y dejaron"), ("luzd", "luz donde"),
    ("decidir", "decidir"), ("te", "te acuerdas"), ("trabaja", "trabaja sola"), ("hasta", "hasta treinta"), ("treinta2", "treinta no"),
    ("nopara", "no para siempre"), ("preg", "la pregunta"), ("apagar", "apagar la luz"), ("es", "es cuál"), ("cual", "cuál dejas"),
    ("dejas", "dejas prendida"), ("prend", "prendida"))}
V, ESP = 1.6, 3.0                                # la banda de la imagen
c["para"], c["arranca"] = c["sitio"], c["volv"] + .2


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


def servo(d=.45, f0=420, f1=900):
    return fade(trazo(d, f0, f1) * .7, .02, .06)


def chicharra(d, f=92):
    """La torreta: zumbador grave y áspero, a pulsos (una vuelta de la torreta = un pulso)."""
    n = int(d * SR); tt = np.arange(n) / SR
    return fade(banda(np.sign(np.sin(2 * np.pi * f * tt)), 80, 1400) * (.5 + .5 * np.sign(np.sin(2 * np.pi * 2.3 * tt))), .02, .12)


def corte(t, g=.4, ant=.3):
    m.pon(t - ant, soplo(.55, 300, 3000, .7), g)
    m.pon(t - ant - .02, golpe(84, 44, .4, .4), g)


def interruptor(t, g=.3, pan=0.0, f=300):
    """Un foco o una lámpara que cambia: clic de relevador y un golpe sordo."""
    m.pon(t, tic(.03, 900, 3000), g, pan)
    m.pon(t + .02, toc(f), g * .5, pan)


def lampara(t, notas=(330, 495), g=.14, pan=-.2):
    """Una lámpara de banco que se prende: alguien se sienta a mirar."""
    m.pon(t, tic(.03, 900, 3000), .4, pan)
    m.pon(t + .03, campana(notas, 2.0, (1, .4)), g, pan)


def av(t):
    ts, tr = c["para"], c["arranca"]
    if t < ts: return V * t
    a = V * ts
    if t < ts + .35: return a + V * ((t - ts) - (t - ts) ** 2 / .7)
    a += V * .175
    if t < tr: return a
    if t < tr + 1: return a + V * (t - tr) ** 2 / 2
    return a + V * .5 + V * (t - tr - 1)


def pasos(t0, t1, y):
    """Instantes en que una caja de la banda (y = -16 + (i*3 + av) % 60) pasa por y: ahí baja el brazo de esa estación."""
    out, t, ant = [], t0, None
    while t < t1:
        f = (av(t) - (y + 16)) % ESP
        if ant is not None and f < ant - 1:
            out.append(t)
        ant, t = f, t + .01
    return out


def ola(t0, t1, g=.26, sube=False):
    """Los nueve focos que se ven, uno por uno (los mismos instantes que la imagen)."""
    for k in range(9):
        u = k / 8
        interruptor(t0 + (t1 - t0) * u, g, -.5 + u if sube else .5 - u, 260 + 22 * k if sube else 420 - 22 * k)


# A · los focos se apagan de lejos hacia la cámara; la banda sigue
m.pon(0.0, golpe(60, 32, .9, .15), .7)
m.pon(0.0, motor(c["para"] + .1, 48), .17)
ola(.2, c["completo"] + .15)
m.pon(c["completo"] + .17, golpe(58, 30, .9, .2), .45)
m.pon(c["completo"] + .2, soplo(1.5, 120, 900, .2), .2)
# B1 · agentes escribiendo, agentes revisando: los brazos bajan sobre cada caja
for k, y in ((2, 12.0), (3, 18.0)):
    for q in pasos(c["ag1"] - .1, c["nadie"] - .2, y):
        m.pon(q - .28, servo(.26), .12, .3)
        m.pon(q, golpe(96 + 8 * k, 50, .25, .5), .2, .3)
corte(c["ag1"], .24, .58)
m.pon(c["ag1"] + .35, campana((392, 587.3), 1.0, (1, .4)), .09, .2)
m.pon(c["ag2"] + .33, campana((440, 659.3), 1.0, (1, .4)), .09, -.1)
# B2 · el banco apagado: solo pasan cajas
corte(c["nadie"], .26)
for q in pasos(c["nadie"], c["meses"] - .4, 12.0):
    m.pon(q, toc(240), .2, .4)
m.pon(c["nadie"] + .45, soplo(1.8, 140, 900, .3), .16)
# C · el sitio se cae: frenazo, torreta
corte(c["meses"], .34)
m.pon(c["para"] - .03, fade(trazo(.4, 1500, 260) * .7, .01, .1), .3)
m.pon(c["para"] + .12, golpe(70, 30, .8, .5), .5)
m.pon(c["para"] + .16, fade(banda(ruido(int(.5 * SR)), 300, 2400), .01, .4), .22)
m.pon(c["para"], chicharra(c["ypara"] - .5 - c["para"]), .2)
# D y E · la linterna en la bodega
corte(c["ypara"], .3)
m.pon(c["ypara"] - .08, tic(.03, 1200, 4000), .4, .2)
m.pon(c["ypara"] - .1, soplo(c["volv"] - c["ypara"] - .3, 90, 700, .5), .12)
q = c["ypara"] + .5
while q < c["fund"] - .5:                        # pasos lentos de la cámara entrando
    m.pon(q, toc(150), .18, .15 * math.sin(q * 5))
    q += .75
corte(c["fund"], .26)
d = 2.7 / 2
q = c["fund"] - .1 + d / 2
while q < c["volv"] - .5:                        # el haz cambia de lado: caja por caja
    m.pon(q, tic(.025, 1400, 5000), .16, .4 * math.sin(q * 2.3))
    m.pon(q + .02, toc(430), .1, .4 * math.sin(q * 2.3))
    q += d
# F · vuelven los focos, arranca la banda, se prenden dos bancos
corte(c["volv"], .36)
ola(c["volv"] - .08, c["volv"] + .65, .28, sube=True)
m.pon(c["volv"] - .06, golpe(64, 34, .8, .3), .4)
m.pon(c["arranca"], motor(c["ahora"] + .6 - c["arranca"], 50), .17)
lampara(c["hoy"] - .15, (392, 587.3))
lampara(c["ydec"] - .15, (330, 495))
m.pon(c["empiece"] + .4, servo(.5, 380, 860), .16, .3)
m.pon(c["empiece"] + 1.0, golpe(100, 52, .25, .5), .18, .3)
# G · el medidor
corte(c["cuenta"], .3)
nodos = [(0, .15), (c["cuenta"], .25), (c["mil"] - 1.3, .5), (c["mil"], 1.4), (c["dir"], 1.4), (c["cuarto"], 2.0), (c["millon"], 4.5),
         (c["ahora"], 4.5), (c["ahora"] + 1.2, .6), (m.dur + 1, .6)]


def vueltas(t):
    a = 0.0
    for (t0, v0), (t1, v1) in zip(nodos, nodos[1:]):
        if t <= t0: break
        tt = min(t, t1)
        a += (v0 + v0 + (v1 - v0) * (tt - t0) / (t1 - t0)) / 2 * (tt - t0)
    return a


q, ant = c["cuenta"] - .1, None
while q < c["ahora"] - .15:                      # un clic por vuelta del disco
    n = math.floor(vueltas(q))
    if ant is not None and n != ant:
        m.pon(q, tic(.012, 2500, 8000), .1, -.2)
    ant, q = n, q + .004
m.pon(c["mil"] - 1.3, fade(trazo(1.5, 500, 1100) * .5, .3, .05), .1, -.2)
m.pon(c["mil"] + .2, campana((784, 1174.7), 1.4, (1, .4)), .16, -.1)
m.pon(c["cuarto"] - .5, fade(trazo(c["millon"] + .25 - c["cuarto"] + .5, 600, 1700) * .5, .2, .05), .11, -.2)
m.pon(c["millon"] + .25, campana((659.3, 987.8, 1318.5), 1.8, (1, .5, .3)), .18, -.1)
m.pon(c["millon"] + .25, golpe(66, 34, .7, .3), .34)
# H · se vuelve a apagar y sigue caminando
corte(c["ahora"], .36)
m.pon(c["ahora"] - .03, golpe(58, 30, .9, .2), .4)
m.pon(c["ahora"], motor(c["rob"] - c["ahora"], 50), .16)
for k in (2, 3):
    for q in pasos(c["ahora"], c["rob"] - .4, 6.0 * k):
        m.pon(q, golpe(96 + 8 * k, 50, .25, .5), .14, .3)
# I1 · Robinhood: el lote de 10
corte(c["rob"], .3)
m.pon(c["rob"] - .1, motor(c["warp"] - c["rob"], 56), .15)
tb0 = c["rob"] - .55
for k in range(10):
    cruza = tb0 + (-10.4 + 15.6 + k * 1.1) / 3.3     # la caja k llega al desviador
    if cruza > c["pero"] - .6:
        continue
    if k in (1, 3, 5, 7):
        m.pon(cruza - .2, servo(.18, 500, 900), .14, -.2)
        m.pon(cruza, golpe(120, 60, .2, .6), .3, -.2)
        llega = cruza + (10.4 - 6.2 - .72 * ((k - 1) // 2)) / 3.3 + .1
        if llega < c["pero"] - .6:
            m.pon(llega, toc(200), .3, -.4)
    else:
        m.pon(cruza + .3, campana((1318.5,), .5, (1,)), .07, .3)
# I2 · el candado
corte(c["pero"], .22, .58)
m.pon(c["decide"], tic(.03, 1500, 6000), .5, -.2)
m.pon(c["decide"] + .12, toc(620), .4, -.2)
m.pon(c["decide"] + .3, campana((523.3, 784), 1.4, (1, .4)), .16, -.2)
# J · Warp: dos lámparas
corte(c["warp"], .3)
m.pon(c["warp"] - .1, motor(c["te"] - c["warp"], 50), .15)
lampara(c["plan"] - .08, (330, 495), .16, .15)
corte(c["yuna"], .2, .25)
lampara(c["res"] - .08, (392, 587.3), .16, -.25)
# K · tres luces; las máquinas comprueban; el banco que decide
corte(c["estas"], .26, .58)
corte(c["apagaron2"], .2, .52)
for q in pasos(c["apagaron2"] - .1, c["ydej"] - .2, 18.0):
    m.pon(q - .28, servo(.26), .12, .3)
    m.pon(q, golpe(112, 56, .25, .5), .2, .3)
    m.pon(q + .05, campana((659.3, 987.8), .9, (1, .4)), .12, .3)
corte(c["ydej"], .24)
m.pon(c["luzd"], campana((261.6, 392, 523.3), 2.6, (1, .5, .3)), .14)
# L · Fanuc: soldadura por ráfagas (las mismas que la imagen: periodo 1/0.55 s, 78% encendido), hasta que se detiene
corte(c["te"], .28, .62)
tp = c["treinta2"] + .15
k = math.ceil((c["te"] - .1) * .55)
while k / .55 < tp - .2:
    m.pon(k / .55, soldar(min(.78 / .55 - .05, tp - k / .55)), .1 if k / .55 < c["te"] + .9 else .18, .25)
    k += 1
m.pon(c["hasta"] + .3, golpe(70, 36, .6, .3), .4)
m.pon(tp, servo(.6, 800, 300), .16, .2)
m.pon(tp + .1, soplo(1.2, 140, 900, .2), .14)
lampara(c["nopara"] + .05, (330, 495), .18, -.3)
# M · se apagan otra vez; los bancos, uno por uno; queda una
corte(c["preg"], .3)
m.pon(c["preg"] - .1, motor(m.dur - c["preg"] - .4, 48), .15)
ola(c["preg"] + .35, c["apagar"] + .45, .22)
m.pon(c["apagar"] + .5, golpe(58, 30, .9, .2), .34)
for q, f, pan in ((c["es"] - .05, 300, -.1), (c["cual"], 270, -.2), (c["dejas"] + .1, 240, -.3)):
    interruptor(q, .34, pan, f)
m.pon(c["prend"] + .45, campana((261.6, 392, 523.3, 784), 3.2, (1, .6, .4, .2)), .2)
m.pon(c["prend"] + .5, soplo(2.8, 120, 900, .5), .12)
m.pon(c["prend"] + 1.9, golpe(52, 26, 1.4, .12), .38)

m.musica([("fabrica", 36, 0, m.dur, .05, 3.2)], nivel=-25.0)
m.cierra()
