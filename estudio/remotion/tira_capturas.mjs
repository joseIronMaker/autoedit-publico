// Cuadros sueltos de un capítulo de capturas, sin hacer el video:
//   ENTRADA=src/pordentro/p01/index.ts node tira_capturas.mjs P01 salida.jpg <cols> <ancho de cada cuadro> t1 t2 t3...
// Igual que tira.mjs, pero con el navegador que Remotion descarga (en esta máquina no hay /usr/bin/google-chrome)
// y con el tamaño del cuadro a elegir: para leer una terminal hace falta verla grande.
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
const [comp, salida, cols, ancho, ...tiempos] = process.argv.slice(2);
const entrada = path.resolve(process.env.ENTRADA ?? "src/index.ts");
// El empaquetador COPIA la carpeta pública entera a /tmp en cada llamada y nadie la borraba: ~900 MB por hoja. Con varios
// agentes sacando hojas a la vez, eso llenó el disco C: (donde crece el disco virtual de WSL) y Windows tumbó la máquina
// virtual dos veces el 29-nov-2026. Ahora la carpeta pública es una mínima, con enlaces solo a lo que usa ESTA pieza, y el
// paquete se borra al terminar, pase lo que pase.
let publicDir = path.resolve("public"), pubTmp = null;
const planos = path.join(path.dirname(entrada), "planos.json");
if (fs.existsSync(planos)) {
  const usados = new Set(JSON.parse(fs.readFileSync(planos, "utf8")).planos.map((p) => p.src.split("/").slice(0, 2).join("/")));
  pubTmp = fs.mkdtempSync(path.join(os.tmpdir(), "tira_pub_"));
  for (const u of usados) {
    fs.mkdirSync(path.join(pubTmp, path.dirname(u)), { recursive: true });
    fs.symlinkSync(path.resolve("public", u), path.join(pubTmp, u));
  }
  publicDir = pubTmp;
} else if (!entrada.includes(`${path.sep}pordentro${path.sep}`)) {
  // Una pieza dibujada por código no lee nada de `public` (solo `src/pordentro` usa staticFile): se le pasa una carpeta
  // vacía. Sin esto el empaquetador copiaba los 860 MB de capturas para una hoja que no usa ninguna.
  pubTmp = fs.mkdtempSync(path.join(os.tmpdir(), "tira_pub_"));
  publicDir = pubTmp;
}
const serveUrl = await bundle({ entryPoint: entrada, publicDir });
const limpia = () => { for (const d of [serveUrl, pubTmp]) if (d && d.startsWith(os.tmpdir())) fs.rmSync(d, { recursive: true, force: true }); };
process.on("exit", limpia);
process.on("SIGINT", () => process.exit(130));
process.on("SIGTERM", () => process.exit(143));
const browser = await openBrowser("chrome", { chromiumOptions: {} });
const composition = await selectComposition({ serveUrl, id: comp, puppeteerInstance: browser });
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tira_"));
const ini = Date.now();
let i = 0;
for (const t of tiempos) {
  const frame = Math.min(composition.durationInFrames - 1, Math.round(Number(t) * composition.fps));
  await renderStill({ composition, serveUrl, frame, output: `${dir}/f${String(i++).padStart(3, "0")}.jpg`, imageFormat: "jpeg", jpegQuality: 90, puppeteerInstance: browser });
}
await browser.close({ silent: true });
console.log(`${tiempos.length} cuadros, ${((Date.now() - ini) / tiempos.length / 1000).toFixed(2)} s/cuadro, dur ${(composition.durationInFrames / composition.fps).toFixed(1)} s`);
const filas = Math.ceil(tiempos.length / Number(cols));
execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", "1", "-i", `${dir}/f%03d.jpg`, "-vf", `scale=${ancho}:-2,tile=${cols}x${filas}:padding=4:color=0x555555`, "-frames:v", "1", "-q:v", "3", salida]);
fs.rmSync(dir, { recursive: true });
