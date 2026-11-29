// Fotografía una página REAL de internet alrededor de una frase: la busca en el texto, la centra y captura la pantalla.
//
//   node captura_frase.mjs <url> "<frase>" <salida.png> [--ancho 540] [--alto 960] [--escala 2] [--arriba 0.35]
//
// Deja también <salida>.json con la caja de la frase en la foto (px), para resaltarla sin medir a ojo.
import fs from "node:fs";
import { abre, opciones } from "./captura_web.mjs";

const o = opciones(process.argv.slice(2));
const [url, frase, salida] = o._;
const escala = +(o.escala || 2);
const { browser, page } = await abre(o);
try {
  await page.setUserAgent("Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36");
  await page.goto(url, { waitUntil: "networkidle2", timeout: 90000 });
  await new Promise((r) => setTimeout(r, 1500));
  const caja = await page.evaluate((frase, arriba) => {
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = w.nextNode())) {
      const i = n.textContent.indexOf(frase);
      if (i < 0) continue;
      const r = document.createRange();
      r.setStart(n, i); r.setEnd(n, i + frase.length);
      const b0 = r.getBoundingClientRect();
      window.scrollBy(0, b0.top - window.innerHeight * arriba);
      const rs = [...r.getClientRects()].map((q) => ({ x: q.x, y: q.y, w: q.width, h: q.height }));
      const p = n.parentElement.closest("p, li, td, div") || n.parentElement;
      const pb = p.getBoundingClientRect();
      return { lineas: rs, parrafo: { x: pb.x, y: pb.y, w: pb.width, h: pb.height }, titulo: document.title, texto: p.innerText.slice(0, 600) };
    }
    return null;
  }, frase, +(o.arriba || 0.35));
  if (!caja) throw new Error(`la frase no está en la página: ${frase}`);
  await new Promise((r) => setTimeout(r, 700));
  await page.screenshot({ path: salida });
  const px = (q) => ({ x: q.x * escala, y: q.y * escala, w: q.w * escala, h: q.h * escala });
  fs.writeFileSync(salida.replace(/\.png$/, ".json"), JSON.stringify({ url, frase, titulo: caja.titulo, texto: caja.texto, lineas: caja.lineas.map(px), parrafo: px(caja.parrafo) }, null, 1));
  console.log(`${caja.titulo} → ${salida}\n${caja.texto}`);
} finally {
  await browser.close();
}
