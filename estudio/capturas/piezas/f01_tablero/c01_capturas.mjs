// Capturas reales del tablero «Software Factory by Angel» con los datos del producto de eventos.
//
//   CLAVE=<archivo con la contraseña de la cuenta de captura> node c01_capturas.mjs [http://127.0.0.1:8179]
//
// El tablero que se fotografía es el de la fábrica (`factory/bin/board`) sirviendo una COPIA CONGELADA de `factory/jobs/`
// del producto: solo se lee, y la cuenta con la que se entra existe nada más en esa copia. La contraseña no vive en el
// repositorio: se lee de un archivo y se teclea con teclas de verdad (en pantalla solo se ven sus puntos).
// Todo a 1440×900 y escala 2: las cajas de `web/cajas.json` están en píxeles de la captura (CSS × 2).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { abre } from "../../kit/web/captura_web.mjs";

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const WEB = path.join(AQUI, "web");
const BASE = (process.argv[2] || "http://127.0.0.1:8179") + "/dashboard.html";
const TRABAJO = "016";
const E = 2;
const clave = fs.readFileSync(process.env.CLAVE, "utf8").trim();
const duerme = (ms) => new Promise((r) => setTimeout(r, ms));
const CAJAS = {};

const { browser, page } = await abre({ ancho: 1440, alto: 900, escala: E });

/** Una serie de fotos con su hora real (segundos desde la primera): la lee `P.serie` de escena.py. */
function serie(nombre) {
  const dir = path.join(WEB, nombre);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const fotos = [];
  let t0 = null;
  return {
    async foto(marca) {
      const ahora = Date.now();
      t0 ??= ahora;
      const archivo = String(fotos.length).padStart(4, "0") + ".png";
      await page.screenshot({ path: path.join(dir, archivo), optimizeForSpeed: true });
      fotos.push({ t: (ahora - t0) / 1000, archivo, ...(marca ? { marca } : {}) });
    },
    cierra() { fs.writeFileSync(path.join(dir, "tiempos.json"), JSON.stringify(fotos)); console.log(nombre, fotos.length, "fotos,", fotos.at(-1).t.toFixed(1), "s"); },
  };
}

/** Cajas (px de la captura, de la página entera) de lo que casa con cada selector, con el principio de su texto. */
async function cajas(nombre, selectores) {
  CAJAS[nombre] = { ...(CAJAS[nombre] || {}), ...await page.evaluate((selectores, E) => Object.fromEntries(Object.entries(selectores).map(([k, sel]) => [k,
    [...document.querySelectorAll(sel)].map((el) => {
      const r = el.getBoundingClientRect();
      return { c: [r.left + scrollX, r.top + scrollY, r.right + scrollX, r.bottom + scrollY].map((v) => Math.round(v * E)), txt: (el.textContent || "").trim().replace(/\s+/g, " ").slice(0, 60) };
    })])), selectores, E) };
}

/** Cajas de los renglones de texto que casan con un patrón (un correo que salió en la captura y no se enseña). */
async function cajas_de_texto(nombre, clave, raiz, patron) {
  (CAJAS[nombre] ||= {})[clave] = await page.evaluate((raiz, patron, E) => {
    const re = new RegExp(patron), out = [];
    const w = document.createTreeWalker(document.querySelector(raiz), NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      const m = re.exec(n.nodeValue);
      if (!m) continue;
      const r = document.createRange();
      r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length);
      for (const q of r.getClientRects()) out.push({ c: [q.left + scrollX, q.top + scrollY, q.right + scrollX, q.bottom + scrollY].map((v) => Math.round(v * E)), txt: "(no se enseña)" });
    }
    return out;
  }, raiz, patron, E);
}

const ve = async (hash, ms = 1800) => { await page.evaluate((h) => { location.hash = h; }, hash); await duerme(ms); };

try {
  // ------------------------------------------------------------ 1 · la puerta: usuario y contraseña, con teclas de verdad
  await page.goto(BASE, { waitUntil: "networkidle0" });
  let s = serie("entra");
  await s.foto("puerta");
  await page.click("#f-name");
  await page.keyboard.down("Control"); await page.keyboard.press("KeyA"); await page.keyboard.up("Control");
  for (const ch of "admin") { await page.keyboard.type(ch); await s.foto(); }
  await page.click("#f-password");
  await s.foto("clave");
  for (const ch of clave) { await page.keyboard.type(ch); await s.foto(); }
  await page.keyboard.press("Enter");
  await s.foto("entrar");
  await page.waitForFunction("typeof auth !== 'undefined' && auth.state === 'in'", { timeout: 15000 });
  await s.foto("dentro");
  for (let i = 0; i < 6; i++) { await duerme(250); await s.foto(); }
  s.cierra();

  // ------------------------------------------------------------ 2 · el panel del producto
  await ve("#/", 2200);
  await cajas("panel", { titulo: "#view .head", fichas: "#p-tiles .tile", linea: "#p-line", estaciones: "#p-line .st", panel_linea: "#p-line", ultimos: "#view .panel-g" });
  await page.screenshot({ path: path.join(WEB, "panel.png"), fullPage: true });

  // ------------------------------------------------------------ 3 · un trabajo: sus rondas
  await ve(`#/trabajo/${TRABAJO}`, 2600);
  await cajas("rondas", { cabeza: "#j-head", pestanas: "#j-tabs", tabla: "#r-rounds table", columnas: "#r-rounds thead th", filas: "#r-rounds tbody tr",
    celdas: "#r-rounds tbody td", spec: "#r-graph", spec_filas: "#r-graph dt, #r-graph dd", ficha: "#r-facts", tiempo: "#r-time", costo: "#r-cost" });
  await page.screenshot({ path: path.join(WEB, "rondas.png"), fullPage: true });

  // ------------------------------------------------------------ 4 · las metas, con la rueda de verdad, y la que tropezó
  await ve(`#/trabajo/${TRABAJO}/metas`, 2600);
  await cajas("metas", { tabla: "#j-body table", columnas: "#j-body thead th", filtros: "#j-body .seg button, #j-body [data-act^='goals']", cuenta: "#j-body .panel-h, #j-body .bar-h" });
  s = serie("metas");
  await page.mouse.move(820, 560);
  await s.foto("arriba");
  for (let i = 0; i < 40; i++) { await page.mouse.wheel({ deltaY: 56 }); await duerme(40); await s.foto(); }
  const tropezaron = await page.evaluateHandle(() => [...document.querySelectorAll("#j-body button, #j-body a")].find((b) => /Tropezaron/.test(b.textContent)));
  await page.evaluate(() => scrollTo(0, 0)); await duerme(300);
  await s.foto("vuelta");
  await tropezaron.asElement().click(); await duerme(700);
  await s.foto("tropezo");
  await duerme(300); await s.foto();
  await cajas("tropezo", { filas: "#j-body tbody tr", celdas: "#j-body tbody td", columnas: "#j-body thead th" });
  s.cierra();

  // ------------------------------------------------------------ 5 · el grafo entero, y de cerca hasta un hallazgo
  await ve(`#/cadena/${TRABAJO}`, 3500);
  await cajas("cadena", { lienzo: "#g-wrap", inspector: "#g-panel .insp", leyenda: "#g-panel .g-legend", elige: "#c-pick" });
  s = serie("cadena");
  const centro = () => page.evaluate(() => { const r = document.querySelector('button.gn[data-act^="node:verify-1@2"]').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  let [x, y] = await centro();
  await page.mouse.move(x, y);
  await s.foto("entero");
  await duerme(400); await s.foto();
  await page.keyboard.down("Control");
  for (let i = 0; i < 27; i++) { await page.mouse.wheel({ deltaY: -100 }); await duerme(30); await s.foto(i === 26 ? "cerca" : undefined); }
  await page.keyboard.up("Control");
  [x, y] = await centro();
  await page.mouse.click(x, y); await duerme(700);
  await s.foto("nodo");
  await duerme(300); await s.foto();
  await cajas_de_texto("cadena_nodo", "correos", "#g-panel .insp", "[\\w.+-]+@[\\w-]+(\\.[\\w-]+)+");
  await cajas("cadena_nodo", { inspector: "#g-panel .insp", nodo: 'button.gn[data-act^="node:verify-1@2"]', encendidos: "button.gn.on, button.gn.near" });
  s.cierra();

  fs.writeFileSync(path.join(WEB, "cajas.json"), JSON.stringify(CAJAS));
  console.log("cajas:", Object.entries(CAJAS).map(([k, v]) => k + " " + Object.entries(v).map(([a, b]) => `${a}=${b.length}`).join(" ")).join(" | "));
} finally { await browser.close(); }
