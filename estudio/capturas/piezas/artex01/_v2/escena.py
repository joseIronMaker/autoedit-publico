"""artex01 · Angel ARTEX: un pentester autónomo que propone un ataque, lo prueba y deja evidencia — y los frenos que le pusimos.

Segunda versión (José, al ver la primera: «no se ven las fotos y te faltan animaciones y dinamismo»). Dos cambios:
  1. ANIMACIÓN: cuatro tramos dibujados (`anim/artex01.ts`, más de la mitad del video) con los objetos del canal — la máquina
     de escribir que es el modelo, su terminal, la tienda de prueba, el escáner que palomea la misma lista, el tablero del
     grafo con hilos, la aduana de reglas que PROHÍBE `rm -rf /`, los candados, la cerca del alcance, la lupa sobre la orden
     escondida, la caja de vidrio que se rompe y el informe con tres sellos.
  2. LEGIBILIDAD: entre dibujo y dibujo, la prueba real con la cámara CERCA de lo que dice la voz (cajas de ~500-900 px de
     ancho en capturas de 2880-3000: el texto queda a ~30 px), saltando de nodo en nodo, de regla en regla.

Datos: el grafo, los hallazgos y el informe son de la auditoría real (tarea #18) contra un laboratorio vulnerable a propósito.
Las etiquetas de los pasos del informe salieron en chino (ARTEX aún no las traduce): se tapan, se enseña el encabezado.
Hard Scope está APAGADO en esta instancia: su interruptor no entra en cuadro (el alcance lo prueba la regla «Solicitar»).

    PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/artex01/escena.py
"""
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from edl import Pieza  # noqa: E402

P = Pieza(AQUI, "artex01", "", "Un pentester que piensa", serie="ANGEL ARTEX")
T = P.T
s = lambda f, d=0.0: round(T(f).s + d, 3)
e = lambda f, d=0.0: round(T(f).e + d, 3)
DIBUJO = "dibujo · cómo trabaja Angel ARTEX"


def foco(cx, cy, w, t=None, dur=None):
    """Clave de cámara directa: el centro (cx, cy) y el ANCHO visible w, en píxeles de la captura (zoom = 940 / w)."""
    k = {"cx": cx, "cy": cy, "w": w}
    if t is not None:
        k["t"] = round(t, 3)
    if dur is not None:
        k["dur"] = dur
    return k


aire = lambda b, d=10: (b[0] - d, b[1] - d, b[2] + d, b[3] + d)

grafo = P.imagen("grafo", AQUI / "web/grafo18.png")            # 2880x1800
inf = P.imagen("informe", AQUI / "web/informe31.png")          # 2880x8482
inter = P.imagen("intercept", AQUI / "web/sys_intercept.png")  # 3000x2400
seg = P.imagen("settings", AQUI / "web/sys_settings.png")      # 3000x5084

# ------------------------------------------------------------------ las marcas de la animación, de la voz
M = {
    "term": s("una terminal y"), "ataca": s("atacar tus sistemas"), "sola": s("sistemas sola", .4), "nombre": s("Esto es Angel"),
    "pentester": s("un pentester autónomo"), "escaner": s("No un escáner"), "conocidas": s("fallas conocidas"),
    "objetivo": s("Lee el objetivo"), "hipotesis": s("propone una hipótesis"), "prueba": s("la prueba"),
    "escribe": s("escribe cada paso"), "grafo": s("en un grafo"), "finA": s("Le di una", -.2),
    "iniB": s("Pero darle una", -.25), "darle": s("una terminal a"), "modelo": s("modelo de lenguaje"), "peligro": s("es peligroso"),
    "blinda": s("Por eso lo"), "prohibe": s("lo blindamos", .2), "finB": s("Antes de cada", -.2),
    "iniC": s("Y más candados", -.3), "candados": s("más candados"), "alcance": s("no se sale"),
    "ignora": s("ignora instrucciones escondidas"), "escondidas": s("escondidas en lo"), "caja": s("y cada prueba"),
    "destruye": s("se destruye al"), "finC": e("al terminar", .3),
    "iniD": s("prueba de verdad", -.2), "s1": s("prueba de verdad"), "s2": s("deja evidencia"), "s3": s("pide permiso para", .3),
    "final": s("para lo peligroso"), "fin": P.dur,
}
assert M["finA"] < M["iniB"] < M["finB"] < M["iniC"] < M["finC"] < M["iniD"] < M["fin"]
assert M["blinda"] + .45 < M["prohibe"], "la pluma baja antes de que el papel choque"

COMUN = dict(escena="artex01", m=M, etiqueta=DIBUJO)
P.grafico(0, M["finA"], "anim", entra=0, sonidos={
    "maquina": [[0.0, 2.2], [round(M["prueba"] - .5, 3), round(M["prueba"] + .3, 3)]],
    "tarjetas": [round(M["escaner"] - .2, 3), round(M["objetivo"] + .05, 3), round(M["objetivo"] + .45, 3), round(M["hipotesis"] + .1, 3),
                 round(M["escribe"] + .2, 3), round(M["escribe"] + .65, 3)],
    "vuelos": [round(M["prueba"] + .05, 3), round(M["prueba"] + .65, 3)],
    "sellos": [round(M["conocidas"] + .65, 3), round(M["grafo"] + .35, 3)]}, **COMUN)
P.grafico(M["iniB"], M["finB"], "anim", sonidos={
    "maquina": [[round(M["peligro"] - .1, 3), round(M["peligro"] + .55, 3)]], "vuelos": [round(M["peligro"] + .15, 3)],
    "sellos": [round(M["blinda"] + .4, 3), M["prohibe"]]}, **COMUN)
P.grafico(M["iniC"], M["finC"], "anim", sonidos={
    "sellos": [round(M["candados"] + .4, 3), round(M["candados"] + .6, 3), round(M["candados"] + .8, 3), round(M["escondidas"] + .3, 3)],
    "vuelos": [round(M["alcance"] + .2, 3), round(M["ignora"] - .05, 3)],
    "tarjetas": [round(M["alcance"] + .3, 3), round(M["caja"] + .2, 3)]}, **COMUN)
P.grafico(M["iniD"], P.dur, "anim", sonidos={
    "vuelos": [round(M["iniD"], 3)], "sellos": [M["s1"], M["s2"], M["s3"]]}, **COMUN)
P.acento(M["prohibe"], "rechazo")
P.acento(round(M["alcance"] + .75, 3), "rechazo")
P.acento(round(M["destruye"] + .3, 3), "fusion")
P.acento(round(M["s3"] + .1, 3), "ok")

# ================================================================ captura 1 · el grafo real, nodo por nodo
# nodos (px de grafo18): Inicio (782,937)-(1113,1116) · intención (1291,937)-(1622,1119) · Vulnerabilidad SQLi (1800,738)-(2130,916)
# Vulnerabilidad IDOR (1800,937)-(2130,1115) · Hecho (1800,1134)-(2130,1315) · Objetivos (2309,837)-(2639,1216)
G_INI, G_INT = (782, 937, 1113, 1116), (1291, 937, 1622, 1119)
G_SQLI, G_IDOR, G_HECHO = (1800, 738, 2130, 916), (1800, 937, 2130, 1115), (1800, 1134, 2130, 1315)
G_OBJ1, G_OBJ2 = (2309, 837, 2639, 1017), (2309, 1035, 2639, 1216)
G_AUT = (795, 1040, 1082, 1070)                                   # «AUTORIZADO (pruebas propias)»
c1, c2 = M["finA"], s("Severidad crítica", -.25)
t_solte, t_dos, t_sqli, t_idor = s("y lo solté"), s("encontró y confirmó"), s("una inyección SQL"), s("un acceso sin")
t_adiv, t_prob = s("No las adivinó"), s("las probó")
P.plano(c1, c2, grafo, etiqueta="Angel ARTEX · el grafo real de la auditoría (laboratorio)", fondo="#f3f4f6",
        cam=[foco(1708, 1026, 2100), foco(947, 1030, 500, t=c1 + .15, dur=.95),
             foco(1456, 1030, 520, t=t_solte - .1, dur=.7), foco(1965, 926, 560, t=t_dos - .25, dur=.8),
             foco(1965, 827, 470, t=t_sqli - .1, dur=.5), foco(1965, 1026, 470, t=t_idor - .1, dur=.55),
             foco(1965, 1040, 420, t=t_idor + 1.2, dur=2.6), foco(1965, 1224, 500, t=t_adiv - .15, dur=.6),
             foco(2474, 1026, 540, t=t_prob - .15, dur=.6)],
        resaltes=[(c1 + 1.0, t_solte - .1, aire(G_AUT, 8), .35),
                  (t_solte + .5, t_dos - .2, aire(G_INT), .25),
                  (t_dos + .7, t_sqli - .05, aire(G_SQLI), .35), (t_dos + .7, t_sqli - .05, aire(G_IDOR), .35),
                  (t_sqli, t_idor - .05, aire(G_SQLI), .4), (t_idor, t_adiv - .2, aire(G_IDOR), .4),
                  (t_adiv, t_prob - .1, aire(G_HECHO), .4),
                  (t_prob + .2, c2, aire(G_OBJ1), .3), (t_prob + .2, c2, aire(G_OBJ2), .3)])
P.rotulo(c1 + .3, t_solte - .1, "Inicio: laboratorio AUTORIZADO, pruebas propias.", "AUTORIZADO", chico=True)
P.rotulo(t_solte - .1, t_dos - .1, "Su intención: confirmar la inyección.", "intención", chico=True)
P.rotulo(t_dos - .1, t_sqli - .05, "Dos vulnerabilidades, confirmadas.", "Dos", chico=True)
P.rotulo(t_sqli - .05, t_idor - .05, "Inyección SQL en /buscar.", "Inyección SQL", chico=True)
P.rotulo(t_idor - .05, t_adiv - .15, "IDOR: cualquier recibo, sin permiso.", "sin permiso", chico=True)
P.rotulo(t_adiv - .15, c2 - .05, "Lo probó: objetivo cumplido.", "cumplido", chico=True)
P.acento(round(t_dos + .7, 3), "dato")

# ================================================================ captura 2 · el informe del hallazgo
# Estado (px de informe31): Severidad «crítica» (2570,583)-(2696,623) · Tipo «SQL Injection (UNION-based) — CWE-89» (2387,773)-(2751,842)
# «Pasos de reproducción» (672,756)-(1011,790) · «6 pasos · 0 paquetes» (673,893)-(930,927) · desde y=1002, los pasos (con chino)
c3 = M["iniB"]
t_cwe, t_pasos = s("CWE ochenta"), s("con los pasos")
I_SEV, I_CWE, I_PASOS = (2560, 575, 2706, 630), (2380, 766, 2758, 849), (662, 745, 1350, 937)
P.plano(c2, c3, inf, etiqueta="Angel ARTEX · el informe del hallazgo #31", fondo="#ffffff",
        tapas=[((652, 975, 2050, 1900), "#ffffff")],                 # los pasos traen etiquetas en chino: se enseña el encabezado
        cam=[foco(2436, 720, 900), foco(2436, 640, 640, t=c2 + .15, dur=.6),
             foco(2470, 805, 660, t=t_cwe - .2, dur=.55), foco(1000, 760, 760, t=t_pasos - .15, dur=.8),
             foco(960, 800, 680, t=t_pasos + .9, dur=2.0)],
        resaltes=[(c2 + .5, t_cwe - .1, aire(I_SEV, 4), .45), (t_cwe, t_pasos - .1, aire(I_CWE, 4), .45),
                  (t_pasos + .5, c3, aire(I_PASOS, 4), .35)])
P.rotulo(c2 + .2, t_cwe - .1, "Severidad: crítica.", "crítica", chico=True)
P.rotulo(t_cwe - .1, t_pasos - .1, "CWE-89: inyección SQL.", "CWE-89", chico=True)
P.rotulo(t_pasos - .1, c3 - .05, "Seis pasos para reproducirla.", "Seis pasos", chico=True)
P.acento(round(c2 + .55, 3), "dato")

# ================================================================ captura 3 · las reglas de interceptación, de regla en regla
# (px de sys_intercept) título (699,195)-(1188,234) · subtítulo (699,247)-(2703,278) · renglones: rm -rf y=817, dirs 908, mkfs 998,
# dd 1088, fork 1177, apagado 1268, matar 1358, shred 1447 · nombres x 806-1557 · «Prohibir» x 2655-2773 · regla 95 «Ampliación
# automática de alcance» y=1717, su patrón ^(add_company_scope|add_task…) x 2210-2620 y su «Solicitar» x 2655-2780
c4, c5 = M["finB"], M["iniC"]
t_regla, t_borra, t_proh, t_sal, t_pide = s("una regla decide"), s("Borrar o destruir"), s("prohibido"), s("Salirse del objetivo"), s("pide permiso a")
I_SUB, I_NOM, I_POL = (690, 238, 1730, 288), (790, 790, 1570, 1475), (2645, 790, 2785, 1475)
I_95N, I_95P = (645, 1690, 1600, 1745), (2200, 1690, 2790, 1745)
P.plano(c4, c5, inter, etiqueta="Angel ARTEX · reglas de interceptación de comandos", fondo="#ffffff",
        cam=[foco(1080, 250, 800), foco(1320, 262, 800, t=c4 + .6, dur=2.0),            # el título y la frase «se aplican las reglas»
             foco(1180, 1130, 860, t=t_borra - .15, dur=.7), foco(2470, 1130, 860, t=t_proh - .2, dur=.6),
             foco(1180, 1717, 860, t=t_sal - .15, dur=.6), foco(2480, 1717, 860, t=t_pide - .2, dur=.6)],
        resaltes=[(t_regla - .3, t_borra - .2, aire(I_SUB, 6), .35), (t_borra + .2, t_proh - .2, aire(I_NOM, 6), .3),
                  (t_proh, t_sal - .15, aire(I_POL, 6), .4), (t_sal + .2, t_pide - .2, aire(I_95N, 6), .4),
                  (t_pide, c5, aire(I_95P, 6), .4)])
P.rotulo(c4 + .2, t_borra - .15, "Antes de cada comando, las reglas.", "las reglas", chico=True)
P.rotulo(t_borra - .15, t_proh - .15, "Borrar, formatear, matar procesos…", "Borrar", chico=True)
P.rotulo(t_proh - .15, t_sal - .15, "Política: Prohibir.", "Prohibir", chico=True)
P.rotulo(t_sal - .15, t_pide - .15, "Ampliar el alcance de la auditoría…", "alcance", chico=True)
P.rotulo(t_pide - .15, c5 - .05, "…Solicitar: lo decide un humano.", "Solicitar", chico=True)
P.acento(round(t_proh + .1, 3), "rechazo")

# ================================================================ captura 4 · el panel de seguridad: Spotlighting y la caja efímera
# (px de sys_settings) Spotlighting: nombre (1192,868)-(1640,897), descripción hasta x 2804, interruptor ENCENDIDO (2824,861)-(2893,901)
# Sandbox de workers · ephemeral (1194,1287)-(2032,1360). Hard Scope (interruptor APAGADO en (2828,699)-(2893,731)): fuera de cuadro.
c6, c7 = M["finC"], M["iniD"]
t_listo, t_disc = s("No lo hicimos"), s("Lo hicimos disciplinado")
S_SPOT, S_TOG, S_SAND = (1180, 862, 2820, 942), (2815, 858, 2905, 908), (1185, 1296, 2040, 1356)
P.plano(c6, c7, seg, etiqueta="Angel ARTEX · panel de seguridad (encendido en esta instancia)", fondo="#ffffff",
        tapas=[((1150, 688, 2920, 822), "#ffffff")],                  # Hard Scope está APAGADO aquí: su renglón no se enseña
        cam=[foco(1520, 960, 680), foco(2640, 905, 520, t=t_listo - .3, dur=.7),
             foco(1625, 1326, 860, t=t_disc - .3, dur=.7)],
        resaltes=[(c6 + .25, t_listo - .3, aire(S_SPOT, 4), .35), (t_listo + .2, t_disc - .3, aire(S_TOG, 4), .45),
                  (t_disc + .2, c7, aire(S_SAND, 4), .4)])
P.rotulo(c6 + .2, t_disc - .25, "Spotlighting anti-inyección: encendido.", "encendido", chico=True)
P.rotulo(t_disc - .25, c7 - .05, "Sandbox de workers: efímero.", "efímero", chico=True)
P.acento(round(t_listo + .25, 3), "ok")

P.guarda()
anim = M["finA"] + (M["finB"] - M["iniB"]) + (M["finC"] - M["iniC"]) + (P.dur - M["iniD"])
print(f"A 0→{M['finA']} · grafo {c1}→{c2} · informe {c2}→{c3} · B {M['iniB']}→{M['finB']} · reglas {c4}→{c5} · "
      f"C {M['iniC']}→{M['finC']} · panel {c6}→{c7} · D {M['iniD']}→{P.dur:.2f}")
print(f"animación {anim:.1f} s de {P.dur:.1f} ({anim / P.dur:.0%})")
