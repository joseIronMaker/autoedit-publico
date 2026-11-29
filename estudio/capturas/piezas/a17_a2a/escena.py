"""a17 · A2A: Capi le escribe a un agente que no es nuestro.

Capturas reales: la corrida de `lecciones/17_a2a.py` (la tarjeta que leyó Capi, su mensaje y lo que contestó la cancha), una
sola toma del servidor de la cancha arrancando, la orden que pide su tarjeta y la tarjeta que sirve, la herramienta de Capi, la
agenda de la cancha con su `def agenda()`, el comunicado de la Linux Foundation y, para el contraste con MCP, la corrida de la
clase 16. Un solo dibujo: los dos agentes, cada uno con su modelo, sus reglas y su agenda.

    PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a17_a2a/escena.py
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

P = Clase(AQUI, "a17", 17, "A2A")
T = P.T


def escribe(destino, lineas):
    texto = "\n".join(lineas) + "\n"
    if not Path(destino).exists() or Path(destino).read_text(encoding="utf-8") != texto:
        Path(destino).write_text(texto, encoding="utf-8")
    return Path(destino)


def por_renglones(origen, destino, marcas, hueco=.05):
    """La corrida imprime `pide`, `recibe` y la respuesta en el mismo milisegundo y el reproductor los junta en un solo cuadro.
    Esta copia no cambia ni una letra de la salida: solo la parte donde empieza cada renglón de `marcas` y separa esos trozos
    `hueco` segundos, para que el `tmap` traiga cada uno cuando la voz lo nombra (mismo recurso que en a02, a15 y a19)."""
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
    return escribe(destino, sal)


# ---- `01_tarjeta.cast` es UNA sola toma (regrabada el 29-nov-2026; la anterior traía dos tomas encimadas y no se usa). Se abre
# a 56 filas en vez de las 52 de la grabación para que la tarjeta entera quepa sin desplazar la pantalla: el arranque del
# servidor, la orden y el JSON conservan su renglón de principio a fin. No se le cambia ni una letra.

MARCAS = ("  pide   →", "  recibe ←", "A las 8 ya está")
corre = P.term("corre", por_renglones(AQUI / "cast/02_corre.cast", AQUI / "_corre_renglones.cast", MARCAS))
tarj = P.term("tarjeta", AQUI / "cast/01_tarjeta.cast", filas=56)
cod = P.term("codigo", AQUI / "cast/03_codigo.cast")
agenda = P.term("agenda", AQUI / "cast/04_agenda.cast", cols=76)  # a 64 columnas el código de `agenda()` se partía
mcp = P.term("mcp", AQUI.parent / "a16_mcp/cast/02_corre.cast")    # la clase 16: lo que es usar una herramienta por MCP
lf = P.imagen("lf_a2a", AQUI / "web/lf_a2a.png")
lfg = P.imagen("lf_google", AQUI / "web/lf_google.png")
CORRE = "terminal · python lecciones/17_a2a.py"
MCP = "terminal · clase 16 · python lecciones/16_mcp.py"


def r3(x):
    return round(x, 3)


def w(frase, k=0, fin=False, desde=0):
    """Segundo en que empieza (o termina) la palabra k de esa frase del guion."""
    return T.W[T(frase, desde=desde).i + k]["e" if fin else "s"]


def V(cap, f0, f1, c0, c1, **k):
    """Una terminal, centrada en la ventana."""
    return cap.vista(f0, f1, c0, c1, libre=True, **{"margen": .04, **k})


ap = lambda txt, n=0: P.aparece(corre, txt, n)
ancho = lambda cap, f0, f1: max(len(cap._pantalla()[f].rstrip()) for f in range(f0, f1 + 1))      # hasta donde llega el texto
esc = lambda tv, tc: [(tv - .04, tc - .015), (tv, tc + .015)]       # ese renglón aparece en el instante tv
pal = lambda i, ac=0: [r3(T.W[i]["s"]), T.W[i]["w"], ac]

# ------------------------------------------------------------------ los renglones de la corrida, por su texto
f_tj, _ = corre.busca("LA TARJETA DEL OTRO AGENTE")
f_lc, _ = corre.busca("La Canchita")
f_c1, _ = corre.busca("- Consultar disponibilidad:")
f_c2, _ = corre.busca("- Consultar precio:")
f_q, _ = corre.busca("» ¿Hay cancha el jueves a las 8?")
f_p, c_pr = corre.busca("pregunta_a_la_cancha {'mensaje': 'Hola,")
f_m1, _ = corre.busca("¿tienen disponibilidad para el jueves a las 8 de la")
f_r, _ = corre.busca("recibe ← A las 20:00 (las 8 de la noche) está")
f_a, _ = corre.busca("A las 8 ya está ocupada, mi buen.")
f_cual, _ = corre.busca("¿A cuál le tiramos?")
assert (f_lc, f_c1, f_c2, f_q, f_m1, f_r, f_a, f_cual) == (f_tj + 1, f_tj + 4, f_tj + 6, f_p - 2, f_p + 1, f_p + 4, f_r + 3, f_a + 2)
assert "19:00 y 21:00" in corre._pantalla()[f_r + 1] and "600 pesos" in corre._pantalla()[f_r + 2], "lo que la voz dice que contestó"
assert corre._pantalla()[f_a + 1].startswith("7 o a las 9 de la noche"), "las dos horas que Capi propone"
c_pide, c_rec, c_fin = ap("  pide   →"), ap("  recibe ←"), ap("A las 8 ya está")
assert c_pide + .04 < c_rec and c_rec + .04 < c_fin, "pide, recibe y la respuesta tienen cada uno su cuadro"
PIDE = c_pide + .02                                                # la corrida hasta el mensaje de Capi (aún sin respuesta)

# ================================================================== 1 · Capi le escribió a otro agente (ya impreso)
t_noa, t_api, t_aun, t_nuestro, t_lacancha = T("no a una función").s, T("no a una api").s, T("a un agente que").s, T("que no es nuestro").s, T("la cancha tiene").s
t1 = t_noa - .2
P.plano(0, t1, corre, tmap=[(0, PIDE)], etiqueta=CORRE,
        cam=[V(corre, f_p, f_p, -.5, 32.5, ancla=.27, margen=.03),                      # «pide   → pregunta_a_la_cancha», llenando el ancho
             V(corre, f_q, f_p + 3, 0, 52, t=.1, dur=1.4, ancla=.3),                   # se abre: la pregunta y el mensaje
             V(corre, f_p, f_p + 3, 0, 52, t=w("a otro agente", 1) - .2, dur=1.3, ancla=.29)],
        resaltes=[(w("capi le escribió", 2), w("a otro agente", 1) - .05, corre.caja(f_p, 0, f_p + 3, 52), .3),
                  (w("a otro agente", 1), t1 - .1, corre.caja_de("pregunta_a_la_cancha"), .45)])
P.grafico(0, t1, "titular", y=1096, tam=104, velo=500, lineas=[[pal(0), pal(1), pal(2)], [pal(3), pal(4), pal(5, 1)]])

# ================================================================== 2 · no a una función, no a una API: a un agente que no es nuestro
a_ar, e_ar, f_ar = tarj.orden("python capi/cancha_a2a.py &")
assert tarj._pantalla()[0].startswith("agentes $ python capi/cancha_a2a.py &"), "a 56 filas la pantalla no se desplaza"
assert tarj._pantalla(f_ar)[1].startswith("[1] "), "el servidor queda corriendo aparte"
SRV = "La Canchita atiende por A2A en http://127.0.0.1:9999"
f_srv, c_srv = tarj.busca(SRV)
C_SRV = P.aparece(tarj, "atiende por A2A")
assert f_ar < C_SRV < tarj.m("servidor_listo") + .01
t2 = t_aun - .2
t3 = t_lacancha - .2
t_ag = w("a un agente que", 2)                                     # «agente»: ahí la cancha dice que ya atiende
P.plano(t1, t3, tarj, tmap=[(t1, a_ar - .05), (t1 + .05, a_ar), (t1 + 1.1, e_ar), (t1 + 1.15, f_ar)] + esc(t_ag - .05, C_SRV),
        teclas=tarj.teclas("python capi/cancha_a2a.py &"), etiqueta="terminal · python capi/cancha_a2a.py &",
        cam=[V(tarj, 0, 0, 0, 30, margen=.06), V(tarj, 0, 1, 0, 38, t=t1 + .5, dur=.6, margen=.05),
             V(tarj, 0, 0, 9, 38, t=t1 + 1.15, dur=.7, margen=.05),                                     # «python capi/cancha_a2a.py &»
             V(tarj, 0, 1, -.5, 38, t=t_api - .3, dur=.8),                                              # «[1] 294994»
             V(tarj, f_srv, f_srv, c_srv - .5, c_srv + len(SRV) + .5, t=t_ag - .3, dur=.8),             # el renglón del servidor entero
             V(tarj, f_srv, f_srv, c_srv - .5, c_srv + 27.5, t=t_nuestro - .2, dur=.9, margen=.05),    # «La Canchita atiende por A2A»
             V(tarj, f_srv, f_srv, c_srv - 1, c_srv + 29, t=t_nuestro + .75, dur=1.3, margen=.06)],
        resaltes=[(t1 + 1.2, t_api - .05, tarj.caja_de("capi/cancha_a2a.py"), .45),
                  (t_api, t_ag - .15, tarj.renglon("[1] "), .4),
                  (t_ag, t_nuestro - .05, tarj.caja(f_srv, c_srv, f_srv, c_srv + len(SRV)), .4),
                  (t_nuestro, t3 + .1, tarj.caja(f_srv, c_srv, f_srv, c_srv + 27), .45)])
P.rotulo(t_noa, t2 - .25, "No a una función. No a una API.", "No a una API.", chico=True)
P.rotulo(t_aun, t3 - .2, "Un agente que no es nuestro.", "no es nuestro")

# ================================================================== 4 · cada uno con lo suyo (dibujo; debajo sigue la corrida)
t_para = T("para que dos agentes").s
t4 = t_para - .2
t_mod, t_reg, t_age, t_nole = w("su propio modelo", 1), w("sus propias reglas"), w("y su agenda", 1), T("no le vemos el").s
P.plano(t3, t4, corre, tmap=[(t3, PIDE)], etiqueta=CORRE, cam=[V(corre, f_q, f_p + 3, 0, 52), V(corre, f_p, f_p + 3, 0, 52, t=t3 + .5, dur=3),
             V(corre, f_q, f_p + 3, 0, 52, t=t3 + 3.6, dur=3), V(corre, f_p, f_p + 3, 0, 52, t=t3 + 6.7, dur=1.8)])
P.grafico(t3, t4, "ciclo", etiqueta="dibujo · dos agentes, cada uno con lo suyo", quien="EL GRUPO", pregunta="¿Hay cancha el jueves a las 8?",
          t_pregunta=r3(t3 + .1), t_modelo=r3(t3 + .3), t_programa=r3(w("la cancha tiene", 1) - .1),
          izq=["CAPI", "nuestro agente"], der=["LA CANCHITA", "su agente"], arriba="pregunta", abajo="contesta",
          pasos=[[r3(t_nole + .1), "pide", "¿jueves a las 8?"]],
          notas=[[r3(t_mod - .1), r3(t_reg - .05), "der", "su modelo"], [r3(t_reg), r3(t_age - .05), "der", "sus reglas"],
                 [r3(t_age), r3(t4 - .1), "der", "su agenda"]])
assert "¿Hay cancha el jueves a las 8?" in corre._pantalla()[f_q], "la pregunta del dibujo es la de la corrida"
P.rotulo(w("la cancha tiene"), t_mod - .3, "La cancha tiene el suyo.", "el suyo")
P.rotulo(t_nole, t4 - .2, "No le vemos el código.", "el código")

# ================================================================== 5 · A2A: el comunicado de la Linux Foundation
# Las cajas salen de la tinta de la propia foto (su `.json` trae la posición en la página, no en la foto). Abajo de la foto hay un
# aviso de cookies (desde y≈1575): ninguna cámara baja de 1500.
tinta = np.asarray(Image.open(AQUI / "web/lf_a2a.png").convert("L")) < 140
tinta_g = np.asarray(Image.open(AQUI / "web/lf_google.png").convert("L")) < 140


def renglones(a, y0, y1):
    """Cajas de los renglones de texto entre y0 e y1: tramos de filas con tinta."""
    out, ini = [], None
    for y, v in enumerate(list(a[y0:y1].any(axis=1)) + [False]):
        if v and ini is None:
            ini = y
        elif not v and ini is not None:
            xs = np.where(a[y0 + ini:y0 + y].any(axis=0))[0]
            out.append((int(xs[0]), y0 + ini, int(xs[-1]) + 1, y0 + y))
            ini = None
    return out


def palabras(a, caja, hueco=9):
    """Las palabras de un renglón: tramos de tinta separados por más de `hueco` px."""
    x0, y0, x1, y1 = caja
    out, ini, ult = [], None, None
    for i, v in enumerate(a[y0:y1, x0:x1].any(axis=0)):
        if v:
            if ini is None:
                ini = i
            elif i - ult > hueco:
                out.append((x0 + ini, x0 + ult + 1))
                ini = i
            ult = i
    out.append((x0 + ini, x0 + ult + 1))
    return out


aire = lambda c, d=10: (c[0] - d, c[1] - d, c[2] + d, c[3] + d)
L = [r for r in renglones(tinta, 680, 1440)]
assert len(L) == 8, L                                              # 7 renglones del titular y la firma con la fecha
L1, L2, L3, L4, L5, L6, L7, FIRMA = L
assert len(palabras(tinta, L3, 14)) == 2 and len(palabras(tinta, FIRMA)) == 7      # «Agent2Agent Protocol»; «THE LINUX … 2025»
A2A = (L3[0], L3[1], palabras(tinta, L3, 14)[0][1], L3[3])          # «Agent2Agent»
J = json.loads((AQUI / "web/lf_a2a.json").read_text(encoding="utf-8"))
assert "THE LINUX FOUNDATION | 23 JUNE 2025" in J["texto"] and "Agent2Agent Protocol Project" in J["frase"]
G = renglones(tinta_g, 260, 640)
G2, G3, G7, G8 = G[1], G[2], G[5], G[6]                             # «America – June 23, 2025 – The Linux» · «Foundation, …» · «…project, an open» · «protocol created by Google…»
pg2, pg3, pg8 = palabras(tinta_g, G2), palabras(tinta_g, G3), palabras(tinta_g, G8)
assert (len(pg2), len(pg8)) == (7, 6), (pg2, pg8)
GOOGLE = (pg8[1][0], G8[1], pg8[3][1], G8[3])                       # «created by Google»
JG = json.loads((AQUI / "web/lf_google.json").read_text(encoding="utf-8"))
assert JG["frase"] == "created by Google" and abs(JG["lineas"][0]["x"] - GOOGLE[0]) < 4 and abs(JG["lineas"][0]["w"] - (GOOGLE[2] - GOOGLE[0])) < 6
LINUX = (pg2[5][0], G2[1], pg2[6][1], G2[3])                        # «The Linux»
FOUND = (pg3[0][0], G3[1], pg3[0][1], G3[3])                        # «Foundation,»


def F(cap, caja, ancla=.5, margen=.04, libre=True, **k):
    """Una foto de página: la cámara nunca deja ver el aviso de cookies (y > 1500, contando el vaivén)."""
    v = cap.vista(caja=caja, margen=margen, ancla=ancla, libre=libre, **k)
    abajo = v["cy"] + v["w"] * 1128 / 940 / 2 * 1.03 + .04 * v["w"]
    assert abajo < 1560, f"la cámara deja ver el aviso de cookies: {caja} llega a y={abajo:.0f}"
    return v


t_exis, t_prot, t_a2a, t_deag, t_lo = T("existe otro protocolo").s, w("otro protocolo abierto", 1), T("a2a de agente").s, T("de agente a agente").s, T("lo empezó google").s
t5 = t_lo - .2
P.plano(t4, t5, lf, etiqueta="linuxfoundation.org · el comunicado (23 jun 2025)", fondo="#ffffff", corte="funde",
        cam=[F(lf, (L6[0], L6[1], 760, L7[3]), ancla=.8, margen=.03),            # «Communication Bet… AI Agents»: la cabecera no entra
             F(lf, (L6[0], L6[1], 700, L7[3]), ancla=.78, margen=.02, t=t4 + .1, dur=2.2),
             F(lf, L3, margen=.05, t=t_exis - .1, dur=1.1),                                            # «Agent2Agent Protocol»
             F(lf, A2A, margen=.08, t=t_a2a - .3, dur=.9),                                             # «Agent2Agent»
             F(lf, A2A, margen=.14, t=t_a2a + .7, dur=1.2),
             F(lf, (L7[0], L7[1], FIRMA[2], FIRMA[3]), ancla=.84, margen=.05, t=t_deag + .55, dur=.9)],   # la firma y la fecha
        # Cada resalte se encima .2 s con el siguiente: el velo de uno se va (.25 s) mientras el del otro llega (.2 s), y la página
        # blanca nunca queda sin velo entre los dos.
        resaltes=[(t4 + .02, t_exis + .2, aire(L7), .6),                                  # «AI Agents»: «para que dos agentes…»
                  (t_exis, t_a2a + .2, aire(L3), .6), (t_a2a, t_deag + .75, aire(A2A), .62),
                  (t_deag + .55, t5 + .1, aire(FIRMA, 12), .6)])
P.rotulo(t_a2a, t5 - .15, "A2A: de agente a agente.", "de agente a agente")

t_func = T("funciona con dos").s
t6 = t_func - .2
t_hoy, t_linux = T("y hoy lo lleva").s, w("la linux foundation", 1)
P.plano(t5, t6, lfg, etiqueta="linuxfoundation.org · «created by Google»", fondo="#ffffff",
        cam=[F(lfg, (G7[0], G7[1], G7[2], G8[3]), margen=.05), F(lfg, G8, margen=.04, t=t5 + .15, dur=.9),
             F(lfg, G8, margen=.08, t=t5 + 1.1, dur=1.0),
             F(lfg, (G2[0], G2[1], G3[2], G3[3]), margen=.05, libre=False, t=t_hoy - .05, dur=1.0),      # «June 23, 2025 – The Linux Foundation»
             F(lfg, (G2[0], G2[1], G3[2], G3[3]), margen=.1, libre=False, t=t_linux + .3, dur=1.2)],
        resaltes=[(t5 + .02, w("lo empezó google", 2) + .2, aire((G7[0], G7[1], G7[2], G8[3]), 8), .6),   # «…an open protocol created by Google…»
                  (w("lo empezó google", 2), t_hoy + .2, aire(GOOGLE, 8), .6),
                  (t_hoy, t_linux + .1, aire((G2[0], G2[1], G3[2], G3[3]), 8), .6),                     # «June 23, 2025 – The Linux Foundation»
                  (t_linux, t6 + .1, aire(LINUX, 8), .3), (t_linux + .12, t6 + .1, aire(FOUND, 8), .3)])
P.rotulo(t_lo, t_hoy - .25, "Lo empezó Google.", "Google")
P.rotulo(t_hoy + .1, t6 - .15, "Hoy lo lleva la Linux Foundation.", "Linux Foundation", chico=True)

# ================================================================== 6 · dos piezas: la primera, la tarjeta
t_prim, t_cada = T("la primera es la").s, T("cada agente publica").s
t7 = t_cada - .2
P.plano(t6, t7, corre, tmap=[(t6, PIDE)], etiqueta=CORRE,
        cam=[V(corre, f_tj, f_p + 3, 0, 52), V(corre, f_tj, f_p + 3, 0, 52, t=t6 + .2, dur=1.8, margen=.07),
             V(corre, f_tj, f_c2 + 1, 0, 51, t=t_prim - .25, dur=.9), V(corre, f_tj, f_lc, -.5, 27, t=w("es la tarjeta", 2) - .3, dur=.8, margen=.03)],
        resaltes=[(w("dos piezas"), t_prim - .1, corre.caja_de("LA TARJETA DEL OTRO AGENTE"), .25),
                  (w("dos piezas", 1), t_prim - .1, corre.caja(f_p, 0, f_p + 3, 52), .25),
                  (t_prim + .1, t7 - .1, corre.caja(f_tj, 0, f_c2 + 1, 51), .35),
                  (w("es la tarjeta", 2), t7 - .1, corre.caja_de("LA TARJETA DEL OTRO AGENTE"), .45)])
P.rotulo(t_func, t_prim - .25, "Dos piezas.", "Dos")
P.rotulo(t_prim, t7 - .2, "Primera: la tarjeta.", "la tarjeta")

# ================================================================== 7 · en una dirección conocida, quién es, su nombre y dos habilidades
# Un solo plano de la misma toma: se teclea la orden, la cámara se queda en la dirección y, con «quién es», sale la tarjeta.
a_or, e_or, f_or = tarj.orden("curl -s localhost:9999")
f_cu, c_dir = tarj.busca("/.well-known/agent-card.json")
_, c_lh = tarj.busca("localhost:9999")
C_JS = P.aparece(tarj, '"name": "La Canchita"')
assert abs(C_JS - e_or) < .01, "la tarjeta sale en el mismo cuadro que el Enter"
f_nm, c_nm = tarj.busca('"name": "La Canchita",')
f_ds, c_ds = tarj.busca('"description": "Agente de una cancha')
f_sks, _ = tarj.busca('"skills": [')
f_hd, c_hd = tarj.busca('"name": "Consultar disponibilidad",')
f_hp, c_hp = tarj.busca('"name": "Consultar precio",')
assert f_nm == f_cu + 3 and f_ds == f_nm + 1 and f_hd == f_sks + 3 and f_hp > f_hd, "la tarjeta, renglón por renglón"
NOM = len('"name": "La Canchita"')
DSC = tarj.caja_de('"description": "Agente de una cancha de futbol rápido')   # a 72 columnas la descripción se parte («qué h|oras»):
CD = 57                                                             # se encuadra hasta la columna 57, donde el texto aún se lee
t_dir, t_quien, t_sabe = T("en una dirección").s, T("quién es y qué").s, w("qué sabe hacer")
t_esta, t_nombre, t_ydos = T("esta es la de").s, T("su nombre").s, T("y dos habilidades").s
t_cd, t_cp, t_seg = T("consultar disponibilidad").s, T("y consultar precio").s, T("la segunda son").s
t8 = t_quien - .2
t10 = t_seg - .25
P.plano(t7, t10, tarj, tmap=[(t7, a_or - .05), (t7 + .05, a_or), (t7 + 1.2, e_or - .02)] + esc(t_quien - .05, C_JS),   # el Enter, con «quién es»
        teclas=tarj.teclas("curl -s localhost:9999"), etiqueta="terminal · curl …/.well-known/agent-card.json",
        cam=[V(tarj, f_cu, f_cu, 0, 36, margen=.05), V(tarj, f_cu, f_cu, 10, 58, t=t7 + .45, dur=.8),
             V(tarj, f_cu, f_cu, c_lh - .5, c_dir + 28.5, t=t7 + 1.2, dur=.8),                          # «localhost:9999/.well-known/agent-card.json»
             V(tarj, f_cu, f_cu, c_dir - 1, c_dir + 29, t=t_dir + .1, dur=.9, margen=.05),
             V(tarj, f_cu, f_cu + 1, c_dir - 3, c_dir + 30, t=t8 - 1.0, dur=1.0, margen=.05),
             V(tarj, f_nm, f_nm, c_nm - 1, c_nm + NOM + 1, t=t_quien - .2, dur=.8, margen=.06),          # sale la tarjeta: «"name": "La Canchita"»
             V(tarj, f_nm, f_ds + 1, c_ds - 1, CD, t=t_sabe - .3, dur=.8, margen=.03),                              # «"description": "Agente de una cancha…»
             V(tarj, f_nm - 1, f_ds + 1, 0, CD, t=t_esta - .3, dur=.9, margen=.04),                     # la tarjeta de la cancha
             V(tarj, f_nm, f_nm, c_nm - 1, c_nm + NOM + 1, t=t_nombre - .3, dur=.8, margen=.08),         # «su nombre»
             V(tarj, f_sks, f_hd, 0, 48, t=t_ydos - .3, dur=.9),
             V(tarj, f_hd - 1, f_hd, 10, 48, t=t_cd - .4, dur=.8), V(tarj, f_hd, f_hd, 10, 48, t=t_cd + .5, dur=1.0, margen=.06),
             V(tarj, f_hp - 1, f_hp, 10, 48, t=t_cp - .1, dur=.8), V(tarj, f_hp - 2, f_hp, 6, 48, t=t_cp + .7, dur=1.1)],
        resaltes=[(w("dirección conocida", 0), t_quien - .1, tarj.caja_de("/.well-known/agent-card.json"), .45),
                  (t_quien + .05, t_sabe - .1, tarj.caja(f_nm, c_nm, f_nm, c_nm + NOM), .4),
                  (t_sabe, t_esta - .1, DSC, .35),
                  (t_nombre, t_ydos - .1, tarj.caja(f_nm, c_nm, f_nm, c_nm + NOM), .5),
                  (w("dos habilidades"), t_cd - .1, tarj.caja_de('"skills": ['), .4),
                  (t_cd, t_cp - .05, tarj.caja(f_hd, c_hd, f_hd, c_hd + 34), .45),
                  (w("y consultar precio", 1), t10 - .1, tarj.caja(f_hp, c_hp, f_hp, c_hp + 26), .45)])
P.rotulo(t_dir, t8 - .2, "En una dirección conocida.", "dirección conocida")
P.rotulo(t_quien, t_esta - .25, "Quién es y qué sabe hacer.", "qué sabe hacer")
P.rotulo(t_nombre, t10 - .15, "Su nombre, y dos habilidades.", "dos habilidades")

# ================================================================== 10 · la segunda: los mensajes (con palabras)
t_capi, t_lees, t_tienen, t_yel = T("capi no llama").s, T("le escribe con").s, T("tienen cancha el").s, T("y el otro agente").s
t11 = t_yel - .2
P.plano(t10, t11, corre, tmap=[(t10, PIDE)], etiqueta=CORRE,
        cam=[V(corre, f_q, f_p + 3, 0, 52), V(corre, f_p, f_p + 3, 0, 52, t=t10 + .2, dur=1.0),
             V(corre, f_p, f_p, c_pr - 1, c_pr + 33, t=w("son los mensajes", 2) - .3, dur=.8),          # «pregunta_a_la_cancha {'mensaje':»
             V(corre, f_p, f_p, c_pr + 19, 52, t=w("con parámetros exactos") - .3, dur=.8, margen=.06),   # «{'mensaje': 'Hola,»
             V(corre, f_p, f_p + 3, 0, 52, t=t_lees - .2, dur=.9),
             V(corre, f_m1, f_m1, 0, 52, t=t_tienen - .3, dur=.7),
             V(corre, f_m1, f_m1, 22, 52, t=w("tienen cancha el", 3) - .3, dur=.7, margen=.05)],             # «para el jueves a las 8 de la»
        resaltes=[(w("son los mensajes", 2), w("con parámetros exactos") - .05, corre.caja_de("{'mensaje':"), .45),
                  (w("con parámetros exactos"), t_lees - .1, corre.caja_de("'mensaje'"), .5),
                  (t_lees + .2, t_tienen - .1, corre.caja(f_p + 1, 0, f_p + 3, 52), .35),
                  (t_tienen, w("tienen cancha el", 3) - .05, corre.caja_de("¿tienen disponibilidad para el jueves a las 8 de la"), .4),
                  (w("tienen cancha el", 3), t11 + .1, corre.caja_de("jueves a las 8", desde=f_m1), .5)])
P.rotulo(t10 + .25, t_capi - .25, "Segunda: los mensajes.", "los mensajes")
P.rotulo(t_capi, t_lees - .25, "No una función con parámetros exactos.", "parámetros exactos", chico=True)
P.rotulo(t_lees, t11 - .2, "Le escribe, con palabras.", "con palabras")

# ================================================================== 11 · el otro agente contesta como él decide
t_contesta, t_ocho, t_ocup, t_siete, t_nueve, t_600, t_capi2 = (w("el otro agente contesta", 3), w("a las ocho está", 2), w("está ocupada", 1),
                                                                 T("siete").s, T("nueve").s, T("seiscientos pesos").s, T("capi lo lee").s)
t12 = t_capi2 - .2
_, c_20 = corre.busca("20:00")
P.plano(t11, t12, corre, tmap=[(t11, PIDE)] + esc(t_contesta, c_rec), etiqueta=CORRE,
        cam=[V(corre, f_p, f_p + 3, 0, 52), V(corre, f_p, f_r + 2, 0, 52, t=t_contesta - .35, dur=.8),
             V(corre, f_r, f_r + 2, 0, 53, t=t_contesta + .6, dur=.9),
             V(corre, f_r, f_r + 1, -.5, 36, t=t_ocho - .4, dur=.8, margen=.05),                                    # «A las 20:00 (las 8 de la noche) está» / «ocupado»
             V(corre, f_r + 1, f_r + 1, 14, 52, t=t_siete - .45, dur=.8),                             # «tenemos libres a las 19:00 y 21:00.»
             V(corre, f_r + 2, f_r + 2, -1, 30, t=t_600 - .35, dur=.8, margen=.06),                   # «hora cuesta 600 pesos.»
             V(corre, f_r, f_r + 2, 0, 53, t=t_600 + 1.0, dur=1.2)],
        resaltes=[(t_contesta + .05, t_ocho - .1, corre.caja(f_r, 2, f_r + 2, 53), .3),
                  (t_ocho, t_siete - .1, corre.caja_de("20:00"), .3), (t_ocup, t_siete - .1, corre.caja_de("ocupado"), .3),
                  (t_siete, t_600 - .1, corre.caja_de("19:00"), .3), (t_nueve, t_600 - .1, corre.caja_de("21:00"), .3),
                  (t_600, t12 + .1, corre.caja_de("600 pesos"), .5)])
P.rotulo(t_yel, t_ocho - .3, "Contesta como él decide.", "como él decide")
P.rotulo(t_600, t12 - .15, "600 pesos la hora.", "600 pesos")
P.acento(t_ocup, "rechazo")
P.acento(t_600, "dato")

# ================================================================== 12 · Capi lo lee y le propone al grupo las dos horas
t_prop, t_dos, t_enque = T("y le propone").s, T("las dos horas").s, T("en qué se distingue").s
t13 = t_enque - .2
_, c_7 = corre.busca("7 o a las 9")
P.plano(t12, t13, corre, tmap=[(t12, c_rec + .02)] + esc(t_prop, c_fin), etiqueta=CORRE,
        cam=[V(corre, f_r, f_r + 2, 0, 53), V(corre, f_r, f_cual, 0, 53, t=t_prop - .35, dur=.8),
             V(corre, f_a, f_cual, 0, 53, t=t_prop + .45, dur=.8),
             V(corre, f_a + 1, f_a + 1, -1, 25, t=t_dos - .35, dur=.8, margen=.06)],                   # «7 o a las 9 de la noche,»
        resaltes=[(t12 + .05, t_prop - .1, corre.caja(f_r, 2, f_r + 2, 53), .3),
                  (t_prop + .05, t_dos - .1, corre.caja(f_a, 0, f_cual, 53), .35),
                  (t_dos, t13 + .1, corre.caja(f_a + 1, c_7, f_a + 1, c_7 + 11), .5)])
P.rotulo(t_capi2, t13 - .15, "Le propone al grupo las dos horas.", "las dos horas", chico=True)
P.acento(w("las dos horas", 1), "ok")

# ================================================================== 13 · MCP: tu agente manda (la corrida de la clase 16)
f_mo, _ = mcp.busca("» Arma los equipos del jueves.")
f_ma, _ = mcp.busca("pide   → arma_equipos {'jugadores':")
f_mr, _ = mcp.busca("recibe ← Equipo 1:")
assert mcp._pantalla()[f_ma + 2].rstrip().endswith("'equipos': 2}") and f_mr == f_ma + 3, "parámetros exactos, y la herramienta obedece"
t_conmcp, t_usa, t_manda, t_obed, t_cona2a = T("con mcp tu").s, T("tu agente usa").s, T("él manda").s, w("la herramienta obedece", 2), T("con a2a tu").s
t14 = t_cona2a - .2
P.plano(t13, t14, mcp, tmap=[(t13, mcp.dur)], etiqueta=MCP,
        cam=[V(mcp, f_mo, f_mo, -.5, 31, margen=.05), V(mcp, f_mo, f_mo + 1, -.5, 31, t=t13 + .1, dur=1.0, margen=.05),   # «» Arma los equipos del jueves.»
             V(mcp, f_mo, f_mr + 1, 0, 52, t=w("se distingue de mcp", 2) - .2, dur=1.0),
             V(mcp, f_ma, f_ma, 0, 30, t=t_usa - .3, dur=.8, margen=.05),                             # «  pide   → arma_equipos»
             V(mcp, f_ma, f_ma + 2, 0, 50, t=t_manda - .3, dur=.8),
             V(mcp, f_mr, f_mr + 1, 0, 52, t=t_obed - .4, dur=.8)],
        resaltes=[(t13 + .3, t_conmcp - .1, mcp.caja_de("» Arma los equipos del jueves."), .3),
                  (t_conmcp, t_manda - .1, mcp.caja_de("pide   → arma_equipos"), .45),
                  (t_manda, t_obed - .1, mcp.caja(f_ma, 0, f_ma + 2, 50), .35),
                  (t_obed, t14 + .1, mcp.caja(f_mr, 2, f_mr + 1, 51), .35)])
P.rotulo(t_conmcp, t14 - .2, "MCP: tu agente manda.", "tu agente manda")

# ================================================================== 14 · A2A: el otro decide (la herramienta de Capi: un solo parámetro)
a_c1, e_c1, f_c1x = cod.orden("ver lecciones/17_a2a.py")
f_def, c_def = cod.busca("def pregunta_a_la_cancha(mensaje: str) -> str:")
f_doc, c_doc = cod.busca("Le escribe al agente de La Canchita, que lleva la")
f_ret, c_ret = cod.busca("return asyncio.run(manda(mensaje))")
_, c_men = cod.busca("mensaje: str")
_, c_str = cod.busca("-> str:")
t_pide, t_otro, t_resuel, t_decide, t_fij = w("le pide algo", 1), w("a otro agente", 1, desde=170), T("que resuelve a").s, T("y decide qué").s, T("fíjate").s
t15 = t_fij - .2
AH = ancho(cod, f_def - 1, f_ret)
P.plano(t14, t15, cod, tmap=[(t14, f_c1x + .05)], etiqueta="terminal · lecciones/17_a2a.py",
        cam=[V(cod, f_def - 1, f_ret, 5, AH), V(cod, f_def, f_def, 5, c_str + 7, t=t14 + .2, dur=.9, margen=.05),
             V(cod, f_def, f_def, c_men - 8, c_str + 8, t=t_pide - .35, dur=.8, margen=.06),        # «(mensaje: str) -> str:»
             V(cod, f_doc, f_doc, c_doc - 4, c_doc + 37, t=t_otro - .3, dur=.8, margen=.05),               # «"""Le escribe al agente de La Canchita»
             V(cod, f_def, f_ret, 5, AH, t=t_decide - .35, dur=.9),
             V(cod, f_ret, f_ret, 5, c_ret + 35, t=t_decide + .6, dur=1.0, margen=.06)],
        resaltes=[(w("con a2a tu"), t_pide - .1, cod.caja(f_def, c_def, f_def, c_def + 24), .4),
                  (t_pide, t_otro - .1, cod.caja_de("mensaje: str"), .5),
                  (t_otro, t_decide - .1, cod.caja(f_doc, c_doc - 3, f_doc, c_doc + 35), .4),
                  (t_decide, t_decide + .7, cod.caja_de("-> str"), .45),
                  (t_decide + .7, t15 + .1, cod.caja(f_ret, c_ret, f_ret, c_ret + 34), .45)])
P.rotulo(t_pide, t_resuel - .25, "Un solo parámetro: un mensaje.", "un mensaje")
P.rotulo(t_resuel, t15 - .15, "A2A: el otro decide.", "el otro decide")

# ================================================================== 15 · la agenda dice quién apartó cada hora. Eso nunca salió.
a_cat, e_cat, f_cat = agenda.orden("cat datos/agenda_cancha.json")
a_ver, e_ver, f_ver = agenda.orden("ver capi/cancha_a2a.py 37 48")
f_j1, _ = agenda.busca('{"cancha": "La Canchita", "precio_hora": 600,')
f_esc, c_esc = agenda.busca('"ocupada (Escuelita infantil)"')
f_vet, c_vet = agenda.busca('"20:00": "ocupada (Liga de veteranos)",')
f_vc, _ = agenda.busca("agentes $ ver capi/cancha_a2a.py 37 48")
f_ni, c_ni = agenda.busca("Y quién apartó cada hora ni siquiera le llega.")
f_lib, _ = agenda.busca("libres = [h for h, estado in horas.items()")
assert (f_esc, f_vet) == (f_j1 + 1, f_j1 + 3) and f_ni == f_vc + 4 and f_lib == f_ni + 3, "a 76 columnas ningún renglón se parte"
t_agenda, t_dice, t_cada, t_eso, t_mcp = T("la agenda de la").s, T("dice quién apartó").s, T("cada hora").s, T("eso nunca salió").s, T("mcp es para").s
t16 = w("cada hora", 1, fin=True) + .08                             # la segunda orden se teclea en la pausa, antes de «Eso»
t17 = t_mcp - .2
P.plano(t15, t16, agenda, tmap=[(t15, a_cat - .05), (t15 + .05, a_cat), (t15 + 1.1, e_cat), (t15 + 1.16, f_cat - .2)],
        teclas=agenda.teclas("cat datos/agenda_cancha.json"), etiqueta="terminal · cat datos/agenda_cancha.json",
        cam=[V(agenda, 0, 0, 0, 38, margen=.06), V(agenda, f_j1, f_j1 + 4, 0, 52, t=t15 + 1.0, dur=.8),
             V(agenda, f_j1, f_j1 + 4, 0, 52, t=t_agenda, dur=1.3, margen=.07),
             V(agenda, f_esc, f_vet, c_vet - 1, 52, t=t_dice - .3, dur=.8),                            # «"18:00": "ocupada (Escuelita infantil)"…»
             V(agenda, f_vet, f_vet, c_vet - 1, c_vet + 40, t=w("quién apartó", 1) + .1, dur=.8, margen=.05)],
        resaltes=[(t_agenda, t_dice - .1, agenda.caja(f_j1, 0, f_j1, 25), .35),
                  (w("dice quién apartó", 1), t16 + .1, agenda.caja(f_esc, c_esc, f_esc, c_esc + 30), .3),
                  (w("dice quién apartó", 2), t16 + .1, agenda.caja(f_vet, c_vet, f_vet, c_vet + 38), .3)])
P.plano(t16, t17, agenda, tmap=[(t16, a_ver - .05), (t16 + .05, a_ver), (t16 + .75, e_ver), (t16 + .8, f_ver)],
        teclas=agenda.teclas("ver capi/cancha_a2a.py 37 48"), etiqueta="terminal · capi/cancha_a2a.py · def agenda()",
        cam=[V(agenda, f_vc, f_vc, 0, 38, margen=.06), V(agenda, f_vc + 1, f_ni, 5, ancho(agenda, f_vc + 1, f_ni), t=t16 + .75, dur=.5),
             V(agenda, f_ni, f_ni, 8, c_ni + 47, t=t_eso - .05, dur=.8, margen=.05),
             V(agenda, f_ni, f_lib + 2, 5, c_ni + 48, t=w("nunca salió", 1, fin=True) + .1, dur=1.0)],
        resaltes=[(t_eso, t17 + .1, agenda.caja(f_ni, c_ni, f_ni, c_ni + 46), .45)])
P.rotulo(t_dice, t16 - .2, "Dice quién apartó cada hora.", "quién apartó")
P.rotulo(t_eso, t17 - .15, "Eso nunca salió.", "nunca salió")
P.acento(w("nunca salió", 1), "ok")

# ================================================================== 16 · MCP: herramientas · A2A: otros agentes (el cierre, en la tarjeta)
f_ofr, _ = mcp.busca("LO QUE OFRECE EL SERVIDOR")
t_herr, t_a2a2, t_otros = T("darle herramientas").s + .2, T("a2a es para").s, T("otros agentes").s
t18 = t_a2a2 - .2
P.plano(t17, t18, mcp, tmap=[(t17, mcp.dur)], etiqueta=MCP,
        cam=[V(mcp, f_ofr, f_ofr, -.5, 27, margen=.05), V(mcp, f_ofr, f_ofr + 4, 0, 51, t=t17 + .3, dur=1.2, margen=.05),
             V(mcp, f_ofr + 1, f_ofr + 3, 0, 52, t=t_herr - .3, dur=.8)],
        resaltes=[(t_mcp + .05, t_herr - .1, mcp.caja_de("LO QUE OFRECE EL SERVIDOR"), .4),
                  (t_herr, t18 + .1, mcp.caja_de("- quienes_van:"), .3), (t_herr + .15, t18 + .1, mcp.caja_de("- arma_equipos:"), .3)])
P.rotulo(t_mcp, t18 - .15, "MCP: herramientas.", "herramientas")
P.plano(t18, P.dur, tarj, tmap=[(t18, C_JS + .03)], etiqueta="terminal · la tarjeta que sirve La Canchita",
        cam=[V(tarj, f_nm - 1, f_ds + 1, 0, CD, margen=.03), V(tarj, f_nm - 1, f_ds + 1, 0, CD, t=t18 + .2, dur=1.2, margen=.05),
             V(tarj, f_nm, f_nm, c_nm - 1, c_nm + NOM + 1, t=t_otros - .3, dur=.9, margen=.06),
             V(tarj, f_nm, f_nm, c_nm - 1.5, c_nm + NOM + 1.5, t=t_otros + .9, dur=2.0, margen=.09)],
        resaltes=[(t_a2a2 + .1, t_otros - .1, (DSC[0], tarj.caja(f_nm, 0, f_nm, 1)[1], DSC[2], DSC[3]), .35),   # su nombre y lo que es
                  (t_otros, P.dur - .9, tarj.caja(f_nm, c_nm, f_nm, c_nm + NOM), .45)])
P.rotulo(t_a2a2, P.dur - 1.2, "A2A: otros agentes.", "otros agentes")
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
        if not (p["t0"] - .01 <= r["t0"] < r["t1"] <= p["t1"] + .35):
            print(f"  AVISO resalte fuera de su plano: {r['t0']} a {r['t1']} (plano {p['t0']} a {p['t1']})")
    vivos = sorted(p["resaltes"], key=lambda r: r["t0"])
    for i, r in enumerate(vivos):
        if sum(1 for o in vivos if o["t0"] < r["t0"] + .01 and o["t1"] > r["t0"] + .01) > 2:
            print(f"  AVISO más de dos resaltes a la vez en {r['t0']}")
    cambios = sorted({p["t0"], p["t1"]} | {c["t"] for c in p["cam"]} | {r["t0"] for r in p["resaltes"]} | {a for a, _b in p["tmap"]})
    for a, b in zip(cambios, cambios[1:]):
        if b - a > 4:
            print(f"  AVISO más de 4 s sin clave ni resalte: {a:.2f} a {b:.2f} ({p['src']})")
