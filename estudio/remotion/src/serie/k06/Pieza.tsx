// Capítulo 6 de «Cálculo, el idioma del cambio»: el número e.
// Un contador mecánico de banco y un peso de cobre. Con 100% de interés al año pagado 1, 2, 12, 365 veces o a cada
// instante, el saldo sube (1 + 1/n)ⁿ = 2, 2.25, 2.613, 2.7146… y se frena en 2.718: el cobre que deja el saldo en el año
// es un muro escalonado que se alisa hasta ser la curva eˣ. Su tangente cae siempre una unidad atrás: crece a la velocidad
// de lo que ya tiene, y medir qué tan rápido crece devuelve la misma curva. Después, una red neuronal mira un 7 escrito a
// mano y da diez puntajes (uno por dígito, del 0 al 9) negativos y desordenados: pasan por e, se dividen entre su suma y
// salen como probabilidades que suman 1; el 7 se despega (softmax).
// Todas las cifras se calculan aquí: el saldo, los límites, eᶻ, la suma y las probabilidades (que suman 1 de verdad).
// BRASA = la cantidad (el cobre, la curva, las barras); AGUA = el cambio (la tangente, la derivada). Renglón: d/dx eˣ = eˣ.
import React from "react";
import { azar, caida, muestreaTexto, resorte } from "../../kit";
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
const iZ = T("dos punto siete uno ocho", T("segura").i).i;        // el final
const dig = (i: number) => [0, 1, 2, 3, 4].map((k) => P[i + k].s); // dos, punto, siete, uno, ocho
const DH = dig(iH), DF = dig(iF), DZ = dig(iZ);
const q = {
  red: T("red neuronal").s, foto: T("una foto").s, pasa: T("pasa por").s,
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
  ahora2: T("ahora la red").s, neur2E: T("la red neuronal", T("ahora la red").i).e,
  ensenas: T("le enseñas").s, siete: T("siete escrito").s, manoE: T("a mano").e,
  puntaje: T("le da un puntaje").s, digito: T("cada dígito").s, cero: T("cero").s, nueve: T("nueve").s, nueveE: T("nueve").e,
  puntajes: T("puntajes feos").s, feos: T("feos").s, negativos: T("negativos").s, desord: T("desordenados").s,
  para: T("para volverlos").s, prob: T("probabilidades").s, eleva: T("eleva e").s, elevaE: T("cada puntaje", T("eleva e").i).e,
  divide: T("divide").s, suma: T("la suma").s, sumaE: T("la suma").e,
  todo: T("todo sale positivo").s, despSiete: T("el siete se despega").s, despega: T("despega").s, despegaE: T("despega").e,
  aprender: T("al aprender").s, deriv2: T("la derivada no").s, esmisma: T("es la misma curva").s, esmismaE: T("es la misma curva").e,
  aese: T("a ese paso").s, softmax: T("softmax").s, softmaxE: T("softmax").e,
  unnum: T("un número que nació").s, nacio: T("nació").s, banco2: T("en un banco", T("nació").i).s, banco2E: T("en un banco", T("nació").i).e,
  ledice: T("le dice").s, segura: T("segura").s, seguraE: T("está", T("segura").i).e,
};
// El único corte duro: cae justo donde entra la música (la partitura usa el mismo instante).
const CORTE = q.ahora2 - .07;

// ---------- las cuentas ----------
/** (1 + 1/n)^k, sin perder precisión cuando n es enorme. */
const capital = (n: number, k: number) => Math.exp(k * Math.log1p(1 / n));
const limite = (n: number) => capital(n, n);
const SEGUNDOS = 365 * 24 * 3600;                 // 31 536 000 pagos: uno por segundo
/**
 * Lo que la red le da a cada dígito, del 0 al 9, al ver el 7: puntajes crudos (logits), feos, negativos y desordenados.
 * Elegidos para que lo que se lee cuadre: los diez eᶻ con 3 decimales suman 0.525, igual que la suma de verdad
 * (0.52489); los porcentajes con un decimal suman 100.0; y 0.368 / 0.525 da 70.1 %, lo que se lee en el 7.
 */
const Z = [-5.8, -3.3, -3.7, -4.6, -4.0, -5.3, -6.3, -1.0, -4.9, -3.0];
const SIETE = 7;
const EZ = Z.map((z) => Math.exp(z));
const SUMA = EZ.reduce((a, b) => a + b, 0);
const PROB = EZ.map((v) => v / SUMA);
/** Porcentajes con un decimal que suman exactamente 100.0 (mayor residuo; aquí coincide con redondear). */
const PCT = (() => {
  const mil = PROB.map((p) => p * 1000), base = mil.map(Math.floor);
  let falta = 1000 - base.reduce((a, b) => a + b, 0);
  const orden = mil.map((v, i) => [v - Math.floor(v), i]).sort((a, b) => b[0] - a[0]);
  for (const [, i] of orden) { if (falta <= 0) break; base[i]++; falta--; }
  return base.map((b) => (b / 10).toFixed(1) + "%");
})();
const BARRA = 500;                                 // píxeles por unidad: barras, la ranura de 1 y la curva de los dígitos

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

/** Para ventanas largas (el contador del final, 4-6 s): rueda sin pasarse del dígito, así nunca descansa en una cifra
 *  falsa (con outBack el primer tambor se quedaba ~2 s en «1.59…»); al caer da el rebotito del trinquete. */
function aterrizaLargo(t: number, digito: number, ini: number, cae: number, vueltas: number) {
  const p = prog(t, ini, cae), reb = t > cae ? .12 * Math.sin((t - cae) * 26) * Math.exp(-(t - cae) * 9) : 0;
  return digito + 10 * vueltas * Math.pow(1 - p, 2.2) + reb;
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

// ---------- fichas de dígitos: hueso con el número grabado ----------
const PX_F = 54, W_F = 76;
function ficha(c: Ctx, x: number, y: number, s: string, alfa: number, o: { px?: number; w?: number; brillo?: number; rot?: number; esc?: number; sx?: number } = {}) {
  if (alfa <= .01) return;
  const px = o.px ?? PX_F, w = o.w ?? W_F, h = px * 1.46, k = o.esc ?? 1;
  c.save(); c.globalAlpha = alfa; c.translate(x, y); c.rotate(o.rot ?? 0); c.scale(k * (o.sx ?? 1), k);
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
// La curva de los dígitos: puntaje → eᶻ, con la altura en la escala de las barras YA divididas (BARRA / suma px por unidad
// de eᶻ): así cada barra de probabilidad, parada sobre su puntaje, toca la curva exacto. Es eᶻ / suma: su derivada, ella misma.
const CV: Mapa = { ox: 950, oy: 1250, sx: 128, sy: BARRA / SUMA };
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
  // «Cien por ciento… al año»: la cámara se acerca a la regla entera (de 104 a 796 en el mundo); a ×1.22 cabe en
  // x 118-962 con «enero» y «diciembre» completos, y el cursor la recorre de enero a diciembre sin que la cámara la persiga.
  { t: q.cien - .4, d: .8, v: { fx: 450, fy: 1360, ax: 540, ay: 1250, z: 1.15 } },
  { t: q.cien + .4, d: q.anio1 - q.cien - .2, v: { fy: 1380, ay: 1210, z: 1.22 } },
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
/** Un rótulo del mundo que se acerca al borde (x 64-976, y ≤ 1590 en pantalla) se apaga antes de tocarlo: los empujones
 *  hacia diciembre sacan de cuadro el lado de enero, y el de «ya casi no sube» baja la regla bajo la zona segura.
 *  xl y xr son sus orillas en el mundo; yb, su renglón. */
function enBorde(k: Cam | undefined, xl: number, xr: number, yb?: number) {
  if (!k) return 1;
  const a = k.ax + (xl - k.fx) * k.z, b = k.ax + (xr - k.fx) * k.z;
  const abajo = yb === undefined ? 1 : 1 - smooth(prog(k.ay + (yb - k.fy) * k.z, 1555, 1580));
  return smooth(prog(a, 64, 80)) * (1 - smooth(prog(b, 960, 976))) * abajo;
}

/** La regla del año: enero a diciembre, con una marca en cada pago. */
function regla(c: Ctx, M: Mapa, abre: number, n: number, tc: number, alfa: number, k?: Cam) {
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
  "EFMAMJJASOND".split("").forEach((l, j) => {
    const xl = X(M, (j + .5) / 12); c.globalAlpha = alfa * enBorde(k, xl - 9, xl + 9, y + 44); c.fillText(l, xl, y + 38);
  });
  c.globalAlpha = alfa;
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
  const wEn = c.measureText("enero").width, wDi = c.measureText("diciembre").width;
  c.textAlign = "left"; c.globalAlpha = alfa * enBorde(k, X(M, 0) - 20, X(M, 0) - 20 + wEn, y + 106); c.fillText("enero", X(M, 0) - 20, y + 96);
  c.textAlign = "right"; c.globalAlpha = alfa * smooth(prog(abre, .8, 1)) * enBorde(k, X(M, 1) + 24 - wDi, X(M, 1) + 24, y + 106);
  c.fillText("diciembre", X(M, 1) + 24, y + 96);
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

// ---------- dígitos escritos a mano (trazos de pluma, no una fuente) ----------
type Pt = [number, number];
/** Cada dígito como uno o dos trazos en una caja de 0 a 1 (y hacia abajo), en el orden en que se escribe. */
const MANO: Pt[][][] = [
  [Array.from({ length: 15 }, (_, i) => { const a = -1.75 + i / 14 * 6.6; return [.5 + .25 * Math.cos(a) + .02 * Math.sin(2 * a), .5 + .36 * Math.sin(a)] as Pt; })],
  [[[.36, .30], [.47, .2], [.54, .15], [.53, .5], [.52, .86]]],
  [[[.26, .32], [.36, .19], [.56, .15], [.71, .26], [.69, .43], [.5, .62], [.27, .84], [.52, .82], [.78, .84]]],
  [[[.29, .22], [.5, .14], [.69, .22], [.67, .38], [.47, .48], [.69, .56], [.73, .72], [.56, .86], [.28, .8]]],
  [[[.56, .14], [.4, .4], [.24, .62], [.55, .61], [.82, .6]], [[.63, .36], [.62, .62], [.62, .88]]],
  [[[.7, .16], [.5, .16], [.36, .17], [.32, .46], [.56, .42], [.72, .56], [.7, .76], [.5, .86], [.28, .8]]],
  [[[.66, .16], [.44, .32], [.31, .58], [.4, .84], [.62, .82], [.7, .64], [.54, .52], [.33, .62]]],
  [[[.23, .24], [.35, .22], [.52, .21], [.77, .18], [.66, .36], [.56, .56], [.47, .86]]],
  [[[.62, .22], [.46, .14], [.32, .26], [.46, .46], [.66, .62], [.6, .84], [.4, .84], [.34, .66], [.54, .46], [.68, .3], [.62, .21]]],
  [[[.68, .3], [.5, .16], [.32, .28], [.4, .46], [.62, .42], [.68, .3], [.65, .58], [.57, .86]]],
];
/** Catmull-Rom por los puntos de control: la pluma no hace esquinas. */
function suaviza(p: Pt[], n = 12): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
    for (let k = 0; k < n; k++) {
      const u = k / n, u2 = u * u, u3 = u2 * u;
      const f = (j: 0 | 1) => .5 * (2 * b[j] + (-a[j] + d[j]) * u + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * u2 + (-a[j] + 3 * b[j] - 3 * d[j] + e[j]) * u3);
      out.push([f(0), f(1)]);
    }
  }
  out.push(p[p.length - 1]);
  return out;
}
type Tinta = { trazos: Pt[][]; largo: number[]; total: number };
/** El trazo de un dígito con el pulso de quien lo escribió (semilla): los puntos de control se corren un poco. */
function tinta(d: number, semilla: number): Tinta {
  const r = azar(semilla * 131 + d * 17);
  const trazos = MANO[d].map((tr) => suaviza(tr.map(([x, y]) => [x + (r() - .5) * .035, y + (r() - .5) * .03] as Pt)));
  const largo = trazos.map((tr) => tr.reduce((a, p, i) => (i ? a + Math.hypot(p[0] - tr[i - 1][0], p[1] - tr[i - 1][1]) : 0), 0));
  return { trazos, largo, total: largo.reduce((a, b) => a + b, 0) };
}
/** Escribe la fracción k del dígito en un cuadro de lado `lado` centrado en (0,0). Devuelve dónde va la punta de la pluma. */
function escribe(c: Ctx, tn: Tinta, k: number, lado: number, ancho: number, alfa = 1): Pt | null {
  if (k <= 0 || alfa <= .01) return null;
  let queda = k * tn.total, punta: Pt | null = null;
  c.save(); c.lineCap = "round"; c.lineJoin = "round";
  tn.trazos.forEach((tr, j) => {
    if (queda <= 0) return;
    const pts: Pt[] = [tr[0]];
    for (let i = 1; i < tr.length && queda > 0; i++) {
      const sg = Math.hypot(tr[i][0] - tr[i - 1][0], tr[i][1] - tr[i - 1][1]);
      if (sg <= queda) { pts.push(tr[i]); queda -= sg; }
      else { const u = queda / sg; pts.push([lerp(tr[i - 1][0], tr[i][0], u), lerp(tr[i - 1][1], tr[i][1], u)]); queda = 0; }
    }
    if (j === tn.trazos.length - 1 || queda <= 0) punta = pts[pts.length - 1];
    for (const [w, a] of [[ancho * 1.8, .16], [ancho, .95]] as const) {
      c.globalAlpha = alfa * a; c.strokeStyle = "#F3EDE1"; c.lineWidth = w; c.beginPath();
      pts.forEach(([x, y], i) => { const px = (x - .5) * lado, py = (y - .5) * lado; i ? c.lineTo(px, py) : c.moveTo(px, py); });
      c.stroke();
    }
  });
  c.restore();
  return punta;
}

// ---------- la foto instantánea: marco de papel, la foto oscura y el dígito ----------
// Coordenadas propias: la tarjeta mide 460 × 540; la foto es un cuadro de 400 de lado arriba y abajo queda la tira de papel.
const FOTO = { w: 460, h: 540, lado: 400, cy: -40, tira: 215 };
type OpFoto = { tn?: Tinta; k?: number; rejilla?: number[]; barrido?: number; nota?: string; aNota?: number; brillo?: number; rot?: number; sello?: number };
function foto(c: Ctx, x: number, y: number, s: number, alfa: number, o: OpFoto = {}) {
  if (alfa <= .01 || s <= .01) return null;
  const { w, h, lado, cy } = FOTO;
  c.save(); c.globalAlpha = alfa; c.translate(x, y); c.rotate(o.rot ?? 0); c.scale(s, s);
  luz(c, 0, h * .42, w * .78, "#000000", .5);
  const g = c.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
  g.addColorStop(0, "#F4EDE0"); g.addColorStop(.6, "#E1D5BF"); g.addColorStop(1, "#C5B597");
  c.fillStyle = g; redondo(c, -w / 2, -h / 2, w, h, 10); c.fill();
  c.strokeStyle = "rgba(255,255,255,0.5)"; c.lineWidth = 3; c.beginPath(); c.moveTo(-w / 2 + 12, -h / 2 + 2); c.lineTo(w / 2 - 12, -h / 2 + 2); c.stroke();
  // La foto: oscura, con un velo de luz arriba a la izquierda.
  const gf = c.createLinearGradient(0, cy - lado / 2, 0, cy + lado / 2);
  gf.addColorStop(0, "#1C1815"); gf.addColorStop(1, "#0C0A09");
  c.fillStyle = gf; c.fillRect(-lado / 2, cy - lado / 2, lado, lado);
  c.save(); c.beginPath(); c.rect(-lado / 2, cy - lado / 2, lado, lado); c.clip(); c.translate(0, cy);
  const b = o.barrido ?? 0, yB = -lado / 2 + lado * b;           // la línea que convierte la foto en 28 × 28 cuadritos
  let punta: Pt | null = null;
  if (o.tn) {
    c.save(); if (b > 0) { c.beginPath(); c.rect(-lado / 2, yB, lado, lado); c.clip(); }
    punta = escribe(c, o.tn, o.k ?? 1, lado * .92, 34);
    c.restore();
  }
  if (o.rejilla && b > 0) {
    const n = 28, cel = lado / n;
    for (let i = 0; i < n; i++) {
      const y0 = -lado / 2 + i * cel; if (y0 > yB) break;
      for (let j = 0; j < n; j++) { const v = o.rejilla[i * n + j]; if (v < .04) continue; c.fillStyle = rgba("#F3EDE1", v * .95); c.fillRect(-lado / 2 + j * cel + .6, y0 + .6, cel - 1.2, cel - 1.2); }
    }
    if (b < 1) { c.fillStyle = rgba("#FFD9B0", .55); c.fillRect(-lado / 2, yB - 2, lado, 4); luz(c, 0, yB, lado * .6, "#FFD9B0", .25); }
  }
  c.restore();
  if (punta) luz(c, ((punta as Pt)[0] - .5) * lado * .92, cy + ((punta as Pt)[1] - .5) * lado * .92, 90, "#FFD9B0", .75 * (1 - smooth(prog(o.k ?? 1, .97, 1))));
  c.fillStyle = "rgba(255,246,230,0.05)"; c.beginPath(); c.moveTo(-lado / 2, cy - lado / 2); c.lineTo(lado * .1, cy - lado / 2); c.lineTo(-lado * .2, cy + lado / 2); c.lineTo(-lado / 2, cy + lado / 2); c.closePath(); c.fill();
  // La nota en la tira de papel: lo que la red dijo que hay en la foto.
  if (o.nota && (o.aNota ?? 0) > .01) {
    const k = o.sello ?? 1;
    c.save(); c.globalAlpha = alfa * (o.aNota ?? 0); c.translate(0, FOTO.tira); c.scale(k, k);
    c.font = mono(122); c.fillStyle = "#2B231B"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(o.nota, 0, 6);
    c.restore();
  }
  if ((o.brillo ?? 0) > .01) { c.globalAlpha = alfa * (o.brillo ?? 0); c.strokeStyle = BRASA; c.lineWidth = 8; redondo(c, -w / 2 - 10, -h / 2 - 10, w + 20, h + 20, 16); c.stroke(); }
  c.restore();
  return punta;
}

// ---------- preparación ----------
type Mundo = { glifo: [number, number][]; N: number; tinta: Tinta[]; siete: Tinta; rejilla: number[] };
function prepara(): Mundo {
  const N = 900;
  const siete = tinta(SIETE, 77);
  // Lo que ve la red: el mismo trazo rasterizado en 28 × 28 (como las fotos de dígitos con que se entrenan estas redes).
  const cv = document.createElement("canvas"); cv.width = 28; cv.height = 28;
  const g = cv.getContext("2d", { willReadFrequently: true })!;
  g.fillStyle = "#000"; g.fillRect(0, 0, 28, 28); g.translate(14, 14);
  const lado = 28 * .92, ancho = 34 * 28 / 400;
  g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = "#fff"; g.lineWidth = ancho * 1.25;
  for (const tr of siete.trazos) { g.beginPath(); tr.forEach(([x, y], i) => (i ? g.lineTo((x - .5) * lado, (y - .5) * lado) : g.moveTo((x - .5) * lado, (y - .5) * lado))); g.stroke(); }
  const px = g.getImageData(0, 0, 28, 28).data, rejilla: number[] = [];
  for (let i = 0; i < 28 * 28; i++) rejilla.push(px[i * 4] / 255);
  return { glifo: muestreaTexto("e", serif(640, true), 760, 820, N, 11), N, tinta: FOTOS_H.map((d, i) => tinta(d, 5 + i)), siete, rejilla };
}

// ---------- el cuadro ----------
const GLIFO = { x: 540, y: 860 };
function dibuja(c: Ctx, t: number, m: Mundo) {
  const rs = respira(t, 1.5);
  const banco = estadoBanco(t);
  const cam = camara(t, TOMAS_BANCO, CAM_BANCO0);
  const red = t >= CORTE;
  const camR = camara(t, TOMAS_RED, CAM_RED0);
  fondo(c, t, { gx: rs.x * 3 - t * 11 - (red ? 400 : 0) + (red ? (camR.ax - camR.fx) : 0), gy: rs.y * 3 + t * 7 + (red ? camR.ay - camR.fy : cam.ay - cam.fy), gs: red ? camR.z : cam.z });
  c.save();
  c.translate(540, 960); c.rotate(rs.r); c.scale(rs.s, rs.s); c.translate(-540 + rs.x, -960 + rs.y);

  if (!red) {
    gancho(c, t, m);
    mundoBanco(c, t, m, banco, cam);
    mundoCurva(c, t, m);
  } else {
    mundoRed(c, t, m, camR);
  }
  contadorDe(c, t, banco);

  // ---- frases ----
  frase(c, t, q.cien - .1, q.metes - .25, ["te paga ", { s: "100%", mono: true, color: BRASA }, " de interés al año"], 1510, 66);
  formula(c, t, q.terminas - .1, BARR[1].vuelve + .2, potencia("2", limite(2).toFixed(2)), 1510);
  // La de 12 se va antes de que entre la de 365 (se encimaban 0.2 s en el mismo renglón).
  formula(c, t, q.s261 - .3, Math.min(BARR[2].vuelve + .25, q.s271 - .65), potencia("12", limite(12).toFixed(3)), 1510);
  formula(c, t, q.s271 - .3, BARR[3].vuelve + .25, potencia("365", limite(365).toFixed(4)), 1510);
  formula(c, t, q.segundo + .3, q.ya + .2, [{ s: "(1 + 1/n)", mono: true }, { s: "n", mono: true, sup: true }, { s: ` = ${limite(SEGUNDOS).toFixed(5)}`, mono: true, color: BRASA }], 1515, 66);
  formula(c, t, q.segundo + .5, q.ya + .2, [{ s: `n = ${SEGUNDOS.toLocaleString("en-US").replace(/,/g, " ")} segundos`, mono: true, color: rgba(CREMA, .7) }], 1576, 46);
  frase(c, t, q.velocidad - .1, q.si - .1, ["a la velocidad de ", { s: "lo que ya tiene", it: true }], 1500, 72);
  frase(c, t, q.derivada - .15, q.devuelve + .1, ["qué tan rápido crece: su ", { s: "derivada", it: true }], 1545, 66);
  // «softmax»: la pluma la escribe mientras la voz la dice, y se va antes de que regrese el contador.
  const aSm = smooth(prog(t, q.softmax - .3, q.softmax - .1)) * (1 - smooth(prog(t, q.unnum - .35, q.unnum - .05)));
  if (aSm > .01) {
    c.save(); c.font = serif(124, true); const wS = c.measureText("softmax").width, kS = ease.inOutSine(prog(t, q.softmax - .2, q.softmaxE + .35));
    c.beginPath(); c.rect(540 - wS / 2 - 24, 1380, (wS + 48) * kS, 190); c.clip();
    c.globalAlpha = aSm; c.fillStyle = BRASA; c.textAlign = "center"; c.textBaseline = "alphabetic"; c.fillText("softmax", 540, 1505);
    c.restore();
    if (kS > 0 && kS < 1) luz(c, 540 - wS / 2 + wS * kS, 1465, 110, "#FFD9B0", .55 * aSm);
  }
  c.restore();

  vineta(c, 1);
  const fin = 1 - smooth(prog(t, DURACION - 1.2, DURACION - .1));
  cabecera(c, t, 6, DURACION, smooth(prog(t, .15, .7)) * fin);
  if (fin < 1) { c.fillStyle = `rgba(0,0,0,${(1 - fin) * .85})`; c.fillRect(0, 0, 1080, 1920); }
  // El corte: un destello breve en el cuadro donde entra la música.
  const fl = Math.exp(-Math.max(0, t - CORTE) * 9) * (t >= CORTE ? 1 : 0);
  if (fl > .01) { c.fillStyle = `rgba(255,240,220,${.18 * fl})`; c.fillRect(0, 0, 1080, 1920); }
}

// ===== 1. El gancho: cada foto pasa por la máquina que marca 2.718 y sale con lo que la red decidió =====
// Una pila de fotos de dígitos escritos a mano sobre un riel. Cada una se desliza adentro del contador (se esconde detrás
// de la caja), sale por arriba con su nota impresa en la tira de papel y vuela a la fila de arriba. Los lugares se llenan
// de afuera hacia adentro (0, 4, 1, 3, 2): ninguna foto que vuela pasa por encima de otra ya puesta.
const PASO_H = [-.35, .62, 1.6, 2.58, 3.7];            // cuándo sale cada foto de la pila
const VIA_Y = 1090, S_GANCHO = .96;
const FOTOS_H = [3, 0, 4, 9, 7];                      // lo que hay en cada foto (y lo que la red dice)
const LUGAR_H = [0, 4, 1, 3, 2], X_LUGAR = [196, 368, 540, 712, 884], FILA_H = 430;
const S_FH = 150 / FOTO.w, PILA_X = 154, Y_RIEL = VIA_Y + 46 - FOTO.h / 2 * S_FH, Y_SALE = VIA_Y - 139 * S_GANCHO - FOTO.h / 2 * S_FH - 8;
function fotoGancho(i: number, t: number) {
  const t0 = PASO_H[i];
  if (t < t0) return null;
  if (t < t0 + 1) return { x: lerp(PILA_X, 540, ease.inOutSine(prog(t, t0, t0 + 1))), y: Y_RIEL, rot: 0, fase: 0 };
  if (t < t0 + 1.3) return { x: 540, y: lerp(Y_RIEL, Y_SALE, ease.inOutCubic(prog(t, t0 + 1, t0 + 1.3))), rot: 0, fase: 1 };
  const u = ease.inOutCubic(prog(t, t0 + 1.3, t0 + 1.95)), xd = X_LUGAR[LUGAR_H[i]];
  return { x: lerp(540, xd, u), y: lerp(Y_SALE, FILA_H, u) - Math.sin(u * Math.PI) * 50, rot: Math.sin(u * Math.PI) * (xd < 540 ? -.12 : xd > 540 ? .12 : 0), fase: u >= 1 ? 3 : 2 };
}
function gancho(c: Ctx, t: number, m: Mundo) {
  const a = ventana(t, -1, q.y + .3, .3, .9);
  if (a <= .01) return;
  const sube = ease.inCubic(prog(t, DH[4] + .3, DH[4] + 1.1)) * 160, vaFila = 1 - smooth(prog(t, DH[4] + .45, DH[4] + 1.05));
  // El riel de latón que atraviesa el contador.
  c.save(); c.globalAlpha = a * (1 - smooth(prog(t, q.y, q.y + .8)));
  const g = c.createLinearGradient(0, VIA_Y + 46, 0, VIA_Y + 58); g.addColorStop(0, "#C8B088"); g.addColorStop(1, "#4A3C2A");
  c.fillStyle = g; c.fillRect(0, VIA_Y + 46, 1080, 12); c.restore();
  // La pila: las que faltan, una detrás de otra (la de hasta atrás, más arriba y a la izquierda).
  const faltan = [0, 1, 2, 3, 4].filter((i) => t < PASO_H[i]);
  for (let k = faltan.length - 1; k >= 0; k--) foto(c, PILA_X - k * 5, Y_RIEL - k * 5, S_FH, a, { tn: m.tinta[faltan[k]] });
  for (let i = 0; i < 5; i++) {
    const f = fotoGancho(i, t); if (!f) continue;
    const t3 = PASO_H[i] + 1.95, llego = f.fase === 3, k = llego ? resorte(t - t3, 2.2, .45) : 1;
    const brillo = llego ? Math.exp(-(t - t3) * 2.5) * .8 : 0;
    // La nota se imprime adentro de la máquina (la foto ya está escondida detrás de la caja).
    const nota = t > PASO_H[i] + .6 ? 1 : 0;
    foto(c, f.x, f.y - (llego ? sube : 0), S_FH * (llego ? .92 + .08 * k : 1), a * (llego ? vaFila : 1), { tn: m.tinta[i], rot: f.rot, nota: String(FOTOS_H[i]), aNota: nota, brillo });
  }
}

// ===== el contador: en el gancho, en el banco y al final =====
function contadorDe(c: Ctx, t: number, banco: { i: number; tc: number; reb: number }) {
  // Dónde está y de qué tamaño.
  const va = ease.inOutCubic(prog(t, DH[4] + .35, q.bancoE + .35));
  let cx = 540, cy = lerp(VIA_Y, 360, va), s = lerp(S_GANCHO, .68, va), alfa = 1 - smooth(prog(t, q.especial - .6, q.especial - .05));
  cy += respingo(t, [DH[0], DH[2], DH[3], DH[4], DF[0], DF[2], DF[3], DF[4], DZ[0], DZ[2], DZ[3], DZ[4]].map((d) => d - .03), [5, 5, 5, 13, 4, 4, 4, 10, 5, 5, 5, 13]);
  // Al final regresa entre la foto y el 7 (cuando los otros nueve dígitos ya se apagaron): «un número que nació en un banco».
  if (t >= CORTE) {
    const ap = prog(t, q.nacio - .1, q.nacio + .45);
    cy = CONT_Y + respingo(t, DZ.filter((_, k) => k !== 1).map((d) => d - .03), [5, 5, 5, 13]);
    s = lerp(.6, .86, ease.outBack(ap, 1.6)); alfa = smooth(ap * 1.6);
  }
  if (alfa <= .01) return;
  let vals: number[], cuarto = 1, punto = 1, colores = [CREMA, CREMA, CREMA, CREMA], brillo = 0;
  if (t < q.salio) {                                                   // gancho: giran y caen en el dígito que se dice
    vals = [aterriza(t, 2, -.3, DH[0] - .04, 3), aterriza(t, 7, -.3, DH[2] - .04, 4), aterriza(t, 1, -.3, DH[3] - .04, 5), aterriza(t, 8, -.3, DH[4] - .04, 6)];
    punto = smooth(prog(t, DH[1] - .05, DH[1] + .1));
    colores = [0, 2, 3, 4].map((k) => (t > DH[k] ? BRASA : CREMA));
    brillo = Math.exp(-Math.max(0, t - DH[4]) * 2) * (t > DH[4] ? 1 : 0);
    // Cada foto que cruza enciende la ventana.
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
    const ini = q.nacio - .1;
    vals = [aterrizaLargo(t, 2, ini, DZ[0] - .03, 2), aterrizaLargo(t, 7, ini, DZ[2] - .03, 3), aterrizaLargo(t, 1, ini, DZ[3] - .03, 3), aterrizaLargo(t, 8, ini, DZ[4] - .03, 4)];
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
    c.font = mono(36); c.fillStyle = rgba(CREMA, .45); c.textAlign = "right"; c.textBaseline = "middle";
    c.globalAlpha *= enBorde(cam, X(M, 0) - 22 - c.measureText(`$${v}`).width, X(M, 0) - 22, Y(M, v) + 14); c.fillText(`$${v}`, X(M, 0) - 22, Y(M, v));
  }
  c.restore();
  // Los años anteriores quedan como perfil punteado: la escalera que se alisa.
  for (let i = 0; i < banco.i + (banco.reb > 0 ? 1 : 0); i++) fantasma(c, M, BARR[i].n, aB * smooth(prog(t, BARR[i].vuelve, BARR[i].vuelve + .4)));
  const abre = ease.outCubic(prog(t, q.banco - .3, q.imagina + .8));
  regla(c, M, abre, b.n, banco.reb > 0 ? 0 : banco.tc, aB, cam);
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

// ===== 11-16. La red neuronal: un 7 escrito a mano → diez puntajes → eᶻ → ÷ suma → probabilidades =====
// Diez filas, una por dígito (0 arriba, 9 abajo): la ficha del dígito, su placa (puntaje, luego eᶻ, luego %) y su barra.
const FILA_Y = (j: number) => 430 + j * 88, FICHA_X = 172, PLACA_X = 320, BARRA_X = 432, RANURA_Y = 1312;
const CONT_Y = 670;                                // el contador del final, entre la foto y el 7
/** «Desordenados»: cada placa se corre a su lugar en una recta de puntajes (el 7 hasta la derecha) y regresa. */
const RECTA = (z: number) => 900 + 85 * z;
const FOTO_G = { x: 540, y: 880, s: 1 }, FOTO_A = { x: 540, y: 290, s: .36 };
const DE_E = .14;                                  // entre un «e» que cae y el siguiente
const tFicha = (j: number) => q.puntaje + .35 + j * .2;               // del cero al nueve, en orden
const tE = (j: number) => q.eleva + .22 + j * DE_E;                    // el «e» cae en la placa j
const PASOS_T = [Z[SIETE], Z[9], Z[1], Z[2]];                         // la tangente recorre el 7, el 9, el 1 y el 2

// La cámara. Mientras se escribe el 7, de cerca; se abre cuando salen los dígitos; se acerca a los puntajes feos y se abre
// antes de que las placas se corran por la recta; se acerca a los «e»; se abre para la ranura y la división; se acerca a la
// tangente sobre la curva y la sigue. Ningún texto queda fuera de x 64-976: las tomas se eligieron para eso (y lo que no
// cabría, como el «0» del eje, se apaga antes de llegar al borde).
const CAM_RED0: Cam = { fx: 540, fy: 880, z: 1, ax: 540, ay: 900 };
const TOMAS_RED: Toma[] = [
  { t: q.ensenas - .25, d: 1.1, v: { z: 1.16, ay: 880 } },
  { t: q.manoE - .05, d: 1.0, v: CAM0 },
  { t: q.puntajes - .45, d: 1.0, v: { fx: 300, fy: 826, z: 1.15, ax: 480, ay: 920 } },
  { t: q.desord - .45, d: .55, v: CAM0 },
  { t: q.eleva - .35, d: .8, v: { fx: 420, fy: 760, z: 1.1, ax: 500, ay: 806 } },
  { t: q.divide - .8, d: .75, v: CAM0 },                                  // de vuelta antes de que aparezca la ranura
  { t: q.todo - .3, d: 1.8, v: { fx: 560, fy: 900, z: 1.04, ax: 540, ay: 915 } },     // «todo sale positivo»
  { t: q.despSiete - .15, d: 1.2, v: { fx: 520, fy: 900, z: 1.12, ax: 540, ay: 1000 } }, // «el 7 se despega»: la cámara se le acerca
  { t: q.deriv2 - .35, d: 1.1, v: { fx: 760, fy: 1050, z: 1.3, ax: 540, ay: 960 } },
  { t: q.esmisma - .1, d: 1.3, v: { fx: 600 } },
  { t: q.aese - .3, d: .9, v: CAM0 },
];
/** Dónde cae en pantalla un punto del mundo con esta cámara (para apagar lo que tocaría el borde). */
const enPantalla = (k: Cam, x: number, y: number) => ({ x: k.ax + (x - k.fx) * k.z, y: k.ay + (y - k.fy) * k.z });

function mundoRed(c: Ctx, t: number, m: Mundo, k: Cam) {
  c.save(); enfoca(c, k);
  red(c, t, m, k);
  c.restore();
}

function red(c: Ctx, t: number, m: Mundo, k: Cam) {
  // ---- tiempos de las grandes transformaciones ----
  const kc = ease.inOutCubic(prog(t, q.aprender - .05, q.aprender + .85));          // las barras se paran sobre la curva
  const kb = ease.inOutCubic(prog(t, q.aese + .2, q.aese + .9));                    // y regresan a sus filas
  const enCurva = kc * (1 - kb), vela = 1 - smooth(clamp(enCurva * 2));              // fichas y placas se apagan antes
  const kD = ease.inOutCubic(prog(t, q.suma + .1, q.suma + .7));                    // ÷ suma: todo se estira ×1/0.525
  const div = lerp(1, 1 / SUMA, kD);
  const pierde = (j: number) => (j === SIETE ? 0 : smooth(prog(t, q.unnum - .15, q.unnum + .4)));
  const k7 = smooth(prog(t, q.despSiete - .1, q.despega + .1)) * (1 - smooth(prog(t, q.aprender - .3, q.aprender + .1)));  // «el 7 se despega»
  const dim = (j: number) => (j === SIETE ? 1 : 1 - .5 * k7) * (1 - pierde(j));
  const seg = smooth(prog(t, q.segura - .25, q.segura + .15));                       // «qué tan segura está»

  // ---- la foto: cae, se escribe el 7, se vuelve 28 × 28 cuadritos y sube ----
  const cae = caida(t - CORTE - .05, 1.6, .28, 30);
  const sube = ease.inOutCubic(prog(t, q.manoE - .05, q.manoE + .85));
  const fx = lerp(FOTO_G.x, FOTO_A.x, sube), fy = lerp(FOTO_G.y, FOTO_A.y, sube) - (t < CORTE + 1.2 ? cae.z * 240 : 0), fs = lerp(FOTO_G.s, FOTO_A.s, sube);
  const kTrazo = ease.inOutSine(prog(t, q.siete - .05, q.manoE));
  const barrido = ease.inOutSine(prog(t, q.manoE - .1, q.manoE + .6));
  const aFoto = smooth(prog(t, CORTE - .02, CORTE + .12)) * (1 - smooth(clamp(enCurva * 3)));
  const brF = k7 * .8 + seg * .6 * (1 - smooth(prog(t, q.seguraE + .2, q.seguraE + 1.2)));
  foto(c, fx, fy, fs * (1 + .06 * Math.exp(-Math.max(0, t - CORTE - .05 - cae.impactos[0]) * 7) * (t > CORTE + .05 + cae.impactos[0] ? 1 : 0)), aFoto,
    { tn: m.siete, k: kTrazo, rejilla: m.rejilla, barrido, brillo: brF, nota: "7", aNota: seg, sello: 1 + .5 * (1 - ease.outBack(prog(t, q.segura - .25, q.segura + .2), 2)) });

  // ---- las filas ----
  // «Puntajes feos»: las placas tiemblan. «Negativos»: el signo menos parpadea. «Desordenados»: cada placa va a su lugar en
  // la recta de puntajes y regresa; la recta se dibuja abajo.
  const aRecta = ventana(t, q.desord + .05, q.para + .35, .3, .35);
  if (aRecta > .01) {
    c.save(); c.globalAlpha = aRecta; c.strokeStyle = rgba(CREMA, .45); c.lineWidth = 3; const yR = 1300;
    linea(c, RECTA(-6.9), yR, RECTA(0), yR);
    c.font = mono(34); c.fillStyle = rgba(CREMA, .6); c.textAlign = "center"; c.textBaseline = "alphabetic";
    for (let z = -6; z <= 0; z++) { c.lineWidth = 2; linea(c, RECTA(z), yR - 10, RECTA(z), yR + 10); if (z % 2 === 0) c.fillText(z === 0 ? "0" : `−${-z}`, RECTA(z), yR + 50); }
    c.restore();
  }
  const zs = (j: number) => Z[j].toFixed(1).replace("-", "−");
  for (let j = 0; j < 10; j++) {
    const yF = FILA_Y(j), aJ = dim(j), sale = 1 - .2 * pierde(j);   // los que pierden se apagan en su lugar: nadie cruza al 7
    const nace = tFicha(j);
    if (t < nace) continue;
    // La ficha del dígito: entra girando como una paleta (de canto a de frente).
    const gira = ease.outBack(prog(t, nace, nace + .3), 1.8);
    const brD = Math.exp(-Math.max(0, t - nace - .2) * 4) * .9 + (j === 0 ? Math.exp(-Math.max(0, t - q.cero) * 3) * (t > q.cero ? .9 : 0) : 0)
      + (j === 9 ? Math.exp(-Math.max(0, t - q.nueve) * 3) * (t > q.nueve ? .9 : 0) : 0) + (j === SIETE ? k7 * (.65 + .35 * Math.sin(t * 6)) : 0);
    const lev = (j === SIETE ? 1 + .1 * k7 : 1) * sale;                                  // el 7 se levanta
    ficha(c, FICHA_X, yF, String(j), vela * aJ, { sx: Math.max(.02, gira), esc: lev, brillo: Math.min(1, brD) });

    // La placa del puntaje: se sella cuando la ficha ya está, tiembla, va a la recta y regresa.
    const aPl = smooth(prog(t, nace + .25, nace + .45)) * vela * aJ;
    if (aPl > .01) {
      const dx = (RECTA(Z[j]) - PLACA_X) * (ease.inOutCubic(prog(t, q.desord + .02 + j * .035, q.desord + .5 + j * .035)) - ease.inOutCubic(prog(t, q.para - .15 + j * .03, q.para + .35 + j * .03)));
      const tiembla = t > q.feos ? Math.sin((t - q.feos) * 15 + j * 2) * .16 * Math.exp(-Math.max(0, t - q.feos - j * .05) * 1.2) : 0;
      const sello = ease.outBack(prog(t, nace + .25, nace + .45), 2) * lev * (j === SIETE ? 1 + .1 * seg : 1);
      c.save(); c.globalAlpha = aPl; c.translate(PLACA_X + dx, yF); c.rotate(tiembla); c.scale(sello, sello);
      c.fillStyle = "#17130F"; redondo(c, -94, -33, 188, 66, 12); c.fill();
      c.strokeStyle = rgba(j === SIETE && seg > .01 ? BRASA : CREMA, .22 + .5 * (j === SIETE ? seg : 0)); c.lineWidth = 2; redondo(c, -94, -33, 188, 66, 12); c.stroke();
      const te = tE(j), kC = prog(t, te - .3, te);                                        // el «e» cae sobre el puntaje
      const kE = ease.inOutCubic(prog(t, te - .5, te - .22));                            // antes, el puntaje sube a exponente
      const kV = smooth(prog(t, te + .15, te + .4));                                     // eᶻ evaluado
      const kP = smooth(prog(kD, .25, .75));                                             // ya es probabilidad
      const neg = t > q.negativos - .1 ? .55 + .45 * Math.cos((t - q.negativos) * 9) * Math.exp(-(t - q.negativos) * 1.5) : 1;
      c.textBaseline = "middle";
      if (kV < .5) {
        c.globalAlpha = aPl * (1 - smooth(kV * 2));
        c.font = mono(lerp(48, 32, kE)); c.textAlign = "center"; c.fillStyle = CREMA;
        const xz = lerp(0, 32, kE), yz = lerp(2, -14, kE);
        c.fillText(zs(j), xz, yz);
        if (neg < 1 && kE < .5) { const wz = c.measureText(zs(j)).width; c.fillStyle = rgba(CREMA, .9 * (1 - neg)); c.fillRect(xz - wz / 2 - 3, yz - 3, wz * .3, 6); }
        if (kC > 0) {
          c.font = serif(74, true); c.fillStyle = BRASA; c.textAlign = "center"; c.globalAlpha = aPl * (1 - smooth(kV * 2)) * smooth(kC * 2.5);
          const ke = kC < 1 ? lerp(1.5, 1, kC * kC) : 1 + .06 * Math.exp(-(t - te) * 9) * Math.sin((t - te) * 30);
          c.save(); c.translate(xz - 58, 8); c.scale(ke, ke); c.fillText("e", 0, 0); c.restore();
          if (kC >= 1) luz(c, xz - 56, 0, 100, BRASA, .4 * Math.exp(-(t - te) * 5));
        }
      }
      if (kV > .5) {
        // De eᶻ a probabilidad: la cifra rueda como un tambor dentro de la placa (la vieja sale por arriba, la nueva entra
        // por abajo); nunca se enciman.
        c.save(); c.beginPath(); c.rect(-94, -31, 188, 62); c.clip();
        c.font = mono(46); c.textAlign = "center"; c.globalAlpha = aPl * smooth(kV * 2 - 1);
        if (kP < 1) { c.fillStyle = CREMA; c.fillText(EZ[j].toFixed(3), 0, 2 - 58 * kP); }
        if (kP > 0) { c.fillStyle = j === SIETE && seg > .5 ? BRASA : CREMA; c.fillText(PCT[j], 0, 2 + 58 * (1 - kP)); }
        c.restore();
      }
      c.restore();
    }

    // La barra: eᶻ (positiva siempre), luego ÷ suma; en la curva se para sobre su puntaje y toca eᶻ.
    const te = tE(j), crece = ease.outCubic(prog(t, te + .15, te + .7));
    const L = BARRA * EZ[j] * div * crece;
    const aBar = smooth(prog(t, te + .12, te + .3)) * aJ;
    if (aBar > .01 && L > .3) {
      // «Todo sale positivo»: una ola engorda cada barra de arriba abajo; «el 7 se despega»: la suya engorda y se queda.
      // Solo cambia el grosor; el largo sigue siendo el número.
      const ola = t > q.todo - .1 && t < q.despSiete ? Math.sin(clamp((t - q.todo + .1 - j * .09) / .45) * Math.PI) : 0;
      const x0 = lerp(BARRA_X, X(CV, Z[j]), enCurva), y0 = lerp(yF, Y(CV, 0), enCurva);
      const grosor = lerp(40, 22, enCurva) * (1 + .35 * ola + (j === SIETE ? .25 * k7 : 0));
      c.save(); c.globalAlpha = aBar; c.translate(x0, y0); c.rotate(-Math.PI / 2 * enCurva);
      const g = c.createLinearGradient(0, -grosor / 2, 0, grosor / 2);
      g.addColorStop(0, "#F2B183"); g.addColorStop(.5, "#C46D3D"); g.addColorStop(1, "#5A260F");
      c.fillStyle = g; redondo(c, 0, -grosor / 2, L, grosor, Math.min(8, L / 2)); c.fill();
      c.fillStyle = rgba("#FFE0C4", .7); c.fillRect(0, -grosor / 2 + 2, L, 2);
      if (t > q.todo - .1 && t < q.despSiete) luz(c, L, 0, 60, BRASA, .5 * Math.sin(clamp((t - q.todo + .1 - j * .09) / .45) * Math.PI));
      if (j === SIETE) luz(c, L, 0, 120, BRASA, .4 * k7 + .35 * seg * (.7 + .3 * Math.sin(t * 5)));
      if (kD > .01 && kD < .99) luz(c, L, 0, 50, "#FFD9B0", .4 * Math.sin(kD * Math.PI));
      c.restore();
    }
  }

  // ---- el cero de las barras ----
  const aZ = smooth(prog(t, q.prob - .3, q.prob + .2)) * (1 - enCurva) * (1 - smooth(prog(t, q.unnum - .15, q.unnum + .3)));
  if (aZ > .01) {
    const pulso = t > q.todo - .1 && t < q.despSiete ? Math.sin(clamp((t - q.todo + .1) / .8) * Math.PI) : 0;
    c.save(); c.globalAlpha = aZ; c.strokeStyle = rgba(CREMA, .4 + .4 * pulso); c.lineWidth = 3 + 2 * pulso; linea(c, BARRA_X - 2, FILA_Y(0) - 48, BARRA_X - 2, FILA_Y(9) + 48);
    c.font = mono(34); c.fillStyle = rgba(CREMA, .55); c.textAlign = "center"; c.textBaseline = "alphabetic"; c.fillText("0", BARRA_X - 2, FILA_Y(0) - 62);
    c.restore();
  }

  // ---- la suma y la división: las diez barras, una tras otra, en una ranura que mide 1 ----
  // Antes de dividir llenan 0.525 de la ranura; al dividir entre la suma, todo se estira hasta llenarla exacto.
  const aR = smooth(prog(t, q.divide - .35, q.divide - .05)) * (1 - smooth(prog(t, q.despSiete - .25, q.despSiete + .15)));
  if (aR > .01) {
    const x0 = BARRA_X, W = BARRA;
    c.save(); c.globalAlpha = aR;
    c.fillStyle = "#070605"; redondo(c, x0 - 8, RANURA_Y - 28, W + 16, 56, 10); c.fill();
    c.strokeStyle = rgba(CREMA, .3); c.lineWidth = 2; redondo(c, x0 - 8, RANURA_Y - 28, W + 16, 56, 10); c.stroke();
    c.font = mono(38); c.fillStyle = rgba(CREMA, .75); c.textBaseline = "middle"; c.textAlign = "right"; c.fillText("0", x0 - 22, RANURA_Y);
    const uno = enPantalla(k, x0 + W + 24, RANURA_Y);                    // el «1» no se asoma por el borde mientras la cámara vuelve
    c.globalAlpha = aR * (1 - smooth(prog(uno.x, 959, 974)));
    c.textAlign = "center"; c.fillStyle = kD > .95 ? BRASA : rgba(CREMA, .75); c.font = mono(lerp(38, 46, smooth(prog(kD, .9, 1)))); c.fillText("1", x0 + W + 24, RANURA_Y);
    c.globalAlpha = aR;
    let acc = 0;
    for (let j = 0; j < 10; j++) {
      const v = smooth(prog(t, q.divide + j * .05, q.divide + .25 + j * .05)), w = W * EZ[j] * div;
      if (v > .01) { c.globalAlpha = aR; c.fillStyle = j % 2 ? "#B9612F" : "#E48A55"; redondo(c, x0 + acc, RANURA_Y - 20, Math.max(1.5, (w - 1.5) * v), 40, 5); c.fill(); }
      if (v > .01 && v < .99) luz(c, BARRA_X + BARRA * EZ[j] / 2, FILA_Y(j), 60 + BARRA * EZ[j] / 2, BRASA, .3 * Math.sin(v * Math.PI));
      acc += w * v;
    }
    if (kD > .9) { c.globalAlpha = aR * smooth(prog(kD, .9, 1)); luz(c, x0 + W / 2, RANURA_Y, 420, BRASA, .16 + .1 * Math.sin((t - q.sumaE) * 3.9)); }
    c.restore();
    // «suma = 0.525»: lo que miden juntas antes de dividir (la suma de los diez eᶻ que se leen arriba).
    const aS = aR * smooth(prog(t, q.suma - .15, q.suma + .15)) * (1 - smooth(prog(t, q.todo - .4, q.todo - .15)));
    if (aS > .01) { c.save(); c.globalAlpha = aS; c.font = mono(44); c.fillStyle = CREMA; c.textAlign = "center"; c.textBaseline = "alphabetic"; c.fillText(`suma = ${SUMA.toFixed(3)}`, BARRA_X + BARRA / 2, RANURA_Y + 92); c.restore(); }
    const aT = aR * smooth(prog(t, q.todo - .08, q.todo + .25));
    if (aT > .01) { c.save(); c.globalAlpha = aT; c.font = serif(66, true); c.fillStyle = BRASA; c.textAlign = "center"; c.textBaseline = "alphabetic"; c.fillText("todo > 0", BARRA_X + BARRA / 2, RANURA_Y + 100); c.restore(); }
  }

  // ---- la curva: el mismo eˣ, ahora con los puntajes en el eje ----
  if (enCurva > .01) {
    const s0 = enPantalla(k, X(CV, 0), Y(CV, 0));
    eje(c, CV, -6.85, .1, enCurva, true, clamp((946 - s0.x) / 40));
    const kx = ease.inOutCubic(prog(t, q.aprender + .45, q.deriv2 + .3));
    trazaCurva(c, CV, -6.85, lerp(-6.85, -.55, kx), BRASA, 4, enCurva);
    const u = prog(t, q.esmisma - .1, q.aese - .15) * 3, i = Math.min(2, Math.floor(u)), f = ease.inOutSine(u - i);
    const zT = lerp(PASOS_T[i], PASOS_T[i + 1], u >= 3 ? 1 : f);
    const aT = enCurva * smooth(prog(t, q.deriv2 - .1, q.deriv2 + .35));
    tangente(c, CV, zT, aT, .35);
    triangulo(c, CV, zT, aT, ease.outCubic(prog(t, q.deriv2 + .1, q.deriv2 + .7)));
    if (aT > .01) { moneda(c, X(CV, zT), Y(CV, Math.exp(zT)), 14, aT); }
  }

  // ---- softmax: la fórmula del paso ----
  const aF = smooth(prog(t, q.aese + .7, q.aese + 1.1)) * (1 - smooth(prog(t, q.unnum - .35, q.unnum - .05)));
  rico(c, [{ s: "p", it: true }, { s: "i", it: true, sub: true }, { s: " = " }, { s: "e", it: true, color: BRASA }, { s: "z", it: true, sup: true, color: BRASA }, { s: "i", it: true, sup: true, color: BRASA },
    { s: "  /  Σ ", it: false }, { s: "e", it: true, color: BRASA }, { s: "z", it: true, sup: true, color: BRASA }, { s: "j", it: true, sup: true, color: BRASA }], 540, 1356, 78, aF);

  // ---- «qué tan segura está»: la ranura de 1 vuelve detrás de la barra del 7 ----
  const aG = smooth(prog(t, q.ledice - .1, q.ledice + .4));
  if (aG > .01) {
    const y7 = FILA_Y(SIETE);
    c.save(); c.globalAlpha = aG * .9; c.strokeStyle = rgba(CREMA, .3); c.lineWidth = 2; redondo(c, BARRA_X - 6, y7 - 28, BARRA + 12, 56, 10); c.stroke();
    c.font = mono(34); c.fillStyle = rgba(CREMA, .6); c.textAlign = "center"; c.textBaseline = "alphabetic"; c.fillText("1", BARRA_X + BARRA + 26, y7 + 12);
    c.restore();
  }

  // ---- el renglón ----
  const RENGLON: Trazo[] = [
    { s: "d", it: true, color: AGUA }, { s: "/", it: false, color: AGUA }, { s: "dx", it: true, color: AGUA },
    { s: "  e", it: true }, { s: "x", it: true, px: 70, dy: -54 }, { s: "  =  ", it: false },
    { s: "e", it: true, color: BRASA }, { s: "x", it: true, px: 70, dy: -54, color: BRASA },
  ];
  renglon(c, t, DZ[4] + .3, DZ[4] + 1.9, RENGLON, 1290, 130, smooth(prog(t, DZ[4] + .25, DZ[4] + .5)));
}

export const Pieza: React.FC = () => <Lienzo dibuja={dibuja} preparar={prepara} fondo={FONDO} />;
