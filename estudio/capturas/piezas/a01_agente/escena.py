"""a01 · Qué es un agente: un modelo, herramientas y un ciclo.

Capturas reales (terminal del curso, la página de Anthropic) y UN dibujo: cómo se hablan la persona, el modelo y el programa,
que no se puede fotografiar. La corrida real viene justo después del dibujo y dice lo mismo con sus datos.

    PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a01_agente/escena.py
"""
import json
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from clase import Clase  # noqa: E402

P = Clase(AQUI, "a01", 1, "Qué es un agente")
T = P.T

cod = P.term("codigo", AQUI / "cast/01_codigo.cast")
corre = P.term("corre", AQUI / "cast/02_corre.cast")
curso = P.term("curso", AQUI / "cast/03_curso.cast")
pag = P.imagen("anthropic", AQUI / "web/anthropic_ciclo.png")
ARCH = "terminal · lecciones/01_agente.py"

# Los renglones del ciclo, por su texto (los números cambian si la lección cambia).
fw, _ = cod.busca("while True")
f_ag, _ = cod.busca("agente = solo.bind_tools")
f_if, _ = cod.busca("if not respuesta.tool_calls")
f_for, _ = cod.busca("for pedido in")
f_fin, _ = cod.busca("dice(respuesta.text)")
assert f_fin - f_ag + 1 == 12, "la voz dice «doce renglones»"
FC = cod.dur                                                       # la terminal con el código ya impreso
ANCHO = 48                                                         # columnas que ocupa el ciclo: la cámara no necesita más


def codigo(f0, f1, c0=0, c1=ANCHO, **k):
    """El código, centrado en la ventana (debajo de él la terminal está vacía: no se enseña ese hueco)."""
    return cod.vista(f0, f1, c0, c1, libre=True, **k)


# ------------------------------------------------------------------ 1 · el código real, desde el segundo 0
t1 = T("para entenderlo mira").s
t_su = T("su ciclo completo").s
P.plano(0, t1, cod, tmap=[(0, FC)], etiqueta=ARCH,
        cam=[codigo(fw, fw, 5, 19, ancla=.2, margen=.14), codigo(f_ag, f_fin, t=.1, dur=1.6, ancla=.29, margen=.09),
             codigo(f_ag, f_fin, t=1.9, dur=1.7, ancla=.35, margen=.17), codigo(f_ag, f_fin, t=t_su - .25, dur=1.5, margen=.07)],
        resaltes=[(t_su + .2, t1 - .15, cod.caja(f_ag, 0, f_fin, ANCHO - 3), .12)])        # los doce, sin apagar nada
pal = lambda i, ac=0: [round(T.W[i]["s"], 3), T.W[i]["w"], ac]
P.grafico(0, t_su - .05, "titular", y=1096, tam=104, velo=500,
          lineas=[[pal(0), pal(1), pal(2), pal(3, 1)], [pal(4), pal(5)], [pal(6)]])
P.rotulo(t_su, t1 - .25, "Su ciclo completo: 12 renglones", "12 renglones")
P.acento(T("doce renglones").s, "dato")

# ------------------------------------------------------------------ 2 · lo que un modelo solo no puede
a, e, f = corre.orden("python lecciones/01_agente.py")
t_preg, t_nop, t_solo, t_herr = T("le pregunto si").s, T("no puede saberlo").s, T("un modelo solo lee").s, T("ahora le doy").s
c_preg, c_solo, c_resp = P.aparece(corre, "» ¿Llueve"), P.aparece(corre, "EL MODELO SOLO"), P.aparece(corre, "No tengo acceso")
fq, _ = corre.busca("» ¿Llueve")
fs, _ = corre.busca("EL MODELO SOLO")
fr, _ = corre.busca("No tengo acceso")
fm, _ = corre.busca("EL MISMO MODELO")
P.plano(t1, t_herr, corre, tmap=[(t1, a - .1), (t1 + 1.1, e + .05), (t1 + 1.35, c_preg + .05), (t_nop - .5, c_solo + .05), (t_nop - .15, c_resp + .1)],
        teclas=corre.teclas("python lecciones/01_agente.py"), etiqueta="terminal · python lecciones/01_agente.py",
        cam=[corre.vista(0, 2, 0, 34, libre=True), corre.vista(fq - 1, fq + 2, 0, 46, t=t1 + 1.2, dur=1.2, libre=True),
             corre.vista(fs, fr + 2, 0, 44, t=t_nop - .55, dur=1.3, libre=True),          # la frase que la voz dice, grande
             corre.vista(fs, fm - 2, 0, 54, t=t_solo - .2, dur=3.2, margen=.04, libre=True)],
        resaltes=[(t_preg, t_nop - .6, corre.caja_de("¿Llueve este jueves a las 8 pm en la cancha?"), .3),
                  (t_nop + .1, t_solo - .3, corre.caja_de("No tengo acceso al pronóstico"), .45),
                  (t_solo, t_herr - .15, corre.renglon("No tengo acceso", filas=fm - fr - 1), .3)])
P.rotulo(t_nop, t_solo - .2, "El modelo solo: no puede saberlo", "no puede saberlo", chico=True)
P.rotulo(t_solo, t_herr - .25, "Un modelo solo lee texto y escribe texto.", "texto", chico=True)
P.acento(t_nop, "rechazo")

# ------------------------------------------------------------------ 3 · una herramienta (y sigue debajo del dibujo)
t_expl, t_asi = T("y aquí está").s, T("así se ve").s
P.plano(t_herr, t_asi + .1, cod, tmap=[(t_herr, FC)], etiqueta=ARCH,
        cam=[codigo(f_ag, f_ag + 6, ancla=.3), codigo(f_ag - 1, f_ag + 3, 3, 40, t=t_herr + .2, dur=2.0, ancla=.3)],
        resaltes=[(T("una herramienta una").s, t_expl - .1, cod.caja_de("[clima]"), .5)])
P.rotulo(t_herr + .3, t_expl - .25, "Una herramienta: una función de Python", "una función", chico=True)

# ------------------------------------------------------------------ 4 · el mecanismo, dibujado (no hay nada que fotografiar)
t_noej, t_escr, t_clima, t_prog, t_dev = (T("el modelo no ejecuta").s, T("solo escribe qué").s, T("clima jueves a").s,
                                           T("tu programa la").s, T("le devuelve el").s)
t_lee, t_falta, t_otra, t_cuando, t_resp = (T("el modelo lo lee").s, T("si le falta").s, T("otra vuelta").s, T("cuando ya no").s,
                                            T("nada contesta").e - .45)
corre.busca("pide   → clima {")                                    # lo que el dibujo dice es lo que la corrida real hizo
corre.busca("'hora': 20")
corre.busca("15 °C · lluvia 0%")
P.grafico(t_expl, t_asi + .1, "ciclo", etiqueta="dibujo · la persona, el modelo y tu programa",
          pregunta="¿Llueve el jueves a las 8?", t_pregunta=round(t_expl + .1, 3), t_modelo=round(t_expl + .45, 3), t_programa=round(t_escr - .2, 3),
          izq=["MODELO", "escribe qué quiere"], der=["TU PROGRAMA", "lo ejecuta"], arriba="pide", abajo="recibe",
          pasos=[[round(t_expl + 1.0, 3), "baja", "¿llueve el jueves?"],
                 [round(t_clima - .25, 3), "pide", 'clima("jueves", 20)'],
                 [round(t_dev - .15, 3), "recibe", "15 °C · lluvia 0%"],
                 [round(t_falta + .75, 3), "pide", "otra herramienta"],
                 [round(t_otra - .55, 3), "recibe", "otro resultado"],
                 [round(t_resp, 3), "sube", "No va a llover."]])
P.rotulo(t_noej, t_prog - .3, "El modelo no ejecuta nada. Solo pide.", "Solo pide.")
P.rotulo(t_prog, t_lee - .3, "Tu programa lo ejecuta.", "Tu programa")
P.rotulo(t_lee + .9, t_falta - .25, "¿Ya puedo contestar, o me falta algo?", "me falta algo", chico=True)
P.rotulo(t_otra - .1, t_cuando - .25, "Otra vuelta.", "vuelta")
P.rotulo(t_cuando + .2, t_asi - .3, "Cuando ya no pide nada, contesta.", "contesta", chico=True)

# ------------------------------------------------------------------ 5 · así se ve corriendo
t_pide, t_recibe, t_contesta, t_cod = T("pide el clima").s, T("recibe quince grados").s, T("y ahora sí").s, T("regresa al código").s
c_pide, c_recibe = P.aparece(corre, "pide   →"), P.aparece(corre, "recibe ←")
fp, _ = corre.busca("pide   →")
fz, _ = corre.busca("recibe ←")
ff = fz + 1                                                        # la respuesta final empieza en el renglón que sigue
ffin = max(i for i, l in enumerate(corre._pantalla()) if l.strip() and not l.startswith("agentes $"))
c_final = P.aparece(corre, corre._pantalla()[ff].strip()[:24])
P.plano(t_asi, t_cod, corre, tmap=[(t_asi, c_resp + .3), (t_pide - .3, c_pide - .05), (t_pide - .1, c_pide + .1), (t_recibe - .25, c_recibe - .02),
                                   (t_recibe - .05, c_recibe + .1), (t_contesta - .2, c_final - .02), (t_contesta + .1, c_final + .2)],
        etiqueta="terminal · la misma corrida: con una herramienta y un ciclo",
        cam=[corre.vista(fm, fz + 1, 0, 54, margen=.04, libre=True), corre.vista(fp - 1, fz + 1, 0, 50, t=t_pide - .3, dur=1.2, libre=True),
             corre.vista(fz - 1, ffin, 0, 54, t=t_contesta - .4, dur=1.4, margen=.04, libre=True)],
        resaltes=[(t_pide, t_recibe - .25, corre.renglon("pide   →"), .4), (t_recibe, t_contesta - .3, corre.caja_de("15 °C · lluvia 0%"), .45),
                  (t_contesta + .15, t_cod - .15, corre.caja(ff, 0, ffin, 54), .35)])
P.rotulo(t_pide, t_cod - .3, "Pide. Recibe. Contesta.", "Contesta.")
P.acento(t_contesta + .2, "ok")

# ------------------------------------------------------------------ 6 · el código: es un while
t_while, t_llama, t_sip, t_sino, t_eso = T("es un while").s, T("llama al modelo").s, T("si pidió algo").s, T("si no pidió").s, T("eso es un agente").s
P.plano(t_cod, t_eso, cod, tmap=[(t_cod, FC)], etiqueta=ARCH,
        cam=[codigo(f_ag, f_fin, margen=.1), codigo(fw - 1, f_fin, t=t_while - .2, dur=1.5), codigo(fw, f_fin - 1, 3, ANCHO, t=t_sip - .4, dur=1.6, margen=.04)],
        resaltes=[(t_while, t_llama - .1, cod.caja_de("while True:"), .5), (t_llama, t_sip - .1, cod.renglon("respuesta = agente.invoke", c0=5), .45),
                  (t_sip, t_sino - .15, cod.caja(f_for, 5, f_fin - 1, ANCHO - 2), .45), (t_sino, t_eso - .2, cod.caja(f_if, 5, f_if + 1, ANCHO), .45)])
P.rotulo(t_while, t_llama - .1, "Es un while.", "while")
P.rotulo(t_llama, t_sip - .15, "Llama al modelo.", "modelo", chico=True)
P.rotulo(t_sip, t_sino - .2, "Si pidió algo: lo ejecuta y se lo regresa.", "lo ejecuta", chico=True)
P.rotulo(t_sino, t_eso - .3, "Si no pidió nada: termina.", "termina", chico=True)

# ------------------------------------------------------------------ 7 · la definición, sobre el código que la cumple
t_um, t_hs, t_ci, t_ant = T("un modelo herramientas").s, T("herramientas y un").s, T("y un ciclo").s, T("anthropic lo dice").s
P.plano(t_eso, t_ant, cod, tmap=[(t_eso, FC)], etiqueta=ARCH,
        cam=[codigo(fw, f_fin - 1, 3, ANCHO, margen=.04), codigo(f_ag - 1, fw + 3, 0, 42, t=t_eso + .1, dur=1.6)],
        resaltes=[(t_um, t_ant - .15, cod.caja_de("solo"), .3), (t_hs, t_ant - .15, cod.caja_de("[clima]"), .3),
                  (t_ci + .2, t_ant - .15, cod.caja_de("while True:"), .3)])
P.rotulo(t_um - .1, t_ant - .3, "Un modelo, herramientas y un ciclo.", "un ciclo")
P.acento(t_ci + .25, "ok")

# ------------------------------------------------------------------ 8 · la fuente: la página real de Anthropic
t_usando, t_noes = T("modelos usando herramientas").s, T("no es una inteligencia").s
t_ciclo2 = T("en un ciclo").s
J = json.loads((AQUI / "web/anthropic_ciclo.json").read_text(encoding="utf-8"))
l1, l2 = [(l["x"], l["y"], l["x"] + l["w"], l["y"] + l["h"]) for l in J["lineas"]]      # ya vienen en píxeles de la foto
P.plano(t_ant, t_noes, pag, etiqueta="anthropic.com · «Building effective agents» (19 dic 2024)", fondo="#faf9f5", corte="funde",
        # La frase ocupa el final de un renglón y el principio del siguiente: la cámara la lee de cerca, en dos tiempos, y baja al
        # dibujo de la propia página. El velo deja en penumbra lo demás (una página blanca entera deslumbra y no se lee).
        cam=[pag.vista(caja=(330, 440, 1130, 660), margen=.02, libre=True), pag.vista(caja=(380, 474, 1120, 640), margen=.02, t=t_ant + .2, dur=1.2, libre=True),
             pag.vista(caja=(120, 500, 880, 670), margen=.02, t=t_usando + .35, dur=.9, libre=True),
             pag.vista(caja=(180, 850, 1020, 1270), margen=.03, t=t_ciclo2 + .25, dur=1.1, libre=True)],
        resaltes=[(t_ant + .25, t_ciclo2 + .45, l1, .6), (t_ant + .3, t_ciclo2 + .45, l2, .6), (t_ciclo2 + .3, t_noes - .15, (200, 870, 1000, 1250), .6)])
P.rotulo(t_usando, t_noes - .3, "«…LLMs usando herramientas… en un ciclo»", "en un ciclo", chico=True)

# ------------------------------------------------------------------ 9 · el mismo modelo, con manos
t_mismo, t_curso = T("es el mismo modelo").s, T("en este curso").s
P.plano(t_noes, t_curso, corre, tmap=[(t_noes, corre.dur)], etiqueta="terminal · las dos respuestas del mismo modelo",
        cam=[corre.vista(fs - 1, ffin, 0, 54, margen=.05, libre=True), corre.vista(fs, ffin, 0, 54, t=t_noes + .2, dur=5.5, margen=.03, libre=True)],
        resaltes=[(t_noes + .2, t_mismo - .1, corre.renglon("EL MODELO SOLO"), .35), (t_mismo, t_curso - .2, corre.renglon("EL MISMO MODELO"), .45)])
P.rotulo(t_mismo, t_curso - .3, "El mismo modelo, con manos.", "con manos")

# ------------------------------------------------------------------ 10 · lo que viene: las clases son archivos reales
t_todo = T("y todo empieza").s
la, le, lf = curso.orden("ls lecciones/")
f01, _ = curso.busca("01_agente.py")
P.plano(t_curso, t_todo, curso, tmap=[(t_curso, la + .1), (t_curso + .9, lf + .2)], teclas=curso.teclas("ls lecciones/"),
        etiqueta="terminal · las clases del curso, una por archivo",
        cam=[curso.vista(0, 6, 0, 54, margen=.02, libre=True), curso.vista(f01 - 1, f01 + 8, 0, 54, t=t_curso + .9, dur=2.6, margen=.08, libre=True)])
P.rotulo(t_curso + .8, t_todo - .3, "Uno completo, pieza por pieza.", "pieza por pieza", chico=True)
# Y el final vuelve a la imagen del principio: el while.
P.plano(t_todo, P.dur, cod, tmap=[(t_todo, FC)], etiqueta=ARCH,
        cam=[codigo(f_ag, f_fin, margen=.1), codigo(fw, fw, 5, 19, t=t_todo + .1, dur=2.3, margen=.16)],
        resaltes=[(t_todo + .5, P.dur - .9, cod.caja_de("while True:"), .5)])
P.rotulo(t_todo + .1, P.dur - 1.2, "Todo empieza aquí.", "aquí")
P.guarda()
