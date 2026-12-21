import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from kit_sonido import *

# Cada pausa entra ANTES de la primera palabra de su frase, en el silencio más cercano.
PAUSAS = {"aquiles le da": .35, "súmalos": .45, "pero tampoco": .35, "con el tiempo": .5, "aquiles alcanza": .3,
          "ese número al que": .45, "zenón tenía": .45, "porque el cálculo": .6}
m = Mezcla("k02_aquiles", pausas=PAUSAS, cola=3.2).exporta_tiempos()
T = m.T
if "--tiempos" in sys.argv:
    for w in m.W:
        print(f"{w['w']}@{w['s']:.2f}", end=" ")
    print("\nDUR", m.dur)
    raise SystemExit

import math

# ---------- las mismas cuentas que Pieza.tsx (para que el sonido caiga donde cae el dibujo) ----------
def clamp(x, a=0.0, b=1.0): return min(b, max(a, x))
def prog(x, a, b): return clamp((x - a) / max(b - a, 1e-6))
def smooth(x): k = clamp(x); return k * k * (3 - 2 * k)
def ioc(x): k = clamp(x); return 4 * k ** 3 if k < .5 else 1 - (-2 * k + 2) ** 3 / 2
def lerp(a, b, k): return a + (b - a) * k

s = lambda f, d=0: T(f, d).s
e = lambda f, d=0: T(f, d).e
W = m.W
tras = lambda f, k: W[T(f).i + k]["s"]
aqui, cien, ventE, c0, t0_, d0 = s("aquiles le da"), s("cien metros de ventaja"), e("de ventaja"), s("corre esos cien"), s("la tortuga avanzó diez"), tras("la tortuga avanzó diez", 3)
c1, t1_, c2, t2_, vez = s("aquiles corre esos diez"), s("la tortuga ya avanzó"), s("corre ese metro"), s("la tortuga diez centímetros"), s("vez que aquiles llega")
son, nadie, osi, suma = s("son infinitos tramos"), s("y nadie termina"), s("o sí"), s("súmalos")
p0, p1, p2, p3 = s("cien más diez"), tras("cien más diez", 2), tras("diez más uno", 2), s("décimo")
iP = T("punto uno uno uno").i
p4, p5 = W[iP + 2]["s"], W[iP + 3]["s"]
nunca, acaban, tampoco, pasan = s("y los unos nunca"), e("se acaban"), s("pero tampoco"), s("pasan de ahí")
pedazos, caben, dist, termina = s("infinitos pedazos que caben"), s("que caben"), s("una distancia"), e("sí se termina")
tiempo, cadaT, tramoT, dura, menos = s("el tiempo pasa"), s("cada tramo dura"), s("tramo dura"), s("dura menos"), s("menos y la suma")
acaba, alcanza, ciento2, rebasa, rebasaE = e("también se acaba"), s("aquiles alcanza"), s("ciento once metros"), s("y la rebasa"), e("y la rebasa")
ese, sin_, llama, limite, limiteE = s("ese número al que"), s("sin pasarse nunca"), s("se llama límite"), s("límite"), e("límite")
zenon, pasos = s("zenón tenía razón"), s("son infinitos pasos")
calc = s("el cálculo", T("sin esa idea").i)
porque, partir, ped2, aun, llegar, llegarE = s("porque el cálculo"), s("partir algo"), e("infinitos pedazos y aun"), s("y aun así"), s("llegar"), e("llegar")

PASOS = [(0, c0 - .12, t0_ + .1, c1 - .1), (1, c1 - .1, t1_ + .05, c2 - .1), (2, c2 - .1, t2_ + .05, vez - .95)]
ta, tb, r, N = vez - .95, son - .18, .85, 8
d_ = (tb - ta) * (1 - r) / (1 - r ** N); x_ = ta
for n in range(3, 3 + N):
    PASOS.append((n, x_, x_ + d_ * .55, x_ + d_)); x_ += d_; d_ *= r
G0, G1 = son - .18, son + 1.9
L = 1000 / 9
TL0, TLC = alcanza - .25, ciento2 + .12
KL = (L / 10) / (TLC - TL0)
TK1 = acaba + .08; TK0 = TK1 - (L / 10) / KL
TB0, TB1 = aqui - .35, cien + .2
TN0, TN1 = zenon - .55, pasos + .35

def actividad(t):
    a = 1 - smooth(prog(t, aqui - .2, TB1 - .3))
    for _, pa, pb, _c in PASOS: a = max(a, smooth(prog(t, pa - .12, pa + .06)) * (1 - smooth(prog(t, pb - .1, pb + .06))))
    a = max(a, smooth(prog(t, TL0 - .1, TL0 + .08)) * lerp(1, .32, smooth(prog(t, TLC, TLC + .3))) * (1 - smooth(prog(t, rebasaE + .3, rebasaE + .9))))
    a = max(a, smooth(prog(t, TN0, TN0 + .8)) * (1 + .35 * smooth(prog(t, partir, partir + .5))) * (1 - smooth(prog(t, llegarE + .1, llegarE + 1.1))))
    return a
vHook = lambda t: smooth(prog(t, 0, 1.1)) * (1 - smooth(prog(t, 8.6, TB1)))
vFin = lambda t: smooth(prog(t, TN0, TN0 + 2)) * lerp(1, .22, smooth(prog(t, llegar - 2.2, llegarE + .3))) + .75 * smooth(prog(t, llegarE + .2, llegarE + 1.1))

LLEGA = [p0, p1, p2, p3, p4, p5]
tt, dd = nunca - .05, .3
while len(LLEGA) < 40:
    tt += dd; LLEGA.append(tt); dd = max(.13, dd * .8) if tt < acaban else min(.62, dd * 1.22)
LLEGA = [x - .06 for x in LLEGA]

# ---------- sonidos que esta pieza necesita ----------
def fade(x, a=.01, b=.05):
    x = x.copy(); na, nb = int(a * SR), int(b * SR)
    if na: x[:na] *= np.linspace(0, 1, na)
    if nb: x[-nb:] *= np.linspace(1, 0, nb)
    return x

def envolvente(f, t0, t1, paso=.005):
    """Una curva del dibujo, muestreada a ritmo de audio."""
    ts = np.arange(t0, t1, paso); v = np.array([f(x) for x in ts])
    return np.interp(np.arange(int((t1 - t0) * SR)) / SR + t0, ts, v)

def torno(t0, t1, f):
    """El torno de alfarero: retumbo grave de piedra sobre piedra, tan fuerte como gira."""
    n = int((t1 - t0) * SR); env = envolvente(f, t0, t1)
    y = banda(ruido(n), 45, 240) * .9 + banda(ruido(n), 240, 900) * .18
    y *= (1 + .25 * np.sin(np.arange(n) / SR * 2 * np.pi * 1.7))
    return fade(y * env, .05, .3)

def pisada(g=1.0):
    """Un pie pintado que toca el suelo: golpecito sordo de barro."""
    y = toc(rng.uniform(170, 230)) * .8; a = tic(.012, 900, 2600); y[:len(a)] += a * .35
    return y * g

def piedra(dur, lo=70, hi=700):
    n = int(dur * SR); e_ = np.sin(np.linspace(0, np.pi, n)) ** 1.3
    return banda(ruido(n), lo, hi) * e_

def clac(f=900):
    y = toc(f) * .6; a = tic(.018, 2500, 7000); y[:len(a)] += a * .7
    return y

# ---------- 1. el ánfora gira ----------
m.pon(0, golpe(58, 30, .7, .22), .45)
m.pon(.02, soplo(1.6, 130, 1100, .35), .16)                        # la cámara se aleja del friso
m.pon(0, torno(0, TB1 + .2, vHook), .2)
m.pon(TB0 - .1, soplo(2.4, 200, 2400, .55), .17)                  # el friso se desenrolla
m.pon(TB0, piedra(2.0, 300, 2400) * .5, .06)
m.pon(TB1 - .05, golpe(80, 42, .35, .4), .26)                      # queda plano
m.pon(aqui + .9, soplo(1.0, 140, 1000, .5), .1)                    # la cámara recorre la ventaja
m.pon(cien - .1, trazo(ventE - cien + .1, 300, 520), .08)

# Las pisadas salen de la misma fase de las piernas que el dibujo (faseA · 2.5 ciclos, dos pies por ciclo).
DT = 1 / 200
fase, antes, t_ = 0.0, 0, DT
while t_ < m.dur - .5:
    a_ = actividad(t_); fase += a_ * DT; k_ = int(fase * 2.5 * 2)
    if k_ != antes:
        antes = k_
        g_ = .06 * (.55 if vez - 1.2 < t_ < son else 1)       # en los tramos rapidísimos, más quedito: ahí habla la voz
        if a_ > .25: m.pon(t_, pisada(), g_ * min(a_, 1.2), -.15 + .1 * (k_ % 2))
    t_ += DT

# ---------- 2. Zenón: cada tramo, la lupa aumenta ×10 ----------
for n, pa, pb, pc in PASOS:
    dz = pc - pb
    m.pon(pb - .05, soplo(dz + .3, 250 + 40 * n, 2600 + 300 * n, .55), .15 if n < 3 else .055, .2)
    m.pon(pc - .02, clac(900 + 70 * n), .2 if n < 3 else .09, .3)
    m.pon(pc, tic(.012, 4000, 11000), .06, .3)
m.pon(G0, trazo(G1 - G0, 1600, 260), .07)                          # la lupa se retira: todo a la vista
m.pon(G0, soplo(G1 - G0 + .3, 120, 1400, .35), .1)
m.pon(nadie - .3, piedra(1.2, 60, 500), .16)                        # aparece el riel de piedra
m.pon(osi - .02, toc(330), .14)

# ---------- 3. súmalos: las piezas caen al riel ----------
for k, tl in enumerate(LLEGA):
    imp = rebotes(tl - math.sqrt(2 / 30), 1, .28, 30)
    for j, ti in enumerate(imp[:4]):
        gj = .28 ** j
        if k == 0: m.pon(ti, golpe(72, 36, .5, .4), .42 * gj)
        elif k == 1: m.pon(ti, golpe(120, 64, .3, .4), .3 * gj)
        elif k == 2: m.pon(ti, toc(640), .3 * gj)
        else:
            if j > 1: break
            m.pon(ti, toc(900 + 45 * min(k, 30)), (.16 if k < 8 else .1) * gj, .35)
            m.pon(ti, tic(.012, 3500 + 120 * min(k, 30), 9000 + 150 * min(k, 30)), .05 * gj, .35)
    if k >= 3: m.pon(tl + .04, tic(.008, 7000, 14000), .025, .45)  # la lupa enfoca
m.pon(p3 - .3, campana((2093, 3136), 1.2, (.5, .2)), .07, .4)       # el vidrio de la lupa
m.pon(p0 - .35, soplo(.9, 140, 1100, .5), .1)
m.pon(p1 + .1, soplo(1.4, 140, 1100, .5), .1)
# La estela cae: misma física que caida(…, 1, .22, 30) en Pieza.tsx.
imp = rebotes(tampoco + .05, 1, .22, 30)
m.pon(tampoco - .3, soplo(.6, 300, 2600, .8), .1)
for j, ti in enumerate(imp[:4]):
    m.pon(ti, golpe(52, 26, 1.0, .35) if j == 0 else golpe(70, 40, .3, .3), .5 * .22 ** j)
m.pon(imp[0], piedra(.5, 80, 1200), .2)
m.pon(pasan + .1, campana((392, 587.3), 1.6, (.6, .3)), .08)
for k in range(8):                                                  # el destello recorre los pedazos
    m.pon(pedazos + k * .2, tic(.02, 2500 + 900 * k, 7000 + 1400 * k), .07 - .004 * k, -.3 + .1 * k)
m.pon(dist - .1, trazo(termina - dist, 260, 520), .09)              # la llave de 0 a la estela
m.pon(termina - .05, toc(520), .12)

# ---------- 4. el tiempo: el pulso AGUA cruza cada tramo en la décima parte del tiempo ----------
m.pon(tiempo - .3, soplo(1.0, 150, 1300, .5), .12)
for i, tc in enumerate([cadaT, tramoT, dura, menos]):
    m.pon(tc - .05, toc(700 + 160 * i), .1, -.2 + .15 * i)
m.pon(TK0, trazo(TK1 - TK0, 330, 1320), .06)
D = 0.0
for k in range(30):
    D += 100 * 10 ** -k; ti = TK0 + D / (10 * KL)
    if k > 0 and ti - (TK0 + (D - 100 * 10 ** -k) / (10 * KL)) < .012: break
    m.pon(ti, tic(.012, 3000 + 600 * k, 8000 + 900 * k), .1 * .9 ** k, .3)
m.pon(TK1 + .02, campana((880, 1318.5), 1.3, (.5, .25)), .1)

# ---------- 5. la carrera de verdad: la alcanza encima de la estela ----------
m.pon(TL0 - .2, soplo(.8, 150, 1200, .5), .1)
m.pon(TLC, campana((523.3, 784, 1046.5), 2.0, (.7, .35, .18)), .08)       # la alcanza: campana suave, sin golpe (cae sobre «ciento»)
m.pon(rebasa, soplo(1.0, 200, 2200, .45), .12)

# ---------- 6. «se acerca, sin pasarse nunca»: el límite ----------
m.pon(ese - .5, soplo(1.6, 110, 1000, .5), .18)                     # la cámara entra hacia la estela
i = 0
while ese - .1 + i * 1.2 < TN0 + .2:
    t_ = ese - .1 + i * 1.2
    m.pon(t_, trazo(1.1, 420 + 30 * i, 880 + 60 * i), .05, .25)
    i += 1
m.pon(limite - .08, golpe(62, 30, .8, .25), .4)
m.pon(limite, campana((440, 659.3, 880), 2.4, (.8, .4, .2)), .17)

# ---------- 7. el vaso se vuelve a armar; Zenón; el cálculo ----------
m.pon(limiteE + .4, soplo(1.8, 120, 1100, .5), .09)
m.pon(TN0, soplo(2.2, 200, 2200, .5), .08)
m.pon(TN0, torno(TN0, m.dur - .2, vFin), .11)
m.pon(zenon - .3, golpe(58, 30, .7, .25), .42)
m.pon(calc - .02, golpe(66, 32, .8, .3), .48)
m.pon(calc, campana((440, 659.3, 880), 2.2, (.8, .4, .2)), .17)

# ---------- 8. el renglón y la llegada ----------
t_ = porque
while t_ < ped2 - .1:
    m.pon(t_, tic(.03, 5000, 11000), .05 + rng.random() * .05, -.3 + (t_ - porque) * .15); t_ += rng.uniform(.03, .1)
m.pon(ped2 - .1, tic(.02, 3000, 8000), .06)                          # la raya sobre el 1 que se repite
m.pon(llegar + .15, campana((659.3, 987.8, 1318.5), 2.6, (.7, .35, .18)), .16)
m.pon(m.dur - 2.4, golpe(48, 24, 1.4, .3), .5)

# Música: la pista entera sirve (sin voces). La intro tranquila va con el ánfora; se calla en «¿o sí?»; vuelve en «súmalos»
# corrida para que su respiro (62-68 s de la pista) caiga en «se acerca, sin pasarse nunca… se llama límite».
DESF = 5.8
m.musica([("k02_aquiles", 0, 0, osi + .35, .02, .5),
          ("k02_aquiles", suma - .35 - DESF, suma - .35, m.dur, .5, 2.7)])
n_ = int(1.4 * SR); m.fx[-n_:] *= (np.linspace(1, 0, n_) ** 1.6)[:, None]
m.cierra()
