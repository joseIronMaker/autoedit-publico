"""p01 · La petición. Lista de planos: cada uno es una captura real y la voz decide cuándo se ve qué.

    PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/p01_peticion/escena.py
"""
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from edl import Pieza  # noqa: E402
import tablero as TB  # noqa: E402

P = Pieza(AQUI, "p01", "1 / 7", "La petición")
T = P.T
RETA = AQUI.parent / "p07_reta"

juego = P.video("juego", AQUI / "web/juego.webm")
carp = P.term("carpeta", AQUI / "cast/01_carpeta.cast")
corre = P.term("corre", RETA / "cast/03_corre.cast", filas=66)      # ventana alta: la petición se lee completa
recep = P.term("recepcion", AQUI / "cast/02_recepcion.cast")
casc = P.term("cascarita", AQUI / "cast/03_cascarita.cast")
fotos, _t0 = TB.fotos(RETA / "tablero")
tab = P.serie("tablero", fotos)
diag = P.imagen("diagrama", AQUI / "web/diagrama_recorrido.png")

# ------------------------------------------------------------------ 1 · el juego real, desde el segundo 0
t1 = T("y la fábrica es").s
P.plano(0, t1, juego, tmap=[(0, 1.15), (t1, 1.15 + t1)], etiqueta="navegador · Cascarita, el juego (corriendo de verdad)",
        cam=[{"cx": 640, "cy": 360, "w": 610}, {"t": 1.2, "cx": 560, "cy": 330, "w": 560, "dur": 2.0}], fondo="#101216")

# ------------------------------------------------------------------ 2 · la fábrica es una carpeta
a, e, f = carp.orden("ls")
t2 = T("adentro no hay").s
t_carp = T("una carpeta").s
P.plano(t1, t2, carp, tmap=[(t1, a - .25), (t_carp - .15, f + .2)], teclas=carp.teclas("ls"), etiqueta="terminal · ~/factory",
        cam=[carp.vista(0, 6, 0, 40), carp.vista(0, 5, 0, 37, t=t_carp - .25, dur=1.6)],
        resaltes=[(t_carp, t2 - .1, carp.caja(1, 0, 2, 36), .45)])
P.rotulo(t_carp, t2 - .2, "La fábrica es una carpeta.", "una carpeta")

# ------------------------------------------------------------------ 3 · 16 agentes y los scripts
a1, e1, f1 = carp.orden("ls .claude/agents/")
a2, e2, f2 = carp.orden("ls .claude/agents/ | wc")
a3, e3, f3 = carp.orden("head -6")
a4, e4, f4 = carp.orden("ls factory/bin/")
t_ag, t_txt, t_scr, t3 = T("hay dieciséis agentes").s, T("que son archivos").s, T("y hay scripts").s, T("se usa así").s
fa, _ = carp.busca("approver.md", t=f1 + .1)                       # primera fila de la lista de agentes
f16, c16 = carp.busca("16", t=f2 + .3, desde=fa + 8)
P.plano(t2, t_txt, carp, tmap=[(t2, a1 - .1), (t_ag - .25, f1 + .1), (t_ag + .15, a2), (t_ag + 1.5, f2 + .3)],
        teclas=carp.teclas("ls .claude/agents/") + carp.teclas("ls .claude/agents/ | wc"), etiqueta="terminal · ~/factory/.claude/agents",
        cam=[carp.vista(fa - 2, fa + 6, 0, 40), carp.vista(fa - 1, f16 + 1, 0, 42, t=t_ag - .3, dur=1.2)],
        resaltes=[(t_ag + 1.55, t_txt - .1, carp.caja(f16, 0, f16, 4), .5)])
P.rotulo(t_ag + 1.5, t_txt + 1.6, "16 agentes: archivos de texto", "16 agentes")
fn, _ = carp.busca("name: intake", t=f3 + .3)
fm, _ = carp.busca("model: opus", t=f3 + .3)
P.plano(t_txt, t_scr, carp, tmap=[(t_txt, a3 + .4), (t_txt + 1.2, f3 + .3)], teclas=carp.teclas("head -6"),
        etiqueta="terminal · un agente por dentro: intake.md",
        cam=[carp.vista(fn - 2, fm + 1, 0, 54), carp.vista(fn, fm, 0, 54, t=t_txt + 1.3, dur=2.4)],
        resaltes=[(t_txt + 1.9, t_scr - .15, carp.caja(fn + 1, 0, fm - 2, 54), .4)])
fb, _ = carp.busca("__pycache__", t=f4 + .3)
P.plano(t_scr, t3, carp, tmap=[(t_scr, a4 + .2), (t_scr + 1.3, f4 + .3)], teclas=carp.teclas("ls factory/bin/"),
        etiqueta="terminal · ~/factory/factory/bin · los scripts",
        cam=[carp.vista(fb - 3, fb + 5, 0, 54), carp.vista(fb - 1, fb + 4, 0, 51, t=t_scr + 1.4, dur=2.2)],
        resaltes=[(T("que deciden quién").s, t3 - .15, carp.caja(fb, 0, fb + 3, 50), .35)])

# ------------------------------------------------------------------ 4 · la petición es un archivo en la cola
q0, qe, qf = corre.orden("ls factory/queue")
k0, ke, kf = corre.orden("cat factory/queue")
r0, re_, rf = corre.orden("factory/bin/run")
t_esc, t_cola, t4, t5 = T("escribes lo que").s, T("y lo dejas").s, T("corres un comando").s, T("ese comando abre").s
fq, _c = corre.busca("# Repartir", t=kf + .2)
P.plano(t3, t4, corre, tmap=[(t3, q0 + .2), (t3 + 1.0, qf + .2), (t3 + 1.1, k0 + .6), (t_esc + .5, kf + .3)],
        teclas=corre.teclas("ls factory/queue") + corre.teclas("cat factory/queue"), etiqueta="terminal · ~/reta · la petición es un archivo",
        cam=[corre.vista(0, 6, 0, 52), corre.vista(fq - 1, fq + 10, 0, 64, t=t_esc + .4, dur=1.4, margen=.055), corre.vista(fq + 7, fq + 19, 0, 64, t=t_cola - .6, dur=2.6, margen=.055)],
        resaltes=[(t_esc + .7, t_cola - .5, corre.renglon("# Repartir", t=kf + .2), .4)])
P.rotulo(t_esc + .6, t4 - .3, "Una petición: un archivo de texto", "un archivo de texto", chico=True)

# ------------------------------------------------------------------ 5 · corres un comando: Claude Code sin pantalla
fr, _c = corre.busca("factory/bin/run", t=re_ + .1, n=0, desde=fq)
t_sin = T("sin pantalla").s
t6 = T("tu petición llega").s
ti = re_ + 2.0                                                    # la terminal ya con «Intento 1: lanzo claude -p»
fi, ci = corre.busca("lanzo claude -p", t=ti)
P.plano(t4, t5, corre, tmap=[(t4, r0 - .15), (t5 - .25, re_ - .05)], teclas=corre.teclas("factory/bin/run"),
        etiqueta="terminal · ~/reta", cam=[corre.vista(fr - 2, fr + 3, 0, 40), corre.vista(fr - 1, fr + 2, 0, 34, t=t4 + .2, dur=1.2)])
P.plano(t5, t6, corre, tmap=[(t5, re_ + .05), (t5 + .6, ti)], etiqueta="terminal · ~/reta · factory/bin/run",
        # El renglón que importa va pegado arriba de la ventana: lo que hay encima es un aviso largo del lanzador que no es de esta historia.
        cam=[corre.vista(fi, fi + 1, 0, 64, margen=.055, ancla=.09, libre=True), corre.vista(fi, fi + 1, 24, 64, t=t5 + .7, dur=1.6, margen=.055, ancla=.1, libre=True)],
        resaltes=[(t_sin - .1, t6 - .15, corre.caja_de('claude -p "/factory r', t=ti), .55)])
P.rotulo(t_sin, t6 - .25, "Claude Code sin pantalla: claude -p", "claude -p", chico=True)

# ------------------------------------------------------------------ 6 · el recorrido, en el tablero real de esa corrida
seg = lambda s: s                                                  # segundos desde la primera foto del tablero
t_ahi, t_del, t7, t8, t9, t10, t11 = (T("ahí un agente").s, T("y qué tan delicada").s, T("después se construye").s, T("un script corre").s,
                                      T("otros agentes que").s, T("y solo entonces").s, T("con este juego hizo").s)


def mira(t_cap, margen=.5, **k):
    x0, y0, x1, y1 = TB.tarjeta(tab, t_cap)
    alto = y1 - y0
    # Más cerca que el ancho completo: a 1080 px de ancho la letra del tablero no se lee en un teléfono (crítica de Argon).
    return tab.vista(caja=(0, y0 - 140, 940, y1 + alto * margen), margen=0, libre=True, **k)


P.plano(t6, t_ahi + .2, tab, tmap=[(t6, 20), (t_ahi, 110)], etiqueta="navegador · el tablero de la fábrica, durante la corrida",
        cam=[mira(100, margen=1.2), mira(100, t=t6 + .3, dur=1.8, margen=.4)])
d0, de, df = recep.orden("head -5")
P.plano(t_ahi + .2, t7, recep, tmap=[(t_ahi + .2, d0 + 1.2), (t_ahi + 1.0, df + .3)], teclas=recep.teclas("head -5"),
        etiqueta="terminal · lo que decidió recepción (intake.md)", cam=[recep.vista(0, 8, 0, 44), recep.vista(1, 7, 0, 30, t=t_ahi + 1.0, dur=1.6)],
        resaltes=[(T("si se entiende").s, t_del - .1, recep.renglon("DECISION:", t=df + .3), .5), (t_del, t7 - .15, recep.renglon("RISK:", t=df + .3), .5)])
P.rotulo(T("si se entiende").s, t7 - .25, "Recepción: aceptada, riesgo medio", "Recepción", chico=True)
P.plano(t7, t8, tab, tmap=[(t7, 230), (t8, 500)], etiqueta="navegador · el tablero · construcción",
        cam=[mira(300, margen=.9), mira(300, margen=.3, t=t7 + .3, dur=3.0)])
P.plano(t8, t9, tab, tmap=[(t8, 505), (t8 + 1.2, 530)], etiqueta="navegador · el tablero · la puerta (gate) corre las pruebas",
        cam=[mira(530, margen=.3), mira(530, margen=.05, t=t8 + .2, dur=1.8)])
P.plano(t9, t10, tab, tmap=[(t9, 560), (t10, 1100)], etiqueta="navegador · el tablero · revisión",
        cam=[mira(700, margen=.25), mira(700, margen=.0, t=t9 + .4, dur=2.6)])
P.plano(t10, t11, tab, tmap=[(t10, 1640), (t10 + 1.0, 1700), (t11, 1760)], etiqueta="navegador · el tablero · terminado: fusionado",
        cam=[mira(1640, margen=.6), mira(1720, margen=.2, t=t10 + .9, dur=1.2)])
P.rotulo(t7 + .2, t11 - .3, "recepción → construcción → pruebas → revisión → fusión", "fusión", chico=True)

# ------------------------------------------------------------------ 7 · catorce veces
s0, se, sf = casc.orden("factory/bin/job summary")
t_cat, t_tre, t12 = T("catorce veces").s, T("trece pasaron").s, T("ahora fíjate").s
f1r, _ = casc.busca("001-arranca", t=sf + .2)
x0, y0, _x, _y = casc.caja_de("round", t=sf + .2)
_a, _b, x1, y1 = casc.caja(f1r + 13, 44, f1r + 13, 50)
P.plano(t11, t12, casc, tmap=[(t11, s0 + .9), (t11 + .9, sf + .3)], teclas=casc.teclas("factory/bin/job summary"),
        etiqueta="terminal · ~/cascarita · factory/bin/job summary",
        cam=[casc.vista(0, 10, 0, 52), casc.vista(f1r - 1, f1r + 14, 0, 58, t=t11 + 1.0, dur=1.8), casc.vista(f1r - 1, f1r + 14, 22, 80, t=t_tre - .5, dur=1.5)],
        resaltes=[(t_cat - .1, t_tre - .3, casc.caja(f1r, 0, f1r + 13, 34), .35), (t_tre, t12 - .2, (x0, y0, x1, y1), .5)])
P.rotulo(t_cat, t12 - .3, "14 cambios · 13 a la primera", "13 a la primera")

# ------------------------------------------------------------------ 8 · lo que no hay: el diagrama real del recorrido
t_fila, t_paso, t_fab, t_proc = T("hay una fila").s, T("y en cada paso").s, T("una fábrica de software no").s, T("es un proceso").s
cajas = (740, 370, 1370, 2320)                                    # la columna de los ocho pasos (px del diagrama a 2x)
quien = (1400, 370, 2700, 2320)                                   # quién hace cada paso
P.plano(t12, P.dur, diag, etiqueta="docs de la fábrica · «El recorrido de una petición»", fondo="#ffffff", corte="funde",
        cam=[diag.vista(caja=(110, 60, 1700, 1500), margen=0), diag.vista(caja=(640, 330, 1520, 1500), margen=0, t=t12 + 1.4, dur=4.6),
             diag.vista(caja=(640, 1100, 1500, 2360), margen=0, t=t_fila - .2, dur=3.2),
             diag.vista(caja=(1380, 360, 2420, 1500), margen=0, t=t_paso - .2, dur=1.6),
             diag.vista(caja=(1380, 1150, 2420, 2360), margen=0, t=t_paso + 1.5, dur=2.6),
             diag.vista(caja=(120, 60, 3080, 2500), margen=0, t=t_fab - .3, dur=2.4)])
P.rotulo(T("no hay un prompt").s, t_fila - .3, "No hay un prompt gigante.", "prompt gigante")
P.rotulo(t_fila, t_fab - .3, "Una fila de pasos. En cada paso, alguien distinto.", "alguien distinto", chico=True)
P.rotulo(t_proc - .1, P.dur - 1.2, "Es un proceso.", "proceso")
# ------------------------------------------------------------------ el sonido de la historia
P.acento(t_ag + 1.55, "dato")
P.acento(T("si se entiende").s, "ok")
P.acento(t10 + .9, "fusion")
P.acento(t_tre, "dato")
P.guarda()
