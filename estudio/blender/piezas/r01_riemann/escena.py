"""r01 · La Hipótesis de Riemann. Un solo mundo oscuro con tres lugares:

  el MONOLITO   17 millones de líneas de Lean: una pared de código que no se acaba
  la RECTA      los números en fila; los primos se encienden y, al contarlos, la fila se vuelve escalera
  el TERRENO    ln|zeta(s)| de verdad (datos.npz): los ceros son pozos y todos caen en la misma línea

Todo lo que se mueve sale de `cuadro(K, t)`. Los tiempos vienen de la voz (`tiempos.json`).
"""
import math
from pathlib import Path

import bpy
import numpy as np

AQUI = Path(__file__).parent
D = np.load(AQUI / "datos.npz")

# ---------- medidas del mundo ----------
SX, HZ = 2.0, 1.7                 # terreno: ancho por unidad de sigma, y hondura de los pozos
T0 = float(D["tt"][0])
Y_FIN = float(D["tt"][-1]) - T0   # donde se acaba el terreno calculado
Y_MONO = Y_FIN + 26               # el monolito espera al final de la línea
ANCHO_MONO, ALTO_MONO = 12.0, 420.0
X0 = 5000.0                       # la recta numérica vive lejos, a un lado
N = 32                            # números en la fila
PASO = 2.1                        # alto de cada escalón
PRIMOS = [int(p) for p in D["primos"] if p <= N]
PI = [sum(p <= n for p in PRIMOS) for n in range(N + 2)]
ORO = (1.0, 0.40, 0.07)

o = {}                            # objetos por nombre
m = {}                            # materiales y nodos que se tocan cada cuadro


def _mat(nt, op, a, b=None, c=None):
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


def _valor(nt, v, nombre):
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
        c = nt.nodes.new("ShaderNodeCombineXYZ")
        nt.links.new(a, c.inputs[0]); nt.links.new(b, c.inputs[1])
        nt.links.new(c.outputs[0], n.inputs["Vector"])
    return n.outputs["Value"]


def _mezcla_color(nt, fac, a, b):
    n = nt.nodes.new("ShaderNodeMix")
    n.data_type = "RGBA"
    nt.links.new(fac, n.inputs[0])
    n.inputs[6].default_value = (*a, 1)
    n.inputs[7].default_value = (*b, 1)
    return n.outputs[2]


def mat_terreno(K):
    """Grafito mate con una cuadrícula tenue; lo hondo (los pozos) emite ámbar hasta la `frontera`."""
    mt = K.material("terreno", (0.02, 0.023, 0.03), rug=0.55)
    nt = mt.node_tree
    geo = nt.nodes.new("ShaderNodeNewGeometry")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    nt.links.new(geo.outputs["Position"], sep.inputs[0])
    x, y, z = sep.outputs
    hondo = nt.nodes.new("ShaderNodeMapRange")
    nt.links.new(z, hondo.inputs[0])
    hondo.inputs[1].default_value, hondo.inputs[2].default_value = -0.22 * HZ, -0.97 * HZ
    pozo = _mat(nt, "POWER", hondo.outputs[0], 1.6)
    front = _valor(nt, 1e6, "frontera")
    sombra = nt.nodes.new("ShaderNodeMapRange")           # 1 antes de la frontera, 0 después
    nt.links.new(y, sombra.inputs[0]); nt.links.new(_mat(nt, "SUBTRACT", front, 30), sombra.inputs[1]); nt.links.new(front, sombra.inputs[2])
    sombra.inputs[3].default_value, sombra.inputs[4].default_value = 1, 0
    gx = _mat(nt, "LESS_THAN", _mat(nt, "ABSOLUTE", _mat(nt, "SUBTRACT", _mat(nt, "FRACT", _mat(nt, "MULTIPLY", x, 1 / SX)), .5)), .012)
    gy = _mat(nt, "LESS_THAN", _mat(nt, "ABSOLUTE", _mat(nt, "SUBTRACT", _mat(nt, "FRACT", _mat(nt, "MULTIPLY", y, .5)), .5)), .012)
    cerca = nt.nodes.new("ShaderNodeMapRange")
    nt.links.new(_mat(nt, "ABSOLUTE", x), cerca.inputs[0])
    cerca.inputs[1].default_value, cerca.inputs[2].default_value, cerca.inputs[3].default_value, cerca.inputs[4].default_value = 5, 26, 1, 0
    reja = _mat(nt, "MULTIPLY", _mat(nt, "MULTIPLY", _mat(nt, "MAXIMUM", gx, gy), cerca.outputs[0]), _valor(nt, .3, "reja"))
    luz_pozo = _mat(nt, "MULTIPLY", _mat(nt, "MULTIPLY", pozo, sombra.outputs[0]), _valor(nt, 15.0, "fuerza_pozos"))
    b = K.bsdf(mt)
    nt.links.new(_mezcla_color(nt, _mat(nt, "MINIMUM", _mat(nt, "MULTIPLY", pozo, 6), 1), K.HUESO, ORO), b.inputs["Emission Color"])
    nt.links.new(_mat(nt, "ADD", luz_pozo, _mat(nt, "MULTIPLY", reja, sombra.outputs[0])), b.inputs["Emission Strength"])
    return mt


def mat_codigo(K):
    """Renglones de «código»: largo, sangría y huecos al azar por renglón. Bajo `escaner` ya está revisado."""
    mt = K.material("codigo", (0.012, 0.013, 0.016), rug=0.3)
    nt = mt.node_tree
    tc = nt.nodes.new("ShaderNodeTexCoord")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    nt.links.new(tc.outputs["Object"], sep.inputs[0])
    x, _, z = sep.outputs
    R = 2.6                                                 # renglones por unidad de alto
    zr = _mat(nt, "MULTIPLY", z, R)
    ren = _mat(nt, "FLOOR", zr)
    tinta = _mat(nt, "LESS_THAN", _mat(nt, "FRACT", zr), .42)
    u = _mat(nt, "ADD", _mat(nt, "MULTIPLY", x, 1 / ANCHO_MONO), .5)
    sangria = _mat(nt, "ADD", _mat(nt, "MULTIPLY", _mat(nt, "FLOOR", _mat(nt, "MULTIPLY", _ruido(nt, _mat(nt, "ADD", ren, .37)), 4)), .055), .07)
    largo = _mat(nt, "ADD", _mat(nt, "MULTIPLY", _mat(nt, "POWER", _ruido(nt, ren), .7), .62), .12)
    dentro = _mat(nt, "MULTIPLY", _mat(nt, "GREATER_THAN", u, sangria), _mat(nt, "LESS_THAN", u, _mat(nt, "ADD", sangria, largo)))
    hueco = _mat(nt, "GREATER_THAN", _ruido(nt, _mat(nt, "FLOOR", _mat(nt, "MULTIPLY", u, 46)), ren), .2)
    cara = _mat(nt, "LESS_THAN", sep.outputs[1], -ANCHO_MONO * .049)       # solo la cara que mira a la línea
    letra = _mat(nt, "MULTIPLY", _mat(nt, "MULTIPLY", tinta, dentro), _mat(nt, "MULTIPLY", hueco, cara))
    esc = _valor(nt, -1.0, "escaner")
    revisado = _mat(nt, "LESS_THAN", z, esc)
    filo = _mat(nt, "LESS_THAN", _mat(nt, "ABSOLUTE", _mat(nt, "SUBTRACT", z, esc)), 1.1)
    fuerza = _mat(nt, "ADD", _mat(nt, "MULTIPLY", letra, _mat(nt, "ADD", _mat(nt, "MULTIPLY", revisado, _valor(nt, 2.2, "luz_revisado")), _valor(nt, 1.9, "luz_codigo"))),
                  _mat(nt, "MULTIPLY", filo, 30))
    b = K.bsdf(mt)
    nt.links.new(_mezcla_color(nt, _mat(nt, "MAXIMUM", revisado, filo), ORO, K.HUESO), b.inputs["Emission Color"])
    nt.links.new(fuerza, b.inputs["Emission Strength"])
    return mt


def monta(K):
    sc = K.nueva_escena(fps=30, muestras=24, fondo=(0.006, 0.008, 0.014))
    K.brillo(sc, umbral=1.4, fuerza=0.75, tam=0.6)
    o["cam"] = K.camara(sc, 32)
    suelo = K.material("suelo", (0.012, 0.014, 0.02), metal=0.0, rug=0.22)
    o["suelo"] = K.plano("suelo", 2400, suelo, z=-0.04)
    o["suelo"].location.x = X0

    # ----- terreno: ln|zeta| comprimido, con ventana para que muera en el suelo -----
    sig, tt, alto = D["sig"], D["tt"], D["alto"]
    v = np.clip(np.minimum((sig + 3) / 1.2, (4 - sig) / 1.2), 0, 1)
    v = v * v * (3 - 2 * v)
    Z = HZ * np.tanh(alto / 1.8) * v[None, :]
    # faldones: el terreno se prolonga plano hacia los lados y hacia los dos extremos, y hace de suelo
    xs = np.concatenate([[-400.0], (sig - .5) * SX, [400.0]])
    ys = np.concatenate([[-300.0], tt - T0, [tt[-1] - T0 + 900.0]])
    Z = np.pad(Z, ((0, 0), (1, 1)))
    Z = np.vstack([Z[:1], Z, Z[-1:]])
    X, Y = np.meshgrid(xs, ys)
    o["terreno"] = K.rejilla("terreno", X, Y, Z, mat_terreno(K))
    j = int(np.argmin(np.abs(sig - .5))) + 1
    Z = Z[1:-1]
    m["linea_mat"] = K.material("linea", (0, 0, 0), emision=9.0, color_emision=(0.75, 0.86, 1.0))
    o["linea"] = K.cinta("linea", len(tt), 0.05, m["linea_mat"])
    m["linea_pts"] = np.stack([np.zeros(len(tt)), tt - T0, Z[:, j] + .05], axis=1)
    K.pon_cinta(o["linea"], m["linea_pts"], 0)
    m["ceros_y"] = D["ceros"] - T0

    # ----- monolito -----
    o["mono"] = K.caja("mono", (ANCHO_MONO, ANCHO_MONO * .1, ALTO_MONO), mat_codigo(K))
    o["mono"].location = (0, Y_MONO, 0)

    # ----- la recta: N losas; las primas tienen su propio material para encenderse una a una -----
    gris = K.material("losa", (0.05, 0.055, 0.065), rug=0.35)
    tinta = K.material("numero", (0, 0, 0), emision=1.1, color_emision=K.HUESO)
    o["losas"], o["nums"], m["primo"], m["num_primo"] = [], [], {}, {}
    for n in range(1, N + 1):
        es = n in PRIMOS
        if es:
            m["primo"][n] = K.material(f"primo{n}", (0.05, 0.055, 0.065), rug=0.3, emision=0, color_emision=ORO)
            m["num_primo"][n] = K.material(f"num{n}", (0, 0, 0), emision=1.1, color_emision=K.HUESO)
        losa = K.caja(f"losa{n}", (0.86, 1.7, 1.0), m["primo"][n] if es else gris)
        losa.location = (X0 + n, 0, 0)
        num = K.texto(f"n{n}", str(n), 0.52 if n < 10 else 0.44, m["num_primo"][n] if es else tinta)
        num.rotation_mode = "XYZ"
        o["losas"].append(losa); o["nums"].append(num)

    # ----- la curva de Riemann y sus primeras ondas -----
    x = D["x"]
    m["x"] = x
    m["acum"] = np.vstack([D["base"][None, :], D["base"][None, :] + np.cumsum(D["ondas"], axis=0)])   # [K+1, NX]
    m["curva_mat"] = K.material("curva", (0, 0, 0), emision=10.0, color_emision=(0.75, 0.86, 1.0))
    o["curva"] = K.cinta("curva", len(x), 0.075, m["curva_mat"])
    m["onda_mat"] = K.material("onda", (0, 0, 0), emision=3.0, color_emision=K.HUESO)
    o["ondas"] = [K.cinta(f"onda{k}", len(x), 0.04, m["onda_mat"]) for k in range(3)]

    # ----- rótulos colgados de la cámara -----
    m["rot_mat"] = K.material("rotulo", (0, 0, 0), emision=2.4, color_emision=K.HUESO)
    m["rot_oro"] = K.material("rotulo_oro", (0, 0, 0), emision=2.0, color_emision=ORO)
    o["r_17"] = K.hud(o["cam"], K.texto("r_17", "17,000,000", 1.0, m["rot_mat"]), 0, 0.2, 10)
    o["r_lineas"] = K.hud(o["cam"], K.texto("r_lineas", "LÍNEAS DE CÓDIGO", 1.0, m["rot_mat"], interletra=1.25), 0, 0.2, 10)
    o["r_1859"] = K.hud(o["cam"], K.texto("r_1859", "1859", 1.0, m["rot_mat"]), 0, 0.33, 10)
    o["r_cuenta"] = K.hud(o["cam"], K.texto("r_cuenta", "0", 1.0, m["rot_mat"]), -0.02, 0.33, 10)
    o["r_ceros"] = K.hud(o["cam"], K.texto("r_ceros", "CEROS REVISADOS", 1.0, m["rot_oro"], interletra=1.3), -0.02, 0.33, 10)
    o["r_ondas"] = K.hud(o["cam"], K.texto("r_ondas", "1 ONDA", 1.0, m["rot_oro"], interletra=1.2), -0.02, 0.33, 10)

    # ----- luces: pocas y con dirección -----
    o["l_recta"] = K.luz("l_recta", "AREA", (X0 + 10, -16, 34), 14000, (0.8, 0.88, 1.0), 16, mira_a=(X0 + 16, 0, 6))
    o["l_recta2"] = K.luz("l_recta2", "AREA", (X0 - 8, 6, 9), 1400, (1.0, 0.8, 0.6), 8, mira_a=(X0 + 6, 0, 0))
    o["l_terreno"] = K.luz("l_terreno", "SUN", (0, 0, 30), 0.55, (0.62, 0.74, 1.0), mira_a=(6, 14, 0))
    o["l_mono"] = K.luz("l_mono", "AREA", (0, Y_MONO - 30, 6), 5000, (0.8, 0.88, 1.0), 14, mira_a=(0, Y_MONO, 14))

    T, dur, _ = K.carga_tiempos(AQUI)
    m["T"], m["dur"] = T, dur
    c = m["c"] = {}                       # momentos con nombre: la imagen se amarra a la palabra
    c["millones"] = T("diecisiete millones").s
    c["ningun"] = T("y ningún humano").s
    c["aqui"] = T("el problema empieza").s
    c["primos"] = [T(w, T("ellos mismos").i).s for w in ("dos,", "tres,", "cinco,", "siete,", "once.")]
    c["avisar"] = T("aparecen sin avisar").s
    c["1859"] = T("en mil ochocientos").s
    c["escalera"] = T("si vas contando").s
    c["ondas"] = T("sumando ondas").s
    c["mientras"] = T("mientras más ondas").s
    c["cada_onda"] = T("cada onda sale").s
    c["pozo"] = T("como un pozo").s
    c["linea"] = T("la misma línea").s
    c["hipotesis"] = T("esa es la hipótesis").s
    c["infinito"] = T("hasta el infinito").s
    c["compus"] = T("las computadoras").s
    c["ni_uno"] = T("ni uno fuera").s
    c["pero"] = T("pero revisar").s
    c["ahora"] = T("ahora levent").s
    c["lean"] = T("la entregó en").s
    c["revisa"] = T("un programa revisa").s
    c["certificaron"] = T("certificaron").s
    c["extrano"] = T("lo extraño").s
    c["nadie"] = T("todavía nadie").s
    c["existe"] = T("la demostración ya").s
    c["entenderla"] = T("entenderla nos").s


def _fundido(K, t, cortes, d=0.16):
    """Parpadeo a negro en cada corte: baja y sube la exposición."""
    e = 0.0
    for c in cortes:
        e = min(e, -11 * (1 - K.clamp(abs(t - c) / d)) ** 1.5)
    fin = m["dur"] - 1.3
    if t > fin:
        e = min(e, -11 * K.suave((t - fin) / 1.1))
    bpy.context.scene.view_settings.exposure = e


def cuadro(K, t):
    c, cam = m["c"], o["cam"]
    resp = K.vaiven(t, 7.3, .5), K.vaiven(t, 9.1, .35, 1.3), K.vaiven(t, 11.7, .3, .4)   # respiración: nunca quieto
    _fundido(K, t, [c["aqui"] - .1, c["cada_onda"] - .1, c["existe"] - .12])
    en_mono = t < c["aqui"] - .1
    en_recta = (c["aqui"] - .1 <= t < c["cada_onda"] - .1) or t >= c["existe"] - .12
    en_terreno = not en_mono and not en_recta
    for n_ in ("terreno", "linea"):
        K.ve(o[n_], en_terreno)
    K.ve(o["mono"], en_mono or (en_terreno and t > c["ahora"] - .3))
    for x_ in o["losas"] + o["nums"] + o["ondas"] + [o["curva"], o["l_recta"], o["l_recta2"]]:
        K.ve(x_, en_recta)
    K.ve(o["l_terreno"], en_terreno)
    K.ve(o["l_mono"], en_mono or t > c["ahora"])
    for r in ("r_17", "r_lineas", "r_1859", "r_cuenta", "r_ceros", "r_ondas"):
        K.ve(o[r], False)

    # ================= 1 · EL MONOLITO =================
    if en_mono:
        sube = 14 + 15 * t + 44 * K.out_expo(t / 1.2)                       # ya va subiendo en el cuadro 0
        lejos = K.in_out(K.tramo(t, c["ningun"] - .15, c["ningun"] + 1.5))
        y = Y_MONO - K.lerp(15, 150, lejos)
        z = K.lerp(sube, 46, lejos)
        K.toma(cam, (2.5 + resp[0] * .3, y, z), (0, Y_MONO, K.lerp(sube + 13, 150, lejos)), lente=K.lerp(26, 30, lejos))
        m["escaner"].default_value = -1
        m["luz_codigo"].default_value = K.lerp(1.9, .28, K.tramo(t, c["millones"] - .15, c["millones"] + .3)) + 1.4 * K.tramo(t, c["ningun"] - .1, c["ningun"] + .5)
        a = K.resorte(K.tramo(t, c["millones"], c["millones"] + .55))
        if t >= c["millones"] and lejos < .6:
            K.ve(o["r_17"], True); K.ve(o["r_lineas"], True)
            K.hud(cam, o["r_17"], -0.02, 0.19, 10, 1.52 * a)
            K.hud(cam, o["r_lineas"], -0.02, 0.095, 10, .62 * K.out_back(K.tramo(t, c["millones"] + .25, c["millones"] + .7)))

    # ================= 2 · LA RECTA Y LA ESCALERA =================
    if en_recta:
        final = t >= c["existe"] - .12
        tt = c["escalera"] + 99 if final else t
        esc = K.tramo(tt, c["escalera"] + .1, c["escalera"] + 2.4)          # 0 fila, 1 escalera
        gira = K.in_out(K.tramo(tt, c["1859"] - .3, c["escalera"] + 1.0))   # la cámara pasa de fila a perfil
        if final:
            esc, gira = 0.0, 0.0
        for i, n in enumerate(range(1, N + 1)):
            sub = K.out_back(K.tramo(esc, i / N * .7, i / N * .7 + .3), 1.2) if esc > 0 else 0
            h = .3 + PASO * PI[n] * sub
            salto = 0.0
            if n in PRIMOS:
                k = PRIMOS.index(n)
                ton = c["primos"][k] if k < 5 else c["avisar"] + .16 * (k - 5)
                if final:
                    ton = c["existe"] + .12 * k
                enc = K.tramo(t, ton, ton + .22)
                salto = .5 * math.sin(math.pi * K.clamp((t - ton) / .42)) * (1 - esc)
                K.pon_emision(m["primo"][n], 2.4 * K.out_cubic(enc) + (2.2 * (1 - K.tramo(t, ton, ton + .5)) if enc > 0 else 0))
                K.pon_emision(m["num_primo"][n], K.lerp(1.1, 0, enc))
                K.bsdf(m["num_primo"][n]).inputs["Base Color"].default_value = (0.01, 0.008, 0.004, 1)
            o["losas"][i].scale.z = h
            o["losas"][i].location.z = salto
            num = o["nums"][i]
            num.location = (X0 + n, 0, h + salto + .012)
            num.rotation_euler = (0, 0, K.lerp(-math.pi / 2, 0, K.in_out(K.tramo(gira, i / N * .5, i / N * .5 + .5))))
        # cámara: de mirar la fila a lo largo, a ver la escalera de perfil
        av = K.out_cubic(K.tramo(t, c["aqui"], c["1859"])) if not final else .3 + .05 * (t - c["existe"])
        p_fila = (X0 - 3.2 + 3.6 * av, -1.25 + resp[0] * .2, 3.1 + resp[1] * .2)
        q_fila = (X0 + 5.5 + 5 * av, 0.3, 0.2)
        p_perf = (X0 + 8.5 + resp[0] * .5, -38 + resp[1], 24 + resp[2])
        q_perf = (X0 + 17.0, 0, 14.5)
        K.toma(cam, K.mezcla3(p_fila, p_perf, gira), K.mezcla3(q_fila, q_perf, gira), lente=K.lerp(24, 33, gira))
        # la curva: base + ondas; el número de ondas crece cada vez más rápido
        Kf = 0.0
        if tt >= c["ondas"]:
            Kf = 1 + 99 * K.tramo(tt, c["ondas"] + .4, c["mientras"] + 3.6) ** 2.2 if tt > c["ondas"] + .4 else K.tramo(tt, c["ondas"], c["ondas"] + .4)
        visible = esc >= 1 and tt >= c["ondas"] - 1.3 and not final
        K.ve(o["curva"], visible)
        if visible:
            k0 = int(min(Kf, 99)); f = min(Kf, 100) - k0
            yv = (1 - f) * m["acum"][k0] + f * m["acum"][k0 + 1]
            pts = np.stack([X0 + m["x"], np.full(len(m["x"]), -1.05), .3 + PASO * yv], axis=1)
            K.pon_cinta(o["curva"], pts, K.out_cubic(K.tramo(tt, c["ondas"] - 1.3, c["ondas"] - .1)))
        for k, on in enumerate(o["ondas"]):
            ver = visible and tt >= c["ondas"] - .2
            K.ve(on, ver)
            if ver:
                ent = K.out_cubic(K.tramo(tt, c["ondas"] + .25 * k, c["ondas"] + .25 * k + .7))
                fase = D["ondas"][k]
                pts = np.stack([X0 + m["x"], -4.2 - 3.0 * k + 3.4 * fase * ent, np.full(len(m["x"]), .06)], axis=1)
                K.pon_cinta(on, pts, ent)
        K.pon_emision(m["onda_mat"], 3.0 * (1 - K.tramo(tt, c["mientras"] + 2.6, c["mientras"] + 3.6)))
        if c["1859"] <= t < c["1859"] + 2.6 and not final:
            K.ve(o["r_1859"], True)
            K.hud(cam, o["r_1859"], -0.02, 0.3, 10, 1.7 * K.resorte(K.tramo(t, c["1859"], c["1859"] + .5)) * (1 - K.tramo(t, c["1859"] + 2.2, c["1859"] + 2.6)))
        if visible and Kf >= 1 and tt < c["cada_onda"] - .1:
            K.ve(o["r_ondas"], True)
            n_on = int(round(Kf))
            o["r_ondas"].data.body = f"{n_on} ONDA" + ("" if n_on == 1 else "S")
            K.hud(cam, o["r_ondas"], -0.02, 0.33, 10, .8)

    # ================= 3 · EL TERRENO =================
    if en_terreno:
        # recorrido: lento sobre los primeros pozos, latigazo "hasta el infinito", freno al borde de lo revisado
        y1 = 4 + 2.1 * (t - c["cada_onda"])
        y = y1
        if t > c["infinito"]:
            y_inf = 4 + 2.1 * (c["infinito"] - c["cada_onda"])
            u = K.tramo(t, c["infinito"], c["pero"] + .6)
            y = y_inf + (Y_FIN - 95 - y_inf) * (u * u * (3 - 2 * u))
        y_fin = y
        sube = K.in_out(K.tramo(t, c["ahora"], c["ahora"] + 2.4))         # se levanta para ver el monolito
        cierre = K.in_out(K.tramo(t, c["extrano"], c["extrano"] + 2.5))
        alt = K.lerp(5.4, 15, sube)
        K.toma(cam, (1.9 + resp[0] * .25, y_fin - 9 + resp[1] * .2, alt + resp[2] * .15),
               (0, y_fin + K.lerp(9, 60, sube), K.lerp(-.9, 30 + 40 * cierre, sube)), lente=K.lerp(26, 30, sube))
        K.pon_cinta(o["linea"], m["linea_pts"], 0)
        dib = K.tramo(t, c["linea"] - .15, c["linea"] + 1.5)
        hasta = (y_fin + 60) / Y_FIN if t < c["ahora"] else K.lerp((y_fin + 60) / Y_FIN, 1, K.out_cubic(K.tramo(t, c["certificaron"], c["certificaron"] + 1.6)))
        K.pon_cinta(o["linea"], m["linea_pts"], K.clamp(hasta) * K.out_cubic(dib))
        # lo revisado: los pozos brillan hasta la frontera; más allá, oscuro. Al certificar, se enciende todo.
        front = y_fin + K.lerp(400, 74, K.tramo(t, c["compus"], c["pero"]))
        front = K.lerp(front, 5000, K.out_cubic(K.tramo(t, c["certificaron"], c["certificaron"] + 1.8)))
        m["frontera"].default_value = front
        m["fuerza_pozos"].default_value = 15 * K.lerp(1, .22, cierre)
        m["reja"].default_value = .3 * K.lerp(1, .5, cierre)
        K.pon_emision(m["linea_mat"], 9 * K.lerp(1, .5, cierre))
        # monolito: apagado hasta que entra Lean; el escáner sube revisando; al final queda mudo
        m["luz_codigo"].default_value = 1.9 * K.tramo(t, c["ahora"] + .4, c["lean"]) * K.lerp(1, .12, cierre)
        m["luz_revisado"].default_value = 2.2 * K.lerp(1, .1, cierre)
        m["escaner"].default_value = -1 if t < c["revisa"] else ALTO_MONO * 1.02 * K.tramo(t, c["revisa"], c["certificaron"] + .9) ** 1.4
        # la cuenta real de Platt y Trudgian: 12,363,153,437,138 ceros
        if c["compus"] - .1 <= t < c["ahora"] - .2:
            K.ve(o["r_cuenta"], True); K.ve(o["r_ceros"], True)
            u = K.tramo(t, c["compus"], c["ni_uno"] - .15)
            o["r_cuenta"].data.body = K.miles(12363153437138 * u ** 5)
            fuera = 1 - K.tramo(t, c["ahora"] - .6, c["ahora"] - .2)
            K.hud(cam, o["r_cuenta"], -0.02, 0.335, 10, .84 * fuera * (1 + .07 * (1 - K.tramo(t, c["ni_uno"], c["ni_uno"] + .35)) * (t >= c["ni_uno"])))
            K.hud(cam, o["r_ceros"], -0.02, 0.285, 10, .5 * fuera)
