"""a03 · Herramientas: la descripción es parte del prompt, y el error también.

Todo son capturas reales de la terminal del curso: lo que el modelo recibe de la herramienta (el JSON), la misma pregunta con
las dos descripciones, el código de las dos y la corrida donde la herramienta contesta con un error escrito para el modelo.

    PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a03_herramientas/escena.py
"""
import json
import re
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from clase import Clase  # noqa: E402

P = Clase(AQUI, "a03", 3, "Herramientas")
T = P.T


def por_renglones(origen, destino, marcas, hueco=.05):
    """La corrida imprime `persona`, `pide`, `recibe` y `modelo` en el mismo milisegundo (el modelo ya contestó) y el reproductor
    los junta en un solo cuadro. Esta copia no cambia ni una letra de la salida: solo la parte donde empieza cada renglón de
    `marcas` y separa esos trozos `hueco` segundos, para que el `tmap` traiga cada uno cuando la voz lo nombra."""
    lineas = Path(origen).read_text(encoding="utf-8").splitlines()
    corta = re.compile("(?<=\r\n)(?=" + "|".join(re.escape(m) for m in marcas) + ")")
    sal, corr, ultimo = [lineas[0]], 0.0, -9.0
    for l in lineas[1:]:
        t, tipo, dato = json.loads(l)
        for trozo in (corta.split(dato) if tipo == "o" else [dato]):
            if tipo == "o" and len(trozo) > 2:                     # una salida del programa (una tecla es una sola letra)
                corr += max(0.0, hueco - (t + corr - ultimo))
                ultimo = t + corr
            sal.append(json.dumps([round(t + corr, 4), tipo, trozo]))
    texto = "\n".join(sal) + "\n"
    if not Path(destino).exists() or Path(destino).read_text(encoding="utf-8") != texto:
        Path(destino).write_text(texto, encoding="utf-8")
    return Path(destino)


ficha = P.term("ficha", AQUI / "cast/01_ficha.cast")
cod = P.term("codigo", AQUI / "cast/02_codigo.cast")
err = P.term("errores", por_renglones(AQUI / "cast/03_errores.cast", AQUI / "_errores_renglones.cast",
                                      ("persona :", "pide    →", "recibe  ←", "modelo  :")))
FICHA = "terminal · python lecciones/03_herramientas.py"
FONDO = "#0e1014"                                                  # el fondo de la terminal: con él se tapa lo que aún no se enseña
ap = P.aparece
esc = lambda tv, tc: [(tv - .04, tc - .015), (tv, tc + .015)]         # ese renglón aparece en el instante tv
fv = lambda cap: (lambda f0, f1, c0, c1, **k: cap.vista(f0, f1, c0, c1, libre=True, **{"margen": .04, **k}))
vf, vc, ve = fv(ficha), fv(cod), fv(err)

# ---- la ficha: la pregunta y lo que pidió con cada descripción
fq, _ = ficha.busca("» ¿Llueve el jueves a las 8?")
fvaga, _ = ficha.busca("vaga  →")
fclara, _ = ficha.busca("clara →")
fcab, _ = ficha.busca("LA MISMA PREGUNTA")
c_vaga, c_clara = ap(ficha, "vaga  →"), ap(ficha, "clara →")
assert ap(ficha, "» ¿Llueve") < c_vaga < c_clara
VAGA = c_vaga + .1                                                 # ya contestó con la descripción vaga; con la clara, todavía no
H8, H20, P8 = ficha.caja_de("'hora': 8}", hasta=ficha.busca("'hora': 8}")[1] + 9), ficha.caja_de("'hora': 20"), ficha.caja_de("a las 8?")

# ------------------------------------------------------------------ 1 · la pregunta, y lo que pidió
t_ocho, t_ypide, t_man, t_casc, t_eso, t_elmod, t_error = (T("a las ocho").s, T("y pide el clima").s, T("de la mañana").s, T("la cascarita es").s,
                                                           T("eso lo sabe").s, T("el modelo no").s, T("y el error no").s)
P.plano(0, t_error, ficha, tmap=[(0, VAGA)], etiqueta=FICHA,
        cam=[vf(fq, fq, 0, 28, ancla=.3), vf(fcab, fvaga, 0, 35, t=.1, dur=1.5, ancla=.3),            # la pregunta llena el ancho, y abre
             vf(fcab, fvaga, 0, 39, t=1.4, dur=1.7, ancla=.39), vf(fvaga, fvaga, 0, 37, t=t_man - .5, dur=.9, ancla=.42, margen=.02),
             vf(fq, fq, 0, 33, t=t_casc - .2, dur=1.1, ancla=.45), vf(fq, fvaga, 0, 38, t=t_eso - .1, dur=2.2),
             vf(fvaga, fvaga, 0, 37, t=t_elmod - .3, dur=1.0, margen=.02)],
        resaltes=[(t_ocho, t_ypide + .1, P8, .3), (t_ypide + .2, t_man - .05, ficha.renglon("vaga  →"), .3), (t_man, t_casc - .1, H8, .5),
                  (t_casc + .1, t_elmod - .2, P8, .4), (t_elmod, t_error - .25, H8, .5)])
pal = lambda i, ac=0: [round(T.W[i]["s"], 3), T.W[i]["w"], ac]
P.grafico(0, t_ypide - .05, "titular", y=1096, tam=104, velo=500,
          lineas=[[pal(0), pal(1), pal(2)], [pal(3), pal(4), pal(5), pal(6)], [pal(7), pal(8, 1), pal(9, 1), pal(10, 1)]])
P.rotulo(t_man, t_casc - .25, "Pidió las 8… de la mañana", "de la mañana")
P.rotulo(t_casc, t_eso - .25, "La cascarita es de noche.", "de noche")
P.rotulo(t_eso, t_error - .4, "Lo sabe cualquiera. El modelo, no.", "El modelo, no.", chico=True)
P.acento(t_man, "rechazo")

# ------------------------------------------------------------------ 2 · la línea culpable: una descripción de una palabra
t_fue, t_ladesc, t_clima, t_porque, t_unico = T("fue de una línea").s, T("la descripción de la").s, T("clima porque el").s, T("porque el modelo nunca").s, T("lo único que recibe").s
a2, e2, f2 = cod.orden("ver lecciones/03_herramientas.py")
fo2, _ = cod.busca("agentes $ ver lecciones/03_herramientas.py")
fdv, _ = cod.busca("def clima_vago")
fcl, ccl = cod.busca('"""Clima."""')
TAPA = [(cod.caja(0, 0, fo2 - 1, cod.cols), FONDO)]                # la otra descripción, que la voz todavía no nombra
P.plano(t_error, t_unico, cod, tmap=[(t_error, a2 - .1), (t_error + .05, a2), (t_error + 1.05, e2), (t_error + 1.12, f2)],
        teclas=cod.teclas("ver lecciones/03_herramientas.py"), etiqueta="terminal · lecciones/03_herramientas.py", tapas=TAPA,
        cam=[vc(fo2, fcl, 0, 48), vc(fdv, fcl, 5, 47, t=t_error + 1.0, dur=.9), vc(fdv, fcl, 5, 37, t=t_ladesc - .2, dur=1.3),
             vc(fcl, fcl, 7, 33, t=t_clima - .55, dur=.8), vc(fdv, fcl, 5, 47, t=t_porque - .15, dur=1.1)],
        resaltes=[(t_fue + .1, t_clima - .15, cod.caja_de('"""Clima."""'), .4), (t_clima - .05, t_porque - .1, cod.caja_de("Clima.", desde=fcl), .5),
                  (t_porque + .15, t_unico - .3, cod.caja(fdv, 5, fcl, 47), .15)])
P.rotulo(t_error, t_fue - .3, "El error no fue del modelo.", "no fue del modelo")
P.rotulo(t_fue, t_ladesc - .25, "Fue de una línea.", "una línea")
P.rotulo(t_ladesc, t_porque - .3, "La descripción: una sola palabra.", "una sola palabra", chico=True)
P.rotulo(t_porque, t_unico - .35, "El modelo nunca ve tu código.", "nunca ve")

# ------------------------------------------------------------------ 3 · lo único que recibe: nombre, descripción y parámetros
t_nom, t_des, t_par, t_con, t_cuando, t_yque, t_ahora = (T("el nombre una").s, T("una descripción y los").s, T("y los parámetros").s + .3, T("eso decide cuándo").s - .25,
                                                         T("cuándo usarla").s, T("y qué mandarle").s, T("ahora mira la otra").s)
fl, _ = ficha.busca("LO QUE EL MODELO RECIBE")
fn, _ = ficha.busca('"name": "clima"')
fd, cd = ficha.busca('"description": "Pronóstico')
fp, _ = ficha.busca('"parameters": {')
fdia, _ = ficha.busca('"dia": {')
fhora, _ = ficha.busca('"hora": {')
P.plano(t_unico, t_ahora, ficha, tmap=[(t_unico, VAGA)], etiqueta=FICHA,
        cam=[vf(fl, fhora + 1, 0, 42), vf(fn - 1, fhora - 1, 0, 34, t=t_nom - .35, dur=.8), vf(fd - 1, fd + 1, 16, 56, t=t_con - .1, dur=1.2),
             vf(fd - 1, fd + 1, 31, 71, t=t_cuando + .3, dur=.9), vf(fdia - 1, fhora + 4, 0, 40, t=t_yque - .3, dur=1.0)],
        resaltes=[(t_unico + .15, t_nom - .1, ficha.caja_de("LO QUE EL MODELO RECIBE DE TU HERRAMIENTA"), .3),
                  (t_nom, t_con + .1, ficha.caja_de('"name"'), .15), (t_des, t_con + .1, ficha.caja_de('"description"'), .15),
                  (t_par, t_con + .1, ficha.caja_de('"parameters"'), .15),
                  (t_con + .15, t_yque - .1, ficha.caja_de('"Pronóstico real de la cancha: temperatura y lluvia."'), .4),
                  (t_yque + .1, t_ahora - .3, ficha.caja(fdia, 3, fhora + 4, 40), .3)])
P.rotulo(t_unico, t_nom - .3, "Lo único que recibe es esto.", "esto")
P.rotulo(t_nom, t_con - .3, "Nombre, descripción y parámetros.", "descripción", chico=True)
P.rotulo(t_con, t_ahora - .4, "Decide cuándo usarla y qué mandarle.", "cuándo usarla", chico=True)

# ------------------------------------------------------------------ 4 · la otra descripción
t_dice, t_reta, t_veinte, t_misma = T("dice la reta").s, T("la reta es de").s, T("veinte son las").s, T("misma pregunta mismo").s
a1, e1, f1 = cod.orden("ver capi/herramientas.py")
fdc, _ = cod.busca("def clima(dia")
fh, ch = cod.busca("hora: De 0 a 23.")
cr = cod.busca("La reta es de noche:")[1]
assert cod._pantalla()[fh].rstrip().endswith("La reta es de noche: 20 son las 8.")
P.plano(t_ahora, t_misma, cod, tmap=[(t_ahora, a1 - .1), (t_ahora + .05, a1), (t_ahora + .95, e1), (t_ahora + 1.02, f1)],
        teclas=cod.teclas("ver capi/herramientas.py"), etiqueta="terminal · capi/herramientas.py",
        cam=[vc(0, 1, 0, 40), vc(fdc, fh, 5, 47, t=t_ahora + .9, dur=.9), vc(fh - 1, fh, cr - 3, cr + 35, t=t_dice - .3, dur=1.0),
             vc(fh - 1, fh, cr + 1, cr + 35, t=t_veinte - .3, dur=1.6)],
        resaltes=[(t_reta, t_veinte - .05, cod.caja_de("La reta es de noche:"), .4), (t_veinte, t_misma - .25, cod.caja_de("20 son las 8."), .5)])
P.rotulo(t_dice, t_misma - .4, "La otra descripción sí lo dice.", "sí lo dice", chico=True)
P.acento(t_veinte, "dato")

# ------------------------------------------------------------------ 5 · misma pregunta, mismo modelo: ahora manda 20
t_mismo, t_manda, t_v20, t_nodoc, t_parte, t_hay = (T("mismo modelo ahora").s, T("ahora manda veinte").s, T("veinte la descripción de una").s, T("la descripción de una").s,
                                                    T("es parte del").s, T("y hay una segunda").s)
fdh, cdh = ficha.busca('"description": "De 0 a 23')
VALOR = '"De 0 a 23. La reta es de noche: 20 son las 8."'
P.plano(t_misma, t_hay, ficha, tmap=[(t_misma, VAGA)] + esc(t_manda + .05, c_clara), etiqueta=FICHA,
        cam=[vf(fcab, fvaga, 0, 38), vf(fq, fclara, 0, 38, t=t_mismo - .2, dur=1.0), vf(fvaga, fclara, 0, 37, t=t_manda - .1, dur=.9, margen=.02),
             vf(fhora, fdh + 1, 3, 43, t=t_nodoc - .3, dur=1.3), vf(fdh - 1, fdh + 1, cdh + 23, cdh + 63, t=t_parte - .35, dur=1.3)],
        resaltes=[(t_misma + .1, t_manda - .1, ficha.renglon("» ¿Llueve el jueves a las 8?"), .35),
                  (t_v20, t_nodoc - .2, H20, .5), (t_nodoc + .5, t_hay - .25, ficha.caja_de(VALOR), .4)])
P.rotulo(t_misma, t_manda - .3, "Misma pregunta, mismo modelo.", "mismo modelo")
P.rotulo(t_manda, t_nodoc - .3, "Ahora manda 20.", "20")
P.rotulo(t_nodoc, t_hay - .4, "No es documentación. Es parte del prompt.", "Es parte del prompt.", chico=True)
P.acento(t_v20, "ok")

# ------------------------------------------------------------------ 6 · la segunda mitad: lo que la herramienta contesta
t_loque, t_lepido, t_once, t_esa, t_pero, t_contesta, t_que, t_abre, t_seis, t_propon = (
    T("lo que la herramienta contesta").s, T("le pido apartar").s, T("a las once").s, T("esa hora está").s - .3, T("pero la herramienta").s,
    T("contesta con un mensaje").s, T("qué pasó y").s, T("la cancha abre").s, T("seis a diez").s, T("propón otra hora").s)
t_lee, t_hace, t_explica, t_ofrece, t_unerr, t_asi = (T("el modelo lo lee").s, T("y hace justo").s, T("explica que está").s, T("ofrece otra hora").s,
                                                      T("un error bien escrito").s, T("así que si tu").s)
ae, ee, fe = err.orden("python lecciones/03_errores.py")
fper, _ = err.busca("persona :")
fpide, _ = err.busca("pide    →")
frec, _ = err.busca("recibe  ←")
fmod, _ = err.busca("modelo  :")
cab = err.busca("La Canchita abre de 18 a 22 h;")[1]
assert (fper, fpide, frec, fmod) == (1, 3, 4, 7), "persona (2 renglones), pide, recibe (3) y modelo (3)"
ERROR = err.caja(frec, 0, frec + 2, 53)
tmap = [(t_hay, ae - .1), (t_hay + .05, ae), (t_hay + 1.1, ee)] + esc(t_hay + 1.3, ap(err, "persona :")) + esc(t_esa, ap(err, "pide    →")) \
    + esc(t_contesta - .05, ap(err, "recibe  ←")) + esc(t_lee + .05, ap(err, "modelo  :"))
P.plano(t_hay, t_asi, err, tmap=tmap, teclas=err.teclas("python lecciones/03_errores.py"), etiqueta="terminal · python lecciones/03_errores.py",
        cam=[ve(0, 1, 0, 40), ve(0, fper + 1, 0, 52, t=t_hay + 1.0, dur=1.0, margen=.03), ve(fper, fper + 1, 0, 42, t=t_loque - .2, dur=2.6),
             ve(fper, fper + 1, 12, 52, t=t_lepido - .2, dur=1.0),                                    # «…a las 11 de la»
             ve(fper + 1, fpide + 1, 0, 40, t=t_esa - .25, dur=.8),                                   # pide → {'hora': 23…}
             ve(fpide, frec + 2, 0, 44, t=t_pero - .15, dur=1.5),                                     # donde va a caer la respuesta
             ve(frec, frec + 2, 0, 54, t=t_que - .2, dur=.9, margen=.03),                             # el mensaje entero, un momento
             ve(frec, frec + 2, cab - 1, cab + 36, t=t_abre - .3, dur=.9),                            # «La Canchita abre de 18 a 22 h»
             ve(fmod - 1, fmod + 2, 0, 44, t=t_lee - .25, dur=.9), ve(fmod, fmod + 2, 0, 40, t=t_explica - .3, dur=1.0),
             ve(frec, frec + 2, 8, 48, t=t_unerr - .45, dur=1.0)],                                    # y de vuelta al «Error:»
        resaltes=[(t_once, t_esa - .3, err.caja_de("a las 11 de la"), .45), (t_esa + .25, t_pero + .2, err.caja_de("'hora': 23"), .45),
                  (t_contesta + .1, t_abre - .1, ERROR, .4), (t_abre, t_propon - .1, err.caja_de("La Canchita abre de 18 a 22 h;"), .45),
                  (t_propon, t_lee - .3, err.caja_de("Propón una hora"), .45),
                  (t_lee + .15, t_explica - .1, err.caja_de("modelo  :"), .35), (t_explica, t_ofrece - .35, err.caja_de("ya está cerrada la cancha"), .45),
                  (t_ofrece - .3, t_unerr - .5, err.caja_de("Mejor la armamos a las ocho"), .45), (t_unerr + .2, t_asi - .3, err.caja_de("Error:"), .45)])
P.rotulo(t_hay, t_loque - .25, "Hay una segunda mitad.", "segunda mitad")
P.rotulo(t_loque, t_lepido - .3, "Lo que contesta, el modelo también lo lee.", "también lo lee", chico=True)
P.rotulo(t_lepido, t_esa - .25, "Le pido las 11 de la noche.", "las 11 de la noche")
P.rotulo(t_esa, t_pero - .25, "A esa hora está cerrada.", "cerrada")
P.rotulo(t_pero, t_contesta - .25, "La herramienta no truena.", "no truena")
P.rotulo(t_contesta, t_que - .25, "Contesta con un mensaje para el modelo.", "para el modelo", chico=True)
P.rotulo(t_que, t_lee - .3, "Qué pasó, y qué puede hacer.", "qué puede hacer")
P.rotulo(t_lee, t_unerr - .5, "El modelo lo lee, y hace justo eso.", "hace justo eso", chico=True)
P.rotulo(t_unerr, t_asi - .35, "Un error bien escrito es una instrucción.", "una instrucción", chico=True)
P.acento(t_contesta, "rechazo")
P.acento(t_ofrece, "ok")

# ------------------------------------------------------------------ 7 · antes de cambiar de modelo, lee lo que le escribiste
t_usa, t_antes, t_leelo, t_escr, t_porq = T("usa mal una").s, T("antes de cambiar").s, T("lee lo que le").s, T("escríbela como se").s, T("porque eso es exactamente").s
t_cod = t_leelo - .2
P.plano(t_asi, t_cod, ficha, tmap=[(t_asi, ficha.dur)], etiqueta=FICHA,
        cam=[vf(fq, fclara, 0, 38), vf(fvaga, fclara, 0, 37, t=t_asi + .1, dur=2.4, margen=.02), vf(fq, fclara, 0, 38, t=t_antes - .1, dur=1.5)],
        resaltes=[(t_usa - .1, t_antes - .1, H8, .5), (t_antes, t_cod - .15, H20, .5)])       # el mismo modelo, con la otra descripción, acertó
P.rotulo(t_asi + .3, t_antes - .25, "¿Tu agente usa mal una herramienta?", "usa mal", chico=True)
P.rotulo(t_antes, t_cod - .2, "Antes de cambiar de modelo…", "cambiar de modelo")
# Y el final vuelve al código: lo que le escribiste (una palabra) y cómo se escribe para alguien nuevo.
P.plano(t_cod, P.dur, cod, tmap=[(t_cod, cod.dur)], etiqueta="terminal · las dos descripciones de la herramienta",
        cam=[vc(fdv, fcl, 5, 40), vc(fdc, fh, 5, 47, t=t_escr - .35, dur=1.2), vc(fdc, fh, 22, 64, t=t_escr + 1.1, dur=3.3),
             vc(fh - 2, fh, 27, 64, t=t_porq + .7, dur=2.4)],                                        # y se queda en la frase que lo arregló
        resaltes=[(t_leelo, t_escr - .3, cod.caja_de('"""Clima."""'), .5), (t_escr + .15, P.dur - .9, cod.caja(fdc + 1, 9, fh, 64), .3)])
P.rotulo(t_leelo, t_escr - .3, "Lee lo que le escribiste.", "lo que le escribiste")
P.rotulo(t_escr, P.dur - 1.2, "Escríbela para alguien nuevo en el equipo.", "alguien nuevo", chico=True)
P.guarda()
