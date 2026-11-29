"""p01m · La petición, versión MIXTA: las mismas capturas reales y la misma voz que p01, más una capa dibujada en tres sitios
donde no hay nada que capturar: la frase del arranque, el riel del recorrido y «lo que no hay» (un prompt gigante, un agente
que lo hace todo). Es la prueba para decidir si la serie lleva gráficos; la versión de solo capturas es `p01_peticion`.

    PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/p01m_peticion/escena.py
"""
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from edl import Pieza  # noqa: E402
import tablero as TB  # noqa: E402

P = Pieza(AQUI, "p01m", "1 / 7", "La petición", publico="p01")      # mismos cuadros que p01: no se vuelven a sacar
T = P.T
RETA = AQUI.parent / "p07_reta"
AQUI = AQUI.parent / "p01_peticion"                                 # las capturas viven en la pieza original
VPR = (36, 318, 940, 976)                                          # ventana más baja durante el recorrido: debajo va el riel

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
# La grabación del juego arranca en su menú; aquí entra ya en la jugada (segundo 3.3) y el gol cae en el segundo 2 del video.
# La cámara se abre hasta dejar el campo arriba y la frase debajo, dentro de la misma ventana.
P.plano(0, t1, juego, tmap=[(0, 3.3), (t1, 3.3 + t1)], etiqueta="navegador · Cascarita, el juego (corriendo de verdad)",
        # Dos movimientos encadenados: con uno solo la cámara ya estaba quieta en el segundo 2.4 y el arranque medía 17% parado.
        cam=[{"cx": 630, "cy": 335, "w": 560}, {"t": 0.2, "cx": 470, "cy": 546, "w": 940, "dur": 1.7},
             {"t": 1.7, "cx": 505, "cy": 536, "w": 872, "dur": 2.0}], fondo="#0b0c10")
pal = lambda i: [round(T.W[i]["s"], 3), T.W[i]["w"], 1 if i >= 5 else 0]
P.grafico(0, t1, "titular", y=1070, tam=122, velo=520, lineas=[[pal(0), pal(1)], [pal(2), pal(3), pal(4)], [pal(5), pal(6), pal(7)]])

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
    return tab.vista(caja=(0, y0 - 140, 940, y1 + alto * margen), margen=0, libre=True, vp=VPR, **k)


P.plano(t6, t_ahi + .2, tab, vp=VPR, tmap=[(t6, 20), (t_ahi, 110)], etiqueta="navegador · el tablero de la fábrica, durante la corrida",
        cam=[mira(100, margen=1.2), mira(100, t=t6 + .3, dur=1.8, margen=.4)])
d0, de, df = recep.orden("head -5")
P.plano(t_ahi + .2, t7, recep, tmap=[(t_ahi + .2, d0 + 1.2), (t_ahi + 1.0, df + .3)], teclas=recep.teclas("head -5"),
        vp=VPR, etiqueta="terminal · lo que decidió recepción (intake.md)", cam=[recep.vista(0, 8, 0, 44, vp=VPR), recep.vista(1, 7, 0, 30, t=t_ahi + 1.0, dur=1.6, vp=VPR)],
        resaltes=[(T("si se entiende").s, t_del - .1, recep.renglon("DECISION:", t=df + .3), .5), (t_del, t7 - .15, recep.renglon("RISK:", t=df + .3), .5)])
P.rotulo(T("si se entiende").s, t7 - .25, "Recepción: aceptada, riesgo medio", "Recepción", chico=True)
P.plano(t7, t8, tab, vp=VPR, tmap=[(t7, 230), (t8, 500)], etiqueta="navegador · el tablero · construcción",
        cam=[mira(300, margen=.9), mira(300, margen=.3, t=t7 + .3, dur=3.0)])
P.plano(t8, t9, tab, vp=VPR, tmap=[(t8, 505), (t8 + 1.2, 530)], etiqueta="navegador · el tablero · la puerta (gate) corre las pruebas",
        cam=[mira(530, margen=.3), mira(530, margen=.05, t=t8 + .2, dur=1.8)])
P.plano(t9, t10, tab, vp=VPR, tmap=[(t9, 560), (t10, 1100)], etiqueta="navegador · el tablero · revisión",
        cam=[mira(700, margen=.25), mira(700, margen=.0, t=t9 + .4, dur=2.6)])
P.plano(t10, t11, tab, vp=VPR, tmap=[(t10, 1640), (t10 + 1.0, 1700), (t11, 1760)], etiqueta="navegador · el tablero · terminado: fusionado",
        cam=[mira(1640, margen=.6), mira(1720, margen=.2, t=t10 + .9, dur=1.2)])
# En vez del rótulo fijo con los cinco nombres: un riel donde la petición (una hoja) avanza cuando la voz nombra cada paso.
P.grafico(t6, t11, "riel", y=1400, tam=40, sello=t10 + 1.0,
          paradas=[[round(T("recepción ahí un").s - .05, 3), "recepción"], [round(t7, 3), "construcción"], [round(t8, 3), "pruebas"],
                   [round(t9, 3), "revisión"], [round(t10 + .9, 3), "fusión"]])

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

# ------------------------------------------------------------------ 8 · lo que no hay: se dibuja, porque no existe
# «Fíjate en lo que no hay»: vuelve la carpeta real. Lo que NO hay no se puede capturar: va dibujado encima (y la etiqueta lo
# dice). Cuando la voz llega a lo que SÍ hay, «una fila de pasos», los dibujos se forman en fila y entra el diagrama real.
t_np, t_na, t_gen = T("no hay un prompt").s, T("no hay un agente").s, T("genial que lo").s
t_fila, t_paso, t_fab, t_proc = T("hay una fila").s, T("y en cada paso").s, T("una fábrica de software no").s, T("es un proceso").s
t_dib, t_diag = T("no hay no hay un prompt").s - .06, T("fila de pasos").s - .05
tacha1, tacha2 = T("prompt gigante").e + .03, T("lo hace todo").e + .1
P.plano(t12, t_diag + .4, carp, tmap=[(t12, f + .2)], etiqueta="terminal · ~/factory · lo que hay en la carpeta",
        cam=[carp.vista(0, 6, 0, 40), carp.vista(0, 5, 0, 34, t=t12 + .2, dur=2.6)])
# El diagrama real entra viendo sus ocho cajas (medidas en la imagen: x 745-1359, centros en y = 465.5 + 251.4·i, alto 168). Las
# cinco etiquetas del dibujo van a caer encima de las cajas 2, 4, 5, 6 y 8, que son esos mismos pasos con su nombre en el documento.
caja_n = lambda n: (745, round(465.5 + 251.4 * (n - 1) - 84), 1359, round(465.5 + 251.4 * (n - 1) + 84))
V0 = diag.vista(caja=(534, 330, 2226, 2360), margen=0)
P.grafico(t_dib, t_diag + .55, "nohay", etiqueta="dibujo, no captura · lo que NO hay en la carpeta",
          prompt={"t": round(t_np - .1, 3), "tacha": round(tacha1, 3)},
          agente={"t": round(t_na, 3), "golpes": [round(t_gen + .05 + .24 * k, 3) for k in range(5)], "tacha": round(tacha2, 3)},
          fila={"t": round(t_fila - .38, 3), "cajas": [caja_n(n) for n in (2, 4, 5, 6, 8)], "sobre": {**V0, "t0": round(t_diag, 3)}},
          tareas=["recepción", "construcción", "pruebas", "revisión", "fusión"])
P.plano(t_diag, P.dur, diag, etiqueta="docs de la fábrica · «El recorrido de una petición»", fondo="#ffffff", corte="funde",
        cam=[V0, diag.vista(caja=(1380, 360, 2420, 1500), margen=0, t=t_paso - .3, dur=1.4),
             diag.vista(caja=(1380, 1150, 2420, 2360), margen=0, t=t_paso + 1.3, dur=1.7),
             diag.vista(caja=(120, 60, 3080, 2500), margen=0, t=t_fab - .3, dur=2.4)])
P.rotulo(t_np, tacha1 + .3, "No hay un prompt gigante.", "prompt gigante")
P.rotulo(t_na, tacha2 + .3, "No hay un agente genial.", "agente genial")
P.rotulo(t_fila, t_fab - .3, "Una fila de pasos. En cada paso, alguien distinto.", "alguien distinto", chico=True)
P.rotulo(t_proc - .1, P.dur - 1.2, "Es un proceso.", "proceso")
# ------------------------------------------------------------------ el sonido de la historia
P.acento(t_ag + 1.55, "dato")
P.acento(T("si se entiende").s, "ok")
P.acento(t10 + .9, "fusion")
P.acento(t_tre, "dato")
P.acento(tacha1, "rechazo")
P.acento(tacha2, "rechazo")
P.guarda()
