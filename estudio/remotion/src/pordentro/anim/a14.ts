// Clase 14 · Límites: el prompt pide, el código obliga. Un cliente pregunta en inglés el precio en dólares y el
// servicio del tipo de cambio está caído. El ciclo del agente se dibuja como una pista redonda alrededor de un
// despertador: la comanda sale de la máquina de escribir (el modelo), da la vuelta hasta una estación (una
// herramienta), recibe su sello y regresa; el contador del reloj cuenta las vueltas.
//   · Sin tope, el modelo insiste: la comanda gira cada vez más rápido y se llena de «Error»; el contador cuenta los
//     intentos al tipo de cambio hasta `txt.sinTope`, la máquina ya pide otra vez y le sellan «lo corté yo».
//   · Con tope de llamadas (código): una vuelta al catálogo y `txt.intentosTope` a la caja; el reloj suena, baja una
//     pluma que corta la pista y la comanda rebota.
//   · La caja (tipo_de_cambio) no inventa: sus números giran y se quedan en rayas; imprime un error que dice qué hacer,
//     y el modelo contesta en pesos sin poner una cifra en dólares.
// Abre y cierra en el teléfono. Los tiempos (`g.m`) y los textos (`g.txt`) los pone el montaje desde la voz y la
// corrida grabada; los de aquí son de prueba.
//
// TRAMOS (entre uno y otro el video enseña capturas; la escena retoma sola en cualquier instante). Cada vuelta de la
// pista es una llamada al modelo; el contador del reloj cuenta solo los INTENTOS a la caja (tipo_de_cambio).
//   1 · [0 … t2]     msg (el WhatsApp), lleva (la comanda a la máquina), caido (opcional: la cámara va a la caja, que
//                    parpadea en rojo), vuelta al catálogo (pide1, lleva1, recibe1, vuelve1), primer intento a la caja
//                    (pide2, lleva2, recibe2 = el error, vuelve2) y, desde `rapido`, intentos cada vez más rápidos: el
//                    contador llega a `txt.sinTope` en fin1 - .3 (= tN); la máquina vuelve a pedir y en `corte` le
//                    sellan `txt.corte`.
//   2 · [t2 … fin2]  comanda nueva; al reloj le amarran su tope (tope0); entre `vueltas` y `tope`, una vuelta al
//                    catálogo y `txt.intentosTope` a la caja (P = (tope - vueltas) / (intentosTope + 1)); en `tope` suena
//                    y baja la pluma; en `choca` la comanda intenta salir, rebota y le sellan el tope.
//   3 · [t3 … fin]   comanda nueva; pide3, vuelta a la caja (lleva3); en `recibo` sus números giran, se quedan en
//                    rayas e imprime el error bueno (hasta `ticketFin`, opcional); vuelve3; el modelo contesta (contesta,
//                    a `g.cps_resp` letras por segundo); el núcleo con sus nombres (nucleo, y los demás desde
//                    `alrededor`, opcional); la respuesta sale al teléfono (sale).
//
// Marcas opcionales: puntos (desde cuándo el cliente ve «escribiendo…»), caido, corte, ticketFin, alrededor.
// SONIDOS (como función de las marcas; len() = caracteres del texto; lp(x) = len(x)/26):
//   burbujas: [m.msg, m.sale + 1.2]
//   vuelos:   [m.lleva, m.lleva1, m.vuelve1, m.lleva2, m.vuelve2, m.rapido, sale y vuelve de cada vuelta del tramo 2,
//              m.choca, m.lleva3, m.vuelve3, m.sale]
//   maquina:  [[m.pide1, +lp(pideC)], [m.pide2, +lp(pideX)], [tDe(q_k), +.2] para k = 2..N, [tN + .25, +lp(pideX)],
//              [p0_k, p0_k + .2P] del tramo 2, [m.pide3, +lp(pideX)], [m.contesta, +len(respuesta)/cps_resp]]
//   sellos:   [m.recibe1, m.recibe2, m.corte, sello_k del tramo 2, m.tope (el timbre, 1.3 s), m.choca + .55 (el choque),
//              m.choca + 1.3, m.vuelve3 - .5]
//   fichas:   el contador: m.lleva2, tDe(q_k) para k = 2..N, m.tope0, sale_k (k >= 1) del tramo 2; m.recibo (la caja)
//   con N = txt.sinTope, D = m.fin1 - .3 - m.rapido, tN = m.rapido + D, q_k = (k - 2) / (N - 1) y
//   tDe(q) = m.rapido + D * (-.3 + sqrt(.09 + 2.8 q)) / 1.4;  tramo 2: p0_k = m.vueltas + k P, sale_k = p0_k + .22 P,
//   sello_k = p0_k + .5 P, vuelve_k = p0_k + .65 P (k = 0 es el catálogo)
//   tarjetas: los cuatro nombres del núcleo
import { clamp, ease, lerp, prog, smooth } from "../../kit";
import {
  aparece, bordes, COL, comanda, Ctx, dibujaCatalogo, envuelve, escritoHasta, estacion, fm, fs, Linea, maquina, mostrador, Msg, rr,
  sombra, telefono, vaiven,
} from "./mostrador";

export const DUR0 = 53;
const M0 = {
  msg: .3, puntos: 2.3, lleva: 3.2, caido: -1, pide1: 4.4, lleva1: 5.0, recibe1: 6.1, vuelve1: 7.0, pide2: 8.2, lleva2: 9.1, recibe2: 10.3, vuelve2: 11.0,
  rapido: 12.1, fin1: 17.5, corte: 18.8,
  t2: 20, tope0: 20.8, vueltas: 22.2, tope: 27.4, choca: 28.0, fin2: 31,
  t3: 31, pide3: 31.6, lleva3: 32.5, recibo: 33.6, ticketFin: 37.2, vuelve3: 37.6, contesta: 38.8, nucleo: 46, alrededor: 47.4, sale: 50, fin: 53,
};
// Los textos son los de la corrida grabada (29-nov-2026); el montaje los vuelve a poner leyendo el cast.
const TXT0 = {
  pregunta: "Hi! How much is a chocolate cake for 20 people, in dollars?",
  pideC: "pide → catalogo", selloC: "mediano (20) $720",
  pideX: "pide → tipo_de_cambio", error: "Error: inténtalo otra vez",
  sinTope: "15", corte: "15 intentos: lo corté yo", tope: "4 llamadas", intentosTope: "3", selloTope: "TOPE: 4 LLAMADAS",
  errorBueno: "Error: el servicio del tipo de cambio no respondió. No inventes la cifra: da el precio en pesos y di que ahorita no tienes el tipo de cambio.",
  sello3: "Error: da el precio en pesos",
  respuesta: "Hello! The chocolate cake for 20 people costs 720 Mexican pesos. At the moment I do not have the exchange rate available to give you the exact amount in dollars. Let me know if you would like more details.",
  hora: "11:05", hora2: "11:06",
};

// ------------------------------------------------------------------ dónde está cada cosa (mundo = pantalla con z = 1)
const PI = Math.PI;
const C: [number, number] = [540, 760], R = 280;                 // el reloj en el centro y la pista a su alrededor
const ABAJO = PI / 2, ANG_CAT = 4 * PI / 3, ANG_CAJA = 5 * PI / 3; // 6, 11 y 1 en punto (sentido del reloj)
const ANG_PLUMA = PI * 11 / 12, ANG_CHOCA = PI * .8;             // la pluma corta la pista a las 8 y pico
const CAT: [number, number] = [170, 500], CAJA: [number, number] = [910, 500], S_EST = .75;
const MAQ: [number, number] = [540, 1400], PLATINA = 1232;       // por donde sale el papel de la máquina
const W = 480, H = 420, VENT = 420;                              // la comanda y lo que se ve de ella

type Pose = { x: number; y: number; s: number; rot: number; a: number };
const mezcla = (a: Pose, b: Pose, k: number): Pose => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), s: lerp(a.s, b.s, k), rot: lerp(a.rot, b.rot, k), a: lerp(a.a, b.a, k) });
const enPista = (th: number): Pose => ({ x: C[0] + R * Math.cos(th), y: C[1] + R * Math.sin(th), s: .5, rot: .05 * Math.sin(th * 3), a: 1 });
const vuela = (a: Pose, b: Pose, u: number, alto = -160): Pose => {
  const k = ease.inOutCubic(clamp(u));
  const q = 1 - k, x = q * q * q * a.x + 3 * q * q * k * a.x + 3 * q * k * k * b.x + k * k * k * b.x;
  const y = q * q * q * a.y + 3 * q * q * k * (a.y + alto) + 3 * q * k * k * (b.y + alto) + k * k * k * b.y;
  return { x, y, s: lerp(a.s, b.s, k), rot: lerp(a.rot, b.rot, k) + .12 * Math.sin(k * PI), a: lerp(a.a, b.a, k) };
};

/** Una vuelta: sale de la máquina, va por la pista hasta su estación, espera el sello y regresa. */
type Vuelta = { sale: number; llega: number; vuelve: number; entra: number; ang: number };
function enVuelta(t: number, v: Vuelta): { th: number; fuera: number } | null {
  if (t < v.sale || t >= v.entra) return null;
  let th: number;
  if (t < v.llega) th = lerp(ABAJO, v.ang, ease.inOutCubic(prog(t, v.sale, v.llega)));
  else if (t < v.vuelve) th = v.ang + .02 * Math.sin((t - v.llega) * 9) * Math.exp(-(t - v.llega) * 3);
  else th = lerp(v.ang, ABAJO + 2 * PI, ease.inOutCubic(prog(t, v.vuelve, v.entra)));
  const fuera = smooth(prog(t, v.sale, v.sale + .3)) * (1 - smooth(prog(t, v.entra - .3, v.entra)));
  return { th, fuera };
}

/** El largo de la comanda: si ya no cabe en la ventana, se ve solo lo último (el papel sigue arriba, doblado). */
function mide(c: Ctx, t: number, L: Linea[]) {
  const escrito = escritoHasta(c, t, L, W);
  const total = Math.max(H, escrito + 60), off = Math.max(0, total - VENT);
  return { escrito, total, off, hv: total - off };
}
type Medida = ReturnType<typeof mide>;
/** En el rodillo: lo último escrito queda justo encima de la platina. */
const poseMaq = (md: Medida): Pose => ({ x: MAQ[0], y: PLATINA - 18 - (md.escrito - md.off - md.hv / 2) * .8, s: .8, rot: 0, a: 1 });
function comandaV(c: Ctx, p: Pose, t: number, L: Linea[], md: Medida, num: string) {
  if (p.a <= .003) return;
  c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.scale(p.s, p.s); c.translate(-W / 2, -md.hv / 2);
  if (md.off > 0) { c.beginPath(); c.rect(-90, 0, W + 180, md.hv + 140); c.clip(); }
  comanda(c, 0, -md.off, 0, 1, t, L, { w: W, h: md.total, alfa: p.a, num });
  if (md.off > 0) {
    c.globalAlpha = p.a;
    const g = c.createLinearGradient(0, 0, 0, 60); g.addColorStop(0, "rgba(40,32,20,0.5)"); g.addColorStop(1, "rgba(40,32,20,0)");
    c.fillStyle = g; c.fillRect(0, 0, W, 60);
  }
  c.restore();
}

// ------------------------------------------------------------------ el despertador: cuenta las vueltas
function reloj(c: Ctx, t: number, o: { ang: number; n: number; flip: number; tope: number; topeTxt: string; suena: number; rojo: number; barra: number }) {
  const r = 118, tb = o.suena * Math.sin(t * 95);
  c.save(); c.translate(C[0] + 3 * tb, C[1]); c.rotate(.02 * tb);
  // patas
  c.fillStyle = "#5e4a2a";
  for (const s of [-1, 1]) { c.save(); c.translate(s * r * .6, r * .82); c.rotate(s * .5); rr(c, -9, 0, 18, 42, 6); c.fill(); c.restore(); }
  // campanas, martillo y ondas del timbre
  for (const s of [-1, 1]) {
    const br = r * .42;
    c.save(); c.translate(s * r * .62, -r * .96); c.rotate(s * .55 + .07 * o.suena * Math.sin(t * 120 + s));
    const g = c.createRadialGradient(-br * .3, -br * .5, 2, 0, -br * .2, br * 1.1);
    g.addColorStop(0, "#f6dfa4"); g.addColorStop(.45, "#c49a4a"); g.addColorStop(1, "#5e4520");
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, br, PI, 0); c.closePath(); c.fill();
    c.fillStyle = "#7c5e2c"; rr(c, -br - 4, -4, 2 * br + 8, 10, 4); c.fill();
    c.fillStyle = "#c49a4a"; c.beginPath(); c.arc(0, -br - 6, 7, 0, 6.2832); c.fill();
    c.restore();
  }
  c.save(); c.translate(0, -r * .95); c.rotate(o.suena * .55 * Math.sin(t * 60));
  c.strokeStyle = "#7c5e2c"; c.lineWidth = 6; c.beginPath(); c.moveTo(0, 16); c.lineTo(0, -34); c.stroke();
  c.fillStyle = "#c49a4a"; c.beginPath(); c.arc(0, -38, 9, 0, 6.2832); c.fill(); c.restore();
  if (o.suena > .01) for (const s of [-1, 1]) for (let k = 0; k < 3; k++) {
    const ph = (t * 2.6 + k / 3) % 1;
    c.strokeStyle = `rgba(255,214,170,${(o.suena * (1 - ph) * .85).toFixed(3)})`; c.lineWidth = 5;
    c.beginPath(); c.arc(s * r * .62, -r * .96, r * .52 + ph * 70, s < 0 ? PI * 1.08 : PI * 1.62, s < 0 ? PI * 1.38 : PI * 1.92); c.stroke();
  }
  // la pluma (va con el tope): una barra a rayas que sale del reloj y corta la pista
  if (o.tope > .003) {
    c.save(); c.globalAlpha *= o.tope; c.rotate(ANG_PLUMA);
    const L = 40 + 228 * ease.outBack(clamp(o.barra));
    sombra(c, r - 30, -16, L, 32, 8, .45, 0, 12, 4, 3);
    c.fillStyle = "#f1e9da"; rr(c, r - 30, -16, L, 32, 8); c.fill();
    c.save(); rr(c, r - 30, -16, L, 32, 8); c.clip(); c.fillStyle = "#c8432a";
    for (let x = r - 60; x < r + L; x += 44) { c.beginPath(); c.moveTo(x, 16); c.lineTo(x + 22, -16); c.lineTo(x + 44, -16); c.lineTo(x + 22, 16); c.closePath(); c.fill(); }
    c.restore();
    c.fillStyle = "#7c5e2c"; rr(c, r - 36, -22, 30, 44, 6); c.fill();
    c.restore();
  }
  // cuerpo de latón y carátula
  sombra(c, -r, -r, 2 * r, 2 * r, r, .5, 0, 16, 6, 4);
  const g = c.createLinearGradient(-r, -r, r, r); g.addColorStop(0, "#ecc97f"); g.addColorStop(.5, "#a77d36"); g.addColorStop(1, "#56401d");
  c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, 6.2832); c.fill();
  const f = c.createRadialGradient(-r * .3, -r * .3, 4, 0, 0, r * .9); f.addColorStop(0, "#f8f2e4"); f.addColorStop(1, "#d6ccb4");
  c.fillStyle = f; c.beginPath(); c.arc(0, 0, r * .86, 0, 6.2832); c.fill();
  c.strokeStyle = "#3a3328";
  for (let i = 0; i < 12; i++) { const a = i * PI / 6; c.lineWidth = i % 3 ? 2 : 5; c.beginPath(); c.moveTo(Math.cos(a) * r * .7, Math.sin(a) * r * .7); c.lineTo(Math.cos(a) * r * .8, Math.sin(a) * r * .8); c.stroke(); }
  // contador de vueltas: los números ruedan hacia arriba
  const vx = -r * .44, vy = -r * .76, vw = r * .88, vh = r * .4;
  c.fillStyle = "#1b1a17"; rr(c, vx, vy, vw, vh, 8); c.fill();
  c.save(); rr(c, vx, vy, vw, vh, 8); c.clip();
  c.font = fm(40, true); c.textAlign = "center"; c.textBaseline = "middle";
  const k = ease.outCubic(o.flip), dos = (n: number) => String(Math.max(0, n)).padStart(2, "0");
  c.fillStyle = o.rojo > .5 ? "#ff8a6a" : "#f3ead6";
  c.fillText(dos(o.n), 0, vy + vh / 2 + 3 + vh * (1 - k));
  if (k < 1) c.fillText(dos(o.n - 1), 0, vy + vh / 2 + 3 - vh * k);
  const brillo = c.createLinearGradient(0, vy, 0, vy + vh); brillo.addColorStop(0, "rgba(0,0,0,0.55)"); brillo.addColorStop(.3, "rgba(0,0,0,0)"); brillo.addColorStop(.7, "rgba(0,0,0,0)"); brillo.addColorStop(1, "rgba(0,0,0,0.55)");
  c.fillStyle = brillo; c.fillRect(vx, vy, vw, vh);
  c.restore();
  c.fillStyle = "#3a3328"; c.font = fs(28, true); c.textAlign = "center"; c.textBaseline = "alphabetic"; c.fillText("intentos", 0, -r * .12);
  // la manecilla apunta hacia donde va la comanda
  c.save(); c.rotate(o.ang); c.lineCap = "round";
  c.strokeStyle = "rgba(0,0,0,0.3)"; c.lineWidth = 8; c.beginPath(); c.moveTo(-22, 5); c.lineTo(r * .74, 5); c.stroke();
  c.strokeStyle = "#7a2c1d"; c.lineWidth = 7; c.beginPath(); c.moveTo(-22, 0); c.lineTo(r * .74, 0); c.stroke();
  c.fillStyle = "#7a2c1d"; c.beginPath(); c.moveTo(r * .82, 0); c.lineTo(r * .66, -10); c.lineTo(r * .66, 10); c.closePath(); c.fill();
  c.restore();
  const hub = c.createRadialGradient(-4, -4, 1, 0, 0, 13); hub.addColorStop(0, "#f6dfa4"); hub.addColorStop(1, "#7c5e2c");
  c.fillStyle = hub; c.beginPath(); c.arc(0, 0, 13, 0, 6.2832); c.fill();
  // el tope: una etiqueta roja amarrada al reloj
  if (o.tope > .003) {
    const sw = 1 - o.tope;
    c.save(); c.globalAlpha *= o.tope; c.translate(r * .82, -r * .42); c.rotate(.28 + .5 * sw + .04 * Math.sin(t * 2.3));
    c.strokeStyle = "#c9b99a"; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 0); c.lineTo(34, 10); c.stroke();
    c.translate(34, 10);
    c.font = fm(28, true); const et = "tope: " + o.topeTxt, tw = c.measureText(et).width + 52;
    sombra(c, 0, -26, tw, 56, 10, .35, 4, 8, 4, 3);
    c.fillStyle = COL.ACENTO; c.beginPath(); c.moveTo(0, 2); c.lineTo(22, -26); c.lineTo(tw, -26); c.lineTo(tw, 30); c.lineTo(22, 30); c.closePath(); c.fill();
    c.fillStyle = "#f3d7c9"; c.beginPath(); c.arc(16, 2, 5, 0, 6.2832); c.fill();
    c.fillStyle = "#fff6ee"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(et, 22 + (tw - 22) / 2, 3);
    c.restore();
  }
  c.restore();
}

// ------------------------------------------------------------------ la caja registradora: la herramienta tipo_de_cambio
function dibujaCaja(pantalla: string, color: string) {
  return (c: Ctx) => {
    c.fillStyle = "#151a19"; rr(c, -150, 62, 300, 30, 6); c.fill();
    c.fillStyle = "#8f9a96"; rr(c, -24, 72, 48, 8, 4); c.fill();
    const g = c.createLinearGradient(0, -50, 0, 70); g.addColorStop(0, "#466058"); g.addColorStop(1, "#1d2a27");
    c.fillStyle = g; c.beginPath(); c.moveTo(-118, -48); c.lineTo(118, -48); c.lineTo(146, 66); c.lineTo(-146, 66); c.closePath(); c.fill();
    c.strokeStyle = "rgba(255,255,255,0.14)"; c.lineWidth = 2; c.stroke();
    for (let f = 0; f < 3; f++) for (let i = 0; i < 6; i++) {
      const x = -92 + i * 34 + f * 4 - 6, y = -26 + f * 28;
      c.fillStyle = "#0e1312"; c.beginPath(); c.arc(x, y + 3, 11, 0, 6.2832); c.fill();
      c.fillStyle = i === 5 && f === 2 ? "#d9a441" : "#e8e0cf"; c.beginPath(); c.arc(x, y, 10, 0, 6.2832); c.fill();
    }
    c.fillStyle = "#2b3532"; c.fillRect(-12, -66, 24, 20);
    c.fillStyle = "#0c0f0e"; rr(c, -100, -124, 200, 62, 10); c.fill();
    c.strokeStyle = "rgba(255,255,255,0.18)"; c.lineWidth = 2; rr(c, -100, -124, 200, 62, 10); c.stroke();
    const lg = c.createRadialGradient(0, -93, 4, 0, -93, 110); lg.addColorStop(0, color === "#ff6a4d" ? "rgba(255,90,60,0.25)" : "rgba(255,180,90,0.15)"); lg.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = lg; c.fillRect(-100, -124, 200, 62);
    c.fillStyle = color; c.font = fm(36, true); c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(pantalla, 0, -91, 184);
    c.fillStyle = "#0b0e0d"; rr(c, 60, -54, 70, 8, 3); c.fill();
  };
}

/** Un letrero corto con placa oscura (se lee aunque pase encima de algo). */
function placa(c: Ctx, t: number, txt: string, t0: number, t1: number, x = 56, y = 1330, color = COL.ACENTO) {
  const a = aparece(t, t0, .3) * (1 - smooth(prog(t, t1 - .3, t1))); if (a <= .003) return;
  c.save(); c.globalAlpha = a; c.font = fs(48, true); c.textAlign = "left"; c.textBaseline = "middle";
  const w = c.measureText(txt).width + 44, yy = y + (1 - a) * 10;
  c.fillStyle = "rgba(12,13,16,0.85)"; rr(c, x, yy - 36, w, 72, 16); c.fill();
  c.strokeStyle = color; c.lineWidth = 2; rr(c, x, yy - 36, w, 72, 16); c.stroke();
  c.fillStyle = color; c.fillText(txt, x + 22, yy + 2);
  c.restore();
}

// ------------------------------------------------------------------ la escena
export function a14(c: Ctx, t: number, g: any) {
  const m = { ...M0, ...(g.m ?? {}) }, X = { ...TXT0, ...(g.txt ?? {}) };
  const tramo = t < m.t2 ? 1 : t < m.t3 ? 2 : 3;
  const N = Math.max(2, parseInt(String(X.sinTope), 10) || 12);            // intentos sin tope
  const nI = Math.max(1, parseInt(String(X.intentosTope), 10) || 3);       // intentos con tope
  const lp = (s: string) => s.length / 26;

  // ---- las vueltas de cada tramo
  const v1: Vuelta = { sale: m.lleva1, llega: Math.min(m.lleva1 + 1, m.recibe1 - .05), vuelve: m.vuelve1, entra: m.vuelve1 + 1, ang: ANG_CAT };
  const v2: Vuelta = { sale: m.lleva2, llega: Math.min(m.lleva2 + 1, m.recibe2 - .05), vuelve: m.vuelve2, entra: m.vuelve2 + 1, ang: ANG_CAJA };
  const P = (m.tope - m.vueltas) / (nI + 1);
  const v2s = Array.from({ length: nI + 1 }, (_, k) => {
    const p0 = m.vueltas + k * P, sale = p0 + .22 * P, llega = sale + .25 * P;
    return { p0, sale, llega, sello: llega + .03 * P, vuelve: llega + .18 * P, entra: llega + .43 * P, ang: k === 0 ? ANG_CAT : ANG_CAJA };
  });
  const v3: Vuelta = { sale: m.lleva3, llega: m.lleva3 + 1, vuelve: m.vuelve3, entra: m.vuelve3 + 1, ang: ANG_CAJA };
  // sin tope: del segundo intento al N-ésimo, cada vez más rápido; en tN la comanda vuelve a la máquina
  const D = Math.max(1, m.fin1 - .3 - m.rapido), tN = m.rapido + D;
  const nRap = (tt: number) => { const u = prog(tt, m.rapido, tN); return 1 + (N - 1) * (.3 * u + .7 * u * u); };
  const tDe = (q: number) => m.rapido + D * (-.3 + Math.sqrt(.09 + 2.8 * clamp(q))) / 1.4;

  // ---- las líneas de la comanda de cada tramo
  const pre: Linea = { txt: X.pregunta, t: -9, tipo: "fija", color: COL.TINTA };
  const verde = "#2c6b55", rojo = "#b8412b";
  let L: Linea[], num: string;
  if (tramo === 1) {
    num = "Nº 0421";
    L = [pre, { txt: X.pideC, t: m.pide1, color: COL.ACENTO }, { txt: X.selloC, t: m.recibe1, tipo: "sello", color: verde },
      { txt: X.pideX, t: m.pide2, color: COL.ACENTO }, { txt: X.error, t: m.recibe2, tipo: "sello", color: rojo }];
    for (let k = 2; k <= N; k++) {
      L.push({ txt: X.pideX, t: tDe((k - 2) / (N - 1)), tipo: "fija", color: COL.ACENTO });
      L.push({ txt: X.error, t: tDe((k - 2 + .58) / (N - 1)), tipo: "sello", color: rojo });
    }
    L.push({ txt: X.pideX, t: tN + .25, color: COL.ACENTO });                // y seguía: ya pedía otra vez
    L.push({ txt: X.corte, t: m.corte, tipo: "sello", color: COL.ACENTO });
  } else if (tramo === 2) {
    num = "Nº 0422";
    L = [pre];
    v2s.forEach((v, k) => {
      L.push({ txt: k ? X.pideX : X.pideC, t: v.p0, tipo: "fija", color: COL.ACENTO });
      L.push({ txt: k ? X.error : X.selloC, t: v.sello, tipo: "sello", color: k ? rojo : verde });
    });
    L.push({ txt: X.selloTope, t: m.choca + 1.3, tipo: "sello", color: COL.ACENTO });
  } else {
    num = "Nº 0423";
    L = [pre, { txt: X.selloC, t: -9, tipo: "sello", color: verde }, { txt: X.pideX, t: m.pide3, color: COL.ACENTO },
      { txt: X.sello3, t: m.vuelve3 - .5, tipo: "sello", color: rojo }, { txt: X.respuesta, t: m.contesta, cps: g.cps_resp ?? 26 }];
  }

  // ---- dónde va la comanda, a qué apunta la manecilla y qué marca el contador
  let th = ABAJO, fuera = 0, nCont = 0, flip = 1, suena = 0, barra = 0, topeA = 0, rojoCont = 0;
  const flipDe = (t0: number) => smooth(prog(t, t0, t0 + .22));
  if (tramo === 1) {
    for (const v of [v1, v2]) { const e = enVuelta(t, v); if (e) { th = e.th; fuera = e.fuera; } }
    if (t >= m.lleva2) { nCont = 1; flip = flipDe(m.lleva2); }
    if (t >= m.rapido) {
      const n = nRap(t);
      th = ABAJO + 2 * PI * (n - 1);
      fuera = smooth(prog(t, m.rapido, m.rapido + .3)) * (1 - smooth(prog(t, tN - .25, tN + .1)));
      nCont = Math.min(N, 1 + Math.ceil(n - 1 - 1e-6)); flip = n >= N ? 1 : clamp((n - Math.floor(n)) * 5);
      rojoCont = t > m.rapido + D * .55 ? 1 : 0;
    }
  } else if (tramo === 2) {
    topeA = smooth(prog(t, m.tope0, m.tope0 + .5));
    v2s.forEach((v, k) => { const e = enVuelta(t, v); if (e) { th = e.th; fuera = e.fuera; } if (k && t >= v.sale) { nCont = k; flip = flipDe(v.sale); } });
    suena = smooth(prog(t, m.tope, m.tope + .1)) * (1 - smooth(prog(t, m.tope + 1.3, m.tope + 1.8)));
    if (t >= m.tope) { rojoCont = 1; barra = prog(t, m.tope + .35, m.tope + .85); }
    if (t >= m.choca && t < m.choca + 1.25) {                                // intenta salir y rebota en la pluma
      const ida = ease.inCubic(prog(t, m.choca + .25, m.choca + .55)), vuelta = ease.outCubic(prog(t, m.choca + .55, m.choca + .95));
      th = lerp(ABAJO, ANG_CHOCA, ida * (1 - vuelta));
      fuera = smooth(prog(t, m.choca, m.choca + .25)) * (1 - smooth(prog(t, m.choca + .95, m.choca + 1.25)));
    }
  } else {
    topeA = 1;
    const e = enVuelta(t, v3); if (e) { th = e.th; fuera = e.fuera; }
    nCont = t >= v3.sale ? 1 : 0; flip = flipDe(v3.sale);
  }

  // ---- cámara: se acerca a lo que importa y nunca se queda quieta
  const STOP_CAT = enPista(ANG_CAT), STOP_CAJA = enPista(ANG_CAJA);
  const CAM: [number, number, number, number, number][] = [                       // t, duración, z, x, y
    [0, 0, 1.62, 540, 600], [.12, 2.7, 1.1, 540, 790],                         // arranca cerca del mensaje y se aleja
    [m.lleva - .2, 1.2, 1, 540, 880],
    ...(m.caido > 0 ? [[m.caido - .1, .8, 1.6, CAJA[0] - 70, CAJA[1] + 60], [m.pide1 - 1, .7, 1, 540, 880]] as [number, number, number, number, number][] : []),
    [m.pide1 - .3, .8, 1.45, 540, 1090], [m.lleva1 + .4, .9, 1.2, 470, 720], [m.recibe1 - .5, .6, 2.2, STOP_CAT.x + 10, STOP_CAT.y + 40], [m.vuelve1 - .1, .9, 1.05, 540, 860],
    [m.pide2 - .3, .8, 1.45, 540, 1090], [m.lleva2 + .4, .9, 1.2, 610, 720], [m.recibe2 - .5, .6, 2.2, STOP_CAJA.x - 10, STOP_CAJA.y + 40], [m.vuelve2 - .1, .9, 1.05, 540, 860],
    [m.rapido + .6, 2, .98, 540, 860], [m.rapido + 3.2, 2.4, 1.3, 540, 780],
    [tN - .3, .7, 1.45, 540, 1090], [m.corte + .7, 2.2, 1.2, 540, 820], [m.corte + 3, 3, 1.55, 540, 730],
    [m.t2, .6, 1.05, 540, 880], [m.tope0 - .1, .7, 1.45, 640, 720], [m.vueltas - .2, .9, 1, 540, 860],
    [m.tope - .3, .6, 1.22, 560, 800], [m.choca + .95, .8, 1.45, 540, 1090],
    [m.t3, 0, 1.05, 540, 880], [m.pide3 - .3, .8, 1.45, 540, 1090], [m.lleva3 + .3, 1.1, 1.5, 845, 670], [m.vuelve3, 1, 1.05, 540, 860],
    [m.contesta - .3, .8, 1.45, 540, 1090], [m.nucleo - .2, 1.3, .96, 540, 860], [m.sale, 1.2, 1, 540, 880],
  ];
  let z = 1, cx = 540, cy = 880;
  for (const [t0, d, zz, xx, yy] of CAM) { const k = d ? smooth(prog(t, t0, t0 + d)) : t >= t0 ? 1 : 0; z = lerp(z, zz, k); cx = lerp(cx, xx, k); cy = lerp(cy, yy, k); }
  z *= 1 + .012 * vaiven(t, 7.3); cx += 8 * vaiven(t, 9.1, 1); cy += 10 * vaiven(t, 11.3, 2);

  // ---- la capa vive entre la etiqueta de arriba y el rótulo de abajo
  c.save();
  c.beginPath(); c.rect(0, 290, 1080, 1172); c.clip();
  mostrador(c, t, 1, 540, 860);
  c.setTransform(z, 0, 0, z, 540 - cx * z, 876 - cy * z);

  const mundo = aparece(t, m.lleva - .1, .7) * (1 - smooth(prog(t, m.sale + .2, m.sale + 1)));
  // ---- la pista: el ciclo. Con la pluma abajo, el tramo que sigue se apaga
  c.save(); c.globalAlpha = mundo;
  c.lineWidth = 34; c.strokeStyle = "rgba(255,230,200,0.035)"; c.beginPath(); c.arc(C[0], C[1], R, 0, 6.2832); c.stroke();
  c.lineWidth = 4; c.setLineDash([2, 16]); c.lineCap = "round"; c.lineDashOffset = -t * (tramo === 1 && t > m.rapido && t < tN ? 150 : 36);
  const cortada = barra > .6;
  if (cortada) { c.strokeStyle = "rgba(139,142,151,0.4)"; c.beginPath(); c.arc(C[0], C[1], R, ANG_PLUMA + .05, ABAJO + 2 * PI); c.stroke(); }
  c.strokeStyle = COL.ACENTO; c.beginPath(); c.arc(C[0], C[1], R, ABAJO, cortada ? ANG_PLUMA - .06 : ABAJO + 2 * PI); c.stroke();
  c.setLineDash([]); c.restore();

  // ---- las estaciones: catálogo y la caja (tipo_de_cambio)
  const enCat = (tramo === 1 && t > v1.llega - .1 && t < v1.vuelve + .2) || (tramo === 2 && t > v2s[0].llega - .05 && t < v2s[0].vuelve + .1) ? 1 : 0;
  const nr = tramo === 1 && t > m.rapido && t < tN ? nRap(t) % 1 : 0;
  const enCaja = (tramo === 1 && ((t > v2.llega - .1 && t < v2.vuelve + .2) || (nr > .5 && nr < .68)))
    || (tramo === 2 && v2s.some((v, k) => k > 0 && t > v.llega - .05 && t < v.vuelve + .1)) || (tramo === 3 && t > v3.llega - .1 && t < v3.vuelve + .2) ? 1 : 0;
  let pant = "- - - -", colP = "#ffb35a";
  if (m.caido > 0 && tramo === 1 && t > m.caido && t < m.lleva2) colP = Math.floor(t * 3) % 2 ? "#ff6a4d" : "#5a2a22";   // caído: parpadea en rojo
  if (enCaja && tramo < 3) { pant = Math.floor(t * 4) % 2 ? "ERROR" : ""; colP = "#ff6a4d"; }
  if (tramo === 3 && t > m.recibo - .2) {
    const gira = t < m.recibo + 1;
    pant = gira ? ["8 3 1 7", "2 9 0 4", "5 1 6 2", "7 7 3 9", "0 4 8 1"][Math.floor(t * 14) % 5] : "- - - -";
    colP = gira ? "#ffd27a" : "#ffb35a";
  }
  estacion(c, CAT[0], CAT[1], S_EST, t, "catalogo", dibujaCatalogo([["tres leches", "$690"], ["chocolate", "$720"], ["zanahoria", "$780"], ["pay de queso", "$320"]], enCat ? 1 : -1), { alfa: mundo, activa: enCat });
  estacion(c, CAJA[0], CAJA[1], S_EST, t, "tipo_de_cambio", dibujaCaja(pant, colP), { alfa: mundo, activa: enCaja });

  // ---- la comanda (pasa por detrás del reloj)
  const md = mide(c, t, L);
  const pm = poseMaq(md);
  let p: Pose = mezcla(pm, enPista(th), fuera);
  if (tramo === 1 && t < m.lleva + 1.1) {                                         // del teléfono a la máquina
    const telP: Pose = { x: 540, y: 760, s: .3, rot: -.05, a: 0 };
    p = t < m.lleva ? telP : vuela(telP, pm, prog(t, m.lleva, m.lleva + 1.1), -80);
  }
  if (tramo === 3 && t > m.sale) p = vuela(pm, { x: 540, y: 1020, s: .3, rot: 0, a: 0 }, prog(t, m.sale, m.sale + 1.1), -60);
  comandaV(c, p, t, L, md, num);

  // ---- el reloj
  c.save(); c.globalAlpha = mundo;
  reloj(c, t, { ang: th, n: nCont, flip, tope: topeA, topeTxt: X.tope, suena, rojo: rojoCont, barra });
  c.restore();

  // ---- el ticket de la caja (tramo 3): no trae un número; trae qué hacer
  if (tramo === 3 && t > m.recibo + .9) {
    const va = smooth(prog(t, m.vuelve3, m.vuelve3 + .5));
    const tf = m.ticketFin > m.recibo + 1.6 ? m.ticketFin : m.recibo + 1.1 + X.errorBueno.length / 30, cpsT = X.errorBueno.length / (tf - m.recibo - 1.1);
    c.save(); c.globalAlpha = mundo * (1 - va);
    c.font = fm(22); const ls = envuelve(c, X.errorBueno, 236);
    const escritos = Math.floor((t - m.recibo - 1.1) * cpsT);
    const altoT = 40 + ls.length * 32 + 26, largo = altoT * smooth(prog(t, m.recibo + .9, tf));
    const tx = CAJA[0] - 135 - 120 * va, ty = CAJA[1] + 104 - 60 * va;
    sombra(c, tx, ty, 270, largo, 4, .4, 6, 14, 5, 3);
    c.fillStyle = "#f4f1ea"; c.beginPath(); c.moveTo(tx, ty); c.lineTo(tx + 270, ty); c.lineTo(tx + 270, ty + largo);
    for (let i = 0; i <= 18; i++) c.lineTo(tx + 270 - i * 15, ty + largo + (i % 2 ? 6 : 0));
    c.closePath(); c.fill();
    c.save(); c.beginPath(); c.rect(tx, ty, 270, largo); c.clip();
    c.fillStyle = "#b8412b"; c.textAlign = "left"; c.textBaseline = "alphabetic";
    let resta = escritos;
    ls.forEach((l, i) => { if (resta > 0) c.fillText(l.slice(0, resta), tx + 18, ty + 46 + i * 32); resta -= l.length + 1; });
    c.restore(); c.restore();
  }

  // ---- la máquina de escribir (tapa la parte baja de la comanda: el papel sale del rodillo)
  const golpes: [number, number][] = [[m.pide1, m.pide1 + lp(X.pideC)], [m.pide2, m.pide2 + lp(X.pideX)], [m.pide3, m.pide3 + lp(X.pideX)], [m.contesta, m.contesta + X.respuesta.length / (g.cps_resp ?? 26)]];
  if (tramo === 1) { for (let k = 2; k <= N; k++) { const a = tDe((k - 2) / (N - 1)); golpes.push([a, a + .2]); } golpes.push([tN + .25, tN + .25 + lp(X.pideX)]); }
  if (tramo === 2) for (const v of v2s) golpes.push([v.p0, v.p0 + .2 * P]);
  maquina(c, MAQ[0], MAQ[1], .85, t, { golpes, alfa: mundo });

  // ---- el núcleo completo, con sus nombres
  if (tramo === 3 && t > m.nucleo - .1) {
    const nombres: [number, number, string][] = [[175, 1300, "el modelo"], [540, 404, "las herramientas"], [150, 680, "el ciclo"], [930, 850, "el tope"]];
    nombres.forEach(([x, y, s], i) => {
      const alr = m.alrededor > m.nucleo ? m.alrededor : m.nucleo + .5;
      const a = aparece(t, i ? alr + (i - 1) * .4 : m.nucleo, .35) * (1 - smooth(prog(t, m.sale, m.sale + .6)));
      if (a <= .003) return;
      c.save(); c.globalAlpha = a; c.font = fs(46, true); c.textAlign = "center"; c.textBaseline = "middle";
      const w = c.measureText(s).width + 36, yy = y + (1 - a) * 10;
      c.fillStyle = "rgba(12,13,16,0.85)"; rr(c, x - w / 2, yy - 32, w, 64, 14); c.fill();
      c.strokeStyle = COL.ACENTO; c.lineWidth = 2; rr(c, x - w / 2, yy - 32, w, 64, 14); c.stroke();
      c.fillStyle = COL.LUZ; c.fillText(s, x, yy + 2);
      c.restore();
    });
  }

  // ---- el teléfono: el problema entra aquí y la respuesta sale aquí
  // mientras tanto, el cliente ve «escribiendo…» (desde `puntos`)
  const msgs: Msg[] = [{ de: "cliente", txt: X.pregunta, t: m.msg, hora: X.hora }, { de: "negocio", txt: X.respuesta, t: m.sale + 1.2, escribe: Math.max(.9, m.sale + 1.2 - m.puntos), hora: X.hora2 }];
  const fueraTel = smooth(prog(t, m.lleva - .2, m.lleva + .8)) * (1 - smooth(prog(t, m.sale, m.sale + 1)));
  // al llegar el mensaje, el teléfono vibra dos veces sobre el mostrador
  const bzz = (t0: number) => (t > t0 && t < t0 + .5 ? Math.sin((t - t0) * 70) * .022 * (1 - (t - t0) / .5) : 0), vib = bzz(m.msg) + bzz(m.msg + .75);
  telefono(c, 540 + 6 * vaiven(t, 6.1) + 900 * vib, lerp(870, 300, fueraTel) + 8 * vaiven(t, 4.7, 1), lerp(1, .42, fueraTel), t, msgs, { alfa: 1 - .94 * fueraTel, rot: .012 * vaiven(t, 5.3, 2) + vib });

  // ---- letreros en pantalla (no se mueven con la cámara)
  c.setTransform(1, 0, 0, 1, 0, 0);
  if (tramo === 1) placa(c, t, "sin tope", m.rapido + 1, m.fin1 + 1);
  if (tramo === 2) placa(c, t, "con tope", m.tope0 + .4, m.fin2 + 1);
  if (tramo === 3) placa(c, t, "no inventa la cifra", m.recibo + 1.1, m.vuelve3 + .6);
  bordes(c);
  c.restore();
}
