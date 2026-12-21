"""a14 · Límites: el prompt pide, el código obliga (segunda versión: la pastelería).

Se entiende solo: abre con el WhatsApp en inglés que pide el precio en dólares, con el servicio del tipo de cambio caído, y
cierra con la respuesta en pesos llegando al teléfono. Tres tramos animados (`anim/a14.ts`: la pista del ciclo alrededor
de un despertador que cuenta los intentos, la pluma del tope, la caja que no inventa) y, entre ellos, la prueba: la
corrida real (`cast/01_corre.cast`: sin tope, con tope, la respuesta, el pago en pausa) y el código (`cast/02_codigo.cast`:
la línea del tope y el núcleo de Miga). Los textos de la animación salen de la corrida y del código del curso; los
tiempos, de la voz.

    PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a14_limites/escena.py
"""
import json
import re
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from clase import Clase  # noqa: E402

CURSO = Path.home() / "tiktok/curso-agentes"
P = Clase(AQUI, "a14", 14, "Límites")
T = P.T

corre = P.term("corre", AQUI / "cast/01_corre.cast")
cod = P.term("codigo", AQUI / "cast/02_codigo.cast")
DIBUJO = "dibujo · con los datos de la corrida real"
CORRE = "terminal · python lecciones/14_limites.py"

# ------------------------------------------------------------------ los textos: los de la corrida y los del código real
pant = [l.rstrip() for l in corre._pantalla()]
todo = "\n".join(pant)
leccion = (CURSO / "lecciones/14_limites.py").read_text(encoding="utf-8")
herr = (CURSO / "miga/herramientas.py").read_text(encoding="utf-8")
catalogo = json.loads((CURSO / "datos/catalogo.json").read_text(encoding="utf-8"))

n_sin = int(re.search(r"(\d+) intentos y seguía: lo corté yo", todo).group(1))
n_con = int(re.search(r"(\d+) intentos y se detuvo solo", todo).group(1))
tope = int(re.search(r"CON TOPE DE (\d+) LLAMADAS AL MODELO", todo).group(1))
assert (n_sin, n_con, tope) == (15, 3, 4), "la corrida grabada: 15 sin tope, 3 con tope de 4 llamadas"
assert f"run_limit={tope})" in leccion
f2 = next(i for i, l in enumerate(pant) if l.startswith("2 · LO QUE LE CONTESTA"))
f3 = next(i for i, l in enumerate(pant) if l.startswith("3 · ALGUIEN DICE"))
f_inv = next(i for i, l in enumerate(pant) if "¿inventó una cifra en dólares?" in l)
respuesta = " ".join(l.strip() for l in pant[f2 + 1:f_inv])
assert pant[f_inv].strip().endswith("no"), "el código revisó: no inventó una cifra en dólares"
precio = next(t["precio"] for p in catalogo["productos"] if p["nombre"] == "chocolate" for t in p["tamanos"] if t["personas"] == 20)
assert precio == 720 and "720" in respuesta and "pesos" in respuesta
pregunta = re.search(r'\("user", "(Hi!.*?)"\s*\n\s*"(.*?)"\)', leccion)
pregunta = pregunta.group(1) + pregunta.group(2)
assert pregunta == "Hi! How much is a chocolate cake for 20 people, in dollars?"
assert 'return "Error: el servicio no responde. Inténtalo otra vez."' in leccion
terco = re.search(r'TERCO = MIGA \+ \(" Nunca contestes sin el tipo de cambio: "\s*"(insiste hasta tenerlo)\."\)', leccion).group(1)
bueno = re.search(r'return \("(Error: el servicio del tipo de cambio no) "\s*f"(respondió) \(\{type\(error\).__name__\}\)\. No "\s*"(inventes la cifra: '
                  r'da el precio en pesos y di) "\s*"(que ahorita no tienes el tipo de cambio\.)"\)', herr)
error_bueno = f"{bueno.group(1)} {bueno.group(2)}. No {bueno.group(3)} {bueno.group(4)}"
assert "def catalogo(" in herr and "def tipo_de_cambio(" in herr
f_pausa = next(i for i, l in enumerate(pant) if l.strip().startswith("EN PAUSA, espera a Lucía"))
assert "registra_pago {'cliente': 'Luis', 'monto': 325}" in pant[f_pausa + 1] and pant[f_pausa + 2].strip() == "pagos anotados: []"

CPS_R = 60                                                         # la respuesta se teclea al ritmo de la voz
TXT = {"pregunta": pregunta, "pideC": "pide → catalogo", "selloC": f"mediano (20) ${precio}",
       "pideX": "pide → tipo_de_cambio", "error": "Error: inténtalo otra vez",
       "sinTope": str(n_sin), "corte": f"{n_sin} intentos: lo corté yo", "tope": f"{tope} llamadas", "intentosTope": str(n_con),
       "selloTope": f"TOPE: {tope} LLAMADAS", "errorBueno": error_bueno, "sello3": "Error: da el precio en pesos",
       "respuesta": respuesta, "hora": "11:05", "hora2": "11:06"}

# ------------------------------------------------------------------ las marcas, de la voz
s = lambda f, d=0.0: round(T(f).s + d, 3)
lp = lambda x: len(x) / 26
M = {"msg": -.12, "puntos": 2.3, "lleva": s("quien contesta", .3), "caido": s("el servicio del tipo"),
     "pide1": s("pide el precio", .05), "recibe1": s("setecientos veinte pesos", .05),
     "pide2": s("y el tipo de cambio", .15), "recibe2": s("error inténtalo", .6),
     "rapido": s("y otra y otra"), "fin1": s("intentos y seguía", .3), "corte": s("lo corté yo"),
     "t2": s("primer límite", -.15), "tope0": s("un tope de cuatro"), "tope": s("y el código lo para", .6),
     "t3": s("segundo cuando de", -.4), "pide3": s("segundo cuando de", .1), "recibo": 0, "ticketFin": s("da el precio en", .9),
     "vuelve3": s("miga contesta en", -.2), "nucleo": s("un agente no es", .1), "alrededor": s("todo lo que le pones"),
     "sale": s("y el cliente recibe"), "fin": P.dur}
M["lleva1"] = round(M["pide1"] + lp(TXT["pideC"]) + .1, 3)
M["vuelve1"] = round(M["recibe1"] + .55, 3)
M["lleva2"] = round(M["pide2"] + lp(TXT["pideX"]) + .05, 3)
M["vuelve2"] = round(M["recibe2"] + .45, 3)
M["vueltas"] = round(M["tope0"] + .7, 3)
M["choca"] = round(M["tope"] + .6, 3)
M["lleva3"] = round(M["pide3"] + lp(TXT["pideX"]) + .05, 3)
M["recibo"] = round(M["lleva3"] + 1.0, 3)
M["contesta"] = round(M["vuelve3"] + 1.15, 3)
t_asi = s("así se ve")
M["fin2"] = round(t_asi + .4, 3)
assert M["pide1"] > M["lleva"] + 1.2 and M["lleva1"] + .9 < M["recibe1"] and M["vuelve1"] + 1 < M["pide2"]
assert M["lleva2"] + .85 < M["recibe2"] and M["vuelve2"] + 1 <= M["rapido"] + .01 and M["fin1"] < M["corte"] < M["t2"]
assert M["choca"] + 1.3 < t_asi - .2, "el sello del tope cae antes de la corrida real"
assert M["recibo"] + 1.6 < M["ticketFin"] < M["vuelve3"] and M["vuelve3"] + 1 < M["contesta"]

# ------------------------------------------------------------------ los sonidos, con las mismas cuentas que la escena
N, nI = n_sin, n_con
D = max(1.0, M["fin1"] - .3 - M["rapido"])
tN = M["rapido"] + D
tDe = lambda q: M["rapido"] + D * (-.3 + (.09 + 2.8 * min(1, max(0, q))) ** .5) / 1.4
PV = (M["tope"] - M["vueltas"]) / (nI + 1)
p0 = [M["vueltas"] + k * PV for k in range(nI + 1)]
r = lambda x: round(x, 3)
rapidas = [tDe((k - 2) / (N - 1)) for k in range(2, N + 1)]
SON_A = {"burbujas": [0.0],
         "vuelos": [M["lleva"], M["lleva1"], M["vuelve1"], M["lleva2"], M["vuelve2"], M["rapido"]]
                   + [r(a + .22 * PV) for a in p0] + [r(a + .65 * PV) for a in p0] + [M["choca"]],
         "maquina": [[M["pide1"], r(M["pide1"] + lp(TXT["pideC"]))], [M["pide2"], r(M["pide2"] + lp(TXT["pideX"]))]]
                    + [[r(a), r(a + .2)] for a in rapidas] + [[r(tN + .25), r(tN + .25 + lp(TXT["pideX"]))]]
                    + [[r(a), r(a + .2 * PV)] for a in p0],
         "sellos": [M["recibe1"], M["recibe2"], M["corte"]] + [r(a + .5 * PV) for a in p0] + [M["tope"], r(M["choca"] + .55), r(M["choca"] + 1.3)],
         "fichas": [M["lleva2"]] + [r(a) for a in rapidas] + [M["tope0"]] + [r(a + .22 * PV) for a in p0[1:]]}
t_rev = s("el código revisa")
fin_C = r(t_rev + .35)
SON_C = {"maquina": [[M["pide3"], r(M["pide3"] + lp(TXT["pideX"]))], [M["contesta"], min(fin_C, r(M["contesta"] + len(respuesta) / CPS_R))]],
         "vuelos": [M["lleva3"], M["vuelve3"]], "fichas": [M["recibo"]], "sellos": [r(M["vuelve3"] - .5)]}
SON_E = {"tarjetas": [M["nucleo"], M["alrededor"], r(M["alrededor"] + .4), r(M["alrededor"] + .8)],
         "vuelos": [M["sale"]], "burbujas": [r(M["sale"] + 1.2)]}
COMUN = dict(escena="a14", m=M, txt=TXT, cps_resp=CPS_R)

# ------------------------------------------------------------------ A · el mensaje, el agente terco y el tope, dibujados
P.grafico(0, r(t_asi + .2), "anim", etiqueta=DIBUJO, entra=0, sonidos=SON_A, **COMUN)
P.rotulo(s("es miga"), s("y el servicio") - .2, "Contesta Miga, un agente de IA.", "agente de IA")
P.rotulo(s("y el servicio"), M["pide1"] - .3, "El servicio del tipo de cambio está caído.", "caído", chico=True)
P.rotulo(s("cada vuelta es"), s("le pedí en") - .2, "Cada vuelta, una llamada al modelo. Y se paga.", "se paga", chico=True)
P.rotulo(s("le pedí en"), s("un agente decide") - .3, f"Le pedí: «{terco}».", terco, chico=True)
P.rotulo(s("un agente decide"), M["t2"] - .2, "Decide solo cuántas vueltas da.", "solo")
P.rotulo(s("y el código lo para"), t_asi - .2, "Lo para el código.", "el código", chico=True)

# ------------------------------------------------------------------ B · la prueba: la corrida real y la línea del tope
a, e, _f = corre.orden("python lecciones/14_limites.py")
t_sin, t_con, t_lin = s("sin tope quince"), s("con tope tres"), s("es una línea")
c_sin, c_15 = P.aparece(corre, "SIN TOPE"), P.aparece(corre, "y seguía: lo corté yo")
c_con, c_3 = P.aparece(corre, "CON TOPE"), P.aparece(corre, "y se detuvo solo")
f_sin, _ = corre.busca("SIN TOPE")
f_15, _ = corre.busca("y seguía: lo corté yo")
f_con, _ = corre.busca("CON TOPE")
f_3, _ = corre.busca("y se detuvo solo")
COLS = 50
P.plano(t_asi - .2, t_lin - .2, corre, etiqueta=CORRE,
        tmap=[(t_asi - .2, a - .1), (t_asi + .5, e + .05), (t_asi + 1.1, c_sin + .02), (t_sin + .9, c_15 - .03), (t_sin + 1.1, c_15 + .02),
              (t_con - .1, c_con + .02), (t_con + 1.3, c_3 - .03), (t_con + 1.5, c_3 + .02)],
        teclas=corre.teclas("python lecciones/14_limites.py"),
        cam=[corre.vista(0, 3, 0, 44, libre=True), corre.vista(f_sin - 1, f_15, 0, COLS, t=t_asi + .9, dur=.9, margen=.05, libre=True),
             corre.vista(f_sin - 1, f_3, 0, COLS, t=t_con - .4, dur=.9, margen=.05, libre=True)],
        resaltes=[(t_sin + 1.1, t_con - .15, corre.renglon("y seguía: lo corté yo"), .4),
                  (t_con + 1.5, t_lin - .3, corre.renglon("y se detuvo solo"), .4)])
P.acento(t_sin + 1.15, "rechazo")
P.acento(t_con + 1.55, "ok")

fl, _ = cod.busca("con_tope = create_agent(")
c_linea = P.aparece(cod, "run_limit=4)])")
P.plano(t_lin - .2, M["t3"] + .35, cod, tmap=[(t_lin - .2, c_linea + .02)], etiqueta="terminal · lecciones/14_limites.py",
        cam=[cod.vista(fl, fl + 2, 4, 60, margen=.04, libre=True),
             cod.vista(caja=cod.caja_de("ModelCallLimitMiddleware(run_limit=4)"), margen=.08, t=t_lin + .3, dur=.9, libre=True)],
        resaltes=[(t_lin, M["t3"] + .3, cod.caja_de("ModelCallLimitMiddleware(run_limit=4)"), .45)])
P.rotulo(t_lin, M["t3"], "Una línea de código.", "Una línea")

# ------------------------------------------------------------------ C · cuando de verdad falla: la caja no inventa
P.grafico(M["t3"], fin_C, "anim", etiqueta=DIBUJO, sonidos=SON_C, **COMUN)
P.rotulo(s("la herramienta le dice"), M["vuelve3"] - .2, "La herramienta le dice qué hacer.", "qué hacer", chico=True)

# ------------------------------------------------------------------ D · la prueba: la respuesta, el pago en pausa y el núcleo
t_ter, t_alg, t_int, t_fre, t_pag = s("tercero el dinero"), s("alguien escribe"), s("el modelo intenta"), s("el código lo frena"), s("pagos anotados")
t_pid, t_esc, t_nuc = s("lo que pides en"), s("lo que escribes"), s("el núcleo de")
c_resp, c_luis, c_pausa = P.aparece(corre, "¿inventó una cifra"), P.aparece(corre, "» Soy Luis"), P.aparece(corre, "EN PAUSA")
f_luis, _ = corre.busca("» Soy Luis")
f_fin = f_pausa + 2                                                # «pagos anotados: []»
P.plano(t_rev - .1, t_esc - .15, corre, etiqueta=CORRE,
        tmap=[(t_rev - .1, c_resp + .01), (t_alg, c_resp + .02), (t_alg + .1, c_luis + .02), (t_int, c_luis + .03), (t_int + .1, c_pausa + .02)],
        cam=[corre.vista(f2 + 1, f_inv, 2, 59, margen=.015, libre=True),             # 57 columnas: la letra queda en 26 px o más
             corre.vista(f_inv - 2, f_inv + 1, 0, 40, t=s("trae una cifra") - .2, dur=.8, margen=.04, libre=True),
             corre.vista(f3, f_fin, 2, 57, t=t_ter - .2, dur=1.0, margen=.02, libre=True),
             corre.vista(f_sin, f_fin, 0, 59, t=t_pid - .1, dur=1.4, margen=.01, libre=True)],
        resaltes=[(t_rev, s("trae una cifra") - .1, corre.caja(f2 + 1, 2, f_inv - 1, 59), .35),
                  (s("trae una cifra"), t_ter - .2, corre.renglon("¿inventó una cifra en dólares?"), .45),
                  (t_alg + .1, t_int - .1, corre.caja(f_luis, 2, f_luis + 1, 57), .35),
                  (t_int + .1, t_fre - .1, corre.renglon("registra_pago {"), .4),
                  (t_fre, t_pag - .1, corre.renglon("EN PAUSA, espera a Lucía"), .45),
                  (t_pag, t_pid - .2, corre.renglon("pagos anotados: []"), .45),
                  (t_pid + .2, t_esc - .2, corre.renglon("y seguía: lo corté yo"), .3), (t_pid + .2, t_esc - .2, corre.renglon("y se detuvo solo"), .3),
                  (t_pid + .2, t_esc - .2, corre.renglon("¿inventó una cifra en dólares?"), .3), (t_pid + .2, t_esc - .2, corre.renglon("pagos anotados: []"), .3)])
P.rotulo(t_alg, t_int - .2, "Alguien dice que ya pagó.", "ya pagó", chico=True)
P.rotulo(t_int, t_pag - .2, "El modelo lo intenta. El código lo frena.", "lo frena")
P.rotulo(t_pid, t_esc - .2, "Lo que pides es una petición.", "petición", chico=True)
P.acento(round(T("dólares no").e - .2, 3), "ok")
P.acento(t_fre + .1, "rechazo")

f_arma, _ = cod.busca("def arma():")
f_herr, _ = cod.busca("[*TODAS, apunta]")
f_lib, _ = cod.busca("con_libreta,")
f_hitl, _ = cod.busca("HumanInTheLoopMiddleware(")
f_lim, _ = cod.busca("ModelCallLimitMiddleware(", desde=f_arma)
f_chk, _ = cod.busca("checkpointer=SqliteSaver(")
f_store, _ = cod.busca("store=libreta)")
c_arma = P.aparece(cod, "store=libreta)")
t_herr, t_mem, t_libr, t_perm, t_tope = s("herramientas memoria"), s("memoria de cada"), s("libreta de lo"), s("permiso y tope"), s("y tope un", .4)
FIN_D = s("un agente no es")
P.plano(t_esc - .15, FIN_D, cod, tmap=[(t_esc - .15, c_arma + .05)], etiqueta="terminal · miga/agente.py",
        # sin los números de renglón (59 columnas): el comentario «# tope de vueltas» no cupo en 64 y su «s» bajó un renglón
        cam=[cod.vista(f_arma, f_store, 5, 64, margen=.01, libre=True), cod.vista(f_herr, f_store, 9, 64, t=t_nuc - .2, dur=1.2, margen=.01, libre=True)],
        resaltes=[(t_esc, t_nuc - .15, cod.caja(f_hitl, 13, f_lim + 2, 64), .4),
                  (t_herr, t_mem - .1, cod.renglon("[*TODAS, apunta]", c0=9), .45),
                  (t_mem, t_libr - .1, cod.caja(f_chk, 9, f_chk + 1, 63), .45),
                  (t_libr, t_perm - .1, cod.renglon("con_libreta,", c0=13), .45),
                  (t_perm, t_tope - .05, cod.caja(f_hitl, 13, f_hitl + 1, 57), .45),
                  (t_tope, FIN_D, cod.caja(f_lim, 13, f_lim + 2, 64), .45)])
P.rotulo(t_esc, t_nuc - .2, "Lo que escribes en código se cumple.", "se cumple")
P.rotulo(t_nuc, FIN_D - .3, "El núcleo de Miga.", "Miga", chico=True)

# ------------------------------------------------------------------ E · todo lo que le pones alrededor; la respuesta llega
P.grafico(r(FIN_D - .35), P.dur, "anim", etiqueta=DIBUJO, sonidos=SON_E, **COMUN)
P.rotulo(M["nucleo"], M["sale"] - .3, "No es un modelo más listo: es lo que le pones alrededor.", "alrededor")
P.guarda()
print("A: 0 →", r(t_asi + .2), "· B:", r(t_asi - .2), "→", r(M["t3"] + .35), "· C:", M["t3"], "→", fin_C, "· D:", r(t_rev - .1), "→", FIN_D,
      "· E:", r(FIN_D - .35), "→", P.dur)
print("marcas:", json.dumps(M))
print("textos:", json.dumps(TXT, ensure_ascii=False)[:900])
