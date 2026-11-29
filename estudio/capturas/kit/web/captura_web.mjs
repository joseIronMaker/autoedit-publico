// Capturas de páginas REALES con Chrome sin ventana (el mismo binario que usa Remotion).
//
//   node captura_web.mjs foto  <url> <salida.png> [--ancho 540] [--alto 960] [--escala 2] [--completa] [--espera 800] [--selector css] [--oscuro]
//   node captura_web.mjs serie <url> <carpeta>    [--cada 10] [--alto-tope <archivo>] ...   una foto cada N s hasta que exista <archivo>
//
// `serie` deja <carpeta>/<epoch>.png y <carpeta>/indice.jsonl (hora real de cada foto): con eso se arma el
// timelapse de un tablero vivo sin inventar ningún cuadro.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const AQUI = path.dirname(fileURLToPath(import.meta.url));
export const CHROME = path.resolve(AQUI, "../../../remotion/node_modules/.remotion/chrome-headless-shell/linux64/chrome-headless-shell-linux64/chrome-headless-shell");

export function opciones(argv) {
  const o = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--")) {
      const k = a.slice(2);
      const v = argv[i + 1] !== undefined && !argv[i + 1].startsWith("--") ? argv[++i] : true;
      o[k] = v;
    } else o._.push(a);
  }
  return o;
}

export async function abre(o = {}) {
  const browser = await puppeteer.launch({
    executablePath: CHROME, headless: "shell",
    args: ["--no-sandbox", "--hide-scrollbars", "--force-color-profile=srgb", "--font-render-hinting=none", "--disable-lcd-text"],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: +(o.ancho || 540), height: +(o.alto || 960), deviceScaleFactor: +(o.escala || 2) });
  if (o.oscuro) await page.emulateMediaFeatures([{ name: "prefers-color-scheme", value: "dark" }]);
  return { browser, page };
}

async function foto(page, o, salida) {
  if (o.selector) {
    const el = await page.$(o.selector);
    if (!el) throw new Error("no encontré " + o.selector);
    await el.screenshot({ path: salida });
  } else {
    await page.screenshot({ path: salida, fullPage: !!o.completa });
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const o = opciones(process.argv.slice(2));
  const [modo, url, salida] = o._;
  const { browser, page } = await abre(o);
  try {
    if (modo === "foto") {
      await page.goto(url, { waitUntil: "networkidle0", timeout: 60000 });
      await new Promise((r) => setTimeout(r, +(o.espera || 800)));
      if (o.js) await page.evaluate(o.js);
      await foto(page, o, salida);
      const dim = await page.evaluate(() => ({ w: document.documentElement.scrollWidth, h: document.documentElement.scrollHeight }));
      console.log(`foto ${salida} (página ${dim.w}x${dim.h} css)`);
    } else if (modo === "serie") {
      fs.mkdirSync(salida, { recursive: true });
      const cada = +(o.cada || 10) * 1000;
      const tope = o["alto-tope"];
      await page.goto(url, { waitUntil: "networkidle0", timeout: 60000 });
      let n = 0;
      for (;;) {
        const t = Date.now();
        try {
          await page.reload({ waitUntil: "networkidle0", timeout: 30000 });
          await new Promise((r) => setTimeout(r, +(o.espera || 600)));
          const nombre = `${Math.round(t / 1000)}.png`;
          await foto(page, o, path.join(salida, nombre));
          fs.appendFileSync(path.join(salida, "indice.jsonl"), JSON.stringify({ t: t / 1000, archivo: nombre }) + "\n");
          n++;
        } catch (e) {
          fs.appendFileSync(path.join(salida, "errores.log"), `${new Date().toISOString()} ${e.message}\n`);
        }
        if (tope && fs.existsSync(tope)) break;
        await new Promise((r) => setTimeout(r, Math.max(500, cada - (Date.now() - t))));
      }
      console.log(`serie: ${n} fotos en ${salida}`);
    } else {
      console.error("modo: foto | serie");
      process.exitCode = 2;
    }
  } finally {
    await browser.close();
  }
}
