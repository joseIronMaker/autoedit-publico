"""f06 · La luz que no se apaga. Las fábricas que funcionan no apagaron todo: eligieron qué luz dejar prendida.

Geografía (la banda corre hacia +Y por x = 0; la luz es la atención humana):
  entrada (y -11 a -5): DESVÍO de rodillos a la izquierda con lámpara de inspección + banco «jefe» con la caja del candado
  MEDIDOR de tokens (x -1.15, y -3) · estaciones 0-4 del mundo (y 0, 6, 12, 18, 24) con sus bancos · TORRETA roja sobre
  el pórtico de ESCRIBE (y 12.9) · BODEGA de estantes al fondo (y 30-42): el programa ya entregado, que nadie leyó.

Planos: A la nave se apaga foco por foco, de lejos hacia la cámara (HumanLayer, julio 2025)
  B1 a oscuras: ESCRIBE y REVISA trabajan solos · B2 el banco apagado, la silla vacía · C torreta roja: la banda frena en seco
  D una linterna entra a la bodega · E desde arriba: un charquito de luz, caja por caja (casi 2 semanas)
  F1 vuelven los focos · F2 se prende el banco de REVISA · F3 se prende el de PLANEA y el brazo espera
  G el medidor: $1,000 al día (StrongDM) y $250,000 al mes (CodeRabbit) · H la nave se apaga otra vez y sigue caminando
  I1 Robinhood: lote de 10; 6 siguen de largo en lo oscuro, 4 se desvían a la lámpara · I2 el candado lo abre una persona
  J Warp: dos lámparas en la nave oscura, EL PLAN y EL RESULTADO · K1 desde arriba: tres luces · K2 las máquinas comprueban
  K3 el banco que decide · L Fanuc (el plano con que abrió la serie): 30 días, la soldadura se detiene, se prende una lámpara
  M la nave se apaga foco por foco, como al principio; los bancos, uno por uno; queda UNA lámpara.
"""
import math
import random
import sys
from pathlib import Path

AQUI = Path(__file__).parent
sys.path.insert(0, str(AQUI.parents[1] / "series" / "fabrica"))
import mundo as W  # noqa: E402

o, m, c = W.o, W.m, {}
Z = W.Z_BANDA
V, ESP, N_FLUJO = 1.6, 3.0, 20            # la banda: m/s, separación de cajas, cajas en circulación (20 x 3 = toda la banda)
NIVEL = .6                                # focos de la nave cuando están prendidos
TX, TY, TZ = .75, 12.9, 3.7               # torreta, sobre la viga del pórtico de ESCRIBE
RX, RY0, RY1 = (-7.6, -5.2, -2.8), 30.0, 42.0   # estantes de la bodega; el pasillo de la linterna va por x = PAS
PAS = -4.0
MX, MY = -1.15, -3.0                      # medidor
DX, DY0, DY1, YD = -1.5, -10.5, -5.5, -10.4     # desvío: carril de rodillos y punto donde la caja se sale de la banda
JX, JY = -3.0, -7.0                       # banco «jefe», junto al desvío
AMB = (1, 3, 5, 7)                        # de cada lote de 10, las 4 que SÍ pasan por una persona (6 de cada 10 no)
SLOT = [-6.2 - .72 * j for j in range(4)]  # dónde se forman bajo la lámpara
V_LOTE, ESP_LOTE = 3.3, 1.1
CAM = {}


# ------------------------------------------------------------------------------------------ construcción
def _bloques(K, nombre, lista, mat, bisel=0.0):
    """Muchas cajas (cx, cy, cz, sx, sy, sz) en UNA malla: la bodega son 180 cajas y no puede ser 180 objetos."""
    v, ca = [], []
    for cx, cy, cz, sx, sy, sz in lista:
        i, x, y, z = len(v), sx / 2, sy / 2, sz / 2
        v += [(cx - x, cy - y, cz - z), (cx + x, cy - y, cz - z), (cx + x, cy + y, cz - z), (cx - x, cy + y, cz - z),
              (cx - x, cy - y, cz + z), (cx + x, cy - y, cz + z), (cx + x, cy + y, cz + z), (cx - x, cy + y, cz + z)]
        ca += [(i, i + 3, i + 2, i + 1), (i + 4, i + 5, i + 6, i + 7), (i, i + 1, i + 5, i + 4), (i + 1, i + 2, i + 6, i + 5),
               (i + 2, i + 3, i + 7, i + 6), (i + 3, i, i + 4, i + 7)]
    ob = K.malla(nombre, v, ca, mat, liso=False)
    if bisel:
        b = ob.modifiers.new("bisel", "BEVEL")
        b.width, b.segments = bisel, 2
    return ob


def _bodega(K):
    """Estantes llenos de cajas ya entregadas: el programa. Nadie las abrió; ninguna trae luz."""
    rnd = random.Random(6)
    niveles = (.12, 1.07, 2.02, 2.97)
    cy = (RY0 + RY1) / 2
    for r, x in enumerate(RX):
        fierro = [(x, cy, z, .8, RY1 - RY0, .05) for z in niveles]
        for k in range(7):
            for s in (-1, 1):
                fierro.append((x + s * .37, RY0 + 2.0 * k, 1.95, .07, .07, 3.9))
        _bloques(K, f"est_fierro{r}", fierro, m["acero"], .008)
        azules, grises, fajas = [], [], []
        for z0 in niveles:
            for j in range(15):
                if rnd.random() < .12:
                    continue
                s, h = rnd.uniform(.5, .68), rnd.uniform(.4, .7)
                bx, by = x + rnd.uniform(-.05, .05), RY0 + .4 + .8 * j + rnd.uniform(-.05, .05)
                (azules if rnd.random() < .7 else grises).append((bx, by, z0 + .025 + h / 2, s, s, h))
                if rnd.random() < .7:
                    fajas.append((bx, by, z0 + .025 + h * .62, s + .03, s + .03, .05))
        _bloques(K, f"est_azul{r}", azules, m["caja"], .03)
        _bloques(K, f"est_gris{r}", grises, m["pilar2"], .03)
        _bloques(K, f"est_faja{r}", fajas, m["amarillo"], .008)
    o["linterna"] = K.foco("linterna", (PAS, RY0 - 2, 1.4), (PAS, RY0 + 4, 1.4), 1200, (1.0, .93, .8), cono=44, suave=.5, radio=.02)
    o["linterna"].data.volume_factor = 1.0


def _torreta_monta(K):
    m["torreta"] = W.luz_mat(K, "torreta", W.ROJO, 0)
    K.cilindro("to_base", .1, .07, m["negro"], pos=(TX, TY, TZ + .035), seg=24, bisel=.01)
    K.cilindro("to_lente", .08, .15, m["torreta"], pos=(TX, TY, TZ + .145), seg=24)
    K.cilindro("to_tapa", .09, .03, m["negro"], pos=(TX, TY, TZ + .235), seg=24, bisel=.008)
    o["torreta_haz"] = []
    for i in range(2):                                         # dos haces opuestos que barren la niebla
        L = K.foco(f"to_haz{i}", (TX, TY, TZ + .15), (TX, TY + 5, TZ - .8), 0, W.ROJO, cono=40, suave=.5, radio=.05)
        L.data.use_shadow = False
        o["torreta_haz"].append(L)
    o["torreta_luz"] = K.luz("to_luz", "POINT", (TX, TY - .3, TZ + .15), 0, W.ROJO, .1, sombra=False)


def _medidor_monta(K):
    """Medidor de consumo: disco que gira con una marca roja (como el de la luz de una casa) y contador de dólares."""
    R = o["medidor"] = K.vacio("medidor", (MX, MY, 0))
    m["med_cta"] = W.luz_mat(K, "med_cta", W.AMBAR, 3.0)
    m["med_txt"] = W.luz_mat(K, "med_txt", W.FRIO, 1.3)
    m["med_led"] = W.luz_mat(K, "med_led", W.AMBAR, .2)
    m["med_marca"] = W.luz_mat(K, "med_marca", W.ROJO, 5)
    cta = o["cta"] = K.texto("med_cuenta", "$0", .115, m["med_cta"], grosor=.003)
    cta.rotation_euler, cta.location = (math.pi / 2, 0, 0), (0, -.166, 1.795)
    tok = K.texto("med_tokens", "TOKENS", .05, m["med_txt"], grosor=.002, interletra=1.25)
    tok.rotation_euler, tok.location = (math.pi / 2, 0, 0), (0, -.154, 1.955)
    p = [K.bloque("med_poste", (.1, .1, 1.15), m["acero"], bisel=.012, pos=(0, 0, 0), centro=False),
         K.bloque("med_zap", (.3, .3, .03), m["negro"], bisel=.008, pos=(0, 0, .015)),
         K.bloque("med_placa", (.66, .05, 1.0), m["negro"], bisel=.012, pos=(0, .03, 1.55)),
         K.bloque("med_cuerpo", (.58, .16, .92), m["acero"], bisel=.02, pos=(0, -.07, 1.55)),
         K.bloque("med_vent", (.48, .012, .2), m["negro"], bisel=.004, pos=(0, -.152, 1.8)),
         K.bloque("med_ran", (.48, .012, .075), m["negro"], bisel=.004, pos=(0, -.152, 1.33)),
         K.bloque("med_born", (.5, .05, .13), m["negro"], bisel=.012, pos=(0, -.16, 1.165)),
         K.bloque("med_led", (.035, .012, .035), m["med_led"], bisel=.006, pos=(.22, -.154, 1.52)), cta, tok]
    for sx in (-1, 1):
        for sz in (1.12, 1.98):
            p.append(K.cilindro(f"med_tor{sx}{sz}", .014, .012, m["negro"], eje="Y", pos=(sx * .26, -.154, sz), seg=8))
        cb = K.cable(f"med_cable{sx}", [(sx * .13, -.13, 1.1), (sx * .16, -.1, .62), (sx * .22, .06, .2), (sx * .5, .3, .02)], .016, m["goma"])
        p.append(cb)
    K.cuelga(R, *p)
    D = o["disco"] = K.vacio("med_disco_g", (0, -.15, 1.33), R)
    K.cuelga(D, K.cilindro("med_disco", .2, .012, m["blanco"], pos=(0, 0, 0), seg=48, bisel=.003),
             K.bloque("med_marca", (.05, .035, .016), m["med_marca"], pos=(.175, 0, 0)))
    for k in range(1, 8):                                      # rayas del disco: sin ellas no se ve que gira
        a = k * math.pi / 4
        ry = K.bloque(f"med_raya{k}", (.07, .012, .014), m["negro"], pos=(.16 * math.cos(a), .16 * math.sin(a), 0))
        ry.rotation_euler = (0, 0, a)
        ry.parent = D


def _desvio_monta(K):
    """Carril de rodillos paralelo a la banda: ahí se forman las cajas que SÍ revisa una persona, bajo una lámpara."""
    cy, largo = (DY0 + DY1) / 2, DY1 - DY0
    for s in (-1, 1):
        K.bloque(f"dv_larg{s}", (.07, largo, .16), m["acero"], bisel=.012, pos=(DX + s * .42, cy, .82))
        for k in range(3):
            K.bloque(f"dv_pata{s}{k}", (.07, .07, .74), m["acero"], bisel=.01, pos=(DX + s * .42, DY0 + .3 + k * (largo - .6) / 2, 0), centro=False)
    n = int(largo / .28)
    for k in range(n):
        K.cilindro(f"dv_rod{k}", .045, .78, m["acero"], eje="X", pos=(DX, DY0 + .16 + k * .28, .852), seg=14)
    K.bloque("dv_tope", (.9, .06, .22), m["amarillo"], bisel=.012, pos=(DX, DY1 + .03, .98))
    K.bloque("dv_puente", (.5, 1.8, .02), m["acero"], bisel=.004, pos=(-.87, YD + .55, .888))
    G = o["desviador"] = K.vacio("desviador", (.78, YD - .45, Z + .14))
    K.cuelga(G, K.bloque("dv_barra", (.05, 1.45, .14), m["amarillo"], bisel=.012, pos=(0, .725, 0)),
             K.cilindro("dv_eje", .06, .2, m["negro"], pos=(0, 0, 0), seg=18, bisel=.01))
    K.bloque("dv_poste", (.1, .1, Z + .06), m["acero"], bisel=.012, pos=(.78, YD - .45, 0), centro=False)
    # la lámpara de inspección, colgada sobre la fila
    m["insp"] = W.luz_mat(K, "insp", W.CALIDA, .02)
    K.cilindro("insp_cable", .012, 9.2, m["negro"], pos=(-1.7, -7.25, 7.42), seg=8)
    K.cilindro("insp_pant", .24, .2, m["amarillo"], pos=(-1.7, -7.25, 2.72), seg=28, r2=.08, bisel=.008)
    K.cilindro("insp_bulbo", .17, .015, m["insp"], pos=(-1.7, -7.25, 2.615), seg=24)
    o["insp"] = K.foco("insp", (-1.7, -7.25, 2.6), (-1.7, -7.25, .9), 0, W.CALIDA, cono=66, suave=.5, radio=.08)
    o["insp"].data.volume_factor = .6


def _candado_monta(K):
    """Sobre el banco «jefe»: una caja de acero con candado. Lo delicado no pasa por la banda: lo abre una persona."""
    b = o["jefe"]
    R = b["raiz"]
    m["cand_led"] = W.luz_mat(K, "cand_led", W.ROJO, 4)
    p = [K.bloque("cf_cuerpo", (.44, .3, .26), m["acero"], bisel=.018, pos=(-.12, .02, .962)),
         K.bloque("cf_tapa", (.46, .32, .035), m["negro"], bisel=.01, pos=(-.12, .02, 1.108)),
         K.bloque("cf_aldaba", (.07, .014, .13), m["negro"], bisel=.004, pos=(-.12, -.137, 1.04)),
         K.bloque("cf_cand", (.11, .04, .09), m["amarillo"], bisel=.012, pos=(-.12, -.165, .97)),
         K.bloque("cf_led", (.032, .008, .016), m["cand_led"], pos=(-.12, -.188, .955))]
    for sx in (-1, 1):
        p.append(K.bloque(f"cf_asa{sx}", (.02, .1, .03), m["negro"], bisel=.006, pos=(-.12 + sx * .23, .02, 1.0)))
    G = o["grillete"] = K.vacio("cf_grillete", (-.084, -.165, 1.015), R)
    aro = K.toro("cf_aro", .036, .009, m["blanco"], pos=(-.036, 0, 0), eje="Y", seg=28, seg2=10)
    aro.parent = G
    luz = o["cand_luz"] = K.luz("cand_luz", "POINT", (-.12, -.7, 1.2), 0, W.CALIDA, .08, sombra=False)
    K.cuelga(R, *p, luz)
    b["partes"] += p + [aro]


def monta(K):
    T, dur = W.monta_base(K, AQUI)
    K.COL = W.C["est"]
    o["prod"] = W.brazo(K, "producto", (0, 6.0), color="blanco")          # Fanuc: el robot que están armando (como en f01)
    o["prod"]["raiz"].location.z = Z + .1
    o["prod"]["raiz"].scale = (.46, .46, .46)
    o["tarima"] = K.bloque("tarima", (.8, .8, .1), m["madera"], bisel=.01, pos=(0, 6.0, Z + .05))
    W.C["luz6"] = K.decorado("luz6")
    _torreta_monta(K)
    _medidor_monta(K)
    _desvio_monta(K)
    K.COL = W.C["bancos"]
    o["jefe"]["raiz"].location, o["jefe"]["raiz"].rotation_euler = (JX, JY, 0), (0, 0, -math.pi / 2)
    _candado_monta(K)
    W.C["bodega"] = K.decorado("bodega")
    _bodega(K)
    K.COL = W.C["hud"]
    for clave, txt, mat, il in (("fecha", "JULIO 2025", "hud2", 1.2), ("hl", "HUMANLAYER", "hud", 1.1),
                                ("nadie", "NADIE LEYENDO", "hud", 1.1), ("caido", "SITIO CAÍDO", "hud_rojo", 1.1),
                                ("dex", "DEX HORTHY", "hud2", 1.2), ("sem", "CASI 2 SEMANAS", "hud", 1.08),
                                ("quien", "STRONGDM", "hud", 1.12), ("unidad", "AL DÍA", "hud2", 1.2),
                                ("rob", "ROBINHOOD", "hud2", 1.2), ("seis", "6 DE CADA 10", "hud", 1.05),
                                ("datos", "CAMBIOS A SUS DATOS", "hud2", 1.15), ("perm", "PERMISOS DELICADOS", "hud", 1.1),
                                ("warp", "WARP", "hud", 1.15), ("plan", "EL PLAN", "hud2", 1.2), ("res", "EL RESULTADO", "hud2", 1.2),
                                ("noap", "NO APAGARON TODO", "hud", 1.1), ("decidir", "DECIDIR", "hud", 1.15),
                                ("fanuc", "FANUC", "hud2", 1.25), ("dias", "30 DÍAS", "hud", 1.0), ("nopara", "NO PARA SIEMPRE", "hud2", 1.2)):
        W.rotulo_nuevo(K, clave, txt, mat, il)
    for clave, frase in (("hl", "humanlayer apagó"), ("apago", "apagó la luz"), ("completo", "por completo"),
                         ("ag1", "agentes escribiendo"), ("ag2", "agentes revisando"), ("nadie", "y nadie leyendo"),
                         ("meses", "meses después"), ("sitio", "su sitio"), ("cayo", "se cayó"), ("ypara", "y para arreglarlo"),
                         ("fund", "su fundador"), ("dex", "dex horthy"), ("casi", "casi dos semanas"),
                         ("volv", "volvieron a prender"), ("hoy", "hoy revisan"), ("revisan", "revisan otra"),
                         ("ydec", "y deciden"), ("deciden", "deciden más"), ("empiece", "empiece"), ("cuenta", "y está la"),
                         ("sdm", "strongdm dice"), ("mil", "mil dólares"), ("diarios", "diarios en"), ("poring", "por ingeniero"),
                         ("dir", "el director"), ("cr", "coderabbit dice"), ("cuarto", "un cuarto"), ("millon", "millón al"),
                         ("almes", "al mes"), ("ahora", "ahora mira"), ("rob", "en robinhood"), ("rob2", "robinhood seis"),
                         ("seis", "seis de cada"), ("cambios", "cambios a sus"), ("pero", "pero los permisos"),
                         ("perm", "permisos delicados"), ("decide", "decide una persona"), ("warp", "en warp"), ("warp2", "warp una"), ("yuna", "y una persona"),
                         ("plan", "revisa el plan"), ("elplan", "el plan"), ("res", "revisa el resultado"), ("elres", "el resultado"),
                         ("estas", "estas no"), ("apagaron2", "apagaron lo que"), ("ydej", "y dejaron"), ("decidir", "decidir"),
                         ("te", "te acuerdas"), ("trabaja", "trabaja sola"), ("hasta", "hasta treinta"), ("treinta2", "treinta no"),
                         ("nopara", "no para siempre"), ("preg", "la pregunta"), ("apagar", "apagar la luz"), ("es", "es cuál"),
                         ("cual", "cuál dejas"), ("dejas", "dejas prendida"), ("prend", "prendida")):
        c[clave] = T(frase).s
    c["dur"] = dur
    c["para"], c["arranca"] = c["sitio"], c["volv"] + .2                   # la banda frena en seco y vuelve a caminar
    # velocidad del disco del medidor (vueltas por segundo) a lo largo de la pieza
    c["disco"] = [(0, .15), (c["cuenta"], .25), (c["mil"] - 1.3, .5), (c["mil"], 1.4), (c["dir"], 1.4), (c["cuarto"], 2.0),
                  (c["millon"], 4.5), (c["ahora"], 4.5), (c["ahora"] + 1.2, .6), (dur + 1, .6)]


# ------------------------------------------------------------------------------------------- utilerías
def _cam(K, pos, obj, lente, foco, f=2.0):
    W.camara(K, pos, obj, lente, foco, f=f)
    CAM.update(p=pos, o=obj, l=lente)


def _proy(p):
    """Punto del mundo → (x, y) en fracción del cuadro y profundidad, con la cámara que dejó `_cam` (sin giro)."""
    px, py, pz = CAM["p"]
    fx, fy, fz = CAM["o"][0] - px, CAM["o"][1] - py, CAM["o"][2] - pz
    n = math.sqrt(fx * fx + fy * fy + fz * fz)
    fx, fy, fz = fx / n, fy / n, fz / n
    h = math.hypot(fx, fy)
    dx, dy, dz = p[0] - px, p[1] - py, p[2] - pz
    d = dx * fx + dy * fy + dz * fz
    H = 2 * 18 / CAM["l"]
    return (dx * fy - dy * fx) / h / d / (H * 9 / 16), (-dx * fz * fx / h - dy * fz * fy / h + dz * h) / d / H, d


def _r(K, clave, x, y, alto, t, t0, txt=None, dist=None):
    W.rotulo(K, clave, x, y, alto * K.resorte(K.tramo(t, t0, t0 + .45)), txt, dist)


def _relleno(K, pos, a, e):
    o["relleno"].location, o["relleno"].data.energy = pos, e
    K.apunta(o["relleno"], a)


def _integ(t, nodos):
    a = 0.0
    for (t0, v0), (t1, v1) in zip(nodos, nodos[1:]):
        if t <= t0:
            break
        tt = min(t, t1)
        a += (v0 + v0 + (v1 - v0) * (tt - t0) / (t1 - t0)) / 2 * (tt - t0)
    return a


def _av(t):
    """Metros que ha corrido la banda: camina, frena en seco cuando el sitio se cae y arranca al volver la luz."""
    ts, tr = c["para"], c["arranca"]
    if t < ts:
        return V * t
    a = V * ts
    if t < ts + .35:
        d = t - ts
        return a + V * (d - d * d / .7)
    a += V * .175
    if t < tr:
        return a
    if t < tr + 1:
        return a + V * (t - tr) ** 2 / 2
    return a + V * .5 + V * (t - tr - 1)


def _flujo(K, t, color=W.FRIO, fuerza=2.5):
    """Cajas espaciadas por toda la banda. `color` puede ser una función de y. Devuelve sus posiciones."""
    a = _av(t)
    ys = []
    for i in range(N_FLUJO):
        y = W.Y0 + (i * ESP + a) % (ESP * N_FLUJO)
        ys.append(y)
        col = color(y) if callable(color) else color
        W.pon_caja(K, i, (0, y), col, fuerza if col == W.FRIO else 5.0)
    W.mueve_banda(a)
    return ys


def _punto(K, ys, k):
    """Dónde debe estar la punta del brazo k para acompañar la caja que pasa por su estación."""
    ye = W.EST_Y[k]
    dy = min((y - ye for y in ys), key=abs)
    w = math.cos(math.pi * K.clamp(dy / ESP, -.5, .5)) ** 2
    return (0, ye + dy * w, Z + .5 + .6 * (1 - w) ** .7), w, dy


def _trabaja(K, t, ys, k, color=W.FRIO):
    p, w, dy = _punto(K, ys, k)
    W.brazo_a(W.B[k], p, inclina=.25 * dy / ESP)
    W.brazo_luz(K, W.B[k], color, 4 + 14 * w ** 3)
    W.estacion_luz(K, k, .35 + .65 * w ** 2, color)
    return w


def _linea(K, t, color=W.FRIO):
    ys = _flujo(K, t, color)
    for k in range(5):
        _trabaja(K, t, ys, k)
    return ys


def _ola(K, t, t0, t1, prende=False, hasta=48.0):
    """Los focos de la nave se apagan (o se prenden) uno por uno. Apagar: de lejos (y = 48) hacia la cámara, entre t0 y t1.
    Prender: de la cámara hacia el fondo. Devuelve la función que dice cuándo le toca a un foco en y."""
    def cuando(y):
        u = K.clamp(y / hasta) if prende else K.clamp((hasta - y) / hasta)
        return K.lerp(t0, t1, u)
    for i, (y, *_resto) in enumerate(W.LAMP):
        u = K.tramo(t, cuando(y), cuando(y) + .14)
        W.luz_nave(K, i, NIVEL * (u if prende else 1 - u))
    return cuando


def _linterna(K, pos, a=None, fuerza=1200, niebla=1.0):
    L = o["linterna"]
    K.ve(L, pos is not None)
    if pos is None:
        return
    L.location = pos
    K.apunta(L, a)
    L.data.energy = fuerza
    L.data.volume_factor = niebla


def _torreta(K, t, u):
    on = u > .01
    K.pon_emision(m["torreta"], 8 * u * (.75 + .25 * math.sin(t * 31)) + .03, W.ROJO)
    for i, L in enumerate(o["torreta_haz"]):
        K.ve(L, on)
        if on:
            a = 2 * math.pi * 1.15 * t + math.pi * i
            K.apunta(L, (TX + 5 * math.cos(a), TY + 5 * math.sin(a), TZ - .8))
            L.data.energy = 3200 * u
    K.ve(o["torreta_luz"], on)
    o["torreta_luz"].data.energy = 260 * u


def _insp(K, u):
    o["insp"].data.energy = 300 * u
    K.ve(o["insp"], u > .003)
    K.pon_emision(m["insp"], 30 * u + .02)


def _candado(K, u, luz=0.0):
    """u = 0 cerrado (rojo); u = 1 abierto (verde): el grillete sube y gira."""
    o["grillete"].location.z = 1.015 + .032 * u
    o["grillete"].rotation_euler = (0, 0, -1.0 * u)
    K.pon_emision(m["cand_led"], 5, W.VERDE if u > .5 else W.ROJO)
    o["cand_luz"].data.energy = luz
    K.ve(o["cand_luz"], luz > .01)


def _medidor(K, t, n=0):
    a = 2 * math.pi * _integ(t, c["disco"])
    o["disco"].rotation_euler = (0, 0, -a)
    txt = f"${int(round(n)):,}"
    if o["cta"].data.body != txt:
        o["cta"].data.body = txt
    K.pon_emision(m["med_led"], 7 if a % (2 * math.pi) < .9 else .2)


def _lote(K, tb):
    """Robinhood: un lote de 10 cajas entra a la banda. 6 siguen de largo, a oscuras (verde); 4 las saca el desviador
    al carril de la lámpara (ámbar) y ahí se forman. Devuelve cuánto está cruzado el desviador (0..1)."""
    w = 0.0
    for k in range(10):
        s = -15.6 + V_LOTE * tb - k * ESP_LOTE
        if s < W.Y0 + .35:
            continue
        if k in AMB:
            sl = SLOT[AMB.index(k)]
            if s > sl - .6:
                q = K.clamp((s - (sl - .6)) / 1.2)
                y = sl - .6 + .6 * (1 - (1 - q) ** 2)
            else:
                y = s
            w = max(w, K.suave((s - (YD - 1.1)) / .5) * (1 - K.suave((s - (YD + .9)) / .4)))
            W.pon_caja(K, k, (DX * K.suave((y - YD) / 1.1), y), W.AMBAR, 5)
        else:
            W.pon_caja(K, k, (0, s), W.VERDE, 5)
    return w


def _fila(K):
    """Las 4 cajas ya formadas bajo la lámpara de inspección (planos posteriores al lote)."""
    for j, y in enumerate(SLOT):
        W.pon_caja(K, 20 + j, (DX, y), W.AMBAR, 5)


CAM_A = ((-1.6, 1.3, 2.3), (0, 12, 1.8))                       # el encuadre que abre y cierra el capítulo


# ----------------------------------------------------------------------------------------------- cuadro
def cuadro(K, t):
    r1 = K.vaiven(t, 7.3, 1), K.vaiven(t, 9.1, 1, 1.3), K.vaiven(t, 11.7, 1, .4)
    W.apaga_rotulos(K)
    W.fundido(K, t, c["dur"])
    for i in range(W.N_CAJAS):
        W.pon_caja(K, i, None)
    for i in (0, 1):
        W.chispas(K, t, None, i=i)
    o["relleno"].data.energy = 0
    W.luces_nave(K, 0)
    for k in range(5):
        W.banco_ve(K, W.BANCOS[k], True)
        W.banco_luz(K, W.BANCOS[k], 0)
        W.brazo_ve(K, W.B[k], True)
        W.brazo_reposo(K, W.B[k], t, k)
        W.brazo_luz(K, W.B[k])
        W.estacion_luz(K, k, 0)
    W.banco_ve(K, o["jefe"], True)
    W.banco_luz(K, o["jefe"], 0)
    W.brazo_ve(K, o["prod"], False)
    K.ve(o["tarima"], False)
    K.ve_decorado(W.C["bodega"], False)
    _linterna(K, None)
    _torreta(K, t, 0)
    _insp(K, 0)
    _candado(K, 0)
    o["desviador"].rotation_euler = (0, 0, 0)
    W.mueve_banda(_av(t))
    cuenta = 0

    if t < c["ag1"] - .1:
        # A · HUMANLAYER APAGÓ LA LUZ: los focos se van apagando de lejos hacia la cámara; los bancos, con ellos.
        ys = _linea(K, t)
        cuando = _ola(K, t, .2, c["completo"] + .15)
        for k in range(5):
            W.banco_luz(K, W.BANCOS[k], 1 - K.tramo(t, cuando(W.EST_Y[k]) + .05, cuando(W.EST_Y[k]) + .17))
        _relleno(K, (-5, 4, 6), (0, 12, 1), 450 * K.tramo(t, 2.4, c["completo"] + .3))
        u = t / c["ag1"]
        _cam(K, (CAM_A[0][0] + .04 * r1[0], CAM_A[0][1] + .8 * u, CAM_A[0][2] + .02 * r1[1]), CAM_A[1], 26, 9, f=5.6)
        _r(K, "fecha", -.03, -.125, .03, t, .25, dist=2.2)
        _r(K, "hl", -.03, -.19, .052, t, c["hl"], dist=2.2)
    elif t < c["nadie"] - .1:
        # B1 · A OSCURAS: agentes escribiendo, agentes revisando. Los letreros de las estaciones lo dicen; el foco pasa de uno al otro.
        _linea(K, t)
        W.estacion_luz(K, 2, K.tramo(t, c["ag1"] - .05, c["ag1"] + .1))
        W.estacion_luz(K, 3, K.tramo(t, c["ag2"] - .05, c["ag2"] + .1))
        _relleno(K, (-5, 10, 6), (.5, 15, 1.5), 450)
        u = K.tramo(t, c["ag1"] - .1, c["nadie"] - .1)
        _cam(K, (-.8 + .03 * r1[0], 7.4 + .4 * u, 1.75 + .02 * r1[1]), (.55, 13.5, 2.3), 26,
             K.lerp(5.3, 10.9, K.in_out(K.tramo(t, c["ag2"] - .25, c["ag2"] + .2))), f=2.8)
    elif t < c["meses"] - .1:
        # B2 · Y NADIE LEYENDO: el banco con la lámpara apagada y la silla vacía; las cajas pasan detrás.
        _linea(K, t)
        _relleno(K, (-6, 9, 4.5), (-2.3, 12, .8), 180)
        u = K.tramo(t, c["nadie"] - .1, c["meses"] - .1)
        _cam(K, (-4.9 + .35 * u + .02 * r1[0], 10.5 + .2 * u, 1.6 + .015 * r1[1]), (-2.1, 12.2, .85), 28, 3.1 - .3 * u, f=2.0)
        _r(K, "nadie", -.03, .3, .046, t, c["nadie"] + .45)
    elif t < c["ypara"] - .1:
        # C · SU SITIO SE CAYÓ: torreta roja y la banda frena en seco. Los brazos se quedan a medio gesto.
        _linea(K, t)
        d = t - c["para"]
        if d > -.03:
            _torreta(K, t, 1)
            for k in range(5):
                W.brazo_luz(K, W.B[k], W.ROJO, 5)
                W.estacion_luz(K, k, .1)
        _relleno(K, (-5, 10, 6), (.5, 15, 1.5), 450 if d < 0 else 220)
        sac = .035 * math.exp(-7 * d) * math.sin(46 * d) if d > 0 else 0.0      # el frenazo sacude la cámara
        _cam(K, (-.85 + .03 * r1[0], 8.3 + sac, 1.3 + .02 * r1[1] + .6 * sac), (.35, 12.7, 2.35), 24, 5.0, f=2.8)
        _r(K, "caido", -.03, .32, .055, t, c["cayo"] + .1)
    elif t < c["fund"] - .1:
        # D · ALGUIEN TUVO QUE ENTRAR: una linterna (un solo haz, sin persona) se mete a la bodega del programa que nadie leyó.
        K.ve_decorado(W.C["bodega"], True)
        d = t - (c["ypara"] - .1)
        u = K.tramo(t, c["ypara"] - .1, c["fund"] - .1)
        cy = 27.6 + 4.2 * u
        cam = (PAS + .06 * math.sin(2.1 * t) + .03 * r1[0], cy, 1.6 + .02 * math.sin(4.2 * t))
        lado = math.sin(2 * math.pi * d / 3.3 + .6)
        _cam(K, cam, (PAS + .9 * lado, cy + 5, 1.5), 24, 3.0, f=2.8)
        mira = (PAS + 1.0 * lado, cy + 2.4 + .3 * math.sin(1.3 * t), 1.5 + .8 * math.sin(2 * math.pi * d / 2.4 + 1.0))
        _linterna(K, (cam[0] + .2, cam[1] + .1, cam[2] - .4), mira, 900)
        _relleno(K, (PAS, 24, 7), (PAS, 36, 1), 260)
    elif t < c["volv"] - .1:
        # E · CASI DOS SEMANAS ESCARBANDO: desde arriba, un charco de luz que revisa caja por caja entre filas enteras a oscuras.
        K.ve_decorado(W.C["bodega"], True)
        d = t - (c["fund"] - .1)
        u = K.tramo(t, c["fund"] - .1, c["volv"] - .1)
        sy = 32.6 + .5 * d
        lado = math.tanh(2.2 * math.sin(2 * math.pi * d / 2.7))
        _linterna(K, (PAS - .2 * lado, sy, 1.6), (PAS + .75 * lado, sy + 2.2 + .35 * math.sin(1.9 * d), .35 + .5 * math.sin(2 * math.pi * d / 1.9)), 2600, niebla=.12)
        _relleno(K, (PAS, 24, 9), (PAS, 36, 2), 700)
        _cam(K, (PAS + .05 * r1[0], 26.6 + 1.2 * u, 6.4 + .5 * u), (PAS, 35.0 + .8 * u, 1.3), 24, 10, f=3.2)
        _r(K, "dex", -.03, .35, .034, t, c["dex"])
        _r(K, "sem", -.03, .285, .046, t, c["casi"])
    elif t < c["hoy"] - .35:
        # F1 · VOLVIERON A PRENDER LA LUZ: los focos regresan de la cámara hacia el fondo y la banda arranca.
        _linea(K, t)
        _ola(K, t, c["volv"] - .08, c["volv"] + .65, prende=True)
        u = K.tramo(t, c["volv"] - .1, c["hoy"] - .35)
        _cam(K, (CAM_A[0][0] + .04 * r1[0], CAM_A[0][1] + .8 - .3 * u, CAM_A[0][2] + .02 * r1[1]), CAM_A[1], 26, 9, f=4.0)
    elif t < c["ydec"] - .3:
        # F2 · HOY REVISAN OTRA VEZ: se prende la lámpara del banco de REVISA.
        _linea(K, t)
        W.luces_nave(K, NIVEL)
        W.banco_luz(K, W.BANCOS[3], K.tramo(t, c["hoy"] - .15, c["hoy"] - .03))
        W.estacion_luz(K, 3, 1)
        u = K.tramo(t, c["hoy"] - .35, c["ydec"] - .3)
        _cam(K, (-4.4 + .3 * u + .03 * r1[0], 15.3 + .2 * u, 1.9 + .02 * r1[1]), (-1.2, 18.6, 1.3), 32, 3.9, f=2.4)
    elif t < c["cuenta"] - .1:
        # F3 · DECIDEN ANTES DE QUE EL AGENTE EMPIECE: se prende el banco de PLANEA; al fondo, el brazo que escribe espera.
        ys = _linea(K, t)
        W.luces_nave(K, NIVEL)
        W.banco_luz(K, W.BANCOS[1], K.tramo(t, c["ydec"] - .15, c["ydec"] - .03))
        W.banco_luz(K, W.BANCOS[3], 1)
        W.estacion_luz(K, 1, 1)
        g = K.in_out(K.tramo(t, c["empiece"] + .4, c["empiece"] + 1.0))
        p, w, dy = _punto(K, ys, 2)
        W.brazo_a(W.B[2], W.mezcla_p(K, (.75, 12.0, 2.35 + .03 * r1[2]), p, g), inclina=.25 * dy / ESP * g)
        W.brazo_luz(K, W.B[2], W.AMBAR if g < .5 else W.FRIO, 3 + g * (1 + 14 * w ** 3))
        W.estacion_luz(K, 2, .1 + g * (.25 + .65 * w ** 2))
        u = K.tramo(t, c["ydec"] - .3, c["cuenta"] - .1)
        _cam(K, (-4.6 + .3 * u + .03 * r1[0], 2.2 + .3 * u, 2.0 + .02 * r1[1]), (-.6, 8.0, 1.3), 28, 4.9, f=2.8)
    elif t < c["ahora"] - .1:
        # G · Y ESTÁ LA CUENTA: con la luz prendida, el medidor gira. $1,000 al día (StrongDM); $250,000 al mes (CodeRabbit).
        _linea(K, t)
        W.luces_nave(K, NIVEL)
        for k in (1, 3):
            W.banco_luz(K, W.BANCOS[k], 1)
        K.pon_emision(m["est0"], 0)                            # el letrero de ORDENA queda justo detrás de los rótulos
        K.pon_emision(m["est_b0"], 0)
        if t < c["sdm"] - .1:
            u = K.tramo(t, c["cuenta"] - .1, c["sdm"] - .1)
            _cam(K, (-2.2 + .3 * u + .02 * r1[0], -5.2 + .4 * u, 1.75 - .05 * u), (MX, MY, 1.55), 30, 2.4 - .4 * u, f=2.8)
        elif t < c["dir"] - .1:
            u = K.tramo(t, c["sdm"] - .1, c["dir"] - .1)
            cuenta = 1000 * K.in_out(K.tramo(t, c["mil"] - 1.3, c["mil"] + .2))
            _cam(K, (-1.45 + .02 * r1[0], -4.55 + .15 * u, 1.6 + .01 * r1[1]), (MX, MY, 1.56), 34, 1.57 - .15 * u, f=5.6)
            _r(K, "quien", -.03, .36, .045, t, c["sdm"], "STRONGDM", dist=1.15)
            largo = t >= c["poring"] - .05
            W.rotulo(K, "unidad", -.03, -.02, (.026 if largo else .034) * K.resorte(K.tramo(t, c["diarios"], c["diarios"] + .45)),
                     "AL DÍA · POR INGENIERO" if largo else "AL DÍA", dist=1.15)
        else:
            u = K.tramo(t, c["dir"] - .1, c["ahora"] - .1)
            cuenta = 1000 + 249000 * K.in_out(K.tramo(t, c["cuarto"] - .5, c["millon"] + .25))
            _cam(K, (-.8 + .02 * r1[0], -4.45 + .2 * u, 1.42 + .01 * r1[1]), (MX, MY, 1.62), 34, 1.5 - .2 * u, f=5.6)
            _r(K, "quien", -.03, .36, .045, t, c["cr"], "CODERABBIT", dist=1.15)
            _r(K, "unidad", -.03, -.02, .034, t, c["almes"], "AL MES", dist=1.15)
    elif t < c["rob"] - .1:
        # H · DOS QUE SÍ CAMINAN: la nave se vuelve a apagar y la línea sigue caminando.
        _linea(K, t)
        ap = K.tramo(t, c["ahora"] - .05, c["ahora"] + .5)
        W.luces_nave(K, NIVEL * (1 - ap))
        for k in (1, 3):
            W.banco_luz(K, W.BANCOS[k], 1 - ap)
        _relleno(K, (-6, 6, 8), (0, 16, 1), 800 * ap)
        u = K.tramo(t, c["ahora"] - .1, c["rob"] - .1)
        _cam(K, (-3.2 + .04 * r1[0], 2.0 + 1.5 * u, 5.6 + .02 * r1[1]), (0, 16, 1), 24, 14, f=3.2)
    elif t < c["pero"] - .1:
        # I1 · ROBINHOOD: 6 de cada 10 cambios a sus datos siguen de largo, a oscuras; los otros 4 se desvían a la lámpara.
        for k in range(1, 5):
            W.estacion_luz(K, k, .35)
        K.pon_emision(m["est0"], 0)                            # ORDENA cae justo detrás de «6 DE CADA 10»
        K.pon_emision(m["est_b0"], 0)
        w = _lote(K, t - (c["rob"] - .55))
        o["desviador"].rotation_euler = (0, 0, .75 * w)
        W.mueve_banda(V_LOTE * t)
        _insp(K, 1)
        W.banco_luz(K, o["jefe"], 1)
        _relleno(K, (4, -12, 6), (0, -6, 1), 460)
        u = K.tramo(t, c["rob"] - .1, c["pero"] - .1)
        _cam(K, (-1.0 + .04 * r1[0], -15.0 + .5 * u, 4.4 + .3 * u), (-.9, -7.5, .9), 24, 8.3, f=3.2)
        _r(K, "rob", -.03, .35, .036, t, c["rob2"], dist=6)
        _r(K, "seis", -.03, .285, .052, t, c["seis"], dist=6)
        _r(K, "datos", -.03, .225, .026, t, c["cambios"], dist=6)
    elif t < c["warp"] - .1:
        # I2 · LOS PERMISOS DELICADOS LOS DECIDE UNA PERSONA: la caja con candado, en el banco con la lámpara prendida. Se abre.
        _linea(K, t, W.VERDE)
        _fila(K)
        _insp(K, 1)
        W.banco_luz(K, o["jefe"], 1)
        _candado(K, K.in_out(K.tramo(t, c["decide"], c["decide"] + .3)), luz=10)
        _relleno(K, (-5, -9, 4), (-3, -7, 1), 130)
        u = K.tramo(t, c["pero"] - .1, c["warp"] - .1)
        _cam(K, (-4.5 + .25 * u + .02 * r1[0], -7.5 + .1 * u, 1.55 + .01 * r1[1]), (-3.0, -6.9, .98), 30, 1.72 - .22 * u, f=2.8)
        _r(K, "perm", -.03, .33, .036, t, c["perm"], dist=1.2)
    elif t < c["estas"] - .1:
        # J · WARP: una persona revisa el plan, y una persona revisa el resultado. El mismo encuadre dos veces, 18 m más adelante:
        # el banco de PLANEA y el banco de PRUEBA, cada uno con su lámpara en la nave oscura.
        _linea(K, t)
        dos = t >= c["yuna"] - .1
        k, y0 = (4, 18.0) if dos else (1, 0.0)
        if dos:
            K.ve_decorado(W.C["bodega"], True)
        W.banco_luz(K, W.BANCOS[1], K.tramo(t, c["plan"] - .08, c["plan"] + .04))
        W.banco_luz(K, W.BANCOS[4], K.tramo(t, c["res"] - .08, c["res"] + .04))
        _relleno(K, (-6, 4 + y0, 7), (0, 14 + y0, 1), 800)
        u = K.tramo(t, c["yuna"] - .1, c["estas"] - .1) if dos else K.tramo(t, c["warp"] - .1, c["yuna"] - .1)
        _cam(K, (-4.6 + .04 * r1[0], -1.5 + y0 + .7 * u, 3.4 + .3 * u), (-.2, 14 + y0, 1.2), 26, 12, f=3.2)
        _r(K, "warp", -.03, .34, .07, t, c["warp2"], dist=6)
        x1, y1, _d = _proy((W.X_BANCO, W.EST_Y[k] + .1, 1.4))
        if dos:
            _r(K, "res", -.03, y1 - .17, .034, t, c["elres"], dist=6)
        else:
            _r(K, "plan", -.03, y1 - .17, .034, t, c["elplan"], dist=6)
    elif t < c["apagaron2"] - .1:
        # K1 · NO APAGARON TODO: desde arriba, la nave oscura con tres luces prendidas.
        _linea(K, t)
        _fila(K)
        _insp(K, 1)
        for b in (o["jefe"], W.BANCOS[1], W.BANCOS[4]):
            W.banco_luz(K, b, 1)
        _relleno(K, (-6, -4, 9), (0, 8, 1), 800)
        u = K.tramo(t, c["estas"] - .1, c["apagaron2"] - .1)
        _cam(K, (-5.0 + .05 * r1[0], -15.5 + .8 * u, 5.5 + .03 * r1[1]), (-1.2, 6, 1.0), 24, 14, f=4.0)
        _r(K, "noap", -.03, .33, .04, t, c["estas"] + .25)
    elif t < c["ydej"] - .1:
        # K2 · LO QUE UNA MÁQUINA PUEDE COMPROBAR: a oscuras, REVISA toca cada caja y la caja sale en verde.
        _linea(K, t, lambda y: W.VERDE if y > W.EST_Y[3] + .05 else W.FRIO)
        for k in (3, 4):
            W.estacion_luz(K, k, 1)
        W.banco_luz(K, W.BANCOS[4], 1)
        _relleno(K, (-5, 16, 6), (.5, 21, 1.5), 450)
        u = K.tramo(t, c["apagaron2"] - .1, c["ydej"] - .1)
        _cam(K, (-.8 + .03 * r1[0], 13.4 + .4 * u, 1.75 + .02 * r1[1]), (.55, 19.5, 2.3), 26, 5.6, f=2.8)
    elif t < c["te"] - .1:
        # K3 · DEJARON LUZ DONDE HAY QUE DECIDIR: el banco de PLANEA, su lámpara y la silla vacía.
        _linea(K, t)
        W.banco_luz(K, W.BANCOS[1], 1)
        W.banco_luz(K, W.BANCOS[4], 1)
        _relleno(K, (-6, 3, 4), (-2.3, 6, 1), 160)
        u = K.tramo(t, c["ydej"] - .1, c["te"] - .1)
        _cam(K, (-4.4 + .25 * u + .02 * r1[0], 4.9 + .12 * u, 1.6 + .01 * r1[1]), (-2.3, 6.15, .9), 32, 2.75 - .25 * u, f=2.0)
        _r(K, "decidir", -.03, .33, .06, t, c["decidir"] - .05, dist=1.5)
    elif t < c["preg"] - .1:
        # L · FANUC, EL PLANO QUE ABRIÓ LA SERIE: a oscuras, un brazo arma otro brazo. 30 días. No para siempre:
        # la soldadura se detiene y se prende una lámpara de banco.
        W.mueve_banda(0)
        for k in (0, 2, 3, 4):
            W.banco_ve(K, W.BANCOS[k], False)
        W.banco_ve(K, o["jefe"], False)
        W.brazo_ve(K, o["prod"], True)
        K.ve(o["tarima"], True)
        W.posa_brazo(o["prod"], .7, 1.05, -1.5, -.3)
        for k in range(5):
            W.brazo_luz(K, W.B[k], W.AMBAR, 2.5)
        tp = c["treinta2"] + .15
        g = K.in_out(K.tramo(t, tp, tp + .7))
        p1 = (.03 + .05 * math.sin(t * 1.7), 6.02 + .1 * math.sin(t * 1.1), Z + .68 + .05 * math.sin(t * .9))
        p3 = (.1, 18.0 + .15 * math.sin(t * 1.3), Z + .5)
        W.brazo_a(W.B[1], W.mezcla_p(K, p1, (.9, 6.0, 2.3), g), inclina=.35 * (1 - g))
        W.brazo_a(W.B[3], W.mezcla_p(K, p3, (.9, 18.0, 2.3), g), inclina=-.3 * (1 - g))
        W.pon_caja(K, 1, (0, 18.0), W.AMBAR, 1.5)
        if t < tp:
            W.chispas(K, t, p1, 1.0 if (t * .55) % 1 < .78 else 0.0, 3, i=0)
            W.chispas(K, t, p3, 1.0 if ((t + .4) * .7) % 1 < .6 else 0.0, 11, i=1)
        W.banco_luz(K, W.BANCOS[1], K.tramo(t, c["nopara"] + .05, c["nopara"] + .17))
        _relleno(K, (-5, 0, 6), (0, 8, 1), 700)
        if t < c["trabaja"] - .1:
            u = K.tramo(t, c["te"] - .1, c["trabaja"] - .1)
            _cam(K, (-1.75 + .25 * u + .03 * r1[0], 3.55 + .5 * u, 1.18 + .1 * u + .02 * r1[1]), (.35, 6.1, 1.62), 38, 3.05, f=2.0)
        else:
            u = K.tramo(t, c["trabaja"] - .1, c["preg"] - .1)
            _cam(K, (-2.9 + .04 * r1[0], 1.2 + .8 * u, 1.5 + 1.0 * K.in_out(u)), (.3, 8, 2.6), 28, 6.0, f=5.6)
            _r(K, "fanuc", -.03, .365, .03, t, c["trabaja"] - .05, dist=2.4)
            _r(K, "dias", -.03, .3, .085, t, c["hasta"] + .3, dist=2.4)
            _r(K, "nopara", -.03, .232, .032, t, c["nopara"], dist=2.4)
    else:
        # M · CUÁL DEJAS PRENDIDA: el encuadre del principio. Los focos se apagan otra vez; los bancos, uno por uno. Queda uno.
        _linea(K, t)
        _ola(K, t, c["preg"] + .35, c["apagar"] + .45)
        q = K.tramo(t, c["apagar"] + .45, c["es"])
        if q > 0:                                              # los letreros también se van: que quede una sola luz
            for k in range(5):
                W.estacion_luz(K, k, .35 * (1 - q))
                K.pon_emision(m[f"est{k}"], K.lerp(2.2, .03, q))
                K.pon_emision(m[f"est_b{k}"], K.lerp(3.3, .03, q))
        for k, t0 in ((0, c["es"] - .05), (4, c["es"] - .05), (3, c["cual"]), (2, c["dejas"] + .1)):
            W.banco_luz(K, W.BANCOS[k], 1 - K.tramo(t, t0, t0 + .06))
        W.banco_luz(K, W.BANCOS[1], 1)
        _relleno(K, (-5, 4, 6), (0, 12, 1), 350 * K.tramo(t, c["apagar"], c["apagar"] + .8))
        s = K.suave(K.tramo(t, c["es"] - .6, c["dur"] - 1.0))
        _cam(K, (CAM_A[0][0] - 1.4 * s + .04 * r1[0], CAM_A[0][1] + .5 * s, CAM_A[0][2] + 2.0 * s + .02 * r1[1]),
             W.mezcla_p(K, CAM_A[1], (-1.75, 6.3, .9), s), K.lerp(26, 30, s), K.lerp(9, 5.8, s), f=K.lerp(4.0, 2.8, s))
    _medidor(K, t, cuenta)
