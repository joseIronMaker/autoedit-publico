"""a19 · RAG: que busque antes de contestar. Y contesta tan bien como busca.

Capturas reales: la corrida de `lecciones/19_rag.py` (tres intentos con la misma pregunta), su código (los trozos, los vectores,
las dos herramientas) y el `grep` del reglamento con la regla que de verdad contesta. Un dibujo, debajo de la ventana: el riel
con los tres pasos. La voz dice la sigla como «rak»; en pantalla siempre se escribe RAG.

    PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/a19_rag/escena.py
"""
import json
import re
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from clase import Clase  # noqa: E402

P = Clase(AQUI, "a19", 19, "RAG")
T = P.T
VPR = (36, 318, 940, 976)                                          # ventana más baja mientras el riel va debajo


def por_renglones(origen, destino, marcas, hueco=.05):
    """La corrida imprime `pide`, `recibe`, `[leyó…]` y la respuesta en el mismo milisegundo (el modelo ya contestó) y el
    reproductor los junta en un solo cuadro. Esta copia no cambia ni una letra de la salida: solo la parte donde empieza cada
    renglón de `marcas` y separa esos trozos `hueco` segundos, para que el `tmap` traiga cada uno cuando la voz lo nombra."""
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


MARCAS = ("BUSCANDO CON", "  pide   →", "  recibe ←", "  [leyó", "Tenemos hasta", "A las 10:15")
corre = P.term("corre", por_renglones(AQUI / "cast/01_corre.cast", AQUI / "_corre_renglones.cast", MARCAS), filas=38)
cod = P.term("codigo", AQUI / "cast/02_codigo.cast", cols=112)     # 112: el renglón 29 (65 columnas) no se parte
# La misma sesión en una ventana de 5 renglones y 112 columnas: al final solo queda el `grep` con sus tres reglas, cada una en
# un renglón (la 26 mide 110), sin el código de arriba.
regla = P.term("regla", AQUI / "cast/02_codigo.cast", cols=112, filas=5)
CORRE = "terminal · python lecciones/19_rag.py"
ARCH = "terminal · lecciones/19_rag.py"
GREP = "terminal · grep -n '^2[4-6]\\.' datos/reglamento.md"
FC = corre.dur

vis = lambda f0, f1, c0=0, c1=54, **k: corre.vista(f0, f1, c0, c1, libre=True, **{"margen": .04, **k})      # la corrida, centrada
cv = lambda f0, f1, c0=0, c1=62, **k: cod.vista(f0, f1, c0, c1, libre=True, **{"margen": .04, **k})         # el código, centrado
gv = lambda f0, f1, c0=0, c1=49, **k: regla.vista(f0, f1, c0, c1, libre=True, **{"margen": .04, **k})       # el grep del reglamento
ap = lambda txt, n=0: P.aparece(corre, txt, n)
esc = lambda tv, tc: [(tv - .04, tc - .015), (tv, tc + .015)]         # ese renglón aparece en el instante tv
pal = lambda i, ac=0: [round(T.W[i]["s"], 3), T.W[i]["w"], ac]

# Los renglones de la corrida, por su texto.
f_reg, _ = corre.busca("reglamento: 2938 caracteres, 28 reglas")
f_q, _ = corre.busca("» ¿Hasta qué hora")
f_sin, _ = corre.busca("SIN BUSCAR")
f_inv, c_dym = corre.busca("diez y media de la noche")
f_nos, c_nos = corre.busca("Nos da tiempo de sobra")
f_h2, _ = corre.busca("BUSCANDO CON UNA PALABRA")
f_p2, _ = corre.busca("pide   → {'tema'")
f_r2, c_24 = corre.busca("24. El estacionamiento es gratuito")
f_5, _ = corre.busca("5. La reserva")
f_l2, _ = corre.busca("[leyó 150")
f_a2, c_930 = corre.busca("9:30")
f_h3, _ = corre.busca("BUSCANDO CON LA PREGUNTA COMPLETA")
f_p3, _ = corre.busca("pide   → {'pregunta'")
f_r3, c_26 = corre.busca("26. La puerta se cierra a las 22:15.")
f_l3, _ = corre.busca("[leyó 185 de 2938 caracteres]")
f_a3, c_1015 = corre.busca("10:15")
assert f_r3 > f_h3 > f_a2 > f_r2 > f_h2 > f_inv > f_sin, "tres intentos, en ese orden"
c_ya = ap("Cierran la reja") + .01                                 # la respuesta inventada ya impresa; todavía no hay búsqueda

# ------------------------------------------------------------------ 1 · la pregunta, y la respuesta sin dudar
t_capi, t_alas, t_inv, t_regl = T("capi contestó sin").s, T("a las diez y media").s, T("lo inventó").s, T("el reglamento dice").s
P.plano(0, t_regl, corre, tmap=[(0, c_ya)], etiqueta=CORRE,
        cam=[vis(f_inv, f_inv, c_dym - 6, c_dym + 25, ancla=.3, margen=.05),                           # «a las diez y media de la noche»
             vis(f_q, f_inv + 1, 0, 46, t=.05, dur=1.5, ancla=.3), vis(f_sin, f_inv + 2, 0, 44, t=1.0, dur=2.4, ancla=.3),       # abre, y baja a la respuesta
             vis(f_sin, f_inv + 2, 0, 42, t=t_capi - .3, dur=1.1),
             vis(f_inv, f_inv, c_dym - 8, c_dym + 26, t=t_alas - .55, dur=.9, ancla=.45),
             vis(f_inv, f_inv, c_dym - 12, c_dym + 28, t=t_inv - .1, dur=1.5, ancla=.45)],
        resaltes=[(.3, t_capi - .35, corre.caja(f_q, 0, f_q + 1, 44), .3),
                  (t_alas, t_regl - .15, corre.caja_de("diez y media de la noche"), .45)])            # sigue ahí en «Lo inventó»
P.grafico(0, t_capi - .05, "titular", y=1140, tam=96, velo=480,
          lineas=[[pal(0), pal(1), pal(2, 1), pal(3)], [pal(4), pal(5), pal(6), pal(7)], [pal(8), pal(9)]])
P.rotulo(t_capi + .1, t_inv - .25, "Capi contestó sin dudar.", "sin dudar")
P.rotulo(t_inv, t_regl - .25, "Lo inventó.", "inventó")
P.acento(t_inv + .05, "rechazo")

# ------------------------------------------------------------------ 2 · lo que dice el reglamento de verdad
t_dice, t_mod = T("dice otra cosa").s, T("un modelo no sabe").s
f_gr, _ = regla.busca("grep -n '^2[4-6]")
f_g26, _ = regla.busca("69:26. La puerta se cierra a las 22:15. Después de esa hora no se puede sacar el coche hasta el día siguiente.")
assert f_g26 == f_gr + 3, "tres reglas, una por renglón"
assert "22:15" in corre._pantalla()[f_r3] and "diez y media" in corre._pantalla()[f_inv], "el reglamento dice 22:15; Capi dijo diez y media"
P.plano(t_regl, t_mod, regla, tmap=[(t_regl, regla.dur)], etiqueta=GREP,
        cam=[gv(f_gr, f_g26, 0, 49), gv(f_g26, f_g26, 0, 40, t=t_regl + .3, dur=.65, margen=.05),
             gv(f_g26, f_g26, 2, 40, t=t_dice + .9, dur=1.6, margen=.07)],
        resaltes=[(t_regl + .05, t_dice - .1, regla.caja_de("datos/reglamento.md"), .3),
                  (t_dice, t_mod - .2, regla.caja_de("26. La puerta se cierra a las 22:15."), .45)])
P.rotulo(t_dice, t_mod - .3, "El reglamento dice otra cosa.", "otra cosa")

# ------------------------------------------------------------------ 3 · sin buscar, completa con lo que suena razonable
t_nosabe, t_cuando, t_completa, t_suena, t_salida = (T("no sabe lo que").s, T("y cuando no sabe").s, T("completa con lo").s, T("suena razonable").s,
                                                     T("la salida se llama").s)
P.plano(t_mod, t_salida, corre, tmap=[(t_mod, c_ya)], etiqueta=CORRE,
        cam=[vis(f_sin, f_inv + 2, 0, 44), vis(f_sin, f_inv, 0, 36, t=t_mod + .2, dur=1.3),
             vis(f_inv, f_inv + 2, 0, 40, t=t_cuando - .3, dur=1.1),
             vis(f_nos, f_nos, c_nos - 1, 50, t=t_completa - .45, dur=.8), vis(f_nos + 1, f_nos + 1, 0, 37, t=t_suena + .3, dur=1.1)],
        resaltes=[(t_nosabe, t_cuando - .2, corre.caja_de("SIN BUSCAR"), .4),
                  (t_completa, t_suena + .35, corre.caja_de("Nos da tiempo de sobra para terminar la"), .45),
                  (t_suena + .35, t_salida - .2, corre.caja_de("reta, cambiarnos y salir con calma."), .45)])
P.rotulo(t_nosabe, t_cuando - .25, "No sabe lo que dicen tus documentos.", "tus documentos", chico=True)
P.rotulo(t_completa, t_salida - .3, "Completa con lo que suena razonable.", "suena razonable", chico=True)

# ------------------------------------------------------------------ 4 · RAG: tres pasos (el riel debajo) · uno: partir
t_rag, t_son, t_uno, t_partir, t_trozos, t_28, t_dos = (T("rag que busque").s, T("son tres pasos").s, T("uno partir el").s, T("partir el documento").s,
                                                        T("en trozos").s, T("veintiocho reglas").s, T("dos convertir cada").s)
a1, e1, f1 = cod.orden("ver lecciones/19_rag.py 11 18")
a2, e2, f2 = cod.orden("ver lecciones/19_rag.py 23 40")
f_tx, _ = cod.busca("texto = (RAIZ")
f_sp, c_sp = cod.busca('texto.split("\\n\\n")')
f_c2, c_c2 = cod.busca("# 2 · guardar cada trozo")
f_ve, _ = cod.busca("vectores = GoogleGenerativeAIEmbeddings(")
f_in, c_in = cod.busca("InMemoryVectorStore.from_texts(reglas, vectores)")
t_corte5 = t_28 - .7                                               # en «Aquí,» ya se ve la corrida
P.plano(t_salida, t_corte5, cod, vp=VPR, tmap=[(t_salida, a1 - .1), (t_salida + .1, a1), (t_salida + 1.05, e1), (t_salida + 1.13, f1)],
        teclas=cod.teclas("ver lecciones/19_rag.py 11 18"), etiqueta=ARCH,
        cam=[cv(0, 0, 0, 40, vp=VPR, margen=.06, ancla=.4), cv(0, f_sp + 1, 0, 44, t=t_salida + 1.0, dur=1.0, vp=VPR),      # la orden, y lo que imprime
             cv(f_tx, f_sp + 1, 4, 48, t=t_rag + 1.2, dur=3.4, vp=VPR), cv(f_sp, f_sp + 1, 4, 54, t=t_uno - .25, dur=1.0, vp=VPR),
             cv(f_sp, f_sp + 1, 4, 54, t=t_partir + .6, dur=1.6, vp=VPR, margen=.02)],
        resaltes=[(t_partir, t_trozos - .05, cod.caja_de('texto.split("\\n\\n")'), .45),
                  (t_trozos, t_corte5 - .1, cod.caja(f_sp, 5, f_sp + 1, 53), .35)])
# «Aquí, veintiocho reglas»: lo que el programa imprimió al arrancar.
assert "28 reglas" in corre._pantalla()[f_reg], "la voz dice «veintiocho reglas»"
c_car = corre.busca("caracteres, 28 reglas")[1]
P.plano(t_corte5, t_dos, corre, vp=VPR, tmap=[(t_corte5, c_ya)], etiqueta=CORRE,
        cam=[vis(0, f_reg, 0, 52, vp=VPR, ancla=.42, margen=.05), vis(f_reg, f_reg, c_car, 52, t=t_28 - .6, dur=.7, vp=VPR, ancla=.42, margen=.06),
             vis(f_reg, f_reg, c_car + 4, 52, t=t_28 + .5, dur=1.8, vp=VPR, ancla=.42, margen=.1)],
        resaltes=[(t_28, t_dos - .2, corre.caja_de("28 reglas"), .45)])
P.acento(t_28, "dato")

# ------------------------------------------------------------------ 5 · dos: vectores · tres: buscar
t_vector, t_lista, t_guarda, t_lostr, t_quedan = (T("en un vector").s, T("una lista de números").s, T("que guarda de").s, T("los trozos que hablan").s,
                                                  T("quedan cerca").s)
t_tres, t_llega, t_buscan, t_solo, t_entran, t_p1 = (T("tres cuando llega").s, T("cuando llega una pregunta").s, T("se buscan los").s, T("y solo esos").s + .26,
                                                     T("entran al contexto").s, T("primera prueba").s)
f_tr, _ = cod.busca("def trae(consulta):")
f_ha, c_ha = cod.busca("hallados = indice.similarity_search(consulta, k=2)")
f_re, c_re = cod.busca('return "\\n".join(d.page_content for d in hallados)')
t_tec = t_tres - 1.0                                               # la segunda orden se teclea en la pausa, antes de «Tres»
P.plano(t_dos, t_p1, cod, vp=VPR,
        tmap=[(t_dos, f1 + .5), (t_tec - .05, a2 - .05), (t_tec, a2), (t_tec + .85, e2), (t_tec + .93, f2)],
        teclas=cod.teclas("ver lecciones/19_rag.py 23 40"), etiqueta=ARCH,
        cam=[cv(f_c2, f_ve + 1, 3, 47, vp=VPR), cv(f_c2, f_ve + 1, 4, 45, t=t_dos + .4, dur=2.6, vp=VPR),      # «# 2 · guardar cada trozo con su vector»
             cv(f_c2, f_ve + 1, c_c2 + 17, 62, t=t_guarda - .6, dur=.8, vp=VPR),                              # «…(su «significado»)»
             cv(f_in, f_in, 3, 43, t=t_lostr - .4, dur=.9, vp=VPR), cv(f_in, f_in, 24, 63, t=t_quedan - .45, dur=.8, vp=VPR),
             cv(f_in + 1, f_in + 1, 0, 40, t=t_tec - .2, dur=.8, vp=VPR, margen=.05),                         # la orden que se teclea
             cv(f_tr, f_tr + 1, 3, 43, t=t_tres + .05, dur=.8, vp=VPR),
             cv(f_ha, f_ha, c_ha + 10, c_ha + 51, t=t_buscan - .4, dur=.8, vp=VPR),                           # «indice.similarity_search(consulta, k=2)»
             cv(f_ha - 1, f_re, c_ha + 9, c_ha + 51, t=t_entran - .1, dur=2.2, vp=VPR, margen=.07)],
        resaltes=[(t_dos + .1, t_vector - .1, cod.caja_de("# 2 · guardar cada trozo con su vector"), .4),
                  (t_vector, t_guarda - .5, cod.caja(f_ve, 5, f_ve + 1, 45), .4),
                  (t_guarda, t_lostr - .5, cod.caja_de("(su «significado»)"), .45),
                  (t_lostr, t_quedan - .05, cod.caja_de("indice = InMemoryVectorStore"), .4),
                  (t_quedan, t_tec - .1, cod.caja_de("from_texts(reglas, vectores)"), .45),
                  (t_llega, t_buscan - .15, cod.caja_de("consulta"), .45),
                  (t_buscan, t_solo - .25, cod.caja_de("indice.similarity_search(consulta, k=2)"), .45),
                  (t_solo - .2, t_entran - .05, cod.caja_de("k=2"), .5),
                  (t_entran, t_p1 - .2, cod.caja_de("d.page_content for d in hallados"), .45)])
# El riel entra con «Son tres pasos» y dice en cuál va. Se rotula como dibujo mientras la voz lo presenta; después, la etiqueta
# vuelve a decir de dónde sale lo que hay en la ventana (dos capas iguales encimadas: la primera lleva la etiqueta, la segunda no).
PARADAS = [[round(t_uno + .3, 3), "partir"], [round(t_dos + .2, 3), "vectores"], [round(t_tres + .2, 3), "buscar"]]
P.grafico(t_son - .35, t_uno + .6, "riel", etiqueta="dibujo · los tres pasos", y=1400, tam=40, x0=150, x1=862, paradas=PARADAS)
P.grafico(t_uno - .5, t_p1, "riel", y=1400, tam=40, x0=150, x1=862, paradas=PARADAS, sello=round(T("al contexto").s + .15, 3))
P.rotulo(t_rag, t_son - .25, "RAG: que busque antes de contestar.", "RAG", chico=True)
P.rotulo(t_28 - .1, t_dos - .25, "Aquí, 28 reglas.", "28 reglas")
P.rotulo(t_lista, t_lostr - .25, "Un vector: una lista de números.", "una lista de números", chico=True)
P.rotulo(t_lostr + .3, t_tec - .1, "Lo parecido queda cerca.", "cerca")
P.rotulo(t_solo, t_p1 - .25, "Solo esos entran al contexto.", "Solo esos")

# ------------------------------------------------------------------ 6 · primera prueba: busca con una palabra, y otra vez mal
t_cbusca, t_contesta, t_930, t_mal, t_ahora, t_regla = (T("capi busca").s, T("contesta que a las").s, T("nueve y media").s, T("otra vez mal").s,
                                                        T("y ahora con una").s, T("una regla en la mano").s)
t_que, t_busco, t_sola, t_llego, t_ladel, t_nola, t_cont2, t_traj, t_ese = (T("qué pasó").s, T("buscó con una").s, T("una sola palabra").s, T("y le llegó").s,
                                                                            T("la regla del estacionamiento").s, T("no la del cierre").s,
                                                                            T("contestó con lo").s, T("le trajeron").s, T("ese es el punto").s)
t_est = T("estacionamiento", desde=T("sola palabra").i).s
tmap = [(t_p1, ap("BUSCANDO CON UNA PALABRA") + .01)]
for tv, tc in [(t_cbusca + .2, ap("  pide   →")), (t_cbusca + .8, ap("  recibe ←")), (t_cbusca + 1.0, ap("  [leyó")), (t_contesta, ap("Tenemos hasta"))]:
    tmap += esc(tv, tc)
c_30a = corre.busca("30 minutos más.")                             # en la regla que le llegó…
c_30b = corre.busca("30 minutos más.", desde=f_a2)                 # …y en lo que contestó
assert "'tema': 'estacionamiento'" in corre._pantalla()[f_p2], "buscó con una sola palabra"
P.plano(t_p1, t_ese, corre, tmap=tmap, etiqueta=CORRE,
        cam=[vis(f_h2, f_h2, 0, 30, ancla=.36, margen=.08), vis(f_h2, f_p2 + 2, 0, 40, t=t_cbusca - .25, dur=.8, ancla=.42),
             vis(f_a2, f_a2, 0, 37, t=t_contesta - .4, dur=.8), vis(f_a2, f_a2, c_930 - 14, c_930 + 17, t=t_930 + .5, dur=1.6, margen=.08),
             vis(f_r2, f_r2 + 1, 0, 46, t=t_ahora - .3, dur=.9),                                       # la regla que tiene en la mano
             vis(f_p2, f_p2, 2, 39, t=t_que - .2, dur=1.4, margen=.05),                                # ¿qué pasó?: lo que pidió
             vis(f_r2, f_r2 + 1, c_24 - 2, 54, t=t_llego - .3, dur=.9), vis(f_r2, f_5 + 1, 0, 47, t=t_nola - .2, dur=1.4),
             vis(f_r2 + 1, f_a2 + 2, 0, 38, t=t_cont2 - .35, dur=.9)],
        resaltes=[(t_p1 + .1, t_cbusca, corre.caja_de("BUSCANDO CON UNA PALABRA"), .3),
                  (t_cbusca + .25, t_contesta - .3, corre.renglon("pide   → {'tema'", c0=2), .35),
                  (t_930, t_ahora - .35, corre.caja_de("9:30"), .5),
                  (t_regla, t_que - .3, corre.caja_de("recibe ← 24. El estacionamiento es gratuito"), .35),
                  (t_sola, t_est - .1, corre.caja_de("{'tema': 'estacionamiento'}"), .4), (t_est, t_llego - .3, corre.caja_de("'estacionamiento'"), .5),
                  (t_ladel, t_cont2 - .3, corre.caja_de("24. El estacionamiento es gratuito"), .45),      # esa, y no la del cierre
                  (t_cont2 + .1, t_ese - .2, corre.caja(c_30a[0], c_30a[1], c_30a[0], c_30a[1] + 15), .18),
                  (t_traj, t_ese - .2, corre.caja(c_30b[0], c_30b[1], c_30b[0], c_30b[1] + 15), .18)])
P.rotulo(t_p1, t_contesta - .3, "Primera prueba.", "Primera")
P.rotulo(t_mal, t_ahora - .25, "Otra vez mal.", "mal")
P.rotulo(t_ahora + .2, t_que - .25, "Y con una regla en la mano.", "una regla")
P.rotulo(t_sola, t_llego - .25, "Buscó con una sola palabra.", "una sola palabra")
P.rotulo(t_nola, t_cont2 - .25, "No le llegó la regla del cierre.", "la regla del cierre", chico=True)
P.rotulo(t_cont2, t_ese - .25, "Contestó con lo que le trajeron.", "lo que le trajeron", chico=True)
P.acento(t_mal, "rechazo")

# ------------------------------------------------------------------ 7 · el punto débil, y la herramienta mejor descrita
t_elmod, t_p2, t_herr, t_mejor, t_pasale, t_compl, t_ahsi = (T("el modelo le cree").s, T("segunda prueba").s, T("con la herramienta").s,
                                                             T("mejor descrita").s, T("pásale la pregunta").s, T("pregunta completa").s, T("ahora sí llega").s)
f_c3, c_c3 = cod.busca("de cómo se busque depende lo que llega")
f_b1, c_b1 = cod.busca("def busca(tema: str) -> str:")
f_b2, c_b2 = cod.busca("def busca_bien(pregunta: str) -> str:")
f_pa, c_pa = cod.busca("Pásale la")
f_pc, c_pc = cod.busca("pregunta completa, con las palabras de la persona.")
assert f_pc == f_pa + 1, "la descripción ocupa dos renglones"
P.plano(t_ese, t_ahsi, cod, tmap=[(t_ese, f2)], etiqueta=ARCH,
        cam=[cv(f_b1 - 1, f_b1 + 2, 4, 48), cv(f_b1, f_b1 + 1, 5, 47, t=t_ese + .2, dur=1.3),            # la herramienta de la primera prueba
             cv(f_c3, f_c3, c_c3 - 1, c_c3 + 39, t=t_elmod - .5, dur=.9, margen=.05),                    # «de cómo se busque depende lo que llega»
             cv(f_b2 - 1, f_b2 + 3, 3, 47, t=t_p2 - .4, dur=.9), cv(f_b2, f_b2, 3, 43, t=t_herr - .1, dur=1.0),
             cv(f_pa, f_pc, c_pa - 27, c_pa + 13, t=t_mejor + .2, dur=1.0), cv(f_pa, f_pc, 5, 45, t=t_compl - .35, dur=.7),
             cv(f_pa, f_pc, 22, 62, t=t_compl + .55, dur=1.0)],
        resaltes=[(t_ese + .15, t_elmod - .5, cod.caja_de("busca(tema: str)"), .4),
                  (t_elmod, t_p2 - .45, cod.caja_de("de cómo se busque depende lo que llega"), .45),
                  (t_herr, t_mejor + .25, cod.caja_de("busca_bien(pregunta: str)"), .45),
                  (t_pasale, t_compl - .05, cod.caja_de("Pásale la"), .5),
                  (t_compl, t_compl + .7, cod.caja_de("pregunta completa,"), .5),
                  (t_compl + .75, t_ahsi - .2, cod.caja_de("con las palabras de la persona."), .45)])
P.rotulo(t_elmod, t_p2 - .25, "El modelo le cree al buscador.", "le cree")
P.rotulo(t_p2, t_pasale - .25, "Segunda prueba.", "Segunda")
P.rotulo(t_pasale, t_ahsi - .25, "Pásale la pregunta completa.", "la pregunta completa")

# ------------------------------------------------------------------ 8 · ahora sí: la regla 26, y cuánto leyó
t_llega2, t_26, t_puerta, t_alas2, t_1015, t_leyo, t_185, t_casi, t_ragno, t_esdar = (T("llega la regla veintiséis").s, T("regla veintiséis").s, T("la puerta cierra").s,
                                                                                      T("a las diez y cuarto").s, T("diez y cuarto").s, T("leyó ciento").s,
                                                                                      T("ciento ochenta").s, T("de casi tres mil").s, T("rag no es darle").s,
                                                                                      T("es darle un buscador").s)
tmap = [(t_ahsi, ap("  pide   →", 1) + .01)]
for tv, tc in [(t_llega2, ap("  recibe ←", 1)), (t_alas2 - .3, ap("  [leyó", 1)), (t_alas2 - .2, ap("A las 10:15"))]:
    tmap += esc(tv, tc)
assert "22:15" in corre._pantalla()[f_r3] and "10:15" in corre._pantalla()[f_a3], "«a las diez y cuarto»: la regla dice 22:15 y Capi contesta 10:15"
assert corre._pantalla()[f_l3].strip() == "[leyó 185 de 2938 caracteres]", "la voz dice «ciento ochenta y cinco, de casi tres mil»"
P.plano(t_ahsi, t_esdar, corre, tmap=tmap, etiqueta="terminal · la misma corrida, tercer intento",
        cam=[vis(f_h3, f_p3 + 1, 0, 48, ancla=.4), vis(f_r3, f_r3, c_26 - 3, c_26 + 36, t=t_llega2 - .3, dur=.7, ancla=.45, margen=.05),
             vis(f_l3, f_a3, 0, 37, t=t_alas2 + .05, dur=.55), vis(f_l3, f_l3, 0, 32, t=t_leyo - .4, dur=.8, margen=.07),          # la respuesta: «A las 10:15…»
             vis(f_l3, f_l3, 2, 31, t=t_185 + .6, dur=2.4, margen=.12), vis(f_l3 - 1, f_l3 + 1, 0, 34, t=t_ragno - .2, dur=2.4)],
        resaltes=[(t_26, t_puerta - .1, corre.caja_de("26."), .4),
                  (t_puerta, t_alas2 + .2, corre.caja_de("La puerta se cierra a las 22:15."), .45),
                  (t_1015 + .05, t_leyo - .35, corre.caja_de("10:15"), .5),
                  (t_185, t_casi - .1, corre.caja_de("185", desde=f_l3), .5), (t_casi, t_ragno - .2, corre.caja_de("2938", desde=f_l3), .5),
                  (t_ragno + .2, t_esdar - .2, corre.caja_de("[leyó 185 de 2938 caracteres]"), .4)])      # no es más memoria: leyó eso
P.rotulo(t_26, t_leyo - .3, "Ahora sí: la regla 26.", "la regla 26")
P.rotulo(t_185, t_ragno - .25, "Leyó 185 de 2938 caracteres.", "185")
P.rotulo(t_ragno + .15, t_esdar - .25, "No es darle más memoria.", "más memoria")
P.acento(t_1015, "ok")
P.acento(t_185, "dato")

# ------------------------------------------------------------------ 9 · el final: lo que buscó, y lo que por eso encontró
t_yun, t_tan = T("y un agente contesta").s, T("tan bien como").s
P.plano(t_esdar, P.dur, corre, tmap=[(t_esdar, FC)], etiqueta=CORRE,
        cam=[vis(f_p3, f_p3 + 1, 0, 48), vis(f_p3, f_r3, 0, 47, t=t_esdar + .2, dur=1.4),
             vis(f_r3, f_r3, c_26 - 3, c_26 + 36, t=t_yun - .1, dur=.9, margen=.05),
             vis(f_r3, f_r3, c_26 - 1, c_26 + 36, t=t_tan + .3, dur=2.4, margen=.12)],
        resaltes=[(t_esdar + .1, t_yun - .15, corre.caja(f_p3, 2, f_p3 + 1, 48), .35),
                  (t_tan - .3, P.dur - .9, corre.caja_de("26. La puerta se cierra a las 22:15."), .45)])
P.rotulo(t_esdar, t_yun - .25, "Es darle un buscador.", "un buscador")
P.rotulo(t_yun + .2, P.dur - 1.2, "Contesta tan bien como busca.", "como busca")
P.guarda()
