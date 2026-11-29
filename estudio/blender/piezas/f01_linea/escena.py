"""f01 · La línea. La fábrica de software es de 1968; lo nuevo es quién está en la banda.

Planos: A fábrica a oscuras (Fanuc: robots que arman robots)  ·  B la banda se enciende  ·  C entra el pedido
D la caja recorre las cinco estaciones  ·  E sale el programa  ·  F la línea entera trabajando (quién ofrece una)
H 1969: la misma banda con un banco, una lámpara y una silla por estación  ·  I las lámparas se apagan
J el único banco que queda, lejos, mirando la banda completa.
"""
import math
import sys
from pathlib import Path

AQUI = Path(__file__).parent
sys.path.insert(0, str(AQUI.parents[1] / "series" / "fabrica"))
import mundo as W  # noqa: E402

o, m, c = W.o, W.m, {}
ESP, N_FLUJO = 3.0, 18


def monta(K):
    T, dur = W.monta_base(K, AQUI)
    K.COL = W.C["est"]
    o["prod"] = W.brazo(K, "producto", (0, 6.0), color="blanco")          # el robot que están armando
    o["prod"]["raiz"].location.z = W.Z_BANDA + .1
    o["prod"]["raiz"].scale = (.46, .46, .46)
    o["tarima"] = K.bloque("tarima", (.8, .8, .1), m["madera"], bisel=.01, pos=(0, 6.0, W.Z_BANDA + .05))
    K.COL = W.C["hud"]
    for clave, txt, mat, il in (("fanuc", "FANUC · JAPÓN", "hud", 1.15), ("d2001", "DESDE 2001", "hud2", 1.2),
                                ("dias", "30 DÍAS", "hud", 1.0), ("sin", "SIN SUPERVISIÓN", "hud2", 1.25),
                                ("oscura", "FÁBRICA OSCURA", "hud", 1.1), ("fab", "FÁBRICA", "hud", 1.05),
                                ("soft", "DE SOFTWARE", "hud2", 1.2), ("pedido", "PEDIDO", "hud2", 1.3),
                                ("programa", "PROGRAMA", "hud", 1.2), ("quien", "WARP", "hud", 1.15),
                                ("anio", "1968", "hud", 1.0), ("anio2", "GENERAL ELECTRIC", "hud2", 1.25)):
        W.rotulo_nuevo(K, clave, txt, mat, il)
    for clave, frase in (("fanuc", "es de fanuc"), ("d2001", "desde dos mil uno"), ("dias", "hasta treinta"), ("sin", "sin supervisión"),
                         ("oscura", "le dicen fábrica"), ("y2026", "y en dos mil veintiséis"), ("fabrica", "esa misma"),
                         ("soft", "de software"), ("banda", "funciona como"), ("pedido", "entra un pedido"), ("sale", "y por el otro"),
                         ("programa", "sale un programa"), ("warp", "así describe"), ("factory", "factory y augment"),
                         ("strong", "strongdm publicó"), ("idea", "y la idea"), ("a1968", "en mil novecientos"), ("ge", "general electric"),
                         ("hitachi", "un año después"), ("pero", "pero en aquellas"), ("nuevo", "lo nuevo es"),
                         ("personas", "y las personas"), ("trabajo", "nuestro trabajo"), ("ya", "ya no construyen"),
                         ("constr", "construyen la fábrica")):
        c[clave] = T(frase).s
    c["ag"] = [T(f).s for f in ("un agente lo", "otro escribe el plan", "otro escribe el código", "otro lo revisa", "otro lo prueba")]
    c["dur"] = dur


def _epoca(K, antes):
    """1969 (luz cálida, bancos, sin brazos) o el presente (luz fría, brazos, sin bancos)."""
    col = W.CALIDA if antes else W.FRIO
    for i, (y, f, mat, e) in enumerate(W.LAMP):
        f.data.color = col
        K.bsdf(mat).inputs["Emission Color"].default_value = (*col, 1)
    for k in range(5):
        W.brazo_ve(K, W.B[k], not antes)
        W.banco_ve(K, W.BANCOS[k], antes)


def _flujo(K, t, v, color=W.FRIO, fuerza=2.5, desde=0):
    """Cajas espaciadas que corren por toda la banda. Devuelve sus posiciones y."""
    L = ESP * N_FLUJO
    ys = []
    for i in range(N_FLUJO):
        y = W.Y0 + (i * ESP + v * t) % L
        ys.append(y)
        W.pon_caja(K, desde + i, (0, y), color, fuerza)
    W.mueve_banda(v * t)
    return ys


def _trabaja(K, t, ys, k, color=W.FRIO):
    """El brazo k baja sobre la caja que pasa por su estación y la suelta. Continuo de una caja a la siguiente."""
    ye = W.EST_Y[k]
    dy = min((y - ye for y in ys), key=abs)
    w = math.cos(math.pi * K.clamp(dy / ESP, -.5, .5)) ** 2
    W.brazo_a(W.B[k], (0, ye + dy * w, W.Z_BANDA + .5 + .6 * (1 - w) ** .7), inclina=.25 * dy / ESP)
    W.brazo_luz(K, W.B[k], color, 4 + 14 * w ** 3)
    W.estacion_luz(K, k, .35 + .65 * w ** 2, color)


def cuadro(K, t):
    r1 = K.vaiven(t, 7.3, 1), K.vaiven(t, 9.1, 1, 1.3), K.vaiven(t, 11.7, 1, .4)
    W.apaga_rotulos(K)
    W.fundido(K, t, c["dur"])
    for i in range(W.N_CAJAS):
        W.pon_caja(K, i, None)
    for i in (0, 1):
        W.chispas(K, t, None, i=i)
    W.banco_ve(K, o["jefe"], False)
    W.brazo_ve(K, o["prod"], False); K.ve(o["tarima"], False)
    o["relleno"].data.energy = 0
    ag = c["ag"]

    if t < c["y2026"] - .1:
        # A · A OSCURAS: robots que construyen robots. Solo alumbran las chispas.
        _epoca(K, False)
        W.luces_nave(K, 0)
        W.mueve_banda(0)
        W.brazo_ve(K, o["prod"], True); K.ve(o["tarima"], True)
        W.posa_brazo(o["prod"], .7, 1.05, -1.5, -.3)
        for k in range(5):
            W.estacion_luz(K, k, 0)
            W.brazo_reposo(K, W.B[k], t, k)
            W.brazo_luz(K, W.B[k], W.AMBAR, 2.5)
        # el brazo 1 suelda el hombro del robot nuevo; el 3 trabaja al fondo
        p1 = (.03 + .05 * math.sin(t * 1.7), 6.02 + .1 * math.sin(t * 1.1), W.Z_BANDA + .68 + .05 * math.sin(t * .9))
        W.brazo_a(W.B[1], p1, inclina=.35)
        pulso = 1.0 if (t * .55) % 1 < .78 else 0.0
        W.chispas(K, t, p1, pulso, 3, i=0)
        W.pon_caja(K, 1, (0, 18.0), W.AMBAR, 1.5)
        p3 = (.1, 18.0 + .15 * math.sin(t * 1.3), W.Z_BANDA + .5)
        W.brazo_a(W.B[3], p3, inclina=-.3)
        W.chispas(K, t, p3, 1.0 if ((t + .4) * .7) % 1 < .6 else 0.0, 11, i=1)
        o["relleno"].location, o["relleno"].data.energy = (-5, 0, 6), 700
        K.apunta(o["relleno"], (0, 8, 1))
        if t < c["fanuc"] - .1:
            u = t / c["fanuc"]
            W.camara(K, (-1.75 + .25 * u + .03 * r1[0], 3.55 + .5 * u, 1.18 + .1 * u + .02 * r1[1]), (.35, 6.1, 1.62), 38, 3.05, f=2.0)
        else:
            u = K.tramo(t, c["fanuc"], c["y2026"])
            sube = K.in_out(u)
            W.camara(K, (-2.3 + .04 * r1[0], -5.5 + 3.5 * u, 1.5 + 1.3 * sube), (0, 8, 1.5), 30, 11.5 - 3.5 * u, f=5.6)
            if t < c["dias"] - .1:
                W.rotulo(K, "fanuc", -.03, .3, .05 * K.resorte(K.tramo(t, c["fanuc"] + .05, c["fanuc"] + .5)), dist=3.6)
                W.rotulo(K, "d2001", -.03, .25, .03 * K.resorte(K.tramo(t, c["d2001"], c["d2001"] + .45)), dist=3.6)
            elif t < c["oscura"] - .1:
                W.rotulo(K, "dias", -.03, .3, .085 * K.resorte(K.tramo(t, c["dias"] + .3, c["dias"] + .75)), dist=3.6)
                W.rotulo(K, "sin", -.03, .235, .027 * K.resorte(K.tramo(t, c["sin"], c["sin"] + .45)), dist=3.6)
            else:
                W.rotulo(K, "oscura", -.03, .29, .05 * K.resorte(K.tramo(t, c["oscura"] + .35, c["oscura"] + .8)), dist=3.6)
    elif t < c["banda"] - .1:
        # B · LA PALABRA DE MODA: la banda se enciende estación por estación.
        _epoca(K, False)
        u = K.tramo(t, c["y2026"], c["banda"])
        W.luces_nave(K, .16 + .39 * K.tramo(t, c["fabrica"], c["fabrica"] + 1.5))
        o["relleno"].location, o["relleno"].data.energy = (-5, -4, 6), 500
        K.apunta(o["relleno"], (0, 6, 1))
        ys = _flujo(K, t, 1.6)
        for k in range(5):
            on = K.tramo(t, c["y2026"] + .25 + .42 * k, c["y2026"] + .55 + .42 * k)
            _trabaja(K, t, ys, k)
            W.estacion_luz(K, k, on)
            W.brazo_luz(K, W.B[k], W.FRIO, 6 * on)
        W.camara(K, (-1.6 + .04 * r1[0], -6.5 + 2.5 * u, 2.1 + .3 * u), (0, 10, 1.8), 26, 8.5, f=2.8)
        W.rotulo(K, "fab", -.03, .31, .085 * K.resorte(K.tramo(t, c["fabrica"] + .55, c["fabrica"] + 1.0)))
        W.rotulo(K, "soft", -.03, .245, .034 * K.resorte(K.tramo(t, c["soft"], c["soft"] + .45)))
    elif t < c["sale"] - .1:
        # C y D · ENTRA UN PEDIDO y recorre las cinco estaciones: ordena, planea, escribe, revisa, prueba.
        _epoca(K, False)
        W.luces_nave(K, .55)
        puntos = [(c["banda"], -9.0), (ag[0], W.EST_Y[0])] + [(ag[k], W.EST_Y[k]) for k in range(1, 5)] + [(c["sale"], 27.5)]
        yb = puntos[-1][1]
        for (ta, ya), (tb, yb_) in zip(puntos, puntos[1:]):
            if t < tb:
                llega = min(tb, ta + max(.55 * (tb - ta), tb - ta - .5)) if ya >= 0 else tb
                yb = K.lerp(ya, yb_, K.in_out(K.tramo(t, ta, llega)))
                break
        hecho = sum(1 for k in range(5) if t >= ag[k] + .15)
        col = (W.AMBAR, W.AMBAR, W.FRIO, W.FRIO, W.FRIO, W.VERDE)[hecho]
        W.pon_caja(K, 0, (0, yb), col, 3.5 + 3 * K.clamp(1 - abs(t - ag[min(hecho, 4)]) * 2))
        W.mueve_banda(yb)
        for k in range(5):
            baja = K.out_cubic(K.tramo(t, ag[k] - .3, ag[k] + .02)) * (1 - K.in_out(K.tramo(t, ag[k] + .45, ag[k] + .95)))
            W.brazo_a(W.B[k], (0, W.EST_Y[k] + .05, W.Z_BANDA + .5 + .75 * (1 - baja)), inclina=.1)
            W.brazo_luz(K, W.B[k], W.AMBAR if baja > .5 else W.FRIO, 5 + 16 * baja)
            W.estacion_luz(K, k, K.tramo(t, ag[k] - .12, ag[k] + .1), W.FRIO)
        if t < ag[0] - .55:
            u = K.tramo(t, c["banda"], ag[0] - .55)
            W.camara(K, (-1.5 + .03 * r1[0], yb - 2.3 + .5 * u, 1.75), (0, yb + .2, 1.2), 34, 2.6, f=2.0)
            W.rotulo(K, "pedido", -.03, .2, .042 * K.resorte(K.tramo(t, c["pedido"] + .25, c["pedido"] + .7)))
        else:
            W.camara(K, (-2.75 + .04 * r1[0], yb - 3.3, 2.0 + .03 * r1[1]), (.45, yb + 1.0, 1.55), 27, 4.4, f=2.2)
    elif t < c["warp"] - .1:
        # E · POR EL OTRO LADO SALE UN PROGRAMA.
        _epoca(K, False)
        W.luces_nave(K, .55)
        u = K.tramo(t, c["sale"], c["warp"])
        yb = 27.5 + 6.5 * K.out_cubic(u)
        W.pon_caja(K, 0, (0, yb), W.VERDE, 7)
        W.mueve_banda(yb)
        for k in range(5):
            W.brazo_reposo(K, W.B[k], t, k); W.brazo_luz(K, W.B[k]); W.estacion_luz(K, k, 1)
        W.camara(K, (-1.35 + .03 * r1[0], 37.6, 1.5 + .02 * r1[1]), (0, 31, 1.15), 36, 37.6 - yb, f=2.0)
        W.rotulo(K, "programa", -.03, .2, .042 * K.resorte(K.tramo(t, c["programa"] + .3, c["programa"] + .75)))
    elif t < c["a1968"] - .1:
        # F · LA LÍNEA ENTERA: quién ya tiene una.
        _epoca(K, False)
        W.luces_nave(K, .7)
        ys = _flujo(K, t, 1.7)
        for k in range(5):
            _trabaja(K, t, ys, k)
        u = K.tramo(t, c["warp"], c["a1968"])
        W.camara(K, (-4.4 + 1.0 * u + .05 * r1[0], -5 + 4 * u, 4.3 - .6 * u), (.3, 9 + 3 * u, 1.3), 25, 13, f=5.6)
        txt = "WARP" if t < c["factory"] - .1 else "FACTORY · AUGMENT" if t < c["strong"] - .1 else "STRONGDM"
        t0 = c["warp"] + .55 if txt == "WARP" else c["factory"] if txt[0] == "F" else c["strong"]
        if t < c["idea"] - .15:
            W.rotulo(K, "quien", -.03, .3, (.06 if len(txt) < 9 else .036) * K.resorte(K.tramo(t, t0, t0 + .45)), txt, dist=3.2)
    elif t < c["nuevo"] + 1.7:
        # H e I · 1969: la misma banda, con un banco, una lámpara y una silla en cada estación. Y se apagan.
        _epoca(K, True)
        W.luces_nave(K, .5)
        ys = _flujo(K, t, .55, W.CALIDA, 1.2)
        for k in range(5):
            W.estacion_luz(K, k, 0)
            W.banco_luz(K, W.BANCOS[k], 1 - K.tramo(t, c["nuevo"] + .1 + .27 * k, c["nuevo"] + .3 + .27 * k))
        if t < c["pero"] - .1:
            u = K.tramo(t, c["a1968"], c["pero"])
            W.camara(K, (-4.6 + .04 * r1[0], -3.5 + 5 * u, 2.1), (-1.2, 7 + 5 * u, .9), 28, 7.5, f=2.4)
            if t < c["hitachi"] - .1:
                W.rotulo(K, "anio", -.03, .3, .085 * K.resorte(K.tramo(t, c["a1968"] + .1, c["a1968"] + .55)), "1968")
                W.rotulo(K, "anio2", -.03, .235, .027 * K.resorte(K.tramo(t, c["ge"], c["ge"] + .45)), "GENERAL ELECTRIC")
            else:
                W.rotulo(K, "anio", -.03, .3, .085 * K.resorte(K.tramo(t, c["hitachi"], c["hitachi"] + .45)), "1969")
                W.rotulo(K, "anio2", -.03, .235, .03 * K.resorte(K.tramo(t, c["hitachi"] + 1.0, c["hitachi"] + 1.45)), "HITACHI")
        elif t < c["nuevo"] - .1:
            u = K.tramo(t, c["pero"], c["nuevo"])
            W.camara(K, (-3.9 + .03 * r1[0], 10.3 + .5 * u, 1.45), (-1.9, 12.3, 1.02), 40, 2.6, f=1.8)
        else:
            u = K.tramo(t, c["nuevo"], c["nuevo"] + 1.7)
            W.camara(K, (-4.6 + .04 * r1[0], -6.5, 2.6 + .4 * u), (-1.2, 12, .9), 26, 9.5, f=2.6)
    elif t < c["personas"] - .1:
        # el presente: en la banda solo hay brazos
        _epoca(K, False)
        W.luces_nave(K, .55)
        ys = _flujo(K, t, 1.7)
        for k in range(5):
            _trabaja(K, t, ys, k)
        u = K.tramo(t, c["nuevo"] + 1.7, c["personas"])
        W.camara(K, (-4.6 + .04 * r1[0], -6.5 + u, 3.0), (-1.2 + 1.2 * u, 12, 1.2), 26, 9.5, f=2.6)
    else:
        # J · EL ÚNICO BANCO QUE QUEDA: lejos, mirando la banda completa.
        _epoca(K, False)
        W.banco_ve(K, o["jefe"], True)
        W.banco_luz(K, o["jefe"], K.tramo(t, c["personas"] - .05, c["personas"] + .25))
        W.luces_nave(K, .5)
        ys = _flujo(K, t, 1.7)
        for k in range(5):
            _trabaja(K, t, ys, k)
        sube = K.in_out(K.tramo(t, c["ya"] - .3, c["dur"] - 1.0))
        W.camara(K, (-5.15 - 1.3 * sube + .03 * r1[0], -12.6 - 3.2 * sube, 1.62 + 3.6 * sube), (-2.2 + 1.6 * sube, -2 + 9 * sube, 1.15 + .2 * sube),
                 K.lerp(34, 26, sube), K.lerp(3.6, 12, sube), f=K.lerp(2.0, 3.2, sube))
