// El mostrador de la Pastelería Migajón: los objetos con los que el «Curso de agentes» (segunda versión) anima cada
// mecanismo. Un objeto tangible por idea, no cajas con flechas (el estándar del capítulo 3):
//   · el teléfono con el chat de WhatsApp: el problema de cada video llega ahí y la respuesta sale ahí;
//   · la máquina de escribir: el MODELO. Solo lee papel y escribe papel; no hace nada más;
//   · la comanda: el papel que da vueltas (el ciclo del agente). Lo que pide el modelo se escribe en ella y lo que
//     devuelve una herramienta se le pone como sello;
//   · las estaciones (agenda, catálogo…): las HERRAMIENTAS, que hace funcionar el programa, no el modelo.
// Todo es función pura del tiempo, en canvas, sin `filter` (el raster por software de WSL2 los rompe): las sombras son
// capas translúcidas desplazadas y los brillos, degradados.
import { clamp, ease, lerp, prog, smooth } from "../../kit";

export type Ctx = CanvasRenderingContext2D;
export const COL = {
  FONDO: "#0a0b0e", LUZ: "#EDEAE3", GRIS: "#8b8e97", ACENTO: "#E0623F", PAPEL: "#ECE6D8", PAPEL2: "#D8CFBD", TINTA: "#1c1e24",
  RAYA: "#c9d3d9", TINTA_AZUL: "#2c3e63", VERDE: "#1f4a40", VERDE2: "#2a5e52", BURBUJA: "#262a33", PANTALLA: "#0f1115", METAL: "#2a2d35",
};

// ------------------------------------------------------------------ fuentes (las pone la capa al cargar)
export const F = { serif: "serif", mono: "monospace", sans: "sans-serif" };
export const fs = (px: number, it = false) => `${it ? "italic " : ""}${px}px "${F.serif}"`;
export const fm = (px: number, negrita = false) => `${negrita ? "700 " : ""}${px}px "${F.mono}"`;
export const fa = (px: number, peso = 400) => `${peso} ${px}px "${F.sans}"`;

// ------------------------------------------------------------------ utilidades
export function rr(c: Ctx, x: number, y: number, w: number, h: number, r: number) {
  const q = Math.min(r, w / 2, h / 2);
  c.beginPath(); c.moveTo(x + q, y); c.arcTo(x + w, y, x + w, y + h, q); c.arcTo(x + w, y + h, x, y + h, q);
  c.arcTo(x, y + h, x, y, q); c.arcTo(x, y, x + w, y, q); c.closePath();
}
/** Sombra suave sin blur: capas translúcidas cada vez más grandes. */
export function sombra(c: Ctx, x: number, y: number, w: number, h: number, r: number, alfa = .5, dx = 0, dy = 18, capas = 7, abre = 5) {
  for (let i = capas; i >= 1; i--) {
    c.fillStyle = `rgba(0,0,0,${alfa / capas * 1.25})`;
    rr(c, x + dx - i * abre, y + dy - i * abre * .6, w + 2 * i * abre, h + 2 * i * abre * .9, r + i * abre); c.fill();
  }
}
export function envuelve(c: Ctx, txt: string, ancho: number): string[] {
  const out: string[] = [];
  for (const parrafo of txt.split("\n")) {
    let ln = "";
    for (const p of parrafo.split(" ")) {
      const prueba = ln ? ln + " " + p : p;
      if (c.measureText(prueba).width > ancho && ln) { out.push(ln); ln = p; } else ln = prueba;
    }
    out.push(ln);
  }
  return out;
}
/** Cuántos caracteres van escritos de una línea que se teclea desde t0 a `cps` caracteres por segundo. */
export const tecleados = (t: number, t0: number, n: number, cps = 26) => clamp(Math.floor((t - t0) * cps), 0, n);
export const aparece = (t: number, t0: number, d = .25) => smooth(prog(t, t0, t0 + d));
export const vaiven = (t: number, p: number, f = 0) => Math.sin(t / p * 6.2832 + f);
/** Punto de una curva cúbica de Bézier. */
export function bez(p: number[][], u: number): [number, number] {
  const v = 1 - u, a = v * v * v, b = 3 * v * v * u, d = 3 * v * u * u, e = u * u * u;
  return [a * p[0][0] + b * p[1][0] + d * p[2][0] + e * p[3][0], a * p[0][1] + b * p[1][1] + d * p[2][1] + e * p[3][1]];
}

// ------------------------------------------------------------------ el mostrador: la superficie donde pasa todo
/** Un mostrador oscuro con un charco de luz cálida que se mueve despacio (nunca queda quieto). */
export function mostrador(c: Ctx, t: number, alfa = 1, luzX = 540, luzY = 900) {
  if (alfa <= .003) return;
  c.save(); c.globalAlpha = alfa;
  c.fillStyle = "#0c0d10"; c.fillRect(0, 0, 1080, 1920);
  const g = c.createRadialGradient(luzX + 40 * vaiven(t, 17), luzY + 30 * vaiven(t, 13, 1), 40, luzX, luzY, 900);
  g.addColorStop(0, "rgba(255,214,170,0.13)"); g.addColorStop(.45, "rgba(255,190,140,0.05)"); g.addColorStop(1, "rgba(0,0,0,0)");
  c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
  // vetas de la madera, apenas visibles
  c.strokeStyle = "rgba(255,230,200,0.025)"; c.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const y = 300 + i * 46 + 6 * Math.sin(i * 1.7);
    c.beginPath(); c.moveTo(0, y);
    for (let x = 0; x <= 1080; x += 60) c.lineTo(x, y + 5 * Math.sin(x / 140 + i));
    c.stroke();
  }
  c.restore();
}

// ------------------------------------------------------------------ el teléfono con el chat
export type Msg = { de: "cliente" | "negocio"; txt: string; t: number; escribe?: number; hora?: string };
/** El teléfono de la pastelería. `cx, cy` centro; `s` escala (1 = 600×1120). Los mensajes entran en su tiempo y la
 *  conversación se recorre sola cuando ya no cabe. `escribe` = segundos de «escribiendo…» antes de un mensaje. */
export function telefono(c: Ctx, cx: number, cy: number, s: number, t: number, msgs: Msg[], o: { nombre?: string; alfa?: number; rot?: number } = {}) {
  const alfa = o.alfa ?? 1; if (alfa <= .003) return;
  const W = 600, H = 1120;
  c.save(); c.globalAlpha = alfa; c.translate(cx, cy); c.rotate(o.rot ?? 0); c.scale(s, s); c.translate(-W / 2, -H / 2);
  sombra(c, 0, 0, W, H, 78, .55, 0, 34, 8, 7);
  // cuerpo: aluminio oscuro con un filo de luz
  const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, "#3a3e48"); g.addColorStop(.5, "#1b1d23"); g.addColorStop(1, "#2c2f38");
  c.fillStyle = g; rr(c, 0, 0, W, H, 78); c.fill();
  c.strokeStyle = "rgba(255,255,255,0.14)"; c.lineWidth = 2; rr(c, 2, 2, W - 4, H - 4, 76); c.stroke();
  // pantalla
  const sx = 22, sy = 22, sw = W - 44, sh = H - 44;
  c.fillStyle = COL.PANTALLA; rr(c, sx, sy, sw, sh, 60); c.fill();
  c.save(); rr(c, sx, sy, sw, sh, 60); c.clip();
  // encabezado del chat
  const hh = 150;
  c.fillStyle = "#171a20"; c.fillRect(sx, sy, sw, hh);
  c.fillStyle = "#000"; rr(c, W / 2 - 70, sy + 14, 140, 34, 17); c.fill();                       // la isla de la cámara
  c.fillStyle = COL.ACENTO; c.beginPath(); c.arc(sx + 66, sy + 100, 30, 0, 6.2832); c.fill();
  c.fillStyle = COL.LUZ; c.font = fs(38); c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("M", sx + 66, sy + 102);
  c.textAlign = "left"; c.fillStyle = COL.LUZ; c.font = fa(27, 600); c.fillText(o.nombre ?? "Pastelería Migajón", sx + 112, sy + 90);
  c.fillStyle = "#7fb79f"; c.font = fa(21); c.fillText("en línea", sx + 112, sy + 120);
  // mensajes: viven DEBAJO del encabezado (con muchos, se recorren hacia arriba y no deben pisarlo)
  c.save(); c.beginPath(); c.rect(sx, sy + hh, sw, sh - hh); c.clip();
  const visibles = msgs.filter((m) => t >= m.t - (m.escribe ?? 0));
  c.font = fa(27);
  const caja = (m: Msg) => { const ls = envuelve(c, m.txt, 360); const w = Math.max(...ls.map((l) => c.measureText(l).width)) + 44; return { ls, w: Math.min(410, w), h: ls.length * 36 + 54 }; };
  const altos = visibles.map((m) => (t < m.t ? 70 : caja(m).h) + 16);
  const total = altos.reduce((a, b) => a + b, 0), util = sh - hh - 40;
  let y = sy + hh + 24 - Math.max(0, total - util);
  visibles.forEach((m, i) => {
    const cl = m.de === "cliente";
    if (t < m.t) {                                                                                 // escribiendo…
      const bx = cl ? sx + 24 : sx + sw - 24 - 110;
      c.fillStyle = cl ? COL.BURBUJA : COL.VERDE; rr(c, bx, y, 110, 60, 24); c.fill();
      for (let k = 0; k < 3; k++) {
        const a = .35 + .65 * Math.max(0, Math.sin((t * 5.5 - k * .7)));
        c.fillStyle = `rgba(237,234,227,${a})`; c.beginPath(); c.arc(bx + 32 + k * 23, y + 30, 6, 0, 6.2832); c.fill();
      }
    } else {
      const { ls, w, h } = caja(m), k = aparece(t, m.t, .28);
      const bx = cl ? sx + 24 : sx + sw - 24 - w;
      c.save(); c.globalAlpha *= k; c.translate(bx + (cl ? 0 : w), y + h); c.scale(.92 + .08 * k, .92 + .08 * k); c.translate(-(bx + (cl ? 0 : w)), -(y + h));
      c.fillStyle = cl ? COL.BURBUJA : COL.VERDE; rr(c, bx, y, w, h, 26); c.fill();
      c.fillStyle = COL.LUZ; c.font = fa(27); c.textBaseline = "alphabetic";
      ls.forEach((l, j) => c.fillText(l, bx + 22, y + 44 + j * 36));
      c.fillStyle = "rgba(237,234,227,0.45)"; c.font = fa(18); c.textAlign = "right"; c.fillText(m.hora ?? "", bx + w - 18, y + h - 14); c.textAlign = "left";
      c.restore();
    }
    y += altos[i];
  });
  c.restore();
  c.restore();
  // reflejo diagonal sobre el vidrio
  const rf = c.createLinearGradient(0, 0, W, H * .6); rf.addColorStop(0, "rgba(255,255,255,0.05)"); rf.addColorStop(.35, "rgba(255,255,255,0)");
  c.fillStyle = rf; rr(c, sx, sy, sw, sh, 60); c.fill();
  c.restore();
}

// ------------------------------------------------------------------ la máquina de escribir: el modelo
/** El modelo. `golpes`: instantes en que teclea (las teclas bajan y el carro avanza). `cx, cy`: centro del cuerpo. */
export function maquina(c: Ctx, cx: number, cy: number, s: number, t: number, o: { golpes?: [number, number][]; alfa?: number; rotulo?: string } = {}) {
  const alfa = o.alfa ?? 1; if (alfa <= .003) return;
  c.save(); c.globalAlpha = alfa; c.translate(cx, cy); c.scale(s, s);
  const W = 560, H = 250;
  // escribiendo ahora: ¿cuánto avanza el carro?
  let activo = 0;
  for (const [a, b] of o.golpes ?? []) if (t > a && t < b) activo = 1;
  const carro = (o.golpes ?? []).reduce((acc, [a, b]) => acc + clamp((t - a) / Math.max(.01, b - a)), 0);
  const corre = -60 + 120 * (carro % 1);
  sombra(c, -W / 2, -H / 2 + 10, W, H, 40, .6, 0, 30, 8, 7);
  // rodillo (platen) arriba, con el carro que corre
  c.save(); c.translate(corre * activo, 0);
  const rg = c.createLinearGradient(0, -H / 2 - 70, 0, -H / 2 - 20); rg.addColorStop(0, "#15161a"); rg.addColorStop(.5, "#3b3e46"); rg.addColorStop(1, "#111216");
  c.fillStyle = rg; rr(c, -W / 2 - 30, -H / 2 - 72, W + 60, 54, 27); c.fill();
  c.fillStyle = "#9aa0aa"; for (const x of [-W / 2 - 46, W / 2 + 18]) { rr(c, x, -H / 2 - 62, 28, 34, 8); c.fill(); }
  c.restore();
  // cuerpo de metal
  const g = c.createLinearGradient(0, -H / 2, 0, H / 2); g.addColorStop(0, "#40444e"); g.addColorStop(.18, "#2b2e36"); g.addColorStop(1, "#17181d");
  c.fillStyle = g; rr(c, -W / 2, -H / 2, W, H, 40); c.fill();
  c.strokeStyle = "rgba(255,255,255,0.12)"; c.lineWidth = 2; rr(c, -W / 2 + 2, -H / 2 + 2, W - 4, H - 4, 38); c.stroke();
  // placa con el nombre
  c.fillStyle = "#c8b48a"; rr(c, -110, -H / 2 + 22, 220, 40, 8); c.fill();
  c.fillStyle = "#3a3020"; c.font = fm(22, true); c.textAlign = "center"; c.textBaseline = "middle";
  c.fillText(o.rotulo ?? "MODELO", 0, -H / 2 + 43);
  // teclas: cuatro filas; la que «golpea» baja
  const fila = [10, 10, 9, 7];
  let k = 0;
  const golpe = activo ? Math.floor(t * 13) : -1;
  fila.forEach((n, f) => {
    for (let i = 0; i < n; i++, k++) {
      const x = (i - (n - 1) / 2) * 50 + f * 6, y = -H / 2 + 100 + f * 38;
      const baja = golpe >= 0 && (k * 7 + golpe * 3) % 37 === 0 ? 5 : 0;
      c.fillStyle = "#0b0c0f"; c.beginPath(); c.arc(x, y + 4, 19, 0, 6.2832); c.fill();
      const kg = c.createRadialGradient(x - 5, y - 6 + baja, 2, x, y + baja, 19); kg.addColorStop(0, "#f1ece0"); kg.addColorStop(1, "#b9b1a0");
      c.fillStyle = kg; c.beginPath(); c.arc(x, y + baja, 17, 0, 6.2832); c.fill();
    }
  });
  c.fillStyle = "#b9b1a0"; rr(c, -150, H / 2 - 44, 300, 22, 11); c.fill();                     // barra espaciadora
  c.restore();
}

// ------------------------------------------------------------------ la comanda: el papel que da vueltas
export type Linea = { txt: string; t: number; tipo?: "escribe" | "sello" | "fija"; color?: string; cps?: number };  // cps: letras por segundo (26)
/** Una comanda de pastelería. (x, y) = esquina superior izquierda; `w`×`h` en px de reposo. Las líneas «escribe» se
 *  teclean letra por letra; las «sello» caen como un sello de goma con su golpe. Devuelve dónde quedó la última línea. */
export function comanda(c: Ctx, x: number, y: number, rot: number, s: number, t: number, lineas: Linea[], o: { num?: string; w?: number; h?: number; alfa?: number; titulo?: string } = {}) {
  const alfa = o.alfa ?? 1; if (alfa <= .003) return;
  const w = o.w ?? 400, h = o.h ?? 520;
  c.save(); c.globalAlpha = alfa; c.translate(x + w * s / 2, y + h * s / 2); c.rotate(rot); c.scale(s, s); c.translate(-w / 2, -h / 2);
  sombra(c, 0, 0, w, h, 6, .45, 6, 22, 6, 4);
  // papel con borde superior dentado (se arrancó del talonario)
  c.fillStyle = COL.PAPEL;
  c.beginPath(); c.moveTo(0, 14);
  for (let i = 0; i <= 20; i++) c.lineTo(i * w / 20, i % 2 ? 4 : 14);
  c.lineTo(w, h); c.lineTo(0, h); c.closePath(); c.fill();
  const pg = c.createLinearGradient(0, 0, 0, h); pg.addColorStop(0, "rgba(255,255,255,0.18)"); pg.addColorStop(1, "rgba(120,100,60,0.12)");
  c.fillStyle = pg; c.fill();
  // renglones
  c.strokeStyle = "rgba(90,120,150,0.22)"; c.lineWidth = 1.5;
  for (let ry = 110; ry < h - 20; ry += 44) { c.beginPath(); c.moveTo(22, ry); c.lineTo(w - 22, ry); c.stroke(); }
  c.strokeStyle = "rgba(200,80,60,0.35)"; c.beginPath(); c.moveTo(58, 30); c.lineTo(58, h - 10); c.stroke();
  // encabezado
  c.fillStyle = COL.TINTA; c.font = fm(22, true); c.textBaseline = "alphabetic"; c.textAlign = "left";
  c.fillText(o.titulo ?? "COMANDA", 74, 62);
  c.textAlign = "right"; c.fillStyle = COL.ACENTO; c.fillText(o.num ?? "Nº 0417", w - 24, 62); c.textAlign = "left";
  // líneas
  let ry = 100;
  for (const l of lineas) {
    if (t < l.t) break;
    if (l.tipo === "sello") {
      const k = ease.outCubic(prog(t, l.t, l.t + .18));
      c.save(); c.translate(w / 2 + 8, ry + 42); c.rotate(-.05); c.scale(1.5 - .5 * k, 1.5 - .5 * k); c.globalAlpha *= k;
      c.font = fm(24, true); const tw = Math.min(w - 70, c.measureText(l.txt).width + 34);
      c.strokeStyle = l.color ?? COL.ACENTO; c.lineWidth = 4; rr(c, -tw / 2, -26, tw, 52, 8); c.stroke();
      c.fillStyle = l.color ?? COL.ACENTO; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(l.txt, 0, 2, tw - 20);
      c.restore(); c.textAlign = "left"; c.textBaseline = "alphabetic";
      ry += 98;
    } else {
      c.font = fm(23); c.fillStyle = l.color ?? COL.TINTA_AZUL;
      const ls = envuelve(c, l.txt, w - 100);
      let resta = l.tipo === "fija" ? 1e9 : tecleados(t, l.t, l.txt.length, l.cps ?? 26);
      for (const ln of ls) {
        if (resta <= 0) break;
        c.fillText(ln.slice(0, resta), 72, ry + 4);
        resta -= ln.length + 1; ry += 44;
      }
    }
  }
  c.restore();
}

/** Hasta qué altura (px de la comanda, sin escala) va escrito en el instante t: la misma cuenta que `comanda`. */
export function escritoHasta(c: Ctx, t: number, lineas: Linea[], w = 400) {
  let ry = 100;
  c.save(); c.font = fm(23);
  for (const l of lineas) {
    if (t < l.t) break;
    if (l.tipo === "sello") { ry += 98 * ease.outCubic(prog(t, l.t, l.t + .25)); continue; }
    const ls = envuelve(c, l.txt, w - 100);
    let resta = l.tipo === "fija" ? 1e9 : (t - l.t) * (l.cps ?? 26);
    for (const ln of ls) { if (resta <= 0) break; ry += 44 * clamp(resta / Math.max(1, ln.length)); resta -= ln.length + 1; }
  }
  c.restore();
  return ry;
}

// ------------------------------------------------------------------ las herramientas: estaciones del mostrador
/** Una herramienta: una tarjeta con su NOMBRE en mono (lo único que el modelo pide) y un objeto que la identifica. */
export function estacion(c: Ctx, cx: number, cy: number, s: number, t: number, nombre: string, objeto: (c: Ctx) => void, o: { alfa?: number; activa?: number } = {}) {
  const alfa = o.alfa ?? 1; if (alfa <= .003) return;
  c.save(); c.globalAlpha = alfa; c.translate(cx, cy); c.scale(s, s);
  const W = 380, H = 300, act = o.activa ?? 0;
  sombra(c, -W / 2, -H / 2, W, H, 26, .5, 0, 20, 6, 5);
  c.fillStyle = "#1a1c22"; rr(c, -W / 2, -H / 2, W, H, 26); c.fill();
  c.strokeStyle = `rgba(224,98,63,${.25 + .75 * act})`; c.lineWidth = 3 + 2 * act; rr(c, -W / 2, -H / 2, W, H, 26); c.stroke();
  c.save(); c.translate(0, -26); objeto(c); c.restore();
  c.fillStyle = act > .5 ? COL.ACENTO : COL.LUZ; c.font = fm(26, true); c.textAlign = "center"; c.textBaseline = "middle";
  c.fillText(nombre, 0, H / 2 - 36);
  c.restore();
}
/** La agenda del horno: una semana con lugares ocupados (los días se dan de afuera). */
export function dibujaAgenda(dias: [string, number, number][], resalta = -1) {
  return (c: Ctx) => {
    c.fillStyle = COL.PAPEL; rr(c, -150, -100, 300, 190, 10); c.fill();
    c.fillStyle = "#7d2f22"; rr(c, -150, -100, 300, 34, 10); c.fill(); c.fillRect(-150, -80, 300, 14);
    for (let i = 0; i < 6; i++) { c.fillStyle = "#cfc6b4"; c.beginPath(); c.arc(-125 + i * 50, -100, 7, 0, 6.2832); c.fill(); }
    dias.forEach(([d, ocu, cap], i) => {
      const y = -46 + i * 34;
      c.fillStyle = i === resalta ? COL.ACENTO : COL.TINTA; c.font = fm(18, i === resalta); c.textAlign = "left"; c.textBaseline = "middle";
      c.fillText(d, -136, y);
      for (let k = 0; k < cap; k++) { c.fillStyle = k < ocu ? (i === resalta ? COL.ACENTO : "#6e655a") : "rgba(28,30,36,0.15)"; rr(c, -30 + k * 26, y - 9, 20, 18, 4); c.fill(); }
    });
  };
}
/** El pizarrón de precios. */
export function dibujaCatalogo(filas: [string, string][], resalta = -1) {
  return (c: Ctx) => {
    c.fillStyle = "#5b3b25"; rr(c, -160, -104, 320, 200, 10); c.fill();
    c.fillStyle = "#1f2a24"; rr(c, -148, -92, 296, 176, 6); c.fill();
    filas.forEach(([p, v], i) => {
      const y = -62 + i * 34, on = i === resalta;
      c.fillStyle = on ? "#ffd2b8" : "rgba(237,234,227,0.85)"; c.font = fs(24, true); c.textAlign = "left"; c.textBaseline = "middle";
      c.fillText(p, -132, y); c.textAlign = "right"; c.font = fm(20, on); c.fillText(v, 132, y);
      if (on) { c.strokeStyle = COL.ACENTO; c.lineWidth = 3; rr(c, -142, y - 16, 284, 32, 8); c.stroke(); }
    });
  };
}

// ------------------------------------------------------------------ la pista: el ciclo por donde viaja la comanda
/** Una vía punteada que fluye en el sentido del ciclo; `alfa` para encenderla. */
export function pista(c: Ctx, curva: number[][], t: number, alfa = 1, color = COL.ACENTO) {
  if (alfa <= .003) return;
  c.save(); c.globalAlpha = alfa; c.strokeStyle = color; c.lineWidth = 4; c.setLineDash([2, 16]); c.lineCap = "round";
  c.lineDashOffset = -t * 36;
  c.beginPath(); c.moveTo(curva[0][0], curva[0][1]); c.bezierCurveTo(curva[1][0], curva[1][1], curva[2][0], curva[2][1], curva[3][0], curva[3][1]); c.stroke();
  // punta de flecha al final
  const [ax, ay] = bez(curva, .97), [bx, by] = curva[3], an = Math.atan2(by - ay, bx - ax);
  c.setLineDash([]); c.fillStyle = color; c.beginPath();
  c.moveTo(bx, by); c.lineTo(bx - 22 * Math.cos(an - .45), by - 22 * Math.sin(an - .45)); c.lineTo(bx - 22 * Math.cos(an + .45), by - 22 * Math.sin(an + .45)); c.closePath(); c.fill();
  c.restore();
}

/** Un letrero corto en serif (el nombre de la pieza que se está viendo), con subrayado de acento. */
export function letrero(c: Ctx, x: number, y: number, txt: string, t: number, t0: number, px = 44, acento?: string, align: CanvasTextAlign = "center") {
  const a = aparece(t, t0, .3); if (a <= .003) return;
  c.save(); c.globalAlpha *= a; c.font = fs(px); c.textAlign = align; c.textBaseline = "alphabetic";
  c.fillStyle = COL.LUZ; c.fillText(txt, x, y + (1 - a) * 12);
  if (acento) { c.fillStyle = COL.ACENTO; c.font = fs(px, true); const w = c.measureText(txt).width; c.textAlign = "left"; c.fillText(acento, align === "center" ? x + w / 2 + 12 : x + w + 12, y + (1 - a) * 12); }
  c.restore();
}

/** Funde los bordes de arriba y abajo de la capa con el fondo del video (sin cortes duros). */
export function bordes(c: Ctx, y0 = 290, y1 = 1462, alto = 90) {
  const a = c.createLinearGradient(0, y0, 0, y0 + alto); a.addColorStop(0, "rgba(10,11,14,1)"); a.addColorStop(1, "rgba(10,11,14,0)");
  c.fillStyle = a; c.fillRect(0, y0, 1080, alto);
  const b = c.createLinearGradient(0, y1 - alto, 0, y1); b.addColorStop(0, "rgba(10,11,14,0)"); b.addColorStop(1, "rgba(10,11,14,1)");
  c.fillStyle = b; c.fillRect(0, y1 - alto, 1080, alto);
}

export const lerpPt = (a: [number, number], b: [number, number], u: number): [number, number] => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
