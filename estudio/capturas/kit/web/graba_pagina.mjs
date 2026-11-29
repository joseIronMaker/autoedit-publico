// Graba en video una página REAL mientras se le mandan teclas, clics y desplazamientos de verdad.
//
//   node graba_pagina.mjs <url> <salida.webm> --guion <archivo.json> [--ancho 1280] [--alto 720] [--escala 1.5] [--fps 30]
//
// El guion es una lista de pasos: {"espera": ms} · {"baja": "ArrowRight"} · {"sube": "ArrowRight"} ·
// {"pulsa": "Digit1", "ms": 150} · {"clic": [x, y]} · {"clic_en": "selector css"} · {"rueda": px, "ms": 600} ·
// {"marca": "nombre"} (deja la hora del paso en <salida>.json para sincronizar después).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { abre, opciones } from "./captura_web.mjs";

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const FFMPEG = path.resolve(AQUI, "../../../../.venv/bin/ffmpeg");
const o = opciones(process.argv.slice(2));
const [url, salida] = o._;
const guion = JSON.parse(fs.readFileSync(o.guion, "utf8"));
const duerme = (ms) => new Promise((r) => setTimeout(r, ms));

const { browser, page } = await abre({ ancho: o.ancho || 1280, alto: o.alto || 720, escala: o.escala || 1.5 });
try {
  await page.goto(url, { waitUntil: "networkidle0", timeout: 60000 });
  await duerme(500);
  const rec = await page.screencast({ path: salida, ffmpegPath: FFMPEG, fps: +(o.fps || 30), quality: 18 });
  const t0 = Date.now(), marcas = [];
  for (const p of guion) {
    if (p.espera !== undefined) await duerme(p.espera);
    else if (p.baja) await page.keyboard.down(p.baja);
    else if (p.sube) await page.keyboard.up(p.sube);
    else if (p.pulsa) { await page.keyboard.down(p.pulsa); await duerme(p.ms || 150); await page.keyboard.up(p.pulsa); }
    else if (p.clic) await page.mouse.click(p.clic[0], p.clic[1]);
    else if (p.clic_en) await page.click(p.clic_en);
    else if (p.rueda !== undefined) {
      const pasos = Math.max(1, Math.round((p.ms || 600) / 16));
      for (let i = 0; i < pasos; i++) { await page.mouse.wheel({ deltaY: p.rueda / pasos }); await duerme(16); }
    } else if (p.marca) marcas.push({ t: (Date.now() - t0) / 1000, nombre: p.marca });
  }
  await rec.stop();
  fs.writeFileSync(salida.replace(/\.\w+$/, ".json"), JSON.stringify({ url, dur: (Date.now() - t0) / 1000, marcas }));
  console.log(`grabado ${salida} (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
} finally {
  await browser.close();
}
