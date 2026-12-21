// Capítulo 7 de «Cálculo, el idioma del cambio»: la integral.
// Un submarino genérico cruza el océano negro sin ver. Su unidad inercial (una masa entre resortes, un giróscopo) siente cada
// empujón; con eso sabe qué tan rápido va (la gráfica AGUA de su consola), pero no dónde está. La cámara entra por un
// ojo de buey a la consola: a velocidad constante la distancia es un rectángulo (10 × 100 = 1000, que el contador suma de
// verdad); cuando la velocidad sube, baja y se tuerce, se rebana. Cada rebanada es casi un rectángulo; sus áreas se SUMAN
// en el código y el contador mecánico (BRASA) muestra justo esa suma, cuadro por cuadro. Al partir en 20, 40 … 81 920
// rebanadas el error se encoge (lo que falta a cada rebanada se ve en CREMA) hasta la distancia exacta (Simpson). Las
// rebanadas vuelan y forman una S que se estira: la ∫, la ese de «summa» de Leibniz. Después la cámara sale por la cúpula
// a la carta náutica: la posición calculada (la mira BRASA) se aparta del submarino porque los errores también se suman
// (dos integrales de un sesgo: crece con τ²), y un ping a una baliza la corrige, cada tanto, durante horas.
// Renglón final: d = ∫ v dt.
import React from "react";
import { azar, resorte } from "../../kit";
import { cue, Lienzo, mono, serif } from "../../marca";
import type { Parte, Trazo } from "../calculo";
import { AGUA, BRASA, cabecera, clamp, CREMA, ease, FONDO, fondo, frase, lerp, lectura, luz, prog, renglon, respira, rgba, smooth, vibra, vineta } from "../calculo";
import palabras from "./palabras.json";
import duracion from "./duracion.json";

export const DURACION = duracion.dur;
const T = cue(palabras);
type Ctx = CanvasRenderingContext2D;
type Pt = { x: number; y: number };

const iNo = T("no mira").i, iHace = T("hace lo mismo").i, iHasta = T("hasta saber").i, iInf = T("infinitamente").i, iReb2 = T("rebanadas más").i;
const q = {
  sinVer: T("sin ver nada").s, nadaE: T("sin ver nada").e, gps: T("gps").s, gpsE: T("gps").e,
  cientos: T("a cientos").s, aguaE: T("bajo el agua").e, saber: T("y saber dónde").s, estaE: T("dónde está").e,
  no: T("no mira").s, suma1: T("suma", iNo).s, suma1E: T("suma", iNo).e,
  sens: T("sus sensores").s, empujon: T("empujón").s, cuanto: T("cuánto acelera").s, acelera: T("acelera").s,
  hacia: T("hacia dónde gira").s, gira: T("gira").s, giraE: T("gira").e,
  con: T("con eso calcula").s, rapido: T("rápido va").s, instE: T("cada instante").e,
  pero1: T("pero saber").s, noes: T("no es saber").s, estasE: T("estás").e,
  si: T("si fueras").s, facil: T("sería fácil").s, diez: T("diez metros").s, durante: T("durante cien").s, mil: T("mil metros").s, milE: T("mil metros").e,
  graf: T("en una gráfica").s, rect: T("un rectángulo").s, rectE: T("un rectángulo").e, dist: T("la distancia es").s, areaE: T("su área").e,
  pero2: T("pero la velocidad").s, quieta: T("queda quieta").s, sube: T("sube").s, baja: T("baja").s, tuerce: T("se tuerce").s, tuerceE: T("se tuerce").e,
  asi: T("así que la partes").s, partes: T("partes").s, rebanadas: T("rebanadas delgadas").s, delgE: T("rebanadas delgadas").e,
  cada: T("cada rebanada").s, casi: T("casi un rectángulo").s, rect2E: T("casi un rectángulo").e,
  sumas: T("sumas sus áreas").s, sumasE: T("sumas sus áreas").e,
  reb2: T("rebanadas más").s, delg2: T("delgadas", iReb2).s, error: T("el error se encoge").s, encogeE: T("encoge").e,
  inf: T("infinitas").s, infin: T("infinitamente").s, delg3: T("delgadas", iInf).s, exacta: T("la distancia exacta").s, exactaE: T("exacta").e,
  esa: T("esa suma").s, integral: T("integral").s, integralE: T("integral").e,
  ese: T("la ese alargada").s, alargada: T("alargada").s, pizarron: T("pizarrón").s, una: T("una ese de suma").s, sumaE: T("una ese de suma").e,
  int2: T("la integral convierte").s, que: T("qué tan rápido cambia").s, cuanto2: T("cuánto cambió").s, totalE: T("en total").e,
  tiene: T("tiene su precio").s, cada3: T("cada pequeño error").s, suma3E: T("también se suma").e,
  poreso: T("por eso cada").s, corrige: T("corrige").s, otra: T("otra referencia").s, refE: T("otra referencia").e,
  durante2: T("durante horas").s, oscuridad: T("en la oscuridad").s, oscE: T("oscuridad total").e,
  hace: T("hace lo mismo").s, int3E: T("integral", iHace).e,
  juntar: T("juntar pedacitos").s, pedE: T("pedacitos").e, hasta: T("hasta saber").s, esta2: T("está", iHasta).s,
};
// Los dos cambios de mundo: del ojo de buey a la consola, y de la consola a la carta náutica.
const W12 = q.pero1 - .12, W23 = q.tiene - .4;

// ---------- utilidades ----------
const sm = (x: number, a: number, b: number) => smooth(prog(x, a, b));
const io = (x: number, a: number, b: number) => ease.inOutCubic(prog(x, a, b));
function ventana(t: number, a: number, b: number, fi = .35, fo = .35) { return smooth(prog(t, a - fi, a)) * (1 - smooth(prog(t, b, b + fo))); }
function linea(c: Ctx, ax: number, ay: number, bx: number, by: number) { c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.stroke(); }
function redondo(c: Ctx, x: number, y: number, w: number, h: number, r: number) {
  r = Math.min(r, w / 2, h / 2);
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
const mod = (a: number, n: number) => ((a % n) + n) % n;
const miles = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
/** Interpolación por claves sin paradas secas: cada clave arranca en su t y dura `d`. */
function claves<V>(t: number, ks: { t: number; d: number; v: V }[], mezcla: (a: V, b: V, k: number) => V, suave = false): V {
  let v = ks[0].v;
  for (let i = 1; i < ks.length; i++) { if (t < ks[i].t) break; v = mezcla(v, ks[i].v, (suave ? sm : io)(t, ks[i].t, ks[i].t + ks[i].d)); }
  return v;
}

// ---------- la velocidad de la gráfica: v(τ) en m/s, τ de 0 a 100 s. Se arma con tres gestos: sube, baja, se tuerce ----------
function vel(tau: number, ks = 1, kb = 1, kt = 1) {
  const S = 3.4 * Math.exp(-(((tau - 32) / 12) ** 2)) - 1.7 * Math.exp(-((tau / 14) ** 2));
  const B = -3.2 * Math.exp(-(((tau - 60) / 8) ** 2));
  const W = 1.1 * Math.sin(2 * Math.PI * (tau - 79) / 12.5) * sm(tau, 70, 80) * (1 - .35 * sm(tau, 90, 100)) + 1.4 * sm(tau, 78, 100);
  return 10 + ks * S + kb * B + kt * W;
}
/** Suma de Riemann por la izquierda con N rebanadas: Σ v(iΔ)·Δ. Es lo que lee el contador. */
function sumaIzq(N: number) { const D = 100 / N; let s = 0; for (let i = 0; i < N; i++) s += vel(i * D); return s * D; }
const NS = [10, 20, 40, 80, 160, 320, 640, 1280, 2560, 5120, 10240, 20480, 40960, 81920];

// ---------- el submarino del principio: rapidez u(t) con tres empujones (m/s) ----------
const EMP: [number, number][] = [[q.empujon - .2, .8], [q.cuanto - .05, .5], [q.acelera + .3, .9]];
const D_EMP = .7;
const pn = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x - Math.sin(2 * Math.PI * x) / (2 * Math.PI));
function u1(t: number) {
  let u = 9.7 + .25 * Math.sin(t * .55) + .12 * Math.sin(t * 1.7 + 1);
  for (const [tk, du] of EMP) u += du * pn((t - tk) / D_EMP);
  return u - 1.4 * sm(t, 15.5, 23);
}
/** Su derivada exacta: lo que siente el acelerómetro. */
function a1(t: number) {
  let a = .25 * .55 * Math.cos(t * .55) + .12 * 1.7 * Math.cos(t * 1.7 + 1);
  for (const [tk, du] of EMP) { const x = (t - tk) / D_EMP; if (x > 0 && x < 1) a += du * (1 - Math.cos(2 * Math.PI * x)) / D_EMP; }
  const x = (t - 15.5) / 7.5; if (x > 0 && x < 1) a -= 1.4 * 6 * x * (1 - x) / 7.5;
  return a;
}
/** Cabeceo (rad, proa arriba) en «hacia dónde gira». */
const cabeceo = (t: number) => .085 * Math.sin(Math.PI * clamp((t - q.hacia + .1) / 1.9)) ** 2;

// ---------- lo que se calcula una vez ----------
type Mundo = {
  ruido: HTMLCanvasElement; carta: HTMLCanvasElement; EXACTA: number; CUM: Float64Array; SUMA: Record<number, number>;
  s1: Float64Array; nieve: number[][]; bokeh: number[][];
  ruta: { x: Float32Array; y: Float32Array; psi: Float32Array }; sig: Float64Array; fijos: Fijo[];
};
type Fijo = { F: number; D: number; Am: number; dir: number; bx: number; by: number };
const PASO_RUTA = 4, T3_0 = 69, DT3 = 1 / 60, SIG0 = 1500;
function V3(t: number) { return 60 + 240 * sm(t, q.durante2 - .9, q.durante2 + .2) * (1 - sm(t, q.hace + .9, q.juntar)) + 30 * sm(t, q.hace + .9, q.juntar); }
function prepara(): Mundo {
  const ruido = document.createElement("canvas"); ruido.width = ruido.height = 256;
  const g = ruido.getContext("2d")!; const r = azar(77); const img = g.createImageData(256, 256);
  for (let i = 0; i < 256 * 256; i++) { const v = 128 + (r() - .5) * 90; img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v; img.data[i * 4 + 3] = 255; }
  g.putImageData(img, 0, 0);
  // La distancia exacta: Simpson con 20 000 intervalos (error ~1e-12 m).
  const n = 20000, h = 100 / n; let s = vel(0) + vel(100);
  for (let i = 1; i < n; i++) s += vel(i * h) * (i % 2 ? 4 : 2);
  const EXACTA = s * h / 3;
  // La integral acumulada desde 0 hasta τ, cada centésima de segundo (Simpson por tramo): la usa el barrido.
  const CUM = new Float64Array(10001);
  for (let j = 0; j < 10000; j++) { const a = j * .01; CUM[j + 1] = CUM[j] + .01 / 6 * (vel(a) + 4 * vel(a + .005) + vel(a + .01)); }
  const SUMA: Record<number, number> = {}; for (const N of NS) SUMA[N] = sumaIzq(N);
  // Recorrido del submarino del principio: ∫ u dt cada 1/120 s.
  const s1 = new Float64Array(120 * 30 + 2);
  for (let i = 1; i < s1.length; i++) { const t = (i - .5) / 120; s1[i] = s1[i - 1] + u1(t) / 120; }
  const rn = azar(31), nieve: number[][] = [];
  for (let i = 0; i < 300; i++) nieve.push([rn() * 220, rn() * 420, .8 + rn() * 1.8, .25 + rn() * .5, .08 + rn() * .25, rn() * 6.3]);
  const rb = azar(58), bokeh: number[][] = [];
  for (let i = 0; i < 16; i++) bokeh.push([rb() * 1400, 200 + rb() * 1500, 16 + rb() * 40, .025 + rb() * .05, .6 + rb() * .9, rb() * 6.3]);
  // La ruta de la carta: rumbo que serpentea despacio.
  const NR = 6000, rx = new Float32Array(NR), ry = new Float32Array(NR), rp = new Float32Array(NR);
  for (let i = 1; i < NR; i++) {
    const sg = i * PASO_RUTA, psi = .24 * Math.sin(sg / 760) + .13 * Math.sin(sg / 270 + 1.3) - .06;
    rp[i] = psi; rx[i] = rx[i - 1] + Math.cos(psi) * PASO_RUTA; ry[i] = ry[i - 1] + Math.sin(psi) * PASO_RUTA;
  }
  rp[0] = rp[1];
  const sig = new Float64Array(Math.ceil((DURACION + 1 - T3_0) / DT3) + 2); sig[0] = SIG0;
  for (let i = 1; i < sig.length; i++) sig[i] = sig[i - 1] + V3(T3_0 + (i - .5) * DT3) * DT3;
  // Las correcciones: cada tanto, un ping a una baliza de posición conocida.
  const Fs = [q.corrige, q.durante2 - .45, q.durante2 + .75, q.oscuridad + .55, q.hace + .25, q.int3E + .15, q.esta2];
  const Am = [210, 150, 118, 112, 108, 104, 150];
  const fijos: Fijo[] = [];
  let ant = q.cada3 - .25;
  Fs.forEach((F, k) => {
    const sg = sigDe(sig, F) + 150, i = Math.min(NR - 1, Math.round(sg / PASO_RUTA)), lado = k % 2 ? 1 : -1, off = 230 + (k % 3) * 40;
    fijos.push({ F, D: F - ant, Am: Am[k], dir: [2.2, -1.1, .4, 2.9, -2.4, 1.6, -.5][k], bx: rx[i] - Math.sin(rp[i]) * off * lado, by: ry[i] + Math.cos(rp[i]) * off * lado });
    ant = F;
  });
  return { ruido, carta: cartaNautica(), EXACTA, CUM, SUMA, s1, nieve, bokeh, ruta: { x: rx, y: ry, psi: rp }, sig, fijos };
}
/** La carta: curvas de nivel del fondo marino (un relieve periódico, para que la loseta se repita sin costura). */
const CARTA = 1536;
function cartaNautica() {
  const cv = document.createElement("canvas"); cv.width = cv.height = CARTA;
  const g = cv.getContext("2d")!, n = 256, cel = CARTA / n;
  const ondas = [[1, 2, .9, .3], [3, -1, .6, 1.7], [-2, 3, .45, 2.9], [4, 3, .3, .8], [5, -4, .2, 4.1], [1, -6, .18, 5.2]];
  const f = (i: number, j: number) => { let v = 0; for (const [a, b, amp, ph] of ondas) v += amp * Math.sin(2 * Math.PI * (a * i + b * j) / n + ph); return v; };
  const F = new Float32Array((n + 1) * (n + 1)); for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) F[j * (n + 1) + i] = f(i, j);
  // Sombra suave del relieve: lo hondo, más oscuro.
  const sc = document.createElement("canvas"); sc.width = sc.height = n; const sg = sc.getContext("2d")!, img = sg.createImageData(n, n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const v = F[j * (n + 1) + i], k = (i + j * n) * 4; img.data[k] = 236; img.data[k + 1] = 229; img.data[k + 2] = 216; img.data[k + 3] = Math.round(clamp((v + 2.2) / 4.4) * 26); }
  sg.putImageData(img, 0, 0); g.imageSmoothingEnabled = true; g.drawImage(sc, 0, 0, CARTA, CARTA);
  // Curvas de nivel (cuadrados marchantes).
  g.lineCap = "round";
  for (let L = -2.25, idx = 0; L <= 2.25; L += .25, idx++) {
    g.strokeStyle = rgba(CREMA, idx % 4 === 0 ? .2 : .1); g.lineWidth = idx % 4 === 0 ? 2.2 : 1.3; g.beginPath();
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const a = F[j * (n + 1) + i] - L, b = F[j * (n + 1) + i + 1] - L, c2 = F[(j + 1) * (n + 1) + i + 1] - L, d = F[(j + 1) * (n + 1) + i] - L;
      const pts: Pt[] = [];
      if ((a > 0) !== (b > 0)) pts.push({ x: (i + a / (a - b)) * cel, y: j * cel });
      if ((b > 0) !== (c2 > 0)) pts.push({ x: (i + 1) * cel, y: (j + b / (b - c2)) * cel });
      if ((c2 > 0) !== (d > 0)) pts.push({ x: (i + d / (d - c2)) * cel, y: (j + 1) * cel });
      if ((d > 0) !== (a > 0)) pts.push({ x: i * cel, y: (j + a / (a - d)) * cel });
      for (let k = 0; k + 1 < pts.length; k += 2) { g.moveTo(pts[k].x, pts[k].y); g.lineTo(pts[k + 1].x, pts[k + 1].y); }
    }
    g.stroke();
  }
  return cv;
}
function sigDe(sig: Float64Array, t: number) { const x = clamp((t - T3_0) / DT3, 0, sig.length - 1.001), i = Math.floor(x); return lerp(sig[i], sig[i + 1], x - i); }
function cumDe(m: Mundo, tau: number) { const x = clamp(tau, 0, 100) * 100, i = Math.min(9999, Math.floor(x)); return lerp(m.CUM[i], m.CUM[i + 1], x - i); }
function s1De(m: Mundo, t: number) { const x = clamp(t * 120, 0, m.s1.length - 1.001), i = Math.floor(x); return lerp(m.s1[i], m.s1[i + 1], x - i); }
function rutaEn(m: Mundo, sg: number) {
  const x = clamp(sg / PASO_RUTA, 0, m.ruta.x.length - 1.001), i = Math.floor(x), f = x - i;
  return { x: lerp(m.ruta.x[i], m.ruta.x[i + 1], f), y: lerp(m.ruta.y[i], m.ruta.y[i + 1], f), psi: lerp(m.ruta.psi[i], m.ruta.psi[i + 1], f) };
}

// =====================================================================================================================
// EL SUBMARINO. Genérico: casco de revolución, vela redondeada, cola en cruz, hélice de siete palas; ojos de buey que
// ninguna clase real tiene. Sin bandera ni matrícula. Unidades locales: largo 1 (cola en x = −.5, proa en x = +.5).
// =====================================================================================================================
const RS = .072;                                                   // radio del casco / largo
function perfil(u: number) {                                       // u: 0 en la cola, 1 en la proa
  if (u >= .86) return Math.sqrt(Math.max(0, 1 - ((u - .86) / .14) ** 2));
  if (u >= .36) return 1;
  const k = (.36 - u) / .36; return .14 + .86 * (1 - k * k);
}
function casco(c: Ctx, ancho = 1) {
  c.beginPath();
  for (let i = 0; i <= 100; i++) { const u = i < 80 ? i / 80 * .86 : .86 + (i - 80) / 20 * .14; const y = -RS * perfil(u) * ancho; i ? c.lineTo(u - .5, y) : c.moveTo(u - .5, y); }
  for (let i = 100; i >= 0; i--) { const u = i < 80 ? i / 80 * .86 : .86 + (i - 80) / 20 * .14; c.lineTo(u - .5, RS * perfil(u) * ancho); }
  c.closePath();
}
/** Siete palas que giran sobre el eje del casco (de lado y desde arriba es el mismo dibujo). */
function helice(c: Ctx, fase: number, px: number, delante: boolean) {
  const Rp = RS * .95;
  for (let k = 0; k < 7; k++) {
    const f = fase + k * 2 * Math.PI / 7, z = Math.sin(f);
    if ((z >= 0) !== delante) continue;
    const yt = Rp * Math.cos(f), ancho = .004 + .011 * Math.abs(z);
    const g = c.createLinearGradient(-.51, 0, -.51, yt || .001);
    g.addColorStop(0, "#3A3633"); g.addColorStop(1, z > 0 ? "#8F877D" : "#26231F");
    c.fillStyle = g; c.beginPath(); c.ellipse(-.512 + z * .003, yt / 2, ancho, Math.abs(yt) / 2 + px, 0, 0, 6.29); c.fill();
  }
}
type Lado = { x: number; y: number; L: number; pitch: number; faro: number; fase: number; corte: number; masa: number; flecha: number; ventanas: number; giro: number; t: number };
type LadoOut = { acel: Pt; giro: Pt; ojo: Pt; ojoR: number; faro: Pt; m: DOMMatrix };
const OJOS = [.43, .47, .51, .785, .815], OJO_U = .815, OJO_Y = -RS * .2, OJO_R = RS * .12, INS_X = .12;
function subLado(c: Ctx, m: Mundo, o: Lado, consola?: (c: Ctx, cx: number, cy: number, r: number) => void): LadoOut {
  const px = 1 / o.L;
  c.save(); c.translate(o.x, o.y);
  c.translate(INS_X * o.L, 0); c.rotate(-o.pitch); c.translate(-INS_X * o.L, 0);
  c.scale(o.L, o.L);
  const M = c.getTransform();
  const scr = (x: number, y: number) => { const p = M.transformPoint(new DOMPoint(x, y)); return { x: p.x, y: p.y }; };
  helice(c, o.fase, px, false);
  // Timones en cruz (arriba y abajo) y planos de popa vistos de canto.
  for (const s of [-1, 1]) {
    const y1 = s * RS * perfil(.06), y2 = s * RS * perfil(.17);
    const g = c.createLinearGradient(0, 0, 0, s * RS * 1.3); g.addColorStop(0, "#3B3835"); g.addColorStop(1, s < 0 ? "#57524C" : "#1A1817");
    c.fillStyle = g; c.beginPath(); c.moveTo(-.44, y1); c.lineTo(-.468, s * RS * 1.32); c.lineTo(-.418, s * RS * 1.32); c.lineTo(-.33, y2); c.closePath(); c.fill();
  }
  // El casco: cilindro iluminado desde arriba (la lámpara de la serie), sin contorno.
  casco(c);
  const g = c.createLinearGradient(0, -RS, 0, RS);
  g.addColorStop(0, "#8C857C"); g.addColorStop(.07, "#5E5953"); g.addColorStop(.33, "#3A3734"); g.addColorStop(.62, "#201E1C"); g.addColorStop(1, "#0A0909");
  c.fillStyle = g; c.fill();
  c.save(); casco(c); c.clip();
  if (o.L < 9000) { const pat = c.createPattern(m.ruido, "repeat")!; pat.setTransform(new DOMMatrix([px * 1.6, 0, 0, px * 1.6, 0, 0])); c.globalAlpha = .07; c.fillStyle = pat; c.fillRect(-.55, -.2, 1.1, .4); c.globalAlpha = 1; }
  c.fillStyle = "rgba(255,248,236,0.07)"; c.fillRect(-.55, -RS * .78, 1.1, RS * .1);                 // brillo de la lámpara
  // Juntas de las placas y orificios de inundación.
  c.lineWidth = px * 1.4;
  for (const u of [.14, .24, .36, .5, .64, .74, .9]) { c.strokeStyle = "rgba(0,0,0,0.45)"; linea(c, u - .5, -.1, u - .5, .1); c.strokeStyle = "rgba(255,250,240,0.05)"; linea(c, u - .5 + px * 1.5, -.1, u - .5 + px * 1.5, .1); }
  c.strokeStyle = "rgba(0,0,0,0.3)"; linea(c, -.2, RS * .58, .38, RS * .58);
  c.fillStyle = "rgba(0,0,0,0.55)";
  for (let u = .42; u < .84; u += .011) { if (u > .545 && u < .695) continue; redondo(c, u - .5, RS * .68, .006, RS * .08, px * 2); c.fill(); }
  c.restore();
  // El corte: las placas se abren y se ve la unidad inercial.
  if (o.corte > .01) {
    const x0 = .05, x1 = .19, y0 = -RS * .8, y1 = RS * .8;
    c.save(); c.globalAlpha = o.corte;
    redondo(c, x0, y0, x1 - x0, y1 - y0, .008); c.save(); c.clip();
    const gi = c.createLinearGradient(0, y0, 0, y1); gi.addColorStop(0, "#1C1916"); gi.addColorStop(.5, "#0E0C0B"); gi.addColorStop(1, "#060505");
    c.fillStyle = gi; c.fillRect(x0, y0, x1 - x0, y1 - y0);
    c.strokeStyle = "rgba(255,240,220,0.06)"; c.lineWidth = px * 3;
    for (let x = x0 + .012; x < x1; x += .024) linea(c, x, y0, x, y1);                            // cuadernas
    luz(c, INS_X, -RS * .5, .07, "#F2DCC0", .22);
    unidadInercial(c, o, px);
    c.restore();
    // El borde del corte: el espesor de la placa.
    c.strokeStyle = rgba("#D6CCBE", .45); c.lineWidth = px * 2.2; redondo(c, x0, y0, x1 - x0, y1 - y0, .008); c.stroke();
    c.strokeStyle = "rgba(0,0,0,0.6)"; c.lineWidth = px * 6; redondo(c, x0 - px * 4, y0 - px * 4, x1 - x0 + px * 8, y1 - y0 + px * 8, .01); c.stroke();
    c.restore();
  }
  // La vela, con sus planos.
  {
    const b = -RS * .97, h = RS * .95;
    c.beginPath(); c.moveTo(.105, b); c.lineTo(.12, b - h * .97); c.lineTo(.205, b - h);
    c.quadraticCurveTo(.238, b - h * .98, .238, b - h * .58); c.quadraticCurveTo(.238, b - h * .08, .252, b); c.closePath();
    const gv = c.createLinearGradient(0, b - h, 0, b); gv.addColorStop(0, "#8A837A"); gv.addColorStop(.12, "#57524C"); gv.addColorStop(1, "#2B2826");
    c.fillStyle = gv; c.fill();
    c.strokeStyle = "rgba(0,0,0,0.35)"; c.lineWidth = px * 1.4; linea(c, .16, b - h * .99, .16, b);
    c.fillStyle = "#3E3A36"; c.beginPath(); c.ellipse(.236, b - h * .56, .046, RS * .075, 0, 0, 6.29); c.fill();
    c.fillStyle = "rgba(255,248,236,0.12)"; c.beginPath(); c.ellipse(.236, b - h * .58, .044, RS * .025, 0, 0, 6.29); c.fill();
    c.fillStyle = "#2E2B28"; c.fillRect(.17, b - h * 1.22, .006, h * .24);                       // mástil recogido
  }
  // Plano de popa de canto y la hélice de delante.
  c.fillStyle = "#2A2725"; c.beginPath(); c.ellipse(-.4, 0, .07, RS * .07, 0, 0, 6.29); c.fill();
  c.fillStyle = "rgba(255,248,236,0.10)"; c.beginPath(); c.ellipse(-.4, -RS * .03, .065, RS * .025, 0, 0, 6.29); c.fill();
  c.fillStyle = "#4A4541"; c.beginPath(); c.moveTo(-.5, -RS * .14); c.lineTo(-.517, 0); c.lineTo(-.5, RS * .14); c.closePath(); c.fill();
  helice(c, o.fase, px, true);
  // Los ojos de buey: la luz de los instrumentos de adentro.
  for (const u of OJOS) {
    const x = u - .5, y = OJO_Y;
    c.fillStyle = "#151311"; c.beginPath(); c.arc(x, y, RS * .17, 0, 6.29); c.fill();
    c.strokeStyle = rgba("#B8AFA2", .5); c.lineWidth = px * 2.2; c.beginPath(); c.arc(x, y, RS * .17, Math.PI * 1.05, Math.PI * 1.75); c.stroke();
    const vg = c.createRadialGradient(x - RS * .03, y - RS * .03, 0, x, y, OJO_R);
    vg.addColorStop(0, rgba("#FFE9CC", .95 * o.ventanas)); vg.addColorStop(.7, rgba("#E9C9A0", .7 * o.ventanas)); vg.addColorStop(1, rgba("#8A6E50", .6 * o.ventanas));
    c.fillStyle = vg; c.beginPath(); c.arc(x, y, OJO_R, 0, 6.29); c.fill();
    luz(c, x, y, RS * .9, "#F2DCC0", .16 * o.ventanas);
  }
  // El faro de proa.
  c.fillStyle = "#1A1817"; c.beginPath(); c.ellipse(.487, RS * .42, .006, RS * .16, 0, 0, 6.29); c.fill();
  if (o.faro > .01) { c.fillStyle = rgba("#FFF4E2", o.faro); c.beginPath(); c.ellipse(.489, RS * .42, .0035, RS * .12, 0, 0, 6.29); c.fill(); luz(c, .49, RS * .42, .03, "#FFF0D8", .8 * o.faro); }
  const out: LadoOut = { acel: scr(INS_X, -.015), giro: scr(INS_X, .019), ojo: scr(OJO_U - .5, OJO_Y), ojoR: OJO_R * o.L, faro: scr(.49, RS * .42), m: M };
  c.restore();
  // Lo que se ve por el ojo de buey: la consola de adentro, encogida.
  if (consola) consola(c, out.ojo.x, out.ojo.y, out.ojoR);
  return out;
}

/** Acelerómetro (una masa entre dos resortes, dentro de un tubo) y giróscopo (rotor en su cardán). */
function unidadInercial(c: Ctx, o: Lado, px: number) {
  const bx = .068, bw = .104, by = -.036, bh = .072;
  // Patas al casco y caja.
  c.fillStyle = "#24211F"; c.fillRect(bx + .01, by + bh, .008, RS * .8 - by - bh); c.fillRect(bx + bw - .018, by + bh, .008, RS * .8 - by - bh);
  const gc = c.createLinearGradient(0, by, 0, by + bh); gc.addColorStop(0, "#4C4844"); gc.addColorStop(.1, "#34312E"); gc.addColorStop(1, "#191716");
  c.fillStyle = gc; redondo(c, bx, by, bw, bh, .006); c.fill();
  c.strokeStyle = rgba("#D6CCBE", .3); c.lineWidth = px * 1.5; redondo(c, bx, by, bw, bh, .006); c.stroke();
  c.fillStyle = "#0B0A09"; redondo(c, bx + .005, by + .006, bw - .01, bh - .012, .004); c.fill();
  // Acelerómetro.
  const ty = -.015, tx0 = .078, tx1 = .162, tr = .0068, mx = INS_X + o.masa, mw = .0075;
  c.fillStyle = "rgba(255,250,240,0.05)"; redondo(c, tx0, ty - tr, tx1 - tx0, tr * 2, tr); c.fill();
  c.fillStyle = "#57524C"; c.fillRect(tx0 - .002, ty - tr * 1.2, .003, tr * 2.4); c.fillRect(tx1 - .001, ty - tr * 1.2, .003, tr * 2.4);
  c.strokeStyle = rgba(CREMA, .75); c.lineWidth = px * 2;
  for (const [a, b] of [[tx0 + .001, mx - mw], [mx + mw, tx1 - .001]]) {
    c.beginPath(); const n = 10;
    for (let i = 0; i <= n * 2; i++) { const x = lerp(a, b, i / (n * 2)), y = ty + (i === 0 || i === n * 2 ? 0 : (i % 2 ? -1 : 1) * tr * .62); i ? c.lineTo(x, y) : c.moveTo(x, y); }
    c.stroke();
  }
  const gm = c.createLinearGradient(0, ty - tr, 0, ty + tr); gm.addColorStop(0, "#D9D3CA"); gm.addColorStop(.4, "#8B857D"); gm.addColorStop(1, "#3A3734");
  c.fillStyle = gm; redondo(c, mx - mw, ty - tr * .85, mw * 2, tr * 1.7, px * 4); c.fill();
  c.strokeStyle = rgba(CREMA, .3); c.lineWidth = px; linea(c, tx0, ty - tr, tx1, ty - tr); linea(c, tx0, ty + tr, tx1, ty + tr);
  // Flecha AGUA de la aceleración: cuánto y hacia dónde.
  if (Math.abs(o.flecha) > .0015) {
    const y = ty - tr * 2.3, x0 = INS_X - .002, x1 = INS_X + o.flecha;
    c.strokeStyle = AGUA; c.fillStyle = AGUA; c.lineWidth = px * 5; c.lineCap = "round"; linea(c, x0, y, x1, y);
    const s = Math.sign(o.flecha); c.beginPath(); c.moveTo(x1 + s * .006, y); c.lineTo(x1 - s * .002, y - .0045); c.lineTo(x1 - s * .002, y + .0045); c.closePath(); c.fill();
  }
  // Giróscopo: el cardán se inclina con el casco; el rotor, que gira rápido, se queda horizontal.
  const gx = INS_X, gy = .019;
  c.strokeStyle = "#7A746C"; c.lineWidth = px * 4; c.beginPath(); c.ellipse(gx, gy, .021, .0135, 0, 0, 6.29); c.stroke();
  c.strokeStyle = rgba("#E6DED2", .35); c.lineWidth = px * 1.5; c.beginPath(); c.ellipse(gx, gy, .021, .0135, 0, Math.PI * 1.05, Math.PI * 1.7); c.stroke();
  c.save(); c.translate(gx, gy); c.rotate(o.pitch);
  c.strokeStyle = "#8F897F"; c.lineWidth = px * 2.5; linea(c, 0, -.0125, 0, .0125);
  const gr = c.createLinearGradient(0, -.004, 0, .004); gr.addColorStop(0, "#CFC8BE"); gr.addColorStop(1, "#4A4642");
  c.fillStyle = gr; c.beginPath(); c.ellipse(0, 0, .0165, .0042, 0, 0, 6.29); c.fill();
  for (let i = 0; i < 6; i++) { const f = o.t * 19 + i * 1.047, z = Math.sin(f); if (z < 0) continue; c.fillStyle = rgba("#FFFFFF", .25 + .5 * z); c.beginPath(); c.arc(.015 * Math.cos(f), .0022 * z, px * 3, 0, 6.29); c.fill(); }
  c.restore();
  // Arco AGUA: cuánto giró el casco alrededor del rotor.
  if (o.giro > .002) {
    c.strokeStyle = AGUA; c.fillStyle = AGUA; c.lineWidth = px * 4; c.lineCap = "round";
    const r = .027, a0 = Math.PI * .08, a1 = a0 - o.giro * 6;
    c.beginPath(); c.arc(gx, gy, r, a0, a1, true); c.stroke();
    const ax = gx + Math.cos(a1) * r, ay = gy + Math.sin(a1) * r, tx = Math.sin(a1), ty2 = -Math.cos(a1);
    c.beginPath(); c.moveTo(ax + tx * .006, ay + ty2 * .006); c.lineTo(ax - ty2 * .004, ay + tx * .004); c.lineTo(ax + ty2 * .004, ay - tx * .004); c.closePath(); c.fill();
  }
}

// =====================================================================================================================
// MUNDO 1: el océano de lado. Mundo en metros: x a lo largo del viaje, y = profundidad. El submarino (80 m) a 300 m.
// =====================================================================================================================
const LSUB = 80, PROF = 300, K0 = 11.25;
type Cam1 = { X: number; Y: number; k: number; ax: number; ay: number };
function cam1(t: number, s: number): Cam1 {
  const mez = (a: Cam1, b: Cam1, k: number): Cam1 => ({ X: lerp(a.X, b.X, k), Y: lerp(a.Y, b.Y, k), k: a.k * (b.k / a.k) ** k, ax: lerp(a.ax, b.ax, k), ay: lerp(a.ay, b.ay, k) });
  const c0 = claves(t, [
    { t: 0, d: 1, v: { X: 30, Y: PROF, k: K0 * 1.7, ax: 380, ay: 820 } },
    { t: .15, d: 2.6, v: { X: 1, Y: PROF, k: K0, ax: 540, ay: 820 } },
    { t: q.sinVer + .85, d: .85, v: { X: 0, Y: 153, k: 2.87, ax: 540, ay: 960 } },
    { t: q.aguaE - .15, d: 1.0, v: { X: 1, Y: PROF, k: K0, ax: 540, ay: 820 } },
    { t: q.estaE - .5, d: 1.0, v: { X: 1, Y: PROF, k: K0 * 1.3, ax: 540, ay: 820 } },                  // la mira lo encuentra
    { t: q.no - .3, d: 1.1, v: { X: 27, Y: PROF - 1, k: K0 * 2.6, ax: 540, ay: 800 } },                // «No mira»: las ventanas de proa
    { t: q.suma1 - .1, d: 1.3, v: { X: (INS_X + .02) * LSUB, Y: PROF + .5, k: K0 * 3, ax: 540, ay: 800 } }, // «Suma»: a lo largo del casco
    { t: q.sens - .3, d: 1.05, v: { X: (INS_X + .003) * LSUB, Y: PROF + .4, k: K0 * 4.7, ax: 540, ay: 800 } },
    { t: q.con - .15, d: 1.0, v: { X: (INS_X + .03) * LSUB, Y: PROF + 1.5, k: K0 * 3.2, ax: 540, ay: 760 } },
    { t: q.rapido - .2, d: .9, v: { X: (OJO_U - .5) * LSUB, Y: PROF + OJO_Y * LSUB, k: K0 * 3.4, ax: 540, ay: 900 } },
  ], mez);
  // Al principio la cámara está quieta en el agua y el casco le pasa enfrente; luego lo alcanza.
  c0.X -= s * (1 - sm(t, 0, 2.2));
  // La zambullida por el ojo de buey: escala exponencial hasta que el vidrio cubre la pantalla.
  const kD = ease.inCubic(prog(t, q.instE - .75, W12));
  if (kD > 0) { const R = OJO_R * LSUB; return { ...c0, k: c0.k * ((1150 / R) / c0.k) ** kD, ax: lerp(c0.ax, 540, kD), ay: lerp(c0.ay, 960, kD) }; }
  return c0;
}
function mundo1(c: Ctx, t: number, m: Mundo) {
  const s = s1De(m, t), cam = cam1(t, s), k = cam.k;
  const subX = s, subY = PROF + Math.sin(t * .7) * .35;                 // el casco sube y baja apenas
  const CX = subX + cam.X, CY = cam.Y + (subY - PROF);
  const W = (x: number, y: number) => ({ x: cam.ax + (x - CX) * k, y: cam.ay + (y - CY) * k });
  const lam = 1 - .55 * sm(t, q.sinVer + .1, q.nadaE);
  fondo(c, t, { gx: -CX * k * .5, gy: -CY * k * .5, gs: clamp(k / K0, .5, 2.5), lampara: .5 * lam + .1, rejilla: .35 * (1 - sm(k, 60, 200)) });
  // El agua: clara cerca de la superficie, negra a 300 m. Arriba de la superficie, la noche.
  const yS = W(0, 0).y;
  if (yS > -200) {
    if (yS > 0) { c.fillStyle = "rgba(5,5,5,0.8)"; c.fillRect(0, 0, 1080, Math.min(1920, yS)); }
    const g = c.createLinearGradient(0, yS, 0, yS + 320 * k);
    g.addColorStop(0, rgba("#D8CCB8", .17)); g.addColorStop(.1, rgba("#9A8E7C", .08)); g.addColorStop(.4, "rgba(0,0,0,0.2)"); g.addColorStop(1, "rgba(0,0,0,0.5)");
    c.fillStyle = g; c.fillRect(0, Math.max(0, yS), 1080, 1920);
    // Rayos de luz que bajan de la superficie y se pierden.
    for (let i = 0; i < 6; i++) {
      const x0 = mod(i * 230 + t * 14 - CX * k * .3, 1400) - 160, sway = Math.sin(t * .4 + i) * 40;
      const gr = c.createLinearGradient(0, yS, 0, yS + 120 * k);
      gr.addColorStop(0, rgba("#F2E6D2", .07)); gr.addColorStop(1, rgba("#F2E6D2", 0));
      c.fillStyle = gr; c.beginPath(); c.moveTo(x0, yS); c.lineTo(x0 + 60, yS); c.lineTo(x0 + 160 + sway, yS + 120 * k); c.lineTo(x0 + 40 + sway, yS + 120 * k); c.closePath(); c.fill();
    }
    // La superficie, vista desde abajo.
    c.save(); c.strokeStyle = rgba(CREMA, .55); c.lineWidth = 2.5; c.beginPath();
    for (let x = -10; x <= 1090; x += 12) { const y = yS + 5 * Math.sin(x / 61 + t * 2.1) + 2.5 * Math.sin(x / 23 - t * 3.3); x < 0 ? c.moveTo(x, y) : c.lineTo(x, y); }
    c.stroke(); c.restore();
    luz(c, 540, yS, 700, "#E8DCC8", .07);
  }
  // El GPS: ondas que bajan del cielo y se apagan a los pocos metros de agua.
  const aG = ventana(t, q.gps - .15, q.aguaE - .3, .3, .5);
  if (aG > .01 && yS > -50) {
    c.save(); c.beginPath(); c.rect(0, 0, 1080, yS + 70); c.clip();
    for (let i = 0; i < 5; i++) {
      const yL = yS - 250 + mod((t - q.gps) * 330 + i * 78, 390), R = 1600;
      const aI = aG * (yL < yS ? .75 : Math.exp(-(yL - yS) / 20)) * smooth(prog(yL, yS - 250, yS - 190));
      if (aI < .01) continue;
      c.strokeStyle = rgba(CREMA, aI); c.lineWidth = 3; c.setLineDash([14, 10]);
      c.beginPath(); c.arc(700, yL - R, R, Math.PI / 2 - .32, Math.PI / 2 + .32); c.stroke();
    }
    c.setLineDash([]); c.restore();
    for (let i = 0; i < 26; i++) {                                     // donde chocan con el agua, se deshacen
      const x = 700 + (i - 13) * 34 + Math.sin(i * 7.3) * 10, f = mod((t - q.gps) * 3.3 + i * .37, 1);
      c.fillStyle = rgba(CREMA, aG * .5 * (1 - f) * smooth(prog(t, q.gps + .35, q.gps + .6))); c.beginPath(); c.arc(x, yS + 4 + f * 30, 2.2, 0, 6.29); c.fill();
    }
    c.save(); c.globalAlpha = aG; c.font = mono(46); c.fillStyle = rgba(CREMA, .85); c.textAlign = "left"; c.fillText("GPS", 610, yS - 262);
    c.font = mono(32); c.fillStyle = rgba(CREMA, .6 * smooth(prog(t, q.gps + .45, q.gps + .8))); c.fillText("no atraviesa el agua", 400, yS + 92); c.restore();
  }
  // La regla de profundidad, que baja de la superficie hasta el casco.
  const aR = ventana(t, q.cientos - .1, q.saber + .1, .25, .45);
  if (aR > .01 && yS > -50) {
    const yF = W(0, PROF).y, pr = ease.outCubic(prog(t, q.cientos - .1, q.aguaE + .05)), yE = lerp(yS, yF, pr), x = 112;
    c.save(); c.globalAlpha = aR; c.strokeStyle = rgba(CREMA, .7); c.lineWidth = 3; linea(c, x, yS, x, yE);
    for (let d = 0; d <= PROF; d += 10) {
      const y = W(0, d).y; if (y > yE + 1) break;
      const lg = d % 100 === 0 ? 30 : d % 50 === 0 ? 20 : 10;
      c.lineWidth = d % 50 === 0 ? 3 : 2; linea(c, x, y, x + lg, y);
      if (d % 100 === 0 && d > 0) { c.font = mono(d === PROF ? 46 : 34); c.fillStyle = rgba(CREMA, d === PROF ? .95 : .7); c.textAlign = "left"; c.textBaseline = "middle"; c.fillText(`${d} m`, x + 44, y); }
    }
    c.restore();
  }
  // Nieve marina, anclada al agua: corre hacia atrás a la velocidad del submarino.
  const conoA = sm(t, -.5, .1) * (1 - sm(t, q.sinVer + .15, q.sinVer + .35));
  const faroP = W(subX + .49 * LSUB, subY + RS * .42 * LSUB);
  for (const [x0, y0, tam, br, vy, f] of m.nieve) {
    const dx = mod(x0 - CX + 110, 220) - 110, dy = mod(y0 + t * vy - CY + 210, 420) - 210;
    const x = cam.ax + dx * k, y = cam.ay + dy * k;
    if (x < -10 || x > 1090 || y < -10 || y > 1930) continue;
    let a = br * (.55 + .45 * Math.sin(t * 1.3 + f)) * .5;
    // En el cono del faro, la nieve brilla.
    const ex = x - faroP.x, ey = y - faroP.y;
    if (conoA > .01 && ex > 0 && Math.abs(ey) < ex * .36) a += conoA * .7 * (1 - clamp(ex / (LSUB * k * 1.3)));
    if (a > .01) { c.fillStyle = rgba("#F2DCC0", a); c.beginPath(); c.arc(x, y, tam * clamp(k / K0, .7, 2.2), 0, 6.29); c.fill(); }
  }
  // El cono del faro, antes de que se apague («sin ver nada»).
  if (conoA > .01) {
    const L = LSUB * k * 1.4, p = faroP, ang = cabeceo(t);
    c.save(); c.translate(p.x, p.y); c.rotate(-ang);
    for (const [w, a] of [[.36, .05], [.26, .06], [.16, .08]]) {
      const gg = c.createLinearGradient(0, 0, L, 0); gg.addColorStop(0, rgba("#FFF1DC", a * 2.2 * conoA)); gg.addColorStop(1, rgba("#FFF1DC", 0));
      c.fillStyle = gg; c.beginPath(); c.moveTo(0, -8); c.lineTo(L, -L * w); c.lineTo(L, L * w); c.lineTo(0, 8); c.closePath(); c.fill();
    }
    c.restore();
  }
  // Recorrido del corte y de la entrada al ojo de buey.
  const corte = sm(t, q.sens - .1, q.sens + .7) * (1 - sm(t, q.rapido - .1, q.rapido + .5));
  const am = a1(t);
  const consolaEnOjo = (cc: Ctx, ox: number, oy: number, r: number) => {
    const aC = sm(t, q.rapido + .1, q.instE - .3);
    if (aC <= .01) return;
    cc.save(); cc.beginPath(); cc.arc(ox, oy, r * .98, 0, 6.29); cc.clip();
    const esc = r / 1150; cc.globalAlpha = aC;
    cc.translate(ox, oy); cc.scale(esc, esc); cc.translate(-540, -960);
    consola(cc, t, m);
    cc.restore();
  };
  const sub = W(subX, subY);
  const o = subLado(c, m, {
    x: sub.x, y: sub.y, L: LSUB * k, pitch: cabeceo(t), faro: conoA, fase: s * .9, corte, ventanas: .55 + .45 * sm(t, q.no, q.suma1 + .3),
    masa: clamp(-am * .0042, -.022, .022) + Math.exp(-Math.max(0, t - q.acelera - 1)) * .0015 * Math.sin(t * 17) * sm(t, q.empujon - .3, q.empujon),
    flecha: clamp(am * .0062, -.03, .034) * sm(t, q.empujon - .4, q.empujon - .1), giro: cabeceo(t) * sm(t, q.hacia - .2, q.hacia + .2), t,
  }, consolaEnOjo);
  // Burbujas de la hélice: se quedan atrás, en el agua.
  for (let i = 0; i < 18; i++) {
    const edad = mod(t * 1.6 + i * .37, 6), bx = s1De(m, Math.max(0, t - edad)) - .51 * LSUB - edad * 2 - (i % 3) * .6;
    const by = subY + Math.sin(i * 4.1) * 2 - edad * .6;
    const p = W(bx, by), a = .3 * (1 - edad / 6);
    if (p.x > -20 && p.x < 1100) { c.strokeStyle = rgba("#F2DCC0", a); c.lineWidth = 1.5; c.beginPath(); c.arc(p.x, p.y, clamp(k * .18, 1.5, 9), 0, 6.29); c.stroke(); }
  }
  // Bokeh: motas cercanas a la cámara, fuera de foco, que pasan más rápido.
  for (const [x0, y0, r, a, v, f] of m.bokeh) {
    const x = mod(x0 - s * Math.min(k, 30) * 1.6 * v, 1400) - 160, y = y0 + Math.sin(t * .5 + f) * 30;
    luz(c, x, y, r * 2.2, "#F2DCC0", a * (1 - sm(k, 80, 200)));
  }
  // Rótulos del corte, en pantalla y fuera del casco.
  const aI = corte * ventana(t, q.sens + .5, q.rapido - .2, .3, .3);
  if (aI > .01) {
    const yb = o.m.transformPoint(new DOMPoint(INS_X, RS * 1.05)).y;
    c.save(); c.globalAlpha = aI; c.strokeStyle = rgba(CREMA, .45); c.lineWidth = 2;
    const yA = yb + 70, yG = yb + 140;
    linea(c, o.acel.x - 120, yA - 34, o.acel.x - 120, o.acel.y + 8); linea(c, o.acel.x - 120, o.acel.y + 8, o.acel.x - 80, o.acel.y + 8);
    linea(c, o.giro.x + 150, yG - 34, o.giro.x + 150, o.giro.y); linea(c, o.giro.x + 150, o.giro.y, o.giro.x + 70, o.giro.y);
    c.font = mono(36); c.fillStyle = rgba(CREMA, .85); c.textBaseline = "alphabetic";
    c.textAlign = "left"; c.fillText("acelerómetro", o.acel.x - 300, yA);
    c.textAlign = "left"; c.fillText("giróscopo", o.giro.x + 30, yG);
    c.restore();
  }
  // «Con eso calcula qué tan rápido va»: la lectura AGUA sale de sumar lo que siente el acelerómetro.
  const aV = ventana(t, q.con + .25, q.instE - .45, .3, .35);
  if (aV > .01) {
    const yb = o.m.transformPoint(new DOMPoint(INS_X, RS * 1.05)).y;
    c.save(); c.globalAlpha = aV; c.font = mono(30); c.fillStyle = rgba(CREMA, .6); c.textAlign = "center"; c.fillText("VELOCIDAD", 540, yb + 250); c.restore();
    lectura(c, u1(t).toFixed(1), "m/s", 540, yb + 350, 96, AGUA, aV);
  }
  // «y saber dónde está»: la mira BRASA, la posición calculada, y lo recorrido desde el primer cuadro.
  const aM = ventana(t, q.estaE - .35, q.sens + .15, .25, .35), aB = aM * (1 - sm(t, q.no - .15, q.no + .2));
  if (aM > .01) {
    const e = ease.outBack(prog(t, q.estaE - .35, q.estaE + .1), 1.6), R = lerp(260, 120, e) * Math.min(k / K0, 1.3);
    c.save(); c.globalAlpha = aB; c.strokeStyle = BRASA; c.lineWidth = 4; c.lineCap = "round";
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const x = sub.x + sx * R * 3.3, y = sub.y + sy * R * .95 - 30;
      linea(c, x, y, x - sx * 46, y); linea(c, x, y, x, y - sy * 46);
    }
    c.restore();
    const aN = smooth(prog(t, q.no - .2, q.no + .2)) * aM;
    c.save(); c.globalAlpha = aN; c.font = mono(30); c.fillStyle = rgba(CREMA, .6); c.textAlign = "center"; c.fillText("RECORRIDO", 540, 1190); c.restore();
    lectura(c, s.toFixed(1), "m", 540, 1290, 92, BRASA, aN);
  }
}

// =====================================================================================================================
// MUNDO 2: la consola. Pantalla con la gráfica (v en AGUA), contador mecánico de distancia (BRASA). Coordenadas 1080×1920.
// =====================================================================================================================
const GX0 = 178, GX1 = 948, GY0 = 968, GY1 = 372;                   // τ = 0…100 s, v = 0…15 m/s
const gx = (tau: number) => GX0 + (GX1 - GX0) * tau / 100, gy = (v: number) => GY0 + (GY1 - GY0) * v / 15;
const VID = { x0: 64, y0: 236, x1: 1016, y1: 1058 };
// Las particiones: [instante, N final]; cada una parte cada rebanada en dos.
const PARTES: [number, number, number][] = [
  [q.reb2 + .05, 20, .42], [q.delg2 + .05, 40, .42], [q.error + .1, 80, .42], [q.encogeE + .45, 160, .4],
  [q.inf, 320, .34], [q.infin - .05, 640, .3], [q.infin + .3, 1280, .24], [q.delg3, 2560, .22], [q.delg3 + .22, 5120, .18],
  [q.delg3 + .42, 10240, .16], [q.delg3 + .6, 20480, .14], [q.delg3 + .76, 40960, .12], [q.delg3 + .9, 81920, .12],
];
/** Estado de las rebanadas: N dibujadas, y cuánto llevan las mitades derechas de su altura nueva (k). */
function estadoReb(t: number): { N: number; k: number } {
  let N = 10, k = 1;
  for (const [ti, Nn, d] of PARTES) { if (t < ti) break; N = Nn; k = ease.inOutCubic(prog(t, ti, ti + d)); }
  return { N, k };
}
/** Altura de la rebanada j cuando hay N y las nuevas (impares) van en k. */
function altura(j: number, N: number, k: number) {
  const D = 100 / N;
  if (N === 10 || j % 2 === 0) return vel(j * D);
  return lerp(vel((j - 1) * D), vel(j * D), k);
}
const sumaDibujada = (m: Mundo, N: number, k: number) => (N === 10 ? m.SUMA[10] : lerp(m.SUMA[N / 2], m.SUMA[N], k));

// ---------- la ∫: una S que se estira. Espina por puntos de control; grosor de trazo de pluma ----------
const ESP_S = [[.40, -.38], [.22, -.55], [-.12, -.52], [-.30, -.28], [0, 0], [.30, .28], [.12, .52], [-.22, .55], [-.40, .38]];
const ESP_I = [[.42, -.86], [.30, -.99], [.14, -.96], [.06, -.60], [0, 0], [-.06, .60], [-.14, .96], [-.30, .99], [-.42, .86]];
function espina(ke: number) {
  const P = ESP_S.map((p, i) => ({ x: lerp(p[0], ESP_I[i][0] - .2 * ESP_I[i][1], ke), y: lerp(p[1], ESP_I[i][1], ke) }));
  const pts: Pt[] = [], ext = [P[0], ...P, P[P.length - 1]];
  for (let i = 1; i < ext.length - 2; i++) {
    const p0 = ext[i - 1], p1 = ext[i], p2 = ext[i + 1], p3 = ext[i + 2];
    for (let s = 0; s < 24; s++) {
      const u = s / 24, u2 = u * u, u3 = u2 * u;
      pts.push({ x: .5 * (2 * p1.x + (-p0.x + p2.x) * u + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * u2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * u3),
        y: .5 * (2 * p1.y + (-p0.y + p2.y) * u + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * u2 + (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * u3) });
    }
  }
  pts.push(P[P.length - 1]);
  const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
  return { pts, L, total: L[L.length - 1] };
}
function enEspina(e: ReturnType<typeof espina>, u: number) {
  const d = clamp(u) * e.total; let i = 1; while (i < e.L.length - 1 && e.L[i] < d) i++;
  const f = (d - e.L[i - 1]) / Math.max(1e-9, e.L[i] - e.L[i - 1]), a = e.pts[i - 1], b = e.pts[i];
  return { x: lerp(a.x, b.x, f), y: lerp(a.y, b.y, f), ang: Math.atan2(b.y - a.y, b.x - a.x) };
}
const grosor = (u: number, ke: number) => (.05 + .14 * Math.sin(Math.PI * clamp(u)) ** 1.1) * lerp(1.2, 1, ke);
/** Una ∫ hecha de M tiras (rebanadas), centrada en (x, y), de alto 2H. `hasta`: qué parte de la pluma ya pasó (0-1). */
function integralTiras(c: Ctx, x: number, y: number, H: number, M: number, alfa: number, color = BRASA, hasta = 1, temblor = 0, t = 0) {
  if (alfa <= .01) return;
  const e = espina(1), paso = e.total / M;
  c.save(); c.globalAlpha = alfa; c.fillStyle = color;
  for (let i = 0; i < M; i++) {
    const u = (i + .5) / M; if (u > hasta) break;
    const p = enEspina(e, u), v = temblor ? vibra(i + 3, t, temblor) : { x: 0, y: 0 };
    let rot = p.ang; rot = mod(rot + Math.PI / 2, Math.PI) - Math.PI / 2;
    c.save(); c.translate(x + p.x * H + v.x, y + p.y * H + v.y); c.rotate(rot);
    c.fillRect(-paso * H * .5, -grosor(u, 1) * H * .5, paso * H * .9, grosor(u, 1) * H);
    c.restore();
  }
  c.restore();
}

// ---------- cámara de la consola ----------
type CamC = { z: number; x: number; y: number };                    // (x, y): el punto de la consola que cae al centro
function camConsola(t: number): CamC {
  const P = (z: number, x: number, y: number): CamC => ({ z, x, y });
  // Cada movimiento sigue a lo que la voz nombra; arrancan antes de que acabe el anterior para que la cámara no se pare.
  const c0 = claves(t, [
    { t: 0, d: 1, v: P(1, 540, 960) },
    { t: q.pero1 + .1, d: 1.6, v: P(1.5, 790, 600) },                // «qué tan rápido vas»: la pluma y su lectura
    { t: q.noes - .2, d: 1.9, v: P(1.1, 560, 1190) },               // «no es saber dónde estás»: el contador no sabe
    { t: q.si - 1.0, d: 1.9, v: P(1.12, 560, 720) },                 // «si fueras siempre igual»: la curva se aplana
    { t: q.diez - 1.5, d: 2.0, v: P(1.85, GX0 + 200, 575) },       // «diez metros por segundo»: donde empieza el barrido
    { t: q.diez + .4, d: 1.6, v: P(2.0, GX0 + 240, 565) },
    { t: q.durante - .1, d: 1.7, v: P(1, 540, 900) },                // «durante cien segundos»: la cámara sale con el barrido
    { t: q.mil, d: 1.3, v: P(1.08, 540, 1010) },                     // «mil metros»: el contador
    { t: q.graf - .15, d: 1.5, v: P(1.06, 552, 860) },               // «en una gráfica»
    { t: q.rect - .3, d: 1.2, v: P(1.1, 560, 905) },             // «un rectángulo»
    { t: q.dist - .35, d: 1.6, v: P(.98, 540, 960) },                // «la distancia es su área»
    { t: q.pero2 - .15, d: 1.6, v: P(1.15, 540, 700) },              // «no se queda quieta»
    { t: q.sube - .25, d: 1.1, v: P(1.32, gx(32), gy(11)) },         // sube
    { t: q.baja - .25, d: 1.0, v: P(1.32, gx(60), gy(8.5)) },        // baja
    { t: q.tuerce - .2, d: 1.5, v: P(1.36, gx(82), gy(10.5)) },      // se tuerce
    { t: q.asi - .45, d: 1.2, v: P(1.08, 540, 690) },                // «así que la partes»: el cuchillo
    { t: q.delgE - .3, d: 1.2, v: P(1.6, gx(30), gy(10)) },          // «rebanadas delgadas»
    { t: q.cada + .1, d: 1.0, v: P(2.1, gx(35), gy(11.2)) },         // «cada rebanada es casi un rectángulo»
    { t: q.rect2E - .75, d: .9, v: P(1, 540, 960) },                 // «sumas sus áreas»: la gráfica y el contador
    { t: q.reb2 + .2, d: 1.5, v: P(1.12, 560, 985) },               // «rebanadas más delgadas» (las lecturas siguen a la vista)
    { t: q.error - .25, d: 1.5, v: P(1.14, 580, 1000) },             // «el error se encoge»
    { t: q.encogeE + .05, d: 1.5, v: P(1, 540, 930) },
    { t: q.inf - .15, d: 1.9, v: P(1.12, 560, 1000) },               // «infinitas, infinitamente delgadas»
    { t: q.exacta - .7, d: 1.3, v: P(1.08, 540, 1040) },             // «la distancia exacta»: el contador
    { t: q.esa - .2, d: 1.8, v: P(1.08, 540, 910) },                 // «esa suma se llama integral»
    { t: q.ese - .45, d: 1.5, v: P(1.1, 552, 920) },                 // las rebanadas vuelan
    { t: q.pizarron - .2, d: 1.4, v: P(1.35, 540, 900) },            // la ∫ de cerca, como en el pizarrón
    { t: q.una - .95, d: 1.15, v: P(1, 540, 960) },                    // «una ese de suma»
    { t: q.una + .3, d: 1.9, v: P(1.08, 560, 990) },                 // la palabra se escribe
    { t: q.int2 - .1, d: 1.1, v: P(1.1, 555, 1000) },               // el contador vuelve a cero
    { t: q.que - .15, d: 1.2, v: P(1, 560, 905) },                 // el barrido
    { t: q.totalE + .1, d: .9, v: P(1.06, 540, 960) },
  ], (a, b, k) => ({ z: a.z * (b.z / a.z) ** k, x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) }), true);
  // En el segundo barrido la cámara acompaña a la pluma.
  const kp = ventana(t, q.que + .2, q.totalE, .5, .5);
  return { ...c0, x: c0.x + kp * (gx(tauBarrido2(t)) - GX0) * .12 };   // arranca en 0: el contador nunca se sale
}

/** El contador mecánico: tambores que ruedan como el odómetro de un coche. valor en metros, o null (no se sabe). */
function odometro(c: Ctx, t: number, cx: number, cy: number, valor: number | null, brillo: number) {
  const W = 760, H = 230, x0 = cx - W / 2, y0 = cy - H / 2;
  const gp = c.createLinearGradient(0, y0, 0, y0 + H); gp.addColorStop(0, "#3C3936"); gp.addColorStop(.08, "#2A2725"); gp.addColorStop(1, "#141211");
  c.fillStyle = gp; redondo(c, x0, y0, W, H, 30); c.fill();
  c.strokeStyle = rgba("#D6CCBE", .22); c.lineWidth = 2; redondo(c, x0, y0, W, H, 30); c.stroke();
  for (const [sx, sy] of [[x0 + 26, y0 + 26], [x0 + W - 26, y0 + 26], [x0 + 26, y0 + H - 26], [x0 + W - 26, y0 + H - 26]]) {
    const g = c.createRadialGradient(sx - 3, sy - 3, 1, sx, sy, 9); g.addColorStop(0, "#9A938A"); g.addColorStop(1, "#2A2725");
    c.fillStyle = g; c.beginPath(); c.arc(sx, sy, 9, 0, 6.29); c.fill(); c.strokeStyle = "rgba(0,0,0,0.6)"; c.lineWidth = 2; linea(c, sx - 6, sy - 3, sx + 6, sy + 3);
  }
  c.font = mono(28); c.fillStyle = rgba(CREMA, .55); c.textAlign = "left"; c.textBaseline = "alphabetic"; c.fillText("DISTANCIA", x0 + 64, y0 + 46);
  // Tambores: 4 enteros, punto, 1 decimal.
  const cw = 88, ch = 136, gap = 10, dot = 34, total = cw * 5 + gap * 3 + dot + gap, xa = cx - total / 2 - 30, ya = y0 + 66;
  if (brillo > .01) luz(c, cx, ya + ch / 2, 420, BRASA, .22 * brillo);
  const P: number[] = [];                                            // posición continua de cada tambor (0-10)
  if (valor !== null) {
    // En décimas, redondeado: el tambor descansa en la décima más cercana y rueda solo al cruzar la mitad (un retén).
    const x = Math.max(0, valor) * 10, n = Math.floor(x + .5), Vt = n + smooth((x - n - .3) / .2);
    P[0] = mod(Vt, 10);
    for (let k = 1; k <= 4; k++) { const base = mod(Math.floor(Vt / 10 ** k), 10); P[k] = base + Math.max(0, P[k - 1] - 9); }
  }
  const celdas: [number, number][] = [[xa, 4], [xa + (cw + gap), 3], [xa + 2 * (cw + gap), 2], [xa + 3 * (cw + gap), 1], [xa + 4 * (cw + gap) + dot, 0]];
  for (const [x, k] of celdas) {
    const gd = c.createLinearGradient(0, ya, 0, ya + ch); gd.addColorStop(0, "#050505"); gd.addColorStop(.25, "#1A1817"); gd.addColorStop(.5, "#221F1D"); gd.addColorStop(.75, "#1A1817"); gd.addColorStop(1, "#050505");
    c.fillStyle = gd; c.fillRect(x, ya, cw, ch);
    c.save(); c.beginPath(); c.rect(x, ya, cw, ch); c.clip();
    c.font = mono(104); c.textAlign = "center"; c.textBaseline = "middle";
    if (valor === null) { c.fillStyle = rgba(CREMA, .3); c.fillText("–", x + cw / 2, ya + ch / 2); }
    else {
      const p = P[k], d0 = Math.floor(p), f = p - d0;
      for (const [d, dy] of [[d0, -f], [d0 + 1, 1 - f]]) { c.fillStyle = k === 0 ? rgba(BRASA, .8) : BRASA; c.fillText(String(mod(d, 10)), x + cw / 2, ya + ch / 2 + dy * ch * .78 + 4); }
    }
    c.restore();
    const gs = c.createLinearGradient(0, ya, 0, ya + ch); gs.addColorStop(0, "rgba(0,0,0,0.7)"); gs.addColorStop(.3, "rgba(0,0,0,0)"); gs.addColorStop(.7, "rgba(0,0,0,0)"); gs.addColorStop(1, "rgba(0,0,0,0.7)");
    c.fillStyle = gs; c.fillRect(x, ya, cw, ch);
  }
  c.fillStyle = rgba(BRASA, valor === null ? .25 : .9); c.beginPath(); c.arc(xa + 4 * (cw + gap) + dot / 2 - gap / 2, ya + ch - 22, 7, 0, 6.29); c.fill();
  c.font = mono(52); c.fillStyle = rgba(CREMA, .6); c.textAlign = "left"; c.textBaseline = "alphabetic";
  if (valor === null) { const a = .45 + .45 * Math.sin(t * 5.5); c.fillStyle = rgba(BRASA, a); c.font = serif(96, true); c.fillText("?", xa + total + 18, ya + ch - 26); }
  else c.fillText("m", xa + total + 22, ya + ch - 34);
}

/** Lo que el contador lee en cada cuadro: siempre lo que está dibujado en la pantalla. */
function valorOdo(t: number, m: Mundo): { v: number | null; brillo: number } {
  if (t < B1a) return { v: null, brillo: 0 };
  if (t < q.pero2 + .1) return { v: 10 * tauBarrido1(t), brillo: Math.exp(-Math.max(0, t - q.mil) * 2.2) * sm(t, q.mil - .1, q.mil) };
  if (t < q.sumas - .02) return { v: null, brillo: 0 };
  if (t < PARTES[0][0]) {
    const { suma } = encendido(t, m); return { v: suma, brillo: 0 };
  }
  if (t < q.exacta) { const { N, k } = estadoReb(t); return { v: sumaDibujada(m, N, k), brillo: 0 }; }
  if (t < q.int2 + .1) return { v: m.EXACTA, brillo: sm(t, q.exacta, q.exacta + .3) * (1 - sm(t, q.exactaE + .3, q.esa + .2)) + .6 * ventana(t, q.integral, q.integralE + .2, .2, .4) };
  if (t < q.que - .05) return { v: lerp(m.EXACTA, 0, io(t, q.int2 + .1, q.que - .1)), brillo: 0 };
  return { v: cumDe(m, tauBarrido2(t)), brillo: sm(t, q.totalE - .25, q.totalE) };
}
const B1a = q.diez + .3, B1b = q.durante - .05, B1c = q.mil + .02;
function tauBarrido1(t: number) {
  if (t < B1b) return Math.max(0, t - B1a);                        // un segundo de gráfica por segundo: diez metros cada uno
  const tb = B1b - B1a; return tb + (100 - tb) * prog(t, B1b, B1c) ** 1.6;
}
const tauBarrido2 = (t: number) => 100 * lerp(prog(t, q.que - .05, q.totalE - .1), io(t, q.que - .05, q.totalE - .1), .35);
/** «Sumas sus áreas»: las diez rebanadas se encienden de izquierda a derecha, de abajo arriba; el contador suma lo encendido. */
function encendido(t: number, m: Mundo) {
  const t0 = q.sumas + .02, d = (q.sumasE + .3 - t0) / 10;
  let suma = 0; const f: number[] = [];
  for (let i = 0; i < 10; i++) { const x = clamp((t - t0 - i * d) / d); f.push(x); suma += vel(i * 10) * 10 * x; }
  return { suma, f };
}

/** La curva que se ve en la pantalla en cada momento. */
function curva(t: number, tau: number) {
  if (t < q.si + .9) {
    const vivo = u1(t - 12 + tau * .12), kf = io(t, q.si - .05, q.si + .85);
    return lerp(vivo, 10, kf);
  }
  const ks = io(t, q.sube - .15, q.sube + .5), kb = io(t, q.baja - .15, q.baja + .5), kt = io(t, q.tuerce - .1, q.tuerce + .6);
  const tiembla = sm(t, q.quieta - .3, q.quieta + .2) * (1 - ks) * (.35 * Math.sin(tau / 4.1 + t * 7.3) + .22 * Math.sin(tau / 1.7 - t * 11.1));
  return vel(tau, ks, kb, kt) + tiembla;
}

function consola(c: Ctx, t: number, m: Mundo) {
  const sway = Math.sin(t * 2 * Math.PI / 9.3) * 150 + Math.sin(t * .77) * 40;
  fondo(c, t, { lx: 540 + sway, ly: 300, lampara: 1.05, rejilla: .45 });
  const cam = camConsola(t), rs = respira(t, 1.3);
  // Las lecturas se leen enteras o no se ven: si el encuadre las fuera a cortar (bordes, la zona que tapa la interfaz
  // abajo de y = 1590, el riel derecho a partir de x = 976, o una frase), se apagan ANTES de tocar el límite.
  const cabe = (x0: number, y0: number, x1: number, y1: number, abajo: number, rampa = 24) => {
    const e = cam.z * rs.s, X = (x: number) => 540 + rs.x + (x - cam.x) * e, Y = (y: number) => 960 + rs.y + (y - cam.y) * e;
    return smooth(Math.min(X(x0) - 20, 976 - X(x1), Y(y0) - 110, abajo - Y(y1)) / rampa);
  };
  const piso = fraseEnPantalla(t) ? 1462 : 1590;
  const aOdo = cabe(160, 1111, 920, 1341, piso), aLec = cabe(172, 1356, 908, 1446, piso, 12);
  c.save();
  c.translate(540 + rs.x, 960 + rs.y); c.rotate(rs.r); c.scale(cam.z * rs.s, cam.z * rs.s); c.translate(-cam.x, -cam.y);
  // El marco de la pantalla: metal con tornillos; el vidrio, oscuro.
  const { x0, y0, x1, y1 } = VID;
  const gb = c.createLinearGradient(x0, y0 - 30, x1, y1 + 30); gb.addColorStop(0, "#4A4642"); gb.addColorStop(.4, "#2A2725"); gb.addColorStop(1, "#141211");
  c.fillStyle = gb; redondo(c, x0 - 30, y0 - 30, x1 - x0 + 60, y1 - y0 + 60, 48); c.fill();
  c.strokeStyle = rgba("#D6CCBE", .22); c.lineWidth = 2; redondo(c, x0 - 30, y0 - 30, x1 - x0 + 60, y1 - y0 + 60, 48); c.stroke();
  const gv = c.createRadialGradient(540, 620, 60, 540, 620, 760); gv.addColorStop(0, "#141615"); gv.addColorStop(1, "#070808");
  c.fillStyle = gv; redondo(c, x0, y0, x1 - x0, y1 - y0, 26); c.fill();
  c.save(); redondo(c, x0, y0, x1 - x0, y1 - y0, 26); c.clip();
  pantalla(c, t, m, aOdo);
  // Líneas de barrido del monitor y reflejo del vidrio.
  c.fillStyle = "rgba(0,0,0,0.16)"; for (let y = y0; y < y1; y += 4) c.fillRect(x0, y, x1 - x0, 1.5);
  const gr = c.createLinearGradient(x0, y0, x0 + 520, y0 + 640); gr.addColorStop(0, "rgba(255,250,240,0.07)"); gr.addColorStop(.6, "rgba(255,250,240,0.015)"); gr.addColorStop(1, "rgba(255,250,240,0)");
  c.fillStyle = gr; c.fillRect(x0, y0, x1 - x0, y1 - y0);
  c.restore();
  c.strokeStyle = "rgba(0,0,0,0.7)"; c.lineWidth = 6; redondo(c, x0, y0, x1 - x0, y1 - y0, 26); c.stroke();
  // El contador y las dos lecturas del panel.
  const od = valorOdo(t, m);
  if (aOdo > .01) { c.save(); c.globalAlpha = aOdo; odometro(c, t, 540, 1226, od.v, od.brillo); c.restore(); }
  const aR = ventana(t, q.sumas + .3, q.esa - .1, .3, .4) * aLec;
  if (aR > .01) {
    const { N, k } = t < PARTES[0][0] ? { N: 10, k: 1 } : estadoReb(t);
    const err = Math.abs((t < PARTES[0][0] ? encendido(t, m).suma : sumaDibujada(m, N, k)) - m.EXACTA);
    const aE = aR * (t < PARTES[0][0] ? sm(t, q.sumasE + .25, q.sumasE + .45) : 1);
    c.save(); c.globalAlpha = aR; c.font = mono(28); c.fillStyle = rgba(CREMA, .55); c.textAlign = "left"; c.fillText("REBANADAS", 172, 1378);
    c.globalAlpha = aE; c.textAlign = "right"; c.fillText("ERROR", 908, 1378); c.restore();
    lectura(c, miles(N), "", 172, 1446, 62, CREMA, aR, "left");
    lectura(c, err.toFixed(1), "m", 908, 1446, 62, CREMA, aE, "right");
  }
  c.restore();
}

/** Lo que se dibuja dentro del vidrio. */
function pantalla(c: Ctx, t: number, m: Mundo, aOdo = 1) {
  const fija = sm(t, q.si + .1, q.si + .9);
  const aGraf = 1 - .8 * ventana(t, q.ese + .2, q.int2 + .2, .3, .5);   // durante la ∫, la gráfica se aparta
  // Ejes.
  c.save(); c.globalAlpha = aGraf;
  c.strokeStyle = rgba(CREMA, .5); c.lineWidth = 3; linea(c, GX0, GY0, GX1 + 20, GY0); linea(c, GX0, GY0, GX0, GY1 - 30);
  c.font = mono(30); c.textBaseline = "middle"; c.textAlign = "right";
  for (const v of [5, 10, 15]) {
    const a10 = v === 10 ? ventana(t, q.diez - .1, q.dist, .2, .6) : 0;
    c.fillStyle = a10 > .01 ? rgba(AGUA, .55 + .45 * a10) : rgba(CREMA, .55); c.fillText(String(v), GX0 - 18, gy(v));
    c.strokeStyle = rgba(CREMA, .1); c.lineWidth = 1.5; linea(c, GX0, gy(v), GX1, gy(v));
  }
  c.textAlign = "center"; c.textBaseline = "alphabetic";
  c.globalAlpha = aGraf * fija;
  for (const tau of [0, 50, 100]) { c.fillStyle = rgba(CREMA, .55); c.fillText(String(tau), gx(tau), GY0 + 48); c.strokeStyle = rgba(CREMA, .4); c.lineWidth = 2; linea(c, gx(tau), GY0, gx(tau), GY0 + 12); }
  c.globalAlpha = aGraf;
  c.font = serif(54, true); c.fillStyle = AGUA; c.textAlign = "left"; c.fillText("v", GX0 + 16, GY1 - 8);
  c.font = mono(24); c.fillStyle = rgba(AGUA, .7); c.fillText("m/s", GX0 + 50, GY1 - 10);
  c.globalAlpha = aGraf * fija; c.font = serif(54, true); c.fillStyle = CREMA; c.textAlign = "right"; c.fillText("t", GX1 + 6, GY0 - 18);
  c.font = mono(24); c.fillStyle = rgba(CREMA, .6); c.fillText("s", GX1 + 30, GY0 - 18);
  c.restore();

  // ---- 1. Si fueras siempre igual: el rectángulo que se llena con el barrido ----
  const aRect = ventana(t, B1a - .05, q.rebanadas, .05, .15);
  if (aRect > .01) {
    const ts = tauBarrido1(t);
    const apaga = sm(t, q.pero2 - .1, q.quieta + .2);               // la velocidad deja de ser fija: el área ya no tiene cuenta fácil
    const brilla = ventana(t, q.areaE - .55, q.areaE + .15, .25, .6); // «su área»
    c.save(); c.globalAlpha = aRect;
    const g = c.createLinearGradient(0, gy(10), 0, GY0);
    g.addColorStop(0, rgba(BRASA, lerp(.7, .32, apaga) + .25 * brilla)); g.addColorStop(1, rgba(BRASA, lerp(.38, .28, apaga) + .2 * brilla));
    c.fillStyle = g; c.beginPath(); c.moveTo(GX0, GY0);
    for (let j = 0; j <= 160; j++) { const tau = ts * j / 160; c.lineTo(gx(tau), gy(curva(t, tau))); }
    c.lineTo(gx(ts), GY0); c.closePath(); c.fill();
    if (brilla > .01) { c.save(); c.globalCompositeOperation = "lighter"; luz(c, gx(50), gy(5), 460, BRASA, .2 * brilla); c.restore(); }
    if (ts < 100) {
      c.strokeStyle = rgba(CREMA, .6); c.lineWidth = 3; linea(c, gx(ts), gy(10) - 40, gx(ts), GY0); luz(c, gx(ts), gy(10), 70, "#FFE0C0", .5);
      // A tiempo real, cada segundo de gráfica son diez metros: la cuenta va junto a la pluma.
      const aP = ventana(t, B1a + .1, B1c, .2, .3) * (1 - aOdo);
      if (aP > .01) lectura(c, (10 * ts).toFixed(0), "m", gx(ts) + 14, gy(10) - 34, 40, BRASA, aP, "left");
    }
    // El perímetro, que se dibuja al decir «rectángulo» y se va cuando la velocidad deja de ser fija.
    const pr = io(t, q.rect - .15, q.rectE - .1), aPer = 1 - sm(t, q.pero2 - .2, q.pero2 + .3);
    if (pr > 0 && aPer > .01) {
      const per = 2 * (gx(100) - GX0) + 2 * (GY0 - gy(10));
      c.globalAlpha = aRect * aPer; c.strokeStyle = BRASA; c.lineWidth = 6; c.setLineDash([per * pr, per * 2]);
      c.beginPath(); c.moveTo(GX0, GY0); c.lineTo(GX0, gy(10)); c.lineTo(gx(100), gy(10)); c.lineTo(gx(100), GY0); c.closePath(); c.stroke(); c.setLineDash([]);
    }
    c.restore();
    // «La distancia es su área»: 10 × 100 = 1000, escrito adentro.
    const aL = ventana(t, q.dist + .1, q.pero2 + .1, .25, .4);
    if (aL > .01) {
      c.save(); c.globalAlpha = aL; c.font = mono(70); c.textBaseline = "alphabetic";
      const partes: [string, string][] = [["10", AGUA], [" × ", CREMA], ["100", CREMA], [" = ", CREMA], ["1000", CREMA]];
      let w = 0; for (const [s] of partes) w += c.measureText(s).width;
      let x = gx(50) - w / 2; const y = (gy(10) + GY0) / 2 + 24 + (1 - ease.outCubic(prog(t, q.dist + .1, q.dist + .5))) * 18;
      for (const [s, col] of partes) { c.fillStyle = col; c.textAlign = "left"; c.fillText(s, x, y); x += c.measureText(s).width; }
      c.restore();
    }
  }

  // ---- 2. Las rebanadas ----
  const aReb = ventana(t, q.rebanadas - .05, q.ese + .02, .15, .05);
  // Los cortes del cuchillo, uno tras otro.
  for (let i = 1; i < 10; i++) {
    const tc = q.partes + (i - 1) * .1, u = t - tc;
    if (u < 0 || u > .9) continue;
    const x = gx(i * 10), largo = ease.outCubic(clamp(u / .18)), a = 1 - clamp((u - .3) / .6);
    c.strokeStyle = rgba(CREMA, .85 * a); c.lineWidth = 3; linea(c, x, GY1 - 20, x, lerp(GY1 - 20, GY0, largo));
    luz(c, x, lerp(GY1 - 20, GY0, largo), 50, "#FFFFFF", .5 * a);
  }
  if (aReb > .01) {
    const enc = t < PARTES[0][0] ? encendido(t, m).f : null;
    const { N, k } = t < PARTES[0][0] ? { N: 10, k: 1 } : estadoReb(t);
    const aplana = io(t, q.cada - .05, q.casi + .35);             // «casi un rectángulo»: el techo curvo se vuelve plano
    const D = 100 / N, hueco = N <= 10 ? 3 : N <= 20 ? 2.4 : N <= 40 ? 1.6 : N <= 80 ? 1 : 0;
    const prendido = t < q.sumas ? 0 : 1;
    c.save(); c.globalAlpha = aReb;
    if (N <= 1280) {
      for (let j = 0; j < N; j++) {
        const a = j * D, b = a + D, xa = gx(a) + hueco / 2, xb = gx(b) - hueco / 2, h = altura(j, N, k);
        // El techo: la curva (antes de aplanar) o la altura de su borde izquierdo.
        const top = (x: number) => lerp(vel(x), h, N === 10 ? aplana : 1);
        const f = enc ? enc[j] : prendido;
        c.beginPath(); c.moveTo(xa, GY0);
        const n = N <= 10 ? 12 : 2;
        for (let s = 0; s <= n; s++) { const tau = lerp(a, b, s / n); c.lineTo(lerp(xa, xb, s / n), gy(top(tau))); }
        c.lineTo(xb, GY0); c.closePath();
        c.fillStyle = rgba(BRASA, .3 + .45 * f); c.fill();
        if (enc && f > 0 && f < 1) { c.save(); c.clip(); c.fillStyle = rgba("#FFD8BC", .55); c.fillRect(xa, lerp(GY0, gy(h), f) - 10, xb - xa, 10); c.restore(); }
        if (N <= 160) { c.strokeStyle = rgba("#FFC9A6", .55 + .3 * f); c.lineWidth = N <= 20 ? 3 : 2; linea(c, xa, gy(top(a)), xb, gy(top(b))); }
      }
      // Lo que le falta (o le sobra) a cada rebanada para ser la curva: el error, en CREMA.
      const aErr = (N === 10 ? aplana : 1) * (1 - sm(N, 640, 2560));
      if (aErr > .01) {
        c.fillStyle = rgba(CREMA, .55 * aErr);
        for (let j = 0; j < N; j++) {
          const a = j * D, b = a + D, h = altura(j, N, k), n = N <= 20 ? 14 : N <= 80 ? 5 : 2;
          c.beginPath(); c.moveTo(gx(a), gy(h));
          for (let s = 0; s <= n; s++) { const tau = lerp(a, b, s / n); c.lineTo(gx(tau), gy(vel(tau))); }
          c.lineTo(gx(b), gy(h)); c.closePath(); c.fill();
        }
      }
      // Los cortes nuevos de cada partición, que destellan.
      if (N > 10 && k < 1 && N <= 160) {
        c.strokeStyle = rgba(CREMA, .8 * (1 - k)); c.lineWidth = 2;
        for (let j = 1; j < N; j += 2) { const x = gx(j * D); linea(c, x, GY0, x, gy(altura(j, N, k)) - 16); }
      }
    } else {
      // Más de 1280 rebanadas: cada una mide menos de un píxel; se dibuja la escalera columna por columna.
      c.beginPath(); c.moveTo(GX0, GY0);
      for (let x = GX0; x <= GX1; x += 1) { const tau = (x - GX0) / (GX1 - GX0) * 100, j = Math.min(N - 1, Math.floor(tau / D)); c.lineTo(x, gy(altura(j, N, k))); }
      c.lineTo(GX1, GY0); c.closePath();
      const g = c.createLinearGradient(0, GY1, 0, GY0); g.addColorStop(0, rgba(BRASA, .82)); g.addColorStop(1, rgba(BRASA, .5));
      c.fillStyle = g; c.fill();
    }
    // La distancia exacta y el bautizo: el área entera respira.
    const late = ventana(t, q.integral - .1, q.integralE + .3, .15, .5);
    if (late > .01) { c.save(); c.globalCompositeOperation = "lighter"; luz(c, gx(50), gy(6), 520, BRASA, .16 * late); c.restore(); }
    const pe = prog(t, q.exacta + .15, q.exactaE + .75);
    if (pe > 0 && pe < 1) {
      c.save(); c.globalCompositeOperation = "lighter";
      luz(c, gx(lerp(-12, 112, ease.inOutCubic(pe))), gy(6.5), 330, "#FFD2B0", .28 * Math.sin(Math.PI * pe));
      c.restore();
    }
    c.restore();
  }

  // ---- 3. La ∫: las rebanadas vuelan, forman una S, y la S se estira ----
  const tS0 = q.ese - .1, M = 72;
  if (t > tS0 - .05) {
    const ke = io(t, q.alargada - .05, q.pizarron - .25);           // S → ∫
    const comp = io(t, q.una, q.una + .75), sale = io(t, q.int2 - .05, q.int2 + .8);
    // Dónde vive la letra: grande en medio, luego chica como inicial de «summa», luego en la esquina.
    const H0 = lerp(300, 330, ke), Hc = 128, Hs = 84;
    const cxL = lerp(lerp(540, 330, comp), 300, sale), cyL = lerp(lerp(670, 630, comp), 480, sale), HL = lerp(lerp(H0, Hc, comp), Hs, sale);
    const e = espina(ke), paso = e.total / M;
    const temb = .9 * ventana(t, q.pizarron - .2, q.una, .2, .3);
    for (let i = 0; i < M; i++) {
      const u = (i + .5) / M, p = enEspina(e, u);
      const a = i * 100 / M, b = (i + 1) * 100 / M;
      let hm = 0; for (let s = 0; s < 6; s++) hm += vel(lerp(a, b, (s + .5) / 6)) / 6;
      // De dónde sale: su rebanada en la gráfica.
      const x0 = (gx(a) + gx(b)) / 2, y0 = (gy(hm) + GY0) / 2, w0 = gx(b) - gx(a), h0 = GY0 - gy(hm);
      const kv = ease.inOutCubic(prog(t, tS0 + .3 * i / M, tS0 + .3 * i / M + .5));
      let rot = mod(p.ang + Math.PI / 2, Math.PI) - Math.PI / 2;
      const v = temb ? vibra(i + 11, t, temb * 1.6) : { x: 0, y: 0 };
      const xT = cxL + p.x * HL + v.x, yT = cyL + p.y * HL + v.y;
      const x = lerp(x0, xT, kv), y = lerp(y0, yT, kv) - Math.sin(Math.PI * kv) * 140;
      const ancho = lerp(w0 - 1.2, paso * HL * .92, kv), alto = lerp(h0, grosor(u, ke) * HL, kv);
      rot *= kv;
      c.save(); c.translate(x, y); c.rotate(rot);
      c.fillStyle = kv < 1 ? rgba(BRASA, .75 + .25 * kv) : BRASA; c.fillRect(-ancho / 2, -alto / 2, ancho, alto);
      c.restore();
    }
    luz(c, cxL, cyL, HL * 1.6, BRASA, .12 * sm(t, tS0 + .5, tS0 + 1) * (1 - sale));
    // «una ese de suma»: la ∫ es la inicial de summa.
    const aW = comp * (1 - sm(t, q.int2 - .1, q.int2 + .35));
    if (aW > .01) {
      c.save(); c.globalAlpha = aW; c.font = serif(230, true); c.fillStyle = CREMA; c.textAlign = "left"; c.textBaseline = "alphabetic";
      const letras = "umma"; let xl = cxL + HL * .42;
      for (let i = 0; i < 4; i++) {
        const kl = ease.outCubic(prog(t, q.una + .15 + i * .22, q.una + .5 + i * .22));
        c.globalAlpha = aW * kl; c.fillText(letras[i], xl, cyL + HL * .62 + (1 - kl) * 40); xl += c.measureText(letras[i]).width;
      }
      c.globalAlpha = aW * sm(t, q.sumaE - .3, q.sumaE + .1);
      c.font = mono(34); c.fillStyle = rgba(CREMA, .6); c.textAlign = "center"; c.fillText("«summa», suma en latín · Leibniz, 1675", 540, cyL + HL * .62 + 150);
      c.restore();
    }
  }

  // ---- 5. La integral convierte: el barrido llena el área bajo la curva y el contador suma lo barrido ----
  if (t > q.que - .1) {
    const ts = tauBarrido2(t);
    c.save();
    c.beginPath(); c.moveTo(GX0, GY0);
    for (let j = 0; j <= 160; j++) { const tau = ts * j / 160; c.lineTo(gx(tau), gy(vel(tau))); }
    c.lineTo(gx(ts), GY0); c.closePath();
    const g = c.createLinearGradient(0, GY1, 0, GY0); g.addColorStop(0, rgba(BRASA, .8)); g.addColorStop(1, rgba(BRASA, .45));
    c.fillStyle = g; c.fill();
    if (ts < 99.9) {
      c.strokeStyle = rgba(CREMA, .55); c.lineWidth = 3; linea(c, gx(ts), gy(vel(ts)) - 30, gx(ts), GY0);
      luz(c, gx(ts), gy(vel(ts)), 80, AGUA, .7); c.fillStyle = "#E9FFFD"; c.beginPath(); c.arc(gx(ts), gy(vel(ts)), 9, 0, 6.29); c.fill();
    }
    c.restore();
  }

  // ---- 4. La curva AGUA, la que el submarino conoce ----
  const aCurva = 1 - ventana(t, q.ese, q.int2, .3, .4);
  c.save(); c.globalAlpha = aCurva; c.lineJoin = "round"; c.lineCap = "round";
  c.beginPath(); for (let j = 0; j <= 220; j++) { const tau = j / 220 * 100, x = gx(tau), y = gy(curva(t, tau)); j ? c.lineTo(x, y) : c.moveTo(x, y); }
  c.strokeStyle = rgba(AGUA, .14); c.lineWidth = 18; c.stroke();
  c.strokeStyle = AGUA; c.lineWidth = 5; c.stroke();
  c.restore();
  // En vivo: la pluma escribe a la derecha y la lectura sigue la velocidad de verdad.
  const aVivo = 1 - sm(t, q.si - .05, q.si + .5);
  if (aVivo > .01) {
    const y = gy(curva(t, 100));
    luz(c, GX1, y, 60, AGUA, .6 * aVivo);
    c.save(); c.globalAlpha = aVivo; c.fillStyle = "#E9FFFD"; c.beginPath(); c.arc(GX1, y, 8, 0, 6.29); c.fill(); c.restore();
    lectura(c, u1(t).toFixed(1), "m/s", GX1 - 10, y - 46, 58, AGUA, aVivo, "right");
  }
  // «diez metros por segundo»: la guía horizontal.
  const a10 = ventana(t, q.diez - .1, q.durante, .2, .3);
  if (a10 > .01) { c.save(); c.globalAlpha = a10; c.strokeStyle = rgba(AGUA, .6); c.setLineDash([10, 10]); c.lineWidth = 2; linea(c, GX0, gy(10), GX1, gy(10)); c.restore(); }

}

// =====================================================================================================================
// MUNDO 3: la carta náutica, vista desde arriba. El submarino va hacia el este; la mira BRASA es dónde CREE que está.
// =====================================================================================================================
const ANC = { x: 600, y: 740 }, LS3 = 470;                         // dónde cae el submarino en pantalla, y su largo
function zoom3(t: number) {
  return claves(t, [
    { t: 0, d: 1, v: 1 },
    { t: q.tiene + 1, d: 7, v: .9 },
    { t: q.durante2 - .5, d: 3.2, v: .5 },
    { t: q.hasta - .3, d: 1.2, v: .7 },
  ], (a, b, k) => a * (b / a) ** k);
}
function subArriba(c: Ctx, x: number, y: number, L: number, psi: number, fase: number, brilloVentana: number) {
  const px = 1 / L;
  c.save(); c.translate(x, y); c.rotate(psi); c.scale(L, L);
  luz(c, 0, 0, .62, "#000000", .55);
  // Planos de popa (los horizontales) y timón.
  for (const s of [-1, 1]) {
    const g = c.createLinearGradient(0, 0, 0, s * RS * 2); g.addColorStop(0, "#3C3936"); g.addColorStop(1, "#1C1A18");
    c.fillStyle = g; c.beginPath(); c.moveTo(-.44, s * RS * perfil(.06)); c.lineTo(-.468, s * RS * 1.85); c.lineTo(-.418, s * RS * 1.85); c.lineTo(-.33, s * RS * perfil(.17)); c.closePath(); c.fill();
  }
  // Hélice vista desde arriba: las mismas siete palas.
  helice(c, fase, px, false);
  casco(c);
  const g = c.createLinearGradient(0, -RS, 0, RS);
  g.addColorStop(0, "#141312"); g.addColorStop(.28, "#3A3734"); g.addColorStop(.5, "#6E6964"); g.addColorStop(.72, "#3A3734"); g.addColorStop(1, "#141312");
  c.fillStyle = g; c.fill();
  c.save(); casco(c); c.clip();
  c.lineWidth = px * 1.2;
  for (const u of [.14, .24, .36, .5, .64, .9]) { c.strokeStyle = "rgba(0,0,0,0.4)"; linea(c, u - .5, -.1, u - .5, .1); }
  c.strokeStyle = "rgba(255,250,240,0.06)"; linea(c, -.3, -RS * .2, .36, -RS * .2);
  c.restore();
  // La vela y sus planos.
  c.fillStyle = "#2C2926"; c.beginPath(); c.ellipse(.236, 0, .012, RS * 1.25, 0, 0, 6.29); c.fill();
  const gv = c.createLinearGradient(0, -RS * .3, 0, RS * .3); gv.addColorStop(0, "#4A4642"); gv.addColorStop(.5, "#8A837A"); gv.addColorStop(1, "#4A4642");
  c.fillStyle = gv; c.beginPath(); c.moveTo(.105, -RS * .16); c.lineTo(.2, -RS * .3); c.quadraticCurveTo(.245, -RS * .28, .25, 0); c.quadraticCurveTo(.245, RS * .28, .2, RS * .3); c.lineTo(.105, RS * .16); c.closePath(); c.fill();
  helice(c, fase, px, true);
  // La cúpula: por aquí salió la cámara.
  const vg = c.createRadialGradient(.3 - RS * .05, -RS * .05, 0, .3, 0, RS * .38);
  vg.addColorStop(0, rgba("#FFE9CC", .95 * brilloVentana)); vg.addColorStop(.75, rgba("#D9B98E", .7 * brilloVentana)); vg.addColorStop(1, rgba("#6E583F", .7 * brilloVentana));
  c.fillStyle = "#121110"; c.beginPath(); c.arc(.3, 0, RS * .46, 0, 6.29); c.fill();
  c.fillStyle = vg; c.beginPath(); c.arc(.3, 0, RS * .38, 0, 6.29); c.fill();
  luz(c, .3, 0, RS * 2, "#F2DCC0", .18 * brilloVentana);
  c.restore();
}
function mira(c: Ctx, x: number, y: number, r: number, alfa: number, giro = 0) {
  if (alfa <= .01) return;
  c.save(); c.globalAlpha = alfa; c.translate(x, y); c.rotate(giro);
  c.strokeStyle = BRASA; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, r, 0, 6.29); c.stroke();
  c.lineCap = "round"; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; linea(c, Math.cos(a) * r * .55, Math.sin(a) * r * .55, Math.cos(a) * r * 1.45, Math.sin(a) * r * 1.45); }
  c.fillStyle = BRASA; c.beginPath(); c.arc(0, 0, 5, 0, 6.29); c.fill();
  c.restore();
  luz(c, x, y, r * 2.4, BRASA, .18 * alfa);
}

function mundo3(c: Ctx, t: number, m: Mundo, zx: number) {
  const Z = zoom3(t), sg = sigDe(m.sig, t), p = rutaEn(m, sg), psi = p.psi;
  const Lsub = LS3 * Z ** .55;
  const oscuro = sm(t, q.oscuridad - .1, q.oscE + .2);
  const S = (x: number, y: number) => ({ x: ANC.x + (x - p.x) * Z, y: ANC.y + (y - p.y) * Z });
  // La cúpula: el punto alrededor del que se aleja la cámara al salir de la consola.
  const Pw = { x: ANC.x + Math.cos(psi) * .3 * Lsub, y: ANC.y + Math.sin(psi) * .3 * Lsub };
  const wz = zx > 1 ? clamp(Math.log(zx) / Math.log(1150 / (RS * .38 * Lsub))) : 0;
  const Cx = lerp(Pw.x, 540, wz), Cy = lerp(Pw.y, 960, wz);
  fondo(c, t, { gx: -p.x * Z * zx, gy: -p.y * Z * zx, gs: clamp(Z * zx, .45, 3), lampara: lerp(.95, .3, oscuro), rejilla: lerp(.9, .4, oscuro), ly: 560 });
  c.save();
  c.translate(Cx, Cy); c.scale(zx, zx); c.translate(-Pw.x, -Pw.y);
  // El fondo marino de la carta, anclado a ella: lo que el submarino cruza sin verlo.
  {
    c.save(); c.translate(ANC.x - p.x * Z, ANC.y - p.y * Z); c.scale(Z, Z);
    const pat = c.createPattern(m.carta, "repeat")!; c.globalAlpha = lerp(1, .45, oscuro); c.fillStyle = pat;
    c.fillRect(p.x - ANC.x / Z - 40, p.y - ANC.y / Z - 40, 1080 / Z + 80, 1920 / Z + 80);
    c.restore();
  }
  // La estela de pedacitos: cada uno es lo recorrido en un rato, puesto detrás del otro.
  const PERIODO = 30, TRAMO = 23, popa = sg - .5 * Lsub / Z;
  const j0 = Math.max(0, Math.floor((sg - 1800 / Z) / PERIODO)), j1 = Math.floor(popa / PERIODO);
  c.lineCap = "round";
  for (let j = j0; j <= j1; j++) {
    const a = j * PERIODO, b = Math.min(a + TRAMO, popa); if (b <= a) continue;
    const pa = rutaEn(m, a), pb = rutaEn(m, b), A = S(pa.x, pa.y), B = S(pb.x, pb.y);
    const edad = (popa - a) / Math.max(1, V3(t) * .45);
    const nuevo = Math.exp(-edad * 2) * (.4 + .6 * ventana(t, q.juntar - .2, q.pedE + .3, .2, .4));
    c.strokeStyle = rgba(BRASA, .78 + .2 * nuevo); c.lineWidth = Math.max(3, 8 * Z) * (1 + 1.2 * nuevo);
    linea(c, A.x, A.y, B.x, B.y);
    if (nuevo > .05) luz(c, B.x, B.y, 50, BRASA, .4 * nuevo);
  }
  // Balizas en el fondo, de posición conocida.
  for (const f of m.fijos) {
    const B = S(f.bx, f.by), a = sm(t, f.F - 1.6, f.F - 1) * (1 - .5 * sm(t, f.F + .5, f.F + 1.5));
    if (a < .01 || B.x < -60 || B.x > 1140) continue;
    const dest = Math.exp(-Math.max(0, t - (f.F - .38)) * 4) * (t > f.F - .38 ? 1 : 0);
    luz(c, B.x, B.y, 60 + 60 * dest, "#F2DCC0", (.25 + .6 * dest) * a);
    c.save(); c.globalAlpha = a; c.fillStyle = rgba(CREMA, .85); c.translate(B.x, B.y); c.rotate(Math.PI / 4); c.fillRect(-10, -10, 20, 20); c.restore();
    c.save(); c.globalAlpha = a * .5; c.strokeStyle = rgba(CREMA, .5); c.lineWidth = 2; c.beginPath(); c.arc(B.x, B.y, 26, 0, 6.29); c.stroke(); c.restore();
  }
  // El ping: sale del submarino, llega a la baliza, la baliza contesta.
  for (const f of m.fijos) {
    const B = S(f.bx, f.by), d = Math.hypot(B.x - ANC.x, B.y - ANC.y);
    const u1_ = (t - (f.F - .74)) / .36, u2 = (t - (f.F - .38)) / .36;
    for (const [u, ox, oy] of [[u1_, ANC.x, ANC.y], [u2, B.x, B.y]] as const) {
      if (u < 0 || u > 1.25) continue;
      c.save(); c.strokeStyle = rgba(CREMA, .75 * (1 - clamp((u - .8) / .45))); c.lineWidth = 3;
      for (const r0 of [0, -.08, -.16]) { const r = (u + r0) * d; if (r > 2) { c.beginPath(); c.arc(ox, oy, r, 0, 6.29); c.stroke(); } }
      c.restore();
    }
  }
  // La posición calculada y su incertidumbre: entre corrección y corrección, el error de los sensores se suma dos veces
  // (aceleración → velocidad → posición), así que crece con el cuadrado del tiempo.
  const aDeriva = sm(t, q.tiene + .1, q.tiene + .6);
  let off = { x: 0, y: 0 }, ea = 18, eb = 18;
  for (let k = 0; k < m.fijos.length; k++) {
    const f = m.fijos[k], ini = f.F - f.D;
    if (t < ini) break;
    // Crece con el cuadrado del tiempo desde la última corrección; lo que quedaba del ciclo anterior se va con un resorte.
    const g = t <= f.F ? ((t - ini) / f.D) ** 2 : 1 - resorte(t - f.F, 1.5, .5);
    if (t > f.F + 2.5) continue;
    ea += f.Am * Math.max(0, g); eb += .58 * f.Am * Math.max(0, g);
    off.x += Math.cos(f.dir) * .55 * f.Am * g; off.y += Math.sin(f.dir) * .55 * f.Am * g;
  }
  const subP = { x: ANC.x, y: ANC.y };
  subArriba(c, subP.x, subP.y, Lsub, psi, sg * .05, 1);
  const mx = subP.x + off.x, my = subP.y + off.y;
  if (aDeriva > .01) {
    c.save(); c.globalAlpha = aDeriva; c.translate(mx, my); c.rotate(psi);
    c.fillStyle = rgba(CREMA, .05); c.beginPath(); c.ellipse(0, 0, ea, eb, 0, 0, 6.29); c.fill();
    c.strokeStyle = rgba(CREMA, .6); c.lineWidth = 3; c.setLineDash([12, 9]); c.beginPath(); c.ellipse(0, 0, ea, eb, 0, 0, 6.29); c.stroke(); c.setLineDash([]);
    c.restore();
  }
  mira(c, mx, my, 26, sm(t, q.tiene, q.tiene + .5));
  // «hasta saber dónde está»: las cuatro esquinas se cierran sobre el submarino.
  const aF = sm(t, q.esta2 - .25, q.esta2 + .05);
  if (aF > .01) {
    const e = ease.outBack(prog(t, q.esta2 - .25, q.esta2 + .3), 1.6), R = lerp(300, 1, e);
    c.save(); c.globalAlpha = aF; c.strokeStyle = BRASA; c.lineWidth = 5; c.lineCap = "round";
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const x = subP.x + sx * (Lsub * .58 + R), y = subP.y + sy * (Lsub * .2 + R * .4);
      linea(c, x, y, x - sx * 44, y); linea(c, x, y, x, y - sy * 44);
    }
    c.restore();
  }
  c.restore();
  // Mientras sale de la consola, la consola se ve por la cúpula.
  if (zx > 1.01) {
    const r = RS * .38 * Lsub * zx;
    c.save(); c.beginPath(); c.arc(Cx, Cy, r * .98, 0, 6.29); c.clip();
    const esc = r / 1150; c.translate(Cx, Cy); c.scale(esc, esc); c.translate(-540, -960);
    consola(c, t, m); c.restore();
  }
}

// =====================================================================================================================
// EL CUADRO
// =====================================================================================================================
// ---------- las frases: [desde, hasta, partes, y, px] ----------
const FRASES: [number, number, Parte[], number, number][] = [
  [-.25, q.gps - .35, ["sabe dónde está ", { s: "sin ver", it: true, color: CREMA }], 1500, 84],
  [q.no - .05, q.sens - .25, ["No mira. ", { s: "Suma.", it: true }], 1500, 110],
  [q.dist - .05, q.pero2 - .2, ["la distancia es ", { s: "su área", it: true }], 1545, 84],
  [q.sumas - .05, q.reb2 - .1, [{ s: "Sumas", it: true }, " sus áreas"], 1545, 88],
  [q.exacta + .15, q.esa - .45, ["la distancia ", { s: "exacta", it: true }], 1545, 88],
  [q.esa - .05, q.ese - .1, ["Esa suma se llama ", { s: "integral", it: true }], 1545, 92],
  [q.una - .05, q.int2 - .15, ["una ese de ", { s: "suma", it: true }], 1545, 92],
  [q.que - .1, q.totalE + .35, [{ s: "qué tan rápido", color: AGUA }, "  →  ", { s: "cuánto en total", it: true }], 1545, 76],
  [q.cada3 - .1, q.poreso - .2, ["cada error ", { s: "también se suma", it: true, color: CREMA }], 1500, 80],
  [q.corrige - .05, q.durante2 - .2, ["corrige con ", { s: "otra referencia", it: true, color: CREMA }], 1500, 80],
  [q.juntar - .05, q.hasta - .45, ["juntar ", { s: "pedacitos", it: true }], 1500, 88],
  [q.hasta - .05, DURACION + 1, ["hasta saber ", { s: "dónde está", it: true, color: CREMA }], 1500, 84],
];
/** Hay una frase en pantalla (con sus fundidos, como los dibuja `frase`). */
const fraseEnPantalla = (t: number) => FRASES.some(([ini, fin]) => t > ini - .05 && t < fin + .3);

function dibuja(c: Ctx, t: number, m: Mundo) {
  if (t < W12) {
    const rs = respira(t, 1.4 * (1 - ease.inCubic(prog(t, q.instE - .75, W12))));
    c.save(); c.translate(540, 960); c.rotate(rs.r); c.scale(rs.s, rs.s); c.translate(-540 + rs.x, -960 + rs.y);
    mundo1(c, t, m);
    c.restore();
  } else if (t < W23) {
    consola(c, t, m);
  } else {
    const k3 = ease.outCubic(prog(t, W23, q.tiene + .75));
    const zx = lerpExp(1150 / (RS * .38 * LS3 * zoom3(W23) ** .55), 1, k3);
    const rs = respira(t, 1.2 * k3);
    c.save(); c.translate(540, 960); c.rotate(rs.r); c.translate(-540 + rs.x, -960 + rs.y);
    mundo3(c, t, m, zx);
    c.restore();
    // El renglón: d = ∫ v dt. La ∫ es una de las rebanadas del principio, en pequeño.
    const RENG: Trazo[] = [{ s: "d", color: BRASA }, { s: " = ", it: false }, { s: "W", it: false, color: "rgba(0,0,0,0)" }, { s: "v", color: AGUA }, { s: " dt", it: true }];
    const yR = 1236, ini = q.hace + .05, fin = q.int3E + .45;
    if (t > ini - .5) {
      const aP = smooth(prog(t, ini - .5, ini));
      c.save(); c.globalAlpha = aP; const gp = c.createRadialGradient(540, yR - 40, 40, 540, yR - 40, 520); gp.addColorStop(0, "rgba(8,7,7,0.82)"); gp.addColorStop(1, "rgba(8,7,7,0)");
      c.fillStyle = gp; c.fillRect(0, yR - 330, 1080, 560); c.restore();
      const cajas = renglon(c, t, ini, fin, RENG, yR, 140, 1);
      if (cajas.length) {
        const k = ease.inOutCubic(prog(t, ini, fin)), x0 = cajas[0].x0, x1 = cajas[cajas.length - 1].x1, pluma = x0 + (x1 - x0) * k;
        const b = cajas[2], cx = (b.x0 + b.x1) / 2 + 6, H = 100;
        const hasta = clamp((pluma - (b.x0 - 10)) / (b.x1 - b.x0 + 20));
        integralTiras(c, cx, yR - 46, H, 40, 1, BRASA, hasta, 0, t);
      }
    }
  }

  // ---------- frases ----------
  for (const [ini, fin, partes, y, px] of FRASES) frase(c, t, ini, fin, partes, y, px);

  vineta(c, 1);
  const fin = 1 - smooth(prog(t, DURACION - 1.2, DURACION - .1));
  cabecera(c, t, 7, DURACION, smooth(prog(t, .15, .6)) * fin);
  if (fin < 1) { c.fillStyle = `rgba(0,0,0,${(1 - fin) * .85})`; c.fillRect(0, 0, 1080, 1920); }
}
const lerpExp = (a: number, b: number, k: number) => a * (b / a) ** k;

export const Pieza: React.FC = () => <Lienzo dibuja={dibuja} preparar={prepara} fondo={FONDO} />;
