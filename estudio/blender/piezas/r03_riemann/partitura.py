"""Sonido de r03: voz con pausas, foley sintetizado desde los mismos tiempos que la imagen, y música.

    PATH=.venv/bin:$PATH .venv/bin/python estudio/blender/piezas/r03_riemann/partitura.py [--tiempos]
"""
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[2]))
from kit_sonido import *  # noqa: E402,F401

PAUSAS = {"diecisiete millones": .35, "y ningún humano": .3, "el problema empieza": .5, "en mil ochocientos": .5,
          "cada onda sale": .45, "esa es la hipótesis": .4, "pero revisar": .45, "ahora levent": .6, "lo extraño": .6,
          "la demostración ya": .45, "entenderla nos": .35}
m = Mezcla("r03_riemann", pausas=PAUSAS, cola=3.0, ruta=AQUI).exporta_blender()
T = m.T
if "--tiempos" in sys.argv:
    print("DUR", round(m.dur, 2))
    raise SystemExit

import math

DAT = np.load(AQUI / "datos.npz")
Y_CV = DAT["ceros"] - float(DAT["tt"][0])
c = {k: T(f).s for k, f in (("millones", "diecisiete millones"), ("ningun", "y ningún humano"), ("aqui", "el problema empieza"),
     ("avisar", "aparecen sin avisar"), ("1859", "en mil ochocientos"), ("forma", "se forma una"), ("ondas", "sumando ondas"),
     ("cada_onda", "cada onda sale"), ("pozo", "como un pozo"), ("calculo", "riemann calculó"), ("linea", "la misma línea"),
     ("hipotesis", "esa es la hipótesis"), ("compus", "las computadoras"), ("ni_uno", "ni uno fuera"), ("pero", "pero revisar"),
     ("ahora", "ahora levent"), ("lean", "la entregó en"), ("revisa", "un programa revisa"), ("cert", "certificaron"),
     ("extrano", "lo extraño"), ("nadie", "todavía nadie"), ("toca", "entenderla nos"))}
primos_t = [T(w, T("ellos mismos").i).s for w in ("dos,", "tres,", "cinco,", "siete,", "once.")]


def fade(x, a=.01, b=.05):
    x = x.copy(); na, nb = int(a * SR), int(b * SR)
    if na: x[:na] *= np.linspace(0, 1, na)
    if nb: x[-nb:] *= np.linspace(1, 0, nb)
    return x


def zumbido(d, f=52):
    """Motor eléctrico del Lector: grave con un silbido encima."""
    n = int(d * SR); tt = np.arange(n) / SR
    return fade((np.sin(2 * np.pi * f * tt) * .5 + np.sin(2 * np.pi * f * 2.02 * tt) * .2 + banda(ruido(n), 900, 2600) * .07
                 + np.sin(2 * np.pi * 1180 * tt) * .02) * (.8 + .2 * np.sin(2 * np.pi * 7 * tt)), .5, .9)


def encendido(nota=1.0, g=1.0):
    """Algo se enciende: clic de relé + una nota de cristal."""
    return np.concatenate([tic(.02, 1800, 6000) * .8, np.zeros(int(.012 * SR))]) , campana((523.3 * nota, 784 * nota, 1046.5 * nota), 1.3, (1, .4, .15)) * g


def pon_enc(t, nota=1.0, g=.5, pan=0.0):
    a, b = encendido(nota)
    m.pon(t, a, g * .7, pan); m.pon(t + .02, b, g * .45, pan)


# 1 · EL MONOLITO: la cámara sube por una pared de código
m.pon(0.0, golpe(62, 34, .8, .15), .9)
m.pon(0.05, fade(lluvia(c["millones"] - .2, 60) * .5 + banda(ruido(int((c["millones"] - .2) * SR)), 3000, 9000) * .02, .3, .6), .5)
m.pon(c["millones"] - .3, golpe(70, 36, .7, .3), .6)
m.pon(c["millones"] - .28, campana((392, 587.3, 880), 2.2), .18)
m.pon(c["ningun"] - .3, soplo(1.9, 160, 1800, .25), .3)
# 2 · LA NAVE: cada primo que se nombra, se enciende
m.pon(c["aqui"] - .28, soplo(.6, 300, 3000, .7), .45)
m.pon(c["aqui"] - .3, golpe(84, 44, .4, .4), .5)
for k, t in enumerate(primos_t):
    pon_enc(t - .04, (1, 1.122, 1.26, 1.498, 1.682)[k], .62, .25)
for k in range(5):                                           # 13, 17, 19, 23, 29: «aparecen sin avisar»
    pon_enc(c["avisar"] + .12 + .38 * k * (1 - .08 * k), 1.682 * (1.06 ** (k + 1)), .34, .35)
# 3 · LA ESCALERA: sube bloque a bloque; luego la curva y las ondas que la reconstruyen
m.pon(c["1859"] - .28, soplo(.6, 300, 3000, .7), .45)
m.pon(c["1859"] - .32, golpe(84, 44, .4, .4), .42)
for i in range(32):
    m.pon(c["forma"] - .2 + 2.4 * (i / 32 * .7 + .12), toc(300 + 14 * i), .16 + .004 * i, -.5 + i / 32)
m.pon(c["ondas"] - 1.2, trazo(1.1, 300, 900), .5)
for k in range(3):
    m.pon(c["ondas"] + .25 * k, soplo(.8, 200 + 120 * k, 1500 + 500 * k, .4), .22, -.3 + .3 * k)
t0, t1 = c["ondas"] + .5, c["cada_onda"] - .9                # el contador de ondas: de 1 a 100, cada vez más rápido
for n in range(2, 101, 1):
    u = ((n - 1) / 99) ** (1 / 2.2)
    if n < 30 or n % 2 == 0:
        m.pon(t0 + (t1 - t0) * u, tic(.014, 3200, 9000), .12 + .1 * u, math.sin(n) * .4)
m.pon(t1, campana((659.3, 987.8, 1318.5), 1.8), .3)
# 4 · EL VALLE: pozos que se encienden, la línea que los une
m.pon(c["cada_onda"] - .42, soplo(.6, 200, 2400, .7), .35)
m.pon(c["cada_onda"] - .34, golpe(70, 36, .5, .3), .45)
tp0, tp1 = c["pozo"] - .1, c["calculo"] + 1.2
for k in range(6):                                           # los primeros seis ceros, uno por uno
    u = (Y_CV[k] + 5) / (Y_CV[5] + 5.3)
    u = 1 - (1 - min(u, 1)) ** (1 / 3)                       # inversa de out_cubic: cuándo llega la frontera a ese pozo
    t = tp0 + (tp1 - tp0) * u
    m.pon(t, golpe(58 + 3 * k, 30, .7, .12), .55)
    m.pon(t + .02, campana((220 * 1.059 ** (2 * k), 330 * 1.059 ** (2 * k)), 2.0, (1, .4)), .22)
m.pon(c["linea"] - .2, trazo(2.0, 360, 1100), .5)
m.pon(c["hipotesis"] + .2, soplo(3.2, 140, 1100, .6), .14)
# 5 · REVISAR: el Lector rueda y cada pozo se enciende al pasar
d_rueda = c["pero"] + 1.5 - c["compus"]
m.pon(c["compus"], zumbido(d_rueda + .4), .32, .2)
Y_R0 = float(Y_CV[5]) + .6
for k in range(6, 40):
    t = c["compus"] + (float(Y_CV[k]) - .3 - Y_R0) / 2.6
    if c["compus"] < t < c["pero"] + .6:
        m.pon(t, golpe(64, 32, .5, .15), .42, -.2)
        pon_enc(t + .01, 1.26 * 1.03 ** (k - 6), .3, -.3)
tq0, tq1 = c["compus"] + .4, c["ni_uno"] - .2                # la cuenta: doce billones
for i in range(70):
    u = (i / 69) ** .5
    m.pon(tq0 + (tq1 - tq0) * u, tic(.012, 4000, 11000), .09 + .08 * u, math.sin(i * 1.7) * .5)
m.pon(c["ni_uno"], golpe(74, 38, .5, .35), .75)
m.pon(c["pero"] + .15, soplo(1.4, 120, 900, .2), .35)
# 6 · LA NOTICIA Y LEAN: el escáner sube revisando cada renglón
m.pon(c["ahora"] - .28, soplo(.6, 300, 3000, .7), .4)
m.pon(c["lean"] - .5, soplo(.55, 300, 3000, .7), .32)
m.pon(c["lean"] - .34, golpe(66, 34, .6, .2), .45)
d_esc = c["cert"] + .2 - (c["revisa"] - .2)
m.pon(c["revisa"] - .2, fade(trazo(d_esc, 180, 1500) * .8 + lluvia(d_esc, 90) * .5, .2, .1), .24)
# 6c · CERTIFICADA: todos los pozos, de golpe, hasta el horizonte
m.pon(c["cert"] - .12, soplo(.5, 300, 3000, .8), .22)
m.pon(c["cert"] + .15, golpe(52, 26, 1.4, .12), .5)
m.pon(c["cert"] + .2, campana((261.6, 392, 523.3, 784), 3.4, (1, .7, .5, .3)), .26)
m.pon(c["cert"] + .2, fade(polvo(1.8), .05, .4), .28)
for i in range(22):
    m.pon(c["cert"] + .25 + 1.4 * (i / 22) ** .6, toc(700 + 60 * i), .07, -.6 + 1.2 * i / 22)
# 7 · NADIE LA ENTIENDE: casi silencio; el Lector gira a mirarnos
m.pon(c["nadie"] - .3, zumbido(1.2, 74), .14)
m.pon(c["nadie"] + .7, toc(420), .2)
m.pon(c["toca"] + .5, zumbido(1.4, 66), .12)

# música: entra con el monolito, respira bajo la explicación y se abre cuando se certifica
m.musica([("r03_riemann", 0, 0, m.dur, .05, 3.2)], nivel=-25.0)
m.cierra()
