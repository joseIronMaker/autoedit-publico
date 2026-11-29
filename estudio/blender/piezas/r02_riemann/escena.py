"""r02 · La Hipótesis de Riemann, en registro de cine. Todo modelado por código.

EL ARCHIVO: una nave industrial sin fondo. Cada pilar es un número; los primos están encendidos.
EL LECTOR: un robot de inspección sobre orugas, con un solo ojo. Es quien recorre la fila y revisa.

Superficie dura a propósito: biseles, juntas, tornillos, mangueras y pintura gastada se pueden construir
con código a buen nivel; una cara humana no. Materiales de foto (Poly Haven, CC0) y niebla volumétrica.
"""
import math
import random
from pathlib import Path

import bpy

import numpy as np

AQUI = Path(__file__).parent
CEROS = np.load(AQUI / "datos.npz")["ceros"]      # partes imaginarias reales de los primeros 150 ceros de zeta
X_LIN = 0.5                    # la línea del piso (la «línea crítica» del pasillo)
Y0_LIN, ESC_LIN = -18.0, 0.45  # dónde cae el primer cero y cuántos metros vale una unidad
Y_CERO = Y0_LIN + (CEROS - CEROS[0]) * ESC_LIN
LUCES_PRIMO = []               # (y, luz, energía): se encienden cuando la frontera de los primos las alcanza
SEP = 4.6                      # distancia entre pilares
X_PIL = 3.7                    # fila de pilares, a la derecha del pasillo
N = 30
PRIMOS = {2, 3, 5, 7, 11, 13, 17, 19, 23, 29}
AMBAR = (1.0, 0.42, 0.08)
FRIO = (0.55, 0.8, 1.0)
o, m, J = {}, {}, {}           # objetos, materiales, articulaciones del robot


def y_de(n):
    return (n - 2) * SEP


# ------------------------------------------------------------------------------------------- materiales
def mat_frontera(K, nombre, color, fuerza, apagado, clave, color_off=None, onda=False):
    """Emite `fuerza` donde Y < frontera y `apagado` más allá. La frontera es un valor que mueve `cuadro`.
    Con `onda`, además late una ola de luz que viaja por Y (m[clave + "_onda"] = amplitud, m[clave + "_fase"])."""
    mt = K.material(nombre, (0.006, 0.007, 0.009), rug=.12)
    nt = mt.node_tree
    geo = K.nodo(nt, "ShaderNodeNewGeometry")
    sep = K.nodo(nt, "ShaderNodeSeparateXYZ")
    nt.links.new(geo.outputs["Position"], sep.inputs[0])
    y = sep.outputs[1]
    fr = K.nodo(nt, "ShaderNodeValue")
    fr.outputs[0].default_value = -1e6
    m[clave] = fr.outputs[0]
    paso = K.nodo(nt, "ShaderNodeMapRange")              # 1 detrás de la frontera, 0 delante, con 0.4 m de transición
    nt.links.new(y, paso.inputs[0])
    res = K.nodo(nt, "ShaderNodeMath", operation="SUBTRACT")
    nt.links.new(fr.outputs[0], res.inputs[0]); res.inputs[1].default_value = .4
    nt.links.new(res.outputs[0], paso.inputs[1]); nt.links.new(fr.outputs[0], paso.inputs[2])
    paso.inputs[3].default_value, paso.inputs[4].default_value = 1, 0
    mix = K.nodo(nt, "ShaderNodeMix")
    nt.links.new(paso.outputs[0], mix.inputs[0])
    mix.inputs[2].default_value, mix.inputs[3].default_value = apagado, fuerza
    sal = mix.outputs[0]
    if onda:
        amp = K.nodo(nt, "ShaderNodeValue"); fase = K.nodo(nt, "ShaderNodeValue")
        m[clave + "_onda"], m[clave + "_fase"] = amp.outputs[0], fase.outputs[0]
        k = K.nodo(nt, "ShaderNodeMath", operation="MULTIPLY_ADD")          # 0.55*y - fase
        nt.links.new(y, k.inputs[0]); k.inputs[1].default_value = .34
        neg = K.nodo(nt, "ShaderNodeMath", operation="MULTIPLY"); nt.links.new(fase.outputs[0], neg.inputs[0]); neg.inputs[1].default_value = -1
        nt.links.new(neg.outputs[0], k.inputs[2])
        sn = K.nodo(nt, "ShaderNodeMath", operation="SINE"); nt.links.new(k.outputs[0], sn.inputs[0])
        mx = K.nodo(nt, "ShaderNodeMath", operation="MAXIMUM"); nt.links.new(sn.outputs[0], mx.inputs[0]); mx.inputs[1].default_value = 0
        pw = K.nodo(nt, "ShaderNodeMath", operation="POWER"); nt.links.new(mx.outputs[0], pw.inputs[0]); pw.inputs[1].default_value = 3
        su = K.nodo(nt, "ShaderNodeMath", operation="MULTIPLY_ADD")
        nt.links.new(pw.outputs[0], su.inputs[0]); nt.links.new(amp.outputs[0], su.inputs[1]); nt.links.new(sal, su.inputs[2])
        sal = su.outputs[0]
    b = K.bsdf(mt)
    cm = K.nodo(nt, "ShaderNodeMix", data_type="RGBA")
    nt.links.new(paso.outputs[0], cm.inputs[0])
    cm.inputs[6].default_value = (*(color_off or color), 1)
    cm.inputs[7].default_value = (*color, 1)
    nt.links.new(cm.outputs[2], b.inputs["Emission Color"])
    nt.links.new(sal, b.inputs["Emission Strength"])
    return mt


def materiales(K):
    m["suelo"] = K.mat_ph("suelo", "concrete_floor_worn_001", 0.3, tinte=(.5, .52, .55), rug=.9, charcos=1.0, relieve=.8)
    m["pilar"] = K.mat_ph("pilar", "metal_plate", 0.42, tinte=(.3, .32, .35), rug=.9, rug_mas=.08, suciedad=.5)
    m["pilar2"] = K.mat_ph("pilar2", "metal_plate_02", 0.5, tinte=(.34, .35, .37), rug=.9, rug_mas=.1)
    m["muro"] = K.mat_ph("muro", "painted_metal_shutter", 0.28, tinte=(.3, .36, .4), rug=1.0, suciedad=.5)
    m["oxido"] = K.mat_ph("oxido", "rusty_metal_02", 0.6, tinte=(.55, .5, .46), rug=1.0)
    m["viga"] = K.mat_ph("viga", "rust_coarse_01", 0.5, tinte=(.3, .28, .27), rug=1.0)
    m["blanco"] = K.pintura("blanco", (0.78, 0.77, 0.72), rug=.36, mugre=.5)
    m["amarillo"] = K.pintura("amarillo", (0.85, 0.45, 0.03), rug=.4, mugre=.5)
    m["acero"] = K.pintura("acero", (0.21, 0.22, 0.24), rug=.3, mugre=.35, metal=1.0)
    m["negro"] = K.pintura("negro", (0.035, 0.036, 0.04), rug=.42, mugre=.3, metal=.6)
    m["goma"] = K.material("goma", (0.018, 0.018, 0.02), rug=.82)
    m["cristal"] = K.material("cristal", (0.004, 0.005, 0.007), metal=0.0, rug=.04)
    m["iris"] = K.material("iris", (0, 0, 0), emision=14, color_emision=AMBAR)
    m["pupila"] = K.material("pupila", (0, 0, 0), emision=30, color_emision=(1.0, 0.78, 0.5))
    m["led_frio"] = K.material("led_frio", (0, 0, 0), emision=10, color_emision=FRIO)
    m["led_rojo"] = K.material("led_rojo", (0, 0, 0), emision=14, color_emision=(1, .08, .04))
    m["num_on"] = mat_frontera(K, "num_on", (1.0, 0.36, 0.05), 4.2, .1, "f_num", color_off=FRIO)
    m["baliza"] = mat_frontera(K, "baliza", (0.62, 0.86, 1.0), 16, .12, "f_cero", color_off=(.5, .8, 1.0), onda=True)
    m["riel"] = mat_frontera(K, "riel", (0.6, 0.85, 1.0), 5, .0, "f_riel")
    m["rotulo_hud"] = K.material("rotulo_hud", (0, 0, 0), emision=3.2, color_emision=(.92, .9, .84))
    m["rotulo_hud2"] = K.material("rotulo_hud2", (0, 0, 0), emision=2.6, color_emision=AMBAR)
    m["num_off"] = K.material("num_off", (0.02, 0.022, 0.025), rug=.3, emision=.22, color_emision=FRIO)
    m["tira_on"] = mat_frontera(K, "tira_on", AMBAR, 11, .0, "f_tira", color_off=FRIO, onda=True)
    m["tira_off"] = mat_frontera(K, "tira_off", FRIO, 0, .0, "f_tira2", color_off=FRIO, onda=True)
    m["lampara"] = K.material("lampara", (0, 0, 0), emision=40, color_emision=FRIO)
    m["fondo"] = K.material("fondo", (0, 0, 0), emision=.45, color_emision=(0.35, 0.75, 0.9))
    m["mota"] = K.material("mota", (0, 0, 0), emision=9, color_emision=(1.0, 0.82, 0.62))
    m["chispa"] = K.material("chispa", (0, 0, 0), emision=120, color_emision=(1.0, 0.5, 0.12))


# ------------------------------------------------------------------------------------------------ nave
def pilar(K, n):
    """Un número del archivo: fuste de placas con juntas reales, zócalo, placa con la cifra y una tira de luz."""
    y, primo = y_de(n), n in PRIMOS
    raiz = K.vacio(f"pilar{n}", (X_PIL, y, 0))
    partes = [K.bloque(f"zocalo{n}", (2.7, 2.7, .55), m["pilar2"], bisel=.06, pos=(0, 0, 0), centro=False),
              K.bloque(f"zocalo_b{n}", (2.35, 2.35, .25), m["acero"], bisel=.03, pos=(0, 0, .55), centro=False)]
    z = .8
    for k in range(8):                                        # placas apiladas con junta de 3 cm
        h = 2.25
        partes.append(K.bloque(f"fuste{n}_{k}", (2.05, 2.05, h - .03), m["pilar"] if k % 2 else m["pilar2"], bisel=.025, pos=(0, 0, z), centro=False))
        z += h
    for sx in (-1, 1):                                        # costillas verticales y tornillos en la cara del pasillo
        partes.append(K.bloque(f"cost{n}{sx}", (.1, .12, 17.5), m["acero"], bisel=.012, pos=(-1.06, sx * .82, .85), centro=False))
        for k in range(10):
            partes.append(K.cilindro(f"torn{n}{sx}{k}", .03, .03, m["acero"], eje="X", seg=6, pos=(-1.115, sx * .82, 1.3 + k * 1.72)))
    # la cifra: un rótulo en bandera que sale al pasillo, de doble cara, como los de un andén
    partes.append(K.cilindro(f"brazo_r{n}", .045, 1.7, m["acero"], eje="X", seg=14, pos=(-1.85, 0, 3.86)))
    partes.append(K.cilindro(f"tirante{n}", .016, 1.75, m["acero"], eje="X", seg=8, pos=(-1.85, 0, 4.35)))
    partes.append(K.bloque(f"anclaje{n}", (.1, .5, .8), m["acero"], bisel=.02, pos=(-1.07, 0, 4.05)))
    partes.append(K.bloque(f"rotulo{n}", (1.3, .16, 1.5), m["negro"], bisel=.035, pos=(-1.95, 0, 3.0)))
    partes.append(K.bloque(f"rotulo_m{n}", (1.38, .1, 1.58), m["acero"], bisel=.03, pos=(-1.95, 0, 3.0)))
    for cara, rz in ((-1, 0), (1, math.pi)):
        num = K.texto(f"num{n}{cara}", str(n), 1.08 if n < 10 else .8, m["num_on"] if primo else m["num_off"], grosor=.01)
        num.rotation_euler = (math.pi / 2, 0, rz)
        num.location = (-1.95, cara * .086, 2.98)
        partes.append(num)
    partes.append(K.bloque(f"tira{n}", (.05, .16, 12.5), m["tira_on"] if primo else m["tira_off"], bisel=.01, pos=(-1.045, 0, 5.2), centro=False))
    partes.append(K.cilindro(f"led{n}", .028, .02, m["led_frio"] if not primo else m["num_on"], eje="Y", seg=12, pos=(-1.42, -.09, 2.36)))
    # tubería que baja por el costado y un cuadro eléctrico
    partes.append(K.cilindro(f"bajante{n}", .07, 17, m["oxido"], pos=(-.6, -1.12, 9.3), seg=16))
    partes.append(K.bloque(f"caja{n}", (.42, .16, .6), m["amarillo"] if n % 5 == 0 else m["acero"], bisel=.015, pos=(.35, -1.11, 1.55)))
    K.cuelga(raiz, *partes)
    if primo:                                                 # la luz del número de verdad ilumina el pasillo
        for cara in (-1, 1):
            L = K.luz(f"lp{n}{cara}", "POINT", (X_PIL - 1.95, y + cara * .5, 2.95), 150, AMBAR, .35, sombra=n < 12)
            LUCES_PRIMO.append((y, L, 150))
        L2 = K.luz(f"lt{n}", "AREA", (X_PIL - 1.35, y, 11.3), 420, AMBAR, .6, mira_a=(X_PIL - 7, y, 9.8), sombra=False)
        L2.data.shape, L2.data.size, L2.data.size_y = "RECTANGLE", .5, 11
        LUCES_PRIMO.append((y, L2, 420))
    return raiz


def nave(K):
    largo = y_de(N) + 60
    o["suelo"] = K.bloque("suelo", (26, largo + 60, .2), m["suelo"], pos=(0, largo / 2 - 30, -.1))
    o["muro"] = K.bloque("muro", (.6, largo + 60, 22), m["muro"], pos=(-6.2, largo / 2 - 30, 11))
    o["muro2"] = K.bloque("muro2", (.6, largo + 60, 22), m["muro"], pos=(9.5, largo / 2 - 30, 11))
    o["techo"] = K.bloque("techo", (26, largo + 60, .5), m["viga"], pos=(0, largo / 2 - 30, 20.3))
    for n in range(1, N + 1):
        pilar(K, n)
    k = 0
    for i in range(-3, N + 8):                                # pórticos, contrafuertes y tubos del muro
        y = i * SEP + SEP / 2
        K.bloque(f"viga{i}", (16, .45, .9), m["viga"], bisel=.03, pos=(1.6, y, 19.2))
        K.bloque(f"contra{i}", (.5, .7, 20), m["pilar2"], bisel=.04, pos=(-5.75, y, 10))
        if i % 2 == 0:                                        # lámparas colgantes: cono frío que corta la niebla
            K.cilindro(f"cuelgue{i}", .02, 3.4, m["negro"], pos=(-.2, y, 17.2), seg=8)
            K.cilindro(f"pantalla{i}", .34, .26, m["negro"], pos=(-.2, y, 15.45), seg=24, r2=.16, bisel=.01)
            K.cilindro(f"bulbo{i}", .26, .02, m["lampara"], pos=(-.2, y, 15.31), seg=24)
            K.foco(f"foco{i}", (-.2, y, 15.2), (-.2, y, 0), 3600 if k < 11 else 1800, FRIO, cono=58, suave=.5, radio=.12).data.use_shadow = k < 11
            k += 1
    for j, (z, r) in enumerate(((2.6, .16), (3.05, .09), (7.5, .22), (13.2, .12))):   # tuberías a lo largo del muro
        K.cilindro(f"tubo{j}", r, largo + 60, m["oxido"] if j % 2 else m["acero"], eje="Y", pos=(-5.7, largo / 2 - 30, z), seg=18)
    K.bloque("bandeja", (.5, largo + 60, .08), m["acero"], pos=(-5.6, largo / 2 - 30, 5.1))
    K.bloque("fondo", (40, .2, 40), m["fondo"], pos=(0, largo - 12, 14))           # la boca de luz al final
    o["niebla"], m["niebla_v"] = K.niebla("niebla", (1.6, largo / 2 - 30, 10.2), (15.6, largo + 58, 20.6), densidad=.0075, color=(.5, .74, .9), anisotropia=.45)


def _discos(K, nombre, centros, r0, r1, z, mat, seg=24):
    """Muchos discos (o anillos, si r0 > 0) en una sola malla."""
    v, c = [], []
    for (x, y) in centros:
        i = len(v)
        for rr in (r0, r1):
            v += [(x + rr * math.cos(2 * math.pi * k / seg), y + rr * math.sin(2 * math.pi * k / seg), z) for k in range(seg)]
        c += [(i + k, i + (k + 1) % seg, i + seg + (k + 1) % seg, i + seg + k) for k in range(seg)]
    me = bpy.data.meshes.new(nombre)
    me.from_pydata(v, [], c)
    me.update()
    ob = K.enlaza(bpy.data.objects.new(nombre, me))
    me.materials.append(mat)
    return ob


def linea(K):
    """La línea del piso y una baliza por cada cero, en su posición real a escala. Todas caen sobre la línea."""
    largo = y_de(N) + 90
    K.bloque("riel_base", (.11, largo, .012), m["acero"], pos=(X_LIN, largo / 2 - 40, .006))
    K.bloque("riel_luz", (.028, largo, .006), m["riel"], pos=(X_LIN, largo / 2 - 40, .014))
    cs = [(X_LIN, float(y)) for y in Y_CERO]
    _discos(K, "baliza_aro", cs, .1, .15, .016, m["acero"])
    _discos(K, "baliza_luz", cs, 0, .1, .019, m["baliza"])


# ---------------------------------------------------------------------------------------------- robot
def robot(K):
    """El Lector. Jerarquía de vacíos = articulaciones; cada pieza es rígida, así que se anima sin pesar mallas."""
    R = J["raiz"] = K.vacio("robot")
    ch = []
    for s in (-1, 1):                                          # orugas
        x = s * .37
        ch += [K.bloque(f"oruga{s}", (.25, 1.0, .33), m["goma"], bisel=.13, seg=6, pos=(x, 0, .165)),
               K.bloque(f"bast{s}", (.27, .62, .15), m["acero"], bisel=.02, pos=(x, 0, .165)),
               K.bloque(f"guard{s}", (.31, .86, .035), m["blanco"], bisel=.012, pos=(x, -.02, .365)),
               K.bloque(f"guard_f{s}", (.31, .035, .12), m["blanco"], bisel=.012, pos=(x, .41, .31))]
        for k, yy in enumerate((-.34, -.115, .115, .34)):
            ch += [K.cilindro(f"rueda{s}{k}", .118, .285, m["negro"], eje="X", pos=(x, yy, .15), bisel=.01, seg=32),
                   K.cilindro(f"tapa{s}{k}", .062, .3, m["amarillo"] if k in (0, 3) else m["acero"], eje="X", pos=(x, yy, .15), bisel=.008, seg=24),
                   K.cilindro(f"eje{s}{k}", .02, .31, m["acero"], eje="X", pos=(x, yy, .15), seg=8)]
    ch += [K.bloque("chasis", (.5, .78, .2), m["acero"], bisel=.03, pos=(0, 0, .25)),
           K.bloque("cubierta", (.46, .7, .05), m["blanco"], bisel=.02, pos=(0, 0, .375)),
           K.bloque("parachoques", (.62, .06, .09), m["amarillo"], bisel=.02, pos=(0, .5, .2)),
           K.cilindro("plato", .2, .06, m["acero"], pos=(0, .02, .43), bisel=.012),
           K.cilindro("faro_l", .035, .03, m["lampara"], eje="Y", pos=(-.2, .535, .2), seg=16),
           K.cilindro("faro_r", .035, .03, m["lampara"], eje="Y", pos=(.2, .535, .2), seg=16)]
    K.cuelga(R, *ch)

    T = J["torso"] = K.vacio("j_torso", (0, .02, .46), R)      # gira sobre Z
    t = [K.toro(f"fuelle{k}", .125 - .006 * k, .032, m["goma"], pos=(0, 0, .03 + k * .052)) for k in range(4)]
    t += [K.bloque("pecho", (.56, .4, .44), m["blanco"], bisel=.06, seg=5, pos=(0, 0, .44)),
          K.bloque("faja", (.575, .415, .06), m["amarillo"], bisel=.012, pos=(0, 0, .285)),
          K.bloque("panel", (.34, .03, .2), m["negro"], bisel=.012, pos=(0, .198, .47)),
          K.bloque("espalda", (.4, .16, .32), m["acero"], bisel=.03, pos=(0, -.26, .45)),
          K.cilindro("tanque_l", .055, .3, m["oxido"], pos=(-.11, -.36, .45), bisel=.02, seg=24),
          K.cilindro("tanque_r", .055, .3, m["amarillo"], pos=(.11, -.36, .45), bisel=.02, seg=24),
          K.cilindro("antena", .006, .62, m["acero"], pos=(.2, -.27, .92), seg=8),
          K.cilindro("antena_luz", .014, .03, m["led_rojo"], pos=(.2, -.27, 1.24), seg=10),
          K.cilindro("led_pecho", .016, .02, m["led_frio"], eje="Y", pos=(-.2, .204, .6), seg=12),
          K.cilindro("collar", .12, .05, m["acero"], pos=(0, -.02, .68), bisel=.01)]
    for k in range(5):                                         # rejilla del pecho
        t.append(K.bloque(f"rej{k}", (.28, .02, .012), m["acero"], pos=(0, .216, .4 + k * .035)))
    for k, (px, pz) in enumerate(((-.24, .62), (.24, .62), (-.24, .26), (.24, .26))):
        t.append(K.cilindro(f"rem{k}", .012, .012, m["acero"], eje="Y", pos=(px, .203, pz), seg=6))
    for s in (-1, 1):                                          # brazos: hombro, antebrazo y pinza
        H = J[f"hombro{s}"] = K.vacio(f"j_hombro{s}", (s * .315, 0, .56), T)
        C = J[f"codo{s}"] = K.vacio(f"j_codo{s}", (s * .05, 0, -.3), H)
        K.cuelga(H, K.cilindro(f"hombro{s}", .075, .09, m["acero"], eje="X", bisel=.012, seg=24),
                 K.cilindro(f"hombro_t{s}", .04, .1, m["amarillo"], eje="X", pos=(s * .01, 0, 0), seg=16),
                 K.cilindro(f"brazo{s}", .03, .3, m["negro"], pos=(s * .05, 0, -.15), seg=16),
                 K.bloque(f"brazo_c{s}", (.07, .08, .2), m["blanco"], bisel=.02, pos=(s * .05, 0, -.14)))
        K.cuelga(C, K.cilindro(f"codo{s}", .045, .08, m["acero"], eje="X", bisel=.008, seg=20),
                 K.cilindro(f"ante{s}", .024, .28, m["acero"], pos=(0, 0, -.15), seg=14),
                 K.bloque(f"muneca{s}", (.07, .06, .05), m["negro"], bisel=.012, pos=(0, 0, -.3)),
                 K.bloque(f"dedo_a{s}", (.014, .03, .1), m["acero"], bisel=.004, pos=(-.028, 0, -.37)),
                 K.bloque(f"dedo_b{s}", (.014, .03, .1), m["acero"], bisel=.004, pos=(.028, 0, -.37)))
    K.cuelga(T, *t)

    C1 = J["cuello1"] = K.vacio("j_cuello1", (0, -.02, .7), T)
    C2 = J["cuello2"] = K.vacio("j_cuello2", (0, 0, .3), C1)
    Hd = J["cabeza"] = K.vacio("j_cabeza", (0, 0, .26), C2)
    K.cuelga(C1, K.cilindro("rot1", .06, .1, m["acero"], eje="X", bisel=.01, seg=24),
             K.cilindro("cu1", .034, .3, m["negro"], pos=(0, 0, .15), seg=16),
             K.cilindro("piston1", .014, .26, m["acero"], pos=(0, .05, .14), seg=10))
    K.cuelga(C2, K.cilindro("rot2", .055, .11, m["amarillo"], eje="X", bisel=.01, seg=24),
             K.cilindro("cu2", .03, .26, m["negro"], pos=(0, 0, .13), seg=16))
    h = [K.cilindro("rot3", .05, .12, m["acero"], eje="X", bisel=.01, seg=24),
         K.bloque("casco", (.46, .4, .3), m["blanco"], bisel=.085, seg=6, pos=(0, .05, .17)),
         K.bloque("careta", (.37, .03, .21), m["negro"], bisel=.014, pos=(0, .245, .17)),
         K.bloque("ceja", (.4, .07, .03), m["amarillo"], bisel=.012, pos=(0, .255, .305)),
         K.cilindro("barril", .112, .13, m["acero"], eje="Y", pos=(0, .29, .165), bisel=.012, seg=40),
         K.cilindro("aro", .1, .03, m["negro"], eje="Y", pos=(0, .36, .165), bisel=.006, seg=40),
         K.cilindro("lente", .086, .012, m["cristal"], eje="Y", pos=(0, .372, .165), seg=40),
         K.toro("iris", .056, .011, m["iris"], pos=(0, .37, .165), eje="Y"),
         K.cilindro("pupila", .022, .01, m["pupila"], eje="Y", pos=(0, .371, .165), seg=20),
         K.cilindro("oreja_l", .075, .05, m["acero"], eje="X", pos=(-.245, .04, .17), bisel=.01, seg=24),
         K.cilindro("oreja_r", .075, .05, m["acero"], eje="X", pos=(.245, .04, .17), bisel=.01, seg=24),
         K.bloque("sensor", (.1, .12, .04), m["negro"], bisel=.01, pos=(.12, 0, .335)),
         K.cilindro("sensor_led", .01, .02, m["led_frio"], pos=(.12, .03, .36), seg=8)]
    K.cuelga(Hd, *h)
    J["ojo_luz"] = K.luz("ojo_luz", "SPOT", (0, .4, .165), 60, AMBAR, .02)
    J["ojo_luz"].data.spot_size, J["ojo_luz"].data.spot_blend = math.radians(38), .6
    J["ojo_luz"].parent = Hd
    J["ojo_luz"].rotation_euler = (math.pi / 2, 0, 0)
    # mangueras del pecho a la cabeza: cuelgan del torso y siguen de lejos (bastan para planos sin giros bruscos)
    return R


def posa(K, yaw=0.0, torso=0.0, c1=0.0, c2=0.0, cabeza=0.0, ladeo=0.0, gira_cabeza=0.0, brazos=(0.15, -0.35)):
    """Postura del Lector en radianes. c1/c2/cabeza inclinan hacia atrás (negativo) o adelante."""
    J["raiz"].rotation_euler = (0, 0, yaw)
    J["torso"].rotation_euler = (0, 0, torso)
    J["cuello1"].rotation_euler = (c1, 0, 0)
    J["cuello2"].rotation_euler = (c2, 0, 0)
    J["cabeza"].rotation_euler = (cabeza, ladeo, gira_cabeza)
    for s in (-1, 1):
        J[f"hombro{s}"].rotation_euler = (brazos[0], 0, 0)
        J[f"codo{s}"].rotation_euler = (brazos[1], 0, 0)


# ---------------------------------------------------------------------------------------------- polvo
def motas(K, n=240, semilla=4):
    """Polvo en suspensión: fuera de foco se vuelve bokeh. Una sola malla de triangulitos que emiten."""
    random.seed(semilla)
    v, c = [], []
    for k in range(n):
        x, y, z = random.uniform(-2.5, 3.2), random.uniform(-4.4, 8), random.uniform(.15, 5.2)
        r = random.uniform(.0018, .0045)
        i = len(v)
        v += [(x - r, y, z - r), (x + r, y, z - r), (x, y, z + r), (x, y - r, z)]
        c += [(i, i + 1, i + 2), (i, i + 1, i + 3), (i + 1, i + 2, i + 3), (i + 2, i, i + 3)]
    return _malla_tri(K, "motas", v, c, m["mota"])


def _malla_tri(K, nombre, v, c, mat):
    me = bpy.data.meshes.new(nombre)
    me.from_pydata(v, [], c)
    me.update()
    ob = K.enlaza(bpy.data.objects.new(nombre, me))
    me.materials.append(mat)
    return ob


# ---------------------------------------------------------------------------------------------- monta
def monta(K):
    sc = K.nueva_escena(fps=30, muestras=64, fondo=(0.004, 0.009, 0.013), fuerza_fondo=1.0)
    K.cine(sc, muestras=64, niebla_hasta=170)
    K.brillo(sc, umbral=1.6, fuerza=.55, tam=.55)
    materiales(K)
    nave(K)
    linea(K)
    robot(K)
    o["motas"] = motas(K)
    o["cam"] = K.camara(sc, 34)
    # contraluz frío que recorta al Lector y un relleno muy bajo; `cuadro` los lleva pegados a él
    o["contra"] = K.luz("contra", "AREA", (0, 0, 3.9), 1500, FRIO, 2.0)
    o["contra"].data.volume_factor = .12          # recorta al robot sin encender la niebla de ese lado
    o["relleno"] = K.luz("relleno", "AREA", (0, 0, 2.4), 45, (0.7, 0.8, 1.0), 4, sombra=False)
    for clave, txt, mat, inter in (("r_1859", "1859", "rotulo_hud", 1.0), ("r_cuenta", "0", "rotulo_hud", 1.0),
                                   ("r_ceros", "CEROS REVISADOS", "rotulo_hud2", 1.3), ("r_17", "17,000,000", "rotulo_hud", 1.0),
                                   ("r_lean", "LÍNEAS EN LEAN", "rotulo_hud2", 1.3)):
        o[clave] = K.texto(clave, txt, 1.0, m[mat], interletra=inter)
        o[clave].parent = o["cam"]
    T, dur, _ = K.carga_tiempos(AQUI)
    m["dur"] = dur
    c = m["c"] = {}
    c["imagina"] = T("imagina un archivo").s
    c["encendidos"] = T("los encendidos").s
    c["primos"] = [T(w, T("ellos mismos").i).s for w in ("dos,", "tres,", "cinco,", "siete,", "once.")]
    c["avisar"] = T("aparecen sin avisar").s
    c["1859"] = T("en mil ochocientos").s
    c["ceros"] = T("en los ceros").s
    c["onda"] = T("cada cero funciona").s
    c["apuesta"] = T("y su apuesta").s
    c["linea"] = T("una misma línea").s
    c["desde"] = T("desde entonces").s
    c["van"] = T("ya van").s
    c["ni_uno"] = T("ni uno fuera").s
    c["pero"] = T("pero el pasillo").s
    c["revisar"] = T("y revisar no").s
    c["veinte"] = T("el veinte de").s
    c["17"] = T("diecisiete millones").s
    c["resp"] = T("los responsables").s
    c["cert"] = T("certificaron").s
    c["todo"] = T("todo el pasillo").s
    c["golpe"] = T("de golpe").s
    c["extrano"] = T("lo extraño").s
    c["nadie"] = T("todavía nadie").s
    c["existe"] = T("la demostración ya").s
    c["toca"] = T("entenderla nos").s


def _mira(K, punto, yaw, torso_max=62, tirar=1.0):
    """Ángulos para que el Lector mire a `punto` desde donde está, repartiendo el giro entre torso y cabeza."""
    r = J["raiz"].location
    dx, dy, dz = punto[0] - r.x, punto[1] - r.y, punto[2] - 1.72
    rel = math.atan2(-dx, dy) - yaw
    rel = (rel + math.pi) % (2 * math.pi) - math.pi
    torso = K.clamp(rel * .62, -math.radians(torso_max), math.radians(torso_max))
    cabeza = K.clamp(rel - torso, -math.radians(85), math.radians(85))
    alza = K.clamp(math.atan2(dz, math.hypot(dx, dy)), -.5, .95)
    return torso * tirar, cabeza * tirar, alza * tirar


def _robot(K, t, pos, yaw, punto, vel=0.0, extra_cabeza=0.0, ladeo=-.08, tirar=1.0, brazos=(.1, -.45)):
    """Coloca y posa al Lector. `vel` (m/s) le da traqueteo y lo inclina un poco hacia adelante."""
    J["raiz"].location = (pos[0], pos[1], .003 * math.sin(t * 27) * min(vel, 2) + .0015 * math.sin(t * 61) * min(vel, 2))
    torso, cabeza, alza = _mira(K, punto, yaw, tirar=tirar)
    resp = K.vaiven(t, 4.3, .018)
    posa(K, yaw=yaw, torso=torso, c1=math.radians(6) - alza * .12 + resp - .03 * min(vel, 2), c2=math.radians(-11) - alza * .1,
         cabeza=alza * 1.15 + math.radians(6) + extra_cabeza + K.vaiven(t, 2.9, .012), ladeo=ladeo + K.vaiven(t, 6.7, .03),
         gira_cabeza=cabeza, brazos=(brazos[0] + .05 * math.sin(t * 9) * min(vel, 1), brazos[1]))


def _luces_robot(K, cam_pos):
    """El contraluz va detrás del Lector respecto a la cámara; el relleno, del lado de la cámara."""
    r = J["raiz"].location
    dx, dy = r.x - cam_pos[0], r.y - cam_pos[1]
    d = math.hypot(dx, dy) or 1
    ux, uy = dx / d, dy / d
    o["contra"].location = (r.x + ux * 5.2 - uy * 2.2, r.y + uy * 5.2 + ux * 2.2, 3.9)
    K.apunta(o["contra"], (r.x, r.y, 1.2))
    o["relleno"].location = (r.x - ux * 4 + uy * 2, r.y - uy * 4 - ux * 2, 2.4)
    K.apunta(o["relleno"], (r.x, r.y, 1.0))


def _camara(K, pos, objetivo, lente, foco, f=1.8):
    K.toma(o["cam"], pos, objetivo, lente=lente)
    K.foco_camara(o["cam"], foco, f)
    _luces_robot(K, pos)
    m["foco"], m["lente"] = foco, lente


def _rotulo(K, clave, x, y, alto, visible=True):
    """Rótulo colgado de la cámara A LA DISTANCIA DE FOCO (si no, el foco corto lo desenfoca). alto = fracción del cuadro."""
    ob = o[clave]
    K.ve(ob, visible and alto > .001)
    if not visible:
        return
    d = m["foco"]
    H = 2 * d * 18 / m["lente"]
    ob.location = (x * H * K.ANCHO / K.ALTO, y * H, -d)
    e = max(alto, .0005) * H / .72
    ob.scale = (e, e, e)


def _fronteras(K, t, y_robot, datos=0.0):
    """Qué está encendido en el segundo t: primos (rótulos), ceros revisados (balizas), la línea y la ola."""
    c = m["c"]
    # primos: se encienden al nombrarlos; después, en cascada, «aparecen sin avisar»
    f = -1e6
    if t >= c["encendidos"]:
        f = y_de(1) + 1
        for k, n in enumerate((2, 3, 5, 7, 11)):
            if t >= c["primos"][k] - .05:
                f = y_de(n) + 1.2
        if t >= c["avisar"]:
            f = y_de(11) + 1.2 + (y_de(N) + 20 - y_de(11)) * K.out_cubic(K.tramo(t, c["avisar"], c["avisar"] + 2.2))
    m["f_num"].default_value = m["f_tira"].default_value = f
    for y, L, e in LUCES_PRIMO:
        L.data.energy = e * K.clamp((f - y + .6) / .5)
    # ceros: revisado hasta donde va el robot; al certificarse la demostración, todos de golpe
    fc = y_robot + .25
    if t >= c["golpe"] - .1:
        fc = y_robot + (float(Y_CERO[-1]) + 60 - y_robot) * K.out_cubic(K.tramo(t, c["golpe"] - .1, c["golpe"] + 1.5))
    m["f_cero"].default_value = fc
    # la ola de luz: «cada cero funciona como una onda»
    amp = 9 * K.suave(K.tramo(t, c["onda"] - .2, c["onda"] + .5)) * (1 - K.suave(K.tramo(t, c["apuesta"] - .6, c["apuesta"] + .3)))
    amp += 14 * K.tramo(t, c["golpe"], c["golpe"] + .4) * (1 - K.tramo(t, c["golpe"] + 1.2, c["golpe"] + 3.5))
    m["f_cero_onda"].default_value = amp
    # `datos`: la luz corre rápido por los pilares, como una máquina procesando («17 millones de líneas»)
    m["f_tira_onda"].default_value = m["f_tira2_onda"].default_value = amp * .9 + 12 * datos
    m["f_cero_fase"].default_value = 2.6 * t
    m["f_tira_fase"].default_value = m["f_tira2_fase"].default_value = 2.6 * t + 9.0 * max(0.0, t - c["17"] + .2) * (datos > 0)
    # la línea: se traza cuando Riemann apuesta que todos caen sobre ella
    fl = -1e6
    if t >= c["linea"] - .2:
        fl = -30 + (y_de(N) + 100) * K.out_cubic(K.tramo(t, c["linea"] - .2, c["linea"] + 1.8))
    m["f_riel"].default_value = fl


def cuadro(K, t):
    c = m["c"]
    r1 = K.vaiven(t, 7.3, 1), K.vaiven(t, 9.1, 1, 1.3), K.vaiven(t, 11.7, 1, .4)        # respiración de cámara
    for k in ("r_1859", "r_cuenta", "r_ceros", "r_17", "r_lean"):
        K.ve(o[k], False)
    fin = m["dur"] - 1.4
    bpy.context.scene.view_settings.exposure = -11 * K.suave((t - fin) / 1.2) if t > fin else 0.0

    # recorrido del Lector por la línea, en metros
    y_gancho = -17.5 + 1.45 * t
    y_fin_rev = 3.0 + 1.5 * (c["van"] - c["desde"]) + 2.7 * (c["pero"] - c["van"])
    if t < c["desde"]:
        y_rev = 3.0
    elif t < c["van"]:
        y_rev = 3.0 + 1.5 * (t - c["desde"])
    elif t < c["pero"]:
        y_rev = 3.0 + 1.5 * (c["van"] - c["desde"]) + 2.7 * (t - c["van"])
    else:                                                    # frena en 1.6 s
        u = K.tramo(t, c["pero"], c["pero"] + 1.6)
        y_rev = y_fin_rev + 2.7 * 1.6 * (u - u * u / 2)
    Y_ALTO = y_fin_rev + 2.7 * .8

    if t < c["imagina"]:
        # 1 · GANCHO: ya viene rodando hacia nosotros, encendiendo cada baliza que pisa. La cámara retrocede con él.
        y = y_gancho
        _robot(K, t, (X_LIN, y), 0, (X_LIN + .2, y + 3.2, .0), vel=1.45, extra_cabeza=-.1)
        _camara(K, (X_LIN - 1.25 + .05 * r1[0], y + 3.3, .5 + .03 * r1[1]), (X_LIN + .05, y + .1, 1.1), 30, 3.4)
        _fronteras(K, t, y)
    elif t < c["1859"]:
        # 2 · EL ARCHIVO: se detuvo, mira hacia arriba; los rótulos de los primos se encienden al nombrarlos.
        u = K.tramo(t, c["imagina"], c["1859"])
        sube = K.in_out(K.tramo(t, c["imagina"], c["imagina"] + 3.2))
        n_mira = 2
        for k, n in enumerate((2, 3, 5, 7, 11)):
            if t >= c["primos"][k] - .12:
                n_mira = n
        mirar = (X_PIL - 1.95, y_de(n_mira), 3.0) if t >= c["encendidos"] else (X_LIN, 9, 2.4)
        if t >= c["avisar"] + .3:
            mirar = (X_PIL - 1.95, y_de(11) + 30 * K.out_cubic(K.tramo(t, c["avisar"] + .3, c["avisar"] + 2.4)), 3.2)
        _robot(K, t, (X_LIN, 1.5), math.radians(-128), mirar if n_mira == 2 else mirar, tirar=1.0)
        if n_mira != 2 or t >= c["avisar"] + .3:               # para mirar pasillo adentro, gira el cuerpo sobre las orugas
            yaw = math.radians(-128) + math.radians(118) * K.in_out(K.tramo(t, c["primos"][1] - .3, c["primos"][1] + 1.3))
            _robot(K, t, (X_LIN, 1.5), yaw, mirar)
        _camara(K, (1.25 + .05 * r1[0], -5.0 + 1.6 * u, K.lerp(.55, .95, sube) + .02 * r1[1]),
                (1.25, 5.0 + 1.6 * u, K.lerp(1.3, 2.53, sube)), 34, 6.6 - 1.6 * u)
        _fronteras(K, t, 1.5)
    elif t < c["apuesta"]:
        # 3 · LOS CEROS: a ras de piso, las balizas en fila; una ola de luz las recorre.
        u = K.tramo(t, c["1859"], c["apuesta"])
        _robot(K, t, (X_LIN, 1.5), math.radians(-10), (X_LIN, 12, .1))
        _camara(K, (X_LIN - .7 + .03 * r1[0], 3.4 + 3.0 * u, .5 + .25 * u), (X_LIN + .7, 13 + 3.4 * u, 2.2 + .6 * u), 26, 6.0, f=2.4)
        _fronteras(K, t, 1.5)
        if t < c["1859"] + 2.8:
            a = K.resorte(K.tramo(t, c["1859"], c["1859"] + .5)) * (1 - K.tramo(t, c["1859"] + 2.3, c["1859"] + 2.8))
            _rotulo(K, "r_1859", -.17, .3, .075 * a)
    elif t < c["desde"]:
        # 4 · LA APUESTA: la cámara se levanta y se ve la línea entera con todos los ceros sobre ella.
        u = K.in_out(K.tramo(t, c["apuesta"], c["desde"]))
        _robot(K, t, (X_LIN, 3.0), 0, (X_LIN, 40, .2))
        _camara(K, (X_LIN - .55 + .04 * r1[0], -3.2 - 1.5 * u, K.lerp(1.5, 5.4, u)), (X_LIN + .1, 9 + 6 * u, K.lerp(.9, .2, u)), 30, K.lerp(6.4, 9.5, u), f=2.4)
        _fronteras(K, t, 3.0)
    elif t < c["revisar"] + .2:
        # 5 · REVISAR: travelling lateral; cada baliza se enciende al pasar. La cuenta real sube. Luego frena.
        y = y_rev
        vel = 1.5 if t < c["van"] else 2.7 * (1 - K.tramo(t, c["pero"], c["pero"] + 1.6))
        _robot(K, t, (X_LIN, y), 0, (X_LIN + .3, y + 6, .6 - .5 * K.tramo(t, c["pero"], c["pero"] + 1.2)), vel=vel)
        adel = K.in_out(K.tramo(t, c["pero"] - .4, c["pero"] + 1.8))    # la cámara se va detrás de él y mira lo que falta
        _camara(K, (K.lerp(X_LIN - 3.3, X_LIN - .75, adel) + .05 * r1[0], y + K.lerp(1.4, -3.7, adel), K.lerp(.85, 1.42, adel)),
                (X_LIN + K.lerp(0, .85, adel), y + K.lerp(.5, 7, adel), K.lerp(1.05, 1.15, adel)), 30, K.lerp(3.5, 3.8, adel))
        _fronteras(K, t, y)
        if t >= c["van"] - .1:
            q = K.tramo(t, c["van"], c["ni_uno"] - .2)
            fuera = 1 - K.tramo(t, c["pero"] - .2, c["pero"] + .3)
            o["r_cuenta"].data.body = K.miles(12363153437138 * q ** 5)
            pulso = 1 + .08 * (1 - K.tramo(t, c["ni_uno"], c["ni_uno"] + .4)) * (t >= c["ni_uno"])
            _rotulo(K, "r_cuenta", -.02, .31, .05 * fuera * pulso)
            _rotulo(K, "r_ceros", -.02, .262, .021 * fuera)
    elif t < c["17"] - .2:
        # 6a · LA NOTICIA: quieto ante el pasillo oscuro; la cámara se le acerca de frente.
        y = Y_ALTO
        u = K.tramo(t, c["revisar"] + .2, c["17"] - .2)
        _robot(K, t, (X_LIN, y), 0, (X_LIN + 1.2 - .8 * u, y + 6, .4 + .5 * u))
        _camara(K, (X_LIN + 1.5 - .3 * u + .04 * r1[0], y + 3.6 - .7 * u, .62 + .02 * r1[1]), (X_LIN - .05, y + .1, 1.42), 36, 3.95 - .7 * u)
        _fronteras(K, t, y)
    elif t < c["resp"]:
        # 6b · DIECISIETE MILLONES DE LÍNEAS: contrapicado; la luz corre por todos los pilares como datos. Él, diminuto, mira arriba.
        y = Y_ALTO
        u = K.tramo(t, c["17"] - .2, c["resp"])
        _robot(K, t, (X_LIN, y), math.radians(-25), (X_PIL - 1, y + 9, 10))
        _camara(K, (X_LIN - 1.3 + .05 * r1[0], y - 4.4 + .8 * u, .42), (X_LIN + 1.0, y + 13, 8.6 + .8 * u), 22, 6.5, f=2.8)
        _fronteras(K, t, y, datos=1.0)
        a = K.resorte(K.tramo(t, c["17"], c["17"] + .5)) * (1 - K.tramo(t, c["resp"] - .35, c["resp"]))
        _rotulo(K, "r_17", -.03, .1, .07 * a)
        _rotulo(K, "r_lean", -.03, .045, .024 * a * K.tramo(t, c["17"] + .3, c["17"] + .6))
    elif t < c["todo"]:
        # 6c · CERTIFICADA: primer plano. Baja la vista del techo a la línea que tiene delante.
        y = Y_ALTO
        u = K.tramo(t, c["resp"], c["todo"])
        baja = K.in_out(K.tramo(t, c["cert"] - .3, c["cert"] + 1.3))
        _robot(K, t, (X_LIN, y), 0, (X_LIN - 1.5 + 1.5 * baja, y + 6, K.lerp(5.5, .2, baja)), ladeo=-.16 + .1 * baja)
        _camara(K, (X_LIN - 1.25 + .03 * r1[0], y + 2.9 - .35 * u, 1.05 + .02 * r1[1]), (X_LIN + .02, y + .05, 1.62), 44, 3.2 - .32 * u)
        _fronteras(K, t, y, datos=1.0 - K.tramo(t, c["cert"] - .2, c["cert"] + .6))
    elif t < c["extrano"]:
        # 7 · ENCENDIDO: desde atrás, la luz corre por todas las balizas hasta el fondo.
        y = Y_ALTO
        u = K.tramo(t, c["todo"], c["extrano"])
        _robot(K, t, (X_LIN, y), 0, (X_LIN, y + 8 + 40 * K.out_cubic(K.tramo(t, c["golpe"], c["golpe"] + 1.4)), .2 + 1.2 * u))
        _camara(K, (X_LIN - .75 + .04 * r1[0], y - 3.7 + .5 * u, 1.42 + .02 * r1[1]), (X_LIN + .85, y + 7, 1.15), 30, 3.8 - .5 * u)
        _fronteras(K, t, y)
    else:
        # 8 · NADIE LA ENTIENDE: de frente, con la fila de luces detrás. Busca alrededor, nos mira, y vuelve al pasillo.
        y = Y_ALTO
        u = K.tramo(t, c["extrano"], m["dur"])
        q = t - c["extrano"]
        cam_pos = (X_LIN + .62 - .12 * u + .04 * r1[0], y + 3.7 - .8 * u, 1.0 + .02 * r1[1])
        busca = (X_LIN + 5 * math.sin(1.05 * q + .6), y + 6, 2.6 + 2.2 * math.sin(.72 * q + 1.2))
        nos = K.in_out(K.tramo(t, c["nadie"] - .3, c["nadie"] + .9)) * (1 - K.in_out(K.tramo(t, c["toca"] + .5, c["toca"] + 1.9)))
        fin = K.in_out(K.tramo(t, c["toca"] + .5, c["toca"] + 1.9))
        punto = tuple(K.lerp(a, b, nos) for a, b in zip(busca, (cam_pos[0], cam_pos[1], 1.1)))
        punto = tuple(K.lerp(a, b, fin) for a, b in zip(punto, (X_LIN, y + 40, 1.2)))
        _robot(K, t, (X_LIN, y), 0, punto, ladeo=-.06 - .17 * nos)
        _camara(K, cam_pos, (X_LIN - .12, y, 1.5), 38, 3.8 - .8 * u)
        _fronteras(K, t, y)
