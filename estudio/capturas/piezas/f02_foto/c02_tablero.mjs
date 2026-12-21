// Capturas reales del tablero «Software Factory by Angel» para f02: el panel y las rondas del trabajo 012 del producto
// de eventos. Se fotografía el tablero de la fábrica sirviendo una COPIA CONGELADA de `factory/jobs/` (solo se lee); la
// cuenta con la que se entra existe nada más en esa copia y su contraseña se lee de un archivo fuera del repositorio.
//   CLAVE=<archivo con la contraseña de la cuenta de captura> node c02_tablero.mjs [http://127.0.0.1:8179]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { abre } from "../../kit/web/captura_web.mjs";

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const WEB = path.join(AQUI, "web");
const BASE = (process.argv[2] || "http://127.0.0.1:8179") + "/dashboard.html";
const E = 2, TRABAJO = "012";
const clave = fs.readFileSync(process.env.CLAVE, "utf8").trim();
const duerme = (ms) => new Promise((r) => setTimeout(r, ms));
const CAJAS = {};
const { browser, page } = await abre({ ancho: 1440, alto: 900, escala: E });
async function cajas(nombre, selectores) {
  CAJAS[nombre] = await page.evaluate((selectores, E) => Object.fromEntries(Object.entries(selectores).map(([k, sel]) => [k,
    [...document.querySelectorAll(sel)].map((el) => {
      const r = el.getBoundingClientRect();
      return { c: [r.left + scrollX, r.top + scrollY, r.right + scrollX, r.bottom + scrollY].map((v) => Math.round(v * E)), txt: (el.textContent || "").trim().replace(/\s+/g, " ").slice(0, 70) };
    })])), selectores, E);
}
const ve = async (hash, ms = 1800) => { await page.evaluate((h) => { location.hash = h; }, hash); await duerme(ms); };
try {
  await page.goto(BASE, { waitUntil: "networkidle0" });
  await page.click("#f-name");
  await page.keyboard.down("Control"); await page.keyboard.press("KeyA"); await page.keyboard.up("Control");
  await page.keyboard.type("admin");
  await page.click("#f-password");
  await page.keyboard.type(clave);
  await page.keyboard.press("Enter");
  await page.waitForFunction("typeof auth !== 'undefined' && auth.state === 'in'", { timeout: 15000 });
  await ve("#/", 2400);
  await cajas("panel", { titulo: "#view .head", fichas: "#p-tiles .tile", linea: "#p-line", estaciones: "#p-line .st" });
  await page.screenshot({ path: path.join(WEB, "panel.png"), fullPage: true });
  await ve(`#/trabajo/${TRABAJO}`, 2800);
  await cajas("rondas", { cabeza: "#j-head", pestanas: "#j-tabs", tabla: "#r-rounds table", columnas: "#r-rounds thead th", filas: "#r-rounds tbody tr",
    ficha: "#r-facts", tiempo: "#r-time", costo: "#r-cost" });
  await page.screenshot({ path: path.join(WEB, "rondas.png"), fullPage: true });
  fs.writeFileSync(path.join(WEB, "cajas.json"), JSON.stringify(CAJAS));
  console.log("cajas:", Object.entries(CAJAS).map(([k, v]) => k + " " + Object.entries(v).map(([a, b]) => `${a}=${b.length}`).join(" ")).join(" | "));
} finally { await browser.close(); }
