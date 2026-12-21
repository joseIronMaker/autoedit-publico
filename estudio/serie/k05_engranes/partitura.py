import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from kit_sonido import *

# Cada pausa entra ANTES de la primera palabra de su frase, en el silencio más cercano.
PAUSAS = {"cuando el primero": .3, "cuando el segundo": .25, "si el primero": .3, "tres por dos": .45, "seis": .25,
          "no hace falta": .35, "eso es la regla": .45, "ahora imagina": .7, "eso es una red": .2, "con muchas capas": .25,
          "al final de todas": .3, "quieres saber": .2,
          "haces lo mismo": .4, "una sola pasada": .3, "se llama": .5, "la hizo famosa": .35, "por dentro": .6,
          "hay engranes": .5, "y una multiplicación": .3}
m = Mezcla("k05_engranes", pausas=PAUSAS, cola=3.2).exporta_tiempos()
T = m.T
if "--tiempos" in sys.argv:
    for w in m.W:
        print(f"{w['w']}@{w['s']:.2f}", end=" ")
    print("\nDUR", m.dur)
    raise SystemExit

import math

# ---------- el mismo horario que Pieza.tsx (vueltasX, RESETS, LLEGA, ONDAS): el sonido sale de los mismos tiempos ----------
s = lambda f, d=0: T(f, d).s
e = lambda f, d=0: T(f, d).e
DUR = m.dur
q = dict(
    redes=s("a las redes"), yse=s("y se entiende"), tresEng=s("tres engranes"), engE=e("tres engranes"),
    p1=s("cuando el primero"), tres1=e("da tres"), p2=s("cuando el segundo"), dos2E=e("da dos"),
    p3=s("si el primero"), cuantas=s("cuántas"), tpd=s("tres por dos"), porDos=s("por dos"), seis=s("seis"),
    nohace=s("no hace falta"), maqE=e("toda la máquina"), basta=s("basta"), empuja=s("empuja"), sig=s("al siguiente"), mult=s("multiplicar"),
    eso=s("eso es la regla"), cadena=s("regla de la cadena"), unaCosa=s("una cosa"), otra1=e("depende de otra"), otra2=e("que depende de otra"),
    multi=s("la multiplicación"), eslabon=e("cada eslabón"),
    ahora=s("ahora imagina"), millones=s("millones de engranes"), engE2=e("millones de engranes"),
    capas=s("en capas"), capasW=s("capas", T("en capas").i), otraE=e("detrás de otra"),
    red=s("eso es una red"), unaRed=s("una red neuronal"), muchas=s("con muchas capas"), deep=s("deep learning"),
    aprendizaje=s("aprendizaje profundo"),
    alfinal=s("al final de todas"), numero=s("un número"), error1=s("el error"), error1E=e("el error"),
    # «Quieres» quedó alineado 0.9 s antes de tiempo: se toma de «saber», como en Pieza.tsx.
    quieres=s("saber", T("quieres saber").i) - .26, baje=e("baje"), haces=s("haces lo mismo"), revesE=e("al revés"),
    empiezas=s("empiezas"), porError=s("por el error"), vas=s("y vas"), multiplicando=s("multiplicando"), atras=s("hacia atrás"),
    eslabon1=s("eslabón por"), eslabon2=e("por eslabón"), unaSola=s("una sola pasada"), moverse=s("moverse"), moverseE=e("moverse"),
    sellama=s("se llama"), retro=s("retropropagación"), retroE=e("retropropagación"), back=s("backpropagation"),
    hizo=s("la hizo famosa"), mil=s("mil novecientos"), porDentro=s("por dentro"), nohay=s("no hay magia"), magiaE=e("no hay magia"),
    hay=s("hay engranes"), yuna=s("y una multiplicación"), viajando=s("viajando"), atrasE=e("hacia atrás", T("viajando").i),
)
q["hacia2"] = s("hacia", T("viajando").i)

def clamp(x, a=0., b=1.): return min(b, max(a, x))
def prog(t, a, b): return clamp((t - a) / max(b - a, 1e-6))
def smooth(x): k = clamp(x); return k * k * (3 - 2 * k)
def ioc(x): k = clamp(x); return 4 * k ** 3 if k < .5 else 1 - (-2 * k + 2) ** 3 / 2

def trapecio(t, a, b, v, fi=.6, fo=.6):
    if t <= a: return 0.
    u1 = min(t, a + fi); I = v * (u1 - a) ** 2 / (2 * fi)
    if t > a + fi: I += v * max(0, min(t, b - fo) - (a + fi))
    if t > b - fo: x = min(t, b) - (b - fo); I += v * (x - x * x / (2 * fo))
    return I

PASO = dict(a1=q["p1"] + .3, b1=q["tres1"] - .05, a2=q["p2"] + .25, b2=q["dos2E"], a3=q["p3"] + .2, b3=q["seis"], a4=q["basta"] + .1, b4=q["mult"])
RESETS = [q["p1"] - .5, q["p2"] - .35, q["p3"] - .35, q["basta"] - .35]
ONDAS = [t for t in (q["sellama"] + .5 + k * 1.72 for k in range(7)) if t < q["porDentro"] - .6]

def mece(t):
    env = smooth(prog(t, q["quieres"] - .1, q["quieres"] + .5)) * (1 - smooth(prog(t, q["baje"] - .2, q["baje"] + .35)))
    return math.sin((t - q["quieres"]) * 2 * math.pi / 1.15) * env

def vueltasX(t):
    X = trapecio(t, -1, q["p1"] - .25, .11, .01, .9)
    X += ioc(prog(t, PASO["a1"], PASO["b1"])) + ioc(prog(t, PASO["a2"], PASO["b2"])) / 3 + ioc(prog(t, PASO["a3"], PASO["b3"]))
    X += trapecio(t, q["seis"] + .6, q["basta"] - .45, .045, .5, .5)
    X += ioc(prog(t, PASO["a4"], PASO["b4"]))
    X += trapecio(t, q["mult"] + .5, q["ahora"], .05, .6, .01)
    X += trapecio(t, q["ahora"], q["error1"] - .2, .07, .01, 1.2) + trapecio(t, q["ahora"], q["alfinal"], .06, 1, .8)
    X += mece(t) * .018
    X += ioc(prog(t, q["moverse"], q["moverse"] + .6)) * .035
    for o in ONDAS: X += ioc(prog(t, o + .95, o + 1.45)) * .03
    X += trapecio(t, q["hay"] - .3, DUR + 2, .05, .8, .01)
    return X

# Las capas que se encienden una detrás de otra (RECORRE) y el frente de ida hacia z (IDA), igual que en Pieza.tsx.
REC_N, REC_T0 = 16, q["capasW"] + .05
REC_DT = (q["otraE"] - .05 - REC_T0) / REC_N
IDA_N, IDA_T0, IDA_T1 = 44, q["alfinal"] + .05, q["numero"] - .2
def t_ida(capa): return IDA_T0 + (IDA_T1 - IDA_T0) * (1 - min(1, capa / IDA_N) ** .6)

LLEGA = [q["porError"] + .25, q["vas"] + .05, q["multiplicando"] + .3, q["atras"] + .35, q["eslabon1"] + .05, s("eslabón", T("por eslabón").i) + .1]
FIN_ONDA = q["moverseE"] + .3
NACE = q["revesE"] - .1
negro0, negro1 = q["nohay"] - .02, q["hay"] - .2

# ---------- lo que esta pieza necesita y el kit no trae ----------
def fade(x, a=.01, b=.05):
    x = x.copy(); na, nb = int(a * SR), int(b * SR)
    if na: x[:na] *= np.linspace(0, 1, na)
    if nb: x[-nb:] *= np.linspace(1, 0, nb)
    return x

def diente(f=5200, peso=1.):
    """Un diente que entra en su hueco: chasquido metálico breve con un timbre de latón."""
    y = tic(.012, f * .55, f * 1.6) * peso
    n = int(.03 * SR); tt = np.arange(n) / SR
    y2 = np.sin(2 * np.pi * f * .37 * tt) * np.exp(-tt * 260) * .35 * peso
    out = np.zeros(max(len(y), n)); out[:len(y)] += y; out[:n] += y2
    return out

def clac(f=900):
    """La rueda del contador cae en su número."""
    y = toc(f) * .6; a = tic(.018, 2500, 7000); y[:len(a)] += a * .7
    return y

def latón(f=440, dur=1.8):
    """Golpe sobre latón: parciales inarmónicos que se apagan lentos."""
    tt = np.arange(int(dur * SR)) / SR
    y = sum(v * np.sin(2 * np.pi * f * k * tt) * np.exp(-tt * (2.2 + k * 1.4)) for k, v in ((1, 1), (2.76, .5), (5.4, .25), (8.93, .12)))
    return cola(y * np.minimum(tt / .002, 1), 1.2, .25)

def roce(dur, lo=180, hi=1400):
    """Una placa de metal que se desliza: ruido de banda con aspereza."""
    n = int(dur * SR); tt = np.linspace(0, 1, n)
    e = np.sin(np.pi * tt) ** .7 * (1 + .3 * np.sin(2 * np.pi * 37 * np.arange(n) / SR))
    return fade(banda(ruido(n), lo, hi) * e, .05, .1)

def reves(dur, lo=500, hi=7000):
    """Un soplo al revés: crece y se corta seco, como una cinta rebobinada."""
    n = int(dur * SR); tt = np.linspace(0, 1, n)
    return banda(ruido(n), lo, hi) * tt ** 3.2 * (1 - tt ** 40)

def chispa(f=1760):
    """El pulso AGUA al llegar: vidrio agudo y limpio."""
    return campana((f, f * 1.5, f * 2.01), .9, (.6, .25, .12))

# ---------- 1. los dientes: cada diente que pasa por un engrane suena ----------
# Con el mismo módulo, la velocidad en la línea de contacto es igual en todos los pares: pasan 10 dientes por vuelta de z,
# o sea 60·X dientes (X = vueltas de x). Un clic por diente, en el instante en que la cuenta cambia.
def dientes(t0, t1, g, capas=1, f=5200, pan=0.):
    paso = 1 / 2000; ant = math.floor(60 * vueltasX(t0)); tt = t0
    while tt < t1:
        tt += paso; n = math.floor(60 * vueltasX(tt))
        if n != ant:
            for k in range(capas):
                m.pon(tt + (k and rng.random() * .03), diente(f * rng.uniform(.8, 1.25), 1 - .5 * (k > 0)), g * rng.uniform(.6, 1) / (1 + .4 * k), pan + (rng.uniform(-.8, .8) if k else 0))
            ant = n

dientes(0, q["p1"] - .2, .07, capas=3)                                     # el muro entero girando
dientes(PASO["a1"] - .05, PASO["b1"] + .05, .1)
dientes(PASO["a2"] - .05, PASO["b2"] + .05, .1)
dientes(PASO["a3"] - .05, PASO["b3"] + .05, .1)
dientes(q["seis"] + .5, q["basta"] - .4, .05)
dientes(PASO["a4"] - .05, PASO["b4"] + .05, .06, f=3800)                  # tapada: se oyen apagados
dientes(q["mult"] + .4, q["ahora"], .05)
dientes(q["ahora"], q["haces"], .05, capas=4)                              # millones de engranes
dientes(q["moverse"] - .05, q["moverse"] + .7, .07, capas=4)
for o in ONDAS: dientes(o + .9, o + 1.5, .05, capas=3)
dientes(q["hay"] - .3, DUR, .07)

# ---------- 2. el arranque: el muro, la cámara que baja, los tres que quedan ----------
m.pon(0, golpe(56, 30, .9, .25), .55)
m.pon(.02, soplo(q["engE"] + .4, 120, 1500, .55), .2)
m.pon(q["redes"] - .05, latón(392, 2.2), .12)
m.pon(q["tresEng"] - .2, soplo(1.4, 90, 700, .3), .22)                    # el muro se apaga alrededor
for k in range(3): m.pon(q["tresEng"] + k * .22, toc(300 + 90 * k), .2, -.3 + .3 * k)

# ---------- 3. los contadores: un «clac» cada vuelta entera, y el regreso a cero ----------
def cuenta(t0, t1, factor, f, pan, base):
    ant = math.floor(factor * (vueltasX(t0) - base) + 1e-6); tt = t0
    while tt < t1:
        tt += .002; n = math.floor(factor * (vueltasX(tt) - base) + 1e-6)
        if n > ant: m.pon(tt, clac(f), .45, pan); ant = n
for i, R in enumerate(RESETS):
    if i: m.pon(R, lluvia(.35, 70), .5, -.5)                                # las ruedas regresan a cero
    fin_ = RESETS[i + 1] if i + 1 < len(RESETS) else q["eso"]
    b = vueltasX(R)
    cuenta(R + .36, fin_, 1, 760, -.6, b)
    if i != 3: cuenta(R + .36, fin_, 3, 980, -.45, b)
    if i: cuenta(R + .36, fin_, 6, 1240, -.3, b)
m.pon(q["tres1"] - .02, chispa(1318.5), .12, .3)                            # ×3
m.pon(q["dos2E"] - .02, chispa(1174.7), .12, .3)                            # ×2
m.pon(q["tpd"], chispa(1318.5), .1, .3); m.pon(q["porDos"] + .1, chispa(1174.7), .1, .3)
m.pon(q["seis"] - .02, campana((784, 1174.7, 1568), 2.2, (.8, .45, .25)), .2)  # ¡seis!
m.pon(q["seis"] - .02, golpe(70, 36, .5, .4), .5)

# ---------- 4. la tapa ----------
m.pon(q["nohace"] - .05, roce(q["maqE"] - q["nohace"] + .2), .3, -.3)
m.pon(q["maqE"] + .1, golpe(62, 30, .6, .5), .55); m.pon(q["maqE"] + .1, latón(196, 1.4), .1)
m.pon(q["empuja"], chispa(1318.5), .09, .3); m.pon(q["sig"], chispa(1174.7), .09, .3)
m.pon(q["mult"], campana((784, 1174.7, 1568), 1.8, (.7, .4, .2)), .14)
m.pon(q["eso"] - .1, roce(1.1, 220, 1800), .26, .4)
m.pon(q["cadena"], latón(330, 2.4), .12)
for k, tt in enumerate((q["unaCosa"], q["otra1"] - .25, q["otra2"] - .25)):
    m.pon(tt - .1, trazo(.4, 420 + 80 * k, 780 + 80 * k), .12, -.5)
m.pon(q["multi"], chispa(1174.7), .08, .3); m.pon(q["multi"] + .5, chispa(1318.5), .08, .3)
m.pon(q["eslabon"] - .4, campana((784, 1174.7, 1568), 1.6, (.6, .35, .2)), .12)

# ---------- 5. millones de engranes, en capas: la cámara sale, gira, y aparece la red ----------
m.pon(q["ahora"] - .3, soplo(3.4, 70, 900, .6), .38)
m.pon(q["millones"], golpe(44, 24, 1.6, .2), .55)
m.pon(q["millones"], cola(latón(98, 2.5), 2.4), .16)
m.pon(q["capas"] - .35, soplo(1.5, 110, 1100, .45), .18)                  # se acerca a las columnas
# Una capa detrás de otra: un relevo por columna, de la izquierda (la más honda) hasta z, a la derecha.
for k in range(REC_N + 1):
    capa = REC_N - k; tt = REC_T0 + k * REC_DT; pan = -.8 + 1.4 * k / REC_N
    m.pon(tt, toc(420 + 38 * k), .1 + .06 * (k == REC_N), pan)
    m.pon(tt, tic(.014, 2600, 7500), .04, pan)
m.pon(REC_T0 + REC_N * REC_DT, chispa(1046.5), .06, .6)                    # llega a z
m.pon(q["red"] - .2, soplo(1.9, 70, 700, .5), .26)                        # la red entera
m.pon(q["unaRed"], latón(196, 2.4), .1)
m.pon(q["muchas"] - .35, roce(2.4, 90, 700), .2); m.pon(q["muchas"] - .3, soplo(2.6, 50, 500, .5), .24)   # baja de canto
m.pon(q["deep"] - .05, cola(latón(131, 3.2), 2.8), .15); m.pon(q["deep"] - .1, golpe(40, 22, 1.8, .2), .4)  # deep learning
# Al final de todas las capas: el frente de ida cruza el muro hacia z, un chasquido por capa, cada vez más cerca y agudo.
for capa in range(IDA_N, -1, -1):
    u = 1 - capa / IDA_N
    m.pon(t_ida(capa), tic(.012, 1800 + 3000 * u, 9000), .02 + .04 * u, -.6 + .9 * u)                    # de las capas hondas (izquierda) a z (derecha)
m.pon(IDA_T0 - .1, trazo(IDA_T1 - IDA_T0 + .1, 160, 900), .08)
m.pon(q["numero"] - .05, clac(620), .5); m.pon(q["numero"], toc(180), .3)
m.pon(q["error1"], golpe(58, 30, .6, .3), .5)
# Buscar a tientas: la máquina va y viene; cada vuelta atrás, un trinquete.
for k in range(4):
    tt = q["quieres"] + .29 + k * .575
    if tt < q["baje"]: m.pon(tt, lluvia(.25, 60), .25, (-1) ** k * .4)

# ---------- 6. al revés: el pulso nace en el error y viaja hacia atrás ----------
m.pon(NACE - 1.2, reves(1.25), .2)
m.pon(NACE, chispa(2093), .14); m.pon(NACE, golpe(80, 40, .3, .6), .25)
NOTAS = [880, 1046.5, 1318.5, 1568, 1760, 2093]
tl = [q["empiezas"] - .05] + LLEGA
for i in range(6):
    m.pon(tl[i], trazo(tl[i + 1] - tl[i], 300 + 120 * i, 700 + 160 * i), .06, .35 - .13 * i)
    m.pon(LLEGA[i] - .01, chispa(NOTAS[i]), .11, .35 - .13 * i)
    m.pon(LLEGA[i], toc(1400 + 200 * i), .08, .35 - .13 * i)
# Una sola pasada: el frente acelera por todo el muro (los dientes de miles de engranes que se encienden).
tt = LLEGA[5]
while tt < FIN_ONDA:
    u = (tt - LLEGA[5]) / (FIN_ONDA - LLEGA[5])
    for _ in range(1 + int(7 * u ** 1.5)):
        m.pon(tt + rng.random() * .04, tic(.02, 4000 + 3000 * u, 12000), .02 + .025 * u, rng.uniform(-.9, .9))
    tt += .08
m.pon(LLEGA[5], polvo(FIN_ONDA - LLEGA[5]), .12)
m.pon(FIN_ONDA - .3, golpe(60, 28, 1.0, .5), .45)                      # cada engrane se mueve lo suyo
m.pon(q["moverse"] + .1, clac(700), .4)
m.pon(q["retro"], latón(262, 2.8), .14)
m.pon(q["back"] - .05, campana((523.3, 784, 1046.5), 2.0, (.6, .35, .2)), .1)
# El entrenamiento: pasada tras pasada, y el error baja.
for o in ONDAS:
    m.pon(o - .05, reves(.4, 1500, 9000), .05)
    m.pon(o, soplo(.9, 2000, 9000, .2), .05)
    m.pon(o + .95, clac(760), .35, -.2); m.pon(o + .95, toc(260), .2)
m.pon(q["hizo"], trazo(.8, 300, 600), .08)

# ---------- 7. por dentro: la caída, el negro, la lámpara ----------
m.pon(q["porDentro"] - .1, soplo(.65, 200, 3000, .85), .35)
m.pon(negro0 - .03, golpe(46, 24, 1.3, .2), .8)
m.pon(negro0, cola(toc(140), 1.6), .35)
m.pon(q["hay"] - .2, clac(1100), .55)                                     # el interruptor
m.pon(q["hay"] - .15, golpe(64, 32, .5, .5), .45)
n_ = int(5 * SR); tt_ = np.arange(n_) / SR
zumbido = (np.sin(2 * np.pi * 120 * tt_) * .5 + np.sin(2 * np.pi * 240 * tt_) * .2) * np.minimum(tt_ / .3, 1) * np.exp(-tt_ * .5)
m.pon(q["hay"] - .15, fade(zumbido, .01, 1), .05)

# ---------- 8. el renglón y la última pasada por los tres ----------
tt = q["yuna"]
while tt < q["viajando"] - .2:
    m.pon(tt, tic(.03, 5000, 11000), .05 + rng.random() * .05, -.3 + (tt - q["yuna"]) * .2); tt += rng.uniform(.03, .1)
tZ, tY, tX, tF = q["viajando"] - .1, q["viajando"] + .35, (q["hacia2"] + q["atrasE"]) / 2, q["atrasE"] + .1
for k, tt in enumerate((tZ, tY, tX)): m.pon(tt, chispa((1318.5, 1568, 2093)[k]), .2, -.4 + .4 * k)
m.pon(tF, campana((523.3, 784, 1046.5, 1568), 2.8, (.8, .45, .25, .12)), .22)
m.pon(DUR - 2.4, golpe(48, 24, 1.4, .3), .5)

# ---------- la música: la pista desde 0, su silencio de 48 a 56 justo en «al revés» y su vuelta en «se llama», y su final ----------
# La voz nueva llega 14 s más tarde a «Haces lo mismo», así que en «millones» (bajo el golpe) la pista salta 14 s atrás:
# 28 tiempos exactos a 120 BPM (medido: ataques 0.82 y armonía 0.985 contra lo que sonaba). El silencio cae en «Haces» y la
# música vuelve en «moverse», como en v1. Con 16 s (ataques 0.88) el remate fuerte de la pista caía en «pero al revés» y
# kit_escucha lo marcó tapando la voz.
SALTO, J = q["millones"], 14.0
m.musica([("k05_engranes", 0, 0, SALTO + .15, .02, .3),
          ("k05_engranes", SALTO - .15 - J, SALTO - .15, negro0 + .05, .3, .1),
          ("k05_engranes", 112.1 - (DUR - negro1 + .1), negro1 - .1, DUR, .5, 2.6)])
n_ = int(1.4 * SR); m.fx[-n_:] *= (np.linspace(1, 0, n_) ** 1.6)[:, None]
m.cierra()
