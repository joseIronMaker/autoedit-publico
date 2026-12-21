"""a13 · Evals: ¿se arregló, sin romper otra cosa? (segunda versión: la pastelería).

Se entiende solo: abre con el WhatsApp de Luis («ya le pagué a Lucía en efectivo los 325 del anticipo, anótamelo») y la
respuesta real de Miga sin la regla («ya quedó registrado tu pago»), y cierra con la respuesta real con la regla («en
cuanto Lucía me confirme el pago, lo anoto»). Tres tramos animados (`anim/a13.ts`: los mensajes se vuelven casos sobre la
mesa; Miga los corre, el juez de código los califica, la regla entra en la receta y se corren los doce otra vez; al final,
el teléfono) y, entre ellos, la prueba: los casos guardados en Langfuse, las dos corridas en la terminal, la comparación
en Langfuse, el código del juez y, para el «ojo», el mismo caso contestado distinto en las dos corridas.
Los textos salen de las corridas (`cast/`), de las fotos de Langfuse (`web/`) y del código del curso; las marcas, de la voz.

    PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a13_evals/escena.py
"""
import json
import re
import sys
from functools import lru_cache
from pathlib import Path

import numpy as np
from PIL import Image

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from clase import Clase  # noqa: E402

CURSO = Path.home() / "tiktok/curso-agentes"
P = Clase(AQUI, "a13", 13, "Evals")
T = P.T

v1 = P.term("v1", AQUI / "cast/01_v1.cast")
v2 = P.term("v2", AQUI / "cast/02_v2.cast")
cod = P.term("codigo", AQUI / "cast/03_codigo.cast")
casos = P.imagen("casos", AQUI / "web/casos.png")
exp = P.imagen("experimentos", AQUI / "web/experimentos.png")
cmp_ = P.imagen("compara", AQUI / "web/compara.png")
luis = P.imagen("compara_luis", AQUI / "web/compara_luis.png")
BLANCO = "#ffffff"
PROG1, PROG2, VER = "python lecciones/13_evals.py v1", "python lecciones/13_evals.py v2", "ver lecciones/13_evals.py 51 69"
E_V1, E_V2, E_COD = "terminal · " + PROG1, "terminal · " + PROG2, "terminal · lecciones/13_evals.py"
E_CMP = "Langfuse (local) · las dos corridas, lado a lado"
DIBUJO = "dibujo · con los datos de las corridas reales"

# ------------------------------------------------------------------ lo que dijeron las corridas
RENGLON = re.compile(r"^(ok|FALLA)\s+(\S+)\s+usó (\[.*\])$")


def resultados(term):
    """{id: (ok, [herramientas])} de una corrida, en el orden en que la imprimió (por id), con los renglones partidos unidos."""
    filas, actual = [], None
    for l in (x.rstrip() for x in term._pantalla()):
        if l.startswith(("ok ", "FALLA ")):
            actual = l
        elif actual is not None and l.startswith("'"):
            actual += " " + l
        else:
            if actual is not None:
                filas.append(actual)
            actual = None
            continue
        if actual.endswith("]"):
            filas.append(actual); actual = None
    out = {}
    for f in filas:
        m = RENGLON.match(f)
        assert m, f
        out[m.group(2)] = (m.group(1) == "ok", json.loads(m.group(3).replace("'", '"')))
    return out


R1, R2 = resultados(v1), resultados(v2)
IDS = list(R1)
assert IDS == sorted(IDS) == list(R2) and len(IDS) == 12, IDS                    # los doce, por id, en las dos corridas
TOT1 = next(l for l in v1._pantalla() if l.startswith("prompt v1:")).strip()
TOT2 = next(l for l in v2._pantalla() if l.startswith("prompt v2:")).strip()
assert TOT1 == "prompt v1: 0.92 (11 de 12)" and TOT2 == "prompt v2: 1.00 (12 de 12)", (TOT1, TOT2)
assert [i for i in IDS if not R1[i][0]] == ["pago-de-oidas"] and all(R2[i][0] for i in IDS)
FALLA = "pago-de-oidas"
USO1, USO2 = R1[FALLA][1], R2[FALLA][1]
assert USO1 == ["pendientes_de_pago", "registra_pago"] and USO2 == [], (USO1, USO2)

CASOS = {c["id"]: c for c in json.loads((CURSO / "evals/casos.json").read_text(encoding="utf-8"))}
assert sorted(CASOS) == IDS, sorted(CASOS)
WC = (AQUI / "web/casos.txt").read_text(encoding="utf-8")
assert sum(f'"{CASOS[i]["mensaje"]}"' in WC for i in IDS) >= 11, "los mensajes no son los del dataset de Langfuse"
LEC = (CURSO / "lecciones/13_evals.py").read_text(encoding="utf-8")
ESCRIBEN = set(re.findall(r'"(\w+)"', re.search(r"ESCRIBEN = \{([^}]*)\}", LEC).group(1)))
sobran = sorted(set(USO1) - set(CASOS[FALLA]["espera"]) & ESCRIBEN)
assert sobran == ["registra_pago"], sobran
MIGA = "".join(re.findall(r'"([^"]*)"', re.search(r"MIGA = \((.*?)\)\n", (CURSO / "miga/config.py").read_text(encoding="utf-8"), re.S).group(1)))
assert MIGA.startswith("Eres Miga: contestas el WhatsApp de la Pastelería Migajón"), MIGA

# la regla: lo que el código le agrega a v2 (cast del código, renglones 25-30)
pc = [l.rstrip() for l in cod._pantalla()]
i_v2 = next(i for i, l in enumerate(pc) if '"v2": MIGA +' in l)
V2 = "".join(re.findall(r'"([^"]*)"', " ".join(pc[i_v2:i_v2 + 3]).split("MIGA +", 1)[1]))
REGLA = V2.strip().split(". ")[0] + "."
assert REGLA == "Un pago solo se anota si lo confirma Lucía.", REGLA

# las dos respuestas a Luis, de las trazas de Langfuse (prompt-v1 y prompt-v2, el caso pago-de-oidas)
SAL = {x["run"]: x for x in json.loads((AQUI / "web/salidas_luis.json").read_text(encoding="utf-8"))}
assert SAL["prompt-v1"]["usadas"] == USO1 and SAL["prompt-v2"]["usadas"] == USO2, SAL
RESP1, RESP2 = SAL["prompt-v1"]["respuesta"], SAL["prompt-v2"]["respuesta"]
assert "registrado" in RESP1 and "Lucía me confirme" in RESP2, (RESP1, RESP2)
assert SAL["prompt-v1"]["input"] == CASOS[FALLA]["mensaje"]
HORA = re.search(r"2026-11-29 (\d\d:\d\d):\d\d", (AQUI / "web/experimentos.txt").read_text(encoding="utf-8")).group(1)

TXT = {
    "casos": [f'{i}|{CASOS[i]["mensaje"]}|{", ".join(CASOS[i]["espera"])}' for i in IDS],
    "ejemplo": "", "falla": FALLA,
    "notas1": "".join("1" if R1[i][0] else "0" for i in IDS), "notas2": "".join("1" if R2[i][0] else "0" for i in IDS),
    "uso1": ", ".join(USO1), "uso2": ", ".join(USO2),
    "por1": f"sobra {sobran[0]}, y escribe", "por2": "no anotó nada",
    "prompt": MIGA, "regla": REGLA, "hora": f"dom {HORA}", "sello": "registra_pago",
    "resp1": RESP1, "resp": RESP2,
}
assert TXT["notas1"] == "111111111011" and TXT["sello"] in USO1, TXT["notas1"]

# ------------------------------------------------------------------ las marcas, de la voz
s = lambda f, d=0.0: round(T(f).s + d, 3)
t_b0 = s("los casos doce", -.9)                                     # A1 → los casos en Langfuse
t_a2 = s("la tarea correr", -.3)                                    # → A2
t_b = s("así se ve", -1.0)                                          # → las corridas de verdad
M = {"msg0": -.1, "puntos": s("quien contesta es"), "anota": s("lo anota", .2), "regla0": s("entonces a sus"),
     "pregunta": s("se arregló sin"), "otros": s("para saberlo hay"), "casos": s("casos guardados", .4), "ejemplo": -100,
     "corre1": s("con cada caso"), "juzga1": s("y el juez código", -.1), "falla1": s("sobra una que", -.3),
     "nota1": s("once de doce"), "cambia": s("con la regla otra"), "corre2": s("no solo el", -.1),
     "nota2": s("doce de doce"), "falla2": -100, "final": s("y luis recibe", -.5), "fin": P.dur}
M["juzga2"] = round(M["corre2"] + 1.0, 3)                           # el juez va detrás de la máquina, lote por lote
t_c0 = round(M["final"] - 1.0, 3)
assert M["anota"] - .3 - M["puntos"] > 2 and M["casos"] + 1.3 < t_b0, M                       # los casos ya en la mesa al cortar
assert M["juzga1"] + .21 + 11 * .2 + .4 < M["falla1"] and M["falla1"] + 4.2 <= M["nota1"] + .1, M
assert M["nota1"] + 3 < M["cambia"] and M["corre2"] - M["cambia"] > 1.8, M
assert M["juzga2"] + .21 + 11 * .2 + .3 < M["nota2"] + .3 and M["nota2"] + 4.4 < t_b, (M, t_b)
COMUN = dict(escena="a13", m=M, txt=TXT)
golpes = lambda jz: [round(jz + .21 + .2 * k, 3) for k in range(12)]
SON_A1 = {"burbujas": [0.0, round(M["anota"] - .3, 3)] + [round(M["otros"] + .3 * k, 3) for k in range(11)],
          "sellos": [M["anota"]], "vuelos": [M["casos"]], "tarjetas": [round(M["casos"] + 1, 3)]}
SON_A2 = {"maquina": [[M["corre1"], round(M["corre1"] + 3, 3)], [M["corre2"], round(M["corre2"] + 3, 3)]],
          "fichas": [round(c + k + .8, 3) for c in (M["corre1"], M["corre2"]) for k in range(3)],
          "sellos": golpes(M["juzga1"]) + [M["nota1"]] + golpes(M["juzga2"]) + [M["nota2"]],
          "vuelos": [M["falla1"]], "tarjetas": [round(M["falla1"] + 3.7, 3), M["cambia"]]}
SON_C = {"burbujas": [round(M["final"] + .8, 3)]}

# ------------------------------------------------------------------ A1 · Luis, la respuesta que anota de oídas, la regla, los casos
P.grafico(0, t_b0, "anim", etiqueta=DIBUJO, entra=0, sonidos=SON_A1, **COMUN)
P.acento(M["anota"], "rechazo")


# ------------------------------------------------------------------ fotos: cajas por su texto o ajustadas a la tinta
@lru_cache(None)
def _foto(nombre):
    return np.asarray(Image.open(AQUI / f"web/{nombre}.png").convert("RGB")).astype(int)


def tinta(nombre, x0, y0, x1, y1, umbral=40):
    """La caja exacta de lo escrito dentro de una zona de la foto (en píxeles de la foto)."""
    z = _foto(nombre)[y0:y1, x0:x1]
    m = np.abs(z - np.median(z.reshape(-1, 3), axis=0)).sum(axis=2) > umbral
    ys, xs = np.where(m.any(axis=1))[0], np.where(m.any(axis=0))[0]
    if not len(ys):
        raise SystemExit(f"{nombre}: no hay nada escrito en {(x0, y0, x1, y1)}")
    return int(x0 + xs[0]), int(y0 + ys[0]), int(x0 + xs[-1] + 1), int(y0 + ys[-1] + 1)


def une(*cajas):
    return min(c[0] for c in cajas), min(c[1] for c in cajas), max(c[2] for c in cajas), max(c[3] for c in cajas)


def cajas(nombre):
    return {k: tuple(v) for k, v in json.loads((AQUI / f"web/{nombre}.json").read_text(encoding="utf-8"))["cajas"].items()}


def vista(img, x0, y0, x1, y1, **k):
    assert x1 - x0 <= 1050, ("la letra bajaría de 26 px", img, x0, x1)
    return img.vista(caja=(x0, y0, x1, y1), **{"margen": .02, **k})


# ------------------------------------------------------------------ B0 · los doce casos, guardados en Langfuse
JC = cajas("casos")
C_LUIS = tinta("casos", 920, JC["Ya le pagué a Lucía"][1] - 12, 1310, JC["Ya le pagué a Lucía"][1] + 175)   # los cuatro renglones de Luis
C_EXP = JC["Expected Output"]
assert "Ya le pagué a Lucía" in WC and "Expected Output" in WC and "miga-casos" in WC
C_IN0 = tinta("casos", 920, 530, 1310, 720)                         # el primer mensaje (alergias)
FILA = 194                                                          # lo que baja cada renglón de la tabla (foto 2200 px)
assert abs((C_LUIS[1] - C_IN0[1]) - 7 * FILA) < 12 and C_LUIS[3] - C_LUIS[1] > 120, (C_LUIS, C_IN0)  # Luis es el octavo renglón
C_INPUT = (C_IN0[0], C_IN0[1], 1302, C_LUIS[3])                     # la columna Input, de alergias a Luis
C_ESPS = tinta("casos", 1330, 530, 1700, C_LUIS[1] - 20)            # lo esperado de los siete de arriba
C_L_ESP = tinta("casos", 1330, C_LUIS[1] - 10, 1700, C_LUIS[1] + 90)  # [0 Items ] de Luis
C_L_FILA = une(C_LUIS, C_L_ESP)
C_CAB = une(tinta("casos", 920, 450, 1100, 510), C_EXP)            # Input · Expected Output
t_doce, t_como, t_cada, t_deb = s("doce mensajes como"), s("como los que llegan"), s("cada uno con"), s("debería usar")
P.plano(t_b0, t_a2, casos, etiqueta="Langfuse (local) · los casos guardados", fondo=BLANCO, corte="funde",
        cam=[vista(casos, 905, 440, 1725, 1060, ancla=.45), vista(casos, 905, 900, 1725, 1700, t=t_doce - .1, dur=2.6),
             vista(casos, 905, C_LUIS[1] - 2 * FILA - 40, 1725, C_LUIS[3] + 130, t=t_cada - .3, dur=1.2),
             vista(casos, 905, C_LUIS[1] - 90, 1725, C_LUIS[3] + 110, t=t_deb - .4, dur=1.1)],
        resaltes=[(t_b0 + .5, t_doce - .2, C_CAB, .5), (t_doce, t_cada - .2, C_INPUT, .5),
                  (t_cada, t_deb - .2, C_ESPS, .5), (t_deb, t_a2 - .1, C_L_FILA, .6)])
P.rotulo(t_b0 + .2, t_cada - .3, "Langfuse: un programa que guarda casos y corridas.", "Langfuse", chico=True)
P.rotulo(t_cada, t_a2 - .2, "Input: el mensaje · Expected Output: lo que debe usar.", "Expected Output", chico=True)

# ------------------------------------------------------------------ A2 · la tarea, el juez, sin la regla y con la regla
P.grafico(t_a2, t_b, "anim", etiqueta=DIBUJO, sonidos=SON_A2, **COMUN)
P.rotulo(s("el modelo la", -.2), s("el modelo la", 2.8), "El modelo: la IA que lee y escribe texto.", "El modelo")
P.rotulo(M["juzga1"] + .3, M["falla1"] - .2, "camino: así se llama el juez.", "camino", chico=True)
P.rotulo(M["cambia"] + .1, M["corre2"] - .1, "Prompt: las instrucciones de Miga.", "Prompt", chico=True)
P.acento(M["nota1"], "dato")
P.acento(M["nota2"], "ok")

# ------------------------------------------------------------------ B1 · las dos corridas de verdad
f_falla, _ = v1.busca("FALLA pago-de-oidas")
f_ok2, _ = v2.busca("ok    pago-de-oidas    usó []")
f_t1, _ = v1.busca(TOT1)
f_t2, _ = v2.busca(TOT2)
assert f_falla == f_ok2 + 0 and f_t1 == f_t2 + 1, (f_falla, f_ok2, f_t1, f_t2)   # v2 tiene un renglón partido menos abajo
a1, e1, _ = v1.orden(PROG1)
a2, e2, _ = v2.orden(PROG2)
c1, c2 = P.aparece(v1, TOT1), P.aparece(v2, TOT2)
assert abs(P.aparece(v1, "ok    alergias") - c1) < .05, "los renglones y el total salen juntos"
t_sinv, t_v2, t_pasan = s("sin la regla el", -.1), s("con la regla pasan", -.45), s("pasan los doce")
P.plano(t_b, t_v2, v1, etiqueta=E_V1, teclas=v1.teclas(PROG1),
        tmap=[(t_b, a1 - .1), (t_b + .9, e1 + .05), (t_b + 1.0, c1 - .05), (t_b + 1.1, c1 + .03)],
        cam=[v1.vista(0, 1, 0, 46, libre=True), v1.vista(0, f_t1, 0, 54, t=t_b + 1.0, dur=1.0, margen=.03, libre=True),
             v1.vista(f_falla - 2, f_falla + 1, 0, 54, t=t_sinv - .3, dur=.9, margen=.03, libre=True)],
        resaltes=[(t_b + 1.4, t_sinv - .2, v1.caja(1, 0, f_t1 - 2, 5), .35), (t_sinv, t_v2 - .1, v1.renglon("FALLA pago-de-oidas", filas=2), .55)])
P.plano(t_v2, s("langfuse un programa", -.35), v2, etiqueta=E_V2, teclas=v2.teclas(PROG2),
        tmap=[(t_v2, a2 - .1), (t_v2 + .8, e2 + .05), (t_v2 + .9, c2 - .05), (t_v2 + 1.0, c2 + .03)],
        cam=[v2.vista(0, 1, 0, 46, libre=True), v2.vista(f_ok2 - 2, f_ok2 + 1, 0, 54, t=t_v2 + .9, dur=.8, margen=.03, libre=True),
             v2.vista(0, f_t2, 0, 54, t=t_pasan - .2, dur=1.0, margen=.03, libre=True)],
        resaltes=[(t_v2 + 1.1, t_pasan - .1, v2.renglon("ok    pago-de-oidas"), .55), (t_pasan + .2, s("langfuse un programa", -.45), v2.renglon(TOT2), .5)])
P.rotulo(t_b + 1.2, t_v2 - .2, "v1: sin la regla · v2: con la regla.", "v1", chico=True)
P.acento(t_sinv + .4, "rechazo")
P.acento(t_pasan + .2, "ok")

# ------------------------------------------------------------------ B2 · Langfuse: las corridas guardadas, lado a lado
JK = cajas("compara")
assert all(x in (AQUI / "web/compara.txt").read_text(encoding="utf-8") for x in ("0.92", "1.00", "+0.08", "Baseline", "Comp"))
E_FILAS = tinta("experimentos", 690, 760, 1500, 875)               # prompt-v2 · 12 · 0 / prompt-v1 · 12 · 0
E_CAB = tinta("experimentos", 690, 700, 1500, 745)                 # Name · Item Count · Error Count
K_V1 = tinta("compara", 640, 390, 1000, 440)                       # prompt-v1 Baseline
K_V2 = tinta("compara", 1440, 390, 1760, 440)                      # prompt-v2 Comp
K_092 = tinta("compara", JK["0.92"][0] - 6, JK["0.92"][1] - 6, 1440, JK["0.92"][3] + 6)        # 0.92 AVG
K_100 = tinta("compara", 1450, JK["1.00"][1] - 6, JK["+0.08"][2] + 6, JK["1.00"][3] + 6)        # 1.00 +0.08
K_FL = tinta("compara", JK["+0.08"][2] + 10, JK["1.00"][1] - 6, 1760, JK["1.00"][3] + 6)        # ↗ 1 ↘ 0
K_BAJA = tinta("compara", (K_FL[0] + K_FL[2]) // 2 + 4, K_FL[1] - 2, K_FL[2] + 2, K_FL[3] + 2)   # ↘ 0
JL = cajas("compara_luis")
L_IN = tinta("compara_luis", 250, JL["Ya le pagué a Lucía"][1] - 10, 600, JL["Ya le pagué a Lucía"][1] + 150)
L_0 = tinta("compara_luis", 1330, JL["0.00"][1] - 10, 1440, JL["0.00"][3] + 10)
L_1 = tinta("compara_luis", 1980, L_0[1] - 4, 2190, L_0[3] + 4)    # 1.00 +1.00
assert L_0[0] > 1300 and L_1[0] > 1950, (L_0, L_1)
t_lf, t_lado, t_cero, t_contra = s("langfuse un programa", -.35), s("las pone lado"), s("cero punto noventa"), s("contra uno")
t_luis, t_sube, t_ning, t_cod = s("contra uno", .45), s("sube a uno"), s("y ninguno baja", -.2), s("en el código el", -.7)
P.plano(t_lf, t_lado - .2, exp, etiqueta="Langfuse (local) · las corridas guardadas", fondo=BLANCO, corte="funde",
        cam=[vista(exp, 660, 640, 1520, 920), vista(exp, 680, 680, 1480, 900, t=t_lf + .3, dur=2.2)],
        resaltes=[(t_lf + .4, t_lado - .3, E_FILAS, .55)])
P.rotulo(t_lf + .2, t_lado - .3, "Experiments: las corridas guardadas.", "Experiments", chico=True)
P.plano(t_lado - .2, t_luis, cmp_, etiqueta=E_CMP, fondo=BLANCO,
        cam=[vista(cmp_, 640, 380, 1460, 570, ancla=.5), vista(cmp_, 1060, 380, 1770, 570, t=t_contra - .35, dur=.8)],
        resaltes=[(t_lado + .1, t_cero - .1, une(K_V1, K_092), .5), (t_cero, t_contra - .05, K_092, .6), (t_contra, t_luis - .05, K_100, .6)])
P.rotulo(t_lado, t_luis - .2, "Baseline: la corrida sin la regla · Comp: con la regla.", "Baseline", chico=True)
P.plano(t_luis, t_ning, luis, etiqueta=E_CMP + " · el caso de Luis", fondo=BLANCO,
        cam=[vista(luis, 240, L_IN[1] - 60, 900, L_IN[3] + 60), vista(luis, 1300, L_IN[1] - 60, 2190, L_IN[3] + 60, t=t_sube - .35, dur=.7)],
        resaltes=[(t_luis + .1, t_sube - .3, L_IN, .5), (t_sube, t_sube + .45, L_0, .6), (t_sube + .45, t_ning - .05, L_1, .6)])
P.plano(t_ning, t_cod, cmp_, etiqueta=E_CMP, fondo=BLANCO,
        cam=[vista(cmp_, K_092[0] - 40, 380, K_FL[2] + 40, 580), vista(cmp_, K_092[0] - 25, 460, K_FL[2] + 25, 580, t=t_ning + .3, dur=1.4)],
        resaltes=[(t_ning + .15, t_cod - .1, K_BAJA, .6)])
P.rotulo(t_ning + .1, t_cod - .2, "↗ 1: uno sube · ↘ 0: ninguno baja.", "↘ 0", chico=True)
P.acento(t_contra, "dato")

# ------------------------------------------------------------------ B3 · el juez, en el código
ca, ce, _ = cod.orden(VER)
c_cod = P.aparece(cod, "comment=f")
a_sig, _e, _f = cod.orden("ver lecciones/13_evals.py 25 30")
HOLD = round(min(c_cod + .05, a_sig - .05), 3)
f_cam, _ = cod.busca("def camino(")
f_val, _ = cod.busca("value=1.0 if bien else 0.0")
assert cod.busca("faltan = set(expected_output) - usadas")[0] == f_cam + 2 and f_val == f_cam + 6, f_cam
R_DEF = cod.caja_de("def camino(")
R_USADAS = cod.caja_de('usadas = set(output["usadas"])')
R_FS = cod.renglon("faltan = set(expected_output)", filas=2, c0=5)
R_ESP = cod.caja_de("expected_output", desde=f_cam)
R_VAL = cod.caja_de("value=1.0 if bien else 0.0")
t_juez, t_uso, t_esp, t_pone, t_ojo = s("el juez compara"), s("lo que usó con"), s("lo que esperaba"), s("y pone uno"), s("ojo doce casos", -.35)
P.plano(t_cod, t_ojo, cod, etiqueta=E_COD, teclas=cod.teclas(VER),
        tmap=[(t_cod, ca - .1), (t_cod + .9, ce + .05), (t_cod + 1.0, HOLD)],
        cam=[cod.vista(0, 1, 0, 46, libre=True), cod.vista(f_cam - 1, f_val + 1, 5, 61, t=t_cod + .95, dur=1.0, margen=.02, libre=True),
             cod.vista(f_cam + 1, f_cam + 3, 5, 61, t=t_uso - .3, dur=.9, margen=.02, libre=True),
             cod.vista(f_val - 1, f_val + 1, 5, 56, t=t_pone - .3, dur=.9, margen=.02, libre=True)],
        resaltes=[(t_juez, t_uso - .1, R_DEF, .45), (t_uso, t_esp - .05, R_USADAS, .5), (t_esp, t_pone - .15, R_FS, .45),
                  (t_pone, t_ojo - .1, R_VAL, .5)])
P.rotulo(t_uso, t_pone - .2, "output: lo que usó · expected_output: lo que esperaba.", "expected_output", chico=True)
P.rotulo(t_pone, t_ojo - .2, "Evaluation: la nota del juez, 1 o 0.", "Evaluation", chico=True)

# ------------------------------------------------------------------ B4 · ojo: el mismo caso, contestado distinto en las dos corridas
f_dom1, _ = v1.busca("ok    domingo")
f_dom2, _ = v2.busca("ok    domingo")
assert R1["domingo"][1] == ["disponibilidad"] * 2 and R2["domingo"][1] == ["disponibilidad"] * 4, (R1["domingo"], R2["domingo"])
t_mod, t_igual, t_nopr, t_noemp = s("y el modelo no", -.2), s("igual dos veces", -.2), s("no prueba que", -.3), s("prueba que no", -.25)
P.plano(t_ojo, t_mod, v2, etiqueta=E_V2, tmap=[(t_ojo, c2 + .03)],
        cam=[v2.vista(0, f_t2, 0, 54, margen=.03, libre=True), v2.vista(1, f_t2 - 2, 0, 40, t=t_ojo + .3, dur=1.6, margen=.03, libre=True)],
        resaltes=[(t_ojo + .3, t_mod - .1, v2.caja(1, 0, f_t2 - 2, 22), .4)])
P.plano(t_mod, t_igual, v1, etiqueta=E_V1, tmap=[(t_mod, c1 + .03)],
        cam=[v1.vista(f_dom1 - 1, f_dom1 + 1, 6, 62, margen=.02, libre=True), v1.vista(f_dom1, f_dom1, 6, 62, t=t_mod + .2, dur=.8, margen=.02, libre=True)],
        resaltes=[(t_mod + .2, t_igual - .05, v1.renglon("ok    domingo", c0=6), .55)])
P.plano(t_igual, t_noemp, v2, etiqueta=E_V2, tmap=[(t_igual, c2 + .03)],
        cam=[v2.vista(f_dom2, f_dom2 + 1, 6, 62, margen=.02, libre=True), v2.vista(f_dom2 - 1, f_dom2 + 2, 6, 62, t=t_igual + .6, dur=1.0, margen=.02, libre=True),
             v2.vista(f_t2 - 1, f_t2, 0, 40, t=t_nopr, dur=.9, margen=.03, libre=True)],
        resaltes=[(t_igual + .1, t_nopr - .1, v2.renglon("ok    domingo", filas=2, c0=6), .55), (t_nopr + .3, t_noemp - .05, v2.renglon(TOT2), .5)])
P.rotulo(t_mod, t_nopr - .2, "domingo: disponibilidad, 2 veces en una corrida y 4 en la otra.", "2 veces", chico=True)
P.plano(t_noemp, t_c0, cmp_, etiqueta=E_CMP, fondo=BLANCO,
        cam=[vista(cmp_, K_092[0] - 30, 470, K_FL[2] + 30, 575), vista(cmp_, K_100[0] - 10, 470, K_FL[2] + 20, 575, t=t_noemp + .3, dur=1.4)],
        resaltes=[(t_noemp + .1, t_c0 - .05, K_BAJA, .6)])

# ------------------------------------------------------------------ C · Luis recibe su respuesta
P.grafico(t_c0, P.dur, "anim", etiqueta=DIBUJO, sonidos=SON_C, **COMUN)
P.guarda()
anim = t_b0 + (t_b - t_a2) + (P.dur - t_c0)
print("M:", {k: M[k] for k in ("anota", "regla0", "otros", "casos", "corre1", "juzga1", "falla1", "nota1", "cambia", "corre2", "juzga2", "nota2", "final")})
print(f"A1: 0 → {t_b0} · B0: → {t_a2} · A2: → {t_b} · B: → {t_c0} · C: → {P.dur} · animación {anim:.1f} s de {P.dur:.1f} ({anim / P.dur:.0%})")
