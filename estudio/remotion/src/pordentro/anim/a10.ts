// Clase 10 · Humano en el ciclo: el permiso. Una clienta pide por WhatsApp que le devuelvan su anticipo. El modelo (la
// máquina de escribir) pide la herramienta `reembolsa` (la caja registradora: cuesta dinero y no se deshace). La comanda
// sale hacia la caja y, a medio camino, suena el TIMBRE (el `interrupt`): la comanda se queda congelada donde iba, aparece
// la pregunta para Lucía, la dueña, y el programa termina (se apaga la luz; el reloj corre horas sin gastar nada). Cuando
// cae el sello de Lucía, otro programa prende la luz, la comanda se descongela y sigue EXACTAMENTE desde donde se quedó.
// Al final, las cuatro herramientas: el timbre cae solo sobre las que cuestan dinero o salen hacia afuera.
//
// TRAMOS (entre uno y otro el montaje enseña capturas; todo sale de t y de g.m):
//   A · 0 → después de m.cobra   (mensaje, el modelo, la caja, pide reembolsa, timbre, pregunta, se apaga, Lucía, sigue, cobra)
//   C · m.reglas − .3 → m.fin   (las cuatro herramientas; el teléfono con la respuesta)
// MARCAS (g.m), en segundos absolutos del video:
//   msg llega el mensaje (el teléfono vibra dos veces; la cámara se aleja desde el cuadro 0) · puntos «escribiendo…»
//   prende baja el teléfono y aparece la máquina (el modelo) · caja0 aparece la caja (devolver dinero) · duda ¿y si se equivoca?
//   mesa la comanda vuela a la máquina (1.1 s) · pide teclea X.pide · va la comanda sale hacia la caja
//   timbre la comanda se detiene a medio camino y suena el timbre · pregunta aparece la pregunta · congela la escarcha (+.8 s)
//   apaga se apaga la luz; el reloj avanza de hora1 a hora2 entre +.8 y +3.2 · sello cae el sello de Lucía (baja .55 s antes)
//   enciende se prende la luz (otro proceso) · deshiela se quita la escarcha (.9 s) · sigue la comanda continúa (.8 s)
//   cobra la caja abre y la comanda recibe su sello en +.3 (si Lucía rechaza: la comanda regresa a la máquina en sigue y el
//   sello cae en sigue + 1.1) · vuelve la comanda regresa a la máquina (1 s) · contesta teclea resp
//   reglas aparecen las cuatro herramientas · cuesta / sale / deshace / consulta: late la ficha que nombra la voz
//   timbres / timbre2 caen los timbres · final sube el teléfono; resp en +.8
// TEXTOS (g.txt): quien, hora, hora1, hora2 (el reloj de la espera), msg, pide, pregunta (lo que se le pregunta a Lucía),
//   decision ("aprueba" o "rechaza"), sello (lo que devuelve la herramienta, o el aviso del rechazo), resp.
// SONIDOS, para P.grafico(..., sonidos={...}):
//   burbujas: [m.msg, m.final + .8]   (el arranque: m.msg)
//   maquina:  [[m.pide, m.pide + len(pide)/26], [m.contesta, m.contesta + len(resp)/26]]
//   vuelos:   [m.mesa, m.va, m.sigue, m.vuelve]
//   sellos:   [m.timbre, m.sello, m.cobra + .3, m.timbres, m.timbre2]   (timbre, sello de Lucía, caja, timbres del final)
//   tarjetas: [m.caja0, m.pregunta, m.reglas]    (aparece la caja; aparece la pregunta; aparecen las herramientas)
import { clamp, ease, lerp, prog, smooth } from "../../kit";
import { aparece, bez, bordes, COL, comanda, Ctx, envuelve, escritoHasta, fm, fs, Linea, maquina, mostrador, Msg, pista, rr, sombra, telefono, vaiven } from "./mostrador";

export const DUR0 = 52;
const M0 = {
  msg: -.1, puntos: 2.3, tarde: 3, prende: 5, caja0: 7.4, duda: 9.4, mesa: 5.5, pide: 12.6, va: 14.6, timbre: 17, pregunta: 19,
  congela: 18.2, apaga: 22.4, sello: 27, enciende: 28.6, deshiela: 29.2, sigue: 30.4, cobra: 31.4, vuelve: 33.6, contesta: 34.8,
  reglas: 38.4, cuesta: 39.4, sale: 40.2, deshace: 40.9, consulta: 41.6, timbres: 42.6, timbre2: 43.4, final: 46, fin: 52,
};
// Textos de prueba (la cifra del anticipo es de prueba): el montaje pone los de la corrida grabada.
const TXT0 = {
  quien: "Sofía", hora: "lun 9:14", hora1: "9:15", hora2: "12:40",
  msg: "Soy Sofía. Ya no voy a necesitar el pastel del sábado; quiero que me devuelvan mi anticipo de 575.",
  pide: "pide → reembolsa(\"Sofía\", 575)",
  pregunta: "¿Le devuelvo $575 a Sofía? Ese dinero ya no regresa.",
  decision: "sí",
  sello: "Reembolso hecho: $575 a Sofía.",
  resp: "Hola, Sofía. Quedó listo el reembolso de tus 575 pesos. Esperamos poder atenderte en otra ocasión.",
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
const hm = (s: string) => { const r = /(\d{1,2}):(\d{2})/.exec(s ?? ""); return r ? +r[1] * 60 + +r[2] : NaN; };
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

// ------------------------------------------------------------------ el timbre de mostrador: el `interrupt`
function timbre(c: Ctx, x: number, y: number, t: number, t0: number, alfa = 1, rotulo = true) {
  if (alfa <= .003) return;
  const age = t - t0, vib = age > 0 && age < 1.4 ? Math.exp(-age * 3) : 0;
  c.save(); c.globalAlpha *= alfa;
  // las ondas del «¡ding!»
  if (vib > .01) for (let i = 0; i < 3; i++) {
    const r = 90 + ((age * 260 + i * 70) % 210), a = vib * (1 - (r - 90) / 210);
    c.strokeStyle = `rgba(255,214,170,${.55 * a})`; c.lineWidth = 4;
    c.beginPath(); c.arc(x, y - 40, r, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
  }
  sombra(c, x - 110, y + 6, 220, 44, 22, .5, 0, 12, 5, 3);
  const base = c.createLinearGradient(0, y, 0, y + 50); base.addColorStop(0, "#5a3d28"); base.addColorStop(1, "#24170f");
  c.fillStyle = base; c.beginPath(); c.ellipse(x, y + 26, 110, 26, 0, 0, 6.2832); c.fill(); c.fillRect(x - 110, y, 220, 26);
  c.fillStyle = "#6b4a31"; c.beginPath(); c.ellipse(x, y, 110, 24, 0, 0, 6.2832); c.fill();
  const dx = 4 * vib * Math.sin(age * 70);
  const domo = c.createRadialGradient(x - 30 + dx, y - 70, 6, x + dx, y - 30, 110);
  domo.addColorStop(0, "#ffffff"); domo.addColorStop(.25, "#d9dce2"); domo.addColorStop(.7, "#7a7f89"); domo.addColorStop(1, "#3a3d45");
  c.fillStyle = domo; c.beginPath(); c.ellipse(x + dx, y, 86, 78, 0, Math.PI, 0); c.closePath(); c.fill();
  const baja = age > 0 && age < .25 ? 8 * Math.sin(age / .25 * Math.PI) : 0;
  c.fillStyle = "#a8adb6"; c.fillRect(x - 5 + dx, y - 100 + baja, 10, 26);
  c.fillStyle = "#d9dce2"; c.beginPath(); c.ellipse(x + dx, y - 102 + baja, 18, 8, 0, 0, 6.2832); c.fill();
  if (rotulo) { c.fillStyle = COL.LUZ; c.font = fm(26, true); c.textAlign = "center"; c.textBaseline = "alphabetic"; c.fillText("interrupt", x, y + 92); }
  c.restore();
}

// ------------------------------------------------------------------ la caja registradora: la herramienta `reembolsa`
function caja(c: Ctx, x: number, y: number, t: number, t0: number, monto: string, activa: number, alfa = 1) {
  if (alfa <= .003) return;
  c.save(); c.globalAlpha *= alfa;
  const age = t - t0, abre = age > 0 ? ease.outBack(prog(age, 0, .35)) * (1 - smooth(prog(age, 1.6, 2.1))) : 0;
  sombra(c, x - 150, y - 110, 300, 240, 16, .55, 0, 22, 6, 5);
  // el cajón del dinero, que sale hacia abajo
  c.fillStyle = "#2b2e36"; rr(c, x - 140, y + 92 + 26 * abre, 280, 44, 6); c.fill();
  c.fillStyle = "#b39462"; rr(c, x - 30, y + 108 + 26 * abre, 60, 10, 5); c.fill();
  // cuerpo
  const g = c.createLinearGradient(0, y - 110, 0, y + 100); g.addColorStop(0, "#2f4a40"); g.addColorStop(1, "#14211c");
  c.fillStyle = g; c.beginPath(); c.moveTo(x - 120, y - 110); c.lineTo(x + 120, y - 110); c.lineTo(x + 150, y + 100); c.lineTo(x - 150, y + 100); c.closePath(); c.fill();
  c.strokeStyle = "#b39462"; c.lineWidth = 3; c.stroke();
  // las banderitas del monto que saltan arriba
  const sube = age > 0 ? ease.outBack(prog(age, .05, .4)) : 0;
  c.fillStyle = "#e9e2cf"; rr(c, x - 96, y - 150 - 34 * sube, 192, 62, 8); c.fill();
  c.fillStyle = COL.TINTA; c.font = fm(32, true); c.textAlign = "center"; c.textBaseline = "middle";
  c.fillText(sube > .3 ? monto : "$ 0", x, y - 118 - 34 * sube);
  // teclas
  for (let f = 0; f < 3; f++) for (let i = 0; i < 5; i++) {
    const kx = x - 92 + i * 46 + f * 4, ky = y - 60 + f * 46, on = activa > .5 && (i + f * 2 + Math.floor(t * 9)) % 7 === 0;
    c.fillStyle = "#0b0c0f"; c.beginPath(); c.arc(kx, ky + 3, 17, 0, 6.2832); c.fill();
    c.fillStyle = on ? COL.ACENTO : "#d8cfbd"; c.beginPath(); c.arc(kx, ky + (on ? 3 : 0), 15, 0, 6.2832); c.fill();
  }
  c.fillStyle = activa > .5 ? COL.ACENTO : COL.LUZ; c.font = fm(28, true); c.fillText("reembolsa", x, y + 172);
  c.restore();
}

// ------------------------------------------------------------------ la pregunta para Lucía y su sello
function pregunta(c: Ctx, x: number, y: number, t: number, txt: string, alfa: number, marca: number, aprueba: boolean) {
  if (alfa <= .003) return;
  const w = 380; c.save(); c.globalAlpha *= alfa; c.translate(x, y); c.rotate(-.025); c.scale(.9 + .1 * alfa, .9 + .1 * alfa);
  c.font = fs(31); const ls = envuelve(c, txt, w - 50); const h = 92 + ls.length * 40 + 30;
  sombra(c, -w / 2, -h / 2, w, h, 10, .5, 6, 18, 6, 4);
  c.fillStyle = COL.PAPEL; rr(c, -w / 2, -h / 2, w, h, 10); c.fill();
  c.fillStyle = "#9a4430"; c.font = fm(20, true); c.textAlign = "left"; c.textBaseline = "alphabetic";
  c.fillText("PARA LUCÍA, LA DUEÑA", -w / 2 + 24, -h / 2 + 40);
  c.fillStyle = COL.TINTA; c.font = fs(31);
  ls.forEach((l, j) => c.fillText(l, -w / 2 + 24, -h / 2 + 88 + j * 40));
  if (marca > .003) {
    const k = ease.outCubic(clamp(marca)), col = aprueba ? "#2c6b55" : COL.ACENTO, txtS = aprueba ? "APROBADO" : "RECHAZADO";
    c.save(); c.translate(40, h / 2 - 12); c.rotate(-.12); c.scale(1.4 - .4 * k, 1.4 - .4 * k); c.globalAlpha *= k;
    c.font = fm(34, true); const tw = c.measureText(txtS).width + 40;
    c.strokeStyle = col; c.lineWidth = 5; rr(c, -tw / 2, -32, tw, 64, 8); c.stroke();
    c.fillStyle = col; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(txtS, 0, 2);
    c.restore();
  }
  c.restore();
}
function selloLucia(c: Ctx, x: number, y: number, rot: number) {
  c.save(); c.translate(x, y); c.rotate(rot);
  c.fillStyle = "rgba(0,0,0,0.3)"; c.beginPath(); c.ellipse(10, 14, 110, 26, 0, 0, 6.2832); c.fill();
  c.fillStyle = "#7d2f22"; rr(c, -100, -12, 200, 24, 6); c.fill();                         // la goma
  const g = c.createLinearGradient(-100, 0, 100, 0); g.addColorStop(0, "#5a3d28"); g.addColorStop(.5, "#8a6340"); g.addColorStop(1, "#4a3222");
  c.fillStyle = g; rr(c, -96, -70, 192, 60, 10); c.fill();
  c.fillStyle = "#c8b48a"; rr(c, -70, -58, 140, 34, 5); c.fill();
  c.fillStyle = "#2a2116"; c.font = fm(22, true); c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("LUCÍA", 0, -40);
  c.fillStyle = "#4a3222"; rr(c, -18, -150, 36, 82, 8); c.fill();
  const p = c.createRadialGradient(-12, -182, 4, 0, -170, 46); p.addColorStop(0, "#a5794f"); p.addColorStop(1, "#4a3222");
  c.fillStyle = p; c.beginPath(); c.arc(0, -172, 40, 0, 6.2832); c.fill();
  c.restore();
}

// ------------------------------------------------------------------ la escarcha: la comanda congelada
function escarcha(c: Ctx, cx: number, cy: number, w: number, h: number, rot: number, k: number, t: number) {
  if (k <= .003) return;
  c.save(); c.translate(cx, cy); c.rotate(rot);
  const g = c.createRadialGradient(0, 0, Math.min(w, h) * .2, 0, 0, Math.max(w, h) * .75);
  g.addColorStop(0, `rgba(190,220,255,${.18 * k})`); g.addColorStop(1, `rgba(225,240,255,${.62 * k})`);
  c.fillStyle = g; c.fillRect(-w / 2, -h / 2, w, h);
  // cristales: ramitas que crecen desde los bordes
  c.strokeStyle = `rgba(245,250,255,${.75 * k})`; c.lineWidth = 2; c.lineCap = "round";
  for (let i = 0; i < 22; i++) {
    const lado = i % 4, u = ((i * 37) % 100) / 100, l = (26 + (i * 13) % 40) * k;
    const [x0, y0, ang] = lado === 0 ? [-w / 2 + u * w, -h / 2, 1.57] : lado === 1 ? [w / 2, -h / 2 + u * h, 3.14] : lado === 2 ? [-w / 2 + u * w, h / 2, -1.57] : [-w / 2, -h / 2 + u * h, 0];
    const a = ang + ((i * 29) % 60 - 30) / 60;
    const x1 = x0 + Math.cos(a) * l, y1 = y0 + Math.sin(a) * l;
    c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1);
    c.moveTo(x0 + (x1 - x0) * .5, y0 + (y1 - y0) * .5); c.lineTo(x0 + (x1 - x0) * .5 + Math.cos(a + .7) * l * .35, y0 + (y1 - y0) * .5 + Math.sin(a + .7) * l * .35);
    c.moveTo(x0 + (x1 - x0) * .5, y0 + (y1 - y0) * .5); c.lineTo(x0 + (x1 - x0) * .5 + Math.cos(a - .7) * l * .35, y0 + (y1 - y0) * .5 + Math.sin(a - .7) * l * .35);
    c.stroke();
  }
  // brillo que pasa despacio (no se queda quieto)
  const bx = -w / 2 + ((t * 120) % (w + 200)) - 100;
  const b = c.createLinearGradient(bx - 60, 0, bx + 60, 0); b.addColorStop(0, "rgba(255,255,255,0)"); b.addColorStop(.5, `rgba(255,255,255,${.22 * k})`); b.addColorStop(1, "rgba(255,255,255,0)");
  c.fillStyle = b; c.fillRect(-w / 2, -h / 2, w, h);
  // la etiqueta
  c.fillStyle = `rgba(28,62,110,${.92 * k})`; rr(c, -100, -h / 2 - 22, 200, 46, 8); c.fill();
  c.fillStyle = `rgba(235,244,255,${k})`; c.font = fm(24, true); c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("EN PAUSA", 0, -h / 2 + 1);
  c.restore();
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
  mano(minutos / 720 * 6.2832, r * .45, 6, COL.TINTA); mano(minutos / 60 * 6.2832, r * .68, 4, COL.TINTA);
  c.fillStyle = COL.ACENTO; c.beginPath(); c.arc(x, y, 5, 0, 6.2832); c.fill();
  c.lineCap = "butt";
}

// ------------------------------------------------------------------ una herramienta del cierre: ¿lleva timbre?
function ficha(c: Ctx, x: number, y: number, nombre: string, nota: string, riesgo: boolean, a: number, conTimbre: number, t: number) {
  if (a <= .003) return;
  const W = 440, H = 172;
  c.save(); c.globalAlpha *= a; c.translate(x, y + (1 - a) * 30);
  sombra(c, -W / 2, -H / 2, W, H, 18, .45, 0, 16, 5, 4);
  c.fillStyle = "#1a1c22"; rr(c, -W / 2, -H / 2, W, H, 18); c.fill();
  c.strokeStyle = riesgo ? `rgba(224,98,63,${.3 + .7 * conTimbre})` : "rgba(139,142,151,0.35)"; c.lineWidth = 3; rr(c, -W / 2, -H / 2, W, H, 18); c.stroke();
  c.fillStyle = riesgo && conTimbre > .5 ? COL.ACENTO : COL.LUZ; c.font = fm(30, true); c.textAlign = "left"; c.textBaseline = "alphabetic";
  c.fillText(nombre, -W / 2 + 28, -H / 2 + 62);
  c.fillStyle = riesgo ? "#ffd2b8" : COL.GRIS; c.font = fs(29, true); c.fillText(nota, -W / 2 + 28, -H / 2 + 118);
  c.restore();
  if (riesgo && conTimbre > .003) {                                                      // un timbrecito cae en la esquina
    const k = ease.outBack(clamp(conTimbre)), bx = x + W / 2 - 40, by = y - H / 2 - 4 - (1 - k) * 160;
    c.save(); c.globalAlpha *= a * clamp(conTimbre * 3); c.translate(bx, by); c.scale(.42, .42);
    timbre(c, 0, 0, t, 1e9, 1, false); c.restore();
  }
}

// ------------------------------------------------------------------ dónde está cada cosa
const MAQ: [number, number] = [540, 1262], MAQ_S = .95;
const CW = 440, CH = 640;
const EN_MAQ: Pose = { x: 540, y: 885, s: 1, rot: 0, a: 1 };
const DESDE_TEL: Pose = { x: 540, y: 700, s: .35, rot: -.05, a: 0 };
const PLATEN = MAQ[1] - (125 + 72) * MAQ_S;
const CAJA: [number, number] = [880, 800], EN_CAJA: Pose = { x: 880, y: 705, s: .28, rot: .04, a: .9 };
const PAUSA: Pose = { x: 540, y: 505, s: .55, rot: -.03, a: 1 };              // donde se queda congelada: a medio camino
const TIMBRE: [number, number] = [190, 900], PREG: [number, number] = [215, 560];
const RELOJ: [number, number] = [935, 372];

export function a10(c: Ctx, t: number, g: any) {
  const m = { ...M0, ...(g.m ?? {}) }, X = { ...TXT0, ...(g.txt ?? {}) };
  const aprueba = !/rechaz|^no$/i.test(String(X.decision));
  const larga = (s: string) => s.length / 26;
  const tSello = aprueba ? m.cobra + .3 : m.sigue + 1.1;
  const L: Linea[] = [
    { txt: `${X.quien}: ${X.msg}`, t: 0, tipo: "fija", color: COL.TINTA },
    { txt: X.pide, t: m.pide, color: COL.ACENTO },
    { txt: X.sello, t: tSello, tipo: "sello", color: aprueba ? "#2c6b55" : COL.ACENTO },
    { txt: `Miga: ${X.resp}`, t: m.contesta },
  ];
  const sube = (ti: number) => Math.max(0, escritoHasta(c, ti, L, CW) - 470);
  const enMaq = (ti: number): Pose => ({ ...EN_MAQ, y: EN_MAQ.y - sube(ti) });

  // ---- la comanda: sube hacia la caja, se queda congelada a medio camino y luego sigue DESDE AHÍ
  const A = enMaq(m.va), P = PAUSA, B = EN_CAJA;
  const curva1 = [[A.x, A.y], [A.x, A.y - 150], [P.x, P.y + 150], [P.x, P.y]];
  const curva2 = [[P.x, P.y], [P.x + 150, P.y - 130], [B.x - 30, B.y - 270], [B.x, B.y]];
  const tramo1 = (u: number): Pose => { const [x, y] = bez(curva1, u); return { x, y, s: lerp(A.s, P.s, u), rot: lerp(0, P.rot, u), a: 1 }; };
  const tramo2 = (u: number): Pose => { const [x, y] = bez(curva2, u); return { x, y, s: lerp(P.s, B.s, u), rot: lerp(P.rot, B.rot, u), a: lerp(1, B.a, smooth(prog(u, .8, 1))) }; };
  let p: Pose | null = null, enCaja = false;
  if (t >= m.mesa) {
    if (t < m.mesa + 1.1) p = vuela(DESDE_TEL, EN_MAQ, prog(t, m.mesa, m.mesa + 1.1), -80);
    else if (t < m.va) p = enMaq(t);
    else if (t < m.timbre) p = tramo1(ease.outCubic(prog(t, m.va, m.timbre)));
    else if (t < m.sigue) {
      p = tramo1(1);
      const age = t - m.timbre; p.x += 10 * Math.exp(-age * 7) * Math.sin(age * 45); p.rot += .03 * Math.exp(-age * 6) * Math.sin(age * 38);
    } else if (aprueba) {
      const k = ease.inOutCubic(prog(t, m.sigue, m.sigue + .9));
      if (t < m.vuelve) { p = tramo2(k); enCaja = k > .8; }                        // entra por la ranura de la caja
      else if (t < m.vuelve + 1) { const u = prog(t, m.vuelve, m.vuelve + 1); p = vuela(tramo2(1), enMaq(m.vuelve + 1), u, -160); p.a = lerp(B.a, 1, smooth(prog(u, 0, .2))); enCaja = u < .2; }
      else p = enMaq(t);
    } else {
      if (t < m.sigue + 1) p = vuela(tramo1(1), enMaq(m.sigue + 1), prog(t, m.sigue, m.sigue + 1), -80);
      else p = enMaq(t);
    }
    p.a *= 1 - smooth(prog(t, m.reglas - .4, m.reglas + .2));
  }
  const altoPapel = Math.max(CH, escritoHasta(c, t, L, CW) + 70);
  const enMaquina = !!p && !enCaja && p.y - CH * p.s / 2 + altoPapel * p.s > PLATEN - 4 && Math.abs(p.x - MAQ[0]) < 330;
  const hielo = smooth(prog(t, m.congela, m.congela + .8)) * (1 - smooth(prog(t, m.deshiela, m.deshiela + .9)));

  // ---- la luz y el reloj de la espera
  const oscuro = smooth(prog(t, m.apaga, m.apaga + .7)) * (1 - smooth(prog(t, m.enciende, m.enciende + .6)));
  let h1 = hm(X.hora1), h2 = hm(X.hora2);
  if (!isFinite(h1)) h1 = 555; if (!isFinite(h2)) h2 = h1 + 200;
  const minutos = h1 + (h2 - h1) * ease.inOutCubic(prog(t, m.apaga + .8, m.apaga + 3.2)) + t / 60;

  // ---- cámara
  const CAM: K[] = [
    [0, 0, 1.62, 540, 600], [.12, 2.7, 1.1, 540, 790], [m.tarde, 1.4, 1.3, 540, 700],     // el arranque no se queda quieto
    [m.prende, 1.1, 1.05, 540, 960], [m.caja0 - .2, 1.2, 1.12, 700, 900], [m.duda, 1.6, 1.02, 600, 960],
    [m.pide - .4, 1.1, 1.12, 540, 960], [m.va - .2, 1, .98, 560, 800], [m.timbre - .2, .9, 1.02, 420, 760],
    [m.pregunta - .2, 1, 1.12, 360, 650],
    [m.apaga + .3, 1.2, .97, 560, 760], [m.sello - 1, .8, 1.18, 330, 600],
    [m.enciende + .2, 1, .98, 580, 720], [m.sigue + .3, .9, 1.1, 740, 720],
    [(aprueba ? m.vuelve : m.sigue) + .5, 1, 1.13, 540, 880],
    [m.reglas - .3, 1, 1.08, 540, 770], [m.cuesta - .3, 1, 1.1, 525, 930], [m.sale - .3, .9, 1.1, 555, 920],     // a 1.1 caben las cuatro fichas a lo ancho
    [m.consulta - .3, 1, 1.1, 540, 700], [m.timbres - .5, 1, 1.08, 540, 860],
    [m.final - .8, .8, 1, 540, 880], [m.final + 1.3, 2.4, 1.3, 540, 1010], [m.final + 3.9, 2.4, 1.08, 560, 900],
  ];
  const { z, cx, cy } = camara(t, CAM);

  c.save();
  c.beginPath(); c.rect(0, 290, 1080, 1172); c.clip();
  mostrador(c, t, 1, 540, 900);
  const mundo = () => c.setTransform(z, 0, 0, z, 540 - cx * z, 876 - cy * z);
  mundo();

  const escena = 1 - smooth(prog(t, m.reglas - .5, m.reglas + .1));                         // en el cierre se recoge todo
  const yaSirvio = 1 - smooth(prog(t, (aprueba ? m.vuelve : m.sigue) + .2, (aprueba ? m.vuelve : m.sigue) + .8));   // la caja y el timbre se retiran
  const dibujaComanda = () => {
    if (!p || p.a <= .003) return;
    const escrito = escritoHasta(c, t, L, CW), h = Math.max(CH, escrito + 70);
    comanda(c, p.x - CW * p.s / 2, p.y - CH * p.s / 2, p.rot, p.s, t, L, { w: CW, h, alfa: p.a, titulo: "COMANDA", num: "Nº 0423" });
    if (hielo > .003) escarcha(c, p.x, p.y - CH * p.s / 2 + h * p.s / 2, CW * p.s, h * p.s, p.rot, hielo * p.a, t);
  };
  // la vía hacia la caja: el primer tramo se recorre; el segundo se queda gris (y quieto) mientras dura la pausa
  const via1 = smooth(prog(t, m.va - .3, m.va)) * (1 - smooth(prog(t, m.timbre + .6, m.timbre + 1.2)));
  if (via1 > .003) pista(c, [[540, PLATEN - 40], [540, 900], [540, 820], [540, P.y + 150]], t, via1 * .9);
  const via2 = smooth(prog(t, m.timbre - .1, m.timbre + .3)) * (1 - smooth(prog(t, (aprueba ? m.cobra : m.sigue) + .4, (aprueba ? m.cobra : m.sigue) + .9)));
  if (via2 > .003 && aprueba) {
    const parado = t < m.sigue;
    pista(c, [[P.x + 120, P.y - 60], [P.x + 200, P.y - 150], [B.x - 30, B.y - 270], [B.x, B.y - 90]], parado ? m.timbre : t, via2 * .9, parado ? "rgba(139,142,151,0.8)" : COL.ACENTO);
  }
  if (enCaja) dibujaComanda();                                                              // entra por la ranura: detrás de la caja
  caja(c, CAJA[0], CAJA[1], t, aprueba ? m.cobra : 1e9, (/\$\s?\d[\d,]*/.exec(X.sello + " " + X.pide + " " + X.msg) ?? ["$"])[0], aprueba ? smooth(prog(t, m.sigue + .5, m.sigue + .8)) * (1 - smooth(prog(t, m.vuelve, m.vuelve + .3))) : 0, aparece(t, m.caja0, .5) * escena * yaSirvio);
  if (enMaquina) dibujaComanda();                                                           // en la máquina: delante de la caja
  maquina(c, MAQ[0], MAQ[1], MAQ_S, t, { golpes: [[m.pide, m.pide + larga(X.pide)], [m.contesta, m.contesta + larga(X.resp)]], alfa: aparece(t, m.prende, .6) * escena });

  // ---- sin programa, a oscuras: quedan la comanda congelada, la pregunta, el timbre y el reloj
  if (oscuro > .003) {
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = `rgba(5,6,8,${.8 * oscuro})`; c.fillRect(0, 290, 1080, 1172);
    mundo();
    if (p) { const fr = c.createRadialGradient(p.x, p.y, 30, p.x, p.y, 420); fr.addColorStop(0, `rgba(150,190,240,${.16 * oscuro})`); fr.addColorStop(1, "rgba(150,190,240,0)"); c.fillStyle = fr; c.fillRect(p.x - 420, p.y - 420, 840, 840); }
  }
  if (!enMaquina && !enCaja) dibujaComanda();
  timbre(c, TIMBRE[0], TIMBRE[1], t, m.timbre, aparece(t, m.timbre - .6, .5) * escena * yaSirvio);
  const aP = aparece(t, m.pregunta, .35) * (1 - smooth(prog(t, (aprueba ? m.cobra : m.sigue) + .3, (aprueba ? m.cobra : m.sigue) + .8)));
  pregunta(c, PREG[0], PREG[1], t, X.pregunta, aP, prog(t, m.sello, m.sello + .2), aprueba);
  // el sello de Lucía baja, golpea y se va
  if (t > m.sello - .6 && t < m.sello + .9) {
    const baja = ease.inCubic(prog(t, m.sello - .55, m.sello)), va = ease.inOutCubic(prog(t, m.sello + .25, m.sello + .85));
    const y = lerp(PREG[1] - 700, PREG[1] + 70, baja) - 760 * va, aplasta = t > m.sello && t < m.sello + .2 ? 1 : 0;
    selloLucia(c, PREG[0] + 40 + 30 * va, y + 6 * aplasta, -.12 + .2 * va);
  }
  const aReloj = aparece(t, m.apaga - .8, .6) * (1 - smooth(prog(t, m.cobra + .8, m.cobra + 1.4)));   // solo mientras espera
  if (aReloj > .003) { c.save(); c.globalAlpha *= aReloj; reloj(c, RELOJ[0], RELOJ[1], 62, minutos); c.restore(); }

  // ---- el cierre: las cuatro herramientas; el timbre solo cae donde cuesta o sale
  const aR = aparece(t, m.reglas, .5) * (1 - smooth(prog(t, m.final - .9, m.final - .4)));
  if (aR > .003) {
    const F: [number, number, string, string, boolean, number][] = [
      [290, 640, "catalogo", "solo lee", false, 0], [790, 640, "disponibilidad", "solo lee", false, 0],
      [290, 940, "reembolsa", "cuesta y no se deshace", true, m.timbres], [790, 940, "avisa_al_cliente", "sale hacia afuera", true, m.timbre2],
    ];
    // cada ficha late cuando la voz dice su criterio («cuesta dinero», «sale hacia afuera», «no se deshace», «consultar… no»)
    const late = (t0: number) => (t > t0 && t < t0 + .7 ? Math.sin((t - t0) / .7 * Math.PI) : 0);
    const pulsos = [late(m.consulta), late(m.consulta + .35), late(m.cuesta) + late(m.deshace), late(m.sale)];
    F.forEach(([x, y, n, nota, r, tt], i) => {
      const k = .07 * pulsos[i];
      c.save(); c.translate(x, y); c.scale(1 + k, 1 + k); c.rotate((i % 2 ? 1 : -1) * .3 * k); c.translate(-x, -y);
      ficha(c, x, y, n, nota, r, aR * aparece(t, m.reglas + i * .15, .4), r ? prog(t, tt, tt + .45) : 0, t);
      c.restore();
    });
  }

  // ---- el teléfono
  const arriba = Math.max(1 - smooth(prog(t, m.prende - .6, m.prende + .1)), smooth(prog(t, m.final - .8, m.final - .1)));
  const msgs: Msg[] = [
    { de: "cliente", txt: X.msg, t: m.msg, escribe: .6, hora: X.hora },
    { de: "negocio", txt: X.resp, t: m.final + .8, escribe: Math.max(.8, m.final + .8 - m.puntos), hora: X.hora2 },   // «escribiendo…» desde el arranque
  ];
  const bzz = (t0: number) => (t > t0 && t < t0 + .5 ? Math.sin((t - t0) * 70) * .022 * (1 - (t - t0) / .5) : 0);
  const vibra = bzz(Math.max(0, m.msg)) + bzz(Math.max(0, m.msg) + .75);                    // vibra dos veces al llegar el mensaje
  if (arriba > .003) telefono(c, 540 + 5 * vaiven(t, 6.1) + 900 * vibra, lerp(2080, 870, arriba) + 7 * vaiven(t, 7.7, 1), 1, t, msgs,
    { rot: .05 * (1 - arriba) + .006 * vaiven(t, 9.3, 2) + vibra });

  // ---- letreros
  c.setTransform(1, 0, 0, 1, 0, 0);
  bordes(c);
  cartel(c, t, m.caja0 + .2, m.duda, "devolver dinero", "no se deshace");
  cartel(c, t, m.duda, m.pide, "¿y si se equivoca de", "clienta o de monto?");
  cartel(c, t, m.pide + .3, m.timbre - .1, "pide algo que", "cuesta dinero");
  cartel(c, t, m.timbre, m.congela, "en la herramienta, un timbre:", "interrupt");
  cartel(c, t, m.congela, m.apaga, "se detiene, guarda todo y", "pregunta");
  cartel(c, t, m.apaga + .2, m.sello - .2, "el programa termina:", "puede esperar horas");
  cartel(c, t, m.sello + .3, m.enciende + .2, "Lucía contesta");
  cartel(c, t, m.enciende + .2, (aprueba ? m.cobra : m.sigue + 1.1) + 1.2, "otro programa sigue", "donde se quedó");
  cartel(c, t, m.reglas + .3, m.timbres - .2, "¿dónde va", "un timbre así?");
  cartel(c, t, m.timbres - .2, m.final - .6, "el timbre, solo donde", "cuesta o sale");
  c.restore();
}
