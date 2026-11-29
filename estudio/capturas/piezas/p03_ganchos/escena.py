"""p03 · Los ganchos. Lista de planos sobre capturas reales: los scripts de los hooks contestando de verdad.

    PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/p03_ganchos/escena.py
"""
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from edl import Pieza  # noqa: E402

P = Pieza(AQUI, "p03", "3 / 7", "Los ganchos")
T = P.T
g = P.term("guarda", AQUI / "cast/01_guarda.cast")
pr = P.term("prompt", AQUI / "cast/02_prompt.cast")
cu = P.term("cuatro", AQUI / "cast/03_cuatro.cast")
M = dict(margen=.055)                                          # aire para el vaivén de la cámara

# ------------------------------------------------------------------ 1 · tres negativas reales, desde el segundo 0
p0, p1, p2 = g.orden('factory/bin/guard --check "git push')
b0, b1, b2 = g.orden('factory/bin/guard --check "rm')
e0, e1, e2 = g.orden('factory/bin/guard --check "cat')
s0, s1, s2 = g.orden('factory/bin/guard --check "git status')
t_bor, t_leer, t1, t2 = T("ni borrar el").s, T("ni leer tu").s, T("y no es porque").s, T("lo que escribes en un").s
# El cuadro 0 ya es la negativa, en letras grandes, y la cámara no deja de moverse: se abre mientras se teclean las otras dos.
P.plano(0, t1, g, tmap=[(0, p2 + .1), (t_bor - 1.6, p2 + .3), (t_bor - 1.5, b0 + .2), (t_bor + .3, b2 + .1), (t_leer - 1.1, e0 + .2), (t_leer + .5, e2 + .1)],
        teclas=g.teclas('factory/bin/guard --check "rm') + g.teclas('factory/bin/guard --check "cat'),
        etiqueta="terminal · ~/reta · el script que vigila cada comando",
        cam=[g.vista(1, 3, 0, 27, margen=.04), g.vista(0, 4, 0, 54, t=.05, dur=4.4, **M), g.vista(0, 7, 0, 54, t=t_bor - .6, dur=1.6, **M),
             g.vista(0, 10, 0, 54, t=t_leer - .9, dur=1.6, **M)],
        resaltes=[(.15, t_bor - 1.0, g.caja(2, 0, 3, 54), .45), (t_bor + .4, t_leer - .9, g.caja(5, 0, 6, 54), .45), (t_leer + .6, t1 - .1, g.caja(8, 0, 9, 54), .45)])
P.rotulo(.2, t_bor - .3, "git push: negado", "negado")
P.rotulo(t_bor + .4, t_leer - .3, "borrar el proyecto: negado", "negado")
P.rotulo(t_leer + .6, t1 - .2, "leer el .env: negado", "negado")
P.plano(t1, t2, g, tmap=[(t1, s0 + 1.2), (t1 + 1.3, s2 + .2)], teclas=g.teclas('factory/bin/guard --check "git status'), etiqueta="terminal · ~/reta · un comando normal sí pasa",
        cam=[g.vista(0, 12, 0, 54, **M), g.vista(1, 12, 0, 54, t=t1 + .2, dur=2.4, margen=.055)],
        resaltes=[(t1 + 1.4, t2 - .15, g.caja(10, 0, 11, 54), .4)])
P.rotulo(t1 + .1, t2 - .2, "Y no se lo pidieron por favor.", "por favor")

# ------------------------------------------------------------------ 2 · en el prompt es una instrucción
n0, n1, n2 = pr.orden("grep -n -m1")
h0, h1, h2 = pr.orden("grep --color")
t_inst, t3, t_gan, t_hooks, t4, t_mod, t5 = (T("y una instrucción").s, T("por eso aquí").s, T("van en ganchos").s, T("en inglés hooks").s,
                                              T("un gancho es").s, T("el modelo no decide").s, T("esta fábrica usa").s)
P.plano(t2, t3, pr, tmap=[(t2, n0 + 1.6), (t2 + 1.5, n2 + .2)], teclas=pr.teclas("grep -n -m1"), etiqueta="terminal · las instrucciones del orquestador (SKILL.md)",
        cam=[pr.vista(0, 6, 0, 54, **M), pr.vista(1, 6, 0, 54, t=t2 + 1.6, dur=2.6, margen=.055)],
        resaltes=[(t2 + 1.7, t3 - .15, pr.caja(2, 0, 3, 54), .5)])
P.rotulo(t2 + 1.6, t_inst - .2, "En el prompt dice: «never run git push»", "never run git push", chico=True)
P.rotulo(t_inst, t3 - .2, "Una instrucción se puede olvidar.", "olvidar")
P.plano(t3, t5, pr, tmap=[(t3, h0 + 1.2), (t_gan - .3, h2 + .2)], teclas=pr.teclas("grep --color"), etiqueta="terminal · factory/bin/session · los ganchos de cada sesión",
        cam=[pr.vista(0, 6, 0, 54, **M), pr.vista(1, 7, 0, 30, t=t_gan - .3, dur=1.6), pr.vista(2, 6, 0, 24, t=t4 + .2, dur=2.6)],
        resaltes=[(t_gan, t5 - .15, pr.caja(2, 0, 5, 14), .5)])
P.rotulo(t_gan, t4 - .2, "Ganchos. En inglés, hooks.", "hooks")
P.rotulo(t4 + .1, t_mod - .2, "Un programa tuyo, en momentos fijos", "momentos fijos", chico=True)
P.rotulo(t_mod, t5 - .2, "El modelo no decide si corre.", "no decide")

# ------------------------------------------------------------------ 3 · los cuatro
j0, j1, j2 = cu.orden("echo '{\"tool_name")
f0, f1, f2 = cu.orden("grep -n -o")
r0, r1, r2 = cu.orden("grep stop")
c0, c1, c2 = cu.orden("echo '{\"prompt")
t6, t_pel, t7, t8, t_fal, t9, t_env, t10 = (T("antes de cada comando").s, T("si es peligroso").s, T("después de cada edición").s, T("cuando el agente quiere").s,
                                             T("si fallan").s, T("y uno para ti").s, T("el mensaje no").s, T("hay un detalle").s)
P.plano(t5, t7, cu, tmap=[(t5, j0 + .2), (t6 - .1, j1 - .05), (t6 + .2, j2 + .2)], teclas=cu.teclas("echo '{\"tool_name"),
        etiqueta="terminal · ~/reta · lo que el gancho le contesta a Claude Code",
        cam=[cu.vista(0, 4, 0, 54, **M), cu.vista(2, 9, 0, 54, t=t6 + .2, dur=1.2, **M), cu.vista(3, 9, 0, 54, t=t_pel - .2, dur=1.4, **M)],
        resaltes=[(t_pel, t7 - .15, cu.caja(5, 8, 6, 44), .5)])
P.rotulo(t5 + .2, t6 - .2, "Mira cuatro.", "cuatro")
P.rotulo(t6, t7 - .2, "1 · Antes de cada comando: lo niega", "lo niega", chico=True)
P.plano(t7, t8, cu, tmap=[(t7, f0 + 1.6), (t7 + 1.3, f2 + .2)], teclas=cu.teclas("grep -n -o"), etiqueta="terminal · factory/bin/checkpoint · tras cada edición",
        cam=[cu.vista(0, 4, 0, 54, **M), cu.vista(0, 3, 0, 46, t=t7 + 1.4, dur=2.0)],
        resaltes=[(t7 + 1.5, t8 - .15, cu.caja(2, 0, 2, 37), .5)])
P.rotulo(t7 + .1, t8 - .2, "2 · Después de cada edición: revisa el archivo", "revisa el archivo", chico=True)
P.plano(t8, t9, cu, tmap=[(t8, r0 + .8), (t8 + 1.2, r2 + .2)], teclas=cu.teclas("grep stop"), etiqueta="terminal · ~/reta · las dos veces que el agente quiso terminar",
        cam=[cu.vista(0, 7, 0, 54, **M), cu.vista(1, 6, 0, 54, t=t8 + 1.3, dur=2.4, margen=.055)],
        resaltes=[(t8 + 1.4, t_fal - .1, cu.caja(1, 0, 1, 54), .45), (t_fal, t9 - .15, cu.caja(4, 0, 6, 54), .45)])
P.rotulo(t8 + .1, t9 - .2, "3 · Al querer terminar: corren las pruebas", "corren las pruebas", chico=True)
P.plano(t9, t10, cu, tmap=[(t9, c0 + 1.4), (t9 + 1.6, c1 - .05), (t9 + 1.9, c2 + .3)], teclas=cu.teclas("echo '{\"prompt"),
        etiqueta="terminal · ~/reta · el gancho de tus propios mensajes",
        cam=[cu.vista(0, 4, 0, 54, **M), cu.vista(0, 7, 0, 54, t=t9 + 1.9, dur=1.4, margen=.055)],
        resaltes=[(t_env - .3, t10 - .15, cu.caja(2, 0, 3, 54), .5)])
P.rotulo(t9 + .1, t10 - .2, "4 · Una contraseña en el chat: no se envía", "no se envía", chico=True)

# ------------------------------------------------------------------ 4 · el detalle honesto
k0, k1, k2 = pr.orden('grep -n "seat belt')
w0, w1, w2 = pr.orden("grep -n -A1")
t_cin, t11, t12, t13, t_cod, t_cum = (T("es un cinturón").s, T("lo que de verdad").s, T("pero la idea").s, T("lo que le pides").s,
                                      T("lo que escribes en código").s, T("se cumple").s)
P.plano(t10, t11, pr, tmap=[(t10, k0 + .8), (t10 + 1.5, k2 + .2)], teclas=pr.teclas('grep -n "seat belt'), etiqueta="terminal · factory/bin/guard · lo dice el propio script",
        cam=[pr.vista(0, 5, 0, 54, **M), pr.vista(0, 5, 0, 54, t=t10 + 1.6, dur=2.6, margen=.055)],
        resaltes=[(t_cin - .2, t11 - .15, pr.caja(3, 0, 3, 34), .5)])
P.rotulo(t_cin - .1, t11 - .2, "«A seat belt, not a wall»: cinturón, no muro", "cinturón, no muro", chico=True)
P.plano(t11, t12, pr, tmap=[(t11, w0 + 1.6), (t11 + 1.2, w2 + .2)], teclas=pr.teclas("grep -n -A1"), etiqueta="terminal · factory/bin/guard · lo que de verdad protege",
        cam=[pr.vista(3, 11, 0, 54, **M), pr.vista(5, 11, 0, 54, t=t11 + 1.3, dur=2.4, margen=.055)],
        resaltes=[(t11 + 1.4, t12 - .15, pr.caja(7, 0, 10, 54), .45)])

# ------------------------------------------------------------------ 5 · se cumple
P.plano(t12, P.dur, g, tmap=[(t12, s2 + .3)], etiqueta="terminal · ~/reta · las tres negativas", corte="funde",
        cam=[g.vista(0, 12, 0, 54, **M), g.vista(0, 10, 0, 54, t=t12 + .3, dur=3.5, margen=.055), g.vista(0, 4, 0, 54, t=t_cod - .3, dur=2.0, **M)],
        resaltes=[(t_cum - .2, P.dur - 1.0, g.caja(2, 0, 3, 54), .5)])
P.rotulo(t13, t_cod - .25, "Lo que le pides a un modelo es una sugerencia.", "sugerencia", chico=True)
P.rotulo(t_cod, P.dur - 1.2, "Lo que escribes en código, se cumple.", "se cumple")
# ------------------------------------------------------------------ el sonido de la historia
P.acento(.1, "rechazo")
P.acento(t_bor + .35, "rechazo")
P.acento(t_leer + .55, "rechazo")
P.acento(t1 + 1.4, "ok")
P.acento(t_pel, "rechazo")
P.acento(t_fal, "dato")
P.acento(t_env - .3, "rechazo")
P.acento(t_cum - .2, "ok")
P.guarda()
