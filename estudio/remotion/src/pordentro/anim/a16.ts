// Clase 16 · MCP. La pastelería tiene dos agentes: Miga, que contesta el WhatsApp, y el de la tienda en línea. Un
// cliente le pregunta a la tienda qué pasteles hay para 20 personas y si queda lugar el viernes; las herramientas
// (catálogo, disponibilidad) viven en el programa de Miga. Cada agente es una máquina de escribir (el modelo) con su
// programa alrededor.
//   · Copiar la herramienta: el pizarrón del catálogo se duplica en el programa de la tienda (dos copias que mantener).
//     Con `txt.nuevo` el gis además cambia un precio en el original y la copia se marca vieja (ilustración; el montaje
//     de la clase no lo usa porque la corrida no lo muestra).
//   · MCP: las herramientas se mudan a una caja, el servidor, que tiene una toma de corriente. La tienda se conecta con
//     un cable y, al conectarse, la caja le entrega la lista de lo que ofrece: nombre, descripción y parámetros.
//     (Con `cableMiga` = 1 también se conecta Miga; en la corrida solo se conecta la tienda.)
//   · La llamada: la tienda escribe lo que pide (dos llamadas de una vez), las dos cápsulas suben por su cable, el
//     catálogo y la agenda contestan dentro de la caja y las respuestas bajan por el mismo cable.
//   · Al final (marcas opcionales): `ganas` (vista de todo), `otro` (brilla la toma libre: cualquier agente que hable
//     MCP), `riesgo` / `riesgo2` (la cámara va a la caja: código de alguien más).
// Abre y cierra en el teléfono (el chat de la tienda): al llegar el mensaje vibra dos veces, se ve de cerca y desde
// `puntos` se ve «escribiendo…». Los tiempos (`g.m`) y los textos (`g.txt`) los pone el montaje desde la voz y la
// corrida grabada. `g.cps_resp` = letras por segundo de la respuesta.
//
// TRAMOS (entre uno y otro el video enseña capturas; la escena retoma sola en cualquier instante):
//   1 · [0 … fin1]   msg (el chat de la tienda), mundo (los dos programas), herr (la cámara va a las herramientas de
//                    Miga), copia (el catálogo se copia a la tienda), cambia, vieja (la cámara va al original y a la copia).
//   2 · [t2 … fin2]  las herramientas suben a la caja (servidor MCP) y la copia se tira; enchufa (el cable a la toma);
//                    ofrece (la caja entrega su lista), nombre / desc / params (la lista se llena por partes).
//   3 · [t3 … fin]   pide (la tienda escribe las dos llamadas), viaja (las cápsulas suben por el cable), llega (corren
//                    en la caja), regresa (bajan las respuestas), recibe / recibe2 (sellos en la comanda), contesta
//                    (la tienda escribe la respuesta), ganas, otro, riesgo, riesgo2, sale (al teléfono).
//
// SONIDOS (como función de las marcas; len() = caracteres):
//   burbujas: [m.msg, m.sale + 1]
//   vuelos:   [m.copia, m.t2 + .3 (las herramientas suben a la caja), m.viaja, m.regresa, m.sale]
//   maquina:  [[m.pide, m.pide + (len(pide) + len(pide2))/26 + .1], [m.contesta, m.contesta + len(respuesta)/cps_resp]]
//   sellos:   [m.recibe, m.recibe2]  (+ m.vieja si hay `txt.nuevo`)
//   fichas:   [m.enchufa + .9 (el enchufe entra), m.llega]
//   tarjetas: [m.ofrece (la lista de herramientas), m.nombre, m.desc, m.params]
import { clamp, ease, lerp, prog, smooth } from "../../kit";
import { aparece, bez, bordes, COL, comanda, Ctx, dibujaAgenda, escritoHasta, estacion, fa, fm, fs, Linea, maquina, mostrador, Msg, rr, sombra, telefono, vaiven } from "./mostrador";

export const DUR0 = 41;
const M0 = {
  msg: .3, puntos: 2.3, mundo: 4.0, herr: 7.4, copia: 13.9, cambia: 15.1, vieja: 16.4, fin1: 19.9,
  t2: 34, enchufa: 38.4, ofrece: 41.4, nombre: 43.4, desc: 45, params: 46.1, cableMiga: 0, fin2: 47.6,
  t3: 47.6, pide: 49.1, viaja: 51, llega: 52.3, regresa: 54.9, recibe: 55.9, recibe2: 56.6, contesta: 57.3,
  ganas: 79.3, otro: 81.4, riesgo: 85.4, riesgo2: 88.6, sale: 92.1, fin: 97.3,
};
// Textos de la corrida grabada (29-nov-2026); el montaje los vuelve a poner leyendo el cast. El nombre del chat y la
// hora son del dibujo. Precios: datos/catalogo.json (mediano, para 20). Agenda: lo que devolvía disponibilidad ese día
// ([día, pedidos, cupo]).
const TXT0 = {
  chat: "Tienda en línea Migajón", hora: "12:10",
  pregunta: "¿Qué pasteles tienen para 20 personas y cuánto cuestan? ¿Queda lugar el viernes?",
  filas: [["tres leches", "$690"], ["chocolate", "$720"], ["zanahoria", "$780"], ["pay de queso", "$320"]] as [string, string][],
  resalta: -1, viejo: "", nuevo: "", selloCopia: "",
  agenda: [["jueves", 2, 6], ["viernes", 4, 6], ["sábado", 6, 6], ["lunes", 2, 6]] as [string, number, number][], diaAgenda: 1,
  pide: "pide → catalogo {}", pide2: "pide → disponibilidad {'dia': 'viernes'}",
  recibe: "Tres leches… $690 (+5 renglones)", recibe2: "viernes 4 dic: quedan 2 de 6",
  respuesta: "Para 20 personas tenemos en tamaño mediano: Tres leches en $690, Chocolate en $720 y Zanahoria con nuez en $780. Sí, para este viernes aún nos quedan 2 lugares disponibles en el horno.",
  h1: "catalogo(producto)", d1: "Los productos de la pastelería con sus tamaños y precios. Sin producto, todos.",
  h2: "disponibilidad(dia)", d2: "Si al horno le caben más pedidos un día de la semana, como \"sábado\".",
  p1: "copiar la herramienta", p2: "dos copias que mantener", p3: "otro lenguaje: reescribirla",
  p4: "una sola toma", p5: "nombre, descripción, parámetros", p6: "corre en el servidor",
  pOtro: "cualquier agente que hable MCP", pRiesgo: "código de alguien más",
};

// ------------------------------------------------------------------ dónde está cada cosa
const PI = Math.PI;
const CAJA = { x0: 220, x1: 860, y0: 355, y1: 690 };                     // el sistema de pedidos (servidor MCP)
const TOMA = { x: 540, y: 652 }, ENCH = [[478, 652], [602, 652]] as [number, number][];
const MAQ_M: [number, number] = [290, 1240], MAQ_T: [number, number] = [790, 1240], SM = .62, PLATINA = 1118;
const EST_CAT: [number, number] = [282, 770], EST_AGE: [number, number] = [282, 975], EST_COPIA: [number, number] = [800, 770];
const EN_CAJA_CAT: [number, number] = [420, 512], EN_CAJA_AGE: [number, number] = [660, 512];
const W = 480, H = 420, VENT = 360;
const cable = (de: [number, number], a: [number, number]) => [[de[0], de[1]], [de[0], de[1] - 260], [a[0], a[1] + 260], [a[0], a[1]]];
const CABLE_M = cable([MAQ_M[0] + 40, 1140], ENCH[0]), CABLE_T = cable([MAQ_T[0] - 40, 1140], ENCH[1]);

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
const poseMaq = (md: Medida): Pose => ({ x: MAQ_T[0], y: PLATINA - 14 - (md.escrito - md.off - md.hv / 2) * SM, s: SM, rot: 0, a: 1 });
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

// ------------------------------------------------------------------ el pizarrón del catálogo, con el precio que cambia
function pizarron(filas: [string, string][], resalta: number, cambia: number, viejo: string, nuevo: string, marcaVieja: number) {
  return (c: Ctx) => {
    c.fillStyle = "#5b3b25"; rr(c, -160, -104, 320, 200, 10); c.fill();
    c.fillStyle = "#1f2a24"; rr(c, -148, -92, 296, 176, 6); c.fill();
    filas.forEach(([p, v], i) => {
      const y = -62 + i * 34, on = i === resalta;
      c.fillStyle = on ? "#ffd2b8" : "rgba(237,234,227,0.85)"; c.font = fs(24, true); c.textAlign = "left"; c.textBaseline = "middle";
      c.fillText(p, -132, y); c.textAlign = "right"; c.font = fm(20, on);
      if (i === 3 && cambia > 0 && nuevo) {
        // el gis: se borra el precio viejo y se escribe el nuevo
        if (cambia < .5) { c.globalAlpha *= 1 - cambia * 2; c.fillText(viejo, 132, y); c.globalAlpha /= Math.max(.001, 1 - cambia * 2); }
        else c.fillText(nuevo.slice(0, Math.ceil((cambia - .5) * 2 * nuevo.length)), 132, y);
        if (cambia > .05 && cambia < .6) { const ex = lerp(140, 60, cambia / .6); c.fillStyle = "rgba(237,234,227,0.18)"; rr(c, ex - 40, y - 15, 70, 30, 6); c.fill(); }
      } else c.fillText(i === 3 && nuevo ? (cambia > 0 ? nuevo : viejo || v) : v, 132, y);
      if (on) { c.strokeStyle = COL.ACENTO; c.lineWidth = 3; rr(c, -142, y - 16, 284, 32, 8); c.stroke(); }
    });
    if (marcaVieja > .003 && nuevo) {
      const k = ease.outCubic(marcaVieja);
      c.save(); c.translate(40, -36); c.rotate(-.1); c.scale(1.4 - .4 * k, 1.4 - .4 * k); c.globalAlpha *= k;
      c.strokeStyle = "#ff6a4d"; c.lineWidth = 5; rr(c, -110, -30, 220, 60, 8); c.stroke();
      c.fillStyle = "rgba(30,12,8,0.7)"; rr(c, -110, -30, 220, 60, 8); c.fill();
      c.fillStyle = "#ff6a4d"; c.font = fm(30, true); c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("COPIA VIEJA", 0, 2);
      c.restore();
    }
  };
}

// ------------------------------------------------------------------ la caja: el sistema de pedidos, servidor MCP
function caja(c: Ctx, t: number, a: number, brillo: [number, number]) {
  if (a <= .003) return;
  const { x0, x1, y0, y1 } = CAJA, baja = (1 - ease.outCubic(a)) * -120;
  c.save(); c.globalAlpha *= clamp(a * 1.5); c.translate(0, baja);
  sombra(c, x0, y0, x1 - x0, y1 - y0, 22, .55, 0, 24, 7, 5);
  const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, "#3a3f49"); g.addColorStop(.1, "#2a2e36"); g.addColorStop(1, "#16181d");
  c.fillStyle = g; rr(c, x0, y0, x1 - x0, y1 - y0, 22); c.fill();
  c.strokeStyle = "rgba(255,255,255,0.13)"; c.lineWidth = 2; rr(c, x0 + 2, y0 + 2, x1 - x0 - 4, y1 - y0 - 4, 20); c.stroke();
  // tornillos
  for (const [x, y] of [[x0 + 22, y0 + 22], [x1 - 22, y0 + 22], [x0 + 22, y1 - 22], [x1 - 22, y1 - 22]]) { c.fillStyle = "#8a909b"; c.beginPath(); c.arc(x, y, 6, 0, 6.2832); c.fill(); }
  // la ventana donde se ven las herramientas
  c.fillStyle = "#0c0e11"; rr(c, x0 + 34, y0 + 52, x1 - x0 - 68, 250, 14); c.fill();
  // la placa
  c.fillStyle = "#c8a46a"; rr(c, 360, y0 - 22, 360, 46, 8); c.fill();
  c.fillStyle = "#3a2a14"; c.font = fm(24, true); c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("servidor MCP", 540, y0 + 1);
  c.restore();
}
function tomaDeCorriente(c: Ctx, t: number, a: number, brillo: [number, number]) {
  if (a <= .003) return;
  const baja = (1 - ease.outCubic(a)) * -120;
  c.save(); c.globalAlpha *= clamp(a * 1.5); c.translate(0, baja);
  c.fillStyle = "#e6e0d2"; rr(c, TOMA.x - 130, TOMA.y - 40, 260, 80, 14); c.fill();
  c.strokeStyle = "rgba(0,0,0,0.25)"; c.lineWidth = 2; rr(c, TOMA.x - 130, TOMA.y - 40, 260, 80, 14); c.stroke();
  ENCH.forEach(([x, y], i) => {
    if (brillo[i] > .01) { const gl = c.createRadialGradient(x, y, 4, x, y, 70); gl.addColorStop(0, `rgba(255,200,120,${(.5 * brillo[i]).toFixed(3)})`); gl.addColorStop(1, "rgba(255,200,120,0)"); c.fillStyle = gl; c.fillRect(x - 70, y - 70, 140, 140); }
    c.fillStyle = "#cfc7b6"; c.beginPath(); c.arc(x, y, 28, 0, 6.2832); c.fill();
    c.fillStyle = "#1b1c20"; rr(c, x - 12, y - 12, 7, 20, 2); c.fill(); rr(c, x + 5, y - 12, 7, 20, 2); c.fill();
    c.beginPath(); c.arc(x, y + 16, 4, 0, 6.2832); c.fill();
  });
  c.restore();
}
/** El cable sale de la máquina y crece hasta la toma; `u` = cuánto ha crecido. */
function dibujaCable(c: Ctx, curva: number[][], u: number, t: number, a: number) {
  if (u <= .003 || a <= .003) return;
  c.save(); c.globalAlpha *= a; c.lineCap = "round"; c.lineJoin = "round";
  const pts: [number, number][] = [];
  for (let i = 0; i <= 40; i++) pts.push(bez(curva, u * i / 40));
  const traza = (w: number, col: string, dy = 0) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y + dy) : c.moveTo(x, y + dy))); c.stroke(); };
  traza(18, "rgba(0,0,0,0.35)", 8); traza(14, "#24272e"); traza(3, "rgba(255,255,255,0.16)", -3);
  // la clavija en la punta
  const [px, py] = bez(curva, u), [qx, qy] = bez(curva, Math.max(0, u - .02)), an = Math.atan2(py - qy, px - qx);
  c.translate(px, py); c.rotate(an - PI / 2);
  c.fillStyle = "#2e3239"; rr(c, -22, -44, 44, 44, 8); c.fill();
  c.fillStyle = "#b9bfc8"; c.fillRect(-12, 0, 6, 16 * (1 - prog(u, .97, 1))); c.fillRect(6, 0, 6, 16 * (1 - prog(u, .97, 1)));
  c.restore();
}
/** La cápsula que viaja por el cable con lo que pide (o lo que regresa) escrito en una etiqueta. */
function capsula(c: Ctx, curva: number[][], u: number, txt: string, a: number, color = COL.ACENTO, abajo = false) {
  if (a <= .003) return;
  const [x, y] = bez(curva, clamp(u));
  c.save(); c.globalAlpha *= a;
  const gl = c.createRadialGradient(x, y, 4, x, y, 60); gl.addColorStop(0, "rgba(255,190,120,0.55)"); gl.addColorStop(1, "rgba(255,190,120,0)");
  c.fillStyle = gl; c.fillRect(x - 60, y - 60, 120, 120);
  c.fillStyle = "#ffd9a8"; c.beginPath(); c.ellipse(x, y, 16, 22, 0, 0, 6.2832); c.fill();
  if (txt) {
    // la etiqueta va arriba de la cápsula, sin salirse por los lados
    c.font = fm(26, true); const w = c.measureText(txt).width + 30, tx = clamp(x - w / 2, 24, 1056 - w), ty = abajo ? y + 40 : y - 92;
    c.strokeStyle = color; c.lineWidth = 2; c.beginPath(); c.moveTo(x, abajo ? y + 22 : y - 22); c.lineTo(clamp(x, tx + 20, tx + w - 20), abajo ? ty : ty + 52); c.stroke();
    sombra(c, tx, ty, w, 52, 8, .35, 0, 10, 4, 3);
    c.fillStyle = COL.PAPEL; rr(c, tx, ty, w, 52, 8); c.fill();
    c.strokeStyle = color; c.lineWidth = 3; rr(c, tx, ty, w, 52, 8); c.stroke();
    c.fillStyle = color; c.textAlign = "left"; c.textBaseline = "middle"; c.fillText(txt, tx + 15, ty + 27);
  }
  c.restore();
}
/** Lo que el servidor ofrece: una carta con nombre, descripción y parámetros de cada herramienta. */
function carta(c: Ctx, t: number, k: number, X: any, m: any) {
  if (k <= .003) return;
  const x = 540, y = 900, w = 760, h = 400 * ease.outCubic(k), top = y - 185, izq = x - w / 2 + 34, ancho = w - 68;
  c.save(); c.globalAlpha *= clamp(k * 3);
  sombra(c, x - w / 2, top, w, h, 10, .5, 0, 18, 6, 4);
  c.fillStyle = COL.PAPEL; rr(c, x - w / 2, top, w, h, 10); c.fill();
  c.save(); c.beginPath(); c.rect(x - w / 2, top, w, h); c.clip();
  c.textAlign = "left"; c.textBaseline = "alphabetic";
  c.fillStyle = COL.TINTA; c.font = fm(24, true); c.fillText("LO QUE OFRECE EL SERVIDOR", izq, top + 46);
  c.strokeStyle = "rgba(90,120,150,0.3)"; c.lineWidth = 2; c.beginPath(); c.moveTo(izq, top + 62); c.lineTo(x + w / 2 - 34, top + 62); c.stroke();
  const base = clamp(k * 3);
  const renglones = (txt: string) => {
    c.font = fa(26); const out: string[] = []; let r = "";
    for (const p of txt.split(" ")) { const q = r ? r + " " + p : p; if (c.measureText(q).width > ancho && r) { out.push(r); r = p; } else r = q; }
    return r ? [...out, r] : out;
  };
  const fila = (h0: string, d: string, yy: number) => {
    const i = h0.indexOf("("), nom = i < 0 ? h0 : h0.slice(0, i), par = i < 0 ? "" : h0.slice(i);
    const aN = m.nombre > 0 ? aparece(t, m.nombre, .3) : 1, aD = m.desc > 0 ? aparece(t, m.desc, .3) : 1, aP = m.params > 0 ? aparece(t, m.params, .3) : 1;
    c.font = fm(30, true); c.fillStyle = COL.ACENTO; c.globalAlpha = base * aN; c.fillText(nom, izq, yy);
    if (par) {
      const px = izq + c.measureText(nom).width, pw = c.measureText(par).width;
      c.globalAlpha = base * aP; c.fillStyle = "#2c6b55"; c.fillText(par, px, yy);
      if (m.params > 0 && t > m.params && t < m.params + 2.2) { c.strokeStyle = "#2c6b55"; c.lineWidth = 3; rr(c, px - 6, yy - 30, pw + 12, 40, 8); c.stroke(); }
    }
    c.globalAlpha = base * aD; c.fillStyle = COL.TINTA_AZUL; c.font = fa(26);
    renglones(d).slice(0, 2).forEach((r, j) => c.fillText(r, izq, yy + 40 + 34 * j));
  };
  fila(X.h1, X.d1, top + 116); fila(X.h2, X.d2, top + 262);
  c.restore();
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

// ------------------------------------------------------------------ la escena
export function a16(c: Ctx, t: number, g: any) {
  const m = { ...M0, ...(g.m ?? {}) }, X = { ...TXT0, ...(g.txt ?? {}) };
  const tramo = t < m.t2 ? 1 : t < m.t3 ? 2 : 3;
  const lp = (s: string) => s.length / 26, cpsR = g.cps_resp ?? 26, lr = X.respuesta.length / cpsR, conMiga = m.cableMiga > 0;
  const filas: [string, string][] = X.filas;

  // ---- cámara (mundo)
  const CAM: [number, number, number, number, number][] = [                       // t, duración, z, x, y
    [0, 0, 1.02, 540, 880],
    [m.mundo - .2, 1.2, 1, 540, 900], [m.herr - .2, 1.1, 1.45, 300, 900], [m.copia - .1, .9, 1.12, 540, 820],
    [m.cambia - .4, .8, 1.9, 290, 760], [m.vieja - .5, 1, 1.9, 805, 760], [m.fin1 - 1.6, 1.2, 1.02, 540, 880],
    [m.t2, 0, 1, 540, 880], [m.t2 + 1.4, 1.2, .96, 540, 860], [m.enchufa - .3, 1.2, 1.15, 620, 828], [m.ofrece - .2, .9, 1.26, 540, 860],
    [m.ofrece + .9, m.params + .6 - m.ofrece, 1.4, 540, 880],
    [m.t3, 0, 1, 540, 880], [m.pide - .3, .8, 1.8, 790, 1030], [m.viaja, 1.1, 1.02, 540, 860], [m.llega - .3, .7, 1.4, 540, 600],
    [m.regresa + .2, 1, 1.02, 560, 860], [m.recibe - .4, .6, 1.8, 790, 1030],
    ...(m.ganas > 0 ? [[m.ganas - .2, 1.1, 1.0, 540, 860], [m.otro - .2, .9, 1.55, 540, 680], [m.riesgo - .2, 1, 1.2, 540, 560],
      [m.riesgo2 - .2, 1.4, 1.4, 540, 540]] : []) as [number, number, number, number, number][],
    [m.sale, 1, 1, 540, 880],
  ];
  let z = 1, cx = 540, cy = 880;
  for (const [t0, d, zz, xx, yy] of CAM) { const k = d ? smooth(prog(t, t0, t0 + d)) : t >= t0 ? 1 : 0; z = lerp(z, zz, k); cx = lerp(cx, xx, k); cy = lerp(cy, yy, k); }
  z *= 1 + .012 * vaiven(t, 7.3); cx += 8 * vaiven(t, 9.1, 1); cy += 10 * vaiven(t, 11.3, 2);

  c.save();
  c.beginPath(); c.rect(0, 290, 1080, 1172); c.clip();
  mostrador(c, t, 1, 540, 860);
  c.setTransform(z, 0, 0, z, 540 - cx * z, 876 - cy * z);
  const mundo = aparece(t, m.mundo - .3, .7) * (1 - smooth(prog(t, m.sale + .2, m.sale + 1)));
  c.save(); c.globalAlpha = mundo;

  // ---- tramo 1: dos programas separados, cada uno con su cerca punteada
  const cercas = tramo === 1 ? 1 : 1 - smooth(prog(t, m.t2, m.t2 + .8));
  if (cercas > .003) {
    c.save(); c.globalAlpha *= cercas; c.setLineDash([10, 12]); c.lineDashOffset = -t * 12; c.lineWidth = 3;
    for (const [x0, txt] of [[40, "el programa de Miga"], [560, "el programa de la tienda"]] as [number, string][]) {
      c.strokeStyle = "rgba(237,234,227,0.28)"; rr(c, x0, 600, 480, 800, 26); c.stroke();
      c.fillStyle = "rgba(237,234,227,0.8)"; c.font = fs(34, true); c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(txt, x0 + 240, 640);
    }
    c.setLineDash([]); c.restore();
  }

  // ---- la caja (servidor MCP) y su toma: llegan en el tramo 2
  const cajaA = tramo === 1 ? 0 : tramo === 2 ? smooth(prog(t, m.t2 + .1, m.t2 + .9)) : 1;
  caja(c, t, cajaA, [0, 0]);

  // ---- las herramientas: en el programa de Miga (tramo 1) y luego dentro de la caja
  const sube = tramo === 1 ? 0 : tramo === 2 ? prog(t, m.t2 + .5, m.t2 + 1.6) : 1;
  const pCat = vuela({ x: EST_CAT[0], y: EST_CAT[1], s: .62, rot: 0, a: 1 }, { x: EN_CAJA_CAT[0], y: EN_CAJA_CAT[1], s: .66, rot: 0, a: 1 }, sube, -60);
  const pAge = vuela({ x: EST_AGE[0], y: EST_AGE[1], s: .62, rot: 0, a: 1 }, { x: EN_CAJA_AGE[0], y: EN_CAJA_AGE[1], s: .66, rot: 0, a: 1 }, sube, -60);
  const cambio = !X.nuevo ? 0 : tramo === 1 ? prog(t, m.cambia, m.cambia + 1.2) : 1;
  const consulta = tramo === 3 && t > m.llega - .1 && t < m.regresa + .3 ? 1 : 0;
  estacion(c, pAge.x, pAge.y, pAge.s, t, "disponibilidad", dibujaAgenda(X.agenda, consulta ? X.diaAgenda : -1), { activa: consulta, alfa: mundo });
  estacion(c, pCat.x, pCat.y, pCat.s, t, "catalogo", pizarron(filas, X.nuevo ? ((tramo === 1 && t > m.cambia - .2 && t < m.vieja + 2) || consulta ? 3 : -1) : consulta ? X.resalta : -1, cambio, X.viejo, X.nuevo, 0), { activa: consulta || (X.nuevo && tramo === 1 && t > m.cambia && t < m.cambia + 1.4) ? 1 : 0, alfa: mundo });
  // la copia en la tienda (tramo 1) y luego a la basura
  if (tramo < 3) {
    const llega = tramo === 1 ? prog(t, m.copia, m.copia + 1.2) : 1;
    const tira = tramo === 2 ? smooth(prog(t, m.t2 + .2, m.t2 + 1)) : 0;
    if (llega > 0 && tira < 1) {
      const p = vuela({ x: EST_CAT[0], y: EST_CAT[1], s: .62, rot: 0, a: .2 }, { x: EST_COPIA[0], y: EST_COPIA[1], s: .62, rot: .03, a: 1 }, llega, -120);
      c.save(); c.globalAlpha *= p.a * (1 - tira); c.translate(p.x, p.y + 300 * tira * tira); c.rotate(p.rot + .6 * tira); c.scale(1 - .5 * tira, 1 - .5 * tira);
      estacion(c, 0, 0, p.s, t, "catalogo (copia)", pizarron(filas, X.nuevo && tramo === 1 && t > m.vieja - .5 ? 3 : -1, 0, X.viejo, X.nuevo, tramo === 1 ? prog(t, m.vieja, m.vieja + .2) : 1), { alfa: mundo * p.a * (1 - tira) });
      c.restore();
    }
  }

  // ---- la toma, los cables y las cápsulas
  const ench = tramo === 3 ? [conMiga ? 1 : 0, 1] : tramo === 2 ? (conMiga ? [ease.inOutCubic(prog(t, m.enchufa, m.enchufa + .9)), ease.inOutCubic(prog(t, m.enchufa + .8, m.enchufa + 1.7))]
    : [0, ease.inOutCubic(prog(t, m.enchufa, m.enchufa + .9))]) : [0, 0];
  const libre = !conMiga && m.otro > 0 && t > m.otro ? (.55 + .45 * Math.sin((t - m.otro) * 5)) * (1 - smooth(prog(t, m.riesgo - .3, m.riesgo + .3))) : 0;
  const brillo: [number, number] = [ench[0] >= 1 ? .4 + .4 * (tramo === 3 && t > m.llega && t < m.llega + .8 ? 1 : 0) : libre, ench[1] >= 1 ? .4 + .6 * consulta : 0];
  tomaDeCorriente(c, t, cajaA, brillo);
  dibujaCable(c, CABLE_M, ench[0], t, 1);
  dibujaCable(c, CABLE_T, ench[1], t, 1);
  carta(c, t, tramo === 2 ? smooth(prog(t, m.ofrece, m.ofrece + .6)) : tramo === 3 ? 1 - smooth(prog(t, m.t3, m.t3 + .5)) : 0, X, m);

  // ---- la comanda de la tienda (tramo 3) y las dos máquinas
  const pide2 = m.pide + lp(X.pide) + .1;
  const L: Linea[] = [{ txt: X.pregunta, t: -9, tipo: "fija", color: COL.TINTA }, { txt: X.pide, t: m.pide, color: COL.ACENTO },
    ...(X.pide2 ? [{ txt: X.pide2, t: pide2, color: COL.ACENTO }] : []),
    { txt: X.recibe, t: m.recibe, tipo: "sello", color: "#2c6b55" }, ...(X.recibe2 ? [{ txt: X.recibe2, t: m.recibe2, tipo: "sello", color: "#2c6b55" }] : []),
    { txt: X.respuesta, t: m.contesta, cps: cpsR }] as Linea[];
  const md = mide(c, t, L), pm = poseMaq(md);
  if (tramo === 3) {
    let p: Pose = { ...pm, a: aparece(t, m.t3, .5) * mundo };
    if (t > m.sale) p = vuela(pm, { x: 540, y: 300, s: .3, rot: 0, a: 0 }, prog(t, m.sale, m.sale + 1.1), -60);
    comandaV(c, p, t, L, md, "Nº 0701");
  }
  maquina(c, MAQ_M[0], MAQ_M[1], SM, t, { alfa: mundo, rotulo: "MODELO", golpes: tramo === 3 && conMiga ? [[m.viaja + .1, m.viaja + .5]] : [] });
  maquina(c, MAQ_T[0], MAQ_T[1], SM, t, { alfa: mundo, rotulo: "MODELO", golpes: [[m.pide, (X.pide2 ? pide2 + lp(X.pide2) : m.pide + lp(X.pide))], [m.contesta, m.contesta + lr]] });
  // las cápsulas van encima de todo: se leen aunque pasen por delante de la comanda
  if (tramo === 3) {
    const ida = prog(t, m.viaja, m.llega), vuelta = prog(t, m.regresa, m.recibe - .1);
    if (t > m.viaja && t < m.llega + .1) capsula(c, CABLE_T, ease.inOutSine(ida), X.pide.replace(/^pide\s*→\s*/, ""), 1 - prog(t, m.llega - .1, m.llega + .1));
    if (t > m.regresa && t < m.recibe) capsula(c, CABLE_T, 1 - ease.inOutSine(vuelta), X.recibe, 1, "#2c6b55");
    if (X.pide2) {
      // la segunda llamada va por el mismo cable, medio segundo atrás (su etiqueta abajo)
      const ida2 = prog(t, m.viaja + .45, m.llega + .45), vuelta2 = prog(t, m.regresa + .45, m.recibe2 - .1);
      if (t > m.viaja + .45 && t < m.llega + .55) capsula(c, CABLE_T, ease.inOutSine(ida2), X.pide2.replace(/^pide\s*→\s*/, ""), 1 - prog(t, m.llega + .35, m.llega + .55), COL.ACENTO, true);
      if (t > m.regresa + .45 && t < m.recibe2) capsula(c, CABLE_T, 1 - ease.inOutSine(vuelta2), X.recibe2, 1, "#2c6b55", true);
    }
    if (conMiga) {
      // Miga usa la misma toma al mismo tiempo
      const mi = prog(t, m.viaja + .5, m.llega + .5), mv = prog(t, m.regresa + .4, m.recibe + .3);
      if (t > m.viaja + .5 && t < m.llega + .6) capsula(c, CABLE_M, ease.inOutSine(mi), "", 1 - prog(t, m.llega + .4, m.llega + .6));
      if (t > m.regresa + .4 && t < m.recibe + .3) capsula(c, CABLE_M, 1 - ease.inOutSine(mv), "", 1);
    }
  }
  c.fillStyle = "rgba(237,234,227,0.85)"; c.font = fs(36, true); c.textAlign = "center"; c.textBaseline = "middle";
  c.fillText("Miga · WhatsApp", MAQ_M[0], 1352); c.fillText("tienda en línea", MAQ_T[0], 1352);
  c.restore();

  // ---- el teléfono (en pantalla): el chat de la tienda
  c.setTransform(1, 0, 0, 1, 0, 0);
  const msgs: Msg[] = [{ de: "cliente", txt: X.pregunta, t: m.msg, hora: X.hora },
    { de: "negocio", txt: X.respuesta, t: m.sale + 1, escribe: Math.max(.8, m.sale + 1 - m.puntos), hora: X.hora }];
  const vis = (1 - smooth(prog(t, m.mundo - .4, m.mundo + .4))) + smooth(prog(t, m.sale, m.sale + .8));
  const bzz = (t0: number) => (t > t0 && t < t0 + .5 ? Math.sin((t - t0) * 70) * .022 * (1 - (t - t0) / .5) : 0);
  const vib = bzz(m.msg) + bzz(m.msg + .75);
  const k1 = smooth(prog(t, .12, 2.82)), k2 = t < m.t2 ? smooth(prog(t, m.puntos + .3, m.mundo - .3)) : 1;
  const zT = lerp(lerp(1.62, 1.1, k1), 1, k2), cyT = lerp(lerp(600, 790, k1), 876, k2);
  const tx0 = 540 + 6 * vaiven(t, 6.1) + 900 * vib, ty0 = lerp(300, 870, vis) + 8 * vaiven(t, 4.7, 1);
  telefono(c, 540 + (tx0 - 540) * zT, 876 + (ty0 - cyT) * zT, lerp(.42, 1, vis) * zT, t, msgs,
    { alfa: .05 + .95 * vis, rot: .012 * vaiven(t, 5.3, 2) + vib, nombre: X.chat });

  // ---- letreros
  if (tramo === 1) {
    placa(c, t, X.p1, m.copia + .3, X.p2 ? m.cambia : m.vieja);
    if (X.p2) placa(c, t, X.p2, m.cambia + .3, m.vieja);
    placa(c, t, X.nuevo ? "la copia se queda vieja" : X.p3, m.vieja + .3, m.fin1 + 1);
  }
  if (tramo === 2) { placa(c, t, X.p4, m.enchufa + .4, m.ofrece); placa(c, t, X.p5, m.params > 0 ? m.params + .3 : m.ofrece + .8, m.fin2 + 1); }
  if (tramo === 3) {
    placa(c, t, X.p6, m.llega, m.recibe);
    if (m.otro > 0) placa(c, t, X.pOtro, m.otro + .2, m.riesgo);
    if (m.riesgo > 0) placa(c, t, X.pRiesgo, m.riesgo + .2, m.sale);
  }
  bordes(c);
  c.restore();
}
