"""a16 · MCP: la herramienta vive en otro programa, y Capi la usa igual.

Capturas reales: la corrida de `lecciones/16_mcp.py` (lo que ofrece el servidor y la plática), el código del servidor
(`capi/servidor_mcp.py`, renglones 10 a 27) y del cliente (`lecciones/16_mcp.py`, 13 a 21), el anuncio de Anthropic y la
página «What is MCP?» de modelcontextprotocol.io. Un solo dibujo, el `ciclo`: Capi pide y otro programa ejecuta.

    PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a16_mcp/escena.py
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

P = Clase(AQUI, "a16", 16, "MCP")
T = P.T


def por_renglones(origen, destino, marcas, hueco=.05):
    """La corrida imprime varios renglones en el mismo milisegundo y el reproductor los junta en un solo cuadro. Esta copia
    no cambia ni una letra de la salida: solo la parte donde empieza cada renglón de `marcas` y separa esos trozos `hueco`
    segundos, para que el `tmap` traiga cada uno cuando la voz lo nombra (mismo recurso que en a02, a14 y a15)."""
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


# ---- medir las fotos de las páginas: renglones y palabras salen de la tinta de la propia imagen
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


aire = lambda c, d=8: (c[0] - d, c[1] - d, c[2] + d, c[3] + d)

MARCAS = ("LO QUE OFRECE", "- quienes_van", "- arma_equipos", "» Arma", "  pide", "  recibe", "Ya quedaron")
corre = P.term("corre", por_renglones(AQUI / "cast/02_corre.cast", AQUI / "_corre_renglones.cast", MARCAS))
# El código se grabó en 64 columnas y ahí sus renglones largos se partían («…de esta s/emana."""», «… ->/ str:»): se abre
# en 76, donde cada renglón cabe entero (el más largo, el docstring de quienes_van, mide 73).
cod = P.term("codigo", AQUI / "cast/01_codigo.cast", cols=76)
anth = P.imagen("anthropic", AQUI / "web/anthropic_mcp.png")
mcp = P.imagen("mcpio", AQUI / "web/mcp_que_es.png")
CORRE, SERV, CLI = ("terminal · python lecciones/16_mcp.py", "terminal · capi/servidor_mcp.py (renglones 10 a 27)",
                    "terminal · lecciones/16_mcp.py (renglones 13 a 21)")


def r3(x):
    return round(x, 3)


def w(frase, k=0, fin=False):
    """Segundo en que empieza (o termina) la palabra k de esa frase del guion."""
    return T.W[T(frase).i + k]["e" if fin else "s"]


def V(f0, f1, c0=0, c1=52, **k):
    """La corrida (54 columnas; su renglón más largo mide 51), centrada en la ventana."""
    return corre.vista(f0, f1, c0, c1, libre=True, **{"margen": .04, **k})


def K(f0, f1, c0, c1, **k):
    """El código (servidor y cliente en la misma terminal)."""
    return cod.vista(f0, f1, c0, c1, libre=True, **{"margen": .03, **k})


ap = lambda txt, n=0: P.aparece(corre, txt, n)
esc = lambda tv, tc: [(tv - .04, tc - .015), (tv, tc + .015)]       # ese renglón aparece en el instante tv

# ------------------------------------------------------------------ los renglones de la corrida, por su texto
PC = [l.rstrip() for l in corre._pantalla()]
f_lo, _ = corre.busca("LO QUE OFRECE EL SERVIDOR")
f_qv, _ = corre.busca("- quienes_van: Quiénes confirmaron que van a la")
f_ae, _ = corre.busca("- arma_equipos: Reparte a los jugadores al azar en")
f_pq, _ = corre.busca("  pide   → quienes_van {}")
f_rv, _ = corre.busca("  recibe ← Van 10:")
f_pa, _ = corre.busca("  pide   → arma_equipos {'jugadores':")
f_re, _ = corre.busca("  recibe ← Equipo 1:")
f_ya, _ = corre.busca("Ya quedaron los equipos para el jueves.")
f_nos, _ = corre.busca("Nos vemos allá a las 8 en punto.")
assert (f_lo, f_qv, f_ae, f_pq, f_rv, f_pa, f_re, f_ya) == (1, 2, 4, 8, 9, 11, 14, 16), PC
assert PC[3] == "cascarita de esta semana." and PC[5] == "equipos parejos." and PC[13].endswith("'equipos': 2}") and PC[15].startswith("Equipo 2:")
assert max(len(l) for l in PC) <= 52
c_lo, c_q, c_a, c_arma = ap("LO QUE OFRECE"), ap("- quienes_van"), ap("- arma_equipos"), ap("» Arma")
assert c_q - c_lo > .04 and c_a - c_q > .04 and c_arma - c_a > .3
LISTA = c_a + .02                                                   # lo que ofrece el servidor, ya impreso, y nada más

# ------------------------------------------------------------------ los renglones del código, por su texto
a1, e1, fin1 = cod.orden("ver capi/servidor_mcp.py 10 27")
a2, e2, fin2 = cod.orden("ver lecciones/16_mcp.py 13 21")
PS = [l.rstrip() for l in cod._pantalla()]
f_fmcp, c_fmcp = cod.busca('servidor = FastMCP("cascarita", log_level="ERROR")')
f_t1, c_t1 = cod.busca("@servidor.tool()")
f_d1, c_d1 = cod.busca("def quienes_van() -> str:")
f_doc1, _ = cod.busca('"""Quiénes confirmaron que van a la cascarita de esta semana."""')
f_t2, c_t2 = cod.busca("@servidor.tool()", n=1)
f_d2, c_d2 = cod.busca("def arma_equipos(jugadores: list[str], equipos: int = 2) -> str:")
f_doc2, c_doc2 = cod.busca('"""Reparte a los jugadores al azar en equipos parejos."""')
f_run, c_run = cod.busca("servidor.run()")
f_o2, _ = cod.busca("agentes $ ver lecciones/16_mcp.py 13 21")
f_srv, c_srv = cod.busca('SERVIDORES = {"cascarita": {')
f_cmd, c_cmd = cod.busca('"command": sys.executable,')
f_arg, c_arg = cod.busca('"args": [str(RAIZ / "capi" / "servidor_mcp.py")]}}')
f_cli, c_cli = cod.busca("cliente = MultiServerMCPClient(SERVIDORES)")
f_get, c_get = cod.busca("herramientas = await cliente.get_tools()   # se descubren")
assert (f_fmcp, f_t1, f_d1, f_doc1, f_t2, f_d2, f_doc2, f_run, f_o2) == (1, 4, 5, 6, 10, 11, 12, 18, 19), PS
assert (f_srv, f_cmd, f_arg, f_cli, f_get) == (20, 22, 23, 27, 28), PS
assert PS[1].startswith(" 10 ") and PS[18].startswith(" 27 ") and max(len(l) for l in PS) == 73, "18 renglones (10 a 27), sin partir"
NUMS = cod.caja(f_fmcp, 0, f_run, 3)                                # la columna de los números de renglón: 10 … 27
NOMBRE = cod.caja_de("arma_equipos", n=0, desde=f_d2)
PARAM = cod.caja_de("jugadores: list[str], equipos: int = 2")
DOC2 = cod.caja(f_doc2, c_doc2, f_doc2, len(PS[f_doc2]))
FAST = cod.caja_de("FastMCP")
SRVPY = cod.caja_de("servidor_mcp.py", desde=f_arg)
CMDARG = cod.caja(f_cmd, c_cmd, f_arg, len(PS[f_arg]))
GET = cod.caja_de("await cliente.get_tools()")
GETC = cod.caja_de("await cliente.get_tools()   # se descubren")
FIN_SERV = cod.caja(f_fmcp, 0, f_run, 74)

# ------------------------------------------------------------------ las páginas: sus cajas, de su tinta
JA = json.loads((AQUI / "web/anthropic_mcp.json").read_text(encoding="utf-8"))
assert JA["url"] == "https://www.anthropic.com/news/model-context-protocol" and '"datePublished":"2024-11-25' in JA["texto"]
ta = np.asarray(Image.open(AQUI / "web/anthropic_mcp.png").convert("L")) < 150
TIT1, TIT2, FILA = renglones(ta, 200, 600)                          # «Introducing the Model» «Context Protocol» «Published  Nov 25, 2024»
assert len(palabras(ta, TIT1)) == 3 and len(palabras(ta, TIT2)) == 2 and len(palabras(ta, FILA)) == 4, "renglones de anthropic_mcp.png"
TITULO = aire((min(TIT1[0], TIT2[0]), TIT1[1], max(TIT1[2], TIT2[2]), TIT2[3]), 10)
FECHA = aire(FILA, 9)                                               # «Published · Nov 25, 2024», el renglón entero
JM = json.loads((AQUI / "web/mcp_que_es.json").read_text(encoding="utf-8"))
assert "open-source standard for connecting AI applications to external systems" in JM["texto"]
assert "Think of MCP like a USB-C port for AI applications" in JM["texto"]
L1, L2 = [(l["x"], l["y"], l["x"] + l["w"], l["y"] + l["h"]) for l in JM["lineas"]]      # ya vienen en píxeles de la foto
tm = np.asarray(Image.open(AQUI / "web/mcp_que_es.png").convert("L")) < 150
USB_R = renglones(tm, 1080, 1140)[0]                                # «Think of MCP like a USB-C port for AI applications. Just as USB-C»
pu = palabras(tm, USB_R)
assert len(pu) == 13, pu
USB = aire((pu[0][0], USB_R[1], pu[6][1], USB_R[3]), 9)              # «Think of MCP like a USB-C port»
FRASE = aire((L2[0], L1[1], L1[2], L2[3]), 6)                        # la definición: «…open-source standard for / connecting … systems.»

# ================================================================== 1 · la corrida ya impresa: Capi usó una herramienta que no es suya
t_vive, t_ycapi, t_usa, t_hasta, t_cada, t_eso, t_si, t_ysi, t_mcp = (
    T("vive en otro").s, T("y capi la").s, w("y capi la usa", 3), T("hasta ahora cada").s, T("cada herramienta era").s, T("eso tiene un").s,
    T("si otro agente").s, T("y si está").s, T("mcp resuelve eso").s)
t1 = t_mcp - .45
P.plano(0, t1, corre, tmap=[(0, corre.dur)], etiqueta=CORRE,
        cam=[V(f_pa, f_pa, -.3, 23.4, ancla=.26, margen=.03),                 # «pide → arma_equipos», llenando el ancho
             V(7, f_re + 1, 0, 52, t=.1, dur=1.2, ancla=.3),                   # se abre: la petición, lo que pidió y lo que recibió
             V(f_pq, f_pa + 1, -.3, 37, t=1.45, dur=1.5, ancla=.3),            # y se acerca a lo que pidió
             V(f_lo, f_ae, -.3, 36, t=t_vive - .3, dur=.9),                    # vive en otro programa: lo ofrece EL SERVIDOR
             V(f_re - 1, f_re + 1, 0, 52, t=t_ycapi - .3, dur=.9),             # y Capi la usa: «recibe ← Equipo 1: …»
             V(f_pq, f_pa, -.3, 37, t=t_hasta - .2, dur=1.1),                  # las dos herramientas que pidió
             V(f_pq, f_pa, -.3, 31, t=t_hasta + 2.1, dur=2.8),
             V(7, f_ya, 0, 52, t=t_eso - .2, dur=1.2),
             V(f_pa, f_pa + 2, -.3, 48.5, t=t_si - .25, dur=1.0),              # si otro agente la quiere: «arma_equipos {…}»
             V(f_pq, f_re + 1, 0, 52, t=t_ysi - .2, dur=3.0)],
        resaltes=[(.0, t_vive - .15, corre.caja_de("arma_equipos", desde=f_pa), .35),
                  (t_vive + .05, t_ycapi - .1, corre.caja_de("LO QUE OFRECE EL SERVIDOR"), .4),
                  (t_ycapi + .15, t_hasta - .1, corre.caja(f_re, 2, f_re + 1, 51), .4),
                  (t_cada, t_eso - .1, corre.caja_de("quienes_van", desde=f_pq), .2),
                  (t_cada + .12, t_eso - .1, corre.caja_de("arma_equipos", desde=f_pa), .2),
                  (t_si, t_ysi - .15, corre.caja(f_pa, 2, f_pa + 2, 48), .35)])
pal = lambda i, ac=0: [round(T.W[i]["s"], 3), T.W[i]["w"], ac]
P.grafico(0, t_vive - .05, "titular", y=1096, tam=104, velo=500,
          lineas=[[pal(0), pal(1)], [pal(2, 1), pal(3), pal(4), pal(5)], [pal(6), pal(7), pal(8)]])
P.rotulo(t_vive, t_ycapi - .25, "Vive en otro programa.", "otro programa")
P.rotulo(t_ycapi, t_hasta - .3, "Y Capi la usa igual.", "igual")
P.rotulo(t_cada, t_si - .25, "Una función dentro del mismo programa.", "dentro", chico=True)
P.rotulo(t_si, t_ysi - .25, "Otro agente: copiarla.", "copiarla")
P.rotulo(t_ysi, t1 - .1, "Otro lenguaje: reescribirla.", "reescribirla")
P.acento(t_usa, "ok")

# ================================================================== 2 · el protocolo: el anuncio de Anthropic
t_proto, t_quepub, t_publ, t_unen = T("es un protocolo").s, T("que publicó anthropic").s, T("publicó anthropic").s, T("un enchufe estándar").s
t2 = t_unen - .4
A = lambda x0, y0, x1, y1, **k: anth.vista(caja=(x0, y0, x1, y1), **{"margen": .03, **k})
P.plano(t1, t2, anth, etiqueta="anthropic.com · el anuncio de MCP (25 nov 2024)", fondo="#faf9f5", corte="funde",
        # Página clara: nunca entera. Entra en el título y baja a la fecha; el velo no se levanta.
        cam=[A(TITULO[0] - 10, TITULO[1] - 14, TITULO[2] + 10, TITULO[3] + 14),
             A(TITULO[0] - 30, TITULO[1] - 30, TITULO[2] + 40, TITULO[3] + 30, t=t1 + .1, dur=1.6),
             A(FILA[0] - 10, TITULO[1] - 20, FILA[2] + 20, FILA[3] + 20, t=t_proto - .1, dur=1.2, libre=True),
             A(FILA[0] - 14, FILA[1] - 40, FILA[2] + 14, FILA[3] + 40, t=t_quepub - .25, dur=.9, libre=True),
             A(FILA[0] - 10, FILA[1] - 110, FILA[2] + 10, FILA[3] + 20, t=t_publ + .55, dur=1.2, libre=True)],
        resaltes=[(t1 + .15, t_quepub - .05, TITULO, .6), (t_publ - .1, t2 + .25, FECHA, .6)])
P.rotulo(t_proto, t2 - .1, "Un protocolo abierto, de Anthropic.", "abierto", chico=True)

# ================================================================== 3 · «un enchufe estándar»: la página de MCP
t_estd, t_entre, t_de = w("un enchufe estándar", 2), T("entre agentes y").s, T("de un lado").s
t3 = t_de - .35
M = lambda x0, y0, x1, y1, **k: mcp.vista(caja=(x0, y0, x1, y1), libre=True, **{"margen": .02, **k})
P.plano(t2, t3, mcp, etiqueta="modelcontextprotocol.io · «What is MCP?»", fondo="#ffffff", corte="funde",
        cam=[M(L1[0] - 12, L1[1] - 6, L1[2] + 12, L1[3] + 6),                           # «open-source standard for»
             M(FRASE[0] - 4, FRASE[1] - 10, FRASE[2] + 4, FRASE[3] + 10, t=t2 + .2, dur=.75),
             M(FRASE[0] - 4, FRASE[1] - 30, FRASE[2] + 4, FRASE[3] + 30, t=t2 + 1.0, dur=1.2),
             M(USB[0] - 10, USB[1] - 14, USB[2] + 10, USB[3] + 14, t=t_entre + .1, dur=.8),   # «Think of MCP like a USB-C port»
             M(USB[0] - 14, USB[1] - 40, USB[2] + 90, USB[3] + 40, t=t_entre + .95, dur=1.1)],
        resaltes=[(t2 + .1, t_entre + .3, FRASE, .6), (t_entre + .15, t3 + .25, USB, .6)])
P.rotulo(t_unen, t3 - .1, "Un enchufe estándar.", "enchufe")

# ================================================================== 4 · de un lado, el servidor; del otro, el cliente
t_serv, t_este, t_18, t_dos, t_una, t_lin, t_pub = (w("un servidor", 1), T("este mide dieciocho").s, T("dieciocho renglones").s,
                                                   T("dos funciones normales").s, T("y una línea").s, T("una línea que").s, w("las publica", 1))
t_del, t_cli, t_acapi, t_donde, t_yal, t_preg, t_ofre, t_elserv = (T("del otro un").s, T("un cliente").s, T("a capi solo").s, T("dónde está el").s,
                                                                   T("y al conectarse").s, T("pregunta qué ofreces").s, T("qué ofreces").s,
                                                                   T("el servidor contesta").s)
t4 = t_elserv - .45
t4b = t_del - .35                                                    # del servidor al cliente
P.plano(t3, t4b, cod, tmap=[(t3, a1 - .05), (t3 + .95, e1), (t3 + 1.03, fin1 + .05)],     # «ver capi/servidor_mcp.py 10 27», en un segundo
        teclas=cod.teclas("ver capi/servidor_mcp.py"), etiqueta=SERV,
        cam=[K(0, 0, 0, 41),                                                      # la orden
             K(0, f_run, 0, 74, t=t3 + 1.0, dur=1.0, margen=.02),                 # el servidor entero
             K(f_fmcp, f_run, -.5, 40, t=t_este - .3, dur=1.0),                  # sus 18 renglones: del 10 al 27
             K(f_t1, f_d2 + 3, -.5, 37, t=t_dos - .35, dur=.9),                  # dos funciones normales
             K(f_t1, f_run, -.5, 40, t=t_una - .2, dur=1.0)],                    # y una línea que las publica
        resaltes=[(t_este + .1, t_dos - .15, NUMS, .3),
                  (t_dos, t_una - .1, cod.caja_de("def quienes_van()"), .2), (t_dos + .12, t_una - .1, cod.caja_de("def arma_equipos("), .2),
                  (t_lin, t_pub - .05, cod.caja(f_t1, c_t1, f_t1, c_t1 + 16), .2), (t_lin + .12, t_pub - .05, cod.caja(f_t2, c_t2, f_t2, c_t2 + 16), .2),
                  (t_pub, t4b + .2, cod.caja_de("servidor.run()"), .45)])
P.plano(t4b, t4, cod, tmap=[(t4b, a2 - .05), (t4b + 1.0, e2), (t4b + 1.07, fin2 + .05)],   # «ver lecciones/16_mcp.py 13 21»
        teclas=cod.teclas("ver lecciones/16_mcp.py"), etiqueta=CLI,
        cam=[K(f_o2, f_o2, 0, 41),                                                # la orden
             K(f_o2, f_get, 0, 67, t=t_cli - .1, dur=.9),                         # el cliente entero
             K(f_srv, f_cmd, 4.5, 41, t=t_acapi - .25, dur=.9),                  # a Capi solo se le dice…
             K(f_srv, f_arg, 4.5, 60, t=t_donde - .25, dur=.9),                  # …dónde está el servidor
             K(f_get - 1, f_get, 4.5, 51, t=t_yal - .3, dur=.9),                  # al conectarse…
             K(f_get, f_get, c_get + 14.5, 67, t=t_ofre - .25, dur=.9)],          # …pregunta: «await cliente.get_tools()»
        resaltes=[(t_acapi, t_donde - .1, cod.caja_de('SERVIDORES = {"cascarita": {'), .4),
                  (t_donde, t_yal - .15, CMDARG, .4),
                  (t_yal + .1, t_preg - .05, cod.renglon("cliente = MultiServerMCPClient", c0=c_cli), .4),
                  (t_preg, t_ofre - .05, GET, .45), (t_ofre, t4 + .2, GETC, .45)])
P.rotulo(t_de, t_este - .25, "De un lado, un servidor.", "un servidor")
P.rotulo(t_este, t_dos - .25, "18 renglones: del 10 al 27.", "18 renglones")
P.rotulo(t_dos, t_una - .25, "Dos funciones normales.", "normales")
P.rotulo(t_una, t_del - .3, "Y una línea que las publica.", "las publica")
P.rotulo(t_del, t_acapi - .25, "Del otro, un cliente.", "un cliente")
P.rotulo(t_acapi, t_yal - .25, "Solo le dice dónde está el servidor.", "dónde está", chico=True)
P.rotulo(t_yal, t4 - .05, "Al conectarse: ¿qué ofreces?", "¿qué ofreces?")
P.acento(t_18, "dato")

# ================================================================== 5 · la lista que contesta el servidor
t_nombre, t_desc, t_param, t_sus = T("el nombre de").s, T("su descripción").s, T("y sus parámetros").s, w("y sus parámetros", 1)
t5 = t_param - .25
tmap = [(t4, c_lo - .1)] + esc(t_elserv + .25, c_lo) + esc(T("contesta con la").e - .1, c_q) + esc(T("la lista").e - .05, c_a)
P.plano(t4, t5, corre, tmap=tmap, etiqueta="terminal · lo que el servidor le contesta a Capi",
        cam=[V(0, f_lo, 0, 37, margen=.05), V(f_lo, f_ae + 1, 0, 51, t=t_elserv + .2, dur=1.0),
             V(f_lo, f_ae + 1, 0, 31, t=t_nombre - .3, dur=.9),                   # los nombres
             V(f_qv, f_ae + 1, 0, 51, t=t_desc - .3, dur=.9)],                    # las descripciones
        resaltes=[(t_elserv + .3, t_nombre - .1, corre.caja_de("LO QUE OFRECE EL SERVIDOR"), .45),
                  (t_nombre, t_desc - .1, corre.caja_de("quienes_van"), .2), (t_nombre + .14, t_desc - .1, corre.caja_de("arma_equipos"), .2),
                  (t_desc, t5 + .2, corre.caja_de("Quiénes confirmaron que van a la"), .2),
                  (t_desc + .14, t5 + .2, corre.caja_de("Reparte a los jugadores al azar en"), .2)])
P.rotulo(t_elserv, t_nombre - .25, "El servidor contesta con la lista.", "la lista", chico=True)

# ================================================================== 6 · los parámetros están en la firma; y las tres cosas, juntas
t_clase = T("de la clase tres").s
t_si3, t_las, t_mism, t_tres, t_ycon, t_capi, t_usar = (T("sí las mismas").s, w("sí las mismas", 1), w("sí las mismas", 2), T("tres cosas").s,
                                                        T("y con eso").s, T("capi ya las").s, T("puede usar").s)
t_pide1, t_van, t_pide2, t_equipos, t_lasdos, t_ganas = (T("pide quiénes van").s, w("pide quiénes van", 2), T("pide armar los").s,
                                                         w("pide armar los equipos", 3), T("las dos corrieron").s, T("qué ganas").s)
t_quela, t_sola, t_ese, t_hable, t_sin, t_arr = (T("que la herramienta").s, T("una sola vez").s, T("ese mismo servidor").s, T("hable mcp").s,
                                                 T("sin tocarle").s, T("y qué arriesgas").s)
t_met, t_codalg, t_alg, t_unsrv, t_revisa, t_mcpno = (T("que estás metiendo").s, T("y código de").s, T("de alguien más").s,
                                                      T("un servidor que").s, T("se revisa como").s, T("mcp no hace").s)
g0, g1 = t_ycon - .3, t_ganas - .25                                  # el dibujo tapa la ventana
t6 = t_mcpno - .45
t6b = t_arr - .35                                                    # del servidor al cliente
P.plano(t5, t6b, cod, tmap=[(t5, cod.dur)], etiqueta=SERV,
        cam=[K(f_d2, f_d2, 4.5, 61.6, margen=.0),                                 # la firma de arma_equipos
             K(f_d2, f_d2, c_d2 + 16.4, 61.6, t=t_sus - .45, dur=.7),                # «(jugadores: list[str], equipos: int = 2)»
             K(f_d2, f_doc2, 4.5, 66.5, t=t_si3 - .2, dur=1.0, margen=.0),           # nombre, descripción y parámetros, juntos
             K(f_d2 - 1, f_doc2 + 1, 4.5, 66.5, t=t_clase - .3, dur=1.4, margen=.01),
             K(f_t2, f_doc2 + 2, 2, 70, t=t_capi, dur=1.5),                           # (debajo del dibujo)
             K(f_t2, f_doc2 + 2, 4, 66, t=t_pide2, dur=1.5),
             K(f_fmcp, f_run, -.5, 40, t=g1 - .6, dur=.5),                            # (debajo del dibujo) el servidor entero
             K(f_t2, f_doc2 + 2, -.5, 40, t=t_quela - .2, dur=1.2),                   # la herramienta: se escribe una vez
             K(f_fmcp, f_t1, 3, 56, t=t_ese - .25, dur=1.0),                          # ese mismo servidor
             K(f_fmcp, f_fmcp + 3, 4.5, 40, t=t_ese + 1.4, dur=1.5),
             K(f_fmcp, f_fmcp, 4.5, 33, t=t_hable - .35, dur=.8),                     # «FastMCP»: habla MCP
             K(f_fmcp, f_run, -.5, 40, t=t_sin - .2, dur=1.3)],                         # sin tocarle una línea
        resaltes=[(t_sus - .05, t_si3 - .05, PARAM, .45),
                  (t_las, g0 + .3, NOMBRE, .13), (t_mism, g0 + .3, DOC2, .13), (t_tres, g0 + .3, PARAM, .13),
                  (t_quela + .15, t_ese - .1, cod.caja(f_t2, 5, f_doc2 + 2, 70), .35),
                  (t_ese, t_hable - .15, cod.renglon("servidor = FastMCP", c0=c_fmcp), .4),
                  (t_hable, t_sin - .1, FAST, .5),
                  (t_sin + .05, t6b + .2, FIN_SERV, .12)])
P.plano(t6b, t6, cod, tmap=[(t6b, cod.dur)], etiqueta=CLI,
        cam=[K(f_o2, f_get, 0, 60),                                              # ¿y qué arriesgas?: el cliente
             K(f_get - 1, f_get, 4.5, 51, t=t_met - .2, dur=.9),                    # te mete sus descripciones
             K(f_cmd, f_arg, 4.5, 59.5, t=t_codalg - .25, dur=.8, margen=.01),        # y su código: el cliente lo ejecuta
             K(f_arg, f_arg, c_arg + 7.6, 59.5, t=t_unsrv - .2, dur=1.0, margen=.01),    # «[str(RAIZ / "capi" / "servidor_mcp.py")]»
             K(f_cmd, f_arg, 4.5, 59.5, t=t_revisa + .1, dur=2.4, margen=.01)],
        resaltes=[(t_met, t_codalg - .1, GET, .45),
                  (t_codalg, t_unsrv - .1, CMDARG, .4),
                  (t_unsrv, t6 + .25, SRVPY, .45)])
P.rotulo(t_nombre, g0 - .1, "Nombre, descripción, parámetros.", "parámetros", chico=True)
P.acento(t_tres, "dato")

# ---- el dibujo: Capi pide, y lo ejecuta otro programa (lo que dice es lo que la corrida real hizo)
for txt in ("» Arma los equipos del jueves.", "pide   → quienes_van {}", "recibe ← Van 10:", "pide   → arma_equipos", "recibe ← Equipo 1:", "Equipo 2:"):
    corre.busca(txt)
P.grafico(g0, g1, "ciclo", etiqueta="dibujo · Capi y el servidor MCP: dos programas",
          quien="EL GRUPO", pregunta="Arma los equipos del jueves.",
          t_pregunta=r3(g0 + .1), t_modelo=r3(t_capi - .1), t_programa=r3(t_usar - .3),
          izq=["CAPI", "cliente MCP"], der=["SERVIDOR MCP", "otro programa"], arriba="pide", abajo="recibe",
          pasos=[[r3(t_usar), "baja", "Arma los equipos"],
                 [r3(t_pide1 - .1), "pide", "quienes_van"],
                 [r3(t_van - .1), "recibe", "Van 10"],
                 [r3(t_pide2), "pide", "arma_equipos"],
                 [r3(t_equipos + .05), "recibe", "Equipo 1 y Equipo 2"]])
P.rotulo(t_ycon, t_pide1 - .25, "Y con eso, Capi ya las puede usar.", "ya las puede usar", chico=True)
P.rotulo(t_lasdos, g1 - .05, "Las dos corrieron en el otro programa.", "el otro programa", chico=True)
P.rotulo(t_quela, t_ese - .25, "Se escribe una sola vez.", "una sola vez")
P.rotulo(t_ese, t_sin - .25, "Capi, o cualquier agente que hable MCP.", "cualquier agente", chico=True)
P.rotulo(t_sin, t_arr - .3, "Sin tocarle una línea.", "una línea")
P.rotulo(t_arr, t_codalg - .25, "¿Y qué arriesgas?", "arriesgas")
P.rotulo(t_codalg, t_unsrv - .25, "Código de alguien más.", "alguien más")
P.rotulo(t_unsrv, t_mcpno - .3, "Se revisa como cualquier dependencia.", "dependencia", chico=True)
P.acento(t_alg + .1, "rechazo")

# ================================================================== 7 · el cierre: lo que ofrece el servidor
t_le = T("le da un").s
P.plano(t6, P.dur, corre, tmap=[(t6, LISTA)], etiqueta=CORRE,
        cam=[V(f_lo, f_ae + 1, 0, 51), V(f_lo, f_ae + 1, -.3, 38, t=t6 + .4, dur=2.4, margen=.02),
             V(f_lo, f_lo + 1, 0, 30, t=t_le - .3, dur=1.3, margen=.05), V(f_lo, f_lo, 0, 26, t=t_le + 1.2, dur=1.6, margen=.08)],
        resaltes=[(t_mcpno + .2, t_le - .1, corre.caja(f_qv, 0, f_ae + 1, 51), .2),
                  (t_le + .05, P.dur - .9, corre.caja_de("LO QUE OFRECE EL SERVIDOR"), .45)])
P.rotulo(t_mcpno, t_le - .25, "No hace más listo a tu agente.", "más listo")
P.rotulo(t_le, P.dur - 1.2, "Le da un enchufe.", "un enchufe")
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
    cambios = sorted({p["t0"], p["t1"]} | {c["t"] for c in p["cam"]} | {r["t0"] for r in p["resaltes"]} | {a for a, _b in p["tmap"]})
    for a, b in zip(cambios, cambios[1:]):
        if b - a > 4:
            print(f"  AVISO más de 4 s sin clave ni resalte: {a:.2f} a {b:.2f} ({p['src']})")
for g in P.g.get("graficos", []):
    if len(g.get("etiqueta", "")) > 52:
        print(f"  AVISO etiqueta larga: {g['etiqueta']}")
