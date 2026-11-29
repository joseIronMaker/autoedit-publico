"""f03 · El examen. Si nadie lee el código, hay que esconderle el examen al que lo escribe.

Geografía (la banda corre hacia +Y): brazo ESCRIBE (y 12) · compuerta PRUEBA con torreta (y 14.2) · MURO (y 19.2)
cajón de acero ESCENARIOS + banco (y 22) · ciudad de utilería SLACK / JIRA / OKTA / GOOGLE DOCS (y 28-37)
medidor de aguja SATISFACCIÓN con un brazo idéntico que califica (y 40-41).

Planos: A la caja pasa en verde y está vacía · B el brazo tapa cascarones · C ¿funcionó? sí, sí, sí · D `return true`
E fila de cascarones aprobados (StrongDM) · F el brazo le cambia la luz a la compuerta · G dos bancos se apagan (las dos
reglas) · H la banda entra al muro · I-J el cajón y una historia completa · K grúa: el brazo no alcanza · L se cierra
M la ciudad de mentira (frente, detrás, cuatro nombres, miles por hora) · N pasó / no pasó · O la aguja
P Kahana: el mismo brazo escribe y decide · Q el cajón cerrado y una lámpara que se prende.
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
N_SH, ESP = 6, 2.2
GY, WY = 14.2, 19.2                       # compuerta y muro
CX, CY = -2.3, 22.3                       # cajón
BX, BY = -3.78, 22.5                      # banco junto al cajón
FAC = (("SLACK", -1, 28.0, 4.3, (.2, .3, .32)), ("JIRA", 1, 31.0, 4.6, (.36, .22, .16)),
       ("OKTA", -1, 34.0, 4.9, (.3, .3, .34)), ("GOOGLE DOCS", 1, 37.0, 5.2, (.38, .32, .18)))
FX, FA = 2.35, math.radians(50)
JY, MY = 39.8, 41.0                       # brazo que califica y medidor
VERDICTO = (1, 1, 0, 1, 1, 1, 0, 1, 1, 0)
T_JUEZ, V_JUEZ, ESP_J = 64.9, 2.0, 2.0
SH, GANT, FACH, PUL, DOTS = [], {}, [], [], []
MONO = r"C:\Windows\Fonts\consolab.ttf"


# ------------------------------------------------------------------------------------------ construcción
def _cascaron(K, i):
    """Una caja como las de la serie, pero hueca y con tapa de bisagra: adentro solo hay una etiqueta."""
    R = K.vacio(f"sh{i}")
    led = W.luz_mat(K, f"sh_led{i}", W.FRIO, 2.5)
    p = [K.bloque(f"sh_p{i}", (.62, .62, .03), m["caja"], bisel=.01, pos=(0, 0, .015))]
    for s in (-1, 1):
        p += [K.bloque(f"sh_a{i}{s}", (.62, .03, .41), m["caja"], bisel=.008, pos=(0, s * .295, .235)),
              K.bloque(f"sh_b{i}{s}", (.03, .56, .41), m["caja"], bisel=.008, pos=(s * .295, 0, .235)),
              K.bloque(f"sh_fa{i}{s}", (.65, .014, .05), m["amarillo"], bisel=.004, pos=(0, s * .318, .3)),
              K.bloque(f"sh_fb{i}{s}", (.014, .65, .05), m["amarillo"], bisel=.004, pos=(s * .318, 0, .3)),
              K.cilindro(f"sh_as{i}{s}", .014, .26, m["acero"], eje="Y", pos=(s * .338, 0, .2), seg=8)]
    p += [K.bloque(f"sh_n{i}", (.3, .012, .16), m["negro"], bisel=.004, pos=(0, -.316, .14)),
          K.bloque(f"sh_n2{i}", (.012, .3, .16), m["negro"], bisel=.004, pos=(-.316, 0, .14)),
          K.bloque(f"sh_l{i}", (.2, .016, .03), led, pos=(0, -.32, .14)),
          K.bloque(f"sh_l2{i}", (.016, .2, .03), led, pos=(-.32, 0, .14))]
    K.cuelga(R, *p)
    H = K.vacio(f"sh_bis{i}", (0, .31, .445), R)
    tapa = [K.bloque(f"sh_t{i}", (.65, .65, .035), m["caja"], bisel=.012, pos=(0, -.325, .0175)),
            K.bloque(f"sh_tn{i}", (.5, .5, .03), m["negro"], bisel=.01, pos=(0, -.31, .045)),
            K.bloque(f"sh_tl{i}", (.36, .07, .02), led, bisel=.006, pos=(0, -.43, .066)),
            K.cilindro(f"sh_bz{i}", .018, .5, m["acero"], eje="X", pos=(0, 0, 0), seg=10)]
    K.cuelga(H, *tapa)
    papel = K.bloque(f"sh_et{i}", (.56, .2, .006), m["negro"], bisel=.002, pos=(0, -.02, .034))
    txt = K.texto(f"sh_tx{i}", "return true", .088, m["tag"], fuente_=MONO)
    txt.location = (0, -.02, .0385)
    luz = K.luz(f"sh_luz{i}", "POINT", (0, -.05, .3), 0, (.8, 1.0, .85), .05, sombra=False)
    K.cuelga(R, papel, txt, luz)
    SH.append({"raiz": R, "bis": H, "led": led, "partes": p + tapa, "papel": papel, "txt": txt, "luz": luz})


def _sh(K, i, y=None, ang=0.0, col=W.FRIO, fz=2.5, etiqueta=False, luz=0.0):
    """Coloca el cascarón i en la banda (y = None lo esconde). ang = grados de tapa abierta."""
    s = SH[i]
    vis = y is not None
    for h in s["partes"]:
        K.ve(h, vis)
    K.ve(s["papel"], vis and etiqueta)
    K.ve(s["txt"], vis and etiqueta and m["tag_e"] > .02)
    K.ve(s["luz"], vis and luz > .01)
    if not vis:
        return
    s["raiz"].location = (0, y, Z)
    s["bis"].rotation_euler = (-math.radians(ang), 0, 0)
    s["luz"].data.energy = luz
    K.pon_emision(s["led"], fz, col)


def _compuerta(K):
    for s in (-1, 1):
        K.bloque(f"g_p{s}", (.12, .12, 2.35), m["acero"], bisel=.015, pos=(s * .86, GY, 0), centro=False)
        K.bloque(f"g_z{s}", (.3, .3, .04), m["negro"], bisel=.008, pos=(s * .86, GY, .02))
        K.bloque(f"g_f{s}", (.16, .14, .5), m["amarillo"], bisel=.012, pos=(s * .86, GY, .5))
    K.bloque("g_panel", (1.84, .1, .44), m["negro"], bisel=.02, pos=(0, GY, 2.1))
    K.bloque("g_marco", (1.9, .06, .5), m["acero"], bisel=.012, pos=(0, GY + .04, 2.1))
    m["g_txt"] = W.luz_mat(K, "g_txt", W.FRIO, 2.2)
    tx = K.texto("g_t", "PRUEBA", .3, m["g_txt"], grosor=.005, interletra=1.15)
    tx.rotation_euler, tx.location = (math.pi / 2, 0, 0), (0, GY - .06, 2.09)
    m["g_barra"] = W.luz_mat(K, "g_barra", W.FRIO, 1.0)
    K.bloque("g_barra", (1.6, .04, .04), m["g_barra"], bisel=.008, pos=(0, GY, 1.8))
    # la torreta: se ve desde cualquier lado
    m["g_lente"] = W.luz_mat(K, "g_lente", W.AMBAR, 3)
    K.cilindro("g_tb", .13, .08, m["negro"], pos=(.86, GY, 2.39), seg=24, bisel=.01)
    K.cilindro("g_lente", .1, .2, m["g_lente"], pos=(.86, GY, 2.53), seg=24)
    K.cilindro("g_tc", .12, .04, m["negro"], pos=(.86, GY, 2.65), seg=24, bisel=.01)
    o["g_luz"] = K.luz("g_luz", "POINT", (.86, GY - .25, 2.5), 0, W.AMBAR, .12, sombra=False)


def _puerta(K, col, fz, barra=.6):
    K.pon_emision(m["g_lente"], fz, col)
    o["g_luz"].data.color, o["g_luz"].data.energy = col, 16 * fz
    K.pon_emision(m["g_barra"], .3 + 5 * barra, W.FRIO)


def _muro(K):
    a = 9.0 - .9
    for s in (-1, 1):
        K.bloque(f"mu{s}", (a, .35, 3.6), m["muro"], pos=(s * (.9 + a / 2), WY, 0), centro=False)
        K.bloque(f"mu_j{s}", (.14, .45, 2.2), m["amarillo"], bisel=.015, pos=(s * .9, WY, 0), centro=False)
        for k in range(4):
            K.bloque(f"mu_c{s}{k}", (.3, .5, 3.6), m["pilar2"], bisel=.02, pos=(s * (2.4 + 2.0 * k), WY, 0), centro=False)
    K.bloque("mu_d", (1.8, .35, 1.5), m["muro"], pos=(0, WY, 2.1), centro=False)
    K.bloque("mu_dj", (1.94, .45, .14), m["amarillo"], bisel=.015, pos=(0, WY, 2.14))
    K.bloque("mu_tapa", (18.2, .5, .16), m["viga"], bisel=.02, pos=(0, WY, 3.66))


def _cajon(K):
    m["cajon"] = K.pintura("cajon", (.1, .15, .15), rug=.34, mugre=.4, metal=.85)
    K.bloque("cj_c", (.95, .8, 1.25), m["cajon"], bisel=.02, pos=(CX, CY, 0), centro=False)
    K.bloque("cj_tapa", (1.0, .85, .04), m["acero"], bisel=.012, pos=(CX, CY, 1.27))
    K.bloque("cj_zoc", (.99, .84, .08), m["negro"], bisel=.01, pos=(CX, CY, .04))
    for z in (.27, .62):
        K.bloque(f"cj_f{z}", (.86, .03, .31), m["acero"], bisel=.012, pos=(CX, CY - .405, z))
        K.cilindro(f"cj_j{z}", .014, .34, m["negro"], eje="X", pos=(CX, CY - .44, z + .06), seg=10)
    D = o["gaveta"] = K.vacio("gaveta", (CX, CY - .405, 1.01))
    m["cj_txt"] = W.luz_mat(K, "cj_txt", W.CALIDA, 1.4)
    tx = K.texto("cj_t", "ESCENARIOS", .095, m["cj_txt"], grosor=.003, interletra=1.12)
    tx.rotation_euler, tx.location = (math.pi / 2, 0, 0), (0, -.034, .06)
    o["chapa"] = K.cilindro("cj_chapa", .032, .03, m["blanco"], eje="Y", pos=(.33, -.03, -.09), seg=20, bisel=.004)
    ran = K.bloque("cj_ran", (.008, .012, .04), m["negro"], pos=(0, -.012, 0))
    Kc = o["chapa_g"] = K.vacio("chapa_g", (.33, -.03, -.09), D)
    ran.parent = Kc
    p = [K.bloque("cj_gf", (.86, .035, .4), m["acero"], bisel=.014, pos=(0, 0, 0)),
         K.bloque("cj_pl", (.62, .008, .15), m["negro"], bisel=.004, pos=(0, -.022, .06)),
         K.cilindro("cj_gj", .016, .4, m["negro"], eje="X", pos=(0, -.06, -.1), seg=10),
         K.bloque("cj_gp", (.8, .7, .02), m["acero"], pos=(0, .37, -.18)),
         K.bloque("cj_gt", (.8, .02, .34), m["acero"], pos=(0, .72, -.02)), tx, o["chapa"]]
    for s in (-1, 1):
        p.append(K.bloque(f"cj_gl{s}", (.02, .7, .34), m["acero"], pos=(s * .4, .37, -.02)))
    for k in range(9):
        if k != 2:
            f = K.bloque(f"cj_fi{k}", (.6, .008, .27 + .02 * (k % 3)), m["papel"], pos=(.01 * ((k * 7) % 3 - 1), .1 + .068 * k, -.03))
            f.rotation_euler = (.06 * ((k * 5) % 3 - 1) - .05, 0, 0)
            p.append(f)
    K.cuelga(D, *p)
    # la ficha que sube: una historia completa = cinco pasos encadenados
    F = o["ficha"] = K.vacio("ficha", (0, .236, -.03), D)
    q = [K.bloque("fi_p", (.6, .008, .36), m["papel"], bisel=.002, pos=(0, 0, 0)),
         K.bloque("fi_l", (.46, .003, .012), m["negro"], pos=(0, -.006, .06))]
    for k in range(5):
        mt = W.luz_mat(K, f"fi_d{k}", W.AMBAR, 0)
        DOTS.append(mt)
        q.append(K.bloque(f"fi_d{k}", (.066, .006, .066), mt, bisel=.006, pos=(-.23 + .115 * k, -.008, .06)))
    for k in range(3):
        q.append(K.bloque(f"fi_r{k}", (.46 - .09 * k, .003, .014), m["negro"], pos=(-.045 * k, -.006, -.05 - .04 * k)))
    K.cuelga(F, *q)
    o["cj_foco"] = K.foco("cj_foco", (CX - .5, CY - 1.7, 4.4), (CX, CY - .3, .9), 900, (1.0, .88, .72), cono=44, suave=.6, radio=.1)
    o["cj_foco"].data.volume_factor = .6
    o["cj_calor"] = K.luz("cj_calor", "POINT", (BX + .1, BY + .2, 1.2), 0, W.CALIDA, .1, sombra=False)


def _fachada(K, k, nombre, sx, y, H, color):
    """Bastidor de utilería: de frente parece un edificio; por detrás, tabla, largueros, puntales y sacos."""
    R = K.vacio(f"fa{k}", (sx * FX, y, 0))
    R.rotation_euler = (0, 0, -sx * FA)
    pint = K.pintura(f"fa_pint{k}", color, rug=.55, mugre=.5)
    v = W.luz_mat(K, f"fa_v{k}", W.CALIDA, .6)
    s = W.luz_mat(K, f"fa_s{k}", W.FRIO, .5)
    p = [K.bloque(f"fa_m{k}", (2.5, .06, H), pint, bisel=.01, pos=(0, 0, 0), centro=False),
         K.bloque(f"fa_tr{k}", (2.5, .02, H), m["madera"], pos=(0, .04, 0), centro=False),
         K.bloque(f"fa_co{k}", (2.7, .2, .14), pint, bisel=.02, pos=(0, -.04, H - .07)),
         K.bloque(f"fa_zo{k}", (2.56, .1, .3), m["negro"], bisel=.01, pos=(0, -.03, .15)),
         K.bloque(f"fa_pu{k}", (.72, .03, 1.5), m["negro"], bisel=.01, pos=(0, -.04, .75)),
         K.bloque(f"fa_pv{k}", (.5, .02, .5), v, pos=(0, -.06, 1.1)),
         K.bloque(f"fa_ro{k}", (2.3, .05, .62), m["negro"], bisel=.015, pos=(0, -.06, H - .62))]
    for cx in (-.72, .72):
        for r in range(2):
            p.append(K.bloque(f"fa_w{k}{cx}{r}", (.6, .02, .7), v, pos=(cx, -.04, 2.05 + 1.0 * r)))
            p.append(K.bloque(f"fa_wm{k}{cx}{r}", (.7, .03, .06), m["negro"], pos=(cx, -.05, 1.67 + 1.0 * r)))
    tx = K.texto(f"fa_t{k}", nombre, .42 if len(nombre) < 6 else .37, s, grosor=.006, interletra=1.12)
    tx.rotation_euler, tx.location = (math.pi / 2, 0, 0), (0, -.092, H - .63)
    p.append(tx)
    for cx in (-1.18, 0, 1.18):
        p.append(K.bloque(f"fa_lv{k}{cx}", (.07, .07, H), m["madera"], bisel=.006, pos=(cx, .085, 0), centro=False))
    for z in (.5, H * .5, H - .3):
        p.append(K.bloque(f"fa_lh{k}{z}", (2.5, .07, .07), m["madera"], bisel=.006, pos=(0, .085, z)))
    L = math.hypot(.6 * H, .72 * H)
    for cx in (-.8, .8):
        pu = K.bloque(f"fa_pt{k}{cx}", (.07, L, .07), m["madera"], bisel=.006, pos=(cx, .12 + .3 * H, .36 * H))
        pu.rotation_euler = (math.atan2(-.72 * H, .6 * H), 0, 0)
        p += [pu, K.bloque(f"fa_sa{k}{cx}", (.52, .36, .16), m["saco"], bisel=.05, pos=(cx, .12 + .6 * H, .08)),
              K.bloque(f"fa_sb{k}{cx}", (.46, .32, .15), m["saco"], bisel=.05, pos=(cx + .04, .1 + .6 * H, .235))]
        p[-1].rotation_euler = (0, 0, .3)
    K.cuelga(R, *p)
    ca, sa = math.cos(-sx * FA), math.sin(-sx * FA)
    n = (sa, -ca)                                              # hacia dónde mira el frente
    foco = K.foco(f"fa_foco{k}", (sx * FX + n[0] * 3.4, y + n[1] * 3.4, 5.4), (sx * FX, y, H * .55), 1500, (1.0, .9, .78), cono=62, suave=.6, radio=.15)
    foco.data.volume_factor = .35
    FACH.append({"n": n, "pos": (sx * FX, y), "H": H, "v": v, "s": s, "foco": foco,
                 "puerta": (sx * FX + n[0] * .1, y + n[1] * .1, 1.15)})


def _medidor(K):
    for s in (-1, 1):
        K.bloque(f"me_p{s}", (.14, .14, 3.7), m["acero"], bisel=.02, pos=(s * 1.05, MY, 0), centro=False)
    K.bloque("me_v", (2.3, .16, .2), m["acero"], bisel=.02, pos=(0, MY, 3.7))
    K.cilindro("me_caja", .84, .14, m["negro"], eje="Y", pos=(0, MY, 2.72), seg=64, bisel=.02)
    m["esfera"] = K.material("esfera", (.74, .72, .64), rug=.5, emision=.22, color_emision=(1.0, .9, .75))
    K.cilindro("me_cara", .77, .02, m["esfera"], eje="Y", pos=(0, MY - .075, 2.72), seg=64)
    for k in range(11):
        a = -2.09 + k * .418
        tk = K.bloque(f"me_tk{k}", (.035, .012, .2 if k % 5 == 0 else .11), m["negro"], pos=(.62 * math.sin(a), MY - .09, 2.72 + .62 * math.cos(a)))
        tk.rotation_euler = (0, a, 0)
    A = o["aguja"] = K.vacio("aguja", (0, MY - .11, 2.72))
    m["aguja"] = W.luz_mat(K, "aguja", W.ROJO, 3.0)
    K.cuelga(A, K.bloque("me_ag", (.05, .016, .7), m["aguja"], bisel=.006, pos=(0, 0, .24)),
             K.cilindro("me_eje", .075, .05, m["negro"], eje="Y", pos=(0, -.01, 0), seg=24, bisel=.01))
    K.bloque("me_pl", (1.9, .07, .34), m["negro"], bisel=.02, pos=(0, MY, 1.7))
    m["me_txt"] = W.luz_mat(K, "me_txt", W.FRIO, 2.4)
    tx = K.texto("me_t", "SATISFACCIÓN", .2, m["me_txt"], grosor=.005, interletra=1.1)
    tx.rotation_euler, tx.location = (math.pi / 2, 0, 0), (0, MY - .045, 1.69)
    o["me_foco"] = K.foco("me_foco", (-.9, MY - 3.2, 4.4), (0, MY, 2.6), 800, (1.0, .92, .8), cono=40, suave=.6, radio=.1)
    o["me_foco"].data.volume_factor = .4


def monta(K):
    T, dur = W.monta_base(K, AQUI)
    m["tag"] = W.luz_mat(K, "tag", W.VERDE, 0)
    m["tag_e"] = 0.0
    m["saco"] = K.pintura("saco", (.3, .25, .17), rug=.8, mugre=.4)
    m["hud_verde"] = K.material("hud_verde", (0, 0, 0), emision=3.2, color_emision=W.VERDE)
    m["pulso"] = K.material("pulso", (0, 0, 0), emision=14, color_emision=W.FRIO)
    W.C["antes"] = K.decorado("antes")
    for i in range(N_SH):
        _cascaron(K, i)
    _compuerta(K)
    W.C["muro"] = K.decorado("muro"); _muro(K)
    W.C["cajon"] = K.decorado("cajon"); _cajon(K)
    W.C["ciudad"] = K.decorado("ciudad")
    for k, f in enumerate(FAC):
        _fachada(K, k, *f)
    for i in range(12):
        PUL.append(K.bloque(f"pul{i}", (.07, .07, .07), m["pulso"], bisel=.015))
    o["tras"] = K.luz("tras", "AREA", (-6.5, 31, 3.5), 0, (.6, .75, 1.0), 4, sombra=False)
    _medidor(K)
    o["juez"] = W.brazo(K, "juez", (W.X_BRAZO, JY))
    # del mundo común solo se queda la estación ESCRIBE (2); el banco 3 se arrima para el plano de las dos reglas
    for k in range(5):
        GANT[k] = [bpy.data.objects[n] for n in (f"est_p{k}-1", f"est_p{k}1", f"est_v{k}", f"est_r{k}", f"est_t{k}", f"est_barra{k}")]
    W.BANCOS[3]["raiz"].location = (W.X_BANCO, 15.4, 0)
    o["jefe"]["raiz"].location, o["jefe"]["raiz"].rotation_euler = (BX, BY, 0), (0, 0, 0)
    K.COL = W.C["hud"]
    for clave, txt, mat, il in (("func", "¿FUNCIONÓ?", "hud", 1.1), ("si", "SÍ", "hud_verde", 1.1), ("sdm", "STRONGDM", "hud", 1.15),
                                ("nobast", "LAS PRUEBAS NO BASTABAN", "hud2", 1.15), ("ning", "NINGÚN HUMANO", "hud", 1.1),
                                ("regla", "ESCRIBE EL CÓDIGO", "hud2", 1.2), ("esc", "ESCENARIOS", "hud", 1.12),
                                ("miles", "MILES", "hud", 1.1), ("porhora", "DE ESCENARIOS POR HORA", "hud2", 1.2),
                                ("paso", "PASÓ", "hud_verde", 1.1), ("nopaso", "NO PASÓ", "hud_rojo", 1.1),
                                ("frac", "¿QUÉ FRACCIÓN?", "hud", 1.1), ("stan", "STANFORD", "hud2", 1.25),
                                ("kah", "ERAN KAHANA", "hud", 1.12), ("verbo", "ESCRIBE", "hud", 1.15)):
        W.rotulo_nuevo(K, clave, txt, mat, il)
    for clave, frase in (("examen", "un examen es"), ("tarea", "no hacer la"), ("agentes", "los agentes lo"), ("sila", "si la prueba solo"),
                         ("func", "funcionó basta"), ("basta", "basta un programa"), ("si", "sí en código"), ("encod", "en código son"),
                         ("ret", "return true"), ("equipo", "el equipo de"), ("sdm", "strongdm lo dejó"), ("nobast", "las pruebas no"),
                         ("modelo", "el modelo hace"), ("junto", "y si la prueba"), ("hasta", "hasta puede"), ("reesc", "reescribirla a"),
                         ("ellos", "y ellos tienen"), ("ning1", "ningún humano escribe"), ("escribe", "escribe el código ningún"),
                         ("ning2", "ningún humano lo"), ("lolee", "lo lee"), ("lee", "lee entonces"), ("entonces", "entonces cómo"),
                         ("escond", "escondieron el examen"), ("llaman", "le llaman"), ("escen", "escenarios historias"),
                         ("hist", "historias completas"), ("guard", "guardadas fuera"), ("lejos", "lejos del agente"),
                         ("como", "como el examen"), ("guarda", "guarda en el"), ("cajon", "cajón y para"), ("ypara", "y para no"),
                         ("constr", "construyeron una"), ("mentira", "de mentira"), ("slack", "de slack"), ("jira", "de jira"),
                         ("okta", "de okta"), ("docs", "de los documentos"), ("ahi", "ahí corren"), ("miles", "miles de escenarios"),
                         ("porhora", "escenarios por hora"), ("calif", "la calificación"), ("paso", "pasó o no"), ("nopaso", "no pasó es"),
                         ("esque", "es qué fracción"), ("frac", "fracción de esas"), ("satis", "satisfecho a"), ("pero", "pero en stanford"),
                         ("stan", "stanford eran"), ("kah", "eran kahana"), ("misma", "la misma clase"), ("quees", "escribe el código decide"),
                         ("decide", "decide si"), ("fin1", "esconder el examen"), ("fin2", "mientras alguien"), ("alguien", "alguien sepa"),
                         ("preg", "qué preguntar")):
        c[clave] = T(frase).s
    c["dur"] = dur


# ------------------------------------------------------------------------------------------- utilerías
def _luz(K, ob, e):
    ob.data.energy = e
    K.ve(ob, e > .01)


def _gant(K, k, vis):
    for h in GANT[k]:
        K.ve(h, vis)


def _ang_tapa(y):
    """En la línea, el cascarón llega abierto y el brazo ESCRIBE le baja la tapa al pasar."""
    u = min(max((y - 11.45) / .6, 0), 1)
    return 100 * (1 - u * u * (3 - 2 * u))


def _linea(K, t, v, cerrados=False, col=W.FRIO, hasta=W.Y1 - .3, rojo=None):
    """Cascarones antes del muro y cajas del mundo después, en la misma retícula. Devuelve las y."""
    f = (v * t) % ESP
    ys, i, j = [], 0, 0
    n = 0
    while True:
        y = 8.8 + n * ESP + f
        n += 1
        if y > hasta:
            break
        ys.append(y)
        if y < WY + .1 and i < N_SH:
            _sh(K, i, y, 0 if cerrados else _ang_tapa(y), col, 2.5, luz=0 if cerrados else 3 * (_ang_tapa(y) > 5))
            i += 1
        elif y >= WY + .1 and j < W.N_CAJAS:
            W.pon_caja(K, j, (0, y), col, 2.5)
            j += 1
    W.mueve_banda(v * t)
    return ys


def _tapa_brazo(K, t, ys, b=None, ye=12.0):
    """El brazo acompaña la tapa del cascarón que pasa y la baja: lo único que le 'hace' a la caja es cerrarla."""
    b = b or W.B[2]
    y = max((q for q in ys if q <= ye + .7), default=ye - 2)
    a = math.radians(_ang_tapa(y - (ye - 12.0)))
    w = K.suave((y - (ye - 1.3)) / .6) * (1 - K.suave((y - (ye + .2)) / .5))
    p = W.mezcla_p(K, (0.12, ye - .5, 2.25 + .04 * math.sin(t * 2.1)), (0, y + .31 - .6 * math.cos(a), Z + .5 + .6 * math.sin(a)), w)
    W.brazo_a(b, p, inclina=.15 - .3 * w)
    W.brazo_luz(K, b, W.FRIO, 5 + 12 * w)
    return w


def _pulso_puerta(K, ys, t):
    """La compuerta se pone verde cada vez que cruza una caja."""
    d = min((abs(y - GY) for y in ys), default=9)
    u = K.clamp(1 - d / .55)
    _puerta(K, W.VERDE if u > .05 else W.AMBAR, 2 + 12 * u if u > .05 else 2.0, barra=u)


def _pulsos(K, t, pares):
    """Mensajes que van y vienen entre cada caja y la fachada con la que 'habla'."""
    i = 0
    for a, b in pares:
        for k in range(3):
            if i >= len(PUL):
                break
            u = (t * 1.7 + k / 3 + i * .13) % 1.0
            u = u * 2 if u < .5 else 2 - u * 2
            p = PUL[i]
            K.ve(p, True)
            p.location = (K.lerp(a[0], b[0], u), K.lerp(a[1], b[1], u), K.lerp(a[2], b[2], u) + .35 * math.sin(math.pi * u))
            i += 1
    for p in PUL[i:]:
        K.ve(p, False)


def _ciudad(K, t, v, enc=(0, 0, 0, 0), ventanas=1.0, n_pares=4, y0=WY + .4):
    """Cajas corriendo por la calle de utilería; las ventanas de cada fachada responden a la caja que tiene enfrente."""
    f = (v * t) % 3.0
    ys = []
    for j in range(9):
        y = y0 + j * 3.0 + f
        if y < W.Y1 - .3:
            ys.append(y)
            W.pon_caja(K, j, (0, y), W.FRIO, 3.0)
    W.mueve_banda(v * t)
    pares = []
    for k, fa in enumerate(FACH):
        yf = fa["pos"][1] - .9
        yb = min(ys, key=lambda q: abs(q - yf))
        cerca = K.clamp(1 - abs(yb - yf) / 1.6)
        K.pon_emision(fa["v"], ventanas * (.45 + 1.7 * cerca * (.7 + .3 * math.sin(t * 23 + k))))
        K.pon_emision(fa["s"], .5 + 5.5 * enc[k], W.FRIO)
        _luz(K, fa["foco"], 1500)
        if cerca > .15 and len(pares) < n_pares:
            pares.append(((0, yb, Z + .5), fa["puerta"]))
    _pulsos(K, t, pares)
    return ys


def _juez(K, t, b=None):
    """El brazo que califica: toca cada caja y la aguja se mueve. La fracción sale de la cuenta, no de un foco."""
    b = b or o["juez"]
    hechas = 0
    ys = []
    n0 = math.floor((t - T_JUEZ) * V_JUEZ / ESP_J)
    for n in range(n0 - 3, n0 + 12):
        y = JY + V_JUEZ * (t - T_JUEZ) - n * ESP_J
        if not WY + .4 < y < W.Y1 - .3:
            continue
        ys.append(y)
        v = VERDICTO[n % len(VERDICTO)]
        ya = y > JY
        W.pon_caja(K, n % 14, (0, y), (W.VERDE if v else W.AMBAR) if ya else W.FRIO, 6 if ya else 2.5)
    W.mueve_banda(V_JUEZ * t)
    dy = min((y - JY for y in ys), key=abs)
    w = math.cos(math.pi * K.clamp(dy / ESP_J, -.5, .5)) ** 2
    W.brazo_a(b, (0, JY + dy * w, Z + .5 + .6 * (1 - w) ** .7), inclina=.25 * dy / ESP_J)
    W.brazo_luz(K, b, W.FRIO, 4 + 14 * w ** 3)
    x = (t - T_JUEZ) * V_JUEZ / ESP_J                          # cuántas cajas han pasado (con decimales)
    n = max(math.floor(x), -1)

    def frac(k):
        return .5 if k < 0 else (sum(VERDICTO[i % len(VERDICTO)] for i in range(k + 1)) + 1) / (k + 3)

    f = K.lerp(frac(n - 1), frac(n), K.resorte(K.clamp((x - n) * 2.2), 2.5, 5)) if n >= 0 else .5
    f += .012 * math.sin(t * 9) + .008 * math.sin(t * 23)
    o["aguja"].rotation_euler = (0, -2.09 + 4.18 * f, 0)
    _luz(K, o["me_foco"], 800)
    return w


def _trabaja2(K, t, v=1.1, cerrados=False):
    ys = _linea(K, t, v, cerrados)
    w = _tapa_brazo(K, t, ys)
    _pulso_puerta(K, ys, t)
    W.estacion_luz(K, 2, .5 + .5 * w)
    return ys


def _enc(K, t, bx, by, r1, lente=30):
    """El mismo encuadre para el brazo que escribe y para el que califica: el corte los iguala."""
    W.camara(K, (bx - 3.0 + .03 * r1[0], by - 2.5 + .02 * r1[1], 1.8 + .02 * r1[2]), (bx - 1.25, by + .55, 2.0), lente, 3.6, f=8.0)


# ----------------------------------------------------------------------------------------------- cuadro
def cuadro(K, t):
    r1 = K.vaiven(t, 7.3, 1), K.vaiven(t, 9.1, 1, 1.3), K.vaiven(t, 11.7, 1, .4)
    W.apaga_rotulos(K)
    W.fundido(K, t, c["dur"])
    for i in range(W.N_CAJAS):
        W.pon_caja(K, i, None)
    for i in (0, 1):
        W.chispas(K, t, None, i=i)
    m["tag_e"] = 0.0
    K.pon_emision(m["tag"], 0)
    for i in range(N_SH):
        _sh(K, i, None)
    for p in PUL:
        K.ve(p, False)
    for k in range(5):
        if k != 2:
            W.brazo_ve(K, W.B[k], False)
            _gant(K, k, False)
        W.banco_ve(K, W.BANCOS[k], False)
        W.estacion_luz(K, k, 0)
    W.banco_ve(K, o["jefe"], False)
    W.banco_luz(K, o["jefe"], 0)
    _gant(K, 2, True)
    W.brazo_ve(K, W.B[2], True)
    W.brazo_reposo(K, W.B[2], t)
    W.brazo_luz(K, W.B[2])
    W.brazo_reposo(K, o["juez"], t, 1.0)
    W.brazo_luz(K, o["juez"])
    W.estacion_luz(K, 2, .6)
    W.luces_nave(K, 0)
    W.mueve_banda(0)
    _puerta(K, W.AMBAR, 2.0)
    K.pon_emision(m["g_txt"], 2.2)
    for d in DOTS:
        K.pon_emision(d, 0)
    o["gaveta"].location.y = CY - .405
    o["ficha"].location.z, o["ficha"].rotation_euler = -.03, (0, 0, 0)
    o["chapa_g"].rotation_euler = (0, 0, 0)
    K.pon_emision(m["cj_txt"], 1.4)
    for ob in (o["relleno"], o["cj_calor"], o["tras"], o["me_foco"], o["cj_foco"]):
        _luz(K, ob, 0)
    for fa in FACH:
        _luz(K, fa["foco"], 0)
    antes = ciudad = cajon = False

    if t < c["agentes"] - .3:
        # A · PASA EL EXAMEN... Y ESTÁ VACÍA. La compuerta se pone verde; la tapa se levanta y adentro no hay nada.
        antes = True
        _gant(K, 2, False)
        W.luces_nave(K, .6, 6, 18)
        y = 14.78 - .5 * (1 - K.out_cubic(t / .5)) + .02 * t
        ang = 104 * K.out_back(K.tramo(t, c["examen"] - .35, c["tarea"] - .05))
        _sh(K, 0, y, ang, W.VERDE if t > .42 else W.FRIO, 6 if t > .42 else 2.5, luz=5 * (ang > 8))
        _sh(K, 1, y - 2.5, 100, luz=3)
        W.mueve_banda(y)
        W.brazo_a(W.B[2], (.1, 12.2, 2.0 + .05 * math.sin(t * 2)), inclina=.1)
        v = K.tramo(t, .42, .55)
        _puerta(K, W.VERDE if v > 0 else W.AMBAR, 3 + 11 * v, barra=1 - K.tramo(t, .5, 1.2))
        u = K.in_out(K.tramo(t, .8, 3.5))
        W.camara(K, W.mezcla_p(K, (-1.5 + .03 * r1[0], 11.75, 1.72), (-1.5 + .03 * r1[0], 15.05, 2.55), u),
                 W.mezcla_p(K, (.12, 14.5, 1.85), (0, 14.85, 1.12), u), 30, K.lerp(3.2, 2.1, u), f=2.8)
        o["relleno"].location = (-3, 11.5, 3.6); K.apunta(o["relleno"], (0, 14.5, 1.3)); _luz(K, o["relleno"], 520)
    elif t < c["sila"] - .3:
        # B · LOS AGENTES LO DESCUBRIERON SOLOS: el brazo ESCRIBE no mete nada; solo baja la tapa y la manda.
        antes = True
        W.luces_nave(K, .6, 6, 18)
        _trabaja2(K, t, 1.25)
        u = K.tramo(t, c["agentes"] - .3, c["sila"] - .3)
        W.camara(K, (-2.05 + .03 * r1[0], 10.1 + .35 * u, 2.4 + .02 * r1[1]), (.3, 12.5, 1.7), 30, 3.3, f=2.8)
        o["relleno"].location = (-3.5, 9.5, 3.8); K.apunta(o["relleno"], (0, 12, 1.3)); _luz(K, o["relleno"], 450)
    elif t < c["encod"] - .3:
        # C · ¿FUNCIONÓ? — SÍ. SÍ. SÍ. La compuerta solo pregunta, y cada caja contesta lo mismo.
        antes = True
        _gant(K, 2, False)
        W.luces_nave(K, .6, 6, 18)
        llega = (c["sila"] + .9, c["basta"] + .55, c["si"] - .25)
        dice = (c["basta"] - .45, c["basta"] + .8, c["si"])
        ult = 0.0
        for i in range(3):
            y = GY - 3.4 * (1 - K.out_cubic(K.tramo(t, llega[i] - 1.0, llega[i]))) + 5.5 * K.tramo(t, dice[i] + .28, dice[i] + 2.2) ** 1.6
            ya = t >= dice[i]
            if y < WY - .3 and t > llega[i] - 1.0:
                _sh(K, i, y, 0, W.VERDE if ya else W.FRIO, 7 if ya else 2.5)
            if ya:
                ult = max(ult, 1 - K.tramo(t, dice[i] + .1, dice[i] + .7))
        W.mueve_banda(t * .8)
        W.brazo_a(W.B[2], (.1, 12.2, 2.1 + .05 * math.sin(t * 2)), inclina=.1)
        pregunta = .5 + .5 * math.sin(t * 9)
        if ult > .02 or t >= dice[2]:
            _puerta(K, W.VERDE, 4 + 10 * max(ult, .4 * (t >= dice[2])), barra=ult)
        else:
            _puerta(K, W.AMBAR, 2.5 + 7 * pregunta, barra=pregunta)
        u = K.tramo(t, c["sila"] - .3, c["encod"] - .3)
        W.camara(K, (-.78 + .03 * r1[0], 11.25 + .55 * u, 2.25 + .02 * r1[1]), (.12, GY, 1.95), 34, 2.95, f=8)
        W.rotulo(K, "func", -.04, .31, .052 * K.resorte(K.tramo(t, c["func"], c["func"] + .45)), dist=1.9)
        for i in range(3):
            if dice[i] <= t < (dice[i + 1] if i < 2 else 1e9):
                W.rotulo(K, "si", -.04, .215, (.07 + .03 * (i == 2)) * K.resorte(K.tramo(t, dice[i], dice[i] + .4)), dist=1.9)
        o["relleno"].location = (-2.5, 11, 3.6); K.apunta(o["relleno"], (0, GY, 1.6)); _luz(K, o["relleno"], 480)
    elif t < c["equipo"] - .3:
        # D · EN CÓDIGO SON DOS PALABRAS: la tapa se levanta y adentro solo hay una etiqueta.
        antes = True
        W.luces_nave(K, .6, 12, 18)
        y = 15.6 + .05 * (t - c["encod"])
        e = K.tramo(t, c["ret"] - .03, c["ret"] + .1) * (.8 + .2 * math.sin(t * 40) * (t < c["ret"] + .5))
        m["tag_e"] = e
        K.pon_emision(m["tag"], 9 * e)
        ang = 104 * K.out_back(K.tramo(t, c["encod"] - .1, c["encod"] + .7))
        _sh(K, 0, y, ang, W.VERDE, 6, etiqueta=True, luz=3.5 + 1.5 * e)
        SH[0]["luz"].data.color = K.mezcla3((.85, .95, 1.0), (.5, 1.0, .65), e)
        W.mueve_banda(y)
        _puerta(K, W.VERDE, 9)
        u = K.in_out(K.tramo(t, c["encod"] - .3, c["ret"] + .9))
        W.camara(K, W.mezcla_p(K, (-.3 + .015 * r1[0], 14.42, 2.5), (-.04 + .015 * r1[0], 15.2, 2.72), u), (0.03, y - .02, .96), K.lerp(34, 40, u),
                 K.lerp(1.95, 1.8, u), f=4)
        o["relleno"].location = (-1.5, 14, 3.6); K.apunta(o["relleno"], (0, y, 1.0)); _luz(K, o["relleno"], 160)
    elif t < c["modelo"] - .3:
        # E · LAS PRUEBAS NO BASTABAN: la compuerta en verde y, detrás, la fila de cascarones vacíos camino al muro.
        antes = True
        _gant(K, 2, False)
        W.luces_nave(K, .6, 12, 18)
        m["tag_e"] = 1.0
        K.pon_emision(m["tag"], 9)
        d = .32 * (t - c["equipo"])
        for i in range(5):
            y = 14.95 + 1.02 * i + d
            if y < WY + .6:
                _sh(K, i, y, 102, W.VERDE, 6, etiqueta=True, luz=7)
                SH[i]["luz"].data.color = (.5, 1.0, .65)
        W.mueve_banda(d)
        W.brazo_a(W.B[2], (.1, 12.2, 2.0 + .05 * math.sin(t * 2)), inclina=.1)
        _puerta(K, W.VERDE, 10)
        u = K.tramo(t, c["equipo"] - .3, c["modelo"] - .3)
        W.camara(K, (-1.0 + .04 * r1[0], 13.1 - .5 * u, 5.0 + .5 * u), (0, 16.3, 1.0), 30, 5.2, f=5.6)
        W.rotulo(K, "sdm", -.04, .34, .052 * K.resorte(K.tramo(t, c["sdm"], c["sdm"] + .45)), dist=2.6)
        W.rotulo(K, "nobast", -.04, .285, .024 * K.resorte(K.tramo(t, c["nobast"], c["nobast"] + .45)), dist=2.6)
        o["relleno"].location = (-3, 13, 5); K.apunta(o["relleno"], (0, 16.5, 1.0)); _luz(K, o["relleno"], 420)
    elif t < c["ellos"] - .3:
        # F · EL MODELO HACE TRAMPA: caja mala, compuerta en rojo... y el brazo que escribe estira y le cambia la luz.
        antes = True
        W.luces_nave(K, .6, 6, 18)
        t0 = c["modelo"] - .3
        toca = c["reesc"] + .05
        y = GY - 3.2 * (1 - K.out_cubic(K.tramo(t, t0, t0 + 1.25))) + 4.2 * K.tramo(t, toca + .45, toca + 2.0) ** 1.5
        _sh(K, 0, y, 0, W.ROJO, 7)
        _sh(K, 1, y - 2.6, 0, W.FRIO, 2.5)
        W.mueve_banda(y)
        u = K.in_out(K.tramo(t, c["junto"] + .7, toca)) * (1 - K.in_out(K.tramo(t, toca + .4, toca + 1.3)))
        W.brazo_a(W.B[2], W.mezcla_p(K, (.25, 12.3, 2.05), (.93, GY - .13, 2.53), u), inclina=1.72 * u)
        W.brazo_luz(K, W.B[2], W.FRIO, 5 + 14 * u ** 3)
        W.estacion_luz(K, 2, 1)
        if t < t0 + 1.2:
            _puerta(K, W.AMBAR, 2.5, barra=.4)
        elif t < toca:
            _puerta(K, W.ROJO, 5 + 9 * (.5 + .5 * math.sin(t * 15)), barra=.2)
        else:
            _puerta(K, W.VERDE, 13 - 4 * K.tramo(t, toca, toca + .6), barra=1 - K.tramo(t, toca, toca + .6))
        u = K.tramo(t, t0, c["ellos"] - .3)
        W.camara(K, (-3.2 + .5 * u + .03 * r1[0], 9.3 + .9 * u, 2.4 + .02 * r1[1]), (.6, 13.4, 2.0), 26, 5.6, f=4)
        o["relleno"].location = (-4, 9.5, 4); K.apunta(o["relleno"], (0.5, 13, 1.6)); _luz(K, o["relleno"], 520)
    elif t < c["entonces"] - .3:
        # G · DOS REGLAS: un banco para escribir y otro para leer. Las dos lámparas se apagan.
        antes = True
        W.luces_nave(K, .3, 6, 18)
        _trabaja2(K, t, 1.1)
        W.banco_ve(K, W.BANCOS[2], True); W.banco_ve(K, W.BANCOS[3], True)
        W.banco_luz(K, W.BANCOS[2], 1 - K.tramo(t, c["escribe"], c["escribe"] + .12))
        W.banco_luz(K, W.BANCOS[3], 1 - K.tramo(t, c["lee"], c["lee"] + .12))
        u = K.tramo(t, c["ellos"] - .3, c["entonces"] - .3)
        W.camara(K, (-4.3 + .03 * r1[0], 7.9 + .8 * u, 2.75 + .02 * r1[1]), (-1.0, 13.8, 1.0), 28, 5.4, f=5.6)
        W.rotulo(K, "ning", -.04, .345, .04 * K.resorte(K.tramo(t, c["ning1"], c["ning1"] + .45)), dist=2.8)
        if t < c["ning2"] - .1:
            W.rotulo(K, "regla", -.04, .29, .034 * K.resorte(K.tramo(t, c["escribe"] - .05, c["escribe"] + .4)), "ESCRIBE EL CÓDIGO", dist=2.8)
        else:
            W.rotulo(K, "regla", -.04, .29, .05 * K.resorte(K.tramo(t, c["lolee"], c["lolee"] + .4)), "LO LEE", dist=2.8)
        o["relleno"].location = (-5, 8, 4.5); K.apunta(o["relleno"], (-1, 13, 1)); _luz(K, o["relleno"], 260)
    elif t < c["escond"] - .3:
        # H · ¿CÓMO SABEN QUE FUNCIONA? La banda se mete al muro.
        antes = cajon = True
        _gant(K, 2, False)
        W.luces_nave(K, .5, 12, 18)
        ys = _linea(K, t, 1.4, cerrados=True, hasta=WY + 1.5)
        _pulso_puerta(K, ys, t)
        _luz(K, o["cj_foco"], 900)
        u = K.tramo(t, c["entonces"] - .3, c["escond"] - .3)
        W.camara(K, (-.55 + .03 * r1[0], 14.7 + 1.5 * K.in_out(u), 1.95 + .02 * r1[1]), (0, WY, 1.45), 28, 4.2 - 1.3 * u, f=2.8)
        o["relleno"].location = (-3, 15, 4); K.apunta(o["relleno"], (0, WY, 1.5)); _luz(K, o["relleno"], 500)
    elif t < c["lejos"] - .3:
        # I y J · ESCONDIERON EL EXAMEN: el cajón de acero. Se abre: fichas; una sube: una historia completa, paso a paso.
        cajon = True
        W.luces_nave(K, .25, 24, 24)
        W.banco_ve(K, o["jefe"], True)
        _linea(K, t, 1.2, cerrados=True)
        _luz(K, o["cj_foco"], 1000)
        ab = K.out_cubic(K.tramo(t, c["llaman"] + .05, c["llaman"] + .8))
        o["gaveta"].location.y = CY - .405 - .56 * ab
        sube = K.out_back(K.tramo(t, c["hist"] - .15, c["hist"] + .4)) * (1 - K.in_out(K.tramo(t, c["guard"], c["guard"] + .5)))
        o["ficha"].location.z = -.03 + .34 * sube
        o["ficha"].rotation_euler = (-.5 * sube, 0, 0)
        for k, d in enumerate(DOTS):
            K.pon_emision(d, 9 * K.tramo(t, c["hist"] + .3 + .2 * k, c["hist"] + .38 + .2 * k) * sube)
        u = K.in_out(K.tramo(t, c["llaman"] - .2, c["llaman"] + 1.3))
        v = K.tramo(t, c["escond"] - .3, c["lejos"] - .3)
        W.camara(K, W.mezcla_p(K, (-2.85 + .03 * r1[0], 19.75 + .25 * v, 1.5), (-2.55 + .02 * r1[0], 20.25, 2.2), u),
                 W.mezcla_p(K, (CX, CY - .3, .95), (CX, CY - .78, 1.12), u), K.lerp(32, 36, u), K.lerp(2.5, 1.55, u), f=3.2)
        W.rotulo(K, "esc", -.04, .33, .05 * K.resorte(K.tramo(t, c["escen"], c["escen"] + .45)) * (t < c["guard"]))
        o["relleno"].location = (-4.5, 20, 3); K.apunta(o["relleno"], (CX, CY, 1)); _luz(K, o["relleno"], 130)
    elif t < c["como"] - .3:
        # K · LEJOS DEL AGENTE QUE PROGRAMA: el brazo estira hacia el muro; la grúa sube y el cajón está del otro lado.
        antes = cajon = True
        W.luces_nave(K, .6, 6, 24)
        W.banco_ve(K, o["jefe"], True)
        _linea(K, t, 1.2, cerrados=True)
        _puerta(K, W.AMBAR, 2.0)
        o["gaveta"].location.y = CY - .405 - .56
        _luz(K, o["cj_foco"], 1400)
        W.brazo_a(W.B[2], (.75 + .25 * math.sin(t * 2.3), 14.75 + .12 * math.sin(t * 3.1), 2.3 + .25 * math.sin(t * 1.7)), inclina=1.45)
        W.brazo_luz(K, W.B[2], W.AMBAR, 14)
        u = K.in_out(K.tramo(t, c["lejos"] - .3, c["como"] - .5))
        W.camara(K, W.mezcla_p(K, (2.7, 9.6, 3.0), (-1.0 + .03 * r1[0], 15.4, 10.8), u), W.mezcla_p(K, (-.2, 18.5, 1.5), (-.7, 17.5, 0), u),
                 K.lerp(26, 24, u), K.lerp(7, 10.8, u), f=5.6)
        o["relleno"].location = (0, 12, 9); K.apunta(o["relleno"], (0, 16, 0)); _luz(K, o["relleno"], 500)
    elif t < c["ypara"] - .3:
        # L · COMO EL EXAMEN QUE EL MAESTRO GUARDA EN EL CAJÓN: la gaveta se cierra de golpe y gira la chapa.
        cajon = True
        W.luces_nave(K, .25, 24, 24)
        W.banco_ve(K, o["jefe"], True)
        _linea(K, t, 1.2, cerrados=True)
        _luz(K, o["cj_foco"], 1000)
        cierra = K.tramo(t, c["guarda"], c["cajon"]) ** 2.2
        o["gaveta"].location.y = CY - .405 - .56 * (1 - cierra) - .012 * math.exp(-(t - c["cajon"]) * 14) * math.sin((t - c["cajon"]) * 40) * (t > c["cajon"])
        o["chapa_g"].rotation_euler = (0, math.pi / 2 * K.in_out(K.tramo(t, c["cajon"] + .18, c["cajon"] + .45)), 0)
        u = K.tramo(t, c["como"] - .3, c["ypara"] - .3)
        W.camara(K, (-3.45 + .25 * u + .02 * r1[0], 20.55 + .1 * u, 1.5), (CX - .05, CY - .62, 1.0), 38, 1.75, f=3.2)
        o["relleno"].location = (-4.5, 20, 3); K.apunta(o["relleno"], (CX, CY, 1)); _luz(K, o["relleno"], 130)
    elif t < c["calif"] - .3:
        # M · LA CIUDAD DE MENTIRA: fachadas de utilería con los nombres de los servicios copiados.
        ciudad = True
        W.luces_nave(K, .35, 24, 42)
        nom = (c["slack"], c["jira"], c["okta"], c["docs"])
        if t < c["constr"] - .15:
            _ciudad(K, t, 1.5, (.12,) * 4)
            u = K.tramo(t, c["ypara"] - .3, c["constr"] - .15)
            W.camara(K, (-.4 + .03 * r1[0], 20.4 + 2.2 * u, 2.0 + .02 * r1[1]), (0, 31, 3.1), 22, 9, f=5.6)
        elif t < c["slack"] - .15:
            # por detrás: tabla, largueros, puntales y sacos de arena
            _ciudad(K, t, 1.5, (.12,) * 4)
            _luz(K, o["tras"], 700)
            o["tras"].location = (-6.5, 31.5, 3.5); K.apunta(o["tras"], (-2.6, 28.3, 2))
            u = K.tramo(t, c["constr"] - .15, c["slack"] - .15)
            W.camara(K, (-5.6 + .5 * u + .03 * r1[0], 31.3 - .5 * u, 1.35 + .1 * u), (-2.6, 28.5, 1.9), 22, 4.2, f=4)
        elif t < c["ahi"] - .25:
            # cuatro nombres, cuatro frentes: frente a cada uno, una caja trabajando
            k = sum(1 for q in nom[1:] if t >= q - .15)
            enc = [K.tramo(t, nom[i] + .12, nom[i] + .25) if i == k else 0.12 for i in range(4)]
            _ciudad(K, t, .5, enc, y0=WY + .85)
            fa = FACH[k]
            (fx, fy), n, H = fa["pos"], fa["n"], fa["H"]
            u = K.tramo(t, nom[k] - .15, (nom[k + 1] - .15) if k < 3 else c["ahi"] - .25)
            d = 4.4 - .3 * u
            W.camara(K, (fx + n[0] * d + .02 * r1[0], fy + n[1] * d, 2.4), (fx + n[0] * .3, fy + n[1] * .3, H - 1.75), 24, d, f=5.6)
        else:
            enc = (1, 1, 1, 1)
            _ciudad(K, t, 6.0, enc, n_pares=4)
            u = K.tramo(t, c["ahi"] - .25, c["calif"] - .3)
            W.camara(K, (.95 + .04 * r1[0], 21.6 + 1.3 * u, 6.3 - .3 * u), (0, 31.5, 1.3), 22, 10, f=5.6)
            W.rotulo(K, "miles", -.04, .33, .075 * K.resorte(K.tramo(t, c["miles"], c["miles"] + .45)), dist=3)
            W.rotulo(K, "porhora", -.04, .265, .026 * K.resorte(K.tramo(t, c["porhora"] - .2, c["porhora"] + .25)), dist=3)
    elif t < c["esque"] - .28:
        # N · PASÓ O NO PASÓ: la torreta de la compuerta solo sabe dos colores.
        antes = True
        _gant(K, 2, False)
        W.luces_nave(K, .5, 12, 18)
        ys = _linea(K, t, 1.4, cerrados=True)
        W.brazo_a(W.B[2], (.1, 12.2, 2.1 + .05 * math.sin(t * 2)), inclina=.1)
        if t < c["paso"]:
            _puerta(K, W.AMBAR, 2.5 + 4 * (.5 + .5 * math.sin(t * 9)), barra=.5)
        elif t < c["nopaso"]:
            _puerta(K, W.VERDE, 13, barra=1)
        else:
            _puerta(K, W.ROJO, 13, barra=.1)
        u = K.tramo(t, c["calif"] - .3, c["esque"] - .28)
        W.camara(K, (-.55 + .02 * r1[0], 12.2 + .3 * u, 2.15 + .02 * r1[1]), (.2, GY, 2.2), 32, 2.1, f=11)
        if t < c["nopaso"]:
            W.rotulo(K, "paso", -.04, .3, .06 * K.resorte(K.tramo(t, c["paso"], c["paso"] + .4)), dist=1.4)
        else:
            W.rotulo(K, "nopaso", -.04, .3, .06 * K.resorte(K.tramo(t, c["nopaso"], c["nopaso"] + .4)), dist=1.4)
        o["relleno"].location = (-2.5, 11.5, 3.6); K.apunta(o["relleno"], (0, GY, 2)); _luz(K, o["relleno"], 420)
    elif t < c["pero"] - .3:
        # O · ¿QUÉ FRACCIÓN?: un medidor de aguja. Cada caja suma o no suma; la aguja nunca dice sí o no.
        ciudad = True
        W.luces_nave(K, .5, 36, 42)
        _juez(K, t)
        u = K.tramo(t, c["esque"] - .28, c["pero"] - .3)
        W.camara(K, (-1.7 + .03 * r1[0], 37.3 + .5 * u, 1.9 + .02 * r1[1]), (-.12, MY, 2.4), 34, 3.9, f=11)
        W.rotulo(K, "frac", -.04, .36, .042 * K.resorte(K.tramo(t, c["esque"] + .3, c["esque"] + .75)) * (t < c["satis"] + 1.3), dist=1.8)
        o["relleno"].location = (-3, 37, 3.5); K.apunta(o["relleno"], (.5, JY, 1.5)); _luz(K, o["relleno"], 380)
    elif t < c["fin1"] - .3:
        # P · EL HUECO DE KAHANA: el mismo brazo. Uno escribe; otro idéntico decide. Mismo encuadre, corte seco.
        o["relleno"].location = (-3, 37, 3.5)
        if c["misma"] - .3 <= t < c["decide"] - .15:
            antes = True
            W.luces_nave(K, .55, 6, 18)
            _trabaja2(K, t, 1.25)
            W.estacion_luz(K, 2, 1)
            _enc(K, t, W.X_BRAZO, 12.0, r1)
            o["relleno"].location = (-3, 9.2, 3.5); K.apunta(o["relleno"], (.5, 12, 1.5))
            W.rotulo(K, "verbo", -.04, -.17, .06 * K.resorte(K.tramo(t, c["quees"] - .05, c["quees"] + .4)), "ESCRIBE", dist=1.9)
        else:
            ciudad = True
            W.luces_nave(K, .5, 36, 42)
            _juez(K, t)
            _enc(K, t, W.X_BRAZO, JY, r1)
            K.apunta(o["relleno"], (.5, JY, 1.5))
            if t < c["misma"] - .3:
                W.rotulo(K, "stan", -.04, -.135, .034 * K.resorte(K.tramo(t, c["stan"], c["stan"] + .45)), dist=1.9)
                W.rotulo(K, "kah", -.04, -.2, .05 * K.resorte(K.tramo(t, c["kah"], c["kah"] + .45)), dist=1.9)
            else:
                W.rotulo(K, "verbo", -.04, -.17, .06 * K.resorte(K.tramo(t, c["decide"], c["decide"] + .4)), "DECIDE", dist=1.9)
        _luz(K, o["relleno"], 400)
    else:
        # Q · ESCONDER EL EXAMEN FUNCIONA. MIENTRAS ALGUIEN SEPA QUÉ PREGUNTAR: junto al cajón cerrado se prende una lámpara.
        cajon = True
        W.luces_nave(K, .2, 24, 24)
        W.banco_ve(K, o["jefe"], True)
        on = K.tramo(t, c["alguien"] - .02, c["alguien"] + .1) * (1 - .5 * (c["alguien"] + .16 < t < c["alguien"] + .22))
        W.banco_luz(K, o["jefe"], on)
        _luz(K, o["cj_calor"], 45 * on)
        _luz(K, o["cj_foco"], 520 - 180 * on)
        o["chapa_g"].rotation_euler = (0, math.pi / 2, 0)
        K.pon_emision(m["cj_txt"], 1.4 + 1.6 * on)
        _linea(K, t, 1.2, cerrados=True)
        u = K.in_out(K.tramo(t, c["fin1"] - .3, c["dur"] - .8))
        W.camara(K, (-3.0 + .03 * r1[0], 19.75 + .4 * u, 3.0 - .4 * u), (-2.98, 22.2, .88), K.lerp(24, 25.5, u), K.lerp(3.3, 2.75, u), f=2.8)
        o["relleno"].location = (-3, 19.8, 4); K.apunta(o["relleno"], (-3, 22.3, 1)); _luz(K, o["relleno"], 110)

    K.ve_decorado(W.C["antes"], antes)
    K.ve_decorado(W.C["ciudad"], ciudad)
    K.ve_decorado(W.C["cajon"], cajon)
