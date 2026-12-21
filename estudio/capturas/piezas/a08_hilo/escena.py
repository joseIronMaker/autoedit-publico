"""a08 · Memoria corta: el hilo (segunda versión: la pastelería).

Se entiende solo: abre con el WhatsApp de Ana y cierra con la respuesta en el teléfono. Dos tramos animados
(`anim/a08.ts`: el mostrador, el archivero «hilos.db», la báscula que pesa el hilo en tokens y la máquina de escribir que
es el modelo) y, entre los dos, la prueba: las tres corridas reales (mismo hilo dos veces, otro hilo una) y el código.
Los textos de la animación salen de la corrida real (`cast/01_hilo.cast`) y los tiempos, de la voz.

    PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a08_hilo/escena.py
"""
import json
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from clase import Clase  # noqa: E402

P = Clase(AQUI, "a08", 8, "Memoria corta: el hilo")
T = P.T

hilo = P.term("hilo", AQUI / "cast/01_hilo.cast")
cod = P.term("codigo", AQUI / "cast/02_codigo.cast", cols=76)      # a 76 columnas los renglones largos no se parten
PROG = "python lecciones/08_hilo.py "
DIBUJO = "dibujo · con los datos de la corrida real"
CPS = 48                                                           # = CPS de anim/a08.ts

# ------------------------------------------------------------------ los textos de la animación: los de la corrida real
pant = [l.rstrip() for l in hilo._pantalla()]


TECLEADOS = [x["nombre"][len("teclea:"):] for x in hilo.marcas if x["nombre"].startswith("teclea:") and not x["nombre"].startswith(("teclea:python", "teclea:du"))]


def corrida(n):
    """(mensaje, respuesta, renglón final) de la n-ésima corrida: lo que se tecleó tras «tú ›» (la terminal lo parte a 54
    columnas sin respetar palabras), lo que contestó (partido por palabras) y el resumen."""
    i = [k for k, l in enumerate(pant) if l.startswith("tú › ")][n]
    j = next(k for k in range(i, len(pant)) if pant[k].startswith("[hilo «"))
    k = i
    while len(pant[k]) == hilo.cols:                               # renglón lleno: lo tecleado sigue en el de abajo
        k += 1
    msg = "".join(pant[i:k + 1])[len("tú › "):]
    assert msg.startswith(TECLEADOS[n]), (msg, TECLEADOS[n])      # el nombre de la marca viene recortado
    resp = " ".join(l.strip() for l in pant[k + 1:j] if l.strip())
    return msg, resp, pant[j]


msg1, resp1, fin1 = corrida(0)
msg2, resp2, fin2 = corrida(1)
msg3, resp3, fin3 = corrida(2)
assert fin1 == "[hilo «ana» · 5 mensajes · 389 tokens de entrada]", fin1
assert fin2 == "[hilo «ana» · 7 mensajes · 578 tokens de entrada]", fin2
assert fin3 == "[hilo «otro» · 2 mensajes · 201 tokens de entrada]", fin3
assert "720 pesos" in resp1 and "viernes" in resp1 and "disponibilidad" in resp1
assert "chocolate mediano" in resp2 and "viernes" in resp2
assert "nombre completo" in resp3
assert msg2 == msg3
# Lo que pidió el modelo no se imprime: 5 mensajes = el de Ana, UNA respuesta del modelo con dos pedidos, los dos resultados y la
# respuesta final (en serie serían 6). Las únicas herramientas son catalogo y disponibilidad, y la respuesta trae el precio y el día.
# El resultado de disponibilidad es lo que devuelve la herramienta para ese viernes (corrida a mano de la herramienta, 29-nov-2026).
TXT = {"quien": "Ana", "hilo": "ana", "msg1": msg1, "resp1": resp1, "msg2": msg2, "resp2": resp2, "hora1": "10:02", "hora2": "10:09",
       "tok1": fin1.split(" · ")[2].split()[0], "tok2": fin2.split(" · ")[2].split()[0], "pide": "catalogo y disponibilidad(viernes)", "cat": "Chocolate: … mediano (20) $720 …",
       "disp": "viernes 4 dic: quedan 2 lugares de 6"}

# ------------------------------------------------------------------ las marcas, de la voz
s = lambda f, d=0.0: round(T(f).s + d, 3)
M = {"msg1": -.1, "puntos": 2.3, "tarde": s("y más tarde"), "prende0": s("quien contesta es"), "olvida": s("el modelo no recuerda"), "programas": s("cada mensaje lo atiende"),
     "apaga0": s("termina"), "hilo0": s("con un hilo"), "archivo0": s("guardada en un archivo"),
     "corre1": s("primer mensaje", -.1), "pega1": s("hilo nuevo", .3), "consulta": s("el precio y", -.45), "pesa1": s("trescientos ochenta"),
     "lee1": s("pedazos de palabra", -.2), "contesta1": s("sí hay lugar", -.6),
     "msg2": s("llega la segunda"), "corre2": s("arranca otro"), "saca2": s("saca el hilo", -.2), "pega2": s("le pega la", .2),
     "dice2": s("quinientos setenta"), "relee": s("antes de contestar"), "contesta2": s("por eso en una"),
     "final": s("y ana recibe", -.5), "fin": P.dur}
fin_r1 = M["contesta1"] + len(resp1) / CPS
M["guarda1"] = round(max(fin_r1 + .25, s("se guarda")), 3)
M["apaga1"] = round(max(M["guarda1"] + .8, s("el programa termina", .2)), 3)
M["pesa2"] = round(M["pega2"] + .5, 3)
M["lee2"] = round(max(M["pesa2"] + 1.1, s("lo vuelve a leer", -.2)), 3)
fin_r2 = M["contesta2"] + len(resp2) / CPS
assert M["lee1"] + 1.05 < M["contesta1"] - .15, "el hilo llega a la máquina antes de contestar"
assert M["apaga1"] + 2.2 < M["msg2"] - .2, "el reloj termina de avanzar antes del segundo mensaje"
assert M["relee"] + .8 < M["contesta2"] - .15 and fin_r2 + .5 < M["final"] - .7
t_a1 = round(T("quinientos setenta y ocho tokens").e + .25, 3)    # fin del tramo A
t_c0 = s("el modelo no recuerda antes", -.45)                     # principio del tramo C
assert M["lee2"] + 1.05 < t_a1, "el hilo ya está en la máquina cuando corta a la terminal"
assert M["relee"] - 1.2 > t_c0 + .2

SON_A = {"burbujas": [0.0, M["msg2"]], "maquina": [[M["contesta1"], round(fin_r1, 3)]],
         "tarjetas": [M["pega1"], M["consulta"], round(M["consulta"] + .45, 3), round(M["consulta"] + .9, 3), M["pega2"]],
         "fichas": [round(M["pesa1"] + .15, 3), round(M["pesa2"] + .15, 3)],
         "vuelos": [M["lee1"], M["guarda1"], M["saca2"], M["lee2"]], "sellos": [round(M["guarda1"] + 1.1, 3)]}
SON_C = {"maquina": [[M["contesta2"], round(fin_r2, 3)]], "vuelos": [round(M["relee"] - 1.2, 3)], "burbujas": [round(M["final"] + .8, 3)]}
COMUN = dict(escena="a08", m=M, txt=TXT)

# ------------------------------------------------------------------ A · el problema, el hilo, y dos programas que lo leen entero
P.grafico(0, t_a1, "anim", etiqueta=DIBUJO, entra=0, sonidos=SON_A, **COMUN)
P.rotulo(M["prende0"], M["olvida"] - .3, "Contesta Miga, un agente de IA.", "agente de IA")
P.rotulo(s("pedazos de palabra"), M["contesta1"] - .2, "Un token: un pedazo de palabra.", "token", chico=True)

# ------------------------------------------------------------------ B · la prueba: tres corridas reales
a2, e2, _ = hilo.orden(PROG + "ana", 1)
aq2, eq2, _ = hilo.orden(msg2)
a3, e3, _ = hilo.orden(PROG + "otro")
aq3, eq3, _ = hilo.orden(msg2, 1)
c_r2 = P.aparece(hilo, resp2[:30])
c_ind2 = P.aparece(hilo, "agentes $", 2)                           # el indicador de vuelta: el segundo programa terminó
c_r3 = P.aparece(hilo, resp3[:30])
c_ind3 = P.aparece(hilo, "agentes $", 3)
assert e2 < aq2 < eq2 < c_r2 < c_ind2 < a3 < e3 < aq3 < eq3 < c_r3 < c_ind3
f_p1, _ = hilo.busca("agentes $ " + PROG + "ana")
f_t1, c_t1 = hilo.busca("389 tokens")
f_p2, _ = hilo.busca("agentes $ " + PROG + "ana", desde=f_t1)
f_r2, _ = hilo.busca(resp2[:30])
f_t2, c_t2 = hilo.busca("578 tokens")
f_p3, _ = hilo.busca("agentes $ " + PROG + "otro")
f_r3, _ = hilo.busca(resp3[:30])
f_t3, c_t3 = hilo.busca("201 tokens")
f_nom, c_nom = hilo.busca("nombre completo")
W = 54
cH = len("agentes $ " + PROG)                                       # columna donde empieza el nombre del hilo


def V(f0, f1, c0=0, c1=W, **k):
    return hilo.vista(f0, f1, c0, c1, libre=True, **{"margen": .05, **k})


t_b0, t_sabe, t_choc = t_a1, s("ahora sí sabe"), s("chocolate mediano el")
t_asi, t_dos, t_seg = s("así se ve de"), s("dos programas distintos"), s("y el segundo recuerda")
t_nom, t_desde, t_otro, t_nada = s("el hilo es solo"), s("desde otro número"), s("es otro hilo"), s("no hay nada")
t_201, t_nosabe, t_pide = s("doscientos un tokens"), s("no sabe de qué"), s("pide el nombre")
t_cod = s("en el código la", -.7)
P.plano(t_b0, t_cod, hilo, etiqueta="terminal · " + PROG + "<hilo>",
        tmap=[(t_b0, a2 - .05), (t_b0 + .7, e2 + .05), (t_b0 + .8, aq2 - .02), (t_sabe - .1, eq2 + .05),
              (t_choc - .35, c_r2 - .02), (t_choc + .3, c_r2 + .3), (t_desde - .5, c_ind2 + .1),
              (t_desde - .3, a3 - .05), (t_desde + .4, e3 + .05), (t_desde + .5, aq3 - .02), (t_otro + .3, eq3 + .05),
              (t_201 - .3, c_r3 - .02), (t_201 + .3, c_r3 + .3), (t_cod, c_ind3 + .1)],
        teclas=hilo.teclas(PROG + "ana", 1) + hilo.teclas(msg2) + hilo.teclas(PROG + "otro") + hilo.teclas(msg2, 1),
        cam=[V(f_p2, f_p2 + 3, 0, 52, margen=.04), V(f_p2, f_t2, t=t_sabe - .4, dur=1.0, margen=.05),
             V(f_p1, f_t2, t=t_asi - .2, dur=1.4, margen=.03),
             V(f_p1, f_p3 + 2, t=t_desde - .5, dur=1.0, margen=.03),
             V(f_p3, f_t3, t=t_otro + .2, dur=1.0, margen=.05),
             V(f_p3, f_t3, 0, 50, t=t_pide, dur=2.4, margen=.04)],
        resaltes=[(t_choc - .1, t_asi - .3, hilo.caja(f_r2, 0, f_t2 - 2, W), .35),
                  (t_choc + .1, t_asi - .3, hilo.caja_de("578 tokens"), .2),
                  (t_dos, t_seg - .1, hilo.caja(f_p1, 0, f_p1, cH + 3), .25), (t_dos + .15, t_seg - .1, hilo.caja(f_p2, 0, f_p2, cH + 3), .25),
                  (t_seg, t_nom - .2, hilo.caja_de("389 tokens"), .25), (t_seg + .15, t_nom - .2, hilo.caja_de("578 tokens"), .25),
                  (t_nom, t_desde - .5, hilo.caja(f_p1, cH, f_p1, cH + 3), .3), (t_nom + .1, t_desde - .5, hilo.caja(f_p2, cH, f_p2, cH + 3), .3),
                  (t_otro, t_201 - .3, hilo.caja(f_p3, cH, f_p3, cH + 4), .3),
                  (t_201, t_cod - .1, hilo.caja_de("201 tokens"), .4),
                  (t_nosabe, t_cod - .1, hilo.caja(f_r3, 0, f_t3 - 2, W), .3)])
P.rotulo(t_sabe, t_asi - .3, "Mismo hilo: sabe qué pidió Ana.", "sabe", chico=True)
P.rotulo(t_dos, t_nom - .3, "Dos programas. El mismo hilo.", "el mismo hilo")
P.rotulo(t_otro, t_201 - .3, "Otro nombre, otro hilo.", "otro hilo", chico=True)
P.rotulo(t_nosabe, t_cod - .2, "No sabe nada: pide el nombre.", "No sabe nada", chico=True)
P.acento(t_choc + .1, "ok")
P.acento(t_201 + .1, "rechazo")

# ------------------------------------------------------------------ el código: un checkpointer y el nombre del hilo
f_arch, _ = cod.busca("archivo = sqlite3")
f_chk, c_chk = cod.busca("checkpointer=SqliteSaver(archivo)")
f_com, _ = cod.busca("# el hilo es solo un nombre")
f_cfg, c_cfg = cod.busca('config = {"configurable"')
f_inv, _ = cod.busca("final = miga.invoke")
t_param, t_chk, t_arch, t_nomh = s("es un parámetro"), s("un checkpointer"), s("el archivo después de"), s("y el nombre del")


def C(f0, f1, c0=5, c1=63, **k):                                   # sin los números de renglón: así la letra queda de 26 px
    return cod.vista(f0, f1, c0, c1, libre=True, **{"margen": .02, **k})


P.plano(t_cod, t_c0, cod, tmap=[(t_cod, cod.dur)], etiqueta="terminal · lecciones/08_hilo.py",
        cam=[C(f_arch, f_chk + 1), C(f_arch + 1, f_chk + 2, t=t_param - .2, dur=1.6),
             C(f_com - 1, f_cfg + 1, 5, 62, t=t_nomh - .3, dur=1.2), C(f_com, f_cfg, 5, 62, t=t_nomh + 1.0, dur=1.6)],
        resaltes=[(t_chk, t_nomh - .15, cod.caja_de("checkpointer=SqliteSaver(archivo)"), .45),
                  (t_arch, t_nomh - .15, cod.caja_de('"hilos.db"'), .4),
                  (t_nomh, t_c0 - .1, cod.caja_de('"thread_id": hilo'), .45),
                  (t_nomh + .3, t_c0 - .1, cod.renglon("# el hilo es solo un nombre", c0=5), .3)])
P.rotulo(t_chk, t_nomh - .3, "El checkpointer guarda el hilo en hilos.db.", "guarda el hilo", chico=True)
P.rotulo(t_nomh, t_c0 - .2, "thread_id: qué plática se carga.", "thread_id", chico=True)

# ------------------------------------------------------------------ C · antes de contestar, lo vuelve a leer todo; la respuesta llega
P.grafico(t_c0, P.dur, "anim", etiqueta=DIBUJO, sonidos=SON_C, **COMUN)
P.rotulo(M["relee"], M["contesta2"] - .2, "Antes de contestar, vuelve a leerlo todo.", "leerlo todo")
P.guarda()
anim = t_a1 + (P.dur - t_c0)
print(f"A: 0 → {t_a1} · B: {t_a1} → {t_c0} · C: {t_c0} → {P.dur:.2f} · animación {anim:.1f} s de {P.dur:.1f} ({anim / P.dur:.0%})")
print("textos:", json.dumps(TXT, ensure_ascii=False)[:700])
