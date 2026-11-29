"""El mundo de «La fábrica sin luz»: una nave industrial de noche con una banda. Lo comparten los seis capítulos.

Cada capítulo (`piezas/f0X_*/escena.py`) llama a `monta_base(K, AQUI)` y después añade lo suyo. Reglas de la serie
(`biblia.md`): la banda lleva CAJAS (cada caja es un cambio al programa); los BRAZOS son los agentes; un foco o una
lámpara de banco prendidos = una persona mirando ahí. No se modelan personas: el humano es un banco con lámpara y silla.

Ejes: X cruza la nave, Y corre a lo largo de la banda (la banda avanza hacia +Y), Z sube. La banda va por x = 0 y su
cara superior está en z = Z_BANDA. Las cinco estaciones están en EST_Y, con el brazo a la derecha (+X) y el banco a la
izquierda (-X).
"""
import math
import random

import bpy

AMBAR = (1.0, 0.42, 0.08)
FRIO = (0.55, 0.8, 1.0)
CALIDA = (1.0, 0.74, 0.46)
VERDE = (0.2, 1.0, 0.45)
ROJO = (1.0, 0.07, 0.04)
Z_BANDA = 0.9
Y0, Y1 = -16.0, 44.0                     # extremos de la banda
EST_Y = (0.0, 6.0, 12.0, 18.0, 24.0)     # estaciones
EST_NOMBRE = ("ORDENA", "PLANEA", "ESCRIBE", "REVISA", "PRUEBA")
X_BRAZO, X_BANCO = 1.75, -2.05
L1, L2, L3 = 1.35, 1.25, 0.42            # brazo: hombro-codo, codo-muñeca, herramienta
N_CAJAS = 30
LAMP_Y = tuple(range(-18, 49, 6))        # focos colgantes de la nave (12)
o, m, C = {}, {}, {}                     # objetos, materiales, decorados
B, CAJAS, LAMP, BANCOS = [], [], [], []


# ------------------------------------------------------------------------------------------- materiales
def materiales(K):
    m["suelo"] = K.mat_ph("suelo", "concrete_floor_worn_001", 0.3, tinte=(.5, .52, .55), rug=.9, charcos=1.0, relieve=.8)
    m["pilar"] = K.mat_ph("pilar", "metal_plate", 0.42, tinte=(.3, .32, .35), rug=.9, rug_mas=.08, suciedad=.5)
    m["pilar2"] = K.mat_ph("pilar2", "metal_plate_02", 0.5, tinte=(.34, .35, .37), rug=.9, rug_mas=.1)
    m["muro"] = K.mat_ph("muro", "painted_metal_shutter", 0.28, tinte=(.3, .36, .4), rug=1.0, suciedad=.5)
    m["oxido"] = K.mat_ph("oxido", "rusty_metal_02", 0.6, tinte=(.55, .5, .46), rug=1.0)
    m["viga"] = K.mat_ph("viga", "rust_coarse_01", 0.5, tinte=(.3, .28, .27), rug=1.0)
    m["caja"] = K.mat_ph("caja", "blue_metal_plate", 1.6, tinte=(.42, .47, .52), rug=.8, rug_mas=.05)
    m["blanco"] = K.pintura("blanco", (0.78, 0.77, 0.72), rug=.36, mugre=.5)
    m["amarillo"] = K.pintura("amarillo", (0.85, 0.45, 0.03), rug=.4, mugre=.5)
    m["acero"] = K.pintura("acero", (0.21, 0.22, 0.24), rug=.3, mugre=.35, metal=1.0)
    m["negro"] = K.pintura("negro", (0.035, 0.036, 0.04), rug=.42, mugre=.3, metal=.6)
    m["madera"] = K.pintura("madera", (0.16, 0.09, 0.045), rug=.55, mugre=.4)
    m["goma"] = K.material("goma", (0.018, 0.018, 0.02), rug=.82)
    m["papel"] = K.material("papel", (0.7, 0.68, 0.6), rug=.7)
    m["fondo"] = K.material("fondo", (0, 0, 0), emision=.4, color_emision=(0.35, 0.75, 0.9))
    m["mota"] = K.material("mota", (0, 0, 0), emision=9, color_emision=(1.0, 0.82, 0.62))
    m["chispa"] = K.material("chispa", (0, 0, 0), emision=90, color_emision=(1.0, 0.55, 0.15))
    m["hud"] = K.material("hud", (0, 0, 0), emision=3.2, color_emision=(.92, .9, .84))
    m["hud2"] = K.material("hud2", (0, 0, 0), emision=2.8, color_emision=AMBAR)
    m["hud_rojo"] = K.material("hud_rojo", (0, 0, 0), emision=3.2, color_emision=ROJO)


def luz_mat(K, nombre, color=FRIO, fuerza=0.0):
    """Material que emite, uno por objeto, para poder encenderlo y cambiarlo de color por separado."""
    return K.material(nombre, (0.01, 0.011, 0.012), rug=.25, emision=fuerza, color_emision=color)


# ------------------------------------------------------------------------------------------------ nave
def nave(K):
    largo, cy = Y1 - Y0 + 70, (Y0 + Y1) / 2
    K.bloque("suelo", (22, largo, .2), m["suelo"], pos=(0, cy, -.1))
    for s in (-1, 1):
        K.bloque(f"muro{s}", (.6, largo, 13), m["muro"], pos=(s * 9.3, cy, 6.5))
        for j, (z, r) in enumerate(((2.4, .14), (2.8, .08), (6.3, .2))):
            K.cilindro(f"tubo{s}{j}", r, largo, m["oxido"] if j % 2 else m["acero"], eje="Y", pos=(s * 8.85, cy, z), seg=16)
    K.bloque("techo", (22, largo, .5), m["viga"], pos=(0, cy, 12.2))
    for i, y in enumerate(range(int(Y0) - 20, int(Y1) + 34, 6)):          # pórticos y contrafuertes
        K.bloque(f"viga{i}", (18.6, .4, .8), m["viga"], bisel=.03, pos=(0, y + 3, 11.4))
        for s in (-1, 1):
            K.bloque(f"contra{s}{i}", (.5, .7, 12), m["pilar2"], bisel=.04, pos=(s * 8.8, y + 3, 6))
    for i, y in enumerate(LAMP_Y):                                         # focos colgantes: cada uno se enciende aparte
        mat = luz_mat(K, f"bulbo{i}", FRIO, 40)
        K.cilindro(f"cuelgue{i}", .02, 4.6, m["negro"], pos=(-.5, y, 9.3), seg=8)
        K.cilindro(f"pantalla{i}", .36, .28, m["negro"], pos=(-.5, y, 6.95), seg=24, r2=.17, bisel=.01)
        K.cilindro(f"bulbo{i}", .28, .02, mat, pos=(-.5, y, 6.8), seg=24)
        f = K.foco(f"foco{i}", (-.5, y, 6.7), (-.5, y, 0), 2600, FRIO, cono=62, suave=.5, radio=.12)
        LAMP.append((y, f, mat, 2600))
    K.bloque("fondo", (30, .2, 30), m["fondo"], pos=(0, Y1 + 30, 10))    # la boca de luz al final de la nave
    o["niebla"], m["niebla_v"] = K.niebla("niebla", (0, cy, 6.1), (18, largo - 2, 12), densidad=.0075, color=(.5, .74, .9), anisotropia=.45)


def luz_nave(K, i, u):
    """Enciende (u = 1) o apaga (u = 0) el foco colgante i. Acepta valores intermedios."""
    y, f, mat, e = LAMP[i]
    f.data.energy = e * u
    K.ve(f, u > .003)
    K.pon_emision(mat, 40 * u + .02)


def luces_nave(K, u, desde=None, hasta=None):
    for i, (y, *_r) in enumerate(LAMP):
        if (desde is None or y >= desde) and (hasta is None or y <= hasta):
            luz_nave(K, i, u)


# ----------------------------------------------------------------------------------------------- banda
def banda(K):
    largo, cy = Y1 - Y0, (Y0 + Y1) / 2
    K.bloque("banda_goma", (1.06, largo, .06), m["goma"], pos=(0, cy, Z_BANDA - .03))
    for s in (-1, 1):
        K.bloque(f"larguero{s}", (.09, largo, .2), m["acero"], bisel=.015, pos=(s * .6, cy, Z_BANDA - .08))
        K.bloque(f"guarda{s}", (.03, largo, .07), m["amarillo"], bisel=.008, pos=(s * .66, cy, Z_BANDA + .01))
    n = int(largo / 2.5)
    for k in range(n + 1):
        y = Y0 + k * largo / n
        for s in (-1, 1):
            K.bloque(f"pata{s}{k}", (.09, .09, Z_BANDA - .16), m["acero"], bisel=.012, pos=(s * .6, y, 0), centro=False)
            K.bloque(f"zapata{s}{k}", (.2, .2, .03), m["negro"], bisel=.008, pos=(s * .6, y, .015))
        K.bloque(f"traves{k}", (1.2, .06, .08), m["acero"], bisel=.01, pos=(0, y, .34))
        K.cilindro(f"rodillo{k}", .07, 1.1, m["acero"], eje="X", pos=(0, y + .6, Z_BANDA - .13), seg=18)
    v, c = [], []                                                          # listones de la banda: se mueven con ella
    for k in range(int(largo) + 2):
        y, i = Y0 + k - 1, len(v)
        v += [(-.5, y, Z_BANDA), (.5, y, Z_BANDA), (.5, y + .05, Z_BANDA), (-.5, y + .05, Z_BANDA),
              (-.5, y, Z_BANDA + .012), (.5, y, Z_BANDA + .012), (.5, y + .05, Z_BANDA + .012), (-.5, y + .05, Z_BANDA + .012)]
        c += [(i + 4, i + 5, i + 6, i + 7), (i, i + 1, i + 5, i + 4), (i + 2, i + 3, i + 7, i + 6)]
    o["listones"] = K.malla("listones", v, c, m["acero"], liso=False)
    K.bloque("motor", (.7, .9, .7), m["amarillo"], bisel=.04, pos=(.95, Y0 + .6, .35))
    K.cilindro("motor_eje", .12, .5, m["acero"], eje="X", pos=(.6, Y0 + .6, Z_BANDA - .1), seg=20)


def mueve_banda(avance):
    """`avance` = metros que ha corrido la banda. Los listones se repiten cada metro."""
    o["listones"].location.y = avance % 1.0


# --------------------------------------------------------------------------------------------- cajas
def cajas(K, n=N_CAJAS):
    for i in range(n):
        R = K.vacio(f"caja{i}")
        led = luz_mat(K, f"caja_led{i}", FRIO, 2.5)
        K.cuelga(R, K.bloque(f"caja_c{i}", (.62, .62, .44), m["caja"], bisel=.035, pos=(0, 0, 0), centro=False),
                 K.bloque(f"caja_f{i}", (.65, .65, .05), m["amarillo"], bisel=.012, pos=(0, 0, .3)),
                 K.bloque(f"caja_t{i}", (.5, .5, .03), m["negro"], bisel=.01, pos=(0, 0, .445)),
                 K.bloque(f"caja_l{i}", (.36, .07, .02), led, bisel=.006, pos=(0, -.12, .468)),
                 K.bloque(f"caja_p{i}", (.3, .012, .16), m["negro"], bisel=.004, pos=(0, -.316, .14)),
                 K.bloque(f"caja_p2{i}", (.012, .3, .16), m["negro"], bisel=.004, pos=(-.316, 0, .14)),
                 K.bloque(f"caja_n{i}", (.2, .016, .03), led, pos=(0, -.32, .14)),
                 K.bloque(f"caja_n2{i}", (.016, .2, .03), led, pos=(-.32, 0, .14)))
        for sx in (-1, 1):
            K.cuelga(R, K.cilindro(f"caja_a{i}{sx}", .014, .26, m["acero"], eje="Y", pos=(sx * .335, 0, .2), seg=8))
        CAJAS.append((R, led))
        pon_caja(K, i, None)


def pon_caja(K, i, pos, color=FRIO, fuerza=2.5, giro=0.0, escala=1.0):
    """Coloca la caja i (pos = None la esconde). pos = (x, y) sobre la banda, o (x, y, z) libre."""
    R, led = CAJAS[i]
    visible = pos is not None
    for h in R.children:
        K.ve(h, visible)
    if not visible:
        return
    R.location = (pos[0], pos[1], pos[2] if len(pos) > 2 else Z_BANDA)
    R.rotation_euler = (0, 0, giro)
    R.scale = (escala,) * 3
    K.pon_emision(led, fuerza, color)


# -------------------------------------------------------------------------------------------- brazos
def brazo(K, nombre, pos, color="amarillo"):
    """Brazo industrial de seis piezas rígidas. Se mueve con `brazo_a` (que la punta toque un punto) o `posa_brazo`."""
    bx, by = pos
    led = luz_mat(K, f"{nombre}_led", FRIO, 6)
    R = K.vacio(nombre, (bx, by, 0))
    K.cuelga(R, K.bloque(f"{nombre}_ped", (.85, .85, .5), m["pilar2"], bisel=.04, pos=(0, 0, 0), centro=False),
             K.cilindro(f"{nombre}_plato", .37, .08, m["acero"], pos=(0, 0, .54), bisel=.015))
    for k in range(6):
        a = k * math.pi / 3
        K.cuelga(R, K.cilindro(f"{nombre}_pern{k}", .028, .03, m["negro"], pos=(.31 * math.cos(a), .31 * math.sin(a), .59), seg=6))
    J0 = K.vacio(f"{nombre}_j0", (0, 0, .58), R)
    K.cuelga(J0, K.cilindro(f"{nombre}_col", .27, .5, m[color], pos=(0, 0, .25), bisel=.03, seg=36),
             K.bloque(f"{nombre}_mot", (.3, .34, .36), m["negro"], bisel=.03, pos=(0, -.36, .28)),
             K.cilindro(f"{nombre}_hom", .25, .56, m["acero"], eje="X", pos=(0, 0, .62), bisel=.02, seg=36),
             K.cilindro(f"{nombre}_hom2", .13, .6, m[color], eje="X", pos=(0, 0, .62), seg=24))
    J1 = K.vacio(f"{nombre}_j1", (0, 0, .62), J0)
    K.cuelga(J1, K.bloque(f"{nombre}_b1", (.24, L1, .28), m[color], bisel=.05, seg=4, pos=(0, L1 / 2, 0)),
             K.bloque(f"{nombre}_b1t", (.26, L1 * .5, .1), m["negro"], bisel=.02, pos=(0, L1 * .5, .12)),
             K.cilindro(f"{nombre}_pis", .035, L1 * .7, m["acero"], eje="Y", pos=(.16, L1 * .45, -.05), seg=12),
             K.cilindro(f"{nombre}_codo", .2, .46, m["acero"], eje="X", pos=(0, L1, 0), bisel=.02, seg=32),
             K.cilindro(f"{nombre}_codo2", .1, .5, m[color], eje="X", pos=(0, L1, 0), seg=20))
    J2 = K.vacio(f"{nombre}_j2", (0, L1, 0), J1)
    K.cuelga(J2, K.bloque(f"{nombre}_b2", (.18, L2, .2), m["blanco"], bisel=.04, seg=4, pos=(0, L2 / 2, 0)),
             K.bloque(f"{nombre}_b2t", (.2, .3, .22), m["negro"], bisel=.02, pos=(0, .32, 0)),
             K.cilindro(f"{nombre}_mun", .13, .32, m["acero"], eje="X", pos=(0, L2, 0), bisel=.015, seg=28))
    J3 = K.vacio(f"{nombre}_j3", (0, L2, 0), J2)
    K.cuelga(J3, K.cilindro(f"{nombre}_h1", .085, L3 * .5, m["acero"], eje="Y", pos=(0, L3 * .28, 0), bisel=.01, seg=24),
             K.cilindro(f"{nombre}_brida", .12, .04, m["negro"], eje="Y", pos=(0, L3 * .55, 0), seg=24),
             K.toro(f"{nombre}_aro", .1, .014, led, pos=(0, L3 * .6, 0), eje="Y"),
             K.bloque(f"{nombre}_d1", (.03, L3 * .4, .09), m["acero"], bisel=.006, pos=(-.07, L3 * .8, 0)),
             K.bloque(f"{nombre}_d2", (.03, L3 * .4, .09), m["acero"], bisel=.006, pos=(.07, L3 * .8, 0)))
    luz = K.luz(f"{nombre}_luz", "POINT", (0, L3 * .75, .12), 14, FRIO, .04, sombra=False)
    luz.parent = J3
    cab = K.cable(f"{nombre}_cable", [(.13, .1, .1), (.2, L1 * .5, .22), (.14, L1 - .1, .12)], .018, m["goma"])
    cab.parent = J1
    d = {"raiz": R, "j": (J0, J1, J2, J3), "led": led, "luz": luz, "base": (bx, by, 1.2)}
    d["partes"] = [h for h in R.children_recursive if h.type != "EMPTY"]
    B.append(d)
    return d


def posa_brazo(b, yaw, a1, a2, a3):
    J0, J1, J2, J3 = b["j"]
    J0.rotation_euler = (0, 0, yaw)
    J1.rotation_euler, J2.rotation_euler, J3.rotation_euler = (a1, 0, 0), (a2, 0, 0), (a3, 0, 0)


def brazo_a(b, p, inclina=0.0):
    """La punta de la herramienta toca el punto p, con la herramienta mirando hacia abajo (`inclina` la ladea, rad)."""
    bx, by, bz = b["base"]
    dx, dy = p[0] - bx, p[1] - by
    d = math.hypot(dx, dy)
    ap = -math.pi / 2 + inclina                                # ángulo de la herramienta en el plano del brazo
    dd, h = d - L3 * math.cos(ap), p[2] - L3 * math.sin(ap) - bz
    D = min(math.hypot(dd, h), (L1 + L2) * .995)
    a2 = -math.acos(max(-1, min(1, (D * D - L1 * L1 - L2 * L2) / (2 * L1 * L2))))
    a1 = math.atan2(h, dd) - math.atan2(L2 * math.sin(a2), L1 + L2 * math.cos(a2))
    posa_brazo(b, math.atan2(-dx, dy), a1, a2, ap - a1 - a2)


def brazo_reposo(K, b, t, fase=0.0, hacia=-1):
    """Postura de espera, recogido sobre su base, con un vaivén mínimo. `hacia` = -1 mira a la banda."""
    posa_brazo(b, math.pi / 2 * -hacia + K.vaiven(t, 7.1, .05, fase), 1.25 + K.vaiven(t, 5.3, .03, fase), -2.0, -.6)


def brazo_ve(K, b, visible):
    for h in b["partes"]:
        K.ve(h, visible)


def brazo_luz(K, b, color=FRIO, fuerza=6.0):
    K.pon_emision(b["led"], fuerza, color)
    b["luz"].data.color, b["luz"].data.energy = color, fuerza * 2.4


def mezcla_p(K, a, b, u):
    return tuple(K.lerp(x, y, u) for x, y in zip(a, b))


# ----------------------------------------------------------------------------------- estaciones y bancos
def estaciones(K):
    """Un pórtico por estación con su rótulo en bandera (mira hacia -Y, de donde viene la cámara) y una barra de luz."""
    for k, y in enumerate(EST_Y):
        for s in (-1, 1):
            K.bloque(f"est_p{k}{s}", (.14, .14, 3.6), m["acero"], bisel=.02, pos=(s * 1.05, y + .9, 0), centro=False)
        K.bloque(f"est_v{k}", (2.3, .16, .2), m["acero"], bisel=.02, pos=(0, y + .9, 3.6))
        K.bloque(f"est_r{k}", (2.0, .07, .52), m["negro"], bisel=.02, pos=(0, y + .8, 3.18))
        mat = m[f"est{k}"] = luz_mat(K, f"est{k}", FRIO, .25)
        tx = K.texto(f"est_t{k}", EST_NOMBRE[k], .36, mat, grosor=.006, interletra=1.15)
        tx.rotation_euler = (math.pi / 2, 0, 0)
        tx.location = (0, y + .76, 3.17)
        mb = m[f"est_b{k}"] = luz_mat(K, f"est_b{k}", FRIO, .2)
        K.bloque(f"est_barra{k}", (1.7, .05, .05), mb, bisel=.01, pos=(0, y + .9, 2.86))
        brazo(K, f"brazo{k}", (X_BRAZO, y))


def estacion_luz(K, k, u, color=FRIO):
    """Rótulo y barra de la estación k: u = 0 apagada, 1 encendida."""
    K.pon_emision(m[f"est{k}"], .25 + 5.5 * u, color)
    K.pon_emision(m[f"est_b{k}"], .2 + 9 * u, color)


def banco(K, nombre, pos, giro=0.0):
    """El lugar de una persona: banco de trabajo, lámpara de brazo y una silla vacía. `giro` en radianes sobre Z."""
    R = K.vacio(nombre, (*pos, 0))
    R.rotation_euler = (0, 0, giro)
    bulbo = luz_mat(K, f"{nombre}_bulbo", CALIDA, 30)
    p = [K.bloque(f"{nombre}_tabla", (1.5, .75, .06), m["madera"], bisel=.012, pos=(0, 0, .8)),
         K.bloque(f"{nombre}_cajon", (.5, .68, .3), m["acero"], bisel=.015, pos=(.45, 0, .61)),
         K.bloque(f"{nombre}_tir", (.2, .02, .03), m["negro"], pos=(.45, -.35, .64)),
         K.bloque(f"{nombre}_hoja", (.3, .42, .006), m["papel"], pos=(-.28, -.05, .834)),
         K.bloque(f"{nombre}_hoja2", (.3, .42, .006), m["papel"], pos=(-.2, .02, .84)),
         K.bloque(f"{nombre}_tabl", (.34, .46, .012), m["negro"], bisel=.004, pos=(.22, -.06, .837)),
         K.cilindro(f"{nombre}_taza", .045, .1, m["blanco"], pos=(.62, .2, .88), seg=20, bisel=.006),
         # la lámpara: base, dos brazos y pantalla
         K.cilindro(f"{nombre}_lb", .1, .03, m["negro"], pos=(-.6, .26, .845), seg=24, bisel=.008),
         K.cilindro(f"{nombre}_l1", .013, .56, m["acero"], pos=(-.6, .26, 1.12), seg=10),
         K.cilindro(f"{nombre}_l2", .013, .5, m["acero"], eje="X", pos=(-.36, .26, 1.4), seg=10),
         K.cilindro(f"{nombre}_lr", .03, .05, m["negro"], eje="Y", pos=(-.6, .26, 1.4), seg=14),
         K.cilindro(f"{nombre}_lp", .13, .15, m["amarillo"], pos=(-.1, .26, 1.36), seg=28, r2=.05, bisel=.006),
         K.cilindro(f"{nombre}_bulbo", .09, .012, bulbo, pos=(-.1, .26, 1.282), seg=24),
         # la silla, vacía y un poco girada
         K.cilindro(f"{nombre}_asiento", .21, .06, m["negro"], pos=(-.05, -.78, .56), seg=28, bisel=.02),
         K.cilindro(f"{nombre}_poste", .028, .5, m["acero"], pos=(-.05, -.78, .29), seg=12),
         K.toro(f"{nombre}_aro", .17, .012, m["acero"], pos=(-.05, -.78, .22)),
         K.bloque(f"{nombre}_resp", (.36, .04, .26), m["negro"], bisel=.02, pos=(-.05, -.99, .86)),
         K.bloque(f"{nombre}_resp2", (.04, .03, .34), m["acero"], bisel=.008, pos=(-.05, -.98, .68))]
    for sx in (-1, 1):
        for sy in (-1, 1):
            p.append(K.bloque(f"{nombre}_pata{sx}{sy}", (.06, .06, .77), m["acero"], bisel=.008, pos=(sx * .68, sy * .3, 0), centro=False))
    for k in range(5):
        a = k * 2 * math.pi / 5
        p.append(K.bloque(f"{nombre}_pie{k}", (.3, .035, .03), m["acero"], bisel=.008, pos=(-.05 + .14 * math.cos(a), -.78 + .14 * math.sin(a), .03)))
        p[-1].rotation_euler = (0, 0, a)
    K.cuelga(R, *p)
    f = K.foco(f"{nombre}_foco", (-.1, .26, 1.27), (-.1, .1, 0), 260, CALIDA, cono=96, suave=.6, radio=.05)
    f.parent = R
    f.data.volume_factor = .5
    d = {"raiz": R, "foco": f, "bulbo": bulbo, "partes": p}
    BANCOS.append(d)
    return d


def banco_luz(K, b, u):
    """La lámpara del banco: u = 1 hay alguien mirando; u = 0 se fue."""
    b["foco"].data.energy = 260 * u
    K.ve(b["foco"], u > .003)
    K.pon_emision(b["bulbo"], 30 * u + .02)


def banco_ve(K, b, visible):
    for h in b["partes"]:
        K.ve(h, visible)
    if not visible:
        K.ve(b["foco"], False)


# ----------------------------------------------------------------------------------------- chispas, polvo
def _tetras(K, nombre, n, mat):
    v = [(0, 0, -50)] * (4 * n)
    c = []
    for k in range(n):
        i = 4 * k
        c += [(i, i + 1, i + 2), (i, i + 1, i + 3), (i + 1, i + 2, i + 3), (i + 2, i, i + 3)]
    me = bpy.data.meshes.new(nombre)
    me.from_pydata(v, [], c)
    me.update()
    ob = K.enlaza(bpy.data.objects.new(nombre, me))
    me.materials.append(mat)
    return ob


def chispas_monta(K, n=70, emisores=2):
    for i in range(emisores):
        o[f"chispas{i}"] = _tetras(K, f"chispas{i}", n, m["chispa"])
        o[f"chispa_luz{i}"] = K.luz(f"chispa_luz{i}", "POINT", (0, 0, -50), 0, (1.0, .6, .25), .05, sombra=i == 0)
    m["n_chispas"] = n


def chispas(K, t, punto=None, fuerza=1.0, semilla=0, i=0):
    """Soldadura en `punto`: chorro de chispas que caen y un destello que parpadea. punto = None las apaga.
    Hay dos emisores (i = 0, 1). OJO: hay que llamarla en cada cuadro para cada emisor, aunque sea para apagarlo."""
    ob, L = o[f"chispas{i}"], o[f"chispa_luz{i}"]
    on = punto is not None and fuerza > .01
    K.ve(ob, on); K.ve(L, on)
    if not on:
        return
    rnd = random.Random(semilla + 97 * i)
    co = []
    for k in range(m["n_chispas"]):
        f0, vida = rnd.random(), .25 + .5 * rnd.random()
        a, el, v0 = rnd.uniform(0, 2 * math.pi), rnd.uniform(.1, 1.2), rnd.uniform(1.2, 4.2) * (.6 + .4 * fuerza)
        tau = ((t / vida + f0) % 1.0) * vida
        x = punto[0] + v0 * math.cos(el) * math.cos(a) * tau
        y = punto[1] + v0 * math.cos(el) * math.sin(a) * tau
        z = max(punto[2] + v0 * math.sin(el) * tau - 4.9 * tau * tau, .01)
        r = .011 * (1 - tau / vida) * (.5 + rnd.random())
        co += [(x - r, y, z - r), (x + r, y, z - r), (x, y, z + r * 2.4), (x, y - r, z)]
    ob.data.vertices.foreach_set("co", [q for p in co for q in p])
    ob.data.update()
    par = .55 + .45 * math.sin(t * 71) * math.sin(t * 43 + 1.3)
    L.location = (punto[0], punto[1], punto[2] + .06)
    L.data.energy = 900 * fuerza * max(par, .08)


def motas(K, centro=(0, 10, 2.4), tam=(7, 60, 4.6), n=420, semilla=4):
    """Polvo en suspensión: fuera de foco se vuelve bokeh."""
    rnd = random.Random(semilla)
    ob = _tetras(K, "motas", n, m["mota"])
    co = []
    for k in range(n):
        x, y, z = (centro[j] + rnd.uniform(-.5, .5) * tam[j] for j in range(3))
        r = rnd.uniform(.0018, .0045)
        co += [(x - r, y, z - r), (x + r, y, z - r), (x, y, z + r), (x, y - r, z)]
    ob.data.vertices.foreach_set("co", [q for p in co for q in p])
    ob.data.update()
    o["motas"] = ob
    return ob


# ------------------------------------------------------------------------------------- cámara y rótulos
def camara(K, pos, objetivo, lente, foco, f=2.0, giro=0.0):
    K.toma(o["cam"], pos, objetivo, lente=lente, giro=giro)
    K.foco_camara(o["cam"], foco, f)
    m["foco"], m["lente"] = foco, lente


def rotulo_nuevo(K, clave, txt, mat="hud", interletra=1.0):
    o[clave] = K.texto(clave, txt, 1.0, m[mat], interletra=interletra)
    o[clave].parent = o["cam"]
    K.ve(o[clave], False)
    m.setdefault("rotulos", []).append(clave)
    return o[clave]


def rotulo(K, clave, x, y, alto, txt=None, dist=None):
    """Rótulo colgado de la cámara a la distancia de foco. x, y en fracción del cuadro (centro 0, y hacia arriba);
    `alto` en fracción de la altura del cuadro (0 lo esconde). Llamar DESPUÉS de `camara`. Zona segura de TikTok:
    x entre -0.38 y 0.3, y entre -0.28 y 0.4."""
    ob = o[clave]
    K.ve(ob, alto > .001)
    if alto <= .001:
        return
    if txt is not None and ob.data.body != txt:
        ob.data.body = txt
    d = dist or min(m["foco"], 12.0)                           # `dist` lo acerca si algo del decorado lo tapa (cierra el diafragma)
    H = 2 * d * 18 / m["lente"]
    ob.location = (x * H * K.ANCHO / K.ALTO, y * H, -d)
    e = alto * H / .72
    ob.scale = (e, e, e)


def apaga_rotulos(K):
    for clave in m.get("rotulos", []):
        K.ve(o[clave], False)


def fundido(K, t, dur, largo=1.2, cola=1.4):
    """Fundido a negro al final de la pieza (por exposición)."""
    fin = dur - cola
    base = m.get("expo", 1.0)                                   # la nave es oscura: un punto de exposición de base
    bpy.context.scene.view_settings.exposure = base - 11 * K.suave((t - fin) / largo) if t > fin else base


# ---------------------------------------------------------------------------------------------- montaje
def monta_base(K, aqui, bancos_estacion=True):
    """Construye el mundo común y deja la cámara en o["cam"]. Devuelve (T, dur): los tiempos de la voz.
    Estado inicial: focos de la nave encendidos, estaciones apagadas, cajas escondidas, bancos con la lámpara apagada."""
    sc = K.nueva_escena(fps=30, muestras=64, fondo=(0.004, 0.009, 0.013), fuerza_fondo=1.0)
    K.cine(sc, muestras=64, niebla_hasta=160)
    K.brillo(sc, umbral=1.6, fuerza=.55, tam=.55)
    materiales(K)
    C["nave"] = K.decorado("nave"); nave(K); banda(K); motas(K)
    C["est"] = K.decorado("est"); estaciones(K)
    C["cajas"] = K.decorado("cajas"); cajas(K); chispas_monta(K)
    C["bancos"] = K.decorado("bancos")
    if bancos_estacion:
        for k, y in enumerate(EST_Y):
            banco(K, f"banco{k}", (X_BANCO, y + .1), giro=-math.pi / 2)      # de cara a la banda
    o["jefe"] = banco(K, "jefe", (-3.6, -9.5), giro=-.5)                      # el banco que mira la banda entera
    for b in BANCOS:
        banco_luz(K, b, 0)
    C["hud"] = K.decorado("hud")
    o["cam"] = K.camara(sc, 34)
    o["relleno"] = K.luz("relleno", "AREA", (-4, -8, 5), 0, (0.7, 0.8, 1.0), 6, sombra=False)
    T, dur, _ = K.carga_tiempos(aqui)
    m["dur"] = dur
    return T, dur
