import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from kit_sonido import *

# Cada pausa entra ANTES de la primera palabra de su frase, en el silencio más cercano.
PAUSAS = {"cero entre": .45, "parece una": .55, "el truco": .3, "una décima": .3, "una milésima": .3,
          "ochenta ese número al": .45, "newton y": .4, "y ese número tiene": .35, "cada inteligencia": .5,
          "el cálculo es eso": .7}
m = Mezcla("k01_instante", pausas=PAUSAS, cola=3.2).exporta_tiempos()
T = m.T
if "--tiempos" in sys.argv:
    for w in m.W:
        print(f"{w['w']}@{w['s']:.2f}", end=" ")
    print("\nDUR", m.dur)
    raise SystemExit

import math

# ---------- lo que esta pieza necesita y el kit no trae ----------
def fade(x, a=.01, b=.05):
    x = x.copy(); na, nb = int(a * SR), int(b * SR)
    if na: x[:na] *= np.linspace(0, 1, na)
    if nb: x[-nb:] *= np.linspace(1, 0, nb)
    return x

def motor(dur, f0, f1, g_ruido=.25):
    """Motor de coche: fundamental grave con armónicos de pistón, tono que sigue a la velocidad."""
    n = int(dur * SR); f = np.linspace(f0, f1, n) * (1 + .01 * np.sin(np.arange(n) / SR * 2 * np.pi * 7))
    fase = 2 * np.pi * np.cumsum(f) / SR
    y = sum(np.sin(fase * k) / k ** 1.1 for k in (1, 2, 3, 4, 6)) * .4
    y += banda(ruido(n), 60, 420) * g_ruido
    return fade(y, .05, .08)

def obturador():
    """Clic de cámara: dos golpecitos secos muy juntos."""
    a = tic(.012, 3000, 9000); b = tic(.02, 1800, 6000)
    y = np.zeros(int(.09 * SR)); y[:len(a)] += a; y[int(.045 * SR):int(.045 * SR) + len(b)] += b * .8
    return y

def crujido(d, f=190):
    n = int(d * SR); y = np.zeros(n); t = 0.0
    while t < d - .05:
        s = toc(f * rng.uniform(.8, 1.3)) * rng.uniform(.25, .7); i = int(t * SR)
        y[i:i + len(s)] += s[: n - i]; t += rng.uniform(.02, .11)
    return y

def quiebre():
    """Algo rígido que se parte: chasquido brillante y astillas."""
    n = int(.5 * SR); e = np.exp(-np.linspace(0, 9, n))
    y = banda(ruido(n), 1800, 9000) * e * .8; a = crujido(.4, 400); y[:len(a)] += a * .5
    return y

def clac(f=900):
    """Contador mecánico: la rueda de dígitos cae en su lugar."""
    y = toc(f) * .6; a = tic(.018, 2500, 7000); y[:len(a)] += a * .7
    return y

s = lambda f, d=0: T(f, d).s
e = lambda f, d=0: T(f, d).e
och, hora, ning, ese, inst = s("ochenta"), s("por hora"), s("ninguna hora"), s("ese número es de"), s("este instante")
yen, nada, cerom, ceros = s("y en un instante"), e("avanzas nada"), s("cero metros"), s("cero segundos")
cec, cec2, eso = s("cero entre"), e("cero entre cero"), s("eso no es")
num = e("un número", T("eso no es").i)
parece, para, mate = s("parece una"), s("para contestarla"), e("matemáticas")
truco, vas, mide, s76 = s("el truco"), s("vas acelerando"), s("mide"), s("setenta y seis")
dec, s796, mil, s79996 = s("una décima"), s("setenta y nueve punto seis"), s("una milésima"), s("setenta y nueve punto nueve")
tiempo, dist, pero2, och2 = s("el tiempo se encoge"), s("la distancia"), s("pero su división"), s("ochenta ese número al")
ese2, sin_, vel = s("ese número al que"), s("sin llegar"), s("la velocidad de un instante")
newton, leib, cada, asi = s("newton"), s("leibniz"), s("cada uno por su lado"), s("así nació")
calc = s("el cálculo", T("así nació").i)
yese, der, que, justo = s("y ese número tiene"), s("la derivada"), s("qué tan rápido cambia algo"), e("justo ahora")
ia, rep, miles, si, tant, qtr = s("cada inteligencia"), s("repetida"), s("miles de millones"), s("si muevo"), s("tantito"), s("qué tan rápido cambia mi")
fin, acer2, sin2 = s("el cálculo es eso"), s("acercarte"), s("sin tocarlo")

# ---------- 1. el velocímetro: el motor sube, la aguja llega a 80, el instante se congela ----------
m.pon(0, golpe(60, 32, .7, .2), .5)
m.pon(.02, motor(och + .1, 38, 92), .34)
m.pon(och + .1, motor(inst - och - .1, 92, 94, .2), .26)
m.pon(.12, trazo(och - .05, 260, 900), .1)
m.pon(och + .12, toc(1300), .2)                         # la aguja se pasa y regresa: el tope
m.pon(hora + .3, campana((987.8, 1480), .9, (.6, .3)), .08)
# Las farolas que barren el tablero (Pieza.tsx: farolas(tau = t + .55), periodo 1.35 s): un soplo de aire en cada una.
for n in range(8):
    tf = 1.35 * (n + .5) - .55
    if 0 < tf < inst - .1: m.pon(tf - .25, soplo(.6, 400, 3500, .5), .07, .3 - .1 * n % .6)
m.pon(inst, obturador(), .7)                            # el instante: clic, y el motor se calla
m.pon(inst, golpe(90, 44, .35, .5), .45)
m.pon(inst + .02, soplo(.7, 300, 3000, .1), .14)

# ---------- 2. la carretera congelada: 0 m en 0 s ----------
m.pon(yen - .2, soplo(.9, 150, 1300, .4), .18)
m.pon(nada - .3, trazo(.4, 500, 900), .1)
m.pon(cerom - .05, toc(620), .3, -.4); m.pon(cerom + .05, tic(.02, 2000, 5000), .12, -.4)
for k in range(4):                                       # el cronómetro que no avanza
    m.pon(ceros - .05 + k * .5, tic(.02, 3000, 8000) if k % 2 == 0 else toc(1800), .12, -.3)

# ---------- 3. cero entre cero: el único negro ----------
m.pon(cec, golpe(54, 26, 1.1, .2), 1.0)
m.pon(cec, cola(toc(160), 1.4), .4)
m.pon(cec2 - .35, golpe(50, 24, 1.1, .2), .95)
m.pon(num - .03, quiebre(), .5)                          # en el silencio tras «un número», no encima del «no»
m.pon(num, golpe(70, 34, .4, .6), .45)
m.pon(parece - .12, golpe(46, 24, .6, .2), .45)          # las mitades tocan el suelo, antes de «Parece»

# ---------- 4. la rama de las matemáticas ----------
m.pon(parece - .1, soplo(1.1, 120, 900, .5), .18)        # la lámpara vuelve
a_r, b_r = parece + .35, mate - .7                         # RAMA_A / RAMA_B de Pieza.tsx
m.pon(a_r, crujido(b_r - a_r + .3, 170), .2)
m.pon(a_r, trazo(b_r - a_r, 180, 700), .12)
for h in range(16):                                      # las hojas, en cascada (mismo retraso que Pieza.tsx)
    t_hoja = a_r + (5 + .8 + h * .045) / 6.4 * (b_r - a_r)
    for rep_ in range(3):
        m.pon(t_hoja + rep_ * .012 + rng.random() * .02, toc(rng.uniform(900, 2200)), .07, rng.uniform(-.7, .7))

# ---------- 5. el coche que acelera, el fantasma y la lupa ----------
m.pon(truco - .3, soplo(.8, 150, 1200, .5), .16)
m.pon(truco, motor(mide - truco, 70, 92, .3), .3)
m.pon(mide, obturador(), .6)
m.pon(mide + .05, soplo(1.0, 120, 1000, .4), .2)         # la cámara se aleja
m.pon(s76 - .25, clac(900), .5, -.4)
m.pon(dec - .3, soplo(.9, 160, 1500, .75), .18)          # la cámara se mete, en la pausa
m.pon(s796 - .25, clac(1000), .5, -.4)
m.pon(mil + .3, campana((2093, 3136), 1.2, (.5, .2)), .1)    # el vidrio de la lupa
m.pon(mil + .05, soplo(.9, 300, 4000, .7), .18)
m.pon(s79996 - .25, clac(1100), .55, -.4)

# ---------- 6. la división se acerca a ochenta ----------
# Un clic de contador en cada paso de Δt (misma cuenta que division() en Pieza.tsx).
def ioc(x):
    x = min(1, max(0, x)); return 4 * x ** 3 if x < .5 else 1 - (-2 * x + 2) ** 3 / 2
def prog(x, a, b): return min(1, max(0, (x - a) / (b - a)))
PASOS = [1, .5, .2, .1, .05, .02, .01, .005, .002, .001, 5e-4, 2e-4, 1e-4, 5e-5, 2e-5, 1e-5, 5e-6, 2e-6, 1e-6]
def paso(x):
    dec = ioc(prog(x, tiempo + .1, dist + .2)) + 2 * ioc(prog(x, dist + .3, pero2 - .1)) + max(0, x - pero2 + .1) * .25
    i = 0
    while i + 1 < len(PASOS) and -math.log10(PASOS[i + 1]) <= dec + 1e-9: i += 1
    return i
antes, x = paso(tiempo), tiempo
while x < newton - .2:
    x += .005; i_ = paso(x)
    if i_ != antes: m.pon(x, clac(800 + 40 * i_), .32, -.2 + .02 * i_); antes = i_
m.pon(tiempo, trazo(pero2 - tiempo - .2, 900, 260), .16)  # todo se encoge: el tono baja
for k in range(8):
    m.pon(tiempo + .15 + k * (pero2 - tiempo - .3) / 8, tic(.02, 2500, 6000), .06)
m.pon(pero2 + .4, campana((659.3, 987.8), 1.4, (.5, .25)), .1)
m.pon(och2, golpe(62, 30, .9, .3), .95)
m.pon(och2, campana((523.3, 784, 1046.5), 2.2, (.8, .4, .2)), .24)
for i in range(27):                                      # puntos que se acercan al cero: cada vez más agudos
    m.pon(sin_ - .1 + i * .16, tic(.015, 2000 + i * 260, 6000 + i * 300), .07 + .003 * i, -.6 + i * .04)

# ---------- 7. Newton y Leibniz ----------
m.pon(newton - .05, toc(420), .3, -.5); m.pon(leib - .05, toc(480), .3, .5)
m.pon(leib + .3, trazo(.5, 400, 900), .1, 0)
m.pon(cada, soplo(.9, 200, 1600, .5), .12)
m.pon(asi - .1, soplo(1.2, 160, 1400, .7), .16)
m.pon(calc, golpe(66, 32, .8, .3), .85)
m.pon(calc, campana((440, 659.3, 880), 2.2, (.8, .4, .2)), .2)

# ---------- 8. la derivada ----------
m.pon(yese - .15, soplo(.7, 150, 1200, .5), .14)
m.pon(yese, motor(justo - yese, 92, 96, .2), .18)
m.pon(der, campana((784, 1174.7), 1.6, (.6, .3)), .16)
for n in range(80):                                      # vuelven las farolas: otra vez manejando
    tf = 1.35 * (n + .5)
    if yese + .4 < tf < rep - .6: m.pon(tf - .25, soplo(.6, 400, 3500, .5), .06, .3)

# ---------- 9. la IA: perillas ----------
def clics(t0_, t1_, n, g=.2, pan=0.0, f=4600):
    for k in range(n):
        t_ = t0_ + (t1_ - t0_) * k / max(n - 1, 1)
        m.pon(t_, tic(.016, f, f * 2.6), g, pan); m.pon(t_, toc(rng.uniform(1250, 1650)), g * .32, pan)
m.pon(ia - .1, crujido(1.2, 300), .14)
clics(ia + .2, ia + 1.1, 8, .12)
clics(ia + .9, rep - .5, 24, .07)                         # la perilla que alguien gira buscando
m.pon(rep - .2, soplo(1.6, 90, 900, .6), .3)              # la cámara sale al campo
tt, paso = rep - .1, .2
while tt < si - .3:
    for _ in range(1 + int(6 * min(1, (tt - rep + .1) / 1.2))):
        m.pon(tt + rng.random() * .05, tic(.02, 5000, 12000), .05, rng.uniform(-.9, .9))
    tt += paso; paso = max(.03, paso * .9)
m.pon(si - .5, soplo(.9, 150, 1300, .6), .2)
clics(tant, tant + .3, 4, .3)
k_ = 1                                                    # los intentos que siguen: cada 0.7 s otro empujoncito
while tant + .9 + (k_ - 1) * .7 < fin - .2:
    t_ = tant + .9 + (k_ - 1) * .7
    clics(t_, t_ + .2, 3, .22 * .85 ** k_ + .06); m.pon(t_ + .15, trazo(.3, 620 - 20 * k_, 480 - 20 * k_), .06, -.2); k_ += 1
m.pon(qtr - .4, trazo(.4, 700, 500), .1, .3)
m.pon(qtr + .1, trazo(.4, 600, 400), .14, -.2)            # el error baja tantito

# ---------- 10. el renglón ----------
tt = fin
while tt < acer2 + .4:
    m.pon(tt, tic(.03, 5000, 11000), .05 + rng.random() * .05, -.3 + (tt - fin) * .2); tt += rng.uniform(.03, .1)
m.pon(sin2, campana((659.3, 987.8, 1318.5), 2.4, (.7, .35, .18)), .16)
m.pon(m.dur - 2.4, golpe(48, 24, 1.4, .3), .6)

m.musica([("k01_instante", 0, 0, cec + .05, .02, .12),
          ("k01_instante", 24, parece + .1, m.dur, .9, 2.7)])
n_ = int(1.4 * SR); m.fx[-n_:] *= (np.linspace(1, 0, n_) ** 1.6)[:, None]
m.cierra()
