"""f02 · «Foto o no pasó»: qué es la fábrica de software, contado con una petición real del producto de eventos.

    PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/f02_foto/escena.py <copia congelada de eventos>

Método mixto. Lo que existe se enseña con su captura: las fotos que tomaron los agentes (salen de `factory/jobs/*/round-N/
evidence/` de la copia congelada), la terminal (`c01_terminal.py`) y el tablero (`c02_tablero.mjs`). Lo que no se puede
capturar (la línea, quién toca la petición, el plano de la fábrica entera) es dibujo (`anim/f02.ts`) y su rótulo lo dice;
dentro del dibujo las fotos siguen siendo las reales.

Lo que NO se enseña: el teléfono de la persona de prueba (va tapado con una barra en la copia de cada foto), el correo de
la cuenta de prueba del panel (no se usa ninguna pantalla del panel con sesión) y los costos del tablero (se encuadran fuera).
"""
import json
import sys
from pathlib import Path

from PIL import Image, ImageDraw

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from edl import Pieza  # noqa: E402

COPIA = Path(sys.argv[1]) if len(sys.argv) > 1 else None
FOTOS = AQUI / "web/fotos"
FOTOS.mkdir(parents=True, exist_ok=True)
J = "factory/jobs/"
R1, R5 = J + "012-el-chat-pide-nombre/round-1/evidence/", J + "012-el-chat-pide-nombre/round-5/evidence/"
# nombre → (foto del agente, barras que tapan el teléfono de prueba: (x, y, ancho, alto, color))
ORIGEN = {
    "portada": (J + "008-home-de-la-comunidad/round-2/evidence/ui-1280-arriba.png", []),
    "calendario": (J + "001-calendario-publico-de-eventos/round-5/evidence/ui-eventos-1280.png", []),
    "celular": (J + "008-home-de-la-comunidad/round-2/evidence/ui-360-arriba.png", []),
    "evento": (J + "001-calendario-publico-de-eventos/round-5/evidence/ui-landing-ia-1280.png", []),
    "chatcel": (J + "010-acerca-el-aspecto-del/round-2/evidence/ui-home-360-abierto-toque.png", []),
    "panel": (J + "002-panel-del-equipo-para/round-9/evidence/US1.1-entrar.png", []),
    "cursos": (J + "005-promover-los-cursos-de/round-4/evidence/ui-landing-bootcamp-cursos-1280.png", []),
    "chat": (J + "010-acerca-el-aspecto-del/round-2/evidence/ui-landing-1280-abierto.png", []),
    "oferta": (R1 + "US1.1-oferta-1280.png", []),
    "areas": (R1 + "ui-1280-areas.png", [(1104, 238, 108, 30, "#6f7fa6")]),
    "aviso": (R1 + "US1.4-aviso.png", [(1106, 314, 104, 30, "#6f7fa6")]),
    "resumen": (R1 + "US1.5-resumen.png", [(974, 500, 100, 26, "#9aa3b2")]),
    "unida": (R1 + "E4-doble-clic-acepto.png", [(974, 431, 100, 26, "#9aa3b2")]),
    "final": (R5 + "US1.5-resumen.png", [(974, 494, 100, 26, "#9aa3b2")]),
}
if COPIA:                                                           # las copias (con la barra) se rehacen de la copia congelada
    for nombre, (ruta, barras) in ORIGEN.items():
        im = Image.open(COPIA / ruta).convert("RGB")
        d = ImageDraw.Draw(im)
        for x, y, w, h, color in barras:
            d.rounded_rectangle((x, y, x + w, y + h), radius=6, fill=color)
        im.save(FOTOS / f"{nombre}.png")

P = Pieza(AQUI, "f02", "FOTO, O NO PASÓ", "Foto, o no pasó", serie="SOFTWARE FACTORY BY ANGEL")
T = P.T
C = json.loads((AQUI / "web/cajas.json").read_text())
foto = {n: P.imagen(n, FOTOS / f"{n}.png") for n in ORIGEN}
img = lambda *ns, **alias: {**{n: f"{foto[n].src}/0000.png" for n in ns}, **{k: f"{foto[v].src}/0000.png" for k, v in alias.items()}}
rondas = P.imagen("rondas", AQUI / "web/rondas.png")
fab = P.term("fabrica", AQUI / "cast/01_fabrica.cast")
eve = P.term("eventos", AQUI / "cast/02_eventos.cast")
DIBUJO = "dibujo · las fotos son capturas reales de los agentes"
SOLAPE = .45


def real(t0, t1, cap, antes=False, despues=False, **kw):
    """Un plano real junto a un dibujo. El dibujo se funde sobre la captura, no sobre el fondo: la captura ya está debajo
    cuando el dibujo se va (`antes`) y se queda mientras el siguiente entra (`despues`). El corte suena en su tiempo."""
    p = P.plano(t0 - SOLAPE if antes else t0, t1 + SOLAPE if despues else t1, cap, **kw)
    P.ev["cortes"][-1] = round(t0, 3)
    return p


def acerca(cap, fila, cols, t=None, dur=None, aire=118):
    """Clave de cámara: `cols` columnas a lo ancho con su margen, y la fila `fila` arriba de la ventana. El `aire` es lo que
    queda encima de ese renglón: la deriva de la cámara (Graficos.tsx) sube y baja hasta 4% del ancho, así que un renglón
    no se puede dejar justo fuera del borde; lo de arriba se tapa con `tapas` y el aire absorbe el vaivén."""
    x0, y0, x1, _ = cap.caja(fila, 0, fila, cols)
    w = (x1 - x0) * 1.12
    k = {"cx": (x0 + x1) / 2, "cy": y0 - aire + w * 1128 / 940 / 2, "w": w}
    if t is not None:
        k.update(t=t, dur=dur)
    return k


def dibujo_en(t):                                                    # un dibujo no es un plano, pero su entrada suena como corte
    P.ev["cortes"].append(round(t, 3))

# ------------------------------------------------------------------ las marcas: la voz decide cuándo pasa cada cosa
i17 = T("en este proyecto").i
m = dict(
    listo=T("listo ya quedó").s - .1, sello=T("la foto").s + .05,
    entra=T("entra una petición").s, sale=T("y sale el").s, hecho=T("hecho").s, probado=T("probado").s, revisado=T("revisado").s,
    rec=T("recepción la clasifica").s, riesgo=T("riesgo alto").s + .15,
    spec=T("otro agente la").s, metas=T("metas que se").s - .15, pregunta=T("y lo de negocio").s, q=T("la persona revisa").s, resp=T("sí con un").s,
    con=T("construcción el único").s, puerta=T("la puerta no").s, verde=T("en verde").s,
    rev=T("y entonces llegan").s, uno=T("uno busca errores").s, otro=T("otro huecos de").s,
    ver=T("y el verificador").s, abre=T("abre el sitio").s, usa=T("lo usa").s, foto1=T("le toma fotos").s, foto2=T("le toma fotos").s + .6,
    doble=T("doble clic").s + .1, segundo=T("ahí mismo").e + .05, tia=T("quién le da").s, quien=T("quién le da").s + .35, vuelta=T("diario").e + .2,
    apr=T("y por ser").s, persona=T("la última palabra").s + .5, mia=T("fue mía").s,
    # `cuida` va antes de la frase: la cámara ya camina a la columna durante la pausa
    mas=T("la fábrica entera").s, cuida=T("lo que la cuida").s - .45, recuerda=T("lo que recuerda").s, ninguna=T("y piezas que").s,
    listo2=T("listo ya quedó", desde=i17).s - .1, ahora=T("ahora sí").s,
)
m["aviso"] = max(m["foto2"] + .5, T("y da doble").s - .8)          # el aviso ya está a la vista cuando llega el doble clic
m["fotoX"] = m["segundo"] + .55
t_fotos = T("y estas son").s
for i in range(7):
    m[f"f{i}"] = round(t_fotos + .12 + i * .4, 3)
m = {k: round(v, 3) for k, v in m.items()}
DUR = P.dur

# ------------------------------------------------------------------ 1 · el gancho: «listo, ya quedó» · «¿y la foto?» · llueven las fotos
t_sitio = T("del sitio de").s
dibujo_en(0)
P.grafico(0, t_sitio, "fabrica", modo="gancho", m=m, entra=0, etiqueta=DIBUJO,
          imgs=img(g0="portada", g1="calendario", g2="celular", g3="evento", g4="chatcel", g5="panel", g6="cursos"),
          sonidos={"maquina": [[0, .44], [1.1, 2.1], [m["listo"], m["listo"] + 1.3]], "sellos": [m["sello"]], "tarjetas": [m[f"f{i}"] + .3 for i in range(7)]})
P.rotulo(T("en mi fábrica").s, T("aquí se le").s - .1, "En mi fábrica nadie le cree.", "nadie le cree")
P.rotulo(T("aquí se le").s, t_fotos - .15, "Aquí se le pide la foto.", "la foto")
P.rotulo(t_fotos + .2, t_sitio - .1, "Fotos reales, tomadas por agentes de IA.", "Fotos reales")

# ------------------------------------------------------------------ 2 · lo que construyó: tres fotos de los agentes, a ventana completa
t_def = T("una fábrica de software es").s
ta, tb = t_sitio + (t_def - t_sitio) * .34, t_sitio + (t_def - t_sitio) * .68
po, ca, ch = foto["portada"], foto["calendario"], foto["chat"]
# la portada mide 1280 × 800 y la ventana es más alta que ancha: se ve el titular entero (x 91–806) y lo que falta arriba y
# abajo es el mismo blanco de la página (la franja de abajo, donde asoman dos tarjetas a medias, va en blanco)
real(t_sitio, ta, po, antes=True, etiqueta="foto de un agente · la portada del sitio", fondo="#ffffff", tapas=[((0, 778, 1280, 800), "#ffffff")],
     cam=[{"cx": 460, "cy": 400, "w": 772}, {"t": t_sitio + .1, "cx": 458, "cy": 400, "w": 748, "dur": 1.6}])
P.plano(ta, tb, ca, etiqueta="foto de un agente · el calendario de eventos",
        cam=[ca.vista(caja=(40, 380, 1230, 1100), libre=True), ca.vista(caja=(40, 560, 1230, 1280), t=ta + .1, dur=1.4, libre=True)])
real(tb, t_def, ch, despues=True, etiqueta="foto de un agente · el chat que contesta dudas",
        cam=[{"cx": 947, "cy": 400, "w": 667}, {"t": tb + .1, "cx": 980, "cy": 440, "w": 600, "dur": 1.4}])
P.rotulo(t_sitio + .15, t_def - .15, "El sitio de eventos de una escuela de negocios", "una escuela de negocios", chico=True)

# ------------------------------------------------------------------ 3 · la definición: la línea entera, de una pasada
t_pet = T("sigue una petición").s
dibujo_en(t_def)
P.grafico(t_def, t_pet, "fabrica", modo="linea", m=m, etiqueta="dibujo · la línea de la fábrica", imgs=img("oferta", "areas", "aviso", "resumen", "unida", "final"),
          sonidos={"vuelos": [t_def + .2, m["entra"] - .55, m["sale"] - .45], "tarjetas": [m["entra"] + .3], "sellos": [m["hecho"], m["probado"], m["revisado"]]})
P.rotulo(t_def + .2, m["entra"] - .2, "Una línea de producción de agentes", "línea de producción", chico=True)
P.rotulo(m["entra"], m["sale"] - .15, "Entra una petición, en español.", "una petición")
P.rotulo(m["sale"], t_pet - .15, "Sale el cambio: hecho, probado y revisado.", "hecho, probado y revisado", chico=True)

# ------------------------------------------------------------------ 4 · la petición real, en su archivo
a1, e1, f1 = eve.orden("grep -o")
fr, _ = eve.busca("Sus palabras", t=f1 + .2, desde=1)
t_nom = T("pide nombre y").s
real(t_pet, m["rec"], eve, antes=True, despues=True, tmap=[(t_pet, a1 + .3), (t_nom - .3, e1), (t_nom - .1, f1 + .15)], teclas=eve.teclas("grep -o"),
        etiqueta="terminal real · el archivo de la petición 012",
        cam=[eve.vista(0, fr + 5, 0, 54), eve.vista(0, fr + 2, 0, 54, t=t_nom - .2, dur=1.6)],
        resaltes=[(t_nom + .1, m["rec"] - .1, eve.caja(fr, 0, fr, 37), .45)])
P.rotulo(t_nom, m["rec"] - .15, "«Pide nombre y celular»", "nombre y celular")

# ------------------------------------------------------------------ 5 · el recorrido: recepción → spec → construcción → puerta → revisión → el doble clic
t_real = max(T("y la persona").s - .1, m["fotoX"] + .25)
IM = img("oferta", "areas", "aviso", "resumen", "unida", "final")
dibujo_en(m["rec"])
P.grafico(m["rec"], t_real, "fabrica", modo="recorrido", m=m, etiqueta=DIBUJO, imgs=IM, sale=.3,
          sonidos={"maquina": [[m["rec"] + .35, m["riesgo"]], [m["spec"] + .6, m["pregunta"] - .1], [m["con"] + .35, m["puerta"] - .5], [m["uno"], m["otro"]], [m["otro"], m["ver"] - .2]],
                   "sellos": [m["riesgo"], m["resp"] + .55, m["puerta"] - .45, m["verde"] + .15],
                   "vuelos": [m["spec"] - .25, m["con"] - .25, m["puerta"] - .25, m["rev"] - .75, m["ver"] - .1, m["pregunta"]],
                   "tarjetas": [m["resp"] + .2, m["foto1"] + .5, m["foto2"] + .5, m["fotoX"] + .5],
                   "teclas": [m["usa"], m["doble"], m["segundo"], m["foto1"], m["foto2"], m["fotoX"]]})
P.acento(m["verde"], "ok")
P.acento(m["fotoX"] + .65, "rechazo")
P.rotulo(m["rec"] + .3, m["spec"] - .2, "Recepción: riesgo alto", "riesgo alto")
P.rotulo(m["pregunta"], m["con"] - .2, "Lo de negocio lo decide el dueño.", "el dueño")
P.rotulo(m["con"] + .2, m["puerta"] - .2, "Un solo puesto escribe código.", "Un solo puesto")
P.rotulo(m["puerta"] + .9, m["rev"] - .2, "A un script no se le convence.", "no se le convence")
P.rotulo(m["rev"] + .2, m["ver"] - .2, "Los que no escribieron nada", "no escribieron nada")
P.rotulo(m["abre"], m["aviso"] - .2, "Un navegador de verdad. Y fotos.", "de verdad")
P.rotulo(m["doble"] + .5, m["segundo"] - .1, "El botón nuevo aparece ahí mismo.", "ahí mismo")
P.rotulo(m["segundo"] + .1, t_real + 1.1, "3,331 pruebas en verde. Y aun así.", "Y aun así")

# la prueba: la foto real del verificador, a ventana completa
un = foto["unida"]
real(t_real, m["tia"], un, antes=True, despues=True, etiqueta="foto del verificador · E4-doble-clic-acepto.png",
        cam=[un.vista(caja=(852, 130, 1260, 780)), un.vista(caja=(866, 280, 1232, 700), t=t_real + .5, dur=2.2)],
        resaltes=[(t_real + 1.1, m["tia"] - .1, (878, 546, 1222, 678), .4)])
P.rotulo(t_real + 1.2, m["tia"] - .15, "Inscrita sin revisar sus datos", "sin revisar")

# ------------------------------------------------------------------ 6 · la tía
t_vuelta = T("de vuelta a").s
dibujo_en(m["tia"])
P.grafico(m["tia"], t_vuelta, "fabrica", modo="recorrido", m=m, etiqueta=DIBUJO, imgs=IM, entra=.2, sale=.2,
          sonidos={"sellos": [m["tia"] + .45], "teclas": [m["quien"] + i * 1.05 + d for i in range(4) for d in (0, .16)], "vuelos": [m["vuelta"]]})
P.rotulo(T("tu tía").s, t_vuelta - .15, "Tu tía. Diario.", "Tu tía")

# ------------------------------------------------------------------ 7 · cinco rondas: el tablero real del trabajo 012
# La tabla mide 2292 px y la ventana enseña 960: la cámara la recorre. A la izquierda, la ronda 1 (la regresan el verificador y
# otros tres); a la derecha, quién la siguió regresando (el de código, tres rondas más) y la 5, donde nadie encontró nada.
# Arriba de y 342 y abajo de y 1936 están los costos del trabajo: la cámara no llega (se queda entre 364 y 1516).
t_cinco, t_nada = T("cinco rondas").s, T("hasta que ningún").s
caja_r = lambda k, i=0: tuple(C["rondas"][k][i]["c"])
fila = lambda i, xa, xb: (xa, caja_r("filas", i)[1] + 8, xb, caja_r("filas", i)[3] - 8)
xi, xm, xd = caja_r("tabla")[0], caja_r("columnas", 4)[0], caja_r("columnas", 7)[2]         # el borde, donde empieza «código», donde acaba «Hallazgos»
real(t_vuelta, m["apr"], rondas, antes=True, despues=True, etiqueta="tablero real · el trabajo 012, ronda por ronda",
     cam=[{"cx": xi + 470, "cy": 940, "w": 960}, {"t": t_cinco - .2, "cx": xd - 468, "cy": 940, "w": 960, "dur": 1.5}],
     resaltes=[(t_vuelta + .45, t_cinco - .25, fila(0, xi + 10, xm + 12), .3), (t_nada, m["apr"] - .1, fila(4, xm - 8, xd - 6), .35)])
P.rotulo(t_vuelta + .2, t_cinco - .15, "Ronda 1: la regresan.", "la regresan")
P.rotulo(t_cinco, t_nada - .1, "Cinco rondas", "Cinco")
P.rotulo(t_nada, m["apr"] - .15, "Ronda 5: nadie encontró nada.", "nadie encontró nada")
P.acento(t_nada + .15, "ok")
fi = foto["final"]

# ------------------------------------------------------------------ 8 · aprobación: la última palabra es de una persona
t_linea = T("esa fue la").s
dibujo_en(m["apr"])
P.grafico(m["apr"], t_linea + SOLAPE, "fabrica", modo="recorrido", m=m, etiqueta=DIBUJO, imgs=IM, entra=.2, sale=0,       # el plano de la fábrica entra encima
          sonidos={"maquina": [[m["apr"] + .2, m["persona"] - .1]], "sellos": [m["persona"], m["mia"], m["mia"] + .25], "vuelos": [m["apr"] - .55, m["mia"] + 1.25]})
P.acento(m["mia"] + .25, "fusion")
P.rotulo(m["persona"], t_linea - .2, "La última palabra: una persona.", "una persona")

# ------------------------------------------------------------------ 9 · la fábrica entera, en un plano
t_16 = T("dieciséis agentes").s
dibujo_en(t_linea)
P.grafico(t_linea, t_16, "fabrica", modo="plano", m=m, etiqueta="dibujo · el plano de la fábrica completa", imgs={},
          sonidos={"fichas": [m["mas"], m["cuida"] - .2, m["recuerda"] - .2], "sellos": [m["ninguna"] + .1]})
P.rotulo(m["mas"], m["cuida"] - .15, "La fábrica entera", "entera")
P.rotulo(m["cuida"], m["recuerda"] - .1, "Lo que la cuida", "cuida")
P.rotulo(m["recuerda"], m["ninguna"] - .1, "Lo que recuerda", "recuerda")
P.rotulo(m["ninguna"] + .1, t_16 - .15, "Punteado: aquí ni se usó.", "ni se usó")

# ------------------------------------------------------------------ 10 · dieciséis agentes: la carpeta real
b1, be1, bf1 = fab.orden("ls .claude/agents/")
b2, be2, bf2 = fab.orden("ls .claude/agents/ | wc -l")
fa_, _ = fab.busca("approver.md", t=bf1 + .1)
f16, _ = fab.busca("16", t=bf2 + .2, desde=fa_ + 8)
fb_, cb_ = fab.busca("builder.md", t=bf1 + .1)
t_uno, t_seis, t_otro, t_proy = T("uno construye").s, T("seis lo revisan").s, T("y otro revisa").s, T("en este proyecto").s
COL2 = 18                                                                                 # la segunda columna de `ls` empieza aquí
real(t_16, t_proy, fab, antes=True, tmap=[(t_16, bf1 + .1), (t_16 + .1, b2), (t_16 + .95, bf2 + .25), (t_proy, bf2 + .3)], teclas=fab.teclas("ls .claude/agents/ | wc -l"),
        etiqueta="terminal real · los agentes de la fábrica",
        cam=[fab.vista(fa_ - 1, f16 + 1, 0, 46), fab.vista(fa_, f16, 0, 42, t=t_uno - .2, dur=2.5)],
        resaltes=[(t_16 + 1.0, t_uno - .1, fab.caja(f16, 0, f16, 4), .4),
                  (t_uno, t_seis - .1, fab.caja(fb_, 0, fb_, 12), .4),
                  (t_seis, t_otro - .1, fab.caja(fa_ + 1, COL2, fa_ + 5, COL2 + 21), .25), (t_seis, t_otro - .1, fab.caja(fa_ + 7, 0, fa_ + 7, 17), .0),
                  (t_otro + .3, t_proy - .1, fab.caja(fa_, COL2, fa_, COL2 + 21), .4)])
P.rotulo(t_16 + .9, t_uno - .1, "16 agentes: archivos de texto", "16 agentes")
P.rotulo(t_uno, t_seis - .1, "Uno construye.", "Uno")
P.rotulo(t_seis, t_otro - .1, "Seis lo revisan.", "Seis")
P.rotulo(t_otro + .2, t_proy - .15, "Y otro revisa a los revisores.", "a los revisores")
P.acento(t_16 + 1.0, "dato")

# ------------------------------------------------------------------ 11 · más de seis mil fotos: se cuentan
c3, ce3, cf3 = eve.orden("find .")
fn, _ = eve.busca("6025", t=cf3 + .2, desde=fr + 2)
t_mil = T("más de seis").s
t_fin = m["listo2"] - .35
real(t_proy, t_fin, eve, despues=True, tmap=[(t_proy, c3 + .2), (t_mil - .35, ce3), (t_mil - .1, cf3 + .15)], teclas=eve.teclas("find ."),
        etiqueta="terminal real · fotos guardadas por los agentes",
        # Esta toma empieza en el `ls` (renglón 2): el `grep` de arriba ya se vio en su toma, mide 54 columnas y se cortaría
        # al acercarse, así que sus dos renglones van tapados con el fondo de la terminal (#0e1014, medido en la captura;
        # la tinta del renglón 1 acaba en y=163 y la del 2 empieza en y=187). Al salir la cuenta la cámara se acerca a 45
        # columnas, donde el `ls` y el `find` todavía caben enteros.
        cam=[acerca(eve, 2, 54), acerca(eve, 2, 45, t_mil - .25, 1.4)], tapas=[((0, 0, eve.ancho, 174), "#0e1014")],
        resaltes=[(t_mil + .1, t_fin - .05, eve.caja(fn, 0, fn, 5), .45)])
P.rotulo(t_mil, t_fin - .1, "6,025 fotos", "6,025")
P.acento(t_mil + .1, "dato")

# ------------------------------------------------------------------ 12 · el cierre: «listo, ya quedó» · ahora sí
dibujo_en(t_fin)
P.grafico(t_fin, DUR, "fabrica", modo="cierre", m=m, etiqueta=DIBUJO, imgs=img("final"), sale=0,
          sonidos={"maquina": [[m["listo2"], m["listo2"] + 1.3]], "tarjetas": [m["ahora"] + .35], "sellos": [m["ahora"] + .45]})
P.acento(m["ahora"] + .45, "ok")
P.rotulo(T("foto o no").s, DUR, "Foto, o no pasó.", "o no pasó")

P.guarda()
print("f02:", len(P.g["planos"]), "planos,", len(P.g["graficos"]), "dibujos,", len(P.g["rotulos"]), "rótulos,", round(DUR, 1), "s")
print({k: m[k] for k in ("listo", "sello", "f0", "entra", "sale", "rec", "spec", "pregunta", "resp", "con", "puerta", "verde", "rev", "ver", "abre", "usa", "foto1", "aviso", "doble", "segundo", "fotoX", "tia", "vuelta", "apr", "persona", "mia", "mas", "cuida", "recuerda", "ninguna", "listo2", "ahora")})
print("t_sitio", round(t_sitio, 2), "t_def", round(t_def, 2), "t_pet", round(t_pet, 2), "t_real", round(t_real, 2), "t_vuelta", round(t_vuelta, 2), "t_cinco", round(t_cinco, 2), "t_nada", round(t_nada, 2), "t_linea", round(t_linea, 2), "t_16", round(t_16, 2), "t_proy", round(t_proy, 2), "t_fin", round(t_fin, 2))
