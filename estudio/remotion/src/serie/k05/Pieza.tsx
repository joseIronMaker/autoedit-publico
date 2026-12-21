// Capítulo 5 de «Cálculo, el idioma del cambio»: la regla de la cadena.
// Un muro de engranes de latón con dientes de verdad (módulo 1: radio = dientes / 2). Todos están endentados entre sí:
// el ángulo de cada uno sale del último (z) por la proporción exacta de dientes, θ = ±(10/N)·M, con la fase calculada para
// que diente y hueco encajen. Los tres de la explicación: x (60 dientes) → y (20) → z (10), o sea ×3 y ×2: si x da una
// vuelta, z da 6, y los contadores lo leen del mismo ángulo. Una tapa tapa la máquina: basta con las proporciones.
// Luego el muro entero, armado EN CAPAS: los ejes de cada capa van sobre una misma línea (un riel), cada engrane se endienta
// con su vecino de capa o con uno de la capa siguiente, y la capa 0 es solo z, la salida. Visto desde arriba con la cámara
// girada, las capas son columnas que se siguen hasta z (una red neuronal); de canto, se pierden hacia el fondo (deep
// learning). Un frente cálido cruza todas las capas hasta z y sale el error; y un pulso AGUA viaja AL REVÉS, capa por capa,
// multiplicando en cada eslabón (×2, ×6, ×3, ×4.5, ×1.8: dientes del engrane / dientes de z). El entrenamiento repite la
// pasada y el error baja por descenso de gradiente de verdad (E ← 0.64·E). Renglón: dz/dx = dz/dy · dy/dx, con 6 = 2 · 3.
import React from "react";
import { azar, camara, guionCamara, mezclaVista } from "../../kit";
import type { Cam, Vista } from "../../kit";
import { cue, Lienzo, mono, serif } from "../../marca";
import type { Trazo } from "../calculo";
import { AGUA, BRASA, cabecera, clamp, CREMA, ease, FONDO, fondo, frase, lerp, luz, prog, renglon, respira, rgba, smooth, vineta } from "../calculo";
import palabras from "./palabras.json";
import duracion from "./duracion.json";

export const DURACION = duracion.dur;
const T = cue(palabras);
type Ctx = CanvasRenderingContext2D;
const TAU = Math.PI * 2;

const q = {
  redes: T("a las redes").s, yse: T("y se entiende").s, tresEng: T("tres engranes").s, engE: T("tres engranes").e,
  p1: T("cuando el primero").s, da3: T("da tres").s, tres1: T("da tres").e,
  p2: T("cuando el segundo").s, dos2: T("da dos").s, dos2E: T("da dos").e,
  p3: T("si el primero").s, cuantas: T("cuántas").s, ultimoE: T("el último").e,
  tpd: T("tres por dos").s, porDos: T("por dos").s, seis: T("seis").s, seisE: T("seis").e,
  nohace: T("no hace falta").s, maqE: T("toda la máquina").e, basta: T("basta").s, empuja: T("empuja").s, engrane2: T("cada engrane al siguiente").s,
  sig: T("al siguiente").s, mult: T("multiplicar").s, multE: T("multiplicar").e,
  eso: T("eso es la regla").s, cadena: T("regla de la cadena").s, cadenaE: T("regla de la cadena").e,
  unaCosa: T("una cosa").s, otra1: T("depende de otra").e, otra2: T("que depende de otra").e,
  efecto: T("el efecto total").s, multi: T("la multiplicación").s, eslabon: T("cada eslabón").e,
  ahora: T("ahora imagina").s, millones: T("millones de engranes").s, engE2: T("millones de engranes").e,
  capas: T("en capas").s, capasW: T("capas", T("en capas").i).s, detras: T("una detrás").s, otraE: T("detrás de otra").e,
  red: T("eso es una red").s, unaRed: T("una red neuronal").s, neuronalE: T("una red neuronal").e,
  muchas: T("con muchas capas").s, deep: T("deep learning").s, deepE: T("deep learning").e,
  aprendizaje: T("aprendizaje profundo").s, profundoE: T("aprendizaje profundo").e,
  alfinal: T("al final de todas").s, numero: T("un número").s, error1: T("el error").s, error1E: T("el error").e,
  // «Quieres» quedó alineado 0.9 s antes de tiempo (la voz lo dice pegado a «saber»): se toma de «saber».
  quieres: T("saber", T("quieres saber").i).s - .26, girar: T("girar").s, baje: T("baje").e,
  haces: T("haces lo mismo").s, reves: T("al revés").s, revesE: T("al revés").e,
  empiezas: T("empiezas").s, porError: T("por el error").s, vas: T("y vas").s, multiplicando: T("multiplicando").s,
  atras: T("hacia atrás").s, eslabon1: T("eslabón por").s, eslabon2: T("por eslabón").e,
  unaSola: T("una sola pasada").s, regreso: T("de regreso").s, cadaEng: T("cada engrane sabe").s, moverse: T("moverse").s, moverseE: T("moverse").e,
  sellama: T("se llama").s, retro: T("retropropagación").s, retroE: T("retropropagación").e, ingles: T("en inglés").s, back: T("backpropagation").s, backE: T("backpropagation").e,
  hizo: T("la hizo famosa").s, articulo: T("un artículo").s, mil: T("mil novecientos").s, seis86: T("ochenta y seis").e, hoy: T("y hoy").s, casi: T("casi todas").s, existenE: T("que existen").e,
  porDentro: T("por dentro").s, nohay: T("no hay magia").s, magiaE: T("no hay magia").e,
  hay: T("hay engranes").s, hayE: T("hay engranes").e,
  yuna: T("y una multiplicación").s, viajando: T("viajando").s, atrasE: T("hacia atrás", T("viajando").i).e,
  ult: palabras[palabras.length - 1].e,
};

// ---------- el muro: geometría de los engranes ----------
type Eng = { x: number; y: number; N: number; r: number; ra: number; padre: number; prof: number; capa: number; sgn: number; rel: number; fase: number; heroe: number };
// Los del resto del muro: hasta 40 dientes (radio 20), para que una capa no se coma a la de al lado.
const NS = [10, 12, 15, 16, 18, 20, 24, 25, 30, 32, 36, 40, 45, 60];
const NS_CAPA = [12, 15, 16, 18, 20, 24, 25, 30, 32, 36, 40];
const PESOS_CAPA = [2, 3, 4, 4, 6, 6, 4, 6, 5, 4, 3];
// El camino de la explicación: z (10) ← y (20) ← x (60) ← w (30) ← v (45) ← u (18). Dirección y distancia desde el padre.
// Cada uno abre su capa: z es la capa 0 (la salida, solo él), y la 1, x la 2… y de la 6 en adelante van cada SEP módulos.
const CAMINO: { N: number; ang: number }[] = [{ N: 10, ang: 0 }, { N: 20, ang: 90 }, { N: 60, ang: 70 }, { N: 30, ang: 115 }, { N: 45, ang: 60 }, { N: 18, ang: 100 }];
const LIM = { x0: -2300, x1: 2300, y0: -6, y1: 4300 };
const SEP = 36;

type Mundo = { E: Eng[]; maxProf: number; maxCapa: number; filas: number[]; spr: Map<number, { cv: HTMLCanvasElement; k: number; S: number }>; halo: Map<string, HTMLCanvasElement> };

function prepara(): Mundo {
  const E: Eng[] = [];
  const celda = 70, rej = new Map<string, number[]>();
  const mete = (e: Eng) => {
    E.push(e);
    const key = `${Math.floor(e.x / celda)},${Math.floor(e.y / celda)}`;
    let l = rej.get(key); if (!l) { l = []; rej.set(key, l); } l.push(E.length - 1);
  };
  const libre = (x: number, y: number, ra: number, padre: number) => {
    const i0 = Math.floor((x - ra - 32) / celda), i1 = Math.floor((x + ra + 32) / celda);
    const j0 = Math.floor((y - ra - 32) / celda), j1 = Math.floor((y + ra + 32) / celda);
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
      const l = rej.get(`${i},${j}`); if (!l) continue;
      for (const k of l) { if (k === padre) continue; const g = E[k]; if (Math.hypot(g.x - x, g.y - y) < ra + g.ra + .7) return false; }
    }
    return true;
  };
  const nuevo = (x: number, y: number, N: number, padre: number, capa: number, heroe = -1): Eng => ({ x, y, N, r: N / 2, ra: N / 2 + 1, padre, prof: 0, capa, sgn: 1, rel: 1, fase: 0, heroe });
  // El camino, a mano: el engrane i abre la capa i.
  let px = 0, py = 0;
  CAMINO.forEach((c, i) => {
    if (i > 0) { const P = E[i - 1], d = P.r + c.N / 2, a = c.ang * Math.PI / 180; px = P.x + Math.cos(a) * d; py = P.y + Math.sin(a) * d; }
    mete(nuevo(px, py, c.N, i - 1, i, i));
  });
  const filas: number[] = E.map((e) => e.y);
  const fila = (L: number) => { while (filas.length <= L) filas.push(filas[filas.length - 1] + SEP); return filas[L]; };
  // El resto crece al azar desde el camino, sin salirse de su riel: un hijo va junto a su padre en la misma capa, o en la
  // capa de al lado, donde la distancia entre ejes (radio + radio) alcanza para cruzar el hueco entre rieles.
  // z no tiene más hijos y nadie más entra a la capa 0: es la salida.
  const r = azar(505), suma = PESOS_CAPA.reduce((a, b) => a + b, 0);
  const elige = (minR: number) => {
    for (let k = 0; k < 30; k++) {
      let u = r() * suma, N = 20;
      for (let i = 0; i < NS_CAPA.length; i++) { u -= PESOS_CAPA[i]; if (u <= 0) { N = NS_CAPA[i]; break; } }
      if (N / 2 >= minR) return N;
    }
    return 0;
  };
  const cola = [1, 2, 3, 4, 5]; let h = 0;
  while (h < cola.length && E.length < 40000) {
    const p = cola[h++], P = E[p];
    const quiere = 1 + Math.floor(r() * 3.4); let hechos = 0;
    for (let a = 0; a < 26 && hechos < quiere; a++) {
      const u = r(), lado = r() < .5 ? 1 : -1;
      const L = u < .5 ? P.capa : u < .82 ? P.capa + 1 : P.capa - 1;
      if (L < 1) continue;
      const y = fila(L), dy = y - P.y;
      const N = elige(dy ? Math.abs(dy) - P.r + .5 : 0); if (!N) continue;
      const rc = N / 2, d = P.r + rc;
      if (d <= Math.abs(dy) + .3) continue;
      const x = P.x + lado * Math.sqrt(d * d - dy * dy);
      if (x - rc < LIM.x0 || x + rc > LIM.x1 || y - rc < LIM.y0 || y + rc > LIM.y1) continue;
      if (!libre(x, y, rc + 1, p)) continue;
      mete(nuevo(x, y, N, p, L)); cola.push(E.length - 1); hechos++;
    }
  }
  // Relleno: el azar dejaba capas con tramos vacíos de cientos de módulos (la 14, de x −461 a 93), que se veían como ranuras
  // negras y no como capas. En cada hueco se encadenan engranes de lado desde los dos extremos, del más grande que quepa al
  // más chico, hasta cerrarlo: la capa queda pareja y cada engrane sigue endentado con su vecino.
  const porCapa: number[][] = [];
  E.forEach((e, k) => { if (e.capa >= 1) (porCapa[e.capa] ??= []).push(k); });
  const TAM = [...NS_CAPA].sort((a, b) => b - a);
  const cadena = (a: number, b: number, lado: number) => {
    for (;;) {
      const hueco = lado > 0 ? (E[b].x - E[b].r) - (E[a].x + E[a].r) : (E[a].x - E[a].r) - (E[b].x + E[b].r);
      if (hueco <= 14) return a;
      let puesto = -1;
      for (const N of TAM) {
        const rc = N / 2; if (2 * rc + 2 > hueco) continue;
        const x = E[a].x + lado * (E[a].r + rc), y = E[a].y;
        if (!libre(x, y, rc + 1, a)) continue;
        mete(nuevo(x, y, N, a, E[a].capa)); puesto = E.length - 1; break;
      }
      if (puesto < 0) return a;
      a = puesto;
    }
  };
  for (const fila_ of porCapa) {
    if (!fila_) continue;
    fila_.sort((a, b) => E[a].x - E[b].x);
    for (let i = 0; i + 1 < fila_.length; i++) { const hasta = cadena(fila_[i], fila_[i + 1], 1); cadena(fila_[i + 1], hasta, -1); }
  }
  let maxCapa = 0; for (const e of E) maxCapa = Math.max(maxCapa, e.capa);
  filas.length = maxCapa + 1;
  // Cinemática: z es la referencia (M = ángulo de z). Cada hijo gira al revés que su padre, N_padre/N_hijo veces más rápido,
  // y su fase pone un hueco frente a cada diente del padre en el punto de contacto.
  let maxProf = 0;
  for (let k = 1; k < E.length; k++) {
    const e = E[k], P = E[e.padre];
    e.prof = P.prof + 1; e.sgn = -P.sgn; e.rel = P.rel * P.N / e.N; maxProf = Math.max(maxProf, e.prof);
    const phi = Math.atan2(e.y - P.y, e.x - P.x);
    e.fase = phi + Math.PI - (.5 - (phi - P.fase) * P.N / TAU) * TAU / e.N;
  }
  // Sprites para los lejanos (la luz rota con ellos, pero de lejos no se nota).
  const spr = new Map<number, { cv: HTMLCanvasElement; k: number; S: number }>();
  for (const N of NS) {
    const ra = N / 2 + 1, k = Math.min(12, 190 / (2 * ra)), S = Math.ceil(2 * ra * k) + 4;
    const cv = document.createElement("canvas"); cv.width = cv.height = S;
    const g = cv.getContext("2d")!; g.translate(S / 2, S / 2); g.scale(k, k);
    engraneV(g, N, 0, {});
    spr.set(N, { cv, k, S });
  }
  // Halos ya pintados (el mismo degradado que luz(), a alfa 1): miles de luces por cuadro sin crear un degradado por luz.
  const halo = new Map<string, HTMLCanvasElement>();
  for (const col of [AGUA, CREMA, BRASA]) {
    const cv = document.createElement("canvas"); cv.width = cv.height = 128;
    const g = cv.getContext("2d")!; const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, rgba(col, 1)); gr.addColorStop(.35, rgba(col, .35)); gr.addColorStop(1, rgba(col, 0));
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    halo.set(col, cv);
  }
  return { E, maxProf, maxCapa, filas, spr, halo };
}

const ang = (e: Eng, M: number) => e.sgn * e.rel * M + e.fase;

/** Un engrane de latón en coordenadas locales (unidad = módulo, y hacia abajo). La luz no gira: el ángulo entra en la cuenta. */
function engraneV(c: Ctx, N: number, th: number, o: { marca?: number; agua?: number }) {
  const r = N / 2, ra = r + 1, rf = r - 1.25, P = TAU / N;
  const X = (a: number, rr: number) => Math.cos(a) * rr, Y = (a: number, rr: number) => -Math.sin(a) * rr;
  c.beginPath();
  for (let k = 0; k < N; k++) {
    const a = th + k * P;
    const perfil: [number, number][] = [[-.29, rf], [-.22, r - .25], [-.18, r + .4], [-.13, ra], [.13, ra], [.18, r + .4], [.22, r - .25], [.29, rf]];
    perfil.forEach(([w, rr], i) => { const x = X(a + w * P, rr), y = Y(a + w * P, rr); if (k === 0 && i === 0) c.moveTo(x, y); else c.lineTo(x, y); });
    c.arc(0, 0, rf, -(a + .29 * P), -(a + .71 * P), true);
  }
  c.closePath();
  const g = c.createLinearGradient(-ra * .75, -ra * .95, ra * .7, ra * .9);
  g.addColorStop(0, "#E3D3A6"); g.addColorStop(.35, "#AD9566"); g.addColorStop(.72, "#6E5A39"); g.addColorStop(1, "#3A2F1E");
  c.fillStyle = g; c.fill();
  c.strokeStyle = "rgba(28,20,10,0.6)"; c.lineWidth = .14; c.stroke();
  // Brillo del canto, arriba a la izquierda (fijo: la luz viene de la lámpara).
  c.strokeStyle = "rgba(255,244,214,0.30)"; c.lineWidth = .32; c.beginPath(); c.arc(0, 0, rf - .45, -2.95, -1.7, false); c.stroke();
  const rh = N >= 20 ? Math.max(2.4, r * .23) : Math.max(1.5, r * .34);
  if (N >= 20) {
    // Ventanas entre los rayos: un engrane de reloj, no un disco.
    const ns = N >= 45 ? 6 : N >= 30 ? 5 : 4, ri = rf - Math.max(1.3, r * .13), ws = Math.max(.7, r * .075);
    const dO = Math.asin(ws / ri), dI = Math.asin(Math.min(.9, ws / rh));
    c.beginPath();
    for (let i = 0; i < ns; i++) {
      const s0 = th + i * TAU / ns, s1 = s0 + TAU / ns;
      c.moveTo(X(s0 + dO, ri), Y(s0 + dO, ri)); c.arc(0, 0, ri, -(s0 + dO), -(s1 - dO), true);
      c.lineTo(X(s1 - dI, rh), Y(s1 - dI, rh)); c.arc(0, 0, rh, -(s1 - dI), -(s0 + dI), false); c.closePath();
    }
    const gw = c.createLinearGradient(0, -ri, 0, ri); gw.addColorStop(0, "#060505"); gw.addColorStop(1, "#16130F");
    c.fillStyle = gw; c.fill();
    c.strokeStyle = "rgba(255,236,200,0.14)"; c.lineWidth = .13; c.stroke();
    // Huellas del torno en la llanta: anillos (no delatan el giro, pero dan metal).
    c.strokeStyle = "rgba(255,240,210,0.07)"; c.lineWidth = .1;
    for (let i = 1; i < 3; i++) { c.beginPath(); c.arc(0, 0, ri + (rf - ri) * i / 3, 0, TAU); c.stroke(); }
  }
  // Maza, eje y la ranura del tornillo (esa sí delata el giro).
  const gh = c.createRadialGradient(-rh * .35, -rh * .4, rh * .1, 0, 0, rh);
  gh.addColorStop(0, "#EEDFB8"); gh.addColorStop(.6, "#937C52"); gh.addColorStop(1, "#4A3C26");
  c.fillStyle = gh; c.beginPath(); c.arc(0, 0, rh * .8, 0, TAU); c.fill();
  c.fillStyle = "#0B0A09"; c.beginPath(); c.arc(0, 0, rh * .34, 0, TAU); c.fill();
  c.strokeStyle = "rgba(225,210,175,0.55)"; c.lineWidth = rh * .1;
  c.beginPath(); c.moveTo(X(th, rh * .3), Y(th, rh * .3)); c.lineTo(X(th, rh * .62), Y(th, rh * .62)); c.stroke();
  if (o.marca && o.marca > .01) {
    const rm = N >= 20 ? rf - Math.max(.9, r * .07) : r * .62;
    c.fillStyle = rgba(CREMA, .95 * o.marca); c.beginPath(); c.arc(X(th, rm), Y(th, rm), Math.max(.55, r * .055), 0, TAU); c.fill();
  }
  if (o.agua && o.agua > .01) {
    c.strokeStyle = rgba(AGUA, Math.min(1, o.agua)); c.lineWidth = .5; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke();
  }
}

// ---------- el horario de la máquina (en vueltas de x; M = ángulo de z = 12π · X) ----------
/** Integral de una velocidad en trapecio: 0 antes de a, sube a v en fi, baja a 0 en fo y termina en b. */
function trapecio(t: number, a: number, b: number, v: number, fi = .6, fo = .6) {
  if (t <= a) return 0;
  const u1 = Math.min(t, a + fi); let I = v * (u1 - a) ** 2 / (2 * fi);
  if (t > a + fi) I += v * Math.max(0, Math.min(t, b - fo) - (a + fi));
  if (t > b - fo) { const x = Math.min(t, b) - (b - fo); I += v * (x - x * x / (2 * fo)); }
  return I;
}
const PASO = {
  a1: q.p1 + .3, b1: q.tres1 - .05,            // x da una vuelta: y da tres
  a2: q.p2 + .25, b2: q.dos2E,                 // y da una vuelta: z da dos
  a3: q.p3 + .2, b3: q.seis,                   // x da una vuelta: z da seis, justo en «seis»
  a4: q.basta + .1, b4: q.mult,                // tapada: la manivela da una vuelta y la aguja da seis
};
const RESETS = [q.p1 - .5, q.p2 - .35, q.p3 - .35, q.basta - .35];
// El entrenamiento: pasadas de regreso y pasos que bajan el error (descenso de gradiente sobre E = (w − w*)², η = 0.1).
const ONDAS = [0, 1, 2, 3, 4, 5, 6].map((k) => q.sellama + .5 + k * 1.72).filter((t) => t < q.porDentro - .6);
const ERRORES = (() => { const out = [2.41]; let d = Math.sqrt(2.41); for (let i = 0; i < 10; i++) { d -= .1 * 2 * d; out.push(d * d); } return out; })();

function vueltasX(t: number) {
  let X = trapecio(t, -1, q.p1 - .25, .11, .01, .9);
  X += ease.inOutCubic(prog(t, PASO.a1, PASO.b1));
  X += ease.inOutCubic(prog(t, PASO.a2, PASO.b2)) / 3;
  X += ease.inOutCubic(prog(t, PASO.a3, PASO.b3));
  X += trapecio(t, q.seis + .6, q.basta - .45, .045, .5, .5);
  X += ease.inOutCubic(prog(t, PASO.a4, PASO.b4));
  X += trapecio(t, q.mult + .5, q.ahora, .05, .6, .01);
  X += trapecio(t, q.ahora, q.error1 - .2, .05 + .02, .01, 1.2) + trapecio(t, q.ahora, q.alfinal, .06, 1, .8);
  // Buscar a tientas: la máquina se mece y el error sube y baja con ella.
  X += mece(t) * .018;
  // «cada engrane sabe cuánto le toca moverse»: un paso. Y uno por cada pasada del entrenamiento.
  X += ease.inOutCubic(prog(t, q.moverse, q.moverse + .6)) * .035;
  for (const o of ONDAS) X += ease.inOutCubic(prog(t, o + .95, o + 1.45)) * .03;
  X += trapecio(t, q.hay - .3, DURACION + 2, .05, .8, .01);
  return X;
}
function mece(t: number) {
  const env = smooth(prog(t, q.quieres - .1, q.quieres + .5)) * (1 - smooth(prog(t, q.baje - .2, q.baje + .35)));
  return Math.sin((t - q.quieres) * TAU / 1.15) * env;
}
const Mde = (t: number) => vueltasX(t) * 12 * Math.PI;

/** Lo que marca un contador de vueltas: desde el último reinicio, con el regreso a cero de la rueda. */
function vueltasDesde(t: number, factor: number) {
  let i = -1; for (let k = 0; k < RESETS.length; k++) if (t >= RESETS[k]) i = k;
  if (i < 0) return 0;
  const R = RESETS[i], base = vueltasX(R), ahora = (vueltasX(t) - base) * factor;
  const antes = i > 0 ? (vueltasX(R) - vueltasX(RESETS[i - 1])) * factor : 0;
  const k = smooth(prog(t, R, R + .35));
  return k < 1 ? antes * (1 - k) : ahora;
}

function errorEn(t: number) {
  let n = 0;
  if (t > q.moverse) n = 1;
  ONDAS.forEach((o, k) => { if (t > o + .95) n = k + 2; });
  let e = ERRORES[n];
  // Mientras se mueve un paso, la rueda del contador rueda del valor viejo al nuevo.
  const pasos = [q.moverse, ...ONDAS.map((o) => o + .95)];
  pasos.forEach((p, k) => { const u = prog(t, p, p + .5); if (u > 0 && u < 1) e = lerp(ERRORES[k], ERRORES[k + 1], ease.inOutCubic(u)); });
  return e + mece(t) * .55;
}

// ---------- el pulso que viaja al revés ----------
const NACE = q.revesE - .1;                                   // el error se enciende
const LLEGA = [q.porError + .25, q.vas + .05, q.multiplicando + .3, q.atras + .35, q.eslabon1 + .05, T("eslabón", T("por eslabón").i).s + .1];
const FIN_ONDA = q.moverseE + .3;
const ERR_W = { x: 0, y: -27 };                              // de dónde sale el pulso: el contador del error, a la derecha de z
/** Cuándo llega el pulso de regreso a una capa: las seis del camino a la voz, y de ahí al fondo del muro, acelerando. */
function llegada(m: Mundo, capa: number) {
  if (capa < LLEGA.length) return LLEGA[capa];
  return LLEGA[5] + (FIN_ONDA - LLEGA[5]) * ((capa - 5) / Math.max(1, m.maxCapa - 5)) ** .72;
}
/** Cuándo pasa una pasada del entrenamiento por una capa. */
const enOnda = (m: Mundo, o: number, capa: number) => o + .85 * (capa / m.maxCapa) ** .8;

// ---------- las capas, encendidas ----------
// «en capas, una detrás de otra»: las columnas se encienden una por una, de la más honda hasta z.
const RECORRE = { n: 16, t0: q.capasW + .05, dt: (q.otraE - .05 - q.capasW - .05) / 16 };
const tRecorre = (capa: number) => RECORRE.t0 + (RECORRE.n - capa) * RECORRE.dt;
// «al final de todas las capas sale un número»: un frente cálido cruza el muro hacia z y llega justo antes de «un número».
const IDA = { n: 44, t0: q.alfinal + .05, t1: q.numero - .2 };
const tIda = (capa: number) => IDA.t0 + (IDA.t1 - IDA.t0) * (1 - Math.min(1, capa / IDA.n) ** .6);
/** Cuánta luz cálida recibe una capa (0-1): la del recorrido (CREMA) y la del frente de ida (BRASA). */
function calido(capa: number, t: number): [number, number] {
  let cr = 0, br = 0;
  if (capa <= RECORRE.n) { const d = t - tRecorre(capa); if (d > -.06) cr = d < 0 ? 1 + d / .06 : Math.exp(-d * 2.4); }
  if (capa <= IDA.n) { const d = t - tIda(capa); br = Math.exp(-((d / (d < 0 ? .05 : .1)) ** 2)); }
  return [cr, br];
}
/** Dónde va el pulso del camino (mundo), para la cámara y la chispa. */
function pulso(m: Mundo, t: number) {
  const nodos = [ERR_W, ...m.E.slice(0, 6)];
  const tiempos = [q.empiezas - .05, ...LLEGA];
  if (t <= tiempos[0]) return { x: ERR_W.x, y: ERR_W.y, i: -1 };
  for (let i = 0; i < nodos.length - 1; i++) {
    if (t < tiempos[i + 1]) {
      const k = ease.inOutSine(prog(t, tiempos[i], tiempos[i + 1]));
      return { x: lerp(nodos[i].x, nodos[i + 1].x, k), y: lerp(nodos[i].y, nodos[i + 1].y, k), i: i - 1 };
    }
  }
  return { x: nodos[6].x, y: nodos[6].y, i: 5 };
}
/** Cuánto brilla en AGUA un engrane (0-1): el destello al llegar el pulso y lo que se queda («ya sabe»). */
function aguaDe(m: Mundo, e: Eng, t: number) {
  const t1 = llegada(m, e.capa);
  let a = 0;
  if (t > t1) a = Math.exp(-(t - t1) * 3.2) * .6 + .55 - .4 * smooth(prog(t, q.retroE, q.retroE + 1.5));
  for (const o of ONDAS) {
    const ta = enOnda(m, o, e.capa);
    if (t > ta) a += Math.exp(-(t - ta) * 4.5) * .7;
  }
  return Math.min(1, a);
}
/** El frente de una pasada: 1 justo cuando llega el pulso a esa capa, 0 lejos de ese instante. */
function frente(m: Mundo, e: Eng, t: number) {
  if (e.capa < 3) return 0;
  const t1 = llegada(m, e.capa), d1 = Math.abs(t - t1);
  let f = d1 < .3 ? 1 - d1 / .3 : 0;
  for (const o of ONDAS) { const d = Math.abs(t - enOnda(m, o, e.capa)); if (d < .16) f = Math.max(f, (1 - d / .16) * .8); }
  return f;
}

// ---------- utilidades ----------
function ventana(t: number, a: number, b: number, fi = .35, fo = .35) { return smooth(prog(t, a - fi, a)) * (1 - smooth(prog(t, b, b + fo))); }
function redondo(c: Ctx, x: number, y: number, w: number, h: number, r: number) {
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
/** Pone la transformación local de un punto del muro: unidad = módulo, y hacia abajo, con la perspectiva de la cámara. */
function local(c: Ctx, cam: Cam, x: number, y: number) {
  const p = cam.p(x, y, 0), a = cam.p(x + 1, y, 0), b = cam.p(x, y + 1, 0);
  if (!p || !a || !b) return null;
  c.setTransform(a.x - p.x, a.y - p.y, -(b.x - p.x), -(b.y - p.y), p.x, p.y);
  return p;
}
/** Banda oscura bajo un texto: el muro se apaga ahí, para que nada quede detrás de una frase. */
function banda(c: Ctx, y0: number, y1: number, a: number) {
  if (a <= .01) return;
  const g = c.createLinearGradient(0, y0 - 140, 0, y1 + 140);
  g.addColorStop(0, rgba(FONDO, 0)); g.addColorStop(140 / (y1 - y0 + 280), rgba(FONDO, .9 * a)); g.addColorStop(1 - 140 / (y1 - y0 + 280), rgba(FONDO, .9 * a)); g.addColorStop(1, rgba(FONDO, 0));
  c.fillStyle = g; c.fillRect(0, y0 - 140, 1080, y1 - y0 + 280);
}

// ---------- el muro, dibujado ----------
function muro(c: Ctx, m: Mundo, cam: Cam, t: number, M: number, o: { resto: number; trio: number; marca: number }) {
  const vect: { e: Eng; th: number; a: number; ag: number }[] = [];
  const lampara = (x: number, y: number) => .3 + .7 * (1 - smooth((Math.hypot(x - 540, (y - 820) * .8) - 380) / 760));
  const niebla = (zc: number) => clamp(1.4 - zc / (cam.v.dist * 3.4)) ** 1.3;
  // Los rieles: una barra de bronce oscuro bajo los ejes de cada capa. Entre engrane y engrane es lo que deja ver la capa.
  if (o.resto > .02) {
    c.lineCap = "butt";
    // En tramos: si un extremo del riel queda detrás de la cámara (al girar de canto), se dibuja lo que sí se ve.
    const n = 24;
    for (let L = 1; L < m.filas.length; L++) {
      const y = m.filas[L];
      const C = cam.p(clamp(cam.v.tx, LIM.x0, LIM.x1), y, 0); if (!C) continue;
      const a = o.resto * niebla(C.zc) * .9; if (a < .02) continue;
      const w = Math.max(1, 2.6 * C.s);
      c.beginPath(); let pen = false, dentro = false;
      for (let i = 0; i <= n; i++) {
        const p = cam.p(LIM.x0 + (LIM.x1 - LIM.x0) * i / n, y, 0);
        if (!p) { pen = false; continue; }
        if (p.x > -40 && p.x < 1120 && p.y > -40 && p.y < 1960) dentro = true;
        if (!pen) { c.moveTo(p.x, p.y); pen = true; } else c.lineTo(p.x, p.y);
      }
      if (!dentro && !(C.x > -40 && C.x < 1120 && C.y > -40 && C.y < 1960)) continue;
      c.globalAlpha = a; c.strokeStyle = "#2E251A"; c.lineWidth = w; c.stroke();
      c.globalAlpha = a * .5; c.strokeStyle = "#7A6646"; c.lineWidth = Math.max(.6, w * .22); c.stroke();
    }
    c.globalAlpha = 1;
  }
  const frentes: number[][] = [], calidos: number[][] = [];
  const hayCalido = (t > RECORRE.t0 - .1 && t < tRecorre(0) + 1.6) || (t > IDA.t0 - .2 && t < IDA.t1 + .6);
  for (let k = 0; k < m.E.length; k++) {
    const e = m.E[k], p = cam.p(e.x, e.y, 0); if (!p) continue;
    const R = e.ra * p.s; if (p.x < -R || p.x > 1080 + R || p.y < -R || p.y > 1920 + R) continue;
    const trio = e.heroe >= 0 && e.heroe <= 2;
    const a = trio ? o.trio : o.resto * niebla(p.zc) * lampara(p.x, p.y);
    if (a < .015) continue;
    const ag = aguaDe(m, e, t), th = ang(e, M);
    const fr = frente(m, e, t);
    // Sin tope de cuántas luces: con tope se encendían los primeros N engranes en orden de crecimiento y los últimos en
    // nacer (las costuras del muro y el relleno) se quedaban apagados, como una franja oscura cruzando las capas.
    if (fr > .02) frentes.push([p.x, p.y, Math.max(16, R * 2.4) * (.6 + .4 * fr), fr * Math.sqrt(a)]);
    if (hayCalido) {
      const [cr, br] = calido(e.capa, t), aa = Math.sqrt(Math.max(a, .25));
      if (cr > .03) calidos.push([p.x, p.y, Math.max(14, R * 2.1), cr * aa, 0]);
      if (br > .03) calidos.push([p.x, p.y, Math.max(12, R * 1.7), br * aa, 1]);
    }
    if (R < 2.6) {
      c.globalAlpha = ag > .25 ? Math.min(1, a * (.6 + .6 * ag)) : a; c.fillStyle = ag > .25 ? AGUA : "#A08A60";
      c.fillRect(p.x - R * .8, p.y - R * .8, R * 1.6, R * 1.6); continue;
    }
    if (R < 46) {
      const s = m.spr.get(e.N)!; if (!local(c, cam, e.x, e.y)) continue;
      c.globalAlpha = a; c.rotate(-th); c.drawImage(s.cv, -s.S / 2 / s.k, -s.S / 2 / s.k, s.S / s.k, s.S / s.k);
      if (ag > .05) { c.globalAlpha = Math.min(1, a * ag * 1.3); c.strokeStyle = AGUA; c.lineWidth = Math.max(.9, 2.2 / p.s); c.beginPath(); c.arc(0, 0, e.r, 0, TAU); c.stroke(); }
      c.setTransform(1, 0, 0, 1, 0, 0);
      if (ag > .2 && R > 6) { c.globalAlpha = 1; luz(c, p.x, p.y, R * 1.4, AGUA, .3 * ag * a); }
      continue;
    }
    vect.push({ e, th, a, ag });
  }
  c.globalAlpha = 1;
  // El frente de la pasada: donde va llegando el pulso, una luz AGUA.
  const halo = (h: HTMLCanvasElement, x: number, y: number, r: number, al: number) => {
    if (al <= .005 || r <= 1) return; c.globalAlpha = Math.min(1, al); c.drawImage(h, x - r, y - r, 2 * r, 2 * r);
  };
  const hA = m.halo.get(AGUA)!, hC = m.halo.get(CREMA)!, hB = m.halo.get(BRASA)!;
  for (const f of frentes) halo(hA, f[0], f[1], f[2], .75 * f[3]);
  // Las capas que se encienden (CREMA) y el frente de ida hacia z (BRASA).
  for (const f of calidos) halo(f[4] ? hB : hC, f[0], f[1], f[2], (f[4] ? .45 : .5) * f[3]);
  c.globalAlpha = 1;
  // Los cercanos, dibujados de verdad: primero las sombras sobre el muro, luego el latón.
  for (const v of vect) { if (!local(c, cam, v.e.x, v.e.y)) continue; c.globalAlpha = v.a; luz(c, v.e.r * .12, v.e.r * .2, v.e.ra * 1.3, "#000000", .5); }
  for (const v of vect) {
    if (!local(c, cam, v.e.x, v.e.y)) continue;
    c.globalAlpha = v.a;
    engraneV(c, v.e.N, v.th, { marca: v.e.heroe >= 0 && v.e.heroe <= 2 ? o.marca : 0, agua: v.ag });
    if (v.ag > .02) { c.globalAlpha = 1; luz(c, 0, 0, v.e.ra * 1.25, AGUA, .32 * v.ag * v.a); }
  }
  c.globalAlpha = 1; c.setTransform(1, 0, 0, 1, 0, 0);
}

/** Cuadrícula de papel milimétrico sobre el plano del muro: anclada al mundo, con su perspectiva. */
function rejilla(c: Ctx, cam: Cam, alfa: number) {
  if (alfa <= .01) return;
  c.save(); c.lineWidth = 1;
  const paso = 10;
  for (let i = -90; i <= 90; i++) {
    const x = i * paso, fuerte = i % 5 === 0;
    c.strokeStyle = rgba(CREMA, (fuerte ? .05 : .022) * alfa); c.beginPath();
    let pen = false;
    for (let y = -40; y <= 3200; y += 40) { const p = cam.p(x, y, 0); if (!p) { pen = false; continue; } if (!pen) { c.moveTo(p.x, p.y); pen = true; } else c.lineTo(p.x, p.y); }
    c.stroke();
  }
  for (let j = -4; j <= 320; j++) {
    const y = j * paso, fuerte = j % 5 === 0;
    const a = cam.p(-900, y, 0), b = cam.p(900, y, 0); if (!a || !b) continue;
    if (Math.abs(a.y - b.y) < 1 && (a.y < -10 || a.y > 1930)) continue;
    c.strokeStyle = rgba(CREMA, (fuerte ? .05 : .022) * alfa); c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke();
  }
  c.restore();
}

// ---------- instrumentos ----------
/** Contador mecánico de rodillos: la rueda de las décimas gira continua; la de las unidades salta al pasar de 9 a 0. */
function contador(c: Ctx, cx: number, cy: number, valor: number, o: { px?: number; dec?: number; ent?: number; color?: string; alfa?: number; etiqueta?: string }) {
  const A = o.alfa ?? 1; if (A <= .01) return;
  const px = o.px ?? 74, dec = o.dec ?? 1, ent = o.ent ?? 1, col = o.color ?? CREMA;
  c.save(); c.globalAlpha = A; c.font = mono(px);
  const dw = c.measureText("0").width * 1.18, gap = px * .26, n = ent + dec;
  const w = n * dw + gap + px * .5, h = px * 1.32, x0 = cx - w / 2, y0 = cy - h / 2;
  // Marco de latón y ventana oscura con el rodillo sombreado arriba y abajo.
  const gm = c.createLinearGradient(x0, y0, x0, y0 + h); gm.addColorStop(0, "#8A7650"); gm.addColorStop(1, "#3A2F1E");
  c.fillStyle = gm; redondo(c, x0 - 8, y0 - 8, w + 16, h + 16, 14); c.fill();
  c.fillStyle = "#0B0A09"; redondo(c, x0, y0, w, h, 8); c.fill();
  c.save(); redondo(c, x0, y0, w, h, 8); c.clip();
  const v = Math.max(0, valor), escala = 10 ** dec;
  let xx = x0 + px * .25;
  for (let i = 0; i < n; i++) {
    const pot = 10 ** (n - 1 - i);                 // en unidades de la última cifra
    const u = v * escala / pot;
    let pos: number;
    if (i === n - 1) pos = u;                      // la última rueda gira continua
    else { const resto = (v * escala) % pot, falta = pot - resto; pos = Math.floor(u) + (falta < 1 ? 1 - falta : 0); }
    const base = Math.floor(pos), f = pos - base;
    c.fillStyle = col; c.textAlign = "center"; c.textBaseline = "middle";
    for (const [d, dy] of [[base, -f], [base + 1, 1 - f]] as const) c.fillText(String(((d % 10) + 10) % 10), xx + dw / 2, cy + dy * h * .9 + px * .04);
    xx += dw;
    if (i === ent - 1) { c.fillStyle = rgba(col, .9); c.beginPath(); c.arc(xx + gap / 2, cy + px * .34, px * .07, 0, TAU); c.fill(); xx += gap; }
  }
  const sh = c.createLinearGradient(0, y0, 0, y0 + h);
  sh.addColorStop(0, "rgba(0,0,0,0.85)"); sh.addColorStop(.3, "rgba(0,0,0,0)"); sh.addColorStop(.7, "rgba(0,0,0,0)"); sh.addColorStop(1, "rgba(0,0,0,0.85)");
  c.fillStyle = sh; c.fillRect(x0, y0, w, h);
  c.restore();
  c.fillStyle = "rgba(255,248,236,0.07)"; c.fillRect(x0 + 4, y0 + 4, w - 8, h * .22);
  if (o.etiqueta) { c.font = mono(28); c.fillStyle = rgba(CREMA, .6); c.textAlign = "center"; c.textBaseline = "alphabetic"; c.fillText(o.etiqueta, cx, y0 + h + 44); }
  c.restore();
}

/** Una proporción: «×3» en AGUA, con su brillo. */
function etiqueta(c: Ctx, x: number, y: number, s: string, alfa: number, brillo = 0, px = 64) {
  if (alfa <= .01) return;
  luz(c, x, y - px * .3, px * (1.6 + brillo), AGUA, (.12 + .35 * brillo) * alfa);
  c.save(); c.globalAlpha = alfa; c.font = mono(px * (1 + brillo * .12)); c.fillStyle = AGUA; c.textAlign = "center"; c.textBaseline = "alphabetic";
  c.fillText(s, x, y); c.restore();
}

/** La tapa: una placa de bronce que cubre los engranes, con dos mirillas donde se ven los dientes empujarse. */
const MIRILLAS = [{ x: 0, y: 5 }, { x: Math.cos(70 * Math.PI / 180) * 10, y: 15 + Math.sin(70 * Math.PI / 180) * 10 }];
function tapa(c: Ctx, cam: Cam, desliza: number, alfa: number) {
  if (alfa <= .01) return;
  const ox = desliza;
  if (!local(c, cam, ox, 0)) return;
  c.globalAlpha = alfa;
  const X0 = -19, X1 = 47, Y0 = -9, Y1 = 86;                 // en el mundo (y hacia arriba): en local la y se invierte
  luz(c, (X0 + X1) / 2 + 3, -(Y0 + Y1) / 2 + 4, 70, "#000000", .55);
  c.beginPath(); redondoPath(c, X0, -Y1, X1 - X0, Y1 - Y0, 4);
  for (const mi of MIRILLAS) { c.moveTo(mi.x - ox + 5.6, -mi.y); c.arc(mi.x - ox, -mi.y, 5.6, 0, TAU, true); }
  const g = c.createLinearGradient(X0, -Y1, X1, -Y0); g.addColorStop(0, "#6A5A43"); g.addColorStop(.45, "#463A2B"); g.addColorStop(1, "#211B15");
  c.fillStyle = g; c.fill("evenodd");
  // Cepillado del metal: rayas finas horizontales, ancladas a la placa.
  c.save(); c.clip("evenodd"); const rr = azar(77);
  for (let i = 0; i < 70; i++) { const yy = -Y1 + rr() * (Y1 - Y0); c.strokeStyle = `rgba(255,236,200,${.025 + rr() * .04})`; c.lineWidth = .12 + rr() * .2; c.beginPath(); c.moveTo(X0, yy); c.lineTo(X1, yy + (rr() - .5) * .6); c.stroke(); }
  c.restore();
  c.strokeStyle = "rgba(255,236,200,0.2)"; c.lineWidth = .35; c.beginPath(); redondoPath(c, X0, -Y1, X1 - X0, Y1 - Y0, 4); c.stroke();
  c.strokeStyle = "rgba(255,236,200,0.08)"; c.lineWidth = .25; c.beginPath(); redondoPath(c, X0 + 2, -Y1 + 2, X1 - X0 - 4, Y1 - Y0 - 4, 3); c.stroke();
  for (const [rx, ry] of [[X0 + 2.5, -Y1 + 2.5], [X1 - 2.5, -Y1 + 2.5], [X0 + 2.5, -Y0 - 2.5], [X1 - 2.5, -Y0 - 2.5], [X0 + 2.5, -(Y0 + Y1) / 2], [X1 - 2.5, -(Y0 + Y1) / 2]]) {
    const gr = c.createRadialGradient(rx - .3, ry - .35, .1, rx, ry, 1); gr.addColorStop(0, "#C9B68C"); gr.addColorStop(1, "#3A2F1E");
    c.fillStyle = gr; c.beginPath(); c.arc(rx, ry, .95, 0, TAU); c.fill();
  }
  for (const mi of MIRILLAS) {
    const x = mi.x - ox, y = -mi.y;
    c.strokeStyle = "#8C7650"; c.lineWidth = 1.1; c.beginPath(); c.arc(x, y, 6.1, 0, TAU); c.stroke();
    c.strokeStyle = "rgba(255,244,214,0.35)"; c.lineWidth = .3; c.beginPath(); c.arc(x, y, 6.5, -2.8, -1.6); c.stroke();
    c.fillStyle = "rgba(255,248,236,0.08)"; c.beginPath(); c.ellipse(x - 1.8, y - 2.2, 2.6, 1.2, -.6, 0, TAU); c.fill();
  }
  c.globalAlpha = 1; c.setTransform(1, 0, 0, 1, 0, 0);
}
function redondoPath(c: Ctx, x: number, y: number, w: number, h: number, r: number) {
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
/** La manivela en el eje de x y la aguja en el eje de z, montadas sobre la tapa. */
function manivela(c: Ctx, cam: Cam, e: Eng, th: number, alfa: number) {
  if (alfa <= .01 || !local(c, cam, e.x, e.y)) return;
  c.globalAlpha = alfa;
  const L = 17, X = Math.cos(th) * L, Y = -Math.sin(th) * L;
  luz(c, X * .5 + 1, Y * .5 + 1.5, 13, "#000000", .45);
  c.strokeStyle = "#5E4D31"; c.lineWidth = 3.4; c.lineCap = "round"; c.beginPath(); c.moveTo(0, 0); c.lineTo(X, Y); c.stroke();
  c.strokeStyle = "#B49C6C"; c.lineWidth = 2.2; c.beginPath(); c.moveTo(0, 0); c.lineTo(X, Y); c.stroke();
  c.strokeStyle = "rgba(255,244,214,0.4)"; c.lineWidth = .5; c.beginPath(); c.moveTo(-.4, -.6); c.lineTo(X - .4, Y - .6); c.stroke();
  for (const [x, y, r] of [[0, 0, 3.4], [X, Y, 2.6]] as const) {
    const g = c.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, "#EEDFB8"); g.addColorStop(.6, "#937C52"); g.addColorStop(1, "#3A2F1E");
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  }
  c.globalAlpha = 1; c.setTransform(1, 0, 0, 1, 0, 0);
}
function aguja(c: Ctx, cam: Cam, e: Eng, th: number, alfa: number) {
  if (alfa <= .01 || !local(c, cam, e.x, e.y)) return;
  c.globalAlpha = alfa;
  c.strokeStyle = rgba(CREMA, .25); c.lineWidth = .3; c.beginPath(); c.arc(0, 0, 7.4, 0, TAU); c.stroke();
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; c.strokeStyle = rgba(CREMA, i % 3 ? .3 : .6); c.lineWidth = .35; c.beginPath(); c.moveTo(Math.cos(a) * 6.4, Math.sin(a) * 6.4); c.lineTo(Math.cos(a) * 7.4, Math.sin(a) * 7.4); c.stroke(); }
  const X = Math.cos(th) * 6.6, Y = -Math.sin(th) * 6.6;
  c.strokeStyle = CREMA; c.lineWidth = .8; c.lineCap = "round"; c.beginPath(); c.moveTo(-X * .2, -Y * .2); c.lineTo(X, Y); c.stroke();
  const g = c.createRadialGradient(-.4, -.4, .1, 0, 0, 1.6); g.addColorStop(0, "#EEDFB8"); g.addColorStop(1, "#4A3C26");
  c.fillStyle = g; c.beginPath(); c.arc(0, 0, 1.6, 0, TAU); c.fill();
  c.globalAlpha = 1; c.setTransform(1, 0, 0, 1, 0, 0);
}

// ---------- la cámara ----------
const HEROE: Vista = { tx: 7.7, ty: 38.6, tz: 0, yaw: 0, pitch: 1.5533, dist: 116 };
const GIRO = -Math.PI / 2;                                    // la cámara girada: las capas son columnas
// De lejos y casi desde arriba: la pasada de regreso cruza las columnas de derecha a izquierda, de z hacia el fondo.
const LEJOS: Vista = { tx: 60, ty: 150, tz: 0, yaw: GIRO, pitch: 1.15, dist: 1250 };
const FINAL: Vista = { tx: 12, ty: 38.8, tz: 0, yaw: Math.PI / 2, pitch: 1.5533, dist: 136 };
const CAPAS: Vista = { tx: 20, ty: 206, tz: 0, yaw: GIRO, pitch: 1.5533, dist: 840 };
const sale = (x: number) => 1 - (1 - clamp(x)) ** 2.4;
function vista(m: Mundo, t: number): Vista {
  const v = guionCamara(t, [
    { t: 0, v: { tx: -10, ty: 240, tz: 0, yaw: .4, pitch: .74, dist: 640 } },
    { t: 0, v: HEROE, dur: q.engE + .3, curva: sale },
    { t: q.p1 - .4, v: { tx: 9, ty: 33, tz: 0, yaw: -.03, pitch: 1.5533, dist: 136 }, dur: 1.3 },
    { t: q.p2 - .4, v: { tx: 2, ty: 9.5, tz: 0, yaw: .02, pitch: 1.5533, dist: 84 }, dur: 1.1 },
    { t: q.p3 - .3, v: HEROE, dur: 1.2 },
    { t: q.seis + .4, v: { tx: 8.6, ty: 37.6, tz: 0, yaw: .018, pitch: 1.5533, dist: 120 }, dur: 6 },
    { t: q.eso, v: { tx: 6.8, ty: 39.4, tz: 0, yaw: -.02, pitch: 1.5533, dist: 112 }, dur: 9 },
    // «millones de engranes»: sale de los tres, gira un cuarto de vuelta y ve el muro desde arriba. Así las capas son
    // columnas, z queda a la derecha (y = 0) y las capas más hondas a la izquierda. Es el ÚNICO giro: de aquí hasta la caída
    // final la cámara se queda girada (la vuelta al último plano pasa bajo el negro), y el error vive a la derecha de z.
    { t: q.ahora - .2, v: { tx: 60, ty: 390, tz: 0, yaw: GIRO, pitch: 1.5533, dist: 1550 }, dur: q.millones - q.ahora + 1.1 },
    // «en capas, una detrás de otra»: se acerca para que se lean las columnas mientras se encienden.
    { t: q.capas - .3, v: CAPAS, dur: 1.5 },
    { t: q.capas + 1.25, v: { ...CAPAS, tx: 34, ty: 196, dist: 790 }, dur: q.red - q.capas - 1.2 },
    // «Eso es una red neuronal»: la red entera.
    { t: q.red - .15, v: { tx: 0, ty: 600, tz: 0, yaw: GIRO + .04, pitch: 1.5533, dist: 2000 }, dur: q.muchas - q.red },
    // «con muchas capas… deep learning: aprendizaje profundo»: sin girar, baja de canto y las capas se vuelven carriles
    // que se pierden hacia el fondo.
    { t: q.muchas - .3, v: { tx: -60, ty: 120, tz: 0, yaw: GIRO, pitch: .62, dist: 820 }, dur: q.deep - q.muchas + .5 },
    { t: q.deep + .25, v: { tx: 200, ty: 110, tz: 0, yaw: GIRO + .05, pitch: .5, dist: 880 }, dur: q.alfinal - q.deep - .45 },
    { t: q.alfinal - .2, v: { tx: -20, ty: 60, tz: 0, yaw: GIRO + .03, pitch: 1.05, dist: 600 }, dur: q.error1E - q.alfinal + .3 },
    { t: q.quieres - .2, v: { tx: 10, ty: 50, tz: 0, yaw: GIRO + .07, pitch: 1.1, dist: 540 }, dur: 4 },
    { t: q.haces - .3, v: { tx: 0, ty: 32, tz: 0, yaw: GIRO, pitch: 1.35, dist: 250 }, dur: 1.9 },
    { t: q.eslabon2 - .2, v: LEJOS, dur: FIN_ONDA - q.eslabon2 + .6 },
    { t: FIN_ONDA + .4, v: { tx: 160, ty: 165, tz: 0, yaw: GIRO + .08, pitch: .95, dist: 1300 }, dur: q.porDentro - FIN_ONDA - .4 },
    { t: q.porDentro - .05, v: { ...HEROE, yaw: GIRO }, dur: q.nohay - q.porDentro + .15, curva: ease.inCubic },
    { t: q.hay - .3, v: FINAL, dur: .01 },
    { t: q.hay - .25, v: { ...FINAL, dist: 128, yaw: Math.PI / 2 + .03 }, dur: DURACION - q.hay },
  ]);
  // El tramo del pulso: la cámara lo sigue muro arriba, eslabón por eslabón.
  const w = smooth(prog(t, q.empiezas - .4, q.porError + .2)) * (1 - smooth(prog(t, q.eslabon2 - .3, q.eslabon2 + .8)));
  if (w > .001) {
    const p = pulso(m, t);
    return mezclaVista(v, { tx: p.x * .7, ty: p.y + 6, tz: 0, yaw: GIRO + .02, pitch: 1.36, dist: 215 }, w);
  }
  return v;
}

// ---------- el cuadro ----------
function dibuja(c: Ctx, t: number, m: Mundo) {
  const negro = ventana(t, q.nohay - .02, q.hay - .2, .12, .22);
  const rs = respira(t, 1.4);
  const v0 = vista(m, t);
  const v: Vista = { ...v0, yaw: v0.yaw + rs.r, dist: v0.dist / rs.s };
  const cam = camara(v, 540 + rs.x, 900 + rs.y, 1250);
  const M = Mde(t);
  const E = m.E, [z, y, x] = E;

  fondo(c, t, { lampara: 1 - negro * .95, rejilla: 0 });
  rejilla(c, cam, (1 - negro) * .9 * (1 - smooth(prog(v.dist, 240, 520))));

  // Lo que se ve del muro: entero en el arranque y desde «millones de engranes»; en medio, solo los tres.
  let resto = 1 - .96 * smooth(prog(t, q.tresEng - .5, q.engE + .5)) + .96 * smooth(prog(t, q.ahora, q.millones + .4));
  resto *= 1 - smooth(prog(t, q.porDentro, q.nohay));
  const tapaIn = ease.inOutCubic(prog(t, q.nohace - .05, q.maqE + .1)), tapaOut = ease.inOutCubic(prog(t, q.eso - .1, q.cadena + .2));
  const tapada = tapaIn * (1 - tapaOut);
  const marca = ventana(t, q.p1 - .6, q.ahora, .4, .6);
  muro(c, m, cam, t, M, { resto: clamp(resto), trio: 1 - negro, marca });

  // ===== La tapa: no hace falta ver la máquina =====
  if (tapada > .005) {
    tapa(c, cam, (1 - tapaIn) * -75 + tapaOut * 80, smooth(tapada * 3));
    const aM = smooth(prog(tapada, .7, 1));
    manivela(c, cam, x, ang(x, M), aM);
    aguja(c, cam, z, ang(z, M), aM);
  }

  // ===== Contadores de vueltas, junto a cada engrane =====
  const P = (e: Eng) => cam.p(e.x, e.y, 0)!;
  const aCont = ventana(t, RESETS[0] + .1, q.eso + .3, .4, .5);
  if (aCont > .01) {
    const pz = P(z), py = P(y), px = P(x);
    const yVisible = 1 - smooth(prog(t, q.nohace, q.nohace + .5));
    // Una columna de instrumentos a la izquierda, cada uno a la altura de su engrane (y fuera de la tapa).
    contador(c, 150, px.y, vueltasDesde(t, 1), { alfa: aCont, etiqueta: "vueltas" });
    contador(c, 150, py.y, vueltasDesde(t, 3), { alfa: aCont * yVisible, etiqueta: "vueltas" });
    contador(c, 150, Math.max(pz.y + 20, py.y + 150), vueltasDesde(t, 6), { alfa: aCont * smooth(prog(t, q.p2 - .4, q.p2)), etiqueta: "vueltas" });
  }

  // ===== Proporciones en los eslabones =====
  const aTag = ventana(t, q.tres1 - .2, q.ahora + .3, .3, .5);
  if (aTag > .01) {
    const T3 = cam.p(21.7, 16.6, 0)!, T2 = cam.p(13.7, -1.4, 0)!, T6 = cam.p(33.5, 4.5, 0)!;
    const b3 = Math.exp(-Math.max(0, t - q.tpd) * 2.5) * (t > q.tpd ? 1 : 0) + Math.exp(-Math.max(0, t - q.empuja) * 2.5) * (t > q.empuja ? 1 : 0) + Math.exp(-Math.max(0, t - q.multi - .5) * 2.5) * (t > q.multi + .5 ? 1 : 0);
    const b2 = Math.exp(-Math.max(0, t - q.porDos) * 2.5) * (t > q.porDos ? 1 : 0) + Math.exp(-Math.max(0, t - q.sig) * 2.5) * (t > q.sig ? 1 : 0) + Math.exp(-Math.max(0, t - q.multi) * 2.5) * (t > q.multi ? 1 : 0);
    const b6 = Math.exp(-Math.max(0, t - q.seis) * 2) * (t > q.seis ? 1 : 0) + Math.exp(-Math.max(0, t - q.mult) * 2) * (t > q.mult ? 1 : 0) + Math.exp(-Math.max(0, t - q.eslabon + .4) * 2) * (t > q.eslabon - .4 ? 1 : 0);
    etiqueta(c, T3.x, T3.y, "×3", aTag, Math.min(1, b3));
    etiqueta(c, T2.x, T2.y, "×2", aTag * smooth(prog(t, q.dos2E - .25, q.dos2E + .05)), Math.min(1, b2));
    etiqueta(c, T6.x, T6.y, "×6", aTag * smooth(prog(t, q.seis - .1, q.seis + .15)), Math.min(1, b6), 84);
  }

  // ===== x, y, z: una cosa depende de otra, que depende de otra =====
  const aLet = ventana(t, q.unaCosa, q.ahora + .2, .3, .5);
  if (aLet > .01) {
    for (const [e, s, ini] of [[z, "z", q.unaCosa], [y, "y", q.otra1 - .25], [x, "x", q.otra2 - .25]] as const) {
      const p = P(e), a = smooth(prog(t, ini - .1, ini + .25)) * aLet;
      if (a <= .01) continue;
      const lx = Math.max(110, p.x - e.ra * p.s - 90);
      luz(c, lx, p.y - 30, 90, CREMA, .08 * a);
      c.save(); c.globalAlpha = a; c.font = serif(130, true); c.fillStyle = CREMA; c.textAlign = "center"; c.textBaseline = "alphabetic";
      c.fillText(s, lx, p.y + 20 + (1 - ease.outCubic(prog(t, ini - .1, ini + .4))) * 20); c.restore();
    }
  }

  // ===== El error: el número que sale al final =====
  // Se va antes de la caída: con la cámara girada, z se corre a la derecha al caer y pisaría el contador.
  const aErr = ventana(t, q.numero, q.porDentro - .35, .5, .3) * (1 - ventana(t, LLEGA[0] + .4, q.eslabon2 + .4, .5, .8));
  if (aErr > .01) {
    const zz = cam.p(0, 0, 0);
    if (zz) {
      // Con la cámara girada, lo vacío está a la derecha de z (la capa 0 es solo él): ahí va el contador, a la altura de z.
      const ex = clamp(zz.x + Math.max(14, 6 * zz.s) + 140, 260, 856), ey = clamp(zz.y, 380, 1470);
      // El cable del eje de z al contador.
      c.save(); c.globalAlpha = aErr * .5; c.strokeStyle = rgba(CREMA, .5); c.lineWidth = 2; c.setLineDash([6, 8]); c.beginPath(); c.moveTo(zz.x, zz.y); c.lineTo(ex - 122, ey); c.stroke(); c.restore();
      const nace = t > NACE ? Math.exp(-(t - NACE) * 2.2) : 0;
      if (nace > .01) luz(c, ex, ey, 260, AGUA, .55 * nace * aErr);
      contador(c, ex, ey, errorEn(t), { px: 78, ent: 1, dec: 2, color: BRASA, alfa: aErr, etiqueta: "error" });
    }
  }

  // ===== El pulso: viaja al revés, multiplicando =====
  const aPul = ventana(t, q.empiezas - .1, q.unaSola + .4, .3, .6);
  if (aPul > .01) {
    const p = pulso(m, t), pp = cam.p(p.x, p.y, 0);
    if (pp) {
      luz(c, pp.x, pp.y, 150, AGUA, .75 * aPul); luz(c, pp.x, pp.y, 40, "#E9FFFD", .9 * aPul);
    }
    // El número que lleva el pulso: cuánto mueve ese engrane al error (dientes del engrane / dientes de z).
    if (p.i >= 1) {
      const e = E[p.i], pe = cam.p(e.x, e.y, 0)!;
      const k = e.N / z.N, s = Number.isInteger(k) ? String(k) : k.toFixed(1);
      const ent = smooth(prog(t, LLEGA[p.i], LLEGA[p.i] + .2));
      // Encima del engrane (en pantalla): a su derecha quedan los que el pulso ya recorrió.
      const lx = clamp(pe.x, 170, 840), ly = clamp(pe.y - e.ra * pe.s - 40, 330, 1500);
      // Una plaquita oscura detrás: el número no queda encima del latón.
      c.save(); c.globalAlpha = aPul * ent * .88; c.fillStyle = "#0B0A09"; c.font = mono(76); const wl = c.measureText("×" + s).width + 44;
      redondo(c, lx - wl / 2, ly - 78, wl, 104, 18); c.fill(); c.strokeStyle = rgba(AGUA, .35); c.lineWidth = 2; c.stroke(); c.restore();
      etiqueta(c, lx, ly, "×" + s, aPul * ent, Math.exp(-(t - LLEGA[p.i]) * 3), 76);
    }
  }

  // ===== Bandas y frases =====
  banda(c, 1390, 1560, ventana(t, .1, q.engE + .6, .3, .4));
  frase(c, t, .15, q.yse - .4, ["La regla que entrena"], 1445, 76);
  frase(c, t, q.redes - .1, q.yse - .4, ["a las ", { s: "redes neuronales", it: true }], 1535, 76);
  frase(c, t, q.yse - .05, q.engE + .5, ["se entiende con tres engranes"], 1505, 74);
  banda(c, 290, 380, ventana(t, q.cuantas - .2, q.ultimoE + .6, .3, .3) + ventana(t, q.cadena - .3, q.otra2, .3, .3));
  frase(c, t, q.cuantas - .15, q.ultimoE + .6, ["¿cuántas da el último?"], 360, 80);
  frase(c, t, q.cadena - .2, q.otra2 - .2, ["la ", { s: "regla de la cadena", it: true }], 370, 100);
  // El muro en capas: «en capas», «una red neuronal», y el bautizo de deep learning.
  banda(c, 285, 395, ventana(t, q.capasW - .3, q.muchas - .3, .3, .3));
  frase(c, t, q.capasW - .25, q.red - .4, ["en ", { s: "capas", it: true }], 370, 96);
  frase(c, t, q.unaRed - .05, q.muchas - .4, ["una ", { s: "red neuronal", it: true }], 370, 96);
  banda(c, 270, 500, ventana(t, q.deep - .2, q.alfinal - .2, .3, .4));
  frase(c, t, q.deep - .1, q.alfinal - .45, [{ s: "deep learning", it: true }], 375, 110);
  frase(c, t, q.aprendizaje - .2, q.alfinal - .45, ["aprendizaje profundo"], 480, 68);

  banda(c, 250, 520, ventana(t, q.retro - .3, q.porDentro - .45, .4, .4));
  frase(c, t, q.retro - .15, q.hizo - .25, [{ s: "retropropagación", it: true }], 380, 112);
  frase(c, t, q.ingles - .1, q.hizo - .25, ["en inglés, ", { s: "backpropagation", it: true }], 490, 72);
  frase(c, t, q.hizo, q.casi - .45, ["Rumelhart, Hinton y Williams"], 340, 70);
  frase(c, t, q.mil - .1, q.casi - .45, [{ s: "Nature · 1986", mono: true }], 450, 80);
  frase(c, t, q.casi - .05, q.porDentro - .5, ["casi todas las"], 350, 76);
  frase(c, t, q.casi + .35, q.porDentro - .5, [{ s: "redes neuronales", it: true }], 450, 88);

  // ===== No hay magia (el único negro) =====
  if (negro > .01) {
    c.fillStyle = `rgba(0,0,0,${negro * .9})`; c.fillRect(0, 0, 1080, 1920);
    frase(c, t, q.nohay - .02, q.hay - .35, ["no hay ", { s: "magia", it: false }, "."], 960, 104);
  }

  // ===== El renglón: dz/dx = dz/dy · dy/dx, con el pulso viajando hacia atrás por los tres =====
  const aR = smooth(prog(t, q.yuna - .1, q.yuna + .4));
  if (aR > .01) {
    const tZ = q.viajando - .1, tY = q.viajando + .35, tX = (T("hacia", T("viajando").i).s + q.atrasE) / 2, tF = q.atrasE + .1;
    const lit = (tt: number) => t > tt;
    const RENGLON: Trazo[] = [
      { s: "dz/dx", color: lit(tF) ? AGUA : CREMA }, { s: " = ", it: false }, { s: "dz/dy", color: lit(tY) ? AGUA : CREMA }, { s: " · ", it: false }, { s: "dy/dx", color: lit(tX) ? AGUA : CREMA },
    ];
    const cajas = renglon(c, t, q.yuna, q.viajando - .2, RENGLON, 1370, 124, aR);
    // Debajo, cada término con su número: 6 = 2 · 3 (dientes: 60/10, 20/10, 60/20).
    if (cajas.length) {
      for (const [i, s, tt] of [[2, "2", tY], [4, "3", tX], [0, "6", tF]] as const) {
        const a = smooth(prog(t, tt, tt + .3)) * aR; if (a <= .01) continue;
        const cx = (cajas[i].x0 + cajas[i].x1) / 2;
        luz(c, cx, 1475, 90, AGUA, .25 * a * Math.exp(-(t - tt) * 1.5) + .08 * a);
        c.save(); c.globalAlpha = a; c.font = mono(72); c.fillStyle = AGUA; c.textAlign = "center"; c.fillText(s, cx, 1505); c.restore();
      }
      const aI = smooth(prog(t, tF + .1, tF + .5)) * aR;
      if (aI > .01) {
        c.save(); c.globalAlpha = aI; c.font = mono(64); c.fillStyle = rgba(CREMA, .7); c.textAlign = "center";
        c.fillText("=", (cajas[1].x0 + cajas[1].x1) / 2, 1503); c.fillText("·", (cajas[3].x0 + cajas[3].x1) / 2, 1503); c.restore();
      }
    }
    // El pulso por los tres engranes: z → y → x.
    const nodos = [z, y, x], tiempos = [tZ, tY, tX];
    if (t > tZ - .3 && t < tF + 1.2) {
      let px_ = z.x, py_ = z.y;
      for (let i = 0; i < 2; i++) if (t > tiempos[i]) { const k = ease.inOutSine(prog(t, tiempos[i], tiempos[i + 1])); px_ = lerp(nodos[i].x, nodos[i + 1].x, k); py_ = lerp(nodos[i].y, nodos[i + 1].y, k); }
      const pp = cam.p(px_, py_, 0), a = smooth(prog(t, tZ - .3, tZ)) * (1 - smooth(prog(t, tF + .4, tF + 1.2)));
      if (pp) { luz(c, pp.x, pp.y, 150, AGUA, .7 * a); luz(c, pp.x, pp.y, 40, "#E9FFFD", .9 * a); }
    }
    for (const [e, tt] of [[z, tZ], [y, tY], [x, tX]] as const) {
      if (t < tt) continue;
      const pe = cam.p(e.x, e.y, 0)!, a = Math.exp(-(t - tt) * 1.6) * .5 + .12;
      luz(c, pe.x, pe.y, e.ra * pe.s * 1.3, AGUA, a * aR);
    }
  }

  // La cabecera no se lee encima del latón: el muro se apaga arriba.
  const gt = c.createLinearGradient(0, 0, 0, 280); gt.addColorStop(0, rgba(FONDO, .8)); gt.addColorStop(.6, rgba(FONDO, .45)); gt.addColorStop(1, rgba(FONDO, 0));
  c.fillStyle = gt; c.fillRect(0, 0, 1080, 280);
  vineta(c, 1);
  const fin = 1 - smooth(prog(t, DURACION - 1.2, DURACION - .1));
  cabecera(c, t, 5, DURACION, (1 - negro) * smooth(prog(t, .2, .8)) * fin);
  if (fin < 1) { c.fillStyle = `rgba(0,0,0,${(1 - fin) * .85})`; c.fillRect(0, 0, 1080, 1920); }
}

export const Pieza: React.FC = () => <Lienzo dibuja={dibuja} preparar={prepara} fondo={FONDO} />;
