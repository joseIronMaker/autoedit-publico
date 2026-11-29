"""f05 · La máquina. Si la pieza sale mal muchas veces, no arregles la pieza: arregla la máquina. El producto es el plano.

Cada decorado explica una sola cosa:
- La PILA de 37 cajas rojas junto a la estación ESCRIBE = las 37 veces que un agente empezó sin leer.
- El TABLERO «INSTRUCCIONES» cuelga de un riel: al principio está al lado del brazo, que no lo mira. Después del cambio
  queda delante, y el brazo lo lee antes de bajar a la caja.
- El ENTREPISO que cruza la nave (un piso arriba) con la MESA DE PLANOS: el plano de la propia banda, con sus cinco
  estaciones (qué agente, qué herramienta, qué instrucciones). Es «la fábrica también es un archivo».
- El brazo chico junto a la mesa = el otro sistema: mueve UNA pieza del plano (la propuesta, en ámbar).
- El banco con lámpara detrás de la mesa = la persona que revisa.
- El EMBALAJE al final de la banda: no trae máquina, trae tres pliegos (los tres documentos de StrongDM).
- Al final, bancos con lámpara en las estaciones donde la caja no es automática: una de cada tres cajas la hace el brazo.

Planos: A1 la pila y el 37  ·  A2 el brazo trabaja, el tablero al lado sin leer  ·  B la línea desde el entrepiso (Warp)
C el banco junto a la pila: uno por uno  ·  D la lámpara se apaga y la cámara sube al entrepiso  ·  E1 el plano y la línea
E2 el plano de cerca  ·  F1 la luz que lee la pila  ·  F2 el brazo chico mueve una pieza  ·  F3 la pila, intacta
F4 el plano con el cambio  ·  G1 se prende la lámpara del que revisa  ·  G2 el tablero corre por el riel y el brazo lo lee
H1 la banda a ras  ·  H2 de la pila a la máquina  ·  I más lejos, al final de la banda  ·  J1 el embalaje se abre
J2 tres pliegos  ·  J3 el brazo los lee y construye  ·  K la caja se va; queda el plano  ·  L1 el banco de Lloyd
L2 de las cajas al plano  ·  M1, M2 a medias: lámparas en la línea  ·  N la cámara sube un piso y se prende la lámpara.

La banda avanza a saltos de una estación (`TS` = cuándo arranca cada salto). `partitura.py` importa este archivo (con un
`bpy` de mentira) para leer `c` y `TS`: imagen y sonido salen del mismo reloj.
"""
import math
import sys
from pathlib import Path

AQUI = Path(__file__).parent
sys.path.insert(0, str(AQUI.parents[1] / "series" / "fabrica"))
import mundo as W  # noqa: E402

o, m, c = W.o, W.m, {}
ZB = W.Z_BANDA
PI = math.pi
TS, MOV = [], .9                         # arranques de cada salto de la banda y lo que dura el salto
DES = (0.0, .12, 0.0, .15, .06)          # desfase de cada brazo, para que no bajen los cinco a la vez
YE = W.EST_Y[2]                          # la estación del caso: ESCRIBE
BASE2 = (W.X_BRAZO, YE, 1.2)
# la pila: una torre de 36 cajas en una tarima (3 x 2 de base, 6 de alto) y la 37 encima. Alta y angosta: cabe en vertical
PILA = [(2.75 + .7 * ix, 12.3 + .7 * iy, .12 + .46 * iz) for iz in range(6) for iy in range(2) for ix in range(3)]
PC = (3.45, 12.65)                       # centro de la torre
P37, P37_BANCO = (PC[0], PC[1], .12 + .46 * 6), (4.32, 11.25, .835)
TALLER = (3.9, 11.3)                     # el banco de «lo normal»: corregirlas una por una
I_FLUJO, N_FLUJO, I_NUEVA = 37, 12, 49   # cajas: 0-35 la pila, 36 la número 37, 37-48 las que corren, 49 la que se construye
AUTO = (0, 3, 6, 9)                      # una de cada tres cajas la hace el brazo («como un tercio»)
# el tablero de instrucciones, colgado de un riel que cruza la banda
TAB_Y, TAB_X0, TAB_X1, TAB_Z = 10.6, 2.1, -1.45, 2.0
TAB_G0 = -.927                           # antes: de cara al pasillo, al lado del brazo (que mira a la banda)
TAB_G1 = PI - math.asin(3.2 / math.hypot(3.2, 1.4))   # después: de cara al brazo
MIRA = (math.atan2(3.2, -1.4), 1.0, -1.3, .3)         # el brazo 2 mirando al tablero (herramienta horizontal)
# el entrepiso
ZD, YD0, YD1 = 3.0, -8.2, -3.6
MESA = (0.0, -4.75)
ZP = ZD + .92                            # cara de la mesa de planos
PY = [MESA[1] + (k - 2) * .4 for k in range(5)]
PX_AG, PX_IN0, PX_IN1 = .22, .40, -.26
SIS, SIS_S = (.92, -4.75), .55           # el brazo chico (el otro sistema) y su escala
SISB = (SIS[0], SIS[1], ZD + .5 + 1.2 * SIS_S)
BANCO_J = (0.0, -6.35)
# el embalaje, al final de la banda
EMB = (-3.0, 34.1)
HOJAS_X = (-3.6, -3.0, -2.4)
YR0, YR1, YS0, ZH = 33.64, 32.28, 33.7, .19
CON = (-1.3, 32.6)
CONB = (CON[0], CON[1], 1.2)
NUEVA = (0.0, 32.6)

FRASES = (("agente", "un agente se"), ("programar", "programar"), ("sinleer", "sin leer"), ("paso", "pasó en warp"), ("warp", "warp"),
          ("fabag", "fábrica de agentes"), ("normal", "lo normal sería"), ("unopor", "uno por uno"), ("nohic", "no hicieron eso"),
          ("porque", "porque en warp"), ("tambien", "la fábrica también"), ("archivo", "un archivo"), ("ahi", "ahí está escrito"),
          ("qagente", "qué agente"), ("qherr", "qué herramientas"), ("qinst", "qué instrucciones"), ("otro", "otro sistema leyó"),
          ("leyo", "leyó los registros"), ("patron", "encontró el patrón"), ("propuso", "propuso un cambio"), ("noal", "no al producto"),
          ("ala", "a la fábrica"), ("persona", "una persona lo"), ("sirvio", "y si de verdad"), ("corridas", "las siguientes corridas"),
          ("regla", "es la regla"), ("sila", "si la pieza"), ("noarr", "no arregles"), ("arregla", "arregla la máquina"),
          ("idea", "y la idea"), ("strong", "strongdm publicó"), ("notrae", "no trae código"), ("trae", "trae tres documentos"),
          ("tres", "tres documentos"), ("selos", "se los das"), ("constr", "él lo construye"), ("producto", "el producto ya"),
          ("plano", "es el plano"), ("zach", "zach lloyd"), ("fund", "el fundador"), ("equipo", "se lo escribió"), ("yano", "ya no somos"),
          ("deprod", "de producto"), ("somos", "somos ingenieros de fábrica"), ("defab", "de fábrica"), ("honesto", "y fue honesto"),
          ("medias", "funciona a medias"), ("tercio", "que automatizan"), ("untercio", "un tercio"), ("trabajo", "el trabajo no"),
          ("subio", "subió un piso"))


def tiempos(T, dur):
    """Llena `c` (momentos de la voz y cortes) y `TS` (saltos de la banda). Lo llaman `monta` y `partitura.py`."""
    for clave, frase in FRASES:
        c[clave] = T(frase).s
    c["dur"] = dur
    for clave, frase in (("f_ala", "a la fábrica"), ("f_arregla", "arregla la máquina"), ("f_plano", "es el plano"),
                         ("remate", "somos ingenieros de fábrica"), ("f_piso", "subió un piso")):
        c[clave] = T(frase).e + .05                                       # el FINAL de la frase: ahí caen los golpes, no sobre la voz
    for k, v in (("k_A2", c["agente"] - .1), ("k_B", c["paso"] - .1), ("k_C", c["normal"] - .1), ("k_D", c["porque"] - .85),
                 ("k_E1", c["ahi"] - .1), ("k_E2", c["qherr"] - .25), ("k_F1", c["otro"] - .1), ("k_F2", c["propuso"] - .38),
                 ("k_F3", c["noal"] - .1), ("k_F4", c["ala"] - .1), ("k_G1", c["persona"] - .1), ("k_G2", c["sirvio"] + .8),
                 ("k_H1", c["regla"] - .1), ("k_H2", c["sila"] - .1), ("k_I", c["idea"] - .1), ("k_J1", c["strong"] - 1.0),
                 ("k_J2", c["trae"] - .1), ("k_J3", c["selos"] - .1), ("k_K", c["producto"] - .1), ("k_L1", c["zach"] - .1),
                 ("k_L2", c["yano"] - .1), ("k_M1", c["honesto"] - .1), ("k_M2", c["tercio"] - .1), ("k_N", c["trabajo"] - .1)):
        c[k] = v
    c["fix"] = c["sirvio"] + .9          # el tablero empieza a correr por el riel
    c["aprob"] = c["sirvio"] + .45       # la pieza ámbar (propuesta) pasa a ser parte del plano
    c["cae"] = c["strong"] - 1.0         # se cae el frente del embalaje (toca el suelo en la pausa, antes de «StrongDM»)
    c["obra0"], c["obra1"] = c["constr"] + .25, c["producto"] - .6      # el brazo construye la caja nueva
    # Saltos de la banda: uno cada 3 s (con uno entre «fix + 0.2» y «fix + 0.6», para que el brazo lea en la corrida
    # que sigue al cambio); se salta el que caería mientras el brazo construye, y después se amarran a la voz.
    TS[:] = []
    ts = -1.2
    while ts < c["constr"] - 1.5:
        TS.append(round(ts, 3))
        ts += 3.0
    a, b = c["producto"] + .32, c["yano"] + .47
    TS.extend(round(x, 3) for x in (a, a + (b - a) / 3, a + 2 * (b - a) / 3, b, b + 3, b + 6, b + 9, b + 12))


def _avance(K, t):
    """Metros que ha corrido la banda en el segundo t (saltos de 6 m, de estación a estación)."""
    return 6.0 * sum(K.in_out((t - ts) / MOV) for ts in TS)


def _ciclo(t):
    """(arranque del salto en curso, arranque del siguiente)."""
    ant, sig = TS[0], 1e9
    for ts in TS:
        if ts <= t:
            ant = ts
        else:
            sig = ts
            break
    return ant, sig


def _ik(base, p, inclina=0.0, s=1.0):
    """Ángulos (yaw, a1, a2, a3) para que la punta del brazo con hombro en `base` toque p. Igual que `W.brazo_a`,
    pero devuelve los ángulos (para mezclar posturas) y acepta un brazo a escala s."""
    dx, dy = p[0] - base[0], p[1] - base[1]
    d = math.hypot(dx, dy)
    ap = -PI / 2 + inclina
    l1, l2, l3 = W.L1 * s, W.L2 * s, W.L3 * s
    dd, h = d - l3 * math.cos(ap), p[2] - l3 * math.sin(ap) - base[2]
    D = max(min(math.hypot(dd, h), (l1 + l2) * .995), abs(l1 - l2) * 1.02)
    a2 = -math.acos(max(-1, min(1, (D * D - l1 * l1 - l2 * l2) / (2 * l1 * l2))))
    a1 = math.atan2(h, dd) - math.atan2(l2 * math.sin(a2), l1 + l2 * math.cos(a2))
    return (math.atan2(-dx, dy), a1, a2, ap - a1 - a2)


def _punta(base, a, s=1.0):
    """Dónde queda la punta de la herramienta con los ángulos a."""
    yaw, a1, a2, a3 = a
    r = s * (W.L1 * math.cos(a1) + W.L2 * math.cos(a1 + a2) + W.L3 * math.cos(a1 + a2 + a3))
    z = base[2] + s * (W.L1 * math.sin(a1) + W.L2 * math.sin(a1 + a2) + W.L3 * math.sin(a1 + a2 + a3))
    return (base[0] - math.sin(yaw) * r, base[1] + math.cos(yaw) * r, z)


def _mez(K, a, b, u):
    return tuple(K.lerp(x, y, u) for x, y in zip(a, b))


def _reposo(K, t, fase=0.0, lado=.6):
    """Brazo recogido y girado `lado` radianes fuera de su zona de trabajo (para que las cajas pasen sin rozarlo y para
    que el brazo chico no tape el plano ni el del final los pliegos), con un vaivén mínimo."""
    return (PI / 2 + lado + K.vaiven(t, 7.1, .05, fase), 1.3 + K.vaiven(t, 5.3, .03, fase), -2.0, -.6)


def _caer(u):
    """Una tapa que cae por su peso y rebota un poco al tocar el suelo."""
    u = max(0.0, min(1.0, u))
    return (u / .82) ** 2 if u < .82 else 1 - .05 * math.sin(PI * (u - .82) / .18)


# ------------------------------------------------------------------------------------------- decorados
def _entrepiso(K):
    """Un piso arriba: plataforma de acero que cruza la nave de muro a muro, con escalera. Ahí están la mesa y el banco."""
    cy, an = (YD0 + YD1) / 2, YD1 - YD0
    K.bloque("ep_piso", (17.6, an, .14), m["pilar"], bisel=.01, pos=(0, cy, ZD - .07))
    for j, y in enumerate((YD0 + .08, YD1 - .08)):
        K.bloque(f"ep_viga{j}", (17.6, .16, .34), m["viga"], bisel=.02, pos=(0, y, ZD - .3))
    K.bloque("ep_canto", (17.6, .04, .1), m["amarillo"], bisel=.008, pos=(0, YD1 + .01, ZD - .05))
    for j, x in enumerate((-6.5, -3.4, 3.4, 6.5)):
        K.bloque(f"ep_tr{j}", (.2, an - .3, .26), m["viga"], bisel=.02, pos=(x, cy, ZD - .27))

    def baranda(pref, y, x0, x1):
        largo, cx = x1 - x0, (x0 + x1) / 2
        K.cilindro(f"{pref}_r0", .026, largo, m["amarillo"], eje="X", pos=(cx, y, ZD + 1.05), seg=12)
        K.cilindro(f"{pref}_r1", .02, largo, m["acero"], eje="X", pos=(cx, y, ZD + .55), seg=10)
        n = max(2, round(largo / 1.5) + 1)
        for i in range(n):
            K.cilindro(f"{pref}_p{i}", .022, 1.05, m["acero"], pos=(x0 + largo * i / (n - 1), y, ZD + .525), seg=10)

    baranda("bn0", YD1 - .06, -8.7, -1.15)          # al norte queda un vano frente a la mesa: desde ahí se mira la línea
    baranda("bn1", YD1 - .06, 1.15, 8.7)
    baranda("bs0", YD0 + .06, -8.7, -2.75)          # al sur, el vano de la escalera y del banco
    baranda("bs1", YD0 + .06, 1.3, 8.7)
    # la escalera: 15 peldaños de 20 cm, del suelo al canto sur del entrepiso
    pend, largo = math.atan2(3.0, 5.4), math.hypot(5.4, 3.0)
    for i in range(15):
        K.bloque(f"esc_p{i}", (1.0, .3, .04), m["acero"], bisel=.008, pos=(-2.0, YD0 - 5.4 + .36 * (i + .5), .2 * (i + 1) - .02))
    for s in (-1, 1):
        z = K.bloque(f"esc_z{s}", (.06, largo, .22), m["viga"], bisel=.012, pos=(-2.0 + s * .53, YD0 - 2.7, 1.5 - .12))
        z.rotation_euler = (pend, 0, 0)
        p = K.cilindro(f"esc_m{s}", .024, largo, m["amarillo"], pos=(-2.0 + s * .53, YD0 - 2.7, 1.5 + .95), seg=10)
        p.rotation_euler = (pend - PI / 2, 0, 0)
        for j, u in enumerate((.04, .5, .96)):
            K.cilindro(f"esc_b{s}{j}", .02, 1.0, m["acero"], pos=(-2.0 + s * .53, YD0 - 5.4 + 5.4 * u, 3.0 * u + .47), seg=8)


def _mesa(K):
    """La mesa de planos: una mesa de luz con el plano de la banda. Cada estación del plano trae su agente (aro),
    su herramienta (barra hacia la banda) y sus instrucciones (hoja). La hoja de la tercera estación es la pieza
    que se mueve: de estar al lado del agente pasa a quedar delante, del otro lado de la banda."""
    x, y = MESA
    for sx in (-1, 1):
        for sy in (-1, 1):
            K.bloque(f"mp_pata{sx}{sy}", (.07, .07, .84), m["acero"], bisel=.01, pos=(x + sx * .56, y + sy * .92, ZD), centro=False)
    K.bloque("mp_marco", (1.33, 2.08, .07), m["negro"], bisel=.012, pos=(x, y, ZD + .865))
    m["mesa_luz"] = K.material("mesa_luz", (.004, .009, .02), rug=.85, emision=.1, color_emision=(.05, .2, .8))
    K.bloque("mp_tapa", (1.25, 2.0, .03), m["mesa_luz"], bisel=.004, pos=(x, y, ZP - .015))
    for clave in ("pl", "pl_ag", "pl_he", "pl_in", "pl_pieza"):
        m[clave] = W.luz_mat(K, clave, W.FRIO, 3.2)
    m["pl_fant"] = W.luz_mat(K, "pl_fant", W.FRIO, .45)
    z = ZP + .004
    for s in (-1, 1):                                                   # la banda
        K.bloque(f"pl_banda{s}", (.012, 1.86, .006), m["pl"], pos=(x + s * .05, y, z))
    for k, py in enumerate(PY):
        K.bloque(f"pl_est{k}", (.2, .01, .006), m["pl"], pos=(x, py + .09, z))                 # el pórtico de la estación
        K.toro(f"pl_ag{k}", .06, .009, m["pl_ag"], pos=(x + PX_AG, py, z + .004), seg=28, seg2=8)   # el agente
        K.cilindro(f"pl_agc{k}", .02, .006, m["pl_ag"], pos=(x + PX_AG, py, z), seg=14)
        K.bloque(f"pl_he{k}", (.085, .014, .006), m["pl_he"], pos=(x + .115, py, z))           # su herramienta
        if k != 2:
            K.bloque(f"pl_in{k}", (.07, .1, .006), m["pl_in"], pos=(x + PX_IN0, py - .02, z))  # sus instrucciones
    o["pieza"] = K.bloque("pl_pieza", (.07, .1, .008), m["pl_pieza"], pos=(x + PX_IN0, PY[2] - .02, z))
    o["fantasma"] = K.bloque("pl_fant", (.07, .1, .003), m["pl_fant"], pos=(x + PX_IN0, PY[2] - .02, z - .002))
    tx = K.texto("pl_titulo", "FÁBRICA", .075, m["pl"], interletra=1.2)
    tx.location = (x + .38, y - .9, z)
    o["mesa_res"] = K.luz("mesa_res", "POINT", (x, y, ZP + .45), 45, (.35, .6, 1.0), .2, sombra=False)
    # el otro sistema: un brazo chico sobre un pedestal, junto a la mesa
    K.bloque("sis_ped", (.6, .6, .5), m["pilar2"], bisel=.03, pos=(SIS[0], SIS[1], ZD), centro=False)
    o["sis"] = W.brazo(K, "sistema", SIS, color="blanco")
    o["sis"]["raiz"].location.z = ZD + .5
    o["sis"]["raiz"].scale = (SIS_S,) * 3
    # la mirada del que revisa: de la lámpara del banco a la pieza cambiada
    o["revisor"] = K.foco("revisor", (BANCO_J[0] - .1, BANCO_J[1] + .26, ZD + 1.27), (PX_IN1, PY[2] - .02, ZP), 0, W.CALIDA,
                          cono=16, suave=.5, radio=.03)
    o["revisor"].data.volume_factor = .6
    # el escrito de Lloyd a su equipo: renglones que aparecen sobre la hoja del banco
    o["memo"] = [K.bloque(f"memo{i}", (.2 - .05 * (i % 3 == 2), .013, .003), m["hud2"],
                          pos=(BANCO_J[0] - .28 - .025 * (i % 3 == 2), BANCO_J[1] - .05 + .15 - .055 * i, ZD + .845)) for i in range(6)]


def _tablero(K):
    """El tablero de instrucciones: cuelga de un carro que corre por un riel sobre la banda, y gira sobre su barra."""
    K.bloque("tb_riel", (4.9, .1, .14), m["acero"], bisel=.015, pos=(.4, TAB_Y, 3.37))
    for j, x in enumerate((2.75, .4, -1.95)):                           # cuelga del techo: un poste en el suelo taparía los planos
        K.cilindro(f"tb_tirante{j}", .016, 8.4, m["negro"], pos=(x, TAB_Y, 3.44 + 4.2), seg=8)
        K.bloque(f"tb_grapa{j}", (.16, .16, .08), m["negro"], bisel=.01, pos=(x, TAB_Y, 3.47))
    R = o["tab"] = K.vacio("tab", (TAB_X0, TAB_Y, 0))
    m["tb_tit"] = W.luz_mat(K, "tb_tit", W.FRIO, .9)
    m["tb_pil"] = W.luz_mat(K, "tb_pil", W.AMBAR, 3)
    piezas = [K.cilindro("tb_carro", .13, .1, m["amarillo"], pos=(0, 0, 3.25), seg=20, bisel=.01),
              K.cilindro("tb_barra", .022, .62, m["acero"], pos=(0, 0, 2.9), seg=10),
              K.bloque("tb_marco", (1.08, .04, 1.18), m["amarillo"], bisel=.012, pos=(0, .03, TAB_Z)),
              K.bloque("tb_placa", (1.0, .05, 1.1), m["negro"], bisel=.01, pos=(0, 0, TAB_Z)),
              K.cilindro("tb_pil", .035, .02, m["tb_pil"], eje="Y", pos=(.4, -.035, TAB_Z + .44), seg=16)]
    tx = K.texto("tb_tit", "INSTRUCCIONES", .105, m["tb_tit"], grosor=.004, interletra=1.08)
    tx.rotation_euler, tx.location = (PI / 2, 0, 0), (-.05, -.032, TAB_Z + .36)
    piezas.append(tx)
    o["tb_l"] = []
    for i in range(6):                                                  # los renglones: se encienden al leerlos
        mat = W.luz_mat(K, f"tb_l{i}", W.FRIO, .3)
        corto = i % 3 == 2
        piezas.append(K.bloque(f"tb_l{i}", (.6 if corto else .78, .012, .04), mat, pos=(-.09 if corto else 0, -.03, TAB_Z + .17 - .13 * i)))
        o["tb_l"].append(mat)
    K.cuelga(R, *piezas)
    f = o["tb_luz"] = K.foco("tb_luz", (0, -1.5, 3.0), (0, 0, TAB_Z), 150, (1.0, .92, .82), cono=48, suave=.5, radio=.06)
    f.parent = R
    f.data.volume_factor = .15
    # la luz con la que el brazo lee el tablero (sale de la punta de la herramienta)
    o["lectura"] = K.foco("lectura", (0, 0, -50), (0, 1, -50), 0, W.CALIDA, cono=30, suave=.4, radio=.03)
    o["lectura"].data.use_shadow = False
    o["lectura"].data.volume_factor = .8


def _pila(K):
    """La tarima de la pila, sus luces rojas y la luz que «lee los registros»."""
    K.bloque("pila_tarima", (2.3, 1.6, .12), m["madera"], bisel=.01, pos=(PC[0], PC[1], .06))
    o["rojas"] = [K.luz(f"roja{j}", "POINT", p, 30, W.ROJO, .12, sombra=False) for j, p in enumerate(((2.1, PC[1], 1.6), (PC[0], 11.5, 2.4)))]
    m["lector"] = W.luz_mat(K, "lector", W.FRIO, 9)
    o["lector"] = [K.bloque("lector0", (2.3, .03, .03), m["lector"], pos=(PC[0], 11.93, .2)),       # una línea de luz que sube
                   K.bloque("lector1", (.03, 1.6, .03), m["lector"], pos=(2.38, PC[1], .2))]        # por las dos caras que se ven
    o["lector_luz"] = K.foco("lector_luz", (.5, 10.0, 1.0), (3.0, 12.3, .2), 0, W.FRIO, cono=30, suave=.3, radio=.04)
    o["lector_luz"].data.volume_factor = .8


def _embalaje(K):
    """Un embalaje de madera al final de la banda. Se le cae el frente y no trae máquina: trae tres pliegos enrollados."""
    x, y = EMB
    m["pino"] = K.pintura("pino", (.2, .13, .065), rug=.62, mugre=.35)
    m["pino2"] = K.pintura("pino2", (.12, .075, .035), rug=.62, mugre=.4)
    m["plano_papel"] = K.material("plano_papel", (.015, .05, .14), rug=.6, emision=.12, color_emision=(.1, .3, .9))
    for sx in (-1, 0, 1):
        K.bloque(f"em_pat{sx}", (.12, 1.3, .1), m["pino2"], bisel=.01, pos=(x + sx * .8, y, .05))
    K.bloque("em_piso", (1.9, 1.3, .06), m["pino"], bisel=.008, pos=(x, y, .13))
    K.bloque("em_fondo", (1.9, .05, 1.3), m["pino"], bisel=.008, pos=(x, y + .625, .81))
    for sx in (-1, 1):
        K.bloque(f"em_lado{sx}", (.05, 1.3, 1.3), m["pino"], bisel=.008, pos=(x + sx * .925, y, .81))
        for sy in (-1, 1):
            K.bloque(f"em_esq{sx}{sy}", (.09, .09, 1.34), m["pino2"], bisel=.008, pos=(x + sx * .94, y + sy * .62, .81))
        K.bloque(f"em_tr{sx}", (.03, 1.3, .1), m["pino2"], bisel=.006, pos=(x + sx * .96, y, 1.38))
    K.bloque("em_tr_f", (1.9, .03, .1), m["pino2"], bisel=.006, pos=(x, y + .66, 1.38))
    B = o["em_bis"] = K.vacio("em_bis", (x, y - .65, .16))              # la bisagra del frente, a ras del piso del embalaje
    piezas = [K.bloque("em_frente", (1.9, .05, 1.3), m["pino"], bisel=.008, pos=(0, 0, .65))]
    for sx in (-1, 1):
        piezas.append(K.bloque(f"em_fl{sx}", (.1, .03, 1.3), m["pino2"], bisel=.006, pos=(sx * .88, -.04, .65)))
    for j, z in enumerate((.07, 1.23)):
        piezas.append(K.bloque(f"em_ft{j}", (1.66, .03, .1), m["pino2"], bisel=.006, pos=(0, -.04, z)))
    tx = K.texto("em_marca", "ATTRACTOR", .2, m["negro"], grosor=.002, interletra=1.12)   # el nombre real del programa de StrongDM
    tx.rotation_euler, tx.location = (PI / 2, 0, 0), (0, -.028, .68)
    piezas.append(tx)
    K.cuelga(B, *piezas)
    o["rollos"], o["hojas"], o["renglones"] = [], [], []
    for s, hx in enumerate(HOJAS_X):
        o["rollos"].append(K.cilindro(f"em_rollo{s}", .07, .5, m["plano_papel"], eje="X", pos=(hx, YR0, ZH + .07), seg=24))
        o["hojas"].append(K.bloque(f"em_hoja{s}", (.5, 1.0, .004), m["plano_papel"], pos=(hx, YS0 - .5, ZH)))
        mat = m[f"doc{s}"] = W.luz_mat(K, f"doc{s}", W.FRIO, 2.5)
        tx = K.texto(f"em_num{s}", str(s + 1), .17, mat)
        tx.location = (hx, 33.24, ZH + .005)
        filas = [(tx, 33.24)]
        for i in range(7):
            ancho = (.38, .3, .38, .22, .38, .34, .16)[(i + s) % 7]
            filas.append((K.bloque(f"em_r{s}{i}", (ancho, .016, .004), mat, pos=(hx - (.38 - ancho) / 2, 33.06 - .1 * i, ZH + .005)), 33.06 - .1 * i))
        o["renglones"].append(filas)
    o["em_luz"] = K.luz("em_luz", "POINT", (x, y, .95), 0, W.CALIDA, .1, sombra=False)
    o["em_foco"] = K.foco("em_foco", (x + .4, 31.0, 4.4), (x, 33.0, .2), 0, (.9, .95, 1.0), cono=52, suave=.5, radio=.1)
    o["em_foco"].data.volume_factor = .2
    o["con"] = W.brazo(K, "constructor", CON)


def monta(K):
    T, dur = W.monta_base(K, AQUI)
    tiempos(T, dur)
    K.COL = W.C["cajas"]
    W.cajas(K, 20)                                                         # 50 cajas en total
    K.COL = W.C["bancos"]
    o["jefe"]["raiz"].location = (BANCO_J[0], BANCO_J[1], ZD)              # el banco del que revisa sube al entrepiso
    o["jefe"]["raiz"].rotation_euler = (0, 0, 0)                           # de cara a la mesa y a la línea (+Y)
    o["taller"] = W.banco(K, "taller", TALLER)
    W.banco_luz(K, o["taller"], 0)
    K.COL = W.C["est"]
    _entrepiso(K)
    _mesa(K)
    _tablero(K)
    _pila(K)
    _embalaje(K)
    K.COL = W.C["hud"]
    for clave, txt, mat, il in (("n37", "37", "hud_rojo", 1.0), ("veces", "VECES", "hud", 1.2), ("sinleer", "SIN LEER", "hud2", 1.15),
                                ("warp", "WARP", "hud", 1.15), ("fabag", "FÁBRICA DE AGENTES", "hud2", 1.15),
                                ("uno", "UNO POR UNO", "hud2", 1.15), ("arch1", "LA FÁBRICA", "hud", 1.1),
                                ("arch2", "TAMBIÉN ES UN ARCHIVO", "hud2", 1.12), ("que", "QUÉ AGENTE", "hud2", 1.15),
                                ("patron", "EL PATRÓN", "hud2", 1.15), ("noal", "NO AL PRODUCTO", "hud", 1.1),
                                ("ala", "A LA FÁBRICA", "hud2", 1.1), ("persona", "LO REVISA UNA PERSONA", "hud2", 1.12),
                                ("corridas", "LO DIRÁN LAS CORRIDAS", "hud2", 1.12), ("arregla", "ARREGLA LA MÁQUINA", "hud", 1.08),
                                ("strong", "STRONGDM", "hud", 1.12), ("sincod", "SIN CÓDIGO", "hud2", 1.15),
                                ("docs", "3 DOCUMENTOS", "hud", 1.1), ("prod1", "EL PRODUCTO", "hud2", 1.15),
                                ("prod2", "ES EL PLANO", "hud", 1.1), ("zach", "ZACH LLOYD", "hud", 1.12),
                                ("fund", "FUNDADOR DE WARP", "hud2", 1.15), ("ing", "INGENIEROS", "hud", 1.1),
                                ("de", "DE PRODUCTO", "hud2", 1.15), ("medias", "FUNCIONA A MEDIAS", "hud2", 1.12),
                                ("pct", "30 A 35%", "hud", 1.0), ("tareas", "DE SUS TAREAS", "hud2", 1.15)):
        W.rotulo_nuevo(K, clave, txt, mat, il)


# ---------------------------------------------------------------------------------------------- cámara
def _plano(K, t, r1=(0, 0, 0)):
    """El encuadre del segundo t: (nombre, posición, objetivo, lente, punto de foco, f, luz de nave, relleno).
    Función pura (sin Blender), para poder comprobar los encuadres con números."""
    L, TR, IO = K.lerp, K.tramo, K.in_out
    d0, d1 = .03 * r1[0], .02 * r1[1]
    ESTE = ((6.5, 9.6, 3.8), (3.5, 12.4, 1.5), 420)                       # relleno para los planos de la pila
    CIMA = ((5.5, 9.0, 5.5), (0, 11.5, 1.6), 420)                         # ... de la estación vista desde lo alto de la pila
    OESTE = ((-3.5, 8.5, 4.5), (2.0, 12.0, 1.3), 420)                     # ... de la estación vista desde el pasillo
    ARRIBA = ((2.6, -7.6, 6.6), (0, -5.0, 3.9), 300)                      # ... del entrepiso
    FINAL = ((-5.5, 30.0, 4.2), (-3.0, 33.4, .6), 380)                    # ... del embalaje
    if t < c["k_A2"]:
        u = t / c["k_A2"]
        return ("A1", (-3.6 + .25 * u + d0, 9.6 + .1 * u, 2.6 + d1), (2.4, 12.3, 1.8), 24, (1.75, 12.0, 1.6), 5.6, .5, OESTE)
    if t < c["k_B"]:
        u = TR(t, c["k_A2"], c["k_B"])
        return ("A2", (.3 + .3 * u + d0, 7.3 + .5 * u, 2.9 + d1), (1.85, 12.0, 1.75), 28, (1.9, 11.4, 1.8), 2.8, .5, OESTE)
    if t < c["k_C"]:
        u = TR(t, c["k_B"], c["k_C"])
        return ("B", (-1.6 + .5 * u + d0, -3.0 + 1.2 * u, 4.9 - .3 * u + d1), (.3, 11.0, 2.2), 26, (0, 8.0, 1.5), 4.0, .95, ((-5.0, 2.0, 7.5), (.5, 10.0, 1.0), 800))
    if t < c["k_D"]:
        u = TR(t, c["k_C"], c["k_D"])
        return ("C", (5.5 - .3 * u + d0, 7.6 + .35 * u, 2.3 + d1), (3.85, 12.0, 1.55), 26, (4.2, 11.3, 1.0), 4.0, .42, ESTE)
    if t < c["k_E1"]:
        u = IO(TR(t, c["k_D"], c["k_E1"] - .2))
        return ("D", (L(-1.0, -.45, u) + d0, L(.4, -2.2, u), L(1.5, 5.5, u) + d1), (0, L(-4.4, -4.75, u), L(3.6, 3.92, u)), 28,
                (0, -4.2, 3.92), 4.0, .5, ARRIBA)
    if t < c["k_E2"]:
        u = TR(t, c["k_E1"], c["k_E2"])
        return ("E1", (d0, -6.0 + .25 * u, 5.7 + d1), (0, -3.1, 3.0), 24, (0, -4.3, 3.92), 8.0, .6, ARRIBA)
    if t < c["k_F1"]:
        u = TR(t, c["k_E2"], c["k_F1"])
        return ("E2", (-.72 + .1 * u + d0, -5.85 + .12 * u, 4.55 + d1), (.12, -4.7, 3.92), 32, (.12, -4.75, 3.92), 4.0, .5, ARRIBA)
    if t < c["k_F2"]:
        u = TR(t, c["k_F1"], c["k_F2"])
        return ("F1", (-3.4 + .3 * u + d0, 9.9 + .1 * u, 2.9 + d1), (2.6, 12.4, 1.8), 24, (2.6, 12.3, 1.8), 4.0, .4, OESTE)
    if t < c["k_F3"]:
        u = TR(t, c["k_F2"], c["k_F3"])
        return ("F2", (-.6 + .06 * u + d0, -5.85 + .08 * u, 4.75 + d1), (.05, -4.72, 3.93), 30, (.07, -4.77, 3.93), 3.2, .5, ARRIBA)
    if t < c["k_F4"]:
        u = TR(t, c["k_F3"], c["k_F4"])
        return ("F3", (6.0 - .15 * u + d0, 10.6 + .1 * u, 1.5 + d1), (3.5, 12.6, 1.9), 30, (3.9, 12.1, 1.8), 8.0, .45, ESTE)
    if t < c["k_G1"]:
        u = TR(t, c["k_F4"], c["k_G1"])
        return ("F4", (.15 + d0, -5.6 + .1 * u, 5.9 - .1 * u + d1), (0, -4.75, 3.92), 28, (0, -4.75, 3.92), 4.0, .5, ARRIBA)
    if t < c["k_G2"]:
        u = TR(t, c["k_G1"], c["k_G2"])
        return ("G1", (-.3 + d0, -9.0 + .3 * u, 5.3 + d1), (0, -4.4, 3.6), 30, (0, -5.6, 4.0), 4.0, .45, ARRIBA)
    if t < c["k_H1"]:
        u = TR(t, c["k_G2"], c["k_H1"])
        return ("G2", (4.2 - .2 * u + d0, 12.5 - .1 * u, 4.3 + d1), (-.7, 11.0, 1.75), 34, (-.5, 11.0, 1.9), 4.0, .5, CIMA)
    if t < c["k_H2"]:
        u = TR(t, c["k_H1"], c["k_H2"])
        return ("H1", (-.85 + d0, 7.3 + .9 * u, 1.3 + d1), (.6, 17.0, 1.5), 22, (0, 12.0, 1.2), 4.0, .62, None)
    if t < c["k_I"]:
        u = IO(TR(t, c["noarr"] - .1, c["arregla"] + .05))
        v = TR(t, c["k_H2"], c["k_I"])
        return ("H2", (L(6.0, 4.1, u) + 1.1 * math.sin(PI * u) - .2 * v + d0, L(10.6, 12.45, u), L(1.5, 4.35, u ** .5) + d1),   # rodea la torre por fuera y por arriba
                (L(3.5, -.7, u), L(12.6, 11.0, u), L(1.9, 1.75, u)), L(30, 34, u), (L(3.9, -.5, u), L(12.1, 11.0, u), 1.85), 4.0, .5,
                ESTE if u < .5 else CIMA)
    if t < c["k_J1"]:
        u = K.out_cubic(TR(t, c["k_I"], c["k_J1"]))
        return ("I", (L(-1.7, -2.2, u) + d0, L(23.0, 29.3, u), L(1.9, 2.3, u) + d1), (L(-.6, -3.0, u), L(29.0, 33.8, u), L(1.2, .75, u)), 28,
                (-3.0, 33.4, .8), 4.0, .55, FINAL)
    if t < c["k_J2"]:
        u = TR(t, c["k_J1"], c["k_J2"])
        return ("J1", (-2.6 + .2 * u + d0, 29.6 + .4 * u, 3.3 + d1), (-3.0, 33.6, .4), 30, (-3.0, 33.4, .8), 4.0, .5, FINAL)
    if t < c["k_J3"]:
        u = TR(t, c["k_J2"], c["k_J3"])
        return ("J2", (-3.0 + .12 * u + d0, 30.3, 3.5 - .2 * u + d1), (-3.0, 32.9, .2), 28, (-3.0, 32.8, .2), 4.0, .5, FINAL)
    if t < c["k_K"]:
        u = TR(t, c["k_J3"], c["k_K"])
        return ("J3", (-4.9 + .25 * u + d0, 29.6 + .2 * u, 3.2 + d1), (-1.9, 32.8, .3), 24, (-1.3, 32.6, 1.2), 4.0, .55, FINAL)
    if t < c["k_L1"]:
        u = IO(TR(t, c["producto"] + .9, c["plano"] - .2))
        return ("K", (L(-2.0, -2.7, u) + d0, L(30.3, 30.6, u), L(2.1, 3.1, u) + d1), (L(0, -3.0, u), L(33.3, 32.9, u), L(1.2, .2, u)), 28,
                (L(0, -3.0, u), L(32.6, 32.8, u), L(1.1, .2, u)), 4.0, .5, FINAL)
    if t < c["k_L2"]:
        u = TR(t, c["k_L1"], c["k_L2"])
        return ("L1", (.55 - .15 * u + d0, -4.55, 5.0 + d1), (-.1, -6.4, 3.85), 32, (-.2, -6.35, 3.85), 4.0, .45, ARRIBA)
    if t < c["k_M1"]:
        u = IO(TR(t, c["somos"] - .55, c["somos"] + .55))
        return ("L2", (L(-.3, .15, u) + d0, L(-4.3, -5.55, u), L(6.0, 5.85, u) + d1), (L(-.75, 0, u), L(-1.6, -4.75, u), L(.9, 3.92, u)), 28,
                (0, L(-1.5, -4.75, u), L(1.0, 3.92, u)), 5.6, .6, ARRIBA)
    if t < c["k_M2"]:
        u = TR(t, c["k_M1"], c["k_M2"])
        return ("M1", (-4.6 + .4 * u + d0, -1.5 + 1.0 * u, 6.2 + d1), (-.8, 13.0, .8), 24, (-1.0, 9.0, 1.0), 5.6, .8, ((-6.0, 4.0, 8.0), (-1.0, 12.0, .8), 700))
    if t < c["k_N"]:
        u = TR(t, c["k_M2"], c["k_N"])
        return ("M2", (-3.7 + d0, -3.3 + .8 * u, 1.95 + d1), (-1.5, 9.0, 1.05), 28, (-2.0, 6.0, 1.0), 5.6, .5, None)
    u = IO(TR(t, c["trabajo"] + .3, c["subio"] + .9))
    return ("N", (L(-1.1, -.15, u) + d0, L(-13.2, -8.7, u), L(1.6, 6.3, u) + d1), (0, L(2.0, -2.5, u), L(1.6, 2.9, u)), L(26, 24, u),
            (0, L(2.0, -5.0, u), L(1.6, 3.9, u)), L(4.0, 5.6, u), .5, ARRIBA)


# ---------------------------------------------------------------------------------------------- cuadro
def cuadro(K, t):
    r1 = K.vaiven(t, 7.3, 1), K.vaiven(t, 9.1, 1, 1.3), K.vaiven(t, 11.7, 1, .4)
    L, TR, IO = K.lerp, K.tramo, K.in_out
    W.apaga_rotulos(K)
    W.fundido(K, t, c["dur"])
    av = _avance(K, t)
    W.mueve_banda(av)
    nombre, pos, obj, lente, pfoco, fnum, nave, relleno = _plano(K, t, r1)
    W.luces_nave(K, nave)
    if relleno:
        o["relleno"].location, o["relleno"].data.energy = relleno[0], relleno[2]
        K.apunta(o["relleno"], relleno[1])
    else:
        o["relleno"].data.energy = 0
    hum = TR(t, c["medias"] - .05, c["medias"] + .5)                     # 0 → 1 cuando dice «funciona a medias»
    medias = t >= c["k_M1"]

    # ---- la pila: 36 cajas rojas en su tarima, y la 37 (encima, o sobre el banco de «lo normal»)
    esc = TR(t, c["leyo"] - .55, c["patron"] - .2)
    lee_pila = 0 < esc < 1
    zs = L(.15, 3.5, esc)                                                # la línea de luz sube por la torre
    pat = math.exp(-2.2 * (t - c["patron"])) if c["patron"] <= t < c["k_F2"] else 0.0
    for i, (x, y, z) in enumerate(PILA):
        f = 3.0 + .5 * math.sin(t * 2.1 + i * 1.7) + 9 * math.exp(-((t - c["unopor"] - .045 * i) / .08) ** 2) + 7 * pat
        if lee_pila:
            f += 8 * math.exp(-((z + .23 - zs) / .3) ** 2)
        W.pon_caja(K, i, (x, y, z), W.ROJO, f)
    en_banco = c["k_C"] <= t < c["k_D"]
    W.pon_caja(K, 36, P37_BANCO if en_banco else P37, W.ROJO, 3.5 + 7 * pat, giro=.12 if en_banco else .3)
    for ob in o["lector"]:
        K.ve(ob, lee_pila)
        ob.location.z = zs
    K.ve(o["lector_luz"], lee_pila)
    o["lector_luz"].location = (.5, 10.0, zs + .8)
    K.apunta(o["lector_luz"], (3.0, 12.3, zs))
    o["lector_luz"].data.energy = 520 if lee_pila else 0
    for luz in o["rojas"]:
        luz.data.energy = 30 + 60 * pat
    W.banco_ve(K, o["taller"], en_banco)
    W.banco_luz(K, o["taller"], TR(t, c["normal"] + .2, c["normal"] + .4) * (1 - TR(t, c["nohic"] - .15, c["nohic"] - .09)) if en_banco else 0)

    # ---- las cajas que corren por la banda, de estación en estación
    flujo = []
    ts0 = _ciclo(t)[0]
    for j in range(N_FLUJO):
        y = -18.0 + ((6.0 * j + av) % 72.0)                              # entran por el arranque de la banda y salen por el final
        flujo.append((y, j))
        col, fz = W.FRIO, 2.5
        if hum > 0 and j not in AUTO:
            col = W.mezcla_p(K, W.FRIO, W.CALIDA, hum)                   # la que todavía hace una persona
        elif (ts0 >= c["fix"] - .2 and abs(y - YE) <= .05 and t - ts0 >= 2.0) or (ts0 >= c["fix"] + 2.5 and YE + .05 < y < YE + 5.9):
            col, fz = W.AMBAR, 4.0                                        # hecha después del cambio: todavía no se sabe si sirvió
        W.pon_caja(K, I_FLUJO + j, (0, y) if -15.7 < y < 43.6 else None, col, fz)

    # ---- los cinco brazos de la línea
    bajas = []
    mira = leer = 0.0
    for k in range(5):
        ye = W.EST_Y[k]
        tt = t - DES[k]
        ts, nx = _ciclo(tt)
        sube = 1 - IO(TR(tt, nx - .6, nx - .25))
        if k == 2 and ts >= c["fix"] - .2:                               # después del cambio: primero lee, luego baja
            mira = IO(TR(tt, ts + .2, ts + .55)) * (1 - IO(TR(tt, ts + 1.5, ts + 1.8)))
            leer = TR(tt, ts + .7, ts + 1.5)
            baja = K.out_cubic(TR(tt, ts + 1.75, ts + 2.0)) * sube
        else:
            baja = K.out_cubic(TR(tt, ts + .95, ts + 1.2)) * sube
        hk = 0.0
        if medias and hum > 0:                                           # ¿la caja de esta estación la hace una persona?
            hk = hum * K.suave(sum(K.clamp(1 - abs(y - ye) / 6.0) for y, j in flujo if j not in AUTO))
        a = _ik((W.X_BRAZO, ye, 1.2), (0, ye + .05, ZB + .5 + .75 * (1 - baja)), .1)
        if k == 2 and mira > 0:
            a = _mez(K, a, MIRA, mira)
        if hk > 0:
            a = _mez(K, a, _reposo(K, t, k), hk)
        W.posa_brazo(W.B[k], *a)
        act = baja * (1 - hk)
        bajas.append(act)
        W.brazo_luz(K, W.B[k], W.AMBAR if act > .5 else W.FRIO, (5 + 14 * act) * (1 - .6 * hk) + (8 * mira if k == 2 else 0))
        col = W.FRIO if k != 2 else W.ROJO if t < c["fix"] else W.mezcla_p(K, W.ROJO, W.AMBAR, TR(t, c["fix"], c["fix"] + 1.1))
        W.estacion_luz(K, k, (.45 + .55 * act) * (1 - .5 * hk), col)
        W.banco_ve(K, W.BANCOS[k], medias)
        W.banco_luz(K, W.BANCOS[k], TR(hk, .35, .65) if medias else 0)
        if k == 2:
            p = _punta(BASE2, a)
            K.ve(o["lectura"], mira > .02)
            o["lectura"].data.energy = 45 * mira
            o["lectura"].location = p
            K.apunta(o["lectura"], (L(TAB_X0, TAB_X1, IO(TR(t, c["fix"], c["fix"] + 1.1))), TAB_Y, TAB_Z))

    # ---- el tablero de instrucciones: al lado del brazo (sin leer) y, después del cambio, delante
    o["tab"].location = (L(TAB_X0, TAB_X1, IO(TR(t, c["fix"], c["fix"] + 1.1))), TAB_Y, 0)
    o["tab"].rotation_euler = (0, 0, L(TAB_G0, TAB_G1, IO(TR(t, c["fix"] + .2, c["fix"] + 1.1))))
    fl = pat * (.6 + .4 * math.cos((t - c["patron"]) * 14))                # «encontró el patrón»: el tablero que nadie leyó
    for i, mat in enumerate(o["tb_l"]):
        on = TR(leer * 6, i, i + .6)
        K.pon_emision(mat, .3 + 5.5 * on + 7 * fl, W.ROJO if fl > .04 else W.mezcla_p(K, W.FRIO, W.CALIDA, on))
    K.pon_emision(m["tb_tit"], .9 + 2.6 * TR(leer, 0, .15) + 7 * fl, W.ROJO if fl > .04 else W.FRIO)
    if t < c["fix"]:
        K.pon_emision(m["tb_pil"], 6 if (t * 1.1) % 1 < .5 else .15, W.AMBAR)    # el piloto parpadea: nadie lo ha leído
    else:
        K.pon_emision(m["tb_pil"], .3 + 5 * leer, W.CALIDA)
    o["tb_luz"].data.energy = 150 * (1 + 2 * fl)

    # ---- chispas: el brazo de ESCRIBE (0) y el de PLANEA (1); mientras se construye la caja nueva, el del final
    obra = c["obra0"] <= t < c["obra1"]
    pn = (NUEVA[0] + .03 + .05 * math.sin(t * 9), NUEVA[1] + .08 * math.sin(t * 6.1), ZB + .5 + .03 * math.sin(t * 7.7))
    if obra:
        W.chispas(K, t, pn if (t * 2.3) % 1 < .82 else None, 1.0, 5, i=0)
    else:
        W.chispas(K, t, (.03, YE + .05, ZB + .5) if bajas[2] > .92 and (t * 1.9) % 1 < .8 else None, 1.0, 3, i=0)
    W.chispas(K, t, (.03, W.EST_Y[1] + .05, ZB + .5) if bajas[1] > .92 and ((t + .3) * 1.6) % 1 < .7 else None, .8, 11, i=1)

    # ---- el entrepiso: la mesa de planos, el otro sistema y el banco del que revisa
    enc = .22 + .78 * K.suave(TR(t, c["k_D"] + .3, c["porque"] + .9))    # la mesa se enciende cuando la cámara sube

    def h(t0, d):
        return TR(t, t0 - .08, t0 + .1) * (1 - TR(t, t0 + d, t0 + d + .5))

    remate = 4 * math.exp(-1.5 * (t - c["remate"])) if t >= c["remate"] else 0.0
    K.pon_emision(m["mesa_luz"], .1 * enc)
    K.pon_emision(m["pl"], 3.4 * enc + remate)
    K.pon_emision(m["pl_ag"], 3.2 * enc + 9 * h(c["qagente"], 1.2) + remate)
    K.pon_emision(m["pl_he"], 3.2 * enc + 9 * h(c["qherr"], 1.1) + remate)
    K.pon_emision(m["pl_in"], 3.2 * enc + 9 * h(c["qinst"], 1.0) + remate)
    o["mesa_res"].data.energy = 45 * enc
    um = IO(TR(t, c["propuso"] + .1, c["propuso"] + 1.0))
    px, pz = L(PX_IN0, PX_IN1, um), ZP + .004 + .09 * math.sin(PI * um)
    o["pieza"].location = (MESA[0] + px, PY[2] - .02, pz)
    prop = c["propuso"] <= t < c["aprob"]                                # ámbar = propuesta, todavía sin revisar
    if prop:
        K.pon_emision(m["pl_pieza"], 6 + 3 * math.sin(t * 7), W.AMBAR)
    else:
        K.pon_emision(m["pl_pieza"], 3.2 * enc + 9 * h(c["qinst"], 1.0) + remate + 6 * math.exp(-2 * max(0.0, t - c["aprob"])) * (t >= c["aprob"]), W.FRIO)
    K.ve(o["fantasma"], prop)
    ws = IO(TR(t, c["propuso"] - .5, c["propuso"] + .05)) * (1 - IO(TR(t, c["propuso"] + 1.15, c["propuso"] + 1.9)))
    a = _mez(K, _reposo(K, t, 2.0, 1.4), _ik(SISB, (MESA[0] + px, PY[2] - .02, pz + .02), 0.0, SIS_S), ws)
    W.posa_brazo(o["sis"], *a)
    W.brazo_luz(K, o["sis"], W.AMBAR if ws > .5 else W.FRIO, 4 + 8 * ws + (5 if lee_pila else 0))
    if t < c["persona"] - .12:
        uj = 0.0
    elif t < c["k_N"]:
        uj = TR(t, c["persona"] - .12, c["persona"] - .05)
    else:
        uj = TR(t, c["subio"] - .12, c["subio"] - .04)                    # «subió un piso»: se prende la lámpara de arriba
    W.banco_luz(K, o["jefe"], uj)
    rev = c["persona"] - .12 <= t < c["k_H1"]
    K.ve(o["revisor"], rev)
    o["revisor"].data.energy = 260 if rev else 0
    nmemo = int(6.99 * TR(t, c["equipo"] - .3, c["equipo"] + .9)) if t >= c["k_L1"] else 0
    for i, ob in enumerate(o["memo"]):
        K.ve(ob, i < nmemo)

    # ---- el embalaje: se le cae el frente, tres rollos, se desenrollan; el brazo los lee y construye una caja
    o["em_bis"].rotation_euler = (PI / 2 * _caer(TR(t, c["cae"], c["cae"] + .85)), 0, 0)
    o["em_luz"].data.energy = 35 * TR(t, c["notrae"] - .4, c["notrae"])
    en_final = c["k_I"] <= t < c["k_L1"]
    K.ve(o["em_foco"], en_final)
    o["em_foco"].data.energy = 300 if en_final else 0
    dplano = 5 * math.exp(-1.6 * (t - c["plano"])) if t >= c["plano"] else 0.0
    for s in range(3):
        us = K.out_cubic(TR(t, c["trae"] + .05 + .22 * s, c["trae"] + 1.15 + .22 * s))
        yr, kr = L(YR0, YR1, us), L(1.0, .42, us)
        o["rollos"][s].location = (HOJAS_X[s], yr, ZH + .07 * kr)
        o["rollos"][s].scale = (kr, kr, 1)
        hoja = o["hojas"][s]
        K.ve(hoja, us > .01)
        hoja.location = (HOJAS_X[s], (YS0 + yr) / 2, ZH)
        hoja.scale = (1, max(YS0 - yr, .01), 1)
        for ob, y in o["renglones"][s]:
            K.ve(ob, yr < y - .1)
        lee_doc = math.exp(-((t - (c["selos"] + .35 + .3 * s)) / .22) ** 2)      # el brazo pasa su luz por cada pliego
        K.pon_emision(m[f"doc{s}"], 2.6 + 5 * lee_doc + dplano)
    wr = IO(TR(t, c["selos"] - .1, c["selos"] + .35))
    wb = IO(TR(t, c["constr"] - .4, c["constr"] + .2))
    wo = IO(TR(t, c["producto"] - .15, c["producto"] + .7))
    xr = L(HOJAS_X[0], HOJAS_X[2], K.suave(TR(t, c["selos"] + .3, c["constr"] - .4)))
    a = _mez(K, _reposo(K, t, 4.0, 1.2), _ik(CONB, (xr, 32.75, .6), 0.0), wr)
    ab = _ik(CONB, pn, .1)
    a = _mez(K, a, (ab[0] % (2 * PI),) + ab[1:], wb)                     # gira por el sur (lejos del embalaje) hasta la banda
    a = _mez(K, a, _reposo(K, t, 4.0, 1.2), wo)
    W.posa_brazo(o["con"], *a)
    W.brazo_luz(K, o["con"], W.AMBAR if obra else W.FRIO, 5 + 9 * wr * (1 - wo) + (9 if obra else 0))
    if t >= c["obra0"] - .05:
        yn = NUEVA[1] + av - _avance(K, c["producto"])
        W.pon_caja(K, I_NUEVA, (NUEVA[0], yn) if yn < 43.6 else None, W.FRIO, 2.5 + 4 * TR(t, c["obra1"] - .3, c["obra1"]),
                   escala=L(.3, 1.0, K.out_cubic(TR(t, c["obra0"], c["obra1"] - .15))))
    else:
        W.pon_caja(K, I_NUEVA, None)

    # ---- cámara y rótulos
    W.camara(K, pos, obj, lente, math.dist(pos, pfoco), f=fnum)

    def R(clave, x, y, alto, t0, txt=None, dist=None, hasta=None):
        if hasta is not None and t >= hasta:
            return
        W.rotulo(K, clave, x, y, alto * K.resorte(TR(t, t0, t0 + .45)), txt, dist)

    if nombre == "A1":
        n = min(37, int(30 + 7.99 * K.clamp(t / .6)))                       # el contador cae en 37 a los 0.6 s
        W.rotulo(K, "n37", -.03, .29, .13 * (1 + .12 * math.exp(-9 * max(0.0, t - .6)) * (t >= .6)), str(n), dist=1.8)
        R("veces", -.03, .2, .03, .5, dist=1.8)
    elif nombre == "A2":
        R("sinleer", -.03, -.25, .05, c["sinleer"] - .05, dist=3.0)
    elif nombre == "B":
        R("warp", -.03, .31, .085, c["warp"] - .1, dist=3.0)
        R("fabag", -.03, .245, .028, c["fabag"] - .1, dist=3.0)
    elif nombre == "C":
        R("uno", -.03, -.24, .04, c["unopor"] - .05, dist=2.4, hasta=c["nohic"] - .15)
    elif nombre == "D":
        R("arch1", -.03, .31, .06, c["tambien"] + .1, dist=2.0)
        R("arch2", -.03, .255, .026, c["archivo"] - .25, dist=2.0)
    elif nombre in ("E1", "E2"):
        if t >= c["qagente"] - .1:
            txt, t0 = ("QUÉ AGENTE", c["qagente"]) if t < c["qherr"] - .1 else ("QUÉ HERRAMIENTAS", c["qherr"]) if t < c["qinst"] - .1 else ("QUÉ INSTRUCCIONES", c["qinst"])
            R("que", -.03, .3 if nombre == "E2" else .075, .03, t0 - .08, txt, dist=1.4 if nombre == "E2" else 1.6)
    elif nombre == "F1":
        R("patron", -.03, -.26, .045, c["patron"] + .25, dist=2.2)
    elif nombre == "F3":
        R("noal", -.03, .3, .042, c["noal"] - .05, dist=1.3)
    elif nombre == "F4":
        R("ala", -.03, .33, .05, c["ala"] + .05, dist=1.5)
    elif nombre == "G1":
        R("persona", -.03, .31, .027, c["persona"] + .15, dist=2.6)
    elif nombre == "G2":
        R("corridas", -.03, .33, .027, c["corridas"] - .3, dist=3.0)
    elif nombre == "H2":
        R("n37", -.03, .3, .09, c["sila"] + .7, "37", dist=2.2, hasta=c["noarr"] + .5)
        R("arregla", -.03, .33, .033, c["arregla"] + .05, dist=3.0)
    elif nombre == "J1":
        R("strong", -.03, .31, .058, c["strong"] - .05, dist=3.2)
        R("sincod", -.03, .245, .036, c["notrae"] - .05, dist=3.2)
    elif nombre == "J2":
        R("docs", -.03, -.26, .042, c["tres"] - .12, dist=3.0)
    elif nombre == "K":
        R("prod1", -.03, -.19, .03, c["producto"] + .25, dist=2.8)
        R("prod2", -.03, -.26, .055, c["plano"] + .05, dist=2.8)
    elif nombre == "L1":
        R("zach", -.03, .31, .055, c["zach"] - .05, dist=1.9)
        R("fund", -.03, .25, .028, c["fund"], dist=1.9)
    elif nombre == "L2":
        R("ing", -.03, .33, .058, c["yano"] + .5, dist=2.0)
        if t < c["somos"] - .1:
            R("de", -.03, .265, .036, c["deprod"] - .1, "DE PRODUCTO", dist=2.0)
        else:
            R("de", -.03, .265, .036, c["defab"] - .12, "DE FÁBRICA", dist=2.0)
    elif nombre == "M1":
        R("medias", -.03, .31, .034, c["medias"] - .08, dist=2.5)
    elif nombre == "M2":
        R("pct", -.03, .31, .068, c["tercio"] + .15, dist=3.0)
        R("tareas", -.03, .245, .03, c["untercio"], dist=3.0)
