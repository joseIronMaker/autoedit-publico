// Clase 1 · Qué es un agente. Un cliente pregunta por WhatsApp; el modelo solo (la máquina de escribir) contesta lo
// primero que suena bien. Con herramientas y un ciclo, la comanda da vueltas: la máquina escribe qué quiere, el programa
// lleva el papel a la estación, la estación le pone el resultado como sello y el papel regresa. Cuando la máquina ya no
// pide nada, su respuesta sale al teléfono. Los tiempos (`g.m`) y los textos (`g.txt`) los pone escena.py desde la voz y
// la corrida grabada; los de aquí son solo para previsualizar.
//
// Tramos (el montaje puede cortar a capturas entre uno y otro; todo sale de t):
//   A · msg … contesta   el mensaje, el modelo solo, las herramientas y las dos vueltas, hasta que teclea la respuesta.
//   C · mismo … fin      (opcional) el mismo modelo con manos y el ciclo; la respuesta sale al teléfono en `sale`.
// `g.paralelo`: el modelo pide las dos herramientas en la MISMA vuelta (dos pedidos en una respuesta, como en la corrida
// grabada): la comanda va a la agenda, de ahí al catálogo y regresa una sola vez (no se usa `vuelve1`).
// Marcas opcionales: miga (el teléfono se aleja), puntos (el cliente ve «escribiendo…»), lee / escribe (la cámara mira el papel / las teclas), nove (las
// herramientas aparecen apagadas: el modelo no las ve), ag / ca (cada herramienta se enciende), lee2 / decide (la cámara
// mira los resultados y luego la máquina), mismo / manos / otra.
// Sonidos: maquina [[inventa, +len(inventada)/cps_inv], [pide1, +len/26], [pide2, +len/26], [contesta, +len/cps_resp]];
//   sellos [mal, recibe1, recibe2]; vuelos [sola, herr, lleva1, vuelve1, lleva2, vuelve2, sale]; burbujas [msg, sale + 1.2].
import { clamp, ease, lerp, prog, smooth } from "../../kit";
import {
  aparece, bez, bordes, COL, comanda, rr, Ctx, dibujaAgenda, dibujaCatalogo, escritoHasta, estacion, fs, letrero, maquina, mostrador, Msg, pista, telefono, vaiven,
} from "./mostrador";

export const DUR0 = 36;
const M0 = {
  msg: .3, sola: 5.5, inventa: 7.2, mal: 10, herr: 12.5, pide1: 15, lleva1: 17, recibe1: 18.4, vuelve1: 20,
  pide2: 21.5, lleva2: 23.3, recibe2: 24.7, vuelve2: 26.2, contesta: 27.6, sale: 31, fin: 35,
};
const TXT0 = {
  pregunta: "¿Tienen tres leches para el sábado? ¿Cuánto para 20?",
  inventada: "Hola, sí podemos tenerlo listo para este sábado. El pastel de tres leches para 20 personas cuesta 650 pesos.",
  pide1: "pide → disponibilidad {'dia': 'sábado'}", sello1: "horno lleno (6 de 6)",
  pide2: "pide → catalogo {'producto': 'tres leches'}", sello2: "mediano (20) $690",
  respuesta: "Para este sábado ya tenemos el horno lleno. El tres leches mediano para 20 personas cuesta 690 pesos.",
  hora: "10:42", hora2: "10:43",
};
const NUNCA = 1e9;

// ------------------------------------------------------------------ dónde está cada cosa (mundo = pantalla con z = 1)
const MAQ: [number, number] = [540, 1300];
const EN_MAQ = { x: 540, y: 880, s: .8 };                 // centro de la comanda cuando está en el rodillo
const AGENDA: [number, number] = [275, 455], CATALOGO: [number, number] = [805, 455];
const EN_EST = (p: [number, number]) => ({ x: p[0], y: p[1] + 350, s: .68 });
const W = 440, H = 640;

type Pose = { x: number; y: number; s: number; rot: number; a: number };
const vuela = (a: Pose, b: Pose, u: number, alto = -160): Pose => {
  const k = ease.inOutCubic(clamp(u));
  const [x, y] = bez([[a.x, a.y], [a.x, a.y + alto], [b.x, b.y + alto], [b.x, b.y]], k);
  return { x, y, s: lerp(a.s, b.s, k), rot: lerp(a.rot, b.rot, k) + .12 * Math.sin(k * Math.PI), a: lerp(a.a, b.a, k) };
};

/** Un letrero abajo a la izquierda, sobre una placa oscura. */
function placa(c: Ctx, txt: string, a: number, color: string, px: number, cursiva = false) {
  if (a <= .003) return;
  c.save(); c.globalAlpha = a; c.font = fs(px, cursiva); const w = c.measureText(txt).width;
  c.fillStyle = "rgba(10,11,14,0.82)"; rr(c, 40, 1352, w + 36, px + 34, 14); c.fill();
  c.fillStyle = color; c.textAlign = "left"; c.textBaseline = "alphabetic"; c.fillText(txt, 58, 1352 + px + 8 + (1 - a) * 8);
  c.restore();
}

export function a01(c: Ctx, t: number, g: any) {
  const m: Record<string, number> = { ...M0, ...(g.m ?? {}) }, X = { ...TXT0, ...(g.txt ?? {}) };
  const mk = (k: string, def = NUNCA) => m[k] ?? def;
  const miga = mk("miga", m.sola - 2.5), ag = mk("ag", m.herr + .4), ca = mk("ca", m.herr + .7);
  const mismo = mk("mismo"), manos = mk("manos"), otra = mk("otra");
  const cpsI = g.cps_inv ?? 26, cpsR = g.cps_resp ?? 26, par = !!g.paralelo;
  // ---- poses de las dos comandas
  const maqP: Pose = { ...EN_MAQ, rot: 0, a: 1 };
  const telP: Pose = { x: 540, y: 760, s: .35, rot: -.05, a: 0 };
  const agP: Pose = { ...EN_EST(AGENDA), rot: -.04, a: 1 }, caP: Pose = { ...EN_EST(CATALOGO), rot: .04, a: 1 };
  const fuera: Pose = { x: -260, y: 980, s: .7, rot: -.5, a: 0 };
  const sola = t < m.herr + 1.2;
  let p: Pose;
  if (sola) {
    p = t < m.sola ? telP : t < m.sola + 1.2 ? vuela(telP, maqP, prog(t, m.sola, m.sola + 1.2), -60) : t < m.herr ? maqP : vuela(maqP, fuera, prog(t, m.herr, m.herr + 1.2), 0);
  } else {
    const arriba: Pose = { ...maqP, y: maqP.y - 900, a: 0 };
    const tramos: [number, Pose, Pose, number][] = par
      ? [[m.herr + .6, arriba, maqP, 1.1], [m.lleva1, maqP, agP, 1.1], [m.lleva2, agP, caP, .9], [m.vuelve2, caP, maqP, 1.1]]
      : [[m.herr + .6, arriba, maqP, 1.1], [m.lleva1, maqP, agP, 1.1], [m.vuelve1, agP, maqP, 1.1], [m.lleva2, maqP, caP, 1.1], [m.vuelve2, caP, maqP, 1.1]];
    tramos.push([m.sale, maqP, { x: 540, y: 1020, s: .3, rot: 0, a: 0 }, 1.1]);
    p = arriba;
    for (const [t0, a, b, d] of tramos) if (t >= t0) p = t < t0 + d ? vuela(a, b, prog(t, t0, t0 + d), a === agP && b === caP ? -120 : -160) : b;
  }
  // ---- cámara: se acerca a lo que importa y nunca se queda quieta. Lo que hay que leer queda a 26 px o más.
  const CAM: [number, number, number, number, number][] = [                     // t, duración, z, x, y
    [0, 0, 1.62, 540, 600], [.12, 2.7, 1.1, 540, 790], [miga, 2.4, 1, 540, 870],
    [m.sola, 1.2, 1.1, 540, 1010], [mk("lee"), .9, 1.6, 540, 770], [mk("escribe"), 1, 1.2, 540, 1080],
    [m.inventa - .2, .8, 1.36, 540, 960],
    [mk("nove"), 1.1, .94, 540, 860], [m.herr, 1.4, .92, 540, 860],
    [m.pide1 - .2, .7, 1.4, 540, par ? 900 : 920], [par ? m.pide2 : NUNCA, .8, 1.4, 540, 945],
    [m.lleva1 + .2, 1, 1.5, AGENDA[0] + 75, 740], [par ? NUNCA : m.vuelve1, 1.1, 1.2, 540, 960],
    [par ? NUNCA : m.pide2 - .2, .7, 1.4, 540, 960], [m.lleva2 + .1, par ? .9 : 1, 1.5, CATALOGO[0] - 75, 740], [m.vuelve2, 1.1, 1.2, 540, 960],
    [mk("lee2"), 1, 1.5, 540, 900], [mk("decide"), 1.2, 1.16, 540, 1000],
    [m.contesta - .1, .8, 1.45, 540, 975],
    [mismo, 1.2, 1.12, 540, 1060], [manos, 1.3, .9, 540, 830],
    [m.sale, 1.2, 1, 540, 880], [m.sale + 2.3, 1.6, 1.16, 560, 730],
  ];
  let z = 1, cx = 540, cy = 880;
  for (const [t0, d, zz, xx, yy] of CAM) { const k = d ? smooth(prog(t, t0, t0 + d)) : t >= t0 ? 1 : 0; z = lerp(z, zz, k); cx = lerp(cx, xx, k); cy = lerp(cy, yy, k); }
  z *= 1 + .012 * vaiven(t, 7.3); cx += 8 * vaiven(t, 9.1, 1); cy += 10 * vaiven(t, 11.3, 2);

  // ---- la capa vive entre la etiqueta de arriba y el rótulo de abajo
  c.save();
  c.beginPath(); c.rect(0, 290, 1080, 1172); c.clip();
  mostrador(c, t, 1, 540, 900);
  c.setTransform(z, 0, 0, z, 540 - cx * z, 876 - cy * z);

  // ---- las herramientas y el ciclo. Antes de tenerlas, el modelo no las ve: aparecen apagadas (`nove`).
  const apaga = 1 - smooth(prog(t, m.sale + .2, m.sale + 1));
  const fantasma = .26 * aparece(t, mk("nove"), .6);                                // sigue tenue hasta que cada una se enciende
  const hA = Math.max(fantasma, aparece(t, ag, .5)) * apaga, hC = Math.max(fantasma, aparece(t, ca, .5)) * apaga;
  const conManos = t > manos && t < m.sale ? 1 : 0;
  const sAg = par ? m.lleva2 + .3 : m.vuelve1 + .3, eCa = par ? m.lleva2 + .7 : m.lleva2 + .9;
  const enAg = (t > m.lleva1 + .9 && t < sAg) || conManos ? 1 : 0, enCa = (t > eCa && t < m.vuelve2 + .3) || conManos ? 1 : 0;
  const dias: [string, number, number][] = g.agenda ?? [["jueves", 2, 6], ["viernes", 4, 6], ["sábado", 6, 6], ["lunes", 2, 6]];
  const precios: [string, string][] = g.catalogo ?? [["tres leches", "$380 · $690"], ["chocolate", "$420 · $720"], ["zanahoria", "$450 · $780"], ["pay de queso", "$320"]];
  estacion(c, AGENDA[0], AGENDA[1], .8, t, "disponibilidad", dibujaAgenda(dias, enAg ? (g.dia_resalta ?? 2) : -1), { alfa: hA, activa: enAg });
  estacion(c, CATALOGO[0], CATALOGO[1], .8, t, "catalogo", dibujaCatalogo(precios, enCa ? 0 : -1), { alfa: hC, activa: enCa });
  const viaje = (t0: number) => smooth(prog(t, t0 - .3, t0)) * (1 - smooth(prog(t, t0 + 1.2, t0 + 1.6)));
  const ciclo = smooth(prog(t, otra, otra + .5)) * (1 - smooth(prog(t, m.sale - .4, m.sale)));
  pista(c, [[470, 1040], [380, 900], [260, 820], [AGENDA[0], 640]], t, .9 * Math.max(viaje(m.lleva1), ciclo));
  pista(c, [[AGENDA[0] + 40, 700], [330, 900], [420, 980], [500, 1050]], t, .9 * Math.max(par ? 0 : viaje(m.vuelve1), ciclo));
  pista(c, [[610, 1040], [700, 900], [820, 820], [CATALOGO[0], 640]], t, .9 * Math.max(par ? 0 : viaje(m.lleva2), ciclo));
  if (par) pista(c, [[AGENDA[0] + 90, 620], [430, 700], [650, 700], [CATALOGO[0] - 90, 620]], t, .9 * viaje(m.lleva2));
  pista(c, [[CATALOGO[0] - 40, 700], [750, 900], [660, 980], [580, 1050]], t, .9 * Math.max(viaje(m.vuelve2), ciclo));

  // ---- la comanda
  const L = sola
    ? [{ txt: X.pregunta, t: 0, tipo: "fija" as const, color: COL.TINTA }, { txt: X.inventada, t: m.inventa, cps: cpsI }, { txt: "SE LO INVENTÓ", t: m.mal, tipo: "sello" as const }]
    : par
    ? [{ txt: X.pregunta, t: 0, tipo: "fija" as const, color: COL.TINTA },
       { txt: X.pide1, t: m.pide1, color: COL.ACENTO }, { txt: X.pide2, t: m.pide2, color: COL.ACENTO },
       { txt: X.sello1, t: m.recibe1, tipo: "sello" as const, color: "#2c6b55" }, { txt: X.sello2, t: m.recibe2, tipo: "sello" as const, color: "#2c6b55" },
       { txt: X.respuesta, t: m.contesta, cps: cpsR }]
    : [{ txt: X.pregunta, t: 0, tipo: "fija" as const, color: COL.TINTA },
       { txt: X.pide1, t: m.pide1, color: COL.ACENTO }, { txt: X.sello1, t: m.recibe1, tipo: "sello" as const, color: "#2c6b55" },
       { txt: X.pide2, t: m.pide2, color: COL.ACENTO }, { txt: X.sello2, t: m.recibe2, tipo: "sello" as const, color: "#2c6b55" },
       { txt: X.respuesta, t: m.contesta, cps: cpsR }];
  // En el rodillo, el papel sube conforme se escribe: lo último escrito queda siempre justo encima del rodillo.
  const escrito = escritoHasta(c, t, L, W);
  const sube = Math.max(0, escrito - 470) * p.s * (Math.abs(p.y - EN_MAQ.y) < 2 ? 1 : 0);
  if (p.a > .003) comanda(c, p.x - W * p.s / 2, p.y - H * p.s / 2 - sube, p.rot, p.s, t, L, { w: W, h: Math.max(H, escrito + 70), alfa: p.a, num: sola ? "Nº 0417" : "Nº 0418" });

  // ---- la máquina de escribir (tapa la parte baja de la comanda: el papel sale del rodillo)
  const golpes: [number, number][] = [
    [m.inventa, m.inventa + X.inventada.length / cpsI], [m.pide1, m.pide1 + X.pide1.length / 26], [m.pide2, m.pide2 + X.pide2.length / 26],
    [m.contesta, m.contesta + X.respuesta.length / cpsR],
  ];
  maquina(c, MAQ[0], MAQ[1], 1, t, { golpes, alfa: aparece(t, m.sola - .2, .6) * apaga });

  // ---- el teléfono: el problema entra aquí y la respuesta sale aquí. Mientras tanto, el cliente ve «escribiendo…».
  const llega = m.sale + 1.2, espera = clamp(llega - mk("puntos", miga + .8), .9, NUNCA);
  const msgs: Msg[] = [{ de: "cliente", txt: X.pregunta, t: m.msg, hora: X.hora }, { de: "negocio", txt: X.respuesta, t: llega, escribe: espera, hora: X.hora2 }];
  const fueraTel = smooth(prog(t, m.sola, m.sola + 1)) * (1 - smooth(prog(t, m.sale, m.sale + 1)));
  // al llegar el mensaje, el teléfono vibra dos veces sobre el mostrador
  const bzz = (t0: number) => (t > t0 && t < t0 + .5 ? Math.sin((t - t0) * 70) * .022 * (1 - (t - t0) / .5) : 0);
  telefono(c, 540 + 900 * (bzz(m.msg) + bzz(m.msg + .75)), lerp(870, 300, fueraTel), lerp(1, .45, fueraTel), t, msgs,
           { alfa: 1 - .92 * fueraTel, rot: bzz(m.msg) + bzz(m.msg + .75) });

  // ---- letreros en pantalla (no se mueven con la cámara), sobre una placa para que se lean encima de lo que sea
  c.setTransform(1, 0, 0, 1, 0, 0);
  bordes(c);
  const vuelta = t > (par ? m.vuelve2 : m.pide2 - .2) ? "vuelta 2" : t > m.pide1 - .2 ? "vuelta 1" : "";
  if (vuelta && t < m.contesta) placa(c, vuelta, aparece(t, m.pide1 - .2) * (1 - smooth(prog(t, m.contesta - .3, m.contesta))), COL.ACENTO, 46, true);
  if (t > m.contesta && t < Math.min(m.sale, mismo)) placa(c, "ya no pide nada", aparece(t, m.contesta + .3) * (1 - smooth(prog(t, Math.min(m.sale, mismo) - .3, Math.min(m.sale, mismo)))), COL.LUZ, 42);
  if (t > otra && t < m.sale) placa(c, "otra vuelta, si le falta algo", aparece(t, otra + .1) * (1 - smooth(prog(t, m.sale - .3, m.sale))), COL.LUZ, 40);
  c.restore();
}
