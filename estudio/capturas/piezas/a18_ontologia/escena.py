"""a18 · Ontología y grafo: leer el chat una vez, quedarse con los hechos y contestar buscando por relación.

Se entiende solo: abre con la pregunta de Lucía, la dueña de la pastelería, en el WhatsApp («¿Quién pasa por el pay de
don Ramiro? ¿Y quiénes son alérgicos a la nuez?») y cierra con la respuesta de verdad. Tres tramos animados
(`anim/a18.ts`: el rollo del chat que se relee entero; el corcho donde caen los 18 hechos y la consulta que enciende las
relaciones; el teléfono) y, entre ellos, la prueba: el código de la ontología (`cast/03_codigo.cast`), la ontología que
propuso el modelo y los hechos que sacó (`cast/01_ontologia.cast`) y la pregunta al grafo (`cast/02_grafo.cast`). Los textos
de la animación salen de esas corridas y de `datos/chat_whatsapp.txt`; los tiempos, de la voz.

    PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a18_ontologia/escena.py
"""
import json
import re
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from clase import Clase  # noqa: E402

CURSO = Path.home() / "tiktok/curso-agentes"
P = Clase(AQUI, "a18", 18, "Ontología y grafo")
T = P.T

onto = P.term("ontologia", AQUI / "cast/01_ontologia.cast")
graf = P.term("grafo", AQUI / "cast/02_grafo.cast")
cod = P.term("codigo", AQUI / "cast/03_codigo.cast")
DIBUJO = "dibujo · con los datos de la corrida real"

# ------------------------------------------------------------------ lo que dijo la corrida
PO = [l.rstrip() for l in onto._pantalla()]
fo = lambda txt, desde=0: next(i for i, l in enumerate(PO) if txt in l and i >= desde)
n_msj = int(PO[fo("datos/chat_whatsapp.txt", 1)].split()[0])
f_prop, f_cl, f_hech, f_guar = fo("ONTOLOGÍA PROPUESTA"), fo("  clases:"), fo("HECHOS:"), fo("guardado en datos/grafo.json")
clases = PO[f_cl].split(":", 1)[1].strip().split(", ")
rx_rel = re.compile(r"^\s+\((.+?)\) -\[(\w+)\]-> \((.+?)\)$")
relaciones = [[m.group(2), m.group(1), m.group(3)] for l in PO[f_cl + 1:f_hech] if (m := rx_rel.match(l))]
# los hechos: un renglón cada uno (los largos siguen en el renglón de abajo, sin sangría)
hechos_txt = []
for l in PO[f_hech + 1:f_guar]:
    if not l.strip():
        continue
    if l.startswith("  "):
        hechos_txt.append(l.strip())
    else:
        hechos_txt[-1] += " " + l.strip()
rx_h = re.compile(r"^(.+?) -\[(\w+)\]-> (.+)$")
hechos = [list(rx_h.match(h).groups()) for h in hechos_txt]
assert f"HECHOS: {len(hechos)} (de {n_msj} mensajes)" in PO[f_hech], PO[f_hech]
assert (n_msj, len(clases), len(relaciones), len(hechos)) == (129, 4, 5, 18), (n_msj, clases, relaciones, len(hechos))
assert all(h[1] in {r[0] for r in relaciones} for h in hechos)
MAL = ["chocolate mediano", "SE_ENTREGA", "Rayo Envíos"]                    # la flecha de entrega que no llega a una fecha
assert MAL in hechos and not any(h[1] == "SE_ENTREGA" and h != MAL for h in hechos)
assert ["Pedido", "Fecha"] == next(r[1:] for r in relaciones if r[0] == "SE_ENTREGA")
assert "chocolate mediano para el sábado" in (CURSO / "datos/chat_whatsapp.txt").read_text(encoding="utf-8")

PG = [l.rstrip() for l in graf._pantalla()]
fg = lambda txt, desde=0: next(i for i, l in enumerate(PG) if txt in l and i >= desde)
f_preg, f_pide, f_rec, f_ctx = fg("» Soy Lucía"), fg("pide   → busca"), fg("recibe ← "), fg("[contexto:")
f_resp = next(i for i in range(f_rec, f_ctx) if PG[i].startswith("Hola, Lucía"))
une = lambda a, b: " ".join(PG[i].strip() for i in range(a, b) if PG[i].strip())
pregunta = une(f_preg, f_pide)[2:]
pedidas = re.findall(r"busca \{'relacion': '(\w+)'\}", une(f_pide, f_rec))
recibido = une(f_rec, f_resp)
n_flechas = recibido.count(" → ")
respuesta = une(f_resp, f_ctx)
tokens = int(re.search(r"\[contexto: (\d+) tokens", PG[f_ctx]).group(1))
assert pregunta == "Soy Lucía. ¿Quién pasa por el pay de don Ramiro? ¿Y quiénes son alérgicos a la nuez?"
assert pedidas == ["RECOGE", "ES_ALERGICO_A", "PIDE"] and n_flechas == 16 and tokens == 576
assert n_flechas == sum(1 for h in hechos if h[1] in pedidas)
RESP = [h for h in hechos if (h[1] == "RECOGE" and h[2] == "pay de queso") or (h[1] == "ES_ALERGICO_A" and h[2] == "nuez")]
assert [h[0] for h in RESP] == ["Emiliano", "Fer", "Ana"] and all(h[0] in respuesta for h in RESP), (RESP, respuesta)

# el chat del teléfono y del rollo: renglones de verdad del WhatsApp, los de los pedidos
crudo = [l.split("] ", 1)[1] for l in (CURSO / "datos/chat_whatsapp.txt").read_text(encoding="utf-8").splitlines() if "] " in l]
assert len(crudo) == n_msj
clave = re.compile(r"alérgic|pay de queso|recoge|tres leches|galletas|chocolate|cupcakes|Fer\b")
chat = [l for l in crudo if clave.search(l) and not l.startswith("Migajón")][:14]

CPS = 55
TXT = {"hora": "18:20", "nMensajes": str(n_msj), "chat": chat, "pregunta": pregunta, "pregunta2": "Mañana, otra pregunta…",
       "tokChat": str(n_msj), "tokGrafo": str(n_flechas), "etqLee": "mensajes leídos", "etqArma": "armar el grafo",
       "etqConsulta": "flechas leídas", "notaArma": "una sola vez", "notaConsulta": f"releer el chat: {n_msj} mensajes",
       "lecturasArma": 2, "clases": clases, "relaciones": relaciones, "hechos": hechos,
       "alias": {"tres docenas de galletas con el logo": "galletas con el logo"},
       "hechoZoom": ["Fer", "RECOGE", "pay de queso"], "placaOnto": "", "placaHechos": f"{len(hechos)} hechos, de {n_msj} mensajes",
       "consultaRels": pedidas, "respuestaFlechas": RESP, "pide": "pide → busca: " + " · ".join(pedidas),
       "sello1": f"recibe ← {n_flechas} flechas", "sello2": "Fer → pay de queso · Emiliano, Ana → nuez", "respuesta": respuesta}

# ------------------------------------------------------------------ las marcas, de la voz
s = lambda f, d=0.0: round(T(f).s + d, 3)
r = lambda x: round(x, 3)
lc = lambda x: len(x) / CPS
DT = .42
fin_A = s("primero decidir qué", -.35)
t_aqui, t_seg = s("aquí la propone"), s("segundo paso sacar")
ini_C = s("de ciento veintinueve", -.35)
fin_C = s("y contesta por", -.35)
ini_E = s("un chat guarda", -.35)
M = {"msg": -9, "pregunta": -.12, "puntos": 2.3, "mundo": s("miga su agente", -.3), "lee1": s("lea el chat", -.6),
     "pregunta2": s("pero cada pregunta", -.1)}
M["lee2"] = r(max(M["lee1"] + 3, M["pregunta2"] + .5))
M["fin1"] = fin_A
# la ontología ya se vio en la corrida: cuando vuelve el dibujo, sus fichas ya están clavadas y empiezan a caer los hechos
M |= {"t2": ini_C, "ontologia": r(ini_C - 6), "relaciones": r(ini_C - 4), "hechos": r(ini_C + .4)}
fin_h = r(M["hechos"] + DT * len(hechos))
M |= {"guarda": r(max(s("lo demás era"), fin_h)), "zoomHecho": s("cada hecho es")}
M["t3"] = M["fin2"] = s("ahora miga ya", -.2)
M |= {"pide": s("busca en el"), "consulta": s("quién recoge quién", -.3)}
# lo que llega y la respuesta pasan mientras se ve la corrida (fuera de cuadro); al volver, solo la respuesta sigue prendida
M |= {"recibe": r(fin_C + .9), "elige": r(fin_C + 2), "contesta": r(fin_C + 3), "final": r(ini_E - 1.2),
      "sale": s("un grafo guarda", -.2), "fin": P.dur}
assert M["lee2"] + 3.5 > fin_A - 2 and M["mundo"] > 7 and M["guarda"] < M["zoomHecho"] - .5 and M["zoomHecho"] + 3.7 < M["t3"]
assert M["pide"] + lc(TXT["pide"]) < M["consulta"] + .5 and M["consulta"] + .3 + .8 * len(pedidas) < fin_C + .3
assert M["contesta"] + lc(respuesta) < ini_E - 2 and M["sale"] > ini_E + 1

# ------------------------------------------------------------------ los sonidos, con las mismas marcas que la escena
SON_A = {"burbujas": [0.0], "vuelos": [M["mundo"], M["lee2"]], "tarjetas": [r(M["mundo"] + .3), M["pregunta2"]],
         "maquina": [[M["lee1"], r(M["lee1"] + 3)], [r(M["lee2"] + .5), r(min(M["lee2"] + 3.5, fin_A + .5))]]}
SON_C = {"maquina": [[M["hechos"], fin_h], [M["pide"], r(M["pide"] + lc(TXT["pide"]))]],
         "fichas": [r(M["hechos"] + DT * k + .55) for k in range(len(hechos))], "vuelos": [M["guarda"]],
         "tarjetas": [r(M["consulta"] + .3 + .8 * k) for k in range(len(pedidas))], "sellos": [M["recibe"]] if M["recibe"] < fin_C + .5 else []}
SON_E = {"vuelos": [M["sale"]], "burbujas": [r(M["sale"] + 1)]}
COMUN = dict(escena="a18", m=M, txt=TXT, cps_resp=CPS)

# ------------------------------------------------------------------ A · 129 mensajes, y cada pregunta los relee todos
P.grafico(0, r(fin_A + .5), "anim", etiqueta=DIBUJO, entra=0, sonidos=SON_A, **COMUN)
P.rotulo(r(M["mundo"] + .5), r(M["mundo"] + 3.6), "El modelo: la IA que lee y escribe texto.", "El modelo", chico=True)

# ------------------------------------------------------------------ B · la ontología: su código, la que propuso el modelo, el candado
PC = [l.rstrip() for l in cod._pantalla()]
fc = lambda txt, desde=0: next(i for i, l in enumerate(PC) if txt in l and i >= desde)
f_rl, f_on, f_doc, f_cls, f_rls = fc("class Relacion"), fc("class Ontologia"), fc('"""Lo mínimo'), fc("clases: list[str]"), fc("relaciones: list[Relacion]")
f_nom, f_lit = fc("nombres = tuple"), fc("relacion=(Literal[nombres]")
_, _, e_c1 = cod.orden("ver lecciones/18_ontologia.py 25 34")          # el tercero: cuando terminó de salir
_, _, e_c2 = cod.orden("ver lecciones/18_ontologia.py 50 54")
t_prim, t_eso, t_lascl, t_como = s("primero decidir qué"), s("eso es una"), s("las clases de"), s("y cómo se")
CODIGO = "código · lecciones/18_ontologia.py"
P.plano(fin_A, r(t_aqui - .3), cod, etiqueta=CODIGO, corte="funde", tmap=[(fin_A, e_c1 + .05)],
        cam=[cod.vista(f_on, f_rls, 5, 62, margen=.02, libre=True),          # sin los números de renglón: 57 columnas
             cod.vista(f_rl, f_rls, 5, 62, t=t_eso + .2, dur=1.2, margen=.02, libre=True)],
        resaltes=[(fin_A + .3, t_prim - .1, cod.caja(f_doc, 9, f_doc, 62), .35),
                  (t_prim, t_eso - .1, cod.renglon("clases: list[str]", c0=9), .35),
                  (t_lascl, t_como - .1, cod.renglon("clases: list[str]", c0=9), .35),
                  (t_como, r(t_aqui - .5), cod.caja(f_rl, 5, f_rl + 3, 62), .35),
                  (t_como + .3, r(t_aqui - .5), cod.renglon("relaciones: list[Relacion]", c0=9), .35)])
P.rotulo(t_prim, t_eso - .2, "max_length=4: cuatro clases, como mucho.", "max_length=4", chico=True)
P.rotulo(t_eso, t_como - .2, "Ontologia: lo que el modelo tiene que devolver.", "Ontologia", chico=True)
P.rotulo(t_como, t_aqui - .3, "Relacion: un verbo, de una clase a otra.", "Relacion", chico=True)

a_o, e_o, _ = onto.orden("python lecciones/18_ontologia.py")
c_prop = P.aparece(onto, "ONTOLOGÍA PROPUESTA")
pal = {k: onto.caja_de(k, desde=f_cl) for k in clases}
t_pers, t_ped, t_fech, t_aler = s("personas pedidos"), s("pedidos fechas"), s("fechas y alérgenos"), s("y alérgenos y", .2)
t_cinco = s("y cinco relaciones")
t_rel = [s("pide recoge se"), s("recoge se entrega"), s("se entrega es"), s("es alérgico a"), s("alérgico a contiene", .8)]
P.plano(r(t_aqui - .3), r(t_seg - .3), onto, etiqueta="terminal · python lecciones/18_ontologia.py",
        tmap=[(t_aqui - .3, a_o - .05), (t_aqui + .4, e_o + .05), (t_aqui + .5, c_prop - .05), (t_aqui + .7, c_prop + .1)],
        teclas=onto.teclas("python lecciones/18_ontologia.py"),
        cam=[onto.vista(0, f_hech - 1, 0, 54, margen=.03, libre=True)],
        resaltes=[(t_aqui + .8, t_pers - .1, onto.renglon("ONTOLOGÍA PROPUESTA"), .3)]      # de uno en uno: varios a la vez oscurecen todo
        + [(t0, r(t1 - .05), pal[k], .3) for t0, t1, k in zip([t_pers, t_ped, t_fech, t_aler], [t_ped, t_fech, t_aler, t_cinco], clases)]
        + [(t_cinco, r(t_rel[0] - .05), onto.caja(f_cl + 1, 0, f_cl + len(relaciones), 54), .3)]
        + [(t0, r(t1 - .05), onto.renglon(f"-[{rel[0]}]->"), .3) for t0, t1, rel in zip(t_rel, t_rel[1:] + [t_seg - .45], relaciones)])
P.rotulo(t_cinco, t_seg - .3, "-[PIDE]->: una relación, de una clase a otra.", "-[PIDE]->", chico=True)

t_solo, t_esas = s("solo los hechos"), s("en esas relaciones")
P.plano(r(t_seg - .3), r(ini_C + .5), cod, etiqueta=CODIGO, tmap=[(t_seg - .3, e_c2 + .05)],
        cam=[cod.vista(f_nom, f_nom + 4, 0, 58, margen=.02, libre=True)],
        resaltes=[(t_seg + .2, r(ini_C + .3), cod.renglon("nombres = tuple"), .35),
                  (t_esas, r(ini_C + .3), cod.renglon("relacion=(Literal[nombres]", c0=4), .35)])
P.rotulo(t_solo, ini_C - .2, "Literal: solo puede ser una de esas cinco.", "una de esas cinco", chico=True)

# ------------------------------------------------------------------ C · los hechos caen al corcho y la consulta va por relación
P.grafico(ini_C, r(fin_C + .5), "anim", etiqueta=DIBUJO, sonidos=SON_C, **COMUN)
P.rotulo(s("y muchas flechas"), M["t3"] - .2, "Grafo de conocimiento: cosas unidas por flechas.", "Grafo de conocimiento", chico=True)

# ------------------------------------------------------------------ D · la prueba: lo que llegó, la respuesta, el contexto, el error
c_ctx = P.aparece(graf, "[contexto:")
t_pay, t_emi, t_su, t_ygr = s("por el pay pasa"), s("nuez emiliano y"), s("su contexto quinientos"), s("y el grafo se")
P.plano(fin_C, r(t_ygr - .3), graf, etiqueta="terminal · python lecciones/18_grafo.py", tmap=[(fin_C, c_ctx + .1)],
        cam=[graf.vista(0, f_ctx, 0, 54, margen=.03, libre=True),
             graf.vista(f_resp - 2, f_ctx, 0, 54, t=t_su - .3, dur=1.0, margen=.03, libre=True)],
        resaltes=[(fin_C + .1, t_pay - .1, graf.caja(f_pide, 0, f_pide + 2, 46), .35),
                  (fin_C + .4, t_pay - .1, graf.caja(f_rec, 0, f_resp - 1, 54), .35),
                  (t_pay, t_emi - .05, graf.caja_de("pasa Fer", desde=f_resp), .3),
                  (t_emi, t_su - .1, graf.caja_de("Emiliano y Ana", desde=f_resp), .3),
                  (t_su, r(t_ygr - .5), graf.renglon("[contexto:"), .35)])
P.rotulo(fin_C + .2, t_pay - .2, "busca: trae todas las flechas de una relación.", "busca", chico=True)
P.rotulo(t_su, t_ygr - .3, "Token: un pedazo de palabra. Así se mide lo leído.", "Token", chico=True)
P.acento(t_su + .3, "ok")

c_fin = P.aparece(onto, "guardado en datos/grafo.json")
f_mal = fo("chocolate mediano -[SE_ENTREGA]->")
t_nog, t_flecha, t_error = s("no guardó ni"), s("la flecha se"), s("un error así")
P.plano(r(t_ygr - .3), r(ini_E + .5), onto, etiqueta="terminal · python lecciones/18_ontologia.py", tmap=[(t_ygr - .3, c_fin + .1)],
        cam=[onto.vista(f_hech, f_guar - 1, 0, 54, margen=.03, libre=True),
             onto.vista(f_prop, f_hech + 1, 0, 54, t=t_nog - .3, dur=1.0, margen=.03, libre=True),
             onto.vista(f_mal - 8, f_mal + 2, 0, 54, t=t_flecha - .3, dur=1.0, margen=.03, libre=True)],
        resaltes=[(t_ygr, t_nog - .1, onto.renglon("HECHOS:"), .35),
                  (t_nog, t_flecha - .1, onto.renglon("-[SE_ENTREGA]-> (Fecha)"), .35),
                  (t_nog + .3, t_flecha - .1, onto.caja_de("Fecha", desde=f_cl), .3),
                  (t_flecha, r(ini_E + .3), onto.renglon("chocolate mediano -[SE_ENTREGA]->"), .4)])
P.rotulo(t_flecha, t_error - .2, "SE_ENTREGA tenía que llegar a una Fecha.", "una Fecha", chico=True)
P.acento(t_flecha + .3, "rechazo")
P.rotulo(t_error, ini_E - .2, "En el chat decía: «para el sábado».", "«para el sábado»", chico=True)

# ------------------------------------------------------------------ E · el corcho con la respuesta y el teléfono
P.grafico(ini_E, P.dur, "anim", etiqueta=DIBUJO, sonidos=SON_E, **COMUN)
P.guarda()
print("A: 0 →", r(fin_A + .5), "· B:", fin_A, "→", r(ini_C + .5), "· C:", ini_C, "→", r(fin_C + .5), "· D:", fin_C, "→", r(ini_E + .5),
      "· E:", ini_E, "→", P.dur)
print("marcas:", json.dumps(M))
print("textos:", json.dumps({k: TXT[k] for k in ("chat", "pide", "sello1", "sello2", "respuestaFlechas")}, ensure_ascii=False)[:900])
