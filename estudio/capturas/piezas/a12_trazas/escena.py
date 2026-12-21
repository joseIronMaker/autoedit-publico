"""a12 · Trazas: en qué se le fueron los doce segundos (segunda versión: la pastelería).

Se entiende solo: abre con el WhatsApp de Paty («¿cuánto cuesta un tres leches para 20, en dólares? Lo quiero el
domingo») que Miga tarda casi doce segundos en contestar, y cierra con la respuesta en el teléfono. Tres tramos animados
(`anim/a12.ts`: una cámara de cine graba cada vuelta de la comanda; luego los cuadros se vuelven los renglones de la
traza, con su barra de tiempo; al final, el costo y el teléfono) y, entre ellos, la prueba: la corrida en la terminal,
la traza real en Langfuse (corriendo en esta computadora), lo que entró y salió de cada paso, y el código.
Los textos y los tiempos de la animación salen de la traza real (`web/arbol.txt`); las marcas, de la voz.

    PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a12_trazas/escena.py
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

P = Clase(AQUI, "a12", 12, "Trazas")
T = P.T

cod = P.term("codigo", AQUI / "cast/01_codigo.cast")
corre = P.term("corre", AQUI / "cast/02_corre.cast")
arb = P.imagen("arbol", AQUI / "web/arbol.png")
PROG = "python lecciones/12_trazas.py"
BLANCO = "#ffffff"
E_ARB = "Langfuse (local) · la traza de esa corrida"
E_TERM = "terminal · " + PROG
DIBUJO = "dibujo · con los datos de la traza real"

# ------------------------------------------------------------------ lo que dijo la corrida (terminal) y su traza (Langfuse)
pant = [l.rstrip() for l in corre._pantalla()]
i_msg = next(i for i, l in enumerate(pant) if l.startswith("tú › "))
i_resp = next(i for i, l in enumerate(pant) if l.startswith("Hola."))
i_traza = next(i for i, l in enumerate(pant) if l.startswith("traza: "))
MSG = " ".join(pant[i_msg:i_resp])[len("tú › "):].replace("dólares ?", "dólares?")
RESP = re.sub(r"\s+", " ", " ".join(pant[i_resp:i_traza])).strip()
URL = pant[i_traza][len("traza: "):] + pant[i_traza + 1]
assert MSG == "¿Cuánto cuesta un tres leches para 20, en dólares? Lo quiero el domingo.", MSG
assert "sabado o para el lunes" in RESP and "/project/miga/traces/" in URL, (RESP, URL)

W = (AQUI / "web/arbol.txt").read_text(encoding="utf-8")
L = [l.strip() for l in W.splitlines()]
assert URL.endswith(L[5]), (URL, L[5])                              # la foto es la traza de ESA corrida
TOTAL_S, COSTO, TOKENS = L[6], L[7], L[8]                          # 11.68s · $0.004 · 2k tokens
assert re.fullmatch(r"[\d.]+s", TOTAL_S) and COSTO.startswith("$") and TOKENS.endswith("tokens"), (TOTAL_S, COSTO, TOKENS)
i0 = L.index("Graph") + 3                                          # el árbol: después de «LangGraph · 11.68s»
arbol_txt = L[i0:L.index("LangGraph", i0)]
pasos = []                                                         # (quién, segundos, costo) en el orden de la traza
for k, x in enumerate(arbol_txt):
    if x == "ChatGoogleGenerativeAI":
        pasos.append(("modelo", float(arbol_txt[k + 1].rstrip("s")), arbol_txt[k + 2]))
    elif x in ("catalogo", "disponibilidad", "tipo_de_cambio"):
        pasos.append((x, float(arbol_txt[k + 1].rstrip("s")), ""))
assert [p[0] for p in pasos] == ["modelo", "catalogo", "disponibilidad", "modelo", "tipo_de_cambio", "modelo"], pasos
resp_de = lambda ini: re.search(r"Response\s+(" + re.escape(ini) + r"[^\n]*)", W).group(1).strip()
R_CAT, R_DISP, R_CAMBIO = resp_de("Tres leches:"), resp_de("Error: los domingos"), resp_de("690 pesos =")
assert "mediano (20) $690" in R_CAT and "lunes 30 nov o martes 1 dic" in R_DISP, (R_CAT, R_DISP)
assert re.search(r"producto\s+tres leches", W) and re.search(r"dia\s+domingo", W) and re.search(r"moneda\s+USD\s+pesos\s+690", W)
SALIDA = re.search(r"\n(Hola\. El pastel[^\n]*)\n+(Respecto[^\n]*)", W)
assert re.sub(r"\s+", " ", SALIDA.group(1) + " " + SALIDA.group(2)) == RESP, "la respuesta de la terminal y la de la traza no son la misma"
DOLARES = re.search(r"= ([\d.]+) USD", R_CAMBIO).group(1)
modeloS = sum(s for q, s, _ in pasos if q == "modelo")
herrS = sum(s for q, s, _ in pasos if q != "modelo")
gen = [p for p in pasos if p[0] == "modelo"]
assert herrS < .5 and modeloS / float(TOTAL_S[:-1]) > .9, (herrS, modeloS)
f2 = lambda x: f"{x:.2f} s"
corto = lambda c: "$" + f"{float(c[1:]):.4f}"                      # $0.001118 → $0.0011

QUE = {"catalogo": "tres leches, 20 personas: $690", "disponibilidad": "domingo cerrado; propone lunes o martes",
       "tipo_de_cambio": f"690 pesos = {DOLARES} USD"}
assert "$690" in R_CAT and "domingos cerramos" in R_DISP and "lunes" in R_DISP and "martes" in R_DISP and DOLARES in R_CAMBIO
QUE_M = ["pide catalogo y disponibilidad", "pide tipo_de_cambio(USD, 690)", "escribe la respuesta"]
filas_txt, km = [], 0
for q, s_, c_ in pasos:
    if q == "modelo":
        filas_txt.append(f"modelo|{QUE_M[km]}|{f2(s_)}|{corto(c_)}"); km += 1
    else:
        filas_txt.append(f"{q}|{QUE[q]}|{f2(s_)}|")
primera = RESP[:RESP.index(" personas") + len(" personas")] + "…"   # la comanda teclea el principio de la respuesta
TXT = {
    "quien": "Paty", "hora": "dom 19:42", "msg0": MSG, "resp": RESP, "conf": primera, "queja": "",
    "espera": f"{float(TOTAL_S[:-1]):.1f}", "problema": f"tardó {float(TOTAL_S[:-1]):.1f} segundos en contestar:", "pregunta": "¿en qué se le fueron?",
    "pide1": 'pide → catalogo("tres leches") y disponibilidad("domingo")', "sello1": "$690 · domingo: cerrado",
    "pide2": 'pide → tipo_de_cambio("USD", 690)', "sello2": f"690 pesos = {DOLARES} USD",
    "pasos": filas_txt, "raro": 5, "marca": f2(gen[2][1]), "porque": "escribir la respuesta: el paso más largo", "aqui": "",
    "herr": f2(herrS), "costo": COSTO, "total": f"{TOTAL_S[:-1]} s · {TOKENS} · {COSTO}",
}
assert len(TXT["sello1"]) <= 24 and len(TXT["sello2"]) <= 24, TXT

# ------------------------------------------------------------------ las marcas, de la voz
s = lambda f, d=0.0: round(T(f).s + d, 3)
larga = lambda x: len(x) / 26
t_a1 = s("así se ve", -1.0)                                         # fin del tramo A
t_a2, t_b2 = s("las herramientas todas", -.5), s("y cada paso", -.8)   # el tramo de los renglones
t_c0 = s("toda la corrida", -.45)                                   # principio del tramo C
M = {"msg0": -.1, "puntos": 2.3, "tarde": s("y tarda casi"), "doce": s("doce segundos", .5), "rec": s("para verlo cada"),
     "p1": s("pide dos herramientas"), "p2": s("contestan al instante"), "p3": s("pide el tipo"), "p5": s("tercero escribe"),
     "traza": round(t_a2 + .1, 3), "tiempo": s("las herramientas todas", .2), "total": s("ahí está la"), "raro": s("casi todo el"),
     "costo": s("toda la corrida"), "final": s("y paty recibe", -.5), "fin": P.dur}
M["p4"] = round(M["p3"] + larga(TXT["pide2"]) + .4, 3)
M["p5"] = round(max(M["p5"], M["p4"] + .8), 3)
M["corta"] = round(M["p5"] + larga(TXT["conf"]) + .4, 3)
M["lee"] = M["traza"]
M["filas"] = [M["raro"] if q == "modelo" else round(M["tiempo"] + .3, 3) for q, _, _ in pasos]
assert M["p1"] + larga(TXT["pide1"]) + .3 < M["p2"] and M["p4"] + .5 < M["p5"], M
assert M["p5"] + larga(TXT["conf"]) + .4 < t_a1, (M["p5"], t_a1)          # la respuesta se ve tecleada entera
assert M["tiempo"] < M["total"] < M["raro"] < t_b2 and M["costo"] < M["final"], M

fichas = [round(M["p1"] + larga(TXT["pide1"]) + .2, 3), round(M["p2"] + .5, 3), round(M["p3"] + larga(TXT["pide2"]) + .2, 3), round(M["p4"] + .5, 3),
          round(M["p5"] + larga(TXT["conf"]) + .2, 3)]
SON_A = {"burbujas": [0.0], "maquina": [[M["p1"], round(M["p1"] + larga(TXT["pide1"]), 3)], [M["p3"], round(M["p3"] + larga(TXT["pide2"]), 3)],
                                         [M["p5"], round(M["p5"] + larga(TXT["conf"]), 3)]],
         "sellos": [M["p2"], M["p4"]], "fichas": fichas, "vuelos": [M["rec"]]}
SON_A2 = {"vuelos": [M["traza"]], "fichas": sorted(set(M["filas"])), "sellos": [round(M["raro"] + .4, 3)]}
SON_C = {"tarjetas": [M["costo"]], "burbujas": [round(M["final"] + .8, 3)]}
COMUN = dict(escena="a12", m=M, txt=TXT)

# ------------------------------------------------------------------ A · la plática que tardó; la cámara graba cada paso
P.grafico(0, t_a1, "anim", etiqueta=DIBUJO, entra=0, sonidos=SON_A, **COMUN)
P.rotulo(M["rec"] + 1.0, M["p1"] - .3, "El modelo: la IA que lee y escribe texto.", "El modelo")   # ya con la máquina a la vista
P.acento(M["doce"] - .4, "dato")


# ------------------------------------------------------------------ B1 · la corrida de verdad, y su traza en Langfuse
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


JA = {k: tuple(v) for k, v in json.loads((AQUI / "web/arbol.json").read_text(encoding="utf-8"))["cajas"].items()}
y_cat, y_disp, y_tipo = JA["catalogo"][1], JA["disponibilidad"][1], JA["tipo_de_cambio"][1]
PASO = y_disp - y_cat                                              # lo que ocupa un paso de herramienta (dos renglones)
assert PASO == 192, PASO
A_CAB = tinta("arbol", 120, 180, 500, 232)                         # 11.68s  $0.004  2k tokens
A_RAIZ = tinta("arbol", 120, 360, 400, 440)                        # LangGraph · 11.68s
# cada paso del árbol son cuatro renglones (model · tiempo · ChatGoogleGenerativeAI · tiempo y costo) o dos por herramienta
A_M1 = tinta("arbol", 150, y_cat - 300, 600, y_cat - 112)                            # model 3.85s · ChatGoogleGenerativeAI 3.84s $0.001118
A_T1 = tinta("arbol", 150, y_cat - 100, 600, y_cat + 75)                             # tools · catalogo 0.00s
A_T2 = tinta("arbol", 150, y_disp - 100, 600, y_disp + 75)                           # tools · disponibilidad 0.00s
A_M2 = tinta("arbol", 150, y_disp + 90, 600, y_tipo - 112)                           # model 2.45s · … $0.000849
A_T3 = tinta("arbol", 150, y_tipo - 100, 600, y_tipo + 75)                           # tools · tipo_de_cambio 0.28s
A_M3 = tinta("arbol", 150, y_tipo + 90, 600, y_tipo + 90 + 2 * PASO - 20)           # model 5.10s · … 5.09s $0.001833
G1 = tinta("arbol", 240, JA["3.84s"][1] - 8, 520, JA["3.84s"][3] + 8)               # 3.84s $0.001118
G3 = tinta("arbol", 240, JA["5.09s"][1] - 8, 520, JA["5.09s"][3] + 8)               # 5.09s $0.001833
G2 = tinta("arbol", 240, A_M2[3] - 40, 520, A_M2[3] + 4)                             # 2.45s $0.000849 (el último renglón de M2)
ARBOL = une(A_RAIZ, A_M3)
for nombre, caja in dict(A_M1=A_M1, A_T1=A_T1, A_T2=A_T2, A_M2=A_M2, A_T3=A_T3, A_M3=A_M3).items():
    assert caja[3] - caja[1] > 60, (nombre, caja)
assert A_M1[3] < A_T1[1] < A_T2[1] < A_M2[1] < A_T3[1] < A_M3[1] and G1[1] < G2[1] < G3[1], (A_M1, A_T1, A_T2, A_M2, A_T3, A_M3)


def arbol(y0, y1, x0=104, x1=740, **k):
    return arb.vista(caja=(x0, y0, x1, y1), **{"margen": .02, **k})


a, e, _ = corre.orden(PROG)
c_msg, c_resp, c_traza = P.aparece(corre, "tú › "), P.aparece(corre, "Hola. El pastel"), P.aparece(corre, "traza:")
t_lang, t_aqui, t_cada = s("en langfuse un"), s("y aquí corre"), s("cada renglón es")
t_tres, t_38, t_24, t_51 = s("las tres llamadas"), s("tres punto ocho"), s("dos punto cinco"), s("y cinco punto")
F_TRAZA = corre.renglon("traza:", filas=2)
P.plano(t_a1, t_cada - .3, corre, etiqueta=E_TERM,
        tmap=[(t_a1, a - .1), (t_a1 + .9, e + .05), (t_a1 + 1.0, c_msg + .05), (t_a1 + 1.8, c_resp - .05), (t_a1 + 1.9, c_traza + .1)],
        teclas=corre.teclas(PROG),
        cam=[corre.vista(0, 2, 0, 46, libre=True), corre.vista(0, 3, 0, 54, t=t_a1 + .8, dur=.9, libre=True),
             corre.vista(i_resp - 2, i_traza + 1, 0, 54, t=t_a1 + 1.8, dur=1.0, margen=.04, libre=True),
             corre.vista(i_resp, i_traza + 1, 0, 52, t=t_lang - .2, dur=1.6, libre=True),
             corre.vista(i_traza, i_traza + 1, 0, 40, t=t_aqui - .3, dur=1.2, libre=True)],
        resaltes=[(t_a1 + 2.2, t_aqui - .2, F_TRAZA, .4), (t_aqui, t_cada - .45, corre.caja_de("http://localhost:3000"), .45)])
P.rotulo(t_a1 + 2.0, t_aqui - .25, "Langfuse: un programa que guarda trazas.", "Langfuse")
P.rotulo(t_aqui, t_cada - .4, "localhost: esta misma computadora.", "localhost", chico=True)

P.plano(t_cada - .3, t_a2, arb, etiqueta=E_ARB, fondo=BLANCO, corte="funde",
        cam=[arbol(150, 900, x0=96, x1=978, ancla=.42), arbol(A_RAIZ[1] - 40, A_T2[3] + 30, t=t_cada + .2, dur=1.2),     # baja por los pasos
             arbol(A_M2[1] - 120, A_M3[3] + 40, t=t_cada + 1.6, dur=1.7),
             arbol(A_M1[1] - 80, A_M1[3] + 140, t=t_38 - .5, dur=.8),
             arbol(A_M2[1] - 80, A_M2[3] + 140, t=t_24 - .4, dur=.7),
             arbol(A_M3[1] - 120, A_M3[3] + 80, t=t_51 - .3, dur=.7)],
        resaltes=[(t_cada + .3, t_tres - .2, ARBOL, .55), (t_tres, t_38 - .1, une(G1, G2, G3), .55),
                  (t_38 - .05, t_24 - .1, G1, .6), (t_24 - .05, t_51 - .05, G2, .6), (t_51, t_a2 - .05, G3, .6)])
P.rotulo(t_cada, t_tres - .3, "model: llamada al modelo · tools: herramientas", "model", chico=True)
P.rotulo(t_tres, t_a2 - .2, "ChatGoogleGenerativeAI: el modelo, Gemini.", "ChatGoogleGenerativeAI", chico=True)
P.acento(t_51, "dato")

# ------------------------------------------------------------------ A2 · los renglones: casi todo el tiempo, el modelo
P.grafico(t_a2, t_b2, "anim", etiqueta=DIBUJO, sonidos=SON_A2, **COMUN)
P.acento(M["raro"] + .3, "dato")

# ------------------------------------------------------------------ B2 · qué entró y qué salió: el sábado no lo dijo nadie
R_DISP_C = tinta("arbol", 1025, JA["Error: los domingos cerramos"][1] - 6, 2170, JA["lunes 30 nov o martes 1 dic"][3] + 6)
R_LUNES = JA["lunes 30 nov o martes 1 dic"]
R_OUT = tinta("arbol", 1025, JA["sabado o para el"][1] - 150, 2175, JA["sabado o para el"][3] + 70)
R_SAB = JA["sabado o para el"]
R_SABADO = (R_SAB[0], R_SAB[1], R_SAB[0] + round((R_SAB[2] - R_SAB[0]) * 6 / 16), R_SAB[3])   # «sabado», sin «o para el»
R_ENT = tinta("arbol", 1005, 500, 1700, 800)                       # Input · Input · Output · Output
assert R_DISP_C[1] < R_LUNES[1] < R_OUT[1] < R_SAB[1] < R_OUT[3], (R_DISP_C, R_LUNES, R_OUT, R_SAB)
t_dispo, t_ofrec, t_inv, t_resp, t_cod = s("la disponibilidad propuso"), s("miga ofreció sábado"), s("el sábado lo"), s("en la respuesta no"), s("en el código son", -.6)
derecha = lambda y0, y1, x0=1022, x1=2050, **k: arb.vista(caja=(x0, y0, x1, y1), **{"margen": .02, **k})   # ≤ 1030 px: la letra no baja de 26
P.plano(t_b2, t_cod, arb, etiqueta=E_ARB, fondo=BLANCO, corte="funde",
        cam=[derecha(480, 1150), derecha(R_DISP_C[1] - 420, R_DISP_C[3] + 60, t=t_dispo - .6, dur=1.0),
             derecha(R_DISP_C[1] - 30, R_DISP_C[3] + 30, x0=1022, x1=1620, t=t_dispo + .5, dur=1.0),     # «lunes 30 nov o martes 1 dic.»
             derecha(R_OUT[1] - 50, R_OUT[3] + 30, t=t_ofrec - .4, dur=1.1),
             derecha(R_SAB[1] - 70, R_SAB[3] + 70, x0=R_SAB[0] - 260, x1=R_SAB[2] + 260, t=t_inv - .3, dur=.9),   # «el sabado», de cerca
             derecha(R_SAB[1] - 90, R_SAB[3] + 90, x0=R_SAB[0] - 140, x1=R_SAB[2] + 420, t=t_inv + 1.3, dur=2.4),  # …«o para el lunes»
             derecha(R_DISP_C[1] - 60, R_OUT[3] + 50, t=t_resp - .2, dur=1.4)],
        resaltes=[(t_b2 + .6, t_dispo - .4, R_ENT, .5), (t_dispo + .2, t_ofrec - .3, R_LUNES, .6), (t_ofrec + .2, t_inv - .05, R_SAB, .6),
                  (t_inv, t_resp - .1, R_SABADO, .65), (t_resp + .3, t_cod - .1, R_LUNES, .5), (t_resp + .3, t_cod - .1, R_SAB, .5)])
P.rotulo(t_b2 + .3, t_dispo - .3, "Input / Output: lo que entró y lo que salió.", "Input / Output", chico=True)
P.rotulo(t_dispo, t_ofrec - .3, "La herramienta: lunes 30 o martes 1.", "lunes 30 o martes 1", chico=True)
P.rotulo(t_ofrec, t_inv - .2, "Miga: «el sábado o el lunes».", "el sábado", chico=True)
P.rotulo(t_inv, t_resp - .2, "Preguntada aparte, la herramienta: sábado lleno.", "sábado lleno", chico=True)
P.acento(t_inv + .2, "rechazo")

# el código: el vigilante y dónde se le pasa al agente
ca, ce, _ = cod.orden("ver lecciones/12_trazas.py")
fv, _cv = cod.busca("vigilante = CallbackHandler()")
fc, _cc = cod.busca('{"callbacks": [vigilante],')
fi, _ci = cod.busca("miga.invoke(")
assert fi == fv + 1 and fc == fv + 3, (fv, fi, fc)
R_VIG, R_CB, R_INV = cod.caja_de("vigilante = CallbackHandler()"), cod.caja_de('{"callbacks": [vigilante],'), cod.caja_de("miga.invoke(")
t_creas, t_pasas, t_llamas = s("creas un vigilante"), s("y se lo pasas"), s("cuando lo llamas")
P.plano(t_cod, t_c0, cod, etiqueta="terminal · lecciones/12_trazas.py",
        tmap=[(t_cod, ca - .1), (t_cod + 1.0, ce + .02), (t_cod + 1.08, cod.dur)], teclas=cod.teclas("ver lecciones/12_trazas.py"),
        cam=[cod.vista(0, 1, 0, 42, libre=True), cod.vista(fv - 1, fc + 2, 0, 50, t=t_cod + .95, dur=1.0, margen=.04, libre=True),
             cod.vista(fv, fv + 1, 0, 44, t=t_creas - .3, dur=1.0, libre=True),
             cod.vista(fv + 1, fc, 0, 46, t=t_pasas - .3, dur=1.1, libre=True)],
        resaltes=[(t_creas, t_pasas - .2, R_VIG, .45), (t_pasas, t_llamas - .1, R_CB, .45), (t_llamas, t_c0 - .1, une(R_INV, R_CB), .45)])
P.rotulo(t_creas, t_pasas - .25, "CallbackHandler: el vigilante que anota cada paso.", "CallbackHandler", chico=True)
P.rotulo(t_pasas, t_c0 - .2, "callbacks: así se lo pasas · invoke: así lo llamas.", "callbacks", chico=True)

# ------------------------------------------------------------------ C · lo que costó; la respuesta llega
P.grafico(t_c0, P.dur, "anim", etiqueta=DIBUJO, sonidos=SON_C, **COMUN)
P.acento(s("cuatro milésimas"), "dato")
P.rotulo(M["final"] + 2.4, P.dur - .3, "Ojo: el sábado lo inventó; la herramienta no lo dijo.", "lo inventó", chico=True)
P.guarda()
anim = t_a1 + (t_b2 - t_a2) + (P.dur - t_c0)
print("M:", {k: M[k] for k in ("tarde", "doce", "rec")})
print("B2:", dict(b2=t_b2, dispo=t_dispo, ofrec=t_ofrec, inv=t_inv, resp=t_resp, cod=t_cod))
print(f"A: 0 → {t_a1} · B1: → {t_a2} · A2: → {t_b2} · B2: → {t_c0} · C: → {P.dur} · animación {anim:.1f} s de {P.dur:.1f} ({anim / P.dur:.0%})")
