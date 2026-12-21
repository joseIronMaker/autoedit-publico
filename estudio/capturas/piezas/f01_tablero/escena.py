"""f01 · El tablero de la fábrica, con un trabajo real del producto de eventos. Cada plano es una captura real del
navegador (`c01_capturas.mjs`) y la voz decide cuándo se ve qué.

    PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/f01_tablero/escena.py            # vertical (TikTok)
    FORMATO=h PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/f01_tablero/escena.py  # horizontal (LinkedIn)

Las cajas están en píxeles de la captura (1440×900 a escala 2). Lo que NO se enseña y por eso se encuadra fuera: el costo
(la ficha «Costo» del panel, el renglón de datos de la cabecera del trabajo y «Costo por etapa») y un correo de prueba que
sale en la evidencia de un hallazgo (además va tapado).
"""
import json
import os
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
import edl  # noqa: E402
from edl import Pieza  # noqa: E402

H = os.environ.get("FORMATO", "v") == "h"
VPX = (72, 164, 1108, 872) if H else edl.VP                     # horizontal: ventana a la izquierda, frase a la derecha
P = Pieza(AQUI, "f01h" if H else "f01", "EL TABLERO", "El tablero", serie="SOFTWARE FACTORY BY ANGEL", publico="f01")
T = P.T
C = json.loads((AQUI / "web/cajas.json").read_text())


def caja(nombre, clave, i=0):
    return tuple(C[nombre][clave][i]["c"])


def K(cap, v, h=None, **k):
    """Clave de cámara: la caja de la versión vertical, o la de la horizontal si se da una."""
    k.setdefault("margen", 0)
    return cap.vista(vp=VPX, caja=(h or v) if H else v, **k)


def plano(*a, **k):
    if H:
        k["vp"] = VPX
    return P.plano(*a, **k)


def fotos(nombre):
    d = AQUI / "web" / nombre
    F = json.loads((d / "tiempos.json").read_text())
    return [(f["t"], d / f["archivo"]) for f in F], {f["marca"]: f["t"] for f in F if f.get("marca")}


# ------------------------------------------------------------------ capturas
rondas = P.imagen("rondas", AQUI / "web/rondas.png")
panel = P.imagen("panel", AQUI / "web/panel.png")
_f, M_ENTRA = fotos("entra")
entra = P.serie("entra", _f)
_f, M_METAS = fotos("metas")
metas = P.serie("metas", _f)
_f, M_CAD = fotos("cadena")
cadena = P.serie("cadena", _f)

COL = [caja("rondas", "columnas", i) for i in range(9)]            # (vacía), Puerta, verificación, refutación, código, seguridad, interfaz, Hallazgos, Ya atendidos
FILA = [caja("rondas", "filas", i) for i in range(10)]             # Ronda 1 … Ronda 10
Y0, Y1 = COL[0][1], FILA[9][3]                                     # la tabla, de su encabezado a la ronda 10


def col(i, f0=0, f1=9, cabeza=False):
    return (COL[i][0], COL[i][1] if cabeza else FILA[f0][1], COL[i][2], FILA[f1][3])


def celda(f, c):
    return (COL[c][0] + 14, FILA[f][1] + 12, COL[c][2] - 14, FILA[f][3] - 12)


def alto(w):
    return w * VPX[3] / VPX[2]                                     # lo que se ve de alto con ese ancho


def X(v, h, **k):
    """Clave de cámara directa: (centro x, borde de arriba, ancho) de la vertical y de la horizontal."""
    cx, arriba, w = h if H else v
    return {"cx": cx, "cy": round(arriba + alto(w) / 2, 1), "w": w, **k}


# ------------------------------------------------------------------ 1 · el gancho: nueve veces en verde, siete regresos
t_nueve, t_y, t_reg, t_es = T("nueve veces").s, T("y siete de").s, T("lo regresaron").s, T("es el tablero").s
izq = (474, Y0, 1257, Y0 + 940)                                    # Ronda | Puerta | verificación, de la ronda 1 a la 9
rev3 = (975, Y0, 1805, Y0 + 996)                                   # verificación | refutación | código
ancha = (520, Y0 - 10, 1810, Y1 + 10)                              # horizontal: de «Ronda» a «código», las diez rondas
rev5 = (960, Y0 - 10, 2240, Y1 + 10)                               # horizontal: los cinco revisores
plano(0, t_es, rondas, etiqueta="navegador · mi tablero · un trabajo real",
      cam=[K(rondas, (420, Y0 - 60, 1500, Y1 + 80), (500, Y0 - 30, 1900, Y1 + 30)),
           K(rondas, izq, ancha, t=.12, dur=1.3),
           K(rondas, (474, Y1 - 940, 1257, Y1), (520, Y0 + 10, 1810, Y1 + 30), t=1.5, dur=2.2),
           K(rondas, (975, Y1 - 940, 1805, Y1), rev5, t=t_y - .25, dur=1.5)],
      resaltes=[(t_nueve - .05, t_y - .2, col(1, 1, 9), .5), (t_reg - .1, t_es - .15, (COL[2][0], FILA[1][1], COL[4][2], FILA[8][3]), .3)])
P.rotulo(t_nueve, t_y - .15, "Pasó las pruebas 9 veces.", "9 veces")
P.rotulo(t_y + .1, t_es - .2, "7 de 9: lo regresaron.", "lo regresaron")

# ------------------------------------------------------------------ 2 · el tablero: en mi máquina y con contraseña
t_corre, t_seentra, t_ad = T("corre en mi").s, T("y se entra").s, T("adentro agentes de").s
marca = (60, 50, 760, 240)                                         # «Software Factory by Angel»
forma = (1640, 500, 2440, 1290)                                    # «Inicia sesión»: usuario, contraseña, Entrar
plano(t_es, t_ad, entra, tmap=[(t_es, 0), (t_corre - .1, 0), (t_seentra, M_ENTRA["clave"]), (t_ad - .45, M_ENTRA["entrar"] - .05), (t_ad - .2, M_ENTRA["entrar"] + .02)],
      etiqueta="navegador · localhost · la puerta del tablero",
      cam=[K(entra, (40, 40, 1000, 1150), (40, 40, 1180, 940)), K(entra, (40, 60, 900, 1000), (40, 60, 1140, 900), t=t_es + .2, dur=2.0),
           K(entra, forma, (1560, 470, 2520, 1300), t=t_corre - .35, dur=1.3, margen=.04)],
      resaltes=[(t_es + .5, t_corre - .4, marca, .35)])
P.rotulo(t_es + .3, t_corre - .2, "El tablero de mi fábrica de software", "mi fábrica", chico=True)
P.rotulo(t_corre, t_ad - .2, "En mi máquina. Con contraseña.", "Con contraseña")

# ------------------------------------------------------------------ 3 · adentro: un producto real
t_prod, t_sitio, t_cada = T("construyen un producto").s, T("el sitio de").s, T("cada petición recorre").s
cuenta = (520, 220, 1424, 270)                                     # «21 trabajos en total. 2 siguen en la línea y 18 ya se fusionaron.»
plano(t_ad, t_cada, panel, etiqueta="navegador · el panel del producto de eventos",
      cam=[K(panel, (0, 0, 1000, 640), (0, 0, 1460, 640)), K(panel, (500, 140, 1440, 600), (480, 120, 1900, 610), t=t_prod - .3, dur=1.4),
           K(panel, (510, 150, 1430, 600), (500, 130, 1880, 600), t=t_sitio, dur=2.4)],
      resaltes=[(t_sitio + .2, t_cada - .2, cuenta, .3)])
P.rotulo(t_ad + .2, t_sitio - .15, "Agentes de Claude Code construyen un producto real", "un producto real", chico=True)
P.rotulo(t_sitio + .1, t_cada - .2, "21 trabajos. 18 ya fusionados.", "18 ya fusionados")

# ------------------------------------------------------------------ 4 · la línea, estación por estación, y la puerta
EST = [caja("panel", "estaciones", i) for i in range(7)]           # Recepción, Spec, Construcción, Puerta, Revisión, Aprobación, Salida
t_rec, t_spec, t_cons, t_pta, t_rev, t_apr = (T("recepción spec construcción").s, T("spec construcción puerta").s, T("construcción puerta revisión").s,
                                              T("puerta revisión y").s, T("revisión y aprobación").s, T("aprobación").s)
t_lap, t_script, t_pero = T("la puerta son").s, T("las corre un").s, T("pero pasar la").s
LIN = 610                                                          # debajo de las fichas de arriba (ahí está el costo, que no se enseña)


def nombre(i):                                                     # el nombre de la estación y lo que hace
    return (EST[i][0], EST[i][1], min(EST[i][2] - 10, EST[i][0] + 400), EST[i][1] + 190)


plano(t_cada, t_pero, panel, etiqueta="navegador · el panel · «La línea»",
      cam=[X((1040, LIN, 980), (1205, LIN, 1350)), X((1790, LIN, 980), (1700, LIN, 1350), t=t_cons - .3, dur=1.3), X((2300, LIN, 980), (2130, LIN, 1350), t=t_rev - .3, dur=1.2),
           X((2150, 690, 760), (2260, 650, 980), t=t_lap - .35, dur=1.2), X((2125, 700, 700), (2235, 660, 920), t=t_script, dur=2.6)],
      resaltes=[(t_rec, t_spec - .05, nombre(0), .25), (t_spec, t_cons - .05, nombre(1), .25), (t_cons, t_pta - .05, nombre(2), .25), (t_pta, t_rev - .05, nombre(3), .25),
                (t_rev, t_apr - .05, nombre(4), .25), (t_apr, t_apr + 1.0, nombre(5), .25), (t_script, t_pero - .2, nombre(3), .45)])
P.rotulo(t_cada + .2, t_lap - .2, "recepción → spec → construcción → puerta → revisión → aprobación", "puerta", chico=True)
P.rotulo(t_lap + .1, t_pero - .2, "La puerta: un script, sin agentes", "sin agentes", chico=True)

# ------------------------------------------------------------------ 5 · pasar la puerta no es terminar: cinco revisores
t_desp, t_noesc, t_uno, t_otro, t_r2 = T("después vienen cinco").s, T("que no escribieron").s, T("uno verifica cada").s, T("otro intenta demostrar").s, T("en la ronda dos").s
plano(t_pero, t_r2, rondas, etiqueta="navegador · el trabajo 016 de eventos · sus rondas",
      cam=[K(rondas, izq, ancha), K(rondas, rev3, rev5, t=t_desp - .3, dur=1.3), K(rondas, (1410, Y0, 2240, Y0 + 996), (980, Y0 - 10, 2250, Y1 + 10), t=t_noesc - .1, dur=1.7),
           K(rondas, rev3, rev5, t=t_uno - .45, dur=1.2)],
      resaltes=[(t_pero + .2, t_desp - .25, col(1, 1, 9), .45), (t_desp + .3, t_uno - .5, (COL[2][0], COL[2][1], COL[6][2], COL[2][3]), .3),
                (t_uno, t_otro - .1, col(2, 0, 9, cabeza=True), .45), (t_otro, t_r2 - .15, col(3, 0, 9, cabeza=True), .45)])
P.rotulo(t_pero, t_desp - .2, "Pasar la puerta no es terminar.", "no es terminar")
P.rotulo(t_desp + .3, t_r2 - .2, "5 revisores que no escribieron el código", "5 revisores", chico=True)

# ------------------------------------------------------------------ 6 · ronda 2: cinco fallas reales, las cinco arregladas
t_fallas, t_arr, t_r3 = T("cinco fallas reales").s, T("se arreglaron las").s, T("y en la ronda tres").s
plano(t_r2, t_r3, rondas, etiqueta="navegador · el trabajo 016 · hallazgos de cada ronda",
      cam=[K(rondas, (1960, Y0, 2830, Y0 + 900), (1500, Y0 - 10, 2830, Y1 + 10)), K(rondas, (2000, Y0, 2830, Y0 + 760), (1700, Y0 - 10, 2830, Y0 + 860), t=t_r2 + .2, dur=2.4)],
      resaltes=[(t_fallas - .1, t_arr - .1, celda(1, 7), .5), (t_arr, t_r3 - .15, celda(2, 8), .5)])
P.rotulo(t_r2 + .2, t_arr - .1, "Ronda 2: 5 fallas reales", "5 fallas reales")
P.rotulo(t_arr, t_r3 - .2, "Se arreglaron las 5.", "las 5")

# ------------------------------------------------------------------ 7 · la meta que pasaba y dejó de pasar
t_meta, t_dejo, t_son = T("una meta que").s, T("dejó de pasar").s, T("son noventa metas").s
TR = [tuple(c["c"]) for c in C["tropezo"]["celdas"]]               # [0] «Historia 6»; [1] US6.2; [2] lo que pide; [3..11] R2…R10; [12] cómo quedó
tt = M_METAS["tropezo"] + .05
plano(t_r3, t_son, metas, tmap=[(t_r3, tt)], etiqueta="navegador · trabajo 016 · la meta que tropezó",
      cam=[X((2330, 470, 1010), (2160, 470, 1340)), X((2335, 480, 960), (2190, 480, 1260), t=t_meta - .1, dur=1.8)],
      resaltes=[(t_r3 + .4, t_meta - .2, (1932, 524, 2447, 586), .3), (t_dejo - .15, t_son - .15, (TR[4][0] + 8, TR[4][1] + 40, TR[4][2] - 8, TR[4][3] - 40), .5)])
P.rotulo(t_r3 + .2, t_dejo - .2, "Pasaba en la ronda 2…", "ronda 2", chico=True)
P.rotulo(t_dejo - .1, t_son - .2, "…y en la 3, ya no.", "ya no")

# ------------------------------------------------------------------ 8 · noventa metas, cada una en cada ronda (la rueda de verdad)
t_cadau, t_nada = T("cada una se").s, T("y nada se").s
plano(t_son, t_nada, metas, tmap=[(t_son, 0), (t_son + .9, 0.02), (t_nada, M_METAS["vuelta"] - .12)], etiqueta="navegador · trabajo 016 · sus 90 metas",
      cam=[K(metas, (520, 360, 1500, 700), (520, 360, 1960, 700)), X((2326, 470, 1000), (2005, 480, 1650), t=t_son + .7, dur=1.5)],
      resaltes=[(t_son + .15, t_son + .8, (916, 382, 1104, 448), .4)])
P.rotulo(t_son + .1, t_nada - .2, "90 metas, revisadas en cada ronda", "90 metas", chico=True)

# ------------------------------------------------------------------ 9 · el grafo entero, y de cerca hasta un hallazgo
t_grafo, t_mil, t_hall, t_quien, t_arreglo, t_diez = (T("en un grafo").s, T("mil novecientos ocho").s, T("cada hallazgo con").s, T("con quién lo").s,
                                                      T("y el arreglo").s, T("diez rondas después").s)
lienzo = caja("cadena", "lienzo")
todo1908 = (572, 494, 760, 548)                                    # el botón «Todo 1908»
nodo, arreglo = caja("cadena_nodo", "nodo"), tuple(C["cadena_nodo"]["encendidos"][2]["c"])
insp = caja("cadena_nodo", "inspector")
t_cerca = t_quien - .1
cerca = X((1100, 440, 1100), (1300, 440, 1560))
plano(t_nada, t_cerca, cadena, tmap=[(t_nada, 0), (t_hall - .5, M_CAD["entero"] + .3), (t_cerca, M_CAD["cerca"])],
      etiqueta="navegador · «Cadenas»: el grafo del trabajo 016",
      cam=[X((1080, 400, 1100), (1304, 430, 1560)), X((1530, 400, 1100), (1304, 440, 1500), t=t_nada + .3, dur=2.4),
           K(cadena, (540, 470, 1340, 1150), (540, 470, 1700, 1250), t=t_mil - .5, dur=1.2), {**cerca, "t": t_hall - .6, "dur": 1.2}],
      resaltes=[(t_mil - .1, t_hall - .7, todo1908, .35)])
P.rotulo(t_grafo, t_hall - .3, "Un grafo de 1908 nodos", "1908 nodos")
correo = [(tuple(c["c"]), "#ffffff") for c in C["cadena_nodo"].get("correos", [])]
correo = [((x0 - 12, y0 - 6, x1 + 12, y1 + 6), color) for (x0, y0, x1, y1), color in correo]
plano(t_cerca, t_diez, cadena, tmap=[(t_cerca, M_CAD["cerca"]), (t_cerca + .25, M_CAD["nodo"] + .05)], etiqueta="navegador · «Cadenas»: un hallazgo y su arreglo", tapas=correo,
      cam=[cerca, K(cadena, (nodo[0] - 40, nodo[1] - 30, arreglo[2] + 30, nodo[3] + 700), (nodo[0] - 80, nodo[1] - 30, arreglo[2] + 420, nodo[3] + 600), t=t_cerca + .2, dur=1.4),
           X((2450, 440, 720), (2380, 440, 1000), t=t_arreglo + 1.2, dur=1.4)],
      resaltes=[(t_quien + .2, t_arreglo - .1, nodo, .35), (t_arreglo + .1, t_arreglo + 1.1, arreglo, .35)])
P.rotulo(t_quien, t_diez - .2, "Cada hallazgo: quién lo encontró y su arreglo", "su arreglo", chico=True)

# ------------------------------------------------------------------ 10 · diez rondas después: doce de doce, fusionado
t_doce, t_los, t_ent, t_fus, t_verde = T("doce hallazgos reales").s, T("los doce atendidos").s, T("y entonces sí").s, T("fusionado").s, T("las pruebas en verde").s
SP = [tuple(c["c"]) for c in C["rondas"]["spec_filas"]]            # dt/dd de «Contra su spec»: [1] Metas, [3] Hallazgos, [11] Cadena
spec = caja("rondas", "spec")
plano(t_diez, t_ent - .1, rondas, etiqueta="navegador · el trabajo 016 · contra su spec",
      cam=[K(rondas, (474, FILA[9][3] - 700, 1420, FILA[9][3] + 240), (520, FILA[5][1], 1810, FILA[9][3] + 200)),
           K(rondas, (spec[0] - 10, spec[1] - 30, spec[2] + 10, spec[3] + 60), (spec[0] - 10, spec[1] - 20, spec[2] + 10, spec[3] + 20), t=t_diez + .5, dur=1.5)],
      resaltes=[(t_diez + .05, t_diez + .8, (FILA[9][0], FILA[9][1], COL[2][2], FILA[9][3]), .3), (t_doce, t_ent - .25, (SP[3][0] - 10, SP[3][1] + 6, SP[3][2], SP[3][1] + 92), .5)])
P.rotulo(t_doce, t_ent - .2, "12 hallazgos reales, 12 atendidos", "12 atendidos", chico=True)
plano(t_ent - .1, t_verde, rondas, etiqueta="navegador · el trabajo 016 · fusionado en la ronda 10",
      cam=[X((1170, 0, 1340), (1210, 0, 1400)), X((1180, 30, 1290), (1200, 20, 1340), t=t_fus - .35, dur=1.6)],
      resaltes=[(t_fus, t_verde - .2, (1160, 296, 1820, 342), .4)])
P.rotulo(t_fus - .05, t_verde - .2, "Y entonces sí: fusionado.", "fusionado")

# ------------------------------------------------------------------ 11 · en verde no es «está bien»
t_nod, t_por = T("no dicen que").s, T("por eso aquí").s
plano(t_verde, t_por, rondas, etiqueta="navegador · el trabajo 016 · la puerta y sus revisores",
      cam=[K(rondas, (474, Y0 - 20, 1500, Y1 + 40), ancha), K(rondas, rev3, rev5, t=t_nod - .4, dur=1.6)],
      resaltes=[(t_verde + .5, t_nod - .2, col(1, 1, 9), .45), (t_nod + .1, t_por - .2, (COL[2][0], FILA[1][1], COL[4][2], FILA[8][3]), .3)])
P.rotulo(t_verde + .2, t_nod - .15, "En verde: funciona.", "funciona")
P.rotulo(t_nod, t_por - .2, "No dice que esté bien.", "esté bien")

# ------------------------------------------------------------------ 12 · cierre: la marca y la línea completa
t_quienc = T("quien construye nunca").s
plano(t_por, P.dur, entra, tmap=[(t_por, 0)], etiqueta="navegador · Software Factory by Angel", corte="funde",
      cam=[K(entra, (30, 30, 1100, 1420)) if not H else X(None, (590, 20, 1160)), K(entra, (40, 40, 940, 1420), t=t_por + .3, dur=4.2) if not H else X(None, (590, 450, 1160), t=t_por + .6, dur=3.6)])
P.rotulo(t_quienc - .05, P.dur - 1.2, "Quien construye nunca tiene la última palabra.", "la última palabra", chico=True)

# ------------------------------------------------------------------ el sonido de la historia
P.acento(t_nueve, "ok")
P.acento(t_reg, "rechazo")
P.acento(t_ad - .2, "ok")
P.acento(t_fallas, "dato")
P.acento(t_dejo, "rechazo")
P.acento(t_mil, "dato")
P.acento(t_fus, "fusion")
if H:
    P.g["pie"] = ["Software Factory by Angel", "capturas reales del navegador", "datos de un producto real"]
P.guarda()

if H:                                                              # la versión horizontal usa el reproductor de la ventana a la izquierda
    d = edl.REMOTION / "src/pordentro/f01h"
    (d / "index.ts").write_text(
        'import React from "react";\nimport { Composition, registerRoot } from "remotion";\nimport { ApexJugador } from "../ApexJugador";\n'
        'import guion from "./planos.json";\n\n'
        'const Raiz: React.FC = () => React.createElement(Composition, { id: "F01H", component: ApexJugador as any, width: 1920, height: 1080, fps: 30,\n'
        '  durationInFrames: Math.ceil((guion as any).dur * 30), defaultProps: { guion: guion as any } });\nregisterRoot(Raiz);\n', encoding="utf-8")
print(("f01h" if H else "f01"), "planos:", len(P.g["planos"]), "rótulos:", len(P.g["rotulos"]), "dur:", P.dur)
