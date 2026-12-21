"""a20 · El servicio: un agente que vive en una terminal no atiende a nadie. Salir son tres cosas: una puerta, una dirección y
un permiso. Cierre del curso: no es un modelo más listo, es un sistema.

Se entiende solo: abre con el WhatsApp de Memo a la pastelería («¿Hay lugar el viernes para un chocolate mediano?»), que rebota
en la puerta cerrada, y cierra con la respuesta de verdad en su teléfono. Tres tramos animados (`anim/a20.ts`: el local cerrado
y la placa de bin/revisa; la puerta que se abre, los sobres con su hilo y la pausa del reembolso; la campana de /aprueba y el
teléfono) y, entre ellos, la prueba: `bin/revisa` (`cast/01_revisa.cast`), `uvicorn` y el código del servicio
(`cast/02_servicio.cast`, `cast/03_codigo.cast`) y las tres llamadas de verdad. Los textos de la animación salen de esas
corridas; los tiempos, de la voz.

    PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a20_servicio/escena.py
"""
import json
import re
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from clase import Clase  # noqa: E402

P = Clase(AQUI, "a20", 20, "El servicio")
T = P.T

rev = P.term("revisa", AQUI / "cast/01_revisa.cast")
srv = P.term("servicio", AQUI / "cast/02_servicio.cast", cols=78)    # grabada a 78: la línea de comandos no se puede re-partir
cod = P.term("codigo", AQUI / "cast/03_codigo.cast", cols=68)       # a 68 el renglón 58 de miga/api.py no se parte
DIBUJO = "dibujo · con los datos de la corrida real"
# margen .035 en todas las vistas: la deriva de la cámara (±3.4% de zoom, ±1.2% de lado) cortaba el último carácter con .02
REVISA = "terminal · bin/revisa"
SERVICIO = "terminal · el servicio y tres llamadas"
CODIGO = "código · miga/api.py"

# ------------------------------------------------------------------ lo que dijo la corrida
PRV = [l.rstrip() for l in rev._pantalla()]
fv = lambda txt, desde=0: next(i for i, l in enumerate(PRV) if txt in l and i >= desde)
f_run = fv("agentes $ bin/revisa")
f_pru, f_eva, f_lis = fv("pruebas: OK", f_run), fv("evals: ", f_run), fv("LISTO PARA SUBIR", f_run)
f_no1, f_no2 = fv("NO SUBE: fallan"), fv('python evals/puerta.py ||')
assert PRV[f_eva].strip() == "evals: 12 de 12", PRV[f_eva]

PS = srv._pantalla()
cols = srv.cols
plano_txt = "".join(l.ljust(cols)[:cols] for l in PS)                  # la pantalla de corrido (los renglones se parten a 78)
uvicorn = re.search(r"agentes \$ (uvicorn [^&]+&)", plano_txt).group(1)
envios = [json.loads(m) for m in re.findall(r"--json '(\{.*?\})'", plano_txt)]
salidas = [json.loads(m) for m in re.findall(r'(\{"(?:respuesta|pausa)".*?\})(?=agentes \$)', plano_txt)]
assert uvicorn.startswith("uvicorn miga.api:app --port 8000"), uvicorn
assert [e["hilo"] for e in envios] == ["memo", "lucia"] and len(salidas) == 3, (envios, salidas)
memo, lucia = envios
r_memo, r_pausa, r_aprueba = salidas
pausa = r_pausa["pausa"][0]
assert pausa == {"quiere": "reembolsa", "con": {"monto": 575, "cliente": "Sofía"}}, r_pausa
assert "$720" in r_memo["respuesta"] and "575" in r_aprueba["respuesta"], (r_memo, r_aprueba)
fs_ = lambda txt, desde=0: next(i for i, l in enumerate(PS) if txt in l and i >= desde)
f_cm, f_cl, f_ca = fs_('"hilo": "memo"'), fs_('"hilo": "lucia"'), fs_("/aprueba/lucia")
f_rm, f_rp, f_ra = fs_('{"respuesta":"Hola, Memo'), fs_('{"pausa"'), fs_('{"respuesta":"Listo')
q, monto, cliente = pausa["quiere"], pausa["con"]["monto"], pausa["con"]["cliente"]

CPS = 55
TXT = {"hora": "11:42", "pregunta": memo["texto"], "respuestaMemo": r_memo["respuesta"], "hiloMemo": f"hilo: {memo['hilo']}",
       "terminal1": f"$ python -m miga {memo['hilo']}", "prompt": "tú › ", "revisa": "$ bin/revisa",
       "pruebasOk": PRV[f_pru].strip(), "evalsOk": PRV[f_eva].strip(), "listo": PRV[f_lis].strip(),
       "servicio": "$ " + uvicorn.split(" --log-level")[0],
       "otros": [["página web", "hilo: ana"], ["otro agente", "su hilo"]],   # «ana»: el ejemplo del docstring de miga/api.py
       "lucia": lucia["texto"], "hiloLucia": f"hilo: {lucia['hilo']}",
       "quiere": f"quiere → {q} · monto {monto} · cliente {cliente}",
       "pausaTxt": f"pausa · quiere: {q} · monto: {monto} · cliente: {cliente}", "siLucia": "/aprueba",
       "sello": f"{q} → hecho: {monto}", "respuesta": r_aprueba["respuesta"]}
assert '"hilo": "ana"' in (Path.home() / "tiktok/curso-agentes/miga/api.py").read_text(encoding="utf-8")

# ------------------------------------------------------------------ las marcas, de la voz
s = lambda f, d=0.0: round(T(f).s + d, 3)
r = lambda x: round(x, 3)
lc = lambda x: len(x) / CPS
fin_A = s("si algo falla", -.35)
ini_C = s("ahora cualquier programa", -.35)
fin_C = s("así pasó en", -.35)
ini_E = s("reembolso hecho", -.4)
M = {"msg": .3, "mundo": s("y miga su", -.3), "choca": s("no lo ve", -.3), "terminal": s("miga vive en"),
     "tres": s("para atender clientes", -.2), "tresCosas": s("y salir son")}
M["fin1"] = M["t2"] = s("primera una puerta", -.2)
M |= {"revisa": s("un solo comando"), "chequea1": s("las pruebas que"), "chequea2": s("y las evals"),
      "pruebas": r(fin_A + 1), "evals": r(fin_A + 2),                              # se prenden mientras se ve la corrida
      "listo": r(ini_C + .1), "abre": r(ini_C + .45)}
M["fin2"] = M["t3"] = r(M["abre"] + 1.45)                                # la puerta ya terminó de abrirse
M |= {"entra": r(M["t3"] + .1), "llega": s("si miga quiere", -.2), "pide": s("no lo mueve", -.4), "pausa": s("se detiene contesta"),
      "lucia": s("y espera a")}
M |= {"aprueba": r(ini_E + .15)}
M |= {"recibe": r(M["aprueba"] + .9)}
M |= {"contesta": r(M["recibe"] + .5)}
M |= {"sale": r(M["contesta"] + lc(TXT["respuesta"]) + .3), "fin": P.dur}
assert M["mundo"] > 6 and M["terminal"] + 1.6 < M["tres"] < M["tresCosas"] - 2 and M["chequea2"] + 2 < fin_A
assert abs(M["t3"] - s("el whatsapp una")) < .3 and M["entra"] + 3.2 < M["llega"] - 1.3 and M["pide"] + lc(TXT["quiere"]) < M["pausa"] and M["lucia"] + 2 < fin_C
assert M["sale"] + 1 < P.dur - 5, (M["sale"], P.dur)

# ------------------------------------------------------------------ los sonidos, con las mismas marcas que la escena
SON_A = {"burbujas": [0.0], "vuelos": [M["mundo"], M["choca"]], "fichas": [r(M["choca"] + .45), M["chequea1"], M["chequea2"]]}
SON_C = {"tarjetas": [M["listo"]], "fichas": [M["abre"]], "vuelos": [M["entra"], r(M["entra"] + .6), r(M["entra"] + 1.2), r(M["llega"] - 1.3), r(M["pausa"] + .3)],
         "maquina": [[M["pide"], r(M["pide"] + lc(TXT["quiere"]))]], "sellos": [M["pausa"]], "burbujas": [r(M["lucia"] + .4)]}
SON_E = {"burbujas": [r(M["aprueba"] - .4), r(M["sale"] + 1)], "sellos": [M["aprueba"], M["recibe"]],        # la campana suena con `sellos`
         "maquina": [[M["contesta"], r(M["contesta"] + lc(TXT["respuesta"]))]], "vuelos": [M["sale"]]}
COMUN = dict(escena="a20", m=M, txt=TXT, cps_resp=CPS)

# ------------------------------------------------------------------ A · el local cerrado; la puerta: pruebas y evals
P.grafico(0, r(fin_A + .5), "anim", etiqueta=DIBUJO, entra=0, sonidos=SON_A, **COMUN)
P.rotulo(r(M["terminal"] + .5), r(M["tresCosas"] - .4), "El modelo: la IA que lee y escribe texto.", "El modelo", chico=True)  # la máquina entra a cuadro

# ------------------------------------------------------------------ B · bin/revisa de verdad; uvicorn; el código del servicio
a_cat, _, f_cat = rev.orden("cat bin/revisa")
a_rv, e_rv, _ = rev.orden("bin/revisa")
c_pru, c_eva, c_lis = P.aparece(rev, "pruebas: OK"), P.aparece(rev, "evals: 12 de 12"), P.aparece(rev, "LISTO PARA SUBIR", n=1)
t_si, t_aqui, t_doce, t_listo, t_seg = s("si algo falla"), s("aquí pruebas bien"), s("doce de doce"), s("listo para subir"), s("segunda una dirección")
P.plano(fin_A, r(t_seg - .3), rev, etiqueta=REVISA, corte="funde", teclas=rev.teclas("cat bin/revisa"),
        tmap=[(fin_A, a_cat - .05), (fin_A + .8, f_cat + .05), (t_aqui - .6, f_cat + .1), (t_aqui - .55, a_rv - .02), (t_aqui - .15, e_rv + .02),
              (t_aqui, c_pru + .05), (t_doce - .1, c_eva - .05), (t_doce, c_eva + .05), (t_listo - .1, c_lis + .05)],
        cam=[rev.vista(0, f_lis + 1, 0, 54, margen=.035)],
        resaltes=[(r(t_si - .1), r(t_aqui - .6), rev.caja(f_no1, 0, f_no2 + 1, 54), .35),
                  (t_aqui, r(t_doce - .05), rev.renglon("pruebas: OK"), .35),
                  (t_doce, r(t_listo - .05), rev.renglon("evals: 12 de 12"), .35),
                  (t_listo, r(t_seg - .5), rev.renglon("LISTO PARA SUBIR", desde=f_run), .35)])
P.rotulo(r(fin_A + .2), r(t_aqui - .3), "unittest: las pruebas, sin el modelo.", "unittest", chico=True)
P.acento(t_si + .4, "rechazo")
P.acento(t_listo + .2, "ok")

a_uv, e_uv, f_uv = srv.orden("uvicorn")
t_mismo, t_cada, t_nom = s("el mismo agente"), s("cada mensaje llega"), s("con el nombre")
P.plano(r(t_seg - .3), r(t_cada - .3), srv, etiqueta=SERVICIO, teclas=srv.teclas("uvicorn"),
        tmap=[(t_seg - .3, a_uv - .05), (t_seg + 1.2, e_uv + .02), (t_seg + 1.4, f_uv + .3)],
        cam=[srv.vista(0, 3, 0, 67, margen=.035)],
        resaltes=[(t_mismo, r(t_cada - .5), srv.caja(0, 10, 0, 10 + len(uvicorn)), .35)])
P.rotulo(t_mismo, t_cada - .5, "uvicorn: sirve la app en la web, en el puerto 8000.", "uvicorn", chico=True)

_, _, f_ver = cod.orden("ver miga/api.py")
PC = [l.rstrip() for l in cod._pantalla(f_ver + .05)]
fc = lambda txt: next(i for i, l in enumerate(PC) if txt in l)
f_post, f_ret = fc('@app.post("/mensaje")'), fc("return _contesta(final)")
P.plano(r(t_cada - .3), r(ini_C + .5), cod, etiqueta=CODIGO, tmap=[(t_cada - .3, f_ver + .05)],
        cam=[cod.vista(f_post, f_ret, 5, 67, margen=.035)],
        resaltes=[(t_cada, r(t_nom - .05), cod.caja(f_post, 5, f_post, 26), .35),
                  (t_nom, r(ini_C + .3), cod.caja_de("vigila(m.hilo)", t=f_ver + .05), .3)])
P.rotulo(t_cada, t_nom - .2, '@app.post("/mensaje"): por donde entran.', '@app.post("/mensaje")', chico=True)
P.rotulo(t_nom, ini_C - .2, "hilo: de quién es la plática; cada uno, su memoria.", "hilo", chico=True)

# ------------------------------------------------------------------ C · la puerta se abre; los sobres; la pausa del reembolso
P.grafico(ini_C, r(fin_C + .5), "anim", etiqueta=DIBUJO, sonidos=SON_C, **COMUN)

# ------------------------------------------------------------------ D · las tres llamadas de verdad
a_m, e_m, c_m = srv.orden('curl -s localhost:8000/mensaje --json \'{"hilo": "memo"')
a_l, e_l, c_l = srv.orden('curl -s localhost:8000/mensaje --json \'{"hilo": "lucia"')
a_a, e_a, c_a = srv.orden("curl -s -X POST")
t_asi, t_llamo, t_memo, t_sihay, t_choc = s("así pasó en"), s("aquí la llamo"), s("memo pregunta y"), s("sí hay lugar"), s("y el chocolate")
t_luc, t_nolle, t_pausa, t_apr = s("lucía escribe devuélvele"), s("y no llega"), s("llega una pausa"), s("lucía aprueba con")
# el resalte del hilo de Lucía entra cuando ya se tecleó «lucia» (la tecla, de la corrida, pasada por el tramo del tmap)
c_hl = P.aparece(srv, '"hilo": "lucia"')
assert a_l < c_hl < e_l, c_hl
t_hl = r((t_luc - .3) + (c_hl - (a_l - .05)) / ((e_l + .02) - (a_l - .05)) * ((t_nolle - .6) - (t_luc - .3)) + .15)
P.plano(fin_C, r(ini_E + .5), srv, etiqueta=SERVICIO,
        tmap=[(fin_C, a_m - .05), (t_memo - 1.1, e_m + .02), (t_memo + .9, c_m + .05),
              (t_luc - .3, a_l - .05), (t_nolle - .6, e_l + .02), (t_pausa - .2, c_l + .05),
              (t_apr - .3, a_a - .05), (t_apr + .7, e_a + .02), (t_apr + 1.2, c_a + .05)],
        teclas=srv.teclas('curl -s localhost:8000/mensaje --json \'{"hilo": "memo"') + srv.teclas('curl -s localhost:8000/mensaje --json \'{"hilo": "lucia"')
        + srv.teclas("curl -s -X POST"),
        # la captura cabe entera a 78 columnas: sin `libre` la cámara no se movería; así sigue a cada llamada
        cam=[srv.vista(0, f_rm + 3, 0, 78, margen=.035, libre=True),
             srv.vista(f_cm, f_rp + 2, 0, 78, t=t_luc - .5, dur=1.0, margen=.035, libre=True),
             srv.vista(f_cl - 1, f_ra + 3, 0, 78, t=t_luc + 1.5, dur=2.5, margen=.035, libre=True),
             srv.vista(f_rp, f_ra + 2, 0, 78, t=t_apr - .5, dur=1.0, margen=.035, libre=True)],
        resaltes=[(t_memo, r(t_sihay - .05), srv.caja_de('"hilo": "memo"'), .3),
                  (t_sihay, r(t_luc - .4), srv.caja(f_rm, 0, f_rm + 3, 78), .35),
                  (t_choc, r(t_luc - .4), srv.caja_de("$720 pesos"), .3),
                  (t_hl, r(t_pausa - .3), srv.caja_de('"hilo": "lucia"'), .3),
                  (t_pausa, r(t_apr - .4), srv.caja(f_rp, 0, f_rp + 1, 78), .35),
                  (r(t_apr + 1.25), r(ini_E + .3), srv.caja(f_ra, 0, f_ra + 1, 78), .35)])
P.rotulo(t_llamo, t_memo - .2, "curl: una llamada a una dirección web.", "curl", chico=True)
P.rotulo(t_apr, ini_E - .2, "POST /aprueba: la segunda llamada, la de Lucía.", "/aprueba", chico=True)
P.acento(t_apr + 1.3, "ok")

# ------------------------------------------------------------------ E · suena /aprueba; el reembolso; el teléfono de Memo
P.grafico(ini_E, P.dur, "anim", etiqueta=DIBUJO, sonidos=SON_E, **COMUN)
P.rotulo(s("es un sistema"), r(P.dur - .1), "Un sistema: una puerta, una dirección y un permiso.", "Un sistema", chico=True)
P.guarda()
print("A: 0 →", r(fin_A + .5), "· B:", fin_A, "→", r(ini_C + .5), "· C:", ini_C, "→", r(fin_C + .5), "· D:", fin_C, "→", r(ini_E + .5),
      "· E:", ini_E, "→", P.dur)
print("marcas:", json.dumps(M))
print("textos:", json.dumps({k: TXT[k] for k in ("pregunta", "servicio", "quiere", "sello", "respuesta")}, ensure_ascii=False))
