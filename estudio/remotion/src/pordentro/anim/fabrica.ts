// Los objetos de la fábrica de software (pieza f02): con qué se dibuja el recorrido de una petición.
// Siguen al mostrador del «Curso de agentes» (`mostrador.ts`): un objeto tangible por idea, papel y metal, sin `filter`.
//   · la máquina de escribir (de `mostrador.ts`): un AGENTE. Es el mismo modelo que lee papel y escribe papel, con su
//     hoja de instrucciones al lado;
//   · la banda: la línea por la que viaja la petición de estación en estación;
//   · la puerta: un SCRIPT. No tiene teclas ni escribe nada: corre las pruebas y abre o no abre;
//   · la cámara: el verificador abre el sitio en un navegador de verdad y le toma foto a cada meta;
//   · la foto: una captura REAL (la imagen viene de `public/`, no se dibuja), con su pie;
//   · el plano: la fábrica entera vista desde arriba, con lo que rodea a la línea.
import { clamp, ease, lerp, prog, smooth } from "../../kit";
import { COL, Ctx, envuelve, fa, fm, fs, rr, sombra } from "./mostrador";

export const VERDE_TINTA = "#2c6b55", VERDE_LUZ = "#7fb79f", LATON = "#c8b48a", ROJO_LUZ = "#ff8a66";

// ------------------------------------------------------------------ fotos reales
/** Pinta la imagen llenando la caja (recorta lo que sobre). `arriba` = qué parte vertical se conserva (0 = el principio). */
export function encaja(c: Ctx, im: HTMLImageElement | undefined, x: number, y: number, w: number, h: number, arriba = 0, centro = .5, src?: number[]) {
  if (!im) { c.fillStyle = "#30333b"; c.fillRect(x, y, w, h); return; }
  if (src) {                                                            // un recorte de la imagen (px de la imagen), llenando la caja
    const [qx, qy, qw, qh] = src, e = Math.max(w / qw, h / qh), sw = w / e, sh = h / e;
    c.drawImage(im, qx + (qw - sw) / 2, qy + (qh - sh) * arriba, sw, sh, x, y, w, h); return;
  }
  const s = Math.max(w / im.width, h / im.height), sw = w / s, sh = h / s;
  c.drawImage(im, (im.width - sw) * centro, (im.height - sh) * arriba, sw, sh, x, y, w, h);
}

/** Una foto de las que toma el verificador: la captura real dentro de un marco de papel, con su pie en mono.
 *  (cx, cy) = centro; tamaño de reposo `w`×`h` de la IMAGEN (el marco se suma). `marca`: "ok" | "mal" | undefined. */
export function foto(c: Ctx, im: HTMLImageElement | undefined, cx: number, cy: number, rot: number, s: number,
                     o: { w?: number; h?: number; pie?: string; marca?: "ok" | "mal"; alfa?: number; arriba?: number; kmarca?: number; src?: number[] } = {}) {
  const alfa = o.alfa ?? 1; if (alfa <= .003) return;
  const w = o.w ?? 300, h = o.h ?? 188, b = 14, pieH = o.pie === undefined ? b : 50;
  const W = w + 2 * b, H = h + b + pieH;
  c.save(); c.globalAlpha *= alfa; c.translate(cx, cy); c.rotate(rot); c.scale(s, s); c.translate(-W / 2, -H / 2);
  sombra(c, 0, 0, W, H, 6, .5, 5, 16, 6, 4);
  c.fillStyle = "#F4F0E7"; rr(c, 0, 0, W, H, 5); c.fill();
  const pg = c.createLinearGradient(0, 0, 0, H); pg.addColorStop(0, "rgba(255,255,255,0.25)"); pg.addColorStop(1, "rgba(120,100,60,0.10)");
  c.fillStyle = pg; rr(c, 0, 0, W, H, 5); c.fill();
  c.save(); c.beginPath(); c.rect(b, b, w, h); c.clip(); encaja(c, im, b, b, w, h, o.arriba ?? 0, .5, o.src); c.restore();
  c.strokeStyle = "rgba(20,22,28,0.35)"; c.lineWidth = 1.5; c.strokeRect(b, b, w, h);
  if (o.pie !== undefined) {
    c.fillStyle = COL.TINTA; c.font = fm(21); c.textAlign = "left"; c.textBaseline = "middle";
    c.fillText(o.pie, b + 2, b + h + pieH / 2 + 1, w - (o.marca ? 44 : 4));
    if (o.marca) {
      const k = o.kmarca ?? 1, ok = o.marca === "ok";
      c.save(); c.translate(W - b - 18, b + h + pieH / 2); c.scale(1.6 - .6 * k, 1.6 - .6 * k); c.globalAlpha *= k;
      c.strokeStyle = ok ? VERDE_TINTA : COL.ACENTO; c.lineWidth = 5; c.lineCap = "round"; c.lineJoin = "round"; c.beginPath();
      if (ok) { c.moveTo(-13, 1); c.lineTo(-4, 10); c.lineTo(14, -11); } else { c.moveTo(-11, -11); c.lineTo(11, 11); c.moveTo(11, -11); c.lineTo(-11, 11); }
      c.stroke(); c.restore();
    }
  }
  c.restore();
}

/** La ventana de un navegador con la página real adentro (lo que el verificador está mirando). */
export function navegador(c: Ctx, im: HTMLImageElement | undefined, x: number, y: number, w: number, h: number, o: { url?: string; alfa?: number; arriba?: number; src?: number[]; im2?: HTMLImageElement; k2?: number } = {}) {
  const alfa = o.alfa ?? 1; if (alfa <= .003) return;
  c.save(); c.globalAlpha *= alfa;
  sombra(c, x, y, w, h, 14, .5, 0, 18, 6, 5);
  c.fillStyle = "#22252d"; rr(c, x, y, w, h, 14); c.fill();
  c.fillStyle = "#30343e"; rr(c, x, y, w, 40, 14); c.fill(); c.fillRect(x, y + 20, w, 20);
  for (let i = 0; i < 3; i++) { c.fillStyle = ["#e0623f", "#c8b48a", "#7fb79f"][i]; c.beginPath(); c.arc(x + 22 + i * 20, y + 20, 6, 0, 6.2832); c.fill(); }
  c.fillStyle = "#1a1c22"; rr(c, x + 86, y + 8, w - 104, 24, 12); c.fill();
  c.fillStyle = "#9aa0aa"; c.font = fm(17); c.textAlign = "left"; c.textBaseline = "middle"; c.fillText(o.url ?? "localhost:3000", x + 98, y + 21, w - 128);
  c.save(); c.beginPath(); c.rect(x + 4, y + 40, w - 8, h - 44); c.clip(); encaja(c, im, x + 4, y + 40, w - 8, h - 44, o.arriba ?? 0, .5, o.src);
  if (o.im2 && (o.k2 ?? 0) > .003) { c.globalAlpha *= clamp(o.k2 ?? 0); encaja(c, o.im2, x + 4, y + 40, w - 8, h - 44, o.arriba ?? 0, .5, o.src); }
  c.restore();
  c.restore();
}

// ------------------------------------------------------------------ la banda
/** Un tramo de banda, vista desde arriba: corre hacia la derecha a `v` px/s. */
export function banda(c: Ctx, x0: number, x1: number, y: number, alto: number, t: number, v = 60) {
  const w = x1 - x0;
  sombra(c, x0, y, w, alto, 30, .55, 0, 26, 7, 7);
  const g = c.createLinearGradient(0, y, 0, y + alto); g.addColorStop(0, "#22242b"); g.addColorStop(.5, "#191b20"); g.addColorStop(1, "#131418");
  c.fillStyle = g; rr(c, x0, y, w, alto, 30); c.fill();
  c.save(); rr(c, x0, y, w, alto, 30); c.clip();
  // listones de la banda: avanzan
  const paso = 76, off = ((t * v) % paso + paso) % paso;
  c.lineWidth = 3;
  for (let x = x0 - paso + off; x < x1 + paso; x += paso) {
    c.strokeStyle = "rgba(255,255,255,0.045)"; c.beginPath(); c.moveTo(x, y + 26); c.lineTo(x, y + alto - 26); c.stroke();
    c.strokeStyle = "rgba(0,0,0,0.35)"; c.beginPath(); c.moveTo(x + 3, y + 26); c.lineTo(x + 3, y + alto - 26); c.stroke();
  }
  // rieles con tornillos
  for (const yy of [y, y + alto - 22]) {
    const rg = c.createLinearGradient(0, yy, 0, yy + 22); rg.addColorStop(0, "#3d414b"); rg.addColorStop(1, "#23252c");
    c.fillStyle = rg; c.fillRect(x0, yy, w, 22);
    c.fillStyle = "rgba(255,255,255,0.10)"; c.fillRect(x0, yy, w, 2);
    for (let x = Math.ceil(x0 / 152) * 152; x < x1; x += 152) { c.fillStyle = "#15161a"; c.beginPath(); c.arc(x, yy + 11, 4.5, 0, 6.2832); c.fill(); }
  }
  c.restore();
}

/** El letrero colgante de una estación: su nombre y, debajo, quién trabaja ahí. `on` 0..1 = es la estación en turno. */
export function letreroEst(c: Ctx, cx: number, y: number, nombre: string, quien: string, on = 0, alfa = 1) {
  if (alfa <= .003) return;
  c.save(); c.globalAlpha *= alfa;
  const W = 420, H = 92;
  c.strokeStyle = "rgba(200,180,138,0.5)"; c.lineWidth = 3;
  for (const dx of [-150, 150]) { c.beginPath(); c.moveTo(cx + dx, y - 260); c.lineTo(cx + dx, y + 6); c.stroke(); }
  sombra(c, cx - W / 2, y, W, H, 14, .45, 0, 14, 5, 5);
  c.fillStyle = "#191b21"; rr(c, cx - W / 2, y, W, H, 14); c.fill();
  c.strokeStyle = on > .5 ? COL.ACENTO : "rgba(200,180,138,0.6)"; c.lineWidth = 3; rr(c, cx - W / 2, y, W, H, 14); c.stroke();
  c.fillStyle = on > .5 ? COL.ACENTO : COL.LUZ; c.font = fm(40, true); c.textAlign = "center"; c.textBaseline = "middle";
  c.fillText(nombre, cx, y + H / 2 + 2, W - 40);
  if (quien) { c.fillStyle = "#b9bcc5"; c.font = fs(34, true); c.fillText(quien, cx, y + H + 38); }
  c.restore();
}

/** La hoja de instrucciones de un agente (su archivo `.md`), recargada junto a su máquina. */
export function instrucciones(c: Ctx, cx: number, cy: number, rot: number, s: number, archivo: string, alfa = 1) {
  if (alfa <= .003) return;
  c.save(); c.globalAlpha *= alfa; c.translate(cx, cy); c.rotate(rot); c.scale(s, s);
  const W = 170, H = 210;
  sombra(c, -W / 2, -H / 2, W, H, 4, .4, 4, 12, 5, 3);
  c.fillStyle = COL.PAPEL; rr(c, -W / 2, -H / 2, W, H, 4); c.fill();
  c.fillStyle = COL.TINTA; c.font = fm(20, true); c.textAlign = "left"; c.textBaseline = "middle"; c.fillText(archivo, -W / 2 + 14, -H / 2 + 26, W - 24);
  c.strokeStyle = "rgba(28,30,36,0.28)"; c.lineWidth = 4; c.lineCap = "round";
  for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-W / 2 + 14, -H / 2 + 58 + i * 24); c.lineTo(-W / 2 + 14 + (W - 28) * [1, .8, .92, .6, .88, .7][i], -H / 2 + 58 + i * 24); c.stroke(); }
  c.restore();
}

// ------------------------------------------------------------------ la puerta: un script
/** La puerta de la línea, vista desde arriba: una caja de control con focos (uno por prueba) y una barrera que cruza
 *  la banda. `n` focos, `encendidos` (puede ser fraccionario: van prendiendo), `estado` -1 rojo · 0 corriendo · 1 verde,
 *  `abre` 0..1 gira la barrera. (cx, y) = centro de la caja de control; la barrera baja `largo` px sobre la banda. */
export function puerta(c: Ctx, cx: number, y: number, largo: number, t: number, o: { n?: number; encendidos?: number; estado?: number; abre?: number; alfa?: number; rotulo?: string } = {}) {
  const alfa = o.alfa ?? 1; if (alfa <= .003) return;
  const n = o.n ?? 12, enc = o.encendidos ?? 0, est = o.estado ?? 0, abre = o.abre ?? 0;
  c.save(); c.globalAlpha *= alfa;
  // la barrera (debajo de la caja): franjas claras y oscuras, gira sobre su bisagra
  c.save(); c.translate(cx, y + 60); c.rotate(-1.35 * ease.inOutCubic(abre));
  sombra(c, -13, 0, 26, largo, 13, .45, 8, 8, 4, 4);
  c.save(); rr(c, -13, 0, 26, largo, 13); c.clip();
  for (let i = 0; i * 44 < largo + 44; i++) { c.fillStyle = i % 2 ? "#1c1e24" : COL.PAPEL2; c.beginPath(); c.moveTo(-13, i * 44); c.lineTo(13, i * 44 - 22); c.lineTo(13, i * 44 + 22); c.lineTo(-13, i * 44 + 44); c.closePath(); c.fill(); }
  c.restore();
  c.restore();
  // la caja de control
  const W = 440, H = 150;
  sombra(c, cx - W / 2, y - H / 2, W, H, 22, .55, 0, 20, 7, 6);
  const g = c.createLinearGradient(0, y - H / 2, 0, y + H / 2); g.addColorStop(0, "#40444e"); g.addColorStop(.2, "#2b2e36"); g.addColorStop(1, "#17181d");
  c.fillStyle = g; rr(c, cx - W / 2, y - H / 2, W, H, 22); c.fill();
  c.strokeStyle = "rgba(255,255,255,0.12)"; c.lineWidth = 2; rr(c, cx - W / 2 + 2, y - H / 2 + 2, W - 4, H - 4, 20); c.stroke();
  c.fillStyle = LATON; rr(c, cx - 150, y - H / 2 + 16, 300, 38, 8); c.fill();
  c.fillStyle = "#3a3020"; c.font = fm(21, true); c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(o.rotulo ?? "checks.sh", cx, y - H / 2 + 36);
  // focos de las pruebas
  for (let i = 0; i < n; i++) {
    const x = cx - (n - 1) * 15 + i * 30, yy = y + 12, k = clamp(enc - i);
    c.fillStyle = "#0b0c0f"; c.beginPath(); c.arc(x, yy, 10, 0, 6.2832); c.fill();
    const col = est < 0 && i === Math.floor(enc) ? "224,98,63" : "127,183,159";
    if (k > 0 || (est < 0 && i === Math.floor(enc))) {
      const kk = est < 0 && i === Math.floor(enc) ? 1 : k;
      const lg = c.createRadialGradient(x, yy, 1, x, yy, 22); lg.addColorStop(0, `rgba(${col},${.55 * kk})`); lg.addColorStop(1, `rgba(${col},0)`);
      c.fillStyle = lg; c.beginPath(); c.arc(x, yy, 22, 0, 6.2832); c.fill();
      c.fillStyle = `rgba(${col},${kk})`; c.beginPath(); c.arc(x, yy, 7.5, 0, 6.2832); c.fill();
    }
  }
  // el foco grande: el veredicto
  const pulso = est === 0 ? .35 + .25 * Math.sin(t * 9) : 1;
  const colV = est > 0 ? "127,183,159" : est < 0 ? "224,98,63" : "200,180,138";
  const lx = cx, ly = y + 50;
  const vg = c.createRadialGradient(lx, ly, 2, lx, ly, 60); vg.addColorStop(0, `rgba(${colV},${.5 * pulso})`); vg.addColorStop(1, `rgba(${colV},0)`);
  c.fillStyle = vg; c.fillRect(lx - 150, ly - 40, 300, 80);
  c.fillStyle = `rgba(${colV},${.5 + .5 * pulso})`; rr(c, lx - 120, ly - 9, 240, 18, 9); c.fill();
  c.restore();
}

// ------------------------------------------------------------------ la cámara del verificador
/** Una cámara sobre su tripié, vista de frente. `destello` 0..1 = el flash en este instante. */
export function camara(c: Ctx, cx: number, cy: number, s: number, t: number, destello = 0, alfa = 1) {
  if (alfa <= .003) return;
  c.save(); c.globalAlpha *= alfa; c.translate(cx, cy); c.scale(s, s);
  // tripié
  c.strokeStyle = "#3a3d46"; c.lineWidth = 12; c.lineCap = "round";
  for (const [dx, dy] of [[-96, 250], [96, 250], [0, 268]]) { c.beginPath(); c.moveTo(0, 70); c.lineTo(dx, dy); c.stroke(); }
  c.strokeStyle = "rgba(255,255,255,0.10)"; c.lineWidth = 3;
  for (const [dx, dy] of [[-96, 250], [96, 250]]) { c.beginPath(); c.moveTo(-3, 70); c.lineTo(dx - 3, dy); c.stroke(); }
  // cuerpo
  const W = 250, H = 160;
  sombra(c, -W / 2, -H / 2, W, H, 24, .5, 0, 18, 6, 5);
  const g = c.createLinearGradient(0, -H / 2, 0, H / 2); g.addColorStop(0, "#474b56"); g.addColorStop(.2, "#2b2e36"); g.addColorStop(1, "#17181d");
  c.fillStyle = g; rr(c, -W / 2, -H / 2, W, H, 24); c.fill();
  c.strokeStyle = "rgba(255,255,255,0.13)"; c.lineWidth = 2; rr(c, -W / 2 + 2, -H / 2 + 2, W - 4, H - 4, 22); c.stroke();
  c.fillStyle = "#6b4a34"; c.fillRect(-W / 2 + 2, -18, W - 4, 58);                               // la franja de piel
  c.fillStyle = "rgba(0,0,0,0.25)"; for (let i = 0; i < 20; i++) c.fillRect(-W / 2 + 6 + i * 12.4, -18, 2, 58);
  // lente
  const lg = c.createRadialGradient(-10, -12, 4, 0, 0, 62); lg.addColorStop(0, "#5f6672"); lg.addColorStop(.55, "#22252c"); lg.addColorStop(1, "#0d0e11");
  c.fillStyle = lg; c.beginPath(); c.arc(0, 8, 62, 0, 6.2832); c.fill();
  c.strokeStyle = "#8f95a0"; c.lineWidth = 5; c.beginPath(); c.arc(0, 8, 62, 0, 6.2832); c.stroke();
  const vg = c.createRadialGradient(-14, -8, 2, 0, 8, 40); vg.addColorStop(0, "#9fc4e6"); vg.addColorStop(.35, "#2b4a70"); vg.addColorStop(1, "#0b1320");
  c.fillStyle = vg; c.beginPath(); c.arc(0, 8, 40, 0, 6.2832); c.fill();
  c.fillStyle = "rgba(255,255,255,0.55)"; c.beginPath(); c.ellipse(-16, -8, 10, 6, -.6, 0, 6.2832); c.fill();
  // el flash
  c.fillStyle = "#2b2e36"; rr(c, 44, -H / 2 - 44, 74, 50, 8); c.fill();
  c.fillStyle = destello > .02 ? "#fffbe9" : "#d9d3c3"; rr(c, 51, -H / 2 - 37, 60, 36, 5); c.fill();
  c.fillStyle = COL.ACENTO; c.beginPath(); c.arc(-W / 2 + 34, -H / 2 + 30, 9, 0, 6.2832); c.fill();   // el botón
  if (destello > .02) {
    const fg = c.createRadialGradient(81, -H / 2 - 19, 6, 81, -H / 2 - 19, 520);
    fg.addColorStop(0, `rgba(255,250,225,${.95 * destello})`); fg.addColorStop(.25, `rgba(255,240,200,${.4 * destello})`); fg.addColorStop(1, "rgba(255,240,200,0)");
    c.fillStyle = fg; c.fillRect(-460, -620, 1080, 1100);
  }
  c.restore();
}
/** Intensidad del destello en t para una lista de disparos (sube en 40 ms, cae en 0.3 s). */
export const destelloEn = (t: number, disparos: number[]) => disparos.reduce((m, d) => Math.max(m, t < d ? 0 : t < d + .04 ? (t - d) / .04 : Math.max(0, 1 - (t - d - .04) / .3)), 0);

// ------------------------------------------------------------------ el sello grande
/** Un sello de goma que cae sobre lo que haya: texto en mayúsculas con doble marco. `k` 0..1 = qué tan asentado. */
export function sello(c: Ctx, cx: number, cy: number, rot: number, txt: string, color: string, k: number, px = 54, alfa = 1) {
  if (k <= .003 || alfa <= .003) return;
  c.save(); c.globalAlpha *= alfa * Math.min(1, k * 1.6); c.translate(cx, cy); c.rotate(rot); const e = 1.9 - .9 * ease.outCubic(k); c.scale(e, e);
  c.font = fm(px, true); const tw = c.measureText(txt).width + px * 1.1, th = px * 1.75;
  c.strokeStyle = color; c.lineWidth = px * .11; rr(c, -tw / 2, -th / 2, tw, th, px * .2); c.stroke();
  c.lineWidth = px * .04; rr(c, -tw / 2 + px * .17, -th / 2 + px * .17, tw - px * .34, th - px * .34, px * .1); c.stroke();
  c.fillStyle = color; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(txt, 0, px * .05);
  c.restore();
}

// ------------------------------------------------------------------ texto suelto sobre el piso
export function texto(c: Ctx, txt: string, x: number, y: number, fuente: string, color: string, alfa = 1, align: CanvasTextAlign = "center") {
  if (alfa <= .003) return;
  c.save(); c.globalAlpha *= alfa; c.font = fuente; c.fillStyle = color; c.textAlign = align; c.textBaseline = "middle"; c.fillText(txt, x, y); c.restore();
}

// ------------------------------------------------------------------ el plano: la fábrica entera, en tinta sobre papel
export type Cuarto = {
  id: string; x: number; y: number; w: number; h: number; titulo: string; sub?: string; sub2?: string;
  quien?: "agente" | "script" | "persona" | "archivo"; n?: number;      // quién trabaja ahí (y cuántos agentes)
  t: number;                                                            // cuándo se entinta
  usado?: boolean;                                                      // false = en este producto no se usó (va punteado)
  fuerte?: boolean;                                                     // la línea central
};
export type Flecha = { a: [number, number]; b: [number, number]; t: number; punteada?: boolean };

/** El icono de quién trabaja en un cuarto: una maquinita (agente), un engrane (script) o una persona. */
function icono(c: Ctx, x: number, y: number, quien: string, color: string) {
  c.save(); c.translate(x, y); c.strokeStyle = color; c.fillStyle = color; c.lineWidth = 2.4; c.lineJoin = "round"; c.lineCap = "round";
  if (quien === "agente") {                                             // máquina de escribir, de frente
    rr(c, -13, -3, 26, 14, 3); c.stroke(); c.beginPath(); c.moveTo(-9, -3); c.lineTo(-9, -12); c.lineTo(9, -12); c.lineTo(9, -3); c.stroke();
    for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(-7.5 + i * 5, 4, 1.4, 0, 6.2832); c.fill(); }
  } else if (quien === "script") {                                      // engrane
    c.beginPath(); c.arc(0, 0, 6, 0, 6.2832); c.stroke();
    for (let i = 0; i < 8; i++) { const a = i * .7854; c.beginPath(); c.moveTo(8.5 * Math.cos(a), 8.5 * Math.sin(a)); c.lineTo(12.5 * Math.cos(a), 12.5 * Math.sin(a)); c.stroke(); }
  } else if (quien === "persona") {
    c.beginPath(); c.arc(0, -7, 5.5, 0, 6.2832); c.stroke(); c.beginPath(); c.moveTo(-11, 12); c.quadraticCurveTo(0, -6, 11, 12); c.stroke();
  } else {                                                              // archivo: una hoja
    c.beginPath(); c.moveTo(-8, -12); c.lineTo(4, -12); c.lineTo(9, -7); c.lineTo(9, 12); c.lineTo(-8, 12); c.closePath(); c.stroke();
    c.beginPath(); c.moveTo(-4, -2); c.lineTo(5, -2); c.moveTo(-4, 4); c.lineTo(5, 4); c.stroke();
  }
  c.restore();
}

/** La hoja del plano con sus cuartos. Cada cuarto se entinta en su `t` (el marco se traza y el texto aparece);
 *  `luz` = id del cuarto que la voz está nombrando (se subraya en naranja). (x, y) = esquina de la hoja; `w`×`h`. */
export function plano(c: Ctx, x: number, y: number, w: number, h: number, t: number, cuartos: Cuarto[], flechas: Flecha[],
                      o: { alfa?: number; luz?: string; luces?: string[]; titulo?: string; pie?: string; nota?: string } = {}) {
  const alfa = o.alfa ?? 1; if (alfa <= .003) return;
  const TINTA = COL.TINTA_AZUL;
  c.save(); c.globalAlpha *= alfa; c.translate(x, y);
  sombra(c, 0, 0, w, h, 8, .55, 8, 26, 7, 6);
  c.fillStyle = COL.PAPEL; rr(c, 0, 0, w, h, 6); c.fill();
  const pg = c.createLinearGradient(0, 0, w, h); pg.addColorStop(0, "rgba(255,255,255,0.20)"); pg.addColorStop(1, "rgba(120,100,60,0.13)");
  c.fillStyle = pg; rr(c, 0, 0, w, h, 6); c.fill();
  c.save(); rr(c, 0, 0, w, h, 6); c.clip();
  c.strokeStyle = "rgba(44,62,99,0.07)"; c.lineWidth = 1;                // la cuadrícula
  for (let gx = 20; gx < w; gx += 28) { c.beginPath(); c.moveTo(gx, 0); c.lineTo(gx, h); c.stroke(); }
  for (let gy = 20; gy < h; gy += 28) { c.beginPath(); c.moveTo(0, gy); c.lineTo(w, gy); c.stroke(); }
  c.restore();
  if (o.titulo) {
    c.fillStyle = TINTA; c.font = fm(26, true); c.textAlign = "left"; c.textBaseline = "middle"; c.fillText(o.titulo, 30, 44);
    if (o.pie) { c.font = fm(19); c.textAlign = "right"; c.fillStyle = "rgba(44,62,99,0.75)"; c.fillText(o.pie, w - 30, 44); }
    c.strokeStyle = TINTA; c.lineWidth = 2.5; c.beginPath(); c.moveTo(30, 70); c.lineTo(w - 30, 70); c.stroke();
  }
  // flechas (debajo de los cuartos)
  for (const f of flechas) {
    const k = ease.inOutCubic(prog(t, f.t, f.t + .45)); if (k <= .003) continue;
    const [ax, ay] = f.a, [bx, by] = f.b, ex = lerp(ax, bx, k), ey = lerp(ay, by, k);
    c.strokeStyle = TINTA; c.lineWidth = 2.6; c.lineCap = "round"; c.setLineDash(f.punteada ? [3, 9] : []);
    c.beginPath(); c.moveTo(ax, ay); c.lineTo(ex, ey); c.stroke(); c.setLineDash([]);
    if (k > .9) { const an = Math.atan2(by - ay, bx - ax); c.fillStyle = TINTA; c.beginPath(); c.moveTo(bx, by); c.lineTo(bx - 13 * Math.cos(an - .42), by - 13 * Math.sin(an - .42)); c.lineTo(bx - 13 * Math.cos(an + .42), by - 13 * Math.sin(an + .42)); c.closePath(); c.fill(); }
  }
  for (const q of cuartos) {
    const k = prog(t, q.t, q.t + .5); if (k <= .003) continue;
    const usado = q.usado !== false, luz = o.luz === q.id || (o.luces ?? []).includes(q.id);
    const per = 2 * (q.w + q.h);
    c.save();
    if (q.fuerte) { c.fillStyle = `rgba(44,62,99,${.09 * smooth(k)})`; rr(c, q.x, q.y, q.w, q.h, 10); c.fill(); }
    if (luz) { c.fillStyle = "rgba(224,98,63,0.13)"; rr(c, q.x, q.y, q.w, q.h, 10); c.fill(); }
    c.strokeStyle = luz ? COL.ACENTO : usado ? TINTA : "rgba(44,62,99,0.6)"; c.lineWidth = q.fuerte || luz ? 3.4 : 2.4;
    if (usado) { c.setLineDash([per, per]); c.lineDashOffset = per * (1 - ease.inOutCubic(k)); } else { c.setLineDash([7, 7]); c.globalAlpha *= smooth(k); }
    rr(c, q.x, q.y, q.w, q.h, 10); c.stroke(); c.setLineDash([]);
    c.restore();
    const a = smooth(prog(t, q.t + .18, q.t + .55)); if (a <= .003) continue;
    c.save(); c.globalAlpha *= a * (usado ? 1 : .78);
    const col = luz ? "#b8451f" : TINTA;
    c.fillStyle = col; c.font = fm(q.fuerte ? 25 : 23, true); c.textAlign = "left"; c.textBaseline = "middle";
    c.fillText(q.titulo, q.x + 14, q.y + 26, q.w - (q.quien ? (q.n && q.n > 1 ? 86 : 62) : 24));   // un título largo no pisa el «×2»
    if (q.quien) {
      icono(c, q.x + q.w - 26, q.y + 26, q.quien, col);
      if (q.n && q.n > 1) { c.font = fm(17, true); c.textAlign = "right"; c.fillText("×" + q.n, q.x + q.w - 44, q.y + 27); c.textAlign = "left"; }
    }
    c.fillStyle = "rgba(28,30,36,0.82)"; c.font = fa(19);
    if (q.sub) c.fillText(q.sub, q.x + 14, q.y + 56, q.w - 24);
    if (q.sub2) c.fillText(q.sub2, q.x + 14, q.y + 80, q.w - 24);
    if (!usado) { c.fillStyle = "#b8451f"; c.font = fs(22, true); c.textAlign = "left"; c.fillText("aquí no se usó", q.x + 14, q.y + 82); }
    c.restore();
  }
  if (o.nota) { c.fillStyle = "rgba(44,62,99,0.8)"; c.font = fm(18); c.textAlign = "left"; c.textBaseline = "middle"; c.fillText(o.nota, 30, h - 26, w - 60); }
  c.restore();
}
/** La leyenda del plano: qué significa cada icono. */
export function leyenda(c: Ctx, x: number, y: number, alfa = 1) {
  if (alfa <= .003) return;
  c.save(); c.globalAlpha *= alfa;
  const col = COL.TINTA_AZUL; let px = x;
  for (const [q, txt] of [["agente", "agente"], ["script", "script"], ["persona", "persona"]] as const) {
    icono(c, px + 14, y, q, col); c.fillStyle = col; c.font = fm(18); c.textAlign = "left"; c.textBaseline = "middle"; c.fillText(txt, px + 34, y + 1); px += 46 + c.measureText(txt).width + 22;
  }
  c.restore();
}

// ------------------------------------------------------------------ la petición: la hoja que recorre la línea
export type Sello = { txt: string; t: number; color?: string };
/** La hoja de una petición. (cx, cy) = centro; 420×480 en reposo. El texto es el de la petición real; los sellos se
 *  van acumulando conforme pasa por cada estación (cada uno cae en su `t`). */
export function hoja(c: Ctx, cx: number, cy: number, rot: number, s: number, t: number, o: { num?: string; texto: string; sellos?: Sello[]; alfa?: number; titulo?: string }) {
  const alfa = o.alfa ?? 1; if (alfa <= .003) return;
  const W = 420, H = 480;
  c.save(); c.globalAlpha *= alfa; c.translate(cx, cy); c.rotate(rot); c.scale(s, s); c.translate(-W / 2, -H / 2);
  sombra(c, 0, 0, W, H, 6, .5, 6, 22, 6, 4);
  c.fillStyle = COL.PAPEL; c.beginPath(); c.moveTo(0, 14);
  for (let i = 0; i <= 20; i++) c.lineTo(i * W / 20, i % 2 ? 4 : 14);
  c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.fill();
  const pg = c.createLinearGradient(0, 0, 0, H); pg.addColorStop(0, "rgba(255,255,255,0.18)"); pg.addColorStop(1, "rgba(120,100,60,0.12)");
  c.fillStyle = pg; c.fill();
  c.fillStyle = COL.TINTA; c.font = fm(24, true); c.textBaseline = "alphabetic"; c.textAlign = "left"; c.fillText(o.titulo ?? "PETICIÓN", 26, 58);
  c.textAlign = "right"; c.fillStyle = COL.ACENTO; c.fillText(o.num ?? "Nº 012", W - 24, 58);
  c.strokeStyle = "rgba(28,30,36,0.5)"; c.lineWidth = 2; c.beginPath(); c.moveTo(24, 74); c.lineTo(W - 24, 74); c.stroke();
  c.textAlign = "left"; c.fillStyle = COL.TINTA_AZUL; c.font = fs(38, true);
  let y = 122; for (const ln of envuelve(c, o.texto, W - 52)) { c.fillText(ln, 26, y); y += 44; }
  // los sellos, en dos columnas
  const ss = (o.sellos ?? []).filter((q) => t >= q.t);
  ss.forEach((q, i) => {
    const k = ease.outCubic(prog(t, q.t, q.t + .18)), col = i % 2, fila = Math.floor(i / 2);
    c.save(); c.translate(26 + 92 + col * 190, y + 16 + fila * 64); c.rotate(col ? .035 : -.04); c.scale(1.5 - .5 * k, 1.5 - .5 * k); c.globalAlpha *= k;
    c.font = fm(21, true); const tw = 180;
    c.strokeStyle = q.color ?? COL.ACENTO; c.lineWidth = 3.5; rr(c, -tw / 2, -24, tw, 48, 8); c.stroke();
    c.fillStyle = q.color ?? COL.ACENTO; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(q.txt, 0, 2, tw - 14);
    c.restore();
  });
  c.restore();
}

/** Una tarjeta de papel con renglones de texto (la pregunta que sube al dueño, su respuesta). (cx, cy) = centro. */
export function tarjeta(c: Ctx, cx: number, cy: number, w: number, rot: number, s: number, lineas: { txt: string; f: string; color: string }[], o: { alfa?: number; fondo?: string; cabeza?: string } = {}) {
  const alfa = o.alfa ?? 1; if (alfa <= .003) return;
  c.save(); c.globalAlpha *= alfa; c.translate(cx, cy); c.rotate(rot); c.scale(s, s);
  const filas: { txt: string; f: string; color: string }[] = [];
  for (const l of lineas) { c.font = l.f; for (const ln of envuelve(c, l.txt, w - 48)) filas.push({ txt: ln, f: l.f, color: l.color }); }
  const paso = 40, h = (o.cabeza ? 52 : 26) + filas.length * paso + 20;
  sombra(c, -w / 2, -h / 2, w, h, 10, .5, 6, 18, 6, 4);
  c.fillStyle = o.fondo ?? COL.PAPEL; rr(c, -w / 2, -h / 2, w, h, 10); c.fill();
  let y = -h / 2 + 26;
  if (o.cabeza) { c.fillStyle = COL.ACENTO; c.font = fm(20, true); c.textAlign = "left"; c.textBaseline = "middle"; c.fillText(o.cabeza, -w / 2 + 24, y + 4); y += 30; }
  c.textAlign = "left"; c.textBaseline = "middle";
  for (const l of filas) { c.font = l.f; c.fillStyle = l.color; c.fillText(l.txt, -w / 2 + 24, y + paso / 2); y += paso; }
  c.restore();
}

/** El puntero del ratón y la onda de un clic (k 0..1 = la onda se abre y se apaga). */
export function cursor(c: Ctx, x: number, y: number, s = 1, alfa = 1) {
  if (alfa <= .003) return;
  c.save(); c.globalAlpha *= alfa; c.translate(x, y); c.scale(s, s);
  c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 34); c.lineTo(9, 26); c.lineTo(15, 40); c.lineTo(21, 37); c.lineTo(15, 24); c.lineTo(26, 24); c.closePath();
  c.fillStyle = "#101216"; c.fill(); c.strokeStyle = "#ffffff"; c.lineWidth = 2.5; c.lineJoin = "round"; c.stroke();
  c.restore();
}
export function onda(c: Ctx, x: number, y: number, k: number, color = "224,98,63", r = 46) {
  if (k <= 0 || k >= 1) return;
  c.save(); c.strokeStyle = `rgba(${color},${1 - k})`; c.lineWidth = 5 * (1 - k) + 1.5; c.beginPath(); c.arc(x, y, 8 + r * ease.outCubic(k), 0, 6.2832); c.stroke();
  c.fillStyle = `rgba(${color},${.35 * (1 - k)})`; c.beginPath(); c.arc(x, y, 8 + r * .5 * ease.outCubic(k), 0, 6.2832); c.fill(); c.restore();
}
/** Un marco punteado con su nombre: «el cuarto aparte» donde se construye. */
export function cuarto(c: Ctx, x: number, y: number, w: number, h: number, nombre: string, t: number, alfa = 1) {
  if (alfa <= .003) return;
  c.save(); c.globalAlpha *= alfa; c.strokeStyle = "rgba(200,180,138,0.75)"; c.lineWidth = 3; c.setLineDash([14, 12]); c.lineDashOffset = -t * 18;
  rr(c, x, y, w, h, 22); c.stroke(); c.setLineDash([]);
  c.font = fm(22, true); const tw = c.measureText(nombre).width + 28;
  c.fillStyle = "#14151a"; c.fillRect(x + 30, y - 16, tw, 32); c.fillStyle = LATON; c.textAlign = "left"; c.textBaseline = "middle"; c.fillText(nombre, x + 44, y + 1);
  c.restore();
}
