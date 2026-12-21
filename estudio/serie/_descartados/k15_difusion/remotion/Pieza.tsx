// Capítulo 15 de «Cálculo, el idioma del cambio»: una IA que dibuja resuelve una ecuación diferencial, por el método de Euler.
// Un televisor de noche con estática. Cada grano de la estática es un punto del ruido; la «imagen» es la forma en que se
// reparten. Todo sale de UNA regla de cambio integrada con Euler, x ← x + h · f(x):
//   - El rostro (genérico, dibujado aquí con trazos; no se parece a nadie) se vuelve una densidad: M puntos de ancho EPS.
//   - El ruido es gaussiano (σ = SZ) y con semilla fija. El camino de cada grano es x_t = t·x₁ + (1 − t)·z, y
//     la regla es la velocidad ideal de ese camino (flow matching; la «probability flow ODE» de Song et al. 2021 es su
//     pariente con otro horario de ruido):
//         f(x, t) = (D(x, t) − x) / (1 − t),   D = lo que la IA «adivina» que hay debajo del ruido (la media posterior
//         exacta para esa densidad: un promedio pesado de los puntos del rostro que caben en el ruido que queda).
//     Con mucho ruido (t < 0.45) D es tan suave que se evalúa en una rejilla de 44 × 44 y se interpola; después, exacta.
//   - Con 50 pasos (h = 0.02) los granos caen en el rostro. Con 4 (h = 0.25) el último paso salta a lo que la IA adivinaba
//     con 25 % de ruido: un promedio borroso, y la imagen sale chueca de verdad. Con 1 paso (h = 1) todo cae en el promedio
//     de todo: un solo punto, como una tele que se apaga. Nada de eso se dibuja a mano: sale de integrar.
//   - La hoja va en un río con su propio campo (declarado abajo: un cauce que serpentea, rápido en medio y quieto en la
//     orilla). Sus pasos de Euler se integran de verdad: con h = 0.05 sigue el cauce; con h = 0.5 la tercera zancada la deja
//     en la orilla, donde ya no hay corriente que la mueva.
//   - «Euler» se escribe con granos que siguen la misma regla hacia la densidad de la palabra. Euler solo en tipografía.
// AGUA = el cambio (flechas, corrientes, pasos). CREMA = la imagen. BRASA = el término que se bautiza.
import React from "react";
import { azar, resorte } from "../../kit";
import { cue, Lienzo, mono, serif } from "../../marca";
import type { Trazo } from "../calculo";
import { AGUA, cabecera, clamp, CREMA, ease, FONDO, fondo, frase, lerp, luz, prog, renglon, respira, rgba, smooth, vineta } from "../calculo";
import palabras from "./palabras.json";
import duracion from "./duracion.json";

export const DURACION = duracion.dur;
const T = cue(palabras);
type Ctx = CanvasRenderingContext2D;

// ---------- tiempos (la voz manda) ----------
const q = {
  imagen: T("imagen").s, esta: T("está resolviendo").s, ecdif: T("ecuación diferencial").s, ecdifE: T("ecuación diferencial").e,
  con: T("con un método").s, euler1: T("euler").s, mil: T("mil setecientos").s, ochoE: T("sesenta y ocho").e,
  empieza: T("empieza con").s, ruido: T("puro ruido").s, estatica: T("estática").s, senal: T("sin señal").s, senalE: T("sin señal").e,
  laia: T("la ia no sabe").s, golpe: T("de golpe").s, golpeE: T("de golpe").e, aprendio: T("aprendió").s, cosaE: T("otra cosa").e,
  encada: T("en cada punto").s, hacia: T("hacia dónde mover").s, para: T("para que se parezca").s, imagen2E: T("más a una imagen").e,
  una: T("flecha en cada").s - .27, lugarE: T("cada lugar").e,       // «Una» la estira Whisper sobre la pausa: empieza 0.27 s antes de «flecha»
  eso: T("eso es una").s, ecdif2E: T("ecuación diferencial", T("eso es una").i).e,
  notd: T("no te da").s, tedice: T("te dice cómo").s, cambiarE: T("cómo cambiar").e,
  ycomo: T("y cómo se resuelve").s, comoE: T("como euler").s, euler2: T("euler", T("como euler").i).s, euler2E: T("euler", T("como euler").i).e,
  miras: T("miras la flecha").s, estasE: T("donde estás").e, das: T("das un pasito").s, pasito1: T("pasito", T("das un pasito").i).s,
  vuelves: T("vuelves a mirar").s, otro: T("otro pasito").s, otroE: T("otro pasito").e,
  hoja: T("como una hoja").s, rio: T("en un río").s, nunca: T("nunca conoce").s, mapaE: T("el mapa").e,
  solo: T("solo la corriente").s, empuja: T("la empuja").s, justo: T("justo donde está").s, estaE: T("justo donde está").e,
  conG: T("pasos grandes").s - .16, grandes: T("pasos grandes").s, llegas: T("llegas rápido").s, rapidoE: T("llegas rápido").e,
  pero: T("pero te sales").s, sales: T("te sales").s, corr2E: T("de la corriente", T("pero te sales").i).e,
  ylaimagen: T("y la imagen sale").s, chueca: T("chueca").s, chuecaE: T("chueca").e,
  conC: T("con pasos chiquitos").s, fiel: T("sale fiel").s, tarda: T("tarda más").s, tardaE: T("tarda más").e,
  poreso: T("por eso los").s, programas: T("programas").s, tienen: T("tienen una opción").s, opcion: T("opción").s,
  literal: T("literalmente").s, euler3: T("euler", T("literalmente").i).s, euler3E: T("euler", T("literalmente").i).e,
  numero: T("un número de pasos").s, veinte: T("veinte").s, treinta: T("treinta").s, cincuenta: T("cincuenta").s, cincuentaE: T("cincuenta").e,
  encadapaso: T("en cada paso").s, acomoda: T("se acomoda").s, manchas: T("unas manchas").s, formas: T("unas formas").s,
  rostro: T("un rostro").s, rostroE: T("un rostro").e,
  nadie: T("guardó").s - .49, guardo: T("guardó").s, ladoE: T("ningún lado").e,   // «Nadie» también viene estirada: arranca ~0.5 s antes de «guardó»
  existia: T("existía").s, regla: T("regla de cambio").s, cambioE: T("regla de cambio").e,
  y2: T("apareció").s - .2, aparecio: T("apareció").s, paso: T("paso a paso").s, siguiendo: T("siguiendo la corriente").s, fin: T("siguiendo la corriente").e,
};

// ---------- la regla de la imagen ----------
const SZ = .75;            // σ del ruido, en unidades de pantalla (la pantalla mide ±4/3 × ±1)
const EPS = .017;          // ancho de cada punto de la densidad del rostro
const P = 8000;            // granos de estática
const M = 2600;            // puntos de la densidad del rostro (los reparte un tramado de difusión de error: parejos)
const PW = 3600, MW = 800; // granos y puntos de la palabra «Euler»
const NA = 50, NB = 4, NW = 30;   // pasos: fiel, chueca, palabra

type Dens = { x: Float32Array; y: Float32Array; n: number; eps: number; d2: Float64Array; mx: number; my: number };

/** D(x, t): lo que hay debajo del ruido, en promedio, según la densidad. Media posterior exacta de una mezcla de gaussianas. */
function adivina(d: Dens, px: number, py: number, t: number, out: Float64Array) {
  const s = (1 - t) * SZ, V = t * t * d.eps * d.eps + s * s, k = 1 / (2 * V);
  let mn = Infinity;
  for (let j = 0; j < d.n; j++) { const dx = px - t * d.x[j], dy = py - t * d.y[j], q2 = dx * dx + dy * dy; d.d2[j] = q2; if (q2 < mn) mn = q2; }
  const lim = mn + 30 / k;
  let W = 0, sx = 0, sy = 0;
  for (let j = 0; j < d.n; j++) {
    const q2 = d.d2[j]; if (q2 > lim) continue;
    const w = Math.exp(-(q2 - mn) * k); W += w; sx += w * d.x[j]; sy += w * d.y[j];
  }
  const mx = sx / W, my = sy / W, g = t * d.eps * d.eps / V;
  out[0] = mx + g * (px - t * mx); out[1] = my + g * (py - t * my);
}
const TMP = new Float64Array(2);
/** La regla de cambio: f(x, t) = (D − x) / (1 − t). */
function regla(d: Dens, x: number, y: number, t: number): [number, number] {
  adivina(d, x, y, t, TMP); return [(TMP[0] - x) / (1 - t), (TMP[1] - y) / (1 - t)];
}
/** Euler con N pasos (h = 1/N) para n granos que empiezan en z. Devuelve los N + 1 estados, intercalados (x, y). */
function euler(d: Dens, zx: Float32Array, zy: Float32Array, n: number, N: number): Float32Array {
  const R = new Float32Array((N + 1) * n * 2), h = 1 / N, G = 44, Dx = new Float64Array(G * G), Dy = new Float64Array(G * G);
  for (let i = 0; i < n; i++) { R[2 * i] = zx[i]; R[2 * i + 1] = zy[i]; }
  for (let k = 0; k < N; k++) {
    const t = k * h, a = k * n * 2, b = a + n * 2;
    if (t < .45 && n > 600) {
      // Con tanto ruido la regla es suavísima (su escala es σ ≥ 0.41): se mide en una rejilla y se interpola.
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      for (let i = 0; i < n; i++) { const x = R[a + 2 * i], y = R[a + 2 * i + 1]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      x0 -= .05; y0 -= .05; const ddx = (x1 - x0 + .1) / (G - 1), ddy = (y1 - y0 + .1) / (G - 1);
      for (let gj = 0; gj < G; gj++) for (let gi = 0; gi < G; gi++) { adivina(d, x0 + gi * ddx, y0 + gj * ddy, t, TMP); Dx[gj * G + gi] = TMP[0]; Dy[gj * G + gi] = TMP[1]; }
      for (let i = 0; i < n; i++) {
        const x = R[a + 2 * i], y = R[a + 2 * i + 1], u = (x - x0) / ddx, v = (y - y0) / ddy;
        const iu = Math.min(G - 2, Math.max(0, Math.floor(u))), iv = Math.min(G - 2, Math.max(0, Math.floor(v))), fu = u - iu, fv = v - iv, k0 = iv * G + iu;
        const dX = (Dx[k0] * (1 - fu) + Dx[k0 + 1] * fu) * (1 - fv) + (Dx[k0 + G] * (1 - fu) + Dx[k0 + G + 1] * fu) * fv;
        const dY = (Dy[k0] * (1 - fu) + Dy[k0 + 1] * fu) * (1 - fv) + (Dy[k0 + G] * (1 - fu) + Dy[k0 + G + 1] * fu) * fv;
        R[b + 2 * i] = x + h * (dX - x) / (1 - t); R[b + 2 * i + 1] = y + h * (dY - y) / (1 - t);
      }
      continue;
    }
    for (let i = 0; i < n; i++) {
      const x = R[a + 2 * i], y = R[a + 2 * i + 1]; adivina(d, x, y, t, TMP);
      R[b + 2 * i] = x + h * (TMP[0] - x) / (1 - t); R[b + 2 * i + 1] = y + h * (TMP[1] - y) / (1 - t);
    }
  }
  return R;
}

// ---------- la regla del río (otro campo, declarado) ----------
// El cauce serpentea: x_c(y) = RA·sen(2π y / RL). La corriente va a lo largo del cauce, con rapidez 1 en medio y 0 en la
// orilla (perfil parabólico sobre el ancho RW); fuera del agua no hay corriente.
const RA = .42, RL = 2.6, RW = .2, RK = 2 * Math.PI / RL;
const rioX = (y: number) => RA * Math.sin(RK * y), rioDX = (y: number) => RA * RK * Math.cos(RK * y);
function corriente(x: number, y: number): [number, number] {
  const u = x - rioX(y), tx = rioDX(y), n = Math.hypot(tx, 1), p = Math.max(0, 1 - (u / RW) ** 2);
  return [p * tx / n, p / n];
}
function eulerRio(y0: number, h: number, N: number): Float32Array {
  const R = new Float32Array((N + 1) * 2); let x = rioX(y0), y = y0; R[0] = x; R[1] = y;
  for (let k = 1; k <= N; k++) { const [a, b] = corriente(x, y); x += h * a; y += h * b; R[2 * k] = x; R[2 * k + 1] = y; }
  return R;
}
const HR = .05, NHR = 24, YR = -1.72;     // la hoja que va a pasitos
const HG = .5, NG = 4, YG = -1.5;         // la hoja que va a zancadas

// ---------- el rostro: dibujado por código, genérico ----------
const FW = 440, FH = 660, FK = 330;   // lienzo del rostro: x ∈ ±0.667, y ∈ ±1.0
function dibujaRostro(g: Ctx) {
  const gris = (v: number, a = 1) => `rgba(${Math.round(v * 255)},${Math.round(v * 255)},${Math.round(v * 255)},${a})`;
  const elipse = (x: number, y: number, rx: number, ry: number, col: string) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 6.2832); g.fill(); };
  g.fillStyle = "#000"; g.fillRect(-1, -1.1, 2, 2.2);
  // hombros y cuello
  let gr = g.createRadialGradient(-.1, .95, .05, 0, 1.05, .72); gr.addColorStop(0, gris(.36)); gr.addColorStop(1, gris(.04));
  g.fillStyle = gr; g.beginPath(); g.ellipse(0, 1.1, .66, .34, 0, Math.PI, 0); g.fill();
  gr = g.createLinearGradient(-.19, 0, .19, 0); gr.addColorStop(0, gris(.55)); gr.addColorStop(.55, gris(.42)); gr.addColorStop(1, gris(.18));
  g.fillStyle = gr; g.beginPath(); g.moveTo(-.15, .36); g.lineTo(.15, .36); g.lineTo(.2, .88); g.quadraticCurveTo(0, .95, -.2, .88); g.closePath(); g.fill();
  elipse(.02, .55, .19, .075, gris(.06, .85));
  // pelo, la masa de atrás
  gr = g.createRadialGradient(-.16, -.5, .04, 0, -.2, .82); gr.addColorStop(0, gris(.46)); gr.addColorStop(1, gris(.14));
  g.fillStyle = gr; g.beginPath();
  g.moveTo(-.47, .32); g.bezierCurveTo(-.6, -.1, -.62, -.64, -.3, -.82); g.bezierCurveTo(-.1, -.92, .22, -.92, .38, -.77);
  g.bezierCurveTo(.6, -.58, .58, -.1, .47, .32); g.quadraticCurveTo(.4, .4, .32, .3); g.lineTo(-.32, .3); g.quadraticCurveTo(-.4, .4, -.47, .32); g.closePath(); g.fill();
  // la cara: óvalo con luz de arriba a la izquierda
  const ovalo = () => {
    g.beginPath(); g.moveTo(0, -.64); g.bezierCurveTo(.3, -.64, .4, -.4, .39, -.12); g.bezierCurveTo(.38, .15, .3, .36, .14, .48);
    g.quadraticCurveTo(0, .55, -.14, .48); g.bezierCurveTo(-.3, .36, -.38, .15, -.39, -.12); g.bezierCurveTo(-.4, -.4, -.3, -.64, 0, -.64); g.closePath();
  };
  gr = g.createRadialGradient(-.15, -.24, .04, -.05, -.06, .64); gr.addColorStop(0, gris(1)); gr.addColorStop(.55, gris(.8)); gr.addColorStop(1, gris(.45));
  g.fillStyle = gr; ovalo(); g.fill();
  g.save(); ovalo(); g.clip();
  gr = g.createLinearGradient(.04, 0, .42, 0); gr.addColorStop(0, gris(0, 0)); gr.addColorStop(1, gris(0, .5)); g.fillStyle = gr; g.fillRect(-.5, -.7, 1, 1.3);
  for (const s of [-1, 1]) {                                     // cuencas de los ojos
    const r = g.createRadialGradient(s * .155, -.1, .02, s * .155, -.1, .15); r.addColorStop(0, gris(0, .42)); r.addColorStop(1, gris(0, 0));
    g.fillStyle = r; g.fillRect(s * .155 - .16, -.26, .32, .32);
  }
  elipse(-.22, .07, .1, .075, gris(1, .22));                     // pómulo con luz
  elipse(.06, .1, .035, .085, gris(0, .32));                     // sombra de la nariz
  elipse(.2, .3, .12, .1, gris(0, .2));                          // quijada en sombra
  g.restore();
  // ojos
  for (const s of [-1, 1]) {
    const ex = s * .155, ey = -.1;
    const almendra = () => { g.beginPath(); g.moveTo(ex - .088, ey); g.quadraticCurveTo(ex, ey - .07, ex + .088, ey); g.quadraticCurveTo(ex, ey + .056, ex - .088, ey); g.closePath(); };
    g.fillStyle = gris(s < 0 ? .9 : .7); almendra(); g.fill();
    g.save(); almendra(); g.clip();
    elipse(ex + s * .004, ey - .004, .04, .04, gris(.12)); elipse(ex + s * .004, ey - .004, .018, .018, gris(.02));
    g.restore();
    elipse(ex + s * .004 - .014, ey - .018, .011, .011, gris(1));            // brillo
    g.strokeStyle = gris(.06); g.lineWidth = .016; g.lineCap = "round";
    g.beginPath(); g.moveTo(ex - .092, ey + .003); g.quadraticCurveTo(ex, ey - .074, ex + .092, ey + .003); g.stroke();
    g.strokeStyle = gris(.1); g.lineWidth = .03;                            // ceja
    g.beginPath(); g.moveTo(s * .06, -.2); g.quadraticCurveTo(s * .16, -.255, s * .26, -.21); g.stroke();
  }
  // nariz
  g.strokeStyle = gris(1, .6); g.lineWidth = .022; g.beginPath(); g.moveTo(-.022, -.1); g.quadraticCurveTo(-.03, .03, -.022, .13); g.stroke();
  elipse(-.01, .155, .045, .034, gris(1, .5));
  elipse(-.04, .195, .019, .01, gris(.05)); elipse(.04, .195, .019, .01, gris(.05));
  elipse(0, .218, .065, .012, gris(0, .3));
  // boca
  const y0 = .32;
  g.fillStyle = gris(.36); g.beginPath(); g.moveTo(-.118, y0); g.quadraticCurveTo(-.05, y0 - .038, 0, y0 - .02); g.quadraticCurveTo(.05, y0 - .038, .118, y0); g.quadraticCurveTo(0, y0 + .01, -.118, y0); g.fill();
  g.fillStyle = gris(.62); g.beginPath(); g.moveTo(-.11, y0 + .003); g.quadraticCurveTo(0, y0 + .075, .11, y0 + .003); g.quadraticCurveTo(0, y0 + .014, -.11, y0 + .003); g.fill();
  elipse(-.025, y0 + .038, .038, .012, gris(1, .55));
  g.strokeStyle = gris(.04); g.lineWidth = .011; g.beginPath(); g.moveTo(-.12, y0); g.quadraticCurveTo(0, y0 + .014, .12, y0); g.stroke();
  elipse(-.02, .445, .07, .04, gris(1, .3));                     // mentón
  // fleco que cae sobre la frente, con mechones
  gr = g.createLinearGradient(-.4, -.7, .4, -.3); gr.addColorStop(0, gris(.5)); gr.addColorStop(1, gris(.22));
  g.fillStyle = gr; g.beginPath();
  g.moveTo(-.43, -.16); g.bezierCurveTo(-.46, -.5, -.3, -.74, .04, -.75); g.bezierCurveTo(.3, -.74, .44, -.55, .41, -.24);
  g.quadraticCurveTo(.3, -.5, .06, -.52); g.quadraticCurveTo(-.22, -.5, -.43, -.16); g.closePath(); g.fill();
  const r = azar(77);
  g.lineCap = "round";
  for (let i = 0; i < 46; i++) {
    const u = r(), x0 = lerp(-.42, .4, u), y0b = -.72 + Math.abs(u - .5) * .3 + r() * .05;
    g.strokeStyle = gris(.55 + r() * .4, .5); g.lineWidth = .006 + r() * .006;
    g.beginPath(); g.moveTo(x0, y0b);
    const lado = x0 < 0 ? -1 : 1, largo = .3 + r() * .5;
    g.quadraticCurveTo(x0 + lado * .12, y0b + largo * .4, x0 + lado * (.08 + r() * .08), y0b + largo); g.stroke();
  }
}

/** Reparte n puntos sobre una imagen con un tramado de difusión de error (Floyd–Steinberg): parejos, sin grumos. */
function densidad(lum: Float32Array, w: number, h: number, k: number, n: number, eps: number, semilla: number, gamma: number): Dens {
  let tot = 0; for (let i = 0; i < w * h; i++) tot += Math.pow(lum[i], gamma);
  const cel = Math.max(1, Math.sqrt(.85 * tot / n)), W = Math.ceil(w / cel), H = Math.ceil(h / cel), v = new Float32Array(W * H);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) v[Math.floor(j / cel) * W + Math.floor(i / cel)] += Math.pow(lum[j * w + i], gamma) * n / tot;
  const r = azar(semilla), cap = Math.ceil(n * 1.3), x = new Float32Array(cap), y = new Float32Array(cap);
  let c = 0, mx = 0, my = 0;
  for (let j = 0; j < H; j++) {
    const der = j % 2 === 0;
    for (let ii = 0; ii < W; ii++) {
      const i = der ? ii : W - 1 - ii, s = der ? 1 : -1, q0 = v[j * W + i], o = q0 >= .5 ? 1 : 0, e = q0 - o;
      if (o && c < cap) { x[c] = ((i + .5 + (r() - .5) * .7) * cel - w / 2) / k; y[c] = ((j + .5 + (r() - .5) * .7) * cel - h / 2) / k; mx += x[c]; my += y[c]; c++; }
      if (i + s >= 0 && i + s < W) v[j * W + i + s] += e * 7 / 16;
      if (j + 1 < H) { if (i - s >= 0 && i - s < W) v[(j + 1) * W + i - s] += e * 3 / 16; v[(j + 1) * W + i] += e * 5 / 16; if (i + s >= 0 && i + s < W) v[(j + 1) * W + i + s] += e / 16; }
    }
  }
  return { x: x.subarray(0, c), y: y.subarray(0, c), n: c, eps, d2: new Float64Array(c), mx: mx / c, my: my / c };
}

// ---------- el mundo ----------
type Piedra = { x: number; y: number; r: number; a: number; e: number };
type Mundo = {
  rostro: Dens; palabra: Dens; lum: Float32Array;
  zx: Float32Array; zy: Float32Array;
  A: Float32Array; B: Float32Array; W: Float32Array;
  il: number; H05: Float32Array;
  RR: Float32Array; RG: Float32Array; RX: Float32Array;   // el río: la hoja de pasitos, la de zancadas y el camino fino de esa misma
  arcY: Float32Array; arcS: Float32Array; motas: Float32Array; piedras: Piedra[];
  pos: Float32Array; sx: Float32Array; sy: Float32Array; grupo: Uint8Array; jit: Float32Array;
  est: HTMLCanvasElement[];
  glow: { cv: HTMLCanvasElement; g: Ctx; img: ImageData; buf: Float32Array; tmp: Float32Array };
  flechas: { x: number; y: number; d: number }[];
  rioCv: HTMLCanvasElement; rioG: Ctx;
};

function prepara(): Mundo {
  // El rostro, a densidad.
  const cv = document.createElement("canvas"); cv.width = FW; cv.height = FH;
  const g = cv.getContext("2d")!; g.setTransform(FK, 0, 0, FK, FW / 2, FH / 2); dibujaRostro(g);
  const px = g.getImageData(0, 0, FW, FH).data, lum = new Float32Array(FW * FH);
  for (let i = 0; i < FW * FH; i++) lum[i] = px[i * 4] / 255;
  const rostro = densidad(lum, FW, FH, FK, M, EPS, 15, 1.5);
  // La palabra «Euler», a densidad.
  const cw = document.createElement("canvas"); cw.width = 900; cw.height = 320;
  const gw = cw.getContext("2d")!; gw.fillStyle = "#000"; gw.fillRect(0, 0, 900, 320);
  gw.font = serif(250); gw.fillStyle = "#fff"; gw.textAlign = "center"; gw.textBaseline = "middle"; gw.fillText("Euler", 450, 170);
  const ancho = gw.measureText("Euler").width, kw = ancho / 1.62;
  const pw = gw.getImageData(0, 0, 900, 320).data, lw = new Float32Array(900 * 320);
  for (let i = 0; i < 900 * 320; i++) lw[i] = pw[i * 4] / 255;
  const palabra = densidad(lw, 900, 320, kw, MW, .012, 16, 1);
  // El ruido: gaussiano, semilla fija.
  const r = azar(2015), zx = new Float32Array(P), zy = new Float32Array(P);
  for (let i = 0; i < P; i++) {
    const u1 = Math.max(1e-9, r()), u2 = r(), rr = Math.sqrt(-2 * Math.log(u1)) * SZ;
    zx[i] = rr * Math.cos(6.283185 * u2); zy[i] = rr * Math.sin(6.283185 * u2);
  }
  // Las integraciones.
  const A = euler(rostro, zx, zy, P, NA), B = euler(rostro, zx, zy, P, NB), W = euler(palabra, zx, zy, PW, NW);
  // El grano que da los primeros pasitos: empieza a la vista y termina en lo claro del rostro, con un camino que se curva.
  const lumEn = (x: number, y: number) => { const i = Math.round(x * FK + FW / 2), j = Math.round(y * FK + FH / 2); return i < 0 || j < 0 || i >= FW || j >= FH ? 0 : lum[j * FW + i]; };
  let il = 0, mejor = -1;
  for (let i = 0; i < 2500; i++) {
    const x0 = zx[i], y0 = zy[i];
    if (Math.abs(x0) > .6 || y0 < -.7 || y0 > .55 || Math.hypot(x0, y0) < .42) continue;
    const ea = NA * P * 2 + 2 * i;
    if (lumEn(A[ea], A[ea + 1]) < .6) continue;
    const ux = A[10 * P * 2 + 2 * i] - x0, uy = A[10 * P * 2 + 2 * i + 1] - y0, vx = A[ea] - A[40 * P * 2 + 2 * i], vy = A[ea + 1] - A[40 * P * 2 + 2 * i + 1];
    const sc = Math.acos(clamp((ux * vx + uy * vy) / (Math.hypot(ux, uy) * Math.hypot(vx, vy) + 1e-9), -1, 1));
    if (sc > mejor) { mejor = sc; il = i; }
  }
  const H05 = euler(rostro, new Float32Array([zx[il]]), new Float32Array([zy[il]]), 1, NH);
  // El río: la hoja de pasitos, la de zancadas, y dónde habría llegado esa misma con pasos finos (h = 0.01).
  const RR = eulerRio(YR, HR, NHR), RG = eulerRio(YG, HG, NG), RX = eulerRio(YG, HG / 50, NG * 50);
  // Longitud de arco del cauce: el agua que se ve correr va por sus líneas de corriente exactas, x = x_c(y) + u.
  const nAr = 2400, arcY = new Float32Array(nAr), arcS = new Float32Array(nAr); let s = 0;
  for (let i = 0; i < nAr; i++) { const y = -2.8 + i * 4.4 / (nAr - 1); if (i) s += Math.hypot(rioX(y) - rioX(arcY[i - 1]), y - arcY[i - 1]); arcY[i] = y; arcS[i] = s; }
  const ra = azar(77), NMO = 360, motas = new Float32Array(NMO * 2);
  for (let i = 0; i < NMO; i++) { motas[2 * i] = (ra() * 2 - 1) * RW * .96; motas[2 * i + 1] = ra() * s; }
  const piedras: Piedra[] = [];
  for (let i = 0; i < 320; i++) {
    const y = -2.6 + ra() * 4.1, lado = ra() < .5 ? -1 : 1, u = lado * (RW + .014 + Math.pow(ra(), 1.6) * .7);
    piedras.push({ x: rioX(y) + u, y, r: .007 + Math.pow(ra(), 2.4) * .045, a: ra() * 3.14, e: .5 + ra() * .45 });
  }
  // Tablas para el centelleo de la estática (sembradas: el mismo t da el mismo cuadro).
  const rg = azar(5), grupo = new Uint8Array(P * 8), jit = new Float32Array(P * 2 * 4);
  for (let i = 0; i < grupo.length; i++) grupo[i] = Math.floor(rg() * 3);
  for (let i = 0; i < jit.length; i++) jit[i] = (rg() - .5) * 2;
  const est: HTMLCanvasElement[] = [];
  for (let k = 0; k < 3; k++) {
    const e = document.createElement("canvas"); e.width = 320; e.height = 240; const ge = e.getContext("2d")!, im = ge.createImageData(320, 240);
    for (let i = 0; i < 320 * 240; i++) { const v = Math.pow(rg(), 1.6) * 255; im.data[i * 4] = v; im.data[i * 4 + 1] = v * .97; im.data[i * 4 + 2] = v * .92; im.data[i * 4 + 3] = 255; }
    ge.putImageData(im, 0, 0); est.push(e);
  }
  const gcv = document.createElement("canvas"); gcv.width = 270; gcv.height = 480; const gg = gcv.getContext("2d")!;
  const flechas: { x: number; y: number; d: number }[] = [];
  for (let j = -4; j <= 4; j++) for (let i = -6; i <= 6; i++) { const x = i * .2, y = j * .2 + .02; flechas.push({ x, y, d: Math.hypot(x, y * 1.2) }); }
  const rioCv = document.createElement("canvas"); rioCv.width = 1080; rioCv.height = 1920;
  return {
    rostro, palabra, lum, zx, zy, A, B, W, il, H05, RR, RG, RX, arcY, arcS, motas, piedras,
    pos: new Float32Array(P * 2), sx: new Float32Array(P), sy: new Float32Array(P), grupo, jit, est,
    glow: { cv: gcv, g: gg, img: gg.createImageData(270, 480), buf: new Float32Array(270 * 480), tmp: new Float32Array(270 * 480) }, flechas,
    rioCv, rioG: rioCv.getContext("2d")!,
  };
}

// ---------- utilidades ----------
function ventana(t: number, a: number, b: number, fi = .35, fo = .35) { return smooth(prog(t, a - fi, a)) * (1 - smooth(prog(t, b, b + fo))); }
function linea(c: Ctx, ax: number, ay: number, bx: number, by: number) { c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.stroke(); }
function flecha(c: Ctx, ax: number, ay: number, bx: number, by: number, color: string, g: number, punta: number, alfa: number) {
  if (alfa <= .01) return;
  const ang = Math.atan2(by - ay, bx - ax), L = Math.hypot(bx - ax, by - ay); if (L < 3) return;
  const p = Math.min(punta, L * .5);
  c.save(); c.globalAlpha *= clamp(alfa); c.strokeStyle = color; c.fillStyle = color; c.lineWidth = g; c.lineCap = "round";
  linea(c, ax, ay, bx - Math.cos(ang) * p * .7, by - Math.sin(ang) * p * .7);
  c.beginPath(); c.moveTo(bx, by); c.lineTo(bx - Math.cos(ang - .42) * p, by - Math.sin(ang - .42) * p); c.lineTo(bx - Math.cos(ang + .42) * p, by - Math.sin(ang + .42) * p); c.closePath(); c.fill();
  c.restore();
}
/** Texto mono pequeño (lecturas de instrumento) con la misma entrada y salida que `frase`. */
function rotulo(c: Ctx, t: number, ini: number, fin: number, s: string, y: number, px = 42, alfa = .78) {
  const a = smooth(prog(t, ini - .05, ini + .18)) * (1 - smooth(prog(t, fin, fin + .3)));
  if (a <= .003) return;
  c.save(); c.globalAlpha = a * alfa; c.font = mono(px); c.fillStyle = CREMA; c.textAlign = "center"; c.textBaseline = "alphabetic";
  // @ts-ignore
  c.letterSpacing = "2px"; c.fillText(s, 540, y); c.restore();
}

// ---------- la cámara: un punto de la pantalla (fx, fy), una escala S en px por unidad, y dónde cae (540, cy) ----------
type Vis = { fx: number; fy: number; S: number; cy: number };
type Cam = Vis & { cx: number };
/** Mezcla de vistas sin que el objetivo dé bandazos: al acercarte, el punto al que vas se desliza en línea recta al centro. */
function mezcla(a: Vis, b: Vis, k: number): Vis {
  if (k <= 0) return a; if (k >= 1) return b;
  const S = a.S * (b.S / a.S) ** k;
  let fx: number, fy: number;
  if (b.S > a.S * 1.05) { const w = (a.S / S) * (1 - k); fx = b.fx - (b.fx - a.fx) * w; fy = b.fy - (b.fy - a.fy) * w; }
  else if (b.S < a.S / 1.05) { const w = (b.S / S) * k; fx = a.fx - (a.fx - b.fx) * w; fy = a.fy - (a.fy - b.fy) * w; }
  else { fx = lerp(a.fx, b.fx, k); fy = lerp(a.fy, b.fy, k); }
  return { fx, fy, S, cy: lerp(a.cy, b.cy, k) };
}
const aPantalla = (cam: Cam, x: number, y: number) => [cam.cx + (x - cam.fx) * cam.S, cam.cy + (y - cam.fy) * cam.S];

// ---------- la hoja ----------
const NH = 20;   // el grano de la imagen da sus dos primeros pasitos con h = 1/20
/** Los dos pasitos del grano en la regla de la imagen: primero mira la flecha y luego se mueve por ella. */
const PH = { st: [q.pasito1 - .08, q.otro + .18], mira: [q.miras + .25, q.vuelves + .3] };
function hojaEn(m: Mundo, t: number) {
  let k = 0, f = 0;
  for (let i = 0; i < 2; i++) if (t >= PH.st[i]) { k = i; f = ease.outCubic(prog(t, PH.st[i], PH.st[i] + .24)); }
  const x = lerp(m.H05[2 * k], m.H05[2 * k + 2], f), y = lerp(m.H05[2 * k + 1], m.H05[2 * k + 3], f);
  return { x, y, tl: (k + f) / NH, k, f };
}
/** La hoja del río: un pasito de h = 0.05 cada RDT segundos, desde que cae al agua hasta «justo donde está». */
const RS0 = q.hoja + .35, RDT = (q.estaE - .3 - RS0) / NHR;
function hojaRio(m: Mundo, t: number) {
  const kk = clamp(Math.floor((t - RS0) / RDT), -1, NHR - 1);
  if (kk < 0) return { x: m.RR[0], y: m.RR[1], k: 0, f: 0 };
  const f = ease.outCubic(prog(t, RS0 + kk * RDT, RS0 + kk * RDT + .15));
  return { x: lerp(m.RR[2 * kk], m.RR[2 * kk + 2], f), y: lerp(m.RR[2 * kk + 1], m.RR[2 * kk + 3], f), k: kk, f };
}
/** La hoja de las zancadas (h = 0.5): cuatro saltos; el tercero la deja en la orilla y el cuarto ya no la mueve. */
const JG = [q.grandes + .05, q.llegas + .1, q.sales - .12, q.sales + .45];
function hojaGrande(m: Mundo, t: number) {
  let k = 0, f = 0;
  for (let j = 0; j < NG; j++) if (t >= JG[j]) { k = j; f = ease.outCubic(prog(t, JG[j], JG[j] + .24)); }
  return { x: lerp(m.RG[2 * k], m.RG[2 * k + 2], f), y: lerp(m.RG[2 * k + 1], m.RG[2 * k + 3], f), k, f };
}
function hoja(c: Ctx, x: number, y: number, ang: number, L: number, alfa: number) {
  if (alfa <= .01) return;
  c.save(); c.globalAlpha = alfa; c.translate(x, y);
  luz(c, L * .12, L * .18, L * .95, "#000000", .55);
  c.rotate(ang);
  const g = c.createLinearGradient(0, -L * .3, 0, L * .3); g.addColorStop(0, "#F6F0E4"); g.addColorStop(.6, "#D9D0C0"); g.addColorStop(1, "#9F9686");
  c.fillStyle = g; c.beginPath(); c.moveTo(L * .5, 0); c.bezierCurveTo(L * .22, -L * .32, -L * .3, -L * .27, -L * .46, 0); c.bezierCurveTo(-L * .3, L * .27, L * .22, L * .32, L * .5, 0); c.fill();
  c.strokeStyle = rgba("#6E665A", .85); c.lineWidth = Math.max(1.2, L * .035); c.lineCap = "round";
  linea(c, -L * .62, L * .03, L * .44, 0);
  c.lineWidth = Math.max(.8, L * .02);
  for (let i = 0; i < 4; i++) { const x0 = -L * .3 + i * L * .17; linea(c, x0, 0, x0 + L * .12, -L * .16 + i * L * .02); linea(c, x0, 0, x0 + L * .12, L * .16 - i * L * .02); }
  c.restore();
}

// ---------- el televisor (en unidades de pantalla) ----------
function rr(c: Ctx, x: number, y: number, w: number, h: number, r: number) {
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
const rutaPantalla = (c: Ctx) => rr(c, -4 / 3, -1, 8 / 3, 2, .11);
function tele(c: Ctx, cam: Cam, t: number, cuerpo: number, antena: number, ang: number, brillo: number) {
  if (cuerpo <= .01) return;
  c.save(); c.globalAlpha = cuerpo; c.translate(cam.cx - cam.fx * cam.S, cam.cy - cam.fy * cam.S); c.scale(cam.S, cam.S);
  const u = 1 / cam.S;
  // la antena de conejo: dos varillas en V sobre un domo
  if (antena > .01) {
    c.save(); c.globalAlpha = cuerpo * antena;
    for (const s of [-1, 1]) {
      const a0 = -Math.PI / 2 + s * (.62 + ang * s);
      const bx = s * .06, by = -1.42, L = 1.02;
      const ex = bx + Math.cos(a0) * L, ey = by + Math.sin(a0) * L;
      const gr = c.createLinearGradient(bx, by, ex, ey); gr.addColorStop(0, "#9C958B"); gr.addColorStop(1, "#4E4A45");
      c.strokeStyle = gr; c.lineWidth = .016; c.lineCap = "round"; linea(c, bx, by, ex, ey);
      c.strokeStyle = "rgba(255,248,236,0.35)"; c.lineWidth = .005; linea(c, bx + .004, by, ex + .004, ey);
      c.fillStyle = "#8F887E"; c.beginPath(); c.arc(ex, ey, .024, 0, 6.29); c.fill();
    }
    const gd = c.createRadialGradient(-.05, -1.46, .01, 0, -1.4, .22); gd.addColorStop(0, "#5A5550"); gd.addColorStop(1, "#1A1817");
    c.fillStyle = gd; c.beginPath(); c.ellipse(0, -1.3, .22, .15, 0, Math.PI, 0); c.fill();
    c.restore();
  }
  // gabinete
  luz(c, 0, 1.95, 2.2, "#000000", .6);
  const g = c.createLinearGradient(-1.6, -1.3, 1.6, 1.9); g.addColorStop(0, "#4B4540"); g.addColorStop(.4, "#26221F"); g.addColorStop(1, "#100F0D");
  c.fillStyle = g; rr(c, -1.62, -1.3, 3.24, 3.16, .22); c.fill();
  c.strokeStyle = "rgba(255,240,220,0.16)"; c.lineWidth = 2 * u; rr(c, -1.6, -1.28, 3.2, 3.12, .21); c.stroke();
  // patas
  c.fillStyle = "#0B0A09"; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 1.15, 1.86); c.lineTo(s * 1.32, 1.86); c.lineTo(s * 1.28, 1.96); c.lineTo(s * 1.19, 1.96); c.fill(); }
  // marco de la pantalla
  const gm = c.createLinearGradient(0, -1.15, 0, 1.15); gm.addColorStop(0, "#2E2A27"); gm.addColorStop(1, "#090807");
  c.fillStyle = gm; rr(c, -1.46, -1.13, 2.92, 2.26, .17); c.fill();
  c.strokeStyle = "rgba(255,240,220,0.10)"; c.lineWidth = 1.5 * u; rr(c, -1.46, -1.13, 2.92, 2.26, .17); c.stroke();
  // panel de abajo: bocina y dos perillas
  for (let i = 0; i < 6; i++) { c.fillStyle = "#070606"; rr(c, -1.38, 1.24 + i * .085, 1.15, .04, .02); c.fill(); c.fillStyle = "rgba(255,240,220,0.05)"; c.fillRect(-1.36, 1.285 + i * .085, 1.11, .006); }
  for (const [x, a] of [[.5, -.6 + Math.sin(t * .3) * .05], [1.05, .9]] as const) {
    luz(c, x, 1.52, .3, "#000000", .5);
    c.fillStyle = "#141312"; c.beginPath(); c.arc(x, 1.47, .17, 0, 6.29); c.fill();
    const gk = c.createRadialGradient(x - .05, 1.41, .01, x, 1.47, .15); gk.addColorStop(0, "#CFC8BE"); gk.addColorStop(.5, "#837D75"); gk.addColorStop(1, "#33302D");
    c.fillStyle = gk; c.beginPath(); c.arc(x, 1.47, .14, 0, 6.29); c.fill();
    c.strokeStyle = "#1A1817"; c.lineWidth = .02; linea(c, x + Math.cos(a) * .03, 1.47 + Math.sin(a) * .03, x + Math.cos(a) * .12, 1.47 + Math.sin(a) * .12);
  }
  // la luz de la pantalla sobre el gabinete
  luz(c, 0, 0, 2.1, "#F2DCC0", .1 * brillo);
  c.restore();
}

// ---------- la estática y los granos ----------
function estatica(c: Ctx, m: Mundo, cam: Cam, t: number, alfa: number) {
  if (alfa <= .01) return;
  const fr = Math.floor(t * 30), e = m.est[fr % 3];
  const [x0, y0] = aPantalla(cam, -4 / 3, -1);
  c.save(); c.globalAlpha = alfa; c.imageSmoothingEnabled = false;
  const dx = ((fr * 37) % 7) * 3, dy = ((fr * 53) % 5) * 3;
  c.drawImage(e, dx, dy, 320 - 21, 240 - 15, x0, y0, cam.S * 8 / 3, cam.S * 2);
  c.restore();
}

/** Dibuja n granos que están en m.pos: un brillo suave (la imagen) y los puntos encima (el grano). */
function granos(c: Ctx, m: Mundo, cam: Cam, t: number, n: number, o: { alfa: number; vivo: number; glow: number; nA?: number; alfaB?: number; r?: number }) {
  if (o.alfa <= .01 || n <= 0) return;
  const S = cam.S, ox = cam.cx - cam.fx * S, oy = cam.cy - cam.fy * S, fr = Math.floor(t * 30), gsel = (fr % 8) * P, jsel = (fr % 4) * P * 2;
  const amp = o.vivo * 1.8, pos = m.pos, sx = m.sx, sy = m.sy;
  for (let i = 0; i < n; i++) { sx[i] = ox + pos[2 * i] * S + m.jit[jsel + 2 * i] * amp; sy[i] = oy + pos[2 * i + 1] * S + m.jit[jsel + 2 * i + 1] * amp; }
  const nA = o.nA ?? n, aB = o.alfaB ?? 1;
  // El brillo: los granos se acumulan en una imagen de un cuarto de tamaño, se suaviza y se suma con luz.
  if (o.glow > .01) {
    const G = m.glow, b = G.buf, tm = G.tmp, w = 270, h = 480; b.fill(0);
    for (let i = 0; i < n; i++) {
      const wgt = i < nA ? 1 : aB; if (wgt <= .01) continue;
      const gx = sx[i] / 4 - .5, gy = sy[i] / 4 - .5; if (gx < 0 || gy < 0 || gx >= w - 1 || gy >= h - 1) continue;
      const ix = gx | 0, iy = gy | 0, fx = gx - ix, fy = gy - iy, k0 = iy * w + ix;
      b[k0] += (1 - fx) * (1 - fy) * wgt; b[k0 + 1] += fx * (1 - fy) * wgt; b[k0 + w] += (1 - fx) * fy * wgt; b[k0 + w + 1] += fx * fy * wgt;
    }
    for (let pase = 0; pase < 2; pase++) {
      for (let y = 0; y < h; y++) { let s = 0; const f = y * w; for (let x = -3; x < w; x++) { if (x + 3 < w) s += b[f + x + 3]; if (x - 4 >= 0) s -= b[f + x - 4]; if (x >= 0) tm[f + x] = s / 7; } }
      for (let x = 0; x < w; x++) { let s = 0; for (let y = -3; y < h; y++) { if (y + 3 < h) s += tm[(y + 3) * w + x]; if (y - 4 >= 0) s -= tm[(y - 4) * w + x]; if (y >= 0) b[y * w + x] = s / 7; } }
    }
    const gan = o.glow * 1.15 * (S / 600) ** 2, d = G.img.data;
    for (let i = 0; i < w * h; i++) { const a = Math.min(.6, b[i] * gan); d[i * 4] = 236; d[i * 4 + 1] = 226; d[i * 4 + 2] = 210; d[i * 4 + 3] = a * 255; }
    G.g.putImageData(G.img, 0, 0);
    c.save(); c.globalAlpha = o.alfa; c.globalCompositeOperation = "lighter"; c.imageSmoothingEnabled = true; c.drawImage(G.cv, 0, 0, 1080, 1920); c.restore();
  }
  const r = o.r ?? clamp(.55 + S / 800, 1.05, 3);
  const niveles = [1, lerp(.82, .42, o.vivo), lerp(.66, .16, o.vivo)];
  c.save();
  for (let gq = 0; gq < 3; gq++) {
    for (const parte of [0, 1]) {
      const a = o.alfa * niveles[gq] * (parte ? aB : 1); if (a <= .01) continue;
      c.fillStyle = rgba(CREMA, a); c.beginPath();
      const i0 = parte ? nA : 0, i1 = parte ? n : nA;
      for (let i = i0; i < i1; i++) { if (m.grupo[gsel + i] !== gq) continue; const x = sx[i], y = sy[i]; if (x < -10 || x > 1090 || y < -10 || y > 1930) continue; c.rect(x - r, y - r, r * 2, r * 2); }
      c.fill();
    }
  }
  c.restore();
}

/** Copia a m.pos el estado k (fraccionario) de una corrida. Con `golpe`, cada paso es un jalón corto: se ve que son pasos. */
function estado(m: Mundo, R: Float32Array, N: number, n: number, k: number, golpe: boolean) {
  k = clamp(k, 0, N); let i0 = Math.floor(k); if (i0 >= N) i0 = N - 1; let f = k - i0;
  if (golpe) f = ease.outCubic(clamp(f / .6));
  const a = i0 * n * 2, b = a + n * 2, o = m.pos;
  for (let i = 0; i < n * 2; i++) o[i] = R[a + i] + (R[b + i] - R[a + i]) * f;
}

/** Las flechas de la regla en una rejilla: f(x, t) en cada lugar. */
function campo(c: Ctx, m: Mundo, cam: Cam, t: number, tf: number, alfa: number, ini: number, pulso = 0) {
  if (alfa <= .01) return;
  tf = Math.min(tf, .97);
  const g = Math.max(2.2, cam.S * .006), punta = Math.max(9, cam.S * .022);
  for (const p of m.flechas) {
    const a = alfa * smooth(prog(t, ini + p.d * .55, ini + p.d * .55 + .35)); if (a <= .01) continue;
    const [vx, vy] = regla(m.rostro, p.x, p.y, tf);
    const L = Math.hypot(vx, vy), k = Math.min(.15, .1 * L) / (L + 1e-9) * (1 + pulso * .22 * Math.sin(t * 4.2 - p.d * 5));
    const [ax, ay] = aPantalla(cam, p.x, p.y), [bx, by] = aPantalla(cam, p.x + vx * k, p.y + vy * k);
    flecha(c, ax, ay, bx, by, AGUA, g, punta, a * .9);
    c.save(); c.globalAlpha = a * .7; c.fillStyle = AGUA; c.beginPath(); c.arc(ax, ay, g * .9, 0, 6.29); c.fill(); c.restore();
  }
}

/** Caminos de granos de una corrida (los estados 0…hasta), como líneas finas. */
function caminos(c: Ctx, cam: Cam, R: Float32Array, N: number, n: number, paso: number, hasta: number, desde: number, alfa: number, ancho: number) {
  if (alfa <= .01) return;
  const S = cam.S, ox = cam.cx - cam.fx * S, oy = cam.cy - cam.fy * S;
  const kh = clamp(hasta, 0, N), kd = clamp(desde, 0, kh);
  c.save(); c.globalAlpha = alfa; c.strokeStyle = AGUA; c.lineWidth = ancho; c.lineJoin = "round"; c.beginPath();
  for (let i = 0; i < n; i += paso) {
    const k0 = Math.floor(kd), k1 = Math.floor(kh);
    const at = (k: number) => [R[k * n * 2 + 2 * i], R[k * n * 2 + 2 * i + 1]];
    let [x, y] = at(k0); const fd = kd - k0; if (fd > 0 && k0 < N) { const [x2, y2] = at(k0 + 1); x = lerp(x, x2, fd); y = lerp(y, y2, fd); }
    c.moveTo(ox + x * S, oy + y * S);
    for (let k = k0 + 1; k <= k1; k++) { const [a, b] = at(k); c.lineTo(ox + a * S, oy + b * S); }
    const fh = kh - k1; if (fh > 0 && k1 < N) { const [a, b] = at(k1), [a2, b2] = at(k1 + 1); c.lineTo(ox + lerp(a, a2, fh) * S, oy + lerp(b, b2, fh) * S); }
  }
  c.stroke(); c.restore();
}

/** Las zonas del texto: arriba la cabecera y abajo las frases, limpias. */
function mascara(c: Ctx, a: number) {
  if (a <= .01) return;
  let g = c.createLinearGradient(0, 1330, 0, 1420); g.addColorStop(0, "rgba(10,9,8,0)"); g.addColorStop(1, `rgba(10,9,8,${.97 * a})`);
  c.fillStyle = g; c.fillRect(-40, 1330, 1160, 90); c.fillStyle = `rgba(10,9,8,${.97 * a})`; c.fillRect(-40, 1419, 1160, 541);
  g = c.createLinearGradient(0, 160, 0, 215); g.addColorStop(0, `rgba(10,9,8,${.95 * a})`); g.addColorStop(1, "rgba(10,9,8,0)");
  c.fillStyle = g; c.fillRect(-40, 160, 1160, 55); c.fillStyle = `rgba(10,9,8,${.95 * a})`; c.fillRect(-40, -40, 1160, 201);
}

// ---------- el río: otro mundo, en sus propias unidades ----------
function yDeArco(m: Mundo, s: number) {
  const A = m.arcS; let lo = 0, hi = A.length - 1;
  while (lo < hi) { const md = (lo + hi) >> 1; if (A[md] < s) lo = md + 1; else hi = md; }
  if (lo === 0) return m.arcY[0];
  return lerp(m.arcY[lo - 1], m.arcY[lo], (s - A[lo - 1]) / (A[lo] - A[lo - 1] + 1e-12));
}
const VRIO = HR / RDT;   // el agua se ve correr a la rapidez con que avanza la hoja de pasitos (h por paso)

function dibujaRio(c: Ctx, t: number, m: Mundo) {
  const rs = respira(t, 1.4), hp = hojaRio(m, t), hg = hojaGrande(m, t);
  // La cámara: pegada a la hoja, se aleja para ver el mapa, vuelve, y al final encuadra las zancadas.
  let lx = 0, ly = 0; for (let j = 0; j < 6; j++) { const h2 = hojaRio(m, t - j * .06); lx += h2.x / 6; ly += h2.y / 6; }
  const sigue = (S: number): Vis => ({ fx: lx, fy: ly, S, cy: 760 });
  const FIT: Vis = { fx: -.07, fy: -.95, S: 720, cy: 790 };
  const ex = m.RG[2 * NG], ey = m.RG[2 * NG + 1];
  const claves: [number, number, Vis, (x: number) => number][] = [
    [q.nunca - .15, 1.3, { fx: .02, fy: -.74, S: 520, cy: 770 }, ease.inOutCubic],
    [q.solo - .1, 1.2, sigue(2300), ease.inOutCubic],
    [q.estaE - .25, 1.2, FIT, ease.inOutCubic],
    [q.estaE + .95, q.sales - q.estaE - .9, { fx: FIT.fx + .04, fy: FIT.fy + .06, S: 770, cy: 790 }, ease.inOutSine],
    [q.sales + .05, 1.1, { fx: lerp(FIT.fx, ex, .25), fy: lerp(FIT.fy, ey, .25), S: 830, cy: 790 }, ease.inOutSine],
  ];
  let v: Vis = sigue(lerp(2900, 2500, smooth(prog(t, q.hoja - .4, q.nunca))));
  for (const [a, d, vb, cur] of claves) { if (t < a) break; v = mezcla(v, vb, cur(prog(t, a, a + d))); }
  const cam: Cam = { ...v, cx: 540 }, S = cam.S;
  const P_ = (x: number, y: number) => aPantalla(cam, x, y);

  c.save();
  c.translate(540, 960); c.rotate(rs.r); c.scale(rs.s, rs.s); c.translate(-540 + rs.x, -960 + rs.y);
  c.fillStyle = "#15120F"; c.fillRect(-60, -60, 1200, 2040);
  { const [lx2, ly2] = P_(.35, -1.05); luz(c, lx2, ly2, 2.2 * S, "#3B3026", .42); }
  const yTop = clamp(cam.fy + (-80 - cam.cy) / S, -2.7, 1.5), yBot = clamp(cam.fy + (2000 - cam.cy) / S, -2.7, 1.5);
  // Las piedras de la orilla: ahí no hay corriente.
  for (const p of m.piedras) {
    if (p.y < yTop - .06 || p.y > yBot + .06) continue;
    const [x, y] = P_(p.x, p.y), R = p.r * S; if (x < -R - 20 || x > 1100 + R) continue;
    c.fillStyle = "rgba(0,0,0,0.45)"; c.beginPath(); c.ellipse(x + R * .18, y + R * .22, R, R * .72, p.a, 0, 6.29); c.fill();
    c.fillStyle = `rgba(120,108,94,${.32 * p.e})`; c.beginPath(); c.ellipse(x, y, R, R * .72, p.a, 0, 6.29); c.fill();
    c.fillStyle = `rgba(236,226,210,${.1 * p.e})`; c.beginPath(); c.ellipse(x - R * .25, y - R * .22, R * .45, R * .28, p.a, 0, 6.29); c.fill();
  }
  // El agua: el cauce entre las dos orillas, más hondo en medio.
  const dy = Math.max(.004, 5 / S);
  const cauce = (w: number) => {
    c.beginPath(); let first = true;
    for (let y = yTop; y <= yBot + dy; y += dy) { const [x, yy] = P_(rioX(y) - w, y); if (first) { c.moveTo(x, yy); first = false; } else c.lineTo(x, yy); }
    for (let y = yBot + dy; y >= yTop - dy; y -= dy) { const [x, yy] = P_(rioX(y) + w, y); c.lineTo(x, yy); }
    c.closePath();
  };
  cauce(RW); c.fillStyle = "#0E1516"; c.fill();
  cauce(RW * .55); c.fillStyle = "rgba(24,40,40,0.55)"; c.fill();
  c.strokeStyle = "rgba(236,226,210,0.13)"; c.lineWidth = clamp(S * .002, 1.2, 4);
  for (const sd of [-1, 1]) { c.beginPath(); let first = true; for (let y = yTop; y <= yBot + dy; y += dy) { const [x, yy] = P_(rioX(y) + sd * RW, y); if (first) { c.moveTo(x, yy); first = false; } else c.lineTo(x, yy); } c.stroke(); }
  // El agua que corre: cada mota va por su línea de corriente, más rápido en medio que junto a la orilla.
  const Ls = m.arcS[m.arcS.length - 1], NMO = m.motas.length / 2;
  c.lineCap = "round"; c.lineWidth = clamp(S * .0028, 1.3, 5);
  for (let b = 0; b < 3; b++) {
    c.strokeStyle = rgba(AGUA, [.16, .3, .46][b]); c.beginPath();
    for (let i = 0; i < NMO; i++) {
      const u = m.motas[2 * i], p = 1 - (u / RW) ** 2; if (Math.min(2, Math.floor(p * 3)) !== b) continue;
      const sH = (((m.motas[2 * i + 1] + p * VRIO * t) % Ls) + Ls) % Ls, sT = sH - (.02 + .07 * p); if (sT < 0) continue;
      const yH = yDeArco(m, sH); if (yH < yTop - .1 || yH > yBot + .1) continue;
      const yT = yDeArco(m, sT), [ax, ay] = P_(rioX(yT) + u, yT), [bx, by] = P_(rioX(yH) + u, yH);
      c.moveTo(ax, ay); c.lineTo(bx, by);
    }
    c.stroke();
  }
  // La corriente donde estás: la flecha f en cada lugar cercano (en la orilla, cero).
  const flechasRio = (esp: number, alfa: number, esc: number) => {
    if (alfa <= .01) return;
    const x0 = Math.floor((cam.fx - 600 / S) / esp) * esp, y0 = Math.floor(yTop / esp) * esp;
    for (let y = y0; y <= yBot; y += esp) for (let x = x0; x <= cam.fx + 600 / S; x += esp) {
      const [vx, vy] = corriente(x, y), [ax, ay] = P_(x, y);
      if (Math.hypot(vx, vy) < .02) { c.save(); c.globalAlpha = alfa * .5; c.fillStyle = CREMA; c.beginPath(); c.arc(ax, ay, 2.2, 0, 6.29); c.fill(); c.restore(); continue; }
      const [bx, by] = P_(x + vx * esc, y + vy * esc);
      flecha(c, ax, ay, bx, by, AGUA, clamp(S * .0022, 2, 4), clamp(S * .008, 9, 16), alfa);
    }
  };
  flechasRio(.045, .55 * smooth(prog(S, 1100, 1700)), .03);
  flechasRio(.1, .5 * ventana(t, q.estaE - .1, q.ylaimagen + .3, .6, .3), .07);
  // La hoja nunca ve el mapa: solo la luz de donde está.
  const quien = smooth(prog(t, q.estaE - .2, q.conG + .1));
  const fx = lerp(hp.x, hg.x, quien), fy = lerp(hp.y, hg.y, quien), [hx0, hy0] = P_(fx, fy);
  const niebla = lerp(.84, .3, quien) * lerp(.6, 1, smooth(prog(S, 700, 1500))), R0 = Math.max(46, .085 * S), R1 = Math.max(140, .27 * S);
  const gn = c.createRadialGradient(hx0, hy0, R0, hx0, hy0, R1); gn.addColorStop(0, "rgba(9,8,7,0)"); gn.addColorStop(1, `rgba(9,8,7,${niebla})`);
  c.fillStyle = gn; c.fillRect(-60, -60, 1200, 2040);

  const Lh = clamp(.05 * S, 26, 120), gF = clamp(S * .0042, 3.5, 8), pF = clamp(S * .012, 14, 28);
  // ===== la hoja de pasitos =====
  const aP = smooth(prog(t, q.hoja - .3, q.hoja + .1)) * (1 - smooth(prog(t, q.estaE - .1, q.estaE + .4)));
  if (aP > .01) {
    c.save(); c.globalAlpha = aP * .45; c.strokeStyle = CREMA; c.lineWidth = 2; c.beginPath();
    for (let k = 0; k <= hp.k; k++) { const [x, y] = P_(m.RR[2 * k], m.RR[2 * k + 1]); k ? c.lineTo(x, y) : c.moveTo(x, y); }
    { const [x, y] = P_(hp.x, hp.y); c.lineTo(x, y); } c.stroke();
    c.fillStyle = CREMA; for (let k = 0; k <= hp.k; k++) { const [x, y] = P_(m.RR[2 * k], m.RR[2 * k + 1]); c.beginPath(); c.arc(x, y, 3.2, 0, 6.29); c.fill(); }
    c.restore();
    for (let k = 0; k < NHR; k++) {
      const t0 = RS0 + k * RDT, mira = t0 - .1;
      const a = aP * smooth(prog(t, mira, mira + .07)) * (1 - smooth(prog(t, t0 + .14, t0 + .32))); if (a <= .01) continue;
      const x = m.RR[2 * k], y = m.RR[2 * k + 1], [vx, vy] = corriente(x, y), [ax, ay] = P_(x, y), [bx, by] = P_(x + vx * .085, y + vy * .085);
      const cr = ease.outCubic(prog(t, mira, mira + .1));
      flecha(c, ax, ay, lerp(ax, bx, cr), lerp(ay, by, cr), AGUA, gF, pF, a);
    }
    for (let k = -1; k < NHR; k++) {
      const u = k < 0 ? t - q.hoja + .1 : t - (RS0 + k * RDT + .15), dur = k < 0 ? 1.4 : .8; if (u < 0 || u > dur) continue;
      const j = k < 0 ? 0 : k + 1, [ox, oy] = P_(m.RR[2 * j], m.RR[2 * j + 1]), gr = k < 0 ? 2.2 : 1;
      c.save(); c.globalAlpha = aP * (1 - u / dur) * .55; c.strokeStyle = CREMA; c.lineWidth = 2; c.beginPath(); c.ellipse(ox, oy, Lh * (.3 + u * 1.6 * gr), Lh * (.2 + u * 1.1 * gr), 0, 0, 6.29); c.stroke(); c.restore();
    }
    const k1 = Math.min(NHR - 1, hp.k), ang = Math.atan2(m.RR[2 * k1 + 3] - m.RR[2 * k1 + 1], m.RR[2 * k1 + 2] - m.RR[2 * k1]);
    const [hx, hy] = P_(hp.x, hp.y); hoja(c, hx, hy, ang, Lh, aP);
  }
  // ===== la hoja de las zancadas =====
  const aG = ventana(t, q.conG, q.ylaimagen + .4, .35, .3);
  if (aG > .01) {
    const at = (k: number) => P_(m.RG[2 * k], m.RG[2 * k + 1]);
    // dónde habría ido con pasos finos, al mismo tiempo de la regla
    const kf = Math.min(NG * 50, Math.round((hg.k + hg.f) * 50));
    if (kf > 0) {
      c.save(); c.globalAlpha = aG * .6; c.strokeStyle = CREMA; c.lineWidth = 3; c.setLineDash([12, 12]); c.lineDashOffset = -t * 40; c.beginPath();
      for (let k = 0; k <= kf; k++) { const [x, y] = P_(m.RX[2 * k], m.RX[2 * k + 1]); k ? c.lineTo(x, y) : c.moveTo(x, y); }
      c.stroke(); c.restore();
    }
    const aF = aG * smooth(prog(t, q.sales + .3, q.sales + .7));
    if (aF > .01) {
      const [tx2, ty2] = P_(m.RX[2 * NG * 50], m.RX[2 * NG * 50 + 1]), [sx2, sy2] = at(NG);
      luz(c, tx2, ty2, 60, CREMA, .4 * aF);
      c.save(); c.globalAlpha = aF; c.strokeStyle = CREMA; c.lineWidth = 3; c.beginPath(); c.arc(tx2, ty2, 18, 0, 6.29); c.stroke();
      c.globalAlpha = aF * .5; c.setLineDash([6, 10]); linea(c, sx2, sy2, tx2, ty2); c.restore();
    }
    for (let j = 0; j < NG; j++) {
      const vis = smooth(prog(t, JG[j] - .28, JG[j] - .1)); if (vis <= .01) continue;
      const [ax, ay] = at(j), [bx, by] = at(j + 1), cr = ease.outCubic(prog(t, JG[j] - .28, JG[j] + .02));
      flecha(c, ax, ay, lerp(ax, bx, cr), lerp(ay, by, cr), AGUA, 6, 26, aG * vis * (t > JG[j] + .35 ? .5 : 1));
      c.save(); c.globalAlpha = aG * vis; c.fillStyle = CREMA; c.beginPath(); c.arc(ax, ay, 5, 0, 6.29); c.fill(); c.restore();
      const u = t - JG[j] - .2;
      if (u > 0 && u < 1) { c.save(); c.globalAlpha = aG * (1 - u) * .55; c.strokeStyle = CREMA; c.lineWidth = 2; c.beginPath(); c.ellipse(bx, by, 16 + u * 70, 10 + u * 46, 0, 0, 6.29); c.stroke(); c.restore(); }
    }
    const k1 = Math.min(NG - 2, hg.k), ang = Math.atan2(m.RG[2 * k1 + 3] - m.RG[2 * k1 + 1], m.RG[2 * k1 + 2] - m.RG[2 * k1]);
    const tiembla = Math.sin((t - JG[3]) * 34) * .22 * (t > JG[3] ? Math.exp(-(t - JG[3]) * 3.5) : 0);
    const [hx, hy] = P_(hg.x, hg.y);
    hoja(c, hx, hy, ang + tiembla, clamp(.07 * S, 40, 70), aG * smooth(prog(t, q.conG - .15, q.conG + .25)));
  }
  mascara(c, 1);
  c.restore();
}

// ---------- el cuadro ----------
function dibuja(c: Ctx, t: number, m: Mundo) {
  const rs = respira(t, 1.4);
  const il = m.il, zL = [m.zx[il], m.zy[il]];
  const hj = hojaEn(m, t);
  // El río es otro mundo: entra con «como una hoja» y sale con «y la imagen sale chueca», con un fundido encadenado.
  const kR = smooth(prog(t, q.hoja - .4, q.hoja + .1)) * (1 - smooth(prog(t, q.ylaimagen - .3, q.ylaimagen + .1)));
  let kRunT = 0;
  if (kR < .999) {
  // ===== la cámara =====
  const PANT: Vis = { fx: 0, fy: 0, S: 600, cy: 800 }, TV: Vis = { fx: 0, fy: .2, S: 255, cy: 860 };
  const dx_ = .012 * Math.sin(t * .9), dy_ = .009 * Math.cos(t * .7);
  const leafV = (S: number): Vis => ({ fx: hj.x + dx_, fy: hj.y + dy_, S, cy: 800 });
  // La cámara sigue a la hoja con un poco de retraso: así se ven los pasos.
  let lx = 0, ly = 0; for (let j = 0; j < 6; j++) { const h2 = hojaEn(m, t - j * .09); lx += h2.x / 6; ly += h2.y / 6; }
  const sigue = (S: number): Vis => ({ fx: lx + dx_, fy: ly + dy_, S, cy: 800 });
  const claves: [number, number, Vis, (x: number) => number][] = [
    [0, 3.2, PANT, ease.outCubic],
    [3.1, 2.6, { fx: .03, fy: -.06, S: 700, cy: 800 }, ease.inOutSine],
    [q.con + .1, 2.2, PANT, ease.inOutCubic],
    [q.mil, 4.2, TV, ease.inOutCubic],
    [q.laia - .25, q.golpe - q.laia + .4, { fx: 0, fy: .1, S: 300, cy: 800 }, ease.inOutCubic],
    [q.aprendio + .25, 1.9, PANT, ease.inOutCubic],
    [q.hacia, q.ycomo - q.hacia, { fx: zL[0] * .35, fy: zL[1] * .35 - .02, S: 680, cy: 800 }, ease.inOutSine],
    [q.ycomo - .1, q.euler2 + .45 - q.ycomo, leafV(3400), ease.inOutCubic],
    [q.euler2 + .3, q.hoja - q.euler2, sigue(3400), (x) => x],
    [q.hoja - .2, 1.6, sigue(2500), ease.inOutCubic],
    [q.ylaimagen - .9, .8, PANT, ease.inOutCubic],
    [q.chueca - .4, q.conC - q.chueca + .2, { fx: 0, fy: -.06, S: 700, cy: 800 }, ease.inOutSine],
    [q.conC, q.poreso - q.conC, { fx: 0, fy: -.03, S: 650, cy: 800 }, ease.inOutSine],
    [q.poreso, 1.7, { fx: 0, fy: .15, S: 280, cy: 830 }, ease.inOutCubic],
    [q.opcion, 2.2, { fx: 0, fy: .1, S: 325, cy: 820 }, ease.inOutSine],
    [q.numero - .2, q.cincuentaE - q.numero + .4, { fx: 0, fy: .18, S: 292, cy: 830 }, ease.inOutSine],
    [q.encadapaso - .4, .75, PANT, ease.inOutCubic],                 // los números ya se fueron cuando la tele crece
    [q.encadapaso + .3, q.rostro - q.encadapaso, { fx: 0, fy: -.02, S: 650, cy: 800 }, ease.inOutSine],
    [q.rostroE, q.existia - q.rostroE, { fx: -.03, fy: -.14, S: 820, cy: 800 }, ease.inOutSine],
    [q.existia + .1, 2.3, { fx: 0, fy: .15, S: 282, cy: 700 }, ease.inOutCubic],
    [q.siguiendo, DURACION - q.siguiendo, { fx: 0, fy: .15, S: 255, cy: 700 }, ease.inOutSine],
  ];
  let v: Vis = claves[0][2];
  v = { fx: 0, fy: 0, S: 720, cy: 800 };
  for (const [a, d, vb, cur] of claves) { if (t < a) break; v = mezcla(v, vb, cur(prog(t, a, a + d))); }
  const cam: Cam = { ...v, cx: 540 };
  const S = cam.S;
  const cuerpo = 1 - smooth(prog(S, 360, 500));                       // el televisor se ve cuando la cámara está lejos
  const tipY = cam.cy + (-2.4 - cam.fy) * S, antena = cuerpo * smooth(prog(tipY, 200, 270));
  const cerca = smooth(prog(S, 1000, 1600));                          // dentro del río: ya no hay pantalla

  fondo(c, t, { gx: -cam.fx * S * .3 + rs.x * 3, gy: -cam.fy * S * .3 + rs.y * 3, gs: clamp(S / 600, .6, 1.6), lampara: 1, rejilla: 1 - cerca * .6 });
  c.save();
  c.translate(540, 960); c.rotate(rs.r); c.scale(rs.s, rs.s); c.translate(-540 + rs.x, -960 + rs.y);

  // ===== qué hacen los granos =====
  let n = P, alfaG = 1, vivo = 0, glow = 1, nA = P, alfaB = 1, kRun = 0, nRun = NA, est = 0, run: "A" | "B" | "W" | "golpe" = "A";
  const aqui = (R: Float32Array, N: number, nn: number, k: number, golpe: boolean) => { estado(m, R, N, nn, k, golpe); kRun = k; nRun = N; };
  if (t < q.con + .1) {                                                  // 1. de la estática a un rostro en 50 pasos
    aqui(m.A, NA, P, NA * ease.inOutSine(prog(t, .12, q.imagen + .2)), false);
  } else if (t < q.laia) {                                               // 2. hacia atrás, de vuelta a la estática
    aqui(m.A, NA, P, NA * (1 - ease.inOutCubic(prog(t, q.con + .15, q.mil + .2))), false);
  } else if (t < q.aprendio + .6) {                                      // 3. de golpe: un solo paso con h = 1
    run = "golpe";
    const f = ease.inCubic(prog(t, q.golpe + .02, q.golpe + .2)) * (1 - ease.outExpo(prog(t, q.aprendio + .02, q.aprendio + .5)));
    for (let i = 0; i < P; i++) { m.pos[2 * i] = lerp(m.zx[i], m.rostro.mx, f); m.pos[2 * i + 1] = lerp(m.zy[i], m.rostro.my, f); }
    kRun = f * 6;
  } else if (t < q.ycomo) {                                              // 4. un poquito más parecido a una imagen
    aqui(m.A, NA, P, 24 * prog(t, q.hacia, q.imagen2E + .1) + 9 * ease.inOutSine(prog(t, q.imagen2E + .1, q.ycomo)), true);
  } else if (t < q.miras) {                                              // 5. vuelta al principio
    aqui(m.A, NA, P, 33 * (1 - ease.inOutCubic(prog(t, q.ycomo, q.euler2 + .25))), false);
  } else if (t < q.estaE + .1) {                                         // 6. los demás granos, a la misma altura de la hoja
    aqui(m.A, NA, P, NA * hj.tl, false);
  } else if (t < q.ylaimagen - .25) {
    alfaG = 0; aqui(m.A, NA, P, 0, false);
  } else if (t < q.conC - .15) {                                         // 7. cuatro pasos grandes: chueca
    run = "B";
    const J = [q.ylaimagen + .12, q.ylaimagen + .42, q.ylaimagen + .72, q.ylaimagen + 1.02];
    let k = 0; for (const j of J) k += ease.outCubic(prog(t, j, j + .2));
    aqui(m.B, NB, P, k, false);
    alfaG = smooth(prog(t, q.ylaimagen - .25, q.ylaimagen + .05));
    // y se deshace, de vuelta a la estática
    const de = smooth(prog(t, q.conC - .45, q.conC - .15));
    if (de > 0) for (let i = 0; i < P; i++) { m.pos[2 * i] = lerp(m.pos[2 * i], m.zx[i], de); m.pos[2 * i + 1] = lerp(m.pos[2 * i + 1], m.zy[i], de); }
  } else if (t < q.tienen - .3) {                                        // 8. cincuenta pasos chiquitos: fiel
    aqui(m.A, NA, P, NA * prog(t, q.conC - .05, q.tardaE + .1), true);
  } else if (t < q.opcion + .3) {                                        // 9. de vuelta a la estática
    aqui(m.A, NA, P, NA * (1 - ease.inOutCubic(prog(t, q.tienen - .3, q.opcion + .25))), false);
  } else if (t < q.cincuentaE + .3) {                                    // 10. la palabra «Euler», con la misma regla
    run = "W"; n = P; nA = PW;
    aqui(m.W, NW, PW, NW * prog(t, q.opcion + .3, q.euler3 + .5), true);
    alfaB = 1 - smooth(prog(t, q.opcion + .3, q.opcion + 1.4));
    for (let i = PW; i < P; i++) { m.pos[2 * i] = m.zx[i]; m.pos[2 * i + 1] = m.zy[i]; }
  } else if (t < q.encadapaso) {
    run = "W"; n = P; nA = PW;
    aqui(m.W, NW, PW, NW * (1 - ease.inOutCubic(prog(t, q.cincuentaE + .3, q.encadapaso - .1))), false);
    alfaB = smooth(prog(t, q.cincuentaE + .5, q.encadapaso - .1));
    for (let i = PW; i < P; i++) { m.pos[2 * i] = m.zx[i]; m.pos[2 * i + 1] = m.zy[i]; }
  } else if (t < q.existia) {                                            // 11. el rostro, paso a paso
    const a = q.encadapaso + .08, b = q.manchas + .15, c2 = q.formas + .15, d = q.rostro + .06;
    const k = t < b ? 30 * prog(t, a, b) : t < c2 ? 30 + 10 * prog(t, b, c2) : 40 + 10 * prog(t, c2, d);
    aqui(m.A, NA, P, k, true);
  } else if (t < q.y2) {                                                 // 12. solo una regla de cambio
    aqui(m.A, NA, P, NA - 22 * ease.inOutCubic(prog(t, q.existia + .1, q.cambioE + .2)), false);
  } else {                                                               // 13. y apareció paso a paso
    aqui(m.A, NA, P, 28 + 22 * prog(t, q.y2 + .1, q.fin - .15), true);
  }
  const tRun = run === "golpe" ? 0 : kRun / nRun;
  vivo = run === "golpe" ? 1 - kRun / 6 * .6 : Math.pow(1 - clamp(tRun), 1.3);
  est = .3 * Math.pow(1 - clamp(tRun), 2.2) * (1 - cerca);
  if (t > q.empieza - 1 && t < q.laia + .5) est = Math.max(est, .42);    // la tele sin señal
  if (run === "golpe") est *= 1 - clamp(kRun / 6) * .9;
  glow = 1 - cerca * .85;
  // En el río, los demás granos son basura que flota: más tenues.
  const enRio = ventana(t, q.miras - .3, q.estaE + .05, .3, .15);
  alfaG *= 1 - enRio * .35;

  // ===== la pantalla =====
  const brillo = clamp(.35 + tRun * .65);
  tele(c, cam, t, cuerpo, antena, Math.sin(Math.max(0, t - q.estatica) * 5) * .07 * ventana(t, q.estatica, q.senalE, .1, .6), brillo);
  c.save();
  if (cerca < .99) {
    const [x0, y0] = aPantalla(cam, -4 / 3, -1);
    rr(c, x0, y0, S * 8 / 3, S * 2, S * .11);
    const gv = c.createRadialGradient(cam.cx - cam.fx * S, cam.cy - cam.fy * S, S * .2, cam.cx - cam.fx * S, cam.cy - cam.fy * S, S * 1.7);
    gv.addColorStop(0, rgba("#1B1916", 1 - cerca)); gv.addColorStop(1, rgba("#050505", 1 - cerca));
    c.fillStyle = gv; c.fill();                                          // vidrio de la pantalla
    c.clip();
  }
  estatica(c, m, cam, t, est);
  // Barras que ruedan: una tele sin señal.
  const aBar = ventana(t, q.estatica - .1, q.laia - .1, .3, .5) * cuerpo;
  if (aBar > .01) {
    const [, y0] = aPantalla(cam, 0, -1), [, y1] = aPantalla(cam, 0, 1), hh = y1 - y0;
    for (const k of [0, .55]) {
      const yb = y0 + ((((t - q.estatica) * .55 + k) % 1 + 1) % 1) * (hh * 1.4) - hh * .2;
      const gb = c.createLinearGradient(0, yb - hh * .12, 0, yb + hh * .12);
      gb.addColorStop(0, "rgba(240,230,214,0)"); gb.addColorStop(.5, `rgba(240,230,214,${.2 * aBar})`); gb.addColorStop(1, "rgba(240,230,214,0)");
      c.fillStyle = gb; c.fillRect(0, yb - hh * .12, 1080, hh * .24);
    }
  }

  // Caminos del principio: cada grano siguió su corriente.
  const aLin = ventana(t, q.esta - .1, q.mil, .3, .4);
  if (aLin > .01) {
    const kh = t < q.con + .1 ? NA * ease.inOutCubic(prog(t, q.esta - .1, q.ecdif + .5)) : kRun;
    caminos(c, cam, m.A, NA, P, 16, kh, 0, aLin * .38, 1.6);
  }

  // Los granos.
  granos(c, m, cam, t, n, { alfa: alfaG, vivo, glow, nA, alfaB });
  // De golpe: todo cae en el mismo punto, como una tele que se apaga.
  if (run === "golpe" && kRun > .5) {
    const [dx, dy] = aPantalla(cam, m.rostro.mx, m.rostro.my), a = clamp(kRun / 6);
    luz(c, dx, dy, 120 + 60 * Math.sin(t * 9), "#FFF4E2", .7 * a); luz(c, dx, dy, 30, "#FFFFFF", a);
  }

  // Las flechas de la regla: una en cada lugar.
  const aCampo = ventana(t, q.encada, q.ycomo + .2, .1, .6);
  if (aCampo > .01) {
    const dim = ventana(t, q.una, q.ycomo, .4, .5);
    campo(c, m, cam, t, tRun, aCampo * (.75 + .25 * dim), q.encada - .05, dim);
  }
  const aCampo2 = ventana(t, q.regla - .3, q.fin - .2, .4, .8);
  if (aCampo2 > .01) campo(c, m, cam, t, tRun, aCampo2, q.regla - .4, 1);

  // La hoja que va a resolverse: un anillo alrededor de su grano.
  const aMarca = ventana(t, q.tedice, q.ycomo + .9, .3, .4);
  if (aMarca > .01) {
    const [x, y] = aPantalla(cam, m.pos[2 * il], m.pos[2 * il + 1]);
    c.save(); c.globalAlpha = aMarca; c.strokeStyle = CREMA; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 22 + Math.sin(t * 5) * 3, 0, 6.29); c.stroke(); c.restore();
    const [vx, vy] = regla(m.rostro, m.pos[2 * il], m.pos[2 * il + 1], Math.min(tRun, .96)), k = .09 / (Math.hypot(vx, vy) + 1e-9);
    const [bx, by] = aPantalla(cam, m.pos[2 * il] + vx * k, m.pos[2 * il + 1] + vy * k);
    flecha(c, x, y, bx, by, AGUA, 5, 18, aMarca);
  }
  c.restore();                                                           // fin del recorte de la pantalla

  // ===== Euler a mano: el grano mira su flecha y da dos pasitos =====
  const aHoja = ventana(t, q.euler2 - .2, q.hoja - .15, .4, .35);
  if (aHoja > .01) {
    // Alrededor del grano, la regla en cada lugar cercano: el paso h · f(x) que daría ahí, al tiempo del paso que toca.
    const kk = t >= PH.mira[1] ? 1 : 0, tk = kk / NH, esp = .028, R0 = .14;
    const cx0 = Math.round(hj.x / esp) * esp, cy0 = Math.round(hj.y / esp) * esp;
    for (let gy = -5; gy <= 5; gy++) for (let gx = -5; gx <= 5; gx++) {
      const x = cx0 + gx * esp, y = cy0 + gy * esp, d = Math.hypot(x - hj.x, y - hj.y);
      const a = aHoja * .55 * smooth(clamp(1 - d / R0)); if (a < .02) continue;
      const [vx, vy] = regla(m.rostro, x, y, tk), [ax, ay] = aPantalla(cam, x, y), [bx, by] = aPantalla(cam, x + vx / NH, y + vy / NH);
      flecha(c, ax, ay, bx, by, AGUA, 2.6, 12, a);
    }
    // sus dos pasos: la flecha crece al mirar, y el grano se mueve por ella
    for (let k = 0; k < 2; k++) {
      const vis = smooth(prog(t, PH.mira[k], PH.mira[k] + .2)); if (vis <= .01) continue;
      const [ax, ay] = aPantalla(cam, m.H05[2 * k], m.H05[2 * k + 1]), [bx, by] = aPantalla(cam, m.H05[2 * k + 2], m.H05[2 * k + 3]);
      const hecho = smooth(prog(t, PH.st[k] + .2, PH.st[k] + .6)), crece = ease.outCubic(prog(t, PH.mira[k], PH.mira[k] + .25));
      flecha(c, ax, ay, lerp(ax, bx, crece), lerp(ay, by, crece), AGUA, lerp(7, 3.5, hecho), lerp(26, 14, hecho), aHoja * vis * lerp(1, .5, hecho));
      c.save(); c.globalAlpha = aHoja * vis * .8; c.fillStyle = CREMA; c.beginPath(); c.arc(ax, ay, 5, 0, 6.29); c.fill(); c.restore();
    }
    const [hx, hy] = aPantalla(cam, hj.x, hj.y);
    luz(c, hx, hy, 70, CREMA, .5 * aHoja);
    c.save(); c.globalAlpha = aHoja; c.fillStyle = CREMA; c.beginPath(); c.arc(hx, hy, 11, 0, 6.29); c.fill();
    c.strokeStyle = CREMA; c.lineWidth = 3; c.beginPath(); c.arc(hx, hy, 30 + Math.sin(t * 5) * 3, 0, 6.29); c.stroke(); c.restore();
  }
  c.restore();

  // Mientras «Euler · 1768» sigue escrito, la tele que se aleja no sube a la zona del texto: la máscara la tapa entera.
  mascara(c, Math.max(cerca, smooth(prog(S, 420, 560)), ventana(t, q.euler1 - .05, q.empieza - .55 + .35, .25, .35)));
  kRunT = kRun;
  }
  if (kR > .001) {
    if (kR > .999) dibujaRio(c, t, m);
    else {
      const g = m.rioG; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 1080, 1920); dibujaRio(g, t, m);
      c.save(); c.globalAlpha = kR; c.drawImage(m.rioCv, 0, 0); c.restore();
    }
  }

  // ===== el texto =====
  frase(c, t, q.esta - .05, q.ecdifE + .15, ["está resolviendo una ", { s: "ecuación diferencial", it: true }], 1490, 66);
  // Euler, 1768: nombre y libro en tipografía, nada de retrato.
  const aE = ventana(t, q.euler1 - .05, q.empieza - .55, .25, .3);
  if (aE > .01) {
    c.save(); c.globalAlpha = aE; c.textBaseline = "alphabetic";
    c.font = serif(116); const w1 = c.measureText("Euler").width; c.font = mono(60); const w2 = c.measureText("1768").width;
    const x0 = 540 - (w1 + 40 + w2) / 2, sube = (1 - ease.outCubic(prog(t, q.euler1 - .05, q.euler1 + .4))) * 20;
    c.font = serif(116); c.fillStyle = CREMA; c.textAlign = "left"; c.fillText("Euler", x0, 1488 + sube);
    const a2 = smooth(prog(t, q.mil - .1, q.mil + .2));
    c.globalAlpha = aE * a2; c.font = mono(60); c.fillStyle = rgba(CREMA, .8); c.fillText("1768", x0 + w1 + 40, 1488);
    c.font = serif(42, true); c.fillStyle = rgba(CREMA, .6); c.textAlign = "center"; c.fillText("Institutionum calculi integralis", 540, 1560);
    c.restore();
  }
  frase(c, t, q.estatica - .05, q.laia - .4, ["estática: una tele ", { s: "sin señal", it: true }], 1490, 70);
  frase(c, t, q.laia, q.aprendio - .35, ["no sabe dibujar ", { s: "de golpe", it: true }], 1490, 72);
  rotulo(c, t, q.golpe, q.aprendio + .15, "h = 1 · un solo paso", 1566, 40);
  frase(c, t, q.una - .1, q.eso - .4, ["una ", { s: "flecha", it: true, color: AGUA }, " en cada lugar"], 1490, 74);
  frase(c, t, q.eso, q.notd - .4, [{ s: "ecuación diferencial", it: true }], 1500, 104);
  frase(c, t, q.notd, q.ycomo - .3, ["no te da la imagen:"], 1450, 66);
  frase(c, t, q.tedice, q.ycomo - .3, [{ s: "te dice cómo cambiar", it: true, color: AGUA }], 1540, 66);
  frase(c, t, q.comoE - .05, q.miras - .35, ["como ", { s: "Euler", it: true }], 1500, 104);
  rotulo(c, t, q.miras + .1, q.hoja - .5, `h = 0.05 · paso ${Math.min(2, hj.k + (hj.f > .5 ? 1 : 0))}`, 1566, 40);
  const hr = hojaRio(m, t);
  rotulo(c, t, q.hoja + .25, q.conG - .45, `h = 0.05 · paso ${t < RS0 ? 0 : hr.k + (hr.f > .5 ? 1 : 0)}`, 1566, 40);
  frase(c, t, q.solo, q.estaE + .1, ["solo la ", { s: "corriente", it: true, color: AGUA }, " donde está"], 1490, 70);
  rotulo(c, t, q.conG, q.ylaimagen - .45, "h = 0.5 · 4 pasos", 1566, 40);
  rotulo(c, t, q.ylaimagen + .1, q.conC - .4, "h = 0.25 · 4 pasos", 1566, 40);
  frase(c, t, q.ylaimagen + .3, q.conC - .45, ["la imagen sale ", { s: "chueca", it: true }], 1490, 72);
  rotulo(c, t, q.conC - .05, q.poreso - .2, `h = 0.02 · paso ${Math.min(NA, Math.floor(NA * prog(t, q.conC - .05, q.tardaE + .1) + .4))} de 50`, 1566, 40);
  frase(c, t, q.fiel - .3, q.poreso - .4, ["sale ", { s: "fiel", it: true }, "… y tarda más"], 1490, 72);
  // Veinte, treinta, cincuenta: el número de pasos en tipografía, y debajo una regla con esos pasos (h = 1/N).
  const aN = ventana(t, q.veinte - .1, q.encadapaso - .7, .2, .35);
  if (aN > .01) {
    ([[q.veinte, 20, 270], [q.treinta, 30, 540], [q.cincuenta, 50, 810]] as const).forEach(([ini, N, x]) => {
      const a = smooth(prog(t, ini - .12, ini + .1)) * aN; if (a <= .01) return;
      const s = resorte(t - ini + .12, 2.2, .5);
      c.save(); c.globalAlpha = a; c.translate(x, 1470); c.scale(.7 + .3 * s, .7 + .3 * s);
      c.font = mono(100); c.fillStyle = CREMA; c.textAlign = "center"; c.textBaseline = "alphabetic"; c.fillText(String(N), 0, 0); c.restore();
      const dib = ease.outCubic(prog(t, ini, ini + .45));
      c.save(); c.globalAlpha = a; c.strokeStyle = AGUA; c.lineWidth = 3;
      linea(c, x - 105, 1532, x - 105 + 210 * dib, 1532);
      for (let j = 0; j <= N; j++) { const xx = x - 105 + 210 * j / N; if (xx > x - 105 + 210 * dib + .5) break; linea(c, xx, 1514, xx, 1532); }
      c.restore();
    });
  }
  rotulo(c, t, q.encadapaso, q.nadie - .35, `paso ${Math.min(NA, Math.floor(kRunT + .02))} de 50`, 1566, 40);
  frase(c, t, q.nadie, q.existia - .45, ["Nadie guardó ", { s: "esta imagen", it: true }], 1490, 74);
  frase(c, t, q.existia, q.paso - .45, ["solo una ", { s: "regla de cambio", it: true, color: AGUA }], 1490, 72);
  // El renglón.
  const aR = smooth(prog(t, q.y2 - .1, q.y2 + .3));
  if (aR > .01) {
    const RENGLON: Trazo[] = [{ s: "x", it: true }, { s: " ← " }, { s: "x", it: true }, { s: " + ", it: false }, { s: "h · f(x)", it: true, color: AGUA }];
    renglon(c, t, q.y2, q.siguiendo - .1, RENGLON, 1310, 112, aR);
  }
  frase(c, t, q.paso - .1, DURACION + 1, ["paso a paso, ", { s: "siguiendo la corriente", it: true }], 1495, 66);

  vineta(c, 1);
  const fin = 1 - smooth(prog(t, DURACION - 1.3, DURACION - .1));
  cabecera(c, t, 15, DURACION, smooth(prog(t, .2, .8)) * fin);
  if (fin < 1) { c.fillStyle = `rgba(0,0,0,${(1 - fin) * .88})`; c.fillRect(0, 0, 1080, 1920); }
}

export const Pieza: React.FC = () => <Lienzo dibuja={dibuja} preparar={prepara} fondo={FONDO} />;
