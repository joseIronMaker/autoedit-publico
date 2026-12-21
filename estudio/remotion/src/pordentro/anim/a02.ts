// Clase 2 · ReAct: razona, actúa, observa… y otra vuelta.
// Un cliente de Texas pregunta por WhatsApp cuánto cuesta en DÓLARES un pastel para 20. Miga no trae un plan: cada vuelta
// la comanda recibe tres sellos en el margen. RAZONA y ACTÚA los pone la máquina de escribir (el modelo: piensa y escribe
// qué herramienta quiere); OBSERVA lo pone la estación (la herramienta: lo que el mundo contestó). En el margen se ve el
// ritmo R-A-O, R-A-O, R… La vuelta 2 depende de la 1: el 650 que observó la primera brinca, como una ficha, al argumento
// de la segunda. En la vuelta 3 el sello ACTÚA se levanta y regresa: ya no pide nada, y la respuesta sale al teléfono.
//
// TRAMOS (entre uno y otro el video enseña la terminal; todo sale de t y de g.m, así que retoma solo):
//   1 · [0, vuelve1 + 1.4]         el WhatsApp, la comanda entra a la máquina, vuelta 1 (catálogo) completa.
//   2 · [r2 - .5, vuelve2 + 1.4]   vuelta 2: el 650 viaja de la observación 1 a la acción 2; tipo de cambio.
//   3 · [r3 - .5, fin]             vuelta 3: razona, no pide nada, contesta; la respuesta llega al teléfono.
//
// MARCAS (g.m): msg entra; r1 a1 lleva1 o1 vuelve1; r2 liga a2 lleva2 o2 vuelve2; r3 nopide contesta sale fin.
//   Opcionales: nR nA nO (la voz nombra cada sello: brinca en su cojín); v1 v2 v3 (cambia el letrero «vuelta N»).
//   miga (la cámara se abre y aparece la máquina) y puntos (el cliente ve «escribiendo…»); g.cps_resp: letras por
//   segundo de la respuesta (26 si no se da).
//   rN/aN/oN = el sello de esa letra despega (toca el papel 0.4 s después; el texto empieza 0.55 s después).
//   llevaN/vuelveN = la comanda vuela a la estación / regresa (1.1 s). liga = se encierra el dato de la vuelta 1.
//
// SONIDOS (para P.grafico(..., sonidos={...})):
//   maquina:  [[r1+.55, r1+.55+len(razona1)/26], [a1+.55, a1+.55+len(actua1)/26], [r2+.55, …razona2], [a2+.55, …actua2],
//              [r3+.55, …razona3], [contesta, contesta+len(respuesta)/26]]
//   sellos:   [r1+.4, a1+.4, o1+.4, r2+.4, a2+.4, o2+.4, r3+.4]
//   vuelos:   [entra, lleva1, vuelve1, a2+.55+pos(dato1 en actua2)/26-.85, lleva2, vuelve2, sale]
//   fichas:   [o2+.1]            (el tablero del tipo de cambio gira)
//   tarjetas: [nopide]           (el sello ACTÚA se levanta y vuelve a su cojín)
//   burbujas: [msg, sale+1.3]
//
// TEXTOS (g.txt) que llena la corrida grabada; los de TXT0 son DE PRUEBA, cifras incluidas.
import { clamp, ease, lerp, prog, smooth } from "../../kit";
import {
  aparece, bez, bordes, COL, Ctx, dibujaCatalogo, envuelve, estacion, fm, fs, maquina, mostrador, Msg, rr, sombra, telefono, vaiven,
} from "./mostrador";

export const DUR0 = 45;
const M0 = {
  msg: 0, entra: 3.6,
  r1: 5.2, a1: 9.2, lleva1: 11.3, o1: 12.7, vuelve1: 16.6,
  r2: 18.2, liga: 20.4, a2: 22.9, lleva2: 25.2, o2: 26.4, vuelve2: 29.2,
  r3: 30.6, nopide: 32.4, contesta: 33.4, sale: 39.6, fin: 44.5,
};
const TXT0 = {                                                    // la corrida grabada del 29-nov-2026 (escena.py los relee del cast)
  pregunta: "Hi! How much is a tres leches cake for 20 people, in dollars?",
  razona1: "…I'll start with the `catalogo` tool to find the initial price. Let's get this done!",
  actua1: "catalogo {'producto': 'tres leches'}",
  observa1: "Tres leches: chico (10 personas) $380, mediano (20) $690, grande (40) $1,150.",
  dato1: "690",                                                   // lo que la vuelta 2 toma de la 1 (debe aparecer en observa1 y actua2)
  razona2: "…Gotta ensure I'm using the correct value when generating the estimate. That's the key next step.",
  actua2: "tipo_de_cambio {'moneda': 'USD', 'pesos': 690}",
  observa2: "690 pesos = 35.36 USD (1 USD = 19.5117 pesos, 2026-11-27).",
  tasa: "19.5117",
  razona3: "…Perfect, that should do the trick!",
  respuesta: "Hello! Our medium tres leches cake for 20 people costs 690 Mexican pesos, which is approximately 35.36 USD. Let me know if you would like to place an order!",
  hora: "10:42", hora2: "10:43",
  cat: [["tres leches", "$380 · $690"], ["chocolate", "$420 · $720"], ["zanahoria", "$450 · $780"], ["pay de queso", "$320"]] as [string, string][],
};

// ------------------------------------------------------------------ dónde está cada cosa (mundo = pantalla con z = 1)
const MAQ: [number, number] = [600, 1380];
const CAT: [number, number] = [300, 440], CAMBIO: [number, number] = [840, 440];
const HOME_R: [number, number] = [180, 1135], HOME_A: [number, number] = [180, 1305], HOME_O: [number, number] = [570, 470];
const HW = 660, COLX = 196, LH = 44, CPS = 26, CPS_O = 45, FT = 25;
const LINEA_ROD = 1150, TOPE_ROD = 760, LINEA_EST = 720;
const VERDE = "#2c6b55", AZUL = "#2c3e63";
const SELLO: Record<string, [string, string]> = { R: ["RAZONA", AZUL], A: ["ACTÚA", COL.ACENTO], O: ["OBSERVA", VERDE] };
const TINTA_DE: Record<string, string> = { cli: COL.TINTA, R: AZUL, A: "#c4502f", O: VERDE, resp: COL.TINTA };

type Pose = { x: number; top: number; s: number; rot: number; a: number };
const vuela = (a: Pose, b: Pose, u: number, alto = -170): Pose => {
  const k = ease.inOutCubic(clamp(u));
  const [x, top] = bez([[a.x, a.top], [a.x, a.top + alto], [b.x, b.top + alto], [b.x, b.top]], k);
  return { x, top, s: lerp(a.s, b.s, k), rot: lerp(a.rot, b.rot, k) + .1 * Math.sin(k * Math.PI), a: lerp(a.a, b.a, k) };
};

// ------------------------------------------------------------------ la comanda de tres sellos (objeto de esta clase)
type Fila = { k: "cli" | "R" | "A" | "O" | "resp"; txt: string; t: number; cps?: number };
type Lay = { f: Fila; i: number; y0: number; ls: string[]; ini: number[]; h: number; tt: number; cps: number };
/** Acomoda las filas que ya existen en el instante t. La altura crece suave, renglón por renglón, conforme se teclea. */
function arma(c: Ctx, filas: Fila[], t: number) {
  c.save(); c.font = fm(FT);
  const lays: Lay[] = []; let y = 84;
  filas.forEach((f, i) => {
    if (f.k !== "cli" && t < f.t) return;
    const ls = envuelve(c, f.txt, HW - COLX - 28), ini: number[] = [];
    let acc = 0; for (const l of ls) { ini.push(acc); acc += l.length + 1; }
    const tt = f.k === "cli" ? -1e9 : f.k === "resp" ? f.t : f.t + .55, cps = f.cps ?? (f.k === "O" ? CPS_O : CPS);
    let h: number;
    if (f.k === "cli") h = ls.length * LH + 22;
    else {
      h = (LH + 22) * smooth(prog(t, f.t, f.t + .3));
      for (let j = 1; j < ls.length; j++) { const tj = tt + ini[j] / cps; h += LH * smooth(prog(t, tj - .08, tj + .16)); }
    }
    lays.push({ f, i, y0: y, ls, ini, h, tt, cps }); y += h;
  });
  c.restore();
  return { lays, alto: y };
}
/** Dónde queda (en coordenadas de la hoja) la primera aparición de `sub` en una fila. */
function ubica(c: Ctx, L: Lay, sub: string) {
  const k = L.f.txt.indexOf(sub); if (k < 0 || !sub) return null;
  let j = 0; while (j + 1 < L.ls.length && L.ini[j + 1] <= k) j++;
  c.save(); c.font = fm(FT);
  const x0 = COLX + c.measureText(L.ls[j].slice(0, k - L.ini[j])).width, w = c.measureText(sub).width;
  c.restore();
  return { x: x0, y: L.y0 + 34 + j * LH, w, k };
}
const hashf = (i: number, j: number) => { const s = Math.sin(i * 12.9898 + j * 78.233) * 43758.5453; return s - Math.floor(s); };

/** La huella de un sello de goma en el margen: marco, letras y unos huecos donde no agarró la tinta. */
function huella(c: Ctx, x: number, y: number, txt: string, color: string, k: number, i: number) {
  if (k <= .003) return;
  c.save(); c.translate(x, y); c.rotate(((i * 37) % 7 - 3) * .014); const e = 1.22 - .22 * k; c.scale(e, e); c.globalAlpha *= k;
  c.font = fm(24, true); const w = Math.min(160, c.measureText(txt).width + 26);
  c.strokeStyle = color; c.lineWidth = 3.5; rr(c, -w / 2, -22, w, 44, 7); c.stroke();
  c.fillStyle = color; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(txt, 0, 2, w - 14);
  c.fillStyle = "rgba(236,230,216,0.55)";
  for (let q = 0; q < 14; q++) { c.beginPath(); c.arc((hashf(i, q) - .5) * w, (hashf(q, i) - .5) * 40, 1 + 2.2 * hashf(q + 3, i), 0, 6.2832); c.fill(); }
  c.restore();
}

function hoja(c: Ctx, p: Pose, t: number, lays: Lay[], alto: number, num: string) {
  if (p.a <= .003) return;
  const H = Math.max(alto + 70, 470);
  c.save(); c.globalAlpha *= p.a;
  c.translate(p.x, p.top + 260 * p.s); c.rotate(p.rot); c.scale(p.s, p.s); c.translate(-HW / 2, -260);
  sombra(c, 0, 0, HW, H, 6, .45, 6, 22, 6, 4);
  c.fillStyle = COL.PAPEL; c.beginPath(); c.moveTo(0, 14);
  for (let i = 0; i <= 24; i++) c.lineTo(i * HW / 24, i % 2 ? 4 : 14);
  c.lineTo(HW, H); c.lineTo(0, H); c.closePath(); c.fill();
  const pg = c.createLinearGradient(0, 0, 0, H); pg.addColorStop(0, "rgba(255,255,255,0.18)"); pg.addColorStop(1, "rgba(120,100,60,0.12)");
  c.fillStyle = pg; c.fill();
  c.strokeStyle = "rgba(200,80,60,0.35)"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(COLX - 14, 30); c.lineTo(COLX - 14, H - 10); c.stroke();
  c.fillStyle = COL.TINTA; c.font = fm(22, true); c.textBaseline = "alphabetic"; c.textAlign = "left"; c.fillText("COMANDA", 26, 58);
  c.textAlign = "right"; c.fillStyle = COL.ACENTO; c.fillText(num, HW - 26, 58); c.textAlign = "left";
  for (const L of lays) {
    const { f } = L;
    if (L.i > 0) { c.strokeStyle = "rgba(60,70,90,0.16)"; c.lineWidth = 1.5; c.setLineDash([6, 8]); c.beginPath(); c.moveTo(20, L.y0 + 2); c.lineTo(HW - 20, L.y0 + 2); c.stroke(); c.setLineDash([]); }
    if (f.k === "cli") { c.fillStyle = "rgba(28,30,36,0.55)"; c.font = fm(21, true); c.fillText("CLIENTE", 28, L.y0 + 34); }
    const s = SELLO[f.k];
    if (s) huella(c, 98, L.y0 + 27, s[0], s[1], ease.outCubic(prog(t, f.t + .4, f.t + .52)), L.i);
    c.font = fm(FT); c.fillStyle = TINTA_DE[f.k];
    const n = f.k === "cli" ? 1e9 : Math.floor((t - L.tt) * L.cps);
    L.ls.forEach((ln, j) => { const r = n - L.ini[j]; if (r > 0) c.fillText(ln.slice(0, r), COLX, L.y0 + 34 + j * LH); });
  }
  c.restore();
}
/** De coordenadas de la hoja a coordenadas del mundo. */
function aMundo(p: Pose, lx: number, ly: number): [number, number] {
  const ux = (lx - HW / 2) * p.s, uy = (ly - 260) * p.s, cs = Math.cos(p.rot), sn = Math.sin(p.rot);
  return [p.x + ux * cs - uy * sn, p.top + 260 * p.s + ux * sn + uy * cs];
}

// ------------------------------------------------------------------ el sello de goma y su cojín de tinta
function selloGoma(c: Ctx, x: number, y: number, rotulo: string, color: string, aplasta = 0, rot = 0, alfa = 1) {
  if (alfa <= .003) return;
  c.save(); c.globalAlpha *= alfa; c.translate(x, y); c.rotate(rot); c.scale(1, 1 - .14 * aplasta);
  sombra(c, -64, -60, 128, 60, 10, .3, 4, 14, 4, 4);
  c.fillStyle = "#1d1e22"; rr(c, -62, -14, 124, 14, 3); c.fill();
  c.fillStyle = color; rr(c, -60, -5, 120, 5, 2); c.fill();
  const g = c.createLinearGradient(0, -64, 0, -14); g.addColorStop(0, "#b07a4e"); g.addColorStop(1, "#6a4227");
  c.fillStyle = g; rr(c, -68, -64, 136, 52, 9); c.fill();
  c.strokeStyle = "rgba(255,230,200,0.18)"; c.lineWidth = 2; rr(c, -66, -62, 132, 48, 8); c.stroke();
  c.fillStyle = COL.PAPEL; rr(c, -56, -55, 112, 33, 4); c.fill();
  c.fillStyle = color; c.font = fm(18, true); c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(rotulo, 0, -38, 104);
  const n = c.createLinearGradient(-15, 0, 15, 0); n.addColorStop(0, "#4a2e1b"); n.addColorStop(.5, "#8a5a37"); n.addColorStop(1, "#3c2415");
  c.fillStyle = n; c.fillRect(-15, -108, 30, 46);
  const k = c.createRadialGradient(-12, -138, 3, 0, -128, 42); k.addColorStop(0, "#e9b386"); k.addColorStop(.6, "#8d5a35"); k.addColorStop(1, "#4b2d19");
  c.fillStyle = k; c.beginPath(); c.ellipse(0, -128, 38, 29, 0, 0, 6.2832); c.fill();
  c.restore();
}
function cojin(c: Ctx, x: number, y: number, color: string, alfa: number) {
  if (alfa <= .003) return;
  c.save(); c.globalAlpha *= alfa;
  sombra(c, x - 84, y - 10, 168, 30, 9, .35, 0, 10, 4, 3);
  const g = c.createLinearGradient(0, y - 10, 0, y + 20); g.addColorStop(0, "#4a4e58"); g.addColorStop(1, "#24262c");
  c.fillStyle = g; rr(c, x - 84, y - 10, 168, 30, 9); c.fill();
  c.fillStyle = color; c.globalAlpha *= .85; rr(c, x - 72, y - 6, 144, 14, 5); c.fill();
  c.restore();
}
/** Dónde está un sello: en su cojín, o yendo, golpeando y regresando (cada uso dura 1.05 s; toca el papel a los 0.4 s). */
function poseSello(t: number, home: [number, number], usos: { t0: number; dest: [number, number] }[]) {
  for (const { t0, dest } of usos) {
    const u = t - t0;
    if (u < 0 || u > 1.05) continue;
    if (u < .4) { const k = ease.inOutCubic(u / .4); const [x, y] = bez([home, [home[0], home[1] - 170], [dest[0], dest[1] - 190], dest], k); return { x, y, ap: 0, rot: -.25 * Math.sin(k * Math.PI) }; }
    if (u < .55) return { x: dest[0], y: dest[1], ap: Math.sin((u - .4) / .15 * Math.PI), rot: 0 };
    const k = ease.inOutCubic((u - .55) / .5); const [x, y] = bez([dest, [dest[0], dest[1] - 190], [home[0], home[1] - 170], home], k);
    return { x, y, ap: 0, rot: .2 * Math.sin(k * Math.PI) };
  }
  return { x: home[0], y: home[1], ap: 0, rot: 0 };
}

// ------------------------------------------------------------------ el tablero del tipo de cambio (fichas que giran)
function dibujaCambio(t: number, t0: number, tasa: string, on: boolean) {
  return (c: Ctx) => {
    c.fillStyle = "#0d0e11"; rr(c, -158, -100, 316, 196, 12); c.fill();
    c.strokeStyle = on ? COL.ACENTO : "#3a3d45"; c.lineWidth = 3; rr(c, -158, -100, 316, 196, 12); c.stroke();
    c.fillStyle = "rgba(237,234,227,0.75)"; c.font = fm(22, true); c.textAlign = "center"; c.textBaseline = "middle";
    c.fillText("1 USD =", 0, -70);
    const n = tasa.length, tw = Math.min(50, 280 / n - 6);
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * (tw + 6), ch = tasa[i], fin = t0 + .55 + i * .14, gira = t > t0 && t < fin;
      const dig = gira && /\d/.test(ch) ? String(Math.floor(t * 22 + i * 3) % 10) : ch;
      c.fillStyle = "#1f2127"; rr(c, x - tw / 2, -44, tw, 80, 6); c.fill();
      c.fillStyle = "#292c33"; rr(c, x - tw / 2, -44, tw, 40, 6); c.fill();
      c.save(); c.translate(x, -4); c.scale(1, gira ? .25 + .75 * Math.abs(Math.cos(t * 22 * Math.PI)) : 1);
      c.fillStyle = on ? "#ffd2b8" : COL.LUZ; c.font = fm(46, true); c.fillText(dig, 0, 3); c.restore();
      c.strokeStyle = "#0d0e11"; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x - tw / 2, -4); c.lineTo(x + tw / 2, -4); c.stroke();
    }
    c.fillStyle = "rgba(237,234,227,0.75)"; c.font = fm(22, true); c.fillText("pesos", 0, 66);
  };
}

export function a02(c: Ctx, t: number, g: any) {
  const m: Record<string, number> = { ...M0, ...(g.m ?? {}) }, X = { ...TXT0, ...(g.txt ?? {}) };
  const CPS_R: number = g.cps_resp ?? CPS;
  const miga = m.miga ?? m.entra - 1.4, puntos = m.puntos ?? Math.min(2.3, Math.max(.6, miga - .5));   // opcionales                             // la respuesta puede teclearse más rápido (va al ritmo de la voz)
  const filas: Fila[] = [
    { k: "cli", txt: X.pregunta, t: -1 },
    { k: "R", txt: X.razona1, t: m.r1 }, { k: "A", txt: X.actua1, t: m.a1 }, { k: "O", txt: X.observa1, t: m.o1 },
    { k: "R", txt: X.razona2, t: m.r2 }, { k: "A", txt: X.actua2, t: m.a2 }, { k: "O", txt: X.observa2, t: m.o2 },
    { k: "R", txt: X.razona3, t: m.r3 }, { k: "resp", txt: X.respuesta, t: m.contesta, cps: CPS_R },
  ];
  const { lays, alto } = arma(c, filas, t);
  const altoEn = (tt: number) => arma(c, filas, tt).alto;

  // ---- poses de la comanda: rodillo, estación, ida y vuelta
  const rod: Pose = { x: MAQ[0], top: Math.min(TOPE_ROD, LINEA_ROD - alto), s: 1, rot: 0, a: 1 };
  const est = (P: [number, number], tl: number, rot: number): Pose => ({ x: P[0], top: LINEA_EST - altoEn(tl + .01) * .8, s: .8, rot, a: 1 });
  const tel: Pose = { x: 540, top: 760, s: .3, rot: -.05, a: 0 }, salida: Pose = { x: 540, top: 800, s: .25, rot: 0, a: 0 };
  const eC = est(CAT, m.lleva1, -.03), eT = est(CAMBIO, m.lleva2, .03);
  const rodEn = (tt: number): Pose => ({ ...rod, top: Math.min(TOPE_ROD, LINEA_ROD - altoEn(tt)) });
  let p: Pose;
  if (t < m.entra) p = tel;
  else if (t < m.entra + 1.2) p = vuela(tel, rodEn(m.entra + 1.2), prog(t, m.entra, m.entra + 1.2), -80);
  else if (t < m.lleva1) p = rod;
  else if (t < m.lleva1 + 1.1) p = vuela(rodEn(m.lleva1), eC, prog(t, m.lleva1, m.lleva1 + 1.1));
  else if (t < m.vuelve1) p = eC;
  else if (t < m.vuelve1 + 1.1) p = vuela(eC, rodEn(m.vuelve1 + 1.1), prog(t, m.vuelve1, m.vuelve1 + 1.1));
  else if (t < m.lleva2) p = rod;
  else if (t < m.lleva2 + 1.1) p = vuela(rodEn(m.lleva2), eT, prog(t, m.lleva2, m.lleva2 + 1.1));
  else if (t < m.vuelve2) p = eT;
  else if (t < m.vuelve2 + 1.1) p = vuela(eT, rodEn(m.vuelve2 + 1.1), prog(t, m.vuelve2, m.vuelve2 + 1.1));
  else if (t < m.sale) p = rod;
  else p = vuela(rodEn(m.sale), salida, prog(t, m.sale, m.sale + 1.2), -120);

  // ---- cámara: se acerca a lo que se lee y nunca se queda quieta
  // El arranque no se queda quieto (la verificación mide los primeros 10 s): de cerca del mensaje se aleja, se acerca a los
  // «escribiendo…», se abre cuando la voz nombra a Miga (y aparece la máquina), baja hacia ella y empuja hacia la comanda.
  type K = [number, number, number, number, number];
  const tw = m.nR !== undefined ? m.nR - .55 : NaN, tE = m.entra + 1.3;
  const CAM: K[] = [                                                            // t, duración, z, x, y
    [0, 0, 1.62, 540, 600], [.12, Math.min(2.7, Math.max(.6, miga - .3)), 1.1, 540, 790],
    ...(miga > 4.5 ? [[2.9, miga - 2.9, 1.2, 610, 790]] as K[] : []),
    [miga, Math.min(2, m.entra - miga), 1, 540, 900],
    ...(m.entra - miga > 3 ? [[miga + 2, m.entra - miga - 2, 1.06, 545, 960]] as K[] : []),
    [m.entra, 1.3, 1.12, 565, 985],
    ...(tw - tE > 1.5 ? [[tE, tw - tE, 1.2, 585, 1010]] as K[] : []),
    ...(m.nR !== undefined && m.nO !== undefined ? [[m.nR - .55, .8, .98, 560, 870], [m.nO + .75, .9, 1.12, 565, 985]] as K[] : []),
    [m.lleva1 + .15, 1.05, 1.42, CAT[0] + 70, 600], [m.vuelve1, 1.1, 1.12, 565, 985],
    [m.liga - .3, .8, 1.17, 585, 975], [m.a2 + 1.6, .6, 1.12, 565, 985],
    [m.lleva2 + .15, 1.05, 1.42, CAMBIO[0] - 70, 600], [m.vuelve2, 1.1, 1.12, 565, 985],
    [m.nopide - .3, .7, 1.12, 510, 1050], [m.contesta, .8, 1.14, 580, 995],
    [m.sale, 1.3, 1, 540, 870],
  ];
  let z = 1, cx = 540, cy = 870;
  for (const [t0, d, zz, xx, yy] of CAM) { const k = d ? smooth(prog(t, t0, t0 + d)) : t >= t0 ? 1 : 0; z = lerp(z, zz, k); cx = lerp(cx, xx, k); cy = lerp(cy, yy, k); }
  z *= 1 + .012 * vaiven(t, 7.3); cx += 8 * vaiven(t, 9.1, 1); cy += 10 * vaiven(t, 11.3, 2);

  c.save();
  c.beginPath(); c.rect(0, 290, 1080, 1172); c.clip();
  mostrador(c, t, 1, 560, 900);
  c.setTransform(z, 0, 0, z, 540 - cx * z, 876 - cy * z);

  const apaga = 1 - smooth(prog(t, m.sale + .2, m.sale + 1));
  const aEst = aparece(t, m.entra + .6, .6) * apaga;

  // ---- la comanda (va primero: las estaciones la tapan arriba y la máquina abajo)
  hoja(c, p, t, lays, alto, "Nº 0419");

  // ---- la vuelta 2 depende de la 1: el dato observado se encierra y brinca al argumento
  const LO = lays.find((L) => L.i === 3), LA = lays.find((L) => L.i === 5);
  const uO = LO ? ubica(c, LO, X.dato1) : null;
  const uA = LA ? ubica(c, LA, X.dato1) : null;
  const posA = (() => { const tmp = arma(c, filas, m.a2 + 1).lays.find((L) => L.i === 5); return tmp ? ubica(c, tmp, X.dato1) : null; })();
  const tLlega = posA ? m.a2 + .55 + posA.k / CPS : m.a2 + 1, tSale = tLlega - .85;
  const liga = Math.min(m.liga, tSale - .2);
  const vivo = smooth(prog(t, liga, liga + .5)) * (1 - smooth(prog(t, m.lleva2 - .1, m.lleva2 + .3)));
  if (uO && vivo > .003) {
    const [ox, oy] = aMundo(p, uO.x + uO.w / 2, uO.y - 8);
    c.save(); c.globalAlpha = vivo; c.strokeStyle = COL.ACENTO; c.lineWidth = 4; c.lineCap = "round";
    const arco = 6.2832 * smooth(prog(t, liga, liga + .45));
    c.beginPath(); c.ellipse(ox, oy, uO.w / 2 * p.s + 16, 24 * p.s, -.05, -1.6, -1.6 + arco); c.stroke();
    if (uA && t > tLlega) {
      const [ax, ay] = aMundo(p, uA.x + uA.w / 2, uA.y - 8), k = smooth(prog(t, tLlega, tLlega + .3));
      c.beginPath(); c.ellipse(ax, ay, uA.w / 2 * p.s + 16, 24 * p.s, .04, -1.6, -1.6 + 6.2832 * k); c.stroke();
      c.setLineDash([3, 12]); c.lineDashOffset = -t * 30; c.lineWidth = 3.5;
      c.beginPath(); c.moveTo(ox - uO.w / 2 - 12, oy + 10); c.bezierCurveTo(ox - 220, oy + 60, ax - 220, ay - 60, ax - uA.w / 2 - 14, ay - 8); c.stroke(); c.setLineDash([]);
    }
    c.restore();
  }
  // la ficha con el dato, en vuelo (de la observación 1 al argumento de la acción 2)
  if (uO && t > tSale && t < tLlega + .05) {
    const tmpA = arma(c, filas, tLlega).lays.find((L) => L.i === 5), uL = tmpA ? ubica(c, tmpA, X.dato1) : null;
    if (uL) {
      const k = ease.inOutCubic(prog(t, tSale, tLlega));
      const [ox, oy] = aMundo(p, uO.x + uO.w / 2, uO.y - 8), [ax, ay] = aMundo(p, uL.x + uL.w / 2, uL.y - 8);
      const [x, y] = bez([[ox, oy], [ox + 260, oy - 40], [ax + 260, ay - 60], [ax, ay]], k);
      c.save(); c.translate(x, y); c.rotate(.18 * Math.sin(k * Math.PI)); const e = 1 + .25 * Math.sin(k * Math.PI); c.scale(e, e);
      c.font = fm(28, true); const w = c.measureText(X.dato1).width + 28;
      sombra(c, -w / 2, -24, w, 48, 8, .35, 3, 10, 4, 3);
      c.fillStyle = "#fff4dc"; rr(c, -w / 2, -24, w, 48, 8); c.fill();
      c.strokeStyle = COL.ACENTO; c.lineWidth = 3; rr(c, -w / 2, -24, w, 48, 8); c.stroke();
      c.fillStyle = COL.ACENTO; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(X.dato1, 0, 2);
      c.restore();
    }
  }

  // ---- las herramientas, arriba, con el sello OBSERVA entre las dos
  const enC = t > m.lleva1 + .9 && t < m.vuelve1 + .2 ? 1 : 0, enT = t > m.lleva2 + .9 && t < m.vuelve2 + .2 ? 1 : 0;
  estacion(c, CAT[0], CAT[1], .8, t, "catalogo", dibujaCatalogo(X.cat, enC ? 0 : -1), { alfa: aEst, activa: enC });
  estacion(c, CAMBIO[0], CAMBIO[1], .8, t, "tipo_de_cambio", dibujaCambio(t, m.o2, X.tasa, !!enT), { alfa: aEst, activa: enT });

  // ---- la máquina de escribir (tapa la parte baja de la comanda: el papel sale del rodillo)
  const golpes: [number, number][] = [
    [m.r1 + .55, m.r1 + .55 + X.razona1.length / CPS], [m.a1 + .55, m.a1 + .55 + X.actua1.length / CPS],
    [m.r2 + .55, m.r2 + .55 + X.razona2.length / CPS], [m.a2 + .55, m.a2 + .55 + X.actua2.length / CPS],
    [m.r3 + .55, m.r3 + .55 + X.razona3.length / CPS], [m.contesta, m.contesta + X.respuesta.length / CPS_R],
  ];
  maquina(c, MAQ[0], MAQ[1], 1, t, { golpes, alfa: aparece(t, Math.min(m.entra - .2, miga + .5), .6) * apaga });

  // ---- los tres sellos: dónde golpean (el renglón de su fila, en el margen de la comanda)
  const destino = (i: number, t0: number): [number, number] => {
    const tc = t0 + .4, Ls = arma(c, filas, tc).lays, L = Ls.find((q) => q.i === i);
    return aMundo(p, 98, (L ? L.y0 : 84) + 27);                          // sigue a la hoja si se recorre
  };
  const usos = (ks: number[]) => ks.map((i) => ({ t0: filas[i].t, dest: destino(i, filas[i].t) }));
  const aR = aEst;
  cojin(c, HOME_R[0], HOME_R[1] + 8, AZUL, aR); cojin(c, HOME_A[0], HOME_A[1] + 8, COL.ACENTO, aR); cojin(c, HOME_O[0], HOME_O[1] + 8, VERDE, aEst);
  const sR = poseSello(t, HOME_R, usos([1, 4, 7])), sO = poseSello(t, HOME_O, usos([3, 6]));
  let sA = poseSello(t, HOME_A, usos([2, 5]));
  const un = t - m.nopide;                                               // vuelta 3: ACTÚA se levanta… y regresa
  if (un > 0 && un < 1.3) { const q = Math.sin(un / 1.3 * Math.PI); sA = { x: HOME_A[0] + 150 * q, y: HOME_A[1] - 60 * q, ap: 0, rot: .14 * Math.sin(un * 9) * q }; }
  const brinca = (s: { x: number; y: number; ap: number; rot: number }, tn: number | undefined) => {   // la voz lo nombra: brinca en su cojín
    if (tn === undefined) return s;
    const u = (t - tn) / .7; if (u <= 0 || u >= 1) return s;
    const q = Math.sin(u * Math.PI); return { ...s, y: s.y - 52 * q, rot: .16 * Math.sin(u * 4 * Math.PI) * q };
  };
  const sR2 = brinca(sR, m.nR), sO2 = brinca(sO, m.nO); sA = brinca(sA, m.nA);
  selloGoma(c, sO2.x, sO2.y, "OBSERVA", VERDE, sO2.ap, sO2.rot, aEst);
  selloGoma(c, sR2.x, sR2.y, "RAZONA", AZUL, sR2.ap, sR2.rot, aR);
  selloGoma(c, sA.x, sA.y, "ACTÚA", COL.ACENTO, sA.ap, sA.rot, aR);

  // ---- el teléfono: el problema entra aquí y la respuesta sale aquí
  // Mientras tanto, el cliente ve «escribiendo…»; al llegar el mensaje, el teléfono vibra dos veces sobre el mostrador.
  const llega = m.sale + 1.3;
  const msgs: Msg[] = [{ de: "cliente", txt: X.pregunta, t: m.msg, hora: X.hora },
                       { de: "negocio", txt: X.respuesta, t: llega, escribe: clamp(llega - puntos, .9, 1e4), hora: X.hora2 }];
  const fueraTel = smooth(prog(t, m.entra, m.entra + 1)) * (1 - smooth(prog(t, m.sale, m.sale + 1)));
  const bzz = (t0: number) => (t > t0 && t < t0 + .5 ? Math.sin((t - t0) * 70) * .022 * (1 - (t - t0) / .5) : 0);
  const vib = bzz(m.msg) + bzz(m.msg + .75);
  telefono(c, 540 + 900 * vib, lerp(870, 300, fueraTel), lerp(1, .45, fueraTel), t, msgs, { alfa: 1 - fueraTel, rot: vib });

  // ---- letreros en pantalla (no se mueven con la cámara)
  c.setTransform(1, 0, 0, 1, 0, 0);
  const v1 = m.v1 ?? m.r1 - .2, v2 = m.v2 ?? m.r2 - .2, v3 = m.v3 ?? m.r3 - .2;    // el letrero cambia cuando la voz dice «segunda vuelta»
  const vuelta = t > v3 ? "vuelta 3" : t > v2 ? "vuelta 2" : t > v1 ? "vuelta 1" : "";
  if (vuelta && t < m.sale) { c.save(); c.globalAlpha = aparece(t, v1) * (1 - smooth(prog(t, m.sale - .3, m.sale))); c.fillStyle = COL.ACENTO; c.font = fs(46, true); c.textAlign = "left"; c.fillText(vuelta, 56, 1400); c.restore(); }
  const nota = (txt: string, t0: number, t1: number) => {
    if (t <= t0 || t >= t1) return;
    const k = aparece(t, t0, .3) * (1 - smooth(prog(t, t1 - .3, t1)));
    c.save(); c.globalAlpha = k; c.font = fs(40, true); const w = c.measureText(txt).width;
    c.fillStyle = "rgba(10,11,14,0.86)"; rr(c, 1030 - w - 28, 1352 + (1 - k) * 10, w + 44, 66, 14); c.fill();
    c.fillStyle = COL.LUZ; c.textAlign = "right"; c.fillText(txt, 1040 - 14, 1400 + (1 - k) * 10); c.restore();
  };
  nota(`usa el ${X.dato1} de la vuelta 1`, tLlega, m.lleva2 + .2);
  nota("ya no pide nada", m.nopide + .3, m.sale);
  bordes(c);
  c.restore();
}
