"""a19 · RAG: que el agente busque antes de contestar. Y contesta tan bien como busca.

Se entiende solo: abre con la pregunta de una clienta en el WhatsApp de la pastelería («Si cancelo con 30 horas, ¿me
devuelven?») y cierra con la respuesta de verdad. Tres tramos animados (`anim/a19.ts`: el modelo contesta sin abrir el
archivero de las 28 reglas; las dos búsquedas, con una palabra y con la pregunta completa, encendiendo cada cajón según cuánto
se parece; el teléfono) y, entre ellos, la prueba: el código de los tres pasos (`cast/02_codigo.cast`), la corrida
(`cast/01_corre.cast`) y las dos descripciones de herramienta. Los textos de la animación salen de esa corrida, de
`datos/politicas.md` y de `parecidos.json` (el mismo modelo de vectores de la lección: ver `parecidos.py`); los tiempos, de
la voz. La voz dice la sigla «rac»; en pantalla siempre se escribe RAG.

    PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a19_rag/escena.py
"""
import json
import re
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from clase import Clase  # noqa: E402

CURSO = Path.home() / "tiktok/curso-agentes"
P = Clase(AQUI, "a19", 19, "RAG")
T = P.T

corre = P.term("corre", AQUI / "cast/01_corre.cast")
cod = P.term("codigo", AQUI / "cast/02_codigo.cast")
DIBUJO = "dibujo · con los datos de la corrida real"
CORRE = "terminal · python lecciones/19_rag.py"
CODIGO = "código · lecciones/19_rag.py"

# ------------------------------------------------------------------ lo que dijo la corrida
PR = [l.rstrip() for l in corre._pantalla()]
fr = lambda txt, desde=0: next(i for i, l in enumerate(PR) if txt in l and i >= desde)
une = lambda a, b: " ".join(PR[i].strip() for i in range(a, b) if PR[i].strip())
f_pol, f_preg, f_sin, f_una, f_comp = fr("políticas:"), fr("» "), fr("SIN BUSCAR"), fr("BUSCANDO CON UNA PALABRA"), fr("BUSCANDO CON LA PREGUNTA")
f_b2, f_b1 = fr("[búsquedas: 2]"), fr("[búsquedas: 1]")
n_car, n_reg = map(int, re.match(r"políticas: (\d+) caracteres, (\d+) reglas en el índice", PR[f_pol]).groups())
pregunta = PR[f_preg][2:]
inventada = une(f_sin + 1, f_una)
pides = re.findall(r"pide   → \{'tema': '(\w+)'\}", "\n".join(PR[f_una:f_comp]))
rx_rec = re.compile(r"recibe ← reglas (\d+) y (\d+) \((\d+) de (\d+) caracteres\)")
rec1 = [tuple(map(int, m.groups())) for m in rx_rec.finditer("\n".join(PR[f_una:f_comp]))]
f_pide3, f_rec3 = fr("pide   →", f_comp), fr("recibe ←", f_comp)
rec3 = tuple(map(int, rx_rec.search(PR[f_rec3]).groups()))
respuesta = une(f_rec3 + 1, f_b1)
assert pregunta == "Si cancelo con 30 horas, ¿me devuelven?" and (n_car, n_reg) == (3696, 28), (pregunta, n_car, n_reg)
assert inventada.startswith("Hola. Lamentablemente no, con menos de 48 horas"), inventada
assert pides == ["cancelacion", "anticipo"] and rec1 == [(13, 12, 263, 3696), (10, 3, 352, 3696)] and rec3 == (10, 13, 374, 3696), (pides, rec1, rec3)
assert une(f_pide3, f_rec3) == "pide → {'pregunta': 'Si cancelo con 30 horas, ¿me devuelven?'}".replace("pide →", "pide   →"), une(f_pide3, f_rec3)
assert "la mitad de tu anticipo en un vale" in respuesta, respuesta

# las reglas, partidas igual que en la lección (un trozo por párrafo que empieza con número)
texto = (CURSO / "datos/politicas.md").read_text(encoding="utf-8")
reglas = [p.strip() for p in texto.split("\n\n") if p[:1].isdigit()]
assert len(texto) == n_car and len(reglas) == n_reg
regla = {int(p.split(".", 1)[0]): p.split(". ", 1)[1] for p in reglas}
# cuánto se parece cada regla a cada búsqueda: los dos primeros tienen que ser los que llegaron en la corrida
PAR = json.loads((AQUI / "parecidos.json").read_text(encoding="utf-8"))
par1, par3 = ({int(k): v for k, v in PAR[q].items()} for q in (pides[0], pregunta))
top = lambda d: sorted(d, key=lambda k: -d[k])[:2]
assert top(par1) == list(rec1[0][:2]) and top(par3) == list(rec3[:2]), (top(par1), top(par3))
assert top({int(k): v for k, v in PAR[pides[1]].items()}) == list(rec1[1][:2])

CPS = 55
TXT = {"hora": "18:20", "pregunta": pregunta, "inventada": inventada, "busca1": f"busca → «{pides[0]}»",
       "busca2": f"busca_bien → «{pregunta}»", "respuesta2": respuesta,
       "reglas": {k: regla[k] for k in {*rec1[0][:2], *rec3[:2]}}, "top1": list(rec1[0][:2]), "top2": list(rec3[:2]),
       "parecido1": par1, "parecido2": par3,
       "resalta1": {13: "Cancelar una entrega a domicilio", 12: "pedidos para eventos"},
       "resalta2": {10: "entre 24 y 48 horas, se devuelve la mitad, y no en efectivo sino en un vale"},
       "sello1": "DE OTRA COSA", "placaSin": "sin buscar: inventa", "placaArch": f"{n_reg} reglas que nunca leyó",
       "placaBusca1": "busca: «el tema, en una palabra»", "placaBusca2": "busca_bien: «la pregunta completa»",
       "placaLlega": f"la regla {rec3[0]}, a la primera"}
assert all(v in regla[k] for k, v in {**TXT["resalta1"], **TXT["resalta2"]}.items())

# ------------------------------------------------------------------ las marcas, de la voz
s = lambda f, d=0.0: round(T(f).s + d, 3)
r = lambda x: round(x, 3)
lc = lambda x: len(x) / CPS
fin_A = s("la salida se", -.35)
ini_C = s("primera prueba la", -.35)
fin_C = s("así pasó en", -.35)
ini_E = s("rag contesta tan", -.35)
M = {"msg": .3, "puntos": 2.3, "mundo": s("sin buscar nada", -.4), "inventa": s("el modelo contesta", .5), "sinFuente": s("es falso las"),
     "politicas": s("las políticas de"), "completa": s("completa con lo"), "fin1": fin_A}
M |= {"t2": ini_C, "pide1": s("miga busca cancelación")}
M |= {"viaja1": r(M["pide1"] + .45)}
M |= {"barre1": r(M["viaja1"] + .85)}
M |= {"saca1": r(M["barre1"] + 1.35)}
M |= {"lee1": r(M["saca1"] + .8), "otra": s("pero de otra")}
M["t3"] = M["fin2"] = s("segunda prueba la", -.2)
M |= {"pide2": s("con las palabras", -.3)}
M |= {"viaja2": r(M["pide2"] + lc(TXT["busca2"]) + .1)}
M |= {"barre2": r(M["viaja2"] + .85)}
M |= {"saca2": r(M["barre2"] + 1.35)}
M |= {"lee2": r(M["saca2"] + .8), "zoom2": s("entre veinticuatro y", -.3), "vale": s("en un vale", -.6)}
# las hojas bajan a la comanda y la máquina contesta mientras se ve la corrida (fuera de cuadro)
M |= {"baja2": r(fin_C + .3), "contesta2": r(fin_C + 1.7), "sale": r(ini_E + .3), "fin": P.dur}
assert M["mundo"] > 6 and M["inventa"] + lc(inventada) < M["sinFuente"] + .5 and M["politicas"] + 2 < M["completa"] < fin_A - 2
assert M["pide1"] > ini_C + 2.5 and M["lee1"] + 1.5 < M["otra"] < M["fin2"] - 1.2
assert M["pide2"] > M["t3"] + 2 and M["lee2"] < M["zoom2"] < M["vale"] - 1.5 and M["vale"] + 1.4 < fin_C
assert M["contesta2"] + lc(respuesta) < ini_E - 2 and M["sale"] + 1 < P.dur - 2.5

# ------------------------------------------------------------------ los sonidos, con las mismas marcas que la escena
SON_A = {"burbujas": [0.0], "vuelos": [M["mundo"]], "maquina": [[M["inventa"], r(M["inventa"] + lc(inventada))]], "sellos": [M["sinFuente"]]}
SON_C = {"maquina": [[M["pide1"], r(M["pide1"] + lc(TXT["busca1"]))], [M["pide2"], r(M["pide2"] + lc(TXT["busca2"]))]],
         "vuelos": [M["viaja1"], M["viaja2"]], "fichas": [M["saca1"], r(M["saca1"] + .15), M["saca2"], r(M["saca2"] + .15)],
         "tarjetas": [M["lee1"], M["lee2"]], "sellos": [M["otra"], r(M["otra"] + .25)]}
SON_E = {"vuelos": [M["sale"]], "burbujas": [r(M["sale"] + 1)]}
COMUN = dict(escena="a19", m=M, txt=TXT, cps_resp=CPS)

# ------------------------------------------------------------------ A · contesta sin buscar: seguro y falso
P.grafico(0, r(fin_A + .5), "anim", etiqueta=DIBUJO, entra=0, sonidos=SON_A, **COMUN)
P.rotulo(r(M["mundo"] + .5), r(M["mundo"] + 3.6), "El modelo: la IA que lee y escribe texto.", "El modelo", chico=True)

# ------------------------------------------------------------------ B · los tres pasos, en el código
a1, e1, f1 = cod.orden("ver lecciones/19_rag.py 21 28")       # el tercero: cuando terminó de salir
a2, e2, f2 = cod.orden("ver lecciones/19_rag.py 33 58")
PC = [l.rstrip() for l in cod._pantalla(f2 + .05)]             # en ese instante están las dos vistas, una debajo de otra
fc = lambda txt, desde=0: next(i for i, l in enumerate(PC) if txt in l and i >= desde)
f_tex, f_reg, f_vec, f_ind = fc(" 21  texto ="), fc(" 22  reglas ="), fc(" 26  vectores ="), fc(" 28  indice =")
f_trae, f_hall, f_tool, f_tema, f_pq = fc(" 33  def trae"), fc(" 35      hallados"), fc(" 40  @tool"), fc("tema: El tema"), fc("pregunta: La pregunta completa")
f_fin = fc(" 58  ")
t_rag, t_son, t_uno, t_veint = s("la salida se"), s("son tres pasos"), s("uno partir el"), s("veintiocho reglas una")
t_dos, t_lista, t_los, t_tres, t_solo = s("dos guardar cada"), s("una lista de"), s("los que hablan"), s("tres con la"), s("solo esos entran")

P.plano(fin_A, r(t_veint - .3), cod, etiqueta=CODIGO, corte="funde", teclas=cod.teclas("ver lecciones/19_rag.py 21 28"),
        tmap=[(fin_A, a1 - .05), (fin_A + 1.0, e1), (fin_A + 1.2, f1 + .05)],
        cam=[cod.vista(f_tex, f_ind, 5, 63, margen=.03, libre=True),
             cod.vista(f_tex, f_reg + 1, 5, 63, t=t_son - .2, dur=1.4, margen=.03, ancla=.35, libre=True)],
        resaltes=[(t_uno, r(t_veint - .5), cod.caja(f_reg, 9, f_reg + 1, 58), .35)])
P.rotulo(t_rag, t_son - .2, "RAG = Retrieval-Augmented Generation.", "RAG", chico=True)
P.rotulo(t_uno, t_veint - .4, "split: parte el texto en cada renglón vacío.", "split", chico=True)

a_c, e_c, _ = corre.orden("python lecciones/19_rag.py")
c_pol = P.aparece(corre, "políticas:")
P.plano(r(t_veint - .3), r(t_dos - .3), corre, etiqueta=CORRE, teclas=corre.teclas("python lecciones/19_rag.py"),
        tmap=[(t_veint - .3, e_c - .6), (t_veint + .1, e_c + .05), (t_veint + .3, c_pol + .05)],
        cam=[corre.vista(0, f_preg, 0, 54, margen=.03)],                 # pegada arriba, como una terminal recién abierta
        resaltes=[(r(t_veint + .4), r(t_dos - .5), corre.renglon("políticas:"), .35)])

P.plano(r(t_dos - .3), r(t_tres - .3), cod, etiqueta=CODIGO, tmap=[(t_dos - .3, f1 + .05)],
        cam=[cod.vista(f_tex, f_ind, 5, 63, margen=.03, libre=True),
             cod.vista(f_vec - 1, f_ind, 5, 63, t=t_lista, dur=1.6, margen=.03, libre=True)],
        resaltes=[(r(t_dos + .2), r(t_los - .1), cod.caja(f_vec, 5, f_vec + 1, 46), .35),
                  (t_los, r(t_tres - .5), cod.caja(f_ind, 5, f_ind, 63), .35)])
P.rotulo(t_dos, t_lista - .2, "Embeddings: convertir un texto en números.", "Embeddings", chico=True)
P.rotulo(t_lista, t_los - .2, "Vector: la lista de números de un texto.", "Vector", chico=True)
P.rotulo(t_los, t_tres - .4, "InMemoryVectorStore: los vectores, en memoria.", "InMemoryVectorStore", chico=True)

P.plano(r(t_tres - .3), r(ini_C + .5), cod, etiqueta=CODIGO, teclas=cod.teclas("ver lecciones/19_rag.py 33 58"),
        tmap=[(t_tres - .3, a2 - .05), (t_tres + .5, e2), (t_tres + .6, f2 + .05)],
        cam=[cod.vista(f_trae - 1, f_trae + 3, 5, 63, margen=.03, libre=True)],
        resaltes=[(r(t_tres + .8), r(t_solo - .1), cod.caja(f_hall, 9, f_hall, 59), .35),
                  (t_solo, r(ini_C + .3), cod.caja(f_trae + 1, 9, f_trae + 1, 61), .35)])
P.rotulo(t_tres + .2, ini_C - .2, "similarity_search: trae los 2 más parecidos.", "similarity_search", chico=True)

# ------------------------------------------------------------------ C · las dos búsquedas, en el archivero
P.grafico(ini_C, r(fin_C + .5), "anim", etiqueta=DIBUJO, sonidos=SON_C, **COMUN)
P.rotulo(r(M["barre1"] + .3), r(M["lee1"] + .75), "Parecido: qué tan cerca quedan los dos vectores.", "Parecido", chico=True)
# las cifras no las imprime la lección: salen de parecidos.py (mismo modelo, misma partición; el orden se comprobó arriba)
P.rotulo(r(M["lee1"] + .8), r(M["t3"] - .2), "Parecido calculado aparte, con el mismo modelo.", "calculado aparte", chico=True)

# ------------------------------------------------------------------ D · la corrida real y las dos descripciones
c_una, c_fin = P.aparece(corre, "BUSCANDO CON UNA PALABRA"), corre.dur
f_p1, f_p2 = fr("{'tema': 'cancelacion'}"), fr("{'tema': 'anticipo'}")
f_resp3 = f_rec3 + 1
t_asi, t_tuvo, t_canc, t_anti = s("así pasó en"), s("tuvo que buscar"), s("la regla cancelación", .5), s("y luego anticipo")
t_conla, t_leyo, t_mod, t_lomo, t_desc = s("con la pregunta completa"), s("y leyó trescientos"), s("el modelo le cree"), s("y lo que le"), s("la descripción de")
P.plano(fin_C, r(t_lomo - .3), corre, etiqueta=CORRE, tmap=[(fin_C, c_una - .1), (t_asi + 1.4, c_fin)],
        cam=[corre.vista(0, f_b1 + 1, 0, 54, margen=.03, libre=True),
             corre.vista(f_una, f_b2, 0, 54, t=t_tuvo - .4, dur=1.0, margen=.03, libre=True),
             corre.vista(f_comp, f_b1, 0, 54, t=t_conla - .4, dur=1.0, margen=.03, libre=True)],
        resaltes=[(t_tuvo, r(t_canc - .05), corre.renglon("[búsquedas: 2]"), .35),
                  (t_canc, r(t_anti - .05), corre.caja(f_p1, 0, f_p1 + 1, 54), .35),
                  (t_anti, r(t_conla - .1), corre.caja(f_p2, 0, f_p2 + 1, 54), .35),
                  (t_conla, r(t_leyo - .05), corre.renglon("[búsquedas: 1]"), .35),
                  (r(t_conla + .3), r(t_leyo - .05), corre.caja(f_pide3, 0, f_rec3, 54), .35),
                  (t_leyo, r(t_mod - .05), corre.caja_de(f"{rec3[2]} de {rec3[3]} caracteres", desde=f_comp), .3),
                  (t_mod, r(t_lomo - .4), corre.caja(f_resp3, 0, f_b1 - 1, 54), .35)])
P.acento(t_leyo + .3, "ok")

P.plano(r(t_lomo - .3), r(ini_E + .5), cod, etiqueta=CODIGO, tmap=[(t_lomo - .3, f2 + .05)],
        cam=[cod.vista(f_tool, f_fin, 5, 63, margen=.03, libre=True)],
        resaltes=[(r(t_lomo + .1), r(ini_E + .3), cod.caja(f_tema, 13, f_tema, 44), .35),
                  (t_desc, r(ini_E + .3), cod.caja(f_pq, 13, f_pq, 63), .35)])
P.rotulo(t_lomo, ini_E - .2, "docstring: la descripción que lee el modelo.", "docstring", chico=True)

# ------------------------------------------------------------------ E · la comanda con la respuesta y el teléfono
P.grafico(ini_E, P.dur, "anim", etiqueta=DIBUJO, sonidos=SON_E, **COMUN)
P.guarda()
print("A: 0 →", r(fin_A + .5), "· B:", fin_A, "→", r(ini_C + .5), "· C:", ini_C, "→", r(fin_C + .5), "· D:", fin_C, "→", r(ini_E + .5),
      "· E:", ini_E, "→", P.dur)
print("marcas:", json.dumps(M))
print("textos:", json.dumps({k: TXT[k] for k in ("busca1", "busca2", "top1", "top2", "respuesta2")}, ensure_ascii=False))
