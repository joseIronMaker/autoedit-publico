"""Sonido de un capítulo de «La fábrica por dentro»: voz con pausas, teclado y cortes desde los mismos tiempos que la imagen.

Cada capítulo tiene un `partitura.py` de tres renglones:

    from sonido_serie import capitulo
    capitulo(AQUI, "p01_peticion", PAUSAS, musica_desde=8.0)

`--tiempos` solo deja `tiempos.json` (la voz ya con pausas) e imprime cuándo empieza cada renglón del guion; con eso se
escribe `escena.py`. Sin argumentos lee `eventos.json` (lo deja `escena.py`) y hace la mezcla completa: cada tecla de la
terminal suena en el instante en que aparece su letra, porque el tiempo sale de la grabación real de la sesión.
"""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from kit_sonido import *  # noqa: E402,F401


def _fade(x, a=.004, b=.03):
    x = x.copy(); na, nb = int(a * SR), int(b * SR)
    if na: x[:na] *= np.linspace(0, 1, na)
    if nb: x[-nb:] *= np.linspace(1, 0, nb)
    return x


def tecla(r):
    """Una tecla: solo el clic, cada una un poco distinta. Sin cuerpo grave: quince teclas por segundo con un tono de
    150-210 Hz debajo de la voz se oían como «voz grave distorsionada» (tres escuchas de p06, 28-nov-2026)."""
    f = r.uniform(1900, 2800)
    t = np.arange(int(.04 * SR)) / SR
    return _fade(banda(ruido(len(t)), f, f * 3.0) * np.exp(-t * 300) * .9, .001, .01)


def fuera_de_palabra(t, palabras, aire=.06):
    """Un acento tonal encima de una palabra se oye como si la voz se rompiera (el «ok» de p06 caía sobre «Fable»).
    Si t cae dentro de una palabra, se corre al hueco más cercano: después de ella si hay silencio, o antes."""
    for i, w in enumerate(palabras):
        if w["s"] - .03 <= t <= w["e"] + .03:
            sig = palabras[i + 1]["s"] if i + 1 < len(palabras) else w["e"] + 9
            ant = palabras[i - 1]["e"] if i else w["s"] - 9
            if sig - w["e"] >= .2:
                return w["e"] + aire, 1.0
            if w["s"] - ant >= .2:
                return w["s"] - .14, 1.0
            return t, .45                                          # no hay hueco cerca: se queda, pero a menos de la mitad
    return t, 1.0


def capitulo(aqui, ident, pausas, musica_desde=0.0, cola=2.2, nivel_musica=-26.0):
    aqui = Path(aqui)
    m = Mezcla(ident, pausas=pausas, cola=cola, ruta=aqui).exporta_blender()
    if "--tiempos" in sys.argv:
        print("DUR", round(m.dur, 2))
        for l in (aqui / "guion.txt").read_text(encoding="utf-8").splitlines():
            w = l.split()
            if w:
                print(f"{m.T(' '.join(w[:3])).s:6.2f}  {l[:92]}")
        return m
    ev = json.loads((aqui / "eventos.json").read_text(encoding="utf-8"))
    r = np.random.default_rng(len(ident) * 7919)
    # Una orden larga se ve teclear en menos de un segundo: con una tecla por letra sonaba «a ametralladora de plástico»
    # (crítica de Argon a p07). Como mucho una tecla cada 75 ms, y más bajas.
    ultima = -1.0
    for t in sorted(ev.get("teclas", [])):
        if t - ultima < .075:
            continue
        ultima = t
        m.pon(t, tecla(r), r.uniform(.07, .11), r.uniform(-.25, .25))
    for t, tipo in ev.get("acentos", []):
        t, g = fuera_de_palabra(t, m.W)
        if tipo == "rechazo":                                      # algo se niega o regresa: golpe grave y un tono que cae
            m.pon(t - .03, golpe(64, 30, .7, .18), .5 * g)
            m.pon(t, _fade(trazo(.38, 420, 170) * .6, .01, .12), .3 * g)
        elif tipo == "ok":                                         # algo se aprueba: dos notas claras, cortas
            m.pon(t, campana((880.0, 1318.5), .9, (1, .45)), .13 * g)
        elif tipo == "fusion":                                     # el cambio entra: peso y una nota que se queda
            m.pon(t - .03, golpe(72, 36, .8, .2), .5 * g)
            m.pon(t + .04, campana((523.3, 784.0, 1046.5), 1.5, (1, .5, .25)), .12 * g)
        elif tipo == "dato":                                       # una cifra: un toque seco
            m.pon(t, toc(620), .2 * g)
            m.pon(t + .07, toc(930), .14 * g)
    cortes = [t for t in ev.get("cortes", []) if t > .4]
    for t in cortes:                                              # el golpe va antes del corte y bajo: no pisa la palabra
        m.pon(t - .16, soplo(.34, 500, 4200, .75), .13)
        m.pon(t - .02, golpe(92, 52, .22, .25), .2)
    for t in ev.get("resaltes", []):
        m.pon(t, toc(760), .11)
        m.pon(t + .05, tic(.02, 3000, 8000), .1)
    for t in ev.get("rotulos", []):
        m.pon(t - .05, golpe(70, 40, .5, .1), .24)
    for t in ev.get("fichas", []):                                # un dibujo: la ficha sale (roce de papel) y llega (toque)
        m.pon(t, soplo(.3, 900, 5200, .7), .1)
        m.pon(t + .72, toc(500), .15)
    for t in ev.get("tarjetas", []):                              # una tarjeta cae en la pila
        m.pon(t, tic(.025, 2400, 6500), .13)
        m.pon(t + .03, toc(410), .11)
    # Las escenas animadas (curso de agentes, segunda versión): la máquina de escribir, los sellos, el papel y el teléfono.
    for a_, b_ in ev.get("maquina", []):                          # la máquina teclea: golpes de tipo, más graves que una tecla
        t = a_
        while t < b_:
            m.pon(t, toc(r.uniform(260, 380)), r.uniform(.07, .1), r.uniform(-.2, .2))
            m.pon(t + .004, tecla(r), r.uniform(.05, .08))
            t += r.uniform(.085, .14)
    for t in ev.get("sellos", []):                                # un sello de goma cae sobre el papel
        m.pon(t - .02, golpe(66, 38, .45, .14), .32)
        m.pon(t, tic(.03, 1800, 5000), .12)
    for t in ev.get("vuelos", []):                                # el papel viaja de un lado a otro
        m.pon(t, soplo(.5, 700, 4800, .7), .09)
    for t in ev.get("burbujas", []):                              # llega un mensaje al teléfono
        m.pon(t, toc(880), .12)
        m.pon(t + .06, toc(1320), .09)
    # La pista dura lo que dura: si el capítulo empieza muy adentro, la música se acaba antes que el video y se oye
    # como un corte (el crítico lo oyó en p03 y p04, que arrancaban en el segundo 44 y 62 de una pista de 120).
    pista = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0",
                                           str(RAIZ / "serie" / "musica" / "fabrica.mp3")]))
    if musica_desde + m.dur > pista - .5:
        raise SystemExit(f"{ident}: la música empieza en {musica_desde} s y el capítulo dura {m.dur:.1f} s, pero la pista mide {pista:.1f} s")
    m.musica([("fabrica", musica_desde, 0, m.dur, .05, 2.6)], nivel=nivel_musica)
    m.cierra()
    return m
