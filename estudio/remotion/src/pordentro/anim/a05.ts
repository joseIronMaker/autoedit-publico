// Clase 5 · LangGraph: estado, nodos y flechas. Un agente es un grafo con una flecha que regresa.
// Sofía pide un pastel por WhatsApp. El grafo se dibuja como VÍAS de tren vistas desde arriba:
//   · el ESTADO es la comanda que viaja en un vagoncito: una hoja con renglones (pedido, horno, anticipo, respuesta);
//   · cada NODO es un andén con su letrero (una función): cuando el vagón para, el andén escribe SU renglón y nada más;
//   · cada FLECHA (arista) es la vía que dice a qué andén sigue.
// Primero el workflow: una vía derecha, START → lee → checa → calcula → redacta → END. Luego el agente: un óvalo con dos
// andenes (modelo y herramientas) y una AGUJA después del modelo («¿pidió una herramienta?»). Cada vez que pidió, la aguja
// manda el vagón a herramientas y la vía de abajo — la flecha que regresa, encendida — lo devuelve al modelo. Cuando ya no
// pide nada, la aguja cambia y el vagón sale a END. En el agente el estado es la lista de mensajes (MessagesState): cada
// nodo AGREGA renglones (usuario, modelo, herramienta…); si una vuelta pidió dos herramientas, llegan dos renglones.
//
// TRAMOS (entre uno y otro el video enseña la terminal; todo sale de t y de g.m, así que retoma solo):
//   1 · [0, va_fin + 1.6]   el WhatsApp, el grafo entero, el workflow (cada andén escribe su renglón) y las vueltas del agente.
//   2 · [derecho - .3, fin] cierre: la cámara recorre la vía derecha y luego el óvalo con la flecha que regresa encendida;
//                           la lista de mensajes vuela al teléfono y llega la respuesta.
//
// MARCAS (g.m): msg miga grafo sube arranca lee va2 checa va3 calcula va4 redacta fin_a | agente entra
//   piensa1 aguja1 va_h1 [herr1] regresa1 … piensaN agujaN va_hN regresaN | piensa{N+1} aguja_fin va_fin | derecho vuelta_c sale fin.
//   miga = la cámara se aleja del teléfono (patrón de arranque: el teléfono vive en el mundo). grafo = la cámara enseña el
//   grafo entero y el teléfono se encoge a la esquina. sube = la comanda vuela del teléfono al vagón (1.1 s).
//   arranca/vaN = el vagón corre al andén siguiente (1.2 s). lee/checa/calcula/redacta = ese andén escribe su renglón.
//   fin_a = el vagón llega a END y la cámara se aleja. agente = la cámara cruza al óvalo. entra = START → modelo (1.3 s).
//   piensaK = la máquina teclea en la lista (lo que pide, o la respuesta en la última). agujaK = la pregunta (la primera vez
//   la aguja cambia; las siguientes duda y vuelve a «sí»). va_hK = modelo → herramientas (1.8 s la primera, 1.3 las demás).
//   herrK (opcional) = la estación sella. regresaK = la vía de abajo se enciende y el vagón vuelve (1.9 s / 1.4 s).
//   aguja_fin = la aguja cambia a END. va_fin = el vagón sube a END (1.5 s). derecho/vuelta_c = cámara del cierre.
//   sale = la lista vuela al teléfono y la respuesta llega a sale + 1.3. Opcionales: puntos (segundos de «escribiendo…»);
//   n_modelo / n_herr = la voz nombra el andén del modelo / el de herramientas y su letrero se enciende.
//
// SONIDOS (para P.grafico(..., sonidos={...})):
//   maquina:  [[lee+.5, …+len(pedido)/26], [redacta+.5, …+len(respuesta)/cps_resp], [piensaK, …+len(pide)/26], [piensa{N+1}, …]]
//   vuelos:   [sube, arranca, va2, va3, va4, fin_a, agente, entra, va_hK…, regresaK…, va_fin, sale]  (el vagón rueda)
//   tarjetas: [lee, checa, calcula, redacta]   (la tarjetita del andén vuela al renglón)
//   fichas:   [agujaK…, aguja_fin]             (la aguja cambia de vía)
//   sellos:   [herrK + .35…]
//   burbujas: [msg, sale+1.3]
//
// TEXTOS (g.txt) que llena la corrida grabada; los de TXT0 son DE PRUEBA, cifras incluidas. txt.vueltas = una por cada vez
// que el modelo pidió herramientas: {pide, devuelve: [un texto por herramienta], usa: [nombres], cat: "uno"|"todo"}.
// g.cps_resp = a qué velocidad se teclean las respuestas largas en las hojas (la respuesta se lee entera en el teléfono).
import { clamp, ease, lerp, prog, smooth } from "../../kit";
import { aparece, bez, bordes, COL, Ctx, dibujaAgenda, dibujaCatalogo, envuelve, estacion, fm, fs, maquina, mostrador, Msg, rr, sombra, telefono, vaiven } from "./mostrador";

export const DUR0 = 110.8;
const M0: Record<string, number> = {                              // DE PRUEBA: las marcas reales salen de la voz
  msg: 0, miga: 7.2, grafo: 11.7, sube: 16.2, arranca: 19.9, lee: 24.8, va2: 26.8, checa: 28.7, va3: 30.9, calcula: 32.4,
  va4: 34.0, redacta: 35.5, fin_a: 38.2, agente: 41.4, entra: 46.3,
  piensa1: 50, aguja1: 54.6, va_h1: 56.6, regresa1: 58.9, piensa2: 62.4, aguja2: 63, va_h2: 63.5, regresa2: 65.3,
  piensa3: 67.1, aguja_fin: 69.5, va_fin: 69.7, derecho: 97.6, vuelta_c: 100.2, sale: 104.2, fin: 110.8,
};
type Vuelta = { pide: string; devuelve: string[]; usa: string[]; cat?: string };
const TXT0 = {                                                    // DE PRUEBA: la corrida real los reemplaza
  pregunta: "Soy Sofía. Quiero un chocolate para 20 personas el viernes. ¿Cuánto dejo de anticipo?",
  pedido: "chocolate, mediano, viernes", horno: "viernes: quedan 3 de 6", anticipo: "$360",
  respuesta: "Hola, Sofía. El viernes sí hay lugar; el anticipo es de $360.",
  vueltas: [{ pide: "pide disponibilidad, catalogo", devuelve: ["viernes: quedan 3 de 6", "Chocolate: mediano $720"], usa: ["disponibilidad", "catalogo"], cat: "uno" },
            { pide: "pide catalogo", devuelve: ["Tres leches: chico $380 … (+5)"], usa: ["catalogo"], cat: "todo" }] as Vuelta[],
  respuesta_ag: "Hola, Sofía. El chocolate para 20 cuesta $720; el anticipo es de $360.",
  agenda: [["jueves", 4, 6], ["viernes", 3, 6], ["sábado", 6, 6]] as [string, number, number][], resalta_dia: 1,
  cat: [["tres leches", "$380 · $690"], ["chocolate", "$420 · $720"], ["zanahoria", "$450 · $780"], ["pay de queso", "$350"]] as [string, string][], resalta_cat: 1,
  hora: "12:20", hora2: "12:21",
};
const VERDE = "#2c6b55", AZUL = "#2c3e63";

// ------------------------------------------------------------------ vías: curvas muestreadas por largo de arco
type Via = { p: [number, number][]; L: number[] };
function deP(p: [number, number][]): Via { const L = [0]; for (let i = 1; i < p.length; i++) L.push(L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); return { p, L }; }
const une = (...vs: [number, number][][]) => deP(vs.flatMap((v, i) => (i ? v.slice(1) : v)));
const curva = (q: number[][], n = 40): [number, number][] => Array.from({ length: n + 1 }, (_, k) => bez(q, k / n));
const largo = (v: Via) => v.L[v.L.length - 1];
function en(v: Via, s: number) {
  s = clamp(s, 0, largo(v)); let i = 0; while (i < v.L.length - 2 && v.L[i + 1] < s) i++;
  const u = (s - v.L[i]) / Math.max(1e-6, v.L[i + 1] - v.L[i]), a = v.p[i], b = v.p[i + 1];
  return { x: lerp(a[0], b[0], u), y: lerp(a[1], b[1], u), ang: Math.atan2(b[1] - a[1], b[0] - a[0]) };
}
function dibujaVia(c: Ctx, v: Via, alfa: number, luz = 0, luzColor = COL.ACENTO, s0 = 0, s1 = 1e9, mas: [number, string, number, number][] = []) {
  if (alfa <= .003) return;
  c.save(); c.globalAlpha *= alfa;
  const Lt = largo(v);
  for (let s = 8; s < Lt; s += 26) { const q = en(v, s); c.save(); c.translate(q.x, q.y); c.rotate(q.ang); c.fillStyle = "#4b3a2b"; rr(c, -6, -34, 12, 68, 3); c.fill(); c.fillStyle = "rgba(255,220,180,0.06)"; c.fillRect(-6, -34, 3, 68); c.restore(); }
  for (const [lz, col, a0, a1] of [[luz, luzColor, s0, s1] as [number, string, number, number], ...mas]) {
    if (lz <= .003) continue;
    c.save(); c.globalAlpha *= lz * .45; c.strokeStyle = col; c.lineWidth = 34; c.lineCap = "round";
    c.beginPath(); let ok = false; for (let i = 0; i < v.p.length; i++) { if (v.L[i] < a0 || v.L[i] > a1) continue; if (!ok) { c.moveTo(v.p[i][0], v.p[i][1]); ok = true; } else c.lineTo(v.p[i][0], v.p[i][1]); } c.stroke(); c.restore();
  }
  for (const off of [-21, 21]) {
    c.beginPath();
    v.p.forEach((pt, i) => { const b = v.p[Math.min(i + 1, v.p.length - 1)], a = v.p[Math.max(i - 1, 0)], an = Math.atan2(b[1] - a[1], b[0] - a[0]); const x = pt[0] - Math.sin(an) * off, y = pt[1] + Math.cos(an) * off; if (i) c.lineTo(x, y); else c.moveTo(x, y); });
    c.strokeStyle = "#1c1d21"; c.lineWidth = 9; c.stroke(); c.strokeStyle = "#9aa0aa"; c.lineWidth = 5; c.stroke(); c.strokeStyle = "rgba(255,255,255,0.35)"; c.lineWidth = 1.5; c.stroke();
  }
  c.restore();
}
/** Una flecha pintada sobre los durmientes: el sentido de la arista. */
function flechaVia(c: Ctx, v: Via, s: number, alfa: number, color = COL.ACENTO) {
  if (alfa <= .003) return; const q = en(v, s);
  c.save(); c.globalAlpha *= alfa; c.translate(q.x, q.y); c.rotate(q.ang); c.fillStyle = color;
  c.beginPath(); c.moveTo(16, 0); c.lineTo(-10, -13); c.lineTo(-4, 0); c.lineTo(-10, 13); c.closePath(); c.fill(); c.restore();
}
function vagon(c: Ctx, x: number, y: number, ang: number, alfa: number) {
  if (alfa <= .003) return;
  c.save(); c.globalAlpha *= alfa; c.translate(x, y); c.rotate(ang);
  sombra(c, -66, -40, 132, 80, 10, .5, 0, 10, 4, 3);
  c.fillStyle = "#121316"; for (const [wx, wy] of [[-38, -34], [38, -34], [-38, 34], [38, 34]]) { rr(c, wx - 14, wy - 7, 28, 14, 5); c.fill(); }
  const g = c.createLinearGradient(0, -36, 0, 36); g.addColorStop(0, "#7a4a2c"); g.addColorStop(.5, "#a86a3e"); g.addColorStop(1, "#5e3820");
  c.fillStyle = g; rr(c, -64, -32, 128, 64, 10); c.fill(); c.strokeStyle = "#c8b48a"; c.lineWidth = 3; rr(c, -64, -32, 128, 64, 10); c.stroke();
  c.fillStyle = "#c8b48a"; c.beginPath(); c.arc(0, 0, 9, 0, 6.2832); c.fill();
  c.restore();
}
/** Tope de vía con su nombre (START / END, como en LangGraph). */
function tope(c: Ctx, v: Via, alFinal: boolean, nombre: string, alfa: number, esc = 1) {
  if (alfa <= .003) return; const q = en(v, alFinal ? largo(v) : 0);
  c.save(); c.globalAlpha *= alfa; c.translate(q.x, q.y); c.rotate(q.ang + (alFinal ? 0 : Math.PI));
  c.fillStyle = "#8f2f22"; rr(c, 14, -40, 22, 80, 5); c.fill(); c.fillStyle = COL.LUZ; for (let k = 0; k < 3; k++) c.fillRect(14, -30 + k * 24, 22, 8);
  c.restore();
  // el letrero se aparta del vagón (que se estaciona en el tope) y crece cuando la cámara se aleja (`esc`)
  const off = alFinal ? 110 : -120, dx = Math.cos(q.ang) * off, dy = Math.sin(q.ang) * off;
  c.save(); c.globalAlpha *= alfa; c.translate(q.x + dx, q.y + dy); c.scale(esc, esc); c.font = fm(46, true); const w = c.measureText(nombre).width + 44;
  c.fillStyle = "#1c1e24"; rr(c, -w / 2, -104, w, 70, 12); c.fill(); c.fillStyle = COL.LUZ; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(nombre, 0, -68);
  c.restore();
}
/** El letrero de un andén: el nombre de la función (nodo) y qué hace. */
function letreroNodo(c: Ctx, x: number, y: number, nombre: string, que: string, on: number, alfa: number, esc = 1) {
  if (alfa <= .003) return;
  c.save(); c.globalAlpha *= alfa; c.translate(x, y); c.scale(esc, esc); c.translate(-x, -y);
  c.font = fs(26, true); const w = Math.max(c.measureText(que).width, 140) + 48;
  c.fillStyle = "#3a3d45"; c.fillRect(x - w / 2 + 24, y + 70, 8, 24); c.fillRect(x + w / 2 - 32, y + 70, 8, 24);
  sombra(c, x - w / 2, y - 40, w, 110, 12, .4, 0, 10, 4, 3);
  c.fillStyle = "#1c1e24"; rr(c, x - w / 2, y - 40, w, 110, 12); c.fill();
  c.strokeStyle = `rgba(224,98,63,${.3 + .7 * on})`; c.lineWidth = 3; rr(c, x - w / 2, y - 40, w, 110, 12); c.stroke();
  c.fillStyle = on > .5 ? COL.ACENTO : COL.LUZ; c.font = fm(36, true); c.textAlign = "center"; c.textBaseline = "alphabetic"; c.fillText(nombre, x, y + 6);
  c.fillStyle = "rgba(237,234,227,0.75)"; c.font = fs(26, true); c.fillText(que, x, y + 48);
  c.restore();
}

// ------------------------------------------------------------------ el estado: la comanda con renglones
type Ren = { et: string; txt: string; t: number; sello?: boolean; cps?: number };
const EW = 430;
function armaEstado(c: Ctx, rs: Ren[], t: number, vacios: boolean) {
  c.save(); c.font = fm(24);
  let y = 78; const out: { r: Ren; y: number; ls: string[]; h: number }[] = [];
  for (const r of rs) {
    if (!vacios && t < r.t) continue;
    const ls = envuelve(c, r.txt, EW - 40), lleno = vacios ? smooth(prog(t, r.t + .1, r.t + .4)) : smooth(prog(t, r.t - .2, r.t + .15));
    const h = vacios ? 36 + 32 + (ls.length - 1) * 32 * lleno : (36 + ls.length * 32) * lleno;
    out.push({ r, y, ls, h }); y += h + 10;
  }
  c.restore();
  return { out, alto: y + 8 };
}
function hojaEstado(c: Ctx, x: number, yAbajo: number, s: number, t: number, rs: Ren[], vacios: boolean, alfa: number, sub = "la comanda que viaja") {
  if (alfa <= .003) return;
  const { out, alto } = armaEstado(c, rs, t, vacios);
  c.save(); c.globalAlpha *= alfa; c.translate(x, yAbajo); c.scale(s, s); c.translate(-EW / 2, -alto);
  sombra(c, 0, 0, EW, alto, 8, .45, 4, 18, 6, 4);
  c.fillStyle = COL.PAPEL; rr(c, 0, 0, EW, alto, 8); c.fill();
  const pg = c.createLinearGradient(0, 0, 0, alto); pg.addColorStop(0, "rgba(255,255,255,0.18)"); pg.addColorStop(1, "rgba(120,100,60,0.12)"); c.fillStyle = pg; rr(c, 0, 0, EW, alto, 8); c.fill();
  c.fillStyle = COL.TINTA; c.font = fm(22, true); c.textAlign = "left"; c.textBaseline = "alphabetic"; c.fillText("ESTADO", 20, 40);
  c.fillStyle = "rgba(28,30,36,0.5)"; c.font = fs(22, true); c.fillText(sub, 120, 40);
  c.strokeStyle = "rgba(200,80,60,0.45)"; c.lineWidth = 2; c.beginPath(); c.moveTo(16, 56); c.lineTo(EW - 16, 56); c.stroke();
  c.save(); c.beginPath(); c.rect(0, 0, EW, alto); c.clip();
  for (const { r, y, ls } of out) {
    c.fillStyle = "rgba(28,30,36,0.55)"; c.font = fm(22, true); c.fillText(r.et.toUpperCase(), 20, y + 20);
    if (r.sello && t > r.t) {
      const k = ease.outCubic(prog(t, r.t, r.t + .15)), w = Math.min(EW - 40, (() => { c.font = fm(24, true); return c.measureText(ls[0]).width + 26; })());
      c.save(); c.translate(20 + w / 2, y + 48); c.rotate(-.02); const e = 1.3 - .3 * k; c.scale(e, e); c.globalAlpha *= k;
      c.strokeStyle = VERDE; c.lineWidth = 3; rr(c, -w / 2, -20, w, 40, 6); c.stroke(); c.fillStyle = VERDE; c.font = fm(24, true); c.textAlign = "center"; c.fillText(ls[0], 0, 9, w - 10); c.restore(); c.textAlign = "left";
      continue;
    }
    c.font = fm(24); c.fillStyle = r.et === "usuario" || r.et === "mensaje" ? COL.TINTA : r.et === "modelo" ? "#c4502f" : AZUL;
    let n = r.t < -.5 ? 1e9 : Math.floor((t - r.t - (vacios ? .5 : 0)) * (r.cps ?? 26));
    ls.forEach((l, j) => { if (n > 0) c.fillText(l.slice(0, n), 20, y + 54 + j * 32); n -= l.length + 1; });
    if (vacios && t < r.t + .5) { c.strokeStyle = "rgba(28,30,36,0.25)"; c.setLineDash([4, 6]); c.beginPath(); c.moveTo(20, y + 58); c.lineTo(EW - 24, y + 58); c.stroke(); c.setLineDash([]); }
  }
  c.restore();
  c.restore();
}

// ------------------------------------------------------------------ la vía del workflow (parte A) y el óvalo del agente (parte B)
const VA = deP(Array.from({ length: 150 }, (_, i) => { const x = 160 + i * 20; return [x, 930 + 26 * Math.sin(x / 430)] as [number, number]; }));
const NODOS_A = [{ n: "lee", q: "saca el pedido · modelo" }, { n: "checa", q: "pregunta al horno · código" }, { n: "calcula", q: "saca el 50% · código" }, { n: "redacta", q: "escribe la respuesta · modelo" }];
const XA = [700, 1260, 1820, 2380];
const sDeX = (x: number) => { let i = 0; while (i < VA.p.length - 1 && VA.p[i][0] < x) i++; return VA.L[i]; };
const SA = [sDeX(200), ...XA.map(sDeX), sDeX(2900)];
const OC: [number, number] = [4250, 1000], RX = 280, RY = 300;
const arco = (a0: number, a1: number, n = 60): [number, number][] => Array.from({ length: n + 1 }, (_, k) => { const a = lerp(a0, a1, k / n); return [OC[0] + RX * Math.cos(a), OC[1] + RY * Math.sin(a)]; });
const PI = Math.PI, AG = 1.25 * PI;
const pAg = (): [number, number] => [OC[0] + RX * Math.cos(AG), OC[1] + RY * Math.sin(AG)];
const ENDB: [number, number] = [4100, 360], STARTB: [number, number] = [4130, 1540];
const R_ENTRA = une(curva([STARTB, [STARTB[0], 1400], [OC[0] + RX * Math.cos(.8 * PI) + 70, OC[1] + RY * Math.sin(.8 * PI) + 110], [OC[0] + RX * Math.cos(.8 * PI), OC[1] + RY * Math.sin(.8 * PI)]]), arco(.8 * PI, PI, 20));
const R_IDA = deP(arco(PI, 2 * PI)), R_VUELTA = deP(arco(0, PI));
const R_FIN = une(arco(PI, AG, 16), curva([pAg(), [pAg()[0] + 90, pAg()[1] - 110], [ENDB[0], ENDB[1] + 200], ENDB]));
const R_OVALO = deP(arco(0, 2 * PI, 120));
const MAQ_B: [number, number] = [3720, 1030], HERR: [number, number] = [4780, 1030];
const HOJA_L = OC[0] - RX - 250, HOJA_R = OC[0] + RX + 250, HOJA_Y = 990;   // dónde cuelga la comanda junto a cada andén
const TEL_P: [number, number, number] = [178, 560, .34];          // el teléfono chiquito, en la esquina (x, y, escala en pantalla)
/** La lista de mensajes crece: en la hoja caben los últimos `n`; los de antes se resumen en un renglón. */
function ventana(rs: Ren[], t: number, n: number): Ren[] {
  const vis = rs.filter((r) => t >= r.t - .2);
  if (vis.length <= n) return vis;
  const k = vis.length - n;
  return [{ et: "…", txt: `${k} ${k === 1 ? "mensaje" : "mensajes"} más arriba`, t: -1 }, ...vis.slice(-n)];
}

export function a05(c: Ctx, t: number, g: any) {
  const m: Record<string, number> = { ...M0, ...(g.m ?? {}) }, X = { ...TXT0, ...(g.txt ?? {}) };
  const CPS_R: number = g.cps_resp ?? 90;          // las respuestas largas se teclean rápido en la hoja: se leen en el teléfono
  const miga = m.miga, puntos = m.puntos ?? Math.min(2.3, Math.max(.6, miga - .5));
  const respAg: string = X.respuesta_ag;

  // ---- parte A: el vagón por la vía derecha
  const paradasA = [m.arranca, m.va2, m.va3, m.va4, m.fin_a];
  let sA = SA[0];
  paradasA.forEach((t0, i) => { sA = lerp(sA, SA[i + 1], ease.inOutCubic(prog(t, t0, t0 + 1.2))); });
  const qA = en(VA, sA);
  const nodoA = [m.lee, m.checa, m.calcula, m.redacta];
  const RA: Ren[] = [
    { et: "mensaje", txt: X.pregunta, t: -1 },
    { et: "pedido", txt: X.pedido, t: m.lee }, { et: "horno", txt: X.horno, t: m.checa },
    { et: "anticipo", txt: X.anticipo, t: m.calcula }, { et: "respuesta", txt: X.respuesta, t: m.redacta, cps: CPS_R },
  ];
  // ---- parte B: una vuelta por cada vez que el modelo pidió herramientas; la última vez contesta
  const VB: Vuelta[] = X.vueltas, nV = VB.length, ks = [...Array(nV).keys()];
  const PIE = (k: number) => m["piensa" + (k + 1)];                                  // k = nV: la que contesta
  const AGU = (k: number) => m["aguja" + (k + 1)] ?? PIE(k) + 1.2;
  const VAH = (k: number) => m["va_h" + (k + 1)];
  const dIda = (k: number) => (k ? 1.3 : 1.8), dVue = (k: number) => (k ? 1.4 : 1.9);
  const HER = (k: number) => m["herr" + (k + 1)] ?? VAH(k) + dIda(k) + .05;
  const REG = (k: number) => m["regresa" + (k + 1)];
  const rutasB: [number, Via, number][] = [[m.entra, R_ENTRA, 1.3],
    ...ks.flatMap((k) => [[VAH(k), R_IDA, dIda(k)], [REG(k), R_VUELTA, dVue(k)]] as [number, Via, number][]), [m.va_fin, R_FIN, 1.5]];
  let qB = en(R_ENTRA, 0);
  for (const [t0, v, d] of rutasB) if (t >= t0) qB = en(v, largo(v) * ease.inOutCubic(prog(t, t0, t0 + d)));
  const RB: Ren[] = [{ et: "usuario", txt: X.pregunta, t: -1 }];
  ks.forEach((k) => { RB.push({ et: "modelo", txt: VB[k].pide, t: PIE(k) }); VB[k].devuelve.forEach((d, j) => RB.push({ et: "herramienta", txt: d, t: HER(k) + .35 + .35 * j })); });
  RB.push({ et: "modelo", txt: respAg, t: PIE(nV), cps: CPS_R });
  // la aguja: a herramientas en la primera pregunta; en cada pregunta nueva duda un instante y vuelve a decir sí; al final, a END
  let aguja = smooth(prog(t, AGU(0), AGU(0) + .5));
  for (let k = 1; k < nV; k++) aguja -= .45 * Math.sin(Math.PI * prog(t, AGU(k), AGU(k) + .7));
  aguja *= 1 - smooth(prog(t, m.aguja_fin, m.aguja_fin + .5));                    // 1 = herramientas

  // ---- cámara
  type K = [number, number, number, number, number];
  const CAM: K[] = [                                                              // t, duración, z, x, y
    [0, 0, 1.62, 540, 600], [.12, Math.min(2.7, Math.max(.6, miga - .3)), 1.1, 540, 790],
    ...(miga > 4.5 ? [[2.9, miga - 2.9, 1.2, 610, 790]] as K[] : []),
    [miga, Math.min(2, Math.max(.4, m.grafo - miga)), 1, 540, 900],
    ...(m.grafo - miga > 3 ? [[miga + 2, m.grafo - miga - 2, 1.06, 545, 960]] as K[] : []),
    [m.grafo, 1.6, .3, 1610, 900],                                                // el grafo entero: vía, andenes, topes
    [m.sube, 1.2, 1.12, 420, 830],
    [m.fin_a, 1.4, .3, 1610, 860],
    [m.agente, 1.6, .74, 4240, 1000],
    [m.entra + .4, 1.1, 1.1, 3983, 850],
    ...ks.flatMap((k) => [[VAH(k), 1, .8, 4250, 760], [VAH(k) + dIda(k) - .4, 1, 1.08, 4522, 850], [REG(k), 1, .72, 4250, 1000],
      [PIE(k + 1) - .3, .9, k + 1 === nV ? 1 : 1.1, 3983, k + 1 === nV ? 800 : 850]] as K[]),
    [m.va_fin + .2, 1.2, .95, 4050, 640],
    [m.derecho, 1.5, .3, 1610, 880],                                              // cierre: el workflow, derecho
    [m.vuelta_c, 1.5, .74, 4250, 980],                                             // y el agente, con su flecha que regresa
    [m.sale, 1.2, .95, 4050, 640],
  ];
  let z = 1, cx = 540, cy = 870;
  for (const [t0, d, zz, xx, yy] of CAM) { const k = d ? smooth(prog(t, t0, t0 + d)) : t >= t0 ? 1 : 0; z = lerp(z, zz, k); cx = lerp(cx, xx, k); cy = lerp(cy, yy, k); }
  // en la parte A la cámara sigue al vagón
  const sigue = smooth(prog(t, m.sube + .6, m.arranca)) * (1 - smooth(prog(t, m.fin_a, m.fin_a + 1.2)));
  const crece = smooth(prog(t, m.va3, m.va4 + 1.2));                              // la hoja crece: la cámara se abre y sube
  cx = lerp(cx, qA.x + 40, sigue); cy = lerp(cy, 800 - 110 * crece, sigue); z = lerp(z, lerp(1.22, 1, crece) * (1 - .1 * paradasA.reduce((a, t0) => a + Math.sin(Math.PI * prog(t, t0, t0 + 1.2)), 0)), sigue);
  z *= 1 + .012 * vaiven(t, 7.3); cx += 8 * vaiven(t, 9.1, 1); cy += 10 * vaiven(t, 11.3, 2);

  const escL = clamp(.5 / z, 1, 1.8);                                             // letreros: crecen en los planos abiertos
  c.save();
  c.beginPath(); c.rect(0, 290, 1080, 1172); c.clip();
  mostrador(c, t, 1, 540, 900);
  c.setTransform(z, 0, 0, z, 540 - cx * z, 876 - cy * z);
  const apaga = 1 - smooth(prog(t, m.sale + .2, m.sale + 1));
  const aA = Math.max(aparece(t, m.grafo - .2, .6) * (1 - smooth(prog(t, m.agente + .6, m.agente + 1.4))),
    smooth(prog(t, m.derecho - .4, m.derecho + .3)) * apaga);
  const aB = smooth(prog(t, m.agente, m.agente + 1)) * apaga;

  // ================= parte A
  if (aA > .003) {
    const luzA = smooth(prog(t, m.fin_a + .4, m.fin_a + 1.2)) * (1 - smooth(prog(t, m.agente, m.agente + .5)))
      + smooth(prog(t, m.derecho + .4, m.derecho + 1.4)) * (1 - smooth(prog(t, m.vuelta_c, m.vuelta_c + .5)));
    dibujaVia(c, VA, aA, luzA, COL.ACENTO);
    for (let i = 0; i < 5; i++) flechaVia(c, VA, (SA[i] + SA[i + 1]) / 2, aA * .9);
    tope(c, VA, false, "START", aA, escL); tope(c, VA, true, "END", aA, escL);
    XA.forEach((x, i) => {
      const q = en(VA, SA[i + 1]), on = t > nodoA[i] - .4 && t < [m.va2, m.va3, m.va4, m.fin_a][i] + .3 ? 1 : 0;
      c.save(); c.globalAlpha = aA; c.fillStyle = "#3a3630"; rr(c, x - 150, q.y + 44, 300, 40, 6); c.fill(); c.fillStyle = "#4b4740"; rr(c, x - 150, q.y + 44, 300, 10, 4); c.fill(); c.restore();
      letreroNodo(c, x, q.y + 150, NODOS_A[i].n, NODOS_A[i].q, on, aA, escL);
      // la tarjetita: el andén devuelve SOLO lo que cambia y vuela a su renglón
      const u = prog(t, nodoA[i], nodoA[i] + .5);
      if (u > 0 && u < 1) {
        const [tx, ty] = bez([[x, q.y + 110], [x + 140, q.y + 40], [qA.x + 120, 560], [qA.x - 60, 520 + i * 44]], ease.inOutCubic(u));
        c.save(); c.globalAlpha = aA * (1 - smooth(prog(u, .8, 1))); c.translate(tx, ty); c.rotate(.2 * Math.sin(u * Math.PI));
        c.fillStyle = "#fff4dc"; rr(c, -70, -24, 140, 48, 6); c.fill(); c.strokeStyle = COL.ACENTO; c.lineWidth = 3; rr(c, -70, -24, 140, 48, 6); c.stroke();
        c.fillStyle = COL.ACENTO; c.font = fm(22, true); c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(RA[i + 1].et, 0, 2); c.restore();
      }
    });
    maquina(c, XA[0] + 270, en(VA, SA[1]).y + 140, .34, t, { golpes: [[m.lee + .5, m.lee + .5 + X.pedido.length / 26]], alfa: aA });
    maquina(c, XA[3] + 270, en(VA, SA[4]).y + 140, .34, t, { golpes: [[m.redacta + .5, m.redacta + .5 + X.respuesta.length / CPS_R]], alfa: aA });
    const pc = qA, alfaC = aparece(t, m.grafo + .8, .3);
    vagon(c, pc.x, pc.y, pc.ang, aA * alfaC);
    // la comanda: vuela del teléfono y luego viaja sobre el vagón
    const kS = ease.inOutCubic(prog(t, m.sube, m.sube + 1.1));
    const w0x = (TEL_P[0] - 540) / z + cx, w0y = (TEL_P[1] - 876) / z + cy;          // el teléfono, pasado a coordenadas del mundo
    const hx = lerp(w0x, pc.x, kS), hy = lerp(w0y, pc.y - 52, kS) - 120 * Math.sin(kS * Math.PI), hs = lerp(.3 / z, .9, kS);
    if (t > m.sube) {
      c.save(); c.globalAlpha = aA * smooth(prog(kS, .6, 1)); c.strokeStyle = "#c8b48a"; c.lineWidth = 6; c.beginPath(); c.moveTo(pc.x, pc.y); c.lineTo(hx, hy); c.stroke(); c.restore();
      hojaEstado(c, hx, hy, hs, t, RA, true, aA * smooth(kS * 2));
    }
  }

  // ================= parte B
  if (aB > .003) {
    const luzV = Math.max(smooth(prog(t, m.vuelta_c + .3, m.vuelta_c + .9)), ...ks.map((k) => smooth(prog(t, REG(k) - .2, REG(k) + .3)) * (1 - smooth(prog(t, REG(k) + 2, REG(k) + 2.6)))));
    const luzI = Math.max(0, ...ks.map((k) => smooth(prog(t, AGU(k) + .2, AGU(k) + .6)) * (1 - smooth(prog(t, VAH(k) + 1.8, VAH(k) + 2.4)))));
    dibujaVia(c, R_OVALO, aB, luzV, COL.ACENTO, 0, largo(R_OVALO) * .5, [[luzI, COL.ACENTO, largo(R_OVALO) * .5, largo(R_OVALO)]]);
    dibujaVia(c, R_ENTRA, aB); dibujaVia(c, R_FIN, aB, smooth(prog(t, m.aguja_fin, m.aguja_fin + .4)), "#7fb79f", largo(R_FIN) * .3, 1e9);
    const regresando = ks.some((k) => t > REG(k) - .2 && t < REG(k) + 2.4) || t > m.vuelta_c + .3;
    flechaVia(c, R_IDA, largo(R_IDA) * .62, aB); for (const f of [.25, .5, .75]) flechaVia(c, R_VUELTA, largo(R_VUELTA) * f, aB, regresando ? "#ffd2b8" : COL.ACENTO); flechaVia(c, R_FIN, largo(R_FIN) * .7, aB);
    tope(c, R_ENTRA, false, "START", aB, escL); tope(c, R_FIN, true, "END", aB, escL);
    // la aguja: el tramo de riel que apunta por el óvalo (a herramientas) o por la vía que sube a END
    const [ax, ay] = pAg();
    const aH = 1.4 * PI, dH = [OC[0] + RX * Math.cos(aH) - ax, OC[1] + RY * Math.sin(aH) - ay];
    const dF = (() => { const q = bez([pAg(), [pAg()[0] + 90, pAg()[1] - 110], [ENDB[0], ENDB[1] + 200], ENDB], .3); return [q[0] - ax, q[1] - ay]; })();
    const ang = lerp(Math.atan2(dF[1], dF[0]), Math.atan2(dH[1], dH[0]), aguja), colAg = aguja > .5 ? COL.ACENTO : "#7fb79f";
    // la pregunta, en medio del óvalo, con su palanca unida a la aguja por una varilla
    const kSi = ks.filter((k) => t >= AGU(k)).pop();
    const resp: [string, string] | null = t >= m.aguja_fin ? ["no: a END", "#7fb79f"] : kSi !== undefined && t < REG(kSi) + 1.6 ? ["sí: a herramientas", COL.ACENTO] : null;
    const t0R = t >= m.aguja_fin ? m.aguja_fin : kSi !== undefined ? AGU(kSi) : 0, kR = resp ? smooth(prog(t, t0R, t0R + .3)) : 0;
    c.save(); c.globalAlpha = aB; c.font = fs(30, true); c.textAlign = "left"; c.textBaseline = "alphabetic";
    const tw = Math.max(c.measureText("¿pidió una herramienta?").width, resp ? c.measureText(resp[0]).width : 0);
    const bw = tw + 100, bh = lerp(66, 110, kR), bx0 = OC[0] - bw / 2, by0 = OC[1] - 75 - bh / 2;
    const lx = bx0 + 42, ly = by0 + bh / 2 + 16, pa = lerp(-.6, .6, aguja);
    c.strokeStyle = "#8d8470"; c.lineWidth = 5; c.setLineDash([10, 8]); c.beginPath(); c.moveTo(lx, ly); c.lineTo(ax + 6, ay + 10); c.stroke(); c.setLineDash([]);
    c.strokeStyle = "#1c1d21"; c.lineWidth = 20; c.lineCap = "round"; c.beginPath(); c.moveTo(ax, ay); c.lineTo(ax + 110 * Math.cos(ang), ay + 110 * Math.sin(ang)); c.stroke();
    c.strokeStyle = colAg; c.lineWidth = 12; c.stroke();
    c.fillStyle = "#c8b48a"; c.beginPath(); c.arc(ax, ay, 12, 0, 6.2832); c.fill();
    sombra(c, bx0, by0, bw, bh, 12, .4, 0, 8, 4, 3);
    c.fillStyle = "rgba(14,15,19,0.94)"; rr(c, bx0, by0, bw, bh, 12); c.fill();
    c.strokeStyle = "rgba(224,98,63,0.45)"; c.lineWidth = 2; rr(c, bx0, by0, bw, bh, 12); c.stroke();
    c.fillStyle = "#2a2d35"; rr(c, lx - 20, ly - 6, 40, 26, 6); c.fill();
    c.strokeStyle = "#c8b48a"; c.lineWidth = 7; c.beginPath(); c.moveTo(lx, ly); c.lineTo(lx + 40 * Math.sin(pa), ly - 40 * Math.cos(pa)); c.stroke();
    c.fillStyle = colAg; c.beginPath(); c.arc(lx + 40 * Math.sin(pa), ly - 40 * Math.cos(pa), 10, 0, 6.2832); c.fill();
    c.fillStyle = COL.LUZ; c.fillText("¿pidió una herramienta?", bx0 + 84, by0 + 43);
    if (resp) { c.globalAlpha = aB * kR; c.fillStyle = resp[1]; c.fillText(resp[0], bx0 + 84, by0 + 88); }
    c.restore();
    // los andenes: modelo (izquierda) y herramientas (derecha, con las dos que tiene: la agenda y el catálogo)
    const nM = m.n_modelo ?? 1e9, nH = m.n_herr ?? 1e9;                         // opcionales: la voz nombra cada andén
    const enM = (t > nM && t < nH) || (t > m.entra + 1.2 && t < VAH(0) + .2) || ks.some((k) => t > REG(k) + 1.8 && t < (k + 1 < nV ? VAH(k + 1) : m.va_fin) + .2) ? 1 : 0;
    const kH = ks.find((k) => t > VAH(k) + dIda(k) - .1 && t < REG(k) + .2), enH = kH !== undefined || (t > nH && t < m.entra) ? 1 : 0;
    const usa = kH !== undefined ? VB[kH].usa : [], catTodo = kH !== undefined && VB[kH].cat === "todo";
    maquina(c, MAQ_B[0], MAQ_B[1] + 170, .5, t, { golpes: [...ks.map((k) => [PIE(k), PIE(k) + VB[k].pide.length / 26] as [number, number]), [PIE(nV), PIE(nV) + respAg.length / CPS_R]], alfa: aB });
    const objH = (cc: Ctx) => {
      cc.save(); cc.translate(-92, -6); cc.scale(.55, .55); dibujaAgenda(X.agenda, usa.includes("disponibilidad") ? X.resalta_dia : -1)(cc); cc.restore();
      cc.save(); cc.translate(92, -6); cc.scale(.55, .55); dibujaCatalogo(X.cat, usa.includes("catalogo") && !catTodo ? X.resalta_cat : -1)(cc);
      if (usa.includes("catalogo") && catTodo) { cc.strokeStyle = COL.ACENTO; cc.lineWidth = 7; rr(cc, -156, -100, 312, 192, 9); cc.stroke(); }
      cc.restore();
      cc.font = fm(17, true); cc.textAlign = "center"; cc.textBaseline = "middle";
      cc.fillStyle = usa.includes("disponibilidad") ? COL.ACENTO : "rgba(237,234,227,0.7)"; cc.fillText("disponibilidad", -92, 66);
      cc.fillStyle = usa.includes("catalogo") ? COL.ACENTO : "rgba(237,234,227,0.7)"; cc.fillText("catalogo", 92, 66);
    };
    estacion(c, HERR[0], HERR[1] + 175, .8, t, "", objH, { alfa: aB, activa: enH });
    c.save(); c.globalAlpha = aB; c.font = fs(42, true); c.textAlign = "center"; c.textBaseline = "alphabetic";
    c.fillStyle = enM ? COL.ACENTO : COL.LUZ; c.fillText("modelo", MAQ_B[0], MAQ_B[1] + 40);
    c.fillStyle = enH ? COL.ACENTO : COL.LUZ; c.fillText("herramientas", HERR[0], HERR[1] + 40);
    c.restore();
    // la lista de mensajes (el estado) cuelga del lado de afuera del andén donde está el vagón; en los trayectos viaja montada en él
    let hx = HOJA_L, hy = HOJA_Y;
    ks.forEach((k) => {
      if (t >= VAH(k)) { const u = ease.inOutCubic(prog(t, VAH(k), VAH(k) + 1.8)); hx = lerp(HOJA_L, HOJA_R, u); hy = HOJA_Y - 290 * Math.sin(PI * u); }
      if (t >= REG(k)) { const u = ease.inOutCubic(prog(t, REG(k), REG(k) + 1.9)); hx = lerp(HOJA_R, HOJA_L, u); hy = HOJA_Y + 300 * Math.sin(PI * u); }
    });
    const kSale = ease.inOutCubic(prog(t, m.sale, m.sale + 1.1));
    c.save(); c.globalAlpha = aB * smooth(prog(t, m.entra + 1, m.entra + 1.4)) * (1 - smooth(prog(t, m.va_fin, m.va_fin + .4))); c.strokeStyle = "#c8b48a"; c.lineWidth = 6; c.beginPath(); c.moveTo(qB.x, qB.y); c.lineTo(hx, hy - 10); c.stroke(); c.restore();
    hojaEstado(c, lerp(hx, 4050, kSale), lerp(hy, 700, kSale), lerp(.9, .3, kSale), t, ventana(RB, t, 3), false, aB * aparece(t, m.entra - .1, .4) * (1 - kSale), "la lista de mensajes");
    vagon(c, qB.x, qB.y, qB.ang, aB);
  }

  // ---- el teléfono: antes de que la comanda suba al vagón vive en el mundo (la cámara del arranque lo acerca y lo aleja)
  c.setTransform(1, 0, 0, 1, 0, 0);
  const llega = m.sale + 1.3;
  const msgs: Msg[] = [{ de: "cliente", txt: X.pregunta, t: m.msg - .25, hora: X.hora },
                       { de: "negocio", txt: respAg, t: llega, escribe: clamp(llega - puntos, .9, 1e4), hora: X.hora2 }];
  const bzz = (t0: number) => (t > t0 && t < t0 + .5 ? Math.sin((t - t0) * 70) * .022 * (1 - (t - t0) / .5) : 0);
  const vib = bzz(m.msg) + bzz(m.msg + .75);
  const vuelve = smooth(prog(t, m.sale, m.sale + 1)), kChico = smooth(prog(t, m.grafo, m.grafo + 1)) * (1 - vuelve);
  const enMundo = 1 - smooth(prog(t, m.grafo, m.grafo + .7));
  const tx = lerp(lerp(540, TEL_P[0], kChico), (540 - cx) * z + 540, enMundo), ty = lerp(lerp(870, TEL_P[1], kChico), (870 - cy) * z + 876, enMundo);
  const alfaTel = Math.max(1 - smooth(prog(t, m.sube + .2, m.sube + .8)), vuelve);
  const acerca = smooth(prog(t, llega + .6, m.fin));                              // al final, la cámara se acerca a la respuesta
  telefono(c, tx + 900 * vib, ty - 90 * acerca, lerp(lerp(1, TEL_P[2], kChico), z, enMundo) * (1 + .1 * acerca), t, msgs, { alfa: alfaTel, rot: vib });

  // ---- letreros
  const nota = (txt: string, t0: number, t1: number, y = 1400) => {
    if (t <= t0 || t >= t1) return;
    const k = aparece(t, t0, .3) * (1 - smooth(prog(t, t1 - .3, t1)));
    c.save(); c.globalAlpha = k; c.font = fs(40, true); const w = c.measureText(txt).width;
    c.fillStyle = "rgba(10,11,14,0.86)"; rr(c, 1030 - w - 28, y - 48 + (1 - k) * 10, w + 44, 66, 14); c.fill();
    c.fillStyle = COL.LUZ; c.textAlign = "right"; c.fillText(txt, 1026, y + (1 - k) * 10); c.restore();
  };
  nota("estado: la hoja que viaja", m.sube + .4, m.arranca);
  nota("nodo: lee la hoja y anota lo suyo", m.arranca + .2, m.va2);
  nota("flecha: a qué nodo sigue", m.va2 + .1, m.calcula);
  nota("un workflow: va derecho", m.fin_a + .6, m.agente + .4);
  nota("agente: modelo y herramientas", m.agente + 1.2, m.entra);
  nota("estado: la lista de mensajes", m.entra + .2, PIE(0));
  ks.forEach((k) => nota("la flecha que regresa", REG(k) + .2, REG(k) + 2.2));
  nota("ya no pide nada: a END", m.aguja_fin + .2, m.aguja_fin + 2.6);
  nota("workflow: un grafo que va derecho", m.derecho + .4, m.vuelta_c);
  nota("agente: una flecha que regresa", m.vuelta_c + .4, m.sale);
  bordes(c);
  c.restore();
}
