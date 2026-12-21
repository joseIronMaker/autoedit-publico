import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from kit_sonido import *

# Cada pausa entra ANTES de la primera palabra de su frase, en el silencio más cercano.
PAUSAS = {"es un azulejo": .3, "el cuadrado ganó": .3, "cada tira mide": .45, "haz el pelito": .3, "se esfuma": .35,
          "y esta cuenta entrena": .55, "para corregirse": .3, "si se equivocó mucho": .25, "el castigo crece": .25,
          "dos tiras de azulejo": .55, "eso es dos": .3}
m = Mezcla("k04_cuadrado", pausas=PAUSAS, cola=3.2).exporta_tiempos()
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

def papel():
    """Una tarjeta de cartulina que cae plana: palmada sorda de aire y un roce."""
    n = int(.16 * SR); t = np.arange(n) / SR
    return banda(ruido(n), 150, 1100) * np.exp(-t * 34) * .8 + banda(ruido(n), 1800, 4500) * np.exp(-t * 140) * .08

def volteo(dur=.32):
    """La tarjeta que se voltea en el aire: un abanicazo corto."""
    return soplo(dur, 600, 5200, .55) * .9

def ceramica(f=2350):
    """Azulejo que se asienta en la mesa: clac de barro cocido (modos inarmónicos que mueren rápido) y el toc de la mesa."""
    t = np.arange(int(.3 * SR)) / SR
    y = sum(v * np.sin(2 * np.pi * f * r * t + r) * np.exp(-t * d) for r, v, d in ((.79, .45, 55), (1.0, .5, 42), (1.66, .3, 70), (2.21, .2, 95)))
    y += banda(ruido(len(t)), 2000, 8000) * np.exp(-t * 500) * .5
    k = golpe(330, 190, .09, 0); y[:len(k)] += k * .45
    return y

def trazo(dur, f0=320, f1=640):
    """La línea que se dibuja, sin la capa de ruido del kit (la escucha la oyó como lija)."""
    n = int(dur * SR); f = np.geomspace(f0, f1, n); e = np.sin(np.linspace(0, np.pi, n)) ** 1.6
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * e * .5

def vidrio(f=3100, dur=.6):
    """Una tira de vidrio AGUA que toca otra cosa: tink limpio."""
    t = np.arange(int(dur * SR)) / SR
    y = np.sin(2 * np.pi * f * t) * np.exp(-t * 9) * .5 + np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 16) * .18
    k = tic(.008, 4000, 10000); y[:len(k)] += k * .22
    return y

def dardo_clava():
    """El dardo entra en el corcho: golpe seco y el temblor de la caña (7 Hz, como `tiembla` en Pieza.tsx)."""
    n = int(.5 * SR); t = np.arange(n) / SR
    y = banda(ruido(n), 220, 1100) * np.exp(-t * 48) * .9                      # el corcho (sisal) que recibe
    g = golpe(170, 90, .1, 0); y[:len(g)] += g * .35
    y += (np.sin(2 * np.pi * 3870 * t) * np.exp(-t * 38) * .12 + np.sin(2 * np.pi * 6140 * t) * np.exp(-t * 60) * .06)  # la punta de acero
    k = tic(.008, 3000, 9000); y[:len(k)] += k * .6
    aleta = banda(ruido(n), 500, 2200) * np.maximum(0, np.sin(2 * np.pi * 7.3 * t)) ** 3 * np.exp(-t * 6) * .25  # temblor de 7 Hz
    return y + aleta

def dardo_vuelo(dur=.3):
    """El dardo cruzando el aire: un silbido que sube y se corta al clavarse."""
    n = int(dur * SR); x = np.linspace(0, 1, n)
    return banda(ruido(n), 1500, 7000) * x ** 2.5 * .6

def resbalon(dur, f_de_t):
    """Tono que sigue a una cantidad (el castigo e² mientras el dardo se desliza)."""
    n = int(dur * SR); tt = np.arange(n) / SR
    f = np.array([f_de_t(x) for x in tt])
    e = np.sin(np.linspace(0, np.pi, n)) ** .8
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * e * .5 + np.sin(4 * np.pi * np.cumsum(f) / SR) * e * .12

s = lambda f, d=0: T(f, d).s
e = lambda f, d=0: T(f, d).e
iSu, iSacan, iQuedan, iEso = T("su área").i, T("sacan la derivada").i, T("quedan las dos tiras").i, T("eso es dos x").i
iPorEso, iDosTiras = T("por eso tantos").i, T("dos tiras de azulejo").i
dosx, nunca, porque, azu = s("es dos x"), s("nunca te dijeron"), s("por qué"), s("es un azulejo")
cuad, ladox, area, areaE = s("un cuadrado de lado"), s("lado x"), s("su área"), e("x al cuadrado", iSu)
preg, si, que, estira = s("la derivada pregunta"), s("si el lado crece"), s("qué tan rápido crece"), s("estira el lado")
pelito = s("un pelito", T("estira el lado").i)
gano, arriba, lado, esq = s("el cuadrado ganó"), s("una tira arriba"), s("una tira al lado"), s("un cuadradito")
cada, xpor, juntas, dosxp = s("cada tira mide"), s("x por un pelito"), s("las dos juntas"), s("dos x por el pelito")
yesq, ppp, haz, diez, chicoE = s("y la esquina un"), s("un pelito por un pelito"), s("haz el pelito"), s("diez veces"), e("más chico")
yesq2, cien, esfuma = s("y la esquina se hace"), s("cien veces"), s("se esfuma")
quedan, dosx2, nohabia = s("quedan las dos tiras"), s("dos x", iQuedan), s("no había nada")
ycuenta, artif, error1, alcuad = s("y esta cuenta"), s("artificiales"), s("su error"), s("al cuadrado", T("muchas ia").i)
deriv2, dosv, fijate = s("derivada", iSacan), s("dos veces el error"), s("fíjate")
poq, corr, mucho, emp, grande = s("si se equivocó poquito"), s("se corrige poquito"), s("si se equivocó mucho"), s("el empujón es grande"), s("grande")
castigo, poreso, modelos = s("el castigo crece"), s("por eso tantos"), s("modelos", iPorEso)
dostiras, esf3, dosxF = s("dos tiras de azulejo"), s("se esfuma", iDosTiras), s("dos x", iEso)
HOP = .34

# ---------- 1. la tarjeta: cae, se voltea x² ↔ 2x, tres volteos de memoria, de canto, y es un azulejo ----------
m.pon(0, soplo(.36, 250, 1800, .8), .16)                       # cae desde el primer cuadro
for k, ti in enumerate(rebotes(0, 1.5, .32, 26)[:4]):           # caida(t, 1.5, .32, 26) de Pieza.tsx
    m.pon(ti, papel(), .55 * .45 ** k)
m.pon(.36, golpe(70, 38, .3, .15), .3)
m.pon(.05, soplo(1.3, 200, 1400, .3), .08, .2)                  # el giro que se apaga
m.pon(dosx + .05, volteo(), .16, .2); m.pon(dosx + .5, papel(), .1)
for k, t0 in enumerate((nunca, nunca + .34, nunca + .68)):
    m.pon(t0, volteo(.28), .18, (-.3, .3, -.1)[k]); m.pon(t0 + .3, papel(), .14)
for k in range(3):                                              # de canto, temblando: sin(t·11)
    m.pon(porque + .05 + k * .285, toc(rng.uniform(700, 900)), .06, .1)
m.pon(azu - .1, volteo(.5), .3, -.1)
m.pon(azu + .62, ceramica(), .45)                               # el azulejo se asienta con peso
m.pon(azu + .62, cola(toc(380), 1.2), .2)

# ---------- 2. el cuadrado, su área y el «tantito» ----------
m.pon(cuad - .2, soplo(1.4, 140, 1100, .5), .12)                # la cámara se acomoda
m.pon(ladox - .1, trazo(.45, 420, 640), .08, .3)
m.pon(ladox + .2, trazo(.45, 420, 640), .07, -.3)
m.pon(area, trazo(areaE - area, 240, 520), .14)                 # la ola BRASA llena la cara
m.pon(areaE - .1, campana((392, 587.3), 1.1, (.5, .25)), .05)
tt = si + .2 + .35                                              # el lado lo intenta cada 0.7 s
while tt < estira - .1:
    m.pon(tt - .2, trazo(.25, 500, 620), .05, .2); m.pon(tt, tic(.016, 3000, 7000), .07); m.pon(tt + .02, toc(1500), .04)
    tt += .7

# ---------- 3. estira: un pelito; el cuadrado ganó tres pedazos ----------
m.pon(estira - .25, soplo(.5, 300, 2400, .6), .1)
m.pon(estira, soplo(.5, 120, 700, .4), .1)                      # outBack: se pasa (aire, no barrido)
m.pon(estira + .45, vidrio(2600, .4), .1)
m.pon(pelito, soplo(.4, 120, 700, .3), .06)                     # resorte: regresa al pelito
m.pon(pelito + .1, toc(1250), .1)
m.pon(gano + .5, soplo(1.0, 250, 2400, .5), .12)                # los pedazos se separan y suben
for t0, pan in ((arriba, -.25), (lado, .35), (esq, .15)):       # cada uno brinca (golpecito .55 s)
    m.pon(t0 - .05, soplo(.3, 900, 4500, .5), .07, pan)
    m.pon(t0 + .5, vidrio(3000 + 300 * pan, .5), .12, pan)
m.pon(xpor - .2, trazo(.4, 450, 700), .07, -.3); m.pon(xpor, trazo(.4, 450, 700), .07, .3)

# ---------- 4. las dos juntas: una barra de 2x; y regresan ----------
m.pon(juntas - .05, soplo(1.0, 300, 3000, .5), .16, -.3)
m.pon(juntas + .2, soplo(1.0, 300, 3000, .5), .14, .3)
m.pon(juntas + .88, vidrio(2800, .6), .09, -.2); m.pon(juntas + 1.08, vidrio(3300, .6), .09, .2)
m.pon(dosxp - .3, trazo(.6, 400, 800), .09)
m.pon(yesq - .05, soplo(.9, 300, 2600, .5), .12, -.2)
m.pon(yesq + .72, vidrio(2800, .4), .1, -.2); m.pon(yesq + .82, vidrio(3300, .4), .1, .2)

# ---------- 5. la lupa: la esquina, diez veces más chica, cien veces, se esfuma ----------
m.pon(yesq - .05, soplo(.7, 500, 4000, .7), .14, .4)            # entra la lupa
m.pon(yesq + .55, campana((2093, 3136), 1.3, (.4, .16)), .07, .4)
for k in range(11):                                             # la rejilla de diez por diez
    m.pon(haz + .2 + k * (diez - haz - .2) / 11, tic(.014, 3500, 9000), .04, -.2 + .04 * k)
m.pon(diez - .1, trazo(chicoE - diez + .1, 900, 300), .12)      # todo se encoge diez veces
m.pon(diez - .1, soplo(chicoE - diez + .3, 200, 1800, .5), .08)
for i in range(100):                                            # las cien esquinas nuevas, una por una
    m.pon(yesq2 + .15 + i * .0125, tic(.01, 4500 + 40 * i, 9000 + 40 * i), .03 + .0004 * i, -.5 + .01 * i)
m.pon(yesq2 + 1.42, vidrio(3520, .8), .07)
m.pon(esfuma - .05, polvo(1.1), .18)                             # la esquinita se vuelve polvo
m.pon(esfuma + .1, campana((1568, 2349), 1.6, (.25, .12)), .05)

# ---------- 6. quedan las dos tiras: dos x (sin música: solo esto) ----------
m.pon(quedan - .05, soplo(.9, 300, 3500, .6), .14, .5)          # la lupa sale
m.pon(quedan + .3, trazo(.5, 420, 700), .07, -.2); m.pon(quedan + .45, trazo(.5, 420, 700), .07, .2)
m.pon(dosx2 - .05, golpe(66, 32, .7, .1), .28)
m.pon(dosx2 - .05, campana((659.3, 987.8, 1318.5), 2.4, (.8, .4, .2)), .11)
m.pon(dosx2 + .1, vidrio(2637, .9), .08, -.3); m.pon(dosx2 + .25, vidrio(3136, .9), .08, .3)

# ---------- 7. y esta cuenta entrena a las IA: la diana ----------
m.pon(ycuenta - .1, trazo(1.6, 700, 200), .12)                  # el azulejo se mete al centro
m.pon(ycuenta, soplo(1.8, 120, 1200, .5), .12)
for k in range(10):                                             # los anillos se abren (outCubic 1.5 s)
    u = 1 - (1 - (k + 1) / 10) ** (1 / 3)
    m.pon(ycuenta + .2 + 1.5 * u, toc(260 + 35 * k), .1 - .006 * k, -.4 + .08 * k)

# ---------- 8. los dardos ----------
def tirar(tl, g=1.0, pan=0.0):
    m.pon(tl - .3, dardo_vuelo(.3), .2 * g, pan); m.pon(tl, dardo_clava(), .5 * g, pan)

def brinco(tp, g=1.0, pan=0.0):
    m.pon(tp, toc(1100), .1 * g, pan); m.pon(tp + HOP - .02, dardo_clava(), .28 * g, pan)

def flecha(t_vuelo, t_flecha, pan=0.0):
    m.pon(t_vuelo, soplo(.8, 150, 1100, .6), .06, pan)          # las tiras vuelan: aire grave, lejos de las consonantes
    m.pon(t_flecha, vidrio(2900, .5), .12, pan)

tirar(e("artificiales") + .1, 1, -.1)                                      # TA: error .42
m.pon(error1 - .1, trazo(.6, 600, 600), .05)                    # la raya del error
m.pon(alcuad, trazo(.7, 260, 640), .14)                         # su cuadrado se levanta
m.pon(alcuad + .65, ceramica(1900), .18)
m.pon(deriv2 - .1, vidrio(3000, .4), .05, -.3); m.pon(deriv2, vidrio(3400, .4), .05, .3)
flecha(dosv, dosv + .75)
brinco(fijate + .35, 1)
tirar(poq + .32, .7, .4)                                        # TB: poquito
m.pon(poq + .42, trazo(.5, 300, 380), .06, .4)
m.pon(corr - .15, vidrio(3300, .3), .06, .4); flecha(corr + .1, corr + .5, .4)
brinco(corr + .75, .6, .4)
tirar(mucho + .34, 1.2, -.3)                                    # TC: mucho
m.pon(mucho + .44, trazo(.7, 220, 700), .14, -.3)
m.pon(emp - .15, vidrio(2700, .3), .08, -.3); flecha(emp + .05, emp + .55, -.3)
brinco(grande + .05, 1.1, -.3)
# El castigo crece con el error: el tono sigue a e² mientras el dardo se desliza (eBarre de Pieza.tsx).
eB = lambda x: .35 + .23 * math.sin(x * 2 * math.pi / 3.4 - .171)
m.pon(castigo - .1, resbalon(poreso - .15 - castigo, lambda x: 180 + 2200 * eB(x) ** 2), .07, -.2)
m.pon(castigo - .1, resbalon(poreso - .15 - castigo, lambda x: 420 + 900 * eB(x)), .04, .3)
for i in range(6):                                              # muchos modelos a la vez
    tirar(poreso + .05 + i * .16, .55, (-.7, .5, -.2, .7, -.5, .2)[i])
for k in range(5):                                              # cada empujón parte el error a la mitad
    tp = modelos + .25 + k * .56
    for j in range(3):
        m.pon(tp + j * .02, toc(1000 + 150 * k + 60 * j), .05, (-.5, 0, .5)[j])
    m.pon(tp + HOP - .02, dardo_clava(), .22 * .8 ** k)
    m.pon(tp + .05, trazo(.35, 700 - 80 * k, 600 - 80 * k), .04)

# ---------- 9. de vuelta al azulejo: el renglón ----------
m.pon(dostiras - .35, soplo(1.4, 100, 1500, .6), .24)          # la cámara se hunde en el centro
m.pon(dostiras - .3, trazo(1.0, 300, 900), .08)
m.pon(dostiras + .45, ceramica(2350), .32)                      # el azulejo sale y se asienta
tt = dostiras + .3
while tt < esf3 + .2:                                           # la pluma escribe (x + h)² = x² + 2xh + h²
    m.pon(tt, tic(.03, 5000, 11000), .04 + rng.random() * .04, -.3 + (tt - dostiras) * .15); tt += rng.uniform(.03, .1)
m.pon(esf3, polvo(.9), .3)                                      # h² se apaga y la esquina se esfuma
m.pon(dosxF - .2, campana((659.3, 987.8, 1318.5), 2.6, (.7, .35, .18)), .16)
m.pon(dosxF - .1, trazo(.6, 500, 900), .07)
m.pon(m.dur - 2.4, golpe(48, 24, 1.4, .3), .5)                  # el azulejo se asienta por última vez
m.pon(m.dur - 2.4, ceramica(2100), .14)

# ---------- música: más baja que de costumbre, con el bajo fuera en el revés ----------
# La pista es dancehall (110.2 BPM, compás de 2.177 s): bajo pesado con un hueco en cada compás. Bajo la explicación compite
# con la voz, así que el cuerpo va ~12 dB debajo de ella (≈ −29 LUFS) y en «se esfuma … no había nada que memorizar» se
# QUITA el bajo: suena solo la marimba del intro (cuatro compases), y el bajo regresa con su propia entrada cuando la diana
# termina de abrirse. Todos los empalmes caen en compás (medido: autocorrelación del flujo espectral). La pista entera
# mide −12.9 LUFS; el intro −21.7 y la cola −21.2, por eso llevan su propio nivel.
BAR, DROP = 2.177, 17.714                    # el primer compás con bajo de la pista
OFS1 = .3                                    # tramo 1: video = pista + OFS1 → el bajo entra en la pausa antes de «Estira»
V_BREAK = DROP + OFS1 + 11 * BAR             # 41.96: compás donde el bajo se va (sobre «más chica… se esfuma»)
P_BREAK = DROP - 4 * BAR                     # cuatro compases de marimba antes de la entrada del bajo
V_DROP = V_BREAK + 4 * BAR                   # 50.67: el bajo vuelve con la diana abierta
OFS2 = V_DROP + BAR - (DROP + 30 * BAR)      # tramo 2: video = pista + OFS2 (desde el compás 30 del cuerpo)
P_COLA = DROP + 40 * BAR                     # 104.79: empieza la cola tranquila
N_INT, N_CUE, N_COLA = -35.3, -28.3, -35.8   # ≈ −26.5, −29 y −27.5 LUFS
m.musica([("k04_cuadrado", 0, OFS1, DROP + OFS1 + .02, .02, .03)], nivel=N_INT)
m.musica([("k04_cuadrado", DROP - .01, DROP + OFS1 - .01, V_BREAK + 1.7, .03, 1.7)], nivel=N_CUE)
m.musica([("k04_cuadrado", P_BREAK, V_BREAK, V_DROP + 1.0, 1.1, 1.0)], nivel=N_INT)
m.musica([("k04_cuadrado", DROP - .01, V_DROP - .01, V_DROP + BAR + .02, 1.0, .03)], nivel=N_CUE)   # el bajo crece en su primer compás
m.musica([("k04_cuadrado", DROP + 30 * BAR - .01, V_DROP + BAR - .01, P_COLA - BAR * .4 + OFS2, .03, .04)], nivel=N_CUE)
m.musica([("k04_cuadrado", P_COLA - BAR * .4 - .02, P_COLA - BAR * .4 + OFS2 - .02, P_COLA + OFS2 + .03, .04, .04)], nivel=N_CUE - 2.5)  # el redoble final, 2.5 dB abajo
m.musica([("k04_cuadrado", P_COLA, P_COLA + OFS2, m.dur, .03, 2.8)], nivel=N_COLA)
print(f"música: bajo fuera {V_BREAK:.2f}, vuelve {V_DROP:.2f}, cola {P_COLA + OFS2:.2f}")
m.fx *= .6                                                     # la escucha los oyó altos
n_ = int(1.4 * SR); m.fx[-n_:] *= (np.linspace(1, 0, n_) ** 1.6)[:, None]
m.cierra()
