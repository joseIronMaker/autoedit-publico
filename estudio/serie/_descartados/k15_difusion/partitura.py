import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from kit_sonido import *

# Cada pausa entra ANTES de la primera palabra de su frase, en el silencio más cercano.
PAUSAS = {"la ia no sabe": .2, "una flecha en cada": .25, "y cómo se resuelve": .2, "como una hoja": .35,
          "con pasos grandes": .4, "con pasos chiquitos": .3, "por eso los": .35, "en cada paso": .7,
          "nadie guardó": .5, "existía solo": .3}
m = Mezcla("k15_difusion", pausas=PAUSAS, cola=3.2).exporta_tiempos()
T = m.T
if "--tiempos" in sys.argv:
    for w in m.W:
        print(f"{w['w']}@{w['s']:.2f}", end=" ")
    print("\nDUR", m.dur)
    raise SystemExit

# ======================= el sonido: los mismos tiempos que Pieza.tsx =======================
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
    """La hoja que cae lejos: gota grande y salpicadura."""
    n = int(.4 * SR); y = banda(ruido(n), 350, 3200) * np.exp(-np.linspace(0, 8, n)) * .55
    p = plip(f, .2); y[:len(p)] += p * .9
    return y

def zumbido(dur, f=60):
    """Tele sin señal: el zumbido de la red y su armónico."""
    n = int(dur * SR); tt = np.arange(n) / SR
    return fade((np.sin(2 * np.pi * f * tt) * .6 + np.sin(2 * np.pi * 2 * f * tt) * .3 + np.sin(2 * np.pi * 3 * f * tt) * .12), .2, .3)

def apaga():
    """La tele que se apaga: un silbido que cae y un golpe sordo."""
    n = int(.32 * SR); tt = np.arange(n) / SR
    y = np.sin(2 * np.pi * np.cumsum(3200 * np.exp(-tt / .07) + 120) / SR) * np.exp(-tt / .12) * .5
    return fade(y, .002, .05)

def pasos(t0, t1, k0, k1, g=.045, f0=900, f1=1700, pan=0.0):
    """Un tic por cada paso de Euler que la animación cruza entre t0 y t1 (lineal, como en el dibujo)."""
    for k in range(int(math.floor(k0)) + 1, int(math.floor(k1)) + 1):
        tk = t0 + (k - k0) / (k1 - k0) * (t1 - t0); u = (k - k0) / max(1, k1 - k0)
        m.pon(tk, tic(.012, 3000, 9000), g, pan + rng.uniform(-.25, .25))
        m.pon(tk, toc(f0 + (f1 - f0) * u), g * .5, pan)

import math
s = lambda f, d=0: T(f, d).s
e = lambda f, d=0: T(f, d).e
imagen, esta, con, mil = s("imagen"), s("está resolviendo"), s("con un método"), s("mil setecientos")
empieza, estatica, laia, golpe_, golpeE, aprendio = s("empieza con"), s("estática"), s("la ia no sabe"), s("de golpe"), e("de golpe"), s("aprendió")
encada, hacia, imagen2E, una = s("en cada punto"), s("hacia dónde mover"), e("más a una imagen"), s("flecha en cada") - .27
eso, ycomo, euler2 = s("eso es una"), s("y cómo se resuelve"), s("euler", T("como euler").i)
miras, pasito1, vuelves, otro = s("miras la flecha"), s("pasito", T("das un pasito").i), s("vuelves a mirar"), s("otro pasito")
hoja, nunca, solo, estaE = s("como una hoja"), s("nunca conoce"), s("solo la corriente"), e("justo donde está")
grandes, llegas, sales, ylaimagen, chueca = s("pasos grandes"), s("llegas rápido"), s("te sales"), s("y la imagen sale"), s("chueca")
conG = grandes - .16
conC, tardaE, tienen, opcion, euler3 = s("con pasos chiquitos"), e("tarda más"), s("tienen una opción"), s("opción"), s("euler", T("literalmente").i)
veinte, treinta, cincuenta, cincuentaE = s("veinte"), s("treinta"), s("cincuenta"), e("cincuenta")
encadapaso, manchas, formas, rostro = s("en cada paso"), s("unas manchas"), s("unas formas"), s("un rostro")
nadie, existia, regla = s("guardó") - .49, s("existía"), s("regla de cambio")
y2, siguiendo, fin = s("apareció") - .2, s("siguiendo la corriente"), e("siguiendo la corriente")
NHR = 24; RS0 = hoja + .35; RDT = (estaE - .3 - RS0) / NHR
JG = [grandes + .05, llegas + .1, sales - .12, sales + .45]

# ---- 1. la estática: un siseo que sigue a la cantidad de ruido en pantalla ----
K = [(0, 1), (.3, 1), (3.0, .08), (con + .15, .08), (mil + .2, 1), (empieza - 1, 1), (estatica, 1.25), (golpe_ + .05, 1.25), (golpe_ + .2, 0),
     (aprendio + .02, 0), (aprendio + .08, .55), (hacia, .55), (imagen2E + .1, .15), (ycomo, .15), (euler2 + .2, .45), (euler2 + .5, 0),
     (ylaimagen - .2, 0), (ylaimagen + .1, .5), (ylaimagen + 1.2, .2), (conC - .45, .2), (conC - .15, .7), (tardaE + .1, .04),
     (tienen - .3, .04), (opcion + .25, .7), (euler3 + .5, .12), (cincuentaE + .3, .12), (encadapaso - .1, .7), (rostro + .1, .04),
     (existia + .1, .04), (s("regla de cambio") + .2, .3), (y2 + .1, .3), (fin - .15, .02), (m.dur, 0)]
n = m.N; tt = np.arange(n) / SR
env = np.interp(tt, [k[0] for k in K], [k[1] for k in K])
sis = banda(ruido(n), 2600, 9500) * (1 + .35 * banda(ruido(n), 4, 30) * 6)
m.pon(0, sis * env * np.where(tt < 18.7, .45, 1.0), .014)        # bajo: kit_escucha la oyó tapando la voz a .032
m.pon(empieza - .6, zumbido(laia - empieza + 1.0), .025)           # la tele sin señal zumba
m.pon(0, golpe(58, 30, .7, .25), .45)                               # la tele se enciende
m.pon(.1, soplo(2.8, 300, 5000, .85), .12)                          # los granos se ordenan
m.pon(imagen - .1, campana((523.3, 784.0, 1046.5), 2.4, (.6, .3, .16)), .1)
m.pon(esta - .05, trazo(1.6, 400, 1200), .05)                       # los caminos aparecen
m.pon(con + .1, soplo(2.4, 300, 4000, .3), .12)                     # de vuelta a la estática
# ---- 2. de golpe: un solo paso, la tele se apaga ----
m.pon(golpe_ + .04, apaga(), .1)
m.pon(golpeE + .04, golpe(70, 28, .55, .35), .42)
m.pon(aprendio - .02, soplo(.7, 200, 4000, .2), .16)                # y vuelve, ya con la música
# ---- 3. una flecha en cada lugar, y los primeros pasos ----
m.pon(encada - .05, trazo(1.3, 700, 1500), .05, -.2)
pasos(hacia, imagen2E + .1, 0, 24, .04, 800, 1500)
m.pon(una - .05, campana((1318.5, 1975.5), 1.2, (.4, .2)), .05)
m.pon(eso - .2, campana((392.0, 587.3, 784.0), 1.8, (.5, .25, .12)), .07)
m.pon(ycomo, soplo(1.6, 400, 3000, .4), .1)
m.pon(euler2 - .1, soplo(1.0, 200, 2400, .8), .14)                  # la cámara se mete al grano
for t_m, t_p in [(miras + .25, pasito1 - .08), (vuelves + .3, otro + .18)]:
    m.pon(t_m, toc(1500), .09, .2); m.pon(t_m + .02, tic(.01, 4000, 9000), .05, .2)
    m.pon(t_p, trazo(.22, 500, 900), .07); m.pon(t_p + .2, toc(900), .12)
# ---- 4. el río ----
rio_d = ylaimagen + .2 - (hoja - .4)
agua = banda(ruido(int(rio_d * SR)), 180, 1300) * (1 + .5 * np.sin(np.arange(int(rio_d * SR)) / SR * 2 * np.pi * .7))
m.pon(hoja - .4, fade(agua, .5, .4), .05)
m.pon(hoja - .15, chapuzon(520), .2)                                # la hoja cae al agua
for k in range(NHR):
    m.pon(RS0 + k * RDT + .14, plip(rng.uniform(950, 1400)), .045, rng.uniform(-.3, .3))
m.pon(nunca - .15, soplo(1.3, 250, 2500, .4), .1)                   # la cámara se aleja: el mapa
m.pon(solo - .1, soplo(1.2, 250, 2500, .6), .1)
m.pon(estaE - .25, soplo(1.2, 300, 2200, .4), .08)
for j, tj in enumerate(JG):                                         # las zancadas
    m.pon(tj - .26, trazo(.28, 300, 800), .06)
    if j < 2: m.pon(tj + .2, chapuzon(rng.uniform(380, 460)), .22, -.2 + .2 * j)
    elif j == 2: m.pon(tj + .2, toc(360), .35); m.pon(tj + .21, tic(.02, 1500, 5000), .2)   # cae en las piedras
    else: m.pon(tj, trazo(.18, 900, 700), .04)                       # la cuarta ya no la mueve: sin corriente
m.pon(sales + .3, campana((233.1, 246.9), 1.6, (.4, .4)), .06)      # dónde debía caer: dos notas que chocan
# ---- 5. chueca y fiel ----
for k, tj in enumerate([ylaimagen + .12, ylaimagen + .42, ylaimagen + .72, ylaimagen + 1.02]):
    m.pon(tj, golpe(64 - 4 * k, 34, .3, .3), .22 + .03 * k)
m.pon(chueca, campana((311.1, 329.6, 466.2), 1.6, (.4, .35, .2)), .06)
m.pon(conC - .5, soplo(.6, 600, 3000, .3), .08)
pasos(conC - .05, tardaE + .1, 0, 50, .03, 800, 2000)
m.pon(tardaE + .1, campana((523.3, 784.0, 1046.5, 1568.0), 2.0, (.6, .3, .2, .1)), .09)
m.pon(tienen - .3, soplo(1.6, 400, 3000, .4), .09)
# ---- 6. «Euler», y los números de pasos ----
m.pon(opcion + .3, trazo(euler3 + .2 - opcion, 300, 1100), .05)
pasos(opcion + .3, euler3 + .5, 0, 30, .025, 900, 1600, .2)
m.pon(euler3 + .3, campana((392.0, 587.3, 784.0), 1.8, (.5, .3, .15)), .08)
for tn, N, f, pan in [(veinte, 20, 700, -.5), (treinta, 30, 900, 0), (cincuenta, 50, 1150, .5)]:
    m.pon(tn - .12, toc(f), .22, pan); m.pon(tn - .1, tic(.015, 2500, 7000), .1, pan)
    for j in range(1, N + 1):
        m.pon(tn + .45 * (1 - (1 - j / N) ** 3) ** 1, tic(.006, 5000, 11000), .02, pan)
m.pon(cincuentaE + .3, soplo(1.4, 400, 3000, .4), .08)
# ---- 7. el rostro, paso a paso ----
a_, b_, c_, d_ = encadapaso + .08, manchas + .15, formas + .15, rostro + .06
pasos(a_, b_, 0, 30, .03, 700, 1200); pasos(b_, c_, 30, 40, .035, 1200, 1500); pasos(c_, d_, 40, 50, .04, 1500, 1800)
m.pon(manchas - .05, campana((261.6, 392.0), 1.4, (.4, .2)), .06)
m.pon(formas - .05, campana((329.6, 493.9), 1.4, (.4, .2)), .07)
m.pon(rostro - .05, campana((261.6, 392.0, 523.3, 784.0), 3.0, (.6, .4, .25, .12)), .1)
m.pon(nadie - .3, golpe(46, 24, .9, .15), .35)                      # en la pausa, antes de «Nadie»
# ---- 8. solo una regla de cambio, y apareció ----
m.pon(existia + .1, soplo(2.0, 400, 2500, .4), .07)
m.pon(regla - .3, trazo(1.2, 600, 1400), .05, .2)
tt_ = y2
while tt_ < siguiendo - .1:                                         # la pluma escribe el renglón
    m.pon(tt_, tic(.03, 5000, 11000), .04 + rng.random() * .04, -.3 + (tt_ - y2) * .2); tt_ += rng.uniform(.03, .1)
pasos(y2 + .1, fin - .15, 28, 50, .022, 900, 1700)
m.pon(fin - .1, campana((261.6, 392.0, 523.3, 659.3), 3.2, (.6, .4, .25, .14)), .1)
m.pon(m.dur - 2.4, golpe(48, 24, 1.4, .3), .4)

# ---- la música: el drop cae en «Aprendió»; el respiro de la pista, en «te sales de la corriente»; el final, en su tramo suave ----
OFS = .17                                    # nuestra t = t_pista − 0.17: el compás 10 (18.87 s) cae en «Aprendió»
TS = 43 * 1.887 - OFS                        # un compás justo, al terminar «en ningún lado»
m.musica([("k15_difusion", OFS, 0, TS + .25, .02, .5)], nivel=-29.0)
m.musica([("k15_difusion", 48 * 1.887 - .25, TS - .25, m.dur, .5, 2.6)], nivel=-29.0)
n_ = int(1.4 * SR); m.fx[-n_:] *= (np.linspace(1, 0, n_) ** 1.6)[:, None]
m.cierra()
