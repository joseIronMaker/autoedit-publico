"""a06 · Rutas y paralelo: un modelo chico reparte los mensajes; lo que no se estorba va a la vez.

Se entiende solo: abre con la bandeja del WhatsApp de la pastelería (cuatro mensajes: un pedido, una queja, una pregunta y un
spam) y cierra en el teléfono, con cada chat contestado por su ruta. Tres tramos animados (`anim/a06.ts`: el portero sella
cada comanda y la canaleta la deja en su charola; luego la comanda de los tres días suelta tres boletos que corren una tras
otra y después a la vez; al final, la bandeja) y, entre ellos, la prueba: las dos corridas, el código y el dibujo del grafo.

Lo que pasó de verdad (cast/02_rutas.cast): el portero mandó el pedido de don Ramiro y la pregunta al agente (9.8 s y 7.3 s);
la queja salió con la respuesta fija de Lucía en 1.2 s y el spam sin respuesta en 0.9 s. El agente despertó 2 de 4 veces.
cast/04_paralelo.cast: tres consultas al horno, 15.0 s una tras otra y 5.5 s a la vez; jueves y viernes hay lugar, el
sábado está lleno. Las partes se suman en el orden de los nodos (jueves, sábado, viernes), no en el que terminan.

    PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a06_rutas/escena.py
"""
import json
import re
import sys
import time
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from clase import Clase  # noqa: E402

P = Clase(AQUI, "a06", 6, "Rutas y paralelo")
T = P.T
CURSO = Path.home() / "tiktok/curso-agentes"
DIBUJO = "dibujo · con los datos de la corrida real"
E_RUN, E_RUNP = "terminal · python lecciones/06_rutas.py", "terminal · python lecciones/06_paralelo.py"
E_CODR, E_CODP = "terminal · lecciones/06_rutas.py", "terminal · lecciones/06_paralelo.py"
E_RUT = "LangGraph · el dibujo que genera de 06_rutas.py"
BLANCO = "#ffffff"
VELO = .58                                                               # en una foto blanca, lo de alrededor queda en penumbra
CC = 54


def texto(cast):
    """Lo que la grabación imprimió, sin colores (como `vecast.py`)."""
    filas = [json.loads(l) for l in Path(cast).read_text(encoding="utf-8").splitlines()[1:]]
    t = "".join(f[2] for f in filas if f[1] == "o")
    return re.sub(r"\x1b\[[0-9;?]*[a-zA-Z]|\x1b\]133;A\x07", "", t).replace("\r", "").split("agentes $ exit")[0]


def hora(cast, t):
    """La hora del reloj cuando la grabación imprimió eso (la cabecera del cast trae el segundo en que empezó)."""
    ts = json.loads(Path(cast).read_text(encoding="utf-8").splitlines()[0])["timestamp"]
    return time.strftime("%H:%M", time.localtime(ts + t))


def une(*cajas):
    return min(c[0] for c in cajas), min(c[1] for c in cajas), max(c[2] for c in cajas), max(c[3] for c in cajas)


junta = lambda b: " ".join(x for x in (l.strip() for l in b.strip().splitlines()) if x)
rut = P.term("rutas", AQUI / "cast/02_rutas.cast")
codr = P.term("codr", AQUI / "cast/01_codigo_rutas.cast", cols=70)       # 70: las líneas largas no se parten
par = P.term("par", AQUI / "cast/04_paralelo.cast")
codp = P.term("codp", AQUI / "cast/03_codigo_paralelo.cast", cols=70)
dib = P.imagen("rutas_dibujo", AQUI / "web/06_rutas.png")
NR = json.loads((AQUI / "web/06_rutas.json").read_text(encoding="utf-8"))["nodos"]

# ------------------------------------------------------------------ los textos de la animación: los de las corridas reales
t2 = texto(AQUI / "cast/02_rutas.cast")
B = [(junta(b[1]), b[2], float(b[3]), junta(b[4]))
     for b in re.finditer(r"«(.*?)»\s*\n\s*ruta: (\w+) \(([\d.]+) s\)\n(.*?)(?=\n\n«|\nagentes \$|\Z)", t2, re.S)]
mensajes, rutas, segs, resps = [list(x) for x in zip(*B)]
assert rutas == ["pedido", "queja", "pregunta", "spam"], rutas
assert mensajes[0].startswith("Soy don Ramiro. Quiero un pay de queso") and "betún" in mensajes[1] and "40 personas" in mensajes[2] and "iPhone" in mensajes[3]
assert segs[1] < 1.5 and segs[3] < 1.5 and 9 <= segs[0] < 10, segs     # la voz: «en un segundo; el pedido, en casi diez»
assert resps[1].startswith("Lamento mucho lo que pasó. Le paso tu mensaje a Lucía, la dueña") and resps[3] == "(no se contesta)", resps
assert "viernes" in resps[0] and "320 pesos" in resps[0], resps[0]      # «el viernes sí, por trescientos veinte pesos»
assert sum(r in ("pedido", "pregunta") for r in rutas) == 2               # «el agente despertó solo dos veces de cuatro»
nombres = [(lambda q: f"{q[1] or ''}{q[2]}" if q else "Sin nombre")(re.match(r"Soy (don |doña )?([A-ZÁÉÍÓÚÑ][a-záéíóúñ]+)", x)) for x in mensajes]
assert nombres == ["don Ramiro", "Sin nombre", "Sin nombre", "Sin nombre"], nombres     # solo don Ramiro dijo su nombre
horas = [hora(AQUI / "cast/02_rutas.cast", P.aparece(rut, "«" + x[:20])) for x in mensajes]
t4 = texto(AQUI / "cast/04_paralelo.cast")
pregunta5 = junta(t4.split("» ", 1)[1].split("\n\n", 1)[0])
t_seq, t_par = float(re.search(r"una tras otra: ([\d.]+) s", t4)[1]), float(re.search(r"en paralelo:\s+([\d.]+) s", t4)[1])
assert (t_seq, t_par) == (15.0, 5.5), (t_seq, t_par)                    # la voz: «quince segundos», «cinco segundos y medio»
partes = [junta(p) for p in re.findall(r"- (.*?)(?=\n\s*- |\Z)", t4.split("en paralelo:", 1)[1].split("\n", 1)[1], re.S)]
DIAS = ["jueves", "viernes", "sábado"]
dia_parte = [next(i for i, d in enumerate(DIAS) if d in p) for p in partes]
assert sorted(dia_parte) == [0, 1, 2], (partes, dia_parte)
de = {DIAS[i]: p for i, p in zip(dia_parte, partes)}
assert "cuatro" in de["jueves"] and "dos" in de["viernes"] and "lleno" in de["sábado"], de   # «jueves y viernes sí, sábado no»
H = json.loads((CURSO / "datos/catalogo.json").read_text(encoding="utf-8"))["horno"]
assert not (CURSO / "datos/estado.json").exists(), "hay pedidos nuevos: contarlos en el horno"
dias = [[d, H["ya_apartados"][d], H["pedidos_por_dia"]] for d in DIAS]
assert [c - o for _, o, c in dias] == [4, 2, 0], dias                    # lo mismo que dijeron las tres ramas
TXT = {"nombres": nombres, "mensajes": mensajes, "rutas": rutas, "respuestas": [r if r != "(no se contesta)" else "" for r in resps],
       "horas": horas, "nombre5": "Sin nombre", "hora5": hora(AQUI / "cast/04_paralelo.cast", P.aparece(par, "- ")),
       "pregunta5": pregunta5, "dias": dias, "partes": partes, "dia_parte": dia_parte,
       "t_seq": f"{t_seq:.1f} s", "t_par": f"{t_par:.1f} s"}
# el código grabado: la queja y el spam no llaman a ningún modelo; las tres ramas salen del inicio
tr, tp = texto(AQUI / "cast/01_codigo_rutas.cast"), texto(AQUI / "cast/03_codigo_paralelo.cast")
assert "def queja(e):" in tr and "def spam(e):" in tr and tr.count("invoke") == 2, "clasifica y agente: las dos únicas llamadas"
assert "g.add_edge(START, dia)" in tp and "# las tres salen juntas" in tp

# ------------------------------------------------------------------ las marcas, de la voz
s = lambda f, d=0.0: round(T(f).s + d, 3)


def palabra(w, desde):
    """Tiempo de la primera palabra `w` dicha a partir de `desde`."""
    return round(next(x["s"] for x in T.W if x["s"] >= desde - .05 and re.sub(r"\W", "", x["w"].lower()) == w), 3)


PASO = 1.1                                                         # cada boleto, una tras otra: 1.1 s
M = {"msg": .1, "salen": s("miga es un", -.2), "n_preg0": s("los cuatro tienen", -.1), "n_preg": s("primero los lee", -.3),
     "n_enrutar": s("eso es enrutar"),
     "lee1": s("pedido al agente", -.6), "lee2": s("queja respuesta fija", -.6), "lee3": s("pregunta al agente", -.6),
     "lee4": s("spam no se", -.6), "resumen": s("el agente despertó"),
     "nuevo": s("otro mensaje", -1.5), "parte": s("son tres consultas", .3), "sec": s("una tras otra", -1.4), "paso": PASO,
     "par": s("este grafo las", .4), "suma": s("en el código las", .5),
     "cierra": s("y en el teléfono", -.4), "c1": s("don ramiro sabe", -.1), "c2": s("la queja recibe", -.15),
     "c3": s("el spam nada", -.1), "c4": s("y quien preguntó", -.1), "fin": P.dur,
     # el arranque y el portero: lo que la voz nombra se enciende
     "r1": s("un pedido una", -.1), "r2": s("una queja una", -.1), "r3": s("una pregunta y", -.1), "r4": s("y un spam", .1),
     "cajas": s("cajas que trabajan"), "flechas": s("unidas con flechas"), "chico": s("primero los lee", -.2),
     "camino": s("su camino eso", -.1)}
LEE = [M[f"lee{i}"] for i in range(1, 5)]
assert M["salen"] + 1.2 < M["lee1"] - .7 and all(b - a >= 2.2 for a, b in zip(LEE, LEE[1:])), LEE
assert LEE[3] + 2.0 < M["resumen"] and M["parte"] + 1.1 < M["sec"] and M["sec"] + 3 * PASO + .3 < M["par"]
assert M["cierra"] < M["c1"] < M["c2"] < M["c3"] < M["c4"]
F = PASO / 1.6
agente = [i for i, r in enumerate(rutas) if r in ("pedido", "pregunta")]
SON1 = {"burbujas": [round(M["msg"] + .35, 3)],
        "vuelos": [round(x - .7, 3) for x in LEE] + [round(x + 1.3, 3) for x in LEE],
        "maquina": [[x, round(x + .55, 3)] for x in LEE] + [[round(LEE[i] + 2.0, 3), round(LEE[i] + 3.2, 3)] for i in agente],
        "sellos": [round(x + .6, 3) for x in LEE], "fichas": [round(x + .85, 3) for x in LEE]}
contestados = [i for i, r in enumerate(TXT["respuestas"]) if r]
SON2 = {"burbujas": [round(M["nuevo"] + .45 + .22 * k, 3) for k in range(len(contestados))] + [round(M["nuevo"] + 1.5, 3)],
        "vuelos": [round(M["nuevo"] + 2.4, 3)], "tarjetas": [round(M["parte"] + .22 * k, 3) for k in range(3)],
        "sellos": [round(M["sec"] + PASO * k + .85 * F, 3) for k in range(3)] + [round(M["par"] + .85 * F, 3)],
        "fichas": [round(M["sec"] + PASO * k, 3) for k in range(3)] + [M["par"]]}
COMUN = dict(escena="a06", m=M, txt=TXT)

# ------------------------------------------------------------------ A · la bandeja, el portero y las cuatro rutas
t_b1 = s("así se ve", -.55)
P.grafico(0, t_b1 + .35, "anim", etiqueta=DIBUJO, entra=0, sonidos=SON1, **COMUN)
P.rotulo(s("quien contesta es"), M["salen"] + .4, "Contesta Miga, un agente de IA.", "agente de IA")
P.rotulo(s("primero los lee", .1), s("primero los lee", 3.1), "El modelo: la IA que lee y escribe texto.", "El modelo", chico=True)
P.rotulo(s("un iphone gratis"), M["resumen"] - .3, "Spam: publicidad o fraude.", "Spam")

# ------------------------------------------------------------------ B · la corrida de las rutas, su código y su dibujo
t_asi, t_cod1, t_dib, t_A2 = s("así se ve"), s("código la queja", -.3), s("y en el dibujo", -.25), s("ahora otro grafo", -.3)
t_qy, t_ped = palabra("queja", t_asi), palabra("pedido", t_asi)
a1, e1, _ = rut.orden("python lecciones/06_rutas.py")
fR = [rut.busca(f"ruta: {r} (")[0] for r in rutas]
f0, _ = rut.busca("«Soy don Ramiro")
fF, _ = rut.busca("(no se contesta)")
lin = lambda f: rut.caja(f, 0, f, CC - 1)
P.plano(t_b1, t_cod1, rut, etiqueta=E_RUN, corte="funde",
        tmap=[(t_b1, a1 - .1), (t_b1 + .8, e1 + .05), (t_asi + .3, rut.dur)],
        teclas=rut.teclas("python lecciones/06_rutas.py"),
        cam=[rut.vista(0, 4, 0, CC, libre=True, margen=.05), rut.vista(f0 - 1, fF, 0, CC, t=t_asi, dur=1.0, margen=.04, libre=True)],
        # varios a la vez: solo el trazo, sin velo (los velos se oscurecen entre sí)
        resaltes=[(t_qy, t_cod1 - .15, lin(fR[1]), 0), (t_qy + .35, t_cod1 - .15, lin(fR[3]), 0), (t_ped, t_cod1 - .15, lin(fR[0]), 0)])

a2, e2, f2 = codr.orden("ver lecciones/06_rutas.py")
fq, _ = codr.busca("def queja(e):")
fs_, _ = codr.busca("def spam(e):")
fag, _ = codr.busca("def agente(e):")
t_q2, t_s2, t_dev = palabra("queja", t_cod1 + .3), palabra("spam", t_cod1 + .3), s("devuelven un texto")
P.plano(t_cod1, t_dib, codr, tmap=[(t_cod1, f2 + .05)], etiqueta=E_CODR, corte="funde",
        cam=[codr.vista(fag, fs_ + 1, 0, 70, margen=.05)],
        resaltes=[(t_q2, t_dib - .15, codr.caja(fq, 4, fq + 2, 70), 0), (t_s2, t_dib - .15, codr.caja(fs_, 4, fs_ + 1, 70), 0)])
P.rotulo(t_dev, t_dib - .2, "return: lo que la función devuelve.", "return", chico=True)

t_cla, t_tres = palabra("clasifica", t_dib), palabra("tres", t_dib)
P.plano(t_dib, t_A2 + .35, dib, etiqueta=E_RUT, fondo=BLANCO, corte="funde",
        cam=[dib.vista(caja=(0, 0, dib.ancho, dib.alto), margen=.0, libre=True),
             dib.vista(caja=une(NR["clasifica"], NR["agente"], NR["spam"]), margen=.05, libre=True, t=t_dib + .3, dur=1.1)],
        resaltes=[(t_dib + .05, t_cla + .25, une(NR["__start__"], NR["clasifica"]), VELO),
                  (t_cla, t_tres + .25, NR["clasifica"], VELO),
                  (t_tres, t_A2 + .3, une(NR["clasifica"], NR["agente"], NR["queja"], NR["spam"]), VELO)])
P.rotulo(t_dib, t_A2 - .1, "__start__ y __end__: el principio y el fin.", "__start__ y __end__", chico=True)

# ------------------------------------------------------------------ A2 · otro grafo: tres consultas, una tras otra y a la vez
t_b2 = s("cada rama escribe", -.5)
P.grafico(t_A2, t_b2 + .35, "anim", etiqueta=DIBUJO, sonidos=SON2, **COMUN)

# ------------------------------------------------------------------ B2 · las partes, las flechas del inicio y lo que ahorra cada uno
t_cod2, t_din, t_lan, t_C = s("en el código las", -.3), s("enrutar ahorra dinero", -.25), s("lanzar a la", -.25), s("y en el teléfono", -.4)
a4, e4, _ = par.orden("python lecciones/06_paralelo.py")
fpq, _ = par.busca("» Necesito")
fs4, _ = par.busca("una tras otra:")
fp4, _ = par.busca("en paralelo:")
fP = [par.busca("- ", n=k)[0] for k in range(3)]
fPF = max(i for i, l in enumerate(par._pantalla()) if l.strip())
assert fp4 == fs4 + 1 and fP[0] > fp4, (fs4, fp4, fP)
t_cada, t_suman = s("cada rama escribe"), s("y las tres se")
parte_c = lambda k: par.caja(fP[k], 0, (fP[k + 1] - 1) if k < 2 else fPF, CC - 1)
P.plano(t_b2, t_cod2, par, etiqueta=E_RUNP, corte="funde", tmap=[(t_b2, par.dur)],
        cam=[par.vista(fpq, fPF, 0, CC, margen=.04, libre=True), par.vista(fP[0] - 1, fPF, 0, CC, t=t_cada, dur=1.2, margen=.05, libre=True)],
        resaltes=[(t_cada + .1, t_cod2 - .15, parte_c(0), 0), (t_cada + .4, t_cod2 - .15, parte_c(1), 0),
                  (t_cada + .7, t_cod2 - .15, parte_c(2), 0)])
P.rotulo(t_suman, t_cod2 - .2, "Las tres se suman en la misma lista.", "se suman", chico=True)

_, _, f3 = codp.orden("ver lecciones/06_paralelo.py")
fe3, _ = codp.busca("g.add_edge(START, dia)")
ffor, _ = codp.busca("for dia in DIAS:")
fsg, _ = codp.busca("g = StateGraph(Estado)")
fcp, _ = codp.busca("grafo = g.compile()")
t_fle = palabra("flechas", t_cod2)
P.plano(t_cod2, t_din, codp, tmap=[(t_cod2, f3 + .05)], etiqueta=E_CODP, corte="funde",
        cam=[codp.vista(fsg, fcp, 0, 70, margen=.06)],
        resaltes=[(t_cod2 + .3, t_fle - .05, codp.caja(ffor, 4, ffor + 3, 70), .45), (t_fle, t_din - .15, codp.caja(fe3, 4, fe3, 70), .45)])
P.rotulo(t_fle, t_din - .2, "add_edge: agrega una flecha.", "add_edge", chico=True)

P.plano(t_din, t_lan, rut, etiqueta=E_RUN, corte="funde", tmap=[(t_din, rut.dur)],
        cam=[rut.vista(f0 - 1, fF, 0, CC, margen=.04, libre=True)],
        resaltes=[(t_din + .1, t_lan - .1, lin(fR[1]), 0), (t_din + .3, t_lan - .1, lin(fR[3]), 0)])
P.rotulo(t_din, t_lan - .15, "Enrutar ahorra dinero.", "dinero")
P.plano(t_lan, t_C + .35, par, etiqueta=E_RUNP, corte="funde", tmap=[(t_lan, par.dur)],
        cam=[par.vista(fpq, fp4 + 1, 0, CC, margen=.06, libre=True)],
        resaltes=[(t_lan + .1, t_C + .3, par.caja(fs4, 0, fs4, 22), 0), (t_lan + .5, t_C + .3, par.caja(fp4, 0, fp4, 22), 0)])
P.rotulo(t_lan, t_C - .1, "Lanzar a la vez ahorra tiempo.", "tiempo")
P.acento(t_lan + .55, "dato")

# ------------------------------------------------------------------ C · la bandeja: cada chat contestado por su ruta
P.grafico(t_C, P.dur, "anim", etiqueta=DIBUJO, sonidos={"burbujas": [round(M["cierra"] + .8, 3)], "tarjetas": [M["c1"], M["c4"]]}, **COMUN)
P.guarda()
dur_anim = (t_b1 + .35) + (t_b2 - t_A2) + (P.dur - t_C)
print(f"A: 0 → {t_b1:.2f} · B: → {t_A2:.2f} · A2: → {t_b2:.2f} · B2: → {t_C:.2f} · C: → {P.dur:.2f} · "
      f"animación {dur_anim:.1f} s de {P.dur:.1f} ({dur_anim / P.dur:.0%})")
