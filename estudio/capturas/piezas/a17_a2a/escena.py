"""a17 · A2A: tu agente le habla al agente de otro (segunda versión: la pastelería y Rayo Envíos).

Se entiende solo: abre con el WhatsApp de Sofía («¿Me llevan mi pastel el sábado a las 5? Es en Coyoacán.») y cierra
con la respuesta de verdad. Tres tramos animados (`anim/a17.ts`: la pared con su ventanilla y la tarjeta de Rayo; la
nota que cruza, la agenda que el código recorre y el candado sobre los nombres; la respuesta que regresa) y, entre ellos,
la prueba: el comunicado de la Linux Foundation, la tarjeta servida (`cast/01_tarjeta.cast`), la corrida
(`cast/02_corre.cast`) y la agenda de Rayo con el código que la lee (`cast/04_agenda.cast`). Los textos de la animación
salen de la corrida y de los datos del curso; los tiempos, de la voz.

    PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a17_a2a/escena.py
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
P = Clase(AQUI, "a17", 17, "A2A")
T = P.T

corre = P.term("corre", AQUI / "cast/02_corre.cast")
tarj = P.term("tarjeta", AQUI / "cast/01_tarjeta.cast")
agen = P.term("agenda", AQUI / "cast/04_agenda.cast", cols=80)     # a 64 columnas el JSON de la agenda se partía
lf = P.imagen("lf_a2a", AQUI / "web/lf_a2a.png")
lfg = P.imagen("lf_google", AQUI / "web/lf_google.png")
DIBUJO = "dibujo · con los datos de la corrida real"
CORRE = "terminal · python lecciones/17_a2a.py"

# ------------------------------------------------------------------ las fotos del comunicado: renglones y palabras, de su tinta
# Abajo de las fotos hay un aviso de cookies (desde y≈1575): ninguna cámara baja de 1500.
tinta = np.asarray(Image.open(AQUI / "web/lf_a2a.png").convert("L")) < 140
tinta_g = np.asarray(Image.open(AQUI / "web/lf_google.png").convert("L")) < 140


def renglones(a, y0, y1):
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
L = renglones(tinta, 680, 1440)
assert len(L) == 8, L
L1, L2, L3, L4, L5, L6, L7, FIRMA = L
assert len(palabras(tinta, L3, 14)) == 2 and len(palabras(tinta, FIRMA)) == 7
A2A = (L3[0], L3[1], palabras(tinta, L3, 14)[0][1], L3[3])          # «Agent2Agent»
J = json.loads((AQUI / "web/lf_a2a.json").read_text(encoding="utf-8"))
assert "THE LINUX FOUNDATION | 23 JUNE 2025" in J["texto"] and "Agent2Agent Protocol Project" in J["frase"]
G = renglones(tinta_g, 260, 640)
G2, G3, G7, G8 = G[1], G[2], G[5], G[6]
pg2, pg3, pg8 = palabras(tinta_g, G2), palabras(tinta_g, G3), palabras(tinta_g, G8)
assert (len(pg2), len(pg8)) == (7, 6), (pg2, pg8)
GOOGLE = (pg8[1][0], G8[1], pg8[3][1], G8[3])                       # «created by Google»
JG = json.loads((AQUI / "web/lf_google.json").read_text(encoding="utf-8"))
assert JG["frase"] == "created by Google"
LINUX = (pg2[5][0], G2[1], pg2[6][1], G2[3])
FOUND = (pg3[0][0], G3[1], pg3[0][1], G3[3])


def F(cap, caja, ancla=.5, margen=.04, libre=True, **k):
    """Una foto de página: la cámara nunca deja ver el aviso de cookies."""
    v = cap.vista(caja=caja, margen=margen, ancla=ancla, libre=libre, **k)
    abajo = v["cy"] + v["w"] * 1128 / 940 / 2 * 1.03 + .04 * v["w"]
    assert abajo < 1560, f"la cámara deja ver el aviso de cookies: {caja} llega a y={abajo:.0f}"
    return v


# ------------------------------------------------------------------ los textos: los de la corrida y los datos del curso
pant = [l.rstrip() for l in corre._pantalla()]
fila = lambda txt, desde=0: next(i for i, l in enumerate(pant) if txt in l and i >= desde)
une = lambda a, b: " ".join(pant[i].strip() for i in range(a, b))
f_tj, f_preg, f_pide, f_rec, f_resp, f_fin = (fila("LA TARJETA DEL OTRO AGENTE"), fila("» Soy Sofía"), fila("pide   → pregunta_a_rayo"),
                                              fila("recibe ← "), fila("Hola, Sofía"), fila("agentes $", fila("Hola, Sofía")))
pregunta = une(f_preg, f_pide)[2:]
pide = une(f_pide, f_rec)
mensaje = pide.split("'mensaje': '", 1)[1].rsplit("'}", 1)[0]
decide = une(f_rec, f_resp).split("recibe ← ", 1)[1]
respuesta = une(f_resp, f_fin)
assert pregunta == "Soy Sofía. ¿Me llevan mi pastel el sábado a las 5? Es en Coyoacán."
assert "sábado" in mensaje and "Coyoacán" in mensaje and "15:00" in decide and "18:00" in decide and "95" in decide
assert "95 pesos" in respuesta and "Sofía" in respuesta
ag = json.loads((CURSO / "datos/agenda_rayo.json").read_text(encoding="utf-8"))
sab = ag["sábado"]
libres = [h for h, e in sab.items() if e == "libre"]
assert libres == ["15:00", "18:00"] and sab["17:00"].startswith("ocupada") and ag["precio_por_zona"]["Coyoacán"] == 95
quien = lambda e: "" if e == "libre" else e.split("(", 1)[1].split(",")[0].split(")")[0]
AGENDA = [[h, quien(e)] for h, e in sab.items()]                    # [hora, quién] del sábado; "" = libre
rayo = (CURSO / "miga/rayo_a2a.py").read_text(encoding="utf-8")
assert 'name="Rayo Envíos"' in rayo and 'name="Consultar horario de entrega"' in rayo and 'name="Consultar precio"' in rayo
assert "Y para quién es cada entrega ni siquiera le llega" in rayo

CPS = 55
TXT = {"hora": "16:40", "pregunta": pregunta, "aRayo": f"pide → pregunta_a_rayo «{mensaje}»", "mensaje": mensaje,
       "libres": "libres: " + ", ".join(libres), "decide": decide, "selloRayo": f"Rayo: {libres[0]} o {libres[1]} · ${ag['precio_por_zona']['Coyoacán']}",
       "respuesta": respuesta, "tarjetaNombre": "Rayo Envíos", "tarjetaQue": "paquetería de la CDMX",
       "tarjetaSabe": "horario de entrega · precio", "agenda": AGENDA}

# ------------------------------------------------------------------ las marcas, de la voz
s = lambda f, d=0.0: round(T(f).s + d, 3)
r = lambda x: round(x, 3)
lc = lambda x: len(x) / CPS
t_para, t_dos, t_msj, t_asi, t_esta, t_mcp = (s("para eso existe"), s("tiene dos piezas"), s("y los mensajes"), s("así pasó en"),
                                              s("esta es la agenda"), s("y mcp con"))
fin_A, ini_C, ini_M, ini_E = r(t_para - .35), r(t_msj - .35), r(t_mcp - .35), s("con a2a le", -.35)
fin_C = s("a las cinco ocupados", 1.0)          # la respuesta regresa y se sella; lo demás se ve en la corrida real
M = {"msg": -.12, "puntos": 2.3, "mundo": s("miga el agente", -.2), "tarjeta": s("las entregas las"), "pared": s("miga no ve"),
     "escribe": s("miga no llama"), "nota": s("tienen lugar el")}
M["t2"] = M["fin1"] = r(M["nota"] + 1.7)
M["llega"] = r(M["t2"] + .3)
M |= {"agenda": s("recorre su agenda"), "libres": s("las tres y"), "decide": s("su modelo decide"), "privado": s("también dice para")}
M["t3"] = M["fin2"] = s("y contesta a", -.2)
M["regresa"] = r(M["t3"] + .3)
# Miga escribe la respuesta mientras se ve la corrida (fuera de cuadro): al volver al dibujo ya está en su papel.
M["contesta"] = r(fin_C + 2)
M |= {"a2aCam": s("con a2a le"), "sale": s("mcp le da", -.1), "fin": P.dur}
assert M["nota"] > M["escribe"] + lc(TXT["aRayo"]) + .2, "el mensaje ya está escrito cuando sale la nota"
assert M["agenda"] > M["llega"] + 1.1 and M["decide"] + lc(decide) < M["privado"] + .5 and M["privado"] + 3 < M["t3"]
assert M["contesta"] > fin_C + 1 and M["contesta"] + lc(respuesta) < ini_E - 1 and M["sale"] > M["a2aCam"] + 5

# ------------------------------------------------------------------ los sonidos, con las mismas marcas que la escena
nfil = len(AGENDA)
SON_A = {"burbujas": [0.0], "vuelos": [M["mundo"]], "tarjetas": [M["tarjeta"]]}
SON_C = {"maquina": [[M["escribe"], r(M["escribe"] + lc(TXT["aRayo"]))], [M["decide"], r(M["decide"] + lc(decide))]],
         "vuelos": [M["nota"], M["regresa"]], "sellos": [M["libres"], r(M["regresa"] + 1.2)],
         "fichas": [r(M["agenda"] + .3 + .42 * k) for k in range(nfil)], "tarjetas": [M["privado"]]}
SON_E = {"vuelos": [M["sale"]], "burbujas": [r(M["sale"] + 1)]}
COMUN = dict(escena="a17", m=M, txt=TXT, cps_resp=CPS)

# ------------------------------------------------------------------ A · Miga no sabe; las entregas son de otro agente
P.grafico(0, r(fin_A + .5), "anim", etiqueta=DIBUJO, entra=0, sonidos=SON_A, **COMUN)
P.rotulo(r(M["mundo"] + .6), M["tarjeta"] - .2, "El modelo: la IA que lee y escribe texto.", "El modelo", chico=True)
P.rotulo(M["tarjeta"], M["pared"] - .2, "Rayo Envíos: otra empresa, con su propio agente.", "su propio agente", chico=True)

# ------------------------------------------------------------------ B · el protocolo (Linux Foundation) y la tarjeta servida
t_a2a, t_prot, t_emp, t_hoy, t_linux = s("a2a de agente"), s("un protocolo abierto"), s("que empezó google"), s("y hoy lleva"), s("la linux foundation")
P.plano(fin_A, r(t_emp - .2), lf, etiqueta="linuxfoundation.org · el comunicado (23 jun 2025)", fondo="#ffffff", corte="funde",
        cam=[F(lf, (L1[0], L1[1], max(l[2] for l in L[:7]), L7[3]), margen=.03, ancla=.8), F(lf, L3, margen=.05, t=t_a2a - .3, dur=.9),
             F(lf, (L7[0], L7[1], FIRMA[2], FIRMA[3]), ancla=.84, margen=.05, t=t_prot - .1, dur=.9)],
        resaltes=[(fin_A + .02, t_a2a + .2, aire(L3), .6), (t_a2a, t_prot + .1, aire(A2A), .62),
                  (t_prot, r(t_emp), aire(FIRMA, 12), .6)])
P.rotulo(r(fin_A + .3), t_prot - .15, "«La Linux Foundation lanza el proyecto Agent2Agent».", "Agent2Agent", chico=True)
P.plano(r(t_emp - .2), r(t_dos - .3), lfg, etiqueta="linuxfoundation.org · «created by Google»", fondo="#ffffff",
        cam=[F(lfg, G8, margen=.04), F(lfg, G8, margen=.08, t=t_emp + .5, dur=1.0),
             F(lfg, (G2[0], G2[1], G3[2], G3[3]), margen=.05, libre=False, t=t_hoy - .1, dur=1.0)],
        resaltes=[(t_emp - .2, t_hoy, aire(GOOGLE, 8), .6), (t_hoy, r(t_dos - .2), aire((G2[0], G2[1], G3[2], G3[3]), 8), .6),
                  (t_linux, r(t_dos - .2), aire(LINUX, 8), .3), (t_linux + .12, r(t_dos - .2), aire(FOUND, 8), .3)])
P.rotulo(t_prot, t_dos - .5, "«Un protocolo abierto creado por Google».", "creado por Google", chico=True)

a1, e1, f1 = tarj.orden("curl -s localhost:9999/.well-known/agent-card.json")
PT = [l.rstrip() for l in tarj._pantalla()]
ft = lambda txt, desde=0: next(i for i, l in enumerate(PT) if txt in l and i >= desde)
f_nom, f_desc, f_sk = ft('"name": "Rayo Envíos"'), ft('"description": "Agente'), ft('"skills": [')
f_n1, f_n2 = ft('"name": "Consultar horario'), ft('"name": "Consultar precio"')
t_tar, t_cada, t_lade, t_hab = s("la tarjeta cada"), s("cada agente publica"), s("la de rayo"), s("con dos habilidades")
P.plano(r(t_dos - .3), r(ini_C + .5), tarj, etiqueta="terminal · la tarjeta de Rayo, en /.well-known/agent-card.json",
        tmap=[(t_dos - .3, a1 - .05), (t_dos + .7, e1), (t_dos + .8, f1 + .05)],
        teclas=tarj.teclas("curl -s localhost:9999/.well-known/agent-card.json"),
        cam=[tarj.vista(0, 6, 0, 61, margen=.01, ancla=.3, libre=True),
             tarj.vista(f_nom, f_desc + 2, 0, 58, t=t_lade - .3, dur=1.0, margen=.01, ancla=.3, libre=True),
             tarj.vista(f_sk, f_n2 + 1, 4, 62, t=t_hab - .3, dur=1.2, margen=.01, libre=True)],
        resaltes=[(t_tar, t_lade - .1, tarj.caja_de("/.well-known/agent-card.json"), .35),
                  (t_lade, t_hab - .1, tarj.renglon('"name": "Rayo Envíos"', c0=4), .35),
                  (t_lade + .3, t_hab - .1, tarj.caja(f_desc, 4, f_desc + 2, 58), .35),
                  (t_hab + .2, r(ini_C + .3), tarj.renglon('"name": "Consultar horario', c0=12), .35),
                  (t_hab + .5, r(ini_C + .3), tarj.renglon('"name": "Consultar precio"', c0=12), .35)])
P.rotulo(t_cada, t_lade - .2, "agent-card.json: la tarjeta, en una dirección fija.", "agent-card.json", chico=True)
P.rotulo(t_lade, t_hab - .2, "name y description: quién es.", "name y description", chico=True)
P.rotulo(t_hab, ini_C - .2, "skills: lo que sabe hacer.", "skills", chico=True)

# ------------------------------------------------------------------ C · el mensaje cruza, Rayo decide con su agenda, la respuesta regresa
P.grafico(ini_C, r(fin_C + .5), "anim", etiqueta=DIBUJO, sonidos=SON_C, **COMUN)
P.rotulo(s("le escribe con"), M["nota"] - .2, "No llama una función: le escribe en palabras.", "en palabras", chico=True)
P.rotulo(M["t3"], fin_C + .4, "Rayo contesta a su manera.", "a su manera", chico=True)

# ------------------------------------------------------------------ D · la prueba: la corrida y la agenda de Rayo
c_pide = P.aparece(corre, "pide   → pregunta_a_rayo")
t_tres, t_95, t_real, t_prop, t_prec = s("libre a las tres"), s("a coyoacán noventa"), s("corrida real y"), s("le propuso a"), s("con el precio")
P.plano(fin_C, r(t_esta - .3), corre, etiqueta=CORRE, tmap=[(fin_C, c_pide + .2)],
        cam=[corre.vista(f_pide, f_rec + 3, 0, 54, margen=.03, libre=True),
             corre.vista(f_pide, f_fin, 0, 54, t=t_asi - .1, dur=1.2, margen=.03, libre=True)],
        resaltes=[(fin_C + .1, t_prop - .1, corre.caja_de("17:00 estamos ocupados", desde=f_rec), .3),
                  (t_tres - .1, t_prop - .1, corre.caja_de("15:00 o 18:00", desde=f_rec), .3),
                  (t_95 - .1, t_prop - .1, corre.caja_de("95 pesos", desde=f_rec), .3),
                  (t_prop, r(t_esta - .5), corre.caja(f_resp, 0, f_fin - 1, 54), .4),
                  (t_prec, r(t_esta - .5), corre.caja_de("95 pesos", desde=f_resp), .3)])
P.rotulo(fin_C + .3, t_asi - .2, "pregunta_a_rayo: la herramienta que le escribe.", "pregunta_a_rayo", chico=True)
P.acento(t_asi + .1, "ok")

aa, ea, fa_ = agen.orden("cat datos/agenda_rayo.json")
av, ev, fv = agen.orden("ver miga/rayo_a2a.py")
PA = [l.rstrip() for l in agen._pantalla()]
fa = lambda txt, desde=0: next(i for i, l in enumerate(PA) if txt in l and i >= desde)
f_vie, f_sab, f_def, f_doc = fa('"viernes"'), fa('"sábado"'), fa("def agenda():"), fa("Y para quién es cada entrega")
t_flor, t_farm, t_mueb, t_ning = s("una florería"), s("una farmacia"), s("una mueblería"), s("ninguno de esos")
P.plano(r(t_esta - .3), r(ini_M + .5), agen, etiqueta="terminal · datos/agenda_rayo.json y miga/rayo_a2a.py",
        # el código se teclea rápido y SALE antes de resaltarlo (el resalte se pone sobre texto que ya está en pantalla)
        tmap=[(t_esta - .3, aa - .05), (t_esta + .4, ea + .05), (t_ning - .4, ea + .1), (t_ning - .35, av - .02), (t_ning + .1, ev + .02),
              (t_ning + .2, fv + .05)],
        teclas=agen.teclas("cat datos/agenda_rayo.json"),
        cam=[agen.vista(0, f_sab + 4, 0, 58, margen=.01, libre=True),
             # el docstring entero: el renglón 41 llega a la columna 69
             agen.vista(f_def, f_doc + 1, 5, 70, t=t_ning - .1, dur=.8, margen=.01, ancla=.3, libre=True)],
        resaltes=[(t_flor - .1, t_ning - .45, agen.caja_de("Florería Lirio"), .3),
                  (t_farm - .1, t_ning - .45, agen.caja_de("Farmacia del Parque"), .3),
                  (t_mueb - .1, t_ning - .45, agen.caja_de("Mueblería Roble"), .3),
                  (t_ning + .5, r(ini_M + .3), agen.caja(f_def + 1, 9, f_doc, 70), .4)])
assert t_ning + .2 < t_ning + .5 and ini_M + .5 - (t_ning + .2) > 2.9, (t_ning, ini_M)
P.rotulo(t_esta, t_ning - .2, "Para quién es cada entrega: solo en su agenda.", "solo en su agenda", chico=True)
P.rotulo(t_ning, ini_M - .2, "agenda(): a su modelo solo le pasa las horas.", "agenda()", chico=True)

# MCP, para comparar: la corrida de la tienda en línea, que usa dos herramientas servidas por MCP
mcp = P.term("mcp", AQUI.parent / "a16_mcp/cast/02_corre.cast")
PM = [l.rstrip() for l in mcp._pantalla()]
f_mp1 = next(i for i, l in enumerate(PM) if "pide   → catalogo {}" in l)
f_mr2 = next(i for i, l in enumerate(PM) if "recibe ← viernes" in l)
c_mp = P.aparece(mcp, "pide   → catalogo {}")
t_usa, t_obe = s("usa una herramienta"), s("y ella obedece")
P.plano(ini_M, r(ini_E + .5), mcp, etiqueta="terminal · MCP · python lecciones/16_mcp.py", tmap=[(ini_M, c_mp + .3)],
        cam=[mcp.vista(f_mp1 - 2, f_mr2 + 1, 0, 54, margen=.03, libre=True), mcp.vista(f_mp1, f_mr2 + 1, 0, 54, t=t_usa - .2, dur=1.5, margen=.03, libre=True)],
        resaltes=[(t_usa, t_obe - .1, mcp.caja(f_mp1, 0, f_mp1 + 1, 46), .4), (t_obe, r(ini_E + .3), mcp.caja(f_mp1 + 2, 0, f_mr2 + 1, 54), .4)])
P.rotulo(ini_M + .1, t_usa - .2, "MCP: el enchufe estándar entre un agente y sus herramientas.", "MCP", chico=True)
P.rotulo(t_usa, ini_E - .2, "MCP: tu agente manda; la herramienta obedece.", "obedece", chico=True)

# ------------------------------------------------------------------ E · MCP manda; A2A pide
P.grafico(ini_E, P.dur, "anim", etiqueta=DIBUJO, sonidos=SON_E, **COMUN)
P.rotulo(s("con a2a le"), M["sale"] - .3, "A2A: otro agente decide qué te cuenta.", "decide", chico=True)
P.guarda()
print("A: 0 →", r(fin_A + .5), "· B:", fin_A, "→", r(ini_C + .5), "· C:", ini_C, "→", r(fin_C + .5), "· D:", fin_C, "→", r(ini_E + .5), "(MCP desde", ini_M, ")",
      "· E:", ini_E, "→", P.dur)
print("marcas:", json.dumps(M))
print("textos:", json.dumps({k: TXT[k] for k in ("aRayo", "decide", "selloRayo", "agenda")}, ensure_ascii=False))
