// Capítulo 9 de «Cálculo, el idioma del cambio»: tu recibo de luz te cobra una integral.
// Un medidor de disco genérico (sin marca; placa «100 vueltas = 1 kWh») gira a una velocidad proporcional a la potencia y
// su contador suma vueltas. La casa: un foco ahorrador (7 W), el refri (100 W mientras el compresor jala: 16 min de cada
// 42) y la plancha (1000 W, de 8:00 a 8:10). La potencia del día se calcula minuto a minuto y se dibuja en AGUA (es un
// ritmo: lo que jalas AHORA); el área bajo ella, la energía, en BRASA. Las sumas por rebanadas toman la potencia a la mitad
// de cada una: 24 → 1,042 Wh, 48 → 1,096, 96 → 1,146 (la muestra cae en la plancha y la cuenta 15 min), 288 → 1,120 y
// 1440 → 1,124 Wh = el área exacta. El contador sube exactamente lo que se suma: vueltas / 100 kWh.
// Las dos áreas iguales, a la MISMA escala (110 px por hora, 2 px por watt): 7 W × 24 h = 168 Wh y 1000 W × 10 min =
// 166.7 Wh; la tira del foco se corta en 144 pedazos de 10 min que se apilan junto a la aguja de la plancha.
// Renglón: E = ∫ P dt.
import React from "react";
import { azar } from "../../kit";
import { cue, Lienzo, mono, serif } from "../../marca";
import type { Parte, Trazo } from "../calculo";
import { AGUA, BRASA, cabecera, clamp, CREMA, ease, FONDO, fondo, frase, GRIS, lerp, luz, prog, renglon, respira, rgba, smooth, vibra, vineta } from "../calculo";
import palabras from "./palabras.json";
import duracion from "./duracion.json";

export const DURACION = duracion.dur;
const T = cue(palabras);
type Ctx = CanvasRenderingContext2D;

const q = {
  recibo: T("tu recibo").s, integral: T("integral").s, yno: T("y no es una").s, hablarE: T("hablar").e,
  encada: T("en cada instante").s, instE: T("instante").e, casa: T("tu casa").s, jala: T("jala cierta").s, potE: T("cierta potencia").e,
  semide: T("se mide en").s, wattsE: T("se mide en watts").e,
  foco: T("un foco ahorrador").s, siete: T("siete").s, refri: T("refri").s, arranca: T("arranca").s, cien: T("cien").s,
  plancha: T("la plancha mil").s, mil: T("mil mientras").s, mientras: T("mientras").s, usasE: T("la usas").e,
  dibuja: T("dibuja").s, dia: T("del día").s, sale: T("sale una curva").s, sube: T("que sube").s, bajaE: T("y baja").e,
  pero: T("pero la compañía").s, noCobra: T("no te cobra la potencia").s, noCobraE: T("no te cobra la potencia").e,
  energia: T("te cobra la energía").s, energiaE: T("te cobra la energía").e, porT: T("potencia por tiempo").s, porTE: T("potencia por tiempo").e,
  milW: T("mil watts").s, durante: T("durante una hora").s, duranteE: T("durante una hora").e, kwh: T("un kilowatt hora").s, kwhE: T("un kilowatt hora").e,
  eso: T("eso es lo que dice").s, diceE: T("dice tu recibo").e,
  ycomo: T("y como tu potencia").s, nunca: T("nunca se queda").s, quietaE: T("quieta").e,
  partir: T("partir el tiempo").s, pedacitosE: T("en pedacitos").e, multi: T("multiplicar").s, duroE: T("duró").e, sumar: T("y sumar").s, sumarE: T("y sumar").e,
  delgados: T("pedacitos cada vez").s, delgadosE: T("delgados").e, esInt: T("eso es una integral").s, esIntE: T("eso es una integral").e,
  area: T("el área bajo").s, esRec: T("es tu recibo").s, esRecE: T("es tu recibo").e,
  medidor: T("el medidor viejo").s, disquito: T("el del disquito").s, giraE: T("disquito que gira").e, calcula: T("la calcula solo").s,
  entre: T("entre más").s, masPot: T("más potencia jalas").s, jalasE: T("jalas").e, rapido: T("más rápido gira").s, rapidoE: T("más rápido gira").e,
  ysu: T("y su contador").s, vueltasE: T("las vueltas").e,
  ese2: T("ese disquito es").s, maquina: T("máquina de integrar").s, integrarE: T("máquina de integrar").e,
  ymira: T("y mira esto").s, foco2: T("un foco de siete").s, prendido: T("prendido").s, todoDiaE: T("todo el día").e,
  gasta: T("gasta lo mismo").s, plancha2: T("la plancha diez").s, diez: T("diez minutos").s, diezE: T("diez minutos").e,
  formas: T("formas distintas").s, formasE: T("formas distintas").e, misma: T("la misma área").s, mismaE: T("la misma área").e,
  cuando: T("cuando lees").s, ia: T("inteligencia artificial").s, grandeE: T("artificial grande").e, cuenta: T("es la misma cuenta").s, cuentaE: T("la misma cuenta").e,
  miles: T("miles de computadoras").s, semanas: T("durante semanas").s, semanasE: T("durante semanas").e, sumadas: T("sumadas").s, gigante: T("área gigante").s, giganteE: T("área gigante").e,
  compania: T("la compañía de luz").s, momento: T("en un momento").s, momentoE: T("en un momento").e, cobraArea: T("te cobra el área").s, areaFin: T("te cobra el área").e,
};

// ---------- el día de la casa, minuto a minuto (W) ----------
const REFRI = (m: number) => ((((m - 9) % 42) + 42) % 42 < 16 ? 100 : 0);     // el compresor: 16 min prendido de cada 42
const FOCO = (m: number) => (m < 30 || (m >= 390 && m < 450) || m >= 1140 ? 7 : 0);   // 0:00-0:30, 6:30-7:30, 19:00-24:00
const PLANCHA = (m: number) => (m >= 480 && m < 490 ? 1000 : 0);              // 8:00 a 8:10
const potMin = (m: number) => REFRI(m) + FOCO(m) + PLANCHA(m);
const NIVELES = [24, 48, 96, 288, 1440];
const BLOQUE = 723;                 // el arranque del refri que se mira de cerca: 12:03 a 12:19, 100 W
const C0 = 4217.3;                  // lo que ya marcaba el contador (kWh)
const DT = 1 / 120;

/** Watts que jala la casa cuando el medidor está a la vista. En la escena del disco: foco + refri, y luego la plancha. */
function wCasa(t: number) {
  if (t >= q.medidor - .6 && t < q.ymira - .5) return 107 + 1000 * smooth(prog(t, q.masPot - .05, q.masPot + .45));
  if (t < q.encada) return lerp(1107, 100, smooth(prog(t, q.hablarE - .6, q.encada)));   // el arranque: todo prendido
  return 100;
}
const pulso = (t: number, a: number, d: number) => { const u = (t - a) / d; return u <= 0 || u >= 1 ? 0 : 6 * u * (1 - u) / d; };
/**
 * Vueltas por segundo del disco. Placa: 100 vueltas = 1 kWh (10 Wh por vuelta); de cerca el tiempo corre 100× (P/360).
 * Cuando el contador recibe un área entera (el kilowatt hora, el día), recibe exactamente sus vueltas: 100 y vDia.
 */
function omega(t: number, vDia: number, vFin: number) {
  return wCasa(t) / 360 + 100 * pulso(t, q.eso + .05, 1.7) + vDia * pulso(t, q.esRec - .05, 1.7) + vFin * pulso(t, q.cobraArea - .5, 1.2);
}
type Mundo = { P: Int16Array; tramos: [number, number, number][]; total: number; alt: number[][]; sumas: number[]; rev: Float64Array; vDia: number; vFin: number };
function integra(vDia: number, vFin: number) {
  const n = Math.ceil((DURACION + 1) / DT), rev = new Float64Array(n + 1);
  for (let i = 0; i < n; i++) rev[i + 1] = rev[i] + omega((i + .5) * DT, vDia, vFin) * DT;
  return rev;
}
function vueltas(m: { rev: Float64Array }, t: number) { const x = clamp(t / DT, 0, m.rev.length - 1.001), i = Math.floor(x); return lerp(m.rev[i], m.rev[i + 1], x - i); }
function prepara(): Mundo {
  const P = new Int16Array(1440); for (let k = 0; k < 1440; k++) P[k] = potMin(k);
  let total = 0; for (let k = 0; k < 1440; k++) total += P[k] / 60;
  const tramos: [number, number, number][] = []; let a = 0;
  for (let k = 1; k <= 1440; k++) if (k === 1440 || P[k] !== P[a]) { tramos.push([a, k, P[a]]); a = k; }
  // Rebanadas: la potencia a la mitad de cada una, por lo que duró (en horas). Con 1440 es el área exacta.
  const alt = NIVELES.map((N) => { const w = 1440 / N; return Array.from({ length: N }, (_, i) => P[Math.floor(i * w + w / 2)]); });
  const sumas = alt.map((h, j) => h.reduce((s, p) => s + p * (24 / NIVELES[j]), 0));
  const vDia = total / 10;
  let rev = integra(vDia, 0);
  // El último gesto: la rueda de las décimas cae en su lugar justo al decir «el área».
  const tF = q.cobraArea + .7, v = C0 + vueltas({ rev }, tF) / 100, meta = Math.ceil(v * 10 + .3) / 10;
  const vFin = (meta - v) * 100;
  rev = integra(vDia, vFin);
  return { P, tramos, total, alt, sumas, rev, vDia, vFin };
}
const kwhEn = (m: Mundo, t: number) => C0 + vueltas(m, t) / 100;

// ---------- utilidades ----------
function ventana(t: number, a: number, b: number, fi = .35, fo = .35) { return smooth(prog(t, a - fi, a)) * (1 - smooth(prog(t, b, b + fo))); }
function linea(c: Ctx, ax: number, ay: number, bx: number, by: number) { c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.stroke(); }
function redondo(c: Ctx, x: number, y: number, w: number, h: number, r: number) {
  r = Math.min(r, w / 2, h / 2);
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
const miles = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
function hex(h: string) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function mezcla(a: string, b: string, k: number) { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], clamp(k)))).join(",")})`; }
/** Etiqueta en mono con tramos de color: [["7 W", AGUA], [" × 24 h", CREMA]]. */
function rotulo(c: Ctx, partes: [string, string][], x: number, y: number, px: number, alfa: number, alin: "left" | "center" | "right" = "center") {
  if (alfa <= .01) return;
  c.save(); c.globalAlpha = alfa; c.font = mono(px); c.textBaseline = "alphabetic"; c.textAlign = "left";
  const w = partes.reduce((s, [p]) => s + c.measureText(p).width, 0);
  let x0 = alin === "center" ? x - w / 2 : alin === "right" ? x - w : x;
  // Lo que se lee se apaga ANTES de salirse de la zona segura (x 64–976, bajo la cabecera, arriba de 1590): nunca cortado.
  const borde = clamp((1000 - (x0 + w)) / 24) * clamp((x0 - 40) / 24) * clamp((1614 - y) / 24) * clamp((y - px * .75 - 140) / 24);
  if (borde <= .01) { c.restore(); return; }
  c.globalAlpha = alfa * borde;
  for (const [p, col] of partes) { c.fillStyle = col; c.fillText(p, x0, y); x0 += c.measureText(p).width; }
  c.restore();
}
type Clave<V> = { t: number; d: number; v: V };
function claves<V>(t: number, ks: Clave<V>[], mix: (a: V, b: V, k: number) => V): V {
  let v = ks[0].v;
  for (let i = 1; i < ks.length; i++) { if (t < ks[i].t) break; v = mix(v, ks[i].v, ease.inOutCubic(prog(t, ks[i].t, ks[i].t + ks[i].d))); }
  return v;
}

// ---------- el medidor ----------
type Pose = { x: number; y: number; R: number };
const mixPose = (a: Pose, b: Pose, k: number): Pose => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), R: a.R * (b.R / a.R) ** k });

function engrane(c: Ctx, x: number, y: number, r: number, n: number, ang: number) {
  c.save(); c.translate(x, y); c.rotate(ang);
  const g = c.createRadialGradient(-r * .3, -r * .3, r * .1, 0, 0, r);
  g.addColorStop(0, "#9C958B"); g.addColorStop(1, "#4A4640");
  c.fillStyle = g; c.beginPath();
  for (let i = 0; i <= n * 4; i++) {
    const a = i / (n * 4) * 6.2832, rr = (i % 4 === 0 || i % 4 === 1) ? r : r * .84;
    if (i === 0) c.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); else c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  c.closePath(); c.fill();
  c.strokeStyle = "rgba(20,18,16,0.6)"; c.lineWidth = Math.max(1, r * .08);
  for (let k = 0; k < 4; k++) { const a = k * 1.5708; linea(c, Math.cos(a) * r * .25, Math.sin(a) * r * .25, Math.cos(a) * r * .7, Math.sin(a) * r * .7); }
  c.fillStyle = "#211F1C"; c.beginPath(); c.arc(0, 0, r * .22, 0, 6.29); c.fill();
  c.restore();
}

/** Contador de rodillos (odómetro): 5 enteros y las décimas. Los de arriba solo giran cuando el de abajo pasa de 9 a 0. */
function contador(c: Ctx, cx: number, cy: number, dw: number, dh: number, v: number, brilla = 0) {
  const L = [4, 3, 2, 1, 0, -1], gap = dw * .1, punto = dw * .32;
  const W = L.length * dw + (L.length - 1) * gap + punto;
  c.fillStyle = "#040303"; redondo(c, cx - W / 2 - dw * .18, cy - dh * .62, W + dw * .36, dh * 1.24, dw * .12); c.fill();
  if (brilla > .01) luz(c, cx, cy, W * .8, BRASA, .3 * brilla);
  let xx = cx - W / 2;
  L.forEach((p) => {
    if (p === -1) {
      c.fillStyle = rgba(CREMA, .7); c.beginPath(); c.arc(xx + punto * .45 - gap * .5, cy + dh * .32, dw * .06, 0, 6.29); c.fill();
      xx += punto;
    }
    const u = v / 10 ** p, d = Math.floor(u) % 10, f = u - Math.floor(u);
    const roll = p === -1 ? f : clamp((f - (1 - 10 ** (-1 - p))) / 10 ** (-1 - p));
    c.save(); c.beginPath(); c.rect(xx, cy - dh / 2, dw, dh); c.clip();
    const g = c.createLinearGradient(0, cy - dh / 2, 0, cy + dh / 2);
    g.addColorStop(0, "#0A0908"); g.addColorStop(.5, "#2B2723"); g.addColorStop(1, "#0A0908");
    c.fillStyle = g; c.fillRect(xx, cy - dh / 2, dw, dh);
    c.font = mono(dh * .72); c.textAlign = "center"; c.textBaseline = "middle";
    c.fillStyle = p === -1 ? mezcla(BRASA, "#FFD2B4", .25) : BRASA;
    c.fillText(String(d), xx + dw / 2, cy - roll * dh + dh * .05);
    c.fillText(String((d + 1) % 10), xx + dw / 2, cy + (1 - roll) * dh + dh * .05);
    const s = c.createLinearGradient(0, cy - dh / 2, 0, cy + dh / 2);
    s.addColorStop(0, "rgba(0,0,0,0.8)"); s.addColorStop(.28, "rgba(0,0,0,0)"); s.addColorStop(.72, "rgba(0,0,0,0)"); s.addColorStop(1, "rgba(0,0,0,0.8)");
    c.fillStyle = s; c.fillRect(xx, cy - dh / 2, dw, dh);
    c.restore();
    xx += dw + gap;
  });
}

/** El disco de aluminio, visto un poco desde arriba. rev: vueltas acumuladas; w: vueltas por segundo (para el barrido). */
function disco(c: Ctx, cx: number, cy: number, a: number, b: number, g: number, rev: number, w: number) {
  const fi = (rev % 1) * 6.2832, paso = Math.abs(w) * 6.2832 / 30, N = 50, esp = 6.2832 / N;
  // Canto
  const cg = c.createLinearGradient(0, cy, 0, cy + b + g);
  cg.addColorStop(0, "#8A847B"); cg.addColorStop(1, "#211F1C");
  c.fillStyle = cg; c.beginPath(); c.moveTo(cx + a, cy); c.ellipse(cx, cy + g, a, b, 0, 0, Math.PI); c.ellipse(cx, cy, a, b, 0, Math.PI, 0, true); c.closePath(); c.fill();
  // Cara de aluminio cepillado
  const fg = c.createLinearGradient(cx - a, cy - b, cx + a * .6, cy + b);
  fg.addColorStop(0, "#6F6A63"); fg.addColorStop(.42, "#DCD5C9"); fg.addColorStop(.58, "#B2AB9F"); fg.addColorStop(1, "#57534D");
  c.fillStyle = fg; c.beginPath(); c.ellipse(cx, cy, a, b, 0, 0, 6.2832); c.fill();
  c.strokeStyle = "rgba(255,250,240,0.10)"; c.lineWidth = 1;
  for (let k = 1; k < 6; k++) { c.beginPath(); c.ellipse(cx, cy, a * k / 6, b * k / 6, 0, 0, 6.2832); c.stroke(); }
  // Rayitas del borde: nítidas si gira lento, un anillo parejo si va muy rápido.
  const ver = clamp(esp / Math.max(paso, 1e-6));
  if (paso < esp * 1.2) {
    c.strokeStyle = `rgba(28,26,24,${.6 * Math.min(1, ver * 1.1)})`; c.lineWidth = Math.max(1.2, a * .008);
    for (let k = 0; k < N; k++) {
      const an = fi + k * esp, co = Math.cos(an), si = Math.sin(an), l = k % 5 === 0 ? .86 : .91;
      linea(c, cx + co * a * l, cy + si * b * l, cx + co * a * .985, cy + si * b * .985);
    }
  }
  if (paso > esp * .5) {
    c.strokeStyle = `rgba(28,26,24,${.32 * clamp((paso - esp * .5) / esp)})`; c.lineWidth = b * .1;
    c.beginPath(); c.ellipse(cx, cy, a * .935, b * .935, 0, 0, 6.2832); c.stroke();
  }
  // La marca negra (6°): en la cara y en el canto cuando pasa por delante. Rápido, se vuelve una estela.
  const m0 = fi + 1.1, largo = .11 + Math.min(paso, 6.3), am = clamp(.11 / largo + .08);
  c.fillStyle = `rgba(12,11,10,${.95 * am})`;
  c.beginPath();
  const n = 24;
  for (let i = 0; i <= n; i++) { const an = m0 - largo + .11 + (largo) * i / n; c.lineTo(cx + Math.cos(an) * a * .99, cy + Math.sin(an) * b * .99); }
  for (let i = n; i >= 0; i--) { const an = m0 - largo + .11 + (largo) * i / n; c.lineTo(cx + Math.cos(an) * a * .8, cy + Math.sin(an) * b * .8); }
  c.closePath(); c.fill();
  c.beginPath();
  let dentro = false;
  for (let i = 0; i <= n; i++) {
    const an = m0 - largo + .11 + largo * i / n, si = Math.sin(an);
    if (si > 0) { const X = cx + Math.cos(an) * a, Y = cy + si * b; if (!dentro) { c.moveTo(X, Y); dentro = true; } else c.lineTo(X, Y); }
  }
  if (dentro) {
    for (let i = n; i >= 0; i--) { const an = m0 - largo + .11 + largo * i / n, si = Math.sin(an); if (si > 0) c.lineTo(cx + Math.cos(an) * a, cy + si * b + g); }
    c.closePath(); c.fill();
  }
  // Brillo especular que no gira (la luz está quieta): eso hace que se lea como metal.
  luz(c, cx - a * .25, cy - b * .2, a * .5, "#FFF6E8", .18);
}

type OpMed = { a?: number; rev: number; w: number; kwh: number; brillo?: number; aKwh?: number; vueltas?: number; aV?: number; watts?: number; aW?: number; placa?: number };
function medidor(c: Ctx, P: Pose, o: OpMed) {
  const { x, y, R } = P, A = o.a ?? 1;
  if (A <= .01 || y - 1.15 * R > 2000 || y + 1.15 * R < -40) return;
  c.save(); c.globalAlpha = A;
  luz(c, x, y + R * .15, R * 1.9, "#000000", .55);
  const bg = c.createLinearGradient(x - R, y - R, x + R, y + R);
  bg.addColorStop(0, "#827A70"); bg.addColorStop(.45, "#2F2C28"); bg.addColorStop(1, "#100F0E");
  c.fillStyle = bg; c.beginPath(); c.arc(x, y, R * 1.12, 0, 6.29); c.fill();
  c.strokeStyle = rgba("#D8CEBF", .32); c.lineWidth = Math.max(1, R * .008); c.beginPath(); c.arc(x, y, R * 1.112, Math.PI * 1.05, Math.PI * 1.62); c.stroke();
  for (const a of [.785, 2.356, 3.927, 5.498]) {
    const sx = x + Math.cos(a) * R * 1.06, sy = y + Math.sin(a) * R * 1.06, sr = R * .022;
    const sg = c.createRadialGradient(sx - sr * .3, sy - sr * .3, 1, sx, sy, sr); sg.addColorStop(0, "#B8B0A4"); sg.addColorStop(1, "#3A3632");
    c.fillStyle = sg; c.beginPath(); c.arc(sx, sy, sr, 0, 6.29); c.fill();
    c.strokeStyle = "rgba(10,9,8,0.7)"; c.lineWidth = Math.max(1, sr * .25); linea(c, sx - sr * .7, sy, sx + sr * .7, sy);
  }
  const fg = c.createRadialGradient(x, y - R * .35, R * .1, x, y, R * 1.02);
  fg.addColorStop(0, "#27231F"); fg.addColorStop(1, "#0B0A09");
  c.fillStyle = fg; c.beginPath(); c.arc(x, y, R, 0, 6.29); c.fill();
  c.save(); c.beginPath(); c.arc(x, y, R * .995, 0, 6.29); c.clip();

  const dy = y + R * .34, da = R * .64, db = R * .13, dg = R * .035;
  // Bobina de voltaje (detrás, arriba del disco) y la pata de atrás del imán de freno.
  const hierro = (x0: number, y0: number, w: number, h: number) => {
    const hg = c.createLinearGradient(x0, y0, x0 + w, y0 + h); hg.addColorStop(0, "#4B4640"); hg.addColorStop(1, "#191715");
    c.fillStyle = hg; redondo(c, x0, y0, w, h, Math.min(w, h) * .12); c.fill();
  };
  hierro(x - R * .5, dy - db - R * .2, R * .34, R * .17);
  c.strokeStyle = "rgba(255,240,220,0.07)"; c.lineWidth = Math.max(1, R * .004);
  for (let k = 1; k < 8; k++) linea(c, x - R * .5, dy - db - R * .2 + k * R * .021, x - R * .16, dy - db - R * .2 + k * R * .021);
  hierro(x + R * .5, dy - db * .6 - R * .06, R * .28, R * .07);
  // Eje con tornillo sin fin: sus rayas suben al girar; el engrane que lo muerde va 20 veces más lento, y de ahí al contador.
  const ej = c.createLinearGradient(x - R * .02, 0, x + R * .02, 0); ej.addColorStop(0, "#4A4640"); ej.addColorStop(.4, "#CFC8BC"); ej.addColorStop(1, "#3A3632");
  c.fillStyle = ej; c.fillRect(x - R * .018, y - R * .1, R * .036, dy - y + R * .1);
  const sin = (o.rev * 2) % 1;
  c.strokeStyle = "rgba(25,23,21,0.75)"; c.lineWidth = Math.max(1, R * .006);
  for (let k = -1; k < 7; k++) { const yy = y + R * (.02 + (k + 1 - sin) * .026); if (yy < y + R * .0 || yy > y + R * .2) continue; linea(c, x - R * .02, yy + R * .008, x + R * .02, yy - R * .008); }
  engrane(c, x + R * .095, y + R * .08, R * .075, 16, -o.rev / 20 * 6.2832);
  // Placa: de lámina oscura, con la ventanilla del contador.
  const pg = c.createLinearGradient(0, y - R * .76, 0, y - R * .02); pg.addColorStop(0, "#221F1C"); pg.addColorStop(1, "#161412");
  c.fillStyle = pg; redondo(c, x - R * .82, y - R * .76, R * 1.64, R * .74, R * .05); c.fill();
  c.strokeStyle = rgba(CREMA, .1); c.lineWidth = Math.max(1, R * .004); redondo(c, x - R * .82, y - R * .76, R * 1.64, R * .74, R * .05); c.stroke();
  // Lo que se lee del medidor (contador, placa) se apaga antes de que el borde de arriba lo corte.
  const aT = clamp((y - R * .604 - 175) / 25);
  c.globalAlpha = A * aT;
  contador(c, x - R * .06, y - R * .48, R * .135, R * .2, o.kwh, o.aKwh ?? 0);
  c.font = mono(R * .07); c.fillStyle = rgba(CREMA, .75); c.textAlign = "left"; c.textBaseline = "middle";
  if ((o.aKwh ?? 0) > .01) { c.fillStyle = mezcla("#BDB5A8", BRASA, o.aKwh!); }
  c.globalAlpha = A * aT * clamp((990 - (x + R * .63)) / 40); c.fillText("kWh", x + R * .5, y - R * .47); c.globalAlpha = A;
  const pl = o.placa ?? 1;
  if (pl > .01) {
    c.globalAlpha = A * pl * aT; c.font = mono(R * .062); c.fillStyle = rgba(CREMA, .72); c.textAlign = "center";
    c.fillText("100 vueltas = 1 kWh", x, y - R * .12);
    c.globalAlpha = A;
  }
  if ((o.aV ?? 0) > .01) {
    c.globalAlpha = A * o.aV!; c.font = mono(R * .09); c.textAlign = "right"; c.fillStyle = CREMA;
    c.fillText(`vueltas ${o.vueltas ?? 0}`, x - R * .06, y - R * .27);
    c.globalAlpha = A;
  }
  // El disco y, delante, la bobina de corriente y la pata de enfrente del imán de freno.
  disco(c, x, dy, da, db, dg, o.rev, o.w);
  const ej2 = c.createLinearGradient(x - R * .02, 0, x + R * .02, 0); ej2.addColorStop(0, "#4A4640"); ej2.addColorStop(.4, "#D8D1C5"); ej2.addColorStop(1, "#3A3632");
  c.fillStyle = ej2; c.fillRect(x - R * .018, dy - R * .1, R * .036, R * .1);
  c.fillStyle = "#2A2724"; c.beginPath(); c.ellipse(x, dy, R * .05, R * .016, 0, 0, 6.29); c.fill();
  hierro(x - R * .46, dy + db + dg + R * .025, R * .26, R * .12);
  c.strokeStyle = "rgba(255,240,220,0.07)"; c.lineWidth = Math.max(1, R * .004);
  for (let k = 1; k < 6; k++) linea(c, x - R * .46, dy + db + dg + R * .025 + k * R * .02, x - R * .2, dy + db + dg + R * .025 + k * R * .02);
  hierro(x + R * .48, dy + db * .3, R * .3, R * .075);
  if ((o.aW ?? 0) > .01) rotulo(c, [[`${miles(o.watts ?? 0)} W`, AGUA]], x, y + R * .74, R * .1, A * o.aW!, "center");
  c.restore();
  // Vidrio: un reflejo ancho, uno fino y una franja de luz que lo cruza despacio.
  const vg = c.createLinearGradient(x - R, y - R, x + R * .3, y + R * .4);
  vg.addColorStop(0, "rgba(255,248,236,0.11)"); vg.addColorStop(.5, "rgba(255,248,236,0.02)"); vg.addColorStop(1, "rgba(255,248,236,0)");
  c.fillStyle = vg; c.beginPath(); c.arc(x, y, R, 0, 6.29); c.fill();
  if (o.brillo !== undefined) {
    c.save(); c.beginPath(); c.arc(x, y, R, 0, 6.29); c.clip();
    c.translate(x + o.brillo * R * 1.5, y); c.rotate(.5);
    const g = c.createLinearGradient(-R * .3, 0, R * .3, 0);
    g.addColorStop(0, "rgba(255,248,236,0)"); g.addColorStop(.5, "rgba(255,248,236,0.09)"); g.addColorStop(1, "rgba(255,248,236,0)");
    c.fillStyle = g; c.fillRect(-R * .3, -R * 2, R * .6, R * 4); c.restore();
  }
  c.strokeStyle = "rgba(255,248,236,0.17)"; c.lineWidth = R * .012; c.beginPath(); c.arc(x, y, R * .955, Math.PI * 1.08, Math.PI * 1.42); c.stroke();
  c.restore();
}

// ---------- los aparatos de la casa ----------
function foco(c: Ctx, x: number, y: number, s: number, on: number, a = 1) {
  if (a <= .01) return;
  c.save(); c.globalAlpha = a;
  luz(c, x, y - 4 * s, 110 * s, "#000000", .5);
  const pg = c.createLinearGradient(x - 62 * s, 0, x + 62 * s, 0);
  pg.addColorStop(0, "#1E1C1A"); pg.addColorStop(.35, "#5C5751"); pg.addColorStop(1, "#141311");
  c.fillStyle = pg; c.beginPath(); c.ellipse(x, y - 2 * s, 60 * s, 30 * s, 0, Math.PI, 0); c.closePath(); c.fill();
  const tg = c.createLinearGradient(x - 8 * s, 0, x + 8 * s, 0); tg.addColorStop(0, "#3A3632"); tg.addColorStop(.4, "#B7AFA3"); tg.addColorStop(1, "#2A2724");
  c.fillStyle = tg; c.fillRect(x - 7 * s, y - 120 * s, 14 * s, 92 * s);
  c.fillStyle = "#1C1A18"; redondo(c, x - 26 * s, y - 160 * s, 52 * s, 42 * s, 6 * s); c.fill();
  for (let k = 0; k < 3; k++) { c.fillStyle = k % 2 ? "#8D867C" : "#C9C1B5"; c.fillRect(x - 20 * s, y - 174 * s - k * 7 * s, 40 * s, 7 * s); }
  c.fillStyle = mezcla("#9E978C", "#EDE4D2", on); redondo(c, x - 30 * s, y - 206 * s, 60 * s, 18 * s, 6 * s); c.fill();
  const tubo = mezcla("#A9A296", "#FFF4DE", on);
  c.lineCap = "round";
  for (let i = 0; i < 4; i++) {
    const yy = y - 220 * s - i * 22 * s;
    c.strokeStyle = mezcla("#5E5952", "#E8D8BC", on); c.lineWidth = 15 * s; c.beginPath(); c.ellipse(x, yy + 2 * s, 30 * s, 8 * s, -.1, .1, Math.PI - .1); c.stroke();
    c.strokeStyle = tubo; c.lineWidth = 12 * s; c.beginPath(); c.ellipse(x, yy, 30 * s, 8 * s, -.1, .1, Math.PI - .1); c.stroke();
  }
  c.strokeStyle = tubo; c.lineWidth = 12 * s; c.beginPath(); c.arc(x, y - 290 * s, 16 * s, Math.PI * 1.05, Math.PI * 1.95); c.stroke();
  if (on > .01) { luz(c, x, y - 250 * s, 330 * s, "#FFE3B8", .42 * on); luz(c, x, y - 255 * s, 80 * s, "#FFF7EA", .7 * on); }
  c.restore();
}

function refri(c: Ctx, x: number, y: number, s: number, on: number, t: number, a = 1) {
  if (a <= .01) return;
  const w = 180 * s, h = 330 * s, tiembla = on > .5 ? (Math.sin(t * 97) * .9 + Math.sin(t * 61) * .6) * s * on : 0;
  c.save(); c.globalAlpha = a; c.translate(tiembla, 0);
  luz(c, x, y - 4 * s, 170 * s, "#000000", .55);
  const g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
  g.addColorStop(0, "#58534C"); g.addColorStop(.22, "#A59D91"); g.addColorStop(.6, "#857E74"); g.addColorStop(1, "#3B3733");
  c.fillStyle = g; redondo(c, x - w / 2, y - h, w, h - 12 * s, 16 * s); c.fill();
  c.fillStyle = "#151311"; c.fillRect(x - w / 2 + 14 * s, y - 13 * s, 20 * s, 13 * s); c.fillRect(x + w / 2 - 34 * s, y - 13 * s, 20 * s, 13 * s);
  c.fillStyle = "rgba(10,9,8,0.75)"; c.fillRect(x - w / 2 + 3 * s, y - h + h * .34, w - 6 * s, 4 * s);
  c.fillStyle = "#24211E"; redondo(c, x + w / 2 - 30 * s, y - h + 34 * s, 10 * s, 58 * s, 5 * s); c.fill(); redondo(c, x + w / 2 - 30 * s, y - h + h * .34 + 22 * s, 10 * s, 92 * s, 5 * s); c.fill();
  c.strokeStyle = "rgba(10,9,8,0.55)"; c.lineWidth = 3 * s;
  for (let k = 0; k < 4; k++) linea(c, x - w / 2 + 20 * s, y - 24 * s - k * 7 * s, x + w / 2 - 20 * s, y - 24 * s - k * 7 * s);
  c.fillStyle = "rgba(255,250,240,0.08)"; c.fillRect(x - w / 2 + 8 * s, y - h + 10 * s, 6 * s, h - 40 * s);
  c.restore();
}

function plancha(c: Ctx, x: number, y: number, s: number, on: number, t: number, dx: number, a = 1) {
  if (a <= .01) return;
  c.save(); c.globalAlpha = a;
  const yt = y - 78 * s;
  luz(c, x, y - 4 * s, 160 * s, "#000000", .45);
  c.strokeStyle = "#2E2A26"; c.lineWidth = 7 * s; c.lineCap = "round";
  linea(c, x - 85 * s, y, x + 55 * s, yt + 6 * s); linea(c, x + 85 * s, y, x - 55 * s, yt + 6 * s);
  const tg = c.createLinearGradient(0, yt - 12 * s, 0, yt + 6 * s); tg.addColorStop(0, "#5B554E"); tg.addColorStop(1, "#24211E");
  c.fillStyle = tg; c.beginPath();
  c.moveTo(x - 165 * s, yt - 3 * s); c.quadraticCurveTo(x - 150 * s, yt - 14 * s, x - 110 * s, yt - 14 * s); c.lineTo(x + 140 * s, yt - 14 * s);
  c.quadraticCurveTo(x + 150 * s, yt - 14 * s, x + 150 * s, yt - 4 * s); c.lineTo(x + 150 * s, yt + 4 * s); c.lineTo(x - 150 * s, yt + 4 * s); c.closePath(); c.fill();
  const ix = x + dx, iy = yt - 14 * s;
  const sg = c.createLinearGradient(0, iy - 12 * s, 0, iy); sg.addColorStop(0, "#E2DBCF"); sg.addColorStop(1, "#7C776F");
  c.fillStyle = sg; c.beginPath(); c.moveTo(ix - 100 * s, iy); c.lineTo(ix + 80 * s, iy); c.lineTo(ix + 82 * s, iy - 11 * s); c.lineTo(ix - 86 * s, iy - 11 * s); c.closePath(); c.fill();
  const bg = c.createLinearGradient(ix - 90 * s, iy - 70 * s, ix + 80 * s, iy); bg.addColorStop(0, "#B3AA9D"); bg.addColorStop(.5, "#6F685F"); bg.addColorStop(1, "#2E2A26");
  c.fillStyle = bg; c.beginPath(); c.moveTo(ix - 88 * s, iy - 11 * s);
  c.quadraticCurveTo(ix - 30 * s, iy - 62 * s, ix + 40 * s, iy - 60 * s); c.quadraticCurveTo(ix + 82 * s, iy - 56 * s, ix + 82 * s, iy - 11 * s); c.closePath(); c.fill();
  c.strokeStyle = "#3A352F"; c.lineWidth = 15 * s; c.beginPath();
  c.moveTo(ix - 40 * s, iy - 50 * s); c.quadraticCurveTo(ix - 10 * s, iy - 112 * s, ix + 52 * s, iy - 104 * s); c.quadraticCurveTo(ix + 72 * s, iy - 98 * s, ix + 64 * s, iy - 58 * s); c.stroke();
  c.strokeStyle = "rgba(255,248,236,0.16)"; c.lineWidth = 4 * s; c.beginPath(); c.moveTo(ix - 30 * s, iy - 62 * s); c.quadraticCurveTo(ix - 4 * s, iy - 112 * s, ix + 46 * s, iy - 106 * s); c.stroke();
  const dg = c.createRadialGradient(ix + 18 * s, iy - 34 * s, 1, ix + 22 * s, iy - 30 * s, 13 * s); dg.addColorStop(0, "#D9D2C6"); dg.addColorStop(1, "#4A453F");
  c.fillStyle = dg; c.beginPath(); c.arc(ix + 22 * s, iy - 30 * s, 12 * s, 0, 6.29); c.fill();
  c.strokeStyle = "#1E1C1A"; c.lineWidth = 5 * s; c.beginPath(); c.moveTo(ix + 82 * s, iy - 20 * s); c.quadraticCurveTo(ix + 140 * s, iy - 10 * s, ix + 150 * s, iy + 60 * s); c.stroke();
  // Vapor: bocanadas que salen por enfrente y suben.
  if (on > .01) {
    for (let k = 0; k < 7; k++) {
      const f = ((t * .9 + k / 7) % 1 + 1) % 1, r = (9 + f * 30) * s;
      c.fillStyle = rgba(CREMA, .2 * (1 - f) * on * smooth(f * 6));
      c.beginPath(); c.arc(ix - 75 * s - f * 40 * s + Math.sin(k * 2.3 + t * 2) * 8 * s, iy - 8 * s - f * 150 * s, r, 0, 6.29); c.fill();
    }
  }
  c.restore();
}

function reloj(c: Ctx, x: number, y: number, r: number, horas: number, a: number, seg = -1, aMin = 1) {
  if (a <= .01) return;
  c.save(); c.globalAlpha = a;
  luz(c, x, y + r * .1, r * 1.8, "#000000", .45);
  const g = c.createRadialGradient(x - r * .3, y - r * .3, r * .1, x, y, r * 1.1); g.addColorStop(0, "#77706A"); g.addColorStop(1, "#1C1A18");
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r * 1.1, 0, 6.29); c.fill();
  c.fillStyle = "#14120F"; c.beginPath(); c.arc(x, y, r, 0, 6.29); c.fill();
  for (let k = 0; k < 12; k++) {
    const an = k / 12 * 6.2832; c.strokeStyle = rgba(CREMA, k % 3 === 0 ? .85 : .45); c.lineWidth = k % 3 === 0 ? r * .05 : r * .025;
    linea(c, x + Math.sin(an) * r * .78, y - Math.cos(an) * r * .78, x + Math.sin(an) * r * .92, y - Math.cos(an) * r * .92);
  }
  const ah = (horas % 12) / 12 * 6.2832, am = (horas % 1) * 6.2832;
  c.strokeStyle = CREMA; c.lineCap = "round";
  c.lineWidth = r * .08; linea(c, x, y, x + Math.sin(ah) * r * .5, y - Math.cos(ah) * r * .5);
  if (aMin > .01) { c.globalAlpha = a * aMin; c.lineWidth = r * .05; linea(c, x, y, x + Math.sin(am) * r * .78, y - Math.cos(am) * r * .78); c.globalAlpha = a; }
  if (seg >= 0) { const as = seg / 60 * 6.2832; c.strokeStyle = rgba(CREMA, .55); c.lineWidth = r * .018; linea(c, x - Math.sin(as) * r * .15, y + Math.cos(as) * r * .15, x + Math.sin(as) * r * .86, y - Math.cos(as) * r * .86); }
  c.fillStyle = CREMA; c.beginPath(); c.arc(x, y, r * .07, 0, 6.29); c.fill();
  c.strokeStyle = "rgba(255,248,236,0.14)"; c.lineWidth = r * .03; c.beginPath(); c.arc(x, y, r * .97, Math.PI * 1.1, Math.PI * 1.45); c.stroke();
  c.restore();
}

/** Un gabinete de servidores con sus luces. (x, y): esquina de abajo a la izquierda. */
function rack(c: Ctx, x: number, y: number, w: number, h: number, t: number, sem: number, a = 1) {
  if (a <= .01 || h < .6) return;
  c.save(); c.globalAlpha = a;
  if (h < 5) { c.fillStyle = "#1B1917"; c.fillRect(x, y - h, w, Math.max(h - .5, .6)); const r = azar(sem); if (r() < .7) { c.fillStyle = rgba(CREMA, .5 + .5 * Math.sin(t * (3 + r() * 6) + r() * 6)); c.fillRect(x + w * (.55 + r() * .35), y - h * .6, 2, Math.max(1, h * .3)); } c.restore(); return; }
  const g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, "#2C2926"); g.addColorStop(.5, "#1A1816"); g.addColorStop(1, "#0E0D0C");
  c.fillStyle = g; c.fillRect(x, y - h, w, h);
  c.strokeStyle = rgba(CREMA, .12); c.lineWidth = 1; c.strokeRect(x + .5, y - h + .5, w - 1, h - 1);
  const n = Math.max(1, Math.min(10, Math.floor(h / 9))), uh = (h - 6) / n, r = azar(sem);
  for (let i = 0; i < n; i++) {
    const uy = y - h + 3 + i * uh;
    c.fillStyle = "#121110"; c.fillRect(x + w * .06, uy + uh * .12, w * .88, uh * .76);
    for (let k = 0; k < 3; k++) {
      const on = Math.sin(t * (2 + r() * 9) + r() * 6.28) > -.2 ? 1 : .2;
      const lx = x + w * (.66 + k * .09), ly = uy + uh * .5;
      c.fillStyle = rgba(CREMA, .85 * on); c.fillRect(lx, ly - Math.max(1, uh * .08), Math.max(1.5, w * .035), Math.max(1.5, uh * .16));
    }
    c.fillStyle = "rgba(255,250,240,0.05)"; c.fillRect(x + w * .08, uy + uh * .2, w * .4, Math.max(1, uh * .08));
  }
  c.restore();
}

// ---------- la gráfica: horas a lo ancho, watts a lo alto ----------
type Vista = { kx: number; ky: number; hf: number; xf: number; oy: number };
const X = (v: Vista, h: number) => v.xf + (h - v.hf) * v.kx;
const Y = (v: Vista, p: number) => v.oy - p * v.ky;
const hDe = (v: Vista, x: number) => v.hf + (x - v.xf) / v.kx;
const mixVista = (a: Vista, b: Vista, k: number): Vista => ({ kx: a.kx * (b.kx / a.kx) ** k, ky: a.ky * (b.ky / a.ky) ** k, hf: lerp(a.hf, b.hf, k), xf: lerp(a.xf, b.xf, k), oy: lerp(a.oy, b.oy, k) });

function caminoDia(c: Ctx, m: Mundo, v: Vista, h0: number, h1: number, cerrado: boolean) {
  c.beginPath(); let primero = true;
  for (const [ma, mb, p] of m.tramos) {
    const ha = ma / 60, hb = mb / 60; if (hb < h0 || ha > h1) continue;
    const xa = X(v, Math.max(ha, h0)), xb = X(v, Math.min(hb, h1)), y = Y(v, p);
    if (primero) { if (cerrado) c.moveTo(xa, v.oy); c.lineTo(xa, y); primero = false; } else c.lineTo(xa, y);
    c.lineTo(xb, y);
  }
  if (cerrado && !primero) { c.lineTo(X(v, h1), v.oy); c.closePath(); }
}
function curvaDia(c: Ctx, m: Mundo, v: Vista, hasta: number, a: number, grosor = 4) {
  if (a <= .01) return;
  const h0 = Math.max(0, hDe(v, -30)), h1 = Math.min(hasta, 24, hDe(v, 1110)); if (h1 <= h0) return;
  c.save(); c.globalAlpha = a; c.strokeStyle = AGUA; c.lineWidth = grosor; c.lineJoin = "round";
  caminoDia(c, m, v, h0, h1, false); c.stroke(); c.restore();
}
function areaDia(c: Ctx, m: Mundo, v: Vista, desde: number, hasta: number, a: number, alfa = .5) {
  if (a <= .01) return;
  const h0 = Math.max(desde, 0, hDe(v, -30)), h1 = Math.min(hasta, 24, hDe(v, 1110)); if (h1 <= h0) return;
  c.save(); c.globalAlpha = a; c.fillStyle = rgba(BRASA, alfa); caminoDia(c, m, v, h0, h1, true); c.fill(); c.restore();
}
function ejes(c: Ctx, v: Vista, a: number, o: { horas?: number; watts?: number; h1?: number; aLab?: number } = {}) {
  if (a <= .01) return;
  c.save(); c.globalAlpha = a;
  const x0 = Math.max(-20, X(v, 0)), x1 = Math.min(1100, X(v, o.h1 ?? 24));
  c.strokeStyle = rgba(CREMA, .55); c.lineWidth = 3; linea(c, x0, v.oy, x1, v.oy);
  const hs = o.horas ?? 1;
  if (hs > .01) {
    const paso = v.kx > 60 ? 3 : 6;
    for (let h = 0; h <= 24; h += paso) {
      const x = X(v, h); if (x < 40 || x > 1040) continue;
      c.strokeStyle = rgba(CREMA, .45); c.lineWidth = 2; linea(c, x, v.oy, x, v.oy + 12);
      const txt = `${h} h`; c.font = mono(40); const w = c.measureText(txt).width;
      const xx = clamp(x, 64 + w / 2, 976 - w / 2);
      c.globalAlpha = a * hs * clamp(1 - Math.abs(xx - x) / 12); c.fillStyle = rgba(CREMA, .7); c.textAlign = "center"; c.textBaseline = "alphabetic"; c.fillText(txt, xx, v.oy + 58);
      c.globalAlpha = a;
    }
  }
  const ws = o.watts ?? 0;
  if (ws > .01) {
    const xa = X(v, 0); c.globalAlpha = a * ws;
    c.strokeStyle = rgba(CREMA, .5); c.lineWidth = 3; linea(c, xa, v.oy, xa, Y(v, 1000));
    for (let p = 100; p <= 1000; p += 100) { c.lineWidth = p % 500 ? 2 : 3; linea(c, xa, Y(v, p), xa + (p % 500 ? 10 : 18), Y(v, p)); }
    c.font = mono(40); c.fillStyle = rgba(CREMA, .7); c.textAlign = "left"; c.textBaseline = "middle";
    c.globalAlpha = a * ws * (o.aLab ?? 1) * clamp((xa + 26 - 64) / 30);
    c.fillText("1,000 W", xa + 26, Y(v, 1000)); c.fillText("500 W", xa + 26, Y(v, 500));
  }
  c.restore();
}
/** Rebanadas: nivel continuo (0 → 24 rebanadas … 4 → 1440). sube(i) da cuánto ha subido cada una (0-1). */
function rebanadas(c: Ctx, m: Mundo, v: Vista, nivel: number, a: number, sube: (i: number, n: number) => number, luzHasta = -1) {
  if (a <= .01) return;
  const i0 = Math.min(3, Math.floor(nivel)), k = nivel >= 4 ? 1 : nivel - i0;
  const usa = k > 0 ? i0 + 1 : i0, N = NIVELES[usa], Np = NIVELES[i0], w = 24 / N;
  const sep = clamp((w * v.kx - 2.5) / 9) * .5;
  c.save(); c.globalAlpha = a;
  for (let j = 0; j < N; j++) {
    const xa = X(v, j * w), xb = X(v, (j + 1) * w); if (xb < -10 || xa > 1090) continue;
    const padre = m.alt[i0][Math.floor(j * Np / N)], propia = m.alt[usa][j];
    const hgt = lerp(padre, propia, ease.inOutCubic(k)) * sube(j, N); if (hgt <= .01) continue;
    const y = Y(v, hgt), brilla = luzHasta >= 0 && j < luzHasta ? 1 : 0;
    c.fillStyle = rgba(BRASA, .42 + .25 * brilla); c.fillRect(xa, y, xb - xa + .6, v.oy - y);
    c.strokeStyle = AGUA; c.lineWidth = 3; linea(c, xa, y, xb, y);
    if (sep > .01) { c.strokeStyle = rgba("#1A0C06", sep * 1.4); c.lineWidth = 1.5; linea(c, xa, v.oy, xa, y + 2); }
  }
  c.restore();
}

const nivelEn = (t: number) => ease.inOutCubic(prog(t, q.delgados + .1, q.delgados + .55)) + ease.inOutCubic(prog(t, q.delgados + .6, q.delgados + 1.05)) +
  ease.inOutCubic(prog(t, q.delgados + 1.1, q.delgados + 1.55)) + ease.inOutCubic(prog(t, q.delgadosE - .2, q.esInt - .05));
const barridoEn = (t: number) => Math.floor(25 * prog(t, q.sumar - .05, q.sumarE + .5));

// ---------- cámaras ----------
/** Cuánto sube la cámara de la casa: arriba está el medidor (2000 px sobre el piso). */
function sube(t: number) {
  let s = 1520 * (1 - ease.inOutCubic(prog(t, q.encada - .15, q.casa + .25)));
  s += 1400 * ease.inOutCubic(prog(t, q.eso - .1, q.eso + .8)) * (1 - ease.inOutCubic(prog(t, q.ycomo - .5, q.ycomo + .45)));
  s += 1400 * ease.inOutCubic(prog(t, q.esRec - .05, q.esRec + .85));
  return s;
}
const H_PLUMA = (t: number) => 24 * ease.inOutSine(prog(t, q.dibuja + .25, q.sube + .25));
const HB0 = BLOQUE / 60;
const KY = .8;   // px por watt en la casa y en la gráfica del día: la casa llega a 1,107 W (plancha + refri + foco)
function vistaCasa(t: number): Vista {
  const oy = 1240 + sube(t);
  const lleno: Vista = { kx: 36.6, ky: KY, hf: 0, xf: 98, oy };
  const pluma: Vista = { kx: 110, ky: KY, hf: H_PLUMA(t), xf: 620, oy };
  const bloque: Vista = { kx: 640, ky: 2.2, hf: HB0 + 8 / 60, xf: 540, oy };
  const grande: Vista = { kx: 300, ky: .9, hf: HB0, xf: 390, oy };
  const espiga: Vista = { kx: 120, ky: .95, hf: 8.1, xf: 560, oy: oy + 40 };           // la plancha de cerca: un instante
  const lleno2: Vista = { kx: 40, ky: .86, hf: 12, xf: 540, oy: oy + 30 };            // «el área bajo tu curva», más cerca
  const espiga2: Vista = { kx: 165, ky: 1.0, hf: 8.12, xf: 560, oy: oy + 70 };
  const grande2: Vista = { kx: 340, ky: 1.0, hf: HB0 + .5, xf: 540, oy: oy + 60 };       // el kilowatt hora, más cerca
  const paseo: Vista = { kx: 62, ky: KY, hf: lerp(4, 20, ease.inOutSine(prog(t, q.nunca - .4, q.partir))), xf: 540, oy };
  const sigue: Vista = { kx: 80, ky: KY, hf: clamp((t - q.multi - .05) / .085 + .5, 6.75, 17.25), xf: 540, oy };
  const fina: Vista = { kx: 230 + 90 * prog(t, q.delgados, q.esInt), ky: KY, hf: 8.15, xf: 540, oy };                         // las rebanadas alrededor de la plancha
  return claves(t, [
    { t: 0, d: 0, v: lleno },
    { t: q.dibuja - .15, d: .7, v: pluma },
    { t: q.sube - .15, d: .95, v: lleno },
    { t: q.pero - 1.2, d: 2.6, v: espiga },
    { t: q.pero + 1.35, d: 1.2, v: espiga2 },
    { t: q.energia - .2, d: 1.1, v: lleno },
    { t: q.porT - .45, d: 1.0, v: bloque },
    { t: q.milW - .25, d: 1.5, v: grande },
    { t: q.kwh - .2, d: 1.6, v: grande2 },
    { t: q.ycomo - .45, d: 1.0, v: lleno },
    { t: q.nunca - .4, d: .6, v: paseo },
    { t: q.partir - .25, d: .6, v: lleno },
    { t: q.multi - .1, d: .7, v: sigue },
    { t: q.sumar - .35, d: .7, v: lleno },
    { t: q.delgados - .55, d: 1.7, v: fina },
    { t: q.esInt - .2, d: .9, v: lleno },
    { t: q.area - .8, d: 2.4, v: lleno2 },
  ], mixVista);
}
/** Mezcla dos vistas dejando quieto en pantalla (casi) un punto del mundo: el zoom se hace alrededor de él. */
function mixAncla(A: Vista, B: Vista, k: number, h: number, p: number): Vista {
  if (k <= 0) return A; if (k >= 1) return B;
  const kx = A.kx * (B.kx / A.kx) ** k, ky = A.ky * (B.ky / A.ky) ** k;
  const sx = lerp(X(A, h), X(B, h), k), sy = lerp(Y(A, p), Y(B, p), k);
  return { kx, ky, hf: h, xf: sx, oy: sy + p * ky };
}
/** La cámara de la casa: va a cada aparato cuando se nombra. (x, y) del mundo al centro, z de acercamiento. */
type Cam = { x: number; y: number; z: number };
const mixCam = (a: Cam, b: Cam, k: number): Cam => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), z: a.z * (b.z / a.z) ** k });
function camCasa(t: number): Cam {
  return claves(t, [
    { t: 0, d: 0, v: { x: 540, y: 960, z: 1 } },
    { t: q.casa + .3, d: 1.5, v: { x: 540, y: 1060, z: 1.1 } },
    { t: q.semide - .05, d: .9, v: { x: 540, y: 960, z: 1 } },
    { t: q.foco - .55, d: 1.3, v: { x: 200, y: 1110, z: 1.75 } },
    { t: q.foco + .75, d: 1.5, v: { x: 210, y: 1090, z: 1.95 } },
    { t: q.refri - .35, d: 1.0, v: { x: 430, y: 1080, z: 1.55 } },
    { t: q.refri + .65, d: 1.4, v: { x: 445, y: 1065, z: 1.7 } },
    { t: q.plancha - .3, d: .9, v: { x: 800, y: 1110, z: 1.5 } },
    { t: q.mil - .3, d: 1.1, v: { x: 540, y: 960, z: 1 } },
    { t: q.mientras + .2, d: 1.0, v: { x: 700, y: 960, z: 1.12 } },
    { t: q.dibuja - .8, d: .8, v: { x: 540, y: 960, z: 1 } },
  ], mixCam);
}
/** Qué tan lejos del borde queda un rótulo (en el mundo de la casa) una vez visto por la cámara: 0 al tocarlo. */
function aBorde(cam: Cam, x0: number, x1: number, yTop: number) {
  const sx0 = (x0 - cam.x) * cam.z + 540, sx1 = (x1 - cam.x) * cam.z + 540, sy = (yTop - cam.y) * cam.z + 960;
  return clamp(Math.min(sx0 - 64, 976 - sx1, sy - 195) / 30);
}
function poseMedidor(t: number): Pose {
  if (t < q.encada - .15) {
    // Arranca pegada al contador (las décimas rodando) y se aleja hasta ver el medidor entero.
    const k = ease.outCubic(prog(t, 0, 3.4));
    return { x: 540, y: lerp(820 + .48 * 900, 760, k), R: lerp(900, 360, k) + Math.max(0, t - 3.4) * 30 };
  }
  if (t < q.esRec + .9) {
    const R0 = 360 + (q.encada - .15 - 3.4) * 30;
    const cerca = 80 * smooth(prog(t, q.eso + .5, q.ycomo - .3)) * (1 - smooth(prog(t, q.ycomo - .3, q.ycomo + .4)));
    return { x: 540, y: 1240 + sube(t) - 2000 + cerca * .6, R: lerp(R0, 330, ease.inOutCubic(prog(t, q.encada - .15, q.casa + .25))) + cerca };
  }
  if (t < q.cuando) {
    return claves(t, [
      { t: 0, d: 0, v: { x: 540, y: 640, R: 330 } },
      { t: q.esRec + .9, d: 2.2, v: { x: 540, y: 800, R: 430 } },
      { t: q.disquito - .35, d: 1.2, v: { x: 540, y: 610, R: 650 } },
      { t: q.ysu - .25, d: 1.6, v: { x: 540, y: 1010, R: 650 } },
      { t: q.ese2 - .3, d: 1.1, v: { x: 540, y: 790, R: 400 } },
      { t: q.ese2 + 1.25, d: 1.8, v: { x: 540, y: 800, R: 450 } },
    ], mixPose);
  }
  return { x: 540, y: lerp(-900, 580, ease.outCubic(prog(t, q.giganteE + .05, q.compania + 1.0))), R: 300 + Math.max(0, t - q.compania) * 4.5 };
}

// ---------- el cuadro ----------
function dibuja(c: Ctx, t: number, m: Mundo) {
  const s = sube(t);
  const rs = respira(t, 1.5);
  const negro = ventana(t, q.ymira - .48, q.ymira - .06, .28, .2);
  // Un foco ahorrador parpadea al prender y tarda más de un segundo en dar toda su luz.
  const focoOn = t < q.foco + .2 ? 0 : t < q.foco + .5 ? (Math.sin((t - q.foco) * 90) > 0 ? .35 : .07) : .25 + .75 * ease.inOutSine(prog(t, q.foco + .5, q.foco + 1.9));
  const casaA = ventana(t, q.encada - .2, q.medidor + .6, .1, .5);
  fondo(c, t, { gx: rs.x * 3 - t * 12, gy: s * .85 + rs.y * 3, lampara: (1 + focoOn * .22 * (1 - smooth(prog(t, q.dibuja - .2, q.dibuja + .5)))) * (1 - negro * .95), rejilla: 1 - negro });
  c.save();
  c.translate(540, 960); c.rotate(rs.r); c.scale(rs.s, rs.s); c.translate(-540 + rs.x, -960 + rs.y);

  const P = poseMedidor(t), w = omega(t, m.vDia, m.vFin), rev = vueltas(m, t), kwh = kwhEn(m, t);
  const v = vistaCasa(t), piso = v.oy;

  // ===== La casa (de «en cada instante» a «es tu recibo») =====
  if (casaA > .01) {
    // El cable baja del medidor al piso; el piso es el mismo cable, y luego el eje del tiempo.
    const aCable = casaA * (1 - smooth(prog(t, q.casa + .2, q.semide)));
    if (aCable > .01) {
      c.save(); c.globalAlpha = aCable; c.lineCap = "round";
      c.strokeStyle = "#0B0A09"; c.lineWidth = 16; linea(c, 540, P.y + P.R * 1.1, 540, piso - 10);
      c.strokeStyle = rgba("#CFC6B8", .22); c.lineWidth = 3; linea(c, 535, P.y + P.R * 1.1, 535, piso - 10);
      // Lo que jala la casa sube por el cable: rayitas que corren hacia el medidor.
      const flujo = smooth(prog(t, q.foco, q.foco + .6));
      if (flujo > .01) {
        c.strokeStyle = rgba(AGUA, .55 * flujo); c.lineWidth = 6;
        const vel = 60 + 900 * smooth(prog(t, q.mil - .1, q.mil + .4));
        for (let yy = piso - 30 - ((t * vel) % 80); yy > P.y + P.R * 1.15; yy -= 80) linea(c, 540, yy, 540, yy - 22);
      }
      c.strokeStyle = "#0B0A09"; c.lineWidth = 12; linea(c, 40, piso - 6, 1040, piso - 6);
      c.restore();
    }
    const aEje = casaA * smooth(prog(t, q.dibuja - .3, q.dibuja + .3));
    // La cámara de la casa se acerca a cada aparato cuando se nombra.
    const cam = camCasa(t);
    c.save(); c.translate(540, 960); c.scale(cam.z, cam.z); c.translate(-cam.x, -cam.y);
    const aRegla = casaA * smooth(prog(t, q.semide - .1, q.semide + .5)) * (1 - smooth(prog(t, q.dibuja + .1, q.dibuja + .5)));
    // Regla de watts: sube del piso al decir «se mide en watts».
    if (aRegla > .01) {
      const crece = ease.outCubic(prog(t, q.semide - .05, q.semide + .7));
      const vr: Vista = { ...v, ky: KY * crece };
      ejes(c, vr, aRegla, { horas: 0, watts: crece, aLab: aBorde(cam, 124, 300, Y(vr, 1000) - 22) });
    }
    // Reloj de pared: segundos de verdad mientras se habla del instante; el día entero mientras se dibuja.
    const hReloj = t < q.dibuja + .25 ? 7 + 21 / 60 + t / 3600 : t < q.porT - .5 ? 7 + 21 / 60 + H_PLUMA(t) : HB0 + lerp(0, 1, ease.inOutSine(prog(t, q.durante - .05, q.duranteE + .15)));
    const segs = t < q.dibuja + .25 ? Math.floor(t + 14) % 60 : -1;
    const aReloj = casaA * smooth(prog(t, q.casa + .2, q.casa + .7)) * (1 - ventana(t, q.porT - .5, q.milW - .3, .3, .4)) * (1 - smooth(prog(t, q.ycomo - .5, q.ycomo)));
    const yRel = piso - 600 - 190 * ease.inOutCubic(prog(t, q.milW - .3, q.milW + .5)) * (1 - smooth(prog(t, q.ycomo - .5, q.ycomo)));
    reloj(c, 190, yRel, 72, hReloj, aReloj * aBorde(cam, 110, 270, yRel - 80), segs);

    // Los aparatos, en el piso; cada uno levanta su barra de watts junto a él.
    const aAp = casaA * (1 - smooth(prog(t, q.dibuja - .15, q.dibuja + .35)));
    if (aAp > .01) {
      const entra = (i: number) => ease.outBack(prog(t, q.casa - .2 + i * .18, q.casa + .35 + i * .18), 1.3);
      const refriOn = smooth(prog(t, q.arranca - .05, q.arranca + .25));
      const planchaOn = smooth(prog(t, q.plancha + .1, q.plancha + .5));
      const desliza = Math.sin((t - q.mientras + .3) * 4.2) * 40 * smooth(prog(t, q.mientras - .3, q.mientras + .2));
      const baja = 600 * ease.inCubic(prog(t, q.dibuja - .15, q.dibuja + .45));
      foco(c, 150, piso + (1 - entra(0)) * 420 + baja, .8, focoOn, aAp);
      refri(c, 390, piso + (1 - entra(1)) * 520 + baja, .85, refriOn, t, aAp);
      plancha(c, 820, piso + (1 - entra(2)) * 460 + baja, .85, planchaOn, t, desliza, aAp);
      const barras: [number, number, number, number, "center" | "right" | "left"][] = [
        [236, 7, q.siete - .1, 236, "center"], [492, 100, q.cien - .25, 480, "left"], [958, 1000, q.mil - .1, 976, "right"]];
      barras.forEach(([bx, p, t0, lx, al]) => {
        const k = p > 500 ? ease.outCubic(prog(t, t0, t0 + .55)) : ease.outBack(prog(t, t0, t0 + .45), 1.6);
        if (k <= .001) return;
        const hgt = Math.max(3, p * KY * k), y = piso - hgt;
        c.save(); c.globalAlpha = aAp;
        luz(c, bx, y, 70, AGUA, .3);
        const g = c.createLinearGradient(0, y, 0, piso); g.addColorStop(0, rgba(AGUA, .95)); g.addColorStop(1, rgba(AGUA, .35));
        c.fillStyle = g; c.fillRect(bx - 15, y, 30, hgt);
        c.restore();
        const txt = `${miles(p * Math.min(1, k))} W`; c.font = mono(52); const wt = c.measureText(txt).width;
        const x0 = al === "center" ? lx - wt / 2 : al === "right" ? lx - wt : lx;
        rotulo(c, [[txt, AGUA]], lx, y - 22, 52, aAp * smooth(prog(t, t0 + .05, t0 + .3)) * aBorde(cam, x0, x0 + wt, y - 62), al);
      });
    }
    c.restore();

    // ===== El día dibujado por una pluma, en papel que corre =====
    const aDia = casaA * smooth(prog(t, q.dibuja + .1, q.dibuja + .4)) * (1 - smooth(prog(t, q.esRec + .05, q.esRec + .45)));
    // Lo que se lee en la gráfica se apaga ANTES de que la cámara lo lleve al borde de abajo.
    const aTxt = (1 - ventana(t, q.eso - .3, q.ycomo + .4, .25, .45)) * (1 - smooth(prog(t, q.esRec - .45, q.esRec - .1)));
    if (aDia > .01) {
      ejes(c, v, aEje * aTxt, { horas: 1 - smooth(prog(v.kx, 150, 260)), watts: 1 - smooth(prog(t, q.dibuja + .1, q.dibuja + .5)) * (1 - smooth(prog(t, q.sube, q.bajaE + .5))) });
      const hasta = t < q.sube + .3 ? H_PLUMA(t) : 24;
      // La curva se apaga mientras se mira el kilowatt hora (que no es del día) y vuelve después.
      const aCurva = aDia * (1 - .85 * ventana(t, q.milW - .1, q.ycomo + .1, .5, .7));
      // E: la energía llena el área de izquierda a derecha.
      const hArea = 24 * ease.inOutCubic(prog(t, q.energia - .05, q.energiaE + .3));
      const aArea = aDia * smooth(prog(t, q.energia - .1, q.energia + .1)) * (1 - smooth(prog(t, q.porT - .45, q.porT - .05)));
      areaDia(c, m, v, 0, hArea, aArea, .66);
      // El refri de cerca (E) y el bloque que crece hasta 1000 W durante una hora (F).
      const aBloque = casaA * smooth(prog(t, q.porT - .3, q.porT + .2)) * (1 - smooth(prog(t, q.ycomo - .3, q.ycomo + .3)));
      const pB = lerp(100, 1000, ease.inOutCubic(prog(t, q.milW - .05, q.milW + .7)));
      // El bloque se llena con el tiempo: 16 minutos del refri (la energía crece mientras corre el reloj); luego, una hora.
      const wB = lerp(16 / 60 * ease.inOutSine(prog(t, q.porT + .15, q.porTE + .9)), 1, ease.inOutSine(prog(t, q.durante - .05, q.duranteE + .15)));
      if (aBloque > .01) {
        const xa = X(v, HB0), xb = X(v, HB0 + wB), yb = Y(v, pB);
        const lleno = smooth(prog(t, q.kwh - .1, q.kwh + .3));
        c.save(); c.globalAlpha = aBloque;
        luz(c, (xa + xb) / 2, (yb + piso) / 2, Math.max(120, (piso - yb) * .8), BRASA, .12 + .14 * lleno);
        c.fillStyle = rgba(BRASA, .62 + .25 * lleno); c.fillRect(xa, yb, xb - xa, piso - yb);
        c.strokeStyle = AGUA; c.lineWidth = 5; linea(c, xa, yb, xb, yb);
        c.strokeStyle = rgba(CREMA, .5); c.lineWidth = 2; linea(c, xa, yb, xa, piso); linea(c, xb, yb, xb, piso);
        c.restore();
        const ym = (yb + piso) / 2;
        // Flecha de potencia (AGUA) a la izquierda y de tiempo (CREMA) abajo.
        c.save(); c.globalAlpha = aBloque; c.strokeStyle = AGUA; c.fillStyle = AGUA; c.lineWidth = 4;
        linea(c, xa - 26, piso - 6, xa - 26, yb + 6);
        c.beginPath(); c.moveTo(xa - 26, yb); c.lineTo(xa - 36, yb + 18); c.lineTo(xa - 16, yb + 18); c.closePath(); c.fill();
        c.strokeStyle = CREMA; c.fillStyle = CREMA; linea(c, xa + 4, piso + 30, xb - 6, piso + 30);
        c.beginPath(); c.moveTo(xb, piso + 30); c.lineTo(xb - 18, piso + 20); c.lineTo(xb - 18, piso + 40); c.closePath(); c.fill();
        c.restore();
        const mins = Math.round(wB * 60);
        rotulo(c, [[`${miles(Math.round(pB / 10) * 10)} W`, AGUA]], xa - 44, ym + 18, 50, aBloque * aTxt, "right");
        rotulo(c, [[mins >= 60 ? "1 h" : `${mins} min`, CREMA]], (xa + xb) / 2, piso + 92, 48, aBloque * aTxt, "center");
        const wh = Math.round(pB / 10) * 10 * mins / 60, whTxt = Math.abs(wh - Math.round(wh)) < .05 ? miles(wh) : wh.toFixed(1);
        const aLab = aBloque * aTxt;
        const esKwh = smooth(prog(t, q.kwh + .05, q.kwh + .35));
        rotulo(c, [[`${whTxt} Wh`, BRASA]], xb + 26, ym + 18, 54, aLab * (1 - esKwh), "left");
        if (esKwh > .01) {
          c.save(); c.translate(xb + 26, ym + 18);
          const k = 1 + .25 * Math.exp(-Math.max(0, t - q.kwh - .05) * 5); c.scale(k, k);
          rotulo(c, [["1 kWh", BRASA]], 0, 0, 64, aLab * esKwh, "left"); c.restore();
        }
      }
      curvaDia(c, m, v, hasta, aCurva, 4);
      // La pluma del registrador: su punta deja la tinta.
      const aPluma = aDia * (1 - smooth(prog(t, q.sube + .2, q.sube + .6)));
      if (aPluma > .01) {
        const hp = H_PLUMA(t), xp = X(v, hp), yp = Y(v, m.P[Math.min(1439, Math.floor(hp * 60))]);
        c.save(); c.globalAlpha = aPluma;
        c.strokeStyle = rgba(CREMA, .18); c.lineWidth = 2; linea(c, xp, Y(v, 1080), xp, piso);
        c.fillStyle = "#3A3632"; redondo(c, xp - 18, yp - 60, 36, 46, 8); c.fill();
        c.strokeStyle = rgba(CREMA, .6); c.lineWidth = 3; linea(c, xp, yp - 14, xp, yp);
        luz(c, xp, yp, 50, AGUA, .6); c.fillStyle = AGUA; c.beginPath(); c.arc(xp, yp, 7, 0, 6.29); c.fill();
        c.restore();
      }
      // E: «no te cobra la potencia»: la flecha de un instante (1000 W en la plancha) se tacha.
      const aInst = aDia * ventana(t, q.pero + .1, q.energia + .2, .35, .3);
      if (aInst > .01) {
        const pI = m.P[485], xi = X(v, 8 + 5 / 60), yi = Y(v, pI), tacha = ease.outCubic(prog(t, q.noCobraE - .45, q.noCobraE - .1));
        c.save(); c.globalAlpha = aInst; c.strokeStyle = AGUA; c.fillStyle = AGUA; c.lineWidth = 5;
        linea(c, xi + 22, piso - 4, xi + 22, yi + 14); c.beginPath(); c.moveTo(xi + 22, yi); c.lineTo(xi + 10, yi + 22); c.lineTo(xi + 34, yi + 22); c.closePath(); c.fill();
        c.restore();
        rotulo(c, [[`${miles(pI)} W`, AGUA]], xi + 48, yi + 54, 54, aInst * (1 - .55 * tacha), "left");
        if (tacha > .01) { c.save(); c.globalAlpha = aInst; c.strokeStyle = CREMA; c.lineWidth = 6; c.lineCap = "round"; linea(c, xi + 40, yi + 52, xi + 40 + 200 * tacha, yi + 22); c.restore(); }
      }
      // G-H: rebanadas.
      const aReb = aDia * smooth(prog(t, q.multi - .3, q.multi + .1));
      const nivel = nivelEn(t), barrido = barridoEn(t);
      const subeReb = (j: number, N: number) => N > 24 ? 1 : ease.outBack(prog(t, q.multi + .05 + j * .085, q.multi + .4 + j * .085), 1.4);
      rebanadas(c, m, v, nivel, aReb, subeReb, t < q.delgados ? barrido : -1);
      // La suma avanza rebanada por rebanada: una luz va con ella.
      const aSw = aReb * ventana(t, q.sumar - .05, q.sumarE + .5, .2, .4);
      if (aSw > .01) { const hs = 24 * prog(t, q.sumar - .05, q.sumarE + .5); luz(c, X(v, hs), Y(v, 250), 230, BRASA, .35 * aSw); }
      // «Eso es una integral»: el área entera se enciende y se va apagando.
      const flash = t > q.esInt + .3 ? Math.exp(-(t - q.esInt - .3) * 1.6) * (1 - smooth(prog(t, q.area - .8, q.area - .4))) : 0;
      if (flash > .01) { areaDia(c, m, v, 0, 24, aDia, .45 * flash); luz(c, X(v, 12), Y(v, 120), 520, BRASA, .22 * flash); }
      // Los cortes caen: «partir el tiempo en pedacitos».
      const aCortes = aDia * ventana(t, q.partir, q.multi + 2.4, .2, .5);
      if (aCortes > .01) {
        c.save(); c.globalAlpha = aCortes; c.strokeStyle = rgba(CREMA, .65); c.lineWidth = 3;
        for (let i = 0; i <= 24; i++) {
          const k = ease.outCubic(prog(t, q.partir + .15 + i * .045, q.partir + .45 + i * .045)); if (k <= 0) continue;
          const x = X(v, i), y0 = Y(v, 1080), yk = lerp(y0, piso, k); linea(c, x, y0, x, yk);
          if (k < 1) luz(c, x, yk, 70, "#FFF1DE", .45 * (1 - k));
        }
        c.restore();
      }
      // El área de verdad brilla cuando ya es la integral.
      // «El área bajo tu curva»: una franja de luz la recorre entera, de la medianoche a la medianoche.
      const aBar = ventana(t, q.area - .8, q.esRec - .1, .3, .3);
      if (aBar > .01) {
        const hx = -2 + 28 * ease.inOutSine(prog(t, q.area - .8, q.esRec - .1));
        areaDia(c, m, v, 0, 24, aDia * aBar, .2);
        areaDia(c, m, v, Math.max(0, hx - 2.2), Math.min(24, hx + 2.2), aDia * aBar, .7);
        luz(c, X(v, hx), v.oy - 60, 300, BRASA, .45 * aBar * aDia);
      }
    }
    // La suma: lo que vale lo que ya se sumó. Sobrevive a la gráfica: baja a ponerse bajo el contador.
    const aSuma = smooth(prog(t, q.sumar - .1, q.sumar + .2)) * (1 - smooth(prog(t, q.medidor - .2, q.medidor + .3)));
    if (aSuma > .01) {
      const nivel = nivelEn(t), barrido = barridoEn(t);
      let valor = 0;
      if (t < q.delgados) { for (let i = 0; i < Math.min(24, barrido); i++) valor += m.alt[0][i]; }
      else valor = m.sumas[Math.min(4, Math.floor(clamp(nivel, 0, 4) + .5))];
      const esArea = smooth(prog(t, q.esInt + .2, q.esInt + .5));
      const pega = ease.inOutCubic(prog(t, q.esRec - .05, q.esRec + .85));
      const txt = esArea > .5 ? `área = ${miles(valor)} Wh` : `suma = ${miles(valor)} Wh`;
      c.font = mono(62); const wTx = c.measureText(txt).width;
      const bajo = P.y + P.R * 1.12 + 92, sx = lerp(976 - wTx / 2, 540, pega), sy = Math.max(lerp(300, Math.min(1500, bajo), pega), bajo);   // nunca bajo el medidor
      rotulo(c, [[txt, BRASA]], sx, sy, 62, aSuma, "center");
    }
  }

  // ===== El medidor =====
  // Al final la cámara se acerca despacio al medidor y al renglón, hasta el último cuadro.
  const sM = 1 + .12 * smooth(prog(t, q.compania, DURACION - .4));
  const empuja = (on: boolean) => { if (on) { c.translate(540, 1000); c.scale(sM, sM); c.translate(-540, -1000); } };
  c.save(); empuja(t > q.giganteE - .6);
  const aMed = (1 - smooth(prog(t, q.ymira - .45, q.ymira - .2))) + smooth(prog(t, q.giganteE - .4, q.giganteE));
  if (aMed > .01) {
    const aV = ventana(t, q.ysu - .1, q.ymira - .5, .4, .3);
    const aW = ventana(t, q.disquito + .3, q.ysu - .35, .4, .3);
    const aKwh = Math.max(ventana(t, q.eso, q.ycomo - .3, .3, .4), ventana(t, q.esRec, q.medidor + .2, .3, .5), ventana(t, q.ysu + .3, q.ese2 + 1, .4, .5), ventana(t, q.cobraArea - .2, DURACION, .3, .2));
    medidor(c, P, { a: clamp(aMed) * clamp((P.y - 150) / 400), rev, w, kwh, brillo: ((t * .16 + .3) % 1.7) - .85, aKwh, vueltas: Math.floor(rev - vueltas(m, q.ysu - .2)), aV, watts: wCasa(t), aW, placa: 1 });
    // F: el kilowatt hora sube al contador como un chorro de brasas.
    const aChorro = ventana(t, q.eso - .3, q.eso + 1.6, .2, .4);
    if (aChorro > .01) {
      const r = azar(31), xc = P.x - P.R * .06, yc = P.y - P.R * .48;
      const xb = X(v, HB0 + .5), yb = Y(v, 900);
      for (let i = 0; i < 46; i++) {
        const t0 = q.eso - .25 + r() * 1.1, u = clamp((t - t0) / .75); const dx = (r() - .5) * 220, dyb = r() * 500;
        if (u <= 0 || u >= 1) continue;
        const e = ease.inOutCubic(u), px = lerp(xb + dx, xc + (r() - .5) * 60, e) + Math.sin(u * 3.14) * dx * .4, py = lerp(yb + dyb, yc, e);
        luz(c, px, py, 26, BRASA, .5 * aChorro * Math.sin(u * 3.14));
        c.fillStyle = rgba(BRASA, .9 * aChorro); c.beginPath(); c.arc(px, py, 5, 0, 6.29); c.fill();
      }
    }
    // J: la máquina de integrar: entra potencia por el cable (AGUA), sale energía en el contador (BRASA).
    const aJ = ventana(t, q.ese2 + .85, q.ymira - .55, .3, .25);
    if (aJ > .01) {
      const yb = P.y + P.R * 1.12;
      c.save(); c.globalAlpha = aJ; c.strokeStyle = "#0B0A09"; c.lineWidth = 16; linea(c, 540, yb, 540, 1392);
      c.strokeStyle = rgba(AGUA, .7); c.lineWidth = 6;
      for (let yy = 1392 - ((t * 260) % 70); yy > yb + 10; yy -= 70) linea(c, 540, yy, 540, yy - 24);
      c.restore();
      rotulo(c, [["potencia", AGUA]], 580, 1356, 48, aJ, "left");
      rotulo(c, [["energía", BRASA]], 540, P.y - P.R * 1.12 - 34, 48, aJ, "center");
    }
  }

  c.restore();

  // ===== K: dos áreas iguales, a la misma escala (110 px por hora y 2 px por watt, y la cámara se aleja) =====
  const aK = ventana(t, q.ymira - .1, q.cuando - .25, .15, .4);
  if (aK > .01) {
    const uL = prog(t, q.foco2 + .05, q.todoDiaE + .1), hL = 24 * (.5 * uL + .5 * ease.inOutSine(uL));
    const pN = 1000 * ease.outCubic(prog(t, q.plancha2 - .05, q.diez + .1));
    const k2 = ease.inOutCubic(prog(t, q.gasta - .45, q.plancha2 - .05));
    const k3 = ease.inOutCubic(prog(t, q.diez - .3, q.formas + .3));
    const k4 = smooth(prog(t, q.mismaE + .1, q.cuando + .2));
    // 1: la cámara retrocede para que el día entero del foco quepa (la tira siempre llega a x = 880, bajo el foco).
    const kx1 = Math.min(400, 782 / Math.max(hL, .01));
    const V1: Vista = { kx: kx1, ky: kx1 / 55, hf: 0, xf: 98, oy: 1240 };
    // 2: de cerca, en las 8:00, y una grúa que sube con la aguja de la plancha.
    const V2: Vista = { kx: 110, ky: 2, hf: 8, xf: 400, oy: Math.max(1240, 500 + 2 * pN) };
    // 3: las dos cosas, enteras. 4: un poco más cerca, sobre las dos cimas.
    const V3: Vista = { kx: 36.85, ky: .67, hf: 0, xf: 92, oy: 1240 };
    const V4: Vista = { kx: 36.85 * 1.12, ky: .67 * 1.12, hf: 12, xf: 534, oy: 1240 };
    let vk = mixAncla(V1, V2, k2, 8, 0);
    vk = mixAncla(vk, V3, k3, 8 + 1 / 12, 500);
    vk = mixAncla(vk, V4, k4, 12, 0);
    const abajo = clamp((1380 - (vk.oy + 58)) / 40);
    ejes(c, vk, aK * abajo * smooth(prog(t, q.ymira + .1, q.ymira + .5)), { horas: 1, watts: 0 });
    // La tira del foco: 7 W todo el día. Se corta en 144 pedazos de 10 min que vuelan a apilarse junto a la aguja.
    const yTop = Y(vk, 7);
    const sale = (i: number) => q.misma - .8 + (i / 143) * 1.2;
    c.save(); c.globalAlpha = aK;
    luz(c, X(vk, Math.min(hL, 24)), yTop, 90, BRASA, .35 * (1 - k2) * (hL > .05 && hL < 23.9 ? 1 : 0));
    for (let i = 0; i < 144; i++) {
      const h0 = i / 6; if (h0 >= hL) break;
      const h1 = Math.min(hL, (i + 1) / 6);
      const u = clamp((t - sale(i)) / .6);
      const xa = X(vk, h0), wa = X(vk, h1) - xa, ya = yTop, ha = vk.oy - yTop;
      if (u <= 0) { if (xa < 1090 && xa + wa > -10) { c.fillStyle = rgba(BRASA, .9); c.fillRect(xa, ya, wa + .3, ha); } continue; }
      const e = ease.inOutCubic(u), xd = X(vk, 8 + 1 / 6) + 3, yd = Y(vk, 7 * (i + 1));
      const px = lerp(xa, xd, e), py = lerp(ya, yd, e) - Math.sin(u * Math.PI) * (90 + Math.abs(xd - xa) * .25);
      if (u < 1) luz(c, px + wa / 2, py, 22, BRASA, .4);
      c.fillStyle = rgba(BRASA, .95); c.fillRect(px, py, lerp(wa, X(vk, 8 + 2 / 6) - X(vk, 8 + 1 / 6), e) + .3, ha);
    }
    // La aguja de la plancha: 1000 W durante 10 minutos.
    if (pN > 1) {
      const xa = X(vk, 8), xb = X(vk, 8 + 1 / 6), yb = Y(vk, pN);
      luz(c, (xa + xb) / 2, yb, 110, BRASA, .4);
      c.fillStyle = rgba(BRASA, .95); c.fillRect(xa, yb, xb - xa, vk.oy - yb);
      c.strokeStyle = AGUA; c.lineWidth = 3; linea(c, xa - 2, yb, xb + 2, yb);
    }
    // Las dos alturas, iguales: una raya punteada en la cima cuando ya se apiló todo.
    const iguales = smooth(prog(t, sale(143) + .5, sale(143) + .9));
    if (iguales > .01) {
      c.globalAlpha = aK * iguales; c.strokeStyle = rgba(CREMA, .7); c.lineWidth = 2; c.setLineDash([10, 9]);
      linea(c, X(vk, 8) - 60, Y(vk, 1000), X(vk, 8 + 2 / 6) + 80, Y(vk, 1000)); c.setLineDash([]);
      luz(c, X(vk, 8 + 1 / 6), Y(vk, 1000), 140, BRASA, .35 * iguales * (1 + .3 * Math.sin(t * 5)));
    }
    c.restore();
    // Los objetos: el foco colgado (es la pluma de su tira), un reloj que le da la vuelta al día; luego la plancha en el piso.
    const aObj = aK * (1 - k3);
    if (aObj > .01) {
      const hRel = (tt: number) => {
        const ul = prog(tt, q.foco2 + .05, q.todoDiaE + .1), hl = 24 * (.5 * ul + .5 * ease.inOutSine(ul)), kk = ease.inOutCubic(prog(tt, q.gasta - .45, q.plancha2 - .05));
        return hl + 8 * kk + ease.outCubic(prog(tt, q.plancha2 - .05, q.diezE)) / 6;
      };
      const paso = Math.abs(hRel(t) - hRel(t - 1 / 30));
      reloj(c, 210, 640, 96, hRel(t), aObj * smooth(prog(t, q.ymira + .1, q.ymira + .5)), -1, clamp((.05 - paso) / .03));
      // El foco baja colgado de su cable y se mece; se enciende (un ahorrador tarda un poco en dar toda su luz).
      const aF = aObj * (1 - k2), edad = t - q.ymira;
      if (aF > .01) {
        const baja = ease.outCubic(prog(t, q.ymira, q.ymira + .7)), ang = .22 * Math.exp(-Math.max(0, edad) * 1.1) * Math.sin(Math.max(0, edad) * 3.4);
        const on = smooth(prog(t, q.foco2 - .35, q.foco2 + .45));
        c.save(); c.translate(880, 180); c.rotate(ang);
        const largo = lerp(120, 520, baja);
        c.globalAlpha = aF; c.strokeStyle = "#0B0A09"; c.lineWidth = 6; linea(c, 0, 0, 0, largo);
        c.translate(0, largo); c.rotate(Math.PI); foco(c, 0, 0, .62, on, aF);
        c.restore();
        const xb = 880 + Math.sin(-ang) * (largo + 190);
        if (on > .01) luz(c, xb, 1210, 260, "#FFE3B8", .16 * on * aF);
      }
      const aPl = aObj * k2 * smooth(prog(t, q.plancha2 - .4, q.plancha2));
      if (aPl > .01) plancha(c, X(vk, 10.2), vk.oy, .8 * vk.kx / 110, 1, t, Math.sin((t - q.plancha2) * 4.2) * 30 * vk.kx / 110, aPl);
    }
    // Rótulos. El del foco cuenta las horas que lleva prendido; su ancho se reserva para que «= 168 Wh» no lo mueva.
    const fin1 = smooth(prog(t, q.formas - .1, q.formas + .3));
    c.font = mono(46); const wFoco = c.measureText("foco  7 W × 24 h = 168 Wh").width;
    const aEt1 = aK * smooth(prog(t, q.foco2 + .1, q.foco2 + .4)) * clamp((1400 - (vk.oy + 124)) / 30);
    const xF = 540 - wFoco / 2, yF = vk.oy + 124;
    rotulo(c, [["foco  ", CREMA], ["7 W", AGUA], [` × ${Math.round(hL)} h`, CREMA]], xF, yF, 46, aEt1, "left");
    if (fin1 > .01) { c.font = mono(46); rotulo(c, [[" = 168 Wh", BRASA]], xF + c.measureText("foco  7 W × 24 h").width, yF, 46, aEt1 * fin1, "left"); }
    const aEt2 = aK * smooth(prog(t, q.plancha2 + .1, q.plancha2 + .4));
    if (aEt2 > .01) {
      const xl = X(vk, 8 + 2 / 6) + 34, yl = Math.max(260, Y(vk, pN)) + 40;
      rotulo(c, [["plancha", CREMA]], xl, yl, 44, aEt2, "left");
      rotulo(c, [[`${miles(Math.round(pN / 10) * 10)} W`, AGUA], [" × 10 min", CREMA]], xl, yl + 56, 44, aEt2, "left");
      rotulo(c, [["= 166.7 Wh", BRASA]], xl, yl + 112, 46, aEt2 * fin1, "left");
    }
  }

  // ===== L: la IA. Miles de computadoras, semanas: un área gigante =====
  const aL = ventana(t, q.cuando + .45, q.giganteE + .05, .3, .45);   // se va antes de que baje el medidor: nunca uno encima del otro
  if (aL > .01) {
    const sL = 1 - .14 * ease.inOutSine(prog(t, q.gigante - .3, q.giganteE + .8));
    c.save(); c.translate(540, 760); c.scale(sL, sL); c.translate(-540, -760);
    // Una sola cámara que se aleja: un gabinete, luego miles; días, luego semanas.
    const f = .3 * prog(t, q.cuando, q.miles - .3) + .7 * ease.inOutSine(prog(t, q.miles - .3, q.sumadas + .9));
    const zp = Math.exp(Math.log(1 / 700) * f);
    const zt = Math.exp(Math.log(1 / 16) * f);
    const base = 1240, xT = 80 - 300 * (1 - ease.outCubic(prog(t, q.cuando + .15, q.cuando + .95))), wT = 120, x0 = 222;
    const muchos = smooth(prog(t, q.miles - .6, q.miles + .3));
    const hR = 300 * zp, alto = lerp(300, 940, ease.inOutSine(prog(t, q.miles - .6, q.sumadas + .4))), nR = Math.max(1, alto / hR), top = base - nR * hR;
    const largo = 740 * (.12 * ease.outCubic(prog(t, q.cuando + .2, q.cuando + 1.2)) + .88 * prog(t, q.cuando + 1.2, q.sumadas));
    // De cerca al principio: el gabinete llena el cuadro y la cámara retrocede mientras su área crece al lado.
    const kc = ease.inOutSine(prog(t, q.cuando + .3, q.miles - .1));
    const S = lerp(2.6, 1, kc), axs = lerp(330, 140, kc), ays = lerp(1290, 1240, kc);
    c.save(); c.translate(axs, ays); c.scale(S, S); c.translate(-140, -1240);
    c.save(); c.globalAlpha = aL;
    // El área: cada computadora pone su capa; a lo ancho, el tiempo.
    if (largo > 1) {
      const ondas = (x: number) => Math.sin(x * .021 + t * .8) * 6 + Math.sin(x * .057 - t * 1.3) * 3;
      const g = c.createLinearGradient(0, top, 0, base); g.addColorStop(0, rgba(BRASA, .75)); g.addColorStop(1, rgba(BRASA, .45));
      c.fillStyle = g; c.beginPath(); c.moveTo(x0, base);
      for (let x = 0; x <= largo; x += 8) c.lineTo(x0 + x, top + ondas(x) * clamp(hR / 40 + .3));
      c.lineTo(x0 + largo, base); c.closePath(); c.fill();
      if (hR > 5) {
        c.strokeStyle = rgba("#2A120A", .35 * clamp((hR - 5) / 20)); c.lineWidth = 1.5;
        for (let k = 1; k < nR; k++) { const y = base - k * hR; if (y < top + 4) break; linea(c, x0, y, x0 + largo, y); }
      }
      c.strokeStyle = AGUA; c.lineWidth = 4; c.beginPath();
      for (let x = 0; x <= largo; x += 8) { const y = top + ondas(x) * clamp(hR / 40 + .3); if (x === 0) c.moveTo(x0 + x, y); else c.lineTo(x0 + x, y); }
      c.stroke();
      luz(c, x0 + largo, top, 120, BRASA, .3 * (1 - muchos));
      // «sumadas»: una franja de luz recorre el área de punta a punta.
      const aSw = ventana(t, q.sumadas - .1, q.giganteE + .1, .25, .4);
      if (aSw > .01) {
        const xs = x0 + largo * ease.inOutSine(prog(t, q.sumadas - .1, q.giganteE));
        c.save(); c.beginPath(); c.rect(x0, top - 20, largo, base - top + 20); c.clip();
        luz(c, xs, (top + base) / 2, 330, "#FFD8BE", .3 * aSw); c.restore();
      }
    }
    // El eje del tiempo: marcas de días que se aprietan y se vuelven semanas.
    c.strokeStyle = rgba(CREMA, .55); c.lineWidth = 3; linea(c, x0 - 10, base, x0 + 780, base);
    const pDia = 240 * zt, aDiaM = clamp((pDia - 10) / 30), pSem = pDia * 7;
    for (let k = 0; x0 + k * pDia <= x0 + 760; k++) {
      const sem = k % 7 === 0; const a = sem ? 1 : aDiaM; if (a <= .02) continue;
      c.strokeStyle = rgba(CREMA, (sem ? .6 : .35) * a); c.lineWidth = sem ? 3 : 2; linea(c, x0 + k * pDia, base, x0 + k * pDia, base + (sem ? 20 : 12));
      if (k > 400) break;
    }
    c.restore();
    // Los gabinetes: uno al principio; luego miles, apilados en la torre de la potencia.
    for (let k = 0; k < Math.ceil(nR); k++) {
      const y = base - k * hR; if (y < 200) break;
      const fr = k + 1 > nR ? nR - k : 1;
      if (hR < 1.2) {
        const g = c.createLinearGradient(xT, 0, xT + wT, 0); g.addColorStop(0, "#2C2926"); g.addColorStop(1, "#0E0D0C");
        c.save(); c.globalAlpha = aL; c.fillStyle = g; c.fillRect(xT, Math.max(top, 200), wT, y - Math.max(top, 200));
        const r = azar(77);
        for (let i = 0; i < 260; i++) { const ly = Math.max(top, 200) + r() * (y - Math.max(top, 200)), lx = xT + wT * (.55 + r() * .4), on = Math.sin(t * (2 + r() * 8) + r() * 6.28) > 0; c.fillStyle = rgba(CREMA, on ? .75 : .15); c.fillRect(lx, ly, 2, 2); }
        c.restore(); break;
      }
      rack(c, xT, y, wT, hR * fr - Math.min(2, hR * .08), t, 1000 + k, aL);
    }
    c.restore();
    rotulo(c, [[pSem > 60 && zt < .5 ? "semanas" : "días", CREMA]], 976, ays + 70, 42, aL * smooth(prog(t, q.cuando + .6, q.cuando + 1.1)), "right");
    c.restore();
  }

  // ===== M: el renglón =====
  const aZ = smooth(prog(t, q.compania + .1, q.compania + .5));
  c.save(); empuja(true);
  if (aZ > .01) {
    const R: Trazo[] = [{ s: "E", color: BRASA }, { s: " = ", it: false }, { s: "∫", it: false }, { s: " P", color: AGUA }, { s: " dt", it: true }];
    const cajas = renglon(c, t, q.compania + .25, q.momento + .35, R, 1215, 140, aZ);
    if (cajas.length) {
      const aP = ventana(t, q.momento - .1, q.cobraArea - .2, .25, .4);
      if (aP > .01) {
        const b = cajas[3], x = (b.x0 + b.x1) / 2 + 12, y = 1215 - 45;
        luz(c, x, y, 120, AGUA, .4 * aP); c.save(); c.globalAlpha = aP; c.strokeStyle = AGUA; c.lineWidth = 4; c.beginPath(); c.arc(x, y + 8, 62, 0, 6.29); c.stroke(); c.restore();
      }
      const aA = smooth(prog(t, q.cobraArea - .1, q.cobraArea + .4));
      if (aA > .01) {
        for (const i of [0, 2]) { const b = cajas[i], x = (b.x0 + b.x1) / 2, y = 1215 - 45; luz(c, x, y, 150, BRASA, .45 * aA * (1 + .15 * Math.sin(t * 4))); }
      }
    }
  }
  c.restore();

  // ===== Frases =====
  // Una frase termina de irse antes de que entre la siguiente: nunca dos frases encimadas.
  const frases: [number, number, Parte[], number][] = [
    [1.6, q.hablarE + .25, ["tu recibo te cobra una ", { s: "integral", it: true }], 72],
    [q.casa + .32, q.semide - .15, ["tu casa jala ", { s: "potencia", it: true, color: AGUA }], 74],
    [q.semide, q.foco - .25, ["se mide en ", { s: "watts", it: true, color: AGUA }], 74],
    [q.sale - .1, q.bajaE + .35, ["una curva que ", { s: "sube y baja", it: true, color: AGUA }], 72],
    [q.pero, q.energia - .15, ["no te cobra la ", { s: "potencia", it: true, color: AGUA }], 72],
    [q.energia, q.porT - .15, ["te cobra la ", { s: "energía", it: true }], 74],
    [q.porT, q.milW - .25, [{ s: "energía", it: true }, " = ", { s: "potencia", it: true, color: AGUA }, " × tiempo"], 70],
    [q.kwh - .05, q.eso - .4, ["un ", { s: "kilowatt hora", it: true }], 74],
    [q.partir, q.multi - .15, ["el tiempo, en pedacitos"], 70],
    [q.multi, q.sumar - .1, [{ s: "potencia", it: true, color: AGUA }, " × lo que duró"], 70],
    [q.sumar, q.delgados - .2, ["y se ", { s: "suma", it: true }], 74],
    [q.delgados, q.esInt - .15, ["cada vez más delgados"], 70],
    [q.esInt, q.area - .2, ["eso es una ", { s: "integral", it: true }], 76],
    [q.area, q.esRec - .4, ["el área bajo tu curva"], 70],
    [q.entre, q.ysu - .2, ["más ", { s: "potencia", it: true, color: AGUA }, ", más rápido"], 72],
    [q.ese2 + .85, q.ymira - .6, ["una ", { s: "máquina de integrar", it: true }], 76],
    [q.formas + .3, q.cuando - .45, ["formas distintas, ", { s: "la misma área", it: true }], 70],
    [q.cuando + .1, q.miles - .2, ["¿cuánta ", { s: "energía", it: true }, " gasta entrenar una IA?"], 66],
    [q.miles, q.sumadas - .1, ["miles de computadoras, semanas"], 68],
    [q.sumadas, q.compania - .35, ["un ", { s: "área gigante", it: true }], 78],
    [q.cobraArea, DURACION + 1, ["te cobra ", { s: "el área", it: true }], 84],
  ];
  frases.forEach(([ini, fin, partes, px], i) => {
    const sig = i + 1 < frases.length ? frases[i + 1][0] : Infinity;
    frase(c, t, ini, Math.min(fin, sig - .4), partes, 1480, px);
  });
  c.restore();

  if (negro > .01) { c.fillStyle = `rgba(0,0,0,${negro})`; c.fillRect(0, 0, 1080, 1920); }
  vineta(c, 1);
  const fin = 1 - smooth(prog(t, DURACION - 1.2, DURACION - .1));
  cabecera(c, t, 9, DURACION, (1 - negro) * smooth(prog(t, .15, .7)) * fin);
  if (fin < 1) { c.fillStyle = `rgba(0,0,0,${(1 - fin) * .85})`; c.fillRect(0, 0, 1080, 1920); }
}

export const Pieza: React.FC = () => <Lienzo dibuja={dibuja} preparar={prepara} fondo={FONDO} />;
