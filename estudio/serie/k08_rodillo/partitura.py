import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from kit_sonido import *

# Cada pausa entra ANTES de la primera palabra de su frase, en el silencio más cercano.
PAUSAS = {"y el secreto": .35, "esta pared no": .3, "el rodillo avanza": .25, "en cada pasito": .3, "o sea": .45,
          "medir qué": .3, "y el rodillo acaba": .3, "se llama el teorema": .35, "antes cada": .3, "después basta": .2,
          "newton y": .35, "un rodillo una": .45, "son la misma cosa": .45}
m = Mezcla("k08_rodillo", pausas=PAUSAS, cola=3.2).exporta_tiempos()
T = m.T
if "--tiempos" in sys.argv:
    for w in m.W:
        print(f"{w['w']}@{w['s']:.2f}", end=" ")
    print("\nDUR", m.dur)
    raise SystemExit

import math

s = lambda f, d=0: T(f, d).s
e = lambda f, d=0: T(f, d).e
DUR = m.dur
# ---------- los mismos tiempos que Pieza.tsx (q, TA/TB/TC, INICIO, VUELTAS, llega) ----------
q = dict(hoy=s("hoy"), renglE=e("renglón"), secreto=s("y el secreto"), rod1=s("rodillo"), esta=s("esta pared"),
         baj1=s("aquí es bajita"), alt1=s("aquí es alta"), avanza=s("avanza"), que1=s("qué tan rápido crece lo"),
         pasito=s("en cada pasito"), alta2=s("la pared es alta"), altura3=s("la altura de la curva"),
         medir=s("medir qué"), derivar=s("derivar"), sumar=s("sumar"), integrar=s("integrar"), yel=s("y el rodillo acaba"),
         misma=s("misma operación"), sentidos=s("en sentidos"), sentidosE=e("contrarios"), una=s("una deshace"), otraE=e("a la otra"),
         sellama=s("se llama el teorema"), teorema=s("teorema"), fund=s("fundamental del"), yno=s("no le pusieron"),
         antes=s("antes"), problema=s("problema nuevo"), despues=s("después"), basta=s("basta"), quecurva=s("qué curva"),
         ritmoE=e("este ritmo"), yarea=s("y el área sale"), newton=s("newton y"), leibniz=s("leibniz"), cada=s("cada uno"),
         pelearon=s("pelearon"), primeroE=e("primero"), fin1=s("un rodillo una"), crece9=s("lo que crece"),
         acum9=s("y lo que se acumula"), acum9E=e("se acumula", T("y lo que se acumula").i), son=s("son la misma cosa"), sonE=e("son la misma cosa"))
q["rod9"] = s("rodillo", T("un rodillo una").i)
q["pared9"] = s("una pared")

NODOS = [(0, 1.4), (.5, 1.05), (1.1, .84), (1.6, .98), (2.1, 1.35), (2.6, 1.9), (3.1, 2.45), (3.6, 2.85), (4.1, 3.0),
         (4.45, 2.82), (4.7, 2.05), (4.95, 1.12), (5.35, .86), (5.85, .92), (6.4, 1.2), (6.9, 1.48), (7.2, 1.55)]
L, WF, NS = 7.2, .2, 36
def liso(x):
    N = NODOS; x = min(L, max(0, x)); k = 0
    while k < len(N) - 2 and x > N[k + 1][0]: k += 1
    def mm(i):
        if i <= 0: return (N[1][1] - N[0][1]) / (N[1][0] - N[0][0])
        if i >= len(N) - 1: return (N[i][1] - N[i - 1][1]) / (N[i][0] - N[i - 1][0])
        return (N[i + 1][1] - N[i - 1][1]) / (N[i + 1][0] - N[i - 1][0])
    h = N[k + 1][0] - N[k][0]; u = (x - N[k][0]) / h; u2, u3 = u * u, u * u * u
    return (2 * u3 - 3 * u2 + 1) * N[k][1] + (u3 - 2 * u2 + u) * h * mm(k) + (-2 * u3 + 3 * u2) * N[k + 1][1] + (u3 - u2) * h * mm(k + 1)
altura = lambda x: liso(x) + .03 * math.sin(x * 11.3 + .7) + .018 * math.sin(x * 23.7 + 2.1) + .01 * math.sin(x * 41 + .3)
H = [round(sum(altura((i + (k + .5) / 200) * WF) for k in range(200)) / 200, 2) for i in range(NS)]
TA, TB, TC = q["avanza"] - .1, q["pasito"] - .25, q["alta2"] - .35
P1, P2, P3 = (TB - TA) / 8, (TC - TB) / 7, .4
INICIO, PERIODO = [], []
t_ = TA
for i in range(NS):
    P = P1 if i < 8 else P2 if i < 15 else P3
    INICIO.append(t_); PERIODO.append(P); t_ += P
FIN_PINTA = INICIO[-1] + PERIODO[-1] * .5
VUELTAS, DV, GMAX = [.45, .95, 1.4, 1.8, 2.15, 2.47, 2.76, 3.03, 3.28, 3.52, 3.75, 3.97, 4.18], .42, 9
LLEGA = [q["antes"] + .05, q["antes"] + .7, q["problema"] - .1, q["problema"] + .5]

def clamp(x, a=0., b=1.): return min(b, max(a, x))
def prog(t, a, b): return clamp((t - a) / max(b - a, 1e-6))
def ios(x): return -(math.cos(math.pi * clamp(x)) - 1) / 2

# ---------- lo que esta pieza necesita y el kit no trae ----------
def fade(x, a=.01, b=.05):
    x = x.copy(); na, nb = int(a * SR), int(b * SR)
    if na: x[:na] *= np.linspace(0, 1, na)
    if nb: x[-nb:] *= np.linspace(1, 0, nb)
    return x

def rodar(d, lo=160, hi=1500, crep=55, mod=23):
    """La felpa mojada rodando contra el aplanado: ruido grave pulsado por el pelo, con chasquidos de pintura que se despega."""
    n = max(int(d * SR), 64); tt = np.arange(n) / SR
    env = np.sin(np.linspace(0, np.pi, n)) ** .7
    y = banda(ruido(n), lo, hi) * (.7 + .3 * np.sin(2 * np.pi * mod * tt + rng.uniform(0, 6)))
    y += banda(ruido(n), 2200, 6500) * .12
    for _ in range(int(d * crep)):
        i = int(rng.random() * max(1, n - 400)); c = tic(.006, 2600, 8000) * rng.uniform(.08, .35); y[i:i + len(c)] += c[: n - i]
    return y * env

def gota():
    n = int(.07 * SR); tt = np.arange(n) / SR
    f = 650 + 1500 * (tt / .07)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 55) * .8 + tic(.01, 3000, 9000)[:n].sum() * 0

def plaf():
    """La pintura que cae en el piso: golpe húmedo y blando."""
    n = int(.18 * SR); tt = np.arange(n) / SR
    return banda(ruido(n), 120, 1400) * np.exp(-tt * 30) * .8 + np.sin(2 * np.pi * 95 * tt) * np.exp(-tt * 25) * .5

def papel(d=.42):
    """Hoja que pasa: soplo brillante con el chasquido del borde al caer."""
    y = soplo(d, 800, 6500, .55) * .8
    c = tic(.02, 2000, 7000); i = int((d - .05) * SR); y[i:i + len(c)] += c[: len(y) - i] * .9
    return y

def clac(f=900):
    y = toc(f) * .6; a = tic(.018, 2500, 7000); y[:len(a)] += a * .7
    return y

def zumbido(d, f=110):
    """El rodillo recién cargado gira en el aire."""
    n = int(d * SR); tt = np.arange(n) / SR
    env = np.minimum(1, tt / .2) * np.exp(-tt * 1.4)
    return (banda(ruido(n), 200, 1200) * (.6 + .4 * np.sin(2 * np.pi * 14 * tt))) * env

# ---------- 1. el libro ----------
m.pon(0, soplo(.3, 200, 2400, .8), .25)
m.pon(.14, golpe(70, 34, .55, .45), .8)                          # el libro cae sobre la mesa
m.pon(.16, banda(ruido(int(.4 * SR)), 300, 3000) * np.exp(-np.arange(int(.4 * SR)) / SR * 12), .15)
for j, v in enumerate(VUELTAS):
    m.pon(v, papel(DV), .32, .25)
    if j < GMAX:                                                 # la suma de los triángulos avanza (hasta 1,023)
        m.pon(v + .02, clac(1000 + 60 * j), .22, -.3)
        m.pon(v + .05, trazo(.25, 900 + 80 * j, 1500 + 120 * j), .05)
m.pon(q["hoy"] - .1, soplo(.42, 300, 3500, .7), .35)
m.pon(q["hoy"] + .27, golpe(60, 30, .6, .55), .85)               # se cierra
m.pon(q["hoy"] + .58, golpe(48, 24, .9, .25), .7)                # se aplasta en una raya
m.pon(q["hoy"] + .58, campana((523.3, 784), 1.2, (.5, .25)), .08)
m.pon(q["hoy"] + .55, trazo(q["renglE"] + .35 - q["hoy"] - .55, 420, 900), .16)
tt = q["hoy"] + .6
while tt < q["renglE"] + .3:
    m.pon(tt, tic(.02, 4000, 10000), .05 + rng.random() * .04, -.3 + (tt - q["hoy"]) * .2); tt += rng.uniform(.04, .1)

# ---------- 2. el rodillo cargado ----------
m.pon(q["secreto"] - .35, soplo(.55, 200, 2600, .7), .3)          # cae al cuadro
m.pon(q["secreto"] - .05, plaf(), .4)                             # se asienta, mojado
m.pon(q["secreto"], zumbido(q["esta"] + 1.6 - q["secreto"]), .22)
for g in range(9):
    ts = q["rod1"] - .3 + g * .38 + (g % 3) * .07
    if ts + .35 < q["esta"] + 1.6:
        m.pon(ts, gota(), .1, -.2 + (g % 5) * .1)
        m.pon(ts + .42, plaf(), .07, -.2 + (g % 5) * .1)

# ---------- 3. la pared ----------
m.pon(q["esta"] - .3, soplo(1.6, 150, 1400, .4), .26)             # la cámara se aleja; la luz roza el canto
m.pon(q["esta"] + .1, trazo(1.3, 300, 700), .08)
m.pon(q["baj1"] - .4, soplo(.8, 200, 1800, .6), .16)
m.pon(q["baj1"], trazo(.4, 700, 1000), .14, -.2); m.pon(q["baj1"] + .4, tic(.02, 3000, 7000), .2, -.2)
m.pon(q["alt1"] - .35, soplo(.8, 200, 1800, .6), .16)
m.pon(q["alt1"], trazo(.55, 600, 1500), .16, .2); m.pon(q["alt1"] + .5, tic(.02, 3000, 7000), .2, .2)

# ---------- 4-7. pinta: cada franja, de abajo hacia arriba ----------
m.pon(TA - .75, soplo(.8, 150, 1500, .6), .2)
for i in range(NS):
    a, P = INICIO[i], PERIODO[i]
    lento = 8 <= i < 15
    g = (.42 if lento else .3) * (.6 + .2 * H[i])                 # más pared, más pintura, más sonido
    m.pon(a, rodar(P * .5, 160, 1300 + 250 * H[i]), g, .1)
    m.pon(a + P * .5, rodar(P * .36, 220, 1800, 20), g * .45, .1)
    m.pon(a + P * .5, clac(1250), .06 if not lento else .1, -.35)  # el contador
    if lento:
        m.pon(a + P * .5 + .05, campana((1318.5, 1975.5), .9, (.5, .2)), .045, -.2)   # «+0.268» sube al contador
    m.pon(a + P * .9, tic(.015, 1800, 5000), .07, .1)
m.pon(q["que1"] - .1, tic(.02, 3500, 9000), .14, .4)              # aparece el «crece por metro»
m.pon(q["altura3"] - .2, campana((659.3, 987.8, 1318.5), 2.0, (.6, .3, .15)), .13)   # ritmo = altura
m.pon(FIN_PINTA + .5, soplo(1.2, 160, 1300, .5), .14)

# ---------- 8-9. derivar aprieta, integrar extiende ----------
def ola(t0, t1, izq_a_der, f0, f1, g):
    for i in range(NS):
        fr = (i + .5) / NS
        c0 = t0 + (t1 - .45 - t0) * (fr if izq_a_der else 1 - fr)
        pan = (-.8 + 1.6 * fr)
        m.pon(c0 + .2, tic(.012, f0, f1), g, pan)
m.pon(q["medir"] - .8, soplo(1.2, 150, 1400, .5), .16)
ola(q["medir"] + .3, q["derivar"] + .2, True, 4000, 11000, .07)
m.pon(q["medir"] + .3, trazo(q["derivar"] - q["medir"], 1400, 700), .1)
# el rodillo vuela de regreso al principio y vuelve pintando de corrido (mismo horario que Pieza.tsx)
a8, b8, d8 = q["derivar"] + .25, q["sumar"] + .3, q["integrar"] - .1
m.pon(a8, soplo(b8 - a8, 250, 3000, .5), .22, .5)
for i in range(NS):
    fr = (i + .5) / NS; ti = b8 + (d8 - b8) * fr
    m.pon(ti, tic(.012, 1400, 4200), .09, -.8 + 1.6 * fr)
m.pon(b8, rodar(d8 - b8, 140, 1300, 40, 7), .3)
m.pon(d8, soplo(.8, 200, 1800, .6), .12, .6)
m.pon(q["misma"] - .1, soplo(.6, 300, 3000, .6), .12, .4); m.pon(q["misma"] + .25, soplo(.6, 300, 3000, .6), .12, -.4)
for k in range(3):
    m.pon(q["misma"] + k * 1.9 + .3, soplo(1.2, 200, 1600, .5), .055, (-1) ** k * .3)
m.pon(q["sentidos"] - .45, soplo(.7, 400, 5000, .5), .08, .7); m.pon(q["sentidos"] - .45, soplo(.7, 400, 5000, .5), .08, -.7)
ola(q["una"] - .15, q["una"] + .75, False, 4000, 11000, .08)
ola(q["una"] + .8, q["otraE"] + .35, True, 1400, 4200, .1)

# ---------- 10. el nombre ----------
m.pon(q["sellama"] - .3, soplo(1.6, 120, 1200, .5), .2)             # la grúa sube
m.pon(q["teorema"] - .1, golpe(66, 32, .7, .3), .5)
m.pon(q["fund"] - .1, golpe(52, 26, 1.1, .25), .85)
m.pon(q["fund"] - .1, campana((440, 659.3, 880), 2.6, (.8, .4, .2)), .2)

# ---------- 11. antes: un problema nuevo cada vez ----------
for j, ll in enumerate(LLEGA):
    m.pon(ll - .45, soplo(.45, 600, 5000, .7), .2, (-1) ** j * -.4)
    m.pon(ll - .02, golpe(140, 70, .2, .9), .22, (-1) ** j * -.4)
    m.pon(ll + .05, trazo(1.0, 500 + 60 * j, 900 + 80 * j), .06, (-1) ** j * -.4)

# ---------- 12. después: la curva que crece a este ritmo ----------
m.pon(q["despues"] - .2, golpe(80, 40, .45, .3), .4)
m.pon(q["basta"], trazo(q["ritmoE"] + .25 - q["basta"], 300, 900), .2)
m.pon(q["yarea"] - .05, rodar(.75, 160, 1500), .3)
m.pon(q["yarea"] + .3, campana((587.3, 880, 1174.7), 2.2, (.7, .35, .18)), .17)

# ---------- 13. Newton y Leibniz ----------
m.pon(q["newton"] - .2, soplo(.6, 300, 3000, .4), .2, -.6)
m.pon(q["leibniz"] - .2, soplo(.6, 300, 3000, .4), .2, .6)
m.pon(q["pelearon"] - .45, soplo(.5, 300, 3500, .9), .25)
m.pon(q["pelearon"], golpe(90, 40, .5, .7), .75)
m.pon(q["pelearon"], quiebre := banda(ruido(int(.3 * SR)), 1800, 8000) * np.exp(-np.arange(int(.3 * SR)) / SR * 14), .2)
for k in range(1, 6):
    tk = q["pelearon"] + k * math.pi / 7.5
    if tk < q["primeroE"]: m.pon(tk, toc(300 + 30 * k), .18 * .85 ** k, (-1) ** k * .3)
a_, b_ = q["pelearon"] + .3, q["primeroE"] - .1
ant = 1699; x_ = a_
while x_ < b_ + .05:
    yr = round(1699 + 17 * ios(prog(x_, a_, b_)))
    if yr != ant: m.pon(x_, clac(800 + 25 * (yr - 1699)), .2, -.1); ant = yr
    x_ += .005

# ---------- 14. el final ----------
m.pon(q["fin1"] - .5, soplo(1.4, 150, 1300, .5), .2)
m.pon(q["rod9"] - .1, rodar(.7, 160, 1300), .22, .6)
m.pon(q["pared9"], trazo(.6, 400, 800), .1)
for i in range(NS):
    m.pon(q["crece9"] - .1 + (i * .06 + .1) / 4, tic(.012, 4000, 10000), .06, -.8 + 1.6 * (i + .5) / NS)
m.pon(q["acum9"] - .05, soplo(1.4, 150, 1500, .5), .18)
tt = q["son"] - .15
while tt < q["sonE"] + .9:
    m.pon(tt, tic(.03, 5000, 11000), .05 + rng.random() * .05, -.3 + (tt - q["son"]) * .3); tt += rng.uniform(.03, .1)
m.pon(q["sonE"] + .9, campana((523.3, 784, 1046.5), 2.6, (.7, .35, .18)), .16)
m.pon(DUR - 2.4, golpe(48, 24, 1.4, .3), .5)

# ---------- música: pulso desde el primer cuadro; calla en el nombre del teorema y vuelve en «no le pusieron» ----------
OFS = 4.0
m.musica([("k08_rodillo", OFS, 0, q["sellama"] + .05, .02, .3),
          ("k08_rodillo", OFS + q["yno"] - .15, q["yno"] - .15, DUR, .35, 2.7)])
n_ = int(1.4 * SR); m.fx[-n_:] *= (np.linspace(1, 0, n_) ** 1.6)[:, None]
m.cierra()
