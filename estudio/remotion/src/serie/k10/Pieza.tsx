// Capítulo 10 de «Cálculo, el idioma del cambio»: calcular π tirando dardos (método de Montecarlo).
// Un tablero de corcho con un cuadrado de gis y un cuarto de círculo trazado con compás desde una esquina. Los dardos salen
// de azar(112) DE VERDAD, como pares consecutivos x = r(), y = r(), adentro si x² + y² < 1; `prepara` tira el millón y
// comprueba que 10 → 8 adentro (3.2), 1,000 → 785 (3.14) y 1,000,000 → 785,380 (3.14152), lo que dice la voz. Se dibujan
// como mucho 20 mil puntos; el contador usa el conteo real. El cuarto de círculo es el área bajo y = √(1 − x²): la
// integral de 0 a 1 vale π/4. Cuatro cuartos hacen el círculo entero (área π): por eso «multiplica por cuatro».
// Después, la IA: un campo de ejemplos (regresión lineal de verdad, un millón de ejemplos, cada columna BRASA es el error
// de uno), el promedio que habría que sumar completo, un puñado de 8 al azar que estima hacia dónde corregir (AGUA), y el
// descenso de gradiente estocástico real (semilla 1143, paso 0.16) que baja por el valle del error en 34 pasos.
// Color: BRASA = lo que se cuenta y se acumula (adentro, el área, π, el error); AGUA = la corrección (flechas, camino).
import React from "react";
import { azar, camara, guionCamara, resorte } from "../../kit";
import type { Vista } from "../../kit";
import { cue, Lienzo, mono, serif } from "../../marca";
import type { Parte, Trazo } from "../calculo";
import { AGUA, BRASA, cabecera, clamp, CREMA, ease, FONDO, fondo, frase, GRIS, lerp, luz, prog, renglon, respira, rgba, smooth, vibra, vineta } from "../calculo";
import palabras from "./palabras.json";
import duracion from "./duracion.json";

export const DURACION = duracion.dur;
const T = cue(palabras);
type Ctx = CanvasRenderingContext2D;

const q = {
  pi: T("pi").s, sinm: T("sin medir").s, nadaE: T("medir nada").e, solo: T("solo tirando").s, azar0E: T("dardos al azar").e,
  dibuja: T("dibuja").s, cuadE: T("un cuadrado").e, adentro: T("y adentro").s, cuarto: T("un cuarto").s, queva: T("que va").s, otraE: T("a la otra").e,
  ahora: T("ahora tira").s, tira: T("tira dardos").s, apuntarE: T("sin apuntar").e, caigan: T("que caigan").s, cuad2E: T("parte del cuadrado").e,
  algunos: T("algunos caen").s, dentro: T("dentro del círculo").s, otros: T("otros fuera").s, fueraE: T("otros fuera").e,
  cuenta: T("cuenta").s, laparte: T("la parte que cayó").s, separece: T("se parece").s, parte2: T("la parte del cuadrado").s,
  cuad3: T("cuadrado que ocupa").s, ocupa: T("que ocupa el círculo").s, piE: T("pi entre cuatro").s, piEE: T("pi entre cuatro").e,
  multi: T("multiplica por cuatro").s, multiE: T("multiplica por cuatro").e,
  con10: T("con diez").s, tres2: T("tres punto dos").s, dosE: T("tres punto dos").e,
  conmil: T("con mil").s, tres14: T("tres punto uno cuatro").s, tres14E: T("tres punto uno cuatro").e,
  conmillon: T("con un millón").s, tres141: T("tres punto uno cuatro uno").s, sigue: T("se sigue afinando").s, afinE: T("se sigue afinando").e,
  acabas: T("acabas").s, area: T("un área").s, curva: T("bajo una curva").s, curvaE: T("bajo una curva").e, integral: T("una integral").s,
  sinhacer: T("sin hacer").s, calcE: T("cuenta de cálculo").e, puro: T("con puro azar").s, puroE: T("con puro azar").e,
  sellama: T("se llama").s, metodo: T("método de").s, monte: T("montecarlo").s, casino: T("como el casino").s, casinoE: T("como el casino").e,
  nacio: T("nació").s, cuarenta: T("años cuarenta").s, fisicos: T("unos físicos").s, integrales: T("integrales que").s, nadie: T("nadie podía").s, manoE: T("a mano").e,
  yhoy: T("y hoy").s, intelig: T("inteligencias").s, artE: T("artificiales").e,
  error: T("el error de").s, todos: T("todos sus ejemplos").s, ejemE: T("todos sus ejemplos").e, promedio: T("un promedio").s, gigE: T("gigantesco").e,
  calcularlo: T("calcularlo").s, cadapaso: T("en cada paso sería").s, eterno: T("eterno").s, eternoE: T("eterno").e,
  asi: T("así que").s, toma: T("toma un").s, punado: T("puñado").s, ejem3: T("ejemplos al azar").s, como: T("como dardos").s, comoE: T("como dardos").e,
  estima: T("estima").s, hacia: T("hacia dónde").s, corrE: T("corregir").e,
  noes: T("no es exacto").s, noesE: T("no es exacto").e, pero: T("pero es rapidísimo").s, rapidE: T("rapidísimo").e,
  suf: T("con suficientes").s, llega: T("llega").s, llegaE: T("llega").e,
  elazar: T("el azar bien").s, bien: T("bien contado").s, tambien: T("también sabe").s, medirE: T("sabe medir").e,
};

// ---------- el tablero: un cuadrado de 680 px de lado; el círculo tiene centro en la esquina de abajo a la izquierda ----------
const S = 680, X0 = 200, Y0 = 230, X1 = X0 + S, Y1 = Y0 + S, MARGEN = 34, MARCO = 16;
const bx = (x: number) => X0 + x * S, by = (y: number) => Y1 - y * S;
const N = 1_000_000, MAXP = 20000;

// Cuándo cae cada dardo: el gancho (dardos 1-7), el tiro (1-10, los mismos: misma semilla), y las dos lluvias.
const GANCHO = [.32, 1.25, 2.15, 3.1, 3.48, 3.82, 4.12];
const SACA = 4.92;                                       // al terminar el gancho se arrancan los dardos
const tiro = (k: number) => q.tira + .12 + k * .47;      // 10 dardos, uno cada 0.47 s
const CUENTA0 = q.cuenta + .02, PASO_CUENTA = .12;       // la cuenta: un dardo cada 0.12 s
const RA0 = q.dosE + .08, RA1 = q.conmil + .2;           // de 10 a 1,000
const RB0 = q.tres14E + .1, RB1 = q.tres141 - .06;       // de 1,000 a 1,000,000
const VUELO = .34;
// El final: mientras dice «el azar, bien contado, también sabe…» siguen cayendo dardos; el último remata en «medir».
const FINALES = [q.elazar + .35, q.bien + .25, q.tambien + .1];

function nLluvia(t: number) {
  if (t < RA0) return 10;
  if (t < RA1) return Math.round(10 * 100 ** smooth(prog(t, RA0, RA1)));
  if (t < RB0) return 1000;
  if (t < RB1) return Math.round(1000 * 1000 ** smooth(prog(t, RB0, RB1)));
  return N;
}
/** Instante en que cae el dardo número n (1…N) durante las lluvias: la inversa de nLluvia. */
function tLlega(n: number) {
  const [a, b, n0, f] = n <= 1000 ? [RA0, RA1, 10, 100] : [RB0, RB1, 1000, 1000];
  const objetivo = Math.log(n / n0) / Math.log(f);
  let lo = 0, hi = 1;
  for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; if (smooth(m) < objetivo) lo = m; else hi = m; }
  return a + (b - a) * (lo + hi) / 2;
}
/** Cuántos dardos lleva el tablero y cuántos cayeron adentro, como los cuenta el contador. */
function conteo(t: number, d: Datos) {
  if (t < CUENTA0) { let n = 0; for (let k = 0; k < 10; k++) if (t >= tiro(k)) n = k + 1; return { n, a: 0, cont: 0 }; }   // nada contado todavía: 0 / 0
  if (t < RA0) { const k = clamp(Math.floor((t - CUENTA0) / PASO_CUENTA) + 1, 0, 10); return { n: 10, a: d.dentro[k], cont: k }; }
  const n = nLluvia(t);
  return { n, a: d.dentro[n], cont: n };
}

// ---------- el campo de ejemplos y el valle del error (regresión lineal real) ----------
const COLS = 80, FILAS = 120, BLOQ = 24, BLOQ0 = 28, VIS = 960;   // el primer puñado cae en el bloque central (24 × 40)
const ND = 1_000_000, ETA = .16, LOTE = 8, PASOS = 34, SEMILLA_LOTES = 1143;
const ALT = .12;                                                 // alto de columna por unidad de error²
function ejemplo(col: number, fila: number) {
  return col >= BLOQ0 && col < BLOQ0 + BLOQ && fila < VIS / BLOQ ? fila * BLOQ + (col - BLOQ0) : VIS + fila * COLS + col;
}
type UV = { u: number; v: number };
type IA = {
  alt: Float32Array; prom: number; lote: number[]; casillas: { col: number; fila: number }[];
  camino: UV[]; g: UV[]; gm: UV; ge: UV; ls: number; lb: number;
};

type Datos = {
  xs: Float32Array; ys: Float32Array; dentro: Int32Array; adentro: Uint8Array; corcho: HTMLCanvasElement;
  traza: { n: number; v: number }[]; giro: Float32Array; ia: IA;
};

function prepara(): Datos {
  // Los dardos: un millón de pares de azar(112). El conteo se comprueba contra lo que dice la voz.
  const xs = new Float32Array(N), ys = new Float32Array(N), dentro = new Int32Array(N + 1), adentro = new Uint8Array(N);
  const r = azar(112);
  for (let i = 0; i < N; i++) {
    const x = r(), y = r(), a = x * x + y * y < 1 ? 1 : 0;
    xs[i] = x; ys[i] = y; adentro[i] = a; dentro[i + 1] = dentro[i] + a;
  }
  if (dentro[10] !== 8 || dentro[1000] !== 785 || dentro[N] !== 785380) throw new Error(`k10: los dardos no cuadran con la voz (${dentro[10]}, ${dentro[1000]}, ${dentro[N]})`);
  const traza: { n: number; v: number }[] = []; let ult = 0;
  for (let k = 0; k <= 300; k++) { const n = Math.round(10 ** (k / 50)); if (n === ult) continue; ult = n; traza.push({ n, v: 4 * dentro[n] / n }); }
  const rg = azar(5150), giro = new Float32Array(64); for (let i = 0; i < 64; i++) giro[i] = rg() - .5;
  // Corcho: grano de 2 px, cálido y apagado.
  const corcho = document.createElement("canvas"); corcho.width = corcho.height = 256;
  const g = corcho.getContext("2d")!; const rc = azar(77); const img = g.createImageData(256, 256);
  for (let i = 0; i < 256 * 256; i++) {
    const v = rc(), grano = rc() < .07 ? -16 : rc() < .05 ? 12 : 0, b = 50 + v * 15 + grano;
    img.data[i * 4] = b + 10; img.data[i * 4 + 1] = b + 2; img.data[i * 4 + 2] = b - 7; img.data[i * 4 + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  for (let i = 0; i < 260; i++) { g.fillStyle = rc() < .5 ? "rgba(20,14,10,0.22)" : "rgba(150,125,100,0.12)"; g.beginPath(); g.ellipse(rc() * 256, rc() * 256, 1 + rc() * 3, 1 + rc() * 2, rc() * 3, 0, 6.29); g.fill(); }
  return { xs, ys, dentro, adentro, corcho, traza, giro, ia: preparaIA() };
}

function preparaIA(): IA {
  // Un millón de ejemplos: x entre −1 y 1, y = 2x + 0.5 + ruido. El error de la IA (w, b) es el promedio de (w·x + b − y)².
  const XA = new Float32Array(ND), YA = new Float32Array(ND), ra = azar(2026);
  let Sx = 0, Sxx = 0, Sy = 0, Sxy = 0;
  for (let i = 0; i < ND; i++) {
    const x = 2 * ra() - 1, y = 2 * x + .5 + (ra() + ra() + ra() - 1.5) * .5;
    XA[i] = x; YA[i] = y; Sx += x; Sxx += x * x; Sy += y; Sxy += x * y;
  }
  Sx /= ND; Sxx /= ND; Sy /= ND; Sxy /= ND;
  const wS = (Sxy - Sx * Sy) / (Sxx - Sx * Sx), bS = Sy - wS * Sx;
  // Ejes del valle: vectores propios de M = [[Sxx, Sx], [Sx, 1]] (error − mínimo = δᵀ M δ).
  const tr = Sxx + 1, de = Sxx - Sx * Sx, ls = (tr - Math.sqrt(tr * tr - 4 * de)) / 2, lb = (tr + Math.sqrt(tr * tr - 4 * de)) / 2;
  let es = [Sx, ls - Sxx]; const nn = Math.hypot(es[0], es[1]); es = [es[0] / nn, es[1] / nn]; if (es[0] < 0) es = [-es[0], -es[1]];
  const eb = [-es[1], es[0]];
  const aUV = (dw: number, db: number): UV => ({ u: dw * es[0] + db * es[1], v: dw * eb[0] + db * eb[1] });
  // Arranque: 3 unidades valle arriba y 1.2 en la ladera.
  let w = wS - 3 * es[0] + 1.2 * eb[0], b = bS - 3 * es[1] + 1.2 * eb[1];
  const w0 = w, b0 = b;
  const alt = new Float32Array(COLS * FILAS); let suma = 0;
  for (let f = 0; f < FILAS; f++) for (let k = 0; k < COLS; k++) {
    const i = ejemplo(k, f), e = w0 * XA[i] + b0 - YA[i]; alt[f * COLS + k] = e * e * ALT; suma += e * e;
  }
  // Descenso de gradiente estocástico: cada paso, 8 ejemplos distintos al azar; el primero sale del bloque central.
  const qz = azar(SEMILLA_LOTES); const camino: UV[] = [aUV(w - wS, b - bS)];
  let lote: number[] = [], g: UV[] = [], gm: UV = { u: 0, v: 0 };
  for (let k = 0; k < PASOS; k++) {
    let gw = 0, gb = 0; const vistos = new Set<number>();
    for (let j = 0; j < LOTE; j++) {
      let i: number; do { i = Math.floor(qz() * (k === 0 ? VIS : ND)); } while (vistos.has(i)); vistos.add(i);
      const e = w * XA[i] + b - YA[i];
      if (k === 0) { lote.push(i); const p = aUV(-ETA * 2 * e * XA[i], -ETA * 2 * e); g.push(p); }
      gw += 2 * e * XA[i]; gb += 2 * e;
    }
    gw /= LOTE; gb /= LOTE;
    if (k === 0) gm = aUV(-ETA * gw, -ETA * gb);
    w -= ETA * gw; b -= ETA * gb; camino.push(aUV(w - wS, b - bS));
  }
  const ge = aUV(-ETA * 2 * (w0 * Sxx + b0 * Sx - Sxy), -ETA * 2 * (w0 * Sx + b0 - Sy));
  const casillas = lote.map((i) => ({ col: BLOQ0 + i % BLOQ, fila: Math.floor(i / BLOQ) }));
  return { alt, prom: suma / (COLS * FILAS) * ALT, lote, casillas, camino, g, gm, ge, ls, lb };
}

// ---------- utilidades ----------
function ventana(t: number, a: number, b: number, fi = .35, fo = .35) { return smooth(prog(t, a - fi, a)) * (1 - smooth(prog(t, b, b + fo))); }
function linea(c: Ctx, ax: number, ay: number, bx_: number, by_: number) { c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx_, by_); c.stroke(); }
function redondo(c: Ctx, x: number, y: number, w: number, h: number, r: number) {
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
const miles = (n: number) => Math.round(n).toLocaleString("en-US");
/** π estimado con lo que marca el contador: 4·a/n con tantos decimales como dígitos tenga n (máx. 5). */
function estimado(a: number, n: number) {
  if (n <= 0) return "—";
  const dec = clamp(Math.floor(Math.log10(n) + 1e-9), 1, 5), v = 4 * a / n;
  let s = v.toFixed(dec);
  if ((4 * a * 10 ** dec) % n === 0) s = s.replace(/0+$/, "").replace(/\.$/, ".0");
  return s;
}
function texto(c: Ctx, s: string, x: number, y: number, fuente: string, color: string, alfa: number, alin: CanvasTextAlign = "left") {
  if (alfa <= .01) return;
  c.save(); c.globalAlpha *= alfa; c.font = fuente; c.fillStyle = color; c.textAlign = alin; c.textBaseline = "alphabetic"; c.fillText(s, x, y); c.restore();
}

/** Los signos que la tipografía de la serie no trae (π, ≈, √, ∫) caen en una con serifa parecida, no en la de sistema. */
const mat = (px: number, it = false) => `${serif(px, it)}, "C059", "Latin Modern Math", serif`;
const integral = (px: number) => `${px}px "Latin Modern Math", "C059", serif`;
type Pz = { s: string; f: string; color?: string };
/** Un renglón hecho de partes con fuentes distintas, medido para que quepa centrado o desde x. */
function fila(c: Ctx, partes: Pz[], x: number, y: number, alfa: number, alin: "center" | "left" = "center") {
  let w = 0; for (const p of partes) { c.font = p.f; w += c.measureText(p.s).width; }
  let x0 = alin === "center" ? x - w / 2 : x; const pos: number[] = [];
  for (const p of partes) { c.font = p.f; pos.push(x0); texto(c, p.s, x0, y, p.f, p.color ?? CREMA, alfa); c.font = p.f; x0 += c.measureText(p.s).width; }
  return { w, pos };
}

// ---------- cámara del tablero: escala, foco en el mundo, ancla en pantalla y giro ----------
type Cam2 = { z: number; fx: number; fy: number; sx: number; sy: number; r: number };
const mezcla = (a: Cam2, b: Cam2, k: number): Cam2 => ({ z: a.z * (b.z / a.z) ** k, fx: lerp(a.fx, b.fx, k), fy: lerp(a.fy, b.fy, k), sx: lerp(a.sx, b.sx, k), sy: lerp(a.sy, b.sy, k), r: lerp(a.r, b.r, k) });
function aplica(c: Ctx, k: Cam2) { c.translate(k.sx, k.sy); c.rotate(k.r); c.scale(k.z, k.z); c.translate(-k.fx, -k.fy); }
function aPantalla(k: Cam2, x: number, y: number) {
  const dx = (x - k.fx) * k.z, dy = (y - k.fy) * k.z, cr = Math.cos(k.r), sr = Math.sin(k.r);
  return { x: k.sx + dx * cr - dy * sr, y: k.sy + dx * sr + dy * cr };
}
const PLANO: Cam2 = { z: 1, fx: 540, fy: 570, sx: 540, sy: 580, r: 0 };
/** Punta del gis mientras se dibuja el cuadrado y luego la del compás. */
function puntaGis(t: number) {
  const pc = prog(t, q.dibuja + .02, q.cuadE + .05), pa = arcoK(t);
  if (t < q.cuadE + .3) { const [x, y] = enCuadrado(pc); return { x, y }; }
  const a = -Math.PI / 2 + pa * Math.PI / 2; return { x: X0 + Math.cos(a) * S, y: Y1 + Math.sin(a) * S };
}
function golpes(t: number, tiempos: number[], amp: number) {
  let y = 0;
  for (const L of tiempos) { const u = t - L; if (u >= 0 && u < .6) y += amp * Math.exp(-9 * u) * Math.sin(u * 46); }
  return y;
}
function camTablero(t: number, d: Datos): Cam2 {
  // 1. El gancho: cerca y ladeado, la cámara se inclina hacia cada dardo que cae.
  let fx = 560, fy = 560;
  for (let k = 0; k < GANCHO.length; k++) {
    const w = ease.outCubic(prog(t, GANCHO[k] - .05, GANCHO[k] + .45)); if (w <= 0) break;
    fx = lerp(fx, lerp(560, bx(d.xs[k]), .2), w); fy = lerp(fy, lerp(560, by(d.ys[k]), .2), w);
  }
  const gancho: Cam2 = { z: lerp(1.26, 1.15, smooth(prog(t, 2.8, 4.7))), fx, fy, sx: 540, sy: 790, r: lerp(-.075, -.03, smooth(prog(t, 0, 4.7))) };
  // 2. El dibujo: la cámara sigue un poco a la punta del gis.
  const p = puntaGis(t);
  const dibujo: Cam2 = { z: 1.12, fx: 540 + (p.x - 540) * .1, fy: 570 + (p.y - 570) * .1, sx: 540, sy: 790, r: 0 };
  const tiros: Cam2 = { z: lerp(1.12, 1.06, smooth(prog(t, q.ahora, q.fueraE))), fx: 540, fy: 570, sx: 540, sy: 790, r: 0 };
  // «Algunos caen dentro del círculo. Otros, fuera.»: la cámara va a ver los de adentro y luego los de afuera.
  const centro = (dentro: boolean) => { let x = 0, y = 0, n = 0; for (let k = 0; k < 10; k++) if (!!d.adentro[k] === dentro) { x += bx(d.xs[k]); y += by(d.ys[k]); n++; } return { x: x / Math.max(n, 1), y: y / Math.max(n, 1) }; };
  const ci = centro(true), co = centro(false);
  const dentroC: Cam2 = { z: 1.16, fx: lerp(540, ci.x, .55), fy: lerp(570, ci.y, .55), sx: 540, sy: 790, r: .012 };
  const fueraC: Cam2 = { z: 1.14, fx: lerp(540, co.x, .55), fy: lerp(570, co.y, .55), sx: 540, sy: 700, r: -.012 };
  const cuatro: Cam2 = { z: .54, fx: X0, fy: Y1, sx: 540, sy: 575, r: 0 };
  const lluvia: Cam2 = { ...PLANO, z: lerp(1, 1.035, smooth(prog(t, RA0, q.afinE))) };
  // La integral: la cámara se acerca y recorre la curva con el punto que la dibuja.
  const pc = curvaK(t), ac = -Math.PI / 2 + pc * Math.PI / 2;
  const sigue = smooth(prog(t, q.curva - .3, q.curva + .2)) * (1 - smooth(prog(t, q.integral, q.sinhacer)));
  // Acercamiento corto: con más, los rótulos 0 y 1 del tablero se salían del cuadro (x 64–976).
  const integral: Cam2 = { z: lerp(1.1, 1.12, sigue), fx: lerp(540, X0 + Math.cos(ac) * S, sigue * .1), fy: lerp(570, Y1 + Math.sin(ac) * S, sigue * .1), sx: 540, sy: 690, r: 0 };
  const monte: Cam2 = { z: .56, fx: X0, fy: Y1, sx: 540, sy: 760, r: 0 };
  const final: Cam2 = { ...PLANO, z: lerp(.97, 1.02, smooth(prog(t, q.elazar, DURACION))) };
  const tramos: [number, number, Cam2][] = [
    [SACA, .55, dibujo], [q.ahora - .2, 1, tiros], [q.algunos - .15, .8, dentroC], [q.otros - .2, .6, fueraC], [q.fueraE - .1, .7, PLANO],
    [q.piE + .1, 1.5, cuatro], [q.con10 + .1, 1.3, lluvia], [q.acabas - .35, 1, integral],
    [q.sinhacer + .25, q.puroE - q.sinhacer - .15, monte], [q.elazar - 1.1, 1.1, final],
  ];
  let cam = gancho;
  for (const [t0, dur, v] of tramos) { if (t < t0) break; cam = mezcla(cam, v, ease.inOutCubic(prog(t, t0, t0 + dur))); }
  // Cada dardo que cae sacude el tablero; los del tiro, un poco menos.
  cam.sy += golpes(t, GANCHO, 9) + golpes(t, Array.from({ length: 10 }, (_, k) => tiro(k)), 5) + golpes(t, [...FINALES, q.medirE + .12], 6);
  return cam;
}

// ---------- el tablero de corcho ----------
function tablero(c: Ctx, d: Datos, alfa: number) {
  if (alfa <= .01) return;
  const x0 = X0 - MARGEN, y0 = Y0 - MARGEN, w = S + 2 * MARGEN;
  c.save(); c.globalAlpha = alfa;
  luz(c, 540, Y1 + 60, 640, "#000000", .55);
  const gm = c.createLinearGradient(x0 - MARCO, y0 - MARCO, x0 + w + MARCO, y0 + w + MARCO);
  gm.addColorStop(0, "#47392D"); gm.addColorStop(.45, "#2A211A"); gm.addColorStop(1, "#140F0C");
  c.fillStyle = gm; redondo(c, x0 - MARCO, y0 - MARCO, w + 2 * MARCO, w + 2 * MARCO, 9); c.fill();
  c.strokeStyle = "rgba(255,235,205,0.10)"; c.lineWidth = 2; redondo(c, x0 - MARCO + 2, y0 - MARCO + 2, w + 2 * MARCO - 4, w + 2 * MARCO - 4, 8); c.stroke();
  const pat = c.createPattern(d.corcho, "repeat")!; pat.setTransform(new DOMMatrix([2, 0, 0, 2, 0, 0]));
  c.fillStyle = pat; c.fillRect(x0, y0, w, w);
  const gl = c.createRadialGradient(540, Y0 - 140, 60, 540, Y0 + 260, 920);
  gl.addColorStop(0, "rgba(255,222,185,0.17)"); gl.addColorStop(.55, "rgba(255,222,185,0.03)"); gl.addColorStop(1, "rgba(0,0,0,0.38)");
  c.fillStyle = gl; c.fillRect(x0, y0, w, w);
  c.strokeStyle = "rgba(0,0,0,0.55)"; c.lineWidth = 4; c.strokeRect(x0 + 2, y0 + 2, w - 4, w - 4);
  c.restore();
}

/** Recorre el contorno del cuadrado desde la esquina de abajo a la izquierda (k de 0 a 1). */
function enCuadrado(k: number): [number, number] {
  const L = clamp(k) * 4, i = Math.min(3, Math.floor(L)), f = L - i;
  const P: [number, number][] = [[X0, Y1], [X0, Y0], [X1, Y0], [X1, Y1], [X0, Y1]];
  return [lerp(P[i][0], P[i + 1][0], f), lerp(P[i][1], P[i + 1][1], f)];
}
const arcoK = (t: number) => ease.inOutSine(prog(t, q.queva + .05, q.otraE - .05));
const curvaK = (t: number) => ease.inOutSine(prog(t, q.curva - .05, q.curvaE + .1));

/** El gis: el cuadrado y el cuarto de círculo, con su textura de tiza. */
function gis(c: Ctx, t: number, kCuad: number, kArco: number, alfa: number, brasaArco = 0) {
  if (alfa <= .01) return;
  c.save(); c.globalAlpha = alfa; c.lineCap = "round"; c.lineJoin = "round";
  const traza = (dibuja: () => void, color: string, ancho: number) => {
    c.strokeStyle = color; c.lineWidth = ancho; c.setLineDash([]); c.beginPath(); dibuja(); c.stroke();
    c.strokeStyle = rgba(CREMA, .16); c.lineWidth = ancho + 5; c.setLineDash([2, 6]); c.beginPath(); dibuja(); c.stroke();
  };
  if (kCuad > 0) {
    traza(() => {
      c.moveTo(X0, Y1);
      const L = kCuad * 4, P: [number, number][] = [[X0, Y0], [X1, Y0], [X1, Y1], [X0, Y1]];
      for (let i = 0; i < 4 && i < L; i++) { const [x, y] = i + 1 <= L ? P[i] : enCuadrado(kCuad); c.lineTo(x, y); }
    }, rgba(CREMA, .82), 5);
  }
  if (kArco > 0) {
    const col = brasaArco > .01 ? BRASA : CREMA;
    traza(() => c.arc(X0, Y1, S, -Math.PI / 2, -Math.PI / 2 + kArco * Math.PI / 2), rgba(col, .85 + .15 * brasaArco), 5 + brasaArco * 3);
  }
  c.setLineDash([]); c.restore();
}

/** El compás: aguja en la esquina, la otra pata con el gis en el ángulo `a`. `abre` 0-1 separa las patas. */
function compas(c: Ctx, a: number, abre: number, alfa: number, dx: number, dy: number) {
  if (alfa <= .01) return;
  const R = S * abre;
  const ax = X0 + dx, ay = Y1 + dy, px = ax + Math.cos(a) * R, py = ay + Math.sin(a) * R;
  // Visto un poco de frente: la bisagra queda arriba, hacia quien mira.
  // La bisagra queda sobre el tablero, hacia quien mira: se ve corrida hacia adentro del arco y gira con la aguja.
  const mx = (ax + px) / 2, my = (ay + py) / 2, alto = Math.sqrt(Math.max(0, (S * .62) ** 2 - (R / 2) ** 2));
  const hx = mx - Math.sin(a) * alto * .8, hy = my + Math.cos(a) * alto * .8;
  c.save(); c.globalAlpha = alfa; c.lineCap = "round";
  luz(c, mx + 40, my + 60, R * .5 + 120, "#000000", .3);
  const pata = (x0: number, y0: number, x1: number, y1: number) => {
    const g = c.createLinearGradient(x0 - 10, y0, x0 + 10, y0);
    g.addColorStop(0, "#5C5853"); g.addColorStop(.5, "#D2CCC2"); g.addColorStop(1, "#4A4743");
    c.strokeStyle = g; c.lineWidth = 16; linea(c, x0, y0, x1, y1);
    c.strokeStyle = "rgba(255,255,255,0.35)"; c.lineWidth = 3; linea(c, x0 - 3, y0, x1 - 3, y1);
  };
  pata(hx, hy, ax, ay);
  c.strokeStyle = "#C9C3B8"; c.lineWidth = 4; linea(c, ax + (hx - ax) * .06, ay + (hy - ay) * .06, ax, ay);       // la aguja
  pata(hx, hy, px + (hx - px) * .14, py + (hy - py) * .14);
  c.strokeStyle = "#E9E2D4"; c.lineWidth = 10; linea(c, px + (hx - px) * .16, py + (hy - py) * .16, px, py);       // el gis
  luz(c, px, py, 40, "#FFF1D8", .45);
  const g = c.createRadialGradient(hx - 8, hy - 8, 2, hx, hy, 28);
  g.addColorStop(0, "#EDE7DC"); g.addColorStop(1, "#3E3B37");
  c.fillStyle = g; c.beginPath(); c.arc(hx, hy, 24, 0, 6.29); c.fill();
  c.strokeStyle = "#8F8A82"; c.lineWidth = 12; linea(c, hx, hy, hx + 14, hy - 64);                               // el mango
  c.restore();
}

// ---------- los dardos ----------
const DIR = Math.atan2(-.93, .37);                       // la cola apunta arriba a la derecha
function dardo(c: Ctx, x: number, y: number, k: number, ang: number, alfa: number, sombra = 1) {
  if (alfa <= .01 || k <= 0) return;
  const L = 118 * k, ux = Math.cos(ang), uy = Math.sin(ang), nx = -uy, ny = ux;
  const P = (s: number, o = 0): [number, number] => [x + ux * L * s + nx * o, y + uy * L * s + ny * o];
  c.save(); c.globalAlpha = alfa; c.lineCap = "round"; c.lineJoin = "round";
  if (sombra > .01) {
    // La sombra cae hacia abajo, sobre el corcho, más corta que el dardo.
    c.strokeStyle = `rgba(0,0,0,${.28 * sombra})`; c.lineWidth = 9 * k;
    linea(c, x, y, x - .18 * L, y + .5 * L);
    c.fillStyle = `rgba(0,0,0,${.16 * sombra})`; c.beginPath(); c.ellipse(x - .24 * L, y + .66 * L, .16 * L, .07 * L, -1.2, 0, 6.29); c.fill();
  }
  c.strokeStyle = "#CFC9BF"; c.lineWidth = 2.6 * k; linea(c, ...P(0), ...P(.09));                      // punta de acero
  const w = 6.2 * k, b0 = P(.08), b1 = P(.42);
  const gb = c.createLinearGradient(...P(.25, -w), ...P(.25, w));
  gb.addColorStop(0, "#2E2C29"); gb.addColorStop(.35, "#BDB6AB"); gb.addColorStop(.55, "#77726B"); gb.addColorStop(1, "#1E1C1A");
  c.fillStyle = gb; c.beginPath(); c.moveTo(...P(.08, -w * .7)); c.lineTo(...P(.14, -w)); c.lineTo(...P(.38, -w)); c.lineTo(...P(.43, -w * .5));
  c.lineTo(...P(.43, w * .5)); c.lineTo(...P(.38, w)); c.lineTo(...P(.14, w)); c.lineTo(...P(.08, w * .7)); c.closePath(); c.fill();
  c.strokeStyle = "rgba(10,9,8,0.55)"; c.lineWidth = 1.3 * k;                                             // el moleteado
  for (let i = 0; i < 5; i++) { const s = .17 + i * .045; linea(c, ...P(s, -w), ...P(s, w)); }
  void b0; void b1;
  c.strokeStyle = "#2B2826"; c.lineWidth = 4.2 * k; linea(c, ...P(.42), ...P(.7));                         // la caña
  const ala = (o: number, a: number) => {
    c.beginPath(); c.moveTo(...P(.6)); c.lineTo(...P(.84, o)); c.lineTo(...P(1, o * .7)); c.lineTo(...P(1)); c.closePath();
    c.fillStyle = rgba("#D8CFBF", a); c.fill(); c.strokeStyle = "rgba(15,13,11,0.6)"; c.lineWidth = 1.4 * k; c.stroke();
  };
  ala(-.2 * L, .78); ala(.2 * L, .7); ala(.055 * L, .92);
  c.restore();
}
/** La marca donde cayó: BRASA si cayó adentro del círculo, un anillo CREMA si cayó afuera. */
function marca(c: Ctx, x: number, y: number, dentro: boolean, alfa: number, brillo: number, r = 8) {
  if (alfa <= .01) return;
  c.save(); c.globalAlpha = alfa;
  if (dentro) {
    luz(c, x, y, r * 6 * (1 + brillo * .8), BRASA, .3 + .45 * brillo);
    c.fillStyle = BRASA; c.beginPath(); c.arc(x, y, r, 0, 6.29); c.fill();
  } else {
    luz(c, x, y, r * 5 * (1 + brillo * .6), CREMA, .1 + .3 * brillo);
    c.strokeStyle = rgba(CREMA, .85); c.lineWidth = r * .4; c.beginPath(); c.arc(x, y, r, 0, 6.29); c.stroke();
  }
  c.restore();
}
/** Un dardo en vuelo o clavado. L: instante en que se clava; vuelo: lo que tarda desde la mano. */
function dardoEn(c: Ctx, t: number, x: number, y: number, L: number, vuelo: number, giro: number, alfa: number, k = 1) {
  const ang = DIR + giro * .38;
  if (t < L - vuelo || alfa <= .01) return;
  if (t < L) {
    // Viene de la mano de quien tira, hacia el tablero: se aleja de la cámara, así que se encoge (perspectiva 1/d).
    const p = prog(t, L - vuelo, L), dd = (q0: number) => 1 / lerp(d0, 1, q0), d0 = k > .9 ? .3 : .5;
    const X = (q0: number) => x + 130 * (dd(q0) - 1) * .4, Y = (q0: number) => y + 230 * (dd(q0) - 1) * .4;
    const pa = Math.max(0, p - .18);
    c.save(); c.globalAlpha = alfa * .22 * smooth(p * 3); c.strokeStyle = CREMA; c.lineWidth = 2.5 * k * dd(p); c.lineCap = "round";
    linea(c, X(pa), Y(pa), X(p), Y(p)); c.restore();
    dardo(c, X(p), Y(p), k * dd(p), ang, alfa * smooth(p * 5), smooth(p * 2) * .6);
    return;
  }
  const u = t - L, tiembla = .16 * Math.exp(-7 * u) * Math.sin(u * 40);
  dardo(c, x, y, k, ang + tiembla, alfa);
}

// ---------- los puntos: hasta 20 mil dardos dibujados ----------
function radioPunto(n: number) {
  const l = Math.log10(Math.max(n, 10));
  return l < 3 ? lerp(7, 4.4, (l - 1) / 2) : l < 4.3 ? lerp(4.4, 2.2, (l - 3) / 1.3) : 2.2;
}
function puntos(c: Ctx, d: Datos, n: number, desde: number, alfa: number, brilloDentro = 0) {
  const m = Math.min(n, MAXP); if (m <= desde || alfa <= .01) return;
  const r = radioPunto(n);
  c.save(); c.globalAlpha = alfa;
  for (const dentro of [0, 1]) {
    c.fillStyle = dentro ? rgba(BRASA, .9) : rgba(CREMA, .55); c.beginPath();
    for (let i = desde; i < m; i++) {
      if (d.adentro[i] !== dentro) continue;
      const x = bx(d.xs[i]), y = by(d.ys[i]);
      if (r < 3.2) c.rect(x - r, y - r, r * 2, r * 2); else { c.moveTo(x + r, y); c.arc(x, y, r, 0, 6.29); }
    }
    c.fill();
  }
  if (brilloDentro > .01) {                               // los de adentro, encendidos
    c.globalAlpha = alfa * brilloDentro;
    for (let i = desde; i < Math.min(m, 400); i++) if (d.adentro[i]) luz(c, bx(d.xs[i]), by(d.ys[i]), 40, BRASA, .4);
  }
  c.restore();
}

/** El cuarto de círculo pintado: el área. `barrido` lo llena desde el borde de arriba hacia el de la derecha. */
function area(c: Ctx, alfa: number, barrido = 1, color = BRASA) {
  if (alfa <= .01 || barrido <= 0) return;
  c.save(); c.fillStyle = rgba(color, alfa); c.beginPath(); c.moveTo(X0, Y1);
  c.arc(X0, Y1, S, -Math.PI / 2, -Math.PI / 2 + barrido * Math.PI / 2); c.closePath(); c.fill(); c.restore();
}
/** Las otras tres cuartas partes del círculo: giran alrededor de la esquina hasta cerrarlo. */
function cuartos(c: Ctx, t: number, t0: number, alfa: number, cerrar: number) {
  if (alfa <= .01) return;
  for (let j = 1; j <= 3; j++) {
    const k = ease.inOutCubic(prog(t, t0 + (j - 1) * .42, t0 + .62 + (j - 1) * .42)) * (1 - cerrar);
    if (k <= .005) continue;
    c.save(); c.globalAlpha = alfa * smooth(k * 3);
    c.translate(X0, Y1); c.rotate(-j * Math.PI / 2 * k); c.translate(-X0, -Y1);
    area(c, .3, 1);
    // El contorno punteado, solo ya en su sitio: girando, su esquina barría la zona de los contadores.
    c.strokeStyle = rgba(CREMA, .55 * smooth((k - .9) / .1)); c.lineWidth = 3; c.setLineDash([12, 10]); c.strokeRect(X0, Y0, S, S); c.setLineDash([]);
    c.strokeStyle = rgba(BRASA, .8); c.lineWidth = 5; c.beginPath(); c.arc(X0, Y1, S, -Math.PI / 2, 0); c.stroke();
    c.restore();
  }
}

// ---------- la lectura: dos contadores y π estimado ----------
function caja(c: Ctx, x: number, y: number, w: number, h: number, etiqueta: string, valor: string, color: string, alfa: number, brillo: number) {
  if (alfa <= .01) return;
  c.save(); c.globalAlpha = alfa;
  if (brillo > .01) luz(c, x + w / 2, y + h / 2, w * .7, color === BRASA ? BRASA : CREMA, .18 * brillo);
  c.fillStyle = "rgba(11,10,9,0.92)"; redondo(c, x, y, w, h, 14); c.fill();
  c.strokeStyle = rgba(color, .25 + .3 * brillo); c.lineWidth = 2; redondo(c, x, y, w, h, 14); c.stroke();
  texto(c, etiqueta, x + 4, y - 14, mono(40), rgba(CREMA, .62), 1);
  c.font = mono(62); let px = 62; while (c.measureText(valor).width > w - 36 && px > 40) { px -= 2; c.font = mono(px); }
  texto(c, valor, x + w - 20, y + h - 24, mono(px), color, 1, "right");
  c.restore();
}
const CAJA_A = { x: 200, w: 330 }, CAJA_T = { x: 600, w: 376 }, CAJA_Y = 1024, CAJA_H = 86;

/** El icono de una fracción de áreas: el cuarto de círculo sobre el cuadrado. */
function iconoFraccion(c: Ctx, x: number, y: number, alfa: number) {
  if (alfa <= .01) return;
  const l = 62;
  c.save(); c.globalAlpha = alfa;
  c.fillStyle = rgba(BRASA, .85); c.beginPath(); c.moveTo(x - l / 2, y - 20); c.arc(x - l / 2, y - 20, l, -Math.PI / 2, 0); c.closePath(); c.fill();
  c.strokeStyle = rgba(CREMA, .8); c.lineWidth = 4; linea(c, x - l / 2 - 10, y, x + l / 2 + 10, y);
  c.strokeStyle = rgba(CREMA, .9); c.lineWidth = 4; c.strokeRect(x - l / 2, y + 20, l, l);
  c.restore();
}

// ---------- la gráfica: π estimado contra el número de dardos (escala logarítmica) ----------
const GX0 = 150, GX1 = 940, GY0 = 1290, GY1 = 1500, LMAX = 6.6;
const gx = (n: number) => GX0 + Math.log10(Math.max(n, 1)) / LMAX * (GX1 - GX0);
function grafica(c: Ctx, t: number, d: Datos, n: number, alfa: number) {
  if (alfa <= .01) return;
  // «y se sigue afinando»: la escala vertical se abre ×100 alrededor de π.
  const za = ease.inOutSine(prog(t, q.tres141 + .15, q.afinE + .7));
  const hw = .9 * 100 ** -za, cen = lerp(3.2, Math.PI, za), ym = (GY0 + GY1) / 2;
  const gy = (v: number) => ym - (v - cen) / hw * (GY1 - GY0) / 2;
  c.save(); c.globalAlpha = alfa;
  c.fillStyle = "rgba(10,9,8,0.72)"; redondo(c, 64, GY0 - 26, 912, GY1 - GY0 + 104, 18); c.fill();
  c.beginPath(); c.rect(GX0 - 10, GY0 - 14, GX1 - GX0 + 30, GY1 - GY0 + 28); c.clip();
  // Rayas de cada potencia de diez.
  c.strokeStyle = rgba(CREMA, .1); c.lineWidth = 1.5;
  for (let l = 0; l <= 6; l++) linea(c, GX0 + l / LMAX * (GX1 - GX0), GY0 - 14, GX0 + l / LMAX * (GX1 - GX0), GY1 + 14);
  // El embudo: lo que el azar todavía puede mover el resultado (π ± 2σ/√n, σ = 4·√(p(1−p)), p = π/4).
  const sig = 4 * Math.sqrt(Math.PI / 4 * (1 - Math.PI / 4));
  c.strokeStyle = rgba(CREMA, .26); c.lineWidth = 2;
  for (const s of [-1, 1]) {
    c.beginPath();
    for (let l = 1; l <= LMAX + .001; l += .05) { const x = GX0 + l / LMAX * (GX1 - GX0), y = gy(Math.PI + s * 2 * sig / Math.sqrt(10 ** l)); if (l === 1) c.moveTo(x, y); else c.lineTo(x, y); }
    c.stroke();
  }
  // π: la línea a la que se acerca.
  c.strokeStyle = rgba(CREMA, .7); c.lineWidth = 2.5; c.setLineDash([14, 10]); linea(c, GX0, gy(Math.PI), GX1, gy(Math.PI)); c.setLineDash([]);
  // El recorrido de verdad: 4·adentro/total en cada n.
  c.strokeStyle = BRASA; c.lineWidth = 3.5; c.lineJoin = "round"; c.beginPath();
  let ultimo = { x: GX0, y: gy(4) }, primero = true;
  const nMin = 10 ** (4.3 * za);                          // con la escala abierta, lo de los primeros dardos se sale del cuadro
  for (const p of d.traza) {
    if (p.n > n) break;
    if (p.n < nMin) continue;
    const x = gx(p.n), y = gy(p.v); if (primero) { c.moveTo(x, y); primero = false; } else c.lineTo(x, y); ultimo = { x, y };
  }
  if (n > 0) { const x = gx(n), y = gy(4 * d.dentro[n] / n); if (primero) c.moveTo(x, y); else c.lineTo(x, y); ultimo = { x, y }; }
  c.stroke();
  c.restore();
  c.save(); c.globalAlpha = alfa;
  luz(c, ultimo.x, ultimo.y, 60, BRASA, .6); c.fillStyle = "#FFE2CC"; c.beginPath(); c.arc(ultimo.x, ultimo.y, 6, 0, 6.29); c.fill();
  // Etiquetas: π a la izquierda, número de dardos abajo, y el aumento cuando se abre la escala.
  texto(c, "π", 104, gy(Math.PI) + 14, mat(52, true), CREMA, .9, "center");
  const et: [number, string][] = [[10, "10"], [1000, "mil"], [1e6, "un millón"]];
  for (const [nn, s] of et) {
    const x = gx(nn), ok = n >= nn * .98;
    texto(c, s, Math.min(x, 976 - c.measureText(s).width / 2 - 20), GY1 + 60, serif(44), rgba(CREMA, ok ? .85 : .35), 1, "center");
  }
  if (za > .02) texto(c, `×${Math.round(100 ** za)}`, 960, GY0 + 22, mono(40), rgba(CREMA, .75), smooth(za * 3), "right");
  c.restore();
}

// ---------- la ruleta (genérica, sin marca): el círculo de los cuatro cuartos se pone a girar ----------
function ruleta(c: Ctx, t: number, cx: number, cy: number, R: number, alfa: number) {
  if (alfa <= .01) return;
  const t0 = q.metodo - .3, u = Math.max(0, t - t0);
  const rot = 2.2 * (1 - Math.exp(-u * .5)) / .5;                          // la rueda frena despacio
  const tc = q.casino + .25;                                                 // la bola cae en su casilla
  const ub = Math.max(0, Math.min(t, tc) - t0);
  const bAng = -Math.PI / 2 - 7 * ub + 1.6 * ub * ub - (t > tc ? 0 : 0);
  const bolaR = t < tc - .35 ? .9 : lerp(.9, .71, ease.outBack(prog(t, tc - .35, tc), 1.2));
  c.save(); c.globalAlpha = alfa;
  luz(c, cx, cy + 40, R * 1.5, "#000000", .55);
  // Tazón de madera oscura.
  const gm = c.createRadialGradient(cx - R * .3, cy - R * .4, R * .2, cx, cy, R * 1.05);
  gm.addColorStop(0, "#5A4636"); gm.addColorStop(.7, "#2C2118"); gm.addColorStop(1, "#120D0A");
  c.fillStyle = gm; c.beginPath(); c.arc(cx, cy, R, 0, 6.29); c.fill();
  // La pista de la bola.
  c.strokeStyle = "#8E877D"; c.lineWidth = R * .07; c.beginPath(); c.arc(cx, cy, R * .9, 0, 6.29); c.stroke();
  c.strokeStyle = "rgba(255,248,236,0.18)"; c.lineWidth = 2; c.beginPath(); c.arc(cx, cy, R * .935, Math.PI * 1.05, Math.PI * 1.7); c.stroke();
  // Los rombos que desvían la bola.
  c.fillStyle = "#BDB6AA";
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + .2; c.save(); c.translate(cx + Math.cos(a) * R * .83, cy + Math.sin(a) * R * .83); c.rotate(a); c.beginPath(); c.moveTo(-10, 0); c.lineTo(0, -5); c.lineTo(10, 0); c.lineTo(0, 5); c.closePath(); c.fill(); c.restore(); }
  // La rueda que gira: 37 casillas alternadas, sin colores de casino.
  c.save(); c.translate(cx, cy); c.rotate(rot);
  for (let i = 0; i < 37; i++) {
    const a0 = i / 37 * 6.283, a1 = (i + 1) / 37 * 6.283;
    c.fillStyle = i === 0 ? "#6B655C" : i % 2 ? "#151312" : "#4A443D";
    c.beginPath(); c.arc(0, 0, R * .79, a0, a1); c.arc(0, 0, R * .62, a1, a0, true); c.closePath(); c.fill();
    c.strokeStyle = "rgba(220,210,195,0.5)"; c.lineWidth = 2; linea(c, Math.cos(a0) * R * .62, Math.sin(a0) * R * .62, Math.cos(a0) * R * .79, Math.sin(a0) * R * .79);
  }
  c.strokeStyle = "#A59E92"; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, R * .79, 0, 6.29); c.stroke(); c.beginPath(); c.arc(0, 0, R * .62, 0, 6.29); c.stroke();
  const gc = c.createRadialGradient(-R * .15, -R * .18, R * .05, 0, 0, R * .62);
  gc.addColorStop(0, "#6F655A"); gc.addColorStop(1, "#231B15");
  c.fillStyle = gc; c.beginPath(); c.arc(0, 0, R * .6, 0, 6.29); c.fill();
  for (let i = 0; i < 4; i++) {                                              // la torreta con su cruz
    c.save(); c.rotate(i * Math.PI / 2); c.strokeStyle = "#C2BBB0"; c.lineWidth = 9; linea(c, 0, 0, R * .24, 0);
    c.fillStyle = "#D8D1C5"; c.beginPath(); c.arc(R * .24, 0, 11, 0, 6.29); c.fill(); c.restore();
  }
  const gt = c.createRadialGradient(-6, -6, 2, 0, 0, 30); gt.addColorStop(0, "#F1EBE0"); gt.addColorStop(1, "#5E5850");
  c.fillStyle = gt; c.beginPath(); c.arc(0, 0, 26, 0, 6.29); c.fill();
  c.restore();
  // La bola: gira al revés, frena y cae.
  const ba = t > tc ? rot + (bAng - (2.2 * (1 - Math.exp(-(tc - t0) * .5)) / .5)) : bAng;
  const bxp = cx + Math.cos(ba) * R * bolaR, byp = cy + Math.sin(ba) * R * bolaR;
  luz(c, bxp + 4, byp + 6, 26, "#000000", .5);
  const gbola = c.createRadialGradient(bxp - 4, byp - 5, 1, bxp, byp, 14); gbola.addColorStop(0, "#FFFFFF"); gbola.addColorStop(1, "#B9B2A6");
  c.fillStyle = gbola; c.beginPath(); c.arc(bxp, byp, 13, 0, 6.29); c.fill();
  c.restore();
}

// ---------- la ficha de Los Álamos, escrita a máquina ----------
type Renglon = { s: string; t: number; px: number; serifIt?: boolean };
function ficha(c: Ctx, t: number, alfa: number) {
  if (alfa <= .01) return;
  const R: Renglon[] = [
    { s: "LOS ÁLAMOS · 1946–1949", t: q.nacio - .05, px: 46 },
    { s: "S. Ulam", t: q.fisicos - .1, px: 50 },
    { s: "J. von Neumann", t: q.fisicos + .32, px: 50 },
    { s: "N. Metropolis", t: q.fisicos + .86, px: 50 },
    { s: "∫∫∫∫∫∫ f(x,y,z,u,v,w)", t: q.integrales - .05, px: 52 },
    { s: "dx dy dz du dv dw = ?", t: q.nadie + .05, px: 52 },
  ];
  const DT = .043;
  // Cada renglón nuevo sube el papel (el rodillo de la máquina).
  let sube = 0; R.forEach((r, i) => { if (i > 0) sube += ease.outBack(prog(t, r.t - .22, r.t - .02), 1.4) * 58; });
  const entra = 1 - ease.outCubic(prog(t, q.casinoE + .32, q.nacio - .05)), sale = ease.inCubic(prog(t, q.manoE + .5, q.yhoy + .35));
  // El carro de la máquina: corre a la izquierda con cada letra y regresa al empezar el renglón siguiente (y al final).
  let carro = 0;
  R.forEach((r, i) => {
    const escritas = clamp((t - r.t) / DT, 0, r.s.length), regreso = i + 1 < R.length ? R[i + 1].t - .24 : q.manoE + .02;
    carro -= escritas * 6.5 * (1 - ease.inOutCubic(prog(t, regreso, regreso + .2)));
  });
  const cx = 540 + entra * 1100 + carro, cy = 1050 - sube - sale * 1300, W = 880, H = 860;
  // Golpe de cada tecla: el papel brinca apenas.
  let tecla = 0; for (const r of R) { const k = (t - r.t) / DT; if (k > 0 && k < r.s.length) tecla = Math.exp(-((k % 1) * DT) * 40) * 2.2; }
  c.save(); c.globalAlpha = alfa; c.translate(cx, cy + tecla); c.rotate(-.025 + sale * .3 + entra * .12);
  luz(c, 10, 40, 620, "#000000", .55);
  const gp = c.createLinearGradient(-W / 2, -H / 2, W / 2, H / 2);
  gp.addColorStop(0, "#E9E1D2"); gp.addColorStop(.6, "#D8CEBC"); gp.addColorStop(1, "#B9AE99");
  c.fillStyle = gp; c.fillRect(-W / 2, -H / 2, W, H);
  c.strokeStyle = "rgba(120,100,80,0.18)"; c.lineWidth = 2;                                   // renglones de la ficha
  for (let i = 0; i < 8; i++) linea(c, -W / 2 + 30, -H / 2 + 150 + i * 92, W / 2 - 30, -H / 2 + 150 + i * 92);
  c.strokeStyle = "rgba(110,95,80,0.3)"; linea(c, -W / 2 + 90, -H / 2 + 10, -W / 2 + 90, H / 2 - 10);
  R.forEach((r, i) => {
    const k = Math.floor((t - r.t) / DT); if (k < 0) return;
    const s = r.s.slice(0, Math.min(r.s.length, k + 1));
    c.fillStyle = i === 0 ? "rgba(40,32,26,0.95)" : "rgba(30,24,20,0.92)"; c.textAlign = "left"; c.textBaseline = "alphabetic";
    // Las ∫ van en una tipografía de matemáticas; lo demás, a máquina.
    let w = 0; const y = -H / 2 + 136 + i * 92;
    for (const trozo of s.split(/(∫+)/)) {
      if (!trozo) continue;
      c.font = trozo[0] === "∫" ? integral(r.px * 1.25) : mono(r.px);
      c.fillText(trozo, -W / 2 + 120 + w, y); w += c.measureText(trozo).width + (trozo[0] === "∫" ? 6 : 0);
    }
    if (k < r.s.length + 4) { c.fillStyle = "rgba(30,24,20,0.5)"; c.fillRect(-W / 2 + 122 + w, y + 10, r.px * .6, 4); }
  });
  c.restore();
}

// ---------- el campo de ejemplos: cada columna es el error de un ejemplo ----------
const VF = (dist: number, pitch: number, ty: number, yaw = 0, tx = 0): Vista => ({ tx, ty, tz: 0, yaw, pitch, dist });
function vistaCampo(t: number) {
  return guionCamara(t, [
    { t: 0, v: VF(10, 1.0, 7, -.12) },
    { t: q.yhoy - .3, v: VF(10, 1.0, 7, -.12), dur: .1 },
    { t: q.yhoy - .2, v: VF(15, .82, 10, -.04), dur: 2.8 },
    { t: q.error - .1, v: VF(52, .4, 40, .05), dur: q.calcularlo - .3 - q.error },
    { t: q.calcularlo - .4, v: VF(17, .74, 9, 0), dur: 1.3 },
    { t: q.asi - .4, v: VF(27, 1.0, 13, .03), dur: 2.4 },
  ]);
}
const xCol = (col: number) => (col - (COLS - 1) / 2) * 1.0;
function campo(c: Ctx, t: number, d: Datos, alfa: number) {
  if (alfa <= .01) return;
  const ia = d.ia, cam = camara(vistaCampo(t), 540, 640, 1250);
  // Brota cuando la ficha ya se apagó.
  const aparece = (f: number, col: number) => smooth(prog(t, q.yhoy - .05 + Math.hypot(f - 6, (col - COLS / 2) * .7) * .035, q.yhoy + .45 + Math.hypot(f - 6, (col - COLS / 2) * .7) * .035));
  const plano = smooth(prog(t, q.promedio - .2, q.promedio + .5)) * (1 - smooth(prog(t, q.asi + 2, q.asi + 3)));
  // Barrido de «calcularlo completo»: un ejemplo tras otro, en el orden del índice.
  const sumados = Math.max(0, Math.floor((t - q.calcularlo - .1) * 250));
  const barre = ventana(t, q.calcularlo, q.asi + .3, .3, .6);
  const elegido = new Map<number, number>(); ia.casillas.forEach((p, j) => elegido.set(p.fila * COLS + p.col, j));
  const sube = smooth(prog(t, q.comoE - .2, q.comoE + .1));
  c.save(); c.globalAlpha = alfa;
  // Plano del promedio: la altura media de todas las columnas (detrás de las puntas que lo atraviesan).
  const dibujaPlano = () => {
    if (plano <= .01) return;
    const hz = ia.prom, esq = [cam.p(xCol(-1), -1, hz), cam.p(xCol(COLS), -1, hz), cam.p(xCol(COLS), FILAS, hz), cam.p(xCol(-1), FILAS, hz)];
    if (esq.some((p) => !p)) return;
    c.save(); c.globalAlpha = alfa * plano;
    const gpl = c.createLinearGradient(0, 180, 0, 1420);
    gpl.addColorStop(0, rgba(CREMA, 0)); gpl.addColorStop(.12, rgba(CREMA, 0)); gpl.addColorStop(.36, rgba(CREMA, .1)); gpl.addColorStop(.82, rgba(CREMA, .1)); gpl.addColorStop(1, rgba(CREMA, 0));
    c.fillStyle = gpl; c.beginPath(); esq.forEach((p, i) => (i ? c.lineTo(p!.x, p!.y) : c.moveTo(p!.x, p!.y))); c.closePath(); c.fill(); c.restore();
  };
  for (let paso = 0; paso < 2; paso++) {
    if (paso === 1) dibujaPlano();
    for (let f = FILAS - 1; f >= 0; f--) for (let col = 0; col < COLS; col++) {
      const a0 = aparece(f, col); if (a0 <= .01) continue;
      const p0 = cam.p(xCol(col), f, 0); if (!p0 || p0.x < -40 || p0.x > 1120 || p0.y < 180 || p0.y > 1420) continue;
      const niebla = clamp(1 - p0.zc / 70) ** 1.25 * clamp((1420 - p0.y) / 160);
      if (niebla <= .02) continue;
      const k = f * COLS + col, h = ia.alt[k] * ease.outBack(a0, 1.6), j = elegido.get(k);
      const idx = ejemplo(col, f), esBarrido = barre > .01 && idx < VIS && idx < sumados;
      const lado = .8 * p0.s, pTop = cam.p(xCol(col), f, h); if (!pTop) continue;
      if (paso === 0) {
        c.globalAlpha = alfa * niebla * a0;
        c.fillStyle = j !== undefined && t > tCaeCampo(j) ? rgba(CREMA, .75) : esBarrido ? rgba(CREMA, .32 * barre) : "rgba(62,56,49,0.9)";
        c.fillRect(p0.x - lado / 2, p0.y - lado * .28, lado, lado * .56);
      }
      // La columna: abajo del plano en el primer paso, arriba en el segundo.
      const hp = plano > .01 ? Math.min(h, ia.prom) : h;
      const pa = paso === 0 ? p0 : cam.p(xCol(col), f, hp), pb = paso === 0 ? cam.p(xCol(col), f, hp) : pTop;
      if (!pa || !pb || (paso === 1 && h <= hp)) continue;
      if (j !== undefined && sube > .01) continue;               // las elegidas se van al valle
      c.globalAlpha = alfa * niebla * a0;
      c.strokeStyle = esBarrido ? rgba(CREMA, .85) : rgba(BRASA, .85); c.lineWidth = Math.max(1.2, .3 * p0.s);
      linea(c, pa.x, pa.y, pb.x, pb.y);
    }
  }
  // El que se está sumando ahora: una luz que avanza ejemplo por ejemplo.
  if (barre > .01 && sumados > 0 && sumados < VIS) {
    const i = sumados - 1, col = BLOQ0 + i % BLOQ, f = Math.floor(i / BLOQ), p = cam.p(xCol(col), f, ia.alt[f * COLS + col]);
    if (p) { c.globalAlpha = alfa * barre; luz(c, p.x, p.y, 90, CREMA, .5); }
  }
  c.restore();
  // Los dardos del puñado.
  for (let j = 0; j < LOTE; j++) {
    const { col, fila } = ia.casillas[j], p = cam.p(xCol(col), fila, 0); if (!p) continue;
    const L = tCaeCampo(j);
    if (t > L && t < L + .5) { c.save(); c.globalAlpha = alfa * (1 - (t - L) / .5); c.strokeStyle = CREMA; c.lineWidth = 3; c.beginPath(); c.ellipse(p.x, p.y, (t - L) * 260, (t - L) * 120, 0, 0, 6.29); c.stroke(); c.restore(); }
    dardoEn(c, t, p.x, p.y, L, .3, d.giro[20 + j], alfa * (1 - sube), p.s / 70);
  }
}
const tCaeCampo = (j: number) => q.punado + .05 + j * .24;
/** Dónde queda la punta de la columna elegida j en pantalla (para que vuele al valle). */
function topeCampo(t: number, d: Datos, j: number) {
  const ia = d.ia, cam = camara(vistaCampo(t), 540, 640, 1250), { col, fila } = ia.casillas[j];
  return cam.p(xCol(col), fila, ia.alt[fila * COLS + col]);
}

// ---------- el valle del error ----------
const VW = 1, VH = .32, FL = 3;                                  // escala del mundo del valle: (u, v) y altura por unidad de error
function vistaValle(t: number) {
  return guionCamara(t, [
    { t: 0, v: { tx: -1.45, ty: .3, tz: 0, yaw: 0, pitch: 1.12, dist: 7.6 } },
    { t: q.estima - .3, v: { tx: -1.95, ty: .35, tz: .2, yaw: -.03, pitch: 1.06, dist: 6.5 }, dur: q.noes - q.estima + .1, curva: ease.inOutSine },
    { t: q.noes - .1, v: { tx: -2.3, ty: .4, tz: .4, yaw: -.05, pitch: 1.0, dist: 5.6 }, dur: 1.0 },
    { t: q.pero + .05, v: { tx: -.4, ty: .1, tz: 0, yaw: .06, pitch: 1.15, dist: 6.6 }, dur: q.llega + .4 - q.pero, curva: ease.inOutSine },
  ]);
}
const errUV = (ia: IA, u: number, v: number) => ia.ls * u * u + ia.lb * v * v;
function tPaso(k: number) { return k <= 1 ? q.pero + .02 : q.pero + .3 + (k - 2) * ((q.llega - .02) - (q.pero + .3)) / (PASOS - 2); }
function posBola(t: number, ia: IA): UV {
  let k = 0; while (k < PASOS && t >= tPaso(k + 1)) k++;
  if (k === 0) return ia.camino[0];
  const a = ia.camino[k - 1], b = ia.camino[k], dur = k === 1 ? .35 : .06, e = ease.outCubic(prog(t, tPaso(k), tPaso(k) + dur));
  return { u: lerp(a.u, b.u, e), v: lerp(a.v, b.v, e) };
}
function flecha(c: Ctx, ax: number, ay: number, bx_: number, by_: number, color: string, g: number, punta: number, alfa: number, punteada = false) {
  if (alfa <= .01) return;
  const ang = Math.atan2(by_ - ay, bx_ - ax), L = Math.hypot(bx_ - ax, by_ - ay); if (L < 2) return;
  c.save(); c.globalAlpha = alfa; c.strokeStyle = color; c.fillStyle = color; c.lineWidth = g; c.lineCap = "round";
  if (punteada) c.setLineDash([16, 12]);
  linea(c, ax, ay, bx_ - Math.cos(ang) * punta * .7, by_ - Math.sin(ang) * punta * .7); c.setLineDash([]);
  c.beginPath(); c.moveTo(bx_, by_); c.lineTo(bx_ - Math.cos(ang - .42) * punta, by_ - Math.sin(ang - .42) * punta); c.lineTo(bx_ - Math.cos(ang + .42) * punta, by_ - Math.sin(ang + .42) * punta); c.closePath();
  if (punteada) { c.lineWidth = 3; c.stroke(); } else c.fill();
  c.restore();
}
function valle(c: Ctx, t: number, d: Datos, alfa: number) {
  if (alfa <= .01) return;
  const ia = d.ia, cam = camara(vistaValle(t), 540, 820, 1250);
  const P = (u: number, v: number, z = errUV(ia, u, v)) => cam.p(u * VW, -v * VW, z * VH);
  c.save(); c.globalAlpha = alfa;
  // Las curvas de nivel del error, de la más alta a la más baja: un valle largo y angosto.
  const NIV = [.04, .12, .27, .5, .85, 1.35, 2, 2.9, 4, 5.4, 7.2];
  NIV.slice().reverse().forEach((cv, i) => {
    const au = Math.sqrt(cv / ia.ls), av = Math.sqrt(cv / ia.lb);
    c.strokeStyle = rgba(CREMA, .1 + .32 * (1 - i / NIV.length)); c.lineWidth = 2.2; c.beginPath(); let abierto = false;
    for (let s = 0; s <= 160; s++) {
      const a = s / 160 * 6.2832, p = P(au * Math.cos(a), av * Math.sin(a), cv);
      if (!p || p.x < -300 || p.x > 1380) { abierto = false; continue; }
      if (!abierto) { c.moveTo(p.x, p.y); abierto = true; } else c.lineTo(p.x, p.y);
    }
    c.stroke();
  });
  // El fondo del valle: el error más chico.
  const pm = P(0, 0, 0);
  const llega = smooth(prog(t, q.llega - .1, q.llega + .3));
  if (pm) { luz(c, pm.x, pm.y, 160 + 60 * llega, BRASA, .28 + .4 * llega * (1 + Math.sin(t * 5) * .15)); c.fillStyle = rgba(BRASA, .9); c.beginPath(); c.arc(pm.x, pm.y, 7, 0, 6.29); c.fill(); }
  // El camino del descenso: cada tramo es una corrección (AGUA).
  const b = posBola(t, ia);
  let kHecho = 0; while (kHecho < PASOS && t >= tPaso(kHecho + 1)) kHecho++;
  if (kHecho > 0) {
    c.strokeStyle = rgba(AGUA, .85); c.lineWidth = 3.5; c.lineJoin = "round"; c.beginPath();
    for (let k = 0; k < kHecho; k++) { const p = P(ia.camino[k].u, ia.camino[k].v); if (p) (k ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); }
    const pb = P(b.u, b.v); if (pb) c.lineTo(pb.x, pb.y); c.stroke();
  }
  // El exacto: sigue en el punto de partida, sumando su primer paso.
  const p0 = P(ia.camino[0].u, ia.camino[0].v);
  const aEx = smooth(prog(t, q.pero + .3, q.pero + .7));          // entra cuando ya se fueron las flechas
  if (p0 && aEx > .01) {
    c.save(); c.globalAlpha = alfa * aEx; c.strokeStyle = rgba(CREMA, .8); c.lineWidth = 3; c.setLineDash([8, 7]);
    c.beginPath(); c.arc(p0.x, p0.y - 22, 24, 0, 6.29); c.stroke(); c.setLineDash([]); c.restore();
    // El rótulo se apaga antes de que la cámara lo saque del cuadro.
    texto(c, "exacto", p0.x, p0.y - 70, mono(40), rgba(CREMA, .75), aEx * clamp((p0.x - 150) / 70) * clamp((930 - p0.x) / 70), "center");
  }
  // La bola (la IA), sobre la superficie.
  const pz = P(b.u, b.v);
  if (pz) {
    luz(c, pz.x + 6, pz.y + 6, 50, "#000000", .55);
    const r = 24, cy = pz.y - r;
    const g = c.createRadialGradient(pz.x - 8, cy - 9, 2, pz.x, cy, r);
    g.addColorStop(0, "#FFFFFF"); g.addColorStop(.5, "#CFC8BD"); g.addColorStop(1, "#5D5850");
    c.fillStyle = g; c.beginPath(); c.arc(pz.x, cy, r, 0, 6.29); c.fill();
  }
  // Las flechas del primer paso: cada ejemplo del puñado empuja hacia su lado; su promedio es la corrección estimada.
  const a0 = ia.camino[0], pA = P(a0.u, a0.v);
  const aF = ventana(t, q.estima - .2, q.pero + .05, .4, .3);
  if (pA && aF > .01) {
    const junta = ease.inOutCubic(prog(t, q.hacia, q.corrE - .05));
    // Las flechas se dibujan 3 veces más largas que el paso, todas con la misma escala: dirección y tamaño relativo reales.
    ia.g.forEach((g, j) => {
      const ap = smooth(prog(t, q.estima - .25 + j * .07, q.estima + .1 + j * .07));
      const gu = lerp(g.u, ia.gm.u, junta) * FL, gv = lerp(g.v, ia.gm.v, junta) * FL;
      const pB = P(a0.u + gu, a0.v + gv, errUV(ia, a0.u, a0.v)); if (!pB) return;
      flecha(c, pA.x, pA.y - 22, pB.x, pB.y - 22, AGUA, 3, 20, aF * ap * (.65 - .45 * junta));
    });
    const pM = P(a0.u + ia.gm.u * FL, a0.v + ia.gm.v * FL, errUV(ia, a0.u, a0.v));
    if (pM) flecha(c, pA.x, pA.y - 22, pM.x, pM.y - 22, AGUA, 9, 34, aF * smooth(prog(t, q.corrE - .5, q.corrE)));
    // «No es exacto»: la corrección de verdad, con TODOS los ejemplos, punteada.
    const pE = P(a0.u + ia.ge.u * FL, a0.v + ia.ge.v * FL, errUV(ia, a0.u, a0.v));
    const aE = smooth(prog(t, q.noes - .1, q.noes + .3));
    if (pE && aE > .01) {
      flecha(c, pA.x, pA.y - 22, pE.x, pE.y - 22, CREMA, 4, 30, aF * aE, true);
      if (pM) {                                                            // el ángulo entre las dos
        const r = 150, a1 = Math.atan2(pM.y - pA.y, pM.x - pA.x), a2 = Math.atan2(pE.y - pA.y, pE.x - pA.x);
        c.save(); c.globalAlpha = aF * aE; c.strokeStyle = rgba(CREMA, .8); c.lineWidth = 3; c.beginPath(); c.arc(pA.x, pA.y - 22, r, Math.min(a1, a2), Math.max(a1, a2)); c.stroke(); c.restore();
      }
    }
  }
  // Contador de pasos.
  const aP = smooth(prog(t, q.pero, q.pero + .3)) * (1 - smooth(prog(t, q.llega + .3, q.llega + .6)));
  texto(c, `paso ${Math.max(kHecho, 0)}`, 96, 300, mono(48), rgba(AGUA, .9), aP);
  c.restore();
}

// ---------- el cuadro ----------
function dibuja(c: Ctx, t: number, d: Datos) {
  const rs = respira(t, 1.3);
  const cam = camTablero(t, d);
  // Al final, cuando ya cayó el último dardo, la luz del tablero baja y se queda el renglón.
  const aTab = ((1 - smooth(prog(t, q.metodo - .35, q.metodo + .15))) + smooth(prog(t, q.llega + .7, q.llega + 1.3))) * (1 - .6 * smooth(prog(t, q.medirE + .6, DURACION - 1)));
  const aRul = ventana(t, q.metodo - .1, q.nacio + .2, .45, .3);
  const aFic = ventana(t, q.casinoE + .3, q.manoE + .5, .2, .45);       // se apaga mientras sube, antes de tocar el borde
  const aCam = ventana(t, q.yhoy - .25, q.comoE + .05, .35, .6);
  const aVal = ventana(t, q.comoE + .2, q.llega + .45, .5, .35);
  const rej = clamp(1 - aCam * .7);
  fondo(c, t, { gx: (cam.fx * -cam.z + rs.x * 3) * .3 - t * 6, gy: (cam.fy * -cam.z + rs.y * 3) * .3 + t * 4, gs: Math.sqrt(cam.z), rejilla: rej });
  c.save();
  c.translate(540, 960); c.rotate(rs.r); c.scale(rs.s, rs.s); c.translate(-540 + rs.x, -960 + rs.y);

  // ===== el tablero =====
  const cuenta = conteo(t, d);
  if (aTab > .01) {
    c.save(); aplica(c, cam);
    tablero(c, d, aTab);
    // El gis: el cuadrado y el cuarto de círculo. En el gancho se ven tenues; se borran cuando se arrancan los dardos.
    const borra = smooth(prog(t, SACA, SACA + .3)), gancho = .35 * (1 - borra);
    const kc = t < SACA + .3 ? 1 : prog(t, q.dibuja + .02, q.cuadE + .05), ka = t < SACA + .3 ? 1 : arcoK(t);
    const brasaArco = smooth(prog(t, q.curva - .2, q.curva + .3));
    gis(c, t, kc, ka, aTab * (t < SACA + .3 ? gancho : 1), brasaArco);
    // El área: la parte del cuadrado que ocupa el círculo (y, con un millón de dardos, la de los puntos).
    const barre = ease.inOutCubic(prog(t, q.cuad3 - .2, q.piE - .1));
    const llenoN = smooth(prog(Math.log10(Math.max(cuenta.n, 1)), 4.2, 6)) * (t > RB0 ? 1 : 0);
    const pulso = ventana(t, q.area - .1, q.curva, .2, .4) * .15 + ventana(t, q.puro, q.puroE + .2, .2, .4) * .12;
    const base = (.26 + .24 * ventana(t, q.cuad3 - .2, q.piE, .3, .7)) * smooth(prog(t, q.cuad3 - .2, q.cuad3)) * (1 - .85 * smooth(prog(t, RA0, RA0 + .6)));
    const fl = ventana(t, q.parte2 - .05, q.cuad3 + .25, .2, .5) * aTab;
    if (fl > .01) { c.save(); c.globalAlpha = fl; c.strokeStyle = rgba(CREMA, .14); c.lineWidth = 34; c.strokeRect(X0, Y0, S, S); c.strokeStyle = rgba(CREMA, .95); c.lineWidth = 9; c.strokeRect(X0, Y0, S, S); c.restore(); }
    area(c, aTab * (base + .3 * llenoN + pulso), t < q.cuad3 - .2 ? 0 : t < RA0 ? barre : 1);
    if (t > RB0) { c.save(); c.globalAlpha = aTab * .07 * llenoN; c.fillStyle = CREMA; c.beginPath(); c.rect(X0, Y0, S, S); c.moveTo(X0, Y1); c.arc(X0, Y1, S, 0, -Math.PI / 2, true); c.closePath(); c.fill("evenodd"); c.restore(); }
    // Los agujeros que dejaron los dardos del gancho (los del tiro caerán justo ahí: misma semilla).
    const hoyo = smooth(prog(t, SACA + .1, SACA + .5)) * (1 - smooth(prog(t, q.tira, q.tira + .3)));
    if (hoyo > .01) for (let k = 0; k < GANCHO.length; k++) { c.fillStyle = `rgba(8,6,5,${.7 * hoyo * aTab})`; c.beginPath(); c.arc(bx(d.xs[k]), by(d.ys[k]), 4, 0, 6.29); c.fill(); }
    // Los puntos (de la lluvia en adelante) y las marcas de los primeros diez.
    const nPuntos = t >= RA0 ? cuenta.n : 0;
    const enciende = ventana(t, q.laparte, q.separece, .2, .4);
    puntos(c, d, nPuntos, 10, aTab, 0);
    // Marcas: en el gancho (dardos 1-7), en el tiro (1-10) y luego como los primeros diez puntos.
    // Olas: cuando la voz nombra a los de adentro (o a los de afuera, o a los diez), se encienden uno tras otro.
    const ola = (t0: number, j: number, paso: number) => { const u = t - t0 - j * paso; return u > 0 ? Math.exp(-u * 3.2) * smooth(u * 12) : 0; };
    const marcas = (k: number, L: number, alfa: number) => {
      if (t < L) return;
      const dentro = !!d.adentro[k], u = t - L;
      let j = 0; for (let i = 0; i < k; i++) if (!!d.adentro[i] === dentro) j++;
      const o = t < SACA + .4 ? 0 : dentro ? ola(q.dentro - .15, j, .11) + ola(q.laparte + .05, j, .1) + ola(q.con10 + .15, k, .08)
        : ola(q.otros - .05, j, .14) + ola(q.con10 + .15, k, .08);
      if (o > .01 && t < RA0 + .3) luz(c, bx(d.xs[k]), by(d.ys[k]), 210, dentro ? BRASA : CREMA, (dentro ? .55 : .4) * o * alfa);
      const resalta = dentro ? ventana(t, q.dentro - .2, q.otros, .2, .3) + enciende : ventana(t, q.otros - .1, q.fueraE + .3, .2, .3);
      const tick = t > CUENTA0 + k * PASO_CUENTA ? Math.exp(-(t - CUENTA0 - k * PASO_CUENTA) * 6) * (t < RA0 ? 1 : 0) : 0;
      marca(c, bx(d.xs[k]), by(d.ys[k]), dentro, alfa, Math.exp(-u * 4) + resalta * .8 + tick, t > RA0 ? lerp(8, radioPunto(cuenta.n) * 1.2, smooth(prog(t, RA0, RA0 + .5))) : 8);
    };
    if (t < SACA + .4) for (let k = 0; k < GANCHO.length; k++) marcas(k, GANCHO[k], aTab * (1 - borra));
    else for (let k = 0; k < 10; k++) marcas(k, tiro(k), aTab);
    // Las otras tres cuartas partes del círculo: «multiplica por cuatro», y otra vez para la ruleta.
    cuartos(c, t, q.multi - .05, aTab * (1 - smooth(prog(t, q.con10 + .2, q.con10 + .7))), ease.inOutCubic(prog(t, q.con10 - .05, q.con10 + .6)));
    if (t < q.nacio) cuartos(c, t, q.puroE - .35, aTab * smooth(prog(t, q.puroE - .4, q.puroE - .1)), 0);
    c.restore();
    // Los dardos con cuerpo, encima de todo lo del tablero.
    c.save(); aplica(c, cam);
    if (t < SACA + .5) {
      for (let k = 0; k < GANCHO.length; k++) {
        const arranca = ease.inCubic(prog(t, SACA + k * .03, SACA + .32 + k * .03));
        const x = bx(d.xs[k]), y = by(d.ys[k]);
        if (arranca > 0) {                                  // sale de regreso hacia la cámara
          const ang = DIR + d.giro[k] * .38;
          dardo(c, x + Math.cos(ang) * arranca * 260, y + Math.sin(ang) * arranca * 260 + arranca * 300, 1 + arranca * 2.4, ang, aTab * (1 - arranca), 1 - arranca);
        } else dardoEn(c, t, x, y, GANCHO[k], k === 0 ? .52 : .36, d.giro[k], aTab, 1.05);
      }
    }
    if (t > q.tira - .4 && t < RA0 + .8) {
      const fuera = smooth(prog(t, RA0 - .1, RA0 + .45));
      for (let k = 0; k < 10; k++) {
        const x = bx(d.xs[k]), y = by(d.ys[k]);
        // «La parte que cayó adentro»: los de adentro se sacuden uno tras otro, como si alguien los señalara.
        let j = 0; for (let i = 0; i < k; i++) if (d.adentro[i]) j++;
        const u = t - q.laparte - .05 - j * .1, senala = d.adentro[k] && u > 0 ? Math.exp(-u * 4) * Math.sin(u * 26) : 0;
        const tick = (t > CUENTA0 + k * PASO_CUENTA && t < RA0 ? Math.exp(-(t - CUENTA0 - k * PASO_CUENTA) * 7) : 0) + Math.abs(senala) * 1.4;
        dardoEn(c, t, x + senala * 8, y - tick * 10, tiro(k), VUELO, d.giro[k], aTab * (1 - fuera), 1 + tick * .06);
      }
    }
    // La lluvia: los dardos que van cayendo (los mismos índices que el contador).
    if (t > RA0 - .3 && t < RB1 + .4) {
      const n0 = Math.max(11, nLluvia(t - .2)), n1 = Math.min(N, nLluvia(t + .16));
      const tot = n1 - n0, paso = Math.max(1, Math.ceil(tot / (t < RB0 ? 26 : 18)));
      for (let i = n0; i <= n1; i += paso) {
        const L = tLlega(i), k = i - 1, x = bx(d.xs[k]), y = by(d.ys[k]);
        const vida = 1 - smooth(prog(t, L + .08, L + .2));
        dardoEn(c, t, x, y, L, .16, d.giro[i % 64], aTab * vida, t < RB0 ? .8 : .55);
        if (t > L) marca(c, x, y, !!d.adentro[k], aTab * vida, 1, radioPunto(cuenta.n) * 1.6);
      }
    }
    // La integral: ejes y el punto que recorre la curva.
    const aEj = ventana(t, q.acabas + .2, q.puroE + .3, .4, .5);
    if (aEj > .01) {
      texto(c, "0", X0 - 4, Y1 + 42, mono(40), rgba(CREMA, .85), aEj * aTab, "center");
      texto(c, "1", X1, Y1 + 42, mono(40), rgba(CREMA, .85), aEj * aTab, "center");
      texto(c, "1", X0 - 18, Y0 + 14, mono(40), rgba(CREMA, .85), aEj * aTab, "right");
      const k = curvaK(t), a = -Math.PI / 2 + k * Math.PI / 2;
      const ap = ventana(t, q.curva - .1, q.curvaE + .3, .2, .4) * aTab;
      if (ap > .01) { const x = X0 + Math.cos(a) * S, y = Y1 + Math.sin(a) * S; luz(c, x, y, 110, BRASA, .7 * ap); c.globalAlpha = ap; c.fillStyle = "#FFE9D8"; c.beginPath(); c.arc(x, y, 10, 0, 6.29); c.fill(); c.globalAlpha = 1; }
    }
    // Los dardos del final: siguen cayendo mientras la voz cierra (dos adentro y uno afuera: azar(3037), (3033), (3043)).
    FINALES.forEach((L, j) => {
      if (t < L - .4) return;
      const r = azar([3037, 3033, 3043][j]), x = r(), y = r(), dentro = x * x + y * y < 1;
      dardoEn(c, t, bx(x), by(y), L, .3, d.giro[40 + j], aTab, .95);
      if (t > L) marca(c, bx(x), by(y), dentro, aTab, Math.exp(-(t - L) * 2.5) + .3, 9);
    });
    // El dardo del final: el gesto que remata.
    if (t > q.medirE - .3) {
      const xf = .43, yf = .5, L = q.medirE + .12;
      dardoEn(c, t, bx(xf), by(yf), L, .32, .2, aTab, 1.05);
      if (t > L) marca(c, bx(xf), by(yf), true, aTab, Math.exp(-(t - L) * 2.5) + .3, 9);
    }
    c.restore();
    // El dibujo del cuadrado y del arco: la punta del gis y el compás.
    c.save(); aplica(c, cam);
    if (t > q.dibuja - .1 && t < q.cuadE + .4) {
      const [x, y] = enCuadrado(prog(t, q.dibuja + .02, q.cuadE + .05));
      const a = ventana(t, q.dibuja, q.cuadE + .1, .15, .3);
      luz(c, x, y, 70, "#FFF1D8", .55 * a);
      c.save(); c.globalAlpha = a; c.translate(x, y); c.rotate(-.6);
      c.fillStyle = "#E8E1D3"; c.fillRect(-7, -60, 14, 60); c.fillStyle = "rgba(0,0,0,0.25)"; c.fillRect(2, -60, 5, 60); c.restore();
    }
    const aC = ventana(t, q.adentro, q.otraE + .1, .5, .6);
    if (aC > .01) {
      const entra = 1 - ease.outCubic(prog(t, q.adentro - .45, q.cuarto + .1));
      const abre = lerp(.35, 1, ease.inOutCubic(prog(t, q.cuarto + .05, q.queva - .05)));
      const sale = ease.inCubic(prog(t, q.otraE + .1, q.otraE + .7));
      const ang = -Math.PI / 2 + arcoK(t) * Math.PI / 2;
      compas(c, ang, abre, aC, entra * 520 + sale * 600, -entra * 380 - sale * 500);
    }
    c.restore();
  }

  // ===== la lectura: ADENTRO / TOTAL y π =====
  const aLec = ventana(t, CUENTA0 - .1, q.afinE + .45, .35, .5);          // entra cuando el tablero ya volvió a su sitio
  if (aLec > .01) {
    const bA = t > CUENTA0 && t < RA0 ? Math.exp(-((t - CUENTA0) % PASO_CUENTA) * 14) : 0;
    const enciende = ventana(t, q.laparte, q.separece + .2, .2, .4);
    caja(c, CAJA_A.x, CAJA_Y, CAJA_A.w, CAJA_H, "ADENTRO", miles(cuenta.a), BRASA, aLec, Math.max(enciende, bA * (cuenta.cont > 0 && d.adentro[cuenta.cont - 1] ? 1 : 0)));
    caja(c, CAJA_T.x, CAJA_Y, CAJA_T.w, CAJA_H, "TOTAL", miles(cuenta.cont), CREMA, aLec, bA * .7);
    texto(c, "/", 565, CAJA_Y + 64, serif(80), rgba(CREMA, .8), aLec, "center");
    const a4 = smooth(prog(t, q.multi - .05, q.multi + .35)) * aLec;
    if (a4 > .01) texto(c, "4 ×", 130 - (1 - a4) * 40, CAJA_Y + 66, serif(84), CREMA, a4, "center");
    // Segundo renglón: «≈ ◔/□ = π/4», luego «≈ π», luego «π ≈ 3.2…».
    const YR = 1226;
    const aR1 = ventana(t, q.ocupa - .1, q.multi + .15, .3, .35) * aLec;
    if (aR1 > .01) {
      texto(c, "≈", 330, YR, mat(100), CREMA, aR1, "center");
      iconoFraccion(c, 460, YR - 60, aR1 * smooth(prog(t, q.ocupa - .1, q.ocupa + .3)));
      const ap = smooth(prog(t, q.piE - .1, q.piE + .25)) * aR1;
      texto(c, "= π/4", 560, YR, mat(100, true), BRASA, ap, "left");
    }
    const aR2 = ventana(t, q.multi + .85, q.tres2 - .42, .3, .3) * aLec;   // después de que se apagó el renglón anterior
    if (aR2 > .01) {
      texto(c, "≈", 470, YR, mat(100), CREMA, aR2, "center");
      texto(c, "π", 580, YR, mat(110, true), BRASA, aR2, "center");
    }
    const aR3 = smooth(prog(t, q.tres2 - .1, q.tres2 + .2)) * aLec;
    if (aR3 > .01) {
      const s = estimado(cuenta.a, cuenta.cont);
      c.font = mono(104); const w = c.measureText(s).width; c.font = mat(110, true); const wp = c.measureText("π ≈ ").width;
      const x0 = 540 - (w + wp) / 2;
      texto(c, "π ≈ ", x0, YR, mat(110, true), CREMA, aR3);
      const q3 = resorte(t - q.tres2 + .1, 1.4, .5);
      // Cuando cada lluvia termina, el número se asienta con un golpecito.
      const asienta = (t0: number) => (t > t0 ? Math.exp(-(t - t0) * 5) * Math.sin((t - t0) * 20) : 0);
      const ks = lerp(.6, 1, clamp(q3)) * (1 + .12 * (asienta(RA1) + asienta(RB1)));
      c.save(); c.translate(x0 + wp + w / 2, YR - 36); c.scale(ks, ks); c.translate(-(x0 + wp + w / 2), -(YR - 36));
      texto(c, s, x0 + wp, YR, mono(104), BRASA, aR3); c.restore();
    }
    grafica(c, t, d, cuenta.n, ventana(t, RA0 - .2, q.acabas - .1, .4, .5) * aLec);
  }

  // ===== la integral: ∫₀¹ √(1 − x²) dx = π/4 ≈ 785,380 / 1,000,000 =====
  const aInt = ventana(t, q.integral - .1, q.puroE - .25, .3, .45);   // se va antes de que giren los cuartos
  if (aInt > .01) {
    const k = ease.inOutCubic(prog(t, q.integral - .05, q.integral + .9));
    const y = 1290;
    c.save(); c.beginPath(); c.rect(40, y - 160, 60 + 940 * k, 240); c.clip();
    const r = fila(c, [{ s: "∫", f: integral(150), color: BRASA }, { s: "   ", f: mat(80, true) }, { s: "√(1 − x²) dx  =  π/4", f: mat(80, true) }], 540, y, aInt);
    texto(c, "1", r.pos[0] + 58, y - 78, mat(44, true), CREMA, aInt, "left");
    texto(c, "0", r.pos[0] + 22, y + 46, mat(44, true), CREMA, aInt, "left");
    c.restore();
    const a2 = smooth(prog(t, q.sinhacer - .1, q.sinhacer + .3)) * aInt;
    fila(c, [{ s: "≈ ", f: mat(80) }, { s: miles(d.dentro[N]), f: mono(62), color: BRASA }, { s: " / ", f: mat(80) }, { s: miles(N), f: mono(62) }], 540, 1440, a2);
    texto(c, "dardos adentro / dardos en total", 540, 1520, serif(48, true), rgba(CREMA, .7), a2, "center");
  }

  // ===== la ruleta: «método de Montecarlo, como el casino» =====
  if (aRul > .01) {
    // El círculo de cuatro cuartos se pone a girar y se vuelve ruleta.
    const forma = smooth(prog(t, q.metodo - .2, q.metodo + .5));
    const R = 381 * lerp(1, .98, forma);
    const sale = ease.inCubic(prog(t, q.casinoE + .05, q.casinoE + .45));
    c.save(); c.translate(-sale * 1100, 0);
    if (forma < .99) { c.save(); c.globalAlpha = aRul * (1 - forma); c.fillStyle = rgba(BRASA, .3); c.beginPath(); c.arc(540, 760, R, 0, 6.29); c.fill(); c.restore(); }
    ruleta(c, t, 540, 760, R, aRul * forma);
    c.restore();
  }
  frase(c, t, q.metodo - .05, q.casinoE + .15, ["método de ", { s: "Montecarlo", it: true }], 1330, 100);

  // ===== el campo de ejemplos (la ficha va encima: sale mientras el campo brota) =====
  campo(c, t, d, aCam);
  ficha(c, t, aFic);
  // ===== el valle del error =====
  valle(c, t, d, aVal);
  // Las columnas elegidas vuelan del campo al valle y se vuelven flechas.
  const vuela = ventana(t, q.comoE - .1, q.estima + .2, .1, .3);
  if (vuela > .01) {
    const ia = d.ia, camV = camara(vistaValle(t), 540, 820, 1250), a0 = ia.camino[0];
    const pA = camV.p(a0.u * VW, -a0.v * VW, errUV(ia, a0.u, a0.v) * VH);
    for (let j = 0; j < LOTE; j++) {
      const k = ease.inOutCubic(prog(t, q.comoE - .1 + j * .05, q.estima - .05 + j * .03));
      const p = topeCampo(q.comoE - .1, d, j); if (!p || !pA) continue;
      const x = lerp(p.x, pA.x, k), y = lerp(p.y, pA.y - 22, k) - Math.sin(k * Math.PI) * 160;
      luz(c, x, y, 50, CREMA, .5 * vuela); c.save(); c.globalAlpha = vuela; c.fillStyle = CREMA; c.beginPath(); c.arc(x, y, 7, 0, 6.29); c.fill(); c.restore();
    }
  }

  // ===== frases =====
  // Dos frases en el mismo sitio nunca se cruzan: la anterior termina de apagarse (0.3 s) antes de que entre la siguiente.
  frase(c, t, .45, q.solo - .46, ["calcular ", { s: "π", it: true }, " sin medir nada"], 1440, 92);
  frase(c, t, q.solo - .1, SACA + .1, ["solo tirando dardos ", { s: "al azar", it: true, color: CREMA }], 1440, 80);
  frase(c, t, q.tira - .1, Math.min(q.cuad2E + .2, q.algunos - .46), ["tira dardos ", { s: "sin apuntar", it: true, color: CREMA }], 1470, 80);
  frase(c, t, q.algunos - .1, q.fueraE + .2, ["algunos ", { s: "adentro", it: true }, ", otros ", { s: "afuera", it: true, color: CREMA }], 1470, 80);
  // En dos renglones: en uno solo no cabía a 64 px.
  frase(c, t, q.yhoy - .1, q.error - .46, ["y hoy entrena a las"], 1440, 74);
  frase(c, t, q.intelig - .1, q.error - .46, ["inteligencias artificiales"], 1528, 74);
  frase(c, t, q.error - .1, q.calcularlo - .45, ["su error: el ", { s: "promedio", it: true }, " de un millón"], 1480, 72);
  const aSum = ventana(t, q.calcularlo + .25, q.asi - .1, .3, .3);          // entra cuando la frase anterior ya se apagó
  if (aSum > .01) {
    texto(c, "sumando, uno por uno…", 540, 1400, serif(64, true), rgba(CREMA, .85), aSum, "center");
    texto(c, `${miles(Math.min(VIS, Math.max(0, Math.floor((t - q.calcularlo - .1) * 250))))} de 1,000,000`, 540, 1500, mono(64), CREMA, aSum, "center");
  }
  frase(c, t, q.toma - .1, q.comoE + .1, ["un ", { s: "puñado", it: true, color: CREMA }, " al azar, como dardos"], 1480, 72);
  frase(c, t, q.estima - .1, q.noes - .41, ["estima hacia dónde ", { s: "corregir", it: true, color: AGUA }], 1480, 76);
  frase(c, t, q.noes - .05, q.pero - .36, [{ s: "no es exacto", it: true, color: CREMA }], 1480, 80);
  frase(c, t, q.pero, q.suf - .41, ["pero es ", { s: "rapidísimo", it: true, color: AGUA }], 1480, 80);
  frase(c, t, q.suf - .05, q.elazar - .7, ["y con suficientes dardos, ", { s: "llega", it: true }], 1480, 72);

  // ===== el renglón =====
  const aZ = smooth(prog(t, q.elazar - .3, q.elazar + .3));
  if (aZ > .01) {
    const RENGLON: Trazo[] = [
      { s: "π", color: BRASA }, { s: " ≈ ", it: false }, { s: "4 · ", it: false }, { s: "adentro", color: BRASA }, { s: " / ", it: false }, { s: "total" },
    ];
    renglon(c, t, q.elazar - .2, q.bien + .5, RENGLON, 1190, 112, aZ);
    frase(c, t, q.tambien - .3, DURACION + 1, ["el azar, bien contado, ", { s: "también sabe medir", it: true }], 1480, 68);
  }
  c.restore();

  vineta(c, 1);
  const fin = 1 - smooth(prog(t, DURACION - 1.2, DURACION - .1));
  cabecera(c, t, 10, DURACION, smooth(prog(t, .2, .8)) * fin);
  if (fin < 1) { c.fillStyle = `rgba(0,0,0,${(1 - fin) * .85})`; c.fillRect(0, 0, 1080, 1920); }
}

export const Pieza: React.FC = () => <Lienzo dibuja={dibuja} preparar={prepara} fondo={FONDO} />;
