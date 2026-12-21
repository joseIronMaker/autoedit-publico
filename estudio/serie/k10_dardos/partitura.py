import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from kit_sonido import *

# Cada pausa entra ANTES de la primera palabra de su frase, en el silencio más cercano.
PAUSAS = {"dibuja un": .3, "la parte que cayó": .45, "multiplica por": .45, "con mil": .8, "con un millón": 1.0,
          "acabas de": .5, "se llama método": .25, "y hoy entrena": .45, "así que en cada": .3, "el azar bien": .9}
m = Mezcla("k10_dardos", pausas=PAUSAS, cola=3.2).exporta_tiempos()
T = m.T
if "--tiempos" in sys.argv:
    for w in m.W:
        print(f"{w['w']}@{w['s']:.2f}", end=" ")
    print("\nDUR", m.dur)
    raise SystemExit

import math

# ---------- lo que esta pieza necesita y el kit no trae ----------
def fade(x, a=.005, b=.03):
    x = x.copy(); na, nb = int(a * SR), int(b * SR)
    if na: x[:na] *= np.linspace(0, 1, na)
    if nb: x[-nb:] *= np.linspace(1, 0, nb)
    return x

def clavado(k=1.0):
    """Un dardo que se clava en corcho: golpe sordo de madera, astilla de punta y el temblor de las aletas."""
    n = int(.42 * SR); t = np.arange(n) / SR
    cuerpo = np.sin(2 * np.pi * (165 + 60 * np.exp(-t * 60)) * t) * np.exp(-t * 38)
    punta = banda(ruido(n), 900, 4200) * np.exp(-t * 170)
    aleta = np.sin(2 * np.pi * 92 * t) * np.sin(2 * np.pi * 9 * t) * np.exp(-t * 9) * .12   # el dardo vibra clavado
    return (cuerpo * .9 + punta * .55 * k + aleta) * k

def silbido(dur=.34):
    """El dardo cortando el aire: un soplo corto que sube y se cierra al clavarse."""
    n = int(dur * SR); x = np.linspace(0, 1, n)
    e = x ** 1.8 * (1 - x ** 10)
    return banda(ruido(n), 1500, 6500) * e * .5

def arranque():
    """Sacar los dardos del corcho: chirrido corto y un toc hueco."""
    a = fade(banda(ruido(int(.09 * SR)), 2200, 6000) * np.linspace(.3, 1, int(.09 * SR)), .004, .03)
    y = np.zeros(int(.2 * SR)); y[:len(a)] += a * .5; b = toc(380); y[int(.07 * SR):int(.07 * SR) + len(b)] += b * .5
    return y

def gis(dur, dens=34):
    """Gis sobre corcho: rascado granulado."""
    n = int(dur * SR); y = banda(ruido(n), 1400, 7000) * .25
    env = np.zeros(n); tt = 0.0
    while tt < dur:
        i = int(tt * SR); L = int(rng.uniform(.012, .04) * SR); env[i:i + L] += rng.uniform(.4, 1)
        tt += 1 / dens * rng.uniform(.5, 1.5)
    env = np.convolve(env, np.ones(int(.004 * SR)) / int(.004 * SR), "same")
    return fade(y * np.minimum(env, 1.4), .02, .06)

def metal(f=2400):
    """Un clic metálico: la aguja del compás que pica el corcho."""
    a = tic(.02, 3500, 9000); b = campana((f, f * 1.51), .35, (.4, .2))
    y = np.zeros(max(len(a), len(b))); y[:len(a)] += a; y[:len(b)] += b * .25
    return y

def clac(f=900):
    """Contador mecánico: la rueda de dígitos cae en su lugar."""
    y = toc(f) * .6; a = tic(.018, 2500, 7000); y[:len(a)] += a * .7
    return y

def tecla(f=1):
    """Una tecla de máquina de escribir: el tipo pega en el rodillo."""
    a = tic(.025, 1800 * f, 6500); b = toc(rng.uniform(260, 330))
    y = np.zeros(len(b)); y[:len(a)] += a * .9; y += b * .45
    return y

def retorno():
    """El carro que regresa: trinquete rápido y tope."""
    y = np.zeros(int(.32 * SR))
    for k in range(9):
        s = tic(.012, 3000, 8000) * (.35 + .05 * k); i = int(k * .022 * SR); y[i:i + len(s)] += s
    s = toc(210) * .8; i = int(.22 * SR); y[i:i + len(s)] += s[: len(y) - i]
    return y

def rodar(dur, w0, w1):
    """La bola rodando en la pista: ruido con un traqueteo que frena con la velocidad."""
    n = int(dur * SR); x = np.arange(n) / SR
    w = np.linspace(w0, w1, n); fase = np.cumsum(w * 37 / (2 * np.pi)) / SR   # casillas por segundo
    trq = .55 + .45 * np.sin(2 * np.pi * fase) ** 8
    return fade(banda(ruido(n), 500, 3800) * trq * (w / max(w0, 1e-3)) ** .7 * .4, .1, .2)

def blip(f, dur=.08):
    t = np.arange(int(dur * SR)) / SR
    return np.sin(2 * np.pi * f * t) * np.exp(-t * 45) * np.minimum(t / .003, 1)

smooth = lambda x: (lambda k: k * k * (3 - 2 * k))(min(1, max(0, x)))
prog = lambda x, a, b: min(1, max(0, (x - a) / max(b - a, 1e-6)))
s = lambda f, d=0: T(f, d).s
e = lambda f, d=0: T(f, d).e

# ---------- los tiempos, con los mismos nombres que Pieza.tsx ----------
q = dict(solo=s("solo tirando"), dibuja=s("dibuja"), cuadE=e("un cuadrado"), adentro=s("y adentro"), cuarto=s("un cuarto"),
         queva=s("que va"), otraE=e("a la otra"), ahora=s("ahora tira"), tira=s("tira dardos"), algunos=s("algunos caen"),
         dentro=s("dentro del círculo"), otros=s("otros fuera"), fueraE=e("otros fuera"), cuenta=s("cuenta"), laparte=s("la parte que cayó"),
         parte2=s("la parte del cuadrado"), cuad3=s("cuadrado que ocupa"), ocupa=s("que ocupa el círculo"), piE=s("pi entre cuatro"),
         multi=s("multiplica por cuatro"), multiE=e("multiplica por cuatro"), con10=s("con diez"), tres2=s("tres punto dos"), dosE=e("tres punto dos"),
         conmil=s("con mil"), tres14=s("tres punto uno cuatro"), tres14E=e("tres punto uno cuatro"), conmillon=s("con un millón"),
         tres141=s("tres punto uno cuatro uno"), sigue=s("se sigue afinando"), afinE=e("se sigue afinando"), acabas=s("acabas"),
         curva=s("bajo una curva"), curvaE=e("bajo una curva"), integral=s("una integral"), sinhacer=s("sin hacer"), puro=s("con puro azar"),
         puroE=e("con puro azar"), sellama=s("se llama"), metodo=s("método de"), casino=s("como el casino"), casinoE=e("como el casino"),
         nacio=s("nació"), fisicos=s("unos físicos"), integrales=s("integrales que"), nadie=s("nadie podía"), manoE=e("a mano"),
         yhoy=s("y hoy"), error=s("el error de"), promedio=s("un promedio"), calcularlo=s("calcularlo"), eterno=s("eterno"),
         asi=s("así que"), toma=s("toma un"), punado=s("puñado"), comoE=e("como dardos"), estima=s("estima"), hacia=s("hacia dónde"),
         corrE=e("corregir"), noes=s("no es exacto"), pero=s("pero es rapidísimo"), suf=s("con suficientes"), llega=s("llega"),
         elazar=s("el azar bien"), bien=s("bien contado"), tambien=s("también sabe"), medirE=e("sabe medir"))
GANCHO = [.32, 1.25, 2.15, 3.1, 3.48, 3.82, 4.12]
SACA = 4.92
tiro = lambda k: q["tira"] + .12 + k * .47
CUENTA0, PASO_CUENTA = q["cuenta"] + .02, .12
RA0, RA1 = q["dosE"] + .08, q["conmil"] + .2
RB0, RB1 = q["tres14E"] + .1, q["tres141"] - .06
FINALES = [q["elazar"] + .35, q["bien"] + .25, q["tambien"] + .1]
FINAL = q["medirE"] + .12

def azar(seed):
    st = [seed & 0xFFFFFFFF]
    def r():
        st[0] = (st[0] + 0x6D2B79F5) & 0xFFFFFFFF; t = st[0]
        t = ((t ^ (t >> 15)) * (t | 1)) & 0xFFFFFFFF
        t ^= (t + (((t ^ (t >> 7)) * (t | 61)) & 0xFFFFFFFF)) & 0xFFFFFFFF
        return ((t ^ (t >> 14)) & 0xFFFFFFFF) / 4294967296
    return r
r_ = azar(112); ADENTRO = []
for _ in range(10):
    x_, y_ = r_(), r_(); ADENTRO.append(x_ * x_ + y_ * y_ < 1)
assert sum(ADENTRO) == 8, ADENTRO                       # los mismos 8 de 10 que cuenta la animación

def tLlega(n):
    a, b, n0, f = (RA0, RA1, 10, 100) if n <= 1000 else (RB0, RB1, 1000, 1000)
    obj = math.log(n / n0) / math.log(f); lo, hi = 0.0, 1.0
    for _ in range(22):
        mid = (lo + hi) / 2
        if smooth(mid) < obj: lo = mid
        else: hi = mid
    return a + (b - a) * (lo + hi) / 2

def tiro_dardo(L, vuelo, g=1.0, pan=0.0, k=1.0):
    m.pon(L - vuelo, silbido(vuelo + .02), .22 * g, pan)
    m.pon(L - .004, clavado(k), .62 * g, pan)

# ---------- 1. el gancho: siete dardos, y se arrancan ----------
for i, L in enumerate(GANCHO):
    tiro_dardo(L, .52 if i == 0 else .36, 1.0 - .04 * i, -.35 + .12 * i)
m.pon(GANCHO[0], golpe(70, 36, .35, .2), .3)
for k in range(7):
    m.pon(SACA + k * .03, arranque(), .32, -.3 + .1 * k)
m.pon(SACA + .02, soplo(.4, 1800, 7000, .3), .14)          # el gis se borra

# ---------- 2. el gis y el compás ----------
d0, d1 = q["dibuja"] + .02, q["cuadE"] + .05
m.pon(d0, gis(d1 - d0), .28, -.2)
for j in range(1, 4): m.pon(d0 + (d1 - d0) * j / 4, tic(.02, 2000, 6000), .12, -.2)   # las esquinas
m.pon(q["cuarto"] + .08, metal(2600), .3, -.4)             # la aguja se clava en la esquina
m.pon(q["cuarto"] + .1, trazo(q["queva"] - q["cuarto"] - .1, 300, 420), .06)          # el compás se abre
a0, a1 = q["queva"] + .05, q["otraE"] - .05
m.pon(a0, gis(a1 - a0, 40), .26, .2)
m.pon(a0, trazo(a1 - a0, 500, 760), .05, .2)
m.pon(q["otraE"] + .12, metal(3000), .16, .3)
m.pon(q["otraE"] + .1, soplo(.7, 200, 1500, .4), .1)

# ---------- 3. los diez dardos, adentro y afuera, y la cuenta ----------
m.pon(q["ahora"] - .2, soplo(.9, 160, 1200, .5), .12)
for k in range(10):
    tiro_dardo(tiro(k), .34, .7, -.5 + .1 * k, .9)
m.pon(q["algunos"] - .15, soplo(.8, 140, 1100, .5), .1)
for j in range(8): m.pon(q["dentro"] - .15 + j * .11, blip(880 + 40 * j), .05, -.3 + .08 * j)
for j in range(2): m.pon(q["otros"] - .05 + j * .14, blip(520 - 40 * j), .06, .4)
for k in range(10):
    m.pon(CUENTA0 + k * PASO_CUENTA, clac(1050 if ADENTRO[k] else 700), .42, -.25)
for j in range(8): m.pon(q["laparte"] + .05 + j * .1, blip(990 + 30 * j), .04)
m.pon(q["parte2"], polvo(.5), .14)                         # el cuadrado se enciende
m.pon(q["cuad3"] - .2, trazo(q["piE"] - q["cuad3"] + .1, 220, 440), .14)   # el área barre
m.pon(q["piE"] - .05, campana((659.3, 987.8), 1.2, (.5, .25)), .08)

# ---------- 4. por cuatro, y los primeros resultados ----------
m.pon(q["piE"] + .1, soplo(1.5, 120, 1000, .5), .16)       # la cámara se aleja
for j in range(3):
    t0_ = q["multi"] - .05 + j * .42
    m.pon(t0_, soplo(.62, 400, 2600, .55), .12, -.4 + .4 * j); m.pon(t0_ + .6, toc(640 + 60 * j), .22, -.4 + .4 * j)
m.pon(q["multi"] + .55, campana((523.3, 784), 1.4, (.5, .25)), .1)
m.pon(q["con10"] - .05, soplo(.8, 400, 2600, .4), .1)
for k in range(10): m.pon(q["con10"] + .15 + k * .08, tic(.016, 3500, 8000), .07, -.4 + .08 * k)
m.pon(q["tres2"] - .1, clac(1200), .26)                    # el número salta; sin golpe: cae sobre «tres»

# ---------- 5. las lluvias: mil y un millón ----------
for n in range(11, 1001):                                  # uno por dardo, del 11 al 1000
    L = tLlega(n)
    m.pon(L, toc(rng.uniform(260, 520)) * rng.uniform(.4, 1), .018 + .01 * rng.random(), rng.uniform(-.8, .8))
    if n % 3 == 0: m.pon(L - .03, tic(.02, 2500, 7000), .012, rng.uniform(-.8, .8))
m.pon(RA1, clac(1250), .38); m.pon(RA1, golpe(60, 32, .3, .1), .2)
# Un millón: el granizo crece con la cantidad de dardos por segundo (n = 1000 · 1000^smooth).
nB = int((RB1 - RB0 + .5) * SR); tt = RB0 + np.arange(nB) / SR
kk = np.clip((tt - RB0) / (RB1 - RB0), 0, 1); ds = 6 * kk * (1 - kk) / (RB1 - RB0)
tasa = 1000 * 1000 ** (kk * kk * (3 - 2 * kk)) * math.log(1000) * ds
env = np.clip(np.log10(np.maximum(tasa, 1)) / 6.4, 0, 1) ** 1.5
lluviaB = (banda(ruido(nB), 700, 5200) * .5 + lluvia(nB / SR, 900) * 2.2) * env
m.pon(RB0, fade(lluviaB, .05, .25), .07)
m.pon(RB1, clac(1400), .22); m.pon(RB1 + .02, campana((784, 1174.7, 1568), 1.8, (.6, .3, .15)), .07)
m.pon(q["tres141"] + .15, trazo(q["afinE"] - q["tres141"] + .2, 300, 1200), .1)    # la gráfica se abre ×100

# ---------- 6. la integral ----------
m.pon(q["acabas"] - .35, soplo(1.0, 160, 1400, .5), .14)
m.pon(q["curva"] - .05, trazo(q["curvaE"] - q["curva"] + .15, 330, 660), .14)
tt_ = q["integral"] - .05
while tt_ < q["integral"] + .9:
    m.pon(tt_, tic(.02, 4000, 10000), .04 + .03 * rng.random(), -.2); tt_ += rng.uniform(.03, .08)
m.pon(q["sinhacer"] - .05, clac(1000), .22)
m.pon(q["sinhacer"] + .25, soplo(q["puroE"] - q["sinhacer"] - .15, 110, 900, .55), .16)   # se aleja hasta la esquina
for j in range(3): m.pon(q["puroE"] - .35 + j * .42, soplo(.6, 500, 3000, .55), .1, -.4 + .4 * j)

# ---------- 7. la ruleta (genérica) ----------
m.pon(q["sellama"] - .3, golpe(58, 30, .5, .2), .45)       # en la pausa antes de «se llama»
t0_, tc = q["metodo"] - .3, q["casino"] + .25
m.pon(t0_, rodar(tc - t0_, 7.0, max(7.0 - 3.2 * (tc - t0_), 1.2)), .32, .2)
m.pon(t0_, soplo(tc - t0_ + .6, 80, 500, .2), .14)          # la rueda que gira
for i, dt in enumerate([0, .11, .19, .25, .29]):            # la bola cae: rebota entre casillas
    m.pon(tc + dt, toc(1500 + 200 * i) * (1 - .17 * i), .3, .3)
m.pon(q["casinoE"] + .02, soplo(.5, 300, 2200, .6), .14, -.5)  # la ruleta sale a la izquierda

# ---------- 8. la ficha de Los Álamos, a máquina ----------
m.pon(q["casinoE"] + .3, soplo(.45, 600, 4000, .3), .14, .5)    # el papel entra deslizándose
R = [("LOS ÁLAMOS · 1946–1949", q["nacio"] - .05), ("S. Ulam", q["fisicos"] - .1), ("J. von Neumann", q["fisicos"] + .32),
     ("N. Metropolis", q["fisicos"] + .86), ("∫∫∫∫∫∫ f(x,y,z,u,v,w)", q["integrales"] - .05), ("dx dy dz du dv dw = ?", q["nadie"] + .05)]
DT = .043
for i, (txt, t0_) in enumerate(R):
    for k, ch in enumerate(txt):
        if ch != " ": m.pon(t0_ + k * DT, tecla(), .2 + .05 * rng.random(), -.3 + .5 * k / len(txt))
    if i + 1 < len(R): m.pon(R[i + 1][1] - .24, retorno(), .3, .2)
m.pon(q["manoE"] - .05, campana((2637, 3951), .9, (.6, .2)), .12, .4)   # el timbre de fin de renglón
m.pon(q["manoE"] + .02, retorno(), .32, .3)
m.pon(q["manoE"] + .5, soplo(.7, 300, 2600, .6), .14)

# ---------- 9. la IA: el campo de errores ----------
m.pon(q["yhoy"] - .3, golpe(52, 28, .7, .2), .45)          # en la pausa antes de «y hoy»
m.pon(q["yhoy"] - .05, polvo(1.4), .22)                    # las columnas brotan
m.pon(q["yhoy"] - .2, soplo(2.8, 90, 700, .5), .14)
m.pon(q["error"] - .1, soplo(q["calcularlo"] - q["error"] - .2, 70, 600, .45), .18)   # la cámara sube: un millón
m.pon(q["promedio"] - .2, campana((196, 293.7), 2.0, (.6, .3)), .12)
tt_ = q["calcularlo"] + .1
while tt_ < q["asi"] + .3:                                 # sumar uno por uno: un tic cada diez ejemplos
    m.pon(tt_, tic(.012, 4500, 11000), .05, .2 * math.sin(tt_ * 7)); tt_ += .04
m.pon(q["eterno"], trazo(1.0, 400, 300), .08)
m.pon(q["asi"] - .4, soplo(1.6, 140, 1200, .5), .12)
for j in range(8):
    tiro_dardo(q["punado"] + .05 + j * .24, .3, .45, -.6 + .17 * j, .7)
m.pon(q["comoE"] - .2, soplo(1.0, 400, 4000, .6), .16)      # las columnas vuelan al valle
for j in range(8): m.pon(q["estima"] - .05 + j * .03, tic(.015, 5000, 11000), .06, -.4 + .1 * j)

# ---------- 10. el valle: flechas y pasos ----------
for j in range(8): m.pon(q["estima"] - .25 + j * .07, blip(1180 + 70 * j, .1), .07, -.3 + .08 * j)
m.pon(q["hacia"], trazo(q["corrE"] - q["hacia"], 900, 600), .08)
m.pon(q["corrE"] - .5, campana((587.3, 880), 1.3, (.55, .25)), .12)
m.pon(q["noes"] - .1, trazo(.6, 300, 360), .1)
def tPaso(k):
    return q["pero"] + .02 if k <= 1 else q["pero"] + .3 + (k - 2) * ((q["llega"] - .02) - (q["pero"] + .3)) / (34 - 2)
for k in range(1, 35):
    m.pon(tPaso(k), blip(700 + 22 * k, .05), .09 - .0015 * k, -.5 + k / 34)
m.pon(q["llega"] - .1, campana((392, 587.3, 784), 2.0, (.7, .35, .18)), .08)

# ---------- 11. el renglón y el último dardo ----------
m.pon(q["llega"] + .7, soplo(.9, 160, 1400, .5), .12)       # vuelve el tablero
m.pon(q["elazar"] - .3, golpe(50, 26, .9, .2), .4)          # en la pausa antes de «el azar»
tt_ = q["elazar"] - .2
while tt_ < q["bien"] + .5:
    m.pon(tt_, tic(.03, 5000, 11000), .04 + rng.random() * .04, -.3 + (tt_ - q["elazar"]) * .2); tt_ += rng.uniform(.03, .1)
for j, L in enumerate(FINALES):
    tiro_dardo(L, .3, .6, (-.4, .4, -.2)[j], .8)
tiro_dardo(FINAL, .32, 1.0, 0, 1.1)
m.pon(FINAL, golpe(56, 28, 1.2, .3), .55)
m.pon(FINAL + .02, campana((523.3, 784, 1046.5), 2.6, (.8, .4, .2)), .2)

# La música: el tramo que termina justo donde la pista cae a su cola (101.65 s) cae en el último dardo.
m.musica([("k10_dardos", 101.65 - FINAL, 0, m.dur, .03, 2.6)], nivel=-26.5)
n_ = int(1.4 * SR); m.fx[-n_:] *= (np.linspace(1, 0, n_) ** 1.6)[:, None]
m.cierra()
