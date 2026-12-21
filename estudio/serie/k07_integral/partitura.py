import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from kit_sonido import *

# Cada pausa entra ANTES de la primera palabra de su frase, en el silencio más cercano.
PAUSAS = {"no mira": .3, "sus sensores": .3, "pero saber": .35, "si fueras": .3, "en una gráfica": .25,
          "pero la velocidad": .3, "así que la partes": .3, "rebanadas más": .3, "esa suma se llama": .45,
          "la integral convierte": .4, "tiene su precio": .5, "por eso cada": .25, "pero durante": .3, "juntar pedacitos": .25}
m = Mezcla("k07_integral", pausas=PAUSAS, cola=3.2).exporta_tiempos()
T = m.T
if "--tiempos" in sys.argv:
    for w in m.W:
        print(f"{w['w']}@{w['s']:.2f}", end=" ")
    print("\nDUR", m.dur)
    raise SystemExit

import math

# ---------- las mismas curvas que Pieza.tsx ----------
def clamp(x, a=0., b=1.): return min(b, max(a, x))
def prog(x, a, b): return clamp((x - a) / max(b - a, 1e-6))
def smooth(x): k = clamp(x); return k * k * (3 - 2 * k)
def sm(x, a, b): return smooth(prog(x, a, b))
def ioc(x): k = clamp(x); return 4 * k ** 3 if k < .5 else 1 - (-2 * k + 2) ** 3 / 2
def io(x, a, b): return ioc(prog(x, a, b))
def lerp(a, b, k): return a + (b - a) * k

def vel(tau):
    S = 3.4 * math.exp(-(((tau - 32) / 12) ** 2)) - 1.7 * math.exp(-((tau / 14) ** 2))
    B = -3.2 * math.exp(-(((tau - 60) / 8) ** 2))
    W = 1.1 * math.sin(2 * math.pi * (tau - 79) / 12.5) * sm(tau, 70, 80) * (1 - .35 * sm(tau, 90, 100)) + 1.4 * sm(tau, 78, 100)
    return 10 + S + B + W

# ---------- lo que esta pieza necesita y el kit no trae ----------
def fade(x, a=.01, b=.05):
    x = x.copy(); na, nb = int(a * SR), int(b * SR)
    if na: x[:na] *= np.linspace(0, 1, na)
    if nb: x[-nb:] *= np.linspace(1, 0, nb)
    return x

def trazo(dur, f0=320, f1=640):
    """Una línea que se dibuja, sin la capa de ruido del kit (en k04 la escucha la oyó como lija)."""
    n = int(dur * SR); f = np.geomspace(f0, f1, n); e = np.sin(np.linspace(0, np.pi, n)) ** 1.6
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * e * .5

def rumor(dur, lo=28, hi=160, sem=0):
    """El océano a 300 m: un grave sin fondo que respira despacio."""
    n = int(dur * SR); t = np.arange(n) / SR
    y = banda(ruido(n), lo, hi) * (.75 + .25 * np.sin(2 * np.pi * .11 * t + sem))
    return fade(y, .8, 1.0)

def helice_snd(dur, rps=1.4, palas=7, f0=46):
    """La hélice: un zumbido grave pulsado a la frecuencia de paso de pala (7 palas × vueltas por segundo)."""
    n = int(dur * SR); t = np.arange(n) / SR
    bpf = palas * rps
    am = .55 + .45 * np.maximum(0, np.sin(2 * np.pi * bpf * t)) ** 2
    y = (np.sin(2 * np.pi * f0 * t) + .45 * np.sin(2 * np.pi * f0 * 2 * t + 1) + .2 * np.sin(2 * np.pi * f0 * 3 * t)) * am
    y += banda(ruido(n), 80, 400) * am * .35
    return fade(y, .4, .6)

def rele(f=180):
    """El faro que se apaga: un relé pesado."""
    y = golpe(150, 70, .18, .5) * .6; k = tic(.02, 1500, 5000); y[:len(k)] += k * .8
    j = toc(f); y[:len(j)] += j * .4
    return y

def estatica(dur):
    """La señal que no entra: chisporroteo que se apaga bajo el agua."""
    n = int(dur * SR); t = np.linspace(0, 1, n)
    y = banda(ruido(n), 2500, 9000) * (rng.random(n) < .08) * (1 - t) ** 2
    return y * .9

def resorte_snd(f0=300, dur=.7):
    """La masa del acelerómetro que se va contra su resorte: boing apagado."""
    n = int(dur * SR); t = np.arange(n) / SR
    f = f0 * (1 + .22 * np.exp(-t * 6) * np.sin(2 * np.pi * 11 * t))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7) * .6

def empujon():
    """El casco empujado: un golpe grave y largo, como agua contra acero."""
    y = golpe(70, 34, .9, .15)
    s = banda(ruido(int(.9 * SR)), 60, 500) * np.exp(-np.arange(int(.9 * SR)) / SR * 6) * .5
    y[:len(s)] += s
    return y

def crujido(dur, f=120):
    """El casco que cruje al cabecear."""
    n = int(dur * SR); y = np.zeros(n); tt = 0.0
    while tt < dur - .1:
        s = toc(f * rng.uniform(.7, 1.4)) * rng.uniform(.2, .6); i = int(tt * SR)
        y[i:i + len(s)] += s[: n - i]; tt += rng.uniform(.04, .16)
    return banda(y, 60, 1800)

def giroscopo(dur, f=1480):
    """El rotor: un silbido fino y estable."""
    n = int(dur * SR); t = np.arange(n) / SR
    y = np.sin(2 * np.pi * f * t + .3 * np.sin(2 * np.pi * 3 * t)) * .5 + np.sin(2 * np.pi * f * 2.01 * t) * .12
    return fade(y, .3, .4)

def clac(f=900):
    """El tambor del contador que cae en su lugar."""
    y = toc(f) * .6; a = tic(.018, 2500, 7000); y[:len(a)] += a * .7
    return y

def vidrio(f=3100, dur=.6):
    t = np.arange(int(dur * SR)) / SR
    y = np.sin(2 * np.pi * f * t) * np.exp(-t * 9) * .5 + np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 16) * .18
    k = tic(.008, 4000, 10000); y[:len(k)] += k * .22
    return y

def cuchillo():
    """Un corte limpio: shk."""
    n = int(.12 * SR); t = np.arange(n) / SR
    return banda(ruido(n), 3000, 11000) * np.exp(-t * 45) * .7 + banda(ruido(n), 600, 2000) * np.exp(-t * 90) * .3

def ping(f=1520, dur=2.2):
    """Sonar: un tono puro con su cola larga de agua."""
    t = np.arange(int(.5 * SR)) / SR
    s = (np.sin(2 * np.pi * f * t) + .25 * np.sin(2 * np.pi * f * 2 * t)) * np.exp(-t * 6) * np.minimum(t / .006, 1)
    return cola(s, dur, .55)

def tiza(dur):
    """La ∫ que tiembla como gis en el pizarrón: rasguño fino y discontinuo."""
    n = int(dur * SR); t = np.arange(n) / SR
    g = (np.sin(2 * np.pi * 7 * t) > .2).astype(float)
    return banda(ruido(n), 2200, 6500) * g * np.sin(np.linspace(0, np.pi, n)) * .25

def tono_que_sigue(dur, f_de_t):
    """Tono cuya altura sigue a una cantidad (aquí, la velocidad que lee la pluma)."""
    n = int(dur * SR); tt = np.arange(n) / SR
    f = np.array([f_de_t(x) for x in tt])
    e = np.sin(np.linspace(0, np.pi, n)) ** .5
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * .5 + np.sin(4 * np.pi * np.cumsum(f) / SR) * .1) * e

def trinquete(t0, t1, n, g=.08, f=5200, pan=0.):
    for k in range(n):
        tt = t0 + (t1 - t0) * k / max(1, n - 1)
        m.pon(tt, tic(.012, f, f * 2.2), g, pan)

s = lambda f, d=0: T(f, d).s
e = lambda f, d=0: T(f, d).e
iNo, iHace, iHasta, iInf, iReb2 = T("no mira").i, T("hace lo mismo").i, T("hasta saber").i, T("infinitamente").i, T("rebanadas más").i
sinVer, nadaE, gps = s("sin ver nada"), e("sin ver nada"), s("gps")
cientos, aguaE, estaE = s("a cientos"), e("bajo el agua"), e("dónde está")
no, suma1 = s("no mira"), s("suma", iNo)
sens, empuj, cuanto, acel = s("sus sensores"), s("empujón"), s("cuánto acelera"), s("acelera")
hacia, con, rapido, instE = s("hacia dónde gira"), s("con eso calcula"), s("rápido va"), e("cada instante")
pero1, noes, si_, diez = s("pero saber"), s("no es saber"), s("si fueras"), s("diez metros")
durante, mil = s("durante cien"), s("mil metros")
graf, rect, rectE, dist = s("en una gráfica"), s("un rectángulo"), e("un rectángulo"), s("la distancia es")
pero2, quieta, sube, baja, tuerce = s("pero la velocidad"), s("queda quieta"), s("sube"), s("baja"), s("se tuerce")
partes, rebanadas, cada, casi, rect2E = s("partes"), s("rebanadas delgadas"), s("cada rebanada"), s("casi un rectángulo"), e("casi un rectángulo")
sumas, sumasE = s("sumas sus áreas"), e("sumas sus áreas")
reb2, delg2, error, encogeE = s("rebanadas más"), s("delgadas", iReb2), s("el error se encoge"), e("encoge")
inf, infin, delg3, exacta, exactaE = s("infinitas"), s("infinitamente"), s("delgadas", iInf), s("la distancia exacta"), e("exacta")
esa, integral, integralE = s("esa suma"), s("integral"), e("integral")
ese, alargada, pizarron, una = s("la ese alargada"), s("alargada"), s("pizarrón"), s("una ese de suma")
int2, que, totalE = s("la integral convierte"), s("qué tan rápido cambia"), e("en total")
tiene, cada3, poreso, corrige = s("tiene su precio"), s("cada pequeño error"), s("por eso cada"), s("corrige")
durante2, oscur, oscE = s("durante horas"), s("en la oscuridad"), e("oscuridad total")
hace, int3E, juntar, pedE, hasta, esta2 = s("hace lo mismo"), e("integral", iHace), s("juntar pedacitos"), e("pedacitos"), s("hasta saber"), s("está", iHasta)
W12, W23 = pero1 - .12, tiene - .4

# ---------- 1. el océano: el submarino pasa, el faro se apaga, el GPS no llega ----------
m.pon(0, rumor(W12 + .6, sem=0), .5)
m.pon(0, helice_snd(W12 + .2), .16)
m.pon(0, golpe(52, 28, 1.3, .1), .55)                     # el primer cuadro ya pesa
m.pon(.05, soplo(2.4, 120, 900, .3), .1)                  # la cámara se aleja de la proa
m.pon(sinVer + .15, rele(), .55)                          # «sin ver»: el faro se apaga
m.pon(sinVer + .85, soplo(1.0, 140, 1600, .6), .22)       # la cámara sube a ver la superficie
for i in range(5):                                         # cada onda del GPS choca con el agua y se deshace
    th = gps - .15 + (250 - 78 * i) / 330 % (390 / 330)
    for rep in range(2):
        tt = th + rep * 390 / 330
        if gps - .2 < tt < aguaE - .3:
            m.pon(tt, estatica(.45), .1, -.3 + .15 * i)
            m.pon(tt, tic(.01, 6000, 12000), .08, .3 - .1 * i)
# La regla de profundidad: un tic cada 50 m, cuando la marca aparece (outCubic: 1 − (1 − p)^(1/3)).
a_, b_ = cientos - .1, aguaE + .05
for d in range(50, 301, 50):
    p = d / 300; tt = a_ + (b_ - a_) * (1 - (1 - p) ** (1 / 3))
    m.pon(tt, toc(1500 - d * 2), .18 if d % 100 else .26, -.5)
m.pon(aguaE - .15, soplo(1.0, 120, 1300, .5), .2)          # vuelve al casco
m.pon(estaE - .3, clac(700), .45); m.pon(estaE - .28, campana((523.3, 784), 1.4, (.5, .25)), .1)   # la mira lo encuentra
# «Suma»: el recorrido avanza: un tic por cada metro (10 por segundo), muy bajito.
tt = suma1 - .1
while tt < sens - .1:
    m.pon(tt, tic(.01, 5000, 10000), .035, .4); tt += .1

# ---------- 2. la unidad inercial ----------
m.pon(sens - .3, soplo(1.1, 150, 1500, .5), .22)
m.pon(sens - .05, golpe(110, 60, .25, .6), .3); m.pon(sens + .05, trazo(.6, 300, 180), .1)   # las placas se abren
m.pon(sens + .2, giroscopo(rapido - sens), .025)
for tk, du in [(empuj - .2, .8), (cuanto - .05, .5), (acel + .3, .9)]:
    m.pon(tk, empujon(), .5 * du); m.pon(tk + .12, resorte_snd(260 + 80 * du), .2 * du); m.pon(tk + .1, toc(420), .12)
m.pon(hacia - .1, crujido(1.8, 110), .35)
m.pon(hacia, trazo(1.6, 160, 220), .06)
m.pon(con + .25, clac(1200), .18)                         # la lectura AGUA aparece
m.pon(rapido - .2, soplo(1.0, 160, 1400, .5), .18)        # hacia el ojo de buey
m.pon(instE - .8, soplo(1.6, 160, 1500, .9), .12)         # la zambullida por el vidrio (sin agudos: tapaba «instante»)
m.pon(W12 - .04, vidrio(2600, .9), .16)

# ---------- 3. la consola ----------
m.pon(W12 - .2, rumor(W23 - W12 + .6, 40, 220, 1.3), .22)
for k in range(int((si_ - W12) / .65)):                    # la pluma escribe la velocidad en vivo
    m.pon(W12 + .1 + k * .65, tic(.02, 2000, 5000), .03, .5)
m.pon(noes + .2, toc(880), .12); m.pon(noes + .5, toc(880), .08)   # el «?» del contador
m.pon(si_ - .05, trazo(.9, 420, 300), .1)                 # la curva se aplana
m.pon(diez - .1, tic(.02, 3000, 8000), .12)
# El primer barrido (tauBarrido1 de Pieza.tsx): a «diez metros por segundo» la pluma va a tiempo real; en «durante cien»
# acelera (τ = tb + (100 − tb)·x^1.6). Un tic cada vez que el tambor de las decenas avanza: cada segundo de gráfica, 10 m.
B1a, B1b, B1c = diez + .3, durante - .05, mil + .02
tb = B1b - B1a
for n in range(1, 101):
    if n <= tb: tt = B1a + n; m.pon(tt, clac(1300), .22, -.2); continue
    x = ((n - tb) / (100 - tb)) ** (1 / 1.6); m.pon(B1b + x * (B1c - B1b), tic(.008, 5000, 11000), .045, -.2)
m.pon(B1a, trazo(B1b - B1a, 240, 300), .05)
m.pon(B1b, trazo(B1c - B1b, 260, 700), .12)
m.pon(mil, clac(900), .5); m.pon(mil, golpe(70, 38, .5, .3), .4)
m.pon(graf - .1, soplo(1.2, 140, 1200, .5), .12)
m.pon(rect - .15, trazo(rectE - rect + .05, 500, 800), .08)
m.pon(dist + .1, toc(700), .14)
m.pon(pero2 - .1, soplo(.8, 300, 2500, .4), .1)
m.pon(quieta - .3, tono_que_sigue(sube - quieta + .2, lambda x: 230 + 14 * math.sin(x * 40)), .05)
m.pon(sube - .15, trazo(.7, 260, 520), .12); m.pon(baja - .15, trazo(.7, 520, 230), .12)
m.pon(tuerce - .1, tono_que_sigue(.8, lambda x: 330 + 90 * math.sin(x * 30)), .08)
for i in range(1, 10):                                     # el cuchillo: nueve cortes
    m.pon(partes + (i - 1) * .1, cuchillo(), .18, -.6 + i * .13)
m.pon(rebanadas - .05, soplo(.6, 400, 3000, .3), .08)
m.pon(cada - .05, trazo(1.2, 400, 340), .07)
m.pon(cada + .2, soplo(.9, 160, 1400, .5), .16)           # la cámara se mete a una rebanada
m.pon(rect2E - .05, soplo(.7, 200, 1600, .5), .12)
for i in range(10):                                        # «Sumas sus áreas»: diez rebanadas, diez golpes del contador
    tt = sumas + .02 + i * (sumasE + .3 - sumas - .02) / 10
    m.pon(tt, clac(600 + 45 * i), .28, -.6 + i * .13)
PARTES = [(reb2 + .05, 20), (delg2 + .05, 40), (error + .1, 80), (encogeE + .45, 160), (inf, 320), (infin - .05, 640), (infin + .3, 1280),
          (delg3, 2560), (delg3 + .22, 5120), (delg3 + .42, 10240), (delg3 + .6, 20480), (delg3 + .76, 40960), (delg3 + .9, 81920)]
for k, (tt, N) in enumerate(PARTES):
    g = .2 * .88 ** k
    m.pon(tt, cuchillo(), g, (-1) ** k * .3)
    m.pon(tt + .05, trinquete_ := tic(.01, 6000, 12000), g * .5)
    m.pon(tt + .3, clac(700 + 60 * k), .14 * .9 ** k)
m.pon(inf - .1, polvo(exacta - inf + .2), .5)              # infinitas: el brillo sube y se cierra
m.pon(exacta, campana((659.3, 987.8, 1318.5), 2.2, (.6, .3, .15)), .14); m.pon(exacta, golpe(60, 32, .7, .2), .4)
m.pon(exacta + .15, soplo(1.5, 300, 3000, .5), .08)       # la luz que recorre el área
m.pon(integral, golpe(54, 28, 1.1, .2), .7); m.pon(integral, campana((440, 659.3, 880), 2.4, (.7, .35, .18)), .18)
for i in range(72):                                        # las rebanadas que vuelan a formar la S
    tt = ese - .1 + .3 * i / 72 + .25
    m.pon(tt, tic(.012, 3500, 9000), .05, -.7 + 1.4 * i / 72)
m.pon(ese - .1, soplo(.9, 300, 4000, .5), .16)
m.pon(alargada - .05, trazo(pizarron - .25 - alargada + .3, 300, 760), .12)   # la S se estira
m.pon(pizarron - .2, tiza(una - pizarron + .3), .3)
m.pon(una, soplo(.8, 200, 2200, .5), .12)
for i in range(4):                                         # «umma», letra por letra
    m.pon(una + .17 + i * .22, tiza(.16), .5, .1 + .1 * i)
m.pon(int2 - .05, soplo(.9, 250, 2600, .5), .12)
for k in range(30):                                        # el contador vuelve a cero
    m.pon(int2 + .1 + k * (que - int2 - .2) / 30, tic(.01, 4500, 9000), .04, .2)
# El segundo barrido: el tono sigue a la velocidad que lee la pluma; el contador suma lo barrido.
def tau2(x):
    a, b = que - .05, totalE - .1
    return 100 * lerp(prog(x, a, b), io(x, a, b), .35)
d2 = totalE - .1 - (que - .05)
m.pon(que - .05, tono_que_sigue(d2, lambda x: 150 + 24 * vel(tau2(que - .05 + x))), .11)
for k in range(1, 103):
    m.pon(que - .05 + d2 * k / 102, tic(.008, 5000, 11000), .035, -.2)
m.pon(totalE - .1, clac(950), .45); m.pon(totalE - .1, golpe(66, 34, .6, .3), .4)

# ---------- 4. la carta náutica ----------
m.pon(W23 - .1, soplo(1.6, 100, 1400, .3), .16)            # sale por la cúpula
m.pon(tiene - .38, golpe(48, 26, 1.2, .1), .4)              # el golpe, en la pausa antes de «Tiene su precio»
m.pon(W23 + .2, rumor(m.dur - W23, 26, 150, 2.1), .5)
m.pon(W23 + .2, helice_snd(m.dur - W23 - .5, 1.0, 7, 41), .09)
# Los errores que se suman: chasquidos que se hacen más densos mientras la elipse crece (τ²).
Fs = [corrige, durante2 - .45, durante2 + .75, oscur + .55, hace + .25, int3E + .15, esta2]
ant = cada3 - .25
for F in Fs:
    D = F - ant; tt = ant + .05
    while tt < F - .8:
        g = ((tt - ant) / D) ** 2
        m.pon(tt, tic(.01, 1800, 5000), .02 + .05 * g, rng.uniform(-.6, .6))
        tt += max(.035, .2 * (1 - g))
    m.pon(F - .74, ping(1520), .2, -.15)                  # el ping sale
    m.pon(F - .38, ping(2280, 1.6), .12, .35)             # la baliza contesta
    m.pon(F, clac(820), .3); m.pon(F, golpe(90, 50, .3, .4), .25)   # la posición se corrige
    ant = F
m.pon(durante2 - .9, soplo(2.2, 120, 2400, .6), .2)        # pasan las horas
m.pon(oscur - .1, golpe(44, 24, 1.4, .05), .4)             # la oscuridad total
tt = hace + .05
while tt < int3E + .45:                                    # la pluma escribe d = ∫ v dt
    m.pon(tt, tic(.03, 5000, 11000), .04 + rng.random() * .04, -.3 + (tt - hace) * .2); tt += rng.uniform(.03, .1)
# «juntar pedacitos»: un clic por cada pedazo de estela que se pone detrás del submarino (cada 30 px de carta).
def V3(x): return 60 + 240 * sm(x, durante2 - .9, durante2 + .2) * (1 - sm(x, hace + .9, juntar)) + 30 * sm(x, hace + .9, juntar)
sg, x, ult = 0.0, juntar - .3, None
while x < hasta + .2:
    sg += V3(x) / 600; x += 1 / 600
    j = int(sg // 30)
    if ult is not None and j != ult: m.pon(x, clac(1100 + 30 * (j % 5)), .16, .2)
    ult = j
m.pon(esta2 - .05, campana((523.3, 784, 1046.5), 2.8, (.7, .35, .2)), .16)
m.pon(m.dur - 2.4, golpe(46, 24, 1.5, .2), .45)

# ---------- música: el tramo A bajo la explicación, el B (más lleno) desde «Infinitas» ----------
# Trap atmosférico, 92.3 BPM (compás de 2.60 s). La pista entera mide −13.4 LUFS; el tramo A (0-52 s) −15.8 y el B (52-94) −11.6.
# Se usa sin desfase: su respiro de 8-10 s cae en «No mira» y la entrada del B (52 s) en la pausa antes de «Infinitas».
# Niveles para dejar A ≈ −29.5 y B ≈ −28 LUFS (12-13 dB bajo la voz, que va a −16.8 antes del máster).
B0 = 52.0
m.musica([("k07_integral", 0, 0, B0 + .03, .02, .05)], nivel=-27.1)
m.musica([("k07_integral", B0, B0, m.dur, .05, 2.8)], nivel=-29.8)
m.fx *= .7
n_ = int(1.4 * SR); m.fx[-n_:] *= (np.linspace(1, 0, n_) ** 1.6)[:, None]
m.cierra()
