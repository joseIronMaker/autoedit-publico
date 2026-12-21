// Capítulo 2 de «Cálculo, el idioma del cambio»: Aquiles y la tortuga.
// Un ánfora de figuras negras gira en su torno: en el friso, Aquiles corre detrás de la tortuga y nunca la alcanza (es una
// pintura). El friso se desenrolla y se vuelve la pista: Aquiles corre 100 m y la tortuga avanza 10; la lupa de Zenón
// aumenta ×10 y la escena queda IGUAL que antes (10 m, 1 m, 10 cm, 1 cm…): la paradoja es un acercamiento que no se acaba.
// Luego los tramos (BRASA: la cantidad que se suma) caen a un riel de piedra y se pegan a una estela en 111.1̄ m = 1000/9,
// que no pasan nunca. Con el tiempo pasa igual: a 10 m/s, 10 s + 1 s + 0.1 s + … = 11.1̄ s; en la carrera de verdad
// Aquiles la alcanza justo encima de la estela y la rebasa. Lo que se mueve (la tortuga que avanza, el pulso que corre)
// va en AGUA. Renglón final: 100 + 10 + 1 + … = 111.1̄.
import React from "react";
import { azar, caida, resorte } from "../../kit";
import { cue, Lienzo, mono, serif } from "../../marca";
import type { Trazo } from "../calculo";
import { AGUA, BRASA, cabecera, clamp, CREMA, ease, FONDO, fondo, frase, lerp, lectura, luz, prog, renglon, respira, rgba, smooth, vineta } from "../calculo";
import palabras from "./palabras.json";
import duracion from "./duracion.json";

export const DURACION = duracion.dur;
const pal = palabras as { w: string; s: number; e: number }[];
const T = cue(pal);
type Ctx = CanvasRenderingContext2D;
const tras = (f: string, k: number) => pal[T(f).i + k];   // la palabra k lugares después del inicio de la frase

const iPunto = T("punto uno uno uno").i;
const q = {
  griego: T("un filósofo griego").s, corredor: T("el corredor").s, jamas: T("jamás alcanza").s, tortE: T("a una tortuga").e,
  aqui: T("aquiles le da").s, cien: T("cien metros de ventaja").s, ventE: T("de ventaja").e,
  c0: T("corre esos cien").s, rato: T("pero en ese rato").s, t0: T("la tortuga avanzó diez").s, d0: tras("la tortuga avanzó diez", 3).s,
  c1: T("aquiles corre esos diez").s, t1: T("la tortuga ya avanzó").s, u1: tras("la tortuga ya avanzó", 4).s,
  c2: T("corre ese metro").s, t2: T("la tortuga diez centímetros").s, cm2: T("diez centímetros").s,
  vez: T("vez que aquiles llega").s, donde: T("donde estaba la tortuga").s, ella: T("ella ya no").s, ahi: T("no está ahí").e,
  son: T("son infinitos tramos").s, tramos: T("tramos").s, nadie: T("y nadie termina").s, osi: T("o sí").s, osiE: T("o sí").e,
  suma: T("súmalos").s, p0: T("cien más diez").s, p1: tras("cien más diez", 2).s, p2: tras("diez más uno", 2).s, p3: T("décimo").s,
  ciento: T("ciento once punto").s, p4: pal[iPunto + 2].s, p5: pal[iPunto + 3].s,
  nunca: T("y los unos nunca").s, acaban: T("se acaban").e,
  tampoco: T("pero tampoco").s, pasan: T("pasan de ahí").s, ahi2: T("pasan de ahí").e,
  pedazos: T("infinitos pedazos que caben").s, caben: T("que caben").s, dist: T("una distancia").s, termina: T("sí se termina").e,
  tiempo: T("el tiempo pasa").s, cadaT: T("cada tramo dura").s, tramoT: T("tramo dura").s, dura: T("dura menos").s, menos: T("menos y la suma").s,
  ysuma: T("y la suma de los tiempos").s, tambien: T("también se acaba").s, acaba: T("también se acaba").e,
  alcanza: T("aquiles alcanza").s, ciento2: T("ciento once metros").s, noveno: T("noveno").e, rebasa: T("y la rebasa").s, rebasaE: T("y la rebasa").e,
  ese: T("ese número al que").s, acerca: T("se acerca").s, sin: T("sin pasarse nunca").s, llama: T("se llama límite").s, limite: T("límite").s, limiteE: T("límite").e,
  zenon: T("zenón tenía razón").s, pasos: T("son infinitos pasos").s, equivoco: T("se equivocó").s, nuncaT: T("que nunca termina").s, nuncaTE: T("que nunca termina").e,
  idea: T("sin esa idea").s, calc: T("el cálculo", T("sin esa idea").i).s,
  porque: T("porque el cálculo").s, partir: T("partir algo").s, ped2: T("infinitos pedazos y aun").e, aun: T("y aun así").s, llegar: T("llegar").s, llegarE: T("llegar").e,
};

// ---------- la carrera: Aquiles a 10 m/s, la tortuga a 1 m/s, 100 m de ventaja ----------
const L = 1000 / 9;                              // m: donde la alcanza (100 + 10 + 1 + …)
const X0 = 220, S = 5.3, XL = X0 + L * S;        // friso plano: el metro 0 en x=220, 5.3 px por metro; XL = 808.9
const X = (m: number) => X0 + S * m;
const LARGOS: [string, string][] = [["100", "m"], ["10", "m"], ["1", "m"], ["10", "cm"], ["1", "cm"], ["1", "mm"], ["0.1", "mm"], ["10", "µm"], ["1", "µm"], ["0.1", "µm"], ["10", "nm"], ["1", "nm"]];

// ---------- el vaso y su friso ----------
const CS = 3456, HS = 500, RS = CS / (2 * Math.PI), G = 1.8;   // la tira del friso (vuelta entera), su radio y su aumento
const PY = 300, PC = PY + HS / 2, SUELO = 468;                   // friso plano en y 300-800; línea de suelo en la tira
const RB = PY + HS, RY = 1060;                                    // banda de la regla (800-870) y ranura del riel
const U0 = CS / 2, VF = .72;                                      // frente del vaso desenrollado; tamaño del vaso al final
const tiraX = (x: number) => U0 + (x - 540);                      // x del friso plano → x en la tira
const TINTA = "#16100D", BARRO = "#B47B52", INCISO = "#C9946A";
const AQ = 380, TO = 150;                                         // alto de Aquiles y largo de la tortuga, en la tira

// ---------- los tramos de Zenón: corre, y la lupa aumenta ×10 ----------
type Paso = { n: number; a: number; b: number; c: number };
const PASOS: Paso[] = (() => {
  const P: Paso[] = [
    { n: 0, a: q.c0 - .12, b: q.t0 + .1, c: q.c1 - .1 },
    { n: 1, a: q.c1 - .1, b: q.t1 + .05, c: q.c2 - .1 },
    { n: 2, a: q.c2 - .1, b: q.t2 + .05, c: q.vez - .95 },
  ];
  // Cada vez más rápido: ocho tramos más (10 cm … 10 nm) que llenan «cada vez que Aquiles llega… ella ya no está ahí».
  const t0 = q.vez - .95, t1 = q.son - .18, r = .85, N = 8;
  let d = (t1 - t0) * (1 - r) / (1 - r ** N), t = t0;
  for (let n = 3; n < 3 + N; n++) { P.push({ n, a: t, b: t + d * .55, c: t + d }); t += d; d *= r; }
  return P;
})();
const G0 = q.son - .18, G1 = q.son + 1.9;          // la lupa se retira: todos los tramos a la vista
const NFIN = PASOS[PASOS.length - 1].n + 1;
const corre = (x: number) => lerp(x, smooth(x), .45);

function zen(t: number) {
  if (t < PASOS[0].a) return { n: 0, u: 0, Z: 0 };
  for (const p of PASOS) {
    if (t < p.b) return { n: p.n, u: corre(prog(t, p.a, p.b)), Z: p.n };
    if (t < p.c) return { n: p.n, u: 1, Z: p.n + ease.inOutCubic(prog(t, p.b, p.c)) };
  }
  return { n: NFIN, u: 0, Z: NFIN * (1 - ease.inOutCubic(prog(t, G0, G1))) };
}
/** x en pantalla del borde izquierdo del tramo k (el tramo k mide 100·10⁻ᵏ m y termina donde empieza el k+1). */
const xk = (k: number, Z: number) => XL - L * S * 10 ** (Z - k);

// ---------- la carrera de verdad (misma velocidad para el pulso del tiempo y para el friso) ----------
const TL0 = q.alcanza - .25, TLC = q.ciento2 + .12, KL = (L / 10) / (TLC - TL0);   // segundos de carrera por segundo de video
const TK1 = q.acaba + .08, TK0 = TK1 - (L / 10) / KL;
function tau(t: number) { return t < TLC ? Math.max(0, t - TL0) * KL : L / 10 + (t - TLC) * 1.15; }

// ---------- giro del vaso ----------
const TB0 = q.aqui - .35, TB1 = q.cien + .2;      // se desenrolla
const TN0 = q.zenon - .55, TN1 = q.pasos + .35;   // se vuelve a enrollar
function actividad(t: number) {
  let a = 1 - smooth(prog(t, q.aqui - .2, TB1 - .3));
  for (const p of PASOS) a = Math.max(a, smooth(prog(t, p.a - .12, p.a + .06)) * (1 - smooth(prog(t, p.b - .1, p.b + .06))));
  a = Math.max(a, smooth(prog(t, TL0 - .1, TL0 + .08)) * lerp(1, .32, smooth(prog(t, TLC, TLC + .3))) * (1 - smooth(prog(t, q.rebasaE + .3, q.rebasaE + .9))));
  a = Math.max(a, smooth(prog(t, TN0, TN0 + .8)) * (1 + .35 * smooth(prog(t, q.partir, q.partir + .5))) * (1 - smooth(prog(t, q.llegarE + .1, q.llegarE + 1.1))));
  return a;
}
const vHook = (t: number) => smooth(prog(t, 0, 1.1)) * (1 - smooth(prog(t, 8.6, TB1)));
const vFin = (t: number) => smooth(prog(t, TN0, TN0 + 2)) * lerp(1, .22, smooth(prog(t, q.llegar - 2.2, q.llegarE + .3))) + .75 * smooth(prog(t, q.llegarE + .2, q.llegarE + 1.1));   // llegó: el vaso sigue girando

type Mundo = {
  tira: HTMLCanvasElement; tg: CanvasRenderingContext2D; patBarro: CanvasPattern; piedra: HTMLCanvasElement;
  perfil: Float32Array; faseA: Float32Array; offH: Float32Array; offN: Float32Array; dt: number; sombra: HTMLCanvasElement; brillo: HTMLCanvasElement;
};
const DT = 1 / 200;
function integra(f: (t: number) => number, n: number) {
  const a = new Float32Array(n); let s = 0;
  for (let i = 1; i < n; i++) { s += f((i - .5) * DT) * DT; a[i] = s; }
  return a;
}
const muestra = (a: Float32Array, t: number) => { const x = clamp(t / DT, 0, a.length - 1.001), i = Math.floor(x); return lerp(a[i], a[i + 1], x - i); };

function prepara(): Mundo {
  const n = Math.ceil((DURACION + 1) / DT);
  // Barro cocido: ruido fino y manchas grandes.
  const rb = document.createElement("canvas"); rb.width = rb.height = 256;
  const gb = rb.getContext("2d")!, r = azar(77), img = gb.createImageData(256, 256);
  const manchas = Array.from({ length: 81 }, () => r());
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    const fx = x / 32, fy = y / 32, ix = Math.floor(fx) % 8, iy = Math.floor(fy) % 8, ax = fx % 1, ay = fy % 1;
    const m0 = lerp(manchas[iy * 9 + ix], manchas[iy * 9 + ix + 1], smooth(ax)), m1 = lerp(manchas[(iy + 1) * 9 + ix], manchas[(iy + 1) * 9 + ix + 1], smooth(ax));
    const v = (lerp(m0, m1, smooth(ay)) - .5) * 16 + (r() - .5) * 14, i = (y * 256 + x) * 4;
    img.data[i] = 180 + v; img.data[i + 1] = 123 + v * .8; img.data[i + 2] = 82 + v * .6; img.data[i + 3] = 255;
  }
  gb.putImageData(img, 0, 0);
  const tira = document.createElement("canvas"); tira.width = CS; tira.height = HS;
  const tg = tira.getContext("2d")!;
  const patBarro = tg.createPattern(rb, "repeat")!;
  // Piedra del riel y de la estela: mármol gastado.
  const piedra = document.createElement("canvas"); piedra.width = piedra.height = 256;
  const gp = piedra.getContext("2d")!, ip = gp.createImageData(256, 256), r2 = azar(5);
  for (let i = 0; i < 256 * 256; i++) { const v = 150 + (r2() - .5) * 22; ip.data[i * 4] = v + 4; ip.data[i * 4 + 1] = v; ip.data[i * 4 + 2] = v - 6; ip.data[i * 4 + 3] = 255; }
  gp.putImageData(ip, 0, 0);
  // Perfil del ánfora (medio ancho por cada unidad de alto), con Catmull-Rom sobre los puntos de control.
  const P = [[0, 150], [20, 160], [42, 124], [62, 112], [150, 114], [200, 132], [232, 190], [268, 250], [310, 292], [380, 312], [450, 312], [520, 296], [600, 256], [690, 196], [770, 136], [830, 108], [880, 104], [902, 140], [930, 160], [965, 154]];
  const perfil = new Float32Array(966);
  for (let s = 0; s < P.length - 1; s++) {
    const p0 = P[Math.max(0, s - 1)], p1 = P[s], p2 = P[s + 1], p3 = P[Math.min(P.length - 1, s + 2)];
    for (let y = p1[0]; y <= p2[0]; y++) {
      const k = (y - p1[0]) / (p2[0] - p1[0]), k2 = k * k, k3 = k2 * k;
      perfil[y] = .5 * (2 * p1[1] + (-p0[1] + p2[1]) * k + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * k2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * k3);
    }
  }
  const faseA = integra((t) => actividad(t), n);
  const fH = integra(vHook, n), fN = integra(vFin, n);
  const offH = new Float32Array(n), offN = new Float32Array(n);
  const FH = muestra(fH, TB1), FN = muestra(fN, q.llegar + .4) - muestra(fN, TN0);
  const fN0 = muestra(fN, TN0);
  for (let i = 0; i < n; i++) {
    offH[i] = (2 * CS - 320) * (1 - Math.min(fH[i], FH) / FH);            // dos vueltas: arranca con Aquiles al frente
    offN[i] = -2 * CS * (fN[i] - fN0) / FN;                                 // dos vueltas al final: llega al frente en «llegar»
  }
  // Sombra cilíndrica y brillo del barniz, una vez, en coordenadas del vaso (se escalan con él: sin escalones).
  const sombra = document.createElement("canvas"); sombra.width = 700; sombra.height = 966;
  const brillo = document.createElement("canvas"); brillo.width = 700; brillo.height = 966;
  const gs = sombra.getContext("2d")!, gl = brillo.getContext("2d")!;
  const barro = (yy: number) => (yy >= 292 && yy < 582) || (yy >= 610 && yy < 762) || (yy >= 942 && yy < 950);
  for (let yy = 0; yy < 966; yy++) {
    const w = perfil[yy];
    if (!(yy >= 296 && yy < 578)) {
      const g = gs.createLinearGradient(350 - w, 0, 350 + w, 0);
      g.addColorStop(0, "rgba(4,3,2,0.82)"); g.addColorStop(.13, "rgba(4,3,2,0.46)"); g.addColorStop(.3, "rgba(4,3,2,0.06)");
      g.addColorStop(.58, "rgba(4,3,2,0.22)"); g.addColorStop(.85, "rgba(4,3,2,0.62)"); g.addColorStop(1, "rgba(4,3,2,0.88)");
      gs.fillStyle = g; gs.fillRect(0, yy, 700, 1);
    }
    if (!barro(yy)) {
      const xc = 350 - .44 * w, r0 = .11 * w;
      const g = gl.createLinearGradient(xc - r0, 0, xc + r0, 0);
      g.addColorStop(0, "rgba(255,240,222,0)"); g.addColorStop(.5, "rgba(255,240,222,0.13)"); g.addColorStop(1, "rgba(255,240,222,0)");
      gl.fillStyle = g; gl.fillRect(xc - r0, yy, r0 * 2, 1);
    }
  }
  return { tira, tg, patBarro, piedra, perfil, faseA, offH, offN, dt: DT, sombra, brillo };
}

// ---------- utilidades ----------
function ventana(t: number, a: number, b: number, fi = .35, fo = .35) { return smooth(prog(t, a - fi, a)) * (1 - smooth(prog(t, b, b + fo))); }
function linea(c: Ctx, ax: number, ay: number, bx: number, by: number) { c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.stroke(); }
/** Un miembro: dos círculos unidos por sus tangentes (muslo, brazo, cuello). */
function miembro(c: Ctx, ax: number, ay: number, ra: number, bx: number, by: number, rb: number) {
  const dx = bx - ax, dy = by - ay, d = Math.max(Math.hypot(dx, dy), 1e-3), an = Math.atan2(dy, dx), k = Math.asin(clamp((ra - rb) / d, -.99, .99));
  c.beginPath(); c.arc(ax, ay, ra, an + Math.PI / 2 + k, an + 3 * Math.PI / 2 - k); c.arc(bx, by, rb, an - Math.PI / 2 - k, an + Math.PI / 2 + k); c.closePath(); c.fill();
}

// ---------- las figuras negras ----------
/** Aquiles corriendo con casco de cresta y escudo. x: su frente (la cadera + 2 cabezas); h: alto de pie. */
function aquiles(c: Ctx, x: number, suelo: number, h: number, fase: number, alfa = 1) {
  if (alfa <= .01) return;
  const u = h / 8, lean = .2, dir = [Math.sin(lean), -Math.cos(lean)];
  const bob = -Math.abs(Math.cos(fase)) * .2 * u;
  const hx = x - 2 * u, hy = suelo - 3.7 * u + bob;
  c.save(); c.globalAlpha = alfa; c.fillStyle = TINTA; c.strokeStyle = INCISO; c.lineCap = "round"; c.lineJoin = "round";
  const pierna = (psi: number) => {
    const a = .62 * Math.sin(psi) + .06, b = .22 + 1.35 * ((1 + Math.cos(psi + .45)) / 2) ** 2, s = a - b;
    const kx = hx + 1.95 * u * Math.sin(a), ky = hy + 1.95 * u * Math.cos(a);
    const ax = kx + 1.9 * u * Math.sin(s), ay = ky + 1.9 * u * Math.cos(s);
    miembro(c, hx, hy, .62 * u, kx, ky, .34 * u); miembro(c, kx, ky, .34 * u, ax, ay, .19 * u);
    const fx = Math.cos(s), fy = -Math.sin(s);
    miembro(c, ax - fx * .15 * u, ay - fy * .15 * u, .2 * u, ax + fx * .95 * u, ay + fy * .95 * u + .05 * u, .1 * u);
    return { kx, ky, ax, ay, s };
  };
  const p2 = pierna(fase + Math.PI), p1 = pierna(fase);
  // Torso inclinado, y el escudo redondo al frente (como lo pintaban: el escudo se ve entero).
  const chx = hx + dir[0] * 2 * u, chy = hy + dir[1] * 2 * u, nx = hx + dir[0] * 3.05 * u, ny = hy + dir[1] * 3.05 * u;
  miembro(c, hx - .1 * u, hy, .78 * u, chx, chy, .9 * u); miembro(c, chx, chy, .9 * u, nx, ny, .34 * u);
  const sh = Math.sin(fase * 2) * .06 * u;
  const ex = chx + .5 * u, ey = chy + .25 * u + sh, er = 1.38 * u;
  c.beginPath(); c.arc(ex, ey, er, 0, 6.29); c.fill();
  // Cabeza con casco corintio y cresta de crin hacia atrás.
  const hcx = nx + dir[0] * .85 * u, hcy = ny + dir[1] * .85 * u + sh * .5;
  c.beginPath(); c.arc(hcx, hcy, .6 * u, 0, 6.29); c.fill();
  c.beginPath(); c.moveTo(hcx + .2 * u, hcy - .5 * u); c.quadraticCurveTo(hcx + .8 * u, hcy - .25 * u, hcx + .78 * u, hcy + .2 * u);
  c.lineTo(hcx + .55 * u, hcy + .62 * u); c.lineTo(hcx - .1 * u, hcy + .55 * u); c.closePath(); c.fill();
  const cr = Math.sin(fase * 2 + .6) * .08 * u;
  c.beginPath(); c.moveTo(hcx + .15 * u, hcy - .55 * u);
  c.quadraticCurveTo(hcx - .1 * u, hcy - 1.45 * u, hcx - .9 * u, hcy - 1.1 * u + cr);
  c.quadraticCurveTo(hcx - 1.55 * u, hcy - .7 * u + cr, hcx - 1.75 * u, hcy + .1 * u + cr * 2);
  c.quadraticCurveTo(hcx - 1.2 * u, hcy - .45 * u, hcx - .45 * u, hcy - .6 * u);
  c.closePath(); c.fill();
  // Brazo cercano: se balancea al revés de la pierna cercana, doblado como el de un corredor.
  const ca = -.8 * Math.sin(fase) + .15, sx = nx + .05 * u, sy = ny + .45 * u;
  const elx = sx + 1.45 * u * Math.sin(ca), ely = sy + 1.45 * u * Math.cos(ca), fa = ca + 1.6;
  const hax = elx + 1.3 * u * Math.sin(fa), hay = ely + 1.3 * u * Math.cos(fa);
  miembro(c, sx, sy, .36 * u, elx, ely, .24 * u); miembro(c, elx, ely, .24 * u, hax, hay, .2 * u);
  // Incisiones: el borde del escudo, el ojo, la orilla del casco, las rodillas y las grebas.
  c.lineWidth = Math.max(1.5, u * .07);
  c.beginPath(); c.arc(ex, ey, er * .86, 0, 6.29); c.stroke();
  c.beginPath(); c.arc(ex, ey, er * .3, 0, 6.29); c.stroke();
  c.beginPath(); c.ellipse(hcx + .38 * u, hcy - .05 * u, .14 * u, .07 * u, 0, 0, 6.29); c.stroke();
  c.beginPath(); c.moveTo(hcx - .45 * u, hcy - .45 * u); c.quadraticCurveTo(hcx - .1 * u, hcy + .2 * u, hcx - .15 * u, hcy + .5 * u); c.stroke();
  c.beginPath(); c.moveTo(hcx + .1 * u, hcy - .62 * u); c.quadraticCurveTo(hcx - .7 * u, hcy - 1.05 * u, hcx - 1.5 * u, hcy - .3 * u); c.stroke();
  for (const p of [p1, p2]) {
    c.beginPath(); c.arc(p.kx - .06 * u, p.ky, .2 * u, -.9, .9); c.stroke();
    linea(c, p.kx + Math.sin(p.s) * .45 * u + .12 * u, p.ky + Math.cos(p.s) * .45 * u, p.ax + .1 * u, p.ay - .25 * u);
  }
  c.restore();
}

/** La tortuga: caparazón alto con sus placas incisas. x: su cola; L: largo del caparazón. */
function tortuga(c: Ctx, x: number, suelo: number, Lt: number, fase: number, alfa = 1, fantasma = false) {
  if (alfa <= .01) return;
  const sx = x + .14 * Lt, ex = x + .96 * Lt, by = suelo - .17 * Lt, top = suelo - .74 * Lt;
  c.save(); c.globalAlpha = alfa; c.lineCap = "round"; c.lineJoin = "round";
  c.fillStyle = TINTA; c.strokeStyle = fantasma ? AGUA : INCISO;
  const casco = () => {
    c.beginPath(); c.moveTo(sx - .04 * Lt, by);
    c.bezierCurveTo(sx - .02 * Lt, top + .06 * Lt, ex - .12 * Lt, top - .02 * Lt, ex + .04 * Lt, by);
    c.lineTo(ex - .05 * Lt, by + .07 * Lt); c.lineTo(sx + .05 * Lt, by + .07 * Lt); c.closePath();
  };
  const pata = (px: number, ph: number) => {
    const sw = Math.sin(fase + ph) * .07 * Lt, lift = Math.max(0, Math.cos(fase + ph)) * .05 * Lt;
    return [px, by + .02 * Lt, px + sw, suelo - lift] as const;
  };
  const patas = [pata(sx + .16 * Lt, 0), pata(ex - .2 * Lt, Math.PI), pata(sx + .26 * Lt, Math.PI), pata(ex - .1 * Lt, 0)];
  const cab = Math.sin(fase * 2) * .02 * Lt;
  const hx = ex + .27 * Lt + cab, hy = by - .16 * Lt;
  if (fantasma) {
    c.setLineDash([12, 9]); c.lineWidth = 4; casco(); c.stroke();
    c.beginPath(); c.ellipse(hx, hy, .12 * Lt, .08 * Lt, -.2, 0, 6.29); c.stroke();
    c.setLineDash([]); c.restore(); return;
  }
  for (const [ax, ay, bx, byy] of patas.slice(0, 2)) miembro(c, ax, ay, .07 * Lt, bx, byy, .055 * Lt);
  casco(); c.fill();
  miembro(c, ex - .06 * Lt, by - .06 * Lt, .08 * Lt, hx - .05 * Lt, hy, .06 * Lt);
  c.beginPath(); c.ellipse(hx, hy, .13 * Lt, .085 * Lt, -.2, 0, 6.29); c.fill();
  c.beginPath(); c.moveTo(sx, by - .02 * Lt); c.lineTo(sx - .13 * Lt, by + .05 * Lt); c.lineTo(sx + .02 * Lt, by + .06 * Lt); c.closePath(); c.fill();
  for (const [ax, ay, bx, byy] of patas.slice(2)) miembro(c, ax, ay, .075 * Lt, bx, byy, .06 * Lt);
  // Placas: la fila del lomo y las de los costados, rayadas en el barniz.
  c.lineWidth = Math.max(1.5, Lt * .016);
  c.beginPath(); c.moveTo(sx + .02 * Lt, by - .02 * Lt); c.lineTo(ex - .02 * Lt, by - .02 * Lt); c.stroke();
  const cx = (sx + ex) / 2;
  for (let i = -1; i <= 1; i++) {
    const px = cx + i * .23 * Lt, py = top + .2 * Lt + Math.abs(i) * .04 * Lt, w = .1 * Lt, hh = .09 * Lt;
    c.beginPath(); c.moveTo(px - w, py); c.lineTo(px - w * .5, py - hh); c.lineTo(px + w * .5, py - hh); c.lineTo(px + w, py); c.lineTo(px + w * .5, py + hh); c.lineTo(px - w * .5, py + hh); c.closePath(); c.stroke();
    linea(c, px + (i === 0 ? 0 : i * w * .5), py + hh, px + i * .06 * Lt, by - .03 * Lt);
  }
  c.beginPath(); c.arc(hx + .05 * Lt, hy - .02 * Lt, .018 * Lt, 0, 6.29); c.stroke();
  c.restore();
}

function palmeta(c: Ctx, x: number, suelo: number, h: number) {
  c.save(); c.fillStyle = TINTA; c.strokeStyle = TINTA; c.lineWidth = 6;
  const bx = x, by = suelo - h * .18;
  for (let i = -4; i <= 4; i++) {
    const a = -Math.PI / 2 + i * .27, l = h * (.62 - Math.abs(i) * .035);
    c.save(); c.translate(bx, by); c.rotate(a); c.beginPath(); c.ellipse(l * .55, 0, l * .45, h * .045, 0, 0, 6.29); c.fill(); c.restore();
  }
  c.beginPath(); c.arc(bx, by, h * .07, 0, 6.29); c.fill();
  for (const s of [-1, 1]) { c.beginPath(); c.arc(bx + s * h * .16, by + h * .1, h * .1, Math.PI * (s < 0 ? 1.6 : -.6), Math.PI * (s < 0 ? .4 : 1.4), s > 0); c.stroke(); }
  linea(c, bx, by, bx, suelo);
  c.restore();
}

/** Greca (meandro) en la orilla de arriba del friso: da la vuelta entera sin costura. */
function greca(g: Ctx) {
  const n = 62, w = CS / n, y0 = 10, h = 40;
  g.save(); g.strokeStyle = TINTA; g.lineWidth = 6; g.lineCap = "square"; g.lineJoin = "miter";
  g.fillStyle = TINTA; g.fillRect(0, 0, CS, 6); g.fillRect(0, y0 + h + 4, CS, 5);
  g.beginPath();
  for (let i = 0; i < n; i++) {
    const x = i * w;
    g.moveTo(x, y0 + h); g.lineTo(x, y0); g.lineTo(x + w * .82, y0); g.lineTo(x + w * .82, y0 + h * .68); g.lineTo(x + w * .36, y0 + h * .68); g.lineTo(x + w * .36, y0 + h * .34); g.lineTo(x + w * .58, y0 + h * .34);
    g.moveTo(x, y0 + h); g.lineTo(x + w, y0 + h);
  }
  g.stroke(); g.restore();
}

// ---------- lo que está pintado en el friso en cada instante ----------
type Friso = { ax: number; tx: number; fa: number; ft: number; alfaA: number; alfaT: number; fantasma?: { x: number; a: number }; flecha?: { x0: number; x1: number; a: number } };
function friso(t: number, m: Mundo): Friso {
  const fA = muestra(m.faseA, t) * 2 * Math.PI * 2.5, fT = muestra(m.faseA, t) * 2 * Math.PI * 1.1;
  // El vaso: Aquiles pintado 100 m detrás de la tortuga. Al final corre sobre el barro y la rebasa.
  const pintado = { ax: X(0), tx: X(100), fa: fA, ft: fT, alfaA: 1, alfaT: 1 };
  if (t < PASOS[0].a) return pintado;
  if (t >= TN0 - .2) {
    const adv = ease.inOutCubic(prog(t, q.partir - .3, q.llegarE + .1));
    return { ...pintado, ax: X(0) + adv * 830, tx: X(100) + adv * 55, alfaA: smooth(prog(t, TN0 - .2, TN0 + .4)), alfaT: smooth(prog(t, TN0 - .2, TN0 + .4)) };
  }
  if (t < G1 + 1) {
    const z = zen(t), f = S * 10 ** (z.Z - z.n);
    const ax = XL - (L - 100 * z.u) * f, tx = XL - (L - 100 - 10 * z.u) * f;
    const sale = 1 - smooth(prog(t, G0, G0 + .8));
    const out: Friso = { ax, tx, fa: fA, ft: fT, alfaA: sale, alfaT: sale };
    // Donde estaba la tortuga cuando empezó este tramo: Aquiles llega ahí y ella ya no está.
    const xg = XL - (L - 100) * f, p = PASOS.find((pp) => pp.n === z.n);
    if (p) {
      const aG = smooth(prog(t, lerp(p.a, p.b, .62), lerp(p.a, p.b, .85))) * (1 - smooth(prog(t, p.c - .05, p.c + .25))) * sale;
      out.fantasma = { x: xg, a: aG }; out.flecha = { x0: xg, x1: tx, a: aG };
    }
    return out;
  }
  // La carrera de verdad, en el tiempo de verdad.
  const ta = tau(t), aparece = smooth(prog(t, q.tiempo - .2, q.tiempo + .5)), vete = 1 - smooth(prog(t, q.ese - .4, q.ese + .2));
  return { ax: X(10 * ta), tx: X(100 + ta), fa: fA, ft: fT, alfaA: aparece * vete, alfaT: aparece * vete };
}

function pintaTira(m: Mundo, t: number, F: Friso, plano: boolean) {
  const g = m.tg; g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = m.patBarro; g.fillRect(0, 0, CS, HS);
  greca(g);
  g.fillStyle = TINTA; g.fillRect(0, SUELO, CS, 6); g.fillRect(0, HS - 10, CS, 10);
  const W = (u: number) => ((u % CS) + CS) % CS;
  const copias = (u: number, ancho: number, f: (x: number) => void) => { for (const x of [W(u), W(u) - CS, W(u) + CS]) if (x + ancho > -50 && x - ancho < CS + 50) f(x); };
  for (const s of [-1, 1]) copias(tiraX(485) + s * CS / 4, 200, (x) => palmeta(g, x, SUELO, 300));
  const escenas = plano ? [0] : [0, CS / 2];
  for (const sh of escenas) {
    if (sh === 0 && F.fantasma && F.fantasma.a > .01) tortuga(g, tiraX(F.fantasma.x), SUELO, TO, F.ft, F.fantasma.a, true);
    copias(tiraX(F.tx) + sh, 260, (x) => tortuga(g, x, SUELO, TO, F.ft, F.alfaT));
    copias(tiraX(F.ax) + sh, 300, (x) => aquiles(g, x, SUELO, AQ, F.fa, F.alfaA));
  }
  // La flecha AGUA: lo que la tortuga avanzó mientras Aquiles corría.
  if (F.flecha && F.flecha.a > .01 && F.flecha.x1 - F.flecha.x0 > 6) {
    const y = SUELO - TO * .95, x0 = tiraX(F.flecha.x0), x1 = tiraX(F.flecha.x1);
    g.save(); g.globalAlpha = F.flecha.a; g.strokeStyle = AGUA; g.fillStyle = AGUA; g.lineWidth = 6; g.lineCap = "round";
    const p = Math.min(26, (x1 - x0) * .5);
    linea(g, x0, y, x1 - p * .6, y); g.beginPath(); g.moveTo(x1, y); g.lineTo(x1 - p, y - p * .55); g.lineTo(x1 - p, y + p * .55); g.closePath(); g.fill();
    g.restore();
  }
}

// ---------- el ánfora ----------
const Yv = (yy: number, V: number) => PC + (yy - 439) * V;
function silueta(c: Ctx, m: Mundo, V: number) {
  c.beginPath();
  for (let yy = 0; yy <= 965; yy += 5) c.lineTo(540 - m.perfil[yy] * V, Yv(yy, V));
  for (let yy = 965; yy >= 0; yy -= 5) c.lineTo(540 + m.perfil[yy] * V, Yv(yy, V));
  c.closePath();
}
const ASA: [number, number][] = [[116, 96], [160, 66], [222, 70], [268, 112], [284, 178], [274, 242], [262, 272]];
function asa(c: Ctx, V: number, th: number) {
  const s = Math.sin(th);
  c.save(); c.lineCap = "round"; c.lineJoin = "round";
  c.strokeStyle = TINTA; c.lineWidth = lerp(40, 20, Math.abs(s)) * V;
  c.beginPath(); ASA.forEach(([rho, yy], i) => { const x = 540 + rho * s * V, y = Yv(yy, V); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke();
  c.strokeStyle = "rgba(150,130,115,0.28)"; c.lineWidth = 4 * V;
  c.beginPath(); ASA.forEach(([rho, yy], i) => { const x = 540 + rho * s * V - 6 * V, y = Yv(yy, V) - 5 * V; i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke();
  c.restore();
}

/** El friso en el mundo: enrollado en el vaso (b=1) o plano (b=0). uF: qué punto de la tira queda al frente. */
function panel(c: Ctx, m: Mundo, b: number, V: number, uF: number, sombra: number) {
  const sg = V / G, top = PC - HS / 2 * sg, alto = HS * sg;
  if (b < .002) {
    // Ancho de sobra: la cámara recorre el friso plano de lado a lado.
    const u0 = uF - 1000 / sg, w = 2000 / sg, W = (u: number) => ((u % CS) + CS) % CS;
    const a0 = W(u0), w1 = Math.min(w, CS - a0);
    c.drawImage(m.tira, a0, 0, w1, HS, 540 - 1000, top, w1 * sg, alto);
    if (w1 < w) c.drawImage(m.tira, 0, 0, w - w1, HS, 540 - 1000 + w1 * sg, top, (w - w1) * sg, alto);
    return;
  }
  const thMax = Math.min(Math.PI / 2 / b, Math.PI) * .999, dth = 6 / RS;
  for (let th = -thMax; th < thMax; th += dth) {
    const th2 = Math.min(th + dth, thMax);
    const xa = 540 + sg * RS * Math.sin(b * th) / b, xb = 540 + sg * RS * Math.sin(b * th2) / b;
    if (xb < -60 || xa > 1140) continue;
    const u = ((uF + th * RS) % CS + CS) % CS, su = Math.min(dth * RS, CS - u);
    c.drawImage(m.tira, u, 0, su, HS, xa, top, xb - xa + .8, alto);
    const ilum = .3 + .7 * Math.max(0, Math.cos(b * (th + th2) / 2 + .38));
    const osc = (1 - ilum) * .92 * sombra;
    if (osc > .01) { c.fillStyle = `rgba(7,5,4,${osc})`; c.fillRect(xa, top, xb - xa + .8, alto); }
  }
}

function vaso(c: Ctx, m: Mundo, b: number, V: number, uF: number, alfa: number) {
  c.save(); c.globalAlpha = alfa;
  const rot = uF / RS;
  // El torno: un disco de piedra con marcas que giran con el vaso.
  const yb = Yv(965, V) + 6 * V, rx = 250 * V, ry = 40 * V;
  luz(c, 540, yb + 20 * V, 380 * V, "#000000", .6);
  const gd = c.createLinearGradient(0, yb - ry, 0, yb + ry * 1.6);
  gd.addColorStop(0, "#4A403A"); gd.addColorStop(.5, "#2A2420"); gd.addColorStop(1, "#0E0C0B");
  c.fillStyle = "#0F0D0C"; c.beginPath(); c.ellipse(540, yb + 16 * V, rx, ry, 0, 0, 6.29); c.fill();
  c.fillStyle = gd; c.beginPath(); c.ellipse(540, yb, rx, ry, 0, 0, 6.29); c.fill();
  c.strokeStyle = "rgba(220,200,180,0.25)"; c.lineWidth = 2 * V;
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * 6.283 - rot; if (Math.sin(a) < .1) continue;
    linea(c, 540 + Math.cos(a) * rx * .82, yb + Math.sin(a) * ry * .82, 540 + Math.cos(a) * rx * .97, yb + Math.sin(a) * ry * .97);
  }
  // Las asas giran con el vaso: la de atrás va antes del cuerpo.
  const thA = (tiraX(485) - CS / 4 - uF) / RS, thB = (tiraX(485) + CS / 4 - uF) / RS;
  for (const th of [thA, thB]) if (Math.cos(th) < 0) asa(c, V, th);
  // Cuerpo de barniz negro.
  c.save(); silueta(c, m, V); c.clip();
  c.fillStyle = TINTA; c.fillRect(0, Yv(0, V) - 10, 1080, 1000 * V + 20);
  // Zona de rayos sobre barro, abajo del vientre.
  c.fillStyle = m.patBarro; c.fillRect(0, Yv(617, V), 1080, (760 - 617) * V);
  c.fillStyle = TINTA;
  for (let i = 0; i < 24; i++) {
    const th = ((((i / 24) * CS - uF) % CS + CS * 1.5) % CS - CS / 2) / RS; if (Math.cos(th) < -.05) continue;
    const d = Math.PI / 24 * .72, wb = m.perfil[760] * V, wa = m.perfil[640] * V;
    c.beginPath(); c.moveTo(540 + wb * Math.sin(th - d), Yv(760, V)); c.lineTo(540 + wa * Math.sin(th), Yv(640, V)); c.lineTo(540 + wb * Math.sin(th + d), Yv(760, V)); c.closePath(); c.fill();
  }
  c.fillStyle = m.patBarro; c.fillRect(0, Yv(294, V), 1080, 5 * V); c.fillRect(0, Yv(612, V), 1080, 5 * V); c.fillRect(0, Yv(944, V), 1080, 4 * V);
  // Brillo del barniz (fijo: la lámpara no gira con el vaso), el friso, y la sombra cilíndrica del resto del cuerpo.
  const dx = 540 - 350 * V, dy = Yv(0, V);
  c.drawImage(m.brillo, dx, dy, 700 * V, 966 * V);
  panel(c, m, b, V, uF, 1);
  c.drawImage(m.sombra, dx, dy, 700 * V, 966 * V);
  c.restore();
  for (const th of [thA, thB]) if (Math.cos(th) >= 0) asa(c, V, th);
  c.restore();
}

// ---------- la regla y los tramos ----------
function regla(c: Ctx, Z: number, alfa: number) {
  if (alfa <= .01) return;
  const k = S * 10 ** Z;
  c.save(); c.globalAlpha = alfa; c.lineWidth = 2;
  const jMin = Math.ceil(Math.log10(7 / k)), jMax = Math.floor(Math.log10(900 / k));
  const dMax = (XL + 60) / k, dMin = (XL - 1140) / k;
  for (let j = jMin; j <= jMax; j++) {
    const paso = 10 ** j, pp = paso * k, a = smooth((pp - 7) / 45), lt = 10 + 24 * smooth((pp - 7) / 380);
    const i0 = Math.max(0, Math.ceil((L - dMax) / paso)), i1 = Math.floor((L - dMin) / paso);
    if (i1 - i0 > 420) continue;
    c.strokeStyle = rgba(CREMA, .5 * a); c.beginPath();
    for (let i = i0; i <= i1; i++) { const x = XL - (L - i * paso) * k; c.moveTo(x, RB + 6); c.lineTo(x, RB + 6 + lt); }
    c.stroke();
  }
  c.restore();
}

/** Un tramo pintado en BRASA sobre la banda negra (o en el riel). y: centro; h: grueso. */
function barra(c: Ctx, xa: number, xb: number, y: number, h: number, k: number, alfa: number) {
  if (alfa <= .01 || xb - xa < .25 || xb < -40 || xa > 1120) return;
  const a = Math.max(xa, -40), b = Math.min(xb, 1120);
  c.save(); c.globalAlpha = alfa;
  const g = c.createLinearGradient(0, y - h / 2, 0, y + h / 2);
  const claro = k % 2 ? "#F29A66" : BRASA;
  g.addColorStop(0, rgba("#FFD2B0", .95)); g.addColorStop(.35, claro); g.addColorStop(1, rgba("#8A3A18", 1));
  c.fillStyle = g; c.fillRect(a, y - h / 2, b - a, h);
  if (xb - xa > 5) { c.fillStyle = "rgba(20,8,4,0.85)"; c.fillRect(xb - 1.5, y - h / 2, 2, h); }
  c.restore();
}

// ---------- el riel de piedra y la estela ----------
const N_PIEZAS = 40;
/** Cuándo toca el riel cada pieza: las seis primeras con la voz («cien, más diez, más uno, más un décimo… uno, uno»);
 *  luego cada vez más seguido durante «y los unos nunca se acaban», y después más despacio. */
const LLEGA = (() => {
  const a = [q.p0, q.p1, q.p2, q.p3, q.p4, q.p5];
  let t = q.nunca - .05, d = .3;
  while (a.length < N_PIEZAS) { t += d; a.push(t); d = t < q.acaban ? Math.max(.13, d * .8) : Math.min(.62, d * 1.22); }
  return a.map((x) => x - .06);
})();
/** Cuántas piezas han caído (para la cuenta) y cuántas ya enfocó la lupa (un poco después de que cae cada una). */
function piezasEn(t: number) { let n = 0; for (let k = 0; k < N_PIEZAS; k++) n += t >= LLEGA[k] ? 1 : 0; return n; }
function enfoque(t: number) { let n = 0; for (let k = 0; k < N_PIEZAS; k++) n += ease.inOutCubic(prog(t, LLEGA[k] + .02, LLEGA[k] + .34)); return n; }
const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const sup = (n: number) => String(n).split("").map((d) => SUP[+d]).join("");

function riel(c: Ctx, m: Mundo, alfa: number, x0 = X0 - 70, x1 = XL + 130) {
  if (alfa <= .01) return;
  c.save(); c.globalAlpha = alfa;
  luz(c, (x0 + x1) / 2, RY + 70, 520, "#000000", .55);
  const pat = c.createPattern(m.piedra, "repeat")!;
  c.fillStyle = pat; c.fillRect(x0, RY - 34, x1 - x0, 68);
  const g = c.createLinearGradient(0, RY - 34, 0, RY + 34);
  g.addColorStop(0, "rgba(255,248,235,0.18)"); g.addColorStop(.12, "rgba(40,34,30,0.25)"); g.addColorStop(.5, "rgba(30,26,22,0.5)"); g.addColorStop(1, "rgba(5,4,3,0.85)");
  c.fillStyle = g; c.fillRect(x0, RY - 34, x1 - x0, 68);
  const gx = c.createLinearGradient(x0, 0, x1, 0);
  gx.addColorStop(0, "rgba(0,0,0,0.6)"); gx.addColorStop(.12, "rgba(0,0,0,0)"); gx.addColorStop(.85, "rgba(0,0,0,0)"); gx.addColorStop(1, "rgba(0,0,0,0.6)");
  c.fillStyle = gx; c.fillRect(x0, RY - 34, x1 - x0, 68);
  // La ranura donde se acomodan los tramos.
  c.fillStyle = "#0B0908"; c.fillRect(x0 + 30, RY - 14, x1 - x0 - 60, 28);
  c.fillStyle = "rgba(255,245,230,0.16)"; c.fillRect(x0 + 30, RY + 14, x1 - x0 - 60, 2);
  // Marcas grabadas cada 10 m y el cero.
  c.strokeStyle = "rgba(20,16,13,0.7)"; c.lineWidth = 2;
  for (let d = 0; d <= 130; d += 10) { const x = X(d); if (x > x1 - 30) break; linea(c, x, RY + 18, x, RY + (d % 50 === 0 ? 32 : 26)); }
  c.font = mono(30); c.fillStyle = rgba(CREMA, .55); c.textAlign = "center"; c.textBaseline = "alphabetic"; c.fillText("0", X0, RY + 76);
  c.restore();
}

/** La estela de piedra: su cara izquierda está en 111.1̄ m. Cae del cielo y se queda. */
function estela(c: Ctx, m: Mundo, t: number, alfa: number, brillo: number) {
  if (alfa <= .01) return;
  const cae = caida(t - q.tampoco - .05, 1, .22, 30).z, y0 = RY - 200 - cae * 700, y1 = RY + 34 - cae * 700;
  c.save(); c.globalAlpha = alfa * smooth(prog(t, q.tampoco - .05, q.tampoco + .1));
  luz(c, XL + 30, RY + 40, 160, "#000000", .5);
  const pat = c.createPattern(m.piedra, "repeat")!;
  c.fillStyle = pat; c.fillRect(XL, y0, 62, y1 - y0); c.fillRect(XL - 8, y0 - 18, 78, 20);
  const g = c.createLinearGradient(XL, 0, XL + 62, 0);
  g.addColorStop(0, "rgba(255,246,232,0.28)"); g.addColorStop(.18, "rgba(0,0,0,0.1)"); g.addColorStop(1, "rgba(0,0,0,0.7)");
  c.fillStyle = g; c.fillRect(XL, y0, 62, y1 - y0);
  c.fillStyle = "rgba(0,0,0,0.35)"; c.fillRect(XL - 8, y0 + 2, 78, 4);
  if (brillo > .01) {
    luz(c, XL, (y0 + y1) / 2, 260, BRASA, .45 * brillo);
    c.fillStyle = rgba(BRASA, .9 * brillo); c.fillRect(XL - 1, y0, 4, y1 - y0);
  }
  c.restore();
}

/** La lupa sobre la punta de la barra: aumenta ×10 con cada pieza nueva, y la pieza nueva siempre cabe. */
function lupa(c: Ctx, m: Mundo, t: number, alfa: number) {
  if (alfa <= .01) return;
  const cx = 770, cy = RY + 10, R = 172;
  const n = piezasEn(t), mu = Math.max(enfoque(t) - 1 - .68, 1.32);
  const k = S * 10 ** mu;                                     // px por metro dentro de la lupa
  const xL = cx + 52;                                          // donde cae 111.1̄ dentro de la lupa
  const xd = (d: number) => xL - d * k;                         // d: metros antes de 111.1̄
  c.save(); c.globalAlpha = alfa;
  c.beginPath(); c.arc(cx, cy, R, 0, 6.29); c.save(); c.clip();
  c.fillStyle = "#0E0C0B"; c.fillRect(cx - R, cy - R, R * 2, R * 2);
  // El riel aumentado (solo a lo largo): piedra, ranura y marcas a la escala de la lupa.
  const pat = c.createPattern(m.piedra, "repeat")!; pat.setTransform(new DOMMatrix([1, 0, 0, 2.2, 0, 0]));
  c.fillStyle = pat; c.fillRect(cx - R, cy - 80, R * 2, 160);
  const g = c.createLinearGradient(0, cy - 80, 0, cy + 80);
  g.addColorStop(0, "rgba(255,248,235,0.15)"); g.addColorStop(.15, "rgba(30,26,22,0.3)"); g.addColorStop(1, "rgba(5,4,3,0.85)");
  c.fillStyle = g; c.fillRect(cx - R, cy - 80, R * 2, 160);
  c.fillStyle = "#0B0908"; c.fillRect(cx - R, cy - 32, R * 2, 64);
  // Marcas grabadas, contadas desde la estela (así no se pierden decimales a ×10²⁰): se abren con cada aumento.
  c.strokeStyle = "rgba(20,16,13,0.75)"; c.lineWidth = 3;
  for (let j = Math.ceil(Math.log10(12 / k)); j <= Math.floor(Math.log10(400 / k)); j++) {
    const paso = 10 ** j, i1 = Math.floor((xL - cx + R) / k / paso);
    if (i1 > 200) continue;
    const lt = 10 + 30 * smooth((paso * k - 12) / 300);
    for (let i = 0; i <= i1; i++) { const x = xd(i * paso); linea(c, x, cy + 40, x, cy + 40 + lt); }
  }
  // Los tramos que ya cayeron, y el que viene cayendo.
  for (let p = 0; p < N_PIEZAS; p++) {
    const xa = xd(L * 10 ** -p), xb = xd(L * 10 ** -(p + 1));
    if (xb < cx - R - 10 || xb - xa < .3) continue;
    const z = caida(t - (LLEGA[p] - Math.sqrt(2 / 30)), 1, .25, 30).z;
    if (t < LLEGA[p] - Math.sqrt(2 / 30)) continue;
    barra(c, xa, xb, cy - z * 230, 52, p, 1);
  }
  luz(c, xd(L * 10 ** -n), cy, 70, BRASA, .35);
  c.restore();
  // Aro de latón y reflejo del vidrio.
  c.strokeStyle = "#4D4338"; c.lineWidth = 20; c.beginPath(); c.arc(cx, cy, R + 9, 0, 6.29); c.stroke();
  c.strokeStyle = rgba("#E3CFA8", .55); c.lineWidth = 3; c.beginPath(); c.arc(cx, cy, R + 17, Math.PI * 1.05, Math.PI * 1.55); c.stroke();
  c.fillStyle = "rgba(255,250,240,0.05)"; c.beginPath(); c.ellipse(cx - 60, cy - 80, 90, 44, -.5, 0, 6.29); c.fill();
  c.font = mono(42); c.fillStyle = rgba(CREMA, .75); c.textAlign = "right"; c.textBaseline = "alphabetic";
  c.fillText(`×10${sup(Math.round(mu))}`, cx - R * .72 - 8, cy - R * .72 - 8);
  c.restore();
}

/** La suma, con los decimales que se van alejando; al final todos los unos se juntan en uno con su raya: 111.1̄. */
function cuenta(c: Ctx, t: number, x: number, y: number, px: number, n: number, junta: number, unidad: string, alfa: number, entero = "111", primeros = ["100", "110"]) {
  if (alfa <= .01 || n < 1) return;
  const k = Math.floor(n);
  c.save(); c.globalAlpha = alfa; c.textBaseline = "alphabetic"; c.textAlign = "left";
  c.font = mono(px); const cw = c.measureText("0").width;
  const base = k <= primeros.length ? primeros[k - 1] : k === primeros.length + 1 ? entero : entero + ".";
  const dec = Math.max(0, k - primeros.length - 1);
  let w = cw * base.length; const tams: number[] = [];
  for (let i = 0; i < dec; i++) { const s = lerp(.88 ** i, i === 0 ? 1 : 0, junta); tams.push(s); w += cw * s; }
  w += cw * .5;
  let xx = x - w / 2;
  c.fillStyle = BRASA; c.fillText(base, xx, y); xx += cw * base.length;
  for (let i = 0; i < dec; i++) {
    const s = tams[i], nuevo = i === dec - 1 ? clamp(resorte(t - (LLEGA[i + primeros.length + 1] ?? 0) - .02, 1.6, .5)) : 1;   // el uno nuevo brinca al llegar
    if (s < .02) continue;
    c.save(); c.translate(xx, y); c.scale(s, s * (.6 + .4 * nuevo)); c.globalAlpha = alfa * clamp(s * 1.4) * (i === dec - 1 ? clamp(nuevo * 1.5) : 1);
    c.fillText("1", 0, 0); c.restore();
    xx += cw * s;
  }
  if (junta > .01 && dec > 0) {
    c.strokeStyle = rgba(BRASA, junta); c.lineWidth = px * .06; c.lineCap = "round";
    const xo = x - w / 2 + cw * base.length; linea(c, xo + cw * .1, y - px * .86, xo + cw * .9, y - px * .86);
  }
  c.font = mono(px * .42); c.fillStyle = rgba(CREMA, .65); c.fillText(unidad, xx + cw * .25, y);
  c.restore();
}

/** Una etiqueta con su línea guía hacia lo que nombra. */
function etiqueta(c: Ctx, val: string, uni: string, x: number, y: number, xa: number, ya: number, px: number, alfa: number, color = CREMA) {
  if (alfa <= .01) return;
  c.save(); c.globalAlpha = alfa * .5; c.strokeStyle = CREMA; c.lineWidth = 2; linea(c, xa, ya, x, y - px * .95); c.restore();
  lectura(c, val, uni, x, y, px, color, alfa);
}

// ---------- el cuadro ----------
function dibuja(c: Ctx, t: number, m: Mundo) {
  const rs = respira(t, 1.6);
  // Estado del vaso: curvatura, tamaño y giro.
  let b = 1, V = 1, off = muestra(m.offH, t), cuerpo = 1;
  if (t >= TB0 && t < TN0) { const k = ease.inOutCubic(prog(t, TB0, TB1)); b = 1 - k; V = lerp(1, G, k); cuerpo = 1 - smooth(prog(k, 0, .7)); if (t >= TB1) off = 0; }
  if (t >= TN0) { const k = ease.inOutCubic(prog(t, TN0, TN1)); b = k; V = lerp(G, VF, k); cuerpo = smooth(prog(k, .25, 1)); off = muestra(m.offN, t); }
  const uF = U0 + off;
  // Cámara: de cerca sobre Aquiles pintado, atrás hasta el vaso entero; el friso plano; la estela; y de vuelta al vaso.
  const k0 = ease.outCubic(prog(t, 0, 3.4)), kB = ease.inOutCubic(prog(t, TB0, TB1));
  let cx = lerp(522, 540, k0), cy = lerp(lerp(PC + 17, 781, k0), 790, kB), z = lerp(2.3, 1, k0);
  const io = (a: number, b: number) => ease.inOutCubic(prog(t, a, b));
  const mueve = (k: number, x: number, y: number, zz: number) => { cx = lerp(cx, x, k); cy = lerp(cy, y, k); z = lerp(z, zz, k); };
  // «Cien metros de ventaja»: la cámara se arrima a Aquiles y recorre la ventaja hasta la tortuga; luego abre para «corre».
  mueve(io(q.aqui + .9, q.cien + .1), 380, 790, 1.22);
  mueve(io(q.cien + .1, q.ventE + .15), 760, 790, 1.22);
  mueve(io(q.ventE + .15, q.c0 + .2), 540, 790, 1);
  mueve(io(q.nadie - .3, q.osi + .2), 540, 960, 1);                     // baja la mirada al riel
  // «Súmalos»: se arrima a cada pieza que cae y, con la lupa, a la punta; la estela la obliga a dar un paso atrás.
  mueve(io(q.suma - .45, q.p1 + .2), 560, 1000, 1.12);
  mueve(io(q.p1 + .2, q.p3), 770, RY + 10 + 100 / 1.28, 1.28);
  // «…punto uno uno uno»: la cámara se mete en la lupa mientras las piezas siguen cayendo (la lupa queda arriba de la cuenta).
  mueve(smooth(prog(t, q.p3 - .6, q.acaban + .2)), 770, RY + 10 + 100 / 1.75, 1.75);
  mueve(io(q.tampoco - .4, q.tampoco + .3), 640, 990, 1.12);
  mueve(io(q.pedazos - .1, q.caben + .5), 600, 1000, 1.18);
  mueve(io(q.dist - .3, q.dist + .5), 540, 960, 1);                     // la distancia entera, de 0 a la estela
  // «Con el tiempo pasa igual»: recorre los tramos de tiempo conforme se nombran, y abre mientras corre el pulso.
  mueve(io(q.termina - .6, q.tiempo + .3), 380, 990, 1.15);              // de la estela de vuelta al 0, donde arranca el reloj
  mueve(io(q.tiempo + .3, q.menos + .4), 700, 990, 1.1);
  mueve(io(TK0, TK1 + .3), 540, 960, 1);
  mueve(io(q.ese - .45, q.llama + .1), XL, RY - 70, 2.05);
  z *= 1 + .1 * smooth(prog(t, q.llama, q.limiteE + .6));                 // sigue entrando, despacio, mientras brilla
  mueve(io(q.limiteE + .45, TN0 + .9), 540, 948, 1);                    // se aleja ANTES de que el vaso se arme
  cy -= 80 * smooth(prog(t, q.aun - .5, DURACION)); z *= 1 + .06 * smooth(prog(t, q.aun - .5, DURACION));   // al final, la cámara sube sobre el vaso
  // La lámpara sigue a lo que se explica: el friso, el riel mientras se suma, la estela del límite, y el vaso.
  const enRiel = ventana(t, q.suma - .4, q.tiempo - .3, .9, 1.2), enLim = ventana(t, q.ese - .2, TN0 + .3, .8, 1.2);
  const ly = lerp(lerp(520, 780, enRiel), 860, enLim);
  const lx = lerp(540, 700, enLim);
  fondo(c, t, { gx: -cx * z + rs.x * 3, gy: -cy * z + rs.y * 3, gs: z, ly, lx, lampara: 1 + .15 * enLim });
  c.save();
  c.translate(540, 960); c.rotate(rs.r); c.scale(rs.s, rs.s); c.translate(-540 + rs.x, -960 + rs.y);
  c.translate(540, 960); c.scale(z, z); c.translate(-cx, -cy);

  // ===== El friso: en el vaso o plano =====
  const F = friso(t, m);
  const plano = b < .002;
  pintaTira(m, t, F, plano);
  const aPlano = 1 - cuerpo;
  // Bandas de barniz arriba y abajo del friso plano (son el hombro y la panza del vaso, vistos de muy cerca).
  if (aPlano > .01) {
    const sg = V / G, top = PC - HS / 2 * sg, bot = PC + HS / 2 * sg;
    c.save(); c.globalAlpha = aPlano;
    const gh = c.createLinearGradient(0, top - 110 * sg, 0, top);
    gh.addColorStop(0, "rgba(22,16,13,0)"); gh.addColorStop(.5, TINTA); gh.addColorStop(1, "#21180F");
    c.fillStyle = gh; c.fillRect(-300, top - 110 * sg, 1680, 110 * sg);
    c.fillStyle = TINTA; c.fillRect(-300, bot, 1680, 70 * sg);
    c.fillStyle = "rgba(255,240,220,0.06)"; c.fillRect(-300, bot + 2, 1680, 3);
    c.restore();
  }
  if (cuerpo < .999) panel(c, m, b, V, uF, 0);
  if (cuerpo > .01) vaso(c, m, b, V, uF, cuerpo);
  if (aPlano > .01) {
    // La lámpara alumbra el centro: las orillas del friso se pierden en la noche.
    const sg = V / G, top = PC - HS / 2 * sg;
    const gl = c.createLinearGradient(-60, 0, 1140, 0);
    gl.addColorStop(0, "rgba(8,6,5,0.78)"); gl.addColorStop(.2, "rgba(8,6,5,0.18)"); gl.addColorStop(.5, "rgba(8,6,5,0)"); gl.addColorStop(.8, "rgba(8,6,5,0.18)"); gl.addColorStop(1, "rgba(8,6,5,0.78)");
    c.save(); c.globalAlpha = aPlano; c.fillStyle = gl; c.fillRect(-300, top - 120, 1680, HS * sg + 200); c.restore();
    // Mientras se suma en el riel, el friso vacío se va a la penumbra: la lámpara baja con la mirada.
    const sombraF = Math.max(ventana(t, q.nadie - .2, q.tiempo - .1, 1.2, 1.4), ventana(t, q.ese + .2, q.limiteE + .4, .8, .8)) * .62;
    if (sombraF > .01) { c.save(); c.globalAlpha = aPlano * sombraF; c.fillStyle = "#070605"; c.fillRect(-300, top - 120, 1680, HS * sg + 190); c.restore(); }
  }

  // ===== La regla de Zenón y los tramos pintados =====
  const zz = zen(t);
  const aReg = smooth(prog(t, TB1 - .6, TB1 + .2)) * (1 - smooth(prog(t, q.alcanza - .6, q.alcanza))) * (1 - cuerpo);
  const Zr = t < G1 + .5 ? zz.Z : 0;
  regla(c, Zr, aReg);
  if (aReg > .01) {
    const yb = RB + 47;
    if (t < G1 + .5) {
      const nn = zz.n, f = S * 10 ** (zz.Z - nn);
      const xA = XL - (L - 100 * zz.u) * f, xT = XL - (L - 100 - 10 * zz.u) * f;
      // La ventaja (los primeros 100 m) se pinta tenue cuando la voz la nombra.
      const ven = smooth(prog(t, q.cien - .1, q.ventE));
      for (let k = 0; k <= Math.min(nn + 1, NFIN); k++) {
        const xa = xk(k, Zr), xb = xk(k + 1, Zr);
        if (k < nn) barra(c, xa, xb, yb, 22, k, aReg);
        else if (k === nn) {
          barra(c, xa, lerp(xa, xb, k === 0 ? ven : 1), yb, 22, k, aReg * .3);
          barra(c, xa, Math.min(xb, xA), yb, 22, k, aReg);
        } else barra(c, xa, xT, yb, 22, k, aReg * .45);
      }
      // Lo que mide el tramo que corre ahora, y lo que avanzó la tortuga mientras tanto.
      if (t < G0 + .1) {
        const p = PASOS.find((pp) => pp.n === nn);
        const cent = (k: number) => (Math.max(xk(k, Zr), -200) + Math.min(xk(k + 1, Zr), 1300)) / 2;
        const lbl = (k: number, a: number) => { const L2 = LARGOS[k]; if (!L2) return; const xc = cent(k); lectura(c, L2[0], L2[1], clamp(xc, 160, 830), 960, 64, CREMA, a * aReg * smooth(prog(xc, -60, 120)) * (1 - smooth(prog(xc, 960, 1100)))); };
        lbl(nn, t < PASOS[0].a ? ven : 1);
        const cueT = [q.d0, q.u1, q.cm2][nn];
        const aT = p ? (cueT !== undefined ? smooth(prog(t, cueT - .15, cueT + .15)) : smooth(prog(t, lerp(p.b, p.c, .25), lerp(p.b, p.c, .5)))) : 0;
        if (aT > .01 && xk(nn + 1, Zr) < 1000) lbl(nn + 1, aT * (zz.Z - nn > .02 || cueT !== undefined ? 1 : 0));
      } else {
        // «Son infinitos tramos»: la lupa se retira y pasan todos los largos, del más chico al más grande.
        const fin0 = smooth(prog(t, G1 - .3, G1));
        for (let k = 0; k <= NFIN; k++) {
          const w = L * S * 10 ** (Zr - k) * .9, xc = (xk(k, Zr) + xk(k + 1, Zr)) / 2;
          const a = smooth((w - 50) / 60) * (1 - smooth((w - 650) / 350)) * (k === 0 ? 1 - fin0 : 1);
          if (a > .01 && LARGOS[k]) lectura(c, LARGOS[k][0], LARGOS[k][1], clamp(xc, 160, 830), 960, 64, CREMA, a * aReg);
        }
      }
    }
  }
  // Al final del retroceso: el tramo grande, los que siguen y los que ya no se ven («…»). Se van cuando caen al riel.
  if (t > G1 - .35 && t < LLEGA[3] && aReg > .01) {
    const fin0 = smooth(prog(t, G1 - .3, G1));
    const fila: [number, number, number][] = [[0, 0, 64], [1, 688, 56], [2, 836, 52]];
    for (const [k, x, px] of fila) {
      const a = fin0 * aReg * (k === 0 ? 1 : smooth(prog(t, G1 - .1 + k * .25, G1 + .15 + k * .25))) * (1 - smooth(prog(t, LLEGA[k] - .45, LLEGA[k] - .25)));
      const xc = (xk(k, 0) + xk(k + 1, 0)) / 2;
      if (k === 0) lectura(c, LARGOS[0][0], LARGOS[0][1], xc, 960, px, CREMA, a);
      else etiqueta(c, LARGOS[k][0], LARGOS[k][1], x, 960, xc, RB + 62, px, a);
    }
    const a3 = fin0 * aReg * smooth(prog(t, G1 + .5, G1 + .8)) * (1 - smooth(prog(t, LLEGA[3] - .45, LLEGA[3] - .25)));
    if (a3 > .01) { c.save(); c.globalAlpha = a3 * .85; c.font = mono(50); c.fillStyle = CREMA; c.textAlign = "center"; c.fillText("…", 932, 958); c.restore(); }
  }

  // ===== El riel: «súmalos» =====
  const aRiel = smooth(prog(t, q.nadie - .2, q.osi)) * (1 - smooth(prog(t, q.limiteE + .35, q.zenon - .15)));
  riel(c, m, aRiel);
  const aPz = 1 - smooth(prog(t, q.limiteE + .35, q.zenon - .15));
  if (t >= G1 + .5 && aPz > .01) {
    // Las piezas: bajan de la banda negra al riel, cada una cuando la voz la suma.
    for (let k = 0; k < 6; k++) {
      const t0 = LLEGA[k] - Math.sqrt(2 / 30), xa = xk(k, 0), xb = xk(k + 1, 0);
      const zc = t < t0 ? 1 : caida(t - t0, 1, .28, 30).z;
      barra(c, xa, xb, lerp(RY, RB + 47, zc), 22, k, aPz);
    }
  }
  if (aRiel > .01) {
    // Una vez en el riel, todo el resto (sub-pixel) brilla en la punta.
    const nP = piezasEn(t);
    if (nP > 3) luz(c, XL - 4, RY, 60 + Math.sin(t * 5) * 6, BRASA, .3 * clamp(nP - 3) * aRiel);
    // «Infinitos pedazos»: un destello recorre los tramos, del grande al infinitamente chico.
    for (let k = 0; k < 8; k++) {
      const tk = q.pedazos + k * .2, a = Math.exp(-Math.max(0, t - tk) * 4) * (t > tk ? 1 : 0) * aRiel;
      if (a > .02) { const xa = xk(k, 0), xb = xk(k + 1, 0); luz(c, (xa + xb) / 2, RY, Math.max(50, (xb - xa) * .7), "#FFE0C0", .55 * a); }
    }
  }
  estela(c, m, t, aRiel, ventana(t, q.limite - .3, q.zenon - .3, .3, .6) + .5 * Math.exp(-Math.max(0, t - q.pasan - .1) * 3) * (t > q.pasan ? 1 : 0));
  // La distancia que sí se termina: una llave de 0 a la estela.
  const aLl = smooth(prog(t, q.dist - .1, q.dist + .2)) * (1 - smooth(prog(t, q.tiempo, q.tiempo + .5))) * aRiel;
  if (aLl > .01) {
    const k = ease.inOutCubic(prog(t, q.dist - .1, q.termina - .1)), y = RY + 96;
    c.save(); c.globalAlpha = aLl; c.strokeStyle = rgba(CREMA, .8); c.lineWidth = 4; c.lineCap = "round";
    linea(c, X0, y, lerp(X0, XL, k), y); linea(c, X0, y - 16, X0, y + 16);
    if (k > .98) linea(c, XL, y - 16, XL, y + 16);
    c.restore();
  }
  // La lupa: los tramos que ya no se ven a simple vista.
  lupa(c, m, t, ventana(t, q.p3 - .25, q.caben, .35, .5) * aRiel);

  // ===== El tiempo: a 10 m/s, cada tramo dura una décima parte del anterior =====
  const aTi = smooth(prog(t, q.tiempo - .2, q.tiempo + .4)) * (1 - smooth(prog(t, q.ese - .3, q.ese + .3))) * aRiel;
  if (aTi > .01) {
    const filas: [string, number, number][] = [["10", 0, q.cadaT], ["1", 1, q.tramoT], ["0.1", 2, q.dura], ["0.01", 3, q.menos]];
    const POS: [number, number, number][] = [[0, 1168, 52], [660, 1168, 48], [780, 1222, 44], [905, 1222, 40]];
    filas.forEach(([v, k, tc], i) => {
      const a = smooth(prog(t, tc - .12, tc + .12)) * aTi * (1 - .5 * smooth(prog(t, q.alcanza - .3, q.alcanza + .3)));
      const xc = (xk(k, 0) + xk(k + 1, 0)) / 2;
      etiqueta(c, v, "s", i === 0 ? xc : POS[i][0], POS[i][1], xc, RY + 20, POS[i][2], a);
    });
    // El pulso AGUA corre a velocidad constante: cruza cada tramo en una décima parte del tiempo del anterior.
    const tt = Math.max(0, t - TK0) * KL, xp = X(Math.min(10 * tt, L));
    const aP = smooth(prog(t, TK0 - .1, TK0 + .1)) * (1 - smooth(prog(t, TK1 + .4, TK1 + 1))) * aTi;
    if (aP > .01) {
      luz(c, xp, RY, 120, AGUA, .5 * aP); c.save(); c.globalAlpha = aP; c.fillStyle = "#DFF7F4"; c.beginPath(); c.arc(xp, RY, 9, 0, 6.29); c.fill(); c.restore();
    }
  }

  // ===== «Se acerca, sin pasarse nunca»: cada pulso recorre la barra y frena contra la estela, cada vez más cerca =====
  const aAc = ventana(t, q.ese - .1, TN0 + .2, .3, .6) * aRiel;
  if (aAc > .01) {
    const P = 1.2;
    for (let i = 0; i < 12; i++) {
      const s = (t - (q.ese - .1) - i * P) / P; if (s < 0 || s > 1.7) continue;
      const gap = 720 * 10 ** (-2.6 * s), x = XL - gap;
      const a = smooth(s / .12) * (1 - smooth((s - 1.05) / .6)) * aAc;
      luz(c, x, RY, 90, AGUA, .5 * a);
      c.save(); c.globalAlpha = a; c.fillStyle = "#DFF7F4"; c.beginPath(); c.arc(x, RY, 6, 0, 6.29); c.fill(); c.restore();
    }
  }

  // ===== La carrera: la línea de 111.1̄ m sube de la estela al friso =====
  const aLin = ventana(t, q.alcanza - .2, q.ese + .2, .4, .5) * aRiel;
  if (aLin > .01) {
    c.save(); c.globalAlpha = aLin * .7; c.strokeStyle = CREMA; c.lineWidth = 3; c.setLineDash([10, 10]);
    linea(c, XL, RY - 220, XL, PY + SUELO - 10); c.setLineDash([]); c.restore();
  }
  c.restore();

  // ===== La suma y el tiempo (pantalla, sobre la cámara) =====
  // Las cuentas van fijas en pantalla mientras la cámara recorre el riel; desde «ese número» viajan con ella.
  const fija = t < q.ese - .5, zc = fija ? 1 : z;
  const cam = (wx: number, wy: number) => fija ? { x: wx, y: wy } : { x: (wx - cx) * z + 540, y: (wy - cy) * z + 960 };
  const nP = piezasEn(t);
  const aCu = smooth(prog(t, q.p0 - .2, q.p0 + .1)) * (1 - smooth(prog(t, q.ese, q.ese + .6))) * aRiel;
  const junta = ease.inOutCubic(prog(t, q.ahi2 - .5, q.ahi2 + .3));
  const lado = ease.inOutCubic(prog(t, q.tiempo - .2, q.tiempo + .7));
  const pc = cam(lerp(540, 330, lado), 1345);
  cuenta(c, t, pc.x, pc.y, lerp(104, 90, lado) * zc, Math.min(nP, 30), junta, "m", aCu);
  if (aTi > .01) {
    const tt = Math.max(0, t - TK0) * KL, llego = tt >= L / 10 - 1e-6;
    const a = smooth(prog(t, q.tiempo - .1, q.tiempo + .5)) * aCu;
    const pt = cam(800, 1345);
    if (!llego) lectura(c, (Math.floor(Math.min(tt, L / 10) * 100) / 100).toFixed(2), "s", pt.x, pt.y, 92 * zc, BRASA, a);
    else cuenta(c, t, pt.x, pt.y, 92 * zc, 30, 1, "s", a, "11", ["10"]);
    // De dónde salen los segundos: Aquiles a 10 m/s (la tortuga, a 1 m/s).
    c.save(); c.globalAlpha = a * .72; c.font = mono(34 * zc); c.fillStyle = CREMA; c.textAlign = "center"; c.textBaseline = "alphabetic";
    c.fillText("a 10 m/s", pt.x, pt.y + 48 * zc); c.restore();
  }

  // ===== Textos =====
  const apagaFin = 1 - smooth(prog(t, DURACION - 1.2, DURACION - .1));
  c.save(); c.globalAlpha = smooth(prog(t, q.griego - .1, q.griego + .4)) * (1 - smooth(prog(t, TB0, TB0 + .4)));
  c.font = mono(38); c.fillStyle = rgba(CREMA, .66); c.textAlign = "center";
  // @ts-ignore letterSpacing existe en Chrome
  c.letterSpacing = "3px"; c.fillText("ZENÓN DE ELEA · SIGLO V a. C.", 540, 1360); c.restore();
  frase(c, t, q.corredor, q.tortE + .5, ["el más rápido ", { s: "jamás alcanza", it: true }, " a una tortuga"], 1480, 70, { x: 515, ancho: 870 });
  frase(c, t, q.son - .05, q.nadie - .4, ["Son ", { s: "infinitos tramos", it: true }], 1480, 84);
  frase(c, t, q.nadie, q.osi - .45, ["nadie termina ", { s: "infinitas cosas", it: true }, "…"], 1480, 70);
  frase(c, t, q.osi - .05, q.suma - .45, [{ s: "¿o sí?", it: true }], 1480, 110);
  frase(c, t, q.suma - .05, q.p0 + .4, [{ s: "Súmalos", it: true }], 1480, 110);
  frase(c, t, q.pedazos, q.tiempo - .3, ["infinitos pedazos, ", { s: "una distancia que se termina", it: true }], 1480, 66, { x: 515, ancho: 870 });
  frase(c, t, q.ysuma - .05, q.alcanza - .4, ["la suma de los tiempos ", { s: "también se acaba", it: true }], 1480, 66, { x: 515, ancho: 870 });
  frase(c, t, q.rebasa - .05, q.ese - .3, ["y la ", { s: "rebasa", it: true }], 1480, 96);
  frase(c, t, q.sin - .1, q.llama - .45, ["se acerca, ", { s: "sin pasarse nunca", it: true }], 1480, 70);
  frase(c, t, q.llama - .05, q.zenon - .3, ["se llama ", { s: "límite", it: true }], 1480, 116);
  // Zenón, en tipografía: su nombre y su error.
  const aZ = ventana(t, q.zenon + .15, q.equivoco - .2, .3, .4);
  if (aZ > .01) {
    c.save(); c.globalAlpha = aZ; c.font = serif(150); c.fillStyle = CREMA; c.textAlign = "center"; c.textBaseline = "alphabetic";
    c.fillText("Zenón", 540, 1170 + (1 - ease.outCubic(prog(t, q.zenon - .1, q.zenon + .5))) * 30);
    c.font = mono(38); c.fillStyle = rgba(CREMA, .6); c.fillText("ELEA · SIGLO V a. C.", 540, 1240); c.restore();
  }
  frase(c, t, q.pasos - .05, q.equivoco - .4, ["tenía razón: ", { s: "infinitos pasos", it: true }], 1480, 74);
  frase(c, t, q.equivoco, q.idea - .3, ["infinito ", { s: "no", it: true }, " quiere decir que nunca termina"], 1480, 64, { x: 515, ancho: 870 });
  const aC = ventana(t, q.calc - .1, q.porque - .6, .3, .4);
  if (aC > .01) {
    luz(c, 540, 1130, 380 + Math.sin(t * 2.2) * 50, BRASA, (.2 + Math.sin(t * 2.2) * .07) * aC);
    const zC = 1 + Math.max(0, t - q.calc) * .08;
    c.save(); c.globalAlpha = aC; c.translate(540, 1130); c.scale(zC, zC);
    c.font = serif(170, true); c.fillStyle = BRASA; c.textAlign = "center"; c.fillText("cálculo", 0, 50 + (1 - ease.outCubic(prog(t, q.calc - .1, q.calc + .5))) * 30); c.restore();
  }
  // El renglón.
  if (t > q.porque - .1) {
    const R: Trazo[] = [{ s: "100", it: false }, { s: " + ", it: false }, { s: "10", it: false }, { s: " + ", it: false }, { s: "1", it: false }, { s: " + … = ", it: false }, { s: "111.", it: false, color: BRASA }, { s: "1", it: false, color: BRASA }];
    const cajas = renglon(c, t, q.porque, q.ped2 - .1, R, 1170, 118, apagaFin);
    if (cajas.length) {
      const u = cajas[7], a = smooth(prog(t, q.ped2 - .2, q.ped2 + .2)) * apagaFin;
      c.save(); c.globalAlpha = a; c.strokeStyle = BRASA; c.lineWidth = 6; c.lineCap = "round";
      linea(c, u.x0 + 4, 1170 - 118 * .78, u.x1 - 4, 1170 - 118 * .78); c.restore();
    }
  }
  frase(c, t, q.partir - .05, q.aun - .45, ["partir algo en ", { s: "infinitos pedazos", it: true }, "…"], 1480, 70);
  frase(c, t, q.aun - .05, DURACION + 1, [{ s: "y aun así, llegar", it: true }], 1480, 92);

  vineta(c, 1);
  cabecera(c, t, 2, DURACION, smooth(prog(t, .2, .8)) * apagaFin);
  if (apagaFin < 1) { c.fillStyle = `rgba(0,0,0,${(1 - apagaFin) * .85})`; c.fillRect(0, 0, 1080, 1920); }
}

export const Pieza: React.FC = () => <Lienzo dibuja={dibuja} preparar={prepara} fondo={FONDO} />;
