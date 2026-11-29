"""a10 · Humano en el ciclo: el agente se detiene justo antes de gastar, y pregunta.

Capturas reales: la plática con Capi (se detiene, el archivo de reservas no existe, otro proceso retoma con «sí», el archivo
ya tiene la reserva) y la herramienta con su `interrupt`. Un dibujo, el `riel`, debajo de la ventana: en qué paso va el pedido
mientras el programa ya no existe. Las cajas y los tiempos salen del texto de la captura.

    PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a10_permiso/escena.py
"""
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from clase import Clase  # noqa: E402

P = Clase(AQUI, "a10", 10, "Humano en el ciclo")
T = P.T
VPR = (36, 318, 940, 976)                                          # ventana más baja mientras el riel va debajo

pausa = P.term("pausa", AQUI / "cast/01_pausa.cast")
cod = P.term("codigo", AQUI / "cast/02_codigo.cast")
PROG = "python lecciones/10_permiso.py"
CORRE, ARCH = "terminal · " + PROG, "terminal · lecciones/10_permiso.py"


def V(f0, f1, c0=0, c1=54, **k):
    return pausa.vista(f0, f1, c0, c1, libre=True, **{"margen": .05, **k})


def C(f0, f1, c0=5, c1=62, **k):
    return cod.vista(f0, f1, c0, c1, libre=True, **{"margen": .05, **k})


def r3(x):
    return round(x, 3)


# ------------------------------------------------------------------ los renglones, por su texto
f_tu, _ = pausa.busca("tú › Aparta la cancha para el jueves.")
f_ep, _ = pausa.busca("EN PAUSA. Capi pregunta:")
f_q, _ = pausa.busca("¿Aparto la cancha el jueves a las 20:00 por $600?")
f_cat1, _ = pausa.busca("agentes $ cat datos/estado.json")
f_err, c_no = pausa.busca("No such file or directory")
f_rc, c_rc = pausa.busca("--responde sí")
f_ya, _ = pausa.busca("Ya quedó lista la cancha")
f_vaq, _ = pausa.busca("vaquita.")
f_cat2, _ = pausa.busca("agentes $ cat datos/estado.json", n=1)
f_res, _ = pausa.busca('"reservas": [')
f_fecha, _ = pausa.busca('"fecha": "2026-12-03"')
f_hora, _ = pausa.busca('"hora": 20')
f_costo, _ = pausa.busca('"costo": 600')
assert (f_tu, f_ep, f_q, f_cat1, f_err, f_rc) == (1, 2, 3, 4, 5, 6) and (f_fecha, f_hora, f_costo) == (f_res + 2, f_res + 3, f_res + 4)
_f, c_alas = pausa.busca("a las 20:00")

g_def, c_def = cod.busca("def aparta_cancha(")
g_doc, c_doc = cod.busca('"""Aparta la cancha una hora. Cuesta dinero."""')
g_com, c_com = cod.busca("# aquí el grafo se detiene y guarda todo en el hilo")
g_int, c_int = cod.busca("permiso = interrupt(")
g_fin, _ = cod.busca('{"dia": dia, "hora": hora})')
_g, c_cd = cod.busca("Cuesta dinero.")
_g, c_gt = cod.busca("guarda todo en el hilo")
assert (g_doc, g_com, g_int) == (g_def + 1, g_def + 2, g_def + 3)
FC = cod.dur                                                       # la terminal con el código ya impreso

# ------------------------------------------------------------------ tiempos de la captura
a1, e1, _ = pausa.orden(PROG)                                      # la orden del programa…
am, em, _ = pausa.orden("Aparta la cancha")                        # …y el mensaje tecleado a «tú ›»
ac1, ec1, _ = pausa.orden("cat datos/estado.json")
a2, e2, _ = pausa.orden(PROG + " --responde")
ac2, ec2, _ = pausa.orden("cat datos/estado.json", 1)
c_tu = P.aparece(pausa, "tú ›")
c_ep = P.aparece(pausa, "EN PAUSA. Capi pregunta:")
c_ind = P.aparece(pausa, "agentes $", 1)                           # el indicador de vuelta: el programa terminó
c_err = P.aparece(pausa, "No such file or directory")
c_ya = P.aparece(pausa, "Ya quedó lista la cancha")
c_json = P.aparece(pausa, '"costo": 600')
assert a1 < e1 < c_tu < am < em < c_ep < c_ind < ac1 < ec1 < c_err + .01 < a2 < e2 < c_ya < ac2 < ec2 < c_json + .01
IMPRESA = c_ep + .02                                               # la primera corrida ya impresa, hasta la pregunta


def teclea(tv, d, a, e):
    """Puntos del tmap para que una orden se vea teclear de tv a tv + d (como mucho 1.2 s de video)."""
    assert d <= 1.2
    return [(tv, a - .03), (tv + d, e - .25)]


# ------------------------------------------------------------------ 1 · se detiene justo antes, y pregunta
t_yno, t_sedet, t_ypreg, t_la, t_alas, t_por, t_mira = (T("y no lo hace").s, T("se detiene justo").s, T("y pregunta").s, T("la aparto el").s,
                                                        T("a las ocho").s, T("por seiscientos pesos").s, T("mira el archivo").s)
t2 = t_mira - .45
P.plano(0, t2, pausa, tmap=[(0, IMPRESA)], etiqueta=CORRE,
        # Empieza muy cerca de «EN PAUSA.», abre para ver lo que se le pidió y vuelve a cerrarse en «Y no lo hace». Las claves se
        # encadenan montadas (una arranca antes de que la otra frene): así el arranque no tiene décimas quietas.
        cam=[V(f_ep, f_ep, 0, 24, ancla=.22, margen=.1), V(0, f_q, 0, 41, t=.1, dur=1.4, ancla=.3, margen=.04),
             V(f_ep, f_ep, 0, 27, t=.92, dur=2.0, ancla=.3, margen=.1),
             V(f_ep, f_ep, 0, 27, t=2.33, dur=1.2, margen=.1),                  # «EN PAUSA. Capi pregunta:», grande y al centro
             V(f_ep, f_q, 0, 52, t=t_la - .55, dur=.8, margen=.04),             # la pregunta entera, para ubicar…
             V(f_q, f_q, 22, 52, t=t_alas - .2, dur=.8, margen=.08)],           # …y cerca de sus dos cifras
        resaltes=[(.35, t_yno - .15, pausa.caja_de("Aparta la cancha para el jueves."), .18),
                  (t_yno + .02, t_ypreg - .1, pausa.caja_de("EN PAUSA."), .3),
                  (t_ypreg + .15, t_la - .1, pausa.caja_de("Capi pregunta:"), .4),
                  (t_la + .05, t_alas - .05, pausa.caja_de("¿Aparto la cancha el jueves a las 20:00 por $600?"), .35),
                  (t_alas - .03, t_por + .3, pausa.caja_de("a las 20:00"), .45),
                  (t_por + .33, t2 - .1, pausa.caja_de("por $600"), .45)])
pal = lambda i, ac=0: [round(T.W[i]["s"], 3), T.W[i]["w"], ac]
P.grafico(0, t_sedet - .05, "titular", y=1096, tam=104, velo=500,
          lineas=[[pal(0), pal(1), pal(2)], [pal(3), pal(4), pal(5)], [pal(6), pal(7, 1), pal(8, 1), pal(9, 1)]])
P.rotulo(t_sedet + .2, t_ypreg - .2, "Se detiene justo antes.", "justo antes")
P.rotulo(t_ypreg + .15, t2 - .3, "Pregunta antes de apartar.", "Pregunta")
P.acento(t_yno + .05, "rechazo")

# ------------------------------------------------------------------ 2 · el archivo de reservas no existe
t_noex, t_tod, t_esto = T("no existe").s, T("todavía no se").s, T("y esto no fue").s
t3 = t_esto - .25
P.plano(t2, t3, pausa, tmap=[(t2, ac1 - .1), *teclea(t_mira + .05, 1.15, ac1, ec1), (t_noex - .12, ec1 - .03), (t_noex - .05, c_err + .04)],
        teclas=pausa.teclas("cat datos/estado.json"), etiqueta="terminal · cat datos/estado.json",
        cam=[V(f_q, f_err, 0, 34), V(f_err, f_err, c_no - 6, 50, t=t_noex - .6, dur=.8, margen=.08),    # «No such file or directory», grande
             V(f_err, f_err, c_no - 2, 50, t=t_tod, dur=1.7, margen=.13)],
        resaltes=[(t_noex, t3 - .15, pausa.caja_de("No such file or directory"), .45)])
P.rotulo(t_tod, t3 - .3, "Todavía no se apartó nada.", "nada")
P.acento(t_noex + .02, "dato")

# ------------------------------------------------------------------ 3 · lo único que se le escribió (la misma corrida, desde el principio)
t_nadie, t_pant, t_linea = T("nadie le escribió").s, T("pregunta antes").s, T("es una línea").s
t4 = t_linea - .28
t_env = t_pant + .05                                                # Enter: la pausa sale cuando la voz dice «pregunta»
P.plano(t3, t4, pausa,
        tmap=[(t3, a1 - .4), *teclea(t_esto + .02, 1.0, a1, e1), (t_esto + 1.12, e1 + .02), (t_esto + 1.2, c_tu + .03),
              *teclea(t_nadie - .05, 1.15, am, em), (t_env - .08, em + .04), (t_env, c_ep + .03)],
        teclas=pausa.teclas(PROG) + pausa.teclas("Aparta la cancha"), etiqueta="terminal · la misma corrida, desde el principio",
        cam=[V(0, f_tu, 0, 41), V(f_tu, f_tu, 0, 38, t=t_nadie - .35, dur=1.0, margen=.07),
             V(f_tu, f_q, 0, 40, t=t_env - .1, dur=.8)],
        resaltes=[(t_nadie + 1.15, t4 - .12, pausa.caja_de("Aparta la cancha para el jueves."), .3)])
P.rotulo(t_esto + .2, t_nadie - .25, "No fue una frase en el prompt.", "el prompt")
P.rotulo(t_nadie, t4 - .3, "Nadie escribió «pregunta antes».", "«pregunta antes»", chico=True)

# ------------------------------------------------------------------ 4 · es una línea de código: interrupt
t_lc, t_dentro, t_llama, t_int, t_cuando = (T("línea de código").s, T("dentro de la herramienta").s, T("se llama interrupt").s,
                                            T("interrupt").s, T("cuando el grafo").s)
t5 = t_cuando - .25
P.plano(t4, t5, cod, tmap=[(t4, FC)], etiqueta=ARCH,
        cam=[C(g_def - 1, g_int + 2, 5, 58), C(g_def - 1, g_int + 1, 5, 43, t=t4 + .1, dur=1.0),
             C(g_int, g_int, c_int - 2, c_int + 22, t=t_llama - .2, dur=.9, margen=.14)],          # «interrupt», llenando el ancho
        resaltes=[(t_lc, t_dentro + .2, cod.renglon("permiso = interrupt(", c0=c_int), .35),
                  (t_dentro + .3, t_llama - .1, cod.caja(g_def - 1, 5, g_def, c_def + len("def aparta_cancha")), .25),
                  (t_int - .15, t5 - .12, cod.caja_de("interrupt"), .5)])
P.rotulo(t_lc - .1, t_llama - .25, "Es una línea de código.", "una línea")
P.rotulo(t_llama + .1, t5 - .3, "Se llama interrupt.", "interrupt")

# ------------------------------------------------------------------ 5 · el grafo llega a esa línea: se detiene y guarda (con el riel)
t_esa, t_sedet2, t_guarda, t_yprog, t_term = (T("esa línea").s, T("se detiene", desde=20).s, T("guarda todo su").s, T("y el programa termina").s,
                                             T("programa termina").e - .7)
t6 = t_yprog - .2
P.plano(t5, t6, cod, vp=VPR, tmap=[(t5, FC)], etiqueta=ARCH,
        cam=[C(g_com, g_int + 1, 7, 47, vp=VPR), C(g_com, g_int, c_com - 2, c_com + 30, t=t_sedet2 - .35, dur=.9, vp=VPR),
             C(g_com, g_int, c_gt - 9, 64, t=t_guarda - .25, dur=.9, vp=VPR)],                     # el comentario, leído en dos tiempos
        resaltes=[(t_esa - .2, t_sedet2 - .1, cod.renglon("permiso = interrupt(", c0=c_int), .35),
                  (t_sedet2 + .1, t_guarda - .15, cod.caja_de("aquí el grafo se detiene"), .45),
                  (t_guarda + .1, t6 - .12, cod.caja_de("guarda todo en el hilo"), .45)])
P.rotulo(t_guarda + .1, t6 - .3, "Guarda todo su estado en el hilo.", "en el hilo", chico=True)

# ------------------------------------------------------------------ 6 · y el programa termina: el indicador, solo
t_verdad, t_proc, t_esp, t_hora, t_persona = (T("termina de verdad").s, T("el proceso ya").s, T("el agente puede esperar").s, T("una hora").s,
                                              T("cuando la persona").s)
t7 = t_persona - .4
ind = pausa.caja(f_cat1, 0, f_cat1, 9)                              # «agentes $», sin nada detrás
P.plano(t6, t7, pausa, vp=VPR, tmap=[(t6, IMPRESA), (t_term - .08, IMPRESA), (t_term, c_ind + .05)], etiqueta=CORRE,
        cam=[V(f_ep, f_cat1, 0, 38, vp=VPR), V(f_q, f_cat1, 0, 30, t=t_term - .25, dur=.9, vp=VPR, ancla=.55),
             V(f_cat1, f_cat1, 0, 17, t=t_verdad + .05, dur=1.5, vp=VPR, margen=.18),              # el indicador, solo
             V(f_ep, f_cat1, 0, 36, t=t_esp, dur=2.8, vp=VPR)],                                    # y la pregunta, que sigue esperando
        resaltes=[(t_term + .08, t_esp - .1, ind, .45),
                  (t_esp + 1.35, t7 - .15, pausa.caja_de("EN PAUSA. Capi pregunta:"), .25)])     # cuando ya cabe en el encuadre
P.rotulo(t_yprog + .45, t_proc - .3, "Y el programa termina.", "termina")
P.rotulo(t_proc, t_esp - .25, "El proceso ya no existe.", "ya no existe")
P.rotulo(t_hora, t7 - .3, "Una hora o tres días, sin gastar nada.", "sin gastar nada", chico=True)

# ------------------------------------------------------------------ 7 · otro proceso retoma: --responde sí
t_cont, t_otro, t_sigue, t_donde, t_si, t_ahora, t_cancha, t_apart, t_arch = (
    T("contesta").s, T("otro proceso lee").s, T("continúa exactamente").s, T("donde se quedó").s, T("contesto que sí").s, T("y ahora sí").s,
    T("la cancha quedó").s, T("apartada").s, T("y el archivo ya").s)
t_enter = T("contesto que sí").e - .08                              # Enter, en el «sí»
t8 = t_arch + .12
P.plano(t7, t8, pausa, vp=VPR,
        tmap=[(t7, a2 - .2), *teclea(t_persona + .05, 1.2, a2, e2), (t_enter, e2 - .03), (t_enter + .08, c_ya + .05)],
        teclas=pausa.teclas(PROG + " --responde"), etiqueta="terminal · 10_permiso.py --responde sí",
        cam=[V(f_rc, f_rc, 0, 28, vp=VPR, margen=.08), V(f_rc, f_rc, 21, 54, t=t_persona + .3, dur=1.0, vp=VPR, margen=.07),   # sigue al tecleo
             V(f_rc, f_rc, 7, 43, t=t_otro - .2, dur=.9, vp=VPR, margen=.07),                       # otro proceso: la orden
             V(f_ep, f_rc, 0, 36, t=t_sigue - .2, dur=1.1, vp=VPR),                                 # donde se quedó: la pausa
             V(f_rc, f_rc, c_rc - 3, 54, t=t_si - .3, dur=.7, vp=VPR, margen=.14),                  # «--responde sí», grande
             V(f_rc, f_vaq, 0, 40, t=t_enter + .1, dur=.9, vp=VPR),
             V(f_ya, f_vaq, 0, 30, t=t_cancha - .3, dur=1.1, vp=VPR, margen=.08)],
        resaltes=[(t_otro, t_sigue - .15, pausa.caja_de(PROG, desde=f_rc), .4),
                  (t_donde - .15, t_si - .3, pausa.caja_de("EN PAUSA. Capi pregunta:"), .35),
                  (t_si + .05, t_enter + .3, pausa.caja_de("--responde sí"), .45),
                  (t_cancha, t8 - .15, pausa.caja_de("Ya quedó lista la cancha"), .4)])
P.rotulo(t_otro, t_sigue - .25, "Otro proceso lee el hilo.", "Otro proceso")
P.rotulo(t_sigue, t_si - .3, "Continúa donde se quedó.", "donde se quedó")
P.rotulo(t_si, t_ahora - .25, "Contesto que sí.", "sí")
P.rotulo(t_cancha, t8 - .3, "La cancha quedó apartada.", "apartada")
P.acento(t_apart + .05, "ok")
# El riel: en qué paso va el pedido. La hoja se queda en «(espera)» mientras el programa no existe, y avanza con el «sí».
P.grafico(t5, t8, "riel", y=1400, tam=36, x0=104, x1=908, sello=r3(t_apart + .1),
          paradas=[[r3(t_cuando + .45), "pide"], [r3(t_esa + .3), "interrupt"], [r3(t_guarda + .25), "se guarda"],
                   [r3(t_term + .05), "(espera)"], [r3(t_cont + .1), "respuesta"], [r3(t_apart), "aparta"]])

# ------------------------------------------------------------------ 8 · y el archivo ya tiene la reserva
t_jue, t_veinte, t_seis, t_dvan = T("jueves veinte horas").s, T("veinte horas").s, T("seiscientos pesos", desde=100).s, T("dónde van estas").s
t9 = t_dvan - .3
P.plano(t8, t9, pausa, tmap=[(t8, ac2 - .1), *teclea(t8 + .05, .9, ac2, ec2), (t8 + 1.05, ec2 - .03), (t8 + 1.12, c_json + .04)],
        teclas=pausa.teclas("cat datos/estado.json", 1), etiqueta="terminal · cat datos/estado.json, después del sí",
        cam=[V(f_cat2, f_cat2 + 2, 0, 34), V(f_cat2, f_costo + 2, 0, 34, t=t8 + 1.0, dur=.8),
             V(f_fecha - 1, f_costo + 1, 0, 27, t=t_jue - .5, dur=.8, margen=.08)],                 # la reserva, llenando el ancho
        resaltes=[(t_jue - .12, t_veinte - .03, pausa.caja_de('"fecha": "2026-12-03"'), .4),        # uno por cada dato que la voz dice
                  (t_veinte - .05, t_seis - .03, pausa.caja_de('"hora": 20'), .4),
                  (t_seis - .05, t9 - .15, pausa.caja_de('"costo": 600'), .4)])
P.rotulo(t8 + .5, t_jue - .3, "El archivo ya tiene la reserva.", "la reserva", chico=True)
P.rotulo(t_jue, t9 - .3, "Jueves · 20 horas · $600", "$600")
P.acento(t_seis + .05, "dato")

# ------------------------------------------------------------------ 9 · dónde van estas pausas: la descripción de la herramienta
t_entodo, t_cueste, t_mande, t_desh, t_cons, t_apartar = (T("en todo lo que").s, T("cueste dinero").s, T("mande algo").s, T("o no se pueda").s,
                                                          T("consultar el clima").s, T("apartar cobrar").s)
t10 = t_cons - .27
P.plano(t9, t10, cod, tmap=[(t9, FC)], etiqueta=ARCH,
        cam=[C(g_int - 1, g_int + 1, c_int - 2, c_int + 34), C(g_doc, g_doc, c_cd - 16, 58, t=t_entodo - .45, dur=.9, margen=.08),   # «Cuesta dinero.»
             C(g_doc, g_doc, c_doc - 2, c_doc + 31, t=t_mande + .05, dur=1.3, margen=.08)],          # …y lo que hace: «Aparta la cancha una hora.»
        resaltes=[(t_dvan + .15, t_entodo - .5, cod.renglon("permiso = interrupt(", c0=c_int), .4),
                  (t_cueste - .1, t_mande + .45, cod.caja_de("Cuesta dinero."), .45),
                  (t_mande + .9, t10 - .12, cod.caja_de("Aparta la cancha una hora."), .45)])
P.rotulo(t_dvan, t_entodo - .25, "¿Dónde van estas pausas?", "pausas")
P.rotulo(t_entodo + .1, t_mande - .25, "Lo que cueste dinero.", "dinero")
P.rotulo(t_mande, t_desh - .25, "Lo que mande algo afuera.", "afuera")
P.rotulo(t_desh, t10 - .25, "Lo que no se pueda deshacer.", "deshacer")

# ------------------------------------------------------------------ 10 · apartar: que pregunte. Y es posible por el estado guardado
t_quepreg, t_fij, t_estado, t_util = T("que pregunte").s, T("y fíjate que").s, T("el estado guardado").s, T("un agente útil").s
t11 = t_util - .4
P.plano(t10, t11, cod, tmap=[(t10, FC)], etiqueta=ARCH,
        cam=[C(g_def - 1, g_fin, 5, 50, margen=.03), C(g_def, g_def, 5, 36, t=t10 + .1, dur=2.2, margen=.1),     # la herramienta entera, y a su nombre
             C(g_int, g_int + 1, c_int - 2, c_int + 34, t=t_quepreg - .5, dur=.8),
             C(g_com, g_com, c_com - 2, c_com + 29, t=t_fij - .15, dur=1.2, margen=.08),             # el comentario, de cerca…
             C(g_com, g_com, c_gt - 5, 64, t=t_estado - .55, dur=1.0, margen=.08)],                  # …hasta «guarda todo en el hilo»
        resaltes=[(t_apartar, t_quepreg - .35, cod.caja_de("aparta_cancha"), .45),
                  (t_quepreg, t_fij - .2, cod.renglon("permiso = interrupt(", c0=c_int), .4),
                  (t_fij + .65, t_estado - .5, cod.caja_de("aquí el grafo se detiene"), .3),
                  (t_estado + .2, t11 - .15, cod.caja_de("guarda todo en el hilo"), .45)])
P.rotulo(t_cons, t_apartar - .25, "Consultar el clima: que lo haga solo.", "solo", chico=True)
P.rotulo(t_apartar, t_quepreg - .25, "Apartar, cobrar, borrar, enviar:", "Apartar", chico=True)
P.rotulo(t_quepreg, t_fij - .25, "Que pregunte.", "pregunte")
P.rotulo(t_fij + .5, t_estado - .3, "Solo es posible por lo que vimos antes:", "lo que vimos antes", chico=True)
P.rotulo(t_estado, t11 - .3, "El estado guardado después de cada paso.", "después de cada paso", chico=True)

# ------------------------------------------------------------------ 11 · el final vuelve a la imagen del principio: EN PAUSA
t_esel, t_deten, t_apreg = T("es el que sabe").s, T("detenerse a preguntar").s, T("a preguntar").s
P.plano(t11, P.dur, pausa, tmap=[(t11, IMPRESA)], etiqueta=CORRE,
        cam=[V(0, f_q, 0, 41), V(f_ep, f_q, 0, 34, t=t_util, dur=2.4, margen=.06),
             V(f_ep, f_ep, 0, 25, t=t_esel + .1, dur=2.4, margen=.12)],
        resaltes=[(t_esel + .15, t_apreg - .1, pausa.caja_de("EN PAUSA."), .4),
                  (t_apreg, P.dur - .9, pausa.caja_de("EN PAUSA. Capi pregunta:"), .45)])
P.rotulo(t_util + .3, t_esel - .3, "No es el que hace todo solo.", "todo solo")
P.rotulo(t_esel + .1, P.dur - 1.2, "Saber cuándo detenerse a preguntar.", "detenerse a preguntar", chico=True)
P.guarda()
