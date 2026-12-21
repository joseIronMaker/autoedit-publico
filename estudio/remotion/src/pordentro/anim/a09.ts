// Clase 9 · Memoria larga: la libreta. El lunes Ana le escribe al WhatsApp de la pastelería que es alérgica a la nuez; el
// jueves, en OTRA plática, pide el pastel de zanahoria. Cada plática es su propio hilo (su propia comanda, que empieza en
// blanco). Lo que cruza de una a otra es la LIBRETA de la dueña: el modelo (la máquina de escribir) decide qué merece
// anotarse y lo pide con la herramienta `apunta` (el lápiz); antes de cada llamada, el programa copia la libreta en un
// pósit y lo pega en la comanda. Así, el jueves, el modelo «se acuerda»: lo lee.
//
// TRAMOS (entre uno y otro el montaje enseña capturas; todo sale de t y de g.m):
//   1 · el problema, el lunes y el jueves  m.msg1 − .3 → m.lee2 + 2   (mensaje; la máquina, dos comandas en blanco, la
//       libreta; se anota la alergia y contesta; el jueves, un hilo nuevo y el pósit de la libreta)
//   2 · cierre .................. m.junta − .3 → m.fin   (las dos comandas y la libreta que entra en ambas; el teléfono)
// MARCAS (g.m), en segundos absolutos del video:
//   msg1 llega el mensaje (el teléfono vibra; la cámara se aleja desde el cuadro 0) · puntos: la pastelería «escribiendo…»
//   tarde: la cámara se acerca al mensaje · prende: baja el teléfono; aparecen la máquina y la libreta
//   previa: letrero con el mensaje del jueves · nuez0: «lleva nuez» · blanco: caen dos comandas en blanco, una por plática
//   libreta0: la cámara va a la libreta, que brilla · mesa1 la comanda del lunes vuela a la máquina (1.1 s)
//   decide la idea que merece anotarse se levanta de la comanda (con ruido, también la que no) · juzga: palomita (y tache)
//   pide1 la máquina teclea X.pide1 · anota la nota vuela a la libreta y el lápiz la escribe (+.8 → +.8 + len(nota)/18)
//   sello1: cae el sello X.sello1 · contesta1 la máquina teclea resp1 (CPS) · cierra1 la comanda del lunes se archiva
//   msg2 sube el teléfono con el mensaje del jueves · nuevo2 baja el teléfono; la comanda «jueves» entra a la máquina (1.1 s)
//   lee2 la libreta brilla y su pósit vuela a la comanda (pega en +.9) · pide2 teclea X.pide2 (si no está vacío) y su sello
//   cae en sello2 · contesta2 teclea resp2 · junta las dos comandas y la libreta, juntas · final sube el teléfono; resp2 en +.8
// TEXTOS (g.txt): quien, hilo1, hilo2, hora1, hora2, msg1, nota (lo que apunta), ruido (algo del mensaje que NO se anota; ""
//   lo quita), pide1, sello1, resp1, msg2, pide2 y sello2 ("" los quita), resp2.
// SONIDOS, para P.grafico(..., sonidos={...}):
//   burbujas: [m.msg1, m.msg2, m.final + .8]
//   maquina:  [[m.pide1, m.pide1 + len(pide1)/CPS_PIDE], [m.contesta1, m.contesta1 + len(resp1)/CPS]]   (y lo del jueves si se ve)
//   vuelos:   [m.blanco, m.mesa1, m.decide, m.anota, m.cierra1, m.nuevo2, m.lee2, m.junta]
//   sellos:   [m.juzga, m.sello1]
//   tarjetas: [m.anota + .8, m.lee2 + .9]                (la nota toca la libreta; el pósit se pega)
import { clamp, ease, lerp, prog, smooth } from "../../kit";
import { aparece, bez, bordes, COL, comanda, Ctx, envuelve, escritoHasta, fm, fs, Linea, maquina, mostrador, Msg, pista, rr, sombra, telefono, vaiven } from "./mostrador";

export const DUR0 = 58;
export const CPS = 60, CPS_PIDE = 40;                    // letras por segundo de la máquina (respuestas y pedidos)
const M0 = {
  msg1: .3, puntos: 2.3, tarde: 2.9, prende: 4.6, previa: 6.4, nuez0: 8.4, blanco: 10.2, libreta0: 13.4,
  mesa1: 16, decide: 17.6, juzga: 18.8, pide1: 19.8, anota: 21.8, sello1: 24, contesta1: 25, cierra1: 28,
  msg2: 29, nuevo2: 31, lee2: 32.6, pide2: 35, sello2: 36.4, contesta2: 37.2,
  junta: 47.6, final: 53, fin: 58,
};
// Textos de prueba: el montaje pone los de la corrida grabada.
const TXT0 = {
  quien: "Ana", hilo1: "lunes", hilo2: "jueves", hora1: "lun 11:20", hora2: "jue 17:05",
  msg1: "Hola, soy Ana. Ando a las carreras, pero les aviso: soy alérgica a la nuez.",
  nota: "Ana: alérgica a la nuez", ruido: "anda a las carreras",
  pide1: "pide → apunta(\"Ana es alérgica a la nuez\")", sello1: "apuntado",
  resp1: "¡Gracias por avisar, Ana! Lo tomamos en cuenta.",
  msg2: "Quiero el de zanahoria para el sábado, para 20.",
  pide2: "pide → catalogo()", sello2: "zanahoria: lleva nuez",
  resp2: "Ana, ojo: el de zanahoria lleva nuez. ¿Te late el de chocolate o el de tres leches?",
};

// ------------------------------------------------------------------ utilidades de la escena
type K = [number, number, number, number, number];
function camara(t: number, claves: K[]) {
  let z = 1, cx = 540, cy = 880;
  for (const [t0, d, zz, xx, yy] of claves) { const k = d ? smooth(prog(t, t0, t0 + d)) : t >= t0 ? 1 : 0; z = lerp(z, zz, k); cx = lerp(cx, xx, k); cy = lerp(cy, yy, k); }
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

// ------------------------------------------------------------------ la libreta de la dueña (el store)
const LW = 280, LH = 430, LIN = 46, LX0 = 46, LY0 = 156;
/** Cómo se parte la nota en renglones de la libreta. */
function renglones(c: Ctx, txt: string) { c.save(); c.font = fs(31, true); const ls = envuelve(c, txt, LW - LX0 - 26); c.restore(); return ls; }
function libreta(c: Ctx, cx: number, cy: number, s: number, rot: number, t: number, nota: string, t0: number, cps: number, o: { alfa?: number; brilla?: number } = {}) {
  const alfa = o.alfa ?? 1; if (alfa <= .003) return;
  c.save(); c.globalAlpha *= alfa; c.translate(cx, cy); c.rotate(rot); c.scale(s, s); c.translate(-LW / 2, -LH / 2);
  const br = o.brilla ?? 0;
  if (br > .003) {
    const g = c.createRadialGradient(LW / 2, LH / 2, 40, LW / 2, LH / 2, 330);
    g.addColorStop(0, `rgba(255,200,140,${.28 * br})`); g.addColorStop(1, "rgba(255,200,140,0)");
    c.fillStyle = g; c.fillRect(-200, -200, LW + 400, LH + 400);
  }
  sombra(c, 0, 0, LW, LH, 10, .5, 8, 22, 6, 5);
  c.fillStyle = "#5a2a22"; rr(c, 8, 10, LW, LH, 12); c.fill();                                   // la pasta, asomando
  c.fillStyle = COL.PAPEL; rr(c, 0, 0, LW, LH, 10); c.fill();
  const pg = c.createLinearGradient(0, 0, LW, LH); pg.addColorStop(0, "rgba(255,255,255,0.16)"); pg.addColorStop(1, "rgba(120,100,60,0.14)");
  c.fillStyle = pg; rr(c, 0, 0, LW, LH, 10); c.fill();
  c.strokeStyle = "rgba(90,120,150,0.30)"; c.lineWidth = 1.5;
  for (let y = LY0 + 12; y < LH - 16; y += LIN) { c.beginPath(); c.moveTo(16, y); c.lineTo(LW - 16, y); c.stroke(); }
  c.strokeStyle = "rgba(200,80,60,0.4)"; c.beginPath(); c.moveTo(LX0 - 10, 70); c.lineTo(LX0 - 10, LH - 10); c.stroke();
  // espiral
  for (let i = 0; i < 9; i++) {
    const x = 26 + i * (LW - 52) / 8;
    c.fillStyle = "#0c0d10"; c.beginPath(); c.arc(x, 22, 6, 0, 6.2832); c.fill();
    c.strokeStyle = "#a8adb6"; c.lineWidth = 4; c.beginPath(); c.ellipse(x, 10, 7, 16, 0, Math.PI * .1, Math.PI * 1.15); c.stroke();
  }
  c.fillStyle = COL.TINTA; c.font = fm(26, true); c.textAlign = "left"; c.textBaseline = "alphabetic";
  c.fillText("LIBRETA", LX0, 80);
  c.fillStyle = COL.GRIS; c.font = fm(19); c.textAlign = "right"; c.fillText("store", LW - 22, 80); c.textAlign = "left";
  // la nota, a mano
  c.font = fs(31, true); c.fillStyle = COL.TINTA_AZUL;
  let resta = Math.floor(clamp((t - t0) * cps, 0, nota.length));
  renglones(c, nota).forEach((l, j) => { if (resta <= 0) return; c.font = fs(31, true); c.fillText(l.slice(0, resta), LX0, LY0 + j * LIN); resta -= l.length + 1; });
  c.restore();
}
/** Dónde está, en el mundo, la letra que el lápiz va escribiendo. */
function puntaEn(c: Ctx, cx: number, cy: number, s: number, rot: number, t: number, nota: string, t0: number, cps: number): [number, number] {
  const ls = renglones(c, nota);
  let resta = Math.floor(clamp((t - t0) * cps, 0, nota.length)), lx = LX0, ly = LY0;
  c.save(); c.font = fs(31, true);
  for (let j = 0; j < ls.length; j++) {
    const n = Math.min(resta, ls[j].length);
    lx = LX0 + c.measureText(ls[j].slice(0, n)).width; ly = LY0 + j * LIN;
    if (resta <= ls[j].length) break;
    resta -= ls[j].length + 1;
  }
  c.restore();
  return local(cx, cy, s, rot, lx - LW / 2, ly - LH / 2);
}
const local = (cx: number, cy: number, s: number, rot: number, x: number, y: number): [number, number] =>
  [cx + s * (x * Math.cos(rot) - y * Math.sin(rot)), cy + s * (x * Math.sin(rot) + y * Math.cos(rot))];

// ------------------------------------------------------------------ el lápiz: la herramienta `apunta`
function lapiz(c: Ctx, px: number, py: number, ang: number, activo: number) {
  c.save(); c.translate(px, py); c.rotate(ang);                    // (px, py) es la punta; el cuerpo va hacia +x
  c.fillStyle = "rgba(0,0,0,0.32)"; rr(c, 14, 10, 240, 24, 8); c.fill();
  c.fillStyle = "#e3c9a0"; c.beginPath(); c.moveTo(0, 0); c.lineTo(42, -11); c.lineTo(42, 11); c.closePath(); c.fill();   // madera
  c.fillStyle = "#2a2a2e"; c.beginPath(); c.moveTo(0, 0); c.lineTo(13, -3.5); c.lineTo(13, 3.5); c.closePath(); c.fill(); // grafito
  const g = c.createLinearGradient(0, -11, 0, 11); g.addColorStop(0, "#d9a441"); g.addColorStop(.5, "#b9832c"); g.addColorStop(1, "#7d561c");
  c.fillStyle = g; c.fillRect(42, -11, 170, 22);
  c.fillStyle = "#b9bec7"; c.fillRect(212, -12, 22, 24);
  c.fillStyle = "#c97b6d"; rr(c, 232, -11, 22, 22, 6); c.fill();
  c.restore();
  // la etiqueta con el nombre de la herramienta, colgando del extremo
  const ex = px + Math.cos(ang) * 236, ey = py + Math.sin(ang) * 236;
  c.save(); c.strokeStyle = "rgba(237,234,227,0.5)"; c.lineWidth = 2; c.beginPath(); c.moveTo(ex, ey); c.lineTo(ex + 18, ey + 34); c.stroke();
  c.font = fm(26, true); const w = c.measureText("apunta").width + 28;
  c.fillStyle = "#1a1c22"; rr(c, ex - 4, ey + 34, w, 46, 10); c.fill();
  c.strokeStyle = `rgba(224,98,63,${.35 + .65 * activo})`; c.lineWidth = 2 + 2 * activo; rr(c, ex - 4, ey + 34, w, 46, 10); c.stroke();
  c.fillStyle = activo > .5 ? COL.ACENTO : COL.LUZ; c.textAlign = "left"; c.textBaseline = "middle"; c.fillText("apunta", ex + 10, ey + 58);
  c.restore();
}

// ------------------------------------------------------------------ una idea suelta del mensaje (¿se anota?)
function idea(c: Ctx, x: number, y: number, rot: number, s: number, txt: string, alfa: number, marca: number, si: boolean) {
  if (alfa <= .003) return;
  c.save(); c.globalAlpha *= alfa; c.translate(x, y); c.rotate(rot); c.scale(s, s);
  c.font = fs(30, true); const ls = envuelve(c, txt, 230);
  const w = Math.max(...ls.map((l) => c.measureText(l).width)) + 40, h = ls.length * 40 + 26;
  sombra(c, -w / 2, -h / 2, w, h, 6, .4, 4, 12, 4, 3);
  c.fillStyle = "#efe7d4"; rr(c, -w / 2, -h / 2, w, h, 6); c.fill();
  c.fillStyle = COL.TINTA; c.textAlign = "center"; c.textBaseline = "alphabetic";
  ls.forEach((l, j) => c.fillText(l, 0, -h / 2 + 42 + j * 40));
  if (marca > .003) {                                               // la decisión: una palomita o un tache
    c.lineCap = "round"; c.lineWidth = 7;
    if (si) {
      const k = clamp(marca), A = [w / 2 - 26, -h / 2 + 2], B = [w / 2 - 10, -h / 2 + 18], D = [w / 2 + 18, -h / 2 - 18];
      c.strokeStyle = "#2c6b55"; c.beginPath(); c.moveTo(A[0], A[1]);
      if (k < .4) c.lineTo(lerp(A[0], B[0], k / .4), lerp(A[1], B[1], k / .4));
      else { c.lineTo(B[0], B[1]); c.lineTo(lerp(B[0], D[0], (k - .4) / .6), lerp(B[1], D[1], (k - .4) / .6)); }
      c.stroke();
    } else {
      c.strokeStyle = COL.ACENTO; c.beginPath(); c.moveTo(-w / 2 + 8, 0); c.lineTo(-w / 2 + 8 + (w - 16) * clamp(marca), 0); c.stroke();
    }
  }
  c.restore();
}

// ------------------------------------------------------------------ el pósit: la libreta copiada dentro de la comanda
function posit(c: Ctx, x: number, y: number, rot: number, s: number, txt: string, alfa: number) {
  if (alfa <= .003) return;
  c.save(); c.globalAlpha *= alfa; c.translate(x, y); c.rotate(rot); c.scale(s, s);
  const w = 270; c.font = fs(28, true); const ls = envuelve(c, txt, w - 36); const h = 58 + ls.length * 36;
  sombra(c, -w / 2, -h / 2, w, h, 3, .45, 4, 14, 4, 3);
  c.fillStyle = "#f3dc8c"; c.fillRect(-w / 2, -h / 2, w, h);
  const g = c.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, "rgba(255,255,255,0.2)"); g.addColorStop(1, "rgba(150,110,30,0.18)");
  c.fillStyle = g; c.fillRect(-w / 2, -h / 2, w, h);
  c.fillStyle = "#7d4a16"; c.font = fm(22, true); c.textAlign = "left"; c.textBaseline = "alphabetic";
  c.fillText("DE LA LIBRETA", -w / 2 + 18, -h / 2 + 32);
  c.fillStyle = COL.TINTA_AZUL; c.font = fs(28, true);
  ls.forEach((l, j) => c.fillText(l, -w / 2 + 18, -h / 2 + 66 + j * 36));
  c.restore();
}

// ------------------------------------------------------------------ dónde está cada cosa
const MAQ: [number, number] = [540, 1262], MAQ_S = .95;
const CW = 440, CH = 640;
const EN_MAQ: Pose = { x: 540, y: 885, s: 1, rot: 0, a: 1 };
const DESDE_TEL: Pose = { x: 540, y: 700, s: .35, rot: -.05, a: 0 };
const ARCHIVO: Pose = { x: 130, y: 1240, s: .3, rot: -.2, a: .55 };
const IZQ3: Pose = { x: 285, y: 1000, s: .6, rot: -.05, a: 1 }, DER3: Pose = { x: 795, y: 1000, s: .6, rot: .05, a: 1 };
const LIB1: Pose = { x: 178, y: 640, s: 1, rot: -.03, a: 1 }, LIB3: Pose = { x: 540, y: 540, s: .9, rot: 0, a: 1 };
const BL1: Pose = { x: 560, y: 790, s: .6, rot: -.04, a: 1 }, BL2: Pose = { x: 880, y: 790, s: .6, rot: .05, a: 1 };   // las dos comandas en blanco

export function a09(c: Ctx, t: number, g: any) {
  const m = { ...M0, ...(g.m ?? {}) }, X = { ...TXT0, ...(g.txt ?? {}) };
  const cps = 18, t0nota = m.anota + .8, finNota = t0nota + X.nota.length / cps;
  const larga = (s: string, cps = CPS) => s.length / cps;

  // ---- las dos comandas: una por plática (cada una es un hilo)
  const L1: Linea[] = [
    { txt: `${X.quien}: ${X.msg1}`, t: 0, tipo: "fija", color: COL.TINTA },
    { txt: X.pide1, t: m.pide1, color: COL.ACENTO, cps: CPS_PIDE },
    { txt: X.sello1, t: m.sello1, tipo: "sello", color: "#2c6b55" },
    { txt: `Miga: ${X.resp1}`, t: m.contesta1, cps: CPS },
  ];
  const L2: Linea[] = [{ txt: `${X.quien}: ${X.msg2}`, t: 0, tipo: "fija", color: COL.TINTA }];
  if (X.pide2) L2.push({ txt: X.pide2, t: m.pide2, color: COL.ACENTO, cps: CPS_PIDE }, { txt: X.sello2, t: m.sello2, tipo: "sello", color: "#2c6b55" });
  L2.push({ txt: `Miga: ${X.resp2}`, t: m.contesta2, cps: CPS });
  const sube = (L: Linea[], ti: number) => Math.max(0, escritoHasta(c, ti, L, CW) - 470);
  const enMaq = (L: Linea[], ti: number): Pose => ({ ...EN_MAQ, y: EN_MAQ.y - sube(L, ti) });

  // ---- al principio, dos comandas en blanco: una por plática (cada una es un hilo)
  const cae = (q: Pose, t0: number): Pose => { const u = ease.outCubic(prog(t, t0, t0 + .9)); return { ...q, y: q.y - 700 * (1 - u), rot: q.rot + .25 * (1 - u), a: smooth(prog(t, t0, t0 + .3)) }; };
  let b2: Pose | null = null;
  if (t >= m.blanco + .25 && t < m.mesa1 - .2) { b2 = cae(BL2, m.blanco + .25); b2.a *= 1 - smooth(prog(t, m.mesa1 - 1, m.mesa1 - .2)); b2.y -= 260 * ease.inCubic(prog(t, m.mesa1 - 1, m.mesa1 - .2)); }
  let p1: Pose | null = null, vacia1 = false;
  if (t >= m.blanco && t < m.mesa1) { p1 = cae(BL1, m.blanco); vacia1 = true; }
  else if (t >= m.mesa1) {
    if (t < m.mesa1 + 1.1) p1 = vuela(BL1, EN_MAQ, prog(t, m.mesa1, m.mesa1 + 1.1), -80);
    else if (t < m.cierra1) p1 = enMaq(L1, t);
    else if (t < m.cierra1 + 1.1) p1 = vuela(enMaq(L1, m.cierra1), ARCHIVO, prog(t, m.cierra1, m.cierra1 + 1.1), -60);
    else if (t < m.junta + .3) p1 = ARCHIVO;
    else p1 = vuela(ARCHIVO, IZQ3, prog(t, m.junta + .3, m.junta + 1.5), -100);
  }
  let p2: Pose | null = null;
  if (t >= m.nuevo2) {
    const arriba: Pose = { ...EN_MAQ, y: EN_MAQ.y - 900, a: 0 };
    if (t < m.nuevo2 + 1.1) p2 = vuela(arriba, EN_MAQ, prog(t, m.nuevo2, m.nuevo2 + 1.1), 0);
    else if (t < m.junta) p2 = enMaq(L2, t);
    else p2 = vuela(enMaq(L2, m.junta), DER3, prog(t, m.junta, m.junta + 1.2), -120);
  }

  // ---- la libreta: a la izquierda; en el cierre, arriba y al centro
  const pl = t < m.junta + .2 ? LIB1 : vuela(LIB1, LIB3, prog(t, m.junta + .2, m.junta + 1.4), -60);
  const brilla = smooth(prog(t, m.lee2 - .3, m.lee2)) * (1 - smooth(prog(t, m.lee2 + 1.2, m.lee2 + 1.8)))
    + smooth(prog(t, m.libreta0, m.libreta0 + .5)) * (1 - smooth(prog(t, m.mesa1 - .6, m.mesa1)))
    + smooth(prog(t, m.junta + 1.4, m.junta + 2)) * (1 - smooth(prog(t, m.final - 1, m.final - .6)));
  const notaY = local(pl.x, pl.y, pl.s, pl.rot, LX0 + 90 - LW / 2, LY0 - 12 - LH / 2);

  // ---- las dos ideas que se levantan del mensaje del martes
  const origen: Pose = { x: 540, y: EN_MAQ.y - CH / 2 + 160, s: .6, rot: 0, a: 0 };
  const flotaSi: Pose = { x: 905, y: 620, s: .92, rot: -.03, a: 1 }, flotaNo: Pose = { x: 905, y: 800, s: .92, rot: .04, a: 1 };
  const hay = !!X.ruido;
  let iSi: Pose | null = null, iNo: Pose | null = null;
  if (t >= m.decide && t < t0nota + .6) {
    const u = prog(t, m.decide, m.decide + .9);
    iSi = t < m.anota ? vuela(origen, hay ? flotaSi : { ...flotaSi, y: 700 }, u, -60) : vuela(hay ? flotaSi : { ...flotaSi, y: 700 }, { x: notaY[0], y: notaY[1], s: .8, rot: -.03, a: 1 }, prog(t, m.anota, t0nota), -120);
    if (t > m.anota) iSi.a = 1 - smooth(prog(t, t0nota - .1, t0nota + .5));
    iSi.y += 5 * vaiven(t, 1.7);
  }
  if (hay && t >= m.decide && t < m.juzga + 1.6) {
    iNo = vuela(origen, flotaNo, prog(t, m.decide + .15, m.decide + 1.05), -40);
    const caeT = Math.max(0, t - m.juzga - .55);
    iNo = { ...iNo, y: iNo.y + 900 * caeT * caeT, rot: iNo.rot + 1.2 * caeT, a: iNo.a * (1 - smooth(prog(t, m.juzga + .9, m.juzga + 1.5))) };
    iNo.y += 5 * vaiven(t, 1.9, 1);
  }

  // ---- el lápiz: descansa sobre la libreta y escribe la nota
  const reposo = local(pl.x, pl.y, pl.s, pl.rot, 120, LH / 2 + 48);           // acostado debajo de la libreta
  const punta = puntaEn(c, pl.x, pl.y, pl.s, pl.rot, t, X.nota, t0nota, cps);
  const escribiendo = t > t0nota && t < finNota;
  const vaHacia = smooth(prog(t, t0nota - .4, t0nota)) * (1 - smooth(prog(t, finNota + .1, finNota + .6)));
  let lx = lerp(reposo[0], punta[0], vaHacia), ly = lerp(reposo[1], punta[1], vaHacia);
  if (escribiendo) { lx += 2 * Math.sin(t * 41); ly += 3 * Math.sin(t * 27) - 4; }
  const angL = lerp(Math.PI + .06, 1.95, vaHacia) + pl.rot;
  const activa = smooth(prog(t, m.pide1 + .4, m.pide1 + .8)) * (1 - smooth(prog(t, finNota + .2, finNota + .7)));

  // ---- cámara
  const CAM: K[] = [
    [0, 0, 1.62, 540, 600], [.12, 2.7, 1.1, 540, 790], [m.tarde, 1.4, 1.34, 540, 690],   // el arranque no se queda quieto
    [m.prende, 1.1, .96, 540, 860], [m.previa, 1.6, 1.05, 600, 840], [m.blanco - .3, 1, 1, 580, 900], [m.libreta0 - .3, 1, 1.3, 250, 700],
    [m.mesa1, 1.1, 1.06, 560, 860], [m.decide - .2, .8, 1.1, 650, 790], [m.pide1 - .2, .7, 1.16, 610, 880],
    [m.anota + .1, .9, 1.22, 330, 700], [m.anota + 2.3, .7, 1.16, 560, 880],
    [m.cierra1, 1, .97, 540, 860],
    [m.msg2 - .8, .7, 1, 540, 880], [m.nuevo2, 1, 1.12, 540, 880], [m.lee2 - .2, .8, 1.05, 420, 760], [m.lee2 + 1.1, 1.4, 1.18, 560, 760],
    [(X.pide2 ? m.pide2 : m.contesta2) - .3, .7, 1.16, 540, 880],
    [m.junta, 1.3, 1.03, 540, 850],
    [m.final - .8, .8, 1, 540, 880], [m.final + 1.3, 2.4, 1.3, 540, 1010], [m.final + 3.9, 2.4, 1.08, 560, 900],
  ];
  const { z, cx, cy } = camara(t, CAM);

  c.save();
  c.beginPath(); c.rect(0, 290, 1080, 1172); c.clip();
  mostrador(c, t, 1, 540, 900);
  c.setTransform(z, 0, 0, z, 540 - cx * z, 876 - cy * z);

  // ---- la libreta y, en el cierre, las vías que la llevan a cada plática
  const vias = smooth(prog(t, m.junta + 1.3, m.junta + 1.9)) * (1 - smooth(prog(t, m.final - 1, m.final - .5)));
  if (vias > .003) {
    pista(c, [[LIB3.x - 80, LIB3.y + 196], [LIB3.x - 130, 760], [IZQ3.x + 60, 730], [IZQ3.x + 20, IZQ3.y - 200]], t, vias);
    pista(c, [[LIB3.x + 80, LIB3.y + 196], [LIB3.x + 130, 760], [DER3.x - 60, 730], [DER3.x - 20, DER3.y - 200]], t, vias);
  }
  libreta(c, pl.x, pl.y, pl.s, pl.rot, t, X.nota, t0nota, cps, { brilla, alfa: aparece(t, m.prende - .2, .6) });

  // ---- las comandas
  const dibuja = (p: Pose | null, L: Linea[], hilo: string, oscura = 0) => {
    if (!p || p.a <= .003) return;
    if (L.length === 0) { comanda(c, p.x - CW * p.s / 2, p.y - CH * p.s / 2, p.rot, p.s, t, [], { w: CW, h: CH, alfa: p.a, titulo: `HILO «${hilo}»`, num: "" }); return; }
    const escrito = escritoHasta(c, t, L, CW);
    comanda(c, p.x - CW * p.s / 2, p.y - CH * p.s / 2, p.rot, p.s, t, L, { w: CW, h: Math.max(CH, escrito + 70), alfa: p.a, titulo: `HILO «${hilo}»`, num: "" });
    if (oscura > .003) { c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.fillStyle = `rgba(10,11,14,${.45 * oscura})`; c.fillRect(-CW * p.s / 2, -CH * p.s / 2, CW * p.s, Math.max(CH, escrito + 70) * p.s); c.restore(); }
  };
  const apaga1 = smooth(prog(t, m.cierra1 + .6, m.cierra1 + 1.1)) * (1 - smooth(prog(t, m.junta + .3, m.junta + 1)));
  dibuja(p1, vacia1 ? [] : L1, X.hilo1, apaga1);
  dibuja(b2, [], X.hilo2);
  // encima de las comandas en blanco, de quién es cada una (la letra de la comanda, a esa escala, no se lee)
  const rb = smooth(prog(t, m.blanco + .5, m.blanco + 1)) * (1 - smooth(prog(t, m.libreta0 + .4, m.libreta0 + 1)));
  if (rb > .003) {
    c.save(); c.globalAlpha = rb; c.font = fs(34, true); c.fillStyle = COL.LUZ; c.textAlign = "center";
    c.fillText(`plática del ${X.hilo1}`, BL1.x, BL1.y - CH * BL1.s / 2 - 34); c.fillText(`plática del ${X.hilo2}`, BL2.x, BL2.y - CH * BL2.s / 2 - 34);
    c.restore();
  }
  dibuja(p2, L2, X.hilo2);
  // el pósit: sale de la libreta y se pega en la esquina de la comanda del jueves
  if (t >= m.lee2 && p2) {
    const esquina = (q: Pose): Pose => { const [x, y] = local(q.x, q.y, q.s, q.rot, 165, -CH / 2 + 18); return { x, y, s: q.s, rot: q.rot + .05, a: 1 }; };
    const pp = t < m.lee2 + .9 ? vuela({ x: notaY[0], y: notaY[1], s: .9, rot: -.03, a: 1 }, esquina(p2), prog(t, m.lee2, m.lee2 + .9), -120) : esquina(p2);
    posit(c, pp.x, pp.y, pp.rot, pp.s, X.nota, smooth(prog(t, m.lee2, m.lee2 + .15)));
  }
  // rótulos de cada plática en el cierre
  const r3 = smooth(prog(t, m.junta + 1.3, m.junta + 1.8)) * (1 - smooth(prog(t, m.final - 1, m.final - .5)));
  if (r3 > .003) {
    c.save(); c.globalAlpha = r3; c.font = fs(34, true); c.fillStyle = COL.LUZ; c.textAlign = "center";
    c.fillText(`plática del ${X.hilo1}`, IZQ3.x, 1252); c.fillText(`plática del ${X.hilo2}`, DER3.x, 1252);
    c.font = fm(24); c.fillStyle = COL.GRIS; c.fillText("un hilo", IZQ3.x, 1290); c.fillText("otro hilo", DER3.x, 1290);
    c.restore();
  }

  // ---- las ideas sueltas y el lápiz
  if (iNo) idea(c, iNo.x, iNo.y, iNo.rot, iNo.s, X.ruido, iNo.a, smooth(prog(t, m.juzga, m.juzga + .4)), false);
  if (iSi) idea(c, iSi.x, iSi.y, iSi.rot, iSi.s, X.nota, iSi.a, smooth(prog(t, m.juzga + .2, m.juzga + .6)), true);
  const aL = (1 - smooth(prog(t, m.junta - .2, m.junta + .3))) * aparece(t, m.prende - .2, .6);
  if (aL > .003) { c.save(); c.globalAlpha = aL; lapiz(c, lx, ly, angL, activa); c.restore(); }

  // ---- la máquina
  const golpes: [number, number][] = [[m.pide1, m.pide1 + larga(X.pide1, CPS_PIDE)], [m.contesta1, m.contesta1 + larga(X.resp1)], [m.contesta2, m.contesta2 + larga(X.resp2)]];
  if (X.pide2) golpes.push([m.pide2, m.pide2 + larga(X.pide2, CPS_PIDE)]);
  maquina(c, MAQ[0], MAQ[1], MAQ_S, t, { golpes, alfa: aparece(t, m.prende, .6) * (1 - smooth(prog(t, m.junta, m.junta + .8))) });

  // ---- el teléfono
  const sube2 = (a: number, b: number) => smooth(prog(t, a - .8, a - .1)) * (1 - smooth(prog(t, b, b + .7)));
  const arriba = Math.max(1 - smooth(prog(t, m.prende - .6, m.prende + .1)), sube2(m.msg2, m.nuevo2), smooth(prog(t, m.final - .8, m.final - .1)));
  const msgs: Msg[] = [
    { de: "cliente", txt: X.msg1, t: m.msg1, escribe: .6, hora: X.hora1 },
    { de: "negocio", txt: X.resp1, t: m.cierra1, escribe: Math.max(.6, m.cierra1 - m.puntos), hora: X.hora1 },   // «escribiendo…» desde el arranque
    { de: "cliente", txt: X.msg2, t: m.msg2, hora: X.hora2 }, { de: "negocio", txt: X.resp2, t: m.final + .8, escribe: .8, hora: X.hora2 },
  ];
  // al llegar cada mensaje, el teléfono vibra dos veces
  const bzz = (t0: number) => (t > t0 && t < t0 + .5 ? Math.sin((t - t0) * 70) * .022 * (1 - (t - t0) / .5) : 0);
  const vibra = bzz(m.msg1) + bzz(m.msg1 + .75) + bzz(m.msg2) + bzz(m.msg2 + .75);
  if (arriba > .003) telefono(c, 540 + 5 * vaiven(t, 6.1) + 900 * vibra, lerp(2080, 870, arriba) + 7 * vaiven(t, 7.7, 1), 1, t, msgs,
    { rot: .05 * (1 - arriba) + .006 * vaiven(t, 9.3, 2) + vibra });

  // ---- letreros
  c.setTransform(1, 0, 0, 1, 0, 0);
  bordes(c);
  cartel(c, t, m.previa, m.nuez0 - .1, "días después, otra plática:", "el de zanahoria");
  cartel(c, t, m.nuez0, m.blanco - .1, "el de zanahoria", "lleva nuez");
  cartel(c, t, m.blanco + .3, m.libreta0 - .1, "cada plática, su hilo:", "empieza en blanco");
  cartel(c, t, m.libreta0, m.mesa1 - .1, "la libreta:", "sirve en todas las pláticas");
  cartel(c, t, m.mesa1 + .6, m.decide - .1, `plática del ${X.hilo1}:`, "un hilo");
  cartel(c, t, m.decide + .2, m.pide1 + .3, "¿qué merece", "anotarse?");
  cartel(c, t, m.pide1 + .3, m.anota + .2, "el modelo lo pide con", "apunta");
  cartel(c, t, m.anota + .2, m.contesta1, "queda en la libreta,", "fuera del hilo");
  cartel(c, t, m.cierra1 + .2, m.msg2 - .9, `fin de la plática del ${X.hilo1}`);
  cartel(c, t, m.nuevo2 + .3, m.lee2 - .1, "otra plática:", "un hilo nuevo, en blanco");
  cartel(c, t, m.lee2 - .1, (X.pide2 ? m.pide2 : m.contesta2) - .1, "antes de llamar al modelo,", "copia la libreta");
  c.restore();
}
