// Capítulo 8 de «Cálculo, el idioma del cambio»: el teorema fundamental, con un rodillo de pintura.
// Arquímedes llena su arco de parábola con triángulos, página tras página (1 + ¼ + 1⁄16 + … → 4/3); el libro se aplasta en
// un renglón. Luego una pared de borde irregular y un rodillo de verdad (felpa, armazón de alambre, mango): pinta en BRASA
// franjas de 20 cm, de abajo hacia arriba, y la pintura solo pega donde hay pared, así que cada franja mide lo que la pared
// mide ahí (AGUA). El área pintada se ACUMULA sumando esas alturas (al centímetro): 0.20 m × altura en cada paso, y el
// contador sube justo eso. Su ritmo, en m² por metro de avance, es la altura de la franja: los dos números son el mismo.
// Derivar aprieta cada franja hasta su altura (AGUA); integrar la vuelve a extender (BRASA): una deshace a la otra.
// Cierre: el arco de Arquímedes, f = 1 − x², y la curva F = x − x³/3 que crece a ese ritmo: sube 4/3. Renglón: d/dx ∫ f = f(x).
// Cámara: estenopeica sin cabeceo (las verticales siguen verticales), así la pared se dibuja por columnas con su textura.
import React from "react";
import { azar, resorte } from "../../kit";
import { cue, Lienzo, mono, serif } from "../../marca";
import type { Parte, Trazo } from "../calculo";
import { AGUA, BRASA, cabecera, clamp, CREMA, ease, FONDO, fondo, frase, GRIS, lerp, luz, prog, renglon, respira, rgba, smooth, vibra, vineta } from "../calculo";
import palabras from "./palabras.json";
import duracion from "./duracion.json";

export const DURACION = duracion.dur;
const T = cue(palabras);
type Ctx = CanvasRenderingContext2D;

const q = {
  libro: T("libro").s, curvaE: T("curva").e, hoy: T("hoy").s, rengl: T("renglón").s, renglE: T("renglón").e,
  secreto: T("y el secreto").s, rod1: T("rodillo").s, pintura: T("pintura").s, pinturaE: T("pintura").e,
  esta: T("esta pared").s, baj1: T("aquí es bajita").s, alt1: T("aquí es alta").s, alt1E: T("aquí es alta").e,
  elrod: T("el rodillo avanza").s, avanza: T("avanza").s, que1: T("qué tan rápido crece lo").s, que1E: T("lo pintado", T("qué tan rápido crece lo").i).e,
  pasito: T("en cada pasito").s, franja: T("franja delgada").s, altura1: T("la altura de esa").s, altura2: T("la altura de la pared").s, justo: T("justo ahí").s, justoE: T("justo ahí").e,
  alta2: T("la pared es alta").s, rapido: T("crece rápido").s, baj2: T("donde es bajita").s, despacio: T("despacio").s, despacioE: T("despacio").e,
  osea: T("o sea").s, que2: T("qué tan rápido crece el").s, altura3: T("la altura de la curva").s, curva2E: T("la altura de la curva").e,
  medir: T("medir qué").s, derivar: T("derivar").s, derivarE: T("derivar").e, sumar: T("sumar").s, integrar: T("integrar").s, integrarE: T("integrar").e,
  yel: T("y el rodillo acaba").s, misma: T("misma operación").s, sentidos: T("en sentidos").s, sentidosE: T("contrarios").e, una: T("una deshace").s, otraE: T("a la otra").e,
  sellama: T("se llama el teorema").s, teorema: T("teorema").s, fund: T("fundamental del").s, calcE: T("del cálculo").e, yno: T("no le pusieron").s, presumirE: T("presumir").e,
  antes: T("antes").s, problema: T("problema nuevo").s, genios: T("genios").s, geniosE: T("genios").e,
  despues: T("después").s, basta: T("basta").s, quecurva: T("qué curva").s, ritmoE: T("este ritmo").e, yarea: T("y el área sale").s, solaE: T("casi sola").e,
  newton: T("newton y").s, leibniz: T("leibniz").s, cada: T("cada uno").s, pelearon: T("pelearon").s, primeroE: T("primero").e,
  fin1: T("un rodillo una").s, rod9: T("rodillo", T("un rodillo una").i).s, pared9: T("una pared").s, crece9: T("lo que crece").s, acum9: T("y lo que se acumula").s, acum9E: T("se acumula", T("y lo que se acumula").i).e,
  son: T("son la misma cosa").s, sonE: T("son la misma cosa").e,
};

// ---------- utilidades ----------
function ventana(t: number, a: number, b: number, fi = .35, fo = .35) { return smooth(prog(t, a - fi, a)) * (1 - smooth(prog(t, b, b + fo))); }
function linea(c: Ctx, ax: number, ay: number, bx: number, by: number) { c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.stroke(); }
function redondo(c: Ctx, x: number, y: number, w: number, h: number, r: number) {
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
/** Número con unidad, en mono: la etiqueta que se lee (número de `px`, unidad de 0.66·px, nunca menos de 40). */
function etiqueta(c: Ctx, valor: string, unidad: string, x: number, y: number, px: number, color: string, alfa: number, alin: "left" | "center" | "right" = "center") {
  if (alfa <= .01) return;
  c.save(); c.globalAlpha = alfa; c.textBaseline = "alphabetic";
  const pu = Math.max(40, px * .62);
  c.font = mono(px); const wv = c.measureText(valor).width;
  c.font = mono(pu); const wu = unidad ? c.measureText(unidad).width + px * .2 : 0;
  const x0 = alin === "center" ? x - (wv + wu) / 2 : alin === "right" ? x - wv - wu : x;
  c.textAlign = "left"; c.font = mono(px); c.fillStyle = color; c.fillText(valor, x0, y);
  if (unidad) { c.font = mono(pu); c.fillStyle = rgba(color, .7); c.fillText(unidad, x0 + wv + px * .2, y); }
  c.restore();
}
function rotuloMono(c: Ctx, s: string, x: number, y: number, px: number, alfa: number, alin: CanvasTextAlign = "left", color = CREMA) {
  if (alfa <= .01) return;
  c.save(); c.globalAlpha = alfa; c.font = mono(px); c.fillStyle = color; c.textAlign = alin; c.textBaseline = "alphabetic";
  // @ts-ignore letterSpacing existe en Chrome
  c.letterSpacing = "3px"; c.fillText(s, x, y); c.restore();
}

// ---------- la pared: altura en metros a lo largo de 7.2 m ----------
const L = 7.2, WF = .2, NS = 36, DIAM = .085, R = 240, HCM = 3.3;
const NUDOS: [number, number][] = [[0, 1.4], [.5, 1.05], [1.1, .84], [1.6, .98], [2.1, 1.35], [2.6, 1.9], [3.1, 2.45], [3.6, 2.85], [4.1, 3.0],
  [4.45, 2.82], [4.7, 2.05], [4.95, 1.12], [5.35, .86], [5.85, .92], [6.4, 1.2], [6.9, 1.48], [7.2, 1.55]];
function liso(x: number) {
  const N = NUDOS; x = clamp(x, 0, L);
  let k = 0; while (k < N.length - 2 && x > N[k + 1][0]) k++;
  const m = (i: number) => i <= 0 ? (N[1][1] - N[0][1]) / (N[1][0] - N[0][0]) : i >= N.length - 1 ? (N[i][1] - N[i - 1][1]) / (N[i][0] - N[i - 1][0]) : (N[i + 1][1] - N[i - 1][1]) / (N[i + 1][0] - N[i - 1][0]);
  const h = N[k + 1][0] - N[k][0], s = (x - N[k][0]) / h, s2 = s * s, s3 = s2 * s;
  return (2 * s3 - 3 * s2 + 1) * N[k][1] + (s3 - 2 * s2 + s) * h * m(k) + (-2 * s3 + 3 * s2) * N[k + 1][1] + (s3 - s2) * h * m(k + 1);
}
/** El borde de la pared: la curva lisa más el desportillado de una barda hecha a mano. */
const altura = (x: number) => liso(x) + .03 * Math.sin(x * 11.3 + .7) + .018 * Math.sin(x * 23.7 + 2.1) + .01 * Math.sin(x * 41 + .3);

// ---------- la fábrica de pintura: cuándo pasa el rodillo por cada franja ----------
const TA = q.avanza - .1, TB = q.pasito - .25, TC = q.alta2 - .35;
const P1 = (TB - TA) / 8, P2 = (TC - TB) / 7, P3 = .4;
const INICIO: number[] = [], PERIODO: number[] = [];
{ let s = TA; for (let i = 0; i < NS; i++) { const P = i < 8 ? P1 : i < 15 ? P2 : P3; INICIO.push(s); PERIODO.push(P); s += P; } }
const FIN_PINTA = INICIO[NS - 1] + PERIODO[NS - 1] * .5;
const ZB = DIAM / 2 + .006;

type Mundo = {
  pared: HTMLCanvasElement; pintura: HTMLCanvasElement; agua: HTMLCanvasElement; brillo: HTMLCanvasElement;
  h: number[]; hmax: number[]; acum: number[]; papel: HTMLCanvasElement; felpa: HTMLCanvasElement;
};

function hazRuido(seed: number) {
  const r = azar(seed), N = 256, g = new Float32Array(N * N);
  for (let i = 0; i < N * N; i++) g[i] = r();
  const at = (i: number, j: number) => g[((j & 255) << 8) | (i & 255)];
  return (x: number, y: number) => {
    const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
    const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
    const a = at(i, j), b = at(i + 1, j), cc = at(i, j + 1), d = at(i + 1, j + 1);
    return a + (b - a) * sx + (cc - a) * sy + (a - b - cc + d) * sx * sy;
  };
}

function prepara(): Mundo {
  // Alturas de cada franja: el promedio de la pared en sus 20 cm, al centímetro. El contador suma 0.20 × cada una.
  const h: number[] = [], hmax: number[] = [], acum: number[] = [0];
  for (let i = 0; i < NS; i++) {
    let s = 0, mx = 0; const n = 200;
    for (let k = 0; k < n; k++) { const v = altura((i + (k + .5) / n) * WF); s += v; mx = Math.max(mx, v); }
    const hi = Math.round(s / n * 100) / 100; h.push(hi); hmax.push(mx);
    acum.push(Math.round((acum[i] + WF * hi) * 1000) / 1000);
  }
  const W = Math.round(L * R), H = Math.round(HCM * R);
  const top = new Float32Array(W); for (let px = 0; px < W; px++) top[px] = H - altura((px + .5) / R) * R;
  const n1 = hazRuido(11), n2 = hazRuido(23), n3 = hazRuido(37), r = azar(5);
  const fbm = (x: number, y: number) => n1(x, y) * .55 + n1(x * 2.1 + 7, y * 2.1) * .28 + n1(x * 4.3, y * 4.3 + 3) * .17;
  const tono = Array.from({ length: NS }, () => (r() - .5) * 12);

  const pared = document.createElement("canvas"); pared.width = W; pared.height = H;
  const pintura = document.createElement("canvas"); pintura.width = W; pintura.height = H;
  const gp = pared.getContext("2d")!, gq = pintura.getContext("2d")!;
  const ip = gp.createImageData(W, H), iq = gq.createImageData(W, H);
  for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
    const o = (py * W + px) * 4, d = py - top[px];
    const a = clamp(d + .5);
    if (a <= 0) continue;
    const b = fbm(px / 95, py / 95), g = r() - .5, bajo = clamp((py - (H - 70)) / 70);
    const luzTop = Math.pow(clamp(1 - d / 150), 2), canto = d < 7 ? (d < 2.2 ? 30 : 15) : 0;
    // Aplanado de cal y arena: manchas grandes, grano fino, más claro arriba (la lámpara) y sucio abajo.
    const v = 66 + (b - .5) * 30 + g * 11 + luzTop * 16 + canto - bajo * 16;
    ip.data[o] = v + 5; ip.data[o + 1] = v; ip.data[o + 2] = v - 6; ip.data[o + 3] = a * 255;
    // Pintura: base BRASA con rayas verticales del rodillo, punteado y el tono de cada franja.
    const tira = Math.floor(px / (WF * R)), en = px - tira * WF * R;
    const raya = (n2(px / 2.4, py / 34) - .5) * 22, punto = (n3(px / 1.3, py / 1.3) - .5) * 14;
    const borde = en < 3 || en > WF * R - 3 ? -18 : en < 6 || en > WF * R - 6 ? 9 : 0;
    const w = (b - .5) * 10 + raya + punto + tono[Math.min(NS - 1, tira)] + borde + luzTop * 14 + canto * .4 - bajo * 10;
    iq.data[o] = clamp((214 + w) / 255) * 255; iq.data[o + 1] = clamp((103 + w * .62) / 255) * 255; iq.data[o + 2] = clamp((54 + w * .35) / 255) * 255; iq.data[o + 3] = a * 255;
  }
  gp.putImageData(ip, 0, 0); gq.putImageData(iq, 0, 0);
  // Grietas en el aplanado (solo donde hay pared).
  gp.globalCompositeOperation = "source-atop"; gp.lineCap = "round";
  const rg = azar(77);
  for (let k = 0; k < 9; k++) {
    let x = rg() * W, y = H - rg() * H * .5; gp.beginPath(); gp.moveTo(x, y);
    for (let s = 0; s < 14; s++) { x += (rg() - .5) * 26; y -= 6 + rg() * 16; gp.lineTo(x, y); }
    gp.strokeStyle = "rgba(20,17,14,0.45)"; gp.lineWidth = 1.6; gp.stroke();
  }
  gp.globalCompositeOperation = "source-over";
  const tinta = (color: string) => {
    const cv = document.createElement("canvas"); cv.width = W; cv.height = H; const g = cv.getContext("2d")!;
    g.drawImage(pintura, 0, 0); g.globalCompositeOperation = "source-in";
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, color); gr.addColorStop(1, rgba(color, .85));
    g.fillStyle = gr; g.fillRect(0, 0, W, H); return cv;
  };
  // Papel para los libros y las hojas: fibra y manchas.
  const papel = document.createElement("canvas"); papel.width = papel.height = 512;
  const gpp = papel.getContext("2d")!, ipp = gpp.createImageData(512, 512);
  for (let i = 0; i < 512 * 512; i++) {
    const x = i % 512, y = Math.floor(i / 512), v = 214 + (fbm(x / 60, y / 60) - .5) * 22 + (r() - .5) * 8;
    ipp.data[i * 4] = v + 4; ipp.data[i * 4 + 1] = v - 3; ipp.data[i * 4 + 2] = v - 18; ipp.data[i * 4 + 3] = 255;
  }
  gpp.putImageData(ipp, 0, 0);
  // La felpa del rodillo: pelo corto empapado, con mechones que se ven rodar.
  const felpa = document.createElement("canvas"); felpa.width = 128; felpa.height = 256;
  const gf = felpa.getContext("2d")!, iff = gf.createImageData(128, 256);
  for (let i = 0; i < 128 * 256; i++) {
    const x = i % 128, y = Math.floor(i / 128);
    const v = (n2(x / 1.6, y / 5) - .5) * 70 + (n3(x / 6, y / 9) - .5) * 50 + (r() - .5) * 26;
    iff.data[i * 4] = clamp((212 + v) / 255) * 255; iff.data[i * 4 + 1] = clamp((100 + v * .6) / 255) * 255; iff.data[i * 4 + 2] = clamp((50 + v * .32) / 255) * 255; iff.data[i * 4 + 3] = 255;
  }
  gf.putImageData(iff, 0, 0);
  return { pared, pintura, agua: tinta(AGUA), brillo: tinta("#FFD9B8"), h, hmax, acum, papel, felpa };
}

// ---------- la cámara: estenopeica, sin cabeceo, con desplazamiento de lente (H) ----------
type Vw = { tx: number; tz: number; dist: number; yaw: number; H: number; ox: number };
type Cam = { cx: number; cy: number; cz: number; sn: number; cs: number; f: number; H: number; ox: number; yaw: number };
const F = 1400;
function hazCam(v: Vw): Cam {
  const sn = Math.sin(v.yaw), cs = Math.cos(v.yaw);
  return { cx: v.tx - v.dist * sn, cy: -v.dist * cs, cz: v.tz, sn, cs, f: F, H: v.H, ox: v.ox, yaw: v.yaw };
}
function P(k: Cam, x: number, y: number, z: number) {
  const dx = x - k.cx, dy = y - k.cy, dep = Math.max(.05, dx * k.sn + dy * k.cs), lat = dx * k.cs - dy * k.sn, s = k.f / dep;
  return { x: 540 + k.ox + lat * s, y: k.H - (z - k.cz) * s, s, dep };
}
function mezcla(a: Vw, b: Vw, k: number): Vw {
  return { tx: lerp(a.tx, b.tx, k), tz: lerp(a.tz, b.tz, k), dist: a.dist * (b.dist / a.dist) ** k, yaw: lerp(a.yaw, b.yaw, k), H: lerp(a.H, b.H, k), ox: lerp(a.ox, b.ox, k) };
}

// ---------- el rodillo: dónde está y cuánto lleva pintado ----------
type EstadoRod = { x: number; z: number; giro: number; i: number; zp: number; area: number; pintadas: number; u: number };
const HOVER = { x: .55, z: 1.25 };
function rodillo(t: number, m: Mundo): EstadoRod {
  // Antes de pintar: entra cayendo, gira en el aire (recién cargado) y flota junto a la pared.
  if (t < TA) {
    const entra = 1 - resorte(t - (q.secreto - .32), 1.15, .5);
    const xh = HOVER.x, zh = HOVER.z + entra * 1.2 + Math.sin(t * 1.7) * .012;
    const k = ease.inOutCubic(prog(t, TA - .75, TA));
    const x = lerp(xh, WF / 2, k), z = lerp(zh, ZB, k) + Math.sin(k * Math.PI) * .25;
    const giro = t * 7 * (1 - smooth(prog(t, q.esta, q.esta + 2))) + 2 * z / DIAM;
    return { x, z, giro, i: -1, zp: 0, area: 0, pintadas: 0, u: 0 };
  }
  let i = 0; while (i < NS - 1 && t >= INICIO[i + 1]) i++;
  const u = (t - INICIO[i]) / PERIODO[i], cx = (i + .5) * WF;
  const zt = m.hmax[i] + .03 - DIAM / 2;
  let x = cx, z = ZB, zp = 0;
  if (u < .5) { z = lerp(ZB, zt, ease.inOutSine(u / .5)); zp = z + DIAM / 2; }
  else if (u < .86) { z = lerp(zt, ZB, ease.inOutSine((u - .5) / .36)); zp = 9; }
  else { x = cx + WF * ease.inOutSine(clamp((u - .86) / .14)); zp = 9; }
  if (i === NS - 1 && u >= .86) {                                   // la última: se aparta de la pared y descansa
    x = cx + WF * ease.inOutSine(clamp((t - INICIO[i] - PERIODO[i] * .86) / .5)) * 1.3; z = ZB + ease.inOutCubic(prog(t, FIN_PINTA + .5, FIN_PINTA + 1.6)) * .55;
  }
  const phi = u < .5 ? clamp((zp - DIAM) / Math.max(.05, m.h[i] - DIAM)) : 1;
  const area = m.acum[i] + WF * m.h[i] * clamp(phi);
  return { x, z, giro: 2 * z / DIAM + (i === NS - 1 ? (t - FIN_PINTA) * 0 : 0), i, zp, area, pintadas: u < .5 ? i : i + 1, u };
}
/** Posición suave del rodillo para que la cámara lo siga sin brincos. */
function xSuave(t: number, m: Mundo) {
  let s = 0; for (let k = -4; k <= 4; k++) { const r = rodillo(t + k * .1, m); s += r.i < 0 ? r.x : (r.i + clamp(r.u)) * WF; } return s / 9;
}

// ---------- dibujar la pared por columnas ----------
/** Pinta la porción [x0, x1] de un lienzo de pared, hasta la altura zTop, apretada horizontalmente por `ancho` alrededor de su centro. */
function columnas(c: Ctx, k: Cam, cv: HTMLCanvasElement, x0: number, x1: number, zTop: number, ancho = 1, paso = .03) {
  if (x1 <= x0 || zTop <= 0) return;
  const n = Math.max(1, Math.ceil((x1 - x0) / paso)), xc = (x0 + x1) / 2, hz = Math.min(zTop, HCM);
  for (let j = 0; j < n; j++) {
    const a = x0 + (x1 - x0) * j / n, b = x0 + (x1 - x0) * (j + 1) / n;
    const pa = P(k, xc + (a - xc) * ancho, 0, 0), pb = P(k, xc + (b - xc) * ancho, 0, 0);
    if (pb.x < -40 || pa.x > 1120) continue;
    const pm = P(k, (a + b) / 2, 0, 0), sy0 = pm.y, sz = pm.s;
    const w = pb.x - pa.x;
    c.drawImage(cv, a * R, (HCM - hz) * R, (b - a) * R, hz * R, pa.x - .4, sy0 - hz * sz, w + .8, hz * sz);
  }
}

function suelo(c: Ctx, k: Cam, alfa: number, lx: number) {
  if (alfa <= .01) return;
  const a = P(k, -3, 0, 0), b = P(k, L + 3, 0, 0);
  c.save(); c.globalAlpha = alfa;
  const yb = Math.min(a.y, b.y);
  const g = c.createLinearGradient(0, yb, 0, 1920); g.addColorStop(0, "#1C1815"); g.addColorStop(.35, "#110F0D"); g.addColorStop(1, "#080707");
  c.fillStyle = g; c.beginPath(); c.moveTo(-50, a.y + (a.x + 50) * (a.y - b.y) / (a.x - b.x || 1)); c.lineTo(a.x, a.y); c.lineTo(b.x, b.y); c.lineTo(1130, b.y + (1130 - b.x) * (b.y - a.y) / (b.x - a.x || 1)); c.lineTo(1130, 1990); c.lineTo(-50, 1990); c.closePath(); c.fill();
  // Charco de la lámpara en el piso, cerca de donde trabaja el rodillo.
  const p = P(k, lx, -.6, 0);
  c.save(); c.translate(p.x, p.y + 20); c.scale(1, .22); luz(c, 0, 0, 2.6 * p.s, "#5A4836", .5); c.restore();
  c.restore();
}

function pared(c: Ctx, k: Cam, m: Mundo, alfa: number) {
  if (alfa <= .01) return;
  c.save(); c.globalAlpha = alfa;
  // Sombra de contacto al pie y la pared misma.
  const a = P(k, 0, 0, 0), b = P(k, L, 0, 0);
  c.strokeStyle = "rgba(0,0,0,0.55)"; c.lineWidth = Math.max(3, .05 * a.s); linea(c, a.x, a.y + 2, b.x, b.y + 2);
  columnas(c, k, m.pared, 0, L, HCM, 1, .03);
  c.restore();
}

/** El canto de la pared, que la lámpara roza: una línea fina sobre el borde, encendida entre xa y xb. */
function canto(c: Ctx, k: Cam, xa: number, xb: number, alfa: number, color = CREMA, g = 3) {
  if (alfa <= .01 || xb <= xa) return;
  c.save(); c.globalAlpha = alfa; c.strokeStyle = color; c.lineWidth = g; c.lineJoin = "round"; c.beginPath();
  const n = Math.max(2, Math.ceil((xb - xa) / .02));
  for (let j = 0; j <= n; j++) { const x = xa + (xb - xa) * j / n, p = P(k, x, 0, altura(x)); if (j) c.lineTo(p.x, p.y); else c.moveTo(p.x, p.y); }
  c.stroke(); c.restore();
}

/** Corchete vertical AGUA: la altura de la pared en x, del piso al borde, con su número arriba. */
function corcheteAltura(c: Ctx, k: Cam, x: number, h: number, valor: string, alfa: number, crece = 1, px = 60) {
  if (alfa <= .01) return;
  const a = P(k, x, -.02, 0), b = P(k, x, -.02, h * crece);
  c.save(); c.globalAlpha = alfa; c.strokeStyle = AGUA; c.lineWidth = 5; c.lineCap = "round";
  linea(c, a.x, a.y, b.x, b.y); linea(c, a.x - 16, a.y, a.x + 16, a.y); linea(c, b.x - 16, b.y, b.x + 16, b.y);
  luz(c, b.x, b.y, 60, AGUA, .35);
  c.restore();
  // El número va arriba del borde más alto que tenga cerca, para no caer nunca sobre la pared.
  let yTop = b.y; for (let j = -6; j <= 6; j++) { const xx = clamp(x + j * .06, 0, L); yTop = Math.min(yTop, P(k, xx, 0, altura(xx)).y); }
  etiqueta(c, valor, "m", b.x, yTop - 28, px, AGUA, alfa * smooth(prog(crece, .7, 1)));
}

// ---------- el rodillo, dibujado ----------
function dibujaRodillo(c: Ctx, k: Cam, m: Mundo, x: number, z: number, giro: number, alfa: number, sombra = true) {
  if (alfa <= .01) return;
  const y = -.012 - DIAM / 2;                                         // el eje, a un radio de la pared
  const pc = P(k, x, y, z), pl = P(k, x - WF / 2, y, z), pr = P(k, x + WF / 2, y, z);
  const r = DIAM / 2 * pc.s;
  if (pc.dep < .2) return;
  c.save(); c.globalAlpha = alfa;
  if (sombra && x > 0 && x < L) luz(c, pc.x + r * .6, pc.y + r * 1.6, r * 4.5, "#000000", .55);
  // Armazón de alambre: sale de la tapa derecha, baja y regresa al centro, y de ahí el mango.
  const ya = y - .06;
  const pts = [P(k, x + WF / 2, y, z), P(k, x + WF / 2 + .03, y - .02, z), P(k, x + WF / 2 + .03, ya, z - .1), P(k, x, ya, z - .12), P(k, x, ya, z - .16)];
  c.lineCap = "round"; c.lineJoin = "round";
  c.strokeStyle = "rgba(10,9,8,0.6)"; c.lineWidth = Math.max(2, .009 * pc.s);
  c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p.x + 3, p.y + 3) : c.moveTo(p.x + 3, p.y + 3))); c.stroke();
  c.strokeStyle = "#B5AEA4"; c.lineWidth = Math.max(1.5, .007 * pc.s);
  c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y))); c.stroke();
  c.strokeStyle = "rgba(255,250,240,0.55)"; c.lineWidth = Math.max(1, .0025 * pc.s);
  c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p.x - 1, p.y - 1) : c.moveTo(p.x - 1, p.y - 1))); c.stroke();
  // Mango: virola de metal y empuñadura.
  const m0 = P(k, x, ya, z - .16), m1 = P(k, x, ya, z - .19), m2 = P(k, x, ya - .01, z - .36);
  c.strokeStyle = "#8D867D"; c.lineWidth = Math.max(4, .03 * pc.s); linea(c, m0.x, m0.y, m1.x, m1.y);
  const gm = c.createLinearGradient(m1.x - .02 * pc.s, 0, m1.x + .02 * pc.s, 0);
  gm.addColorStop(0, "#1E1916"); gm.addColorStop(.4, "#5A4B3F"); gm.addColorStop(1, "#15110F");
  c.strokeStyle = gm; c.lineWidth = Math.max(6, .038 * pc.s); linea(c, m1.x, m1.y, m2.x, m2.y);
  c.fillStyle = "#0B0A09"; c.beginPath(); c.arc(m2.x, m2.y - .025 * pc.s, Math.max(1.5, .006 * pc.s), 0, 6.29); c.fill();
  // La felpa empapada: cilindro sombreado desde arriba, con las fibras que giran.
  const x0 = pl.x, x1 = pr.x, w = x1 - x0;
  c.save(); redondo(c, x0, pc.y - r, w, 2 * r, Math.min(r * .5, w / 2)); c.clip();
  // La textura se enrolla en el cilindro: cada banda de pantalla toma el ángulo que le toca, y el ángulo avanza con el giro.
  const NB = Math.max(6, Math.min(26, Math.round(r / 3))), TH = 256;
  for (let j = 0; j < NB; j++) {
    const sA = -1 + 2 * j / NB, sB = -1 + 2 * (j + 1) / NB;
    const vA = ((giro - Math.asin(sA)) / 6.2832 * 2 * TH % TH + TH) % TH, dv = Math.max(1, (Math.asin(sB) - Math.asin(sA)) / 6.2832 * 2 * TH);
    c.drawImage(m.felpa, 0, Math.min(vA, TH - dv), 128, dv, x0, pc.y + sA * r, w, (sB - sA) * r + .6);
  }
  const g = c.createLinearGradient(0, pc.y - r, 0, pc.y + r);
  g.addColorStop(0, "rgba(255,215,180,0.42)"); g.addColorStop(.25, "rgba(255,200,160,0.08)"); g.addColorStop(.6, "rgba(0,0,0,0.18)"); g.addColorStop(1, "rgba(0,0,0,0.72)");
  c.fillStyle = g; c.fillRect(x0, pc.y - r, w, 2 * r);
  c.restore();
  // Pelusa en el contorno.
  const rf = azar(41); c.strokeStyle = "rgba(190,92,46,0.75)"; c.lineWidth = Math.max(1, r * .05);
  for (let j = 0; j < 40; j++) { const xx = x0 + rf() * w, arr = rf() < .5; const yy = arr ? pc.y - r : pc.y + r; linea(c, xx, yy, xx + (rf() - .5) * r * .3, yy + (arr ? -1 : 1) * r * .16 * rf()); }
  // Tapa del lado que ve la cámara.
  const izq = pc.x > 540 + k.ox;
  const capX = izq ? x0 + r * .18 : x1 - r * .18, capW = r * clamp(Math.abs(pc.x - 540 - k.ox) / 900 + .14, .14, .7);
  c.fillStyle = "#24201D"; c.beginPath(); c.ellipse(capX, pc.y, capW, r * .98, 0, 0, 6.29); c.fill();
  c.fillStyle = "#4A4440"; c.beginPath(); c.ellipse(capX, pc.y, capW * .45, r * .3, 0, 0, 6.29); c.fill();
  c.restore();
}

// ---------- el contador de área: tambores que ruedan ----------
function odometro(c: Ctx, valor: number, x: number, y: number, px: number, color: string, alfa: number, enteros = 2, decs = 3) {
  if (alfa <= .01) return;
  const n = Math.max(0, valor) * 10 ** decs;
  c.save(); c.globalAlpha = alfa; c.font = mono(px); c.textBaseline = "alphabetic"; c.textAlign = "left";
  const cw = c.measureText("0").width, hgt = px * 1.05;
  const total = enteros + decs, ancho = cw * total + cw * .5;
  let xx = x - ancho / 2;
  c.fillStyle = "rgba(10,9,8,0.75)"; redondo(c, xx - 22, y - px * .95, ancho + 44, px * 1.32, 14); c.fill();
  c.strokeStyle = rgba(CREMA, .16); c.lineWidth = 2; redondo(c, xx - 22, y - px * .95, ancho + 44, px * 1.32, 14); c.stroke();
  const lider = Math.floor(n / 10 ** (total - 1)) === 0;
  for (let p = total - 1; p >= 0; p--) {
    const u = n / 10 ** p, d = Math.floor(u) % 10;
    let f = 0;
    // Cada tambor cae a su número con un golpe corto (como un contador de verdad), en vez de quedarse a medias.
    if (p === 0) f = smooth(clamp((u - Math.floor(u) - .7) / .3));
    else { const bajo = (n % 10 ** p) / 10 ** p; f = smooth(clamp((bajo - .97) / .03)); }
    c.save(); c.beginPath(); c.rect(xx - 2, y - px * .88, cw + 4, px * 1.12); c.clip();
    const tenue = p === total - 1 && lider && d === 0 && f < .01;
    c.fillStyle = tenue ? rgba(color, .16) : color;
    c.fillText(String(d), xx, y - f * hgt); c.fillText(String((d + 1) % 10), xx, y + (1 - f) * hgt);
    c.restore();
    xx += cw;
    if (p === decs) { c.fillStyle = color; c.fillText(".", xx - cw * .25, y); xx += cw * .5; }
  }
  c.restore();
}

// ---------- 1. el libro de Arquímedes ----------
// Las hojas pasan cada vez más rápido: un libro entero. Hasta la generación 9 (1023 triángulos) cada página trae una más;
// después ya no caben en el dibujo y siguen páginas de demostración.
const VUELTAS = [.45, .95, 1.4, 1.8, 2.15, 2.47, 2.76, 3.03, 3.28, 3.52, 3.75, 3.97, 4.18], DV = .42, GMAX = 9;
const LB = { cx: 540, cy: 930, W: 400, H: 560 };
const parab = (u: number) => 1 - u * u;
const sumaGen = (n: number) => 4 / 3 * (1 - 4 ** -(n + 1));

/** La figura de la página: el arco de parábola y los triángulos de Arquímedes hasta la generación `gen`. Coordenadas de página. */
function figura(c: Ctx, gen: number, W: number, H: number, alfa: number) {
  const bx = W * .5, by = H * .64, sx = W * .38, sy = H * .4;
  const X = (u: number) => bx + u * sx, Y = (v: number) => by - v * sy;
  c.save(); c.globalAlpha *= alfa;
  for (let g = 0; g <= gen; g++) {
    const n = 2 ** g, d = 2 / n;
    c.fillStyle = rgba(BRASA, .78 - g * .06); c.strokeStyle = "rgba(40,30,24,0.75)"; c.lineWidth = Math.max(.6, 2 - g * .25);
    for (let j = 0; j < n; j++) {
      const a = -1 + j * d, b = a + d, mm = (a + b) / 2;
      c.beginPath(); c.moveTo(X(a), Y(parab(a))); c.lineTo(X(mm), Y(parab(mm))); c.lineTo(X(b), Y(parab(b))); c.closePath(); c.fill(); if (g < 6) c.stroke();
    }
  }
  c.strokeStyle = "#2B231D"; c.lineWidth = 3; c.beginPath();
  for (let j = 0; j <= 60; j++) { const u = -1 + j / 30; if (j) c.lineTo(X(u), Y(parab(u))); else c.moveTo(X(u), Y(parab(u))); }
  c.stroke(); linea(c, X(-1.12), Y(0), X(1.12), Y(0));
  // Renglones de texto de la demostración (garabatos, no griego inventado).
  const r = azar(9 + gen);
  c.strokeStyle = "rgba(45,36,29,0.42)"; c.lineWidth = 3;
  for (let l = 0; l < 4; l++) { const yy = H * .76 + l * 26; let xx = W * .1; while (xx < W * .88) { const w = 18 + r() * 52; linea(c, xx, yy, Math.min(W * .9, xx + w), yy); xx += w + 10; } }
  c.fillStyle = "rgba(45,36,29,0.55)"; c.font = serif(26, true); c.textAlign = "center"; c.fillText(String(gen + 1), W * .5, H * .96);
  c.restore();
}
function verso(c: Ctx, W: number, H: number, semilla: number) {
  const r = azar(semilla);
  c.strokeStyle = "rgba(45,36,29,0.38)"; c.lineWidth = 3;
  for (let l = 0; l < 15; l++) { const yy = H * .1 + l * 30; let xx = W * .12; while (xx < W * .86) { const w = 16 + r() * 60; linea(c, xx, yy, Math.min(W * .88, xx + w), yy); xx += w + 10; } }
}
function hoja(c: Ctx, m: Mundo, W: number, H: number) {
  const pat = c.createPattern(m.papel, "repeat")!; c.fillStyle = pat; c.fillRect(0, 0, W, H);
}
/** Una hoja girando sobre el lomo: th = 0 acostada a la derecha, π acostada a la izquierda. */
function hojaGira(c: Ctx, m: Mundo, th: number, frente: (c: Ctx) => void, atras: (c: Ctx) => void, grueso = 0) {
  const { cx, cy, W, H } = LB, co = Math.cos(th), sn = Math.sin(th);
  c.save(); c.translate(cx, cy);
  if (co > 0 && sn > 0) {                                            // sombra sobre la página de abajo
    const g = c.createLinearGradient(W * co, 0, W * co + 90 * sn, 0); g.addColorStop(0, `rgba(0,0,0,${.35 * sn})`); g.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = g; c.fillRect(W * co, -H / 2, 90 * sn, H);
  }
  c.scale(co, 1 + .07 * sn); c.translate(0, -H / 2);
  if (grueso > 0) { c.fillStyle = "#2A211B"; redondo(c, -4, -10, W + 14, H + 20, 10); c.fill(); }
  c.save(); c.beginPath(); c.rect(0, 0, W, H); c.clip();
  if (co >= 0) { hoja(c, m, W, H); frente(c); } else { hoja(c, m, W, H); atras(c); }
  const g2 = c.createLinearGradient(0, 0, W, 0); g2.addColorStop(0, `rgba(0,0,0,${.25 * sn})`); g2.addColorStop(1, `rgba(0,0,0,${.05 * sn})`);
  c.fillStyle = g2; c.fillRect(0, 0, W, H);
  c.restore(); c.restore();
}

function portada(c: Ctx, W: number, H: number) {
  const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, "#3A2D24"); g.addColorStop(1, "#1C1511");
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.strokeStyle = rgba(CREMA, .22); c.lineWidth = 3; c.strokeRect(26, 26, W - 52, H - 52);
  c.font = mono(30); c.fillStyle = rgba(CREMA, .75); c.textAlign = "center";
  // @ts-ignore
  c.letterSpacing = "6px"; c.fillText("ARQUÍMEDES", W / 2, H * .3);
  c.strokeStyle = rgba(CREMA, .45); c.lineWidth = 3; c.beginPath();
  for (let j = 0; j <= 30; j++) { const u = -1 + j / 15, xx = W / 2 + u * 110, yy = H * .62 - parab(u) * 150; if (j) c.lineTo(xx, yy); else c.moveTo(xx, yy); }
  c.stroke();
}

function libro(c: Ctx, t: number, m: Mundo, alfa: number) {
  if (alfa <= .01) return;
  const { cx, cy, W, H } = LB;
  const cae = (1 - ease.outBack(prog(t, -.05, .28), 1.4)) * .7;                 // cae desde arriba y asienta
  const cierra = ease.inOutCubic(prog(t, q.hoy - .08, q.hoy + .3));
  const aplasta = ease.inCubic(prog(t, q.hoy + .32, q.hoy + .62));
  const z = 1 + cae * .35 + ease.outCubic(prog(t, 0, 4.4)) * .06;
  c.save(); c.globalAlpha = alfa;
  c.translate(540, cy); c.scale(z, z); c.translate(-540, -cy);
  // Cerrado se va al centro; aplastado se vuelve una raya.
  const dx = -cierra * W / 2;
  c.translate(dx, 0);
  c.translate(cx + W / 2, cy); c.scale(1, 1 - aplasta * .985); c.translate(-(cx + W / 2), -cy);
  luz(c, cx, cy + 40, 760, "#000000", .55 * (1 - aplasta));
  // Pasta y canto de las hojas.
  const anchoPasta = lerp(2 * W, W, cierra);
  c.fillStyle = "#231B16"; redondo(c, cx + W - anchoPasta - 14, cy - H / 2 - 14, anchoPasta + 28, H + 28, 12); c.fill();
  for (let l = 0; l < 6; l++) { c.strokeStyle = `rgba(200,188,166,${.18 - l * .02})`; c.lineWidth = 2; linea(c, cx + W + 4 + l * 2, cy - H / 2 + 6, cx + W + 4 + l * 2, cy + H / 2 - 6); }
  const gen = VUELTAS.filter((v) => t >= v).length;
  // Página derecha (la de abajo): ya trae la siguiente generación.
  c.save(); c.translate(cx, cy - H / 2); hoja(c, m, W, H); if (gen <= GMAX) figura(c, gen, W, H, 1); else verso(c, W, H, 70 + gen);
  const gs = c.createLinearGradient(0, 0, 60, 0); gs.addColorStop(0, "rgba(0,0,0,0.28)"); gs.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = gs; c.fillRect(0, 0, 60, H);
  c.restore();
  // Página izquierda (si el libro sigue abierto): el reverso de la última hoja que pasó.
  if (cierra < .5) {
    const ultima = VUELTAS.filter((v) => t >= v + DV).length;
    c.save(); c.translate(cx, cy - H / 2); c.scale(-1, 1); hoja(c, m, W, H); verso(c, W, H, 30 + ultima);
    const gl = c.createLinearGradient(0, 0, 60, 0); gl.addColorStop(0, "rgba(0,0,0,0.3)"); gl.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = gl; c.fillRect(0, 0, 60, H);
    c.restore();
  }
  // Las hojas que van pasando: cada una lleva la generación anterior.
  VUELTAS.forEach((v, j) => {
    const p = prog(t, v, v + DV); if (p <= 0 || p >= 1) return;
    hojaGira(c, m, Math.PI * ease.inOutSine(p), (g) => (j <= GMAX ? figura(g, j, W, H, 1) : verso(g, W, H, 70 + j)), (g) => verso(g, W, H, 30 + j));
  });
  // Al cerrar: la mitad izquierda (con la pasta) se voltea encima.
  if (cierra > 0 && cierra < 1) hojaGira(c, m, Math.PI * (1 - cierra), (g) => portada(g, W, H), (g) => verso(g, W, H, 50), 1);
  if (cierra >= 1) { c.save(); c.translate(cx, cy - H / 2); portada(c, W, H); c.restore(); }
  c.restore();
}

/** El renglón del gancho: ∫₋₁¹ (1 − x²) dx = 4/3, escrito con la pluma. */
function renglonGancho(c: Ctx, t: number, ini: number, fin: number, y: number, alfa: number) {
  if (t < ini || alfa <= .01) return;
  const px = 118;
  const partes: { s: string; f: string; col: string; dy?: number }[] = [
    { s: "∫", f: serif(px * 1.45), col: BRASA, dy: px * .12 }, { s: "  ", f: serif(px), col: CREMA }, { s: "(1 − x²) dx", f: serif(px, true), col: CREMA },
    { s: " = ", f: serif(px), col: CREMA }, { s: "4/3", f: serif(px, true), col: BRASA },
  ];
  let w = 0; const an = partes.map((p) => { c.font = p.f; const a = c.measureText(p.s).width; w += a; return a; });
  const k = ease.inOutCubic(prog(t, ini, fin)), x0 = 540 - w / 2;
  c.save(); c.globalAlpha = alfa;
  c.save(); c.beginPath(); c.rect(x0 - 90, y - px * 1.6, (w + 120) * k, px * 2.6); c.clip();
  let x = x0;
  partes.forEach((p, i) => { c.font = p.f; c.fillStyle = p.col; c.textAlign = "left"; c.textBaseline = "alphabetic"; c.fillText(p.s, x, y + (p.dy ?? 0)); x += an[i]; });
  c.font = serif(56); c.fillStyle = rgba(CREMA, .9); c.fillText("1", x0 + an[0] * .78, y - px * .95); c.fillText("−1", x0 - an[0] * .25, y + px * .62);
  c.restore();
  if (k > 0 && k < 1) luz(c, x0 + w * k, y - px * .3, 90, "#FFD9B0", .5);
  c.restore();
}

// ---------- 11. antes: cada área curva, un problema nuevo ----------
function hojaProblema(c: Ctx, m: Mundo, t: number, k: number, x: number, y: number, rot: number, llega: number) {
  const W = 420, H = 520, cae = 1 - ease.outBack(prog(t, llega - .45, llega), 1.3);
  if (t < llega - .45) return;
  const dib = ease.outCubic(prog(t, llega, llega + 1.1));
  c.save(); c.translate(x, y - cae * 1100); c.rotate(rot + cae * (k % 2 ? .5 : -.5));
  luz(c, 10, 22, 420, "#000000", .5);
  c.translate(-W / 2, -H / 2); hoja(c, m, W, H);
  c.strokeStyle = "rgba(43,35,29,0.85)"; c.lineWidth = 3; c.lineJoin = "round";
  const bx = W / 2, by = H * .7, s = 150;
  c.save(); c.beginPath(); c.rect(0, 0, W * dib + 1, H); c.clip();
  if (k === 0) {                                     // parábola con triángulos
    for (let g = 0; g < 4; g++) { const n = 2 ** g, d = 2 / n; c.fillStyle = rgba(BRASA, .7 - g * .1);
      for (let j = 0; j < n; j++) { const a = -1 + j * d, b = a + d, mm = (a + b) / 2; c.beginPath(); c.moveTo(bx + a * s, by - parab(a) * s * 1.2); c.lineTo(bx + mm * s, by - parab(mm) * s * 1.2); c.lineTo(bx + b * s, by - parab(b) * s * 1.2); c.closePath(); c.fill(); c.stroke(); } }
    c.beginPath(); for (let j = 0; j <= 40; j++) { const u = -1 + j / 20; if (j) c.lineTo(bx + u * s, by - parab(u) * s * 1.2); else c.moveTo(bx + u * s, by - parab(u) * s * 1.2); } c.stroke();
  } else if (k === 1) {                              // círculo con polígonos
    const cy0 = H * .5, rr = 150;
    c.fillStyle = rgba(BRASA, .35); c.beginPath(); c.arc(bx, cy0, rr, 0, 6.29); c.fill(); c.stroke();
    for (const nl of [6, 12, 24]) { c.beginPath(); for (let j = 0; j <= nl; j++) { const a = j / nl * 6.2832; if (j) c.lineTo(bx + Math.cos(a) * rr, cy0 + Math.sin(a) * rr); else c.moveTo(bx + rr, cy0); } c.lineWidth = nl === 24 ? 1.5 : 2.5; c.stroke(); }
    for (let j = 0; j < 6; j++) { const a = j / 6 * 6.2832; linea(c, bx, cy0, bx + Math.cos(a) * rr, cy0 + Math.sin(a) * rr); }
  } else if (k === 2) {                              // hipérbola con rectángulos que doblan su ancho
    const X = (u: number) => 50 + (u - 1) * 46, Y = (v: number) => H * .78 - v * 250;
    for (const [a, b] of [[1, 2], [2, 4], [4, 8]]) { c.fillStyle = rgba(BRASA, .5); c.fillRect(X(a), Y(1 / b), X(b) - X(a), Y(0) - Y(1 / b)); c.strokeRect(X(a), Y(1 / a), X(b) - X(a), Y(0) - Y(1 / a)); }
    c.beginPath(); for (let j = 0; j <= 60; j++) { const u = 1 + j / 60 * 7; if (j) c.lineTo(X(u), Y(1 / u)); else c.moveTo(X(u), Y(1 / u)); } c.stroke();
    linea(c, X(.8), Y(0), X(8.2), Y(0));
  } else {                                           // cicloide con su rueda
    const rr = 52, X = (th: number) => 50 + rr * (th - Math.sin(th)), Y = (th: number) => H * .72 - rr * (1 - Math.cos(th));
    c.fillStyle = rgba(BRASA, .45); c.beginPath(); c.moveTo(X(0), Y(0)); for (let j = 0; j <= 60; j++) c.lineTo(X(j / 60 * 6.2832), Y(j / 60 * 6.2832)); c.closePath(); c.fill(); c.stroke();
    for (const th of [1.2, 3.14, 5.0]) { c.lineWidth = 2; c.beginPath(); c.arc(50 + rr * th, H * .72 - rr, rr, 0, 6.29); c.stroke(); }
  }
  c.restore();
  const r = azar(60 + k); c.strokeStyle = "rgba(45,36,29,0.4)"; c.lineWidth = 3;
  for (let l = 0; l < 2; l++) { const yy = 44 + l * 28; let xx = 30; while (xx < W * .8 * dib) { const w = 14 + r() * 50; linea(c, xx, yy, Math.min(W - 30, xx + w), yy); xx += w + 10; } }
  c.restore();
}

// ---------- el cuadro ----------
function dibuja(c: Ctx, t: number, m: Mundo) {
  const rs = respira(t, 1.4);
  // Qué conjunto se ve.
  const aLibro = ventana(t, -1, q.secreto - .2, .3, .2);
  const aMundo = ventana(t, q.secreto + .08, q.antes - .2, .32, .5) + ventana(t, q.fin1 - .45, DURACION + 2, .6, .1);
  const aHojas = ventana(t, q.antes - .2, q.despues - .25, .4, .45);
  const aArco = ventana(t, q.despues - .25, q.newton - .25, .45, .45);
  const aNom = ventana(t, q.newton - .25, q.fin1 - .45, .4, .5);
  fondo(c, t, { gx: rs.x * 3 - t * 11, gy: rs.y * 3 + t * 7, rejilla: .8 + .2 * aArco });
  c.save();
  c.translate(540, 960); c.rotate(rs.r); c.scale(rs.s, rs.s); c.translate(-540 + rs.x, -960 + rs.y);

  // ===== 1. Un libro entero para un pedazo de curva =====
  if (aLibro > .01) {
    libro(c, t, m, aLibro * (1 - smooth(prog(t, q.hoy + .55, q.hoy + .75))));
    // La raya en la que se aplastó el libro: el renglón se escribe encima.
    const aRaya = smooth(prog(t, q.hoy + .5, q.hoy + .7)) * aLibro * (1 - smooth(prog(t, q.secreto - .5, q.secreto - .22)));
    if (aRaya > .01 && t < q.secreto) { const wr = lerp(400, 820, ease.outCubic(prog(t, q.hoy + .55, q.renglE + .3))); c.save(); c.globalAlpha = aRaya; c.strokeStyle = rgba(BRASA, .8); c.lineWidth = 4; c.lineCap = "round"; linea(c, 540 - wr / 2, 948, 540 + wr / 2, 948); c.restore(); }
    const aT = smooth(prog(t, .15, .6)) * (1 - smooth(prog(t, q.hoy - .2, q.hoy + .2))) * aLibro;
    rotuloMono(c, "ARQUÍMEDES", 540, 420, 46, aT * .8, "center");
    c.save(); c.globalAlpha = aT; c.font = serif(70, true); c.fillStyle = CREMA; c.textAlign = "center"; c.fillText("La cuadratura de la parábola", 540, 520); c.restore();
    // La suma de las áreas de los triángulos: 1 + ¼ + 1⁄16 + … nunca llega a 4/3.
    const gen = Math.min(GMAX, VUELTAS.filter((v) => t >= v).length);
    const aS = smooth(prog(t, .3, .7)) * (1 - smooth(prog(t, q.hoy - .1, q.hoy + .25))) * aLibro;
    etiqueta(c, sumaGen(gen).toFixed(6), "", 540, 1335, 92, BRASA, aS);
    rotuloMono(c, `${(2 ** (gen + 1) - 1).toLocaleString("en-US")} TRIÁNGULOS`, 540, 1410, 40, aS * .7, "center");
    renglonGancho(c, t, q.hoy + .55, q.renglE + .35, 880, aLibro * (1 - smooth(prog(t, q.secreto - .5, q.secreto - .22))));
  }

  // ===== 2-10 y final: el mundo de la pared =====
  if (aMundo > .01) mundo(c, t, m, aMundo);

  // ===== 11. Antes: cada área curva era un problema nuevo =====
  if (aHojas > .01) {
    c.save(); c.globalAlpha = aHojas;
    const zH = 1 + (t - q.antes) * .02; c.translate(540, 950); c.scale(zH, zH); c.translate(-540, -950);
    const llega = [q.antes + .05, q.antes + .7, q.problema - .1, q.problema + .5];
    hojaProblema(c, m, t, 0, 300, 640, -.06, llega[0]);
    hojaProblema(c, m, t, 1, 790, 720, .05, llega[1]);
    hojaProblema(c, m, t, 2, 300, 1210, .04, llega[2]);
    hojaProblema(c, m, t, 3, 785, 1250, -.05, llega[3]);
    c.restore();
  }

  // ===== 12. Después: ¿qué curva crece justo a este ritmo? =====
  if (aArco > .01) arco(c, t, m, aArco);

  // ===== 13. Newton y Leibniz =====
  if (aNom > .01) nombres(c, t, aNom);
  c.restore();

  vineta(c, 1);
  const fin = 1 - smooth(prog(t, DURACION - 1.2, DURACION - .1));
  cabecera(c, t, 8, DURACION, smooth(prog(t, .2, .8)) * fin);
  if (fin < 1) { c.fillStyle = `rgba(0,0,0,${(1 - fin) * .85})`; c.fillRect(0, 0, 1080, 1920); }
}

// ---------- el mundo de la pared ----------
const V = (tx: number, tz: number, dist: number, yaw: number, H: number, ox = 0): Vw => ({ tx, tz, dist, yaw, H, ox });
function camMundo(t: number, m: Mundo): Vw {
  const xs = xSuave(t, m);
  const tomas: [number, number, (t: number) => Vw][] = [
    [-1, 0, (u) => V(HOVER.x + .02, HOVER.z - .04, lerp(.95, 1.2, smooth(prog(u, q.secreto, q.esta))), lerp(.34, .1, smooth(prog(u, q.secreto, q.esta))), 860)],
    [q.esta - .35, 1.4, (u) => V(2.7 + (u - q.esta) * .12, 1.45, 8.2, .42 - (u - q.esta) * .02, 880, -60)],
    [q.baj1 - .4, .85, () => V(1.15, 1.0, 4.6, .07, 1020)],
    [q.alt1 - .35, .85, (u) => V(4.1 + (u - q.alt1) * .3, 1.55 + ease.outCubic(prog(u, q.alt1, q.alt1 + .7)) * .25, 5.4 - (u - q.alt1) * .45, .05 + (u - q.alt1) * .05, 900)],
    [TA - .6, 1.0, () => V(xs - .35, 1.45, 6.2, .1, 930)],
    [TB - .1, 1.1, () => V(xs - .05, 1.3, 3.9, .04, 960)],
    [TC - .3, 1.0, () => V(xs - .5, 1.6, 6.4, .08, 900)],
    [FIN_PINTA - .2, 2.2, () => V(L - 2.0, 1.6, 6.8, .02, 900)],
    [q.medir - .95, 1.25, (u) => V(L / 2 - .3 + (u - q.medir) * .12, 1.55, 10.6 - (u - q.medir) * .22, 0, 1060)],
    [q.integrar + .3, 3.0, (u) => V(L / 2 - .9 + (u - q.yel) * .12, 1.4, 8.4, .32 + (u - q.yel) * .03, 1060, 40)],
    [q.una - .35, 1.0, () => V(L / 2, 1.55, 10.4, 0, 1060)],
    [q.sellama - .25, 2.0, (u) => V(L / 2 + (u - q.sellama) * .15, 1.8 + (u - q.sellama) * .12, 11.5 + (u - q.sellama) * .5, 0, 1250 + (u - q.sellama) * 20)],
    [q.antes, 0, () => V(L / 2, 1.5, 11.8, 0, 1150)],
    [q.fin1 - .5, 0, () => V(L / 2 - 1.6, 2.7, 15, .3, 1250)],
    [q.fin1 - .45, 3.4, (u) => V(L / 2 + .3 - (u - q.fin1) * .06, 1.6, 10.9 - (u - q.fin1) * .14, 0, 1180)],
  ];
  let v = tomas[0][2](t);
  for (let i = 1; i < tomas.length; i++) {
    const [a, d, fn] = tomas[i]; if (t < a) break;
    v = mezcla(v, fn(t), d <= 0 ? 1 : ease.inOutCubic(prog(t, a, a + d)));
  }
  return v;
}

/** Cuánto se aprieta cada franja (0: pintura; 1: solo su altura, en AGUA). Derivar aprieta; integrar extiende. */
function aprieta(t: number, i: number) {
  const fr = (i + .5) / NS;
  let mu = 0;
  const ola = (a: number, b: number, al: boolean) => { const c0 = al ? lerp(a, b - .45, fr) : lerp(a, b - .45, 1 - fr); return ease.inOutCubic(prog(t, c0, c0 + .45)); };
  mu = ola(q.medir + .3, q.derivar + .2, true);                      // derivar: de izquierda a derecha
  const ti = lerp(q.sumar + .3, q.integrar - .1, fr);                 // integrar: donde pasa el rodillo (mismo horario que mundo())
  mu *= 1 - ease.inOutCubic(prog(t, ti - .05, ti + .35));
  // «la misma operación»: la pared respira entre las dos
  const resp = ventana(t, q.misma - .2, q.una - .4, .5, .4);
  mu = Math.max(mu, resp * (.5 + .5 * Math.sin((t - q.misma) * 3.3 - fr * 5 - 1.57)) * .55);
  // «una deshace a la otra»: se aprieta de derecha a izquierda y se vuelve a extender de izquierda a derecha.
  const d1 = ola(q.una - .15, q.una + .75, false), d2 = ola(q.una + .8, q.otraE + .35, true);
  mu = Math.max(mu, d1 * (1 - d2));
  return mu;
}

function mundo(c: Ctx, t: number, m: Mundo, alfa: number) {
  const v = camMundo(t, m), k = hazCam(v), rod = rodillo(t, m);
  c.save(); c.globalAlpha = alfa;
  suelo(c, k, alfa, t < TA ? 1 : rod.x);
  pared(c, k, m, alfa * (smooth(prog(t, q.secreto, q.esta)) * .6 + .4));

  // La lámpara roza el canto de la pared: al presentarla, la luz lo recorre.
  const barre = prog(t, q.esta - .1, q.esta + 1.4);
  if (barre > 0 && barre < 1) canto(c, k, Math.max(0, L * barre - 1.2), L * barre, alfa * .55 * Math.sin(barre * Math.PI), "#FFE7C8", 4);

  // ----- la pintura -----
  const pintando = t >= TA;
  const morfo = t > FIN_PINTA + .2 && t < q.sellama;
  if (pintando) {
    for (let i = 0; i < NS; i++) {
      const x0 = i * WF, x1 = x0 + WF;
      if (i > rod.i || (i === rod.i && rod.zp <= 0)) break;
      const zTop = i < rod.i || rod.zp > 8 ? HCM : rod.zp;
      const mu = morfo ? aprieta(t, i) : 0;
      const ancho = lerp(1, Math.max(.06, 7 / (WF * P(k, x0, 0, 0).s)), mu);
      columnas(c, k, m.pintura, x0, x1, zTop, ancho, .05);
      if (mu > .01) { c.save(); c.globalAlpha = alfa * mu; columnas(c, k, m.agua, x0, x1, zTop, ancho, .05); c.restore(); }
      // La franja recién pintada brilla mojada y se seca.
      const tFin = INICIO[i] + PERIODO[i] * .5, moj = i === rod.i && rod.zp < 8 ? 1 : Math.exp(-Math.max(0, t - tFin) * 2.2);
      if (moj > .02 && !morfo) { c.save(); c.globalAlpha = alfa * moj * .42; columnas(c, k, m.brillo, x0, x1, zTop, 1, .05); c.restore(); }
    }
  }
  // En «integrar» y «una deshace a la otra», un frente de luz recorre la pared: AGUA al apretar, BRASA al extender.
  canto(c, k, 0, L, alfa * .25 * smooth(prog(t, q.esta, q.esta + 1.5)) * (1 - smooth(prog(t, q.sellama, q.sellama + 1))), CREMA, 2);

  // «Medir qué tan rápido cambia»: una regla AGUA recorre la pared y a su paso cada franja se aprieta hasta su altura.
  const aMed = ventana(t, q.medir + .35, q.derivar + .2, .2, .3);
  if (aMed > .01) {
    const xf = L * prog(t - .22, q.medir + .3, q.derivar + .2 - .45), i = Math.min(NS - 1, Math.floor(xf / WF));
    const a = P(k, xf, -.03, 0), b = P(k, xf, -.03, m.h[i] + .12);
    c.save(); c.globalAlpha = alfa * aMed; c.strokeStyle = AGUA; c.lineWidth = 6; c.lineCap = "round"; linea(c, a.x, a.y + 10, b.x, b.y);
    luz(c, b.x, b.y, 90, AGUA, .5); luz(c, (a.x + b.x) / 2, (a.y + b.y) / 2, 160, AGUA, .12); c.restore();
  }
  // El nombre del teorema: luz que barre de lado a lado, como faros que pasan.
  const aBar = ventana(t, q.sellama - .1, q.antes - .2, .5, .3);
  if (aBar > .01) {
    c.save(); c.globalAlpha = alfa * aBar; c.translate(540, 960); c.rotate(-.5);
    for (let j = -1; j <= 1; j++) { const f = (((t - q.sellama) / 1.7) % 1 + 1) % 1, y = (f + j) * 2600 - 1300;
      const g = c.createLinearGradient(0, y - 380, 0, y + 380); g.addColorStop(0, "rgba(255,214,160,0)"); g.addColorStop(.5, "rgba(255,214,160,0.13)"); g.addColorStop(1, "rgba(255,214,160,0)");
      c.fillStyle = g; c.fillRect(-1400, y - 380, 2800, 760); }
    c.restore();
  }
  // ----- marcas AGUA de altura -----
  // Al presentar la pared: aquí es bajita, aquí es alta.
  const xb = 1.15, xa = 4.1;
  const aB = alfa * ventana(t, q.baj1 - .05, q.alt1 - .25, .25, .35), aA = alfa * ventana(t, q.alt1 - .05, TA - .3, .25, .35);
  corcheteAltura(c, k, xb, altura(xb), altura(xb).toFixed(2), aB, ease.outCubic(prog(t, q.baj1 - .05, q.baj1 + .45)));
  corcheteAltura(c, k, xa, altura(xa), altura(xa).toFixed(2), aA, ease.outCubic(prog(t, q.alt1 - .05, q.alt1 + .5)));
  // Mientras pinta: la altura de la franja que está pintando.
  const aP = alfa * ventana(t, TA + .2, FIN_PINTA + 1.4, .3, .4);
  if (pintando && aP > .01 && rod.i >= 0) {
    const i = rod.i, xm = (i + .5) * WF;
    const crece = i === 0 ? ease.outCubic(prog(t, TA, TA + .5)) : 1;
    corcheteAltura(c, k, xm - WF * .32, m.h[i], m.h[i].toFixed(2), aP, crece, t > TB && t < TC ? 66 : 58);
  }
  // Los pasitos: el ancho de la franja (20 cm) y lo que gana cada una.
  const aW = alfa * ventana(t, q.franja - .2, TC - .2, .3, .3);
  if (aW > .01 && rod.i >= 0) {
    const i = rod.i, a = P(k, i * WF, -.02, 0), b = P(k, (i + 1) * WF, -.02, 0), y = a.y + 34;
    c.save(); c.globalAlpha = aW; c.strokeStyle = CREMA; c.lineWidth = 3; linea(c, a.x, y, b.x, y); linea(c, a.x, y - 12, a.x, y + 12); linea(c, b.x, y - 12, b.x, y + 12); c.restore();
    etiqueta(c, "0.20", "m", b.x + 22, y + 16, 46, CREMA, aW * .85, "left");
  }

  // ----- el rodillo -----
  const aR = smooth(prog(t, q.secreto + .1, q.secreto + .4)) * (1 - smooth(prog(t, q.sellama - .2, q.sellama + .5))) + ventana(t, q.fin1 - .3, DURACION + 2, .4, .1);
  if (aR > .01) {
    // Gotas de pintura del rodillo recién cargado.
    if (t < q.esta + 1.6) {
      for (let g = 0; g < 9; g++) {
        const ts = q.rod1 - .3 + g * .38 + (g % 3) * .07, edad = t - ts; if (edad < -.3 || edad > .9) continue;
        const gx = rod.x + ((g * 37) % 10 - 4.5) / 10 * WF * .8;
        const forma = clamp((edad + .3) / .3), zc = rod.z - DIAM / 2 - .004 - (edad > 0 ? 4.9 * edad * edad : 0);
        const p = P(k, gx, -.02 - DIAM, zc), rr = .006 * p.s * (.5 + .5 * forma);
        c.save(); c.globalAlpha = alfa * aR; c.fillStyle = BRASA; c.beginPath(); c.ellipse(p.x, p.y + rr * (edad > 0 ? 1.4 : .6), rr, rr * (edad > 0 ? 2.2 : 1.2), 0, 0, 6.29); c.fill();
        c.fillStyle = "rgba(255,220,190,0.6)"; c.beginPath(); c.arc(p.x - rr * .3, p.y + rr * .5, rr * .3, 0, 6.29); c.fill(); c.restore();
      }
    }
    let rx = rod.x, rz = rod.z, giro = rod.giro;
    if (t > FIN_PINTA + .5) { rz = rod.z + Math.sin(t * 1.6) * .015; giro = 2 * rz / DIAM + (t - FIN_PINTA) * .6; }
    // «Sumar lo que se acumula»: el rodillo regresa al principio y vuelve pintando de corrido; a su paso, cada altura se
    // vuelve a extender en pintura. Integrar es lo que hizo desde el principio.
    const a8 = q.derivar + .25, b8 = q.sumar + .3, c8 = q.sumar + .3, d8 = q.integrar - .1;
    if (t > a8 && t < d8 + .9) {
      if (t < b8) { const p = ease.inOutCubic(prog(t, a8, b8)); rx = lerp(L + .16, -.12, p); rz = .6 + Math.sin(p * Math.PI) * .9; giro = t * 9; }
      else if (t < d8) { const p = prog(t, c8, d8); rx = lerp(-.05, L + .05, p); const hh = Math.max(.25, altura(clamp(rx, 0, L)));
        rz = ZB + (hh - DIAM) * Math.abs(Math.sin((t - c8) * Math.PI / .14)); giro = 2 * rz / DIAM; }
      else { const p = ease.inOutCubic(prog(t, d8, d8 + .8)); rx = lerp(L + .05, L + .16, p); rz = lerp(ZB, .6, p); giro = 2 * rz / DIAM; }
    }
    if (t > q.fin1 - .5) { rx = L + .1; rz = .65 + Math.sin(t * 1.6) * .015 + ease.inOutSine(prog(t, q.rod9 - .2, q.rod9 + .6)) * .25 * (1 - ease.inOutSine(prog(t, q.rod9 + .6, q.pared9 + .2))); giro = 2 * rz / DIAM + t * .8; }
    dibujaRodillo(c, k, m, rx, rz, giro, alfa * aR);
  }

  // ----- los instrumentos: área pintada (BRASA) y qué tan rápido crece (AGUA) -----
  const aC = alfa * ventana(t, TA - .1, q.medir - .6, .4, .5);
  if (aC > .01) {
    const area = t >= TA ? rod.area : 0;
    rotuloMono(c, "ÁREA PINTADA", 300, 248, 40, aC * .7, "center");
    odometro(c, area, 300, 352, 84, BRASA, aC);
  }
  const aV = alfa * ventana(t, q.que1 - .1, q.medir - .6, .35, .5);
  if (aV > .01 && rod.i >= 0) {
    const i = rod.i;
    rotuloMono(c, "CRECE POR METRO", 790, 248, 40, aV * .7, "center");
    etiqueta(c, m.h[i].toFixed(2), "m²", 790, 352, 84, AGUA, aV);
    // «Es la altura de la curva»: el ritmo y la altura se encienden juntos.
    const aIg = ventana(t, q.altura3 - .2, q.medir - .6, .3, .4);
    if (aIg > .01) {
      const xm = (i + .5) * WF - WF * .32, top = P(k, xm, -.02, m.h[i]);
      c.save(); c.globalAlpha = aIg * .8; c.strokeStyle = AGUA; c.lineWidth = 3; c.setLineDash([10, 12]); c.lineDashOffset = -t * 40;
      c.beginPath(); c.moveTo(790, 392); c.quadraticCurveTo(790, top.y - 150, top.x + 60, top.y - 100); c.stroke(); c.restore();
      luz(c, 790, 330, 220, AGUA, .22 * aIg);
    }
  }
  // Los pasitos: cada franja suma 0.20 × su altura y el número sube al contador.
  if (t > TB - .2 && t < TC + 1) {
    for (let i = 8; i < 15; i++) {
      const tFin = INICIO[i] + PERIODO[i] * .5, e = t - tFin; if (e < 0 || e > .9) continue;
      const xm = (i + .5) * WF, p = P(k, xm, -.02, m.h[i]);
      const u = ease.inOutCubic(e / .9), x = lerp(p.x + 40, 300, u), y = lerp(p.y - 200, 468, u);   // se apaga justo bajo la caja del contador
      etiqueta(c, "+" + (m.acum[i + 1] - m.acum[i]).toFixed(3), "", x, y, 48, BRASA, alfa * Math.sin(Math.PI * clamp(e / .9)) * 1.3);
    }
  }

  // ----- textos -----
  frase(c, t, q.que1 - .05, q.pasito - .35, ["¿Qué tan rápido crece ", { s: "lo pintado", it: true }, "?"], 1540, 68);
  frase(c, t, q.que2 - .05, q.medir - .5, ["qué tan rápido crece ", { s: "el área", it: true }, " = ", { s: "la altura", it: true, color: AGUA }], 1540, 66);
  frase(c, t, q.medir + .1, q.sumar - .25, ["medir qué tan rápido cambia"], 520, 66, { color: rgba(CREMA, .8) });
  frase(c, t, q.derivar - .15, q.sumar - .25, ["se llama ", { s: "derivar", it: true, color: AGUA }], 680, 120);
  frase(c, t, q.sumar + .05, q.yel - .2, ["sumar lo que se acumula"], 520, 66, { color: rgba(CREMA, .8) });
  frase(c, t, q.integrar - .15, q.yel - .2, ["se llama ", { s: "integrar", it: true }], 680, 120);
  // «La misma operación, en sentidos contrarios»: dos flechas que se separan.
  const aF = alfa * ventana(t, q.misma - .2, q.sellama - .5, .4, .4);
  if (aF > .01) {
    const sep = ease.inOutCubic(prog(t, q.sentidos - .1, q.sentidosE + .2)) * 70;
    const fl = (y: number, dir: number, s: string, col: string, ini: number) => {
      const a = smooth(prog(t, ini, ini + .35)) * aF; if (a <= .01) return;
      const x = 540 + dir * sep, ent = (1 - ease.outCubic(prog(t, ini, ini + .5))) * 60 * dir;
      c.save(); c.globalAlpha = a; c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 7; c.lineCap = "round";
      const xa = x - 330 + ent, xb = x + 330 + ent; linea(c, xa, y, xb, y);
      const hx = dir > 0 ? xb : xa; c.beginPath(); c.moveTo(hx + dir * 10, y); c.lineTo(hx - dir * 34, y - 22); c.lineTo(hx - dir * 34, y + 22); c.closePath(); c.fill();
      c.font = serif(84, true); c.textAlign = "center"; c.fillText(s, x + ent, y - 34); c.restore();
    };
    fl(470, 1, "integrar", BRASA, q.misma - .1);
    fl(660, -1, "derivar", AGUA, q.misma + .25);
  }
  frase(c, t, q.una - .1, q.sellama - .35, ["una ", { s: "deshace", it: true }, " a la otra"], 1540, 80);
  // El nombre.
  const aN = alfa * ventana(t, q.teorema - .1, q.antes - .35, .3, .4);
  if (aN > .01) {
    const e = ease.outCubic(prog(t, q.teorema - .1, q.teorema + .5)), f = resorte(t - q.fund + .1, 1.3, .5);
    c.save(); c.globalAlpha = aN; c.textAlign = "center";
    c.font = serif(84); c.fillStyle = rgba(CREMA, .9); c.fillText("el teorema", 540, 470 + (1 - e) * 30);
    c.save(); c.translate(540, 610); c.scale(.7 + .3 * f, .7 + .3 * f); c.font = serif(150, true); c.fillStyle = BRASA; c.fillText("fundamental", 0, 0); c.restore();
    c.font = serif(84); c.fillStyle = rgba(CREMA, .9); c.globalAlpha = aN * smooth(prog(t, q.fund + .5, q.fund + .9)); c.fillText("del cálculo", 540, 740);
    c.restore();
    luz(c, 540, 580, 420, BRASA, .14 * aN * (1 + .3 * Math.sin(t * 2.4)));
  }
  // Final: lo que crece y lo que se acumula; el renglón.
  const aZ = alfa * ventana(t, q.fin1 - .3, DURACION + 2, .4, .1);
  if (aZ > .01) {
    // «lo que crece»: las alturas de todas las franjas se encienden en AGUA; «lo que se acumula»: la pintura brilla.
    const aCr = ventana(t, q.crece9 - .1, q.son - .2, .3, .5), aAc = ventana(t, q.acum9 - .05, q.son + .4, .3, .6);
    for (let i = 0; i < NS; i++) {
      const xm = (i + .5) * WF, d = clamp((t - q.crece9 + .1) * 4 - i * .06);
      const a = P(k, xm, -.02, 0), b = P(k, xm, -.02, m.h[i] * ease.outCubic(d));
      if (aCr * d > .01) { c.save(); c.globalAlpha = aCr * aZ; c.strokeStyle = AGUA; c.lineWidth = 4; linea(c, a.x, a.y, b.x, b.y); c.restore(); }
    }
    // Ya escrito el renglón, la ida y vuelta sigue: una ola de luz recorre lo acumulado y enciende cada altura al pasar.
    const aOla = smooth(prog(t, q.sonE + .2, q.sonE + .8)) * aZ;
    if (aOla > .01) {
      const xo = ((t - q.sonE - .2) / 1.9 % 1) * (L + 1.6) - .8;
      c.save(); c.globalAlpha = aOla * .55; columnas(c, k, m.brillo, Math.max(0, xo - .45), Math.min(L, xo + .45), HCM, 1, .05); c.restore();
      for (let i = 0; i < NS; i++) { const xm = (i + .5) * WF, d = 1 - Math.abs(xm - xo) / .6; if (d <= 0) continue;
        const a = P(k, xm, -.02, 0), b = P(k, xm, -.02, m.h[i]); c.save(); c.globalAlpha = aOla * d; c.strokeStyle = AGUA; c.lineWidth = 4; linea(c, a.x, a.y, b.x, b.y); c.restore(); }
    }
    if (aAc > .01) { const bar = prog(t, q.acum9 - .05, q.acum9E + .3); c.save(); c.globalAlpha = aAc * .5 * (.6 + .4 * Math.sin(Math.PI * bar)); columnas(c, k, m.brillo, 0, L * ease.inOutCubic(bar), HCM, 1, .05); c.restore(); }
    frase(c, t, q.crece9 - .1, q.son - .3, ["lo que ", { s: "crece", it: true, color: AGUA }, " y lo que ", { s: "se acumula", it: true }], 1540, 72);
    const RENGLON: Trazo[] = [{ s: "d/dx", color: AGUA, it: true }, { s: " ∫ ", color: BRASA, it: false }, { s: "f", color: BRASA }, { s: " = ", it: false }, { s: "f(x)", color: AGUA }];
    renglon(c, t, q.son - .15, q.sonE + .9, RENGLON, 760, 140, aZ);
  }
  c.restore();
}

// ---------- 12. el arco de Arquímedes y la curva que crece a su ritmo ----------
function arco(c: Ctx, t: number, m: Mundo, alfa: number) {
  const U = 320, X = (x: number) => 540 + x * U, YF = (y: number) => 660 - y * U, YA = (y: number) => 1380 - y * U;
  const Fx = (x: number) => x - x ** 3 / 3;
  const zA = 1 + (t - q.despues) * .03;
  c.save(); c.globalAlpha = alfa; c.translate(540, 1000); c.scale(zA, zA); c.translate(-540, -1000);
  // El arco hecho pared: aplanado, del mismo material.
  const sube = ease.outBack(prog(t, q.despues - .2, q.despues + .5), 1.2);
  c.save(); c.translate(0, (1 - sube) * 260);
  c.beginPath(); c.moveTo(X(-1), YA(0)); for (let j = 0; j <= 80; j++) { const x = -1 + j / 40; c.lineTo(X(x), YA(parab(x))); } c.closePath();
  c.save(); c.clip(); c.drawImage(m.pared, 2.6 * R, (HCM - 1.15) * R, 2.2 * R, 1.1 * R, X(-1.1), YA(1.05), 2.2 * U, 1.1 * U);
  // «El área sale casi sola»: se pinta de un barrido.
  const pinta = ease.inOutCubic(prog(t, q.yarea - .05, q.yarea + .7));
  if (pinta > 0) c.drawImage(m.pintura, 2.6 * R, (HCM - 1.15) * R, 2.2 * R * pinta, 1.1 * R, X(-1.1), YA(1.05), 2.2 * U * pinta, 1.1 * U);
  c.restore();
  c.strokeStyle = "rgba(0,0,0,0.6)"; c.lineWidth = 6; linea(c, X(-1.15), YA(0) + 3, X(1.15), YA(0) + 3);
  c.restore();
  // El punto que recorre x de −1 a 1, a este ritmo.
  const px = -1 + 2 * ease.inOutSine(prog(t, q.basta, q.ritmoE + .25));
  const aMov = smooth(prog(t, q.basta - .2, q.basta + .3));
  // La curva F, que crece con pendiente igual a la altura del arco.
  const aF = smooth(prog(t, q.basta - .3, q.basta + .2));
  if (aF > .01) {
    c.save(); c.globalAlpha = alfa * aF;
    c.strokeStyle = rgba(CREMA, .25); c.lineWidth = 2; linea(c, X(-1.2), YF(0), X(1.2), YF(0));
    c.strokeStyle = BRASA; c.lineWidth = 7; c.lineCap = "round"; c.beginPath();
    const n = 120; for (let j = 0; j <= n; j++) { const x = -1 + (px + 1) * j / n; if (j) c.lineTo(X(x), YF(Fx(x))); else c.moveTo(X(x), YF(Fx(x))); }
    c.stroke(); luz(c, X(px), YF(Fx(px)), 80, BRASA, .45);
    // Terminada la curva, un pulso de luz la recorre: lo que se va acumulando.
    if (t > q.ritmoE + .25) { const u = ((t - q.ritmoE - .25) / 1.3) % 1, xx = -1 + 2 * u; luz(c, X(xx), YF(Fx(xx)), 110, BRASA, .55 * Math.sin(Math.PI * u)); }
    c.restore();
    rotuloMono(c, "F(x) = x − x³/3", X(-1.05), YF(.8), 44, alfa * aF * .85, "left", BRASA);
  }
  if (aMov > .01) {
    const h = parab(px), xa = X(px);
    // La altura del arco (AGUA) y la tangente de F con esa misma pendiente.
    c.save(); c.globalAlpha = alfa * aMov; c.strokeStyle = AGUA; c.lineWidth = 6; c.lineCap = "round";
    linea(c, xa, YA(0), xa, YA(h)); luz(c, xa, YA(h), 60, AGUA, .4);
    const l = 120 / Math.sqrt(1 + h * h);
    linea(c, xa - l, YF(Fx(px)) + l * h, xa + l, YF(Fx(px)) - l * h);
    c.strokeStyle = rgba(CREMA, .3); c.lineWidth = 2; c.setLineDash([8, 10]); linea(c, xa, YF(Fx(px)) + 20, xa, YA(h) - 20); c.setLineDash([]);
    c.restore();
    const aNum = alfa * aMov * (1 - smooth(prog(t, q.yarea, q.yarea + .4)));
    etiqueta(c, h.toFixed(2), "", xa + 70, YA(h) + 20, 50, AGUA, aNum, "left");
    etiqueta(c, h.toFixed(2), "", xa + 60, YF(Fx(px)) + 70, 50, AGUA, aNum, "left");
  }
  // «Y el área sale casi sola»: F sube 4/3 de punta a punta, y eso mide el arco.
  const aS = smooth(prog(t, q.yarea + .2, q.yarea + .7));
  if (aS > .01) {
    const xr = X(1) + 70;
    c.save(); c.globalAlpha = alfa * aS; c.strokeStyle = BRASA; c.lineWidth = 5;
    c.setLineDash([6, 8]); linea(c, X(-1), YF(Fx(-1)), xr + 20, YF(Fx(-1))); linea(c, X(1), YF(Fx(1)), xr + 20, YF(Fx(1))); c.setLineDash([]);
    linea(c, xr, YF(Fx(-1)), xr, YF(Fx(1))); c.restore();
    etiqueta(c, "4/3", "", xr - 20, YF(0) + 20, 72, BRASA, alfa * aS, "right");
    const rb = resorte(t - q.yarea - .5, 1.2, .45);
    c.save(); c.translate(540, 1480); c.scale(rb, rb); etiqueta(c, "= 4/3", "", 0, 0, 80, BRASA, alfa * aS); c.restore();
  }
  frase(c, t, q.quecurva - .1, q.yarea - .2, ["¿qué curva crece ", { s: "a este ritmo", it: true, color: AGUA }, "?"], 1530, 66);
  c.restore();
}

// ---------- 13. Newton y Leibniz ----------
function nombres(c: Ctx, t: number, alfa: number) {
  const aN = smooth(prog(t, q.newton - .15, q.newton + .25)), aL = smooth(prog(t, q.leibniz - .15, q.leibniz + .25));
  const sep = ease.inOutCubic(prog(t, q.cada - .1, q.cada + .8)) * 60;
  const choca = ease.inCubic(prog(t, q.pelearon - .45, q.pelearon));
  const empuja = t > q.pelearon ? Math.sin((t - q.pelearon) * 7.5) * 46 * Math.exp(-(t - q.pelearon) * .25) : 0;
  const zN = 1 + (t - q.newton) * .015;
  c.save(); c.globalAlpha = alfa; c.translate(540, 900); c.scale(zN, zN); c.translate(-540, -900);
  const xN = lerp(300 - sep, 395, choca) + empuja, xL = lerp(780 + sep, 685, choca) + empuja;
  const tiembla = t > q.pelearon ? vibra(4, t, 3) : { x: 0, y: 0 };
  const bN = Math.sin(t * 2.0) * 22 * (1 - choca), bL = Math.sin(t * 1.6 + 2) * 22 * (1 - choca);
  const entraN = (1 - ease.outExpo(prog(t, q.newton - .2, q.newton + .6))) * -300, entraL = (1 - ease.outExpo(prog(t, q.leibniz - .2, q.leibniz + .6))) * 300;
  c.textAlign = "center";
  c.globalAlpha = alfa * aN; c.font = serif(112); c.fillStyle = CREMA; c.fillText("Newton", xN + entraN + tiembla.x - 60 * choca, 760 + bN);
  c.font = serif(190, true); c.fillStyle = AGUA; c.fillText("x", xN + entraN - 60 * choca, 1020 + bN);
  c.beginPath(); c.arc(xN + entraN - 60 * choca + 10, 860 + bN, 15, 0, 6.29); c.fill();
  c.globalAlpha = alfa * aL; c.font = serif(112); c.fillStyle = CREMA; c.fillText("Leibniz", xL + entraL - tiembla.x + 60 * choca, 760 + bL);
  c.font = serif(210); c.fillStyle = BRASA; c.fillText("∫", xL + entraL + 60 * choca, 1040 + bL);
  if (choca > .9) luz(c, (xN + xL) / 2, 800, 260, "#FFE2C0", .25 * Math.exp(-(t - q.pelearon) * 2.5));
  // Los años de la pelea: de 1699 a la muerte de Leibniz, 1716.
  const aY = smooth(prog(t, q.pelearon + .2, q.pelearon + .5));
  if (aY > .01) {
    const yr = Math.round(lerp(1699, 1716, ease.inOutSine(prog(t, q.pelearon + .3, q.primeroE - .1))));
    etiqueta(c, String(yr), "", 540, 1290, 110, CREMA, alfa * aY);
    rotuloMono(c, "1699 — 1716", 540, 1380, 40, alfa * aY * .6, "center");
  }
  c.restore();
}

export const Pieza: React.FC = () => <Lienzo dibuja={dibuja} preparar={prepara} fondo={FONDO} />;
