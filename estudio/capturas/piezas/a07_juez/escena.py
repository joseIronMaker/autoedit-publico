"""a07 · El juez: quien escribe no debería ser quien aprueba (el patrón evaluador-optimizador).

Se entiende solo: abre con el WhatsApp de Karla (su pastel llegó aplastado y quiere su dinero) y cierra con la respuesta que
le llega. La animación (`anim/a07.ts`) son dos mesas: la del redactor (un modelo teclea el borrador) y la del juez (otro
modelo lo revisa contra la tarjeta de reglas, el código cuenta los caracteres, un sello lo rechaza o lo aprueba y los motivos
regresan en papelitos). Entre los tramos animados, la prueba: las reglas en el código, la corrida real, `juzga` y `sigue`, y
el dibujo que LangGraph genera del grafo.

Lo que pasó de verdad (cast/01_corre.cast): ronda 1 de 221 caracteres (pasa el tope de 300) que prometía «gestionar tu
devolución»; el juez la rechazó con dos motivos, los dos de la regla 1 (reponer, no reembolsar). Ronda 2 de 248 caracteres:
«no hacemos devoluciones de dinero, pero… te reponemos tu pastel sin ningún costo» y pide la foto: aprobada.
El subrayado y las reglas tachadas salen de ese veredicto, no de la mano.

    PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a07_juez/escena.py
"""
import json
import re
import sys
import time
from pathlib import Path

import numpy as np
from PIL import Image

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from clase import Clase  # noqa: E402

P = Clase(AQUI, "a07", 7, "El juez")
T = P.T
LECCION = Path.home() / "tiktok/curso-agentes/lecciones/07_juez.py"
DIBUJO = "dibujo · con los datos de la corrida real"
E_RUN, E_COD, E_DIB = "terminal · python lecciones/07_juez.py", "terminal · lecciones/07_juez.py", "LangGraph · el dibujo que genera de 07_juez.py"
BLANCO, VELO = "#ffffff", .58
CC = 54


def texto(cast):
    """Lo que la grabación imprimió, sin colores (como `vecast.py`)."""
    filas = [json.loads(l) for l in Path(cast).read_text(encoding="utf-8").splitlines()[1:]]
    t = "".join(f[2] for f in filas if f[1] == "o")
    return re.sub(r"\x1b\[[0-9;?]*[a-zA-Z]|\x1b\]133;A\x07", "", t).replace("\r", "").split("agentes $ exit")[0]


def hora(cast, t):
    ts = json.loads(Path(cast).read_text(encoding="utf-8").splitlines()[0])["timestamp"]
    return time.strftime("%H:%M", time.localtime(ts + t))


def une(*cajas):
    return min(c[0] for c in cajas), min(c[1] for c in cajas), max(c[2] for c in cajas), max(c[3] for c in cajas)


def tinta(ruta, x0, y0, x1, y1):
    """Caja de los trazos oscuros (una flecha) dentro de esa zona de la foto: se mide en la imagen, no a ojo."""
    a = np.array(Image.open(ruta).convert("RGB")).max(axis=2)[y0:y1, x0:x1] < 120
    ys, xs = np.nonzero(a)
    return int(x0 + xs.min()), int(y0 + ys.min()), int(x0 + xs.max()) + 1, int(y0 + ys.max()) + 1


junta = lambda b: " ".join(x for x in (l.strip() for l in b.strip().splitlines()) if x)
corre = P.term("corre", AQUI / "cast/01_corre.cast")
cod = P.term("codigo", AQUI / "cast/02_codigo.cast", cols=70)            # 70: las líneas largas no se parten
dib = P.imagen("juez", AQUI / "web/07_juez.png")
N = {k: tuple(c) for k, c in json.loads((AQUI / "web/07_juez.json").read_text(encoding="utf-8"))["nodos"].items()}

# ------------------------------------------------------------------ los textos de la animación: los de la corrida real
t1 = texto(AQUI / "cast/01_corre.cast")
queja = junta(t1.split("» ", 1)[1].split("\n\n", 1)[0])
rondas = []
for b in re.finditer(r"RONDA (\d) · (\d+) caracteres\n(.*?)\n(RECHAZADA:\n(.*?)(?=\n\s*\nRONDA)|APROBADA)", t1, re.S):
    txt = junta(b[3])
    assert len(txt) == int(b[2]), (len(txt), b[2], txt)                  # el texto reconstruido es el que el código midió
    motivos = [junta(x) for x in re.split(r"\n\s*- ", "\n" + b[5])[1:]] if b[5] else []
    rondas.append({"n": int(b[1]), "texto": txt, "motivos": motivos})
assert [r["n"] for r in rondas] == [1, 2] and len(rondas[0]["motivos"]) == 2 and not rondas[1]["motivos"], rondas
assert t1.rstrip().endswith("APROBADA") or "APROBADA" in t1.split("RONDA 2")[1]
codigo = LECCION.read_text(encoding="utf-8")
TOPE, RONDAS = int(re.search(r"^TOPE = (\d+)", codigo, re.M)[1]), int(re.search(r"^RONDAS = (\d+)", codigo, re.M)[1])
assert (TOPE, RONDAS) == (300, 4), (TOPE, RONDAS)                        # la voz: «tope, trescientos», «en la cuarta»
assert all(len(r["texto"]) <= TOPE for r in rondas)                      # «el conteo pasa»: lo rechazó el juez, no el código
assert "Clienta: Karla" in codigo and rondas[0]["texto"].startswith("Hola, Karla")
REGLAS = re.search(r'REGLAS = """(.*?)"""', codigo, re.S)[1]
assert "1. Ofrece reponer el pastel sin costo. No promete" in REGLAS and "2. Pide una foto del pastel." in REGLAS
assert "3. Se disculpa sin culpar a nadie." in REGLAS and "se repone, no se reembolsa" in REGLAS
# el veredicto real: a qué regla toca cada motivo (fallan) y qué frase del borrador señaló (subraya)
CLAVES = [r"repon|reembols|devoluci|dinero", r"foto", r"disculp|culp"]
for r in rondas:
    toca = [sorted(i for i, k in enumerate(CLAVES) if re.search(k, mo, re.I)) for mo in r["motivos"]]
    assert all(len(x) == 1 for x in toca), toca                          # cada motivo, una sola regla
    r["fallan"] = sorted({x[0] for x in toca})
    r["subraya"] = ""
assert rondas[0]["fallan"] == [0] and rondas[1]["fallan"] == [], rondas    # los dos motivos son de reponer / no reembolsar
mo = next(x for x in rondas[0]["motivos"] if "devolución" in x)
assert "gestionar" in mo, mo                                              # el juez citó «gestionar una devolución»
rondas[0]["subraya"] = "gestionar tu devolución"
assert rondas[0]["subraya"] in rondas[0]["texto"]
r2 = rondas[1]["texto"]
assert "no hacemos devoluciones de dinero" in r2 and "te reponemos tu pastel sin ningún costo" in r2 and "foto" in r2
TXT = {"queja": queja, "clienta": "Karla",
       "reglas": ["Ofrece reponer el pastel sin costo; no promete reembolso", "Pide una foto del pastel", "Se disculpa sin culpar a nadie"],
       "politica": "la política: un pastel dañado se repone", "tope": TOPE,
       "rondas": [{k: r[k] for k in ("texto", "subraya", "fallan", "motivos")} for r in rondas],
       "hora": hora(AQUI / "cast/01_corre.cast", P.aparece(corre, "» Mi pastel")),
       "hora2": hora(AQUI / "cast/01_corre.cast", P.aparece(corre, "APROBADA"))}

# ------------------------------------------------------------------ las marcas, de la voz
s = lambda f, d=0.0: round(T(f).s + d, 3)


def palabra(w, desde, fin=False):
    """Inicio (o final) de la primera palabra `w` dicha a partir de `desde`."""
    x = next(x for x in T.W if x["s"] >= desde - .05 and re.sub(r"\W", "", x["w"].lower()) == w)
    return round(x["e"] if fin else x["s"], 3)


t_reg, t_A2, t_B = s("las reglas reponer", -.35), s("ronda uno", -.9), s("así se ve", -.5)
t_cod, t_dib, t_C = s("el largo lo", -.35), s("en el dibujo", -.3), s("quien escribe no", -.45)
E1, E2 = s("ronda uno", -.2), s("ronda dos", -.1)
fin_dev = palabra("devolución", E1, fin=True)                       # el borrador 1 acaba de teclearse con «devolución»
fin_foto = palabra("foto", E2, fin=True)                            # y el 2, con «foto»
cps = [round(len(r["texto"]) / (f - (e + .3)), 2) for r, e, f in zip(rondas, (E1, E2), (fin_dev, fin_foto))]
assert all(26 <= c <= 55 for c in cps), cps
L1, L2 = round(fin_dev + .15, 3), round(fin_foto + .15, 3)
J1, J2 = s("doscientos veintiún", -.1), s("doscientos cuarenta", -.1)
JJ1, JJ2 = round(palabra("rechaza", E1) - 2.4, 3), round(palabra("aprobada", J2) - 2.4, 3)   # el sello cae con la palabra
MDT = round(min(2.0, max(.5, palabra("promete", JJ1 + 2.4) - (JJ1 + 3.0))), 3)
V1 = round(max(JJ1 + 3.0 + MDT + 1.2, E2 - 2.2), 3)                # regresa cuando la voz acaba los motivos
M = {"msg": .1, "entra": s("quien contesta es", -.15),             # Miga: las dos mesas entran con su nombre "politica_t": s("no devuelve dinero", -.2),
     "n_si0": 1e9, "n_si1": 1e9,                                     # la pregunta la dice la voz; el letrero sobra
     "escribe1": E1, "lleva1": L1, "juzga1": J1, "espera1": round(JJ1 - J1, 3), "vuelve1": V1,
     "escribe2": E2, "lleva2": L2, "juzga2": J2, "espera2": round(JJ2 - J2, 3),
     "cps1": cps[0], "cps2": cps[1], "mot_dt": MDT,
     "grafo0": s("cajas unidas", -.2), "grafo_flechas": s("con flechas", -.1), "grafo1": s("en una un", .3),
     "regresa": s("regresa con los"), "roles": round(palabra("evaluadoroptimizador", 20) - .1, 3), "grafo2": t_C,
     "sale": s("y karla recibe", -.3), "fin": P.dur}
VISTA = [1170, 760, .45]                                             # las dos mesas enteras: el grafo
M["cam"] = [[M["entra"] + .9, 1150, 800, .48],                       # las dos mesas: eso es Miga
            [s("pero la pastelería", .1), 1660, 600, 1.15],          # la tarjeta: «un pastel dañado se repone»
            [s("por eso miga", .2), *VISTA],
            [s("en una un"), 540, 876, 1], [s("en la otra"), 1840, 876, 1],
            [s("si no pasa"), *VISTA],
            [t_A2 - 1.4, 540, 876, 1],                               # (bajo la captura de las reglas) a la mesa del redactor
            [t_C + .05, *VISTA]]
assert L1 + 1.3 <= J1 < JJ1 + 2.4 and V1 + 1.0 <= E2 - .4 and L2 + 1.3 <= J2 < JJ2 + 2.4 + .2, (L1, J1, JJ1, V1, E2, L2, J2, JJ2)
assert M["regresa"] + 1.8 < t_reg and t_A2 < E1 - .4 and JJ2 + 2.4 + 1 < t_B and t_C < M["sale"]

# sonidos (los mismos tiempos que el dibujo); cada tramo lleva solo los suyos
R_ = [(E1, JJ1, rondas[0]), (E2, JJ2, rondas[1])]
SON = {"maquina": [[round(e + .3, 3), round(e + .3 + len(r["texto"]) / c, 3)] for (e, _, r), c in zip(R_, cps)]
       + [[round(j + .6, 3), round(j + 2.0, 3)] for _, j, _ in R_] + [[round(JJ1 + 3.0, 3), round(JJ1 + 3.0 + 2 * MDT, 3)]],
       "vuelos": [M["entra"], L1, V1, L2, M["sale"]], "sellos": [round(j + 2.4, 3) for _, j, _ in R_],
       "fichas": [round(j + .9 + .45 * k, 3) for _, j, _ in R_ for k in range(3)],
       "tarjetas": [round(JJ1 + 3.0 + MDT * i, 3) for i in range(2)] + [round(V1 + .9, 3)],
       "burbujas": [round(M["msg"] + .25, 3), round(M["sale"] + 1.3, 3)]}


def entre(t0, t1):
    out = {}
    for k, v in SON.items():
        out[k] = [x for x in v if t0 <= (x[0] if isinstance(x, list) else x) < t1]
    return out


COMUN = dict(escena="a07", m=M, txt=TXT)

# ------------------------------------------------------------------ A1 · Karla, la política, las dos mesas y el grafo
P.grafico(0, t_reg + .35, "anim", etiqueta=DIBUJO, entra=0, sonidos=entre(0, t_reg), **COMUN)
P.rotulo(s("quien contesta es"), s("pero la pastelería", -.1), "Contesta Miga, un agente de IA.", "agente de IA")
P.rotulo(s("el modelo le", .1), s("el modelo le", 3.1), "El modelo: la IA que lee y escribe texto.", "El modelo", chico=True)

# ------------------------------------------------------------------ B0 · las reglas son código: REGLAS y TOPE
_, _, fc = cod.orden("ver lecciones/07_juez.py 25 32")
fr = [cod.busca(f"{n}. ")[0] for n in (1, 2, 3)]
ftope, _ = cod.busca("TOPE = 300")
frond, _ = cod.busca("RONDAS = 4")
f0c, _ = cod.busca('REGLAS = """')
t_r0, t_r1, t_r2, t_top = s("reponer el pastel sin"), s("pedir una foto"), s("y disculparse sin"), s("y el código cuenta")
P.plano(t_reg, t_A2, cod, tmap=[(t_reg, fc + .05)], etiqueta=E_COD, corte="funde",
        cam=[cod.vista(f0c, frond, 0, 70, margen=.05, libre=True)],
        resaltes=[(t_r0, t_r1 - .05, cod.caja(fr[0], 4, fr[1] - 1, 70), .45), (t_r1, t_r2 - .05, cod.caja(fr[1], 4, fr[1], 70), .45),
                  (t_r2, t_top - .05, cod.caja(fr[2], 4, fr[2], 70), .45), (t_top, t_A2 - .1, cod.caja(ftope, 4, ftope, 70), .45)])

# ------------------------------------------------------------------ A2 · ronda uno (rechazada) y ronda dos (aprobada)
P.grafico(t_A2, t_B + .35, "anim", etiqueta=DIBUJO, sonidos=entre(t_A2, t_B), **COMUN)

# ------------------------------------------------------------------ B1 · la corrida de verdad
a1, e1, _ = corre.orden("python lecciones/07_juez.py")
fq, _ = corre.busca("» Mi pastel")
fR1, _ = corre.busca("RONDA 1 ·")
fRe, _ = corre.busca("RECHAZADA:")
fR2, _ = corre.busca("RONDA 2 ·")
fAp, _ = corre.busca("APROBADA")
t_ru, t_rech, t_rd, t_apr = palabra("ronda", t_B), palabra("rechazada", t_B), s("ronda dos aprobada"), palabra("aprobada", t_B + 2)
lin = lambda f0, f1: corre.caja(f0, 0, f1, CC - 1)
P.plano(t_B, t_cod, corre, etiqueta=E_RUN, corte="funde", tmap=[(t_B, corre.dur)],
        cam=[corre.vista(fq, fAp, 0, CC, margen=.04, libre=True), corre.vista(fR1 - 1, fAp, 0, CC, t=t_ru - .2, dur=1.4, margen=.04, libre=True)],
        resaltes=[(t_ru, t_rech - .05, lin(fR1, fR1), .45), (t_rech, t_rd - .05, lin(fRe, fR2 - 2), .45),
                  (t_rd, t_apr - .05, lin(fR2, fR2), .45), (t_apr, t_cod - .1, lin(fAp, fAp), .45)])
P.acento(t_apr, "ok")

# ------------------------------------------------------------------ B2 · quién encuentra cada cosa, y el tope de rondas
fla, _ = cod.busca('largo = len(e["respuesta"])')
fif, _ = cod.busca("if largo > TOPE:")
finv, _ = cod.busca("v = juez.invoke(")
fsig, _ = cod.busca('if not e["motivos"] or e["ronda"] >= RONDAS:')
fend = fsig + 1
fult = max(i for i, l in enumerate(cod._pantalla()) if l.strip())
t_promesa, t_juzga, t_tope, t_cuarta = s("como una promesa", .3), s("lo juzga otro"), s("y hay tope", .6), s("en la cuarta")
P.plano(t_cod, t_dib, cod, tmap=[(t_cod, cod.dur)], etiqueta=E_COD, corte="funde",
        cam=[cod.vista(0, fult, 0, 70, margen=.04, libre=True)],
        resaltes=[(t_cod + .3, t_promesa - .05, cod.caja(fla, 4, fla + 3, 70), .45),
                  (t_promesa, t_juzga - .05, cod.caja(fr[0], 4, fr[1] - 1, 70), .45),
                  (t_juzga, t_tope - .05, cod.caja(finv, 4, finv, 70), .45),
                  (t_tope, t_cuarta - .05, cod.caja(frond, 4, frond, 70), .45),
                  (t_cuarta, t_dib - .1, cod.caja(fsig, 4, fend, 70), .45)])
P.rotulo(t_cod + .3, t_promesa - .3, "if largo > TOPE: si mide más que el tope.", "if largo > TOPE", chico=True)
P.rotulo(t_juzga, t_tope - .2, "juez.invoke: aquí trabaja el otro modelo.", "juez.invoke", chico=True)
P.rotulo(t_cuarta, t_dib - .2, "return END: el grafo termina.", "return END", chico=True)

# ------------------------------------------------------------------ B3 · el dibujo: escribe, juzga y la flecha que regresa
ESC, JUZ = N["escribe"], N["juzga"]
_f = tinta(AQUI / "web/07_juez.png", (ESC[0] + ESC[2]) // 2, ESC[3] + 2, ESC[2], JUZ[1] - 2)
assert 15 < _f[2] - _f[0] < 40 and _f[3] - _f[1] > 130, _f                # una flecha sola, de nodo a nodo
FLECHA = (_f[0] - 10, _f[1] - 4, _f[2] + 10, _f[3] + 4)
t_esc, t_juz, t_fle = palabra("escribe", t_dib), palabra("juzga", t_dib), palabra("flecha", t_dib)
P.plano(t_dib, t_C + .35, dib, etiqueta=E_DIB, fondo=BLANCO, corte="funde",
        cam=[dib.vista(caja=(0, 0, dib.ancho, dib.alto), margen=.0, libre=True),
             dib.vista(caja=une(ESC, JUZ, FLECHA), margen=.08, libre=True, t=t_esc - .2, dur=1.2)],
        resaltes=[(t_esc, t_juz - .05, ESC, VELO), (t_juz, t_fle - .05, JUZ, VELO), (t_fle, t_C + .3, FLECHA, VELO)])
P.rotulo(t_dib, t_esc - .1, "__start__ y __end__: el principio y el fin.", "__start__ y __end__", chico=True)

# ------------------------------------------------------------------ C · las dos cajas, y la respuesta que le llega a Karla
P.grafico(t_C, P.dur, "anim", etiqueta=DIBUJO, sonidos=entre(t_C, P.dur + 1), **COMUN)
P.rotulo(s("quien escribe no"), M["sale"] - .1, "Quien escribe no aprueba.", "no aprueba")
P.guarda()
dur_anim = (t_reg + .35) + (t_B - t_A2) + (P.dur - t_C)
print(f"A1: 0 → {t_reg:.2f} · B0: → {t_A2:.2f} · A2: → {t_B:.2f} · B: → {t_C:.2f} · C: → {P.dur:.2f} · "
      f"animación {dur_anim:.1f} s de {P.dur:.1f} ({dur_anim / P.dur:.0%}) · cps {cps} · mot_dt {MDT}")
