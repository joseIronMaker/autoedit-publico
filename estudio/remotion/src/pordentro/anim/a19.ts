// Clase 19 · RAG (buscar antes de contestar). Una clienta le pregunta al WhatsApp de la pastelería: «Si cancelo con 30
// horas, ¿me devuelven?». La respuesta está en las políticas de la casa: 28 reglas, cada una en su cajón de un ARCHIVERO.
// Mecanismo, con objetos del mostrador:
//   · Sin buscar: la máquina de escribir (el MODELO) contesta sin abrir el archivero: «no, con menos de 48 horas no hay
//     devolución». Suena seguro y es falso: sello «SIN FUENTE». La cámara pasa por el archivero apagado (nunca lo leyó).
//   · Prueba 1: la herramienta pide el tema en UNA palabra («cancelacion»). La tarjeta viaja al archivero, una luz lo barre
//     y cada cajón se enciende según cuánto se PARECE a la búsqueda (los parecidos son los de verdad: `parecidos.json`, el
//     mismo modelo de vectores y la misma partición que la lección). Salen las dos más parecidas: cancelar un envío y los
//     eventos. Hablan de cancelar, pero de otra cosa: un sello en cada hoja.
//   · Prueba 2: la herramienta pide la pregunta completa. A la primera sale la regla 10 (la devolución del anticipo) y la
//     cámara se acerca a la frase que contesta. Lo que sigue (las hojas bajan a la comanda como sellos y la máquina
//     contesta) pasa mientras el video enseña la corrida; al volver, la comanda ya tiene la respuesta y sale al teléfono.
// Abre y cierra en el teléfono: vibra dos veces, la cámara se aleja desde el cuadro 0 y desde `puntos` se ve «escribiendo…».
// Tiempos (`g.m`) y textos (`g.txt`) de prueba: el montaje pone los de la voz y la corrida. `g.cps_resp` = letras por segundo
// de lo que se escribe largo.
//
// TRAMOS (entre uno y otro el video enseña capturas; la escena retoma sola en cualquier instante):
//   1 · [0 … fin1]   msg, puntos, mundo (la comanda baja a la máquina), inventa (teclea sin buscar), sinFuente (sello),
//                    politicas (la cámara va al archivero apagado), completa (vuelve a la comanda).
//   2 · [t2 … fin2]  pide1 (teclea la búsqueda de una palabra), viaja1 (la tarjeta va al archivero), barre1 (la luz barre y se
//                    encienden los cajones), saca1 (se abren los dos más parecidos y suben sus hojas), lee1 (las hojas al
//                    frente; se subraya lo que dicen), otra (sello «DE OTRA COSA» en cada hoja).
//   3 · [t3 … fin]   pide2, viaja2, barre2, saca2, lee2 (lo mismo con la pregunta completa), zoom2 (la cámara se acerca a la
//                    regla 10), vale (baja por la hoja), baja2 (las hojas bajan a la comanda), contesta2, sale (al teléfono).
//
// SONIDOS (como función de las marcas; len() = caracteres, cps = g.cps_resp):
//   burbujas: [0, m.sale + 1]
//   vuelos:   [m.mundo, m.viaja1, m.viaja2, m.baja2, m.sale]
//   maquina:  [[m.inventa, m.inventa + len(inventada)/cps], [m.pide1, m.pide1 + len(busca1)/cps],
//              [m.pide2, m.pide2 + len(busca2)/cps], [m.contesta2, m.contesta2 + len(respuesta2)/cps]]
//   fichas:   [m.saca1, m.saca1 + .15, m.saca2, m.saca2 + .15]                  (los cajones que se abren)
//   tarjetas: [m.lee1, m.lee2]                                                   (las hojas que suben al frente)
//   sellos:   [m.sinFuente, m.otra, m.otra + .25, m.baja2 + .8, m.baja2 + 1.1]
import { clamp, ease, lerp, prog, smooth } from "../../kit";
import { aparece, bordes, COL, comanda, Ctx, envuelve, escritoHasta, fa, fm, fs, Linea, maquina, mostrador, Msg, rr, sombra, telefono, vaiven } from "./mostrador";

export const DUR0 = 100;
const M0 = {
  msg: .3, puntos: 2.3, mundo: 7.1, inventa: 8.9, sinFuente: 14, politicas: 15.2, completa: 19.4, fin1: 22.3,
  t2: 48, pide1: 51.8, viaja1: 52.25, barre1: 53.1, saca1: 54.45, lee1: 55.25, otra: 58.3, fin2: 60.3,
  t3: 60.3, pide2: 63.1, viaja2: 64.2, barre2: 65.05, saca2: 66.4, lee2: 67.2, zoom2: 67.8, vale: 70.8, baja2: 73.0,
  contesta2: 74.4, sale: 95.4, fin: 100,
};
// Las reglas y sus títulos son los de ~/tiktok/curso-agentes/datos/politicas.md; las búsquedas, lo que llegó y las
// respuestas, los de la corrida grabada. Los parecidos de prueba son unos cuantos: el montaje pone los 28 de verdad.
const TXT0 = {
  hora: "18:20",
  pregunta: "Si cancelo con 30 horas, ¿me devuelven?",
  inventada: "Hola. Lamentablemente no, con menos de 48 horas de anticipación no podemos hacer devoluciones porque tu pastel ya entra a producción.",
  busca1: "busca → «cancelacion»",
  busca2: "busca_bien → «Si cancelo con 30 horas, ¿me devuelven?»",
  respuesta2: "Hola. Al cancelar entre 24 y 48 horas antes, se te devuelve la mitad de tu anticipo en un vale para otra compra con vigencia de 60 días, no en efectivo.",
  titulos: ["anticipación", "personalizado", "anticipo 50%", "el resto", "formas de pago", "efectivo", "horno: 6 al día",
    "cambiar diseño", "cambiar tamaño", "devolución", "si cancela Migajón", "eventos", "cancelar envío", "horario",
    "no lo recogen", "envíos", "Rayo espera", "llega dañado", "dañado después", "trazas", "zanahoria", "sin lactosa",
    "sin gluten", "cuánto aguanta", "velas y figuras", "factura", "quejas", "precios"],
  reglas: {
    10: "Devolución del anticipo según cuánto falte para la entrega: con 48 horas o más, se devuelve completo; entre 24 y 48 horas, se devuelve la mitad, y no en efectivo sino en un vale para otra compra, válido 60 días; con menos de 24 horas, no se devuelve nada.",
    12: "Los pedidos para eventos (cuatro pasteles o más) se cancelan con al menos 7 días de anticipación; después de eso, se cobra el anticipo completo.",
    13: "Cancelar una entrega a domicilio ya programada con Rayo Envíos se avisa con 4 horas; si no, se cobra el envío.",
  } as Record<number, string>,
  top1: [13, 12], top2: [10, 13],
  parecido1: { 13: .7174, 12: .6964, 15: .6778, 9: .6761, 10: .676, 1: .58 } as Record<number, number>,
  parecido2: { 10: .7698, 13: .7135, 15: .7058, 9: .7025, 12: .702, 1: .56 } as Record<number, number>,
  resalta1: { 13: "Cancelar una entrega a domicilio", 12: "pedidos para eventos" } as Record<number, string>,
  resalta2: { 10: "entre 24 y 48 horas, se devuelve la mitad, y no en efectivo sino en un vale" } as Record<number, string>,
  sello1: "DE OTRA COSA",
  placaSin: "sin buscar: inventa", placaArch: "28 reglas que nunca leyó",
  placaBusca1: "busca: «el tema, en una palabra»", placaBusca2: "busca_bien: «la pregunta completa»",
  placaLlega: "la regla 10, a la primera",
};

// ------------------------------------------------------------------ dónde está cada cosa (el mundo es una columna)
const PI = Math.PI;
const CAB = { x: 70, y: 340, w: 940, h: 690 };
const COLS = 4, DW = 206, DH = 72, PX = 220, PY = 84, GX = 100, GY = 412;
const MAQ: [number, number] = [540, 1560], PLAT = 1402;
const W = 540, H = 420, VENT = 340;
const SPOT: [number, number][] = [[312, 690], [768, 690]];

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
  const a = aparece(t, t0, .3) * (1 - smooth(prog(t, t1 - .3, t1))); if (a <= .003) return;
  c.save(); c.globalAlpha = a; c.font = fs(48, true); c.textAlign = "left"; c.textBaseline = "middle";
  const w = c.measureText(txt).width + 44, yy = y + (1 - a) * 10;
  c.fillStyle = "rgba(12,13,16,0.86)"; rr(c, x, yy - 36, w, 72, 16); c.fill();
  c.strokeStyle = color; c.lineWidth = 2; rr(c, x, yy - 36, w, 72, 16); c.stroke();
  c.fillStyle = color; c.fillText(txt, x + 22, yy + 2);
  c.restore();
}
/** Un sello de goma estampado encima de la comanda (no es una herramienta: es el veredicto). */
function veredicto(c: Ctx, x: number, y: number, txt: string, k: number) {
  if (k <= .003) return;
  const s = 1 + 1.4 * (1 - ease.outCubic(k));
  c.save(); c.globalAlpha = Math.min(1, k * 1.6) * .92; c.translate(x, y); c.rotate(-.13); c.scale(s, s);
  c.font = fm(40, true); const w = c.measureText(txt).width + 48;
  c.strokeStyle = "#c0322a"; c.lineWidth = 6; rr(c, -w / 2, -36, w, 72, 10); c.stroke();
  c.lineWidth = 2; rr(c, -w / 2 + 8, -28, w - 16, 56, 6); c.stroke();
  c.fillStyle = "#c0322a"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(txt, 0, 2);
  c.restore();
}

// ------------------------------------------------------------------ el archivero de fichas
const centroCajon = (i: number): [number, number] => [GX + (i % COLS) * PX + DW / 2, GY + Math.floor(i / COLS) * PY + DH / 2];
function archivero(c: Ctx, t: number, titulos: string[], brillo: number[], abre: number[], puntaje: number[], apagado: number) {
  const { x, y, w, h } = CAB;
  sombra(c, x, y, w, h, 14, .6, 0, 30, 6, 6);
  const mg = c.createLinearGradient(x, 0, x + w, 0); mg.addColorStop(0, "#4a2d17"); mg.addColorStop(.5, "#6b4425"); mg.addColorStop(1, "#43281a");
  c.fillStyle = mg; rr(c, x, y, w, h, 14); c.fill();
  c.fillStyle = "#2b1a0e"; rr(c, x + 20, y + 62, w - 40, h - 82, 8); c.fill();
  // la placa de latón
  const pg = c.createLinearGradient(0, y + 12, 0, y + 52); pg.addColorStop(0, "#e2c27a"); pg.addColorStop(1, "#9c7a38");
  c.fillStyle = pg; rr(c, 540 - 170, y + 12, 340, 42, 6); c.fill();
  c.fillStyle = "#3a2a10"; c.font = fm(26, true); c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("POLÍTICAS · 28 REGLAS", 540, y + 34);
  titulos.forEach((tit, i) => {
    const [cx, cy] = centroCajon(i), b = brillo[i] ?? 0, o = abre[i] ?? 0;
    // el hueco que deja un cajón abierto
    c.fillStyle = "#120a05"; rr(c, cx - DW / 2, cy - DH / 2, DW, DH, 5); c.fill();
    c.save(); c.translate(cx, cy + 10 * o); c.scale(1 + .08 * o, 1 + .08 * o);
    if (b > .02) { const gl = c.createRadialGradient(0, 0, 20, 0, 0, 170); gl.addColorStop(0, `rgba(255,205,120,${(.5 * b).toFixed(3)})`); gl.addColorStop(1, "rgba(255,205,120,0)"); c.fillStyle = gl; c.fillRect(-170, -120, 340, 240); }
    if (o > .01) sombra(c, -DW / 2, -DH / 2, DW, DH, 5, .5 * o, 0, 16, 4, 3);
    const fg = c.createLinearGradient(0, -DH / 2, 0, DH / 2); fg.addColorStop(0, "#946139"); fg.addColorStop(1, "#5e3a1e");
    c.fillStyle = fg; rr(c, -DW / 2, -DH / 2, DW, DH, 5); c.fill();
    c.strokeStyle = "rgba(255,220,170,0.14)"; c.lineWidth = 2; rr(c, -DW / 2 + 5, -DH / 2 + 5, DW - 10, DH - 10, 4); c.stroke();
    // la etiqueta, que se enciende
    const lw = DW - 24, lh = 40;
    c.fillStyle = "#b99247"; rr(c, -lw / 2 - 3, -DH / 2 + 7, lw + 6, lh + 6, 4); c.fill();
    c.fillStyle = `rgb(${Math.round(lerp(226, 255, b))},${Math.round(lerp(216, 236, b))},${Math.round(lerp(190, 170, b))})`; rr(c, -lw / 2, -DH / 2 + 10, lw, lh, 3); c.fill();
    c.textAlign = "left"; c.textBaseline = "middle";
    c.fillStyle = COL.ACENTO; c.font = fm(26, true); const num = String(i + 1); c.fillText(num, -lw / 2 + 8, -DH / 2 + 31);
    const nw = c.measureText(num).width;
    c.fillStyle = COL.TINTA; c.font = fa(21, 600); c.fillText(tit, -lw / 2 + 16 + nw, -DH / 2 + 31, lw - 24 - nw);
    // el jalador
    c.fillStyle = "#d8b56a"; c.beginPath(); c.ellipse(0, DH / 2 - 11, 22, 6, 0, 0, 6.2832); c.fill();
    if (puntaje[i] > 0 && b > .3) {                                                     // cuánto se parece
      c.save(); c.globalAlpha *= clamp((b - .3) / .4);
      c.fillStyle = "rgba(20,14,8,0.85)"; rr(c, DW / 2 - 74, DH / 2 - 30, 70, 30, 6); c.fill();
      c.fillStyle = "#ffd890"; c.font = fm(22, true); c.textAlign = "center"; c.fillText(puntaje[i].toFixed(2), DW / 2 - 39, DH / 2 - 14);
      c.restore();
    }
    c.restore();
  });
  if (apagado > .003) { c.fillStyle = `rgba(8,6,4,${(.55 * apagado).toFixed(3)})`; rr(c, x, y, w, h, 14); c.fill(); }
}
/** La luz que barre el archivero buscando lo que se parece. */
function barrido(c: Ctx, u: number) {
  if (u <= 0 || u >= 1) return;
  const x = lerp(CAB.x - 60, CAB.x + CAB.w + 60, u);
  const g = c.createLinearGradient(x - 90, 0, x + 90, 0);
  g.addColorStop(0, "rgba(255,230,170,0)"); g.addColorStop(.5, "rgba(255,230,170,0.32)"); g.addColorStop(1, "rgba(255,230,170,0)");
  c.fillStyle = g; c.fillRect(x - 90, CAB.y + 56, 180, CAB.h - 70);
}
/** Una hoja de regla: número, cuánto se parece y su texto, con la frase que importa subrayada. */
function hoja(c: Ctx, p: Pose, num: number, parecido: number, txt: string, resalta: string, colorResalta: string, kRes: number) {
  if (p.a <= .003) return;
  c.save(); c.globalAlpha *= p.a; c.translate(p.x, p.y); c.rotate(p.rot); c.scale(p.s, p.s);
  c.font = fa(26); const ls = envuelve(c, txt, 368), w = 420, h = 96 + ls.length * 35 + 14;
  sombra(c, -w / 2, -h / 2, w, h, 6, .5, 4, 18, 5, 4);
  c.fillStyle = "#f7f2e6"; rr(c, -w / 2, -h / 2, w, h, 6); c.fill();
  c.strokeStyle = "rgba(160,60,40,0.25)"; c.lineWidth = 2; c.beginPath(); c.moveTo(-w / 2 + 16, -h / 2 + 70); c.lineTo(w / 2 - 16, -h / 2 + 70); c.stroke();
  c.textBaseline = "alphabetic"; c.textAlign = "left";
  c.fillStyle = COL.ACENTO; c.font = fm(30, true); c.fillText(`regla ${num}`, -w / 2 + 24, -h / 2 + 50);
  c.fillStyle = "#7a5a2a"; c.font = fm(24, true); c.textAlign = "right"; c.fillText(`parecido ${parecido.toFixed(2)}`, w / 2 - 22, -h / 2 + 48);
  c.textAlign = "left"; c.font = fa(26);
  // qué renglones tocan la frase que importa
  const i0 = resalta ? txt.indexOf(resalta) : -1, i1 = i0 + resalta.length;
  let pos = 0;
  ls.forEach((l, j) => {
    const a0 = txt.indexOf(l, pos), a1 = a0 + l.length; pos = Math.max(pos, a1);
    const y = -h / 2 + 106 + j * 35;
    if (i0 >= 0 && a0 < i1 && a1 > i0 && kRes > .01) {
      const s0 = Math.max(0, i0 - a0), s1 = Math.min(l.length, i1 - a0);
      const x0 = c.measureText(l.slice(0, s0)).width, x1 = c.measureText(l.slice(0, s1)).width;
      c.fillStyle = colorResalta; c.globalAlpha *= 1; c.fillRect(-w / 2 + 24 + x0 - 3, y - 25, (x1 - x0 + 6) * clamp(kRes * 1.2), 33);
    }
    c.fillStyle = COL.TINTA; c.fillText(l, -w / 2 + 24, y);
  });
  c.restore();
}
/** La tarjeta de búsqueda que viaja de la máquina al archivero. */
function tarjetaBusca(c: Ctx, p: Pose, txt: string) {
  if (p.a <= .003) return;
  c.save(); c.globalAlpha *= p.a; c.translate(p.x, p.y); c.rotate(p.rot); c.scale(p.s, p.s);
  c.font = fm(26, true); const ls = envuelve(c, txt, 420), w = Math.min(480, Math.max(...ls.map((l) => c.measureText(l).width)) + 48), h = 30 + ls.length * 36;
  sombra(c, -w / 2, -h / 2, w, h, 8, .45, 3, 12, 4, 3);
  c.fillStyle = "#fff6dc"; rr(c, -w / 2, -h / 2, w, h, 8); c.fill();
  c.strokeStyle = COL.ACENTO; c.lineWidth = 3; rr(c, -w / 2, -h / 2, w, h, 8); c.stroke();
  c.fillStyle = COL.ACENTO; c.textAlign = "center"; c.textBaseline = "middle";
  ls.forEach((l, i) => c.fillText(l, 0, -h / 2 + 33 + i * 36));
  c.restore();
}

// ------------------------------------------------------------------ la escena
export function a19(c: Ctx, t: number, g: any) {
  const m = { ...M0, ...(g.m ?? {}) }, X = { ...TXT0, ...(g.txt ?? {}) };
  const tramo = t < m.t2 ? 1 : t < m.t3 ? 2 : 3;
  const cps = g.cps_resp ?? 26, lp = (s: string) => s.length / cps;
  const titulos: string[] = X.titulos, n = titulos.length;
  const regla = (k: number) => (X.reglas as Record<number, string>)[k] ?? `Regla ${k}.`;
  const sello = (k: number) => `regla ${k} · ${titulos[k - 1] ?? ""}`;

  // ---- las tres comandas: una por intento
  const P0: Linea = { txt: X.pregunta, t: -9, tipo: "fija", color: COL.TINTA };
  const L1: Linea[] = [P0, { txt: X.inventada, t: m.inventa, cps }];
  const L2: Linea[] = [P0, { txt: X.busca1, t: m.pide1, color: COL.ACENTO, cps }];
  const L3: Linea[] = [P0, { txt: X.busca2, t: m.pide2, color: COL.ACENTO, cps },
    { txt: sello(X.top2[0]), t: m.baja2 + .8, tipo: "sello", color: COL.VERDE }, { txt: sello(X.top2[1]), t: m.baja2 + 1.1, tipo: "sello", color: COL.VERDE },
    { txt: X.respuesta2, t: m.contesta2, cps }];
  const L = tramo === 1 ? L1 : tramo === 2 ? L2 : L3;
  const md = mide(c, t, L), pc = poseMaq(md);

  // ---- cámara (mundo)
  const CAM: [number, number, number, number, number][] = [                       // t, duración, z, x, y
    [0, 0, 1, 540, 1300],
    [m.mundo + .9, .9, 1.42, 540, 1270], [m.politicas, 1.1, 1.05, 540, 700], [m.completa, 1, 1.2, 540, 1180],
    [m.t2, 0, .95, 540, 1000], [m.t2 + .3, 2.6, 1.2, 540, 1200], [m.pide1 - .3, .8, 1.42, 540, 1270], [m.viaja1, 1, .86, 540, 960],
    [m.barre1 + .2, 1, 1.05, 540, 700], [m.lee1 - .4, .8, 1.15, 540, 690], [m.otra - .3, .8, 1.22, 540, 700],
    [m.t3, 0, .95, 540, 1000], [m.t3 + .3, 2.4, 1.2, 540, 1200], [m.pide2 - .3, .8, 1.42, 540, 1270], [m.viaja2, 1, .86, 540, 960],
    [m.barre2 + .2, 1, 1.05, 540, 700], [m.lee2 - .4, .8, 1.15, 540, 690], [m.zoom2, 1.1, 1.55, 345, 650], [m.vale, 1.4, 1.55, 345, 780],
    [m.baja2 + .2, 1, .9, 540, 1000], [m.contesta2 - .4, .8, 1.42, 540, 1270], [m.sale, 1, 1, 540, 1100],
  ];
  let z = 1, cx = 540, cy = 880;
  for (const [t0, d, zz, xx, yy] of CAM) { const k = d ? smooth(prog(t, t0, t0 + d)) : t >= t0 ? 1 : 0; z = lerp(z, zz, k); cx = lerp(cx, xx, k); cy = lerp(cy, yy, k); }
  z *= 1 + .012 * vaiven(t, 7.3); cx += 8 * vaiven(t, 9.1, 1); cy += 10 * vaiven(t, 11.3, 2);

  c.save();
  c.beginPath(); c.rect(0, 290, 1080, 1172); c.clip();
  mostrador(c, t, 1, 540, 900);
  c.setTransform(z, 0, 0, z, 540 - cx * z, 876 - cy * z);

  // ---- el archivero: qué tan encendido y qué tan abierto está cada cajón (según cuánto se parece cada regla)
  const NUNCA = 1e9;
  const b0 = tramo === 2 ? m.barre1 : m.barre2, s0 = tramo === 2 ? m.saca1 : m.saca2, l0 = tramo === 2 ? m.lee1 : m.lee2;
  const d0 = tramo === 2 ? NUNCA : m.baja2;                                        // en la prueba 1 las hojas no bajan
  const top: number[] = tramo === 2 ? X.top1 : X.top2, par: Record<number, number> = tramo === 2 ? X.parecido1 : X.parecido2;
  const vals = Object.values(par), pmin = Math.min(...vals), pmax = Math.max(...vals);
  const orden = Object.keys(par).map(Number).sort((a, b) => par[b] - par[a]);
  const ub = tramo === 1 ? 0 : prog(t, b0, b0 + 1.3);
  const brillo: number[] = [], abre: number[] = [], puntaje: number[] = [];
  for (let i = 0; i < n; i++) {
    const [xi] = centroCajon(i), cuando = b0 + 1.3 * (xi - CAB.x + 60) / (CAB.w + 120);
    const p = par[i + 1] ?? pmin, rel = Math.pow(clamp((p - pmin) / Math.max(1e-6, pmax - pmin)), 3);
    const k = tramo === 1 ? 0 : smooth(prog(t, cuando, cuando + .35)) * (1 - .6 * smooth(prog(t, d0 + 1.2, d0 + 2)));
    brillo.push(.08 * k + .92 * k * rel);
    puntaje.push(tramo > 1 && orden.indexOf(i + 1) < 4 ? p : 0);                    // el número, solo en los 4 más parecidos
    const j = top.indexOf(i + 1);
    abre.push(j >= 0 && tramo > 1 ? smooth(prog(t, s0 + .15 * j, s0 + .15 * j + .4)) * (1 - smooth(prog(t, d0 + 1.2, d0 + 1.8))) : 0);
  }
  archivero(c, t, titulos, brillo, abre, puntaje, tramo === 1 ? .5 : 0);
  if (tramo > 1) barrido(c, ub);

  // ---- la comanda y la máquina
  const telP: Pose = { x: 540, y: 300, s: .3, rot: -.05, a: 0 };
  let p: Pose = { ...pc, a: tramo === 1 ? 1 : aparece(t, tramo === 2 ? m.t2 : m.t3, .5) };
  if (tramo === 1 && t < m.mundo + 1.1) p = t < m.mundo ? telP : vuela(telP, pc, prog(t, m.mundo, m.mundo + 1.1), -60);
  if (tramo === 3 && t > m.sale) p = vuela(pc, { ...telP, y: 200 }, prog(t, m.sale, m.sale + 1.1), -60);
  comandaV(c, p, t, L, md, tramo === 1 ? "sin buscar" : `prueba ${tramo - 1}`);
  maquina(c, MAQ[0], MAQ[1], .8, t, { rotulo: "MODELO", golpes: [[m.inventa, m.inventa + lp(X.inventada)], [m.pide1, m.pide1 + lp(X.busca1)],
    [m.pide2, m.pide2 + lp(X.busca2)], [m.contesta2, m.contesta2 + lp(X.respuesta2)]] });
  if (tramo === 1) veredicto(c, p.x + 20, p.y + 20, "SIN FUENTE", prog(t, m.sinFuente, m.sinFuente + .25));

  // ---- la tarjeta de búsqueda y las hojas que salen
  if (tramo > 1) {
    const pv = tramo === 2 ? m.viaja1 : m.viaja2, txt = (tramo === 2 ? X.busca1 : X.busca2).replace(/^[^«]*/, "");
    const u = prog(t, pv, pv + 1.0);
    if (t > pv && t < b0 + 1.6) {
      const de: Pose = { x: 540, y: PLAT - 120, s: .6, rot: 0, a: 1 }, a: Pose = { x: 540, y: CAB.y - 56, s: 1, rot: -.02, a: 1 };
      const q = u < 1 ? vuela(de, a, u, -60) : { ...a, y: a.y + 3 * Math.sin(t * 3), a: 1 - smooth(prog(t, b0 + 1.2, b0 + 1.6)) };
      tarjetaBusca(c, q, txt);
    }
    const res: Record<number, string> = tramo === 2 ? X.resalta1 : X.resalta2;
    const colRes = tramo === 2 ? "rgba(220,80,60,0.28)" : "rgba(250,205,70,0.55)";
    top.forEach((k, j) => {
      const [dx, dy] = centroCajon(k - 1);
      const cajon: Pose = { x: dx, y: dy, s: .3, rot: 0, a: 0 }, frente: Pose = { x: SPOT[j][0], y: SPOT[j][1], s: 1, rot: j ? .025 : -.025, a: 1 };
      const abajo: Pose = { x: pc.x, y: pc.y + 40, s: .3, rot: 0, a: 0 };
      const sube = prog(t, s0 + .3 + .15 * j, l0 + .15 * j), baja = prog(t, d0 + .15 * j, d0 + .8 + .15 * j);
      if (sube <= 0 || baja >= 1) return;
      const q = baja > 0 ? vuela({ ...frente, a: 1 }, { ...abajo, a: .4 }, baja, -80) : sube < 1 ? vuela(cajon, frente, sube, -120) : { ...frente, y: frente.y + 5 * vaiven(t, 3.1, j) };
      hoja(c, q, k, par[k] ?? 0, regla(k), res[k] ?? "", colRes, prog(t, l0 + .5 + .3 * j, l0 + 1.3 + .3 * j));
      if (tramo === 2) veredicto(c, q.x + 10, q.y + 40, X.sello1, prog(t, m.otra + .25 * j, m.otra + .25 * j + .25));
    });
  }

  // ---- el teléfono (en pantalla): vibra dos veces y la cámara se aleja desde el cuadro 0
  c.setTransform(1, 0, 0, 1, 0, 0);
  const msgs: Msg[] = [{ de: "cliente", txt: X.pregunta, t: m.msg, hora: X.hora },
    { de: "negocio", txt: X.respuesta2, t: m.sale + 1, escribe: Math.max(.8, m.sale + 1 - m.puntos), hora: X.hora }];
  const vis = (1 - smooth(prog(t, m.mundo - .4, m.mundo + .4))) + smooth(prog(t, m.sale, m.sale + .8));
  c.fillStyle = `rgba(10,11,14,${(.72 * clamp(vis)).toFixed(3)})`; c.fillRect(0, 290, 1080, 1172);
  const bzz = (t0: number) => (t > t0 && t < t0 + .5 ? Math.sin((t - t0) * 70) * .022 * (1 - (t - t0) / .5) : 0);
  const vib = bzz(m.msg) + bzz(m.msg + .75);
  // ya va en marcha en el cuadro 0 y el segundo acercamiento lo releva antes de que el primero se detenga
  const k1 = smooth(prog(t, -1, 2.9)), k2 = t < m.t2 ? smooth(prog(t, m.puntos, m.mundo - .3)) : 1;
  const zT = lerp(lerp(1.62, 1.1, k1), 1, k2), cyT = lerp(lerp(600, 790, k1), 876, k2);
  const tx0 = 540 + 6 * vaiven(t, 6.1) + 900 * vib, ty0 = lerp(300, 870, vis) + 8 * vaiven(t, 4.7, 1);
  telefono(c, 540 + (tx0 - 540) * zT, 876 + (ty0 - cyT) * zT, lerp(.42, 1, vis) * zT, t, msgs, { alfa: .05 + .95 * vis, rot: .012 * vaiven(t, 5.3, 2) + vib });

  // ---- letreros
  if (tramo === 1) { placa(c, t, X.placaSin, m.inventa + .8, m.politicas); placa(c, t, X.placaArch, m.politicas + .4, m.fin1 + 1); }
  if (tramo === 2) placa(c, t, X.placaBusca1, m.t2 + .3, m.saca1);
  if (tramo === 3) { placa(c, t, X.placaBusca2, m.t3 + .3, m.saca2); placa(c, t, X.placaLlega, m.lee2 + .3, m.baja2); }
  bordes(c);
  c.restore();
}
