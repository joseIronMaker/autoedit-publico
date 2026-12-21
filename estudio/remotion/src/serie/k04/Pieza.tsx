// Capítulo 4 de «Cálculo, el idioma del cambio»: por qué la derivada de x² es 2x.
// Una tarjeta de memoria («x²» por un lado, «2x» por el otro) se voltea y es un azulejo de Talavera de lado x. El lado
// crece un pelito h y el azulejo gana tres pedazos: dos tiras x·h (AGUA: el cambio) y una esquina h·h. Bajo la lupa, con
// h diez veces más chico la esquina cabe cien veces en la de antes: se esfuma. Luego una diana: el error de un dardo
// levanta su cuadrado (BRASA: el castigo, e²), las dos tiras de ese cuadrado se juntan en la flecha de corrección, que
// mide 2e, y el dardo avanza un cuarto de ella (paso de aprendizaje 0.25: el error se parte a la mitad en cada empujón).
// Proyección ortográfica con una perspectiva débil por objeto: cada cara plana se dibuja con una transformación afín
// exacta, así la textura del azulejo nunca se despega de su contorno. El renglón final: (x + h)² = x² + 2xh + h².
import React from "react";
import { azar, caida, resorte } from "../../kit";
import { cue, Lienzo, mono, serif } from "../../marca";
import type { Trazo } from "../calculo";
import { AGUA, BRASA, cabecera, clamp, CREMA, ease, FONDO, fondo, frase, lerp, lectura, luz, prog, renglon, respira, rgba, smooth, vineta } from "../calculo";
import palabras from "./palabras.json";
import duracion from "./duracion.json";

export const DURACION = duracion.dur;
const T = cue(palabras);
type Ctx = CanvasRenderingContext2D;
type Pt = { x: number; y: number };

const iSu = T("su área").i, iSacan = T("sacan la derivada").i, iQuedan = T("quedan las dos tiras").i, iEso = T("eso es dos x").i;
const iPorEso = T("por eso tantos").i, iDosTiras = T("dos tiras de azulejo").i;
const q = {
  der0: T("la derivada de").s, xc: T("x al cuadrado").s, dosx: T("es dos x").s, dosxE: T("es dos x").e,
  nunca: T("nunca te dijeron").s, porque: T("por qué").s, porqueE: T("por qué").e,
  azu: T("es un azulejo").s, azuE: T("es un azulejo").e,
  cuad: T("un cuadrado de lado").s, ladox: T("lado x").s, area: T("su área").s, areaE: T("x al cuadrado", iSu).e,
  preg: T("la derivada pregunta").s, si: T("si el lado crece").s, tant: T("tantito").s, que: T("qué tan rápido crece").s, queE: T("el área", T("qué tan rápido crece").i).e,
  estira: T("estira el lado").s, pelito: T("un pelito", T("estira el lado").i).s, pelitoE: T("un pelito", T("estira el lado").i).e,
  gano: T("el cuadrado ganó").s, arriba: T("una tira arriba").s, lado: T("una tira al lado").s, esq: T("un cuadradito").s, esqE: T("en la esquina").e,
  cada: T("cada tira mide").s, xpor: T("x por un pelito").s, xporE: T("x por un pelito").e, juntas: T("las dos juntas").s, dosxp: T("dos x por el pelito").s, dosxpE: T("dos x por el pelito").e,
  yesq: T("y la esquina un").s, ppp: T("un pelito por un pelito").s, pppE: T("un pelito por un pelito").e,
  haz: T("haz el pelito").s, diez: T("diez veces").s, chicoE: T("más chico").e,
  yesq2: T("y la esquina se hace").s, cien: T("cien veces").s, chicaE: T("más chica").e,
  esfuma: T("se esfuma").s, esfumaE: T("se esfuma").e,
  quedan: T("quedan las dos tiras").s, dosx2: T("dos x", iQuedan).s, nohabia: T("no había nada").s, memE: T("memorizar").e,
  ycuenta: T("y esta cuenta").s, artif: T("artificiales").s, artifE: T("artificiales").e, muchas: T("muchas ia").s, error1: T("su error").s,
  alcuad: T("al cuadrado", T("muchas ia").i).s, para: T("para corregirse").s, sacan: T("sacan la derivada").s, deriv2: T("derivada", iSacan).s,
  dosv: T("dos veces el error").s, dosvE: T("dos veces el error").e, fijate: T("fíjate").s,
  poq: T("si se equivocó poquito").s, corr: T("se corrige poquito").s, corrE: T("se corrige poquito").e,
  mucho: T("si se equivocó mucho").s, emp: T("el empujón es grande").s, grande: T("grande").s, grandeE: T("grande").e,
  castigo: T("el castigo crece").s, correc: T("y la corrección").s, tambien: T("también").s, tambienE: T("también").e,
  poreso: T("por eso tantos").s, modelos: T("modelos", iPorEso).s, poresoE: T("al cuadrado", iPorEso).e,
  dostiras: T("dos tiras de azulejo").s, esf3: T("se esfuma", iDosTiras).s, esf3E: T("se esfuma", iDosTiras).e,
  eso: T("eso es dos x").s, dosxF: T("dos x", iEso).s, fin: palabras[palabras.length - 1].e,
};

// ---------- utilidades ----------
const TALAVERA = "#2C4373", AGUADA = "rgba(96,122,178,0.55)";      // el azul del azulejo es su material, no un significado
function ventana(t: number, a: number, b: number, fi = .35, fo = .35) { return smooth(prog(t, a - fi, a)) * (1 - smooth(prog(t, b, b + fo))); }
function linea(c: Ctx, ax: number, ay: number, bx: number, by: number) { c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.stroke(); }
function poli(c: Ctx, p: Pt[]) { c.beginPath(); p.forEach((v, i) => (i ? c.lineTo(v.x, v.y) : c.moveTo(v.x, v.y))); c.closePath(); }
const golpecito = (t: number, t0: number, dur = .5) => { const u = (t - t0) / dur; return u <= 0 || u >= 1 ? 0 : Math.sin(Math.PI * u) * (1 - u); };

// ---------- la cámara: ortográfica, con perspectiva débil por objeto ----------
type Cam = { ox: number; oy: number; s: number; yaw: number; pitch: number; cx: number; cy: number; D: number };
const D_CAM = 7;
/** Factor de cercanía de un punto: lo que se acerca a la cámara (alto, o hacia abajo de la pantalla) se ve más grande. */
function kDe(m: Cam, X: number, Y: number, Z: number) {
  const dx = X - m.ox, dy = Y - m.oy, ry = dx * Math.sin(m.yaw) + dy * Math.cos(m.yaw);
  return m.D / Math.max(.5, m.D - ry * Math.cos(m.pitch) - Z * Math.sin(m.pitch));
}
function P(m: Cam, X: number, Y: number, Z = 0, k = 1): Pt {
  const dx = X - m.ox, dy = Y - m.oy, cs = Math.cos(m.yaw), sn = Math.sin(m.yaw);
  const rx = dx * cs - dy * sn, ry = dx * sn + dy * cs;
  return { x: m.cx + k * m.s * rx, y: m.cy + k * m.s * (ry * Math.sin(m.pitch) - Z * Math.cos(m.pitch)) };
}
/** Una imagen sobre un plano: (0,0) de la imagen cae en p00, (ancho,0) en p10 y (0,alto) en p01. Ortográfico = afín exacto. */
function cara(c: Ctx, img: HTMLCanvasElement, p00: Pt, p10: Pt, p01: Pt, alfa = 1, recorte?: (g: Ctx) => void) {
  if (alfa <= .01) return;
  const W = img.width, H = img.height;
  c.save(); c.globalAlpha *= alfa;
  c.transform((p10.x - p00.x) / W, (p10.y - p00.y) / W, (p01.x - p00.x) / H, (p01.y - p00.y) / H, p00.x, p00.y);
  if (recorte) { recorte(c); c.clip(); }
  c.drawImage(img, 0, 0); c.restore();
}
type Vo = { ox: number; oy: number; s: number; yaw: number; pitch: number; cx: number; cy: number };
function mezclaVo(a: Vo, b: Vo, k: number): Vo {
  return { ox: lerp(a.ox, b.ox, k), oy: lerp(a.oy, b.oy, k), s: a.s * (b.s / a.s) ** k, yaw: lerp(a.yaw, b.yaw, k), pitch: lerp(a.pitch, b.pitch, k), cx: lerp(a.cx, b.cx, k), cy: lerp(a.cy, b.cy, k) };
}
const VO0: Vo = { ox: .5, oy: -.5, s: 420, yaw: .3, pitch: Math.PI / 2, cx: 540, cy: 820 };
function camaraEn(t: number): Cam {
  const C: { t: number; d: number; v: Partial<Vo> }[] = [
    { t: 0, d: 4.2, v: { s: 540, yaw: .06 } },
    { t: q.azu, d: 1.7, v: { s: 530, yaw: -.2, pitch: 1.12, cy: 800 } },
    { t: q.que - .2, d: 2.4, v: { s: 500, yaw: .16, pitch: 1.0, ox: .56, oy: -.56 } },
    { t: q.gano - .2, d: 1.6, v: { s: 470, yaw: .34, pitch: .84, ox: .6, oy: -.62, cy: 840 } },
    { t: q.arriba - .3, d: 4.2, v: { yaw: -.12, pitch: .9 } },
    { t: q.cada - .1, d: 1.3, v: { s: 480, yaw: .1, pitch: 1.0, ox: .55, oy: -.55, cy: 800 } },
    { t: q.juntas - .1, d: 1.2, v: { s: 350, yaw: -.06, pitch: 1.12, ox: .5, oy: -.2, cy: 740 } },
    { t: q.yesq - .1, d: 1.0, v: { s: 470, yaw: .02, pitch: 1.2, ox: .62, oy: -.38, cx: 430, cy: 980 } },
    { t: q.quedan, d: 1.2, v: { s: 500, yaw: .16, pitch: 1.1, ox: .5, oy: -.5, cx: 540, cy: 780 } },
    { t: q.ycuenta - .1, d: 2.4, v: { s: 380, yaw: -.06, pitch: 1.05, ox: .5, oy: -.5, cx: 540, cy: 680 } },
    { t: q.dostiras - .2, d: 1.6, v: { s: 400, yaw: -.2, pitch: 1.12, ox: .5, oy: -.5, cx: 540, cy: 690 } },
    { t: q.esf3, d: 5.5, v: { yaw: .18, pitch: 1.02 } },
  ];
  let v = VO0;
  for (const k of C) { if (t < k.t) break; v = mezclaVo(v, { ...v, ...k.v }, ease.inOutCubic(prog(t, k.t, k.t + k.d))); }
  // La deriva: la cámara rodea lo que mira. Un círculo en pantalla tiene rapidez constante (nunca se detiene, como sí lo
  // hace un vaivén al dar la vuelta) y el giro y la inclinación oscilan con periodos que no coinciden.
  const cen = smooth(prog(t, q.azu, q.azu + 1.5)), w = .78;
  return { ...v, cx: v.cx + 27 * Math.cos(t * w), cy: v.cy + 20 * Math.sin(t * w),
    yaw: v.yaw + (.11 * Math.sin(t * .41) + .05 * Math.sin(t * 1.07 + 1)) * cen, pitch: v.pitch + .05 * Math.sin(t * .29 + .5) * cen,
    s: v.s * (1 + .025 * Math.sin(t * .53)), D: D_CAM };
}

// ---------- texturas (se pintan una vez) ----------
function lienzo(n = 1024) { const cv = document.createElement("canvas"); cv.width = cv.height = n; return { cv, g: cv.getContext("2d")! }; }
function petalo(g: Ctx, cx: number, cy: number, ang: number, largo: number, ancho: number, relleno: string | null, borde: string | null, lw: number) {
  g.save(); g.translate(cx, cy); g.rotate(ang);
  g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(largo * .25, -ancho, largo * .82, -ancho * .72, largo, 0); g.bezierCurveTo(largo * .82, ancho * .72, largo * .25, ancho, 0, 0); g.closePath();
  if (relleno) { g.fillStyle = relleno; g.fill(); }
  if (borde) { g.strokeStyle = borde; g.lineWidth = lw; g.stroke(); }
  g.restore();
}
/** Azulejo de Talavera pintado a mano: esmalte craquelado, marco, rosetón al centro, cuartos de flor en las esquinas. */
function talavera(tinta: string, aguada: string, esmalte: [string, string], claro: string, semilla: number, craquel = true, lado = 1024) {
  const N = 1024, { cv, g } = lienzo(lado), r = azar(semilla);
  g.scale(lado / N, lado / N);
  const bg = g.createRadialGradient(N * .42, N * .38, 60, N / 2, N / 2, N * .78);
  bg.addColorStop(0, esmalte[0]); bg.addColorStop(1, esmalte[1]); g.fillStyle = bg; g.fillRect(0, 0, N, N);
  if (craquel) {
    for (let i = 0; i < 2600; i++) { g.fillStyle = r() < .5 ? "rgba(90,80,60,0.08)" : "rgba(255,255,250,0.16)"; g.fillRect(r() * N, r() * N, 1 + r() * 2.5, 1 + r() * 2.5); }
    g.strokeStyle = "rgba(110,95,75,0.12)"; g.lineWidth = 1.3;
    for (let i = 0; i < 50; i++) {
      let x = r() * N, y = r() * N, a = r() * 6.28; g.beginPath(); g.moveTo(x, y);
      for (let k = 0; k < 7; k++) { a += (r() - .5) * 1.3; x += Math.cos(a) * (18 + r() * 40); y += Math.sin(a) * (18 + r() * 40); g.lineTo(x, y); }
      g.stroke();
    }
  }
  g.lineJoin = "round"; g.lineCap = "round";
  // Marco doble.
  g.strokeStyle = tinta; g.lineWidth = 16; g.strokeRect(34, 34, N - 68, N - 68); g.lineWidth = 5; g.strokeRect(70, 70, N - 140, N - 140);
  // Cuartos de flor en las esquinas: con los azulejos vecinos formarían la flor entera.
  for (const [cx, cy] of [[0, 0], [N, 0], [0, N], [N, N]]) {
    const base = Math.atan2(N / 2 - cy, N / 2 - cx);
    for (let k = -2; k <= 2; k++) petalo(g, cx, cy, base + k * .34 + (r() - .5) * .04, 236, 50, aguada, tinta, 6);
    g.fillStyle = tinta; g.beginPath(); g.arc(cx, cy, 46, 0, 6.29); g.fill();
    g.fillStyle = claro; g.beginPath(); g.arc(cx, cy, 18, 0, 6.29); g.fill();
  }
  // Motivos a media orilla.
  for (const [cx, cy, a] of [[N / 2, 70, Math.PI / 2], [N - 70, N / 2, Math.PI], [N / 2, N - 70, -Math.PI / 2], [70, N / 2, 0]]) {
    for (let k = -1; k <= 1; k++) petalo(g, cx, cy, a + k * .55, 122, 30, aguada, tinta, 5);
    g.fillStyle = tinta; g.beginPath(); g.arc(cx, cy, 22, 0, 6.29); g.fill();
  }
  // Tallos en diagonal con dos hojas cada uno.
  for (let k = 0; k < 4; k++) {
    const a = Math.PI / 4 + k * Math.PI / 2, ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux;
    g.strokeStyle = tinta; g.lineWidth = 6; g.beginPath();
    for (let i = 0; i <= 20; i++) { const d = 300 + i * 8.5, w = Math.sin(i * .5) * 12; const x = N / 2 + ux * d + nx * w, y = N / 2 + uy * d + ny * w; if (i) g.lineTo(x, y); else g.moveTo(x, y); }
    g.stroke();
    for (const [d, lado] of [[350, 1], [420, -1]]) petalo(g, N / 2 + ux * d, N / 2 + uy * d, a + lado * 1.0, 70, 18, tinta, null, 0);
  }
  // Rosetón: ocho pétalos con aguada, ocho finos de tinta entre ellos, un anillo de puntos.
  for (let k = 0; k < 8; k++) petalo(g, N / 2, N / 2, k * Math.PI / 4 + (r() - .5) * .03, 252, 70, aguada, tinta, 8);
  for (let k = 0; k < 8; k++) petalo(g, N / 2, N / 2, k * Math.PI / 4 + Math.PI / 8, 158, 30, tinta, null, 0);
  for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8 + Math.PI / 16; g.fillStyle = tinta; g.beginPath(); g.arc(N / 2 + Math.cos(a) * 300, N / 2 + Math.sin(a) * 300, 11, 0, 6.29); g.fill(); }
  g.fillStyle = tinta; g.beginPath(); g.arc(N / 2, N / 2, 74, 0, 6.29); g.fill();
  g.fillStyle = claro; g.beginPath(); g.arc(N / 2, N / 2, 38, 0, 6.29); g.fill();
  g.fillStyle = tinta; g.beginPath(); g.arc(N / 2, N / 2, 13, 0, 6.29); g.fill();
  return cv;
}
/** Tarjeta de memoria: papel con una sola cosa impresa. */
function tarjeta(semilla: number, pinta: (g: Ctx) => void) {
  const N = 1024, { cv, g } = lienzo(N), r = azar(semilla);
  const bg = g.createLinearGradient(0, 0, N, N); bg.addColorStop(0, "#E9E2D3"); bg.addColorStop(1, "#D3CAB7"); g.fillStyle = bg; g.fillRect(0, 0, N, N);
  for (let i = 0; i < 5000; i++) { g.fillStyle = r() < .5 ? "rgba(80,70,50,0.06)" : "rgba(255,255,255,0.12)"; g.fillRect(r() * N, r() * N, 1 + r() * 2, 1 + r() * 2); }
  g.strokeStyle = "rgba(60,50,40,0.14)"; g.lineWidth = 3; g.strokeRect(54, 54, N - 108, N - 108);
  pinta(g);
  return cv;
}
/** Diana de espuma: diez anillos crema y carbón, sin colores de marca. */
function dianaTex() {
  const N = 1024, { cv, g } = lienzo(N), r = azar(77);
  for (let i = 0; i < 10; i++) {
    const R = 500 - i * 50; g.fillStyle = i % 2 === 0 ? "#2A2521" : "#CFC5B1"; g.beginPath(); g.arc(N / 2, N / 2, R, 0, 6.29); g.fill();
  }
  g.save(); g.beginPath(); g.arc(N / 2, N / 2, 500, 0, 6.29); g.clip();
  for (let i = 0; i < 9000; i++) { g.fillStyle = r() < .5 ? "rgba(0,0,0,0.10)" : "rgba(255,255,255,0.07)"; g.fillRect(r() * N, r() * N, 1 + r() * 3, 1 + r() * 3); }
  g.restore();
  g.strokeStyle = "rgba(0,0,0,0.35)"; g.lineWidth = 3;
  for (let i = 0; i < 10; i++) { g.beginPath(); g.arc(N / 2, N / 2, 500 - i * 50, 0, 6.29); g.stroke(); }
  g.strokeStyle = "rgba(20,18,16,0.7)"; g.lineWidth = 3; linea(g, N / 2 - 18, N / 2, N / 2 + 18, N / 2); linea(g, N / 2, N / 2 - 18, N / 2, N / 2 + 18);
  return cv;
}

type Mundo = { tal: HTMLCanvasElement; talG: HTMLCanvasElement; brasa: HTMLCanvasElement; frente: HTMLCanvasElement; dorso: HTMLCanvasElement; diana: HTMLCanvasElement; polvo: { x: number; y: number; v: number; f: number }[] };
function prepara(): Mundo {
  const tal = talavera(TALAVERA, AGUADA, ["#F3ECDF", "#D9CEBB"], "#F1EADC", 11);
  const talG = talavera(TALAVERA, AGUADA, ["#F3ECDF", "#D9CEBB"], "#F1EADC", 11, true, 2048);
  const brasa = talavera("rgba(255,222,200,0.75)", "rgba(255,170,120,0.30)", ["rgba(226,115,63,0.62)", "rgba(150,62,28,0.62)"], "rgba(255,226,206,0.8)", 23, false);
  const frente = tarjeta(5, (g) => {
    g.fillStyle = BRASA; g.textAlign = "center"; g.textBaseline = "alphabetic";
    g.font = serif(560, true); g.fillText("x", 470, 720); g.font = serif(300, true); g.fillText("2", 700, 470);
  });
  const dorso = tarjeta(6, (g) => { g.fillStyle = AGUA; g.textAlign = "center"; g.textBaseline = "alphabetic"; g.font = serif(500, true); g.fillText("2x", 512, 700); });
  const r = azar(404), polvo = Array.from({ length: 60 }, () => ({ x: (r() - .5), y: (r() - .5), v: .4 + r(), f: r() * 6.28 }));
  return { tal, talG, brasa, frente, dorso, diana: dianaTex(), polvo };
}

// ---------- la mesa ----------
/** Papel milimétrico sobre la mesa, anclado al mundo: gira y se aleja con la cámara. */
function rejilla(c: Ctx, m: Cam, alfa: number) {
  if (alfa <= .01) return;
  const paso = .1, R = 1100 / m.s;
  const x0 = Math.floor((m.ox - R) / paso), x1 = Math.ceil((m.ox + R) / paso), y0 = Math.floor((m.oy - R * 1.6) / paso), y1 = Math.ceil((m.oy + R * 1.6) / paso);
  c.save(); c.lineWidth = 1;
  for (let i = x0; i <= x1; i++) {
    const fuerte = i % 5 === 0; c.strokeStyle = rgba(CREMA, (fuerte ? .05 : .022) * alfa);
    const a = P(m, i * paso, y0 * paso), b = P(m, i * paso, y1 * paso); linea(c, a.x, a.y, b.x, b.y);
  }
  for (let j = y0; j <= y1; j++) {
    const fuerte = j % 5 === 0; c.strokeStyle = rgba(CREMA, (fuerte ? .05 : .022) * alfa);
    const a = P(m, x0 * paso, j * paso), b = P(m, x1 * paso, j * paso); linea(c, a.x, a.y, b.x, b.y);
  }
  c.restore();
}
/** Sombra blanda de un polígono que flota a altura z: varias capas que se agrandan (sin blur). */
function sombraPoli(c: Ctx, m: Cam, pts: [number, number][], z: number, alfa: number, k = 1) {
  if (alfa <= .01) return;
  let cx = 0, cy = 0; pts.forEach(([x, y]) => { cx += x; cy += y; }); cx /= pts.length; cy /= pts.length;
  const dx = z * .25, dy = z * .55;
  c.save();
  for (let i = 0; i < 4; i++) {
    const e = 1 + (.03 + z * .35) * (i + 1) * .5;
    c.fillStyle = `rgba(0,0,0,${(.2 / (1 + z * 3)) * alfa})`;
    poli(c, pts.map(([x, y]) => P(m, cx + (x - cx) * e + dx, cy + (y - cy) * e + dy, 0, k)));
    c.fill();
  }
  c.restore();
}

// ---------- el azulejo ----------
/** Esquinas de la cara superior de una losa (X0..X1 × Y0..Y1) volteada un ángulo b alrededor del eje X = xe. */
function esquinas(X0: number, Y0: number, X1: number, Y1: number, z: number, b: number, xe: number): [number, number, number][] {
  const g = (X: number, Y: number): [number, number, number] => [xe + (X - xe) * Math.cos(b), Y, z + (X - xe) * Math.sin(b)];
  return [g(X0, Y0), g(X1, Y0), g(X1, Y1), g(X0, Y1)];
}
/** Una losa: cara superior con textura, cantos visibles en barro oscuro. El dorso se ve si la cara mira lejos. */
function losa(c: Ctx, m: Cam, o: { X0: number; Y0: number; X1: number; Y1: number; z: number; th: number; b?: number; xe?: number; frente: HTMLCanvasElement; dorso?: HTMLCanvasElement; alfa?: number; canto?: string; brillo?: number; k?: number }) {
  const A = o.alfa ?? 1; if (A <= .01) return;
  const b = o.b ?? 0, xe = o.xe ?? (o.X0 + o.X1) / 2;
  const k = o.k ?? kDe(m, (o.X0 + o.X1) / 2, (o.Y0 + o.Y1) / 2, o.z);
  const top = esquinas(o.X0, o.Y0, o.X1, o.Y1, o.z + o.th, b, xe), bot = esquinas(o.X0, o.Y0, o.X1, o.Y1, o.z, b, xe);
  const pt = top.map(([x, y, z]) => P(m, x, y, z, k)), pb = bot.map(([x, y, z]) => P(m, x, y, z, k));
  c.save(); c.globalAlpha *= A;
  // Cantos: los cuatro, dibujados del más lejano al más cercano; cada uno solo si mira a la cámara (área con signo).
  if (o.th > .002) {
    const caras = [0, 1, 2, 3].map((i) => { const j = (i + 1) % 4; return [pt[i], pt[j], pb[j], pb[i]]; });
    for (const f of caras) {
      const ar = (f[1].x - f[0].x) * (f[2].y - f[0].y) - (f[1].y - f[0].y) * (f[2].x - f[0].x);
      if (ar <= 0) continue;
      c.fillStyle = o.canto ?? "#4A3B30"; poli(c, f); c.fill();
      c.strokeStyle = "rgba(255,240,220,0.10)"; c.lineWidth = 1; poli(c, f); c.stroke();
    }
  }
  // Cara: ¿la vemos de frente o de espaldas? (signo del área proyectada).
  const ar = (pt[1].x - pt[0].x) * (pt[3].y - pt[0].y) - (pt[1].y - pt[0].y) * (pt[3].x - pt[0].x);
  const luzCara = .55 + .45 * Math.abs(Math.cos(b));
  if (ar > 0) cara(c, o.frente, pt[0], pt[1], pt[3]);
  else if (o.dorso) cara(c, o.dorso, pt[1], pt[0], pt[2]);
  if (luzCara < .999) { c.fillStyle = `rgba(0,0,0,${(1 - luzCara) * .8})`; poli(c, pt); c.fill(); }
  // Reflejo del esmalte: una banda que corre con la cámara.
  const br = o.brillo ?? 0;
  if (br > .01 && ar > 0) {
    const u = ((m.yaw * 2.6 + m.pitch * 1.8 + (m.cx - 540) * .004 + 40) % 1.8) - .4;
    c.save(); poli(c, pt); c.clip();
    const a = { x: lerp(pt[0].x, pt[2].x, u - .25), y: lerp(pt[0].y, pt[2].y, u - .25) }, z = { x: lerp(pt[0].x, pt[2].x, u + .25), y: lerp(pt[0].y, pt[2].y, u + .25) };
    const g = c.createLinearGradient(a.x, a.y, z.x, z.y);
    g.addColorStop(0, "rgba(255,250,240,0)"); g.addColorStop(.5, `rgba(255,250,240,${.2 * br})`); g.addColorStop(1, "rgba(255,250,240,0)");
    c.fillStyle = g; c.fillRect(-200, -200, 1500, 2400); c.restore();
  }
  c.restore();
  return pt;
}

/** Un pedazo que se mueve: rectángulo de largo L (eje propio) y ancho w, girado ang, con centro (x, y) a altura z. */
type Pieza = { x: number; y: number; L: number; w: number; ang: number; z: number };
function cuatro(p: Pieza): [number, number][] {
  const ux = Math.cos(p.ang), uy = Math.sin(p.ang), nx = -uy, ny = ux, a = p.L / 2, b = p.w / 2;
  return [[p.x - ux * a - nx * b, p.y - uy * a - ny * b], [p.x + ux * a - nx * b, p.y + uy * a - ny * b], [p.x + ux * a + nx * b, p.y + uy * a + ny * b], [p.x - ux * a + nx * b, p.y - uy * a + ny * b]];
}
/** Tira de luz AGUA: una lámina de vidrio que brilla. */
function tira(c: Ctx, m: Cam, p: Pieza, alfa: number, brillo = 1, relleno = .5, ref?: [number, number, number]) {
  if (alfa <= .01) return;
  const pts = cuatro(p), th = .018, k = ref ? kDe(m, ref[0], ref[1], p.z) : kDe(m, p.x, p.y, p.z);
  const piso = ref ? ref[2] : 0;
  if (p.z > piso + .01) sombraPoli(c, m, pts, p.z - piso, alfa, ref ? kDe(m, ref[0], ref[1], piso) : 1);
  const top = pts.map(([x, y]) => P(m, x, y, p.z + th, k)), bot = pts.map(([x, y]) => P(m, x, y, p.z, k));
  c.save(); c.globalAlpha *= alfa;
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4, f = [top[i], top[j], bot[j], bot[i]];
    const ar = (f[1].x - f[0].x) * (f[2].y - f[0].y) - (f[1].y - f[0].y) * (f[2].x - f[0].x);
    if (ar > 0) { c.fillStyle = rgba("#2E6E6A", .85); poli(c, f); c.fill(); }
  }
  c.fillStyle = rgba(AGUA, relleno); poli(c, top); c.fill();
  c.strokeStyle = rgba("#D8FFFB", .75); c.lineWidth = 2.2; poli(c, top); c.stroke();
  const ancho = Math.hypot(top[3].x - top[0].x, top[3].y - top[0].y);
  if (ancho < 9) {
    const m0 = { x: (top[0].x + top[3].x) / 2, y: (top[0].y + top[3].y) / 2 }, m1 = { x: (top[1].x + top[2].x) / 2, y: (top[1].y + top[2].y) / 2 };
    c.strokeStyle = rgba(AGUA, .95 * (1 - ancho / 9) + .3); c.lineWidth = 6 - ancho * .3; c.lineCap = "round"; linea(c, m0.x, m0.y, m1.x, m1.y);
  }
  const mx = (top[0].x + top[2].x) / 2, my = (top[0].y + top[2].y) / 2, L = Math.hypot(top[1].x - top[0].x, top[1].y - top[0].y);
  luz(c, mx, my, Math.max(40, L * .6), AGUA, .22 * brillo);
  c.restore();
}

/** Cota: una línea con topes, separada de la orilla, y su letra afuera. */
function cota(c: Ctx, m: Cam, ax: number, ay: number, bx: number, by: number, sep: number, txt: string, color: string, alfa: number, px = 66, k = 1) {
  if (alfa <= .01) return;
  const L = Math.hypot(bx - ax, by - ay), nx = -(by - ay) / L, ny = (bx - ax) / L;
  const A = P(m, ax + nx * sep, ay + ny * sep, 0, k), B = P(m, bx + nx * sep, by + ny * sep, 0, k);
  const A1 = P(m, ax + nx * (sep - .03), ay + ny * (sep - .03), 0, k), A2 = P(m, ax + nx * (sep + .03), ay + ny * (sep + .03), 0, k);
  const B1 = P(m, bx + nx * (sep - .03), by + ny * (sep - .03), 0, k), B2 = P(m, bx + nx * (sep + .03), by + ny * (sep + .03), 0, k);
  const E = P(m, (ax + bx) / 2 + nx * (sep + .12), (ay + by) / 2 + ny * (sep + .12), 0, k);
  c.save(); c.globalAlpha *= alfa; c.strokeStyle = rgba(color, .8); c.lineWidth = 3; c.lineCap = "round";
  linea(c, A.x, A.y, B.x, B.y); linea(c, A1.x, A1.y, A2.x, A2.y); linea(c, B1.x, B1.y, B2.x, B2.y);
  c.font = serif(px, true); c.fillStyle = color; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(txt, E.x, E.y);
  c.restore();
}

// ---------- el estado del azulejo en cada instante ----------
const H0 = .13;
function pelitoEn(t: number) {
  // «Si el lado crece tantito»: el lado lo intenta una y otra vez, cada 0.7 s, antes de estirarse de verdad.
  let h = .03 * (.5 - .5 * Math.cos(2 * Math.PI * Math.max(0, t - q.si - .2) / .7)) * ventana(t, q.si + .2, q.estira - .05, .3, .05);
  h = lerp(h, .34, ease.outBack(prog(t, q.estira, q.estira + .7), 1.4));
  h = lerp(h, H0, resorte(t - q.pelito, 1.5, .5));
  const ks = ease.inOutCubic(prog(t, q.diez - .1, q.chicoE));
  h = h * 10 ** (-ks);
  // Al final, el azulejo vuelve con su pelito a la vista.
  const vuelve = smooth(prog(t, q.dostiras - .2, q.dostiras + .8));
  return { h: lerp(h, H0, vuelve), ks: ks * (1 - vuelve) };
}
/** Tres pedazos: la tira de arriba, la del lado y la esquina, con la separación, el vuelo a la barra y el regreso. */
function pedazos(t: number, h: number) {
  const sep = .11 * ventana(t, q.gano + .55, q.yesq - .15, .5, .6), lev = .07 * ventana(t, q.gano + .55, q.yesq - .15, .5, .6);
  const hop = (t0: number) => .1 * golpecito(t, t0, .55);
  // Flotan: cada pedazo sube y baja a su ritmo (su sombra se abre y se cierra).
  const flota = (f: number) => lev * .45 * Math.sin(t * 2.3 + f);
  const tA: Pieza = { x: .5, y: -1 - h / 2 - sep, L: 1, w: h, ang: 0, z: lev + hop(q.arriba) + flota(0) };
  const tL: Pieza = { x: 1 + h / 2 + sep, y: -.5, L: 1, w: h, ang: Math.PI / 2, z: lev + hop(q.lado) + flota(2.1) };
  const esq: Pieza = { x: 1 + h / 2 + sep, y: -1 - h / 2 - sep, L: h, w: h, ang: 0, z: lev * 1.3 + hop(q.esq) + flota(4.2) };
  // Las dos juntas: vuelan a formar una barra de largo 2x debajo del azulejo, y regresan a su lugar con «¿y la esquina?».
  const kA = ease.inOutCubic(prog(t, q.juntas, q.juntas + .9)) * (1 - ease.inOutCubic(prog(t, q.yesq - .05, q.yesq + .75)));
  const kL = ease.inOutCubic(prog(t, q.juntas + .2, q.juntas + 1.1)) * (1 - ease.inOutCubic(prog(t, q.yesq + .05, q.yesq + .85)));
  const YB = .36;
  const vuela = (p: Pieza, k: number, x: number, ang: number): Pieza => ({ ...p, x: lerp(p.x, x, k), y: lerp(p.y, YB + h / 2, k), ang: lerp(p.ang, ang, k), z: p.z * (1 - k) + .32 * Math.sin(Math.PI * k) });
  return { tA: vuela(tA, kA, 0, 0), tL: vuela(tL, kL, 1, 0), esq, kA, kL, YB };
}

// ---------- la lupa ----------
function lupaMarco(c: Ctx, x: number, y: number, r: number, alfa: number) {
  c.save(); c.globalAlpha *= alfa;
  // Mango hacia abajo a la derecha.
  const a = .9, x1 = x + Math.cos(a) * (r + 14), y1 = y + Math.sin(a) * (r + 14), x2 = x + Math.cos(a) * (r + 190), y2 = y + Math.sin(a) * (r + 190);
  c.lineCap = "round"; c.strokeStyle = "#1C1A18"; c.lineWidth = 46; linea(c, x1, y1, x2, y2);
  c.strokeStyle = "#2D2925"; c.lineWidth = 34; linea(c, x1, y1, x2, y2);
  c.strokeStyle = "rgba(255,240,220,0.18)"; c.lineWidth = 4; linea(c, x1 - 10, y1 + 8, x2 - 10, y2 + 8);
  c.strokeStyle = "#4A4541"; c.lineWidth = 24; c.beginPath(); c.arc(x, y, r + 10, 0, 6.29); c.stroke();
  c.strokeStyle = "#8E857A"; c.lineWidth = 3; c.beginPath(); c.arc(x, y, r + 21, Math.PI * 1.05, Math.PI * 1.55); c.stroke();
  c.fillStyle = "rgba(255,250,240,0.05)"; c.beginPath(); c.ellipse(x - r * .32, y - r * .42, r * .45, r * .22, -.5, 0, 6.29); c.fill();
  c.restore();
}

// ---------- el dardo ----------
/** Dardo clavado visto desde arriba: punta en (x, y); el cuerpo sale en la dirección de pantalla (dx, dy), hacia la cámara. */
function dardo(c: Ctx, x: number, y: number, esc: number, dx: number, dy: number, inclina: number, alfa: number, alto = 0) {
  if (alfa <= .01) return;
  const a = Math.atan2(dy, dx) + inclina, ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux, L = 170 * esc;
  const p = (d: number, w = 0) => ({ x: x + ux * L * d + nx * w, y: y + uy * L * d + ny * w });
  c.save(); c.globalAlpha *= alfa; c.lineCap = "round";
  // Sombra sobre la diana (la lámpara está arriba): cae hacia abajo y se separa del dardo cuando éste brinca.
  c.strokeStyle = `rgba(0,0,0,${.32 / (1 + alto * 4)})`; c.lineWidth = 12 * esc;
  const so = 60 * alto;
  linea(c, x + so * .3, y + so, x + so * .3 + ux * L * .55, y + so + Math.abs(uy) * L * .2 + L * .45);
  // Punta de acero.
  const q0 = p(0), q1 = p(.16); c.strokeStyle = "#CFC8BE"; c.lineWidth = 3.2 * esc; linea(c, q0.x, q0.y, q1.x, q1.y);
  // Barril moleteado.
  const b0 = p(.16), b1 = p(.48);
  const g = c.createLinearGradient(b0.x + nx * 9 * esc, b0.y + ny * 9 * esc, b0.x - nx * 9 * esc, b0.y - ny * 9 * esc);
  g.addColorStop(0, "#3A3734"); g.addColorStop(.45, "#C4BDB2"); g.addColorStop(1, "#2C2A28");
  c.strokeStyle = g; c.lineWidth = 17 * esc; linea(c, b0.x, b0.y, b1.x, b1.y);
  c.strokeStyle = "rgba(20,18,16,0.5)"; c.lineWidth = 1.5 * esc;
  for (let i = 0; i < 7; i++) { const m = p(.2 + i * .04, 0); linea(c, m.x + nx * 8 * esc, m.y + ny * 8 * esc, m.x - nx * 8 * esc, m.y - ny * 8 * esc); }
  // Caña y aletas.
  const s0 = p(.48), s1 = p(.8); c.strokeStyle = "#24211F"; c.lineWidth = 8 * esc; linea(c, s0.x, s0.y, s1.x, s1.y);
  const f0 = p(.7), f1 = p(1, 0), fa = p(.8, 30 * esc), fb = p(.8, -30 * esc), fc = p(1.02, 26 * esc), fd = p(1.02, -26 * esc);
  c.fillStyle = "#DCD4C4"; c.strokeStyle = "#2A2623"; c.lineWidth = 2.5 * esc;
  for (const [u, v] of [[fa, fc], [fb, fd]] as const) { c.beginPath(); c.moveTo(f0.x, f0.y); c.lineTo(u.x, u.y); c.lineTo(v.x, v.y); c.lineTo(f1.x, f1.y); c.closePath(); c.fill(); c.stroke(); }
  c.restore();
}

/** Flecha plana sobre la diana: de (ax, ay) a (bx, by) en el mundo, gruesa w, punta en b. */
function flechaMundo(c: Ctx, m: Cam, ax: number, ay: number, bx: number, by: number, w: number, z: number, alfa: number, k = 1) {
  if (alfa <= .01) return;
  const L = Math.hypot(bx - ax, by - ay); if (L < .005) return;
  const ux = (bx - ax) / L, uy = (by - ay) / L, nx = -uy, ny = ux, pt = Math.min(w * 3.2, L * .5);
  const q = (x: number, y: number) => P(m, x, y, z, k);
  const pts = [q(ax + nx * w / 2, ay + ny * w / 2), q(bx - ux * pt + nx * w / 2, by - uy * pt + ny * w / 2), q(bx - ux * pt + nx * w * 1.5, by - uy * pt + ny * w * 1.5), q(bx, by),
    q(bx - ux * pt - nx * w * 1.5, by - uy * pt - ny * w * 1.5), q(bx - ux * pt - nx * w / 2, by - uy * pt - ny * w / 2), q(ax - nx * w / 2, ay - ny * w / 2)];
  c.save(); c.globalAlpha *= alfa;
  const ma = q((ax + bx) / 2, (ay + by) / 2); luz(c, ma.x, ma.y, L * m.s * .55, AGUA, .2);
  c.fillStyle = rgba(AGUA, .9); poli(c, pts); c.fill();
  c.strokeStyle = rgba("#E2FFFC", .7); c.lineWidth = 2; poli(c, pts); c.stroke();
  c.restore();
}

// ---------- los dardos: cada uno con su error y sus empujones ----------
const CX = .5, CY = -.5;
type Tiro = { ang: number; e0: number; tl: number; empujes: number[] };
const HOP = .34;
function errorEn(d: Tiro, t: number) {
  let e = d.e0;
  for (const tp of d.empujes) { if (t < tp) break; e = lerp(e, e / 2, ease.inOutCubic(prog(t, tp, tp + HOP))); }
  return e;
}
function altoEn(d: Tiro, t: number) { let z = 0; for (const tp of d.empujes) z += Math.sin(Math.PI * prog(t, tp, tp + HOP)) * (t > tp && t < tp + HOP ? 1 : 0); return z * .12; }
const TA: Tiro = { ang: 1.2, e0: .42, tl: q.artifE + .1, empujes: [q.fijate + .35] };
const TB: Tiro = { ang: -2.25, e0: .15, tl: q.poq + .32, empujes: [q.corr + .75] };
const TC: Tiro = { ang: 1.42, e0: .62, tl: q.mucho + .34, empujes: [q.grande + .05] };
const MUCHOS: Tiro[] = [[-2.6, .3], [-1.0, .45], [.3, .32], [1.25, .55], [2.3, .36], [-1.72, .48]].map(([ang, e0], i) => ({
  ang, e0, tl: q.poreso + .05 + i * .16, empujes: [0, 1, 2, 3, 4].map((k) => q.modelos + .25 + k * .56),
}));

/** Un tiro completo: el cuadrado del error, la raya del error, las dos tiras que se vuelven flecha y el dardo. */
type OpTiro = { alfa: number; zb: number; tex: HTMLCanvasElement; raya?: number; cuadro?: number; tiras?: number; vuelo?: number; flecha?: number; eFija?: number };
function tiro(c: Ctx, m: Cam, t: number, d: Tiro, o: OpTiro) {
  const A = o.alfa; if (A <= .01 || t < d.tl - .4) return;
  const e = o.eFija ?? errorEn(d, t), ux = Math.cos(d.ang), uy = Math.sin(d.ang), nx = -uy, ny = ux;
  const Dx = CX + ux * e, Dy = CY + uy * e, zb = o.zb;
  const kz = (z: number) => kDe(m, CX, CY, z);            // una sola perspectiva para todo lo que está sobre la diana
  const clavado = t >= d.tl;
  // El cuadrado del error: una losa BRASA que se levanta sobre la raya del error.
  const sq = (o.cuadro ?? 0) * (clavado ? 1 : 0);
  if (sq > .01) {
    const w = e * ease.outBack(clamp(sq), 1.3), zq = zb + .02 + .04 * clamp(sq);
    const pts: [number, number][] = [[CX, CY], [Dx, Dy], [Dx - nx * w, Dy - ny * w], [CX - nx * w, CY - ny * w]];
    sombraPoli(c, m, pts, zq - zb, A * .8, kz(zb));
    const k = kz(zq), p = pts.map(([x, y]) => P(m, x, y, zq, k));
    c.save(); c.globalAlpha *= A * clamp(sq * 1.5);
    cara(c, o.tex, p[0], p[1], p[3]);
    c.strokeStyle = rgba("#FFD6BC", .8); c.lineWidth = 2.5; poli(c, p); c.stroke();
    luz(c, (p[0].x + p[2].x) / 2, (p[0].y + p[2].y) / 2, Math.max(30, w * m.s * .8), BRASA, .18);
    c.restore();
  }
  // La raya del error: de lo real (el centro) a lo dicho (el dardo).
  const ry = (o.raya ?? 0) * (clavado ? 1 : 0);
  if (ry > .01) {
    const k = kz(zb), a = P(m, CX, CY, zb + .005, k), b = P(m, lerp(CX, Dx, clamp(ry)), lerp(CY, Dy, clamp(ry)), zb + .005, k);
    c.save(); c.globalAlpha *= A; c.strokeStyle = rgba(CREMA, .95); c.lineWidth = 5; c.setLineDash([16, 10]); linea(c, a.x, a.y, b.x, b.y); c.setLineDash([]);
    c.fillStyle = CREMA; c.beginPath(); c.arc(a.x, a.y, 8, 0, 6.29); c.fill(); c.restore();
  }
  // La derivada: el cuadrado crece un pelito y gana dos tiras de largo e; se juntan detrás del dardo y empujan: 2e.
  const ti = (o.tiras ?? 0) * (clavado ? 1 : 0), vu = clamp(o.vuelo ?? 0), hh = .045, ref: [number, number, number] = [CX, CY, zb];
  if (ti > .01 && vu < .999) {
    const zt = zb + .062;
    const s1: Pieza = { x: Dx + ux * hh / 2 - nx * e / 2, y: Dy + uy * hh / 2 - ny * e / 2, L: e, w: hh, ang: Math.atan2(-ny, -nx), z: zt };
    const s2: Pieza = { x: CX + ux * e / 2 - nx * (e + hh / 2), y: CY + uy * e / 2 - ny * (e + hh / 2), L: e, w: hh, ang: d.ang, z: zt };
    const k1 = ease.inOutCubic(prog(vu, 0, .85)), k2 = ease.inOutCubic(prog(vu, .15, 1));
    const v1 = { ...s1, x: lerp(s1.x, Dx + ux * e / 2, k1), y: lerp(s1.y, Dy + uy * e / 2, k1), ang: lerpAng(s1.ang, d.ang, k1), z: zt + .25 * Math.sin(Math.PI * k1) };
    const v2 = { ...s2, x: lerp(s2.x, Dx + ux * e * 1.5, k2), y: lerp(s2.y, Dy + uy * e * 1.5, k2), ang: lerpAng(s2.ang, d.ang, k2), z: zt + .25 * Math.sin(Math.PI * k2) };
    const aT = A * clamp(ti * 2);
    tira(c, m, v1, aT, 1.2, .5, ref); tira(c, m, v2, aT, 1.2, .5, ref);
    // La esquinita de ese crecimiento: también se esfuma.
    const pk: Pieza = { x: Dx + ux * hh / 2 - nx * (e + hh / 2), y: Dy + uy * hh / 2 - ny * (e + hh / 2), L: hh, w: hh, ang: d.ang, z: zt };
    tira(c, m, pk, aT * (1 - clamp(vu * 3)) * .7, .5, .3, ref);
  }
  // La flecha de corrección: mide 2e y empuja desde atrás, hacia el centro.
  const fl = (o.flecha ?? 0) * (clavado ? 1 : 0);
  if (fl > .01) flechaMundo(c, m, Dx + ux * 2 * e, Dy + uy * 2 * e, Dx + ux * .012, Dy + uy * .012, .06, zb + .07, A * fl, kz(zb + .07));
  // El dardo: vuela, se clava, tiembla; en cada empujón brinca a su nuevo lugar.
  // Se inclina hacia el lado libre (+n, lejos de su cuadrado y de su flecha) y hacia la cámara.
  const alto = altoEn(d, t), k = kz(zb + alto);
  let pt = P(m, Dx, Dy, zb + alto, k);
  const cola = P(m, Dx + nx * .32, Dy + ny * .32, zb + alto + .42, k), ddx = cola.x - pt.x, ddy = cola.y - pt.y, dl = Math.hypot(ddx, ddy) || 1;
  let esc = m.s / 330 * k * (1 + alto * 2);
  if (!clavado) {
    // Llega por el lado de su cola, de grande a su tamaño. El vuelo se acorta (y el dardo crece menos) para que ni la punta
    // ni la cola crucen la cabecera (y < 210) ni la franja de la frase (y > 1380).
    const f = ease.inCubic(prog(t, d.tl - .3, d.tl)), uy = ddy / dl, L1 = 170 * esc;
    const hueco = uy < -.01 ? (pt.y - 210) / -uy : uy > .01 ? (1380 - pt.y) / uy : 1e4;
    const scMax = clamp(hueco / L1, 1, 2.6), dist = Math.max(0, Math.min(520, hueco - L1 * scMax));
    pt = { x: pt.x + ddx / dl * dist * (1 - f), y: pt.y + uy * dist * (1 - f) }; esc *= 1 + (scMax - 1) * (1 - f);
  }
  const tiembla = clavado ? .16 * Math.exp(-(t - d.tl) * 6) * Math.sin((t - d.tl) * 46) : 0;
  dardo(c, pt.x, pt.y, esc, ddx, ddy, tiembla, A * smooth(prog(t, d.tl - .26, d.tl - .16)), alto);
}
function lerpAng(a: number, b: number, k: number) { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return a + d * k; }

// ---------- el azulejo con sus pedazos, para la vista normal y para la lupa ----------
function azulejo(c: Ctx, m: Cam, t: number, M: Mundo, enLupa: boolean) {
  const { h } = pelitoEn(t);
  const th = .07, kT = kDe(m, CX, CY, th), ref: [number, number, number] = [CX, CY, 0];
  const tex = enLupa ? M.talG : M.tal;
  // La tarjeta: cae girando, se voltea (x² ↔ 2x), y en «es un azulejo» su dorso es Talavera y cae con peso.
  const caer = caida(t, 1.5, .32, 26);
  const zCae = t < .9 ? Math.max(0, caer.z) : 0;
  const giro = t < 1.4 ? (1 - ease.outCubic(prog(t, 0, 1.4))) * .55 : 0;
  // Volteos: 0 = x² arriba, π = 2x arriba. En «nunca te dijeron por qué», tres volteos de memoria; en «es un azulejo», el último.
  const v1 = ease.inOutCubic(prog(t, q.dosx + .05, q.dosx + .5)) * Math.PI;
  const dr = [q.nunca, q.nunca + .34, q.nunca + .68].reduce((acc, t0) => acc + ease.inOutCubic(prog(t, t0, t0 + .3)) * Math.PI, 0);
  const vF = ease.inOutCubic(prog(t, q.azu - .1, q.azu + .5)) * Math.PI;
  const esAzulejo = t > q.azu + .2;
  // Se queda de canto, temblando, en «¿por qué?»: la regla no se sostiene sola.
  const duda = ventana(t, q.porque, q.azu - .1, .2, .1) * (.45 + Math.sin(t * 11) * .05);
  const b = v1 + dr + vF + duda;
  // Al final, un último toque: el azulejo se asienta (cae en DURACION − 2.4, con el golpe de la mezcla).
  const zT = zCae + Math.abs(Math.sin(b)) * .22 + duda * .3 + (esAzulejo ? .3 * golpecito(t, q.azu - .1, .75) + .16 * golpecito(t, DURACION - 3.05, .65) : 0);
  // La sombra sigue a la cara volteada: de canto casi no da sombra.
  const FOOT = esquinas(0, -1, 1, 0, 0, b, .5).map(([x, y]) => [x, y] as [number, number]);
  if (!esAzulejo) {
    c.save(); const cc = P(m, CX, CY, 0); c.translate(cc.x, cc.y); c.rotate(giro); c.translate(-cc.x, -cc.y);
    sombraPoli(c, m, FOOT, zT, 1);
    losa(c, m, { X0: 0, Y0: -1, X1: 1, Y1: 0, z: zT, th: .012, b, xe: .5, frente: M.frente, dorso: M.dorso, canto: "#BDB3A1" });
    c.restore();
    return;
  }
  if (zT > .01) sombraPoli(c, m, FOOT, zT, 1);
  losa(c, m, { X0: 0, Y0: -1, X1: 1, Y1: 0, z: zT, th, b, xe: .5, frente: tex, dorso: tex, brillo: enLupa ? .6 : 1, k: kDe(m, CX, CY, zT) });
  if (enLupa) {
    const esf = smooth(prog(t, q.esfuma - .05, q.esfuma + .5));
    tira(c, m, { x: .5, y: -1 - h / 2, L: 1, w: h, ang: 0, z: th - .018 }, 1, 1, .5, ref);
    tira(c, m, { x: 1 + h / 2, y: -.5, L: 1, w: h, ang: Math.PI / 2, z: th - .018 }, 1, 1, .5, ref);
    tira(c, m, { x: 1 + h / 2, y: -1 - h / 2, L: h, w: h, ang: 0, z: th - .018 }, (1 - esf), 1.6, .62, ref);
    return;
  }
  // El área: una ola BRASA que llena la cara en «su área: x al cuadrado».
  const aArea = ventana(t, q.area + .1, q.preg + .2, .2, .8);
  if (aArea > .01) {
    const X1 = ease.inOutCubic(prog(t, q.area, q.areaE));
    const pts = [P(m, 0, -1, th, kT), P(m, X1, -1, th, kT), P(m, X1, 0, th, kT), P(m, 0, 0, th, kT)];
    c.save(); c.globalAlpha = aArea * .5; c.fillStyle = rgba(BRASA, .55); poli(c, pts); c.fill(); c.restore();
    const cen = P(m, .5, -.5, th, kT); luz(c, cen.x, cen.y, 380, BRASA, .2 * aArea);
  }
  // Cotas del lado x.
  const k0 = kDe(m, CX, CY, 0);
  const aX = ventana(t, q.ladox - .1, q.gano + .2, .3, .5);
  cota(c, m, 0, 0, 1, 0, .1, "x", CREMA, aX, 66, k0);
  cota(c, m, 0, -1, 0, 0, .1, "x", CREMA, ventana(t, q.ladox + .2, q.gano + .2, .3, .5), 66, k0);
  // «Si el lado crece tantito»: flechitas AGUA que empujan las dos orillas, una y otra vez.
  const aEmp = ventana(t, q.si + .3, q.estira + .1, .3, .2);
  if (aEmp > .01) {
    for (let i = 0; i < 2; i++) {
      const u = (((t - q.si) / .7 + i * .5) % 1 + 1) % 1, d = .04 + .12 * ease.outCubic(u), a = aEmp * Math.sin(Math.PI * u);
      flechaMundo(c, m, 1.03, -.5, 1.09 + d, -.5, .035, th, a, kT);
      flechaMundo(c, m, .5, -1.03, .5, -1.09 - d, .035, th, a, kT);
    }
  }
  if (h < .0005) return;
  // ===== Los tres pedazos =====
  const P3 = pedazos(t, h);
  const aEsq = 1 - smooth(prog(t, q.esfuma, q.esfuma + .5)) * (t < q.dostiras ? 1 : 0) - smooth(prog(t, q.esf3, q.esf3 + .6)) * (t > q.dostiras ? 1 : 0);
  const pulso = (t0: number) => 1 + 1.4 * golpecito(t, t0, .8);
  const brillaFin = t > q.dosxF - .1 ? 1 + .8 * Math.sin((t - q.dosxF) * 5) ** 2 : 1;
  const base = th - .018;
  tira(c, m, { ...P3.esq, z: P3.esq.z + base }, clamp(aEsq) * .8, pulso(q.esq), .32, ref);
  tira(c, m, { ...P3.tA, z: P3.tA.z + base * (1 - P3.kA) }, 1, pulso(q.arriba) * pulso(q.dosx2) * brillaFin, .5, ref);
  tira(c, m, { ...P3.tL, z: P3.tL.z + base * (1 - P3.kL) }, 1, pulso(q.lado) * pulso(q.dosx2 + .15) * brillaFin, .5, ref);
  // «Un pelito»: la cota h sobre el ancho de la tira del lado.
  cota(c, m, 1, 0, 1 + h, 0, .1, "h", AGUA, ventana(t, q.pelito, q.gano + .3, .2, .4), 64, k0);
  // «Cada tira mide x por un pelito»: x a lo largo de cada una.
  const aC = ventana(t, q.xpor - .2, q.juntas - .1, .3, .3);
  if (aC > .01) {
    cota(c, m, 1, P3.tA.y - h / 2, 0, P3.tA.y - h / 2, .08, "x", CREMA, aC, 60, k0);
    cota(c, m, P3.tL.x + h / 2, 0, P3.tL.x + h / 2, -1, .08, "x", CREMA, aC, 60, k0);
  }
  // «Quedan las dos tiras»: cada una mide x.
  const aQ = ventana(t, q.quedan + .3, q.ycuenta - .1, .3, .4);
  if (aQ > .01) {
    cota(c, m, 1, -1 - h, 0, -1 - h, .1, "x", AGUA, aQ, 64, k0);
    cota(c, m, 1 + h, 0, 1 + h, -1, .1, "x", AGUA, aQ, 64, k0);
  }
  // La barra de las dos juntas: 2x de largo.
  const aB = ventana(t, q.dosxp - .3, q.yesq - .1, .3, .3) * smooth(prog(P3.kL, .9, 1));
  cota(c, m, -.5, P3.YB + h, 1.5, P3.YB + h, .1, "2x", AGUA, aB, 76, k0);
}

// ---------- el cuadro ----------
function dibuja(c: Ctx, t: number, M: Mundo) {
  const rs = respira(t, 1.3);
  const m = camaraEn(t);
  fondo(c, t, { rejilla: 0, lampara: 1 });
  c.save();
  c.translate(540, 960); c.rotate(rs.r); c.scale(rs.s, rs.s); c.translate(-540 + rs.x, -960 + rs.y);

  const aDiana = ventana(t, q.ycuenta + .3, q.dostiras + .3, .4, .7);
  rejilla(c, m, 1 - aDiana * .4);

  // ===== 1-8. La tarjeta que es azulejo =====
  const encoge = 1 - ease.inOutCubic(prog(t, q.ycuenta, q.ycuenta + 1.6));            // el azulejo se mete en el centro de la diana
  const regresa = resorte(t - q.dostiras - .25, 1.1, .55);                            // y al final sale de él
  const escala = t < q.dostiras ? encoge : regresa;
  if (escala > .01) {
    c.save();
    const ctr = P(m, CX, CY, 0); c.translate(ctr.x, ctr.y); c.scale(escala, escala); c.translate(-ctr.x, -ctr.y);
    azulejo(c, m, t, M, false);
    c.restore();
  }

  // ===== 7. La esquina bajo la lupa =====
  const aLupa = ventana(t, q.yesq + .5, q.quedan + .2, .55, .5);
  const ent = 1 - ease.outCubic(prog(t, q.yesq - .05, q.yesq + .6)), sal = ease.inCubic(prog(t, q.quedan, q.quedan + .55));
  if (aLupa > .01) {
    const kc = P(m, 1 + H0 / 2, -1 - H0 / 2, .07, kDe(m, CX, CY, .07));
    const lr = 250, lx = kc.x + ent * 520 + sal * 640, ly = kc.y + ent * 420 - sal * 120;
    const MAG = 3.4, ml: Cam = { ...m, s: m.s * MAG, ox: 1 + H0 / 2, oy: -1 - H0 / 2, cx: lx, cy: ly };
    const { h, ks } = pelitoEn(t);
    c.save(); c.beginPath(); c.arc(lx, ly, lr, 0, 6.29); c.clip();
    c.fillStyle = "#15120F"; c.fillRect(lx - lr, ly - lr, lr * 2, lr * 2);
    rejilla(c, ml, 1.4);
    azulejo(c, ml, t, M, true);
    const zt = .07 + .002, kL = kDe(ml, CX, CY, zt);
    // La rejilla de diez por diez sobre la esquina de antes, y los cortes de las tiras.
    const aG = smooth(prog(t, q.haz + .2, q.diez));
    if (aG > .01) {
      const p = (X: number, Y: number) => P(ml, X, Y, zt, kL);
      c.save(); c.globalAlpha = aG * (1 - smooth(prog(t, q.chicaE, q.chicaE + .6)));
      c.strokeStyle = rgba(AGUA, .55); c.lineWidth = 1.6;
      for (let i = 0; i <= 10; i++) {
        const v = i * H0 / 10;
        let a = p(1 + v, -1), b = p(1 + v, -1 - H0); linea(c, a.x, a.y, b.x, b.y);
        a = p(1, -1 - v); b = p(1 + H0, -1 - v); linea(c, a.x, a.y, b.x, b.y);
        a = p(1 + v, -1); b = p(1 + v, -.6); linea(c, a.x, a.y, b.x, b.y);        // rebanadas de la tira del lado
        a = p(1, -1 - v); b = p(.6, -1 - v); linea(c, a.x, a.y, b.x, b.y);        // y de la de arriba
      }
      // El contorno de la esquina de antes (fantasma) y de las tiras de antes.
      c.setLineDash([10, 8]); c.strokeStyle = rgba(AGUA, .85); c.lineWidth = 2.5;
      poli(c, [p(1, -1), p(1 + H0, -1), p(1 + H0, -1 - H0), p(1, -1 - H0)]); c.stroke(); c.setLineDash([]);
      // Cuántas esquinas nuevas caben en la vieja: se encienden una por una hasta cien.
      const n = Math.floor(clamp((t - q.yesq2 - .15) / 1.25) * 100);
      for (let i = 0; i < n; i++) {
        const cx = i % 10, cy = Math.floor(i / 10), edad = t - q.yesq2 - .15 - i * .0125;
        c.fillStyle = rgba(AGUA, .12 + .4 * Math.exp(-edad * 4));
        poli(c, [p(1 + cx * H0 / 10, -1 - cy * H0 / 10), p(1 + (cx + 1) * H0 / 10, -1 - cy * H0 / 10), p(1 + (cx + 1) * H0 / 10, -1 - (cy + 1) * H0 / 10), p(1 + cx * H0 / 10, -1 - (cy + 1) * H0 / 10)]);
        c.fill();
      }
      c.restore();
    }
    // Se esfuma: la esquinita se vuelve polvo AGUA que sube y se apaga.
    if (t > q.esfuma - .05) {
      const u = t - q.esfuma + .05, o = P(ml, 1 + h / 2, -1 - h / 2, zt, kL);
      for (const d of M.polvo) {
        const a = clamp(1 - u / (1 + d.v * .6)) * smooth(prog(u, 0, .15));
        if (a <= .01) continue;
        const x = o.x + d.x * 40 + Math.sin(u * 2 + d.f) * 30 * u + d.x * u * 120, y = o.y + d.y * 40 - u * 140 * d.v;
        c.fillStyle = rgba(AGUA, a * .9); c.beginPath(); c.arc(x, y, 2 + d.v * 2.5, 0, 6.29); c.fill();
      }
    }
    c.restore();
    lupaMarco(c, lx, ly, lr, 1);
    // Lecturas fuera de la lupa: el pelito entre diez; cuántas esquinas nuevas caben en la de antes.
    const sinLect = 1 - smooth(prog(t, q.esfuma - .25, q.esfuma + .05));
    const aR1 = smooth(prog(t, q.diez - .1, q.diez + .3)) * aLupa * sinLect, aR2 = smooth(prog(t, q.yesq2 + .1, q.yesq2 + .4)) * aLupa * sinLect;
    const f10 = 10 ** ks, n100 = Math.max(1, Math.floor(clamp((t - q.yesq2 - .15) / 1.25) * 100));
    lectura(c, `h ÷ ${ks > .999 ? "10" : f10.toFixed(1)}`, "", 540, 1250, 76, AGUA, aR1);
    c.save(); c.globalAlpha = aR2; c.font = mono(28); c.fillStyle = rgba(CREMA, .55); c.textAlign = "center"; c.fillText("ESQUINAS NUEVAS EN LA DE ANTES", 540, 1310); c.restore();
    lectura(c, String(n100), "", 540, 1390, 76, AGUA, aR2);
  }

  // ===== 9-13. La diana =====
  if (aDiana > .01) {
    const zb = .06;
    const abre = ease.outCubic(prog(t, q.ycuenta + .2, q.ycuenta + 1.7));
    const hundir = ease.inCubic(prog(t, q.dostiras - .3, q.dostiras + .7));
    c.save();
    const ctr = P(m, CX, CY, 0); const zz = 1 + hundir * 2.2; c.translate(ctr.x, ctr.y); c.scale(zz, zz); c.translate(-ctr.x, -ctr.y);
    c.globalAlpha = aDiana;
    // La diana: se abre en anillos desde donde estaba el azulejo; abajo, su canto oscuro.
    const R = 1, k0 = kDe(m, CX, CY, 0), kb = kDe(m, CX, CY, zb), rr = 500 * abre;
    sombraPoli(c, m, Array.from({ length: 28 }, (_, i) => [CX + Math.cos(i / 28 * 6.283) * R * abre, CY + Math.sin(i / 28 * 6.283) * R * abre] as [number, number]), zb, 1, k0);
    const q0 = P(m, CX - R, CY - R, 0, k0), q1 = P(m, CX + R, CY - R, 0, k0), q2 = P(m, CX - R, CY + R, 0, k0);
    c.save(); c.transform((q1.x - q0.x) / 1024, (q1.y - q0.y) / 1024, (q2.x - q0.x) / 1024, (q2.y - q0.y) / 1024, q0.x, q0.y);
    c.fillStyle = "#171512"; c.beginPath(); c.arc(512, 512, rr, 0, 6.29); c.fill(); c.restore();
    cara(c, M.diana, P(m, CX - R, CY - R, zb, kb), P(m, CX + R, CY - R, zb, kb), P(m, CX - R, CY + R, zb, kb), 1, (g) => { g.beginPath(); g.arc(512, 512, rr, 0, 6.29); });
    // Los tiros.
    const tex = M.brasa;
    const fA = ventana(t, TA.tl - .4, q.poq - .2, .01, .4);
    tiro(c, m, t, TA, { alfa: fA, zb, tex, raya: smooth(prog(t, q.error1 - .1, q.error1 + .5)), cuadro: prog(t, q.alcuad, q.alcuad + .7),
      tiras: smooth(prog(t, q.deriv2 - .1, q.deriv2 + .3)), vuelo: prog(t, q.dosv, q.dosv + .9), flecha: smooth(prog(t, q.dosv + .75, q.dosv + .95)) });
    const fB = ventana(t, TB.tl - .4, q.poreso - .2, .01, .4) * (1 - .45 * smooth(prog(t, q.mucho, q.mucho + .4)));
    tiro(c, m, t, TB, { alfa: fB, zb, tex, raya: smooth(prog(t, TB.tl, TB.tl + .3)), cuadro: prog(t, TB.tl + .1, TB.tl + .6),
      tiras: smooth(prog(t, q.corr - .15, q.corr + .1)), vuelo: prog(t, q.corr + .1, q.corr + .6), flecha: smooth(prog(t, q.corr + .5, q.corr + .65)) * (1 - smooth(prog(t, q.corrE + .4, q.corrE + .8))) });
    // El de «mucho»: después, en «el castigo crece con el error», se desliza y su cuadrado y su flecha crecen juntos.
    const fC = ventana(t, TC.tl - .4, q.poreso - .1, .01, .4);
    const barre = ventana(t, q.castigo - .1, q.poreso - .25, .3, .3);
    const eBarre = .35 + .23 * Math.sin((t - q.castigo) * 2 * Math.PI / 3.4 - .171);
    const eC = lerp(errorEn(TC, t), eBarre, barre);
    tiro(c, m, t, TC, { alfa: fC, zb, tex, raya: smooth(prog(t, TC.tl, TC.tl + .3)), cuadro: prog(t, TC.tl + .1, TC.tl + .7),
      tiras: smooth(prog(t, q.emp - .15, q.emp + .1)), vuelo: prog(t, q.emp + .05, q.emp + .65), flecha: smooth(prog(t, q.emp + .55, q.emp + .7)), eFija: eC });
    // Muchos modelos a la vez: cada empujón parte su error a la mitad.
    for (const d of MUCHOS) {
      const fl = d.empujes.reduce((acc, tp) => Math.max(acc, ventana(t, tp - .18, tp + HOP, .12, .2)), 0);
      tiro(c, m, t, d, { alfa: ventana(t, d.tl - .4, q.dostiras + .2, .01, .6), zb, tex, raya: smooth(prog(t, d.tl, d.tl + .3)) * .8, cuadro: prog(t, d.tl + .05, d.tl + .5) * .75, flecha: fl });
    }
    c.restore();
    // El tablero de lecturas: error, castigo = error², corrección = 2 × error. El error se redondea ANTES de elevarlo.
    const aT = ventana(t, q.castigo - .05, q.poreso - .45, .3, .35);   // se va antes de que entre la frase
    if (aT > .01) {
      const e2 = Math.round(eC * 100) / 100;
      const X = [230, 540, 850], Y = 1300;
      c.save(); c.globalAlpha = aT; c.font = mono(28); c.fillStyle = rgba(CREMA, .55); c.textAlign = "center";
      c.fillText("ERROR", X[0], Y); c.fillText("CASTIGO", X[1], Y); c.fillText("CORRECCIÓN", X[2], Y);
      c.font = mono(30); c.fillStyle = rgba(CREMA, .45); c.fillText("e", X[0], Y + 140); c.fillText("e²", X[1], Y + 140); c.fillText("2 × e", X[2], Y + 140);
      c.restore();
      lectura(c, e2.toFixed(2), "", X[0], Y + 88, 64, CREMA, aT);
      lectura(c, (e2 * e2).toFixed(4), "", X[1], Y + 88, 64, BRASA, aT);
      lectura(c, (2 * e2).toFixed(2), "", X[2], Y + 88, 64, AGUA, aT);
    }
  }

  // ===== frases =====
  frase(c, t, q.nunca, q.azu - .15, ["Nunca te dijeron ", { s: "por qué", it: true }], 1480, 76);
  frase(c, t, q.azu, q.cuad - .1, ["Es un ", { s: "azulejo", it: true }], 1480, 84);
  frase(c, t, q.area, q.preg - .1, ["Su área: ", { s: "x²", it: true }], 1480, 84);
  frase(c, t, q.si, q.que - .15, ["si el lado crece ", { s: "tantito", it: true }, "…"], 1480, 72);
  frase(c, t, q.que, q.estira - .1, ["¿qué tan rápido crece ", { s: "el área", it: true }, "?"], 1480, 68);
  frase(c, t, q.pelito, q.gano - .15, ["un ", { s: "pelito", it: true }, ": h"], 1480, 80);
  frase(c, t, q.gano, q.arriba - .1, ["tres ", { s: "pedazos", it: true }], 1480, 84);
  frase(c, t, q.cada, q.juntas - .15, ["cada tira: ", { s: "x · h", it: true, color: AGUA }], 1480, 80);
  frase(c, t, q.juntas, q.yesq - .15, ["las dos juntas: ", { s: "2x · h", it: true, color: AGUA }], 1480, 80);
  frase(c, t, q.ppp, q.haz - .1, ["la esquina: ", { s: "h · h", it: true, color: AGUA }], 1480, 80);
  frase(c, t, q.esfuma, q.quedan - .1, ["se ", { s: "esfuma", it: true }], 1480, 84);
  frase(c, t, q.nohabia, q.ycuenta - .1, ["No había nada que memorizar"], 1480, 72);
  frase(c, t, q.alcuad, q.deriv2 - .15, ["el error ", { s: "al cuadrado", it: true }], 1480, 80);
  frase(c, t, q.dosv, q.fijate + .9, ["la derivada: ", { s: "dos veces el error", it: true, color: AGUA }], 1480, 68);
  frase(c, t, q.poq, q.mucho - .15, ["se equivocó ", { s: "poquito", it: true }], 1480, 80);
  frase(c, t, q.mucho, q.castigo - .2, ["se equivocó ", { s: "mucho", it: true }], 1480, 80);
  frase(c, t, q.poreso, q.dostiras - .2, ["por eso: ", { s: "el error al cuadrado", it: true }], 1480, 70);
  // «Dos x»: el resultado, grande, mientras las dos tiras brillan.
  const a2x = ventana(t, q.dosx2 - .05, q.ycuenta - .1, .1, .4);
  if (a2x > .01) {
    const qq = resorte(t - q.dosx2 + .05, 1.4, .45);
    c.save(); c.globalAlpha = a2x; c.translate(540, 1330); c.scale(qq, qq); c.font = serif(190, true); c.fillStyle = AGUA; c.textAlign = "center"; c.fillText("2x", 0, 0); c.restore();
    luz(c, 540, 1280, 260, AGUA, .16 * a2x);
  }

  // ===== el renglón =====
  const aZ = smooth(prog(t, q.dostiras + .2, q.dostiras + .6));
  if (aZ > .01) {
    const esf = smooth(prog(t, q.esf3, q.esf3 + .8));
    const RENGLON: Trazo[] = [
      { s: "(x + h)²", it: true }, { s: " = ", it: false }, { s: "x²", it: true, color: BRASA }, { s: " + ", it: false },
      { s: "2xh", it: true, color: AGUA }, { s: " + ", it: false, color: rgba(CREMA, 1 - esf * .75) }, { s: "h²", it: true, color: rgba(AGUA, 1 - esf * .8) },
    ];
    const cajas = renglon(c, t, q.dostiras + .3, q.esf3 + .2, RENGLON, 1240, 104, aZ);
    if (cajas.length && t > q.dosxF - .2) {
      const b = cajas[4], a = smooth(prog(t, q.dosxF - .2, q.dosxF + .3)) * aZ;
      luz(c, (b.x0 + b.x1) / 2, 1205, 150, AGUA, .35 * a * (1 + Math.sin(t * 3.6) * .2));
      c.save(); c.globalAlpha = a; c.strokeStyle = AGUA; c.lineWidth = 4; c.lineCap = "round";
      linea(c, b.x0 + 6, 1290, lerp(b.x0 + 6, b.x1 - 6, ease.outCubic(prog(t, q.dosxF - .2, q.dosxF + .4))), 1290); c.restore();
    }
    frase(c, t, q.eso, DURACION + 1, ["eso es ", { s: "dos x", it: true, color: AGUA }], 1480, 84);
  }
  c.restore();

  vineta(c, 1);
  const fin = 1 - smooth(prog(t, DURACION - 1.2, DURACION - .1));
  cabecera(c, t, 4, DURACION, smooth(prog(t, .2, .8)) * fin);
  if (fin < 1) { c.fillStyle = `rgba(0,0,0,${(1 - fin) * .85})`; c.fillRect(0, 0, 1080, 1920); }
}

export const Pieza: React.FC = () => <Lienzo dibuja={dibuja} preparar={prepara} fondo={FONDO} />;
