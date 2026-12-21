// Clase 8 · Memoria corta: el hilo. Ana le escribe al WhatsApp de la pastelería dos veces. Cada mensaje despierta a un
// programa NUEVO (se prende la luz del mostrador); el programa saca del archivero el HILO de esa plática (una tira de papel
// continuo, un bloque por mensaje), le pega lo nuevo, lo cuelga de una báscula que lo pesa en tokens y se lo da ENTERO a la
// máquina de escribir (el modelo), que lo vuelve a leer de arriba abajo antes de contestar. Luego el hilo regresa al cajón
// «hilos.db» y la luz se apaga: el programa termina; el archivo se queda. La tira crece y la aguja sube.
// Los bloques son los mensajes que guarda el hilo, uno por uno, como los cuenta la corrida: el de Ana, el pedido de Miga
// (las dos herramientas a la vez), los dos resultados y la respuesta = 5; con la segunda pregunta y su respuesta = 7.
//
// TRAMOS (entre uno y otro el montaje enseña capturas; todo sale de t y de g.m, así que cada tramo retoma solo):
//   1 · el problema y la primera llamada  m.msg1 − .3 → m.apaga1 + 2.6 (mensaje; la luz de muestra: el modelo no recuerda, cada
//       mensaje es un programa que contesta y termina; el archivero; hilo nuevo, consulta, pesa, lee, contesta, guarda, apaga)
//   2 · otro programa ........... m.msg2 − 1   →  m.lee2 + 3.5     (saca el hilo, le pega la pregunta, pesa, lo relee desde el hola)
//   3 · cierre .................. m.relee − 1.6 →  m.fin           (lo relee todo otra vez, contesta, y el teléfono recibe la respuesta)
// MARCAS (g.m), en segundos absolutos del video:
//   msg1/msg2 llega el mensaje al teléfono (sube ~.8 s antes) · corre1/2 baja el teléfono y se prende la luz
//   prende0 baja el teléfono y se prende la luz de muestra · olvida: la cámara a la máquina («no recuerda nada»)
//   programas: «un programa nuevo» · apaga0 la luz se apaga («y termina») · hilo0 la cámara al archivero · archivo0 abre el cajón
//   dice2: la voz dice tok2 (letrero) · puntos: «escribiendo…» de la pastelería · tarde: la cámara se acerca al mensaje
//   pega1/pega2 se pega el mensaje de Ana · consulta: se pegan el pedido de Miga y los dos resultados (+0, +.45, +.9)
//   pesa1/pesa2 la aguja marca tok1/tok2 · saca2 el hilo sale del cajón hacia la báscula (1.1 s)
//   lee1/lee2 el hilo vuela a la máquina (1 s) y corre de arriba abajo · contesta1/contesta2 la máquina teclea resp1/resp2 (CPS letras/s)
//   guarda1 el hilo vuela al cajón (1.1 s) · apaga1 se apaga la luz y el reloj avanza (+.5 → +2.2)
//   relee: el hilo regresa a su principio (1.2 s antes) y se vuelve a leer completo hasta contesta2
//   final: sube el teléfono con la plática; resp2 llega en final + .8 · fin
// TEXTOS (g.txt) que llena el montaje con la corrida grabada: quien, hilo (thread_id), msg1/msg2, resp1/resp2, hora1/hora2,
//   tok1/tok2 (tokens de entrada, como los imprime la corrida), pide, cat, disp (el pedido de Miga y los dos resultados).
// SONIDOS, para P.grafico(..., sonidos={...}):
//   burbujas: [m.msg1, m.msg2, m.final + .8]
//   maquina:  [[m.contesta1, m.contesta1 + len(resp1)/CPS], [m.contesta2, m.contesta2 + len(resp2)/CPS]]
//   tarjetas: [m.pega1, m.consulta, m.consulta + .45, m.consulta + .9, m.pega2]     (algo se pega al hilo)
//   fichas:   [m.pesa1 + .15, m.pesa2 + .15]                                           (la báscula marca)
//   vuelos:   [m.lee1, m.guarda1, m.saca2, m.lee2]
//   sellos:   [m.guarda1 + 1.1]                                                         (el cajón cierra)
import { clamp, ease, lerp, prog, resorte, smooth } from "../../kit";
import { aparece, bez, bordes, COL, Ctx, envuelve, fm, fs, maquina, mostrador, Msg, rr, sombra, tecleados, telefono, vaiven } from "./mostrador";

export const DUR0 = 51;
export const CPS = 48;                                   // letras por segundo de la máquina
const M0 = {
  msg1: .3, puntos: 2.3, tarde: 2.9, prende0: 4.4, olvida: 5.8, programas: 7.2, apaga0: 9, hilo0: 10.4, archivo0: 12,
  corre1: 13.4, pega1: 14.4, consulta: 15.4, pesa1: 16.8, lee1: 17.8, contesta1: 19.4, guarda1: 23.4, apaga1: 25,
  msg2: 29, corre2: 31, saca2: 32.2, pega2: 33.6, pesa2: 34.4, lee2: 35.2, dice2: 36.4, relee: 41.4, contesta2: 42.8, final: 46.4, fin: 51,
};
// Textos de prueba. Las cifras (tokens) son de prueba: el montaje pone las de la corrida grabada.
const TXT0 = {
  quien: "Ana", hilo: "ana",
  msg1: "Hola, soy Ana. Quiero un chocolate para 20 personas, para el viernes.",
  resp1: "Hola Ana. Sí hay lugar el viernes. El chocolate mediano para 20 personas cuesta 720 pesos.",
  msg2: "¿Me recuerdas qué te pedí y para qué día?",
  resp2: "Un pastel de chocolate mediano para 20 personas, para este viernes.",
  hora1: "10:02", hora2: "10:09",
  tok1: "390", tok2: "580",
  pide: "catalogo · disponibilidad(viernes)",
  cat: "Chocolate: … mediano (20) $720 …",
  disp: "viernes: quedan 2 lugares de 6",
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
const num = (s: any) => { const n = parseInt(String(s).replace(/[^\d]/g, ""), 10); return isFinite(n) ? n : 0; };
const miles = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
const hm = (s: string) => { const r = /(\d{1,2}):(\d{2})/.exec(s ?? ""); return r ? +r[1] * 60 + +r[2] : NaN; };
/** Un letrero en pantalla (no se mueve con la cámara) que entra y sale solo; se encoge si no cabe. */
function cartel(c: Ctx, t: number, t0: number, t1: number, txt: string, acento = "", y = 1420) {
  const a = smooth(prog(t, t0, t0 + .3)) * (1 - smooth(prog(t, t1 - .3, t1)));
  if (a <= .003) return;
  c.save(); c.globalAlpha = a; c.textAlign = "left"; c.textBaseline = "alphabetic";
  const fondo = c.createLinearGradient(0, y - 90, 0, y + 20);                     // un velo para que se lea sobre lo que haya
  fondo.addColorStop(0, "rgba(10,11,14,0)"); fondo.addColorStop(.55, "rgba(10,11,14,0.82)"); fondo.addColorStop(1, "rgba(10,11,14,0.9)");
  c.fillStyle = fondo; c.fillRect(0, y - 90, 1080, 1462 - (y - 90));
  let px = 44;
  const ancho = () => { c.font = fs(px); const a = c.measureText(txt + " ").width; c.font = fs(px, true); return a + (acento ? c.measureText(acento).width : 0); };
  while (px > 30 && ancho() > 968) px -= 2;
  c.font = fs(px); c.fillStyle = COL.LUZ; c.fillText(txt, 56, y + (1 - a) * 10);
  if (acento) { const w = c.measureText(txt + " ").width; c.font = fs(px, true); c.fillStyle = COL.ACENTO; c.fillText(acento, 56 + w, y + (1 - a) * 10); }
  c.restore();
}

// ------------------------------------------------------------------ el hilo: papel continuo, un bloque por mensaje
const TW = 500, PX = 46, LH = 35, CAB = 74;
type Bloque = { de: string; hora: string; txt: string; t: number; teclea?: boolean; miga?: boolean; herr?: boolean };
type Medida = { b: Bloque; ls: string[]; y: number; h: number; n: number };
function mide(c: Ctx, t: number, bl: Bloque[]) {
  c.save(); c.font = fm(25);
  const med: Medida[] = []; let y = CAB;
  for (const b of bl) {
    if (t < b.t) break;
    const ls = envuelve(c, b.txt, TW - 2 * PX);
    let h: number, n = 1e9;
    if (b.teclea) {
      n = tecleados(t, b.t, b.txt.length, CPS);
      let resta = (t - b.t) * CPS, k = 0;
      for (const l of ls) { if (resta <= 0) break; k += clamp(resta / Math.max(1, l.length)); resta -= l.length + 1; }
      h = 58 + Math.max(1, k) * LH + 22;
    } else h = (58 + ls.length * LH + 22) * ease.outCubic(prog(t, b.t, b.t + .4));
    med.push({ b, ls, y, h, n }); y += h;
  }
  c.restore();
  return { med, alto: y + 8 };
}
function tira(c: Ctx, cx: number, top: number, s: number, rot: number, t: number, bl: Bloque[], nombre: string, alfa = 1, cola = 0) {
  if (alfa <= .003) return;
  const { med, alto } = mide(c, t, bl);
  const H = alto + cola;
  c.save(); c.globalAlpha *= alfa; c.translate(cx, top); c.rotate(rot); c.scale(s, s); c.translate(-TW / 2, 0);
  sombra(c, 0, 0, TW, H, 4, .42, 8, 18, 5, 4);
  c.fillStyle = COL.PAPEL; c.fillRect(0, 0, TW, H);
  const g = c.createLinearGradient(0, 0, TW, 0);
  g.addColorStop(0, "rgba(120,100,60,0.12)"); g.addColorStop(.5, "rgba(255,255,255,0.10)"); g.addColorStop(1, "rgba(120,100,60,0.14)");
  c.fillStyle = g; c.fillRect(0, 0, TW, H);
  // los agujeros del papel continuo y sus márgenes
  c.fillStyle = "rgba(12,13,16,0.85)";
  for (let y = 16; y < H - 6; y += 30) for (const x of [15, TW - 15]) { c.beginPath(); c.arc(x, y, 5.5, 0, 6.2832); c.fill(); }
  c.strokeStyle = "rgba(90,120,150,0.28)"; c.lineWidth = 1.5; c.setLineDash([6, 6]);
  for (const x of [31, TW - 31]) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); }
  c.setLineDash([]);
  c.font = fm(25, true); c.fillStyle = COL.TINTA; c.textAlign = "left"; c.textBaseline = "alphabetic";
  c.fillText("HILO", PX, 50); const w0 = c.measureText("HILO ").width;
  c.fillStyle = COL.ACENTO; c.fillText(`«${nombre}»`, PX + w0, 50);
  for (const { b, ls, y, h, n } of med) {
    c.save(); c.beginPath(); c.rect(0, y, TW, h + 1); c.clip();
    if (!b.teclea) {                                                    // lo recién pegado brilla un momento
      const f = 1 - prog(t, b.t + .4, b.t + 1.8);
      if (f > 0) { c.fillStyle = `rgba(224,98,63,${.17 * f})`; c.fillRect(36, y + 8, TW - 72, h - 12); }
    }
    c.strokeStyle = "rgba(28,30,36,0.38)"; c.lineWidth = 2; c.setLineDash([3, 7]);
    c.beginPath(); c.moveTo(36, y + 4); c.lineTo(TW - 36, y + 4); c.stroke(); c.setLineDash([]);
    if (b.herr) { c.fillStyle = "rgba(60,70,90,0.08)"; c.fillRect(36, y + 8, TW - 72, h - 12); }   // lo que devolvió una herramienta
    c.font = fm(23, true); c.fillStyle = b.herr ? "#56606e" : b.miga ? "#2c6b55" : "#9a4430";
    c.fillText(b.hora ? `${b.de.toUpperCase()} · ${b.hora}` : b.de.toUpperCase(), PX, y + 42);
    c.font = fm(25); c.fillStyle = b.herr ? "#3d4450" : b.miga ? COL.TINTA_AZUL : COL.TINTA;
    let resta = n;
    ls.forEach((l, j) => { if (resta <= 0) return; c.fillText(l.slice(0, resta), PX, y + 84 + j * LH); resta -= l.length + 1; });
    c.restore();
  }
  c.restore();
}

// ------------------------------------------------------------------ la báscula colgante: pesa el hilo en tokens
function bascula(c: Ctx, x: number, y: number, t: number, val: number, max: number, fantasmas: number[], lectura: string) {
  // cadena hasta el techo
  c.strokeStyle = "#5d616b"; c.lineWidth = 4;
  for (let yy = 250; yy < y - 100; yy += 22) { c.beginPath(); c.ellipse(x, yy + 11, 6, 11, 0, 0, 6.2832); c.stroke(); }
  sombra(c, x - 100, y - 100, 200, 200, 100, .55, 0, 18, 6, 4);
  const aro = c.createLinearGradient(x - 100, y - 100, x + 100, y + 100);
  aro.addColorStop(0, "#c9ccd2"); aro.addColorStop(.45, "#6d717b"); aro.addColorStop(1, "#2d3038");
  c.fillStyle = aro; c.beginPath(); c.arc(x, y, 100, 0, 6.2832); c.fill();
  c.fillStyle = "#f1ece0"; c.beginPath(); c.arc(x, y, 87, 0, 6.2832); c.fill();
  const ang = (v: number) => -2.36 + 4.72 * clamp(v / max);
  // marcas de la carátula
  c.strokeStyle = COL.TINTA; c.lineCap = "round";
  for (let i = 0; i <= 20; i++) {
    const a = ang(max * i / 20), l = i % 5 === 0 ? 16 : 8; c.lineWidth = i % 5 === 0 ? 3 : 1.5;
    c.beginPath(); c.moveTo(x + Math.sin(a) * 80, y - Math.cos(a) * 80); c.lineTo(x + Math.sin(a) * (80 - l), y - Math.cos(a) * (80 - l)); c.stroke();
  }
  c.textAlign = "center"; c.textBaseline = "middle";
  c.fillStyle = COL.GRIS; c.font = fm(18, true); c.fillText("TOKENS", x, y - 34);
  // lecturas anteriores: agujas tenues que se quedan
  for (const v of fantasmas) {
    const a = ang(v); c.strokeStyle = "rgba(224,98,63,0.5)"; c.lineWidth = 4;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(a) * 72, y - Math.cos(a) * 72); c.stroke();
    c.fillStyle = "rgba(224,98,63,0.75)"; c.beginPath(); c.arc(x + Math.sin(a) * 72, y - Math.cos(a) * 72, 5, 0, 6.2832); c.fill();
  }
  // ventanilla con la lectura
  c.fillStyle = "#1a1c22"; rr(c, x - 58, y + 22, 116, 42, 8); c.fill();
  c.fillStyle = lectura === "—" ? COL.GRIS : "#ffd2b8"; c.font = fm(30, true); c.fillText(lectura, x, y + 44);
  // la aguja
  const a = ang(val);
  c.strokeStyle = COL.ACENTO; c.lineWidth = 6;
  c.beginPath(); c.moveTo(x - Math.sin(a) * 16, y + Math.cos(a) * 16); c.lineTo(x + Math.sin(a) * 76, y - Math.cos(a) * 76); c.stroke();
  c.fillStyle = COL.TINTA; c.beginPath(); c.arc(x, y, 11, 0, 6.2832); c.fill();
  // brillo del vidrio
  const br = c.createLinearGradient(x - 87, y - 87, x + 40, y + 40); br.addColorStop(0, "rgba(255,255,255,0.22)"); br.addColorStop(.5, "rgba(255,255,255,0)");
  c.fillStyle = br; c.beginPath(); c.arc(x, y, 87, 0, 6.2832); c.fill();
  // gancho
  c.strokeStyle = "#9aa0aa"; c.lineWidth = 7; c.lineCap = "round";
  c.beginPath(); c.moveTo(x, y + 100); c.lineTo(x, y + 128); c.arc(x - 14, y + 132, 14, 0, Math.PI * .9); c.stroke();
  c.fillStyle = "#3a3e48"; rr(c, x - 40, y + 146, 80, 14, 5); c.fill();                        // la pinza de donde cuelga el hilo
  c.textAlign = "left"; c.textBaseline = "alphabetic"; c.lineCap = "butt";
}

// ------------------------------------------------------------------ el archivero «hilos.db»
function archivero(c: Ctx, x: number, y: number, t: number, abre: number, busca: number, parte: "fondo" | "frente", nombre: string, luz = 0, hay = 1) {
  const W = 270, H = 300, top = y - H / 2;
  if (parte === "fondo") {
    if (luz > .003) {                                                                        // su propia lámpara cuando todo se apaga
      const g = c.createRadialGradient(x, y - 40, 20, x, y, 330);
      g.addColorStop(0, `rgba(255,205,150,${.2 * luz})`); g.addColorStop(1, "rgba(255,205,150,0)");
      c.fillStyle = g; c.fillRect(x - 340, y - 340, 680, 680);
    }
    sombra(c, x - W / 2, top, W, H, 12, .55, 0, 22, 6, 5);
    const g = c.createLinearGradient(x - W / 2, top, x + W / 2, top + H); g.addColorStop(0, "#5a3d28"); g.addColorStop(1, "#2b1c12");
    c.fillStyle = g; rr(c, x - W / 2, top, W, H, 12); c.fill();
    c.fillStyle = "#120c08"; rr(c, x - 118, top + 16, 236, 132, 6); c.fill();               // el hueco del cajón de arriba
    // las carpetas, una por hilo; la que se busca se levanta. `hay`: la del hilo de esta plática ya existe (0 antes de guardarla)
    const otros = ["ana", "memo", "paty"].filter((n) => n !== nombre), tabs = [otros[0], nombre, otros[1]];
    tabs.forEach((n, i) => {
      const propia = n === nombre, a = propia ? hay : 1;
      if (a <= .003) return;
      const on = propia ? busca : 0, tx = x - 82 + i * 82, ty = top + 26 + (1 - abre) * 50 - 16 * on + (propia ? 40 * (1 - hay) : 0);
      c.save(); c.globalAlpha *= a;
      c.fillStyle = on > .1 ? "#f6e7cf" : "#d8cfbd"; rr(c, tx - 38, ty, 76, 46, 6); c.fill();
      c.fillStyle = on > .1 ? COL.ACENTO : COL.TINTA; c.font = fm(21, on > .1); c.textAlign = "center"; c.textBaseline = "middle";
      c.fillText(n, tx, ty + 21);
      c.restore();
    });
    c.textAlign = "left"; c.textBaseline = "alphabetic";
    return;
  }
  const cajon = (yy: number, etiqueta: string, k: number) => {
    c.save(); c.translate(x, yy + 60); c.scale(1 + .04 * k, 1 + .04 * k); c.translate(-x, -(yy + 60));
    sombra(c, x - 125, yy, 250, 120, 8, .35 * k, 0, 14, 4, 3);
    const g = c.createLinearGradient(0, yy, 0, yy + 120); g.addColorStop(0, "#6b4a31"); g.addColorStop(1, "#3e2a1b");
    c.fillStyle = g; rr(c, x - 125, yy, 250, 120, 8); c.fill();
    c.strokeStyle = "rgba(255,220,180,0.14)"; c.lineWidth = 2; rr(c, x - 117, yy + 8, 234, 104, 6); c.stroke();
    c.fillStyle = "#c8b48a"; rr(c, x - 84, yy + 22, 168, 40, 5); c.fill();
    if (etiqueta) { c.fillStyle = "#2a2116"; c.font = fm(26, true); c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(etiqueta, x, yy + 43); }
    c.fillStyle = "#b39462"; rr(c, x - 46, yy + 78, 92, 16, 8); c.fill();
    c.restore();
  };
  cajon(top + 162, "", 0);
  cajon(top + 22 + 92 * abre, "hilos.db", abre);
  c.textAlign = "left"; c.textBaseline = "alphabetic";
}

// ------------------------------------------------------------------ el reloj de pared
function reloj(c: Ctx, x: number, y: number, r: number, minutos: number) {
  sombra(c, x - r, y - r, 2 * r, 2 * r, r, .5, 0, 12, 5, 3);
  c.fillStyle = "#2a2d35"; c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fill();
  c.fillStyle = "#efe9dc"; c.beginPath(); c.arc(x, y, r * .86, 0, 6.2832); c.fill();
  c.strokeStyle = COL.TINTA; c.lineCap = "round";
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * 6.2832; c.lineWidth = i % 3 ? 2 : 4;
    c.beginPath(); c.moveTo(x + Math.sin(a) * r * .74, y - Math.cos(a) * r * .74); c.lineTo(x + Math.sin(a) * r * .82, y - Math.cos(a) * r * .82); c.stroke();
  }
  const mano = (a: number, l: number, w: number, col: string) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(a) * l, y - Math.cos(a) * l); c.stroke(); };
  mano(minutos / 720 * 6.2832, r * .45, 6, COL.TINTA);
  mano(minutos / 60 * 6.2832, r * .68, 4, COL.TINTA);
  mano(minutos * 6.2832, r * .74, 2, COL.ACENTO);                     // segundero: una vuelta por minuto
  c.fillStyle = COL.ACENTO; c.beginPath(); c.arc(x, y, 5, 0, 6.2832); c.fill();
  c.lineCap = "butt";
}

// ------------------------------------------------------------------ dónde está cada cosa
const MAQ: [number, number] = [540, 1262], MAQ_S = .95;
const PLATEN = MAQ[1] - (125 + 72) * MAQ_S;              // borde de arriba del rodillo
const BAS: [number, number] = [890, 440];                 // centro de la carátula
const ARCH: [number, number] = [165, 830];
const RELOJ: [number, number] = [172, 430];
const V0 = 118;                                          // al llegar a la máquina, el hilo asoma desde su cabecera

export function a08(c: Ctx, t: number, g: any) {
  const m = { ...M0, ...(g.m ?? {}) }, X = { ...TXT0, ...(g.txt ?? {}) };
  const BL: Bloque[] = [
    { de: X.quien, hora: X.hora1, txt: X.msg1, t: m.pega1 },
    { de: "Miga pide", hora: "", txt: X.pide, t: m.consulta, miga: true },
    { de: "catalogo", hora: "", txt: X.cat, t: m.consulta + .45, herr: true },
    { de: "disponibilidad", hora: "", txt: X.disp, t: m.consulta + .9, herr: true },
    { de: "Miga", hora: X.hora1, txt: X.resp1, t: m.contesta1, teclea: true, miga: true },
    { de: X.quien, hora: X.hora2, txt: X.msg2, t: m.pega2 },
    { de: "Miga", hora: X.hora2, txt: X.resp2, t: m.contesta2, teclea: true, miga: true },
  ];
  const tok = [num(X.tok1), num(X.tok2)];
  const llega = [m.corre1 + .3, m.saca2 + 1.1];                            // el hilo queda colgado de la báscula
  const pesa = [m.pesa1, m.pesa2], lee = [m.lee1, m.lee2], contesta = [m.contesta1, m.contesta2];
  const resp = [X.resp1, X.resp2];
  const fin = (k: number) => contesta[k] + resp[k].length / CPS;

  // ---- la luz: el programa solo existe mientras atiende un mensaje (al principio, una vez de muestra)
  const tramoOscuro = (a: number, b: number) => smooth(prog(t, a, a + .7)) * (1 - smooth(prog(t, b, b + .6)));
  const oscuro = Math.max(1 - smooth(prog(t, m.prende0, m.prende0 + .6)), tramoOscuro(m.apaga0, m.corre1), tramoOscuro(m.apaga1, m.corre2));

  // ---- el reloj: el tiempo corre mientras el programa no existe
  let h1 = hm(X.hora1), h2 = hm(X.hora2);
  if (!isFinite(h1)) h1 = 602; if (!isFinite(h2)) h2 = h1 + 7;
  const minutos = h1 + (h2 - h1) * ease.inOutCubic(prog(t, m.apaga1 + .5, m.apaga1 + 2.2)) + t / 60;

  // ---- la báscula: cada cambio de carga con su resorte
  let prev = 0; const ev: [number, number][] = [];
  const carga = (ti: number, v: number) => { ev.push([ti, v - prev]); prev = v; };
  carga(pesa[0] + .15, tok[0]); carga(lee[0] + .1, 0);
  carga(llega[1], tok[0]); carga(pesa[1] + .15, tok[1]); carga(lee[1] + .1, 0);
  const val = ev.reduce((s, [ti, d]) => s + d * resorte(t - ti, 1.6, .36), 0);
  const tope = (() => { const v = Math.max(...tok, 100) * 1.15, p = 10 ** Math.floor(Math.log10(v)), q = v / p; return (q <= 2 ? 2 : q <= 4 ? 4 : q <= 5 ? 5 : 10) * p; })();
  let lectura = "—";
  for (let k = 0; k < 2; k++) {
    if (t >= llega[k] && t < lee[k] + .4) lectura = t < pesa[k] + .1 ? "···" : miles(lerp(k ? tok[0] : 0, tok[k], ease.outCubic(prog(t, pesa[k] + .1, pesa[k] + .8))));
  }
  const fantasmas = tok.filter((_, k) => t > lee[k] + .3);
  const estira = 16 * clamp(val / tope);

  // ---- el hilo: dónde está y en qué pose
  const gancho = (t0: number): Pose => ({ x: BAS[0], y: BAS[1] + 158 + estira, s: .4, rot: .06 * Math.exp(-(t - t0) * 1.5) * Math.sin((t - t0) * 6.5), a: 1 });
  const cajonSale: Pose = { x: ARCH[0], y: ARCH[1] - 120, s: .18, rot: 0, a: 1 };
  const altoEn = (ti: number) => mide(c, ti, BL).alto;
  const maqEn = (ti: number): Pose => ({ x: MAQ[0], y: PLATEN - (altoEn(ti) + 24), s: 1, rot: 0, a: 1 });
  // cuánto del hilo ya pasó por el rodillo (V0 = solo asoma la cabecera): así se ve que lo lee de arriba abajo
  const corre = (k: number) => {
    const fin0 = altoEn(t) + 24, io = ease.inOutCubic;
    if (k === 0) return t < contesta[0] - .15 ? lerp(V0, fin0, io(prog(t, lee[0] + 1.05, contesta[0] - .15))) : fin0;
    const a = lerp(V0, fin0, io(prog(t, lee[1] + 1.05, lee[1] + 3.4)));                       // tramo 2: desde el hola
    if (t < m.relee - 1.2) return a;
    if (t < m.relee) return lerp(a, V0, io(prog(t, m.relee - 1.2, m.relee)));                   // cierre: regresa al principio…
    return t < contesta[1] - .15 ? lerp(V0, fin0, io(prog(t, m.relee, contesta[1] - .15))) : fin0;   // …y lo lee todo otra vez
  };
  let p: Pose | null = null;
  for (let k = 0; k < 2; k++) {
    const desde = k === 0 ? llega[0] : m.saca2;
    if (t < desde) break;
    if (k === 0 && t < lee[0]) { const q = gancho(desde); const a = aparece(t, desde, .45); p = { ...q, y: q.y - 60 * (1 - a), a }; }
    else if (k > 0 && t < llega[k]) { const u = prog(t, m.saca2, llega[k]); p = vuela(cajonSale, gancho(llega[k]), u, -220); p.a = smooth(prog(u, 0, .15)); }
    else if (t < lee[k]) p = gancho(llega[k]);
    else if (t < lee[k] + 1.05) p = vuela(gancho(lee[k]), { ...maqEn(lee[k]), y: PLATEN - V0 }, prog(t, lee[k], lee[k] + 1.05), -120);
    else if (k === 1 || t < m.guarda1) p = { x: MAQ[0], y: PLATEN - corre(k), s: 1, rot: 0, a: 1 };
    else if (t < m.guarda1 + 1.1) { const u = prog(t, m.guarda1, m.guarda1 + 1.1); p = vuela(maqEn(m.guarda1), { ...cajonSale, a: 0 }, u, -160); p.a = 1 - smooth(prog(u, .8, 1)); }
    else p = null;
  }
  const enMaquina = !!p && p.s > .99;
  const ventana = (a: number, b: number, d = .4) => smooth(prog(t, a - d, a)) * (1 - smooth(prog(t, b, b + d)));
  const abre = Math.max(ventana(m.archivo0, m.corre1 - .6, .5),
    smooth(prog(t, m.guarda1 - .3, m.guarda1 + .2)) * (1 - smooth(prog(t, m.guarda1 + 1, m.guarda1 + 1.4))),
    smooth(prog(t, m.saca2 - .7, m.saca2 - .2)) * (1 - smooth(prog(t, m.saca2 + .7, m.saca2 + 1.1))));
  const busca = Math.max(smooth(prog(t, m.saca2 - .5, m.saca2 - .2)) * (1 - smooth(prog(t, m.saca2 + .2, m.saca2 + .5))),
    smooth(prog(t, m.guarda1 + .4, m.guarda1 + .7)) * (1 - smooth(prog(t, m.guarda1 + .9, m.guarda1 + 1.1))));
  const hay = smooth(prog(t, m.guarda1 + .5, m.guarda1 + .9));            // la carpeta «ana» existe desde que se guarda

  // ---- cámara
  const CAM: K[] = [
    [0, 0, 1.62, 540, 600], [.12, 2.7, 1.1, 540, 790], [m.tarde, 1.4, 1.34, 540, 690],   // el arranque no se queda quieto
    [m.prende0, 1.1, .96, 540, 860], [m.olvida - .3, .9, 1.22, 540, 1080], [m.apaga0 - .4, 1, 1, 520, 880],
    [m.hilo0 - .4, 1, 1.26, 250, 800],
    [m.corre1, 1.1, .96, 540, 860], [m.pega1 - .6, .8, 1.3, 760, 650], [m.pega1 + .3, Math.max(.6, m.pesa1 - m.pega1 - .3), 1.4, 800, 680],
    [m.lee1 + .2, 1, 1.13, 540, 890],
    [m.guarda1, .9, 1.12, 360, 860], [m.apaga1 + .3, 1.4, .97, 540, 860],
    [m.msg2 - .8, .7, 1, 540, 880], [m.corre2, 1, .97, 540, 860], [m.saca2 - .5, .7, 1.14, 400, 820], [m.saca2 + .4, 1, 1.3, 760, 650],
    [m.lee2 + .2, 1, 1.13, 540, 890], [m.lee2 + 1.3, 2.4, 1.18, 540, 900],
    [m.relee, Math.max(.8, m.contesta2 - m.relee), 1.19, 540, 900],
    [m.contesta2 + .4, 1.2, .97, 640, 780],
    [m.final - .8, .8, 1, 540, 880], [m.final + 1.3, 2.4, 1.3, 540, 1010], [m.final + 3.9, 2.4, 1.08, 560, 900],
  ];
  const { z, cx, cy } = camara(t, CAM);

  c.save();
  c.beginPath(); c.rect(0, 290, 1080, 1172); c.clip();
  mostrador(c, t, 1, 540, 900);
  const mundo = () => c.setTransform(z, 0, 0, z, 540 - cx * z, 876 - cy * z);
  mundo();

  reloj(c, RELOJ[0], RELOJ[1], 74, minutos);
  bascula(c, BAS[0], BAS[1] + estira, t, val, tope, fantasmas, lectura);
  archivero(c, ARCH[0], ARCH[1], t, abre, busca, "fondo", X.hilo, 0, hay);
  if (p && p.a > .003) {
    c.save(); c.beginPath(); c.rect(-600, -600, 2400, 600 + MAQ[1] + 110); c.clip();           // el papel no asoma por debajo de la máquina
    tira(c, p.x, p.y, p.s, p.rot, t, BL, X.hilo, p.a, enMaquina ? 300 : 0);
    c.restore();
  }
  archivero(c, ARCH[0], ARCH[1], t, abre, busca, "frente", X.hilo);
  const golpes: [number, number][] = [0, 1].map((k) => [contesta[k], fin(k)]);
  maquina(c, MAQ[0], MAQ[1], MAQ_S, t, { golpes });

  // ---- sin programa, todo a oscuras: solo quedan el archivo y el reloj
  if (oscuro > .003) {
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = `rgba(5,6,8,${.8 * oscuro})`; c.fillRect(0, 290, 1080, 1172);
    mundo();
    c.save(); c.globalAlpha = oscuro;
    archivero(c, ARCH[0], ARCH[1], t, abre, busca, "fondo", X.hilo, 1, hay);
    archivero(c, ARCH[0], ARCH[1], t, abre, busca, "frente", X.hilo);
    reloj(c, RELOJ[0], RELOJ[1], 74, minutos);
    c.restore();
  }

  // ---- el teléfono: sube cuando llega un mensaje y baja cuando el programa arranca
  const sube = (a: number, b: number) => smooth(prog(t, a - .8, a - .1)) * (1 - smooth(prog(t, b, b + .7)));
  const arriba = Math.max(1 - smooth(prog(t, m.prende0 - .6, m.prende0 + .1)), sube(m.msg2, m.corre2), smooth(prog(t, m.final - .8, m.final - .1)));
  const msgs: Msg[] = [
    { de: "cliente", txt: X.msg1, t: m.msg1, escribe: .6, hora: X.hora1 },
    { de: "negocio", txt: X.resp1, t: fin(0) + .4, escribe: Math.max(.6, fin(0) + .4 - m.puntos), hora: X.hora1 },   // «escribiendo…» desde el arranque
    { de: "cliente", txt: X.msg2, t: m.msg2, hora: X.hora2 }, { de: "negocio", txt: X.resp2, t: m.final + .8, escribe: .8, hora: X.hora2 },
  ];
  // al llegar cada mensaje, el teléfono vibra dos veces
  const bzz = (t0: number) => (t > t0 && t < t0 + .5 ? Math.sin((t - t0) * 70) * .022 * (1 - (t - t0) / .5) : 0);
  const vibra = bzz(m.msg1) + bzz(m.msg1 + .75) + bzz(m.msg2) + bzz(m.msg2 + .75);
  if (arriba > .003) telefono(c, 540 + 5 * vaiven(t, 6.1) + 900 * vibra, lerp(2080, 870, arriba) + 7 * vaiven(t, 7.7, 1), 1, t, msgs,
    { rot: .05 * (1 - arriba) + .006 * vaiven(t, 9.3, 2) + vibra });

  // ---- letreros (no se mueven con la cámara)
  c.setTransform(1, 0, 0, 1, 0, 0);
  bordes(c);
  cartel(c, t, m.olvida, m.programas - .1, "el modelo", "no recuerda nada");
  cartel(c, t, m.programas, m.apaga0 + .2, "cada mensaje:", "un programa nuevo");
  cartel(c, t, m.apaga0 + .3, m.hilo0 - .2, "contesta y", "termina");
  cartel(c, t, m.hilo0, m.archivo0 - .1, "un hilo:", "la plática completa");
  cartel(c, t, m.archivo0, m.corre1 - .1, "guardada en un archivo:", "hilos.db");
  cartel(c, t, m.corre1 + .4, m.consulta - .1, "llamada 1:", "un hilo nuevo");
  cartel(c, t, m.consulta, m.pesa1 - .1, "lo que consulta", "también va al hilo");
  cartel(c, t, m.pesa1, m.guarda1, "llamada 1 ·", `${miles(tok[0])} tokens`);
  cartel(c, t, m.guarda1, m.apaga1 + .1, "el hilo se guarda en el archivo");
  cartel(c, t, m.apaga1 + .2, m.msg2 - .9, "el programa termina;", "el archivo se queda");
  cartel(c, t, m.corre2 + .2, m.saca2 + .5, "otro programa:", "no sabe nada");
  cartel(c, t, m.saca2 + .5, m.lee2, "saca el hilo", `«${X.hilo}»`);
  cartel(c, t, m.lee2, m.dice2 - .1, "lo vuelve a leer,", "desde el hola");
  cartel(c, t, m.dice2, m.relee - 2.6, "llamada 2 ·", `${miles(tok[1])} tokens`);
  cartel(c, t, m.contesta2 + .5, m.final - .7, `llamada 1: ${miles(tok[0])} tokens · llamada 2:`, miles(tok[1]));
  c.restore();
}
