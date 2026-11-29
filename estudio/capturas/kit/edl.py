"""La lista de planos de un capítulo de capturas reales: qué captura se ve, qué parte y cuándo.

Cada capítulo tiene su `escena.py`, que usa esto para escribir `planos.json` (lo lee el reproductor de Remotion,
`estudio/remotion/src/pordentro/Jugador.tsx`) y `eventos.json` (lo lee `partitura.py`: las teclas y los cortes suenan
en el mismo tiempo en que se ven). Los momentos salen de la voz: `P.T("tres palabras del guion").s`.

    P = Pieza(AQUI, "p01", "1 / 7", "La petición")
    t = P.term("producto", AQUI / "cast/01_producto.cast")       # sesión real de terminal → cuadros
    P.plano(0.0, 4.0, t, tmap=[(0.0, t.m("teclea:ls")), (4.0, t.fin(0))], cam=[t.vista(0, 12)])
    P.guarda()

Coordenadas: todo en píxeles de la captura. En una terminal, `cap.caja(fila0, col0, fila1, col1)` y
`cap.busca("texto")` dan esas cajas a partir del texto real de la pantalla, sin medir a ojo.
"""
import hashlib
import json
import shutil
import subprocess
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[3]                      # autoedit-publico/
REMOTION = RAIZ / "estudio/remotion"
PUBLICO = REMOTION / "public/pordentro"
WEB = Path(__file__).resolve().parent / "web"
FFMPEG = str(RAIZ / ".venv/bin/ffmpeg")
VP = (36, 318, 940, 1128)                                       # la ventana del reproductor (x, y, ancho, alto)
sys.path.insert(0, str(RAIZ / "estudio"))


def _firma(*rutas, extra=""):
    h = hashlib.sha1(extra.encode())
    for r in rutas:
        h.update(Path(r).read_bytes())
    return h.hexdigest()[:12]


class Cap:
    """Una captura ya convertida en cuadros: terminal, página, serie de fotos o video."""

    def __init__(self, src, ancho, alto, cuadros, dur, marcas=(), celda=None, textos=None, cols=None, filas=None):
        self.src, self.ancho, self.alto, self.cuadros, self.dur = src, ancho, alto, cuadros, dur
        self.marcas, self.celda, self.textos, self.cols, self.filas = list(marcas), celda, textos, cols, filas

    # ---- tiempos de la captura
    def m(self, nombre, n=0):
        """Tiempo (de la captura) de la n-ésima marca cuyo nombre empieza con `nombre`."""
        hallados = [x["t"] for x in self.marcas if x["nombre"].startswith(nombre)]
        if n >= len(hallados):
            raise SystemExit(f"{self.src}: no hay marca {nombre!r} #{n} (hay {[x['nombre'] for x in self.marcas]})")
        return hallados[n]

    def orden(self, texto, n=0):
        """(inicio de teclear, Enter, fin) de la orden que empieza con `texto`."""
        for i, x in enumerate(self.marcas):
            if x["nombre"].startswith("teclea:" + texto):
                if n:
                    n -= 1
                    continue
                resto = self.marcas[i + 1:]
                enter = next(y["t"] for y in resto if y["nombre"] == "enter")
                fin = next((y["t"] for y in resto if y["nombre"] in ("fin", "tope")), self.dur)
                return x["t"], enter, fin
        raise SystemExit(f"{self.src}: no hay orden que empiece con {texto!r}")

    def teclas(self, texto, n=0):
        """Tiempos (de la captura) de cada tecla de esa orden: de ahí sale el sonido del teclado."""
        a, b, _ = self.orden(texto, n)
        return [t for t, _f in self.cuadros if a < t <= b]

    # ---- geometría (terminal)
    def _pantalla(self, t=None):
        if self.textos is None:
            raise SystemExit(f"{self.src}: no es una terminal")
        i = 0
        for k, (tc, _f) in enumerate(self.cuadros):
            if t is None or tc <= t + 1e-6:
                i = k
        return self.textos[i]

    def busca(self, texto, t=None, n=0, desde=0):
        """(fila, col) de la n-ésima aparición de `texto` en la pantalla del tiempo t (o la última)."""
        for f, linea in enumerate(self._pantalla(t)):
            if f < desde:
                continue
            c = linea.find(texto)
            while c >= 0:
                if n == 0:
                    return f, c
                n -= 1
                c = linea.find(texto, c + 1)
        raise SystemExit(f"{self.src}: {texto!r} no está en pantalla en t={t}:\n" + "\n".join(self._pantalla(t)))

    def caja(self, f0, c0, f1, c1):
        """Caja en píxeles de las filas f0..f1 (inclusive) y columnas c0..c1 (c1 exclusiva)."""
        w, h = self.celda["w"], self.celda["h"]
        return c0 * w, f0 * h, c1 * w, (f1 + 1) * h

    def caja_de(self, texto, t=None, n=0, hasta=None, filas=1, desde=0):
        """Caja del texto encontrado; `hasta` la alarga hasta esa columna, `filas` hacia abajo."""
        f, c = self.busca(texto, t, n, desde)
        return self.caja(f, c, f + filas - 1, hasta if hasta is not None else c + len(texto))

    def renglon(self, texto, t=None, n=0, filas=1, desde=0, c0=0, c1=None):
        """Caja de los renglones completos donde está `texto` (sin los espacios del final)."""
        f, _c = self.busca(texto, t, n, desde)
        P = self._pantalla(t)
        fin = max(len(P[k].rstrip()) for k in range(f, min(f + filas, len(P)))) if c1 is None else c1
        return self.caja(f, c0, f + filas - 1, max(fin, c0 + 1))

    def vista(self, f0=None, f1=None, c0=0, c1=None, margen=0.06, vp=VP, t=None, dur=None, caja=None, ancla=0.5, libre=False):
        """Clave de cámara que encuadra esas filas y columnas (o una `caja` en píxeles) dentro de la ventana.
        `ancla` = a qué altura de la ventana queda el centro de la caja (0 arriba, 1 abajo). La cámara no se sale por
        arriba ni por abajo de la captura (una terminal recién abierta tiene el texto arriba), salvo con `libre`."""
        if caja is None:
            caja = self.caja(f0, c0, f1, c1 if c1 is not None else self.cols) if self.celda else (0, 0, self.ancho, self.alto)
        x0, y0, x1, y1 = caja
        aw, ah = (x1 - x0) * (1 + 2 * margen), (y1 - y0) * (1 + 2 * margen)
        w = max(aw, ah * vp[2] / vp[3])
        alto_visible = w * vp[3] / vp[2]
        cy = (y0 + y1) / 2 + (0.5 - ancla) * alto_visible
        if not libre:
            pad = 0.035 * alto_visible
            if alto_visible >= self.alto + 2 * pad:
                cy = alto_visible / 2 - pad                      # cabe entera: el texto arriba, como en una ventana real
            else:
                cy = min(max(cy, alto_visible / 2 - pad), self.alto - alto_visible / 2 + pad)
        k = {"cx": round((x0 + x1) / 2, 1), "cy": round(cy, 1), "w": round(w, 1)}
        if t is not None:
            k["t"] = t
        if dur is not None:
            k["dur"] = dur
        return k

    def todo(self, vp=VP, t=None, dur=None, ancho=True):
        """Clave que muestra la captura entera (a lo ancho de la ventana, o completa si `ancho` es False)."""
        w = self.ancho if ancho else max(self.ancho, self.alto * vp[2] / vp[3])
        k = {"cx": self.ancho / 2, "cy": min(self.alto / 2, self.ancho * vp[3] / vp[2] / 2) if ancho else self.alto / 2, "w": w}
        if t is not None:
            k["t"] = t
        if dur is not None:
            k["dur"] = dur
        return k


class Pieza:
    def __init__(self, aqui, ident, cap, titulo, serie="LA FÁBRICA POR DENTRO", publico=None):
        # `publico`: otra pieza cuyos cuadros se reúsan (una variante del mismo capítulo no vuelve a pasar las capturas a cuadros).
        self.aqui, self.id, self.pid = Path(aqui), ident, publico or ident
        tj = json.loads((self.aqui / "tiempos.json").read_text(encoding="utf-8"))
        from kit_sonido import Tiempos
        self.T, self.dur = Tiempos(tj["palabras"]), tj["dur"]
        self.pub = PUBLICO / self.pid
        self.pub.mkdir(parents=True, exist_ok=True)
        self.g = {"dur": self.dur, "serie": serie, "cap": cap, "titulo": titulo, "planos": [], "rotulos": []}
        self.ev = {"teclas": [], "cortes": [], "resaltes": [], "rotulos": [], "acentos": []}

    # ---------------------------------------------------------------- capturas
    def term(self, nombre, cast, fuente=20, escala=3, interlinea=1.15, filas=None, cols=None):
        """Una sesión de terminal grabada con `graba_pty.py`, reproducida en xterm.js. Se rehace solo si cambió."""
        d = self.pub / nombre
        firma = _firma(cast, WEB / "cast_cuadros.mjs", WEB / "term.html", extra=f"{fuente}{escala}{interlinea}{filas}" + (f"c{cols}" if cols else ""))
        if not (d / "indice.json").exists() or (d / "firma").read_text() != firma:
            subprocess.run(["node", str(WEB / "cast_cuadros.mjs"), str(cast), str(d), "--fuente", str(fuente), "--escala", str(escala),
                            "--interlinea", str(interlinea)] + (["--filas", str(filas)] if filas else []) + (["--cols", str(cols)] if cols else []), check=True)
            (d / "firma").write_text(firma)
        i = json.loads((d / "indice.json").read_text(encoding="utf-8"))
        return Cap(f"pordentro/{self.pid}/{nombre}", i["ancho"], i["alto"], [(c["t"], c["archivo"]) for c in i["cuadros"]], i["dur"],
                   i["marcas"], i["celda"], [c["texto"] for c in i["cuadros"]], i["cols"], i["filas"])

    def imagen(self, nombre, ruta):
        """Una foto real (una página capturada, una imagen del repositorio)."""
        from PIL import Image
        d = self.pub / nombre
        d.mkdir(exist_ok=True)
        dest = d / ("0000" + Path(ruta).suffix.lower())
        if not dest.exists() or dest.stat().st_mtime < Path(ruta).stat().st_mtime:
            shutil.copy2(ruta, dest)
        w, h = Image.open(dest).size
        return Cap(f"pordentro/{self.pid}/{nombre}", w, h, [(0.0, dest.name)], 0.0)

    def serie(self, nombre, fotos):
        """Una serie de fotos con su hora real: [(segundos, ruta)]. Para el tablero vivo durante una corrida.
        Una página cambia de alto de una foto a otra: todas se llevan al alto mayor, rellenando con el fondo de la página."""
        from PIL import Image
        d = self.pub / nombre
        firma = hashlib.sha1("".join(f"{t:.3f}{Path(r).name}{Path(r).stat().st_size}" for t, r in fotos).encode()).hexdigest()[:12]
        if not (d / "indice.json").exists() or (d / "firma").read_text() != firma:
            shutil.rmtree(d, ignore_errors=True)
            d.mkdir(parents=True)
            alto = max(Image.open(r).size[1] for _t, r in fotos)
            cuadros, previa = [], None
            for t, ruta in fotos:
                h = hashlib.sha1(Path(ruta).read_bytes()).hexdigest()
                if h == previa:
                    continue                                       # la página no cambió: no hace falta otro cuadro
                previa = h
                im = Image.open(ruta).convert("RGB")
                lienzo = Image.new("RGB", (im.width, alto), im.getpixel((3, 3)))
                lienzo.paste(im, (0, 0))
                nom = f"{len(cuadros):04d}.png"
                lienzo.save(d / nom, optimize=False, compress_level=3)
                cuadros.append((round(t, 3), nom, str(ruta)))
            (d / "indice.json").write_text(json.dumps({"ancho": im.width, "alto": alto, "cuadros": cuadros}))
            (d / "firma").write_text(firma)
        i = json.loads((d / "indice.json").read_text())
        cap = Cap(f"pordentro/{self.pid}/{nombre}", i["ancho"], i["alto"], [(c[0], c[1]) for c in i["cuadros"]], fotos[-1][0], [])
        cap.origen = {c[1]: c[2] for c in i["cuadros"]}
        cap.dir = d
        return cap

    def video(self, nombre, ruta, fps=25, calidad=3):
        """Un video de pantalla real, pasado a cuadros para poder moverlo en el tiempo."""
        from PIL import Image
        d = self.pub / nombre
        firma = _firma(ruta, extra=str(fps))
        if not (d / "firma").exists() or (d / "firma").read_text() != firma:
            shutil.rmtree(d, ignore_errors=True)
            d.mkdir(parents=True)
            subprocess.run([FFMPEG, "-y", "-v", "error", "-i", str(ruta), "-vf", f"fps={fps}", "-q:v", str(calidad), "-start_number", "0",
                            str(d / "%04d.jpg")], check=True)
            (d / "firma").write_text(firma)
        archivos = sorted(p.name for p in d.glob("*.jpg"))
        w, h = Image.open(d / archivos[0]).size
        return Cap(f"pordentro/{self.pid}/{nombre}", w, h, [(k / fps, a) for k, a in enumerate(archivos)], len(archivos) / fps)

    # ------------------------------------------------------------------ planos
    def plano(self, t0, t1, cap, tmap=None, cam=None, resaltes=(), etiqueta=None, vp=None, fondo=None, corte="seco", teclas=(), tapas=()):
        """Del segundo t0 al t1 se ve `cap`. `tmap` = [(tiempo del video, tiempo de la captura)] (lineal entre puntos);
        `cam` = claves de cámara (la primera sin `t` vale desde t0); `resaltes` = [(ta, tb, caja)] o [(ta, tb, caja, velo)].
        `teclas` = tiempos de captura de cada tecla (cap.teclas(...)): quedan en eventos.json para el sonido."""
        tmap = [(round(a, 3), round(b, 3)) for a, b in (tmap or [(t0, 0.0)])]
        cam = [dict(c) for c in (cam or [cap.todo()])]
        cam[0].setdefault("t", t0)
        for c in cam:
            c["t"] = round(c["t"], 3)
        p = {"t0": round(t0, 3), "t1": round(t1, 3), "src": cap.src, "cuadros": cap.cuadros, "ancho": cap.ancho, "alto": cap.alto,
             "tmap": tmap, "cam": cam, "resaltes": [], "corte": corte}
        for r in resaltes:
            ta, tb, (x0, y0, x1, y1) = r[:3]
            p["resaltes"].append({"t0": round(ta, 3), "t1": round(tb, 3), "x0": x0, "y0": y0, "x1": x1, "y1": y1, **({"velo": r[3]} if len(r) > 3 else {})})
            self.ev["resaltes"].append(round(ta, 3))
        if tapas:                                                   # cajas que se cubren con el color de fondo de la captura (dato que no se enseña)
            p["tapas"] = [{"x0": x0, "y0": y0, "x1": x1, "y1": y1, "color": color} for (x0, y0, x1, y1), color in tapas]
        if etiqueta:
            p["etiqueta"] = etiqueta
        if vp:
            p["vp"] = list(vp)
        if fondo:
            p["fondo"] = fondo
        self.g["planos"].append(p)
        self.ev["cortes"].append(round(t0, 3))
        for tc in teclas:                                           # tiempo de captura → tiempo del video, con el mismo tmap
            tv = self._a_video(tmap, tc)
            if tv is not None and t0 <= tv <= t1:
                self.ev["teclas"].append(round(tv, 3))
        return p

    @staticmethod
    def _a_video(tmap, tc):
        for (a, ca), (b, cb) in zip(tmap, tmap[1:]):
            if cb > ca and ca <= tc <= cb:
                return a + (b - a) * (tc - ca) / (cb - ca)
        return None

    def rotulo(self, t0, t1, txt, acento=None, chico=False):
        self.g["rotulos"].append({"t0": round(t0, 3), "t1": round(t1, 3), "txt": txt, **({"acento": acento} if acento else {}), **({"chico": True} if chico else {})})
        self.ev["rotulos"].append(round(t0, 3))

    def grafico(self, t0, t1, tipo, etiqueta=None, **datos):
        """Una capa DIBUJADA encima de las capturas (`Graficos.tsx`): solo para lo que no se puede capturar: lo que no existe,
        una estructura o el paso del tiempo. No es captura, y si tapa la ventana su `etiqueta` lo dice en el rótulo de procedencia."""
        self.g.setdefault("graficos", []).append({"t0": round(t0, 3), "t1": round(t1, 3), "tipo": tipo, **({"etiqueta": etiqueta} if etiqueta else {}), **datos})
        # Lo que se mueve en un dibujo también suena (la crítica a la clase 1 del curso: «las tarjetas ocurren en silencio»):
        # cada ficha que viaja y cada tarjeta que cae quedan en eventos.json, y `sonido_serie` les pone su roce y su toque.
        if tipo == "ciclo":
            self.ev.setdefault("fichas", []).extend(round(p[0], 3) for p in datos.get("pasos", []))
        elif tipo == "anim":                                      # una escena animada trae sus propios sonidos, con los mismos tiempos
            for k, v in (datos.get("sonidos") or {}).items():
                self.ev.setdefault(k, []).extend(v)
        elif tipo == "pila":
            self.ev.setdefault("tarjetas", []).extend(round(x[0], 3) for x in datos.get("tarjetas", []) if x[0] >= t0)   # las que ya estaban no suenan
            self.ev.setdefault("fichas", []).extend(round(x[0], 3) for x in datos.get("envios", []))

    def acento(self, t, tipo):
        """Un sonido para un momento de la historia, en el instante en que se ve: "rechazo" (algo se niega o regresa),
        "ok" (algo se aprueba), "fusion" (el cambio entra) o "dato" (una cifra)."""
        self.ev["acentos"].append([round(t, 3), tipo])

    def guarda(self):
        self.g["planos"].sort(key=lambda p: p["t0"])
        d = REMOTION / "src/pordentro" / self.id
        d.mkdir(parents=True, exist_ok=True)
        (d / "planos.json").write_text(json.dumps(self.g, ensure_ascii=False), encoding="utf-8")
        comp = self.id.upper()
        (d / "index.ts").write_text(
            'import React from "react";\nimport { Composition, registerRoot } from "remotion";\nimport { Jugador } from "../Jugador";\n'
            'import guion from "./planos.json";\n\n'
            f'const Raiz: React.FC = () => React.createElement(Composition, {{ id: "{comp}", component: Jugador as any, width: 1080, height: 1920, fps: 30,\n'
            '  durationInFrames: Math.ceil((guion as any).dur * 30), defaultProps: { guion: guion as any } });\nregisterRoot(Raiz);\n', encoding="utf-8")
        (self.aqui / "eventos.json").write_text(json.dumps({k: sorted(v) for k, v in self.ev.items()}), encoding="utf-8")
        huecos = []
        fin = 0.0
        for p in self.g["planos"]:
            if p["t0"] > fin + 0.05:
                huecos.append((round(fin, 2), p["t0"]))
            fin = max(fin, p["t1"])
        if fin < self.dur - 0.05:
            huecos.append((round(fin, 2), self.dur))
        print(f"{self.id}: {len(self.g['planos'])} planos, {len(self.g['rotulos'])} rótulos, {self.dur:.1f} s"
              + (f" · HUECOS sin plano: {huecos}" if huecos else ""))
