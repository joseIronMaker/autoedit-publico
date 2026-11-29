"""f02 · Leer. El cuello de botella ya no es escribir el código: es leerlo.

El decorado explica una sola cosa: un brazo (el agente, estación ESCRIBE) saca cajas y una sola lámpara con lupa
(la persona, estación REVISA) las lee una por una. Lo que no cabe en la banda se apila junto al brazo. Cuando la banda
acelera, las cajas se van por un desvío que rodea la luz; algunas salen con un resplandor rojo.

Planos: A la lupa, la fila y el contador a 800  ·  B desde arriba: la fila contra las 10-15 lámparas del equipo
C la lupa de cerca, una caja a la vez  ·  D antes: el brazo tarda, la lupa espera; ya no  ·  E el brazo en minutos, la lupa una tarde
F el tablero de niveles (0 a 5)  ·  G nivel 3: todo pasa por la lupa  ·  H desde arriba, por la lupa: diffs, una tras otra
I el 4 no prende  ·  J el cuello de botella cambia de estación  ·  K la banda acelera y las cajas rodean la luz
L Faros: el desvío a oscuras, +31 %; la salida con cajas rojas, +54 %  ·  M planta: correlación, no prueba
N el banco con la silla vacía  ·  O la banda frena  ·  P la salida: un letrero que todavía es una pregunta.

La simulación de la banda (`_sim`) es determinista y va por pasos de 1/30 s desde un arranque fijo: el estado en t solo
depende de t. `partitura.py` importa este archivo (con un `bpy` de mentira) para sacar de ahí los golpes de sonido.
"""
import math
import random
import sys
from pathlib import Path

AQUI = Path(__file__).parent
sys.path.insert(0, str(AQUI.parents[1] / "series" / "fabrica"))
import mundo as W  # noqa: E402

o, m, c = W.o, W.m, {}
ZB = W.Z_BANDA
DT, S = 1 / 30, .68
YA, YB, YDROP, YDIV, YM = 12.0, 18.0, 12.55, 14.6, 21.4
DESVIO = ((0.0, YDIV), (1.75, 16.2), (1.75, 19.8), (0.0, YM))
_LS = [math.hypot(b[0] - a[0], b[1] - a[1]) for a, b in zip(DESVIO, DESVIO[1:])]
LB = sum(_LS)
PILA = [(1.6 + .7 * ix, 13.0 + .7 * iy, .1 + .46 * iz) for iz in range(4) for iy in range(3) for ix in range(2)]
LUPA = (0.0, YB, 1.86)
POSTE = (-.85, 18.55, 2.02)
TAB = (-2.6, 15.6)                       # tablero de niveles
EQUIPO = [(x, y) for y in (14.2, 16.1, 18.0, 19.9, 21.8) for x in (-3.6, -5.5, -7.4)]
FRASES = (("eso", "eso llegó"), ("open", "openclaw"), ("diez", "entre diez"), ("quince", "quince personas"), ("haz", "haz la cuenta"),
          ("nadie", "nadie alcanza"), ("antes", "antes lo lento"), ("ya", "ya no"), ("agente", "un agente escribe"),
          ("minutos", "en minutos"), ("ati", "lo que a ti"), ("tarde", "una tarde"), ("dan", "dan shapiro"), ("niveles", "en niveles"),
          ("nivel3", "en el nivel tres"), ("tres", "nivel tres"), ("escribe2", "el agente escribe y"), ("revisas", "tú lo revisas"),
          ("resume", "él lo resume"), ("diffs", "tu vida son"), ("listas", "listas de cambios"), ("una", "una tras otra"),
          ("dice", "y dice que"), ("atora", "se atora"), ("porque", "porque el cuello"), ("mudo", "se mudó"), ("yano2", "ya no es escribir"),
          ("leer", "es leer"), ("ypasa", "y qué pasa"), ("rapido", "más rápido"), ("faros", "faros midió"), ("f22", "veintidós mil"),
          ("donde", "donde más se"), ("cambios2", "los cambios que entran"), ("sin", "sin que nadie"), ("p31", "treinta y uno"),
          ("errores", "y los errores"), ("p54", "cincuenta y cuatro"), ("corr", "es una correlación"), ("noprueba", "no una prueba"),
          ("pero", "pero dibuja"), ("si", "si ya no"), ("dos", "dos caminos"), ("frenar", "frenar la banda"), ("otra", "o encontrar otra"),
          ("sirve", "sirve"))


def tiempos(T, dur):
    for clave, frase in FRASES:
        c[clave] = T(frase).s
    c["dur"] = dur


def _suave(u):
    u = max(0.0, min(1.0, u))
    return u * u * (3 - 2 * u)


# ------------------------------------------------------------------------------------------ simulación
def _par(esc, t):
    """Lo que manda en la banda en el segundo t: ta = lo que tarda el brazo en escribir una caja, tb = lo que tarda la
    lupa en leerla, v = velocidad de la banda, div = el desvío está abierto, run = 0 con la banda frenada."""
    if esc == "S1":                                             # la apertura: 800 al día
        return {"ta": .9, "tb": 2.4, "v": 2.0, "div": False, "run": 1.0}
    run = 1.0
    if t >= c["frenar"]:
        run = 1 - _suave((t - c["frenar"]) / .7) if t < c["otra"] else _suave((t - c["otra"] - .1) / 1.0)
    if t < c["ya"]:                                             # antes: lo lento era escribir
        return {"ta": 2.4, "tb": .9, "v": 1.5, "div": False, "run": run}
    if t < c["dan"]:                                            # ya no
        return {"ta": .55, "tb": 2.6, "v": 1.8, "div": False, "run": run}
    if t < c["ypasa"]:
        tb = 1.6 if c["escribe2"] - .5 <= t < c["resume"] else 1.3 if c["listas"] - .6 <= t < c["dice"] else 2.6
        return {"ta": 1.0, "tb": tb, "v": 1.8, "div": False, "run": run}
    return {"ta": .5, "tb": 2.2, "v": 1.8 + 1.8 * _suave((t - c["ypasa"] - .4) / 1.4), "div": True, "run": run}


def _nuevo(esc, nobj):
    return {"esc": esc, "k": 0, "t0": -30.0 if esc == "S1" else c["antes"] - 10.0, "lin": [], "sal": [], "des": [], "pila": [],
            "libres": list(range(nobj))[::-1], "nid": 0, "ndes": 0, "pa": 0.0, "pb": 0.0, "ciclo": None, "prev": (0.0, YDROP, ZB),
            "av": 0.0, "ev": []}


def _paso(st, p, t):
    dt, v = DT * p["run"], p["v"]
    st["av"] += v * dt
    for b in st["sal"]:
        b["y"] += v * dt
    for b in [b for b in st["sal"] if b["y"] > 46.0]:
        st["sal"].remove(b)
        st["libres"].append(b["obj"])
    L, i = st["lin"], 0
    while i < len(L):                                           # la fila hacia la lupa
        b = L[i]
        y1 = min(b["y"] + v * dt, YB if i == 0 else L[i - 1]["y"] - S)
        b["quieta"], b["y"] = y1 - b["y"] < .3 * v * dt, y1
        if p["div"] and not b["fijo"] and YDIV - .02 <= b["y"] <= YDIV + .45:
            if i < 2:
                b["fijo"] = True
            elif not st["des"] or st["des"][-1]["q"] >= S:      # la lupa está ocupada: esta se va por fuera
                L.pop(i)
                b["q"], b["mala"] = 0.0, st["ndes"] % 3 == 1
                st["ndes"] += 1
                st["des"].append(b)
                st["ev"].append((t, "desvio"))
                continue
        i += 1
    if L and L[0]["y"] >= YB - 1e-4:                            # la lupa lee la de enfrente
        st["pb"] += dt / p["tb"]
        if st["pb"] >= 1:
            b = L.pop(0)
            b["rev"], st["pb"] = True, 0.0
            st["sal"].append(b)
            st["ev"].append((t, "leida"))
    else:
        st["pb"] = 0.0
    D = st["des"]
    for i, b in enumerate(D):
        b["q"] = min(b["q"] + v * dt, LB if i == 0 else D[i - 1]["q"] - S)
    if D and D[0]["q"] >= LB - 1e-4 and not any(YM - 1.0 < x["y"] < YM + .75 for x in st["sal"]):
        b = D.pop(0)
        b["y"], b["rev"] = YM, False
        st["sal"].append(b)
        st["ev"].append((t, "mala" if b["mala"] else "sale"))
    cy = st["ciclo"]                                            # el brazo escribe una caja en su destino
    if cy is None:
        if p["run"] > .05:
            if not any(b["y"] < YDROP + S and b["quieta"] for b in L):     # la última de la fila sigue avanzando: cabe otra
                tipo, pos = "b", (0.0, YDROP, ZB)
            elif len(st["pila"]) < len(PILA):
                tipo, pos = "p", PILA[len(st["pila"])]
            else:
                tipo = None
            if tipo:
                b = {"id": st["nid"], "obj": st["libres"].pop() if st["libres"] else None, "y": YDROP, "pos": pos, "fijo": False, "quieta": False,
                     "rev": False, "mala": False}
                st["nid"] += 1
                st["ciclo"], st["pa"] = {"tipo": tipo, "pos": pos, "caja": b}, 0.0
    else:
        st["pa"] += dt / p["ta"]
        if st["pa"] >= 1 and (cy["tipo"] == "p" or not any(b["y"] < YDROP + S for b in L)):
            (L if cy["tipo"] == "b" else st["pila"]).append(cy["caja"])
            st["prev"], st["ciclo"], st["pa"] = cy["pos"], None, 0.0
            st["ev"].append((t, "banda" if cy["tipo"] == "b" else "pila"))


_SIM = {}


def _sim(esc, t, nobj=60):
    st = _SIM.get(esc)
    k = int(round((t - (st["t0"] if st else _nuevo(esc, 1)["t0"])) * 30))
    if st is None or st["k"] > k:
        st = _SIM[esc] = _nuevo(esc, nobj)
    while st["k"] < k:
        ts = st["t0"] + st["k"] * DT
        _paso(st, _par(esc, ts), ts)
        st["k"] += 1
    return st


def _desvio(q):
    for (a, b), l in zip(zip(DESVIO, DESVIO[1:]), _LS):
        if q <= l:
            u = q / l
            return a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, -math.atan2(b[0] - a[0], b[1] - a[1])
        q -= l
    return DESVIO[-1][0], DESVIO[-1][1], 0.0


# ---------------------------------------------------------------------------------------------- montaje
def _lupa(K):
    """La lámpara con lupa: un aro de luz sobre la banda. Es la atención de una persona: lee una caja a la vez."""
    K.cilindro("lupa_poste", .026, POSTE[2] - .82, m["acero"], pos=(POSTE[0], POSTE[1], (POSTE[2] + .82) / 2), seg=12)
    K.bloque("lupa_mordaza", (.12, .12, .1), m["negro"], bisel=.01, pos=(POSTE[0], POSTE[1], .86))
    R = o["lupa"] = K.vacio("lupa", POSTE)
    dx, dy, dz = LUPA[0] - POSTE[0], LUPA[1] - POSTE[1], LUPA[2] - POSTE[2]
    m["aro"] = W.luz_mat(K, "lupa_aro", W.CALIDA, 14)
    m["vidrio"] = K.material("lupa_vidrio", (.6, .8, .9), rug=.04, alfa=.1)
    K.cuelga(R, K.cilindro("lupa_codo", .045, .08, m["negro"], pos=(0, 0, 0), seg=14),
             K.cable("lupa_brazo", [(0, 0, 0), (dx * .35, dy * .35, .16), (dx * .72, dy * .72, .1), (dx * .86, dy * .86, dz + .07)], .02, m["acero"]),
             K.toro("lupa_caja", .33, .05, m["negro"], pos=(dx, dy, dz + .035), seg=48),
             K.toro("lupa_aro", .3, .028, m["aro"], pos=(dx, dy, dz - .012), seg=48),
             K.cilindro("lupa_vidrio", .29, .012, m["vidrio"], pos=(dx, dy, dz), seg=40),
             K.bloque("lupa_asa", (.07, .05, .05), m["amarillo"], bisel=.008, pos=(dx * .86, dy * .86, dz + .07)))
    f = o["lupa_foco"] = K.foco("lupa_foco", (dx, dy, dz - .03), (dx, dy, dz - 3), 620, W.CALIDA, cono=54, suave=.35, radio=.05)
    f.parent = R
    m["barrido"] = W.luz_mat(K, "barrido", W.CALIDA, 9)
    o["barrido"] = K.bloque("barrido", (.56, .014, .006), m["barrido"])


def _diffs(K):
    """Cuatro placas de «diff» (renglones verdes y rojos, sin texto) que se posan en las cajas que llegan a la lupa."""
    o["diff"] = []
    for r in range(4):
        R = K.vacio(f"diff{r}")
        barras = []
        K.cuelga(R, K.bloque(f"diff_f{r}", (.52, .52, .008), m["negro"], bisel=.003))
        for j in range(7):
            mat = W.luz_mat(K, f"diff_m{r}{j}", W.VERDE, 3)
            b = K.bloque(f"diff_b{r}{j}", (1.0, .034, .006), mat, pos=(0, .19 - .063 * j, .008))
            b.parent = R
            barras.append((b, mat))
        o["diff"].append((R, barras))


def _desvio_monta(K):
    """La banda de desvío: rodea la lupa por el lado oscuro."""
    for k, ((a, b), l) in enumerate(zip(zip(DESVIO, DESVIO[1:]), _LS)):
        ang = -math.atan2(b[0] - a[0], b[1] - a[1])
        u0, u1 = (.3, 1.06) if k == 0 else (-.06, .7) if k == 2 else (-.02, 1.02)
        ca, cb = [a[j] + (b[j] - a[j]) * u0 for j in (0, 1)], [a[j] + (b[j] - a[j]) * u1 for j in (0, 1)]
        cx, cy, ll = (ca[0] + cb[0]) / 2, (ca[1] + cb[1]) / 2, l * (u1 - u0)
        piezas = [K.bloque(f"dv_goma{k}", (.84, ll, .06), m["goma"], pos=(cx, cy, ZB - .036)),
                  K.bloque(f"dv_pata{k}", (.5, .09, ZB - .1), m["acero"], bisel=.012, pos=(cx, cy, 0), centro=False)]
        for s in (-1, 1):
            ox, oy = s * .45 * math.cos(ang), s * .45 * math.sin(ang)
            lr = ll * (.62 if k != 1 else 1.0)
            sx, sy = (cb[0] - ca[0]) / ll, (cb[1] - ca[1]) / ll
            d = (ll - lr) / 2 * (1 if k == 0 else -1 if k == 2 else 0)
            piezas.append(K.bloque(f"dv_riel{k}{s}", (.07, lr, .16), m["acero"], bisel=.012, pos=(cx + ox + sx * d, cy + oy + sy * d, ZB - .07)))
            piezas.append(K.bloque(f"dv_guarda{k}{s}", (.03, lr, .06), m["amarillo"], bisel=.008, pos=(cx + ox * 1.1 + sx * d, cy + oy * 1.1 + sy * d, ZB + .0)))
        for p in piezas:
            p.rotation_euler = (0, 0, ang)
    for y in (16.6, 18.0, 19.4):
        for s in (-1, 1):
            K.bloque(f"dv_p{y}{s}", (.08, .08, ZB - .14), m["acero"], bisel=.012, pos=(1.75 + s * .42, y, 0), centro=False)


def _tablero(K):
    """Seis interruptores en escalera: los niveles 0 a 5 de Dan Shapiro."""
    x, y = TAB
    K.bloque("tab_placa", (.66, .05, 1.74), m["pilar2"], bisel=.012, pos=(x, y, 1.3))
    K.bloque("tab_marco", (.72, .03, 1.8), m["amarillo"], bisel=.01, pos=(x, y + .03, 1.3))
    for s in (-1, 1):
        K.bloque(f"tab_pata{s}", (.07, .07, .5), m["acero"], bisel=.01, pos=(x + s * .26, y + .02, 0), centro=False)
        K.bloque(f"tab_zap{s}", (.2, .3, .03), m["negro"], bisel=.008, pos=(x + s * .26, y + .02, .015))
    o["niv"] = []
    for k in range(6):
        z = .62 + .27 * k
        mn, mp = W.luz_mat(K, f"tab_n{k}", W.FRIO, .3), W.luz_mat(K, f"tab_p{k}", W.AMBAR, .05)
        tx = K.texto(f"tab_t{k}", str(k), .19, mn, grosor=.004)
        tx.rotation_euler, tx.location = (math.pi / 2, 0, 0), (x - .2, y - .03, z)
        K.bloque(f"tab_b{k}", (.15, .03, .2), m["negro"], bisel=.008, pos=(x + .01, y - .035, z))
        P = K.vacio(f"tab_pal{k}", (x + .01, y - .05, z))
        K.cuelga(P, K.cilindro(f"tab_l{k}", .016, .12, m["acero"], pos=(0, 0, .06), seg=12),
                 K.cilindro(f"tab_k{k}", .028, .05, m["blanco"], pos=(0, 0, .13), seg=14, bisel=.006))
        K.cilindro(f"tab_o{k}", .05, .03, m["negro"], eje="Y", pos=(x + .21, y - .035, z), seg=20)
        K.cilindro(f"tab_pil{k}", .036, .02, mp, eje="Y", pos=(x + .21, y - .055, z), seg=20)
        o["niv"].append((P, mn, mp))
    o["tab_luz"] = K.foco("tab_luz", (x + .3, y - 1.5, 3.1), (x, y, 1.3), 260, (1.0, .9, .8), cono=44, suave=.5, radio=.08)
    o["tab_luz"].data.volume_factor = .15


def monta(K):
    T, dur = W.monta_base(K, AQUI, bancos_estacion=False)
    tiempos(T, dur)
    K.COL = W.C["cajas"]
    W.cajas(K, 30)                                                         # 60 cajas en total
    o["rojas"] = [K.luz(f"roja{j}", "POINT", (0, 0, -50), 0, W.ROJO, .12, sombra=False) for j in range(4)]
    K.COL = W.C["bancos"]
    o["heroe"] = W.banco(K, "heroe", (-1.3, YB), giro=-math.pi / 2)        # el que revisa
    o["equipo"] = [o["heroe"] if (x, y) == (-3.6, 18.0) else W.banco(K, f"eq{i}", (x, y), giro=-math.pi / 2) for i, (x, y) in enumerate(EQUIPO)]
    for b in W.BANCOS:
        W.banco_luz(K, b, 0)
    K.COL = W.C["est"]
    _lupa(K)
    _diffs(K)
    _desvio_monta(K)
    _tablero(K)
    K.bloque("tarima", (1.6, 2.3, .1), m["madera"], bisel=.01, pos=(1.95, 13.7, .05))
    # la salida: un pórtico con un letrero que todavía es una pregunta
    for s in (-1, 1):
        K.bloque(f"sal_p{s}", (.14, .14, 3.6), m["acero"], bisel=.02, pos=(s * 1.05, 31.0, 0), centro=False)
    K.bloque("sal_v", (2.3, .16, .2), m["acero"], bisel=.02, pos=(0, 31.0, 3.6))
    K.bloque("sal_r", (1.5, .07, 1.2), m["negro"], bisel=.02, pos=(0, 30.9, 2.85))
    m["duda"] = W.luz_mat(K, "duda", W.AMBAR, .03)
    tx = K.texto("sal_t", "?", 1.0, m["duda"], grosor=.008)
    tx.rotation_euler, tx.location = (math.pi / 2, 0, 0), (0, 30.86, 2.85)
    K.COL = W.C["hud"]
    for clave, txt, mat, il in (("n800", "800", "hud", 1.0), ("cambios", "CAMBIOS EN UN DÍA", "hud2", 1.2), ("open", "OPENCLAW", "hud", 1.12),
                                ("pers", "10 A 15 PERSONAS", "hud2", 1.15), ("min", "MINUTOS", "hud", 1.15), ("tarde", "UNA TARDE", "hud2", 1.15),
                                ("shap", "DAN SHAPIRO", "hud", 1.12), ("niv3", "NIVEL 3", "hud2", 1.15), ("diffs", "TU VIDA SON DIFFS", "hud", 1.08),
                                ("cuello", "CUELLO DE BOTELLA", "hud2", 1.2), ("leer", "LEER", "hud", 1.1), ("faros", "FAROS", "hud", 1.15),
                                ("f22", "22,000 PROGRAMADORES", "hud2", 1.12), ("p31", "+31%", "hud", 1.0), ("sinrev", "ENTRAN SIN REVISIÓN", "hud2", 1.15),
                                ("p54", "+54%", "hud_rojo", 1.0), ("err", "ERRORES POR PROGRAMADOR", "hud", 1.12),
                                ("corr", "CORRELACIÓN,", "hud", 1.1), ("corr2", "NO PRUEBA", "hud2", 1.15)):
        W.rotulo_nuevo(K, clave, txt, mat, il)


# ---------------------------------------------------------------------------------------------- cuadro
def _pinta(K, st, t, p):
    """Deja cajas, brazo, lupa y placas como van en el estado `st`."""
    for i in range(len(W.CAJAS)):
        W.pon_caja(K, i, None)
    rojas = {}
    for b in st["pila"]:
        if b["obj"] is not None:
            W.pon_caja(K, b["obj"], b["pos"], W.FRIO, .9, giro=.09 * math.sin(b["id"] * 2.4))
    for i, b in enumerate(st["lin"]):
        if b["obj"] is not None:
            lee = i == 0 and b["y"] >= YB - 1e-4
            W.pon_caja(K, b["obj"], (0, b["y"]), W.CALIDA if lee else W.FRIO, 4.5 if lee else 2.4, giro=.05 * math.sin(b["id"] * 1.7))
    for b in st["des"]:
        if b["obj"] is not None:
            x, y, g = _desvio(b["q"])
            W.pon_caja(K, b["obj"], (x, y), W.FRIO, 1.1, giro=g)
    for b in st["sal"]:
        if b["obj"] is None:
            continue
        if b["rev"]:
            W.pon_caja(K, b["obj"], (0, b["y"]), W.VERDE, 4.5)
        elif b["mala"]:
            u = K.tramo(b["y"], YM + .2, YM + 1.6) * K.tramo(t, c["errores"] - .2, c["errores"] + .4)
            W.pon_caja(K, b["obj"], (0, b["y"]), W.mezcla_p(K, W.FRIO, W.ROJO, u), .5 + 9 * u)
            rojas[(b["id"] // 3) % 4] = (b["y"], u)
        else:
            W.pon_caja(K, b["obj"], (0, b["y"]), W.FRIO, .5)
    for j, L in enumerate(o["rojas"]):
        y, u = rojas.get(j, (0, 0))
        K.ve(L, u > .01)
        L.location, L.data.energy = (0, y, ZB + .75), 55 * u
    # el brazo que escribe
    B, cy, prev = W.B[2], st["ciclo"], st["prev"]
    if cy:
        u, d, b = st["pa"], cy["pos"], cy["caja"]
        a = K.in_out(K.clamp(u / .45))
        tip = (K.lerp(prev[0], d[0], a), K.lerp(prev[1], d[1], a), K.lerp(prev[2], d[2], a) + .5 + .38 * math.sin(math.pi * K.clamp(u / .45))
               + (.012 * math.sin(t * 46) if u > .45 else 0))
        if b["obj"] is not None:
            W.pon_caja(K, b["obj"], d, W.AMBAR, 2 + 7 * u, escala=.3 + .7 * K.out_cubic(K.tramo(u, .3, .8)))
        esc = K.clamp((u - .42) * 8) * (1 if p["ta"] > 1.5 else .45) * p["run"]
        W.chispas(K, t, (d[0], d[1], d[2] + .47) if esc > .02 else None, esc, 5, i=0)
        W.brazo_luz(K, B, W.AMBAR, 5 + 14 * K.clamp((u - .4) * 5))
    else:
        tip = (prev[0], prev[1], prev[2] + .85 + .03 * math.sin(t * 1.3))
        W.chispas(K, t, None, i=0)
        W.brazo_luz(K, B, W.FRIO, 4)
    W.brazo_a(B, tip, inclina=.12)
    W.chispas(K, t, None, i=1)
    # la lupa: lee la caja de enfrente; cuando la banda corre de más, intenta seguirlas y no alcanza
    lee = bool(st["lin"]) and st["lin"][0]["y"] >= YB - 1e-4
    sigue = K.tramo(t, c["ypasa"] + .9, c["ypasa"] + 1.5) * (1 - K.tramo(t, c["faros"] - .3, c["faros"] + .6)) if st["esc"] == "S2" else 0
    o["lupa"].rotation_euler = (0, 0, K.vaiven(t, 3.1, .025) + sigue * .42 * math.sin((t - c["ypasa"]) * 5.2))
    K.ve(o["barrido"], lee)
    if lee:
        o["barrido"].location = (0, YB - .24 + .48 * ((st["pb"] * 2.0) % 1.0), ZB + .485)
    for r, (R, barras) in enumerate(o["diff"]):
        b = st["lin"][r] if r < len(st["lin"]) else None
        ve = b is not None and b["y"] > YB - 2.3
        for h in R.children:
            K.ve(h, ve)
        if not ve:
            continue
        rnd = random.Random(b["id"] * 7 + 3)
        e = K.suave(K.tramo(b["y"], YB - 2.3, YB - 1.3))
        R.location, R.scale = (0, b["y"], ZB + .472), (e, e, 1)
        for j, (ob, mat) in enumerate(barras):
            largo, tipo = rnd.uniform(.14, .44), rnd.random()
            ob.scale.x, ob.location.x = largo, -.22 + largo / 2
            K.pon_emision(mat, 3.2 if tipo < .75 else .7, W.VERDE if tipo < .45 else (1.0, .12, .1) if tipo < .75 else (.6, .65, .7))
    W.mueve_banda(st["av"])


def _niveles(K, t):
    """El tablero: los números se encienden al nombrarlos; en el nivel tres suben las palancas 0 a 3; el 4 no prende."""
    for k, (P, mn, mp) in enumerate(o["niv"]):
        num = K.tramo(t, c["niveles"] - .2 + .2 * k, c["niveles"] - .05 + .2 * k)
        on = K.out_back(K.tramo(t, c["tres"] - .42 + .14 * k, c["tres"] - .3 + .14 * k)) if k <= 3 else 0.0
        if k == 4:                                             # intenta subir y se cae: ahí se atora casi todo el mundo
            d = t - c["atora"] + .5
            on = .75 * math.sin(math.pi * K.clamp(d / .55)) ** 2 + .6 * math.sin(math.pi * K.clamp((d - .8) / .5)) ** 2 if 0 < d < 1.3 else 0.0
        P.rotation_euler = (K.lerp(math.pi - .7, .7, on), 0, 0)
        fijo = t >= c["tres"] - .3 + .14 * k
        if k <= 3:
            K.pon_emision(mn, .3 + 2.2 * num + (2.5 if k == 3 and fijo else 0), W.AMBAR if (k == 3 and fijo) else W.FRIO)
            K.pon_emision(mp, .05 + (9 if k == 3 else 2.2) * (1.0 if fijo else 0.0), W.AMBAR)
        else:
            K.pon_emision(mn, .3 + 2.2 * num * (1 - .8 * K.tramo(t, c["tres"], c["tres"] + .4)), W.FRIO)
            K.pon_emision(mp, .05 + (5 * on if k == 4 else 0), W.ROJO)


def cuadro(K, t):
    r1 = K.vaiven(t, 7.3, 1), K.vaiven(t, 9.1, 1, 1.3), K.vaiven(t, 11.7, 1, .4)
    W.apaga_rotulos(K)
    W.fundido(K, t, c["dur"])
    W.banco_ve(K, o["jefe"], False)
    o["relleno"].data.energy = 0
    esc = "S1" if t < c["antes"] - .1 else "S2"
    st = _sim(esc, t, len(W.CAJAS))
    p = _par(esc, t)
    _pinta(K, st, t, p)
    _niveles(K, t)
    W.luces_nave(K, .45)
    W.brazo_ve(K, W.B[3], False)                                # en REVISA no hay brazo: revisa una persona
    for k in (0, 1, 4):
        W.brazo_reposo(K, W.B[k], t, k)
        W.brazo_luz(K, W.B[k], W.FRIO, 3)
        W.estacion_luz(K, k, .12)
    # el letrero ámbar marca dónde se atora la línea
    if esc == "S1":
        e2, e3 = 0.0, 1.0
    elif t < c["porque"] - .1:
        e3 = K.tramo(t, c["ya"] + .1, c["ya"] + .5)
        e2 = 1 - e3
    else:
        e3 = K.tramo(t, c["mudo"], c["mudo"] + .25)
        e2 = 1 - e3
    pulso = 1 + .5 * math.exp(-3 * max(0, t - c["leer"])) * (t >= c["leer"])
    W.estacion_luz(K, 2, .45 + .55 * e2, W.mezcla_p(K, W.FRIO, W.AMBAR, e2))
    W.estacion_luz(K, 3, (.45 + .55 * e3) * pulso, W.mezcla_p(K, W.FRIO, W.AMBAR, e3))
    # las lámparas del equipo: diez fijas y cinco que a veces están (entre diez y quince personas)
    for i, b in enumerate(o["equipo"]):
        if b is o["heroe"]:
            u = 1.0
        elif esc == "S2":
            u = 0.0
        elif i % 3 != 2 or i == 2:
            u = 1.0
        else:
            u = .5 * K.tramo(t, c["quince"] - .1 + .07 * i, c["quince"] + .05 + .07 * i) if t < c["antes"] else 0.0
        W.banco_luz(K, b, u)
    o["lupa_foco"].data.energy = 620
    K.pon_emision(m["aro"], 14)
    K.pon_emision(m["duda"], .03)

    def R(clave, x, y, alto, t0, txt=None, dist=None):
        W.rotulo(K, clave, x, y, alto * K.resorte(K.tramo(t, t0, t0 + .45)), txt, dist)

    if t < c["eso"] - .1:
        # A · 800 CAMBIOS EN UN DÍA: una lupa, y la fila que no se acaba.
        u = t / c["eso"]
        W.camara(K, (-.8 + .03 * r1[0], 20.75 - .35 * u, 1.95 + .02 * r1[1]), (.5, 16.5, 1.3), 30, 2.7, f=2.4)
        n = int(800 * K.clamp((t + .22) / 1.2))
        W.rotulo(K, "n800", -.03, .3, .1 * (1 + .12 * math.exp(-9 * max(0, t - .98)) * (t >= .98)), str(n), dist=2.2)
        R("cambios", -.03, .225, .028, c["eso"] - 2.0, dist=2.2)
    elif t < c["haz"] - .1:
        # B · OPENCLAW: desde arriba, la fila y la pila contra las lámparas del equipo.
        u = K.tramo(t, c["eso"], c["haz"])
        W.camara(K, (2.2 + .05 * r1[0], 6.5 + 2.2 * u, 6.0 - .7 * u), (-2.3, 17.5, .6), 26, 12, f=5.6)
        R("open", -.03, .31, .06, c["open"] - .1, dist=2.5)
        R("pers", -.03, .25, .032, c["diez"] - .1, dist=2.5)
    elif t < c["antes"] - .1:
        # C · HAZ LA CUENTA: la lupa de cerca lee una caja; detrás siguen llegando.
        u = K.in_out(K.tramo(t, c["nadie"] - .2, c["antes"]))
        W.camara(K, (2.7 - 1.7 * u + .03 * r1[0], 17.3 + 1.2 * u, 2.3 + .6 * u), (-.2 + .4 * u, 17.9 - 2.2 * u, 1.3 - .3 * u), 30, 3.0 + 1.2 * u, f=2.8)
        if t < c["nadie"] - .15:
            R("n800", -.03, .33, .07, c["haz"] - .05, "800 CAMBIOS", dist=2.2)
            R("pers", -.03, .265, .034, c["haz"] + .25, dist=2.2)
    elif t < c["agente"] - .1:
        # D · ANTES LO LENTO ERA ESCRIBIR: el brazo tarda en cada caja y la lupa espera. Ya no.
        u = K.tramo(t, c["antes"], c["agente"])
        W.camara(K, (-1.5 + .03 * r1[0], 8.4 + .7 * u, 1.9 + .02 * r1[1]), (.3, 14.5, 1.5), 30, 4.3, f=2.8)
    elif t < c["dan"] - .1:
        # E · MINUTOS contra UNA TARDE: del brazo a la lupa.
        a = K.in_out(K.tramo(t, c["ati"] - .25, c["ati"] + .75))
        W.camara(K, (-2.2 + .03 * r1[0], 13.6 + .3 * a, 1.9), (K.lerp(1.2, 0, a), K.lerp(12.9, 17.7, a), 1.35), 30, K.lerp(3.5, 4.6, a), f=4.0)
        if t < c["ati"] - .2:
            R("min", -.03, .3, .06, c["minutos"] + .1, dist=1.4)
        elif t > c["tarde"] - .1:
            R("tarde", -.03, -.2, .06, c["tarde"], dist=1.6)
    elif t < c["escribe2"] - .1:
        # F y G · LOS NIVELES de Dan Shapiro. En el tres suben las palancas.
        a = K.in_out(K.tramo(t, c["nivel3"] - .3, c["nivel3"] + .6))
        u = K.tramo(t, c["dan"], c["escribe2"])
        W.camara(K, (TAB[0] - .25 + .02 * r1[0], K.lerp(12.85, 13.1, a) + .1 * u, 1.45), (TAB[0] + .04, TAB[1], 1.55), 40, K.lerp(2.75, 2.5, a), f=4.0)
        if t < c["nivel3"] - .15:
            R("shap", -.03, .37, .045, c["dan"] + .05, dist=1.5)
        else:
            R("niv3", -.03, .37, .05, c["tres"] - .05, dist=1.5)
    elif t < c["resume"] - .1:
        # G2 · EL AGENTE ESCRIBE Y TÚ LO REVISAS TODO: cada caja pasa por la lupa y sale en verde.
        u = K.tramo(t, c["escribe2"], c["resume"])
        W.camara(K, (-.8 + .03 * r1[0], 20.9 - .4 * u, 2.0), (.5, 16.5, 1.3), 32, 2.9, f=2.6)
    elif t < c["dice"] - .1:
        # H · TU VIDA SON DIFFS: desde arriba, por la lupa. Una tras otra.
        u = K.tramo(t, c["resume"], c["dice"])
        W.camara(K, (-.04 + .02 * r1[0], 17.72 + .02 * r1[1], 3.75 - .35 * u), (0, YB + .06, 1.3), 40, 2.2, f=4.0, giro=.05 * r1[2])
        o["lupa_foco"].data.energy = 110                       # desde arriba el foco rebota en la placa y la quema
        K.pon_emision(m["aro"], 5)
        R("diffs", -.03, .36, .05, c["diffs"] - .05, dist=1.25)
    elif t < c["porque"] - .1:
        # I · AHÍ SE ATORA CASI TODO EL MUNDO: el 4 intenta prender y se cae.
        u = K.tramo(t, c["dice"], c["porque"])
        W.camara(K, (TAB[0] + .3 + .02 * r1[0], 13.15 + .25 * u, 1.5), (TAB[0] + .02, TAB[1], 1.52), 40, 2.45, f=4.0)
        R("niv3", -.03, .37, .05, c["dice"] - 1.0, dist=1.5)
    elif t < c["ypasa"] - .1:
        # J · EL CUELLO DE BOTELLA SE MUDÓ: el ámbar pasa de ESCRIBE a REVISA.
        u = K.in_out(K.tramo(t, c["porque"], c["ypasa"]))
        W.camara(K, (-3.3 + .5 * u + .04 * r1[0], 6.9 + 1.6 * u, 4.3 - .6 * u), (.4 - .2 * u, 15.5 + 1.5 * u, 1.6), K.lerp(26, 31, u), 9, f=5.6)
        R("cuello", -.03, -.2, .03, c["porque"] + .3, dist=2.5)
        if t > c["leer"] - .1:
            R("leer", -.03, -.12, .085, c["leer"], dist=2.5)
    elif t < c["faros"] - .1:
        # K · LA BANDA CORRE MÁS RÁPIDO QUE TUS OJOS: las cajas se van por el desvío y la lupa no las alcanza.
        u = K.tramo(t, c["ypasa"], c["faros"])
        W.camara(K, (-.9 + .03 * r1[0], 13.3 + .7 * u, 2.5 - .2 * u), (.75, 17.6, 1.0), 24, 5.0, f=4.0)
    elif t < c["cambios2"] - .1:
        # L1 · FAROS: desde arriba, la corriente rodea la luz.
        u = K.tramo(t, c["faros"], c["cambios2"])
        W.camara(K, (3.6 - .5 * u + .04 * r1[0], 11.5 + 1.8 * u, 6.2 - .9 * u), (.5, 18.3, .8), 24, 9, f=5.6)
        R("faros", -.03, .36, .06, c["faros"], dist=2.5)
        R("f22", -.03, .3, .03, c["f22"] - .1, dist=2.5)
    elif t < c["errores"] + .45:
        # L2 · SIN QUE NADIE LOS REVISE: por el desvío, a oscuras; la luz queda al fondo.
        u = K.tramo(t, c["cambios2"], c["errores"] + .45)
        W.camara(K, (4.3 + .03 * r1[0], 19.1 - 1.0 * u, 1.9 + .02 * r1[1]), (0, 17.9, 1.2), 28, 4.3, f=3.2)
        o["relleno"].location, o["relleno"].data.energy = (5.5, 17, 5), 260
        K.apunta(o["relleno"], (1.75, 18, 1))
        R("sinrev", -.03, .235, .03, c["sin"], dist=1.8)
        R("p31", -.03, .31, .1, c["p31"], dist=1.8)
    elif t < c["corr"] - .1:
        # L3 · ERRORES: a la salida, algunas cajas vienen rojas por dentro.
        u = K.tramo(t, c["errores"], c["corr"])
        W.camara(K, (-.95 + .03 * r1[0], 25.9 - .5 * u, 1.5), (.1, 21.5, 1.1), 30, 3.4, f=2.8)
        R("err", -.03, .225, .028, c["errores"] + .5, dist=2.3)
        R("p54", -.03, .3, .1, c["p54"], dist=2.3)
    elif t < c["si"] - .1:
        # M · CORRELACIÓN, NO PRUEBA: la planta del problema, vista desde arriba.
        u = K.tramo(t, c["corr"], c["si"])
        W.camara(K, (.7 + .05 * r1[0], 17.4, 6.3 - .7 * u), (.7, 18.1, .9), 20, 5.2, f=5.6, giro=.03 * r1[2])
        if t < c["pero"] + .9:
            R("corr", -.03, -.14, .042, c["corr"] + .3, dist=2.0)
            R("corr2", -.03, -.2, .042, c["noprueba"], dist=2.0)
    elif t < c["frenar"] - .1:
        # N · SI YA NO PUEDES LEERLO TODO: el banco, la silla vacía, una caja bajo la lupa; detrás pasa la corriente.
        u = K.tramo(t, c["si"], c["frenar"])
        W.camara(K, (-2.7 + .03 * r1[0], 16.3 + .4 * u, 1.72), (-.5, 18.0, 1.25), 32, 2.7, f=2.6)
    elif t < c["otra"] - .1:
        # O · FRENAR LA BANDA.
        u = K.tramo(t, c["frenar"], c["otra"])
        W.camara(K, (-3.4 + .03 * r1[0], 13.0 + .2 * u, 2.4), (.6, 17.5, 1.1), 26, 6, f=4.0)
    else:
        # P · O ENCONTRAR OTRA FORMA DE SABER: la salida, y un letrero que todavía es una pregunta.
        u = K.tramo(t, c["otra"], c["dur"])
        W.camara(K, (-.95 + .03 * r1[0], 25.5 + 1.2 * u, 1.45 + .15 * u), (0, 31, 2.1), 28, 5.2, f=3.2)
        d = t - c["sirve"]
        K.pon_emision(m["duda"], .03 + 6.5 * K.tramo(d, 0, .1) * (.25 if .16 < d < .25 or .34 < d < .39 else 1))
