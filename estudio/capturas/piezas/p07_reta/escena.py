"""p07 · Reta. Lista de planos sobre capturas reales: la corrida completa de la fábrica sobre el mini producto `reta`
(la terminal donde se lanzó, el tablero fotografiado cada 8 s, lo que dejó escrito) y el programa ya funcionando.

    PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/p07_reta/escena.py
"""
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from edl import Pieza  # noqa: E402
import tablero as TB  # noqa: E402

P = Pieza(AQUI, "p07", "7 / 7", "Reta")
T = P.T
pet = P.term("peticion", AQUI / "cast/04_peticion.cast")
corre = P.term("corre", AQUI / "cast/03_corre.cast", filas=66)
recep = P.term("recepcion", AQUI.parent / "p01_peticion/cast/02_recepcion.cast")
prod = P.term("producto", AQUI / "cast/01_producto.cast")
cue = P.term("cuentas", AQUI / "cast/05_cuentas.cast")
fun = P.term("funciona", AQUI / "cast/06_funciona.cast")
glog = P.term("gitlog", AQUI / "cast/07_gitlog.cast")
carp = P.term("carpeta", AQUI / "cast/08_carpeta.cast")
fotos, _t0 = TB.fotos(AQUI / "tablero")
tab = P.serie("tablero", fotos)
M = dict(margen=.055)
TABL = "navegador · el tablero de la fábrica, durante la corrida"


def mira(t_cap, margen=.25, **k):
    x0, y0, x1, y1 = TB.tarjeta(tab, t_cap)
    # Más cerca que el ancho completo: a 1080 px de ancho la letra del tablero no se lee en un teléfono (crítica de Argon).
    return tab.vista(caja=(0, y0 - 130, 940, y1 + (y1 - y0) * margen), margen=0, libre=True, **k)


def fila(t_cap, n=0, lado=None, **k):
    """La fila n de casillas de la tarjeta (0 = ronda 1, 1 = ronda 2); `lado` = "izq" o "der" la mira de cerca."""
    x0, y0, x1, y1 = TB.casillas(tab, t_cap, n)
    a = x1 - x0
    if lado == "izq":
        x1 = x0 + a * .55
    elif lado == "der":
        x0 = x0 + a * .45
    return tab.vista(caja=(x0, y0 - 70, x1, y1 + 70), margen=.02, libre=True, **k)


# ------------------------------------------------------------------ 1 · quince renglones → la corrida entera en 5 s
# El cuadro 0 ya es el tablero con la tarjeta en marcha: los 27 minutos reales pasan mientras la voz dice de qué partió.
t1, t_eq, t2 = T("pedían un programa").s, T("en equipos parejos").s, T("minuto cero").s
a_video = lambda tc: (t1 - .15) * (tc - 60) / (1730 - 60)             # tiempo del tablero → tiempo del video
paradas = (60, 200, 330, 540, 700, 1100, 1135, 1300, 1420, 1570, 1665, 1730)
# La cámara no descansa entre parada y parada: cada tramo dura hasta el siguiente y alterna qué tan cerca mira.
claves = [mira(60, margen=.5)]
for k, tc in enumerate(paradas[1:], 1):
    antes = max(0.0, a_video(paradas[k - 1]))
    claves.append(mira(tc, margen=.1 if k % 2 else .5, t=antes, dur=max(.25, a_video(tc) - antes)))
P.plano(0, t1, tab, tmap=[(0, 60), (t1 - .15, 1730)], etiqueta=TABL + " · 27 minutos en 5 segundos", cam=claves)
P.rotulo(.15, t1 - .2, "15 renglones de texto → 27 minutos", "27 minutos", chico=True)
c0, c1, c2 = pet.orden("grep -c")
h0, h1, h2 = pet.orden("head -8")
th = h2 + .2
ft, _ = pet.busca("# Repartir", t=th)
fe, _ = pet.busca("Equipo 1: Ana", t=th)
P.plano(t1, t2, pet, tmap=[(t1, c2 + .2), (t1 + .5, h0 + .9), (t1 + 1.3, th)], teclas=pet.teclas("head -8"), etiqueta="terminal · ~/reta · la petición",
        cam=[pet.vista(0, 5, 0, 46), pet.vista(ft - 1, fe + 2, 0, 54, t=t1 + 1.2, dur=1.6, **M)],
        resaltes=[(t1 + .1, t1 + 1.2, pet.caja(1, 0, 1, 3), .4), (t1 + 1.5, t_eq - .3, pet.caja(ft, 0, ft, 46), .45), (t_eq - .2, t2 - .15, pet.caja(fe, 4, fe + 1, 30), .45)])
P.rotulo(t1 + .2, t2 - .2, "Un programa que arme equipos parejos", "equipos parejos", chico=True)

# ------------------------------------------------------------------ 2 · minuto cero
r0, r1, r2 = corre.orden("factory/bin/run")
fr, _ = corre.busca("factory/bin/run", t=r1 + .1, desde=40)
t3 = T("minuto tres").s
P.plano(t2, t3, corre, tmap=[(t2, r0 - .1), (t2 + 1.6, r1 - .08)], teclas=corre.teclas("factory/bin/run"), etiqueta="terminal · ~/reta · factory/bin/run",
        cam=[corre.vista(fr - 5, fr + 1, 0, 64, **M), corre.vista(fr - 3, fr + 1, 0, 50, t=t2 + .2, dur=2.2, ancla=.6)],
        resaltes=[(t2 + .3, t3 - .15, corre.caja(fr, 0, fr, 23), .4)])
P.rotulo(t2 + .1, t3 - .2, "Minuto 0 · Corre el comando", "Minuto 0")

# ------------------------------------------------------------------ 3 · minuto tres: recepción
d0, d1, d2 = recep.orden("head -5")
td = d2 + .2
t_como, t_manda, t4 = T("como no queda").s, T("la manda directo").s, T("minuto ocho").s
P.plano(t3, t_como, tab, tmap=[(t3, 30), (t_como, 175)], etiqueta=TABL + " · recepción",
        cam=[mira(100, margen=1.0), mira(100, t=t3 + .2, dur=1.6, margen=.3)])
P.rotulo(t3 + .1, t_como - .2, "Minuto 3 · Recepción la acepta", "Minuto 3")
fv, _ = recep.busca("VIA: 2", t=td)
P.plano(t_como, t_manda, recep, tmap=[(t_como, td)], etiqueta="terminal · ~/reta · lo que decidió recepción",
        cam=[recep.vista(0, 8, 0, 44), recep.vista(1, 7, 0, 32, t=t_como + .2, dur=2.0)],
        resaltes=[(t_como + .3, t_manda - .15, recep.caja(fv, 0, fv, 6), .45)])
P.rotulo(t_como + .2, t_manda - .2, "No queda ninguna decisión abierta", "ninguna", chico=True)
P.plano(t_manda, t4, tab, tmap=[(t_manda, 172), (t_manda + .9, 200), (t4, 330)], etiqueta=TABL + " · construcción",
        cam=[mira(170, margen=1.2), mira(260, t=t_manda + .8, dur=.9, margen=.4)])
P.rotulo(t_manda, t4 - .2, "Directo a construir", "construir")

# ------------------------------------------------------------------ 4 · minuto ocho: la puerta
t_script, t5 = T("un script corre las").s, T("entran tres revisores").s
P.plano(t4, t5, tab, tmap=[(t4, 420), (t_script, 500), (t_script + 1.0, 530), (t5, 548)], etiqueta=TABL + " · la puerta corre las pruebas",
        cam=[mira(450, margen=.5), mira(450, t=t4 + .2, dur=2.0, margen=.15), mira(530, t=t_script + .9, dur=.9, margen=.2)])
P.rotulo(t4 + .1, t_script - .2, "Minuto 8 · El constructor termina", "Minuto 8")
P.rotulo(t_script, t5 - .2, "Un script corre las pruebas: pasan", "pasan", chico=True)

# ------------------------------------------------------------------ 5 · tres revisores; uno lo regresa
t_dos, t_terc, t_regr, t6 = T("dos aprueban").s, T("el tercero encuentra").s, T("y lo regresa").s, T("minuto veintiuno").s
P.plano(t5, t6, tab, tmap=[(t5, 560), (t_terc, 1090), (t_regr - .1, 1108), (t_regr + .8, 1128), (t6, 1180)], etiqueta=TABL + " · revisión, ronda 1",
        cam=[mira(700, margen=.2), fila(1090, 0, "der", t=t5 + .3, dur=1.6), fila(1090, 0, "izq", t=t_terc - .2, dur=1.2), mira(1128, t=t_regr + .6, dur=.9, margen=.4)])
P.rotulo(t5 + .1, t_dos - .1, "Entran tres revisores", "tres revisores")
P.rotulo(t_dos, t_terc - .2, "Dos aprueban", "aprueban")
P.rotulo(t_terc, t6 - .2, "El tercero encuentra un hueco. Regresa.", "Regresa", chico=True)

# ------------------------------------------------------------------ 6 · minuto veintiuno: segunda vuelta
t_ahora, t7 = T("ahora los tres").s, T("minuto veintisiete").s
P.plano(t6, t7, tab, tmap=[(t6, 1270), (t6 + 1.2, 1300), (t_ahora, 1400), (t7 - .9, 1549), (t7 - .2, 1570)], etiqueta=TABL + " · revisión, ronda 2",
        cam=[mira(1280, margen=.3), mira(1320, t=t6 + 1.0, dur=1.0, margen=.15), fila(1540, 1, t=t_ahora - .3, dur=1.6), mira(1570, t=t7 - .5, dur=.6, margen=.3)])
P.rotulo(t6 + .1, t_ahora - .2, "Minuto 21 · Segunda vuelta, corregida", "Minuto 21", chico=True)
P.rotulo(t_ahora, t7 - .2, "Ahora los tres aprueban", "los tres")

# ------------------------------------------------------------------ 7 · minuto veintisiete: fusión y lo que deja escrito
g0, g1, g2 = glog.orden("git log")
tg = g2 + .2
t_fus, t_deja, t_hizo, t_apr, t_ver, t8 = (T("un script lo fusiona").s, T("y deja escrito").s, T("qué se hizo").s, T("qué se aprendió").s,
                                            T("y las pruebas nuevas").s, T("el programa pasó").s)
P.plano(t7, t_deja, tab, tmap=[(t7, 1640), (t_fus, 1655), (t_fus + .8, 1665), (t_deja, 1720)], etiqueta=TABL + " · terminado",
        cam=[mira(1640, margen=.8), mira(1700, t=t_fus + .6, dur=.9, margen=.25)])
P.rotulo(t7 + .1, t_deja - .2, "Minuto 27 · Un script lo fusiona", "Minuto 27", chico=True)
fm, _ = glog.busca("docs(factory): memoria", t=tg)
fa_, _ = glog.busca("docs(factory): aprendizajes", t=tg)
fs, _ = glog.busca("test: guarda las sondas", t=tg)
fg, _ = glog.busca("merge(factory)", t=tg)
P.plano(t_deja, t8, glog, tmap=[(t_deja, tg)], etiqueta="terminal · ~/reta · git log: lo que quedó en el repositorio",
        cam=[glog.vista(fg - 1, fa_ + 5, 0, 54, **M), glog.vista(fg, fa_ + 2, 0, 54, t=t_hizo - .4, dur=2.4, **M)],
        resaltes=[(t_deja + .2, t_hizo - .1, glog.caja(fg, 0, fg, 52), .4), (t_hizo, t_apr - .1, glog.caja(fm, 0, fm, 52), .45),
                  (t_apr, t_ver - .1, glog.caja(fa_, 0, fa_, 52), .45), (t_ver, t8 - .15, glog.caja(fs, 0, fs, 52), .45)])
P.rotulo(t_hizo, t_apr - .15, "Qué se hizo: la memoria", "la memoria")
P.rotulo(t_apr, t_ver - .15, "Qué se aprendió", "aprendió")
P.rotulo(t_ver, t8 - .2, "Y las pruebas del verificador", "verificador")

# ------------------------------------------------------------------ 8 · de 3 pruebas a 20
u0, u1, u2 = prod.orden("python3 -m unittest")
v0, v1, v2 = cue.orden("python3 -m unittest")
t_veinte, t9 = T("a veinte").s, T("el trabajo costó").s
f3, _ = prod.busca("Ran 3 tests", t=u2 + .2)
P.plano(t8, t_veinte - .3, prod, tmap=[(t8, u2 + .2)], etiqueta="terminal · ~/reta · antes: las pruebas del programa",
        cam=[prod.vista(f3 - 2, f3 + 3, 0, 46), prod.vista(f3 - 1, f3 + 2, 0, 36, t=t8 + .1, dur=1.6)],
        resaltes=[(t8 + .2, t_veinte - .4, prod.caja(f3, 0, f3, 11), .45)])
f20, _ = cue.busca("Ran 20 tests", t=v2 + .2)
P.plano(t_veinte - .3, t9, cue, tmap=[(t_veinte - .3, v2 + .2)], etiqueta="terminal · ~/reta · después: las pruebas del programa",
        cam=[cue.vista(f20 - 2, f20 + 3, 0, 46), cue.vista(f20 - 1, f20 + 2, 0, 36, t=t_veinte - .2, dur=1.6)],
        resaltes=[(t_veinte - .2, t9 - .15, cue.caja(f20, 0, f20, 12), .45)])
P.rotulo(t8 + .1, t9 - .2, "De 3 pruebas a 20", "20")

# ------------------------------------------------------------------ 9 · las cuentas
k0, k1, k2 = cue.orden("factory/bin/job timeline")
tk = k2 + .2
t_once, t_sin, t_fij, t_con, t_rev, t10, t_comp, t11 = (T("once dólares").s, T("sin contar a").s, T("y fíjate en").s, T("construir menos").s, T("revisar más").s,
                                                        T("aquí lo caro").s, T("es comprobar que").s, T("y el programa").s)
fb, _ = cue.busca("build", t=tk)
fv_, _ = cue.busca("review", t=tk)
ftot, _ = cue.busca("trabajo", t=tk)
P.plano(t9, t11, cue, tmap=[(t9, k0 + .6), (t_once - .4, tk)], teclas=cue.teclas("factory/bin/job timeline"), etiqueta="terminal · ~/reta · factory/bin/job timeline 1",
        cam=[cue.vista(0, 9, 0, 44), cue.vista(1, 8, 0, 38, t=t_once - .4, dur=1.6), cue.vista(1, 6, 0, 30, t=t_fij, dur=2.2), cue.vista(1, 8, 0, 38, t=t10, dur=2.6)],
        resaltes=[(t_once - .2, t_fij - .1, cue.caja(ftot, 0, ftot, 37), .45), (t_con - .1, t_rev - .1, cue.caja(fb, 0, fb, 24), .45), (t_rev, t10 - .1, cue.caja(fv_, 0, fv_, 24), .45),
                  (t_comp - .2, t11 - .15, cue.caja(fv_, 0, fv_, 24), .45)])
P.rotulo(t_once - .2, t_sin - .1, "El trabajo: $11.66 (precio de API)", "$11.66", chico=True)
P.rotulo(t_sin, t_fij - .1, "Sin contar la sesión que coordina", "coordina", chico=True)
P.rotulo(t_con - .1, t_rev - .1, "Construir: $2.86", "$2.86")
P.rotulo(t_rev, t10 - .2, "Revisar: $7.52", "$7.52")
P.rotulo(t10, t11 - .2, "Lo caro es comprobar que está bien.", "comprobar")

# ------------------------------------------------------------------ 10 · ¿y el programa? funciona
p0, p1, p2 = fun.orden("python3 reta.py Ana Luis Memo Paco Sofi")
q0, q1, q2 = fun.orden("python3 reta.py Ana Luis Memo Paco Sofi Toño")
w0, w1, w2 = cue.orden("ls factory/jobs")
t_func, t12, t_ev, t13, t14 = T("funciona").s, T("quince renglones veintisiete").s, T("y cada paso").s, T("una fábrica de software no").s, T("es una carpeta").s
P.plano(t11, t_ev - .2, fun, tmap=[(t11, p0 + .2), (t_func - .25, p1 - .05), (t_func, p2 + .1)],
        teclas=fun.teclas("python3 reta.py Ana Luis Memo Paco Sofi"), etiqueta="terminal · ~/reta · el programa que construyó la fábrica",
        cam=[fun.vista(0, 3, 0, 46), fun.vista(0, 3, 0, 38, t=t_func, dur=1.6), fun.vista(0, 3, 0, 44, t=t12, dur=3.0)],
        resaltes=[(t_func + .1, t_ev - .35, fun.caja(1, 0, 2, 26), .45)])
P.rotulo(t_func, t12 - .2, "Funciona.", "Funciona")
P.rotulo(t12 + .1, t_ev - .25, "15 renglones · 27 minutos", "27 minutos")
tw = w2 + .2
f26, _ = cue.busca("26", t=tw, desde=6)
P.plano(t_ev - .2, t13, cue, tmap=[(t_ev - .2, w0 + 2.0), (t_ev + .8, tw)], teclas=cue.teclas("ls factory/jobs"), etiqueta="terminal · ~/reta · la evidencia de la ronda 1",
        cam=[cue.vista(f26 - 7, f26 + 1, 0, 54, **M), cue.vista(f26 - 2, f26 + 1, 0, 50, t=t_ev + .8, dur=1.6)],
        resaltes=[(t_ev + .9, t13 - .15, cue.caja(f26, 0, f26, 3), .45)])
P.rotulo(t_ev, t13 - .2, "Cada paso dejó su evidencia", "evidencia")

# ------------------------------------------------------------------ 11 · no es magia: una carpeta y un proceso
l0, l1, l2 = carp.orden("ls -A")
t_proc = T("y un proceso").s
P.plano(t13, t14 - .1, tab, tmap=[(t13, 1700), (t14, 1740)], etiqueta=TABL + " · el trabajo, ya fusionado",
        cam=[mira(1720, margen=.5), fila(1720, 0, t=t13 + .2, dur=2.2)])
P.rotulo(t13 + .1, t14 - .25, "Una fábrica de software no es magia.", "no es magia", chico=True)
P.plano(t14 - .1, t_proc - .1, carp, tmap=[(t14 - .1, l0 + .1), (t14 + .5, l2 + .2)], teclas=carp.teclas("ls -A"), etiqueta="terminal · ~/reta · el producto, por dentro",
        cam=[carp.vista(0, 4, 0, 44), carp.vista(0, 4, 0, 40, t=t14 + .5, dur=2.0)],
        resaltes=[(t14 + .6, t_proc - .25, carp.caja(1, 0, 3, 40), .35)])
P.rotulo(t14, t_proc - .2, "Es una carpeta…", "una carpeta")
P.plano(t_proc - .1, P.dur, tab, tmap=[(t_proc - .1, 1740), (P.dur, 1800)], etiqueta=TABL + " · el trabajo, ya fusionado", corte="funde",
        cam=[fila(1720, 0), mira(1720, t=t_proc, dur=3.6, margen=.4)])
P.rotulo(t_proc, P.dur - 1.2, "…y un proceso que nadie se puede saltar.", "nadie se puede saltar", chico=True)

# ------------------------------------------------------------------ el sonido de la historia
P.acento(t_dos + .2, "ok")
P.acento(t_regr + .75, "rechazo")
P.acento(t_ahora + .5, "ok")
P.acento(t_fus + .7, "fusion")
P.acento(t_once - .2, "dato")
P.acento(t_con - .1, "dato")
P.acento(t_rev, "dato")
P.acento(t_func + .05, "ok")
P.guarda()
