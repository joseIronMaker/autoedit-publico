import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from kit_sonido import *

# Cada pausa entra ANTES de la primera palabra de su frase, en el silencio más cercano.
PAUSAS = {"en cada instante": .3, "un foco ahorrador": .2, "dibuja esa potencia": .3, "pero la compañía": .35,
          "mil watts durante": .3, "y como tu potencia": .4, "pedacitos cada vez": .3, "el área bajo": .3,
          "el medidor viejo": .45, "ese disquito es": .35, "y mira esto": .55, "formas distintas": .2,
          "cuando lees": .5, "la compañía de luz": .55, "te cobra el área": .3}
m = Mezcla("k09_luz", pausas=PAUSAS, cola=3.2).exporta_tiempos()
T = m.T
if "--tiempos" in sys.argv:
    for w in m.W:
        print(f"{w['w']}@{w['s']:.2f}-{w['e']:.2f}", end=" ")
    print("\nDUR", m.dur)
    raise SystemExit

import math

# ---------- lo que esta pieza necesita y el kit no trae ----------
def fade(x, a=.01, b=.05):
    x = x.copy(); na, nb = int(a * SR), int(b * SR)
    if na: x[:na] *= np.linspace(0, 1, na)
    if nb: x[-nb:] *= np.linspace(1, 0, nb)
    return x

def clac(f=900):
    """Contador mecánico: la rueda de dígitos cae en su lugar."""
    y = toc(f) * .6; a = tic(.018, 2500, 7000); y[:len(a)] += a * .7
    return y

def zumbido(dur, f0=100, g_ruido=.15, temblor=0.0):
    """Zumbido eléctrico: fundamental y armónicos; con `temblor`, el traqueteo de un compresor."""
    n = int(dur * SR); t_ = np.arange(n) / SR
    y = sum(np.sin(2 * np.pi * f0 * k * t_) / k ** 1.3 for k in (1, 2, 3, 5)) * .35
    y += banda(ruido(n), 80, 600) * g_ruido
    if temblor: y *= 1 + temblor * np.sin(2 * np.pi * 23 * t_) * np.sin(2 * np.pi * 3.1 * t_)
    return fade(y, .15, .25)

def vapor(dur):
    """Bocanadas de la plancha: soplos de ruido brillante, uno cada ~1.1 s (el ciclo del dibujo)."""
    n = int(dur * SR); y = np.zeros(n)
    for k in range(int(dur / 1.1) + 1):
        s_ = soplo(.7, 1800, 7000, .2) * .7; i = int(k * 1.1 * SR)
        y[i:i + len(s_)] += s_[: max(0, n - i)]
    return y

def deslizar(dur, w=4.2):
    """La plancha que va y viene: un roce que crece con la velocidad (|cos| del vaivén del dibujo)."""
    n = int(dur * SR); t_ = np.arange(n) / SR
    return banda(ruido(n), 500, 2600) * np.abs(np.cos(t_ * w)) ** 1.5 * fade(np.ones(n), .2, .2)

def pluma(dur):
    """La punta del registrador sobre el papel: rasguño fino con temblor."""
    n = int(dur * SR); t_ = np.arange(n) / SR
    return banda(ruido(n), 2500, 7500) * (.6 + .4 * np.sin(2 * np.pi * 7 * t_)) * fade(np.ones(n), .1, .2)

def smooth(x): x = min(1, max(0, x)); return x * x * (3 - 2 * x)
def ioc(x):
    x = min(1, max(0, x)); return 4 * x ** 3 if x < .5 else 1 - (-2 * x + 2) ** 3 / 2
def prog(x, a, b): return min(1, max(0, (x - a) / (b - a)))

s = lambda f, d=0: T(f, d).s
e = lambda f, d=0: T(f, d).e
DUR = m.dur
hablarE, encada, casa, semide = e("hablar"), s("en cada instante"), s("tu casa"), s("se mide en")
foco, siete, refri, arranca, cien = s("un foco ahorrador"), s("siete"), s("refri"), s("arranca"), s("cien")
plancha, mil, mientras, dibuja, sube_, bajaE = s("la plancha mil"), s("mil mientras"), s("mientras"), s("dibuja"), s("que sube"), e("y baja")
pero, noCobraE, energia, energiaE, porT, porTE = s("pero la compañía"), e("no te cobra la potencia"), s("te cobra la energía"), e("te cobra la energía"), s("potencia por tiempo"), e("potencia por tiempo")
milW, durante, duranteE, kwh, eso = s("mil watts"), s("durante una hora"), e("durante una hora"), s("un kilowatt hora"), s("eso es lo que dice")
ycomo, nunca, partir, multi, sumar, sumarE = s("y como tu potencia"), s("nunca se queda"), s("partir el tiempo"), s("multiplicar"), s("y sumar"), e("y sumar")
delgados, delgadosE, esInt, area, esRec = s("pedacitos cada vez"), e("delgados"), s("eso es una integral"), s("el área bajo"), s("es tu recibo")
medidor, disquito, masPot, ysu, ese2, ymira = s("el medidor viejo"), s("el del disquito"), s("más potencia jalas"), s("y su contador"), s("ese disquito es"), s("y mira esto")
foco2, todoDiaE, gasta, plancha2, diezE = s("un foco de siete"), e("todo el día"), s("gasta lo mismo"), s("la plancha diez"), e("diez minutos")
diez = s("diez minutos")
formas, misma, mismaE, cuando, miles, sumadas, gigante, giganteE = s("formas distintas"), s("la misma área"), e("la misma área"), s("cuando lees"), s("miles de computadoras"), s("sumadas"), s("área gigante"), e("área gigante")
compania, momento, cobraArea = s("la compañía de luz"), s("en un momento"), s("te cobra el área")

# ---------- el disco y su contador: las MISMAS vueltas que dibuja Pieza.tsx ----------
# Pieza.tsx: omega = wCasa/360 + 100·pulso(eso+.05, 1.7) + vDia·pulso(esRec-.05, 1.7) + vFin·pulso(cobraArea-.5, 1.2)
REFRI = lambda k: 100 if ((k - 9) % 42) < 16 else 0
FOCO = lambda k: 7 if (k < 30 or 390 <= k < 450 or k >= 1140) else 0
PL = lambda k: 1000 if 480 <= k < 490 else 0
TOTAL = sum(REFRI(k) + FOCO(k) + PL(k) for k in range(1440)) / 60
def wcasa(t):
    if medidor - .6 <= t < ymira - .5: return 107 + 1000 * smooth(prog(t, masPot - .05, masPot + .45))
    if t < encada: return 1107 + (100 - 1107) * smooth(prog(t, hablarE - .6, encada))
    return 100
def pulso(t, a, d):
    u = (t - a) / d; return 0 if u <= 0 or u >= 1 else 6 * u * (1 - u) / d
DT = 1 / 120
def integra(vdia, vfin):
    n = int((DUR + 1) / DT); w = np.zeros(n)
    for i in range(n):
        t_ = (i + .5) * DT
        w[i] = wcasa(t_) / 360 + 100 * pulso(t_, eso + .05, 1.7) + vdia * pulso(t_, esRec - .05, 1.7) + vfin * pulso(t_, cobraArea - .5, 1.2)
    return w, np.concatenate([[0], np.cumsum(w) * DT])
vDia = TOTAL / 10
w_, rev_ = integra(vDia, 0)
tF = cobraArea + .7; v_ = 4217.3 + np.interp(tF / DT, np.arange(len(rev_)), rev_) / 100
vFin = (math.ceil(v_ * 10 + .3) / 10 - v_) * 100
w_, rev_ = integra(vDia, vFin)
tt_ = np.arange(len(rev_)) * DT
kwh_ = 4217.3 + rev_ / 100
def visible(t):   # el medidor está en cuadro (Pieza.tsx: poseMedidor y sube)
    return t < encada + .9 or eso + .5 < t < ycomo + .2 or esRec + .5 < t < ymira - .48 or t > giganteE + .3
# El disco: un susurro de metal cuyo tono sigue a la velocidad; muy rápido, un zumbido que sube (la energía entrando).
n = m.N; tS = np.arange(n) / SR
wS = np.interp(tS, tt_[:-1] + DT / 2, w_)
vis = np.array([1.0 if visible(x) else 0.0 for x in np.arange(0, DUR + .01, .01)])
visS = np.convolve(vis, np.ones(30) / 30, mode="same")
visS = np.interp(tS, np.arange(len(visS)) * .01, visS)
fS = 90 + 12 * np.minimum(wS, 80)
tono = np.sin(2 * np.pi * np.cumsum(fS) / SR) * .3 + np.sin(4 * np.pi * np.cumsum(fS) / SR) * .12
fase = 2 * np.pi * np.cumsum(wS) / SR
roce = banda(ruido(n), 400, 2400) * (.55 + .45 * np.cos(fase))
disco = (tono * np.clip(wS / 6, .15, 1) + roce * .5) * (.25 + .75 * np.clip(wS / 30, 0, 1)) * visS
m.fx[:, 0] += disco * .055; m.fx[:, 1] += disco * .055
# Cada décima que cae en el contador, un clac; cada kilowatt hora entero, uno más grave.
for i in range(1, len(kwh_)):
    t_ = tt_[i]
    if not visible(t_): continue
    if math.floor(kwh_[i] * 10) != math.floor(kwh_[i - 1] * 10):
        entero = math.floor(kwh_[i]) != math.floor(kwh_[i - 1])
        m.pon(t_, clac(620 if entero else 980), .26 if entero else .17, -.25)
# «y su contador va sumando las vueltas»: un tic por vuelta mientras se ve la cuenta.
for i in range(1, len(rev_)):
    t_ = tt_[i]
    if ysu - .1 < t_ < ymira - .5 and math.floor(rev_[i]) != math.floor(rev_[i - 1]):
        m.pon(t_, tic(.014, 3500, 9000), .07, .2)

# ---------- 1. el gancho y la grúa hasta la casa ----------
m.pon(0, golpe(58, 30, .7, .2), .45)
m.pon(.05, soplo(2.6, 150, 1400, .15), .16)                 # la cámara sale del contador
m.pon(encada - .2, soplo(1.9, 120, 1100, .5), .18)          # la grúa baja por el cable
for i in range(3):                                           # los aparatos llegan al piso
    m.pon(casa + .3 + i * .18, toc(260 + 60 * i), .28, -.5 + .5 * i); m.pon(casa + .3 + i * .18, golpe(90, 50, .25, .4), .2, -.5 + .5 * i)
for k in range(int(casa + .3) + 1, int(dibuja) + 1):         # el segundero del reloj de pared (aparece al llegar a la casa)
    m.pon(k, tic(.012, 3000, 8000), .05, -.6)
m.pon(semide - .05, trazo(.75, 260, 900), .14, -.6)          # la regla de watts sube

# ---------- 2. los aparatos ----------
m.pon(foco - .3, soplo(1.0, 200, 1800, .5), .1)
m.pon(foco + .2, tic(.02, 2000, 6000), .3, -.4); m.pon(foco + .21, toc(1900), .12, -.4)   # el apagador
m.pon(foco + .2, lluvia(.3, 60), .2, -.4)                                                   # el parpadeo al prender
m.pon(foco + .45, zumbido(dibuja - foco - .3, 120, .05), .025, -.4)                        # el balastro del ahorrador
m.pon(siete - .1, trazo(.35, 500, 700), .12, -.4); m.pon(siete + .3, toc(1500), .1, -.4)
m.pon(refri - .35, soplo(1.0, 200, 1800, .5), .1)
m.pon(arranca - .05, golpe(70, 40, .35, .3), .3, 0)                                         # el compresor arranca
m.pon(arranca, zumbido(dibuja - arranca, 50, .2, .6), .08, 0)
m.pon(cien - .25, trazo(.45, 300, 800), .14, 0); m.pon(cien + .15, toc(1200), .1, 0)
m.pon(plancha - .3, soplo(1.0, 200, 1800, .5), .1)
m.pon(plancha + .1, tic(.02, 2000, 6000), .26, .5)
m.pon(plancha + .3, vapor(dibuja - plancha), .07, .5)
m.pon(mil - .3, soplo(1.2, 140, 1500, .4), .12)                                             # la cámara sube con la barra
m.pon(mil - .1, trazo(.6, 220, 1500), .22, .5); m.pon(mil + .45, toc(880), .16, .5)
m.pon(mientras - .3, deslizar(dibuja - mientras + .2), .07, .4)

# ---------- 3. la curva del día ----------
m.pon(dibuja - .2, soplo(.9, 200, 2000, .4), .12)
m.pon(dibuja + .25, pluma(sube_ - dibuja), .05, 0)
m.pon(sube_ - .15, soplo(1.2, 150, 1300, .5), .12)
m.pon(pero - .95, soplo(3.3, 120, 900, .6), .08)                                            # hacia la plancha
m.pon(pero + .1, trazo(.45, 400, 1200), .12, -.1)
m.pon(noCobraE - .45, banda(ruido(int(.35 * SR)), 1500, 6000) * np.hanning(int(.35 * SR)), .16)   # la tacha
m.pon(energia - .2, soplo(1.1, 150, 1200, .5), .1)
m.pon(energia - .05, trazo(1.3, 180, 520), .14)                                             # el área se llena
m.pon(porT - .45, soplo(1.0, 160, 1600, .4), .12)
for k in range(14):                                                                         # el bloque se llena con los minutos
    m.pon(porT + .15 + k * .1, tic(.012, 4000, 9000), .04, .1)
m.pon(milW - .05, trazo(.75, 260, 900), .16)
for k in range(12):                                                                         # el minutero da la vuelta
    m.pon(durante - .05 + k * .1, tic(.012, 3000, 8000), .05, -.5)
m.pon(kwh + .05, campana((784, 1174.7), 1.4, (.6, .3)), .1)
m.pon(eso - .15, soplo(1.2, 140, 1500, .45), .17)                                           # sube al medidor
m.pon(eso - .2, lluvia(1.3, 30), .3)
m.pon(ycomo - .5, soplo(1.1, 120, 1100, .5), .14)
m.pon(nunca - .4, soplo(2.0, 200, 1800, .3), .07)

# ---------- 4. partir, multiplicar, sumar, afinar ----------
for i in range(25):
    m.pon(partir + .45 + i * .045, tic(.012, 3000, 7000), .07, -.6 + i * .05)
for j in range(24):
    m.pon(multi + .25 + j * .085, toc(500 + 30 * (j % 5)), .07, -.6 + j * .05)
for i in range(24):
    m.pon(sumar - .05 + i * (sumarE + .55 - sumar) / 25, clac(1100 + 8 * i), .07, -.5 + i * .04)
m.pon(delgados - .55, soplo(1.7, 160, 1600, .4), .1)
for a_ in (delgados + .1, delgados + .6, delgados + 1.1, delgadosE - .2):
    m.pon(a_, lluvia(.5, 70), .22); m.pon(a_, trazo(.45, 700, 1200), .05)   # bajo la voz: a .5 kit_escucha lo oía como clic
m.pon(esInt - .3, golpe(64, 32, .8, .3), .45)
m.pon(esInt + .3, campana((440, 659.3, 880), 2.2, (.8, .4, .2)), .17)                     # el área se enciende
m.pon(area - .8, soplo(2.4, 120, 900, .5), .1)                                              # la franja de luz
m.pon(esRec - .1, soplo(1.2, 140, 1500, .45), .18)

# ---------- 5. el medidor ----------
m.pon(esRec + .9, soplo(2.0, 120, 900, .5), .08)
m.pon(disquito - .35, soplo(1.2, 150, 1500, .45), .14)
m.pon(masPot - .1, golpe(80, 46, .3, .5), .3); m.pon(masPot - .08, tic(.02, 2000, 6000), .2)   # se enchufa la plancha
m.pon(ysu - .25, soplo(1.6, 130, 1200, .5), .14)
m.pon(ese2 - .3, soplo(1.5, 130, 1200, .5), .12)
m.pon(ymira - .48, golpe(52, 26, 1.0, .2), .5)                                              # el único negro
m.pon(ymira - .48, cola(toc(170), 1.2), .25)

# ---------- 6. las dos áreas ----------
m.pon(ymira + .05, soplo(.9, 200, 1600, .4), .1)                                            # el foco baja de su cable
m.pon(ymira + .65, toc(700), .1, .6)
m.pon(foco2 - .35, tic(.02, 2000, 6000), .26, .6)
m.pon(foco2 - .2, zumbido(gasta - foco2, 120, .05), .025, .6)
m.pon(foco2 + .05, trazo(todoDiaE - foco2 + .1, 220, 700), .14)
x_ = foco2 + .05                                                                            # el reloj da la vuelta al día
while x_ < todoDiaE + .1:
    m.pon(x_, tic(.01, 4000, 9000), .035, -.6); x_ += .07
m.pon(gasta - .45, soplo(1.6, 150, 1500, .45), .14)
m.pon(plancha2 - .05, trazo(diez + .15 - plancha2, 200, 1600), .22)                         # la aguja sube, la cámara con ella
m.pon(plancha2 - .05, soplo(diez + .3 - plancha2, 120, 1100, .7), .14)
m.pon(plancha2, vapor(diezE - plancha2 + .3), .06, .4)
m.pon(diez - .3, soplo(formas + .6 - diez, 110, 1100, .55), .2)                            # la cámara se aleja: todo cabe
for i in range(144):                                                                        # los 144 pedazos vuelan
    if i % 3: continue
    t0_ = misma - .8 + i / 143 * 1.2
    m.pon(t0_ + .02, tic(.01, 3000 + i * 20, 9000), .03, -.5 + i / 143)
    m.pon(t0_ + .6, toc(900 + i * 6), .045, .1)
m.pon(misma - .8 + 1.2 + .65, campana((523.3, 784, 1046.5), 2.2, (.8, .4, .2)), .17)

# ---------- 7. la inteligencia artificial ----------
m.pon(cuando + .1, soplo(1.0, 150, 1300, .5), .12)                                          # entra el gabinete
m.pon(cuando + .9, golpe(70, 40, .3, .3), .22)
m.pon(cuando + .4, soplo(miles - cuando, 90, 900, .5), .1)                                   # la cámara retrocede
m.pon(cuando + .3, zumbido(giganteE - cuando + .2, 60, .5, .2), .05)                             # la sala de servidores
m.pon(miles - .3, zumbido(giganteE - miles + .6, 90, .9, .1), .05)
m.pon(miles - .4, soplo(sumadas - miles + 1.1, 90, 800, .5), .14)                           # la cámara se aleja mucho
x_ = cuando + .3
while x_ < giganteE:
    m.pon(x_ + rng.random() * .05, tic(.008, 5000, 11000), .02 + .02 * rng.random(), rng.uniform(-.8, .8)); x_ += .09
m.pon(sumadas - .1, trazo(giganteE - sumadas + .1, 160, 520), .16)
m.pon(gigante - .3, soplo(1.6, 100, 900, .5), .12)

# ---------- 8. el renglón ----------
m.pon(giganteE + .05, soplo(1.4, 130, 1200, .5), .14)                                        # el medidor baja
x_ = compania + .25
while x_ < momento + .35:
    m.pon(x_, tic(.03, 5000, 11000), .05 + rng.random() * .04, -.3 + (x_ - compania) * .15); x_ += rng.uniform(.03, .1)
m.pon(momento - .05, trazo(.4, 600, 900), .08)
m.pon(cobraArea + .05, campana((659.3, 987.8, 1318.5), 2.4, (.7, .35, .18)), .15)
m.pon(DUR - 2.4, golpe(48, 24, 1.4, .3), .5)

m.fx *= .7
# Música: la pista desde su cuerpo (bajo desde el primer cuadro). Con 19.7 s de desfase su hueco de bajo (85-87 s de la pista)
# cae en el corte a negro y en «Y mira esto», y su final natural (112-114 s) en «te cobra el área».
OFS = 19.7
m.musica([("k09_luz", OFS, 0, DUR, .02, 2.2)], nivel=-28.5)
n_ = int(1.4 * SR); m.fx[-n_:] *= (np.linspace(1, 0, n_) ** 1.6)[:, None]
m.cierra()
