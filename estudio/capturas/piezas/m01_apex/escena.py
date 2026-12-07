"""m01 · APEX: tres redes para un carrito autónomo. Lista de planos sobre capturas REALES del proyecto de tesis:
Gazebo grabado con la cámara de seguimiento (c01), la salida de la CNN en vivo dibujada sobre esas grabaciones (c04),
terminales que leen los archivos del repositorio (c02), las páginas del artículo (c03) y una foto del robot real.

    PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/m01_apex/escena.py          # vertical (TikTok)
    FORMATO=h PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/m01_apex/escena.py # horizontal (clase)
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
P = Pieza(AQUI, "m01h" if H else "m01", "ITS Atlixco · MIA", "APEX", serie="APEX · CONTROL NEURONAL", publico="m01")
T = P.T
M = dict(margen=.055)
CAJAS = json.loads((AQUI / "articulo/cajas.json").read_text())


def V(cap, **k):
    return cap.vista(vp=VPX, **k)


def TODO(cap, **k):
    return cap.todo(vp=VPX, **k)


def plano(*a, **k):
    if H:
        k["vp"] = VPX
    return P.plano(*a, **k)


def ini(frase, antes=.12):
    return T(frase).s - antes


# ------------------------------------------------------------------ capturas
arr = P.video("ppo_arranque", AQUI / "cap/ppo_arranque.mp4", fps=25)
cie = P.video("ppo_cierre", AQUI / "cap/ppo_cierre.mp4", fps=25)
cru = P.video("ppo_cruce", AQUI / "cap/ppo_cruce.mp4", fps=25)
mcu = P.video("master_curva", AQUI / "cap/master_curva.mp4", fps=25)
mcr = P.video("master_cruce", AQUI / "cap/master_cruce.mp4", fps=25)
fra = P.video("franja", AQUI / "cap/franja.mp4", fps=15)
vis = P.video("vista", AQUI / "cap/vista.mp4", fps=15)
rl = P.term("rl", AQUI / "cast/02_rl.cast")
fo = P.term("formula", AQUI / "cast/01_formula.cast")
fr = P.term("franjat", AQUI / "cast/03_franja.cast")
real = P.imagen("real", AQUI / "fotos/apex_real.jpg")
cad = P.imagen("freecad", "/home/josec/APEX/simulation/results/apex_freecad_mallas.png")
pista = P.imagen("pista", "/home/josec/APEX/simulation/results/pista_tmr2026_gazebo.png")
apexgz = P.imagen("apexgz", "/home/josec/APEX/simulation/results/apex_gazebo.png")
pag3 = P.imagen("pag3", AQUI / "articulo/pag3.png")
pag5 = P.imagen("pag5", AQUI / "articulo/pag5.png")
pag6 = P.imagen("pag6", AQUI / "articulo/pag6.png")
pag7 = P.imagen("pag7", AQUI / "articulo/pag7.png")

GZ = "Gazebo · CNN + PPO · 0.25 m/s"
CAJA_CNN, CAJA_NARX, CAJA_POL = (686, 246, 871, 368), (709, 550, 1256, 674), (1099, 246, 1273, 368)
FIG1 = (660, 150, 1630, 690)


def chase_zoom(cap, t0, dur):
    """De la cámara completa a un encuadre más cerca del robot, sin detenerse."""
    return [TODO(cap), V(cap, caja=(170, 230, 730, 900), margen=0, t=t0, dur=dur, libre=True)]


# ------------------------------------------------------------------ 1 · el arranque: 182 horas en 6 minutos
t_seis, t_fue, t_apex = ini("en seis minutos", .1), ini("fue dentro de", .1), ini("es apex el")
plano(0, t_seis, arr, tmap=[(0, 0.0), (t_seis, 2 * t_seis)], cam=chase_zoom(arr, .2, t_seis), etiqueta=GZ + " · ×2")
P.rotulo(.1, t_seis - .1, "182 horas de manejo", "182 horas", chico=True)
P.acento(T("ciento ochenta y dos").s, "dato")
a, e, f = rl.orden("grep -E")
th = e + .05
plano(t_seis, t_fue, rl, tmap=[(t_seis, a), (t_seis + .7, th)], teclas=rl.teclas("grep -E"), etiqueta="terminal · APEX · paper/results_macros.tex",
      cam=[V(rl, f0=0, f1=4, c0=0, c1=54, **M), V(rl, f0=rl.busca("RLppoMin}", t=f)[0], f1=rl.busca("RLsimHours}", t=f)[0], c0=0, c1=32,
                                                    t=t_seis + .8, dur=1.4, **M)],
      resaltes=[(t_seis + .9, t_fue - .1, rl.renglon("RLppoMin}", t=f)), (t_seis + 1.3, t_fue - .1, rl.renglon("RLsimHours}", t=f))])
P.rotulo(t_seis + .1, t_fue - .1, "…en 6 minutos de entrenamiento", "6 minutos", chico=True)
P.acento(T("seis minutos").s, "dato")
plano(t_fue, t_apex, pag3, etiqueta="artículo · Fig. 1 · la arquitectura",
      cam=[V(pag3, caja=FIG1, margen=.04), V(pag3, caja=(680, 420, 1290, 700), margen=.04, t=t_fue + .3, dur=1.8)],
      resaltes=[(ini("otra red neuronal", .05), t_apex - .05, CAJA_NARX)])
P.rotulo(ini("otra red neuronal", 0), t_apex - .1, "un simulador que es una red", "una red", chico=True)

# ------------------------------------------------------------------ 2 · APEX y su fórmula
t_hoy = ini("hoy ve el carril")
plano(t_apex, t_hoy, real, etiqueta="foto · APEX, el robot real", cam=[TODO(real, ancho=False), V(real, caja=(60, 420, 940, 1100), t=t_apex + .2, dur=4.4, margen=0)])
P.rotulo(t_apex + .1, t_hoy - .1, "APEX · Torneo Mexicano de Robótica", "APEX", chico=True)
t_sim = ini("en simulación con el")
a1, e1, f1 = fo.orden("sed -n")
a2, e2, f2 = fo.orden("grep -o")
t_mano = T("ajustada a mano").s
plano(t_hoy, t_sim, fo, tmap=[(t_hoy, a1), (t_hoy + .8, e1 + .05), (t_mano - 1.1, a2), (t_mano - .3, e2 + .05)],
      teclas=fo.teclas("sed -n") + fo.teclas("grep -o"), etiqueta="terminal · navigation_control/src/Master.cpp",
      cam=[V(fo, f0=0, f1=6, c0=0, c1=54, **M), V(fo, f0=0, f1=9, c0=0, c1=54, t=t_mano - 1.2, dur=1.0, **M)],
      resaltes=[(t_hoy + 1.0, t_mano - 1.2, fo.renglon("double steer", t=f1, filas=4)),
                (t_mano - .2, t_sim - .1, fo.renglon("'kp_cte'", t=f2, filas=2))])
P.rotulo(t_mano - .2, t_sim - .1, "una fórmula ajustada a mano", "a mano", chico=True)

# ------------------------------------------------------------------ 3 · se sale
t_pierde, t_para = ini("pierde las líneas", .3), ini("para cambiar eso")
plano(t_sim, t_pierde, mcu, tmap=[(t_sim, 0.0), (t_pierde, 2 * (t_pierde - t_sim))], cam=chase_zoom(mcu, t_sim + .3, 3.0),
      etiqueta="Gazebo · controlador actual · 0.25 m/s · ×2")
P.rotulo(t_sim + .1, t_pierde - .1, "el controlador actual, con retraso real", "controlador actual", chico=True)
t_sale = t_para - .7
plano(t_pierde, t_para, mcr, tmap=[(t_pierde, mcr.dur - 2 * (t_sale - t_pierde)), (t_sale, mcr.dur - .04)],
      cam=[V(mcr, caja=(120, 200, 780, 990), margen=0, libre=True), V(mcr, caja=(220, 300, 680, 850), margen=0, t=t_pierde + .2, dur=2.4, libre=True)],
      etiqueta="Gazebo · controlador actual · se sale en el cruce · ×2")
P.rotulo(t_pierde + .1, t_para - .1, "pierde las líneas… y se sale", "se sale", chico=True)
P.acento(t_sale, "rechazo")

# ------------------------------------------------------------------ 4 · el gemelo
t_pista, t_gz, t_tres = ini("y la pista", .1), ini("en gazebo", .1), ini("y luego tres redes")
plano(t_para, t_pista, cad, etiqueta="FreeCAD · el ROSMASTER-A1 de APEX → URDF",
      cam=[V(cad, caja=(0, 60, 640, 500), margen=.02), V(cad, caja=(40, 80, 600, 480), t=t_para + .2, dur=3.0, margen=0)])
plano(t_pista, t_gz, pista, etiqueta="Gazebo · pista TMR 2026, 12 × 8 m",
      cam=[V(pista, caja=(150, 0, 1130, 854), margen=0), V(pista, caja=(260, 60, 1020, 800), t=t_pista + .1, dur=1.6, margen=0)])
plano(t_gz, t_tres, apexgz, etiqueta="Gazebo · APEX en su gemelo digital",
      cam=[V(apexgz, caja=(160, 60, 1120, 854), margen=0), V(apexgz, caja=(260, 120, 900, 760), t=t_gz + .1, dur=2.2, margen=0)])
P.rotulo(t_para + .1, t_tres - .1, "primero, su gemelo digital", "gemelo digital", chico=True)

# ------------------------------------------------------------------ 5 · tres redes
t_ve = ini("la que ve recibe")
plano(t_tres, t_ve, pag3, etiqueta="artículo · Fig. 1 · tres redes",
      cam=[V(pag3, caja=FIG1, margen=.04), V(pag3, caja=FIG1, margen=.0, t=t_tres + .4, dur=3.0)],
      resaltes=[(T("una que ve").s - .05, t_ve - .05, CAJA_CNN, .35), (T("una que imagina").s - .05, t_ve - .05, CAJA_NARX, .35),
                (T("una que maneja").s - .05, t_ve - .05, CAJA_POL, .35)])
P.rotulo(t_tres + .1, t_ve - .1, "ve · imagina · maneja", "imagina", chico=True)

# ------------------------------------------------------------------ 6 · la que ve
t_20, t_dibuja, t_metro, t_prom = ini("de veinte centímetros", .1), ini("y dibuja el", .1), ini("más de un metro", .1), ini("en promedio se")
plano(t_ve, t_20, fra, tmap=[(t_ve, 0.0), (t_20, t_20 - t_ve)], etiqueta="cámara del robot · la franja que ve la red",
      cam=[V(fra, caja=(0, 0, 640, 480), margen=0), V(fra, caja=(0, 260, 640, 480), margen=.02, t=t_ve + .3, dur=2.2)])
b1, eb1, fb1 = fr.orden("python3 -c 'from apex_nn.camera")
b2, eb2, fb2 = fr.orden("python3 -c 'from apex_nn.geometry")
plano(t_20, t_metro, fr, tmap=[(t_20, b1), (t_20 + .6, eb1 + .05), (t_dibuja + .1, b2), (t_dibuja + .7, eb2 + .05)],
      teclas=fr.teclas("python3 -c 'from apex_nn.camera") + fr.teclas("python3 -c 'from apex_nn.geometry"),
      etiqueta="terminal · apex_nn: huella de la imagen y puntos (m)",
      cam=[V(fr, f0=0, f1=4, c0=0, c1=54, **M), V(fr, f0=1, f1=3, c0=0, c1=44, t=t_20 + .6, dur=1.0, **M),
           V(fr, f0=fr.busca("[0.2", t=fb2)[0] - 2, f1=fr.busca("[0.2", t=fb2)[0], c0=0, c1=44, t=t_dibuja + .7, dur=.8, **M)],
      resaltes=[(t_20 + .7, t_dibuja + .1, fr.caja_de("[0.57, 0.77", t=fb1)), (t_dibuja + .8, t_metro - .05, fr.caja_de("[0.2", t=fb2, hasta=42))])
P.rotulo(t_20 + .1, t_metro - .1, "20 cm de imagen → 10 puntos", "10 puntos", chico=True)
plano(t_metro, t_prom, vis, tmap=[(t_metro, 0.0), (t_prom, t_prom - t_metro)], etiqueta="vista superior · ● la CNN en vivo   ○ el carril real",
      cam=[V(vis, caja=(140, 0, 760, 1080), margen=0), V(vis, caja=(190, 40, 710, 1040), margen=0, t=t_metro + .2, dur=2.5)])
P.rotulo(t_metro + .1, t_prom - .1, "hasta 1.1 m adelante", "1.1 m", chico=True)

# ------------------------------------------------------------------ 7 · el error
t_imag = ini("la que imagina aprendió")
FILA_CNN, FILA_POLY = (128, 462, 880, 493), (128, 380, 880, 411)
plano(t_prom, t_imag, pag5, etiqueta="artículo · Tabla I · error medio en 4,060 imágenes de prueba",
      cam=[V(pag5, caja=(124, 150, 890, 500), margen=.03), V(pag5, caja=(124, 300, 890, 500), margen=.02, t=t_prom + .3, dur=2.0)],
      resaltes=[(T("menos de dos").s - .15, T("el método actual").s - .1, FILA_CNN, .45), (T("el método actual").s - .05, t_imag - .05, FILA_POLY, .45)])
P.rotulo(T("menos de dos").s - .1, T("el método actual").s - .15, "CNN: 1.92 cm", "1.92 cm", chico=True)
P.rotulo(T("el método actual").s - .05, t_imag - .1, "método actual: 5.18 cm", "5.18 cm", chico=True)
P.acento(T("menos de dos").s, "dato")

# ------------------------------------------------------------------ 8 · la que imagina
t_ella = ini("con ella simular")
FIG6, PSI = (920, 915, 1700, 1440), (930, 1172, 1700, 1372)
plano(t_imag, t_ella, pag6, etiqueta="artículo · Fig. 6 · 20 s sin ver Gazebo: solo comandos",
      cam=[V(pag6, caja=FIG6, margen=.02), V(pag6, caja=(920, 1150, 1700, 1400), margen=.02, t=T("cuánto gira").s - .3, dur=1.6)],
      resaltes=[(T("cuánto gira").s - .1, t_ella - .05, PSI, .4)])
P.rotulo(t_imag + .1, t_ella - .1, "la NARX sigue el giro real", "NARX", chico=True)
t_ahi = ini("y ahí dentro")
c1_, ec1, fc1 = rl.orden("grep RLspeedup")
plano(t_ella, t_ahi, rl, tmap=[(t_ella, c1_), (t_ella + .6, ec1 + .05)], teclas=rl.teclas("grep RLspeedup"), etiqueta="terminal · APEX · paper/results_macros.tex",
      cam=[V(rl, f0=0, f1=6, c0=0, c1=54, **M), V(rl, f0=rl.busca("RLspeedup}", t=fc1)[0] - 1, f1=rl.busca("RLspeedup}", t=fc1)[0] + 1, c0=0, c1=34,
                                                   t=t_ella + .7, dur=1.4, **M)],
      resaltes=[(t_ella + .8, t_ahi - .05, rl.renglon("RLspeedup}", t=fc1))])
P.rotulo(t_ella + .1, t_ahi - .1, "1928 veces el tiempo real", "1928", chico=True)
P.acento(T("dos mil veces").s, "dato")

# ------------------------------------------------------------------ 9 · la que maneja
t_512, t_solt = ini("con quinientos doce", .2), ini("después la soltamos")
plano(t_ahi, t_512, pag7, etiqueta="artículo · Fig. 7 · PPO: el retorno sube, el error baja",
      cam=[V(pag7, caja=(140, 830, 860, 1200), margen=.03), V(pag7, caja=(140, 830, 620, 1200), margen=.02, t=t_ahi + .3, dur=2.6)])
P.rotulo(t_ahi + .1, t_512 - .1, "prueba y error", "error", chico=True)
d0, ed, fd = rl.orden("grep -n")
plano(t_512, t_solt, rl, tmap=[(t_512, d0), (t_512 + .5, ed + .05)], teclas=rl.teclas("grep -n"), etiqueta="terminal · neural/rl/train_rl.py",
      cam=[V(rl, f0=0, f1=9, c0=0, c1=54, **M), V(rl, f0=5, f1=9, c0=0, c1=54, t=t_512 + .6, dur=1.2, **M)],
      resaltes=[(t_512 + .6, t_solt - .05, rl.caja_de("default=512", t=fd))])
P.rotulo(t_512 + .1, t_solt - .1, "512 carritos a la vez", "512", chico=True)
P.acento(T("quinientos doce").s, "dato")

# ------------------------------------------------------------------ 10 · Gazebo, donde nunca practicó
t_vuelta = ini("dio la vuelta completa")
c_cruce = 8.5                                                      # en el recorte, el robot cruza el cruce (s = 8.25 m)
plano(t_solt, t_vuelta, cru, tmap=[(t_solt, c_cruce - 2 * (t_vuelta - .3 - t_solt)), (t_vuelta - .3, c_cruce), (t_vuelta, c_cruce + .6)],
      cam=chase_zoom(cru, t_solt + .2, 2.4), etiqueta="Gazebo · CNN + PPO · el mismo cruce · ×2")
P.rotulo(t_solt + .1, t_vuelta - .1, "donde nunca había practicado", "nunca", chico=True)
P.acento(t_vuelta - .3, "ok")

# ------------------------------------------------------------------ 11 · los números del artículo
t_todavia, t_siempre = ini("todavía es simulación"), T("la fórmula de siempre").s
F_PPO, F_ACT, F_ACT40, F_PPO40 = (396, 470, 1504, 503), (315, 388, 1504, 421), (315, 571, 1504, 603), (396, 653, 1504, 685)
plano(t_vuelta, t_todavia, pag7, etiqueta="artículo · Tabla IV · lazo cerrado en Gazebo",
      cam=[V(pag7, caja=(321, 380, 1060, 520), margen=.03), V(pag7, caja=(321, 370, 1060, 610), margen=.03, t=t_siempre - .4, dur=1.0)],
      resaltes=[(T("menos de un centímetro").s - .15, t_siempre - .1, F_PPO, .45), (t_siempre - .05, t_todavia - .05, F_ACT, .45), (t_siempre + .25, t_todavia - .05, F_ACT40, .45)])
P.rotulo(T("menos de un centímetro").s - .1, t_siempre - .15, "CNN + PPO: 0.66 cm de error", "0.66 cm", chico=True)
P.rotulo(t_siempre - .05, t_todavia - .1, "la actual: ninguna vuelta", "ninguna", chico=True)
P.acento(T("menos de un centímetro").s, "dato")

# ------------------------------------------------------------------ 12 · lo honesto y lo que sigue
t_sigue = ini("lo que sigue es", .1)
t_cierre = T.W[T("horas de práctica").i - 4]["s"] - .15             # «Ciento ochenta y dos horas de práctica», la del final
plano(t_todavia, t_sigue, pag7, etiqueta="artículo · Tabla IV · a 0.40 m/s",
      cam=[V(pag7, caja=(321, 560, 1060, 700), margen=.03), V(pag7, caja=(900, 560, 1504, 700), margen=.02, t=T("se salió una vez").s - .5, dur=1.2)],
      resaltes=[(T("se salió una vez").s - .2, t_sigue - .05, F_PPO40, .45)])
P.rotulo(t_todavia + .1, t_sigue - .1, "todavía es simulación", "simulación", chico=True)
plano(t_sigue, t_cierre, real, etiqueta="foto · APEX, el robot real",
      cam=[V(real, caja=(60, 420, 940, 1100), margen=0), V(real, caja=(110, 440, 820, 1000), t=t_sigue + .2, dur=2.6, margen=0)])
P.rotulo(t_sigue + .1, t_cierre - .1, "lo que sigue: el robot real", "el robot real", chico=True)

# ------------------------------------------------------------------ 13 · cierre: vuelve la imagen del principio
plano(t_cierre, P.dur, cie, tmap=[(t_cierre, 0.0), (P.dur, min(cie.dur - .05, 2 * (P.dur - t_cierre)))], cam=chase_zoom(cie, t_cierre + .2, 3.5),
      etiqueta=GZ + " · ×2")
P.rotulo(t_cierre + .2, P.dur - 1.0, "182 horas de práctica. Ninguna en una pista.", "Ninguna", chico=True)

P.guarda()

if H:                                                              # la versión horizontal usa el reproductor de esta pieza
    d = edl.REMOTION / "src/pordentro/m01h"
    (d / "index.ts").write_text(
        'import React from "react";\nimport { Composition, registerRoot } from "remotion";\nimport { ApexJugador } from "../ApexJugador";\n'
        'import guion from "./planos.json";\n\n'
        'const Raiz: React.FC = () => React.createElement(Composition, { id: "M01H", component: ApexJugador as any, width: 1920, height: 1080, fps: 30,\n'
        '  durationInFrames: Math.ceil((guion as any).dur * 30), defaultProps: { guion: guion as any } });\nregisterRoot(Raiz);\n', encoding="utf-8")
