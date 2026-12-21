import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from kit_sonido import *

# Cada pausa entra ANTES de la primera palabra de su frase, en el silencio más cercano.
PAUSAS = {"recién servido": .3, "la regla qué": .3, "fíjate qué raro": .45, "una ecuación así": .35, "se llama ecuación": .3,
          "resolverla es": .3, "aquí es una": .3, "lo hermoso": .5, "con la misma idea": .45, "casi todo lo": .6}
m = Mezcla("k12_cafe", pausas=PAUSAS, cola=3.2).exporta_tiempos()
T = m.T
if "--tiempos" in sys.argv:
    for w in m.W:
        print(f"{w['w']}@{w['s']:.2f}", end=" ")
    print("\nDUR", m.dur)
    raise SystemExit

import math

# ---------- lo que esta pieza necesita y el kit no trae ----------
def fade(x, a=.01, b=.05):
    x = x.copy(); na, nb = int(a * SR), int(b * SR)
    if na: x[:na] *= np.linspace(0, 1, na)
    if nb: x[-nb:] *= np.linspace(1, 0, nb)
    return x

def gota(f0=700, f1=1900, dur=.16):
    """Algo que entra en un líquido: un «plip» que sube de tono, con salpicadura."""
    t = np.arange(int(dur * SR)) / SR
    f = f0 + (f1 - f0) * (1 - np.exp(-t * 40))
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 30)
    y += banda(ruido(len(t)), 1500, 7000) * np.exp(-t * 60) * .45
    return y

def vidrio(f=2637, dur=.9):
    """Vidrio contra cerámica: un tintineo seco con un poco de cuerpo."""
    y = campana((f, f * 2.76, f * 5.4), dur, (1, .35, .12)) * .6
    c = tic(.012, 3000, 10000); y[:len(c)] += c * .4
    return y

def siseo(env, lo=2500, hi=9000):
    """Vapor: ruido fino con la envolvente dada (una muestra por cada 1/100 s)."""
    n = int(len(env) / 100 * SR)
    e = np.interp(np.arange(n) / SR, np.arange(len(env)) / 100, env)
    return banda(ruido(n), lo, hi) * e

def tonos(t0, t1, f_de_t, g=.5):
    """Un tono continuo cuya frecuencia sigue a una función del tiempo (para que el sonido baje con la curva)."""
    n = int((t1 - t0) * SR); tt = t0 + np.arange(n) / SR
    f = np.array([f_de_t(x) for x in tt[::240]]); f = np.interp(np.arange(n), np.arange(len(f)) * 240, f)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * .6 + np.sin(4 * np.pi * np.cumsum(f) / SR) * .15
    e = np.minimum(1, np.minimum(np.arange(n) / (.08 * SR), (n - np.arange(n)) / (.25 * SR)))
    return y * e * g

s = lambda f, d=0: T(f, d).s
e = lambda f, d=0: T(f, d).e
q = dict(
    mas=s("más o menos"), isaac=s("isaac"), ley=s("y su ley"), note=s("no te dice"), tempQ=s("qué temperatura"), tenerE=e("va a tener"),
    tedice=s("te dice qué tan"), rap1=s("qué tan rápido se enfría"), recien=s("recién"), noventa=s("noventa"), cuarto=s("en un cuarto"),
    veinte=s("veinte"), pierde=s("pierde"), ya=s("ya tibio"), apenas=s("apenas"), cadavez=s("cada vez más lento"), regla=s("la regla"),
    cuanto=s("cuánto más caliente"), mucha=s("mucha diferencia"), poca=s("poca diferencia"), despacio=s("despacio"),
    fijate=s("fíjate"), noDice=s("no dice la temperatura"), dice=s("dice cómo cambia la temperatura"), segun=s("según la temperatura"),
    una=s("una ecuación así"), queDice=s("que dice cómo cambia algo"), sellama=s("se llama"), ecdifE=e("ecuación diferencial"),
    resolv=s("resolverla"), curva1=s("la curva que obedece"), regla2=s("esa regla"), cada=s("en cada instante"), instanteE=e("en cada instante"),
    aqui=s("aquí es una"), sin=s("sin llegar"), hermoso=s("lo hermoso"), noHace=s("no hace falta"), basta=s("basta"), punto=s("el punto de partida"),
    ylacurva=s("y la curva entera"), entera=s("entera"), decididaE=e("decidida"), misma=s("con la misma idea"), calcula=s("se calcula"),
    medicamento=s("medicamento"), sangreE=e("sangre"), forenses=s("los forenses"), alguienE=e("alguien"), casi=s("casi todo"), asiE=e("se escribe así"),
    noCon=s("no con lo que es"), esE=e("no con lo que es"), con=s("con cómo cambia"), fin=e("con cómo cambia"),
)
Q = type("Q", (), q)

# ---------- la misma física y el mismo reloj que Pieza.tsx ----------
K, TA, T0 = .04, 20, 90
Tex = lambda tau: TA + (T0 - TA) * math.exp(-K * tau)
def clamp(x, a=0., b=1.): return min(b, max(a, x))
def prog(x, a, b): return clamp((x - a) / max(b - a, 1e-6))
def ioc(x):
    x = clamp(x); return 4 * x ** 3 if x < .5 else 1 - (-2 * x + 2) ** 3 / 2
def lerp(a, b, k): return a + (b - a) * k
COL = 25
def tauA(t):
    a0 = 1.7; t1 = Q.recien - .45; v1 = max(0, t1 - a0) * .5
    if t < t1: return max(0, t - a0) * .5
    r0, V = Q.pierde - .05, 6
    if t < r0: return lerp(v1, 0, ioc(prog(t, t1, t1 + .7)))
    ff0, ff1 = Q.ya - .1, Q.apenas - .15
    if t < ff0: return (t - r0) * V
    vA, vB = (ff0 - r0) * V, 40
    if t < ff1: return lerp(vA, vB, ioc(prog(t, ff0, ff1)))
    f0 = Q.regla - .3
    if t < f0: return vB + (t - ff1) * V
    vC = vB + (f0 - ff1) * V
    if t < Q.mucha - .3: return lerp(vC, 12, ioc(prog(t, f0, f0 + .9)))
    if t < Q.poca - .3: return lerp(12, 0, ioc(prog(t, Q.mucha - .3, Q.mucha + .4)))
    if t < Q.dice - .6: return lerp(0, 50, ioc(prog(t, Q.poca - .3, Q.poca + .6)))
    return lerp(50, COL, ioc(prog(t, Q.dice - .6, Q.dice + .1)))
ESC0 = Q.segun - .2; ESC_W = 2 * math.pi / 1.45; ESC_F0 = math.asin((Tex(COL) - 55) / 31)
def smooth(x): x = clamp(x); return x * x * (3 - 2 * x)
def escarba(t):
    u = t - ESC0
    if u <= 0: return Tex(COL)
    amp = smooth(prog(u, 0, .35)) * (1 - smooth(prog(t, Q.una + .2, Q.una + .9)))
    return Tex(COL) + amp * (55 + 31 * math.sin(ESC_W * u + ESC_F0) - Tex(COL))
def tauDesliza(t): return max(0, t - (Q.aqui - .15)) * 26
def Tcafe(t):
    if t < Q.fijate: return Tex(tauA(t))
    if t < Q.una + .3: return escarba(t) if t > ESC0 else Tex(tauA(t))
    if t < Q.resolv: return lerp(Tex(COL), T0, ioc(prog(t, Q.ecdifE - .3, Q.resolv)))
    if t < Q.instanteE: return 40
    if t < Q.aqui - .15: return Tex(lerp(60, 0, ioc(prog(t, Q.instanteE, Q.aqui - .25))))
    if t < Q.hermoso - .6: return Tex(tauDesliza(t))
    if t < Q.misma - .3: return T0
    return TA

# ---------- 1. el termómetro entra al café ----------
AHORA0 = .55
# La voz arranca en 0 («Tu café…»): todo esto va suave, por debajo de ella (kit_escucha: competía con las primeras palabras).
m.pon(0, soplo(.6, 300, 2400, .85), .12)                       # cae desde arriba
m.pon(AHORA0 - .01, gota(520, 1500), .28)
m.pon(AHORA0 + .02, vidrio(2350, .8), .09)                     # toca el fondo de la taza
m.pon(AHORA0, golpe(90, 50, .3, .4), .16)
m.pon(AHORA0 + .1, trazo(1.2, 300, 760), .06)                   # la columna sube hasta 90
# El vapor: un siseo cuyo nivel sigue a la temperatura del café (el mismo que dibuja las plumas).
env = []
for i in range(int(m.dur * 100)):
    t = i / 100
    vis = 1.0 if t < Q.misma - .3 else 0.0
    if t > Q.sin - .25 and t < Q.hermoso - .3: vis = 0.15
    env.append(clamp((Tcafe(t) - 30) / 50) * vis * (1 if t > .1 else t * 10))
m.pon(0, siseo(np.array(env)), .035)

# ---------- 2. Newton, la pregunta tachada, la regla ----------
m.pon(Q.isaac - .1, toc(420), .2, .3)
m.pon(Q.tenerE + .05, banda(ruido(int(.3 * SR)), 900, 5000) * np.linspace(1, 0, int(.3 * SR)) ** 2, .16, .3)   # el tache, en la pausa: encima de «tener» se comía la sílaba
m.pon(Q.rap1 - .1, soplo(.8, 400, 4000, .3), .12)               # salen las flechas de calor
m.pon(Q.rap1, campana((1568, 2349), 1.2, (.5, .25)), .06)

# ---------- 3. recién servido: se rebobina, 90 y 20, y el reloj de la taza corre ----------
m.pon(Q.recien - .85, soplo(.6, 200, 2600, .85), .2)             # rebobina, en la pausa (kit_escucha: tapaba «Recién»)
m.pon(Q.recien - .8, trazo(.55, 900, 380), .08)
m.pon(Q.noventa - .1, toc(980), .26, -.3)
m.pon(Q.cuarto - .1, trazo(.9, 300, 300), .08)
m.pon(Q.veinte - .1, toc(520), .22, .3)
# Un tic por cada minuto de la taza que pasa (6 por segundo), y en el salto de «ya tibio» un soplo.
ult = int(tauA(Q.pierde - .05))
x = Q.pierde - .05
while x < Q.regla - .3:
    x += .004; n = int(tauA(x))
    if n != ult:
        if not (Q.ya - .1 < x < Q.apenas - .15): m.pon(x, tic(.012, 3500, 9000), .1 + .002 * (60 - n), -.2)
        ult = n
m.pon(Q.ya - .75, soplo(.55, 250, 3000, .5), .16)               # en la pausa antes de «Ya tibio»
m.pon(Q.pierde - .05, tonos(Q.pierde - .05, Q.regla - .3, lambda t: 120 + 3.2 * (Tex(tauA(t)) - 20)), .05)

# ---------- 4. la regla: la diferencia y la flecha ----------
m.pon(Q.regla - .3, soplo(.9, 200, 1800, .5), .14)
m.pon(Q.cuanto - .1, trazo(.6, 300, 700), .14, -.3)              # el corchete crece
m.pon(Q.mucha - .8, soplo(.5, 300, 2600, .6), .14)               # todo en las pausas: nada encima de «Mucha» ni de «Poca»
m.pon(Q.mucha - .3, golpe(80, 46, .35, .3), .25)
m.pon(Q.poca - .75, soplo(.45, 200, 1500, .5), .12)
m.pon(Q.despacio - .15, toc(560), .14, .2)

# ---------- 5. fíjate: el punto sube y baja, y deja la regla a cada temperatura ----------
m.pon(Q.fijate - .35, soplo(1.4, 90, 700, .3), .2)
m.pon(Q.noDice - .1, trazo(.6, 500, 300), .07)
m.pon(Q.dice - .6, soplo(.8, 200, 1600, .5), .12)
m.pon(Q.dice + .05, toc(900), .16)
vis_ = set(); lo = hi = Tex(COL); x = ESC0
while x < Q.una + .9:
    x += .003; v = escarba(x); lo, hi = min(lo, v), max(hi, v)
    for L in range(25, 95, 5):
        if L not in vis_ and lo - .5 <= L <= hi + .5:
            vis_.add(L); m.pon(x, toc(500 + 14 * L), .12, -.2 + .006 * L)
m.pon(ESC0, tonos(ESC0, Q.una + .5, lambda t: 150 + 4 * (escarba(t) - 20), .7), .05)

# ---------- 6. el campo, y su nombre ----------
for j in range(13):
    m.pon(Q.queDice - .2 + j * .2, tic(.02, 2500 + 200 * j, 8000), .08, -.6 + .1 * j)
m.pon(Q.sellama - .38, campana((523.3, 784, 1046.5), 2.2, (.7, .35, .18)), .14)
m.pon(Q.ecdifE - .3, soplo(1.0, 300, 2400, .6), .14)             # el punto va al punto de partida

# ---------- 7. Euler: pasos de 10, 5 y 1 minuto ----------
fases = [(10, Q.resolv + .15, Q.curva1 + .15, 6), (5, Q.curva1 + .25, Q.regla2 + .15, 12), (1, Q.regla2 + .25, Q.cada + .55, 60)]
for h, a, b, n in fases:
    for i in range(n):
        t_ = a + (b - a) * i / n
        Ti = 20 + 70 * (1 - K * h) ** i
        if h == 10: m.pon(t_, toc(380 + 10 * Ti), .3, -.3 + .1 * i)
        elif h == 5: m.pon(t_, toc(380 + 10 * Ti), .18, -.3 + .05 * i)
        else: m.pon(t_, tic(.012, 2000 + 60 * Ti, 9000), .07, -.3 + .01 * i)
m.pon(Q.cada + .2, campana((659.3, 987.8, 1318.5), 2.0, (.6, .3, .15)), .12)
m.pon(Q.instanteE, soplo(1.0, 200, 2000, .5), .14)                # el punto regresa a 90

# ---------- 8. se desliza: un tic por cada grado entero que baja (cada vez más espaciados) ----------
for n in range(89, 20, -1):
    tau = -math.log((n - 20) / 70) / K; t_ = Q.aqui - .15 + tau / 26
    if t_ < Q.sin - .3: m.pon(t_, tic(.014, 2600 + 40 * n, 9000), .08 + .0015 * n, .2)
m.pon(Q.aqui - .15, tonos(Q.aqui - .15, Q.sin - .2, lambda t: 110 + 3.5 * (Tex(tauDesliza(t)) - 20), .7), .05)
# La lupa: baja, y cada vez que la escala crece ×10 pasa otra línea (20.1, 20.01…).
m.pon(Q.sin - .8, soplo(.5, 400, 5000, .7), .16)                 # la lupa baja, antes de «sin llegar»
for k in range(3):
    m.pon(Q.sin + .3 + math.log(10) / (K * 55) * k, campana((1760 * 1.25 ** k,), .9, (1,)), .04)

# ---------- 9. lo hermoso: el futuro tapado, la regla, el punto de partida, la curva decidida ----------
m.pon(Q.hermoso - .9, soplo(.5, 200, 2200, .5), .13)              # la vuelta, antes de «Lo hermoso»
m.pon(Q.noHace - .45, soplo(.4, 120, 900, .4), .14, .4)           # el velo
m.pon(Q.basta, polvo(.8), .3)
m.pon(Q.punto, toc(880), .3, -.4)
m.pon(Q.punto + .02, campana((880, 1318.5), 1.2, (.5, .25)), .07, -.4)
m.pon(Q.ylacurva - .05, trazo(.8, 300, 1200), .16, .2)
m.pon(Q.ylacurva - .05, soplo(.9, 300, 3600, .6), .18, .3)
for i in range(3): m.pon(Q.entera + i * .22, toc(700 - 80 * i), .14, .3)

# ---------- 10. el medicamento: la mitad cada 4 h ----------
m.pon(Q.misma - .2, soplo(1.0, 120, 1000, .5), .16)
for k, t_ in enumerate([Q.misma, Q.calcula, Q.medicamento - .1, Q.medicamento + .35]):
    m.pon(t_, toc(1320 / 2 ** (k * .5)), .22, .3)
beat = 2 * math.pi / 7.5                                           # el pulso del brillo (Pieza.tsx: 7.5 rad/s)
x = Q.misma + .4
while x < Q.forenses - .6:
    m.pon(x, golpe(55, 38, .25, 0), .12); x += beat

# ---------- 11. lo forense: el reloj hacia atrás ----------
m.pon(Q.forenses - .2, soplo(.8, 150, 1200, .5), .12)
x = Q.forenses + .25; k = 0
while x < Q.alguienE - .1:
    m.pon(x, tic(.02, 3000, 8000) if k % 2 else toc(1700), .1, .4); x += .11; k += 1
m.pon(Q.forenses + .25, trazo(Q.alguienE - Q.forenses - .3, 600, 380), .07)

# ---------- 12. el renglón ----------
x = Q.casi - .1
while x < Q.asiE + .2:
    m.pon(x, tic(.03, 5000, 11000), .05 + rng.random() * .05, -.3 + (x - Q.casi) * .2); x += rng.uniform(.03, .1)
m.pon(Q.noCon - .05, toc(400), .14, -.2)
m.pon(Q.fin + .15, campana((659.3, 987.8, 1318.5), 2.6, (.7, .35, .18)), .12)   # al terminar la frase, no encima

# ---------- música: el giro baja con «fíjate qué raro», el drop cae con «se llama», el final cae antes de «con cómo cambia» ----------
# La pista va a 92 BPM (compás de 2.608 s). Su drop (62.713 s) cae en 46.15; se salta UN compás exacto (86.134 → 88.743)
# para que su golpe final (104.32 s) caiga DESPUÉS de «con cómo cambia» (kit_escucha decía que tapaba su arranque)
# y la pista se apague sola en la cola.
DROP, A, B = 62.713, 86.134, 86.134 + 2.609
o1 = DROP - 46.15; v_ab = A - o1; o2 = B - v_ab
# Entra en 1.5 s (no encima de «Tu café»). Después del drop la pista sube 3 dB y 5 dB en la banda de la voz (1–4 kHz,
# medido): ahí va 4 dB más abajo que antes del drop (kit_escucha: tapaba «y la curva entera ya está decidida»).
m.musica([("k12_cafe", o1, 0, 46.0, 1.5, .02)], nivel=-29.0)   # pista de mucha energía: 1.5 dB bajo sus hermanas
m.musica([("k12_cafe", 46.0 + o1, 46.0, v_ab + .01, .02, .01)], nivel=-33.0)
m.musica([("k12_cafe", B, v_ab, m.dur, .01, 2.2)], nivel=-33.0)
print(f"música: drop en {DROP - o1:.2f}, empalme en {v_ab:.2f}, golpe final en {104.318 - o2:.2f} (la voz acaba en {Q.fin:.2f})")
m.cierra()
