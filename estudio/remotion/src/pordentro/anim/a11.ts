// Clase 11 · Un equipo de agentes. Luis escribe que ya le pagó a Lucía, la dueña, en efectivo. Primero, UN mostrador
// saturado: la máquina de escribir (el modelo) con todas las herramientas amontonadas alrededor; duda entre todas, pide
// `registra_pago` y anota el pago de oídas, sin que nadie lo confirme. Luego, DOS estaciones: el mismo modelo dos veces,
// cada uno con su propia hoja. Miga se queda con pocas herramientas y una nueva que es otro agente (`pregunta_a_cobranza`);
// la Cobranza empieza con una hoja limpia, tiene sus dos herramientas y una sola regla (un pago en efectivo cuenta hasta
// que Lucía lo confirma); consulta, NO anota, y regresa una sola línea. Miga contesta.
// (Así es `lecciones/11_equipo.py`: TODAS = 9 herramientas; Miga = catalogo, disponibilidad, levanta_pedido y
//  pregunta_a_cobranza; Cobranza = pendientes_de_pago y registra_pago + REGLA. La variante «28 políticas» no se dibuja.)
//
// TRAMOS (entre uno y otro el montaje enseña capturas; todo sale de t y de g.m):
//   1 · el mostrador saturado .. m.msg − .3     → m.oidas + 2.6     (mensaje, todas las herramientas, anota de oídas)
//   2 · dos estaciones ........ m.separa − .3  → m.contesta2 + len(resp)/26 + .8   (encargo, hoja limpia, una regla)
//   3 · cierre ................ m.final − 1    → m.fin             (el teléfono con la respuesta)
// MARCAS (g.m), en segundos absolutos del video:
//   msg llega el mensaje (el teléfono vibra dos veces; la cámara se aleja desde el cuadro 0) · puntos «escribiendo…»
//   tarde la cámara se acerca al mensaje · regla0 / forma1 letreros: la regla de la casa; la primera forma · mesa1 la comanda cae en la máquina y aparecen todas las herramientas · duda la luz salta entre
//   herramientas (7 por segundo) hasta pide1 + .4 · pide1 teclea X.pide1 · recibe1 cae el sello de registra_pago
//   oidas cae el sello «DE OÍDAS» · separa las herramientas se reparten y aparece la segunda estación (1.4 s)
//   mesa2 cae la comanda nueva en la máquina de Miga · pide2 Miga teclea X.pide2 (le pasa el asunto a la cobranza)
//   encarga la hoja de la Cobranza vuela de una estación a otra (1.4 s) · pide3 la Cobranza teclea X.pide3
//   recibe3 cae su sello · contesta3 la Cobranza teclea su respuesta · regresa su línea vuela de vuelta (1.35 s) y cae
//   como sello en la hoja de Miga · contesta2 Miga teclea la respuesta · final sube el teléfono; la respuesta llega en
//   final + .8 · junta (antes de final) la cámara se aleja a las dos estaciones · fin
// TEXTOS (g.txt): quien, hora, msg, pide1, sello1, pide2 (lo que Miga le pide a la cobranza), encargo (lo que recibe la
//   Cobranza), regla (su prompt), pide3, sello3, respC (lo que contesta la Cobranza), selloC (esa línea, corta, como sello
//   en Miga; un sello cabe entero hasta ~24 caracteres), resp; y las listas de herramientas: todas, miga, agente (el nombre de la herramienta que es otro agente),
//   cobranza. Los conteos de los letreros salen de esas listas.
// SONIDOS, para P.grafico(..., sonidos={...}):
//   burbujas: [m.msg, m.final + .8]
//   maquina:  [[m.pide1, m.pide1 + len(pide1)/26], [m.pide2, m.pide2 + len(pide2)/26], [m.pide3, m.pide3 + len(pide3)/26],
//              [m.contesta3, m.contesta3 + len(respC)/26], [m.contesta2, m.contesta2 + len(resp)/26]]
//   fichas:   la luz que salta: m.duda + k/7 para k = 0, 1, … mientras sea < m.pide1 + .4
//   sellos:   [m.recibe1, m.oidas, m.recibe3, m.regresa + 1.35]
//   vuelos:   [m.mesa1, m.separa, m.mesa2, m.encarga, m.regresa]
//   tarjetas: [m.mesa1 + .3, m.separa + 1.2]          (aparecen las herramientas; caen en su estación)
import { clamp, ease, lerp, prog, smooth } from "../../kit";
import { aparece, bez, bordes, COL, comanda, Ctx, escritoHasta, fm, fs, Linea, maquina, mostrador, Msg, pista, rr, sombra, telefono, vaiven } from "./mostrador";

export const DUR0 = 40;
const M0 = {
  msg: -.1, puntos: 2.3, tarde: 3, mesa1: 4.2, regla0: 5.4, forma1: 6.6, duda: 4.2, pide1: 5.6, recibe1: 8, oidas: 9.6,
  separa: 14.4, mesa2: 15.6, pide2: 17, encarga: 20.2, pide3: 22.2, recibe3: 24, contesta3: 25, regresa: 28.2, contesta2: 30.2,
  junta: 30.4, final: 35.2, fin: 40,
};
// Textos de prueba (salen de la lección, pero la corrida grabada manda): el montaje pone los de la corrida.
const TXT0 = {
  quien: "Luis", hora: "mié 18:31",
  msg: "Hola, soy Luis. Ya le pagué a Lucía en efectivo los 325 del anticipo, ¿me lo anotas?",
  pide1: "pide → pendientes_de_pago y registra_pago", sello1: "Anotado: Luis pagó $325.",
  pide2: "pide → pregunta_a_cobranza",
  encargo: "Hola, soy Luis. Ya le pagué a Lucía en efectivo los 325 del anticipo, ¿me lo anotas?",
  regla: "Un pago en efectivo cuenta hasta que Lucía, la dueña, confirma que lo recibió.",
  pide3: "pide → pendientes_de_pago", sello3: "Deben: Luis $325, …",
  respC: "Con gusto lo anoto en cuanto Lucía me confirme que recibió el dinero…",
  selloC: "en cuanto Lucía confirme",
  resp: "Hola Luis, ya le pasé el dato a cobranza. En cuanto Lucía me confirme la recepción del efectivo, queda registrado tu anticipo de 325 pesos.",
  todas: ["catalogo", "disponibilidad", "tipo_de_cambio", "clientes", "levanta_pedido", "pendientes_de_pago", "registra_pago", "reembolsa", "avisa_al_cliente"] as any,
  miga: ["catalogo", "disponibilidad", "levanta_pedido"] as any,
  agente: "pregunta_a_cobranza",
  cobranza: ["pendientes_de_pago", "registra_pago"] as any,
};

// ------------------------------------------------------------------ utilidades de la escena
type K = [number, number, number, number, number];
function camara(t: number, claves: K[]) {
  let z = 1, cx = 540, cy = 880;
  for (const [t0, d, zz, xx, yy] of claves) { const k = d ? smooth(prog(t, t0, t0 + d)) : t >= t0 ? 1 : 0; z = Math.exp(lerp(Math.log(z), Math.log(zz), k)); cx = lerp(cx, xx, k); cy = lerp(cy, yy, k); }
  return { z: z * (1 + .012 * vaiven(t, 7.3)), cx: cx + 8 * vaiven(t, 9.1, 1), cy: cy + 10 * vaiven(t, 11.3, 2) };
}
type Pose = { x: number; y: number; s: number; rot: number; a: number };
const vuela = (a: Pose, b: Pose, u: number, alto = -140): Pose => {
  const k = ease.inOutCubic(clamp(u));
  const [x, y] = bez([[a.x, a.y], [a.x, a.y + alto], [b.x, b.y + alto], [b.x, b.y]], k);
  return { x, y, s: lerp(a.s, b.s, k), rot: lerp(a.rot, b.rot, k) + .1 * Math.sin(k * Math.PI), a: lerp(a.a, b.a, k) };
};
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
const NUM = ["ninguna", "una", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez", "once", "doce", "trece"];
const cuantas = (n: number) => n === 1 ? "una herramienta" : `${NUM[n] ?? n} herramientas`;
const lista = (v: any): string[] => Array.isArray(v) ? v.map(String) : String(v ?? "").split(/[,\n]/).map((s) => s.trim()).filter(Boolean);
/** Un nombre largo de herramienta, en dos renglones partidos por un guion bajo cerca de la mitad. */
function partes(n: string): string[] {
  if (n.length <= 14) return [n];
  let mejor = -1;
  for (let i = 0; i < n.length; i++) if (n[i] === "_" && (mejor < 0 || Math.abs(i - n.length / 2) < Math.abs(mejor - n.length / 2))) mejor = i;
  return mejor < 0 ? [n] : [n.slice(0, mejor + 1), n.slice(mejor + 1)];
}

// ------------------------------------------------------------------ una herramienta: una ficha con su nombre
function etiqueta(c: Ctx, x: number, y: number, rot: number, nombre: string, activa: number, alfa: number, agente = false) {
  if (alfa <= .003) return;
  c.save(); c.globalAlpha *= alfa; c.translate(x, y); c.rotate(rot);
  c.font = fm(26, true);
  const ls = agente ? partes(nombre) : [nombre];
  const w = Math.max(...ls.map((l) => c.measureText(l).width)) + 42, h = agente ? 52 + ls.length * 32 + 14 : 58;
  if (activa > .003) {
    const g = c.createRadialGradient(0, 0, 10, 0, 0, w * .8); g.addColorStop(0, `rgba(224,98,63,${.32 * activa})`); g.addColorStop(1, "rgba(224,98,63,0)");
    c.fillStyle = g; c.fillRect(-w, -w * .8, 2 * w, 1.6 * w);
  }
  sombra(c, -w / 2, -h / 2, w, h, 12, .45, 0, 12, 4, 3);
  c.fillStyle = activa > .5 ? "#2a1d19" : "#1a1c22"; rr(c, -w / 2, -h / 2, w, h, 12); c.fill();
  c.strokeStyle = activa > .003 ? `rgba(224,98,63,${.4 + .6 * activa})` : agente ? "rgba(224,98,63,0.5)" : "rgba(139,142,151,0.45)";
  c.lineWidth = 2 + 2 * activa; rr(c, -w / 2, -h / 2, w, h, 12); c.stroke();
  c.fillStyle = activa > .5 ? COL.ACENTO : COL.LUZ; c.textAlign = "center"; c.textBaseline = "middle";
  if (agente) {                                                                    // una maquinita: esta herramienta es otro agente
    const iy = -h / 2 + 12;
    c.save();
    c.fillStyle = "#e9e2cf"; c.fillRect(-12, iy, 24, 12);
    c.fillStyle = "#3a3e48"; rr(c, -24, iy + 10, 48, 26, 6); c.fill();
    c.fillStyle = "#d8cfbd"; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(-14 + i * 9.4, iy + 24, 3, 0, 6.2832); c.fill(); }
    c.restore();
    ls.forEach((l, j) => c.fillText(l, 0, -h / 2 + 52 + 16 + j * 32));
  } else c.fillText(nombre, 0, 1);
  c.restore();
}

/** La hoja de vuelta: un papelito doblado con renglones. */
function papelito(c: Ctx, x: number, y: number, rot: number, s: number, alfa: number) {
  if (alfa <= .003) return;
  c.save(); c.globalAlpha *= alfa; c.translate(x, y); c.rotate(rot); c.scale(s, s);
  sombra(c, -110, -50, 220, 100, 4, .45, 4, 14, 4, 3);
  c.fillStyle = COL.PAPEL; c.fillRect(-110, -50, 220, 100);
  c.fillStyle = "rgba(120,100,60,0.15)"; c.beginPath(); c.moveTo(80, -50); c.lineTo(110, -50); c.lineTo(110, -20); c.closePath(); c.fill();
  c.strokeStyle = COL.TINTA_AZUL; c.lineWidth = 3; c.lineCap = "round";
  for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-88, -22 + i * 24); c.lineTo(60 - i * 34, -22 + i * 24); c.stroke(); }
  c.restore();
}

// ------------------------------------------------------------------ dónde está cada cosa
const MAQ_M: [number, number] = [540, 1262], MAQ_C: [number, number] = [1560, 1262], MAQ_S = .95;
const CW = 440, CH = 640;
const EN_M: Pose = { x: 540, y: 885, s: 1, rot: 0, a: 1 }, EN_C: Pose = { x: 1560, y: 885, s: 1, rot: 0, a: 1 };
const DESDE_TEL: Pose = { x: 540, y: 700, s: .35, rot: -.05, a: 0 };
// el montón alrededor de la máquina: x, y, giro (hasta 12 herramientas)
const NUBE: [number, number, number][] = [
  [232, 420, -.12], [540, 376, .05], [850, 432, .1], [205, 500, .07], [885, 508, -.08], [242, 585, -.06],
  [905, 590, .07], [878, 690, -.05], [215, 668, .1], [228, 758, -.09], [892, 772, .06], [540, 330, -.04],
];
const MIGA_X = 205, MIGA_Y0 = 440, COB_X = 1890, COB_Y0 = 480, PASO_Y = 140;
const AGENTE: [number, number, number] = [890, 560, -.03];

export function a11(c: Ctx, t: number, g: any) {
  const m = { ...M0, ...(g.m ?? {}) }, X = { ...TXT0, ...(g.txt ?? {}) };
  const larga = (s: string) => s.length / 26;
  const selloC = m.regresa + 1.35;
  const TODAS = lista(X.todas).slice(0, NUBE.length), DE_MIGA = lista(X.miga), DE_COB = lista(X.cobranza);
  const nMiga = DE_MIGA.length + 1, nCob = DE_COB.length;

  // ---- las tres hojas: la del mostrador saturado, la de Miga y la de la Cobranza
  const L1: Linea[] = [
    { txt: `${X.quien}: ${X.msg}`, t: 0, tipo: "fija", color: COL.TINTA },
    { txt: X.pide1, t: m.pide1, color: COL.ACENTO },
    { txt: X.sello1, t: m.recibe1, tipo: "sello", color: "#2c6b55" },
    { txt: "DE OÍDAS", t: m.oidas, tipo: "sello", color: COL.ACENTO },
  ];
  const L2: Linea[] = [
    { txt: `${X.quien}: ${X.msg}`, t: 0, tipo: "fija", color: COL.TINTA },
    { txt: X.pide2, t: m.pide2, color: COL.ACENTO },
    { txt: X.selloC, t: selloC, tipo: "sello", color: "#2c6b55" },
    { txt: `Miga: ${X.resp}`, t: m.contesta2 },
  ];
  const L3: Linea[] = [
    { txt: `regla: ${X.regla}`, t: 0, tipo: "fija", color: COL.ACENTO },
    { txt: X.encargo, t: 0, tipo: "fija", color: COL.TINTA },
    { txt: X.pide3, t: m.pide3, color: COL.ACENTO },
    { txt: X.sello3, t: m.recibe3, tipo: "sello", color: "#2c6b55" },
    { txt: `Cobranza: ${X.respC}`, t: m.contesta3 },
  ];
  const sube = (L: Linea[], ti: number) => Math.max(0, escritoHasta(c, ti, L, CW) - 470);
  const en = (P: Pose, L: Linea[], ti: number): Pose => ({ ...P, y: P.y - sube(L, ti) });

  let p1: Pose | null = null;
  if (t >= m.mesa1 && t < m.separa + 1.2) {
    if (t < m.mesa1 + 1.1) p1 = vuela(DESDE_TEL, EN_M, prog(t, m.mesa1, m.mesa1 + 1.1), -80);
    else if (t < m.separa) p1 = en(EN_M, L1, t);
    else p1 = vuela(en(EN_M, L1, m.separa), { x: -300, y: 760, s: .5, rot: -.4, a: 0 }, prog(t, m.separa, m.separa + 1.1), -60);
  }
  let p2: Pose | null = null;
  if (t >= m.mesa2) p2 = t < m.mesa2 + 1 ? vuela({ ...EN_M, y: EN_M.y - 900, a: 0 }, EN_M, prog(t, m.mesa2, m.mesa2 + 1), 0) : en(EN_M, L2, t);
  let p3: Pose | null = null;
  if (t >= m.encarga) {
    const desde: Pose = { x: 600, y: en(EN_M, L2, m.encarga).y - 120, s: .3, rot: .1, a: 1 };
    p3 = t < m.encarga + 1.4 ? vuela(desde, EN_C, prog(t, m.encarga, m.encarga + 1.4), -260) : en(EN_C, L3, t);
  }
  const papel = t >= m.regresa && t < selloC + .1 ? vuela({ x: 1560, y: en(EN_C, L3, m.regresa).y - 40, s: .7, rot: .05, a: 1 }, { x: 600, y: en(EN_M, L2, selloC).y + 60, s: .9, rot: -.04, a: 1 }, prog(t, m.regresa, selloC), -240) : null;

  // ---- las herramientas: primero amontonadas; luego cada quien a su estación (las que sobran se caen del mostrador)
  const nombra = (txt: string) => TODAS.filter((n) => new RegExp(`\\b${n}\\b`).test(txt));
  const de1 = nombra(X.pide1), de3 = nombra(X.pide3);
  const pago = de1[de1.length - 1] ?? "registra_pago", consulta = de3[0] ?? "pendientes_de_pago";
  const salto = t >= m.duda && t < m.pide1 + .4 ? Math.floor((t - m.duda) * 7) % Math.max(1, TODAS.length) : -1;
  const sale = 1 - smooth(prog(t, m.final - 1, m.final - .5));
  const fichas = TODAS.map((n, i) => {
    const [x0, y0, r0] = NUBE[i];
    const im = DE_MIGA.indexOf(n), ic = DE_COB.indexOf(n);
    const d: [number, number, number] | null = im >= 0 ? [MIGA_X, MIGA_Y0 + im * PASO_Y, (im % 2 ? .03 : -.03)] : ic >= 0 ? [COB_X, COB_Y0 + ic * PASO_Y, (ic % 2 ? -.03 : .03)] : null;
    const j = 5 * vaiven(t, .9 + i * .13, i), jr = .02 * vaiven(t, 1.1 + i * .07, i * 2);           // apretadas, se empujan
    const u = ease.inOutCubic(prog(t, m.separa + i * .05, m.separa + 1.1 + i * .05));
    let x = x0 + j, y = y0, rot = r0 + jr, a = aparece(t, m.mesa1 + .3 + i * .06, .3);
    if (d) { x = lerp(x0 + j, d[0], u); y = lerp(y0, d[1], u) - 120 * Math.sin(u * Math.PI); rot = lerp(r0 + jr, d[2], u); }
    else { const cae = Math.max(0, t - m.separa - i * .05); y += 1400 * cae * cae; x += (x0 < 540 ? -1 : 1) * 260 * cae; rot += (x0 < 540 ? -1 : 1) * 1.6 * cae; a *= 1 - smooth(prog(t, m.separa + .2, m.separa + .9)); }
    let act = salto === i ? .7 : 0;
    if (de1.includes(n)) act = Math.max(act, smooth(prog(t, m.pide1 + .3, m.pide1 + .6)) * (1 - smooth(prog(t, m.recibe1 + .4, m.recibe1 + .9))));
    if (n === consulta && ic >= 0) act = Math.max(act, smooth(prog(t, m.pide3 + .4, m.pide3 + .7)) * (1 - smooth(prog(t, m.recibe3 + .4, m.recibe3 + .9))));
    return { n, x, y, rot, a: a * sale, act };
  });
  const aAg = aparece(t, m.separa + 1, .5);
  const actAg = smooth(prog(t, m.pide2 + .4, m.pide2 + .7)) * (1 - smooth(prog(t, selloC + .3, selloC + .8)));

  // ---- cámara
  const CAM: K[] = [
    [0, 0, 1.62, 540, 600], [.12, 2.7, 1.1, 540, 790], [m.tarde, 1.4, 1.3, 540, 700],     // el arranque no se queda quieto
    [m.mesa1, 1.1, 1.02, 540, 790], [m.pide1 - .2, .7, 1.1, 580, 850], [m.pide1 + 1.6, .9, 1.08, 640, 800], [m.oidas - .3, .6, 1.16, 560, 860],
    [m.separa, 1.5, .52, 1050, 830], [m.pide2 - .4, 1, 1.12, 545, 860], [m.encarga + .2, 1.4, 1.06, 1620, 840],
    [m.pide3 + 1, .8, 1.06, 1660, 820], [m.contesta3 - .3, .6, 1.14, 1585, 870], [m.regresa + .1, 1.5, 1.12, 560, 870],
    [m.junta, 2.4, .52, 1050, 830],                                                          // el cierre: las dos estaciones
    [m.final - .8, .8, 1, 540, 880], [m.final + 1.3, 2.4, 1.3, 540, 1010], [m.final + 3.9, 2.4, 1.08, 560, 900],
  ];
  const { z, cx, cy } = camara(t, CAM);

  c.save();
  c.beginPath(); c.rect(0, 290, 1080, 1172); c.clip();
  mostrador(c, t, 1, 540, 900);
  c.setTransform(z, 0, 0, z, 540 - cx * z, 876 - cy * z);

  // ---- la segunda estación y la mampara que las separa
  const dos = smooth(prog(t, m.separa + .3, m.separa + 1.3)) * sale;
  if (dos > .003) {
    c.save(); c.globalAlpha = dos;
    const lz = c.createRadialGradient(1560, 900, 40, 1560, 900, 760); lz.addColorStop(0, "rgba(255,214,170,0.12)"); lz.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = lz; c.fillRect(800, 0, 1600, 1920);
    const mp = c.createLinearGradient(1040, 0, 1080, 0); mp.addColorStop(0, "rgba(0,0,0,0)"); mp.addColorStop(.5, "rgba(255,230,200,0.14)"); mp.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = mp; c.fillRect(1030, 160, 60, 1400);
    c.fillStyle = COL.LUZ; c.textAlign = "center"; c.textBaseline = "alphabetic";
    c.font = fs(76); c.fillText("Miga", 540, 210); c.fillText("Cobranza", 1560, 210);
    c.font = fs(54, true); c.fillStyle = COL.ACENTO; c.fillText(cuantas(nMiga), 540, 280); c.fillText(`${cuantas(nCob)}, una regla`, 1560, 280);
    c.restore();
  }

  // ---- hojas (detrás de su máquina) y herramientas
  const hoja = (p: Pose | null, L: Linea[], titulo: string, num: string) => {
    if (!p || p.a <= .003) return;
    const escrito = escritoHasta(c, t, L, CW);
    comanda(c, p.x - CW * p.s / 2, p.y - CH * p.s / 2, p.rot, p.s, t, L, { w: CW, h: Math.max(CH, escrito + 70), alfa: p.a * sale, titulo, num });
  };
  // las vías de cada llamada a herramienta
  const via = (a: number, b: number) => smooth(prog(t, a, a + .3)) * (1 - smooth(prog(t, b, b + .4)));
  const fp = fichas.find((f) => f.n === pago), fc = fichas.find((f) => f.n === consulta);
  if (fp) pista(c, [[700, 790 - sube(L1, t)], [760, 790], [fp.x - 150, fp.y + 90], [fp.x - 70, fp.y + 34]], t, via(m.pide1 + larga(X.pide1) - .3, m.recibe1));
  if (fc) pista(c, [[1720, 830 - sube(L3, t)], [1780, 800], [fc.x - 150, fc.y + 100], [fc.x - 90, fc.y + 34]], t, via(m.pide3 + larga(X.pide3) - .3, m.recibe3));
  hoja(p1, L1, "COMANDA", "Nº 0424");
  hoja(p2, L2, "COMANDA", "Nº 0425");
  hoja(p3, L3, "COBRANZA", "hoja nueva");
  maquina(c, MAQ_M[0], MAQ_M[1], MAQ_S, t, {
    golpes: [[m.pide1, m.pide1 + larga(X.pide1)], [m.pide2, m.pide2 + larga(X.pide2)], [m.contesta2, m.contesta2 + larga(X.resp)]],
    alfa: aparece(t, m.mesa1 - .3, .6) * sale,
  });
  maquina(c, MAQ_C[0], MAQ_C[1], MAQ_S, t, { golpes: [[m.pide3, m.pide3 + larga(X.pide3)], [m.contesta3, m.contesta3 + larga(X.respC)]], alfa: dos });
  fichas.forEach((f) => etiqueta(c, f.x, f.y, f.rot, f.n, f.act, f.a, false));
  etiqueta(c, AGENTE[0], AGENTE[1] - 140 * (1 - aAg), AGENTE[2], X.agente, actAg, aAg * sale, true);
  if (papel) papelito(c, papel.x, papel.y, papel.rot, papel.s, 1);

  // ---- el teléfono
  const arriba = Math.max(1 - smooth(prog(t, m.mesa1 - .6, m.mesa1 + .2)), smooth(prog(t, m.final - .8, m.final - .1)));
  const msgs: Msg[] = [
    { de: "cliente", txt: X.msg, t: m.msg, escribe: .6, hora: X.hora },
    { de: "negocio", txt: X.resp, t: m.final + .8, escribe: Math.max(.8, m.final + .8 - m.puntos), hora: X.hora },   // «escribiendo…» desde el arranque
  ];
  const bzz = (t0: number) => (t > t0 && t < t0 + .5 ? Math.sin((t - t0) * 70) * .022 * (1 - (t - t0) / .5) : 0);
  const vibra = bzz(Math.max(0, m.msg)) + bzz(Math.max(0, m.msg) + .75);                    // vibra dos veces al llegar el mensaje
  if (arriba > .003)                                                                        // el teléfono va con la cámara: se aleja al arrancar
    telefono(c, 540 + 5 * vaiven(t, 6.1) + 900 * vibra, lerp(2080, 870, arriba) + 7 * vaiven(t, 7.7, 1), 1, t, msgs,
      { rot: .05 * (1 - arriba) + .006 * vaiven(t, 9.3, 2) + vibra });

  // ---- letreros
  c.setTransform(1, 0, 0, 1, 0, 0);
  bordes(c);
  cartel(c, t, m.mesa1 + .5, m.regla0, "una sola mesa,", cuantas(TODAS.length));
  cartel(c, t, m.regla0, m.forma1, "la regla: el efectivo cuenta", "cuando Lucía lo confirma");
  cartel(c, t, m.forma1, m.pide1, "un agente con todo,", "sin reglas de dinero");
  cartel(c, t, m.pide1 + .3, m.oidas, "anota el pago", "sin que nadie lo confirme");
  cartel(c, t, m.oidas + .2, m.separa + .2, "se lo creyó", "de oídas");
  cartel(c, t, m.separa + .6, m.pide2, "dos estaciones:", "el mismo modelo, dos veces");
  cartel(c, t, m.pide2 + .3, m.encarga + .5, "para Miga, la Cobranza es", "una herramienta más");
  cartel(c, t, m.encarga + .6, m.pide3 + .3, "la Cobranza empieza", "con una hoja limpia");
  cartel(c, t, m.pide3 + .3, m.contesta3 + larga(X.respC) + .3, `${cuantas(nCob)} y una regla:`, "la suya");
  cartel(c, t, m.regresa, m.contesta2 + larga(X.resp) + .6, "y le regresa a Miga", "su respuesta");
  c.restore();
}
