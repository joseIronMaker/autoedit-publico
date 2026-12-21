"""a11 · Un equipo: cuándo partir al agente en dos (segunda versión: la pastelería).

Se entiende solo: abre con el WhatsApp de Luis («ya le pagué a Lucía en efectivo… ¿me lo anotas?») y cierra con la
respuesta en el teléfono. Dos tramos animados (`anim/a11.ts`: un mostrador con las nueve herramientas que anota el pago
de oídas; luego dos estaciones, Miga y la cobranza, el mismo modelo dos veces, cada una con su hoja y su regla) y, entre
los dos, la prueba: la corrida real de las tres formas (con lo que Miga le pasó a la cobranza y lo que ésta contestó) y el
código. Los textos de la animación salen de la corrida real y los tiempos, de la voz.

    PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a11_equipo/escena.py
"""
import json
import re
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from clase import Clase  # noqa: E402

P = Clase(AQUI, "a11", 11, "Un equipo")
T = P.T

cor = P.term("corre", AQUI / "cast/01_corre.cast")
cod = P.term("codigo", AQUI / "cast/02_codigo.cast", cols=76)      # a 76 columnas los renglones largos no se parten
PROG = "python lecciones/11_equipo.py"
DIBUJO = "dibujo · con los datos de la corrida real"
CURSO = Path.home() / "tiktok/curso-agentes"

# ------------------------------------------------------------------ los textos de la animación: los de la corrida real
pant = [l.rstrip() for l in cor._pantalla()]
fila = lambda txt, desde=0: next(k for k in range(desde, len(pant)) if pant[k].lstrip().startswith(txt))


def bloque(f0, prefijo="  "):
    """Los renglones seguidos que empiezan con `prefijo` (sin él), juntos con espacios."""
    out, k = [], f0
    while k < len(pant) and pant[k].startswith(prefijo):
        out.append(pant[k][len(prefijo):].strip())
        k += 1
    return " ".join(out), k


f_msg = fila("» ")
msg = (pant[f_msg][2:] + " " + pant[f_msg + 1]).strip()            # el mensaje, partido a 54 columnas por palabras
assert msg.startswith("Hola, soy Luis.") and msg.endswith("¿me lo anotas?"), msg
v = {n: fila(f"{n} · ") for n in (1, 2, 3)}
uso = {n: pant[fila("usó:", v[n])].split("usó: ", 1)[1] for n in (1, 2, 3)}
pagos = {n: int(pant[fila("pagos anotados:", v[n])].split(": ")[1]) for n in (1, 2, 3)}
ctx = {n: pant[fila("contexto:", v[n])].split("contexto: ")[1] for n in (1, 2, 3)}
assert "9 HERRAMIENTAS" in pant[v[1]] and "28 POLÍTICAS" in pant[v[2]], (pant[v[1]], pant[v[2]])
assert "registra_pago" in uso[1] and pagos == {1: 1, 2: 0, 3: 0}, (uso, pagos)
tok1, tok2 = (int(re.match(r"(\d+) tokens", ctx[n]).group(1)) for n in (1, 2))
tokM, tokC = map(int, re.fullmatch(r"Miga (\d+) tokens, cobranza (\d+)", ctx[3]).groups())
resp1, _ = bloque(fila("contexto:", v[1]) + 1)
asunto, k = bloque(fila("Miga → cobranza › ", v[3]), "  Miga → cobranza › ")
usoC = pant[k].split("cobranza usó: ", 1)[1]
respC, k = bloque(k + 1, "  cobranza → Miga › ")
while not pant[k].strip():                                          # la respuesta de la cobranza trae un renglón en blanco
    k += 1
mas, k = bloque(k, "  cobranza → Miga › ")
respC = (respC + " " + mas).strip()
assert uso[3] == "pregunta_a_cobranza" and usoC == "pendientes_de_pago", (uso[3], usoC)
resp, _ = bloque(fila("contexto:", v[3]) + 1)
assert "325" in resp and "Lucía" in resp, resp
# lo que devuelven las herramientas: es código fijo sobre los datos de la pastelería (corrido a mano, sin modelo)
PEND = "Deben anticipo: Luis $325, don Ramiro $160, Toño $390."
herr = (CURSO / "miga/herramientas.py").read_text()
assert 'return "Deben anticipo: " + ", ".join(deben) + "."' in herr and 'f"Anotado: {c[\'nombre\']} pagó {en_pesos(monto)}."' in herr
assert "325 pesos" in resp1                                         # el pago que anotó la primera forma: 325, de Luis
leccion = (CURSO / "lecciones/11_equipo.py").read_text()
REGLA = re.search(r'REGLA = \("(.+?)"\s*"(.+?)"\)', leccion, re.S)
REGLA = (REGLA.group(1) + REGLA.group(2)).replace('"\n           "', "")
assert REGLA == "Un pago en efectivo cuenta hasta que Lucía, la dueña, confirma que lo recibió.", REGLA
# las listas de herramientas: del código grabado (renglones 71 y 87-88) y de las 9 de la primera forma
ccod = " ".join(l.strip() for l in cod._pantalla())
assert "[pendientes_de_pago, registra_pago]" in ccod and "[catalogo, disponibilidad, levanta_pedido," in ccod
TODAS = ["catalogo", "disponibilidad", "tipo_de_cambio", "clientes", "levanta_pedido", "pendientes_de_pago", "registra_pago",
         "reembolsa", "avisa_al_cliente"]
assert all(n in herr for n in TODAS) and "TODAS = [catalogo, disponibilidad, tipo_de_cambio, clientes," in herr
corta = respC[:respC.index("dinero") + len("dinero")] + "…"        # lo que la cobranza teclea en el dibujo: su primera frase
corta = corta[corta.index("Con gusto"):]
assert "en cuanto Lucía me confirme" in respC
TXT = {"quien": "Luis", "hora": "mié 18:31", "msg": msg,
       "pide1": "pide → " + " y ".join(uso[1].split(", ")), "sello1": "Anotado: Luis pagó $325.",
       "pide2": "pide → pregunta_a_cobranza", "encargo": asunto, "regla": REGLA,
       "pide3": "pide → " + usoC, "sello3": "Deben: Luis $325, …", "respC": corta, "selloC": "en cuanto Lucía confirme",
       "resp": resp, "todas": TODAS, "miga": ["catalogo", "disponibilidad", "levanta_pedido"], "agente": "pregunta_a_cobranza",
       "cobranza": ["pendientes_de_pago", "registra_pago"]}
assert PEND.startswith("Deben") and "Luis $325" in PEND

# ------------------------------------------------------------------ las marcas, de la voz
s = lambda f, d=0.0: round(T(f).s + d, 3)
larga = lambda x: len(x) / 26
t_a1 = s("así se ve", -1.0)                                         # fin del tramo A
M = {"msg": -.1, "puntos": 2.3, "tarde": s("ya le pagué"), "mesa1": s("quien contesta es"), "regla0": s("pero la regla de"),
     "forma1": s("primera forma un"), "duda": s("con las nueve"), "pide1": s("el modelo revisa"),
     "separa": s("segunda forma un"), "mesa2": s("miga atiende y"), "pide2": s("tiene una herramienta que"),
     "encarga": s("la cobranza empieza"), "pide3": s("dos herramientas y una", -.3), "contesta3": s("revisa lo pendiente no"),
     "regresa": s("le regresa a miga"), "junta": s("partir al agente"), "final": s("y luis recibe", -.5), "fin": P.dur}
M["recibe1"] = round(max(s("y anota el pago"), M["pide1"] + larga(TXT["pide1"]) + .3), 3)
M["oidas"] = round(max(s("de oídas nadie"), M["recibe1"] + .9), 3)
M["recibe3"] = round(M["pide3"] + larga(TXT["pide3"]) + .4, 3)
M["contesta3"] = round(max(M["contesta3"], M["recibe3"] + .6), 3)
M["regresa"] = round(max(M["regresa"], M["contesta3"] + larga("Cobranza: " + corta) + .1), 3)
M["contesta2"] = round(M["regresa"] + 1.35 + .5, 3)
assert M["oidas"] + .8 < M["separa"] and M["encarga"] + 1.4 < M["pide3"], M
assert M["contesta3"] + larga("Cobranza: " + corta) < M["regresa"] + .2, (M["contesta3"], larga(corta), M["regresa"])
t_c0 = round(M["junta"] - .3, 3)                                    # principio del tramo C

saltos = [round(M["duda"] + k / 7, 3) for k in range(int((M["pide1"] + .4 - M["duda"]) * 7))]
SON_A = {"burbujas": [0.0], "maquina": [[M["pide1"], round(M["pide1"] + larga(TXT["pide1"]), 3)], [M["pide2"], round(M["pide2"] + larga(TXT["pide2"]), 3)],
                                         [M["pide3"], round(M["pide3"] + larga(TXT["pide3"]), 3)], [M["contesta3"], round(M["contesta3"] + larga(corta), 3)],
                                         [M["contesta2"], round(min(t_a1, M["contesta2"] + larga(resp)), 3)]],
         "fichas": saltos, "sellos": [M["recibe1"], M["oidas"], M["recibe3"], round(M["regresa"] + 1.35, 3)],
         "vuelos": [M["mesa1"], M["separa"], M["mesa2"], M["encarga"], M["regresa"]], "tarjetas": [round(M["mesa1"] + .3, 3), round(M["separa"] + 1.2, 3)]}
SON_C = {"vuelos": [M["junta"]], "burbujas": [round(M["final"] + .8, 3)]}
COMUN = dict(escena="a11", m=M, txt=TXT)

# ------------------------------------------------------------------ A · una sola mesa, de oídas; luego, dos estaciones
P.grafico(0, t_a1, "anim", etiqueta=DIBUJO, entra=0, sonidos=SON_A, **COMUN)
P.rotulo(M["mesa1"] + .3, M["regla0"] - .3, "El modelo: la IA que lee y escribe texto.", "El modelo")

# ------------------------------------------------------------------ B · la prueba: las tres formas, corriendo de verdad
a1, e1, _ = cor.orden(PROG)
c1, c1p, c2, c2p, c3 = (P.aparece(cor, x) for x in ("1 · UN AGENTE", "pagos anotados: 1", "2 · EL MISMO", "contexto: " + ctx[2],
                                                    "3 · UN EQUIPO"))
c3f = P.aparece(cor, "contexto: " + ctx[3])
assert e1 < c1 < c1p <= c2 < c2p <= c3 < c3f, (e1, c1, c1p, c2, c2p, c3, c3f)   # cada resultado sale junto con el título siguiente
f1, f2, f3 = v[1], v[2], v[3]
fM, fU, fR = fila("Miga → cobranza", f3), fila("cobranza usó", f3), fila("cobranza → Miga", f3)
fP3, fC3 = fila("pagos anotados", f3), fila("contexto", f3)
ffin = max(i for i, l in enumerate(pant) if l.strip() and not l.startswith("agentes $"))
W = 54

t_asi, t_nueve, t_un = s("así se ve"), s("nueve herramientas sin"), s("un pago anotado")
t_28, t_noan, t_lee2 = s("con las veintiocho"), s("no lo anota pero"), s("pero lee dos")
t_eq, t_cero, t_crev, t_creg, t_mlee = (s("con el equipo cero"), s("cero pagos la"), s("la cobranza revisa lo"), s("contesta con la regla"),
                                         s("miga lee setecientos"))
t_cod = s("en el código la", -.6)


def V(f0, f1, c0=0, c1=W, **k):
    return cor.vista(f0, f1, c0, c1, libre=True, **{"margen": .04, **k})


P.plano(t_a1, t_cod, cor, etiqueta="terminal · " + PROG,
        tmap=[(t_a1, a1 - .05), (t_a1 + .8, e1 + .05), (t_asi + .5, c1 + .1), (t_un - .4, c1p - .02), (t_un - .2, c1p + .1),
              (t_noan - .4, c2p - .02), (t_noan - .2, c2p + .1), (t_eq - .3, c3f - .02), (t_eq, c3f + .3)],
        teclas=cor.teclas(PROG),
        cam=[V(0, 3, 0, 52), V(0, f1 + 6, t=t_asi + 1.2, dur=1.0), V(f1 - 1, f2 + 8, t=t_28 - .4, dur=1.0),
             V(f3, ffin, t=t_eq - .3, dur=1.0), V(fU - 1, fR + 4, t=t_crev - .2, dur=1.0), V(f3, ffin, t=t_mlee - .4, dur=1.0)],
        resaltes=[(t_un - .1, t_28 - .4, cor.renglon("pagos anotados: 1"), .3),
                  (t_noan, t_lee2 - .1, cor.renglon("pagos anotados: 0", n=0), .3),
                  (t_lee2, t_eq - .4, cor.renglon("contexto: " + ctx[2]), .3),
                  (t_cero, t_crev - .1, cor.renglon("pagos anotados: 0", n=1), .3),
                  (t_crev, t_creg - .1, cor.renglon("cobranza usó"), .3),
                  (t_creg, t_mlee - .2, cor.caja(fR, 0, fR + 3, W - 1), .3),
                  (t_mlee, t_cod - .1, cor.renglon("contexto: " + ctx[3]), .3)])
P.rotulo(t_un - .1, t_28 - .3, "Sin reglas: un pago anotado.", "un pago anotado", chico=True)
P.rotulo(t_lee2, t_eq - .3, "contexto: lo que lee el modelo en una llamada.", "contexto", chico=True)
P.rotulo(t_creg, t_mlee - .2, "La regla la trae la cobranza.", "la cobranza", chico=True)
P.rotulo(t_mlee, t_cod - .2, f"Miga {tokM} tokens; la cobranza, {tokC}.", f"{tokM}", chico=True)
P.acento(t_un, "rechazo")
P.acento(t_cero, "ok")

# ------------------------------------------------------------------ el código: la cobranza es un agente; para Miga, una herramienta
cp = cod._pantalla()
fc0 = next(k for k, l in enumerate(cp) if "cobranza = create_agent(" in l)
ft0 = next(k for k, l in enumerate(cp) if l.strip().endswith("@tool"))
fin_ = next(k for k, l in enumerate(cp) if "final = cobranza.invoke(" in l)
fret = next(k for k, l in enumerate(cp) if 'return final["messages"][-1].text' in l)
fm0 = next(k for k, l in enumerate(cp) if "miga = create_agent(" in l)
fm1 = next(k for k, l in enumerate(cp) if "system_prompt=MIGA)" in l)
t_dos, t_para, t_pasa = s("dos herramientas y su"), s("y para miga es"), s("le pasa el asunto")


def C(f0, f1, c0=5, c1=63, **k):                                   # sin los números de renglón: así la letra queda de ~26 px
    return cod.vista(f0, f1, c0, c1, libre=True, **{"margen": .02, **k})


P.plano(t_cod, t_c0, cod, tmap=[(t_cod, cod.dur)], etiqueta="terminal · lecciones/11_equipo.py",
        cam=[C(fc0, fc0 + 3), C(ft0, fret, 5, 67, t=t_para - .4, dur=1.0), C(ft0, fm1, 5, 67, t=t_para + 1.4, dur=1.2),
             C(ft0, fret, 5, 67, t=t_pasa - .3, dur=1.0)],
        resaltes=[(t_cod + .6, t_dos - .1, cod.caja(fc0, 5, fc0, 30), .4),
                  (t_dos, t_para - .5, cod.caja_de("[pendientes_de_pago, registra_pago]"), .4),
                  (t_dos + 1.2, t_para - .5, cod.caja_de("{REGLA}"), .45),
                  (t_para, t_para + 1.3, cod.renglon("def pregunta_a_cobranza", c0=5), .4),
                  (t_para + 1.4, t_pasa - .1, cod.caja_de("pregunta_a_cobranza]"), .45),
                  (t_pasa, t_c0 - .1, cod.caja_de("cobranza.invoke("), .45),
                  (t_pasa + 1.6, t_c0 - .1, cod.caja_de('final["messages"][-1].text'), .45)])
P.rotulo(t_cod + .6, t_dos - .2, "create_agent: así se arma un agente.", "create_agent", chico=True)
P.rotulo(t_dos, t_para - .2, "system_prompt: sus instrucciones, con la regla.", "system_prompt", chico=True)
P.rotulo(t_para, t_pasa - .2, "@tool: para Miga, una herramienta más.", "@tool", chico=True)
P.rotulo(t_pasa, t_c0 - .2, "invoke: corre a la cobranza y espera.", "invoke", chico=True)

# ------------------------------------------------------------------ C · las dos estaciones; la respuesta llega
P.grafico(t_c0, P.dur, "anim", etiqueta=DIBUJO, sonidos=SON_C, **COMUN)
P.rotulo(M["junta"] + .2, M["final"] - .3, "Más listo, no: menos que leer y su propia regla.", "su propia regla", chico=True)
P.guarda()
anim = t_a1 + (P.dur - t_c0)
print(f"A: 0 → {t_a1} · B: {t_a1} → {t_c0} · C: {t_c0} → {P.dur:.2f} · animación {anim:.1f} s de {P.dur:.1f} ({anim / P.dur:.0%})")
print(f"tokens: 1 → {tok1} · 2 → {tok2} · Miga {tokM} · cobranza {tokC}")
print("textos:", json.dumps({k: v for k, v in TXT.items() if k not in ("todas", "miga", "cobranza")}, ensure_ascii=False)[:1200])
