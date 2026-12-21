// Capítulo 13 de «Cálculo, el idioma del cambio»: el oscilador y la resonancia.
// Una fila de maquetas de cartón (3, 6, 9, 12, 15 y 30 pisos) sobre una capa de lodo que se mece cada 2 s. Ningún vaivén se
// dibuja a ojo: cada maqueta es un oscilador amortiguado (ζ = 0.07) forzado por el suelo, u″ + 2ζωu′ + ω²u = −x_g″, y se
// INTEGRA con Runge-Kutta en `prepara` (paso de 1/480 s). Así la de 12 y la de 15 se mecen más porque su ritmo cae cerca
// del del lodo, no porque alguien lo decidiera. El resorte es x = A cos ωt (T = 1.3 s), la regla una viga en voladizo
// (T = 0.24 s), el columpio un péndulo de 1 m (T = 2.0 s) y su amplitud crece porque cada empujón entra justo al pasar por
// abajo. Tono: maquetas que se mecen y se calman, nada que se rompa; ni escombros, ni fotos, ni recreaciones del 85.
// Renglón final: x″ = −k x.
//
// Periodo de cada maqueta: ≈ 0.15 s por piso. La regla de bolsillo (0.1 s por piso) es para un edificio intacto sobre
// roca; en la arcilla blanda del antiguo lago y con el agrietamiento del sismo los periodos se alargaron, y por eso los
// de ~8 a 15 pisos quedaron cerca de los 2 s del suelo (biblia: daño en 8-15 pisos, suelo de 1.5 a 3 s). En pantalla no
// se escribe ningún periodo de maqueta: solo los pisos.
import React from "react";
import { azar } from "../../kit";
import { cue, flecha, Lienzo, mono, serif } from "../../marca";
import type { Trazo } from "../calculo";
import { AGUA, BRASA, cabecera, clamp, CREMA, ease, FONDO, fondo, frase, lerp, luz, prog, renglon, respira, rgba, smooth, vineta } from "../calculo";
import palabras from "./palabras.json";
import duracion from "./duracion.json";

export const DURACION = duracion.dur;
const T = cue(palabras);
type Ctx = CanvasRenderingContext2D;
const TAU = Math.PI * 2;

const q = {
  dieci: T("diecinueve").s, sept: T("septiembre").s, mil: T("mil novecientos").s, cinco: T("cinco").e, ciudad: T("en la ciudad").s,
  sufr: T("sufrieron").s, medianos: T("medianos").s, altos: T("ni los más altos").s, bajitos: T("ni los más bajitos").s, porque: T("por qué").s,
  resp: T("la respuesta").s, ecdif: T("ecuación diferencial").s, regla: T("una regla que dice").s, algoE: T("cómo cambia algo").e,
  empieza: T("empieza con").s, resorte: T("con un resorte").s, jalas: T("lo jalas").s, sueltas: T("sueltas").s,
  entre: T("entre más lejos").s, centro: T("del centro").s, fuerte: T("más fuerte").s, regreso: T("de regreso").s,
  empujon: T("el empujón cambia").s, vel1: T("su velocidad").s, vel2: T("y la velocidad").s, posicion: T("su posición").s,
  habla: T("la regla habla").s, como: T("de cómo cambia").s, loque: T("lo que cambia").s, loqueE: T("lo que cambia").e,
  sol: T("su solución").s, esta: T("es esta").s, ola: T("una ola").s, vaviene: T("va y viene").s, sola: T("sola").s, propio: T("su propio ritmo").s, propioE: T("su propio ritmo").e,
  todo: T("todo lo que tiene").s, ritmo1: T("ese ritmo").s, reglaP: T("una regla de plástico").s, columpio1: T("un columpio").s, edif1: T("un edificio").s,
  edif2: T("un edificio se mece").s, mece: T("se mece").s, altura: T("su altura").s, masAlto: T("entre más alto").s, lento: T("más lento").s, lentoE: T("más lento").e,
  ahora: T("ahora el suelo").s, suelo: T("el suelo").s, buena: T("buena parte").s, lago: T("antiguo lago").s, lodo: T("ese lodo").s,
  temblar: T("al temblar").s, mecia: T("se mecía").s, dos: T("dos segundos").s, dosE: T("dos segundos").e,
  conRitmo: T("los edificios con").s, ocho: T("ocho a quince").s, pisos: T("quince pisos").e, recib: T("recibían").s, cadaEmp: T("cada empujón").s, tiempoE: T("justo a tiempo").e,
  comoCol: T("como un columpio").s, empujas: T("empujas").s, exacto: T("momento exacto").s, vuelta: T("cada vuelta").s, masAlto2E: T("vuelta más alto").e,
  aeso: T("a eso se le").s, reson: T("resonancia").s, resonE: T("resonancia").e,
  desde: T("desde entonces").s, reglam: T("reglamentos").s, ritmoSuelo: T("ritmo del suelo").s, sueloE: T("ritmo del suelo").e,
  fResorte: T("un resorte un columpio").s, fColumpio: T("columpio un edificio todos").s, fEdificio: T("un edificio todos").s,
  todos: T("todos obedecen").s, misma: T("misma ecuación").s, mismaE: T("misma ecuación").e, fin: palabras[palabras.length - 1].e,
};

// ---------- utilidades ----------
function ventana(t: number, a: number, b: number, fi = .35, fo = .35) { return smooth(prog(t, a - fi, a)) * (1 - smooth(prog(t, b, b + fo))); }
function linea(c: Ctx, ax: number, ay: number, bx: number, by: number) { c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.stroke(); }
function redondo(c: Ctx, x: number, y: number, w: number, h: number, r: number) {
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function rotulo(c: Ctx, s: string, x: number, y: number, px: number, color: string, alfa: number, o: { it?: boolean; mono?: boolean; alin?: CanvasTextAlign; esp?: number } = {}) {
  if (alfa <= .01) return;
  c.save(); c.globalAlpha *= alfa; c.font = o.mono ? mono(px) : serif(px, !!o.it); c.fillStyle = color; c.textAlign = o.alin ?? "center"; c.textBaseline = "alphabetic";
  // @ts-ignore letterSpacing existe en Chrome
  if (o.esp) c.letterSpacing = `${o.esp}px`;
  c.fillText(s, x, y); c.restore();
}
/** Corchete horizontal con dos patitas: marca un tramo (un periodo, un grupo de pisos). */
function corchete(c: Ctx, x0: number, x1: number, y: number, alto: number, color: string, alfa: number, g = 4) {
  if (alfa <= .01) return;
  c.save(); c.globalAlpha *= alfa; c.strokeStyle = color; c.lineWidth = g; c.lineCap = "round";
  c.beginPath(); c.moveTo(x0, y + alto); c.lineTo(x0, y); c.lineTo(x1, y); c.lineTo(x1, y + alto); c.stroke(); c.restore();
}

// ================= LA FÍSICA =================
// El suelo: 2 s de periodo (voz: «unos dos segundos»), y dos sismos: el del arranque (ya en marcha) y el de la explicación.
const TG = 2.0, AG = 13;
function envSuelo(t: number) {
  const a = 1 - smooth(prog(t, q.porque + .3, q.porque + 2.6));
  const b = smooth(prog(t, q.temblar - .1, q.temblar + 2.4)) * (1 - smooth(prog(t, q.reson - .2, q.reson + 2.4)));
  return a + b;
}
const xg = (t: number) => AG * envSuelo(t) * Math.sin(TAU * t / TG);

// Las maquetas: pisos, posición en la fila, ancho. Periodo efectivo ≈ 0.15 s por piso (ver la nota de arriba).
const PISOS = [3, 6, 9, 12, 15, 30];
const XM = [135, 278, 425, 582, 742, 905];
const ANCHO = [78, 86, 92, 98, 104, 118];
const HP = 20, SUP = 1160, PROF = 240, PLINTO = 1440;
const SEG_PISO = .15, ZETA = .07;
const periodo = (p: number) => SEG_PISO * p;
// El empujoncito de «un edificio se mece» (amplitud libre, px en la azotea).
const EMPUJON = PISOS.map((p) => 14 + .045 * p * HP);

const SIM_T0 = -34, SIM_DT = 1 / 480;
type Sim = { u: Float32Array[]; n: number };
function simula(): Sim {
  const n = Math.ceil((DURACION + 3 - SIM_T0) / SIM_DT);
  // Aceleración del suelo en medios pasos (RK4 la pide en t y t + h/2), por diferencias centradas.
  const h2 = SIM_DT / 2, ag = new Float32Array(2 * n + 3), e = 1e-3;
  for (let j = 0; j < ag.length; j++) { const tt = SIM_T0 + j * h2; ag[j] = (xg(tt + e) - 2 * xg(tt) + xg(tt - e)) / (e * e); }
  const u = PISOS.map(() => new Float32Array(n));
  PISOS.forEach((p, i) => {
    const w = TAU / periodo(p);
    const f = (j: number, x: number, v: number) => -2 * ZETA * w * v - w * w * x - ag[j];
    let x = 0, v = 0, dado = false; const h = SIM_DT;
    for (let k = 0; k < n; k++) {
      const tt = SIM_T0 + k * h;
      if (!dado && tt >= q.mece) { v += EMPUJON[i] * w; dado = true; }
      u[i][k] = x;
      const j = 2 * k;
      const k1x = v, k1v = f(j, x, v);
      const k2x = v + h / 2 * k1v, k2v = f(j + 1, x + h / 2 * k1x, v + h / 2 * k1v);
      const k3x = v + h / 2 * k2v, k3v = f(j + 1, x + h / 2 * k2x, v + h / 2 * k2v);
      const k4x = v + h * k3v, k4v = f(j + 2, x + h * k3x, v + h * k3v);
      x += h / 6 * (k1x + 2 * k2x + 2 * k3x + k4x); v += h / 6 * (k1v + 2 * k2v + 2 * k3v + k4v);
    }
  });
  return { u, n };
}
function uAt(s: Sim, i: number, t: number) {
  const k = (t - SIM_T0) / SIM_DT, k0 = Math.max(0, Math.min(s.n - 2, Math.floor(k))), f = clamp(k - k0);
  return s.u[i][k0] * (1 - f) + s.u[i][k0 + 1] * f;
}
/** Lo más lejos que llegó la azotea en los últimos `ven` segundos: la «foto de exposición larga» de cada maqueta. */
function maxAt(s: Sim, i: number, t: number, ven = 3) {
  const k1 = Math.min(s.n - 1, Math.floor((t - SIM_T0) / SIM_DT)), k0 = Math.max(0, k1 - Math.floor(ven / SIM_DT));
  let m = 0; for (let k = k0; k <= k1; k += 4) m = Math.max(m, Math.abs(s.u[i][k]));
  return m;
}

// El resorte: x = A cos(ω (t − t_suelta)), hacia abajo positivo. T = 1.3 s. Sin amortiguar: es x″ = −k x tal cual.
const T_S = 1.3, W_S = TAU / T_S, A_S = 160;
function xRes(t: number) {
  if (t < q.sueltas) return ease.inOutCubic(prog(t, q.jalas - .05, q.sueltas - .05)) * A_S;
  return A_S * Math.cos(W_S * (t - q.sueltas));
}
const vRes = (t: number) => (t < q.sueltas ? 0 : -A_S * W_S * Math.sin(W_S * (t - q.sueltas)));

// La regla de plástico: viga en voladizo de 35 cm (acrílico, 2 mm): f = 0.56·√(E t² / 12ρ) / L² ≈ 4.2 Hz → T ≈ 0.24 s.
const T_R = .24, W_R = TAU / T_R;
const T_PLUCK = () => q.reglaP + .3;
function tipRegla(t: number) {
  const tp = T_PLUCK();
  if (t < tp) return 52 * ease.inOutCubic(prog(t, tp - .5, tp - .05));
  return 52 * Math.exp(-(t - tp) / 1.5) * Math.cos(W_R * (t - tp));
}
// El columpio de 1 m: T = 2π√(L/g) = 2.0 s. Libre (filas) y empujado (escena del columpio).
const T_C = 2.0, W_C = TAU / T_C;
const thLibre = (t: number) => .27 * Math.cos(W_C * t);
// Empujado justo al pasar por abajo, una vez por vuelta: cada empujón suma lo mismo a la amplitud (oscilador lineal).
// El quinto cae en «empujas».
const PRIMER_EMPUJE = () => q.empujas + .05 - 4 * T_C, DA = .075, N_EMP = 7;
function thEmpujado(t: number) {
  const t0 = PRIMER_EMPUJE();
  if (t < t0) return 0;
  const k = Math.min(N_EMP - 1, Math.floor((t - t0) / T_C));
  return DA * (k + 1) * Math.sin(W_C * (t - t0));
}
// El edificio de las filas: 12 pisos, T = 1.8 s. En la fila aparece con un empujoncito en «un edificio».
const T_E = periodo(12), W_E = TAU / T_E;
const uFila = (t: number) => (t < q.edif1 + .1 ? 0 : 18 * Math.sin(W_E * (t - q.edif1 - .1)));

// ================= LOS OBJETOS =================
/** Maqueta de cartón: base en (x, yb), azotea desplazada `off` px (primer modo, sin(πη/2)). */
function maqueta(c: Ctx, x: number, yb: number, pisos: number, w: number, off: number, alfa: number, o: { hp?: number; foco?: number } = {}) {
  if (alfa <= .01) return;
  const hp = o.hp ?? HP, H = pisos * hp, D = Math.max(8, w * .15), DY = -D * .62;
  const fi = (e: number) => Math.sin(e * Math.PI / 2);
  const px = (lado: number, e: number) => x + lado * w / 2 + off * fi(e), py = (e: number) => yb - e * H;
  c.save(); c.globalAlpha *= alfa;
  luz(c, x + off * .1, yb + 6, w * 1.1, "#000000", .55);
  // Cara lateral (derecha), en sombra.
  c.fillStyle = "#4C463F"; c.beginPath();
  for (let k = 0; k <= pisos; k++) { const e = k / pisos; k === 0 ? c.moveTo(px(1, e), py(e)) : c.lineTo(px(1, e), py(e)); }
  for (let k = pisos; k >= 0; k--) { const e = k / pisos; c.lineTo(px(1, e) + D, py(e) + DY); }
  c.closePath(); c.fill();
  // Fachada: cartón crema iluminado desde arriba a la izquierda.
  const g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, "#DCD3C3"); g.addColorStop(1, "#A69D8E");
  c.fillStyle = g; c.beginPath();
  for (let k = 0; k <= pisos; k++) { const e = k / pisos; k === 0 ? c.moveTo(px(-1, e), py(e)) : c.lineTo(px(-1, e), py(e)); }
  for (let k = pisos; k >= 0; k--) { const e = k / pisos; c.lineTo(px(1, e), py(e)); }
  c.closePath(); c.fill();
  // Ventanas recortadas y losas.
  const cols = Math.max(2, Math.round(w / 26)), pad = w * .12, gap = w * .07, ww = (w - 2 * pad - (cols - 1) * gap) / cols;
  c.fillStyle = "#2E2924";
  for (let k = 0; k < pisos; k++) {
    const e0 = (k + .28) / pisos, e1 = (k + .78) / pisos, o0 = off * fi(e0), o1 = off * fi(e1);
    for (let j = 0; j < cols; j++) {
      const xa = x - w / 2 + pad + j * (ww + gap);
      c.beginPath(); c.moveTo(xa + o0, py(e0)); c.lineTo(xa + ww + o0, py(e0)); c.lineTo(xa + ww + o1, py(e1)); c.lineTo(xa + o1, py(e1)); c.closePath(); c.fill();
    }
  }
  c.strokeStyle = "rgba(60,52,44,0.55)"; c.lineWidth = 1.2;
  for (let k = 1; k < pisos; k++) { const e = k / pisos; linea(c, px(-1, e), py(e), px(1, e), py(e)); }
  // Azotea, pretil y tinaco.
  const xt = off, yt = yb - H;
  c.fillStyle = "#EAE2D3"; c.beginPath(); c.moveTo(x - w / 2 + xt, yt); c.lineTo(x + w / 2 + xt, yt); c.lineTo(x + w / 2 + xt + D, yt + DY); c.lineTo(x - w / 2 + xt + D, yt + DY); c.closePath(); c.fill();
  c.strokeStyle = "rgba(255,250,240,0.45)"; c.lineWidth = 1.5; linea(c, x - w / 2 + xt, yt, x + w / 2 + xt, yt);
  const tx = x + w * .18 + xt + D * .5, ty = yt + DY * .5, tr = Math.max(5, w * .09);
  c.fillStyle = "#3F3A35"; c.fillRect(tx - tr, ty - tr * 1.7, tr * 2, tr * 1.7);
  c.fillStyle = "#5C5650"; c.beginPath(); c.ellipse(tx, ty - tr * 1.7, tr, tr * .4, 0, 0, TAU); c.fill();
  // Foco de la azotea: parpadea cuando la maqueta llega al extremo de su vaivén (su ritmo, visible).
  const fo = o.foco ?? 0;
  if (fo > .01) { luz(c, x - w * .2 + xt, yt - 6, 46, "#FFE2B4", .7 * fo); c.fillStyle = rgba("#FFF1D6", .4 + .6 * fo); c.beginPath(); c.arc(x - w * .2 + xt, yt - 4, 4, 0, TAU); c.fill(); }
  c.restore();
}

// El valle: roca, lodo del antiguo lago y el plinto de la maqueta. `nivel` = cuánto lodo hay (0 = solo agua).
const prof = (x: number) => PROF * smooth(prog(x, -70, 50));
const cerro = (x: number) => SUP - 190 * smooth(prog(-x, 70, 470));
type Mundo = { sim: Sim; piedras: { x: number; f: number; r: number; a: number }[]; grietas: { x: number; y: number; l: number; a: number }[] };
function suelo(c: Ctx, t: number, m: Mundo, alfa: number, lago = 0, nivel = 1) {
  if (alfa <= .01) return;
  const g0 = xg(t);
  const dx = (x: number, f: number) => g0 * (prof(x) / PROF) * Math.cos(f * Math.PI / 2);   // primer modo de la capa
  c.save(); c.globalAlpha *= alfa;
  // Roca (y plinto).
  const gr = c.createLinearGradient(0, SUP - 200, 0, PLINTO); gr.addColorStop(0, "#35302A"); gr.addColorStop(1, "#1C1916");
  c.fillStyle = gr; c.beginPath(); c.moveTo(-900, PLINTO);
  for (let x = -900; x <= 1900; x += 10) c.lineTo(x, x < -70 ? cerro(x) : SUP + prof(x));
  c.lineTo(1900, PLINTO); c.closePath(); c.fill();
  c.strokeStyle = "rgba(0,0,0,0.35)"; c.lineWidth = 2;
  for (const g of m.grietas) { c.beginPath(); c.moveTo(g.x, g.y); c.lineTo(g.x + Math.cos(g.a) * g.l, g.y + Math.sin(g.a) * g.l); c.stroke(); }
  c.strokeStyle = rgba(CREMA, .22); c.lineWidth = 2; linea(c, -900, PLINTO, 1900, PLINTO);
  // Agua del lago (arriba) y lodo (abajo, `nivel` de la profundidad).
  const topLodo = (x: number) => SUP + prof(x) * (1 - nivel);
  if (lago > .01 && nivel < .999) {
    const ola = (x: number) => SUP + (Math.sin(x * .018 + t * 1.7) * 4 + Math.sin(x * .047 - t * 2.3) * 2) * lago;
    const gw = c.createLinearGradient(0, SUP, 0, SUP + PROF); gw.addColorStop(0, rgba("#2B4148", .97 * lago)); gw.addColorStop(1, rgba("#141D20", .97 * lago));
    c.fillStyle = gw; c.beginPath(); c.moveTo(-70, SUP);
    for (let x = -70; x <= 1900; x += 10) c.lineTo(x, ola(x));
    for (let x = 1900; x >= -70; x -= 10) c.lineTo(x, topLodo(x)); c.closePath(); c.fill();
    c.strokeStyle = rgba(CREMA, .55 * lago); c.lineWidth = 2.5; c.beginPath();
    for (let x = -60; x <= 1900; x += 10) { const y = ola(x); x === -60 ? c.moveTo(x, y) : c.lineTo(x, y); }
    c.stroke();
    // Brillo de la lámpara sobre el agua: rayitas que se deslizan.
    for (let k = 0; k < 16; k++) {
      const x = 80 + ((k * 61 + t * (14 + k % 5 * 6)) % 900), yy = SUP + 16 + (k % 4) * 14;
      c.strokeStyle = rgba("#F2DCC0", .2 * lago * (.5 + .5 * Math.sin(t * 2.2 + k * 1.7))); c.lineWidth = 2; linea(c, x - 24, yy, x + 24, yy);
    }
  }
  if (nivel > .001) {
    const gl = c.createLinearGradient(0, SUP, 0, SUP + PROF); gl.addColorStop(0, "#54453A"); gl.addColorStop(1, "#30281F");
    c.fillStyle = gl; c.beginPath();
    for (let x = -70; x <= 1900; x += 10) { const y = topLodo(x); x === -70 ? c.moveTo(x + dx(x, 0), y) : c.lineTo(x + dx(x, 1 - nivel), y); }
    for (let x = 1900; x >= -70; x -= 10) c.lineTo(x, SUP + prof(x)); c.closePath(); c.fill();
    // Capas del lodo: se tuercen con el primer modo (arriba se mueve todo, abajo nada).
    c.lineWidth = 2;
    [.1, .24, .38, .52, .66, .8, .92].forEach((f, n) => {
      if (f < 1 - nivel) return;
      c.strokeStyle = rgba("#8A7563", .28 + (n % 2) * .1); c.beginPath();
      for (let x = -40; x <= 1900; x += 14) {
        const y = SUP + f * prof(x) + Math.sin(x / 37 + n * 2.1) * 3 + Math.sin(x / 13 + n) * 1.2;
        const X = x + dx(x, f); x === -40 ? c.moveTo(X, y) : c.lineTo(X, y);
      }
      c.stroke();
    });
    for (const p of m.piedras) {
      if (p.f < 1 - nivel) continue;
      c.fillStyle = rgba("#B9A48E", p.a); c.beginPath(); c.arc(p.x + dx(p.x, p.f), SUP + p.f * prof(p.x), p.r, 0, TAU); c.fill();
    }
    // Superficie del lodo.
    c.strokeStyle = rgba(CREMA, .3); c.lineWidth = 2.5; c.beginPath();
    for (let x = -70; x <= 1900; x += 12) { const y = topLodo(x) + Math.sin(x / 23) * 1.5; x === -70 ? c.moveTo(x + dx(x, 1 - nivel), y) : c.lineTo(x + dx(x, 1 - nivel), y); }
    c.stroke();
  }
  c.restore();
}

/** Tira de papel de un registrador: rejilla que corre a `v` px/s y la traza `f(dt)` (px) que deja la pluma en x1. */
function papel(c: Ctx, t: number, x0: number, x1: number, ym: number, alto: number, v: number, alfa: number, rejilla = 40) {
  if (alfa <= .01) return;
  c.save(); c.globalAlpha *= alfa;
  c.fillStyle = "rgba(236,229,216,0.075)"; c.fillRect(x0, ym - alto, x1 - x0, alto * 2);
  c.save(); c.beginPath(); c.rect(x0, ym - alto, x1 - x0, alto * 2); c.clip();
  const corre = (t * v) % rejilla;
  c.lineWidth = 1;
  for (let x = x1 + corre - Math.ceil((x1 - x0) / rejilla + 1) * rejilla; x <= x1 + rejilla; x += rejilla) { c.strokeStyle = rgba(CREMA, .07); linea(c, x - 0, ym - alto, x, ym + alto); }
  for (let y = ym - alto + rejilla / 2; y < ym + alto; y += rejilla / 2) { c.strokeStyle = rgba(CREMA, .045); linea(c, x0, y, x1, y); }
  c.strokeStyle = rgba(CREMA, .14); linea(c, x0, ym, x1, ym);
  c.restore();
  c.strokeStyle = rgba(CREMA, .2); c.lineWidth = 2; c.strokeRect(x0, ym - alto, x1 - x0, alto * 2);
  c.restore();
}
function traza(c: Ctx, x0: number, x1: number, ym: number, v: number, f: (dt: number) => number, alfa: number, color = BRASA, grosor = 5) {
  if (alfa <= .01) return;
  c.save(); c.globalAlpha *= alfa; c.strokeStyle = color; c.lineWidth = grosor; c.lineJoin = "round"; c.lineCap = "round";
  c.beginPath();
  for (let x = x1; x >= x0; x -= 3) { const y = ym + f((x1 - x) / v); x === x1 ? c.moveTo(x, y) : c.lineTo(x, y); }
  c.stroke();
  luz(c, x1, ym + f(0), 34, "#FFD9B0", .45);
  c.fillStyle = "#FFE9D2"; c.beginPath(); c.arc(x1, ym + f(0), 6, 0, TAU); c.fill();
  c.restore();
}

/** Resorte de acero visto de lado: una hélice, la mitad de atrás oscura y la de adelante clara. */
function resorte(c: Ctx, x: number, y0: number, y1: number, vueltas: number, R: number, alfa: number, g = 6) {
  if (alfa <= .01) return;
  c.save(); c.globalAlpha *= alfa; c.lineCap = "round";
  const N = Math.round(vueltas * 28);
  const P = (i: number) => { const s = i / N, a = s * vueltas * TAU; return { x: x + Math.sin(a) * R, y: lerp(y0, y1, s) + Math.cos(a) * R * .16, fr: Math.cos(a) > 0 }; };
  for (const frente of [false, true]) {
    c.strokeStyle = frente ? "#B8B2A9" : "#4E4A45"; c.lineWidth = frente ? g : g * .8; c.beginPath();
    for (let i = 0; i < N; i++) { const a = P(i), b = P(i + 1); if (a.fr === frente) { c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); } }
    c.stroke();
    if (frente) {
      c.strokeStyle = "rgba(255,252,245,0.55)"; c.lineWidth = g * .3; c.beginPath();
      for (let i = 0; i < N; i++) { const a = P(i), b = P(i + 1); if (a.fr) { c.moveTo(a.x - g * .2, a.y - g * .25); c.lineTo(b.x - g * .2, b.y - g * .25); } }
      c.stroke();
    }
  }
  c.restore();
}
/** Pesa de latón (cilindro) con su gancho; (x, y) es el centro. */
function pesa(c: Ctx, x: number, y: number, w: number, h: number, alfa: number) {
  if (alfa <= .01) return;
  c.save(); c.globalAlpha *= alfa;
  c.strokeStyle = "#9A948B"; c.lineWidth = Math.max(2, w * .05); c.beginPath(); c.arc(x, y - h / 2 - w * .1, w * .1, 0, TAU); c.stroke();
  const g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
  g.addColorStop(0, "#5B4421"); g.addColorStop(.28, "#E1C27A"); g.addColorStop(.55, "#A9813E"); g.addColorStop(1, "#3E2D14");
  c.fillStyle = g; c.fillRect(x - w / 2, y - h / 2, w, h);
  c.fillStyle = "#C9A862"; c.beginPath(); c.ellipse(x, y - h / 2, w / 2, w * .13, 0, 0, TAU); c.fill();
  c.fillStyle = "rgba(0,0,0,0.25)"; c.beginPath(); c.ellipse(x, y + h / 2, w / 2, w * .13, 0, 0, Math.PI); c.fill();
  c.strokeStyle = "rgba(255,245,220,0.25)"; c.lineWidth = 1.5; for (const f of [.3, .7]) linea(c, x - w / 2, y - h / 2 + h * f, x + w / 2, y - h / 2 + h * f);
  c.restore();
}
/** Viga de la que cuelga algo: acero oscuro con un brillo arriba. */
function viga(c: Ctx, x0: number, x1: number, y: number, alto: number, alfa: number) {
  if (alfa <= .01) return;
  c.save(); c.globalAlpha *= alfa;
  const g = c.createLinearGradient(0, y - alto / 2, 0, y + alto / 2); g.addColorStop(0, "#6E6861"); g.addColorStop(.4, "#3A3632"); g.addColorStop(1, "#191715");
  c.fillStyle = g; redondo(c, x0, y - alto / 2, x1 - x0, alto, 4); c.fill(); c.restore();
}
/** Medidor de aguja: v en [−1, 1]. */
function medidor(c: Ctx, x: number, y: number, r: number, v: number, color: string, alfa: number) {
  if (alfa <= .01) return;
  c.save(); c.globalAlpha *= alfa;
  luz(c, x, y + r * .2, r * 1.6, "#000000", .45);
  const bg = c.createLinearGradient(x - r, y - r, x + r, y + r); bg.addColorStop(0, "#706963"); bg.addColorStop(.5, "#2A2724"); bg.addColorStop(1, "#0E0D0C");
  c.fillStyle = bg; c.beginPath(); c.arc(x, y, r * 1.08, 0, TAU); c.fill();
  c.fillStyle = "#121110"; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  for (let i = -6; i <= 6; i++) {
    const a = -Math.PI / 2 + i * .2;
    c.strokeStyle = rgba(CREMA, i === 0 ? .85 : .35); c.lineWidth = i % 3 === 0 ? 3 : 1.5;
    linea(c, x + Math.cos(a) * r * .74, y + Math.sin(a) * r * .74, x + Math.cos(a) * r * (i % 3 === 0 ? .9 : .84), y + Math.sin(a) * r * (i % 3 === 0 ? .9 : .84));
  }
  const a = -Math.PI / 2 + clamp(v, -1.1, 1.1) * 1.2;
  luz(c, x + Math.cos(a) * r * .6, y + Math.sin(a) * r * .6, r * .5, color, .25);
  c.strokeStyle = color; c.lineWidth = 6; c.lineCap = "round"; linea(c, x - Math.cos(a) * r * .14, y - Math.sin(a) * r * .14, x + Math.cos(a) * r * .82, y + Math.sin(a) * r * .82);
  const hg = c.createRadialGradient(x - 3, y - 3, 1, x, y, r * .1); hg.addColorStop(0, "#A8A29A"); hg.addColorStop(1, "#1B1A19");
  c.fillStyle = hg; c.beginPath(); c.arc(x, y, r * .1, 0, TAU); c.fill();
  c.fillStyle = "rgba(255,248,236,0.05)"; c.beginPath(); c.ellipse(x - r * .3, y - r * .4, r * .5, r * .25, -.5, 0, TAU); c.fill();
  c.restore();
}
/** Columpio visto de lado: marco en A, cadena y tabla. (px, py) es el eje. */
function columpio(c: Ctx, px: number, py: number, L: number, th: number, alfa: number) {
  if (alfa <= .01) return;
  c.save(); c.globalAlpha *= alfa; c.lineCap = "round";
  const pie = L * 1.18, ab = L * .5;
  c.strokeStyle = "#5A544D"; c.lineWidth = Math.max(4, L * .028);
  linea(c, px, py, px - ab, py + pie); linea(c, px, py, px + ab, py + pie);
  c.strokeStyle = "rgba(255,250,240,0.18)"; c.lineWidth = Math.max(1.5, L * .008); linea(c, px - 2, py, px - ab - 2, py + pie);
  luz(c, px, py + pie, L * .6, "#000000", .35);
  const sx = px + Math.sin(th) * L, sy = py + Math.cos(th) * L;
  c.strokeStyle = "#9C958B"; c.lineWidth = Math.max(2, L * .009); c.setLineDash([L * .022, L * .012]); linea(c, px, py, sx, sy); c.setLineDash([]);
  c.save(); c.translate(sx, sy); c.rotate(-th);
  const tw = L * .22, th2 = Math.max(5, L * .035);
  const g = c.createLinearGradient(0, -th2, 0, th2); g.addColorStop(0, "#9B7B55"); g.addColorStop(1, "#4D3A24");
  c.fillStyle = g; redondo(c, -tw / 2, 0, tw, th2, 3); c.fill();
  c.restore();
  c.fillStyle = "#77716A"; c.beginPath(); c.arc(px, py, Math.max(4, L * .02), 0, TAU); c.fill();
  c.restore();
}
/** Regla de plástico prensada en un bloque: el voladizo se dobla con la forma de una viga, ξ²(3 − ξ)/2. */
function regla(c: Ctx, x0: number, y0: number, largo: number, tip: number, env: number, alfa: number) {
  if (alfa <= .01) return;
  c.save(); c.globalAlpha *= alfa;
  const forma = (s: number) => s * s * (3 - s) / 2;
  // El abanico borroso que deja la vibración rápida (lo que ve el ojo), entre los dos extremos.
  if (env > 2) {
    c.fillStyle = rgba(CREMA, .1); c.beginPath(); c.moveTo(x0, y0);
    for (let s = 0; s <= 1.001; s += .05) c.lineTo(x0 + s * largo, y0 - env * forma(s));
    for (let s = 1; s >= 0; s -= .05) c.lineTo(x0 + s * largo, y0 + env * forma(s));
    c.closePath(); c.fill();
  }
  c.strokeStyle = rgba("#E9E0C8", .85); c.lineWidth = 9; c.lineCap = "butt"; c.beginPath();
  for (let s = 0; s <= 1.001; s += .05) { const X = x0 + s * largo, Y = y0 + tip * forma(s); s === 0 ? c.moveTo(X, Y) : c.lineTo(X, Y); }
  c.stroke();
  c.strokeStyle = rgba("#2A2622", .6); c.lineWidth = 1.5;
  for (let s = .1; s < 1; s += .1) { const X = x0 + s * largo, Y = y0 + tip * forma(s); linea(c, X, Y - 4, X, Y + 1); }
  // Bloque de madera y prensa.
  const g = c.createLinearGradient(0, y0 - 40, 0, y0 + 70); g.addColorStop(0, "#7A5E40"); g.addColorStop(1, "#3B2C1D");
  c.fillStyle = g; c.fillRect(x0 - 70, y0 + 6, 80, 64);
  c.fillStyle = "#5E5952"; c.fillRect(x0 - 50, y0 - 26, 40, 30); c.fillStyle = "#8E877E"; c.fillRect(x0 - 40, y0 - 44, 20, 20);
  c.strokeStyle = rgba("#E9E0C8", .85); c.lineWidth = 9; linea(c, x0 - 66, y0, x0, y0);
  c.restore();
}

// ================= CÁMARA DE LA FILA =================
function camFila(t: number) {
  if (t < q.empieza + 1) {
    // Empieza encima de las medianas y se abre; la torre de 30 entra por la derecha ya por debajo de la fecha.
    const k1 = ease.inOutCubic(prog(t, .2, 6.2));
    let cx = lerp(512, 540, k1), cy = lerp(985, 1000, k1), s = lerp(2.05, 1, k1);
    const k2 = ease.inOutCubic(prog(t, q.resp - .2, q.ecdif + .8));
    cx = lerp(cx, 742, k2); cy = lerp(cy, 1010, k2); s = lerp(s, 1.55, k2) + Math.max(0, t - q.ecdif) * .035;
    return { cx, cy, s };
  }
  let cx = 540 + Math.sin(t * .31) * 10, cy = 1000, s = 1 + Math.sin(t * .23) * .008;
  const kA = ease.inOutCubic(prog(t, q.masAlto - .3, q.masAlto + .9)) * (1 - ease.inOutCubic(prog(t, q.lentoE, q.ahora + .1)));
  cx += kA * 60; cy -= kA * 50; s += kA * .05;
  // F: la cámara baja al suelo (el lago, el lodo) y vuelve a abrirse cuando empieza a temblar.
  const kF = ease.inOutCubic(prog(t, q.ahora - .1, q.buena + .3)) * (1 - ease.inOutCubic(prog(t, q.mecia + .2, q.dos + .4)));
  cx = lerp(cx, 470 + 170 * ease.inOutSine(prog(t, q.ahora, q.temblar + .4)), kF); cy = lerp(cy, 1255, kF); s = lerp(s, 1.55 + .1 * Math.sin((t - q.ahora) * .9), kF);
  const kG = ease.inOutCubic(prog(t, q.recib - .6, q.tiempoE + .3)) * (1 - ease.inOutCubic(prog(t, q.aeso - .5, q.reson)));
  cx = lerp(cx, 570, kG); cy = lerp(cy, 985, kG); s = lerp(s, 1.04, kG);   // con s 1.04 el «3» queda a 88 px del borde
  const kJ = ease.inOutCubic(prog(t, q.resonE + .2, q.desde + .6));
  cy = lerp(cy, 1045, kJ); s = lerp(s, .8, kJ);
  return { cx, cy, s };
}
const aCam = (c: Ctx, k: { cx: number; cy: number; s: number }) => { c.translate(540, 960); c.scale(k.s, k.s); c.translate(-k.cx, -k.cy); };

// ================= PREPARAR =================
function prepara(): Mundo {
  const r = azar(1985);
  const piedras = Array.from({ length: 220 }, () => ({ x: -60 + r() * 1960, f: .03 + r() * .94, r: .8 + r() * 2.2, a: .12 + r() * .25 }));
  const grietas = Array.from({ length: 40 }, () => ({ x: -880 + r() * 2700, y: SUP + 260 + r() * 120, l: 10 + r() * 40, a: (r() - .5) * 1.2 }));
  return { sim: simula(), piedras, grietas };
}

// ================= EL CUADRO =================
function dibuja(c: Ctx, t: number, m: Mundo) {
  const rs = respira(t, 1.7);
  fondo(c, t, { gx: rs.x * 3 - t * 11, gy: rs.y * 3 + t * 7, lampara: 1 });
  c.save();
  c.translate(540, 960); c.rotate(rs.r); c.scale(rs.s, rs.s); c.translate(-540 + rs.x, -960 + rs.y);

  // Ventanas de cada escena.
  const aFilaA = 1 - smooth(prog(t, q.empieza - .3, q.empieza + .35));               // arranque + «ecuación diferencial»
  const aFilaB = ventana(t, q.edif2 - .4, q.desde + 99, .4, .3) * (1 - smooth(prog(t, q.fResorte - .8, q.fResorte - .1)));
  const aRes = ventana(t, q.empieza + .2, q.reglaP - .9, .4, .35);                       // el resorte grande
  const aFilas = ventana(t, q.reglaP - .45, q.edif2 + .45, .3, .3);                      // las cuatro filas
  // Grúa de las filas a la fila de maquetas: las filas salen por arriba y las maquetas suben desde abajo, a 1150 px de distancia.
  const kGrua = ease.inOutCubic(prog(t, q.edif2 - .7, q.edif2 + .7)), GRUA = 1150;
  const aFin = smooth(prog(t, q.fResorte - .6, q.fResorte + .1));                      // el cierre
  // El columpio empujado entra de lado y luego se va.
  const kCol = ease.inOutCubic(prog(t, q.comoCol - .55, q.comoCol + .35)) * (1 - ease.inOutCubic(prog(t, q.aeso - .55, q.aeso + .25)));

  // ===== LA FILA DE MAQUETAS (arranque, alturas, lodo, resonancia, reglamento) =====
  const aFila = Math.max(aFilaA, aFilaB);
  if (aFila > .01 && kCol < .999) {
    const k = camFila(t);
    // Al llegar el resorte la cámara sube: la fila se hunde por abajo mientras el resorte baja del techo.
    const hunde = t < q.edif2 - .7 ? ease.inCubic(prog(t, q.empieza - .7, q.empieza + .35)) * GRUA : (1 - kGrua) * GRUA;
    c.save(); c.translate(-kCol * 1150, hunde); aCam(c, k);
    dibujaFila(c, t, m, aFila * (1 - smooth(prog(kCol, .12, .5))));   // al entrar el columpio, el lodo se apaga: no se enciman
    c.restore();
  }
  textosFila(c, t, aFila, kCol);

  // ===== EL RESORTE =====
  if (aRes > .01) dibujaResorte(c, t, aRes);

  // ===== LAS FILAS: todo lo que tiene algo de resorte =====
  if (aFilas > .01) dibujaFilas(c, t, aFilas, false, GRUA * kGrua);

  // ===== EL COLUMPIO EMPUJADO =====
  if (kCol > .001) {
    c.save(); c.translate((1 - kCol) * 1150, 0);
    dibujaColumpio(c, t, kCol);
    c.restore();
  }

  // ===== EL CIERRE =====
  if (aFin > .01) dibujaFilas(c, t, aFin, true);
  c.restore();

  vineta(c, 1);
  const fin = 1 - smooth(prog(t, DURACION - 1.3, DURACION - .1));
  cabecera(c, t, 13, DURACION, smooth(prog(t, .15, .7)) * fin);
  if (fin < 1) { c.fillStyle = `rgba(0,0,0,${(1 - fin) * .85})`; c.fillRect(0, 0, 1080, 1920); }
}

// ---------- la fila (en coordenadas del mundo) ----------
function dibujaFila(c: Ctx, t: number, m: Mundo, alfa: number) {
  // Antiguo lago: el lodo «se deshace» en agua y vuelve a asentarse.
  const baja = ease.inOutCubic(prog(t, q.buena + .1, q.lago + .3)), sube = ease.inOutCubic(prog(t, q.lodo - .7, q.temblar - .05));
  const nivel = 1 - baja + baja * sube, lago = baja * (1 - smooth(prog(t, q.temblar - .2, q.temblar + .2)));
  const fantasma = 1 - ventana(t, q.suelo + .2, q.dos - .1, .5, .6) * .97;               // las maquetas, en pausa mientras se ve el lago
  suelo(c, t, m, alfa, lago, nivel);
  // Sedimento que cae y se asienta.
  if (sube > .001 && sube < .999) {
    const r = azar(77);
    c.save(); c.globalAlpha *= alfa;
    for (let i = 0; i < 160; i++) {
      const x = -40 + r() * 1700, v = .5 + r() * .8, f = ((sube * v * 1.6 + r()) % 1);
      const y = SUP + f * (prof(x) * (1 - sube * .9));
      c.fillStyle = rgba("#B9A48E", .35 * Math.sin(Math.PI * sube)); c.beginPath(); c.arc(x, y, 1.6 + r() * 1.5, 0, TAU); c.fill();
    }
    c.restore();
  }
  registrador(c, t, alfa);
  // Lo que dice la voz, encima del suelo vacío (las maquetas están en pausa): lago, y luego lodo.
  rotulo(c, "un antiguo lago", 560, SUP - 46, 46, rgba(CREMA, .85), alfa * ventana(t, q.lago - .1, q.lodo - .7, .3, .3), { it: true });
  rotulo(c, "lodo", 560, SUP - 46, 52, rgba(CREMA, .85), alfa * ventana(t, q.lodo + .05, q.temblar - .1, .25, .3), { it: true });

  const g0 = xg(t);
  const soloQuince = smooth(prog(t, q.resp - .1, q.resp + .7)) * (1 - smooth(prog(t, q.edif2 - 1, q.edif2 - .5)));
  // Mientras la fila se va de lado (entra el columpio), los números de pisos se apagan antes de tocar el borde.
  const fueraCol = smooth(prog(t, q.comoCol - .95, q.comoCol - .55)) * (1 - smooth(prog(t, q.aeso + .25, q.aeso + .6)));
  const aEtq = ventana(t, q.edif2 + .6, q.desde + 99, .5, .3) * (1 - lago) * (1 - fueraCol);
  // La exposición larga: hasta dónde llegó cada azotea en los últimos 3 s (BRASA: lo que se acumula).
  const aAban = Math.max(ventana(t, .2, q.porque + 1.2, .5, .8) , ventana(t, q.temblar + 1.5, q.desde + .5, 1.5, 1.2)) * fantasma;
  const brilla = 1 + .9 * ventana(t, q.reson - .2, q.resonE + 1.2, .4, .8);
  for (let i = 0; i < PISOS.length; i++) {
    const a = alfa * fantasma * (i === 4 ? 1 : 1 - soloQuince);
    if (a <= .01) continue;
    const u = uAt(m.sim, i, t), x = XM[i] + g0, H = PISOS[i] * HP;
    if (aAban > .01) {
      // Dos siluetas fantasma en los extremos que alcanzó (como una foto de exposición larga) y el barrido de la azotea.
      const M = maxAt(m.sim, i, t);
      if (M > 3) {
        const w2 = ANCHO[i] / 2, fi = (e: number) => Math.sin(e * Math.PI / 2), fuerza = Math.min(1, M / 40);
        c.save(); c.globalAlpha *= a * aAban;
        c.fillStyle = rgba(BRASA, (.05 + .1 * fuerza) * brilla); c.beginPath(); c.moveTo(x - w2, SUP);
        for (let e = 0; e <= 1.001; e += .1) c.lineTo(x - w2 - M * fi(e), SUP - e * H);
        for (let e = 1; e >= -.001; e -= .1) c.lineTo(x + w2 + M * fi(e), SUP - e * H);
        c.closePath(); c.fill();
        c.strokeStyle = rgba(BRASA, (.25 + .5 * fuerza) * Math.min(1.4, brilla)); c.lineWidth = 2.5;
        for (const sg of [-1, 1]) {
          c.beginPath();
          for (let e = 0; e <= 1.001; e += .1) { const X = x - w2 + sg * M * fi(e); e === 0 ? c.moveTo(X, SUP - e * H) : c.lineTo(X, SUP - e * H); }
          for (let e = 1; e >= -.001; e -= .1) c.lineTo(x + w2 + sg * M * fi(e), SUP - e * H);
          c.stroke();
        }
        c.lineWidth = 4; c.strokeStyle = rgba(BRASA, (.4 + .5 * fuerza) * Math.min(1.4, brilla));
        c.beginPath(); c.moveTo(x - w2 - M, SUP - H - 8); c.lineTo(x + w2 + M, SUP - H - 8); c.stroke();
        c.restore();
      }
    }
    // El foco de la azotea se enciende en cada extremo del vaivén (solo mientras se habla de su ritmo).
    let foco = 0;
    const aFoco = ventana(t, q.mece + .2, q.ahora + .3, .3, .5);
    if (aFoco > .01) { const M = maxAt(m.sim, i, t, periodo(PISOS[i]) * 1.05); if (M > 1) foco = aFoco * clamp((u / M - .82) / .18) ** 2; }
    maqueta(c, x, SUP, PISOS[i], ANCHO[i], u, a, { foco });
    const ult = i === PISOS.length - 1;
    rotulo(c, ult ? "30 pisos" : String(PISOS[i]), ult ? 968 : XM[i], SUP - H - 40, 40, rgba(CREMA, .8), a * aEtq, { mono: true, alin: ult ? "right" : "center" });
  }

  // Los empujones del suelo: en resonancia entran en fase con el vaivén (dirección de x_g, porque −x_g″ ∝ x_g).
  const aEmp = ventana(t, q.cadaEmp - .2, q.comoCol, .3, .4);
  if (aEmp > .01) {
    const s = g0 / AG;
    for (let i = 0; i < PISOS.length; i++) {
      const x = XM[i] + g0, L = 46 * s;
      if (Math.abs(L) < 4) continue;
      c.save(); c.globalAlpha *= alfa * aEmp * Math.min(1, Math.abs(s) * 1.3);
      flecha(c, x - L * .3, SUP + 34, x + L * .7, SUP + 34, AGUA, 6, 20); c.restore();
    }
  }
  // «de ocho a quince pisos»: el corchete sobre las que se mecen de verdad (ya en el arranque: «medianos»).
  const aCor = Math.max(ventana(t, q.medianos - .1, q.porque - .3, .3, .4), ventana(t, q.ocho - .1, q.comoCol - .3, .3, .4));
  if (aCor > .01) {
    const x0 = XM[2] - ANCHO[2] / 2 - 10, x1 = XM[4] + ANCHO[4] / 2 + 10, y = 770;
    corchete(c, x0, x1, y, 22, rgba(CREMA, .8), alfa * aCor, 4);
  }
  // Pasando el sismo: la regla nueva toma en cuenta el ritmo del suelo (la tira se levanta y se vuelve renglón de reglamento).
}

/** El sismógrafo de la maqueta: tira de papel bajo el plinto, la pluma escribe el vaivén del lodo. */
function registrador(c: Ctx, t: number, alfa: number) {
  const a = alfa * Math.max(ventana(t, 4.5, q.porque + 2, .8, .8), ventana(t, q.ahora + .5, q.fResorte - .6, .6, .5));
  if (a <= .01) return;
  const x0 = 110, x1 = 950, ym = 1538, alto = 44, v = 100;
  papel(c, t, x0, x1, ym, alto, v, a, 50);
  traza(c, x0, x1, ym, v, (dt) => xg(t - dt) * 1.8, a, BRASA, 4);
  c.save(); c.globalAlpha *= a; c.strokeStyle = "#6E6861"; c.lineWidth = 4; linea(c, x1, PLINTO, x1, ym + xg(t) * 1.8 - 4); c.restore();
  // «unos dos segundos»: un corchete entre dos crestas de la traza (crestas de sin(2πt/2): t = 0.5 + 2n).
  const aD = ventana(t, q.dos - .1, q.recib, .25, .5);
  if (aD > .01) {
    const nC = Math.floor((q.dos - .5 - .4) / TG), tc1 = .5 + nC * TG, tc0 = tc1 - TG;
    const xa = x1 - (t - tc0) * v, xb = x1 - (t - tc1) * v;
    if (xa > x0 + 10) {
      corchete(c, xa, xb, ym - alto + 2, 12, rgba(CREMA, .85), a * aD, 3);
      rotulo(c, `${TG.toFixed(0)} s`, (xa + xb) / 2, ym - alto - 14, 40, CREMA, a * aD, { mono: true });
    }
  }
}

// ---------- textos de la fila (en pantalla) ----------
function textosFila(c: Ctx, t: number, aFila: number, kCol: number) {
  const vis = aFila * (1 - kCol);
  // La fecha se escribe con la voz.
  const aF = ventana(t, -1, q.porque - .6, .3, .25), salF = smooth(prog(t, q.porque - .6, q.porque - .35)) * -18;
  if (aF > .01) {
    const S = "19 · SEPTIEMBRE · 1985";
    const n = t < q.dieci ? 0 : t < q.sept ? Math.round(2 * clamp((t - q.dieci) / .25)) : t < q.mil ? 2 + Math.round(13 * clamp((t - q.sept) / .45)) : 15 + Math.round(7 * clamp((t - q.mil) / (q.cinco - q.mil)));
    c.save(); c.globalAlpha = aF; c.translate(0, salF); c.font = mono(56); c.textBaseline = "alphabetic"; c.textAlign = "left";
    // @ts-ignore letterSpacing existe en Chrome
    c.letterSpacing = "3px";
    const W = c.measureText(S).width, x0 = 540 - W / 2;
    c.fillStyle = CREMA; c.fillText(S.slice(0, n), x0, 330);
    if (n < S.length && Math.floor(t * 3) % 2 === 0) { const w = c.measureText(S.slice(0, n)).width; c.fillStyle = rgba(BRASA, .9); c.fillRect(x0 + w + 4, 288, 26, 48); }
    c.restore();
    rotulo(c, "CIUDAD DE MÉXICO", 540, 405 + salF, 40, rgba(CREMA, .6), aF * smooth(prog(t, q.ciudad - .1, q.ciudad + .3)), { mono: true, esp: 6 });
  }
  // Rótulos del arranque: medianos, altos, bajitos (en coordenadas de pantalla con s = 1 al llegar aquí).
  const k = camFila(t), P = (x: number, y: number) => ({ x: 540 + (x - k.cx) * k.s, y: 960 + (y - k.cy) * k.s });
  const pM = P((XM[2] + XM[4]) / 2, 750), pA = P(XM[5], SUP - 30 * HP - 50), pB = P(XM[0] + 18, SUP - 6 * HP - 66);
  rotulo(c, "medianos", pM.x, pM.y, 64, CREMA, vis * ventana(t, q.medianos - .05, q.porque - .65, .25, .25), { it: true });
  rotulo(c, "altos", pA.x, pA.y, 60, rgba(CREMA, .85), vis * ventana(t, q.altos, q.porque - .65, .25, .25), { it: true });
  rotulo(c, "bajitos", pB.x, pB.y, 56, rgba(CREMA, .85), vis * ventana(t, q.bajitos, q.porque - .65, .25, .25), { it: true });
  // ¿Por qué?
  const aP = ventana(t, q.porque + .05, q.resp - .15, .25, .4), subeP = (1 - ease.outCubic(prog(t, q.porque - .2, q.porque + .3))) * 24;
  if (aP > .01) {
    const z = 1 + (t - q.porque) * .03;
    c.save(); c.translate(540, 380 + subeP); c.scale(z, z); rotulo(c, "¿Por qué?", 0, 0, 130, CREMA, vis * aP); c.restore();
  }
  frase(c, t, q.ecdif - .1, q.regla - .42, ["una ", { s: "ecuación diferencial", it: true }], 360, 96);
  frase(c, t, q.regla + .02, q.empieza - .85, ["una regla que dice ", { s: "cómo cambia", color: AGUA }, " algo"], 360, 74);
  // B: la flecha del cambio en la azotea de la de 15 pisos.
  const aV = ventana(t, q.regla + .1, q.empieza - .5, .3, .4) * vis;
  if (aV > .01) {
    // Derivada numérica de lo que hace la azotea (la simulación), para que la flecha diga la verdad.
    const mm = MUNDO.m; if (mm) {
      const h = .01, v = (uAt(mm.sim, 4, t + h) - uAt(mm.sim, 4, t - h)) / (2 * h), g0 = xg(t);
      const yR = SUP - 15 * HP - 40, xR = XM[4] + g0 + uAt(mm.sim, 4, t);
      const p0 = P(xR, yR), L = v * .9 * k.s;
      c.save(); c.globalAlpha = aV * Math.min(1, Math.abs(L) / 30); if (Math.abs(L) > 6) flecha(c, p0.x, p0.y, p0.x + L, p0.y, AGUA, 7, 24); c.restore();
    }
  }
  // E: «entre más alto, más lento».
  frase(c, t, q.masAlto - .1, q.ahora - .3, ["entre más alto, ", { s: "más lento", it: true, color: CREMA }], 360, 78);
  // F/G: «8 a 15 pisos» sobre el corchete.
  const pC = P((XM[2] + XM[4]) / 2, 750);
  rotulo(c, "8 a 15 pisos", pC.x, pC.y, 60, CREMA, (1 - kCol) * ventana(t, q.ocho, q.comoCol - .3, .25, .4));
  // I: resonancia.
  const aR = ventana(t, q.reson - .1, q.desde - .8, .25, .5) * (1 - kCol);
  if (aR > .01) {
    const z = 1 + Math.max(0, t - q.reson) * .025;
    luz(c, 540, 360, 380, BRASA, .16 * aR);
    c.save(); c.translate(540, 400); c.scale(z, z); rotulo(c, "resonancia", 0, 0, 150, BRASA, aR * (1 - ease.outCubic(prog(t, q.reson - .1, q.reson + .5)) * .0), { it: true }); c.restore();
  }
  // J: el reglamento.
  reglamento(c, t);
}

// ---------- J: la tira del sismo se vuelve reglamento ----------
function reglamento(c: Ctx, t: number) {
  const a = ventana(t, q.desde + .5, q.fResorte - 1.15, .4, .45);
  if (a <= .01) return;
  const k = camFila(t), P = (x: number, y: number) => ({ x: 540 + (x - k.cx) * k.s, y: 960 + (y - k.cy) * k.s });
  const X0 = 96, X1 = 976, Y0 = 200, Y1 = 470;
  const entra = ease.outCubic(prog(t, q.desde + .1, q.desde + .9));
  c.save(); c.globalAlpha = a; c.translate(0, (1 - entra) * -40);
  c.fillStyle = "rgba(22,20,18,0.96)"; redondo(c, X0, Y0, X1 - X0, Y1 - Y0, 18); c.fill();
  c.strokeStyle = rgba(CREMA, .18); c.lineWidth = 2; redondo(c, X0, Y0, X1 - X0, Y1 - Y0, 18); c.stroke();
  rotulo(c, "Reglamento de Construcciones", X0 + 40, Y0 + 70, 52, CREMA, 1, { alin: "left" });
  rotulo(c, "1987 · ZONAS SÍSMICAS", X0 + 40, Y0 + 122, 40, rgba(CREMA, .6), 1, { mono: true, alin: "left", esp: 3 });
  // Tres zonas y el ritmo de su suelo: la del lago, el de 2 s que se acaba de medir.
  const filas: [string, number, number][] = [["lomas", 0, 0], ["transición", .9, .45], ["lago", TG, 1]];
  filas.forEach(([nom, per, amp], i) => {
    const y = Y0 + 178 + i * 0, x = X0 + 40 + i * 290;
    const ai = smooth(prog(t, q.reglam - .2 + i * .25, q.reglam + .2 + i * .25));
    rotulo(c, nom, x, y, 44, i === 2 ? BRASA : CREMA, ai, { it: true, alin: "left" });
    // Ondita del suelo de esa zona (el lago: la misma traza de 2 s).
    c.save(); c.globalAlpha *= ai; c.strokeStyle = i === 2 ? BRASA : rgba(CREMA, .7); c.lineWidth = 3.5; c.beginPath();
    for (let xx = 0; xx <= 220; xx += 4) {
      const tt = t - xx / 100, yy = y + 46 + (per > 0 ? -18 * amp * Math.sin(TAU * tt / per) : 0);
      xx === 0 ? c.moveTo(x + xx, yy) : c.lineTo(x + xx, yy);
    }
    c.stroke(); c.restore();
  });
  c.restore();
  // Una gota de la traza sube del registrador a la tarjeta: lo que se midió se volvió regla.
  const kV = ease.inOutCubic(prog(t, q.desde - .1, q.desde + 1.1));
  if (kV > .01 && kV < .99) {
    const p0 = P(700, 1538), x = lerp(p0.x, X0 + 620, kV), y = lerp(p0.y, Y0 + 220, kV);
    luz(c, x, y, 60, BRASA, .5 * Math.sin(Math.PI * kV));
  }
}

// ---------- C: el resorte, grande ----------
function dibujaResorte(c: Ctx, t: number, alfa: number) {
  const kD = ease.inOutCubic(prog(t, q.reglaP - 1.3, q.reglaP - .5));
  const xS = lerp(540, 790, ease.inOutCubic(prog(t, q.sol - .3, q.esta + .2)));
  // Llega bajando del techo; al frenar la viga, la pesa se queda rebotando con su propio periodo (y se apaga antes de jalarla).
  const tLl = q.empieza + .9, baja = (1 - ease.outCubic(prog(t, q.empieza - .45, tLl))) * -500;
  const rebote = t > tLl ? 26 * Math.exp(-(t - tLl) / 1.1) * Math.sin(W_S * (t - tLl)) * (1 - smooth(prog(t, q.jalas - .1, q.sueltas))) : 0;
  const yTop = 470, yEq = 870, x = xRes(t), my = yEq + x + rebote, mw = 120, mh = 150;
  c.save(); c.globalAlpha = alfa; c.translate(0, baja);
  // Al pasar a las filas, se encoge hacia la primera.
  c.translate(lerp(0, 380, kD), lerp(0, -330, kD)); const sc = lerp(1, .5, kD);
  c.translate(540, 870); c.scale(sc, sc); c.translate(-540, -870);
  // La tira de papel: la solución, que la pluma ya venía escribiendo.
  const aP = smooth(prog(t, q.sol - .2, q.sol + .5));
  const xPen = xS - mw / 2 - 70, v = 150;
  if (aP > .01) {
    papel(c, t, 70, xPen, yEq, 250, v, aP, 50);
    const ent = ease.outCubic(prog(t, q.sol - .2, q.esta + .6));
    c.save(); c.beginPath(); c.rect(xPen - (xPen - 70) * ent, 0, (xPen - 70) * ent + 20, 1920); c.clip();
    traza(c, 70, xPen, yEq, v, (dt) => xRes(t - dt), aP, BRASA, 5);
    c.restore();
    c.save(); c.globalAlpha *= aP; c.strokeStyle = "#8E877E"; c.lineWidth = 5; linea(c, xPen, my, xS - mw / 2, my); c.restore();
    // «con su propio ritmo»: el corchete de un periodo entre dos crestas (crestas en t_suelta + nT).
    const aB = ventana(t, q.propio - .2, q.todo - .2, .3, .4);
    if (aB > .01) {
      const n = Math.floor((q.propio - .2 - q.sueltas) / T_S), tc1 = q.sueltas + n * T_S, tc0 = tc1 - T_S;
      const xa = xPen - (t - tc0) * v, xb = xPen - (t - tc1) * v, aa = aB * smooth(prog(xa, 90, 150));
      corchete(c, xa, xb, yEq + A_S + 34, -14, rgba(CREMA, .85), aa, 4);
      rotulo(c, `${T_S.toFixed(1)} s`, (xa + xb) / 2, yEq + A_S + 86, 44, CREMA, aa, { mono: true });
    }
  }
  // La viga y el resorte con su pesa.
  viga(c, xS - 170, xS + 170, yTop - 14, 28, 1);
  c.fillStyle = "#3A3632"; c.fillRect(xS - 12, yTop - 2, 24, 16);
  resorte(c, xS, yTop + 12, my - mh / 2 - 22, 13, 40, 1, 7);
  pesa(c, xS, my, mw, mh, 1);
  // El hilo con el que lo jalas: tenso al jalar, se suelta.
  const aH = ventana(t, q.jalas - .3, q.sueltas + .05, .2, .25);
  if (aH > .01) { c.save(); c.globalAlpha *= aH; c.strokeStyle = rgba(CREMA, .7); c.lineWidth = 2.5; linea(c, xS, my + mh / 2, xS + (t > q.sueltas ? 30 : 0), 1190); c.restore(); }
  // El centro: donde el resorte no empuja.
  const aC = ventana(t, q.entre, q.sol + .2, .4, .4);
  if (aC > .01) {
    c.save(); c.globalAlpha *= aC; c.strokeStyle = rgba(CREMA, .45); c.lineWidth = 2.5; c.setLineDash([14, 12]); linea(c, 140, yEq, xS + 150, yEq); c.setLineDash([]); c.restore();
    rotulo(c, "centro", 150, yEq - 18, 44, rgba(CREMA, .75), aC * (1 - smooth(prog(t, q.sol - .75, q.sol - .3))), { mono: true, alin: "left" });
  }
  // El empujón del resorte: hacia el centro, tan largo como lejos esté (−k x).
  const aF = ventana(t, q.entre - .1, q.todo - .3, .3, .4);
  if (aF > .01 && Math.abs(x) > 6) { c.save(); c.globalAlpha *= aF; flecha(c, xS + mw / 2 + 40, my, xS + mw / 2 + 40, my - x * 1.05, AGUA, 9, 30); c.restore(); }
  c.restore();
  // Los tres medidores: empujón → velocidad → posición. Luego sus nombres se vuelven x″, x′, x.
  const aM = ventana(t, q.empujon - .1, q.ritmo1 + .3, .3, .5);
  if (aM > .01) {
    const Y = 1300, R = 96, xs = [210, 540, 870];
    const vals = [-x / A_S, vRes(t) / (A_S * W_S), x / A_S], col = [AGUA, AGUA, BRASA];
    const ini = [q.empujon, q.vel1, q.posicion - .1];
    const nombres = ["empujón", "velocidad", "posición"], simb = ["x″", "x′", "x"];
    const tSimb = [q.loque, q.como, q.habla + .1];
    xs.forEach((X, i) => {
      const ai = aM * smooth(prog(t, ini[i] - .15, ini[i] + .25));
      medidor(c, X, Y, R, vals[i], col[i], ai);
      const kSal = smooth(prog(t, tSimb[i] - .3, tSimb[i] - .03)), kS = smooth(prog(t, tSimb[i] + .03, tSimb[i] + .33));
      rotulo(c, nombres[i], X, Y + R + 74 - kSal * 14, 46, rgba(CREMA, .85), ai * (1 - kSal));
      rotulo(c, simb[i], X, Y + R + 88 + (1 - kS) * 16, 88, col[i], ai * kS, { it: true });
    });
    // «cambia»: flechas AGUA entre medidores.
    for (let i = 0; i < 2; i++) {
      const ai = aM * smooth(prog(t, (i === 0 ? q.vel1 : q.vel2 + .3) - .1, (i === 0 ? q.vel1 : q.vel2 + .3) + .3));
      if (ai > .01) { c.save(); c.globalAlpha = ai; flecha(c, xs[i] + R + 18, Y, xs[i + 1] - R - 18, Y, AGUA, 6, 22); c.restore(); }
    }
  }
  frase(c, t, q.propio - .15, q.todo - .4, ["con su propio ", { s: "ritmo", it: true }], 330, 84);
}

// ---------- D y el cierre: filas de osciladores, cada uno con su tira ----------
function dibujaFilas(c: Ctx, t: number, alfa: number, cierre: boolean, sube = 0) {
  const Y = cierre ? [380, 700, 1020] : [390, 710, 1030, 1350];
  const nombres = cierre ? ["resorte", "columpio", "edificio"] : ["resorte", "regla de plástico", "columpio", "edificio"];
  const tipos = cierre ? ["r", "c", "e"] : ["r", "g", "c", "e"];
  const llegan = cierre ? [q.fResorte - .3, q.fColumpio - .1, q.fEdificio - .1] : [q.reglaP - .45, q.reglaP - .05, q.columpio1 - .1, q.edif1 - .1];
  const x0 = 90, x1 = 600, v = 113, xo = 805;
  // Al final las tres tiras se normalizan: cada una corre a la velocidad de su propio ritmo y quedan idénticas.
  const kN = cierre ? ease.inOutCubic(prog(t, q.misma - .2, q.misma + 1.4)) : 0, tB = q.misma - .2;
  const per: Record<string, number> = { r: T_S, g: T_R, c: T_C, e: T_E };
  // En el cierre cada traza es amp·cos(fase): resorte cos(ω(t − t_s)); columpio −cos(ωt) = cos(ωt + π); edificio −sin(ωt) = cos(ωt + π/2).
  const fase0: Record<string, number> = { r: -W_S * q.sueltas, g: 0, c: Math.PI, e: Math.PI / 2 };
  const valor = (tp: string, tt: number) => tp === "r" ? xRes(tt) / A_S : tp === "g" ? tipRegla(tt) / 52 : tp === "c" ? Math.sin(thLibre(tt)) / Math.sin(.27) : (cierre ? Math.sin(W_E * tt) : uFila(tt) / 18);
  tipos.forEach((tp, i) => {
    // Al subir con la grúa, cada fila se apaga antes de llegar a la cabecera (su borde de arriba es y − 140).
    const y = Y[i] - sube, a = alfa * smooth(prog(t, llegan[i] - .2, llegan[i] + .35)) * smooth(prog(y - 140, 170, 330));
    if (a <= .01) return;
    const ent = (1 - ease.outCubic(prog(t, llegan[i] - .2, llegan[i] + .6))) * 60;
    c.save(); c.globalAlpha = a; c.translate(0, ent);
    rotulo(c, nombres[i], x0, y - 96, 48, rgba(CREMA, .8), 1, { alin: "left", it: true });
    papel(c, t, x0, x1, y, 70, v, 1, 34);
    const amp = 52;
    if (kN < .001) traza(c, x0, x1, y, v, (dt) => (tp === "r" ? 1 : -1) * valor(tp, t - dt) * amp, 1, BRASA, 4);
    else {
      // Fase sin envolver y relativa al instante tB en que empieza la normalización: el cambio es suave, sin brincos.
      // Al terminar, las tres corren a la velocidad de su propio ritmo (una cresta cada Sx px) y en la misma fase.
      const w = TAU / per[tp], Sx = 210, pr = (w * tB + fase0[tp]) % TAU, pc = (W_S * tB + fase0.r) % TAU;
      const fReal = (d: number) => w * (t - tB) + pr - w * d / v;
      const fComun = (d: number) => W_S * (t - tB) + pc - TAU * d / Sx;
      c.save(); c.strokeStyle = BRASA; c.lineWidth = 4; c.lineJoin = "round"; c.beginPath();
      for (let xx = x1; xx >= x0; xx -= 3) {
        const d = x1 - xx, yy = y + Math.cos(lerp(fReal(d), fComun(d), kN)) * amp;
        xx === x1 ? c.moveTo(xx, yy) : c.lineTo(xx, yy);
      }
      c.stroke(); c.restore();
    }
    // El objeto, a la derecha, con su ritmo de verdad.
    if (tp === "r") {
      const xx = xRes(t) * .3;
      viga(c, xo - 70, xo + 70, y - 120, 16, 1);
      resorte(c, xo, y - 112, y - 26 + xx, 9, 18, 1, 4);
      pesa(c, xo, y + 6 + xx, 50, 62, 1);
    } else if (tp === "g") {
      const tip = tipRegla(t), env = Math.abs(52 * Math.exp(-Math.max(0, t - T_PLUCK()) / 1.5));
      regla(c, 692, y, 278, tip, t > T_PLUCK() ? env : 0, 1);
    } else if (tp === "c") {
      columpio(c, xo, y - 130, 190, thLibre(t), 1);
    } else {
      const u = cierre ? 18 * Math.sin(W_E * t) : uFila(t);
      c.save(); c.globalAlpha *= 1; c.fillStyle = "#2C2824"; c.fillRect(xo - 90, y + 122, 180, 14); c.restore();
      maqueta(c, xo, y + 122, 12, 70, u, 1, { hp: 17 });
    }
    c.restore();
  });
  if (cierre) {
    const R: Trazo[] = [{ s: "x″", color: AGUA }, { s: " = ", it: false }, { s: "−k", it: true }, { s: " x", color: BRASA }];
    renglon(c, t, q.todos - .05, q.mismaE + .1, R, 1360, 150, alfa);
  }
}

// ---------- H: el columpio que empujas en el momento exacto ----------
function dibujaColumpio(c: Ctx, t: number, alfa: number) {
  const px = 540, py = 540, L = 660, th = thEmpujado(t);
  c.save(); c.globalAlpha = alfa;
  // El piso del parque: tierra apisonada, con la huella que deja la tabla al pasar.
  const yp = py + L * 1.18, gp = c.createLinearGradient(0, yp, 0, yp + 260);
  gp.addColorStop(0, "#2E2822"); gp.addColorStop(1, "rgba(14,13,12,0)");
  c.fillStyle = gp; c.fillRect(-200, yp, 1480, 260);
  c.strokeStyle = rgba(CREMA, .18); c.lineWidth = 2; linea(c, -200, yp, 1280, yp);
  luz(c, px, py + L + 90, 240, "#000000", .3);
  // El arco que recorre la tabla, y las marcas de hasta dónde llegó cada vuelta (BRASA: se acumula).
  c.strokeStyle = rgba(CREMA, .14); c.lineWidth = 2; c.setLineDash([6, 10]); c.beginPath(); c.arc(px, py, L, Math.PI / 2 - .7, Math.PI / 2 + .7); c.stroke(); c.setLineDash([]);
  const t0 = PRIMER_EMPUJE();
  for (let k = 0; k < N_EMP; k++) {
    const tm = t0 + k * T_C + T_C / 4;                      // el extremo de esa vuelta
    if (t < tm) break;
    const A = DA * (k + 1), ang = Math.PI / 2 - A, nueva = clamp((t - tm) / .4);
    const r0 = L + 26, r1 = L + 70;
    c.strokeStyle = rgba(BRASA, .35 + .65 * (k === Math.min(N_EMP - 1, Math.floor((t - t0 - T_C / 4) / T_C)) ? 1 : .4)); c.lineWidth = 6; c.lineCap = "round";
    linea(c, px + Math.cos(ang) * r0, py + Math.sin(ang) * r0, px + Math.cos(ang) * lerp(r0, r1, ease.outCubic(nueva)), py + Math.sin(ang) * lerp(r0, r1, ease.outCubic(nueva)));
    if (nueva < 1) luz(c, px + Math.cos(ang) * r1, py + Math.sin(ang) * r1, 60, BRASA, .5 * (1 - nueva));
  }
  columpio(c, px, py, L, th, 1);
  // El empujón: AGUA, justo cuando la tabla pasa por abajo yendo hacia allá.
  for (let k = 0; k < N_EMP; k++) {
    const te = t0 + k * T_C, u = t - te;
    if (u < -.05 || u > .55) continue;
    const sx = px + Math.sin(th) * L, sy = py + Math.cos(th) * L, a = (1 - clamp(u / .55)) * smooth(prog(u, -.05, .05));
    c.save(); c.globalAlpha *= a; flecha(c, sx - 150 - u * 60, sy + 8, sx - 34, sy + 8, AGUA, 9, 30); c.restore();
  }
  c.restore();
  frase(c, t, q.vuelta + .05, q.aeso - .5, ["cada vuelta, ", { s: "más alto", it: true, color: CREMA }], 330, 84);
  frase(c, t, q.empujas - .1, q.vuelta - .45, ["en el momento ", { s: "exacto", it: true, color: AGUA }], 330, 84);
}

// La partitura y la flecha de B leen la simulación ya hecha.
const MUNDO: { m: Mundo | null } = { m: null };
function preparaYGuarda(): Mundo { const m = prepara(); MUNDO.m = m; return m; }

export const Pieza: React.FC = () => <Lienzo dibuja={dibuja} preparar={preparaYGuarda} fondo={FONDO} />;
