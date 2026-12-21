import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from kit_sonido import *

# Cada pausa entra ANTES de la primera palabra de su frase, en el silencio más cercano.
PAUSAS = {"la respuesta": .35, "empieza con": .3, "su solución": .35, "todo lo que tiene": .3, "un edificio se mece": .35,
          "ahora el suelo": .5, "los edificios con un ritmo": .3, "como un columpio": .3, "a eso se le llama": .5,
          "desde entonces": .6, "un resorte un columpio": .6}
m = Mezcla("k13_sismo", pausas=PAUSAS, cola=3.2).exporta_tiempos()
T = m.T
if "--tiempos" in sys.argv:
    for w in m.W:
        print(f"{w['w']}@{w['s']:.2f}", end=" ")
    print("\nDUR", m.dur)
    raise SystemExit

import math

# Tono: es una tragedia real. Nada de explosiones, derrumbes ni alarmas: el sismo es una vibración grave y contenida, y lo
# demás es el sonido pequeño de objetos de laboratorio (un resorte, una regla, una cadena, cartón).

# ---------- herramientas de esta pieza ----------
def fade(x, a=.01, b=.05):
    x = x.copy(); na, nb = int(a * SR), int(b * SR)
    if na: x[:na] *= np.linspace(0, 1, na)
    if nb: x[-nb:] *= np.linspace(1, 0, nb)
    return x

def clamp(x, a=0., b=1.): return min(b, max(a, x))
def prog(x, a, b): return clamp((x - a) / max(b - a, 1e-6))
def smooth(x): k = clamp(x); return k * k * (3 - 2 * k)

def campanita(f, dur=1.1, g=1.0):
    """Un tono de vidrio pequeño: el foco de una azotea que llega al extremo."""
    t = np.arange(int(dur * SR)) / SR
    y = (np.sin(2 * np.pi * f * t) + .35 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 6)) * np.exp(-t * (3 + f / 900))
    return fade(y * np.minimum(t / .003, 1) * g, 0, .05)

def chirrido(f=1250, dur=.22):
    """La cadena del columpio en su extremo: un rechinido corto."""
    n = int(dur * SR); t = np.arange(n) / SR
    fr = f * (1 + .06 * np.sin(2 * np.pi * 7 * t))
    y = np.sin(2 * np.pi * np.cumsum(fr) / SR) * .4 + banda(ruido(n), 1500, 4500) * .5
    return fade(y * np.sin(np.linspace(0, np.pi, n)) ** 1.5, .005, .03)

def tac(f=900):
    """Plástico que golpea la orilla de la mesa."""
    y = toc(f) * .5; a = tic(.012, 2500, 8000); y[:len(a)] += a * .8
    return y

def zumbido_suelo(t0, t1, env):
    """El sismo: un retumbo grave y contenido (38-46 Hz) que respira cada segundo con el vaivén del lodo."""
    n = int((t1 - t0) * SR); tt = t0 + np.arange(n) / SR
    e = np.array([env(x) for x in tt[::480]]); e = np.interp(np.arange(n), np.arange(len(e)) * 480, e)
    pulso = .55 + .45 * np.abs(np.cos(2 * np.pi * tt / 2.0))
    f = 41 + 3 * np.sin(2 * np.pi * tt / 2.0)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * .8 + .35 * np.sin(2 * np.pi * np.cumsum(f * 2.02) / SR)
    y += banda(ruido(n), 25, 140) * .9
    return y * e * pulso

def raspa(dur, g=1.0):
    """Pluma sobre papel."""
    n = int(dur * SR); t = np.arange(n) / SR
    return banda(ruido(n), 2200, 6500) * (.6 + .4 * np.sin(2 * np.pi * 3.1 * t) ** 2) * g

def agua(dur):
    n = int(dur * SR); t = np.arange(n) / SR
    y = banda(ruido(n), 180, 1100) * (.5 + .5 * np.sin(2 * np.pi * .7 * t) ** 2) + banda(ruido(n), 1500, 4000) * .15 * (np.sin(2 * np.pi * 1.3 * t) > .7)
    return fade(y, .6, .8)

s = lambda f, d=0: T(f, d).s
e = lambda f, d=0: T(f, d).e
dieci, sept, mil, cinco, ciudad = s("diecinueve"), s("septiembre"), s("mil novecientos"), e("cinco"), s("en la ciudad")
medianos, altos, bajitos, porque = s("medianos"), s("ni los más altos"), s("ni los más bajitos"), s("por qué")
resp, ecdif, regla_, empieza = s("la respuesta"), s("ecuación diferencial"), s("una regla que dice"), s("empieza con")
jalas, sueltas, entre = s("lo jalas"), s("sueltas"), s("entre más lejos")
empujon, vel1, vel2, posicion = s("el empujón cambia"), s("su velocidad"), s("y la velocidad"), s("su posición")
habla, como, loque = s("la regla habla"), s("de cómo cambia"), s("lo que cambia")
sol, esta, propio, todo, ritmo1 = s("su solución"), s("es esta"), s("su propio ritmo"), s("todo lo que tiene"), s("ese ritmo")
reglaP, columpio1, edif1, edif2, mece = s("una regla de plástico"), s("un columpio"), s("un edificio"), s("un edificio se mece"), s("se mece")
masAlto, lentoE = s("entre más alto"), e("más lento")
ahora, suelo_, buena, lago, lodo, temblar, mecia, dos = s("ahora el suelo"), s("el suelo"), s("buena parte"), s("antiguo lago"), s("ese lodo"), s("al temblar"), s("se mecía"), s("dos segundos")
ocho, recib, cadaEmp, tiempoE = s("ocho a quince"), s("recibían"), s("cada empujón"), e("justo a tiempo")
comoCol, empujas, vuelta = s("como un columpio"), s("empujas"), s("cada vuelta")
aeso, reson, resonE = s("a eso se le"), s("resonancia"), e("resonancia")
desde, reglam = s("desde entonces"), s("reglamentos")
fResorte, fColumpio, fEdificio = s("un resorte un columpio"), s("columpio un edificio todos"), s("un edificio todos")
todos, misma, mismaE = s("todos obedecen"), s("misma ecuación"), e("misma ecuación")
DUR = m.dur

# ---------- la MISMA física que Pieza.tsx ----------
TG, AG = 2.0, 13
def envSuelo(t):
    a = 1 - smooth(prog(t, porque + .3, porque + 2.6))
    b = smooth(prog(t, temblar - .1, temblar + 2.4)) * (1 - smooth(prog(t, reson - .2, reson + 2.4)))
    return a + b
def xg(t): return AG * envSuelo(t) * math.sin(2 * math.pi * t / TG)
PISOS = [3, 6, 9, 12, 15, 30]
per = np.array([.15 * p for p in PISOS]); w = 2 * np.pi / per; ZETA = .07
EMPUJON = np.array([14 + .045 * p * 20 for p in PISOS])
T0, DT = -34.0, 1 / 480
n = int(math.ceil((DUR + 3 - T0) / DT))
tj = T0 + np.arange(2 * n + 3) * DT / 2
xgv = np.vectorize(xg)
eps = 1e-3
ag = (xgv(tj + eps) - 2 * xgv(tj) + xgv(tj - eps)) / eps ** 2
U = np.zeros((n, 6)); x = np.zeros(6); v = np.zeros(6); dado = False
f = lambda j, x, v: -2 * ZETA * w * v - w * w * x - ag[j]
for k in range(n):
    tt = T0 + k * DT
    if not dado and tt >= mece: v += EMPUJON * w; dado = True
    U[k] = x; j = 2 * k; h = DT
    k1x, k1v = v, f(j, x, v)
    k2x, k2v = v + h / 2 * k1v, f(j + 1, x + h / 2 * k1x, v + h / 2 * k1v)
    k3x, k3v = v + h / 2 * k2v, f(j + 1, x + h / 2 * k2x, v + h / 2 * k2v)
    k4x, k4v = v + h * k3v, f(j + 2, x + h * k3x, v + h * k3v)
    x = x + h / 6 * (k1x + 2 * k2x + 2 * k3x + k4x); v = v + h / 6 * (k1v + 2 * k2v + 2 * k3v + k4v)
ts = T0 + np.arange(n) * DT
def picos(i, a, b):
    """Instantes en que la azotea de la maqueta i llega a su extremo derecho, con cuánto llegó."""
    u = U[:, i]; k = np.where((u[1:-1] > u[:-2]) & (u[1:-1] >= u[2:]) & (u[1:-1] > .8))[0] + 1
    return [(ts[q], u[q]) for q in k if a <= ts[q] <= b]
# Comprobación de la historia: la de 12 y la de 15 son las que más se mueven en el segundo sismo.
seg = (ts > temblar + 6) & (ts < reson)
print("máximo vaivén (px) por maqueta en el 2º sismo:", dict(zip(PISOS, np.abs(U[seg]).max(axis=0).round(1))))

# ================= A. el arranque: el sismo ya está temblando =================
m.pon(0, zumbido_suelo(0, porque + 3, envSuelo), .34)
m.pon(0, golpe(52, 30, .9, .1), .28)
n_ = 0
for (t0_, cuantos, dur_) in [(dieci, 2, .25), (sept, 13, .45), (mil, 7, cinco - mil)]:
    for k in range(cuantos):
        m.pon(t0_ + dur_ * k / max(cuantos - 1, 1), tic(.014, 3000, 9000), .07, -.2 + .03 * n_); n_ += 1
m.pon(ciudad, soplo(.8, 300, 3000, .4), .07)
m.pon(4.6, raspa(porque + 1.5 - 4.6, .025), 1.0)                       # la pluma del sismógrafo
m.pon(medianos - .05, toc(520), .16, .1)
m.pon(altos, toc(430), .12, .5); m.pon(bajitos, toc(640), .12, -.6)
m.pon(porque - .05, campana((392, 587.3), 1.8, (.6, .3)), .12)

# ================= B. «una ecuación diferencial» =================
m.pon(resp - .2, soplo(1.1, 150, 1300, .5), .14)
m.pon(ecdif, campana((523.3, 784), 1.6, (.6, .3)), .12)
m.pon(regla_ + .1, trazo(.5, 500, 760), .07, .3)
m.pon(empieza - .5, soplo(1.0, 120, 1100, .6), .16)

# ================= C. el resorte =================
m.pon(empieza + .9, toc(320), .13)                                  # el resorte llega y frena
m.pon(jalas - .05, trazo(sueltas - jalas, 900, 420), .1)           # el resorte se estira
for k in range(5): m.pon(jalas + k * .15, tic(.02, 1500, 4000), .05, .1)
m.pon(sueltas, campana((1760, 2637), .6, (.5, .25)), .1)           # se suelta: el hilo, un ping
m.pon(sueltas, toc(300), .2)
T_S = 1.3
k = 0
while sueltas + k * T_S / 2 < reglaP + 1.6:                          # cada vuelta del resorte: abajo y arriba
    tk = sueltas + k * T_S / 2
    g_ = .07 if tk < reglaP - .5 else .03
    m.pon(tk, toc(1500 if k % 2 == 0 else 1250) * .6 + 0, g_, .25 if k % 2 == 0 else -.1)
    k += 1
m.pon(entre - .1, trazo(.6, 300, 520), .08, -.4)                    # la raya del centro
for t_, f_ in [(empujon, 700), (vel1, 800), (posicion - .1, 900)]:
    y = toc(f_) * .5; a = tic(.018, 2500, 7000); y[:len(a)] += a * .7
    m.pon(t_ - .1, y, .26, {700: -.5, 800: 0, 900: .5}[f_])
for t_ in (vel1, vel2 + .3): m.pon(t_, trazo(.35, 600, 900), .07)
for t_, f_ in [(habla + .1, 523.3), (como, 659.3), (loque, 784)]:
    m.pon(t_, campana((f_, f_ * 1.5), 1.2, (.5, .2)), .08)
m.pon(sol - .2, soplo(.9, 250, 2600, .4), .14)                       # entra la tira de papel
m.pon(sol, raspa(reglaP - .5 - sol, .022), 1.0, -.3)
m.pon(propio - .1, toc(980), .14)

# ================= D. todo lo que tiene algo de resorte =================
m.pon(reglaP - .6, soplo(.9, 200, 2000, .5), .12)
tp = reglaP + .3
for k in range(int(4.5 / .24)):                                     # la regla: tac contra la mesa en cada vuelta
    tk = tp + k * .24; g_ = .3 * math.exp(-(tk - tp) / 1.5)
    if g_ > .015: m.pon(tk, tac(820 + rng.uniform(-40, 40)), g_, .45)
m.pon(tp, banda(ruido(int(.6 * SR)), 90, 400) * np.exp(-np.arange(int(.6 * SR)) / SR * 6), .18, .45)
for k in range(int(columpio1) - 1, int(edif2) + 2):                  # la cadena del columpio en cada extremo (thLibre: t = n)
    if columpio1 - .1 <= k <= edif2 + .4: m.pon(k, chirrido(1180 + 70 * (k % 2)), .05, -.2 if k % 2 else .3)
m.pon(edif1 + .1, golpe(130, 70, .25, .5), .14)                      # el empujoncito al edificio de cartón

# ================= E. entre más alto, más lento =================
m.pon(edif2 - .5, soplo(1.0, 150, 1400, .5), .12)
m.pon(mece, golpe(110, 60, .3, .5), .18)
NOTAS = [1568, 1318.5, 1046.5, 880, 784, 523.3]                      # el foco de cada azotea: más alta, más grave
for i in range(6):
    for (tk, u) in picos(i, mece + .2, ahora + .3):
        m.pon(tk, campanita(NOTAS[i]), min(.09, .004 * u + .015), -.6 + .24 * i)
m.pon(masAlto - .2, soplo(1.2, 120, 900, .5), .1)

# ================= F. el suelo: un antiguo lago =================
m.pon(ahora - .2, soplo(1.4, 90, 800, .5), .2)                        # la cámara baja al suelo
m.pon(buena, agua(temblar - buena), .07)
m.pon(lodo - .6, polvo(1.6), .3)
m.pon(lodo - .5, banda(ruido(int(1.6 * SR)), 300, 2000) * np.linspace(.2, 1, int(1.6 * SR)) ** 2 * np.linspace(1, 0, int(1.6 * SR)) ** .5, .06)
m.pon(temblar - .3, golpe(48, 28, 1.2, .05), .4)
m.pon(temblar - .2, zumbido_suelo(temblar - .2, resonE + 2.6, envSuelo), .34)
m.pon(temblar, raspa(reson + 3 - temblar, .02), 1.0, .2)
m.pon(dos, toc(760), .16)

# ================= G. recibían cada empujón justo a tiempo =================
m.pon(ocho, toc(560), .16, .1)
for i in (2, 3, 4):                                                   # 9, 12 y 15 pisos: su foco suena más fuerte cada vuelta
    for (tk, u) in picos(i, temblar + 1, comoCol - .4):
        m.pon(tk, campanita(NOTAS[i], 1.3), min(.11, .0018 * u), -.3 + .2 * i)
k = 0
while True:                                                           # los empujones del suelo (crestas de x_g)
    tk = .5 + k * 1.0; k += 1
    if tk > comoCol: break
    if tk >= cadaEmp - .2: m.pon(tk - .05, golpe(70, 40, .35, .15), .2)

# ================= H. el columpio que empujas en el momento exacto =================
m.pon(comoCol - .6, soplo(1.0, 200, 2200, .5), .14)
T_C = 2.0; PRIMER = empujas + .05 - 4 * T_C
for k in range(7):
    te = PRIMER + k * T_C
    if comoCol - .4 < te < aeso:                                       # el empujón: un soplo y un golpecito sordo
        m.pon(te - .12, soplo(.35, 300, 2000, .6), .12); m.pon(te, golpe(95, 55, .25, .3), .2)
    for cuarto in (1, 3):                                              # la cadena rechina en cada extremo
        tx = te + cuarto * T_C / 4
        if comoCol - .4 < tx < aeso: m.pon(tx, chirrido(1150 + 40 * k), .05 + .01 * k, .4 if cuarto == 1 else -.4)
    tm = te + T_C / 4                                                  # la marca nueva de «más alto»
    if comoCol - .4 < tm < aeso: m.pon(tm + .05, tic(.02, 2500 + 400 * k, 8000), .12, .5)

# ================= I. resonancia =================
m.pon(aeso - .5, soplo(1.0, 180, 1800, .5), .14)
m.pon(reson, campana((392, 587.3, 784), 2.6, (.7, .35, .2)), .16)
m.pon(reson, golpe(58, 30, 1.0, .1), .35)

# ================= J. el reglamento =================
m.pon(resonE + .2, soplo(1.4, 100, 900, .5), .14)
m.pon(desde + .1, soplo(.5, 600, 4000, .3), .1)                       # la tarjeta
m.pon(desde - .1, trazo(1.2, 300, 700), .08, .2)                      # la gota de la traza que sube
for i in range(3):
    t_ = reglam + i * .25; y = toc(700 + 100 * i) * .5; a = tic(.018, 2500, 7000); y[:len(a)] += a * .7
    m.pon(t_, y, .18, -.4 + .4 * i)

# ================= K. un resorte, un columpio, un edificio =================
m.pon(fResorte - .6, soplo(1.0, 150, 1500, .5), .14)
k = 0
while True:
    tk = sueltas + k * T_S / 2; k += 1
    if tk > DUR - 1: break
    if tk > fResorte - .3: m.pon(tk, toc(1500 if k % 2 else 1250) * .6, .04, .3)
for k in range(int(fColumpio), int(DUR)):
    if k >= fColumpio - .1: m.pon(k, chirrido(1200), .035, -.3)
tt = todos
while tt < mismaE + .1:
    m.pon(tt, tic(.03, 5000, 11000), .05 + rng.random() * .04, -.3 + (tt - todos) * .2); tt += rng.uniform(.03, .1)
m.pon(misma + .1, campana((523.3, 784, 1046.5), 2.8, (.7, .35, .18)), .16)
m.pon(DUR - 2.4, golpe(48, 26, 1.4, .1), .4)

m.musica([("k13_sismo", 0, 0, DUR, 1.2, 2.8)], nivel=-27)
n_ = int(1.4 * SR); m.fx[-n_:] *= (np.linspace(1, 0, n_) ** 1.6)[:, None]
m.cierra()
