"""a03 · Herramientas: el modelo no ve tu código, ve la ficha (segunda versión: la pastelería).

Se entiende solo: abre con el WhatsApp de Paty («apúntame un tres leches para 20 personas el domingo») y cierra con la
respuesta en su teléfono. Dos tramos animados (`anim/a03.ts`: la herramienta es una caja con el código adentro; el modelo solo
ve la ficha prendida al frente) y, entre los dos, la prueba: la ficha real que recibe el modelo, la misma petición con las
dos fichas, el docstring de donde sale la ficha y la corrida con el error.

Lo que pasó de verdad (cast/01_ficha.cast y cast/03_errores.cast): con la ficha vaga («Pedido.») el modelo puso «20 personas»
en `tamano` (no es un tamaño: son chico, mediano o grande); con la clara puso «mediano». Con la clara, la función devolvió
«los domingos cerramos… Propón otro día con lugar: lunes 30 nov o martes 1 dic.», y el modelo le contestó a Paty con esos
dos días, sin volver a llamar la herramienta.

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
CURSO = Path.home() / "tiktok/curso-agentes"
DIBUJO = "dibujo · con los datos de la corrida real"


def texto(cast):
    """Lo que la grabación imprimió, sin colores (como `vecast.py`)."""
    filas = [json.loads(l) for l in Path(cast).read_text(encoding="utf-8").splitlines()[1:]]
    t = "".join(f[2] for f in filas if f[1] == "o")
    return re.sub(r"\x1b\[[0-9;?]*[a-zA-Z]|\x1b\]133;A\x07", "", t).replace("\r", "").split("agentes $ exit")[0]


def por_renglones(origen, destino, marcas, hueco=.05):
    """La corrida imprime todo en el mismo milisegundo y el reproductor lo junta en un cuadro. Esta copia no cambia ni una
    letra: solo parte donde empieza cada renglón de `marcas` y separa los trozos `hueco` segundos, para que el `tmap`
    traiga cada uno cuando la voz lo nombra."""
    lineas = Path(origen).read_text(encoding="utf-8").splitlines()
    corta = re.compile("(?<=\r\n)(?=" + "|".join(re.escape(m) for m in marcas) + ")")
    sal, corr, ultimo = [lineas[0]], 0.0, -9.0
    for l in lineas[1:]:
        t, tipo, dato = json.loads(l)
        for trozo in (corta.split(dato) if tipo == "o" else [dato]):
            if tipo == "o" and len(trozo) > 2:
                corr += max(0.0, hueco - (t + corr - ultimo))
                ultimo = t + corr
            sal.append(json.dumps([round(t + corr, 4), tipo, trozo]))
    txt = "\n".join(sal) + "\n"
    if not Path(destino).exists() or Path(destino).read_text(encoding="utf-8") != txt:
        Path(destino).write_text(txt, encoding="utf-8")
    return Path(destino)


ficha_c = P.term("ficha", AQUI / "cast/01_ficha.cast", filas=54, cols=74)
cod = P.term("codigo", AQUI / "cast/02_codigo.cast", cols=66)
err = P.term("errores", por_renglones(AQUI / "cast/03_errores.cast", AQUI / "_errores_renglones.cast", ("pide    →", "recibe  ←", "Miga    :")), filas=34)

# ------------------------------------------------------------------ los textos de la animación: los de la corrida real
t1 = texto(AQUI / "cast/01_ficha.cast")
FICHA = json.loads(t1.split("LO QUE EL MODELO RECIBE DE TU HERRAMIENTA", 1)[1].split("LA MISMA PETICIÓN", 1)[0])
props = FICHA["parameters"]["properties"]


def llamada(rotulo):
    bloque = t1.split(rotulo, 1)[1].strip("\n").split("\n\n")[0]
    return [[a.strip(), b.strip()] for a, b in (l.split(":", 1) for l in bloque.splitlines() if ":" in l)]


args1, args2 = llamada("vaga  →"), llamada("clara →")
malos = [a for (a, v1), (_, v2) in zip(args1, args2) if v1 != v2]
assert malos == ["tamano"] and dict(args1)["tamano"] == "20 personas" and dict(args2)["tamano"] == "mediano", (args1, args2)
assert "chico" in props["tamano"]["description"] and "20 personas" not in props["tamano"]["description"].split(", ")
leccion = (CURSO / "lecciones/03_herramientas.py").read_text(encoding="utf-8")
assert '"""Pedido."""' in leccion and "levanta_pedido_vago(cliente: str, producto: str,\n                        tamano: str, dia: str)" in leccion
t3 = texto(AQUI / "cast/03_errores.cast")


def tras(rotulo, hasta):
    return " ".join(l.strip() for l in t3.split(rotulo, 1)[1].split(hasta, 1)[0].strip().splitlines())


error, respuesta = tras("recibe  ←", "Miga    :"), tras("Miga    :", "\x00")
pista = re.search(r"con lugar: (.+)\.$", error).group(1)
assert error.startswith("Error: los domingos cerramos") and pista == "lunes 30 nov o martes 1 dic", error
assert "lunes 30 de noviembre" in respuesta and "martes 1 de diciembre" in respuesta, respuesta
assert t3.count("pide    →") == 1, "una sola llamada: con el error, contesta sin volver a pedir"
# el código de adentro de la caja: el cuerpo real de `levanta_pedido` (sin la sangría de la función; el renglón largo, cortado)
H = (CURSO / "miga/herramientas.py").read_text(encoding="utf-8").splitlines()
i0 = next(i for i, l in enumerate(H) if l.startswith("def levanta_pedido("))
cuerpo = [l[4:] for l in H[i0:i0 + 40]]
quiero = ["try:", "    fecha = fecha_de(dia)", "    if cerrado(fecha):", '        return ("Error: los domingos cerramos: no se "',
          "    p = datos.producto(producto)", "    t = tamano_de(p, tamano)", "if lugares(fecha) <= 0:", 'datos.anota("pedidos", {']
assert all(q in cuerpo for q in quiero), [q for q in quiero if q not in cuerpo]
codigo = quiero[:3] + ['        return ("Error: los domingos…'] + quiero[4:]
TXT = {"pregunta": tras("clienta :", "pide    →"), "herramienta": FICHA["name"],
       "desc_vaga": "Pedido.", "params_vaga": [[k, v["type"]] for k, v in props.items()],          # la vaga: solo el tipo
       "desc_clara": FICHA["description"], "params_clara": [[k, v["description"]] for k, v in props.items()],
       "args1": args1, "malos1": malos, "args2": args2, "error": error, "pista": pista, "pista_resp": "lunes 30 de noviembre",
       "respuesta": respuesta, "codigo": codigo, "linea_error": 3, "dia": "DOMINGO"}
assert TXT["pregunta"] == "Soy Paty. Apúntame un tres leches para 20 personas el domingo, porfa." and TXT["pregunta"] in " ".join(t1.split())
CPS, CPS_R = 26, 62                                                # la máquina teclea a 26; la respuesta, al ritmo de la voz

# ------------------------------------------------------------------ las marcas, de la voz
s = lambda f, d=0.0: round(T(f).s + d, 3)
M = {"msg": -.12, "puntos": 2.3, "miga": s("quien contesta es"), "entra": s("una herramienta es", -1.0),
     "abre": s("esta levanta pedidos", -.2), "cierra": s("el modelo no ve"), "ficha": s("solo ve la"),
     "llama1": s("el modelo llena", 1.0), "adivino": s("adivinó nadie", -.3), "cambia": s("ahora la ficha", -.3),
     "llama2": s("misma petición ahora", -.6), "lleva": s("tu programa ejecuta"), "error": s("con un error", -.1),
     "lee": s("propón lunes", .25), "regresa": s("el error no truena"),
     "contesta": s("el modelo lo lee", .7), "sale": s("y paty recibe", .9), "fin": P.dur}


def dur_llamada(args):
    return (len(TXT["herramienta"]) + sum(len(a) + 2 + len(v) for a, v in args)) / CPS + .2 * len(args)


fin1, fin2 = M["llama1"] + dur_llamada(args1), M["llama2"] + dur_llamada(args2)
t_tam1 = M["llama1"] + (len(TXT["herramienta"]) + sum(len(a) + 2 + len(v) for a, v in args1[:2])) / CPS + .2 * 3 + 8 / CPS
assert abs(t_tam1 - s("veinte personas adivinó")) < 1.2, "«20 personas» se teclea cuando la voz lo dice"
assert fin1 < M["adivino"] and M["adivino"] + 1 < M["cambia"] and M["cambia"] + 1.4 < M["llama2"] and fin2 < M["lleva"]
assert M["lleva"] + 1.8 < M["error"] < M["lee"] < M["regresa"]
assert M["contesta"] + len(respuesta) / CPS_R + .15 < M["sale"], "la respuesta se termina de teclear antes de salir"
SON = {"maquina": [[M["llama1"], round(fin1, 3)], [M["llama2"], round(fin2, 3)]],
       "fichas": [M["abre"], M["cierra"], round(M["lleva"] + .5, 3), round(M["error"] + .2, 3)],
       "tarjetas": [round(M["ficha"] + .6, 3), round(M["cambia"] + 1.3, 3)],
       "sellos": [round(M["adivino"] + .5, 3)],
       "vuelos": [M["entra"], M["ficha"], M["cambia"], round(M["cambia"] + .5, 3), M["lleva"], M["error"]],
       "burbujas": [0.0]}
COMUN = dict(escena="a03", m=M, txt=TXT, cps_resp=CPS_R)

# ------------------------------------------------------------------ A · la caja, la ficha vaga, la clara y el error, dibujados
t_b = s("regresa al modelo", 1.35)                                 # la terminal entra en la pausa antes de «así se ve»
P.grafico(0, t_b + .35, "anim", etiqueta=DIBUJO, entra=0, sonidos=SON, **COMUN)
P.rotulo(M["miga"], M["entra"] + .6, "Contesta Miga, un agente de IA.", "agente de IA")
P.rotulo(s("una herramienta es"), M["abre"] - .1, "Herramienta: una función de tu programa.", "función", chico=True)
P.rotulo(s("el modelo no ve"), s("solo ve la", 1.6), "El modelo: la IA que lee y escribe texto.", "El modelo", chico=True)
P.rotulo(s("y de cada dato"), s("solo que es", 1.2), "«string» quiere decir texto.", "texto", chico=True)
P.rotulo(s("nadie le dijo"), M["cambia"] - .2, "«20 personas» no es un tamaño.", "no es un tamaño", chico=True)
P.rotulo(M["regresa"], t_b, "No truena: regresa como texto.", "texto", chico=True)
P.acento(M["adivino"] + .5, "rechazo")

# ------------------------------------------------------------------ B · la prueba: la ficha real
t_asi, t_nom, t_des, t_par, t_ni = s("así se ve"), s("nombre descripción y"), s("descripción y parámetros"), s("parámetros ni"), s("ni una línea")
t_misma, t_vaga, t_clara, t_sale = s("la misma petición con"), s("vaga veinte"), s("clara mediano"), s("la ficha sale")
a, e, f = ficha_c.orden("python lecciones/03_herramientas.py")
c_json = P.aparece(ficha_c, "LO QUE EL MODELO")
c_vaga, c_clara = P.aparece(ficha_c, "vaga  →"), P.aparece(ficha_c, "clara →")
fq, _ = ficha_c.busca("LO QUE EL MODELO")
fn, _ = ficha_c.busca('"name": "levanta_pedido"')
fd, _ = ficha_c.busca('"description": "Levanta')
fp, _ = ficha_c.busca('"parameters"')
fr, _ = ficha_c.busca('"required"')
fm_, _ = ficha_c.busca("LA MISMA PETICIÓN")
fv, _ = ficha_c.busca("vaga  →")
fc, _ = ficha_c.busca("clara →")
ftv, _ = ficha_c.busca("tamano: 20 personas")
ftc, _ = ficha_c.busca("tamano: mediano")
CF = 74
P.plano(t_b, t_misma, ficha_c, etiqueta="terminal · python lecciones/03_herramientas.py",
        tmap=[(t_b, a - .1), (t_b + .9, e + .05), (t_asi + .3, c_json + .1)],
        teclas=ficha_c.teclas("python lecciones/03_herramientas.py"),
        cam=[ficha_c.vista(0, 3, 0, 50, libre=True), ficha_c.vista(fq, fr, 0, CF, t=t_asi + .1, dur=1.0, margen=.04, libre=True),
             ficha_c.vista(fq, fd + 2, 0, 60, t=t_nom - .5, dur=1.0, margen=.05, libre=True),
             ficha_c.vista(fp, fr - 1, 0, CF, t=t_par - .3, dur=1.0, margen=.04, libre=True),
             ficha_c.vista(fq, fr + 6, 0, CF, t=t_ni - .1, dur=1.4, margen=.04, libre=True)],
        resaltes=[(t_nom, t_misma - .2, ficha_c.caja_de('"name": "levanta_pedido",'), .4),
                  (t_des, t_misma - .2, ficha_c.caja(fd, 1, fd, 63), .4),
                  (t_par, t_misma - .2, ficha_c.caja(fp, 1, fr - 1, 72), .4)])
P.rotulo(t_ni, t_misma - .3, "Ni una línea de código.", "Ni una línea")

P.plano(t_misma, t_sale, ficha_c, etiqueta="terminal · python lecciones/03_herramientas.py", corte="funde",
        tmap=[(t_misma, c_json + .2), (t_vaga - .3, c_vaga - .02), (t_vaga, c_vaga + .15), (t_clara - .3, c_clara - .02), (t_clara, c_clara + .2)],
        cam=[ficha_c.vista(fm_, fc + 5, 0, CF, margen=.04, libre=True), ficha_c.vista(fv, fc + 5, 0, 40, t=t_vaga - .4, dur=1.0, margen=.06, libre=True)],
        resaltes=[(t_vaga, t_sale - .2, ficha_c.caja(ftv, 0, ftv, 22), .45), (t_clara, t_sale - .2, ficha_c.caja(ftc, 0, ftc, 18), .45)])
P.rotulo(t_vaga, t_sale - .3, "Vaga: «20 personas». Clara: «mediano».", "mediano", chico=True)
P.acento(t_clara + .1, "ok")

# ------------------------------------------------------------------ el código: la ficha sale del docstring
t_com, t_con = s("del comentario que"), s("con la ficha clara")
a2, e2, f2 = cod.orden("ver lecciones/03_herramientas.py")
fdef, _ = cod.busca("def levanta_pedido(")
fdoc, _ = cod.busca('"""Levanta el pedido')
fdia, _ = cod.busca('dia: Día de la semana')
P.plano(t_sale, t_con, cod, tmap=[(t_sale, a2 - .3)], etiqueta="terminal · miga/herramientas.py",
        cam=[cod.vista(fdef, fdia, 0, 66, margen=.05, libre=True), cod.vista(fdoc, fdia, 0, 66, t=t_com - .3, dur=1.3, margen=.04, libre=True)],
        resaltes=[(t_sale + .3, t_com - .1, cod.caja(fdef, 5, fdef, 24), .5), (t_com, t_con - .2, cod.caja(fdoc, 5, fdia, 64), .5)])
P.rotulo(t_com, t_con - .3, "La ficha sale del comentario de la función.", "comentario", chico=True)

# ------------------------------------------------------------------ la corrida con el error: dice qué pasó y qué hacer
t_lleg, t_reg, t_bien, t_paso, t_hacer, t_lee = s("la llamada llega"), s("y regresa el error"), s("un error bien"), s("dice qué pasó"), s("y qué hacer"), s("el modelo lo lee")
a3, e3, f3 = err.orden("python lecciones/03_errores.py")
c_pide, c_rec, c_miga = P.aparece(err, "pide    →"), P.aparece(err, "recibe  ←"), P.aparece(err, "Miga    :")
fcl, _ = err.busca("clienta :")
fpi, _ = err.busca("pide    →")
fre, _ = err.busca("recibe  ←")
fmi, _ = err.busca("Miga    :")
CE = 54
P.plano(t_con, t_lee - .2, err, etiqueta="terminal · python lecciones/03_errores.py", corte="funde",
        tmap=[(t_con, a3 - .1), (t_con + .7, e3 + .05), (t_lleg - .3, c_pide - .02), (t_lleg, c_pide + .02),
              (t_reg - .2, c_rec - .02), (t_reg, c_rec + .02)],
        teclas=err.teclas("python lecciones/03_errores.py"),
        cam=[err.vista(0, 3, 0, 46, libre=True), err.vista(fcl, fre + 3, 0, CE, t=t_lleg - .5, dur=1.0, margen=.05, libre=True),
             err.vista(fre, fre + 2, 0, CE, t=t_paso - .4, dur=1.2, margen=.06, libre=True)],
        resaltes=[(t_lleg, t_reg - .1, err.caja(fpi, 0, fpi + 1, CE - 2), .4), (t_reg, t_paso - .1, err.caja(fre, 0, fre + 2, CE - 2), .4),
                  (t_paso, t_lee - .3, err.caja_de("los domingos cerramos: no se hornea"), .5),
                  (t_hacer, t_lee - .3, err.caja_de("Propón otro día"), .5), (t_hacer + .2, t_lee - .3, err.caja_de("con lugar: lunes 30 nov o martes 1 dic."), .5)])
P.rotulo(t_bien, t_lee - .4, "Un error bien escrito también es una instrucción.", "instrucción", chico=True)
P.acento(t_reg + .1, "rechazo")

# ------------------------------------------------------------------ C · el modelo lee el error y contesta; la respuesta llega
P.grafico(t_lee - .2, P.dur, "anim", etiqueta=DIBUJO,
          sonidos={"maquina": [[M["contesta"], round(M["contesta"] + len(respuesta) / CPS_R, 3)]], "vuelos": [M["sale"]],
                   "burbujas": [round(M["sale"] + 1.3, 3)]}, **COMUN)
P.guarda()
anim = t_b + .35 + (P.dur - t_lee + .2)
print(f"A: 0 → {t_b:.2f} · B: {t_b:.2f} → {t_lee - .2:.2f} · C: {t_lee - .2:.2f} → {P.dur:.2f} · animación {anim:.1f} s de {P.dur:.1f} ({anim / P.dur:.0%})")
print("textos:", json.dumps({k: TXT[k] for k in ("pregunta", "args1", "args2", "malos1", "error", "pista", "respuesta")}, ensure_ascii=False)[:900])
