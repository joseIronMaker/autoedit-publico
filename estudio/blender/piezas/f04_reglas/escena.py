"""f04 · Las reglas en la máquina. No revises cada pieza: construye una banda donde la pieza mala no cabe.

Geografía (la banda corre hacia +Y por x = 0): brazo ESCRIBE (y 12, el agente) · tres GALGAS de acero con su placa
REGLA 12 / 13 / 14 (y 14, 15.5, 17): un arco pasa / no pasa por el que la caja torcida no cabe · el banco de ella con
su lámpara y su libreta REGLAS (x -2.3, y 15.5) · bote de chatarra (x -1.95, y 13.4) · brazo 3 (y 18) y tarima de lo
deshecho con su baliza (x 1.75, y 19.55) · brazo que parcha (y 21) · celda poka-yoke aparte (x -3, y 30): molde con saliente.

Planos: A1 la banda llena cruza las galgas y el contador sube a 3,000 · A2 un solo banco prendido · B el banco: LAUREN TAN
C el equipo: 11,000, brazos soldando · D un brazo saca una caja roja a la tarima: 1 de cada 200 · E el bote lleno y su caja
bajo la lámpara · F la banda vuela y la lámpara se apaga · G el molde: la pieza al revés no entra, girada sí (POKA-YOKE)
H de cerca, otra vez, y la lámpara de al lado se apaga · I la caja entra justa en la galga · J1 las notas se van y la
libreta REGLAS se cierra · J2 las galgas caen sobre la banda y se atornillan · K el brazo tuerce la caja, la galga la
frena, la placa REGLA 12 en rojo, el brazo la regresa · L1 la galga barre las notas de las cajas · L2 todo corre solo, a
oscuras · M la tarima cuenta; lo que se parcha después, no · N seis focos y la banda acelera · O desde arriba la lámpara se
apaga · P la caja torcida no cabe.

`tiempos()` no usa bpy: `partitura.py` importa este archivo (con un bpy de mentira) para sonar con el mismo reloj.
"""
import math
import sys
from pathlib import Path

import bpy

AQUI = Path(__file__).parent
sys.path.insert(0, str(AQUI.parents[1] / "series" / "fabrica"))
import mundo as W  # noqa: E402

o, m, c = W.o, W.m, {}
Z = W.Z_BANDA
GAL_Y = (14.0, 15.5, 17.0)
GAL_TXT = ("REGLA", "REGLA", "REGLA")
HX, HY = -2.3, 15.5                       # el banco de ella (de cara a la banda)
BNX, BNY = -1.95, 13.4                    # bote de chatarra
PLX, PLY, PLZ = 1.75, 19.55, .115         # tarima de lo deshecho (a un cuarto de vuelta del brazo 3)
YP = 21.0                                 # brazo que parcha
PX, PY, FZ = -3.0, 30.0, .94              # molde poka-yoke (FZ = fondo del nido)
GIRO, Y_TOPE = .5, 13.63                  # la caja torcida y dónde se atora: su esquina (a 44 cm del eje) no cabe en 38
Y_BARRE = 13.90                           # donde el travesaño de la galga 12 barre las notas
I_BIN, I_MALA, I_ROJA, I_MIA = 52, 57, 58, 59
BOTE = (((-.2, -.15, .09), (0, 0, .15)), ((.2, .14, .34), (.5, .2, -.4)), ((-.12, .12, .6), (-.35, .3, .8)),
        ((.14, -.2, .7), (.6, -.5, .2)), ((-.02, -.02, .98), (.3, -.25, 1.1)))
NOTAS_MESA = ((.22, .15, .2), (.12, .05, -.15), (-.03, .13, .3), (.24, .0, -.1), (.05, -.04, .45), (-.12, .03, .1))
N_NB = 8
GAL, GANT, NM, NB, MES, OCULTOS = [], {}, [], [], [], []
FRASES = (("los", "los mandó"), ("sola", "una sola persona"), ("sellama", "se llama lauren"), ("lauren", "lauren tan"),
          ("equipode", "equipo de grok"), ("suequipo", "su equipo completo"), ("once", "once mil"), ("hechos", "hechos con agentes"),
          ("yhubo", "y hubo que"), ("deshacer", "deshacer más"), ("uno", "uno de cada"), ("platica", "su plática se"),
          ("todo", "todo el código"), ("basura", "basura menos"), ("menos", "menos el mío"), ("mio", "mío"), ("truco", "el truco"),
          ("noes", "no es leer"), ("fabricas", "en las fábricas"), ("toyota", "toyota le dicen"), ("poka", "poka-yoke"),
          ("aprueba", "a prueba de"), ("lapieza", "la pieza solo"), ("solo", "solo entra"), ("forma", "forma"),
          ("nodep", "no dependes"), ("alguien", "alguien se acuerde"), ("ella", "ella hizo eso"), ("codigo", "código cada"),
          ("cada", "cada regla del"), ("coment", "comentario"), ("odoc", "o un documento"), ("nadie", "nadie lee"),
          ("lee", "lee y se"), ("yse", "y se volvió"), ("revision", "revisión automática"), ("auto", "automática"),
          ("si", "si el agente"), ("rompe", "rompe"), ("frena", "frena"), ("dice", "le dice cuál"), ("problema", "problema"),
          ("prohib", "prohibieron casi"), ("loque", "lo que importa"), ("reglas", "reglas que se"), ("dos", "dos avisos"),
          ("uno2", "uno de cada doscientos cuenta"), ("cuenta", "cuenta lo que"), ("nolo", "no lo que"), ("yaella", "y a ella"),
          ("seis", "seis meses"), ("norev", "no revisa cada"), ("revisa", "revisa cada"), ("constr", "construyó una banda"),
          ("nocabe", "no cabe"), ("cabe", "cabe"))


def tiempos(T, dur):
    """Los momentos de la voz y lo que se deriva de ellos (cortes de plano y golpes de la acción)."""
    for clave, frase in FRASES:
        c[clave] = T(frase).s
    c["dur"] = dur
    for plano, clave, d in (("sA2", "los", .1), ("sB", "sellama", .3), ("sC", "suequipo", .3), ("sD", "yhubo", .3), ("sE", "platica", .3),
                            ("sF", "truco", .3), ("sG", "fabricas", .3), ("sH", "lapieza", .3), ("sI", "ella", .3), ("sJ", "cada", .3),
                            ("sJ2", "yse", .15), ("sK", "si", .3), ("sL", "prohib", .3), ("sL2", "loque", .15), ("sM", "dos", .3),
                            ("sN", "yaella", .3), ("sO", "norev", .3), ("sP", "constr", .3)):
        c[plano] = c[clave] - d
    c["t11"] = c["once"] + .55                                  # el contador llega a 11,000
    c["tp"] = c["deshacer"] - .25                               # el brazo 3 toma la caja roja
    c["cae"] = c["tp"] + 1.2                                    # y la deja en la tarima
    c["tira"] = c["basura"] - .6                                # una caja más vuela al bote
    c["tb1"], c["tg1"] = c["toyota"] - .2, c["poka"] + .1       # molde: al revés no entra / girada, entra
    c["tr"] = c["aprueba"] + .35                                # la saca para repetirlo
    c["tb2"], c["tg2"] = c["solo"], c["forma"] + .1
    for k in range(3):
        c[f"td{k}"] = c["yse"] + .05 + .25 * k                  # cada galga cae sobre la banda
    c["pasa"] = c["auto"] + .75                                 # la primera caja cruza la galga 12
    c["ka"], c["kb"] = c["problema"] - .1, c["problema"] + .5   # el brazo regresa la caja torcida


# ------------------------------------------------------------------------------------------ construcción
def _galga(K, k):
    """Galga pasa / no pasa: dos mordazas a 38 cm del eje y un travesaño a 1.42 m. La caja derecha pasa con 3 cm de
    holgura; torcida (o con algo encima) no cabe. Arriba, la placa con el número de la regla."""
    R = K.vacio(f"ga{k}", (0, GAL_Y[k], 0))
    txt = W.luz_mat(K, f"ga_txt{k}", W.FRIO, 1.8)
    bar = W.luz_mat(K, f"ga_bar{k}", W.VERDE, .5)
    leds = [W.luz_mat(K, f"ga_led{k}{j}", W.ROJO, .03) for j in (0, 1)]
    p = [K.bloque(f"ga_v{k}", (1.68, .14, .12), m["acero"], bisel=.015, pos=(0, 0, 1.48)),
         K.bloque(f"ga_pl{k}", (1.0, .05, .3), m["negro"], bisel=.015, pos=(0, -.03, 1.77)),
         K.bloque(f"ga_mc{k}", (1.06, .03, .36), m["acero"], bisel=.01, pos=(0, .01, 1.77)),
         K.bloque(f"ga_bar{k}", (1.2, .02, .035), bar, bisel=.006, pos=(0, -.078, 1.48))]
    tx = K.texto(f"ga_t{k}", GAL_TXT[k], .17, txt, grosor=.004, interletra=1.1)
    tx.rotation_euler, tx.location = (math.pi / 2, 0, 0), (0, -.062, 1.765)
    p.append(tx)
    pernos = []
    for j, s in enumerate((-1, 1)):
        pe = K.cilindro(f"ga_pe{k}{s}", .042, .04, m["negro"], pos=(s * .78, 0, 1.56), seg=6, bisel=.004)
        pernos.append(pe)
        p += [K.bloque(f"ga_p{k}{s}", (.12, .14, 1.6), m["acero"], bisel=.015, pos=(s * .78, 0, 0), centro=False),
              K.bloque(f"ga_z{k}{s}", (.26, .26, .03), m["negro"], bisel=.008, pos=(s * .78, 0, .015)),
              K.bloque(f"ga_j{k}{s}", (.19, .46, .5), m["amarillo"], bisel=.02, pos=(s * .485, 0, 1.18)),
              K.bloque(f"ga_w{k}{s}", (.014, .42, .44), m["acero"], bisel=.004, pos=(s * .384, 0, 1.18)),
              K.bloque(f"ga_m{k}{s}", (.16, .1, .08), m["acero"], bisel=.01, pos=(s * .65, 0, 1.3)),
              K.bloque(f"ga_n{k}{s}", (.16, .1, .08), m["acero"], bisel=.01, pos=(s * .65, 0, 1.02)),
              K.bloque(f"ga_s{k}{s}", (.06, .05, .1), m["acero"], pos=(s * .35, -.01, 1.58)),
              K.bloque(f"ga_l{k}{s}", (.15, .012, .03), leds[j], pos=(s * .485, -.236, 1.38)),
              K.cilindro(f"ga_a{k}{s}", .06, .008, m["acero"], pos=(s * .78, 0, 1.544), seg=20), pe]
        for z in (1.05, 1.25):
            p.append(K.cilindro(f"ga_b{k}{s}{z}", .022, .02, m["negro"], eje="Y", pos=(s * .485, -.238, z), seg=6))
    K.cuelga(R, *p)
    luz = K.luz(f"ga_luz{k}", "POINT", (0, -.35, 1.62), 0, W.VERDE, .08, sombra=False)
    luz.parent = R
    GAL.append({"raiz": R, "txt": txt, "bar": bar, "leds": leds, "luz": luz, "pernos": pernos, "partes": p})


def _bote(K):
    mb = m["bote"] = K.pintura("bote", (.09, .12, .13), rug=.5, mugre=.6, metal=.7)
    K.bloque("bo_f", (1.2, 1.1, .04), mb, pos=(BNX, BNY, .07))
    for s in (-1, 1):
        K.bloque(f"bo_x{s}", (.04, 1.1, .78), mb, bisel=.008, pos=(BNX + s * .6, BNY, .05), centro=False)
        K.bloque(f"bo_y{s}", (1.24, .04, .78), mb, bisel=.008, pos=(BNX, BNY + s * .55, .05), centro=False)
        K.bloque(f"bo_rx{s}", (.07, 1.18, .05), m["amarillo"], bisel=.01, pos=(BNX + s * .6, BNY, .84))
        K.bloque(f"bo_ry{s}", (1.3, .07, .05), m["amarillo"], bisel=.01, pos=(BNX, BNY + s * .55, .84))
        K.bloque(f"bo_p{s}", (1.1, .1, .05), m["negro"], bisel=.008, pos=(BNX, BNY + s * .35, .025))


def _tarima(K):
    for dx in (-.42, 0, .42):
        K.bloque(f"ta_l{dx}", (.09, 1.0, .09), m["madera"], bisel=.006, pos=(PLX + dx, PLY, .045))
    for k in range(5):
        K.bloque(f"ta_t{k}", (1.0, .15, .025), m["madera"], bisel=.004, pos=(PLX, PLY - .42 + .21 * k, .1025))
    x, y = PLX + .42, PLY + .42                               # la baliza que cuenta: bajita, en una esquina de la tarima
    m["tor"] = W.luz_mat(K, "tor", W.ROJO, .1)
    K.bloque("tor_p", (.05, .05, .5), m["acero"], bisel=.008, pos=(x, y, .115), centro=False)
    K.cilindro("tor_b", .07, .04, m["negro"], pos=(x, y, .635), seg=24, bisel=.008)
    K.cilindro("tor_l", .055, .13, m["tor"], pos=(x, y, .72), seg=24)
    K.cilindro("tor_c", .068, .025, m["negro"], pos=(x, y, .797), seg=24, bisel=.006)
    o["tor_luz"] = K.luz("tor_luz", "POINT", (x - .15, y - .15, .8), 0, W.ROJO, .1, sombra=False)


def _libreta(K):
    """En el banco: la libreta de reglas (abierta, con renglones) y las notas sueltas. Lo que nadie lee."""
    m["tapa"] = K.pintura("tapa", (.13, .035, .03), rug=.5, mugre=.3)
    m["titulo"] = K.material("titulo", (.8, .78, .7), rug=.5, emision=.7, color_emision=(1.0, .9, .75))
    m["nota"] = K.material("nota", (.9, .72, .12), rug=.6, emision=.3, color_emision=(1.0, .8, .2))
    x, y = HX + .02, HY + .36
    K.bloque("lb_c", (.25, .31, .006), m["tapa"], bisel=.002, pos=(x, y, .833))
    K.bloque("lb_h", (.24, .30, .016), m["papel"], pos=(x, y, .843))
    for k in range(6):
        K.bloque(f"lb_r{k}", (.003, .2 + .03 * (k % 2), .001), m["negro"], pos=(x - .085 + .034 * k, y - .015 * (k % 2), .8515))
    K.cilindro("lb_e", .008, .29, m["acero"], eje="Y", pos=(x - .12, y, .853), seg=10)
    H = o["tapa_g"] = K.vacio("tapa_g", (x - .12, y, .853))
    tx = K.texto("lb_t", "REGLAS", .06, m["titulo"], interletra=1.12)
    tx.rotation_euler, tx.location = (0, 0, math.pi / 2), (.125, 0, .0075)
    K.cuelga(H, K.bloque("lb_tapa", (.24, .30, .006), m["tapa"], bisel=.002, pos=(.12, 0, .004)), tx)
    for k, (dx, dy, rz) in enumerate(NOTAS_MESA):
        NM.append(K.bloque(f"nm{k}", (.075, .075, .002), m["nota"], pos=(HX + dx, HY + dy, .832)))
    # seis focos: los meses que le tomó confiar
    K.bloque("ms_p", (.03, .56, .14), m["negro"], bisel=.008, pos=(HX + .345, HY - .33, .9))
    for k in range(6):
        mt = W.luz_mat(K, f"mes{k}", W.AMBAR, .05)
        K.cilindro(f"ms_l{k}", .03, .02, mt, eje="X", pos=(HX + .322, HY - .555 + .09 * k, .9), seg=20)
        MES.append(mt)
    for k in range(N_NB):                                      # las notas que viajan pegadas a las cajas
        NB.append(K.bloque(f"nb{k}", (.2, .006, .13), m["nota"], pos=(0, 0, -5)))


def _poka_monta(K):
    """El molde: un nido con un saliente amarillo en una esquina. La pieza trae la muesca que le corresponde."""
    K.bloque("pk_ped", (.7, .56, .86), m["pilar2"], bisel=.03, pos=(PX, PY, 0), centro=False)
    K.bloque("pk_zoc", (.8, .66, .06), m["negro"], bisel=.01, pos=(PX, PY, .03))
    est = m["pk_est"] = W.luz_mat(K, "pk_est", W.AMBAR, .6)
    R = K.vacio("pk_molde", (PX, PY, FZ))
    p = [K.bloque("pk_base", (.74, .6, .08), m["acero"], bisel=.012, pos=(0, 0, -.04)),
         K.bloque("pk_s", (.17, .11, .05), m["amarillo"], bisel=.006, pos=(.165, .125, .025)),
         K.bloque("pk_e1", (.5, .012, .03), est, pos=(0, -.306, -.04)),
         K.bloque("pk_e2", (.012, .4, .03), est, pos=(.376, 0, -.04))]
    for s in (-1, 1):
        p += [K.bloque(f"pk_wx{s}", (.05, .48, .05), m["negro"], bisel=.006, pos=(s * .285, 0, .025)),
              K.bloque(f"pk_wy{s}", (.62, .05, .05), m["negro"], bisel=.006, pos=(0, s * .215, .025))]
    K.cuelga(R, *p)
    P = o["pieza"] = K.vacio("pk_pieza", (PX, PY, FZ))
    K.cuelga(P, K.bloque("pz_a", (.5, .24, .06), m["blanco"], bisel=.008, pos=(0, -.06, .03)),
             K.bloque("pz_b", (.32, .12, .06), m["blanco"], bisel=.008, pos=(-.09, .12, .03)),
             K.cilindro("pz_c1", .035, .02, m["acero"], pos=(-.15, -.06, .068), seg=20),
             K.cilindro("pz_c2", .035, .02, m["acero"], pos=(.13, -.06, .068), seg=20),
             K.bloque("pz_m", (.3, .02, .004), m["amarillo"], pos=(-.09, .12, .062)))
    o["pk"] = W.brazo(K, "pk", (PX - 1.55, PY))
    o["pk_banco"] = W.banco(K, "pk_banco", (PX - 1.4, PY + 1.6), giro=math.pi)
    o["pk_foco"] = K.foco("pk_foco", (PX + .6, PY - 1.2, 4.2), (PX, PY, .95), 900, (.85, .92, 1.0), cono=40, suave=.6, radio=.1)
    o["pk_foco"].data.volume_factor = .5
    o["pk_calor"] = K.luz("pk_calor", "POINT", (PX - .5, PY + .9, 1.5), 0, W.CALIDA, .1, sombra=False)
    o["pk_led"] = K.luz("pk_led", "POINT", (PX + .2, PY - .4, FZ + .25), 0, W.VERDE, .04, sombra=False)


def monta(K):
    T, dur = W.monta_base(K, AQUI)
    tiempos(T, dur)
    K.COL = W.C["cajas"]
    W.cajas(K, 30)                                             # 60 cajas en total
    W.C["galgas"] = K.decorado("galgas")
    for k in range(3):
        _galga(K, k)
    W.C["linea4"] = K.decorado("linea4")
    _bote(K)
    _tarima(K)
    o["parche"] = W.brazo(K, "parche", (W.X_BRAZO, YP))
    _libreta(K)
    W.C["poka"] = K.decorado("poka")
    _poka_monta(K)
    for k in range(5):
        GANT[k] = [bpy.data.objects[n] for n in (f"est_p{k}-1", f"est_p{k}1", f"est_v{k}", f"est_r{k}", f"est_t{k}", f"est_barra{k}")]
    o["jefe"]["raiz"].location, o["jefe"]["raiz"].rotation_euler = (HX, HY, 0), (0, 0, -math.pi / 2)
    OCULTOS.extend(bpy.data.objects[n] for n in ("jefe_tabl", "jefe_hoja", "jefe_hoja2", "jefe_taza"))
    for b in W.BANCOS:
        W.banco_luz(K, b, 0)
    K.COL = W.C["hud"]
    for clave, txt, mat, il in (("num", "3,000", "hud", 1.0), ("sub", "CAMBIOS EN UN MES", "hud2", 1.15),
                                ("sub2", "NO LO CORREGIDO DESPUÉS", "hud_rojo", 1.12), ("lauren", "LAUREN TAN", "hud", 1.1),
                                ("grok", "EQUIPO DE GROK BOT", "hud2", 1.15), ("slop", "ALL CODE IS SLOP", "hud", 1.08),
                                ("mine", "(EXCEPT MINE)", "hud2", 1.12), ("toyota", "TOYOTA", "hud2", 1.25),
                                ("poka", "POKA-YOKE", "hud", 1.08), ("aprueba", "A PRUEBA DE ERRORES", "hud2", 1.15)):
        W.rotulo_nuevo(K, clave, txt, mat, il)


# ------------------------------------------------------------------------------------------- utilerías
def _luz(K, ob, e):
    ob.data.energy = e
    K.ve(ob, e > .01)


def _gant(K, k, vis):
    for h in GANT[k]:
        K.ve(h, vis)


def _heroe(K, u):
    """El banco de ella: u = 1 lámpara prendida (está mirando), 0 apagada."""
    W.banco_ve(K, o["jefe"], True)
    W.banco_luz(K, o["jefe"], u)
    for h in OCULTOS:
        K.ve(h, False)


def _std(j, y):
    """Una caja es fría hasta que cruza la primera galga; de ahí en adelante, verde: pasó la revisión."""
    return (W.VERDE, 4.0, 0.0) if y > GAL_Y[0] + .1 else (W.FRIO, 2.5, 0.0)


def _flujo(K, t, v, esp=1.6, ya=-15.0, yb=43.6, pinta=_std, av=None, ref=0.0):
    """Cajas en retícula: la caja j va en y = j*esp + avance + ref (avance = v*t, o `av`). `pinta(j, y)` devuelve
    (color, fuerza, giro) o None para saltarla. Devuelve [(j, y)] de las que puso."""
    s = v * t if av is None else av
    j = math.ceil((ya - s - ref) / esp)
    puestas, i = [], 0
    while i < I_BIN:
        y = j * esp + s + ref
        if y > yb:
            break
        r = pinta(j, y)
        if r is not None:
            W.pon_caja(K, i, (0, y), r[0], r[1], giro=r[2])
            puestas.append((j, y))
            i += 1
        j += 1
    W.mueve_banda(s)
    return puestas


def _ys(puestas):
    return [y for _j, y in puestas]


def _alto(K, t, b, fase=0.0):
    """Brazo en espera, con la herramienta arriba de la banda (libra las cajas)."""
    W.brazo_a(b, (.3, b["base"][1], 2.05 + .04 * math.sin(t * 1.7 + fase)), inclina=.12)
    W.brazo_luz(K, b, W.FRIO, 3)


def _toca(K, t, b, ys, ye, esp, col=W.FRIO):
    """El brazo baja a tocar cada caja que le pasa enfrente (en y = ye). Devuelve (cuánto la toca, dónde)."""
    dy = K.clamp(min((y - ye for y in ys), key=abs, default=esp / 2) / esp, -.5, .5)
    w = math.cos(math.pi * dy) ** 2
    y = ye + dy * esp * w
    W.brazo_a(b, (0, y, Z + .5 + .6 * (1 - w) ** .7), inclina=.25 * dy)
    W.brazo_luz(K, b, col, 4 + 14 * w ** 3)
    return w, y


def _galgas(K, t, ys=(), on=(1.0, 1.0, 1.0), rojo=-1, alarma=0.0):
    """Las placas: cada galga da un pulso verde cuando una caja la cruza; la `rojo` se pone en alarma."""
    for k, g in enumerate(GAL):
        u = K.clamp(1 - min((abs(y - GAL_Y[k]) for y in ys), default=9) / .45)
        if k == rojo and alarma > .01:
            p = .55 + .45 * math.sin(t * 19)
            K.pon_emision(g["txt"], (2.5 + 5 * p) * alarma, W.ROJO)
            K.pon_emision(g["bar"], 7 * alarma, W.ROJO)
            for l in g["leds"]:
                K.pon_emision(l, 9 * p * alarma, W.ROJO)
            g["luz"].data.color = W.ROJO
            _luz(K, g["luz"], 70 * alarma)
        else:
            e = on[k]
            K.pon_emision(g["txt"], .04 + e * (1.7 + 4.5 * u), W.mezcla_p(K, W.FRIO, W.VERDE, u))
            K.pon_emision(g["bar"], .03 + e * (.5 + 8 * u), W.VERDE)
            for l in g["leds"]:
                K.pon_emision(l, .03, W.ROJO)
            g["luz"].data.color = W.VERDE
            _luz(K, g["luz"], 45 * u * e)


def _bote_cajas(K, t):
    """Lo que hay en el bote: cuatro cajas tiradas, y una quinta que cae cuando la voz dice «basura»."""
    for k, (p, r) in enumerate(BOTE):
        if k == 4:
            if t < c["tira"]:
                continue
            u = K.tramo(t, c["tira"], c["basura"])
            a = (1.95, 0, Z)                                   # sale de la banda
            p = (K.lerp(a[0], p[0], u), K.lerp(a[1], p[1], u), K.lerp(a[2], p[2], u) + 1.1 * math.sin(math.pi * u))
            r = (r[0] * u + 5 * (1 - u), r[1] * u - 3 * (1 - u), r[2] * u)
        W.pon_caja(K, I_BIN + k, (BNX + p[0], BNY + p[1], p[2]), W.FRIO, .12)
        W.CAJAS[I_BIN + k][0].rotation_euler = r


def _mesa(K, t):
    """Libreta, notas y focos del banco, según el momento: son los mismos en cualquier plano."""
    ang = 2.9 * (1 - K.tramo(t, c["odoc"] + .2, c["nadie"]) ** 2)
    o["tapa_g"].rotation_euler = (0, -ang, 0)
    for k, (ob, (dx, dy, rz)) in enumerate(zip(NM, NOTAS_MESA)):
        canto = (dx + .42) / 1.6                               # lo que tarda en llegar al canto de la mesa
        tau = min(max(0.0, t - c["coment"] - .05 - .09 * k), canto + .42)      # 0.42 s después ya está en el piso
        x = HX + dx - 1.6 * tau
        cae = max(0.0, tau - canto)
        ob.location = (x, HY + dy + .1 * tau, max(.832 - 4.9 * cae * cae, .011))
        ob.rotation_euler = (2 * cae, 0, rz + 3 * tau)
    for k, mt in enumerate(MES):
        K.pon_emision(mt, .05 + 9 * K.tramo(t, c["seis"] - .95 + .2 * k, c["seis"] - .89 + .2 * k), W.AMBAR)


def _nota_banda(K, j, y, v):
    """La nota pegada a la caja j: va parada sobre la tapa y el travesaño de la galga 12 la barre. Una de cada
    cuatro va acostada y pasa: «casi todos»."""
    if not 11.0 < y < 21.0:
        return
    ob = NB[j % N_NB]
    K.ve(ob, True)
    if j % 4 == 0:
        ob.location, ob.rotation_euler = (.05, y - .05, Z + .482), (math.pi / 2, 0, .3)
    elif y < Y_BARRE:
        ob.location, ob.rotation_euler = (0, y, Z + .543), (.06 * math.sin(j * 2.1), 0, .2 * math.sin(j * 1.3))
    else:
        tau = min((y - Y_BARRE) / v, .62)                      # a los 0.62 s ya está en el piso, fuera de la banda
        ob.location = (-2.2 * tau, Y_BARRE - .05 - .5 * tau, max(Z + .543 + .6 * tau - 4.9 * tau * tau, .012))
        ob.rotation_euler = (9 * tau, 5 * tau, 7 * tau) if tau < .62 else (0, 0, 4.3)


def _polar(ang, rad, z, bx=W.X_BRAZO, by=18.0):
    return (bx + rad * math.cos(ang), by + rad * math.sin(ang), z)


def _ciclo(K, t, tb, tg):
    """La pieza baja al revés y choca con el saliente en tb; sube, gira media vuelta y asienta en tg.
    Devuelve (altura sobre el fondo, fracción de giro, cuánto está atorada, estado 0 espera / 1 no entra / 2 entró)."""
    if t < tb:
        return .30 - .248 * K.tramo(t, tb - .5, tb) ** 2 + .01 * math.sin(t * 2.3) * (t < tb - .5), 0.0, 0.0, 0
    if t < tg - .3:
        z = .052 + .17 * K.suave(K.tramo(t, tb + .25, tb + .45))
        return z, K.in_out(K.tramo(t, tb + .45, tg - .3)), 1 - K.tramo(t, tb + .25, tb + .35), 1 if t < tb + .45 else 0
    return .222 * (1 - K.tramo(t, tg - .3, tg) ** 2), 1.0, 0.0, 2 if t >= tg else 0


def _poka(K, t):
    """Toda la celda: pieza, brazo, luces de estado y la lámpara de al lado."""
    if t < c["tr"]:
        z, rot, pega, est = _ciclo(K, t, c["tb1"], c["tg1"])
    elif t < c["tb2"] - .5:
        z, rot = .30 * K.suave(K.tramo(t, c["tr"], c["tr"] + .4)), 1 - K.in_out(K.tramo(t, c["tr"] + .4, c["tr"] + 1.0))
        pega, est = 0.0, 2 if t < c["tr"] + .1 else 0
    else:
        z, rot, pega, est = _ciclo(K, t, c["tb2"], c["tg2"])
    P = o["pieza"]
    P.location = (PX, PY, FZ + z - .022 * pega + .004 * math.sin(t * 60) * pega)
    P.rotation_euler = (-.07 * pega, .07 * pega, math.pi * (1 - rot))      # al revés (pi) queda montada en el saliente
    sube = (.18 * K.suave(K.tramo(t, c["tg1"] + .3, c["tg1"] + .6)) * (1 - K.suave(K.tramo(t, c["tr"] - .35, c["tr"])))
            + .55 * K.suave(K.tramo(t, c["tg2"] + .45, c["tg2"] + 1.05)))
    W.brazo_a(o["pk"], (PX, PY, FZ + z + .07 + sube), inclina=0.0)
    col, fz = ((W.AMBAR, .6), (W.ROJO, 5 + 4 * math.sin(t * 24)), (W.VERDE, 7.0))[est]
    K.pon_emision(m["pk_est"], fz, col)
    W.brazo_luz(K, o["pk"], col if est else W.FRIO, 6)
    o["pk_led"].data.color = col
    _luz(K, o["pk_led"], (0, 45, 32)[est])
    lamp = 1 - K.tramo(t, c["alguien"] - .02, c["alguien"] + .08)
    W.banco_ve(K, o["pk_banco"], True)
    W.banco_luz(K, o["pk_banco"], lamp)
    _luz(K, o["pk_foco"], 800)
    _luz(K, o["pk_calor"], 70 * lamp)
    return lamp


# ----------------------------------------------------------------------------------------------- cuadro
def cuadro(K, t):
    r1 = K.vaiven(t, 7.3, 1), K.vaiven(t, 9.1, 1, 1.3), K.vaiven(t, 11.7, 1, .4)
    # ---- todo a su estado de base
    W.apaga_rotulos(K)
    W.fundido(K, t, c["dur"])
    for i in range(len(W.CAJAS)):
        W.pon_caja(K, i, None)
    for i in (0, 1):
        W.chispas(K, t, None, i=i)
    for k in range(5):
        _gant(K, k, False)
        W.banco_ve(K, W.BANCOS[k], False)
        W.banco_luz(K, W.BANCOS[k], 0)
        W.estacion_luz(K, k, 0)
        _alto(K, t, W.B[k], k)
    _alto(K, t, o["parche"], 5)
    W.luces_nave(K, 0)
    W.mueve_banda(0)
    for ob in (o["relleno"], o["tor_luz"], o["pk_foco"], o["pk_calor"], o["pk_led"]):
        _luz(K, ob, 0)
    for g in GAL:
        g["raiz"].location.z = 0.0
        for h in g["partes"]:
            K.ve(h, True)
        for pe in g["pernos"]:
            pe.location.z, pe.rotation_euler.z = 1.56, 0.0
    for ob in NB:
        K.ve(ob, False)
    _heroe(K, 0)
    _mesa(K, t)
    poka = c["sG"] <= t < c["sI"]
    if not poka:
        _bote_cajas(K, t)
        if t >= c["cae"]:
            W.pon_caja(K, I_ROJA, (PLX, PLY, PLZ), W.ROJO, 3.0, giro=-math.pi / 2)
    tor = 0.0 if t < c["cae"] else 1.0 + 11 * math.exp(-2.5 * (t - c["cae"]))
    K.pon_emision(m["tor"], .1 + tor)
    _luz(K, o["tor_luz"], 14 * tor)

    def R(clave, x, y, alto, t0, txt=None, dist=None):
        W.rotulo(K, clave, x, y, alto * K.resorte(K.tramo(t, t0, t0 + .45)), txt, dist)

    def rell(pos, mira, e):
        o["relleno"].location = pos
        K.apunta(o["relleno"], mira)
        _luz(K, o["relleno"], e)

    if t < c["sA2"]:
        # A1 · TRES MIL CAMBIOS EN UN MES: la banda llena cruza las galgas, cada caja sale en verde, y el contador sube.
        W.luces_nave(K, .6, 6, 24)
        ys = _ys(_flujo(K, t, 2.2, 1.3, ya=4.0, yb=30.0))
        _toca(K, t, W.B[2], ys, 12.0, 1.3)
        _galgas(K, t, ys)
        u = t / c["sA2"]
        W.camara(K, (-.75 + .03 * r1[0], 12.15 + .3 * u, 1.72 + .02 * r1[1]), (.1, 14.7, 1.5), 28, 2.3, f=5.6)
        n = int(3000 * K.clamp((t + .25) / 1.25))
        W.rotulo(K, "num", -.03, .32, .1 * (1 + .12 * math.exp(-9 * max(0, t - 1.0)) * (t >= 1.0)), K.miles(n), dist=1.5)
        R("sub", -.03, .245, .027, .75, "CAMBIOS EN UN MES", dist=1.5)
        rell((-3, 11.5, 3.6), (0, 14.5, 1.3), 450)
    elif t < c["sB"]:
        # A2 · UNA SOLA PERSONA: desde arriba, toda la banda corriendo y un solo banco con la lámpara prendida.
        W.luces_nave(K, .3, 12, 18)
        ys = _ys(_flujo(K, t, 2.2, 1.3, ya=2.0, yb=32.0))
        _toca(K, t, W.B[2], ys, 12.0, 1.3)
        _galgas(K, t, ys)
        _heroe(K, 1)
        u = K.tramo(t, c["sA2"], c["sB"])
        W.camara(K, (-5.4 + .5 * u + .04 * r1[0], 10.6 + .5 * u, 4.7 - .3 * u), (-1.1, 15.4, .9), 28, 7.0, f=4)
        W.rotulo(K, "num", -.03, .33, .085, "3,000", dist=3.0)
        if t < c["sola"] - .35:
            W.rotulo(K, "sub", -.03, .265, .026, "CAMBIOS EN UN MES", dist=3.0)
        else:
            R("sub", -.03, .265, .026, c["sola"] - .35, "UNA SOLA PERSONA", dist=3.0)
        rell((-5, 11, 6), (-1, 15, 1), 300)
    elif t < c["sC"]:
        # B · LAUREN TAN, DEL EQUIPO DE GROK BOT: su banco, la silla vacía, la lámpara; atrás, la banda y sus galgas.
        W.luces_nave(K, .3, 12, 18)
        ys = _ys(_flujo(K, t, 1.6, 1.6, ya=4.0, yb=30.0))
        _galgas(K, t, ys)
        _heroe(K, 1)
        u = K.tramo(t, c["sB"], c["sC"])
        W.camara(K, (-4.2 + .25 * u + .02 * r1[0], 14.45 + .1 * u, 1.72 + .02 * r1[1]), (-1.3, 15.65, 1.12), 32, 2.4, f=4)
        R("lauren", -.03, .33, .058, c["lauren"] - .05, dist=2.0)
        R("grok", -.03, .265, .027, c["equipode"] - .1, dist=2.0)
        rell((-5, 13.5, 3.5), (-2, 15.5, 1), 140)
    elif t < c["sD"]:
        # C · SU EQUIPO COMPLETO, ONCE MIL, HECHOS CON AGENTES: más bancos prendidos, todos los brazos trabajando.
        W.luces_nave(K, .5, 6, 30)
        _heroe(K, 1)
        ys = _ys(_flujo(K, t, 2.0, 1.5))
        ag = K.tramo(t, c["hechos"] - .1, c["hechos"] + .3)
        col = W.mezcla_p(K, W.FRIO, W.AMBAR, ag)
        toques = {}
        for k in range(5):
            W.banco_ve(K, W.BANCOS[k], True)
            W.banco_luz(K, W.BANCOS[k], 1)
            toques[k] = _toca(K, t, W.B[k], ys, W.EST_Y[k], 1.5, col)
            W.estacion_luz(K, k, .35 + .65 * toques[k][0])
        _toca(K, t, o["parche"], ys, YP, 1.5, col)
        for i, k in enumerate((2, 3)):                         # con «agentes», los brazos sueldan
            w, y = toques[k]
            W.chispas(K, t, (0, y, Z + .48) if ag * w > .3 else None, ag * w, 3 + k, i=i)
        _galgas(K, t, ys)
        u = K.tramo(t, c["sC"], c["sD"])
        W.camara(K, (-7.4 + .5 * u + .05 * r1[0], 3.6 + 1.2 * u, 6.1 - .4 * u), (-.3, 13.2, .8), 24, 12, f=5.6)
        n = int(round((3000 + 8000 * K.out_cubic(K.tramo(t, c["once"] - .35, c["t11"]))) / 10) * 10)
        W.rotulo(K, "num", -.03, .26, .085 * (1 + .12 * math.exp(-9 * max(0, t - c["t11"])) * (t >= c["t11"])), K.miles(n), dist=4.0)
        if t < c["hechos"] - .15:
            R("sub", -.03, .195, .026, c["suequipo"] + .1, "SU EQUIPO, ESE MES", dist=4.0)
        else:
            R("sub", -.03, .195, .026, c["hechos"] - .15, "HECHOS CON AGENTES", dist=4.0)
        rell((-6, 8, 7), (0, 14, 1), 500)
    elif t < c["sE"]:
        # D · HUBO QUE DESHACER UNO DE CADA DOSCIENTOS: un brazo saca de la banda una caja roja y la deja en la tarima.
        W.luces_nave(K, .55, 12, 24)
        tp, tl, v = c["tp"], c["cae"], 1.4
        ys = _ys(_flujo(K, t, v, 1.6, ya=8.0, yb=34.0, pinta=lambda j, y: None if j == 0 else _std(j, y), ref=18.0 - v * tp))
        _galgas(K, t, ys)
        alto = (0, 18.0, 1.5)                                  # bajo y estirado: no tapa el rótulo
        if t < tp:
            caja = (0, 18.0 + v * (t - tp), Z)
            W.pon_caja(K, I_ROJA, caja, W.ROJO, 7)
            punta = W.mezcla_p(K, alto, (0, caja[1], Z + .5), K.suave(K.tramo(t, tp - .7, tp - .1)))
        elif t < tl + .15:
            u = K.in_out(K.tramo(t, tp, tl))
            caja = _polar(K.lerp(math.pi, math.pi / 2, u), K.lerp(1.75, 1.55, u), K.lerp(Z, PLZ, u) + .75 * math.sin(math.pi * u))
            W.pon_caja(K, I_ROJA, caja, W.ROJO, 7, giro=-math.pi / 2 * u)
            punta = (caja[0], caja[1], caja[2] + .5)
        else:
            u = K.in_out(K.tramo(t, tl + .15, tl + 1.0))
            punta = _polar(K.lerp(math.pi / 2, math.pi, u), K.lerp(1.55, 1.75, u), K.lerp(PLZ + .5, 1.5, u) + .5 * math.sin(math.pi * u))
        W.brazo_a(W.B[3], punta, inclina=.1)
        W.brazo_luz(K, W.B[3], W.ROJO if tp - .1 < t < tl + .15 else W.FRIO, 9 if tp - .1 < t < tl + .15 else 3)
        u = K.tramo(t, c["sD"], c["sE"])
        W.camara(K, (4.35 + .03 * r1[0], 21.3 - .35 * u, 2.3 + .02 * r1[1]), (1.8, 18.6, 1.05), 30, 3.6, f=4)
        R("sub", -.03, .37, .026, c["deshacer"] - .1, "HUBO QUE DESHACER", dist=3.0)
        R("num", -.12, -.2, .04, c["uno"] - .05, "1 DE CADA 200", dist=2.6)      # abajo, sobre el piso: arriba lo tapa el brazo
        rell((4.5, 22, 4.5), (1.5, 18.8, 1), 480)
    elif t < c["sF"]:
        # E · «TODO EL CÓDIGO ES BASURA, MENOS EL MÍO»: el bote lleno de cajas tiradas; en su banco, una caja bajo la lámpara.
        W.luces_nave(K, .3, 12, 18)
        ys = _ys(_flujo(K, t, 1.6, 1.6, ya=6.0, yb=30.0))
        _toca(K, t, W.B[2], ys, 12.0, 1.6)
        _galgas(K, t, ys)
        mio = K.tramo(t, c["mio"] - .12, c["mio"] + .05)
        _heroe(K, .22 + .78 * mio)
        W.pon_caja(K, I_MIA, (HX - .02, HY - .38, .83), W.CALIDA, .6 + 7 * mio)
        u = K.tramo(t, c["sE"], c["sF"])
        W.camara(K, (-1.45 + .03 * r1[0], 11.5 + .35 * u, 2.75 + .02 * r1[1]), (-2.05, 14.0, 1.0), 28, 3.2, f=4)
        R("slop", -.03, .39, .036, c["todo"] - .05, dist=2.2)
        R("mine", -.03, .335, .03, c["menos"] - .05, dist=2.2)
        rell((-.8, 11, 4.2), (BNX, BNY, .6), 320)
    elif t < c["sG"]:
        # F · NO ES LEER MÁS RÁPIDO: la banda vuela entre dos galgas; al fondo, la lámpara sobre su caja se apaga.
        W.luces_nave(K, .3, 12, 18)
        ys = _ys(_flujo(K, t, 4.2, 1.3, ya=6.0, yb=34.0))
        _galgas(K, t, ys)
        off = K.tramo(t, c["noes"] + .02, c["noes"] + .1)
        _heroe(K, 1 - off)
        W.pon_caja(K, I_MIA, (HX - .02, HY - .38, .83), W.CALIDA, .3 + 7 * (1 - off))
        u = K.tramo(t, c["sF"], c["sG"])
        W.camara(K, (1.55 + .03 * r1[0], 14.6 + .03 * r1[1], 2.1 - .05 * u), (-2.3, 15.25, 1.0), 40, 4.0, f=2.8)
        rell((1, 14, 4.5), (-2, 15.3, 1), 420)
    elif t < c["sH"]:
        # G · POKA-YOKE: el molde tiene un saliente; la pieza baja al revés y no entra. Girada, asienta: a prueba de errores.
        W.luces_nave(K, .35, 30, 30)
        _poka(K, t)
        u = K.in_out(K.tramo(t, c["sG"], c["sH"]))
        W.camara(K, W.mezcla_p(K, (-1.15 + .03 * r1[0], 28.25, 2.05), (-1.55 + .03 * r1[0], 28.65, 1.85), u), (-3.15, 30.0, 1.0), 30, 2.5, f=4)
        R("toyota", -.03, -.14, .024, c["toyota"], dist=1.8)
        R("poka", -.03, -.195, .058, c["poka"], dist=1.8)
        R("aprueba", -.03, -.255, .022, c["aprueba"], dist=1.8)
        rell((-1, 27.5, 4), (PX, PY, 1), 260)
    elif t < c["sI"]:
        # H · LA PIEZA SOLO ENTRA DE UNA FORMA: de cerca, choca con el saliente, gira y entra. La lámpara de al lado se
        # apaga (nadie tiene que acordarse) y el foco verde del molde sigue prendido.
        W.luces_nave(K, .35, 30, 30)
        lamp = _poka(K, t)
        u = K.tramo(t, c["sH"], c["sI"])
        W.camara(K, (-1.95 + .02 * r1[0], 29.05 + .15 * u, 2.0 - .05 * u), (PX, PY, 1.0), 34, 1.75, f=4)
        rell((-1, 27.5, 4), (PX, PY, 1), 110 + 150 * lamp)
    elif t < c["sJ"]:
        # I · ELLA HIZO ESO CON EL CÓDIGO: la caja entra justa en la galga, como la pieza en su molde.
        W.luces_nave(K, .5, 12, 18)
        ys = _ys(_flujo(K, t, 1.0, 1.6, ya=8.0, yb=30.0, ref=14.0 - c["codigo"]))
        _galgas(K, t, ys)
        W.brazo_a(W.B[2], (1.0, 10.8, 2.2), inclina=.1)        # fuera del cuadro: la cámara va pegada a la banda
        u = K.tramo(t, c["sI"], c["sJ"])
        W.camara(K, (-.42 + .02 * r1[0], 11.95 + .25 * u, 1.6 + .02 * r1[1]), (0, 14.0, 1.3), 28, 2.0, f=4)
        rell((-3, 11.5, 3.6), (0, 14, 1.3), 450)
    elif t < c["sJ2"]:
        # J1 · DEJÓ DE SER UN COMENTARIO, O UN DOCUMENTO QUE NADIE LEE: las notas se van de la mesa y la libreta se cierra.
        W.luces_nave(K, .25, 12, 18)
        lamp = 1 - .85 * K.tramo(t, c["lee"] + .15, c["lee"] + .3)
        _heroe(K, .4 * lamp)                                   # a plena fuerza la lámpara quema el papel
        u = K.tramo(t, c["sJ"], c["sJ2"])
        W.camara(K, (HX + .75 + .01 * r1[0], HY + .64 - .06 * u, 1.5 - .04 * u), (HX + .02, HY + .24, .85), 40, 1.05, f=5.6)
        rell((-1, 17, 3), (HX, HY, .9), 60)
    elif t < c["sK"]:
        # J2 · Y SE VOLVIÓ UNA REVISIÓN AUTOMÁTICA: las reglas caen sobre la banda como galgas de acero y se atornillan.
        W.luces_nave(K, .5, 12, 18)
        on = []
        for k, g in enumerate(GAL):
            td = c[f"td{k}"]
            for h in g["partes"]:
                K.ve(h, t >= td - .3)
            g["raiz"].location.z = (2.4 * (1 - K.tramo(t, td - .3, td) ** 2)
                                    + (.03 * math.exp(-(t - td) * 18) * abs(math.sin((t - td) * 30)) if t > td else 0))
            ap = K.tramo(t, td + .15, td + .75)
            for pe in g["pernos"]:
                pe.location.z, pe.rotation_euler.z = 1.56 + .12 * (1 - ap), 9 * (1 - ap)
            on.append(K.tramo(t, c["auto"] + .12 * k, c["auto"] + .12 * k + .1))
        ys = _ys(_flujo(K, t, 1.6, 1.6, ya=6.0, yb=30.0, pinta=lambda j, y: None if j > 0 else _std(j, y), ref=14.0 - 1.6 * c["pasa"]))
        _toca(K, t, W.B[2], ys, 12.0, 1.6)
        _galgas(K, t, ys, on=on)
        u = K.tramo(t, c["sJ2"], c["sK"])
        W.camara(K, (-1.75 + .03 * r1[0], 12.2 + .3 * u, 2.35 - .1 * u), (.45, 15.2, 1.4), 28, 3.6, f=4)
        R("sub", -.03, .33, .03, c["revision"], "REVISIÓN AUTOMÁTICA", dist=2.6)
        rell((-3.5, 12, 4), (0, 15.5, 1.3), 480)
    elif t < c["sL"]:
        # K · SI EL AGENTE LA ROMPE, LA MÁQUINA LO FRENA Y LE DICE CUÁL ES EL PROBLEMA: el brazo tuerce la caja, la caja
        # no cabe en la galga, la banda se para, la placa REGLA 12 se pone roja y el brazo la regresa y la endereza.
        W.luces_nave(K, .5, 12, 18)
        tf, ta, tb = c["frena"], c["ka"], c["kb"]
        s = .9 * (min(t, tf) - tf) + .9 * max(0.0, t - tb)
        ys = _ys(_flujo(K, t, 0, 2.2, ya=6.0, yb=30.0, pinta=lambda j, y: None if j == 0 else _std(j, y), av=s, ref=Y_TOPE))
        if t <= tf:
            y0 = Y_TOPE + s
        elif t < ta:
            y0 = Y_TOPE - .025 * math.exp(-(t - tf) * 12) * abs(math.sin((t - tf) * 34))
        elif t < tb:
            y0 = K.lerp(Y_TOPE, 12.9, K.in_out(K.tramo(t, ta, tb)))
        else:
            y0 = 12.9 + .9 * (t - tb)
        giro = GIRO * K.in_out(K.tramo(t, c["si"], c["rompe"])) * (1 - K.in_out(K.tramo(t, ta, tb)))
        mal = K.tramo(t, tf, tf + .08) * (1 - K.tramo(t, tb - .1, tb + .15))
        W.pon_caja(K, I_MALA, (0, y0), W.mezcla_p(K, W.FRIO, W.ROJO, mal), 2.5 + 5 * mal, giro=giro)
        _galgas(K, t, ys, rojo=0, alarma=mal * (.45 + .55 * K.tramo(t, c["dice"], c["dice"] + .15)))
        r = c["rompe"]
        w = 1 - K.suave(K.tramo(t, r + .05, r + .5)) + K.suave(K.tramo(t, ta - .4, ta)) - K.suave(K.tramo(t, tb + .1, tb + .5))
        W.brazo_a(W.B[2], W.mezcla_p(K, (.3, 12.3, 2.1), (0, y0, Z + .5), w), inclina=.1)
        W.brazo_luz(K, W.B[2], W.AMBAR if t < r + .3 else W.FRIO, 4 + 10 * w)
        u = K.in_out(K.tramo(t, c["sK"] + .2, tf - .1))            # la cámara acompaña a la caja hasta la galga
        W.camara(K, W.mezcla_p(K, (-1.95 + .03 * r1[0], 11.2, 2.0), (-1.6 + .03 * r1[0], 12.05, 1.95), u),
                 W.mezcla_p(K, (.25, 12.0, 1.3), (.15, 13.85 - .5 * K.in_out(K.tramo(t, ta, tb)), 1.4), u), 30, K.lerp(2.3, 2.6, u), f=4)
        rell((-3.5, 11, 4), (0, 13.5, 1.3), 480)
    elif t < c["sL2"]:
        # L1 · PROHIBIERON CASI TODOS LOS COMENTARIOS: las cajas traen notas pegadas y el travesaño de la galga las barre.
        W.luces_nave(K, .5, 12, 18)
        v = 2.0
        pp = _flujo(K, t, v, 1.3, ya=6.0, yb=30.0)
        for j, y in pp:
            _nota_banda(K, j, y, v)
        _galgas(K, t, _ys(pp))
        u = K.tramo(t, c["sL"], c["sL2"])
        W.camara(K, (-1.5 + .02 * r1[0], 12.3 + .15 * u, 1.95 + .02 * r1[1]), (.1, 13.7, 1.4), 30, 2.1, f=4)
        rell((-3, 12, 3.6), (0, 14, 1.4), 420)
    elif t < c["sM"]:
        # L2 · REGLAS QUE SE EJECUTAN SOLAS: la nave casi a oscuras, el banco apagado, y la banda revisándose sola.
        W.luces_nave(K, .22, 12, 18)
        ys = _ys(_flujo(K, t, 1.8, 1.5, ya=2.0, yb=36.0))
        _toca(K, t, W.B[2], ys, 12.0, 1.5)
        _galgas(K, t, ys)
        u = K.tramo(t, c["sL2"], c["sM"])
        W.camara(K, (-3.5 + .4 * u + .04 * r1[0], 10.4 + .6 * u, 3.5 - .2 * u), (0, 15.5, 1.3), 26, 6.4, f=4)
        R("sub", -.03, .34, .028, c["reglas"] - .05, "SE EJECUTAN SOLAS", dist=3.0)
        rell((-4, 10, 5), (0, 15.5, 1.3), 300)
    elif t < c["sN"]:
        # M · ESE UNO DE CADA DOSCIENTOS CUENTA LO QUE SE DESHIZO (la tarima, con su torreta), NO LO QUE SE CORRIGIÓ
        # DESPUÉS (más adelante, un brazo parcha cajas que ya pasaron: esas no las cuenta nadie).
        W.luces_nave(K, .5, 18, 24)
        v = 1.4
        t0 = c["nolo"] - .3

        def pm(j, y):
            return (W.AMBAR, 5.0, 0.0) if y > YP + .15 and t - (y - YP) / v >= t0 else _std(j, y)

        ys = _ys(_flujo(K, t, v, 1.6, ya=8.0, yb=40.0, pinta=pm))
        _galgas(K, t, ys)
        if t >= t0:
            w, y = _toca(K, t, o["parche"], ys, YP, 1.6, W.AMBAR)
            W.chispas(K, t, (0, y, Z + .48) if w > .35 else None, w, 7, i=0)
        cuenta = K.tramo(t, c["dos"], c["dos"] + .1)
        K.pon_emision(m["tor"], .1 + tor + 5 * cuenta * (.75 + .25 * math.sin(t * 6)))
        _luz(K, o["tor_luz"], 14 * tor + 45 * cuenta)
        u = K.tramo(t, c["sM"], c["sN"])
        a = K.in_out(K.tramo(t, c["nolo"] - .5, c["nolo"] + .5))
        W.camara(K, (4.6 + .03 * r1[0], 16.6 + .4 * u, 2.5 + .02 * r1[1]), W.mezcla_p(K, (1.3, 20.1, .9), (1.1, 20.4, 1.0), a), 26, 4.4, f=5.6)
        R("num", -.03, .34, .045, c["uno2"] - .05, "1 DE CADA 200", dist=2.0)
        if t < c["nolo"] - .1:
            R("sub", -.03, .285, .026, c["cuenta"], "CUENTA LO DESHECHO", dist=2.0)
        else:
            R("sub2", -.03, .285, .022, c["nolo"], dist=2.0)
        rell((5, 16, 4.5), (1.5, 20, .8), 420)
    elif t < c["sO"]:
        # N · LE TOMÓ SEIS MESES CONFIAR EN ESE RITMO: seis focos se prenden en su banco mientras la banda acelera.
        W.luces_nave(K, .3, 12, 18)
        _heroe(K, 1)
        d = t - c["sN"]
        U = K.clamp((d - .3) / 2.2)
        s = .6 * d + 3.2 * 2.2 * (U ** 3 - U ** 4 / 2) + 3.2 * max(0.0, d - 2.5)
        ys = _ys(_flujo(K, t, 0, 1.4, ya=4.0, yb=34.0, av=s))
        _galgas(K, t, ys)
        u = K.tramo(t, c["sN"], c["sO"])
        W.camara(K, (-3.95 + .02 * r1[0], 14.25 + .15 * u, 1.6 + .02 * r1[1]), (-.7, 15.65, 1.15), 30, 2.5, f=4)
        R("num", -.03, .31, .08, c["seis"], "6 MESES", dist=2.0)
        rell((-5, 13.5, 3.5), (-2, 15.5, 1), 120)
    elif t < c["sP"]:
        # O · NO REVISA CADA PIEZA: desde arriba, la lámpara del banco se apaga y las cajas siguen pasando en verde.
        W.luces_nave(K, .25, 12, 18)
        off = K.tramo(t, c["revisa"] - .02, c["revisa"] + .06)
        _heroe(K, 1 - off)
        ys = _ys(_flujo(K, t, 3.0, 1.4, ya=6.0, yb=26.0))
        _galgas(K, t, ys)
        u = K.tramo(t, c["sO"], c["sP"])
        W.camara(K, (-.85 + .03 * r1[0], 15.15 + .03 * r1[1], 6.3 - .3 * u), (-.85, 15.6, .8), 24, 5.2, f=4, giro=.03 * r1[2])
        rell((-1, 15, 8), (-1, 15.5, 0), 240)
    else:
        # P · CONSTRUYÓ UNA BANDA DONDE LA PIEZA MALA NO CABE: la caja torcida llega a la galga y se atora en «no cabe».
        # La banda se para, la placa REGLA 12 queda en rojo y el brazo va por ella mientras la imagen se apaga.
        W.luces_nave(K, .5, 12, 18)
        tc, v = c["cabe"], .72
        s = v * (min(t, tc) - tc)
        ys = _ys(_flujo(K, t, 0, 1.6, ya=6.0, yb=30.0, pinta=lambda j, y: None if j == 0 else _std(j, y), av=s, ref=Y_TOPE))
        y0 = Y_TOPE + (s if t < tc else -.025 * math.exp(-(t - tc) * 12) * abs(math.sin((t - tc) * 34)))
        W.pon_caja(K, I_MALA, (0, y0), W.ROJO, 7, giro=GIRO)
        _galgas(K, t, ys, rojo=0, alarma=K.tramo(t, tc, tc + .08))
        w = K.suave(K.tramo(t, tc + .7, tc + 1.5))
        W.brazo_a(W.B[2], W.mezcla_p(K, (.3, 12.3, 2.1), (0, y0, Z + .5), w), inclina=.1)
        W.brazo_luz(K, W.B[2], W.FRIO, 4 + 8 * w)
        u = K.in_out(K.tramo(t, c["sP"], tc + 1.2))
        W.camara(K, W.mezcla_p(K, (-.8 + .02 * r1[0], 11.55, 1.75), (-.62 + .02 * r1[0], 12.25, 1.62), u), (.05, 14.0, 1.4), 28, K.lerp(2.4, 1.9, u), f=4)
        rell((-3, 11.5, 3.6), (0, 14, 1.3), 450)

    K.ve_decorado(W.C["poka"], poka)
    K.ve_decorado(W.C["galgas"], not poka)
    K.ve_decorado(W.C["linea4"], not poka)
