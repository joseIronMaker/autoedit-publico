// Acabado de luz para Canvas 2D sin GPU. Es herramienta, no molde: cada pieza sigue siendo código propio.
//
// Sale de estudiar el listón que fijó José el 14-dic-2026 («la calidad que me gusta es esta»: Dot CSV, «La IA es cada
// vez más difícil de controlar») y de medir contra él nuestras piezas. Lo que nos separaba, en orden de impacto, está en
// `.claude/skills/animar-con-codigo/acabado-luz.md`. Aquí vive lo que se repite:
//   · capas con profundidad: `lejos` (desenfocada), `cuerpo` (nítido, apagado), `brillo` (emite luz), `cerca` (bokeh)
//   · brillo de verdad: lo que se dibuja en `brillo` alimenta una pirámide de reducciones que se suma encima
//     (núcleo casi blanco + halo ancho). No usa filter, drop-shadow ni shadowBlur, que en esta máquina tiran tiles.
//   · periferia fuera de foco, viñeta y grano
//   · cámara 2.5D que nunca está quieta, con paralaje entre capas
//   · rutas con codos redondos que se dibujan solas y llevan pulsos; paneles y píldoras que se atenúan si no toca mirarlos
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont as cargaSans } from "@remotion/google-fonts/Inter";
import { loadFont as cargaSerif } from "@remotion/google-fonts/InstrumentSerif";
import { loadFont as cargaMono } from "@remotion/google-fonts/JetBrainsMono";
import { azar, clamp, ease, lerp, prog, smooth, texto } from "./kit";

const { fontFamily: SANS, waitUntilDone: listoS } = cargaSans("normal", { subsets: ["latin"], weights: ["400", "500", "600", "700"] });
const { fontFamily: SERIF, waitUntilDone: listoA } = cargaSerif("normal", { subsets: ["latin"] });
const { waitUntilDone: listoB } = cargaSerif("italic", { subsets: ["latin"] });
const { fontFamily: MONO, waitUntilDone: listoC } = cargaMono("normal", { subsets: ["latin"], weights: ["400", "500"] });

export const W = 1080, H = 1920;
export type C2 = CanvasRenderingContext2D;
export const sans = (px: number, peso = 500) => `${peso} ${px}px "${SANS}"`;
export const serif = (px: number, it = false) => `${it ? "italic " : ""}${px}px "${SERIF}"`;
export const mono = (px: number, peso = 400) => `${peso} ${px}px "${MONO}"`;

// El color significa algo y lo significa todo el video. Cada serie fija su código; este es el de partida.
export const CIAN = "#5BD8EC", AMBAR = "#FFA94D", MENTA = "#55E3A6", CORAL = "#FF5D6C", HUESO = "#EDE7DA", NIEBLA = "#8FA0B8";

const hex = (h: string) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
export const rgba = (h: string, a: number) => { const [r, g, b] = hex(h); return `rgba(${r},${g},${b},${clamp(a)})`; };
/** Mezcla dos colores (k=0 es `a`) y le pone alfa. */
export const tinta = (a: string, b: string, k: number, alfa = 1) => {
  const A = hex(a), B = hex(b);
  return `rgba(${A.map((v, i) => Math.round(lerp(v, B[i], k))).join(",")},${clamp(alfa)})`;
};
/** Arranca rápido y frena largo: la curva de casi todo lo que entra. */
export const sale = (x: number) => 1 - (1 - clamp(x)) ** 4;
/** Ventana: sube en [a, a+da], se mantiene y baja en [b, b+db]. */
export const ventana = (t: number, a: number, b: number, da = .35, db = .5) => smooth(prog(t, a, a + da)) * (1 - smooth(prog(t, b, b + db)));

const lienzo = (w: number, h: number) => { const cv = document.createElement("canvas"); cv.width = w; cv.height = h; return { cv, c: cv.getContext("2d")! }; };

export type Escena = { lejos: C2; cuerpo: C2; brillo: C2; cerca: C2 };
export type Acabado = ReturnType<typeof acabado>;

/** Se crea una vez en `preparar`. `empieza()` da las capas limpias; `termina()` las compone sobre el fondo ya pintado. */
export function acabado() {
  const L = { lejos: lienzo(W, H), cuerpo: lienzo(W, H), brillo: lienzo(W, H), cerca: lienzo(W, H) };
  const aux = lienzo(W, H);
  const mips = [2, 4, 8, 16, 32].map((k) => lienzo(Math.ceil(W / k), Math.ceil(H / k)));
  const grano = lienzo(256, 256);
  {
    const r = azar(11), im = grano.c.createImageData(256, 256);
    for (let i = 0; i < 256 * 256; i++) { const v = Math.floor(r() * 255); im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; }
    grano.c.putImageData(im, 0, 0);
  }
  /** Reducciones sucesivas a la mitad: subir una de ellas al tamaño completo es un desenfoque barato y limpio. */
  const piramide = (src: CanvasImageSource, n: number, ganancia = 1) => {
    for (let k = 0; k < n; k++) {
      const m = mips[k], s = k === 0 ? src : mips[k - 1].cv;
      m.c.globalCompositeOperation = "source-over"; m.c.globalAlpha = 1; m.c.imageSmoothingEnabled = true; m.c.imageSmoothingQuality = "high";
      m.c.clearRect(0, 0, m.cv.width, m.cv.height);
      m.c.drawImage(s, 0, 0, m.cv.width, m.cv.height);
      if (k === 0 && ganancia > 1) { m.c.globalCompositeOperation = "lighter"; m.c.globalAlpha = ganancia - 1; m.c.drawImage(s, 0, 0, m.cv.width, m.cv.height); }
    }
  };
  return {
    empieza(): Escena {
      for (const k of Object.values(L)) { k.c.setTransform(1, 0, 0, 1, 0, 0); k.c.globalAlpha = 1; k.c.globalCompositeOperation = "source-over"; k.c.setLineDash([]); k.c.clearRect(0, 0, W, H); }
      return { lejos: L.lejos.c, cuerpo: L.cuerpo.c, brillo: L.brillo.c, cerca: L.cerca.c };
    },
    /** `foco`: dónde mira el espectador (en pantalla); lo demás se va desenfocando hacia los bordes. */
    termina(c: C2, t: number, o: { bloom?: number; lejos?: number; foco?: [number, number]; periferia?: number; grano?: number; vineta?: number } = {}) {
      for (const k of Object.values(L)) k.c.setTransform(1, 0, 0, 1, 0, 0);
      c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
      c.imageSmoothingEnabled = true; c.imageSmoothingQuality = "high";
      // 1 · lo lejano, fuera de foco
      const niv = clamp(o.lejos ?? .7) * 2, i0 = Math.min(2, Math.floor(niv)), fr = niv - i0;
      piramide(L.lejos.cv, 3);
      c.drawImage(mips[i0].cv, 0, 0, W, H);
      if (fr > .02 && i0 < 2) { c.globalAlpha = fr; c.drawImage(mips[i0 + 1].cv, 0, 0, W, H); c.globalAlpha = 1; }
      // 2 · el plano del dibujo, nítido
      c.drawImage(L.cuerpo.cv, 0, 0);
      c.drawImage(L.brillo.cv, 0, 0);
      // 3 · la luz: cada nivel de la pirámide es un halo más ancho
      const b = o.bloom ?? 1;
      piramide(L.brillo.cv, 5, 1.7);
      c.globalCompositeOperation = "lighter";
      [.42, .5, .5, .44, .36].forEach((w, k) => { c.globalAlpha = Math.min(1, w * b); c.drawImage(mips[k].cv, 0, 0, W, H); });
      c.globalCompositeOperation = "source-over"; c.globalAlpha = 1;
      // 4 · lo que flota delante de la lente
      piramide(L.cerca.cv, 3);
      c.drawImage(mips[2].cv, 0, 0, W, H);
      // 5 · periferia fuera de foco
      const pe = o.periferia ?? .85;
      if (pe > .02) {
        const [fx, fy] = o.foco ?? [W / 2, H / 2];
        piramide(c.canvas, 3);
        aux.c.setTransform(1, 0, 0, 1, 0, 0); aux.c.globalCompositeOperation = "source-over"; aux.c.globalAlpha = 1;
        aux.c.imageSmoothingEnabled = true; aux.c.imageSmoothingQuality = "high";
        aux.c.clearRect(0, 0, W, H); aux.c.drawImage(mips[2].cv, 0, 0, W, H);
        aux.c.globalCompositeOperation = "destination-in";
        const g = aux.c.createRadialGradient(fx, fy, 430, fx, fy, 1180);
        g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(.5, "rgba(0,0,0,.5)"); g.addColorStop(1, "rgba(0,0,0,1)");
        aux.c.fillStyle = g; aux.c.fillRect(0, 0, W, H);
        c.globalAlpha = pe; c.drawImage(aux.cv, 0, 0); c.globalAlpha = 1;
      }
      // 6 · viñeta y grano
      const v = c.createRadialGradient(W / 2, H * .46, 540, W / 2, H * .5, 1260);
      v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, `rgba(0,0,0,${.6 * (o.vineta ?? 1)})`);
      c.fillStyle = v; c.fillRect(0, 0, W, H);
      const ga = o.grano ?? .075;
      if (ga > 0) {
        const r = azar(Math.floor(t * 30) + 3), ox = Math.floor(r() * 384), oy = Math.floor(r() * 384);
        c.globalCompositeOperation = "overlay"; c.globalAlpha = ga; c.imageSmoothingEnabled = false;
        for (let y = -oy; y < H; y += 384) for (let x = -ox; x < W; x += 384) c.drawImage(grano.cv, x, y, 384, 384);
        c.globalCompositeOperation = "source-over"; c.globalAlpha = 1; c.imageSmoothingEnabled = true;
      }
    },
  };
}

// ---------- cámara 2.5D ----------
export type Vista2 = { x: number; y: number; zoom: number; giro?: number; inc?: number };
export type Cam2 = ReturnType<typeof camara2>;

/** z=0 es el plano del dibujo; z>0 queda lejos (se mueve y crece menos); z<0, delante. `vivo` es cuánto respira. */
export function camara2(v: Vista2, t: number, vivo = 1) {
  const x = v.x + (Math.sin(t * .37) * 7 + Math.sin(t * .91 + 1) * 3) * vivo;
  const y = v.y + (Math.sin(t * .29 + 2) * 9 + Math.sin(t * .73) * 3) * vivo;
  const zoom = v.zoom * (1 + Math.sin(t * .19 + .5) * .008 * vivo);
  const giro = (v.giro ?? 0) + Math.sin(t * .23) * .004 * vivo;
  const inc = (v.inc ?? 0) + Math.sin(t * .17 + 1.3) * .012 * vivo;
  const co = Math.cos(giro), si = Math.sin(giro);
  const esc = (z: number) => zoom / (1 + z * zoom);
  return {
    x, y, zoom, esc,
    pon(c: C2, z = 0) {
      const s = esc(z);
      c.setTransform(1, 0, 0, 1, W / 2, H / 2); c.transform(co, si, -si, co, 0, 0); c.transform(1, inc * .5, inc, 1, 0, 0);
      c.scale(s, s); c.translate(-x, -y);
    },
    /** Pone la misma vista en las capas que comparten el plano del dibujo. */
    plano(e: Escena, z = 0) { this.pon(e.cuerpo, z); this.pon(e.brillo, z); },
    p(wx: number, wy: number, z = 0) {
      const s = esc(z), dx = (wx - x) * s, dy = (wy - y) * s, sx = dx + inc * dy, sy = inc * .5 * dx + dy;
      return { x: W / 2 + co * sx - si * sy, y: H / 2 + si * sx + co * sy, s };
    },
  };
}

/** Recorre [tiempo, vista]: cada tramo arranca en su palabra y frena largo. */
export function guionVista(t: number, claves: { t: number; v: Vista2; dur?: number; curva?: (x: number) => number }[]): Vista2 {
  let a = claves[0].v;
  for (let i = 1; i < claves.length; i++) {
    const c = claves[i];
    if (t < c.t) break;
    const k = (c.curva ?? sale)(prog(t, c.t, c.t + (c.dur ?? 1.8)));
    a = { x: lerp(a.x, c.v.x, k), y: lerp(a.y, c.v.y, k), zoom: a.zoom * (c.v.zoom / a.zoom) ** k,
      giro: lerp(a.giro ?? 0, c.v.giro ?? 0, k), inc: lerp(a.inc ?? 0, c.v.inc ?? 0, k) };
  }
  return a;
}

// ---------- atmósfera ----------
/** El fondo nunca es un color plano: luz central, retícula de puntos lejana (da escala a la cámara) y luces de color. */
export function atmosfera(c: C2, t: number, cam: Cam2, luces: { x: number; y: number; r: number; color: string; a: number }[] = []) {
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
  const g = c.createRadialGradient(W / 2, H * .42, 80, W / 2, H * .5, 1450);
  g.addColorStop(0, "#0F1B2E"); g.addColorStop(.45, "#0A111D"); g.addColorStop(1, "#04060A");
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  const z = .7, s = cam.esc(z), paso = 64, mx = W / 2 / s + paso, my = H / 2 / s + paso;
  const x0 = Math.floor((cam.x - mx) / paso) * paso, y0 = Math.floor((cam.y - my) / paso) * paso;
  for (let y = y0; y < cam.y + my; y += paso) for (let x = x0; x < cam.x + mx; x += paso) {
    const p = cam.p(x, y, z), fuerte = (Math.round(x / paso) % 4 === 0) && (Math.round(y / paso) % 4 === 0);
    c.fillStyle = rgba("#9FB6D6", fuerte ? .2 : .085);
    const d = (fuerte ? 3.4 : 2.4) * Math.max(.7, p.s);
    c.fillRect(p.x - d / 2, p.y - d / 2, d, d);
  }
  c.globalCompositeOperation = "lighter";
  for (const l of luces) {
    if (l.a <= .004) continue;
    const p = cam.p(l.x, l.y, .25), R = l.r * p.s, k = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, R);
    k.addColorStop(0, rgba(l.color, l.a)); k.addColorStop(.4, rgba(l.color, l.a * .38)); k.addColorStop(1, rgba(l.color, 0));
    c.fillStyle = k; c.fillRect(p.x - R, p.y - R, R * 2, R * 2);
  }
  c.globalCompositeOperation = "source-over";
}

/** Motas desenfocadas delante de la lente: se dibujan en `cerca`. */
export function polvo(c: C2, t: number, cam: Cam2, n = 14, color = "#BFE9F5") {
  const r = azar(41);
  c.setTransform(1, 0, 0, 1, 0, 0);
  for (let i = 0; i < n; i++) {
    const bx = r() * 2200 - 560, by = r() * 3000 - 540, rad = 10 + r() * 26, f = r() * 6.28, v = .04 + r() * .07;
    const p = cam.p(bx + Math.sin(t * v * 2 + f) * 60, by - (t * 14 * (.4 + r())) % 400, -.3);
    c.fillStyle = rgba(color, .1 + .1 * Math.sin(t * .7 + f));
    c.beginPath(); c.arc(p.x, p.y, rad * p.s * .7, 0, 7); c.fill();
  }
}

// ---------- rutas: codos redondos, trazado y pulsos ----------
export type Ruta = { p: [number, number][]; L: number[]; len: number };
export function ruta(v: [number, number][], radio = 30): Ruta {
  const p: [number, number][] = [v[0]];
  for (let i = 1; i < v.length - 1; i++) {
    const [ax, ay] = v[i - 1], [bx, by] = v[i], [cx, cy] = v[i + 1];
    const d1 = Math.hypot(bx - ax, by - ay), d2 = Math.hypot(cx - bx, cy - by), r = Math.min(radio, d1 / 2, d2 / 2);
    const p0 = [bx - (bx - ax) / d1 * r, by - (by - ay) / d1 * r], p2 = [bx + (cx - bx) / d2 * r, by + (cy - by) / d2 * r];
    for (let k = 0; k <= 8; k++) { const u = k / 8, a = (1 - u) ** 2, b = 2 * u * (1 - u), d = u * u; p.push([a * p0[0] + b * bx + d * p2[0], a * p0[1] + b * by + d * p2[1]]); }
  }
  p.push(v[v.length - 1]);
  const L = [0];
  for (let i = 1; i < p.length; i++) L.push(L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  return { p, L, len: L[L.length - 1] };
}
export function puntoRuta(r: Ruta, d: number) {
  const x = clamp(d, 0, r.len); let i = 1;
  while (i < r.L.length - 1 && r.L[i] < x) i++;
  const k = (x - r.L[i - 1]) / Math.max(r.L[i] - r.L[i - 1], 1e-6);
  return { x: lerp(r.p[i - 1][0], r.p[i][0], k), y: lerp(r.p[i - 1][1], r.p[i][1], k), i };
}
/** Deja en `c` el camino entre dos distancias de la ruta. */
export function tramo(c: C2, r: Ruta, d0: number, d1: number) {
  const a = puntoRuta(r, d0), b = puntoRuta(r, Math.max(d0, d1));
  c.beginPath(); c.moveTo(a.x, a.y);
  for (let i = a.i; i < b.i; i++) c.lineTo(r.p[i][0], r.p[i][1]);
  c.lineTo(b.x, b.y);
}

/** Un trazo apagado (cuerpo) que se enciende con `foco` (brillo: color + núcleo casi blanco). */
export function linea(e: Escena, camino: (c: C2) => void, color: string, grosor: number, alfa: number, foco: number, guion?: number[], desfase = 0) {
  if (alfa <= .004) return;
  const pinta = (c: C2, estilo: string, g: number) => {
    c.save(); camino(c); c.lineCap = "round"; c.lineJoin = "round";
    if (guion) { c.setLineDash(guion); c.lineDashOffset = desfase; }
    c.strokeStyle = estilo; c.lineWidth = g; c.stroke(); c.restore();
  };
  pinta(e.cuerpo, rgba(color, alfa * lerp(.3, .8, foco)), grosor);
  if (foco > .03) { pinta(e.brillo, rgba(color, alfa * foco), grosor); pinta(e.brillo, rgba("#FFFFFF", alfa * foco * .75), grosor * .36); }
}

/** Ruta que se dibuja hasta `k` (0-1) y, ya dibujada, lleva pulsos de luz en el sentido en que fluye la información. */
export function cable(e: Escena, r: Ruta, o: { color: string; k: number; foco: number; alfa?: number; grosor?: number; guion?: number[]; t?: number; pulsos?: number; vel?: number; reversa?: boolean; colorPulso?: string }) {
  const a = o.alfa ?? 1, hasta = r.len * clamp(o.k);
  if (a <= .004 || hasta <= 1) return;
  linea(e, (c) => tramo(c, r, 0, hasta), o.color, o.grosor ?? 3.2, a, o.foco, o.guion);
  const n = o.pulsos ?? 0;
  if (!n || o.t === undefined) return;
  const vel = o.vel ?? 420, sep = r.len / n, col = o.colorPulso ?? o.color;
  for (let i = 0; i < n; i++) {
    let d = ((o.t * vel + i * sep) % r.len + r.len) % r.len;
    if (o.reversa) d = r.len - d;
    if (d > hasta) continue;
    const borde = smooth(prog(d, 0, 60)) * (1 - smooth(prog(d, r.len - 60, r.len)));
    for (const [largo, g, al] of [[90, 5, .5], [38, 7, 1]] as const) {
      const d0 = o.reversa ? d : d - largo, d1 = o.reversa ? d + largo : d;
      const b = e.brillo; b.save(); tramo(b, r, Math.max(0, d0), Math.min(r.len, d1)); b.lineCap = "round";
      b.strokeStyle = rgba(col, al * a * borde); b.lineWidth = g; b.stroke(); b.restore();
    }
    const h = puntoRuta(r, d), b = e.brillo;
    b.fillStyle = rgba("#FFFFFF", .95 * a * borde); b.beginPath(); b.arc(h.x, h.y, 4.6, 0, 7); b.fill();
  }
}

// ---------- paneles, píldoras, rótulos ----------
/** Lo opaco tapa la luz de lo que tiene debajo. La capa de brillo se compone encima de todo: sin esto, un cable encendido
 *  se ve a través de una píldora o de un panel que debería cubrirlo. Se llama ANTES de dibujar el borde propio. */
export function tapa(e: Escena, camino: (c: C2) => void, alfa = 1) {
  if (alfa <= .004) return;
  const b = e.brillo;
  b.save(); camino(b); b.globalCompositeOperation = "destination-out"; b.fillStyle = `rgba(0,0,0,${clamp(alfa)})`; b.fill(); b.restore();
}

/** Caja translúcida de trazo fino con halo de su color. `ent` 0-1 la dibuja; `foco` la enciende; `fantasma` la deja punteada. */
export function panel(e: Escena, x: number, y: number, w: number, h: number, o: { color: string; foco: number; ent: number; r?: number; fantasma?: boolean; relleno?: number }) {
  const a = smooth(o.ent);
  if (a <= .004) return;
  const s = lerp(.955, 1, ease.outCubic(o.ent)), X = x - w / 2 * s, Y = y - h / 2 * s, w2 = w * s, h2 = h * s;
  const camino = (c: C2) => { c.beginPath(); c.roundRect(X, Y, w2, h2, o.r ?? 26); };
  const c = e.cuerpo;
  c.save();
  const R = Math.max(w, h) * .95, g = c.createRadialGradient(x, y, 0, x, y, R);
  g.addColorStop(0, rgba(o.color, .2 * a * lerp(.3, 1, o.foco))); g.addColorStop(1, rgba(o.color, 0));
  c.fillStyle = g; c.fillRect(x - R, y - R, R * 2, R * 2);
  camino(c); c.fillStyle = tinta(o.color, "#070C16", .9, (o.relleno ?? .8) * a * (o.fantasma ? .35 : 1)); c.fill();
  c.restore();
  tapa(e, camino, a * (o.fantasma ? .35 : 1));
  const per = 2 * (w2 + h2);
  linea(e, camino, o.color, 3, a, o.foco, o.fantasma ? [16, 14] : o.ent < 1 ? [per * ease.outCubic(o.ent), per] : undefined);
}

/** Texto en `cuerpo` que, con foco, también emite luz. */
export function rotulo(e: Escena, s: string, x: number, y: number, o: { fuente: string; color: string; a?: number; foco?: number; alin?: CanvasTextAlign; esp?: number }) {
  const a = o.a ?? 1, f = o.foco ?? 0;
  if (a <= .004) return;
  texto(e.cuerpo, s, x, y, { fuente: o.fuente, color: o.color, alfa: a * lerp(.5, 1, f), alin: o.alin ?? "center", esp: o.esp });
  if (f > .05) texto(e.brillo, s, x, y, { fuente: o.fuente, color: o.color, alfa: a * f * .55, alin: o.alin ?? "center", esp: o.esp });
}

/** Un token: cada palabra es una pieza con su caja, no un párrafo. Devuelve su ancho. */
export function pildora(e: Escena, s: string, x: number, y: number, o: { color: string; px?: number; a?: number; foco?: number; alin?: "center" | "left" }) {
  const a = o.a ?? 1;
  if (a <= .004) return 0;
  const px = o.px ?? 38, f = o.foco ?? 1, c = e.cuerpo;
  c.font = mono(px, 500);
  const w = c.measureText(s).width + px * 1.1, h = px * 1.75, X = o.alin === "left" ? x : x - w / 2;
  const camino = (k: C2) => { k.beginPath(); k.roundRect(X, y - h / 2, w, h, h * .3); };
  c.save(); camino(c); c.fillStyle = tinta(o.color, "#060A12", .8, .92 * a); c.fill(); c.restore();
  tapa(e, camino, a);
  linea(e, camino, o.color, 2.4, a, f * .85);
  rotulo(e, s, X + w / 2, y + px * .35, { fuente: mono(px, 500), color: tinta(o.color, "#FFFFFF", .55), a, foco: f * .8 });
  return w;
}

/** Cómputo vivo: una rejilla de celdas que parpadea aunque nadie la mire. `act` 0-1 es cuánta actividad hay. */
export function computo(e: Escena, x: number, y: number, cols: number, filas: number, paso: number, t: number, color: string, alfa: number, act: number) {
  if (alfa <= .004) return;
  const d = paso * .56, tic = Math.floor(t * 9);
  for (let j = 0; j < filas; j++) for (let i = 0; i < cols; i++) {
    const r0 = azar(i * 131 + j * 977 + tic)(), r1 = azar(i * 131 + j * 977 + tic + 1)(), v = lerp(r0, r1, (t * 9) % 1);
    const on = clamp((v - (1 - .12 - act * .5)) * 6), X = x + (i - (cols - 1) / 2) * paso - d / 2, Y = y + (j - (filas - 1) / 2) * paso - d / 2;
    e.cuerpo.fillStyle = rgba(color, alfa * (.16 + .3 * on)); e.cuerpo.fillRect(X, Y, d, d);
    if (on > .2) { e.brillo.fillStyle = rgba(color, alfa * on * .9); e.brillo.fillRect(X, Y, d, d); }
  }
}

/** Texto que se escribe: los primeros `k` (0-1) caracteres. */
export const escribe = (s: string, k: number) => s.slice(0, Math.round(s.length * clamp(k)));

/** Lienzo de 1080×1920 con las fuentes cargadas. `preparar` corre una vez; `dibuja` es función pura de t. */
export function Luz<D>({ dibuja, preparar }: { dibuja: (c: C2, t: number, d: D) => void; preparar: () => D }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ref = useRef<HTMLCanvasElement>(null);
  const [listo, setListo] = useState(false);
  const [h] = useState(() => delayRender("fuentes"));
  useEffect(() => {
    Promise.all([listoS(), listoA(), listoB(), listoC()]).then(async () => {
      await Promise.all([sans(40, 400), sans(40, 500), sans(40, 600), sans(40, 700), serif(100), serif(100, true), mono(40), mono(40, 500)].map((f) => document.fonts.load(f)));
      setListo(true); continueRender(h);
    });
  }, [h]);
  const datos = useMemo(() => (listo ? preparar() : null), [listo]);
  useLayoutEffect(() => {
    const cv = ref.current;
    if (!cv || !datos) return;
    const c = cv.getContext("2d")!;
    c.setTransform(1, 0, 0, 1, 0, 0);
    dibuja(c, frame / fps, datos);
  }, [frame, fps, datos]);
  return <AbsoluteFill style={{ background: "#04060A" }}><canvas ref={ref} width={W} height={H} style={{ width: W, height: H }} /></AbsoluteFill>;
}
