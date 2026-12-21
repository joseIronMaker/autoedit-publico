import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from kit_sonido import *

# Cada pausa entra ANTES de la primera palabra de su frase, en el silencio más cercano.
PAUSAS = {"mira esta montaña": .25, "acércate": .35, "el pedacito": .45, "la recta que roza": .45,
          "pero tiene letra": .3, "ahora la inteligencia": .65, "cuando una ia": .5, "lo único": .3,
          "millones de pasitos": .2, "por eso una ia": .5, "es que la recta": .6}
m = Mezcla("k03_recta", pausas=PAUSAS, cola=3.2).exporta_tiempos()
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

def viento(dur, lo=110, hi=760, lfo=.13, sem=0):
    """Viento de noche en la sierra: ruido de banda con ráfagas lentas."""
    n = int(dur * SR); tt = np.arange(n) / SR
    e = .55 + .3 * np.sin(2 * np.pi * lfo * tt + sem) + .15 * np.sin(2 * np.pi * lfo * 2.7 * tt + 1 + sem)
    return fade(banda(ruido(n), lo, hi) * e, 1.5, 1.5)

def pisada(f=210):
    """Un paso en tierra: golpe sordo y un poco de grava."""
    y = toc(f) * .7; a = tic(.025, 1200, 4200); y[:len(a)] += a * .5
    return y

def tabla(f=260):
    """Madera hueca: el tablón al apoyarse o al pisarlo."""
    return cola(toc(f) * .8 + toc(f * 2.02) * .25, .6, .2)

def ping(f=1318.5):
    """La IA mide: un pulso corto, como sonar."""
    tt = np.arange(int(.5 * SR)) / SR
    return cola(np.sin(2 * np.pi * f * tt) * np.exp(-tt * 14) * np.minimum(tt / .003, 1), 1.2, .45)

def silbido(dur, f0, f1):
    """Algo que cae: tono que baja y aire."""
    n = int(dur * SR); f = np.geomspace(f0, f1, n); e = np.sin(np.linspace(0, np.pi, n)) ** .8
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * e * .35 + banda(ruido(n), 600, 5000) * e * .25

def raspa(dur):
    """Madera que se desliza sobre madera."""
    n = int(dur * SR); tt = np.arange(n) / SR
    return fade(banda(ruido(n), 250, 1600) * (.6 + .4 * np.sin(2 * np.pi * 23 * tt)) * np.sin(np.linspace(0, np.pi, n)), .02, .05)

s = lambda f_, d=0: T(f_, d).s
e = lambda f_, d=0: T(f_, d).e
recta, aprender, mira, ladera, lados = s("recta"), e("podrían aprender"), s("mira esta montaña"), s("su ladera"), e("todos lados")
acer, mas1 = s("acércate"), s("más"); mas2 = s("más", T("más").i + 1)
pedacito, rampa, sabemos, cuanto, paso, das, pend = s("el pedacito"), s("rampa"), s("y de una rampa"), s("cuánto sube"), s("paso"), e("que das"), s("su pendiente")
roza, esa, llama, derW = s("la recta que roza"), s("y esa pendiente"), s("se llama derivada"), s("derivada")
tedice, abajo, pero, larecta = s("te dice"), s("abajo"), s("pero tiene letra"), s("la recta solo dice")
sile, manda, vacio = s("si le crees"), s("te manda al vacío"), e("al vacío")
ahora, cuando, error, noche = s("ahora la inteligencia"), s("cuando una ia"), s("error"), s("de noche")
unico = s("lo único"); der2 = s("derivada", T("lo único").i); hacia2 = s("hacia dónde baja")
paso1 = s("paso", T("así que da").i); uno = s("uno chiquito"); medir = s("medir")
paso2 = s("paso", T("otro paso").i); otro2 = s("otro", T("otro paso").i + 2)
millones, valle = s("millones de pasitos"), e("del valle")
poreso = s("por eso una ia"); pasitos2 = s("a pasitos", T("por eso").i); lentaE = e("sea lenta")
esque = s("es que la recta"); solo3 = s("solo dice", T("es que la recta").i); cerca3 = s("de cerca", T("es que la recta").i)

# La misma física que Pieza.tsx: la montaña de error y el descenso con paso 0.05 × derivada.
EM, EA = -.8, 1.75
def E(x):
    sg = .8 if x < EM else 1.15
    u = (x - EM) / sg; return .1 + EA * (1 - math.exp(-u * u))
def der(fn, x): return (fn(x + 1e-6) - fn(x - 1e-6)) / 2e-6
RUTA = [.6]
while abs(RUTA[-1] - EM) > 1e-3 and len(RUTA) < 400: RUTA.append(RUTA[-1] - .05 * der(E, RUTA[-1]))
SALTOS_IA = [paso1 - .05, paso2 - .05, otro2 - .02]
tt, d_ = millones - .05, .36
while len(SALTOS_IA) < len(RUTA) - 1: SALTOS_IA.append(tt); tt += d_; d_ *= .853
SALTOS_T = [5.72, 6.28, 6.84, 7.4, 7.96]
def aterriza(ts, i, dmax):
    nxt = ts[i + 1] if i + 1 < len(ts) else ts[i] + 9
    return ts[i] + min(dmax, (nxt - ts[i]) * .78)

# ---------- 1. el arranque: la cámara se mete ×1000 en una curva y queda una recta ----------
m.pon(0, golpe(58, 30, .8, .25), .5)
m.pon(0, soplo(3.2, 250, 5200, .8), .12)
m.pon(.02, trazo(3.1, 180, 1400), .07)
for k in range(18):                                      # la lupa que cuenta: ×10, ×100, ×1000
    t_ = 3.12 * (1 - (1 - (k + 1) / 19) ** .5)
    m.pon(t_, tic(.014, 3000 + k * 220, 7000 + k * 300), .03 + .002 * k, .3)
m.pon(recta - .05, tabla(330), .45)                       # el tablón cae en la recta
m.pon(recta - .02, campana((659.3, 987.8), 1.6, (.6, .3)), .14)
m.pon(3.7, trazo(1.5, 1200, 300), .045)
m.pon(3.72, soplo(1.5, 200, 2600, .3), .08)
for i, t_ in enumerate(SALTOS_T):                         # cinco pasitos hacia abajo, cada uno más grave
    m.pon(t_, tic(.02, 2500, 6000), .12, -.2)
    m.pon(aterriza(SALTOS_T, i, .34), toc(880 - 70 * i), .17, -.25 + .08 * i)
    m.pon(aterriza(SALTOS_T, i, .34) + .06, tic(.012, 5000, 11000), .06)

# ---------- 2. la cordillera: la noche aparece ----------
m.pon(aprender - .05, golpe(44, 22, 1.5, .2), .55)
m.pon(aprender - .1, soplo(2.6, 80, 900, .35), .3)
m.pon(aprender + .3, campana((523.3, 784), 2.4, (.5, .25)), .07)
DESPUES = [(aprender, viento(m.dur - aprender, sem=0), .1)]   # el viento de la sierra, todo el video (no se agacha)
for k in range(8):                                        # sube por la ladera: pasos
    m.pon(ladera + k * .33, pisada(200 + 15 * (k % 3)), .2, -.3 + k * .06)
m.pon(ladera, campana((1318.5, 1975.5), 2.2, (.3, .15)), .05)  # el brillo de la luna sobre la cresta
m.pon(lados + .25, tabla(250), .4)                         # apoya el tablón en su punto

# ---------- 3. acércate, más, más ----------
for t_, g in ((acer, .3), (mas1, .32), (mas2, .36)):
    m.pon(t_ - .1, soplo(.8, 300, 5500, .25), g * .42)
    m.pon(t_ - .04, trazo(.6, 400, 1300), .045)
    for k in range(6): m.pon(t_ + k * .07, tic(.012, 4000, 9000), .028, .4)
m.pon(mas2 + .4, campana((987.8, 1480), 1.8, (.4, .2)), .07)
for k in range(2):                                        # el tablón se desliza: sigue pegado
    m.pon(pedacito + .3 + k * 1.65, raspa(1.2), .09, -.3 + .3 * k)
m.pon(21.2, golpe(80, 44, .3, .35), .26)                   # tras «rampa.», antes de «y de una rampa»

# ---------- 4. el escalón y la pendiente ----------
m.pon(sabemos - .2, soplo(1.4, 200, 2000, .5), .06)
m.pon(paso - .15, tic(.02, 2400, 6000), .14)
m.pon(paso + .36, tabla(300), .42)                         # el paso cae en la rampa
m.pon(paso - .1, trazo(.5, 420, 520), .08)
m.pon(das - .15, trazo(.5, 500, 1000), .12)                # sube 47 cm
m.pon(das + .2, toc(1250), .2, .3)
m.pon(pend, campana((784, 1174.7), 1.8, (.6, .3)), .16)

# ---------- 5. la recta que roza: se aleja, se mece y se asienta ----------
m.pon(roza - .3, soplo(2.4, 120, 1800, .6), .11)
m.pon(roza - .25, trazo(2.2, 1300, 300), .04)
for k in range(6):
    m.pon(roza + .2 + k * .42, toc(190 + 10 * (k % 2)), .15 * math.exp(-k * .55), -.2 + .4 * (k % 2))
m.pon(e("derivada") + .02, golpe(64, 32, .8, .3), .4)     # en la pausa, después de nombrarla
m.pon(e("derivada") + .02, campana((440, 659.3, 880), 2.4, (.8, .4, .2)), .15)

# ---------- 6. donde estás parado: camina sobre la cima ----------
k = 0
while tedice + k * .33 < abajo - .2:
    m.pon(tedice + k * .33, pisada(210 + 12 * (k % 3)), .18, .2 * math.sin(k)); k += 1
m.pon(abajo - .1, trazo(.6, 900, 380), .07, .3)

# ---------- 7. letra chiquita: la recta se alarga; huecos ----------
m.pon(pero - .1, trazo(1.7, 300, 700), .05)
m.pon(pero - .1, raspa(1.7), .07)
for i, t_ in enumerate((larecta - .1, larecta + .25, larecta + .6, larecta + .95)):
    m.pon(t_, tic(.02, 2000 - 250 * i, 5000), .08, .3 - .25 * i); m.pon(t_ + .02, toc(1400 - 220 * i), .05, .3 - .25 * i)

# ---------- 8. el fantasma: le cree a la recta y cae al vacío ----------
k = 0
while sile + k * .3 < manda - .2:
    m.pon(sile + k * .3, tabla(320 + 20 * (k % 2)), .13 * (1 - k * .05), -.1 * k); k += 1
m.pon(manda - .15, silbido(1.1, 1300, 180), .09, -.4)
m.pon(manda + .97, golpe(42, 20, 1.6, .5), .45, -.4)
m.pon(manda + .99, cola(banda(ruido(int(.6 * SR)), 300, 3000) * np.exp(-np.linspace(0, 6, int(.6 * SR))), 2.2, .5), .2, -.4)

# ---------- 9. la montaña se vuelve de error; de noche ----------
m.pon(vacio + .4, trazo(3.6, 70, 52), .1)                  # un zumbido grave mientras cambia la montaña
m.pon(vacio + .4, soplo(3.8, 90, 1200, .5), .08)
m.pon(error, campana((392, 587.3), 2, (.5, .25)), .1)
m.pon(noche - .25, golpe(50, 24, .9, .1), .4)
DESPUES.append((noche - .2, viento(13.5, 90, 520, .21, 2), .14))   # la niebla: más viento en lo oscuro

# ---------- 10. la derivada, los pasos, medir otra vez ----------
m.pon(der2 - .05, ping(1318.5), .12)
m.pon(der2 + .02, campana((987.8, 1480), 1.4, (.4, .2)), .08)
m.pon(hacia2, trazo(.6, 800, 400), .05, -.3)
for t_ in (medir, paso2 + .42, otro2 + .4): m.pon(t_ - .05, ping(1318.5), .11)
for i, t_ in enumerate(SALTOS_IA):
    lleg = aterriza(SALTOS_IA, i, .3)
    if i < 3:
        m.pon(t_, tic(.02, 2400, 6000), .09, -.1 * i); m.pon(lleg, pisada(260 - 10 * i), .22, -.1 * i)
    else:
        g = .09 * (1 - (i - 3) / (len(SALTOS_IA) - 3)) + .02
        m.pon(lleg, toc(1100 + 6 * i + rng.uniform(-40, 40)), g, rng.uniform(-.5, .5))
        if i % 3 == 0: m.pon(t_, tic(.012, 4000, 10000), g * .5, rng.uniform(-.6, .6))
m.pon(millones - .1, soplo(2.8, 120, 1500, .7), .07)
m.pon(valle + .05, golpe(60, 34, .6, .2), .32)
m.pon(valle + .05, campana((523.3, 784, 1046.5), 2.6, (.6, .3, .15)), .12)

# ---------- 11. el paso gigante ----------
m.pon(poreso + .05, trazo(.8, 600, 1400), .05)
m.pon(poreso + .5, soplo(1.4, 200, 3800, .5), .1, .4)
m.pon(pasitos2 + .6, golpe(52, 26, 1.0, .4), .42, -.5)      # aterriza justo después de «pasitos.»
m.pon(pasitos2 + .62, tic(.02, 2000, 5000), .1, -.5)
m.pon(pasitos2 + .66, toc(120), .24, -.5)

# ---------- 12. el renglón ----------
m.pon(esque - .4, soplo(2.2, 100, 1200, .6), .08)
tt = esque + .05
while tt < solo3 + .7:
    m.pon(tt, tic(.03, 5000, 11000), .02 + rng.random() * .025, -.3 + (tt - esque) * .2); tt += rng.uniform(.03, .1)
m.pon(cerca3 - .2, campana((659.3, 987.8, 1318.5), 2.6, (.7, .35, .18)), .1)
m.pon(m.dur - 2.5, golpe(48, 24, 1.4, .3), .5)

MUSICA = RAIZ / "serie" / "musica" / "k03_recta.mp3"
if MUSICA.exists():
    # Hasta «de noche» corre desde el inicio (su pausa de 18-21 s cae justo en la rampa vista de cerca); se corta en seco
    # cuando todo se apaga y vuelve con la primera medición de la IA, en la parte brillante de la pista (79.6 s en adelante).
    m.musica([("k03_recta", 0, 0, noche - .2, .02, .08),
              ("k03_recta", 79.6, der2 - .05, m.dur, .35, 2.7)])
else:
    print("AVISO: sin música (todavía no existe musica/k03_recta.mp3)")
# El foley se agacha 3.5 dB mientras hay voz (solo el foley: la música va constante); los golpes de la pausa quedan enteros.
env = np.ones(m.N)
for w in m.W:
    a, b = int((w['s'] - .03) * SR), int((w['e'] - .04) * SR)
    env[max(0, a):min(m.N, b)] = .67
k_ = int(.07 * SR); cs = np.concatenate([[0], np.cumsum(env)])
env = np.clip((cs[np.minimum(np.arange(m.N) + k_ // 2, m.N)] - cs[np.maximum(np.arange(m.N) - k_ // 2, 0)]) / k_, .67, 1)
m.fx *= env[:, None]
for t_, snd, g in DESPUES: m.pon(t_, snd, g)
n_ = int(1.4 * SR); m.fx[-n_:] *= (np.linspace(1, 0, n_) ** 1.6)[:, None]
m.cierra()
