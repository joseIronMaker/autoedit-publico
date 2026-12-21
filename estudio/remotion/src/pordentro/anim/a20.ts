// Clase 20 · El servicio. Memo le escribe al WhatsApp de la pastelería: «¿Hay lugar el viernes para un chocolate mediano?».
// Pero Miga, el agente, vive en una TERMINAL: el local está cerrado y el mensaje rebota en la puerta. Salir son tres cosas.
// Mecanismo, con objetos del mostrador:
//   · Una puerta: la placa de latón «bin/revisa» con dos focos (pruebas y evals). Mientras la voz los nombra, cada foco
//     parpadea en ámbar (se está revisando); se prenden en verde (la corrida real pasó) mientras el video enseña la captura.
//     Con los dos verdes, el letrero gira de CERRADO a ABIERTO y la puerta se abre.
//   · Una dirección: la placa «POST /mensaje» sobre la puerta. Por ahí entran sobres de cualquier programa (el WhatsApp, una
//     página, otro agente), cada uno con su HILO, y esperan su turno en el alambre.
//   · Un permiso: el sobre de Lucía, la dueña («Devuélvele a Sofía sus 575 de anticipo»), llega a la máquina de escribir (el
//     MODELO); quiere reembolsar, así que la comanda se congela EN PAUSA y la pausa sale por la puerta hasta el teléfono de
//     Lucía. Ella contesta /aprueba, suena la campana «POST /aprueba», la comanda se descongela y se sella el reembolso.
// Abre y cierra en el teléfono de Memo: vibra dos veces y la cámara se aleja desde el cuadro 0; no hay «escribiendo…» al
// principio porque nadie del otro lado ve el mensaje: aparece hasta que Miga ya es un servicio (`sale`).
// Tiempos (`g.m`) y textos (`g.txt`) de prueba: el montaje pone los de la voz y la corrida. `g.cps_resp` = letras por segundo.
//
// TRAMOS (entre uno y otro el video enseña capturas; la escena retoma sola en cualquier instante):
//   1 · [0 … fin1]   msg (el WhatsApp de Memo), mundo (el local cerrado), choca (el mensaje rebota en la puerta),
//                    terminal (la única que le habla a Miga), tres (la cámara se aleja: tres cosas).
//   2 · [t2 … fin2]  revisa (la terminal corre bin/revisa), chequea1 / chequea2 (cada foco parpadea), pruebas / evals (se
//                    prenden), listo (el letrero gira a ABIERTO), abre (la puerta se abre; se prende «POST /mensaje»).
//   3 · [t3 … fin]   entra (entran tres sobres, cada uno con su hilo, y van a la fila), llega (el de Lucía a la máquina), pide
//                    (quiere reembolsar), pausa (la comanda se congela; la pausa sale), lucia (el teléfono de Lucía), aprueba
//                    (contesta /aprueba y suena la campana), recibe (sello), contesta, sale (el teléfono de Memo, con su respuesta).
//
// SONIDOS (como función de las marcas; len() = caracteres, cps = g.cps_resp):
//   burbujas: [0, m.lucia + .4, m.aprueba - .2, m.sale + 1]
//   vuelos:   [m.mundo, m.choca, m.entra, m.entra + .6, m.entra + 1.2, m.llega, m.pausa + .3, m.sale]
//   maquina:  [[m.pide, m.pide + len(quiere)/cps], [m.contesta, m.contesta + len(respuesta)/cps]]
//   fichas:   [m.choca + .45 (el sobre pega en el vidrio), m.chequea1, m.chequea2, m.abre]
//   tarjetas: [m.listo (gira el letrero)]
//   sellos:   [m.pausa (EN PAUSA), m.aprueba (la campana), m.recibe]
import { clamp, ease, lerp, prog, smooth } from "../../kit";
import { aparece, bordes, COL, comanda, Ctx, escritoHasta, fa, fm, fs, Linea, maquina, mostrador, Msg, rr, sombra, telefono, vaiven } from "./mostrador";

export const DUR0 = 101;
const M0 = {
  msg: .3, mundo: 6.5, choca: 8.7, terminal: 9.9, tres: 14.4, tresCosas: 17.7, fin1: 20.3,
  t2: 20.3, revisa: 24.4, chequea1: 26.5, chequea2: 29.2, pruebas: 35, evals: 36, listo: 51.1, abre: 51.7, fin2: 52.6,
  t3: 52.6, entra: 52.7, llega: 58.6, pide: 59.9, pausa: 61.3, lucia: 63.4, aprueba: 90.0, recibe: 90.9, contesta: 91.4, sale: 92.4, fin: 101,
};
// Los textos salen de la corrida grabada (el montaje los pone; estos son los mismos, para probar la escena sola).
const TXT0 = {
  hora: "11:42",
  pregunta: "Hola, soy Memo. ¿Hay lugar el viernes para un chocolate mediano?",
  respuestaMemo: "Hola, Memo. Sí, todavía tenemos lugar para este viernes. El pastel de chocolate mediano rinde para 20 personas y cuesta $720 pesos. ¿Quieres que te lo aparte?",
  hiloMemo: "hilo: memo",
  terminal1: "$ python -m miga memo",
  prompt: "tú › ",
  revisa: "$ bin/revisa",
  pruebasOk: "pruebas: OK",
  evalsOk: "evals: 12 de 12",
  listo: "LISTO PARA SUBIR",
  servicio: "$ uvicorn miga.api:app --port 8000",
  otros: [["página web", "hilo: ana"], ["otro agente", "su hilo"]],
  lucia: "Soy Lucía: Sofía canceló con tres días. Devuélvele sus 575 de anticipo.",
  hiloLucia: "hilo: lucia",
  quiere: "quiere → reembolsa · monto 575 · cliente Sofía",
  pausaTxt: "pausa · quiere: reembolsa · monto: 575 · cliente: Sofía",
  siLucia: "/aprueba",
  sello: "reembolsa → hecho: 575",
  respuesta: "Listo, Lucía. Ya quedó hecho el reembolso de 575 pesos a Sofía.",
  placaCerrado: "cerrado: el mensaje no entra", placaTres: "una puerta · una dirección · un permiso",
  placaPuerta: "antes de subir: pruebas y evals", placaHilo: "cada quien con su hilo", placaPausa: "dinero: espera a Lucía",
};

// ------------------------------------------------------------------ dónde está cada cosa (el mundo es una columna)
const PI = Math.PI;
const PU = { x0: 340, x1: 740, y0: 420, y1: 1040 };                       // la puerta
const PLACA_R: [number, number] = [178, 700], CAMPANA: [number, number] = [902, 690];
const TERM: [number, number] = [220, 1320];
const MAQ: [number, number] = [650, 1590], PLAT = 1432;
const FILA = { x0: 770, x1: 1040, y: 948 };                              // el alambre donde esperan su turno los otros sobres
const W = 540, H = 420, VENT = 340;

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
const laton = (c: Ctx, x: number, y: number, w: number, h: number) => {
  const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, "#e6c67e"); g.addColorStop(1, "#9a7634");
  sombra(c, x, y, w, h, 6, .45, 0, 10, 4, 3); c.fillStyle = g; rr(c, x, y, w, h, 6); c.fill();
  c.strokeStyle = "rgba(255,240,200,0.5)"; c.lineWidth = 2; rr(c, x + 4, y + 4, w - 8, h - 8, 4); c.stroke();
};

// ------------------------------------------------------------------ la puerta del local, vista desde adentro
function puerta(c: Ctx, t: number, abre: number, gira: number, direccion: number, X: any) {
  const { x0, x1, y0, y1 } = PU, w = x1 - x0, h = y1 - y0;
  // la pared
  const pg = c.createLinearGradient(0, y0 - 120, 0, y1 + 60); pg.addColorStop(0, "#2a221c"); pg.addColorStop(1, "#1a1511");
  c.fillStyle = pg; c.fillRect(-300, y0 - 140, 1680, h + 200);
  c.strokeStyle = "rgba(255,230,200,0.04)"; c.lineWidth = 2;
  for (let x = -300; x < 1380; x += 64) { c.beginPath(); c.moveTo(x, y0 - 140); c.lineTo(x, y1 + 60); c.stroke(); }
  // lo de afuera: de noche mientras está cerrado; luz de calle cuando se abre
  const af = c.createLinearGradient(0, y0, 0, y1);
  af.addColorStop(0, `rgb(${Math.round(lerp(18, 250, abre * .85))},${Math.round(lerp(26, 214, abre * .85))},${Math.round(lerp(44, 160, abre * .85))})`);
  af.addColorStop(1, `rgb(${Math.round(lerp(10, 120, abre))},${Math.round(lerp(14, 96, abre))},${Math.round(lerp(24, 70, abre))})`);
  c.fillStyle = af; c.fillRect(x0, y0, w, h);
  for (let i = 0; i < 7; i++) {                                                       // luces de la calle
    const lx = x0 + 40 + ((i * 97 + t * 14) % (w - 80)), ly = y0 + 140 + (i * 53) % 260, r = 22 + (i % 3) * 10;
    const gl = c.createRadialGradient(lx, ly, 2, lx, ly, r); gl.addColorStop(0, `rgba(255,${190 + i * 8},120,${(.35 * (1 - .6 * abre)).toFixed(3)})`); gl.addColorStop(1, "rgba(255,200,120,0)");
    c.fillStyle = gl; c.fillRect(lx - r, ly - r, 2 * r, 2 * r);
  }
  if (abre > .01) {                                                                    // la luz que entra al piso
    c.save(); c.globalAlpha = abre;
    const lg = c.createLinearGradient(0, y1, 0, y1 + 420); lg.addColorStop(0, "rgba(255,214,150,0.34)"); lg.addColorStop(1, "rgba(255,214,150,0)");
    c.fillStyle = lg; c.beginPath(); c.moveTo(x0, y1); c.lineTo(x1, y1); c.lineTo(x1 + 220, y1 + 420); c.lineTo(x0 - 220, y1 + 420); c.closePath(); c.fill();
    c.restore();
  }
  // la hoja de la puerta: gira sobre la bisagra de la izquierda, hacia adentro
  const th = abre * 1.25, cs = Math.cos(th), crece = .2 * Math.sin(th);
  const P = (u: number, v: number): [number, number] => [x0 + u * w * cs, y0 + h / 2 + (v - .5) * h * (1 + crece * u)];
  const quad = (u0: number, v0: number, u1: number, v1: number) => { const a = P(u0, v0), b = P(u1, v0), cc = P(u1, v1), d = P(u0, v1); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(cc[0], cc[1]); c.lineTo(d[0], d[1]); c.closePath(); };
  const wd = c.createLinearGradient(x0, 0, x0 + w * cs, 0); wd.addColorStop(0, "#5a3a20"); wd.addColorStop(1, abre > .05 ? "#7a5232" : "#6b4628");
  quad(0, 0, 1, 1); c.fillStyle = wd; c.fill();
  quad(.1, .06, .9, .58); c.fillStyle = `rgba(150,190,230,${(.16 + .1 * abre).toFixed(3)})`; c.fill();
  c.strokeStyle = "#3a2412"; c.lineWidth = 8; quad(.1, .06, .9, .58); c.stroke();
  quad(.12, .64, .88, .94); c.strokeStyle = "rgba(255,220,170,0.15)"; c.lineWidth = 3; c.stroke();
  const [hx, hy] = P(.88, .62); c.fillStyle = "#d8b56a"; c.beginPath(); c.arc(hx, hy, 11, 0, 6.2832); c.fill();
  // el letrero que gira: CERRADO → ABIERTO (cuelga del vidrio y se va con la puerta)
  if (abre < .6) {
    const [lx, ly] = P(.5, .3), sx = Math.cos(PI * gira) * cs, abierto = gira > .5;
    c.save(); c.globalAlpha *= 1 - smooth(prog(abre, .3, .6)); c.translate(lx, ly);
    c.strokeStyle = "#c9b48a"; c.lineWidth = 2; c.beginPath(); c.moveTo(-60, -70); c.lineTo(0, -100); c.lineTo(60, -70); c.stroke();
    c.rotate(.03 * Math.sin(t * 1.7)); c.scale(Math.abs(sx) < .02 ? .02 : Math.abs(sx), 1);
    sombra(c, -130, -70, 260, 100, 10, .4, 0, 10, 4, 3);
    c.fillStyle = abierto ? "#2c6b55" : "#a8352c"; rr(c, -130, -70, 260, 100, 10); c.fill();
    c.strokeStyle = "rgba(255,255,255,0.6)"; c.lineWidth = 3; rr(c, -122, -62, 244, 84, 7); c.stroke();
    c.fillStyle = "#fff8ee"; c.font = fm(38, true); c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(abierto ? "ABIERTO" : "CERRADO", 0, -18);
    c.restore();
  }
  // el marco
  c.fillStyle = "#3d2816"; c.fillRect(x0 - 26, y0 - 26, 26, h + 26); c.fillRect(x1, y0 - 26, 26, h + 26); c.fillRect(x0 - 26, y0 - 26, w + 52, 26);
  // la dirección: POST /mensaje
  laton(c, 540 - 170, y0 - 92, 340, 54);
  if (direccion > .01) { const gl = c.createRadialGradient(540, y0 - 65, 20, 540, y0 - 65, 260); gl.addColorStop(0, `rgba(255,214,140,${(.45 * direccion).toFixed(3)})`); gl.addColorStop(1, "rgba(255,214,140,0)"); c.fillStyle = gl; c.fillRect(280, y0 - 260, 520, 360); }
  c.fillStyle = "#33240e"; c.font = fm(30, true); c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("POST /mensaje", 540, y0 - 64);
}
/** La placa de latón de bin/revisa: dos focos que tienen que prender antes de abrir. `ch1`/`ch2`: el foco parpadea en ámbar
 *  mientras se revisa (antes de prender en verde). */
function placaRevisa(c: Ctx, t: number, f1: number, f2: number, listo: number, X: any, ch1 = 0, ch2 = 0) {
  const [x, y] = PLACA_R, w = 270, h = 250;
  laton(c, x - w / 2, y - h / 2, w, h);
  c.fillStyle = "#33240e"; c.font = fm(28, true); c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("bin/revisa", x, y - h / 2 + 36);
  [["pruebas", f1], ["evals", f2]].forEach(([nom, k], i) => {
    const yy = y - 30 + i * 70, kk = k as number;
    const gl = c.createRadialGradient(x - 82, yy, 4, x - 82, yy, 60); gl.addColorStop(0, `rgba(90,255,160,${(.6 * kk).toFixed(3)})`); gl.addColorStop(1, "rgba(90,255,160,0)");
    c.fillStyle = gl; c.fillRect(x - 142, yy - 60, 120, 120);
    const ch = (i ? ch2 : ch1) * (kk < .5 ? .5 + .5 * Math.sin(t * 9) : 0);
    if (ch > .01) { const ga = c.createRadialGradient(x - 82, yy, 4, x - 82, yy, 60); ga.addColorStop(0, `rgba(255,190,80,${(.6 * ch).toFixed(3)})`); ga.addColorStop(1, "rgba(255,190,80,0)"); c.fillStyle = ga; c.fillRect(x - 142, yy - 60, 120, 120); }
    c.fillStyle = kk > .5 ? "#43d98a" : ch > .01 ? `rgb(${Math.round(lerp(36, 240, ch))},${Math.round(lerp(48, 170, ch))},${Math.round(lerp(31, 60, ch))})` : "#24301f"; c.beginPath(); c.arc(x - 82, yy, 20, 0, 6.2832); c.fill();
    c.strokeStyle = "#5a4520"; c.lineWidth = 4; c.stroke();
    c.fillStyle = "#33240e"; c.font = fa(28, 700); c.textAlign = "left"; c.fillText(nom as string, x - 48, yy + 2);
  });
  if (listo > .01) { c.save(); c.globalAlpha *= listo; c.fillStyle = "#1f5a40"; c.font = fm(20, true); c.textAlign = "center"; c.fillText(X.listo, x, y + h / 2 - 22); c.restore(); }
}
/** La campana de /aprueba: cuando Lucía dice que sí, suena. */
function campana(c: Ctx, t: number, suena: number) {
  const [x, y] = CAMPANA;
  c.fillStyle = "#4a3520"; c.fillRect(x - 6, y - 110, 12, 40); c.fillRect(x - 50, y - 114, 100, 10);
  const sac = suena > 0 && suena < 1 ? Math.sin(suena * 40) * .35 * (1 - suena) : 0;
  c.save(); c.translate(x, y - 72); c.rotate(sac);
  const g = c.createLinearGradient(-50, 0, 50, 0); g.addColorStop(0, "#9a7634"); g.addColorStop(.4, "#f0d48e"); g.addColorStop(1, "#8a6a2a");
  c.fillStyle = g; c.beginPath(); c.moveTo(-14, 0); c.quadraticCurveTo(-46, 14, -52, 80); c.lineTo(52, 80); c.quadraticCurveTo(46, 14, 14, 0); c.closePath(); c.fill();
  c.fillStyle = "#6e5426"; c.fillRect(-58, 78, 116, 10);
  c.fillStyle = "#3a2a10"; c.beginPath(); c.arc(sac * 40, 96, 9, 0, 6.2832); c.fill();
  c.restore();
  if (suena > 0 && suena < 1) {                                                        // las ondas del timbrazo
    for (let k = 0; k < 3; k++) { const r = 70 + (suena * 3 - k * .3) * 120; if (r < 70) continue; c.strokeStyle = `rgba(255,214,140,${(.5 * (1 - suena)).toFixed(3)})`; c.lineWidth = 4; c.beginPath(); c.arc(x, y - 20, r, -PI * .85, -PI * .15); c.stroke(); }
  }
  laton(c, x - 118, y + 30, 236, 50);
  c.fillStyle = "#33240e"; c.font = fm(26, true); c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("POST /aprueba", x, y + 56);
}
/** La terminal: hasta hoy, la única que le hablaba a Miga. */
function terminal(c: Ctx, t: number, lineas: [string, string][]) {
  const [x, y] = TERM, w = 380, h = 270;
  sombra(c, x - w / 2, y - h / 2, w, h + 70, 14, .5, 0, 20, 5, 4);
  c.fillStyle = "#2a2b30"; rr(c, x - w / 2, y - h / 2, w, h, 14); c.fill();
  c.fillStyle = "#0c0f0c"; rr(c, x - w / 2 + 16, y - h / 2 + 16, w - 32, h - 32, 8); c.fill();
  c.save(); c.beginPath(); rr(c, x - w / 2 + 16, y - h / 2 + 16, w - 32, h - 32, 8); c.clip();
  c.font = fm(22); c.textAlign = "left"; c.textBaseline = "alphabetic";
  const vis = lineas.slice(-6);
  vis.forEach(([s, col], i) => { c.fillStyle = col; c.fillText(s, x - w / 2 + 30, y - h / 2 + 56 + i * 34, w - 56); });
  if (Math.floor(t * 2) % 2 === 0) { c.fillStyle = "#8fe0a0"; c.fillRect(x - w / 2 + 30, y - h / 2 + 56 + vis.length * 34 - 20, 12, 24); }
  const rf = c.createLinearGradient(0, y - h / 2, 0, y + h / 2); rf.addColorStop(0, "rgba(140,255,170,0.07)"); rf.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = rf; c.fillRect(x - w / 2, y - h / 2, w, h);
  c.restore();
  c.fillStyle = "#1d1e22"; rr(c, x - 150, y + h / 2 + 20, 300, 44, 8); c.fill();
  c.fillStyle = "#3a3b42"; for (let i = 0; i < 10; i++) { rr(c, x - 138 + i * 28, y + h / 2 + 28, 22, 12, 3); c.fill(); rr(c, x - 132 + i * 27, y + h / 2 + 44, 22, 12, 3); c.fill(); }
  c.fillStyle = "rgba(237,234,227,0.75)"; c.font = fs(30, true); c.textAlign = "center"; c.fillText("terminal", x, y - h / 2 - 22);
}
/** Un sobre con su remitente y su hilo. */
function sobre(c: Ctx, p: Pose, fuente: string, hilo: string, color: string) {
  if (p.a <= .003) return;
  c.save(); c.globalAlpha *= p.a; c.translate(p.x, p.y); c.rotate(p.rot); c.scale(p.s, p.s);
  const w = 210, h = 136;
  sombra(c, -w / 2, -h / 2, w, h, 6, .45, 3, 12, 4, 3);
  c.fillStyle = "#f4ecd8"; rr(c, -w / 2, -h / 2, w, h, 6); c.fill();
  c.strokeStyle = "rgba(90,70,40,0.35)"; c.lineWidth = 2; c.beginPath(); c.moveTo(-w / 2, -h / 2); c.lineTo(0, 8); c.lineTo(w / 2, -h / 2); c.stroke();
  c.fillStyle = color; c.beginPath(); c.arc(0, 8, 14, 0, 6.2832); c.fill();
  c.font = fa(30, 700); const tw = Math.max(c.measureText(fuente).width, (c.font = fm(26, true), c.measureText(hilo).width)) + 36;
  sombra(c, -tw / 2, h / 2 - 6, tw, 82, 8, .35, 0, 8, 3, 3);
  c.fillStyle = color; rr(c, -tw / 2, h / 2 - 6, tw, 82, 8); c.fill();
  c.fillStyle = "#fff8ee"; c.textAlign = "center"; c.textBaseline = "middle";
  c.font = fa(30, 700); c.fillText(fuente, 0, h / 2 + 22);
  c.font = fm(26, true); c.fillText(hilo, 0, h / 2 + 56);
  c.restore();
}
/** Escarcha sobre la comanda mientras espera el permiso. */
function congela(c: Ctx, p: Pose, md: Medida, k: number) {
  if (k <= .003) return;
  const w = W * p.s, h = md.hv * p.s;
  c.save(); c.globalAlpha = k;
  const g = c.createLinearGradient(0, p.y - h / 2, 0, p.y + h / 2); g.addColorStop(0, "rgba(160,205,255,0.42)"); g.addColorStop(1, "rgba(160,205,255,0.18)");
  c.fillStyle = g; c.fillRect(p.x - w / 2, p.y - h / 2, w, h);
  c.strokeStyle = "rgba(220,240,255,0.8)"; c.lineWidth = 3; c.strokeRect(p.x - w / 2, p.y - h / 2, w, h);
  c.translate(p.x + 30, p.y + 10); c.rotate(-.1);
  c.font = fm(40, true); const tw = c.measureText("EN PAUSA").width + 48;
  c.strokeStyle = "#2f5aa8"; c.lineWidth = 6; rr(c, -tw / 2, -36, tw, 72, 10); c.stroke();
  c.fillStyle = "#2f5aa8"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("EN PAUSA", 0, 2);
  c.restore();
}

// ------------------------------------------------------------------ la escena
export function a20(c: Ctx, t: number, g: any) {
  const m = { ...M0, ...(g.m ?? {}) }, X = { ...TXT0, ...(g.txt ?? {}) };
  const tramo = t < m.t2 ? 1 : t < m.t3 ? 2 : 3;
  const cps = g.cps_resp ?? 26, lp = (s: string) => s.length / cps;
  const VERDE_T = "#8fe0a0", GRIS_T = "rgba(200,220,200,0.75)";

  // ---- la comanda de Lucía (tramo 3)
  const LC: Linea[] = [{ txt: X.lucia, t: -9, tipo: "fija", color: COL.TINTA }, { txt: X.quiere, t: m.pide, color: COL.ACENTO, cps },
    { txt: X.sello, t: m.recibe, tipo: "sello", color: COL.VERDE }, { txt: X.respuesta, t: m.contesta, cps }];
  const md = mide(c, t, LC), pc = poseMaq(md);

  // ---- lo que dice la terminal
  const teclea = (s: string, t0: number) => s.slice(0, Math.max(0, Math.floor((t - t0) * 22)));
  const lineas: [string, string][] = [];
  if (t > m.terminal) lineas.push([teclea(X.terminal1, m.terminal), VERDE_T]);
  if (t > m.terminal + 1.1) lineas.push([X.prompt, GRIS_T]);
  if (tramo >= 2) {
    if (t > m.revisa) lineas.push([teclea(X.revisa, m.revisa), VERDE_T]);
    if (t > m.pruebas) lineas.push([X.pruebasOk, GRIS_T]);
    if (t > m.evals) lineas.push([X.evalsOk, GRIS_T]);
    if (t > m.evals + .3) lineas.push([X.listo, "#ffd890"]);
    if (t > m.abre - .6) lineas.push([teclea(X.servicio, m.abre - .6), VERDE_T]);
  }

  // ---- cámara (mundo)
  const CAM: [number, number, number, number, number][] = [                       // t, duración, z, x, y
    [0, 0, .84, 540, 1000],
    [m.mundo + .4, 1, 1.0, 540, 790], [m.terminal - .5, .9, 1.35, 330, 1330], [m.tres, 1.2, .84, 540, 1000],
    [m.t2, 1, 1.12, 400, 800], [m.revisa - .3, .8, 1.35, 330, 1330], [m.chequea1 - .3, .8, 1.3, 330, 760], [m.chequea2 - .2, 1.5, 1.42, 260, 730],
    [m.listo - .4, .8, .98, 540, 780], [m.t3, 1, .86, 560, 1000],
    [m.llega + .3, .8, 1.42, 650, 1300], [m.pausa + .4, .9, .9, 600, 1000],
    [m.aprueba - .5, .8, 1.05, 720, 960], [m.recibe - .3, .7, 1.42, 650, 1300], [m.sale, 1, .86, 560, 1000],
  ];
  let z = 1, cx = 540, cy = 880;
  for (const [t0, d, zz, xx, yy] of CAM) { const k = d ? smooth(prog(t, t0, t0 + d)) : t >= t0 ? 1 : 0; z = lerp(z, zz, k); cx = lerp(cx, xx, k); cy = lerp(cy, yy, k); }
  z *= 1 + .012 * vaiven(t, 7.3); cx += 8 * vaiven(t, 9.1, 1); cy += 10 * vaiven(t, 11.3, 2);

  c.save();
  c.beginPath(); c.rect(0, 290, 1080, 1172); c.clip();
  mostrador(c, t, 1, 540, 1100);
  c.setTransform(z, 0, 0, z, 540 - cx * z, 876 - cy * z);

  // ---- la puerta, la revisión y la campana
  const abre = tramo === 1 ? 0 : tramo === 3 ? 1 : ease.inOutCubic(prog(t, m.abre, m.abre + 1.4));
  const gira = tramo === 1 ? 0 : tramo === 3 ? 1 : smooth(prog(t, m.listo, m.listo + .5));
  const dir = tramo === 1 ? 0 : tramo === 3 ? 1 : smooth(prog(t, m.abre + .8, m.abre + 1.4));
  puerta(c, t, abre, gira, dir, X);
  const foco = (t0: number) => (tramo === 1 ? 0 : tramo === 3 ? 1 : smooth(prog(t, t0, t0 + .2)));
  placaRevisa(c, t, foco(m.pruebas), foco(m.evals), foco(m.evals + .3), X, tramo === 2 && t > m.chequea1 ? 1 : 0, tramo === 2 && t > m.chequea2 ? 1 : 0);
  campana(c, t, tramo === 3 ? prog(t, m.aprueba, m.aprueba + 1.3) : 0);

  // ---- el mostrador: la terminal, su cable y la máquina
  c.strokeStyle = "#15161a"; c.lineWidth = 9; c.lineCap = "round";
  c.beginPath(); c.moveTo(TERM[0] + 120, TERM[1] + 170); c.bezierCurveTo(TERM[0] + 220, TERM[1] + 300, MAQ[0] - 300, MAQ[1] + 120, MAQ[0] - 200, MAQ[1] + 40); c.stroke();
  const pulso = tramo === 1 ? prog(t, m.terminal + .9, m.terminal + 1.5) : 0;
  if (pulso > 0 && pulso < 1) {
    const u = pulso, q = 1 - u, ax = TERM[0] + 120, ay = TERM[1] + 170, bx = MAQ[0] - 200, by = MAQ[1] + 40;
    const px = q * q * q * ax + 3 * q * q * u * (TERM[0] + 220) + 3 * q * u * u * (MAQ[0] - 300) + u * u * u * bx;
    const py = q * q * q * ay + 3 * q * q * u * (TERM[1] + 300) + 3 * q * u * u * (MAQ[1] + 120) + u * u * u * by;
    const gl = c.createRadialGradient(px, py, 2, px, py, 34); gl.addColorStop(0, "rgba(160,255,190,0.95)"); gl.addColorStop(1, "rgba(160,255,190,0)"); c.fillStyle = gl; c.fillRect(px - 34, py - 34, 68, 68);
  }
  terminal(c, t, lineas);
  // el alambre con pinzas donde los otros sobres esperan su turno
  c.strokeStyle = "#9a9284"; c.lineWidth = 3; c.beginPath(); c.moveTo(FILA.x0, FILA.y); c.quadraticCurveTo((FILA.x0 + FILA.x1) / 2, FILA.y + 16, FILA.x1, FILA.y); c.stroke();
  c.fillStyle = "#5a4a36"; c.beginPath(); c.arc(FILA.x0, FILA.y, 7, 0, 6.2832); c.fill(); c.beginPath(); c.arc(FILA.x1, FILA.y, 7, 0, 6.2832); c.fill();
  if (tramo === 3) { c.fillStyle = "rgba(237,234,227,0.7)"; c.font = fs(28, true); c.textAlign = "center"; c.textBaseline = "alphabetic"; c.fillText("en fila", (FILA.x0 + FILA.x1) / 2, FILA.y - 16); }
  const p: Pose = { ...pc, a: tramo === 3 ? smooth(prog(t, m.llega, m.llega + .4)) : 0 };
  comandaV(c, p, t, LC, md, X.hiloLucia);
  maquina(c, MAQ[0], MAQ[1], .8, t, { rotulo: "MODELO", golpes: [[m.pide, m.pide + lp(X.quiere)], [m.contesta, m.contesta + lp(X.respuesta)]] });
  if (tramo === 3) congela(c, p, md, smooth(prog(t, m.pausa, m.pausa + .3)) * (1 - smooth(prog(t, m.aprueba + .4, m.aprueba + 1))));

  // ---- los sobres
  const puertaP: Pose = { x: 540, y: PU.y0 + 300, s: .4, rot: 0, a: 0 };
  if (tramo === 1 && t > m.choca && t < m.choca + 2.2) {                              // el WhatsApp de Memo rebota en el vidrio
    const u = prog(t, m.choca, m.choca + .45), cae = prog(t, m.choca + .5, m.choca + 2.2);
    const de: Pose = { x: 540, y: 320, s: .5, rot: 0, a: 0 }, vidrio: Pose = { x: 540, y: PU.y0 + 318, s: .58, rot: .04, a: 1 };
    const q = u < 1 ? vuela(de, vidrio, u, 0) : { ...vidrio, y: vidrio.y + 260 * ease.inCubic(cae), rot: .04 + .5 * cae, a: 1 - smooth(cae), s: .62 * (1 - .15 * Math.sin(PI * clamp((t - m.choca - .45) / .15))) };
    sobre(c, q, "WhatsApp", X.hiloMemo, COL.VERDE);
  }
  if (tramo === 3) {
    const fuentes: [string, string, string][] = [["WhatsApp", X.hiloMemo, COL.VERDE], ...(X.otros as string[][]).map(([f, h], i) => [f, h, i ? "#555a66" : "#2f5aa8"] as [string, string, string])];
    fuentes.forEach(([f, h, col], i) => {                                              // entran y esperan su turno en la fila
      const t0 = m.entra + .6 * i, entra = prog(t, t0, t0 + 1.0);
      if (t < t0) return;
      const dentro: Pose = { x: 540 + (i - 1) * 40, y: PU.y1 + 40, s: .85, rot: (i - 1) * .05, a: 1 };
      const pin: Pose = { x: 812 + i * 100, y: FILA.y + 48, s: .5, rot: (i - 1) * .08 + .02 * Math.sin(t * 1.6 + i), a: 1 };
      sobre(c, entra < 1 ? vuela(puertaP, dentro, entra, -40) : vuela(dentro, pin, prog(t, t0 + 1.2, t0 + 2.0), -90), f, h, col);
    });
    const tl = m.llega - 1.3;                                                          // el de Lucía va directo a la máquina
    if (t > tl && t < m.llega + .4) {
      const dentro: Pose = { x: 560, y: PU.y1 + 40, s: .85, rot: 0, a: 1 }, u = prog(t, tl, tl + 1.0);
      const q = u < 1 ? vuela(puertaP, dentro, u, -40) : vuela(dentro, { x: pc.x, y: pc.y, s: .5, rot: 0, a: .3 }, prog(t, m.llega - .3, m.llega + .4), -60);
      sobre(c, q, "Lucía", X.hiloLucia, "#c98a1e");
    }
    if (t > m.pausa + .3 && t < m.pausa + 1.6) {                                     // la pausa sale por la puerta hasta Lucía
      const q = vuela({ x: pc.x, y: pc.y - 60, s: .6, rot: 0, a: 1 }, { ...puertaP, y: PU.y0 + 260 }, prog(t, m.pausa + .3, m.pausa + 1.5), -120);
      sobre(c, q, "pausa: reembolsa", X.hiloLucia, "#2f5aa8");
    }
    if (t > m.aprueba && t < m.aprueba + 1.6) {                                     // su respuesta entra por /aprueba
      const q = vuela({ x: CAMPANA[0], y: CAMPANA[1] - 20, s: .4, rot: 0, a: 0 }, { x: pc.x + 60, y: pc.y - 40, s: .6, rot: .05, a: 1 }, prog(t, m.aprueba + .1, m.aprueba + 1.2), -60);
      sobre(c, { ...q, a: q.a * (1 - smooth(prog(t, m.aprueba + 1.2, m.aprueba + 1.6))) }, "/aprueba", X.hiloLucia, "#c98a1e");
    }
  }

  // ---- los teléfonos (en pantalla): el de Memo (vibra dos veces; la cámara se aleja desde el cuadro 0) y el de Lucía
  c.setTransform(1, 0, 0, 1, 0, 0);
  const msgs: Msg[] = [{ de: "cliente", txt: X.pregunta, t: m.msg, hora: X.hora }, { de: "negocio", txt: X.respuestaMemo, t: m.sale + 1, escribe: .9, hora: X.hora }];
  const vis = (1 - smooth(prog(t, m.mundo - .4, m.mundo + .4))) + smooth(prog(t, m.sale, m.sale + .8));
  const vl = tramo === 3 ? smooth(prog(t, m.lucia, m.lucia + .6)) * (1 - smooth(prog(t, m.aprueba + .3, m.aprueba + .8))) : 0;
  c.fillStyle = `rgba(10,11,14,${(.72 * clamp(vis) + .55 * vl).toFixed(3)})`; c.fillRect(0, 290, 1080, 1172);
  const bzz = (t0: number) => (t > t0 && t < t0 + .5 ? Math.sin((t - t0) * 70) * .022 * (1 - (t - t0) / .5) : 0);
  const vib = bzz(m.msg) + bzz(m.msg + .75);
  const k1 = smooth(prog(t, -1, 2.9)), k2 = t < m.t2 ? smooth(prog(t, 2.3, m.mundo - .3)) : 1;
  const zT = lerp(lerp(1.62, 1.1, k1), 1, k2), cyT = lerp(lerp(600, 790, k1), 876, k2);
  const tx0 = 540 + 6 * vaiven(t, 6.1) + 900 * vib, ty0 = lerp(300, 870, vis) + 8 * vaiven(t, 4.7, 1);
  telefono(c, 540 + (tx0 - 540) * zT, 876 + (ty0 - cyT) * zT, lerp(.42, 1, vis) * zT, t, msgs, { alfa: .05 + .95 * vis, rot: .012 * vaiven(t, 5.3, 2) + vib });
  if (vl > .003) {
    const ml: Msg[] = [{ de: "negocio", txt: X.lucia, t: m.llega - 1.5, hora: X.hora }, { de: "cliente", txt: X.pausaTxt, t: m.lucia + .4, hora: X.hora },
      { de: "negocio", txt: X.siLucia, t: m.aprueba - .4, hora: X.hora }];
    telefono(c, lerp(1300, 560, ease.outCubic(vl)) + 5 * vaiven(t, 5.7), 880 + 6 * vaiven(t, 4.1, 1), .95, t, ml, { nombre: "Miga · hilo lucia", alfa: vl, rot: -.02 + .01 * vaiven(t, 6.3, 2) });
  }

  // ---- letreros
  if (tramo === 1) {
    placa(c, t, X.placaCerrado, m.choca + .6, m.terminal);           // con la terminal en cuadro va el rótulo «El modelo…» del montaje
    placa(c, t, X.placaTres, m.tresCosas, m.fin1);
  }
  if (tramo === 2) placa(c, t, X.placaPuerta, m.t2 + 2, m.chequea2 + 4);
  if (tramo === 3) { placa(c, t, X.placaHilo, m.entra + 1.4, m.llega - .2); placa(c, t, X.placaPausa, m.pausa + .5, m.lucia + .2); }
  bordes(c);
  c.restore();
}
