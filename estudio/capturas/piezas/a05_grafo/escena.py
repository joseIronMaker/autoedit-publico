"""a05 · LangGraph: estado, nodos y flechas. Un workflow es un grafo que va derecho; un agente, uno con una flecha que regresa.

Se entiende solo: abre con el WhatsApp de Sofía («quiero un chocolate para 20 personas el viernes; ¿cuánto dejo de
anticipo?») y cierra con la respuesta en su teléfono. Dos tramos animados (`anim/a05.ts`: el grafo como vías de tren; el
estado es la comanda que viaja en un vagón, cada nodo un andén que anota su renglón, cada flecha la vía) y, entre los dos, la
prueba: las dos corridas, el código de los dos grafos y los dos dibujos que LangGraph genera de ese código.

Lo que pasó de verdad: el workflow (cast/02_corre.cast) anotó pedido, horno («quedan 2 lugares de 6»), anticipo 360 y la
respuesta. El agente (cast/04_corre_agente.cast) dio tres vueltas por el modelo: en la primera pidió disponibilidad y catálogo a
la vez, en la segunda otra vez el catálogo (llegó entero) y en la tercera contestó: $720 el pastel y $360 de anticipo.

    PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a05_grafo/escena.py
"""
import json
import re
import sys
from pathlib import Path

import numpy as np
from PIL import Image

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from clase import Clase  # noqa: E402

P = Clase(AQUI, "a05", 5, "LangGraph")
T = P.T
CURSO = Path.home() / "tiktok/curso-agentes"
DIBUJO = "dibujo · con los datos de la corrida real"
E_RUN, E_RUNAG = "terminal · python lecciones/05_grafo.py", "terminal · python lecciones/05_agente.py"
E_COD, E_CODAG = "terminal · lecciones/05_grafo.py", "terminal · lecciones/05_agente.py"
E_WF, E_AG = "LangGraph · el dibujo que genera de 05_grafo.py", "LangGraph · el dibujo que genera de 05_agente.py"
BLANCO = "#ffffff"
VELO = .58                                                               # en una foto blanca, lo de alrededor queda en penumbra


def texto(cast):
    """Lo que la grabación imprimió, sin colores (como `vecast.py`)."""
    filas = [json.loads(l) for l in Path(cast).read_text(encoding="utf-8").splitlines()[1:]]
    t = "".join(f[2] for f in filas if f[1] == "o")
    return re.sub(r"\x1b\[[0-9;?]*[a-zA-Z]|\x1b\]133;A\x07", "", t).replace("\r", "").split("agentes $ exit")[0]


def tinta(ruta, x0, y0, x1, y1):
    """Caja de los trazos oscuros (una flecha) dentro de esa zona de la foto: se mide en la imagen, no a ojo."""
    a = np.array(Image.open(ruta).convert("RGB")).max(axis=2)[y0:y1, x0:x1] < 120
    ys, xs = np.nonzero(a)
    return int(x0 + xs.min()) - 4, int(y0 + ys.min()) - 4, int(x0 + xs.max()) + 4, int(y0 + ys.max()) + 4


def une(*cajas):
    return min(c[0] for c in cajas), min(c[1] for c in cajas), max(c[2] for c in cajas), max(c[3] for c in cajas)


corre = P.term("corre", AQUI / "cast/02_corre.cast")
cod = P.term("codigo", AQUI / "cast/01_codigo.cast", cols=70)            # 70: los comentarios no se parten
corag = P.term("corag", AQUI / "cast/04_corre_agente.cast")
codag = P.term("codag", AQUI / "cast/03_codigo_agente.cast", cols=70)
wf = P.imagen("workflow", AQUI / "web/05_workflow.png")
ag = P.imagen("agente", AQUI / "web/05_agente.png")
NW = json.loads((AQUI / "web/05_workflow.json").read_text(encoding="utf-8"))["nodos"]      # cajas en píxeles de la foto
NA = json.loads((AQUI / "web/05_agente.json").read_text(encoding="utf-8"))["nodos"]

# ------------------------------------------------------------------ los textos de la animación: los de las corridas reales
junta = lambda b: " ".join(l.strip() for l in b.strip().splitlines())
t2 = texto(AQUI / "cast/02_corre.cast")
pregunta = junta(t2.split("» ", 1)[1].split("\n\n", 1)[0])
bloque = lambda nodo, campo: junta(t2.split(f"[{nodo}]", 1)[1].split("\n\n", 1)[0]).split(f"{campo} = ", 1)[1]
ped = re.fullmatch(r"cliente='(.*?)' producto='(.*?)' tamano='(.*?)' dia='(.*?)'", bloque("lee", "pedido"))
horno, anticipo, resp_w = bloque("checa", "horno"), bloque("calcula", "anticipo"), bloque("redacta", "respuesta")
assert ped and ped.groups() == ("Sofía", "chocolate", "mediano", "viernes"), bloque("lee", "pedido")
assert "quedan 2 lugares" in horno and anticipo == "360", (horno, anticipo)   # la voz: «quedan dos lugares», «trescientos sesenta»
assert "$360" in resp_w, resp_w
t4 = texto(AQUI / "cast/04_corre_agente.cast")
assert junta(t4.split("» ", 1)[1].split("[modelo]", 1)[0]) == pregunta
msgs = []                                                                # [(quién, texto)] en el orden en que llegaron
for l in t4.split("[modelo]", 1)[1].join(["[modelo]", ""]).splitlines():
    if (q := re.match(r"\[(modelo|herramientas)\] (.*)$", l)):
        msgs.append([q[1], q[2]])
    elif l.strip() and not l.startswith("agentes $"):
        msgs[-1][1] += " " + l.strip()
vueltas, resp_a = [], None
for quien, txt in msgs:
    if quien == "modelo" and txt.startswith("pide "):
        vueltas.append({"pide": txt, "devuelve": [], "usa": txt[5:].split(", ")})
    elif quien == "herramientas":
        vueltas[-1]["devuelve"].append(txt)
    else:
        resp_a = txt
assert [v["pide"] for v in vueltas] == ["pide disponibilidad, catalogo", "pide catalogo"], vueltas   # «a la vez» / «otra vez»
assert [len(v["devuelve"]) for v in vueltas] == [2, 1] and msgs[-1][0] == "modelo" and resp_a == msgs[-1][1], msgs
assert "quedan 2 lugares" in vueltas[0]["devuelve"][0] and vueltas[0]["devuelve"][1].startswith("Chocolate:")
assert "(+5 renglones)" in vueltas[1]["devuelve"][0], "la segunda vez llegó el catálogo entero"
assert "$720" in resp_a and "$360" in resp_a, resp_a                     # la voz: «setecientos veinte… trescientos sesenta»
for v in vueltas:
    v["cat"] = "todo" if any("(+" in d for d in v["devuelve"]) else "uno"
    # en la hoja no cabe el catálogo entero: el primer pastel y cuántos renglones más trajo
    v["devuelve"] = [d.split(",")[0] + " … " + re.search(r"\(\+\d+ renglones\)", d)[0] if "(+" in d else d for d in v["devuelve"]]
CATALOGO = json.loads((CURSO / "datos/catalogo.json").read_text(encoding="utf-8"))
pz = {p["nombre"]: [t["precio"] for t in p["tamanos"]] for p in CATALOGO["productos"]}
H = CATALOGO["horno"]
assert not (CURSO / "datos/estado.json").exists(), "hay pedidos nuevos: contarlos en la agenda"
assert H["pedidos_por_dia"] - H["ya_apartados"]["viernes"] == 2 and H["pedidos_por_dia"] == 6
fmt = lambda v: f"${v:,}"
CAT = [["tres leches", f"{fmt(pz['tres leches'][0])} · {fmt(pz['tres leches'][1])}"],
       ["chocolate", f"{fmt(pz['chocolate'][0])} · {fmt(pz['chocolate'][1])}"],
       ["zanahoria", f"{fmt(pz['zanahoria con nuez'][0])} · {fmt(pz['zanahoria con nuez'][1])}"],
       ["pay de queso", fmt(pz["pay de queso"][0])]]
assert CAT[1][1] == "$420 · $720" and pz["chocolate"][1] // 2 == 360
TXT = {"pregunta": pregunta, "pedido": f"{ped[2]}, {ped[3]}, {ped[4]}", "horno": horno, "anticipo": anticipo, "respuesta": resp_w,
       "vueltas": vueltas, "respuesta_ag": resp_a,
       "agenda": [[d, H["ya_apartados"][d], H["pedidos_por_dia"]] for d in ("jueves", "viernes", "sábado")], "resalta_dia": 1,
       "cat": CAT, "resalta_cat": 1}
# el código grabado: el que la voz describe
tc, ta = texto(AQUI / "cast/01_codigo.cast"), texto(AQUI / "cast/03_codigo_agente.cast")
for a_, b_ in (("START", "lee"), ("lee", "checa"), ("checa", "calcula"), ("calcula", "redacta"), ("redacta", "END")):
    assert (f'g.add_edge({a_}, "{b_}")' if a_ == "START" else f'g.add_edge("{a_}", {b_})' if b_ == "END" else f'g.add_edge("{a_}", "{b_}")') in tc
assert "tools_condition" in ta and 'g.add_edge("herramientas", "modelo")' in ta
CPS_R = 110                                                       # las respuestas largas, en la hoja, rápido: se leen en el teléfono

# ------------------------------------------------------------------ las marcas, de la voz
s = lambda f, d=0.0: round(T(f).s + d, 3)
M = {"msg": -.12, "puntos": 2.3, "miga": s("quien contesta es"), "grafo": s("por dentro miga", -.1),
     "sube": s("el estado una", -.2), "arranca": s("los nodos funciones"), "lee": s("lee anota el", -.15),
     "va2": s("y las flechas", -.1), "checa": s("checa anota el"), "va3": s("calcula el anticipo", -1.25),
     "calcula": s("calcula el anticipo", .1), "va4": s("y redacta la", -1.3), "redacta": s("y redacta la"),
     "fin_a": s("este grafo va"), "agente": s("ahora un agente", -.2), "n_modelo": s("modelo y las"),
     "n_herr": s("las herramientas aquí"), "entra": s("aquí la hoja", -.1),
     "piensa1": s("el modelo pide"), "aguja1": s("sí va a", -.35), "va_h1": s("sí va a", -.1), "regresa1": s("y una flecha lo", .2),
     "piensa2": s("pide el catálogo otra"), "va_h2": s("herramientas y de", -1.4), "regresa2": s("y de regreso", .1),
     "piensa3": s("tercera ya no"), "aguja_fin": s("y sale al", -.3), "va_fin": s("y sale al"),
     "derecho": s("un workflow es", -.2), "vuelta_c": s("un agente es", -.2), "sale": s("y sofía recibe", .5), "fin": P.dur}
M["aguja2"] = round(M["piensa2"] + .65, 3)
llegaH = lambda k: M[f"va_h{k}"] + (1.8 if k == 1 else 1.3) + .05              # la estación sella cuando el vagón llega
fin_red, fin_ag = M["redacta"] + .5 + len(resp_w) / CPS_R, M["piensa3"] + len(resp_a) / CPS_R
assert M["miga"] + 2 < M["grafo"] and M["grafo"] + 1.6 < M["sube"] and M["sube"] + 1.2 < M["arranca"] and M["arranca"] + 1.2 < M["lee"]
assert M["lee"] + .5 + len(TXT["pedido"]) / 26 < M["va2"] and M["va2"] + 1.2 < M["checa"] and M["checa"] + 1 < M["va3"], M
assert M["va3"] + 1.2 < M["calcula"] and M["calcula"] + 1 < M["va4"] and M["va4"] + 1.2 < M["redacta"] and fin_red < M["fin_a"] + .3, (M, fin_red)
assert M["fin_a"] + 1.4 < M["agente"] and M["agente"] + 1.6 < M["n_modelo"] < M["n_herr"] < M["entra"] and M["entra"] + 1.3 < M["piensa1"]
assert M["piensa1"] + len(vueltas[0]["pide"]) / 26 < M["aguja1"] < M["va_h1"] and llegaH(1) + .7 < M["regresa1"], M
assert M["regresa1"] + 1.9 < M["piensa2"] and M["aguja2"] < M["va_h2"] and llegaH(2) + .4 < M["regresa2"], (M, llegaH(2))
assert M["regresa2"] + 1.4 < M["piensa3"] and fin_ag < M["aguja_fin"] < M["va_fin"] and M["va_fin"] + 1.5 < s("así se ve", -.4), (M, fin_ag)
assert M["derecho"] + 1.5 < M["vuelta_c"] and M["vuelta_c"] + 1.5 < M["sale"]
SON = {"maquina": [[round(M["lee"] + .5, 3), round(M["lee"] + .5 + len(TXT["pedido"]) / 26, 3)], [round(M["redacta"] + .5, 3), round(fin_red, 3)],
                   [M["piensa1"], round(M["piensa1"] + len(vueltas[0]["pide"]) / 26, 3)], [M["piensa2"], round(M["piensa2"] + len(vueltas[1]["pide"]) / 26, 3)],
                   [M["piensa3"], round(fin_ag, 3)]],
       "vuelos": [M[k] for k in ("sube", "arranca", "va2", "va3", "va4", "fin_a", "agente", "entra", "va_h1", "regresa1", "va_h2", "regresa2", "va_fin")],
       "tarjetas": [M[k] for k in ("lee", "checa", "calcula", "redacta")],
       "fichas": [M["aguja1"], M["aguja2"], M["aguja_fin"]],
       "sellos": [round(llegaH(1) + .35, 3), round(llegaH(2) + .35, 3)],
       "burbujas": [0.0]}
COMUN = dict(escena="a05", m=M, txt=TXT, cps_resp=CPS_R)

# ------------------------------------------------------------------ A · el grafo: el workflow derecho y las vueltas del agente
t_b = s("así se ve", -.55)                                         # la terminal entra en la pausa antes de «así se ve»
P.grafico(0, t_b + .35, "anim", etiqueta=DIBUJO, entra=0, sonidos=SON, **COMUN)
P.rotulo(M["miga"], M["grafo"] + .2, "Contesta Miga, un agente de IA.", "agente de IA")
P.rotulo(M["grafo"] + .5, M["sube"] - .2, "START y END: donde empieza y donde acaba.", "START y END", chico=True)
P.rotulo(M["lee"] + .1, M["lee"] + 3.1, "El modelo: la IA que lee y escribe texto.", "El modelo", chico=True)
P.rotulo(M["n_modelo"], M["entra"] + .9, "Herramientas: código que el modelo puede pedir.", "Herramientas", chico=True)

# ------------------------------------------------------------------ B · las corridas, el código y los dibujos de LangGraph
t_asi, t_cada, t_cod = s("así se ve"), s("cada nodo devuelve"), s("en el código el")
CC = 54
a1, e1, _f1 = corre.orden("python lecciones/05_grafo.py")
c_lee, c_red = P.aparece(corre, "[lee]"), P.aparece(corre, "[redacta]")
fq, _ = corre.busca("» Soy Sofía")
fl, fc, fk, fr = (corre.busca(f"[{n}]")[0] for n in ("lee", "checa", "calcula", "redacta"))
fF, _ = corre.busca("apartar tu pedido?")
assert (fc - fl, fk - fc, fr - fk) == (4, 4, 3), (fl, fc, fk, fr)
nodo = lambda f0, f1: corre.caja(f0, 0, f1, CC - 1)                 # el bloque de un nodo: su nombre y lo que devolvió
P.plano(t_b, t_cod, corre, etiqueta=E_RUN, corte="funde",
        tmap=[(t_b, a1 - .1), (t_b + .8, e1 + .05), (t_asi + .2, c_lee - .02), (t_asi + .25, c_lee + .05),
              (t_asi + 1.0, c_red - .02), (t_asi + 1.05, corre.dur)],
        teclas=corre.teclas("python lecciones/05_grafo.py"),
        cam=[corre.vista(0, 4, 0, CC, libre=True, margen=.05), corre.vista(fq, fF, 0, CC, t=t_asi, dur=1.0, margen=.04, libre=True),
             corre.vista(fl, fF, 0, CC, t=t_cada - .2, dur=1.2, margen=.04, libre=True)],
        # varios a la vez: sin velo (solo el trazo), porque un velo por resalte los oscurece entre sí
        resaltes=[(t_cada + .1, t_cod - .15, nodo(fl, fl + 2), 0), (t_cada + .45, t_cod - .15, nodo(fc, fc + 2), 0),
                  (t_cada + .8, t_cod - .15, nodo(fk, fk + 1), 0), (t_cada + 1.15, t_cod - .15, nodo(fr, fF), 0)])
P.rotulo(t_cada, t_cod - .3, "Cada nodo devuelve solo lo que cambió.", "lo que cambió", chico=True)

t_clase, t_campo, t_flecha, t_lg = s("el estado es una"), s("un campo por"), s("y cada flecha"), s("langgraph dibuja el")
a2, e2, f2 = cod.orden("ver lecciones/05_grafo.py", n=1)
f_cls, _ = cod.busca("class Estado")
f_sg, _ = cod.busca("g = StateGraph(Estado)")
f_e0, _ = cod.busca('g.add_edge(START, "lee")')
f_e4, _ = cod.busca('g.add_edge("redacta", END)')
f_comp, _ = cod.busca("grafo = g.compile()")
assert cod.busca("respuesta: str")[0] == f_cls + 5 and f_e4 - f_e0 == 4
P.plano(t_cod, t_lg, cod, tmap=[(t_cod, f2 + .05)], etiqueta=E_COD, corte="funde",
        cam=[cod.vista(f_cls - 1, f_cls + 5, 0, 70, margen=.05), cod.vista(f_sg, f_comp, 0, 70, t=t_flecha - .35, dur=1.0, margen=.05)],
        resaltes=[(t_clase - .1, t_campo - .1, cod.caja_de("class Estado(TypedDict):"), .45),
                  (t_campo, t_flecha - .3, cod.caja(f_cls + 1, 4, f_cls + 5, 30), .45),
                  (t_flecha + .1, t_lg - .15, cod.caja(f_e0, 4, f_e4, 40), .45)])
P.rotulo(t_clase, t_flecha - .2, "str: texto. int: número entero.", "str", chico=True)
P.rotulo(t_flecha, t_lg - .2, "add_edge: agrega una flecha.", "add_edge", chico=True)

t_agc = s("el agente corriendo")
P.plano(t_lg, t_agc, wf, etiqueta=E_WF, fondo=BLANCO, corte="funde",
        cam=[wf.vista(caja=une(NW["__start__"], NW["checa"]), margen=.12, libre=True),
             wf.vista(caja=une(NW["calcula"], NW["__end__"]), margen=.12, libre=True, t=t_lg + .35, dur=1.6)])
P.rotulo(t_lg, t_agc - .2, "LangGraph: la librería con que se arma el grafo.", "LangGraph", chico=True)

# «modelo, herramientas, modelo, herramientas, modelo»: cada palabra enciende su renglón de la corrida
i0 = next(i for i, w in enumerate(T.W) if w["s"] >= t_agc - .05)
W5 = [w for w in T.W[i0:i0 + 9] if re.sub(r"\W", "", w["w"].lower()) in ("modelo", "herramientas")]
assert [re.sub(r"\W", "", w["w"].lower()) for w in W5] == ["modelo", "herramientas"] * 2 + ["modelo"], [w["w"] for w in T.W[i0:i0 + 9]]
tw = [round(w["s"], 3) for w in W5]
t_su = s("en su código")
a3, e3, _f3 = corag.orden("python lecciones/05_agente.py")
c_m1, c_h1 = P.aparece(corag, "[modelo] pide disponibilidad"), P.aparece(corag, "[herramientas] viernes")
c_m2, c_h2 = P.aparece(corag, "[modelo] pide catalogo"), P.aparece(corag, "[herramientas] Tres leches")
c_m3 = P.aparece(corag, "[modelo] Hola")
assert c_m1 == c_h1 < c_m2 == c_h2 < c_m3, (c_m1, c_h1, c_m2, c_h2, c_m3)   # el pedido y lo que devolvió salen en el mismo cuadro
gq, _ = corag.busca("» Soy Sofía")
g_m1, g_h1, g_m2, g_h2, g_m3 = (corag.busca(x)[0] for x in ("[modelo] pide disponibilidad", "[herramientas] viernes", "[modelo] pide catalogo",
                                                              "[herramientas] Tres leches", "[modelo] Hola"))
gF, _ = corag.busca("apartar tu pedido?")
assert (g_h1 - g_m1, g_m2 - g_h1, g_h2 - g_m2, g_m3 - g_h2) == (1, 4, 1, 2), (g_m1, g_h1, g_m2, g_h2, g_m3)
ren = lambda f0, f1: corag.caja(f0, 0, f1, CC - 1)
P.plano(t_agc, t_su, corag, etiqueta=E_RUNAG, corte="funde",
        tmap=[(t_agc, a3 - .1), (t_agc + .7, e3 + .05), (t_agc + .75, c_m1 - .3), (tw[0] - .05, c_m1 - .002), (tw[0], c_m1 + .02),
              (tw[2] - .05, c_m2 - .002), (tw[2], c_m2 + .02), (tw[4] - .05, c_m3 - .002), (tw[4], c_m3 + .05)],
        teclas=corag.teclas("python lecciones/05_agente.py"),
        cam=[corag.vista(0, 4, 0, CC, libre=True, margen=.05), corag.vista(gq, gF, 0, CC, t=t_agc + .7, dur=1.0, margen=.04, libre=True)],
        resaltes=[(tw[0], tw[1] - .03, ren(g_m1, g_m1), .45), (tw[1], tw[2] - .03, ren(g_h1, g_m2 - 1), .45),
                  (tw[2], tw[3] - .03, ren(g_m2, g_m2), .45), (tw[3], tw[4] - .03, ren(g_h2, g_m3 - 1), .45),
                  (tw[4], t_su - .15, ren(g_m3, gF), .45)])

t_preg, t_esta, t_dib = s("la pregunta es"), s("y esta es"), s("en el dibujo")
a4, e4, f4 = codag.orden("ver lecciones/05_agente.py")
f_cond, _ = codag.busca("g.add_conditional_edges(")
f_reg, _ = codag.busca('g.add_edge("herramientas", "modelo")')
f_sg2, _ = codag.busca("g = StateGraph(MessagesState)")
f_comp2, _ = codag.busca("agente = g.compile()")
assert f_reg == f_cond + 3 and codag.busca("# la flecha que regresa")[0] == f_reg
P.plano(t_su, t_dib, codag, tmap=[(t_su, f4 + .05)], etiqueta=E_CODAG, corte="funde",
        cam=[codag.vista(f_sg2, f_comp2, 0, 70, margen=.05), codag.vista(f_cond, f_reg, 0, 70, t=t_preg - .3, dur=1.0, margen=.05)],
        resaltes=[(t_preg, t_esta - .1, codag.caja(f_cond, 4, f_cond + 2, 69), .45),
                  (t_esta, t_dib - .15, codag.caja(f_reg, 4, f_reg, 70), .45)])
P.rotulo(t_preg, t_esta - .2, "tools_condition: ¿pidió una herramienta?", "tools_condition", chico=True)

# La flecha que regresa: de `herramientas` a `modelo`. Es lo único oscuro entre los dos nodos a la derecha del rótulo «tools».
FLECHA = tinta(AQUI / "web/05_agente.png", NA["modelo"][2] - 25, NA["modelo"][3] - 2, NA["herramientas"][2], NA["herramientas"][1] - 2)
assert FLECHA[2] - FLECHA[0] > 120 and FLECHA[3] - FLECHA[1] > 180, FLECHA
t_C = s("un workflow es", -.3)
P.plano(t_dib, t_C + .35, ag, etiqueta=E_AG, fondo=BLANCO, corte="funde",
        cam=[ag.vista(caja=(0, 0, ag.ancho, ag.alto), margen=.0, libre=True),
             ag.vista(caja=une(NA["modelo"], NA["herramientas"], NA["__end__"]), margen=.04, libre=True, t=t_dib + .3, dur=1.2)],
        resaltes=[(t_dib + .35, t_C + .3, FLECHA, VELO)])
P.rotulo(t_dib, t_C - .1, "tools: herramientas. __end__: el final.", "tools", chico=True)
P.acento(t_dib + .4, "dato")

# ------------------------------------------------------------------ C · los dos grafos, y la respuesta en el teléfono de Sofía
P.grafico(t_C, P.dur, "anim", etiqueta=DIBUJO,
          sonidos={"vuelos": [M["derecho"], M["vuelta_c"], M["sale"]], "burbujas": [round(M["sale"] + 1.3, 3)]}, **COMUN)
P.guarda()
dur_anim = t_b + (P.dur - t_C)
print(f"A: 0 → {t_b:.2f} · B: {t_b:.2f} → {t_C:.2f} · C: {t_C:.2f} → {P.dur:.2f} · animación {dur_anim:.1f} s de {P.dur:.1f} ({dur_anim / P.dur:.0%})")
