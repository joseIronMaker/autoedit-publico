// Capítulo 12 de «Cálculo, el idioma del cambio»: tu café obedece una ley de Newton (la primera ecuación diferencial).
// Una taza de cerámica con un termómetro de vidrio de pie en el café. El termómetro es también el eje de una gráfica: su
// columna BRASA (la temperatura, una cantidad) sube y baja con el punto de la curva, y una línea punteada los une.
// Todo sale de la ley de enfriamiento de Newton con k = 0.04 por minuto (la de esta taza, declarada) en un cuarto a 20 °C:
//     dT/dt = −k (T − 20)      →      T(τ) = 20 + 70 · e^(−k τ)        (τ en minutos, de 90 °C)
// - Las flechas de enfriamiento (AGUA, el cambio) miden LA = 2.3 px por grado de diferencia con el cuarto, en cada cuadro.
// - La tangente en el punto tiene la pendiente de la regla; el campo de flechitas es la regla en cada (τ, T).
// - Los pasos de Euler se integran de verdad (T ← T − k (T − 20) h con h = 10, 5 y 1 min) y caen sobre la exacta.
// - «Sin llegar nunca»: la lupa baja hacia el 20 y la curva se ve igual a cada escala (la exponencial es autosemejante).
// - El medicamento es la MISMA curva con otro piso (0 en vez de 20): vida media de 4 h, la mitad cada 4 h.
// - Lo forense, con respeto (un termómetro, un reloj y la curva hacia atrás): cuerpo a 37 °C, cuarto a 20 °C, k = 0.08 por
//   hora; si marca 30 °C, t = ln(17/10) / 0.08 = 6.6 h antes. Todo aproximado, como dice la voz.
import React from "react";
import { azar, resorte } from "../../kit";
import { cue, Lienzo, mono, serif } from "../../marca";
import type { Parte, Trazo } from "../calculo";
import { AGUA, BRASA, cabecera, clamp, CREMA, ease, FONDO, fondo, frase, lerp, luz, prog, renglon, respira, rgba, smooth, vibra, vineta } from "../calculo";
import palabras from "./palabras.json";
import duracion from "./duracion.json";

export const DURACION = duracion.dur;
const T_ = cue(palabras);
type Ctx = CanvasRenderingContext2D;

const q = {
  cafe: T_("café").s, enfr: T_("enfriando").s, mas: T_("más o menos").s, isaac: T_("isaac").s, newtonE: T_("newton").e,
  ley: T_("y su ley").s, creesE: T_("la que crees").e, note: T_("no te dice").s, tempQ: T_("qué temperatura").s, tenerE: T_("va a tener").e,
  tedice: T_("te dice qué tan").s, rap1: T_("qué tan rápido se enfría").s, enf1E: T_("qué tan rápido se enfría").e,
  recien: T_("recién").s, noventa: T_("noventa").s, cuarto: T_("en un cuarto").s, veinte: T_("veinte").s, pierde: T_("pierde").s, rapidisimoE: T_("rapidísimo").e,
  ya: T_("ya tibio").s, apenas: T_("apenas").s, cadavez: T_("cada vez más lento").s, lentoE: T_("cada vez más lento").e,
  regla: T_("la regla").s, qtr: T_("qué tan rápido se enfría depende").s, depende: T_("depende").s, cuanto: T_("cuánto más caliente").s, cuartoE: T_("que el cuarto").e,
  mucha: T_("mucha diferencia").s, rap2: T_("rápido", T_("mucha diferencia").i).s, poca: T_("poca diferencia").s, despacio: T_("despacio").s, despacioE: T_("despacio").e,
  fijate: T_("fíjate").s, noDice: T_("no dice la temperatura").s, noDiceE: T_("no dice la temperatura").e, dice: T_("dice cómo cambia la temperatura").s,
  segun: T_("según la temperatura").s, segunE: T_("según la temperatura").e,
  una: T_("una ecuación así").s, queDice: T_("que dice cómo cambia algo").s, estaE: T_("según cómo está").e, sellama: T_("se llama").s, ecdifE: T_("ecuación diferencial").e,
  resolv: T_("resolverla").s, curva1: T_("la curva que obedece").s, regla2: T_("esa regla").s, cada: T_("en cada instante").s, instanteE: T_("en cada instante").e,
  aqui: T_("aquí es una").s, veinte2: T_("hacia los veinte").s, cadavez2: T_("cada vez más despacio").s, sin: T_("sin llegar").s, todoE: T_("nunca del todo").e,
  hermoso: T_("lo hermoso").s, noHace: T_("no hace falta").s, futuro: T_("futuro").s, futuroE: T_("futuro").e,
  basta: T_("basta").s, punto: T_("el punto de partida").s, partidaE: T_("punto de partida").e, ylacurva: T_("y la curva entera").s, entera: T_("entera").s, decididaE: T_("decidida").e,
  misma: T_("con la misma idea").s, calcula: T_("se calcula").s, medicamento: T_("medicamento").s, sangreE: T_("sangre").e,
  forenses: T_("los forenses").s, hora: T_("a qué hora").s, alguienE: T_("alguien").e,
  casi: T_("casi todo").s, universo: T_("universo").s, asiE: T_("se escribe así").e,
  noCon: T_("no con lo que es").s, esE: T_("no con lo que es").e, con: T_("con cómo cambia").s, fin: T_("con cómo cambia").e,
};

// ---------- la física: ley de enfriamiento de Newton ----------
export const K = .04, TA = 20, T0 = 90;                 // k por minuto (esta taza), cuarto, recién servido
const Tex = (tau: number) => TA + (T0 - TA) * Math.exp(-K * tau);
const ritmo = (T: number) => -K * (T - TA);             // °C por minuto: la regla
// Medicamento: vida media de 4 h. Misma curva, otro piso: C/100 ↔ (T − 20)/70 con 1 h ↔ 1/(0.04·4/ln2) min.
const VIDA = 4, MIN_POR_H = Math.log(2) / VIDA / K;     // 4.33 min de la gráfica por hora
// Forense: cuerpo a 37 °C, cuarto a 20 °C, k = 0.08 por hora; el termómetro marca 30 °C.
const KF = .08, TC = 37, TM = 30, SF = Math.log((TC - TA) / (TM - TA)) / KF;   // 6.63 h
const YForense = (T: number) => Y20 - (T - TA) * 36;     // su propia escala, la misma del termómetro de esa escena

// ---------- el mundo (coordenadas de mundo; la cámara las lleva a pantalla) ----------
const XT = 265, Y20 = 1110, PX = 9.4;                    // termómetro: x, altura del 20, píxeles por grado
const XC0 = 400, PXM = 9.4;                              // gráfica: τ = 0 y píxeles por minuto
const Yt0 = (T: number) => Y20 - (T - TA) * PX, Yt = Yt0;
const Xm = (tau: number) => XC0 + tau * PXM;
const TOPE = Yt(97) - 14;
const CUP = { x: 265, y: 1296, rx: 140, ry: 34, fondo: 1512 };
const LA = 2.3;                                          // flechas de enfriamiento: px por grado de diferencia

// ---------- utilidades ----------
function ventana(t: number, a: number, b: number, fi = .35, fo = .35) { return smooth(prog(t, a - fi, a)) * (1 - smooth(prog(t, b, b + fo))); }
function linea(c: Ctx, ax: number, ay: number, bx: number, by: number) { c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.stroke(); }
function texto(c: Ctx, s: string, x: number, y: number, fuente: string, color: string, alfa: number, alin: CanvasTextAlign = "left") {
  if (alfa <= .01) return;
  c.save(); c.globalAlpha *= clamp(alfa); c.font = fuente; c.fillStyle = color; c.textAlign = alin; c.textBaseline = "alphabetic"; c.fillText(s, x, y); c.restore();
}
function flecha(c: Ctx, ax: number, ay: number, bx: number, by: number, color: string, g: number, punta: number, alfa: number) {
  if (alfa <= .01) return;
  const ang = Math.atan2(by - ay, bx - ax), L = Math.hypot(bx - ax, by - ay); if (L < 2) return;
  const p = Math.min(punta, L * .55);
  c.save(); c.globalAlpha *= clamp(alfa); c.strokeStyle = color; c.fillStyle = color; c.lineWidth = g; c.lineCap = "round";
  linea(c, ax, ay, bx - Math.cos(ang) * p * .7, by - Math.sin(ang) * p * .7);
  c.beginPath(); c.moveTo(bx, by); c.lineTo(bx - Math.cos(ang - .45) * p, by - Math.sin(ang - .45) * p); c.lineTo(bx - Math.cos(ang + .45) * p, by - Math.sin(ang + .45) * p); c.closePath(); c.fill();
  c.restore();
}
const grados = (T: number, d = 1) => `${T.toFixed(d)}°`;
const signo = (x: number, d = 1) => (x < 0 ? "−" : "") + Math.abs(x).toFixed(d);

// ---------- cámara ----------
type Cam = { x: number; y: number; z: number };
const ANCHO: Cam = { x: 560, y: 930, z: 1 };
function mezclaC(a: Cam, b: Cam, k: number): Cam { return { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), z: a.z * (b.z / a.z) ** k }; }
function aplica(c: Ctx, k: Cam) { c.translate(540, 960); c.scale(k.z, k.z); c.translate(-k.x, -k.y); }
function aPantalla(k: Cam, x: number, y: number) { return { x: (x - k.x) * k.z + 540, y: (y - k.y) * k.z + 960 }; }
/** Un rótulo de mundo entre x0 y x1 se apaga ANTES de que el encuadre lo corte (lo que se lee cabe en x 64–976). */
function cabe(k: Cam, x0: number, x1: number) { const a = (x0 - k.x) * k.z + 540, b = (x1 - k.x) * k.z + 540; return clamp((a - 64) / 16) * clamp((976 - b) / 16); }

// ---------- el tiempo de la taza ----------
const AHORA0 = .55;                                       // el termómetro entra al café
/** Minutos de la taza (τ) de la primera mitad: corre, se rebobina cuando la voz vuelve al principio, salta y se mide. */
function tauA(t: number): number {
  const a0 = 1.7;
  const t1 = q.recien - .45, v1 = Math.max(0, t1 - a0) * .5;
  if (t < t1) return Math.max(0, t - a0) * .5;                                     // «ahora mismo»: medio minuto por segundo
  const r0 = q.pierde - .05, V = 6;                                                 // «rapidísimo»: 6 min por segundo
  if (t < r0) return lerp(v1, 0, ease.inOutCubic(prog(t, t1, t1 + .7)));           // «recién servido»: de regreso al minuto 0
  const ff0 = q.ya - .1, ff1 = q.apenas - .15;
  if (t < ff0) return (t - r0) * V;
  const vA = (ff0 - r0) * V, vB = 40;
  if (t < ff1) return lerp(vA, vB, ease.inOutCubic(prog(t, ff0, ff1)));           // «ya tibio»: salto al minuto 40
  const f0 = q.regla - .3;
  if (t < f0) return vB + (t - ff1) * V;
  const vC = vB + (f0 - ff1) * V;
  if (t < q.mucha - .3) return lerp(vC, 12, ease.inOutCubic(prog(t, f0, f0 + .9)));                  // la regla: minuto 12
  if (t < q.poca - .3) return lerp(12, 0, ease.inOutCubic(prog(t, q.mucha - .3, q.mucha + .4)));    // mucha diferencia
  if (t < q.dice - .6) return lerp(0, 50, ease.inOutCubic(prog(t, q.poca - .3, q.poca + .6)));      // poca diferencia
  return lerp(50, COL, ease.inOutCubic(prog(t, q.dice - .6, q.dice + .1)));                         // la columna
}
const grabadoHasta = (t: number) => (t < q.pierde - .05 ? 0 : Math.min(tauA(Math.min(t, q.regla - .3)), 60));
const COL = 25;                                           // minuto de la columna donde se pregunta «según la temperatura»
const ESC0 = () => q.segun - .2;
const ESC_W = 2 * Math.PI / 1.45, ESC_F0 = Math.asin((Tex(COL) - 55) / 31);
/** «Según la temperatura»: el punto sube y baja (de 24 a 86 °C) y su flecha se inclina con él. */
function escarba(t: number) {
  const u = t - ESC0(); if (u <= 0) return Tex(COL);
  const amp = smooth(prog(u, 0, .35)) * (1 - smooth(prog(t, q.una + .2, q.una + .9)));
  return Tex(COL) + amp * (55 + 31 * Math.sin(ESC_W * u + ESC_F0) - Tex(COL));
}
function rangoEscarba(t: number) {
  let lo = Tex(COL), hi = Tex(COL); const a = ESC0(); if (t <= a) return { lo, hi };
  for (let i = 0; i <= 80; i++) { const v = escarba(lerp(a, t, i / 80)); lo = Math.min(lo, v); hi = Math.max(hi, v); }
  return { lo, hi };
}

// ---------- Euler ----------
type Pt = { tau: number; T: number };
function euler(h: number, hasta = 60): Pt[] { const p: Pt[] = [{ tau: 0, T: T0 }]; let T = T0; for (let i = 1; i * h <= hasta + 1e-9; i++) { T = T + ritmo(T) * h; p.push({ tau: i * h, T }); } return p; }
type Datos = { e10: Pt[]; e5: Pt[]; e1: Pt[]; capa: HTMLCanvasElement };
function prepara(): Datos {
  const capa = document.createElement("canvas"); capa.width = 1080; capa.height = 1920;
  return { e10: euler(10), e5: euler(5), e1: euler(1), capa };
}
/** Dibuja en una capa aparte y la funde hacia arriba (y de pantalla 190 → 300): nada pasa encima de la cabecera. */
function bajoCabecera(c: Ctx, d: Datos, dib: (g: Ctx) => void, y0 = 190, y1 = 300) {
  const g = d.capa.getContext("2d")!;
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "source-over"; g.globalAlpha = 1; g.clearRect(0, 0, 1080, 1920);
  g.setTransform(c.getTransform());
  dib(g);
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "destination-in";
  const m = g.createLinearGradient(0, y0, 0, y1); m.addColorStop(0, "rgba(0,0,0,0)"); m.addColorStop(1, "rgba(0,0,0,1)");
  g.fillStyle = m; g.fillRect(0, 0, 1080, 1920); g.globalCompositeOperation = "source-over";
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(d.capa, 0, 0); c.restore();
}
// Cuándo da cada paso: h = 10 (6 pasos), h = 5 (12) y h = 1 (60), en la frase «encontrar la curva que obedece esa regla».
const EU = () => [
  { h: 10, a: q.resolv + .15, b: q.curva1 + .15 },
  { h: 5, a: q.curva1 + .25, b: q.regla2 + .15 },
  { h: 1, a: q.regla2 + .25, b: q.cada + .55 },
];
function eulerEn(d: Datos, t: number) {
  const fases = EU(), listas = [d.e10, d.e5, d.e1];
  let fase = -1; for (let i = 0; i < 3; i++) if (t >= fases[i].a) fase = i;
  if (fase < 0) return { fase, k: 0, pts: d.e10, p: { tau: 0, T: T0 } };
  const f = fases[fase], pts = listas[fase], n = pts.length - 1;
  const x = clamp((t - f.a) / (f.b - f.a)) * n, k = Math.floor(x), fr = x - k;
  const a = pts[Math.min(k, n)], b = pts[Math.min(k + 1, n)];
  return { fase, k: x, pts, p: { tau: lerp(a.tau, b.tau, fr), T: lerp(a.T, b.T, fr) } };
}

// ---------- la cámara de cada tramo ----------
function tauDesliza(t: number) { return Math.max(0, t - (q.aqui - .15)) * 26; }
function camara(t: number): Cam {
  const gancho: Cam = { x: 265, y: 1150, z: lerp(2.05, 1.95, smooth(prog(t, 0, 1.5))) };
  const taza: Cam = { x: 470, y: 1000, z: 1.2 };
  const regla: Cam = { x: 430, y: 880, z: 1.24 };
  const columna: Cam = { x: 515, y: 860, z: 1.08 };
  const ts = tauDesliza(t);
  const sigue: Cam = { x: Xm(ts) + 170, y: lerp(900, (Yt(Tex(ts)) + Y20) / 2 - 60, smooth(prog(t, q.aqui, q.aqui + 2))), z: lerp(1.16, 1.32, smooth(prog(t, q.aqui, q.sin))) };
  const vuelta: Cam = { ...ANCHO, z: lerp(1, 1.025, smooth(prog(t, q.hermoso, q.decididaE))) };
  // Al final la cámara se aleja sin parar: «casi todo lo que cambia en el universo» (la taza ya a 20°, quieta, cada vez más chica).
  const final: Cam = { x: 265, y: 1010, z: 1.2 * (.74 / 1.2) ** ((1 - Math.cos(prog(t, q.casi, q.casi + 2.5) * Math.PI / 2)) * .25 + prog(t, q.casi + 1.25, DURACION) * .75) };
  const tramos: [number, number, Cam][] = [
    [.75, 3.9, taza], [q.recien - .35, 1.9, ANCHO], [q.regla - .3, 1.2, regla], [q.mucha - .45, 1, ANCHO], [q.fijate - .5, 1.3, columna],
    [q.una - .35, 1.3, ANCHO], [q.aqui - .1, 1.4, sigue], [q.hermoso - .7, .45, vuelta], [q.casi - .6, 1.4, final],
  ];
  let cam = gancho;
  for (const [t0, dur, v] of tramos) { if (t < t0) break; cam = mezclaC(cam, v, ease.inOutCubic(prog(t, t0, t0 + dur))); }
  const m = mirada(t);
  // Mientras el punto sube y baja por la columna («según la temperatura»), la cámara lo acompaña un poco.
  const sigueT = t > ESC0() && t < q.una + 1 ? .25 * (Yt(escarba(t)) - Yt(Tex(COL))) : 0;
  return { x: cam.x + m.dx, y: cam.y + m.dy + sigueT, z: cam.z * (1 + m.dz) };
}

/** La mirada: hacia dónde ve la cámara según lo que la voz nombra (desplazamiento en el mundo y acercamiento).
 *  Cada fila es [instante, dx, dy, dz]; entre filas, una curva de Hermite (Catmull-Rom) para que nunca se detenga en seco. */
type Mira = [number, number, number, number];
let MIRA: Mira[] | null = null;
function filasMirada(): Mira[] {
  return [
    // En los planos abiertos el margen a los lados es casi nulo (termómetro a la izquierda, el 60 a la derecha):
    // ahí la mirada va arriba y abajo, y si se corre de lado se aleja un poco. Lo que se lee nunca toca el borde.
    [0, 0, 0, 0], [4.4, 0, 0, 0],
    [q.ley + 1.2, 0, -50, .04],                 // sube con el vapor: el calor que se va
    [q.tempQ + .5, -60, -110, .08],             // «qué temperatura»: la lectura del termómetro
    [q.tenerE + .2, -45, -95, .07],
    [q.rap1 + .6, 30, 30, -.02],                // «qué tan rápido»: las flechas que salen
    [q.recien - .3, 25, 10, 0],
    [q.noventa + .4, 5, -55, -.03],             // los 90
    [q.veinte + .2, 15, 45, -.04],              // el cuarto, a 20
    [q.pierde, 10, -30, -.04],
    [q.rapidisimoE, 20, 30, -.06],              // el punto cae
    [q.ya + .4, 30, 50, -.07],
    [q.apenas + .7, 35, 15, -.08],              // «apenas se enfría»
    [q.lentoE + .1, 20, 60, -.05],
    [q.regla - .3, 0, 0, 0],
    [q.qtr + .9, 25, -40, .05],                 // la tangente: qué tan rápido
    [q.depende + .2, 10, 30, .02],
    [q.cuanto + 1, -30, -30, .05],              // sube con el corchete: cuánto más caliente
    [q.cuartoE + .3, -10, 20, 0],
    [q.rap2 + .3, 0, -50, -.03],                // la tangente empinada, arriba
    [q.poca + .7, 10, 10, -.04],
    [q.despacio + .5, 25, 55, -.06],            // la tangente casi plana, abajo
    [q.fijate - .2, 10, 20, -.02],
    [q.noDice + .6, -55, -20, .03],             // «no dice la temperatura»: el termómetro
    [q.dice + .7, 0, -30, .06],                 // «dice cómo cambia»: la tangente
    [q.segun - .3, 0, 0, .02],
    [q.una + .5, 0, 0, 0],
    [q.queDice + .7, 10, -40, -.04],            // el campo de flechas
    [q.estaE, 0, 30, -.03],
    [q.sellama + .2, 0, 0, 0], [q.sellama + 1, 0, 0, 0],
    [q.hermoso - .9, 0, 0, 0], [q.hermoso - .3, 0, 0, 0],
    [q.noHace + 1, 25, 30, -.05],               // hacia el futuro tapado
    [q.basta + .5, 10, -30, -.03],
    [q.punto + .5, 0, -55, -.02],               // el punto de partida, arriba
    [q.entera + .3, 20, 30, -.05],              // la curva entera
    [q.decididaE + .3, 10, 0, -.02],
    [q.misma + .3, 0, -35, -.02],
    [q.medicamento, 15, 10, -.04],              // de una mitad a la siguiente
    [q.sangreE + .3, 25, 40, -.06],
    [q.forenses + .2, 15, 25, -.05],            // «ahora»
    [q.hora + .4, 0, -35, -.02],                // hacia atrás, hasta los 37
    [q.alguienE + .5, 0, -45, -.01],
    [q.casi - .6, 0, 0, 0], [q.casi + 1, 0, 0, 0], [DURACION + 1, 0, 0, 0],
  ];
}
function mirada(t: number) {
  const F = MIRA ?? (MIRA = filasMirada());
  if (t <= F[0][0]) return { dx: 0, dy: 0, dz: 0 };
  let i = 0; while (i < F.length - 2 && t >= F[i + 1][0]) i++;
  const a = F[Math.max(0, i - 1)], b = F[i], c = F[i + 1], d = F[Math.min(F.length - 1, i + 2)];
  const h = c[0] - b[0], s = clamp((t - b[0]) / h), s2 = s * s, s3 = s2 * s;
  const h00 = 2 * s3 - 3 * s2 + 1, h10 = s3 - 2 * s2 + s, h01 = -2 * s3 + 3 * s2, h11 = s3 - s2;
  const v = (k: number) => {
    const m0 = (c[k] - a[k]) / Math.max(c[0] - a[0], 1e-3), m1 = (d[k] - b[k]) / Math.max(d[0] - b[0], 1e-3);
    return h00 * b[k] + h10 * h * m0 + h01 * c[k] + h11 * h * m1;
  };
  const G = .85;                                            // un poco más calmada de lo que pide cada fila
  return { dx: v(1) * G, dy: v(2) * G, dz: v(3) * G };
}

// ---------- objetos ----------
function mesa(c: Ctx, alfa: number) {
  if (alfa <= .01) return;
  c.save(); c.globalAlpha = alfa;
  const g = c.createLinearGradient(0, 1430, 0, 2100);
  g.addColorStop(0, "rgba(30,23,18,0)"); g.addColorStop(.12, "rgba(32,25,19,0.9)"); g.addColorStop(1, "rgba(14,11,9,1)");
  c.fillStyle = g; c.fillRect(-900, 1430, 4200, 900);
  c.strokeStyle = "rgba(255,230,200,0.05)"; c.lineWidth = 2;
  for (let i = 0; i < 9; i++) { const y = 1520 + i * i * 9; linea(c, -900, y, 3300, y + 6); }
  c.restore();
}

function plato(c: Ctx, alfa: number) {
  const { x, fondo: y } = CUP;
  c.save(); c.globalAlpha = alfa;
  c.save(); c.translate(x + 30, y + 26); c.scale(1, .24); luz(c, 0, 0, 330, "#000000", .7); c.restore();
  const g = c.createLinearGradient(0, y - 40, 0, y + 50);
  g.addColorStop(0, "#D6CEBF"); g.addColorStop(.5, "#9C9487"); g.addColorStop(1, "#3E3933");
  c.fillStyle = g; c.beginPath(); c.ellipse(x, y + 6, 228, 50, 0, 0, 6.29); c.fill();
  c.fillStyle = "rgba(60,55,48,0.55)"; c.beginPath(); c.ellipse(x, y + 2, 156, 30, 0, 0, 6.29); c.fill();
  c.strokeStyle = "rgba(255,250,240,0.45)"; c.lineWidth = 3; c.beginPath(); c.ellipse(x, y + 4, 226, 47, 0, Math.PI * 1.05, Math.PI * 1.95); c.stroke();
  c.restore();
}

/** La taza por detrás del termómetro: asa, cuerpo, pared de adentro y la superficie del café (con ondas si algo cayó). */
function tazaAtras(c: Ctx, t: number, alfa: number, onda: number) {
  if (alfa <= .01) return;
  const { x, y, rx, ry, fondo: yb } = CUP;
  c.save(); c.globalAlpha = alfa;
  // Asa, a la izquierda.
  c.lineCap = "round";
  c.strokeStyle = "#8F877B"; c.lineWidth = 26; c.beginPath(); c.ellipse(x - rx - 26, y + 96, 50, 66, 0, Math.PI * .5, Math.PI * 1.5); c.stroke();
  c.strokeStyle = "rgba(255,248,236,0.35)"; c.lineWidth = 6; c.beginPath(); c.ellipse(x - rx - 30, y + 92, 50, 64, 0, Math.PI * .95, Math.PI * 1.35); c.stroke();
  // Cuerpo.
  c.beginPath(); c.moveTo(x - rx, y); c.lineTo(x - rx * .88, yb - 8); c.ellipse(x, yb - 8, rx * .88, ry * .8, 0, Math.PI, 0, true); c.lineTo(x + rx, y); c.ellipse(x, y, rx, ry, 0, 0, Math.PI, false); c.closePath();
  const g = c.createLinearGradient(x - rx, 0, x + rx, 0);
  g.addColorStop(0, "#4B453D"); g.addColorStop(.16, "#AFA697"); g.addColorStop(.34, "#ECE5D7"); g.addColorStop(.52, "#D9D1C2"); g.addColorStop(.8, "#7E776C"); g.addColorStop(1, "#37322C");
  c.fillStyle = g; c.fill();
  const g2 = c.createLinearGradient(0, y, 0, yb);
  g2.addColorStop(0, "rgba(0,0,0,0)"); g2.addColorStop(1, "rgba(0,0,0,0.32)");
  c.fillStyle = g2; c.fill();
  // Por dentro: pared y café.
  c.fillStyle = "#3D372F"; c.beginPath(); c.ellipse(x, y, rx - 4, ry - 3, 0, 0, 6.29); c.fill();
  const gc = c.createRadialGradient(x - 24, y + 4, 4, x, y + 7, rx * .92);
  gc.addColorStop(0, "#4B2F1E"); gc.addColorStop(.7, "#2A1A10"); gc.addColorStop(1, "#160D08");
  c.fillStyle = gc; c.beginPath(); c.ellipse(x, y + 7, rx * .9, ry * .78, 0, 0, 6.29); c.fill();
  c.strokeStyle = "rgba(168,118,78,0.32)"; c.lineWidth = 3; c.beginPath(); c.ellipse(x, y + 7, rx * .87, ry * .74, 0, 0, 6.29); c.stroke();
  c.fillStyle = "rgba(255,236,210,0.16)"; c.beginPath(); c.ellipse(x - 40, y + 3, 40, 6, -.05, 0, 6.29); c.fill();
  // Ondas: el termómetro acaba de entrar.
  if (onda > 0 && onda < 1.6) {
    for (let i = 0; i < 3; i++) {
      const u = onda - i * .16; if (u <= 0) continue;
      const r = 14 + u * 150; if (r > rx * .9) continue;
      c.strokeStyle = `rgba(200,150,110,${.42 * (1 - u / 1.6)})`; c.lineWidth = 2.5;
      c.beginPath(); c.ellipse(XT, y + 8, r, r * .24, 0, 0, 6.29); c.stroke();
    }
  }
  c.restore();
}
function tazaFrente(c: Ctx, alfa: number) {
  if (alfa <= .01) return;
  const { x, y, rx, ry } = CUP;
  c.save(); c.globalAlpha = alfa;
  c.strokeStyle = "rgba(205,196,182,0.7)"; c.lineWidth = 4; c.beginPath(); c.ellipse(x, y, rx, ry, 0, Math.PI, Math.PI * 2); c.stroke();
  c.strokeStyle = "rgba(246,240,229,0.95)"; c.lineWidth = 5; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI); c.stroke();
  c.strokeStyle = "rgba(255,255,255,0.5)"; c.lineWidth = 2; c.beginPath(); c.ellipse(x, y + 1, rx - 3, ry - 2, 0, Math.PI * .62, Math.PI * .9); c.stroke();
  c.restore();
}

/** Gotas que salpican cuando entra el termómetro. */
function salpica(c: Ctx, u: number, alfa: number) {
  if (u <= 0 || u > .7 || alfa <= .01) return;
  const r = azar(77);
  c.save(); c.globalAlpha = alfa;
  for (let i = 0; i < 9; i++) {
    const vx = (r() - .5) * 420, vy = 380 + r() * 420, rr = 3 + r() * 4;
    const x = XT + vx * u, y = CUP.y + 6 - (vy * u - .5 * 2600 * u * u);
    if (y > CUP.y + 10) continue;
    c.fillStyle = "#3A2416"; c.beginPath(); c.arc(x, y, rr, 0, 6.29); c.fill();
    c.fillStyle = "rgba(255,230,200,0.45)"; c.beginPath(); c.arc(x - rr * .3, y - rr * .3, rr * .35, 0, 6.29); c.fill();
  }
  c.restore();
}

/** Vapor: plumas que nacen en el café y suben ondulando. `fuerza` sale de la temperatura. */
function vapor(c: Ctx, tv: number, x: number, y: number, fuerza: number, alfa: number, ancho = 210) {
  const f = clamp(fuerza) * alfa; if (f < .01) return;
  c.save(); c.lineCap = "round"; c.lineJoin = "round";
  for (let i = 0; i < 11; i++) {
    const r = azar(700 + i * 13);
    const P = 2.5 + r() * 1.5, fase = r() * P, x0 = (r() - .5) * ancho, amp = 18 + r() * 30, fr = .009 + r() * .007, v = 150 + r() * 80, L = 260 + r() * 180, gir = r() * 6.28;
    const u = (tv + fase) / P, edad = (u - Math.floor(u)) * P, ciclo = Math.floor(u);
    const r2 = azar(1900 + i * 31 + ciclo * 7), dx = (r2() - .5) * ancho * .35;
    const cab = edad * v, col = Math.max(0, cab - L);
    const vida = Math.sin(Math.PI * clamp(edad / P)) ** 1.1;
    if (vida * f < .01) continue;
    c.beginPath();
    for (let s = 0; s <= 20; s++) {
      const h = lerp(col, cab, s / 20);
      const xx = x + x0 * (.35 + .65 * (1 - Math.exp(-h / 260))) + dx + Math.sin(h * fr + tv * .9 + gir) * amp * clamp(h / 170) + Math.sin(h * .0042 + gir * 2) * 34 * clamp(h / 380);
      if (s === 0) c.moveTo(xx, y - h); else c.lineTo(xx, y - h);
    }
    for (const [w, a] of [[58, .03], [32, .045], [13, .06]] as const) {
      const g = c.createLinearGradient(0, y, 0, y - 640);
      g.addColorStop(0, rgba("#F3E9DA", a * vida * f * .7)); g.addColorStop(.25, rgba("#F3E9DA", a * vida * f)); g.addColorStop(1, rgba("#F3E9DA", 0));
      c.strokeStyle = g; c.lineWidth = w; c.stroke();
    }
  }
  c.restore();
}

/**
 * El termómetro de vidrio, de pie en el café. Su escala es la misma que la de la gráfica (Yt), así que su columna BRASA
 * está a la altura del punto. `yB`: dónde se esconde (la superficie del café); sin taza, se ve el bulbo.
 */
function termometro(c: Ctx, t: number, T: number, alfa: number, cam: Cam, o: { yB?: number; bulbo?: boolean; etiquetas?: number; tag?: number; r90?: number; r20?: number; dy?: number; Y?: (T: number) => number; tope?: number; rango?: [number, number] } = {}) {
  if (alfa <= .01) return;
  const Yt = o.Y ?? Yt0, [k0, k1] = o.rango ?? [10, 96], PXT = Math.abs(Yt(TA) - Yt(TA + 1));
  const dy = o.dy ?? 0, yB = (o.yB ?? CUP.y + 6) + dy, top = (o.tope ?? TOPE) + dy, w = 15;
  c.save(); c.globalAlpha = alfa;
  luz(c, XT, Yt(T) + dy, 70, BRASA, .28);
  // Vidrio.
  c.save(); c.beginPath(); c.rect(XT - 60, top - 40, 120, yB - top + 40); c.clip();
  c.beginPath(); c.moveTo(XT - w, yB + 40); c.lineTo(XT - w, top + w); c.arc(XT, top + w, w, Math.PI, 0); c.lineTo(XT + w, yB + 40); c.closePath();
  const g = c.createLinearGradient(XT - w, 0, XT + w, 0);
  g.addColorStop(0, "rgba(225,238,236,0.30)"); g.addColorStop(.3, "rgba(225,238,236,0.07)"); g.addColorStop(.65, "rgba(225,238,236,0.04)"); g.addColorStop(1, "rgba(225,238,236,0.24)");
  c.fillStyle = g; c.fill(); c.strokeStyle = "rgba(232,242,238,0.42)"; c.lineWidth = 2; c.stroke();
  c.strokeStyle = "rgba(255,255,255,0.32)"; c.lineWidth = 3; linea(c, XT - w + 5, top + 14, XT - w + 5, yB + 40);
  // Capilar y columna.
  c.strokeStyle = "rgba(235,230,220,0.14)"; c.lineWidth = 7; linea(c, XT + 2, top + 12, XT + 2, yB + 40);
  const yT = Yt(T) + dy;
  const gm = c.createLinearGradient(XT - 4, 0, XT + 8, 0); gm.addColorStop(0, "#F5A57E"); gm.addColorStop(.5, BRASA); gm.addColorStop(1, "#9A3F1E");
  c.fillStyle = gm; c.fillRect(XT - 2, yT, 8, yB + 40 - yT);
  c.fillStyle = "#FFD8C0"; c.beginPath(); c.arc(XT + 2, yT, 4, 0, 6.29); c.fill();
  c.restore();
  if (o.bulbo) {
    const gb = c.createRadialGradient(XT - 6, yB + 26, 2, XT, yB + 30, 26);
    gb.addColorStop(0, "#FFC6A6"); gb.addColorStop(.5, BRASA); gb.addColorStop(1, "#7A2E14");
    c.fillStyle = gb; c.beginPath(); c.arc(XT, yB + 30, 22, 0, 6.29); c.fill();
    c.strokeStyle = "rgba(232,242,238,0.45)"; c.lineWidth = 2; c.beginPath(); c.arc(XT, yB + 30, 25, 0, 6.29); c.stroke();
  }
  // Escala grabada: rayitas cada grado, etiquetas cada 10.
  const et = o.etiquetas ?? 1;
  for (let k = k0; k <= k1; k++) {
    const y = Yt(k) + dy; if (y > yB - 4) continue;
    const diez = k % 10 === 0, cinco = k % 5 === 0;
    c.strokeStyle = rgba(CREMA, diez ? .8 : cinco ? .55 : .3); c.lineWidth = diez ? 2.5 : 1.5;
    linea(c, XT - w, y, XT - w + (diez ? 13 : cinco ? 9 : 5), y);
    if (diez && k >= 20 && k <= 90 && et > .01 && aPantalla(cam, 0, y).y > 250) {
      // La lectura va a la misma altura y del mismo lado: la etiqueta que le quedaría debajo se apaga antes de tocarla.
      const lejos = clamp((Math.abs(k - T) * PXT - 34) / 14), cerca = (o.tag ?? 0) > .01 ? (1 - lejos) * (o.tag ?? 0) : 0;
      const r = (k === 90 ? (o.r90 ?? 0) : k === 20 ? (o.r20 ?? 0) : 0);
      const a = et * (1 - cerca);
      if (r > .01) luz(c, XT - 58, y - 2, 70, BRASA, .45 * r);
      texto(c, String(k), XT - 30, y + 14, mono(40), r > .01 ? BRASA : rgba(CREMA, .72), Math.max(a, r * (1 - cerca)) * cabe(cam, XT - 84, XT - 30));
    }
  }
  // La lectura, a la altura de la columna.
  if ((o.tag ?? 0) > .01) texto(c, grados(T), XT - 24, Yt(T) + dy + 16, mono(44), BRASA, (o.tag ?? 0) * cabe(cam, XT - 24 - grados(T).length * 26.4, XT - 24), "right");
  c.restore();
}

/** Flechas de enfriamiento (AGUA): su largo es la diferencia con el cuarto, y el calor corre por ellas a su ritmo. */
function flechasCalor(c: Ctx, t: number, T: number, alfa: number, izquierda: number) {
  const dif = Math.max(0, T - TA), L = dif * LA;
  if (alfa <= .01 || L < 3) return;
  const { x, y, rx } = CUP;
  const ramas: [number, number, number, number, number][] = [
    // x, y de salida, dirección x, dirección y, peso del lado
    [x + rx + 14, y + 62, 1, 0, 1], [x + rx * .96 + 14, y + 150, 1, .1, 1], [x + rx * .8, y - 30, .78, -.62, 1],
    [x - rx - 92, y + 30, -1, -.1, izquierda], [x - rx * .8, y - 30, -.78, -.62, izquierda],
  ];
  const vel = .35 + dif / 50;
  for (const [ax, ay, dx, dy, peso] of ramas) {
    const a = alfa * peso; if (a <= .01) continue;
    const n = Math.hypot(dx, dy), ux = dx / n, uy = dy / n;
    flecha(c, ax, ay, ax + ux * L, ay + uy * L, rgba(AGUA, .9), 7, 26, a);
    // El calor que se va: dos pulsos que corren hacia afuera, más rápido cuanto más larga la flecha.
    for (let i = 0; i < 2; i++) {
      const p = ((t * vel + i * .5 + ax * .001) % 1 + 1) % 1;
      luz(c, ax + ux * L * p, ay + uy * L * p, 26, AGUA, .7 * a * Math.sin(Math.PI * p));
    }
  }
}

// ---------- la gráfica ----------
function curva(c: Ctx, f: (tau: number) => number, a: number, b: number, alfa: number, color = BRASA, g = 6, brillo = .2) {
  if (alfa <= .01 || b <= a) return;
  c.save(); c.globalAlpha = alfa; c.lineCap = "round"; c.lineJoin = "round";
  c.beginPath();
  const n = Math.max(2, Math.ceil((b - a) / .5));
  for (let i = 0; i <= n; i++) { const tau = lerp(a, b, i / n), x = Xm(tau), y = Yt(f(tau)); if (i === 0) c.moveTo(x, y); else c.lineTo(x, y); }
  if (brillo > 0) { c.strokeStyle = rgba(color, brillo); c.lineWidth = g * 4; c.stroke(); }
  c.strokeStyle = color; c.lineWidth = g; c.stroke();
  c.restore();
}
function punto(c: Ctx, x: number, y: number, alfa: number, r = 12) {
  if (alfa <= .01) return;
  luz(c, x, y, r * 7, BRASA, .6 * alfa);
  c.save(); c.globalAlpha = alfa; c.fillStyle = "#FFE7D6"; c.beginPath(); c.arc(x, y, r, 0, 6.29); c.fill(); c.restore();
}
/** Dirección de la regla en (τ, T), en pantalla de mundo: unitaria, hacia adelante en el tiempo. */
function dirRegla(T: number) { const vx = PXM, vy = -ritmo(T) * PX, n = Math.hypot(vx, vy); return { ux: vx / n, uy: vy / n }; }
function tangente(c: Ctx, tau: number, T: number, alfa: number, largo = 230) {
  if (alfa <= .01) return;
  const x = Xm(tau), y = Yt(T), { ux, uy } = dirRegla(T);
  c.save(); c.globalAlpha = alfa * .45; c.strokeStyle = AGUA; c.lineWidth = 3; linea(c, x - ux * largo * .45, y - uy * largo * .45, x, y); c.restore();
  flecha(c, x, y, x + ux * largo * .7, y + uy * largo * .7, AGUA, 7, 26, alfa);
}
/** El campo: la regla dibujada en cada (τ, T). `col(j)` es cuánto se ve la columna j. */
function campo(c: Ctx, t: number, alfa: number, col: (j: number, tau: number) => number, brillo = 0, tau1 = 60) {
  if (alfa <= .01) return;
  c.save(); c.lineCap = "round";
  for (let j = 0; j * 5 <= tau1; j++) {
    const tau = j * 5, a = alfa * col(j, tau); if (a <= .01) continue;
    for (let T = 25; T <= 90; T += 5) {
      const x = Xm(tau), y = Yt(T), { ux, uy } = dirRegla(T), L = 21;
      c.globalAlpha = a; c.strokeStyle = rgba(AGUA, .62 + .38 * brillo); c.lineWidth = 3.4 + 2 * brillo;
      linea(c, x - ux * L, y - uy * L, x + ux * L, y + uy * L);
      const p = ((t * .9 + j * .13 + T * .021) % 1 + 1) % 1;              // el cambio corre por cada flechita
      c.fillStyle = rgba(AGUA, .95); c.beginPath(); c.arc(x + ux * L * (p * 2 - 1), y + uy * L * (p * 2 - 1), 3.6, 0, 6.29); c.fill();
    }
  }
  c.restore();
}
function ejes(c: Ctx, cam: Cam, alfa: number, hasta: number, cuartoA: number, etq: { min?: number; horas?: number } = {}) {
  if (alfa <= .01) return;
  c.save(); c.globalAlpha = alfa;
  // El cuarto: la línea a la que nunca se llega.
  c.strokeStyle = rgba(CREMA, .5); c.lineWidth = 3; c.setLineDash([16, 12]);
  linea(c, XT + 16, Y20, Xm(hasta), Y20); c.setLineDash([]);
  // Marcas de tiempo.
  const aMin = etq.min ?? 1, aH = etq.horas ?? 0;
  for (let m = 0; m <= Math.min(hasta, 260); m += 20) {
    const x = Xm(m);
    c.strokeStyle = rgba(CREMA, .45); c.lineWidth = 2; linea(c, x, Y20 + 4, x, Y20 + 20);
    const w = String(m).length * 13;
    if (aMin > .01) texto(c, String(m), x, Y20 + 64, mono(40), rgba(CREMA, .66), aMin * cabe(cam, x - w, x + w), "center");
  }
  if (aH > .01) for (let h = 4; h <= 12; h += 4) texto(c, h === 12 ? "12 h" : String(h), Xm(h * MIN_POR_H), Y20 + 64, mono(40), rgba(CREMA, .66), aH, "center");
  if (cuartoA > .01) texto(c, "cuarto · 20°", XC0 + 10, Y20 - 22, mono(40), rgba(CREMA, .7), cuartoA * cabe(cam, XC0 + 10, XC0 + 290), "left");
  c.restore();
}

/** Silueta genérica de una persona (sin rasgos), para el medicamento. `nivel`: cuánto queda (0-1). */
function silueta(c: Ctx, t: number, alfa: number, nivel: number) {
  if (alfa <= .01) return;
  const x = 245;
  c.save(); c.globalAlpha = alfa;
  c.beginPath();
  c.ellipse(x, 560, 62, 76, 0, 0, 6.29);
  c.moveTo(x - 34, 636); c.quadraticCurveTo(x - 30, 690, x - 40, 712);
  c.bezierCurveTo(x - 130, 724, x - 170, 748, x - 180, 830);          // hombro izquierdo
  c.lineTo(x - 196, 1150); c.quadraticCurveTo(x - 186, 1190, x - 168, 1150);   // brazo
  c.lineTo(x - 150, 900); c.lineTo(x - 136, 1260);
  c.lineTo(x + 136, 1260); c.lineTo(x + 150, 900);
  c.lineTo(x + 168, 1150); c.quadraticCurveTo(x + 186, 1190, x + 196, 1150);
  c.lineTo(x + 180, 830); c.bezierCurveTo(x + 170, 748, x + 130, 724, x + 40, 712);
  c.quadraticCurveTo(x + 30, 690, x + 34, 636);
  const g = c.createLinearGradient(0, 480, 0, 1260); g.addColorStop(0, "rgba(34,29,24,0.95)"); g.addColorStop(1, "rgba(20,17,14,0)");
  c.fillStyle = g; c.fill();
  c.strokeStyle = rgba(CREMA, .45); c.lineWidth = 3; c.stroke();
  // Lo que queda del medicamento: un brillo BRASA que se apaga con la curva, y su pulso.
  const late = 1 + .08 * Math.sin(t * 7.5);
  c.save(); c.clip();
  luz(c, x, 900, 260 * late, BRASA, .55 * nivel);
  luz(c, x - 20, 840, 120, "#FFB48A", .35 * nivel);
  c.restore();
  c.restore();
}

/** Reloj de pared (genérico) con manecillas en `horas` (12 h por vuelta). */
function reloj(c: Ctx, x: number, y: number, r: number, horas: number, alfa: number) {
  if (alfa <= .01) return;
  c.save(); c.globalAlpha = alfa;
  luz(c, x, y + 10, r * 1.6, "#000000", .5);
  const g = c.createLinearGradient(x - r, y - r, x + r, y + r); g.addColorStop(0, "#6F685F"); g.addColorStop(.5, "#2C2925"); g.addColorStop(1, "#0F0E0D");
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r * 1.08, 0, 6.29); c.fill();
  const f = c.createRadialGradient(x, y - r * .3, r * .1, x, y, r); f.addColorStop(0, "#E9E2D4"); f.addColorStop(1, "#BDB4A4");
  c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, 6.29); c.fill();
  for (let i = 0; i < 60; i++) {
    const a = i / 60 * 6.2832, may = i % 5 === 0;
    c.strokeStyle = may ? "#2A2622" : "rgba(42,38,34,0.5)"; c.lineWidth = may ? 4 : 1.5;
    linea(c, x + Math.sin(a) * r * (may ? .8 : .88), y - Math.cos(a) * r * (may ? .8 : .88), x + Math.sin(a) * r * .94, y - Math.cos(a) * r * .94);
  }
  const ah = horas / 12 * 6.2832, am = (horas % 1) * 6.2832;
  c.strokeStyle = "#1C1A17"; c.lineCap = "round";
  c.lineWidth = 9; linea(c, x, y, x + Math.sin(ah) * r * .5, y - Math.cos(ah) * r * .5);
  c.lineWidth = 5; linea(c, x, y, x + Math.sin(am) * r * .78, y - Math.cos(am) * r * .78);
  c.fillStyle = "#1C1A17"; c.beginPath(); c.arc(x, y, 9, 0, 6.29); c.fill();
  c.fillStyle = "rgba(255,255,255,0.08)"; c.beginPath(); c.ellipse(x - r * .3, y - r * .45, r * .5, r * .22, -.5, 0, 6.29); c.fill();
  c.restore();
}

// ---------- la lupa: «sin llegar nunca del todo» ----------
/**
 * Bajada hacia el 20, en pantalla. Fase 1: la escala vertical crece hasta que la distancia que queda se ve grande. Fase 2:
 * el tiempo avanza 55 min por segundo y la escala crece exactamente lo que encoge la diferencia (e^(k·55) por segundo): la
 * exponencial es autosemejante, así que la curva se ve IGUAL a cada escala; solo suben las líneas de 20.1, 20.01, 20.001…
 */
function lupa(c: Ctx, d: Datos, t: number, alfa: number) {
  if (alfa <= .01) return;
  const t0 = q.sin - .3, u = Math.max(0, t - t0), u1 = .6;
  const cam0 = camara(t0), tauS = tauDesliza(t0);
  const p0 = aPantalla(cam0, Xm(tauS), Y20);
  const k1 = ease.inOutCubic(clamp(u / u1));
  const X0 = lerp(p0.x, 330, k1), Y0 = lerp(p0.y, 1250, k1);
  const gap0 = (Tex(tauS) - TA) * PX * cam0.z, M1 = 560 / gap0;
  const M = u < u1 ? Math.exp(Math.log(M1) * k1) : M1 * Math.exp(K * 55 * (u - u1));
  const tauD = tauS + Math.max(0, u - u1) * 55;
  const sx = PXM * cam0.z, sy = PX * cam0.z * M;
  // Sus rótulos solo mientras la lupa tapa todo: al entrar y al salir nunca se cruzan con los del mundo.
  const tx = smooth(prog(t, q.sin - .25, q.sin - .05)) * (1 - smooth(prog(t, q.hermoso - .8, q.hermoso - .6)));
  // El contenido se va antes que el fondo oscuro: al salir, la curva no pasa por encima del mundo que vuelve.
  const ac = alfa * (1 - smooth(prog(t, q.hermoso - .75, q.hermoso - .45)));
  c.save(); c.globalAlpha = alfa;
  c.fillStyle = "rgba(12,11,10,0.97)"; c.fillRect(0, 0, 1080, 1920);
  c.restore();
  if (ac <= .01) return;
  // Y se apaga hacia arriba antes de la frase y la cabecera: la curva que sube no las cruza.
  bajoCabecera(c, d, (c) => {
  c.save(); c.globalAlpha = ac;
  for (let n = 1; n >= -8; n--) {
    const dd = 10 ** n, y = Y0 - dd * sy; if (y < 330 || y > Y0 - 8) continue;
    const a = clamp((y - 330) / 110) * clamp((Y0 - 40 - y) / 70);
    c.strokeStyle = rgba(CREMA, .3 * a); c.lineWidth = 2; linea(c, 0, y, 1080, y);
    texto(c, `${(20 + dd).toFixed(Math.max(0, -n))}°`, 960, y - 14, mono(42), rgba(CREMA, .7), a * tx, "right");
  }
  c.strokeStyle = rgba(CREMA, .6); c.lineWidth = 3; c.setLineDash([16, 12]); linea(c, 0, Y0, 1080, Y0); c.setLineDash([]);
  texto(c, "20°", 960, Y0 + 62, mono(44), rgba(CREMA, .85), tx, "right");
  c.beginPath();
  for (let i = 0; i <= 140; i++) {
    const x = i / 140 * 1200 - 60, tau = tauD + (x - X0) / sx, y = Y0 - (Tex(tau) - TA) * sy;
    if (i === 0) c.moveTo(x, Math.max(y, -200)); else c.lineTo(x, Math.max(y, -200));
  }
  c.strokeStyle = rgba(BRASA, .2); c.lineWidth = 26; c.stroke(); c.strokeStyle = BRASA; c.lineWidth = 6; c.stroke();
  const yP = Y0 - (Tex(tauD) - TA) * sy;
  punto(c, X0, yP, 1);
  // Lo que falta para el 20: nunca llega a cero.
  c.strokeStyle = rgba(CREMA, .75); c.lineWidth = 3; linea(c, X0, yP + 20, X0, Y0); linea(c, X0 - 12, Y0, X0 + 12, Y0);
  const dif = Tex(tauD) - TA, dec = Math.max(2, Math.ceil(-Math.log10(dif)) + 1);
  texto(c, grados(Tex(tauD), dec), X0 + 40, yP - 34, mono(60), BRASA, tx, "left");
  texto(c, `${Math.round(tauD)} min`, X0, Y0 + 62, mono(42), rgba(CREMA, .7), tx, "center");
  c.restore();
  }, 370, 470);
}

// ---------- el cuadro ----------
const BANDA = { x: 520, ancho: 880 };                       // las frases caben en x 80–960
function dibuja(c: Ctx, t: number, d: Datos) {
  const rs = respira(t, .8);
  const cam = camara(t);
  // Corte de luz en el giro («fíjate qué raro»): la música baja y la lámpara también.
  const giro = ventana(t, q.fijate - .3, q.una - .3, .6, 1.2);
  const final = smooth(prog(t, q.fin + .1, DURACION - .2));
  fondo(c, t, { gx: (540 - cam.x * cam.z) * .5 + rs.x * 2, gy: (960 - cam.y * cam.z) * .5 + rs.y * 2, gs: Math.sqrt(cam.z), lampara: (1 - .3 * giro) * (1 - .7 * final), lx: 470, ly: 470 });
  c.save();
  c.translate(540, 960); c.rotate(rs.r); c.scale(rs.s, rs.s); c.translate(-540 + rs.x, -960 + rs.y);

  // ===== el estado: qué temperatura marca el termómetro y dónde va el punto =====
  const eu = eulerEn(d, t);
  let tauP = tauA(t), TP = Tex(tauP);
  const Tcafe0 = TP;                                                                        // el café, aunque el termómetro no haya subido
  if (t < 3) TP = lerp(TA, TP, 1 - Math.exp(-Math.max(0, t - AHORA0) * 3.4));            // el termómetro tarda en subir
  if (t > ESC0()) TP = escarba(t);
  const aEsc = ventana(t, q.dice - .3, q.una + .3, .3, .4);
  // Al nombrarla, el punto se va al punto de partida (0, 90) para resolverla.
  const aPartida = ease.inOutCubic(prog(t, q.ecdifE - .3, q.resolv));
  if (t > q.una + .3) { tauP = lerp(COL, 0, aPartida); TP = lerp(Tex(COL), T0, aPartida); }
  if (t > q.resolv) { tauP = eu.p.tau; TP = eu.p.T; }
  const tS = tauDesliza(t);
  if (t > q.instanteE) { tauP = lerp(60, 0, ease.inOutCubic(prog(t, q.instanteE, q.aqui - .25))); TP = Tex(tauP); }   // vuelve al punto de partida
  if (t > q.aqui - .15) { tauP = tS; TP = Tex(tS); }
  if (t > q.hermoso - .6) { tauP = 0; TP = T0; }
  const TF = TM;                                                                           // lo forense

  // ===== qué se ve =====
  const aTaza = (1 - smooth(prog(t, q.misma - .8, q.misma - .3))) + smooth(prog(t, q.casi - .3, q.casi + .5));
  const aTermo = (1 - smooth(prog(t, q.misma - .8, q.misma - .3))) * (1 - smooth(prog(t, q.casi - .6, q.casi)));
  const aTermoF = ventana(t, q.forenses + .4, q.casi - .6, .5, .5);        // entra cuando el cuerpo ya se fue
  const aGraf = ventana(t, q.recien + .1, q.casi - .4, .8, .8);
  const aLupa = ventana(t, q.sin - .25, q.hermoso - .3, .3, .45);
  const aFlechas = smooth(prog(t, q.rap1 - .1, q.rap1 + .4)) * (1 - smooth(prog(t, q.misma - .9, q.misma - .4)));
  const aPunto = ventana(t, q.recien + .5, q.una + .2, .5, .5) + ventana(t, q.ecdifE - .3, q.misma - .3, .3, .4);
  const aNivel = ventana(t, q.recien + .5, q.una, .5, .5) + ventana(t, q.resolv - .3, q.cadavez2 + .5, .3, .6);
  const Tvis = t > q.casi ? TA + 70 * Math.exp(-K * 240) : t < 3 ? Tcafe0 : TP;

  c.save(); aplica(c, cam);
  mesa(c, 1);
  // ===== la gráfica (detrás de la taza) =====
  if (aGraf > .01) {
    const hasta = t > q.aqui - .6 ? 60 + Math.max(0, tS + 120 - 60) : 60;
    const enHoras = smooth(prog(t, q.misma - .1, q.misma + .4)) * (1 - smooth(prog(t, q.forenses - .4, q.forenses)));
    const enMin = 1 - smooth(prog(t, q.misma - .6, q.misma - .2));
    const forense = smooth(prog(t, q.forenses, q.forenses + .45));
    const cuartoA = ventana(t, q.cuarto + .4, q.regla - .4, .5, .4);         // se presenta y se va antes del campo
    // El cuarto se dibuja de izquierda a derecha cuando la voz dice «en un cuarto a veinte».
    const traza = ease.inOutCubic(prog(t, q.cuarto - .1, q.veinte + .3));
    c.save(); c.beginPath(); c.rect(-200, 200, lerp(XT + 16, 3200, traza) + 200, 1200); c.clip();
    ejes(c, cam, aGraf * (1 - forense), hasta, cuartoA, { min: enMin, horas: enHoras });
    c.restore();

    // La curva que se va grabando (y luego se vuelve fantasma: «no dice la temperatura»).
    const fantasma = 1 - .88 * smooth(prog(t, q.noDice - .1, q.noDice + .6));
    const aRec = aGraf * fantasma * (1 - smooth(prog(t, q.una, q.una + .6)));
    curva(c, Tex, 0, grabadoHasta(t), aRec);

    // La tangente en el punto: la regla en ese instante.
    const aTan = ventana(t, q.mucha - .1, q.fijate - .2, .3, .4) + ventana(t, q.dice - .1, q.una + .4, .3, .4);
    tangente(c, tauP, TP, aTan * aGraf);
    if (aTan > .01) {
      const p = { x: Xm(tauP), y: Yt(TP) }, { ux, uy } = dirRegla(TP);
      const izq = tauP > 30;                                     // cerca del borde derecho, el rótulo va del otro lado
      const s = `${signo(ritmo(TP))}°/min`;
      let lx = p.x + 26 + ux * 60;
      const sobra = aPantalla(cam, lx + s.length * 26.4, 0).x - 950;   // va arriba del punto: correrlo a la izquierda no lo encima
      if (!izq && sobra > 0) lx -= Math.min(sobra, 70) / cam.z;
      texto(c, s, izq ? p.x - 60 : lx, izq ? p.y + 62 : p.y - 40 + uy * 30, mono(44), AGUA, aTan * aGraf, izq ? "center" : "left");
    }
    // La columna que deja el punto al subir y bajar: la regla a cada temperatura.
    if (t > ESC0() && t < q.una + 1) {
      const r = rangoEscarba(t);
      campo(c, t, aGraf * (1 - smooth(prog(t, q.una + .5, q.una + 1))), (j, tau) => (tau === COL ? 1 : 0) * 0, 0);
      for (let T = 25; T <= 90; T += 5) {
        if (T < r.lo - .5 || T > r.hi + .5) continue;
        const x = Xm(COL), y = Yt(T), { ux, uy } = dirRegla(T), L = 21;
        c.save(); c.globalAlpha = aGraf * .9; c.strokeStyle = AGUA; c.lineWidth = 3.4; c.lineCap = "round"; linea(c, x - ux * L, y - uy * L, x + ux * L, y + uy * L); c.restore();
      }
    }
    // El campo entero: «una ecuación así, que dice cómo cambia algo según cómo está».
    const aCampo = ventana(t, q.queDice - .3, q.instanteE + .1, .3, .6) * (1 - .55 * smooth(prog(t, q.resolv - .2, q.resolv + .3)))
      + ventana(t, q.basta, q.misma - .8, .3, .5) * .8;
    const barre = (j: number) => t > q.basta - .4 ? 1 : smooth(prog(t, q.queDice - .2 + j * .2, q.queDice + .1 + j * .2));
    const ola = (tau: number) => { const u = t - (q.sellama - .38) - tau * .012; return u > 0 ? Math.exp(-u * 3) * smooth(u * 10) : 0; };
    if (aCampo > .01) campo(c, t, aGraf * aCampo, (j, tau) => barre(j) * (1 + ola(tau) * .6), Math.max(...[0, 15, 30, 45].map(ola)) * .7);

    // Euler: pasos de 10, 5 y 1 minuto que siguen la regla y caen sobre la exacta.
    if (eu.fase >= 0 && t < q.aqui + .5) {
      const aE = aGraf * (1 - smooth(prog(t, q.instanteE, q.aqui)));
      const listas = [d.e10, d.e5, d.e1];
      for (let f = 0; f <= eu.fase; f++) {
        const pts = listas[f], hecho = f < eu.fase ? pts.length - 1 : eu.k, viejo = f < eu.fase ? .3 : 1;
        c.save(); c.globalAlpha = aE * viejo * (f === 2 ? 1 : 1); c.strokeStyle = rgba(BRASA, .85); c.lineWidth = f === 2 ? 5 : 4; c.lineJoin = "round";
        c.beginPath(); c.moveTo(Xm(pts[0].tau), Yt(pts[0].T));
        for (let i = 1; i <= Math.floor(hecho); i++) c.lineTo(Xm(pts[i].tau), Yt(pts[i].T));
        c.stroke();
        if (f < 2) for (let i = 0; i <= Math.floor(hecho); i++) { c.fillStyle = CREMA; c.beginPath(); c.arc(Xm(pts[i].tau), Yt(pts[i].T), 6, 0, 6.29); c.fill(); }
        c.restore();
        // El paso que se está dando: una flecha AGUA con la pendiente del punto de donde sale.
        if (f === eu.fase && hecho < pts.length - 1 && f < 2) {
          const i = Math.floor(hecho), a = pts[i], b = pts[i + 1], fr = hecho - i;
          flecha(c, Xm(a.tau), Yt(a.T), Xm(lerp(a.tau, b.tau, Math.max(fr, .15))), Yt(lerp(a.T, b.T, Math.max(fr, .15))), AGUA, 6, 22, aE);
        }
      }
      // La exacta aparece encima del último polígono: ya no se distinguen.
      curva(c, Tex, 0, 60, aGraf * smooth(prog(t, q.cada + .2, q.instanteE + .2)) * (1 - smooth(prog(t, q.aqui + .3, q.aqui + .6))), BRASA, 6, .22);
      const etq = ["paso: 10 min", "paso: 5 min", "paso: 1 min"][eu.fase];
      texto(c, etq, 970, 420, mono(44), AGUA, aE * ventana(t, q.resolv + .1, q.instanteE, .2, .4), "right");
    }
    // «Se desliza hacia los veinte»: la exacta, larga, y el punto que baja cada vez más despacio.
    const aDes = ventana(t, q.aqui - .3, q.hermoso - .3, .3, .2);
    if (aDes > .01) curva(c, Tex, 0, hasta, aGraf * aDes, BRASA, 6, .22);

    // «No hace falta ver el futuro»: un velo sobre lo que todavía no pasa, que se levanta cuando la curva ya está decidida.
    const lanza = ease.inOutCubic(prog(t, q.ylacurva - .05, q.ylacurva + .75));
    const aVelo = ventana(t, q.noHace - .1, q.decididaE, .5, .6) * (1 - lanza * .9);
    if (aVelo > .01) {
      const x0 = Xm(4) + (1 - ease.outCubic(prog(t, q.noHace - .1, q.noHace + .5))) * 620;
      const g = c.createLinearGradient(x0, 0, x0 + 90, 0); g.addColorStop(0, "rgba(10,9,8,0)"); g.addColorStop(1, "rgba(10,9,8,0.93)");
      c.save(); c.globalAlpha = aVelo * aGraf; c.fillStyle = g; c.fillRect(x0, 340, 1400, Y20 - 340 - 4);
      texto(c, "futuro", Math.max(x0 + 300, 700), 760, serif(80, true), rgba(CREMA, .5), 1 - smooth(prog(t, q.ylacurva - .45, q.ylacurva - .1)), "center"); c.restore();   // se va antes de que la curva lo cruce
    }
    // La curva entera, decidida por la regla y el punto de partida; y otras, desde otros puntos de partida.
    const aDec = ventana(t, q.ylacurva - .1, q.forenses - .3, .1, .4);
    if (aDec > .01) {
      curva(c, Tex, 0, 60 * lanza, aGraf * aDec, BRASA, 6, .22);
      [72, 55, 40].forEach((T0b, i) => {
        const k = ease.inOutCubic(prog(t, q.entera + i * .22, q.entera + .6 + i * .22));
        const f = (tau: number) => TA + (T0b - TA) * Math.exp(-K * tau);
        curva(c, f, 0, 60 * k, aGraf * aDec * .5 * (1 - smooth(prog(t, q.misma - .5, q.misma))), BRASA, 3, 0);
        punto(c, Xm(0), Yt(T0b), aGraf * aDec * smooth(prog(t, q.entera + i * .22 - .1, q.entera + i * .22 + .1)) * .7 * (1 - smooth(prog(t, q.misma - .5, q.misma))), 7);
      });
    }
    // El medicamento: la misma curva, con 100% arriba y la mitad cada 4 h.
    if (enHoras > .01) {
      const marca = (h: number, ini: number) => {
        const tau = h * MIN_POR_H, a = enHoras * aGraf * smooth(prog(t, ini, ini + .25)), x = Xm(tau), y = Yt(Tex(tau));
        punto(c, x, y, a, 8);
        texto(c, `${(100 * Math.exp(-K * tau)).toFixed(h > 8 ? 1 : 0)}%`, h > 8 ? x - 14 : x + 14, h > 8 ? y + 52 : y - 26, mono(40), CREMA, a, h > 8 ? "right" : "left");   // 12.5%: debajo, la curva le pasaba encima
      };
      marca(0, q.misma); marca(4, q.calcula); marca(8, q.medicamento - .1); marca(12, q.medicamento + .35);
      const hP = ease.inOutCubic(prog(t, q.calcula - .2, q.sangreE)) * 12 * MIN_POR_H;
      punto(c, Xm(hP), Yt(Tex(hP)), enHoras * aGraf * ventana(t, q.calcula - .2, q.sangreE + .2, .2, .3), 12);
    }
    // Lo forense: un termómetro marca 30°, y la curva se recorre hacia atrás hasta los 37° de un cuerpo.
    if (forense > .01) {
      const a = forense * aGraf;
      const YF = YForense, PXH = 64, XF = (s: number) => XC0 + s * PXH;
      c.save(); c.globalAlpha = a;
      c.strokeStyle = rgba(CREMA, .5); c.lineWidth = 3; c.setLineDash([16, 12]); linea(c, XT + 16, Y20, 962, Y20); c.setLineDash([]);
      texto(c, "cuarto · 20°", XC0 + 10, Y20 - 22, mono(40), rgba(CREMA, .7), 1, "left");
      for (const [T, s] of [[37, ""], [30, ""]] as const) { c.strokeStyle = rgba(CREMA, .25); c.lineWidth = 2; c.setLineDash([6, 10]); linea(c, XC0 - 20, YF(T), 962, YF(T)); c.setLineDash([]); texto(c, `${T}°${s}`, XC0 - 30, YF(T) + 14, mono(40), rgba(CREMA, .75), 1, "right"); }
      const atras = ease.inOutCubic(prog(t, q.forenses + .25, q.alguienE - .1));
      const s0 = SF * (1 - atras);
      c.beginPath(); const n = 60;
      for (let i = 0; i <= n; i++) { const s = lerp(SF, s0, i / n), y = YF(TA + (TC - TA) * Math.exp(-KF * s)); if (i === 0) c.moveTo(XF(s), y); else c.lineTo(XF(s), y); }
      c.strokeStyle = rgba(BRASA, .2); c.lineWidth = 24; c.stroke(); c.strokeStyle = BRASA; c.lineWidth = 6; c.setLineDash([22, 12]); c.stroke(); c.setLineDash([]);
      c.restore();
      punto(c, XF(SF), YF(TM), a * .8, 10);
      punto(c, XF(s0), YF(TA + (TC - TA) * Math.exp(-KF * s0)), a, 12);
      texto(c, "ahora", XF(SF) + 22, YF(TM) - 30, mono(40), rgba(CREMA, .75), a, "left");
      // Cuánto tiempo atrás: un corchete bajo la curva que se abre con ella.
      const aH = a * smooth(prog(t, q.forenses + .3, q.forenses + .6)), yb = YF(TM) + 80, xa = XF(s0);
      if (aH > .01) {
        c.save(); c.globalAlpha = aH; c.strokeStyle = rgba(CREMA, .75); c.lineWidth = 3;
        linea(c, xa, yb, XF(SF), yb); linea(c, xa, yb - 12, xa, yb + 12); linea(c, XF(SF), yb - 12, XF(SF), yb + 12); c.restore();
        texto(c, `≈ ${(SF - s0).toFixed(1)} h antes`, (xa + XF(SF)) / 2, yb + 62, mono(44), CREMA, aH * clamp((XF(SF) - xa) / 120), "center");
      }
      reloj(c, 800, 1350, 120, 7 - SF * atras, a);
    }
    // El punto, unido al termómetro por una línea a su altura.
    if (aPunto > .01 && aLupa < .99) {
      const x = Xm(tauP), y = Yt(TP);
      if (aNivel > .01) { c.save(); c.globalAlpha = aNivel * aGraf * .55; c.strokeStyle = CREMA; c.lineWidth = 2; c.setLineDash([6, 9]); linea(c, XT + 20, y, x - 16, y); c.restore(); }
      punto(c, x, y, aPunto * aGraf);
      // El reloj de la taza: en qué minuto va.
      const aMin = ventana(t, q.pierde - .2, q.regla - .1, .3, .4);
      if (aMin > .01) { c.save(); c.globalAlpha = aMin * aGraf; c.strokeStyle = rgba(CREMA, .8); c.lineWidth = 3; linea(c, x, Y20 - 10, x, Y20 + 24); c.restore(); const sm = `${Math.floor(tauP)} min`, sobra = aPantalla(cam, x + sm.length * 13.2, 0).x - 960;   // nunca pasa de x 960
        texto(c, sm, sobra > 0 ? x - sobra / cam.z : x, Y20 + 118, mono(44), CREMA, aMin * aGraf * smooth(prog(tauP, 16, 22)), "center"); }   // antes, ahí pasan las flechas
    }
  }

  // ===== la regla en el termómetro: la diferencia con el cuarto, y la flecha que mide lo mismo =====
  const aCorchete = ventana(t, q.cuanto - .1, q.fijate - .3, .3, .4);
  if (aCorchete > .01) {
    const x = XT + 48, y0 = Yt(TP), y1 = Y20, vuelve = smooth(prog(t, q.mucha - .1, q.mucha + .3));
    c.save(); c.globalAlpha = aCorchete; c.lineCap = "round";
    if (vuelve < .99) {
      c.globalAlpha = aCorchete * (1 - vuelve); c.strokeStyle = CREMA; c.lineWidth = 4;
      const k = ease.outCubic(prog(t, q.cuanto - .1, q.cuanto + .5));
      const ya = lerp(y1, y0, k); linea(c, x, y1, x, ya); linea(c, x - 12, y1, x + 12, y1); linea(c, x - 12, ya, x + 12, ya);
    }
    c.restore();
    if (vuelve > .01) flecha(c, x, y0, x, y1, AGUA, 7, 26, aCorchete * vuelve);
    texto(c, grados(TP - TA), x + 24, (y0 + y1) / 2 + 14, mono(44), CREMA, aCorchete * smooth(prog(t, q.cuanto + .2, q.cuanto + .5)), "left");
  }

  // ===== la taza =====
  const tv = t - 1.4 * ease.inOutCubic(prog(t, q.recien - .45, q.recien + .25));     // el vapor también se rebobina
  plato(c, aTaza);
  tazaAtras(c, t, aTaza, t - AHORA0);
  if (aTermo > .01) {
    const cae = -900 * (1 - ease.inCubic(prog(t, .05, AHORA0)));
    const sube = t > q.casi - 1 ? -ease.inCubic(prog(t, q.casi - .9, q.casi)) * 1200 : 0;
    bajoCabecera(c, d, (g) => termometro(g, t, TP, aTermo * (aLupa > .99 ? 0 : 1), cam, {
      dy: cae + sube, etiquetas: 1, tag: smooth(prog(t, AHORA0 + .6, AHORA0 + 1.1)),
      r90: ventana(t, q.noventa - .1, q.cuarto, .2, .4), r20: ventana(t, q.veinte - .1, q.pierde, .2, .4),
    }));
  }
  salpica(c, t - AHORA0, aTaza);
  tazaFrente(c, aTaza);
  const fv = (Tvis - 30) / 50, av = aTaza * (1 - aLupa);
  if (fv * av > .01) bajoCabecera(c, d, (g) => vapor(g, tv, CUP.x, CUP.y + 2, fv, av));
  flechasCalor(c, t, Tvis, aFlechas * (1 - aLupa) * aTaza, smooth(prog(cam.z, 1.12, 1.2)) * (t < q.recien ? 1 : 0));
  // Lo forense: solo el termómetro, sin taza.
  if (aTermoF > .01) termometro(c, t, TF, aTermoF, cam, { yB: CUP.y - 20, bulbo: true, tag: 1, etiquetas: 1, Y: YForense, tope: YForense(41.6), rango: [12, 41] });
  // El medicamento: un cuerpo genérico.
  silueta(c, t, ventana(t, q.misma + .2, q.sangreE, .5, .35), Math.exp(-K * ease.inOutCubic(prog(t, q.calcula - .2, q.sangreE)) * 12 * MIN_POR_H));
  c.restore();

  // ===== «cada vez más despacio»: la lectura grande, cuyos dígitos se frenan solos =====
  const aLec = ventana(t, q.aqui + 1.6, q.sin - .3, .4, .3);              // cuando la curva ya bajó y dejó libre la parte de arriba
  if (aLec > .01) {
    const T = Tex(tS);
    c.save(); c.globalAlpha = aLec;
    c.font = mono(150); c.textAlign = "right"; c.textBaseline = "alphabetic"; c.fillStyle = BRASA; c.fillText(T.toFixed(2), 860, 640);
    c.font = mono(60); c.textAlign = "left"; c.fillStyle = rgba(BRASA, .7); c.fillText("°C", 872, 640);
    c.font = mono(44); c.textAlign = "right"; c.fillStyle = AGUA; c.fillText(`${signo(ritmo(T), 2)} °C/min`, 860, 730);
    c.font = mono(44); c.textAlign = "right"; c.fillStyle = rgba(CREMA, .65); c.fillText(`${Math.floor(tS)} min`, 860, 470);
    c.restore();
  }

  // ===== la lupa sobre el 20 =====
  lupa(c, d, t, aLupa);

  // ===== frases =====
  // Arranque: a la derecha de la taza, en dos renglones.
  const dx = 760, an = 400;                                  // 560–960: dentro de 64–976
  frase(c, t, .3, q.mas - .3, ["tu café"], 640, 90, { x: dx, ancho: an });
  frase(c, t, .45, q.mas - .3, [{ s: "se enfría", it: true }], 750, 90, { x: dx, ancho: an });
  frase(c, t, q.isaac - .1, q.ley - .5, ["Isaac Newton"], 640, 84, { x: dx, ancho: an });
  frase(c, t, q.isaac + .15, q.ley - .5, [{ s: "1701", mono: true, color: rgba(CREMA, .7) }], 730, 64, { x: dx, ancho: an });
  frase(c, t, q.ley, q.note - .4, ["su ley no es"], 640, 80, { x: dx, ancho: an });
  frase(c, t, q.ley + .25, q.note - .4, [{ s: "la que crees", it: true }], 740, 80, { x: dx, ancho: an });
  frase(c, t, q.tempQ - .15, q.tedice - .4, ["¿qué temperatura"], 640, 72, { x: dx, ancho: an });
  frase(c, t, q.tempQ + .05, q.tedice - .4, ["va a tener?"], 730, 72, { x: dx, ancho: an });
  const tacha = ease.outCubic(prog(t, q.tenerE + .05, q.tenerE + .4)) * ventana(t, q.tenerE + .05, q.tedice - .4, .01, .3);   // en la pausa, después de «tener»
  if (tacha > .01) { c.save(); c.globalAlpha = tacha; c.strokeStyle = CREMA; c.lineWidth = 6; c.lineCap = "round"; linea(c, dx - 200, 690, dx - 200 + 400 * tacha, 690 - 40 * tacha); c.restore(); }
  frase(c, t, q.tedice - .1, q.recien - .5, ["te dice qué tan"], 640, 76, { x: dx, ancho: an });
  frase(c, t, q.rap1 + .1, q.recien - .5, [{ s: "rápido se enfría", it: true, color: AGUA }], 740, 76, { x: dx, ancho: an });
  // Con la gráfica: arriba, en la banda libre.
  const Y = 292;
  frase(c, t, q.pierde - .1, q.ya - .4, ["pierde calor ", { s: "rapidísimo", it: true, color: AGUA }], Y, 76, BANDA);
  frase(c, t, q.ya - .1, q.cadavez - .4, ["ya tibio, ", { s: "apenas", it: true, color: AGUA }, " se enfría"], Y, 76, BANDA);
  frase(c, t, q.cadavez - .1, q.regla - .4, [{ s: "cada vez más lento", it: true, color: AGUA }], Y, 76, BANDA);
  frase(c, t, q.regla - .1, q.cuanto - .45, ["la ", { s: "regla", it: true }], Y, 96, BANDA);
  frase(c, t, q.cuanto - .1, q.mucha - .45, ["depende de la ", { s: "diferencia", it: true }], Y, 80, BANDA);
  frase(c, t, q.mucha - .1, q.poca - .45, ["mucha diferencia: ", { s: "rápido", it: true, color: AGUA }], Y, 80, BANDA);
  frase(c, t, q.poca - .1, q.fijate - .3, ["poca diferencia: ", { s: "despacio", it: true, color: AGUA }], Y, 80, BANDA);
  frase(c, t, q.noDice - .1, q.dice - .45, ["no dice la ", { s: "temperatura", it: true }], Y, 80, BANDA);
  frase(c, t, q.dice - .1, q.una - .4, [{ s: "cómo cambia", it: true, color: AGUA }, " según la ", { s: "temperatura", it: true }], Y, 74, BANDA);
  frase(c, t, q.sellama - .1, q.resolv - .45, [{ s: "ecuación diferencial", it: true }], Y + 10, 104, BANDA);
  frase(c, t, q.resolv - .1, q.aqui - .45, ["encontrar la ", { s: "curva", it: true }, " que la obedece"], Y, 74, BANDA);
  frase(c, t, q.aqui - .1, q.sin - .45, ["se desliza hacia los ", { s: "20°", it: true }], Y, 80, BANDA);
  frase(c, t, q.sin - .1, q.hermoso - .45, [{ s: "sin llegar nunca", it: true }], Y, 92, BANDA);
  frase(c, t, q.noHace - .1, q.basta - .45, ["no hace falta ver el ", { s: "futuro", it: true, color: CREMA }], Y, 76, BANDA);
  frase(c, t, q.basta - .1, q.ylacurva - .45, ["la ", { s: "regla", it: true, color: AGUA }, " y el ", { s: "punto de partida", it: true }], Y, 76, BANDA);
  frase(c, t, q.ylacurva - .1, q.misma - .45, ["la curva ya está ", { s: "decidida", it: true }], Y, 80, BANDA);
  frase(c, t, q.misma - .1, q.forenses - .45, ["un ", { s: "medicamento", it: true }, " en la sangre"], Y, 80, BANDA);
  frase(c, t, q.forenses - .1, q.casi - .6, ["hacia atrás: ¿a qué ", { s: "hora", it: true }, "?"], Y, 76, BANDA);

  // ===== el renglón =====
  const aZ = smooth(prog(t, q.casi - .2, q.casi + .3));
  if (aZ > .01) {
    const RENGLON: Trazo[] = [
      { s: "dT/dt", color: AGUA }, { s: " = ", it: false }, { s: "−k ", it: true }, { s: "(", it: false }, { s: "T", color: BRASA }, { s: " − 20", it: false }, { s: ")", it: false },
    ];
    const yR = 720;
    const cajas = renglon(c, t, q.casi - .1, q.asiE + .2, RENGLON, yR, 118, aZ);
    if (cajas.length) {
      const es = ventana(t, q.noCon, q.con - .1, .2, .5), cambia = smooth(prog(t, q.con - .1, q.con + .5));
      const a = cajas[4], b = cajas[0];
      luz(c, (a.x0 + a.x1) / 2, yR - 40, 110, BRASA, .5 * es);
      luz(c, (b.x0 + b.x1) / 2, yR - 40, 220 + Math.sin(t * 3) * 20, AGUA, .45 * cambia);
      if (cambia > .01) { c.save(); c.globalAlpha = cambia * (1 - .5 * final); c.strokeStyle = AGUA; c.lineWidth = 4; c.lineCap = "round"; linea(c, b.x0, yR + 92, b.x0 + (b.x1 - b.x0) * ease.outCubic(cambia), yR + 92); c.restore(); }
    }
    frase(c, t, q.noCon - .1, q.con - .45, ["no con lo que ", { s: "es", it: true }], 900, 80, BANDA);
    frase(c, t, q.con - .1, DURACION + 1, ["con cómo ", { s: "cambia", it: true, color: AGUA }], 900, 92, BANDA);
  }
  c.restore();

  vineta(c, 1);
  const fin = 1 - smooth(prog(t, DURACION - 1.2, DURACION - .1));
  cabecera(c, t, 12, DURACION, smooth(prog(t, .2, .8)) * fin);
  if (fin < 1) { c.fillStyle = `rgba(0,0,0,${(1 - fin) * .85})`; c.fillRect(0, 0, 1080, 1920); }
}

export const Pieza: React.FC = () => <Lienzo dibuja={dibuja} preparar={prepara} fondo={FONDO} />;
