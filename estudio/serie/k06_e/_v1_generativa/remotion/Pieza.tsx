// Capítulo 6 de «Cálculo, el idioma del cambio»: el número e.
// Un contador mecánico de banco y un peso de cobre. Con 100% de interés al año pagado 1, 2, 12, 365 veces o a cada
// instante, el saldo sube (1 + 1/n)ⁿ = 2, 2.25, 2.613, 2.7146… y se frena en 2.718: el cobre que deja el saldo en el año
// es un muro escalonado que se alisa hasta ser la curva eˣ. Su tangente cae siempre una unidad atrás: crece a la velocidad
// de lo que ya tiene, y medir qué tan rápido crece devuelve la misma curva. Después, fichas de palabras de un modelo de
// lenguaje: puntajes negativos que pasan por e, salen positivos y se reparten hasta sumar 1 (softmax).
// Todas las cifras se calculan aquí: el saldo, los límites, eᶻ y las probabilidades (que suman 1 de verdad).
// BRASA = la cantidad (el cobre, la curva, las barras); AGUA = el cambio (la tangente, la derivada). Renglón: d/dx eˣ = eˣ.
import React from "react";
import { caida, muestreaTexto, resorte } from "../../kit";
import { cue, Lienzo, mono, serif } from "../../marca";
import type { Trazo } from "../calculo";
import { AGUA, BRASA, cabecera, clamp, CREMA, ease, FONDO, fondo, frase, lerp, luz, prog, renglon, respira, rgba, smooth, vibra, vineta } from "../calculo";
import palabras from "./palabras.json";
import duracion from "./duracion.json";

export const DURACION = duracion.dur;
const T = cue(palabras);
const P = palabras as { w: string; s: number; e: number }[];
type Ctx = CanvasRenderingContext2D;

// ---------- los tiempos de la voz ----------
const iH = T("dos punto siete uno ocho").i;                       // el gancho
const iF = T("frena en").i + 2;                                    // «se frena en 2.718»
const iZ = T("dos punto siete uno ocho", T("lees").i).i;          // el final
const dig = (i: number) => [0, 1, 2, 3, 4].map((k) => P[i + k].s); // dos, punto, siete, uno, ocho
const DH = dig(iH), DF = dig(iF), DZ = dig(iZ);
const q = {
  chat: T("chatgpt").s, pasa: T("pasa por").s,
  y: T("y ese número salió").s, salio: T("salió").s, banco: T("de un banco").s, bancoE: T("de un banco").e,
  imagina: T("imagina").s, cien: T("cien por ciento").s, anio1: T("interés al año").e,
  metes: T("metes").s, peso: T("un peso").s, alanio: T("al año tienes").s, dos1: P[T("tienes dos").i + 1].s,
  ahora: T("ahora pide").s, medio: T("medio año").s, anio2: T("medio año").e, otra: T("la otra mitad").s, finalW: T("al final").s, finalE: T("al final").e,
  loque: T("lo que ganaste").s, ganaste: T("ganaste").s, tambien: T("también gana").s, ganaE: T("también gana").e,
  terminas: T("terminas").s, dospesos: T("dos pesos").s, veinti: T("veinticinco").s, veintiE: T("veinticinco").e,
  quete: T("que te pague").s, mes: T("cada mes").s, s261: T("dos sesenta").s, s261e: T("sesenta y uno").e,
  dia: T("cada día").s, s271: T("dos setenta").s, s271e: T("setenta y uno").e,
  segundo: T("cada segundo").s, instante: T("cada instante").s, instanteE: T("cada instante").e, ya: T("y ya casi").s, sube: T("no sube").e,
  frena: T("se frena").s,
  esenum: T("ese número se llama").s, llama: T("se llama e").s, eE: T("se llama e").e,
  jacob: T("jacob").s, bern: T("bernoulli").s, topo: T("se topó").s, mil: T("mil seiscientos").s, tres: T("ochenta y tres").e,
  especial: T("lo especial").s, dinero: T("un dinero").s, encada: T("en cada instante").s, velocidad: T("a la velocidad").s, tiene: T("ya tiene").e,
  si: T("si mides").s, rapido: T("qué tan rápido crece la").s, derivada: T("su derivada").s, derivadaE: T("su derivada").e,
  devuelve: T("te devuelve").s, misma: T("la misma curva").s, mismaE: T("la misma curva").e,
  ahora2: T("ahora chatgpt").s, antes: T("antes de cada").s, pedazo: T("pedazo").s, puntaje: T("le da un puntaje").s, opcion: T("cada opción").e,
  puntajes: T("puntajes feos").s, feos: T("feos").s, negativos: T("negativos").s, desord: T("desordenados").s,
  para: T("para volverlos").s, prob: T("probabilidades").s, eleva: T("eleva e").s, elevaE: T("cada puntaje", T("eleva e").i).e,
  todo: T("todo sale positivo").s, mejores: T("las mejores").s, despegan: T("despegan").e,
  aprender: T("al aprender").s, deriv2: T("la derivada no").s, esmisma: T("es la misma curva").s, esmismaE: T("es la misma curva").e,
  aese: T("a ese paso").s, softmax: T("softmax").s, softmaxE: T("softmax").e,
  unnum: T("un número que nació").s, nacio: T("nació").s, decide: T("decide").s, lees: T("lees").e,
};
// El único corte duro: cae justo donde entra la música (la partitura usa el mismo instante).
const CORTE = q.ahora2 - .07;

// ---------- las cuentas ----------
/** (1 + 1/n)^k, sin perder precisión cuando n es enorme. */
const capital = (n: number, k: number) => Math.exp(k * Math.log1p(1 / n));
const limite = (n: number) => capital(n, n);
const SEGUNDOS = 365 * 24 * 3600;                 // 31 536 000 pagos: uno por segundo
/** Las opciones del modelo: puntajes crudos (logits) feos y negativos. */
const OPC = [
  { w: "caliente", z: -.8 }, { w: "rico", z: -1.9 }, { w: "cargado", z: -2.6 }, { w: "frío", z: -3.2 }, { w: "azul", z: -6.0 },
];
const EZ = OPC.map((o) => Math.exp(o.z));
const SUMA = EZ.reduce((a, b) => a + b, 0);
const PROB = EZ.map((v) => v / SUMA);
/** Porcentajes con un decimal que suman exactamente 100.0 (mayor residuo). */
const PCT = (() => {
  const mil = PROB.map((p) => p * 1000), base = mil.map(Math.floor);
  let falta = 1000 - base.reduce((a, b) => a + b, 0);
  const orden = mil.map((v, i) => [v - Math.floor(v), i]).sort((a, b) => b[0] - a[0]);
  for (const [, i] of orden) { if (falta <= 0) break; base[i]++; falta--; }
  return base.map((b) => (b / 10).toFixed(1) + "%");
})();
const ORDEN_A = [3, 0, 4, 1, 2], ORDEN_B = [1, 4, 0, 2, 3], ORDEN_C = [4, 2, 3, 0, 1], ORDEN_S = [0, 1, 2, 3, 4];
const BARRA = 560;                                 // píxeles por unidad en las barras y en la curva de las fichas

// ---------- utilidades ----------
function ventana(t: number, a: number, b: number, fi = .35, fo = .35) { return smooth(prog(t, a - fi, a)) * (1 - smooth(prog(t, b, b + fo))); }
function linea(c: Ctx, ax: number, ay: number, bx: number, by: number) { c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.stroke(); }
function redondo(c: Ctx, x: number, y: number, w: number, h: number, r: number) {
  r = Math.min(r, w / 2, h / 2);
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
/** Un tambor que gira hasta caer en su dígito justo cuando la voz lo dice (con un rebotito del trinquete). */
function aterriza(t: number, digito: number, ini: number, cae: number, vueltas: number) {
  return digito + 10 * vueltas * (1 - ease.outBack(prog(t, ini, cae), 1.4));
}

// ---------- la cámara: cada toma mira lo que la voz nombra ----------
/** El punto (fx, fy) del mundo cae en (ax, ay) de la pantalla, con zoom z. */
type Cam = { fx: number; fy: number; z: number; ax: number; ay: number };
const CAM0: Cam = { fx: 540, fy: 960, z: 1, ax: 540, ay: 960 };
type Toma = { t: number; d: number; v: Partial<Cam> };
function camara(t: number, tomas: Toma[], base: Cam = CAM0): Cam {
  let v = base;
  for (const k of tomas) {
    if (t < k.t) break;
    const e = ease.inOutCubic(prog(t, k.t, k.t + k.d)), w = { ...v, ...k.v };
    v = { fx: lerp(v.fx, w.fx, e), fy: lerp(v.fy, w.fy, e), z: lerp(v.z, w.z, e), ax: lerp(v.ax, w.ax, e), ay: lerp(v.ay, w.ay, e) };
  }
  return v;
}
function enfoca(c: Ctx, k: Cam) { c.translate(k.ax, k.ay); c.scale(k.z, k.z); c.translate(-k.fx, -k.fy); }
/** El golpe del trinquete: el contador da un respingo cada vez que un tambor cae en su dígito. */
function respingo(t: number, ts: number[], amp: number[]) {
  return ts.reduce((a, d, k) => { const g = t - d; return a + (g > 0 ? amp[k] * Math.exp(-g * 9) * Math.sin(g * 26) : 0); }, 0);
}

// ---------- el contador mecánico ----------
const CEL = { w: 128, h: 210, gap: 10, punto: 44, pad: 40 };
function tambor(c: Ctx, x: number, y: number, w: number, h: number, v: number, color: string) {
  if (w < 2) return;
  c.save(); c.beginPath(); c.rect(x - w / 2, y - h / 2, w, h); c.clip();
  const g = c.createLinearGradient(0, y - h / 2, 0, y + h / 2);
  g.addColorStop(0, "#030303"); g.addColorStop(.5, "#2B2621"); g.addColorStop(1, "#030303");
  c.fillStyle = g; c.fillRect(x - w / 2, y - h / 2, w, h);
  const R = h * .74, base = Math.floor(v);
  c.font = mono(h * .66); c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = color;
  for (let k = base - 2; k <= base + 3; k++) {
    const th = (k - v) * .82; if (Math.abs(th) > 1.45) continue;
    const co = Math.cos(th);
    c.save(); c.globalAlpha = co ** 1.6; c.translate(x, y + Math.sin(th) * R); c.scale(Math.min(1, w / CEL.w), co);
    c.fillText(String(((k % 10) + 10) % 10), 0, 0); c.restore();
  }
  c.restore();
}
/** Odómetro: el último tambor descansa en cada dígito y rueda rápido; los de arriba solo se mueven al acarrear. */
function odometro(X: number, nd: number): number[] {
  const v = Math.max(0, X) * 10 ** nd + 1e-6;
  const fr = v - Math.floor(v), L = Math.floor(v) + smooth(clamp((fr - .8) / .2));
  const base = Math.floor(L), f = L - base, out: number[] = [];
  for (let j = nd; j >= 0; j--) { const p = 10 ** j; out.push(Math.floor(base / p) % 10 + (base % p === p - 1 ? f : 0)); }
  return out;
}
type OpCont = { alfa?: number; cuarto?: number; punto?: number; brillo?: number; saldo?: number; colores?: string[] };
function contador(c: Ctx, t: number, cx: number, cy: number, s: number, vals: number[], o: OpCont = {}) {
  const A = o.alfa ?? 1; if (A <= .01) return;
  const q4 = clamp(o.cuarto ?? 1), wd = [CEL.w, CEL.w, CEL.w, CEL.w * q4];
  const W = CEL.pad * 2 + wd[0] + CEL.punto + wd[1] + CEL.gap + wd[2] + (CEL.gap + wd[3]) * q4, H = CEL.h + CEL.pad * 1.7;
  c.save(); c.globalAlpha = A; c.translate(cx, cy); c.scale(s, s);
  luz(c, 0, H * .62, W * .75, "#000000", .55);
  // Caja de latón: luz arriba a la izquierda, bisel.
  const g = c.createLinearGradient(-W / 2, -H / 2, W / 2, H / 2);
  g.addColorStop(0, "#9A8462"); g.addColorStop(.35, "#5A4A34"); g.addColorStop(.75, "#2E261C"); g.addColorStop(1, "#16120D");
  c.fillStyle = g; redondo(c, -W / 2, -H / 2, W, H, 26); c.fill();
  c.strokeStyle = rgba("#E9D6B0", .35); c.lineWidth = 3; redondo(c, -W / 2 + 2, -H / 2 + 2, W - 4, H - 4, 24); c.stroke();
  for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) {        // tornillos
    const x = sx * (W / 2 - 18), y = sy * (H / 2 - 18), tg = c.createRadialGradient(x - 2, y - 2, 1, x, y, 8);
    tg.addColorStop(0, "#D8C8A8"); tg.addColorStop(1, "#3A3024"); c.fillStyle = tg; c.beginPath(); c.arc(x, y, 7, 0, 6.29); c.fill();
  }
  // Ventana oscura y los tambores.
  const wx = -W / 2 + CEL.pad - 10, ww = W - CEL.pad * 2 + 20;
  c.fillStyle = "#050404"; redondo(c, wx, -CEL.h / 2 - 10, ww, CEL.h + 20, 12); c.fill();
  let x = -W / 2 + CEL.pad;
  const pos: number[] = [];
  pos.push(x + wd[0] / 2); x += wd[0] + CEL.punto;
  pos.push(x + wd[1] / 2); x += wd[1] + CEL.gap;
  pos.push(x + wd[2] / 2); x += wd[2] + CEL.gap * q4;
  pos.push(x + wd[3] / 2);
  for (let i = 0; i < 4; i++) {
    if (i === 3 && q4 < .02) continue;
    tambor(c, pos[i], 0, wd[i], CEL.h, vals[i] ?? 0, o.colores?.[i] ?? CREMA);
  }
  // El punto decimal, pintado en el marco: se enciende cuando la voz dice «punto».
  const pp = o.punto ?? 1, px = -W / 2 + CEL.pad + wd[0] + CEL.punto / 2;
  c.fillStyle = pp > .5 ? BRASA : rgba(CREMA, .5); c.beginPath(); c.arc(px, CEL.h * .32, 9, 0, 6.29); c.fill();
  if (pp > .01) luz(c, px, CEL.h * .32, 50, BRASA, .5 * pp);
  // Sombra de los tambores y reflejo del cristal.
  const sg = c.createLinearGradient(0, -CEL.h / 2, 0, CEL.h / 2);
  sg.addColorStop(0, "rgba(0,0,0,0.65)"); sg.addColorStop(.3, "rgba(0,0,0,0)"); sg.addColorStop(.7, "rgba(0,0,0,0)"); sg.addColorStop(1, "rgba(0,0,0,0.7)");
  c.fillStyle = sg; c.fillRect(wx, -CEL.h / 2 - 10, ww, CEL.h + 20);
  c.fillStyle = "rgba(255,246,230,0.06)"; c.beginPath(); c.moveTo(wx, -CEL.h / 2 - 10); c.lineTo(wx + ww * .45, -CEL.h / 2 - 10); c.lineTo(wx + ww * .25, CEL.h / 2 + 10); c.lineTo(wx, CEL.h / 2 + 10); c.closePath(); c.fill();
  if ((o.brillo ?? 0) > .01) luz(c, 0, 0, W * .6, BRASA, .28 * (o.brillo ?? 0));
  // La placa grabada del banco.
  const sa = o.saldo ?? 0;
  if (sa > .01) {
    c.globalAlpha = A * sa; c.fillStyle = "#2A2219"; redondo(c, -150, H / 2 + 14, 300, 72, 12); c.fill();
    c.strokeStyle = rgba("#D9C39A", .4); c.lineWidth = 2; redondo(c, -150, H / 2 + 14, 300, 72, 12); c.stroke();
    c.font = mono(44); c.fillStyle = rgba("#E9D6B0", .88); c.textAlign = "center"; c.textBaseline = "middle";
    // @ts-ignore letterSpacing existe en Chrome
    c.letterSpacing = "10px"; c.fillText("SALDO", 5, H / 2 + 51);
  }
  c.restore();
}

// ---------- fichas de palabras ----------
const PX_F = 56;
function anchoFicha(c: Ctx, s: string, px = PX_F) { c.font = serif(px); return c.measureText(s).width + px * .78; }
function ficha(c: Ctx, x: number, y: number, s: string, alfa: number, o: { px?: number; w?: number; brillo?: number; rot?: number; esc?: number } = {}) {
  if (alfa <= .01) return;
  const px = o.px ?? PX_F, w = o.w ?? anchoFicha(c, s, px), h = px * 1.46, k = o.esc ?? 1;
  c.save(); c.globalAlpha = alfa; c.translate(x, y); c.rotate(o.rot ?? 0); c.scale(k, k);
  luz(c, 0, h * .55, w * .7, "#000000", .45);
  c.fillStyle = "#7A6C58"; redondo(c, -w / 2, -h / 2 + 7, w, h, 12); c.fill();               // canto
  const g = c.createLinearGradient(0, -h / 2, 0, h / 2);
  g.addColorStop(0, "#F6EEDF"); g.addColorStop(.55, "#E2D6C0"); g.addColorStop(1, "#C7B89D");
  c.fillStyle = g; redondo(c, -w / 2, -h / 2, w, h, 12); c.fill();
  c.strokeStyle = "rgba(255,255,255,0.55)"; c.lineWidth = 2; c.beginPath(); c.moveTo(-w / 2 + 12, -h / 2 + 2); c.lineTo(w / 2 - 12, -h / 2 + 2); c.stroke();
  c.font = serif(px); c.fillStyle = "#2B231B"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(s, 0, 3);
  if ((o.brillo ?? 0) > .01) { c.globalAlpha = alfa * (o.brillo ?? 0); c.strokeStyle = BRASA; c.lineWidth = 4; redondo(c, -w / 2 - 4, -h / 2 - 4, w + 8, h + 12, 14); c.stroke(); }
  c.restore();
}

// ---------- el cobre ----------
const COBRE = ["#40190A", "#9C522B", "#F2B183", "#C46D3D", "#3E1C0D"];
/** El saldo de hoy: una columna de cobre. capas = alturas (px desde la base) donde se pegó cada pago. */
function columna(c: Ctx, x: number, yb: number, hpx: number, capas: number[], alfa: number, sello = 0, sombra = true) {
  if (alfa <= .01 || hpx <= .6) return;
  const rx = 46, ry = 12, yt = yb - hpx;
  c.save(); c.globalAlpha = alfa;
  if (sombra) luz(c, x, yb + 6, 120, "#000000", .55);
  const g = c.createLinearGradient(x - rx, 0, x + rx, 0);
  [0, .22, .42, .62, 1].forEach((p, i) => g.addColorStop(p, COBRE[i]));
  c.fillStyle = g; c.beginPath(); c.moveTo(x - rx, yt); c.lineTo(x - rx, yb); c.ellipse(x, yb, rx, ry, 0, Math.PI, 0, true); c.lineTo(x + rx, yt); c.closePath(); c.fill();
  for (const h of capas) {
    if (h <= 2 || h >= hpx - 2) continue;
    c.strokeStyle = "rgba(48,18,6,0.75)"; c.lineWidth = 2.5; c.beginPath(); c.ellipse(x, yb - h, rx, ry, 0, 0, Math.PI); c.stroke();
    c.strokeStyle = "rgba(255,212,170,0.22)"; c.lineWidth = 1.5; c.beginPath(); c.ellipse(x, yb - h + 3, rx, ry, 0, .2, Math.PI - .2); c.stroke();
  }
  const tg = c.createRadialGradient(x - 12, yt - 4, 2, x, yt, rx);
  tg.addColorStop(0, "#FFD8B6"); tg.addColorStop(.6, "#D88A55"); tg.addColorStop(1, "#8A4423");
  c.fillStyle = tg; c.beginPath(); c.ellipse(x, yt, rx, ry, 0, 0, 6.29); c.fill();
  c.strokeStyle = "rgba(255,236,214,0.55)"; c.lineWidth = 1.5; c.beginPath(); c.ellipse(x, yt, rx, ry, 0, 0, 6.29); c.stroke();
  if (sello > .01) {
    c.globalAlpha = alfa * sello; c.font = mono(34); c.fillStyle = "rgba(58,22,8,0.8)"; c.textAlign = "center"; c.textBaseline = "middle";
    c.fillText("$1", x, yb - Math.min(hpx, 235) / 2);
  }
  c.restore();
}

// ---------- el banco: el año, los pagos y el muro de cobre ----------
type Mapa = { ox: number; oy: number; sx: number; sy: number };
const MG: Mapa = { ox: 130, oy: 1330, sx: 640, sy: 235 };      // el año (0 a 1) y el saldo en pesos
const XG: Mapa = { ox: 700, oy: 1250, sx: 200, sy: 200 };      // la curva eˣ, misma escala en los dos ejes
const XT: Mapa = { ox: 700, oy: 860, sx: 150, sy: 150 };       // la curva, arriba
const XB: Mapa = { ox: 700, oy: 1410, sx: 150, sy: 150 };      // lo que mide qué tan rápido crece, abajo
const CV: Mapa = { ox: 860, oy: 1250, sx: 125, sy: BARRA };    // la curva de las fichas: puntaje → eᶻ
const mezM = (a: Mapa, b: Mapa, k: number): Mapa => ({ ox: lerp(a.ox, b.ox, k), oy: lerp(a.oy, b.oy, k), sx: lerp(a.sx, b.sx, k), sy: lerp(a.sy, b.sy, k) });
const X = (M: Mapa, x: number) => M.ox + M.sx * x, Y = (M: Mapa, y: number) => M.oy - M.sy * y;

const CAE = q.peso - .45, H_CAE = 4, G_CAE = 30, REB = .28;          // el peso cae (la partitura usa la misma física)
const LLEGA = CAE + Math.sqrt(2 * H_CAE / G_CAE);
type Barrido = { n: number; tramos: [number, number, number, number][]; vuelve: number };
/** Cada «año» del banco: el cursor recorre enero → diciembre al ritmo de la voz. tramos: [t0, t1, año0, año1]. */
const BARR: Barrido[] = [
  { n: 1, tramos: [[LLEGA + .15, q.dos1 - .1, 0, 1]], vuelve: q.ahora - .6 },
  { n: 2, tramos: [[q.ahora + .1, q.anio2 + .02, 0, .5], [q.otra - .1, q.finalW + .05, .5, 1]], vuelve: q.veintiE + .3 },
  { n: 12, tramos: [[q.quete + .2, q.s261 - .1, 0, 1]], vuelve: q.s261e + .05 },
  { n: 365, tramos: [[q.dia + .08, q.s271 - .08, 0, 1]], vuelve: q.s271e + .05 },
  { n: SEGUNDOS, tramos: [[q.segundo + .1, q.instanteE + .3, 0, 1]], vuelve: Infinity },
];
const finBarrido = (b: Barrido) => b.tramos[b.tramos.length - 1][1];
// La cámara del banco. Grúa: el año sube a cuadro. «Al año»: recorre la regla de enero a diciembre. Cada resultado se mira
// de cerca en diciembre y se vuelve al año entero para rebobinar. «Ya casi no sube»: al techo.
const CAM_BANCO0: Cam = { ...CAM0, fy: 140 };
const TOMAS_BANCO: Toma[] = [
  { t: q.salio, d: q.cien - .35 - q.salio, v: { fy: 960 } },
  { t: q.cien - .4, d: .8, v: { fx: 210, fy: 1360, ax: 330, ay: 1250, z: 1.5 } },
  { t: q.cien + .4, d: q.anio1 - q.cien - .2, v: { fx: 700, ax: 640 } },
  { t: CAE - .45, d: 1.0, v: CAM0 },
  { t: q.dos1 - .15, d: .9, v: { fx: 770, fy: 1440, ax: 690, ay: 1440, z: 1.1 } },
  { t: BARR[0].vuelve, d: .8, v: CAM0 },
  { t: q.loque - .65, d: 1.6, v: { fx: 770, fy: 900, ax: 640, ay: 720, z: 1.3 } },
  { t: q.terminas - .05, d: 1.9, v: CAM0 },
  { t: q.s261 - .2, d: 1.0, v: { fx: 770, fy: 1440, ax: 690, ay: 1440, z: 1.1 } },
  { t: BARR[2].vuelve, d: .45, v: CAM0 },
  { t: q.s271 - .2, d: 1.0, v: { fx: 770, fy: 1440, ax: 690, ay: 1440, z: 1.1 } },
  { t: BARR[3].vuelve, d: .7, v: CAM0 },
  { t: q.ya - .35, d: q.frena + .6 - q.ya, v: { fx: 790, fy: 760, z: 1.8, ax: 600, ay: 960 } },
  { t: DF[4] + .05, d: q.esenum - .2 - DF[4], v: CAM0 },
];
function anio(b: Barrido, t: number) {
  let y = 0;
  for (const [t0, t1, y0, y1] of b.tramos) if (t >= t0) y = lerp(y0, y1, ease.inOutSine(prog(t, t0, t1)));
  return y;
}
/** En qué instante del video pasa el cursor por la fracción y del año (la inversa de anio). */
function cuandoPaga(b: Barrido, y: number) {
  for (const [t0, t1, y0, y1] of b.tramos) if (y >= y0 - 1e-9 && y <= y1 + 1e-9) { const u = clamp((y - y0) / (y1 - y0)); return t0 + Math.acos(1 - 2 * u) / Math.PI * (t1 - t0); }
  return Infinity;
}
/** Saldo cuando el cursor va en tc. Con n chico se paga por saltos (el último cae con resorte); con n grande es continuo. */
function saldo(b: Barrido, t: number, tc: number, resorteo = false) {
  const n = b.n;
  if (n > 60) return capital(n, n * tc);
  const K = Math.floor(n * tc + 1e-9); if (K === 0) return 1;
  const a = capital(n, K - 1), z = capital(n, K), age = t - cuandoPaga(b, K / n);
  return a + (z - a) * (resorteo ? ease.outBack(clamp(age / .26), 2.4) : clamp(age / .2));
}
function estadoBanco(t: number) {
  for (let i = 1; i < BARR.length; i++) {
    const ini = BARR[i].tramos[0][0];
    if (t < ini) {
      const a = BARR[i - 1];
      if (t >= a.vuelve) { const r = ease.inOutCubic(prog(t, a.vuelve, ini - .03)); return { i: i - 1, tc: 1 - r, reb: r }; }
      return { i: i - 1, tc: anio(a, t), reb: 0 };
    }
  }
  const L = BARR.length - 1; return { i: L, tc: anio(BARR[L], t), reb: 0 };
}

/** El perfil del saldo a lo largo del año, como puntos (escalones para n chico, curva para n grande). */
function perfil(n: number, hasta: number): [number, number][] {
  const out: [number, number][] = [[0, 0]];
  if (n <= 60) {
    const K = Math.floor(n * hasta + 1e-9);
    for (let k = 0; k <= Math.min(K, n - 1); k++) {
      const a = k / n, b = Math.min((k + 1) / n, hasta), h = capital(n, k);
      if (b <= a) break;
      out.push([a, h], [b, h]);
    }
  } else {
    for (let i = 0; i <= 160; i++) { const x = hasta * i / 160; out.push([x, capital(n, n * x)]); }
  }
  out.push([hasta, 0]);
  return out;
}

function muro(c: Ctx, M: Mapa, b: Barrido, t: number, tc: number, alfa: number, brilloCapa = 0) {
  if (alfa <= .01 || tc <= .001) return;
  const n = b.n;
  c.save(); c.globalAlpha = alfa;
  const g = c.createLinearGradient(0, Y(M, 2.8), 0, Y(M, 0));
  g.addColorStop(0, "#DE8F5E"); g.addColorStop(.4, "#A4552D"); g.addColorStop(1, "#3E1A0B");
  c.fillStyle = g;
  if (n <= 60) {
    const K = Math.floor(n * tc + 1e-9);
    for (let k = 0; k <= K; k++) {
      const a = k / n, bb = Math.min((k + 1) / n, tc); if (bb <= a) continue;
      const h = k === K ? saldo(b, t, tc, true) : capital(n, k);
      const x0 = X(M, a), x1 = X(M, bb), y0 = Y(M, 0), y1 = Y(M, h);
      c.fillStyle = g; c.fillRect(x0, y1, x1 - x0, y0 - y1);
      if (n <= 12) for (let j = 0; j < k; j++) {                      // las capas: cada pago se pegó encima del anterior
        const yj = Y(M, capital(n, j));
        c.fillStyle = "rgba(48,18,6,0.55)"; c.fillRect(x0, yj - 1, x1 - x0, 2.5);
        c.fillStyle = "rgba(255,212,170,0.16)"; c.fillRect(x0, yj + 2, x1 - x0, 1.5);
      }
      if (n <= 12 && k > 0) { c.fillStyle = "rgba(30,10,4,0.6)"; c.fillRect(x0 - 1, y1, 2.5, y0 - y1); }
      c.fillStyle = rgba("#FFC9A0", .8); c.fillRect(x0, y1, x1 - x0, 3);
      // La capa que se gana a medio año (n = 2): brilla cuando la voz dice que también gana.
      if (n === 2 && k === 1 && brilloCapa > .01) {
        c.fillStyle = rgba(BRASA, .55 * brilloCapa); c.fillRect(x0, Y(M, 1.5), x1 - x0, Y(M, 1) - Y(M, 1.5));
        luz(c, (x0 + x1) / 2, Y(M, 1.25), 260, BRASA, .3 * brilloCapa);
      }
    }
  } else {
    const pts = perfil(n, tc);
    c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(X(M, x), Y(M, y)) : c.moveTo(X(M, x), Y(M, y)))); c.closePath(); c.fill();
    c.strokeStyle = rgba("#FFC9A0", .85); c.lineWidth = 3; c.beginPath();
    pts.slice(1, -1).forEach(([x, y], i) => (i ? c.lineTo(X(M, x), Y(M, y)) : c.moveTo(X(M, x), Y(M, y)))); c.stroke();
  }
  c.restore();
}
function fantasma(c: Ctx, M: Mapa, n: number, alfa: number) {
  if (alfa <= .01) return;
  const pts = perfil(n, 1).slice(1, -1); pts.push([1, limite(n)]);
  c.save(); c.globalAlpha = alfa; c.strokeStyle = rgba(CREMA, .32); c.lineWidth = 2; c.setLineDash([10, 8]);
  c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(X(M, x), Y(M, y)) : c.moveTo(X(M, x), Y(M, y)))); c.stroke(); c.restore();
}
/** La regla del año: enero a diciembre, con una marca en cada pago. */
function regla(c: Ctx, M: Mapa, abre: number, n: number, tc: number, alfa: number) {
  if (alfa <= .01 || abre <= .01) return;
  const x0 = X(M, 0) - 26, x1 = lerp(x0, X(M, 1) + 26, abre), y = Y(M, 0) + 4;
  c.save(); c.globalAlpha = alfa;
  const g = c.createLinearGradient(0, y, 0, y + 44);
  g.addColorStop(0, "#B49A6E"); g.addColorStop(.5, "#7A6446"); g.addColorStop(1, "#3A2E20");
  c.fillStyle = g; redondo(c, x0, y, x1 - x0, 44, 6); c.fill();
  c.strokeStyle = rgba("#F2E2C0", .35); c.lineWidth = 2; linea(c, x0 + 6, y + 2, x1 - 6, y + 2);
  c.save(); c.beginPath(); c.rect(x0, y - 40, x1 - x0, 140); c.clip();
  for (let k = 0; k <= 12; k++) { const x = X(M, k / 12); c.strokeStyle = rgba("#1E1810", .8); c.lineWidth = k % 6 === 0 ? 3 : 2; linea(c, x, y + 4, x, y + (k % 6 === 0 ? 30 : 18)); }
  c.font = mono(24); c.fillStyle = rgba("#1E1810", .75); c.textAlign = "center"; c.textBaseline = "alphabetic";
  "EFMAMJJASOND".split("").forEach((l, k) => c.fillText(l, X(M, (k + .5) / 12), y + 38));
  // Las marcas de pago del año en curso: se encienden cuando el cursor las pasa.
  if (n <= 400) {
    for (let k = 1; k <= n; k++) {
      const x = X(M, k / n), on = tc >= k / n - 1e-9;
      c.fillStyle = on ? BRASA : rgba(CREMA, .25);
      const w = n > 40 ? 1.6 : 7; c.fillRect(x - w / 2, y - (n > 40 ? 12 : 16), w, n > 40 ? 12 : 16);
    }
  } else { c.fillStyle = BRASA; c.fillRect(X(M, 0), y - 10, X(M, tc) - X(M, 0), 10); }
  c.restore();
  c.font = serif(46, true); c.fillStyle = rgba(CREMA, .72 * abre); c.textBaseline = "alphabetic";
  c.textAlign = "left"; c.fillText("enero", X(M, 0) - 20, y + 96);
  c.textAlign = "right"; c.globalAlpha = alfa * smooth(prog(abre, .8, 1)); c.fillText("diciembre", X(M, 1) + 24, y + 96);
  c.restore();
}

// ---------- texto con exponentes ----------
type Pz = { s: string; it?: boolean; mono?: boolean; color?: string; sup?: boolean; sub?: boolean };
function rico(c: Ctx, partes: Pz[], x: number, y: number, px: number, alfa: number, ancho = 900, alin: "center" | "left" = "center") {
  if (alfa <= .01) return;
  const fuente = (p: Pz, k: number) => (p.mono ? mono(k * (p.sup || p.sub ? .6 : 1) * .86) : serif(k * (p.sup || p.sub ? .6 : 1), !!p.it));
  const mide = (k: number) => partes.reduce((w, p) => { c.font = fuente(p, k); return w + c.measureText(p.s).width; }, 0);
  let k = px; while (mide(k) > ancho && k > 24) k -= 2;
  let xx = alin === "center" ? x - mide(k) / 2 : x;
  c.save(); c.globalAlpha = alfa; c.textAlign = "left"; c.textBaseline = "alphabetic";
  for (const p of partes) {
    c.font = fuente(p, k); c.fillStyle = p.color ?? CREMA;
    c.fillText(p.s, xx, y + (p.sup ? -k * .42 : p.sub ? k * .18 : 0));
    xx += c.measureText(p.s).width;
  }
  c.restore();
}
function formula(c: Ctx, t: number, ini: number, fin: number, partes: Pz[], y = 1500, px = 68) {
  const a = smooth(prog(t, ini - .05, ini + .2)) * (1 - smooth(prog(t, fin, fin + .3)));
  rico(c, partes, 540, y + (1 - ease.outCubic(prog(t, ini - .05, ini + .4))) * 20, px, a);
}
const potencia = (n: string, rhs: string): Pz[] => [{ s: `(1 + 1/${n})`, mono: true }, { s: n, mono: true, sup: true }, { s: ` = ${rhs}`, mono: true, color: BRASA }];

// ---------- la curva eˣ ----------
function trazaCurva(c: Ctx, M: Mapa, x0: number, x1: number, color: string, ancho: number, alfa: number, f = Math.exp) {
  if (alfa <= .01 || x1 <= x0) return;
  c.save(); c.globalAlpha = alfa; c.strokeStyle = color; c.lineCap = "round"; c.lineJoin = "round";
  for (const [w, a] of [[ancho * 4, .16], [ancho, 1]] as const) {
    c.lineWidth = w; c.globalAlpha = alfa * a; c.beginPath();
    for (let i = 0; i <= 120; i++) { const x = lerp(x0, x1, i / 120), px = X(M, x), py = Y(M, f(x)); i ? c.lineTo(px, py) : c.moveTo(px, py); }
    c.stroke();
  }
  c.restore();
}
function areaCurva(c: Ctx, M: Mapa, x0: number, x1: number, alfa: number) {
  if (alfa <= .01 || x1 <= x0) return;
  c.save(); c.globalAlpha = alfa;
  const g = c.createLinearGradient(0, Y(M, Math.exp(x1)), 0, Y(M, 0));
  g.addColorStop(0, "#DE8F5E"); g.addColorStop(.4, "#A4552D"); g.addColorStop(1, "#3E1A0B");
  c.fillStyle = g; c.beginPath(); c.moveTo(X(M, x0), Y(M, 0));
  for (let i = 0; i <= 100; i++) { const x = lerp(x0, x1, i / 100); c.lineTo(X(M, x), Y(M, Math.exp(x))); }
  c.lineTo(X(M, x1), Y(M, 0)); c.closePath(); c.fill(); c.restore();
}
function eje(c: Ctx, M: Mapa, x0: number, x1: number, alfa: number, marcas = true, aCero = 1) {
  if (alfa <= .01) return;
  c.save(); c.globalAlpha = alfa; c.strokeStyle = rgba(CREMA, .5); c.lineWidth = 3; linea(c, X(M, x0), Y(M, 0), X(M, x1), Y(M, 0));
  if (marcas) {
    for (let k = Math.ceil(x0); k <= Math.floor(x1); k++) { c.lineWidth = 2; linea(c, X(M, k), Y(M, 0), X(M, k), Y(M, 0) + 14); }
    c.font = mono(34); c.fillStyle = rgba(CREMA, .55 * aCero); c.textAlign = "center"; c.fillText("0", X(M, 0), Y(M, 0) + 52);
  }
  c.restore();
}
/** La moneda que viaja por la curva: lo que ya tienes. */
function moneda(c: Ctx, x: number, y: number, r: number, alfa: number) {
  if (alfa <= .01) return;
  c.save(); c.globalAlpha = alfa;
  luz(c, x, y, r * 4, BRASA, .4);
  const g = c.createRadialGradient(x - r * .35, y - r * .35, 1, x, y, r);
  g.addColorStop(0, "#FFE0C4"); g.addColorStop(.55, "#D27C46"); g.addColorStop(1, "#6A2E12");
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 6.29); c.fill();
  c.strokeStyle = "rgba(255,230,200,0.6)"; c.lineWidth = 2; c.beginPath(); c.arc(x, y, r * .78, 0, 6.29); c.stroke();
  c.restore();
}
/** Tangente a eˣ en x: siempre toca el eje una unidad atrás (en x − 1). */
function tangente(c: Ctx, M: Mapa, x: number, alfa: number, largo = .5) {
  if (alfa <= .01) return;
  const e = Math.exp(x);
  c.save(); c.globalAlpha = alfa; c.strokeStyle = AGUA; c.lineCap = "round";
  c.lineWidth = 14; c.globalAlpha = alfa * .15; linea(c, X(M, x - 1), Y(M, 0), X(M, x + largo), Y(M, e * (1 + largo)));
  c.lineWidth = 5; c.globalAlpha = alfa; linea(c, X(M, x - 1), Y(M, 0), X(M, x + largo), Y(M, e * (1 + largo)));
  c.restore();
}
/** La regla de una unidad bajo la tangente, y la subida (AGUA) junto a la altura (BRASA): miden lo mismo. */
function triangulo(c: Ctx, M: Mapa, x: number, alfa: number, sube = 1) {
  if (alfa <= .01) return;
  const e = Math.exp(x), xa = X(M, x - 1), xb = X(M, x), y0 = Y(M, 0);
  c.save(); c.globalAlpha = alfa; c.strokeStyle = rgba(CREMA, .85); c.lineWidth = 3; c.lineCap = "round";
  linea(c, xa, y0 + 26, xb, y0 + 26); linea(c, xa, y0 + 14, xa, y0 + 38); linea(c, xb, y0 + 14, xb, y0 + 38);
  c.font = mono(40); c.fillStyle = CREMA; c.textAlign = "center"; c.textBaseline = "alphabetic"; c.fillText("1", (xa + xb) / 2, y0 + 78);
  const ya = Y(M, e * sube);
  c.fillStyle = AGUA; c.fillRect(xb + 16, ya, 10, y0 - ya);
  c.beginPath(); c.moveTo(xb + 21, ya - 16); c.lineTo(xb + 9, ya + 4); c.lineTo(xb + 33, ya + 4); c.closePath(); c.fill();
  c.restore();
}

// ---------- preparación ----------
type Mundo = {
  frase: { s: string; x: number; w: number }[]; slot: { x: number; w: number }; ca: { x: number; w: number }; fe: { x: number; w: number };
  opcW: number[]; glifo: [number, number][]; N: number;
};
const FRASE_Y = 430, SLOT_PAL = ["caliente", "rico", "cargado", "frío", "azul", "tibio", "suave", "dulce"];
function prepara(): Mundo {
  const cv = document.createElement("canvas"), c = cv.getContext("2d")!;
  const wCa = anchoFicha(c, "ca"), wFe = anchoFicha(c, "fé"), gap = 14;
  const piezas = [{ s: "Mi", w: anchoFicha(c, "Mi") }, { s: "café", w: wCa + 6 + wFe }, { s: "está", w: anchoFicha(c, "está") }, { s: "muy", w: anchoFicha(c, "muy") }];
  const wSlot = anchoFicha(c, "caliente");
  const total = piezas.reduce((a, p) => a + p.w + gap, 0) + wSlot;
  let x = 540 - total / 2;
  const frase = piezas.map((p) => { const r = { s: p.s, x: x + p.w / 2, w: p.w }; x += p.w + gap; return r; });
  const slot = { x: x + wSlot / 2, w: wSlot };
  const cafe = frase[1], izq = cafe.x - cafe.w / 2;
  const N = 900;
  return {
    frase, slot, ca: { x: izq + wCa / 2, w: wCa }, fe: { x: izq + wCa + 6 + wFe / 2, w: wFe },
    opcW: OPC.map((o) => anchoFicha(c, o.w, 54)), glifo: muestreaTexto("e", serif(640, true), 760, 820, N, 11), N,
  };
}

// ---------- el cuadro ----------
const GLIFO = { x: 540, y: 860 };
function dibuja(c: Ctx, t: number, m: Mundo) {
  const rs = respira(t, 1.5);
  const banco = estadoBanco(t);
  const cam = camara(t, TOMAS_BANCO, CAM_BANCO0);
  const tokens = t >= CORTE;
  fondo(c, t, { gx: rs.x * 3 - t * 11 - (tokens ? 400 : 0), gy: rs.y * 3 + t * 7 + (cam.ay - cam.fy) * (tokens ? 0 : 1), gs: tokens ? 1 : cam.z });
  c.save();
  c.translate(540, 960); c.rotate(rs.r); c.scale(rs.s, rs.s); c.translate(-540 + rs.x, -960 + rs.y);

  if (!tokens) {
    gancho(c, t, m);
    mundoBanco(c, t, m, banco, cam);
    mundoCurva(c, t, m);
  } else {
    mundoFichas(c, t, m);
  }
  contadorDe(c, t, banco);

  // ---- frases ----
  frase(c, t, q.cien - .1, q.metes - .25, ["te paga ", { s: "100%", mono: true, color: BRASA }, " de interés al año"], 1510, 66);
  formula(c, t, q.terminas - .1, BARR[1].vuelve + .2, potencia("2", limite(2).toFixed(2)), 1510);
  formula(c, t, q.s261 - .3, BARR[2].vuelve + .25, potencia("12", limite(12).toFixed(3)), 1510);
  formula(c, t, q.s271 - .3, BARR[3].vuelve + .25, potencia("365", limite(365).toFixed(4)), 1510);
  formula(c, t, q.segundo + .3, q.ya + .2, [{ s: "(1 + 1/n)", mono: true }, { s: "n", mono: true, sup: true }, { s: ` = ${limite(SEGUNDOS).toFixed(5)}`, mono: true, color: BRASA }], 1515, 66);
  formula(c, t, q.segundo + .5, q.ya + .2, [{ s: `n = ${SEGUNDOS.toLocaleString("en-US").replace(/,/g, " ")} segundos`, mono: true, color: rgba(CREMA, .7) }], 1576, 46);
  frase(c, t, q.velocidad - .1, q.si - .1, ["a la velocidad de ", { s: "lo que ya tiene", it: true }], 1500, 72);
  frase(c, t, q.derivada - .15, q.devuelve + .1, ["qué tan rápido crece: su ", { s: "derivada", it: true }], 1545, 66);
  frase(c, t, q.softmax - .2, q.unnum - .35, [{ s: "softmax", it: true }], 1505, 124);
  c.restore();

  vineta(c, 1);
  const fin = 1 - smooth(prog(t, DURACION - 1.2, DURACION - .1));
  cabecera(c, t, 6, DURACION, smooth(prog(t, .15, .7)) * fin);
  if (fin < 1) { c.fillStyle = `rgba(0,0,0,${(1 - fin) * .85})`; c.fillRect(0, 0, 1080, 1920); }
  // El corte: un destello breve en el cuadro donde entra la música.
  const fl = Math.exp(-Math.max(0, t - CORTE) * 9) * (t >= CORTE ? 1 : 0);
  if (fl > .01) { c.fillStyle = `rgba(255,240,220,${.18 * fl})`; c.fillRect(0, 0, 1080, 1920); }
}

// ===== 1. El gancho: cada palabra pasa por la máquina que marca 2.718 =====
const PASO_H = [-.35, .62, 1.6, 2.58, 3.7];            // cuándo entra cada ficha a la vía
const VIA_Y = 1090, S_GANCHO = 1.12;
function fichaGancho(i: number, t: number, m: Mundo) {
  const s = i < 4 ? m.frase[i].s : "caliente", w = i < 4 ? m.frase[i].w : m.slot.w, dest = i < 4 ? m.frase[i].x : m.slot.x;
  const t0 = PASO_H[i], p = prog(t, t0, t0 + 1.3);
  if (t < t0) return null;
  if (p < 1) return { s, w, x: lerp(-260, 930, p), y: VIA_Y, rot: 0, dentro: p };
  const u = ease.inOutCubic(prog(t, t0 + 1.3, t0 + 1.95));
  const x = (1 - u) ** 2 * 930 + 2 * (1 - u) * u * 990 + u * u * dest, y = (1 - u) ** 2 * VIA_Y + 2 * (1 - u) * u * 330 + u * u * FRASE_Y;
  return { s, w, x, y, rot: Math.sin(u * Math.PI) * -.25, dentro: 2 };
}
function gancho(c: Ctx, t: number, m: Mundo) {
  const a = ventana(t, -1, q.y + .3, .3, .9);
  if (a <= .01) return;
  const sube = ease.inCubic(prog(t, DH[4] + .3, DH[4] + 1.4)) * 300;
  // La vía de latón que atraviesa el contador.
  c.save(); c.globalAlpha = a * (1 - smooth(prog(t, q.y, q.y + .8)));
  const g = c.createLinearGradient(0, VIA_Y + 46, 0, VIA_Y + 58); g.addColorStop(0, "#C8B088"); g.addColorStop(1, "#4A3C2A");
  c.fillStyle = g; c.fillRect(0, VIA_Y + 46, 1080, 12); c.restore();
  for (let i = 0; i < 5; i++) {
    const f = fichaGancho(i, t, m); if (!f) continue;
    const llego = f.dentro >= 2, k = llego ? resorte(t - PASO_H[i] - 1.95, 2.2, .45) : 1;
    const brillo = llego ? Math.exp(-(t - PASO_H[i] - 1.95) * 2.5) : 0;
    ficha(c, f.x, f.y - (llego ? sube : 0), f.s, a * (llego ? 1 - smooth(prog(t, DH[4] + .6, DH[4] + 1.4)) : 1), { w: f.w, rot: f.rot, esc: llego ? .9 + .1 * k : 1, brillo });
  }
  // Rótulo de quién escribe, en tipografía (sin logo).
  c.save(); c.globalAlpha = a * smooth(prog(t, q.chat - .2, q.chat + .3)) * (1 - smooth(prog(t, DH[4] + .4, DH[4] + 1)));
  c.font = mono(34); c.fillStyle = rgba(CREMA, .6); c.textAlign = "center";
  // @ts-ignore letterSpacing existe en Chrome
  c.letterSpacing = "6px"; c.fillText("CHATGPT ESCRIBE", 540, FRASE_Y - 100 - sube); c.restore();
}

// ===== el contador: en el gancho, en el banco y al final =====
function contadorDe(c: Ctx, t: number, banco: { i: number; tc: number; reb: number }) {
  // Dónde está y de qué tamaño.
  const va = ease.inOutCubic(prog(t, DH[4] + .35, q.bancoE + .35));
  let cx = 540, cy = lerp(VIA_Y, 360, va), s = lerp(S_GANCHO, .68, va), alfa = 1 - smooth(prog(t, q.especial - .6, q.especial - .05));
  cy += respingo(t, [DH[0], DH[2], DH[3], DH[4], DF[0], DF[2], DF[3], DF[4], DZ[0], DZ[2], DZ[3], DZ[4]].map((d) => d - .03), [5, 5, 5, 13, 4, 4, 4, 10, 5, 5, 5, 13]);
  const final = smooth(prog(t, q.decide + .5, q.decide + 1.0));       // entra cuando ya se apagó lo de las fichas
  if (t >= CORTE) { cy = lerp(1300, 890, ease.outCubic(prog(t, q.decide + .5, q.decide + 1.2))) + respingo(t, DZ.filter((_, k) => k !== 1).map((d) => d - .03), [5, 5, 5, 13]); s = .86; alfa = final; }
  if (alfa <= .01) return;
  let vals: number[], cuarto = 1, punto = 1, colores = [CREMA, CREMA, CREMA, CREMA], brillo = 0;
  if (t < q.salio) {                                                   // gancho: giran y caen en el dígito que se dice
    vals = [aterriza(t, 2, -.3, DH[0] - .04, 3), aterriza(t, 7, -.3, DH[2] - .04, 4), aterriza(t, 1, -.3, DH[3] - .04, 5), aterriza(t, 8, -.3, DH[4] - .04, 6)];
    punto = smooth(prog(t, DH[1] - .05, DH[1] + .1));
    colores = [0, 2, 3, 4].map((k) => (t > DH[k] ? BRASA : CREMA));
    brillo = Math.exp(-Math.max(0, t - DH[4]) * 2) * (t > DH[4] ? 1 : 0);
    // Cada ficha que cruza enciende la ventana.
    for (let i = 0; i < 5; i++) { const p = prog(t, PASO_H[i], PASO_H[i] + 1.3); brillo += Math.sin(clamp((p - .32) / .4) * Math.PI) * .7; }
  } else if (t < LLEGA) {                                          // «salió de un banco»: todo regresa a cero
    const r = ease.inOutCubic(prog(t, q.banco - .55, q.bancoE + .2));
    vals = [2, 7, 1, 8].map((d, i) => (d + 10 * (i + 1)) * (1 - r));
    cuarto = 1 - ease.inOutCubic(prog(t, q.bancoE - .1, q.bancoE + .5));
  } else if (t < q.frena) {                                            // el saldo del banco
    const b = BARR[banco.i];
    const X0 = t < BARR[0].tramos[0][0] ? clamp((t - LLEGA) / .3) : banco.reb > 0 ? lerp(limite(b.n), 1, banco.reb) : saldo(b, t, banco.tc);
    vals = odometro(X0, 2); cuarto = 0;
    brillo = t > q.dospesos - .1 && t < q.veintiE + .4 ? .6 + .4 * Math.sin((t - q.dospesos) * 7) : 0;
  } else if (t < CORTE) {                                              // «se frena en 2.718»: aparece el cuarto tambor
    const ini = q.frena + .02;
    vals = [aterriza(t, 2, ini, DF[0] - .03, 1), aterriza(t, 7, ini, DF[2] - .03, 2), aterriza(t, 1, ini, DF[3] - .03, 2), aterriza(t, 8, ini, DF[4] - .03, 3)];
    cuarto = ease.outBack(prog(t, q.frena, q.frena + .45), 1.5);
    colores = [0, 2, 3, 4].map((k) => (t > DF[k] ? BRASA : CREMA));
    brillo = (t > DF[4] ? Math.exp(-(t - DF[4]) * 1.6) : 0) + .35 * smooth(prog(t, q.esenum, q.llama));
  } else {                                                              // el final: el mismo número, otra vez
    const ini = q.decide + .2;
    vals = [aterriza(t, 2, ini, DZ[0] - .03, 2), aterriza(t, 7, ini, DZ[2] - .03, 3), aterriza(t, 1, ini, DZ[3] - .03, 3), aterriza(t, 8, ini, DZ[4] - .03, 4)];
    punto = smooth(prog(t, DZ[1] - .05, DZ[1] + .1));
    colores = [0, 2, 3, 4].map((k) => (t > DZ[k] ? BRASA : CREMA));
    brillo = (t > DZ[4] ? Math.exp(-(t - DZ[4]) * 1.2) : 0) + .25 * (.5 + .5 * Math.sin(t * 2.6)) * smooth(prog(t, DZ[4], DZ[4] + 1));
  }
  const saldoA = t < CORTE ? smooth(prog(t, q.banco - .1, q.banco + .5)) : 1;
  contador(c, t, cx, cy, s, vals, { alfa, cuarto, punto, colores, brillo, saldo: saldoA });
}

// ===== 2-6. El banco: el año, el peso, los pagos =====
function mundoBanco(c: Ctx, t: number, _m: Mundo, banco: { i: number; tc: number; reb: number }, cam: Cam) {
  const aB = smooth(prog(t, q.salio, q.imagina)) * (1 - smooth(prog(t, q.esenum - .1, q.esenum + .8)));
  const aMuro = smooth(prog(t, q.salio, q.imagina)) * (1 - smooth(prog(t, q.esenum + .2, q.llama + .3)));
  if (aMuro <= .01 || t > q.especial + 1.5) return;
  const M = MG, b = BARR[banco.i];
  // El golpe del peso al caer: la mesa entera tiembla.
  const golpe = t > LLEGA ? Math.sin((t - LLEGA) * 34) * 9 * Math.exp(-(t - LLEGA) * 7) : 0;
  c.save(); enfoca(c, cam); c.translate(0, golpe);
  // Guías de $1, $2 y $3 (la de $3 hasta que el saldo se le acerca).
  c.save();
  for (const v of [1, 2, 3]) {
    c.globalAlpha = aB * .9 * (v < 3 ? smooth(prog(t, CAE - .4, LLEGA)) : smooth(prog(t, q.quete - .2, q.quete + .4)));
    c.strokeStyle = rgba(CREMA, .1); c.lineWidth = 2; c.setLineDash([6, 10]); linea(c, X(M, 0), Y(M, v), X(M, 1), Y(M, v)); c.setLineDash([]);
    c.font = mono(36); c.fillStyle = rgba(CREMA, .45); c.textAlign = "right"; c.textBaseline = "middle"; c.fillText(`$${v}`, X(M, 0) - 22, Y(M, v));
  }
  c.restore();
  // Los años anteriores quedan como perfil punteado: la escalera que se alisa.
  for (let i = 0; i < banco.i + (banco.reb > 0 ? 1 : 0); i++) fantasma(c, M, BARR[i].n, aB * smooth(prog(t, BARR[i].vuelve, BARR[i].vuelve + .4)));
  const abre = ease.outCubic(prog(t, q.banco - .3, q.imagina + .8));
  regla(c, M, abre, b.n, banco.reb > 0 ? 0 : banco.tc, aB);
  // Muro del año en curso (lo que el saldo fue dejando) y la columna: el saldo de hoy.
  const tc = banco.tc, h = banco.reb > 0 ? lerp(limite(b.n), 1, banco.reb) : saldo(b, t, tc, true);
  const brCapa = b.n === 2 ? smooth(prog(t, q.ganaste - .1, q.ganaste + .3)) * (1 - smooth(prog(t, q.veinti, q.veintiE + .3))) : 0;
  if (banco.reb === 0) muro(c, M, b, t, tc, aMuro * (t < BARR[0].tramos[0][0] ? 0 : 1), brCapa);
  // El peso cae: un peso de cobre de un año.
  const cae = caida(t - CAE, H_CAE, REB, G_CAE), dy = t < CAE ? 2400 : cae.z * 300;
  const enColumna = t >= CAE;
  if (enColumna) {
    const capas: number[] = [];
    if (b.n <= 12 && banco.reb === 0) { const K = Math.floor(b.n * tc + 1e-9); for (let j = 0; j < K; j++) capas.push(capital(b.n, j) * M.sy); }
    if (b.n === 2 && tc >= 1 && banco.reb === 0) capas.push(2 * M.sy);           // 0.75 = 0.50 del peso + 0.25 de lo ganado
    columna(c, X(M, tc), Y(M, 0) - dy, h * M.sy, capas, aMuro, 1 - smooth(prog(t, BARR[1].tramos[0][0], BARR[1].tramos[0][0] + .6)));
    if (t >= CAE && t < CAE + 1.2) luz(c, X(M, 0), Y(M, 0), 220 * Math.exp(-(t - CAE - cae.impactos[0]) * 3), "#FFD9B0", .25 * (t - CAE > cae.impactos[0] ? 1 : 0));
  }
  // Cada pago es cobre que cae sobre la columna: el saldo sube justo cuando aterriza (y suena: la partitura usa cuandoPaga).
  if (enColumna && banco.reb === 0 && t > BARR[0].tramos[0][0] - .3) {
    const CAIDA = .24, ALTO = 330;
    if (b.n <= 400) {
      for (let k = 1; k <= b.n; k++) {
        const tp = cuandoPaga(b, k / b.n), age = t - tp + CAIDA;
        if (age < 0 || age > CAIDA + .45) continue;
        const a0 = capital(b.n, k - 1), a1 = capital(b.n, k), xk = X(M, k / b.n);
        if (age <= CAIDA) {
          const u = age / CAIDA;
          columna(c, xk, Y(M, a0) - Math.min(ALTO, Y(M, a0) - 560) * (1 - u * u), (a1 - a0) * M.sy, [], aMuro * smooth(u * 4), 0, false);
        } else if (b.n <= 12) luz(c, xk, Y(M, a1), 190, "#FFD9B0", .32 * Math.exp(-(age - CAIDA) * 7));
      }
    } else if (tc > 0 && tc < 1) {
      // Cada segundo: el cobre ya no cae en pedazos, cae como un chorro.
      c.save(); const xc = X(M, tc), yc = Y(M, h);
      for (let i = 0; i < 46; i++) {
        const p = ((t * 2.6 + i * .1373) % 1 + 1) % 1, yy = yc - Math.min(ALTO, yc - 560) * (1 - p * p), xx = xc + ((i * 37) % 9 - 4) * 7;
        c.globalAlpha = aMuro * .9 * smooth(p * 5); c.fillStyle = i % 3 ? BRASA : "#FFC9A0"; c.fillRect(xx - 2.5, yy - 5, 5, 10);
      }
      luz(c, xc, yc, 150, "#FFD9B0", .2); c.restore();
    }
  }
  // n = 2: lo que ganaste a medio año también gana. La capa de 50 centavos «suelta» 25 centavos hacia diciembre.
  if (b.n === 2 && banco.reb === 0 && tc >= 1) {
    const vuela = ease.inOutCubic(prog(t, q.tambien - .15, q.ganaE + .1)), aV = smooth(prog(t, q.tambien - .2, q.tambien)) * (1 - smooth(prog(t, q.veinti, q.veintiE + .3)));
    if (aV > .01) {
      const x0 = lerp(X(M, .75), X(M, 1), vuela), w = lerp(X(M, 1) - X(M, .5), 92, vuela);
      const yA = lerp(Y(M, 1.25), Y(M, 2.125), vuela), hh = lerp(Y(M, 1) - Y(M, 1.5), Y(M, 2) - Y(M, 2.25), vuela);
      c.save(); c.globalAlpha = aV * (1 - .5 * smooth(prog(vuela, .9, 1)));
      c.fillStyle = rgba(BRASA, .7); redondo(c, x0 - w / 2, yA - hh / 2, w, hh, 6); c.fill();
      c.strokeStyle = rgba("#FFE0C4", .8); c.lineWidth = 2; redondo(c, x0 - w / 2, yA - hh / 2, w, hh, 6); c.stroke();
      luz(c, x0, yA, 160, BRASA, .35); c.restore();
    }
    // Etiquetas de cada capa de la columna (fuera del cobre, a la derecha).
    const aE = smooth(prog(t, q.loque - .2, q.loque + .3)) * (1 - smooth(prog(t, BARR[1].vuelve - .2, BARR[1].vuelve + .2)));
    const etis: [number, string, number][] = [[1.25, "+0.50", 0], [1.75, "+0.50", .15], [2.125, "+0.25", smooth(prog(t, q.ganaE - .3, q.ganaE))]];
    c.save(); c.font = mono(40); c.textAlign = "left"; c.textBaseline = "middle";
    for (const [v, s, extra] of etis) {
      const a = aE * (s === "+0.25" ? extra : 1); if (a <= .01) continue;
      c.globalAlpha = a; c.fillStyle = s === "+0.25" || v === 1.25 ? BRASA : rgba(CREMA, .85);
      c.fillText(s, X(M, 1) + 62, Y(M, v));
    }
    c.restore();
  }
  // Las marcas de cada año en la orilla de diciembre: se amontonan bajo el techo.
  const hechos = BARR.filter((bb) => t > finBarrido(bb) + .05);
  const aEti = 1 - (b.n === 2 && banco.reb === 0 && tc >= 1 ? smooth(prog(t, q.loque - .3, q.loque)) * (1 - smooth(prog(t, BARR[1].vuelve, BARR[1].vuelve + .4))) : 0);
  let yPrev = Infinity;
  hechos.forEach((bb, i) => {
    const v = limite(bb.n), y = Y(M, v), a = aB * smooth(prog(t, finBarrido(bb), finBarrido(bb) + .3));
    c.save(); c.globalAlpha = a * (bb.n < SEGUNDOS ? aEti : 1); c.strokeStyle = BRASA; c.lineWidth = 4; linea(c, X(M, 1) + 54, y, X(M, 1) + 80, y);
    if (bb.n < SEGUNDOS) {
      const yl = Math.min(y, yPrev - 54); yPrev = yl;
      c.globalAlpha = a * aEti * (i === hechos.length - 1 ? 1 : .55);
      c.strokeStyle = rgba(CREMA, .3); c.lineWidth = 1.5; if (Math.abs(yl - y) > 3) linea(c, X(M, 1) + 82, y, X(M, 1) + 92, yl);
      c.font = mono(38); c.fillStyle = rgba(CREMA, .85); c.textAlign = "left"; c.textBaseline = "middle";
      c.fillText((Math.floor(v * 100 + 1e-6) / 100).toFixed(2), X(M, 1) + 96, yl);
    }
    c.restore();
  });
  // El techo: 2.718…, al que el saldo se acerca sin pasarlo.
  const aTe = aB * smooth(prog(t, q.ya - .1, q.ya + .5));
  if (aTe > .01) {
    c.save(); c.globalAlpha = aTe; c.strokeStyle = BRASA; c.lineWidth = 2.5 / cam.z; c.setLineDash([14 / cam.z, 10 / cam.z]);
    linea(c, X(M, -.05), Y(M, Math.E), X(M, 1) + 84, Y(M, Math.E)); c.setLineDash([]);
    luz(c, X(M, 1), Y(M, Math.E), 120, BRASA, .25 * (.6 + .4 * Math.sin(t * 3)));
    c.restore();
  }
  c.restore();
}

// ===== 7-10. El nombre, Bernoulli y la curva que crece a la velocidad de lo que tiene =====
// La cámara de la curva: de cerca con la moneda cuando arranca, y se abre mientras sube («crece así crece»); se acerca al
// triángulo («a la velocidad de lo que ya tiene»); al final, a la curva que es su propia rapidez.
const TOMAS_CURVA: Toma[] = [
  { t: q.especial + .7, d: .6, v: { fx: 300, fy: 1210, ax: 380, ay: 1150, z: 1.5 } },
  { t: q.especial + 1.3, d: q.velocidad - .4 - (q.especial + 1.3), v: CAM0 },
  { t: q.velocidad - .3, d: 1.2, v: { fx: 800, fy: 1250, ax: 800, ay: 1250, z: 1.16 } },
  { t: q.si - .25, d: .9, v: CAM0 },
  { t: q.misma + .35, d: CORTE - q.misma - .4, v: { fx: 700, fy: 760, ax: 620, ay: 900, z: 1.22 } },
];
/** La moneda de S9: sube por eˣ cada vez más rápido («crece así») y luego se mece alrededor de x = 0.8. La partitura la copia. */
function monedaX(t: number) {
  const tR = q.velocidad - .4, u = prog(t, q.especial + .8, tR);
  return t < tR ? lerp(-2.6, .8, .25 * ease.inOutSine(u) + .75 * u) : .8 - .36 * (.5 - .5 * Math.cos((t - tR) * 2));
}
function mundoCurva(c: Ctx, t: number, m: Mundo) {
  if (t < q.esenum - .3) return;
  c.save(); enfoca(c, camara(t, TOMAS_CURVA));
  curva(c, t, m);
  c.restore();
}
function curva(c: Ctx, t: number, m: Mundo) {
  const N = m.N;
  // Las partículas: del borde del muro al «e», y del «e» a la curva eˣ completa.
  const ida = (i: number) => ease.inOutCubic(prog(t, q.esenum - .15 + (i / N) * .5, q.esenum + .85 + (i / N) * .5));
  const vuelta = (i: number) => ease.inOutCubic(prog(t, q.especial - .55 + (i / N) * .45, q.especial + .45 + (i / N) * .45));
  const aGl = smooth(prog(t, q.llama - .25, q.llama + .2)) * (1 - smooth(prog(t, q.especial - .55, q.especial - .1)));
  const kM = ease.inOutCubic(prog(t, q.especial - .5, q.especial + .9));           // el año se vuelve la curva entera
  const MA = mezM(MG, XG, kM);
  // ---- la curva y el muro, ya como eˣ ----
  const aCur = smooth(prog(t, q.especial - .5, q.especial + .3)) * (1 - smooth(prog(t, CORTE - .02, CORTE)));
  const kT = ease.inOutCubic(prog(t, q.si - .1, q.si + .9));                         // dos paneles: la curva y su rapidez
  const MT = mezM(MA, XT, kT);
  if (aCur > .01) {
    const x0 = lerp(0, -3.2, kM), x1 = lerp(1, 1.3, kM) - .12 * kT;
    areaCurva(c, MT, x0, x1, aCur * .42);
    const sinCero = smooth(prog(t, q.velocidad - .5, q.velocidad - .3)) * (1 - smooth(prog(t, q.si + .4, q.si + .8)));
    eje(c, MT, x0 - .2, x1 + .1, aCur * kM, true, 1 - sinCero);
    trazaCurva(c, MT, x0, x1, BRASA, 4, aCur * smooth(prog(t, q.especial + .35, q.especial + .8)));
    // Etiqueta de la curva.
    rico(c, [{ s: "e", it: true, color: BRASA }, { s: "x", it: true, sup: true, color: BRASA }], 150, Y(MT, 3.1) + 20, 96, aCur * kT * (1 - smooth(prog(t, q.misma + .3, q.misma + .8))), 400, "left");
  }
  // ---- S9: la moneda viaja; su altura es lo que tiene; la tangente, qué tan rápido crece ----
  const aP = smooth(prog(t, q.especial + .7, q.especial + 1)) * (1 - smooth(prog(t, q.si + .4, q.si + 1)));
  if (aP > .01) {
    const xP = monedaX(t);
    const e = Math.exp(xP), M = MT;
    // La altura: una barra de cobre bajo la moneda.
    c.save(); c.globalAlpha = aP; const g = c.createLinearGradient(X(M, xP) - 13, 0, X(M, xP) + 13, 0);
    g.addColorStop(0, "#6A2E12"); g.addColorStop(.45, "#F2B183"); g.addColorStop(1, "#6A2E12");
    c.fillStyle = g; c.fillRect(X(M, xP) - 13, Y(M, e), 26, Y(M, 0) - Y(M, e)); c.restore();
    const aT = aP * smooth(prog(t, q.encada - .1, q.encada + .4));
    tangente(c, M, xP, aT, .45);
    triangulo(c, M, xP, aP * smooth(prog(t, q.velocidad - .35, q.velocidad + .2)), ease.outCubic(prog(t, q.velocidad - .2, q.velocidad + .5)));
    moneda(c, X(M, xP), Y(M, e), 24, aP);
  }
  // ---- S10: la moneda recorre la curva y abajo se dibuja qué tan rápido crece; luego sube y es la misma ----
  const aD = smooth(prog(t, q.si + .3, q.si + .9)) * (1 - smooth(prog(t, CORTE - .02, CORTE)));
  if (aD > .01) {
    const sube = ease.inOutCubic(prog(t, q.devuelve + .15, q.misma + .35));
    const MB = { ...XB, oy: lerp(XB.oy, XT.oy, sube) };
    const uS = prog(t, q.rapido - .3, q.derivadaE + .25), xP = lerp(-3.4, 1.08, .3 * ease.inOutSine(uS) + .7 * uS);
    // La placa de abajo.
    c.save(); c.globalAlpha = aD * (1 - sube) * .55; c.fillStyle = "rgba(0,0,0,0.35)"; redondo(c, 90, MB.oy - 520, 900, 560, 24); c.fill(); c.restore();
    eje(c, MB, -3.9, 1.2, aD * (1 - sube), false);
    const pend = (x: number) => (Math.exp(x + 1e-4) - Math.exp(x - 1e-4)) / 2e-4;    // la pendiente medida, no supuesta
    trazaCurva(c, MB, -3.6, xP, AGUA, 4, aD, pend);
    if (uS > 0 && uS < 1) luz(c, X(MB, xP), Y(MB, pend(xP)), 90, AGUA, .5 * aD * (1 - sube));
    rico(c, [{ s: "su rapidez", it: true, color: AGUA }], 150, MB.oy - 380, 56, aD * (1 - smooth(prog(sube, .5, .9))), 700, "left");
    const aM = aD * (1 - smooth(prog(t, q.devuelve, q.devuelve + .3)));
    if (aM > .01) {
      const e = Math.exp(xP);
      tangente(c, XT, xP, aM, .4);
      c.save(); c.globalAlpha = aM * .8; c.strokeStyle = AGUA; c.lineWidth = 2.5; c.setLineDash([8, 9]);
      linea(c, X(XT, xP), Y(XT, e) + 24, X(MB, xP), Y(MB, pend(xP)) - 14); c.setLineDash([]); c.restore();
      moneda(c, X(XT, xP), Y(XT, e), 18, aM);
      c.save(); c.globalAlpha = aM; c.fillStyle = AGUA; c.beginPath(); c.arc(X(MB, xP), Y(MB, pend(xP)), 11, 0, 6.29); c.fill(); c.restore();
    }
    // Ya juntas, la moneda corre otra vez por la curva con su tangente: en cualquier punto, la misma.
    const aR2 = smooth(prog(t, q.misma + .45, q.misma + .75)) * (1 - smooth(prog(t, CORTE - .15, CORTE)));
    if (aR2 > .01) {
      const xr = lerp(-3.2, 1.08, ease.inOutSine(prog(t, q.misma + .45, CORTE - .05)));
      tangente(c, XT, xr, aR2, .35); moneda(c, X(XT, xr), Y(XT, Math.exp(xr)), 18, aR2);
    }
    // Cuando llega: las dos curvas son una sola, y brilla.
    const br = smooth(prog(t, q.misma - .1, q.misma + .3)) * (1 - smooth(prog(t, CORTE - .3, CORTE)));
    if (br > .01) {
      for (let i = 0; i <= 14; i++) { const x = lerp(-3.4, 1.05, i / 14); luz(c, X(XT, x), Y(XT, Math.exp(x)), 70, BRASA, .12 * br * (.6 + .4 * Math.sin(t * 5 - i * .6))); }
      const xp = -3.4 + ((t - q.misma) * 3.2) % 4.5;                                      // un pulso de luz recorre la curva
      luz(c, X(XT, xp), Y(XT, Math.exp(xp)), 170, "#FFD9B0", .34 * br);
    }
  }
  // ---- las partículas y el glifo ----
  if (t < q.especial + 1.5) {
    c.save();
    for (let i = 0; i < N; i++) {
      const k1 = ida(i), k2 = vuelta(i); if (k1 <= 0 || k2 >= 1) continue;
      if (aGl > .98 && k1 >= 1 && k2 <= 0) continue;                                    // el glifo sólido ya los cubre
      const u = i / (N - 1), [gx, gy] = m.glifo[i];
      const ax = X(MG, u) + ((i * 7919) % 13 - 6) * .5, ay = Y(MG, Math.exp(u)) + ((i * 104729) % 11 - 5) * .6;
      const xd = lerp(-3.2, 1.3, u), bx = X(XG, xd), by = Y(XG, Math.exp(xd));
      const gxx = GLIFO.x + gx, gyy = GLIFO.y + gy;
      let x: number, y: number;
      if (k2 <= 0) { x = lerp(ax, gxx, k1); y = lerp(ay, gyy, k1) - Math.sin(k1 * Math.PI) * (160 + (i % 7) * 30); }
      else { x = lerp(gxx, bx, k2); y = lerp(gyy, by, k2) - Math.sin(k2 * Math.PI) * (120 + (i % 5) * 30); }
      c.fillStyle = (i % 3) ? BRASA : "#FFC9A0"; c.globalAlpha = .85; c.fillRect(x - 2, y - 2, 4.5, 4.5);
    }
    c.restore();
  }
  if (aGl > .01) {
    // El «e» de cobre: su brillo lo recorre como luz sobre metal.
    const age = t - q.llama, fl = Math.sin(t * 1.7) * 10;
    const giro = Math.sin(age * 1.6) * .5 * smooth(prog(age, 0, .5)) * (1 - smooth(prog(t, q.especial - 1.2, q.especial - .6)));
    const estampa = 1 + .14 * Math.exp(-Math.max(0, age) * 5) * (age > 0 ? 1 : 0);
    c.save(); c.globalAlpha = aGl; c.translate(GLIFO.x, GLIFO.y + fl); c.scale(Math.cos(giro) * estampa, estampa);
    luz(c, 0, 0, 460, BRASA, .22 + .45 * Math.exp(-Math.max(0, age) * 2.5) * (age > 0 ? 1 : 0));
    const banda = .5 + Math.sin(age * 1.3 + .7) * .6;                               // la luz se corre al girar
    const g = c.createLinearGradient(-300, -300, 300, 300);
    g.addColorStop(0, "#A8552C"); g.addColorStop(clamp(banda - .12), "#C8703E"); g.addColorStop(clamp(banda), "#FFD3AE"); g.addColorStop(clamp(banda + .12), "#D27A45"); g.addColorStop(1, "#7A3416");
    c.font = serif(640, true); c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = g; c.fillText("e", 0, 0);
    c.restore();
  }
  // Bernoulli, en tipografía, y lo que encontró: el número está entre 2 y 3.
  const aN = ventana(t, q.jacob - .2, q.especial - .5, .3, .4);
  if (aN > .01) {
    const entra = (1 - ease.outExpo(prog(t, q.jacob - .35, q.jacob + .6))) * -340;
    c.save(); c.globalAlpha = aN; c.font = serif(100); c.fillStyle = CREMA; c.textAlign = "center"; c.textBaseline = "alphabetic";
    c.fillText("Jacob Bernoulli", 540 + entra, 1250);
    const aA = smooth(prog(t, q.mil - .15, q.mil + .2)), dyA = (1 - ease.outCubic(prog(t, q.mil - .15, q.mil + .45))) * 34;
    c.globalAlpha = aN * aA; c.font = mono(64); c.fillStyle = rgba(CREMA, .8); c.fillText("1683", 540, 1340 + dyA);
    const aR = smooth(prog(t, q.topo - .1, q.topo + .4)) * aN;
    if (aR > .01) {
      const x0 = 250, x1 = 830, y = 1445;
      c.globalAlpha = aR; c.strokeStyle = rgba(CREMA, .55); c.lineWidth = 4; linea(c, x0, y, x1, y);
      for (let k = 1; k < 10; k++) { c.lineWidth = 2; linea(c, lerp(x0, x1, k / 10), y - 9, lerp(x0, x1, k / 10), y + 9); }
      const qj = ease.outBack(prog(t, q.topo - .1, q.topo + .45), 1.3);                // las quijadas: «está entre 2 y 3»
      c.lineWidth = 6; c.strokeStyle = rgba(CREMA, .85);
      for (const [x, sg] of [[x0, -1], [x1, 1]] as const) {
        const xx = x + sg * (1 - qj) * 260; c.beginPath(); c.moveTo(xx - sg * 18, y - 34); c.lineTo(xx, y - 34); c.lineTo(xx, y + 34); c.lineTo(xx - sg * 18, y + 34); c.stroke();
      }
      c.font = mono(48); c.fillStyle = rgba(CREMA, .85); c.fillText("2", x0, y + 84); c.fillText("3", x1, y + 84);
      // El número rebota entre las dos y se va quedando en 2.718…
      const tau = Math.max(0, t - q.topo - .25), u = clamp(Math.E - 2 + .46 * Math.cos(tau * 5.2) * Math.exp(-tau * 1.15), .03, .97);
      const xd = lerp(x0, x1, tau > 0 ? u : .5), ad = smooth(prog(t, q.topo + .1, q.topo + .3));
      c.globalAlpha = aR * ad; c.fillStyle = BRASA; c.beginPath(); c.arc(xd, y, 15, 0, 6.29); c.fill(); luz(c, xd, y, 80, BRASA, .5);
      c.font = serif(64, true); c.fillStyle = BRASA; c.fillText("e", xd, y - 42);
    }
    c.restore();
  }
}

// ===== 11-16. Las fichas: puntajes → eᶻ → probabilidades =====
const FILA_Y = (j: number) => 640 + j * 118, PLACA_X = 482, BARRA_X = 598;
const DE_E = .3, DE_NACE = .22;                    // entre un «e» que cae y el siguiente; entre una opción que sale y la otra
// La cámara de las fichas. La frase (870 px de ancho) solo cabe completa sin zoom: mientras se escribe, la cámara la baja
// a media pantalla y la sube despacio; se abre cuando salen las opciones; se acerca a los puntajes feos, baja con cada «e»
// que cae, se abre hacia las barras y se acerca a la tangente sobre eᶻ. Mientras hay zoom, la frase se aparta (velaFrase).
const CAM_FICHAS0: Cam = { fx: 540, fy: 430, z: 1, ax: 540, ay: 940 };
const TOMAS_FICHAS: Toma[] = [
  { t: CORTE + .3, d: q.puntaje - .1 - (CORTE + .3), v: { ay: 800 } },
  { t: q.puntaje - .1, d: 1.3, v: CAM0 },
  { t: q.puntajes - .55, d: 1.8, v: { fx: 400, fy: 876, z: 1.28, ax: 490, ay: 900 } },
  { t: q.para - .1, d: 1.6, v: CAM0 },
  { t: q.eleva - .5, d: .85, v: { fx: 440, fy: 700, z: 1.2, ax: 520, ay: 960 } },
  { t: q.eleva + .2, d: 4 * DE_E + .6, v: { fy: 1000 } },
  { t: q.todo - .45, d: 1.75, v: { fx: 80, fy: 876, z: 1.1, ax: 80, ay: 876 } },
  { t: q.despegan - .55, d: 1.3, v: CAM0 },
  { t: q.deriv2 - .25, d: 1.2, v: { fx: 640, fy: 1120, z: 1.45, ax: 540, ay: 1260 } },
  { t: q.aese - .35, d: .9, v: CAM0 },
];
// «Desordenados»: cada fila se corre a la derecha una cantidad distinta, tres veces, y se vuelve a alinear (nadie cruza a
// nadie). «Las mejores se despegan»: frío y azul se apartan en su lugar, las otras tres suben en orden (sin pasarse) y
// frío y azul reaparecen abajo. Es el orden de ORDEN_A a ORDEN_S con un solo «hueco» por fila.
const SACUDIDAS: [number, number[]][] = [[q.desord + .02, [34, 0, 70, 12, 52]], [q.desord + .5, [6, 60, 22, 70, 0]], [q.desord + .98, [0, 0, 0, 0, 0]]];
const SALEN = [3, 4];                              // frío y azul (índices en OPC)
const T_ORDEN = q.mejores + .05;
/** Cuánto se aparta una opción que va a perder, mientras la voz llega a «decide». */
const pierde = (o: number, t: number) => (o === 0 ? 0 : smooth(prog(t, q.unnum - .3, q.decide - .1)));
/** Fila (continua) de la opción o, su corrimiento a la derecha, y su visibilidad y escala mientras se reacomoda. */
function filaDe(o: number, t: number) {
  const a = ORDEN_A.indexOf(o), b = ORDEN_S.indexOf(o), jA = a;
  let dx = 0, prev = 0;
  for (const [t0, offs] of SACUDIDAS) { const k = ease.inOutCubic(prog(t, t0, t0 + .45)); if (k <= 0) break; dx = lerp(prev, offs[jA], k); prev = offs[jA]; }
  if (SALEN.includes(o)) {
    if (t < T_ORDEN + .4) { const k = smooth(prog(t, T_ORDEN, T_ORDEN + .22)); return { j: a, dx, alfa: 1 - k, esc: 1 - .25 * k }; }
    const k = smooth(prog(t, T_ORDEN + .55, T_ORDEN + .8)); return { j: b, dx, alfa: k, esc: .75 + .25 * k };
  }
  return { j: lerp(a, b, ease.inOutCubic(prog(t, T_ORDEN + .15, T_ORDEN + .6))), dx, alfa: 1, esc: 1 };
}
function mundoFichas(c: Ctx, t: number, m: Mundo) {
  const k = camara(t, TOMAS_FICHAS, CAM_FICHAS0);
  c.save(); enfoca(c, k);
  fichas(c, t, m, 1 - smooth(clamp((k.z - 1.004) / .05)));
  c.restore();
}
function fichas(c: Ctx, t: number, m: Mundo, velaFrase: number) {
  // ---- la frase que se está escribiendo ----
  const parte = ease.outBack(prog(t, q.pedazo + .05, q.pedazo + .45), 2);
  const piezas: { s: string; x: number; w: number; t0: number }[] = [
    { ...m.frase[0], t0: CORTE }, { ...m.frase[2], t0: CORTE + .64 }, { ...m.frase[3], t0: CORTE + .96 },
  ];
  const vf = velaFrase;
  for (const p of piezas) {
    const z = caida(t - p.t0, 2, .3, 30).z; if (t < p.t0) continue;
    ficha(c, p.x, FRASE_Y - z * 220, p.s, vf);
  }
  const tc0 = CORTE + .32;
  if (t >= tc0) {
    const z = caida(t - tc0, 2, .3, 30).z, yC = FRASE_Y - z * 220;
    if (parte <= 0) ficha(c, m.frase[1].x, yC, "café", vf, { w: m.frase[1].w });
    else {
      const abre = parte * 9, vv = vibra(5, t, 1.5 * (1 - clamp(parte)));
      ficha(c, m.ca.x - abre + vv.x, yC, "ca", vf, { w: m.ca.w, rot: -.05 * parte, brillo: .8 * (1 - smooth(prog(t, q.pedazo + .6, q.opcion))) });
      ficha(c, m.fe.x + abre - vv.x, yC, "fé", vf, { w: m.fe.w, rot: .05 * parte, brillo: .8 * (1 - smooth(prog(t, q.pedazo + .6, q.opcion))) });
    }
  }
  // Rótulo (tipografía, sin logo): entra cuando las cuatro fichas ya se asentaron, para que ninguna lo cruce al caer.
  c.save(); c.globalAlpha = smooth(prog(t, CORTE + 1.6, CORTE + 1.9)) * (1 - smooth(prog(t, q.puntaje, q.puntaje + .5))) * .9;
  c.font = mono(34); c.fillStyle = rgba(CREMA, .6); c.textAlign = "center";
  // @ts-ignore letterSpacing existe en Chrome
  c.letterSpacing = "6px"; c.fillText("CHATGPT ESCRIBE", 540, FRASE_Y - 100); c.restore();
  // ---- el hueco de la siguiente palabra: un tambor de opciones que gira antes de decidir ----
  const sx = m.slot.x, sw = m.slot.w, sh = PX_F * 1.46;
  const aS = smooth(prog(t, CORTE + .9, CORTE + 1.3)) * vf;
  if (aS > .01) {
    c.save(); c.globalAlpha = aS;
    c.fillStyle = "rgba(0,0,0,0.55)"; redondo(c, sx - sw / 2, FRASE_Y - sh / 2, sw, sh + 6, 12); c.fill();
    c.strokeStyle = rgba(CREMA, .35); c.lineWidth = 2; c.setLineDash([8, 7]); redondo(c, sx - sw / 2, FRASE_Y - sh / 2, sw, sh + 6, 12); c.stroke(); c.setLineDash([]);
    const gira = t > q.antes - .1 && t < q.puntaje + .1;
    if (gira) {
      const off = (t - q.antes + .1) * 5.5;
      c.save(); c.beginPath(); c.rect(sx - sw / 2, FRASE_Y - sh / 2, sw, sh + 6); c.clip();
      for (let k = Math.floor(off) - 1; k <= Math.floor(off) + 1; k++) {
        const yy = FRASE_Y + (k - off) * sh * 1.05, pal = SLOT_PAL[((k % SLOT_PAL.length) + SLOT_PAL.length) % SLOT_PAL.length];
        ficha(c, sx, yy, pal, .85, { w: sw * .96 });
      }
      c.restore();
    } else if (t < q.antes) {
      const parp = (Math.sin(t * 9) > 0 ? 1 : .2);
      c.fillStyle = rgba(CREMA, .8 * parp); c.fillRect(sx - sw / 2 + 24, FRASE_Y - sh * .32, 5, sh * .64);
    }
    c.restore();
  }
  // ---- las opciones ----
  const kc = ease.inOutCubic(prog(t, q.aprender - .05, q.aprender + .85));            // las barras van a la curva
  const kb = ease.inOutCubic(prog(t, q.aese + .2, q.aese + .9));                      // y regresan a sus filas (con la cámara ya abierta)
  const enCurva = kc * (1 - kb), vela = 1 - smooth(clamp(enCurva * 2));    // fichas y placas se apagan antes de que la cámara empuje
  const cae = (o: number) => { const d = (4 - ORDEN_S.indexOf(o)) * .04; return prog(t, q.decide + .05 + d, q.decide + .6 + d) ** 2 * 900; };  // la de abajo cae primero: nadie alcanza a nadie
  const aOp = 1 - smooth(prog(t, q.decide + .05, q.decide + .5));
  // La curva de las fichas: el mismo eˣ, ahora con los puntajes en el eje.
  if (enCurva > .01) {
    eje(c, CV, -6.6, .35, enCurva);
    const kx = ease.inOutCubic(prog(t, q.aprender + .45, q.deriv2 + .3));
    trazaCurva(c, CV, -6.6, lerp(-6.6, .22, kx), BRASA, 4, enCurva);
    const zT = q.esmisma > 0 ? (() => {
      const pasos = [-.8, -1.9, -2.6, -3.2], u = prog(t, q.esmisma - .1, q.aese - .15) * 3;
      const i = Math.min(2, Math.floor(u)), f = ease.inOutSine(u - i);
      return lerp(pasos[i], pasos[i + 1], u >= 3 ? 1 : f);
    })() : -.8;
    const aT = enCurva * smooth(prog(t, q.deriv2 - .1, q.deriv2 + .35));
    tangente(c, CV, zT, aT, .35);
    triangulo(c, CV, zT, aT, ease.outCubic(prog(t, q.deriv2 + .1, q.deriv2 + .7)));
    if (aT > .01) { c.save(); c.globalAlpha = aT; c.strokeStyle = rgba("#FFC9A0", .9); c.lineWidth = 3; linea(c, X(CV, zT), Y(CV, 0), X(CV, zT), Y(CV, Math.exp(zT))); c.restore(); moneda(c, X(CV, zT), Y(CV, Math.exp(zT)), 15, aT); }
  }
  for (let o = 0; o < OPC.length; o++) {
    const jA = ORDEN_A.indexOf(o), nace = q.puntaje + .12 + (4 - jA) * DE_NACE;
    if (t < nace) continue;
    const { j, dx, alfa: aF0, esc } = filaDe(o, t), dP = pierde(o, t) * 40;
    // Sale del hueco: baja por la columna del hueco hasta su fila y luego se va a la izquierda por esa fila.
    const u = prog(t, nace, nace + .7), ub = ease.inOutCubic(clamp(u / .4)), ul = ease.inOutCubic(clamp((u - .35) / .65));
    const xT = lerp(sx, 86 + m.opcW[o] / 2, ul) + dx + dP, yT0 = lerp(FRASE_Y, FILA_Y(j), ub);
    // La que gana: se va a la derecha por su fila y sube derecho al hueco (no pasa por encima de nada).
    const vU = prog(t, q.decide - .05, q.decide + .75), vX = ease.inOutCubic(clamp(vU / .6)), vY = ease.inOutCubic(clamp((vU - .5) / .5));
    const esFrase = o === 0 && vU > 0;
    const yT = esFrase ? lerp(yT0, FRASE_Y, vY) : yT0 + cae(o);
    const aPlF = o === 0 ? 1 - smooth(prog(t, q.decide - .3, q.decide + .02)) : 1;      // se apaga antes de que su ficha pase encima
    const xF = esFrase ? lerp(xT, sx, vX) : xT;
    const aT = vela * (esFrase ? 1 : aOp) * (1 - .5 * pierde(o, t)) * aF0;
    const gana = o === 0 ? smooth(prog(t, q.unnum, q.decide - .1)) : 0;
    ficha(c, xF, yT, OPC[o].w, aT, { px: esFrase ? lerp(54, PX_F, vY) : 54, w: esFrase ? lerp(m.opcW[o], sw, vY) : m.opcW[o], esc, brillo: esFrase && t > q.decide + .75 ? Math.exp(-(t - q.decide - .75) * 2) : gana * (.6 + .4 * Math.sin(t * 6)) });
    // La placa del puntaje (se sella cuando la ficha ya pasó): fea (tiembla), negativa, y luego pasa por e.
    const aPl = smooth(prog(t, nace + .55, nace + .8)) * vela * aOp * aPlF * (1 - .5 * pierde(o, t)) * aF0;
    const yP = FILA_Y(j) + cae(o);
    if (aPl > .01) {
      const tiembla = t > q.feos ? Math.sin((t - q.feos) * 15 + o * 2) * .16 * Math.exp(-Math.max(0, t - q.feos - jA * .08) * 1.1) : 0;
      const sello = ease.outBack(prog(t, nace + .55, nace + .8), 2) * esc;
      c.save(); c.globalAlpha = aPl; c.translate(PLACA_X + dx + dP, yP); c.rotate(tiembla); c.scale(sello, sello);
      c.fillStyle = "#17130F"; redondo(c, -96, -40, 192, 80, 12); c.fill();
      c.strokeStyle = rgba(CREMA, .22); c.lineWidth = 2; redondo(c, -96, -40, 192, 80, 12); c.stroke();
      const tE = q.eleva + .25 + jA * DE_E, kC = prog(t, tE - .32, tE);                          // el «e» cae sobre el puntaje
      const kE = ease.inOutCubic(prog(t, tE - .55, tE - .25));                                   // el puntaje sube a exponente antes
      const kV = smooth(prog(t, q.elevaE - .05 + jA * .2, q.elevaE + .2 + jA * .2));                  // eᶻ evaluado
      const kP = smooth(prog(t, q.aese + .85 + ORDEN_S.indexOf(o) * .08, q.aese + 1.15 + ORDEN_S.indexOf(o) * .08));  // ya es probabilidad
      const zs = OPC[o].z.toFixed(1).replace("-", "−");
      const neg = t > q.negativos - .1 ? .55 + .45 * Math.cos((t - q.negativos) * 9) * Math.exp(-(t - q.negativos) * 1.5) : 1;
      c.textBaseline = "middle";
      if (kV < .5) {
        c.globalAlpha = aPl * (1 - smooth(kV * 2));
        // El puntaje se encoge y sube a exponente cuando llega el «e».
        c.font = mono(lerp(52, 32, kE)); c.textAlign = "center"; c.fillStyle = CREMA;
        const xz = lerp(0, 32, kE), yz = lerp(0, -18, kE);
        c.fillText(zs, xz, yz);
        if (neg < 1 && kE < .5) { c.fillStyle = rgba(CREMA, .9 * (1 - neg)); c.fillRect(xz - c.measureText(zs).width / 2 - 2, yz - 3, 26, 6); }
        if (kC > 0) {
          c.font = serif(84, true); c.fillStyle = BRASA; c.textAlign = "center"; c.globalAlpha = aPl * (1 - smooth(kV * 2)) * smooth(kC * 2.5);
          const ke = kC < 1 ? lerp(1.4, 1, kC * kC) : 1 + .06 * Math.exp(-(t - tE) * 9) * Math.sin((t - tE) * 30);
          c.save(); c.translate(xz - 66, 6); c.scale(ke, ke); c.fillText("e", 0, 0); c.restore();
          if (kC >= 1) luz(c, xz - 62, 0, 110, BRASA, .4 * Math.exp(-(t - tE) * 5));
        }
      }
      if (kV > .5) {
        c.font = mono(46); c.textAlign = "center"; c.fillStyle = CREMA;
        c.globalAlpha = aPl * smooth(kV * 2 - 1) * (1 - smooth(kP * 2)); c.fillText(EZ[o].toFixed(3), 0, 2);
        c.globalAlpha = aPl * smooth(kP * 2 - 1); c.fillText(PCT[o], 0, 2);
      }
      c.restore();
    }
    // La barra: positiva siempre; en la curva se para sobre su puntaje y toca eˣ.
    const kV = smooth(prog(t, q.elevaE - .05 + jA * .2, q.elevaE + .2 + jA * .2));
    const crece = ease.outCubic(prog(t, q.elevaE - .05 + jA * .2, q.elevaE + .55 + jA * .2));
    const kP = ease.inOutCubic(prog(t, q.aese + .85 + ORDEN_S.indexOf(o) * .08, q.aese + 1.45 + ORDEN_S.indexOf(o) * .08));
    const L = BARRA * lerp(EZ[o], PROB[o], kP) * crece;
    const aBar = kV * (esFrase ? 1 - smooth(clamp(vU * 3)) : aOp) * aF0 * (1 - .5 * pierde(o, t));
    if (aBar > .01 && L > .3) {
      const x0 = lerp(BARRA_X + dx + dP, X(CV, OPC[o].z), enCurva), y0 = lerp(FILA_Y(j) + cae(o), Y(CV, 0), enCurva), grosor = lerp(52, 26, enCurva);
      c.save(); c.globalAlpha = aBar; c.translate(x0, y0); c.rotate(-Math.PI / 2 * enCurva);
      const g = c.createLinearGradient(0, -grosor / 2, 0, grosor / 2);
      g.addColorStop(0, "#F2B183"); g.addColorStop(.5, "#C46D3D"); g.addColorStop(1, "#5A260F");
      c.fillStyle = g; redondo(c, 0, -grosor / 2, L, grosor, Math.min(8, L / 2)); c.fill();
      c.fillStyle = rgba("#FFE0C4", .7); c.fillRect(0, -grosor / 2 + 2, L, 2);
      if (t > q.todo - .1 && t < q.mejores + .3) luz(c, L, 0, 50, BRASA, .45 * Math.sin(clamp((t - q.todo + .1 - jA * .1) / .5) * Math.PI));
      c.restore();
    }
  }
  // El cero de las barras: todo sale de aquí hacia la derecha.
  const aZ = smooth(prog(t, q.prob - .3, q.prob + .2)) * (1 - enCurva) * (1 - smooth(prog(t, q.decide - .3, q.decide + .02)));   // se va antes de que la ficha ganadora pase por debajo
  if (aZ > .01) {
    c.save(); c.globalAlpha = aZ; c.strokeStyle = rgba(CREMA, .4); c.lineWidth = 3; linea(c, BARRA_X - 2, FILA_Y(0) - 50, BARRA_X - 2, FILA_Y(4) + 50);
    c.font = mono(34); c.fillStyle = rgba(CREMA, .5); c.textAlign = "center"; c.fillText("0", BARRA_X - 2, FILA_Y(0) - 70);
    if (t > q.todo - .2) { const p = smooth(prog(t, q.todo - .2, q.todo + .3)) * (1 - smooth(prog(t, q.mejores, q.mejores + .4))); c.globalAlpha = aZ * p; c.font = serif(58, true); c.fillStyle = BRASA; c.textAlign = "left"; c.fillText("todo > 0", BARRA_X + 380 - 360, FILA_Y(4) + 104); }
    c.restore();
  }
  // ---- softmax: las cinco barras, puestas en fila, llenan exactamente una ranura de 1 ----
  const aR = smooth(prog(t, q.aese + 1.1, q.aese + 1.5)) * aOp;
  if (aR > .01) {
    const x0 = 210, yR = 1262, W = BARRA;
    c.save(); c.globalAlpha = aR;
    c.fillStyle = "#070605"; redondo(c, x0 - 8, yR - 30, W + 16, 60, 10); c.fill();
    c.strokeStyle = rgba(CREMA, .3); c.lineWidth = 2; redondo(c, x0 - 8, yR - 30, W + 16, 60, 10); c.stroke();
    c.font = mono(38); c.fillStyle = rgba(CREMA, .75); c.textBaseline = "middle"; c.textAlign = "right"; c.fillText("0", x0 - 20, yR);
    const lleno = smooth(prog(t, q.softmax + .7, q.softmax + 1.1));
    c.textAlign = "left"; c.fillStyle = lleno > .5 ? BRASA : rgba(CREMA, .75); c.font = mono(lerp(38, 52, lleno)); c.fillText("1", x0 + W + 20, yR);
    // Cada barra se vierte en la ranura (su tramo crece ahí mismo mientras la barra se enciende): nada cruza las placas.
    let acc = 0;
    ORDEN_S.forEach((o, k) => {
      const v = smooth(prog(t, q.softmax - .45 + k * .16, q.softmax + .15 + k * .16)), w = W * PROB[o];
      if (v > .01) {
        c.globalAlpha = aR; c.fillStyle = k % 2 ? "#B9612F" : "#E48A55"; redondo(c, x0 + acc, yR - 22, Math.max(1.5, (w - 2) * v), 44, 6); c.fill();
        if (v < .99) luz(c, BARRA_X + W * PROB[o] / 2, FILA_Y(k), 70 + W * PROB[o] / 2, BRASA, .35 * Math.sin(v * Math.PI));
      }
      acc += w;
    });
    if (lleno > .01) { c.globalAlpha = aR * lleno; luz(c, x0 + W / 2, yR, 460, BRASA, .2 + .13 * Math.sin((t - q.softmax - 1.1) * 3.9)); }
    c.restore();
  }
  // La fórmula del paso, con su suma.
  const aF = smooth(prog(t, q.aese + .5, q.aese + .9)) * aOp;
  rico(c, [{ s: "p", it: true }, { s: "i", it: true, sub: true }, { s: " = " }, { s: "e", it: true, color: BRASA }, { s: "z", it: true, sup: true, color: BRASA }, { s: "i", it: true, sup: true, color: BRASA },
    { s: "  /  Σ ", it: false }, { s: "e", it: true, color: BRASA }, { s: "z", it: true, sup: true, color: BRASA }, { s: "j", it: true, sup: true, color: BRASA }], 540, 1372, 78, aF);
  // ---- el final: el contador regresa y el renglón ----
  const RENGLON: Trazo[] = [
    { s: "d", it: true, color: AGUA }, { s: "/", it: false, color: AGUA }, { s: "dx", it: true, color: AGUA },
    { s: "  e", it: true }, { s: "x", it: true, px: 70, dy: -54 }, { s: "  =  ", it: false },
    { s: "e", it: true, color: BRASA }, { s: "x", it: true, px: 70, dy: -54, color: BRASA },
  ];
  renglon(c, t, DZ[4] + .3, DZ[4] + 1.9, RENGLON, 1290, 130, smooth(prog(t, DZ[4] + .25, DZ[4] + .5)));
}

export const Pieza: React.FC = () => <Lienzo dibuja={dibuja} preparar={prepara} fondo={FONDO} />;
