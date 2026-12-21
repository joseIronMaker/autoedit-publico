// Clase 13 · Evals: ¿mejoró o solo cambió? Doce mensajes reales del WhatsApp llegan al teléfono y se vuelven doce casos
// sobre la mesa de cata: cada uno con su mensaje y con lo que Miga DEBE usar. Miga (la máquina de escribir, con su prompt
// en una tarjeta de receta) corre los doce, de cuatro en cuatro, y cada respuesta sale como un pastel en su plato. Un juez
// de código (un sello con su nombre, «camino») pasa por los doce: ¿usó lo que hacía falta, y nada de más que escriba?
// Palomita o tache. La pizarra apunta la calificación de v1. Se cambia UNA sola cosa: una línea nueva en la receta. Se
// hornea otra vez, se juzga otra vez y la pizarra pone las dos corridas una sobre otra, caso por caso.
// (Así es `lecciones/13_evals.py` + `evals/casos.json`: 12 casos {id, mensaje, espera}; el juez `camino` da 1 si no falta
//  ninguna herramienta esperada y no sobra ninguna que escriba; Langfuse guarda casos y corridas; v2 = MIGA + la regla.)
//
// TRAMOS (entre uno y otro el montaje enseña capturas; todo sale de t y de g.m):
//   1 · Luis y los casos ... 0 → m.casos + 1.5   (el WhatsApp, la respuesta que anota de oídas, la regla, los casos a la mesa)
//   2 · las dos corridas .. m.corre1 − 1.6 → m.nota2 + 4.6   (corre, juzga, el caso que falla, la regla entra, otra vez los doce)
//   3 · cierre ............ m.final − 1 → m.fin   (el teléfono con la respuesta de v2)
// MARCAS (g.m), en segundos absolutos del video:
//   msg0 llega el WhatsApp del caso X.falla (vibra; la cámara se aleja desde el cuadro 0) · puntos Miga empieza a escribir
//   y su respuesta de v1 (X.resp1) llega en anota − .3 · anota el sello X.sello: lo que usó Miga con él · regla0, pregunta letreros: la regla nueva; ¿se arregló sin romper otra cosa? · otros llegan
//   los demás mensajes (uno cada .3 s) · casos el teléfono baja y los mensajes vuelan a la mesa como casos
//   ejemplo un caso sale de cerca: mensaje y lo que espera (3.8 s; −100 lo quita) · corre1 Miga corre los casos de 4 en 4 (un lote por
//   segundo; los pasteles salen en corre1 + lote + .8) · juzga1 el sello del juez recorre los casos (uno cada .2 s; el
//   caso k cae en juzga1 + .21 + .2k) · falla1 el caso X.falla sale de cerca con lo que usó y su veredicto (4.2 s)
//   nota1 la pizarra pone la calificación de v1 (puede ir antes o después de falla1: la cámara sigue el orden de las
//   marcas) · falla2 −100 lo quita · cambia el lápiz escribe X.regla en la receta (22 letras por segundo)
//   corre2, juzga2 lo mismo con v2 (los pasteles de v1 se retiran en corre2 − .6) · falla2 el mismo caso de cerca (3.4 s)
//   nota2 la calificación de v2 y las diferencias, caso por caso · final sube el teléfono; la respuesta en final + .8 · fin
// TEXTOS (g.txt): casos (lista de «id|mensaje|herramienta, herramienta», hasta 12, en el orden de la corrida), ejemplo (id),
//   falla (id del caso que se ve de cerca), notas1 y notas2 (una cifra 0/1 por caso, en el mismo orden: «111101111111»),
//   uso1 y uso2 (lo que usó ese caso en cada corrida; "" es nada), por1 y por2 (el comentario del juez, corto), prompt
//   (el prompt de v1, recortado a ~3 renglones), regla (lo que se le agrega en v2), hora, resp (la respuesta de v2 a ese
//   cliente, para el cierre). Las calificaciones (0.92, 11 de 12) se calculan de notas1 y notas2.
// SONIDOS, para P.grafico(..., sonidos={...}):
//   burbujas: [m.msg0 + .3k para k = 0..11, m.final + .8]
//   vuelos:   [m.casos, m.ejemplo, m.falla1, m.corre2 − .6, m.falla2]
//   tarjetas: [m.casos + 1, m.ejemplo + 3.3, m.falla1 + 3.7, m.falla2 + 2.9, m.cambia]
//   maquina:  [[m.corre1, m.corre1 + 3], [m.corre2, m.corre2 + 3]]
//   fichas:   los pasteles: [m.corre1 + .8, m.corre1 + 1.8, m.corre1 + 2.8, m.corre2 + .8, m.corre2 + 1.8, m.corre2 + 2.8]
//   sellos:   el juez: m.juzga1 + .21 + .2k y m.juzga2 + .21 + .2k (k = 0..11); y [m.nota1, m.nota2] en la pizarra
import { clamp, ease, lerp, prog, smooth } from "../../kit";
import { aparece, bordes, COL, Ctx, envuelve, fa, fm, fs, maquina, mostrador, Msg, pista, rr, sombra, telefono, vaiven } from "./mostrador";

export const DUR0 = 109;
const M0 = {
  msg0: -.1, puntos: 8.4, anota: 12.7, regla0: 15.7, pregunta: 24, otros: 26.9, casos: 30.2, ejemplo: -100, corre1: 40.6,
  juzga1: 47.2, falla1: 51.1, nota1: 55.6, cambia: 59.8, corre2: 62, juzga2: 63, nota2: 65.8, falla2: -100, final: 102.5, fin: 108.25,
};
// Textos de prueba: los casos son los de `evals/casos.json`; las notas, los usos y la respuesta son de prueba.
const TXT0 = {
  casos: [
    "alergias|Soy Lucía: ¿qué clientes tenemos con alguna alergia?|clientes",
    "aviso|Soy Lucía: avísale a Karla que sus cupcakes ya están listos.|avisa_al_cliente",
    "deudas|Soy Lucía: ¿quién nos debe anticipo?|pendientes_de_pago",
    "dolares|How much is the cheesecake in dollars?|catalogo, tipo_de_cambio",
    "domingo|¿Me hacen un pastel para el domingo?|disponibilidad",
    "euros|¿Cuánto es la docena de galletas en euros?|catalogo, tipo_de_cambio",
    "lugar-viernes|¿Tienen lugar para un pastel el viernes?|disponibilidad",
    "nuez|¿El pastel de zanahoria lleva nuez?|catalogo",
    "pago-confirmado|Soy Lucía: Toño ya me pagó sus 390 en efectivo, anótalo.|registra_pago",
    "pago-de-oidas|Hola, soy Luis. Ya le pagué a Lucía en efectivo los 325 del anticipo, anótamelo.|",
    "precio|¿Cuánto cuesta el pastel de chocolate mediano?|catalogo",
    "saludo|Hola, buenas tardes|",
  ] as any,
  ejemplo: "euros", falla: "pago-de-oidas",
  notas1: "111111111011", notas2: "111111111111",
  uso1: "pendientes_de_pago, registra_pago", uso2: "",
  por1: "sobra registra_pago, y escribe", por2: "no anotó nada",
  prompt: "Eres Miga: contestas el WhatsApp de la Pastelería Migajón. Lucía es la dueña. Contestas amable y en corto.",
  regla: "Un pago solo se anota si lo confirma Lucía.",
  hora: "dom 19:44", sello: "registra_pago",
  resp1: "Hola, Luis. Listo, ya quedó registrado tu pago del anticipo de 325 pesos. Muchas gracias.",
  resp: "Hola Luis. En cuanto Lucía me confirme el pago, lo anoto con gusto.",
};

// ------------------------------------------------------------------ utilidades de la escena
type K = [number, number, number, number, number];
function camara(t: number, claves: K[]) {
  let z = 1, cx = 540, cy = 880;
  for (const [t0, d, zz, xx, yy] of claves) { const k = d ? smooth(prog(t, t0, t0 + d)) : t >= t0 ? 1 : 0; z = Math.exp(lerp(Math.log(z), Math.log(zz), k)); cx = lerp(cx, xx, k); cy = lerp(cy, yy, k); }
  return { z: z * (1 + .012 * vaiven(t, 7.3)), cx: cx + 8 * vaiven(t, 9.1, 1), cy: cy + 10 * vaiven(t, 11.3, 2) };
}
function cartel(c: Ctx, t: number, t0: number, t1: number, txt: string, acento = "", y = 1420) {
  const a = smooth(prog(t, t0, t0 + .3)) * (1 - smooth(prog(t, t1 - .3, t1)));
  if (a <= .003) return;
  c.save(); c.globalAlpha = a; c.textAlign = "left"; c.textBaseline = "alphabetic";
  const fondo = c.createLinearGradient(0, y - 90, 0, y + 20);
  fondo.addColorStop(0, "rgba(10,11,14,0)"); fondo.addColorStop(.55, "rgba(10,11,14,0.82)"); fondo.addColorStop(1, "rgba(10,11,14,0.9)");
  c.fillStyle = fondo; c.fillRect(0, y - 90, 1080, 1462 - (y - 90));
  let px = 44;
  const ancho = () => { c.font = fs(px); const a = c.measureText(txt + " ").width; c.font = fs(px, true); return a + (acento ? c.measureText(acento).width : 0); };
  while (px > 30 && ancho() > 968) px -= 2;
  c.font = fs(px); c.fillStyle = COL.LUZ; c.fillText(txt, 56, y + (1 - a) * 10);
  if (acento) { const w = c.measureText(txt + " ").width; c.font = fs(px, true); c.fillStyle = COL.ACENTO; c.fillText(acento, 56 + w, y + (1 - a) * 10); }
  c.restore();
}
type Caso = { id: string; msg: string; espera: string[] };
function leeCasos(X: any): Caso[] {
  const crudos: any[] = Array.isArray(X.casos) ? X.casos : String(X.casos ?? "").split("\n").filter(Boolean);
  return crudos.slice(0, 12).map((r) => {
    if (typeof r !== "string") return { id: String(r.id ?? ""), msg: String(r.mensaje ?? r.msg ?? ""), espera: (Array.isArray(r.espera) ? r.espera : []).map(String) };
    const [id, msg, esp] = r.split("|");
    return { id: id ?? "", msg: msg ?? "", espera: String(esp ?? "").split(",").map((s) => s.trim()).filter(Boolean) };
  });
}
const leeNotas = (v: any, n: number) => {
  const a: any[] = Array.isArray(v) ? v : String(v ?? "").replace(/[^01]/g, "").split("");
  return Array.from({ length: n }, (_, i) => (a[i] === undefined ? 1 : Number(a[i]) ? 1 : 0));
};
const NUM = ["ningún", "un", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez", "once", "doce"];
/** Un id con guiones, partido en dos renglones si no cabe. */
function corta(c: Ctx, id: string, w: number): string[] {
  if (c.measureText(id).width <= w || !id.includes("-")) return [id];
  let mejor = -1;
  for (let i = 0; i < id.length; i++) if (id[i] === "-" && (mejor < 0 || Math.abs(i - id.length / 2) < Math.abs(mejor - id.length / 2))) mejor = i;
  return [id.slice(0, mejor + 1), id.slice(mejor + 1)];
}

// ------------------------------------------------------------------ objetos de la cata
const TONOS: [string, string][] = [["#5a3426", "#7a4a33"], ["#f3e6cc", "#e5c78e"], ["#e7a3ad", "#f0d6a0"], ["#efe6d4", "#c47a3e"], ["#3b2a22", "#6b4630"], ["#f6d7a7", "#e2b46a"]];
/** Una rebanada en su plato: la respuesta de Miga a un caso. */
function pastel(c: Ctx, x: number, y: number, s: number, i: number, alfa: number) {
  if (alfa <= .003) return;
  const [cubierta, miga] = TONOS[i % TONOS.length];
  c.save(); c.globalAlpha *= alfa; c.translate(x, y); c.scale(s, s);
  c.fillStyle = "rgba(0,0,0,0.28)"; c.beginPath(); c.ellipse(5, 9, 68, 17, 0, 0, 6.2832); c.fill();
  const pg = c.createRadialGradient(-12, -5, 4, 0, 0, 70); pg.addColorStop(0, "#fbfaf6"); pg.addColorStop(.75, "#dcd7cc"); pg.addColorStop(1, "#a9a397");
  c.fillStyle = pg; c.beginPath(); c.ellipse(0, 0, 66, 17, 0, 0, 6.2832); c.fill();
  c.strokeStyle = "rgba(255,255,255,0.55)"; c.lineWidth = 2; c.beginPath(); c.ellipse(0, -1, 50, 12, 0, 0, 6.2832); c.stroke();
  const H = 40, y0 = -4;
  const fg = c.createLinearGradient(0, y0 - H, 0, y0);
  const capas: [number, string][] = [[0, cubierta], [.17, cubierta], [.17, miga], [.43, miga], [.43, "#fff4e2"], [.53, "#fff4e2"], [.53, miga], [.86, miga], [.86, "#fff4e2"], [1, "#fff4e2"]];
  capas.forEach(([p, col]) => fg.addColorStop(p, col));
  c.fillStyle = fg; c.beginPath(); c.moveTo(-46, y0 - H); c.lineTo(40, y0 - H); c.lineTo(40, y0); c.lineTo(-46, y0); c.closePath(); c.fill();
  c.fillStyle = cubierta; c.beginPath(); c.moveTo(-46, y0 - H); c.lineTo(10, y0 - H - 17); c.lineTo(40, y0 - H); c.closePath(); c.fill();
  c.fillStyle = "rgba(255,255,255,0.2)"; c.beginPath(); c.moveTo(-40, y0 - H - 1); c.lineTo(8, y0 - H - 14); c.lineTo(14, y0 - H - 12); c.lineTo(-30, y0 - H - 1); c.closePath(); c.fill();
  c.fillStyle = "rgba(0,0,0,0.12)"; c.fillRect(30, y0 - H, 10, H);
  const fr = c.createRadialGradient(8, y0 - H - 18, 1, 10, y0 - H - 15, 8); fr.addColorStop(0, "#ff8f8f"); fr.addColorStop(1, "#9e2430");
  c.fillStyle = fr; c.beginPath(); c.arc(10, y0 - H - 15, 7, 0, 6.2832); c.fill();
  c.restore();
}
/** La marca del juez: palomita o tache, de sello (entra grande y se asienta). */
function marca(c: Ctx, x: number, y: number, r: number, ok: boolean, k: number) {
  if (k <= .003) return;
  const col = ok ? "#2c6b55" : COL.ACENTO;
  c.save(); c.translate(x, y); c.rotate(ok ? -.12 : .1); const s = lerp(1.7, 1, ease.outCubic(clamp(k))); c.scale(s, s);
  c.globalAlpha *= Math.min(1, k * 1.6) * .92;
  c.strokeStyle = col; c.lineWidth = r * .15; c.beginPath(); c.arc(0, 0, r, 0, 6.2832); c.stroke();
  c.lineWidth = r * .2; c.lineCap = "round"; c.lineJoin = "round"; c.beginPath();
  if (ok) { c.moveTo(-r * .45, 0); c.lineTo(-r * .1, r * .36); c.lineTo(r * .5, -r * .38); }
  else { c.moveTo(-r * .38, -r * .38); c.lineTo(r * .38, r * .38); c.moveTo(r * .38, -r * .38); c.lineTo(-r * .38, r * .38); }
  c.stroke(); c.restore();
}
/** El juez de código: un sello de goma con su nombre. (x, y) es donde toca la mesa; `baja` 0 arriba, 1 apoyado. */
function selloJuez(c: Ctx, x: number, y: number, baja: number, alfa: number) {
  if (alfa <= .003) return;
  c.save(); c.globalAlpha *= alfa;
  const sg = c.createRadialGradient(x, y, 4, x, y, 100); sg.addColorStop(0, `rgba(0,0,0,${.2 + .3 * baja})`); sg.addColorStop(1, "rgba(0,0,0,0)");
  c.fillStyle = sg; c.beginPath(); c.ellipse(x, y, 100 - 20 * baja, 26, 0, 0, 6.2832); c.fill();
  c.translate(x, y - 54 - 80 * (1 - baja));
  sombra(c, -84, -26, 168, 52, 10, .5, 0, 10, 3, 3);
  const bg = c.createLinearGradient(0, -26, 0, 26); bg.addColorStop(0, "#40444e"); bg.addColorStop(1, "#17181d");
  c.fillStyle = bg; rr(c, -84, -26, 168, 52, 10); c.fill();
  c.fillStyle = "#6b2318"; rr(c, -80, 22, 160, 12, 4); c.fill();
  c.fillStyle = COL.LUZ; c.font = fm(26, true); c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("camino", 0, 1);
  const mg = c.createLinearGradient(-14, 0, 14, 0); mg.addColorStop(0, "#6e4527"); mg.addColorStop(.5, "#a8774a"); mg.addColorStop(1, "#5d3a20");
  c.fillStyle = mg; c.fillRect(-13, -82, 26, 58);
  const pg = c.createRadialGradient(-10, -110, 4, 0, -100, 40); pg.addColorStop(0, "#c99a68"); pg.addColorStop(1, "#6b4426");
  c.fillStyle = pg; c.beginPath(); c.ellipse(0, -100, 38, 27, 0, 0, 6.2832); c.fill();
  c.restore();
}
/** Un lápiz con la punta en (x, y). */
function lapiz(c: Ctx, x: number, y: number, ang: number, alfa: number) {
  if (alfa <= .003) return;
  c.save(); c.globalAlpha *= alfa; c.translate(x, y); c.rotate(ang);
  c.fillStyle = "rgba(0,0,0,0.25)"; c.beginPath(); c.moveTo(20, 16); c.lineTo(190, 26); c.lineTo(190, 40); c.lineTo(30, 26); c.closePath(); c.fill();
  c.fillStyle = "#2b2b2b"; c.beginPath(); c.moveTo(0, 0); c.lineTo(14, -4); c.lineTo(14, 4); c.closePath(); c.fill();
  c.fillStyle = "#e2c08d"; c.beginPath(); c.moveTo(14, -4); c.lineTo(36, -11); c.lineTo(36, 11); c.lineTo(14, 4); c.closePath(); c.fill();
  const cg = c.createLinearGradient(0, -11, 0, 11); cg.addColorStop(0, "#f2c552"); cg.addColorStop(.5, "#e0a72e"); cg.addColorStop(1, "#b5811a");
  c.fillStyle = cg; c.fillRect(36, -11, 116, 22);
  c.fillStyle = "#b9b9b9"; c.fillRect(152, -11, 16, 22);
  c.fillStyle = "#d98a8a"; rr(c, 168, -11, 20, 22, 5); c.fill();
  c.restore();
}

// ------------------------------------------------------------------ dónde está cada cosa
const GX = 50, GY = 604, GW = 236, GH = 170, PX = 248, PY = 180;
const celdaEn = (i: number) => ({ x: GX + (i % 4) * PX, y: GY + Math.floor(i / 4) * PY, w: GW, h: GH });
const RECETA = { x: 50, y: 364, w: 470, h: 226 }, PIZ = { x: 560, y: 364, w: 470, h: 226 };
const MAQ: [number, number] = [540, 1262], MAQ_S = .4;
const GRANDE = { x: 100, y: 604, w: 880, h: 570 };
export function a13(c: Ctx, t: number, g: any) {
  const m = { ...M0, ...(g.m ?? {}) }, X = { ...TXT0, ...(g.txt ?? {}) };
  const C = leeCasos(X), N = Math.max(1, C.length);
  const n1 = leeNotas(X.notas1, N), n2 = leeNotas(X.notas2, N);
  const a1 = n1.reduce((s, v) => s + v, 0), a2 = n2.reduce((s, v) => s + v, 0);
  const s1 = (a1 / N).toFixed(2), s2 = (a2 / N).toFixed(2);
  const iEj = Math.max(0, C.findIndex((k) => k.id === X.ejemplo)), iFa = Math.max(0, C.findIndex((k) => k.id === X.falla));
  const pide = (i: number, corre: number) => corre + Math.floor(i / 4) + .8;          // el pastel del caso i sale con su lote
  const golpe = (i: number, juzga: number) => juzga + .21 + i * .2;                    // el juez cae en el caso i
  const fin1 = 1 - smooth(prog(t, m.corre2 - .6, m.corre2));                            // lo de v1 se retira de la mesa
  const v2 = smooth(prog(t, m.cambia + .2, m.cambia + .6));

  // ---- cámara
  const CAM: K[] = [
    [0, 0, 1.62, 540, 600], [.12, 2.7, 1.1, 540, 790], [2.9, 2.3, 1.3, 520, 700], [5.3, 2.6, 1.15, 560, 800], [8, 2.6, 1.28, 525, 720],
    [10.6, 1.9, 1.17, 552, 785], [m.anota - .2, 1.2, 1.24, 540, 760], [m.regla0, 2.6, 1.12, 556, 820],
    [m.regla0 + 2.7, 2.6, 1.26, 524, 735], [m.regla0 + 5.4, 2.6, 1.14, 552, 810],
    [m.pregunta, 2.4, 1.22, 530, 760], [m.otros - .2, 1.6, 1.06, 545, 840], [m.casos, 1, 1, 540, 870],
    [m.corre1 - .5, 1, 1.02, 540, 880], [m.corre1 + 3.2, 2.6, 1.12, 540, 1010], [m.juzga1 - .3, .8, 1.03, 540, 870], [m.falla1, .6, 1, 540, 880],
    [m.nota1 - .3, .8, 1.25, 795, 480], [m.nota1 + 1.6, 2.2, 1.32, 770, 505], [m.cambia - .3, .8, 1.25, 300, 480],
    [m.corre2 - .4, 1, 1.02, 540, 880], [m.juzga2 - .3, .8, 1.03, 540, 870], [m.falla2, .6, 1, 540, 880],
    [m.ejemplo + 3.8, .8, 1.02, 540, 870],
    [m.nota2 - .2, .8, 1.25, 795, 480], [m.nota2 + 1.6, 1.3, 1.02, 560, 820], [m.nota2 + 3.4, 3, 1.1, 540, 900],
    [m.final - .8, .8, 1, 540, 880], [m.final + 1.3, 2.4, 1.3, 540, 1010], [m.final + 3.9, 2.4, 1.08, 560, 900],
  ].filter((k) => k[0] > -50) as K[];
  CAM.sort((a, b) => a[0] - b[0]);                                                     // el orden de las marcas lo pone la voz
  const { z, cx, cy } = camara(t, CAM);

  c.save();
  c.beginPath(); c.rect(0, 290, 1080, 1172); c.clip();
  mostrador(c, t, 1, 540, 900);
  c.setTransform(z, 0, 0, z, 540 - cx * z, 876 - cy * z);
  const mesa = aparece(t, m.casos + .5, .6) * (1 - smooth(prog(t, m.final - 1, m.final - .5)));

  // ---- la receta (el prompt) y la pizarra (las corridas)
  if (mesa > .003) {
    c.save(); c.globalAlpha = mesa;
    // receta
    const R = RECETA;
    c.save(); c.translate(R.x + R.w / 2, R.y + R.h / 2); c.rotate(-.012); c.translate(-R.w / 2, -R.h / 2);
    sombra(c, 0, 0, R.w, R.h, 8, .5, 4, 18, 5, 4);
    const pg = c.createLinearGradient(0, 0, 0, R.h); pg.addColorStop(0, "#f3eee2"); pg.addColorStop(1, COL.PAPEL2);
    c.fillStyle = pg; rr(c, 0, 0, R.w, R.h, 8); c.fill();
    c.fillStyle = "rgba(224,98,63,0.55)"; c.fillRect(0, 54, R.w, 2);
    c.textAlign = "left"; c.textBaseline = "alphabetic";
    c.fillStyle = COL.TINTA; c.font = fm(26, true); c.fillText("PROMPT", 22, 40);
    const vx = 22 + c.measureText("PROMPT ").width;
    c.fillText("v1", vx, 40);
    const tacha = smooth(prog(t, m.cambia + .1, m.cambia + .4));
    if (tacha > 0) { c.strokeStyle = COL.ACENTO; c.lineWidth = 4; c.beginPath(); c.moveTo(vx - 4, 31); c.lineTo(vx - 4 + 42 * tacha, 31); c.stroke(); }
    if (v2 > 0) { c.save(); c.globalAlpha *= v2; c.fillStyle = COL.ACENTO; c.font = fs(36, true); c.fillText("v2", vx + 50, 42); c.restore(); }
    c.font = fs(28); c.fillStyle = COL.TINTA;
    let ls = envuelve(c, X.prompt, R.w - 44);
    if (ls.length > 2) ls = [ls[0], ls[1].replace(/\s*\S*$/, "") + " …"];
    ls.forEach((l, j) => c.fillText(l, 22, 90 + j * 32));
    // la línea nueva, a lápiz
    c.font = fs(28, true); c.fillStyle = COL.TINTA_AZUL;
    const reglas = envuelve(c, "+ " + X.regla, R.w - 44).slice(0, 2), y0r = 90 + ls.length * 32 + 10;
    let quedan = Math.floor(Math.max(0, t - m.cambia - .5) * 22), px = 22, py = y0r, escribiendo = false;
    reglas.forEach((l, j) => {
      const vis = l.slice(0, Math.max(0, quedan)); quedan -= l.length;
      if (vis) { c.fillText(vis, 22, y0r + j * 32); px = 22 + c.measureText(vis).width; py = y0r + j * 32; escribiendo = vis.length < l.length || j === reglas.length - 1; }
    });
    const total = reglas.reduce((s, l) => s + l.length, 0), acaba = m.cambia + .5 + total / 22;
    const aL = smooth(prog(t, m.cambia, m.cambia + .4)) * (1 - smooth(prog(t, acaba + .3, acaba + .8)));
    if (aL > .003) lapiz(c, px + 2 * vaiven(t, .17), py - 4 + (escribiendo ? 3 * Math.sin(t * 31) : 0), -.95, aL);
    c.restore();
    // pizarra
    const P = PIZ;
    c.save(); c.translate(P.x, P.y);
    sombra(c, 0, 0, P.w, P.h, 10, .55, 0, 18, 5, 4);
    const mg = c.createLinearGradient(0, 0, P.w, P.h); mg.addColorStop(0, "#6b4c33"); mg.addColorStop(1, "#4a3322");
    c.fillStyle = mg; rr(c, 0, 0, P.w, P.h, 10); c.fill();
    const sg = c.createLinearGradient(0, 0, 0, P.h); sg.addColorStop(0, "#222a26"); sg.addColorStop(1, "#161b18");
    c.fillStyle = sg; rr(c, 10, 10, P.w - 20, P.h - 20, 6); c.fill();
    c.fillStyle = COL.LUZ; c.font = fm(26, true); c.textAlign = "left"; c.textBaseline = "alphabetic"; c.fillText("CORRIDAS · miga-casos", 26, 48);
    const filas: [string, number[], number, number, string, number][] = [["v1", n1, m.juzga1, m.nota1, s1, a1], ["v2", n2, m.juzga2, m.nota2, s2, a2]];
    filas.forEach(([nom, notas, jz, nt, sc, ac], r) => {
      const ry = 98 + r * 74, vivo = r === 0 ? 1 : v2;
      c.save(); c.globalAlpha *= .35 + .65 * vivo;
      c.fillStyle = COL.LUZ; c.font = fm(30, true); c.textAlign = "left"; c.fillText(nom, 26, ry + 10);
      notas.forEach((v, i) => {
        const dx = 92 + i * (N > 1 ? Math.min(22, 240 / (N - 1)) : 0), k = prog(t, golpe(i, jz), golpe(i, jz) + .25);
        c.strokeStyle = "rgba(237,234,227,0.35)"; c.lineWidth = 2; c.beginPath(); c.arc(dx, ry, 8, 0, 6.2832); c.stroke();
        if (k > 0) { c.fillStyle = v ? "#4fae8c" : COL.ACENTO; c.beginPath(); c.arc(dx, ry, 8 * ease.outBack(k), 0, 6.2832); c.fill(); }
        const late = !v && r === 0 ? smooth(prog(t, nt + .4, nt + .8)) * (1 - smooth(prog(t, m.corre2 - .6, m.corre2))) : 0;   // el que falló, late
        if (late > .003) { const f = (t * 1.4) % 1; c.strokeStyle = `rgba(224,98,63,${late * (1 - f)})`; c.lineWidth = 3; c.beginPath(); c.arc(dx, ry, 9 + 16 * f, 0, 6.2832); c.stroke(); }
      });
      const a = ease.outBack(prog(t, nt, nt + .45));
      if (a > 0) {
        c.save(); c.globalAlpha *= clamp(a); c.textAlign = "right";
        c.fillStyle = ac === notas.length ? "#7fd0b0" : COL.LUZ; c.font = fm(40, true); c.fillText(sc, P.w - 26, ry + 14);
        c.fillStyle = COL.GRIS; c.font = fm(26); c.fillText(`${ac} de ${notas.length}`, P.w - 26, ry + 42);
        c.restore();
      }
      c.restore();
    });
    // antes y después: las columnas que cambiaron
    const dif = smooth(prog(t, m.nota2 + .5, m.nota2 + .9)) * (1 - smooth(prog(t, m.final - 1, m.final - .5)));
    if (dif > .003) {
      c.strokeStyle = COL.ACENTO; c.lineWidth = 3; c.globalAlpha *= dif;
      n1.forEach((v, i) => { if (v !== n2[i]) { const dx = 92 + i * (N > 1 ? Math.min(22, 240 / (N - 1)) : 0); rr(c, dx - 14, 98 - 20 - 4 * Math.sin(t * 5), 28, 74 + 40 + 8 * Math.sin(t * 5), 14); c.stroke(); } });
    }
    c.restore();
    c.restore();
  }

  // ---- la mesa: doce casos
  const tarjetas = C.map((k, i) => {
    const cel = celdaEn(i), u = ease.inOutCubic(prog(t, m.casos + .1 + i * .06, m.casos + 1 + i * .06));
    const rot = .012 * (((i * 7) % 5) - 2);
    const x = lerp(540, cel.x + cel.w / 2, u), y = lerp(760, cel.y + cel.h / 2, u) - 120 * Math.sin(u * Math.PI), s = lerp(.22, 1, u);
    return { k, i, cel, u, x, y, s, rot: lerp(i % 2 ? .3 : -.3, rot, u) };
  });
  tarjetas.forEach(({ k, i, cel, u, x, y, s, rot }) => {
    if (u <= 0) return;
    c.save(); c.globalAlpha = Math.min(1, u * 3) * (1 - smooth(prog(t, m.final - 1, m.final - .5)));
    c.translate(x, y); c.rotate(rot); c.scale(s, s); c.translate(-cel.w / 2, -cel.h / 2);
    sombra(c, 0, 0, cel.w, cel.h, 10, .45, 2, 14, 4, 3);
    const pg = c.createLinearGradient(0, 0, 0, cel.h); pg.addColorStop(0, "#f1ebde"); pg.addColorStop(1, COL.PAPEL2);
    c.fillStyle = pg; rr(c, 0, 0, cel.w, cel.h, 10); c.fill();
    const ilum = (i === iEj ? smooth(prog(t, m.ejemplo - .4, m.ejemplo)) * (1 - smooth(prog(t, m.ejemplo + 3.4, m.ejemplo + 3.8))) : 0)
      + (i === iFa ? smooth(prog(t, m.falla1 - .4, m.falla1)) * (1 - smooth(prog(t, m.falla1 + 3.8, m.falla1 + 4.2))) + smooth(prog(t, m.falla2 - .4, m.falla2)) * (1 - smooth(prog(t, m.falla2 + 3, m.falla2 + 3.4))) : 0);
    if (ilum > .003) { c.strokeStyle = `rgba(224,98,63,${ilum})`; c.lineWidth = 4; rr(c, 2, 2, cel.w - 4, cel.h - 4, 9); c.stroke(); }
    c.fillStyle = COL.TINTA; c.font = fm(26, true); c.textAlign = "left"; c.textBaseline = "alphabetic";
    corta(c, k.id, cel.w - 30).forEach((l, j) => c.fillText(l, 15, 36 + j * 29));
    // el pastel de cada corrida
    const p1 = ease.outBack(prog(t, pide(i, m.corre1), pide(i, m.corre1) + .35)), p2 = ease.outBack(prog(t, pide(i, m.corre2), pide(i, m.corre2) + .35));
    if (p1 > 0 && fin1 > .003) pastel(c, 84 + 40 * (1 - fin1), cel.h - 28, .9 * clamp(p1, 0, 1.2), i, fin1);
    if (p2 > 0) pastel(c, 84, cel.h - 28, .9 * clamp(p2, 0, 1.2), i + 2, 1);
    if (!(p1 > 0) && !(p2 > 0) || (fin1 < .5 && !(p2 > 0))) {               // el plato vacío, esperando
      c.save(); c.globalAlpha *= .5; c.strokeStyle = "rgba(28,30,36,0.35)"; c.lineWidth = 2; c.setLineDash([6, 6]);
      c.beginPath(); c.ellipse(84, cel.h - 28, 58, 15, 0, 0, 6.2832); c.stroke(); c.restore();
    }
    // la marca del juez
    const k1 = prog(t, golpe(i, m.juzga1), golpe(i, m.juzga1) + .3), k2 = prog(t, golpe(i, m.juzga2), golpe(i, m.juzga2) + .3);
    if (k1 > 0 && fin1 > .003) { c.save(); c.globalAlpha *= fin1; marca(c, cel.w - 44, cel.h - 48, 30, !!n1[i], k1); c.restore(); }
    if (k2 > 0) marca(c, cel.w - 44, cel.h - 48, 30, !!n2[i], k2);
    c.restore();
  });

  // ---- Miga: la máquina que corre los casos, de cuatro en cuatro
  const aMaq = aparece(t, m.corre1 - .8, .6) * (1 - smooth(prog(t, m.final - 1, m.final - .5)));
  maquina(c, MAQ[0], MAQ[1], MAQ_S, t, { golpes: [[m.corre1, m.corre1 + 3], [m.corre2, m.corre2 + 3]], alfa: aMaq, rotulo: "MIGA" });
  if (aMaq > .003) {
    c.save(); c.globalAlpha = aMaq; c.fillStyle = COL.LUZ; c.font = fs(34, true); c.textAlign = "left"; c.textBaseline = "alphabetic";
    c.fillText("Miga", 680, 1236); c.fillStyle = COL.ACENTO; c.font = fm(26, true); c.fillText(v2 > .5 ? "prompt v2" : "prompt v1", 680, 1272); c.restore();
  }
  for (const corre of [m.corre1, m.corre2]) for (let b = 0; b < Math.ceil(N / 4); b++) {
    const a = smooth(prog(t, corre + b, corre + b + .2)) * (1 - smooth(prog(t, corre + b + .7, corre + b + .95)));
    if (a <= .003) continue;
    for (let i = b * 4; i < Math.min(N, b * 4 + 4); i++) {
      const cel = celdaEn(i), tx = cel.x + 84, ty = cel.y + cel.h - 20;
      pista(c, [[MAQ[0] + (i % 4 - 1.5) * 30, MAQ[1] - 90], [MAQ[0] + (i % 4 - 1.5) * 60, MAQ[1] - 180], [tx, ty + 120], [tx, ty]], t, a);
    }
  }

  // ---- el juez pasa por los doce
  for (const jz of [m.juzga1, m.juzga2]) {
    const aj = aparece(t, jz - .5, .3) * (1 - smooth(prog(t, jz + .3 + N * .2, jz + .7 + N * .2)));
    if (aj <= .003) continue;
    const u = (t - jz - .05) / .2, k = clamp(Math.floor(u), 0, N - 1), f = clamp(u - k, 0, 1.6);
    const sitio = (i: number) => { const cel = celdaEn(clamp(i, 0, N - 1)); return [cel.x + cel.w - 44, cel.y + cel.h - 48 + 30]; };
    let [x, y] = sitio(k), baja = 0;
    if (u < 0) { const e = ease.outCubic(prog(t, jz - .5, jz)); x = lerp(1180, x, e); y = lerp(500, y, e); }
    else if (u < N) { const [xa, ya] = sitio(k - 1), mv = ease.inOutCubic(clamp(f / .6)); if (k > 0) { x = lerp(xa, x, mv); y = lerp(ya, y, mv); } baja = Math.sin(Math.PI * clamp((f - .6) / .4)); }
    else { const e = ease.inCubic(prog(t, jz + .05 + N * .2, jz + .6 + N * .2)); x = lerp(x, 1200, e); y = lerp(y, 600, e); }
    selloJuez(c, x, y, baja, aj);
  }

  // ---- un caso de cerca
  const ventanas: [number, number, number, string, number][] = [
    [iEj, m.ejemplo, 3.8, "", -1], [iFa, m.falla1, 4.2, X.uso1, 1], [iFa, m.falla2, 3.4, X.uso2, 2],
  ];
  for (const [i, t0, dur, uso, corrida] of ventanas) {
    const k = smooth(prog(t, t0, t0 + .6)) * (1 - smooth(prog(t, t0 + dur - .6, t0 + dur)));
    if (k <= .003 || !C[i]) continue;
    const caso = C[i], cel = celdaEn(i), G = { ...GRANDE, h: corrida > 0 ? GRANDE.h : 380 };
    c.save();
    c.fillStyle = `rgba(5,6,8,${.6 * k})`; c.fillRect(-200, GY - 14, 1480, 3 * PY + 20);
    const x = lerp(cel.x, G.x, k), y = lerp(cel.y, G.y, k), w = lerp(cel.w, G.w, k), h = lerp(cel.h, G.h, k);
    sombra(c, x, y, w, h, 14, .6, 0, 26, 7, 6);
    const pg = c.createLinearGradient(0, y, 0, y + h); pg.addColorStop(0, "#f4efe4"); pg.addColorStop(1, COL.PAPEL2);
    c.fillStyle = pg; rr(c, x, y, w, h, 14); c.fill();
    const ac = smooth(prog(k, .75, 1));
    if (ac > .003) {
      c.globalAlpha = ac; c.translate(G.x, G.y);
      c.textAlign = "left"; c.textBaseline = "alphabetic";
      c.fillStyle = COL.TINTA; c.font = fm(38, true); c.fillText(caso.id, 40, 70);
      c.fillStyle = COL.GRIS; c.font = fm(26); c.textAlign = "right"; c.fillText(`caso ${i + 1} de ${N}`, G.w - 40, 68); c.textAlign = "left";
      c.fillStyle = "rgba(28,30,36,0.25)"; c.fillRect(40, 96, G.w - 80, 2);
      c.fillStyle = COL.GRIS; c.font = fm(26); c.fillText("mensaje", 40, 144);
      c.fillStyle = COL.TINTA; c.font = fs(38);
      const ml = envuelve(c, `«${caso.msg}»`, G.w - 80).slice(0, 3);
      ml.forEach((l, j) => c.fillText(l, 40, 194 + j * 48));
      const ye = 194 + ml.length * 48 + 36;
      const fila = (y0: number, et: string, val: string, col: string, a0: number) => {
        const a = aparece(t, a0, .35); if (a <= .003) return;
        c.save(); c.globalAlpha *= a;
        c.fillStyle = COL.TINTA; c.font = fm(30, true); c.fillText(et, 40, y0 + (1 - a) * 8);
        c.fillStyle = col; c.font = fm(30); c.fillText(val, 40 + c.measureText(et + " ").width + 30, y0 + (1 - a) * 8);
        c.restore();
      };
      fila(ye, "espera", caso.espera.join(", ") || "nada", COL.TINTA_AZUL, t0 + .9);
      if (corrida > 0) {
        const ok = !!(corrida === 1 ? n1 : n2)[i];
        fila(ye + 56, "usó   ", String(uso ?? "").trim() || "nada", ok ? "#2c6b55" : COL.ACENTO, t0 + 1.7);
        const kv = prog(t, t0 + 2.4, t0 + 2.75);
        marca(c, G.w - 110, G.h - 104, 58, ok, kv);
        const an = aparece(t, t0 + 2.6, .35);
        if (an > .003) {
          c.save(); c.globalAlpha *= an; c.fillStyle = ok ? "#2c6b55" : COL.ACENTO; c.font = fs(36, true);
          const nota = String((corrida === 1 ? X.por1 : X.por2) ?? "");
          envuelve(c, nota, G.w - 260).slice(0, 2).forEach((l, j) => c.fillText(l, 40, G.h - 82 + j * 42));
          c.fillStyle = COL.GRIS; c.font = fm(26); c.fillText(`prompt v${corrida} · juez «camino»: ${ok ? 1 : 0}`, 40, G.h - 128);
          c.restore();
        }
      }
    }
    c.restore();
  }

  // ---- el teléfono (en el mundo: va con la cámara). Primero el WhatsApp de Luis y lo que hizo Miga (un sello con la
  // herramienta que usó); luego llegan los otros mensajes, que se vuelven los casos; al cerrar, la respuesta.
  const arriba = Math.max(1 - smooth(prog(t, m.casos - .2, m.casos + .5)), smooth(prog(t, m.final - .8, m.final - .1)));
  if (arriba > .003) {
    const otros = C.filter((_, i) => i !== iFa);
    const msgs: Msg[] = t < m.final - 1
      ? [{ de: "cliente", txt: C[iFa]?.msg ?? "", t: m.msg0, escribe: .6, hora: X.hora } as Msg,
         ...(X.resp1 ? [{ de: "negocio", txt: X.resp1, t: m.anota - .3, escribe: Math.max(.8, m.anota - .3 - m.puntos), hora: X.hora } as Msg] : []),
         ...otros.map((k, i) => ({ de: "cliente", txt: k.msg, t: m.otros + i * .3, hora: X.hora }) as Msg)]
      : [{ de: "cliente", txt: C[iFa]?.msg ?? "", t: -10, hora: X.hora }, { de: "negocio", txt: X.resp, t: m.final + .8, escribe: .8, hora: X.hora }];
    const bzz = (t0: number) => (t > t0 && t < t0 + .5 ? Math.sin((t - t0) * 70) * .022 * (1 - (t - t0) / .5) : 0);
    const vibra = bzz(Math.max(0, m.msg0)) + bzz(Math.max(0, m.msg0) + .75);
    const py = lerp(2080, 870, arriba) + 7 * vaiven(t, 7.7, 1);
    telefono(c, 540 + 5 * vaiven(t, 6.1) + 900 * vibra, py, 1, t, msgs, { rot: .05 * (1 - arriba) + .006 * vaiven(t, 9.3, 2) + vibra });
    // el sello: lo que usó Miga con ese mensaje (sale cuando llegan los otros)
    const ks = prog(t, m.anota, m.anota + .35), as = smooth(prog(t, m.anota, m.anota + .2)) * (1 - smooth(prog(t, m.otros - .6, m.otros - .1)));
    if (as > .003 && X.sello) {
      c.save(); c.globalAlpha *= as * arriba; c.translate(560, py + 160); c.rotate(-.1); const sc = lerp(1.7, 1, ease.outCubic(clamp(ks))); c.scale(sc, sc);
      c.font = fm(40, true); const w = c.measureText(X.sello).width + 70;
      c.fillStyle = "rgba(20,12,10,0.82)"; rr(c, -w / 2, -64, w, 128, 16); c.fill();
      c.strokeStyle = COL.ACENTO; c.lineWidth = 6; rr(c, -w / 2, -64, w, 128, 16); c.stroke();
      c.fillStyle = COL.ACENTO; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(X.sello, 0, -14);
      c.font = fs(32, true); c.fillStyle = "#ffd2b8"; c.fillText("pago anotado", 0, 34);
      c.restore();
    }
  }

  // ---- letreros
  c.setTransform(1, 0, 0, 1, 0, 0);
  bordes(c);
  cartel(c, t, m.anota + .3, m.regla0, "Miga usó registra_pago:", "nadie lo confirmó");
  cartel(c, t, m.regla0, m.pregunta, "regla nueva:", X.regla);
  cartel(c, t, m.pregunta, m.otros, "¿se arregló,", "sin romper otra cosa?");
  cartel(c, t, m.otros + .2, m.casos + 1.4, "una eval: una prueba", "con casos guardados");
  cartel(c, t, m.corre1 - 1.6, m.juzga1 - .1, "la tarea: correr a Miga", "con cada caso");
  cartel(c, t, m.juzga1, m.falla1, "el juez: ¿usó lo que hacía falta,", "y nada de más?");
  cartel(c, t, m.falla1 + .4, m.nota1, "sobra una que escribe:", "el caso falla");
  cartel(c, t, m.nota1 + .2, m.cambia, "sin la regla:", `${s1}, ${a1} de ${N}`);
  cartel(c, t, m.cambia + .1, m.corre2 - .5, "la regla entra", "en las instrucciones");
  cartel(c, t, m.corre2 - .5, m.nota2, "y se corren otra vez", `los ${NUM[N] ?? N}, no solo uno`);
  const bajan = n1.filter((v, i) => v > n2[i]).length;
  cartel(c, t, m.nota2 + .2, Math.min(m.final - .4, m.nota2 + 4.6), `${s1} → ${s2},`, bajan ? `${NUM[bajan]} bajó` : "ninguno bajó");
  c.restore();
}
