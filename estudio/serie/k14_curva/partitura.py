import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from kit_sonido import *

# Cada pausa entra ANTES de la primera palabra de su frase, en el silencio más cercano.
PAUSAS = {"salía de unas": .3, "divide una ciudad": .45, "nadie dice": .3, "los contagios nuevos": .25, "tres reglas": .35,
          "lo dejas": .5, "y aplanarla": .45, "no se trata": .3, "el modelo": .45, "no se puede": .35,
          "pero sí cómo": .2, "esa curva no": .5}
m = Mezcla("k14_curva", pausas=PAUSAS, cola=3.2).exporta_tiempos()
T = m.T
if "--tiempos" in sys.argv:
    for w in m.W:
        print(f"{w['w']}@{w['s']:.2f}", end=" ")
    print("\nDUR", m.dur)
    raise SystemExit

# ---------- los mismos tiempos que Pieza.tsx ----------
s = lambda f, d=0: T(f, d).s
e = lambda f, d=0: T(f, d).e
q = dict(
    apl=s("aplanar"), curva1=e("hay que aplanar la curva"), casi=s("casi nadie"), curva2=e("de dónde salía esa curva"),
    salia=s("salía de unas"), ecs=s("ecuaciones de hace"), divide=s("divide una ciudad"), grupos=s("tres grupos"),
    gS=s("los que se pueden contagiar"), gI=s("los enfermos y"), gR=s("los que ya se recuperaron"), gRe=e("ya se recuperaron"),
    nadie=s("nadie dice"), manana=e("mañana"), solo=s("solo hay reglas"), cambia=s("cómo cambia cada"),
    contag=s("contagios nuevos"), encu=s("cuántos encuentros"), sanosE=e("entre sanos y enfermos"),
    ycada=s("y cada día"), parte=s("una parte de los enfermos"), tres=s("tres reglas de cambio"), enred=s("enredadas"),
    sistema=s("un sistema de ecuaciones"), dejas=s("lo dejas correr"), disparan=s("se disparan"), menos=e("un sano menos"),
    agotanE=e("se agotan"), pico=s("su pico"), bajaE=e("y baja"), aplanarla=s("y aplanarla"), gente=s("la gente se encuentra"),
    regla=s("la regla cambia"), estiraE=e("se estira"), notrata=s("no se trata"), sino=s("sino de que"), todos=s("todos a la vez"),
    camas=s("las camas"), camasE=e("las camas"), modelo=s("el modelo lo publicaron"), kerm=s("kermack"), mck=s("mckendrick"),
    anio=s("mil novecientos veintisiete"), finos=s("los de verdad"), corazon=s("pero el corazón"), mismo=e("es el mismo"),
    predecir=s("no se puede predecir"), ciudad=s("pero sí cómo cambia"), entera=e("una ciudad entera"),
    esa=s("esa curva no era"), dibujoE=e("un dibujo"), era=s("era una ecuación"), fin=m.W[-1]["e"],
)
Q = type("Q", (), q)
FPS, N, GAMMA, BETA, BETA_PLANA, DIAS, PASO = 30, 1000, .1, .3, .16, 220, .05
TAU_G, AVANCE, TAU_FIN = 30, 3.5, 95

clamp = lambda x, a=0., b=1.: min(b, max(a, x))
prog = lambda t, a, b: clamp((t - a) / (b - a))
def ioc(x):
    k = clamp(x); return 4 * k ** 3 if k < .5 else 1 - (-2 * k + 2) ** 3 / 2
lerp = lambda a, b, u: a + (b - a) * u

def tramo(t, K):
    if t <= K[0][0]: return K[0][1]
    if t >= K[-1][0]: return K[-1][1]
    i = 0
    while t > K[i + 1][0]: i += 1
    d = lambda j: (K[j + 1][1] - K[j][1]) / (K[j + 1][0] - K[j][0])
    def mm(j):
        if j == 0 or j == len(K) - 1: return 0
        a, b = d(j - 1), d(j)
        return 0 if a * b <= 0 else 2 / (1 / a + 1 / b)
    h = K[i + 1][0] - K[i][0]; u = (t - K[i][0]) / h; m0, m1, y0, y1 = mm(i) * h, mm(i + 1) * h, K[i][1], K[i + 1][1]
    return (2 * u**3 - 3 * u**2 + 1) * y0 + (u**3 - 2 * u**2 + u) * m0 + (-2 * u**3 + 3 * u**2) * y1 + (u**3 - u**2) * m1

def integra(beta, h=PASO):
    n = int((DIAS + 40) / h) + 2; S = np.zeros(n); I = np.zeros(n); R = np.zeros(n)
    s_, i_, r_ = 1 - 1 / N, 1 / N, 0.
    for k in range(n):
        S[k], I[k], R[k] = s_, i_, r_
        fS = lambda a, b: -beta * a * b; fI = lambda a, b: beta * a * b - GAMMA * b
        a1, b1 = fS(s_, i_), fI(s_, i_)
        a2, b2 = fS(s_ + h / 2 * a1, i_ + h / 2 * b1), fI(s_ + h / 2 * a1, i_ + h / 2 * b1)
        a3, b3 = fS(s_ + h / 2 * a2, i_ + h / 2 * b2), fI(s_ + h / 2 * a2, i_ + h / 2 * b2)
        a4, b4 = fS(s_ + h * a3, i_ + h * b3), fI(s_ + h * a3, i_ + h * b3)
        c1, c2, c3, c4 = GAMMA * i_, GAMMA * (i_ + h / 2 * b1), GAMMA * (i_ + h / 2 * b2), GAMMA * (i_ + h * b3)
        s_ += h / 6 * (a1 + 2 * a2 + 2 * a3 + a4); i_ += h / 6 * (b1 + 2 * b2 + 2 * b3 + b4); r_ += h / 6 * (c1 + 2 * c2 + 2 * c3 + c4)
    return dict(S=S, I=I, R=R, h=h, pico=int(I.argmax()) * h)
def en(c, tau):
    x = clamp(tau, 0, DIAS + 35) / c["h"]; k = int(x); u = x - k
    return {z: lerp(c[z][k], c[z][k + 1], u) for z in "SIR"}
normal, plana = integra(BETA), integra(BETA_PLANA)
picoN, picoP = normal["pico"], plana["pico"]

def pasos(u, n):
    x = clamp(u) * n; k = int(x); f = x - k
    return min(1, (k + ioc(clamp(f / .45))) / n)
def tau_torre(t):
    if t < Q.solo + .2: return TAU_G
    if t < Q.dejas - .8: return TAU_G + AVANCE * pasos(prog(t, Q.solo + .2, Q.dejas - .8), 18)
    if t < Q.dejas + .2: return lerp(TAU_G + AVANCE, 0, ioc(prog(t, Q.dejas - .8, Q.dejas + .2)))
    return tramo(t, [[Q.dejas + .2, 0], [Q.dejas + .9, 8], [Q.disparan + .1, 25], [Q.menos, 32], [Q.agotanE, 35.6],
                     [Q.pico + .05, picoN], [Q.bajaE, 46], [Q.aplanarla - .6, 82], [Q.aplanarla - .3, 95]])

def cuentas(c, tau):
    x = en(c, tau); return round(N * (1 - x["S"])), round(N * x["R"])

# ---------- sonidos propios ----------
def fade(x, a=.01, b=.05):
    x = x.copy(); na, nb = int(a * SR), int(b * SR)
    if na: x[:na] *= np.linspace(0, 1, na)
    if nb: x[-nb:] *= np.linspace(1, 0, nb)
    return x

def foco(f=None):
    """Una ventana que se enciende: chispa de vidrio, muy corta."""
    f = f or rng.uniform(4600, 7000); t = np.arange(int(.05 * SR)) / SR      # arriba de la voz: no le tapa nada
    y = np.sin(2 * np.pi * f * t) * np.exp(-t * 110) * .5; z = tic(.012, 5500, 12000); y[:len(z)] += z * .6
    return y

def apaga(f=None):
    """Una ventana que pasa a recuperada: un toque suave y grave."""
    return toc(f or rng.uniform(300, 430)) * .7

def rebobina(dur, lo=1800, hi=6500):
    """Lo que corre hacia atrás: un soplo al revés con chispas que se desordenan."""
    y = soplo(dur, lo, hi, .75)[::-1].copy()
    for _ in range(int(dur * 26)):
        i = int(rng.random() * (len(y) - 4000)); z = foco() * rng.uniform(.05, .2)
        y[i:i + len(z)] += z
    return y

def enjambre(env, lo=4200, hi=11000):
    """Muchas ventanas en el aire a la vez: aire filtrado cuya fuerza sigue al número de vuelos."""
    n = len(env); return banda(ruido(n), lo, hi) * env * .6

def latido():
    """Lub-dub: dos golpes graves, el segundo más débil (como el emblema que late)."""
    a = golpe(64, 38, .32, .04); b = golpe(58, 36, .28, .03) * .6
    y = np.zeros(int(.6 * SR)); y[:len(a)] += a; i = int(.22 * SR); y[i:i + len(b)] += b
    return y

def lluvia_en(t0, t1, n, hacer, g, pan=.6):
    """Reparte n sonidos al azar entre t0 y t1 (los que caen en un mismo tramo)."""
    for _ in range(int(n)):
        m.pon(rng.uniform(t0, t1), hacer(), g * rng.uniform(.6, 1.1), rng.uniform(-pan, pan))

# ---------- 1. Gancho: la ciudad se enciende, la curva sube y al decir «aplanar» se aplana ----------
m.pon(0, golpe(58, 30, .8, .15), .42)
m.pon(0, foco(5200), .3)                                   # el paciente cero: la primera ventana
m.pon(.05, soplo(2.9, 100, 700, .15), .14)                 # la cámara se aleja de su ventana
cache = {}
def corrida(b):
    b = round(b * 400) / 400
    if b not in cache: cache[b] = integra(b, .1)
    return cache[b]
prev = None
for f in range(0, int(Q.casi * FPS)):
    t = f / FPS
    b = lerp(BETA, BETA_PLANA, ioc(prog(t, Q.apl - .1, Q.curva1 + .05)))
    tau = tramo(t, [[.12, 0], [Q.apl - .1, 92], [Q.curva1 + .15, DIAS]])
    ci, cr = cuentas(corrida(b), tau)
    if prev is not None:
        di, dr = max(0, ci - prev[0]), max(0, cr - prev[1])
        lluvia_en(t, t + 1 / FPS, min(3, di / 4 + (rng.random() < di % 4 / 4)), foco, .07)
        lluvia_en(t, t + 1 / FPS, min(2, dr / 6), apaga, .05)
    prev = (ci, cr)
m.pon(1.1, trazo(Q.apl - 1.1, 300, 760), .08)               # la pluma sube con la curva
m.pon(Q.apl - .05, trazo(Q.curva1 - Q.apl + .4, 700, 330), .09)   # ...y al bajar β, la curva se aplasta

# Rebobinar: la curva vuelve a cero mientras la voz pregunta de dónde salió.
m.pon(Q.casi + .05, rebobina(Q.curva2 - Q.casi - .1, 3000, 9000), .07, -.2)
# Las tres ecuaciones entran de lado, y el año.
for i in range(3):
    m.pon(Q.salia - .1 + i * .28, soplo(.5, 200, 1000, .3), .06, .5 - .5 * i)
    m.pon(Q.salia + .25 + i * .28, toc(520 + 70 * i), .07, .3 - .3 * i)
m.pon(Q.ecs + .6, toc(700), .05)

# ---------- 2. La ciudad se divide en tres grupos ----------
m.pon(Q.divide - .32, golpe(52, 28, .7, .2), .4)           # en la pausa, antes de «Divide»
prev = None
for f in range(int((Q.divide + .15) * FPS), int((Q.grupos + .6) * FPS) + 1):
    t = f / FPS; ci, cr = cuentas(normal, lerp(0, TAU_G, ioc(prog(t, Q.divide + .15, Q.grupos + .6))))
    if prev is not None:
        lluvia_en(t, t + 1 / FPS, min(4, max(0, ci - prev[0]) / 5), foco, .06)
        lluvia_en(t, t + 1 / FPS, min(2, max(0, cr - prev[1]) / 5), apaga, .05)
    prev = (ci, cr)
# Cada grupo vuela a su torre: salen en ola de izquierda a derecha (demora 0–0.73 s) y aterrizan 0.85 s después.
ci, cr = cuentas(normal, TAU_G)
for g, (t0, n) in enumerate([(Q.gS - .2, N - ci), (Q.gI - .12, ci - cr), (Q.gR - .12, cr)]):
    m.pon(t0 - .05, soplo(1.6, 160, 900, .45), .04 + .07 * n / 650, -.4 + .4 * g)
    m.pon(t0 - .3, trazo(.8, 140, 260), .07)                # la torre crece desde el suelo
    lluvia_en(t0 + .85, t0 + .85 + .73, min(80, n / 5), lambda: toc(rng.uniform(330, 560)), .045, .5)

# ---------- 3. Las reglas de cambio ----------
m.pon(Q.nadie - .25, toc(380), .14)                         # los techos de mañana: cajas vacías
m.pon(Q.manana - .1, campana((587.3, 880), .9, (.35, .15)), .05)
for k, x in enumerate([-.5, 0, .5]):                        # las tres flechas del cambio
    m.pon(Q.cambia + .1 + k * .12, toc(900 + 120 * k), .12, x)
# El día avanza a saltos, uno por segundo: un tic de reloj y los que cambian de grupo, en tanda.
for k in range(18):
    t = Q.solo + .2 + k * (Q.dejas - .8 - Q.solo - .2) / 18
    m.pon(t, tic(.02, 3000, 8000), .07, .55)
    a, b = cuentas(normal, tau_torre(t - .01)), cuentas(normal, tau_torre(t + .5))
    lluvia_en(t + .05, t + .45, min(6, (b[0] - a[0]) / 2), foco, .05, .3)
    lluvia_en(t + .05, t + .45, min(4, (b[1] - a[1]) / 2), apaga, .04, .3)
m.pon(Q.contag - .28, golpe(66, 36, .4, .25), .22)          # en la pausa: entran los encuentros
m.pon(Q.contag + .1, trazo(.8, 420, 900), .07, -.2)         # el arco β·S·I
m.pon(Q.contag, polvo(Q.sanosE - Q.contag + .5), .2)        # los hilos entre sanos y enfermos
m.pon(Q.ycada, trazo(.8, 520, 1000), .07, .3)               # el arco γ·I
for g in range(3):                                          # las tres reglas, una por torre
    m.pon(Q.tres + .1 + g * .3, toc(1100 + 160 * g), .12, -.5 + .5 * g)
m.pon(Q.tres - .3, golpe(60, 32, .5, .2), .3)
m.pon(Q.enred - .05, trazo(.9, 260, 520), .07)              # las líneas que las enredan

# ---------- 4. Lo dejas correr ----------
m.pon(Q.dejas - .8, rebobina(.72), .16)                     # las torres regresan al día 0
m.pon(Q.dejas - .38, golpe(48, 24, .9, .2), .45)            # en la pausa, antes de «Lo dejas»
env = np.zeros(int((Q.aplanarla + .2 - Q.dejas) * SR))
prev = None
for f in range(int((Q.dejas + .2) * FPS), int((Q.aplanarla - .25) * FPS)):
    t = f / FPS; ci, cr = cuentas(normal, tau_torre(t))
    if prev is not None:
        di, dr = abs(ci - prev[0]), abs(cr - prev[1])
        lluvia_en(t, t + 1 / FPS, min(3, di / 3), foco, .05, .4)
        lluvia_en(t, t + 1 / FPS, min(2, dr / 3), apaga, .035, .4)
        i0 = int((t - Q.dejas) * SR); env[i0:i0 + int(SR / FPS) + 1] = min(1, (di + dr) / 40)
    prev = (ci, cr)
k = int(.25 * SR); cs = np.concatenate([[0], np.cumsum(env)]); env = np.pad((cs[k:] - cs[:-k]) / k, (k // 2, k - 1 - k // 2))   # media móvil de 0.25 s
m.pon(Q.dejas, enjambre(env), .1)
m.pon(Q.dejas + .2, trazo(Q.aplanarla - .6 - Q.dejas - .2, 260, 620), .06, -.2)   # la pluma de la curva
m.pon(Q.pico + .05, campana((784, 1174.7), 1.2, (.4, .18)), .07)                  # el pico: S llega a γ/β

# ---------- 5. Aplanarla ----------
m.pon(Q.aplanarla - .3, golpe(54, 28, .6, .2), .38)
m.pon(Q.aplanarla - .2, soplo(1.8, 140, 800, .3), .12)      # todos vuelven a su ventana
lluvia_en(Q.aplanarla + .6, Q.aplanarla + 1.4, 40, lambda: toc(rng.uniform(330, 560)), .04, .7)
m.pon(Q.gente, polvo(Q.notrata - Q.gente - .2), .16)        # los encuentros en la ciudad
m.pon(Q.regla - .15, trazo(Q.estiraE - Q.regla + .05, 640, 300), .09)   # β baja y la curva se aplasta
for k in range(8):                                          # los dígitos de β: 0.30 → 0.16
    m.pon(Q.regla - .1 + k * (Q.estiraE - Q.regla - .1) / 8, tic(.015, 2500, 7000), .06, .45)
m.pon(Q.notrata - .25, rebobina(.6), .08)                   # la aplanada vuelve a su día 0
m.pon(Q.notrata + .6, trazo(Q.camasE + .1 - Q.notrata - .6, 300, 520), .06, .2)
m.pon(Q.sino, trazo(Q.todos + .1 - Q.sino, 120, 240), .1)   # la línea de camas sube del suelo
m.pon(Q.todos + .1, golpe(70, 40, .35, .3), .16)            # ...y se queda ahí: 120
m.pon(Q.camas - .05, campana((523.3, 784), 1.2, (.35, .15)), .05)

# ---------- 6. Kermack y McKendrick, 1927 ----------
m.pon(Q.modelo - .32, golpe(50, 26, .8, .15), .36)
m.pon(Q.modelo - .55, rebobina(.9), .08)
m.pon(Q.kerm - .55, soplo(.8, 180, 1100, .3), .07, -.5)
m.pon(Q.mck - .3, soplo(.8, 180, 1100, .3), .07, .5)
m.pon(Q.anio - .1, toc(640), .08)

# ---------- 7. Los modelos finos y el mismo corazón ----------
for b in range(9):                                          # cada edificio con su propia curva
    t = Q.finos + .1 + b * (Q.mismo - Q.finos) / 10
    m.pon(t, trazo(1.4, 280 + 30 * b, 620 + 40 * b), .035, -.6 + .15 * b)
lluvia_en(Q.finos + .2, Q.mismo + .2, 60, foco, .04, .8)
k = 0
while True:                                                  # el emblema late cada 0.9 s
    t = Q.corazon - .05 + k * .9
    if t > Q.predecir - .45: break
    m.pon(t, latido(), .34); k += 1

# ---------- 8. Una persona no; la ciudad entera sí ----------
m.pon(Q.predecir - .28, golpe(46, 24, .8, .1), .32)
m.pon(Q.predecir - .1, soplo(1.4, 120, 900, .8), .11)       # la cámara se mete hasta una ventana
m.pon(Q.predecir + .8, campana((440, 659.3), 1.6, (.3, .12)), .05)
m.pon(Q.ciudad - .25, soplo(1.4, 120, 900, .2), .1)        # ...y se aleja: la ciudad entera
prev = None
for f in range(int((Q.ciudad + .15) * FPS), int((Q.entera + .4) * FPS)):
    t = f / FPS; ci, cr = cuentas(plana, tramo(t, [[Q.ciudad + .15, 0], [Q.entera + .4, DIAS]]))
    if prev is not None:
        lluvia_en(t, t + 1 / FPS, min(2, max(0, ci - prev[0]) / 6), foco, .04)
        lluvia_en(t, t + 1 / FPS, min(2, max(0, cr - prev[1]) / 6), apaga, .035)
    prev = (ci, cr)

# ---------- 9. El renglón ----------
m.pon(Q.esa - .38, golpe(44, 22, 1.1, .1), .42)             # en la pausa, antes de «Esa curva»
a0, a1, a2, a3 = Q.dibujoE - .2, Q.era + .35, Q.era + 1, Q.fin + .3
for x0, x1, k in [(a0, a1, 0), (a1, a2, 1), (a2, a3, 2)]:
    m.pon(x0, trazo(x1 - x0, 520 + 60 * k, 900 + 60 * k), .07)
    m.pon(x1 - .05, tic(.02, 2800, 7500), .1)
m.pon(a3 + .02, campana((523.3, 659.3, 784), 2.4, (.55, .3, .2)), .16)   # remate: la ecuación completa

# ---------- música ----------
# Intro (0–14 s de la pista) bajo el gancho; el tramo estable (64 s →) bajo la explicación, más bajo;
# y la pista desde 16.7 s para que su entrada fuerte (17.70 s) caiga justo en «Lo dejas correr».
# Su corte (53–56.5 s) cae entonces bajo «no se puede predecir», y vuelve en la pausa antes de «Esa curva».
OFS = Q.dejas - 17.70
m.musica([("k14_curva", 0, 0, 14.2, .02, .7)], nivel=-28)
m.musica([("k14_curva", 64.0, 13.7, Q.dejas - .7, .6, 1.0)], nivel=-31)
m.musica([("k14_curva", 16.7, 16.7 + OFS, m.dur, .25, 2.6)], nivel=-29.5)
import os
if os.environ.get("K14_STEMS"):                                   # para revisar niveles: voz, foley y música por separado
    d = Path(os.environ["K14_STEMS"]); np.save(d / "k14_voz.npy", m.voz[:, 0].astype(np.float32))
    np.save(d / "k14_fx.npy", (m.fx[:, 0] * 1.2).astype(np.float32)); np.save(d / "k14_mus.npy", m.mus[:, 0].astype(np.float32))
m.cierra()
