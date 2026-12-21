import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from kit_sonido import *

# Cada pausa entra ANTES de la primera palabra de su frase, en el silencio más cercano.
PAUSAS = {"y no es mala": .2, "anota cuánto": .35, "apila cada": .25, "haz los escalones": .35, "esa curva tiene": .3,
          "y la probabilidad de": .3, "ahora sí": .45, "por eso la pregunta": .3, "así piensan": .45,
          "y aprender para": .3, "como el área tiene": .35, "una probabilidad no": .6}
m = Mezcla("k11_probabilidad", pausas=PAUSAS, cola=3.2).exporta_tiempos()
T = m.T
if "--tiempos" in sys.argv:
    for w in m.W:
        print(f"{w['w']}@{w['s']:.2f}", end=" ")
    print("\nDUR", m.dur)
    raise SystemExit

import math

# ---------- herramientas de esta pieza ----------
def fade(x, a=.01, b=.05):
    x = x.copy(); na, nb = int(a * SR), int(b * SR)
    if na: x[:na] *= np.linspace(0, 1, na)
    if nb: x[-nb:] *= np.linspace(1, 0, nb)
    return x

def motor(dur, f0, f1, g_ruido=.3):
    """Motor diésel de camión: fundamental muy grave con armónicos de pistón; el tono sigue a la velocidad."""
    n = int(dur * SR); f = np.geomspace(f0, f1, n) * (1 + .012 * np.sin(np.arange(n) / SR * 2 * np.pi * 5))
    fase = 2 * np.pi * np.cumsum(f) / SR
    y = sum(np.sin(fase * k) / k ** 1.05 for k in (1, 2, 3, 4, 5, 7)) * .35
    y += banda(ruido(n), 50, 320) * g_ruido
    return fade(y, .05, .12)

def freno():
    """Freno de aire: siseo que se abre y se apaga."""
    n = int(.75 * SR); t = np.linspace(0, 1, n)
    return banda(ruido(n), 2500, 9000) * np.minimum(t / .04, 1) * np.exp(-t * 4.5) * .8

def clac(f=900):
    """Rueda de dígitos que cae en su lugar."""
    y = toc(f) * .6; a = tic(.018, 2500, 7000); y[:len(a)] += a * .7
    return y

def papel(dur, g=1.0):
    """Papel que cae aleteando: ráfagas cortas de ruido medio."""
    n = int(dur * SR); y = np.zeros(n); t = 0.0
    while t < dur - .06:
        s = soplo(rng.uniform(.06, .14), 900, 4200, .3) * rng.uniform(.4, 1); i = int(t * SR)
        y[i:i + len(s)] += s[: n - i]; t += rng.uniform(.05, .13)
    return y * g

def zumbido(dur, f=110):
    """El zumbido de la máquina mientras lee."""
    n = int(dur * SR); t = np.arange(n) / SR
    y = (np.sin(2 * np.pi * f * t) + .4 * np.sin(2 * np.pi * 2 * f * t) + .15 * np.sin(2 * np.pi * 3.01 * f * t)) * (1 + .3 * np.sin(2 * np.pi * 3 * t))
    return fade(y * .4, .15, .3)

def ioc(x):
    x = min(1, max(0, x)); return 4 * x ** 3 if x < .5 else 1 - (-2 * x + 2) ** 3 / 2
def prog(x, a, b): return min(1, max(0, (x - a) / (b - a)))

s = lambda f, d=0: T(f, d).s
e = lambda f, d=0: T(f, d).e
iDP = T("doce punto").i
exactos, doceP, punto = s("exactos"), m.W[iDP]["s"], m.W[iDP + 1]["s"]
c1, c2, c3 = m.W[iDP + 2]["s"], m.W[iDP + 3]["s"], m.W[iDP + 4]["s"]
con, resp = s("con ceros"), s("la respuesta")
ceroR = s("cero", T("la respuesta").i)
mala, geo, anota = s("y no es mala"), s("geometría"), s("anota")
diez, cat, doceM, medioE = s("diez minutos"), s("catorce"), s("doce y medio"), e("doce y medio")
apila, muchos, pocos, orillasE = s("apila"), s("muchos días"), s("pocos en"), e("las orillas")
escal, finos, curvaS = s("los escalones"), s("más finos"), s("curva suave")
esa, toda, uno, cien = s("esa curva tiene"), s("toda el área"), e("vale uno"), s("el cien por ciento")
yla, cual, diez2, quince = s("y la probabilidad"), s("cualquier rango"), s("diez y quince"), s("quince minutos")
esel, integral = s("es el área de ese"), s("una integral")
ahora, doceX, linea, sin_, yuna = s("ahora sí"), s("doce exactos"), e("eso es una línea"), s("sin ancho"), s("y una línea no")
cero2 = s("cero", T("no tiene área").i)
nunca, sino = s("nunca es"), s("sino entre")
asi, solo, aprenden, seguras = s("así piensan"), s("un solo número"), s("te dan la curva"), s("qué tan seguros")
apr, moldear, subirla, cayeron, verdad, verdadE = s("y aprender"), s("moldear"), s("subirla"), s("donde cayeron"), s("de verdad"), e("de verdad")
como, valiendo, loque, sube, baja = s("como el área"), s("valiendo uno"), s("lo que sube"), s("sube aquí"), s("baja allá")
unaP, esun, mide = s("una probabilidad no"), s("es un área"), e("que se mide")

# ---------- 1. la parada: el camión llega frenando, el cronómetro corre y se detiene en 12.02 ----------
T_LLEGA = exactos + .05
m.pon(0, golpe(56, 30, .6, .15), .32)
m.pon(.0, motor(T_LLEGA + .1, 44, 24), .34, -.3)                   # frena: el tono baja con la velocidad
m.pon(T_LLEGA + .05, motor(resp - T_LLEGA, 24, 23, .2), .14, 0)    # en ralentí mientras espera
m.pon(T_LLEGA - .05, freno(), .22, .1)
k = 0
while (tk := k * .01 / .11) < T_LLEGA:                             # cronómetro: 11.7 + 0.11 t, una centésima cada 0.091 s
    m.pon(tk, tic(.012, 4000, 9000), .05, -.4); k += 1
m.pon(T_LLEGA, clac(1100), .3, -.4)                                 # se detiene en 12.02
m.pon(doceP - .5, soplo(.6, 300, 2600, .3), .12, .3)               # la puerta neumática se abre
m.pon(doceP - .45, toc(260), .14, .3)
m.pon(punto - .05, clac(950), .22, -.3)                             # el punto
# Los ceros: misma cuenta que Pieza.tsx (3 + 2.9 por segundo, y acelera tras «con ceros»).
def ceros(x): return 3 + max(0, x - (c3 + .3)) * 2.9 + max(0, x - con) ** 2 * 7
for tz in (c1, c2, c3): m.pon(tz, clac(1000), .22, -.2)
ult, x, antes = c3, c3, 3
while x < resp + .05:
    x += .004; n_ = int(ceros(x))
    if n_ > antes and x - ult > .035: m.pon(x, clac(1000 + 8 * min(n_, 60)), .16, -.2 + .01 * min(n_, 60)); ult = x
    antes = max(antes, n_)
m.pon(con, trazo(resp - con, 300, 900), .08, .2)                   # la cifra que se alarga, y sube
m.pon(resp - .6, soplo(.5, 300, 2600, .4), .1, .3); m.pon(resp - .15, toc(240), .14, .3)   # la puerta se cierra
m.pon(resp - .05, soplo(.8, 200, 2200, .25), .22, .2)              # latigazo de regreso
m.pon(resp + .05, motor(1.4, 24, 52, .4), .3, .5)                   # el camión arranca y se va por la izquierda
m.pon(resp + .3, soplo(1.0, 120, 1100, .3), .14, -.6)

# ---------- 2. el cero, la caída al eje y la línea de 12 exactos ----------
m.pon(ceroR - .1, golpe(70, 36, .45, .4), .4)
m.pon(ceroR - .1, campana((587.3, 880), 1.2, (.5, .25)), .07)
m.pon(mala - .1, soplo(.8, 200, 2000, .5), .12, .6)                 # el eje entra desde la derecha
m.pon(mala + .35, trazo(.5, 700, 260), .07)                          # el cero cae…
m.pon(mala + .85, toc(330), .2); m.pon(mala + .86, tic(.02, 2000, 5000), .1)   # …y toca el eje
m.pon(mala + .9, soplo(2.0, 120, 1000, .4), .08)                  # la cámara baja: espacio arriba para la línea
m.pon(geo - .15, trazo(1.75, 280, 1000), .11)                       # la línea sube, sin ancho
m.pon(geo + 1.55, campana((1318.5, 1975.5), 1.4, (.45, .2)), .06)

# ---------- 3. boletos: diez, catorce, doce y medio; luego un año entero que llueve ----------
B = [(anota - .05, diez, diez + .2), (cat - .5, cat, cat + .12), (doceM - .3, doceM + .15, medioE + .1)]
CAIDA = .55
for k, (b_e, b_l, b_d) in enumerate(B):
    m.pon(b_e, papel((b_l - b_e) if k == 0 else .45, .05 if k == 0 else .06), 1, -.2 + .2 * k)
    tt = b_e + .3                                                   # los dígitos ruedan (14 por segundo) hasta fijarse
    while tt < b_l: m.pon(tt, tic(.01, 3000, 8000), .03, .2); tt += 1 / 14
    m.pon(b_l, clac(880 + 60 * k), .22, .2)                          # sello: el número se fija
    m.pon(b_d, soplo(.45, 500, 3500, .2), .05, 0)
    m.pon(b_d + CAIDA, toc(700 + 90 * k), .14, -.3 + .3 * k)          # toca su escalón
# Los 365 viajes con la semilla de la pieza: cada boleto toca su columna (pan según su minuto).
def azar(seed):
    st = [seed & 0xFFFFFFFF]
    def imul(a, b): return (a * b) & 0xFFFFFFFF
    def r():
        st[0] = (st[0] + 0x6D2B79F5) & 0xFFFFFFFF; t = st[0]
        t = imul(t ^ (t >> 15), t | 1)
        t ^= (t + imul(t ^ (t >> 7), t | 61)) & 0xFFFFFFFF
        return ((t ^ (t >> 14)) & 0xFFFFFFFF) / 4294967296
    return r
r_ = azar(188416); viaje = []
for _ in range(365):
    u1, u2 = r_(), r_(); viaje.append(12 * math.exp(.13 * math.sqrt(-2 * math.log(1 - u1)) * math.cos(2 * math.pi * u2)))
print("viajes 1-3:", [round(v, 3) for v in viaje[:3]])
for i in range(3, 365):
    if not 6 <= viaje[i] < 18: continue
    tc = apila + .3 + (orillasE - apila - .3) * ((i - 3) / 361) ** .55
    m.pon(tc + rng.random() * .006, toc(rng.uniform(1300, 2600)), rng.uniform(.03, .07), (viaje[i] - 12) / 6 * .8)
m.pon(apila + .2, soplo(1.4, 1500, 7000, .3), .05)
m.pon(apila - .8, soplo(1.0, 150, 1300, .5), .13)                   # la cámara baja a la base
for b in range(12):                                                 # los doce lugares de un minuto se encienden
    m.pon(apila - .7 + (b + .5) / 13 * 1.2, toc(500 + 40 * b), .05, -.7 + b * .13)

# ---------- 4. escalones más finos: el histograma se vuelve curva ----------
m.pon(orillasE + .3, soplo(1.4, 150, 1300, .5), .1)                 # la cámara se acerca a los escalones
for k, te in enumerate([escal + .05, escal + .7, finos - .05, finos + .6]):
    m.pon(te - .05, soplo(.6, 700 + 300 * k, 5000 + 1500 * k, .4), .09)
    for j in range(5 + 3 * k): m.pon(te + .05 + j * .4 / (5 + 3 * k), tic(.012, 4000 + 500 * k, 11000), .035, rng.uniform(-.7, .7))
m.pon(curvaS - .9, trazo(1.2, 260, 720), .12)                       # la curva se traza
m.pon(curvaS + .35, campana((659.3, 987.8), 1.4, (.45, .2)), .07)

# ---------- 5. el área total vale uno ----------
m.pon(esa - .1, trazo(toda - esa, 400, 520), .06)                  # la luz recorre la curva
m.pon(toda - .1, trazo(uno - toda + .05, 300, 1050), .12)           # el barrido llena el área
m.pon(uno + .05, campana((783.99, 1174.7, 1568), 1.8, (.6, .3, .15)), .13)
m.pon(uno + .1, soplo(2.0, 120, 1100, .3), .08); m.pon(cien - .15, clac(1150), .2); m.pon(cien + .1, soplo(.5, 1500, 6000, .3), .05)

# ---------- 6. la probabilidad de un rango ----------
for tk_, d_ in [(cual - .3, .45), (cual + .45, .45), (cual + 1.15, .4), (diez2 - .2, .35), (quince - .1, .5)]:
    m.pon(tk_, soplo(d_ + .1, 600, 3000, .5), .05); m.pon(tk_ + d_, toc(560), .1, rng.uniform(-.3, .3))
m.pon(quince + .1, trazo(esel + 1.7 - quince, 220, 640), .09); m.pon(quince + .1, soplo(esel + 1.7 - quince, 200, 1800, .7), .06)   # el pedazo se llena hasta arriba
m.pon(s("pedazo"), toc(430), .12)
m.pon(integral + .9, trazo(ahora - integral - 1.0, 500, 750), .06)   # la tira que suma de 10 a 15
tt = integral - .05                                                  # la integral se escribe
while tt < integral + 1.0:
    m.pon(tt, tic(.02, 5000, 11000), .03 + rng.random() * .03, -.4 + (tt - integral) * .7); tt += rng.uniform(.03, .08)

# ---------- 7. ¿12 exactos? el zoom infinito, la línea sin ancho, cero ----------
m.pon(ahora - .1, soplo(1.0, 150, 1300, .5), .1)                    # «ahora sí»: la cámara se mete hacia el 12
PXM = 872 / 12
def bonito(x):
    p = 10 ** math.floor(math.log10(x)); r = x / p
    return (1 if r <= 1 else 2 if r <= 2 else 5 if r <= 5 else 10) * p
def Z_(x):
    lz = 3.4 * ioc(prog(x, doceX + .05, linea + .2)) + max(0, x - linea - .2) * .6
    return 10 ** (lz * (1 - ioc(prog(x, cero2 + .5, cero2 + 1.9))))
def paso(x): z = Z_(x); return 2 if z < 1.5 else bonito(240 / (PXM * z))
m.pon(doceX, soplo(linea + .3 - doceX, 120, 1400, .6), .14)
m.pon(doceX + .05, trazo(linea + .15 - doceX, 900, 220), .09)       # todo se encoge: el tono baja
x, antes, ult = doceX, paso(doceX), doceX
while x < cero2 + 2.0:
    x += .005; p_ = paso(x)
    if p_ != antes and x - ult > .06: m.pon(x, clac(1300 if x < cero2 else 900), .14, -.2); ult = x
    antes = p_
m.pon(sin_ - .1, trazo(.45, 900, 1500), .08); m.pon(sin_ + .33, tic(.02, 3000, 9000), .14)   # el rango se cierra en una línea
m.pon(cero2 - .12, golpe(60, 30, .7, .3), .4)                       # cero
m.pon(cero2 - .1, campana((392, 587.3), 1.6, (.5, .25)), .08)
m.pon(cero2 + .5, soplo(1.4, 150, 1500, .5), .13)                   # el zoom regresa
for k in range(1, 6):                                               # la línea salta entre valores exactos
    m.pon(nunca - 1.1 + (k - 1) * .55, toc([620, 780, 700, 560, 640][k - 1]), .14, [-.2, .4, .1, -.4, 0][k - 1])
m.pon(sino + .1, soplo(1.4, 300, 2600, .5), .08); m.pon(sino + .1, trazo(1.4, 400, 700), .06)
m.pon(sino + 1.5, campana((587.3, 880), 1.2, (.4, .2)), .06)        # el área que sí sirve se enciende
tt = yuna - .2                                                       # la luz que recorre la línea
while tt < cero2 - .3: m.pon(tt, trazo(.6, 1100, 700), .025); tt += .7

# ---------- 8. el modelo: una caja que da la curva entera ----------
m.pon(asi - .55, soplo(.5, 200, 1600, .6), .12)
m.pon(asi - .12, toc(200), .2); m.pon(asi - .11, tic(.02, 1500, 4000), .1)     # la caja aterriza, en la pausa
m.pon(asi + .5, zumbido(solo - .3 - asi - .2, 98), .045)
tt = asi + .5
while tt < solo - .3: m.pon(tt, tic(.01, 6000, 12000), .03, math.sin((tt - asi - .5) * 2.1) * .7); tt += .12
m.pon(solo - .1, trazo(.8, 400, 1700), .1); m.pon(solo - .1, soplo(1.0, 200, 1800, .5), .06)                          # se dispara a un solo número
m.pon(aprenden - .35, trazo(1.5, 1500, 450), .08)                          # vuelve a la curva entera
m.pon(seguras - 1.0, trazo(.9, 500, 800), .05); m.pon(seguras - .1, trazo(1.0, 800, 380), .05); m.pon(seguras + .9, trazo(.9, 380, 520), .04)

# ---------- 9. aprender: los viajes caen como alfileres y la curva se moldea, con el área fija en 1 ----------
m.pon(apr - .2, soplo(.6, 200, 1800, .5), .1)                      # la caja se va hacia arriba
m.pon(apr + .05, trazo(.95, 420, 300), .06)                         # la curva se vuelve la del modelo, que empieza mal
m.pon(apr + .1, trazo(.9, 620, 880), .035, .3)                      # el contador se va al centro
m.pon(apr + .95, clac(1150), .12)                                   # «ÁREA = 1.00» queda en su lugar
# Los alfileres: los primeros 30 viajes, con la misma cuenta que Pieza.tsx (tPin): cada uno suena al clavarse, en su minuto.
for k in range(30):
    tk = apr + .3 + (verdad - .55 - apr - .3) * (k / 29) ** .8
    pan_ = max(-.8, min(.8, (viaje[k] - 12) / 6 * .8))
    m.pon(tk + .05, soplo(.36, 3000, 9000, .85), .02, pan_)
    m.pon(tk + .42, toc(rng.uniform(1700, 2400)), .09 if k > 2 else .14, pan_)
    m.pon(tk + .42, tic(.012, 4000, 11000), .07, pan_)
# El entrenamiento: un paso cada 0.2 s desde «moldear»; la curva sube y el tono con ella.
for n in range(36):
    m.pon(moldear + n * .2, tic(.01, 6000, 12000), .012 + .01 * (n < 12), math.sin(n * .7) * .4)
m.pon(moldear - .05, trazo(3.2, 300, 520), .06)
m.pon(subirla - .3, soplo(2.2, 150, 1300, .5), .08)                  # la cámara se acerca a los alfileres
m.pon(cayeron - .1, soplo(1.8, 1500, 6500, .5), .05)               # la luz recorre los alfileres
m.pon(verdadE + .1, campana((659.3, 987.8), 1.3, (.4, .2)), .05)
m.pon(como - .25, soplo(1.9, 120, 1100, .4), .1)                    # se aleja: el área entera
m.pon(como - .1, trazo(1.9, 400, 520), .05)
m.pon(valiendo, campana((783.99, 1174.7, 1568), 1.8, (.6, .3, .15)), .11)   # sigue valiendo uno
m.pon(loque - .15, soplo(.9, 200, 1800, .5), .07)                   # «lo que sube aquí»…
m.pon(sube - .2, trazo(.55, 420, 900), .1); m.pon(sube + .35, toc(620), .1, -.2)
m.pon(baja - .2, soplo(.9, 200, 1800, .5), .07)                    # «…baja allá»
m.pon(baja - .2, trazo(.55, 900, 420), .1); m.pon(baja + .35, toc(520), .1, .3)
m.pon(unaP - .7, soplo(1.2, 120, 1200, .5), .1)                     # los alfileres se van y la cámara llega al final

# ---------- 10. no se adivina: se mide ----------
m.pon(unaP - .3, soplo(.7, 200, 2200, .4), .1)
for k in range(1, 6): m.pon(unaP + .45 + (k - 1) * .42, toc([600, 700, 640, 760, 620][k - 1]), .12, [.2, -.3, .3, -.2, 0][k - 1])
m.pon(esun - .1, soplo(1.0, 300, 2600, .5), .08)
tt = esun - .2
while tt < mide + 1.0:
    m.pon(tt, tic(.03, 5000, 11000), .03 + rng.random() * .04, -.4 + (tt - esun) * .2); tt += rng.uniform(.03, .1)
m.pon(mide + .05, golpe(50, 25, 1.3, .3), .5)
m.pon(mide + .05, campana((659.3, 987.8, 1318.5), 2.6, (.7, .35, .18)), .15)

# La música desde su caída (18.3 s de la pista): el primer cuadro ya tiene ritmo, y la pista termina sola cerca de «mide».
m.musica([("k11_probabilidad", 18.3, 0, m.dur, .02, 2.5)], nivel=-27.5)
n_ = int(1.4 * SR); m.fx[-n_:] *= (np.linspace(1, 0, n_) ** 1.6)[:, None]
m.cierra()
