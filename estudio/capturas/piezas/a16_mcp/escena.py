"""a16 · MCP: herramientas que no viven en tu programa (segunda versión: la pastelería).

Se entiende solo: abre con el chat de la tienda en línea («¿Qué pasteles tienen para 20 personas…? ¿Queda lugar el
viernes?») y cierra con la respuesta de verdad. Tres tramos animados (`anim/a16.ts`: copiar la herramienta; el
servidor con su toma y la lista que entrega; las dos llamadas por el cable) y, entre ellos, la prueba: el anuncio de
Anthropic y la página «What is MCP?», el servidor (`miga/servidor_mcp.py`), la corrida (`cast/02_corre.cast`) y lo que
la tienda sabe del servidor (`lecciones/16_mcp.py`). Los textos de la animación salen de la corrida y de los datos del
curso; los tiempos, de la voz.

    PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a16_mcp/escena.py
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from clase import Clase  # noqa: E402

CURSO = Path.home() / "tiktok/curso-agentes"
P = Clase(AQUI, "a16", 16, "MCP")
T = P.T

corre = P.term("corre", AQUI / "cast/02_corre.cast")
# El código se grabó en 64 columnas y sus renglones largos se partían: se abre en 68, donde cada uno cabe entero (la
# cámara enseña a lo más 58 columnas, así que la punta de los más largos queda fuera del cuadro, no en otro renglón).
cod = P.term("codigo", AQUI / "cast/01_codigo.cast", cols=68)
anth = P.imagen("anthropic", AQUI / "web/anthropic_mcp.png")
mcp = P.imagen("mcpio", AQUI / "web/mcp_que_es.png")
DIBUJO = "dibujo · con los datos de la corrida real"
CORRE = "terminal · python lecciones/16_mcp.py"


# ------------------------------------------------------------------ las fotos de las páginas: renglones y palabras, de su tinta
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
JA = json.loads((AQUI / "web/anthropic_mcp.json").read_text(encoding="utf-8"))
assert JA["url"] == "https://www.anthropic.com/news/model-context-protocol" and '"datePublished":"2024-11-25' in JA["texto"]
ta = np.asarray(Image.open(AQUI / "web/anthropic_mcp.png").convert("L")) < 150
TIT1, TIT2, FILA = renglones(ta, 200, 600)                          # «Introducing the Model» «Context Protocol» «Published  Nov 25, 2024»
assert len(palabras(ta, TIT1)) == 3 and len(palabras(ta, TIT2)) == 2 and len(palabras(ta, FILA)) == 4, "renglones de anthropic_mcp.png"
TITULO = aire((min(TIT1[0], TIT2[0]), TIT1[1], max(TIT1[2], TIT2[2]), TIT2[3]), 10)
FECHA = aire(FILA, 9)
JM = json.loads((AQUI / "web/mcp_que_es.json").read_text(encoding="utf-8"))
assert "open-source standard for connecting AI applications to external systems" in JM["texto"]
assert "Think of MCP like a USB-C port for AI applications" in JM["texto"]
L1, L2 = [(l["x"], l["y"], l["x"] + l["w"], l["y"] + l["h"]) for l in JM["lineas"]]
tm = np.asarray(Image.open(AQUI / "web/mcp_que_es.png").convert("L")) < 150
USB_R = renglones(tm, 1080, 1140)[0]
pu = palabras(tm, USB_R)
assert len(pu) == 13, pu
USB = aire((pu[0][0], USB_R[1], pu[6][1], USB_R[3]), 9)              # «Think of MCP like a USB-C port»
FRASE = aire((L2[0], L1[1], L1[2], L2[3]), 6)

# ------------------------------------------------------------------ los textos: los de la corrida y los datos del curso
pant = [l.rstrip() for l in corre._pantalla()]
fila = lambda txt, desde=0: next(i for i, l in enumerate(pant) if txt in l and i >= desde)
f_lo, f_cat, f_dis = fila("LO QUE OFRECE EL SERVIDOR"), fila("- catalogo:"), fila("- disponibilidad:")
f_preg, f_p1, f_p2 = fila("» ¿Qué pasteles"), fila("pide   → catalogo"), fila("pide   → disponibilidad")
f_r1, f_r2, f_resp = fila("recibe ← Tres leches"), fila("recibe ← viernes"), fila("Para 20 personas")
f_fin = fila("agentes $", f_resp)
une = lambda a, b: " ".join(pant[i].strip() for i in range(a, b))
pregunta = une(f_preg, f_p1)[2:]
respuesta = une(f_resp, f_fin)
d1 = une(f_cat, f_dis).split(":", 1)[1].strip()
d2 = une(f_dis, f_preg).split(":", 1)[1].strip()
pide1, pide2 = pant[f_p1].strip().replace("pide   →", "pide →"), pant[f_p2].strip().replace("pide   →", "pide →")
recibe2_real = une(f_r2, f_resp)
cat = json.loads((CURSO / "datos/catalogo.json").read_text(encoding="utf-8"))
mediano = {p["nombre"]: next(t["precio"] for t in p["tamanos"] if t.get("personas") == 20) for p in cat["productos"] if any(t.get("personas") == 20 for t in p["tamanos"])}
pay = next(p for p in cat["productos"] if p["nombre"] == "pay de queso")["tamanos"][0]["precio"]
assert pregunta == "¿Qué pasteles tienen para 20 personas y cuánto cuestan? ¿Queda lugar el viernes?"
assert pide1 == "pide → catalogo {}" and pide2 == "pide → disponibilidad {'dia': 'viernes'}"
assert "(+5 renglones)" in pant[f_r1 + 1] and recibe2_real == "recibe ← viernes 4 dic: quedan 2 lugares de 6 en el horno."
assert mediano == {"tres leches": 690, "chocolate": 720, "zanahoria con nuez": 780}
assert all(f"${v}" in respuesta for v in mediano.values()) and "quedan 2" in respuesta
servidor = (CURSO / "miga/servidor_mcp.py").read_text(encoding="utf-8")
assert "from miga import herramientas" in servidor and servidor.count("@servidor.tool()") == 2
assert "herramientas.catalogo.invoke" in servidor and "herramientas.disponibilidad.invoke" in servidor
assert "MultiServerMCPClient" in (CURSO / "lecciones/16_mcp.py").read_text(encoding="utf-8")
assert cat["horno"]["pedidos_por_dia"] == 6

CPS_R = 55
TXT = {"chat": "Tienda en línea Migajón", "hora": "12:10", "pregunta": pregunta,
       "filas": [["tres leches", f"${mediano['tres leches']}"], ["chocolate", f"${mediano['chocolate']}"],
                 ["zanahoria", f"${mediano['zanahoria con nuez']}"], ["pay de queso", f"${pay}"]],
       "resalta": -1, "viejo": "", "nuevo": "", "selloCopia": "",
       # lo que devolvía `disponibilidad` el día de la corrida (29-nov): [día, pedidos, cupo]; el viernes sale del cast
       "agenda": [["jueves", 2, 6], ["viernes", 4, 6], ["sábado", 6, 6], ["lunes", 2, 6]], "diaAgenda": 1,
       "pide": pide1, "pide2": pide2,
       "recibe": f"Tres leches… ${mediano['tres leches']} (+5 renglones)", "recibe2": "viernes 4 dic: quedan 2 de 6",
       "respuesta": respuesta, "h1": "catalogo(producto)", "d1": d1, "h2": "disponibilidad(dia)", "d2": d2,
       "p1": "copiar la herramienta", "p2": "dos copias que mantener", "p3": "otro lenguaje: reescribirla",
       "p4": "¿qué ofreces?", "p5": "nombre, descripción, parámetros", "p6": "corre en el servidor",
       "pOtro": "cualquier agente que hable MCP", "pRiesgo": "código de alguien más"}

# ------------------------------------------------------------------ las marcas, de la voz
s = lambda f, d=0.0: round(T(f).s + d, 3)
r = lambda x: round(x, 3)
lp = lambda x: len(x) / 26
lr = len(respuesta) / CPS_R
t_para, t_enchu, t_delado, t_del, t_asi, t_esto, t_ganas = (s("para eso existe"), s("un enchufe estándar"), s("de un lado un"),
                                                           s("del otro el"), s("así pasó en"), s("y esto es todo"), s("qué ganas la"))
fin_A, ini_C, fin_C, ini_E = r(t_para - .35), r(t_del - .35), r(t_asi - .3), r(t_ganas - .35)
M = {"msg": -.12, "puntos": 2.3, "mundo": s("se lo preguntan"), "herr": s("pero el catálogo"), "copia": s("podrías copiarlas"),
     "cambia": s("y mantener dos"), "vieja": s("y si la tienda"), "fin1": fin_A,
     "t2": ini_C, "enchufa": s("y al conectarse"), "ofrece": s("el servidor le da"), "nombre": s("el nombre de cada"),
     "desc": s("su descripción y"), "params": s("sus parámetros"), "cableMiga": 0}
M["t3"] = M["fin2"] = s("con la pregunta del", -.1)
M["pide"] = s("la tienda pide", -.1)
M |= {"viaja": s("viajan por el"), "llega": s("corren en el"), "regresa": s("regresa el catálogo")}
M["recibe"] = r(M["regresa"] + 1.0)
M["recibe2"] = s("quedan dos lugares")
M["contesta"] = r(M["recibe2"] + .7)
M |= {"ganas": s("la herramienta se"), "otro": s("cualquier agente que"), "riesgo": s("le metes a"), "riesgo2": s("un servidor ajeno"),
      "sale": s("mcp no hace", -.1), "fin": P.dur}
fin_pide = M["pide"] + lp(pide1) + .1 + lp(pide2)
assert M["mundo"] > M["puntos"] + 1 and M["copia"] - M["herr"] > 4 and M["viaja"] > M["pide"] + lp(pide1)
assert M["recibe2"] > M["regresa"] + .45 + .6 and fin_C - M["contesta"] > 2, "la respuesta se ve escribirse antes del corte"
assert M["sale"] > M["riesgo2"] + 2

# ------------------------------------------------------------------ los sonidos, con las mismas marcas que la escena
SON_A = {"burbujas": [0.0], "vuelos": [M["copia"], r(M["mundo"] - .2)]}
SON_C = {"vuelos": [r(M["t2"] + .3), M["viaja"], M["regresa"]], "fichas": [r(M["enchufa"] + .9), M["llega"]],
         "tarjetas": [M["ofrece"], M["nombre"], M["desc"], M["params"]], "sellos": [M["recibe"], M["recibe2"]],
         "maquina": [[M["pide"], r(fin_pide)], [M["contesta"], r(min(fin_C + .5, M["contesta"] + lr))]]}
SON_E = {"vuelos": [M["sale"]], "burbujas": [r(M["sale"] + 1)], "fichas": [M["otro"]]}
COMUN = dict(escena="a16", m=M, txt=TXT, cps_resp=CPS_R)

# ------------------------------------------------------------------ A · la tienda necesita las herramientas de Miga
P.grafico(0, r(fin_A + .5), "anim", etiqueta=DIBUJO, entra=0, sonidos=SON_A, **COMUN)
P.rotulo(r(M["mundo"] + .5), M["herr"] - .15, "El modelo: la IA que lee y escribe texto.", "El modelo", chico=True)
P.rotulo(M["herr"], M["copia"] - .3, "Catálogo y agenda: herramientas de Miga.", "de Miga", chico=True)

# ------------------------------------------------------------------ B · el protocolo (Anthropic, la página de MCP) y el servidor
t_proto, t_quepub, t_publ = s("un protocolo abierto"), s("que publicó anthropic"), s("publicó anthropic")
A = lambda x0, y0, x1, y1, **k: anth.vista(caja=(x0, y0, x1, y1), **{"margen": .03, **k})
P.plano(fin_A, r(t_enchu - .3), anth, etiqueta="anthropic.com · el anuncio de MCP (25 nov 2024)", fondo="#faf9f5", corte="funde",
        cam=[A(TITULO[0] - 10, TITULO[1] - 14, TITULO[2] + 10, TITULO[3] + 14),
             A(TITULO[0] - 30, TITULO[1] - 30, TITULO[2] + 40, TITULO[3] + 30, t=fin_A + .1, dur=1.6),
             A(FILA[0] - 10, TITULO[1] - 20, FILA[2] + 20, FILA[3] + 20, t=t_proto - .1, dur=1.2, libre=True),
             A(FILA[0] - 14, FILA[1] - 40, FILA[2] + 14, FILA[3] + 40, t=t_quepub - .25, dur=.9, libre=True)],
        resaltes=[(fin_A + .15, t_quepub - .05, TITULO, .6), (t_publ - .1, t_enchu, FECHA, .6)])
P.rotulo(r(fin_A + .3), t_proto - .1, "«Presentamos el Model Context Protocol».", "Model Context Protocol", chico=True)
P.rotulo(t_proto, r(t_enchu - .4), "Un protocolo abierto, de Anthropic.", "abierto", chico=True)

t_entre = s("entre agentes y")
Mv = lambda x0, y0, x1, y1, **k: mcp.vista(caja=(x0, y0, x1, y1), libre=True, **{"margen": .02, **k})
P.plano(r(t_enchu - .3), r(t_delado - .3), mcp, etiqueta="modelcontextprotocol.io · «What is MCP?»", fondo="#ffffff", corte="funde",
        cam=[Mv(FRASE[0] - 4, FRASE[1] - 10, FRASE[2] + 4, FRASE[3] + 10),
             Mv(USB[0] - 10, USB[1] - 14, USB[2] + 10, USB[3] + 14, t=t_entre - .2, dur=.8),
             Mv(USB[0] - 14, USB[1] - 40, USB[2] + 90, USB[3] + 40, t=t_entre + .7, dur=1.1)],
        resaltes=[(t_enchu - .2, t_entre, FRASE, .6), (t_entre, t_delado, USB, .6)])
P.rotulo(r(t_enchu - .1), r(t_delado - .4), "«Piensa en MCP como un puerto USB-C para la IA».", "USB-C", chico=True)

a1, e1, f1 = cod.orden("ver miga/servidor_mcp.py")
Pc = [l.rstrip() for l in cod._pantalla()]
fc = lambda txt, desde=0: next(i for i, l in enumerate(Pc) if txt in l and i >= desde)
f_fmcp, f_t1, f_ret1, f_t2, f_ret2, f_run = (fc("servidor = FastMCP"), fc("@servidor.tool()"), fc("return herramientas.catalogo"),
                                             fc("@servidor.tool()", fc("return herramientas.catalogo")), fc("return herramientas.disponibilidad"),
                                             fc("servidor.run()"))
t_este, t_mismas, t_ylas = s("este archivo toma"), s("las mismas dos"), s("y las publica")
P.plano(r(t_delado - .3), ini_C + .5, cod, etiqueta="terminal · miga/servidor_mcp.py (renglones 13 a 31)",
        tmap=[(t_delado - .3, a1 - .05), (t_delado + .5, e1), (t_delado + .6, f1 + .05)],
        teclas=cod.teclas("ver miga/servidor_mcp.py"),
        cam=[cod.vista(0, f_run, 0, 58, margen=.01, libre=True),
             cod.vista(f_t1, f_ret2, 4, 58, t=t_este - .3, dur=1.2, margen=.01, libre=True)],
        resaltes=[(t_mismas, t_ylas - .1, cod.caja_de("herramientas.catalogo"), .3),
                  (t_mismas + .15, t_ylas - .1, cod.caja_de("herramientas.disponibilidad"), .3),
                  (t_ylas, ini_C + .3, cod.caja_de("@servidor.tool()"), .3),
                  (t_ylas + .12, ini_C + .3, cod.caja_de("@servidor.tool()", desde=f_ret1), .3)])
P.rotulo(t_este, t_ylas - .2, "Las mismas funciones de Miga, sin copiarlas.", "sin copiarlas", chico=True)
P.rotulo(t_ylas, ini_C - .2, "@servidor.tool(): la publica como herramienta.", "@servidor.tool()", chico=True)

# ------------------------------------------------------------------ C · la tienda se conecta, recibe la lista y llama
P.grafico(ini_C, r(fin_C + .5), "anim", etiqueta=DIBUJO, sonidos=SON_C, **COMUN)
P.rotulo(s("solo sabe dónde"), M["enchufa"] - .2, "Solo sabe dónde está el servidor.", "dónde está", chico=True)
P.rotulo(M["pide"], M["llega"] - .2, "Dos llamadas en una sola vuelta del modelo.", "una sola vuelta", chico=True)

# ------------------------------------------------------------------ D · la prueba: la corrida y lo que la tienda sabe del servidor
a, e, _f = corre.orden("python lecciones/16_mcp.py")
c_lo, c_preg, c_pide = P.aparece(corre, "LO QUE OFRECE"), P.aparece(corre, "» ¿Qué pasteles"), P.aparece(corre, "pide   → catalogo")
t_dosh, t_dosl, t_resp = s("dos herramientas dos"), s("dos llamadas de"), s("y la respuesta")
t_690, t_720, t_780 = s("en seiscientos noventa"), s("en setecientos veinte"), s("en setecientos ochenta")
P.plano(fin_C, r(t_esto - .3), corre, etiqueta=CORRE,
        tmap=[(fin_C, a - .1), (fin_C + .6, e + .05), (t_dosh - .1, c_lo - .02), (t_dosh, c_lo + .02), (t_dosh + .2, c_preg + .02),
              (t_dosl - .1, c_pide - .02), (t_dosl, c_pide + .02)],
        teclas=corre.teclas("python lecciones/16_mcp.py"),
        cam=[corre.vista(0, 8, 0, 54, margen=.03, libre=True),
             corre.vista(f_lo, f_r2 + 1, 0, 54, t=t_dosh - .2, dur=1.0, margen=.03, libre=True),
             corre.vista(f_p1, f_fin, 0, 54, t=t_resp - .3, dur=1.2, margen=.03, libre=True)],
        resaltes=[(t_dosh, t_dosl - .1, corre.caja_de("catalogo", desde=f_cat), .35),
                  (t_dosh + .15, t_dosl - .1, corre.caja_de("disponibilidad", desde=f_dis), .35),
                  (t_dosl, t_resp - .1, corre.caja(f_p1, 0, f_p2, 46), .4),
                  (t_690 - .1, t_esto - .4, corre.caja_de("$690", desde=f_resp), .3),
                  (t_720 - .1, t_esto - .4, corre.caja_de("$720", desde=f_resp), .3),
                  (t_780 - .1, t_esto - .4, corre.caja_de("$780", desde=f_resp), .3)])
P.rotulo(t_dosh, t_resp - .2, "Dos herramientas; las dos, en una vuelta.", "una vuelta", chico=True)
P.rotulo(t_resp, r(t_esto - .5), "Precios del catálogo; lugares, de la agenda.", "de la agenda", chico=True)
P.acento(t_dosl + .05, "ok")

a2, e2, f2 = cod.orden("ver lecciones/16_mcp.py")
f_srv, f_cmd, f_arg, f_get = fc("SERVIDORES = {"), fc('"command": sys.executable'), fc('"args": [str(RAIZ'), fc("await cliente.get_tools()")
t_arr, t_maq = s("cómo arrancarlo"), s("podría estar en")
P.plano(r(t_esto - .3), r(ini_E + .5), cod, etiqueta="terminal · lecciones/16_mcp.py (renglones 20 a 31)",
        tmap=[(t_esto - .3, a2 - .05), (t_esto + .4, e2), (t_esto + .5, f2 + .05)],
        teclas=cod.teclas("ver lecciones/16_mcp.py"),
        cam=[cod.vista(f_srv - 1, f_get, 0, 58, margen=.01, ancla=.3, libre=True),
             cod.vista(f_srv, f_arg, 0, 52, t=t_arr - .3, dur=1.0, margen=.01, ancla=.15, libre=True)],
        resaltes=[(t_esto + .5, t_arr - .1, cod.caja(f_srv, 4, f_arg, 58), .3),
                  (t_arr, t_maq - .1, cod.caja(f_cmd, 4, f_arg, 58), .4),
                  (t_maq, ini_E + .3, cod.caja_de('"args"'), .4)])
P.rotulo(r(t_esto + .1), t_arr - .2, "command y args: con qué programa arrancarlo.", "command y args", chico=True)
P.rotulo(t_arr, ini_E - .2, "Ese programa podría correr en otra máquina.", "otra máquina", chico=True)

# ------------------------------------------------------------------ E · qué ganas, qué arriesgas
P.grafico(ini_E, P.dur, "anim", etiqueta=DIBUJO, sonidos=SON_E, **COMUN)
P.rotulo(M["ganas"], M["riesgo"] - .3, "Se escribe una vez. La usa cualquier agente MCP.", "una vez", chico=True)
P.rotulo(M["riesgo2"], M["sale"] - .3, "Un servidor ajeno se revisa como una dependencia.", "dependencia", chico=True)
P.guarda()
print("A: 0 →", r(fin_A + .5), "· B:", fin_A, "→", ini_C + .5, "· C:", ini_C, "→", r(fin_C + .5), "· D:", fin_C, "→", r(ini_E + .5),
      "· E:", ini_E, "→", P.dur)
print("marcas:", json.dumps(M))
print("textos:", json.dumps({k: TXT[k] for k in ("pregunta", "d1", "d2", "recibe", "recibe2")}, ensure_ascii=False))
