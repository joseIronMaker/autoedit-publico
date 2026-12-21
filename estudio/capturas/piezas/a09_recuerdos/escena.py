"""a09 · Memoria larga: la libreta (segunda versión: la pastelería).

Se entiende solo: abre con el WhatsApp de Ana («soy alérgica a la nuez») y cierra con la respuesta en el teléfono. Dos
tramos animados (`anim/a09.ts`: las comandas, una por plática; la libreta de la dueña; el lápiz que es la herramienta
`apunta`; el pósit que la libreta deja en cada comanda) y, entre los dos, la prueba: las tres corridas reales (lunes,
la libreta, jueves en otro hilo) y el código. Los textos de la animación salen de la corrida real y los tiempos, de la voz.

    PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a09_recuerdos/escena.py
"""
import ast
import json
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from clase import Clase  # noqa: E402

P = Clase(AQUI, "a09", 9, "Memoria larga: la libreta")
T = P.T

lib = P.term("libreta", AQUI / "cast/01_libreta.cast")
cod = P.term("codigo", AQUI / "cast/02_codigo.cast", cols=76)      # a 76 columnas los renglones largos no se parten
PROG = "python lecciones/09_recuerdos.py "
DIBUJO = "dibujo · con los datos de la corrida real"
CPS, CPS_PIDE = 60, 40                                             # = anim/a09.ts

# ------------------------------------------------------------------ los textos de la animación: los de la corrida real
CRUDA = lib._pantalla()                                            # con los espacios del final: un renglón partido mide 54
pant = [l.rstrip() for l in CRUDA]
TECLEADOS = [x["nombre"][len("teclea:"):] for x in lib.marcas if x["nombre"].startswith("teclea:") and not x["nombre"].startswith("teclea:python")]


def corrida(n):
    """(mensaje, renglones «usa →», respuesta) de la n-ésima plática: lo tecleado tras «tú ›» (la terminal lo parte a 54
    columnas sin respetar palabras), lo que pidió el modelo y lo que contestó (partido por palabras)."""
    i = [k for k, l in enumerate(pant) if l.startswith("tú › ")][n]
    k = i
    while len(CRUDA[k]) == lib.cols:
        k += 1
    msg = "".join(CRUDA[i:k + 1])[len("tú › "):].strip()
    assert msg.startswith(TECLEADOS[n]), (msg, TECLEADOS[n])
    usa, resp, j = [], [], k + 1
    while pant[j].lstrip().startswith("usa → "):
        usa.append(pant[j].strip())
        j += 1
    while j < len(pant) and pant[j].strip() and not pant[j].startswith("agentes $"):
        resp.append(pant[j].strip())
        j += 1
    return msg, usa, " ".join(resp)


msg1, usa1, resp1 = corrida(0)
msg2, usa2, resp2 = corrida(1)
assert usa1 == ["usa → apunta {'dato': 'Ana: alérgica a la nuez'}"], usa1
nota = ast.literal_eval(usa1[0].split("apunta ", 1)[1])["dato"]
assert [u.split()[2] for u in usa2] == ["catalogo", "disponibilidad"], usa2
f_lib = next(k for k, l in enumerate(pant) if l.endswith(" · " + nota))  # lo que imprime --libreta: «20e69cd5 · Ana: …»
assert "lleva nuez" in resp2 and "alergia" in resp2 and "viernes" in resp2
assert '"Apuntado."' in " ".join(" ".join(x) for x in cod.textos), "lo que devuelve apunta, en el código"
TXT = {"quien": "Ana", "hilo1": "lunes", "hilo2": "jueves", "hora1": "lun 11:20", "hora2": "jue 17:05",
       "msg1": msg1, "nota": nota, "ruido": "", "pide1": usa1[0], "sello1": "Apuntado.", "resp1": resp1,
       "msg2": msg2, "pide2": usa2[0] + " · " + usa2[1].split("→ ", 1)[1], "sello2": "lleva nuez", "resp2": resp2}
for h in ("lunes", "jueves"):
    assert ("agentes $ " + PROG + h) in pant

# ------------------------------------------------------------------ las marcas, de la voz
s = lambda f, d=0.0: round(T(f).s + d, 3)
M = {"msg1": -.1, "puntos": 2.3, "tarde": s("soy alérgica"), "prende": s("quien contesta es"), "previa": s("días después ana"),
     "nuez0": s("y el de zanahoria"), "blanco": s("cada plática se"), "libreta0": s("con una libreta"),
     "mesa1": s("el lunes el"), "decide": s("decide que la"), "juzga": s("merece anotarse"), "pide1": s("pide una herramienta"),
     "anota": s("tu programa guarda"), "sello1": s("contesta ya lo", -.5), "contesta1": s("contesta ya lo", .3),
     "cierra1": s("el jueves otra", -.3), "msg2": s("el jueves otra", .3), "nuevo2": s("hilo nuevo en"), "lee2": s("copia la libreta"),
     "pide2": s("consulta el catálogo"), "sello2": s("lleva nuez y como"), "contesta2": s("contesta por tu"),
     "junta": s("el hilo es una", -.3), "final": s("y ana recibe", -.5), "fin": P.dur}
fin_r1 = M["contesta1"] + len(resp1) / CPS
assert fin_r1 < M["cierra1"], ("la respuesta del lunes se termina de teclear antes de archivar la comanda", fin_r1, M["cierra1"])
assert M["anota"] + .8 + len(nota) / 18 < M["sello1"]
t_a1 = s("así se ve", -1.0)                                         # fin del tramo A
t_c0 = round(M["junta"] - .3, 3)                                    # principio del tramo C
assert M["lee2"] + 1.6 < t_a1

SON_A = {"burbujas": [0.0, M["msg2"]], "maquina": [[M["pide1"], round(M["pide1"] + len(TXT["pide1"]) / CPS_PIDE, 3)], [M["contesta1"], round(fin_r1, 3)]],
         "vuelos": [M["blanco"], M["mesa1"], M["decide"], M["anota"], M["cierra1"], M["nuevo2"], M["lee2"]],
         "sellos": [M["juzga"], M["sello1"]], "tarjetas": [round(M["anota"] + .8, 3), round(M["lee2"] + .9, 3)]}
SON_C = {"vuelos": [M["junta"]], "burbujas": [round(M["final"] + .8, 3)]}
COMUN = dict(escena="a09", m=M, txt=TXT)

# ------------------------------------------------------------------ A · el problema, la libreta, el lunes y el jueves
P.grafico(0, t_a1, "anim", etiqueta=DIBUJO, entra=0, sonidos=SON_A, **COMUN)
P.rotulo(M["prende"], M["previa"] - .3, "Contesta Miga, un agente de IA.", "agente de IA")
P.rotulo(s("pero no escribe"), M["pide1"] - .1, "El modelo no escribe en la libreta.", "no escribe", chico=True)
P.rotulo(M["contesta1"], M["cierra1"] - .2, "Contesta: «ya lo dejé anotado».", "anotado", chico=True)
# lo que se lee en pantalla y la voz no dice: «store» en la esquina de la libreta; y el teléfono enseña los dos mensajes en
# el mismo chat mientras la voz dice «hilo nuevo, en blanco»
P.rotulo(M["libreta0"] + .3, M["mesa1"] - .3, "store: el almacén donde vive la libreta.", "store", chico=True)
P.rotulo(M["msg2"] - .1, M["lee2"] - .2, "Mismo chat en WhatsApp; para Miga, otro hilo.", "otro hilo", chico=True)

# ------------------------------------------------------------------ B · la prueba: las tres corridas reales
a1, e1, _ = lib.orden(PROG + "lunes")
aq1, eq1, _ = lib.orden(msg1[:40])
al, el, _ = lib.orden(PROG + "--libreta")
a3, e3, _ = lib.orden(PROG + "jueves")
aq3, eq3, _ = lib.orden(msg2[:40])
c_u1 = P.aparece(lib, "usa → apunta")
c_l = P.aparece(lib, " · " + nota)
c_u3 = P.aparece(lib, "usa → catalogo")
assert eq1 < c_u1 < al < el < c_l < a3 < e3 < aq3 < eq3 < c_u3
f_c1, _ = lib.busca("agentes $ " + PROG + "lunes")
f_u1, _ = lib.busca("usa → apunta")
f_cl, _ = lib.busca("agentes $ " + PROG + "--libreta")
f_c3, _ = lib.busca("agentes $ " + PROG + "jueves")
f_u3, _ = lib.busca("usa → catalogo")
f_r3 = f_u3 + 2
ffin = max(i for i, l in enumerate(pant) if l.strip() and not l.startswith("agentes $"))
W = 54
cH = len("agentes $ " + PROG)


def V(f0, f1, c0=0, c1=W, **k):
    return lib.vista(f0, f1, c0, c1, libre=True, **{"margen": .05, **k})


t_asi, t_apu, t_lib, t_ren = s("así se ve"), s("pide apuntar"), s("la libreta queda"), s("un renglón")
t_jue, t_cons, t_lugar, t_nuez, t_como, t_por = (s("el jueves en"), s("consulta el catálogo"), s("hay lugar el"), s("zanahoria lleva nuez y"),
                                                 s("y como su"), s("por tu alergia"))
t_cod = s("en el código son", -.6)
P.plano(t_a1, t_cod, lib, etiqueta="terminal · " + PROG + "<hilo>",
        tmap=[(t_a1, a1 - .05), (t_a1 + .7, e1 + .05), (t_a1 + .8, aq1 - .02), (t_asi + .2, eq1 + .05),
              (t_apu - .35, c_u1 - .02), (t_apu, c_u1 + .2), (t_lib - .9, al - .05), (t_lib - .2, el + .05), (t_ren - .3, c_l - .02),
              (t_ren, c_l + .2), (t_jue - .5, a3 - .05), (t_jue + .3, e3 + .05), (t_jue + .4, aq3 - .02), (t_cons - .5, eq3 + .05),
              (t_cons - .2, c_u3 - .02), (t_cons + .3, c_u3 + .3)],
        teclas=lib.teclas(PROG + "lunes") + lib.teclas(msg1[:40]) + lib.teclas(PROG + "--libreta") + lib.teclas(PROG + "jueves") + lib.teclas(msg2[:40]),
        cam=[V(f_c1, f_c1 + 3, 0, 52, margen=.04), V(f_c1, f_u1 + 3, t=t_apu - .6, dur=1.0),
             V(f_c1, f_lib + 1, t=t_lib - .8, dur=1.0, margen=.04),
             V(f_cl, f_c3 + 2, t=t_jue - .6, dur=1.0),
             V(f_c3, ffin, t=t_cons - .4, dur=1.0, margen=.04), V(f_u3, ffin, 0, 52, t=t_como, dur=2.0, margen=.04)],
        resaltes=[(t_apu, t_lib - .9, lib.renglon("usa → apunta"), .3),
                  (t_ren - .1, t_jue - .6, lib.renglon(" · " + nota), .3),
                  (t_jue + .2, t_cons - .3, lib.caja(f_c3, cH, f_c3, cH + 6), .3),
                  (t_cons, t_lugar - .1, lib.caja(f_u3, 0, f_u3 + 1, W - 4), .3),
                  (t_lugar, t_nuez - .2, lib.caja_de("viernes", desde=f_u3 + 2), .3),
                  (t_nuez - .2, t_como - .1, lib.caja_de("lleva nuez"), .3),
                  (t_por, t_cod - .1, lib.caja_de("Por tu alergia"), .3)])
P.rotulo(t_apu, t_lib - .3, "El lunes: pide apuntar.", "apuntar", chico=True)
P.rotulo(t_ren, t_jue - .5, "La libreta: un renglón.", "un renglón", chico=True)
P.rotulo(t_jue, t_como - .3, "El jueves: otro hilo, en blanco.", "otro hilo", chico=True)
P.rotulo(t_por, t_cod - .2, "Y sabe de la alergia.", "alergia")
P.acento(t_ren, "dato")
P.acento(t_por + .1, "ok")

# ------------------------------------------------------------------ el código: escribir con una herramienta, leer antes de cada llamada
f_tool, _ = cod.busca("@tool")
f_put, _ = cod.busca("runtime.store.put")
f_ret, _ = cod.busca('return "Apuntado."')
f_dp, _ = cod.busca("@dynamic_prompt")
f_tu, _ = cod.busca("Tu libreta:")
t_dos, t_her, t_alm, t_paso = s("dos piezas"), s("la herramienta apunta que"), s("un almacén aparte"), s("y un paso")


def C(f0, f1, c0=5, c1=63, **k):                                   # sin los números de renglón: así la letra queda de 26 px
    return cod.vista(f0, f1, c0, c1, libre=True, **{"margen": .02, **k})


P.plano(t_cod, t_c0, cod, tmap=[(t_cod, cod.dur)], etiqueta="terminal · lecciones/09_recuerdos.py",
        cam=[C(f_tool, f_ret), C(f_tool, f_ret, t=t_her - .2, dur=1.4), C(f_dp - 1, f_tu, t=t_paso - .3, dur=1.2),
             C(f_dp, f_tu, 5, 66, t=t_paso + 1.2, dur=2.0)],
        resaltes=[(t_her, t_alm - .1, cod.renglon("def apunta", c0=5), .4),
                  (t_alm, t_paso - .15, cod.caja_de("runtime.store.put"), .45),
                  (t_paso, t_c0 - .1, cod.caja_de("@dynamic_prompt"), .4),
                  (t_paso + .6, t_c0 - .1, cod.caja_de("Tu libreta:"), .45)])
P.rotulo(t_her, t_alm - .2, "Escribe: la herramienta apunta.", "Escribe", chico=True)
P.rotulo(t_alm, t_paso - .2, "store: un almacén que no es de ningún hilo.", "store", chico=True)
P.rotulo(t_paso, t_c0 - .2, "@dynamic_prompt: arma las instrucciones en cada llamada.", "@dynamic_prompt", chico=True)

# ------------------------------------------------------------------ C · el hilo es una plática, la libreta todas; la respuesta llega
P.grafico(t_c0, P.dur, "anim", etiqueta=DIBUJO, sonidos=SON_C, **COMUN)
P.rotulo(M["junta"] + .2, M["final"] - .3, "El hilo es una plática. La libreta, todas.", "todas")
P.guarda()
anim = t_a1 + (P.dur - t_c0)
print(f"A: 0 → {t_a1} · B: {t_a1} → {t_c0} · C: {t_c0} → {P.dur:.2f} · animación {anim:.1f} s de {P.dur:.1f} ({anim / P.dur:.0%})")
print("textos:", json.dumps(TXT, ensure_ascii=False)[:900])
