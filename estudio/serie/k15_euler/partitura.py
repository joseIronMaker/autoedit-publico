import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from kit_sonido import *

# Cada pausa entra ANTES de la primera palabra de su frase, en el silencio más cercano.
PAUSAS = {"mira estos puntos": .35, "la red no las": .2, "una flecha en cada": .2, "y cómo se resuelve": .25,
          "como una hoja": .4, "con pasos grandes": .4, "con pasos chiquitos": .3, "en una red profunda": .45,
          "en dos mil quince": .3, "paso tras paso": .45, "nadie le dijo": .45}
m = Mezcla("k15_euler", pausas=PAUSAS, cola=3.2).exporta_tiempos()
T = m.T
if "--tiempos" in sys.argv:
    for w in m.W:
        print(f"{w['w']}@{w['s']:.2f}", end=" ")
    print("\nDUR", m.dur)
    raise SystemExit

import math

# ======================= el sonido: los mismos tiempos que remotion/src/serie/k15/Pieza.tsx =======================
def fade(x, a=.01, b=.05):
    x = x.copy(); na, nb = int(a * SR), int(b * SR)
    if na: x[:na] *= np.linspace(0, 1, na)
    if nb: x[-nb:] *= np.linspace(1, 0, nb)
    return x

def plip(f=1100, dur=.12):
    """Gota en el agua: un tono que cae muy rápido y se apaga."""
    n = int(dur * SR); tt = np.arange(n) / SR
    fr = f * (1 + .9 * np.exp(-tt / .014)); y = np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-tt / .028)
    return fade(y, .002, .02)

def chapuzon(f=420):
    """La hoja que cae al agua: gota grande y salpicadura."""
    n = int(.4 * SR); y = banda(ruido(n), 350, 3200) * np.exp(-np.linspace(0, 8, n)) * .55
    p = plip(f, .2); y[:len(p)] += p * .9
    return y

def vidrio(f=2600, dur=.5):
    """Una lámina de vidrio que suena apenas: dos parciales inarmónicos que se apagan."""
    n = int(dur * SR); tt = np.arange(n) / SR
    y = (np.sin(2 * np.pi * f * tt) + .5 * np.sin(2 * np.pi * f * 2.76 * tt)) * np.exp(-tt / (dur * .3))
    return fade(y, .001, .03)

def cruces(k_de_t, t0, t1, g=.018, f0=900, f1=2200, pan=0.0, cada=1, kmax=152):
    """Un tic por cada capa que la animación cruza entre t0 y t1 (misma función k(t) que Pieza.tsx)."""
    ant, tt_ = math.floor(k_de_t(t0)), t0
    while tt_ < t1:
        tt_ += .004; k = math.floor(k_de_t(tt_))
        if k != ant and k % cada == 0 and 0 < k <= kmax:
            u = k / kmax
            m.pon(tt_, tic(.007, 3500, 10000), g, pan + rng.uniform(-.3, .3)); m.pon(tt_, toc(f0 + (f1 - f0) * u), g * .45, pan)
        ant = k

def prog(x, a, b): return min(1, max(0, (x - a) / max(b - a, 1e-6)))
def ioc(x): x = min(1, max(0, x)); return 4 * x ** 3 if x < .5 else 1 - (-2 * x + 2) ** 3 / 2
def ios(x): x = min(1, max(0, x)); return -(math.cos(math.pi * x) - 1) / 2
def oc(x): x = min(1, max(0, x)); return 1 - (1 - x) ** 3

s = lambda f, d=0: T(f, d).s
e = lambda f, d=0: T(f, d).e
NF, NG = 152, 6
por, metodo, euler1, mil, mira = s("por dentro"), s("un método"), s("euler"), s("mil setecientos"), s("mira estos puntos")
dos, enredadasE, ninguna, lared, golpe_, aprende = s("dos espirales"), e("enredadas"), s("ninguna línea recta"), s("la red no las"), s("de golpe"), s("aprende otra") - .15
encada, hacia, tantito, una = s("en cada lugar"), s("hacia dónde empujar"), s("tantito"), s("flecha en cada") - .4
eso, ecdif, tedice, ycomo, comoE = s("es una ecuación") - .3, s("ecuación diferencial"), s("te dice cómo"), s("y cómo se resuelve"), s("como euler")
miras, pasito1, vuelves = s("miras la flecha"), s("pasito", T("das un pasito").i), s("vuelves a mirar")
pasito2 = s("pasito", T("otro pasito").i)
hoja, nunca, solo, estaE = s("como una hoja"), s("nunca conoce"), s("solo la corriente"), e("justo donde está")
conG, grandes, sales, corrE = s("con pasos grandes"), s("pasos grandes"), s("te sales"), e("de la corriente", T("pero te sales").i)
conC, enuna, toma, empE = s("con pasos chiquitos"), s("en una red profunda"), s("toma los puntos"), e("un empujoncito")
q15, ciento, armadas, ganaron, imagenesE = s("en dos mil quince"), s("ciento cincuenta"), s("armadas así"), s("ganaron la"), e("reconocer imágenes")
q18, d18, llevo, envez, directamente = s("y en dos mil dieciocho"), s("dos mil dieciocho"), s("lo llevó"), s("en vez de capas"), s("directamente")
paso = s("tras paso") - .42
desenredanE, hasta, basta, separarlas = e("se desenredan"), s("hasta que una"), s("basta"), s("separarlas")
nadie, soloA, ysig, fin = s("nadie le dijo"), s("solo aprendió"), s("siguió") - .35, e("paso a paso")

# Las mismas funciones k(t) de Pieza.tsx.
def kArranque(t): u = prog(t, -.3, metodo + .9); return NF * u * (1.6 - .6 * u)
def kChicos(t):
    a, b = conC + .1, enuna - .2; kb = 12 * (b - a)
    return max(0, 12 * (t - a)) if t < b else min(NF, kb + (NF - kb) * prog(t, b, empE + .15))
JG = [grandes + j * .36 for j in range(NG)]
kPulso = lambda t: NF * prog(t, q15 - .1, imagenesE + .3)
kRepite = lambda t: NF * prog(t, paso, desenredanE + .1)
kLuz = lambda t: NF * prog(t, ysig - .2, fin + .05)

# ---- las espirales: las mismas canicas que Pieza.tsx (azar(97) portado), para contar «mal clasificados» ----
def azar(seed):
    st = [seed & 0xFFFFFFFF]
    imul = lambda a, b: ((a & 0xFFFFFFFF) * (b & 0xFFFFFFFF)) & 0xFFFFFFFF
    def f():
        st[0] = (st[0] + 0x6D2B79F5) & 0xFFFFFFFF; t = st[0]
        t = imul(t ^ (t >> 15), t | 1)
        t = (t ^ ((t + imul(t ^ (t >> 7), t | 61)) & 0xFFFFFFFF)) & 0xFFFFFFFF
        return ((t ^ (t >> 14)) & 0xFFFFFFFF) / 4294967296
    return f
A_, R0, NPC = 2.2 * math.pi, .14, 80
rr = np.linspace(R0, 1, 4001); dd = np.sqrt(1 + (A_ * rr) ** 2); sa = np.concatenate([[0], np.cumsum((dd[1:] + dd[:-1]) / 2 * np.diff(rr))])
rj = azar(97); X0 = np.zeros((2 * NPC, 2))
for cl in range(2):
    for j in range(NPC):
        r = np.interp((j + .5) / NPC * sa[-1], sa, rr); th = A_ * r + cl * math.pi
        X0[cl * NPC + j] = [r * math.cos(th) + (rj() - .5) * .016, r * math.sin(th) + (rj() - .5) * .016]
XF = X0.copy()
for _ in range(NF):
    rad = np.hypot(XF[:, 0], XF[:, 1]); XF = np.stack([XF[:, 0] + A_ * rad * XF[:, 1] / NF, XF[:, 1] - A_ * rad * XF[:, 0] / NF], 1)
esA = np.arange(2 * NPC) < NPC
def errores(P, ang, off):
    sg = P[:, 0] * math.cos(ang) + P[:, 1] * math.sin(ang) - off
    e_ = int(((sg > 0) != esA).sum()); return min(e_, 2 * NPC - e_)
def conteo(P, t0, t1, ang_off, g=.05, f=1500):
    """Un clic de contador cada vez que cambia el número de «mal clasificados» (las mismas cuentas que el dibujo)."""
    ant, tt_ = None, t0
    while tt_ < t1:
        n_ = errores(P, *ang_off(tt_))
        if ant is not None and n_ != ant: m.pon(tt_, tic(.012, 2500, 7000), g, .25); m.pon(tt_, toc(f + 6 * n_), g * .5, .25)
        ant = n_; tt_ += .01
    return ant

# ---- 1. la torre: los puntos cruzan las capas ----
m.pon(0, golpe(58, 30, .7, .25), .45)
m.pon(.05, soplo(7.2, 160, 1800, .25), .05)                      # la grúa sube con los puntos (bajo: «tapaba» «cientos de capas»)
cruces(kArranque, 0, metodo + .9, .013, 700, 2100)
m.pon(por - .4, soplo(1.4, 250, 1800, .2), .06)                  # la cámara se mete en la torre
m.pon(euler1 - .05, campana((392.0, 587.3, 784.0), 1.8, (.5, .25, .12)), .08)
m.pon(mil - .1, toc(820), .2); m.pon(mil - .08, tic(.015, 2500, 7000), .1)
m.pon(mira - .95, trazo(1.1, 1500, 280), .08)                     # de vuelta al principio, de bajada
m.pon(mira - 1.0, soplo(1.3, 200, 2200, .8), .14)
m.pon(mira + .2, toc(300), .22); m.pon(mira + .2, golpe(74, 40, .3, .45), .25)    # el vidrio se asienta
# ---- 2. las espirales y la recta ----
gIni = mira + .75                                                # = G_INI de Pieza.tsx: la guía arranca con «puntos:»
for cl, pan in ((0, -.35), (1, .35)):
    m.pon(gIni, trazo(enredadasE + .1 - gIni, 320 + 80 * cl, 980 + 80 * cl), .045, pan)
    for j in range(0, NPC, 4):                                     # cada canica se enciende cuando la guía pasa
        tj = gIni + (enredadasE + .1 - gIni) * (math.acos(1 - 2 * ((j + .5) / NPC)) / math.pi)
        m.pon(tj, tic(.008, 4000, 11000), .02, pan)
m.pon(ninguna - .55, soplo(1.0, 500, 2600, .3), .03)              # la regla de vidrio entra, en la pausa
conteo(X0, ninguna + .05, lared - .1, lambda t: (.3 + 2.75 * ios(prog(t, ninguna + .05, lared - .1)), .13 * math.sin(2.3 * (t - ninguna))), .016, 900)
# ---- 3. de golpe: un solo paso con h = 1 ----
m.pon(golpe_ + .02, golpe(62, 28, .7, .45), .7)
m.pon(golpe_ + .02, soplo(.55, 300, 7000, .08), .3)
m.pon(aprende + .02, soplo(.75, 200, 3500, .85), .2)                # y vuelven
m.pon(aprende + .62, toc(330), .18)
# ---- 4. una flecha en cada lugar ----
m.pon(encada - .05, trazo(1.3, 700, 1500), .045, -.2)
for i in range(40): m.pon(encada - .05 + 1.25 * (i / 40) ** .8, tic(.006, 5000, 11000), .016, rng.uniform(-.7, .7))
m.pon(hacia, toc(1500), .09, .2); m.pon(hacia + .02, tic(.01, 4000, 9000), .05, .2)
m.pon(tantito - .02, toc(950), .15); m.pon(tantito, trazo(.25, 600, 900), .05)
n_c = int((hoja + .3 - (una - .3)) * SR); tt_c = np.arange(n_c) / SR                  # las corrientes: aire que gira
aire = banda(ruido(n_c), 300, 2600) * (1 + .45 * np.sin(2 * np.pi * .23 * tt_c)) * np.clip(tt_c / .8, 0, 1)
m.pon(una - .3, fade(aire, .5, .6), .016)
m.pon(eso - .15, campana((392.0, 587.3, 784.0), 1.9, (.5, .25, .12)), .07)
m.pon(tedice, campana((659.3, 987.8), 1.2, (.35, .18)), .05)
m.pon(ycomo + .05, soplo(2.3, 200, 2600, .8), .15)                   # la cámara baja a la canica
m.pon(comoE + .2, campana((523.3, 784.0), 1.4, (.4, .2)), .06)
for t_m, t_p in [(miras + .25, pasito1 - .08), (vuelves + .3, pasito2 - .05)]:
    m.pon(t_m, toc(1500), .09, .2); m.pon(t_m + .02, tic(.01, 4000, 9000), .05, .2)
    m.pon(t_p, trazo(.22, 500, 900), .07); m.pon(t_p + .2, toc(900), .13)
# ---- 5. el río ----
NHR = 24; RS0 = hoja + .35; RDT = (estaE - .3 - RS0) / NHR
rio_d = conG + .1 - (hoja - .5)
agua = banda(ruido(int(rio_d * SR)), 180, 1300) * (1 + .5 * np.sin(np.arange(int(rio_d * SR)) / SR * 2 * np.pi * .7))
m.pon(hoja - .5, fade(agua, .5, .5), .05)
m.pon(hoja - .15, chapuzon(520), .2)
for k in range(NHR): m.pon(RS0 + k * RDT + .14, plip(rng.uniform(950, 1400)), .045, rng.uniform(-.3, .3))
m.pon(nunca - .15, soplo(1.3, 250, 2500, .4), .1)
m.pon(solo - .1, soplo(1.2, 250, 2500, .6), .1)
m.pon(estaE - .25, soplo(1.2, 300, 2200, .4), .08)
# ---- 6. pasos grandes: salen disparados ----
for j, tj in enumerate(JG):
    m.pon(tj - .02, golpe(66 - 5 * j, 30, .3, .35), .2 + .04 * j)
    m.pon(tj, soplo(.4, 400, 6000, .15), .07 + .025 * j, rng.uniform(-.5, .5))
m.pon(sales - .05, campana((233.1, 246.9), 1.6, (.4, .4)), .06)    # dos notas que chocan: fuera de la corriente
m.pon(corrE + .25, soplo(.8, 200, 3000, .85), .15)                   # y regresan
# ---- 7. pasos chiquitos, y cada paso es una capa ----
cruces(kChicos, conC + .05, empE + .2, .016, 800, 2000)
m.pon(enuna - .15, soplo(2.2, 160, 2400, .5), .14)                   # la cámara se inclina: la torre crece
for k in range(0, NF + 1, 8):                                       # el vidrio de cada capa nueva
    tk = next((x / 100 for x in range(int((conC) * 100), int((empE + .3) * 100)) if kChicos(x / 100) >= k), None)
    if tk and tk > enuna: m.pon(tk, vidrio(2400 + 6 * k, .4), .012, rng.uniform(-.5, .5))
m.pon(toma - .1, trazo(2.2, 900, 1500), .04, .2)
# ---- 8. 2015 ----
m.pon(q15 - .6, soplo(1.6, 200, 2500, .5), .12)
m.pon(q15 - .02, golpe(66, 32, .8, .3), .5); m.pon(q15, campana((523.3, 784.0, 1046.5), 2.2, (.6, .3, .16)), .07)
cruces(kPulso, q15 - .1, imagenesE + .35, .014, 900, 2300)
m.pon(ciento - .05, toc(820), .2); m.pon(ciento - .03, tic(.015, 2500, 7000), .1)
m.pon(armadas, campana((659.3, 987.8), 1.4, (.4, .2)), .05)
m.pon(ganaron, campana((392.0, 587.3, 784.0), 1.8, (.5, .25, .12)), .06)
# ---- 9. 2018: en vez de capas ----
m.pon(d18 - .02, golpe(62, 30, .7, .3), .42)
m.pon(llevo + .55, trazo(.8, 500, 1100), .05)
for k in range(0, NF, 2):                                           # las láminas se apagan de arriba abajo
    dis = (1 - k / NF) * .55 + .2
    m.pon(envez - .15 + dis * 1.75, tic(.006, 5000, 12000), .012, rng.uniform(-.6, .6))
m.pon(envez, soplo(2.0, 1500, 8000, .5), .05)
m.pon(directamente, campana((392.0, 587.3, 784.0), 2.0, (.5, .25, .12)), .07)
# ---- 10. paso tras paso, y la recta que basta ----
m.pon(paso - 1.2, soplo(1.0, 200, 2000, .35), .09)                    # la torre se aplasta: de frente otra vez (acaba antes de «Paso»)
m.pon(paso - 1.05, trazo(1.0, 1400, 300), .07)
cruces(kRepite, paso, desenredanE + .15, .008, 800, 2200)
m.pon(hasta - .1, soplo(1.4, 700, 4500, .3), .05)
conteo(XF, hasta + .15, basta + .3, lambda t: (1.15 * (1 - oc(prog(t, hasta + .15, basta + .1))), 0.0), .05, 1300)
m.pon(basta + .08, golpe(70, 34, .5, .5), .5)
m.pon(basta + .1, campana((523.3, 659.3, 784.0, 1046.5), 2.6, (.6, .4, .25, .12)), .09)
# ---- 11. la torre otra vez, y el renglón ----
m.pon(nadie - .5, soplo(2.4, 150, 1600, .5), .12)
for i in range(30): m.pon(soloA - .2 + 1.1 * (i / 30) ** .8, tic(.006, 5000, 11000), .014, rng.uniform(-.7, .7))
cruces(kLuz, ysig - .25, fin + .1, .013, 900, 2400)
tt_ = ysig - .1
while tt_ < fin - .1:                                               # la pluma escribe el renglón
    m.pon(tt_, tic(.03, 5000, 11000), .035 + rng.random() * .035, -.3 + (tt_ - ysig) * .2); tt_ += rng.uniform(.03, .1)
m.pon(fin + .1, campana((261.6, 392.0, 523.3, 659.3), 3.4, (.6, .4, .25, .14)), .1)
m.pon(fin + .08, golpe(48, 24, 1.4, .3), .4)

# ---- la música: el arranque sube despacio; el drop cae en «Aprende otra cosa»; el respiro de la pista, en los pasos
# chiquitos; y tras «separarlas» la pista salta a su cola tranquila (compás 54) para el cierre. Niveles medidos: la pista
# entera da -12.9 LUFS, su arranque -24.6 y su cola -23.6; los tramos se compensan para quedar unos 10 dB bajo la voz.
BAR = 1.887
CORTE = 46 * BAR                                    # 86.80: el compás que empieza justo después de «separarlas»
m.musica([("k15_euler", 0, 0, 10 * BAR + .03, .02, .04)], nivel=-17.8)
m.musica([("k15_euler", 10 * BAR, 10 * BAR, CORTE + .25, 0, .5)], nivel=-27.0)
m.musica([("k15_euler", 54 * BAR - .25, CORTE - .25, m.dur, .5, 2.6)], nivel=-19.3)
n_ = int(1.4 * SR); m.fx[-n_:] *= (np.linspace(1, 0, n_) ** 1.6)[:, None]
m.cierra()
