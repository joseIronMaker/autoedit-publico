"""p06 · El modelo caro. Lista de planos sobre capturas reales: el historial de git de la regla de modelos, el documento
de la fábrica, las líneas donde se escribe el modelo y el esfuerzo, y los procesos reales de la corrida de `reta`.

    PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/p06_modelo/escena.py
"""
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from edl import Pieza  # noqa: E402

P = Pieza(AQUI, "p06", "6 / 7", "El modelo caro")
T = P.T
hi = P.term("historial", AQUI / "cast/01_historial.cast")
rg = P.term("reglas", AQUI / "cast/02_reglas.cast")
du = P.term("durante", AQUI.parent / "p04_cuarto/cast/01_durante.cast")
dg = P.imagen("diagrama", AQUI.parent / "p04_cuarto/web/diagrama_quien.png")
M = dict(margen=.055)
caja3 = lambda x0, y0, x1, y1: (x0 * 3, y0 * 3, x1 * 3, y1 * 3)

# ------------------------------------------------------------------ 1 · el primer día: lo delicado, al modelo caro
g0, g1, g2 = hi.orden("git log")
tg = g2 + .2
f1, _ = hi.busca("24-Nov 09:25", t=tg)
t_obvio, t1 = T("parecía lo obvio").s, T("escribir una sola").s
P.plano(0, t1, hi, tmap=[(0, tg)], etiqueta="terminal · ~/factory · git log: la regla del primer día",
        cam=[hi.vista(f1, f1 + 1, 0, 28, margen=.04), hi.vista(f1 - 2, f1 + 3, 0, 54, t=.05, dur=3.6, **M), hi.vista(f1 - 4, f1 + 3, 0, 54, t=t_obvio - .3, dur=2.6, **M)],
        resaltes=[(.2, t1 - .15, hi.caja(f1, 0, f1 + 1, 54), .45)])
P.rotulo(.3, t_obvio - .2, "24 de noviembre: lo delicado, con Fable", "con Fable", chico=True)
P.rotulo(t_obvio, t1 - .2, "Parecía lo obvio.", "obvio")

# ------------------------------------------------------------------ 2 · 56 minutos y 36 dólares
d0, d1, d2 = hi.orden("grep -n -B1")
td = d2 + .2
t_56, t_36, t2, t3 = T("cincuenta y seis minutos").s, T("y costó treinta").s, T("más grande no").s, T("en cinco días").s
P.plano(t1, t3, hi, tmap=[(t1, d0 + 1.6), (t1 + 1.4, td)], teclas=hi.teclas("grep -n -B1"), etiqueta="terminal · ~/factory · el documento de la fábrica",
        cam=[hi.vista(0, 6, 0, 54, **M), hi.vista(2, 6, 0, 54, t=t1 + 1.5, dur=2.4, **M), hi.vista(1, 5, 0, 54, t=t2 - .2, dur=2.2, **M)],
        resaltes=[(t_56 - .3, t2 - .15, hi.caja(5, 0, 5, 42), .5), (t2 + .1, t3 - .15, hi.caja(2, 0, 3, 54), .45)])
P.rotulo(t_56 - .2, t_36 - .1, "Una sola spec: 56 minutos", "56 minutos")
P.rotulo(t_36, t2 - .2, "Y 36 dólares.", "36 dólares")
P.rotulo(t2, t3 - .25, "Más grande no fue mejor.", "no fue mejor")

# ------------------------------------------------------------------ 3 · seis veces en cinco días
f6, _ = hi.busca("24-Nov 09:18", t=tg)
f0, _ = hi.busca("28-Nov 14:17", t=tg)
t_seis, t_hist, t4 = T("seis veces").s, T("está en el historial").s, T("y quedó así").s
P.plano(t3, t4, hi, tmap=[(t3, tg)], etiqueta="terminal · ~/factory · git log: la regla de qué modelo hace qué",
        cam=[hi.vista(f6 - 3, f6 + 2, 0, 54, **M), hi.vista(f0, f0 + 6, 0, 54, t=t3 + .2, dur=4.0, **M), hi.vista(f0 - 1, f6 + 2, 0, 54, t=t_hist - .4, dur=1.8, **M)],
        resaltes=[(t_seis - .2, t4 - .15, hi.caja(f0, 0, f6 + 1, 12), .3)])
P.rotulo(t3 + .2, t_seis - .2, "Del 24 al 28 de noviembre", "24 al 28")
P.rotulo(t_seis - .1, t4 - .2, "La regla se reescribió 6 veces.", "6 veces")

# ------------------------------------------------------------------ 4 · cómo quedó
m0, m1, m2 = rg.orden('grep -n "^MODEL')
u0, u1, u2 = rg.orden('grep -h "^model:')
p0, p1, p2 = rg.orden("grep -A2")
t5, t_capaz, t_fable, t6, t_opus, t_mitad, t7 = (T("la sesión principal").s, T("el modelo más capaz").s, T("se llama fable").s, T("todo lo demás").s,
                                                  T("corre con opus").s, T("cuesta la mitad").s, T("en claude code eso").s)
P.plano(t4, t_fable - .3, dg, etiqueta="docs de la fábrica · diagrama «Quién hace el trabajo»", fondo="#0e1014",
        cam=[dg.vista(caja=caja3(0, 20, 1262, 600), margen=.01, libre=True), dg.vista(caja=caja3(490, 40, 770, 345), margen=.05, libre=True, t=t4 + .2, dur=2.2)])
P.rotulo(t4 + .1, t5 - .1, "Y quedó así.", "así")
P.rotulo(t5, t_fable - .4, "La sesión que coordina y decide", "coordina y decide", chico=True)
P.plano(t_fable - .3, t6, rg, tmap=[(t_fable - .3, m0 + 1.4), (t_fable + .5, m2 + .2)], teclas=rg.teclas('grep -n "^MODEL'), etiqueta="terminal · factory/bin/run · la sesión principal",
        cam=[rg.vista(0, 3, 0, 54, **M), rg.vista(0, 2, 0, 44, t=t_fable + .5, dur=2.2)],
        resaltes=[(t_fable + .6, t6 - .15, rg.caja(1, 4, 1, 36), .45)])
P.rotulo(t_fable, t6 - .2, "Se llama Fable.", "Fable")
tp = p2 + .2
P.plano(t6, t7, rg, tmap=[(t6, u0 + 1.6), (t_opus - .3, u2 + .2), (t_mitad - 1.6, p0 + 2.0), (t_mitad - .3, tp)],
        teclas=rg.teclas('grep -h "^model:') + rg.teclas("grep -A2"), etiqueta="terminal · ~/factory · los 16 agentes y los precios",
        cam=[rg.vista(0, 6, 0, 54, **M), rg.vista(2, 6, 0, 46, t=t_opus - .3, dur=1.4), rg.vista(5, 14, 0, 54, t=t_mitad - 1.5, dur=1.4, **M)],
        resaltes=[(t_opus, t_mitad - 1.6, rg.caja(4, 5, 4, 20), .45), (t_mitad - .2, t_mitad + 1.3, rg.caja(8, 6, 9, 22), .45), (t_mitad + 1.4, t7 - .15, rg.caja(12, 6, 13, 22), .45)])
P.rotulo(t_opus, t_mitad - .3, "Los 16 agentes: Opus", "Opus")
P.rotulo(t_mitad - .2, t7 - .2, "8 y 40 contra 4 y 20: la mitad", "la mitad", chico=True)

# ------------------------------------------------------------------ 5 · dónde se escribe en Claude Code
b0, b1, b2 = rg.orden('grep -n "^model:')
s0, s1, s2 = rg.orden("grep -n -o '\"--model")
t8, t_linea, t9, t_esf, t10 = T("en el archivo de").s, T("hay una línea").s, T("y el script que").s, T("el esfuerzo es").s, T("hay dos reglas").s
P.plano(t7, t9, rg, tmap=[(t7, b0 + 1.2), (t8 + .6, b2 + .2)], teclas=rg.teclas('grep -n "^model:'), etiqueta="terminal · un agente: .claude/agents/builder.md",
        cam=[rg.vista(0, 3, 0, 54, **M), rg.vista(0, 2, 0, 40, t=t8 + .6, dur=2.4)],
        resaltes=[(t_linea - .2, t9 - .15, rg.caja(1, 0, 1, 13), .45)])
P.rotulo(t7 + .2, t8 - .1, "En Claude Code: dos lugares", "dos lugares")
P.rotulo(t_linea - .2, t9 - .2, "1 · En el archivo del agente: model: opus", "model: opus", chico=True)
P.plano(t9, t_esf - .2, rg, tmap=[(t9, s0 + 2.0), (t9 + 1.5, s2 + .2)], teclas=rg.teclas("grep -n -o '\"--model"), etiqueta="terminal · factory/bin/session · al abrir cada sesión",
        cam=[rg.vista(0, 5, 0, 54, **M), rg.vista(2, 5, 0, 44, t=t9 + 1.6, dur=2.0)],
        resaltes=[(t9 + 1.7, t_esf - .35, rg.caja(4, 4, 4, 39), .45)])
P.rotulo(t9 + 1.6, t_esf - .3, "2 · Al abrir la sesión: --model y --effort", "--model y --effort", chico=True)
x0, x1, x2 = du.orden("ps -eo args")
tx = x2 + .1
fx, cx = du.busca("--effort xhigh", t=tx)
P.plano(t_esf - .2, t10, du, tmap=[(t_esf - .2, tx)], etiqueta="terminal · ~/reta · los procesos reales, durante la corrida",
        cam=[du.vista(fx - 3, fx + 2, 0, 64, **M), du.vista(fx - 1, fx + 1, 20, 64, t=t_esf, dur=2.6)],
        resaltes=[(t_esf + .2, t10 - .15, du.caja(fx, cx, fx, cx + 14), .5)])
P.rotulo(t_esf, t10 - .2, "El esfuerzo: cuánto razona antes de contestar", "cuánto razona", chico=True)

# ------------------------------------------------------------------ 6 · dos reglas más
n0, n1, n2 = rg.orden('grep -n -A1 "ningún')
c0, c1, c2 = rg.orden('grep -n -o "agrega')
a0, a1, a2 = rg.orden('grep -n -o "Ningún')
t11, t12, t_crit, t13, t14, t15, t_pers = (T("ningún revisor corre").s, T("y el modelo caro").s, T("crítico sí").s, T("ningún agente puede").s,
                                            T("porque elegir el").s, T("es decidir cuánto").s, T("y eso lo decide").s)
P.plano(t10, t12, rg, tmap=[(t10, n0 + .6), (t11 - .2, n2 + .2)], teclas=rg.teclas('grep -n -A1 "ningún'), etiqueta="terminal · ~/factory · el documento de la fábrica",
        cam=[rg.vista(0, 6, 0, 54, **M), rg.vista(1, 6, 0, 54, t=t11 - .2, dur=2.6, **M)],
        resaltes=[(t11, t12 - .15, rg.caja(3, 0, 5, 54), .45)])
P.rotulo(t10 + .2, t11 - .1, "Dos reglas más.", "Dos reglas")
P.rotulo(t11, t12 - .2, "Ningún revisor con un modelo más débil", "más débil", chico=True)
P.plano(t12, t14, rg, tmap=[(t12, c0 + 1.8), (t12 + 1.6, c2 + .2), (t13 - 1.3, a0 + 1.6), (t13 - .1, a2 + .2)],
        teclas=rg.teclas('grep -n -o "agrega') + rg.teclas('grep -n -o "Ningún'), etiqueta="terminal · ~/factory · quién puede pedir el modelo caro",
        cam=[rg.vista(0, 4, 0, 54, **M), rg.vista(0, 3, 0, 50, t=t12 + 1.7, dur=2.4), rg.vista(1, 6, 0, 50, t=t13 - 1.2, dur=1.4)],
        resaltes=[(t_crit - .5, t13 - 1.3, rg.caja(2, 4, 2, 43), .45), (t13, t14 - .15, rg.caja(5, 0, 5, 26), .5)])
P.rotulo(t_crit - .5, t13 - .2, "Solo si el dueño escribe «Crítico: sí»", "Crítico: sí", chico=True)
P.rotulo(t13, t14 - .2, "Ningún agente lo decide.", "Ningún agente")

# ------------------------------------------------------------------ 7 · lo decide una persona
P.plano(t14, P.dur, hi, tmap=[(t14, tg)], etiqueta="terminal · ~/factory · git log: seis decisiones del dueño", corte="funde",
        cam=[hi.vista(f0 - 1, f6 + 2, 0, 54, **M), hi.vista(f0, f0 + 7, 0, 54, t=t14 + .3, dur=3.4, **M), hi.vista(f0 + 3, f6 + 2, 0, 54, t=t15, dur=3.6, **M)])
P.rotulo(t14 + .2, t15 - .2, "Elegir el modelo no es un asunto técnico.", "no es", chico=True)
P.rotulo(t15, t_pers - .1, "Es decidir cuánto cuesta equivocarse.", "equivocarse", chico=True)
P.rotulo(t_pers, P.dur - 1.2, "Y eso lo decide una persona.", "una persona")
# ------------------------------------------------------------------ el sonido de la historia
P.acento(t_56 - .3, "dato")
P.acento(t_36, "dato")
P.acento(t_fable + .6, "ok")
P.guarda()
