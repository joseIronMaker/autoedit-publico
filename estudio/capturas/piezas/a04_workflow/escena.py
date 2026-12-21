"""a04 · Workflow o agente: ¿quién decide el camino? (segunda versión: la pastelería).

Se entiende solo: abre con el WhatsApp de Sofía («quiero un chocolate para 20 personas el viernes; ¿cuánto dejo de
anticipo?») y cierra con la respuesta en su teléfono. Dos tramos animados (`anim/a04.ts`: el workflow es una banda con cuatro
estaciones atornilladas en orden; el agente, un repartidor que elige en cada vuelta) y, entre los dos, la prueba: la corrida
con sus cifras y sus vueltas, el código de las dos funciones y la página de Anthropic que las distingue.

Lo que pasó de verdad (cast/02_corre.cast): las dos respuestas dicen 720 pesos y 360 de anticipo. WORKFLOW: 2 llamadas al
modelo, 1039 tokens. AGENTE: 3 llamadas, 2155 tokens; en la vuelta 1 pidió catalogo(chocolate) y disponibilidad(viernes) a
la vez, en la 2 otra vez el catálogo, sin filtro, y en la 3 contestó. El agente no tiene herramienta de anticipo: el 50% lo
sacó el modelo.

    PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a04_workflow/escena.py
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

P = Clase(AQUI, "a04", 4, "Workflow o agente")
T = P.T
CURSO = Path.home() / "tiktok/curso-agentes"
DIBUJO = "dibujo · con los datos de la corrida real"
E_COR = "terminal · python lecciones/04_workflow.py"
E_COD = "terminal · lecciones/04_workflow.py"
E_PAG = "anthropic.com · «Building effective agents»"
PAPEL = "#faf9f5"


def texto(cast):
    """Lo que la grabación imprimió, sin colores (como `vecast.py`)."""
    filas = [json.loads(l) for l in Path(cast).read_text(encoding="utf-8").splitlines()[1:]]
    t = "".join(f[2] for f in filas if f[1] == "o")
    return re.sub(r"\x1b\[[0-9;?]*[a-zA-Z]|\x1b\]133;A\x07", "", t).replace("\r", "").split("agentes $ exit")[0]


corre = P.term("corre", AQUI / "cast/02_corre.cast", filas=44)
cod = P.term("codigo", AQUI / "cast/01_codigo.cast", filas=38, cols=70)   # 70: los comentarios no se parten
define = P.imagen("define", AQUI / "web/anthropic_define.png")

# ------------------------------------------------------------------ los textos de la animación: los de la corrida real
t2 = texto(AQUI / "cast/02_corre.cast")
junta = lambda b: " ".join(l.strip() for l in b.strip().splitlines())
pregunta = junta(t2.split("» ", 1)[1].split("\n\n", 1)[0])
cab_w = re.search(r"WORKFLOW: (\d+) llamadas al modelo, (\d+) tokens", t2)
cab_a = re.search(r"AGENTE: (\d+) llamadas al modelo, (\d+) tokens", t2)
resp_w = junta(t2[cab_w.end():].split("\n", 1)[1].split("  vuelta 1:", 1)[0])
resp_a = junta(t2[cab_a.end():].split("\n", 1)[1].split("agentes $", 1)[0])
LLW, TKW, LLA, TKA = int(cab_w[1]), int(cab_w[2]), int(cab_a[1]), int(cab_a[2])
assert (LLW, TKW, LLA, TKA) == (2, 1039, 3, 2155), "la voz dice estas cifras: si la corrida cambia, se relee el guion"
assert TKA > 2 * TKW, "«más del doble»"
# las vueltas del agente: lo que pidió cada una (dos renglones bajo la misma vuelta = dos pedidos a la vez)
vueltas = []
for l in t2.split("  vuelta 1:", 1)[1].split("AGENTE:", 1)[0].join(["  vuelta 1:", ""]).splitlines():
    if (v := re.match(r"\s+vuelta (\d+):\s*(contesta)?", l)):
        vueltas.append({"contesta": bool(v[2]), "pide": []})
    elif (q := re.match(r"\s+pide\s+→ (\w+) (\{.*\})$", l)):
        vueltas[-1]["pide"].append((q[1], q[2]))
assert len(vueltas) == LLA and vueltas[-1]["contesta"] and not vueltas[-1]["pide"], vueltas
rutas = [[n for n, _ in v["pide"]] for v in vueltas[:-1]]
pide = [[a for _, a in v["pide"]] for v in vueltas[:-1]]
assert rutas == [["catalogo", "disponibilidad"], ["catalogo"]], rutas                       # «las dos a la vez» / «otra vez»
assert pide == [["{'producto': 'chocolate'}", "{'dia': 'viernes'}"], ["{}"]], pide           # «del chocolate», «del viernes», «entero»
# las dos respuestas: 720 y 360
for r in (resp_w, resp_a):
    assert "720 pesos" in r and "360 pesos" in r and "viernes" in r, r
# lo que leyó el workflow no se imprime, pero sale del precio: 720 es el chocolate mediano, y ningún otro producto cuesta eso
CATALOGO = json.loads((CURSO / "datos/catalogo.json").read_text(encoding="utf-8"))
pz = {p["nombre"]: [t["precio"] for t in p["tamanos"]] for p in CATALOGO["productos"]}
con_720 = [(p["nombre"], t["tamano"]) for p in CATALOGO["productos"] for t in p["tamanos"] if t["precio"] == 720]
assert con_720 == [("chocolate", "mediano")], con_720
# las herramientas del agente, del código grabado: entre ellas no hay ninguna de anticipo
tc = texto(AQUI / "cast/01_codigo.cast")
herr = [h.strip() for h in re.search(r"create_agent\(modelo\(\), \[([^\]]+)\]", tc)[1].split(",")]
assert herr == ["catalogo", "disponibilidad"], herr
# el horno: lo que la herramienta lee (pedidos_por_dia menos los apartados; no hay estado con pedidos nuevos)
H = CATALOGO["horno"]
assert not (CURSO / "datos/estado.json").exists(), "hay pedidos nuevos: contarlos en la agenda"
quedan = H["pedidos_por_dia"] - H["ya_apartados"]["viernes"]
assert quedan > 0 and "espacio" in resp_w, "el workflow dice que hay lugar"
fmt = lambda v: f"${v:,}"
TXT = {"pregunta": pregunta, "campos": [["producto", "chocolate"], ["tamano", "mediano"], ["dia", "viernes"]],
       "sello_disp": f"viernes: quedan {quedan}", "resalta_dia": 1, "precio": "$720", "anticipo": "$360", "sello_ant": "anticipo: $360",
       "respuesta": resp_w, "rutas": rutas, "pide": pide, "herramientas": herr,
       "agenda": [[d, H["ya_apartados"][d], H["pedidos_por_dia"]] for d in ("jueves", "viernes", "sábado")],
       "cat": [["tres leches", f"{fmt(pz['tres leches'][0])} · {fmt(pz['tres leches'][1])}"],
               ["chocolate", f"{fmt(pz['chocolate'][0])} · {fmt(pz['chocolate'][1])}"],
               ["zanahoria", f"{fmt(pz['zanahoria con nuez'][0])} · {fmt(pz['zanahoria con nuez'][1])}"],
               ["pay de queso", fmt(pz["pay de queso"][0])]]}
assert TXT["cat"][1][1] == "$420 · $720" and pz["chocolate"][1] // 2 == 360
CPS, CPS_R = 26, 60                                                # la máquina teclea los campos a 26 y la respuesta a 60

# ------------------------------------------------------------------ las marcas, de la voz
s = lambda f, d=0.0: round(T(f).s + d, 3)
M = {"msg": -.12, "puntos": 2.3, "miga": s("quien contesta es"), "cae": s("se resuelve de", -.2), "mueve1": s("los pasos los escribe", .2),
     "lee": s("uno el modelo"), "mueve2": s("dos el código", -.3), "disp": s("checa el horno", -.1),
     "mueve3": s("tres el código", -.3), "anticipo": s("calcula el anticipo"), "mueve4": s("cuatro el modelo", -.45),
     "redacta": s("el modelo redacta", .1), "sale_banda": s("el modelo nunca", .2), "reparte": s("la segunda es un", -.3),
     "gira1": s("primera vuelta"), "gira2": s("segunda vuelta"), "gira3": s("tercera vuelta"),
     "banda2": s("para cotizar un", -1.6), "rep2": s("si el mensaje", -.2), "sale": s("y sofía recibe", .9), "fin": P.dur}
fin_lee = M["lee"] + sum((len(n) + 2 + len(v)) / CPS + .25 for n, v in TXT["campos"]) - .25
fin_red = M["redacta"] + len(resp_w) / CPS_R
assert M["cae"] + 1.1 < M["mueve1"] and M["mueve1"] + 1.2 < M["lee"] and fin_lee + .1 < M["mueve2"], (M, fin_lee)
assert M["mueve2"] + 1.2 < M["disp"] and M["disp"] + 1 < M["mueve3"] and M["mueve3"] + 1.2 < M["anticipo"], M
assert M["anticipo"] + 1.15 < M["mueve4"] and M["mueve4"] + 1.2 < M["redacta"] and fin_red < M["sale_banda"], (M, fin_red)
assert M["sale_banda"] + 1.3 < M["reparte"] and M["reparte"] + 1.6 < M["gira1"]
assert M["gira1"] + 3.1 < M["gira2"] and M["gira2"] + 3.1 < M["gira3"] and M["gira3"] + 2.2 < s("así se ve")
assert M["banda2"] + 5.0 < M["rep2"] + .3 and M["rep2"] + 1.4 < M["sale"]
SON = {"maquina": [[M["lee"], round(fin_lee, 3)], [M["redacta"], round(fin_red, 3)]] + [[M[g], round(M[g] + .9, 3)] for g in ("gira1", "gira2", "gira3")],
       "vuelos": [M["cae"], M["mueve1"], M["mueve2"], M["mueve3"], M["mueve4"], M["sale_banda"], M["reparte"],
                  *[round(M[g] + d, 3) for g in ("gira1", "gira2") for d in (1.2, 2.1)], round(M["gira3"] + 1.2, 3)],
       "sellos": [round(M["disp"] + .35, 3), round(M["anticipo"] + 1.05, 3)],
       "fichas": [round(M["anticipo"] + .1, 3)],
       "tarjetas": [round(M[g] + 1.15, 3) for g in ("gira1", "gira2", "gira3")],
       "burbujas": [0.0]}
COMUN = dict(escena="a04", m=M, txt=TXT, cps_resp=CPS_R)

# ------------------------------------------------------------------ A · la banda (workflow) y el repartidor (agente), dibujados
t_b = s("así se ve", -.55)                                         # la terminal entra en la pausa antes de «así se ve»
P.grafico(0, t_b + .35, "anim", etiqueta=DIBUJO, entra=0, sonidos=SON, **COMUN)
P.rotulo(M["miga"], M["cae"] + .6, "Contesta Miga, un agente de IA.", "agente de IA")
P.rotulo(s("uno el modelo", -.1), s("uno el modelo", 3.0), "El modelo: la IA que lee y escribe texto.", "El modelo", chico=True)
P.rotulo(s("las dos a la"), M["gira2"] - .2, "Dos pedidos en la misma vuelta.", "misma vuelta", chico=True)
P.rotulo(s("ahora entero"), M["gira3"] - .2, "El catálogo, otra vez: ahora entero.", "otra vez", chico=True)

# ------------------------------------------------------------------ B · la corrida: misma respuesta, más del doble de tokens
t_asi, t_dicen, t_720, t_360 = s("así se ve"), s("las dos respuestas"), s("setecientos veinte y"), s("y trescientos sesenta de")
t_wf, t_ag, t_doble, t_cod = s("el workflow dos"), s("el agente tres"), s("más del doble"), s("en el código el")
a, e, f = corre.orden("python lecciones/04_workflow.py")
c_wf, c_ag = P.aparece(corre, "WORKFLOW:"), P.aparece(corre, "AGENTE:")
fq, _ = corre.busca("» Soy Sofía")
fW, _ = corre.busca("WORKFLOW:")
fv, _ = corre.busca("vuelta 1:")
fA, _ = corre.busca("AGENTE:")
fF, _ = corre.busca("agentes $", n=1)
CC = 54
P.plano(t_b, t_cod, corre, etiqueta=E_COR, corte="funde",
        tmap=[(t_b, a - .1), (t_b + .9, e + .05), (t_asi + .5, c_wf - .3), (t_asi + .55, c_wf + .05),
              (t_dicen - .4, c_ag - .3), (t_dicen - .35, c_ag + .05)],
        teclas=corre.teclas("python lecciones/04_workflow.py"),
        cam=[corre.vista(0, 4, 0, CC, libre=True, margen=.05), corre.vista(0, fW + 6, 0, CC, t=t_asi + .3, dur=1.0, margen=.05, libre=True),
             corre.vista(fW - 1, fF, 0, CC, t=t_dicen - .5, dur=1.2, margen=.04, libre=True),
             corre.vista(fW, fW + 1, 0, CC, t=t_wf - .3, dur=.9, margen=.08, libre=True),
             corre.vista(fA, fA + 1, 0, CC, t=t_ag - .3, dur=.9, margen=.08, libre=True),
             corre.vista(fW - 1, fF, 0, CC, t=t_doble + .2, dur=1.2, margen=.04, libre=True)],
        # Un velo por resalte: si hay varios a la vez se oscurecen entre sí, así que los simultáneos van sin velo (solo el trazo).
        resaltes=[(t_720, t_wf - .2, corre.caja_de("720 pesos"), 0), (t_720 + .15, t_wf - .2, corre.caja_de("720 pesos", desde=fA), 0),
                  (t_360, t_wf - .2, corre.caja_de("360 pesos"), 0), (t_360 + .15, t_wf - .2, corre.caja_de("360 pesos", desde=fA), 0),
                  (t_wf, t_ag + .1, corre.caja(fW, 0, fW, CC - 1), .45), (t_ag, t_doble, corre.caja(fA, 0, fA, CC - 1), .45),
                  (t_doble - .1, t_cod - .2, corre.caja(fW, 0, fW, CC - 1), 0), (t_doble - .1, t_cod - .2, corre.caja(fA, 0, fA, CC - 1), 0)])
P.rotulo(t_wf, t_doble - .2, "Token: un pedazo de palabra. Cada uno se paga.", "Token", chico=True)
P.rotulo(t_doble, t_cod - .3, "Más del doble de tokens, por la misma respuesta.", "Más del doble", chico=True)
P.acento(t_doble + .05, "dato")

# ------------------------------------------------------------------ el código: los pasos escritos contra la lista de herramientas
t_pasos, t_ela, t_calc, t_anth = s("trae los cuatro"), s("el agente solo"), s("el anticipo lo calculó"), s("anthropic lo define")
a2, e2, f2 = cod.orden("ver lecciones/04_workflow.py")
fdw, _ = cod.busca("def workflow():")
fret, _ = cod.busca('return [leido["raw"], r]')
fda, _ = cod.busca("def agente():")
fend, _ = cod.busca("return llamadas")
paso = lambda txt: cod.caja(cod.busca(txt)[0], 4, cod.busca(txt)[0], 69)      # el renglón entero: el código y su número de paso
P.plano(t_cod, t_anth, cod, tmap=[(t_cod, f2 + .05)], etiqueta=E_COD, corte="funde",
        cam=[cod.vista(0, fret + 1, 0, 70, margen=.05), cod.vista(fda, fda + 4, 0, 70, t=t_ela - .35, dur=1.1, margen=.06)],
        resaltes=[(t_pasos - .15, t_ela - .3, cod.caja(cod.busca("# 1 lee")[0], 2, cod.busca("# 4 redacta")[0], 69), .5),   # un solo velo
                  (t_pasos - .1, t_ela - .3, paso("# 1 lee"), 0), (t_pasos + .25, t_ela - .3, paso("# 2 checa"), 0),
                  (t_pasos + .6, t_ela - .3, paso("# 3 calcula"), 0), (t_pasos + .95, t_ela - .3, paso("# 4 redacta"), 0),
                  (t_ela, t_anth - .2, cod.caja_de("[catalogo, disponibilidad]"), .5)])
P.rotulo(t_pasos, t_ela - .3, "Workflow: los pasos, escritos en orden.", "en orden", chico=True)
P.rotulo(t_calc, t_anth - .3, "Ninguna herramienta saca el 50%: lo hizo el modelo.", "lo hizo el modelo", chico=True)


# ------------------------------------------------------------------ la página de Anthropic: la distinción, y cuándo conviene cada uno
def renglones(ruta, umbral=120):
    """(tinta, [caja de cada renglón de texto]) de una foto de página clara."""
    a_ = np.asarray(Image.open(ruta).convert("L")) < umbral
    out, y0 = [], None
    for y, v in enumerate(list(a_.any(axis=1)) + [False]):
        if v and y0 is None:
            y0 = y
        elif not v and y0 is not None:
            xs = np.where(a_[y0:y].any(axis=0))[0]
            out.append((int(xs[0]), y0, int(xs[-1]) + 1, y))
            y0 = None
    return a_, out


def palabras(a_, caja, hueco=7):
    """Las palabras de un renglón: tramos de tinta separados por más de `hueco` px (un espacio mide 8 o 9)."""
    x0, y0, x1, y1 = caja
    out, ini, ult = [], None, None
    for i, v in enumerate(a_[y0:y1, x0:x1].any(axis=0)):
        if v:
            if ini is None:
                ini = i
            elif i - ult > hueco:
                out.append((x0 + ini, x0 + ult + 1))
                ini = i
            ult = i
    out.append((x0 + ini, x0 + ult + 1))
    return out


def cadena(pasos, fin, velo=.6):
    """Resaltes de una página clara, uno tras otro, sin levantar nunca el velo (una página blanca sin velo deslumbra)."""
    return [(t, pasos[i + 1][0] + .25 if i + 1 < len(pasos) else fin, caja, velo) for i, (t, caja) in enumerate(pasos)]


jd = [(l["x"], l["y"], l["x"] + l["w"], l["y"] + l["h"])
      for l in json.loads((AQUI / "web/anthropic_define.json").read_text(encoding="utf-8"))["lineas"]]
tinta_d, LD = renglones(AQUI / "web/anthropic_define.png")
cy = (jd[0][1] + jd[0][3]) / 2
iw = next(i for i, r in enumerate(LD) if r[1] <= cy + 6 and r[3] >= cy - 6)
D_DIST, D_W1, D_W2, D_A1, D_A2, D_A3 = LD[iw - 1], LD[iw], LD[iw + 1], LD[iw + 2], LD[iw + 3], LD[iw + 4]
pw1, pa1 = palabras(tinta_d, D_W1), palabras(tinta_d, D_A1)
assert (len(pw1), len(pa1)) == (10, 11), "«• Workflows are systems where LLMs and tools are orchestrated» / «• Agents, on the other hand, …»"
B_DIST = (D_DIST[0] - 6, D_DIST[1] - 6, D_DIST[2] + 6, D_DIST[3] + 6)              # «architectural distinction between workflows and agents:»
B_WF = (D_W1[0] - 6, D_W1[1] - 6, max(D_W1[2], D_W2[2]) + 6, D_W2[3] + 6)                # la definición de workflow (2 renglones)
B_AG = (D_A1[0] - 6, D_A1[1] - 6, max(D_A1[2], D_A2[2], D_A3[2]) + 6, D_A3[3] + 6)      # la de agente (3 renglones)
TIT = next(r for r in LD if 1000 < r[1] < 1060)                                         # «When (and when not) to use agents»
assert TIT[3] - TIT[1] > 30 and len(palabras(tinta_d, TIT, hueco=10)) == 7, TIT
B_TIT = (TIT[0] - 8, TIT[1] - 8, TIT[2] + 8, TIT[3] + 8)
t_enw, t_ena, t_cual, t_C = s("en un workflow el"), s("en un agente lo"), s("cuál conviene"), s("para cotizar un", -.3)
X0, X1 = 50, 1130
F = lambda y0, y1, **k: define.vista(caja=(X0, y0, X1, y1), libre=True, **{"margen": .03, **k})
P.plano(t_anth, t_C + .35, define, etiqueta=E_PAG, fondo=PAPEL, corte="funde",
        cam=[F(D_W1[1] - 120, D_A3[3] + 20, ancla=.3), F(D_W1[1] - 20, D_W2[3] + 20, t=t_enw - .3, dur=1.0, ancla=.3),
             F(D_A1[1] - 20, D_A3[3] + 20, t=t_ena - .3, dur=1.0, ancla=.36), F(TIT[1] - 40, TIT[3] + 40, t=t_cual - .3, dur=1.2, ancla=.4)],
        resaltes=cadena([(t_anth + .02, B_DIST), (t_enw - .05, B_WF), (t_ena - .05, B_AG), (t_cual, B_TIT)], t_C + .3))
P.rotulo(t_cual, t_C - .3, "¿Conoces los pasos de antemano?", "de antemano")

# ------------------------------------------------------------------ C · la banda (pasos conocidos), el repartidor y la respuesta
P.grafico(t_C, P.dur, "anim", etiqueta=DIBUJO,
          sonidos={"vuelos": [round(M["banda2"] + 1.2, 3), M["rep2"], M["sale"]], "burbujas": [round(M["sale"] + 1.3, 3)]}, **COMUN)
P.guarda()
dur_anim = t_b + (P.dur - t_C)
print(f"A: 0 → {t_b:.2f} · B: {t_b:.2f} → {t_C:.2f} · C: {t_C:.2f} → {P.dur:.2f} · animación {dur_anim:.1f} s de {P.dur:.1f} ({dur_anim / P.dur:.0%})")
