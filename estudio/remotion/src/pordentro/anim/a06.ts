// Clase 6 · Rutas y paralelo. Al WhatsApp de la Pastelería Migajón le escriben cuatro personas con cuatro asuntos: un
// pedido, una queja, una pregunta y un spam. ¿Los cuatro tienen que despertar al agente? No:
//   · RUTAS: cada mensaje sale como comanda y cae en la máquina chica (el «portero», un modelo chico y barato), que lo lee y
//     le pone un SELLO con su ruta (pedido, queja, pregunta, spam). Una canaleta que gira lo deja en su CHAROLA: pedido y
//     pregunta → «agente» (la máquina grande solo teclea cuando le cae una comanda); queja → «Lucía, la dueña» (respuesta
//     fija, código); spam → «no se contesta» (código: la comanda se tacha). Un contador dice cuántas veces despertó el agente.
//   · PARALELO: llega otro mensaje: «¿qué día me lo tienen: jueves, viernes o sábado?». La comanda se parte en tres boletos,
//     uno por día; cada boleto corre por su carril hasta el horno de ese día y vuelve con su sello (hay lugar / lleno).
//     Primero una tras otra; luego las tres a la vez. Abajo, una gráfica de tiempos: tres barras seguidas contra tres barras
//     juntas, con el largo PROPORCIONAL a los segundos reales (t_seq, t_par). Al final las tres partes se SUMAN a la comanda.
//   · CIERRE: la bandeja del teléfono con cada chat contestado por su ruta.
//
// TRAMOS (entre uno y otro el video enseña la terminal; todo sale de t y de g.m, así que retoma solo):
//   1 · [0, resumen + 2.6]           la bandeja con los cuatro mensajes; el portero sella y reparte; el contador del agente.
//   2 · [nuevo - .3, suma + 2.4]     la bandeja ya contestada + el mensaje nuevo; tres boletos, una tras otra y a la vez.
//   3 · [cierra - .3, fin]           la bandeja con la respuesta de los tres días.
//
// MARCAS (g.m): msg salen lee1 lee2 lee3 lee4 resumen | nuevo parte sec par suma | cierra fin.
//   leeN = la comanda N ya está en la máquina chica: cae 0.7 s antes; teclea [leeN, +.55]; sello en leeN+.6; la canaleta gira
//     [leeN+.85, +1.25]; la comanda baja a su charola [leeN+1.3, leeN+2.0]; si es del agente, la máquina grande teclea
//     [leeN+2.0, +3.2]. Entre lee y lee caben 2.2 s o más.
//   nuevo = la bandeja vuelve: las cuatro respuestas entran en cascada (nuevo+.45, +.22 cada una) y el chat nuevo llega en
//     nuevo+1.5; la comanda cae al riel en [nuevo+2.4, nuevo+3.0]. parte = la comanda suelta tres boletos (0.6 s).
//   sec = una tras otra: el boleto k corre en [sec+1.6k, sec+1.6k+1.6] (va .5, horno .6, vuelve .5). par = los tres juntos.
//   suma = las tres partes vuelan a la comanda, una cada .35 s. cierra = la bandeja con la respuesta (cierra+.8).
//
// SONIDOS (para P.grafico(..., sonidos={...})):
//   burbujas: [msg+.35, nuevo+.45+.22k (k = chats contestados, sin el spam), nuevo+1.5, cierra+.8]
//   vuelos:   [leeN-.7 ×4, leeN+1.3 ×4, nuevo+2.4, suma-.5+.35k ×3]
//   maquina:  [[leeN, leeN+.55] ×4, [leeN+2.0, leeN+3.2] solo las rutas del agente]
//   sellos:   [leeN+.6 ×4, sec+1.6k+.85 ×3, par+.85]
//   fichas:   [leeN+.85 ×4 (la canaleta gira), sec+1.6k ×3 y par (los boletos arrancan)]
//   tarjetas: [parte, parte+.22, parte+.44]   (cada boleto se desprende)
//
// OPCIONALES (g.m): paso = segundos de cada boleto (1.6; los tiempos de arriba con «1.6» y sus fracciones se escalan por
//   paso/1.6, también en la vez en paralelo). n_preg0/n_preg = cuándo se ve «¿los N tienen que pasar por el agente?».
//   n_enrutar = letrero «enrutar: elegir el camino de cada mensaje» (hasta lee1 - .5).
//   c1 = en el cierre se abre el chat del pedido (su respuesta entera); c2 = vuelve a la bandeja y resalta la queja;
//   c3 = resalta el spam; c4 = se abre el chat de los tres días (sus partes, enteras).
//   r1…r4 = en el arranque se resalta el renglón N de la bandeja (la voz nombra su tipo); hasta salen.
//   cajas = las charolas se encienden una tras otra; flechas, camino = la canaleta barre las tres charolas (1.8 s).
//   chico = la cámara se acerca al modelo chico; camino = vuelve.
// En el arranque la bandeja vibra dos veces (msg, msg+.75) y se aleja de 1.32 a .9 en los primeros 2.7 s.
//
// TEXTOS (g.txt) que llena la corrida grabada; los de TXT0 son DE PRUEBA (tiempos incluidos). txt.dia_parte = de qué día es
// cada parte, en el orden en que la corrida las sumó (por omisión [0, 1, 2]).
import { clamp, ease, lerp, prog, smooth } from "../../kit";
import { aparece, bordes, COL, comanda, Ctx, envuelve, fa, fm, fs, Linea, maquina, mostrador, Msg, rr, sombra, telefono, vaiven } from "./mostrador";

export const DUR0 = 37.5;
const M0 = {
  msg: 0, salen: 3.4, lee1: 4.4, lee2: 6.7, lee3: 9.0, lee4: 11.3, resumen: 14,
  nuevo: 16.6, parte: 20, sec: 21, par: 26.6, suma: 29.2, cierra: 32, fin: 37,
};
const TXT0 = {                                                    // DE PRUEBA: la corrida real los reemplaza
  nombres: ["Ramiro", "Mariana", "Toño", "Número desconocido"],
  mensajes: [
    "Soy don Ramiro. Quiero un pay de queso para el viernes.",
    "El pastel de ayer llegó con el betún todo corrido. Muy mal.",
    "¿Qué pasteles tienen para unas 40 personas?",
    "GANA UN iPhone 18 haciendo clic aquí: bit.ly/premio-ya",
  ],
  rutas: ["pedido", "queja", "pregunta", "spam"],
  respuestas: [
    "¡Claro, don Ramiro! El pay de queso para el viernes sí se puede.",
    "Lamento mucho lo que pasó. Le paso tu mensaje a Lucía, la dueña, y hoy te escribe.",
    "Para 40 personas va el grande: chocolate, tres leches o zanahoria.",
    "",
  ],
  horas: ["12:01", "12:02", "12:02", "12:03"],
  nombre5: "Lupita", hora5: "12:10",
  pregunta5: "Necesito un pastel grande. ¿Qué día me lo tienen: jueves, viernes o sábado?",
  dias: [["jueves", 4, 6], ["viernes", 3, 6], ["sábado", 6, 6]] as [string, number, number][],
  partes: ["El jueves sí hay lugar para tu pastel.", "El viernes también tenemos espacio.", "El sábado ya está lleno, lo siento."],
  t_seq: "6.2 s", t_par: "2.3 s",
};
const AZUL = "#6f8fc4", GRIS = "#8a8f99", VERDE_T = "#7fb79f";
const CARRIL = ["#d4a64a", "#7fb79f", "#d0775a"], TINTA_CARRIL = ["#8a6414", "#2c6b55", "#9a3f22"];
const destino = (r: string) => (r === "queja" ? 1 : r === "spam" ? 2 : 0);
const colRuta = (r: string) => (r === "queja" ? AZUL : r === "spam" ? GRIS : COL.ACENTO);
const pastillaDe = (r: string) => (r === "queja" ? "Lucía" : r === "spam" ? "spam" : "agente");
const NOTA_RUTA: Record<string, string> = {
  pedido: "pedido: al agente", pregunta: "pregunta: al agente",
  queja: "queja: a Lucía, sin despertar al agente", spam: "spam: no se contesta",
};

// ------------------------------------------------------------------ la bandeja de chats (el teléfono visto desde la lista)
type Chat = { nombre: string; txt: string; t: number; hora: string; resp?: string; tr?: number; ruta?: string; color?: string };
function recorta(c: Ctx, txt: string, ancho: number, n: number) {
  const ls = envuelve(c, txt, ancho); if (ls.length <= n) return ls;
  const out = ls.slice(0, n); let u = out[n - 1];
  while (u.length > 1 && c.measureText(u + "…").width > ancho) u = u.slice(0, -1);
  out[n - 1] = u.trimEnd() + "…"; return out;
}
function palomitas(c: Ctx, x: number, y: number, col: string) {
  c.save(); c.strokeStyle = col; c.lineWidth = 3.5; c.lineCap = "round"; c.lineJoin = "round";
  for (const dx of [0, 11]) { c.beginPath(); c.moveTo(x + dx, y - 9); c.lineTo(x + dx + 6, y - 3); c.lineTo(x + dx + 18, y - 17); c.stroke(); }
  c.restore();
}
const inicial = (nombre: string) => (/desconocido|sin nombre/.test(nombre.toLowerCase()) ? "?" : nombre.replace(/^(don|doña) /i, "").slice(0, 1));
function bandeja(c: Ctx, cx: number, cy: number, s: number, t: number, chats: Chat[], alfa = 1, resalta = -1) {
  if (alfa <= .003) return;
  const W = 600, H = 1120;
  c.save(); c.globalAlpha = alfa; c.translate(cx, cy); c.scale(s, s); c.translate(-W / 2, -H / 2);
  sombra(c, 0, 0, W, H, 78, .55, 0, 34, 8, 7);
  const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, "#3a3e48"); g.addColorStop(.5, "#1b1d23"); g.addColorStop(1, "#2c2f38");
  c.fillStyle = g; rr(c, 0, 0, W, H, 78); c.fill();
  c.strokeStyle = "rgba(255,255,255,0.14)"; c.lineWidth = 2; rr(c, 2, 2, W - 4, H - 4, 76); c.stroke();
  const sx = 22, sy = 22, sw = W - 44, sh = H - 44;
  c.fillStyle = COL.PANTALLA; rr(c, sx, sy, sw, sh, 60); c.fill();
  c.save(); rr(c, sx, sy, sw, sh, 60); c.clip();
  const hh = 150;
  c.fillStyle = "#171a20"; c.fillRect(sx, sy, sw, hh);
  c.fillStyle = "#000"; rr(c, W / 2 - 70, sy + 14, 140, 34, 17); c.fill();
  c.textAlign = "left"; c.textBaseline = "alphabetic";
  c.fillStyle = COL.LUZ; c.font = fa(36, 700); c.fillText("Chats", sx + 34, sy + 102);
  const sinLeer = chats.filter((ch) => t >= ch.t && !(ch.tr !== undefined && t >= ch.tr)).length;
  c.fillStyle = VERDE_T; c.font = fa(22); c.fillText(sinLeer ? `${sinLeer} sin contestar` : "todo contestado", sx + 34, sy + 134);
  c.fillStyle = "rgba(237,234,227,0.55)"; c.textAlign = "right"; c.fillText("Pastelería Migajón", sx + sw - 30, sy + 102); c.textAlign = "left";
  const RH = 168; let y = sy + hh + 6;
  chats.forEach((ch, i) => {
    if (t < ch.t) return;
    const k = aparece(t, ch.t, .3);
    c.save(); c.globalAlpha *= k; c.translate(0, (1 - k) * -24);
    if (i === resalta) { c.fillStyle = "rgba(224,98,63,0.13)"; c.fillRect(sx, y, sw, RH); }
    const ini = inicial(ch.nombre);
    c.fillStyle = ch.color ?? "#3d424d"; c.beginPath(); c.arc(sx + 62, y + 66, 36, 0, 6.2832); c.fill();
    c.fillStyle = COL.LUZ; c.font = fa(32, 600); c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(ini, sx + 62, y + 68);
    c.textAlign = "left"; c.textBaseline = "alphabetic";
    c.font = fa(30, 600); c.fillText(recorta(c, ch.nombre, sw - 116 - 110, 1)[0], sx + 116, y + 54);
    c.fillStyle = "rgba(237,234,227,0.5)"; c.font = fa(20); c.textAlign = "right"; c.fillText(ch.hora, sx + sw - 26, y + 50); c.textAlign = "left";
    const ok = ch.tr !== undefined && t >= ch.tr, kr = ok ? aparece(t, ch.tr!, .3) : 0;
    const resp = ok ? (ch.resp ?? "") : "";
    const x0 = sx + 116 + (ok && resp ? 34 : 0), ancho = sw - 116 - (ok ? 132 : 76) - (ok && resp ? 34 : 0);
    c.font = fa(29);
    if (ok && resp) palomitas(c, sx + 116, y + 100, "#53bdeb");
    const txt = ok ? (resp || "sin responder") : ch.txt;
    c.fillStyle = ok ? (resp ? `rgba(237,234,227,${.55 + .4 * kr})` : "rgba(237,234,227,0.45)") : "rgba(237,234,227,0.75)";
    if (ok && !resp) c.font = fs(30, true);
    recorta(c, txt, ancho, 2).forEach((l, j) => c.fillText(l, x0, y + 100 + j * 36));
    if (!ok) {
      c.fillStyle = "#25d366"; c.beginPath(); c.arc(sx + sw - 44, y + 98, 17, 0, 6.2832); c.fill();
      c.fillStyle = "#0b141a"; c.font = fa(20, 700); c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("1", sx + sw - 44, y + 99);
      c.textAlign = "left"; c.textBaseline = "alphabetic";
    } else if (ch.ruta) {
      c.save(); c.globalAlpha *= kr; c.font = fa(21, 600); const pw = c.measureText(ch.ruta).width + 24;
      c.fillStyle = "#2a2d35"; rr(c, sx + sw - 24 - pw, y + 76, pw, 34, 17); c.fill();
      c.fillStyle = ch.color ?? COL.ACENTO; c.textAlign = "right"; c.textBaseline = "middle"; c.fillText(ch.ruta, sx + sw - 36, y + 94); c.restore();
    }
    c.strokeStyle = "rgba(237,234,227,0.08)"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(sx + 116, y + RH - 1); c.lineTo(sx + sw, y + RH - 1); c.stroke();
    c.restore();
    y += RH;
  });
  c.restore();
  const rf = c.createLinearGradient(0, 0, W, H * .6); rf.addColorStop(0, "rgba(255,255,255,0.05)"); rf.addColorStop(.35, "rgba(255,255,255,0)");
  c.fillStyle = rf; rr(c, sx, sy, sw, sh, 60); c.fill();
  c.restore();
}

// ------------------------------------------------------------------ rutas: charolas, canaleta, rótulos
function charola(c: Ctx, x: number, y: number, w: number, h: number, on: number, alfa: number) {
  if (alfa <= .003) return;
  c.save(); c.globalAlpha *= alfa;
  sombra(c, x - w / 2, y - h / 2, w, h, 18, .5, 0, 14, 5, 4);
  const g = c.createLinearGradient(0, y - h / 2, 0, y + h / 2); g.addColorStop(0, "#5d626d"); g.addColorStop(1, "#2a2d34");
  c.fillStyle = g; rr(c, x - w / 2, y - h / 2, w, h, 18); c.fill();
  c.fillStyle = "#1a1c21"; rr(c, x - w / 2 + 12, y - h / 2 + 12, w - 24, h - 24, 12); c.fill();
  const ig = c.createLinearGradient(0, y - h / 2 + 12, 0, y - h / 2 + 44); ig.addColorStop(0, "rgba(0,0,0,0.55)"); ig.addColorStop(1, "rgba(0,0,0,0)");
  c.fillStyle = ig; rr(c, x - w / 2 + 12, y - h / 2 + 12, w - 24, h - 24, 12); c.fill();
  if (on > .003) {
    const lg = c.createRadialGradient(x, y, 10, x, y, w * .75); lg.addColorStop(0, `rgba(224,98,63,${.22 * on})`); lg.addColorStop(1, "rgba(224,98,63,0)");
    c.fillStyle = lg; c.fillRect(x - w, y - w, 2 * w, 2 * w);
    c.strokeStyle = `rgba(224,98,63,${on})`; c.lineWidth = 4; rr(c, x - w / 2 - 5, y - h / 2 - 5, w + 10, h + 10, 21); c.stroke();
  }
  c.restore();
}
/** La canaleta que gira: `a` = ángulo desde la vertical (positivo, hacia la derecha). */
function canaleta(c: Ctx, px: number, py: number, a: number, L: number, alfa: number) {
  if (alfa <= .003) return;
  c.save(); c.globalAlpha *= alfa; c.translate(px, py); c.rotate(-a);
  sombra(c, -36, 0, 72, L, 14, .45, 0, 10, 4, 3);
  const g = c.createLinearGradient(-36, 0, 36, 0); g.addColorStop(0, "#24262c"); g.addColorStop(.22, "#6a707c"); g.addColorStop(.5, "#3a3e47"); g.addColorStop(.78, "#6a707c"); g.addColorStop(1, "#24262c");
  c.fillStyle = g; rr(c, -36, 0, 72, L, 14); c.fill();
  c.fillStyle = "rgba(0,0,0,0.35)"; rr(c, -22, 12, 44, L - 24, 10); c.fill();
  c.fillStyle = "#9aa0aa"; for (const yy of [30, L - 24]) for (const xx of [-28, 28]) { c.beginPath(); c.arc(xx, yy, 4, 0, 6.2832); c.fill(); }
  c.restore();
  c.save(); c.globalAlpha *= alfa; const pg = c.createRadialGradient(px - 6, py - 6, 2, px, py, 24); pg.addColorStop(0, "#d8dbe0"); pg.addColorStop(1, "#4a4e57");
  c.fillStyle = pg; c.beginPath(); c.arc(px, py, 22, 0, 6.2832); c.fill(); c.restore();
}
function rotulo(c: Ctx, x: number, y: number, txt: string, sub: string, on: number, alfa: number) {
  if (alfa <= .003) return;
  c.save(); c.globalAlpha *= alfa; c.textAlign = "center"; c.textBaseline = "alphabetic";
  c.font = fs(34, true); c.fillStyle = on > .5 ? COL.ACENTO : COL.LUZ; c.fillText(txt, x, y);
  c.font = fs(27, true); c.fillStyle = "rgba(237,234,227,0.62)"; c.fillText(sub, x, y + 33);
  c.restore();
}

// ------------------------------------------------------------------ paralelo: boletos, carriles, hornos y la gráfica de tiempos
function boleto(c: Ctx, x: number, y: number, dia: string, col: string, sello: { txt: string; col: string; k: number } | null, alfa: number) {
  if (alfa <= .003) return;
  const w = 340, h = 64;
  c.save(); c.globalAlpha *= alfa; c.translate(x, y);
  sombra(c, -w / 2, -h / 2, w, h, 8, .45, 0, 10, 4, 3);
  c.fillStyle = COL.PAPEL; rr(c, -w / 2, -h / 2, w, h, 8); c.fill();
  c.fillStyle = col; rr(c, -w / 2, -h / 2, 12, h, 6); c.fill();
  c.fillStyle = COL.TINTA; c.font = fm(30, true); c.textAlign = "left"; c.textBaseline = "middle"; c.fillText(dia, -w / 2 + 26, 2);
  if (sello && sello.k > .003) {
    c.save(); c.translate(w / 2 - 92, 0); c.rotate(-.06); const e = 1.4 - .4 * sello.k; c.scale(e, e); c.globalAlpha *= sello.k;
    c.font = fm(26, true); const tw = c.measureText(sello.txt).width + 22;
    c.strokeStyle = sello.col; c.lineWidth = 3; rr(c, -tw / 2, -21, tw, 42, 6); c.stroke();
    c.fillStyle = sello.col; c.textAlign = "center"; c.fillText(sello.txt, 0, 2); c.restore();
  }
  c.restore();
}
function horno(c: Ctx, x: number, y: number, ocu: number, cap: number, luz: number, alfa: number) {
  if (alfa <= .003) return;
  const w = 200, h = 92;
  c.save(); c.globalAlpha *= alfa;
  if (luz > .003) { const lg = c.createRadialGradient(x, y, 10, x, y, 170); lg.addColorStop(0, `rgba(240,150,70,${.35 * luz})`); lg.addColorStop(1, "rgba(240,150,70,0)"); c.fillStyle = lg; c.fillRect(x - 180, y - 180, 360, 360); }
  sombra(c, x - w / 2, y - h / 2, w, h, 14, .5, 0, 12, 4, 3);
  const g = c.createLinearGradient(0, y - h / 2, 0, y + h / 2); g.addColorStop(0, "#4a4e57"); g.addColorStop(1, "#1d1f25");
  c.fillStyle = g; rr(c, x - w / 2, y - h / 2, w, h, 14); c.fill();
  c.fillStyle = "#120d0a"; rr(c, x - w / 2 + 12, y - h / 2 + 12, w - 24, h - 24, 8); c.fill();
  const n = Math.max(1, cap), sw = (w - 40 - (n - 1) * 6) / n;
  for (let k = 0; k < n; k++) {
    const sx = x - w / 2 + 20 + k * (sw + 6), sy = y - 20;
    if (k < ocu) { const og = c.createLinearGradient(0, sy, 0, sy + 40); og.addColorStop(0, `rgba(240,170,90,${.75 + .25 * luz})`); og.addColorStop(1, "rgba(170,90,40,0.9)"); c.fillStyle = og; rr(c, sx, sy, sw, 40, 4); c.fill(); }
    else { c.strokeStyle = `rgba(237,234,227,${.3 + .4 * luz})`; c.lineWidth = 2; rr(c, sx + 1, sy + 1, sw - 2, 38, 4); c.stroke(); }
  }
  c.restore();
}

// ------------------------------------------------------------------ geometría del mundo
const PIV: [number, number] = [540, 860], RAD = 290, ANG = [-1.082, 0, 1.082];
const CH = ANG.map((a) => [PIV[0] + RAD * Math.sin(a), PIV[1] + RAD * Math.cos(a)] as [number, number]);
const CHW = 250, CHH = 110, POR: [number, number] = [540, 790], PLATINA = 742, SR = 1.15, WR = 440;
const MAQ_A: [number, number] = [284, 1262];
const OFF: [number, number, number][] = [[-34, -6, -.08], [30, 8, .07], [0, -2, .02], [-10, 10, -.04]];
const X0 = 1500, CARRILES = [770, 885, 1000], REPOSO = X0 + 240, MUELLE = X0 + 630, HORNO_X = X0 + 905;
const GX = X0 + 270, GW = 600, GY = [1150, 1240];

export function a06(c: Ctx, t: number, g: any) {
  const m: Record<string, number> = { ...M0, ...(g.m ?? {}) }, X = { ...TXT0, ...(g.txt ?? {}) };
  const PASO = m.paso ?? 1.6, F = PASO / 1.6;
  const LEE = [m.lee1, m.lee2, m.lee3, m.lee4];
  const n = Math.min(4, X.mensajes.length);
  const dest = X.rutas.map((r: string) => destino(r));
  const nAg = dest.slice(0, n).filter((d: number) => d === 0).length;

  // ---- cámara
  const pan = smooth(prog(t, m.nuevo + .3, m.nuevo + 1.8));
  let cx = lerp(540, X0 + 540, pan), cy = 876, z = 1.01;
  // en rutas: se asoma a la charola cuando baja la comanda; en paralelo: a los carriles y luego a la comanda que suma
  let baja = 0; LEE.forEach((t0) => { baja = Math.max(baja, Math.sin(Math.PI * clamp(prog(t, t0 + 1.2, t0 + 2.4)))); });
  cy += 16 * baja * (1 - pan);
  const kRes = smooth(prog(t, m.resumen - .2, m.resumen + 1.2)) * (1 - pan);    // el resumen: hacia el contador del agente
  z *= 1 + .14 * kRes; cx = lerp(cx, 430, kRes); cy = lerp(cy, 1020, kRes);
  const CHI = m.chico ?? 1e9, CAM = m.camino ?? 1e9;                               // la voz presenta al modelo chico
  const kChi = smooth(prog(t, CHI, CHI + 1.2)) * (1 - smooth(prog(t, CAM, CAM + 1.2))) * (1 - pan);
  z *= 1 + .22 * kChi; cx = lerp(cx, POR[0], kChi); cy = lerp(cy, POR[1] + 60, kChi);
  z *= 1 + .05 * smooth(prog(t, m.salen + .5, m.salen + 7)) * (1 - smooth(prog(t, CHI, CHI + 1.2)));
  cy -= 30 * smooth(prog(t, m.suma - .4, m.suma + .6)) * pan;
  z *= 1 + .012 * vaiven(t, 7.3); cx += 8 * vaiven(t, 9.1, 1); cy += 10 * vaiven(t, 11.3, 2);

  c.save();
  c.beginPath(); c.rect(0, 290, 1080, 1172); c.clip();
  mostrador(c, t, 1, 540, 900);
  c.setTransform(z, 0, 0, z, 540 - cx * z, 876 - cy * z);

  // ================= rutas
  const aR = smooth(prog(t, m.salen - .3, m.salen + .5)) * (1 - smooth(prog(t, m.nuevo + .2, m.nuevo + 1.2)));
  if (aR > .003) {
    const alto = (i: number) => { c.save(); c.font = fm(23); const k = envuelve(c, X.mensajes[i], WR - 100).length; c.restore(); return 100 + k * 44 + 98 + 14; };
    const escala = (i: number) => Math.min(SR, (PLATINA - 300) / alto(i));
    const lineas = (i: number): Linea[] => [{ txt: X.mensajes[i], t: -1, tipo: "fija" }, { txt: X.rutas[i].toUpperCase(), t: LEE[i] + .6, tipo: "sello", color: colRuta(X.rutas[i]) }];
    const aterriza = (i: number) => LEE[i] + 2.0;
    // charolas con lo que ya cayó
    const enCharola = [0, 0, 0];
    CH.forEach(([x, y], d) => {
      let on = m.cajas !== undefined ? Math.sin(Math.PI * clamp(prog(t, m.cajas + .35 * d, m.cajas + .35 * d + .9))) : 0;
      for (let i = 0; i < n; i++) if (dest[i] === d && t > aterriza(i) - .15) on = Math.max(on, 1 - smooth(prog(t, aterriza(i) + .6, aterriza(i) + 1.4)));
      charola(c, x, y, CHW, CHH, on, aR);
    });
    for (let i = 0; i < n; i++) {
      if (t < aterriza(i)) continue;
      const d = dest[i], j = enCharola[d]++, o = OFF[j % OFF.length], [x, y] = CH[d], s = .3, h = alto(i);
      comanda(c, x + o[0] - WR * s / 2, y + o[1] - h * s / 2, o[2], s, t, lineas(i), { w: WR, h, alfa: aR, titulo: "MENSAJE", num: `Nº 060${i + 1}` });
      if (d === 2) {
        const k = aparece(t, aterriza(i) + .1, .2);
        c.save(); c.globalAlpha = aR * k; c.strokeStyle = "#c0392b"; c.lineWidth = 9; c.lineCap = "round";
        const r = 46 * (0.6 + .4 * k); c.beginPath(); c.moveTo(x + o[0] - r, y + o[1] - r * .8); c.lineTo(x + o[0] + r, y + o[1] + r * .8); c.moveTo(x + o[0] + r, y + o[1] - r * .8); c.lineTo(x + o[0] - r, y + o[1] + r * .8); c.stroke(); c.restore();
      }
    }
    // la canaleta gira hacia la charola de cada comanda
    let a = 0; for (let i = 0; i < n; i++) a = lerp(a, ANG[dest[i]], ease.inOutCubic(prog(t, LEE[i] + .85, LEE[i] + 1.25)));
    for (const t0 of [m.flechas, m.camino]) if (t0 !== undefined && t < LEE[0]) { const u = prog(t, t0, t0 + 1.8); if (u > 0 && u < 1) a += ANG[2] * Math.sin(2 * Math.PI * ease.inOutCubic(u)); }
    canaleta(c, PIV[0], PIV[1], a, RAD - 75, aR);
    // el portero: un modelo chico
    maquina(c, POR[0], POR[1], .28, t, { golpes: LEE.slice(0, n).map((t0) => [t0, t0 + .55] as [number, number]), alfa: aR, rotulo: "CHICO" });
    const leyendo = LEE.slice(0, n).some((t0) => t > t0 - .1 && t < t0 + .7) ? 1 : 0;
    c.save(); c.globalAlpha = aR; c.font = fs(32, true); c.textAlign = "left"; c.textBaseline = "alphabetic";
    c.fillStyle = leyendo ? COL.ACENTO : COL.LUZ; c.fillText("modelo chico", 640, 802); c.restore();
    // la máquina grande: solo teclea cuando le cae una comanda
    const golpesA = LEE.slice(0, n).map((t0, i) => (dest[i] === 0 ? [aterriza(i), aterriza(i) + 1.2] : null)).filter((x): x is [number, number] => !!x);
    const trabajando = golpesA.some(([a0, a1]) => t > a0 && t < a1) ? 1 : 0;
    rotulo(c, CH[0][0], CH[0][1] + CHH / 2 + 44, "agente", "modelo grande", trabajando, aR);
    rotulo(c, CH[1][0], CH[1][1] + CHH / 2 + 44, "Lucía, la dueña", "respuesta fija · código", 0, aR);
    rotulo(c, CH[2][0], CH[2][1] + CHH / 2 + 44, "no se contesta", "código", 0, aR);
    maquina(c, MAQ_A[0], MAQ_A[1], .46, t, { golpes: golpesA, alfa: aR });
    const desperto = LEE.slice(0, n).filter((t0, i) => dest[i] === 0 && t >= aterriza(i)).length;
    const pulso = Math.max(0, ...LEE.slice(0, n).map((t0, i) => (dest[i] === 0 ? 1 - smooth(prog(t, aterriza(i), aterriza(i) + .8)) : 0) * (t >= aterriza(i) ? 1 : 0)));
    c.save(); c.globalAlpha = aR; c.font = fm(28, true); const tx = `despertó: ${desperto}`; const tw = c.measureText(tx).width + 34;
    c.fillStyle = "rgba(10,11,14,0.86)"; rr(c, MAQ_A[0] - tw / 2, 1338, tw, 50, 12); c.fill();
    c.strokeStyle = `rgba(224,98,63,${.35 + .65 * pulso})`; c.lineWidth = 2.5; rr(c, MAQ_A[0] - tw / 2, 1338, tw, 50, 12); c.stroke();
    c.fillStyle = pulso > .3 ? COL.ACENTO : COL.LUZ; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(tx, MAQ_A[0], 1364); c.restore();
    // la comanda en turno: cae del teléfono, se lee, se sella y baja por la canaleta
    for (let i = 0; i < n; i++) {
      const t0 = LEE[i]; if (t < t0 - .7 || t >= aterriza(i)) continue;
      const s0 = escala(i), h = alto(i), cyR = PLATINA - h * s0 / 2;
      const kc = ease.outCubic(prog(t, t0 - .7, t0));
      const u = ease.inOutCubic(prog(t, t0 + 1.3, t0 + 2.0)), d = dest[i], o = OFF[0];
      let px = 540, py = lerp(-h * s0, cyR, kc), s = s0, rot = .1 * (1 - kc);
      if (u > 0) {
        const P2: [number, number] = [CH[d][0] + o[0], CH[d][1] + o[1]];
        if (u < .35) { const v = u / .35; px = lerp(540, PIV[0], v); py = lerp(cyR, PIV[1], v); }
        else { const v = (u - .35) / .65; px = lerp(PIV[0], P2[0], v); py = lerp(PIV[1], P2[1], v); }
        s = lerp(s0, .3, ease.outCubic(u)); rot = lerp(0, -ANG[d] * .25, u);
      }
      comanda(c, px - WR * s / 2, py - h * s / 2, rot, s, t, lineas(i), { w: WR, h, alfa: aR, titulo: "MENSAJE", num: `Nº 060${i + 1}` });
    }
  }

  // ================= paralelo
  const aP = smooth(prog(t, m.nuevo + .8, m.nuevo + 1.6)) * (1 - smooth(prog(t, m.cierra, m.cierra + .8)));
  if (aP > .003) {
    const dias = X.dias as [string, number, number][];
    const ts = parseFloat(String(X.t_seq)), tp = parseFloat(String(X.t_par));
    const r = isFinite(ts) && isFinite(tp) && ts > 0 ? clamp(tp / ts, .05, 1) : .37;
    // la comanda del mensaje nuevo; las partes se le suman al final
    c.save(); c.font = fm(23);
    const nMsg = envuelve(c, X.pregunta5, WR - 100).length, nPar = X.partes.map((p: string) => envuelve(c, p, WR - 100).length);
    c.restore();
    const tPar = X.partes.map((_: string, i: number) => m.suma + .35 * i);
    const dp: number[] = X.dia_parte ?? [0, 1, 2];                                // parte j → su día
    const h5 = 100 + nMsg * 44 + 14 + nPar.reduce((acc: number, k: number, i: number) => acc + k * 44 * smooth(prog(t, tPar[i] - .25, tPar[i])), 0);
    const S5 = SR, top5 = lerp(-700, 300, ease.outCubic(prog(t, m.nuevo + 2.4, m.nuevo + 3.0)));
    const lin5: Linea[] = [{ txt: X.pregunta5, t: -1, tipo: "fija" }, ...X.partes.map((p: string, i: number) => ({ txt: p, t: tPar[i], tipo: "fija" as const, color: TINTA_CARRIL[(dp[i] ?? i) % 3] }))];
    const atenua = 1 - .65 * smooth(prog(t, m.suma - .5, m.suma + .2));
    // carriles y hornos
    CARRILES.forEach((y, i) => {
      c.save(); c.globalAlpha = aP * atenua;
      for (const off of [-16, 16]) { c.strokeStyle = "#1c1d21"; c.lineWidth = 8; c.beginPath(); c.moveTo(X0 + 70, y + off); c.lineTo(X0 + 810, y + off); c.stroke(); c.strokeStyle = "#8f959f"; c.lineWidth = 4; c.stroke(); }
      c.restore();
    });
    const corre = (i: number, t0: number) => {
      const va = ease.inOutCubic(prog(t, t0, t0 + .5 * F)), vuelve = ease.inOutCubic(prog(t, t0 + 1.1 * F, t0 + 1.6 * F));
      return { x: lerp(lerp(REPOSO, MUELLE, va), REPOSO, vuelve), k: t >= t0 + .85 * F ? ease.outCubic(prog(t, t0 + .85 * F, t0 + 1.0 * F)) : 0, luz: smooth(prog(t, t0 + .4 * F, t0 + .55 * F)) * (1 - smooth(prog(t, t0 + 1.05 * F, t0 + 1.3 * F))) };
    };
    const tSec = (i: number) => m.sec + PASO * i, tParI = (i: number) => m.par + .06 * i;
    dias.slice(0, 3).forEach(([dia, ocu, cap], i) => {
      const y = CARRILES[i];
      const fase = t < m.par - .2 ? corre(i, tSec(i)) : corre(i, tParI(i));
      const borra = t < m.par - .2 ? 1 - smooth(prog(t, m.par - .6, m.par - .2)) : 1;
      horno(c, HORNO_X, y, ocu, cap, fase.luz, aP * atenua);
      // el boleto: sale de la comanda, corre su carril y, al final, vuela a sumarse
      const sale = ease.inOutCubic(prog(t, m.parte + .22 * i, m.parte + .22 * i + .6));
      const bx0 = X0 + 540, by0 = top5 + (100 + nMsg * 44) * S5 - 30;
      let bx = lerp(bx0, fase.x, sale), by = lerp(by0, y, sale);
      const j = dp.indexOf(i), tj = j >= 0 ? tPar[j] : 1e9;                     // la parte de este día y cuándo se suma
      const vuela = ease.inOutCubic(prog(t, tj - .5, tj));
      const lineaY = top5 + (100 + nMsg * 44 + nPar.slice(0, Math.max(0, j)).reduce((a: number, k: number) => a + k * 44, 0)) * S5;
      if (vuela > 0) { bx = lerp(bx, X0 + 540, vuela); by = lerp(by, lineaY, vuela); }
      const libre = ocu < cap;
      const al = aP * smooth(prog(t, m.parte + .22 * i, m.parte + .22 * i + .2)) * (1 - smooth(prog(vuela, .7, 1)));
      boleto(c, bx, by, dia, CARRIL[i % 3], { txt: libre ? "hay lugar" : "lleno", col: libre ? "#2c6b55" : "#a8321f", k: fase.k * borra }, al);
    });
    // la gráfica de tiempos: una tras otra contra a la vez, a escala de los segundos reales
    c.save(); c.globalAlpha = aP;
    c.font = fs(30, true); c.textAlign = "right"; c.textBaseline = "middle";
    const kSecVis = smooth(prog(t, m.sec - .3, m.sec + .2)), kParVis = smooth(prog(t, m.par - .5, m.par));
    c.fillStyle = `rgba(237,234,227,${.85 * kSecVis})`; c.fillText("una tras otra", GX - 20, GY[0]);
    c.fillStyle = `rgba(237,234,227,${.85 * kParVis})`; c.fillText("a la vez", GX - 20, GY[1]);
    c.strokeStyle = `rgba(237,234,227,${.25 * kSecVis})`; c.lineWidth = 2; c.beginPath(); c.moveTo(GX, GY[0] - 34); c.lineTo(GX, GY[1] + 34); c.moveTo(GX, GY[1] + 34); c.lineTo(GX + GW, GY[1] + 34); c.stroke();
    for (let i = 0; i < 3; i++) {
      const k = prog(t, tSec(i), tSec(i) + PASO);
      if (k > 0) { c.fillStyle = CARRIL[i]; rr(c, GX + GW * i / 3 + 2, GY[0] - 17, Math.max(4, GW / 3 * k - 4), 34, 6); c.fill(); }
      const kp = prog(t, tParI(i), tParI(i) + PASO);
      if (kp > 0) { c.fillStyle = CARRIL[i]; rr(c, GX + 2, GY[1] - 17 + i * 12, Math.max(4, GW * r * kp - 4), 10, 4); c.fill(); }
    }
    const curS = clamp((t - m.sec) / (3 * PASO)), curP = clamp((t - m.par) / (PASO + .12));
    if (t > m.sec && t < m.sec + 3 * PASO + .2) { c.strokeStyle = COL.LUZ; c.lineWidth = 3; c.beginPath(); c.moveTo(GX + GW * curS, GY[0] - 26); c.lineTo(GX + GW * curS, GY[0] + 26); c.stroke(); }
    if (t > m.par && t < m.par + PASO + .3) { c.strokeStyle = COL.LUZ; c.lineWidth = 3; c.beginPath(); c.moveTo(GX + GW * r * curP, GY[1] - 26); c.lineTo(GX + GW * r * curP, GY[1] + 26); c.stroke(); }
    c.textAlign = "left"; c.font = fm(30, true);
    const kS = aparece(t, m.sec + 3 * PASO, .3), kP = aparece(t, m.par + PASO + .12, .3);
    c.fillStyle = `rgba(237,234,227,${kS})`; c.fillText(X.t_seq, GX + GW + 16, GY[0]);
    c.fillStyle = COL.ACENTO; c.globalAlpha = aP * kP; c.fillText(X.t_par, GX + GW * r + 16, GY[1]);
    c.restore();
    // la comanda, encima de todo
    comanda(c, X0 + 540 - WR * S5 / 2, top5, 0, S5, t, lin5, { w: WR, h: h5, alfa: aP * smooth(prog(t, m.nuevo + 2.4, m.nuevo + 2.6)), titulo: "MENSAJE", num: "Nº 0605" });
  }

  // ---- el teléfono (en pantalla): la bandeja de chats
  c.setTransform(1, 0, 0, 1, 0, 0);
  const chats: Chat[] = [];
  for (let i = 0; i < n; i++) chats.push({ nombre: X.nombres[i] ?? "", txt: X.mensajes[i], t: m.msg + [-.6, -.35, -.1, .35][i], hora: X.horas[i] ?? "", resp: X.respuestas[i] ?? "", tr: m.nuevo + .45 + .22 * i, ruta: pastillaDe(X.rutas[i]), color: colRuta(X.rutas[i]) });
  chats.push({ nombre: X.nombre5, txt: X.pregunta5, t: m.nuevo + 1.5, hora: X.hora5, resp: X.partes.join(" "), tr: m.cierra + .8, ruta: "a la vez", color: VERDE_T });
  // arranque: la bandeja vibra dos veces con los mensajes que llegan y se aleja (de 1.32 a .9)
  const bzz = (t0: number) => (t > t0 && t < t0 + .5 ? Math.sin((t - t0) * 70) * .022 * (1 - (t - t0) / .5) : 0);
  const vib = bzz(m.msg) + bzz(m.msg + .75);
  const ab = smooth(prog(t, .12, Math.max(.8, Math.min(2.8, m.salen - .2))));
  const empuja = smooth(prog(t, 3, Math.max(3.5, m.salen)));                    // después del arranque, se acerca despacio
  let pa = 1, pcy = lerp(1010, 830, ab) - 60 * empuja, ps = lerp(1.32, .9, ab) * (1 + .17 * empuja);
  { const k1 = smooth(prog(t, m.salen, m.salen + 1)); pa = 1 - k1; pcy = lerp(pcy, 380, k1); ps = lerp(ps, .5, k1); }
  if (t >= m.nuevo) { const kin = ease.outCubic(prog(t, m.nuevo, m.nuevo + .6)), kout = smooth(prog(t, m.nuevo + 2.3, m.nuevo + 3)); pa = smooth(prog(t, m.nuevo, m.nuevo + .3)) * (1 - kout); pcy = lerp(1700, 830, kin) - 450 * kout; ps = lerp(.9, .5, kout); }
  // cierre: la bandeja; los chats que la voz nombra se abren (c1, c4) o se resaltan (c2, c3)
  const C1 = m.c1 ?? 1e9, C2 = m.c2 ?? 1e9, C3 = m.c3 ?? 1e9, C4 = m.c4 ?? 1e9;
  const iP = Math.max(0, X.rutas.indexOf("pedido")), iQ = X.rutas.indexOf("queja"), iS = X.rutas.indexOf("spam");
  let resalta = t >= m.nuevo ? n : -1, abre = 0, cual = iP;
  [m.r1, m.r2, m.r3, m.r4].forEach((r, i) => { if (r !== undefined && t >= r && t < m.salen) resalta = i; });
  if (t >= m.cierra) {
    const kin = ease.outCubic(prog(t, m.cierra, m.cierra + .7)); pa = smooth(prog(t, m.cierra, m.cierra + .3)); pcy = lerp(1700, 830, kin); ps = .9;
    resalta = t >= C3 && iS >= 0 ? iS : t >= C2 && iQ >= 0 ? iQ : t >= C1 ? -1 : n;
    const a1 = smooth(prog(t, C1, C1 + .35)) * (1 - smooth(prog(t, C2 - .15, C2 + .2))), a5 = smooth(prog(t, C4, C4 + .35));
    abre = Math.max(a1, a5); cual = a5 > 0 ? n : iP;
  }
  c.save(); c.translate(540, pcy); c.rotate(vib); c.translate(-540 + 900 * vib, -pcy);
  bandeja(c, 540, pcy + 5 * vaiven(t, 5.3), ps * (1 + .005 * vaiven(t, 6.7, 1)), t, chats, pa * (1 - abre), resalta);
  c.restore();
  if (abre > .003) {                                                // el chat abierto: el mensaje y su respuesta, enteros
    const ch = chats[cual], t0 = cual === n ? C4 : C1, acerca = smooth(prog(t, t0 + .4, t0 + 4.5));
    const msgs: Msg[] = [{ de: "cliente", txt: ch.txt, t: t0 - 6, hora: ch.hora }];
    if (cual === n) (X.partes as string[]).forEach((p, j) => msgs.push({ de: "negocio", txt: p, t: t0 - 5.5 + .1 * j, hora: X.hora5 }));
    else msgs.push({ de: "negocio", txt: ch.resp ?? "", t: t0 - 5.5, hora: ch.hora });
    const tcy = pcy + 22 * acerca, ts = .9 * (1 + .045 * acerca);               // se acerca sin que la orilla de arriba se corte
    telefono(c, 540, tcy, ts, t, msgs, { alfa: abre, nombre: ch.nombre });
    // el encabezado del chat lleva la inicial del cliente (el teléfono dibuja la de la pastelería)
    const ax = 540 + (22 + 66 - 300) * ts, ay = tcy + (22 + 100 - 560) * ts;
    c.save(); c.globalAlpha = abre;
    c.fillStyle = "#171a20"; c.beginPath(); c.arc(ax, ay, 33 * ts, 0, 6.2832); c.fill();
    c.fillStyle = ch.color ?? "#3d424d"; c.beginPath(); c.arc(ax, ay, 30 * ts, 0, 6.2832); c.fill();
    c.fillStyle = COL.LUZ; c.font = fa(34 * ts, 600); c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(inicial(ch.nombre), ax, ay + 2 * ts);
    c.restore();
  }

  // ---- letreros
  const nota = (txt: string, t0: number, t1: number, y = 1400) => {
    if (t <= t0 || t >= t1) return;
    const k = aparece(t, t0, .3) * (1 - smooth(prog(t, t1 - .3, t1)));
    c.save(); c.globalAlpha = k; c.font = fs(40, true); const w = c.measureText(txt).width;
    c.fillStyle = "rgba(10,11,14,0.86)"; rr(c, 1030 - w - 28, y - 48 + (1 - k) * 10, w + 44, 66, 14); c.fill();
    c.fillStyle = COL.LUZ; c.textAlign = "right"; c.fillText(txt, 1026, y + (1 - k) * 10); c.restore();
  };
  nota(`¿los ${n} tienen que pasar por el agente?`, m.n_preg0 ?? .25, m.n_preg ?? m.salen + .3);
  if (m.n_enrutar !== undefined) nota("enrutar: elegir el camino de cada mensaje", m.n_enrutar, m.lee1 - .5);
  nota("un modelo chico lee y reparte", m.lee1 - .4, m.lee1 + 1.4);
  for (let i = 0; i < n; i++) nota(NOTA_RUTA[X.rutas[i]] ?? X.rutas[i], LEE[i] + 1.5, i < n - 1 ? LEE[i + 1] + 1.4 : m.resumen - .1);
  nota(`el agente solo despertó ${nAg} de ${n} veces`, m.resumen, m.resumen + 2.6);
  nota("tres consultas que no se estorban", m.nuevo + 3.0, m.sec);
  nota("una tras otra", m.sec + .2, m.sec + 3 * PASO + .1);
  nota("a la vez: el grafo las lanza juntas", m.par - .1, m.par + 2.3);
  nota("lo que llega se suma", m.suma - .2, m.suma + 2.4);
  bordes(c);
  c.restore();
}
