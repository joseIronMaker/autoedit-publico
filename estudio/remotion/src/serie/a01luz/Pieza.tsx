// PRUEBA DE ACABADO (14-dic-2026): el primer minuto de «Qué es un agente» (a01) sobre su voz ya grabada, dibujado con el
// kit de luz (`src/luz.tsx`). No reemplaza a la clase: sirve para comparar contra el listón que fijó José.
//
// Un solo lienzo que la cámara recorre, de arriba abajo: el WhatsApp del cliente → el MODELO (una máquina de escribir: lee
// texto por arriba, escribe texto en el papel que sale por abajo) → TU PROGRAMA → las dos herramientas. Por la izquierda
// suben los resultados (la vuelta del ciclo) y por la derecha sale la respuesta al teléfono.
// El color significa siempre lo mismo: HUESO lo que dice la persona · CIAN el modelo · ÁMBAR lo que el modelo pide y lo que
// se ejecuta · MENTA el dato real · CORAL lo inventado.
// Los textos son los de la corrida grabada (`cast/02_corre.cast`); los tiempos, los de la voz (`palabras.json`).
import React from "react";
import { azar, clamp, ease, lerp, prog, smooth, texto } from "../../kit";
import { cue } from "../../marca";
import {
  acabado, AMBAR, atmosfera, cable, camara2, CIAN, CORAL, guionVista, HUESO, linea, Luz, MENTA, mono, NIEBLA, panel, pildora,
  polvo, puntoRuta, rgba, rotulo, ruta, sale, sans, serif, tapa, tinta, ventana,
} from "../../luz";
import type { Acabado, C2, Escena, Vista2 } from "../../luz";
import palabras from "./palabras.json";

export const DURACION = 63.6;
const T = cue(palabras);

const TXT = {
  pregunta: ["¿Tienen", "tres", "leches", "para", "el", "sábado?", "¿Cuánto", "para", "20?"],
  inventada: "Hola, sí podemos tenerlo listo para este sábado. El pastel de tres leches para 20 personas cuesta 650 pesos, ¿gustas que te tome el pedido?",
  pide1: "disponibilidad {'dia': 'sábado'}", pide2: "catalogo {'producto': 'tres leches'}",
  sello1: "horno lleno (6 de 6)", sello2: "mediano (20) $690",
  respuesta: "Hola, para este sábado ya tenemos el horno lleno y no podemos recibir más pedidos. El tres leches mediano para 20 personas cuesta 690 pesos, por si gustas programarlo para otro día.",
};

const q = {
  recibe: T("recibe este").s, quien: T("quien contesta").s, miga: T("es miga").s, agente: T("un agente de inteligencia").s,
  primero: T("primero mira").s, lee: T("lee texto").s, escribe: T("escribe texto").s,
  lePaso: T("le paso la pregunta").s, contesta: T("contesta muy seguro").s, si: T("sí para este sábado").s,
  sabado: T("este sábado").s, s650: T("seiscientos cincuenta").s, invento: T("se lo inventó").s,
  noVe: T("no ve la agenda").s, agenda0: T("la agenda del horno").s, precios0: T("los precios").s,
  ahora: T("ahora le doy").s, dosH: T("dos herramientas").s, agenda: T("la agenda y").s, catalogo: T("el catálogo").s,
  aqui: T("y aquí está").s, noEjec: T("el modelo no ejecuta").s, nada: T("nada", T("no ejecuta").i).s,
  solo: T("solo escribe qué quiere").s, pide1: T("la agenda del sábado").s, pide2: T("y el precio").s, dos: T("las dos cosas a la vez").s,
  programa: T("tu programa").s, ejecuta: T("las ejecuta").s, devuelve: T("le devuelve").s,
  lleno: T("horno lleno").s, s690: T("seiscientos noventa").s,
  otra: T("otra vuelta").s, loLee: T("el modelo lo lee").s, decide: T("y decide").s,
  yaPuedo: T("ya puedo contestar").s, meFalta: T("o me falta algo").s, siFaltara: T("si le faltara").s, yaNo: T("ya no le falta nada").s,
  asi: T("así que contesta").s, fin: T("así que contesta").e,
};
const tPreg = [T("tienen").s, T("tres leches").s, T("leches").s, T("para el sábado").s, T("el sábado").s, T("sábado").s, T("cuánto").s, T("para veinte").s, T("veinte").s];

// ------------------------------------------------------------------ dónde está cada cosa (un solo mundo)
const TEL = { x: 0, y: -1320, w: 900, h: 960 };
const MOD = { x: 0, y: 0, w: 760, h: 640 };
const PRG = { x: 0, y: 970, w: 720, h: 220 };
const AGE = { x: -238, y: 1420, w: 440, h: 440 };
const CAT = { x: 238, y: 1420, w: 440, h: 440 };
const PAP = { x0: -342, y0: 320, px: 38, alto: 56 };
const Y_HILO = 1140;                       // entre el programa y las herramientas: ahí nacen los resultados

const rEntra = ruta([[-300, TEL.y + TEL.h / 2], [-300, -MOD.h / 2]]);
const rAge = ruta([[AGE.x, PRG.y + PRG.h / 2], [AGE.x, AGE.y - AGE.h / 2]]);
const rCat = ruta([[CAT.x, PRG.y + PRG.h / 2], [CAT.x, CAT.y - CAT.h / 2]]);
const rVuelve = ruta([[-360, PRG.y], [-470, PRG.y], [-470, 0], [-380, 0]], 40);
const rSale = ruta([[380, 0], [470, 0], [470, -1086], [424, -1086]], 40);
const rDirA = ruta([[0, 334], [0, Y_HILO], [AGE.x, Y_HILO], [AGE.x, AGE.y - AGE.h / 2]], 36);
const rDirC = ruta([[0, 334], [0, Y_HILO], [CAT.x, Y_HILO], [CAT.x, CAT.y - CAT.h / 2]], 36);
const rResA = ruta([[AGE.x, Y_HILO], [AGE.x, PRG.y], [-470, PRG.y], [-470, 0], [-380, 0]], 40);
const rResC = ruta([[CAT.x, Y_HILO], [CAT.x, PRG.y], [-470, PRG.y], [-470, 0], [-380, 0]], 40);

// ------------------------------------------------------------------ texto a máquina
type Linea = { s: string; ini: number };
function parte(s: string, n: number): Linea[] {
  const out: Linea[] = [];
  let ini = 0, cur = "", pos = 0;
  for (const w of s.split(" ")) {
    if (cur && (cur + " " + w).length > n) { out.push({ s: cur, ini }); ini = pos; cur = w; } else cur = cur ? cur + " " + w : w;
    pos += w.length + 1;
  }
  if (cur) out.push({ s: cur, ini });
  return out;
}
const L_INV = parte(TXT.inventada, 30), L_RES = parte(TXT.respuesta, 30), L_DEMO: Linea[] = [{ s: "texto texto texto", ini: 0 }];
const tramo2 = (s: string, sub: string): [number, number] => { const i = s.indexOf(sub); if (i < 0) throw new Error(`No está «${sub}»`); return [i, i + sub.length]; };
const INV_SAB = tramo2(TXT.inventada, "este sábado"), INV_650 = tramo2(TXT.inventada, "650 pesos");
const RES_LLENO = tramo2(TXT.respuesta, "horno lleno"), RES_690 = tramo2(TXT.respuesta, "690 pesos");
const P_RES = TXT.respuesta.split(" ");
const FUERTES = new Set<number>();
P_RES.forEach((w, i) => { if ((w === "horno" && P_RES[i + 1] === "lleno") || (w === "690" && P_RES[i + 1]?.startsWith("pesos"))) { FUERTES.add(i); FUERTES.add(i + 1); } });

const tramos = (t: number, p: [number, number][]) => {
  if (t <= p[0][0]) return p[0][1];
  for (let i = 1; i < p.length; i++) if (t < p[i][0]) return lerp(p[i - 1][1], p[i][1], (t - p[i - 1][0]) / (p[i][0] - p[i - 1][0]));
  return p[p.length - 1][1];
};
const abiertas = (L: Linea[], n: number) => L.reduce((s, l) => s + clamp((n - l.ini) / 5), 0);
const anP = (s: string, px: number) => s.length * px * .6 + px * 1.1;      // ancho de una píldora (la fuente es de paso fijo)

type Marca = { a: number; b: number; color: string; k: number };
function hoja(e: Escena, L: Linea[], n: number, t: number, marcas: Marca[], fresco: number, cursor: number) {
  const { x0, y0, px, alto } = PAP, an = px * .6;
  for (let i = 0; i < L.length; i++) {
    const l = L[i], y = y0 + 66 + i * alto, m = Math.floor(clamp(n - l.ini, 0, l.s.length));
    for (const k of marcas) {
      const a0 = Math.max(k.a, l.ini), b0 = Math.min(k.b, l.ini + m);
      if (k.k <= .004 || b0 <= a0) continue;
      const caja = (c: C2) => { c.beginPath(); c.roundRect(x0 + (a0 - l.ini) * an - 9, y - px * .98, (b0 - a0) * an + 18, px * 1.36, 10); };
      e.cuerpo.save(); caja(e.cuerpo); e.cuerpo.fillStyle = tinta(k.color, "#060A12", .7, .9 * k.k); e.cuerpo.fill(); e.cuerpo.restore();
      linea(e, caja, k.color, 2.6, k.k, .9);
    }
    if (m <= 0) continue;
    texto(e.cuerpo, l.s.slice(0, m), x0, y, { fuente: mono(px), color: "#EEF3F8", alfa: .94, alin: "left" });
    const edad = n - (l.ini + m);          // la tinta recién puesta todavía brilla
    if (edad < 7 && fresco > .01) { const f = Math.max(0, m - 7); texto(e.brillo, l.s.slice(f, m), x0 + f * an, y, { fuente: mono(px), color: CIAN, alfa: .65 * (1 - edad / 7) * fresco, alin: "left" }); }
  }
  if (cursor > .01) {
    let i = 0;
    while (i < L.length - 1 && n >= L[i + 1].ini) i++;
    const m = clamp(n - L[i].ini, 0, L[i].s.length), on = Math.sin(t * 9) > 0 ? 1 : .3;
    e.brillo.fillStyle = rgba(CIAN, cursor * on); e.brillo.fillRect(x0 + m * an + 3, y0 + 66 + i * alto - px * .86, an * .8, px * 1.06);
  }
}

// ------------------------------------------------------------------ las piezas del mundo
function maquina(e: Escena, t: number, o: { ent: number; foco: number; nchar: number; tecleando: number; lectura: number; piensa: number; avance: number }) {
  panel(e, MOD.x, MOD.y, MOD.w, MOD.h, { color: CIAN, foco: o.foco, ent: o.ent, r: 38 });
  const a = smooth(prog(o.ent, .35, 1));
  if (a <= .004) return;
  rotulo(e, "MODELO", -332, -208, { fuente: sans(74, 600), color: CIAN, a, foco: o.foco * .55, alin: "left", esp: 11 });
  rotulo(e, "texto → texto", 334, -216, { fuente: mono(32), color: "#A9B8CC", a, alin: "right" });
  const cu = e.cuerpo, br = e.brillo, tic = Math.floor(t * 2.5), fr = (t * 2.5) % 1;
  for (let r = 0; r < 4; r++) for (let i = 0; i < 10; i++) {
    const j = r * 10 + i, kx = -315 + i * 70 + (r - 1.5) * 16, ky = -112 + r * 82;
    let g = 0;
    for (let m = 0; m < 4; m++) {
      const ci = Math.floor(o.nchar) - m;
      if (ci >= 0 && (ci * 7 + ((ci * ci) % 11) * 3) % 40 === j) g = Math.max(g, (1 - (o.nchar - ci) / 4) * o.tecleando);
    }
    if (o.lectura >= 0) g = Math.max(g, Math.exp(-(((kx - lerp(-480, 480, o.lectura)) / 95) ** 2)) * .9);
    if (azar(j * 131 + tic)() > .9 - o.piensa * .25) g = Math.max(g, Math.sin(Math.PI * fr) * (.3 + .45 * o.piensa));
    cu.beginPath(); cu.arc(kx, ky, 27, 0, 7); cu.fillStyle = rgba("#0B1522", .85 * a); cu.fill();
    cu.strokeStyle = rgba(CIAN, a * lerp(.28, .6, o.foco)); cu.lineWidth = 2.4; cu.stroke();
    if (g > .03) {
      br.beginPath(); br.arc(kx, ky, 27, 0, 7); br.fillStyle = rgba(CIAN, a * g * .5); br.fill();
      br.strokeStyle = rgba("#E9FBFF", a * g * .9); br.lineWidth = 2.6; br.stroke();
    }
  }
  const rod = (c: C2) => { c.beginPath(); c.roundRect(-380, 250, 760, 70, 35); };
  cu.save(); rod(cu); cu.fillStyle = rgba("#0A1420", .96 * a); cu.fill(); cu.clip();
  for (let k = 0; k < 16; k++) { const x = -300 + (((k * 40 + o.avance * .7) % 600) + 600) % 600; cu.fillStyle = rgba(CIAN, a * .18); cu.fillRect(x, 260, 3, 50); }
  cu.restore();
  tapa(e, rod, a);
  linea(e, rod, CIAN, 3.2, a, o.foco);
  for (const s of [-1, 1]) linea(e, (c) => { c.beginPath(); c.arc(s * 345, 285, 21, 0, 7); }, CIAN, 3, a, o.foco * .6);
  br.fillStyle = rgba(CIAN, a * (.3 + .7 * o.foco)); br.beginPath(); br.arc(-300, -MOD.h / 2, 9, 0, 7); br.fill();
}

function agenda(e: Escena, o: { ent: number; foco: number; fantasma: boolean; k: number }) {
  panel(e, AGE.x, AGE.y, AGE.w, AGE.h, { color: AMBAR, foco: o.foco, ent: o.ent, fantasma: o.fantasma });
  const a = smooth(prog(o.ent, .4, 1)) * (o.fantasma ? .6 : 1);
  if (a <= .004) return;
  rotulo(e, "AGENDA", AGE.x, AGE.y - 132, { fuente: sans(58, 600), color: AMBAR, a, foco: o.foco * .6, esp: 7 });
  const x0 = AGE.x - 183, y0 = AGE.y - 88;
  for (let dia = 0; dia < 7; dia++) {
    for (let f = 0; f < 6; f++) {
      const X = x0 + dia * 54, Y = y0 + (5 - f) * 34, lleno = dia === 5 ? clamp(o.k * 6 - f) : 0;
      e.cuerpo.fillStyle = rgba(AMBAR, a * (.1 + .1 * o.foco)); e.cuerpo.fillRect(X, Y, 42, 26);
      if (lleno > 0) { e.cuerpo.fillStyle = rgba(MENTA, a * lleno * .9); e.cuerpo.fillRect(X, Y, 42, 26); e.brillo.fillStyle = rgba(MENTA, a * lleno * .75); e.brillo.fillRect(X, Y, 42, 26); }
    }
    const sab = dia === 5;
    rotulo(e, "LMMJVSD"[dia], x0 + dia * 54 + 21, y0 + 246, { fuente: mono(34, 500), color: sab ? (o.k > 0 ? MENTA : AMBAR) : NIEBLA, a: a * (sab ? 1 : .7), foco: sab ? o.foco * .8 : 0 });
  }
}

function catalogo(e: Escena, o: { ent: number; foco: number; fantasma: boolean; busca: number; k: number }) {
  panel(e, CAT.x, CAT.y, CAT.w, CAT.h, { color: AMBAR, foco: o.foco, ent: o.ent, fantasma: o.fantasma });
  const a = smooth(prog(o.ent, .4, 1)) * (o.fantasma ? .6 : 1);
  if (a <= .004) return;
  rotulo(e, "CATÁLOGO", CAT.x, CAT.y - 132, { fuente: sans(58, 600), color: AMBAR, a, foco: o.foco * .6, esp: 7 });
  const anchos = [170, 214, 190, 140];
  for (let r = 0; r < 4; r++) {
    const Y = CAT.y - 74 + r * 66, real = r === 2 ? o.k : 0;
    e.cuerpo.fillStyle = rgba(AMBAR, a * (.14 + .1 * o.foco) * (1 - real)); e.cuerpo.fillRect(CAT.x - 184, Y, anchos[r], 24); e.cuerpo.fillRect(CAT.x + 112, Y, 72, 24);
    if (o.busca > 0 && o.busca < 1 && Math.min(2, Math.floor(o.busca * 3)) === r) linea(e, (c) => { c.beginPath(); c.roundRect(CAT.x - 200, Y - 17, 400, 58, 12); }, AMBAR, 2.4, a, 1);
  }
  if (o.k > 0) {
    const Y = CAT.y - 74 + 2 * 66 + 23;
    linea(e, (c) => { c.beginPath(); c.roundRect(CAT.x - 200, Y - 40, 400, 58, 12); }, MENTA, 2.4, a * o.k, .8);
    rotulo(e, "mediano (20)", CAT.x - 184, Y, { fuente: mono(31, 500), color: MENTA, a: a * o.k, foco: .7, alin: "left" });
    rotulo(e, "$690", CAT.x + 184, Y, { fuente: mono(31, 500), color: MENTA, a: a * o.k, foco: .9, alin: "right" });
  }
}

function telefono(e: Escena, t: number, foco: number) {
  const ent = prog(t, -1.2, .35), Y = TEL.y - TEL.h / 2;           // Y: borde de arriba de la tarjeta
  panel(e, TEL.x, TEL.y, TEL.w, TEL.h, { color: HUESO, foco: foco * .7, ent, r: 54, relleno: .7 });
  const a = smooth(prog(ent, .45, 1));
  for (const dl of [0, .2]) {                                                  // llega el mensaje: la tarjeta suelta dos ondas
    const kp = prog(t, q.recibe + dl, q.recibe + dl + 1);
    if (kp > 0 && kp < 1) { const d = 84 * sale(kp); linea(e, (c) => { c.beginPath(); c.roundRect(TEL.x - TEL.w / 2 - d, Y - d, TEL.w + 2 * d, TEL.h + 2 * d, 54 + d); }, MENTA, 4, (1 - kp) * .8, 1); }
  }
  rotulo(e, "PASTELERÍA MIGAJÓN", -400, Y + 82, { fuente: sans(37, 600), color: HUESO, a: a * .95, foco: foco * .4, alin: "left", esp: 5 });
  rotulo(e, "WhatsApp", 400, Y + 80, { fuente: mono(31, 500), color: MENTA, a, foco: .5 * foco, alin: "right" });
  const burb = (c: C2) => { c.beginPath(); c.roundRect(-420, Y + 120, 800, 356, 38); };
  e.cuerpo.save(); burb(e.cuerpo); e.cuerpo.fillStyle = rgba("#141B28", .75 * a); e.cuerpo.fill(); e.cuerpo.restore();
  linea(e, burb, HUESO, 2.4, a * .7, foco * .5);
  const espera = a * (1 - smooth(prog(t, tPreg[0] - .35, tPreg[0])));          // el cliente todavía está escribiendo
  for (let i = 0; i < 3; i++) { e.brillo.fillStyle = rgba(HUESO, espera * (.3 + .7 * Math.max(0, Math.sin(t * 6 - i * .9)))); e.brillo.beginPath(); e.brillo.arc(-356 + i * 46, Y + 190, 12, 0, 7); e.brillo.fill(); }
  let x = -394, y = Y + 192;
  TXT.pregunta.forEach((w, i) => {
    if (i === 3 || i === 6) { x = -394; y += 106; }
    const k = prog(t, tPreg[i] - .08, tPreg[i] + .3), nuevo = 1 - prog(t, tPreg[i] + .3, tPreg[i] + 1.3);
    pildora(e, w, x, y + (1 - sale(k)) * 18, { color: HUESO, px: 52, a: smooth(k), foco: lerp(.3, 1, foco) * (.55 + .45 * nuevo), alin: "left" });
    x += anP(w, 52) + 12;
  });
  // quien contesta: primero «escribiendo…», al final la respuesta de verdad
  const kR = prog(t, q.fin + .85, q.fin + 1.4), escr = ventana(t, q.quien, q.primero - .4, .3, .5);
  const falta = a * smooth(prog(t, 1, 2.2)) * (1 - smooth(prog(t, q.quien - .2, q.quien + .3))) * (1 - kR);     // el hueco de la respuesta que todavía no existe
  if (falta > .01) linea(e, (c) => { c.beginPath(); c.roundRect(-300, Y + 504, 720, 420, 38); }, MENTA, 2.4, falta * (.55 + .2 * Math.sin(t * 2.2)), .25, [18, 16], -t * 26);
  if (escr > .01) {
    const b2 = (c: C2) => { c.beginPath(); c.roundRect(228, Y + 512, 192, 92, 42); };
    e.cuerpo.save(); b2(e.cuerpo); e.cuerpo.fillStyle = rgba("#0E2019", .8 * escr); e.cuerpo.fill(); e.cuerpo.restore();
    linea(e, b2, MENTA, 2.4, escr, .7);
    for (let i = 0; i < 3; i++) { e.brillo.fillStyle = rgba(MENTA, escr * (.3 + .7 * Math.max(0, Math.sin(t * 6 - i * .9)))); e.brillo.beginPath(); e.brillo.arc(282 + i * 42, Y + 558, 10, 0, 7); e.brillo.fill(); }
  }
  if (kR > 0) {
    const ar = smooth(kR), sube = (1 - sale(kR)) * 28, b3 = (c: C2) => { c.beginPath(); c.roundRect(-300, Y + 504 + sube, 720, 420, 38); };
    e.cuerpo.save(); b3(e.cuerpo); e.cuerpo.fillStyle = rgba("#0C1F19", .88 * ar); e.cuerpo.fill(); e.cuerpo.restore(); tapa(e, b3, ar);
    linea(e, b3, MENTA, 2.8, ar, .85);
    const c = e.cuerpo; let px_ = -264, py_ = Y + 572 + sube;
    P_RES.forEach((w, i) => {
      const fuerte = FUERTES.has(i);
      c.font = sans(39, fuerte ? 700 : 500);
      const wd = c.measureText(w + " ").width;
      if (px_ + wd > 400) { px_ = -264; py_ += 56; }
      rotulo(e, w, px_, py_, { fuente: sans(39, fuerte ? 700 : 500), color: fuerte ? MENTA : "#EAF0F2", a: ar * smooth(prog(t, q.fin + 1 + i * .014, q.fin + 1.25 + i * .014)), foco: fuerte ? .9 : 0, alin: "left" });
      px_ += wd;
    });
  }
}

function fondoLejos(c: C2, t: number) {
  c.lineWidth = 4;
  for (const R of [560, 900, 1280, 1700]) { c.strokeStyle = rgba(CIAN, .12); c.beginPath(); c.arc(0, 0, R, 0, 7); c.stroke(); }
  const r = azar(7);
  for (let i = 0; i < 18; i++) {
    const x = (i % 2 ? 1 : -1) * (680 + r() * 1300) - 160, y = -2600 + r() * 5600, w = 180 + r() * 320, h = 90 + r() * 200, col = [CIAN, AMBAR, HUESO, MENTA][i % 4];
    c.beginPath(); c.roundRect(x + Math.sin(t * .11 + i) * 24, y + Math.cos(t * .09 + i * 2) * 18, w, h, 26);
    c.fillStyle = rgba(col, .04); c.fill(); c.strokeStyle = rgba(col, .2); c.lineWidth = 5; c.stroke();
  }
}

// ------------------------------------------------------------------ la cámara: se centra en la zona que TikTok no tapa
const mira = (x: number, y: number, zoom: number): Vista2 => ({ x: x + 32 / zoom, y: y + 100 / zoom, zoom });
const CLAVES = [
  { t: 0, v: mira(0, -1180, .78) },                                     // el primer segundo: la cámara llega al mensaje
  { t: 0, v: mira(0, -1420, 1.04), dur: 1.5 },
  { t: 1.7, v: mira(0, -1330, .98), dur: 4.6, curva: ease.inOutSine },
  { t: q.quien - .15, v: mira(40, -690, .86), dur: 2.4 },
  { t: q.primero - .1, v: mira(0, 70, 1.2), dur: 2.2 },
  { t: q.lePaso - .1, v: mira(0, 170, 1.2), dur: 1.6 },
  { t: q.si - .2, v: mira(0, 400, 1.22), dur: 2.6 },
  { t: q.noVe - .1, v: mira(0, 770, .82), dur: 2.2 },
  { t: q.ahora + .1, v: mira(0, 1320, 1), dur: 1.6 },
  { t: q.agenda - .2, v: mira(AGE.x + 10, 1410, 1.85), dur: 1.1 },
  { t: q.catalogo - .2, v: mira(CAT.x - 10, 1410, 1.85), dur: 1 },
  { t: q.aqui - .1, v: mira(0, 690, .76), dur: 2.4 },
  { t: q.solo - .15, v: mira(0, 400, 1.2), dur: 1.8 },
  { t: q.dos - .1, v: mira(0, 450, 1.23), dur: 1.6 },
  { t: q.programa - .15, v: mira(0, 1060, .96), dur: 1.8 },
  { t: q.lleno - .3, v: mira(0, 1250, 1.02), dur: 1.6 },
  { t: q.otra - .1, v: mira(0, 660, .745), dur: 2.2 },
  { t: q.decide - .1, v: mira(0, 250, 1.12), dur: 1.8 },
  { t: q.siFaltara - .1, v: mira(0, 660, .745), dur: 2 },
  { t: q.yaNo - .1, v: mira(0, 330, 1.12), dur: 1.6 },
  { t: q.asi - .1, v: mira(0, 480, 1.18), dur: 1.3 },
  { t: q.fin + .1, v: mira(0, -1240, 1), dur: 1.6 },
];

type Datos = { fx: Acabado };
const prepara = (): Datos => ({ fx: acabado() });

function dibuja(c: C2, t: number, d: Datos) {
  const cam = camara2(guionVista(t, CLAVES), t);

  // ---- a dónde mira el que ve: lo demás se atenúa
  const fTel = clamp(1 - .65 * smooth(prog(t, q.quien + 1, q.quien + 2.4)) + smooth(prog(t, q.fin + .3, q.fin + 1.2)));
  const fMod = clamp(.35 + .65 * (ventana(t, q.miga, q.noVe + .4, .6, 1) + ventana(t, q.aqui + 2.2, q.programa, .5, .8) + ventana(t, q.loLee - .3, q.fin + .6, .5, .8)));
  const usando = ventana(t, q.ejecuta - .2, q.otra + .4, .4, .8), quiza = ventana(t, q.siFaltara + .3, q.yaNo - .1, .5, .5);
  const fAge = clamp(.28 + .72 * (ventana(t, q.agenda, q.aqui + .3, .3, .8) + usando) + .5 * quiza);
  const fCat = clamp(.28 + .72 * (ventana(t, q.catalogo, q.aqui + .3, .3, .8) + usando) + .5 * quiza);
  const fPrg = clamp(.3 + .7 * ventana(t, q.programa, q.otra + .6, .4, .8) + .5 * quiza);
  const mentira = ventana(t, q.invento, q.ahora - .1, .3, .6), cierto = ventana(t, q.lleno, q.decide, .4, 1) + smooth(prog(t, q.asi, q.asi + .6));

  // ---- el papel
  const nInv = tramos(t, [[q.contesta + .3, 0], [q.sabado + .75, INV_SAB[1] + 1], [q.s650 + 1, INV_650[1] + 1], [q.invento - .05, TXT.inventada.length]]);
  const nRes = tramos(t, [[q.asi + .1, 0], [q.asi + 1.35, TXT.respuesta.length]]);
  const nDemo = clamp((t - q.escribe - .1) * 18, 0, L_DEMO[0].s.length);
  const hDemo = 132 * ventana(t, q.escribe - .15, q.lePaso - .2, .5, .6);
  const hA = Math.max(hDemo, (64 + PAP.alto * abiertas(L_INV, nInv)) * smooth(prog(t, q.contesta, q.contesta + .45)) * (1 - smooth(prog(t, q.ahora, q.ahora + .8))));
  const hB = 262 * sale(prog(t, q.solo - .1, q.solo + .6)) * (1 - smooth(prog(t, q.ejecuta + .1, q.ejecuta + .8)));
  const hC = t < q.decide - .1 ? 0 : lerp(224 * sale(prog(t, q.decide - .1, q.decide + .6)), Math.max(224, 64 + PAP.alto * abiertas(L_RES, nRes)), smooth(prog(t, q.asi, q.asi + .45)));
  const hPap = Math.max(hA, hB, hC);

  // ---- la máquina: qué teclea y qué lee
  const tecl: [number, number][] = [
    [ventana(t, q.escribe + .1, q.escribe + 1.05, .05, .3), nDemo],
    [ventana(t, q.contesta + .3, q.invento - .1, .05, .3), nInv],
    [ventana(t, q.pide1, q.pide1 + .65, .05, .25), (t - q.pide1) * 46],
    [ventana(t, q.pide2 + .15, q.pide2 + .9, .05, .25), (t - q.pide2) * 46],
    [ventana(t, q.asi + .1, q.asi + 1.35, .05, .3), nRes],
  ];
  const [tecleando, nchar] = tecl.reduce((m, x) => (x[0] > m[0] ? x : m), [0, 0] as [number, number]);
  let lectura = -1;
  for (const [a, b] of [[q.lee - .1, q.lee + .9], [q.lePaso + .7, q.contesta + .25], [q.loLee + .3, q.loLee + 1.3]]) if (t > a && t < b) lectura = prog(t, a, b);
  const piensa = ventana(t, q.decide, q.yaNo + .2, .3, .4);

  // ---- fondo y capas
  atmosfera(c, t, cam, [
    { x: 0, y: 0, r: 980, color: CIAN, a: .15 * fMod * smooth(prog(t, q.quien, q.quien + 2)) },
    { x: 0, y: TEL.y, r: 900, color: "#D9C7A0", a: .09 * fTel },
    { x: AGE.x, y: AGE.y, r: 640, color: AMBAR, a: .13 * fAge * smooth(prog(t, q.agenda, q.agenda + 1)) },
    { x: CAT.x, y: CAT.y, r: 640, color: AMBAR, a: .13 * fCat * smooth(prog(t, q.catalogo, q.catalogo + 1)) },
    { x: 0, y: 780, r: 860, color: CORAL, a: .2 * mentira },
    { x: -300, y: 700, r: 860, color: MENTA, a: .13 * clamp(cierto) },
  ]);
  const e = d.fx.empieza();
  cam.pon(e.lejos, .5); fondoLejos(e.lejos, t);
  cam.plano(e);

  // ---- cables (debajo de todo)
  const entra = clamp(.15 + .85 * (ventana(t, q.lee - .3, q.escribe + .2, .2, .5) + ventana(t, q.lePaso - .1, q.contesta + .2, .2, .5)));
  cable(e, rEntra, { color: HUESO, k: sale(prog(t, q.quien, q.quien + 1.4)), foco: entra, t, pulsos: entra > .4 ? 2 : 0, vel: 360 });
  if (t > q.noEjec - .1) {
    const roto = prog(t, q.nada, q.nada + .25), al = 1 - smooth(prog(t, q.nada + .55, q.nada + 1.1)), kD = sale(prog(t, q.noEjec, q.noEjec + 1));
    for (const r of [rDirA, rDirC]) cable(e, r, { color: roto > .5 ? CORAL : AMBAR, k: kD, foco: .5 + .5 * roto, alfa: al, guion: [14, 14] });
    if (roto > 0 && al > .01) {
      const s = 38 * sale(roto);
      linea(e, (k) => { k.beginPath(); k.moveTo(-s, 760 - s); k.lineTo(s, 760 + s); k.moveTo(s, 760 - s); k.lineTo(-s, 760 + s); }, CORAL, 7, al, 1);
      rotulo(e, "NO EJECUTA", 66, 786, { fuente: sans(72, 600), color: CORAL, a: al * smooth(roto), foco: .7, alin: "left", esp: 6 });
    }
  }
  const pide = clamp(.15 + .85 * ventana(t, q.programa, q.ejecuta + .6, .2, .5) + .7 * quiza);
  cable(e, ruta([[0, PAP.y0 + 14 + hPap], [0, PRG.y - PRG.h / 2]]), { color: AMBAR, k: 1, alfa: smooth(prog(t, q.programa, q.programa + .5)), foco: pide, t, pulsos: pide > .35 ? 2 : 0, vel: 300, guion: quiza > .2 ? [10, 12] : undefined });
  const herr = clamp(.15 + .85 * ventana(t, q.ejecuta - .2, q.otra, .2, .6) + .7 * quiza), kH = sale(prog(t, q.ejecuta - .25, q.ejecuta + .45));
  for (const r of [rAge, rCat]) cable(e, r, { color: AMBAR, k: kH, foco: herr, t, pulsos: herr > .35 ? 1 : 0, vel: 200, guion: quiza > .2 ? [10, 12] : undefined });
  const vuelve = clamp(.2 + .8 * ventana(t, q.otra - .2, q.decide + .3, .2, .8) + .7 * quiza);
  cable(e, rVuelve, { color: MENTA, k: sale(prog(t, q.otra - .25, q.otra + .8)), foco: vuelve, t, pulsos: vuelve > .4 ? 3 : 0, vel: 380, guion: quiza > .2 ? [10, 12] : undefined });
  cable(e, rSale, { color: MENTA, k: sale(prog(t, q.fin, q.fin + 1.1)), foco: 1, t, pulsos: 3, vel: 540, grosor: 3.6 });

  // ---- el teléfono
  telefono(e, t, fTel);

  // ---- «Miga»
  const aM = ventana(t, q.miga - .1, q.primero - .3, .5, .6);
  rotulo(e, "Miga", 100, -522 + (1 - sale(prog(t, q.miga - .1, q.miga + .9))) * 30, { fuente: serif(262, true), color: HUESO, a: aM, foco: .45 });
  rotulo(e, "AGENTE DE IA", 106, -414, { fuente: sans(50, 600), color: CIAN, a: aM * smooth(prog(t, q.agente, q.agente + .5)), foco: .6, esp: 9 });

  // ---- el papel y lo que trae escrito
  if (hPap > 2) {
    const papel = (k: C2) => { k.beginPath(); k.roundRect(-380, PAP.y0 - 18, 760, hPap + 18, [0, 0, 14, 14]); };
    const cu = e.cuerpo, g = cu.createLinearGradient(0, PAP.y0 - 10, 0, PAP.y0 + hPap);
    g.addColorStop(0, "rgba(8,12,20,.97)"); g.addColorStop(Math.min(.5, 40 / (hPap + 10)), "rgba(30,37,50,.94)"); g.addColorStop(1, "rgba(22,28,40,.92)");
    cu.save(); papel(cu); cu.fillStyle = g; cu.fill(); cu.restore(); tapa(e, papel);
    linea(e, papel, HUESO, 2, .55, .25 + .3 * tecleando);
    for (const k of [e.cuerpo, e.brillo]) { k.save(); k.beginPath(); k.rect(-380, PAP.y0, 760, hPap); k.clip(); }
    if (t < q.lePaso + .5) {
      hoja(e, L_DEMO, nDemo, t, [], tecleando, ventana(t, q.escribe, q.lePaso - .3, .2, .3));
    } else if (t < q.ahora + .9) {
      const kM = prog(t, q.invento - .05, q.invento + .35);
      hoja(e, L_INV, nInv, t, [{ a: INV_SAB[0], b: INV_SAB[1], color: CORAL, k: kM }, { a: INV_650[0], b: INV_650[1], color: CORAL, k: kM }], tecleando, ventana(t, q.contesta, q.invento, .2, .3));
    } else if (t >= q.asi) {
      hoja(e, L_RES, nRes, t, [{ a: RES_LLENO[0], b: RES_LLENO[1], color: MENTA, k: 1 }, { a: RES_690[0], b: RES_690[1], color: MENTA, k: 1 }], tecleando, ventana(t, q.asi, q.fin + .3, .1, .3));
    }
    for (const k of [e.cuerpo, e.brillo]) k.restore();
  }

  // ---- el modelo, el programa y las herramientas
  maquina(e, t, { ent: prog(t, q.quien + .5, q.quien + 1.7), foco: fMod, nchar, tecleando, lectura, piensa, avance: hPap });
  rotulo(e, "LEE TEXTO", -258, -366, { fuente: sans(48, 600), color: CIAN, a: ventana(t, q.lee - .05, q.lePaso - .3, .25, .5), foco: .7, alin: "left", esp: 7 });
  rotulo(e, "ESCRIBE TEXTO", 380, 528, { fuente: sans(48, 600), color: CIAN, a: ventana(t, q.escribe - .05, q.lePaso - .3, .25, .5), foco: .7, alin: "right", esp: 7 });

  const entP = prog(t, q.programa - .1, q.programa + .7);
  panel(e, PRG.x, PRG.y, PRG.w, PRG.h, { color: HUESO, foco: fPrg, ent: entP });
  rotulo(e, "TU PROGRAMA", PRG.x, PRG.y - 34, { fuente: sans(52, 600), color: HUESO, a: smooth(prog(entP, .4, 1)), foco: fPrg * .5, esp: 8 });
  const corre = ventana(t, q.ejecuta, q.devuelve + .6, .2, .4) + .7 * quiza;
  if (corre > .02) linea(e, (k) => { k.beginPath(); k.roundRect(PRG.x - PRG.w / 2 + 12, PRG.y - PRG.h / 2 + 12, PRG.w - 24, PRG.h - 24, 18); }, AMBAR, 3, clamp(corre), .8, [20, 16], -t * 110);

  const fanA = prog(t, q.noVe + .3, q.noVe + 1.1), solA = prog(t, q.agenda - .05, q.agenda + .6), solC = prog(t, q.catalogo - .05, q.catalogo + .6);
  const kExe = prog(t, q.ejecuta + .8, q.devuelve + .7);
  const llegan = .55 * smooth(prog(t, q.ahora, q.ahora + 1.2));
  if (solA < 1) agenda(e, { ent: Math.min(fanA, 1 - solA), foco: .9 * ventana(t, q.agenda0, q.agenda0 + .9, .2, .5) + llegan, fantasma: true, k: 0 });
  if (solA > 0) agenda(e, { ent: solA, foco: fAge, fantasma: false, k: kExe });
  if (solC < 1) catalogo(e, { ent: Math.min(fanA, 1 - solC), foco: .9 * ventana(t, q.precios0, q.precios0 + .9, .2, .5) + llegan, fantasma: true, busca: 0, k: 0 });
  if (solC > 0) catalogo(e, { ent: solC, foco: fCat, fantasma: false, busca: prog(t, q.ejecuta + .8, q.devuelve + .45), k: prog(t, q.devuelve + .4, q.devuelve + .9) });

  // ---- lo que viaja: la pregunta, los pedidos, los resultados
  const fila = (palabras: string[], t0: number) => palabras.forEach((w, i) => {
    const k = prog(t, t0 + i * .3, t0 + .95 + i * .3);
    if (k <= 0 || k >= 1) return;
    const p = puntoRuta(rEntra, (rEntra.len - 46) - (1 - k) * 420);
    pildora(e, w, p.x, p.y, { color: HUESO, px: 36, a: smooth(prog(k, 0, .15)) * (1 - smooth(prog(k, .8, 1))), foco: .9 });
  });
  fila(["texto", "texto", "texto"], q.lee - .25);
  fila(["¿Tienen", "sábado?", "20?"], q.lePaso - .05);

  if (t > q.solo - .2 && t < q.ejecuta + 1) {
    const vuelo = prog(t, q.programa + .2, q.programa + .9), fl = ventana(t, q.dos, q.dos + .9, .12, .5), v = ease.inOutCubic(vuelo);
    const ped: [string, number, number, number][] = [[TXT.pide1, q.pide1 - .05, 0, -178], [TXT.pide2, q.pide2 + .15, 1, 196]];
    for (const [s, t0, i, xf] of ped) {
      const k = prog(t, t0, t0 + .7), s2 = s.slice(0, Math.round(s.length * k));
      if (!s2) continue;
      const cx = -352 + anP(s2, 31) / 2, cy = PAP.y0 + 76 + i * 88;
      pildora(e, s2, lerp(cx, xf, v), lerp(cy, PRG.y + 48, v), { color: AMBAR, px: lerp(31, 34, v), a: 1 - smooth(prog(vuelo, .7, 1)), foco: clamp(.75 + .25 * fl + .25 * (1 - prog(t, t0 + .7, t0 + 1.5))) });
    }
    const chip = smooth(prog(vuelo, .7, 1)), baja = ease.inOutCubic(prog(t, q.ejecuta + .1, q.ejecuta + .85));
    if (chip > 0) for (const [s, x0, x1] of [["disponibilidad", -178, AGE.x], ["catalogo", 196, CAT.x]] as const)
      pildora(e, s, lerp(x0, x1, baja), lerp(PRG.y + 48, AGE.y - AGE.h / 2 + 30, baja), { color: AMBAR, px: 34, a: chip * (1 - smooth(prog(baja, .78, 1))), foco: 1 });
  }

  const res: [string, string, typeof rResA, number, number][] = [[TXT.sello1, "horno lleno", rResA, q.lleno, 0], [TXT.sello2, "$690", rResC, q.s690, .22]];
  for (const [largo, corto, r, t0, dl] of res) {
    const nace = prog(t, t0 - .05, t0 + .35);
    if (nace <= 0) continue;
    const viaje = ease.inOutCubic(prog(t, q.otra - .25 + dl, q.loLee + .45 + dl)), p = puntoRuta(r, viaje * r.len);
    const cambio = 1 - .8 * clamp(1 - Math.abs(viaje - .1) / .06);
    pildora(e, viaje > .1 ? corto : largo, p.x, p.y + (1 - sale(nace)) * 14, { color: MENTA, px: lerp(34, 38, prog(viaje, 0, .15)), a: smooth(nace) * (1 - smooth(prog(viaje, .93, 1))) * cambio, foco: 1 });
  }

  // ---- decidir: pedir otra vez o contestar
  const kO = sale(prog(t, q.decide + .2, q.decide + .7)) * (1 - smooth(prog(t, q.asi - .1, q.asi + .2)));
  if (kO > .01) {
    const duda = ventana(t, q.decide + .3, q.yaPuedo, .2, .2) * (.5 + .5 * Math.sin(t * 7));
    const fC = clamp(.12 + .88 * ventana(t, q.yaPuedo - .05, q.meFalta - .1, .2, .4) + smooth(prog(t, q.yaNo, q.yaNo + .4)) + .4 * duda);
    const fP = clamp(.12 + .88 * ventana(t, q.meFalta - .05, q.yaNo - .1, .2, .5) + .4 * (ventana(t, q.decide + .3, q.yaPuedo, .2, .2) - duda));
    pildora(e, "pedir otra vez", -155, PAP.y0 + 112, { color: AMBAR, px: 44, a: kO * lerp(1, .3, smooth(prog(t, q.yaNo, q.yaNo + .5))), foco: fP });
    pildora(e, "contestar", 221, PAP.y0 + 112, { color: MENTA, px: 44, a: kO, foco: fC });
  }

  // ---- rótulos grandes: una idea cada uno
  rotulo(e, "se lo inventó", 0, 836, { fuente: serif(136, true), color: CORAL, a: mentira, foco: .6 });
  rotulo(e, "dos herramientas", 0, 1112 + (1 - sale(prog(t, q.dosH - .1, q.dosH + .8))) * 26, { fuente: serif(132, true), color: AMBAR, a: ventana(t, q.dosH - .1, q.agenda - .35, .4, .35), foco: .5 });
  rotulo(e, "otra vuelta", 36, 660, { fuente: serif(156, true), color: HUESO, a: ventana(t, q.otra, q.decide - .3, .35, .4), foco: .45, alin: "left" });

  polvo(e.cerca, t, cam);
  d.fx.termina(c, t, { lejos: .8 });
  const fin = smooth(prog(t, DURACION - .4, DURACION - .04));
  if (fin > 0) { c.fillStyle = `rgba(0,0,0,${fin})`; c.fillRect(0, 0, 1080, 1920); }
}

export const Pieza: React.FC = () => <Luz dibuja={dibuja} preparar={prepara} />;
