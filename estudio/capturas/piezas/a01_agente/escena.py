"""a01 · Qué es un agente: un modelo, herramientas y un ciclo (segunda versión: la pastelería).

Se entiende solo: abre con el WhatsApp que recibe la Pastelería Migajón y cierra con la respuesta en el teléfono.
Dos tramos animados (`anim/a01.ts`: el mostrador, la máquina de escribir que es el modelo, las herramientas) y, entre los
dos, la prueba: la corrida real, el código y la página de Anthropic. Los textos de la animación salen de la corrida real
(`cast/02_corre.cast`) y los tiempos, de la voz.

    PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a01_agente/escena.py
"""
import json
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from clase import Clase  # noqa: E402

P = Clase(AQUI, "a01", 1, "Qué es un agente")
T = P.T

cod = P.term("codigo", AQUI / "cast/01_codigo.cast")
corre = P.term("corre", AQUI / "cast/02_corre.cast")
pag = P.imagen("anthropic", AQUI / "web/anthropic_ciclo.png")
ARCH = "terminal · lecciones/01_agente.py"
DIBUJO = "dibujo · con los datos de la corrida real"


# ------------------------------------------------------------------ los textos de la animación: los de la corrida real
def tras(rotulo):
    """Lo que la corrida imprimió después de `rotulo` hasta el siguiente renglón con rótulo (une los renglones partidos)."""
    pant = [l.rstrip() for l in corre._pantalla()]
    i = next(k for k, l in enumerate(pant) if rotulo in l)
    txt = [pant[i].split(rotulo, 1)[1].strip()] if pant[i].split(rotulo, 1)[1].strip() else []
    for l in pant[i + 1:]:
        if not l.strip() or l.startswith("agentes $") or l.isupper() or l.lstrip().startswith(("pide", "recibe")):
            break
        txt.append(l.strip())
    return " ".join(txt)


pant = corre._pantalla()
pregunta = tras("» ")
inventada = tras("EL MODELO SOLO")
f_ult = max(i for i, l in enumerate(pant) if l.lstrip().startswith("recibe ←"))
respuesta = " ".join(l.strip() for l in pant[f_ult + 1:] if l.strip() and not l.startswith("agentes $"))
respuesta = respuesta[respuesta.index("Hola"):] if "Hola" in respuesta else respuesta
r1 = next(l for l in pant if "recibe ← sábado" in l)
assert "lleno (6 de" in r1 and "6)." in " ".join(pant), "la agenda real dice horno lleno, 6 de 6"
assert "mediano (20) $690" in " ".join(pant), "el catálogo real dice $690"
assert "650" in inventada, "el modelo solo dijo 650"
TXT = {"pregunta": pregunta, "inventada": inventada, "respuesta": respuesta,
       "pide1": "pide → disponibilidad {'dia': 'sábado'}", "sello1": "horno lleno (6 de 6)",
       "pide2": "pide → catalogo {'producto': 'tres leches'}", "sello2": "mediano (20) $690"}
for k in ("pide1", "pide2"):
    assert TXT[k].replace("pide → ", "pide   → ") in " ".join(pant), k
CPS_I, CPS_R = 34, 50                                              # la máquina teclea al ritmo de la voz

# ------------------------------------------------------------------ las marcas, de la voz
s = lambda f, d=0.0: round(T(f).s + d, 3)
M = {"msg": -.12, "puntos": 2.3, "miga": s("es miga"), "sola": s("primero mira"), "lee": s("lee texto"), "escribe": s("escribe texto"),
     "inventa": s("contesta muy seguro"), "mal": s("se lo inventó", .1), "nove": s("ve la agenda"),
     "herr": s("ahora le doy"), "ag": s("la agenda y"), "ca": s("el catálogo"),
     "pide1": s("quiere la agenda", .05), "pide2": s("y el precio"), "lleva1": s("tu programa las"), "recibe1": s("horno lleno"),
     "recibe2": s("seiscientos noventa otra", .35), "vuelve2": s("otra vuelta el"), "lee2": s("el modelo lo lee"), "decide": s("si le faltara"),
     "mismo": s("no es una inteligencia", .1), "manos": s("con manos"), "otra": s("dar otra vuelta", -.1),
     "sale": s("y el cliente se"), "fin": P.dur}
M["lleva2"] = round(M["recibe1"] + .25, 3)                         # de la agenda al catálogo, en la misma vuelta
M["contesta"] = round(s("ya no le falta") + .15, 3)
assert M["lleva2"] + .9 < M["recibe2"] and M["pide2"] + len(TXT["pide2"]) / 26 < M["lleva1"]
t_asi = s("así se ve")
assert M["contesta"] + len(respuesta) / CPS_R + .4 < t_asi, "la respuesta se termina de teclear antes de la corrida real"
SON = {"maquina": [[M["inventa"], round(M["inventa"] + len(inventada) / CPS_I, 3)], [M["pide1"], round(M["pide1"] + len(TXT["pide1"]) / 26, 3)],
                   [M["pide2"], round(M["pide2"] + len(TXT["pide2"]) / 26, 3)], [M["contesta"], round(M["contesta"] + len(respuesta) / CPS_R, 3)]],
       "sellos": [M["mal"], M["recibe1"], M["recibe2"]],
       "vuelos": [M["sola"], M["herr"], round(M["herr"] + .6, 3), M["lleva1"], M["lleva2"], M["vuelve2"]],
       "burbujas": [0.0]}
COMUN = dict(escena="a01", m=M, txt=TXT, cps_inv=CPS_I, cps_resp=CPS_R, paralelo=True)   # la corrida pidió las dos a la vez

# ------------------------------------------------------------------ A · el mensaje, el modelo solo y el ciclo, dibujados
P.grafico(0, t_asi, "anim", etiqueta=DIBUJO, entra=0, sonidos=SON, **COMUN)
P.rotulo(M["miga"], M["sola"] - .3, "Contesta Miga, un agente de IA.", "agente de IA")
P.rotulo(s("un modelo es"), M["inventa"] - .4, "Un modelo lee texto y escribe texto.", "texto", chico=True)
P.rotulo(M["nove"], M["herr"] - .3, "No ve la agenda ni los precios.", "No ve", chico=True)
P.rotulo(M["herr"] + .1, s("y aquí está") - .3, "Dos herramientas: la agenda y el catálogo.", "herramientas", chico=True)
P.rotulo(s("el modelo no ejecuta"), M["pide2"] - .2, "El modelo no ejecuta nada. Solo pide.", "Solo pide.")
P.rotulo(M["pide2"], M["lleva1"] - .3, "Pide las dos cosas a la vez.", "a la vez", chico=True)
P.rotulo(M["lleva1"], M["vuelve2"] - .3, "Tu programa lo ejecuta.", "Tu programa")
P.rotulo(s("y decide"), s("ya no le falta") - .3, "¿Ya puedo contestar, o me falta algo?", "me falta algo", chico=True)

# ------------------------------------------------------------------ B · la prueba: así se ve corriendo de verdad
a, e, f = corre.orden("python lecciones/01_agente.py")
t_solo, t_pide, t_cod = s("dijo seiscientos"), s("pide las dos cosas"), s("este es el código")
t_rec, t_cont = s("recibe las dos"), s("y contesta lo")
c_solo, c_inv = P.aparece(corre, "EL MODELO SOLO"), P.aparece(corre, "cuesta 650")
c_p1 = P.aparece(corre, "pide   → disponibilidad")
c_fin = P.aparece(corre, "Hola, para este")
fq, _ = corre.busca("» ¿Tienen")
fm, _ = corre.busca("EL MISMO MODELO")
fp1, _ = corre.busca("pide   → disponibilidad")
fp2, _ = corre.busca("pide   → catalogo")
ff, _ = corre.busca("Hola, para este")
ffin = max(i for i, l in enumerate(pant) if l.strip() and not l.startswith("agentes $"))
C = 56                                                             # columnas que ocupa la corrida
P.plano(t_asi - .35, t_cod, corre, etiqueta="terminal · python lecciones/01_agente.py",
        tmap=[(t_asi - .35, a - .1), (t_asi + .5, e + .05), (t_asi + .8, c_solo - .05), (t_solo - .4, c_inv + .3),
              (t_pide - .25, c_p1 - .02), (t_pide, c_p1 + .1), (t_cont - .2, c_fin - .02), (t_cont + .4, c_fin + .4)],
        teclas=corre.teclas("python lecciones/01_agente.py"),
        cam=[corre.vista(0, 3, 0, 40, libre=True), corre.vista(fq, fm - 2, 0, C, t=t_asi + .8, dur=1.0, margen=.05, libre=True),
             corre.vista(fm, ff - 1, 0, C, t=t_pide - .4, dur=1.0, margen=.04, libre=True),
             corre.vista(fp1, ffin, 0, C, t=t_cont - .4, dur=1.2, margen=.04, libre=True)],
        resaltes=[(t_solo - .1, t_pide - .4, corre.caja_de("cuesta 650"), .45),
                  (t_pide, t_rec - .05, corre.caja(fp1, 0, fp1, C - 8), .35), (t_pide + .15, t_rec - .05, corre.caja(fp2, 0, fp2, C - 6), .35),
                  (t_rec, t_cont - .1, corre.caja(fp1 + 1, 0, ff - 1, C), .35),
                  (t_cont + .1, t_cod - .15, corre.caja(ff, 0, ffin, C), .35)])
P.rotulo(t_solo - .3, t_pide - .3, "Solo: «sí», y 650 pesos. Inventado.", "Inventado.", chico=True)
P.rotulo(t_pide, t_cod - .3, "Pide las dos. Recibe las dos. Contesta.", "Contesta.")
P.acento(t_solo + .1, "rechazo")
P.acento(t_cont + .2, "ok")

# ------------------------------------------------------------------ el código: es un while
fw, _ = cod.busca("while True")
f_caj, _ = cod.busca("cajon = {h.name")
f_ag, _ = cod.busca("agente = solo.bind_tools")
f_if, _ = cod.busca("if not respuesta.tool_calls")
f_for, _ = cod.busca("for pedido in")
f_fin, _ = cod.busca("dice(respuesta.text)")
FC, ANCHO = cod.dur, 62


def codigo(f0, f1, c0=0, c1=ANCHO, **k):
    return cod.vista(f0, f1, c0, c1, libre=True, **k)


t_while, t_llama, t_sip, t_sino, t_eso = s("un while"), s("llama al modelo"), s("si pidió algo"), s("si no pidió"), s("eso es un agente")
P.plano(t_cod, t_eso, cod, tmap=[(t_cod, FC)], etiqueta=ARCH,
        cam=[codigo(f_caj, f_fin, margen=.06), codigo(fw - 1, f_fin, t=t_while - .2, dur=1.4), codigo(fw, f_fin - 1, 3, ANCHO, t=t_sip - .4, dur=1.4, margen=.04)],
        resaltes=[(t_while, t_llama - .1, cod.caja_de("while True:"), .5), (t_llama, t_sip - .1, cod.renglon("respuesta = agente.invoke", c0=5), .45),
                  (t_sip, t_sino - .15, cod.caja(f_for, 5, f_fin - 1, ANCHO - 2), .45), (t_sino, t_eso - .2, cod.caja(f_if, 5, f_if + 1, ANCHO - 20), .45)])
P.rotulo(t_while, t_llama - .1, "Es un while.", "while")
P.rotulo(t_llama, t_sip - .15, "Llama al modelo.", "modelo", chico=True)
P.rotulo(t_sip, t_sino - .2, "Si pidió algo: lo ejecuta y se lo regresa.", "lo ejecuta", chico=True)
P.rotulo(t_sino, t_eso - .3, "Si no pidió nada: termina.", "termina", chico=True)

# ------------------------------------------------------------------ la definición, sobre el código que la cumple
t_um, t_hs, t_ci, t_ant = s("un modelo herramientas"), s("herramientas y un ciclo"), s("y un ciclo"), s("anthropic lo define")
P.plano(t_eso, t_ant, cod, tmap=[(t_eso, FC)], etiqueta=ARCH,
        cam=[codigo(f_caj, fw + 1, margen=.05), codigo(f_caj, fw, t=t_eso + .1, dur=1.4, margen=.04)],
        resaltes=[(t_um, t_ant - .15, cod.caja_de("solo"), .3), (t_hs, t_ant - .15, cod.caja_de("(catalogo, disponibilidad)"), .3),
                  (t_ci + .2, t_ant - .15, cod.caja_de("while True:"), .3)])
P.rotulo(t_um - .1, t_ant - .3, "Un modelo, herramientas y un ciclo.", "un ciclo")
P.acento(t_ci + .25, "ok")

# ------------------------------------------------------------------ la fuente: la página real de Anthropic
t_usando, t_ciclo2, t_noes = s("modelos usando herramientas"), s("en un ciclo"), M["mismo"] - .1
J = json.loads((AQUI / "web/anthropic_ciclo.json").read_text(encoding="utf-8"))
l1, l2 = [(l["x"], l["y"], l["x"] + l["w"], l["y"] + l["h"]) for l in J["lineas"]]
P.plano(t_ant, t_noes + .35, pag, etiqueta="anthropic.com · «Building effective agents» (19 dic 2024)", fondo="#faf9f5", corte="funde",
        cam=[pag.vista(caja=(330, 440, 1130, 660), margen=.02, libre=True), pag.vista(caja=(380, 474, 1120, 640), margen=.02, t=t_ant + .2, dur=1.2, libre=True),
             pag.vista(caja=(120, 500, 880, 670), margen=.02, t=t_usando + .2, dur=.9, libre=True),
             pag.vista(caja=(180, 850, 1020, 1270), margen=.03, t=t_ciclo2 + .2, dur=1.0, libre=True)],
        resaltes=[(t_ant + .25, t_ciclo2 + .4, l1, .6), (t_ant + .3, t_ciclo2 + .4, l2, .6), (t_ciclo2 + .3, t_noes, (200, 870, 1000, 1250), .6)])
P.rotulo(t_ant + .1, t_usando - .2, "Anthropic, la empresa que hace Claude:", "Claude", chico=True)
P.rotulo(t_usando, t_noes - .2, "«…modelos de lenguaje usando herramientas… en un ciclo»", "en un ciclo", chico=True)

# ------------------------------------------------------------------ C · el mismo modelo, con manos; la respuesta llega
P.grafico(t_noes, P.dur, "anim", etiqueta=DIBUJO, sonidos={"vuelos": [M["sale"]], "burbujas": [round(M["sale"] + 1.2, 3)]}, **COMUN)
P.rotulo(M["manos"] - .2, M["otra"] - .2, "El mismo modelo, con manos.", "con manos")
P.guarda()
print("A: 0 →", t_asi, "· B:", t_asi, "→", t_noes, "· C:", t_noes, "→", P.dur)
print("textos:", json.dumps(TXT, ensure_ascii=False)[:600])
