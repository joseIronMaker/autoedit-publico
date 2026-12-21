// Capítulo 3 de «Cálculo, el idioma del cambio»: toda curva, de cerca, es una recta.
// Una cordillera de noche, vista de lado: la cresta del frente es la curva (BRASA) y una lucecita (tú) camina sobre ella.
// Un tablón AGUA se apoya en tu punto: de lejos le sobran cientos de metros de hueco; la cámara se acerca ×10, ×100,
// ×1000 y el hueco baja a menos de un milímetro: ya es una rampa, que sube 47 cm por metro (la pendiente 0.47, calculada
// de la cresta real). Extendida lejos, la recta se despega y un fantasma que le cree cae al valle. Luego la cresta se
// vuelve una montaña de error; de noche, la luz solo ve su tablón y baja a pasitos (descenso por gradiente de verdad,
// paso = 0.05 × derivada). Un paso gigante con la misma recta cae más arriba. Renglón: f(x + h) ≈ f(x) + f′(x)·h.
import React from "react";
import { azar, resorte } from "../../kit";
import { cue, flecha, Lienzo, mono, serif } from "../../marca";
import type { Trazo } from "../calculo";
import { AGUA, BRASA, cabecera, clamp, CREMA, ease, FONDO, fondo, frase, GRIS, lerp, lectura, luz, prog, renglon, respira, rgba, smooth, vibra, vineta } from "../calculo";
import palabras from "./palabras.json";
import duracion from "./duracion.json";

export const DURACION = duracion.dur;
const T = cue(palabras);
type Ctx = CanvasRenderingContext2D;
const ULT = palabras[palabras.length - 1].e;

const q = {
  recta: T("recta").s, y: T("y sin esa idea").s, ias: T("las inteligencias").s, aprender: T("podrían aprender").e,
  mira: T("mira esta montaña").s, ladera: T("su ladera").s, lados: T("todos lados").e,
  acer: T("acércate").s, mas1: T("más").s, mas2: T("más", T("más").i + 1).s, mas2e: T("más", T("más").i + 1).e,
  pedacito: T("el pedacito").s, dobla: T("casi no se dobla").e, rampa: T("es una rampa").s, rampaE: T("es una rampa").e,
  sabemos: T("y de una rampa").s, cuanto: T("cuánto sube").s, paso: T("paso").s, das: T("que das").e, pend: T("su pendiente").s, pendE: T("su pendiente").e,
  roza: T("la recta que roza").s, punto: T("tu punto").s, tiene: T("tiene una pendiente").s, esa: T("y esa pendiente").s, llama: T("se llama derivada").s, derE: T("se llama derivada").e,
  tedice: T("te dice").s, parado: T("estás parado").e, hacia: T("y hacia dónde es abajo").s, abajo: T("abajo").s, abajoE: T("abajo").e,
  pero: T("pero tiene letra").s, larecta: T("la recta solo dice").s, cerca2: T("verdad de cerca").e,
  sile: T("si le crees").s, lejos: T("demasiado lejos").e, despega: T("se despega").s, manda: T("te manda al vacío").s, vacio: T("al vacío").e,
  ahora: T("ahora la inteligencia").s, ahoraE: T("la inteligencia artificial", T("ahora").i).e,
  cuando: T("cuando una ia").s, parada: T("está parada").s, merror: T("montaña de error").s, error: T("error").s, noche: T("de noche").s, sinver: T("sin ver nada").s, nadaE: T("sin ver nada").e,
  unico: T("lo único").s, der2: T("derivada", T("lo único").i).s, hacia2: T("hacia dónde baja").s, sueloE: T("baja el suelo").e,
  asi: T("así que da").s, paso1: T("paso", T("así que da").i).s, uno: T("uno chiquito").s, unoE: T("uno chiquito").e,
  vuelve: T("vuelve a medir").s, medir: T("medir").s, paso2: T("paso", T("otro paso").i).s, otro2: T("otro", T("otro paso").i + 2).s,
  millones: T("millones de pasitos").s, hasta: T("hasta el fondo").s, valle: T("del valle").e,
  poreso: T("por eso una ia").s, pasitos2: T("a pasitos", T("por eso").i).s, noes: T("no es que sea").s, lentaE: T("sea lenta").e,
  esque: T("es que la recta").s, solo3: T("solo dice", T("es que la recta").i).s, cerca3: T("de cerca", T("es que la recta").i).s,
};

// ---------- el mundo: la cresta del frente es la curva de verdad (km) ----------
const G = (x: number, m: number, s: number) => Math.exp(-(((x - m) / s) ** 2));
/** La cordillera: cresta del frente. Domo principal en 0.35, loma a la izquierda, valle en −1.15. */
export const f = (x: number) => .06 + 1.5 * G(x, .35, 1.05) + .7 * G(x, -1.75, .45) + .75 * G(x, 2.75, .5) - .05 * G(x, 1.95, .3);
/** La montaña de error: un valle con mínimo 0.10 en −0.8, pared izquierda más empinada que la derecha. */
const EM = -.8, EA = 1.75;
export const E = (x: number) => { const s = x < EM ? .8 : 1.15, u = (x - EM) / s; return .1 + EA * (1 - Math.exp(-u * u)); };
const der = (fn: (x: number) => number, x: number) => (fn(x + 1e-6) - fn(x - 1e-6)) / 2e-6;
function biseca(g: (x: number) => number, a: number, b: number) {
  for (let i = 0; i < 80; i++) { const m = (a + b) / 2; if ((g(a) > 0) === (g(m) > 0)) a = m; else b = m; }
  return (a + b) / 2;
}
/** Tu punto: donde la pendiente de la cresta es exactamente 0.47 (ladera izquierda del domo, parte cóncava). */
const P = biseca((x) => der(f, x) - .47, 0, .37);
const P2 = .6;                                     // al otro lado de la cima: pendiente −0.64
const K = -1.65;                                   // el codo de la loma, donde se mete la cámara al arrancar
/** El arranque: descenso con paso 0.12 × derivada desde el codo (cinco saltos). */
const TEASER = (() => { const xs = [K]; let x = K; for (let i = 0; i < 5; i++) { x -= .12 * der(f, x); xs.push(x); } return xs; })();
/** La IA: descenso por gradiente de verdad sobre la montaña de error, paso = 0.05 × derivada, desde 0.6 hasta el fondo. */
const LR = .05, X0 = .6;
const RUTA = (() => { const xs = [X0]; let x = X0; while (Math.abs(x - EM) > 1e-3 && xs.length < 400) { x -= LR * der(E, x); xs.push(x); } return xs; })();
/** El paso gigante: la misma recta, 65 veces más lejos. Cae en la pared de enfrente, más arriba que donde salió. */
const LR_G = 3.26, XG = X0 - LR_G * der(E, X0), PRED_G = E(X0) + der(E, X0) * (XG - X0);

// ---------- tiempos de los saltos ----------
const SALTOS_T = [5.72, 6.28, 6.84, 7.4, 7.96];        // el arranque (cinco pasitos hasta «aprender»)
const SALTOS_IA = (() => {
  const ts = [q.paso1 - .05, q.paso2 - .05, q.otro2 - .02];
  let tt = q.millones - .05, d = .36;
  while (ts.length < RUTA.length - 1) { ts.push(tt); tt += d; d *= .853; }
  return ts;
})();

// ---------- utilidades ----------
function ventana(t: number, a: number, b: number, fi = .35, fo = .35) { return smooth(prog(t, a - fi, a)) * (1 - smooth(prog(t, b, b + fo))); }
function linea(c: Ctx, ax: number, ay: number, bx: number, by: number) { c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.stroke(); }
function redondo(c: Ctx, x: number, y: number, w: number, h: number, r: number) {
  r = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
/** Longitudes en la unidad que se lee: 762 m, 7.8 m, 7.8 cm, 0.78 mm. */
function largo(km: number) {
  const m = Math.abs(km) * 1000;
  if (m >= 1000) return `${(m / 1000).toFixed(2)} km`;
  if (m >= 100) return `${Math.round(m)} m`;
  if (m >= 1) return `${m.toFixed(1)} m`;
  if (m >= .01) return `${(m * 100).toFixed(1)} cm`;
  return `${(m * 1000).toFixed(2)} mm`;
}
const signo = (v: number) => (Math.abs(v) < .005 ? "0.00" : (v > 0 ? "+" : "−") + Math.abs(v).toFixed(2));

// ---------- la cámara: un plano frontal (la cresta) visto de lado, con perspectiva verdadera para las capas de atrás ----------
const F = 1250;                                    // distancia focal en px
type Cam = { x: number; z: number; s: number; sx: number; sy: number };   // (x, z) del plano frontal cae en (sx, sy); s = px/km
type Vista = { s: number; X: (x: number) => number; Y: (z: number) => number; cx: number; cz: number };
function proy(cam: Cam, prof: number): Vista {
  const s = cam.s / (1 + prof * cam.s / F), cx = cam.x - (cam.sx - 540) / cam.s, cz = cam.z - (960 - cam.sy) / cam.s;
  return { s, cx, cz, X: (x) => 540 + (x - cx) * s, Y: (z) => 960 - (z - cz) * s };
}
type Clave = { t: number; d: number; c?: Partial<Cam>; curva?: (x: number) => number };
const outQuad = (x: number) => 1 - (1 - clamp(x)) ** 2;
const s1 = 330;                                    // «×1»: 330 px por km
const CLAVES: Clave[] = [
  { t: 0, d: 3.12, c: { s: s1 * 1000 }, curva: outQuad },                                   // el arranque: se mete ×1000 en el codo
  { t: 3.72, d: 1.5, c: { s: s1, sy: 880 } },                                               // y sale
  { t: 5.3, d: 3, c: { s: 400, x: -1.42, z: .62, sy: 900 }, curva: ease.inOutSine },
  { t: 8.3, d: 1.6, c: { s: 300, x: -.55, z: .9, sy: 1010 } },                              // aparece la montaña
  { t: 9.9, d: 2.8, c: { s: s1, x: -.35, z: .95 }, curva: ease.inOutSine },
  { t: 12.4, d: 1.5, c: { x: P, z: f(P), sy: 900, s: 360 } },                               // se centra en tu punto
  { t: q.acer - .1, d: q.mas1 - q.acer, c: { s: 3600 }, curva: ease.inOutSine },          // «acércate»: ×10
  { t: q.mas1 - .1, d: q.mas2 - q.mas1, c: { s: 36000 }, curva: ease.inOutSine },          // «más»: ×100
  { t: q.mas2 - .1, d: 1.05, c: { s: 360000 }, curva: ease.outCubic },                       // «más»: ×1000
  { t: q.mas2 + .95, d: 4.4, c: { s: 430000, sy: 820 }, curva: ease.inOutSine },
  { t: q.sabemos - .2, d: 2.6, c: { sx: 340, sy: 1060 }, curva: ease.inOutSine },            // deja sitio al escalón
  { t: q.cuanto, d: 2.4, c: { s: 470000 }, curva: ease.inOutSine },
  { t: q.pend + .15, d: 1.9, c: { s: 260000, sx: 420, sy: 1000 }, curva: ease.inOutSine },  // empieza a alejarse
  { t: q.roza - .25, d: 2.4, c: { s: s1, sx: 540, sy: 860 } },                              // se aleja: la recta roza
  { t: q.esa - 1.2, d: 4.2, c: { x: P + .55, z: f(P) - .05, s: 440 }, curva: ease.inOutSine },
  { t: q.tedice - .1, d: 4, c: { x: P2 - .05, z: f(P2) + .03, s: 560, sy: 940 }, curva: ease.inOutSine },
  { t: q.abajo + .1, d: 1.2, c: { x: P2 + .1, s: 600 }, curva: ease.inOutSine },
  { t: q.pero - .4, d: 4.3, c: { x: -.2, z: 1.25, s: 330, sy: 900 }, curva: ease.inOutSine }, // la recta se alarga
  { t: q.sile + .1, d: 2.6, c: { x: -.75, z: 1.75, s: 330, sy: 860 }, curva: ease.inOutSine },  // sigue al fantasma
  { t: q.manda - .05, d: 1.3, c: { x: -1.05, z: .95, sy: 1000 }, curva: ease.inCubic },     // cae
  { t: q.vacio + .3, d: 3.8, c: { x: -.7, z: .85, s: 250, sy: 990 } },                      // se vuelve la montaña de error
  { t: q.cuando + .1, d: 4, c: { x: .25, z: 1.15, s: 390 }, curva: ease.inOutSine },
  { t: q.noche - .1, d: 1.5, c: { x: X0, z: E(X0), s: 2300, sy: 960 } },                   // de noche: solo tu luz
  { t: q.noche + 1.45, d: 3.2, c: { s: 2900, sx: 610, sy: 1000 }, curva: ease.inOutSine },
  { t: q.millones - .1, d: 2.7, c: { x: -.78, z: .92, s: 262, sx: 540, sy: 1050 } },        // millones de pasitos
  { t: q.valle + .2, d: 2.2, c: { x: -.86, s: 242 }, curva: ease.inOutSine },
  { t: q.pasitos2 + .45, d: 1.4, c: { x: -1.2, z: 1, s: 300, sy: 1000 }, curva: ease.inOutSine },   // mira dónde cayó el paso gigante
  { t: q.noes + .35, d: 1.7, c: { x: -.8, z: .35, s: 400, sy: 1100 }, curva: ease.inOutSine },   // y vuelve a la luz que sí llegó
  { t: q.esque - .3, d: DURACION - q.esque + .3, c: { x: -.8, z: .8, s: 270, sy: 1240 }, curva: ease.inOutSine },
];
const CAM0: Cam = { x: K, z: f(K), s: s1, sx: 540, sy: 860 };
function camBase(t: number): Cam {
  let a = { ...CAM0 };
  for (const k of CLAVES) {
    if (t < k.t) break;
    const p = (k.curva ?? ease.inOutCubic)(prog(t, k.t, k.t + k.d)), b = { ...a, ...k.c };
    a = { x: lerp(a.x, b.x, p), z: lerp(a.z, b.z, p), s: a.s * (b.s / a.s) ** p, sx: lerp(a.sx, b.sx, p), sy: lerp(a.sy, b.sy, p) };
  }
  return a;
}

// ---------- quién está dónde ----------
const morph = (t: number) => ease.inOutCubic(prog(t, q.vacio + .5, q.cuando - .3));
const suelo = (t: number) => { const m = morph(t); return m <= 0 ? f : m >= 1 ? E : (x: number) => lerp(f(x), E(x), m); };

type Paso = { x: number; arco: number; aire: number; ultimo: number };   // arco en km sobre el suelo; aire 0-1; ultimo = cuándo aterrizó
function saltos(t: number, xs: number[], ts: number[], durMax: number): Paso {
  let i = 0; while (i < ts.length && t >= ts[i]) i++;
  if (i === 0) return { x: xs[0], arco: 0, aire: 0, ultimo: -9 };
  const t0 = ts[i - 1], dur = Math.min(durMax, ((ts[i] ?? t0 + 9) - t0) * .78), p = prog(t, t0, t0 + dur);
  const a = xs[i - 1], b = xs[Math.min(i, xs.length - 1)];
  if (p >= 1) return { x: b, arco: 0, aire: 0, ultimo: t0 + dur };
  const e = ease.inOutSine(p);
  return { x: lerp(a, b, e), arco: Math.sin(Math.PI * p) * Math.max(.012, Math.abs(b - a) * .55), aire: Math.sin(Math.PI * p), ultimo: t0 - 9 };
}
/** Dónde está la luz (tú, y después la IA) en cada instante. */
function linternaX(t: number): Paso {
  if (t < 9) return saltos(t, TEASER, SALTOS_T, .34);
  if (t < q.ladera + 2.7) { const p = ease.inOutSine(prog(t, q.ladera - .1, q.ladera + 2.6)); return { x: lerp(TEASER[5], P, p), arco: 0, aire: 0, ultimo: -9 }; }
  if (t < q.cuanto) return { x: P, arco: 0, aire: 0, ultimo: -9 };
  if (t < q.roza) { const p = ease.inOutCubic(prog(t, q.paso - .12, q.paso + .38)); return { x: P + .001 * p, arco: Math.sin(Math.PI * p) * .00012, aire: Math.sin(Math.PI * p), ultimo: -9 }; }
  if (t < q.tedice) return { x: lerp(P + .001, P, prog(t, q.roza, q.roza + 1)), arco: 0, aire: 0, ultimo: -9 };
  if (t < q.vacio) { const p = ease.inOutSine(prog(t, q.tedice - .05, q.abajo - .15)); return { x: lerp(P, P2, p), arco: 0, aire: 0, ultimo: -9 }; }
  return saltos(t, RUTA, SALTOS_IA, .3);
}
const andar = (t: number) => {                       // balanceo al caminar: solo mientras camina
  const w = ventana(t, q.ladera, q.ladera + 2.5, .2, .2) + ventana(t, q.tedice, q.abajo - .2, .2, .2);
  return { y: -Math.abs(Math.sin(t * 9.5)) * 7 * w, r: Math.sin(t * 9.5) * .06 * w };
};

// ---------- capas de atrás: la cordillera ----------
type Capa = { prof: number; m: number[]; a: number[]; w: number[]; base: number; arriba: string; abajo: string; borde: number };
type Mundo = { capas: Capa[]; jirones: { x: number; y: number; w: number; v: number; a: number; prof: number }[] };
function prepara(): Mundo {
  const r = azar(303);
  const defs = [[12, 1.7, 3.3, "#3B342E", "#2A2521", .09], [7, 1.15, 2.4, "#332D28", "#221E1B", .1], [4, .75, 1.75, "#2B2622", "#1C1917", .11], [2, .45, 1.25, "#24201C", "#161412", .12], [.8, .25, .8, "#1D1A17", "#121010", .13]] as const;
  const capas: Capa[] = defs.map(([prof, base, amp, arriba, abajo, borde]) => {
    const m: number[] = [], a: number[] = [], w: number[] = [];
    for (let x = -16; x < 16; x += .7 + r() * 1.1) { m.push(x); a.push(amp * (.35 + r() * .75)); w.push(.35 + r() * .8 + prof * .03); }
    // Las sierras de atrás son de roca: crestas menudas encima de las grandes (la del frente sí es lisa: es la curva).
    for (let x = -16; x < 16; x += .12 + r() * .3 + prof * .02) { m.push(x); a.push(amp * (.03 + r() * .09)); w.push(.06 + r() * .14 + prof * .012); }
    return { prof, m, a, w, base, arriba, abajo, borde };
  });
  const jirones = [];
  for (let i = 0; i < 26; i++) jirones.push({ x: r() * 1600 - 260, y: r(), w: 260 + r() * 520, v: 8 + r() * 26, a: .05 + r() * .09, prof: Math.floor(r() * 5) });
  return { capas, jirones };
}
const altura = (k: Capa, x: number) => { let z = k.base; for (let i = 0; i < k.m.length; i++) { const d = (x - k.m[i]) / k.w[i]; if (d * d < 12) z += k.a[i] * Math.exp(-d * d); } return z; };

function capa(c: Ctx, cam: Cam, k: Capa, alfa: number, sube: number) {
  if (alfa <= .01) return;
  const v = proy(cam, k.prof), x0 = v.cx - 600 / v.s, x1 = v.cx + 600 / v.s, n = 90;
  c.save(); c.globalAlpha = alfa; c.beginPath();
  let ymin = 2000;
  for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n), Y = v.Y(altura(k, x)) + sube; ymin = Math.min(ymin, Y); if (i) c.lineTo(v.X(x), Y); else c.moveTo(v.X(x), Y); }
  c.lineTo(1200, 2000); c.lineTo(-120, 2000); c.closePath();
  const g = c.createLinearGradient(0, ymin, 0, Math.min(1920, v.Y(0) + sube + 40));
  g.addColorStop(0, k.arriba); g.addColorStop(1, k.abajo); c.fillStyle = g; c.fill();
  c.beginPath();
  for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n), Y = v.Y(altura(k, x)) + sube; if (i) c.lineTo(v.X(x), Y); else c.moveTo(v.X(x), Y); }
  c.strokeStyle = rgba(CREMA, k.borde); c.lineWidth = 1.6; c.stroke();
  c.restore();
}
/** Jirones de niebla que se arrastran entre las capas, cada una a su paralaje. */
function niebla(c: Ctx, t: number, cam: Cam, m: Mundo, prof: number, dens: number) {
  if (dens <= .01) return;
  const v = proy(cam, [12, 7, 4, 2, .8][prof] ?? 0);
  for (const j of m.jirones) {
    if (j.prof !== prof) continue;
    const ancho = 1600 + j.w;
    const X = ((j.x + t * j.v - v.cx * v.s * .9) % ancho + ancho) % ancho - j.w / 2 - 100;
    const Y = v.Y(lerp(.15, .9, j.y)) + 30;
    if (Y < -200 || Y > 2100) continue;
    c.save(); c.translate(X, Y); c.scale(1, .22);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, j.w);
    g.addColorStop(0, rgba("#B8AE9F", j.a * dens)); g.addColorStop(1, rgba("#B8AE9F", 0));
    c.fillStyle = g; c.fillRect(-j.w, -j.w, j.w * 2, j.w * 2); c.restore();
  }
}

/** Jirones grandes muy cerca de la cámara: cruzan el cuadro a ~300 px/s, iluminados apenas. */
function bruma(c: Ctx, t: number, dens: number, lx = -9999, ly = 0, aLuz = 0) {
  if (dens <= .01) return;
  const r = azar(771);
  for (let i = 0; i < 8; i++) {
    const w = 420 + r() * 520, v = 230 + r() * 210, y = 560 + r() * 1000, x0 = r() * 3000;
    const ancho = 1080 + w * 2, X = ancho - (((x0 + t * v) % ancho) + ancho) % ancho - w, Y = y + Math.sin(t * .7 + i) * 40;
    const cerca = aLuz * Math.exp(-(((X - lx) / (w * .9)) ** 2) - (((Y - ly) / 260) ** 2));   // la luz enciende la niebla que pasa
    const a = (.05 + r() * .06) * dens * (1 + cerca * 2.2);
    c.save(); c.translate(X, Y); c.scale(1, .3);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, w);
    g.addColorStop(0, rgba("#D2C7B6", a)); g.addColorStop(.5, rgba("#D2C7B6", a * .45)); g.addColorStop(1, rgba("#D2C7B6", 0));
    c.fillStyle = g; c.fillRect(-w, -w, w * 2, w * 2); c.restore();
  }
}

// ---------- la luna y sus nubes ----------
const LUNA = { x: 800, y: 420, r: 60 };
function luna(c: Ctx, t: number, alfa: number, tapada: number) {
  if (alfa <= .01) return;
  const { x, y, r } = LUNA;
  c.save(); c.globalAlpha = alfa;
  luz(c, x, y, r * 5.5, "#E8DCC8", .12 * (1 - tapada * .8));
  const g = c.createRadialGradient(x - r * .3, y - r * .3, r * .1, x, y, r);
  g.addColorStop(0, "#F6EFE2"); g.addColorStop(.7, "#E2D8C8"); g.addColorStop(1, "#BFB4A3");
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 6.29); c.fill();
  // Mares de la luna: manchas grises fijas.
  c.fillStyle = "rgba(120,110,98,0.22)";
  for (const [dx, dy, rr] of [[-.25, -.2, .28], [.22, .05, .22], [-.05, .35, .18], [.3, -.38, .12]]) { c.beginPath(); c.arc(x + dx * r, y + dy * r, rr * r, 0, 6.29); c.fill(); }
  c.restore();
  // Nubes delante: jirones oscuros que pasan; la de «de noche» la tapa entera.
  const r2 = azar(17);
  for (let i = 0; i < 6; i++) {
    const w = 260 + r2() * 260, vx = 14 + r2() * 16, yy = 300 + r2() * 260, x0 = r2() * 1500;
    const X = ((x0 + t * vx) % 1700) - 300;
    c.save(); c.translate(X, yy); c.scale(1, .2);
    const gg = c.createRadialGradient(0, 0, 0, 0, 0, w);
    gg.addColorStop(0, rgba("#120F0D", .55 * alfa)); gg.addColorStop(1, "rgba(18,15,13,0)");
    c.fillStyle = gg; c.fillRect(-w, -w, w * 2, w * 2); c.restore();
  }
  if (tapada > .01) {
    c.save(); c.translate(x + (1 - tapada) * 420, y + 10); c.scale(1, .42);
    const gg = c.createRadialGradient(0, 0, 0, 0, 0, 340);
    gg.addColorStop(0, rgba("#0D0B0A", .97 * tapada)); gg.addColorStop(.6, rgba("#0D0B0A", .8 * tapada)); gg.addColorStop(1, "rgba(13,11,10,0)");
    c.fillStyle = gg; c.fillRect(-340, -340, 680, 680); c.restore();
  }
}

// ---------- papel milimétrico anclado al plano de la cresta: se abre sin fin cuando la cámara se acerca ----------
function papel(c: Ctx, cam: Cam, alfa: number) {
  if (alfa <= .01) return;
  const v = proy(cam, 0);
  c.save(); c.lineWidth = 1;
  for (let n = -7; n <= 1; n++) {
    const paso = 10 ** n, px = paso * v.s;
    if (px < 14 || px > 3000) continue;
    const a = alfa * smooth((Math.log10(px) - Math.log10(14)) / .7) * (1 - smooth((Math.log10(px) - 3) / .5)) * .07;
    if (a < .004) continue;
    c.strokeStyle = rgba(CREMA, a);
    const i0 = Math.ceil((v.cx - 560 / v.s) / paso), i1 = Math.floor((v.cx + 560 / v.s) / paso);
    for (let i = i0; i <= i1 && i1 - i0 < 200; i++) { const X = v.X(i * paso); linea(c, X, 0, X, 1920); }
    const j0 = Math.ceil((v.cz - 1000 / v.s) / paso), j1 = Math.floor((v.cz + 1000 / v.s) / paso);
    for (let j = j0; j <= j1 && j1 - j0 < 300; j++) { const Y = v.Y(j * paso); linea(c, 0, Y, 1080, Y); }
  }
  c.restore();
}

// ---------- la cresta del frente ----------
function frente(cam: Cam, fn: (x: number) => number) {
  const v = proy(cam, 0), x0 = v.cx - 580 / v.s, x1 = v.cx + 580 / v.s, n = 180;
  const pts: [number, number][] = [];
  for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n); pts.push([v.X(x), v.Y(fn(x))]); }
  const cuerpo = new Path2D(); cuerpo.moveTo(pts[0][0], pts[0][1]);
  for (const [X, Y] of pts) cuerpo.lineTo(X, Y);
  cuerpo.lineTo(1300, 2400); cuerpo.lineTo(-220, 2400); cuerpo.closePath();
  const cresta = new Path2D(); pts.forEach(([X, Y], i) => (i ? cresta.lineTo(X, Y) : cresta.moveTo(X, Y)));
  let ymin = 2000; for (const p of pts) ymin = Math.min(ymin, p[1]);
  return { v, cuerpo, cresta, ymin };
}

// ---------- la luz: tú, y después la IA ----------
function linterna(c: Ctx, X: number, Y: number, u: number, alfa: number, t: number, giro = 0) {
  if (alfa <= .01) return;
  const fl = 1 + Math.sin(t * 23) * .04 + Math.sin(t * 37 + 1) * .03;
  c.save(); c.globalAlpha = alfa;
  luz(c, X, Y - u * .1, u * 3.6 * fl, "#FFE2B4", .2);
  luz(c, X, Y - u * .4, u * 1.5 * fl, "#FFEBCB", .55);
  c.translate(X, Y); c.rotate(giro);
  c.fillStyle = "#2A2622"; redondo(c, -u * .26, -u * .08, u * .52, u * .08, u * .02); c.fill();
  const g = c.createRadialGradient(0, -u * .32, u * .02, 0, -u * .32, u * .3);
  g.addColorStop(0, "#FFF6E4"); g.addColorStop(.55, "#F6D9A6"); g.addColorStop(1, "#C99A5C");
  c.fillStyle = g; redondo(c, -u * .2, -u * .58, u * .4, u * .5, u * .05); c.fill();
  c.fillStyle = "#FFFDF6"; c.beginPath(); c.ellipse(vibra(9, t, u * .006).x, -u * .3, u * .06, u * .13 * fl, 0, 0, 6.29); c.fill();
  c.strokeStyle = "#2A2622"; c.lineWidth = u * .035;
  for (const dx of [-.2, .2]) linea(c, dx * u, -u * .58, dx * u, -u * .08);
  c.lineWidth = u * .02; linea(c, 0, -u * .58, 0, -u * .5); linea(c, 0, -u * .16, 0, -u * .08);
  const gc = c.createLinearGradient(0, -u * .76, 0, -u * .58); gc.addColorStop(0, "#5B544D"); gc.addColorStop(1, "#1E1B19");
  c.fillStyle = gc; c.beginPath(); c.moveTo(-u * .27, -u * .57); c.lineTo(u * .27, -u * .57); c.lineTo(u * .12, -u * .75); c.lineTo(-u * .12, -u * .75); c.closePath(); c.fill();
  c.strokeStyle = "#6A625A"; c.lineWidth = u * .035; c.beginPath(); c.arc(0, -u * .84, u * .1, Math.PI * .85, Math.PI * 2.15); c.stroke();
  c.restore();
}
/** El que le cree a la recta: la misma linterna, solo contorno CREMA. */
function fantasma(c: Ctx, X: number, Y: number, u: number, alfa: number) {
  if (alfa <= .01) return;
  c.save(); c.globalAlpha = alfa; luz(c, X, Y - u * .35, u * 1.6, CREMA, .18);
  c.strokeStyle = rgba(CREMA, .85); c.lineWidth = 3; c.setLineDash([7, 6]);
  redondo(c, X - u * .2, Y - u * .58, u * .4, u * .5, u * .05); c.stroke();
  c.beginPath(); c.moveTo(X - u * .27, Y - u * .57); c.lineTo(X - u * .12, Y - u * .75); c.lineTo(X + u * .12, Y - u * .75); c.lineTo(X + u * .27, Y - u * .57); c.stroke();
  c.setLineDash([]); c.beginPath(); c.arc(X, Y - u * .84, u * .1, Math.PI * .85, Math.PI * 2.15); c.stroke();
  linea(c, X - u * .26, Y, X + u * .26, Y);
  c.restore();
}

/** El tablón AGUA: su cara de abajo va por la recta de (X0, Y0) a (X1, Y1). */
function tablon(c: Ctx, X0: number, Y0: number, X1: number, Y1: number, th: number, alfa: number) {
  if (alfa <= .01) return;
  const L = Math.hypot(X1 - X0, Y1 - Y0); if (L < 2) return;
  c.save(); c.globalAlpha = alfa; c.translate(X0, Y0); c.rotate(Math.atan2(Y1 - Y0, X1 - X0));
  c.strokeStyle = rgba(AGUA, .13); c.lineWidth = th * 2.6; c.lineCap = "round"; linea(c, 0, -th / 2, L, -th / 2);
  const g = c.createLinearGradient(0, -th, 0, 0); g.addColorStop(0, "#D9F1EE"); g.addColorStop(.28, AGUA); g.addColorStop(1, "#3A6663");
  c.fillStyle = g; redondo(c, 0, -th, L, th, th * .3); c.fill();
  c.strokeStyle = "rgba(18,44,42,0.35)"; c.lineWidth = 1.2;
  for (const [y, a, b] of [[-.62, .08, .55], [-.38, .3, .92], [-.5, .6, .97]]) linea(c, L * a, th * y, L * b, th * y);
  c.restore();
}

/** La recta tangente a `fn` en xc, de xa a xb, como tablón; lo que queda dentro del monte se ve tenue. */
function tangente(c: Ctx, v: Vista, fn: (x: number) => number, xc: number, xa: number, xb: number, th: number, alfa: number, cuerpo: Path2D | null, giro = 0) {
  if (alfa <= .01) return;
  const m = der(fn, xc), z = fn(xc);
  const Xc = v.X(xc), Yc = v.Y(z);
  const rot = (X: number, Y: number): [number, number] => { const dx = X - Xc, dy = Y - Yc, co = Math.cos(giro), si = Math.sin(giro); return [Xc + dx * co - dy * si, Yc + dx * si + dy * co]; };
  const [X0, Y0] = rot(v.X(xa), v.Y(z + m * (xa - xc))), [X1, Y1] = rot(v.X(xb), v.Y(z + m * (xb - xc)));
  if (!cuerpo) { tablon(c, X0, Y0, X1, Y1, th, alfa); return; }
  c.save(); c.clip(cuerpo); tablon(c, X0, Y0, X1, Y1, th, alfa * .3); c.restore();
  const cielo = new Path2D(); cielo.rect(-200, -200, 1500, 2400); cielo.addPath(cuerpo);
  c.save(); c.clip(cielo, "evenodd"); tablon(c, X0, Y0, X1, Y1, th, alfa); c.restore();
}
/** Extremos en km de un tablón de `px` píxeles de largo con pendiente m. */
const mitad = (px: number, s: number, m: number) => px / 2 / s / Math.sqrt(1 + m * m);

/** Corchete vertical entre dos alturas (el hueco entre la recta y el monte). */
function hueco(c: Ctx, X: number, Ya: number, Yb: number, alfa: number, color = CREMA) {
  if (alfa <= .01 || Math.abs(Yb - Ya) < .5) return;
  c.save(); c.globalAlpha = alfa; c.strokeStyle = color; c.lineWidth = 3; c.setLineDash([9, 7]);
  linea(c, X, Ya, X, Yb); c.setLineDash([]); linea(c, X - 12, Ya, X + 12, Ya); linea(c, X - 12, Yb, X + 12, Yb); c.restore();
}

/** Cada vez que la IA mide, su luz se abre un instante: ve un poco más, y vuelve a cerrarse. */
const MEDICIONES = [q.der2 - .05, q.medir - .05, q.paso2 + .37, q.otro2 + .35];
const destello = (t: number) => { let d = 0; for (const tm of MEDICIONES) { const e = t - tm; if (e > 0 && e < 1.4) d = Math.max(d, Math.sin(Math.min(1, e / .18) * Math.PI / 2) * Math.exp(-Math.max(0, e - .18) * 3.2)); } return d; };

// ---------- el cuadro ----------
function dibuja(c: Ctx, t: number, mu: Mundo) {
  const rs = respira(t, 1.6);
  const cam0 = camBase(t), L0 = linternaX(t);
  const fn = suelo(t);
  // Seguimientos: la cámara acompaña a la luz cuando camina o salta, y al fantasma cuando cae.
  const cam: Cam = { ...cam0, sx: cam0.sx + rs.x * 2.2, sy: cam0.sy + rs.y * 2.2, s: cam0.s * (1 + Math.sin(t * .41) * .012) };
  const sig = ventana(t, 5.35, 8.6, .4, .8) * .55 + ventana(t, q.ladera, q.ladera + 2.4, .6, .8) * .8 + ventana(t, q.noche + 1.2, q.millones - .2, .9, .6) * .9;
  if (sig > .001) { const Lr = linternaX(t - .22); cam.x = lerp(cam.x, Lr.x, sig); cam.z = lerp(cam.z, fn(Lr.x) + .02 * (cam.s < 1000 ? 1 : 0), sig); }

  // ---- la noche: luna, niebla y oscuridad ----
  const tapa = ventana(t, q.noche - .3, q.esque + .3, .9, 3.2) * .95 + ventana(t, q.ahora + .3, q.noche, 1.2, .3) * .35;
  const oscuro = ventana(t, q.noche + .1, q.millones + .3, .8, 2.6) * .86 + ventana(t, q.millones + .3, q.esque - .2, 0, 1.6) * .38 * smooth(prog(t, q.millones, q.millones + .4));
  const revela = smooth(prog(t, q.aprender - .1, q.mira + .2));                 // la montaña aparece detrás de la curva
  const lampara = lerp(.55, 1, revela) * (1 - tapa * .6);
  fondo(c, t, { lx: LUNA.x, ly: LUNA.y + 80, lampara, rejilla: 0 });
  // El papel: entero en el arranque (no hay monte), y en las picadas.
  const zoom = cam.s / s1;
  papel(c, cam, 1 - revela * .55 + smooth((Math.log10(zoom) - .3) / .6) * .45);
  luna(c, t, revela, tapa);

  // ---- la cordillera de atrás ----
  const aCapas = revela * (1 - smooth((Math.log10(zoom) - .4) / 1.1) * .95) * (1 - ventana(t, q.noche, q.valle, .8, 1.2) * .7);
  mu.capas.forEach((k, i) => {
    const sube = (1 - ease.outCubic(prog(t, q.aprender - .3 + i * .12, q.mira + .4 + i * .18))) * 520;
    capa(c, cam, k, aCapas, sube);
    niebla(c, t, cam, mu, i, aCapas * (1 + ventana(t, q.vacio, q.valle, 1.2, 1.5) * 1.6));
  });

  // ---- la cresta del frente ----
  const fr = frente(cam, fn), v = fr.v;
  const aCuerpo = revela;
  if (aCuerpo > .01) {
    c.save(); c.globalAlpha = aCuerpo;
    const g = c.createLinearGradient(0, Math.max(-400, fr.ymin), 0, Math.max(fr.ymin + 200, Math.min(2200, v.Y(0) + 60)));
    g.addColorStop(0, "#1C1815"); g.addColorStop(1, "#0A0908");
    c.fillStyle = g; c.fill(fr.cuerpo); c.restore();
  }
  // Niebla al pie, delante de todo: la que sube del valle cuando cae el fantasma.
  const nieblaPie = .45 + ventana(t, q.vacio - .2, q.valle, 1, 2) * 1.6;
  niebla(c, t * 1.3, cam, mu, 4, revela * nieblaPie);
  // La cresta: BRASA, la cantidad. Un brillo de luna la recorre cuando la voz dice que se dobla.
  const aCresta = 1 - oscuro * .82;
  c.save(); c.lineJoin = "round"; c.lineCap = "round";
  c.strokeStyle = rgba(BRASA, .14 * aCresta); c.lineWidth = 16; c.stroke(fr.cresta);
  c.strokeStyle = rgba(BRASA, .95 * aCresta); c.lineWidth = 4.5; c.stroke(fr.cresta);
  c.restore();
  const brillo = ventana(t, q.ladera - .2, q.lados + .2, .3, .5);
  if (brillo > .01) {
    const xb = lerp(v.cx - 560 / v.s, v.cx + 560 / v.s, ease.inOutSine(prog(t, q.ladera - .2, q.lados + .3)));
    luz(c, v.X(xb), v.Y(fn(xb)), 120, "#FFE7C9", .5 * brillo);
  }

  // ---- la luz y su recta ----
  const u = clamp(58 * zoom ** .045, 52, 78);
  const zL = fn(L0.x) + L0.arco, XL = v.X(L0.x), YL = v.Y(zL);
  const an = andar(t);
  const aLuz = smooth(prog(t, 5.15, 5.5)) * (1 - ventana(t, 47.0, 47.4, 0, 0) * 0);
  const mL = der(fn, L0.x);

  // El tablón: en el arranque (en el codo, y luego bajo cada salto), en tu punto, caminando, y de noche bajo la IA.
  const aT0 = smooth(prog(t, q.recta - .08, q.recta + .12)) * (1 - smooth(prog(t, 8.3, 8.7)));
  if (aT0 > .01) {
    const xc = t < 5.65 ? K : L0.x;
    const aire = t < 5.65 ? 0 : L0.aire;
    const cae = (1 - resorte(t - q.recta + .05, 1.6, .5)) * 40;
    const h = mitad(t < 5.65 ? 520 : 300, cam.s, der(fn, xc));
    const vv = { ...v, Y: (z: number) => v.Y(z) - cae };
    tangente(c, vv, fn, xc, xc - h, xc + h, 15, aT0 * (1 - aire * .8), revela > .3 ? fr.cuerpo : null);
  }
  // En tu punto: aparece antes de la picada, se queda pegado al acercarse, y luego se mece al alejarse («roza»).
  const aT1 = ventana(t, q.lados + .3, q.pero - .2, .5, .01);
  const aT2 = ventana(t, q.pero - .2, q.vacio + .4, .01, .6);
  if (aT1 > .01) {
    const enP = t < q.tedice - .05;
    const xc = enP ? P : L0.x, m = der(fn, xc);
    const largoPx = t < q.roza ? 520 : t < q.tedice ? lerp(520, 860, ease.inOutCubic(prog(t, q.roza, q.roza + 2))) : lerp(860, 420, ease.inOutCubic(prog(t, q.tedice - .1, q.tedice + .6)));
    const h = mitad(largoPx, cam.s, m);
    // El vaivén: se mece sobre tu punto y se asienta en la tangente (solo mientras se aleja la cámara).
    const meceA = Math.exp(-Math.max(0, t - q.roza - .2) * 1.7) * Math.sin((t - q.roza - .2) * 7.5) * .16 * smooth(prog(t, q.roza - .1, q.roza + .25));
    const desliza = Math.sin((t - q.pedacito) * 1.9) * ventana(t, q.pedacito + .1, q.sabemos - .3, .5, .5) * 170 / cam.s;
    const xd = enP ? desliza : 0;
    tangente(c, v, fn, xc, xc - h + xd, xc + h + xd, 16, aT1, fr.cuerpo, t > q.roza - .1 && t < q.tedice ? meceA : 0);
    // El hueco bajo la punta derecha: se lee en metros y se encoge al acercarse.
    const aH = ventana(t, q.lados + .5, q.sabemos - .4, .5, .5);
    if (aH > .01) {
      const xb = xc + h + xd, zl = f(xc) + m * (h + xd), zr = f(xb);
      const Xb = v.X(xb) - 6, Ya = v.Y(zl), Yb = v.Y(zr);
      hueco(c, Xb, Ya + 2, Yb, aH);
      const Xt = clamp(Xb, 380, 940), Yt = Math.max(Ya, Yb) + 210;
      c.save(); c.globalAlpha = aH * .45; c.strokeStyle = CREMA; c.lineWidth = 1.5; linea(c, Xb, Math.max(Ya, Yb) + 14, Xt - 30, Yt - 62); c.restore();
      lectura(c, largo(zl - zr), "", Xt, Yt, 56, CREMA, aH, "right");
      c.save(); c.globalAlpha = aH * .8; c.font = mono(30); c.fillStyle = rgba(CREMA, .6); c.textAlign = "right";
      c.fillText("HUECO BAJO LA PUNTA", Xt, Yt + 44); c.restore();
    }
  }
  // La recta larga en P2: se extiende hacia los dos lados y el fantasma la sigue cuesta arriba.
  if (aT2 > .01) {
    const m = der(f, P2), ext = ease.inOutCubic(prog(t, q.pero - .1, q.pero + 1.6));
    const hIzq = lerp(mitad(420, cam.s, m), P2 + 1.12, ext), hDer = lerp(mitad(420, cam.s, m), .38, ext);
    tangente(c, v, f, P2, P2 - hIzq, P2 + hDer, 16, aT2, fr.cuerpo);
    // Los huecos: cerca no hay; lejos son de cientos de metros.
    const gaps: [number, number][] = [[.4, q.larecta - .1], [.1, q.larecta + .25], [-.25, q.larecta + .6], [-.6, q.larecta + .95]];
    gaps.forEach(([x, ini], i) => {
      const a = smooth(prog(t, ini, ini + .3)) * (1 - smooth(prog(t, q.sile + .2, q.sile + .7))) * aT2;
      const zl = f(P2) + m * (x - P2), zr = f(x);
      hueco(c, v.X(x), v.Y(zl) + 3, v.Y(zr), a);
      if (i === 0) lectura(c, largo(zl - zr), "", v.X(x) - 10, v.Y(zl) - 96, 48, CREMA, a, "left");
      if (i === 3) lectura(c, largo(zl - zr), "", v.X(x) - 22, v.Y((zl + zr) / 2) + 18, 48, CREMA, a, "right");
    });
  }

  // La luz camina, salta y se queda; la cámara la acompaña.
  linterna(c, XL, YL + an.y, u, aLuz, t, an.r + (L0.aire > 0 ? Math.sin(t * 20) * .05 * L0.aire : 0));

  // ===== el escalón: «cuánto sube por cada paso que das» =====
  const aE = ventana(t, q.cuanto - .1, q.roza + .15, .3, .35);
  if (aE > .01) {
    const X0 = v.X(P), Y0 = v.Y(f(P)), X1 = v.X(P + .001), Y1 = v.Y(f(P) + .47 * .001);
    const k1 = ease.inOutCubic(prog(t, q.paso - .15, q.paso + .4)), k2 = ease.inOutCubic(prog(t, q.das - .15, q.das + .35));
    c.save(); c.globalAlpha = aE; c.lineCap = "round";
    c.strokeStyle = rgba(CREMA, .8); c.lineWidth = 4; c.setLineDash([12, 9]); linea(c, X0, Y0 + 8, lerp(X0, X1, k1), Y0 + 8); c.setLineDash([]);
    c.strokeStyle = AGUA; c.lineWidth = 8; if (k2 > .01) linea(c, X1, Y0 + 8, X1, lerp(Y0 + 8, Y1, k2));
    c.restore();
    lectura(c, "1 m", "", (X0 + X1) / 2, Y0 + 82, 54, CREMA, aE * smooth(prog(t, q.paso, q.paso + .3)));
    lectura(c, "47 cm", "", X1 + 28, (Y0 + Y1) / 2 + 22, 60, AGUA, aE * smooth(prog(t, q.das, q.das + .3)), "left");
  }
  // La pendiente, el número, se queda mientras la cámara se aleja y mientras caminas (cambia con el suelo).
  const aN = ventana(t, q.pend - .05, q.pero - .3, .25, .4);
  if (aN > .01) {
    const caminando = t > q.tedice - .1;
    const val = caminando ? der(fn, L0.x) : .47;
    const ang = Math.atan(val);
    const X = caminando ? XL + Math.cos(ang) * 150 * Math.sign(val || 1) + (val < 0 ? 40 : -10) : (t < q.roza ? 760 : 540 + 260);
    const Y = caminando ? YL - 170 : (t < q.roza ? 560 : 640);
    const sube = (1 - ease.outCubic(prog(t, q.pend - .05, q.pend + .4))) * 30;
    lectura(c, caminando ? signo(val) : "0.47", "", X, Y + sube, caminando ? 70 : 96, AGUA, aN);
  }
  // «Y hacia dónde es abajo»: la flecha a lo largo del tablón.
  const aF = ventana(t, q.abajo - .1, q.pero + .3, .2, .4);
  if (aF > .01) {
    const m = der(fn, L0.x), d = m > 0 ? -1 : 1, ux = d / Math.sqrt(1 + m * m), uy = d * m / Math.sqrt(1 + m * m);   // uy: cuánto sube (negativo: baja)
    const k = ease.outCubic(prog(t, q.abajo - .1, q.abajo + .4)), L = 230 * k;
    c.save(); c.globalAlpha = aF; flecha(c, XL + ux * 40, YL - uy * 40 - 26, XL + ux * (40 + L), YL - uy * (40 + L) - 26, AGUA, 8, 34); c.restore();
  }

  // ===== el fantasma: le cree a la recta demasiado lejos =====
  const aG = ventana(t, q.sile - .1, q.vacio + .9, .3, .5);
  if (aG > .01) {
    const m = der(f, P2), xEnd = P2 - 1.12;
    const pA = ease.inOutSine(prog(t, q.sile, q.manda - .1));
    let xg = lerp(P2, xEnd, pA), zg = f(P2) + m * (xg - P2);
    const pC = prog(t, q.manda - .1, q.manda + .95);
    if (pC > 0) { xg = xEnd - pC * .05; zg = lerp(f(P2) + m * (xEnd - P2), f(xg), pC * pC); }
    fantasma(c, v.X(xg), v.Y(zg), u * 1.25, aG * (1 - smooth(prog(t, q.vacio + .4, q.vacio + .9)) * .9));
    // El golpe: polvo al caer.
    const tc = q.manda + .95;
    if (t > tc) {
      const e = t - tc, r = azar(88);
      for (let i = 0; i < 18; i++) {
        const a = Math.PI * (1 + r()), sp = 60 + r() * 140, X = v.X(xEnd - .05) + Math.cos(a) * sp * e * 1.6, Y = v.Y(f(xEnd - .05)) + Math.sin(a) * sp * e * .7 - 10;
        luz(c, X, Y, 30 + e * 50, CREMA, .25 * Math.exp(-e * 2.2));
      }
    }
  }

  // ===== la IA: de noche, solo su luz =====
  const aOsc = oscuro;
  if (aOsc > .01) {
    const R = lerp(330, 620, smooth(prog(t, q.millones, q.valle))) * (1 + destello(t) * .75);
    const g = c.createRadialGradient(XL, YL - u * .3, R * .25, XL, YL - u * .3, R);
    g.addColorStop(0, "rgba(5,4,4,0)"); g.addColorStop(1, `rgba(5,4,4,${aOsc})`);
    c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
    luz(c, XL, YL - u * .3, 340 * (1 + destello(t) * .6), "#FFE2B4", .2 * destello(t) * aOsc);
    linterna(c, XL, YL, u, aOsc, t);
  }
  // Bruma cercana: jirones que pasan rápido entre la cámara y el monte (la noche con niebla).
  const wN = ventana(t, q.vacio - .3, q.valle + 1.2, 1.2, 1.8);
  bruma(c, t, (wN * 1.15 + .85 * (1 - wN)) * lerp(.35, 1, revela), XL, YL - u * .3, aLuz);
  // Las huellas: cada paso deja una brasa diminuta de luz (se ven en la oscuridad).
  if (t > q.paso1) {
    let n = 0; while (n < SALTOS_IA.length && t > SALTOS_IA[n] + .1) n++;
    const aH = 1 - smooth(prog(t, DURACION - 1.4, DURACION - .3));
    c.save();
    for (let i = 0; i < n; i++) {
      const x = RUTA[i], X = v.X(x), Y = v.Y(E(x));
      const viejo = clamp((t - SALTOS_IA[i]) / 1.2);
      c.fillStyle = rgba(CREMA, (.75 - viejo * .35) * aH); c.beginPath(); c.arc(X, Y - 3, 4.5, 0, 6.29); c.fill();
    }
    c.restore();
  }
  // El tablón de la IA: lo único que tiene. Se mide al llegar; en los saltos se apaga y se vuelve a medir.
  const aTI = ventana(t, q.der2 - .1, q.esque - .4, .3, .6);
  if (aTI > .01) {
    const sinMedir = t > q.paso1 - .1 && t < q.medir - .05;                          // después del primer paso, aún no vuelve a medir
    const desdeLlegada = L0.ultimo > 0 ? t - L0.ultimo : 9;
    const rapido = t > q.millones - .2;
    const a = aTI * (1 - L0.aire) * (sinMedir ? smooth(prog(t, q.medir - .25, q.medir)) * 0 + (1 - smooth(prog(t, q.paso1 - .1, q.paso1 + .05))) : 1) * (rapido ? lerp(.5, 1, clamp(desdeLlegada / .12)) : 1);
    const h = mitad(rapido ? lerp(380, 200, smooth(prog(t, q.millones, q.valle))) : 380, cam.s, mL);
    tangente(c, v, fn, L0.x, L0.x - h, L0.x + h, 14, a, null);
    // El aviso al medir: una onda AGUA.
    for (const tm of [q.der2, q.medir, q.paso2 + .42, q.otro2 + .4]) {
      const e = t - tm; if (e < 0 || e > .9) continue;
      c.save(); c.globalAlpha = aTI * (1 - e / .9) * .6; c.strokeStyle = AGUA; c.lineWidth = 4;
      c.beginPath(); c.ellipse(XL, YL, 60 + e * 300, (60 + e * 300) * .45, 0, 0, 6.29); c.stroke(); c.restore();
    }
    // «hacia dónde baja el suelo»: la flecha.
    const aFl = ventana(t, q.hacia2 - .05, q.paso1 - .1, .2, .25);
    if (aFl > .01) {
      const d = mL > 0 ? -1 : 1, n = Math.sqrt(1 + mL * mL), k = ease.outCubic(prog(t, q.hacia2, q.hacia2 + .5));
      c.save(); c.globalAlpha = aFl; flecha(c, XL + d * 40 / n, YL - mL * d * 40 / n - 24, XL + d * (40 + 220 * k) / n, YL - mL * d * (40 + 220 * k) / n - 24, AGUA, 8, 34); c.restore();
    }
    // La derivada que mide, en número.
    lectura(c, signo(mL), "", XL + 250, YL - 250 * Math.min(1.2, Math.abs(mL)) - 60, 64, AGUA, aTI * ventana(t, q.der2, q.paso1 - .2, .3, .3));
  }
  // «Uno chiquito»: el tamaño del paso, h.
  const aHh = ventana(t, q.uno - .1, q.vuelve + .1, .25, .3);
  if (aHh > .01) {
    const Xa = v.X(RUTA[0]), Xb = v.X(RUTA[1]), Yb = Math.max(v.Y(E(RUTA[0])), v.Y(E(RUTA[1]))) + 60;
    c.save(); c.globalAlpha = aHh; c.strokeStyle = CREMA; c.lineWidth = 3;
    linea(c, Xa, Yb, Xb, Yb); linea(c, Xa, Yb - 12, Xa, Yb + 12); linea(c, Xb, Yb - 12, Xb, Yb + 12);
    c.font = serif(84, true); c.fillStyle = CREMA; c.textAlign = "center"; c.fillText("h", (Xa + Xb) / 2, Yb + 84); c.restore();
  }
  // El error: la altura. Una plomada BRASA hasta el cero y su lectura.
  const aErr = ventana(t, q.error, q.esque + .6, .3, .8);
  if (aErr > .01) {
    const z = fn(L0.x) + L0.arco;
    c.save(); c.globalAlpha = aErr * .7; c.strokeStyle = BRASA; c.lineWidth = 3; c.setLineDash([4, 8]);
    linea(c, XL, YL + 10, XL, v.Y(0)); c.setLineDash([]); linea(c, XL - 14, v.Y(0), XL + 14, v.Y(0)); c.restore();
    const XR = clamp(XL - 52, 230, 900);
    const sube = 64 * smooth(prog(t, q.poreso, q.poreso + .5));   // cuando cruza la recta larga, la lectura se aparta hacia arriba
    lectura(c, E(L0.x).toFixed(2), "", XR, YL - u + 6 - sube, 58, BRASA, aErr * (1 - smooth(prog(t, q.esque - .4, q.esque + .2))), "right");
    void z;
  }
  // ===== el paso gigante: la misma recta, 65 veces más lejos =====
  const aB = ventana(t, q.poreso - .1, q.lentaE + .2, .3, .6);
  if (aB > .01) {
    const m = der(E, X0), k = ease.inOutCubic(prog(t, q.poreso + .1, q.poreso + .8));
    const xb = lerp(X0, XG, k);
    tangente(c, v, E, X0, xb, X0 + .05, 11, aB * .9, null);
    // A dónde prometía la recta: muy abajo, bajo el cero. Y a dónde llega de verdad.
    const pS = prog(t, q.poreso + .55, q.pasitos2 + .62), e = ease.inOutSine(pS);
    const xs = lerp(X0, XG, e), zs = lerp(E(X0), E(XG), e) + Math.sin(Math.PI * pS) * .75;
    fantasma(c, v.X(xs), v.Y(zs), u, aB * smooth(prog(t, q.poreso + .2, q.poreso + .5)));
    const aP = aB * smooth(prog(t, q.pasitos2 + .58, q.pasitos2 + .95));
    if (aP > .01) {
      c.save(); c.globalAlpha = aP; c.fillStyle = AGUA; c.beginPath(); c.arc(v.X(XG), v.Y(PRED_G), 11, 0, 6.29); c.fill(); c.restore();
      hueco(c, v.X(XG) + 26, v.Y(PRED_G), v.Y(E(XG)) + 6, aP);
      lectura(c, E(XG).toFixed(2), "", v.X(XG) + 60, v.Y(E(XG)) - u - 10, 58, BRASA, aP, "left");
    }
    void m;
  }

  // ===== las frases =====
  frase(c, t, -.3, 3.0, ["cualquier curva, ", { s: "de cerca", it: true }, ","], 1430, 80);
  frase(c, t, q.recta - .25, 4.3, ["es una ", { s: "recta", it: true, color: AGUA }], 1430, 96);
  frase(c, t, q.rampa - .05, q.sabemos + .6, ["es una ", { s: "rampa", it: true, color: AGUA }], 1470, 96);
  frase(c, t, q.pend - .05, q.roza - .2, ["su ", { s: "pendiente", it: true }], 1470, 96);
  frase(c, t, q.llama - .15, q.tedice - .1, ["se llama ", { s: "derivada", it: true }], 1470, 104);
  frase(c, t, q.larecta - .1, q.sile - .15, ["solo dice la verdad ", { s: "de cerca", it: true }], 1470, 80);
  frase(c, t, q.merror - .1, q.sinver + .5, ["una montaña de ", { s: "error", it: true }], 1470, 90);
  frase(c, t, q.unico + .3, q.asi - .2, ["solo tiene la ", { s: "derivada", it: true }], 1470, 88);
  frase(c, t, q.poreso - .05, q.lentaE + .2, ["aprende a ", { s: "pasitos", it: true }], 560, 96);
  // La lupa de la cámara: cuánto te acercaste (la escala real del plano).
  const aZ = ventana(t, .05, 4.6, .1, .5) + ventana(t, q.acer - .1, q.roza + 2.2, .3, .5);
  if (aZ > .01) {
    const zz = cam0.s / (t < 6 ? s1 : 360);
    lectura(c, `×${zz < 9.95 ? zz.toFixed(1) : Math.round(zz).toLocaleString("en-US")}`, "", 64, 262, 50, CREMA, aZ * .8, "left");
  }

  // ===== el renglón =====
  const aR = smooth(prog(t, q.esque - .05, q.esque + .4));
  if (aR > .01) {
    const RENGLON: Trazo[] = [{ s: "f(x + h)", it: true }, { s: " ≈ ", it: false }, { s: "f(x)", it: true }, { s: " + ", it: false }, { s: "f′(x)", it: true, color: AGUA }, { s: "·h", it: true }];
    // Bruma oscura detrás del renglón: que la sierra de atrás no compita con la letra.
    c.save(); c.translate(540, 700); c.scale(1, .32);
    const gb = c.createRadialGradient(0, 0, 0, 0, 0, 640); gb.addColorStop(0, `rgba(8,7,6,${.62 * aR})`); gb.addColorStop(.6, `rgba(8,7,6,${.4 * aR})`); gb.addColorStop(1, "rgba(8,7,6,0)");
    c.fillStyle = gb; c.fillRect(-640, -640, 1280, 1280); c.restore();
    const cajas = renglon(c, t, q.esque + .05, q.solo3 + .7, RENGLON, 680, 112, aR);
    if (cajas.length && t > q.cerca3 - .2) {
      const b = cajas[1], x = (b.x0 + b.x1) / 2, y = 680 - 112 * .27, a = smooth(prog(t, q.cerca3 - .2, q.cerca3 + .3)) * aR;
      luz(c, x, y, 80, BRASA, .4 * a * (1 + Math.sin(t * 3.5) * .2));
      c.save(); c.globalAlpha = a; c.strokeStyle = BRASA; c.lineWidth = 3; c.beginPath(); c.arc(x, y, Math.max(26, (b.x1 - b.x0) * .42), 0, 6.29); c.stroke(); c.restore();
    }
    frase(c, t, q.cerca3 - .1, DURACION + 1, ["si ", { s: "h", it: true }, " es chiquita"], 860, 70, { color: rgba(CREMA, .85) });
  }

  vineta(c, 1);
  const fin = 1 - smooth(prog(t, DURACION - 1.2, DURACION - .1));
  cabecera(c, t, 3, DURACION, lerp(.45, 1, smooth(prog(t, 0, .6))) * fin);
  if (fin < 1) { c.fillStyle = `rgba(0,0,0,${(1 - fin) * .85})`; c.fillRect(0, 0, 1080, 1920); }
  void GRIS; void ULT;
}

export const Pieza: React.FC = () => <Lienzo dibuja={dibuja} preparar={prepara} fondo={FONDO} />;
