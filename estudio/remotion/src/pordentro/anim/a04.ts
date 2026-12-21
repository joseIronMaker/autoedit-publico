// Clase 4 · Workflow o agente: ¿quién decide el camino?
// Sofía pide por WhatsApp un pastel y pregunta cuánto deja de anticipo. Primero, el WORKFLOW: una banda transportadora con
// cuatro estaciones atornilladas en un orden que escribió el programador. La comanda baja por la banda y para en cada una:
//   1 LEE (la máquina de escribir, el modelo, saca producto, tamaño y día) · 2 DISPONIBILIDAD (código: la agenda del
//   horno) · 3 ANTICIPO (código: la caja registradora saca el 50%) · 4 REDACTA (otra vez el modelo).
// No hay desvíos: los rieles no dejan ir a otro lado; el contador marca 2 llamadas al modelo. Luego, el AGENTE: un
// REPARTIDOR (una aguja sobre la máquina) que en cada vuelta duda y elige a qué estación mandar la comanda, cuántas veces
// quiera; el contador sube con cada decisión. Al final la respuesta de la banda llega al teléfono.
//
// TRAMOS (entre uno y otro el video enseña la terminal; todo sale de t y de g.m, así que retoma solo):
//   1 · [0, disp + 1.6]                 el WhatsApp, la comanda cae en la banda, estaciones 1 (lee) y 2 (disponibilidad).
//   2 · [mueve3 - .4, sale_banda + 1.6] estaciones 3 (anticipo) y 4 (redacta); la comanda llega a la salida.
//   3 · [reparte - .3, fin]             el repartidor decide vuelta por vuelta; la respuesta llega al teléfono.
//
// MARCAS (g.m): msg cae mueve1 lee mueve2 disp mueve3 anticipo mueve4 redacta sale_banda reparte gira1 gira2 gira3 sale fin.
//   cae = la comanda vuela del teléfono a la banda (1.1 s). mueveN = la banda corre hasta la estación N (1.2 s).
//   lee/redacta = la máquina de esa estación teclea. disp = cae el sello de la agenda (toca a los 0.35 s).
//   anticipo = la caja calcula (0.9 s), suena y sella. sale_banda = la comanda baja a la bandeja de salida.
//   reparte = la cámara va al repartidor. giraN = la aguja duda y elige (1.2 s); si eligió una herramienta, la comanda va
//   y vuelve (de giraN+1.2 a giraN+3). La aguja hace una vuelta por cada elemento de txt.rutas, más la de «contestar».
//   Si una vuelta pidió DOS herramientas a la vez (txt.rutas = [["catalogo", "disponibilidad"], ...]), la aguja se abre en
//   dos y salen dos comandas al mismo tiempo; txt.pide trae lo que pidió cada una (se lee junto a su estación).
//   Opcionales: miga (la cámara se abre y aparece la banda), puntos (la clienta ve «escribiendo…»), banda2 (la cámara
//   vuelve a la banda y otra comanda la recorre: «siempre los mismos pasos»), rep2 (la cámara vuelve al repartidor),
//   gira4/gira5 (más vueltas). g.cps_resp = letras por segundo de la respuesta (26 si no viene).
//   txt.herramientas = las del agente (las estaciones del repartidor, más «contestar»); txt.agenda y txt.cat, del catálogo.
//
// SONIDOS (para P.grafico(..., sonidos={...})):
//   maquina:  [[lee, lee + dur(campos)], [redacta, redacta + len(respuesta)/26], [giraN, giraN + .9] por cada vuelta]
//             con dur(campos) = Σ (len("campo: valor")/26 + .25)
//   vuelos:   [cae, mueve1, mueve2, mueve3, mueve4, sale_banda, reparte, giraN + 1.2 y giraN + 2.1 por cada ruta, sale]
//   sellos:   [disp + .35, anticipo + 1.05]
//   fichas:   [anticipo + .1]  (la caja registradora: rodillos y timbre)
//   tarjetas: [giraN + 1.15 por cada vuelta]  (la aguja se asienta)
//   burbujas: [msg, sale + 1.3]
//
// TEXTOS (g.txt) que llena la corrida grabada; los de TXT0 son DE PRUEBA, cifras incluidas.
import { clamp, ease, lerp, prog, smooth } from "../../kit";
import {
  aparece, bez, bordes, COL, comanda, Ctx, dibujaAgenda, dibujaCatalogo, escritoHasta, estacion, fm, fs, Linea, maquina, mostrador, Msg, pista, rr, sombra, telefono, vaiven,
} from "./mostrador";

export const DUR0 = 44;
const M0 = {
  msg: 0, cae: 3.6, mueve1: 5.1, lee: 6.6, mueve2: 10.4, disp: 11.8, mueve3: 13.8, anticipo: 15.2, mueve4: 17.6, redacta: 19,
  sale_banda: 24.2, reparte: 26.4, gira1: 28, gira2: 31.4, gira3: 34.8, sale: 38.2, fin: 43.5,
};
const TXT0 = {                                                    // DE PRUEBA: la corrida real los reemplaza
  pregunta: "Soy Sofía. Quiero un chocolate para 20 personas el viernes. ¿Cuánto dejo de anticipo?",
  campos: [["producto", "chocolate"], ["tamano", "mediano"], ["dia", "viernes"]],
  sello_disp: "viernes: quedan 3", resalta_dia: 1,
  precio: "$720", anticipo: "$360", sello_ant: "anticipo: $360",
  respuesta: "Hola, Sofía. El chocolate para 20 cuesta $720 y el viernes sí hay lugar. El anticipo es de $360.",
  rutas: [["catalogo", "disponibilidad"], ["catalogo"]] as (string | string[])[],   // lo que pidió cada vuelta (sin «contestar»)
  pide: [["{'producto': 'chocolate'}", "{'dia': 'viernes'}"], ["{}"]],
  herramientas: ["catalogo", "disponibilidad"],
  agenda: [["jueves", 2, 6], ["viernes", 4, 6], ["sábado", 6, 6]] as [string, number, number][],
  cat: [["tres leches", "$380 · $690"], ["chocolate", "$420 · $720"], ["zanahoria", "$450 · $780"], ["pay de queso", "$350"]] as [string, string][],
  hora: "12:10", hora2: "12:11",
};

// ------------------------------------------------------------------ la banda (mundo; la cámara la recorre hacia abajo)
const BX = 540, BW = 360, BY0 = 430, BY1 = 2520;
const S = [{ x: 226, y: 820, lado: -1 }, { x: 856, y: 1290, lado: 1 }, { x: 226, y: 1760, lado: -1 }, { x: 856, y: 2230, lado: 1 }];
const PARADA = [600, ...S.map((s) => s.y + 70), 2470];           // dónde queda el último renglón de la comanda
const CS = .9, CW = 400;                                          // la comanda sobre la banda
const VERDE = "#2c6b55", AZUL = "#2c3e63";
// el repartidor (a la derecha del mundo)
const HUB: [number, number] = [1840, 1095], MAQ_R: [number, number] = [1840, 1440];
/** Las estaciones del repartidor: las herramientas del agente y «contestar», repartidas en abanico. */
const opciones = (herr: string[]) => { const ns = [...herr, "contestar"], A = ns.length > 3 ? 62 : 52; return ns.map((n, i) => ({ n, a: ns.length > 1 ? -A + 2 * A * i / (ns.length - 1) : 0 })); };
const posOpc = (a: number): [number, number] => [HUB[0] + 470 * Math.sin(a * Math.PI / 180), HUB[1] - 470 * Math.cos(a * Math.PI / 180)];

function banda(c: Ctx, t: number, corre: number, alfa: number) {
  if (alfa <= .003) return;
  c.save(); c.globalAlpha *= alfa;
  sombra(c, BX - BW / 2 - 30, BY0, BW + 60, BY1 - BY0, 20, .5, 0, 20, 6, 5);
  // rieles laterales
  for (const sx of [-1, 1]) {
    const x0 = BX + sx * (BW / 2 + 14);
    const g = c.createLinearGradient(x0 - 16, 0, x0 + 16, 0); g.addColorStop(0, "#2b2e35"); g.addColorStop(.5, "#626773"); g.addColorStop(1, "#2b2e35");
    c.fillStyle = g; rr(c, x0 - 16, BY0 - 30, 32, BY1 - BY0 + 60, 12); c.fill();
    c.fillStyle = "#1a1b20"; for (let y = BY0; y < BY1; y += 90) { c.beginPath(); c.arc(x0, y, 5, 0, 6.2832); c.fill(); }
  }
  // la banda de hule, con costillas que corren con la comanda
  c.fillStyle = "#16171b"; c.fillRect(BX - BW / 2, BY0 - 20, BW, BY1 - BY0 + 40);
  c.save(); c.beginPath(); c.rect(BX - BW / 2, BY0 - 20, BW, BY1 - BY0 + 40); c.clip();
  const off = corre % 36;
  for (let y = BY0 - 40 + off; y < BY1 + 40; y += 36) { c.fillStyle = "rgba(255,255,255,0.045)"; c.fillRect(BX - BW / 2, y, BW, 5); c.fillStyle = "rgba(0,0,0,0.35)"; c.fillRect(BX - BW / 2, y + 5, BW, 3); }
  const lu = c.createLinearGradient(BX - BW / 2, 0, BX + BW / 2, 0); lu.addColorStop(0, "rgba(0,0,0,0.4)"); lu.addColorStop(.5, "rgba(255,230,200,0.05)"); lu.addColorStop(1, "rgba(0,0,0,0.4)");
  c.fillStyle = lu; c.fillRect(BX - BW / 2, BY0 - 20, BW, BY1 - BY0 + 40);
  c.restore();
  // rodillos en los extremos
  for (const y of [BY0 - 26, BY1 + 26]) { const g = c.createLinearGradient(0, y - 18, 0, y + 18); g.addColorStop(0, "#1b1c21"); g.addColorStop(.5, "#5d626d"); g.addColorStop(1, "#1b1c21"); c.fillStyle = g; rr(c, BX - BW / 2 - 34, y - 18, BW + 68, 36, 18); c.fill(); }
  // flechas pintadas en los rieles: el sentido no se negocia
  c.fillStyle = "rgba(224,98,63,0.55)";
  for (let y = BY0 + 140; y < BY1 - 60; y += 230) for (const sx of [-1, 1]) {
    const x0 = BX + sx * (BW / 2 + 14); c.beginPath(); c.moveTo(x0 - 9, y - 8); c.lineTo(x0 + 9, y - 8); c.lineTo(x0, y + 8); c.closePath(); c.fill();
  }
  c.restore();
}
/** La placa de un paso: número, nombre y quién lo hace (modelo o código). */
function placaPaso(c: Ctx, x: number, y: number, n: number, nombre: string, quien: "MODELO" | "CÓDIGO", alfa: number, on: number) {
  if (alfa <= .003) return;
  c.save(); c.globalAlpha *= alfa; c.font = fs(32, true); const w = Math.max(c.measureText(nombre).width, 120) + 92;
  sombra(c, x - w / 2, y - 34, w, 96, 12, .35, 0, 10, 4, 3);
  c.fillStyle = "#1c1e24"; rr(c, x - w / 2, y - 34, w, 96, 12); c.fill();
  c.strokeStyle = `rgba(224,98,63,${.3 + .7 * on})`; c.lineWidth = 2.5; rr(c, x - w / 2, y - 34, w, 96, 12); c.stroke();
  c.fillStyle = COL.ACENTO; c.beginPath(); c.arc(x - w / 2 + 36, y + 2, 22, 0, 6.2832); c.fill();
  c.fillStyle = COL.LUZ; c.font = fm(26, true); c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(String(n), x - w / 2 + 36, y + 3);
  c.textAlign = "left"; c.font = fs(32, true); c.fillText(nombre, x - w / 2 + 70, y + 2);
  c.font = fm(17, true); c.fillStyle = quien === "MODELO" ? "#e9b386" : "#7fb79f"; c.fillText(quien, x - w / 2 + 72, y + 40);
  c.restore();
}
/** La caja registradora: rodillos que giran hasta el anticipo, timbre y cajón. */
function registradora(c: Ctx, x: number, y: number, s: number, t: number, t0: number, arriba: string, total: string, alfa: number) {
  if (alfa <= .003) return;
  c.save(); c.globalAlpha *= alfa; c.translate(x, y); c.scale(s, s);
  const sale = t > t0 + .9 ? 18 * Math.min(1, ease.outBack(prog(t, t0 + .9, t0 + 1.2))) * (1 - smooth(prog(t, t0 + 2.6, t0 + 3.2))) : 0;
  sombra(c, -150, -120, 300, 270, 20, .5, 0, 20, 6, 5);
  c.fillStyle = "#2a2018"; rr(c, -156, 112 + sale, 312, 44, 8); c.fill(); c.fillStyle = "#c8b48a"; rr(c, -20, 126 + sale, 40, 12, 5); c.fill();
  const g = c.createLinearGradient(0, -40, 0, 120); g.addColorStop(0, "#5a6b62"); g.addColorStop(1, "#2a332e");
  c.fillStyle = g; c.beginPath(); c.moveTo(-120, -40); c.lineTo(120, -40); c.lineTo(150, 118); c.lineTo(-150, 118); c.closePath(); c.fill();
  c.strokeStyle = "#c8b48a"; c.lineWidth = 3; c.stroke();
  // teclas
  for (let f = 0; f < 3; f++) for (let i = 0; i < 6; i++) {
    const kx = -95 + i * 38 + f * 4 - f * 0, ky = -8 + f * 38;
    const baja = t > t0 && t < t0 + .9 && (i * 3 + f * 5 + Math.floor(t * 14)) % 11 === 0 ? 3 : 0;
    c.fillStyle = "#0e0f12"; c.beginPath(); c.arc(kx, ky + 3, 13, 0, 6.2832); c.fill();
    c.fillStyle = "#e8e0cc"; c.beginPath(); c.arc(kx, ky + baja, 12, 0, 6.2832); c.fill();
  }
  // la ventanilla
  c.fillStyle = "#c8b48a"; rr(c, -128, -142, 256, 108, 12); c.fill();
  c.fillStyle = "#0b0c0e"; rr(c, -116, -132, 232, 88, 8); c.fill();
  const corre = t > t0 && t < t0 + .9, listo = t >= t0 + .9;
  c.textAlign = "center"; c.textBaseline = "middle";
  c.fillStyle = "rgba(255,190,110,0.8)"; c.font = fm(20, true); c.fillText(t > t0 ? arriba : "", 0, -112);
  let txt = listo ? total : corre ? total.replace(/\d/g, (d, k) => String((Math.floor(t * 19) + k * 3) % 10)) : "$0";
  if (!listo && !corre) txt = "$0";
  c.fillStyle = listo ? "#ffc27a" : "rgba(255,190,110,0.85)"; c.font = fm(46, true); c.fillText(txt, 0, -72);
  // timbre
  if (t > t0 + .9 && t < t0 + 1.6) { const k = 1 - prog(t, t0 + .9, t0 + 1.6); c.strokeStyle = `rgba(255,200,120,${k})`; c.lineWidth = 3; for (let r = 0; r < 2; r++) { c.beginPath(); c.arc(130, -130, 22 + r * 14 + 30 * (1 - k), -1.2, .2); c.stroke(); } }
  c.restore();
}
function burbuja(c: Ctx) {                                         // la estación «contestar»: un globo de chat genérico
  c.fillStyle = "#1f4a40"; rr(c, -120, -78, 240, 120, 30); c.fill();
  c.beginPath(); c.moveTo(70, 40); c.lineTo(110, 78); c.lineTo(30, 40); c.closePath(); c.fill();
  c.fillStyle = "rgba(237,234,227,0.85)"; for (let i = 0; i < 3; i++) { rr(c, -86, -50 + i * 30, [170, 140, 90][i], 12, 6); c.fill(); }
}

type Pose = { x: number; y: number; s: number; rot: number; a: number };
const vuela = (a: Pose, b: Pose, u: number, alto = -140): Pose => {
  const k = ease.inOutCubic(clamp(u));
  const [x, y] = bez([[a.x, a.y], [a.x, a.y + alto], [b.x, b.y + alto], [b.x, b.y]], k);
  return { x, y, s: lerp(a.s, b.s, k), rot: lerp(a.rot, b.rot, k) + .1 * Math.sin(k * Math.PI), a: lerp(a.a, b.a, k) };
};

/** Contador mecánico de llamadas al modelo (rodillo de números). */
function contador(c: Ctx, x: number, y: number, n: number, t: number, tCambio: number, alfa: number, rotulo = "llamadas al modelo") {
  if (alfa <= .003) return;
  c.save(); c.globalAlpha *= alfa;
  c.fillStyle = "rgba(10,11,14,0.86)"; rr(c, x - 10, y - 50, 360, 74, 14); c.fill();
  c.fillStyle = "#0b0c0e"; rr(c, x + 6, y - 40, 56, 56, 8); c.fill();
  const k = smooth(prog(t, tCambio, tCambio + .35));
  c.save(); c.beginPath(); c.rect(x + 6, y - 40, 56, 56); c.clip();
  c.fillStyle = "#ffc27a"; c.font = fm(40, true); c.textAlign = "center"; c.textBaseline = "middle";
  c.fillText(String(Math.max(0, n - 1)), x + 34, y - 12 - 56 * k); c.fillText(String(n), x + 34, y - 12 + 56 * (1 - k));
  c.restore();
  c.fillStyle = COL.LUZ; c.font = fs(30, true); c.textAlign = "left"; c.textBaseline = "middle"; c.fillText(n === 1 ? rotulo.replace("llamadas", "llamada") : rotulo, x + 76, y - 12);
  c.restore();
}

export function a04(c: Ctx, t: number, g: any) {
  const m: Record<string, number> = { ...M0, ...(g.m ?? {}) }, X = { ...TXT0, ...(g.txt ?? {}) };
  const campos: [string, string][] = X.campos;
  const CPS_R: number = g.cps_resp ?? 26;
  const miga = m.miga ?? m.cae - 1.4, puntos = m.puntos ?? Math.min(2.3, Math.max(.6, miga - .5));   // opcionales
  // ---- la comanda de la banda
  const tCampo: number[] = []; { let tt = m.lee; for (const [n, v] of campos) { tCampo.push(tt); tt += (n.length + 2 + v.length) / 26 + .25; } }
  const finLee = tCampo.length ? tCampo[tCampo.length - 1] + (campos[campos.length - 1][0].length + 2 + campos[campos.length - 1][1].length) / 26 : m.lee;
  const L: Linea[] = [
    { txt: X.pregunta, t: 0, tipo: "fija", color: COL.TINTA },
    ...campos.map(([n, v], i) => ({ txt: `${n}: ${v}`, t: tCampo[i], color: AZUL })),
    { txt: X.sello_disp, t: m.disp + .35, tipo: "sello", color: VERDE },
    { txt: X.sello_ant, t: m.anticipo + 1.05, tipo: "sello", color: VERDE },
    { txt: X.respuesta, t: m.redacta, color: COL.TINTA, cps: CPS_R },
  ];
  const escrito = escritoHasta(c, t, L, CW);
  const marcas = [m.cae + 1.1, m.mueve1, m.mueve2, m.mueve3, m.mueve4, m.sale_banda];
  let ancla = PARADA[0];
  for (let i = 1; i < marcas.length; i++) ancla = lerp(ancla, PARADA[i], ease.inOutCubic(prog(t, marcas[i], marcas[i] + 1.2)));
  const enBanda: Pose = { x: BX, y: ancla, s: CS, rot: .012 * Math.sin(ancla / 300), a: 1 };
  const tel: Pose = { x: 540, y: 700, s: .3, rot: -.05, a: 0 };
  const pc = t < m.cae ? tel : t < m.cae + 1.1 ? vuela(tel, { ...enBanda, y: PARADA[0] }, prog(t, m.cae, m.cae + 1.1), -100) : enBanda;
  const corre = ancla - PARADA[0];

  // ---- cámara: baja por la banda; luego cruza al repartidor
  const ST = (i: number, z = 1.28) => [S[i].lado < 0 ? 405 : 675, S[i].y - 20, z];
  type K = [number, number, number, number, number];
  const CAM: K[] = [                                                            // t, duración, z, x, y
    [0, 0, 1.62, 540, 600], [.12, Math.min(2.7, Math.max(.6, miga - .3)), 1.1, 540, 790],
    ...(miga > 4.5 ? [[2.9, miga - 2.9, 1.2, 610, 790]] as K[] : []),
    [miga, Math.min(2, Math.max(.4, m.cae - miga)), 1, 540, 900],
    ...(m.cae - miga > 3 ? [[miga + 2, m.cae - miga - 2, 1.06, 545, 960]] as K[] : []),
    [m.cae, 1.2, 1.12, 540, 700],
    [m.mueve1, 1.3, ST(0)[2], ST(0)[0], ST(0)[1]],
    [m.mueve2, 1.3, ST(1)[2], ST(1)[0], ST(1)[1]],
    [m.mueve3, 1.3, ST(2)[2], ST(2)[0], ST(2)[1]],
    [m.mueve4, 1.3, ST(3)[2], ST(3)[0], ST(3)[1]],
    [m.sale_banda, 1.3, .86, 540, 2050],
    [m.reparte, 1.6, .93, HUB[0], 960],
    ...(m.banda2 !== undefined ? [[m.banda2, 1.4, .52, 560, 1480], [m.banda2 + 1.4, 3.6, .58, 560, 1500]] as K[] : []),
    ...(m.rep2 !== undefined ? [[m.rep2, 1.4, .93, HUB[0], 960]] as K[] : []),
    [m.sale, 1.2, 1.02, HUB[0], 1030],
  ];
  let z = 1, cx = 540, cy = 870;
  for (const [t0, d, zz, xx, yy] of CAM) { const k = d ? smooth(prog(t, t0, t0 + d)) : t >= t0 ? 1 : 0; z = lerp(z, zz, k); cx = lerp(cx, xx, k); cy = lerp(cy, yy, k); }
  // en marcha, la cámara se aleja un poco para ver venir la siguiente estación
  for (const mm of [m.mueve1, m.mueve2, m.mueve3, m.mueve4]) z *= 1 - .14 * Math.sin(Math.PI * prog(t, mm, mm + 1.3));
  z *= 1 + .012 * vaiven(t, 7.3); cx += 8 * vaiven(t, 9.1, 1); cy += 10 * vaiven(t, 11.3, 2);

  c.save();
  c.beginPath(); c.rect(0, 290, 1080, 1172); c.clip();
  mostrador(c, t, 1, 540, 900);
  c.setTransform(z, 0, 0, z, 540 - cx * z, 876 - cy * z);
  const apaga = 1 - smooth(prog(t, m.sale + .2, m.sale + 1));
  const aB = aparece(t, Math.min(m.cae - .2, miga + .5), .6);
  // al cierre, otra comanda (en blanco) recorre la banda: siempre las mismas cuatro estaciones, en el mismo orden
  const fant = m.banda2 !== undefined ? prog(t, m.banda2 + 1.2, m.banda2 + 5.0) : 0, yF = lerp(PARADA[0], PARADA[5], fant);

  // ---- la banda y sus estaciones
  banda(c, t, corre + (fant > 0 ? yF - PARADA[0] : 0), aB);
  const pasa = (i: number) => (fant > 0 && fant < 1 && Math.abs(yF - PARADA[i + 1]) < 160 ? 1 : 0);
  const aqui = (i: number) => (t > [m.mueve1, m.mueve2, m.mueve3, m.mueve4][i] + 1.1 && t < [m.mueve2, m.mueve3, m.mueve4, m.sale_banda][i] + .2 ? 1 : 0) || pasa(i);
  // 1 · lee (modelo)
  maquina(c, S[0].x, S[0].y + 10, .46, t, { golpes: [[m.lee, finLee]], alfa: aB, rotulo: "MODELO" });
  placaPaso(c, S[0].x, S[0].y - 170, 1, "lee el pedido", "MODELO", aB, aqui(0));
  // 2 · disponibilidad (código)
  estacion(c, S[1].x, S[1].y - 20, .7, t, "disponibilidad", dibujaAgenda(X.agenda, aqui(1) ? X.resalta_dia : -1), { alfa: aB, activa: aqui(1) });
  placaPaso(c, S[1].x, S[1].y - 210, 2, "checa el horno", "CÓDIGO", aB, aqui(1));
  // 3 · anticipo (código)
  registradora(c, S[2].x, S[2].y + 10, .78, t, m.anticipo, `${X.precio} × 50%`, X.anticipo, aB);
  placaPaso(c, S[2].x, S[2].y - 190, 3, "calcula el anticipo", "CÓDIGO", aB, aqui(2));
  // 4 · redacta (modelo)
  maquina(c, S[3].x, S[3].y + 10, .46, t, { golpes: [[m.redacta, m.redacta + X.respuesta.length / CPS_R]], alfa: aB, rotulo: "MODELO" });
  placaPaso(c, S[3].x, S[3].y - 170, 4, "redacta", "MODELO", aB, aqui(3));
  // bandeja de salida
  c.save(); c.globalAlpha = aB; c.fillStyle = "#2a2d35"; rr(c, BX - 230, BY1 + 50, 460, 70, 14); c.fill(); c.fillStyle = "#1a1c21"; rr(c, BX - 210, BY1 + 62, 420, 46, 10); c.fill(); c.restore();

  // ---- la comanda sobre la banda (crece hacia arriba: lo último escrito queda junto a la estación)
  const H = Math.max(420, escrito + 70);
  comanda(c, pc.x - CW * pc.s / 2, pc.y - (escrito + 40) * pc.s, pc.rot, pc.s, t, L, { w: CW, h: H, alfa: pc.a * (1 - smooth(prog(t, m.reparte + .6, m.reparte + 1.4))), num: "Nº 0430" });
  // tinta que va de la máquina a la comanda mientras teclea
  const tinta = (i: number, t0: number, t1: number) => pista(c, [[S[i].x + S[i].lado * -100, S[i].y - 80], [S[i].x + S[i].lado * -60, S[i].y - 160], [BX + S[i].lado * 120, ancla - 120], [BX + S[i].lado * 150, ancla - 30]], t, .8 * smooth(prog(t, t0 - .2, t0 + .1)) * (1 - smooth(prog(t, t1, t1 + .3))));
  tinta(0, m.lee, finLee); tinta(3, m.redacta, m.redacta + X.respuesta.length / CPS_R);
  if (fant > 0 && fant < 1) comanda(c, BX - CW * .7 / 2, yF - 300 * .7, .012 * Math.sin(yF / 300), .7, t, [], { w: CW, h: 420, alfa: aparece(t, m.banda2 + 1.2, .3) * (1 - smooth(prog(fant, .9, 1))), num: "Nº 0432" });
  // los sellos de las estaciones de código: un brazo baja sobre la comanda
  const brazo = (i: number, tc: number, color: string) => {
    const u = t - (tc - .35); if (u < 0 || u > .9) return;
    const k = u < .35 ? ease.inOutCubic(u / .35) : u < .45 ? 1 : 1 - ease.inOutCubic((u - .45) / .45);
    const x0 = S[i].x + S[i].lado * -60, y0 = S[i].y + 40, x1 = BX + S[i].lado * 40, y1 = ancla + 10;
    c.save(); c.strokeStyle = "#5d626d"; c.lineWidth = 12; c.lineCap = "round"; c.beginPath(); c.moveTo(x0, y0); c.lineTo(lerp(x0, x1, k), lerp(y0, y1, k)); c.stroke();
    c.fillStyle = color; rr(c, lerp(x0, x1, k) - 34, lerp(y0, y1, k) - 22, 68, 44, 8); c.fill(); c.restore();
  };
  brazo(1, m.disp + .35, VERDE); brazo(2, m.anticipo + 1.05, VERDE);

  // ---- el repartidor: una aguja sobre la máquina que elige, vuelta por vuelta (si pidió dos a la vez, la aguja se abre en dos)
  const aR = smooth(prog(t, m.reparte, m.reparte + 1)) * apaga;
  const OPC = opciones(X.herramientas);
  const vueltas: string[][] = [...(X.rutas as (string | string[])[]).map((r) => (Array.isArray(r) ? r : [r])), ["contestar"]];
  const giras = [m.gira1, m.gira2, m.gira3, m.gira4 ?? m.gira3 + 3.4, m.gira5 ?? m.gira3 + 6.8].slice(0, vueltas.length);
  const elige = vueltas.map((v) => v.map((n) => Math.max(0, OPC.findIndex((o) => o.n === n))));
  const angs = [0, 0]; let activas: number[] = [], vAct = -1;
  giras.forEach((g0, i) => {
    if (t < g0) return;
    const u = prog(t, g0, g0 + 1.2), duda = u > 0 && u < 1 ? 38 * Math.sin(u * Math.PI * 3) * (1 - u) : 0;
    for (let j = 0; j < 2; j++) {
      const prev = i ? OPC[elige[i - 1][Math.min(j, elige[i - 1].length - 1)]].a : 0, dest = OPC[elige[i][Math.min(j, elige[i].length - 1)]].a;
      angs[j] = lerp(prev, dest, ease.inOutCubic(u)) + duda * (j && elige[i].length > 1 ? -.7 : 1);
    }
    if (u >= 1) { activas = elige[i]; vAct = i; }
  });
  const pideDe = (op: number) => { const k = activas.indexOf(op); return k < 0 || vAct < 0 ? "" : ((X.pide?.[vAct]?.[k] as string) ?? ""); };
  if (aR > .003) {
    c.save(); c.globalAlpha = aR;
    OPC.forEach((o, i) => {
      const [sx, sy] = posOpc(o.a), on = activas.includes(i) ? 1 : 0, pide = on ? pideDe(i) : "";
      const prod = /'producto': '([^']+)'/.exec(pide)?.[1], todo = on && pide === "{}";
      const obj = o.n === "anticipo" ? (cc: Ctx) => { cc.save(); cc.scale(.62, .62); registradora(cc, 0, 30, 1, t, -99, "", X.anticipo, 1); cc.restore(); }
        : o.n === "disponibilidad" ? dibujaAgenda(X.agenda, on ? X.resalta_dia : -1)
          : o.n === "catalogo" ? (cc: Ctx) => {
            dibujaCatalogo(X.cat, prod ? (X.cat as [string, string][]).findIndex((r) => r[0] === prod) : -1)(cc);
            if (todo) { cc.strokeStyle = COL.ACENTO; cc.lineWidth = 5; rr(cc, -156, -100, 312, 192, 9); cc.stroke(); }
          } : burbuja;
      estacion(c, sx, sy, .64, t, "", obj, { activa: on });
      c.fillStyle = on ? COL.ACENTO : COL.LUZ; c.font = fs(34, true); c.textAlign = "center"; c.textBaseline = "alphabetic"; c.fillText(o.n, sx, sy + 82);
      // lo que pidió, legible: {'producto': 'chocolate'} → «producto: chocolate»; {} → «vacío: todos» (así lo dice su docstring)
      const leible = pide === "{}" ? "vacío: todos" : pide.replace(/[{}']/g, "");
      if (pide) { c.font = fm(24, true); c.fillStyle = "#e9b386"; c.fillText(leible, sx, sy - 114); }   // encima: abajo la tapa la comanda
    });
    // la carátula y la aguja (una, o dos si la vuelta pidió dos cosas a la vez)
    c.fillStyle = "#2a2d35"; c.beginPath(); c.arc(HUB[0], HUB[1], 220, Math.PI, 2 * Math.PI); c.closePath(); c.fill();
    c.strokeStyle = "#c8b48a"; c.lineWidth = 4; c.beginPath(); c.arc(HUB[0], HUB[1], 220, Math.PI, 2 * Math.PI); c.stroke();
    for (const o of OPC) { const a = o.a * Math.PI / 180; c.lineWidth = 5; c.beginPath(); c.moveTo(HUB[0] + 190 * Math.sin(a), HUB[1] - 190 * Math.cos(a)); c.lineTo(HUB[0] + 218 * Math.sin(a), HUB[1] - 218 * Math.cos(a)); c.stroke(); }
    const aguja = (ang: number, alfa: number) => {
      if (alfa <= .003) return;
      const a = ang * Math.PI / 180, nx = Math.sin(a), ny = -Math.cos(a);
      c.save(); c.globalAlpha *= alfa; c.fillStyle = COL.ACENTO;
      c.beginPath(); c.moveTo(HUB[0] + nx * 250, HUB[1] + ny * 250); c.lineTo(HUB[0] - ny * 14, HUB[1] + nx * 14); c.lineTo(HUB[0] - nx * 40, HUB[1] - ny * 40); c.lineTo(HUB[0] + ny * 14, HUB[1] - nx * 14); c.closePath(); c.fill();
      c.restore();
    };
    aguja(angs[1], clamp(Math.abs(angs[1] - angs[0]) / 6)); aguja(angs[0], 1);
    c.fillStyle = "#c8b48a"; c.beginPath(); c.arc(HUB[0], HUB[1], 24, 0, 6.2832); c.fill();
    c.restore();
    // la máquina que mueve la aguja
    maquina(c, MAQ_R[0], MAQ_R[1], .86, t, { golpes: giras.map((g0) => [g0, g0 + .9] as [number, number]), alfa: aR });
    // la comanda del repartidor: va y vuelve a cada estación elegida (dos copias si pidió dos cosas a la vez)
    const base: Pose = { x: MAQ_R[0], y: MAQ_R[1] - 210, s: .42, rot: 0, a: 1 };
    let poses: Pose[] = [base];
    giras.forEach((g0, i) => {
      if (t <= g0 + 1.2) return;
      const ps: Pose[] = [];
      elige[i].forEach((op, k) => {
        const [sx, sy] = posOpc(OPC[op].a), dest: Pose = { x: sx, y: sy + 150, s: .34, rot: k ? -.1 : .1, a: 1 };
        if (OPC[op].n === "contestar") ps.push(vuela(base, { ...dest, a: 0 }, prog(t, g0 + 1.2, g0 + 2.2)));
        else if (t < g0 + 3.1) ps.push(t < g0 + 2.1 ? vuela(base, dest, prog(t, g0 + 1.2, g0 + 2.1)) : vuela(dest, base, prog(t, g0 + 2.1, g0 + 3)));
      });
      poses = ps.length ? ps : [base];
    });
    for (const pr of poses) comanda(c, pr.x - 200 * pr.s, pr.y - 260 * pr.s, pr.rot, pr.s, t, [{ txt: X.pregunta, t: 0, tipo: "fija", color: COL.TINTA }], { w: 400, h: 520, alfa: pr.a * aR, num: "Nº 0431" });
  }

  // ---- el teléfono (en pantalla: abre el video y lo cierra)
  c.setTransform(1, 0, 0, 1, 0, 0);
  // Mientras tanto, la clienta ve «escribiendo…»; al llegar el mensaje, el teléfono vibra dos veces sobre el mostrador.
  const llega = m.sale + 1.3;
  const msgs: Msg[] = [{ de: "cliente", txt: X.pregunta, t: m.msg - .25, hora: X.hora },
                       { de: "negocio", txt: X.respuesta, t: llega, escribe: clamp(llega - puntos, .9, 1e4), hora: X.hora2 }];
  const fueraTel = smooth(prog(t, m.cae, m.cae + 1)) * (1 - smooth(prog(t, m.sale, m.sale + 1)));
  const bzz = (t0: number) => (t > t0 && t < t0 + .5 ? Math.sin((t - t0) * 70) * .022 * (1 - (t - t0) / .5) : 0);
  const vib = bzz(m.msg) + bzz(m.msg + .75);
  // antes de que la comanda caiga, el teléfono vive en el mundo (la cámara del arranque lo acerca y lo aleja); después, en pantalla
  const enMundo = 1 - smooth(prog(t, m.cae, m.cae + .6));
  const tx = lerp(540, (540 - cx) * z + 540, enMundo), ty = lerp(lerp(870, 300, fueraTel), (870 - cy) * z + 876, enMundo);
  telefono(c, tx + 900 * vib, ty, lerp(lerp(1, .45, fueraTel), z, enMundo), t, msgs, { alfa: 1 - fueraTel, rot: vib });

  // ---- letreros
  const nLlam = (t > m.redacta ? 1 : 0) + (t > m.lee ? 1 : 0);
  const enBandaVis = 1 - smooth(prog(t, m.reparte, m.reparte + .5));
  contador(c, 40, 1408, nLlam, t, t > m.redacta ? m.redacta : m.lee, aparece(t, m.lee - .2) * enBandaVis * (t < m.lee ? 0 : 1), "llamadas al modelo");
  const nR = giras.filter((g0) => t > g0).length, ultimo = giras.filter((g0) => t > g0).pop() ?? 0;
  const enBanda2 = m.banda2 !== undefined ? smooth(prog(t, m.banda2, m.banda2 + .5)) * (1 - smooth(prog(t, m.rep2 ?? 1e9, (m.rep2 ?? 1e9) + .5))) : 0;
  contador(c, 40, 1408, nR, t, ultimo, aparece(t, m.gira1 - .1) * apaga * (1 - enBanda2) * (t < m.gira1 ? 0 : 1), "llamadas al modelo");
  const nota = (txt: string, t0: number, t1: number, y = 1400) => {
    if (t <= t0 || t >= t1) return;
    const k = aparece(t, t0, .3) * (1 - smooth(prog(t, t1 - .3, t1)));
    c.save(); c.globalAlpha = k; c.font = fs(40, true); const w = c.measureText(txt).width;
    c.fillStyle = "rgba(10,11,14,0.86)"; rr(c, 1030 - w - 28, y - 48 + (1 - k) * 10, w + 44, 66, 14); c.fill();
    c.fillStyle = COL.LUZ; c.textAlign = "right"; c.fillText(txt, 1026, y + (1 - k) * 10); c.restore();
  };
  nota("workflow: los pasos los escribe el código", m.cae + 1.3, m.mueve1 + 1.3, 1330);
  nota("siempre los mismos, en el mismo orden", m.sale_banda + .4, m.reparte + .4, 1330);
  nota("agente: el modelo elige cada vuelta", m.reparte + 1.2, Math.min(m.sale, m.banda2 ?? m.sale), 400);
  if (m.banda2 !== undefined) nota("pasos conocidos: workflow", m.banda2 + 1.2, m.rep2 ?? m.sale, 1330);
  if (m.rep2 !== undefined) nota("pasos que nadie sabe: agente", m.rep2 + .4, m.sale, 400);
  bordes(c);
  c.restore();
}
