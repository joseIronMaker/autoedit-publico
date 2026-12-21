// Capítulo 14 de «Cálculo, el idioma del cambio»: «aplanar la curva» salió de una ecuación.
// Una ciudad de noche con EXACTAMENTE 1000 ventanas; cada ventana es una persona: CREMA sana (S), BRASA enferma (I), AGUA
// recuperada (R). Todo sale de integrar el modelo SIR (Kermack y McKendrick, 1927) con RK4, paso de 0.05 días:
//   dS/dt = −βSI · dI/dt = βSI − γI · dR/dt = γI,  γ = 0.1 por día (se recupera 1 de cada 10 al día), una sola persona
//   enferma el día 0 (I₀ = 1/1000).
//   Corrida normal: β = 0.30 (R₀ = 3) → pico de 301 enfermos a la vez, el día 38.
//   Corrida aplanada: β = 0.16 (R₀ = 1.6) → pico de 82, el día 100: más bajo y más ancho.
//   La línea de camas está en 120 (12% de la ciudad): la normal la rebasa y la aplanada no; eso lo dice la integración.
// Las ventanas se encienden por un orden fijo (una permutación sembrada): la ventana de rango r está enferma si
// N·(1 − S) > r y recuperada si N·R > r. Así, en cada cuadro, hay justo round(N·S), round(N·I) y round(N·R) de cada color,
// y ninguna parpadea. Cuando la ciudad se reparte en tres torres, las torres cuentan lo mismo y cada contagio o
// recuperación es una ventana que vuela de una torre a otra en el cuadro en que la cuenta cambia.
// El pico llega cuando S baja de γ/β = 1/3 (la raya AGUA en la torre de los sanos): ahí dI/dt = I·(βS − γ) = 0.
// Los «modelos más finos»: cada edificio con su propia corrida (β de 0.13 a 0.23, arranques distintos), integradas igual.
import React from "react";
import { azar } from "../../kit";
import { cue, Lienzo, mono, serif } from "../../marca";
import type { Trazo } from "../calculo";
import { AGUA, BRASA, cabecera, clamp, CREMA, ease, FONDO, fondo, frase, lerp, luz, prog, renglon, respira, rgba, smooth, vineta } from "../calculo";
import palabras from "./palabras.json";
import duracion from "./duracion.json";

export const DURACION = duracion.dur;
const T = cue(palabras);
type Ctx = CanvasRenderingContext2D;
const FPS = 30;

const q = {
  rep: T("repetía").s, hay: T("hay que aplanar").s, apl: T("aplanar").s, curva1: T("hay que aplanar la curva").e,
  casi: T("casi nadie").s, curva2: T("de dónde salía esa curva").e,
  salia: T("salía de unas").s, ecs: T("ecuaciones de hace").s, anios: T("cien años").e,
  divide: T("divide una ciudad").s, grupos: T("tres grupos").s, gS: T("los que se pueden contagiar").s, gI: T("los enfermos y").s,
  gR: T("los que ya se recuperaron").s, gRe: T("ya se recuperaron").e,
  nadie: T("nadie dice").s, manana: T("mañana").e, solo: T("solo hay reglas").s, cambia: T("cómo cambia cada").s, hoy: T("cada grupo hoy").e,
  contag: T("contagios nuevos").s, encu: T("cuántos encuentros").s, sanos: T("entre sanos y enfermos").s, sanosE: T("entre sanos y enfermos").e,
  ycada: T("y cada día").s, parte: T("una parte de los enfermos").s, recupera: T("se recupera").e,
  tres: T("tres reglas de cambio").s, enred: T("enredadas").s, sistema: T("un sistema de ecuaciones").s, difs: T("ecuaciones diferenciales").e,
  dejas: T("lo dejas correr").s, princ: T("al principio").s, disparan: T("se disparan").s,
  pero: T("pero cada contagiado").s, menos: T("un sano menos").e, agotan: T("los encuentros se agotan").s, agotanE: T("se agotan").e,
  lacurva: T("la curva llega").s, pico: T("su pico").s, baja: T("y baja").s, bajaE: T("y baja").e,
  aplanarla: T("y aplanarla").s, gente: T("la gente se encuentra").s, regla: T("la regla cambia").s, reglaE: T("la regla cambia").e,
  elpico: T("el pico baja").s, estira: T("se estira").s, estiraE: T("se estira").e,
  notrata: T("no se trata").s, sino: T("sino de que").s, todos: T("todos a la vez").s, camas: T("las camas").s, camasE: T("las camas").e,
  modelo: T("el modelo lo publicaron").s, kerm: T("kermack").s, mck: T("mckendrick").s, anio: T("mil novecientos veintisiete").s,
  anioE: T("mil novecientos veintisiete").e,
  finos: T("los de verdad").s, finosE: T("más finos").e, corazon: T("pero el corazón").s, mismo: T("es el mismo").e,
  predecir: T("no se puede predecir").s, persona: T("cada persona").e,
  ciudad: T("pero sí cómo cambia").s, entera: T("una ciudad entera").e,
  esa: T("esa curva no era").s, dibujoE: T("un dibujo").e, era: T("era una ecuación").s, fin: palabras[palabras.length - 1].e,
};

// ---------- el modelo SIR, integrado con RK4 ----------
const N = 1000, GAMMA = .1, BETA = .3, BETA_PLANA = .16, CAMAS = .12, DIAS = 220, PASO = .05;
type Corrida = { beta: number; S: Float64Array; I: Float64Array; R: Float64Array; pico: number; picoI: number };
function integra(beta: number, n0 = N): Corrida {
  const n = Math.ceil((DIAS + 40) / PASO) + 2, h = PASO;
  const S = new Float64Array(n), I = new Float64Array(n), R = new Float64Array(n);
  let s = 1 - 1 / n0, i = 1 / n0, r = 0;
  const fS = (s: number, i: number) => -beta * s * i, fI = (s: number, i: number) => beta * s * i - GAMMA * i, fR = (i: number) => GAMMA * i;
  for (let k = 0; k < n; k++) {
    S[k] = s; I[k] = i; R[k] = r;
    const a1 = fS(s, i), b1 = fI(s, i), c1 = fR(i);
    const a2 = fS(s + h / 2 * a1, i + h / 2 * b1), b2 = fI(s + h / 2 * a1, i + h / 2 * b1), c2 = fR(i + h / 2 * b1);
    const a3 = fS(s + h / 2 * a2, i + h / 2 * b2), b3 = fI(s + h / 2 * a2, i + h / 2 * b2), c3 = fR(i + h / 2 * b2);
    const a4 = fS(s + h * a3, i + h * b3), b4 = fI(s + h * a3, i + h * b3), c4 = fR(i + h * b3);
    s += h / 6 * (a1 + 2 * a2 + 2 * a3 + a4); i += h / 6 * (b1 + 2 * b2 + 2 * b3 + b4); r += h / 6 * (c1 + 2 * c2 + 2 * c3 + c4);
  }
  let pk = 0; for (let k = 1; k < n; k++) if (I[k] > I[pk]) pk = k;
  return { beta, S, I, R, pico: pk * PASO, picoI: I[pk] };
}
const cache = new Map<number, Corrida>();
/** La corrida de una β cualquiera (también las intermedias mientras la curva se aplana): se integra la primera vez. */
function corrida(beta: number) {
  const b = Math.round(beta * 4000) / 4000;
  let c = cache.get(b); if (!c) { c = integra(b); cache.set(b, c); }
  return c;
}
function en(c: Corrida, tau: number) {
  const x = clamp(tau, 0, DIAS + 35) / PASO, k = Math.floor(x), u = x - k;
  return { S: lerp(c.S[k], c.S[k + 1], u), I: lerp(c.I[k], c.I[k + 1], u), R: lerp(c.R[k], c.R[k + 1], u) };
}

/** Curva monótona por puntos clave (Fritsch–Carlson): el tiempo del modelo avanza sin pasarse ni regresar. */
function tramo(t: number, K: [number, number][]) {
  if (t <= K[0][0]) return K[0][1];
  if (t >= K[K.length - 1][0]) return K[K.length - 1][1];
  let i = 0; while (t > K[i + 1][0]) i++;
  const d = (j: number) => (K[j + 1][1] - K[j][1]) / (K[j + 1][0] - K[j][0]);
  const m = (j: number) => { if (j === 0 || j === K.length - 1) return 0; const a = d(j - 1), b = d(j); return a * b <= 0 ? 0 : 2 / (1 / a + 1 / b); };
  const h = K[i + 1][0] - K[i][0], s = (t - K[i][0]) / h, m0 = m(i) * h, m1 = m(i + 1) * h, y0 = K[i][1], y1 = K[i + 1][1];
  const s2 = s * s, s3 = s2 * s;
  return (2 * s3 - 3 * s2 + 1) * y0 + (s3 - 2 * s2 + s) * m0 + (-2 * s3 + 3 * s2) * y1 + (s3 - s2) * m1;
}
function ventanaT(t: number, a: number, b: number, fi = .35, fo = .35) { return smooth(prog(t, a - fi, a)) * (1 - smooth(prog(t, b, b + fo))); }
function linea(c: Ctx, ax: number, ay: number, bx: number, by: number) { c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.stroke(); }

// ---------- la gráfica: días en x, enfermos a la vez en y ----------
const GX0 = 100, GX1 = 960;
// El marco vertical de la gráfica: sobre la ciudad (base 900) o, mientras corre en las torres, más arriba (base 640).
let GY0 = 900, GK = 1625;
function marco(y0: number, k: number) { GY0 = y0; GK = k; }
const gx = (d: number) => GX0 + (d / DIAS) * (GX1 - GX0), gy = (i: number) => GY0 - i * GK;

// ---------- la ciudad ----------
const CPX = 13, CPY = 17, VW = 9, VH = 12, MARG = 9, SUELO = 1450, LOBBY = 20;
type Edificio = { x: number; w: number; cols: number; rows: number; extra: number; izq: boolean; base: number; tono: number; tanque: number; antena: number; v: number[] };
type Ventana = { x: number; y: number; b: number; tono: number };
type Silueta = { x: number; w: number; top: number; g: number };
type Vuelo = { f: number; de: number; a: number; idx: number };
type Mundo = {
  ed: Edificio[]; ven: Ventana[]; atras: Silueta[]; orden: Int32Array; rango: Int32Array; rangoEd: Int32Array;
  normal: Corrida; plana: Corrida; corEd: Corrida[]; retraso: number[]; picoN: number; picoP: number;
  F0: number; nInf: Int32Array; nRec: Int32Array; vuelos: Vuelo[]; destino: Float32Array; demora: Float32Array;
  aI: Float32Array; aR: Float32Array; estrella: number; cero: number;
};

function creaCiudad() {
  const r = azar(2020);
  const ed: Edificio[] = [];
  let x = 44;
  for (;;) {
    const cols = 3 + Math.floor(r() * 6), w = 2 * MARG + (cols - 1) * CPX + VW;
    if (x + w > 1036) break;
    ed.push({ x, w, cols, rows: 0, extra: 0, izq: r() < .5, base: .3 + r() * .7, tono: r(), tanque: r(), antena: r(), v: [] });
    x += w + 5 + Math.floor(r() * 13);
  }
  // Exactamente 1000 ventanas: alturas proporcionales y el resto en un piso parcial (un penthouse) arriba.
  let lo = 5, hi = 60;
  const suma = (K: number) => ed.reduce((s, e) => s + e.cols * clamp(Math.round(e.base * K), 8, 27), 0);
  for (let k = 0; k < 40; k++) { const mid = (lo + hi) / 2; if (suma(mid) <= N) lo = mid; else hi = mid; }
  for (const e of ed) e.rows = clamp(Math.round(e.base * lo), 8, 27);
  let falta = N - ed.reduce((s, e) => s + e.cols * e.rows, 0);
  const altos = [...ed].sort((a, b) => b.rows - a.rows);
  for (const e of altos) { if (falta <= 0) break; const k = Math.min(falta, e.cols - 1); e.extra = k; falta -= k; }
  for (let i = 0; falta > 0; i++) { const e = ed[i % ed.length]; if (e.rows < 27) { const k = Math.min(falta, e.cols); e.rows++; falta -= k; if (k < e.cols) { e.rows--; e.extra = Math.max(e.extra, k); } } }
  const ven: Ventana[] = [];
  ed.forEach((e, b) => {
    for (let row = 0; row <= e.rows; row++) {
      const n = row < e.rows ? e.cols : e.extra;
      for (let k = 0; k < n; k++) {
        const col = row < e.rows ? k : (e.izq ? k : e.cols - 1 - k);
        e.v.push(ven.length);
        ven.push({ x: e.x + MARG + col * CPX, y: SUELO - LOBBY - row * CPY - VH, b, tono: .78 + r() * .22 });
      }
    }
  });
  const atras: Silueta[] = [];
  for (let xx = -60; xx < 1140;) { const w = 70 + r() * 120; atras.push({ x: xx, w, top: 860 + r() * 260, g: r() }); xx += w * (.55 + r() * .4); }
  return { ed, ven, atras };
}

function prepara(): Mundo {
  const { ed, ven, atras } = creaCiudad();
  if (ven.length !== N) throw new Error(`la ciudad tiene ${ven.length} ventanas, no ${N}`);
  // El orden de contagio: una permutación sembrada. La persona 0 (la primera enferma) y la 999 (la que se mira de
  // cerca al final; nunca se contagia: R(∞) < 1 en todas las corridas) se escogen cerca del centro.
  const cerca = (x: number, y: number) => { let k = 0, d = 1e9; ven.forEach((v, i) => { const dd = Math.hypot(v.x - x, v.y - y); if (dd < d) { d = dd; k = i; } }); return k; };
  const cero = cerca(610, 1235), estrella = cerca(450, 1120);
  const resto = ven.map((_, i) => i).filter((i) => i !== cero && i !== estrella);
  const r = azar(1927);
  for (let i = resto.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [resto[i], resto[j]] = [resto[j], resto[i]]; }
  const orden = Int32Array.from([cero, ...resto, estrella]), rango = new Int32Array(N);
  orden.forEach((w, k) => (rango[w] = k));
  const normal = integra(BETA), plana = integra(BETA_PLANA);
  cache.set(BETA, normal); cache.set(BETA_PLANA, plana);
  // Los modelos «finos»: cada edificio con su corrida y su arranque. Dentro del edificio, el mismo orden.
  const rangoEd = new Int32Array(N), corEd: Corrida[] = [], retraso: number[] = [];
  ed.forEach((e) => {
    [...e.v].sort((a, b) => rango[a] - rango[b]).forEach((w, k) => (rangoEd[w] = k));
    corEd.push(integra(.13 + r() * .1, e.v.length)); retraso.push(r() * 45);
  });
  // Las torres: cuántos hay en cada grupo en cada cuadro, y un vuelo por cada persona que cambia de grupo.
  const F0 = Math.floor((q.gS - .6) * FPS), F1 = Math.ceil((q.aplanarla + 2) * FPS);
  const nInf = new Int32Array(F1 - F0 + 1), nRec = new Int32Array(F1 - F0 + 1), vuelos: Vuelo[] = [];
  for (let f = F0; f <= F1; f++) {
    const e = en(normal, tauTorre(f / FPS, normal.pico)), k = f - F0;
    nInf[k] = Math.round(N * (1 - e.S)); nRec[k] = Math.round(N * e.R);
    if (k === 0) continue;
    const dI = nInf[k] - nInf[k - 1], dR = nRec[k] - nRec[k - 1];
    const nS = N - nInf[k], nI = nInf[k] - nRec[k];
    for (let j = 0; j < Math.abs(dI); j++) vuelos.push(dI > 0 ? { f, de: 0, a: 1, idx: nS + j } : { f, de: 1, a: 0, idx: nI + j });
    for (let j = 0; j < Math.abs(dR); j++) vuelos.push(dR > 0 ? { f, de: 1, a: 2, idx: nI + j } : { f, de: 2, a: 1, idx: nRec[k] + j });
  }
  const demora = new Float32Array(N);
  ven.forEach((v, i) => (demora[i] = (v.x - 40) / 1000 * .55 + azar(i * 31 + 7)() * .18));
  return {
    ed, ven, atras, orden, rango, rangoEd, normal, plana, corEd, retraso, picoN: normal.pico, picoP: plana.pico,
    F0, nInf, nRec, vuelos, destino: new Float32Array(0), demora, aI: new Float32Array(N), aR: new Float32Array(N), estrella, cero,
  };
}

// ---------- el tiempo del modelo en cada tramo ----------
const TAU_G = 30;                 // el día en que se reparte la ciudad: 652 sanos, 206 enfermos, 142 recuperados
/** Torres: el día 30, que avanza despacio mientras se explican las reglas; luego vuelve a 0 y corre. */
/** Avanza a saltos: cada ~1 s pasa un pedazo de día y los contagios y las recuperaciones salen en tanda. */
const pasos = (u: number, n: number) => { const x = clamp(u) * n, k = Math.floor(x), f = x - k; return Math.min(1, (k + ease.inOutCubic(clamp(f / .45))) / n); };
const AVANCE = 3.5;
function tauTorre(t: number, picoN: number) {
  if (t < q.solo + .2) return TAU_G;
  if (t < q.dejas - .8) return TAU_G + AVANCE * pasos(prog(t, q.solo + .2, q.dejas - .8), 18);
  if (t < q.dejas + .2) return lerp(TAU_G + AVANCE, 0, ease.inOutCubic(prog(t, q.dejas - .8, q.dejas + .2)));
  return tramo(t, [[q.dejas + .2, 0], [q.dejas + .9, 8], [q.disparan + .1, 25], [q.menos, 32], [q.agotanE, 35.6], [q.pico + .05, picoN], [q.bajaE, 46], [q.aplanarla - .6, 82], [q.aplanarla - .3, 95]]);
}
const TAU_FIN_TORRE = 95;

type Est = { tipo: "global"; c: Corrida; tau: number } | { tipo: "edificios"; tau: number };
/** Qué corrida y qué día muestra la ciudad en el instante t. */
function estado(t: number, m: Mundo): Est {
  // Gancho: corre la normal; al decir «aplanar», β baja a 0.16 y la curva se aplana. Luego se rebobina.
  if (t < q.gS - .3) {
    if (t < q.casi) {
      const b = lerp(BETA, BETA_PLANA, ease.inOutCubic(prog(t, q.apl - .1, q.curva1 + .05)));
      const tau = tramo(t, [[.12, 0], [q.apl - .1, 92], [q.curva1 + .15, DIAS]]);
      return { tipo: "global", c: corrida(b), tau };
    }
    if (t < q.divide) return { tipo: "global", c: m.plana, tau: lerp(DIAS, 0, ease.inOutCubic(prog(t, q.casi + .05, q.curva2 - .05))) };
    return { tipo: "global", c: m.normal, tau: lerp(0, TAU_G, ease.inOutCubic(prog(t, q.divide + .15, q.grupos + .6))) };
  }
  if (t < q.aplanarla - .2) return { tipo: "global", c: m.normal, tau: TAU_G };   // las ventanas que todavía no vuelan
  // De regreso en la ciudad: el día del pico de la normal, y luego β baja y la ciudad se queda en el pico de cada curva.
  if (t < q.notrata) {
    if (t < q.regla - .15) return { tipo: "global", c: m.normal, tau: lerp(TAU_FIN_TORRE, m.picoN, ease.inOutCubic(prog(t, q.aplanarla + 1.4, q.aplanarla + 2.1))) };
    const c = corrida(lerp(BETA, BETA_PLANA, betaK(t)));
    return { tipo: "global", c, tau: c.pico };
  }
  // La aplanada, de principio a fin: pasa por su pico al decir «todos a la vez».
  if (t < q.modelo - .6) return { tipo: "global", c: m.plana, tau: tramo(t, [[q.notrata, m.picoP], [q.notrata + .6, 0], [q.todos + .1, m.picoP], [q.camasE + .1, DIAS]]) };
  if (t < q.finos - .1) return { tipo: "global", c: m.plana, tau: lerp(DIAS, 0, ease.inOutCubic(prog(t, q.modelo - .55, q.modelo + .35))) };
  if (t < q.predecir + 1.5) return { tipo: "edificios", tau: tramo(t, [[q.finos + .1, 0], [q.mismo + .2, DIAS]]) };
  return { tipo: "global", c: m.plana, tau: tramo(t, [[q.ciudad + .15, 0], [q.entera + .4, DIAS]]) };
}
const betaK = (t: number) => ease.inOutCubic(prog(t, q.regla - .15, q.estiraE - .1));

/** Para cada ventana, cuánto está enferma (aI) y cuánto recuperada (aR). Exacto: la cuenta redondeada de cada color. */
function calculaVentanas(m: Mundo, e: Est) {
  if (e.tipo === "global") {
    const s = en(e.c, e.tau), inf = N * (1 - s.S), rec = N * s.R;
    for (let w = 0; w < N; w++) { const r = m.rango[w]; m.aI[w] = clamp(inf - r); m.aR[w] = clamp(rec - r); }
  } else {
    m.ed.forEach((ed, b) => {
      const n = ed.v.length, s = en(m.corEd[b], e.tau - m.retraso[b]), antes = e.tau < m.retraso[b];
      const inf = antes ? 0 : n * (1 - s.S), rec = antes ? 0 : n * s.R;
      for (const w of ed.v) { const r = m.rangoEd[w]; m.aI[w] = clamp(inf - r); m.aR[w] = clamp(rec - r); }
    });
  }
}

// ---------- color de cada persona ----------
const C_RGB = [236, 229, 216], B_RGB = [226, 115, 63], A_RGB = [124, 194, 190];
function color(aI: number, aR: number, alfa: number) {
  const r = lerp(lerp(C_RGB[0], B_RGB[0], aI), A_RGB[0], aR), g = lerp(lerp(C_RGB[1], B_RGB[1], aI), A_RGB[1], aR), b = lerp(lerp(C_RGB[2], B_RGB[2], aI), A_RGB[2], aR);
  return `rgba(${r | 0},${g | 0},${b | 0},${clamp(alfa)})`;
}
/** Una ventana encendida. `det` (0-1) agrega marco, cruceta y cortina cuando la cámara está muy cerca. */
function ventana(c: Ctx, x: number, y: number, w: number, h: number, aI: number, aR: number, tono: number, alfa: number, det = 0) {
  if (alfa <= .01) return;
  const fiebre = aI * (1 - aR);
  if (fiebre > .02) {
    c.fillStyle = rgba(BRASA, .1 * fiebre * alfa); c.fillRect(x - 6, y - 6, w + 12, h + 12);
    c.fillStyle = rgba(BRASA, .16 * fiebre * alfa); c.fillRect(x - 2.5, y - 2.5, w + 5, h + 5);
  }
  c.fillStyle = color(aI, aR, alfa * lerp(lerp(.72, 1, aI), .8, aR) * tono); c.fillRect(x, y, w, h);
  if (det > .01) {
    c.save(); c.globalAlpha = alfa * det;
    const g = c.createLinearGradient(x, y, x + w, y);
    g.addColorStop(0, "rgba(40,28,20,0.55)"); g.addColorStop(.32, "rgba(40,28,20,0.05)"); g.addColorStop(.7, "rgba(255,250,240,0)"); g.addColorStop(1, "rgba(40,28,20,0.4)");
    c.fillStyle = g; c.fillRect(x, y, w, h);
    c.fillStyle = "#1A1511"; c.fillRect(x + w * .47, y, w * .06, h); c.fillRect(x, y + h * .42, w, h * .05);
    c.strokeStyle = "#1A1511"; c.lineWidth = w * .07; c.strokeRect(x, y, w, h);
    c.fillStyle = "rgba(230,220,205,0.25)"; c.fillRect(x - w * .06, y + h, w * 1.12, h * .05);
    c.restore();
  }
}

// ---------- dibujar la ciudad ----------
function ciudad(c: Ctx, t: number, m: Mundo, o: { edificios: number; ventanas: number; reflejo: number; det?: number; foco?: number; oculta?: (w: number) => boolean }) {
  const A = o.edificios;
  if (A > .01) {
    c.save(); c.globalAlpha = A;
    for (const s of m.atras) {
      const g = c.createLinearGradient(0, s.top, 0, SUELO);
      g.addColorStop(0, s.g < .5 ? "#17130F" : "#14110E"); g.addColorStop(1, "#0C0A09");
      c.fillStyle = g; c.fillRect(s.x, s.top, s.w, SUELO - s.top + 2);
    }
    for (const e of m.ed) {
      const top = SUELO - LOBBY - (e.rows - 1) * CPY - VH - MARG;
      const g = c.createLinearGradient(0, top, 0, SUELO);
      const tono = 30 + e.tono * 10;
      g.addColorStop(0, `rgb(${tono + 6},${tono},${tono - 6})`); g.addColorStop(1, "#110E0C");
      c.fillStyle = g; c.fillRect(e.x, top, e.w, SUELO - top);
      if (e.extra > 0) {
        const wx = (e.extra - 1) * CPX + VW + 2 * MARG, px = e.izq ? e.x : e.x + e.w - wx;
        c.fillRect(px, top - CPY, wx, CPY + 2);
        c.fillStyle = rgba(CREMA, .07); c.fillRect(px, top - CPY, wx, 2);
      }
      c.fillStyle = rgba(CREMA, .08); c.fillRect(e.x, top, e.w, 2); c.fillRect(e.x, top, 2, SUELO - top);
      // Azotea: tinaco o antena, en silueta.
      if (e.tanque < .45) { c.fillStyle = "#16120F"; const tx = e.x + e.w * (.2 + e.tanque); c.fillRect(tx, top - 22, 18, 22); c.fillRect(tx - 2, top - 25, 22, 4); }
      else if (e.antena > .55) { c.strokeStyle = "#1C1713"; c.lineWidth = 2; linea(c, e.x + e.w * .7, top, e.x + e.w * .7, top - 40 - e.antena * 30); }
      // Entrada: la planta baja, con su puerta apenas encendida.
      c.fillStyle = "rgba(10,8,7,0.8)"; c.fillRect(e.x + e.w / 2 - 7, SUELO - 16, 14, 16);
    }
    c.restore();
  }
  // Banqueta y calle mojada.
  c.save(); c.globalAlpha = Math.max(A, .3);
  c.fillStyle = "#0B0908"; c.fillRect(-200, SUELO, 1480, 700);
  c.fillStyle = rgba(CREMA, .1); c.fillRect(-200, SUELO, 1480, 3);
  c.restore();
  const V = o.ventanas;
  if (V > .01) {
    for (let w = 0; w < N; w++) {
      if (o.oculta && o.oculta(w)) continue;
      const v = m.ven[w];
      let a = V;
      if (o.foco !== undefined && w !== o.foco) a *= lerp(1, .07, o.det ?? 0);
      ventana(c, v.x, v.y, VW, VH, m.aI[w], m.aR[w], v.tono, a, w === o.foco ? (o.det ?? 0) : 0);
    }
    // Reflejos en el asfalto mojado: se mecen aunque la ciudad esté quieta.
    if (o.reflejo > .01) {
      for (let w = 0; w < N; w++) {
        if (o.oculta && o.oculta(w)) continue;
        const v = m.ven[w], yr = SUELO + 10 + (SUELO - v.y - VH) * .5, dx = Math.sin(t * 1.6 + yr * .045) * 3 + Math.sin(t * 2.7 + v.x * .02) * 1.5;
        c.fillStyle = color(m.aI[w], m.aR[w], .1 * o.reflejo * V * (1 + m.aI[w] * (1 - m.aR[w]) * .8)); c.fillRect(v.x + dx, yr, VW, VH * .45);
      }
    }
  }
}

// ---------- las torres ----------
const TW = [{ x0: 110, cols: 20 }, { x0: 480, cols: 8 }, { x0: 670, cols: 20 }], PT = 15, TV = 11;
const slot = (g: number, k: number) => ({ x: TW[g].x0 + (k % TW[g].cols) * PT + 2, y: SUELO - 10 - (Math.floor(k / TW[g].cols) + 1) * PT + 3 });
const techo = (g: number, n: number) => SUELO - 10 - (n / TW[g].cols) * PT - 6;
const centroT = (g: number) => TW[g].x0 + 2 + ((TW[g].cols - 1) * PT + TV) / 2;
const RGBG = [CREMA, BRASA, AGUA];
const NOMBRE = ["sanos", "enfermos", "recuperados"], LETRA = ["S", "I", "R"];

/** Cuántos hay en cada grupo en el cuadro f y qué vuelos están en el aire. Lo que vuela todavía no cuenta en su destino. */
function torresEn(m: Mundo, t: number) {
  const f = clamp(Math.floor(t * FPS), m.F0, m.F0 + m.nInf.length - 1), k = f - m.F0;
  const n = [N - m.nInf[k], m.nInf[k] - m.nRec[k], m.nRec[k]];
  // Al correr rápido, vuelos más cortos: si no, cientos de ventanas en el aire dejan vacía la torre de origen.
  const FV = Math.round(lerp(13, 7, smooth(prog(t, q.dejas + .2, q.dejas + 1.2))));
  let lo = 0, hi = m.vuelos.length;
  while (lo < hi) { const mid = (lo + hi) >> 1; if (m.vuelos[mid].f <= f - FV) lo = mid + 1; else hi = mid; }
  const aire: Vuelo[] = [];
  for (let i = lo; i < m.vuelos.length && m.vuelos[i].f <= f; i++) aire.push(m.vuelos[i]);
  const llega = [0, 0, 0]; for (const v of aire) llega[v.a]++;
  const vis = n.map((x, g) => Math.max(0, x - llega[g]));
  return { n, vis, aire, FV, f };
}

function cuerpoTorre(c: Ctx, g: number, n: number, alfa: number, sube: number) {
  if (alfa <= .01) return;
  const x0 = TW[g].x0 - 6, w = (TW[g].cols - 1) * PT + TV + 16, top = lerp(SUELO, techo(g, Math.max(n, 0)) - 4, sube);
  c.save(); c.globalAlpha = alfa;
  const gr = c.createLinearGradient(0, top, 0, SUELO);
  gr.addColorStop(0, "#2C251F"); gr.addColorStop(1, "#120F0D");
  c.fillStyle = gr; c.fillRect(x0, top, w, SUELO - top);
  c.fillStyle = rgba(RGBG[g], .35); c.fillRect(x0 - 3, top - 3, w + 6, 3);
  c.fillStyle = rgba(CREMA, .08); c.fillRect(x0, top, 2, SUELO - top);
  c.restore();
}
function ventanasTorre(c: Ctx, g: number, n: number, alfa: number, t: number) {
  if (alfa <= .01 || n <= 0) return;
  const aI = g === 0 ? 0 : 1, aR = g === 2 ? 1 : 0;
  // La torre de los enfermos arde: un pulso de fiebre lento.
  if (g === 1) { const top = techo(1, n), p = .5 + .5 * Math.sin(t * 4.4); luz(c, centroT(1), (top + SUELO) / 2, 220 + n * .8 + 60 * p, BRASA, (.1 + .12 * p) * alfa * clamp(n / 60)); }
  for (let k = 0; k < n; k++) { const p = slot(g, k); ventana(c, p.x, p.y, TV, TV, aI, aR, .92 + ((k * 7919) % 13) / 160, alfa); }
}
function placa(c: Ctx, g: number, cuenta: number, alfa: number) {
  if (alfa <= .01) return;
  const x = centroT(g);
  c.save(); c.globalAlpha = alfa; c.textBaseline = "alphabetic";
  c.font = serif(66, true); const wl = c.measureText(LETRA[g]).width;
  c.font = mono(44); const s = String(cuenta), wc = c.measureText(s).width;
  const x0 = x - (wl + 18 + wc) / 2;
  c.textAlign = "left"; c.font = serif(66, true); c.fillStyle = RGBG[g]; c.fillText(LETRA[g], x0, 1520);
  c.font = mono(44); c.fillStyle = rgba(CREMA, .92); c.fillText(s, x0 + wl + 18, 1518);
  c.textAlign = "center"; c.font = serif(42); c.fillStyle = rgba(RGBG[g], .85); c.fillText(NOMBRE[g], x, 1572);
  c.restore();
}

/** Flecha curva entre dos techos: el flujo de un grupo a otro. Devuelve la cima, para colgar su etiqueta. */
function arco(c: Ctx, ax: number, ay: number, bx: number, by: number, alza: number, alfa: number, grosor = 6, k = 1) {
  const cx = (ax + bx) / 2, cy = Math.min(ay, by) - alza;
  const P = (u: number) => ({ x: (1 - u) ** 2 * ax + 2 * u * (1 - u) * cx + u * u * bx, y: (1 - u) ** 2 * ay + 2 * u * (1 - u) * cy + u * u * by });
  if (alfa > .01 && k > .01) {
    c.save(); c.globalAlpha = alfa; c.strokeStyle = AGUA; c.lineWidth = grosor; c.lineCap = "round";
    c.beginPath(); for (let i = 0; i <= 40 * k; i++) { const p = P(i / 40); if (i === 0) c.moveTo(p.x, p.y); else c.lineTo(p.x, p.y); } c.stroke();
    if (k > .97) {
      const e = P(1), d = P(.93), ang = Math.atan2(e.y - d.y, e.x - d.x);
      c.fillStyle = AGUA; c.beginPath(); c.moveTo(e.x + Math.cos(ang) * 6, e.y + Math.sin(ang) * 6);
      c.lineTo(e.x - Math.cos(ang - .45) * 26, e.y - Math.sin(ang - .45) * 26); c.lineTo(e.x - Math.cos(ang + .45) * 26, e.y - Math.sin(ang + .45) * 26); c.closePath(); c.fill();
    }
    c.restore();
  }
  return { P, cima: P(.5) };
}
function flechaV(c: Ctx, x: number, y0: number, y1: number, alfa: number, grosor = 7) {
  if (alfa <= .01 || Math.abs(y1 - y0) < 4) return;
  const dir = Math.sign(y1 - y0), pt = Math.min(26, Math.abs(y1 - y0) * .6);
  c.save(); c.globalAlpha = alfa; c.strokeStyle = AGUA; c.fillStyle = AGUA; c.lineWidth = grosor; c.lineCap = "round";
  linea(c, x, y0, x, y1 - dir * pt * .7);
  c.beginPath(); c.moveTo(x, y1); c.lineTo(x - pt * .55, y1 - dir * pt); c.lineTo(x + pt * .55, y1 - dir * pt); c.closePath(); c.fill();
  c.restore();
}
function texto(c: Ctx, s: string, x: number, y: number, fuente: string, color: string, alfa: number, alin: CanvasTextAlign = "center") {
  if (alfa <= .01) return;
  c.save(); c.globalAlpha = alfa; c.font = fuente; c.fillStyle = color; c.textAlign = alin; c.textBaseline = "alphabetic"; c.fillText(s, x, y); c.restore();
}

/** Encuentros: hilos entre ventanas de dos grupos. Cuántos: proporcional al producto de los dos grupos. */
function hilos(c: Ctx, t: number, n: number, A: (r: () => number) => { x: number; y: number } | null, B: (r: () => number) => { x: number; y: number } | null, alfa: number, semilla = 1) {
  if (alfa <= .01 || n <= 0) return;
  c.save(); c.lineWidth = 1.6;
  for (let j = 0; j < n; j++) {
    const per = .95 + (j % 5) * .08, u = t / per + ((j * .6180339) % 1), ciclo = Math.floor(u), f = u - ciclo;
    const r = azar(j * 7919 + ciclo * 104729 + semilla * 13);
    const a = A(r), b = B(r); if (!a || !b) continue;
    const al = Math.sin(f * Math.PI) ** 1.5 * alfa;
    const cx = (a.x + b.x) / 2, cy = Math.min(a.y, b.y) - 40 - r() * 90;
    c.strokeStyle = rgba(CREMA, .3 * al);
    c.beginPath(); c.moveTo(a.x, a.y); c.quadraticCurveTo(cx, cy, b.x, b.y); c.stroke();
  }
  c.restore();
}

// ---------- la gráfica ----------
function eje(c: Ctx, alfa: number, conDias: boolean | number = true, pen = -1) {
  if (alfa <= .01) return;
  c.save(); c.globalAlpha = alfa;
  c.strokeStyle = rgba(CREMA, .4); c.lineWidth = 3; linea(c, GX0 - 10, GY0, GX1 + 6, GY0);
  c.strokeStyle = rgba(CREMA, .3); c.lineWidth = 2;
  for (let d = 0; d <= DIAS; d += 20) linea(c, gx(d), GY0, gx(d), GY0 + (d % 100 === 0 ? 16 : 9));
  // «días» se aparta cuando la pluma llega a su esquina.
  if (conDias) { c.globalAlpha = alfa * +conDias * (1 - smooth(prog(gx(pen), 660, 740))); c.font = mono(40); c.fillStyle = rgba(CREMA, .55); c.textAlign = "right"; c.fillText("días →", GX1 - 28, GY0 - 18); }
  c.restore();
}
function camino(c: Ctx, cor: Corrida, d0: number, d1: number, dy = 0, retraso = 0) {
  const y = (d: number) => gy(d < retraso ? 0 : en(cor, d - retraso).I) + dy;
  c.beginPath(); c.moveTo(gx(d0), y(d0));
  for (let k = Math.floor(d0 / .5) + 1; k * .5 < d1; k++) c.lineTo(gx(k * .5), y(k * .5));
  c.lineTo(gx(d1), y(d1));
}
function curva(c: Ctx, cor: Corrida, d1: number, alfa: number, o: { relleno?: number; guion?: number[]; ancho?: number; brillo?: number; retraso?: number } = {}) {
  if (alfa <= .01 || d1 <= .01) return;
  const d = Math.min(d1, DIAS);
  c.save(); c.globalAlpha = alfa; c.lineJoin = "round"; c.lineCap = "round";
  if ((o.relleno ?? 0) > .01) {
    camino(c, cor, 0, d, 0, o.retraso); c.lineTo(gx(d), GY0); c.lineTo(gx(0), GY0); c.closePath();
    const g = c.createLinearGradient(0, gy(.3), 0, GY0); g.addColorStop(0, rgba(BRASA, .3 * o.relleno!)); g.addColorStop(1, rgba(BRASA, .04 * o.relleno!));
    c.fillStyle = g; c.fill();
  }
  if (o.guion) c.setLineDash(o.guion);
  const br = o.brillo ?? 1;
  if (br > .01 && !o.guion) {
    c.strokeStyle = rgba(BRASA, .07 * br); c.lineWidth = (o.ancho ?? 6) * 4; camino(c, cor, 0, d, 0, o.retraso); c.stroke();
    c.strokeStyle = rgba(BRASA, .16 * br); c.lineWidth = (o.ancho ?? 6) * 2; camino(c, cor, 0, d, 0, o.retraso); c.stroke();
  }
  c.strokeStyle = BRASA; c.lineWidth = o.ancho ?? 6; camino(c, cor, 0, d, 0, o.retraso); c.stroke();
  c.restore();
}
/** La pluma: la punta de la curva, con la cuenta de enfermos de ese día. */
function pluma(c: Ctx, cor: Corrida, d: number, alfa: number, etiqueta: boolean | number = true) {
  if (alfa <= .01) return;
  const s = en(cor, d), x = gx(d), y = gy(s.I);
  luz(c, x, y, 70, "#FFD2A8", .55 * alfa);
  c.save(); c.globalAlpha = alfa; c.fillStyle = "#FFE7CF"; c.beginPath(); c.arc(x, y, 7, 0, 6.29); c.fill(); c.restore();
  // Antes del pico, la cuenta va encima; después, a la derecha, para no taparle la bajada a la curva.
  const k = smooth(prog(d, cor.pico - 2, cor.pico + 6)) * (1 - smooth(prog(x, 700, 780))), n = String(Math.round(N * (1 - s.S)) - Math.round(N * s.R));
  if (etiqueta) {
    c.save(); c.font = mono(46); const w = c.measureText(n).width; c.restore();
    texto(c, n, clamp(x + k * (34 + w / 2), 120, 930), y - lerp(30, 4, k), mono(46), BRASA, alfa * (etiqueta === true ? 1 : +etiqueta));
  }
}
function lineaCamas(c: Ctx, y: number, alfa: number, brillo: number) {
  if (alfa <= .01) return;
  c.save(); c.globalAlpha = alfa;
  c.strokeStyle = rgba(CREMA, .55 + .35 * brillo); c.lineWidth = 3; c.setLineDash([14, 10]); linea(c, GX0 - 10, y, GX1, y); c.setLineDash([]);
  // Una fila de camas vacías sobre la línea: cabecera, colchón, patas.
  for (let x = GX0 + 40; x < GX1 - 230; x += 92) {
    c.fillStyle = rgba(CREMA, .55 + .4 * brillo);
    c.fillRect(x - 17, y - 22, 4, 20); c.fillRect(x - 13, y - 11, 30, 7); c.fillRect(x - 13, y - 4, 3, 4); c.fillRect(x + 14, y - 4, 3, 4);
    c.fillStyle = rgba(CREMA, .85); c.fillRect(x - 11, y - 15, 9, 4);
  }
  c.font = serif(54); c.fillStyle = rgba(CREMA, .85 + .15 * brillo); c.textAlign = "right"; c.textBaseline = "alphabetic"; c.fillText("camas", GX1 - 30, y - 18);
  c.font = mono(40); c.fillStyle = rgba(CREMA, .6); c.textAlign = "right"; c.fillText("120", GX1 - 200, y - 20);
  c.restore();
}

// ---------- el cuadro ----------
type Cam = { fx: number; fy: number; z: number };
function aplica(c: Ctx, k: Cam) { c.translate(540, 960); c.scale(k.z, k.z); c.translate(-k.fx, -k.fy); }
function camCiudad(t: number, m: Mundo): Cam {
  const v0 = m.ven[m.cero], e = ease.outCubic(prog(t, 0, 2.9));
  if (t < q.casi) return { fx: lerp(v0.x + 4, 540, e), fy: lerp(v0.y + 6, 960, e) - 30 * ease.inOutCubic(prog(t, 2.2, 4.6)), z: Math.exp(lerp(Math.log(4.6), 0, e)) };
  if (t < q.gS - .3) {
    // Rebobinar: hacia el origen de la curva; las ecuaciones: la grúa sube al cielo; dividir: de vuelta a la ciudad.
    const K: [number, number, number, number][] = [[q.casi, 540, 930, 1], [q.curva2, 330, 860, 1.18], [q.salia + .2, 380, 800, 1.13], [q.anios, 540, 700, 1.04], [q.divide + .2, 540, 760, 1.02], [q.grupos + .4, 540, 960, 1]];
    return { fx: tramo(t, K.map((k) => [k[0], k[1]])), fy: tramo(t, K.map((k) => [k[0], k[2]])), z: tramo(t, K.map((k) => [k[0], k[3]])) };
  }
  if (t < q.notrata) return { fx: 540, fy: 960 - 16 * ease.inOutCubic(prog(t, q.gente, q.estiraE)), z: 1 + .035 * ease.inOutCubic(prog(t, q.aplanarla + 1, q.estiraE)) };
  if (t < q.modelo - .6) { const a = ease.inOutCubic(prog(t, q.notrata - .2, q.sino)), b = ease.inOutCubic(prog(t, q.camas - .6, q.camasE + .4)); return { fx: 540, fy: 944 - 40 * a + 40 * b, z: 1.035 + .04 * a - .07 * b }; }
  if (t < q.finos) { const a = ease.outCubic(prog(t, q.modelo - .6, q.anioE + .3)); return { fx: 540, fy: lerp(944, 870, a), z: lerp(1.005, 1.06, a) }; }
  if (t < q.predecir) { const a = ease.inOutCubic(prog(t, q.finos - .1, q.finos + .9)); return { fx: 540, fy: lerp(870, 950, a), z: lerp(1.06, 1, a) + .03 * prog(t, q.finos + .9, q.predecir) }; }
  // Picada a una sola ventana y regreso a la ciudad entera.
  const w = m.ven[m.estrella], d = ease.inOutCubic(prog(t, q.predecir - .1, q.predecir + 1.2)), u = ease.inOutCubic(prog(t, q.ciudad - .25, q.ciudad + 1.15));
  // Ya cerca, la cámara se sigue metiendo sin llegar: una persona no se deja leer.
  const k = d * (1 - u), zz = Math.exp(lerp(Math.log(1.03), Math.log(10) + .45 * prog(t, q.predecir + 1, q.ciudad - .2), k)) * (1 + .03 * Math.sin((t - q.predecir) * 1.3) * k);
  // Al final la cámara sube al cielo del renglón y la ciudad se queda abajo.
  const fin = ease.inOutCubic(prog(t, q.entera, DURACION)), sube = ease.inOutCubic(prog(t, q.fin - .5, DURACION - .1));
  return { fx: lerp(540, w.x + VW / 2, k), fy: lerp(950 - 20 * fin - 230 * sube, w.y + VH / 2, k), z: zz * (1 + .04 * fin - .06 * sube) };
}
/** Torres: grúa suave mientras se explica (sin acercarse: los rótulos de las orillas no se cortan); al correr, se aleja
 * para que quepan la gráfica y la torre de los sanos llena; al regresar, vuelve a la ciudad. */
const CAM_CORRE: Cam = { fx: 540, fy: 891, z: .86 };
function camTorres(t: number): Cam {
  const K: [number, number, number, number][] = [
    [q.gRe + .3, 540, 960, 1], [q.nadie + .2, 540, 1015, 1.03], [q.solo + .3, 545, 1050, 1.03], [q.contag + .2, 525, 1080, 1.035],
    [q.ycada + .5, 555, 1110, 1.03], [q.tres + .8, 540, 940, 1], [q.sistema + .6, 540, 880, 1.01], [q.dejas + 1.1, CAM_CORRE.fx, CAM_CORRE.fy, CAM_CORRE.z],
  ];
  const r = retorno(t);
  const fx = tramo(t, K.map((k) => [k[0], k[1]])), fy = tramo(t, K.map((k) => [k[0], k[2]])), z = tramo(t, K.map((k) => [k[0], k[3]]));
  return { fx: lerp(fx, 540, r), fy: lerp(fy, 960, r), z: lerp(z, 1, r) };
}
const retorno = (t: number) => ease.inOutCubic(prog(t, q.aplanarla - .45, q.aplanarla + .9));

function dibuja(c: Ctx, t: number, m: Mundo) {
  const rs = respira(t, 1.3);
  const e = estado(t, m);
  calculaVentanas(m, e);
  fondo(c, t, { gx: rs.x * 3 - t * 11, gy: rs.y * 3 + t * 6, lampara: 1 });
  c.save();
  c.translate(540, 960); c.rotate(rs.r); c.scale(rs.s, rs.s); c.translate(-540 + rs.x, -960 + rs.y);

  const enTorres = t > q.gS - .45 && t < q.aplanarla + 2;
  const sG = en(m.normal, TAU_G), infG = Math.round(N * (1 - sG.S)), recG = Math.round(N * sG.R);
  const ida = (w: number) => (m.rango[w] < recG ? 2 : m.rango[w] < infG ? 1 : 0);
  const t0g = [q.gS - .2, q.gI - .12, q.gR - .12];
  const salida = (w: number) => t0g[ida(w)] + m.demora[w];
  const tRegreso = q.aplanarla - .18;
  const regreso = (w: number) => tRegreso + m.demora[w];

  // ===== La ciudad =====
  const kC = camCiudad(t, m);
  const edA = t < q.gS ? 1 : t < q.aplanarla - .5 ? 1 - .8 * smooth(prog(t, q.gS - .1, q.gS + .9)) - .2 * smooth(prog(t, q.gR, q.gRe + .6)) : smooth(prog(t, q.aplanarla - .2, q.aplanarla + .8));
  const enCiudad = !enTorres || edA > .01;
  if (enCiudad) {
    c.save(); aplica(c, kC);
    const det = t > q.predecir - .5 && t < q.ciudad + 1.5 ? smooth(prog(kC.z, 2.5, 6)) : 0;
    // En el reparto, las que ya salieron no se dibujan en la ciudad; en el regreso, las que no han llegado tampoco.
    const oculta = enTorres ? (t < q.aplanarla - 1 ? (w: number) => t >= salida(w) : (w: number) => t < regreso(w) + .85) : undefined;
    ciudad(c, t, m, { edificios: edA, ventanas: 1, reflejo: 1, det, foco: det > .01 ? m.estrella : undefined, oculta });
    // Encuentros en la ciudad: hilos entre enfermos y sanos; cuántos, proporcional a β·S·I.
    const aEnc = ventanaT(t, q.gente - .15, q.notrata - .3, .4, .5);
    if (aEnc > .01 && e.tipo === "global") {
      const s = en(e.c, e.tau), nInf = Math.round(N * (1 - s.S)), nRec = Math.round(N * s.R);
      const centro = (r: number) => { const v = m.ven[m.orden[r]]; return { x: v.x + VW / 2, y: v.y + VH / 2 }; };
      hilos(c, t, Math.min(320, Math.round(e.c.beta * s.S * s.I * N * 10)), (r) => (nInf > nRec ? centro(nRec + Math.floor(r() * (nInf - nRec))) : null), (r) => (nInf < N ? centro(nInf + Math.floor(r() * (N - nInf))) : null), aEnc, 9);
    }
    // ---- la gráfica sobre el perfil de la ciudad ----
    dibujaGrafica(c, t, m, e);
    c.restore();
    // La persona que no se puede predecir.
    const aQ = ventanaT(t, q.predecir + 1.1, q.ciudad - .3, .4, .3);   // cuando la picada ya está encima de la ventana
    if (aQ > .01) {
      const w = m.ven[m.estrella], sx = (w.x + VW + 6 - kC.fx) * kC.z + 540;
      texto(c, "?", Math.min(sx + 70, 930), 960 + 30, serif(170, true), CREMA, aQ * .9, "left");
    }
  }

  // ===== Las tres torres =====
  if (enTorres) {
    const k = camTorres(t);
    c.save(); aplica(c, k);
    const tt = torresEn(m, t);
    const reparto = t < q.gRe + 1.2, vuelta = t > tRegreso - .05;
    const baja = 1 - smooth(prog(t, q.aplanarla + .9, q.aplanarla + 1.8));
    // El rótulo dice la cuenta del modelo en ese cuadro (la misma que la pluma de la curva); el cuerpo, lo que ya aterrizó.
    let nT = tt.vis, cuenta = tt.n;
    type Vol = { x: number; y: number; w: number; h: number; g: number; tono: number };
    const vol: Vol[] = [];
    if (reparto || vuelta) {
      // Cada persona vuela entre su ventana y su lugar en la torre de su grupo (el día 30 a la ida, el 95 al regreso).
      const s = en(m.normal, vuelta ? TAU_FIN_TORRE : TAU_G), nInf = Math.round(N * (1 - s.S)), nRec = Math.round(N * s.R);
      nT = [N - nInf, nInf - nRec, nRec]; cuenta = [0, 0, 0];
      for (let w = 0; w < N; w++) {
        const r = m.rango[w], g = r < nRec ? 2 : r < nInf ? 1 : 0, kslot = g === 0 ? N - 1 - r : g === 1 ? r - nRec : r;
        const u = vuelta ? 1 - prog(t, regreso(w), regreso(w) + .85) : prog(t, salida(w), salida(w) + .85);
        if (u <= 0) continue;
        if (u >= 1) cuenta[g]++;
        const p = slot(g, kslot), v = m.ven[w];
        // De la pantalla de la ciudad al mundo de las torres.
        const sx = (v.x - kC.fx) * kC.z + 540, sy = (v.y - kC.fy) * kC.z + 960;
        const ax = (sx - 540) / k.z + k.fx, ay = (sy - 960) / k.z + k.fy;
        const uu = ease.inOutCubic(u), x = lerp(ax, p.x, uu), y = lerp(ay, p.y, uu) - Math.sin(uu * Math.PI) * 110;
        vol.push({ x, y, w: lerp(VW * kC.z / k.z, TV, uu), h: lerp(VH * kC.z / k.z, TV, uu), g, tono: v.tono });
      }
    }
    for (let g = 0; g < 3; g++) cuerpoTorre(c, g, nT[g], baja, smooth(prog(t, t0g[g] - .35, t0g[g] + .35)));
    // Encuentros entre sanos y enfermos (cuántos: S × I).
    const aHilos = Math.max(ventanaT(t, q.contag - .1, q.sanosE + .5, .5, .6), .55 * ventanaT(t, q.dejas + .4, q.aplanarla - .6, .5, .4));
    if (aHilos > .01) {
      const nS = tt.vis[0], nI = tt.vis[1];
      hilos(c, t, Math.min(260, Math.round(nS * nI / N * 1.4)), (r) => { const p = slot(0, Math.floor(r() * nS)); return { x: p.x + 5.5, y: p.y + 5.5 }; }, (r) => { const p = slot(1, Math.floor(r() * nI)); return { x: p.x + 5.5, y: p.y + 5.5 }; }, aHilos, 3);
    }
    if (reparto || vuelta) {
      for (const v of vol) ventana(c, v.x, v.y, v.w, v.h, v.g >= 1 ? 1 : 0, v.g === 2 ? 1 : 0, v.tono, 1);
    } else {
      for (let g = 0; g < 3; g++) ventanasTorre(c, g, tt.vis[g], baja, t);
      // Los que cambian de grupo: una ventana que vuela de un techo al otro y cambia de color en el aire.
      const orden = [0, 0, 0];
      for (const v of tt.aire) {
        const u = clamp((t * FPS - v.f) / tt.FV), uu = ease.inOutCubic(u);
        const A = slot(v.de, v.idx), B = slot(v.a, tt.vis[v.a] + orden[v.a]++);
        // Arco bajo: pasa por debajo de los rótulos que van sobre los techos.
        const x = lerp(A.x, B.x, uu), y = lerp(A.y, B.y, uu) - Math.sin(uu * Math.PI) * (36 + Math.abs(A.x - B.x) * .1);
        const iDe = v.de === 0 ? 0 : 1, iA = v.a === 0 ? 0 : 1, rDe = v.de === 2 ? 1 : 0, rA = v.a === 2 ? 1 : 0;
        ventana(c, x, y, TV, TV, lerp(iDe, iA, uu), lerp(rDe, rA, uu), 1, baja);
      }
    }
    // Rótulos de cada torre.
    for (let g = 0; g < 3; g++) placa(c, g, vuelta ? nT[g] : cuenta[g], smooth(prog(t, t0g[g] + .3, t0g[g] + .8)) * baja * (vuelta ? 1 - smooth(prog(t, tRegreso - .1, tRegreso + .3)) : 1));
    capasTorres(c, t, m, tt, nT, baja);
    c.restore();
  }

  // ===== Las ecuaciones de hace casi cien años =====
  const aE = ventanaT(t, q.salia, q.divide - .1, .3, .5);
  if (aE > .01) {
    const L: [string, string][] = [["dS/dt", " = −βSI"], ["dI/dt", " = βSI − γI"], ["dR/dt", " = γI"]];
    L.forEach(([a, b], i) => {
      const ini = q.salia - .1 + i * .28, k = ease.outCubic(prog(t, ini, ini + .8)), sal = ease.inCubic(prog(t, q.divide - .1, q.divide + .4));
      const y = 520 + i * 135 - sal * 80, dx = (1 - k) * 260, zE = 1 + .085 * Math.max(0, t - q.salia);
      c.save(); c.globalAlpha = aE * smooth(prog(t, ini, ini + .4)) * .92;
      c.translate(540, 650); c.scale(zE, zE); c.translate(-540, -650);
      c.font = serif(92, true); const wa = c.measureText(a).width, wb = c.measureText(b).width, x0 = 540 - (wa + wb) / 2 + dx + (t - q.salia) * 6;
      c.textAlign = "left"; c.fillStyle = AGUA; c.fillText(a, x0, y); c.fillStyle = CREMA; c.fillText(b, x0 + wa, y);
      c.restore();
    });
    const zE = 1 + .085 * Math.max(0, t - q.salia);
    texto(c, "1927", 540, 650 + (520 + 3 * 135 - 10 - 650) * zE - ease.inCubic(prog(t, q.divide - .1, q.divide + .4)) * 80, mono(54), rgba(CREMA, .6), aE * smooth(prog(t, q.ecs + .6, q.ecs + 1)));
  }

  // ===== Kermack y McKendrick =====
  const aK = ventanaT(t, q.kerm - .5, q.finos - .25, .1, .4);
  if (aK > .01) {
    const e1 = ease.outExpo(prog(t, q.kerm - .55, q.kerm + .5)), e2 = ease.outExpo(prog(t, q.mck - .3, q.mck + .65)), sube = (t - q.kerm) * 9;
    texto(c, "Kermack", 540 - (1 - e1) * 200, 520 - sube, serif(132), CREMA, aK * smooth(prog(t, q.kerm - .55, q.kerm - .15)));
    texto(c, "y McKendrick", 540 + (1 - e2) * 200, 660 - sube, serif(116), CREMA, aK * smooth(prog(t, q.mck - .25, q.mck + .15)));
    texto(c, "1927", 540, 790 - sube - (1 - ease.outCubic(prog(t, q.anio - .1, q.anio + .5))) * 30, mono(66), rgba(CREMA, .65), aK * smooth(prog(t, q.anio - .1, q.anio + .3)));
  }

  // ===== El corazón: S → I → R =====
  const aH = ventanaT(t, q.corazon - .1, q.predecir - .2, .35, .35);
  if (aH > .01) {
    const u = (t - q.corazon + 10) % .9, late = Math.exp(-(((u - .05) / .07) ** 2)) + .6 * Math.exp(-(((u - .27) / .07) ** 2));
    const esc = 1 + .055 * late;
    c.save(); c.translate(540, 330); c.scale(esc, esc); c.globalAlpha = aH;
    const P: [string, string][] = [["S", CREMA], ["  →  ", AGUA], ["I", BRASA], ["  →  ", AGUA], ["R", AGUA]];
    c.font = serif(118, true); let w = 0; for (const [s] of P) w += c.measureText(s).width;
    let x = -w / 2; c.textAlign = "left"; c.textBaseline = "alphabetic";
    for (const [s, col] of P) { c.fillStyle = col; c.fillText(s, x, 40); x += c.measureText(s).width; }
    c.restore();
    luz(c, 540, 330, 440, BRASA, .2 * late * aH);
  }

  // ===== El renglón =====
  const aZ = smooth(prog(t, q.dibujoE - .35, q.dibujoE + .05));
  if (aZ > .01) {
    const L1: Trazo[] = [{ s: "dS/dt", color: AGUA }, { s: " = ", it: false }, { s: "−βSI" }];
    const L2: Trazo[] = [{ s: "dI/dt", color: AGUA }, { s: " = ", it: false }, { s: "βSI − γI" }];
    const L3: Trazo[] = [{ s: "dR/dt", color: AGUA }, { s: " = ", it: false }, { s: "γI" }];
    const a0 = q.dibujoE - .2, a1 = q.era + .35, a2 = q.era + 1, a3 = q.fin + .3;
    renglon(c, t, a0, a1, L1, 520, 104, aZ);
    renglon(c, t, a1, a2, L2, 680, 104, aZ);
    renglon(c, t, a2, a3, L3, 840, 104, aZ);
  }
  c.restore();

  // El día del modelo, arriba a la derecha (en pantalla: no se mueve con la cámara).
  const aD = ventanaT(t, q.nadie, q.sistema - .2, .4, .4) + ventanaT(t, q.dejas + .3, q.aplanarla - .3, .3, .3);
  texto(c, `día ${Math.floor(tauTorre(t, m.picoN))}`, 976, 420, mono(44), rgba(CREMA, .7), Math.min(1, aD), "right");

  // ===== Frases =====
  frase(c, t, q.hay - .05, q.casi - .2, ["«hay que ", { s: "aplanar la curva", it: true }, "»"], 300, 76);
  frase(c, t, q.casi, q.curva2 + .3, ["¿De dónde salía ", { s: "esa curva", it: true }, "?"], 300, 76);
  frase(c, t, q.solo + .1, q.hoy + .2, ["solo reglas de cómo ", { s: "cambia", it: true, color: AGUA }, " hoy"], 300, 72);
  frase(c, t, q.sistema - .05, q.dejas - .5, ["un sistema de ", { s: "ecuaciones diferenciales", it: true }], 300, 70);
  frase(c, t, q.aplanarla - .05, q.gente - .1, ["¿Y ", { s: "aplanarla", it: true }, "?"], 300, 84);
  frase(c, t, q.elpico - .05, q.notrata - .2, ["el pico baja y ", { s: "se estira", it: true }], 300, 76);
  frase(c, t, q.sino, q.modelo - .7, ["que no se enfermen ", { s: "todos a la vez", it: true }], 300, 72);
  frase(c, t, q.predecir, q.ciudad - .25, ["no se puede predecir a ", { s: "cada persona", it: true, color: CREMA }], 300, 70);
  frase(c, t, q.ciudad + .1, q.esa + .3, ["sí cómo cambia ", { s: "una ciudad entera", it: true }], 300, 72);
  frase(c, t, q.era - .05, DURACION + 1, ["era una ", { s: "ecuación diferencial", it: true }], 300, 76);

  vineta(c, 1);
  const fin = 1 - smooth(prog(t, DURACION - 1.2, DURACION - .1));
  cabecera(c, t, 14, DURACION, smooth(prog(t, .2, .8)) * fin);
  if (fin < 1) { c.fillStyle = `rgba(0,0,0,${(1 - fin) * .85})`; c.fillRect(0, 0, 1080, 1920); }
}

/** Lo que se explica sobre las torres: mañana, el cambio de hoy, los dos flujos y las tres reglas enredadas. */
function capasTorres(c: Ctx, t: number, m: Mundo, tt: ReturnType<typeof torresEn>, nT: number[], baja: number) {
  const s = en(m.normal, tauTorre(t, m.picoN));
  const roof = [0, 1, 2].map((g) => techo(g, nT[g]));
  // Mañana: nadie lo dice. Contornos punteados que no se deciden.
  const aM = ventanaT(t, q.nadie + .1, q.solo - .1, .35, .4);
  if (aM > .01) {
    c.save(); c.globalAlpha = aM; c.strokeStyle = rgba(CREMA, .7); c.lineWidth = 3; c.setLineDash([12, 9]);
    for (let g = 0; g < 3; g++) {
      const x0 = TW[g].x0 - 7, w = TW[g].cols * PT + 10, h = 70 + Math.sin(t * (2.1 + g * .7) + g * 2) * 55 + Math.sin(t * 3.7 + g) * 20;
      c.strokeRect(x0, roof[g] - h, w, h);
      texto(c, "?", centroT(g), roof[g] - h - 24, mono(70), CREMA, 1);
    }
    c.restore();
  }
  // Hoy: cuánto cambia cada grupo por día (las mismas cuentas de las reglas, evaluadas hoy).
  const ritmo = [-BETA * s.S * s.I * N, (BETA * s.S * s.I - GAMMA * s.I) * N, GAMMA * s.I * N];
  const aH = ventanaT(t, q.cambia, q.contag - .2, .35, .4), aT = ventanaT(t, q.tres + .1, q.dejas - 1.2, .4, .35);   // fuera antes de que las torres rebobinen
  const aF = Math.max(aH, aT);
  const late = 1 + .16 * Math.sin(t * 6.4);
  for (let g = 0; g < 3; g++) {
    const x = centroT(g), L = Math.abs(ritmo[g]) * 3.4 * late;
    if (g === 0) flechaV(c, x, roof[g] - 30 - L, roof[g] - 26, aF * baja);
    else flechaV(c, x, roof[g] - 22, roof[g] - 22 - L, aF * baja);
    const yl = roof[g] - 52 - (g === 0 ? L : L);
    const num = `${ritmo[g] < 0 ? "−" : "+"}${Math.round(Math.abs(ritmo[g]))} / día`;
    texto(c, num, x, yl, mono(40), AGUA, aH * baja);
  }
  // Las tres reglas, arriba, en fila: cada una sale de lo que entra y lo que sale.
  if (aT > .01) {
    const R = ["−βSI", "βSI − γI", "γI"];
    for (let g = 0; g < 3; g++) texto(c, R[g], centroT(g), 640, serif(66, true), AGUA, aT * baja * smooth(prog(t, q.tres + .1 + g * .3, q.tres + .5 + g * .3)));
  }
  // Los dos flujos: S → I (encuentros) e I → R (una parte al día).
  const aSI = ventanaT(t, q.contag + .4, q.dejas - 1.2, .4, .35), aIR = ventanaT(t, q.ycada + .1, q.dejas - 1.2, .4, .35);
  const kSI = ease.inOutCubic(prog(t, q.contag + .1, q.contag + .9)), kIR = ease.inOutCubic(prog(t, q.ycada, q.ycada + .8));
  const resalta = (x: number, a: number, b: number) => .55 + .45 * ventanaT(x, a, b, .3, .5);
  const A1 = arco(c, TW[0].x0 + TW[0].cols * PT - 40, roof[0] - 12, TW[1].x0 + 20, roof[1] - 14, 190, aSI * baja * resalta(t, q.contag, q.ycada), 6, kSI);
  texto(c, "β·S·I", A1.cima.x, A1.cima.y - 26, serif(62, true), AGUA, aSI * baja * smooth(prog(t, q.encu - .3, q.encu + .2)));
  const A2 = arco(c, TW[1].x0 + TW[1].cols * PT - 18, roof[1] - 12, TW[2].x0 + 30, roof[2] - 14, 210, aIR * baja * resalta(t, q.ycada, q.tres), 6, kIR);
  texto(c, "γ·I", A2.cima.x + 10, A2.cima.y - 26, serif(62, true), AGUA, aIR * baja * smooth(prog(t, q.parte - .2, q.parte + .3)));
  const a10 = aIR * baja * ventanaT(t, q.parte + .2, q.tres - .2, .3, .3);
  // Arriba a la derecha de la torre de recuperados: lejos del arco γ·I y de los vuelos.
  texto(c, "1 de 10", 872, roof[2] - 236, mono(42), rgba(AGUA, .85), a10);
  texto(c, "al día", 872, roof[2] - 184, mono(42), rgba(AGUA, .85), a10);
  // Enredadas: los mismos términos aparecen en dos reglas.
  const aEn = ventanaT(t, q.enred - .1, q.dejas - 1.2, .3, .35);
  if (aEn > .01) {
    c.save(); c.globalAlpha = aEn * baja; c.strokeStyle = rgba(AGUA, .55); c.lineWidth = 2.5; c.setLineDash([6, 8]); c.lineDashOffset = -t * 40;
    for (const g of [0, 1]) linea(c, A1.cima.x, A1.cima.y - 82, centroT(g), 662);
    for (const g of [1, 2]) linea(c, A2.cima.x + 10, A2.cima.y - 82, centroT(g), 662);
    c.restore();
  }
  // La corrida: la gráfica arriba, la raya de γ/β en la torre de los sanos.
  const aG = smooth(prog(t, q.dejas + .1, q.dejas + .5)) * (t < q.aplanarla + .9 ? 1 : 0);
  if (aG > .01) {
    const d = tauTorre(t, m.picoN), r = retorno(t);
    marco(lerp(640, 900, r), lerp(1360, 1625, r));
    eje(c, aG, 1 - smooth(prog(t, q.aplanarla - .65, q.aplanarla - .35)), d);   // «días» se va antes de que las ventanas vuelen de regreso
    curva(c, m.normal, d, aG, { relleno: 1 });
    pluma(c, m.normal, d, aG * (1 - smooth(prog(t, q.aplanarla - .3, q.aplanarla + .2))));
    marco(900, 1625);
  }
  const aU = ventanaT(t, q.agotan, q.aplanarla - .4, .3, .3);
  if (aU > .01) {
    const y = techo(0, N * GAMMA / BETA) + 6, cruza = Math.exp(-(((t - q.pico) / .35) ** 2));
    c.save(); c.globalAlpha = aU * baja; c.strokeStyle = AGUA; c.lineWidth = 3 + 3 * cruza; c.setLineDash([10, 7]);
    linea(c, TW[0].x0 - 16, y, TW[0].x0 + TW[0].cols * PT + 12, y); c.restore();
    luz(c, centroT(0), y, 220, AGUA, .25 * cruza * aU);
  }
  void tt;
}

/** La gráfica en la ciudad, según el tramo. */
function dibujaGrafica(c: Ctx, t: number, m: Mundo, e: Est) {
  // Gancho y rebobinado: la curva de la β de ese instante, hasta el día que corre.
  if (t < q.salia && e.tipo === "global") {
    const a = smooth(prog(t, 1.1, 1.7)) * (1 - smooth(prog(t, q.curva2 - .2, q.curva2 + .3)));
    eje(c, a * .9, false);
    curva(c, e.c, e.tau, a, { relleno: 1 });
    pluma(c, e.c, e.tau, a, t < q.casi ? smooth(prog(t, 1.75, 2.1)) : 0);
    return;
  }
  if (t < q.aplanarla + .9) return;
  // Aplanar: la normal se queda de fantasma y la nueva se aplana con β.
  if (t < q.modelo) {
    const a = 1 - smooth(prog(t, q.modelo - .9, q.modelo - .3));
    const k = betaK(t);
    eje(c, a, smooth(prog(t, q.aplanarla + 1.45, q.aplanarla + 1.8)), t > q.notrata - .2 && e.tipo === "global" ? e.tau : -1);
    const cor = corrida(lerp(BETA, BETA_PLANA, k));
    curva(c, m.normal, DIAS, a * lerp(1, .5, smooth(k * 3)), k > .02 ? { guion: [12, 10], ancho: 4 } : { relleno: 1 });
    if (k > .02) curva(c, cor, DIAS, a, { relleno: 1 });
    // La regla que cambia: β, en vivo.
    const aR = ventanaT(t, q.gente - .1, q.notrata - .1, .35, .4);
    if (aR > .01) {
      texto(c, "contagios = β·S·I", 935, 470, serif(56, true), CREMA, aR, "right");
      texto(c, `β = ${lerp(BETA, BETA_PLANA, k).toFixed(2)}`, 935, 548, mono(52), CREMA, aR, "right");
    }
    // El pico de la curva de ahora: la ciudad muestra ese día.
    const aPk = ventanaT(t, q.aplanarla + 1.5, q.notrata, .4, .4);
    if (aPk > .01) {
      const pc = k > .001 ? cor : m.normal, x = gx(pc.pico), y = gy(pc.picoI);
      c.save(); c.globalAlpha = aPk; c.strokeStyle = rgba(CREMA, .5); c.lineWidth = 2; c.setLineDash([6, 8]); linea(c, x, y + 16, x, GY0); c.restore();
      luz(c, x, y, 80, "#FFD2A8", .45 * aPk);
      texto(c, String(Math.round(N * (1 - en(pc, pc.pico).S)) - Math.round(N * en(pc, pc.pico).R)), x, y - 26, mono(50), BRASA, aPk);
    }
    // Las camas y la pluma que recorre la aplanada.
    if (t > q.notrata - .2) {
      const sube = ease.outCubic(prog(t, q.sino, q.todos + .1)), y = lerp(GY0, gy(CAMAS), sube);
      const brillo = ventanaT(t, q.camas - .1, q.modelo - .7, .3, .5);
      lineaCamas(c, y, a * smooth(prog(t, q.sino - .1, q.sino + .3)), brillo);
      if (e.tipo === "global") pluma(c, m.plana, e.tau, a * smooth(prog(t, q.notrata + .5, q.notrata + .9)));
      // Lo que la curva normal deja fuera de las camas: sobre la línea.
      if (brillo > .01) {
        c.save(); c.globalAlpha = brillo * a; c.beginPath();
        camino(c, m.normal, 0, DIAS); c.lineTo(gx(DIAS), gy(0)); c.lineTo(gx(0), gy(0)); c.closePath(); c.clip();
        c.fillStyle = rgba(BRASA, .22); c.fillRect(GX0, gy(.33), GX1 - GX0, gy(CAMAS) - gy(.33));
        c.restore();
      }
    }
    return;
  }
  // Los modelos finos: una curva por edificio.
  if (t > q.finos - .1 && t < q.predecir + .5 && e.tipo === "edificios") {
    const a = smooth(prog(t, q.finos - .1, q.finos + .4)) * (1 - smooth(prog(t, q.predecir - .2, q.predecir + .4)));
    eje(c, a);
    curva(c, m.plana, DIAS, a * .45, { guion: [10, 10], ancho: 4 });
    m.corEd.forEach((cor, b) => curva(c, cor, e.tau, a * .85, { ancho: 3, brillo: .4, retraso: m.retraso[b] }));
    return;
  }
  // Una ciudad entera.
  if (t > q.ciudad && e.tipo === "global") {
    // «Esa curva…» la deja a la vista; «…no era un dibujo» la apaga y entra la ecuación.
    const a = smooth(prog(t, q.ciudad + .9, q.ciudad + 1.3)) * (1 - smooth(prog(t, q.esa + .9, q.dibujoE)));
    eje(c, a, true, e.tau);
    curva(c, m.plana, e.tau, a, { relleno: 1 });
    pluma(c, m.plana, e.tau, a);
  }
}

export const Pieza: React.FC = () => <Lienzo dibuja={dibuja} preparar={prepara} fondo={FONDO} />;
