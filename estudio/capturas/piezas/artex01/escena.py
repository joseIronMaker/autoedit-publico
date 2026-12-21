"""artex01 · Angel ARTEX: ¿le darías una terminal a una IA? Cómo se le puede dar, con candados.

TERCERA VERSIÓN (14-dic-2026). José: «si ya está, entonces rehaz el video de Angel ARTEX», después de fijar las dos reglas
nuevas del canal: el guion es para el que ve (`guion.txt` sale de `guion_amigo.txt`) y el listón de animación (acabado de
luz, `.claude/skills/animar-con-codigo/acabado-luz.md`). La segunda versión está completa en `_v2/`.

Qué cambia frente a la segunda:
  · Un solo mundo que la cámara recorre (el modelo → la regla → la terminal en su caja → el objetivo), dibujado con
    `src/luz.tsx`. Ya no hay cuatro tramos de dibujo separados por cortes a pantalla completa de captura.
  · Las capturas siguen siendo la prueba y entran DE CERCA: el grafo y el informe en una ficha grande con la cámara saltando
    de nodo en nodo; cada candado, con su renglón real en una tira al pie mientras arriba se ve el mecanismo.
  · El guion acaba en algo del que ve: tres preguntas para su propio agente.

Este archivo no dibuja: pone NOMBRE a los instantes de la voz (`tiempos.json`, ya con pausas) y deja
  · `remotion/src/pordentro/artex01/marcas.json`   lo lee la animación (`Pieza.tsx`)
  · `eventos.json`                                 lo lee `partitura.py`: cada sonido cae donde cae su dibujo
  · `remotion/src/pordentro/artex01/planos.json`   solo para que `publico_minimo.sh` enlace la carpeta de capturas

Datos: grafo, informe, reglas y panel son de la instancia real (tarea #18 contra un laboratorio vulnerable a propósito).
Recortes en `remotion/public/pordentro/artex01/luz/` (origen en px de la captura completa, para rehacerlos con ffmpeg crop):
  grafo.png   web/grafo18.png        2360x940  desde (520, 560)
  informe.png web/informe31.png      2260x640  desde (600, 330)   termina antes de los pasos (sus etiquetas salieron en chino)
  reglas.png  web/sys_intercept.png  2260x1650 desde (600, 150)
  panel.png   web/sys_settings.png   1780x540  desde (1150, 832)  empieza DEBAJO de Hard Scope, que aquí está apagado
En las tiras de los candados la tabla se enseña con un corte marcado («⋯») entre la columna del nombre y la de la política:
en 1080 px de ancho no caben las dos legibles. El renglón de Spotlighting se parte en dos líneas por el mismo motivo.

    PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/artex01/partitura.py --tiempos
    PATH=.venv/bin:$PATH .venv/bin/python estudio/capturas/piezas/artex01/escena.py
"""
import json
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[2]))
from kit_sonido import Tiempos  # noqa: E402

SRC = AQUI.parents[1].parent / "remotion" / "src" / "pordentro" / "artex01"
tiempos = json.loads((AQUI / "tiempos.json").read_text(encoding="utf-8"))
T = Tiempos(tiempos["palabras"])
s = lambda f, d=0.0: round(T(f).s + d, 3)
e = lambda f, d=0.0: round(T(f).e + d, 3)

M = {
    # ---- 1 · la pregunta y el peligro
    "term": s("una terminal y"), "atacar": s("atacar tus sistemas"), "sola": s("sistemas sola", .4), "dudaste": s("Si dudaste"),
    "bien": s("haces bien"), "conTerm": s("con una terminal puede"), "borrar": s("borrar lo que"), "noDebe": s("no debe"),
    "mira": s("Mira cómo se"), "candados": s("con candados"),
    # ---- 2 · qué es y cómo trabaja
    "esto": s("Esto es Angel"), "artex": s("Angel ARTEX"), "pentester": s("un pentester autónomo"), "busca": s("busca fallas"),
    "atacante": s("un atacante"), "arreglen": s("para que se arreglen"), "antes": e("se arreglen antes"),
    "noRepite": s("No repite"), "lista": s("una lista de"), "conocidas": s("fallas conocidas", .3),
    "lee": s("Lee el objetivo"), "propone": s("propone una hipótesis"), "hipotesis": s("hipótesis de ataque"),
    "prueba": s("la prueba y"), "escribe": s("escribe cada paso"), "razon": s("su razonamiento"), "grafo": s("un grafo"),
    # ---- 3 · la prueba: el grafo y el informe reales
    "leDi": s("Le di una"), "tienda": s("tienda de prueba"), "vulnerable": s("vulnerable a propósito"),
    "solo": s("Solo encontró"), "dosFallas": s("dos fallas"), "sqli": s("una inyección SQL"), "idor": s("un acceso sin"),
    "recibos": s("los recibos"), "noAdivino": s("No las adivinó"), "probo": s("las probó"),
    "severidad": s("Severidad crítica"), "cwe": s("CWE ochenta"), "pasos": s("con los pasos"), "reproducirla": e("para reproducirla"),
    # ---- 4 · los candados
    "ahora": s("Ahora los candados"), "teSirven": s("Te sirven"), "cualquier": s("cualquier agente"),
    "uno": s("Uno Antes"), "antesCmd": s("Antes de cada comando"), "regla": s("una regla decide"), "borrar2": s("borrar o destruir"),
    "prohibido": s("prohibido Dos"), "dos": s("Dos Salirse"), "salirse": s("Salirse del objetivo"), "pide": s("pide permiso a un"),
    "humano": s("un humano", .1), "tres": s("Tres Cada"), "cada": s("Cada prueba corre"), "caja": s("una caja"),
    "destruye": s("se destruye"), "terminar": e("al terminar"), "unoMas": s("Y uno más"), "loQueLee": s("lo que lee"),
    "marcado": s("marcado como datos"), "datos": s("datos para"), "obedecer": s("para no obedecer"), "escondidas": s("instrucciones escondidas", .5),
    # ---- 5 · lo que se lleva el que ve
    "noHizo": s("No hizo falta"), "listo": s("más listo"), "hizo": s("Hizo falta hacerlo disciplinado"), "disciplinado": s("disciplinado"),
    "antesSoltar": s("Antes de soltar"), "tuAgente": s("tu agente"), "tresPreg": s("tres preguntas"),
    "q1": s("qué tiene prohibido"), "q2": s("a quién le"), "q3": s("y dónde corre"), "corre": e("dónde corre"),
    "fin": tiempos["dur"],
}
orden = list(M.values())
assert orden == sorted(orden), [k for k, (a, b) in zip(M, zip(orden, orden[1:])) if a > b]
assert M["prohibido"] < M["dos"] and M["q1"] > M["tresPreg"]
r = lambda x: round(x, 3)

SRC.mkdir(parents=True, exist_ok=True)
(SRC / "marcas.json").write_text(json.dumps(M, ensure_ascii=False, indent=0), encoding="utf-8")
(SRC / "planos.json").write_text(json.dumps({"dur": M["fin"], "planos": [{"src": "pordentro/artex01/luz/grafo.png"}]}), encoding="utf-8")

# ------------------------------------------------------------------ el sonido, en los mismos instantes que el dibujo
EVENTOS = {
    # la terminal teclea
    "maquina": [[r(M["atacar"] - .3), r(M["atacar"] + .45)], [r(M["borrar"] - .2), r(M["borrar"] + .25)],
                [r(M["busca"] + .1), r(M["busca"] + .7)], [r(M["prueba"] + .5), r(M["prueba"] + 1.15)],
                [r(M["cada"] + .1), r(M["cada"] + .8)]],
    # algo cae en su sitio: la lista que palomea, los nodos del grafo, las píldoras que llegan a la regla
    "tarjetas": [r(M["lista"] + i * .2) for i in range(4)] + [r(M["escribe"] + .3 + i * .27) for i in range(7)]
                + [r(M["antesCmd"] + .5), r(M["regla"] + .6), r(M["salirse"] + .5), r(M["propone"] + .25)],
    # la cámara viaja, una ficha entra o sale
    "vuelos": [r(M["atacar"] - .15), r(M["mira"] - .05), r(M["lee"] - .1), r(M["escribe"] - .1), r(M["leDi"] - .2),
               r(M["severidad"] - .3), r(M["ahora"] - .3), r(M["tres"] - .15), r(M["unoMas"] - .1), r(M["hizo"])],
    # un candado se cierra, un veredicto cae
    "sellos": [r(M["candados"] + .1), r(M["candados"] + .32), r(M["candados"] + .54), r(M["candados"] + .76),
               r(M["salirse"] + .75), r(M["tres"] + .25), r(M["q1"]), r(M["q2"]), r(M["q3"])],
    "burbujas": [r(M["pide"] + .55)],
    # el foco salta dentro de una captura
    "resaltes": [r(M["tienda"]), r(M["sqli"]), r(M["idor"]), r(M["probo"] + .1), r(M["cwe"]), r(M["pasos"] + .2),
                 r(M["pide"] + .2), r(M["caja"] + .45), r(M["marcado"] + .45)],
    "acentos": [[r(M["noDebe"] + .1), "rechazo"], [r(M["arreglen"] + .55), "ok"], [r(M["dosFallas"] + .35), "dato"],
                [r(M["severidad"] + .3), "dato"], [r(M["prohibido"] + .05), "rechazo"], [r(M["destruye"] + .3), "fusion"],
                [r(M["datos"] + .35), "ok"], [r(M["disciplinado"] + .5), "ok"]],
}
(AQUI / "eventos.json").write_text(json.dumps(EVENTOS, ensure_ascii=False), encoding="utf-8")
print(f"{len(M)} marcas · dura {M['fin']:.2f} s · eventos: " + ", ".join(f"{k} {len(v)}" for k, v in EVENTOS.items()))
for k in ("mira", "esto", "noRepite", "leDi", "severidad", "ahora", "uno", "dos", "tres", "unoMas", "noHizo", "antesSoltar"):
    print(f"  {M[k]:6.2f}  {k}")
