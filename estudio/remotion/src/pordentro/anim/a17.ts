// Clase 17 · A2A. Una clienta pregunta: «¿Me llevan mi pastel el sábado a las 5?». Miga, el agente que contesta el WhatsApp
// de una pastelería, no tiene la agenda de entregas: la tiene Rayo Envíos, otra empresa, con su propio agente.
// Dos mostradores separados por una pared con una ventanilla:
//   · Del lado de la pastelería: la máquina de escribir de Miga (su modelo) y, clavada junto a la ventanilla, la
//     tarjeta de presentación de Rayo (en A2A, la «tarjeta del agente»: quién es y qué sabe hacer).
//   · Miga escribe una nota en palabras y la pasa por la ventanilla. No llama a una función: le pregunta a otro agente.
//   · Del lado de Rayo (luz fría): su propia máquina (su modelo) y su agenda. Las horas libres las marca el código, no
//     el modelo. La máquina de Rayo decide qué contestar; los nombres de sus otros clientes no salen de su mostrador.
//   · La respuesta regresa por la ventanilla, Miga la lee y contesta al cliente.
// Abre y cierra en el teléfono: al llegar el mensaje vibra dos veces, se ve de cerca y desde `puntos` se ve
// «escribiendo…». Los tiempos (`g.m`) y los textos (`g.txt`) los pone el montaje desde la voz y la corrida grabada.
// Marcas opcionales: pared (la cámara enseña los dos lados de la pared), a2aCam (al final, la cámara cruza al lado de
// Rayo y baja a su agenda). `g.cps_resp` = letras por segundo de lo que se escribe largo (lo que Miga le
// escribe a Rayo, lo que Rayo decide y la respuesta).
//
// TRAMOS (entre uno y otro el video enseña capturas; la escena retoma sola en cualquier instante):
//   1 · [0 … fin1]   msg (el WhatsApp), mundo (la comanda llega a la máquina de Miga), tarjeta (la tarjeta de Rayo
//                    en la pared), escribe (Miga escribe su pregunta para Rayo), nota (la nota baja por la ventanilla).
//   2 · [t2 … fin2]  llega (la nota en la máquina de Rayo), agenda (el código recorre la agenda y marca lo libre),
//                    libres (sello en el papel de Rayo), decide (Rayo escribe su respuesta), privado (los nombres de
//                    sus clientes se quedan en su mostrador).
//   3 · [t3 … fin]   regresa (la respuesta sube por la ventanilla y se sella en la comanda), contesta (Miga le
//                    escribe al cliente), sale (al teléfono).
//
// SONIDOS (como función de las marcas; len() = caracteres):
//   burbujas: [m.msg, m.sale + 1]
//   vuelos:   [m.mundo, m.nota, m.regresa, m.sale]
//   maquina:  [[m.escribe, m.escribe + len(aRayo)/cps], [m.decide, m.decide + len(decide)/cps],
//              [m.contesta, m.contesta + len(respuesta)/cps]]   (cps = g.cps_resp, 26 si no viene)
//   sellos:   [m.libres, m.regresa + 1.2]
//   fichas:   la regla del código pasa por cada renglón de la agenda: m.agenda + .3 + .42*k, k = 0..(renglones - 1)
//   tarjetas: [m.tarjeta, m.privado]
import { clamp, ease, lerp, prog, smooth } from "../../kit";
import { aparece, bordes, COL, comanda, Ctx, escritoHasta, fa, fm, fs, Linea, maquina, mostrador, Msg, rr, sombra, telefono, vaiven } from "./mostrador";

export const DUR0 = 40;
const M0 = {
  msg: .3, puntos: 2.3, mundo: 5.2, tarjeta: 10.6, pared: 14.3, escribe: 38.9, nota: 46.7, fin1: 47.6,
  t2: 47.6, llega: 47.9, agenda: 49.4, libres: 51.8, decide: 53.5, privado: 56.2, fin2: 62.2,
  t3: 62.2, regresa: 62.5, contesta: 83.4, a2aCam: 88.8, sale: 94.8, fin: 100.2,
};
// Textos de la corrida grabada (29-nov-2026); el montaje los vuelve a poner leyendo el cast. La hora es del dibujo.
const TXT0 = {
  hora: "16:40",
  pregunta: "Soy Sofía. ¿Me llevan mi pastel el sábado a las 5? Es en Coyoacán.",
  aRayo: "pide → pregunta_a_rayo «Hola, ¿tienen disponibilidad para una entrega el sábado a las 5 pm en Coyoacán y cuál sería el costo?»",
  mensaje: "Hola, ¿tienen disponibilidad para una entrega el sábado a las 5 pm en Coyoacán y cuál sería el costo?",
  libres: "libres: 15:00, 18:00",
  decide: "El sábado a las 17:00 estamos ocupados, pero tengo libre a las 15:00 o 18:00. El costo para Coyoacán es de 95 pesos.",
  selloRayo: "Rayo: 15:00 o 18:00 · $95",
  respuesta: "Hola, Sofía. Para el sábado a las 5:00 de la tarde no hay disponibilidad con la paquetería, pero tienen libre a las 3:00 o a las 6:00 de la tarde. El envío a Coyoacán cuesta 95 pesos. ¿Te funciona alguno de esos dos horarios?",
  tarjetaNombre: "Rayo Envíos", tarjetaQue: "paquetería de la CDMX", tarjetaSabe: "horario de entrega · precio",
};
// La agenda de Rayo del sábado (la de ~/tiktok/curso-agentes/datos/agenda_rayo.json): hora, quién la apartó ("" = libre).
const AGENDA0: [string, string][] = [["11:00", "Pastelería Migajón"], ["13:00", "Florería Lirio"], ["15:00", ""], ["17:00", "Mueblería Roble"], ["18:00", ""]];

// ------------------------------------------------------------------ dónde está cada cosa (el mundo es una columna)
const PI = Math.PI;
const MURO = { y0: 870, y1: 1050, v0: 400, v1: 680, a0: 905, a1: 1020 }; // la pared de ladrillo y su ventanilla (a0..a1)
const MAQ_M: [number, number] = [540, 690], PLAT_M = 532;
const MAQ_R: [number, number] = [730, 1700], PLAT_R = 1542;
const TARJ: [number, number] = [868, 960];
const AG = { x: 30, y: 1200, w: 400, h: 470 };
const W = 480, H = 420, VENT = 340;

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
const poseEn = (maq: [number, number], plat: number, md: Medida): Pose => ({ x: maq[0], y: plat - 16 - (md.escrito - md.off - md.hv / 2) * .8, s: .8, rot: 0, a: 1 });
function comandaV(c: Ctx, p: Pose, t: number, L: Linea[], md: Medida, num: string, titulo?: string) {
  if (p.a <= .003) return;
  c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.scale(p.s, p.s); c.translate(-W / 2, -md.hv / 2);
  if (md.off > 0) { c.beginPath(); c.rect(-90, 0, W + 180, md.hv + 140); c.clip(); }
  comanda(c, 0, -md.off, 0, 1, t, L, { w: W, h: md.total, alfa: p.a, num, titulo });
  if (md.off > 0) {
    c.globalAlpha = p.a;
    const g = c.createLinearGradient(0, 0, 0, 60); g.addColorStop(0, "rgba(40,32,20,0.5)"); g.addColorStop(1, "rgba(40,32,20,0)");
    c.fillStyle = g; c.fillRect(0, 0, W, 60);
  }
  c.restore();
}

// ------------------------------------------------------------------ la pared con su ventanilla
function pared(c: Ctx, t: number) {
  const { y0, y1, v0, v1, a0, a1 } = MURO;
  // del lado de Rayo, la luz es fría
  const fr = c.createLinearGradient(0, y1, 0, y1 + 1200); fr.addColorStop(0, "rgba(70,110,170,0.18)"); fr.addColorStop(1, "rgba(70,110,170,0.05)");
  c.fillStyle = fr; c.fillRect(-400, y1, 1880, 1300);
  const lz = c.createRadialGradient(560 + 40 * vaiven(t, 15), 1460, 40, 560, 1460, 700); lz.addColorStop(0, "rgba(150,190,255,0.09)"); lz.addColorStop(1, "rgba(150,190,255,0)");
  c.fillStyle = lz; c.fillRect(-400, y1, 1880, 1300);
  sombra(c, -400, y0, 1880, y1 - y0, 4, .55, 0, 26, 6, 5);
  // ladrillos, con el hueco de la ventanilla
  c.save();
  c.beginPath(); c.rect(-400, y0, 1880, y1 - y0); c.rect(v1, a0, v0 - v1, a1 - a0); c.clip("evenodd");
  c.fillStyle = "#1a1310"; c.fillRect(-400, y0, 1880, y1 - y0);
  const fila = 30;
  for (let r = 0, y = y0; y < y1; r++, y += fila) for (let x = -400 + (r % 2) * 55; x < 1480; x += 110) {
    const v = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453, k = v - Math.floor(v);
    c.fillStyle = `rgb(${Math.round(70 + 22 * k)},${Math.round(44 + 12 * k)},${Math.round(34 + 8 * k)})`;
    rr(c, x + 3, y + 3, 104, fila - 5, 3); c.fill();
  }
  const luz = c.createLinearGradient(0, y0, 0, y1); luz.addColorStop(0, "rgba(255,214,170,0.10)"); luz.addColorStop(.5, "rgba(0,0,0,0)"); luz.addColorStop(1, "rgba(120,160,230,0.10)");
  c.fillStyle = luz; c.fillRect(-400, y0, 1880, y1 - y0);
  c.restore();
  // el hueco: se ve la luz fría del otro lado
  const hg = c.createLinearGradient(0, a0, 0, a1); hg.addColorStop(0, "#0d0f14"); hg.addColorStop(1, "#1b2638");
  c.fillStyle = hg; c.fillRect(v0, a0, v1 - v0, a1 - a0);
  // marco y repisa de madera
  c.fillStyle = "#6b4a2e"; c.fillRect(v0 - 12, a0 - 12, 12, a1 - a0 + 24); c.fillRect(v1, a0 - 12, 12, a1 - a0 + 24); c.fillRect(v0 - 12, a0 - 12, v1 - v0 + 24, 12);
  const rp = c.createLinearGradient(0, a1, 0, a1 + 22); rp.addColorStop(0, "#8a6440"); rp.addColorStop(1, "#4a321e");
  c.fillStyle = rp; rr(c, v0 - 30, a1, v1 - v0 + 60, 22, 5); c.fill();
  c.fillStyle = COL.LUZ; c.font = fs(28, true); c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("ventanilla", (v0 + v1) / 2, a0 - 30);
  // letreros de cada lado
  c.font = fs(40, true); c.textAlign = "left"; c.textBaseline = "alphabetic";
  c.fillStyle = "rgba(255,214,170,0.88)"; c.fillText("Pastelería Migajón", 56, y0 - 26);
  c.fillStyle = "rgba(170,200,255,0.92)"; c.fillText("Rayo Envíos", 92, y1 + 60);
  c.fillStyle = "#9fc0ff"; c.beginPath(); c.moveTo(70, y1 + 24); c.lineTo(58, y1 + 48); c.lineTo(68, y1 + 48); c.lineTo(60, y1 + 70); c.lineTo(80, y1 + 42); c.lineTo(70, y1 + 42); c.lineTo(78, y1 + 24); c.closePath(); c.fill();
}

/** La tarjeta de presentación del agente de Rayo, clavada en la pared. */
function tarjeta(c: Ctx, t: number, brillo: number, X: any) {
  const [x, y] = TARJ, w = 330, h = 200;
  c.save(); c.translate(x, y); c.rotate(.04 + .01 * Math.sin(t * 1.3));
  if (brillo > .01) { const gl = c.createRadialGradient(0, 0, 40, 0, 0, 280); gl.addColorStop(0, `rgba(255,214,170,${(.25 * brillo).toFixed(3)})`); gl.addColorStop(1, "rgba(255,214,170,0)"); c.fillStyle = gl; c.fillRect(-300, -300, 600, 600); }
  sombra(c, -w / 2, -h / 2, w, h, 8, .5, 6, 14, 5, 3);
  c.fillStyle = "#f3efe6"; rr(c, -w / 2, -h / 2, w, h, 8); c.fill();
  c.fillStyle = "#2f5aa8"; rr(c, -w / 2, -h / 2, w, 12, 4); c.fill();
  c.fillStyle = "#2f5aa8"; c.beginPath(); c.moveTo(-w / 2 + 34, -h / 2 + 34); c.lineTo(-w / 2 + 22, -h / 2 + 62); c.lineTo(-w / 2 + 32, -h / 2 + 62); c.lineTo(-w / 2 + 24, -h / 2 + 86); c.lineTo(-w / 2 + 46, -h / 2 + 54); c.lineTo(-w / 2 + 36, -h / 2 + 54); c.lineTo(-w / 2 + 44, -h / 2 + 34); c.closePath(); c.fill();
  c.textAlign = "left"; c.textBaseline = "alphabetic";
  c.fillStyle = COL.TINTA; c.font = fs(38); c.fillText(X.tarjetaNombre, -w / 2 + 62, -h / 2 + 70);
  c.fillStyle = "#4a4f5c"; c.font = fa(24); c.fillText(X.tarjetaQue, -w / 2 + 24, -h / 2 + 116);
  c.fillStyle = "#2f5aa8"; c.font = fm(20, true); c.fillText(X.tarjetaSabe, -w / 2 + 24, -h / 2 + 154, w - 44);
  c.fillStyle = "#c8433a"; c.beginPath(); c.arc(0, -h / 2 + 2, 11, 0, 6.2832); c.fill();
  c.fillStyle = "rgba(255,255,255,0.5)"; c.beginPath(); c.arc(-3, -h / 2 - 1, 4, 0, 6.2832); c.fill();
  c.restore();
}

/** La agenda de Rayo: el código la recorre y marca lo libre; los nombres no salen de aquí. */
function agenda(c: Ctx, t: number, filas: [string, string][], barre: number, marcas: number[], candado: number) {
  const { x, y, w, h } = AG;
  sombra(c, x, y, w, h, 12, .5, 0, 18, 6, 4);
  c.fillStyle = "#4b5568"; rr(c, x, y, w, h, 12); c.fill();
  c.fillStyle = "#eef1f5"; rr(c, x + 14, y + 14, w - 28, h - 28, 8); c.fill();
  c.fillStyle = "#2f5aa8"; c.font = fm(26, true); c.textAlign = "left"; c.textBaseline = "alphabetic"; c.fillText("SÁBADO · entregas", x + 34, y + 60);
  const fy = (i: number) => y + 108 + i * 58;
  filas.forEach(([hora, quien], i) => {
    const yy = fy(i), libre = !quien;
    c.strokeStyle = "rgba(47,90,168,0.18)"; c.lineWidth = 2; c.beginPath(); c.moveTo(x + 30, yy + 22); c.lineTo(x + w - 30, yy + 22); c.stroke();
    c.fillStyle = COL.TINTA; c.font = fm(26, true); c.fillText(hora, x + 34, yy + 8);
    if (libre) {
      const k = marcas[i] ?? 0;
      c.fillStyle = k > .5 ? "#1f7a4f" : "rgba(28,30,36,0.35)"; c.font = fa(24, 600); c.fillText("libre", x + 148, yy + 8);
      if (k > .003) { c.save(); c.globalAlpha *= k; c.fillStyle = "#2fb36f"; c.beginPath(); c.arc(x + w - 60, yy, 14 * ease.outBack(k), 0, 6.2832); c.fill(); c.restore(); }
    } else {
      c.fillStyle = "#6b2a20"; c.font = fa(23); c.fillText(quien, x + 148, yy + 8, w - 190 - (candado > .1 ? 30 : 0));
      if (candado > .003) {
        c.save(); c.globalAlpha *= candado; c.translate(x + w - 52, yy - 2);
        c.strokeStyle = "#6b2a20"; c.lineWidth = 4; c.beginPath(); c.arc(0, -8, 9, PI, 0); c.stroke();
        c.fillStyle = "#6b2a20"; rr(c, -13, -8, 26, 20, 4); c.fill();
        c.restore();
      }
    }
  });
  // la regla del código: baja renglón por renglón
  if (barre > 0 && barre < 1) {
    const yb = lerp(fy(0) - 26, fy(filas.length - 1) + 30, barre);
    const g = c.createLinearGradient(0, yb - 22, 0, yb + 22); g.addColorStop(0, "rgba(47,179,111,0)"); g.addColorStop(.5, "rgba(47,179,111,0.35)"); g.addColorStop(1, "rgba(47,179,111,0)");
    c.fillStyle = g; c.fillRect(x + 14, yb - 22, w - 28, 44);
    c.fillStyle = "#1d2a24"; rr(c, x + w - 8, yb - 22, 100, 44, 8); c.fill();
    c.fillStyle = "#7fe0ae"; c.font = fm(22, true); c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("código", x + w + 42, yb + 1);
    c.textAlign = "left"; c.textBaseline = "alphabetic";
  }
}

/** Una nota doblada con un mensaje en palabras (lo que viaja de un agente a otro). */
function nota(c: Ctx, p: Pose, txt: string, color: string) {
  if (p.a <= .003) return;
  c.save(); c.globalAlpha = p.a; c.translate(p.x, p.y); c.rotate(p.rot); c.scale(p.s, p.s);
  c.font = fm(24); const ls = envuelveSimple(c, txt, 330); const w = 380, h = 60 + ls.length * 34;
  sombra(c, -w / 2, -h / 2, w, h, 6, .45, 4, 14, 5, 3);
  c.fillStyle = "#f6f1e4"; rr(c, -w / 2, -h / 2, w, h, 6); c.fill();
  c.strokeStyle = "rgba(0,0,0,0.12)"; c.lineWidth = 2; c.beginPath(); c.moveTo(-w / 2, -h / 2 + 22); c.lineTo(w / 2, -h / 2 + 22); c.stroke();
  c.fillStyle = color; c.textAlign = "left"; c.textBaseline = "alphabetic";
  ls.forEach((l, i) => c.fillText(l, -w / 2 + 24, -h / 2 + 58 + i * 34));
  c.restore();
}
function envuelveSimple(c: Ctx, txt: string, ancho: number) {
  const out: string[] = []; let ln = "";
  for (const p of txt.split(" ")) { const pr = ln ? ln + " " + p : p; if (c.measureText(pr).width > ancho && ln) { out.push(ln); ln = p; } else ln = pr; }
  out.push(ln); return out;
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

// ------------------------------------------------------------------ la escena
export function a17(c: Ctx, t: number, g: any) {
  const m = { ...M0, ...(g.m ?? {}) }, X = { ...TXT0, ...(g.txt ?? {}) };
  const filas: [string, string][] = g.txt?.agenda ?? AGENDA0;                   // txt.agenda: [[hora, quién], …]; "" = libre
  const tramo = t < m.t2 ? 1 : t < m.t3 ? 2 : 3;
  const lp = (s: string) => s.length / 26, cps = g.cps_resp ?? 26, lc = (s: string) => s.length / cps;
  const azul = "#2f5aa8", verde = "#2c6b55";

  // ---- los dos papeles: la comanda de Miga y el papel de Rayo
  const LM: Linea[] = [{ txt: X.pregunta, t: -9, tipo: "fija", color: COL.TINTA }, { txt: X.aRayo, t: m.escribe, color: COL.ACENTO, cps },
    { txt: X.selloRayo, t: m.regresa + 1.2, tipo: "sello", color: azul }, { txt: X.respuesta, t: m.contesta, cps }] as Linea[];
  const LR: Linea[] = [{ txt: "De Migajón: «" + X.mensaje + "»", t: -9, tipo: "fija", color: COL.TINTA }, { txt: X.libres, t: m.libres, tipo: "sello", color: verde },
    { txt: X.decide, t: m.decide, color: azul, cps }] as Linea[];
  const mdM = mide(c, t, LM), pM = poseEn(MAQ_M, PLAT_M, mdM);
  const mdR = mide(c, t, LR), pR = poseEn(MAQ_R, PLAT_R, mdR);

  // ---- cámara (mundo)
  const CAM: [number, number, number, number, number][] = [                       // t, duración, z, x, y
    [0, 0, 1, 540, 760],
    [m.mundo + .9, .9, 1.42, 540, 450], [m.tarjeta - .3, .9, 1.6, 800, 950],
    ...(m.pared > 0 ? [[m.pared - .2, 1.4, .9, 540, 1150]] : []) as [number, number, number, number, number][],
    [m.escribe - .3, .9, 1.45, 540, 440],
    [m.nota - .1, 1.6, .95, 540, 1100],
    [m.t2, .6, .98, 540, 1200], [m.llega + .7, .9, 1.42, 720, 1400], [m.agenda - .4, .9, 1.45, 290, 1430], [m.libres - .4, .8, 1.45, 730, 1400],
    [m.decide + 1.2, 1, 1.42, 720, 1410], [m.privado - .4, .8, 1.5, 290, 1430],
    [m.t3, .6, 1, 540, 1150], [m.regresa + .2, 1.3, .94, 540, 820], [m.contesta - .5, .8, 1.45, 540, 440],
    ...(m.a2aCam > 0 ? [[m.a2aCam - .2, 1.2, .9, 540, 1150], [m.a2aCam + 2.4, 1.2, 1.45, 290, 1430]] : []) as [number, number, number, number, number][],
    [m.sale, 1, 1, 540, 700],
  ];
  let z = 1, cx = 540, cy = 880;
  for (const [t0, d, zz, xx, yy] of CAM) { const k = d ? smooth(prog(t, t0, t0 + d)) : t >= t0 ? 1 : 0; z = lerp(z, zz, k); cx = lerp(cx, xx, k); cy = lerp(cy, yy, k); }
  z *= 1 + .012 * vaiven(t, 7.3); cx += 8 * vaiven(t, 9.1, 1); cy += 10 * vaiven(t, 11.3, 2);

  c.save();
  c.beginPath(); c.rect(0, 290, 1080, 1172); c.clip();
  mostrador(c, t, 1, 540, 760);
  c.setTransform(z, 0, 0, z, 540 - cx * z, 876 - cy * z);

  pared(c, t);
  const brilloT = tramo === 1 ? smooth(prog(t, m.tarjeta, m.tarjeta + .4)) * (1 - smooth(prog(t, m.escribe, m.escribe + .6))) : 0;
  tarjeta(c, t, brilloT, X);

  // ---- la agenda de Rayo
  const barre = tramo === 2 ? prog(t, m.agenda, m.agenda + .3 + .42 * filas.length) : tramo === 3 ? 1 : 0;
  const marcas = filas.map((_, i) => (tramo === 3 ? 1 : tramo === 2 ? smooth(prog(t, m.agenda + .3 + .42 * i + .1, m.agenda + .3 + .42 * i + .35)) : 0));
  const candado = tramo === 2 ? smooth(prog(t, m.privado, m.privado + .4)) : tramo === 3 ? 1 : 0;
  agenda(c, t, filas, barre, marcas, candado);

  // ---- las dos máquinas y sus papeles
  const telP: Pose = { x: 540, y: 300, s: .3, rot: -.05, a: 0 };
  const pMiga: Pose = tramo === 1 && t < m.mundo + 1.1 ? (t < m.mundo ? telP : vuela(telP, pM, prog(t, m.mundo, m.mundo + 1.1), -60))
    : tramo === 3 && t > m.sale ? vuela(pM, { ...telP, y: 200 }, prog(t, m.sale, m.sale + 1.1), -60) : pM;
  comandaV(c, pMiga, t, LM, mdM, "Nº 0910");
  maquina(c, MAQ_M[0], MAQ_M[1], .8, t, { rotulo: "MODELO", golpes: [[m.escribe, m.escribe + lc(X.aRayo)], [m.contesta, m.contesta + lc(X.respuesta)]] });
  const llegaR = tramo === 1 ? 0 : tramo === 2 ? smooth(prog(t, m.llega + .7, m.llega + 1.1)) : 1;
  comandaV(c, { ...pR, a: llegaR }, t, LR, mdR, "msg 1", "RAYO ENVÍOS");
  maquina(c, MAQ_R[0], MAQ_R[1], .8, t, { rotulo: "MODELO", golpes: [[m.decide, m.decide + lc(X.decide)]] });

  // ---- las notas que cruzan la ventanilla
  const ventanilla: Pose = { x: (MURO.v0 + MURO.v1) / 2, y: (MURO.a0 + MURO.a1) / 2, s: .62, rot: 0, a: 1 };
  if (tramo === 1 && t > m.nota) {
    const de: Pose = { x: 540, y: 400, s: .8, rot: -.03, a: 1 };
    const u = prog(t, m.nota, m.nota + 1.6);
    const p = u < .5 ? vuela(de, ventanilla, u * 2, -40) : vuela(ventanilla, { x: pR.x, y: pR.y - 60, s: .8, rot: .03, a: 1 }, (u - .5) * 2, 30);
    nota(c, p, X.mensaje, COL.TINTA);
  }
  if (tramo === 2 && t < m.llega + 1.1) nota(c, { x: pR.x, y: pR.y - 60, s: .8, rot: .03, a: 1 - smooth(prog(t, m.llega + .7, m.llega + 1.1)) }, X.mensaje, COL.TINTA);
  if (tramo === 3 && t < m.regresa + 1.3) {
    const de: Pose = { x: pR.x, y: pR.y - 40, s: .8, rot: .03, a: 1 };
    const u = prog(t, m.regresa, m.regresa + 1.2);
    const p = u < .5 ? vuela(de, ventanilla, u * 2, 40) : vuela(ventanilla, { x: 540, y: 430, s: .8, rot: -.03, a: 1 - prog(u, .9, 1) }, (u - .5) * 2, -30);
    nota(c, p, X.decide, azul);
  }

  // ---- el teléfono (en pantalla)
  c.setTransform(1, 0, 0, 1, 0, 0);
  const msgs: Msg[] = [{ de: "cliente", txt: X.pregunta, t: m.msg, hora: X.hora },
    { de: "negocio", txt: X.respuesta, t: m.sale + 1, escribe: Math.max(.8, m.sale + 1 - m.puntos), hora: X.hora }];
  const vis = (1 - smooth(prog(t, m.mundo - .4, m.mundo + .4))) + smooth(prog(t, m.sale, m.sale + .8));
  c.fillStyle = `rgba(10,11,14,${(.72 * clamp(vis)).toFixed(3)})`; c.fillRect(0, 290, 1080, 1172);
  // al llegar el mensaje vibra dos veces y se ve de cerca (como en la clase 1)
  const bzz = (t0: number) => (t > t0 && t < t0 + .5 ? Math.sin((t - t0) * 70) * .022 * (1 - (t - t0) / .5) : 0);
  const vib = bzz(m.msg) + bzz(m.msg + .75);
  const k1 = smooth(prog(t, .12, 2.82)), k2 = t < m.t2 ? smooth(prog(t, m.puntos + .3, m.mundo - .3)) : 1;
  const zT = lerp(lerp(1.62, 1.1, k1), 1, k2), cyT = lerp(lerp(600, 790, k1), 876, k2);
  const tx0 = 540 + 6 * vaiven(t, 6.1) + 900 * vib, ty0 = lerp(300, 870, vis) + 8 * vaiven(t, 4.7, 1);
  telefono(c, 540 + (tx0 - 540) * zT, 876 + (ty0 - cyT) * zT, lerp(.42, 1, vis) * zT, t, msgs, { alfa: .05 + .95 * vis, rot: .012 * vaiven(t, 5.3, 2) + vib });

  // ---- letreros
  if (tramo === 1) { placa(c, t, "la tarjeta del agente", m.tarjeta + .4, m.pared > 0 ? m.pared : m.escribe); placa(c, t, "le pregunta a otro agente", m.nota + .2, m.fin1 + 1, 420, 1405); }
  if (tramo === 2) { placa(c, t, "las horas libres: código", m.agenda + .6, m.decide); placa(c, t, "Rayo decide qué contesta", m.decide + .6, m.privado); placa(c, t, "esto no sale de aquí", m.privado + .3, m.fin2 + 1); }
  bordes(c);
  c.restore();
}
