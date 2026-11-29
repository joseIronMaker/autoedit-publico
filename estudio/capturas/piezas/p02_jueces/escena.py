"""p02 · Los jueces. Lista de planos sobre capturas reales: las revisiones de la ronda 1 del trabajo 001 de `reta`.

    PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/p02_jueces/escena.py
"""
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from edl import Pieza  # noqa: E402
import tablero as TB  # noqa: E402

P = Pieza(AQUI, "p02", "2 / 7", "Los jueces")
T = P.T
RETA = AQUI.parent / "p07_reta"

fotos, _t0 = TB.fotos(RETA / "tablero")
tab = P.serie("tablero", fotos)
prog = P.term("programa", AQUI / "cast/01_programa.cast")
r1 = P.term("ronda1", AQUI / "cast/02_ronda1.cast")
fin = P.term("cierre", AQUI / "cast/03_cierre.cast")
ag = P.term("agentes", AQUI / "cast/04_agentes.cast")


def mira(t_cap, margen=.25, **k):
    x0, y0, x1, y1 = TB.tarjeta(tab, t_cap)
    # Más cerca que el ancho completo: a 1080 px de ancho la letra del tablero no se lee en un teléfono (crítica de Argon).
    return tab.vista(caja=(0, y0 - 130, 940, y1 + (y1 - y0) * margen), margen=0, libre=True, **k)


def chips(t_cap, **k):
    """La franja de la tarjeta donde están las casillas de cada revisor."""
    x0, y0, x1, y1 = TB.tarjeta(tab, t_cap)
    return tab.vista(caja=(20, y0 + 40, 1060, y1 + 10), margen=.055, **k)


# ------------------------------------------------------------------ 1 · el revisor lo regresa (el tablero real)
t1 = T("pasó en esta").s
t_aun = T("y aun así").s
# El arranque se mueve desde el cuadro 0: la cámara entra a las casillas de la ronda 1 y las recorre (code en naranja,
# verif y adv en verde) mientras la revisión entera, 10 minutos reales, pasa en 2 s. Después la tarjeta salta.
fx0, fy0, fx1, fy1 = TB.casillas(tab, 1090)
ancho = fx1 - fx0
izq = tab.vista(caja=(fx0, fy0 - 60, fx0 + ancho * .55, fy1 + 60), margen=.02, libre=True)
der = tab.vista(caja=(fx0 + ancho * .45, fy0 - 60, fx1, fy1 + 60), margen=.02, libre=True)
P.plano(0, t1, tab, tmap=[(0, 520), (2.0, 1090), (t_aun, 1105), (t_aun + 1.3, 1128), (t1, 1160)], etiqueta="navegador · el tablero de la fábrica, ronda 1 de revisión",
        cam=[mira(700, margen=.5), dict(izq, t=0.0, dur=.95), dict(der, t=.75, dur=max(1.2, t_aun - .85)), mira(1090, t=t_aun - .15, dur=1.0, margen=.1), mira(1128, t=t_aun + 1.25, dur=.7, margen=.4)])
P.rotulo(t_aun + .2, t1 - .3, "El código estaba bien. Lo regresaron.", "Lo regresaron")

# ------------------------------------------------------------------ 2 · el programa y el «listo» del constructor
a, e, f = prog.orden("python3 reta.py")
b0, be, bf = prog.orden("head -1")
c0, ce, cf = prog.orden("tail -3")
t2, t_listo, t_16, t3 = T("el agente que lo").s, T("dijo listo").s, T("dieciséis pruebas todas").s, T("pero aquí hay").s
P.plano(t1, t2, prog, tmap=[(t1, a + .3), (t1 + 1.9, f + .2)], teclas=prog.teclas("python3 reta.py"), etiqueta="terminal · ~/reta · el programa",
        cam=[prog.vista(0, 5, 0, 44), prog.vista(0, 4, 0, 42, t=t1 + 1.9, dur=1.6)],
        resaltes=[(t1 + 2.1, t2 - .15, prog.caja(1, 0, 2, 26), .4)])
fs, _ = prog.busca("STATUS: READY", t=bf + .2)
fr, _ = prog.busca("Ran 16 tests", t=cf + .2)
P.plano(t2, t3, prog, tmap=[(t2, b0 + .4), (t_listo - .1, bf + .2), (t_listo + .5, c0 + .3), (t_16 - .1, cf + .3)],
        teclas=prog.teclas("head -1") + prog.teclas("tail -3"), etiqueta="terminal · ~/reta · lo que reportó el constructor",
        cam=[prog.vista(fs - 2, fs + 3, 0, 44), prog.vista(fs - 1, fr + 3, 0, 46, t=t_listo + .4, dur=1.3)],
        resaltes=[(t_listo, t_listo + 1.6, prog.caja(fs, 0, fs, 13), .45), (t_16, t3 - .15, prog.caja(fr, 0, fr + 2, 22), .45)])
P.rotulo(t_16, t3 - .25, "16 pruebas, todas en verde", "en verde")

# ------------------------------------------------------------------ 3 · la regla y los subagentes
g0, ge, gf = ag.orden('grep -n "no se califica')
l0, le, lf = ag.orden("ls .claude/agents/ | grep")
h0, he, hf = ag.orden("head -16")
t_quien, t4, t_sub, t5 = T("quien construye no").s, T("lo revisan otros").s, T("se llaman subagentes").s, T("un subagente es").s
fq, cq = ag.busca("Quien construye no se califica", t=gf + .2)
P.plano(t3, t4, ag, tmap=[(t3, g0 + 1.0), (t_quien - .2, gf + .2)], teclas=ag.teclas('grep -n "no se califica'),
        etiqueta="terminal · ~/factory · el documento de la fábrica", cam=[ag.vista(0, 5, 0, 54, margen=.055), ag.vista(1, 4, 0, 54, margen=.055, t=t_quien - .2, dur=1.4)],
        resaltes=[(t_quien, t4 - .15, ag.caja(fq, cq, fq, cq + 30), .5)])
P.rotulo(t_quien, t4 - .25, "Quien construye no se califica.", "no se califica")
fl, _ = ag.busca("reviewer-code.md", t=lf + .2, desde=fq + 2)
P.plano(t4, t5, ag, tmap=[(t4, l0 + .6), (t_sub - .5, lf + .2)], teclas=ag.teclas("ls .claude/agents/ | grep"),
        etiqueta="terminal · ~/factory/.claude/agents · los revisores", cam=[ag.vista(fl - 2, fl + 7, 0, 44), ag.vista(fl - 1, fl + 7, 0, 40, t=t_sub - .4, dur=1.6)],
        resaltes=[(t_sub - .2, t5 - .15, ag.caja(fl, 0, fl + 6, 21), .4)])
P.rotulo(t_sub, t5 + 2.2, "Subagentes de Claude Code", "Subagentes")
tn = hf + .3
fn, _ = ag.busca("name: reviewer-code", t=tn)
ft, _ = ag.busca("tools: Read", t=tn)
fy, _ = ag.busca("You are the code reviewer", t=tn)
t_nom, t_her, t_ins, t6 = T("su nombre").s, T("las herramientas que").s, T("y sus instrucciones").s, T("y lo que importa").s
P.plano(t5, t6, ag, tmap=[(t5, h0 + .6), (t_nom - .3, tn)], teclas=ag.teclas("head -16"), etiqueta="terminal · un subagente por dentro: reviewer-code.md",
        cam=[ag.vista(0, 8, 0, 54, margen=.055), ag.vista(fn - 1, ft + 2, 0, 54, margen=.055, t=t_nom - .4, dur=1.2), ag.vista(fy - 6, fy + 3, 0, 54, margen=.055, t=t_ins - .5, dur=1.4)],
        resaltes=[(t_nom, t_her - .1, ag.caja(fn, 0, fn, 19), .45), (t_her, t_ins - .1, ag.caja(ft, 0, ft, 28), .45), (t_ins, t6 - .15, ag.caja(fy, 0, fy + 3, 54), .4)])

# ------------------------------------------------------------------ 4 · su propio contexto: no vio cómo se hizo
n0, ne, nf = ag.orden('grep -n "never saw')
t_novio, t_solo, t7 = T("no vio cómo").s, T("solo ve el").s, T("aquí fueron tres").s
fv, cv = ag.busca("never saw its reasoning", t=nf + .2)
P.plano(t6, t_solo, ag, tmap=[(t6, n0 + .5), (t6 + 1.6, nf + .2)], teclas=ag.teclas('grep -n "never saw'), etiqueta="terminal · ~/factory/factory/bin/session",
        cam=[ag.vista(0, 5, 0, 54, margen=.055), ag.vista(0, 4, 0, 54, margen=.055, t=t6 + 1.7, dur=2.0)],
        resaltes=[(t_novio - .2, t_solo - .15, ag.caja(fv, 0, fv + 1, 54), .5)])
P.rotulo(t6 + .9, t_solo - .2, "Cada uno, en su propio contexto", "propio contexto")
la, lb, lc = r1.orden("ls")
v0, ve, vf = r1.orden("head -1 review")
fd, cd = r1.busca("diff.md", t=lc + .2)
P.plano(t_solo, t7, r1, tmap=[(t_solo, la + .1), (t_solo + .5, lc + .2)], teclas=r1.teclas("ls"), etiqueta="terminal · la carpeta de la ronda 1 del trabajo",
        cam=[r1.vista(0, 5, 0, 44), r1.vista(0, 4, 0, 40, t=t_solo + .6, dur=1.5)],
        resaltes=[(t_solo + .6, t7 - .15, r1.caja(fd, cd, fd, cd + 7), .5)])
P.rotulo(t_solo + .5, t7 - .2, "Solo ve el resultado: diff.md", "diff.md", chico=True)

# ------------------------------------------------------------------ 5 · fueron tres
t8, t9 = T("uno corrió").s, T("otro tiene este").s
fc, _ = r1.busca("==> review-code.md", t=vf + .2)
P.plano(t7, t8, r1, tmap=[(t7, v0 + .9), (t7 + .7, vf + .3)], teclas=r1.teclas("head -1 review"), etiqueta="terminal · el veredicto de cada revisor",
        cam=[r1.vista(fc - 2, fc + 8, 0, 40), r1.vista(fc - 1, fc + 8, 0, 36, t=t7 + .8, dur=1.0)])
x0, x1, x2 = r1.orden('grep --color=always "375')
t375 = x2 + .2
f3, c3 = r1.busca("375", t=t375, desde=2)
P.plano(t8, t9, r1, tmap=[(t8, x0 + 1.4), (t8 + 1.2, t375)], teclas=r1.teclas('grep --color=always "375'), etiqueta="terminal · review-verify.md · el verificador",
        cam=[r1.vista(0, 9, 0, 54, margen=.055), r1.vista(1, 8, 0, 54, margen=.055, t=t8 + 1.3, dur=2.2)],
        resaltes=[(T("trescientas setenta").s, t9 - .15, r1.caja(f3, 0, f3 + 1, 54), .5)])
P.rotulo(T("trescientas setenta").s, t9 - .25, "Verificador: 375 corridas", "375 corridas")

# ------------------------------------------------------------------ 6 · el que intenta romperlo
m0, me, mf = ag.orden("grep --color=always -B1")
tm = mf + .2
fm, cm = ag.busca("assume the change is wrong", t=tm, desde=2)
t_asume, t_lanzo, t_no, t10 = T("asume que el").s, T("le lanzó veinte").s, T("no lo rompió").s, T("y el tercero").s
P.plano(t9, t_lanzo, ag, tmap=[(t9, m0 + 2.2), (t9 + 1.3, tm)], teclas=ag.teclas("grep --color=always -B1"), etiqueta="terminal · el encargo de reviewer-refute.md",
        cam=[ag.vista(0, 8, 0, 54, margen=.055), ag.vista(1, 7, 0, 54, margen=.055, t=t9 + 1.4, dur=2.0)],
        resaltes=[(t_asume, t_lanzo - .15, ag.caja(fm, 0, fm + 2, 54), .5)])
P.rotulo(t_asume, t_lanzo - .25, "«Asume que el cambio está mal»", "está mal")
z0, z1, z2 = r1.orden('grep --color=always "20 000')
tz = z2 + .2
fz, cz = r1.busca("20 000 argv al azar", t=tz, desde=2)
fres, cres = r1.busca("resistió", t=tz)
P.plano(t_lanzo, t10, r1, tmap=[(t_lanzo, z0 + 1.6), (t_lanzo + 1.0, tz)], teclas=r1.teclas('grep --color=always "20 000'), etiqueta="terminal · review-refute.md · el que intenta romperlo",
        cam=[r1.vista(0, 11, 0, 54, margen=.055), r1.vista(2, 11, 0, 54, margen=.055, t=t_lanzo + 1.1, dur=2.2)],
        resaltes=[(t_lanzo + 1.1, t_no - .1, r1.caja(fz, 0, fz, 54), .5), (t_no, t10 - .15, r1.caja(fres, 0, fres + 1, 54), .5)])
P.rotulo(t_lanzo + .9, t10 - .25, "20,000 entradas al azar. Resistió.", "Resistió")

# ------------------------------------------------------------------ 7 · el tercero cambia una línea
k0, k1, k2 = r1.orden("grep --color=always -m1")
tk = k2 + .2
fk, ck = r1.busca("Si `numer", t=tk)
f16, c16 = r1.busca("las 16 pruebas pas", t=tk)
fni, cni = r1.busca("no impri", t=tk)
t_linea, t11, t12, t_manana, t13 = T("una sola línea").s, T("las dieciséis pruebas siguieron").s, T("o sea").s, T("si mañana alguien").s, T("antes de regresarlo").s
P.plano(t10, t13, r1, tmap=[(t10, k0 + 1.6), (t10 + 1.1, tk)], teclas=r1.teclas("grep --color=always -m1"), etiqueta="terminal · review-code.md · el hallazgo",
        cam=[r1.vista(0, 12, 0, 54, margen=.055), r1.vista(fk - 2, fk + 5, 0, 54, margen=.055, t=t_linea - .3, dur=1.6), r1.vista(fk - 1, fk + 7, 0, 54, margen=.055, t=t12 - .2, dur=2.4)],
        resaltes=[(t_linea, t11 - .1, r1.caja(fk, 0, fk + 1, 54), .5), (t11, t12 - .1, r1.caja(f16, 0, f16 + 1, 54), .5),
                  (t12 + .3, t13 - .15, r1.caja(fni, 0, fni + 2, 54), .5)])
P.rotulo(t_linea, t11 - .2, "numero < 1  →  numero == 0", "numero == 0", chico=True)
P.rotulo(t11, t12 - .2, "Las 16 pruebas: en verde.", "en verde")
P.rotulo(t_manana, t13 - .25, "Ninguna prueba iba a avisar.", "Ninguna")

# ------------------------------------------------------------------ 8 · otro agente comprueba el hallazgo
h0, h1, h2 = r1.orden("head -3 findings")
j0, j1, j2 = r1.orden("grep -c")
t_real, t14 = T("era real").s, T("lo era").s
P.plano(t13, t14, r1, tmap=[(t13, h0 + .4), (t13 + 1.3, h2 + .2), (t13 + 2.0, j0 + .3), (t_real - .2, j2 + .2)],
        teclas=r1.teclas("head -3 findings") + r1.teclas("grep -c"), etiqueta="terminal · findings.md · quien comprueba los hallazgos",
        cam=[r1.vista(0, 6, 0, 44), r1.vista(0, 6, 0, 40, t=t13 + 1.4, dur=2.4)],
        resaltes=[(t13 + 1.5, t14 - .15, r1.caja(1, 0, 1, 16), .5)])
P.rotulo(t_real - .3, t14 - .2, "Hallazgos comprobados: 2 reales", "2 reales")

# ------------------------------------------------------------------ 9 · segunda vuelta: aprobado
q0, q1, q2 = fin.orden("git log")
w0, w1, w2 = fin.orden("head -1 factory/jobs/001-*/round-2")
d0, d1, d2 = fin.orden("head -1 factory/jobs/001-*/decision")
t_const, t_seg, t15 = T("el constructor agregó").s, T("segunda vuelta").s, T("si el que construye").s
fa, _ = fin.busca("APPROVE", t=d2 + .2)
P.plano(t14, t15, fin, tmap=[(t14, q0 + .8), (t_const, q2 + .2), (t_const + .6, w0 + 2.0), (t_seg - .2, w2 + .3), (t_seg + .5, d0 + 1.5), (t_seg + 1.4, d2 + .3)],
        teclas=fin.teclas("git log") + fin.teclas("head -1 factory/jobs/001-*/round-2") + fin.teclas("head -1 factory/jobs/001-*/decision"),
        etiqueta="terminal · ~/reta · la ronda 2",
        cam=[fin.vista(0, 5, 0, 54, margen=.055), fin.vista(2, 14, 0, 54, margen=.055, t=t_const + .5, dur=1.2), fin.vista(fa - 5, fa + 2, 0, 44, t=t_seg + .5, dur=1.2)],
        resaltes=[(t_const, t_const + 1.6, fin.caja(1, 0, 2, 54), .4), (t_seg + 1.5, t15 - .15, fin.caja(fa, 0, fa, 7), .5)])
P.rotulo(t_seg + .2, t15 - .25, "Ronda 2: aprobado", "aprobado")

# ------------------------------------------------------------------ 10 · el tablero al final: las dos rondas
t16 = T("por eso aquí").s
P.plano(t15, P.dur, tab, tmap=[(t15, 1700), (P.dur, 1760)], etiqueta="navegador · el tablero · el trabajo, ya fusionado", corte="funde",
        cam=[mira(1720, margen=.5), chips(1720, t=t15 + .6, dur=3.0), mira(1720, margen=.2, t=t16, dur=3.0)])
P.rotulo(t16, P.dur - 1.2, "Quien construye nunca tiene la última palabra.", "la última palabra", chico=True)
# ------------------------------------------------------------------ el sonido de la historia
P.acento(t_aun + 1.35, "rechazo")
P.acento(t_16, "ok")
P.acento(T("trescientas setenta").s, "dato")
P.acento(t_no, "ok")
P.acento(t11, "rechazo")
P.acento(t_real - .2, "dato")
P.acento(t_seg + 1.5, "ok")
P.guarda()
