// Reproduce una sesión de terminal grabada (asciicast v2 de `graba_pty.py`) en xterm.js y fotografía cada cambio.
//
//   node cast_cuadros.mjs <entrada.cast> <carpeta> [--fuente 20] [--escala 3] [--interlinea 1.3] [--paso 0.034]
//
// Deja <carpeta>/NNNN.png (solo cuando la pantalla cambió) e indice.json: tamaño de celda, cuadros con su tiempo
// real, las marcas de la grabación y el texto de cada cuadro (para ubicar palabras por fila y columna).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { abre, opciones } from "./captura_web.mjs";

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const o = opciones(process.argv.slice(2));
const [entrada, carpeta] = o._;
const fuente = +(o.fuente || 20), escala = +(o.escala || 3), interlinea = +(o.interlinea || 1.15), paso = +(o.paso || 0.034);

const lineas = fs.readFileSync(entrada, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
const cab = lineas[0];
// --filas N: la misma sesión en una ventana más alta, para que una salida larga no se salga por arriba.
if (o.filas) cab.height = +o.filas;
// --cols N: la misma sesión en una ventana más ancha (o angosta): los renglones largos dejan de partirse.
if (o.cols) cab.width = +o.cols;
let ev = lineas.slice(1);
// La captura termina en la marca "cierre"; una grabación vieja sin ella termina antes del `exit` final.
let fin = ev.findIndex((e) => e[1] === "m" && e[2] === "cierre");
if (fin < 0) { for (let i = ev.length - 1; i >= 0; i--) if (ev[i][1] === "o" && /exit/.test(ev[i][2])) { fin = i; break; } }
if (fin > 0) ev = ev.slice(0, fin);
const marcas = ev.filter((e) => e[1] === "m").map((e) => ({ t: e[0], nombre: e[2] }));
const salidas = ev.filter((e) => e[1] === "o");
const dur = ev.length ? ev[ev.length - 1][0] : 0;

fs.mkdirSync(carpeta, { recursive: true });
for (const f of fs.readdirSync(carpeta)) if (/^\d+\.png$/.test(f)) fs.unlinkSync(path.join(carpeta, f));

const { browser, page } = await abre({ ancho: 2400, alto: 2400, escala });
try {
  await page.goto(pathToFileURL(path.join(AQUI, "term.html")).href, { waitUntil: "load" });
  const caja = await page.evaluate((p) => window.monta(p), { cols: cab.width, filas: cab.height, fuente, interlinea });
  const cuadros = [];
  let i = 0, n = 0, previo = null;
  const clip = { x: caja.x, y: caja.y, width: Math.ceil(caja.w), height: Math.ceil(caja.h) };
  const foto = async (t) => {
    const texto = await page.evaluate(() => window.texto());
    const firma = JSON.stringify(texto) + (await page.evaluate(() => `${term.buffer.active.cursorX},${term.buffer.active.cursorY}`));
    if (firma === previo) return;
    previo = firma;
    const nombre = String(n++).padStart(4, "0") + ".png";
    await page.screenshot({ path: path.join(carpeta, nombre), clip });
    cuadros.push({ t: +t.toFixed(3), archivo: nombre, texto });
  };
  await foto(0);
  while (i < salidas.length) {
    // junta lo que cae dentro del mismo paso: un `cat` son decenas de trozos en un milisegundo
    const t0 = salidas[i][0];
    let datos = "";
    while (i < salidas.length && salidas[i][0] - t0 <= paso) datos += salidas[i++][2];
    await page.evaluate((s) => window.escribe(s), datos);
    await foto(t0);
  }
  const indice = { cast: path.basename(entrada), cols: cab.width, filas: cab.height, ancho: clip.width * escala, alto: clip.height * escala,
    celda: { w: (caja.w / cab.width) * escala, h: (caja.h / cab.height) * escala }, escala, dur: +dur.toFixed(3), marcas, cuadros };
  fs.writeFileSync(path.join(carpeta, "indice.json"), JSON.stringify(indice));
  console.log(`${path.basename(entrada)}: ${cuadros.length} cuadros, ${dur.toFixed(1)} s, ${indice.ancho}x${indice.alto} px, celda ${indice.celda.w.toFixed(1)}x${indice.celda.h.toFixed(1)}`);
} finally {
  await browser.close();
}
