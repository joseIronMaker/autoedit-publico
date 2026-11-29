"""a08 · Memoria corta: el hilo es un archivo, y se le vuelve a leer entero al modelo cada vez.

Capturas reales (tres pláticas con Capi y el tamaño del archivo, el código de la lección) y UN dibujo, `pila`: qué se queda
guardado cuando el programa termina y qué viaja al modelo en cada llamada. Lo que el dibujo dice sale de la corrida real.

    PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a08_hilo/escena.py
"""
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from clase import Clase  # noqa: E402

P = Clase(AQUI, "a08", 8, "Memoria corta")
T = P.T

hilo = P.term("hilo", AQUI / "cast/01_hilo.cast")
cod = P.term("codigo", AQUI / "cast/02_codigo.cast", cols=76)      # a 76 columnas los renglones largos no se parten
PROG = "python lecciones/08_hilo.py "


def V(f0, f1, c0=0, c1=54, **k):
    return hilo.vista(f0, f1, c0, c1, libre=True, **{"margen": .05, **k})


def r3(x):
    return round(x, 3)


# Los renglones, por su texto.
f_m1, _ = hilo.busca("tú › Esta semana")
f_t1, c_t1 = hilo.busca("57 tokens de entrada")
f_p2, _ = hilo.busca("agentes $ " + PROG + "jueves", n=1)
f_q2, _ = hilo.busca("tú › ¿A qué hora jugamos?")
f_r2, _ = hilo.busca("A las nueve, carnal.")
f_t2, c_t2 = hilo.busca("581 tokens de entrada")
f_p3, _ = hilo.busca("agentes $ " + PROG + "otro")
f_r3, _ = hilo.busca("A las ocho de la noche en punto")
f_du, _ = hilo.busca("agentes $ du -h")
f_64, _ = hilo.busca("64K")
assert (f_p2, f_p3) == (f_t1 + 1, f_t2 + 1)

# Tiempos de la captura.
a1, e1, fin1 = hilo.orden(PROG + "jueves")
c_r1 = P.aparece(hilo, "Enterado, carnal")                         # la respuesta y el renglón de tokens salen juntos
c_ind1 = P.aparece(hilo, "agentes $", 1)                          # el indicador de vuelta: el programa terminó
a2, e2, _ = hilo.orden(PROG + "jueves", 1)
aq2, eq2, _ = hilo.orden("¿A qué hora jugamos?")
c_tu2 = P.aparece(hilo, "tú › ", 1)
c_r2 = P.aparece(hilo, "A las nueve, carnal.")
c_ind2 = P.aparece(hilo, "agentes $", 2)
a3, e3, _ = hilo.orden(PROG + "otro")
aq3, eq3, _ = hilo.orden("¿A qué hora jugamos?", 1)
c_tu3 = P.aparece(hilo, "tú › ", 2)
c_r3 = P.aparece(hilo, "A las ocho de la noche")
c_ind3 = P.aparece(hilo, "agentes $", 3)
ad, ed, _ = hilo.orden("du -h datos/hilos.db")
c_64 = P.aparece(hilo, "64K")
assert c_r1 < c_ind1 < a2 and c_r2 < c_ind2 < a3 and c_r3 < c_ind3 < ad

# ------------------------------------------------------------------ 1 · le digo que a las nueve, y el programa termina
t_y, t_term, t_abro = T("y el programa termina").s, T("termina").s, T("lo abro otra vez").s
P.plano(0, t_abro, hilo, tmap=[(0, c_r1 + .05), (t_term - .1, c_r1 + .05), (t_term, c_ind1 + .05)],
        etiqueta="terminal · " + PROG + "jueves",
        cam=[V(f_m1, f_m1, 17, 45, ancla=.2, margen=.1), V(0, f_t1, t=.1, dur=1.5, ancla=.3, margen=.02),
             V(0, f_t1, 0, 52, t=1.45, dur=1.3, ancla=.4, margen=.02),      # sigue viajando: nada quieto con el titular
             V(f_t1, f_p2, 0, 34, t=t_y - .25, dur=1.1, ancla=.6)],
        resaltes=[(T("esta semana").s, t_y - .1, hilo.caja_de("Esta semana jugamos a las 9, no a las 8."), .18),
                  (t_term + .05, t_abro - .15, hilo.caja(f_p2, 0, f_p2, 10), .45)])
pal = lambda i, ac=0: [round(T.W[i]["s"], 3), T.W[i]["w"], ac]
P.grafico(0, t_y - .05, "titular", y=1096, tam=104, velo=500,
          lineas=[[pal(0), pal(1), pal(2), pal(3)], [pal(4), pal(5)], [pal(6), pal(7), pal(8, 1)]])
P.rotulo(t_y, t_abro - .25, "Y el programa termina.", "termina")

# ------------------------------------------------------------------ 2 · otro programa, la misma pregunta: «A las nueve»
t_preg, t_nueve, t_pero = T("a qué hora jugamos").s, T("a las nueve", desde=20).s, T("pero el modelo no").s
t_dos = T("en langgraph son dos").s
t_cod = t_dos - 1.0                                                 # el código se pide en la pausa, antes de que la voz lo nombre
P.plano(t_abro, t_cod, hilo,
        tmap=[(t_abro, a2 - .05), (t_abro + 1.0, e2 + .02), (t_abro + 1.15, c_tu2 + .05), (t_preg - .25, aq2 - .02), (t_preg + .85, eq2 + .02),
              (t_nueve - .12, c_r2 - .05), (t_nueve, c_r2 + .1)],
        teclas=hilo.teclas(PROG + "jueves", 1) + hilo.teclas("¿A qué hora jugamos?"),
        etiqueta="terminal · otra vez, el mismo hilo «jueves»",
        cam=[V(f_p2 - 1, f_p2 + 1, 0, 44, margen=.03), V(f_q2 - 1, f_q2 + 1, 0, 36, t=t_abro + 1.1, dur=1.0),
             V(f_q2, f_r2 + 1, 0, 34, t=t_nueve - .45, dur=.9), V(f_q2, f_r2 + 1, 0, 30, t=t_nueve + .6, dur=1.6)],
        resaltes=[(t_nueve + .05, t_pero - .1, hilo.caja_de("A las nueve"), .45)])
P.rotulo(t_nueve + .1, t_pero - .25, "Otro programa. Y se acuerda.", "se acuerda")
P.acento(t_nueve + .1, "ok")

# ------------------------------------------------------------------ 3 · lo que pasó, dibujado: el archivo se queda, el modelo no
# Lo que dicen las tarjetas y las cifras es lo que la corrida real dijo.
hilo.busca("tú › Esta semana jugamos a las 9")
hilo.busca("Enterado, carnal. Se mueve a las nueve")
hilo.busca("[hilo «jueves» · 2 mensajes · 57 tokens de entrada]")
hilo.busca("[hilo «jueves» · 4 mensajes · 581 tokens de entrada]")
t_nomem, t_cada, t_paso, t_guardo = T("los modelos no tienen").s, T("cada llamada empieza").s, T("lo que pasó fue").s, T("la conversación se guardó").s
t_cuando, t_seg, t_mandar, t_todo, t_mas = (T("y cuando llegó").s, T("segunda pregunta").s, T("mandar al modelo").s, T("todo lo anterior").s,
                                            T("más la pregunta").s)
t_esa, t_noes, t_vuelves = T("esa es la memoria").s, T("no es que recuerde").s, T("es que le vuelves").s
P.grafico(t_pero, t_cod + .1, "pila", etiqueta="dibujo · lo que se guarda y lo que se manda",
          archivo="UN ARCHIVO · hilos.db", titulo="hilo «jueves»", sub="empieza en blanco", paquete="todo el hilo",
          procesos=[[r3(t_pero + .3), r3(t_paso + .1)], [r3(t_cuando), r3(t_noes + .15)]],
          tarjetas=[[r3(t_pero + 1.0), "persona", "Esta semana jugamos a las 9…"],
                    [r3(t_cada + .5), "modelo", "Enterado… a las nueve"],
                    [r3(t_seg - .1), "persona", "¿A qué hora jugamos?"],
                    [r3(T("pregunta nueva").e + .25), "modelo", "A las nueve, carnal."]],
          envios=[[r3(t_nomem + .1), "57 tokens"], [r3(t_mandar - .15), "581 tokens"]])
P.rotulo(t_pero, t_nomem - .25, "No se acordó de nada.", "de nada")
P.rotulo(t_cada, t_paso - .25, "Cada llamada empieza en blanco.", "en blanco", chico=True)
P.rotulo(t_guardo, t_cuando - .25, "Se guardó en un archivo.", "un archivo")
P.rotulo(t_todo - .2, t_mas - .25, "Todo lo anterior, completo.", "completo")
P.rotulo(t_mas, t_esa - .25, "Más la pregunta nueva.", "pregunta nueva")
P.rotulo(t_esa, t_noes - .25, "La memoria corta de un agente.", "memoria corta")
P.rotulo(t_noes, t_vuelves - .25, "No es que recuerde.", "recuerde")
P.rotulo(t_vuelves, t_cod - .25, "Le vuelves a leer todo. Cada vez.", "Cada vez.", chico=True)

# ------------------------------------------------------------------ 4 · las dos piezas, en el código
f_cap, _ = cod.busca("capi = create_agent(")
f_chk, c_chk = cod.busca("checkpointer=SqliteSaver(archivo)")
f_com, c_com = cod.busca("mismo nombre, misma conversación")
f_cfg, c_cfg = cod.busca('"configurable"')
_f, c_thr = cod.busca('"thread_id": hilo')
ac_, ec_, _ = cod.orden("ver lecciones/08_hilo.py")
t_piezas = T("dos piezas").s
t_chk, t_guarda, t_nom, t_mismo, t_mira = (T("un checkpointer").s, T("que guarda el estado").s, T("y el nombre del").s, T("mismo nombre misma").s,
                                           T("mira la misma pregunta").s)


def C(f0, f1, c0, c1, **k):
    return cod.vista(f0, f1, c0, c1, libre=True, **{"margen": .05, **k})


P.plano(t_cod, t_mira, cod, tmap=[(t_cod, ac_ - .05), (t_dos - .12, ec_ + .02), (t_dos, cod.dur)], teclas=cod.teclas("ver lecciones/08_hilo.py"),
        etiqueta="terminal · lecciones/08_hilo.py",
        cam=[C(0, 1, 0, 40), C(f_cap, f_cfg, 0, 61, t=t_dos - .15, dur=.8, margen=.03),
             C(f_cap, f_chk, c_chk - 2, 60, t=t_dos + 1.0, dur=1.3), C(f_com, f_cfg, c_cfg, 51, t=t_nom - .3, dur=1.0),
             C(f_com, f_cfg, c_thr, 67, t=t_mismo - .4, dur=1.0)],
        resaltes=[(t_piezas, t_chk - .45, cod.caja_de("checkpointer=SqliteSaver(archivo)"), .15),
                  (t_piezas + .2, t_chk - .45, cod.caja_de('"thread_id": hilo'), .15),
                  (t_chk, t_nom - .3, cod.caja_de("checkpointer=SqliteSaver(archivo))"), .45),
                  (t_nom + .35, t_mismo - .15, cod.caja_de('"thread_id": hilo'), .45),
                  (t_mismo, t_mira - .15, cod.caja_de("mismo nombre, misma conversación"), .45)])
P.rotulo(t_dos + .2, t_chk - .25, "En LangGraph son dos piezas.", "dos piezas")
P.rotulo(t_guarda, t_nom - .25, "Guarda el estado después de cada paso.", "después de cada paso", chico=True)
P.rotulo(t_mismo, t_mira - .25, "Mismo nombre, misma conversación.", "misma conversación", chico=True)

# ------------------------------------------------------------------ 5 · la misma pregunta, en otro hilo: «A las ocho»
t_otro, t_nosabe, t_contesta, t_ocho, t_siempre, t_costo = (T("en otro hilo").s, T("no sabe nada").s, T("contesta que a").s, T("a las ocho").s,
                                                            T("como siempre").s, T("y esto tiene un").s)
P.plano(t_mira, t_costo, hilo,
        tmap=[(t_mira, a3 - .05), (t_mira + .9, e3 + .02), (t_mira + 1.0, c_tu3 + .05), (t_mira + 1.05, aq3 - .02), (t_mira + 2.2, eq3 + .02),
              (t_nosabe - .1, c_r3 - .05), (t_nosabe + .05, c_r3 + .1)],
        teclas=hilo.teclas(PROG + "otro") + hilo.teclas("¿A qué hora jugamos?", 1),
        etiqueta="terminal · " + PROG + "otro",
        cam=[V(f_p3 - 1, f_p3 + 1, 0, 44, margen=.03), V(f_p3, f_p3 + 1, 0, 42, t=t_mira + 1.0, dur=1.6, margen=.03),
             V(f_p3 + 1, f_r3 + 1, 0, 34, t=t_nosabe - .2, dur=1.0), V(f_r3 - 1, f_r3 + 1, 0, 31, t=t_ocho - .5, dur=1.3)],
        resaltes=[(t_otro + .3, t_nosabe - .2, hilo.caja_de("otro", desde=f_p3), .35),
                  (t_ocho - .1, t_siempre - .05, hilo.caja_de("A las ocho de la noche en punto"), .45),
                  (t_siempre, t_costo - .15, hilo.caja_de("todos los jueves", desde=f_r3), .45)])
P.rotulo(t_otro + .2, t_nosabe - .25, "La misma pregunta, en otro hilo.", "otro hilo", chico=True)
P.rotulo(t_nosabe, t_ocho - .35, "No sabe nada del cambio.", "nada")
P.rotulo(t_ocho - .1, t_costo - .25, "A las ocho, como siempre.", "A las ocho")
P.acento(t_ocho, "rechazo")

# ------------------------------------------------------------------ 6 · el costo: 57 tokens, luego 581
t_primer, t_57, t_segundo, t_581, t_vuelta, t_poreso = (T("en el primer mensaje").s, T("cincuenta y siete").s, T("en el segundo").s,
                                                        T("quinientos ochenta y").s, T("cada vuelta carga").s, T("por eso las conversaciones").s)
c0t = c_t1 - 16                                                     # desde «· 2 mensajes · 57 tokens de entrada]»
P.plano(t_costo, t_poreso, hilo, tmap=[(t_costo, c_ind3 + .1)], etiqueta="terminal · las dos corridas del hilo «jueves»",
        cam=[V(f_m1, f_t2, margen=.04), V(f_t1 - 1, f_t1 + 1, c0t, 52, t=t_costo + 1.2, dur=1.4),
             V(f_t1, f_t1, c_t1 - 3, 52, t=t_57 - .4, dur=1.0), V(f_t2 - 1, f_t2 + 1, c0t, 53, t=t_segundo - .2, dur=1.0),
             V(f_t2, f_t2, c_t2 - 3, 53, t=t_581 - .3, dur=1.0), V(f_t1, f_t2, c_t1 - 13, 53, t=t_vuelta - .3, dur=1.3)],
        resaltes=[(t_57, t_vuelta - .2, hilo.caja_de("57 tokens"), .4), (t_581, t_vuelta - .2, hilo.caja_de("581 tokens"), .4),
                  (t_vuelta + .1, t_poreso - .15, hilo.caja_de("2 mensajes · 57 tokens"), .2),
                  (t_vuelta + .5, t_poreso - .15, hilo.caja_de("4 mensajes · 581 tokens"), .2)])
P.rotulo(t_costo + .3, t_primer - .25, "Un costo que se puede ver.", "se puede ver")
P.rotulo(t_57, t_segundo - .25, "Primer mensaje: 57 tokens.", "57 tokens")
P.rotulo(t_581, t_vuelta - .25, "El segundo: 581 tokens.", "581 tokens")
P.rotulo(t_vuelta, t_poreso - .25, "Cada vuelta carga con las anteriores.", "las anteriores", chico=True)
P.acento(t_57 + .1, "dato")
P.acento(t_581 + .1, "dato")

# ------------------------------------------------------------------ 7 · el archivo crece: hay que resumir o recortar
t_ypor, t_lamem, t_arch, t_regla, t_antes, t_leer = (T("y por eso llega").s, T("la memoria corta de un agente es").s, T("un archivo y una").s,
                                                     T("y una regla").s, T("antes de contestar").s, T("vuelve a leerlo").s)
P.plano(t_poreso, P.dur, hilo, tmap=[(t_poreso, ad - .05), (t_poreso + 1.0, ed + .02), (t_poreso + 1.1, hilo.dur)],
        teclas=hilo.teclas("du -h datos/hilos.db"), etiqueta="terminal · du -h datos/hilos.db",
        cam=[V(f_du - 1, f_64, 0, 30, margen=.04), V(f_du, f_64, 0, 30, t=t_poreso + 1.0, dur=1.6, margen=.09),
             V(f_m1, f_m1 + 3, 0, 34, t=t_ypor - .1, dur=3.9),      # la conversación entera, hacia arriba: es larga
             V(f_64, f_64, 0, 24, t=t_lamem - .3, dur=1.2, margen=.1)],
        resaltes=[(t_poreso + 1.3, t_ypor - .2, hilo.renglon("64K"), .4), (t_arch - .1, t_regla + .2, hilo.caja_de("datos/hilos.db", desde=f_64), .45)])
P.rotulo(t_poreso + .5, t_ypor - .25, "Largas: lentas y caras.", "lentas y caras")
P.rotulo(t_ypor + .3, t_lamem - .25, "Hay que resumir, o recortar.", "resumir")
P.rotulo(t_lamem + .2, t_antes - .25, "Un archivo, y una regla:", "Un archivo")

# ------------------------------------------------------------------ 8 · la regla, con el dibujo: antes de contestar, se manda todo
t_fin = T("vuelve a leerlo todo").e
P.grafico(t_regla + .25, P.dur, "pila", etiqueta="dibujo · antes de contestar, se manda el hilo entero",
          archivo="UN ARCHIVO · hilos.db", titulo="hilo «jueves»", sub="empieza en blanco", paquete="todo el hilo",
          procesos=[[-9, -8], [r3(t_regla + .45), P.dur + 1]],          # es la segunda corrida: «PROGRAMA 2»
          tarjetas=[[r3(t_regla + .4), "persona", "Esta semana jugamos a las 9…"], [r3(t_regla + .6), "modelo", "Enterado… a las nueve"],
                    [r3(t_antes - .1), "persona", "¿A qué hora jugamos?"], [r3(t_fin + .1), "modelo", "A las nueve, carnal."]],
          envios=[[r3(t_leer - .6), "581 tokens"]])
P.rotulo(t_antes, P.dur - 1.2, "Antes de contestar, vuelve a leerlo todo.", "vuelve a leerlo todo", chico=True)
P.guarda()
