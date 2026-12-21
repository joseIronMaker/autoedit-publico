// Capítulo 1 de «Cálculo, el idioma del cambio»: la velocidad de un instante.
// Un velocímetro de noche marca 80 en un instante en el que el coche no avanza nada (0 m en 0 s). Visto desde arriba,
// el coche que acelera deja atrás su fantasma de hace 1 s, 0.1 s y 0.001 s: el promedio pasa de 76 a 79.6 a 79.996
// (aceleración constante de 8 km/h por segundo, cuentas en la biblia). La aguja es AGUA porque es un cambio; la
// perilla de la IA es BRASA porque es una cantidad. El renglón final: v = lím Δd/Δt.
import React from "react";
import { azar, camara, resorte } from "../../kit";
import { cue, Lienzo, mono, serif } from "../../marca";
import type { Trazo } from "../calculo";
import { AGUA, BRASA, cabecera, clamp, CREMA, ease, FONDO, fondo, frase, GRIS, lerp, lectura, luz, prog, renglon, respira, rgba, smooth, vibra, vineta } from "../calculo";
import palabras from "./palabras.json";
import duracion from "./duracion.json";

export const DURACION = duracion.dur;
const T = cue(palabras);
type Ctx = CanvasRenderingContext2D;

const t0 = {
  och: T("ochenta").s, hora: T("por hora").s, pero: T("pero no has").s, ning: T("ninguna hora").s, ese: T("ese número es de").s, inst: T("este instante").s,
  yen: T("y en un instante").s, nada: T("avanzas nada").e, cerom: T("cero metros").s, ceros: T("cero segundos").s,
  cec: T("cero entre").s, cec2: T("cero entre cero").e, eso: T("eso no es").s, num: T("un número", T("eso no es").i).e,
  parece: T("parece una").s, para: T("para contestarla").s, rama: T("rama").s, mate: T("matemáticas").e,
  truco: T("el truco").s, acerc: T("acercarse").s, vas: T("vas acelerando").s, mide: T("mide").s, s76: T("setenta y seis").s,
  dec: T("una décima").s, s796: T("setenta y nueve punto seis").s, mil: T("una milésima").s, s79996: T("setenta y nueve punto nueve").s, s79996e: T("nueve seis", T("una milésima").i).e,
  tiempo: T("el tiempo se encoge").s, dist: T("la distancia").s, pero2: T("pero su división").s, och2: T("ochenta ese número al").s,
  ese2: T("ese número al que").s, sin: T("sin llegar").s, vel: T("la velocidad de un instante").s, velE: T("la velocidad de un instante").e,
  newton: T("newton").s, leib: T("leibniz").s, cada: T("cada uno por su lado").s, asi: T("así nació").s, calc: T("el cálculo", T("así nació").i).s,
  yese: T("y ese número tiene").s, der: T("la derivada").s, que: T("qué tan rápido cambia algo").s, justo: T("justo ahora").e,
  ia: T("cada inteligencia").s, rep: T("repetida").s, miles: T("miles de millones").s, si: T("si muevo").s, tant: T("tantito").s,
  qtr: T("qué tan rápido cambia mi").s, err: T("mi error").e,
  fin: T("el cálculo es eso").s, acer2: T("acercarte").s, sin2: T("sin tocarlo").s, nunca: palabras[palabras.length - 1].e,
};

// ---------- la física de la escena: 8 km/h por segundo, y a los 80 se congela el instante ----------
const ACEL = 8;                                   // km/h por segundo
const MS = 1 / 3.6;                               // km/h → m/s
const promedio = (D: number) => 80 - ACEL * D / 2;                 // km/h en el último tramo de D segundos
const metrosAtras = (D: number) => (80 * MS) * D - .5 * (ACEL * MS) * D * D;

/**
 * La división que se acerca a 80, por pasos exactos (1, 0.5, 0.2, 0.1 … 0.000001 s). Δt se escribe exacto y Δd con las
 * cifras justas para que «Δd ÷ Δt», hecha a mano con lo que se lee, dé el promedio que se lee. Con tres cifras fijas no
 * cuadraba: «2.25 m / 0.102 s» da 79.4 y en pantalla decía 79.6.
 */
const PASOS = [1, .5, .2, .1, .05, .02, .01, .005, .002, .001, 5e-4, 2e-4, 1e-4, 5e-5, 2e-5, 1e-5, 5e-6, 2e-6, 1e-6];
function division(decadas: number) {
  let i = 0; while (i + 1 < PASOS.length && -Math.log10(PASOS[i + 1]) <= decadas + 1e-9) i++;
  const dt = PASOS[i], dd = metrosAtras(dt), prom = promedio(dt);
  const dec = Math.max(1, -Math.floor(Math.log10(4 * dt) + 1e-9));
  const sDt = dt.toFixed(Math.max(0, -Math.floor(Math.log10(dt) + 1e-9)));
  let sig = dec + 3, sDd = "";
  for (; sig < 14; sig++) { sDd = dd.toPrecision(sig); if (((+sDd / dt) * 3.6).toFixed(dec) === prom.toFixed(dec)) break; }
  if (sDd.includes("e")) sDd = (+sDd).toFixed(sig - 1 - Math.floor(Math.log10(dd)));
  return { i, dt, sDt, sDd, sProm: prom.toFixed(dec) };
}

// ---------- utilidades ----------
const fmt = (x: number, d: number) => x.toFixed(d);
function ventana(t: number, a: number, b: number, fi = .35, fo = .35) { return smooth(prog(t, a - fi, a)) * (1 - smooth(prog(t, b, b + fo))); }
function linea(c: Ctx, ax: number, ay: number, bx: number, by: number) { c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.stroke(); }
function redondo(c: Ctx, x: number, y: number, w: number, h: number, r: number) {
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}

// ---------- el velocímetro ----------
const angDe = (k: number) => (135 + clamp(k, 0, 200) * 1.35) * Math.PI / 180;
function velocimetro(c: Ctx, t: number, cx: number, cy: number, R: number, kmh: number, o: { alfa?: number; hora?: number; cara?: number; lectura?: boolean } = {}) {
  const A = o.alfa ?? 1; if (A <= .01) return;
  c.save(); c.globalAlpha = A;
  luz(c, cx, cy, R * 1.9, "#6A5A48", .22);
  // Bisel metálico: luz arriba a la izquierda.
  const bg = c.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
  bg.addColorStop(0, "#77706A"); bg.addColorStop(.45, "#2C2926"); bg.addColorStop(1, "#0F0E0D");
  c.fillStyle = bg; c.beginPath(); c.arc(cx, cy, R * 1.075, 0, 6.29); c.fill();
  c.strokeStyle = rgba("#CFC6B8", .35); c.lineWidth = 2; c.beginPath(); c.arc(cx, cy, R * 1.07, Math.PI * 1.05, Math.PI * 1.6); c.stroke();
  const cara = o.cara ?? 1;
  const fg = c.createRadialGradient(cx, cy - R * .2, R * .1, cx, cy, R);
  fg.addColorStop(0, "#1E1C1A"); fg.addColorStop(1, "#090808");
  c.fillStyle = fg; c.beginPath(); c.arc(cx, cy, R, 0, 6.29); c.fill();
  c.globalAlpha = A * cara;
  // Arco recorrido, en AGUA: hasta dónde llegó la aguja.
  c.strokeStyle = rgba(AGUA, .22); c.lineWidth = R * .05; c.beginPath(); c.arc(cx, cy, R * .9, angDe(0), angDe(kmh)); c.stroke();
  c.strokeStyle = rgba(AGUA, .55); c.lineWidth = R * .012; c.beginPath(); c.arc(cx, cy, R * .9, angDe(0), angDe(kmh)); c.stroke();
  // Marcas: cada 2, cada 10 y cada 20 km/h. Iluminadas por detrás.
  for (let k = 0; k <= 200; k += 2) {
    const a = angDe(k), mayor = k % 20 === 0, media = k % 10 === 0;
    const r1 = R * .86, r0 = R * (mayor ? .74 : media ? .79 : .83);
    c.strokeStyle = rgba(CREMA, mayor ? .92 : media ? .7 : .32); c.lineWidth = R * (mayor ? .013 : media ? .008 : .004);
    linea(c, cx + Math.cos(a) * r0, cy + Math.sin(a) * r0, cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
    if (mayor) {
      c.font = serif(R * .13); c.fillStyle = rgba(CREMA, .9); c.textAlign = "center"; c.textBaseline = "middle";
      c.fillText(String(k), cx + Math.cos(a) * R * .6, cy + Math.sin(a) * R * .6);
    }
  }
  // km/h grabado; la «h» se enciende cuando la voz pregunta por la hora.
  const h = o.hora ?? 0;
  c.font = mono(R * .075); c.textBaseline = "alphabetic"; c.textAlign = "right";
  c.fillStyle = rgba(CREMA, .55); c.fillText("km/", cx + R * .02, cy + R * .34);
  c.textAlign = "left"; c.fillStyle = h > .01 ? rgba(BRASA, .55 + .45 * h) : rgba(CREMA, .55);
  c.font = mono(R * .075 * (1 + h * .9)); c.fillText("h", cx + R * .02, cy + R * .34);
  if (o.lectura !== false) {
    c.font = mono(R * .17); c.textAlign = "center"; c.fillStyle = rgba(CREMA, .95);
    c.fillText(String(Math.round(kmh)), cx, cy + R * .64);
  }
  c.globalAlpha = A;
  // Aguja AGUA, afilada, con contrapeso.
  const a = angDe(kmh), ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux;
  luz(c, cx + ux * R * .78, cy + uy * R * .78, R * .25, AGUA, .3);
  c.fillStyle = AGUA; c.beginPath();
  c.moveTo(cx + ux * R * .88, cy + uy * R * .88);
  c.lineTo(cx + nx * R * .028 - ux * R * .14, cy + ny * R * .028 - uy * R * .14);
  c.lineTo(cx - nx * R * .028 - ux * R * .14, cy - ny * R * .028 - uy * R * .14); c.closePath(); c.fill();
  c.strokeStyle = rgba("#E9FFFD", .7); c.lineWidth = R * .006; linea(c, cx, cy, cx + ux * R * .84, cy + uy * R * .84);
  const hg = c.createRadialGradient(cx - R * .03, cy - R * .03, 1, cx, cy, R * .085);
  hg.addColorStop(0, "#A8A29A"); hg.addColorStop(1, "#1B1A19");
  c.fillStyle = hg; c.beginPath(); c.arc(cx, cy, R * .085, 0, 6.29); c.fill();
  // Cristal: un reflejo ancho y uno fino.
  const vg = c.createLinearGradient(cx - R, cy - R, cx + R * .2, cy + R * .3);
  vg.addColorStop(0, "rgba(255,248,236,0.10)"); vg.addColorStop(.5, "rgba(255,248,236,0.02)"); vg.addColorStop(1, "rgba(255,248,236,0)");
  c.fillStyle = vg; c.beginPath(); c.arc(cx, cy, R, 0, 6.29); c.fill();
  c.strokeStyle = "rgba(255,248,236,0.16)"; c.lineWidth = R * .01; c.beginPath(); c.arc(cx, cy, R * .95, Math.PI * 1.1, Math.PI * 1.42); c.stroke();
  c.restore();
}

// ---------- farolas: de noche, a 80 km/h pasa una cada 30 m (1.35 s), y su luz barre el tablero ----------
/** tau: tiempo de la escena (se congela con el instante: la franja de luz se queda donde estaba). */
function farolas(c: Ctx, tau: number, alfa: number) {
  if (alfa <= .01) return;
  const P = 1.35, ang = -.42;
  c.save(); c.globalAlpha = alfa; c.translate(540, 960); c.rotate(ang);
  for (let i = -1; i <= 1; i++) {
    const f = ((tau / P) % 1 + 1) % 1, y = (f + i) * 2700 - 1350;
    const g = c.createLinearGradient(0, y - 420, 0, y + 420);
    g.addColorStop(0, "rgba(255,214,160,0)"); g.addColorStop(.5, "rgba(255,214,160,0.16)"); g.addColorStop(1, "rgba(255,214,160,0)");
    c.fillStyle = g; c.fillRect(-1400, y - 420, 2800, 840);
  }
  c.restore();
}

/** Giro de cámara alrededor de (x, y): para rodear un instante congelado. */
function orbita(c: Ctx, x: number, y: number, ang: number, zoom = 1) { c.translate(x, y); c.rotate(ang); c.scale(zoom, zoom); c.translate(-x, -y); }

/** Zoom infinito hacia (cx, cy): una cuadrícula que se abre sin fin. z crece con el tiempo; cada unidad es ×10. */
function picada(c: Ctx, cx: number, cy: number, z: number, alfa: number) {
  if (alfa <= .01) return;
  c.save(); c.lineWidth = 1.5;
  const f = ((z % 1) + 1) % 1;
  for (let nivel = 0; nivel < 2; nivel++) {
    const paso = 60 * 10 ** (f + nivel - 1), a = alfa * (nivel === 0 ? f : 1 - f * .9) * .11;
    if (paso < 6 || a < .004) continue;
    c.strokeStyle = rgba(CREMA, a);
    const n0 = Math.ceil(-cx / paso), n1 = Math.floor((1080 - cx) / paso);
    for (let n = n0; n <= n1 && n1 - n0 < 400; n++) { const x = cx + n * paso; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 1920); c.stroke(); }
    const m0 = Math.ceil(-cy / paso), m1 = Math.floor((1920 - cy) / paso);
    for (let n = m0; n <= m1 && m1 - m0 < 600; n++) { const y = cy + n * paso; c.beginPath(); c.moveTo(0, y); c.lineTo(1080, y); c.stroke(); }
  }
  c.restore();
}

// ---------- la carretera, vista desde arriba ----------
type Mundo = { ruido: HTMLCanvasElement; ramas: Rama[] };
function prepara(): Mundo {
  const ruido = document.createElement("canvas"); ruido.width = ruido.height = 256;
  const g = ruido.getContext("2d")!; const r = azar(91); const img = g.createImageData(256, 256);
  for (let i = 0; i < 256 * 256; i++) { const v = 24 + r() * 22; img.data[i * 4] = v + 2; img.data[i * 4 + 1] = v; img.data[i * 4 + 2] = v - 2; img.data[i * 4 + 3] = 255; }
  g.putImageData(img, 0, 0);
  return { ruido, ramas: creaRamas() };
}

/** s: metros recorridos por el coche (avanza hacia arriba). k: píxeles por metro. (ax, ay): dónde cae el coche en pantalla. */
function carretera(c: Ctx, m: Mundo, s: number, k: number, ax: number, ay: number, alfa: number, rotulos = 1) {
  if (alfa <= .01) return;
  c.save(); c.globalAlpha = alfa;
  const carril = 3.5 * k, x0 = ax - carril * 1.5, x1 = ax + carril * .5;      // el coche va por el carril derecho
  const pat = c.createPattern(m.ruido, "repeat")!;
  const desliz = (s * k) % 256;
  pat.setTransform(new DOMMatrix([1, 0, 0, 1, 0, desliz]));
  c.fillStyle = pat; c.fillRect(x0 - k * 1.2, -400, x1 - x0 + k * 2.4, 2800);
  c.fillStyle = "rgba(10,9,8,0.55)"; c.fillRect(x0 - k * 1.2, -400, k * 1.2, 2800); c.fillRect(x1, -400, k * 1.2, 2800);
  // Orillas continuas y raya central discontinua: 3 m pintados, 9 m sin pintar.
  c.fillStyle = rgba(CREMA, .55); c.fillRect(x0 - k * .15, -400, k * .15, 2800); c.fillRect(x1, -400, k * .15, 2800);
  // Postes reflejantes en la orilla derecha cada 5 m, con su raya y su número cada 10 m: la regla de la carretera.
  for (let d = Math.floor((s - 90) / 5) * 5; d < s + 90; d += 5) {
    const y = ay - (d - s) * k; if (y < -40 || y > 1980) continue;
    const diez = d % 10 === 0;
    c.fillStyle = rgba(CREMA, diez ? .32 : .16); c.fillRect(x1 + k * .3, y - 1, k * (diez ? .9 : .5), 2);
    c.fillStyle = rgba("#F2D29A", .8); c.fillRect(x1 + k * .95, y - k * .12, k * .14, k * .24);
    luz(c, x1 + k * 1.02, y, k * .7, "#F2D29A", .12);
    if (diez && k > 20 && rotulos > .01) { c.font = mono(Math.min(30, k * .55)); c.fillStyle = rgba(CREMA, .38 * rotulos); c.textAlign = "left"; c.textBaseline = "middle"; c.fillText(`${d} m`, x1 + k * 1.35, y); }
  }
  // Farolas cada 30 m en la orilla izquierda: su charco de luz sobre el asfalto y la cabeza del poste vista desde arriba.
  for (let d = Math.floor((s - 120) / 30) * 30 + 15; d < s + 120; d += 30) {
    const y = ay - (d - s) * k; if (y < -k * 9 || y > 1920 + k * 9) continue;
    luz(c, x0 + k * .6, y, k * 8, "#E8B878", .2);
    c.fillStyle = "#2A2622"; c.beginPath(); c.arc(x0 - k * 1.6, y, k * .22, 0, 6.29); c.fill();
    c.fillStyle = rgba("#2A2622", .9); c.fillRect(x0 - k * 1.6, y - k * .06, k * 1.9, k * .12);
    c.fillStyle = "#FFE2B4"; c.beginPath(); c.ellipse(x0 + k * .3, y, k * .32, k * .14, 0, 0, 6.29); c.fill();
    luz(c, x0 + k * .3, y, k * 1.3, "#FFE2B4", .35);
  }
  const xm = x0 + carril;
  for (let d = Math.floor((s - 80) / 12) * 12; d < s + 80; d += 12) {
    const yA = ay - (d - s) * k, yB = ay - (d + 3 - s) * k;
    if (yA < -60 || yB > 2000) continue;
    c.fillStyle = rgba("#E9C77A", .7); c.fillRect(xm - k * .07, yB, k * .14, yA - yB);
  }
  c.restore();
}

/** Coche visto desde arriba, con el morro en (x, y) y mirando hacia arriba. */
function coche(c: Ctx, x: number, y: number, k: number, alfa: number, faros = 1) {
  if (alfa <= .01) return;
  const L = 4.6 * k, W = 1.9 * k;
  c.save(); c.globalAlpha = alfa; c.translate(x, y);
  // Conos de los faros, hacia adelante.
  if (faros > .01) {
    for (const lado of [-1, 1]) {
      const g = c.createLinearGradient(0, 0, 0, -L * 2.6);
      g.addColorStop(0, `rgba(255,226,170,${.22 * faros})`); g.addColorStop(1, "rgba(255,226,170,0)");
      c.fillStyle = g; c.beginPath(); c.moveTo(lado * W * .3, 0); c.lineTo(lado * W * 1.3, -L * 2.6); c.lineTo(lado * W * .05, -L * 2.6); c.closePath(); c.fill();
    }
  }
  luz(c, 0, L * .5, L * .8, "#000000", .55);                                 // sombra de contacto
  const g = c.createLinearGradient(-W / 2, 0, W / 2, 0);
  g.addColorStop(0, "#3C3A37"); g.addColorStop(.35, "#9A948B"); g.addColorStop(.6, "#6E6A64"); g.addColorStop(1, "#2B2927");
  c.fillStyle = g; redondo(c, -W / 2, 0, W, L, W * .32); c.fill();
  c.fillStyle = "#121314"; redondo(c, -W * .4, L * .2, W * .8, L * .2, W * .12); c.fill();        // parabrisas
  c.fillStyle = "#0E0F10"; redondo(c, -W * .38, L * .72, W * .76, L * .13, W * .1); c.fill();      // medallón
  c.fillStyle = "rgba(255,255,255,0.07)"; redondo(c, -W * .36, L * .22, W * .3, L * .16, W * .08); c.fill();
  c.fillStyle = "#58544F"; redondo(c, -W * .38, L * .41, W * .76, L * .3, W * .1); c.fill();      // techo
  for (const lado of [-1, 1]) {
    c.fillStyle = "#FFF1D6"; redondo(c, lado * W * .36 - W * .08, L * .015, W * .16, L * .035, 3); c.fill();
    luz(c, lado * W * .3, L * .03, W * .35, "#FFE3B0", .5 * faros);
    c.fillStyle = BRASA; redondo(c, lado * W * .36 - W * .08, L * .955, W * .16, L * .03, 3); c.fill();
    luz(c, lado * W * .3, L * .97, W * .4, BRASA, .45);
  }
  c.restore();
}

/** El coche de hace D segundos: solo su contorno, en AGUA punteado. */
function fantasma(c: Ctx, x: number, y: number, k: number, alfa: number) {
  if (alfa <= .01) return;
  const L = 4.6 * k, W = 1.9 * k;
  c.save(); c.globalAlpha = alfa; c.strokeStyle = rgba(AGUA, .8); c.lineWidth = Math.max(1.5, k * .05); c.setLineDash([k * .25, k * .18]);
  redondo(c, x - W / 2, y, W, L, W * .32); c.stroke(); c.restore();
}

/** Corchete entre dos morros: la distancia del último tramo. */
function corchete(c: Ctx, x: number, yA: number, yB: number, alfa: number, grosor = 4) {
  if (alfa <= .01) return;
  c.save(); c.globalAlpha = alfa; c.strokeStyle = AGUA; c.lineWidth = grosor; c.lineCap = "round";
  linea(c, x, yA, x, yB); linea(c, x - 16, yA, x + 16, yA); linea(c, x - 16, yB, x + 16, yB);
  c.restore();
}

// ---------- la rama de las matemáticas ----------
type Rama = { x0: number; y0: number; x1: number; y1: number; nivel: number; ini: number; hoja?: string; retraso: number };
function creaRamas(): Rama[] {
  const r = azar(48), out: Rama[] = [];
  const HOJAS = ["d/dx", "∫", "lím", "Δt", "∞", "dy", "f′", "Σ", "e", "π", "dt", "∂", "x²", "√", "sen", "ln"];
  let h = 0;
  const crece = (x: number, y: number, ang: number, largo: number, nivel: number, ini: number) => {
    const x1 = x + Math.cos(ang) * largo, y1 = y + Math.sin(ang) * largo;
    const hoja = nivel >= 5 ? HOJAS[h++ % HOJAS.length] : undefined;
    out.push({ x0: x, y0: y, x1, y1, nivel, ini, hoja, retraso: hoja ? .8 + (h % 16) * .045 : 0 });
    if (nivel >= 5) return;
    const n = nivel < 1 ? 2 : 2 + (r() < .3 ? 1 : 0);
    for (let i = 0; i < n; i++) {
      const da = (i - (n - 1) / 2) * (.55 + r() * .25) + (r() - .5) * .2;
      crece(x1, y1, ang + da, largo * (.68 + r() * .12), nivel + 1, ini + 1);
    }
  };
  crece(540, 1480, -Math.PI / 2, 300, 0, 0);
  return out;
}
function rama(c: Ctx, t: number, m: Mundo, a: number, b: number, alfa: number) {
  if (alfa <= .01) return;
  const k = prog(t, a, b) * 6.4;                          // seis niveles de crecimiento
  c.save(); c.globalAlpha = alfa; c.lineCap = "round";
  for (const s of m.ramas) {
    const p = clamp(k - s.ini); if (p <= 0) continue;
    const e = ease.outCubic(p), v = vibra(s.x0 + s.y0, t, .8);
    c.strokeStyle = rgba(CREMA, .9 - s.nivel * .08); c.lineWidth = Math.max(2, 18 * .68 ** s.nivel);
    linea(c, s.x0 + v.x, s.y0 + v.y, lerp(s.x0, s.x1, e) + v.x, lerp(s.y0, s.y1, e) + v.y);
    if (s.hoja && k - s.ini >= s.retraso) {
      const q = resorte((k - s.ini - s.retraso) * .55, 1.6, .5);
      luz(c, s.x1, s.y1 - 10, 60, s.hoja.length % 2 ? BRASA : AGUA, .25 * clamp(q));
      c.save(); c.translate(s.x1, s.y1 - 10); c.scale(q, q);
      c.font = serif(58, true); c.textAlign = "center"; c.textBaseline = "middle";
      c.fillStyle = s.hoja.length % 2 ? BRASA : AGUA; c.fillText(s.hoja, 0, 0); c.restore();
    }
  }
  c.restore();
}

// Cuándo crece la rama (la partitura repite esta cuenta para los crujidos y las hojas).
const RAMA_A = () => t0.parece + .35, RAMA_B = () => t0.mate - .7;

// ---------- perillas ----------
function perilla(c: Ctx, x: number, y: number, r: number, ang: number, alfa: number, marcas = true) {
  if (alfa <= .01 || r < 1) return;
  c.save(); c.globalAlpha = alfa;
  luz(c, x, y + r * .25, r * 1.7, "#000000", .5);
  c.fillStyle = "#151413"; c.beginPath(); c.arc(x, y, r, 0, 6.29); c.fill();
  if (r > 18) {                                                   // moleteado del borde
    c.strokeStyle = "rgba(255,255,255,0.10)"; c.lineWidth = Math.max(1, r * .02);
    for (let i = 0; i < 48; i++) { const a = i / 48 * 6.283; linea(c, x + Math.cos(a) * r * .9, y + Math.sin(a) * r * .9, x + Math.cos(a) * r, y + Math.sin(a) * r); }
  }
  const g = c.createRadialGradient(x - r * .3, y - r * .35, r * .05, x, y, r * .82);
  g.addColorStop(0, "#D9D3CA"); g.addColorStop(.45, "#8B857D"); g.addColorStop(1, "#3A3734");
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r * .82, 0, 6.29); c.fill();
  if (r > 30) {
    c.strokeStyle = "rgba(255,255,255,0.06)"; c.lineWidth = 1;
    for (let i = 1; i < 7; i++) { c.beginPath(); c.arc(x, y, r * .82 * i / 7, 0, 6.29); c.stroke(); }
  }
  c.strokeStyle = BRASA; c.lineWidth = Math.max(1.5, r * .07); c.lineCap = "round";
  linea(c, x + Math.cos(ang) * r * .2, y + Math.sin(ang) * r * .2, x + Math.cos(ang) * r * .74, y + Math.sin(ang) * r * .74);
  if (marcas && r > 60) {
    for (let i = -6; i <= 6; i++) {
      const a = -Math.PI / 2 + i * .26;
      c.strokeStyle = rgba(CREMA, i === 0 ? .8 : .4); c.lineWidth = 3;
      linea(c, x + Math.cos(a) * r * 1.12, y + Math.sin(a) * r * 1.12, x + Math.cos(a) * r * 1.22, y + Math.sin(a) * r * 1.22);
    }
  }
  c.restore();
}

// ---------- el cuadro ----------
function dibuja(c: Ctx, t: number, m: Mundo) {
  const q = t0;
  const negro = ventana(t, q.cec - .05, q.parece - .25, .18, .3);       // el único corte a negro: 0/0
  const lamp = 1 - negro * .95;
  const rs = respira(t, 1.8);
  // La picada (zoom infinito hacia el cero) reemplaza a la cuadrícula mientras dura.
  const zPic = ventana(t, q.tiempo - .2, q.newton - .2, .6, .8), zFin = smooth(prog(t, q.fin - .4, q.fin + .6));
  // Cámara de la cuadrícula: se desliza con la escena para que el mundo no esté pegado a la pantalla.
  fondo(c, t, { gx: rs.x * 3 - t * 14, gy: rs.y * 3 + t * 9, lampara: lamp, rejilla: (1 - negro) * (1 - zPic) * (1 - zFin) });
  c.save();
  c.translate(540, 960); c.rotate(rs.r); c.scale(rs.s, rs.s); c.translate(-540 + rs.x, -960 + rs.y);

  // ===== 1. El velocímetro marca 80 en un instante =====
  const aV = ventana(t, -1, q.yen + .1, .3, .7);
  if (aV > .01) {
    const zoom = 1 + ease.outCubic(prog(t, 0, 3)) * .06 - ease.inOutCubic(prog(t, q.yen - .2, q.yen + .8)) * .45;
    const congelado = t > q.inst;
    const sube = ease.outBack(prog(t, .08, q.och + .1), 1.25) * 80;
    const tiembla = congelado ? 0 : Math.sin(t * 47) * .5 + Math.sin(t * 31 + 1) * .35;
    velocimetro(c, t, 540, 860 - (1 - zoom) * 260, 420 * zoom, sube + tiembla, { alfa: aV, hora: smooth(prog(t, q.hora + .3, q.hora + .7)) * (1 - smooth(prog(t, q.ese, q.ese + .5))) });
    farolas(c, Math.min(t, q.inst) + .55, aV * smooth(prog(t, 0, .25)));
    // El obturador: el número es de ESTE instante.
    const flash = Math.exp(-Math.max(0, t - q.inst) * 7) * (t > q.inst ? 1 : 0);
    if (flash > .01) { c.fillStyle = `rgba(255,246,230,${.28 * flash})`; c.fillRect(-100, -100, 1300, 2200); }
    if (t > q.inst - .05) {
      const a = smooth(prog(t, q.inst - .05, q.inst + .2)) * aV;
      c.save(); c.globalAlpha = a; c.strokeStyle = rgba(CREMA, .7); c.lineWidth = 3;
      const L = 70, X0 = 120, X1 = 960, Y0 = 400, Y1 = 1330;
      for (const [x, y, sx, sy] of [[X0, Y0, 1, 1], [X1, Y0, -1, 1], [X0, Y1, 1, -1], [X1, Y1, -1, -1]] as const) { linea(c, x, y, x + L * sx, y); linea(c, x, y, x, y + L * sy); }
      c.restore();
    }
  }
  frase(c, t, q.ning - .1, q.ese - .15, ["No has manejado ", { s: "ninguna hora", it: true }], 1480, 72);
  frase(c, t, q.ese + .2, q.yen + .1, ["Ese número es de ", { s: "este instante", it: true }], 1480, 72);

  // ===== 2. En un instante no avanzas nada: 0 m en 0 s =====
  const aR = ventana(t, q.yen + .1, q.cec - .05, .6, .15);
  if (aR > .01) {
    const k = 64, ax = 640, ay = 760;
    // Todo está congelado; lo único que se mueve es la cámara, que rodea el instante.
    const u = t - q.yen;
    c.save(); orbita(c, ax, ay + 150, -.16 + u * .05, 1.06 + u * .018);
    carretera(c, m, 120, k, ax, ay, aR);
    coche(c, ax, ay, k, aR);
    fantasma(c, ax, ay, k, aR * smooth(prog(t, q.nada - .3, q.nada + .1)));
    const aM = smooth(prog(t, q.cerom - .15, q.cerom + .15)) * aR;
    corchete(c, ax - 1.9 * k * .5 - 60, ay, ay, aM, 5);
    c.restore();
    lectura(c, "0", "m", 230, 1330, 130, AGUA, aM);
    const aS = smooth(prog(t, q.ceros - .15, q.ceros + .15)) * aR;
    lectura(c, "0", "s", 230, 1170, 130, AGUA, aS);
    velocimetro(c, t, 880, 330, 120, 80, { alfa: aR * .95, lectura: false });
  }

  // ===== 3. Cero entre cero (a negro) =====
  if (negro > .01) {
    const a1 = smooth(prog(t, q.cec - .05, q.cec + .15)), a2 = smooth(prog(t, q.cec2 - .35, q.cec2 - .1));
    const rompe = ease.outCubic(prog(t, q.num - .05, q.num + .6));
    const cae = ease.inCubic(prog(t, q.num + .1, q.parece - .1));
    const vv = vibra(3, t * 1.3, 2.6 + rompe * 2);
    c.save(); c.globalAlpha = negro;
    const zc = 1 + (t - q.cec) * .06; c.translate(540, 1000); c.scale(zc, zc); c.translate(-540, -1000);
    c.font = serif(300); c.textAlign = "center"; c.textBaseline = "alphabetic"; c.fillStyle = CREMA;
    c.globalAlpha = negro * a1; c.fillText("0", 540 + vv.x - rompe * 40, 840 + vv.y - rompe * 30 + cae * 60);
    c.globalAlpha = negro * a2; c.fillText("0", 540 - vv.x + rompe * 40, 1230 - vv.y + rompe * 30 + cae * 90);
    // La raya de la división se parte en dos.
    c.globalAlpha = negro * a1; c.strokeStyle = CREMA; c.lineWidth = 12; c.lineCap = "round";
    const ang = rompe * .5;
    for (const lado of [-1, 1]) {
      c.save(); c.translate(540 + lado * (6 + rompe * 50), 935 + cae * 70); c.rotate(-lado * ang);
      linea(c, 0, 0, lado * 190, 0); c.restore();
    }
    c.restore();
  }

  // ===== 4. Hubo que inventar una rama entera de las matemáticas =====
  const aB = ventana(t, q.parece + .3, q.truco + .15, .3, .5);
  if (aB > .01) {
    // La cámara empieza en las dos mitades rotas y sube con la punta que crece; después la copa se mece.
    const pS = prog(t, q.parece + .1, q.mate - .2), sube = .8 * pS + .2 * ease.inOutCubic(pS);
    c.save(); c.translate(0, lerp(-420, 40, sube));
    c.translate(540, 1480); c.rotate(Math.sin(t * 1.3) * .018 * smooth(prog(t, q.mate - 1.5, q.mate))); c.translate(-540, -1480);
    // Las dos mitades rotas quedan al pie del tronco, como semilla.
    c.save(); c.globalAlpha = aB * .5; c.font = serif(120); c.fillStyle = CREMA; c.textAlign = "center";
    c.fillText("0", 430, 1560); c.fillText("0", 650, 1560); c.restore();
    rama(c, t, m, RAMA_A(), RAMA_B(), aB);
    c.restore();
  }

  // ===== 5. El truco es acercarse: el coche que acelera y su fantasma =====
  const aA = ventana(t, q.truco + .1, q.tiempo - .15, .5, .3);
  if (aA > .01) {
    const T0 = q.mide;                                                  // el instante en que la aguja pasa por 80
    const tt = Math.min(t, T0);
    const v = 80 - ACEL * (T0 - tt);                                    // km/h
    const s = 300 + ((80 * (tt - T0) + .5 * ACEL * (tt - T0) ** 2) * MS); // metros, s(T0) = 300
    const k0 = 30;
    const z1 = ease.inOutCubic(prog(t, q.dec - .25, q.dec + .8)), z2 = ease.inOutCubic(prog(t, q.mil + .05, q.mil + .9));
    const lejos = ease.inOutCubic(prog(t, q.mide - .1, q.mide + .9));
    const zoom = lerp(lerp(1.7, 1, lejos), 4.2, z1);
    const ax = 660, ay = 560;
    // Cuántos segundos atrás está el fantasma: 1, luego 0.1, luego 0.001 (en escala logarítmica, sin brincos).
    const lD = -ease.inOutCubic(prog(t, q.dec + .05, q.s796 - .1)) - 2 * ease.inOutCubic(prog(t, q.mil + .05, q.s79996 - .1));
    const D = 10 ** lD;
    const aF = smooth(prog(t, q.mide, q.mide + .4));
    const giro5 = t > T0 ? -(t - T0) * .03 : 0;                                  // la órbita del instante congelado
    c.save(); c.translate(ax, ay); c.scale(zoom, zoom); c.rotate(giro5); c.translate(-ax, -ay);
    carretera(c, m, s, k0, ax, ay, aA, 1 - smooth(prog(zoom, 1.15, 1.8)));
    fantasma(c, ax, ay + metrosAtras(D) * k0, k0, aA * aF);
    coche(c, ax, ay, k0, aA);
    corchete(c, ax - 1.9 * k0 * .5 - 22 / zoom, ay, ay + metrosAtras(D) * k0, aA * aF * (1 - z2), 4 / zoom);
    c.restore();
    // La lupa de la milésima: sobre el morro, aumenta otras 100 veces. Arriba la defensa del coche, abajo la del fantasma.
    const aL = smooth(prog(t, q.mil + .3, q.mil + .9)) * aA;
    if (aL > .01) {
      const lx = ax, ly = ay + 40, lr = 240;
      const kk = k0 * 4.2 * 100 / 4.2;                                    // píxeles por metro dentro de la lupa (≈3000)
      const sep = metrosAtras(D) * kk;
      c.save(); c.globalAlpha = aL; c.beginPath(); c.arc(lx, ly, lr, 0, 6.29); c.clip();
      orbita(c, lx, ly, giro5);
      const pat = c.createPattern(m.ruido, "repeat")!; pat.setTransform(new DOMMatrix([3, 0, 0, 3, 0, 0]));
      c.fillStyle = pat; c.fillRect(lx - lr * 1.5, ly - lr * 1.5, lr * 3, lr * 3);
      const yb = ly - 70;                                                  // la defensa del coche
      const g = c.createLinearGradient(0, yb, 0, yb + 300); g.addColorStop(0, "#B4ADA3"); g.addColorStop(.2, "#86807A"); g.addColorStop(1, "#4C4945");
      c.fillStyle = g; c.beginPath(); c.moveTo(lx - lr * 1.5, yb + 60); c.quadraticCurveTo(lx, yb - 30, lx + lr * 1.5, yb + 60); c.lineTo(lx + lr * 1.5, ly + lr * 1.5); c.lineTo(lx - lr * 1.5, ly + lr * 1.5); c.closePath(); c.fill();
      c.strokeStyle = "rgba(255,250,240,0.35)"; c.lineWidth = 3; c.beginPath(); c.moveTo(lx - lr, yb + 62); c.quadraticCurveTo(lx, yb - 28, lx + lr, yb + 62); c.stroke();
      c.strokeStyle = AGUA; c.lineWidth = 4; c.setLineDash([20, 13]);                                   // la del fantasma, 2.2 cm atrás
      c.beginPath(); c.moveTo(lx - lr, yb + 60 + sep); c.quadraticCurveTo(lx, yb - 30 + sep, lx + lr, yb + 60 + sep); c.stroke(); c.setLineDash([]);
      c.lineWidth = 5; const xc = lx + 70; linea(c, xc, yb + 7, xc, yb + 7 + sep); linea(c, xc - 18, yb + 7, xc + 18, yb + 7); linea(c, xc - 18, yb + 7 + sep, xc + 18, yb + 7 + sep);
      c.restore();
      c.save(); c.globalAlpha = aL;
      c.strokeStyle = "#4A4541"; c.lineWidth = 22; c.beginPath(); c.arc(lx, ly, lr + 10, 0, 6.29); c.stroke();
      c.strokeStyle = rgba("#D8CFC2", .5); c.lineWidth = 3; c.beginPath(); c.arc(lx, ly, lr + 20, Math.PI * 1.1, Math.PI * 1.5); c.stroke();
      c.fillStyle = "rgba(255,250,240,0.05)"; c.beginPath(); c.ellipse(lx - 80, ly - 110, 120, 60, -.5, 0, 6.29); c.fill();
      c.restore();
      lectura(c, fmt(metrosAtras(D) * 100, 1), "cm", lx, ly + lr + 90, 70, AGUA, aL * smooth(prog(t, q.s79996 - .4, q.s79996)));
    }
    // La tabla: Δt contra promedio. Cada renglón se queda cuando su número ya se dijo.
    const filas: [number, string, string, number][] = [[q.s76 - .25, "1 s", "76", 1], [q.s796 - .25, "0.1 s", "79.6", 2], [q.s79996 - .25, "0.001 s", "79.996", 3]];
    const aT = smooth(prog(t, q.mide + .2, q.mide + .6)) * aA;
    if (aT > .01) {
      const X = 56, Y = 1150, W = 560, H = 340;
      c.save(); c.globalAlpha = aT * .9; c.fillStyle = "rgba(12,11,10,0.9)"; redondo(c, X, Y, W, H, 26); c.fill();
      c.strokeStyle = rgba(CREMA, .14); c.lineWidth = 2; redondo(c, X, Y, W, H, 26); c.stroke(); c.restore();
      c.save(); c.globalAlpha = aT; c.font = mono(28); c.fillStyle = rgba(CREMA, .55); c.textAlign = "left";
      c.fillText("TRAMO", X + 40, Y + 64); c.textAlign = "right"; c.fillText("PROMEDIO", X + W - 40, Y + 64); c.restore();
      filas.forEach(([ini, dt, val], i) => {
        const a = smooth(prog(t, ini, ini + .25)) * aA;
        lectura(c, dt, "", X + 36, Y + 150 + i * 74, 50, AGUA, a, "left");
        lectura(c, val, "km/h", X + W - 36, Y + 150 + i * 74, 50, i === 2 ? BRASA : CREMA, a, "right");
      });
    }
    velocimetro(c, t, 880, 330, 120, v, { alfa: aA * .95, lectura: false });
  }
  frase(c, t, q.truco, q.vas - .1, ["El truco es ", { s: "acercarse", it: true }], 1480, 78);

  // ===== 6. La división se acerca a un número: ochenta =====
  // La picada: la cámara cae hacia el cero sin llegar, un orden de magnitud cada ~2.5 s.
  picada(c, 540, 690, (t - q.tiempo) * .4, zPic);
  const aD = ventana(t, q.tiempo + .5, q.newton - .1, .35, .5);
  if (aD > .01) {
    // Δt baja de 1 s a 0.001 s y la distancia SALE de Δt: cada cuadro muestra una división que de verdad da lo que dice.
    const e1 = ease.inOutCubic(prog(t, q.tiempo + .1, q.dist + .2)), e2 = ease.inOutCubic(prog(t, q.dist + .3, q.pero2 - .1));
    // Después de la milésima, Δt sigue encogiéndose: un orden de magnitud cada 4 s, sin llegar nunca a cero.
    const D6 = division(e1 + 2 * e2 + Math.max(0, t - q.pero2 + .1) * .25), dt = D6.dt;
    // Se encogen junto con lo que miden, sin dejar de caber en el ancho.
    const tam = Math.min(150 * (Math.max(dt, .01) ** .12), 900 / (.6 * (Math.max(D6.sDd.length, D6.sDt.length) + 2)));
    const ochenta = smooth(prog(t, q.och2 - .15, q.och2 + .25));
    const fy = 700;
    c.save(); c.globalAlpha = aD;
    c.font = mono(tam); c.textAlign = "center"; c.textBaseline = "alphabetic"; c.fillStyle = CREMA;
    c.fillText(`${D6.sDd} m`, 540, fy - 34);
    c.fillStyle = AGUA; c.fillText(`${D6.sDt} s`, 540, fy + tam * .98);
    c.strokeStyle = rgba(CREMA, .8); c.lineWidth = 6; const wb = Math.max(260, tam * 3.6); linea(c, 540 - wb / 2, fy, 540 + wb / 2, fy);
    c.font = serif(130); c.fillStyle = rgba(CREMA, .75); c.fillText("=", 540, 985);
    c.restore();
    const brilla = smooth(prog(t, q.pero2 + .4, q.pero2 + 1.2));
    luz(c, 540, 1100, 300, BRASA, .2 * brilla * aD + .35 * ochenta * aD);
    // Los decimales justos para que nunca se lea «80.000»: el promedio se acerca, no llega.
    lectura(c, D6.sProm, "km/h", 540, 1130, 92, brilla > .5 ? BRASA : CREMA, aD * (1 - ochenta));
    if (ochenta > .01) {
      const q2 = resorte(t - q.och2 + .1, 1.4, .45);
      c.save(); c.globalAlpha = aD * ochenta; c.translate(540, 1110); c.scale(q2, q2);
      c.font = serif(260); c.fillStyle = BRASA; c.textAlign = "center"; c.fillText("80", 0, 80); c.restore();
    }
    // La recta de Δt: puntos que se acercan al cero y nunca lo tocan.
    const aN = smooth(prog(t, q.ese2 - .1, q.ese2 + .4)) * aD;
    if (aN > .01) {
      c.save(); c.globalAlpha = aN;
      const x0 = 150, x1 = 930, y = 1330;
      c.strokeStyle = rgba(CREMA, .45); c.lineWidth = 3; linea(c, x0, y, x1, y);
      c.strokeStyle = BRASA; c.lineWidth = 5; c.beginPath(); c.arc(x0, y, 16, 0, 6.29); c.stroke();
      c.font = mono(40); c.fillStyle = BRASA; c.textAlign = "center"; c.fillText("0", x0, y + 78);
      c.fillStyle = rgba(AGUA, .8); c.fillText("1 s", x1, y + 78);
      const n = Math.floor(clamp((t - q.sin + .1) / .16, 0, 26));
      for (let i = 0; i <= n; i++) {
        const xx = x0 + (x1 - x0) * .62 ** i, nuevo = clamp((t - q.sin + .1 - i * .16) / .2);
        c.fillStyle = rgba(AGUA, .95); c.beginPath(); c.arc(xx, y, 10 * (.4 + .6 * nuevo) * (i > 12 ? .55 : 1), 0, 6.29); c.fill();
      }
      c.restore();
    }
  }
  frase(c, t, q.vel - .1, q.newton - .2, ["la velocidad de ", { s: "un instante", it: true }], 1480, 76);

  // ===== 7. Newton y Leibniz, cada uno por su lado =====
  const aN2 = ventana(t, q.newton - .1, q.yese + .1, .4, .5);
  if (aN2 > .01) {
    const zN = 1 + Math.max(0, t - q.newton) * .022;
    c.save(); c.translate(540, 900); c.scale(zN, zN); c.translate(-540, -900);
    const sep = ease.inOutCubic(prog(t, q.cada, q.cada + 1)) * 40, junta = ease.inOutCubic(prog(t, q.asi - .1, q.calc + .2));
    c.save(); c.globalAlpha = aN2 * (1 - junta * .85);
    for (const [x, nombre, anio, ini] of [[300 - sep, "Newton", "1666", q.newton], [780 + sep, "Leibniz", "1684", q.leib]] as const) {
      const a = smooth(prog(t, ini - .1, ini + .3)), entra = (1 - ease.outExpo(prog(t, ini - .15, ini + .7))) * (x < 540 ? -260 : 260);
      c.globalAlpha = aN2 * a * (1 - junta);
      c.font = serif(92); c.fillStyle = CREMA; c.textAlign = "center"; c.fillText(nombre, x + entra, 640);
      c.font = mono(30); c.fillStyle = rgba(CREMA, .5); c.fillText(anio, x + entra, 700);
    }
    // Sus notaciones de verdad: el punto de Newton y la d de Leibniz.
    const xN = lerp(300 - sep, 540, junta), xL = lerp(780 + sep, 540, junta), aNot = smooth(prog(t, q.leib + .3, q.leib + .8));
    // Flotan, cada una a su ritmo: dos inventos por separado.
    const fN = Math.sin(t * 2.1) * 30 * (1 - junta), fL = Math.sin(t * 1.7 + 2) * 30 * (1 - junta), sube = (1 - ease.outCubic(prog(t, q.leib + .3, q.leib + 1))) * 90;
    c.globalAlpha = aN2 * aNot * (1 - junta);
    c.font = serif(230, true); c.fillStyle = AGUA; c.textAlign = "center"; c.fillText("x", xN, 1000 + fN + sube);
    c.beginPath(); c.arc(xN + 8, 830 + fN + sube, 15, 0, 6.29); c.fill();
    c.font = serif(150, true); c.fillText("dx", xL, 900 + fL + sube); c.fillText("dt", xL, 1060 + fL + sube);
    c.strokeStyle = AGUA; c.lineWidth = 6; linea(c, xL - 95, 935 + fL + sube, xL + 95, 935 + fL + sube);
    c.restore();
    const aC = smooth(prog(t, q.calc - .1, q.calc + .3)) * aN2;
    if (aC > .01) {
      luz(c, 540, 960, 380 + Math.sin(t * 2.2) * 60, BRASA, (.22 + Math.sin(t * 2.2) * .09) * aC);
      const zC = 1 + Math.max(0, t - q.calc) * .12;
      c.save(); c.globalAlpha = aC; c.translate(540, 960); c.scale(zC, zC); c.translate(-540, -960);
      c.font = serif(170, true); c.fillStyle = BRASA; c.textAlign = "center";
      c.fillText("cálculo", 540, 1010 + (1 - ease.outCubic(prog(t, q.calc - .1, q.calc + .5))) * 30); c.restore();
    }
    c.restore();
  }

  // ===== 8. La derivada: qué tan rápido cambia algo, justo ahora =====
  const aV2 = ventana(t, q.yese, q.rep - .3, .5, .4);
  // Velocímetro → perilla, despacio: toda la frase «cada inteligencia artificial que usas aprendió con esa misma pregunta».
  const pM = prog(t, q.ia - .1, q.rep - .3), morf = .6 * pM + .4 * ease.inOutCubic(pM);
  if (aV2 > .01) {
    const kmh = 80 + ease.inOutCubic(prog(t, q.que, q.justo)) * 6 + Math.sin(t * 9) * .3;
    velocimetro(c, t, 540, lerp(820, 760, morf), 380 * (1 - morf * .4), kmh, { alfa: aV2 * (1 - morf), lectura: true });
    farolas(c, t * (kmh / 80), aV2 * (1 - morf) * smooth(prog(t, q.yese, q.yese + .6)));
  }
  frase(c, t, q.der - .1, q.que - .15, ["la ", { s: "derivada", it: true }], 1480, 110);
  frase(c, t, q.que + .2, q.justo + .3, ["qué tan rápido cambia algo, ", { s: "justo ahora", it: true }], 1480, 64);

  // ===== 9. La IA: miles de millones de perillas, y una pregunta =====
  const aP = ventana(t, q.ia + .2, q.fin - .3, .6, .3);
  if (aP > .01) {
    const sale = ease.inOutCubic(prog(t, q.rep - .2, q.miles + .5)), vuelve = ease.inOutCubic(prog(t, q.si - .5, q.si + .4));
    const campo = sale * (1 - vuelve);
    // El campo: una llanura de perillas que se pierde en la oscuridad.
    if (campo > .01) {
      const cam = camara({ tx: 0, ty: 0, tz: 0, yaw: .05 + t * .006, pitch: lerp(1.3, .62, campo), dist: lerp(4, 17, campo) }, 540, 760, 1250);
      const r = azar(5);
      c.save(); c.globalAlpha = aP * campo;
      for (let j = 46; j >= -22; j--) for (let i = -30; i <= 30; i++) {
        const p = cam.p(i * 1.25, j * 1.25, 0); if (!p || p.x < -60 || p.x > 1140 || p.y < 150 || p.y > 1700) { r(); continue; }
        const rad = .42 * p.s, ang = -Math.PI / 2 + (r() - .5) * 2.4 + Math.sin(t * .6 + i + j) * .05;
        const niebla = clamp(1 - p.zc / 62) ** 1.3;
        if (rad < 1.2) continue;
        c.globalAlpha = aP * campo * niebla;
        c.save(); c.translate(p.x, p.y); c.scale(1, lerp(1, .55, campo)); perilla(c, 0, 0, rad, ang, 1, false); c.restore();
      }
      c.restore();
    }
    const R0 = lerp(228, 26, campo);
    if (campo > .05) luz(c, 540, 760, 120, BRASA, .35 * campo * aP);            // la perilla de la que se habla, entre todas
    // Después del primer «tantito», más intentos: cada 0.7 s otro empujoncito, y el error baja un poco cada vez.
    const intentos = Math.max(0, Math.floor((t - q.tant - .9) / .7) + 1);
    const giroN = (i: number) => .26 + .5 * (1 - .8 ** i);
    const ultimo = q.tant + .9 + (intentos - 1) * .7;
    const giro = intentos === 0 ? ease.outBack(prog(t, q.tant, q.tant + .35), 2) * .26
      : lerp(giroN(intentos - 1), giroN(intentos), ease.outBack(prog(t, ultimo, ultimo + .3), 2));
    const aK = aP * (1 - campo * .999);
    // Antes del campo, la perilla «aprende»: alguien la gira buscando, de un lado a otro.
    const busca = Math.sin((t - q.ia) * 3.4) * .22 * smooth(prog(t, q.ia + .7, q.ia + 1.2)) * (1 - smooth(prog(t, q.rep - .4, q.rep)));
    const zK = 1 + Math.max(0, t - q.si + .3) * .045;
    c.save(); c.translate(540, 900); c.scale(zK, zK); c.translate(-540, -900);
    perilla(c, 540, 760, R0, -Math.PI / 2 - .26 + giro + busca, aK * smooth(prog(t, q.ia + .5, q.rep - .6)), true);
    // Cada empujoncito es un cambio: una onda AGUA que sale de la perilla.
    for (let i = 0; i <= intentos; i++) {
      const u = t - (i === 0 ? q.tant : q.tant + .9 + (i - 1) * .7); if (u < 0 || u > 1.1) continue;
      c.save(); c.globalAlpha = aK * (1 - u / 1.1) * .7; c.strokeStyle = AGUA; c.lineWidth = 5;
      c.beginPath(); c.arc(540, 760, R0 * 1.3 + u * 330, 0, 6.29); c.stroke(); c.restore();
    }
    // El error: un medidor que responde cuando la perilla se mueve tantito.
    const aE = smooth(prog(t, q.qtr - .5, q.qtr)) * aP;
    if (aE > .01) {
      const x0 = 190, x1 = 890, y = 1200;
      const errN = (i: number) => .6 - .3 * (1 - .8 ** i);
      const e = intentos === 0 ? lerp(.72, .6, resorte(t - q.tant - .25, 1.3, .55)) : lerp(errN(intentos - 1), errN(intentos), resorte(t - ultimo - .15, 1.3, .55));
      c.save(); c.globalAlpha = aE;
      c.font = mono(30); c.fillStyle = rgba(CREMA, .6); c.textAlign = "left"; c.fillText("ERROR", x0, y - 50);
      const g = c.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, rgba(CREMA, .12)); g.addColorStop(1, rgba(BRASA, .5));
      c.fillStyle = g; redondo(c, x0, y - 12, x1 - x0, 24, 12); c.fill();
      for (let i = 0; i <= 10; i++) { c.strokeStyle = rgba(CREMA, .3); c.lineWidth = 2; linea(c, x0 + (x1 - x0) * i / 10, y + 22, x0 + (x1 - x0) * i / 10, y + 36); }
      const xe = lerp(x0, x1, e);
      c.fillStyle = CREMA; c.beginPath(); c.moveTo(xe, y - 18); c.lineTo(xe - 18, y - 48); c.lineTo(xe + 18, y - 48); c.closePath(); c.fill();
      // La flecha AGUA: cuánto se movió el error por ese tantito.
      const aF = smooth(prog(t, q.qtr + .1, q.qtr + .5));
      if (aF > .01) {
        c.globalAlpha = aE * aF; c.strokeStyle = AGUA; c.lineWidth = 6; c.lineCap = "round";
        // Todo lo que ha bajado el error desde el primer «tantito»: cada intento lo baja un poco menos.
        const xa = lerp(x0, x1, .72), xb = Math.min(xe, xa - 40);
        linea(c, xa, y + 80, xb + 14, y + 80); c.fillStyle = AGUA; c.beginPath(); c.moveTo(xb, y + 80); c.lineTo(xb + 24, y + 66); c.lineTo(xb + 24, y + 94); c.closePath(); c.fill();
      }
      c.restore();
    }
    c.restore();
  }
  frase(c, t, q.si, q.qtr - .15, ["si muevo esta perilla ", { s: "tantito", it: true }, "…"], 1480, 70);
  frase(c, t, q.qtr + .2, q.fin - .35, ["¿qué tan rápido cambia ", { s: "mi error", it: true }, "?"], 1480, 70);

  // ===== 10. El renglón: acercarse al cero sin tocarlo =====
  const aZ = smooth(prog(t, q.fin - .02, q.fin + .45));
  if (aZ > .01) {
    const RENGLON: Trazo[] = [
      { s: "v", color: AGUA }, { s: " = ", it: false }, { s: "lím", it: false, sub: "Δt → 0" }, { s: " Δd", it: true }, { s: " / ", it: false }, { s: "Δt", it: true },
    ];
    // La cámara vuelve a caer hacia el cero del límite, sin llegar nunca (detrás del renglón: se mide antes de escribirlo).
    let w = 0; const an = RENGLON.map((p) => { c.font = serif(128, p.it ?? true); const a = c.measureText(p.s).width; w += a; return a; });
    const esc = Math.min(1, 940 / w), xLim = 540 - w * esc / 2 + (an[0] + an[1] + an[2] * .86) * esc;
    picada(c, xLim, 1130 + 128 * .42 - 15, (t - q.fin) * .3, zFin);
    velocimetro(c, t, 540, 600, 250, 80 + Math.sin(t * 1.3) * .2, { alfa: aZ * .55, lectura: false });
    const cajas = renglon(c, t, q.fin, q.acer2 + .4, RENGLON, 1130, 128, aZ);
    // El 0 al que te acercas: se enciende, pero la flecha nunca llega a tocarlo.
    if (cajas.length && t > q.sin2 - .3) {
      const lim = cajas[2], x = lerp(lim.x0, lim.x1, .86), y = 1130 + 128 * .42 - 15;
      const a = smooth(prog(t, q.sin2 - .3, q.sin2 + .2)) * aZ;
      luz(c, x, y, 90, BRASA, .55 * a * (1 + Math.sin(t * 4) * .2));
      c.save(); c.globalAlpha = a; c.strokeStyle = BRASA; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 34, 0, 6.29); c.stroke(); c.restore();
    }
    frase(c, t, q.acer2 - .1, DURACION + 1, ["acercarte al cero, ", { s: "sin tocarlo nunca", it: true }], 1480, 70);
  }
  c.restore();

  vineta(c, 1);
  // Cabecera: fuera durante el negro; se apaga junto con el final.
  const fin = 1 - smooth(prog(t, DURACION - 1.2, DURACION - .1));
  cabecera(c, t, 1, DURACION, (1 - negro) * smooth(prog(t, .2, .8)) * fin);
  if (fin < 1) { c.fillStyle = `rgba(0,0,0,${(1 - fin) * .85})`; c.fillRect(0, 0, 1080, 1920); }
}

export const Pieza: React.FC = () => <Lienzo dibuja={dibuja} preparar={prepara} fondo={FONDO} />;
