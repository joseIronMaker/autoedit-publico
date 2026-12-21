// Capturas autenticadas de la consola Angel ARTEX (127.0.0.1:8787) con el Chrome del kit.
// Inyecta el JWT (cookie + localStorage) ANTES de cargar la SPA, para fotografiar páginas internas.
//
//   node captura_artex.mjs foto  <ruta> <salida.png> [--ancho 1440] [--alto 900] [--escala 2] [--espera 1500] [--selector css] [--completa]
//   node captura_artex.mjs serie <ruta> <carpeta>    [--cada 4] [--veces 60] [--ancho ...] ...   recarga cada N s, M veces
//
// El token se lee de /home/josec/tiktok/.artex_token.json (string JWT). La ruta es relativa al host ARTEX.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const CHROME = path.resolve(AQUI, "../../../remotion/node_modules/.remotion/chrome-headless-shell/linux64/chrome-headless-shell-linux64/chrome-headless-shell");
const BASE = "http://127.0.0.1:8787";
const TOKEN = JSON.parse(fs.readFileSync("/home/josec/tiktok/.artex_token.json", "utf8"));

function opciones(argv) {
  const o = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--")) { const k = a.slice(2); const v = argv[i + 1] !== undefined && !argv[i + 1].startsWith("--") ? argv[++i] : true; o[k] = v; }
    else o._.push(a);
  }
  return o;
}

async function abre(o = {}) {
  const browser = await puppeteer.launch({
    executablePath: CHROME, headless: "shell",
    args: ["--no-sandbox", "--hide-scrollbars", "--force-color-profile=srgb", "--font-render-hinting=none", "--disable-lcd-text"],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: +(o.ancho || 1440), height: +(o.alto || 900), deviceScaleFactor: +(o.escala || 2) });
  if (o.oscuro) await page.emulateMediaFeatures([{ name: "prefers-color-scheme", value: "dark" }]);
  // Inyecta el token ANTES de que corra cualquier script de la página.
  await page.evaluateOnNewDocument((tok) => {
    try { localStorage.setItem("artex_token", tok); } catch (e) {}
  }, TOKEN);
  await browser.setCookie({ name: "artex_token", value: TOKEN, domain: "127.0.0.1", path: "/" });
  return { browser, page };
}

async function foto(page, o, salida) {
  if (o.selector) {
    await page.waitForSelector(o.selector, { timeout: 15000 }).catch(() => {});
    const el = await page.$(o.selector);
    if (el) { await el.screenshot({ path: salida }); return; }
  }
  await page.screenshot({ path: salida, fullPage: !!o.completa });
}

const ruta = (r) => (r.startsWith("http") ? r : BASE + (r.startsWith("/") ? r : "/" + r));

const o = opciones(process.argv.slice(2));
const [modo, r, salida] = o._;
const { browser, page } = await abre(o);
try {
  if (modo === "foto") {
    await page.goto(ruta(r), { waitUntil: "networkidle0", timeout: 60000 });
    await new Promise((x) => setTimeout(x, +(o.espera || 1500)));
    if (o.js) await page.evaluate(o.js);
    await foto(page, o, salida);
    const dim = await page.evaluate(() => ({ w: document.documentElement.scrollWidth, h: document.documentElement.scrollHeight, u: location.href }));
    console.log(`foto ${salida} (pagina ${dim.w}x${dim.h} css) url=${dim.u}`);
  } else if (modo === "serie") {
    fs.mkdirSync(salida, { recursive: true });
    const cada = +(o.cada || 4) * 1000;
    const veces = +(o.veces || 60);
    await page.goto(ruta(r), { waitUntil: "networkidle0", timeout: 60000 });
    const sinRecarga = !!o["sin-recarga"];
    for (let n = 0; n < veces; n++) {
      const t = Date.now();
      try {
        if (n > 0 && !sinRecarga) await page.reload({ waitUntil: "networkidle0", timeout: 30000 });
        await new Promise((x) => setTimeout(x, +(o.espera || 1200)));
        const nombre = `${String(n).padStart(3, "0")}.png`;
        await foto(page, o, path.join(salida, nombre));
        fs.appendFileSync(path.join(salida, "indice.jsonl"), JSON.stringify({ n, t: t / 1000, archivo: nombre }) + "\n");
        process.stdout.write(`.${n}`);
      } catch (e) {
        fs.appendFileSync(path.join(salida, "errores.log"), `${new Date().toISOString()} ${e.message}\n`);
      }
      await new Promise((x) => setTimeout(x, Math.max(300, cada - (Date.now() - t))));
    }
    console.log(`\nserie: ${veces} fotos en ${salida}`);
  } else {
    console.error("modo: foto | serie");
    process.exitCode = 2;
  }
} finally {
  await browser.close();
}
