// Clase 12 · Trazas. Un agente tardó once segundos en contestar un WhatsApp, y no se sabe en qué. En el mostrador hay una
// CÁMARA de cine que gira para seguir cada vuelta de la comanda (cada llamada al modelo, cada herramienta) y por cada paso
// suelta un cuadro de película. Luego la película se extiende: es la traza, un renglón por paso con lo que hizo, cuánto
// tardó y cuántos tokens usó. Se encierra el paso que importa (en la lección: el tiempo se lo llevó el modelo, las
// herramientas no llegaron a medio segundo) y al cerrar el teléfono vuelve con la respuesta y la cuenta del tiempo.
// (Así es `lecciones/12_trazas.py`: Miga con catalogo, disponibilidad y tipo_de_cambio; un CallbackHandler de Langfuse.)
//
// TRAMOS (entre uno y otro el montaje enseña capturas; todo sale de t y de g.m):
//   1 · la corrida, grabada .. m.msg0 − .3  → m.corta + 1   (la plática que tardó; la comanda da vueltas; la cámara graba)
//   2 · la traza ............ m.traza − .3 → m.total + 2.4  (los cuadros se vuelven renglones; el paso que importa; tiempo)
//   3 · cierre .............. m.final − 1  → m.fin          (el teléfono: la respuesta, y en qué se fue el tiempo)
// MARCAS (g.m), en segundos absolutos del video:
//   msg0 el mensaje del cliente (el teléfono vibra; la cámara se aleja desde el cuadro 0) · puntos «escribiendo…», que
//   sigue hasta el cierre · tarde la cámara se acerca · doce el reloj del letrero llega a X.espera (lo que tardó)
//   queja (opcional) un mensaje más del cliente · rec baja el teléfono, la cámara empieza a grabar · p1 la máquina teclea
//   X.pide1 · p2 contestan las herramientas de esa llamada (sello) · p3 teclea X.pide2 · p4 contestan las de esa (sello)
//   p5 teclea la respuesta · cada paso k suelta su cuadro al terminar · corta la cámara deja de grabar · traza los cuadros
//   vuelan y se vuelven renglones (1.4 s) · lee se ilumina renglón por renglón (5 s en total) · raro se acerca al renglón
//   X.raro y encierra X.marca (.8 s) · tiempo resaltan las barras de tiempo · total aparece la cuenta total
//   filas (opcional) cuándo se enciende cada renglón, uno por renglón (si no, uno tras otro en 5 s desde lee)
//   costo letrero «toda la corrida costó X.costo» · final sube el teléfono; la respuesta llega en final + .8 · fin
// TEXTOS (g.txt): quien, hora, msg0, conf (la respuesta), queja y resp ("" las quita; si hay resp, cierra con ella),
//   problema y pregunta (el letrero del primer segundo); pide1, sello1, pide2, sello2 (la comanda de la corrida; una
//   llamada puede pedir varias herramientas: «pide → catalogo(...) y disponibilidad(...)»; un sello cabe hasta ~24 letras);
//   pasos: lista de «quién|qué hizo|tiempo|tokens», un renglón por paso de la traza (de 3 a 8; «2.1 s»; con 6 o más
//   renglones el «qué hizo» va en UN renglón, corto); raro: índice (desde 0) del renglón que se encierra; marca: el pedazo
//   que se encierra (del «qué hizo» o del tiempo, p. ej. «4.6 s»); porque: la nota bajo ese renglón; aqui: el letrero de
//   ese momento; total: la cuenta de la corrida (tiempo · tokens · costo). Los segundos del cierre salen de pasos.
// SONIDOS, para P.grafico(..., sonidos={...}):
//   burbujas: [m.msg0, m.conf, (m.queja si hay), m.final + .8]
//   maquina:  [[m.p1, m.p1 + len(pide1)/26], [m.p3, m.p3 + len(pide2)/26], [m.p5, m.p5 + len(conf)/26]]
//   sellos:   [m.p2, m.p4, m.raro + .4]
//   fichas:   los cuadros que suelta la cámara: [m.p1 + len(pide1)/26 + .2, m.p2 + .5, m.p3 + len(pide2)/26 + .2, m.p4 + .5,
//              m.p5 + len(conf)/26 + .2]; y los renglones: m.lee + k·5/N para cada renglón k
//   vuelos:   [m.rec, m.traza]
//   tarjetas: [m.total]
import { clamp, ease, lerp, prog, smooth } from "../../kit";
import { aparece, bordes, COL, comanda, Ctx, envuelve, escritoHasta, fm, fs, Linea, maquina, mostrador, Msg, pista, rr, sombra, telefono, vaiven } from "./mostrador";

export const DUR0 = 44;
const M0 = {
  msg0: -.1, puntos: 2.3, tarde: 3, doce: 4.6, conf: 2.6, queja: 3.4, rec: 6.4, p1: 7.4, p2: 9.8, p3: 11, p4: 13, p5: 14.2, corta: 18,
  traza: 20.4, lee: 22.2, raro: 27.8, tiempo: 30.2, total: 32.2, costo: 35,
  final: 38.4, fin: 44,
};
// Textos de prueba (el mensaje es el de la grabación; tiempos, tokens y precios son de prueba): el montaje pone los reales.
const TXT0 = {
  quien: "Paty", hora: "dom 19:42", espera: "11.7",
  msg0: "¿Cuánto cuesta un tres leches para 20, en dólares? Lo quiero el domingo.",
  conf: "El tres leches para 20 cuesta $650, unos 36 dólares. Y el domingo sí hay lugar.",
  queja: "", resp: "",
  problema: "tardó 11 segundos en contestar:", pregunta: "¿en qué se le fueron?",
  pide1: "pide → catalogo(\"tres leches\") y disponibilidad(\"domingo\")", sello1: "$650 · domingo: sí hay",
  pide2: "pide → tipo_de_cambio(\"USD\", 650)", sello2: "$650 = 36.10 dólares",
  pasos: [
    "modelo|pide catalogo y disponibilidad|3.1 s|1,240 tokens",
    "catalogo|tres leches, 20 personas: $650|0.2 s|",
    "disponibilidad|domingo: quedan 2 lugares|0.1 s|",
    "modelo|pide tipo_de_cambio(\"USD\", 650)|2.9 s|1,410 tokens",
    "tipo_de_cambio|$650 = 36.10 dólares|0.1 s|",
    "modelo|escribe la respuesta|4.6 s|1,620 tokens",
  ] as any,
  raro: 5 as any, marca: "4.6 s", porque: "escribir la respuesta: el paso más largo", aqui: "",
  herr: "0.4 s", costo: "$0.004",
  total: "11.0 s · 4,270 tokens · $0.004",
};

// ------------------------------------------------------------------ utilidades de la escena
type K = [number, number, number, number, number];
function camara(t: number, claves: K[]) {
  let z = 1, cx = 540, cy = 880;
  for (const [t0, d, zz, xx, yy] of claves) { const k = d ? smooth(prog(t, t0, t0 + d)) : t >= t0 ? 1 : 0; z = lerp(z, zz, k); cx = lerp(cx, xx, k); cy = lerp(cy, yy, k); }
  return { z: z * (1 + .012 * vaiven(t, 7.3)), cx: cx + 8 * vaiven(t, 9.1, 1), cy: cy + 10 * vaiven(t, 11.3, 2) };
}
function cartel(c: Ctx, t: number, t0: number, t1: number, txt: string, acento = "", y = 1420) {
  const a = smooth(prog(t, t0, t0 + .3)) * (1 - smooth(prog(t, t1 - .3, t1)));
  if (a <= .003) return;
  c.save(); c.globalAlpha = a; c.textAlign = "left"; c.textBaseline = "alphabetic";
  const fondo = c.createLinearGradient(0, y - 90, 0, y + 20);
  fondo.addColorStop(0, "rgba(10,11,14,0)"); fondo.addColorStop(.55, "rgba(10,11,14,0.82)"); fondo.addColorStop(1, "rgba(10,11,14,0.9)");
  c.fillStyle = fondo; c.fillRect(0, y - 90, 1080, 1462 - (y - 90));
  let px = 44;
  const ancho = () => { c.font = fs(px); const a = c.measureText(txt + " ").width; c.font = fs(px, true); return a + (acento ? c.measureText(acento).width : 0); };
  while (px > 30 && ancho() > 968) px -= 2;
  c.font = fs(px); c.fillStyle = COL.LUZ; c.fillText(txt, 56, y + (1 - a) * 10);
  if (acento) { const w = c.measureText(txt + " ").width; c.font = fs(px, true); c.fillStyle = COL.ACENTO; c.fillText(acento, 56 + w, y + (1 - a) * 10); }
  c.restore();
}
type Paso = { quien: string; que: string; seg: string; tok: string; s: number; modelo: boolean };
function pasos(X: any): Paso[] {
  const crudos: any[] = Array.isArray(X.pasos) ? X.pasos : String(X.pasos ?? "").split("\n").filter(Boolean);
  return crudos.slice(0, 8).map((r) => {
    const [quien, que, seg, tok] = typeof r === "string" ? r.split("|") : [r.quien, r.que, r.seg, r.tok];
    const s = parseFloat(String(seg ?? "").replace(",", ".")) || 0;
    return { quien: quien ?? "", que: que ?? "", seg: seg ?? "", tok: tok ?? "", s, modelo: /modelo|model|llm/i.test(quien ?? "") };
  });
}

// ------------------------------------------------------------------ la cámara de cine: graba cada vuelta
function cine(c: Ctx, x: number, y: number, ang: number, t: number, graba: number, alfa = 1) {
  if (alfa <= .003) return;
  c.save(); c.globalAlpha *= alfa;
  // el brazo que la sostiene desde la pared
  c.fillStyle = "#2a2d35"; rr(c, x - 200, y + 34, 150, 18, 6); c.fill();
  c.fillStyle = "#3a3e48"; c.beginPath(); c.arc(x - 40, y + 43, 16, 0, 6.2832); c.fill();
  // bobinas
  for (const [bx, r] of [[x - 52, 46], [x + 40, 40]] as [number, number][]) {
    const by = y - 96;
    c.fillStyle = "#1c1e24"; c.beginPath(); c.arc(bx, by, r, 0, 6.2832); c.fill();
    c.strokeStyle = "#6b6f78"; c.lineWidth = 3; c.beginPath(); c.arc(bx, by, r - 4, 0, 6.2832); c.stroke();
    const giro = t * 3.2 * graba + (bx > x ? 1 : 0);
    for (let i = 0; i < 3; i++) { const a = giro + i * 2.094; c.fillStyle = "#0b0c0f"; c.beginPath(); c.arc(bx + Math.cos(a) * r * .5, by + Math.sin(a) * r * .5, r * .2, 0, 6.2832); c.fill(); }
    c.fillStyle = "#9aa0aa"; c.beginPath(); c.arc(bx, by, 6, 0, 6.2832); c.fill();
  }
  // cuerpo
  sombra(c, x - 95, y - 58, 190, 116, 14, .5, 0, 16, 5, 4);
  const g = c.createLinearGradient(0, y - 58, 0, y + 58); g.addColorStop(0, "#4a4e58"); g.addColorStop(.2, "#2e3139"); g.addColorStop(1, "#17181d");
  c.fillStyle = g; rr(c, x - 95, y - 58, 190, 116, 14); c.fill();
  c.strokeStyle = "rgba(255,255,255,0.12)"; c.lineWidth = 2; rr(c, x - 93, y - 56, 186, 112, 12); c.stroke();
  c.fillStyle = "#c8b48a"; rr(c, x - 70, y + 8, 120, 34, 6); c.fill();
  c.fillStyle = "#3a3020"; c.font = fm(24, true); c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("TRAZA", x - 10, y + 26);
  // la luz de grabar
  const on = graba * (.55 + .45 * Math.sin(t * 7));
  if (on > .02) { const rg = c.createRadialGradient(x - 62, y - 32, 2, x - 62, y - 32, 30); rg.addColorStop(0, `rgba(255,80,60,${.6 * on})`); rg.addColorStop(1, "rgba(255,80,60,0)"); c.fillStyle = rg; c.fillRect(x - 92, y - 62, 60, 60); }
  c.fillStyle = graba > .5 ? `rgba(240,70,50,${.4 + .6 * on})` : "#4a2a26"; c.beginPath(); c.arc(x - 62, y - 32, 8, 0, 6.2832); c.fill();
  if (graba > .5) { c.fillStyle = "#ff8a70"; c.font = fm(23, true); c.textAlign = "left"; c.fillText("REC", x - 46, y - 31); }
  // el lente, que apunta a lo que graba
  c.save(); c.translate(x + 60, y); c.rotate(ang);
  c.fillStyle = "#23252c"; rr(c, 0, -30, 92, 60, 10); c.fill();
  c.fillStyle = "#3a3e48"; rr(c, 80, -40, 30, 80, 8); c.fill();
  const v = c.createRadialGradient(104, -10, 4, 100, 0, 36); v.addColorStop(0, "#9fc3e8"); v.addColorStop(.4, "#1e3550"); v.addColorStop(1, "#0b0f16");
  c.fillStyle = v; c.beginPath(); c.ellipse(108, 0, 10, 32, 0, 0, 6.2832); c.fill();
  c.restore();
  c.restore();
}

// ------------------------------------------------------------------ un cuadro de película (un paso grabado)
function cuadro(c: Ctx, x: number, y: number, s: number, k: number, modelo: boolean, alfa: number, brilla = 0) {
  if (alfa <= .003) return;
  c.save(); c.globalAlpha *= alfa; c.translate(x, y); c.scale(s, s);
  c.fillStyle = "#121318"; rr(c, -62, -52, 124, 104, 6); c.fill();
  for (let i = 0; i < 4; i++) for (const sx of [-55, 49]) { c.fillStyle = "#2c2f38"; rr(c, sx, -44 + i * 24, 7, 12, 2); c.fill(); }
  const g = c.createLinearGradient(0, -40, 0, 40); g.addColorStop(0, modelo ? "#3b3428" : "#2a3530"); g.addColorStop(1, modelo ? "#1f1b15" : "#141c18");
  c.fillStyle = g; c.fillRect(-44, -42, 88, 84);
  if (brilla > .003) { c.strokeStyle = `rgba(224,98,63,${brilla})`; c.lineWidth = 4; c.strokeRect(-44, -42, 88, 84); }
  if (modelo) {                                                                     // una maquinita
    c.fillStyle = "#e9e2cf"; c.fillRect(-14, -30, 28, 22);
    c.fillStyle = "#3a3e48"; rr(c, -30, -10, 60, 30, 6); c.fill();
    c.fillStyle = "#d8cfbd"; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(-20 + i * 10, 4, 3, 0, 6.2832); c.fill(); }
  } else {                                                                           // una ficha de herramienta
    c.strokeStyle = COL.ACENTO; c.lineWidth = 3; rr(c, -30, -14, 60, 28, 6); c.stroke();
    c.fillStyle = COL.LUZ; for (let i = 0; i < 3; i++) c.fillRect(-20 + i * 14, -2, 9, 4);
  }
  c.restore();
}

// ------------------------------------------------------------------ una herramienta del mostrador
function etiqueta(c: Ctx, x: number, y: number, nombre: string, activa: number, alfa: number) {
  if (alfa <= .003) return;
  c.save(); c.globalAlpha *= alfa; c.translate(x, y);
  c.font = fm(26, true); const w = c.measureText(nombre).width + 42, h = 58;
  if (activa > .003) { const g = c.createRadialGradient(0, 0, 10, 0, 0, w * .8); g.addColorStop(0, `rgba(224,98,63,${.3 * activa})`); g.addColorStop(1, "rgba(224,98,63,0)"); c.fillStyle = g; c.fillRect(-w, -w * .8, 2 * w, 1.6 * w); }
  sombra(c, -w / 2, -h / 2, w, h, 12, .45, 0, 12, 4, 3);
  c.fillStyle = activa > .5 ? "#2a1d19" : "#1a1c22"; rr(c, -w / 2, -h / 2, w, h, 12); c.fill();
  c.strokeStyle = `rgba(224,98,63,${.35 + .65 * activa})`; c.lineWidth = 2 + 2 * activa; rr(c, -w / 2, -h / 2, w, h, 12); c.stroke();
  c.fillStyle = activa > .5 ? COL.ACENTO : COL.LUZ; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(nombre, 0, 1);
  c.restore();
}

// ------------------------------------------------------------------ dónde está cada cosa
const MAQ: [number, number] = [540, 1262], MAQ_S = .95;
const CW = 440, CH = 640, EN_MAQ = { x: 540, y: 885 };
const CINE: [number, number] = [165, 545];
const HX = 895, HY0 = 470, HDY = 125;                                               // las herramientas, en columna a la derecha
const nombres = (s: string) => [...String(s).matchAll(/([a-z_]+)\(/g)].map((r) => r[1]);
const TIRA_X = 120, TIRA_Y0 = 670, TIRA_DY = 104, TIRA_S = .8;                       // la película, por la orilla izquierda
const FIL_Y0 = 410, FIL_X = 70, FIL_W = 940, HUECO = 58;                             // los renglones de la traza

export function a12(c: Ctx, t: number, g: any) {
  const m = { ...M0, ...(g.m ?? {}) }, X = { ...TXT0, ...(g.txt ?? {}) };
  const larga = (s: string) => s.length / 26;
  const P = pasos(X), N = Math.max(1, P.length);
  const raro = clamp(Math.round(Number(X.raro) || 0), 0, N - 1);

  // ---- la corrida: comanda en la máquina; las herramientas contestan con un sello
  const L: Linea[] = [
    { txt: `${X.quien}: ${X.msg0}`, t: 0, tipo: "fija", color: COL.TINTA },
    { txt: X.pide1, t: m.p1, color: COL.ACENTO },
    { txt: X.sello1, t: m.p2, tipo: "sello", color: "#2c6b55" },
    { txt: X.pide2, t: m.p3, color: COL.ACENTO },
    { txt: X.sello2, t: m.p4, tipo: "sello", color: "#2c6b55" },
    { txt: `Miga: ${X.conf}`, t: m.p5 },
  ];
  const escrito = escritoHasta(c, t, L, CW), sube = Math.max(0, escrito - 470);
  // cuándo termina cada paso (cuando la cámara suelta su cuadro) y a qué apunta mientras tanto
  const finPaso = [m.p1 + larga(X.pide1) + .2, m.p2 + .5, m.p3 + larga(X.pide2) + .2, m.p4 + .5, m.p5 + larga(X.conf) + .2];
  const esModelo = [true, false, true, false, true];
  const llamada1 = nombres(X.pide1), llamada2 = nombres(X.pide2), todas = [...new Set([...llamada1, ...llamada2])];
  const hEn = (n: string): [number, number] => [HX, HY0 + Math.max(0, todas.indexOf(n)) * HDY];
  const centro = (ns: string[]): [number, number] => ns.length ? [HX, ns.map((n) => hEn(n)[1]).reduce((a, b) => a + b, 0) / ns.length] : [HX, HY0];
  const blanco = (k: number): [number, number] => esModelo[k] ? [540, Math.max(560, 1000 - sube)] : centro(k === 1 ? llamada1 : llamada2);
  const inicio = [m.p1 - .3, m.p2 - .5, m.p3 - .3, m.p4 - .5, m.p5 - .3];
  let ax = 540, ay = 980;
  for (let k = 0; k < 5; k++) { const [bx, by] = blanco(k), u = smooth(prog(t, inicio[k], inicio[k] + .5)); ax = lerp(ax, bx, u); ay = lerp(ay, by, u); }
  const angulo = Math.atan2(ay - CINE[1], ax - (CINE[0] + 60)) + .03 * vaiven(t, 2.3);
  const graba = smooth(prog(t, m.rec, m.rec + .4)) * (1 - smooth(prog(t, m.corta, m.corta + .3)));

  // ---- la traza: renglones
  const traza = smooth(prog(t, m.traza, m.traza + .5)) * (1 - smooth(prog(t, m.final - 1, m.final - .5)));
  const corrida = 1 - smooth(prog(t, m.traza - .2, m.traza + .4));                  // el mostrador se recoge
  const abre = smooth(prog(t, m.raro + .4, m.raro + .9));                          // la traza se abre para la nota
  const filaH = Math.min(168, 840 / N), filaY = (k: number) => FIL_Y0 + filaH * (k + .5) + (k > raro ? HUECO * abre : 0);
  const fsc = Math.min(1.15, filaH / 110);
  const maxS = Math.max(...P.map((p) => p.s), .1);
  const enciende = (k: number) => (Array.isArray(m.filas) && m.filas[k] != null ? Number(m.filas[k]) : m.lee + k * (5 / N));

  // ---- cámara
  const CAM: K[] = [
    [0, 0, 1.62, 540, 600], [.12, 2.7, 1.1, 540, 790], [2.9, 2.3, 1.34, 520, 690], [5.3, 2.6, 1.16, 562, 790], [8, 2.6, 1.3, 522, 705], [10.7, 2.6, 1.14, 556, 800],
    [m.tarde, 1.4, 1.3, 540, 700], [m.tarde + 1.6, 2.8, 1.17, 548, 785], [m.tarde + 4.5, 2.8, 1.28, 532, 725],   // mientras espera, la cámara no se queda     // el arranque no se queda quieto
    [m.rec, 1.1, 1.14, 548, 900], [m.p2 - .6, .6, 1.08, 640, 800], [m.p2 + .7, .6, 1.14, 548, 900],
    [m.p4 - .6, .6, 1.08, 640, 820], [m.p4 + .7, .6, 1.14, 548, 900], [m.corta - .4, 1, 1.04, 530, 880],
    [m.traza, 1.2, 1.04, 540, 860],
  ];
  for (let k = 0; k < N; k++) CAM.push([enciende(k) - .2, .8, 1.1, 540, lerp(800, 860, N > 1 ? k / (N - 1) : 0)]);
  CAM.push([m.raro - .3, .9, 1.06, 545, clamp(filaY(raro) - 270, 760, 870)], [m.tiempo, 1, 1.04, 540, 870], [m.costo - .2, 1.6, 1.1, 540, 850],
    [m.final - .8, .8, 1, 540, 880], [m.final + 1.3, 2.4, 1.3, 540, 1010], [m.final + 3.9, 2.4, 1.08, 560, 900]);
  CAM.sort((a, b) => a[0] - b[0]);                                                     // el orden de las marcas lo pone la voz
  const { z, cx, cy } = camara(t, CAM);

  c.save();
  c.beginPath(); c.rect(0, 290, 1080, 1172); c.clip();
  mostrador(c, t, 1, 540, 900);
  c.setTransform(z, 0, 0, z, 540 - cx * z, 876 - cy * z);

  // ---- la corrida grabada
  if (corrida > .003) {
    c.save(); c.globalAlpha = corrida;
    // el haz de la cámara hacia lo que graba
    if (graba > .01) {
      const lx = CINE[0] + 60 + Math.cos(angulo) * 120, ly = CINE[1] + Math.sin(angulo) * 120, d = Math.hypot(ax - lx, ay - ly), nx = -(ay - ly) / d, ny = (ax - lx) / d;
      const hz = c.createLinearGradient(lx, ly, ax, ay); hz.addColorStop(0, `rgba(255,220,180,${.16 * graba})`); hz.addColorStop(1, "rgba(255,220,180,0)");
      c.fillStyle = hz; c.beginPath(); c.moveTo(lx + nx * 20, ly + ny * 20); c.lineTo(ax + nx * 170, ay + ny * 170); c.lineTo(ax - nx * 170, ay - ny * 170); c.lineTo(lx - nx * 20, ly - ny * 20); c.closePath(); c.fill();
    }
    const via = (a: number, b: number) => smooth(prog(t, a, a + .3)) * (1 - smooth(prog(t, b, b + .4)));
    llamada1.forEach((n) => { const [hx, hy] = hEn(n); pista(c, [[740, 790 - sube], [790, 760], [hx - 120, hy + 80], [hx - 60, hy + 32]], t, via(m.p1 + larga(X.pide1) - .2, m.p2)); });
    llamada2.forEach((n) => { const [hx, hy] = hEn(n); pista(c, [[740, 830 - sube], [790, 800], [hx - 120, hy + 80], [hx - 60, hy + 32]], t, via(m.p3 + larga(X.pide2) - .2, m.p4)); });
    comanda(c, EN_MAQ.x - CW / 2, EN_MAQ.y - CH / 2 - sube, 0, 1, t, L, { w: CW, h: Math.max(CH, escrito + 70), titulo: "COMANDA", num: "Nº 0419" });
    maquina(c, MAQ[0], MAQ[1], MAQ_S, t, { golpes: [[m.p1, m.p1 + larga(X.pide1)], [m.p3, m.p3 + larga(X.pide2)], [m.p5, m.p5 + larga(X.conf)]], alfa: aparece(t, m.rec - .3, .6) });
    todas.forEach((n, j) => {
      const [hx, hy] = hEn(n);
      const act = Math.max(llamada1.includes(n) ? smooth(prog(t, m.p2 - .5, m.p2 - .2)) * (1 - smooth(prog(t, m.p2 + .6, m.p2 + 1))) : 0,
        llamada2.includes(n) ? smooth(prog(t, m.p4 - .5, m.p4 - .2)) * (1 - smooth(prog(t, m.p4 + .6, m.p4 + 1))) : 0);
      etiqueta(c, hx, hy, n, act, aparece(t, m.rec + j * .1, .4));
    });
    cine(c, CINE[0], CINE[1], angulo, t, graba, aparece(t, m.rec - .2, .5));
    // la película que sale de la cámara, por la orilla
    const hechos = finPaso.filter((f) => t > f).length;
    if (hechos) {                                                                 // el respaldo de la película, que crece con cada cuadro
      const k = hechos - 1, u = ease.outCubic(prog(t, finPaso[k], finPaso[k] + .5));
      const fin = lerp(k ? TIRA_Y0 + (k - 1) * TIRA_DY : CINE[1] + 50, TIRA_Y0 + k * TIRA_DY, u) + 50 * TIRA_S;
      const fondo = c.createLinearGradient(TIRA_X - 54, 0, TIRA_X + 54, 0); fondo.addColorStop(0, "#0c0d10"); fondo.addColorStop(.5, "#1a1c22"); fondo.addColorStop(1, "#0c0d10");
      c.fillStyle = fondo; c.fillRect(TIRA_X - 54, CINE[1] + 50, 108, Math.max(0, fin - CINE[1] - 50));
    }
    c.restore();
  }
  // los cuadros: salen de la cámara, bajan por la orilla y, en la traza, se vuelven la cabeza de cada renglón
  for (let k = 0; k < 5; k++) {
    if (t < finPaso[k]) continue;
    const u = ease.outCubic(prog(t, finPaso[k], finPaso[k] + .5));
    const sx = lerp(CINE[0] - 30, TIRA_X, u), sy = lerp(CINE[1] + 50, TIRA_Y0 + k * TIRA_DY, u);
    const v = ease.inOutCubic(prog(t, m.traza + k * .1, m.traza + 1 + k * .1));
    const fx = lerp(sx, FIL_X + 76, v), fy = lerp(sy, filaY(Math.min(k, N - 1)), v), fs1 = lerp(TIRA_S, fsc, v);
    const a = k < N ? 1 : 1 - v;
    const tipo = v > .5 && k < N ? P[k].modelo : esModelo[k];
    cuadro(c, fx, fy, fs1, k, tipo, a * (1 - smooth(prog(t, m.final - 1, m.final - .5))), k === raro ? smooth(prog(t, m.raro, m.raro + .3)) : 0);
  }

  // ---- los renglones de la traza
  if (traza > .003) {
    c.save(); c.globalAlpha = traza;
    c.fillStyle = COL.GRIS; c.font = fm(26, true); c.textAlign = "left"; c.textBaseline = "alphabetic";
    c.save(); c.globalAlpha *= 1 - smooth(prog(t, m.lee + .4, m.lee + .9));         // luego la cámara se acerca y quedaría en la orilla
    c.fillText("LA TRAZA DE ESA CORRIDA", FIL_X, FIL_Y0 - 22); c.restore();
    P.forEach((p, k) => {
      const a = aparece(t, m.traza + .6 + k * .12, .4);
      if (a <= .003) return;
      if (k >= 5) cuadro(c, FIL_X + 76, filaY(k), fsc, k, p.modelo, a);
      const y0 = filaY(k), tx = FIL_X + 170, lee = smooth(prog(t, enciende(k) - .2, enciende(k) + .3));
      c.save(); c.globalAlpha *= a;
      c.fillStyle = `rgba(255,255,255,${.03 + .04 * lee})`; rr(c, FIL_X, y0 - filaH / 2 + 6, FIL_W, filaH - 12, 14); c.fill();
      c.fillStyle = p.modelo ? COL.LUZ : "#9fd6c2"; c.font = fm(30, true); c.fillText(p.quien, tx, y0 - filaH / 2 + 46);
      c.fillStyle = COL.GRIS; c.font = fm(26); c.textAlign = "right"; c.fillText(p.tok, FIL_X + FIL_W - 20, y0 - filaH / 2 + 46); c.textAlign = "left";
      c.font = fm(26); c.fillStyle = "rgba(237,234,227,0.86)";
      const ls = envuelve(c, p.que, FIL_W - 190).slice(0, filaH > 150 ? 2 : 1);
      ls.forEach((l, j) => c.fillText(l, tx, y0 - filaH / 2 + 84 + j * 32));
      // la barra de tiempo
      const bw = (FIL_W - 330) * p.s / maxS, by = y0 + filaH / 2 - 26, enf = smooth(prog(t, m.tiempo, m.tiempo + .5)) * (1 - smooth(prog(t, m.total + 2, m.total + 2.5)));
      c.fillStyle = p.modelo ? `rgba(224,98,63,${.55 + .45 * enf})` : "rgba(159,214,194,0.7)";
      rr(c, tx, by - 9, Math.max(6, bw * ease.outCubic(prog(t, m.traza + .9 + k * .12, m.traza + 1.6 + k * .12))), 18, 9); c.fill();
      c.fillStyle = COL.LUZ; c.font = fm(26, true); c.fillText(p.seg, tx + Math.max(6, bw) + 14, by + 9);
      c.restore();
      // el paso raro: se encierra lo que se torció
      if (k === raro) {
        const r = prog(t, m.raro, m.raro + .8);
        if (r > 0) {
          c.save(); c.font = fm(26);
          let mx = tx, mw = c.measureText(ls[0] ?? "").width, my = y0 - filaH / 2 + 84;
          const i = X.marca ? ls.findIndex((l: string) => l.includes(X.marca)) : -1;
          if (i >= 0) { mx = tx + c.measureText(ls[i].slice(0, ls[i].indexOf(X.marca))).width; mw = c.measureText(X.marca).width; my = y0 - filaH / 2 + 84 + i * 32; }
          else if (X.marca && p.seg.includes(X.marca)) {                         // o el tiempo de ese paso
            c.font = fm(26, true); mx = tx + Math.max(6, bw) + 14 + c.measureText(p.seg.slice(0, p.seg.indexOf(X.marca))).width; mw = c.measureText(X.marca).width; my = by + 18;
          }
          c.strokeStyle = COL.ACENTO; c.lineWidth = 5; c.lineCap = "round";
          c.beginPath(); c.ellipse(mx + mw / 2, my - 9, mw / 2 + 20, 21, -.03, -1.2, -1.2 + 6.6 * ease.inOutCubic(r)); c.stroke();
          const nota = aparece(t, m.raro + .7, .4);
          if (nota > .003) {
            c.globalAlpha *= nota; c.font = fs(34, true); c.fillStyle = "#ffd2b8"; c.textAlign = "left";
            const nl = envuelve(c, "↑ " + X.porque, FIL_W - 190);
            nl.slice(0, 1).forEach((l) => c.fillText(l, tx, y0 + filaH / 2 + 38));
          }
          c.restore();
        }
      }
    });
    const at = aparece(t, m.total, .4);
    if (at > .003) {
      c.save(); c.globalAlpha *= at; c.font = fm(30, true); c.fillStyle = COL.ACENTO; c.textAlign = "left";
      c.fillText(`total: ${X.total}`, FIL_X, FIL_Y0 - 22 + (1 - at) * 10); c.restore();        // arriba, donde estaba el título: abajo lo tapa el letrero
    }
    c.restore();
  }

  // ---- el teléfono (en el mundo: va con la cámara). Al arrancar solo hay «escribiendo…»: la respuesta llega en el cierre.
  const arriba = Math.max(1 - smooth(prog(t, m.rec, m.rec + .8)), smooth(prog(t, m.final - .8, m.final - .1)));
  const msgs: Msg[] = [
    { de: "cliente", txt: X.msg0, t: m.msg0, escribe: .6, hora: X.hora },
    { de: "negocio", txt: X.resp || X.conf, t: m.final + .8, escribe: Math.max(.8, m.final + .8 - m.puntos), hora: X.hora },
  ];
  const bzz = (t0: number) => (t > t0 && t < t0 + .5 ? Math.sin((t - t0) * 70) * .022 * (1 - (t - t0) / .5) : 0);
  const vibra = bzz(Math.max(0, m.msg0)) + bzz(Math.max(0, m.msg0) + .75);
  if (arriba > .003)
    telefono(c, 540 + 5 * vaiven(t, 6.1) + 900 * vibra, lerp(2080, 870, arriba) + 7 * vaiven(t, 7.7, 1), 1, t, msgs,
      { rot: .05 * (1 - arriba) + .006 * vaiven(t, 9.3, 2) + vibra });

  // ---- letreros
  c.setTransform(1, 0, 0, 1, 0, 0);
  bordes(c);
  const modeloS = P.filter((p) => p.modelo).reduce((s, p) => s + p.s, 0), todoS = P.reduce((s, p) => s + p.s, 0);
  const f1 = (x: number) => x.toFixed(1);
  const espera = parseFloat(X.espera) || 0, va = espera * smooth(prog(t, Math.max(0, m.msg0) + .4, m.doce));
  if (t < m.doce) cartel(c, t, -.3, m.doce, "esperando la respuesta:", `${va.toFixed(1)} s`);    // el reloj corre hasta lo que tardó
  else cartel(c, t, m.doce, m.rec + .2, X.problema, X.pregunta);
  cartel(c, t, m.rec + .3, m.p1 - .2, "cada paso del agente,", "grabado");
  cartel(c, t, m.p1 - .2, m.corta + .8, "cada paso,", "un cuadro");
  cartel(c, t, m.traza + 1, Math.min(m.raro, m.tiempo) - .2, "cada renglón: un paso y", "lo que tardó");
  if (X.aqui) cartel(c, t, m.raro + .4, m.tiempo, X.aqui);
  cartel(c, t, m.tiempo + .2, m.total, "las herramientas, todas juntas:", X.herr);
  if (todoS > 0 && modeloS / todoS > .7) cartel(c, t, m.total + .2, m.costo, "el tiempo se lo llevó", "el modelo");
  cartel(c, t, m.costo + .2, m.final - .8, "toda la corrida costó", X.costo);
  if (todoS > 0) cartel(c, t, m.final + .3, m.fin + 1, `de ${f1(todoS)} s, el modelo:`, `${f1(modeloS)} s`);
  c.restore();
}
