"""a18 · Ontología y grafo: antes de guardar hechos hay que decidir qué cosas existen.

Todo son capturas: la corrida de `lecciones/18_ontologia.py` (la ontología que propone el modelo y los siete hechos que saca
del chat), su código, la pregunta al grafo (`lecciones/18_grafo.py`), el renglón de la clase 11 con lo que costó leer el
chat, y el dibujo del grafo que escribe la propia lección (`dibujos/18_grafo.md`). No hay dibujos añadidos.

    PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a18_ontologia/escena.py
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

P = Clase(AQUI, "a18", 18, "Ontología y grafo")
T = P.T


def por_renglones(origen, destino, marcas, hueco=.05):
    """La corrida imprime varios renglones en el mismo milisegundo y el reproductor los junta en un solo cuadro. Esta copia
    no cambia ni una letra de la salida: solo la parte donde empieza cada renglón de `marcas` y separa esos trozos `hueco`
    segundos, para que el `tmap` traiga cada uno cuando la voz lo nombra (mismo recurso que en a02)."""
    lineas = Path(origen).read_text(encoding="utf-8").splitlines()
    corta = re.compile("(?<=\r\n)(?=" + "|".join(re.escape(m) for m in marcas) + ")")
    sal, corr, ultimo = [lineas[0]], 0.0, -9.0
    for l in lineas[1:]:
        t, tipo, dato = json.loads(l)
        for trozo in (corta.split(dato) if tipo == "o" else [dato]):
            if tipo == "o" and len(trozo) > 2:                     # una salida del programa (una tecla es una sola letra)
                corr += max(0.0, hueco - (t + corr - ultimo))
                ultimo = t + corr
            sal.append(json.dumps([round(t + corr, 4), tipo, trozo]))
    texto = "\n".join(sal) + "\n"
    if not Path(destino).exists() or Path(destino).read_text(encoding="utf-8") != texto:
        Path(destino).write_text(texto, encoding="utf-8")
    return Path(destino)


onto = P.term("onto", por_renglones(AQUI / "cast/01_ontologia.cast", AQUI / "_ontologia_renglones.cast",
                                    ("  clases:", "  (Jugador)", "HECHOS:", "  Rafa", "  Kike", "  Beto", "  Güero", "  Toño", "  Pepe",
                                     "guardado en", "dibujo:")))
preg = P.term("pregunta", por_renglones(AQUI / "cast/02_grafo.cast", AQUI / "_grafo_renglones.cast",
                                        ("  pide   →", "  recibe ←", "Avisaron", "[contexto:")))
cod = P.term("codigo", AQUI / "cast/03_codigo.cast", cols=68)       # 68: el renglón 19 de 18_grafo.py mide 66 y a 64 se partía
c11 = P.term("clase11", AQUI.parent / "a11_equipo/cast/01_corre.cast")   # la corrida de la clase 11 (solo se lee)
gra = P.imagen("grafo", AQUI / "web/18_grafo.png")
RUN, COD, GRA = "terminal · python lecciones/18_ontologia.py", "terminal · lecciones/18_ontologia.py", "el dibujo que genera lecciones/18_ontologia.py"
BLANCO, V = "#ffffff", .58                                          # en una foto blanca, lo de alrededor queda en penumbra


def r3(x):
    return round(x, 3)


def O(f0, f1, c0=0, c1=40, **k):                                   # la corrida de la ontología: sus renglones miden 39 columnas o menos
    return onto.vista(f0, f1, c0, c1, libre=True, **{"margen": .04, **k})


def C(f0, f1, c0=5, c1=58, **k):
    return cod.vista(f0, f1, c0, c1, libre=True, **{"margen": .04, **k})


def Q(f0, f1, c0=0, c1=54, **k):
    return preg.vista(f0, f1, c0, c1, libre=True, **{"margen": .04, **k})


def G(caja, **k):
    return gra.vista(caja=caja, libre=True, **{"margen": .07, **k})


def esc(tv, tc):
    """Ese renglón de la corrida aparece en el instante tv del video."""
    return [(tv - .04, tc - .015), (tv, tc + .015)]


def une(*cajas):
    return min(c[0] for c in cajas), min(c[1] for c in cajas), max(c[2] for c in cajas), max(c[3] for c in cajas)


# ---- la foto del grafo: los nodos vienen de su .json; las flechas y sus letreros se miden en la tinta de la imagen
FOTO = np.asarray(Image.open(AQUI / "web/18_grafo.png").convert("RGB")).astype(int)


def trazo(x0, y0, x1, y1):
    """Caja de lo oscuro (la flecha y las letras de su letrero) dentro de esa zona de la foto."""
    ys, xs = np.nonzero(FOTO[y0:y1, x0:x1].max(axis=2) < 120)
    return int(x0 + xs.min()), int(y0 + ys.min()), int(x0 + xs.max() + 1), int(y0 + ys.max() + 1)


def letrero(x0, y0, x1, y1):
    """Caja del letrero gris de una flecha (el nombre de la relación) dentro de esa zona."""
    m = np.abs(FOTO[y0:y1, x0:x1] - 235).sum(axis=2) < 6
    fs, cs = np.where(m.sum(axis=1) > 60)[0], np.where(m.sum(axis=0) > 30)[0]
    return int(x0 + cs[0]), int(y0 + fs[0]), int(x0 + cs[-1] + 1), int(y0 + fs[-1] + 1)


NJ = json.loads((AQUI / "web/18_grafo.json").read_text(encoding="utf-8"))["nodos"]
# El .json no trae nombres: el orden se comprobó abriendo la imagen (Rafa, 8:30, Kike, balón nuevo, Beto, las casacas, Güero,
# esta semana, Toño, 8:20, la bocina, Pepe).
RAFA, H830, KIKE, BALON, BETO, CASACAS, GUERO, SEMANA, TONO, H820, BOCINA, PEPE = (tuple(NJ[f"n{i}"]) for i in range(12))
assert RAFA[1] == H830[1] and KIKE[1] > BALON[1] and BOCINA[1] > KIKE[1] and PEPE[1] > GUERO[1] and TONO[1] == H820[1], "el orden de los nodos"
TODO = une(*(tuple(v) for v in NJ.values()))                        # el grafo entero
HECHO1 = une(RAFA, H830)                                            # Rafa —LLEGA_A→ 8:30
LET1 = letrero(RAFA[2] + 2, RAFA[1], H830[0] - 2, RAFA[3])
FLE1 = une(trazo(RAFA[2] + 2, RAFA[1], H830[0] - 2, RAFA[3]), LET1)
RACIMO = une(KIKE, BALON, BOCINA)                                   # Kike y sus dos flechas
LET2 = letrero(KIKE[2] + 2, BALON[3] + 100, BOCINA[0] - 2, BOCINA[3])
FLE2 = une(trazo(KIKE[2] + 2, BALON[3] + 40, BOCINA[0] - 2, BOCINA[3]), LET2)      # la flecha Kike —LLEVA→ la bocina
assert LET1[2] - LET1[0] > 200 and LET2[2] - LET2[0] > 150 and FLE2[1] > BALON[3], (LET1, LET2, FLE2)

# ---- los renglones de las corridas, por su texto
f120, _ = onto.busca("120 datos/chat_grupo.txt")                    # «ciento veinte mensajes»
fh, _ = onto.busca("ONTOLOGÍA PROPUESTA")
fc, cc = onto.busca("clases: Jugador, Objeto, Hora, Partido")
fr1, fr2, fr3 = (onto.busca("(Jugador) -[LLEVA]-> (Objeto)")[0], onto.busca("(Jugador) -[LLEGA_A]-> (Hora)")[0],
                 onto.busca("(Jugador) -[FALTA_A]-> (Partido)")[0])
fH, _ = onto.busca("HECHOS: 7 (de 120 mensajes)")                   # «de ciento veinte mensajes quedan siete hechos»
HECHOS = ["Rafa -[LLEGA_A]-> 8:30", "Kike -[LLEVA]-> balón nuevo", "Beto -[LLEVA]-> las casacas", "Güero -[FALTA_A]-> esta semana",
          "Toño -[LLEGA_A]-> 8:20", "Kike -[LLEVA]-> la bocina", "Pepe -[FALTA_A]-> esta semana"]
fhe = [onto.busca(h)[0] for h in HECHOS]
assert (f120, fh, fc, fr1, fr2, fr3) == (1, 3, 4, 5, 6, 7) and fhe == list(range(fH + 1, fH + 8)), "siete hechos, uno por renglón"
ap = lambda txt, n=0: P.aparece(onto, txt, n)
c_onto = ap("(Jugador) -[FALTA_A]-> (Partido)") + .02               # la ontología ya impresa (los hechos llegan un minuto después)
assert c_onto < ap("HECHOS: 7")
_a, e_run, _f = onto.orden("python lecciones/18_ontologia.py")

a1, e1, fin1 = cod.orden("ver lecciones/18_ontologia.py 16 25")
a2, e2, fin2 = cod.orden("ver lecciones/18_ontologia.py 40 44")
f_ont, _ = cod.busca("class Ontologia(BaseModel):")
f_cla, c_cla = cod.busca("clases: list[str] = Field(max_length=4)")
f_rls, c_rls = cod.busca("relaciones: list[Relacion] = Field(max_length=5)")
f_o2, _ = cod.busca("agentes $ ver lecciones/18_ontologia.py 40 44")
f40, _ = cod.busca("nombres = tuple(r.nombre for r in onto.relaciones)")
f41, c41 = cod.busca("Hecho = create_model(")
f43, c43 = cod.busca("relacion=(Literal[nombres], ...)")
f44, _ = cod.busca('Hechos = create_model("Hechos"')
_f, c_lit = cod.busca("Literal[nombres]")
assert (f_cla, f_rls) == (f_ont + 2, f_ont + 3) and (f41, f43, f44) == (f40 + 1, f40 + 3, f40 + 4)

ag, eg, _f = preg.orden("python lecciones/18_grafo.py")
apq = lambda txt, n=0: P.aparece(preg, txt, n)
fq, _ = preg.busca("» ¿Quién avisó que llega tarde el jueves? ¿Y quién")
assert preg.busca("lleva el balón?")[0] == fq + 1
fp1, c_ll = preg.busca("{'relacion': 'LLEGA_A'}")
fp2, _ = preg.busca("{'relacion': 'LLEVA'}")
fre1, _ = preg.busca("recibe ← Rafa → 8:30 · Toño → 8:20")
fre2, _ = preg.busca("recibe ← Kike → balón nuevo · Kike → la bocina ·")
fav, _ = preg.busca("Avisaron Rafa a las 8:30 y Toño a las 8:20. El balón")
fx, _ = preg.busca("[contexto: 424 tokens, sin releer el chat]")      # «cuatrocientos veinticuatro tokens»
assert (fp1, fp2, fre1, fre2, fav) == (fq + 2, fq + 3, fq + 4, fq + 5, fq + 7) and preg.busca("lo lleva Kike.")[0] == fav + 1

f_solo, _ = c11.busca("CAPI SOLO")
f_ctx, c_ctx = c11.busca("su contexto llegó a 2674 tokens")          # «casi dos mil setecientos»
assert f_ctx == f_solo + 1
pal = lambda i, ac=0: [round(T.W[i]["s"], 3), T.W[i]["w"], ac]

# ------------------------------------------------------------------ 1 · la ontología propuesta, desde el segundo 0
t_ciento, t_con, t_decir, t_contesta = T("ciento veinte mensajes").s, T("un solo encargo").s - .2, T("decir qué cosas").s, T("contesta esto").s
t2 = t_contesta - .15
P.plano(0, t2, onto, tmap=[(0, c_onto)], etiqueta=RUN,
        # Muy cerca del renglón de las clases (llena el ancho), y la cámara no para: abre hasta que entra el «120» del chat y sigue
        # bajando mientras el titular se va. Tres claves solapadas: una sola no sostiene el movimiento (su principio y su final son lentos).
        cam=[O(fc, fc, 0, 41, ancla=.215, margen=.05), O(fc, fc, 0, 47, t=.02, dur=1.5, ancla=.34), O(fc, fc, 0, 47, t=1.0, dur=1.5, ancla=.43),
             O(fc, fc, 0, 43, t=2.0, dur=1.6, ancla=.5), O(fh, fc + 1, 0, 41, t=t_decir - .1, dur=2.4, ancla=.47, margen=.045)],
        resaltes=[(t_ciento - .05, t_con - .1, onto.caja_de("120 datos/chat_grupo.txt"), .3),
                  (t_decir + .35, t2 - .15, onto.caja_de("ONTOLOGÍA PROPUESTA"), .2)])
P.grafico(0, t_con, "titular", y=1096, tam=104, velo=500, lineas=[[pal(0), pal(1), pal(2)], [pal(3, 1), pal(4, 1)], [pal(5)]])
P.rotulo(t_decir, t2 - .2, "¿Qué cosas existen aquí?", "existen")

# ------------------------------------------------------------------ 2 · la corrida otra vez: contesta esto, renglón por renglón
t_esto, t_jug, t_obj, t_hor, t_par = T("esto hay jugadores").s, T("jugadores").s, T("objetos").s, T("horas").s, T("partido").s
t_entre, t_tres, t_lleva, t_llega, t_falta, t_eso = (T("y entre ellos").s, T("tres relaciones").s, T("lleva llega a").s, T("llega a falta").s,
                                                     T("falta a").s, T("eso es una ontología").s)
t3 = t_eso - .4
tmap = [(t2, e_run + .05)]
for tv, tc in [(t_contesta + .12, ap("ONTOLOGÍA PROPUESTA")), (t_esto + .1, ap("clases: Jugador")), (t_lleva - .08, ap("(Jugador) -[LLEVA]")),
               (t_llega - .1, ap("(Jugador) -[LLEGA_A]")), (t_falta - .06, ap("(Jugador) -[FALTA_A]"))]:
    tmap += esc(tv, tc)
P.plano(t2, t3, onto, tmap=tmap, etiqueta=RUN,
        cam=[O(fh - 1, fc, 0, 44), O(fh, fc + 1, 0, 41, t=t_jug - .45, dur=.9, margen=.06), O(fc, fc + 1, 0, 41, t=t_obj, dur=2.6),
             O(fc, fr3, 0, 42, t=t_entre - .1, dur=1.2), O(fr1, fr3, 0, 36, t=t_lleva - .5, dur=.8, margen=.05),
             O(fh, fr3, 0, 42, t=t_falta + .55, dur=1.2)],
        resaltes=[(t_jug - .05, t_obj - .2, onto.caja_de("Jugador"), .45), (t_obj - .05, t_hor - .2, onto.caja_de("Objeto"), .45),
                  (t_hor - .05, t_par - .2, onto.caja_de("Hora"), .45), (t_par - .05, t_entre - .1, onto.caja_de("Partido"), .45),
                  (t_entre + .15, t_lleva - .3, onto.caja_de("Jugador, Objeto, Hora, Partido"), .25),
                  (t_lleva - .04, t_llega - .2, onto.caja_de("(Jugador) -[LLEVA]-> (Objeto)"), .4),
                  (t_llega - .06, t_falta - .2, onto.caja_de("(Jugador) -[LLEGA_A]-> (Hora)"), .4),
                  (t_falta - .02, t3 - .15, onto.caja_de("(Jugador) -[FALTA_A]-> (Partido)"), .4)])
P.rotulo(t_jug - .15, t_entre - .25, "Cuatro clases de cosas.", "Cuatro")
P.rotulo(t_tres, t3 - .2, "Y tres relaciones.", "tres")

# ------------------------------------------------------------------ 3 · eso es una ontología: la clase que el modelo tiene que llenar
t_onto, t_lista, t_ycomo, t_antes = T("ontología").s, T("la lista de las clases").s, T("cómo se relacionan").s, T("antes la escribía").s
t4 = t_antes - .3
P.plano(t3, t4, cod, tmap=[(t3, a1 - .1), (t3 + .05, a1), (t3 + .9, e1), (t3 + .98, fin1)], teclas=cod.teclas("ver lecciones/18_ontologia.py 16 25"),
        etiqueta=COD,
        cam=[C(0, 1, 0, 46), C(f_ont, f_rls, 5, 58, t=t3 + .8, dur=.8), C(f_ont, f_cla, 5, 49, t=t_lista - .35, dur=1.0),
             C(f_cla, f_rls, c_rls - 1, c_rls + 49, t=t_ycomo - .75, dur=1.1, margen=.03)],
        resaltes=[(t_onto + .05, t_lista - .15, cod.caja_de("class Ontologia(BaseModel):"), .3),
                  (t_lista + .1, t_ycomo - .55, cod.caja_de("clases: list[str] = Field(max_length=4)"), .45),
                  (t_ycomo - .2, t4 - .15, cod.caja_de("relaciones: list[Relacion] = Field(max_length=5)"), .45)])
P.rotulo(t_eso + .3, t_ycomo - .65, "Eso es una ontología.", "ontología")
P.rotulo(t_ycomo - .3, t4 - .1, "Qué clases hay y cómo se relacionan.", "cómo se relacionan", chico=True)

# ------------------------------------------------------------------ 4 · antes, a mano; aquí la propone el modelo, y tú la revisas
t_amano, t_aqui, t_propone, t_ytu, t_para = (T("a mano").s, T("la propone el modelo").s - .5, T("propone el modelo").s, T("y tú la revisas").s,
                                             T("para qué sirve").s)
t5 = t_para - .3
BLOQUE = onto.caja(fc, 2, fr3, cc + len("clases: Jugador, Objeto, Hora, Partido"))
P.plano(t4, t5, onto, tmap=[(t4, c_onto)], etiqueta=RUN,
        cam=[O(fh, fr3, 0, 44), O(fc, fr3, 0, 41, t=t4 + .15, dur=1.9, margen=.05), O(fh, fh + 1, 0, 27, t=t_aqui - .15, dur=.9, margen=.07),
             O(fh, fr3, 0, 42, t=t_ytu - .45, dur=.8, margen=.05), O(fh, fr3, 0, 44, t=t_ytu + .4, dur=1.1)],
        resaltes=[(t_antes + .15, t_aqui - .1, BLOQUE, .2), (t_aqui + .1, t_ytu - .2, onto.caja_de("PROPUESTA"), .5),
                  (t_ytu + .15, t5 - .15, onto.caja(fh, 0, fr3, cc + len("clases: Jugador, Objeto, Hora, Partido")), .2)])
P.rotulo(t_antes, t_aqui - .25, "Antes: una persona, a mano.", "a mano")
P.rotulo(t_aqui, t_ytu - .25, "Aquí la propone el modelo.", "el modelo")
P.rotulo(t_ytu, t5 - .1, "Y tú la revisas.", "revisas")

# ------------------------------------------------------------------ 5 · el segundo paso: hechos, solo con esas relaciones
t_seg, t_hechos, t_pero, t_solo, t_nada, t_de = (T("para el segundo paso").s, T("hechos del chat").s, T("pero solo con").s, T("solo con esas").s,
                                                 T("nada de texto libre").s, T("de ciento veinte mensajes").s)
t6 = t_de - .3
P.plano(t5, t6, cod, tmap=[(t5, a2 - .1), (t5 + .05, a2), (t5 + .9, e2), (t5 + .98, fin2)], teclas=cod.teclas("ver lecciones/18_ontologia.py 40 44"),
        etiqueta=COD,
        cam=[C(f_o2, f_o2 + 1, 0, 46), C(f40, f44, 5, 58, t=t5 + .8, dur=.8), C(f41, f41 + 1, 5, 43, t=t_hechos - .55, dur=.9),
             C(f43, f43, c43 - 2, c43 + 34, t=t_pero - .3, dur=1.0), C(f43, f43, c_lit - 8, c_lit + 24, t=t_nada - .2, dur=1.7)],
        resaltes=[(t_hechos, t_pero - .2, cod.caja_de("Hecho = create_model("), .45),
                  (t_solo - .1, t_nada - .1, cod.caja_de("relacion=(Literal[nombres], ...)"), .45),
                  (t_nada + .15, t6 - .05, cod.caja_de("Literal[nombres]"), .5)])
P.rotulo(t_seg, t_pero - .25, "Segundo paso: sacar hechos.", "sacar hechos")
P.rotulo(t_pero, t_nada - .25, "Solo con esas relaciones.", "esas relaciones")
P.rotulo(t_nada, t6 - .1, "Nada de texto libre.", "texto libre")

# ------------------------------------------------------------------ 6 · de 120 mensajes, siete hechos (uno por renglón, con la voz)
t_quedan, t_siete, t_rafa, t_ocho, t_kike, t_balon, t_guero, t_todo, t_cada = (
    T("quedan siete hechos").s, T("siete hechos").s, T("rafa llega a").s, T("ocho y media").s, T("kike lleva el").s, T("balón").s,
    T("el güero falta").s, T("todo lo demás").s, T("cada hecho es").s)
t7 = t_cada - .3
tmap = [(t6, c_onto)]
for tv, tc in [(t_de, ap("HECHOS: 7")), (t_rafa - .05, ap(HECHOS[0])), (t_kike - .05, ap(HECHOS[1])), (t_guero - .3, ap(HECHOS[2])),
               (t_guero + .05, ap(HECHOS[3])), (t_todo - .05, ap(HECHOS[4])), (t_todo + .2, ap(HECHOS[5])), (t_todo + .45, ap(HECHOS[6]))]:
    tmap += esc(tv, tc)
P.plano(t6, t7, onto, tmap=tmap, etiqueta=RUN,
        cam=[O(fr3, fH + 1, 0, 34), O(fH, fH + 1, 0, 29, t=t_quedan - .45, dur=.9, margen=.05), O(fH, fhe[1], 0, 32, t=t_rafa - .4, dur=.8),
             O(fhe[0], fhe[3], 0, 34, t=t_guero - .45, dur=.9), O(fH, fhe[6], 0, 36, t=t_todo - .15, dur=1.5)],
        resaltes=[(t_de + .2, t_quedan - .05, onto.caja_de("(de 120 mensajes)"), .4), (t_siete - .05, t_rafa - .2, onto.caja_de("HECHOS: 7"), .45),
                  (t_rafa, t_ocho - .05, onto.caja_de(HECHOS[0]), .4), (t_ocho, t_kike - .15, onto.caja_de("8:30"), .5),
                  (t_kike, t_balon - .05, onto.caja_de(HECHOS[1]), .4), (t_balon, t_guero - .35, onto.caja_de("balón nuevo"), .5),
                  (t_guero + .1, t_todo - .15, onto.caja_de(HECHOS[3]), .4),
                  (t_todo + .55, t7 - .15, onto.caja(fhe[0], 2, fhe[6], 33), .15)])
P.rotulo(t_quedan, t_rafa - .25, "De 120 mensajes, 7 hechos.", "7 hechos")
P.rotulo(t_todo, t7 - .1, "Lo demás era plática.", "plática")
P.acento(t_siete, "dato")

# ------------------------------------------------------------------ 7 · cada hecho, una flecha; muchas, un grafo
t_flecha, t_ymuchas, t_juntas, t_ungrafo, t_ahora = (T("una flecha entre").s, T("y muchas flechas").s, T("juntas son").s, T("un grafo de conocimiento").s,
                                                     T("ahora la misma pregunta").s)
t8 = t_ahora - .3
P.plano(t7, t8, gra, etiqueta=GRA, fondo=BLANCO,
        cam=[G(HECHO1, margen=.02), G(HECHO1, t=t7 + .1, dur=1.4, margen=.11), G(RACIMO, t=t_ymuchas - .25, dur=1.2),
             G(TODO, t=t_juntas + .2, dur=1.6, margen=.04)],
        resaltes=[(t7, t_flecha + .2, HECHO1, V), (t_flecha - .05, t_ymuchas + .3, FLE1, V), (t_ymuchas + .05, t_juntas + .5, RACIMO, V),
                  (t_juntas + .25, t8 - .15, TODO, .5)])
P.rotulo(t_cada + .2, t_ymuchas - .25, "Cada hecho: una flecha.", "una flecha")
P.rotulo(t_ungrafo - .2, t8 - .1, "Un grafo de conocimiento.", "grafo")

# ------------------------------------------------------------------ 8 · la pregunta, ahora al grafo
t_misma, t_quien, t_yquien, t_capi, t_le, t_por, t_rel, t_424, t_ley = (
    T("la misma pregunta").s, T("quién llega tarde").s, T("y quién lleva").s, T("capi ya no").s, T("le pregunta al grafo").s, T("por relación").s,
    T("por relación").e, T("cuatrocientos veinticuatro tokens").s, T("leyendo el chat").s)
t9 = t_ley - .3
tmap = [(t8, ag - .1), (t8 + .05, ag), (t8 + .9, eg + .02)]
for tv, tc in [(t_misma - .1, apq("» ¿Quién avisó")), (t_le + .2, apq("{'relacion': 'LLEGA_A'}")), (t_le + .65, apq("{'relacion': 'LLEVA'}")),
               (t_rel + .1, apq("recibe ← Rafa")), (t_rel + .3, apq("recibe ← Kike")), (t_rel + .55, apq("Avisaron Rafa")),
               (t_424 - .05, apq("[contexto: 424"))]:
    tmap += esc(tv, tc)
P.plano(t8, t9, preg, tmap=tmap, teclas=preg.teclas("python lecciones/18_grafo.py"), etiqueta="terminal · python lecciones/18_grafo.py",
        cam=[Q(0, 1, 0, 38), Q(fq, fq + 1, 0, 52, t=t_misma - .4, dur=.9, margen=.03), Q(fq, fq + 1, 0, 42, t=t_quien - .4, dur=.9),
             Q(fq, fq + 1, 0, 52, t=t_yquien - .3, dur=.9, margen=.03), Q(fq + 1, fp2, 0, 42, t=t_capi - .1, dur=1.3),
             Q(fp1, fp2, 2, 40, t=t_por - .35, dur=.8), Q(fp1, fav + 1, 0, 53, t=t_rel, dur=.8, margen=.02),
             Q(fx, fx, 0, 43, t=t_424 - .4, dur=.8), Q(fre1, fx, 0, 53, t=T("cuatrocientos veinticuatro tokens").e + .15, dur=.9, margen=.02)],
        resaltes=[(t_quien, t_yquien - .1, preg.caja_de("¿Quién avisó que llega tarde el jueves?"), .4),
                  (t_yquien + .2, t_capi - .15, preg.caja_de("lleva el balón?"), .4),
                  (t_le + .3, t_por - .1, preg.caja(fp1, 2, fp2, 16), .3),
                  (t_por, t_rel + .1, preg.caja(fp1, c_ll, fp2, c_ll + len("{'relacion': 'LLEGA_A'}")), .45),
                  (t_rel + .12, t_rel + .62, preg.caja_de("Rafa → 8:30 · Toño → 8:20"), .4),
                  (t_rel + .62, t_424 - .2, preg.caja(fav, 0, fav + 1, 52), .35),
                  (t_424, T("cuatrocientos veinticuatro tokens").e + .2, preg.caja_de("424 tokens"), .5)])
P.rotulo(t_capi, t_le - .25, "Capi ya no lee el chat.", "ya no lee")
P.rotulo(t_le, t_424 - .3, "Le pregunta al grafo.", "al grafo")
P.rotulo(t_424, t9 - .1, "424 tokens.", "424")
P.acento(t_rel + .15, "ok")
P.acento(t_424 + .1, "dato")

# ------------------------------------------------------------------ 9 · leyendo el chat (la clase 11): 2674
t_casi, t_dosmil, t_yhay = T("casi dos mil").s, T("dos mil setecientos").s, T("y hay algo mejor").s
t10 = t_yhay - .3
P.plano(t9, t10, c11, tmap=[(t9, P.aparece(c11, "su contexto llegó a 2674 tokens") + .02)], etiqueta="terminal · python lecciones/11_equipo.py (clase 11)",
        cam=[c11.vista(f_solo, f_ctx + 1, 0, 36, libre=True, margen=.04), c11.vista(f_ctx, f_ctx, 1, 34, libre=True, t=t_ley + .1, dur=1.2, margen=.05),
             c11.vista(f_ctx, f_ctx, c_ctx + 12, c_ctx + 32, libre=True, t=t_casi + .1, dur=1.6, margen=.12)],
        resaltes=[(t_ley + .1, t_casi - .1, c11.caja_de("su contexto llegó a 2674 tokens"), .35), (t_casi, t10 - .15, c11.caja_de("2674 tokens"), .5)])
P.rotulo(t_ley, t10 - .1, "Leyendo el chat: 2674 tokens.", "2674")
P.acento(t_dosmil, "dato")

# ------------------------------------------------------------------ 10 · el grafo se puede revisar: una flecha se ve, y se corrige
t_elgrafo, t_unhecho, t_esuna, t_ver, t_ycorr, t_corr, t_lib, t_gg, t_qn, t_que, t_cq, t_antes2 = (
    T("el grafo se puede").s, T("un hecho mal sacado").s, T("es una flecha que").s, T("puede ver").s, T("y corregir").s, T("corregir").s,
    T("una libreta guarda").s, T("un grafo guarda").s, T("quién qué").s, T("qué y con").s, T("con quién").s, T("pero antes hay").s)
t12 = t_antes2 - .3
P.plano(t10, t12, gra, etiqueta=GRA, fondo=BLANCO,
        # La foto es blanca: el velo no se suelta (cada resalte empieza antes de que el anterior se apague).
        cam=[G(RACIMO, margen=.05), G(une(KIKE, BOCINA), t=t10 + .1, dur=1.7, margen=.1), G(RACIMO, t=t_elgrafo - .1, dur=1.5, margen=.1),
             G(une(KIKE, BOCINA), t=t_unhecho - .35, dur=1.0, margen=.09), G(une(KIKE, BOCINA), t=t_esuna - .1, dur=2.6, margen=.035),
             G(TODO, t=t_lib - .35, dur=1.6, margen=.04), G(HECHO1, t=t_gg - .15, dur=1.1, margen=.08)],
        resaltes=[(t10, t_unhecho + .15, RACIMO, V), (t_unhecho - .1, t_esuna + .2, une(FLE2, BOCINA), .6), (t_esuna - .05, t_ycorr + .35, FLE2, .6),
                  (t_ycorr + .1, t_lib - .1, BOCINA, .6), (t_lib - .35, t_gg + .2, TODO, .5),
                  (t_gg - .05, t_qn + .2, HECHO1, V), (t_qn - .05, t_que + .2, RAFA, .6), (t_que - .05, t_cq + .2, LET1, .6), (t_cq - .05, t12 - .1, H830, .6)])
P.rotulo(t_elgrafo, t_unhecho - .25, "El grafo se puede revisar.", "revisar")
P.rotulo(t_esuna, t_lib - .35, "Una flecha se ve, y se corrige.", "se corrige", chico=True)
P.rotulo(t_lib - .05, t_gg - .25, "Una libreta guarda frases.", "frases")
P.rotulo(t_gg + .2, t12 - .1, "Un grafo: quién, qué, con quién.", "quién, qué, con quién", chico=True)
P.acento(t_corr + .1, "ok")

# ------------------------------------------------------------------ 11 · el cierre vuelve al principio: decidir qué cosas existen
t_decidir = T("decidir qué cosas existen").s
P.plano(t12, P.dur, onto, tmap=[(t12, c_onto)], etiqueta=RUN,
        cam=[O(fh, fr3, 0, 40), O(fh, fc + 1, 0, 40, t=t12 + .1, dur=1.6), O(fc, fc, 2, 41, t=t_decidir - .2, dur=2.6, margen=.03)],
        resaltes=[(t_decidir, P.dur - .9, onto.caja_de("clases: Jugador, Objeto, Hora, Partido"), .4)])
P.rotulo(t_antes2 + .1, P.dur - 1.2, "Antes: decidir qué cosas existen.", "qué cosas existen", chico=True)
P.guarda()

# ------------------------------------------------------------------ comprobaciones de la vara (no cambian nada: solo avisan)
rot = sorted(P.g["rotulos"], key=lambda r: r["t0"])
for a, b in zip(rot, rot[1:]):
    if b["t0"] - a["t1"] < .245:
        print(f"  AVISO rótulos pegados: «{a['txt']}» termina {a['t1']} y «{b['txt']}» empieza {b['t0']}")
for r in rot:
    if len(r["txt"]) > (44 if r.get("chico") else 30) or r["t1"] - r["t0"] < .6:
        print(f"  AVISO rótulo: «{r['txt']}» ({len(r['txt'])} car., {r['t1'] - r['t0']:.2f} s)")
for p in P.g["planos"]:
    if len(p.get("etiqueta", "")) > 52:
        print(f"  AVISO etiqueta larga: {p['etiqueta']}")
    for r in p["resaltes"]:
        if not p["t0"] - .01 <= r["t0"] < r["t1"] <= p["t1"] + .01:
            print(f"  AVISO resalte fuera de su plano: {r['t0']} a {r['t1']} en el plano {p['t0']} a {p['t1']}")
    for (a, _x), (b, _y) in zip(p["tmap"], p["tmap"][1:]):
        if b < a:
            print(f"  AVISO tmap desordenado en el plano de {p['t0']}: {a} > {b}")
    cambios = sorted({p["t0"], p["t1"]} | {c["t"] for c in p["cam"]} | {r["t0"] for r in p["resaltes"]} | {a for a, _b in p["tmap"]})
    for a, b in zip(cambios, cambios[1:]):
        if b - a > 4:
            print(f"  AVISO más de 4 s sin clave ni resalte: {a:.2f} a {b:.2f} ({p['src']})")
if "--tiempos" in sys.argv:
    for p in P.g["planos"]:
        print(f"{p['t0']:6.2f} {p['t1']:6.2f}  {p['src'].split('/')[-1]:9s} cam {[c['t'] for c in p['cam']]}  res {[(r['t0'], r['t1']) for r in p['resaltes']]}")
