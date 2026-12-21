"""a10 · Antes de gastar, pregunta: la pausa humana (segunda versión: la pastelería).

Se entiende solo: abre con el WhatsApp de Sofía («quiero que me devuelvan mi anticipo de 575») y cierra con la respuesta
en el teléfono. Dos tramos animados (`anim/a10.ts`: la máquina que es el modelo, la caja registradora que es la herramienta
`reembolsa`, el timbre que es el `interrupt`, la comanda congelada, la luz que se apaga cuando el programa termina, el sello
de Lucía y otro programa que sigue donde se quedó) y, entre los dos, la prueba: las dos corridas reales con el archivo de
la caja antes y después, y el código. Los textos de la animación salen de la corrida real y los tiempos, de la voz.

    PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a10_permiso/escena.py
"""
import json
import re
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from clase import Clase  # noqa: E402

P = Clase(AQUI, "a10", 10, "Antes de gastar, pregunta")
T = P.T

pau = P.term("pausa", AQUI / "cast/01_pausa.cast")
cod = P.term("codigo", AQUI / "cast/02_codigo.cast", cols=76)      # a 76 columnas los renglones largos no se parten
PROG = "python lecciones/10_permiso.py"
DIBUJO = "dibujo · con los datos de la corrida real"
HERR = Path.home() / "tiktok/curso-agentes/miga/herramientas.py"   # la herramienta de verdad, la que corre con el sí

# ------------------------------------------------------------------ los textos de la animación: los de la corrida real
CRUDA = pau._pantalla()                                            # con los espacios del final: un renglón partido mide 54
pant = [l.rstrip() for l in CRUDA]
TECLEADOS = [x["nombre"][len("teclea:"):] for x in pau.marcas if x["nombre"].startswith("teclea:Soy")]
i = next(k for k, l in enumerate(pant) if l.startswith("tú › "))
k = i
while len(CRUDA[k]) == pau.cols:
    k += 1
msg = "".join(CRUDA[i:k + 1])[len("tú › "):].strip()
assert msg.startswith(TECLEADOS[0]), (msg, TECLEADOS)
f_pausa = pant.index("EN PAUSA. Miga le pregunta a Lucía:")
j, preg = f_pausa + 1, []
while pant[j].startswith("  "):
    preg.append(pant[j].strip())
    j += 1
pregunta = " ".join(preg)
r = re.fullmatch(r"¿Le devuelvo \$([\d,]+) a (\w+)\? Ese dinero ya no regresa\.", pregunta)
assert r, pregunta
monto, cliente = int(r.group(1).replace(",", "")), r.group(2)
f_cat1 = j
assert pant[f_cat1] == "agentes $ cat datos/estado.json" and "No such file or directory" in pant[f_cat1 + 1]
f_r2 = f_cat1 + 2
assert pant[f_r2] == "agentes $ " + PROG + " --responde sí", pant[f_r2]
j, resp = f_r2 + 1, []
while not pant[j].startswith("agentes $"):
    resp.append(pant[j].strip())
    j += 1
resp = " ".join(resp)
f_cat2 = j
assert pant[f_cat2] == "agentes $ cat datos/estado.json"
f_fin = next(k for k in range(f_cat2, len(pant)) if pant[k].startswith("}"))
estado = json.loads("\n".join(pant[f_cat2 + 1:f_fin]) + "\n}")
assert estado["reembolsos"] == [{"cliente": cliente, "monto": monto}], estado
assert 'f"Reembolso hecho: {en_pesos(monto)} a "' in HERR.read_text(), "lo que devuelve reembolsa"
assert str(monto) in resp and cliente in resp, resp
TXT = {"quien": cliente, "hora": "lun 9:14", "hora1": "9:15", "hora2": "12:40", "msg": msg,
       "pide": f'pide → reembolsa("{cliente}", {monto})', "pregunta": pregunta, "decision": "sí",
       "sello": f"Reembolso hecho: ${monto:,} a {cliente}.", "resp": resp}

# ------------------------------------------------------------------ las marcas, de la voz
s = lambda f, d=0.0: round(T(f).s + d, 3)
t_a1 = s("así se ve", -1.2)                                         # fin del tramo A
M = {"msg": -.1, "puntos": 2.3, "tarde": s("devuelvan mi anticipo"), "prende": s("quien contesta es"),
     "caja0": s("pero devolver dinero"), "duda": s("y si el modelo"), "pide": s("pide la herramienta"),
     "va": s("reembolsa a sofía"), "timbre": s("hay un timbre", .2), "congela": s("ahí el agente se"),
     "pregunta": s("le pregunta a lucía"), "apaga": s("y el programa termina"), "sello": s("cuando lucía contesta", .5),
     "enciende": s("arranca otro programa"), "deshiela": s("lee el archivo"), "sigue": s("sigue exactamente"),
     "reglas": s("dónde va un", -.1), "cuesta": s("donde algo cuesta"), "sale": s("sale hacia afuera"), "deshace": s("o no se deshace"),
     "consulta": s("consultar el catálogo"), "timbres": s("dinero o mandar", -.3), "timbre2": s("mandar un mensaje"),
     "final": s("y sofía recibe", -.5), "fin": P.dur}
M["mesa"] = round(M["prende"] + .5, 3)
M["cobra"] = round(M["sigue"] + 1.0, 3)
M["vuelve"] = round(t_a1 + 1.0, 3)                                  # ya en la captura: no se ve
M["contesta"] = round(M["vuelve"] + 1.2, 3)
t_c0 = round(M["reglas"] - .3, 3)                                   # principio del tramo C
assert M["pide"] + len(TXT["pide"]) / 26 < M["va"] - .2
assert M["va"] + 1.5 < M["timbre"] < M["congela"] < M["pregunta"] < M["apaga"] < M["sello"] - .6 < M["enciende"] < M["deshiela"] < M["sigue"]
assert M["cobra"] + 1.2 < t_a1, ("la caja abre y sella antes de la captura", M["cobra"], t_a1)
assert M["contesta"] + len(resp) / 26 < t_c0

SON_A = {"burbujas": [0.0], "maquina": [[M["pide"], round(M["pide"] + len(TXT["pide"]) / 26, 3)]],
         "vuelos": [M["mesa"], M["va"], M["sigue"]], "sellos": [M["timbre"], M["sello"], round(M["cobra"] + .3, 3)],
         "tarjetas": [M["caja0"], M["pregunta"]]}
SON_C = {"tarjetas": [M["reglas"], M["cuesta"], M["sale"], M["consulta"]], "sellos": [M["timbres"], M["timbre2"]], "burbujas": [round(M["final"] + .8, 3)]}
COMUN = dict(escena="a10", m=M, txt=TXT)

# ------------------------------------------------------------------ A · el problema, el timbre, la espera y otro programa
P.grafico(0, t_a1, "anim", etiqueta=DIBUJO, entra=0, sonidos=SON_A, **COMUN)
P.rotulo(M["prende"] + .3, M["caja0"] - .3, "El modelo: la IA que lee y escribe texto.", "El modelo")

# ------------------------------------------------------------------ B · la prueba: las dos corridas y el archivo de la caja
a1, e1, _ = pau.orden(PROG)
aq, eq, _ = pau.orden(msg[:40])
ac1, ec1, _ = pau.orden("cat datos/estado.json")
a2, e2, _ = pau.orden(PROG + " --responde sí")
ac2, ec2, _ = pau.orden("cat datos/estado.json", 1)
c_pau = P.aparece(pau, "EN PAUSA")
c_no = P.aparece(pau, "No such file")
c_resp = P.aparece(pau, resp[:30])
c_json = P.aparece(pau, '"reembolsos"')
assert e1 < aq < eq < c_pau < ac1 < ec1 <= c_no < a2 < e2 < c_resp < ac2 < ec2 <= c_json
W = 54

t_asi, t_det, t_arch, t_exis = s("así se ve"), s("el primer programa"), s("el archivo de la caja"), s("ni siquiera existe")
t_otro, t_hace, t_dice, t_sof = s("otro programa trae"), s("el reembolso se hace"), s("el archivo ya dice"), s("dice sofía")
t_cod = s("en el código el", -.6)


def V(f0, f1, c0=0, c1=W, **k):
    return pau.vista(f0, f1, c0, c1, libre=True, **{"margen": .05, **k})


P.plano(t_a1, t_cod, pau, etiqueta="terminal · " + PROG,
        tmap=[(t_a1, a1 - .05), (t_a1 + .7, e1 + .05), (t_a1 + .8, aq - .02), (t_asi + 1.4, eq + .05),
              (t_det + .3, c_pau - .02), (t_det + .6, c_pau + .2), (t_arch - .4, ac1 - .05), (t_arch + .4, ec1 + .05),
              (t_exis - .2, c_no + .2), (t_otro - .1, a2 - .05), (t_otro + 1.1, e2 + .05), (t_hace - .1, c_resp - .02),
              (t_hace + .3, c_resp + .2), (t_dice - .7, ac2 - .05), (t_dice - .2, ec2 + .05), (t_dice, c_json + .2)],
        teclas=pau.teclas(PROG) + pau.teclas(msg[:40]) + pau.teclas("cat datos/estado.json")
        + pau.teclas(PROG + " --responde sí") + pau.teclas("cat datos/estado.json", 1),
        cam=[V(0, 3, 0, 52, margen=.04), V(0, f_pausa + 3, t=t_det, dur=1.0),
             V(0, f_cat1 + 2, t=t_arch - .4, dur=1.0, margen=.04),
             V(f_pausa, f_r2 + 4, t=t_otro - .3, dur=1.0),
             V(f_r2, f_fin, t=t_dice - .5, dur=1.0, margen=.04)],
        resaltes=[(t_det + .4, t_arch - .5, pau.caja(f_pausa, 0, f_pausa + 2, 46), .3),
                  (t_exis - .1, t_otro - .3, pau.renglon("No such file"), .3),
                  (t_otro + 1.2, t_hace - .2, pau.caja_de("--responde sí"), .3),          # cuando ya se tecleó
                  (t_hace + .2, t_dice - .5, pau.caja(f_r2 + 1, 0, f_r2 + 3, 50), .3),
                  (t_sof - .2, t_cod - .1, pau.caja(f_fin - 6, 0, f_fin - 3, 24), .3)])
P.rotulo(t_det + .3, t_arch - .3, "El primer programa: en pausa.", "en pausa", chico=True)
P.rotulo(t_exis, t_otro - .3, "No such file: el archivo no existe.", "no existe", chico=True)
P.rotulo(t_otro, t_hace - .2, "Otro programa, con el sí de Lucía.", "el sí", chico=True)
# (aquí la respuesta dura 2 s en pantalla: el aviso de lo que inventó va en el cierre, con el teléfono)
P.rotulo(t_sof - .2, t_cod - .2, f"En el archivo: {cliente}, {monto}.", f"{cliente}, {monto}")
P.acento(t_exis, "rechazo")
P.acento(t_sof, "ok")

# ------------------------------------------------------------------ el código: el timbre vive dentro de la herramienta
f_tool, _ = cod.busca("@tool")
f_int, _ = cod.busca("permiso = interrupt(")
f_if, _ = cod.busca('if permiso != "sí":')
f_inv, _ = cod.busca("return herramientas.reembolsa.invoke(")
f_end = f_inv + 1
assert '"Lucía dijo que no. No se devolvió nada."' in cod._pantalla()[f_if + 1], "si no es un sí, no se devuelve nada"
t_vive, t_hacep, t_perm, t_sino, t_frase = (s("el timbre vive"), s("interrupt hace la"), s("regresa como permiso"),
                                            s("si no es un"), s("no es una frase"))


def C(f0, f1, c0=5, c1=63, **k):                                   # sin los números de renglón: así la letra queda de 26 px
    return cod.vista(f0, f1, c0, c1, libre=True, **{"margen": .02, **k})


P.plano(t_cod, t_c0, cod, tmap=[(t_cod, cod.dur)], etiqueta="terminal · lecciones/10_permiso.py",
        cam=[C(f_tool, f_end), C(f_tool, f_int + 2, t=t_vive - .2, dur=1.2), C(f_int, f_end, t=t_sino - .4, dur=1.2),
             C(f_tool, f_end, t=t_frase + .4, dur=2.0)],
        resaltes=[(t_vive, t_hacep - .1, cod.renglon("@tool", c0=5), .4),
                  (t_hacep, t_perm - .1, cod.caja(f_int - 1, 9, f_int + 2, 60), .4),   # el comentario y el interrupt
                  (t_perm, t_sino - .1, cod.caja_de("permiso = interrupt("), .45),
                  (t_sino, t_frase - .1, cod.caja(f_if, 9, f_if + 1, 63), .4),
                  (t_frase + .3, t_c0 - .1, cod.caja_de("herramientas.reembolsa.invoke("), .45)])
P.rotulo(t_vive, t_hacep - .2, "@tool: así se declara una herramienta.", "@tool", chico=True)
P.rotulo(t_hacep, t_perm - .2, "grafo: los pasos del agente; aquí se detiene.", "grafo", chico=True)
P.rotulo(t_frase + .3, t_c0 - .2, "invoke: aquí sí se devuelve el dinero.", "invoke", chico=True)

# ------------------------------------------------------------------ C · dónde va un timbre; la respuesta llega
P.grafico(t_c0, P.dur, "anim", etiqueta=DIBUJO, sonidos=SON_C, **COMUN)
# la respuesta real dice «cancelamos tu pedido del sábado»: Miga no tiene herramienta para cancelar; eso lo inventó
assert "cancelamos tu pedido" in resp
P.rotulo(M["final"] + 1.6, P.dur - .3, "Ojo: no tiene con qué cancelar. Eso lo inventó.", "lo inventó", chico=True)
P.guarda()
anim = t_a1 + (P.dur - t_c0)
print(f"A: 0 → {t_a1} · B: {t_a1} → {t_c0} · C: {t_c0} → {P.dur:.2f} · animación {anim:.1f} s de {P.dur:.1f} ({anim / P.dur:.0%})")
print("textos:", json.dumps(TXT, ensure_ascii=False)[:900])
