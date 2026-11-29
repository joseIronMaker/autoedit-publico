// Fotografía la interfaz REAL de Langfuse (la instancia local del curso, http://localhost:3000) con Chrome sin ventana.
//
//   node langfuse_ui.mjs <guion.json> <carpeta_salida> [--ancho 1100] [--alto 1320] [--escala 2]
//
// El guion es una lista de pasos: {"ir": "/project/capi/traces"} · {"espera": ms} · {"espera_texto": "texto"} ·
// {"clic_texto": "texto", "n": 0} · {"clic_en": "selector css"} · {"rueda": px} · {"tecla": "Escape"} · {"js": "código", "guarda": "nombre"} · {"trae": "texto"} ·
// {"foto": "nombre"} (deja nombre.png y, si lleva "cajas": ["texto", ...], nombre.json con la caja de cada texto).
// La sesión se inicia con el usuario local que crea `infra/langfuse/prepara.sh`; la contraseña se lee de su .env y no se imprime.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { abre, opciones } from "../../kit/web/captura_web.mjs";

const o = opciones(process.argv.slice(2));
const [guionRuta, salida] = o._;
const BASE = "http://localhost:3000";
const env = Object.fromEntries(fs.readFileSync(path.join(os.homedir(), "tiktok/curso-agentes/infra/langfuse/.env"), "utf8").split("\n")
  .filter((l) => l.includes("=")).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1).replace(/^"|"$/g, "")]));
const duerme = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(salida, { recursive: true });

const { browser, page } = await abre({ ancho: o.ancho || 1100, alto: o.alto || 1320, escala: o.escala || 2 });
// Dónde está un texto en la página (la caja más chica que lo contiene), para resaltarlo o hacerle clic sin medir a ojo.
const cajaDe = (texto, n = 0) => page.evaluate((texto, n) => {
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let nodo;
  const hallados = [];
  while ((nodo = w.nextNode())) {
    const i = nodo.textContent.indexOf(texto);
    if (i < 0) continue;
    const r = document.createRange();
    r.setStart(nodo, i); r.setEnd(nodo, i + texto.length);
    const b = r.getBoundingClientRect();
    if (b.width > 0 && b.height > 0) hallados.push({ x: b.x, y: b.y, w: b.width, h: b.height });
  }
  return hallados[n] || null;
}, texto, n);
try {
  await page.goto(BASE + "/auth/sign-in", { waitUntil: "networkidle2", timeout: 60000 });
  await page.waitForSelector('input[name="email"]', { timeout: 30000 });
  await page.type('input[name="email"]', env.LANGFUSE_INIT_USER_EMAIL, { delay: 15 });
  await page.type('input[name="password"]', env.LANGFUSE_INIT_USER_PASSWORD, { delay: 15 });
  await Promise.all([page.waitForNavigation({ waitUntil: "networkidle2", timeout: 60000 }).catch(() => {}), page.keyboard.press("Enter")]);
  await duerme(1500);
  for (const p of JSON.parse(fs.readFileSync(guionRuta, "utf8"))) {
    if (p.ir) { await page.goto(BASE + p.ir, { waitUntil: "networkidle2", timeout: 60000 }); await duerme(1200); }
    else if (p.espera) await duerme(p.espera);
    else if (p.espera_texto) await page.waitForFunction((t) => document.body.innerText.includes(t), { timeout: 30000 }, p.espera_texto);
    else if (p.clic_texto) { const c = await cajaDe(p.clic_texto, p.n || 0); if (!c) throw new Error("no encontré «" + p.clic_texto + "»"); await page.mouse.click(c.x + c.w / 2, c.y + c.h / 2); await duerme(900); }
    else if (p.clic_en) { await page.click(p.clic_en); await duerme(900); }
    else if (p.rueda) { await page.mouse.move(p.x || 550, p.y || 700); await page.mouse.wheel({ deltaY: p.rueda }); await duerme(700); }
    else if (p.tecla) { await page.keyboard.press(p.tecla); await duerme(500); }
    else if (p.texto) fs.writeFileSync(path.join(salida, p.texto + ".txt"), await page.evaluate(() => document.body.innerText));
    else if (p.trae) {                                             // lleva a la vista el renglón que contiene ese texto
      await page.evaluate((t) => { const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
        while ((n = w.nextNode())) if (n.textContent.includes(t)) { n.parentElement.scrollIntoView({ block: "center" }); return; } }, p.trae);
      await duerme(900);
    }
    else if (p.js) { const r = await page.evaluate(p.js); if (p.guarda) fs.writeFileSync(path.join(salida, p.guarda + ".json"), JSON.stringify(r, null, 1)); await duerme(600); }
    else if (p.foto) {
      await page.screenshot({ path: path.join(salida, p.foto + ".png") });
      const esc = +(o.escala || 2), cajas = {};
      for (const t of p.cajas || []) { const c = await cajaDe(t); if (c) cajas[t] = [c.x * esc, c.y * esc, (c.x + c.w) * esc, (c.y + c.h) * esc].map(Math.round); }
      fs.writeFileSync(path.join(salida, p.foto + ".json"), JSON.stringify({ url: page.url(), cajas }));
      console.log("foto", p.foto, page.url());
    }
  }
} finally {
  await browser.close();
}
