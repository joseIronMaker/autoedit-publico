// Clase 3 · Herramientas: el modelo no ve tu código, ve la ficha.
// Paty pregunta por WhatsApp si le hacen un pastel para el domingo. La herramienta `levanta_pedido` es una CAJA de metal
// colgada sobre la máquina de escribir (el modelo): adentro está el código y el letrero de «domingo: cerrado». La caja se
// abre un momento para enseñarlo y se cierra; lo único que queda a la vista es la FICHA prendida al frente (nombre,
// descripción y parámetros). La máquina llena la llamada renglón por renglón, y cada parámetro sale del renglón de la
// ficha que le toca (un hilo los une mientras teclea).
//   · Ficha vaga («Pedido.», parámetros sin pista): la máquina ADIVINA → «pastel», «20 personas».
//   · Ficha clara («chico, mediano o grande», «día de la semana»): llena bien. La comanda sube por la ranura, la caja corre
//     su código y lo que devuelve sale escrito en el papel: «los domingos cerramos; propón el sábado o el lunes».
//   · El error también es para el modelo: con esa pista contesta, y la respuesta llega al teléfono.
//
// TRAMOS (entre uno y otro el video enseña la terminal; todo sale de t y de g.m, así que retoma solo):
//   1 · [0, cambia - .2]            el WhatsApp, la caja abierta (el código) y cerrada (la ficha), la llamada vaga: ADIVINÓ.
//   2 · [cambia - .3, error + 1.4]  la ficha clara, la llamada bien hecha, la comanda entra a la caja y sale con el error.
//   3 · [lee - .4, fin]             la máquina lee el error, contesta, y la respuesta llega al teléfono.
//
// MARCAS (g.m): msg entra abre cierra ficha llama1 adivino cambia llama2 lleva error lee contesta sale fin.
//   abre/cierra = la persiana de la caja sube/baja (0.5 s). ficha = la ficha vaga vuela y se prende al frente.
//   llamaN = la máquina empieza a teclear la llamada (nombre y luego un renglón por parámetro, con 0.2 s entre renglones).
//   cambia = se van la comanda y la ficha vagas; llega la clara (cambia+.6) y la comanda nueva (cambia+.5).
//   lleva = la comanda sube a la caja (0.6 s) y la caja se abre (lleva+.5); error = baja con lo que devolvió (1 s).
//   Opcionales: miga (la cámara se abre y aparece la máquina), puntos (la clienta ve «escribiendo…»), regresa (la cámara se
//   abre y vuelve despacio a la comanda: «el error regresa al modelo»).
//   g.cps_resp: letras por segundo de la respuesta (26 si no se da). txt.pista_resp: lo que se subraya en la respuesta.
//
// SONIDOS (para P.grafico(..., sonidos={...})):
//   maquina:  [[llama1, llama1 + dur(args1)], [llama2, llama2 + dur(args2)], [contesta, contesta + len(respuesta)/26]]
//             con dur(args) = (len(herramienta) + Σ len("campo: valor")) / 26 + 0.2 × len(args)
//   fichas:   [abre, cierra, lleva + .5, error + .2]        (la persiana de la caja)
//   tarjetas: [ficha + .6, cambia + 1.3]                    (la ficha se prende al frente)
//   sellos:   [adivino + .5]
//   vuelos:   [entra, ficha, cambia, cambia + .5, lleva, error, sale]
//   burbujas: [msg, sale + 1.3]
//
// TEXTOS (g.txt) que llena la corrida grabada; los de TXT0 son DE PRUEBA. `args1`/`args2` son pares [campo, valor] tal
// como los imprime la lección («campo: valor»); `params_*` son los parámetros de cada ficha con su pista.
import { clamp, ease, lerp, prog, smooth } from "../../kit";
import { aparece, bez, bordes, COL, Ctx, envuelve, fm, fs, maquina, mostrador, Msg, rr, sombra, telefono, vaiven } from "./mostrador";

export const DUR0 = 46;
const M0 = {
  msg: 0, entra: 3.4, abre: 5, cierra: 8, ficha: 8.6, llama1: 11.6, adivino: 15.8,
  cambia: 18.2, llama2: 22.4, lleva: 26.9, error: 28.9, lee: 31.2, contesta: 32.2, sale: 40.8, fin: 45.5,
};
const TXT0 = {                                                    // la corrida grabada del 29-nov-2026 (escena.py los relee del cast)
  pregunta: "Soy Paty. Apúntame un tres leches para 20 personas el domingo, porfa.",
  herramienta: "levanta_pedido",
  desc_vaga: "Pedido.",
  params_vaga: [["cliente", "string"], ["producto", "string"], ["tamano", "string"], ["dia", "string"]],
  desc_clara: "Levanta el pedido y le aparta lugar en el horno.",
  params_clara: [["cliente", "Nombre del cliente."], ["producto", "Como en el catálogo: \"chocolate\"."], ["tamano", "chico (10 personas), mediano (20) o grande (40)."], ["dia", "Día de la semana: \"sábado\"."]],
  args1: [["cliente", "Paty"], ["producto", "tres leches"], ["tamano", "20 personas"], ["dia", "domingo"]],
  malos1: ["tamano"],                                             // los valores que adivinó (se encierran)
  args2: [["cliente", "Paty"], ["producto", "tres leches"], ["tamano", "mediano"], ["dia", "domingo"]],
  error: "Error: los domingos cerramos: no se hornea ni se entrega. No se levantó nada. Propón otro día con lugar: lunes 30 nov o martes 1 dic.",
  pista: "lunes 30 nov o martes 1 dic",                           // lo que del error usa la respuesta
  pista_resp: "lunes 30 de noviembre",                            // cómo lo dice la respuesta (se subraya ahí)
  respuesta: "Hola Paty. Los domingos cerramos, no horneamos ni entregamos ese día. Te podemos agendar tu pastel mediano de tres leches para el lunes 30 de noviembre o el martes 1 de diciembre. ¿Te acomoda alguno de esos días?",
  codigo: [
    "try:", "    fecha = fecha_de(dia)", "    if cerrado(fecha):", "        return (\"Error: los domingos…",
    "    p = datos.producto(producto)", "    t = tamano_de(p, tamano)", "if lugares(fecha) <= 0:", "datos.anota(\"pedidos\", {",
  ],
  linea_error: 3,                                                 // el renglón del código donde se detiene
  dia: "DOMINGO", hora: "11:05", hora2: "11:06",
};


// ------------------------------------------------------------------ dónde está cada cosa (mundo = pantalla con z = 1)
const MAQ: [number, number] = [540, 1372];
const CAJA = { x: 150, y: 330, w: 780, h: 560 };                 // la herramienta; su ranura está en el borde de abajo
const CW = 620, FX = 540, FTOP = 396;                            // la ficha
const HW = 540, LINEA = 1128, TOPE = 868, LH = 44, CPS = 26, FT = 25;
const VERDE = "#2c6b55", AZUL = "#2c3e63";

type Par = [string, string];
type Pose = { x: number; top: number; s: number; rot: number; a: number };
const vuela = (a: Pose, b: Pose, u: number, alto = -160): Pose => {
  const k = ease.inOutCubic(clamp(u));
  const [x, top] = bez([[a.x, a.top], [a.x, a.top + alto], [b.x, b.top + alto], [b.x, b.top]], k);
  return { x, top, s: lerp(a.s, b.s, k), rot: lerp(a.rot, b.rot, k) + .1 * Math.sin(k * Math.PI), a: lerp(a.a, b.a, k) };
};
const hashf = (i: number, j: number) => { const s = Math.sin(i * 12.9898 + j * 78.233) * 43758.5453; return s - Math.floor(s); };

// ------------------------------------------------------------------ la ficha (lo único que el modelo ve de la herramienta)
type Ficha = { nombre: string; desc: string; params: Par[] };
function armaFicha(c: Ctx, F: Ficha) {
  c.save();
  c.font = fs(27, true); const desc = envuelve(c, F.desc, CW - 64);
  const yDesc = 174, yPar = yDesc + (desc.length - 1) * 33 + 40;
  const filas: { y: number; h: number; pista: string[]; nx: number }[] = [];
  let yy = yPar + 36;
  for (const [n, p] of F.params) {
    c.font = fm(23, true); const nx = c.measureText(n).width + 16;
    c.font = fs(25, true); const pista = envuelve(c, p, CW - 56 - nx);
    const h = 4 + pista.length * 31;
    filas.push({ y: yy, h, pista, nx }); yy += h + 6;
  }
  c.restore();
  return { desc, yDesc, yPar, filas, alto: yy + 10 };
}
/** La ficha: cartulina de fichero con su renglón rojo y su perforación. (x, top) = centro arriba; `sy` la pliega hacia
 *  arriba (bisagra en el clip) cuando la caja se abre. `luz` = renglón de parámetro que el modelo está leyendo. */
function ficha(c: Ctx, x: number, top: number, rot: number, alfa: number, sy: number, F: Ficha, luz: number, kLuz: number) {
  if (alfa <= .003) return;
  const L = armaFicha(c, F), H = L.alto;
  c.save(); c.globalAlpha *= alfa; c.translate(x, top); c.rotate(rot); c.scale(1, Math.max(.04, sy)); c.translate(-CW / 2, 0);
  sombra(c, 0, 0, CW, H, 10, .5, 4, 20, 6, 4);
  c.fillStyle = "#F1EBDC"; rr(c, 0, 0, CW, H, 10); c.fill();
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "rgba(255,255,255,0.2)"); g.addColorStop(1, "rgba(120,100,60,0.12)"); c.fillStyle = g; rr(c, 0, 0, CW, H, 10); c.fill();
  c.strokeStyle = "rgba(200,70,50,0.75)"; c.lineWidth = 3; c.beginPath(); c.moveTo(18, 46); c.lineTo(CW - 18, 46); c.stroke();
  c.strokeStyle = "rgba(60,90,140,0.18)"; c.lineWidth = 1.5;
  for (let ry = 116; ry < H - 20; ry += 33) { c.beginPath(); c.moveTo(18, ry); c.lineTo(CW - 18, ry); c.stroke(); }
  c.fillStyle = "#16171b"; c.beginPath(); c.arc(CW - 34, 30, 9, 0, 6.2832); c.fill();
  const et = (s: string, y: number) => { c.fillStyle = "rgba(28,30,36,0.55)"; c.font = fm(18, true); c.textAlign = "left"; c.textBaseline = "alphabetic"; c.fillText(s, 28, y); };
  et("FICHA DE LA HERRAMIENTA", 34);
  et("NOMBRE", 74); c.fillStyle = COL.TINTA; c.font = fm(28, true); c.fillText(F.nombre, 28, 108);
  et("DESCRIPCIÓN", 142); c.fillStyle = AZUL; c.font = fs(27, true); L.desc.forEach((l, j) => c.fillText(l, 30, L.yDesc + j * 33));
  et("PARÁMETROS", L.yPar);
  F.params.forEach(([n], j) => {
    const R = L.filas[j];
    if (j === luz && kLuz > .003) { c.save(); c.globalAlpha *= kLuz; c.fillStyle = "rgba(224,98,63,0.16)"; rr(c, 14, R.y - 27, CW - 28, R.h + 8, 8); c.fill(); c.fillStyle = COL.ACENTO; rr(c, 14, R.y - 27, 6, R.h + 8, 3); c.fill(); c.restore(); }
    c.fillStyle = COL.TINTA; c.font = fm(23, true); c.fillText(n, 28, R.y);
    c.fillStyle = AZUL; c.font = fs(25, true); R.pista.forEach((l, k) => c.fillText(l, 28 + R.nx, R.y + k * 31));
  });
  c.restore();
}
/** Dónde está el renglón j de la ficha en el mundo (sin rotación: la ficha está quieta cuando se lee). */
function renglonFicha(c: Ctx, F: Ficha, j: number, x: number, top: number): [number, number] {
  const L = armaFicha(c, F), R = L.filas[j];
  return R ? [x - CW / 2 + 14, top + R.y - 27 + (R.h + 8) / 2] : [x - CW / 2, top + 200];
}

// ------------------------------------------------------------------ la caja: la herramienta por dentro (código y letrero)
function caja(c: Ctx, t: number, abierta: number, corre: number, tCorre: number, X: any, alfa: number) {
  if (alfa <= .003) return;
  const { x, y, w, h } = CAJA, ix = x + 34, iy = y + 76, iw = w - 68, ih = h - 128;
  c.save(); c.globalAlpha *= alfa;
  sombra(c, x, y, w, h, 22, .55, 0, 26, 7, 6);
  const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, "#41454f"); g.addColorStop(.2, "#2c2f37"); g.addColorStop(1, "#1a1c21");
  c.fillStyle = g; rr(c, x, y, w, h, 22); c.fill();
  c.strokeStyle = "rgba(255,255,255,0.12)"; c.lineWidth = 2; rr(c, x + 2, y + 2, w - 4, h - 4, 20); c.stroke();
  for (const [rx, ry] of [[x + 20, y + 20], [x + w - 20, y + 20], [x + 20, y + h - 20], [x + w - 20, y + h - 20]]) { c.fillStyle = "#6d717b"; c.beginPath(); c.arc(rx, ry, 6, 0, 6.2832); c.fill(); }
  // adentro: la pared del fondo, el código y el letrero (se ven solo con la persiana arriba)
  c.save(); rr(c, ix, iy, iw, ih, 10); c.clip();
  c.fillStyle = "#101115"; c.fillRect(ix, iy, iw, ih);
  const luzIn = c.createRadialGradient(ix + iw * .4, iy + 40, 20, ix + iw * .4, iy + 40, 520);
  luzIn.addColorStop(0, `rgba(255,205,150,${.16 + .14 * corre})`); luzIn.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = luzIn; c.fillRect(ix, iy, iw, ih);
  const sx = ix + 22, sy0 = iy + 22, sw = 470, sh = ih - 44;
  c.fillStyle = COL.PAPEL; rr(c, sx, sy0, sw, sh, 6); c.fill();
  c.fillStyle = "rgba(28,30,36,0.5)"; c.font = fm(17, true); c.textAlign = "left"; c.textBaseline = "alphabetic"; c.fillText("herramientas.py · tu código", sx + 18, sy0 + 30);
  const cod: string[] = X.codigo, le = X.linea_error;
  const paso = corre > 0 ? Math.min(le, Math.floor((t - tCorre) / .26)) : -1;
  cod.forEach((ln, i) => {
    const yy = sy0 + 70 + i * 36;
    if (i === paso) { c.fillStyle = i === le && t > tCorre + le * .26 + .1 ? "rgba(224,98,63,0.3)" : "rgba(90,140,200,0.25)"; c.fillRect(sx + 8, yy - 26, sw - 16, 34); }
    c.fillStyle = i === le ? "#b8402a" : COL.TINTA; c.font = fm(21, i === le); c.fillText(ln, sx + 16, yy, sw - 26);
  });
  // el letrero colgado: «DOMINGO · CERRADO»
  const lx = ix + iw - 118, ly = iy + 70, sw2 = (.05 + .22 * corre * Math.exp(-Math.max(0, t - tCorre - 1.2) * 1.5)) * Math.sin(t * 3.1);
  c.strokeStyle = "#8b8e97"; c.lineWidth = 2; c.beginPath(); c.moveTo(lx - 40, iy); c.lineTo(lx - 40 + 80 * sw2, ly); c.moveTo(lx + 40, iy); c.lineTo(lx + 40 + 80 * sw2, ly); c.stroke();
  c.save(); c.translate(lx, ly); c.rotate(sw2 * .8);
  c.fillStyle = "#7a5134"; rr(c, -92, 0, 184, 104, 8); c.fill(); c.fillStyle = COL.PAPEL; rr(c, -82, 10, 164, 84, 5); c.fill();
  c.textAlign = "center"; c.fillStyle = COL.TINTA; c.font = fm(19, true); c.fillText(X.dia, 0, 40); c.fillStyle = "#b8402a"; c.font = fm(27, true); c.fillText("CERRADO", 0, 78);
  c.restore();
  // la persiana: baja desde arriba y tapa todo
  const baja = ih * (1 - abierta);
  if (baja > 1) {
    const pg = c.createLinearGradient(0, iy, 0, iy + baja); pg.addColorStop(0, "#3a3e47"); pg.addColorStop(1, "#272a31");
    c.fillStyle = pg; c.fillRect(ix, iy, iw, baja);
    for (let ry = iy + baja - 28; ry > iy; ry -= 28) { c.fillStyle = "rgba(0,0,0,0.35)"; c.fillRect(ix, ry, iw, 3); c.fillStyle = "rgba(255,255,255,0.06)"; c.fillRect(ix, ry + 3, iw, 2); }
    c.fillStyle = "#4a4e58"; c.fillRect(ix, iy + baja - 12, iw, 12);
  }
  c.restore();
  c.strokeStyle = "rgba(0,0,0,0.5)"; c.lineWidth = 4; rr(c, ix, iy, iw, ih, 10); c.stroke();
  // la placa con el nombre (arriba) y la ranura (abajo)
  c.fillStyle = "#c8b48a"; rr(c, x + w / 2 - 150, y + 10, 300, 36, 8); c.fill();
  c.fillStyle = "#3a3020"; c.font = fm(22, true); c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(X.herramienta, x + w / 2, y + 29, 280);
  c.fillStyle = "#050506"; rr(c, x + w / 2 - 300, y + h - 34, 600, 16, 8); c.fill();
  c.restore();
}

// ------------------------------------------------------------------ la comanda de esta clase: la pregunta y la llamada
type Fila = { k: "cli" | "nom" | "par" | "err" | "resp"; txt: string; val?: string; t: number; cps?: number };
type Lay = { f: Fila; y0: number; ls: string[]; h: number };
function tiemposLlamada(t0: number, nombre: string, args: Par[]) {
  const ts: number[] = []; let tt = t0 + nombre.length / CPS + .2;
  for (const [n, v] of args) { ts.push(tt); tt += (n.length + 2 + v.length) / CPS + .2; }
  return { ts, fin: tt - .2 };
}
function armaComanda(c: Ctx, filas: Fila[], t: number) {
  c.save(); c.font = fm(FT);
  const lays: Lay[] = []; let y = 92;
  for (const f of filas) {
    if (f.k !== "cli" && t < f.t) continue;
    if (f.k === "cli") { const ls = envuelve(c, f.txt, HW - 60); lays.push({ f, y0: y, ls, h: ls.length * LH + 18 }); y += ls.length * LH + 18; continue; }
    if (f.k === "err") { c.font = fm(23); const ls = envuelve(c, f.txt, HW - 90); c.font = fm(FT); const h = ls.length * 38 + 72; lays.push({ f, y0: y, ls, h }); y += h; continue; }
    const ls = f.k === "resp" ? envuelve(c, f.txt, HW - 60) : [f.txt];
    let h = (LH + (f.k === "nom" ? 10 : 0)) * smooth(prog(t, f.t - .05, f.t + .2));
    let acc = ls[0].length + 1;
    for (let j = 1; j < ls.length; j++) { const tj = f.t + acc / (f.cps ?? CPS); h += LH * smooth(prog(t, tj - .08, tj + .16)); acc += ls[j].length + 1; }
    lays.push({ f, y0: y, ls, h }); y += h;
  }
  c.restore();
  return { lays, alto: y + 10 };
}
function comanda3(c: Ctx, p: Pose, t: number, lays: Lay[], alto: number, num: string) {
  if (p.a <= .003) return;
  const H = Math.max(alto + 60, 300);
  c.save(); c.globalAlpha *= p.a; c.translate(p.x, p.top); c.rotate(p.rot); c.scale(p.s, p.s); c.translate(-HW / 2, 0);
  sombra(c, 0, 0, HW, H, 6, .45, 6, 22, 6, 4);
  c.fillStyle = COL.PAPEL; c.beginPath(); c.moveTo(0, 14); for (let i = 0; i <= 20; i++) c.lineTo(i * HW / 20, i % 2 ? 4 : 14); c.lineTo(HW, H); c.lineTo(0, H); c.closePath(); c.fill();
  const pg = c.createLinearGradient(0, 0, 0, H); pg.addColorStop(0, "rgba(255,255,255,0.18)"); pg.addColorStop(1, "rgba(120,100,60,0.12)"); c.fillStyle = pg; c.fill();
  c.strokeStyle = "rgba(200,80,60,0.35)"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(22, 30); c.lineTo(22, H - 10); c.stroke();
  c.textBaseline = "alphabetic"; c.textAlign = "left"; c.fillStyle = COL.TINTA; c.font = fm(22, true); c.fillText("COMANDA", 36, 60);
  c.textAlign = "right"; c.fillStyle = COL.ACENTO; c.fillText(num, HW - 26, 60); c.textAlign = "left";
  for (const L of lays) {
    const f = L.f, b = L.y0 + 32;
    const n = Math.floor((t - f.t) * (f.cps ?? CPS));
    if (f.k === "cli") { c.fillStyle = COL.TINTA; c.font = fm(FT); L.ls.forEach((l, j) => c.fillText(l, 36, b + j * LH)); }
    else if (f.k === "nom") { c.strokeStyle = "rgba(60,70,90,0.2)"; c.setLineDash([6, 8]); c.beginPath(); c.moveTo(30, L.y0); c.lineTo(HW - 24, L.y0); c.stroke(); c.setLineDash([]); c.fillStyle = COL.ACENTO; c.font = fm(FT, true); c.fillText(f.txt.slice(0, n), 36, b + 10); }
    else if (f.k === "par") {
      const s = `${f.txt}: `, v = f.val ?? "";
      c.font = fm(FT); c.fillStyle = AZUL; c.fillText(s.slice(0, n), 64, b);
      const nv = n - s.length; if (nv > 0) { const wx = c.measureText(s).width; c.fillStyle = "#c4502f"; c.font = fm(FT, true); c.fillText(v.slice(0, nv), 64 + wx, b); }
    } else if (f.k === "err") {
      const k = smooth(prog(t, f.t, f.t + .15));
      c.save(); c.globalAlpha *= k;
      c.strokeStyle = VERDE; c.lineWidth = 3.5; rr(c, 34, L.y0 + 12, HW - 62, L.h - 22, 8); c.stroke();
      c.fillStyle = VERDE; c.font = fm(18, true); c.fillText("LA HERRAMIENTA DEVUELVE", 52, L.y0 + 42);
      c.font = fm(23); L.ls.forEach((l, j) => { c.fillStyle = j === 0 && l.startsWith("Error") ? "#b8402a" : VERDE; c.fillText(l, 52, L.y0 + 80 + j * 38); });
      c.restore();
    } else if (f.k === "resp") {
      c.fillStyle = COL.TINTA; c.font = fm(FT); let r = n; L.ls.forEach((l, j) => { if (r > 0) c.fillText(l.slice(0, r), 36, b + j * LH); r -= l.length + 1; });
    }
  }
  c.restore();
}
/** Mundo de un punto de la comanda (sin rotación: la comanda está en el rodillo cuando se marca algo). */
const enMundo = (p: Pose, lx: number, ly: number): [number, number] => [p.x + (lx - HW / 2) * p.s, p.top + ly * p.s];
function ubicaTexto(c: Ctx, L: Lay, sub: string, font: string, x0: number, base: number, lh: number) {
  if (!sub) return null;
  const k = L.f.txt.indexOf(sub); if (k < 0) return null;
  let j = 0, ini = 0; while (j + 1 < L.ls.length && ini + L.ls[j].length + 1 <= k) { ini += L.ls[j].length + 1; j++; }
  c.save(); c.font = font; const x = x0 + c.measureText(L.ls[j].slice(0, k - ini)).width; const w = c.measureText(L.ls[j].slice(k - ini, k - ini + sub.length)).width; c.restore();
  return { x, y: base + j * lh, w };
}

export function a03(c: Ctx, t: number, g: any) {
  const m: Record<string, number> = { ...M0, ...(g.m ?? {}) }, X = { ...TXT0, ...(g.txt ?? {}) };
  const CPS_R: number = g.cps_resp ?? CPS;                             // la respuesta puede teclearse más rápido (va al ritmo de la voz)
  const miga = m.miga ?? m.entra - 1.4, puntos = m.puntos ?? Math.min(2.3, Math.max(.6, miga - .5));   // opcionales
  const args1: Par[] = X.args1, args2: Par[] = X.args2;
  const T1 = tiemposLlamada(m.llama1, X.herramienta, args1), T2 = tiemposLlamada(m.llama2, X.herramienta, args2);
  const filasDe = (args: Par[], tl: number, TT: { ts: number[] }, extra: Fila[]): Fila[] => [
    { k: "cli", txt: X.pregunta, t: -1 }, { k: "nom", txt: X.herramienta, t: tl },
    ...args.map(([n, v], j) => ({ k: "par" as const, txt: n, val: v, t: TT.ts[j] })), ...extra,
  ];
  const filas1 = filasDe(args1, m.llama1, T1, []);
  const filas2 = filasDe(args2, m.llama2, T2, [{ k: "err", txt: X.error, t: m.error }, { k: "resp", txt: X.respuesta, t: m.contesta, cps: CPS_R }]);
  const C1 = armaComanda(c, filas1, t), C2 = armaComanda(c, filas2, t);

  // ---- poses de las dos comandas
  const rodDe = (alto: number): Pose => ({ x: 540, top: Math.min(TOPE, LINEA - alto), s: 1, rot: 0, a: 1 });
  const tel: Pose = { x: 540, top: 700, s: .3, rot: -.05, a: 0 };
  const p1: Pose = t < m.entra ? tel : t < m.entra + 1.2 ? vuela(tel, rodDe(armaComanda(c, filas1, m.entra + 1.2).alto), prog(t, m.entra, m.entra + 1.2), -80)
    : t < m.cambia ? rodDe(C1.alto) : vuela(rodDe(C1.alto), { x: -380, top: 980, s: .8, rot: -.6, a: 0 }, prog(t, m.cambia, m.cambia + .9), -60);
  const A0 = armaComanda(c, filas2, m.error - .01).alto, He = armaComanda(c, filas2, m.error + .01).alto - A0, D = LINEA - (CAJA.y + CAJA.h) + He + 40;
  let p2: Pose;
  const e2 = m.cambia + .5;
  if (t < e2) p2 = tel;
  else if (t < e2 + 1.2) p2 = vuela({ ...tel, x: 540, top: 120 }, rodDe(armaComanda(c, filas2, e2 + 1.2).alto), prog(t, e2, e2 + 1.2), -40);
  else if (t < m.lleva) p2 = rodDe(C2.alto);
  else if (t < m.error) p2 = { ...rodDe(A0), top: LINEA - A0 - D * ease.inOutCubic(prog(t, m.lleva, m.lleva + .6)) };
  else if (t < m.sale) { const k = ease.inOutCubic(prog(t, m.error, m.error + 1)); p2 = { ...rodDe(C2.alto), top: lerp(LINEA - A0 - D, rodDe(C2.alto).top, k) }; }
  else p2 = vuela(rodDe(C2.alto), { x: 540, top: 760, s: .25, rot: 0, a: 0 }, prog(t, m.sale, m.sale + 1.2), -120);

  // ---- cámara
  // El arranque no se queda quieto: de cerca del mensaje se aleja, se acerca a los «escribiendo…» y se abre cuando la voz
  // nombra a Miga (aparece la máquina); luego baja hacia ella.
  type K = [number, number, number, number, number];
  const CAM: K[] = [                                                            // t, duración, z, x, y
    [0, 0, 1.62, 540, 600], [.12, Math.min(2.7, Math.max(.6, miga - .3)), 1.1, 540, 790],
    ...(miga > 4.5 ? [[2.9, miga - 2.9, 1.2, 610, 790]] as K[] : []),
    [miga, Math.min(2, m.entra - miga), 1, 540, 900],
    ...(m.entra - miga > 3 ? [[miga + 2, m.entra - miga - 2, 1.06, 545, 960]] as K[] : []),
    [m.entra, 1.2, 1.28, 540, 1010], [m.abre - .2, 1, 1.22, 540, 640], [m.ficha + .2, 1, 1.42, 540, 650],
    [m.llama1 - .4, .9, 1.26, 540, 900], [m.adivino - .2, .6, 1.32, 540, 1010],
    [m.cambia, .7, 1.08, 540, 820], [m.cambia + 1.5, .9, 1.42, 540, 660],
    [m.llama2 - .4, .9, 1.26, 540, 900], [m.lleva, .8, 1.18, 540, 760], [m.error + .2, .9, 1.3, 540, 1000],
    [m.lee - .2, .6, 1.36, 540, 1035],
    ...(m.regresa !== undefined ? [[m.regresa, 1.6, 1.08, 540, 930], [m.regresa + 1.6, 3.2, 1.3, 540, 1040]] as K[] : []),
    [m.sale, 1.3, 1, 540, 870],
  ];
  let z = 1, cx = 540, cy = 870;
  for (const [t0, d, zz, xx, yy] of CAM) { const k = d ? smooth(prog(t, t0, t0 + d)) : t >= t0 ? 1 : 0; z = lerp(z, zz, k); cx = lerp(cx, xx, k); cy = lerp(cy, yy, k); }
  z *= 1 + .012 * vaiven(t, 7.3); cx += 8 * vaiven(t, 9.1, 1); cy += 10 * vaiven(t, 11.3, 2);

  c.save();
  c.beginPath(); c.rect(0, 290, 1080, 1172); c.clip();
  mostrador(c, t, 1, 540, 820);
  c.setTransform(z, 0, 0, z, 540 - cx * z, 876 - cy * z);
  const apaga = 1 - smooth(prog(t, m.sale + .2, m.sale + 1));

  // ---- las comandas (van primero: la caja las tapa arriba y la máquina abajo)
  c.save(); c.beginPath(); c.rect(-2000, CAJA.y + 30, 5000, 3000); c.clip();          // lo que entra a la caja no sale por arriba
  comanda3(c, p1, t, C1.lays, C1.alto, "Nº 0420");
  comanda3(c, p2, t, C2.lays, C2.alto, "Nº 0421");
  c.restore();

  // ---- la caja: abierta al principio (el código) y mientras corre la llamada buena
  const ventana = (a: number, b: number) => smooth(prog(t, a, a + .5)) * (1 - smooth(prog(t, b, b + .5)));
  const abierta = Math.max(ventana(m.abre, m.cierra), ventana(m.lleva + .5, m.error + .2));
  const corre = ventana(m.lleva + .5, m.error + .2);
  caja(c, t, abierta, corre, m.lleva + .9, X, aparece(t, m.entra + .4, .6) * apaga);

  // ---- las fichas: la vaga (hasta `cambia`) y la clara
  const Fv: Ficha = { nombre: X.herramienta, desc: X.desc_vaga, params: X.params_vaga }, Fc: Ficha = { nombre: X.herramienta, desc: X.desc_clara, params: X.params_clara };
  const leyendo = (args: Par[], TT: { ts: number[]; fin: number }) => {
    for (let j = args.length - 1; j >= 0; j--) if (t >= TT.ts[j] - .15) return { j, k: 1 - smooth(prog(t, (TT.ts[j + 1] ?? TT.fin + .5) - .1, (TT.ts[j + 1] ?? TT.fin + .5) + .15)) };
    return { j: -1, k: 0 };
  };
  const l1 = t < m.cambia ? leyendo(args1, T1) : { j: -1, k: 0 }, l2 = t > m.llama2 - .5 ? leyendo(args2, T2) : { j: -1, k: 0 };
  const vIn = ease.outCubic(prog(t, m.ficha, m.ficha + .7)), vOut = ease.inCubic(prog(t, m.cambia, m.cambia + .7));
  ficha(c, lerp(1500, FX, vIn) + lerp(0, -1100, vOut), FTOP + lerp(-120, 0, vIn) + 160 * vOut, lerp(.5, -.02, vIn) - .5 * vOut, vIn * (1 - vOut), 1, Fv, l1.j, l1.k);
  const cIn = ease.outCubic(prog(t, m.cambia + .6, m.cambia + 1.3));
  const fy = FTOP + lerp(-120, 0, cIn), fx = lerp(1500, FX, cIn);
  ficha(c, fx, fy, lerp(.5, .015, cIn), cIn * apaga, 1 - .96 * corre, Fc, l2.j, l2.k);
  // el clip que la sostiene
  if (vIn > .5 || cIn > .5) { c.fillStyle = "#9aa0aa"; rr(c, FX - 50, FTOP - 22, 100, 34, 8); c.fill(); c.fillStyle = "#5d616b"; rr(c, FX - 36, FTOP - 14, 72, 10, 4); c.fill(); }

  // ---- hilos: el renglón de la ficha que se está leyendo → el renglón de la comanda que se está escribiendo
  const hilo = (F: Ficha, p: Pose, lays: Lay[], l: { j: number; k: number }, fxx: number, fyy: number) => {
    if (l.j < 0 || l.k <= .003) return;
    const L = lays.filter((q) => q.f.k === "par")[l.j]; if (!L) return;
    const [ax, ay] = renglonFicha(c, F, l.j, fxx, fyy), [bx, by] = enMundo(p, 50, L.y0 + 24);
    c.save(); c.globalAlpha = l.k; c.strokeStyle = COL.ACENTO; c.lineWidth = 4; c.setLineDash([3, 12]); c.lineDashOffset = -t * 40; c.lineCap = "round";
    c.beginPath(); c.moveTo(ax, ay); c.bezierCurveTo(ax - 90, ay + 40, bx - 110, by - 60, bx, by); c.stroke(); c.setLineDash([]);
    c.fillStyle = COL.ACENTO; c.beginPath(); c.arc(ax, ay, 7, 0, 6.2832); c.fill(); c.beginPath(); c.arc(bx, by, 7, 0, 6.2832); c.fill();
    c.restore();
  };
  hilo(Fv, p1, C1.lays, l1, FX, FTOP);
  hilo(Fc, p2, C2.lays, l2, fx, fy);

  // ---- la llamada vaga: se encierran los valores adivinados y cae el sello
  if (t > m.adivino && t < m.cambia + .9) {
    const a = 1 - smooth(prog(t, m.cambia, m.cambia + .5));
    c.save(); c.globalAlpha = a;
    C1.lays.filter((L) => L.f.k === "par" && (X.malos1 as string[]).includes(L.f.txt)).forEach((L, i) => {
      c.font = fm(FT); const x0 = 64 + c.measureText(`${L.f.txt}: `).width; c.font = fm(FT, true); const w = c.measureText(L.f.val ?? "").width;
      const [ex, ey] = enMundo(p1, x0 + w / 2, L.y0 + 24), k = smooth(prog(t, m.adivino + i * .25, m.adivino + i * .25 + .35));
      c.strokeStyle = "#c0392b"; c.lineWidth = 4; c.beginPath(); c.ellipse(ex, ey, w / 2 + 16, 25, -.04, -1.6, -1.6 + 6.2832 * k); c.stroke();
    });
    const ks = ease.outCubic(prog(t, m.adivino + .5, m.adivino + .68));
    if (ks > 0) {
      // a la derecha del primer parámetro (el nombre del cliente es corto): no tapa ningún valor; el adivinado va encerrado
      const L = C1.lays.find((q) => q.f.k === "par"), [sx, sy] = L ? enMundo(p1, HW - 112, L.y0 - 4) : [700, 1000];
      c.translate(sx, sy); c.rotate(-.16); const e = 1.6 - .6 * ks; c.scale(e, e); c.globalAlpha *= ks * .9;
      c.strokeStyle = "#c0392b"; c.lineWidth = 6; rr(c, -120, -40, 240, 80, 10); c.stroke(); c.lineWidth = 2; rr(c, -110, -31, 220, 62, 7); c.stroke();
      c.fillStyle = "#c0392b"; c.font = fm(40, true); c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("ADIVINÓ", 0, 3);
      c.fillStyle = "rgba(236,230,216,0.6)"; for (let q = 0; q < 22; q++) { c.beginPath(); c.arc((hashf(q, 3) - .5) * 230, (hashf(3, q) - .5) * 70, 1 + 2.5 * hashf(q, 9), 0, 6.2832); c.fill(); }
    }
    c.restore();
  }
  // ---- la llamada buena: una palomita por renglón bien lleno
  if (t > m.llama2 && t < m.lleva + .4) {
    const a = 1 - smooth(prog(t, m.lleva, m.lleva + .4));
    C2.lays.filter((L) => L.f.k === "par").forEach((L, j) => {
      const tj = (T2.ts[j + 1] ?? T2.fin + .2) - .1, k = smooth(prog(t, tj, tj + .25)); if (k <= 0) return;
      c.font = fm(FT); const x0 = 64 + c.measureText(`${L.f.txt}: `).width; c.font = fm(FT, true); const w = c.measureText(L.f.val ?? "").width;
      const [ex, ey] = enMundo(p2, x0 + w + 26, L.y0 + 22);
      c.save(); c.globalAlpha = a; c.strokeStyle = VERDE; c.lineWidth = 5; c.lineCap = "round"; c.lineJoin = "round";
      c.beginPath(); c.moveTo(ex - 10, ey); const u = clamp(k * 2); c.lineTo(ex - 10 + 8 * u, ey + 9 * u); if (k > .5) { const v = (k - .5) * 2; c.lineTo(ex - 2 + 16 * v, ey + 9 - 22 * v); } c.stroke(); c.restore();
    });
  }
  // ---- el error trae la pista: se subraya, y la respuesta la repite
  const subraya = (L: Lay | undefined, font: string, x0: number, base: number, lh: number, t0: number, sub: string = X.pista) => {
    if (!L || t < t0) return; const u = ubicaTexto(c, L, sub, font, x0, base, lh); if (!u) return;
    const [ax, ay] = enMundo(p2, u.x, u.y + 9), k = smooth(prog(t, t0, t0 + .5)) * apaga;
    c.save(); c.strokeStyle = COL.ACENTO; c.lineWidth = 4; c.lineCap = "round"; c.beginPath(); c.moveTo(ax, ay); c.lineTo(ax + u.w * p2.s * k, ay); c.stroke(); c.restore();
  };
  const Le = C2.lays.find((L) => L.f.k === "err"), Lr = C2.lays.find((L) => L.f.k === "resp");
  if (Le) subraya(Le, fm(23), 52, Le.y0 + 80, 38, m.lee);
  const pr: string = X.pista_resp ?? X.pista;
  if (Lr) { const k = Lr.f.txt.indexOf(pr); subraya(Lr, fm(FT), 36, Lr.y0 + 32, LH, m.contesta + (k < 0 ? 0 : (k + pr.length) / CPS_R), pr); }

  // ---- la máquina de escribir (tapa la parte baja de las comandas)
  const golpes: [number, number][] = [[m.llama1, T1.fin], [m.llama2, T2.fin], [m.contesta, m.contesta + X.respuesta.length / CPS_R]];
  maquina(c, MAQ[0], MAQ[1], 1, t, { golpes, alfa: aparece(t, Math.min(m.entra - .2, miga + .5), .6) * apaga });

  // ---- el teléfono
  // Mientras tanto, la clienta ve «escribiendo…»; al llegar el mensaje, el teléfono vibra dos veces sobre el mostrador.
  const llega = m.sale + 1.3;
  const msgs: Msg[] = [{ de: "cliente", txt: X.pregunta, t: m.msg, hora: X.hora },
                       { de: "negocio", txt: X.respuesta, t: llega, escribe: clamp(llega - puntos, .9, 1e4), hora: X.hora2 }];
  const fueraTel = smooth(prog(t, m.entra, m.entra + 1)) * (1 - smooth(prog(t, m.sale, m.sale + 1)));
  const bzz = (t0: number) => (t > t0 && t < t0 + .5 ? Math.sin((t - t0) * 70) * .022 * (1 - (t - t0) / .5) : 0);
  const vib = bzz(m.msg) + bzz(m.msg + .75);
  telefono(c, 540 + 900 * vib, lerp(870, 300, fueraTel), lerp(1, .45, fueraTel), t, msgs, { alfa: 1 - fueraTel, rot: vib });

  // ---- letreros en pantalla
  c.setTransform(1, 0, 0, 1, 0, 0);
  const izq = t > m.cambia + .6 ? "ficha clara" : t > m.ficha + .3 ? "ficha vaga" : "";
  if (izq && t < m.sale) { c.save(); c.globalAlpha = aparece(t, m.ficha + .3) * (1 - smooth(prog(t, m.cambia, m.cambia + .3)) + smooth(prog(t, m.cambia + .6, m.cambia + .9))) * (1 - smooth(prog(t, m.sale - .3, m.sale))); c.font = fs(44, true); const w = c.measureText(izq).width; c.fillStyle = "rgba(10,11,14,0.86)"; rr(c, 36, 1352, w + 42, 66, 14); c.fill(); c.fillStyle = COL.ACENTO; c.textAlign = "left"; c.fillText(izq, 56, 1400); c.restore(); }
  const nota = (txt: string, t0: number, t1: number) => {
    if (t <= t0 || t >= t1) return;
    const k = aparece(t, t0, .3) * (1 - smooth(prog(t, t1 - .3, t1)));
    c.save(); c.globalAlpha = k; c.font = fs(40, true); const w = c.measureText(txt).width;
    c.fillStyle = "rgba(10,11,14,0.86)"; rr(c, 1030 - w - 28, 1352 + (1 - k) * 10, w + 44, 66, 14); c.fill();
    c.fillStyle = COL.LUZ; c.textAlign = "right"; c.fillText(txt, 1026, 1400 + (1 - k) * 10); c.restore();
  };
  nota("adentro: tu código", m.abre + .5, m.cierra);
  nota("el modelo solo ve la ficha", m.ficha + .9, m.llama1 - .2);
  nota("la ficha no decía qué poner", m.adivino + .8, m.cambia);
  nota("misma herramienta, otra ficha", m.cambia + 1.4, m.llama2 - .2);
  nota("el error también lo lee el modelo", m.error + 1, m.sale);
  bordes(c);
  c.restore();
}
