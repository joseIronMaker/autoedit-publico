"""p04 · El cuarto propio. Lista de planos sobre capturas reales: el worktree y la sesión del trabajo 001 de `reta`,
con la corrida viva (cast/01) y después de la fusión (cast/03), y el diagrama Mermaid del documento de la fábrica.

    PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/p04_cuarto/escena.py
"""
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from edl import Pieza  # noqa: E402

P = Pieza(AQUI, "p04", "4 / 7", "El cuarto propio")
T = P.T
du = P.term("durante", AQUI / "cast/01_durante.cast")
fa = P.term("fabrica", AQUI / "cast/02_fabrica.cast")
de = P.term("despues", AQUI / "cast/03_despues.cast")
dg = P.imagen("diagrama", AQUI / "web/diagrama_quien.png")
M = dict(margen=.055)
DG = "docs de la fábrica · diagrama «Quién hace el trabajo»"
caja3 = lambda x0, y0, x1, y1: (x0 * 3, y0 * 3, x1 * 3, y1 * 3)       # el diagrama está fotografiado a 3x
C1, C2, C3 = caja3(20, 400, 312, 575), caja3(330, 400, 622, 575), caja3(640, 400, 932, 575)

# ------------------------------------------------------------------ 1 · tres a la vez, en la misma carpeta
# El cuadro 0 es el diagrama del documento y la cámara ya va recorriendo los tres cambios; después, el número real.
c0, c1, c2 = fa.orden("grep -n '\"concurrency")
t1, t2 = T("uno cambia un").s, T("esta fábrica lo").s
P.plano(0, t1, dg, etiqueta=DG, fondo="#0e1014",
        cam=[dg.vista(caja=C1, margen=.1, libre=True), dg.vista(caja=C2, margen=.1, libre=True, t=0.0, dur=1.9), dg.vista(caja=C3, margen=.1, libre=True, t=1.7, dur=1.9),
             dg.vista(caja=caja3(20, 380, 932, 590), margen=.03, libre=True, t=3.4, dur=1.4)])
P.rotulo(.3, t1 - .2, "Tres agentes en la misma carpeta", "Tres agentes")
P.plano(t1, t2, fa, tmap=[(t1, c0 + 1.2), (t1 + .9, c2 + .2)], teclas=fa.teclas("grep -n '\"concurrency"), etiqueta="terminal · ~/factory · cuántos cambios a la vez",
        cam=[fa.vista(0, 3, 0, 54, **M), fa.vista(0, 2, 0, 30, t=t1 + .9, dur=2.4)],
        resaltes=[(t1 + 1.0, t2 - .15, fa.caja(1, 0, 1, 21), .45)])
P.rotulo(t1 + .2, t2 - .2, "Tres a la vez: se pisan.", "se pisan")

# ------------------------------------------------------------------ 2 · el worktree
w0, w1, w2 = du.orden("git worktree list")
b0, b1, b2 = du.orden("git branch")
l0, l1, l2 = du.orden("ls .worktrees/")
k0, k1, k2 = du.orden("ls .worktrees/001")
t_wt, t3, t_carp, t_rama, t_hist, t_arch, t4 = (T("el worktree").s, T("un worktree es").s, T("otra carpeta").s, T("con su propia rama").s,
                                                 T("el mismo historial").s, T("pero archivos separados").s, T("aquí cada cambio").s)
P.plano(t2, t3, du, tmap=[(t2, w0 - .1), (t_wt - .7, w2 + .2)], teclas=du.teclas("git worktree list"), etiqueta="terminal · ~/reta · con la corrida viva",
        cam=[du.vista(0, 4, 0, 40), du.vista(0, 4, 0, 64, t=t_wt - .7, dur=1.2, **M)],
        resaltes=[(t_wt - .3, t3 - .15, du.caja(2, 0, 3, 64), .45)])
P.rotulo(t_wt - .2, t3 - .2, "git worktree: otra copia de trabajo", "git worktree", chico=True)
tk = k2 + .2
fw, _ = du.busca("001-repartir-a-los-jugadores", t=tk, desde=6)
fr, _ = du.busca("+ factory/001", t=tk)
P.plano(t3, t_hist, du, tmap=[(t3, b0), (t3 + 1.6, b2 + .2), (t_carp - 1.3, l0), (t_carp - .1, l2 + .1), (t_carp + .3, k0 + 1.5), (t_carp + 1.4, tk)],
        teclas=du.teclas("git branch") + du.teclas("ls .worktrees/") + du.teclas("ls .worktrees/001"), etiqueta="terminal · ~/reta · la copia del trabajo 001",
        cam=[du.vista(0, 7, 0, 64, **M), du.vista(fr - 1, fw + 3, 0, 50, t=t_carp - .4, dur=1.4)],
        resaltes=[(t_carp + 1.5, t_rama - .15, du.caja(fw, 0, fw + 2, 44), .45), (t_rama, t_hist - .15, du.caja(fr, 0, fr, 38), .45)])
P.rotulo(t_carp, t_rama - .2, "Otra carpeta…", "Otra carpeta")
P.rotulo(t_rama, t_hist - .2, "…con su propia rama", "su propia rama")
s0, s1, s2 = du.orden("git -C .worktrees/001", 0)
g0, g1, g2 = du.orden("git -C .worktrees/001", 1)
tg = g2 + .2
fs, _ = du.busca(" M reta.py", t=tg)
fg, _ = du.busca("abb3b9f (HEAD", t=tg)
P.plano(t_hist, t4, du, tmap=[(t_hist, tg)], etiqueta="terminal · ~/reta · la misma historia, otros archivos",
        cam=[du.vista(fs - 2, fg + 3, 0, 64, **M), du.vista(fs - 2, fg + 2, 0, 64, t=t_hist + .3, dur=3.0, **M)],
        resaltes=[(t_hist + .2, t_arch - .15, du.caja(fg, 0, fg + 2, 64), .45), (t_arch, t4 - .15, du.caja(fs, 0, fs + 1, 22), .45)])
P.rotulo(t_hist, t_arch - .2, "El mismo historial…", "mismo historial")
P.rotulo(t_arch, t4 - .2, "…archivos separados", "separados")

# ------------------------------------------------------------------ 3 · cada cambio, su cuarto
t_cuarto, t5 = T("es su cuarto").s, T("y en ese cuarto").s
P.plano(t4, t5, dg, etiqueta=DG, fondo="#0e1014",
        cam=[dg.vista(caja=caja3(20, 380, 932, 590), margen=.03, libre=True), dg.vista(caja=C1, margen=.1, libre=True, t=t4 + .5, dur=1.6),
             dg.vista(caja=C2, margen=.1, libre=True, t=t_cuarto + .3, dur=1.6)])
P.rotulo(t_cuarto, t5 - .2, "Cada cambio, su cuarto propio", "cuarto propio")

# ------------------------------------------------------------------ 4 · una sola sesión, de principio a fin
p0, p1, p2 = du.orden("ps -eo args")
j0, j1, j2 = du.orden("cat factory/jobs/001-")
t_misma, t6, t_num, t7, t_ret, t8 = T("la misma de").s, T("la primera vez").s, T("guarda su número").s, T("cuando hay que").s, T("retoma esa").s, T("así lo que").s
tp = p2 + .1
fp, _ = du.busca("claude -p Job: 001", t=tp)
P.plano(t5, t6, du, tmap=[(t5, p0 + 2.2), (t5 + 1.4, tp)], teclas=du.teclas("ps -eo args"), etiqueta="terminal · ~/reta · los procesos de Claude Code, en vivo",
        cam=[du.vista(fp - 4, fp + 1, 0, 64, **M), du.vista(fp - 3, fp + 1, 0, 64, t=t5 + 1.5, dur=2.6, **M)],
        resaltes=[(t5 + 1.6, t6 - .15, du.caja(fp, 0, fp, 64), .45)])
P.rotulo(t5 + 1.5, t_misma - .2, "Una sola sesión de Claude Code", "Una sola sesión", chico=True)
P.rotulo(t_misma, t6 - .2, "La misma, de principio a fin", "La misma")
tj = j2 + .2
fi, _ = du.busca('"id": "febcac10', t=tj)
P.plano(t6, t7, du, tmap=[(t6, tj)], etiqueta="terminal · ~/reta · session.json del trabajo, al empezar",
        cam=[du.vista(fi - 3, fi + 6, 0, 56), du.vista(fi - 2, fi + 4, 0, 52, t=t6 + .3, dur=2.6)],
        resaltes=[(t_num - .5, t7 - .15, du.caja(fi, 0, fi, 49), .45)])
P.rotulo(t6 + .2, t7 - .2, "La abre y guarda su número", "su número")
q0, q1, q2 = de.orden("grep -n '\"id")
P.plano(t7, t8, de, tmap=[(t7, q0 + 2.0), (t7 + 1.4, q2 + .2)], teclas=de.teclas("grep -n '\"id"), etiqueta="terminal · ~/reta · session.json, ya con sus dos turnos",
        cam=[de.vista(0, 9, 0, 54, **M), de.vista(1, 9, 0, 54, t=t7 + 1.5, dur=2.6, **M)],
        resaltes=[(t7 + 1.6, t_ret - .3, de.caja(4, 0, 5, 54), .45), (t_ret - .2, t8 - .15, de.caja(7, 0, 8, 54), .45)])
P.rotulo(t7 + 1.5, t_ret - .3, "Ronda 1: sesión febcac10…", "febcac10", chico=True)
P.rotulo(t_ret - .2, t8 - .2, "Ronda 2: la misma. La retoma.", "La retoma")

# ------------------------------------------------------------------ 5 · lo que aprendió, lo sigue sabiendo
r0, r1, r2 = fa.orden("grep -n -o")
t_nada, t9 = T("y nada de un").s, T("mientras tanto").s
P.plano(t8, t_nada, fa, tmap=[(t8, r0 + 2.4), (t8 + 1.3, r2 + .2)], teclas=fa.teclas("grep -n -o"), etiqueta="terminal · factory/bin/session · abrir o retomar",
        cam=[fa.vista(0, 5, 0, 54, **M), fa.vista(1, 4, 0, 40, t=t8 + 1.4, dur=2.6)],
        resaltes=[(t8 + 1.5, t_nada - .15, fa.caja(2, 0, 2, 26), .45)])
P.rotulo(t8 + 1.4, t_nada - .2, "Lo que aprendió, lo sigue sabiendo.", "lo sigue sabiendo", chico=True)
P.plano(t_nada, t9, dg, etiqueta=DG, fondo="#0e1014",
        cam=[dg.vista(caja=caja3(20, 380, 622, 590), margen=.04, libre=True), dg.vista(caja=caja3(330, 380, 932, 590), margen=.04, libre=True, t=t_nada + .3, dur=3.0)])
P.rotulo(t_nada, t9 - .2, "Nada de un cambio estorba a otro.", "estorba")

# ------------------------------------------------------------------ 6 · main no se toca; al final, un script fusiona
t10, t_fus, t_borra, t11 = T("solo cuando el").s, T("un script lo fusiona").s, T("y el cuarto").s, T("lo curioso es").s
tb = b2 + .2
fm, _ = du.busca("* main", t=tb)
P.plano(t9, t10, du, tmap=[(t9, tb)], etiqueta="terminal · ~/reta · las ramas, con la corrida viva",
        cam=[du.vista(fm - 3, fm + 2, 0, 50), du.vista(fm - 2, fm + 1, 0, 44, t=t9 + .2, dur=2.4)],
        resaltes=[(t9 + .4, t10 - .15, du.caja(fm, 0, fm, 8), .45)])
P.rotulo(t9 + .3, t10 - .2, "La rama principal no se toca.", "no se toca")
m0, m1, m2 = de.orden("git log")
x0, x1, x2 = de.orden("git worktree list")
y0, y1, y2 = de.orden("ls .worktrees")
P.plano(t10, t_borra - .2, de, tmap=[(t10, m0 + 1.2), (t10 + 1.2, m2 + .2)], teclas=de.teclas("git log"), etiqueta="terminal · ~/reta · después: la fusión",
        cam=[de.vista(0, 12, 0, 54, **M), de.vista(0, 8, 0, 54, t=t_fus - .6, dur=1.6, **M)],
        resaltes=[(t_fus - .2, t_borra - .35, de.caja(1, 0, 2, 54), .45)])
P.rotulo(t_fus - .2, t_borra - .4, "Un script lo fusiona.", "fusiona")
P.plano(t_borra - .2, t11, de, tmap=[(t_borra - .2, x0 + .6), (t_borra + .7, x2 + .2), (t_borra + 1.0, y0 + .8), (t_borra + 1.9, y2 + .2)],
        teclas=de.teclas("git worktree list") + de.teclas("ls .worktrees"), etiqueta="terminal · ~/reta · después: ya no hay worktree",
        cam=[de.vista(0, 4, 0, 46), de.vista(0, 4, 0, 42, t=t_borra + .8, dur=2.0)],
        resaltes=[(t_borra + 2.0, t11 - .15, de.caja(3, 0, 3, 3), .45)])
P.rotulo(t_borra, t11 - .2, "Y el cuarto se borra.", "se borra")

# ------------------------------------------------------------------ 7 · de dónde salió la idea
h0, h1, h2 = fa.orden("grep -n -A2")
t12, t_rama2, t13, t14 = T("así trabajaba ya").s, T("una rama por").s, T("la fábrica no inventó").s, T("copió una que").s
P.plano(t11, t13, fa, tmap=[(t11, h0 + 1.4), (t11 + 1.5, h2 + .2)], teclas=fa.teclas("grep -n -A2"), etiqueta="terminal · factory/bin/session · la nota del autor",
        cam=[fa.vista(0, 8, 0, 54, **M), fa.vista(1, 8, 0, 54, t=t11 + 1.6, dur=3.0, **M)],
        resaltes=[(t12, t_rama2 - .1, fa.caja(2, 0, 3, 54), .45), (t_rama2, t13 - .15, fa.caja(4, 0, 5, 54), .45)])
P.rotulo(t12, t13 - .2, "Así trabajaba ya su dueño, a mano.", "a mano")
P.plano(t13, P.dur, dg, etiqueta=DG, fondo="#0e1014", corte="funde",
        cam=[dg.vista(caja=C1, margen=.1, libre=True), dg.vista(caja=C2, margen=.1, libre=True, t=t13 + .2, dur=2.6),
             dg.vista(caja=caja3(20, 380, 932, 590), margen=.03, libre=True, t=t14 - .3, dur=3.2)])       # termina en los tres cuartos, legibles
P.rotulo(t13 + .2, t14 - .2, "No inventó una forma nueva de programar.", "No inventó", chico=True)
P.rotulo(t14, P.dur - 1.2, "Copió una que ya funcionaba.", "ya funcionaba")
# ------------------------------------------------------------------ el sonido de la historia
P.acento(t_ret - .2, "ok")
P.acento(t_fus - .2, "fusion")
P.acento(t_borra + 2.0, "dato")
P.guarda()
