// Capítulo 15 de «Cálculo, el idioma del cambio»: las redes neuronales más profundas (las residuales) hacen por dentro el
// método de Euler, y así dos espirales enredadas se desenredan hasta que una recta las separa.
// Todo lo que se ve sale de UNA regla integrada de verdad en `prepara`:
//   - Dos espirales de canicas: clase A (CREMA) en θ = a·r, clase B (BRASA) en θ = a·r + π, con a = 2.2π y r de 0.14 a 1,
//     80 canicas por clase, repartidas a la misma distancia sobre cada brazo, con un temblor sembrado de ±0.008.
//   - El campo v(x) = −a·|x|·J·x: un giro que crece con el radio (velocidad angular −a·r). Las desenreda EXACTO en t = 1:
//     A cae en el rayo θ = 0 y B en θ = π. Es un campo válido, ilustrativo; no uno entrenado.
//   - Euler, x ← x + h·f(x), con N pasos (h = 1/N):  N = 152 (las capas de la red): siguen la corriente y una recta vertical
//     las separa sin un error;  N = 6: cada paso multiplica el radio por √(1 + (a·r·h)²) y los puntos salen disparados;
//     N = 1 («de golpe»): todo sale volando.  Los conteos de «mal clasificados» se calculan cuadro por cuadro.
//   - La torre: la capa k es una lámina de vidrio a la altura k·DZ; cada punto la cruza en x_k. Entre lámina y lámina el
//     camino es recto: es el paso de Euler. En «en vez de capas», los caminos se vuelven las hélices exactas.
//   - La hoja va en un río con su propio campo (un cauce que serpentea); sus pasitos de h = 0.05 se integran de verdad.
// AGUA = el cambio (flechas, corriente, pasos). BRASA = la clase B y el término que se bautiza. CREMA lo demás.
import React from "react";
import { azar, camara, mezclaVista, type Vista } from "../../kit";
import { cue, Lienzo, mono, serif } from "../../marca";
import type { Trazo } from "../calculo";
import { AGUA, BRASA, cabecera, clamp, CREMA, ease, FONDO, fondo, frase, lerp, luz, prog, renglon, respira, rgba, smooth, vineta } from "../calculo";
import palabras from "./palabras.json";
import duracion from "./duracion.json";

export const DURACION = duracion.dur;
const T = cue(palabras);
type Ctx = CanvasRenderingContext2D;

// ---------- tiempos (la voz manda) ----------
const q = {
  redes: T("redes neuronales").s, cientos: T("cientos de capas").s, por: T("por dentro").s, metodo: T("un método").s,
  euler1: T("euler").s, mil: T("mil setecientos").s, ochoE: T("sesenta y ocho").e,
  mira: T("mira estos puntos").s, dos: T("dos espirales").s, enredadasE: T("enredadas").e,
  ninguna: T("ninguna línea recta").s, separarE: T("puede separar").e,
  lared: T("la red no las").s, golpe: T("de golpe").s, golpeE: T("de golpe").e, aprende: T("aprende otra").s - .15,
  encada: T("en cada lugar").s, hacia: T("hacia dónde empujar").s, tantito: T("tantito").s, tantitoE: T("tantito").e,
  una: T("flecha en cada").s - .4, lugarE: T("flecha en cada lugar").e,            // «Una» viene estirada sobre la pausa
  eso: T("es una ecuación").s - .3, ecdif: T("ecuación diferencial").s, ecdifE: T("ecuación diferencial").e,   // y «Eso» también
  notd: T("no te dice").s, puntoE: T("termina cada punto").e, tedice: T("te dice cómo").s, cambiarE: T("cómo cambiar").e,
  ycomo: T("y cómo se resuelve").s, comoE: T("como euler").s, euler2E: T("como euler").e,
  miras: T("miras la flecha").s, das: T("das un pasito").s, pasito1: T("pasito", T("das un pasito").i).s,
  vuelves: T("vuelves a mirar").s, otro: T("otro pasito").s, pasito2: T("pasito", T("otro pasito").i).s, otroE: T("otro pasito").e,
  hoja: T("como una hoja").s, nunca: T("nunca conoce").s, solo: T("solo la corriente").s, estaE: T("justo donde está").e,
  conG: T("con pasos grandes").s, grandes: T("pasos grandes").s, llegas: T("llegas rápido").s, pero: T("pero te sales").s,
  sales: T("te sales").s, corrE: T("de la corriente", T("pero te sales").i).e,
  conC: T("con pasos chiquitos").s, rio: T("sigues el río").s, tardas: T("y tardas más").s, masE: T("tardas más").e,
  enuna: T("en una red profunda").s, capa: T("cada capa").s, toma: T("toma los puntos").s, empE: T("un empujoncito").e,
  q15: T("en dos mil quince").s, ciento: T("ciento cincuenta").s, armadas: T("armadas así").s, ganaron: T("ganaron la").s,
  imagenesE: T("reconocer imágenes").e,
  q18: T("y en dos mil dieciocho").s, d18: T("dos mil dieciocho").s, articulo: T("un artículo").s, llevo: T("lo llevó").s, envez: T("en vez de capas").s,
  directamente: T("directamente").s, ecdif3E: T("ecuación diferencial", T("directamente").i).e,
  paso: T("tras paso").s - .42,                                                      // «Paso» la estira Whisper: suena 0.42 s antes de «tras»
  desenredanE: T("se desenredan").e, hasta: T("hasta que una").s, recta: T("línea recta basta").s, basta: T("basta").s,
  separarlas: T("separarlas").s, separarlasE: T("separarlas").e,
  nadie: T("nadie le dijo").s, puntoE2: T("poner cada punto").e,
  soloA: T("solo aprendió").s, regla: T("regla de cambio").s, cambioE: T("regla de cambio").e,
  ysig: T("siguió").s - .35, pasoapaso: T("paso a paso").s, fin: T("paso a paso").e,
};

// ---------- las espirales y su regla ----------
const A = 2.2 * Math.PI;           // a: el giro crece con el radio
const R0 = .14, NPC = 80, NB = 2 * NPC;
const NF = 152, NG = 6, HP = .05;  // pasos: las capas, los grandes, y los pasitos que se ven de cerca
const W = 1.4;                     // media lámina de vidrio
const HT = 6, DZ = HT / NF;        // alto de la torre: la capa k vive a la altura k·DZ
const RB = .019;                   // radio de una canica
const KAP = .06;                   // segundos de la regla que corren por segundo de video, en las corrientes que se ven fluir
const campoV = (x: number, y: number): [number, number] => { const r = Math.hypot(x, y); return [A * r * y, -A * r * x]; };

/** Euler con N pasos (h = 1/N) para n puntos. Devuelve los N + 1 estados, intercalados (x, y). */
function integra(X0: Float32Array, n: number, N: number): Float32Array {
  const R = new Float32Array((N + 1) * n * 2); R.set(X0);
  const h = 1 / N;
  for (let k = 0; k < N; k++) {
    const a = k * n * 2, b = a + n * 2;
    for (let i = 0; i < n; i++) {
      const x = R[a + 2 * i], y = R[a + 2 * i + 1], r = Math.hypot(x, y);
      R[b + 2 * i] = x + h * A * r * y; R[b + 2 * i + 1] = y - h * A * r * x;
    }
  }
  return R;
}

// ---------- el río (otro campo, declarado; del capítulo anterior a este) ----------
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

// ---------- el mundo ----------
type Piedra = { x: number; y: number; r: number; a: number; e: number };
type Mundo = {
  X0: Float32Array; r0: Float32Array; th0: Float32Array; arco: Float32Array;
  F: Float32Array; G: Float32Array; U: Float32Array;
  ps: number; pg: number; PH: Float32Array;
  pos: Float32Array; sx: Float32Array; sy: Float32Array; ss: Float32Array; ok: Uint8Array; mal: Uint8Array;
  guia: Float32Array[]; flechas: { x: number; y: number; d: number }[]; trz: Float32Array;
  RR: Float32Array; arcY: Float32Array; arcS: Float32Array; motas: Float32Array; piedras: Piedra[];
  rioCv: HTMLCanvasElement; rioG: Ctx;
};

function prepara(): Mundo {
  // Cada brazo se reparte a la misma distancia: longitud de arco de θ = a·r.
  const NA = 4001, rr = new Float64Array(NA), sa = new Float64Array(NA);
  for (let i = 0; i < NA; i++) {
    rr[i] = R0 + (1 - R0) * i / (NA - 1);
    if (i) { const d = (r: number) => Math.sqrt(1 + (A * r) ** 2); sa[i] = sa[i - 1] + (d(rr[i]) + d(rr[i - 1])) / 2 * (rr[i] - rr[i - 1]); }
  }
  const rDeS = (s: number) => { let lo = 0, hi = NA - 1; while (lo < hi) { const md = (lo + hi) >> 1; if (sa[md] < s) lo = md + 1; else hi = md; } return lo ? lerp(rr[lo - 1], rr[lo], (s - sa[lo - 1]) / (sa[lo] - sa[lo - 1] + 1e-12)) : rr[0]; };
  const X0 = new Float32Array(NB * 2), r0 = new Float32Array(NB), th0 = new Float32Array(NB), arco = new Float32Array(NB);
  const rj = azar(97);
  for (let cl = 0; cl < 2; cl++) for (let j = 0; j < NPC; j++) {
    const i = cl * NPC + j, u = (j + .5) / NPC, r = rDeS(u * sa[NA - 1]), th = A * r + cl * Math.PI;
    X0[2 * i] = r * Math.cos(th) + (rj() - .5) * .016; X0[2 * i + 1] = r * Math.sin(th) + (rj() - .5) * .016;
    r0[i] = Math.hypot(X0[2 * i], X0[2 * i + 1]); th0[i] = Math.atan2(X0[2 * i + 1], X0[2 * i]); arco[i] = u;
  }
  const F = integra(X0, NB, NF), G = integra(X0, NB, NG), U = integra(X0, NB, 1);
  // P*: la canica que se ve de cerca (clase A, r ≈ 0.62). pg: la que se sale de su corriente con pasos grandes (r ≈ 0.45).
  let ps = 0, pg = 0;
  for (let j = 0; j < NPC; j++) { if (Math.abs(r0[j] - .62) < Math.abs(r0[ps] - .62)) ps = j; if (Math.abs(r0[j] - .45) < Math.abs(r0[pg] - .45)) pg = j; }
  const PH = integra(new Float32Array([X0[2 * ps], X0[2 * ps + 1]]), 1, 20).subarray(0, 8);   // h = 1/20 = 0.05: sus tres primeros pasitos
  // Guías de los dos brazos (la curva exacta θ = a·r).
  const guia: Float32Array[] = [];
  for (let cl = 0; cl < 2; cl++) {
    const g = new Float32Array(240 * 2);
    for (let i = 0; i < 240; i++) { const r = R0 + (1 - R0) * i / 239, th = A * r + cl * Math.PI; g[2 * i] = r * Math.cos(th); g[2 * i + 1] = r * Math.sin(th); }
    guia.push(g);
  }
  const flechas: { x: number; y: number; d: number }[] = [];
  for (let j = -7; j <= 7; j++) for (let i = -7; i <= 7; i++) { const x = i * .19, y = j * .19, d = Math.hypot(x, y); if (d < .1 || d > 1.34) continue; flechas.push({ x, y, d }); }
  // Corrientes que se ven fluir: cada una gira en su círculo con la velocidad exacta del campo.
  const rt = azar(31), NT = 230, trz = new Float32Array(NT * 3);
  for (let i = 0; i < NT; i++) { trz[3 * i] = Math.sqrt(.012 + rt() * (1.8 - .012)); trz[3 * i + 1] = rt() * 6.2832; trz[3 * i + 2] = .4 + rt() * .6; }
  // El río.
  const RR = eulerRio(YR, HR, NHR);
  const nAr = 2400, arcY = new Float32Array(nAr), arcS = new Float32Array(nAr); let s = 0;
  for (let i = 0; i < nAr; i++) { const y = -2.8 + i * 4.4 / (nAr - 1); if (i) s += Math.hypot(rioX(y) - rioX(arcY[i - 1]), y - arcY[i - 1]); arcY[i] = y; arcS[i] = s; }
  const ra = azar(77), NMO = 360, motas = new Float32Array(NMO * 2);
  for (let i = 0; i < NMO; i++) { motas[2 * i] = (ra() * 2 - 1) * RW * .96; motas[2 * i + 1] = ra() * s; }
  const piedras: Piedra[] = [];
  for (let i = 0; i < 320; i++) {
    const y = -2.6 + ra() * 4.1, lado = ra() < .5 ? -1 : 1, u = lado * (RW + .014 + Math.pow(ra(), 1.6) * .7);
    piedras.push({ x: rioX(y) + u, y, r: .007 + Math.pow(ra(), 2.4) * .045, a: ra() * 3.14, e: .5 + ra() * .45 });
  }
  const rioCv = document.createElement("canvas"); rioCv.width = 1080; rioCv.height = 1920;
  return {
    X0, r0, th0, arco, F, G, U, ps, pg, PH,
    pos: new Float32Array(NB * 2), sx: new Float32Array(NB), sy: new Float32Array(NB), ss: new Float32Array(NB), ok: new Uint8Array(NB), mal: new Uint8Array(NB),
    guia, flechas, trz, RR, arcY, arcS, motas, piedras, rioCv, rioG: rioCv.getContext("2d")!,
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
/** Lectura de instrumento en mono, con la misma entrada y salida que `frase`. */
function rotulo(c: Ctx, t: number, ini: number, fin: number, s: string, y = 1572, px = 44, alfa = .8) {
  const a = smooth(prog(t, ini - .05, ini + .18)) * (1 - smooth(prog(t, fin, fin + .3)));
  if (a <= .003) return;
  c.save(); c.globalAlpha = a * alfa; c.font = mono(px); c.fillStyle = CREMA; c.textAlign = "center"; c.textBaseline = "alphabetic";
  // @ts-ignore
  c.letterSpacing = "2px"; c.fillText(s, 540, y); c.restore();
}
/** Las zonas del texto: arriba la cabecera y abajo las frases, limpias. Nada del mundo llega ahí. */
function mascara(c: Ctx, a: number) {
  if (a <= .01) return;
  let g = c.createLinearGradient(0, 1330, 0, 1420); g.addColorStop(0, "rgba(10,9,8,0)"); g.addColorStop(1, `rgba(10,9,8,${.97 * a})`);
  c.fillStyle = g; c.fillRect(-40, 1330, 1160, 90); c.fillStyle = `rgba(10,9,8,${.97 * a})`; c.fillRect(-40, 1419, 1160, 541);
  g = c.createLinearGradient(0, 160, 0, 215); g.addColorStop(0, `rgba(10,9,8,${.95 * a})`); g.addColorStop(1, "rgba(10,9,8,0)");
  c.fillStyle = g; c.fillRect(-40, 160, 1160, 55); c.fillStyle = `rgba(10,9,8,${.95 * a})`; c.fillRect(-40, -40, 1160, 201);
}
const limita = (x: number, y: number, R = 7): [number, number] => { const r = Math.hypot(x, y); return r > R ? [x * R / r, y * R / r] : [x, y]; };

// ---------- la cámara ----------
type Toma = { v: Vista; cy: number };
type Cam3 = ReturnType<typeof camara>;
function mezclaToma(a: Toma, b: Toma, k: number): Toma { if (k <= 0) return a; if (k >= 1) return b; return { v: mezclaVista(a.v, b.v, k), cy: lerp(a.cy, b.cy, k) }; }
/** Las guías de los brazos empiezan a trazarse con «puntos:», antes de «dos espirales» (la partitura usa lo mismo). */
const G_INI = q.mira + .75;
const yawTop = (t: number) => .13 * Math.sin(t * .11 + .4) + .05 * Math.sin(t * .37);
const vista = (tx: number, ty: number, tz: number, yaw: number, pitch: number, dist: number, cy = 760): Toma => ({ v: { tx, ty, tz, yaw, pitch, dist }, cy });

// ---------- qué hacen las canicas en cada momento ----------
type Estado = {
  R: Float32Array; N: number; k: number; salto: boolean; phi: number; ex: number;
  laminas: number; kLam: number; frente: number; placa: number; estela: number; canicas: number; fantasma: number;
  flechasA: number; flechasIni: number; corrientes: number; circulos: number; piso: number; empuje: number;
  kEst: number; vuelta: number; disuelve: number;
};
/** El paso k (fraccionario) de la torre que llevan las canicas en el arranque: ya se mueven en el primer cuadro. */
const kArranque = (t: number) => { const u = prog(t, -.3, q.metodo + .9); return NF * u * (1.6 - .6 * u); };
/** Pasos chiquitos (h = 1/152): 12 por segundo, y en la torre más rápido, hasta llegar a 152 al final del empujoncito. */
const kChicos = (t: number) => {
  const a = q.conC + .1, b = q.enuna - .2, kb = 12 * (b - a), fin = q.empE + .15;
  return t < b ? Math.max(0, 12 * (t - a)) : Math.min(NF, kb + (NF - kb) * prog(t, b, fin));
};
const JG = Array.from({ length: NG }, (_, j) => q.grandes + j * .36);       // los seis pasos grandes
const kGrandes = (t: number) => { let k = 0; for (const j of JG) k += ease.outCubic(prog(t, j, j + .2)); return k; };
const kPulso = (t: number) => NF * prog(t, q.q15 - .1, q.imagenesE + .3);       // en 2015 los puntos vuelven a cruzar las 152
const kRepite = (t: number) => NF * prog(t, q.paso, q.desenredanE + .1);         // paso tras paso, ya de frente
const kLuz = (t: number) => NF * prog(t, q.ysig - .2, q.fin + .05);             // al final, una luz recorre las capas

function estado(t: number, m: Mundo): Estado {
  const e: Estado = { R: m.F, N: NF, k: 0, salto: false, phi: 0, ex: 0, laminas: 0, kLam: 0, frente: -9, placa: 1, estela: 0, canicas: 1, fantasma: 0,
    flechasA: 0, flechasIni: q.encada - .05, corrientes: 0, circulos: 0, piso: 0, empuje: 0, kEst: -1, vuelta: 0, disuelve: -1 };
  if (t < q.mira + .3) {                                          // 1. la torre: los puntos la cruzan capa por capa
    const back = ease.inOutCubic(prog(t, q.mira - .95, q.mira + .15));
    e.k = Math.min(NF, kArranque(t)) * (1 - back); e.phi = 1 - smooth(prog(t, q.mira - .3, q.mira + .25)); e.laminas = 1 - smooth(prog(t, q.mira - .9, q.mira - .15)); e.kLam = NF;
    e.frente = e.k; e.estela = .2 * (1 - back * .5); e.fantasma = .45 * (1 - back); e.placa = .5 + .5 * back;
  } else if (t < q.lared) {                                       // 2. las espirales, de frente
  } else if (t < q.aprende + .75) {                               // 3. de golpe: un solo paso con h = 1
    e.R = m.U; e.N = 1;
    e.k = ease.outExpo(prog(t, q.golpe + .02, q.golpe + .4)) * (1 - ease.inOutCubic(prog(t, q.aprende + .05, q.aprende + .7)));
    e.estela = .5 * ventana(t, q.golpe + .02, q.aprende + .3, .05, .4);
  } else if (t < q.hoja + .1) {                                   // 4. una flecha en cada lugar
    e.flechasA = 1 - smooth(prog(t, q.ycomo + .5, q.miras - .1)) * .85;
    e.corrientes = smooth(prog(t, q.una - .25, q.una + .5));
    e.canicas = 1 - .62 * ventana(t, q.notd, q.ycomo + .2, .4, .6);
  } else if (t < q.conC - .1) {                                   // 5. pasos grandes: se salen de la corriente
    e.R = m.G; e.N = NG;
    const vuelta = ease.inOutCubic(prog(t, q.corrE + .3, q.conC - .15));
    e.k = kGrandes(t); e.circulos = smooth(prog(t, q.conG - .3, q.grandes)); e.estela = .2 * (1 - vuelta);
    e.vuelta = vuelta;
  } else if (t < q.q15 - .5) {                                    // 6. pasos chiquitos, y cada paso se vuelve una capa
    e.k = kChicos(t); e.circulos = 1 - smooth(prog(t, q.enuna - .3, q.enuna + .6)); e.estela = .4 - .18 * smooth(prog(t, q.enuna, q.enuna + 1.5));
    e.phi = ease.inOutCubic(prog(t, q.enuna - .1, q.enuna + 2));
    e.laminas = smooth(prog(t, q.enuna, q.enuna + 1.2)); e.kLam = e.k; e.frente = e.k;
    e.empuje = ventana(t, q.toma - .1, q.empE + .1, .3, .4);
  } else if (t < q.q18) {                                         // 7. 2015: 152 capas, y los puntos las vuelven a cruzar
    e.phi = 1; e.laminas = 1; e.kLam = NF; e.estela = .2; e.placa = .4;
    const fuera = smooth(prog(t, q.q15 - .5, q.q15 - .2));
    if (t < q.q15 - .15) { e.k = NF; e.canicas = 1 - fuera; }
    else { e.k = kPulso(t); e.canicas = smooth(prog(t, q.q15 - .12, q.q15 + .2)); }
    e.frente = e.k; e.kEst = NF;
  } else if (t < q.paso - 1.1) {                                  // 8. 2018: en vez de capas, una ecuación diferencial
    e.k = NF; e.phi = 1; e.kLam = NF; e.estela = .2 + .1 * smooth(prog(t, q.envez, q.envez + 1.5)); e.placa = .4;
    e.ex = ease.inOutCubic(prog(t, q.envez - .1, q.envez + 1.8));
    e.laminas = 1; e.disuelve = prog(t, q.envez - .15, q.envez + 1.6);
  } else if (t < q.nadie - .45) {                                 // 9. paso tras paso, de frente, y la recta
    const a = q.paso - 1.1;
    e.phi = 1 - ease.inOutCubic(prog(t, a, a + 1)); e.ex = 1 - ease.inOutCubic(prog(t, a, a + .8));
    e.k = t < q.paso - .02 ? NF * (1 - ease.inOutCubic(prog(t, a + .05, q.paso - .05))) : kRepite(t);
    e.estela = .38; e.fantasma = .22 * smooth(prog(t, q.paso - .6, q.paso)); e.placa = 1;
  } else {                                                        // 10. la torre otra vez, entendida
    e.k = NF; e.phi = ease.inOutCubic(prog(t, q.nadie - .4, q.nadie + 1.9)); e.laminas = smooth(prog(t, q.nadie, q.nadie + 1.5)); e.kLam = NF;
    e.estela = .22; e.fantasma = .3; e.placa = .5; e.piso = smooth(prog(t, q.soloA - .1, q.soloA + .9));
    e.frente = t > q.ysig - .25 ? kLuz(t) : -9;
  }
  if (e.kEst < 0) e.kEst = e.k;
  return e;
}

// ---------- el dibujo del mundo de las espirales ----------
function posCanica(m: Mundo, e: Estado, i: number, out: [number, number]) {
  const R = e.R, N = e.N; let k = clamp(e.k, 0, N), k0 = Math.floor(k); if (k0 >= N) k0 = N - 1; let f = k - k0;
  if (e.salto) f = ease.outCubic(clamp(f / .6));
  const a = k0 * NB * 2 + 2 * i, b = a + NB * 2;
  let x = R[a] + (R[b] - R[a]) * f, y = R[a + 1] + (R[b + 1] - R[a + 1]) * f;
  if (e.ex > 0) { const tt = k / N, th = m.th0[i] - A * m.r0[i] * tt; x = lerp(x, m.r0[i] * Math.cos(th), e.ex); y = lerp(y, m.r0[i] * Math.sin(th), e.ex); }
  [out[0], out[1]] = limita(x, y, 9);
}
const P2: [number, number] = [0, 0];

/** P*, la canica que se mira de cerca: un empujoncito «tantito» y luego sus dos pasitos de h = 0.05. */
function pEstrella(m: Mundo, t: number): [number, number] {
  const x0 = m.X0[2 * m.ps], y0 = m.X0[2 * m.ps + 1], [vx, vy] = campoV(x0, y0);
  const nud = .02 * ease.outCubic(prog(t, q.tantito - .02, q.tantito + .3)) * (1 - ease.inOutCubic(prog(t, q.una - .1, q.una + .5)));
  if (t < q.miras) return [x0 + nud * vx, y0 + nud * vy];
  const s1 = ease.outCubic(prog(t, q.pasito1 - .08, q.pasito1 + .2)), s2 = ease.outCubic(prog(t, q.pasito2 - .05, q.pasito2 + .22));
  const P = m.PH, kx = s2 > 0 ? lerp(P[2], P[4], s2) : lerp(P[0], P[2], s1), ky = s2 > 0 ? lerp(P[3], P[5], s2) : lerp(P[1], P[3], s1);
  return [kx, ky];
}

function lamina(c: Ctx, cam: Cam3, z: number, relleno: number, borde: number, color = CREMA, ancho = 1.3) {
  if (relleno <= .002 && borde <= .005) return;
  const a = cam.p(-W, -W, z), b = cam.p(W, -W, z), cc = cam.p(W, W, z), d = cam.p(-W, W, z);
  if (!a || !b || !cc || !d) return;
  c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.lineTo(cc.x, cc.y); c.lineTo(d.x, d.y); c.closePath();
  if (relleno > .002) { c.fillStyle = rgba(CREMA, relleno); c.fill(); }
  if (borde > .005) { c.strokeStyle = rgba(color, borde); c.lineWidth = ancho; c.stroke(); }
}

/** El portaobjetos de vidrio donde están las canicas: sombra, cuerpo y un filo con luz. */
function placa(c: Ctx, cam: Cam3, z: number, alfa: number, t: number) {
  if (alfa <= .01) return;
  const P = [cam.p(-W, W, z), cam.p(W, W, z), cam.p(W, -W, z), cam.p(-W, -W, z)];
  if (P.some((p) => !p)) return;
  const [p0, p1, p2, p3] = P as { x: number; y: number; s: number }[];
  c.save(); c.globalAlpha = alfa;
  c.fillStyle = "rgba(0,0,0,0.32)"; c.beginPath(); c.moveTo(p0.x + 16, p0.y + 22); c.lineTo(p1.x + 16, p1.y + 22); c.lineTo(p2.x + 16, p2.y + 22); c.lineTo(p3.x + 16, p3.y + 22); c.closePath(); c.fill();
  const g = c.createLinearGradient(p0.x, p0.y, p2.x, p2.y);
  g.addColorStop(0, rgba(CREMA, .075)); g.addColorStop(.5, rgba(CREMA, .03)); g.addColorStop(1, rgba(CREMA, .055));
  c.fillStyle = g; c.beginPath(); c.moveTo(p0.x, p0.y); c.lineTo(p1.x, p1.y); c.lineTo(p2.x, p2.y); c.lineTo(p3.x, p3.y); c.closePath(); c.fill();
  c.strokeStyle = rgba(CREMA, .3); c.lineWidth = 2; c.stroke();
  c.strokeStyle = rgba("#FFF4E2", .5); c.lineWidth = 2.5; linea(c, p0.x + 6, p0.y + 3, p1.x - 6, p1.y + 3);   // el filo de arriba atrapa la luz
  // Un reflejo que barre el vidrio despacio.
  const u = ((t * .07) % 1.6) - .3, rx = lerp(p0.x, p1.x, u), ry = lerp(p0.y, p1.y, u), rx2 = lerp(p3.x, p2.x, u - .25), ry2 = lerp(p3.y, p2.y, u - .25);
  c.save(); c.beginPath(); c.moveTo(p0.x, p0.y); c.lineTo(p1.x, p1.y); c.lineTo(p2.x, p2.y); c.lineTo(p3.x, p3.y); c.closePath(); c.clip();
  c.strokeStyle = rgba(CREMA, .045); c.lineWidth = 60; linea(c, rx, ry, rx2, ry2); c.restore();
  c.restore();
}

function canica(c: Ctx, x: number, y: number, R: number, color: string, alfa: number, sombra: boolean) {
  if (alfa <= .01) return;
  if (sombra) { c.fillStyle = `rgba(0,0,0,${.42 * alfa})`; c.beginPath(); c.ellipse(x + R * .35, y + R * .55, R * 1.05, R * .8, 0, 0, 6.29); c.fill(); }
  const g = c.createRadialGradient(x - R * .38, y - R * .42, R * .06, x, y, R * 1.02);
  g.addColorStop(0, rgba("#FFFAF0", .95 * alfa)); g.addColorStop(.3, rgba(color, alfa)); g.addColorStop(1, rgba(color === BRASA ? "#6E2A12" : "#7E776B", alfa));
  c.fillStyle = g; c.beginPath(); c.arc(x, y, R, 0, 6.29); c.fill();
}

function flechasCampo(c: Ctx, cam: Cam3, m: Mundo, t: number, z: number, alfa: number, ini: number, pulso = 0) {
  if (alfa <= .01) return;
  for (const p of m.flechas) {
    const a = alfa * smooth(prog(t, ini + p.d * .9, ini + p.d * .9 + .35)); if (a <= .01) continue;
    const [vx, vy] = campoV(p.x, p.y), L = Math.hypot(vx, vy), l = .16 * (1 - Math.exp(-L / 2.2)) * (1 + pulso * .2 * Math.sin(t * 4.2 - p.d * 5));
    const pa = cam.p(p.x, p.y, z), pb = cam.p(p.x + vx / L * l, p.y + vy / L * l, z); if (!pa || !pb) continue;
    const g = clamp(pa.s * .009, 2.2, 7), punta = clamp(pa.s * .042, 11, 30);
    flecha(c, pa.x, pa.y, pb.x, pb.y, AGUA, g, punta, a * .85);
  }
}

function corrientes(c: Ctx, cam: Cam3, m: Mundo, t: number, alfa: number) {
  if (alfa <= .01) return;
  const n = m.trz.length / 3;
  c.save(); c.lineCap = "round";
  for (let b = 0; b < 3; b++) {
    c.strokeStyle = rgba(AGUA, [.13, .22, .34][b] * alfa); c.lineWidth = [1.2, 1.6, 2][b]; c.beginPath();
    for (let i = 0; i < n; i++) {
      const r = m.trz[3 * i], w = m.trz[3 * i + 2]; if ((w < .6 ? 0 : w < .8 ? 1 : 2) !== b) continue;
      const th = m.trz[3 * i + 1] - A * r * KAP * t, cola = Math.min(1.1, A * r * KAP * .55);
      for (let j = 0; j <= 6; j++) {
        const a2 = th + cola * j / 6, p = cam.p(r * Math.cos(a2), r * Math.sin(a2), 0); if (!p) continue;
        j ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y);
      }
    }
    c.stroke();
  }
  c.restore();
}

/** Los círculos de la corriente: el camino exacto de cada punto (el radio no cambia), con el agua que corre por ellos. */
function circulos(c: Ctx, cam: Cam3, m: Mundo, t: number, alfa: number) {
  if (alfa <= .01) return;
  const S = cam.p(0, 0, 0)?.s ?? 340;
  const radios = [.25, .4, .55, .7, .85, 1, 1.15, 1.3, m.r0[m.pg]];
  radios.forEach((r, n) => {
    const yo = n === radios.length - 1, a = alfa * (yo ? .55 : .2);
    c.save(); c.strokeStyle = rgba(AGUA, a); c.lineWidth = yo ? 3 : 2; c.setLineDash([7, 11]); c.lineDashOffset = t * KAP * A * r * r * S;
    c.beginPath();
    for (let j = 0; j <= 96; j++) { const th = -j / 96 * 6.2832, p = cam.p(r * Math.cos(th), r * Math.sin(th), 0); if (!p) continue; j ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y); }
    c.stroke(); c.restore();
  });
}

/** Los caminos que llevan las canicas hasta el paso k: entre capa y capa, rectos. */
function estelas(c: Ctx, cam: Cam3, m: Mundo, e: Estado, alfa: number, ancho: number, solo = -1) {
  if (alfa <= .01) return;
  const lim = e.N === NG ? 2.6 : 9;
  const R = e.R, N = e.N, k = clamp(e.kEst, 0, N), k1 = Math.floor(k), fr = k - k1;
  for (const cl of [0, 1]) {
    if (solo >= 0 && Math.floor(solo / NPC) !== cl) continue;
    c.save(); c.strokeStyle = rgba(cl ? BRASA : CREMA, alfa * (cl ? .9 : .75)); c.lineWidth = ancho; c.lineJoin = "round"; c.beginPath();
    for (let i = cl * NPC; i < (cl + 1) * NPC; i++) {
      if (solo >= 0 && i !== solo) continue;
      let pend = false, fuera = false;
      const vert = (j: number, x: number, y: number) => {
        if (fuera) return;
        if (e.ex > 0) { const th = m.th0[i] - A * m.r0[i] * j / N; x = lerp(x, m.r0[i] * Math.cos(th), e.ex); y = lerp(y, m.r0[i] * Math.sin(th), e.ex); }
        if (Math.hypot(x, y) > lim) { fuera = true; [x, y] = limita(x, y, lim); }
        const p = cam.p(x, y, j * DZ * e.phi * (N === NF ? 1 : 0)); if (!p) { pend = false; return; }
        if (pend) c.lineTo(p.x, p.y); else { c.moveTo(p.x, p.y); pend = true; }
      };
      for (let j = 0; j <= Math.min(k1, N); j++) vert(j, R[j * NB * 2 + 2 * i], R[j * NB * 2 + 2 * i + 1]);
      if (fr > 0 && k1 < N) {
        const a = k1 * NB * 2 + 2 * i, b = a + NB * 2;
        vert(k, lerp(R[a], R[b], fr), lerp(R[a + 1], R[b + 1], fr));
      }
    }
    c.stroke(); c.restore();
  }
}

/** La recta: parte la lámina en dos; cuenta, con las canicas de este cuadro, cuántas quedan del lado equivocado. */
function recta(c: Ctx, cam: Cam3, m: Mundo, t: number, ang: number, off: number, alfa: number): number {
  const nx = Math.cos(ang), ny = Math.sin(ang);
  let errMas = 0;
  for (let i = 0; i < NB; i++) { const s = nx * m.pos[2 * i] + ny * m.pos[2 * i + 1] - off, esA = i < NPC; if ((s > 0) !== esA) errMas++; }
  const lado = errMas <= NB - errMas ? 1 : -1, err = Math.min(errMas, NB - errMas);
  for (let i = 0; i < NB; i++) { const s = (nx * m.pos[2 * i] + ny * m.pos[2 * i + 1] - off) * lado; m.mal[i] = (s > 0) !== (i < NPC) ? 1 : 0; }
  if (alfa <= .01) return err;
  // El semiplano de cada clase, teñido apenas.
  const cuadro: [number, number][] = [[-W, -W], [W, -W], [W, W], [-W, W]];
  for (const sg of [1, -1]) {
    const poli: [number, number][] = [];
    for (let j = 0; j < 4; j++) {
      const [ax, ay] = cuadro[j], [bx, by] = cuadro[(j + 1) % 4];
      const sa = (nx * ax + ny * ay - off) * sg * lado, sb = (nx * bx + ny * by - off) * sg * lado;
      if (sa >= 0) poli.push([ax, ay]);
      if ((sa >= 0) !== (sb >= 0)) { const u = sa / (sa - sb); poli.push([lerp(ax, bx, u), lerp(ay, by, u)]); }
    }
    if (poli.length < 3) continue;
    c.beginPath(); let ok = true;
    poli.forEach(([x, y], j) => { const p = cam.p(x, y, 0); if (!p) { ok = false; return; } j ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y); });
    if (!ok) continue;
    c.closePath(); c.fillStyle = rgba(sg > 0 ? CREMA : BRASA, .07 * alfa); c.fill();
  }
  // La regla de vidrio, de filo a filo de la lámina.
  const dx = -ny, dy = nx, px = nx * off, py = ny * off;
  let s0 = -1e9, s1 = 1e9;
  for (const [p, d] of [[px, dx], [py, dy]]) {
    if (Math.abs(d) < 1e-9) continue;
    let a = (-W - p) / d, b = (W - p) / d; if (a > b) [a, b] = [b, a];
    s0 = Math.max(s0, a); s1 = Math.min(s1, b);
  }
  if (s0 < s1) {
    const pa = cam.p(px + dx * s0, py + dy * s0, 0), pb = cam.p(px + dx * s1, py + dy * s1, 0);
    if (pa && pb) {
      c.save(); c.globalAlpha = alfa; c.lineCap = "round";
      c.strokeStyle = "rgba(0,0,0,0.5)"; c.lineWidth = 16; linea(c, pa.x + 8, pa.y + 12, pb.x + 8, pb.y + 12);
      c.strokeStyle = rgba(CREMA, .2); c.lineWidth = 16; linea(c, pa.x, pa.y, pb.x, pb.y);
      c.strokeStyle = rgba("#FFF6E8", .95); c.lineWidth = 3.5; linea(c, pa.x, pa.y, pb.x, pb.y);
      const u = (t * .45) % 1; luz(c, lerp(pa.x, pb.x, u), lerp(pa.y, pb.y, u), 70, "#FFF4E2", .55);
      c.restore();
    }
  }
  return err;
}

type Info = { err: number; k: number; cam: Cam3 | null };

function mundo(c: Ctx, t: number, m: Mundo): Info {
  const e = estado(t, m), rs = respira(t, 1.2);
  // ===== la cámara =====
  const zF = clamp(e.k, 0, NF) * DZ * e.phi;
  const pe = pEstrella(m, t);
  let lx = 0, ly = 0; for (let j = 0; j < 6; j++) { const p = pEstrella(m, t - j * .08); lx += p[0] / 6; ly += p[1] / 6; }
  const top = (tz = 0) => vista(0, 0, tz, yawTop(t), 1.47 + .04 * Math.sin(t * .23), 3.68);
  const claves: [number, number, () => Toma, (x: number) => number][] = [
    [q.por - .4, q.metodo - q.por + .8, () => vista(0, 0, Math.max(.4, zF - .3), -.95 + .2 * t, .62, 3.9, 800), ease.inOutCubic],
    [q.mira - .95, 1.6, () => top(zF), ease.inOutCubic],
    [q.mira + .45, q.ninguna - q.mira - .45, () => vista(0, 0, 0, yawTop(t) + .22, 1.34, 3.4), ease.inOutSine],
    [q.ninguna, 1.4, () => top(), ease.inOutSine],
    [q.lared - .1, q.golpe - q.lared, () => vista(0, 0, 0, yawTop(t) - .08, 1.42, 3.95), ease.inOutSine],
    [q.golpe - .1, .6, () => vista(0, 0, 0, yawTop(t), 1.5, 4.3), ease.outCubic],
    [q.aprende + .1, 1.4, () => vista(0, 0, 0, yawTop(t), 1.45, 3.55), ease.inOutCubic],
    [q.encada - .3, q.una - q.encada + .3, () => vista(.03, -.02, 0, yawTop(t) - .24, 1.4, 3.3), ease.inOutSine],
    [q.una, q.ycomo - q.una, () => vista(.08, -.04, 0, yawTop(t) - .34, 1.36, 3.4), ease.inOutSine],
    [q.ycomo + .1, q.miras - q.ycomo, () => vista(lx, ly, 0, yawTop(t) - .38 - .05 * (t - q.ycomo), 1.5, .95, 800), ease.inOutCubic],
    [q.hoja + .2, .5, () => top(), (x) => x],
    [q.grandes - .1, 1.3, () => vista(0, 0, 0, yawTop(t) + .18 * ease.inOutSine(prog(t, q.grandes, q.corrE + .3)), 1.5, 4.6 + .8 * ease.inOutSine(prog(t, q.llegas, q.corrE + .3))), ease.inOutSine],
    [q.corrE + .3, .8, () => top(), ease.inOutCubic],
    [q.enuna - .15, 2.2, () => vista(0, 0, Math.max(0, zF - 1.6), -.55 + .03 * (t - q.enuna), .5, 6.3, 800), ease.inOutCubic],
    [q.toma - .3, 1.6, () => vista(0, 0, Math.max(0, zF - .6), -.45 + .04 * (t - q.toma), .72, 3.9, 780), ease.inOutCubic],
    [q.q15 - .6, 1.6, () => vista(0, 0, lerp(1.2, 4.9, ease.inOutSine(prog(t, q.q15 - .4, q.imagenesE + .2))), -.4 + .17 * (t - q.q15), .3, 7.4, 790), ease.inOutCubic],
    [q.q18 - .3, 2, () => vista(0, 0, 3, -.4 + .17 * (q.q18 - q.q15) + .26 * (t - q.q18), .46, lerp(8.3, 7.7, smooth(prog(t, q.llevo, q.paso - 1.2))), 790), ease.inOutSine],
    [q.paso - 1.15, 1.2, () => top(), ease.inOutCubic],
    [q.hasta - .2, 1.2, () => vista(0, 0, 0, yawTop(t) * .4 + .14 * smooth(prog(t, q.basta, q.nadie)), 1.5, 3.75 - .3 * smooth(prog(t, q.basta, q.nadie - .4)), 760), ease.inOutSine],
    [q.nadie - .45, 2.3, () => vista(0, 0, 3.1 * e.phi, -.65 - .2 * (t - q.nadie), .38, 8.7, 730), ease.inOutCubic],
  ];
  let toma = vista(0, 0, Math.max(2.1, zF - .6), -.95 + .2 * t, .3 + .14 * prog(t, 0, 4.5), 7.4, 800);
  for (const [a, d, g, cur] of claves) { if (t < a) break; toma = mezclaToma(toma, g(), cur(prog(t, a, a + d))); }
  const cam = camara(toma.v, 540, toma.cy, 1250);
  const o = cam.p(0, 0, 0), plano = smooth(prog(toma.v.pitch, 1.1, 1.4));
  fondo(c, t, { gx: o ? (o.x - 540) * .3 : 0, gy: o ? (o.y - toma.cy) * .3 : 0, gs: clamp((o?.s ?? 340) / 340, .6, 1.8), rejilla: .45 + .55 * plano });

  c.save();
  c.translate(540, 960); c.rotate(rs.r); c.scale(rs.s, rs.s); c.translate(-540 + rs.x, -960 + rs.y);

  // ===== las canicas, este cuadro =====
  for (let i = 0; i < NB; i++) { posCanica(m, e, i, P2); m.pos[2 * i] = P2[0]; m.pos[2 * i + 1] = P2[1]; }
  const vuelta = e.vuelta;
  if (vuelta > 0) for (let i = 0; i < NB; i++) { const [x, y] = limita(m.pos[2 * i], m.pos[2 * i + 1], 5); m.pos[2 * i] = lerp(x, m.X0[2 * i], vuelta); m.pos[2 * i + 1] = lerp(y, m.X0[2 * i + 1], vuelta); }
  const conP = t > q.tantito - .1 && t < q.hoja + .2;
  if (conP) { m.pos[2 * m.ps] = pe[0]; m.pos[2 * m.ps + 1] = pe[1]; }

  // ===== el piso: la regla de cambio dibujada bajo la torre =====
  if (e.piso > .01) flechasCampo(c, cam, m, t, 0, e.piso * .75, q.soloA - .2, 1);
  // ===== el vidrio =====
  if (e.placa > .01 && e.phi < .5) placa(c, cam, zF, e.placa * (1 - smooth(e.phi / .5)), t);
  if (e.laminas > .01) {
    const dis = e.disuelve;
    const kMax = Math.min(NF, Math.floor(e.kLam));
    // Los filos de las láminas quietas van en UN trazo por nivel de alfa: vista de canto, 152 filos encimados
    // se sumaban hasta una raya blanca; en un solo stroke() lo encimado no se suma.
    const filos = new Map<number, { x: number; y: number }[][]>();
    for (let ks = 0; ks <= kMax; ks++) {
      let a = e.laminas;
      if (dis >= 0) a *= 1 - smooth(clamp((dis - (1 - ks / NF) * .55) / .45));
      if (a <= .01) continue;
      const d = e.frente - ks, fl = d >= 0 && d < 5 ? 1 - d / 5 : 0, z = ks * DZ * e.phi;
      if (fl > .05) { lamina(c, cam, z, .0045 * a, (.11 + .5 * fl) * a, AGUA, 1 + fl * 1.5); continue; }
      lamina(c, cam, z, .0045 * a, 0);
      const P = [cam.p(-W, -W, z), cam.p(W, -W, z), cam.p(W, W, z), cam.p(-W, W, z)];
      if (P.some((p) => !p)) continue;
      const nv = Math.round(a * 16);
      if (!filos.has(nv)) filos.set(nv, []);
      filos.get(nv)!.push(P as { x: number; y: number }[]);
    }
    c.lineWidth = 1.3;
    for (const [nv, quads] of filos) {
      c.beginPath();
      for (const P of quads) { c.moveTo(P[0].x, P[0].y); for (let i = 1; i < 4; i++) c.lineTo(P[i].x, P[i].y); c.closePath(); }
      c.strokeStyle = rgba(CREMA, .11 * nv / 16); c.stroke();
    }
    // La lámina donde están ahora las canicas.
    if (e.frente >= 0 && e.frente <= NF + .5 && (t < q.q18 || t > q.nadie)) lamina(c, cam, Math.min(e.frente, NF) * DZ * e.phi, .03 * e.laminas, .45 * e.laminas, AGUA, 2);
  }
  // ===== la corriente =====
  circulos(c, cam, m, t, e.circulos * (1 - e.phi));
  if (e.flechasA > .01) flechasCampo(c, cam, m, t, 0, e.flechasA, e.flechasIni, ventana(t, q.hacia - .3, q.ycomo, .5, .5));
  corrientes(c, cam, m, t, e.corrientes);
  // ===== las guías de los dos brazos (se trazan con la voz) =====
  const aGuia = ventana(t, G_INI - .05, q.ninguna - .1, .2, .5);
  const uGuia = ease.inOutSine(prog(t, G_INI, q.enredadasE + .1));
  if (aGuia > .01) {
    for (const cl of [0, 1]) {
      const g = m.guia[cl], nn = Math.floor(uGuia * 239);
      c.save(); c.strokeStyle = rgba(cl ? BRASA : CREMA, .42 * aGuia); c.lineWidth = 3; c.lineCap = "round"; c.beginPath();
      for (let i = 0; i <= nn; i++) { const p = cam.p(g[2 * i], g[2 * i + 1], 0); if (p) i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y); }
      c.stroke();
      const p = cam.p(g[2 * nn], g[2 * nn + 1], 0); if (p && uGuia < 1) luz(c, p.x, p.y, 60, cl ? BRASA : "#FFF4E2", .6 * aGuia);
      c.restore();
    }
  }
  // ===== la recta =====
  let err = -1;
  const aR1 = ventana(t, q.ninguna, q.lared - .2, .3, .4), aR2 = ventana(t, q.hasta + .1, q.nadie - .2, .3, .5);
  if (aR1 > .01 || aR2 > .01) {
    const ang = aR1 > .01 ? .3 + 2.75 * ease.inOutSine(prog(t, q.ninguna + .05, q.lared - .1)) : 1.15 * (1 - ease.outCubic(prog(t, q.hasta + .15, q.basta + .1)));
    const off = aR1 > .01 ? .13 * Math.sin(2.3 * (t - q.ninguna)) : 0;
    err = recta(c, cam, m, t, ang, off, Math.max(aR1, aR2));
  }
  // ===== los caminos y las canicas =====
  if (e.fantasma > .01) {
    for (let i = 0; i < NB; i++) { const p = cam.p(m.X0[2 * i], m.X0[2 * i + 1], 0); if (!p) continue; c.fillStyle = rgba(i < NPC ? CREMA : BRASA, e.fantasma * .55); c.beginPath(); c.arc(p.x, p.y, Math.max(1.5, RB * p.s * .55), 0, 6.29); c.fill(); }
  }
  const zC = (e.N === NF ? clamp(e.k, 0, NF) * DZ * e.phi : 0);
  if (e.estela > .01) {
    estelas(c, cam, m, e, e.estela, e.phi > .3 ? 1.3 : 1.8);
    if (e.R === m.G) estelas(c, cam, m, e, .9 * (1 - vuelta), 3.2, m.pg);
  }
  // El camino de P* en el arranque: los pasos de Euler, uno por capa.
  const aEu = ventana(t, q.metodo - .1, q.mira - 1, .4, .35);
  if (aEu > .01) {
    estelas(c, cam, m, e, aEu * .9, 3.4, m.ps);
    for (let j = 0; j <= Math.min(NF, Math.floor(e.k)); j += 2) { const p = cam.p(m.F[j * NB * 2 + 2 * m.ps], m.F[j * NB * 2 + 2 * m.ps + 1], j * DZ * e.phi); if (!p) continue; c.fillStyle = rgba(AGUA, aEu * .8); c.beginPath(); c.arc(p.x, p.y, 2.6, 0, 6.29); c.fill(); }
  }
  // 2018: ya sin capas, una luz corre por el camino continuo x(t) de algunos puntos, de abajo arriba.
  const aFl = ventana(t, q.envez + .5, q.paso - 1.15, .5, .3) * e.phi;
  if (aFl > .01) for (let i = 2; i < NB; i += 5) {
    const u = ((t - q.envez) * .45 + (i % 3) * .33) % 1, th = m.th0[i] - A * m.r0[i] * u;
    const p = cam.p(m.r0[i] * Math.cos(th), m.r0[i] * Math.sin(th), u * NF * DZ * e.phi);
    if (p) luz(c, p.x, p.y, 30, i < NPC ? "#FFF4E2" : BRASA, .5 * aFl * Math.sin(Math.PI * u));
  }
  // Las canicas, de lejos a cerca.
  const sombra = e.phi < .3 && toma.v.pitch > 1.2;
  const brillo = uGuia;
  for (let i = 0; i < NB; i++) {
    const p = cam.p(m.pos[2 * i], m.pos[2 * i + 1], zC); if (!p || p.x < -60 || p.x > 1140 || p.y < -60 || p.y > 1980) { m.ok[i] = 0; continue; }
    m.ok[i] = 1; m.sx[i] = p.x; m.sy[i] = p.y; m.ss[i] = p.s;
  }
  const quien = conP ? 1 : 0;
  for (let i = 0; i < NB; i++) {
    if (!m.ok[i]) continue;
    const R = clamp(RB * m.ss[i], 2.2, 48), col = i < NPC ? CREMA : BRASA;
    let a = e.canicas; if (quien && i === m.ps) a = 1;
    // La guía que se traza enciende cada canica cuando pasa por ella.
    const d = brillo - m.arco[i]; if (aGuia > .01 && d > 0 && d < .12) luz(c, m.sx[i], m.sy[i], R * 4, i < NPC ? "#FFF4E2" : BRASA, .55 * (1 - d / .12) * aGuia);
    canica(c, m.sx[i], m.sy[i], R, col, a, sombra);
    if (err >= 0 && m.mal[i]) {
      c.save(); c.globalAlpha = Math.max(aR1, aR2) * (.65 + .35 * Math.sin(t * 9 + i)); c.strokeStyle = col; c.lineWidth = 2.4;
      c.beginPath(); c.arc(m.sx[i], m.sy[i], R * 2, 0, 6.29); c.stroke(); c.restore();
    }
  }
  // ===== el empujoncito de cada capa: x ← x + h·f(x) =====
  if (e.empuje > .01) {
    for (let i = 0; i < NB; i++) {
      if (!m.ok[i]) continue;
      const [vx, vy] = campoV(m.pos[2 * i], m.pos[2 * i + 1]), h4 = 4 / NF;
      const pb = cam.p(m.pos[2 * i] + vx * h4, m.pos[2 * i + 1] + vy * h4, zC); if (!pb) continue;
      flecha(c, m.sx[i], m.sy[i], pb.x, pb.y, AGUA, 2.2, 9, e.empuje * .85);
    }
  }
  // ===== P*: la que se mira de cerca =====
  const aP = ventana(t, q.hacia, q.hoja + .1, .3, .2);
  if (aP > .01 && m.ok[m.ps]) {
    const x = m.sx[m.ps], y = m.sy[m.ps], s = m.ss[m.ps];
    c.save(); c.globalAlpha = aP; c.strokeStyle = CREMA; c.lineWidth = 3; c.beginPath(); c.arc(x, y, Math.max(20, RB * s * 2.2) + Math.sin(t * 5) * 2, 0, 6.29); c.stroke(); c.restore();
    // Su flecha: la que dice cómo cambiar (antes de los pasitos, la del campo; luego, cada paso de h = 0.05).
    if (t < q.miras) {
      const [vx, vy] = campoV(pe[0], pe[1]), L = Math.hypot(vx, vy), l = .16 * (1 - Math.exp(-L / 2.2)) * (1 + .25 * ventana(t, q.tedice, q.ycomo, .2, .3) * Math.sin(t * 7));
      const pb = cam.p(pe[0] + vx / L * l, pe[1] + vy / L * l, 0);
      const crece = ease.outCubic(prog(t, q.hacia, q.hacia + .5));
      if (pb) flecha(c, x, y, lerp(x, pb.x, crece), lerp(y, pb.y, crece), AGUA, clamp(s * .011, 3, 8), clamp(s * .04, 12, 30), aP);
    }
  }
  // De cerca: el camino de verdad (un círculo), la regla alrededor y los dos pasitos.
  const aZ = ventana(t, q.miras - .3, q.hoja + .1, .4, .2);
  if (aZ > .01) {
    const r = m.r0[m.ps], th = m.th0[m.ps];
    c.save(); c.globalAlpha = aZ * .5; c.strokeStyle = CREMA; c.lineWidth = 2.5; c.setLineDash([10, 12]); c.lineDashOffset = -t * 30; c.beginPath();
    for (let j = 0; j <= 40; j++) { const a2 = th - .7 * j / 40, p = cam.p(r * Math.cos(a2), r * Math.sin(a2), 0); if (p) j ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y); }
    c.stroke(); c.restore();
    const esp = .07, mira = [q.miras + .25, q.vuelves + .3], paso = [q.pasito1 - .08, q.pasito2 - .05];
    const onda = (d: number, dt: number) => dt < 0 || dt > 1.3 ? 0 : Math.exp(-((d - dt * .26) ** 2) / .0015) * (1 - dt / 1.3);
    const cx0 = Math.round(pe[0] / esp) * esp, cy0 = Math.round(pe[1] / esp) * esp;
    for (let gy = -4; gy <= 4; gy++) for (let gx = -4; gx <= 4; gx++) {
      const x = cx0 + gx * esp, y = cy0 + gy * esp, d = Math.hypot(x - pe[0], y - pe[1]);
      const ola = Math.max(onda(d, t - mira[0]), onda(d, t - mira[1]));
      const a = Math.min(1, aZ * .55 * smooth(clamp(1 - d / .3)) * (1 + 1.2 * ola)); if (a < .02 || d < .03) continue;
      const lz = HP * .5 * (1 + .22 * Math.sin(t * 4.2 - d * 30));
      const [vx, vy] = campoV(x, y), pa = cam.p(x, y, 0), pb = cam.p(x + vx * lz, y + vy * lz, 0);
      if (pa && pb) flecha(c, pa.x, pa.y, pb.x, pb.y, AGUA, 3, 14, a);
    }
    for (let k = 0; k < 2; k++) {
      const vis = smooth(prog(t, mira[k], mira[k] + .2)); if (vis <= .01) continue;
      const pa = cam.p(m.PH[2 * k], m.PH[2 * k + 1], 0), pb = cam.p(m.PH[2 * k + 2], m.PH[2 * k + 3], 0); if (!pa || !pb) continue;
      const hecho = smooth(prog(t, paso[k] + .2, paso[k] + .6)), crece = ease.outCubic(prog(t, mira[k], mira[k] + .3));
      flecha(c, pa.x, pa.y, lerp(pa.x, pb.x, crece), lerp(pa.y, pb.y, crece), AGUA, lerp(8, 4, hecho), lerp(32, 18, hecho), aZ * vis * lerp(1, .55, hecho));
      c.save(); c.globalAlpha = aZ * vis * .8; c.fillStyle = CREMA; c.beginPath(); c.arc(pa.x, pa.y, 6, 0, 6.29); c.fill(); c.restore();
    }
    const p = cam.p(pe[0], pe[1], 0); if (p) luz(c, p.x, p.y, 90, "#FFF4E2", .35 * aZ);
  }
  // ===== el gesto final: la luz llega arriba =====
  const aFin = t > q.fin ? Math.exp(-(t - q.fin - .1) * 1.6) * smooth(prog(t, q.fin, q.fin + .15)) : 0;
  if (aFin > .01) { lamina(c, cam, NF * DZ * e.phi, .05 * aFin, .9 * aFin, "#FFF4E2", 3); const p = cam.p(0, 0, NF * DZ * e.phi); if (p) luz(c, p.x, p.y, 420, "#FFF4E2", .25 * aFin); }

  c.restore();
  mascara(c, 1);
  return { err, k: e.k, cam };
}

// ---------- el río: otro mundo, en sus propias unidades ----------
type Vis = { fx: number; fy: number; S: number; cy: number };
type Cam2 = Vis & { cx: number };
/** Mezcla de vistas sin que el objetivo dé bandazos: al acercarte, el punto al que vas se desliza en línea recta al centro. */
function mezcla2(a: Vis, b: Vis, k: number): Vis {
  if (k <= 0) return a; if (k >= 1) return b;
  const S = a.S * (b.S / a.S) ** k;
  let fx: number, fy: number;
  if (b.S > a.S * 1.05) { const w = (a.S / S) * (1 - k); fx = b.fx - (b.fx - a.fx) * w; fy = b.fy - (b.fy - a.fy) * w; }
  else if (b.S < a.S / 1.05) { const w = (b.S / S) * k; fx = a.fx - (a.fx - b.fx) * w; fy = a.fy - (a.fy - b.fy) * w; }
  else { fx = lerp(a.fx, b.fx, k); fy = lerp(a.fy, b.fy, k); }
  return { fx, fy, S, cy: lerp(a.cy, b.cy, k) };
}
const aPantalla = (cam: Cam2, x: number, y: number) => [cam.cx + (x - cam.fx) * cam.S, cam.cy + (y - cam.fy) * cam.S];
const RS0 = q.hoja + .35, RDT = (q.estaE - .3 - RS0) / NHR;
function hojaRio(m: Mundo, t: number) {
  const kk = clamp(Math.floor((t - RS0) / RDT), -1, NHR - 1);
  if (kk < 0) return { x: m.RR[0], y: m.RR[1], k: 0, f: 0 };
  const f = ease.outCubic(prog(t, RS0 + kk * RDT, RS0 + kk * RDT + .15));
  return { x: lerp(m.RR[2 * kk], m.RR[2 * kk + 2], f), y: lerp(m.RR[2 * kk + 1], m.RR[2 * kk + 3], f), k: kk, f };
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
function yDeArco(m: Mundo, s: number) {
  const Ar = m.arcS; let lo = 0, hi = Ar.length - 1;
  while (lo < hi) { const md = (lo + hi) >> 1; if (Ar[md] < s) lo = md + 1; else hi = md; }
  if (lo === 0) return m.arcY[0];
  return lerp(m.arcY[lo - 1], m.arcY[lo], (s - Ar[lo - 1]) / (Ar[lo] - Ar[lo - 1] + 1e-12));
}
const VRIO = HR / RDT;   // el agua se ve correr a la rapidez con que avanza la hoja de pasitos (h por paso)

function dibujaRio(c: Ctx, t: number, m: Mundo) {
  const rs = respira(t, 1.4), hp = hojaRio(m, t);
  let lx = 0, ly = 0; for (let j = 0; j < 6; j++) { const h2 = hojaRio(m, t - j * .06); lx += h2.x / 6; ly += h2.y / 6; }
  const sigue = (S: number): Vis => ({ fx: lx, fy: ly, S, cy: 760 });
  const FIT: Vis = { fx: -.07, fy: -.95, S: 720, cy: 790 };
  const claves: [number, number, Vis, (x: number) => number][] = [
    [q.nunca - .15, 1.3, { fx: .02, fy: -.74, S: 520, cy: 770 }, ease.inOutCubic],
    [q.solo - .1, 1.2, sigue(2300), ease.inOutCubic],
    [q.estaE - .25, 1.2, FIT, ease.inOutCubic],
  ];
  let v: Vis = sigue(lerp(2900, 2500, smooth(prog(t, q.hoja - .4, q.nunca))));
  for (const [a, d, vb, cur] of claves) { if (t < a) break; v = mezcla2(v, vb, cur(prog(t, a, a + d))); }
  const cam: Cam2 = { ...v, cx: 540 }, S = cam.S;
  const P_ = (x: number, y: number) => aPantalla(cam, x, y);

  c.save();
  c.translate(540, 960); c.rotate(rs.r); c.scale(rs.s, rs.s); c.translate(-540 + rs.x, -960 + rs.y);
  c.fillStyle = "#15120F"; c.fillRect(-60, -60, 1200, 2040);
  { const [lx2, ly2] = P_(.35, -1.05); luz(c, lx2, ly2, 2.2 * S, "#3B3026", .42); }
  const yTop = clamp(cam.fy + (-80 - cam.cy) / S, -2.7, 1.5), yBot = clamp(cam.fy + (2000 - cam.cy) / S, -2.7, 1.5);
  for (const p of m.piedras) {
    if (p.y < yTop - .06 || p.y > yBot + .06) continue;
    const [x, y] = P_(p.x, p.y), R = p.r * S; if (x < -R - 20 || x > 1100 + R) continue;
    c.fillStyle = "rgba(0,0,0,0.45)"; c.beginPath(); c.ellipse(x + R * .18, y + R * .22, R, R * .72, p.a, 0, 6.29); c.fill();
    c.fillStyle = `rgba(120,108,94,${.32 * p.e})`; c.beginPath(); c.ellipse(x, y, R, R * .72, p.a, 0, 6.29); c.fill();
    c.fillStyle = `rgba(236,226,210,${.1 * p.e})`; c.beginPath(); c.ellipse(x - R * .25, y - R * .22, R * .45, R * .28, p.a, 0, 6.29); c.fill();
  }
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
  flechasRio(.1, .45 * smooth(prog(t, q.estaE - .4, q.estaE + .2)), .07);
  // La hoja nunca ve el mapa: solo la luz de donde está.
  const [hx0, hy0] = P_(hp.x, hp.y);
  const niebla = .84 * lerp(.6, 1, smooth(prog(S, 700, 1500))) * (1 - .55 * smooth(prog(t, q.estaE - .4, q.estaE + .3))), R0r = Math.max(46, .085 * S), R1r = Math.max(140, .27 * S);
  const gn = c.createRadialGradient(hx0, hy0, R0r, hx0, hy0, R1r); gn.addColorStop(0, "rgba(9,8,7,0)"); gn.addColorStop(1, `rgba(9,8,7,${niebla})`);
  c.fillStyle = gn; c.fillRect(-60, -60, 1200, 2040);
  const Lh = clamp(.05 * S, 26, 120), gF = clamp(S * .0042, 3.5, 8), pF = clamp(S * .012, 14, 28);
  const aP = smooth(prog(t, q.hoja - .3, q.hoja + .1));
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
  c.restore();
  mascara(c, 1);
}

// ---------- el cuadro ----------
function dibuja(c: Ctx, t: number, m: Mundo) {
  // El río es otro mundo: entra con «como una hoja» y sale con «con pasos grandes», con un fundido encadenado.
  const kR = smooth(prog(t, q.hoja - .55, q.hoja + .05)) * (1 - smooth(prog(t, q.conG - .5, q.conG)));
  let info: Info = { err: -1, k: 0, cam: null };
  if (kR < .999) info = mundo(c, t, m);
  if (kR > .001) {
    if (kR > .999) dibujaRio(c, t, m);
    else {
      const g = m.rioG; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 1080, 1920); dibujaRio(g, t, m);
      c.save(); c.globalAlpha = kR; c.drawImage(m.rioCv, 0, 0); c.restore();
    }
  }
  textos(c, t, m, info);
  vineta(c, 1);
  const fin = 1 - smooth(prog(t, DURACION - 1.3, DURACION - .1));
  cabecera(c, t, 15, DURACION, smooth(prog(t, .2, .8)) * fin);
  if (fin < 1) { c.fillStyle = `rgba(0,0,0,${(1 - fin) * .88})`; c.fillRect(0, 0, 1080, 1920); }
}

// ---------- el texto: una frase a la vez, siempre en la franja de abajo ----------
function textos(c: Ctx, t: number, m: Mundo, info: Info) {
  const Y = 1490;
  // Euler, 1768: nombre y libro en tipografía, nada de retrato.
  const aE = ventana(t, q.euler1 - .05, q.mira - .75, .25, .3);
  if (aE > .01) {
    c.save(); c.globalAlpha = aE; c.textBaseline = "alphabetic";
    c.font = serif(116); const w1 = c.measureText("Euler").width; c.font = mono(60); const w2 = c.measureText("1768").width;
    const x0 = 540 - (w1 + 40 + w2) / 2, sube = (1 - ease.outCubic(prog(t, q.euler1 - .05, q.euler1 + .4))) * 20;
    c.font = serif(116); c.fillStyle = CREMA; c.textAlign = "left"; c.fillText("Euler", x0, 1478 + sube);
    const a2 = smooth(prog(t, q.mil - .1, q.mil + .2));
    c.globalAlpha = aE * a2; c.font = mono(60); c.fillStyle = rgba(CREMA, .8); c.fillText("1768", x0 + w1 + 40, 1478);
    let px = 64; c.font = serif(px, true); while (c.measureText("Institutionum calculi integralis").width > 900) { px -= 2; c.font = serif(px, true); }
    c.fillStyle = rgba(CREMA, .62); c.textAlign = "center"; c.fillText("Institutionum calculi integralis", 540, 1566);
    c.restore();
  }
  frase(c, t, q.ninguna, q.lared - .4, ["ninguna recta las separa"], Y, 74);
  if (info.err >= 0) {
    rotulo(c, t, q.ninguna + .25, q.lared - .4, `mal clasificados: ${info.err} de ${NB}`);
    rotulo(c, t, q.hasta + .45, q.nadie - .2, `mal clasificados: ${info.err} de ${NB}`);
  }
  frase(c, t, q.lared, q.aprende - .3, ["no las separa ", { s: "de golpe", it: true, color: CREMA }], Y, 74);
  rotulo(c, t, q.golpe + .05, q.aprende + .2, "h = 1 · un solo paso");
  frase(c, t, q.encada, q.una - .4, ["en cada lugar, hacia dónde ", { s: "empujar", it: true, color: AGUA }], Y, 74, { ancho: 850 });   // cabe en x 64–976
  frase(c, t, q.una, q.eso - .4, ["una ", { s: "flecha", it: true, color: AGUA }, " en cada lugar"], Y, 76);
  frase(c, t, q.eso, q.notd - .4, [{ s: "ecuación diferencial", it: true }], 1500, 104);
  frase(c, t, q.notd, q.tedice - .4, ["no te dice dónde termina"], Y, 74);
  frase(c, t, q.tedice, q.ycomo - .3, ["te dice cómo ", { s: "cambiar", it: true, color: AGUA }], Y, 76);
  frase(c, t, q.comoE - .05, q.miras - .35, ["como ", { s: "Euler", it: true }], 1500, 104);
  const nP = t > q.pasito2 + .05 ? 2 : t > q.pasito1 ? 1 : 0;
  rotulo(c, t, q.miras + .05, q.hoja - .55, `h = 0.05 · paso ${nP}`);
  frase(c, t, q.das, q.hoja - .55, ["miras la flecha y das un ", { s: "pasito", it: true, color: AGUA }], Y, 72);
  const hr = hojaRio(m, t);
  rotulo(c, t, q.hoja + .25, q.conG - .55, `h = 0.05 · paso ${t < RS0 ? 0 : hr.k + (hr.f > .5 ? 1 : 0)}`);
  frase(c, t, q.solo, q.conG - .55, ["solo la ", { s: "corriente", it: true, color: AGUA }, " donde está"], Y, 74);
  rotulo(c, t, q.conG, q.conC - .45, `h = 1/6 · paso ${Math.round(kGrandes(t))} de 6`);
  frase(c, t, q.conG, q.pero - .4, ["pasos ", { s: "grandes", it: true, color: CREMA }, ": llegas rápido"], Y, 74);
  frase(c, t, q.pero, q.conC - .45, ["pero te sales de la ", { s: "corriente", it: true, color: AGUA }], Y, 74);
  rotulo(c, t, q.conC, q.q15 - .6, `h = 1/152 · paso ${Math.floor(kChicos(t))} de 152`);
  frase(c, t, q.conC, q.tardas - .4, ["pasos ", { s: "chiquitos", it: true, color: CREMA }, ": sigues el río"], Y, 74);
  frase(c, t, q.tardas, q.enuna - .3, ["… y tardas más"], Y, 74);
  frase(c, t, q.capa - .1, q.toma - .4, ["cada ", { s: "capa", it: true }, " es un pasito"], Y, 80);
  frase(c, t, q.toma, q.q15 - .45, ["y les suma un ", { s: "empujoncito", it: true, color: AGUA }], Y, 76);
  frase(c, t, q.q15, q.ciento - .4, [{ s: "2015", mono: true }], 1505, 124);
  frase(c, t, q.ciento, q.armadas - .38, [{ s: "152", mono: true }, " capas"], 1500, 100);
  frase(c, t, q.armadas, q.ganaron - .38, ["redes ", { s: "residuales", it: true }], Y, 88);
  frase(c, t, q.ganaron, q.q18 - .3, ["ImageNet"], 1500, 104);
  frase(c, t, q.d18, q.llevo + .2, [{ s: "2018", mono: true }], 1505, 124);
  frase(c, t, q.llevo + .6, q.envez + .5, [{ s: "Neural Ordinary", it: true, color: CREMA }], 1455, 70);
  frase(c, t, q.llevo + .72, q.envez + .5, [{ s: "Differential Equations", it: true, color: CREMA }], 1538, 70);
  frase(c, t, q.directamente, q.paso - .7, [{ s: "dx/dt", it: true, color: AGUA }, " = ", { s: "f(x)", it: true, color: AGUA }], 1505, 112);
  rotulo(c, t, q.paso, q.hasta + .05, `paso ${Math.floor(clamp(kRepite(t), 0, NF))} de 152`);
  frase(c, t, q.hasta, q.nadie - .4, ["una línea recta ", { s: "basta", it: true, color: CREMA }], Y, 76);
  frase(c, t, q.nadie, q.soloA - .38, ["nadie le dijo dónde ponerlos"], Y, 74);
  frase(c, t, q.soloA, q.ysig - .4, ["solo una ", { s: "regla de cambio", it: true, color: AGUA }], Y, 76);
  // El renglón.
  const aR = smooth(prog(t, q.ysig - .05, q.ysig + .3));
  if (aR > .01) {
    const RENGLON: Trazo[] = [{ s: "x", it: true }, { s: " ← " }, { s: "x", it: true }, { s: " + ", it: false }, { s: "h · f(x)", it: true, color: AGUA }];
    renglon(c, t, q.ysig - .1, q.fin - .05, RENGLON, 1470, 116, aR);
  }
}

export const Pieza: React.FC = () => <Lienzo dibuja={dibuja} preparar={prepara} fondo={FONDO} />;
