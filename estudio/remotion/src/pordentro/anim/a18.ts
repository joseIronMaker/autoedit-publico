// Clase 18 · Ontología y grafo. El WhatsApp de la pastelería junta 129 mensajes en una semana, y Lucía, la dueña, le
// pregunta a Miga: «¿Quién pasa por el pay de don Ramiro? ¿Y quiénes son alérgicos a la nuez?». Lo fácil es que el modelo
// relea el chat ENTERO cada vez.
// Mecanismo, con objetos del mostrador:
//   · El chat es un ROLLO de papel que cuelga hacia la máquina de escribir (el modelo). Contestar = pasar todo el rollo
//     por la máquina, y un CONTADOR de latón suma lo leído (`etqLee`, en mensajes). Otra pregunta rebobina y lo vuelve a pasar.
//   · Mejor: leerlo una vez. Primero la máquina propone la ontología: una ficha por clase (las del corcho, como encabezados)
//     y un estambre de color por relación (la leyenda, abajo). Después saca los hechos: cada uno es una ficha clavada y un
//     hilo entre dos fichas.
//   · El rollo se enrolla y se guarda. La pregunta ya no relee el chat: la consulta va POR RELACIÓN (`consultaRels`, como
//     la herramienta `busca` de la lección): se encienden todos los hilos de cada relación pedida, uno tras otro, y desde
//     `elige` solo quedan prendidos los de la respuesta (`respuestaFlechas`). El contador cuenta flechas, no mensajes.
// Abre y cierra en el teléfono: el historial ya está (m.msg negativo), la pregunta llega en `pregunta` (vibra dos veces y
// se ve de cerca) y desde `puntos` se ve «escribiendo…». `g.cps_resp` = letras por segundo de lo que se escribe largo.
// `alias` cambia solo el texto de una ficha (un nombre muy largo); el hecho sigue siendo el de la corrida.
// `zoomHecho` (marca, opcional): la cámara se acerca a UN hecho (`hechoZoom` = [sujeto, relación, objeto]) y la flecha
// enseña su nombre; 3 s después vuelve al corcho entero. `placaOnto` / `placaHechos`: los letreros del tramo 2.
//
// TRAMOS (entre uno y otro el video enseña capturas; la escena retoma sola en cualquier instante):
//   1 · [0 … fin1]   msg (llueven los mensajes), pregunta (Lucía), mundo (rollo, máquina y contador), lee1 (el rollo
//                    pasa entero), pregunta2 (otra pregunta), lee2 (rebobina y lo vuelve a pasar).
//   2 · [t2 … fin2]  ontologia (las fichas de clase salen de la máquina al corcho), relaciones (los estambres),
//                    hechos (fichas e hilos, uno cada DT s), guarda (el rollo se enrolla).
//   3 · [t3 … fin]   pide (la consulta en la comanda), consulta (se encienden las relaciones pedidas; el contador sube
//                    poquito), recibe (dos sellos), elige (solo la respuesta sigue prendida), contesta, final (la cámara
//                    vuelve al corcho), sale (al teléfono).
//
// SONIDOS (como función de las marcas; len() = caracteres; n* = cuántos hay en g.txt):
//   burbujas: m.pregunta, m.sale + 1                     (y m.msg + .1*k si el historial llega en cuadro)
//   vuelos:   [m.mundo, m.lee2 (rebobina), m.guarda, m.sale]
//   maquina:  [[m.lee1, m.lee1 + 3], [m.lee2 + .5, m.lee2 + 3.5],                  (la máquina lee: carro y teclas)
//              [m.ontologia - .2, m.ontologia + .65*nClases], [m.relaciones - .2, m.relaciones + .6*nRelaciones],
//              [m.hechos, m.hechos + DT*nHechos], [m.pide, m.pide + len(pide)/cps], [m.contesta, m.contesta + len(respuesta)/cps]]
//   fichas:   m.ontologia + .65*k + .55; m.relaciones + .6*k + .55; m.hechos + DT*k + .55 (cada ficha que se clava)
//   tarjetas: [m.mundo + .3, m.pregunta2]                                          (los papelitos de las preguntas)
//   sellos:   [m.recibe, m.recibe + .5]
import { clamp, ease, lerp, prog, smooth } from "../../kit";
import { aparece, bordes, COL, comanda, Ctx, envuelve, escritoHasta, fa, fm, fs, Linea, maquina, mostrador, Msg, rr, sombra, telefono, vaiven } from "./mostrador";

export const DUR0 = 45;
const DT = .42;
const M0 = {
  msg: -9, pregunta: -.12, puntos: 2.3, mundo: 6.4, lee1: 12.2, pregunta2: 15.0, lee2: 15.6, fin1: 19.2,
  t2: 40.5, ontologia: 40.8, relaciones: 42.6, hechos: 45.0, guarda: 54.0, fin2: 58.6,
  zoomHecho: 0, t3: 58.6, pide: 59.1, consulta: 61.2, recibe: 70.6, elige: 72.6, contesta: 74.8, final: 91.0, sale: 95.6, fin: 100.2,
};
// De la corrida grabada (29-nov-2026): ontología, hechos, consulta y respuesta. El montaje los vuelve a poner leyendo el cast.
const TXT0 = {
  hora: "18:20", nMensajes: "129",
  chat: [
    "Memo: ¿a qué hora abren?", "Migajón: Buenos días, Memo. Abrimos de 10 a 19 h, de lunes a sábado.", "Sofía: ¿el tres leches grande para cuántas personas es?",
    "Paty: ¿tienen algo sin cacahuate? soy alérgica al cacahuate", "Toño: ¿hacen galletas con el logo de una empresa?", "Memo: ¿aceptan tarjeta?",
    "Karla: quiero cupcakes para la fiesta de mi hijo", "Karla: ah y mi hijo Emiliano es alérgico a la nuez, ¿se puede?",
    "Luis: ¿cuánto cuesta el envío a la Portales?", "don Ramiro: Quisiera encargar un pay de queso para el viernes.",
    "don Ramiro: No, lo recoge mi nieta Fer, yo no manejo ya.", "Sofía: sí queremos el tres leches grande",
    "Luis: un chocolate mediano para el sábado, con envío a mi casa", "Migajón: Va, Luis: chocolate mediano para el sábado, con entrega de Rayo Envíos.",
  ],
  pregunta: "Soy Lucía. ¿Quién pasa por el pay de don Ramiro? ¿Y quiénes son alérgicos a la nuez?",
  pregunta2: "Mañana, otra pregunta…",
  tokChat: "129", tokGrafo: "16",
  etqLee: "mensajes leídos", etqArma: "armar el grafo", etqConsulta: "flechas leídas", notaArma: "una sola vez",
  notaConsulta: "releer el chat: 129 mensajes", lecturasArma: 2,
  clases: ["Persona", "Pedido", "Fecha", "Alérgeno"],
  relaciones: [["PIDE", "Persona", "Pedido"], ["RECOGE", "Persona", "Pedido"], ["SE_ENTREGA", "Pedido", "Fecha"],
    ["ES_ALERGICO_A", "Persona", "Alérgeno"], ["CONTIENE", "Pedido", "Alérgeno"]],
  hechos: [
    ["Paty", "ES_ALERGICO_A", "cacahuate"], ["Emiliano", "ES_ALERGICO_A", "nuez"], ["Karla", "PIDE", "dos docenas de cupcakes"],
    ["don Ramiro", "PIDE", "pay de queso"], ["Fer", "RECOGE", "pay de queso"], ["Sofía", "PIDE", "tres leches grande"],
    ["Sofía", "RECOGE", "tres leches grande"], ["Ana", "PIDE", "tres leches chico"], ["Ana", "ES_ALERGICO_A", "nuez"],
    ["Ana", "RECOGE", "tres leches chico"], ["Toño", "PIDE", "tres docenas de galletas con el logo"],
    ["Lupita", "RECOGE", "tres docenas de galletas con el logo"], ["Paty", "PIDE", "chocolate chico"], ["Paty", "RECOGE", "chocolate chico"],
    ["Luis", "PIDE", "chocolate mediano"], ["chocolate mediano", "SE_ENTREGA", "Rayo Envíos"], ["pastel de zanahoria", "CONTIENE", "nuez"],
    ["Rosa", "RECOGE", "dos docenas de cupcakes"],
  ],
  alias: { "tres docenas de galletas con el logo": "galletas con el logo" } as Record<string, string>,
  consulta: "",
  hechoZoom: ["Fer", "RECOGE", "pay de queso"], placaOnto: "las clases y sus relaciones", placaHechos: "18 hechos, de 129 mensajes",
  consultaRels: ["RECOGE", "ES_ALERGICO_A", "PIDE"],
  respuestaFlechas: [["Fer", "RECOGE", "pay de queso"], ["Emiliano", "ES_ALERGICO_A", "nuez"], ["Ana", "ES_ALERGICO_A", "nuez"]],
  pide: "pide → busca: RECOGE · ES_ALERGICO_A · PIDE",
  sello1: "recibe ← 16 flechas",
  sello2: "Fer → pay de queso · Emiliano, Ana → nuez",
  respuesta: "Hola, Lucía. Por el pay de don Ramiro pasa Fer. Y los clientes alérgicos a la nuez son Emiliano y Ana.",
};

// ------------------------------------------------------------------ dónde está cada cosa (el mundo es una columna)
const PI = Math.PI;
const B = { x0: 40, x1: 1040, y0: 312, y1: 1130 };                 // el corcho (abajo, dos renglones de leyenda)
const COLX = { izq: 228, centro: 560, der: 876 }, FW = { izq: 300, centro: 210, der: 270 };
const MAQ: [number, number] = [540, 1560], PLAT = 1402, ROLLO_Y = 1168;
const CONT: [number, number] = [905, 1560];
const W = 540, H = 420, VENT = 340;
const COLORES_CLASE = ["#c8433a", "#c98a1e", "#2f5aa8", "#2c7a55", "#7a4fa8"];
const COLORES_REL = ["#d0443a", "#3f74d8", "#d99a1c", "#2f9a5f", "#b25fd0"];

type Pose = { x: number; y: number; s: number; rot: number; a: number };
const vuela = (a: Pose, b: Pose, u: number, alto = -140): Pose => {
  const k = ease.inOutCubic(clamp(u));
  const q = 1 - k, x = q * q * q * a.x + 3 * q * q * k * a.x + 3 * q * k * k * b.x + k * k * k * b.x;
  const y = q * q * q * a.y + 3 * q * q * k * (a.y + alto) + 3 * q * k * k * (b.y + alto) + k * k * k * b.y;
  return { x, y, s: lerp(a.s, b.s, k), rot: lerp(a.rot, b.rot, k) + .1 * Math.sin(k * PI), a: lerp(a.a, b.a, k) };
};
function mide(c: Ctx, t: number, L: Linea[]) {
  const escrito = escritoHasta(c, t, L, W);
  const total = Math.max(H, escrito + 60), off = Math.max(0, total - VENT);
  return { escrito, total, off, hv: total - off };
}
type Medida = ReturnType<typeof mide>;
const poseMaq = (md: Medida): Pose => ({ x: MAQ[0], y: PLAT - 16 - (md.escrito - md.off - md.hv / 2) * .8, s: .8, rot: 0, a: 1 });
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
function placa(c: Ctx, t: number, txt: string, t0: number, t1: number, x = 56, y = 1330, color = COL.ACENTO) {
  if (!txt) return;
  const a = aparece(t, t0, .3) * (1 - smooth(prog(t, t1 - .3, t1))); if (a <= .003) return;
  c.save(); c.globalAlpha = a; c.font = fs(48, true); c.textAlign = "left"; c.textBaseline = "middle";
  const w = c.measureText(txt).width + 44, yy = y + (1 - a) * 10;
  c.fillStyle = "rgba(12,13,16,0.86)"; rr(c, x, yy - 36, w, 72, 16); c.fill();
  c.strokeStyle = color; c.lineWidth = 2; rr(c, x, yy - 36, w, 72, 16); c.stroke();
  c.fillStyle = color; c.fillText(txt, x + 22, yy + 2);
  c.restore();
}
const numero = (s: string) => parseInt(String(s).replace(/[^0-9]/g, ""), 10) || 0;
const azar = (i: number) => { const v = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return v - Math.floor(v); };

// ------------------------------------------------------------------ el tablero: dónde cae cada ficha
type Nodo = { nombre: string; texto: string; clase: string; color: string; x: number; y: number; w: number; t: number };
type Arista = { de: string; a: string; rel: string; color: string; t: number; k: number };
const SEMANA = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"];
function arma(X: any, m: any) {
  const clases: string[] = X.clases, rels: string[][] = X.relaciones, hechos: string[][] = X.hechos;
  const colorClase = (k: string) => COLORES_CLASE[Math.max(0, clases.indexOf(k)) % COLORES_CLASE.length];
  const centro = rels[0][1], izq = rels[0][2], der = clases.filter((k) => k !== centro && k !== izq);
  const claseDe = new Map<string, string>(), primera = new Map<string, number>();
  hechos.forEach(([s, r, o], i) => {
    const rel = rels.find((q) => q[0] === r); if (!rel) return;
    if (!claseDe.has(s)) { claseDe.set(s, rel[1]); primera.set(s, m.hechos + i * DT); }
    if (!claseDe.has(o)) { claseDe.set(o, rel[2]); primera.set(o, m.hechos + i * DT + .15); }
  });
  const porClase = new Map<string, string[]>(); clases.forEach((k) => porClase.set(k, []));
  for (const [n, k] of claseDe) porClase.get(k)?.push(n);
  for (const [, l] of porClase) if (l.length && l.every((n) => SEMANA.includes(n))) l.sort((a, b) => SEMANA.indexOf(a) - SEMANA.indexOf(b));
  const encabezados: { clase: string; x: number; y: number; w: number; color: string; t: number }[] = [];
  const nodos = new Map<string, Nodo>();
  const tCl = (k: string) => m.ontologia + .65 * Math.max(0, clases.indexOf(k));
  const alias: Record<string, string> = X.alias ?? {};
  const columna = (k: string, x: number, w: number, y0: number, paso: number) => {
    encabezados.push({ clase: k, x, y: y0, w, color: colorClase(k), t: tCl(k) });
    (porClase.get(k) ?? []).forEach((n, i) => nodos.set(n, { nombre: n, texto: alias[n] ?? n, clase: k, color: colorClase(k), x, y: y0 + 82 + i * paso, w, t: primera.get(n) ?? 0 }));
  };
  const n0 = Math.max(porClase.get(centro)?.length ?? 1, porClase.get(izq)?.length ?? 1);
  const fondo = B.y1 - 150;                                                        // abajo va la leyenda
  const paso = Math.min(72, (fondo - (B.y0 + 140)) / Math.max(1, n0 - 1));
  const alto = clamp(paso - 8, 38, 54);
  columna(centro, COLX.centro, FW.centro, B.y0 + 58, paso);
  columna(izq, COLX.izq, FW.izq, B.y0 + 58, paso);
  const nDer = der.reduce((a, k) => a + (porClase.get(k)?.length ?? 0), 0);
  const pasoD = Math.min(72, (fondo + 10 - (B.y0 + 58) - der.length * 100) / Math.max(1, nDer - 1));
  let y = B.y0 + 58;
  for (const k of der) { columna(k, COLX.der, FW.der, y, pasoD); y += 82 + (porClase.get(k)?.length ?? 0) * pasoD + 22; }
  const aristas: Arista[] = [];
  hechos.forEach(([s, r, o], i) => {
    const ri = rels.findIndex((q) => q[0] === r); if (ri < 0 || !nodos.has(s) || !nodos.has(o)) return;
    aristas.push({ de: s, a: o, rel: r, color: COLORES_REL[ri % COLORES_REL.length], t: m.hechos + i * DT, k: i });
  });
  return { clases, rels, encabezados, nodos, aristas, colorClase, alto };
}

// ------------------------------------------------------------------ objetos
function corcho(c: Ctx, t: number) {
  const { x0, x1, y0, y1 } = B;
  sombra(c, x0 - 18, y0 - 18, x1 - x0 + 36, y1 - y0 + 36, 10, .55, 0, 24, 6, 5);
  const mg = c.createLinearGradient(0, y0, 0, y1); mg.addColorStop(0, "#7a5434"); mg.addColorStop(1, "#4f3420");
  c.fillStyle = mg; rr(c, x0 - 18, y0 - 18, x1 - x0 + 36, y1 - y0 + 36, 10); c.fill();
  const cg = c.createLinearGradient(x0, y0, x1, y1); cg.addColorStop(0, "#b98a58"); cg.addColorStop(1, "#9c6f43");
  c.fillStyle = cg; c.fillRect(x0, y0, x1 - x0, y1 - y0);
  for (let i = 0; i < 900; i++) {                                                  // el grano del corcho
    const x = x0 + azar(i) * (x1 - x0), y = y0 + azar(i + 999) * (y1 - y0), r = 1 + azar(i + 77) * 2.4;
    c.fillStyle = azar(i + 5) > .5 ? "rgba(70,40,18,0.28)" : "rgba(240,205,150,0.22)"; c.fillRect(x, y, r, r);
  }
  const lz = c.createRadialGradient(540 + 60 * vaiven(t, 13), y0 + 160, 60, 540, y0 + 200, 700);
  lz.addColorStop(0, "rgba(255,226,180,0.16)"); lz.addColorStop(1, "rgba(0,0,0,0.18)");
  c.fillStyle = lz; c.fillRect(x0, y0, x1 - x0, y1 - y0);
}
function chincheta(c: Ctx, x: number, y: number, color = "#c8433a") {
  c.fillStyle = "rgba(0,0,0,0.35)"; c.beginPath(); c.ellipse(x + 4, y + 5, 9, 6, 0, 0, 6.2832); c.fill();
  const g = c.createRadialGradient(x - 3, y - 3, 1, x, y, 10); g.addColorStop(0, "#fff"); g.addColorStop(.3, color); g.addColorStop(1, "#3a1410");
  c.fillStyle = g; c.beginPath(); c.arc(x, y, 9, 0, 6.2832); c.fill();
}
/** Una ficha clavada: texto en sans, franja del color de su clase. */
function ficha(c: Ctx, p: Pose, w: number, txt: string, color: string, o: { encabezado?: boolean; brillo?: number; h?: number } = {}) {
  if (p.a <= .003) return;
  const h = o.encabezado ? 62 : o.h ?? 54;
  c.save(); c.globalAlpha *= p.a; c.translate(p.x, p.y); c.rotate(p.rot); c.scale(p.s, p.s);
  const b = o.brillo ?? 0;
  if (b > .01) { const gl = c.createRadialGradient(0, 0, 20, 0, 0, w * .9); gl.addColorStop(0, `rgba(255,214,140,${(.55 * b).toFixed(3)})`); gl.addColorStop(1, "rgba(255,214,140,0)"); c.fillStyle = gl; c.fillRect(-w, -w * .7, 2 * w, 1.4 * w); }
  sombra(c, -w / 2, -h / 2, w, h, 6, .45, 3, 10, 4, 3);
  c.fillStyle = o.encabezado ? color : "#f5f0e4"; rr(c, -w / 2, -h / 2, w, h, 6); c.fill();
  if (!o.encabezado) { c.fillStyle = color; rr(c, -w / 2, -h / 2, 12, h, 6); c.fill(); }
  if (b > .01) { c.strokeStyle = `rgba(255,190,80,${b.toFixed(3)})`; c.lineWidth = 4; rr(c, -w / 2 - 3, -h / 2 - 3, w + 6, h + 6, 8); c.stroke(); }
  c.fillStyle = o.encabezado ? "#fff8ee" : COL.TINTA; c.font = o.encabezado ? fs(34) : fa(Math.round(28 * h / 54), 600);
  c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(txt, 6, 2, w - 30);
  chincheta(c, 0, -h / 2 + 2, o.encabezado ? "#e9e2d0" : color);
  c.restore();
}
/** Un hilo de estambre entre dos fichas, con su comba. `u` = cuánto se ha tendido. */
function hilo(c: Ctx, a: [number, number], b: [number, number], u: number, color: string, alfa = 1, luz = -1) {
  if (u <= .003 || alfa <= .003) return;
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 + 16 + Math.abs(b[1] - a[1]) * .06;
  const pt = (k: number): [number, number] => [(1 - k) * (1 - k) * a[0] + 2 * (1 - k) * k * mx + k * k * b[0], (1 - k) * (1 - k) * a[1] + 2 * (1 - k) * k * my + k * k * b[1]];
  c.save(); c.globalAlpha *= alfa; c.lineCap = "round";
  for (const [ancho, col] of [[6, "rgba(0,0,0,0.3)"], [4, color]] as [number, string][]) {
    c.strokeStyle = col; c.lineWidth = ancho; c.beginPath();
    for (let i = 0; i <= 24; i++) { const [x, y] = pt(u * i / 24); if (i === 0) c.moveTo(x + (ancho > 4 ? 2 : 0), y + (ancho > 4 ? 3 : 0)); else c.lineTo(x + (ancho > 4 ? 2 : 0), y + (ancho > 4 ? 3 : 0)); }
    c.stroke();
  }
  c.fillStyle = color; c.beginPath(); c.arc(a[0], a[1], 6, 0, 6.2832); c.fill();
  if (u >= 1) { c.beginPath(); c.arc(b[0], b[1], 6, 0, 6.2832); c.fill(); }
  if (luz >= 0 && luz <= 1) {                                                       // una chispa que recorre el hilo
    const [x, y] = pt(luz); const g = c.createRadialGradient(x, y, 2, x, y, 30);
    g.addColorStop(0, "rgba(255,240,200,0.95)"); g.addColorStop(1, "rgba(255,200,120,0)"); c.fillStyle = g; c.fillRect(x - 30, y - 30, 60, 60);
  }
  c.restore();
}
/** El rollo del chat y la tira que baja a la máquina. `avance` en px; `largo` 0..1 de la tira desenrollada. */
function rollo(c: Ctx, t: number, avance: number, largo: number, chat: string[], nMsg: string, lee: number) {
  const x0 = 320, x1 = 760, y0 = ROLLO_Y + 22, y1 = lerp(y0, PLAT + 10, largo);
  if (y1 > y0 + 2) {
    c.save(); c.beginPath(); c.rect(x0, y0, x1 - x0, y1 - y0); c.clip();
    c.fillStyle = "#f3eee2"; c.fillRect(x0, y0, x1 - x0, y1 - y0);
    c.font = fm(22); c.textAlign = "left"; c.textBaseline = "alphabetic";
    const paso = 40, n = chat.length, i0 = Math.floor((avance - 40) / paso);
    for (let i = i0; i < i0 + Math.ceil((y1 - y0) / paso) + 3; i++) {
      const y = y1 - 14 - (i * paso - avance); if (y < y0 - 10 || y > y1 + 30) continue;
      let s = chat[((i % n) + n) % n]; const dp = s.indexOf(":");
      while (c.measureText(s).width > x1 - x0 - 50 && s.length > 4) s = s.slice(0, -2);
      if (s !== chat[((i % n) + n) % n]) s = s.trimEnd() + "…";
      c.fillStyle = "#8a3a26"; c.fillText(s.slice(0, dp + 1), x0 + 26, y);
      const w0 = c.measureText(s.slice(0, dp + 1)).width;
      c.fillStyle = COL.TINTA; c.fillText(s.slice(dp + 1), x0 + 26 + w0, y);
    }
    c.fillStyle = "rgba(60,40,20,0.25)"; for (let y = y0 + ((avance * 1) % 28); y < y1; y += 28) { c.fillRect(x0 + 8, y, 6, 6); c.fillRect(x1 - 14, y, 6, 6); }
    const sg = c.createLinearGradient(0, y0, 0, y0 + 40); sg.addColorStop(0, "rgba(40,30,20,0.4)"); sg.addColorStop(1, "rgba(40,30,20,0)"); c.fillStyle = sg; c.fillRect(x0, y0, x1 - x0, 40);
    c.restore();
    if (lee > .01) {                                                                // la cabeza que lee, justo antes de entrar
      const yl = y1 - 34; c.save(); c.globalAlpha *= lee;
      const g = c.createLinearGradient(0, yl - 16, 0, yl + 16); g.addColorStop(0, "rgba(255,90,60,0)"); g.addColorStop(.5, `rgba(255,90,60,${(.45 + .2 * Math.sin(t * 20)).toFixed(3)})`); g.addColorStop(1, "rgba(255,90,60,0)");
      c.fillStyle = g; c.fillRect(x0 - 10, yl - 16, x1 - x0 + 20, 32); c.restore();
    }
  }
  // el rollo
  const r = 30, gx = c.createLinearGradient(0, ROLLO_Y - r, 0, ROLLO_Y + r);
  gx.addColorStop(0, "#fffaf0"); gx.addColorStop(.55, "#e6dcc6"); gx.addColorStop(1, "#a99a7e");
  c.fillStyle = "#3a3026"; rr(c, x0 - 34, ROLLO_Y - 12, 24, 24, 5); c.fill(); rr(c, x1 + 10, ROLLO_Y - 12, 24, 24, 5); c.fill();
  sombra(c, x0 - 6, ROLLO_Y - r, x1 - x0 + 12, 2 * r, r, .45, 0, 10, 4, 3);
  c.fillStyle = gx; rr(c, x0 - 6, ROLLO_Y - r, x1 - x0 + 12, 2 * r, r); c.fill();
  c.fillStyle = COL.TINTA; c.font = fm(24, true); c.textAlign = "center"; c.textBaseline = "middle";
  c.fillText(`CHAT · ${nMsg} MENSAJES`, 540, ROLLO_Y + 1);
}
/** El contador de latón de los tokens que el modelo leyó. */
function contador(c: Ctx, t: number, valor: number, etiqueta: string, nota: string, alfa = 1) {
  if (alfa <= .003) return;
  c.save(); c.globalAlpha *= alfa;
  const [x, y] = CONT, w = 236, h = 92, n = 5, dw = 38, dh = 58;
  c.fillStyle = COL.LUZ; c.font = fa(28, 600); c.textAlign = "center"; c.textBaseline = "alphabetic"; c.fillText(etiqueta, x, y - h / 2 - 16);
  sombra(c, x - w / 2, y - h / 2, w, h, 12, .5, 0, 14, 5, 3);
  const g = c.createLinearGradient(0, y - h / 2, 0, y + h / 2); g.addColorStop(0, "#d9b46a"); g.addColorStop(.5, "#a5803c"); g.addColorStop(1, "#6e5426");
  c.fillStyle = g; rr(c, x - w / 2, y - h / 2, w, h, 12); c.fill();
  const vx = x - (n * dw) / 2;
  c.fillStyle = "#14110d"; rr(c, vx - 6, y - dh / 2 - 4, n * dw + 12, dh + 8, 6); c.fill();
  c.save(); c.beginPath(); c.rect(vx, y - dh / 2, n * dw, dh); c.clip();
  c.font = fm(40, true); c.textAlign = "center"; c.textBaseline = "middle";
  for (let i = 0; i < n; i++) {
    const p10 = Math.pow(10, i), base = Math.floor(valor / p10) % 10;
    const rueda = base + (i === 0 ? valor % 1 : clamp((valor % p10) - (p10 - 1)));
    const d = Math.floor(rueda), f = rueda - d, cx = vx + (n - 1 - i) * dw + dw / 2;
    c.fillStyle = i % 2 ? "#f1ead8" : "#e6dcc4"; c.fillRect(cx - dw / 2 + 1, y - dh / 2, dw - 2, dh);
    c.fillStyle = COL.TINTA;
    c.fillText(String(d % 10), cx, y + 2 - f * dh); c.fillText(String((d + 1) % 10), cx, y + 2 + (1 - f) * dh);
  }
  const sh = c.createLinearGradient(0, y - dh / 2, 0, y + dh / 2); sh.addColorStop(0, "rgba(0,0,0,0.45)"); sh.addColorStop(.3, "rgba(0,0,0,0)"); sh.addColorStop(.7, "rgba(0,0,0,0)"); sh.addColorStop(1, "rgba(0,0,0,0.45)");
  c.fillStyle = sh; c.fillRect(vx, y - dh / 2, n * dw, dh);
  c.restore();
  if (nota) { c.fillStyle = "#e8b27a"; c.font = fa(30, 600); c.textAlign = "center"; c.fillText(nota, x - 10, y + h / 2 + 44); }
  c.restore();
}
/** Un papelito clavado con una pregunta. */
function papelito(c: Ctx, x: number, y: number, rot: number, titulo: string, txt: string, a: number) {
  if (a <= .003) return;
  c.save(); c.globalAlpha *= a; c.translate(x, y + (1 - a) * -30); c.rotate(rot);
  c.font = fa(26); const ls = envuelve(c, txt, 340), w = 390, h = 66 + ls.length * 34;
  sombra(c, -w / 2, -h / 2, w, h, 6, .45, 4, 12, 4, 3);
  c.fillStyle = "#fbf3c8"; rr(c, -w / 2, -h / 2, w, h, 6); c.fill();
  c.fillStyle = COL.ACENTO; c.font = fm(24, true); c.textAlign = "left"; c.textBaseline = "alphabetic"; c.fillText(titulo, -w / 2 + 22, -h / 2 + 38);
  c.fillStyle = COL.TINTA; c.font = fa(26); ls.forEach((l, i) => c.fillText(l, -w / 2 + 22, -h / 2 + 74 + i * 34));
  chincheta(c, 0, -h / 2 + 4);
  c.restore();
}

// ------------------------------------------------------------------ la escena
export function a18(c: Ctx, t: number, g: any) {
  const m = { ...M0, ...(g.m ?? {}) }, X = { ...TXT0, ...(g.txt ?? {}) };
  const tramo = t < m.t2 ? 1 : t < m.t3 ? 2 : 3;
  const cps = g.cps_resp ?? 26, lp = (s: string) => s.length / cps;
  const chat: string[] = X.chat, tokC = numero(X.tokChat), tokG = numero(X.tokGrafo);
  const T = arma(X, m);
  const finHechos = m.hechos + DT * X.hechos.length;

  // ---- la comanda de la consulta (tramo 3)
  const LC: Linea[] = [{ txt: X.pregunta, t: -9, tipo: "fija", color: COL.TINTA }, { txt: X.pide, t: m.pide, color: COL.ACENTO, cps },
    { txt: X.sello1, t: m.recibe, tipo: "sello", color: COL.VERDE }, { txt: X.sello2, t: m.recibe + .5, tipo: "sello", color: COL.VERDE },
    { txt: X.respuesta, t: m.contesta, cps }] as Linea[];
  const md = mide(c, t, LC), pc = poseMaq(md);

  // ---- cámara (mundo)
  const hz: string[] | undefined = X.hechoZoom, hzA = hz ? T.nodos.get(hz[0]) : undefined, hzB = hz ? T.nodos.get(hz[2]) : undefined;
  const zoomKeys = (m.zoomHecho > 0 && hzA && hzB ? [[m.zoomHecho - .2, 1, 1.5, (hzA.x + hzB.x) / 2, (hzA.y + hzB.y) / 2 + 40],
    [m.zoomHecho + 3, 1.2, .93, 540, 735]] : []) as [number, number, number, number, number][];
  const CAM: [number, number, number, number, number][] = [                       // t, duración, z, x, y
    [0, 0, 1, 545, 1250],
    [m.mundo + .5, 1.2, 1.1, 545, 1250], [m.pregunta2 - .2, .8, 1.12, 545, 1190], [m.lee2 + .6, 1, 1.1, 545, 1250],
    [m.t2, .6, .82, 540, 1010], [m.ontologia + 1.6, 1.2, .93, 540, 760], [m.hechos + 3, 2.5, .95, 540, 735], [m.guarda - .2, 1.2, .82, 540, 1010], ...zoomKeys,
    [m.t3, 0, 1.12, 580, 1280], [m.pide - .3, .8, 1.42, 540, 1270], [m.consulta - .3, 1, .95, 540, 700],
    [m.consulta + 2.6, 1, 1.1, 650, 1330], [m.recibe - .4, .8, 1.42, 540, 1270],
    ...(m.final > 0 ? [[m.final, 1.2, .93, 540, 735]] : []) as [number, number, number, number, number][], [m.sale, 1, 1, 560, 1100],
  ];
  let z = 1, cx = 540, cy = 880;
  for (const [t0, d, zz, xx, yy] of CAM) { const k = d ? smooth(prog(t, t0, t0 + d)) : t >= t0 ? 1 : 0; z = lerp(z, zz, k); cx = lerp(cx, xx, k); cy = lerp(cy, yy, k); }
  z *= 1 + .012 * vaiven(t, 7.3); cx += 8 * vaiven(t, 9.1, 1); cy += 10 * vaiven(t, 11.3, 2);

  c.save();
  c.beginPath(); c.rect(0, 290, 1080, 1172); c.clip();
  mostrador(c, t, 1, 540, 900);
  c.setTransform(z, 0, 0, z, 540 - cx * z, 876 - cy * z);

  // ---- el corcho, con lo que ya está clavado
  corcho(c, t);
  const sale = (t0: number, d = .55) => (tramo === 1 ? 0 : tramo === 3 ? 1 : prog(t, t0, t0 + d));
  const DESDE: Pose = { x: 540, y: PLAT - 40, s: .7, rot: .05, a: 1 };
  const volando: (() => void)[] = [];
  // consulta: qué se enciende
  const inicio = X.consulta as string;
  const fase1 = T.aristas.filter((e) => e.de === inicio || e.a === inicio);
  const vecinos = new Set(fase1.map((e) => (e.de === inicio ? e.a : e.de)));
  const fase2 = T.aristas.filter((e) => !fase1.includes(e) && (vecinos.has(e.de) || vecinos.has(e.a)));
  const prendidos = new Set<string>([inicio, ...vecinos, ...fase2.map((e) => e.a), ...fase2.map((e) => e.de)]);
  const enc = tramo === 3 ? smooth(prog(t, m.consulta, m.consulta + .5)) * (1 - smooth(prog(t, m.sale - .5, m.sale))) : 0;
  // por relación (como `busca`): cada relación pedida se enciende entera; desde `elige` solo queda la respuesta
  const relsQ: string[] = X.consultaRels ?? [], porRel = relsQ.length > 0;
  const clave = (a: string, r: string, b: string) => `${a}|${r}|${b}`;
  const resp = new Set<string>((X.respuestaFlechas ?? []).map((q: string[]) => clave(q[0], q[1], q[2])));
  const t0Rel = (r: string) => m.consulta + .3 + .8 * relsQ.indexOf(r);
  const elige = tramo === 3 && m.elige > 0 ? smooth(prog(t, m.elige, m.elige + .6)) : 0;
  const luz1 = tramo === 3 ? prog(t, m.consulta + .3, m.consulta + 1.1) : 0, luz2 = tramo === 3 ? prog(t, m.consulta + 1.2, m.consulta + 2.0) : 0;
  const punta = (n: Nodo, hacia: number): [number, number] => [n.x + (hacia > n.x ? n.w / 2 : -n.w / 2), n.y + 4];
  const dibujaHilos = (lista: Arista[], soloPrendidos: boolean) => {
    for (const e of lista) {
      const a = T.nodos.get(e.de)!, b = T.nodos.get(e.a)!;
      const u = tramo === 1 ? 0 : tramo === 3 ? 1 : smooth(prog(t, e.t + .45, e.t + .8));
      const f1 = fase1.includes(e), f2 = fase2.includes(e), lit = f1 || f2;
      if (soloPrendidos && !lit) continue;
      const lz = soloPrendidos ? (f1 ? luz1 : luz2) : -1;
      const uu = soloPrendidos ? (f1 ? luz1 : luz2) : u;
      hilo(c, punta(a, b.x), punta(b, a.x), uu, e.color, 1, lz > 0 && lz < 1 ? lz : -1);
    }
  };
  dibujaHilos(T.aristas, false);
  for (const h of T.encabezados) {
    const u = sale(h.t), dest: Pose = { x: h.x, y: h.y, s: 1, rot: 0, a: 1 };
    if (tramo === 2 && u > 0 && u < 1) volando.push(() => ficha(c, vuela(DESDE, dest, u, -120), h.w, h.clase, h.color, { encabezado: true }));
    else if (u >= 1) ficha(c, dest, h.w, h.clase, h.color, { encabezado: true });
  }
  for (const n of T.nodos.values()) {
    const u = sale(n.t), dest: Pose = { x: n.x, y: n.y, s: 1, rot: (azar(n.x + n.y) - .5) * .05, a: 1 };
    if (tramo === 2 && u > 0 && u < 1) volando.push(() => ficha(c, vuela(DESDE, dest, u, -120), n.w, n.texto, n.color, { h: T.alto }));
    else if (u >= 1) ficha(c, dest, n.w, n.texto, n.color, { h: T.alto });
  }
  // la leyenda: un estambre por relación
  c.font = fm(24, true);
  let lx = B.x0 + 40, ly = B.y1 - 96;
  const lugar = T.rels.map(([nombre]) => {
    const w = c.measureText(nombre).width + 100;
    if (lx + w > B.x1 - 20) { lx = B.x0 + 40; ly += 58; }
    const r = { x: lx, y: ly }; lx += w + 22; return r;
  });
  T.rels.forEach(([nombre], k) => {
    const u = sale(m.relaciones + .6 * k), { x, y } = lugar[k];
    const dibuja = (p: Pose) => {
      c.save(); c.globalAlpha *= p.a; c.translate(p.x, p.y); c.scale(p.s, p.s);
      c.font = fm(24, true); const tw = c.measureText(nombre).width, w = tw + 100;
      sombra(c, -10, -26, w, 52, 6, .4, 3, 8, 3, 3);
      c.fillStyle = "#f5f0e4"; rr(c, -10, -26, w, 52, 6); c.fill();
      c.strokeStyle = COLORES_REL[k % COLORES_REL.length]; c.lineWidth = 5; c.lineCap = "round"; c.beginPath();
      for (let i = 0; i <= 12; i++) { const xx = 6 + i * 5, yy = 4 * Math.sin(i * 1.3 + t * 2); if (i === 0) c.moveTo(xx, yy); else c.lineTo(xx, yy); }
      c.stroke();
      c.fillStyle = COL.TINTA; c.textAlign = "left"; c.textBaseline = "middle"; c.fillText(nombre, 78, 2);
      c.restore();
    };
    const dest: Pose = { x, y, s: 1, rot: 0, a: 1 };
    if (tramo === 2 && u > 0 && u < 1) volando.push(() => dibuja(vuela(DESDE, dest, u, -100)));
    else if (u >= 1) dibuja(dest);
  });
  // un hecho de cerca: la flecha con su nombre
  const zH = tramo === 2 && m.zoomHecho > 0 ? smooth(prog(t, m.zoomHecho, m.zoomHecho + .5)) * (1 - smooth(prog(t, m.zoomHecho + 3.2, m.zoomHecho + 3.7))) : 0;
  const eZ = hz ? T.aristas.find((q) => q.de === hz[0] && q.rel === hz[1] && q.a === hz[2]) : undefined;
  if (zH > .003 && hzA && hzB && eZ) {
    c.fillStyle = `rgba(14,10,6,${(.45 * zH).toFixed(3)})`; c.fillRect(B.x0, B.y0, B.x1 - B.x0, B.y1 - B.y0);
    c.save(); c.globalAlpha = zH;
    const pa = punta(hzA, hzB.x), pb = punta(hzB, hzA.x);
    hilo(c, pa, pb, 1, eZ.color, 1, (t * .7) % 1);
    ficha(c, { x: hzA.x, y: hzA.y, s: 1.04, rot: 0, a: 1 }, hzA.w, hzA.texto, hzA.color, { brillo: zH, h: T.alto });
    ficha(c, { x: hzB.x, y: hzB.y, s: 1.04, rot: 0, a: 1 }, hzB.w, hzB.texto, hzB.color, { brillo: zH, h: T.alto });
    const mx = (pa[0] + pb[0]) / 2, my = (pa[1] + pb[1]) / 2 + 8 + Math.abs(pb[1] - pa[1]) * .03;
    c.font = fm(26, true); const tw = c.measureText(eZ.rel).width + 30, k = aparece(t, m.zoomHecho + .6, .3);
    c.globalAlpha = zH * k; c.fillStyle = eZ.color; rr(c, mx - tw / 2, my - 23 - (1 - k) * 8, tw, 46, 8); c.fill();
    c.fillStyle = "#fff8ee"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(eZ.rel, mx, my + 1 - (1 - k) * 8);
    c.restore();
  }
  // la consulta: el resto se apaga y el camino se enciende
  if (enc > .003 && porRel) {
    c.fillStyle = `rgba(14,10,6,${(.55 * enc).toFixed(3)})`; c.fillRect(B.x0, B.y0, B.x1 - B.x0, B.y1 - B.y0);
    c.save(); c.globalAlpha = enc;
    const brillo = new Map<string, number>(), esResp = new Map<string, boolean>();
    for (const e of T.aristas) {
      if (!relsQ.includes(e.rel)) continue;
      const a = T.nodos.get(e.de)!, b = T.nodos.get(e.a)!, t0 = t0Rel(e.rel), u = smooth(prog(t, t0, t0 + .7));
      const r = resp.has(clave(e.de, e.rel, e.a)), alfa = r ? 1 : 1 - .78 * elige;
      const luz = u > 0 && u < 1 ? u : r && elige > .5 ? (t * .5) % 1 : -1;
      hilo(c, punta(a, b.x), punta(b, a.x), u, e.color, alfa, luz);
      const k = smooth(prog(t, t0 + .5, t0 + .8));
      for (const n of [e.de, e.a]) { brillo.set(n, Math.max(brillo.get(n) ?? 0, k * alfa)); if (r) esResp.set(n, true); }
    }
    for (const n of T.nodos.values()) {
      const k = brillo.get(n.nombre) ?? 0; if (k <= .003) continue;
      const kk = esResp.get(n.nombre) ? Math.max(k, elige) : k;
      ficha(c, { x: n.x, y: n.y, s: 1 + .04 * kk, rot: 0, a: .35 + .65 * kk }, n.w, n.texto, n.color, { brillo: kk, h: T.alto });
    }
    c.restore();
  } else if (enc > .003) {
    c.fillStyle = `rgba(14,10,6,${(.55 * enc).toFixed(3)})`; c.fillRect(B.x0, B.y0, B.x1 - B.x0, B.y1 - B.y0);
    c.save(); c.globalAlpha = enc;
    dibujaHilos(T.aristas, true);
    for (const n of T.nodos.values()) {
      if (!prendidos.has(n.nombre)) continue;
      const k = n.nombre === inicio ? smooth(prog(t, m.consulta, m.consulta + .4)) : vecinos.has(n.nombre) ? smooth(prog(t, m.consulta + 1.0, m.consulta + 1.3)) : smooth(prog(t, m.consulta + 1.9, m.consulta + 2.2));
      ficha(c, { x: n.x, y: n.y, s: 1 + .04 * k, rot: 0, a: .35 + .65 * k }, n.w, n.texto, n.color, { brillo: k, h: T.alto });
    }
    c.restore();
  }

  // ---- el rollo del chat y la tira que pasa por la máquina
  const L = 1400;
  let avance = 0, largo = 1, lee = 0;
  if (tramo === 1) {
    const r1 = prog(t, m.lee1, m.lee1 + 3), rb = prog(t, m.lee2, m.lee2 + .5), r2 = prog(t, m.lee2 + .5, m.lee2 + 3.5);
    avance = t < m.lee2 ? L * ease.inOutSine(r1) : rb < 1 ? L * (1 - ease.inOutCubic(rb)) : L * ease.inOutSine(r2);
    largo = smooth(prog(t, m.mundo - .2, m.mundo + .8));
    lee = (r1 > 0 && r1 < 1) || (r2 > 0 && r2 < 1) ? 1 : 0;
  } else if (tramo === 2) {
    const r = prog(t, m.ontologia, finHechos);
    avance = L * 1.6 * r; largo = 1 - smooth(prog(t, m.guarda, m.guarda + .9)); lee = r > 0 && r < 1 ? 1 : 0;
  } else largo = 0;
  rollo(c, t, avance, largo, chat, X.nMensajes, lee);

  // ---- la comanda, la máquina y el contador
  if (tramo === 3) comandaV(c, { ...pc, a: aparece(t, m.t3, .5) }, t, LC, md, "consulta");
  const golpes: [number, number][] = [[m.lee1, m.lee1 + 3], [m.lee2 + .5, m.lee2 + 3.5], [m.ontologia - .2, m.ontologia + .65 * T.clases.length],
    [m.relaciones - .2, m.relaciones + .6 * T.rels.length], [m.hechos, finHechos], [m.pide, m.pide + lp(X.pide)], [m.contesta, m.contesta + lp(X.respuesta)]];
  maquina(c, MAQ[0], MAQ[1], .8, t, { rotulo: "MODELO", golpes });
  let valor = 0, etiqueta = X.etqLee ?? "tokens leídos", nota = "";
  if (tramo === 1) { valor = tokC * (ease.inOutSine(prog(t, m.lee1, m.lee1 + 3)) + ease.inOutSine(prog(t, m.lee2 + .5, m.lee2 + 3.5))); nota = t > m.lee2 + .5 ? `+${X.tokChat} cada vez` : ""; }
  else if (tramo === 2) {
    const finOnto = m.relaciones + .6 * T.rels.length;
    valor = (X.lecturasArma ?? 1) === 2 ? tokC * (ease.inOutSine(prog(t, m.ontologia, finOnto)) + ease.inOutSine(prog(t, m.hechos, finHechos)))
      : tokC * ease.inOutSine(prog(t, m.ontologia, finHechos));
    etiqueta = X.etqArma ?? "leerlo una vez"; nota = X.notaArma ?? "";
  }
  else { valor = tokG * ease.outCubic(prog(t, m.consulta, m.consulta + 1.4)); etiqueta = X.etqConsulta ?? "esta pregunta"; nota = X.notaConsulta ?? `releer el chat: ${X.tokChat}`; }
  const aCont = tramo === 3 ? smooth(prog(t, m.consulta + 1.4, m.consulta + 2.0)) * (1 - smooth(prog(t, m.recibe - .7, m.recibe - .3))) : 1;
  contador(c, t, valor, etiqueta, nota, aCont);

  // ---- los papelitos de las preguntas (tramo 1)
  if (tramo === 1) {
    const q = X.pregunta.replace(/^[^:]{1,20}:\s*/, "");
    papelito(c, 262, 935, -.04, "pregunta 1", q, aparece(t, m.mundo + .3, .4));
    papelito(c, 818, 935, .05, "pregunta 2", X.pregunta2, aparece(t, m.pregunta2, .4));
  }
  for (const f of volando) f();

  // ---- el teléfono (en pantalla)
  c.setTransform(1, 0, 0, 1, 0, 0);
  const msgs: Msg[] = chat.map((s, i) => ({ de: s.startsWith("Migajón") ? "negocio" as const : "cliente" as const, txt: s, t: m.msg + .1 * i, hora: X.hora }));
  msgs.push({ de: "cliente", txt: X.pregunta, t: m.pregunta, hora: X.hora },
    { de: "negocio", txt: X.respuesta, t: m.sale + 1, escribe: Math.max(.8, m.sale + 1 - m.puntos), hora: X.hora });
  const vis = (1 - smooth(prog(t, m.mundo - .4, m.mundo + .4))) + smooth(prog(t, m.sale, m.sale + .8));
  c.fillStyle = `rgba(10,11,14,${(.72 * clamp(vis)).toFixed(3)})`; c.fillRect(0, 290, 1080, 1172);
  const bzz = (t0: number) => (t > t0 && t < t0 + .5 ? Math.sin((t - t0) * 70) * .022 * (1 - (t - t0) / .5) : 0);
  const vib = bzz(m.pregunta) + bzz(m.pregunta + .75);
  const k1 = smooth(prog(t, .12, 2.82)), k2 = t < m.t2 ? smooth(prog(t, m.puntos + .3, m.mundo - .3)) : 1;
  // la pregunta llega ABAJO del historial: el acercamiento se centra ahí (en la clase 1 era el único mensaje, arriba)
  const zT = lerp(lerp(1.62, 1.1, k1), 1, k2), cyT = lerp(lerp(1120, 980, k1), 876, k2);
  const tx0 = 540 + 6 * vaiven(t, 6.1) + 900 * vib, ty0 = lerp(300, 870, vis) + 8 * vaiven(t, 4.7, 1);
  const tx = 540 + (tx0 - 540) * zT, ty = 876 + (ty0 - cyT) * zT, ts = lerp(.42, 1, vis) * zT;
  const rot = .012 * vaiven(t, 5.3, 2) + vib;
  telefono(c, tx, ty, ts, t, msgs, { alfa: .05 + .95 * vis, rot });
  // el contador de mensajes que llegan
  const cuenta = Math.round(numero(X.nMensajes) * ease.outCubic(prog(t, m.msg, m.msg + .1 * chat.length + .4)));  // historial ya puesto: el total
  const ab = clamp(vis) * (tramo === 3 ? 0 : 1);
  if (ab > .003 && t > m.msg) {
    c.save(); c.globalAlpha = ab; c.font = fa(32, 700); const txt = `${cuenta} mensajes`, w = c.measureText(txt).width + 44;
    const bx = tx + 300 * ts - w + 20, by = ty - 560 * ts - 10;
    c.fillStyle = COL.ACENTO; rr(c, bx, by, w, 56, 28); c.fill();
    c.fillStyle = "#fff8ee"; c.textAlign = "left"; c.textBaseline = "middle"; c.fillText(txt, bx + 22, by + 29);
    c.restore();
  }

  // ---- letreros
  if (tramo === 1) placa(c, t, "cada pregunta relee todo", m.lee2 + .6, m.fin1 + 1, 56, 350);
  if (tramo === 2) { placa(c, t, X.placaOnto ?? "el modelo propone las clases", m.ontologia + .3, m.hechos - .3); placa(c, t, X.placaHechos ?? "y saca los hechos", m.hechos + .4, m.guarda, 56, 400); }
  if (tramo === 3) placa(c, t, "contesta sin releer el chat", m.consulta + .6, m.consulta + 3.6, 56, 400);
  bordes(c);
  c.restore();
}
