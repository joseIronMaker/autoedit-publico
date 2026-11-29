// Dibuja un diagrama Mermaid tal como está escrito en un documento Markdown (el n-ésimo bloque ```mermaid).
//
//   node mermaid_md.mjs <archivo.md> <n> <salida.png> [--ancho 900] [--escala 3] [--tema dark]
//
// El diagrama no se redibuja a mano: sale del texto del documento, con la misma biblioteca que usa GitHub para mostrarlo.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { abre, opciones } from "./captura_web.mjs";

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const o = opciones(process.argv.slice(2));
const [md, n, salida] = o._;
const bloques = [...fs.readFileSync(md, "utf8").matchAll(/```mermaid\n([\s\S]*?)```/g)].map((m) => m[1]);
const codigo = bloques[+n];
if (!codigo) throw new Error(`${md} no tiene bloque mermaid #${n} (tiene ${bloques.length})`);
const html = path.join(AQUI, "_mermaid.html");
fs.writeFileSync(html, `<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;background:${o.fondo || "#0e1014"}}#d{display:inline-block;padding:28px}</style></head>
<body><div id="d"><pre class="mermaid">${codigo.replace(/</g, "&lt;").replace(/&lt;br\/>/g, "<br/>")}</pre></div>
<script src="node_modules/mermaid/dist/mermaid.min.js"></script>
<script>mermaid.initialize({ startOnLoad: false, theme: "${o.tema || "dark"}", flowchart: { useMaxWidth: false, htmlLabels: true }, themeVariables: { fontSize: "${o.letra || 17}px" } });
mermaid.run().then(() => { document.title = "listo"; });</script></body></html>`);
const { browser, page } = await abre({ ancho: o.ancho || 1400, alto: 1200, escala: o.escala || 3 });
try {
  await page.goto(pathToFileURL(html).href, { waitUntil: "load" });
  await page.waitForFunction(() => document.title === "listo", { timeout: 30000 });
  const el = await page.$("#d");
  await el.screenshot({ path: salida });
  const caja = await el.boundingBox();
  // Dónde quedó cada caja del diagrama (px de la foto), por su nombre: para resaltar un nodo sin medir a ojo.
  const escala = +(o.escala || 3);
  const nodos = await page.evaluate((esc) => {
    const base = document.querySelector("#d").getBoundingClientRect(), r = {};
    for (const g of document.querySelectorAll("#d g.node")) {
      const b = g.getBoundingClientRect();
      const nombre = (g.getAttribute("data-id") || g.id.replace(/^flowchart-/, "").replace(/-\d+$/, ""));
      r[nombre] = [b.x - base.x, b.y - base.y, b.right - base.x, b.bottom - base.y].map((v) => Math.round(v * esc));
    }
    return r;
  }, escala);
  fs.writeFileSync(salida.replace(/\.png$/, ".json"), JSON.stringify({ origen: path.basename(md), nodos }));
  console.log(`mermaid ${path.basename(md)} #${n} → ${salida} (${Math.round(caja.width)}x${Math.round(caja.height)} css)`);
} finally {
  await browser.close();
  fs.rmSync(html, { force: true });
}
