// Capítulo 11 de «Cálculo, el idioma del cambio»: una probabilidad es un área.
// Una parada de camión de noche. El cronómetro del viaje marca 12.02 y la pregunta es por 12.000…, con ceros para siempre.
// Los viajes salen de una lognormal de mediana 12 min y σ = 0.13 con semilla 188416: los tres primeros dan 10.03, 14.02 y
// 12.54 (lo que dice la voz: diez, catorce, doce y medio). Cada boleto cae en su escalón de 1 min; el histograma se
// normaliza (cuenta / (N·h)) para que su área sea 1, y con más viajes y escalones más finos se vuelve la densidad.
// Toda área en pantalla es una integral de Simpson de la MISMA densidad que se dibuja: entre 10 y 15 da 0.877; la de un
// rango que se encoge hacia 12 tiende a 0, y la línea de 12 exactos no tiene ancho. Al final, la montaña sobre «todas las
// imágenes posibles» (esquema: una mezcla de tres gaussianas en 2D) y una muestra que cae donde la montaña es alta.
// BRASA = la cantidad (la curva, el área, la probabilidad). AGUA no aparece: aquí nada es una pendiente.
import React from "react";
import { azar, camara, guionCamara, resorte } from "../../kit";
import type { Vista } from "../../kit";
import { cue, Lienzo, mono, serif } from "../../marca";
import type { Trazo } from "../calculo";
import { BRASA, cabecera, clamp, CREMA, ease, FONDO, fondo, frase, lerp, luz, prog, renglon, respira, rgba, smooth, vibra, vineta } from "../calculo";
import palabras from "./palabras.json";
import duracion from "./duracion.json";

export const DURACION = duracion.dur;
const T = cue(palabras);
type Ctx = CanvasRenderingContext2D;

const iDP = T("doce punto").i;
const q = {
  exactos: T("exactos").s, doceP: palabras[iDP].s, punto: palabras[iDP + 1].s, c1: palabras[iDP + 2].s, c2: palabras[iDP + 3].s, c3: palabras[iDP + 4].s,
  con: T("con ceros").s, siempre: T("para siempre").e, resp: T("la respuesta").s, ceroR: T("cero", T("la respuesta").i).s,
  mala: T("y no es mala").s, malaE: T("mala suerte").e, geo: T("geometría").s,
  anota: T("anota").s, dia: T("día tras día").s, diez: T("diez minutos").s, cat: T("catorce").s, doceM: T("doce y medio").s, medioE: T("doce y medio").e,
  apila: T("apila").s, muchos: T("muchos días").s, pocos: T("pocos en").s, orillasE: T("las orillas").e,
  escal: T("los escalones").s, finos: T("más finos").s, curvaS: T("curva suave").s,
  esa: T("esa curva tiene").s, toda: T("toda el área").s, uno: T("vale uno").e, cien: T("el cien por ciento").s,
  yla: T("y la probabilidad").s, cual: T("cualquier rango").s, diez2: T("diez y quince").s, quince: T("quince minutos").s,
  esel: T("es el área de ese").s, pedazo: T("pedazo").s, integral: T("una integral").s,
  ahora: T("ahora sí").s, doceX: T("doce exactos").s, linea: T("eso es una línea").e, sin: T("sin ancho").s, yuna: T("y una línea no").s,
  cero2: T("cero", T("no tiene área").i).s, nunca: T("nunca es").s, sino: T("sino entre").s,
  asi: T("así piensan").s, solo: T("un solo número").s, aprenden: T("aprenden la curva").s, seguras: T("qué tan seguras").s,
  las: T("las que generan").s, montAsi: T("una montaña así").s, todas: T("todas las imágenes").s, donde: T("donde la montaña es alta").s,
  reales: T("parecen reales").s, ycuando: T("y cuando te").s, dibujan: T("te dibujan").s, sacan: T("la sacan").s,
  unaP: T("una probabilidad no").s, adivina: T("se adivina").e, esun: T("es un área").s, mide: T("que se mide").e,
};

// ---------- la densidad de los viajes: lognormal de mediana 12 min ----------
const SEMILLA = 188416, MED = 12, SIG = .13, N_MAX = 200000, N0 = 365;
const ETAPAS: [number, number][] = [[1, 365], [.5, 2000], [.25, 10000], [.1, 50000], [.05, 200000]];
const X0 = 104, X1 = 976, TA = 6, TB = 18, PXM = (X1 - X0) / (TB - TA), Y0 = 1330, PY = 2660;
const R2P = Math.sqrt(2 * Math.PI);
function dens(m: number, s = SIG) { if (m <= 0) return 0; const z = Math.log(m / MED) / s; return Math.exp(-z * z / 2) / (m * s * R2P); }
/** Regla de Simpson sobre la misma densidad que se dibuja: ningún porcentaje sale de una tabla. */
function area(a: number, b: number, s = SIG, n = 300) {
  if (b - a <= 0) return 0;
  const h = (b - a) / n; let S = dens(a, s) + dens(b, s);
  for (let i = 1; i < n; i++) S += dens(a + i * h, s) * (i % 2 ? 4 : 2);
  return S * h / 3;
}
const xDe = (m: number, Z = 1) => 540 + (m - MED) * PXM * Z;
const mDe = (x: number, Z = 1) => MED + (x - 540) / (PXM * Z);

// ---------- utilidades ----------
function ventana(t: number, a: number, b: number, fi = .35, fo = .35) { return smooth(prog(t, a - fi, a)) * (1 - smooth(prog(t, b, b + fo))); }
function linea(c: Ctx, ax: number, ay: number, bx: number, by: number) { c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.stroke(); }
function redondo(c: Ctx, x: number, y: number, w: number, h: number, r: number) {
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function texto(c: Ctx, s: string, x: number, y: number, fuente: string, color: string, alfa: number, alin: CanvasTextAlign = "center", esp = 0) {
  if (alfa <= .01) return;
  c.save(); c.globalAlpha = alfa; c.font = fuente; c.fillStyle = color; c.textAlign = alin; c.textBaseline = "alphabetic";
  // @ts-ignore letterSpacing existe en Chrome
  if (esp) c.letterSpacing = `${esp}px`;
  c.fillText(s, x, y); c.restore();
}
const miles = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
/** Dos cifras significativas, sin notación científica: 0.00055, 0.037, 2.8. */
function sig2(x: number) {
  if (x <= 0) return "0";
  const d = Math.max(0, 1 - Math.floor(Math.log10(x)));
  return x.toFixed(Math.min(d, 9));
}
/** Pasos «bonitos» (1, 2, 5 × 10^k) para las marcas del eje. */
function bonito(x: number) { const p = 10 ** Math.floor(Math.log10(x)), r = x / p; return (r <= 1 ? 1 : r <= 2 ? 2 : r <= 5 ? 5 : 10) * p; }
/** Recorre claves {t, v, d}: cada tramo con su curva, sin paradas secas. */
function claves(t: number, k: { t: number; v: number[]; d: number }[]) {
  let v = k[0].v.slice();
  for (let i = 1; i < k.length; i++) { if (t < k[i].t) break; const e = ease.inOutCubic(prog(t, k[i].t, k[i].t + k[i].d)); v = v.map((a, j) => lerp(a, k[i].v[j], e)); }
  return v;
}

// ---------- los datos ----------
type Etapa = { h: number; n: number; d: Float64Array };
type Tesela = { u: number; v: number; q: number; img: HTMLCanvasElement[]; fila: number; clase: number };
type Datos = { capa: HTMLCanvasElement; viaje: Float64Array; etapas: Etapa[]; nivel: Int32Array; cae: Float64Array; alto: Float64Array; gmax: number; teselas: Tesela[]; muestra: { u: number; v: number }; nueva: HTMLCanvasElement };

// La montaña sobre «todas las imágenes»: tres gaussianas en un plano (u, v) ∈ [-1, 1]². Cada pico, un tipo de imagen.
const COMP = [{ u: -.42, v: .2, s: .2, w: .42 }, { u: .46, v: .44, s: .17, w: .3 }, { u: .24, v: -.44, s: .19, w: .28 }];
function g2(u: number, v: number) { let S = 0; for (const p of COMP) S += p.w / (2 * Math.PI * p.s * p.s) * Math.exp(-((u - p.u) ** 2 + (v - p.v) ** 2) / (2 * p.s * p.s)); return S; }
function pesos(u: number, v: number) {
  const w = COMP.map((p) => p.w / (p.s * p.s) * Math.exp(-((u - p.u) ** 2 + (v - p.v) ** 2) / (2 * p.s * p.s)));
  const S = w.reduce((a, b) => a + b, 0) || 1; return w.map((x) => x / S);
}
const FIL = 34, COL = 64, ESC = 5, HMAX = 3.2;
const TW = 18, TH = 24;

// Momentos de los tres primeros boletos (entran, se fija el número, caen).
const B = [
  { e: q.anota - .05, de: 1.7, l: q.diez, d: q.diez + .2 },
  { e: q.cat - .5, de: .45, l: q.cat, d: q.cat + .12 },
  { e: q.doceM - .3, de: .45, l: q.doceM + .15, d: q.medioE + .1 },
];
const CAIDA = .55;

function prepara(): Datos {
  const r = azar(SEMILLA), viaje = new Float64Array(N_MAX);
  for (let i = 0; i < N_MAX; i++) { const u1 = r(), u2 = r(); viaje[i] = MED * Math.exp(SIG * Math.sqrt(-2 * Math.log(1 - u1)) * Math.cos(2 * Math.PI * u2)); }
  const etapas = ETAPAS.map(([h, n]) => {
    const nb = Math.round((TB - TA) / h), cnt = new Float64Array(nb);
    for (let i = 0; i < n; i++) { const b = Math.floor((viaje[i] - TA) / h); if (b >= 0 && b < nb) cnt[b]++; }
    return { h, n, d: cnt.map((k) => k / (n * h)) };
  });
  // Cada uno de los primeros 365 boletos: en qué nivel de su columna queda y cuándo toca.
  const nivel = new Int32Array(N0), cuenta = new Int32Array(12), cae = new Float64Array(N0);
  for (let i = 0; i < N0; i++) { const b = Math.floor(viaje[i] - TA); nivel[i] = b >= 0 && b < 12 ? cuenta[b]++ : -1; }
  for (let i = 0; i < N0; i++) cae[i] = i < 3 ? B[i].d + CAIDA : q.apila + .3 + (q.orillasE - q.apila - .3) * ((i - 3) / (N0 - 4)) ** .55;
  // La malla de la montaña.
  const alto = new Float64Array(FIL * COL); let gmax = 0;
  for (let j = 0; j < FIL; j++) for (let i = 0; i < COL; i++) { const g = g2(-1 + 2 * i / (COL - 1), 1 - 2 * j / (FIL - 1)); alto[j * COL + i] = g; gmax = Math.max(gmax, g); }
  for (const p of COMP) gmax = Math.max(gmax, g2(p.u, p.v));
  for (let k = 0; k < alto.length; k++) alto[k] /= gmax;
  // Las imágenes de cada pico, dibujadas por código y bajadas a 18×24.
  const L = [dibujoParada, dibujoFlor, dibujoCasa].map((f) => lumDe(f));
  const teselas: Tesela[] = [];
  const rej = [-.72, -.36, 0, .36, .72];
  const pos: [number, number][] = [];
  for (const v of rej) for (const u of rej) pos.push([u, v]);
  for (const p of COMP) { let k = 0, dm = 9; pos.forEach(([u, v], i) => { const dd = Math.hypot(u - p.u, v - p.v); if (dd < dm) { dm = dd; k = i; } }); pos[k] = [p.u, p.v]; }
  pos.forEach(([u, v], i) => {
    const qq = (g2(u, v) / gmax) ** .7, w = pesos(u, v), mez = new Float32Array(TW * TH);
    for (let k = 0; k < mez.length; k++) mez[k] = w[0] * L[0][k] + w[1] * L[1][k] + w[2] * L[2][k];
    const clase = w.indexOf(Math.max(...w));
    teselas.push({ u, v, q: qq, clase, fila: Math.floor((1 - v) / 2 * (FIL - 1)), img: [0, 1, 2].map((s) => teselaImg(mez, qq, 4000 + i * 7 + s)) });
  });
  // Una muestra de la mezcla, con su semilla: cae en el pico de las paradas, cerca de la cima (donde la densidad es alta).
  let muestra = { u: COMP[0].u + .05, v: COMP[0].v - .03 };
  for (let sem = 1; sem < 2000; sem++) {
    const rr = azar(9000 + sem), x = rr(); let k = 0, acc = COMP[0].w; while (x > acc && k < 2) { k++; acc += COMP[k].w; }
    const p = COMP[k], u1 = rr(), u2 = rr(), rad = Math.sqrt(-2 * Math.log(1 - u1));
    const u = p.u + p.s * rad * Math.cos(2 * Math.PI * u2), v = p.v + p.s * rad * Math.sin(2 * Math.PI * u2), dd = Math.hypot(u - p.u, v - p.v);
    if (k === 0 && dd < .45 * p.s && dd > .2 * p.s) { muestra = { u, v }; break; }
  }
  const nueva = teselaImg(L[0], .97, 777);
  const capa = document.createElement("canvas"); capa.width = 1080; capa.height = 1920;
  return { capa, viaje, etapas, nivel, cae, alto, gmax, teselas, muestra, nueva };
}

// ---------- las imágenes posibles: tres dibujos por código, en tonos de crema ----------
type Dib = (g: Ctx, w: number, h: number) => void;
const CR = (a: number) => `rgba(236,229,216,${a})`;
function cielo(g: Ctx, w: number, h: number) { const G = g.createLinearGradient(0, 0, 0, h); G.addColorStop(0, "#100F0E"); G.addColorStop(1, "#2B2723"); g.fillStyle = G; g.fillRect(0, 0, w, h); }
const dibujoParada: Dib = (g, w, h) => {
  cielo(g, w, h);
  const R = g.createRadialGradient(w * .3, h * .2, 0, w * .3, h * .2, w * .7); R.addColorStop(0, CR(.5)); R.addColorStop(1, CR(0)); g.fillStyle = R; g.fillRect(0, 0, w, h);
  g.fillStyle = "#3A3530"; g.fillRect(0, h * .79, w, h * .21); g.fillStyle = CR(.45); g.fillRect(0, h * .79, w, h * .015);
  g.fillStyle = CR(.85); g.fillRect(w * .05, h * .4, w * .44, h * .035);
  g.fillStyle = CR(.6); g.fillRect(w * .07, h * .4, w * .03, h * .39); g.fillRect(w * .44, h * .4, w * .03, h * .39); g.fillRect(w * .12, h * .65, w * .3, h * .02);
  g.fillStyle = CR(.12); g.fillRect(w * .1, h * .435, w * .34, h * .2);
  g.fillStyle = "#8C857B"; redondo(g, w * .52, h * .5, w * .7, h * .27, w * .05); g.fill();
  g.fillStyle = CR(.95); for (let i = 0; i < 3; i++) g.fillRect(w * (.6 + i * .15), h * .54, w * .11, h * .09);
  g.fillStyle = "#111"; g.fillRect(w * .535, h * .53, w * .05, h * .12);
  g.fillStyle = "#0C0B0A"; for (const x of [.64, .98]) { g.beginPath(); g.arc(w * x, h * .78, w * .065, 0, 6.29); g.fill(); }
  g.fillStyle = CR(1); g.fillRect(w * .52, h * .7, w * .025, h * .03);
};
const dibujoFlor: Dib = (g, w, h) => {
  cielo(g, w, h);
  const R = g.createRadialGradient(w * .5, h * .35, 0, w * .5, h * .35, w * .7); R.addColorStop(0, CR(.3)); R.addColorStop(1, CR(0)); g.fillStyle = R; g.fillRect(0, 0, w, h);
  g.strokeStyle = CR(.6); g.lineWidth = w * .05; g.beginPath(); g.moveTo(w * .5, h * .74); g.quadraticCurveTo(w * .46, h * .55, w * .5, h * .36); g.stroke();
  g.fillStyle = CR(.55); g.beginPath(); g.ellipse(w * .38, h * .56, w * .13, w * .05, -.6, 0, 6.29); g.fill(); g.beginPath(); g.ellipse(w * .62, h * .5, w * .13, w * .05, .6, 0, 6.29); g.fill();
  g.fillStyle = CR(.92); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; g.beginPath(); g.arc(w * .5 + Math.cos(a) * w * .14, h * .3 + Math.sin(a) * w * .14, w * .11, 0, 6.29); g.fill(); }
  g.fillStyle = "#3A342E"; g.beginPath(); g.arc(w * .5, h * .3, w * .08, 0, 6.29); g.fill();
  g.fillStyle = "#6E675F"; g.beginPath(); g.moveTo(w * .3, h * .74); g.lineTo(w * .7, h * .74); g.lineTo(w * .64, h * .94); g.lineTo(w * .36, h * .94); g.closePath(); g.fill();
};
const dibujoCasa: Dib = (g, w, h) => {
  cielo(g, w, h);
  g.fillStyle = CR(.95); g.beginPath(); g.arc(w * .74, h * .2, w * .1, 0, 6.29); g.fill();
  const R = g.createRadialGradient(w * .74, h * .2, 0, w * .74, h * .2, w * .4); R.addColorStop(0, CR(.25)); R.addColorStop(1, CR(0)); g.fillStyle = R; g.fillRect(0, 0, w, h);
  g.fillStyle = "#3C3731"; g.beginPath(); g.ellipse(w * .5, h * 1.02, w * .9, h * .26, 0, 0, 6.29); g.fill();
  g.fillStyle = "#837C72"; g.fillRect(w * .2, h * .52, w * .46, h * .28);
  g.fillStyle = "#B4AC9F"; g.beginPath(); g.moveTo(w * .14, h * .53); g.lineTo(w * .43, h * .34); g.lineTo(w * .72, h * .53); g.closePath(); g.fill();
  g.fillStyle = CR(1); g.fillRect(w * .27, h * .59, w * .12, h * .08);
  g.fillStyle = "#161412"; g.fillRect(w * .48, h * .62, w * .1, h * .18);
};
function lumDe(f: Dib) {
  const a = document.createElement("canvas"); a.width = TW * 4; a.height = TH * 4; f(a.getContext("2d")!, a.width, a.height);
  const b = document.createElement("canvas"); b.width = TW * 2; b.height = TH * 2; b.getContext("2d")!.drawImage(a, 0, 0, b.width, b.height);
  const s = document.createElement("canvas"); s.width = TW; s.height = TH; const gs = s.getContext("2d")!; gs.drawImage(b, 0, 0, TW, TH);
  const px = gs.getImageData(0, 0, TW, TH).data, L = new Float32Array(TW * TH);
  for (let i = 0; i < TW * TH; i++) L[i] = (px[i * 4] * .3 + px[i * 4 + 1] * .59 + px[i * 4 + 2] * .11) / 255;
  return L;
}
/** Una imagen posible: q = qué tan alta está la montaña ahí. Abajo es estática; en la cima, un dibujo que se reconoce. */
function teselaImg(L: Float32Array, qq: number, semilla: number) {
  const cv = document.createElement("canvas"); cv.width = TW; cv.height = TH;
  const g = cv.getContext("2d")!, im = g.createImageData(TW, TH), r = azar(semilla);
  for (let i = 0; i < TW * TH; i++) {
    const v = clamp(qq * L[i] + (1 - qq) * r() ** 1.4 * .85);
    im.data[i * 4] = lerp(16, 236, v); im.data[i * 4 + 1] = lerp(14, 229, v); im.data[i * 4 + 2] = lerp(12, 216, v); im.data[i * 4 + 3] = 255;
  }
  g.putImageData(im, 0, 0); return cv;
}

// ---------- la calle: parada, postes y camión (vistos de lado) ----------
const SUELO = 1170, CALLE = 1224;
function calle(c: Ctx, t: number, pan: number, alfa: number) {
  if (alfa <= .01) return;
  c.save(); c.globalAlpha = alfa;
  // Postes de luz cada 700 px: pasan cuando la cámara corre tras los ceros.
  for (let k = Math.floor((pan - 1200) / 700); k * 700 + 780 < pan + 1500; k++) {
    const x = k * 700 + 780 - pan; if (x < -200 || x > 1300) continue;
    luz(c, x - 70, SUELO, 260, "#E8C9A0", .16);
    const gp = c.createLinearGradient(x - 7, 0, x + 7, 0); gp.addColorStop(0, "#1E1C1A"); gp.addColorStop(.5, "#5C5650"); gp.addColorStop(1, "#1A1817");
    c.fillStyle = gp; c.fillRect(x - 7, 630, 14, SUELO - 630); c.fillRect(x - 78, 630, 84, 9);
    c.fillStyle = "#FFE7C2"; c.beginPath(); c.ellipse(x - 72, 644, 24, 8, 0, 0, 6.29); c.fill();
    luz(c, x - 72, 648, 150, "#FFE2B4", .32);
    const cono = c.createLinearGradient(0, 650, 0, SUELO); cono.addColorStop(0, "rgba(255,226,180,0.10)"); cono.addColorStop(1, "rgba(255,226,180,0)");
    c.fillStyle = cono; c.beginPath(); c.moveTo(x - 92, 650); c.lineTo(x - 52, 650); c.lineTo(x + 40, SUELO); c.lineTo(x - 184, SUELO); c.closePath(); c.fill();
  }
  // Banqueta y arroyo.
  const gb = c.createLinearGradient(0, SUELO - 8, 0, CALLE); gb.addColorStop(0, "#3D3833"); gb.addColorStop(1, "#211E1B");
  c.fillStyle = gb; c.fillRect(-100, SUELO - 8, 1280, CALLE - SUELO + 8);
  c.fillStyle = rgba(CREMA, .3); c.fillRect(-100, SUELO - 8, 1280, 3);
  const ga = c.createLinearGradient(0, CALLE, 0, 1400); ga.addColorStop(0, "#1D1B19"); ga.addColorStop(1, "rgba(14,13,12,0)");
  c.fillStyle = ga; c.fillRect(-100, CALLE, 1280, 180);
  c.fillStyle = rgba(CREMA, .14); c.fillRect(-100, CALLE, 1280, 2);
  for (let k = Math.floor((pan - 200) / 180); k * 180 < pan + 1300; k++) { const x = k * 180 - pan; c.fillStyle = rgba(CREMA, .16); c.fillRect(x, CALLE + 40, 90, 5); }
  // La parada: dos postes, techo con su letrero, vidrio y banca.
  const px = 96 - pan;
  if (px > -500 && px < 1200) {
    const gm = (x: number) => { const g = c.createLinearGradient(x, 0, x + 14, 0); g.addColorStop(0, "#2B2826"); g.addColorStop(.5, "#77706A"); g.addColorStop(1, "#22201E"); return g; };
    c.fillStyle = rgba(CREMA, .05); c.fillRect(px + 14, SUELO - 400, 322, 300);
    c.strokeStyle = rgba(CREMA, .1); c.lineWidth = 2; linea(c, px + 60, SUELO - 390, px + 150, SUELO - 120); linea(c, px + 90, SUELO - 390, px + 180, SUELO - 120);
    c.fillStyle = gm(px); c.fillRect(px, SUELO - 440, 14, 440); c.fillStyle = gm(px + 336); c.fillRect(px + 336, SUELO - 440, 14, 440);
    const gt = c.createLinearGradient(0, SUELO - 500, 0, SUELO - 440); gt.addColorStop(0, "#8D857B"); gt.addColorStop(1, "#3A3632");
    c.fillStyle = gt; c.fillRect(px - 30, SUELO - 500, 410, 60);
    c.fillStyle = rgba("#FFF4E2", .5); c.fillRect(px - 30, SUELO - 500, 410, 3);
    texto(c, "PARADA", px + 175, SUELO - 455, mono(40), "#16130F", .9, "center", 6);
    c.fillStyle = "#4A4540"; c.fillRect(px + 40, SUELO - 160, 270, 16); c.fillStyle = "#2A2724"; c.fillRect(px + 60, SUELO - 144, 10, 144); c.fillRect(px + 280, SUELO - 144, 10, 144);
  }
  c.restore();
}
function llanta(c: Ctx, x: number, y: number, r: number, ang: number) {
  c.fillStyle = "#0C0B0A"; c.beginPath(); c.arc(x, y, r, 0, 6.29); c.fill();
  const g = c.createRadialGradient(x - r * .2, y - r * .2, 2, x, y, r * .62); g.addColorStop(0, "#A39C92"); g.addColorStop(1, "#3B3834");
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r * .58, 0, 6.29); c.fill();
  c.strokeStyle = "rgba(20,18,16,0.8)"; c.lineWidth = 4;
  for (let i = 0; i < 5; i++) { const a = ang + i / 5 * 6.283; linea(c, x + Math.cos(a) * r * .15, y + Math.sin(a) * r * .15, x + Math.cos(a) * r * .5, y + Math.sin(a) * r * .5); }
}
/** Camión genérico de lado, con el frente (izquierda) en xf. Sin marca ni ruta. */
function camion(c: Ctx, xf: number, alfa: number, puerta: number, cabeceo: number) {
  if (alfa <= .01 || xf > 1200) return;
  const L = 1120, H = 340, yb = CALLE - 46, yt = yb - H;
  c.save(); c.globalAlpha = alfa;
  c.save(); c.translate(xf + L / 2, CALLE + 4); c.scale(1, .07); luz(c, 0, 0, L * .6, "#000000", .75); c.restore();
  c.translate(xf + 300, CALLE); c.rotate(cabeceo); c.translate(-(xf + 300), -CALLE);
  // Haz de los faros sobre el arroyo, hacia adelante.
  const gl = c.createLinearGradient(xf, 0, xf - 560, 0); gl.addColorStop(0, "rgba(255,226,170,0.22)"); gl.addColorStop(1, "rgba(255,226,170,0)");
  c.fillStyle = gl; c.beginPath(); c.moveTo(xf + 4, yb - 52); c.lineTo(xf - 560, CALLE + 60); c.lineTo(xf - 560, CALLE - 6); c.closePath(); c.fill();
  const g = c.createLinearGradient(0, yt, 0, yb); g.addColorStop(0, "#6B655D"); g.addColorStop(.1, "#A79F93"); g.addColorStop(.55, "#7A736A"); g.addColorStop(1, "#38342F");
  c.fillStyle = g; redondo(c, xf, yt, L, H, 36); c.fill();
  c.strokeStyle = rgba("#F4EDE0", .35); c.lineWidth = 3; linea(c, xf + 40, yt + 5, xf + L - 20, yt + 5);
  c.fillStyle = "#121314"; redondo(c, xf + 10, yt + 28, 92, 200, 22); c.fill();
  c.fillStyle = "rgba(255,248,236,0.07)"; c.beginPath(); c.moveTo(xf + 20, yt + 40); c.lineTo(xf + 60, yt + 40); c.lineTo(xf + 30, yt + 200); c.lineTo(xf + 18, yt + 200); c.closePath(); c.fill();
  // Puerta de dos hojas que se abren hacia los lados.
  const dx = xf + 122, dw = 92;
  const gi = c.createLinearGradient(0, yt + 30, 0, yb - 10); gi.addColorStop(0, "rgba(242,220,192,0.55)"); gi.addColorStop(1, "rgba(242,220,192,0.15)");
  c.fillStyle = gi; c.fillRect(dx, yt + 30, dw, H - 40);
  for (const lado of [0, 1]) {
    const w = dw / 2 * (1 - puerta * .8), x = lado === 0 ? dx : dx + dw - w;
    c.fillStyle = "rgba(26,26,28,0.94)"; c.fillRect(x, yt + 30, w, H - 40);
    c.strokeStyle = rgba(CREMA, .25); c.lineWidth = 2; c.strokeRect(x + 3, yt + 34, w - 6, H - 48);
  }
  // Ventanas con luz adentro.
  for (let i = 0; i < 7; i++) {
    const wx = xf + 236 + i * 124; if (wx + 108 > xf + L - 24) break;
    const gw = c.createLinearGradient(0, yt + 34, 0, yt + 170); gw.addColorStop(0, "rgba(242,220,192,0.62)"); gw.addColorStop(1, "rgba(242,220,192,0.30)");
    c.fillStyle = gw; redondo(c, wx, yt + 34, 108, 136, 12); c.fill();
    c.fillStyle = "rgba(255,255,255,0.07)"; c.fillRect(wx + 8, yt + 40, 24, 124);
  }
  c.fillStyle = rgba(CREMA, .5); c.fillRect(xf + 108, yb - 74, L - 128, 8);
  for (const wx of [xf + 300, xf + L - 250]) {
    c.fillStyle = "#121110"; c.beginPath(); c.arc(wx, yb + 4, 72, Math.PI, 0); c.fill();
    llanta(c, wx, CALLE - 50, 50, xf / 50);
  }
  c.fillStyle = "#FFF1D6"; redondo(c, xf + 2, yb - 66, 18, 30, 6); c.fill(); luz(c, xf + 8, yb - 52, 100, "#FFE3B0", .6);
  c.restore();
}

// ---------- el eje del tiempo y la curva ----------
/** Eje con sus marcas; con zoom Z alrededor de 12 las marcas se reparten solas y nunca tocan el borde.
 *  k = la cámara de la gráfica [dx, dy, escala]: las etiquetas se apagan según dónde caen EN PANTALLA. */
function eje(c: Ctx, Z: number, alfa: number, dx = 0, k = [0, 0, 1]) {
  if (alfa <= .01) return;
  const enPantalla = (x: number) => 540 + k[0] + (x + dx - 540) * k[2];
  c.save(); c.globalAlpha = alfa; c.translate(dx, 0);
  c.strokeStyle = rgba(CREMA, .55); c.lineWidth = 3; linea(c, X0 - 30, Y0, X1 + 20, Y0);
  const paso = Z < 1.5 ? 2 : bonito(240 / (PXM * Z)), menor = paso / (Z < 1.5 ? 2 : 5);
  const dec = Math.max(0, -Math.floor(Math.log10(paso) + 1e-9));
  const m0 = mDe(X0 - 30, Z), m1 = mDe(X1 + 20, Z);
  for (let j = Math.ceil(m0 / menor); j * menor <= m1 && j - Math.ceil(m0 / menor) < 80; j++) {
    const m = j * menor, x = xDe(m, Z), mayor = Math.abs(m / paso - Math.round(m / paso)) < 1e-6;
    c.strokeStyle = rgba(CREMA, mayor ? .6 : .3); c.lineWidth = mayor ? 3 : 2; linea(c, x, Y0, x, Y0 + (mayor ? 18 : 10));
    if (mayor) {
      const s = m.toFixed(dec); c.font = mono(42); const w = c.measureText(s).width * k[2], xs = enPantalla(x);
      const a = smooth((xs - w / 2 - 64) / 40) * smooth((880 - xs - w / 2) / 40);
      texto(c, s, x, Y0 + 66, mono(42), CREMA, .8 * a * alfa);   // texto() fija su propia alfa: hay que pasarle la del eje
    }
  }
  c.restore();
  // «min» se queda pegado al borde derecho de la pantalla, aunque la cámara se mueva.
  const xMin = 540 + (976 - 540 - k[0]) / k[2];
  texto(c, "min", xMin, Y0 + 66, mono(40 / k[2]), CREMA, .5 * alfa * smooth(1 - dx / 300), "right");
}
/** Recorre la curva entre x0 y x1 de pantalla (para trazos y rellenos). */
function curvaRuta(c: Ctx, Z: number, s: number, xa: number, xb: number, top = -1e9, nueva = true) {
  const paso = s < .03 ? .5 : 2;
  if (nueva) c.beginPath();
  for (let x = xa; x <= xb + .01; x += paso) { const y = Math.max(top, Y0 - dens(mDe(Math.min(x, xb), Z), s) * PY); if (x === xa && nueva) c.moveTo(x, y); else c.lineTo(x, y); }
}
function relleno(c: Ctx, Z: number, s: number, ma: number, mb: number, color: string, alfa: number, top = -1e9) {
  if (alfa <= .01 || mb <= ma) return;
  const xa = Math.max(X0 - 40, xDe(ma, Z)), xb = Math.min(X1 + 40, xDe(mb, Z)); if (xb <= xa) return;
  c.save(); c.beginPath(); c.moveTo(xa, Y0); c.lineTo(xa, Math.max(top, Y0 - dens(mDe(xa, Z), s) * PY)); curvaRuta(c, Z, s, xa, xb, top, false); c.lineTo(xb, Y0); c.closePath();
  const g = c.createLinearGradient(0, 640, 0, Y0); g.addColorStop(0, rgba(color, alfa)); g.addColorStop(1, rgba(color, alfa * .55));
  c.fillStyle = g; c.fill(); c.restore();
}
function curva(c: Ctx, Z: number, s: number, alfa: number, hasta = 1, top = -1e9) {
  if (alfa <= .01 || hasta <= 0) return;
  const xb = lerp(X0 - 30, X1 + 30, hasta);
  c.save(); c.globalAlpha = alfa; c.strokeStyle = BRASA; c.lineWidth = 6; c.lineJoin = "round"; c.lineCap = "round";
  curvaRuta(c, Z, s, X0 - 30, xb, top); c.stroke(); c.restore();
  if (hasta < 1) luz(c, xb, Y0 - dens(mDe(xb, Z), s) * PY, 110, "#FFD9B0", .5 * alfa);
}
/** Postes de un rango: dos líneas crema unidas arriba. */
function postes(c: Ctx, xa: number, xb: number, alfa: number, top = 600) {
  if (alfa <= .01) return;
  c.save(); c.globalAlpha = alfa; c.strokeStyle = rgba(CREMA, .85); c.lineWidth = 3; c.lineCap = "round";
  linea(c, xa, Y0, xa, top); linea(c, xb, Y0, xb, top);
  if (xb - xa > 8) { c.strokeStyle = rgba(CREMA, .45); c.lineWidth = 2; linea(c, xa, top, xb, top); }
  c.restore();
}

// ---------- boletos ----------
function boleto(c: Ctx, x: number, y: number, w: number, h: number, ang: number, dia: number, valor: string, alfa: number, txt = 1) {
  if (alfa <= .01) return;
  c.save(); c.globalAlpha = alfa; c.translate(x, y); c.rotate(ang);
  if (h > 30) luz(c, 8, h * .4, w * .7, "#000000", .5);
  const g = c.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, "#EFE8DA"); g.addColorStop(1, "#D4CAB8");
  c.fillStyle = g; c.fillRect(-w / 2, -h / 2, w, h);
  if (txt > .01 && h > 40) {
    c.globalAlpha = alfa * txt;
    const xs = -w / 2 + w * .25;
    c.strokeStyle = "rgba(40,34,28,0.4)"; c.setLineDash([h * .05, h * .05]); c.lineWidth = 2; linea(c, xs, -h / 2 + 8, xs, h / 2 - 8); c.setLineDash([]);
    c.fillStyle = "#1A1714"; for (const yy of [-h / 2, h / 2]) { c.beginPath(); c.arc(xs, yy, h * .06, 0, 6.29); c.fill(); }
    c.fillStyle = "#28221C"; c.textBaseline = "alphabetic"; c.textAlign = "center";
    c.font = mono(h * .22); c.fillText("DÍA", -w / 2 + w * .125, -h * .02);
    c.font = mono(h * .3); c.fillText(String(dia), -w / 2 + w * .125, h * .3);
    c.textAlign = "right"; c.font = mono(h * .42); c.fillText(valor, w / 2 - w * .2, h * .15);
    c.font = mono(h * .22); c.textAlign = "left"; c.fillText("min", w / 2 - w * .18, h * .15);
  }
  c.restore();
}
const TH0 = PY / (N0 * 1);            // alto de un boleto en la columna de 1 min (densidad 1/(N·h))
function sitioBoleto(d: Datos, i: number) {
  const b = Math.floor(d.viaje[i] - TA);
  return { x: X0 + (b + .5) * PXM, y: Y0 - (d.nivel[i] + .5) * TH0 };
}

// ---------- el histograma (etapa k fraccionaria entre dos anchos de escalón) ----------
function histo(c: Ctx, d: Datos, k: number, alfa: number) {
  if (alfa <= .01) return;
  const i0 = Math.min(Math.floor(k), d.etapas.length - 1), i1 = Math.min(d.etapas.length - 1, i0 + 1), e = ease.inOutCubic(k - i0);
  const A = d.etapas[i0], Bq = d.etapas[i1];
  const alto = (E: Etapa, m: number) => { const b = Math.floor((m - TA) / E.h); return b >= 0 && b < E.d.length ? E.d[b] : 0; };
  c.save(); c.globalAlpha = alfa;
  c.beginPath(); c.moveTo(X0, Y0);
  for (let x = X0; x < X1; x += 2) { const m = TA + (x + 1 - X0) / PXM; const y = Y0 - lerp(alto(A, m), alto(Bq, m), e) * PY; c.lineTo(x, y); c.lineTo(x + 2, y); }
  c.lineTo(X1, Y0); c.closePath();
  const g = c.createLinearGradient(0, 640, 0, Y0); g.addColorStop(0, rgba(CREMA, .5)); g.addColorStop(1, rgba(CREMA, .22));
  c.fillStyle = g; c.fill();
  c.strokeStyle = rgba(CREMA, .9); c.lineWidth = 2.5; c.stroke();
  // Las rendijas entre escalones, mientras aún son anchos.
  const hh = lerp(A.h, Bq.h, e); if (hh > .2) {
    c.strokeStyle = rgba(FONDO, .75 * clamp((hh - .2) / .5)); c.lineWidth = 3;
    for (let m = TA; m <= TB; m += Bq.h) { const x = X0 + (m - TA) * PXM; const y = Y0 - Math.max(alto(A, m - .001), alto(A, m + .001)) * PY * (1 - e) - Math.max(alto(Bq, m - .001), alto(Bq, m + .001)) * PY * e; linea(c, x, Y0, x, y); }
  }
  c.restore();
}

// ---------- la máquina (una IA genérica: una caja con su ranura) ----------
function maquina(c: Ctx, t: number, x: number, y: number, alfa: number, leyendo: number) {
  if (alfa <= .01) return;
  const w = 380, h = 170;
  c.save(); c.globalAlpha = alfa;
  luz(c, x, y + h, 300, "#000000", .5);
  const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, "#5E5952"); g.addColorStop(.15, "#3A3631"); g.addColorStop(1, "#181614");
  c.fillStyle = g; redondo(c, x - w / 2, y, w, h, 22); c.fill();
  c.strokeStyle = rgba("#F4EDE0", .25); c.lineWidth = 2; linea(c, x - w / 2 + 24, y + 3, x + w / 2 - 24, y + 3);
  texto(c, "IA", x - w / 2 + 70, y + h / 2 + 22, mono(64), CREMA, .9 * alfa);
  for (let i = 0; i < 5; i++) {
    const on = .3 + .7 * (Math.sin(t * 5.3 + i * 1.7) > .2 ? 1 : 0) * leyendo;
    c.fillStyle = rgba(CREMA, .25 + .6 * on); c.beginPath(); c.arc(x + 20 + i * 34, y + 62, 8, 0, 6.29); c.fill();
    if (on > .5) luz(c, x + 20 + i * 34, y + 62, 26, "#FFE2B4", .25);
  }
  c.fillStyle = "#050505"; redondo(c, x - 70, y + h - 22, 140, 12, 6); c.fill();
  c.restore();
}

// ---------- la montaña de las imágenes ----------
const VA: Vista = { tx: 0, ty: 0, tz: 0, yaw: -.34, pitch: 1.08, dist: 12.2 };
function vistaMontana(t: number, d: Datos): Vista {
  const A = COMP[0], S = d.muestra, zs = HMAX * g2(S.u, S.v) / d.gmax;
  return guionCamara(t, [
    { t: 0, v: VA },
    // Desde arriba, mientras el piso de imágenes se despliega; luego baja al ras para que se vea crecer la montaña.
    { t: q.las + .1, dur: 2.5, v: { tx: 0, ty: 0, tz: 0, yaw: .1, pitch: .6, dist: 13.6 } },
    { t: q.montAsi - .4, dur: 1.8, v: { tx: 0, ty: .5, tz: .8, yaw: -.22, pitch: .5, dist: 14.5 } },
    { t: q.todas - .4, dur: 1.9, v: { tx: 0, ty: .3, tz: .6, yaw: .16, pitch: .86, dist: 16 } },
    { t: q.donde - .2, dur: 2.2, v: { tx: A.u * ESC, ty: A.v * ESC, tz: 1.6, yaw: -.05, pitch: .58, dist: 9.5 } },
    { t: q.reales - .2, dur: 1.5, v: { tx: A.u * ESC + .3, ty: A.v * ESC, tz: 1.7, yaw: .1, pitch: .52, dist: 8.6 } },
    { t: q.ycuando - .1, dur: 1.0, v: { tx: S.u * ESC, ty: S.v * ESC, tz: 1.8, yaw: .05, pitch: .5, dist: 8.5 } },
    { t: q.sacan, dur: 1.4, v: { tx: S.u * ESC, ty: S.v * ESC, tz: zs + .55, yaw: .05, pitch: .16, dist: 4.4 } },
  ]);
}
const CAE_MUESTRA = () => q.dibujan - .1, TOCA = () => q.dibujan + .65;
function montana(c: Ctx, t: number, d: Datos, alfa: number) {
  if (alfa <= .01) return null;
  const cam = camara(vistaMontana(t, d), 540, 900, 1250);
  const H = HMAX * ease.inOutCubic(prog(t, q.montAsi - .2, q.montAsi + 1.2));
  const abre = prog(t, q.las + .1, q.las + 2.5) * (FIL - 1);
  const reales = smooth(prog(t, q.reales - .3, q.reales + .4));
  const S = d.muestra, zs = HMAX * g2(S.u, S.v) / d.gmax;
  c.save(); c.globalAlpha = alfa;
  const porFila: Tesela[][] = Array.from({ length: FIL }, () => []);
  for (const te of d.teselas) porFila[Math.max(0, Math.min(FIL - 1, te.fila))].push(te);
  const filaMuestra = Math.floor((1 - S.v) / 2 * (FIL - 1));
  let rect: { x: number; y: number; w: number; h: number } | null = null;
  for (let j = 0; j < FIL; j++) {
    const aj = smooth(abre - (FIL - 1 - j) + 1); if (aj <= .01) continue;
    const v = 1 - 2 * j / (FIL - 1), Y = v * ESC, prof = .45 + .55 * j / (FIL - 1);
    const top: { x: number; y: number }[] = [], base: { x: number; y: number }[] = [];
    let ok = true;
    for (let i = 0; i < COL; i++) {
      const X = (-1 + 2 * i / (COL - 1)) * ESC, z = d.alto[j * COL + i] * H;
      const p = cam.p(X, Y, z), b = cam.p(X, Y, 0); if (!p || !b) { ok = false; break; }
      top.push(p); base.push(b);
    }
    if (!ok) continue;
    c.globalAlpha = alfa * aj;
    c.beginPath(); c.moveTo(top[0].x, top[0].y); for (const p of top) c.lineTo(p.x, p.y); for (let i = COL - 1; i >= 0; i--) c.lineTo(base[i].x, base[i].y); c.closePath();
    c.fillStyle = "rgba(13,12,11,0.94)"; c.fill();
    c.strokeStyle = rgba(CREMA, .5 * prof); c.lineWidth = 2; c.beginPath(); c.moveTo(top[0].x, top[0].y); for (const p of top) c.lineTo(p.x, p.y); c.stroke();
    c.lineWidth = 2.5 + 1.5 * prof; c.lineCap = "round";
    for (let i = 0; i < COL - 1; i++) {
      const hgt = (d.alto[j * COL + i] + d.alto[j * COL + i + 1]) / 2 * H / HMAX; if (hgt < .03) continue;
      c.strokeStyle = rgba(BRASA, (.25 + .75 * hgt) * prof); linea(c, top[i].x, top[i].y, top[i + 1].x, top[i + 1].y);
    }
    // Las imágenes que viven en esta fila, de pie sobre la montaña.
    for (const te of porFila[j]) {
      const X = te.u * ESC, Yt = te.v * ESC, z = HMAX * g2(te.u, te.v) / d.gmax * H / HMAX;
      const p = cam.p(X, Yt, z + .04); if (!p) continue;
      const hh = .8 * p.s, ww = hh * TW / TH; if (hh < 6) continue;
      const brilla = te.q > .75 ? reales : 0;
      c.globalAlpha = alfa * aj * clamp(H / HMAX * 1.6) * (.18 + .82 * te.q);
      if (brilla > .01) luz(c, p.x, p.y - hh / 2, hh * 1.1, "#FFE2B4", .3 * brilla);
      c.imageSmoothingEnabled = false;
      c.drawImage(te.img[Math.floor(t * 9 + te.u * 7) % 3], p.x - ww / 2, p.y - hh, ww, hh);
      c.imageSmoothingEnabled = true;
      c.strokeStyle = rgba(CREMA, .2 + .6 * te.q * (.5 + .5 * brilla)); c.lineWidth = 2; c.strokeRect(p.x - ww / 2, p.y - hh, ww, hh);
    }
    // La muestra: cae, toca y de ahí sale la imagen nueva.
    if (j === filaMuestra && t > CAE_MUESTRA() - .05) {
      const X = S.u * ESC, Ys = S.v * ESC, u = t - CAE_MUESTRA(), dur = TOCA() - CAE_MUESTRA();
      const z = u < dur ? lerp(9, zs, (u / dur) ** 2) : zs;
      c.globalAlpha = alfa;
      const pb = cam.p(X, Ys, zs);
      if (u > dur && pb) {
        const w = u - dur;
        for (let k = 0; k < 3; k++) { const rr = (w - k * .18) * 260; if (rr <= 0 || rr > 400) continue; c.strokeStyle = rgba(BRASA, .7 * (1 - rr / 400)); c.lineWidth = 4; c.beginPath(); c.ellipse(pb.x, pb.y, rr, rr * .32, 0, 0, 6.29); c.stroke(); }
        const sube = ease.outBack(prog(t, TOCA() + .05, TOCA() + .6), 1.4);
        if (sube > .01) {
          const p = cam.p(X, Ys, zs + .04)!; const hh = 1.05 * p.s * sube, ww = hh * TW / TH;
          luz(c, p.x, p.y - hh / 2, hh * 1.3, "#FFE2B4", .45);
          c.imageSmoothingEnabled = false; c.drawImage(d.nueva, p.x - ww / 2, p.y - hh, ww, hh); c.imageSmoothingEnabled = true;
          c.strokeStyle = rgba(BRASA, .9); c.lineWidth = 3; c.strokeRect(p.x - ww / 2, p.y - hh, ww, hh);
          rect = { x: p.x - ww / 2, y: p.y - hh, w: ww, h: hh };
        }
      }
      const pd = cam.p(X, Ys, z);
      c.save(); c.beginPath(); c.rect(0, 200, 1080, 1720); c.clip();
      if (u < dur + .1 && pd) {
        const pt = cam.p(X, Ys, Math.min(9, z + 1.6));
        if (pt) { const gr = c.createLinearGradient(pt.x, pt.y, pd.x, pd.y); gr.addColorStop(0, rgba(CREMA, 0)); gr.addColorStop(1, rgba(CREMA, .5)); c.strokeStyle = gr; c.lineWidth = 4; linea(c, pt.x, pt.y, pd.x, pd.y); }
        luz(c, pd.x, pd.y, 70, BRASA, .8); c.fillStyle = "#FFE9D2"; c.beginPath(); c.arc(pd.x, pd.y, 9, 0, 6.29); c.fill();
      }
      c.restore();
    }
  }
  c.restore();
  return rect;
}

// ---------- el renglón final, con los límites de la integral ----------
const RENGLON: Trazo[] = [
  { s: "P", color: BRASA }, { s: "(10 ≤ ", it: false }, { s: "t" }, { s: " ≤ 15)", it: false }, { s: " = ", it: false },
  { s: "∫", it: false }, { s: "   f", color: BRASA }, { s: "(", it: false, color: BRASA }, { s: "t", color: BRASA }, { s: ")", it: false, color: BRASA }, { s: " dt", it: true },
];

// ---------- el cuadro ----------
/** La cámara de la gráfica: [x, y, escala] con pivote en la base del eje (540, Y0). Cada movimiento sigue a lo que se explica. */
function camGrafica(t: number) {
  return claves(t, [
    { t: 0, v: [0, -300, 1], d: 0 },                       // mira el piso del eje: el cero cae ahí
    { t: q.mala + .9, v: [0, 0, 1], d: 2.8 },              // baja y deja espacio arriba: ahí sube la línea de «12 exactos»
    { t: q.apila - .8, v: [0, 0, 1.28], d: 1.0 },          // se mete a la base donde se apilan los boletos…
    { t: q.apila + .6, v: [0, 0, 1], d: 5.6 },             // …y se aleja mientras la montaña crece
    { t: q.orillasE + .3, v: [0, 0, 1.12], d: 1.4 },       // se acerca a los escalones que van a afinarse
    { t: q.finos + .6, v: [0, 0, 1], d: 1.2 },
    { t: q.curvaS + .3, v: [120, 0, 1], d: 1.8 },          // se adelanta a la luz que recorrerá la curva
    { t: q.toda - .1, v: [-110, 0, 1], d: 1.9 },            // y el barrido del área
    { t: q.uno, v: [0, 0, .95], d: 2.6 },                  // se aleja: el cien por ciento entero
    { t: q.yla - .2, v: [0, 0, 1], d: .8 },
    { t: q.quince + .1, v: [0, 0, 1.08], d: 2.4 },         // se acerca al pedazo que se llena
    { t: q.integral, v: [0, 0, 1], d: .8 },
    { t: q.ahora - .1, v: [0, 0, 1.08], d: 1.0 },          // «ahora sí»: se mete hacia el 12
    { t: q.yuna - .3, v: [0, 0, 1.1], d: 1.6 },           // se acerca a la línea sin ancho
    { t: q.cero2 + .5, v: [0, 0, 1], d: 1.4 },
    { t: q.sino + 1.5, v: [0, 0, .9], d: 1.3 },
    { t: q.asi + .2, v: [0, 0, 1], d: .8 },
    { t: q.solo - .1, v: [0, 0, 1.12], d: 1.0 },           // se acerca al número único…
    { t: q.aprenden - .35, v: [0, 0, 1], d: 2.2 },         // …y se aleja mientras vuelve la curva entera
    { t: q.las - .1, v: [0, 420, .66], d: 1.2 },           // la gráfica se hunde: va a volverse un plano
  ]);
}
function aplica(c: Ctx, k: number[]) { c.translate(540 + k[0], Y0 + k[1]); c.scale(k[2], k[2]); c.translate(-540, -Y0); }

function dibuja(c: Ctx, t: number, d: Datos) {
  const rs = respira(t, 1.1);
  // ----- tiempos compartidos -----
  const T_LLEGA = q.exactos + .05, xsN = 540 - 225;                     // el camión llega; dónde empieza el número
  const W0 = 90;                                                        // ancho de una cifra en mono 150
  const ceros = (x: number) => 3 + Math.max(0, x - (q.c3 + .3)) * 2.9 + Math.max(0, x - q.con) ** 2 * 7;
  const nz = t < q.c1 ? 0 : t < q.c2 ? 1 : t < q.c3 ? 2 : ceros(t);
  // La cámara sigue a la cifra nueva sin brincos: cada cero entra y el cuadro se desliza tras él.
  const paso = (t0: number) => ease.outCubic(clamp((t - t0) / .35));
  const nzS = paso(q.c1) + paso(q.c2) + paso(q.c3) + Math.max(0, (t < q.c3 ? 3 : ceros(t)) - 3);
  const finCad = (n: number) => xsN + 3 * W0 + n * W0;                   // dónde acaba «12.000…»
  const regreso = ease.outExpo(prog(t, q.resp, q.resp + .7));
  const pan = t < q.resp ? Math.max(0, finCad(nzS) - 700) : Math.max(0, finCad(ceros(q.resp)) - 700) * (1 - regreso);
  const baja = -220 * ease.inOutCubic(prog(t, q.doceP - .2, q.doceP + .7)); // la cámara baja del camión al número

  // ----- el zoom hacia 12 exactos, el rango y la línea que salta -----
  const lzIda = 3.4 * ease.inOutCubic(prog(t, q.doceX + .05, q.linea + .2)) + Math.max(0, t - q.linea - .2) * .6;
  const Z = 10 ** (lzIda * (1 - ease.inOutCubic(prog(t, q.cero2 + .5, q.cero2 + 1.9))));
  const R = claves(t, [
    { t: 0, v: [TA, TB], d: 0 },
    { t: q.cual - .3, v: [7.4, 9.6], d: .45 },
    { t: q.cual + .45, v: [13.2, 16.6], d: .45 },
    { t: q.cual + 1.15, v: [11, 12.6], d: .4 },
    { t: q.diez2 - .2, v: [10, 12.6], d: .35 },
    { t: q.quince - .1, v: [10, 15], d: .5 },
    { t: q.ahora, v: [MED - 100 / PXM, MED + 100 / PXM], d: .8 },
  ]);
  // Durante el zoom el rango mide 200 px en pantalla y se encoge; en «sin ancho» se vuelve una línea.
  const hsPx = 100 * (1 - ease.inOutCubic(prog(t, q.sin - .1, q.sin + .35)));
  let ra = R[0], rb = R[1];
  if (t > q.doceX) { const h = hsPx / (PXM * Z); ra = MED - h; rb = MED + h; }
  // Después del cero: la línea salta entre valores exactos (todos con área 0) y luego se abre al rango que sí sirve.
  const SALTOS = [12, 11.3, 13.4, 12.7, 10.8, 12];
  let mL = 12;
  for (let k = 1; k < SALTOS.length; k++) { const tk = q.nunca - 1.1 + (k - 1) * .55; if (t > tk) mL = lerp(SALTOS[k - 1], SALTOS[k], clamp(resorte(t - tk, 2.2, .5), 0, 1.15)); }
  const abre = ease.inOutCubic(prog(t, q.sino + .1, q.sino + 1.5));
  if (t > q.cero2 + .4) { ra = lerp(mL, 10, abre); rb = lerp(mL, 15, abre); }

  // ----- la cámara de la gráfica, más lo que sigue: el rango que se mueve, la línea que salta, el golpe del cero -----
  const cg = camGrafica(t);
  cg[0] += -(((xDe(ra) + xDe(rb)) / 2) - 540) * .4 * ventana(t, q.cual - .3, q.ahora - .2, .3, .5);
  cg[0] += -(xDe(mL) - 540) * .55 * ventana(t, q.nunca - 1.2, q.sino + 1.2, .3, .6);
  const uG = t - (q.mala + .85); if (uG > 0) cg[1] += 16 * Math.exp(-uG * 8) * Math.sin(uG * 38);

  let aCalle = ventana(t, -1, q.resp + .35, .3, .5);
  const aEje = smooth(prog(t, q.mala - .1, q.mala + .5)) * (1 - smooth(prog(t, q.las - .1, q.las + .3)));
  fondo(c, t, { gx: rs.x * 3 - pan + cg[0] * .6, gy: rs.y * 3 + baja + cg[1] * .6, rejilla: (1 - smooth(prog(t, q.las, q.las + 1))) * .9 + smooth(prog(t, q.unaP, q.unaP + .8)) * .9 });
  c.save();
  c.translate(540, 960); c.rotate(rs.r); c.scale(rs.s, rs.s); c.translate(-540 + rs.x, -960 + rs.y);

  // ===== 1. La parada: el camión llega y el cronómetro marca 12.02 =====
  if (aCalle > .01) {
    // La calle se pinta entera en una capa y se funde de una vez: el camión que se va no se transparenta sobre la parada.
    const cc = c; c = d.capa.getContext("2d")!;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 1080, 1920); c.setTransform(cc.getTransform()); c.translate(0, baja);
    const aCalleReal = aCalle; aCalle = 1;
    calle(c, t, pan, aCalle);
    const A = 2 * 490 / (T_LLEGA * T_LLEGA);
    let xf = t < T_LLEGA ? 520 + .5 * A * (T_LLEGA - t) ** 2 : 520;
    if (t > q.resp + .05) xf = 520 - .5 * 2200 * (t - q.resp - .05) ** 2;
    const u = t - T_LLEGA, cab = t > T_LLEGA ? -.012 * Math.exp(-u * 4) * Math.sin(u * 11) : 0;
    const puerta = smooth(prog(t, q.doceP - .5, q.doceP + .2)) * (1 - smooth(prog(t, q.resp - .6, q.resp - .1)));
    camion(c, xf - pan, aCalle, puerta, cab + (t > q.resp ? .006 * smooth(prog(t, q.resp, q.resp + .3)) : 0));
    // El número: cronómetro hasta que llega el camión; luego «12.» y ceros para siempre.
    c.save(); c.translate(-pan, 0);
    texto(c, "TIEMPO DEL VIAJE", xsN, 1360, mono(40), CREMA, .6 * (1 - smooth(prog(t, q.doceP - .3, q.doceP))), "left", 4);
    const cron = 11.7 + .11 * Math.min(t, T_LLEGA);
    if (t < q.doceP - .05) {
      texto(c, cron.toFixed(2), xsN, 1505, mono(150), CREMA, 1, "left");
      texto(c, "min", xsN + 5 * W0 + 24, 1505, mono(56), CREMA, .6, "left");
      if (t > T_LLEGA) luz(c, xsN + 220, 1455, 260, "#FFE2B4", .25 * Math.exp(-(t - T_LLEGA) * 3));
    } else {
      const cad = "12" + (t > q.punto - .05 ? "." : "") + "0".repeat(Math.floor(nz));
      const vv = vibra(5, t, 1.2);
      // Cifra por cifra: la que se acerca a un borde se apaga antes de tocarlo (los ceros siguen, pero nada se lee cortado).
      c.font = mono(150); const adv = c.measureText("0").width;
      for (let i = 0; i < cad.length; i++) {
        const xi = xsN + vv.x + i * adv, xs = xi - pan;
        if (xs < -adv || xs > 1080) continue;
        texto(c, cad[i], xi, 1505 + vv.y, mono(150), CREMA, smooth((xs - 64) / 110) * smooth((976 - xs - adv) / 110), "left");
      }
      // La cifra nueva entra con un destello.
      if (nz >= 1) luz(c, xsN + 3 * W0 + (Math.floor(nz) - .5) * W0, 1455, 120, "#FFE2B4", .35 * (1 - (nz - Math.floor(nz))));
      texto(c, "min", xsN + cad.length * W0 + 24, 1505, mono(56), CREMA, .5 * (1 - smooth(prog(t, q.c3 + .2, q.c3 + .5))), "left");
    }
    c.restore();
    c = cc; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = aCalleReal; c.drawImage(d.capa, 0, 0); c.restore();
  }
  frase(c, t, .02, q.doceP - .25, ["¿12 minutos ", { s: "exactos", it: true }, "?"], 430, 100, { sube: 0 });

  // ===== 2-8: todo lo que vive sobre el eje, con la cámara de la gráfica =====
  const aCero = ventana(t, q.ceroR - .1, q.geo + .4, .2, .3);
  const cae0 = ease.inCubic(prog(t, q.mala + .35, q.mala + .85));
  texto(c, "PROBABILIDAD", 540, 380, mono(46), CREMA, .7 * aCero * (1 - cae0), "center", 8);
  const aCur = smooth(prog(t, q.curvaS - .95, q.curvaS - .8)) * (1 - smooth(prog(t, q.las + .1, q.las + .6)));
  const trazo = ease.inOutCubic(prog(t, q.curvaS - .9, q.curvaS + .3));
  const EST = [q.escal + .05, q.escal + .7, q.finos - .05, q.finos + .6];
  const kEt = EST.reduce((a, e) => a + ease.inOutCubic(prog(t, e, e + .5)), 0);
  const barrido = TA + 12 * smooth(prog(t, q.toda - .1, q.uno - .05));
  const sIA = claves(t, [
    { t: 0, v: [Math.log(SIG)], d: 0 },
    { t: q.solo - .1, v: [Math.log(.004)], d: .8 },
    { t: q.aprenden - .35, v: [Math.log(SIG)], d: 1.5 },
    { t: q.seguras - 1.0, v: [Math.log(.095)], d: .9 },
    { t: q.seguras - .1, v: [Math.log(.24)], d: 1.0 },
    { t: q.seguras + .9, v: [Math.log(SIG)], d: .9 },
  ]);
  const s = Math.exp(sIA[0]), aIA = smooth(prog(t, q.asi - .3, q.asi + .2));
  const TOPE = 432;                                                     // la ranura de la máquina (en pantalla)
  if (t < q.las + 1.4) {
    c.save(); aplica(c, cg);
    // El cero de la probabilidad cae al eje, y de él sale la línea de 12 exactos.
    if (aCero > .01) {
      const rebote = resorte(t - q.mala - .85, 2.2, .35);
      const esc = lerp(1, .13, cae0), y = lerp(1060, Y0 - 6, cae0) - (cae0 >= 1 ? (1 - rebote) * 30 : 0);
      const pop = resorte(t - q.ceroR + .08, 1.6, .45);
      c.save(); c.globalAlpha = aCero * (1 - smooth(prog(t, q.geo - .1, q.geo + .25)));
      c.translate(540, y); c.scale(esc * (cae0 > 0 ? 1 : pop), esc * (cae0 > 0 ? 1 : pop));
      luz(c, 0, -160, 380, BRASA, .25);
      c.font = serif(460); c.fillStyle = BRASA; c.textAlign = "center"; c.textBaseline = "alphabetic"; c.fillText("0", 0, 0);
      c.restore();
    }
    const aLin = ventana(t, q.geo - .15, q.anota - .4, .05, .3);
    if (aLin > .01) {
      const sube = ease.inOutCubic(prog(t, q.geo - .15, q.geo + 1.6)), ytop = lerp(Y0, 640, sube);
      c.save(); c.globalAlpha = aLin; c.strokeStyle = CREMA; c.lineWidth = 3; linea(c, 540, Y0, 540, ytop); c.restore();
      luz(c, 540, ytop, 150, "#FFE2B4", .55 * aLin);
      texto(c, "12.000…", 540, 600, mono(44), CREMA, .8 * aLin * smooth(prog(t, q.geo + 1.4, q.geo + 1.7)));
    }
    const entraEje = (1 - ease.outCubic(prog(t, q.mala - .1, q.mala + .6))) * 900;
    if (aEje > .01) eje(c, Z, aEje, entraEje, cg);

    // ===== 3. Boletos: diez, catorce, doce y medio; luego un año de viajes que se apilan =====
    const aBol = ventana(t, q.anota - .1, q.escal + .3, .2, .5);
    if (aBol > .01 && t < q.escal + 1) {
      c.save(); c.globalAlpha = aBol;
      for (let i = 3; i < N0; i++) {
        const u = t - (d.cae[i] - CAIDA); if (u < 0 || d.nivel[i] < 0) continue;
        const st = sitioBoleto(d, i), w = PXM - 8, h = TH0 - 1.3, rr = azar(i * 31 + 7);
        const tono = .7 + rr() * .25, dx = (rr() - .5) * 3;
        if (u < CAIDA) {
          const k = (u / CAIDA) ** 2, x0 = st.x + (rr() - .5) * 120, y0 = 470;
          c.save(); c.translate(lerp(x0, st.x + dx, k), lerp(y0, st.y, k)); c.rotate((1 - k) * (rr() - .5) * 1.6);
          c.fillStyle = rgba(CREMA, tono * smooth(u / .08)); c.fillRect(-w / 2, -h / 2, w, h); c.restore();
        } else {
          c.fillStyle = rgba(CREMA, tono); c.fillRect(st.x - w / 2 + dx, st.y - h / 2, w, h);
          if (u < CAIDA + .2) luz(c, st.x, st.y, 50, "#FFE2B4", .3 * (1 - (u - CAIDA) / .2));
        }
      }
      for (let i = 0; i < 3; i++) if (t >= d.cae[i]) { const st = sitioBoleto(d, i); c.fillStyle = rgba(CREMA, .9); c.fillRect(st.x - (PXM - 8) / 2, st.y - (TH0 - 1.3) / 2, PXM - 8, TH0 - 1.3); }
      c.restore();
      // Los tres primeros, grandes y con su número: llegan como papel que cae y se aquietan cuando el número se fija.
      B.forEach((b, k) => {
        if (t < b.e || t > d.cae[k] + .05) return;
        const age = t - b.e, quieto = smooth(prog(t, b.l - .5, b.l + .1));
        let x: number, y: number, ang: number;
        if (k === 0) {
          const amp = 125 * (1 - quieto), fase = age * 2.3 - 1.1;
          x = 540 + amp * Math.sin(fase); y = 330 + 140 * ease.outCubic(prog(age, 0, 2.6)) + Math.abs(Math.cos(fase)) * 26 * (1 - quieto); ang = .3 * Math.cos(fase) * (1 - quieto);
        } else {
          const ent = ease.outCubic(prog(t, b.e, b.e + b.de)), v = Math.sin(age * 4.2) * Math.exp(-age * .9);
          x = lerp(360, 540, ent) + v * 80; y = 470 + Math.sin(age * 5) * 8 * (1 - quieto); ang = v * .22;
        }
        let w = 400, h = 180, txt = 1;
        const valor = t >= b.l ? d.viaje[k].toFixed(1) : (TA + 1 + azar(k * 977 + Math.floor(t * 14))() * 10).toFixed(1);
        if (t > b.d) {
          const p = prog(t, b.d, b.d + CAIDA), st = sitioBoleto(d, k);
          x = lerp(x, st.x, ease.inOutCubic(p)); y = lerp(y, st.y, p * p); w = lerp(w, PXM - 8, ease.outCubic(p)); h = lerp(h, TH0 - 1.3, ease.outCubic(p)); ang *= 1 - p; txt = 1 - smooth(p / .4);
        }
        boleto(c, x, y, w, h, ang, k + 1, valor, aBol * smooth(prog(t, b.e, b.e + .3)), txt);
        if (t >= b.l && t < b.l + .3) luz(c, x + 60, y, 200, "#FFE2B4", .35 * (1 - (t - b.l) / .3));
      });
      // Muchos cerca de doce, pocos en las orillas.
      const aMu = ventana(t, q.muchos, q.pocos - .1, .3, .3), aPo = ventana(t, q.pocos, q.orillasE + .5, .3, .4);
      luz(c, xDe(12), 1060, 330, "#FFE2B4", .22 * aMu);
      luz(c, xDe(8.2), 1290, 200, "#FFE2B4", .25 * aPo); luz(c, xDe(16.2), 1290, 200, "#FFE2B4", .25 * aPo);
    }

    // «Apila cada viaje en su lugar»: los doce lugares de un minuto se encienden uno por uno, de 6 a 18.
    const pLug = prog(t, q.apila - .7, q.apila + .5);
    if (pLug > 0 && pLug < 1) {
      for (let b = 0; b < 12; b++) {
        const a = Math.max(0, 1 - Math.abs(pLug * 13 - .5 - b) / 1.6);
        if (a > .01) { c.save(); c.globalAlpha = a * .5; c.fillStyle = rgba(CREMA, .12); c.fillRect(X0 + b * PXM + 4, Y0 - 260, PXM - 8, 260); c.restore(); luz(c, X0 + (b + .5) * PXM, Y0 - 30, 110, "#FFE2B4", .3 * a); }
      }
    }
    // ===== 4. Escalones más finos: la montaña se vuelve curva =====
    const aHist = smooth(prog(t, q.orillasE + .1, q.escal + .2)) * (1 - .78 * smooth(prog(t, q.curvaS + .3, q.esa + .3))) * (1 - smooth(prog(t, q.yla - .3, q.yla + .3)));
    if (aHist > .01) histo(c, d, kEt, aHist);
    // Cada vez que los escalones se afinan, el recuento nuevo barre el eje de izquierda a derecha.
    for (const e0 of EST) { const p = prog(t, e0, e0 + .5); if (p > 0 && p < 1) { const mm = TA + 12 * ease.inOutCubic(p); luz(c, xDe(mm), Y0 - dens(mm) * PY, 200, "#FFE2B4", .42 * Math.sin(p * Math.PI) * aHist); } }

    // ===== 5-8. La curva y sus áreas =====
    if (aCur > .01) {
      const enRango = smooth(prog(t, q.yla - .1, q.yla + .5));        // desde aquí, solo el pedazo [a, b] es BRASA
      const aTotal = smooth(prog(t, q.toda - .15, q.toda + .1)) * (1 - enRango) * (t < q.asi ? 1 : 0);
      relleno(c, Z, SIG, TA - 1, barrido, BRASA, (.5 + .3 * (t > q.uno ? Math.min(1, (t - q.uno) / .08) * Math.exp(-(t - q.uno) * 2.5) : 0)) * aTotal);
      const sinIA = 1 - smooth(prog(t, q.asi - .3, q.asi + .2));
      relleno(c, Z, SIG, TA - 1, TB + 1, CREMA, .1 * enRango * sinIA);
      const nivel = lerp(Y0, 560, smooth(prog(t, q.quince + .1, q.esel + 1.8)));
      const pulso = (t0: number) => t > t0 ? Math.min(1, (t - t0) / .08) * Math.exp(-(t - t0) * 2.5) : 0;
      if (enRango * sinIA > .01) {
        relleno(c, Z, SIG, ra, rb, BRASA, (.42 + .3 * pulso(q.pedazo) + .3 * pulso(q.sino + 1.5)) * enRango * sinIA);
        if (t > q.quince + .1 && t < q.ahora) { c.save(); c.beginPath(); c.rect(0, nivel, 1080, Y0 - nivel); c.clip(); relleno(c, Z, SIG, ra, rb, BRASA, .3 * enRango); c.restore(); luz(c, (xDe(ra) + xDe(rb)) / 2, nivel, 220, BRASA, .45 * (1 - prog(t, q.esel + 1.6, q.esel + 1.95))); }
        // La integral suma tiras finas: una tira encendida recorre el pedazo de 10 a 15.
        const ps = prog(t, q.integral + .9, q.ahora - .1);
        if (ps > 0 && ps < 1) {
          const mS = lerp(10, 15, ease.inOutCubic(ps)), xS = xDe(mS), aS = Math.sin(ps * Math.PI);
          c.save(); c.beginPath(); c.rect(xS - 22, 0, 44, Y0); c.clip(); relleno(c, Z, SIG, 10, 15, CREMA, .4 * aS); c.restore();
          luz(c, xS, Y0 - dens(mS) * PY, 140, "#FFE2B4", .5 * aS);
        }
      }
      // La pulsación que recorre la curva en «esa curva tiene una regla».
      const pu = prog(t, q.esa - .1, q.toda - .1);
      if (pu > 0 && pu < 1) { const m = TA + 12 * pu; luz(c, xDe(m), Y0 - dens(m) * PY, 160, BRASA, .55 * Math.min(1, 2.5 * Math.sin(pu * Math.PI))); }
      if (aTotal > .01 && barrido < TB - .01 && barrido > TA + .01) {
        const x = xDe(barrido), y = Y0 - dens(barrido) * PY;
        c.save(); c.strokeStyle = rgba(CREMA, .9); c.lineWidth = 3; linea(c, x, Y0, x, y - 20); c.restore(); luz(c, x, y, 120, "#FFD9B0", .5);
      }
      // La luz que recorre «el cien por ciento de los días», dos pasadas.
      for (const [a0, a1] of [[q.cien - .1, q.cien + 1.2], [q.cien + 1.0, q.yla - .1]]) {
        const pc = prog(t, a0, a1); if (pc > 0 && pc < 1) luz(c, lerp(X0, X1, pc), 1120, 280, "#FFE2B4", .3 * Math.sin(pc * Math.PI));
      }
      if (aIA > .01) {
        // La curva sale de la ranura de la máquina: se recorta a la altura de la ranura, en coordenadas de pantalla.
        const topeMundo = Y0 + (TOPE - Y0 - cg[1]) / cg[2];
        relleno(c, Z, s, 0, 40, BRASA, .32 * aIA * (1 - smooth(prog(t, q.las, q.las + .5))), topeMundo);
        curva(c, Z, s, aCur, trazo, topeMundo);
      } else curva(c, Z, s, aCur, trazo);
      // Postes del rango.
      const aPost = smooth(prog(t, q.cual - .5, q.cual - .2)) * (1 - smooth(prog(t, q.asi - .4, q.asi)));
      postes(c, xDe(ra, Z), xDe(rb, Z), aPost * (t > q.cero2 + .4 && t < q.sino + .1 ? 0 : 1), 625);
      // La línea de un valor exacto (después del cero, y mientras salta).
      if (t > q.sin + .2 && t < q.sino + .2) {
        const xl = t > q.cero2 + .4 ? xDe(mL, Z) : 540;
        c.save(); c.strokeStyle = CREMA; c.lineWidth = 3; linea(c, xl, Y0, xl, 625); c.restore();
        luz(c, xl, 650, 120, "#FFE2B4", .4 + .25 * Math.sin(t * 6) * smooth(prog(t, q.yuna, q.yuna + .4)));
        // «y una línea…»: una luz la recorre de arriba abajo, y abajo no deja ancho.
        if (t > q.yuna - .2 && t < q.cero2) { const pl = ((t - q.yuna + .2) / .7) % 1; luz(c, xl, lerp(625, Y0, ease.inOutCubic(pl)), 150, "#FFE2B4", .5 * Math.sin(pl * Math.PI)); }
        if (t > q.cero2 + 1.2 && t < q.sino + .1) texto(c, mL.toFixed(1), xl, 598, mono(46), CREMA, .85 * smooth(prog(t, q.cero2 + 1.2, q.cero2 + 1.5)));
      }
      // El haz de la máquina que lee la curva mientras «aprende».
      const lee = ventana(t, q.asi + .5, q.solo - .3, .2, .3);
      if (lee > .01) { const xb = 540 + 360 * Math.sin((t - q.asi - .5) * 2.1); luz(c, xb, Y0 - dens(mDe(xb)) * PY, 120, BRASA, .45 * lee); }
    }
    c.restore();
  }

  // ---- las lecturas de arriba (fijas en pantalla) ----
  if (aCur > .01 && t < q.las + .8) {
    // Área total: 0.00 → 1.00, y la cifra rueda hacia arriba para volverse «100 %».
    const aA = ventana(t, q.toda - .1, q.yla - .2, .3, .3), rueda = ease.inOutCubic(prog(t, q.cien - .15, q.cien + .35));
    texto(c, "ÁREA", 540, 300, mono(44), CREMA, .6 * aA, "center", 8);
    if (aA > .01) {
      c.save(); c.beginPath(); c.rect(0, 335, 1080, 160); c.clip();
      texto(c, area(TA, barrido).toFixed(2), 540, 470 - rueda * 150, mono(150), BRASA, aA * (1 - rueda * .7));
      texto(c, `${Math.round(100 * area(TA, TB))} %`, 540, 470 + (1 - rueda) * 150, mono(150), BRASA, aA * rueda);
      c.restore();
    }
    texto(c, "de los días", 540, 545, mono(44), CREMA, .65 * aA * rueda);
    // El rango: su área, en por ciento.
    const aP = ventana(t, q.cual - .3, q.integral - .45, .3, .3) + ventana(t, q.sino + .35, q.asi - .85, .3, .3);   // se apaga antes de que baje la máquina
    if (aP > .01) {
      texto(c, `${Math.round(100 * area(ra, rb))} %`, 540, 470, mono(150), BRASA, aP);
      texto(c, `entre ${ra.toFixed(1)} y ${rb.toFixed(1)} min`, 540, 548, mono(44), CREMA, .7 * aP);
    }
    // Una integral: la S de «suma» con sus límites.
    const aI = ventana(t, q.integral, q.ahora - .05, .15, .35);
    if (aI > .01) {
      const k = ease.inOutCubic(prog(t, q.integral - .05, q.integral + 1.0));
      // Se mide cada pieza para que la línea entera quepa entre x 64 y 976.
      const igual = `= ${area(10, 15).toFixed(2)}`;
      c.font = serif(116, true); const wf = c.measureText("f(t)").width, wd = c.measureText("dt").width;
      c.font = mono(88); const wi = c.measureText(igual).width;
      let xS = 175, xF = 290, xD = xF + wf + 26, xI = xD + wd + 34; const co = Math.min(0, 940 - (xI + wi)); xS += co; xF += co; xD += co; xI += co;
      c.save(); c.globalAlpha = aI; c.beginPath(); c.rect(0, 250, 100 + 880 * k, 400); c.clip();
      c.font = serif(190); c.fillStyle = CREMA; c.textAlign = "center"; c.textBaseline = "alphabetic"; c.fillText("∫", xS, 500);
      texto(c, "15", xS + 65, 345, mono(46), CREMA, aI, "left"); texto(c, "10", xS + 37, 540, mono(46), CREMA, aI, "left");
      c.font = serif(116, true); c.fillStyle = BRASA; c.textAlign = "left"; c.fillText("f(t)", xF, 470);
      c.fillStyle = CREMA; c.fillText("dt", xD, 470);
      c.font = mono(88); c.fillStyle = BRASA; c.fillText(igual, xI, 466);
      c.restore();
      if (k > 0 && k < 1) luz(c, 100 + 880 * k, 430, 90, "#FFD9B0", .5 * aI);
    }
    // 12 exactos: el ancho y el área del rango que se encoge.
    const aZ = ventana(t, q.doceX - .2, q.cero2 - .4, .3, .15);
    if (aZ > .01) {
      texto(c, "ANCHO", 140, 330, mono(44), CREMA, .6 * aZ, "left", 6); texto(c, hsPx < .01 ? "0" : sig2(rb - ra), 830, 340, mono(78), CREMA, aZ, "right"); texto(c, "min", 850, 340, mono(40), CREMA, .55 * aZ, "left");
      texto(c, "ÁREA", 140, 470, mono(44), CREMA, .6 * aZ, "left", 6); texto(c, hsPx < .01 ? "0" : sig2(area(ra, rb, SIG, 60)), 830, 480, mono(78), BRASA, aZ, "right");
    }
    const aC = ventana(t, q.cero2 - .1, q.sino - .25, .1, .3);
    if (aC > .01) {
      const pop = resorte(t - q.cero2 + .1, 1.5, .45);
      if (t < q.cero2 + .5) { c.save(); c.globalAlpha = aC; c.translate(540, 500); c.scale(pop, pop); luz(c, 0, -110, 260, BRASA, .3); c.font = serif(280); c.fillStyle = BRASA; c.textAlign = "center"; c.fillText("0", 0, 0); c.restore(); }
      else { texto(c, "ÁREA", 540, 300, mono(44), CREMA, .6 * aC, "center", 8); texto(c, "0", 540, 470, mono(150), BRASA, aC); }
    }
    // ---- la IA: una caja, un solo número o la curva entera ----
    const aM = ventana(t, q.asi - .5, q.las - .1, .1, .4);
    if (aM > .01) {
      const baja2 = ease.outBack(prog(t, q.asi - .55, q.asi + .15), 1.3), sube = ease.inCubic(prog(t, q.las - .1, q.las + .3));
      const ym = lerp(-260, 262, baja2) - sube * 50;
      const lee = ventana(t, q.asi + .5, q.solo - .3, .2, .3);
      if (lee > .01) {
        const xb = 540 + cg[0] + 360 * Math.sin((t - q.asi - .5) * 2.1);
        const g = c.createLinearGradient(540, ym + 170, xb, 1250); g.addColorStop(0, "rgba(255,226,180,0.22)"); g.addColorStop(1, "rgba(255,226,180,0)");
        c.save(); c.globalAlpha = lee; c.fillStyle = g; c.beginPath(); c.moveTo(510, ym + 170); c.lineTo(570, ym + 170); c.lineTo(xb + 90, Y0); c.lineTo(xb - 90, Y0); c.closePath(); c.fill(); c.restore();
      }
      // Baja desde debajo de la cabecera: nunca la cruza.
      c.save(); c.beginPath(); c.rect(0, 200, 1080, 1720); c.clip();
      maquina(c, t, 540, ym, aM, lee + (s < .02 ? 1 : 0));
      c.restore();
      const aAr = aIA * (1 - smooth(prog(t, q.las - .2, q.las + .2)));
      texto(c, "ÁREA", 200, 320, mono(40), CREMA, .55 * aAr, "center", 6);
      texto(c, area(MED * Math.exp(-7 * s), MED * Math.exp(7 * s), s, 400).toFixed(2), 200, 400, mono(72), BRASA, aAr);
      texto(c, "12 min", 580 + cg[0], 900, mono(56), CREMA, aIA * smooth(clamp((.03 - s) / .015)), "left");
      texto(c, "muy segura", 800, 880, serif(62, true), CREMA, .85 * aIA * smooth(clamp((.115 - s) / .015)) * smooth(prog(t, q.seguras - 1.0, q.seguras - .7)));
      texto(c, "poco segura", 790, 880, serif(62, true), CREMA, .85 * aIA * smooth(clamp((s - .19) / .03)));
    }
  }
  frase(c, t, q.mala - .05, q.geo - .45, ["No es mala suerte."], 1500, 76);
  frase(c, t, q.geo - .1, q.anota - .25, ["Es ", { s: "geometría", it: true }, "."], 1500, 84);
  // Cuántos viajes van (abajo, lejos de los boletos que caen).
  if (t > q.medioE && t < q.esa) {
    let n = 0; for (let i = 0; i < N0; i++) if (d.cae[i] <= t) n++;
    const aN = smooth(prog(t, q.apila - .5, q.apila - .1)) * (t < q.escal - .1 ? 1 : 0);   // el mismo «365 viajes» pasa al otro contador sin fundido
    if (aN > .01) { texto(c, miles(n), 520, 1530, mono(96), CREMA, aN, "right"); texto(c, n === 1 ? "viaje" : "viajes", 548, 1530, mono(52), CREMA, .6 * aN, "left"); }
    const aCont = (t >= q.escal - .1 ? 1 : 0) * (1 - smooth(prog(t, q.esa - .2, q.esa + .2)));
    if (aCont > .01) {
      const i0 = Math.min(Math.floor(kEt), 4), i1 = Math.min(4, i0 + 1), f = kEt - i0;
      const nn = Math.exp(lerp(Math.log(ETAPAS[i0][1]), Math.log(ETAPAS[i1][1]), ease.inOutCubic(f)));
      const h = f > .5 ? ETAPAS[i1][0] : ETAPAS[i0][0];
      texto(c, miles(nn), 520, 1530, mono(96), CREMA, aCont, "right"); texto(c, "viajes", 548, 1530, mono(52), CREMA, .6 * aCont, "left");
      texto(c, `escalones de ${h} min`, 540, 430, mono(46), CREMA, .7 * aCont * smooth(prog(t, q.escal - .1, q.escal + .25)));
    }
  }
  frase(c, t, q.yla - .05, q.cual - .45, ["la ", { s: "probabilidad", it: true }, " de un rango"], 1500, 76);
  frase(c, t, q.esel - .05, q.integral - .45, ["es el ", { s: "área", it: true }, " de ese pedazo"], 1500, 76);
  frase(c, t, q.integral - .05, q.ahora - .2, ["una ", { s: "integral", it: true }], 1500, 96);
  frase(c, t, q.doceX - .1, q.linea + .1, ["¿12 ", { s: "exactos", it: true }, "?"], 1500, 90);
  frase(c, t, q.linea + .45, q.cero2 - .3, ["una línea no tiene ", { s: "área", it: true }], 1500, 80);
  frase(c, t, q.nunca - .15, q.sino - .5, ["nunca «¿exactamente cuánto?»"], 1500, 70);
  frase(c, t, q.sino - .1, q.asi - .3, ["sino ", { s: "entre cuánto y cuánto", it: true }], 1500, 74);
  frase(c, t, q.aprenden - .1, q.seguras - 1.05, ["aprenden la ", { s: "curva entera", it: true }], 1500, 78);
  frase(c, t, q.seguras - .7, q.las - .2, ["y qué tan ", { s: "seguras", it: true }, " están"], 1500, 78);

  // ===== 9-10. La montaña de todas las imágenes posibles, y la imagen que sale de la cima =====
  const aMon = ventana(t, q.las + .2, q.unaP + .1, .4, .4);
  // La montaña se dibuja aparte y se desvanece hacia abajo: nada suyo baja hasta las frases.
  let rect: { x: number; y: number; w: number; h: number } | null = null;
  if (aMon > .01) {
    const oc = d.capa.getContext("2d")!;
    oc.setTransform(1, 0, 0, 1, 0, 0); oc.clearRect(0, 0, 1080, 1920); oc.setTransform(c.getTransform());
    rect = montana(oc, t, d, aMon);
    oc.setTransform(1, 0, 0, 1, 0, 0); oc.globalCompositeOperation = "destination-out";
    const gB = oc.createLinearGradient(0, 1240, 0, 1420); gB.addColorStop(0, "rgba(0,0,0,0)"); gB.addColorStop(1, "rgba(0,0,0,1)");
    oc.fillStyle = gB; oc.fillRect(0, 1240, 1080, 180); oc.fillStyle = "#000"; oc.fillRect(0, 1420, 1080, 500);
    oc.globalCompositeOperation = "source-over";
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(d.capa, 0, 0); c.restore();
  }
  texto(c, "esquema · son millones de dimensiones", 540, 262, serif(46, true), CREMA, .55 * ventana(t, q.montAsi + .4, q.ycuando - .2, .4, .4));
  frase(c, t, q.todas - .2, q.donde - .5, ["sobre todas las ", { s: "imágenes posibles", it: true }], 1500, 74);
  frase(c, t, q.donde - .1, q.ycuando - .25, ["donde es alta: las que ", { s: "parecen reales", it: true }], 1500, 70);
  // La imagen nueva crece hasta llenar el cuadro.
  const crece = ease.inOutCubic(prog(t, q.sacan + 1.0, q.sacan + 2.4));
  const sale = ease.inCubic(prog(t, q.unaP - .3, q.unaP + .3));
  const aGrande = (crece > 0 ? 1 : 0) * (1 - smooth(prog(t, q.unaP - .25, q.unaP + .3)));
  if (rect && crece > 0 && aGrande > .01) {
    const F = { x: 150, y: 330, w: 780, h: 1040 };
    const x = lerp(rect.x, F.x, crece), y = lerp(rect.y, F.y, crece) - 260 * sale, w = lerp(rect.w, F.w, crece), h = lerp(rect.h, F.h, crece);
    c.save(); c.globalAlpha = aGrande;
    c.fillStyle = "rgba(8,7,7,0.6)"; c.fillRect(-100, -100, 1300, 2200);
    luz(c, x + w / 2, y + h / 2, w * .9, "#FFE2B4", .18);
    c.imageSmoothingEnabled = false; c.drawImage(d.nueva, x, y, w, h); c.imageSmoothingEnabled = true;
    const nitida = smooth(prog(t, q.sacan + 1.7, q.sacan + 2.4));
    if (nitida > .01) { c.save(); c.globalAlpha = aGrande * nitida; c.beginPath(); c.rect(x, y, w, h); c.clip(); c.translate(x, y); dibujoParada(c, w, h); c.restore(); }
    c.strokeStyle = rgba(BRASA, .9); c.lineWidth = 4; c.strokeRect(x, y, w, h);
    c.restore();
  }

  // ===== 11. El final: no se adivina, se mide =====
  const aFin = smooth(prog(t, q.unaP + .25, q.unaP + .85));
  if (aFin > .01) {
    const GUESS = [12, 11.2, 12.7, 11.9, 13.1, 12];
    let mg = 12; for (let k = 1; k < GUESS.length; k++) { const tk = q.unaP + .45 + (k - 1) * .42; if (t > tk) mg = lerp(GUESS[k - 1], GUESS[k], clamp(resorte(t - tk, 2.4, .5), 0, 1.15)); }
    const ab = ease.inOutCubic(prog(t, q.esun - .1, q.esun + .9));
    // La cámara persigue cada número adivinado; cuando se vuelve área, se aleja despacio hasta el final.
    const cf = [-(xDe(mg) - 540) * .5 * (1 - ab), -(1 - ease.outCubic(prog(t, q.unaP + .25, q.unaP + 1.2))) * 120, lerp(1.1, 1, ease.inOutCubic(prog(t, q.esun, DURACION - .5)))];
    c.save(); aplica(c, cf);
    eje(c, 1, aFin, 0, cf);
    relleno(c, 1, SIG, TA - 1, TB + 1, CREMA, .1 * aFin);
    const fa = lerp(mg, 10, ab), fb = lerp(mg, 15, ab);
    const latido = t > q.mide ? Math.exp(-(t - q.mide) * 2.5) : 0;
    relleno(c, 1, SIG, fa, fb, BRASA, (.45 + .3 * latido) * aFin);
    curva(c, 1, SIG, aFin);
    postes(c, xDe(fa), xDe(fb), aFin, 625);
    luz(c, xDe(fa), 650, 100, "#FFE2B4", .3 * aFin * (1 - ab));
    texto(c, `${mg.toFixed(1)}?`, xDe(mg), 598, mono(48), CREMA, .85 * aFin * smooth(prog(t, q.unaP + .55, q.unaP + .8)) * (1 - smooth(ab * 3)));
    if (latido > .01) luz(c, 540, 1050, 520, BRASA, .5 * latido);
    c.restore();
    const PXR = 96, cajas = renglon(c, t, q.esun - .2, q.mide + 1.0, RENGLON, 470, PXR, aFin);
    if (cajas.length) {
      const k = ease.inOutCubic(prog(t, q.esun - .2, q.mide + 1.0)), xp = lerp(cajas[0].x0, cajas[cajas.length - 1].x1, k), si = cajas[5];
      const aLim = smooth((xp - si.x1) / 30) * aFin;
      texto(c, "15", si.x1 + 2, 470 - 78 * PXR / 112, mono(40), CREMA, aLim, "left"); texto(c, "10", si.x1 - 8 * PXR / 112, 470 + 30 * PXR / 112, mono(40), CREMA, aLim, "left");
    }
  }
  frase(c, t, q.unaP + .05, q.esun - .45, ["no es un número que se adivina"], 1500, 70);
  frase(c, t, q.esun - .05, DURACION + 1, ["es un ", { s: "área", it: true }, " que se mide"], 1500, 80);
  c.restore();

  vineta(c, 1);
  const fin = 1 - smooth(prog(t, DURACION - 1.2, DURACION - .1));
  cabecera(c, t, 11, DURACION, smooth(prog(t, .2, .8)) * fin);
  if (fin < 1) { c.fillStyle = `rgba(0,0,0,${(1 - fin) * .85})`; c.fillRect(0, 0, 1080, 1920); }
}

export const Pieza: React.FC = () => <Lienzo dibuja={dibuja} preparar={prepara} fondo={FONDO} />;
