"""p05 · El olvido. Lista de planos sobre capturas reales: una sesión de Claude Code compactándose, la documentación
oficial, las líneas de la fábrica sobre la compactación y la memoria que dejó el trabajo 001 de `reta`.

    PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/p05_olvido/escena.py
"""
import json
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from edl import Pieza  # noqa: E402

P = Pieza(AQUI, "p05", "5 / 7", "El olvido")
T = P.T
cc = P.term("compacta", AQUI / "cast/01_compacta.cast")
fa = P.term("fabrica", AQUI / "cast/02_fabrica.cast")
me = P.term("memoria", AQUI / "cast/03_memoria.cast")
doc = P.imagen("docs", AQUI / "web/docs_skills.png")
frase = json.loads((AQUI / "web/docs_skills.json").read_text())["lineas"][0]
M = dict(margen=.055)

# ------------------------------------------------------------------ 1 · una sesión real que se compacta
t_resp, t_cmd, t_fin = cc.m("respuesta"), cc.m("compact_enter"), cc.m("compactado")
t_llena, t_comp, t_leido, t_res, t1 = T("y cuando se llena").s, T("se compacta").s, T("lo que había leído").s, T("en un resumen").s, T("el problema es").s
fc, _ = cc.busca("Compacted", t=t_fin)
# El renglón 5 de esa pantalla es un aviso de la cuenta (cuándo vence el inicio de sesión): no es parte de la explicación y
# queda cubierto con el fondo de la terminal. Todo lo demás es la sesión tal cual.
AVISO = [(cc.caja(4, 0, 5, 60), "#0e1014")]
P.plano(0, t1, cc, tmap=[(0, t_resp), (t_llena, t_resp + .2), (t_comp - .2, t_cmd + .4), (t_comp + .1, t_cmd + 3.0), (t_leido - .1, t_cmd + 12), (t_leido + .4, t_fin)],
        etiqueta="terminal · una sesión real de Claude Code", tapas=AVISO,
        cam=[cc.vista(0, 4, 0, 40), cc.vista(6, 21, 0, 60, t=0.0, dur=3.2, **M), cc.vista(19, 30, 0, 60, t=t_llena, dur=1.6, **M), cc.vista(19, 27, 0, 60, t=t_leido + .3, dur=1.6, **M)],
        resaltes=[(t_comp + .2, t_leido - .1, cc.caja(28, 0, 28, 48), .4), (t_res - .5, t1 - .15, cc.caja(fc, 2, fc, 44), .5)])
P.rotulo(t_comp, t_leido - .2, "/compact", "/compact")
P.rotulo(t_res - .4, t1 - .2, "Lo que leyó ahora es un resumen.", "un resumen")

# ------------------------------------------------------------------ 2 · ahí iban sus instrucciones
w0, w1, w2 = fa.orden("wc -l")
l0, l1, l2 = fa.orden("grep -n -A2")
t2, t_rec, t3, t4 = T("después de compactar").s, T("trabaja con lo que recuerda").s, T("esta fábrica está").s, T("uno hay un").s
P.plano(t1, t2, fa, tmap=[(t1, w0 + .8), (t1 + 1.3, w2 + .2)], teclas=fa.teclas("wc -l"), etiqueta="terminal · ~/factory · las instrucciones del constructor",
        cam=[fa.vista(0, 3, 0, 46), fa.vista(0, 2, 0, 36, t=t1 + 1.4, dur=2.2)],
        resaltes=[(t1 + 1.5, t2 - .15, fa.caja(1, 0, 1, 29), .45)])
P.rotulo(t1 + 1.4, t2 - .2, "Sus instrucciones: 456 líneas", "456 líneas")
tl = l2 + .2
P.plano(t2, t4, fa, tmap=[(t2, l0 + 1.4), (t2 + 1.5, tl)], teclas=fa.teclas("grep -n -A2"), etiqueta="terminal · factory/bin/session · por qué importa",
        cam=[fa.vista(0, 9, 0, 54, **M), fa.vista(2, 9, 0, 54, t=t2 + 1.6, dur=2.6, **M)],
        resaltes=[(t2 + 1.7, t_rec - .1, fa.caja(4, 0, 5, 54), .45), (t_rec, t3 - .15, fa.caja(6, 0, 7, 54), .45), (t3 + .2, t4 - .15, fa.caja(8, 0, 9, 54), .45)])
P.rotulo(t_rec, t3 - .2, "Trabaja con lo que recuerda de ellas.", "lo que recuerda")
P.rotulo(t3 + .2, t4 - .2, "La fábrica está armada alrededor de ese olvido.", "ese olvido", chico=True)

# ------------------------------------------------------------------ 3 · uno: el gancho de después de compactar
j0, j1, j2 = fa.orden("grep -n -A3")
tj = j2 + .2
t_dice, t_antes, t_completo, t5 = T("le dice al").s, T("antes de cualquier").s, T("completo").s, T("dos el orquestador").s
P.plano(t4, t5, fa, tmap=[(t4, j0 + 1.2), (t4 + 1.6, tj)], teclas=fa.teclas("grep -n -A3"), etiqueta="terminal · factory/bin/session · lo que imprime el gancho",
        cam=[fa.vista(0, 12, 0, 54, **M), fa.vista(1, 8, 0, 54, t=t_dice - .2, dur=1.8, **M), fa.vista(5, 12, 0, 54, t=t_antes - .3, dur=1.8, **M)],
        resaltes=[(t_dice + .5, t_antes - .15, fa.caja(2, 0, 3, 54), .45), (t_antes, t_completo - .3, fa.caja(6, 0, 8, 54), .45), (t_completo - .2, t5 - .15, fa.caja(9, 0, 11, 54), .45)])
P.rotulo(t4 + .2, t_dice - .1, "Uno · Un gancho tras cada compactación", "Uno", chico=True)
P.rotulo(t_dice + .5, t_antes - .2, "«Your context was just compacted»", "just compacted", chico=True)
P.rotulo(t_antes, t5 - .2, "«Read it again in full»: léelo completo", "léelo completo", chico=True)

# ------------------------------------------------------------------ 4 · dos: la skill y los 5,000 tokens
h0, h1, h2 = fa.orden("head -2")
c0, c1, c2 = fa.orden("wc -c")
b0, b1, b2 = fa.orden('grep -n "BUDGET')
u0, u1, u2 = fa.orden("python3 -B")
t_skill, t_tras, t_cinco, t6, t_pesa, t_prueba, t7 = (T("es una skill").s, T("y tras compactar").s, T("cinco mil tokens").s, T("así que ese").s,
                                                      T("hoy pesa").s, T("y hay una prueba").s, T("tres lo que").s)
P.plano(t5, t_tras, fa, tmap=[(t5, h0 + .8), (t_skill - .2, h2 + .2)], teclas=fa.teclas("head -2"), etiqueta="terminal · ~/factory · el orquestador es una skill",
        cam=[fa.vista(0, 3, 0, 48), fa.vista(0, 3, 0, 44, t=t_skill - .2, dur=2.6)],
        resaltes=[(t_skill, t_tras - .15, fa.caja(2, 0, 2, 13), .45)])
P.rotulo(t5 + .2, t_skill - .1, "Dos · El orquestador", "Dos")
P.rotulo(t_skill, t_tras - .2, "Una skill: instrucciones que Claude carga", "skill", chico=True)
x, y, w, h = frase["x"], frase["y"], frase["w"], frase["h"]
P.plano(t_tras, t6, doc, etiqueta="navegador · code.claude.com/docs · documentación oficial", fondo="#fdfcf8",
        cam=[doc.vista(caja=(0, 380, 1080, 1260), margen=0, libre=True), doc.vista(caja=(0, 480, 1080, 980), margen=0, libre=True, t=t_tras + .3, dur=3.0)],
        resaltes=[(t_cinco - .4, t6 - .15, (x - 6, y - 4, x + w + 6, y + h + 4), .28)])
P.rotulo(t_cinco - .3, t6 - .2, "Tras compactar: 5,000 tokens por skill", "5,000 tokens", chico=True)
tb, tc_, tu = b2 + .2, c2 + .2, u2 + .2
P.plano(t6, t7, fa, tmap=[(t6, tb), (t_prueba - .9, tb + .1), (t_prueba - .8, u0 + 2.6), (t_prueba + .7, tu)], teclas=fa.teclas("python3 -B"),
        etiqueta="terminal · ~/factory · el tope, el peso y la prueba",
        cam=[fa.vista(2, 8, 0, 48), fa.vista(2, 8, 0, 46, t=t6 + .2, dur=2.4), fa.vista(3, 13, 0, 54, t=t_prueba - .8, dur=1.2, **M)],
        resaltes=[(t6 + .9, t_pesa - .15, fa.caja(7, 0, 7, 23), .45), (t_pesa, t_prueba - .9, fa.caja(4, 0, 4, 5), .45), (t_prueba + .8, t7 - .15, fa.caja(10, 0, 12, 22), .45)])
P.rotulo(t6 + .8, t_pesa - .2, "Tope: 16,000 bytes", "16,000")
P.rotulo(t_pesa, t_prueba - .2, "Hoy pesa 15,995", "15,995")
P.rotulo(t_prueba, t7 - .2, "Y una prueba lo cuida.", "una prueba")

# ------------------------------------------------------------------ 5 · tres: la memoria en el repositorio
a0, a1, a2 = me.orden("ls factory/memoria")
g0, g1, g2 = me.orden('grep "^## ')
p0, p1, p2 = me.orden('grep -o "Para tocar')
e0, e1, e2 = me.orden('grep -o "La escribe')
k0, k1, k2 = me.orden("git log")
t_fus, t_pid, t_con, t_dec, t_sig, t8, t_sale, t9, t10 = (T("al fusionar").s, T("qué se pidió").s, T("qué se construyó").s, T("y qué se decidió").s,
                                                          T("el siguiente trabajo").s, T("esa página no").s, T("sale de los").s,
                                                          T("la fábrica no confía").s, T("confía en lo que quedó").s)
P.plano(t7, t_sig, me, tmap=[(t7, a0 + .4), (t_fus - .2, a2 + .1), (t_fus + .9, g0 + .6), (t_pid - .4, g2 + .2)],
        teclas=me.teclas("ls factory/memoria") + me.teclas('grep "^## '), etiqueta="terminal · ~/reta · la memoria del producto",
        cam=[me.vista(0, 3, 0, 50), me.vista(0, 7, 0, 50, t=t_fus + .8, dur=1.4)],
        resaltes=[(t_fus + .1, t_fus + 1.6, me.caja(1, 0, 1, 31), .4), (t_pid, t_con - .1, me.caja(3, 0, 3, 15), .45), (t_con, t_dec - .1, me.caja(4, 0, 4, 19), .45),
                  (t_dec + .1, t_sig - .15, me.caja(5, 0, 5, 22), .45)])
P.rotulo(t7 + .2, t_fus - .1, "Tres · Lo decidido no se queda en el chat", "Tres", chico=True)
P.rotulo(t_fus, t_sig - .2, "Al fusionar, un script escribe una página", "una página", chico=True)
P.plano(t_sig, t9, me, tmap=[(t_sig, p0 + 3.4), (t_sig + .9, p2 + .2), (t8 - .7, e0 + 1.6), (t8 + .3, e2 + .2), (t_sale - .6, k0 + .8), (t_sale + .4, k2 + .2)],
        teclas=me.teclas('grep -o "Para tocar') + me.teclas('grep -o "La escribe') + me.teclas("git log"), etiqueta="terminal · ~/reta · factory/memoria/indice.md",
        cam=[me.vista(0, 4, 0, 54, **M), me.vista(0, 7, 0, 54, t=t8 - .7, dur=1.2, **M), me.vista(2, 10, 0, 54, t=t_sale - .6, dur=1.2, **M)],
        resaltes=[(t_sig + 1.0, t8 - .75, me.caja(2, 0, 2, 47), .45), (t8 + .4, t_sale - .65, me.caja(5, 0, 6, 54), .45), (t_sale + .5, t9 - .15, me.caja(8, 0, 9, 54), .45)])
P.rotulo(t_sig + .9, t8 - .3, "El siguiente trabajo empieza aquí.", "empieza aquí")
P.rotulo(t8 + .4, t9 - .25, "No la redacta un agente: la escribe un script.", "un script", chico=True)

# ------------------------------------------------------------------ 6 · lo que quedó escrito
P.plano(t9, t10 - .15, cc, tmap=[(t9, t_fin)], etiqueta="terminal · la sesión de Claude Code, ya compactada", tapas=AVISO,
        cam=[cc.vista(20, 27, 0, 52), cc.vista(21, 26, 0, 46, t=t9 + .2, dur=3.0)],
        resaltes=[(t9 + .3, t10 - .3, cc.caja(fc, 2, fc, 44), .5)])
P.rotulo(t9 + .2, t10 - .3, "No confía en lo que el modelo recuerda.", "recuerda", chico=True)
P.plano(t10 - .15, P.dur, me, tmap=[(t10 - .15, g2 + .3)], etiqueta="terminal · ~/reta · la memoria del producto", corte="funde",
        cam=[me.vista(0, 7, 0, 50), me.vista(0, 7, 0, 44, t=t10, dur=3.5)])
P.rotulo(t10, P.dur - 1.2, "Confía en lo que quedó escrito.", "quedó escrito")
# ------------------------------------------------------------------ el sonido de la historia
P.acento(t_comp + .2, "dato")
P.acento(t_res - .5, "rechazo")
P.acento(t_prueba + .8, "ok")
P.guarda()
