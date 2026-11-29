"""r03 · La Hipótesis de Riemann: la EXPLICACIÓN manda, con acabado de cine. Todo modelado por código.

Cuatro decorados, cada uno explica una cosa (José, 21-nov-2026: "que se entienda bien el tema, no amarrado a los modelos"):
  MONOLITO  los 17 millones de líneas de Lean          NAVE     los números; los primos encendidos
  ESCALERA  contar primos = escalera; se arma con ondas  VALLE    ln|zeta| real: los ceros son pozos, todos en una línea
El Lector (robot) solo aparece donde significa algo: las computadoras revisando cero por cero.

--- lo que sigue viene de r02 ---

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


# =====================================================================================================
# r03: decorados que EXPLICAN
# =====================================================================================================
DAT = np.load(AQUI / "datos.npz")
C = {}                                   # decorados
XM, ANCHO_MONO, ALTO_MONO = 300.0, 16.0, 150.0
XE, NE, PASO = -300.0, 32, 1.9
PRIMOS_E = [int(p) for p in DAT["primos"] if p <= NE]
PI_E = [sum(p <= n for p in PRIMOS_E) for n in range(NE + 2)]
XV, SXV, HZV = 700.0, 2.0, 1.7
T0V = float(DAT["tt"][0])
Y_CV = DAT["ceros"] - T0V                # dónde cae cada pozo en el valle (1 m por unidad)
X_ROB = XV + 3.0                         # carril del Lector, junto a la línea
E = {"bloques": [], "nums": [], "tiras": [], "luces": []}


def _m(nt, op, a, b=None, c=None):
    n = nt.nodes.new("ShaderNodeMath")
    n.operation = op
    for i, v in enumerate((a, b, c)):
        if v is None:
            continue
        if isinstance(v, (int, float)):
            n.inputs[i].default_value = v
        else:
            nt.links.new(v, n.inputs[i])
    return n.outputs[0]


def _val(nt, v, nombre):
    n = nt.nodes.new("ShaderNodeValue")
    n.outputs[0].default_value = v
    m[nombre] = n.outputs[0]
    return n.outputs[0]


def _ruido(nt, a, b=None):
    n = nt.nodes.new("ShaderNodeTexWhiteNoise")
    n.noise_dimensions = "1D" if b is None else "2D"
    if b is None:
        nt.links.new(a, n.inputs["W"])
    else:
        cb = nt.nodes.new("ShaderNodeCombineXYZ")
        nt.links.new(a, cb.inputs[0]); nt.links.new(b, cb.inputs[1])
        nt.links.new(cb.outputs[0], n.inputs["Vector"])
    return n.outputs["Value"]


def mat_codigo(K):
    """Renglones de «código» grabados en el monolito: largo, sangría y huecos al azar. Bajo `escaner`, ya revisado."""
    mt = K.material("codigo", (0.012, 0.013, 0.016), rug=.3, metal=.4)
    nt = mt.node_tree
    tc = nt.nodes.new("ShaderNodeTexCoord")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    nt.links.new(tc.outputs["Object"], sep.inputs[0])
    x, yy, z = sep.outputs
    zr = _m(nt, "MULTIPLY", z, 2.3)
    ren = _m(nt, "FLOOR", zr)
    tinta = _m(nt, "LESS_THAN", _m(nt, "FRACT", zr), .42)
    u = _m(nt, "ADD", _m(nt, "MULTIPLY", x, 1 / ANCHO_MONO), .5)
    sangria = _m(nt, "ADD", _m(nt, "MULTIPLY", _m(nt, "FLOOR", _m(nt, "MULTIPLY", _ruido(nt, _m(nt, "ADD", ren, .37)), 4)), .05), .06)
    largo = _m(nt, "ADD", _m(nt, "MULTIPLY", _m(nt, "POWER", _ruido(nt, ren), .7), .66), .12)
    dentro = _m(nt, "MULTIPLY", _m(nt, "GREATER_THAN", u, sangria), _m(nt, "LESS_THAN", u, _m(nt, "ADD", sangria, largo)))
    hueco = _m(nt, "GREATER_THAN", _ruido(nt, _m(nt, "FLOOR", _m(nt, "MULTIPLY", u, 52)), ren), .2)
    cara = _m(nt, "LESS_THAN", yy, -ANCHO_MONO * .049)
    letra = _m(nt, "MULTIPLY", _m(nt, "MULTIPLY", tinta, dentro), _m(nt, "MULTIPLY", hueco, cara))
    esc = _val(nt, -1.0, "escaner")
    revisado = _m(nt, "LESS_THAN", z, esc)
    filo = _m(nt, "MULTIPLY", _m(nt, "LESS_THAN", _m(nt, "ABSOLUTE", _m(nt, "SUBTRACT", z, esc)), .9), cara)
    fuerza = _m(nt, "ADD", _m(nt, "MULTIPLY", letra, _m(nt, "ADD", _m(nt, "MULTIPLY", revisado, 2.4), _val(nt, 2.2, "luz_codigo"))), _m(nt, "MULTIPLY", filo, 40))
    mx = K.nodo(nt, "ShaderNodeMix", data_type="RGBA")
    nt.links.new(_m(nt, "MAXIMUM", revisado, filo), mx.inputs[0])
    mx.inputs[6].default_value = (1.0, 0.4, 0.07, 1)
    mx.inputs[7].default_value = (0.8, 0.92, 1.0, 1)
    b = K.bsdf(mt)
    nt.links.new(mx.outputs[2], b.inputs["Emission Color"])
    nt.links.new(fuerza, b.inputs["Emission Strength"])
    return mt


def monolito(K):
    K.bloque("m_suelo", (140, 160, .2), m["suelo"], pos=(XM, -20, -.1))
    K.bloque("mono", (ANCHO_MONO, ANCHO_MONO * .1, ALTO_MONO), mat_codigo(K), pos=(XM, 0, 0), centro=False)
    K.bloque("m_zocalo", (ANCHO_MONO + 3, 4.2, .9), m["pilar2"], bisel=.08, pos=(XM, 0, 0), centro=False)
    for s in (-1, 1):
        K.bloque(f"m_marco{s}", (1.1, 2.6, ALTO_MONO), m["pilar"], bisel=.05, pos=(XM + s * (ANCHO_MONO / 2 + .65), 0, 0), centro=False)
        K.foco(f"m_foco{s}", (XM + s * 13, -15, .6), (XM, 0, 46), 26000, FRIO, cono=50, suave=.6, radio=.4)
    K.luz("m_contra", "AREA", (XM - 6, 16, 70), 90000, FRIO, 30, mira_a=(XM, -12, 30), sombra=False)
    K.niebla("m_niebla", (XM, -25, 76), (110, 110, 154), densidad=.0042, color=(.5, .74, .9), anisotropia=.5)


def escalera(K):
    """Los números en fila; cada bloque sube un escalón por cada primo que lleva contado. La escalera ES pi(x)."""
    K.bloque("e_suelo", (200, 160, .2), m["suelo"], pos=(XE + 16, -10, -.1))
    m["num_e"] = K.material("num_e", (0, 0, 0), emision=4.5, color_emision=(1.0, 0.36, 0.05))
    m["tira_e"] = K.material("tira_e", (0, 0, 0), emision=12, color_emision=AMBAR)
    m["neon"] = K.material("neon", (0, 0, 0), emision=16, color_emision=(0.72, 0.88, 1.0))
    m["neon2"] = K.material("neon2", (0, 0, 0), emision=5, color_emision=(0.72, 0.88, 1.0))
    for n in range(1, NE + 1):
        primo = n in PRIMOS_E
        b = K.bloque(f"e{n}", (.94, 2.6, 1.0), m["pilar2"] if n % 2 else m["pilar"], bisel=.03, pos=(XE + n + .5, 0, 0), centro=False)
        num = K.texto(f"en{n}", str(n), .5 if n < 10 else .4, m["num_e"] if primo else m["num_off"], grosor=.008)
        num.rotation_euler = (math.pi / 2, 0, 0)
        E["bloques"].append(b); E["nums"].append(num)
        if primo:
            tira = K.bloque(f"et{n}", (.96, .08, .08), m["tira_e"], pos=(XE + n + .5, -1.3, 0))
            L = K.luz(f"el{n}", "POINT", (XE + n + .5, -1.9, 1), 0, AMBAR, .2, sombra=False)
            E["tiras"].append((n, tira)); E["luces"].append((n, L))
    x = DAT["x"]
    m["x"] = x
    m["acum"] = np.vstack([DAT["base"][None, :], DAT["base"][None, :] + np.cumsum(DAT["ondas"], axis=0)])
    o["curva"] = K.cinta("curva", len(x), .07, m["neon"])
    o["ondas"] = [K.cinta(f"onda{k}", len(x), .045, m["neon2"]) for k in range(3)]
    E["curva_luces"] = [K.luz(f"cl{k}", "POINT", (XE, -2, 1), 0, (0.72, 0.88, 1.0), .25, sombra=False) for k in range(8)]
    K.luz("e_llave", "AREA", (XE + 2, -26, 30), 9000, (0.72, 0.84, 1.0), 22, mira_a=(XE + 18, 0, 10))
    o["e_contra"] = K.luz("e_contra", "AREA", (XE + 36, 14, 26), 14000, FRIO, 18, mira_a=(XE + 16, 0, 10), sombra=False)
    o["e_contra"].data.volume_factor = .25
    K.niebla("e_niebla", (XE + 16, -8, 16), (130, 110, 34), densidad=.0026, color=(.5, .74, .9), anisotropia=.45)


def mat_haz(K):
    """El haz que sale de un pozo: emite hasta la frontera y se desvanece con la altura. Translúcido."""
    mt = K.material("haz", (0, 0, 0), alfa=.5)
    mt.use_backface_culling = False
    nt = mt.node_tree
    geo = K.nodo(nt, "ShaderNodeNewGeometry")
    sep = K.nodo(nt, "ShaderNodeSeparateXYZ")
    nt.links.new(geo.outputs["Position"], sep.inputs[0])
    fr = _val(nt, -1e6, "f_haz")
    paso = K.nodo(nt, "ShaderNodeMapRange")
    nt.links.new(sep.outputs[1], paso.inputs[0])
    nt.links.new(_m(nt, "SUBTRACT", fr, .6), paso.inputs[1]); nt.links.new(fr, paso.inputs[2])
    paso.inputs[3].default_value, paso.inputs[4].default_value = 1, 0
    alto = K.nodo(nt, "ShaderNodeMapRange")
    nt.links.new(sep.outputs[2], alto.inputs[0])
    alto.inputs[1].default_value, alto.inputs[2].default_value, alto.inputs[3].default_value, alto.inputs[4].default_value = -1.5, 20, 1, 0
    f = _m(nt, "MULTIPLY", paso.outputs[0], _m(nt, "POWER", alto.outputs[0], 1.6))
    lw = K.nodo(nt, "ShaderNodeLayerWeight")                 # el borde del cono (rasante) se deshace
    lw.inputs["Blend"].default_value = .35
    centro = _m(nt, "POWER", _m(nt, "SUBTRACT", 1, lw.outputs["Facing"]), 1.4)
    f = _m(nt, "MULTIPLY", f, centro)
    b = K.bsdf(mt)
    b.inputs["Emission Color"].default_value = (*AMBAR, 1)
    nt.links.new(_m(nt, "MULTIPLY", f, _val(nt, 1.0, "haz_fuerza")), b.inputs["Emission Strength"])
    nt.links.new(_m(nt, "MULTIPLY", f, .16), b.inputs["Alpha"])
    return mt


def valle(K):
    """El terreno es ln|zeta(s)| de verdad (datos.npz). Cada cero es un pozo; el guion dice que TODOS caen en una línea."""
    m["roca"] = K.mat_ph("roca", "rock_boulder_dry", .3, tinte=(.34, .38, .44), rug=1.0, relieve=1.2)
    m["pozo"] = mat_frontera(K, "pozo", AMBAR, 34, .5, "f_pozo")
    m["riel_v"] = mat_frontera(K, "riel_v", (0.62, 0.86, 1.0), 9, .0, "f_linea")
    sig, tt, alto = DAT["sig"], DAT["tt"], DAT["alto"]
    v = np.clip(np.minimum((sig + 3) / 1.2, (4 - sig) / 1.2), 0, 1)
    v = v * v * (3 - 2 * v)
    Z = HZV * np.tanh(alto / 1.8) * v[None, :]
    xs = np.concatenate([[-400.0], (sig - .5) * SXV, [400.0]]) + XV
    ys = np.concatenate([[-300.0], tt - T0V, [tt[-1] - T0V + 900.0]])
    Zf = np.pad(Z, ((0, 0), (1, 1)))
    Zf = np.vstack([Zf[:1], Zf, Zf[-1:]])
    X, Y = np.meshgrid(xs, ys)
    o["terreno"] = K.rejilla("terreno", X, Y, Zf, m["roca"])
    m["Zv"], m["xs_v"], m["ys_v"] = Zf, xs, ys
    j = int(np.argmin(np.abs(sig - .5)))
    o["linea_v"] = K.cinta("linea_v", len(tt), .045, m["riel_v"])
    K.pon_cinta(o["linea_v"], np.stack([np.full(len(tt), XV), tt - T0V, Z[:, j] + .06], axis=1), 1.0)
    cs = [(XV, float(y)) for y in Y_CV]
    _discos(K, "pozo_luz", cs, 0, .5, -HZV + .1, m["pozo"])
    hv, hc = [], []
    for (x, y) in cs:                                   # un cono abierto por pozo, todos en una malla
        i = len(hv)
        for (rr, zz) in ((.32, -HZV + .15), (1.25, 20.0)):
            hv += [(x + rr * math.cos(2 * math.pi * k / 20), y + rr * math.sin(2 * math.pi * k / 20), zz) for k in range(20)]
        hc += [(i + k, i + (k + 1) % 20, i + 20 + (k + 1) % 20, i + 20 + k) for k in range(20)]
    o["haces"] = K.malla("haces", hv, hc, mat_haz(K))
    o["focos_pozo"] = [K.foco(f"fp{k}", (XV, 0, -HZV + .3), (XV, 0, 30), 0, AMBAR, cono=24, suave=.7, radio=.2) for k in range(14)]
    for f in o["focos_pozo"]:
        f.data.use_shadow = False
    K.luz("v_luna", "SUN", (XV, 0, 60), 1.6, (0.5, 0.72, 1.0), mira_a=(XV + 16, -30, 0))
    K.niebla("v_niebla", (XV, 160, 9.5), (70, 520, 23), densidad=.0085, color=(.5, .74, .9), anisotropia=.5)


# ---------------------------------------------------------------------------------------------- monta
def monta(K):
    sc = K.nueva_escena(fps=30, muestras=64, fondo=(0.004, 0.009, 0.013), fuerza_fondo=1.0)
    K.cine(sc, muestras=64, niebla_hasta=260)
    K.brillo(sc, umbral=1.6, fuerza=.55, tam=.55)
    materiales(K)
    C["nave"] = K.decorado("nave"); nave(K); o["motas"] = motas(K)
    C["mono"] = K.decorado("mono"); monolito(K)
    C["esc"] = K.decorado("esc"); escalera(K)
    C["valle"] = K.decorado("valle"); valle(K)
    C["robot"] = K.decorado("robot"); robot(K)
    o["contra"] = K.luz("contra", "AREA", (0, 0, 3.9), 1500, FRIO, 2.0)
    o["contra"].data.volume_factor = .12
    o["relleno"] = K.luz("relleno", "AREA", (0, 0, 2.4), 45, (0.7, 0.8, 1.0), 4, sombra=False)
    C["hud"] = K.decorado("hud")
    o["cam"] = K.camara(sc, 34)
    for clave, txt, mat, inter in (("r_1859", "1859", "rotulo_hud", 1.0), ("r_cuenta", "0", "rotulo_hud", 1.0),
                                   ("r_ceros", "CEROS REVISADOS", "rotulo_hud2", 1.3), ("r_17", "17,000,000", "rotulo_hud", 1.0),
                                   ("r_lean", "LÍNEAS EN LEAN", "rotulo_hud", 1.3), ("r_ondas", "1 ONDA", "rotulo_hud2", 1.2)):
        o[clave] = K.texto(clave, txt, 1.0, m[mat], interletra=inter)
        o[clave].parent = o["cam"]
    T, dur, _ = K.carga_tiempos(AQUI)
    m["dur"] = dur
    c = m["c"] = {}
    for clave, frase in (("millones", "diecisiete millones"), ("ningun", "y ningún humano"), ("aqui", "el problema empieza"),
                         ("avisar", "aparecen sin avisar"), ("1859", "en mil ochocientos"), ("escalera", "si vas contando"),
                         ("forma", "se forma una"), ("ondas", "sumando ondas"), ("mientras", "mientras más ondas"),
                         ("cada_onda", "cada onda sale"), ("pozo", "como un pozo"), ("calculo", "riemann calculó"),
                         ("linea", "la misma línea"), ("hipotesis", "esa es la hipótesis"), ("infinito", "hasta el infinito"),
                         ("compus", "las computadoras"), ("ni_uno", "ni uno fuera"), ("pero", "pero revisar"),
                         ("ahora", "ahora levent"), ("lean", "la entregó en"), ("revisa", "un programa revisa"),
                         ("cert", "certificaron"), ("extrano", "lo extraño"), ("nadie", "todavía nadie"),
                         ("existe", "la demostración ya"), ("toca", "entenderla nos")):
        c[clave] = T(frase).s
    c["primos"] = [T(w, T("ellos mismos").i).s for w in ("dos,", "tres,", "cinco,", "siete,", "once.")]


def alt_v(x, y):
    """Altura del terreno del valle en (x, y): el Lector rueda SOBRE el relieve, no lo atraviesa."""
    xs, ys, Z = m["xs_v"], m["ys_v"], m["Zv"]
    j = int(np.clip(np.searchsorted(xs, x) - 1, 0, len(xs) - 2))
    i = int(np.clip(np.searchsorted(ys, y) - 1, 0, len(ys) - 2))
    u = (x - xs[j]) / (xs[j + 1] - xs[j])
    v = (y - ys[i]) / (ys[i + 1] - ys[i])
    return float((1 - v) * ((1 - u) * Z[i, j] + u * Z[i, j + 1]) + v * ((1 - u) * Z[i + 1, j] + u * Z[i + 1, j + 1]))


def _alt_rob(y):
    """Altura bajo las orugas, promediada a lo largo del chasis para que no dé saltos."""
    return max(alt_v(X_ROB + dx, y + dy) for dx in (-.37, .37) for dy in (-.45, 0, .45)) - .01


def _solo(K, *nombres):
    for k, col in C.items():
        K.ve_decorado(col, k in nombres or k == "hud")


def _mira(K, punto, yaw, torso_max=62, tirar=1.0):
    r = J["raiz"].location
    dx, dy, dz = punto[0] - r.x, punto[1] - r.y, punto[2] - 1.72 - r.z
    rel = math.atan2(-dx, dy) - yaw
    rel = (rel + math.pi) % (2 * math.pi) - math.pi
    torso = K.clamp(rel * .62, -math.radians(torso_max), math.radians(torso_max))
    cabeza = K.clamp(rel - torso, -math.radians(85), math.radians(85))
    alza = K.clamp(math.atan2(dz, math.hypot(dx, dy)), -.5, .95)
    return torso * tirar, cabeza * tirar, alza * tirar


def _robot(K, t, pos, yaw, punto, vel=0.0, extra_cabeza=0.0, ladeo=-.08, tirar=1.0, brazos=(.1, -.45), z=0.0):
    J["raiz"].location = (pos[0], pos[1], z + .003 * math.sin(t * 27) * min(vel, 2) + .0015 * math.sin(t * 61) * min(vel, 2))
    torso, cabeza, alza = _mira(K, punto, yaw, tirar=tirar)
    resp = K.vaiven(t, 4.3, .018)
    posa(K, yaw=yaw, torso=torso, c1=math.radians(6) - alza * .12 + resp - .03 * min(vel, 2), c2=math.radians(-11) - alza * .1,
         cabeza=alza * 1.15 + math.radians(6) + extra_cabeza + K.vaiven(t, 2.9, .012), ladeo=ladeo + K.vaiven(t, 6.7, .03),
         gira_cabeza=cabeza, brazos=(brazos[0] + .05 * math.sin(t * 9) * min(vel, 1), brazos[1]))


def _camara(K, pos, objetivo, lente, foco, f=1.8, sigue_robot=True):
    K.toma(o["cam"], pos, objetivo, lente=lente)
    K.foco_camara(o["cam"], foco, f)
    m["foco"], m["lente"] = foco, lente
    if sigue_robot:                                           # contraluz detrás del Lector respecto a la cámara
        r = J["raiz"].location
        dx, dy = r.x - pos[0], r.y - pos[1]
        d = math.hypot(dx, dy) or 1
        ux, uy = dx / d, dy / d
        o["contra"].location = (r.x + ux * 5.2 - uy * 2.2, r.y + uy * 5.2 + ux * 2.2, r.z + 3.9)
        K.apunta(o["contra"], (r.x, r.y, r.z + 1.2))
        o["relleno"].location = (r.x - ux * 4 + uy * 2, r.y - uy * 4 - ux * 2, r.z + 2.4)
        K.apunta(o["relleno"], (r.x, r.y, r.z + 1.0))


def _rotulo(K, clave, x, y, alto, visible=True):
    ob = o[clave]
    K.ve(ob, visible and alto > .001)
    if not visible:
        return
    d = min(m["foco"], 12.0)
    H = 2 * d * 18 / m["lente"]
    ob.location = (x * H * K.ANCHO / K.ALTO, y * H, -d)
    e = max(alto, .0005) * H / .72
    ob.scale = (e, e, e)


def _primos_nave(K, t):
    c = m["c"]
    f = y_de(1) + 1 if t >= c["aqui"] else -1e6
    for k, n in enumerate((2, 3, 5, 7, 11)):
        if t >= c["primos"][k] - .05:
            f = y_de(n) + 1.2
    if t >= c["avisar"]:
        f = y_de(11) + 1.2 + (y_de(N) + 20 - y_de(11)) * K.out_cubic(K.tramo(t, c["avisar"], c["avisar"] + 2.2))
    m["f_num"].default_value = m["f_tira"].default_value = f
    m["f_tira2"].default_value = -1e6
    for k in ("f_tira_onda", "f_tira2_onda"):
        m[k].default_value = 0
    for y, L, e in LUCES_PRIMO:
        L.data.energy = e * K.clamp((f - y + .6) / .5)


def _pozos(K, f, cam_y, fuerza=1.0):
    """Enciende los pozos hasta la frontera `f` y pone los focos de verdad en los encendidos más cercanos a la cámara."""
    m["f_pozo"].default_value = m["f_haz"].default_value = f
    m["haz_fuerza"].default_value = 1.0 * fuerza
    lit = [float(y) for y in Y_CV if y < f - .2]
    lit.sort(key=lambda y: abs(y - (cam_y + 14)))
    for k, fo in enumerate(o["focos_pozo"]):
        if k < len(lit):
            fo.location = (XV, lit[k], -HZV + .3)
            fo.data.energy = 16000 * fuerza
        else:
            fo.data.energy = 0


def cuadro(K, t):
    c = m["c"]
    r1 = K.vaiven(t, 7.3, 1), K.vaiven(t, 9.1, 1, 1.3), K.vaiven(t, 11.7, 1, .4)
    for k in ("r_1859", "r_cuenta", "r_ceros", "r_17", "r_lean", "r_ondas"):
        K.ve(o[k], False)
    fin = m["dur"] - 1.4
    bpy.context.scene.view_settings.exposure = -11 * K.suave((t - fin) / 1.2) if t > fin else 0.0

    # el recorrido del Lector por el valle, junto a la línea
    Y_R0 = float(Y_CV[5]) + .6
    if t < c["compus"]:
        y_rob = Y_R0
    elif t < c["pero"]:
        y_rob = Y_R0 + 2.6 * (t - c["compus"])
    else:
        u = K.tramo(t, c["pero"], c["pero"] + 1.5)
        y_rob = Y_R0 + 2.6 * (c["pero"] - c["compus"]) + 2.6 * 1.5 * (u - u * u / 2)
    Y_ALTO = Y_R0 + 2.6 * (c["pero"] - c["compus"]) + 2.6 * .75

    def escaner(u):
        m["escaner"].default_value = -1 if u <= 0 else ALTO_MONO * 1.02 * u ** 1.3

    if t < c["aqui"] - .08 or (c["lean"] - .05 <= t < c["cert"] - .1):
        # 1 · EL MONOLITO: diecisiete millones de líneas. (Y de vuelta en «un programa revisa cada paso».)
        _solo(K, "mono", "robot")
        vuelta = t >= c["aqui"]
        _robot(K, t, (XM - 3.2, -9.5), math.radians(-8), (XM, 0, 30 if not vuelta else 8 + 60 * K.tramo(t, c["revisa"], c["cert"])))
        if not vuelta:
            sube = 5 + 7.5 * t + 22 * K.out_expo(t / 1.2)
            lejos = K.in_out(K.tramo(t, c["ningun"] - .2, c["ningun"] + 1.7))
            _camara(K, (XM + 2.6 + .1 * r1[0], -K.lerp(12.5, 46, lejos), K.lerp(sube, 1.5, lejos)),
                    (XM, 0, K.lerp(sube + 10.5, 30, lejos)), K.lerp(24, 22, lejos), K.lerp(14, 40, lejos), f=4.0, sigue_robot=True)
            m["luz_codigo"].default_value = K.lerp(2.2, .22, K.tramo(t, c["millones"] - .15, c["millones"] + .3)) + 1.8 * K.tramo(t, c["ningun"] - .1, c["ningun"] + .6)
            escaner(0)
            if t >= c["millones"] and lejos < .5:
                a = K.resorte(K.tramo(t, c["millones"], c["millones"] + .5)) * (1 - K.tramo(lejos, .1, .5))
                _rotulo(K, "r_17", -.03, .16, .075 * a)
                _rotulo(K, "r_lean", -.03, .095, .03 * a * K.tramo(t, c["millones"] + .25, c["millones"] + .6))
        else:
            u = K.tramo(t, c["lean"], c["cert"])
            _camara(K, (XM - 5.5 + .1 * r1[0], -17 + 1.5 * u, .9), (XM + .8, 0, 16 + 22 * u), 22, 18, f=4.0)
            m["luz_codigo"].default_value = 2.2
            escaner(K.tramo(t, c["revisa"] - .2, c["cert"] + .2))
    elif t < c["1859"] - .08:
        # 2 · LA NAVE: cada pilar es un número; los primos se encienden al nombrarlos.
        _solo(K, "nave", "robot")
        u = K.tramo(t, c["aqui"], c["1859"])
        sube = K.in_out(K.tramo(t, c["aqui"], c["aqui"] + 3.0))
        n_mira = 2
        for k, n in enumerate((2, 3, 5, 7, 11)):
            if t >= c["primos"][k] - .12:
                n_mira = n
        mirar = (X_PIL - 1.95, y_de(n_mira), 3.0)
        yaw = math.radians(-128) + math.radians(118) * K.in_out(K.tramo(t, c["primos"][1] - .3, c["primos"][1] + 1.3))
        if t >= c["avisar"] + .3:
            mirar = (X_PIL - 1.95, y_de(11) + 30 * K.out_cubic(K.tramo(t, c["avisar"] + .3, c["avisar"] + 2.4)), 3.2)
        _robot(K, t, (X_LIN, 1.5), yaw, mirar)
        _camara(K, (1.25 + .05 * r1[0], -5.0 + 1.6 * u, K.lerp(.55, .95, sube) + .02 * r1[1]), (1.25, 5.0 + 1.6 * u, K.lerp(1.3, 2.53, sube)), 34, 6.6 - 1.6 * u)
        _primos_nave(K, t)
    elif t < c["cada_onda"] - .08:
        # 3 · LA ESCALERA: contar primos la forma; sumar ondas la reconstruye (fórmula explícita de Riemann, calculada).
        _solo(K, "esc")
        esc = K.tramo(t, c["forma"] - .2, c["forma"] + 2.2)
        gira = K.in_out(K.tramo(t, c["1859"] + .4, c["forma"] + 1.0))
        for i, n in enumerate(range(1, NE + 1)):
            sub = K.out_back(K.tramo(esc, i / NE * .7, i / NE * .7 + .3), 1.2) if esc > 0 else 0
            h = .5 + PASO * PI_E[n] * sub
            E["bloques"][i].scale.z = h
            E["nums"][i].location = (XE + n + .5, -1.31, h - .34)
        for n, tira in E["tiras"]:
            tira.location.z = E["bloques"][n - 1].scale.z
        for n, L in E["luces"]:
            L.location.z = E["bloques"][n - 1].scale.z + .2
            L.data.energy = K.lerp(50, 240, esc)
        av = K.out_cubic(K.tramo(t, c["1859"], c["forma"]))
        p_fila, q_fila = (XE - 2.6 + 4 * av, -4.2 + .1 * r1[0], 1.7 + .05 * r1[1]), (XE + 8 + 5 * av, 0, .5)
        p_perf, q_perf = (XE + 8.5 + .5 * r1[0], -37 + r1[1], 22 + r1[2]), (XE + 17, 0, 12.2)
        pos, obj = K.mezcla3(p_fila, p_perf, gira), K.mezcla3(q_fila, q_perf, gira)
        _camara(K, pos, obj, K.lerp(24, 31, gira), math.dist(pos, obj), f=K.lerp(2.8, 5.6, gira), sigue_robot=False)
        Kf = 0.0
        if t >= c["ondas"]:
            Kf = 1 + 99 * K.tramo(t, c["ondas"] + .5, c["cada_onda"] - .9) ** 2.2 if t > c["ondas"] + .5 else K.tramo(t, c["ondas"], c["ondas"] + .5)
        visible = esc >= 1 and t >= c["ondas"] - 1.2
        K.ve(o["curva"], visible)
        for L in E["curva_luces"]:
            L.data.energy = 0
        if visible:
            k0 = int(min(Kf, 99)); fr = min(Kf, 100) - k0
            yv = (1 - fr) * m["acum"][k0] + fr * m["acum"][k0 + 1]
            pts = np.stack([XE + m["x"], np.full(len(m["x"]), -1.62), .5 + PASO * yv], axis=1)
            dib = K.out_cubic(K.tramo(t, c["ondas"] - 1.2, c["ondas"] - .1))
            K.pon_cinta(o["curva"], pts, dib)
            for k, L in enumerate(E["curva_luces"]):
                i = int((k + .5) / 8 * (len(pts) - 1) * dib)
                L.location = (float(pts[i][0]), -2.2, float(pts[i][2]) + .1)
                L.data.energy = 900 * dib
        for k, on in enumerate(o["ondas"]):
            ver = visible and t >= c["ondas"] - .1
            K.ve(on, ver)
            if ver:
                ent = K.out_cubic(K.tramo(t, c["ondas"] + .25 * k, c["ondas"] + .25 * k + .7))
                pts = np.stack([XE + m["x"], -5.2 - 3.2 * k + 3.6 * DAT["ondas"][k] * ent, np.full(len(m["x"]), .09)], axis=1)
                K.pon_cinta(on, pts, ent)
        if c["1859"] <= t < c["1859"] + 2.7:
            a = K.resorte(K.tramo(t, c["1859"], c["1859"] + .5)) * (1 - K.tramo(t, c["1859"] + 2.3, c["1859"] + 2.7))
            _rotulo(K, "r_1859", -.02, .3, .085 * a)
        if visible and Kf >= 1:
            n_on = int(round(Kf))
            o["r_ondas"].data.body = f"{n_on} ONDA" + ("" if n_on == 1 else "S")
            _rotulo(K, "r_ondas", -.02, .34, .034)
    else:
        # 4-7 · EL VALLE DE ZETA
        con_robot = t >= c["compus"] - .08
        _solo(K, "valle", *(["robot"] if con_robot else []))
        f_linea = -1e6 if t < c["linea"] - .2 else -20 + 700 * K.out_cubic(K.tramo(t, c["linea"] - .2, c["linea"] + 2.0))
        m["f_linea"].default_value = f_linea
        unos = float(Y_CV[5]) + .3                                 # «Riemann calculó unos cuantos»: los primeros seis
        if t < c["hipotesis"] - .08:
            # 4 · LOS POZOS: la cámara avanza sobre los primeros ceros; se encienden; aparece la línea.
            y = 1.5 + 2.1 * (t - c["cada_onda"])
            f = -1e6 if t < c["pozo"] - .1 else -5 + (unos + 5) * K.out_cubic(K.tramo(t, c["pozo"] - .1, c["calculo"] + 1.2))
            _pozos(K, f, y)
            _camara(K, (XV + 2.3 + .2 * r1[0], y - 9.5, 5.6 + .15 * r1[1]), (XV - .1, y + 8.5, -.9), 26, 13, f=2.8, sigue_robot=False)
        elif t < c["compus"] - .08:
            # 5a · LA HIPÓTESIS: la cámara sube; la línea se pierde en el infinito con todos los pozos sobre ella.
            u = K.in_out(K.tramo(t, c["hipotesis"], c["compus"]))
            y = 1.5 + 2.1 * (c["hipotesis"] - c["cada_onda"]) + 6 * u
            _pozos(K, unos, y)
            _camara(K, (XV + K.lerp(2.3, .9, u) + .2 * r1[0], y - 9.5, K.lerp(5.6, 12.5, u)), (XV, y + K.lerp(8.5, 46, u), K.lerp(-.9, 0, u)), K.lerp(26, 30, u), 22, f=4.0, sigue_robot=False)
        elif t < c["ahora"] - .08:
            # 5b · REVISAR: el Lector rueda junto a la línea y cada pozo se enciende al pasar. La cuenta real sube.
            vel = 2.6 * (1 - K.tramo(t, c["pero"], c["pero"] + 1.5))
            _robot(K, t, (X_ROB, y_rob), 0, (XV + .4, y_rob + 5, .3 - .4 * K.tramo(t, c["pero"], c["pero"] + 1.2)), vel=vel, z=_alt_rob(y_rob))
            _pozos(K, max(unos, y_rob + .3), y_rob)
            adel = K.in_out(K.tramo(t, c["pero"] - .3, c["pero"] + 1.7))    # se va detrás de él: lo que falta está a oscuras
            zr = _alt_rob(y_rob)
            pos = (K.lerp(X_ROB + 4.4, X_ROB + .9, adel) + .05 * r1[0], y_rob + K.lerp(1.6, -3.9, adel), zr + K.lerp(1.0, 1.6, adel))
            _camara(K, pos, (K.lerp(X_ROB - .5, XV + .5, adel), y_rob + K.lerp(.6, 8, adel), zr + K.lerp(1.1, .9, adel)), 30, K.lerp(4.5, 4.0, adel))
            if t < c["pero"] + .3:
                q = K.tramo(t, c["compus"] + .4, c["ni_uno"] - .2)
                fuera = 1 - K.tramo(t, c["pero"] - .2, c["pero"] + .3)
                o["r_cuenta"].data.body = K.miles(12363153437138 * q ** 5)
                pulso = 1 + .08 * (1 - K.tramo(t, c["ni_uno"], c["ni_uno"] + .4)) * (t >= c["ni_uno"])
                _rotulo(K, "r_cuenta", -.02, .31, .05 * fuera * pulso)
                _rotulo(K, "r_ceros", -.02, .262, .021 * fuera)
        elif t < c["lean"] - .05:
            # 6a · LA NOTICIA: de frente al Lector, quieto ante lo que no ha revisado.
            u = K.tramo(t, c["ahora"], c["lean"])
            _robot(K, t, (X_ROB, Y_ALTO), 0, (XV + 1.5, Y_ALTO + 6, .4 + .6 * u), z=_alt_rob(Y_ALTO))
            _pozos(K, Y_ALTO + .3, Y_ALTO)
            zr = _alt_rob(Y_ALTO)
            _camara(K, (X_ROB + 1.45 - .3 * u + .04 * r1[0], Y_ALTO + 3.6 - .6 * u, zr + .8 + .02 * r1[1]), (X_ROB - .05, Y_ALTO + .1, zr + 1.45), 36, 3.95 - .6 * u)
        elif t < c["extrano"] - .08:
            # 6c · CERTIFICADA: desde atrás, todos los pozos se encienden de golpe hasta el horizonte.
            u = K.tramo(t, c["cert"], c["extrano"])
            ola = K.out_cubic(K.tramo(t, c["cert"] + .15, c["cert"] + 1.7))
            _robot(K, t, (X_ROB, Y_ALTO), 0, (XV, Y_ALTO + 8 + 60 * ola, 1 + 5 * ola), z=_alt_rob(Y_ALTO))
            _pozos(K, Y_ALTO + .3 + 700 * ola, Y_ALTO + 30 * ola)
            zr = _alt_rob(Y_ALTO)
            _camara(K, (X_ROB + 1.1 + .04 * r1[0], Y_ALTO - 4.2 + .5 * u, zr + 1.85 + .5 * u), (XV + .3, Y_ALTO + 9, zr + 1.6 + 1.2 * u), 26, 4.6)
        else:
            # 7 · NADIE LA ENTIENDE: de frente, con la fila de haces detrás. Busca, nos mira, y vuelve a mirar la línea.
            u = K.tramo(t, c["extrano"], m["dur"])
            q = t - c["extrano"]
            zr = _alt_rob(Y_ALTO)
            pos = (X_ROB + 1.7 - .3 * u + .04 * r1[0], Y_ALTO + 3.9 - .8 * u, zr + 1.05 + .02 * r1[1])
            busca = (XV + 2 + 5 * math.sin(1.05 * q + .6), Y_ALTO + 6, 3 + 2.5 * math.sin(.72 * q + 1.2))
            nos = K.in_out(K.tramo(t, c["nadie"] - .3, c["nadie"] + .9)) * (1 - K.in_out(K.tramo(t, c["toca"] + .5, c["toca"] + 1.9)))
            cierre = K.in_out(K.tramo(t, c["toca"] + .5, c["toca"] + 1.9))
            punto = tuple(K.lerp(a, b, nos) for a, b in zip(busca, (pos[0], pos[1], zr + 1.15)))
            punto = tuple(K.lerp(a, b, cierre) for a, b in zip(punto, (XV, Y_ALTO + 40, 1.5)))
            _robot(K, t, (X_ROB, Y_ALTO), 0, punto, ladeo=-.06 - .17 * nos, z=_alt_rob(Y_ALTO))
            _pozos(K, 1e5, Y_ALTO - 14)
            _camara(K, pos, (X_ROB - .5, Y_ALTO, zr + 1.5), 36, 4.1 - .8 * u)
