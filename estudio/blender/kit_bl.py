"""Kit de Blender del motor `estudio/`. Se importa DENTRO de Blender (lo carga `corre.py`).

Misma idea que `remotion/src/kit.ts`: herramientas sueltas, no moldes. Una pieza es un `escena.py` con

    def monta(K):      construye el mundo una sola vez
    def cuadro(K, t):  deja el mundo como debe verse en el segundo t (función pura: mismo t, mismo cuadro)

No se usan keyframes ni fcurves: todo el movimiento sale de `cuadro(t)`, así cualquier cuadro se puede
renderizar suelto (hojas de contacto) y un render cortado se reanuda donde se quedó.
Probado en Blender 5.2 (EEVEE). Los nombres de la API cambian entre versiones: si algo truena aquí
tras actualizar Blender, es esto lo que hay que tocar, no las piezas.
"""
import json
import math
import re
import unicodedata
from pathlib import Path

import bpy
import numpy as np
from mathutils import Quaternion, Vector

ANCHO, ALTO = 1080, 1920
# Zona que TikTok tapa (medido sobre un video publicado): pie desde y≈1590 y riel derecho de 104 px.
SEGURO_ABAJO, SEGURO_DERECHA = 330 / 1920, 104 / 1080
FUENTES = Path(__file__).resolve().parents[2] / "autoedit" / "assets"

# Paleta sobria del canal: grafito y tinta, un acento cálido y uno frío. El contraste lo da el valor.
TINTA = (0.012, 0.015, 0.024)
GRAFITO = (0.045, 0.05, 0.06)
HUESO = (0.86, 0.84, 0.78)
AMBAR = (1.0, 0.56, 0.16)
HIELO = (0.45, 0.72, 1.0)


# ---------- curvas: nada se mueve lineal ----------
def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))


def lerp(a, b, u):
    return a + (b - a) * u


def tramo(t, t0, t1):
    """0 antes de t0, 1 después de t1."""
    return clamp((t - t0) / (t1 - t0)) if t1 > t0 else float(t >= t1)


def suave(u):
    u = clamp(u)
    return u * u * (3 - 2 * u)


def out_cubic(u):
    return 1 - (1 - clamp(u)) ** 3


def out_expo(u):
    u = clamp(u)
    return 1.0 if u >= 1 else 1 - 2 ** (-10 * u)


def in_out(u):
    u = clamp(u)
    return 4 * u ** 3 if u < .5 else 1 - (-2 * u + 2) ** 3 / 2


def out_back(u, s=1.70158):
    u = clamp(u) - 1
    return 1 + (s + 1) * u ** 3 + s * u ** 2


def resorte(u, rebote=4.5, freno=6.0):
    """Llega a 1 pasándose y asentándose: para lo que aparece."""
    u = clamp(u)
    return 1 - math.exp(-freno * u) * math.cos(rebote * math.pi * u) if u < 1 else 1.0


def anima(t, t0, dur, a, b, curva=out_cubic):
    return lerp(a, b, curva(tramo(t, t0, t0 + dur)))


def vaiven(t, periodo, amp=1.0, fase=0.0):
    """Movimiento lento con PERIODO PROPIO en segundos (nunca repartido en la duración de la escena)."""
    return amp * math.sin(2 * math.pi * t / periodo + fase)


def mezcla3(a, b, u):
    return tuple(lerp(x, y, u) for x, y in zip(a, b))


# ---------- tiempos de la voz ----------
def _n(s):
    s = unicodedata.normalize("NFD", s.lower())
    return re.sub(r"[^a-z0-9ñ]", "", "".join(c for c in s if unicodedata.category(c) != "Mn"))


class Tiempos:
    """T("frase").s / .e — igual que en `kit_sonido`: imagen y sonido leen el mismo reloj."""

    def __init__(self, W):
        self.W, self.N = W, [_n(w["w"]) for w in W]

    def __call__(self, frase, desde=0):
        q = [x for x in (_n(x) for x in frase.split()) if x]
        for i in range(desde, len(self.N) - len(q) + 1):
            if self.N[i:i + len(q)] == q:
                return type("Tramo", (), {"s": self.W[i]["s"], "e": self.W[i + len(q) - 1]["e"], "i": i})
        raise SystemExit(f"Frase que no está en el guion: {frase}")


def carga_tiempos(carpeta):
    d = json.loads((Path(carpeta) / "tiempos.json").read_text(encoding="utf-8"))
    return Tiempos(d["palabras"]), d["dur"], bool(d.get("provisional"))


# ---------- escena ----------
def nueva_escena(fps=30, muestras=32, fondo=TINTA, fuerza_fondo=1.0):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    r = sc.render
    r.resolution_x, r.resolution_y, r.fps = ANCHO, ALTO, fps
    r.engine = "BLENDER_EEVEE"
    r.image_settings.file_format = "PNG"
    r.image_settings.color_mode = "RGB"
    r.image_settings.compression = 10
    r.film_transparent = False
    e = sc.eevee
    e.taa_render_samples = muestras
    e.use_raytracing = True                    # reflejos de verdad en el suelo: lo que hace que se vea caro
    e.ray_tracing_options.resolution_scale = "2"
    e.use_shadows = True
    sc.view_settings.view_transform = "AgX"
    for look in ("AgX - Medium High Contrast", "Medium High Contrast"):
        try:
            sc.view_settings.look = look
            break
        except TypeError:
            pass
    w = bpy.data.worlds.new("mundo")
    w.use_nodes = True
    bg = w.node_tree.nodes["Background"]
    bg.inputs[0].default_value = (*fondo, 1)
    bg.inputs[1].default_value = fuerza_fondo
    sc.world = w
    return sc


def brillo(sc, umbral=1.0, fuerza=0.9, tam=0.55, vineta=0.0):
    """Bloom en el compositor (EEVEE ya no lo trae): lo que emite luz, sangra un poco."""
    g = bpy.data.node_groups.new("post", "CompositorNodeTree")
    g.interface.new_socket("Image", in_out="OUTPUT", socket_type="NodeSocketColor")
    capas = g.nodes.new("CompositorNodeRLayers")
    glare = g.nodes.new("CompositorNodeGlare")
    sal = g.nodes.new("NodeGroupOutput")
    glare.inputs["Type"].default_value = "Bloom"
    glare.inputs["Quality"].default_value = "High"
    glare.inputs["Threshold"].default_value = umbral
    glare.inputs["Strength"].default_value = fuerza
    glare.inputs["Size"].default_value = tam
    g.links.new(capas.outputs["Image"], glare.inputs["Image"])
    ultimo = glare.outputs["Image"]
    if vineta:
        elipse = g.nodes.new("CompositorNodeEllipseMask")
        elipse.inputs["Size"].default_value = (1.25, 1.1) if "Size" in elipse.inputs else elipse.inputs[0].default_value
        blur = g.nodes.new("CompositorNodeBlur")
        blur.inputs["Size"].default_value = (300, 300)
        mix = g.nodes.new("CompositorNodeMixRGB") if hasattr(bpy.types, "CompositorNodeMixRGB") else None
        if mix:
            mix.blend_type = "MULTIPLY"
            mix.inputs[0].default_value = vineta
            g.links.new(elipse.outputs[0], blur.inputs["Image"])
            g.links.new(ultimo, mix.inputs[1])
            g.links.new(blur.outputs["Image"], mix.inputs[2])
            ultimo = mix.outputs[0]
    g.links.new(ultimo, sal.inputs[0])
    sc.compositing_node_group = g
    sc.render.use_compositing = True
    return glare


def material(nombre, color=GRAFITO, metal=0.0, rug=0.4, emision=0.0, color_emision=None, alfa=1.0):
    m = bpy.data.materials.new(nombre)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Metallic"].default_value = metal
    b.inputs["Roughness"].default_value = rug
    b.inputs["Emission Color"].default_value = (*(color_emision or color), 1)
    b.inputs["Emission Strength"].default_value = emision
    b.inputs["Alpha"].default_value = alfa
    if alfa < 1:
        m.surface_render_method = "BLENDED"
    return m


def bsdf(m):
    return m.node_tree.nodes["Principled BSDF"]


def pon_emision(m, fuerza, color=None):
    b = bsdf(m)
    b.inputs["Emission Strength"].default_value = fuerza
    if color:
        b.inputs["Emission Color"].default_value = (*color, 1)


COL = None             # decorado en construcción: todo lo que se crea cae aquí (ver `decorado`)


def enlaza(o, coleccion=None):
    (coleccion or COL or bpy.context.scene.collection).objects.link(o)
    return o


def decorado(nombre):
    """Abre un decorado (colección). Lo que se construya después queda dentro, y con `ve_decorado` se apaga entero:
    un decorado apagado no se dibuja ni cuesta (ni sus luces ni su niebla)."""
    global COL
    COL = bpy.data.collections.new(nombre)
    bpy.context.scene.collection.children.link(COL)
    return COL


def ve_decorado(col, visible):
    if col.hide_render == visible:
        col.hide_render = not visible
        col.hide_viewport = not visible


def malla(nombre, verts, caras, mat=None, liso=True):
    me = bpy.data.meshes.new(nombre)
    verts = np.asarray(verts, np.float32)
    caras = np.asarray(caras, np.int32)
    me.vertices.add(len(verts))
    me.vertices.foreach_set("co", verts.ravel())
    n = caras.shape[1]
    me.loops.add(caras.size)
    me.loops.foreach_set("vertex_index", caras.ravel())
    me.polygons.add(len(caras))
    me.polygons.foreach_set("loop_start", np.arange(0, caras.size, n, dtype=np.int32))
    me.polygons.foreach_set("loop_total", np.full(len(caras), n, np.int32))
    if liso:
        me.polygons.foreach_set("use_smooth", np.ones(len(caras), bool))
    me.update()
    me.validate()
    o = enlaza(bpy.data.objects.new(nombre, me))
    if mat:
        me.materials.append(mat)
    return o


def rejilla(nombre, X, Y, Z, mat=None):
    """Superficie z = f(x, y) a partir de tres matrices [filas, columnas]."""
    f, c = Z.shape
    v = np.stack([X, Y, Z], axis=-1).reshape(-1, 3)
    i = np.arange((f - 1) * c).reshape(f - 1, c)[:, :-1].ravel()
    caras = np.stack([i, i + 1, i + c + 1, i + c], axis=1)
    return malla(nombre, v, caras, mat)


def caja(nombre, tam=(1, 1, 1), mat=None, origen_abajo=True, bisel=0.0):
    """Caja con el origen en la base: escalar z la hace crecer desde el suelo."""
    x, y, z = tam[0] / 2, tam[1] / 2, tam[2]
    z0 = 0 if origen_abajo else -z / 2
    z1 = z if origen_abajo else z / 2
    v = [(-x, -y, z0), (x, -y, z0), (x, y, z0), (-x, y, z0), (-x, -y, z1), (x, -y, z1), (x, y, z1), (-x, y, z1)]
    c = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    o = malla(nombre, v, c, mat, liso=False)
    if bisel:
        b = o.modifiers.new("bisel", "BEVEL")
        b.width, b.segments = bisel, 3
    return o


def plano(nombre, tam, mat=None, z=0.0):
    s = tam / 2
    return malla(nombre, [(-s, -s, z), (s, -s, z), (s, s, z), (-s, s, z)], [(0, 1, 2, 3)], mat, liso=False)


def esfera(nombre, radio, mat=None, seg=24):
    v, c = [], []
    for i in range(seg // 2 + 1):
        a = math.pi * i / (seg // 2)
        for j in range(seg):
            b = 2 * math.pi * j / seg
            v.append((radio * math.sin(a) * math.cos(b), radio * math.sin(a) * math.sin(b), radio * math.cos(a)))
    for i in range(seg // 2):
        for j in range(seg):
            a, b = i * seg + j, i * seg + (j + 1) % seg
            c.append((a, a + seg, b + seg, b))
    return malla(nombre, v, c, mat)


def cinta(nombre, n, grosor=0.05, mat=None):
    """Línea 3D de n puntos (tubo). Se mueve cada cuadro con `pon_cinta`."""
    cu = bpy.data.curves.new(nombre, "CURVE")
    cu.dimensions = "3D"
    cu.bevel_depth, cu.bevel_resolution = grosor, 3
    cu.use_fill_caps = True
    sp = cu.splines.new("POLY")
    sp.points.add(n - 1)
    o = enlaza(bpy.data.objects.new(nombre, cu))
    if mat:
        cu.materials.append(mat)
    return o


def pon_cinta(o, puntos, hasta=1.0):
    """puntos [n, 3]. `hasta` < 1 la deja a medio dibujar (bevel_factor_end)."""
    p = np.asarray(puntos, np.float32)
    co = np.ones((len(p), 4), np.float32)
    co[:, :3] = p
    o.data.splines[0].points.foreach_set("co", co.ravel())
    o.data.bevel_factor_end = clamp(hasta)
    o.data.update_tag()


_fuentes = {}


def fuente(nombre="Anton-Regular.ttf"):
    if nombre not in _fuentes:
        _fuentes[nombre] = bpy.data.fonts.load(str(FUENTES / nombre))
    return _fuentes[nombre]


def texto(nombre, cuerpo, tam=1.0, mat=None, fuente_="Anton-Regular.ttf", ax="CENTER", ay="CENTER", grosor=0.0, interletra=1.0):
    cu = bpy.data.curves.new(nombre, "FONT")
    cu.body, cu.size, cu.font = cuerpo, tam, fuente(fuente_)
    cu.align_x, cu.align_y = ax, ay
    cu.extrude = grosor
    cu.space_character = interletra
    o = enlaza(bpy.data.objects.new(nombre, cu))
    if mat:
        cu.materials.append(mat)
    return o


def luz(nombre, tipo="AREA", pos=(0, 0, 5), energia=500, color=(1, 1, 1), tam=4.0, mira_a=None, sombra=True):
    d = bpy.data.lights.new(nombre, tipo)
    d.energy, d.color = energia, color
    d.use_shadow = sombra
    if tipo == "AREA":
        d.size = tam
    elif tipo in ("POINT", "SPOT"):
        d.shadow_soft_size = tam
    o = enlaza(bpy.data.objects.new(nombre, d))
    o.location = pos
    if mira_a is not None:
        apunta(o, mira_a)
    return o


def camara(sc, lente=35):
    d = bpy.data.cameras.new("cam")
    d.lens = lente
    d.clip_start, d.clip_end = 0.05, 3000
    o = enlaza(bpy.data.objects.new("cam", d))
    o.rotation_mode = "QUATERNION"
    sc.camera = o
    return o


def apunta(o, objetivo, giro=0.0):
    """Orienta un objeto (cámara o luz) para que mire a `objetivo`. `giro` inclina el horizonte (radianes)."""
    q = (Vector(objetivo) - o.location).to_track_quat("-Z", "Y") @ Quaternion((0, 0, 1), giro)
    if o.rotation_mode == "QUATERNION":
        o.rotation_quaternion = q
    else:
        o.rotation_euler = q.to_euler()


def toma(cam, pos, objetivo, lente=None, giro=0.0):
    cam.location = pos
    apunta(cam, objetivo, giro)
    if lente:
        cam.data.lens = lente


def hud(cam, o, x=0.0, y=0.0, dist=10.0, escala=1.0):
    """Cuelga un objeto de la cámara, como rótulo. x, y en fracción del cuadro (-0.5..0.5, y hacia arriba)."""
    o.parent = cam
    # El sensor de 36 mm se ajusta al lado LARGO del cuadro, que en 9:16 es el vertical.
    alto = 2 * dist * (18 / cam.data.lens)
    ancho = alto * ANCHO / ALTO
    o.location = (x * ancho, y * alto, -dist)
    o.scale = (escala,) * 3
    return o


def ve(o, visible):
    """Lo que no sale en el plano no se renderiza (ni cuesta)."""
    if o.hide_render == visible:
        o.hide_render = not visible
        o.hide_viewport = not visible


def miles(n):
    return f"{int(n):,}"


# =====================================================================================================
# CINE: materiales fotográficos, piezas de superficie dura, niebla y luz. (22-nov-2026)
# José rechazó la gráfica minimalista: el nivel que pide sale de detalle real (biseles, juntas, tornillos),
# materiales PBR de foto (Poly Haven, CC0), niebla volumétrica, contraluz y foco corto.
# =====================================================================================================
ASSETS = None          # lo pone corre.py: carpeta de assets en disco de Windows


def nodo(nt, tipo, **k):
    n = nt.nodes.new(tipo)
    for a, v in k.items():
        setattr(n, a, v)
    return n


def mat_ph(nombre, ident, escala=1.0, tinte=(1, 1, 1), rug=1.0, rug_mas=0.0, metal=None, relieve=1.0, charcos=0.0, suciedad=0.0):
    """Material PBR de Poly Haven proyectado en caja (sin UV): sirve para cualquier pieza hecha por código.
    `charcos` moja el suelo por manchas; `suciedad` oscurece por manchas grandes."""
    d = ASSETS / "polyhaven" / ident
    m = bpy.data.materials.new(nombre)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    co = nodo(nt, "ShaderNodeTexCoord")
    mp = nodo(nt, "ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (escala,) * 3
    nt.links.new(co.outputs["Object"], mp.inputs["Vector"])

    def img(archivo, color=False):
        f = d / f"{archivo}.jpg"
        if not f.exists():
            return None
        t = nodo(nt, "ShaderNodeTexImage", projection="BOX")
        t.projection_blend = 0.25
        t.image = bpy.data.images.load(str(f), check_existing=True)
        if not color:
            t.image.colorspace_settings.name = "Non-Color"
        nt.links.new(mp.outputs[0], t.inputs["Vector"])
        return t.outputs["Color"]

    col = img("diff", True)
    mz = nodo(nt, "ShaderNodeMix", data_type="RGBA", blend_type="MULTIPLY")
    mz.inputs[0].default_value = 1
    nt.links.new(col, mz.inputs[6])
    mz.inputs[7].default_value = (*tinte, 1)
    color = mz.outputs[2]
    manchas = None
    if charcos or suciedad:
        ru = nodo(nt, "ShaderNodeTexNoise")
        ru.inputs["Scale"].default_value = 0.22
        ru.inputs["Detail"].default_value = 6
        ru.inputs["Roughness"].default_value = 0.62
        nt.links.new(co.outputs["Object"], ru.inputs["Vector"])
        rm = nodo(nt, "ShaderNodeValToRGB")
        rm.color_ramp.elements[0].position, rm.color_ramp.elements[1].position = 0.47, 0.6
        nt.links.new(ru.outputs["Fac"], rm.inputs[0])
        manchas = rm.outputs[0]
    if suciedad:
        ms = nodo(nt, "ShaderNodeMix", data_type="RGBA", blend_type="MULTIPLY")
        nt.links.new(manchas, ms.inputs[0])
        nt.links.new(color, ms.inputs[6])
        ms.inputs[7].default_value = (1 - suciedad, 1 - suciedad, 1 - suciedad * .9, 1)
        color = ms.outputs[2]
    nt.links.new(color, b.inputs["Base Color"])
    r = img("rough")
    if r:
        ma = nodo(nt, "ShaderNodeMath", operation="MULTIPLY_ADD")
        nt.links.new(r, ma.inputs[0])
        ma.inputs[1].default_value, ma.inputs[2].default_value = rug, rug_mas
        sal = ma.outputs[0]
        if charcos:
            mc = nodo(nt, "ShaderNodeMix")
            nt.links.new(nodo_mul(nt, manchas, charcos), mc.inputs[0])
            nt.links.new(sal, mc.inputs[2])
            mc.inputs[3].default_value = 0.03
            sal = mc.outputs[0]
        nt.links.new(sal, b.inputs["Roughness"])
    me = img("metal")
    if metal is not None:
        b.inputs["Metallic"].default_value = metal
    elif me:
        nt.links.new(me, b.inputs["Metallic"])
    n = img("nor")
    if n:
        nm = nodo(nt, "ShaderNodeNormalMap")
        nm.inputs["Strength"].default_value = relieve
        nt.links.new(n, nm.inputs["Color"])
        if charcos:                                   # el agua es lisa: en el charco se apaga el relieve
            inv = nodo(nt, "ShaderNodeMath", operation="SUBTRACT")
            inv.inputs[0].default_value = 1
            nt.links.new(nodo_mul(nt, manchas, charcos), inv.inputs[1])
            nt.links.new(nodo_mul(nt, inv.outputs[0], relieve), nm.inputs["Strength"])
        nt.links.new(nm.outputs[0], b.inputs["Normal"])
    return m


def nodo_mul(nt, a, b):
    n = nodo(nt, "ShaderNodeMath", operation="MULTIPLY")
    for i, v in enumerate((a, b)):
        if isinstance(v, (int, float)):
            n.inputs[i].default_value = v
        else:
            nt.links.new(v, n.inputs[i])
    return n.outputs[0]


def pintura(nombre, color, rug=0.38, mugre=0.45, metal=0.0, escala=1.0):
    """Pintura industrial usada: manchas de mugre, brillo irregular y micro-relieve. Procedural, sin texturas."""
    m = bpy.data.materials.new(nombre)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    co = nodo(nt, "ShaderNodeTexCoord")
    g = nodo(nt, "ShaderNodeTexNoise")
    g.inputs["Scale"].default_value, g.inputs["Detail"].default_value, g.inputs["Roughness"].default_value = 3.2 * escala, 9, 0.68
    f = nodo(nt, "ShaderNodeTexNoise")
    f.inputs["Scale"].default_value, f.inputs["Detail"].default_value, f.inputs["Roughness"].default_value = 60 * escala, 6, 0.6
    ray = nodo(nt, "ShaderNodeTexNoise")                       # rayones: ruido muy estirado
    ray.inputs["Scale"].default_value, ray.inputs["Detail"].default_value = 14 * escala, 4
    mp = nodo(nt, "ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (1, 1, 28)
    mp.inputs["Rotation"].default_value = (0.5, 0.3, 0.8)
    nt.links.new(co.outputs["Object"], mp.inputs["Vector"])
    nt.links.new(mp.outputs[0], ray.inputs["Vector"])
    for t in (g, f):
        nt.links.new(co.outputs["Object"], t.inputs["Vector"])
    rm = nodo(nt, "ShaderNodeValToRGB")
    rm.color_ramp.elements[0].position, rm.color_ramp.elements[1].position = 0.48, 0.74
    nt.links.new(g.outputs["Fac"], rm.inputs[0])
    mz = nodo(nt, "ShaderNodeMix", data_type="RGBA")
    nt.links.new(nodo_mul(nt, rm.outputs[0], mugre), mz.inputs[0])
    mz.inputs[6].default_value = (*color, 1)
    mz.inputs[7].default_value = (color[0] * .16, color[1] * .13, color[2] * .1, 1)
    nt.links.new(mz.outputs[2], b.inputs["Base Color"])
    rr = nodo(nt, "ShaderNodeMapRange")
    rr.inputs[3].default_value, rr.inputs[4].default_value = rug - .14, rug + .3
    nt.links.new(g.outputs["Fac"], rr.inputs[0])
    nt.links.new(rr.outputs[0], b.inputs["Roughness"])
    b.inputs["Metallic"].default_value = metal
    bu = nodo(nt, "ShaderNodeBump")
    bu.inputs["Strength"].default_value, bu.inputs["Distance"].default_value = 0.12, 0.002
    nt.links.new(f.outputs["Fac"], bu.inputs["Height"])
    b2 = nodo(nt, "ShaderNodeBump")
    b2.inputs["Strength"].default_value, b2.inputs["Distance"].default_value = 0.18, 0.001
    rr2 = nodo(nt, "ShaderNodeValToRGB")
    rr2.color_ramp.elements[0].position, rr2.color_ramp.elements[1].position = 0.62, 0.66
    nt.links.new(ray.outputs["Fac"], rr2.inputs[0])
    nt.links.new(rr2.outputs[0], b2.inputs["Height"])
    nt.links.new(bu.outputs[0], b2.inputs["Normal"])
    nt.links.new(b2.outputs[0], b.inputs["Normal"])
    return m


def _acaba(o, mat=None, bisel=0.0, seg=3, liso=True, angulo=42):
    """Remate de toda pieza dura: caras lisas con aristas vivas, bisel que atrapa la luz y material."""
    me = o.data
    if liso:
        me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
        try:
            me.set_sharp_from_angle(angle=math.radians(angulo))
        except Exception:
            pass
    if bisel:
        b = o.modifiers.new("bisel", "BEVEL")
        b.width, b.segments, b.limit_method = bisel, seg, "ANGLE"
        b.angle_limit = math.radians(35)
    if mat:
        me.materials.append(mat)
    return o


def cilindro(nombre, r, h, mat=None, eje="Z", seg=48, bisel=0.0, pos=(0, 0, 0), r2=None):
    """Cilindro (o cono truncado con r2) centrado, a lo largo de `eje`."""
    v, c = [], []
    for k, (z, rr) in enumerate(((-h / 2, r), (h / 2, r if r2 is None else r2))):
        for j in range(seg):
            a = 2 * math.pi * j / seg
            v.append((rr * math.cos(a), rr * math.sin(a), z))
    for j in range(seg):
        c.append((j, (j + 1) % seg, seg + (j + 1) % seg, seg + j))
    me = bpy.data.meshes.new(nombre)
    me.from_pydata(v, [], c + [tuple(range(seg - 1, -1, -1)), tuple(range(seg, 2 * seg))])
    me.update()
    o = enlaza(bpy.data.objects.new(nombre, me))
    o.rotation_euler = {"Z": (0, 0, 0), "X": (0, math.pi / 2, 0), "Y": (math.pi / 2, 0, 0)}[eje]
    o.location = pos
    return _acaba(o, mat, bisel)


def bloque(nombre, tam, mat=None, bisel=0.0, pos=(0, 0, 0), centro=True, seg=3):
    """Caja con bisel real. `centro` False la apoya en su base."""
    x, y, z = tam[0] / 2, tam[1] / 2, tam[2] / 2
    z0, z1 = (-z, z) if centro else (0, tam[2])
    v = [(-x, -y, z0), (x, -y, z0), (x, y, z0), (-x, y, z0), (-x, -y, z1), (x, -y, z1), (x, y, z1), (-x, y, z1)]
    c = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    me = bpy.data.meshes.new(nombre)
    me.from_pydata(v, [], c)
    me.update()
    o = enlaza(bpy.data.objects.new(nombre, me))
    o.location = pos
    return _acaba(o, mat, bisel, seg, liso=False)


def toro(nombre, R, r, mat=None, pos=(0, 0, 0), eje="Z", seg=40, seg2=12):
    v, c = [], []
    for i in range(seg):
        a = 2 * math.pi * i / seg
        for j in range(seg2):
            b = 2 * math.pi * j / seg2
            v.append(((R + r * math.cos(b)) * math.cos(a), (R + r * math.cos(b)) * math.sin(a), r * math.sin(b)))
    for i in range(seg):
        for j in range(seg2):
            a, b_ = i * seg2 + j, i * seg2 + (j + 1) % seg2
            a2, b2 = ((i + 1) % seg) * seg2 + j, ((i + 1) % seg) * seg2 + (j + 1) % seg2
            c.append((a, a2, b2, b_))
    me = bpy.data.meshes.new(nombre)
    me.from_pydata(v, [], c)
    me.update()
    o = enlaza(bpy.data.objects.new(nombre, me))
    o.rotation_euler = {"Z": (0, 0, 0), "X": (0, math.pi / 2, 0), "Y": (math.pi / 2, 0, 0)}[eje]
    o.location = pos
    return _acaba(o, mat)


def cable(nombre, puntos, grosor=0.01, mat=None):
    """Manguera o cable que pasa por `puntos` (curva suave)."""
    cu = bpy.data.curves.new(nombre, "CURVE")
    cu.dimensions = "3D"
    cu.bevel_depth, cu.bevel_resolution = grosor, 4
    cu.use_fill_caps = True
    sp = cu.splines.new("NURBS")
    sp.points.add(len(puntos) - 1)
    for p, q in zip(sp.points, puntos):
        p.co = (*q, 1)
    sp.use_endpoint_u = True
    sp.order_u = 3
    cu.resolution_u = 10
    o = enlaza(bpy.data.objects.new(nombre, cu))
    if mat:
        cu.materials.append(mat)
    return o


def vacio(nombre, pos=(0, 0, 0), padre=None):
    o = enlaza(bpy.data.objects.new(nombre, None))
    o.empty_display_size = 0.1
    o.location = pos
    if padre:
        o.parent = padre
    return o


def cuelga(padre, *hijos):
    """Emparenta conservando la posición local que ya traen (se construye en coordenadas del padre)."""
    for h in hijos:
        h.parent = padre
    return padre


def niebla(nombre, centro, tam, densidad=0.03, color=(0.7, 0.85, 0.95), anisotropia=0.4):
    o = bloque(nombre, tam, None, pos=centro)
    m = bpy.data.materials.new(nombre)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    v = nodo(nt, "ShaderNodeVolumePrincipled")
    v.inputs["Density"].default_value = densidad
    v.inputs["Anisotropy"].default_value = anisotropia
    v.inputs["Color"].default_value = (*color, 1)
    s = nodo(nt, "ShaderNodeOutputMaterial")
    nt.links.new(v.outputs[0], s.inputs["Volume"])
    o.data.materials.append(m)
    return o, v


def foco(nombre, pos, mira_a, energia=2000, color=(1, 1, 1), cono=60, suave=0.35, radio=0.08):
    d = bpy.data.lights.new(nombre, "SPOT")
    d.energy, d.color, d.spot_size, d.spot_blend, d.shadow_soft_size = energia, color, math.radians(cono), suave, radio
    o = enlaza(bpy.data.objects.new(nombre, d))
    o.location = pos
    apunta(o, mira_a)
    return o


def cine(sc, muestras=64, niebla_hasta=140.0):
    """Ajustes de EEVEE para plano de cine: niebla fina, sombras suaves, reflejos trazados."""
    e = sc.eevee
    e.taa_render_samples = muestras
    e.use_raytracing = True
    e.ray_tracing_options.resolution_scale = "1"
    e.use_shadows = True
    e.shadow_ray_count, e.shadow_step_count = 3, 8
    for tam in ("2048", "1024"):               # con 512 (lo de fábrica) el render avisaba "Shadow buffer full (2053 / 2048)"
        try:
            e.shadow_pool_size = tam
            break
        except TypeError:
            pass
    e.volumetric_tile_size = "4"
    e.volumetric_samples = 128
    e.volumetric_end = niebla_hasta
    e.use_volumetric_shadows = True
    e.volumetric_shadow_samples = 24
    e.use_fast_gi = True
    e.fast_gi_distance = 6
    return e


def foco_camara(cam, distancia, f=2.0):
    cam.data.dof.use_dof = True
    cam.data.dof.focus_distance = distancia
    cam.data.dof.aperture_fstop = f
    cam.data.dof.aperture_blades = 7
