import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from kit_sonido import *

# Cada pausa entra ANTES de la primera palabra de su frase, en el silencio más cercano.
PAUSAS = {"imagina un banco": .35, "ahora pide": .3, "que te pague": .2, "ese número se llama": .45,
          "lo especial": .4, "ahora la red": .7, "para volverlos": .3, "todo sale positivo": .35,
          "a ese paso": .3, "un número que nació": .6, "dos punto siete uno ocho": .35}
m = Mezcla("k06_e", pausas=PAUSAS, cola=3.2).exporta_tiempos()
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
def lerp(a, b, k): return a + (b - a) * k
def out_back(x, s=1.70158): k = clamp(x) - 1; return 1 + (s + 1) * k ** 3 + s * k ** 2
def in_out_cubic(x): k = clamp(x); return 4 * k ** 3 if k < .5 else 1 - (-2 * k + 2) ** 3 / 2
def in_out_sine(x): return -(math.cos(math.pi * clamp(x)) - 1) / 2
def capital(n, k): return math.exp(k * math.log1p(1 / n))
def limite(n): return capital(n, n)

W = m.W
s = lambda f, d=0: T(f, d).s
e = lambda f, d=0: T(f, d).e
idx = lambda f, d=0: T(f, d).i
iH = idx("dos punto siete uno ocho"); iF = idx("frena en") + 2; iZ = idx("dos punto siete uno ocho", idx("segura"))
dig = lambda i: [W[i + k]["s"] for k in range(5)]
DH, DF, DZ = dig(iH), dig(iF), dig(iZ)
y_, salio, banco, bancoE = s("y ese número salió"), s("salió"), s("de un banco"), e("de un banco")
imagina, cien, metes, peso = s("imagina"), s("cien por ciento"), s("metes"), s("un peso")
dos1 = W[idx("tienes dos") + 1]["s"]
ahora, anio2, otra, finalW = s("ahora pide"), e("medio año"), s("la otra mitad"), s("al final")
loque, ganaste, tambien, ganaE = s("lo que ganaste"), s("ganaste"), s("también gana"), e("también gana")
terminas, dospesos, veinti, veintiE = s("terminas"), s("dos pesos"), s("veinticinco"), e("veinticinco")
quete, s261, s261e = s("que te pague"), s("dos sesenta"), e("sesenta y uno")
dia, s271, s271e = s("cada día"), s("dos setenta"), e("setenta y uno")
segundo, instanteE, ya, frena = s("cada segundo"), e("cada instante"), s("y ya casi"), s("se frena")
esenum, llama = s("ese número se llama"), s("se llama e")
jacob, topo, mil, tres = s("jacob"), s("se topó"), s("mil seiscientos"), e("ochenta y tres")
especial, dinero, encada, velocidad = s("lo especial"), s("un dinero"), s("en cada instante"), s("a la velocidad")
si, rapido, derivadaE, devuelve, misma, mismaE = s("si mides"), s("qué tan rápido crece la"), e("su derivada"), s("te devuelve"), s("la misma curva"), e("la misma curva")
ahora2 = s("ahora la red")
ensenas, siete, manoE = s("le enseñas"), s("siete escrito"), e("a mano")
puntaje, cero, nueve = s("le da un puntaje"), s("cero"), s("nueve")
feos, negativos, desord = s("feos"), s("negativos"), s("desordenados")
para, prob, eleva = s("para volverlos"), s("probabilidades"), s("eleva e")
divide, suma, sumaE = s("divide"), s("la suma"), e("la suma")
todo, despSiete, despega = s("todo sale positivo"), s("el siete se despega"), s("despega")
aprender, deriv2, esmisma = s("al aprender"), s("la derivada no"), s("es la misma curva")
aese, softmax, softmaxE = s("a ese paso"), s("softmax"), e("softmax")
unnum, nacio, ledice, segura = s("un número que nació"), s("nació"), s("le dice"), s("segura")
CORTE = ahora2 - .07

# ---------- lo que esta pieza necesita y el kit no trae ----------
def fade(x, a=.004, b=.03):
    x = x.copy(); na, nb = int(a * SR), int(b * SR)
    if na: x[:na] *= np.linspace(0, 1, na)
    if nb: x[-nb:] *= np.linspace(1, 0, nb)
    return x

def trazo(dur, f0=320, f1=640):
    """Una línea que se dibuja: tono que sube, sin la capa de ruido del kit (la escucha de k04 la oyó como lija)."""
    n = int(dur * SR); f = np.geomspace(f0, f1, n); env = np.sin(np.linspace(0, np.pi, n)) ** 1.6
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env * .5

def tono(dur, f_de_u, env_pico=.5):
    """Un tono cuyo tono sigue a una función (de 0 a 1 en su duración): la altura de la moneda, la pendiente."""
    n = int(dur * SR); u = np.linspace(0, 1, n); f = np.array([f_de_u(x) for x in u])
    env = np.where(u < env_pico, np.sin(u / env_pico * np.pi / 2), np.cos((u - env_pico) / (1 - env_pico) * np.pi / 2)) ** 2
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) + .25 * np.sin(4 * np.pi * np.cumsum(f) / SR)) * env * .5

def clac(f=900):
    """Un tambor del contador que cae en su dígito: el trinquete."""
    y = toc(f) * .6; a = tic(.018, 2500, 7000); y[:len(a)] += a * .7
    return y

def trinquete(v, t0, t1, g=.05, pan=0., f=(3200, 8200)):
    """Un tic cada vez que el tambor pasa de un dígito a otro: v(t) es el MISMO valor que dibuja Pieza.tsx."""
    ant, t = math.floor(v(t0)), t0
    while t < t1:
        t += .0025; d = math.floor(v(t))
        if d != ant: m.pon(t, tic(.012, *f), g, pan); ant = d

def aterriza(digito, ini, cae, vueltas):
    return lambda t: digito + 10 * vueltas * (1 - out_back(prog(t, ini, cae), 1.4))

def aterriza_largo(digito, ini, cae, vueltas):
    """El contador del final (Pieza.tsx → aterrizaLargo): rueda sin pasarse; el rebote del trinquete no cruza dígito."""
    return lambda t: digito + 10 * vueltas * (1 - prog(t, ini, cae)) ** 2.2

def moneda_clink(f=2900, dur=.5):
    """Cobre contra cobre: dos modos inarmónicos que mueren rápido."""
    t = np.arange(int(dur * SR)) / SR
    y = (np.sin(2 * np.pi * f * t) * np.exp(-t * 11) * .5 + np.sin(2 * np.pi * f * 2.41 * t) * np.exp(-t * 19) * .25
         + np.sin(2 * np.pi * f * 3.87 * t) * np.exp(-t * 30) * .12)
    k = tic(.006, 4000, 11000); y[:len(k)] += k * .4
    return y

def pesa(g=1.0):
    """El peso de cobre que cae sobre la regla: golpe con cuerpo y un zumbido metálico corto."""
    y = golpe(74, 36, .5, .35) * g
    r = moneda_clink(1180, .45); n = min(len(y), len(r)); y[:n] += r[:n] * .3 * g
    return y

def madera(f=760):
    """Ficha de hueso que cae en la mesa."""
    t = np.arange(int(.12 * SR)) / SR
    y = np.sin(2 * np.pi * f * t) * np.exp(-t * 70) * .6 + banda(ruido(len(t)), 1200, 5000) * np.exp(-t * 260) * .35
    return y

# ---------- 1. el gancho: fotos que salen de la pila, cruzan la máquina y caen en la fila con su nota ----------
m.pon(0, golpe(58, 30, .7, .2), .45)
m.pon(0, soplo(1.0, 120, 1400, .2), .14)
PASO_H = [-.35, .62, 1.6, 2.58, 3.7]
LUGAR_H = [0, 4, 1, 3, 2]; PAN_X = [-.45, -.22, 0, .22, .45]                         # a qué lugar de la fila va cada una
for i, t0 in enumerate(PASO_H):
    if t0 > -.1: m.pon(t0 + .05, soplo(.9, 250, 2400, .45), .07, -.6)              # sale de la pila por el riel
    m.pon(t0 + .43, clac(700 + 40 * i), .22, -.2)                                    # entra a la máquina
    m.pon(t0 + .6, toc(980 + 60 * i), .08, 0)                                        # la máquina imprime la nota
    m.pon(t0 + 1.0, tic(.02, 2500, 7000), .14, .1)                                   # sube por arriba de la caja
    m.pon(t0 + 1.3, soplo(.6, 500, 4000, .6), .08, PAN_X[LUGAR_H[i]])   # vuela a la fila
    m.pon(t0 + 1.95, madera(700 + 60 * i), .3, PAN_X[LUGAR_H[i]])      # cae en su lugar
for k, (d, v_) in enumerate(zip([DH[0], DH[2], DH[3], DH[4]], [3, 4, 5, 6])):
    dd = [2, 7, 1, 8][k]
    trinquete(aterriza(dd, -.3, d - .04, v_), 0, d - .04, .045, -.45 + .3 * k)
    m.pon(d - .05, clac(820 + 70 * k), .48, -.45 + .3 * k)
m.pon(DH[1] - .05, campana((2093,), .5, (.6,)), .06)                                # el punto se enciende
m.pon(DH[4] - .03, campana((523.3, 784, 1046.5), 1.8, (.7, .35, .2)), .14)
m.pon(DH[4] + .45, golpe(60, 30, .8, .2), .4)                                        # en el silencio tras «ocho»

# ---------- 2. salió de un banco: todo regresa a cero y el contador sube ----------
m.pon(DH[4] + .3, soplo(1.1, 200, 2400, .5), .12)                                  # la frase se va hacia arriba
m.pon(DH[4] + .35, soplo(3.0, 90, 900, .5), .16)                                  # el contador sube
for k, dd in enumerate([2, 7, 1, 8]):
    v = (lambda dd, k: lambda t: (dd + 10 * (k + 1)) * (1 - in_out_cubic(prog(t, banco - .55, bancoE + .2))))(dd, k)
    trinquete(v, banco - .55, bancoE + .2, .04, -.4 + .25 * k)
m.pon(bancoE + .15, clac(600), .3)                                                    # los tambores en cero
m.pon(bancoE - .05, toc(380), .18)                                                    # el cuarto tambor se guarda
m.pon(banco, toc(520), .14, .2)                                                       # la placa del banco
# La regla del año sube con la grúa y se desenrolla: un tic por cada mes que pasa.
R0, RD = banco - .3, imagina + .8 - (banco - .3)
for k in range(13):
    p = k / 12; u = 1 - (1 - p) ** (1 / 3)                                              # inversa de outCubic
    m.pon(R0 + u * RD, tic(.02, 2200, 6000), .08, -.6 + p * 1.2)
m.pon(R0, trazo(RD * .6, 260, 520), .05)
m.pon(cien - .4, soplo(2.2, 120, 1400, .5), .1, -.4)                                   # la cámara recorre el año
m.pon(cien - .1, campana((1318.5, 1975.5), .9, (.5, .25)), .05)

# ---------- 3-6. el peso, los pagos, el saldo ----------
H_CAE, G_CAE, REB = 4, 30, .28
CAE = peso - .45; LLEGA = CAE + math.sqrt(2 * H_CAE / G_CAE)
m.pon(CAE, soplo(.5, 300, 2500, .8), .1)
for j, ti in enumerate(rebotes(CAE, H_CAE, REB, G_CAE)[:4]):
    m.pon(ti, pesa(), .8 * .32 ** j)
trinquete(lambda t: max(0, clamp((t - LLEGA) / .3)) * 100, LLEGA, LLEGA + .35, .03, .1)

class Barrido:
    def __init__(self, n, tramos, vuelve): self.n, self.tramos, self.vuelve = n, tramos, vuelve
SEGUNDOS = 365 * 24 * 3600
BARR = [Barrido(1, [(LLEGA + .15, dos1 - .1, 0, 1)], ahora - .6),
        Barrido(2, [(ahora + .1, anio2 + .02, 0, .5), (otra - .1, finalW + .05, .5, 1)], veintiE + .3),
        Barrido(12, [(quete + .2, s261 - .1, 0, 1)], s261e + .05),
        Barrido(365, [(dia + .08, s271 - .08, 0, 1)], s271e + .05),
        Barrido(SEGUNDOS, [(segundo + .1, instanteE + .3, 0, 1)], 1e9)]
def anio(b, t):
    y = 0
    for t0, t1, y0, y1 in b.tramos:
        if t >= t0: y = lerp(y0, y1, in_out_sine(prog(t, t0, t1)))
    return y
def cuando_paga(b, y):
    for t0, t1, y0, y1 in b.tramos:
        if y0 - 1e-9 <= y <= y1 + 1e-9:
            u = clamp((y - y0) / (y1 - y0)); return t0 + math.acos(1 - 2 * u) / math.pi * (t1 - t0)
    return 1e9
def saldo(b, t, tc):
    n = b.n
    if n > 60: return capital(n, n * tc)
    K = math.floor(n * tc + 1e-9)
    if K == 0: return 1
    a, z = capital(n, K - 1), capital(n, K)
    return a + (z - a) * clamp((t - cuando_paga(b, K / n)) / .2)
def lectura(t):
    """El valor del contador del banco en t (mismo cálculo que contadorDe en Pieza.tsx)."""
    for i in range(1, len(BARR)):
        ini = BARR[i].tramos[0][0]
        if t < ini:
            a = BARR[i - 1]
            if t >= a.vuelve: return lerp(limite(a.n), 1, in_out_cubic(prog(t, a.vuelve, ini - .03)))
            return saldo(a, t, anio(a, t))
    b = BARR[-1]; return saldo(b, t, anio(b, t))

for i, b in enumerate(BARR):
    t0, t1 = b.tramos[0][0], b.tramos[-1][1]
    for (a0, a1, _, _) in b.tramos:
        m.pon(a0, soplo(a1 - a0 + .2, 90, 800, .5), .1, -.3)                          # la columna se desliza por el año
        m.pon(a0, trazo(a1 - a0, 180 * capital(b.n, 0) ** .5, 180 * limite(b.n) ** .9 if b.n < SEGUNDOS else 470), .05)
    if b.n <= 12:
        for k in range(1, b.n + 1):
            tp = cuando_paga(b, k / b.n)
            if b.n <= 2: m.pon(tp - .24, soplo(.26, 500, 4200, .95), .09, -.5 + k / b.n)   # el cobre que cae sobre la columna
            m.pon(tp, moneda_clink(2500 + 80 * k), (.32 if b.n <= 2 else .16), -.5 + k / b.n)
            m.pon(tp + .02, golpe(120, 70, .12, .1), .12 if b.n <= 2 else .05)
    elif b.n == 365:
        for k in range(1, 366, 2):                                                      # un pago diario: lluvia de cobre
            m.pon(cuando_paga(b, k / 365), tic(.01, 3500, 9000), .045, -.5 + k / 365)
    else:
        m.pon(t0, polvo(t1 - t0 + .3), .14)
    # El trinquete del contador: un tic cada centavo que cambia el saldo (como el odómetro que se dibuja).
    fin_ = BARR[i + 1].tramos[0][0] if i + 1 < len(BARR) else frena
    ant, t = math.floor(lectura(t0) * 100 + 1e-6), t0
    while t < fin_:
        t += .003; d = math.floor(lectura(t) * 100 + 1e-6)
        if d != ant: m.pon(t, tic(.01, 3000, 8000), .028, .35); ant = d
    if b.vuelve < 1e8:
        m.pon(b.vuelve, soplo(.7, 120, 1300, .4), .14, .3)                             # rebobina a enero
        m.pon(b.vuelve, trazo(.6, 520, 260), .05)
# n = 2: lo que ganaste a medio año también gana.
m.pon(ganaste - .1, campana((1046.5, 1568), 1.2, (.5, .25)), .07)
m.pon(tambien - .15, soplo(.8, 400, 3600, .6), .12, .3)
m.pon(tambien - .15, trazo(.7, 400, 800), .06, .3)
m.pon(ganaE + .1, moneda_clink(3300), .26, .5)
m.pon(dospesos - .1, campana((659.3, 987.8), 1.2, (.5, .25)), .06)
# «ya casi no sube»: la cámara sube al techo y el tono sube cada vez menos.
m.pon(ya - .35, soplo(1.6, 100, 1200, .5), .2)
m.pon(ya - .2, tono(2.4, lambda u: 300 + 260 * (1 - math.exp(-4 * u))), .06)
m.pon(ya + .05, campana((392, 587.3), 1.4, (.5, .3)), .06)
# «se frena en 2.718»: aparece el cuarto tambor y los cuatro caen en su dígito.
m.pon(frena + .02, clac(520), .3)
for k, (d, v_, dd) in enumerate(zip([DF[0], DF[2], DF[3], DF[4]], [1, 2, 2, 3], [2, 7, 1, 8])):
    trinquete(aterriza(dd, frena + .02, d - .03, v_), frena + .02, d - .03, .04, -.45 + .3 * k)
    m.pon(d - .04, clac(820 + 70 * k), .44, -.45 + .3 * k)
m.pon(DF[4] - .03, campana((523.3, 784, 1046.5), 2.0, (.7, .35, .2)), .14)
m.pon(DF[4] + .1, soplo(1.4, 100, 1100, .4), .14)                                     # la cámara se aleja

# ---------- 7-8. el nombre y Bernoulli ----------
m.pon(esenum - .15, polvo(1.6), .3)                                                    # el cobre vuela y arma el «e»
m.pon(esenum - .1, soplo(1.6, 300, 4000, .6), .12)
m.pon(llama - .12, golpe(64, 30, 1.0, .25), .5)                                        # en el silencio antes de «e»
m.pon(llama - .1, campana((440, 659.3, 880), 2.6, (.8, .4, .2)), .16)
m.pon(jacob - .1, soplo(.6, 300, 3000, .4), .1, -.5)
m.pon(mil - .15, toc(700), .1)                                                       # 1683, tal cual
m.pon(topo - .1, tic(.02, 2000, 5000), .1)
m.pon(topo + .2, toc(560), .16, -.5); m.pon(topo + .22, toc(600), .16, .5)            # las quijadas de 2 y 3 se cierran
# El número rebota entre las quijadas hasta quedarse en 2.718 (la misma cuenta que Pieza.tsx).
ant = False
for tt in np.arange(topo + .25, topo + 3, .002):
    tau = tt - topo - .25; u = math.e - 2 + .46 * math.cos(tau * 5.2) * math.exp(-tau * 1.15)
    pega = u > .97 or u < .03
    if pega and not ant: m.pon(tt, tic(.015, 2500, 7000), .09, .5 if u > .5 else -.5)
    ant = pega
m.pon(topo + 2.6, campana((1568,), .7, (.5,)), .05)

# ---------- 9-10. la curva, la tangente, la derivada que devuelve la misma curva ----------
m.pon(especial - .55, polvo(1.5), .26)
m.pon(especial - .5, soplo(1.4, 120, 1500, .5), .16)
m.pon(dinero - .2, toc(900), .14)
tR = velocidad - .4
def xP(t):
    u = prog(t, especial + .8, tR)
    return lerp(-2.6, .8, .25 * in_out_sine(u) + .75 * u) if t < tR else .8 - .36 * (.5 - .5 * math.cos((t - tR) * 2))
d_m = si + 1.1 - (especial + .7)
m.pon(especial + .7, tono(d_m, lambda u: 150 * math.exp(xP(especial + .7 + u * d_m) * .5)), .05)
m.pon(encada - .1, campana((2349, 3136), .8, (.5, .2)), .07)                        # la tangente, de vidrio
m.pon(velocidad - .35, trazo(.7, 300, 600), .07)
m.pon(si - .1, soplo(1.1, 150, 1500, .5), .16)
def sweep(t):
    u = prog(t, rapido - .3, derivadaE + .25); return lerp(-3.4, 1.08, .3 * in_out_sine(u) + .7 * u)
d_sw = derivadaE + .55 - rapido
m.pon(rapido - .3, tono(d_sw, lambda u: 140 * 2 ** ((sweep(rapido - .3 + u * d_sw) + 3.4) / 1.6)), .05)
m.pon(devuelve + .15, soplo(1.2, 200, 2400, .5), .16)
m.pon(devuelve + .15, trazo(1.0, 300, 660), .06)
m.pon(misma + .32, campana((659.3, 987.8, 1318.5), 2.2, (.7, .35, .18)), .14)
m.pon(misma + .45, trazo(CORTE - misma - .5, 300, 700), .05)                         # la moneda corre otra vez por la curva
m.pon(misma + .35, soplo(CORTE - misma - .3, 100, 1200, .7), .1)                      # la cámara se acerca
m.pon(CORTE - .3, soplo(.35, 300, 5000, .9), .14)                                    # el corte, en la pausa
m.pon(CORTE - .02, golpe(56, 28, .9, .3), .45)

# ---------- 11-16. la red neuronal: el 7, los diez puntajes, e, la suma, las probabilidades ----------
for k, ti in enumerate(rebotes(CORTE + .05, 1.6, .28, 30)[:3]):                       # la foto cae en la mesa
    m.pon(ti, madera(520 + 40 * k), .3 * .35 ** k); m.pon(ti, golpe(130, 70, .1, .1), .1 * .35 ** k)
tt = siete - .05                                                                      # la pluma escribe el 7
while tt < manoE:
    m.pon(tt, tic(.03, 4000, 10000), .035 + rng.random() * .03, -.1); tt += rng.uniform(.025, .07)
m.pon(manoE - .1, lluvia(.7, 70), .05, .2)                                            # la foto se vuelve cuadritos
m.pon(manoE - .05, soplo(1.0, 200, 2600, .5), .12)                                   # y sube
def t_ficha(j): return puntaje + .35 + j * .2
for j in range(10):
    m.pon(t_ficha(j), madera(540 + 45 * j), .2, -.5)                                  # la ficha del dígito gira
    m.pon(t_ficha(j) + .25, golpe(170, 95, .12, .3), .12, -.1)                        # la placa se sella
m.pon(cero, campana((1318.5,), .5, (.5,)), .05, -.5)
m.pon(nueve, campana((1975.5,), .5, (.5,)), .05, -.5)
for j in range(10): m.pon(feos + j * .05, lluvia(.4, 30), .07, -.1)                 # feos: las placas tiemblan
for k in range(5): m.pon(negativos - .05 + k * .05, tic(.012, 4000, 10000), .05, -.1)
m.pon(desord, soplo(.7, 300, 3000, .5), .12, .3)                                     # desordenados: a la recta
for j in range(10): m.pon(desord + .5 + j * .035, madera(600 + 50 * j), .07, -.2 + .06 * j)
m.pon(para - .15, soplo(.7, 300, 3000, .5), .1, -.3)                                 # y regresan
for j in range(10): m.pon(para + .35 + j * .03, tic(.012, 3000, 7000), .05, -.2)
m.pon(prob - .3, trazo(.5, 300, 450), .05)                                           # el cero de las barras
for j in range(10):
    te = eleva + .22 + j * .14                                                       # el «e» cae en cada placa
    m.pon(te, moneda_clink(3400 - 90 * j, .35), .1, -.2)
    if j % 2 == 0: m.pon(te + .15, trazo(.5, 300 + 40 * j, 520 + 60 * j), .04, .3)  # la barra crece
m.pon(divide - .35, toc(420), .14, .2)                                               # aparece la ranura de 1
for j in range(10): m.pon(divide + .2 + j * .05, tic(.015, 3000, 8000), .06, -.3 + .06 * j)
m.pon(suma - .1, toc(640), .08)
m.pon(suma + .1, trazo(.6, 260, 700), .08)                                           # ÷ suma: todo se estira hasta 1
m.pon(suma + .1, soplo(.7, 200, 2600, .6), .12, .3)
m.pon(suma + .7, campana((1046.5, 1568), 1.2, (.55, .25)), .08, .5)                 # la ranura llena, justo en 1
m.pon(todo - .1, campana((1318.5, 1975.5), 1.2, (.5, .25)), .06)
m.pon(todo - .05, soplo(.9, 200, 2000, .5), .06)
m.pon(despSiete - .1, soplo(.9, 120, 1500, .5), .12, .2)                             # el 7 se despega
m.pon(despega, campana((523.3, 784), 1.2, (.5, .25)), .07, .2)
m.pon(aprender - .05, soplo(1.0, 150, 1800, .5), .16)
m.pon(aprender + .45, trazo(1.1, 220, 620), .06)
m.pon(deriv2 - .1, campana((2349, 3136), .8, (.5, .2)), .08)
for k in range(1, 4): m.pon(esmisma - .1 + k * (aese - .05 - esmisma) / 3, tic(.015, 3000, 8000), .08, -.2)
m.pon(aese - .1, soplo(.8, 150, 1800, .5), .14)
m.pon(softmax - .25, campana((1568, 2349), 1.0, (.4, .2)), .05)
tt = softmax - .2                                                                     # la pluma escribe «softmax»
while tt < softmaxE + .35:
    m.pon(tt, tic(.03, 4500, 10000), .03 + rng.random() * .03, -.2 + (tt - softmax) * .3); tt += rng.uniform(.03, .08)
m.pon(softmaxE + .05, golpe(62, 30, .8, .25), .4)                                    # ya dicho «softmax»
m.pon(softmaxE + .05, campana((523.3, 784, 1046.5), 2.2, (.7, .35, .18)), .13)
m.pon(unnum - .15, soplo(1.2, 150, 1600, .4), .1, -.4)                                # los otros nueve se apagan
m.pon(nacio - .1, soplo(.6, 300, 3000, .5), .1)                                       # el contador regresa
m.pon(nacio + .2, golpe(90, 48, .3, .2), .2)
for k, (d, v_, dd) in enumerate(zip([DZ[0], DZ[2], DZ[3], DZ[4]], [2, 3, 3, 4], [2, 7, 1, 8])):
    trinquete(aterriza_largo(dd, nacio - .1, d - .03, v_), nacio - .1, d - .03, .04, -.45 + .3 * k)
    m.pon(d - .04, clac(820 + 70 * k), .44, -.45 + .3 * k)
m.pon(ledice - .1, toc(520), .1, .3)                                                  # la ranura de 1 detrás del 7
m.pon(segura - .25, toc(760), .14)                                                    # la nota «7» en la foto
m.pon(segura - .2, campana((659.3, 987.8), 1.2, (.5, .25)), .06)
m.pon(DZ[1] - .05, campana((2093,), .5, (.6,)), .05)
m.pon(DZ[4] - .03, campana((523.3, 784, 1046.5), 2.4, (.7, .35, .2)), .14)
tt = DZ[4] + .3                                                                       # la pluma escribe el renglón
while tt < DZ[4] + 1.9:
    m.pon(tt, tic(.03, 5000, 11000), .04 + rng.random() * .04, -.3 + (tt - DZ[4]) * .2); tt += rng.uniform(.03, .1)
m.pon(DZ[4] + 1.95, campana((659.3, 987.8, 1318.5), 2.4, (.7, .35, .18)), .12)
m.pon(m.dur - 2.3, golpe(48, 24, 1.4, .3), .45)

# ---------- música: Progressive House a 112 BPM (compás de 2.143 s, el primero en 0.162 s de la pista) ----------
# Medido: intro grave 0-17 s, cuerpo 17-47, un respiro sin bajo en 47.3-51.6, la subida en 51.59, bajón 60-69, cuerpo
# 69-94, cola tranquila desde 103. Se arma para que la subida caiga EXACTO en el corte a la red («Ahora, la red neuronal») y
# el respiro quede bajo «te devuelve… la misma curva»: se repiten cinco compases del cuerpo (empalme en compás). Al final, en
# la pausa antes de «Un número que nació en un banco», se salta a la cola tranquila, también en compás. La pista es de energía
# alta: va ~11 dB bajo la voz (−28 LUFS) y la cola, que es más callada, un poco más arriba.
BAR, B0, DROP = 60 / 112 * 4, .162, .162 + 24 * 60 / 112 * 4
OFF2 = CORTE - DROP                          # video = pista + OFF2 en el tramo 2
OFF1 = OFF2 - 5 * BAR                        # tramo 1: cinco compases antes
V1 = OFF1 + (B0 + 22 * BAR)                  # fin del tramo 1: el compás 22 (donde empezaría el respiro)
V3 = OFF2 + (B0 + 37 * BAR)                  # el compás 37 (en la pausa antes de «Un número»): a la cola
COLA = B0 + 48 * BAR
N_CUE, N_COLA = -28.0, -26.0
m.musica([("k06_e", -OFF1, 0, V1 + .02, .02, .03)], nivel=N_CUE)
m.musica([("k06_e", V1 - OFF2 - .01, V1 - .01, V3 + .02, .03, .03)], nivel=N_CUE)
m.musica([("k06_e", COLA - .01, V3 - .01, m.dur, .03, 2.8)], nivel=N_COLA)
print(f"música: inicio en pista {-OFF1:.3f}, empalme {V1:.2f}, subida {CORTE:.2f}, cola desde {V3:.2f}")
m.fx *= .75
n_ = int(1.4 * SR); m.fx[-n_:] *= (np.linspace(1, 0, n_) ** 1.6)[:, None]
m.cierra()
