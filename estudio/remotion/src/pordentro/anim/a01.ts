// Clase 1 · Qué es un agente. Un cliente pregunta por WhatsApp; el modelo solo (la máquina de escribir) contesta lo
// primero que suena bien. Con herramientas y un ciclo, la comanda da vueltas: la máquina escribe qué quiere, el programa
// lleva el papel a la estación, la estación le pone el resultado como sello y el papel regresa. Cuando la máquina ya no
// pide nada, su respuesta sale al teléfono. Los tiempos (`g.m`) y los textos (`g.txt`) los pone escena.py desde la voz y
// la corrida grabada; los de aquí son solo para previsualizar.
import { clamp, ease, lerp, prog, smooth } from "../../kit";
import {
  aparece, bez, bordes, COL, comanda, Ctx, dibujaAgenda, dibujaCatalogo, escritoHasta, estacion, fs, letrero, maquina, mostrador, Msg, pista, telefono, vaiven,
} from "./mostrador";

const M0 = {
  msg: .3, sola: 5.5, inventa: 7.2, mal: 10, herr: 12.5, pide1: 15, lleva1: 17, recibe1: 18.4, vuelve1: 20,
  pide2: 21.5, lleva2: 23.3, recibe2: 24.7, vuelve2: 26.2, contesta: 27.6, sale: 31, fin: 35,
};
const TXT0 = {
  pregunta: "¿Tienen pastel de tres leches para el sábado? ¿Cuánto cuesta para 20 personas?",
  inventada: "¡Claro! Sí tenemos para el sábado. Para 20 personas son $480.",
  pide1: "pide → disponibilidad(\"sábado\")", sello1: "sábado: quedan 2",
  pide2: "pide → catalogo()", sello2: "tres leches, 20 p.: $650",
  respuesta: "Sí, el sábado todavía hay lugar. El de 20 personas cuesta $650.",
  hora: "10:42", hora2: "10:42",
};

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

export function a01(c: Ctx, t: number, g: any) {
  const m = { ...M0, ...(g.m ?? {}) }, X = { ...TXT0, ...(g.txt ?? {}) };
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
    const tramos: [number, Pose, Pose][] = [
      [m.herr + .6, arriba, maqP], [m.lleva1, maqP, agP], [m.vuelve1, agP, maqP], [m.lleva2, maqP, caP], [m.vuelve2, caP, maqP],
      [m.sale, maqP, { x: 540, y: 1020, s: .3, rot: 0, a: 0 }],
    ];
    p = arriba;
    for (const [t0, a, b] of tramos) if (t >= t0) p = t < t0 + 1.1 ? vuela(a, b, prog(t, t0, t0 + 1.1)) : b;
  }
  // ---- cámara: se acerca a lo que importa y nunca se queda quieta
  const CAM: [number, number, number, number, number][] = [                     // t, duración, z, x, y
    [0, 0, 1, 540, 880],
    [m.sola, 1.2, 1.1, 540, 1010], [m.inventa - .2, .8, 1.22, 540, 980],
    [m.herr, 1.4, .92, 540, 860],
    [m.pide1 - .2, .7, 1.2, 540, 960], [m.lleva1 + .2, 1, 1.36, AGENDA[0] + 70, 700], [m.vuelve1, 1.1, 1.2, 540, 960],
    [m.lleva2 + .2, 1, 1.36, CATALOGO[0] - 70, 700], [m.vuelve2, 1.1, 1.2, 540, 960],
    [m.sale, 1.2, 1, 540, 880],
  ];
  let z = 1, cx = 540, cy = 880;
  for (const [t0, d, zz, xx, yy] of CAM) { const k = d ? smooth(prog(t, t0, t0 + d)) : t >= t0 ? 1 : 0; z = lerp(z, zz, k); cx = lerp(cx, xx, k); cy = lerp(cy, yy, k); }
  z *= 1 + .012 * vaiven(t, 7.3); cx += 8 * vaiven(t, 9.1, 1); cy += 10 * vaiven(t, 11.3, 2);

  // ---- la capa vive entre la etiqueta de arriba y el rótulo de abajo
  c.save();
  c.beginPath(); c.rect(0, 290, 1080, 1172); c.clip();
  mostrador(c, t, 1, 540, 900);
  c.setTransform(z, 0, 0, z, 540 - cx * z, 876 - cy * z);

  // ---- las herramientas y el ciclo (solo en la segunda mitad)
  const apaga = 1 - smooth(prog(t, m.sale + .2, m.sale + 1));
  const hA = aparece(t, m.herr + .4, .5) * apaga, hC = aparece(t, m.herr + .7, .5) * apaga;
  const enAg = t > m.lleva1 + .9 && t < m.vuelve1 + .3 ? 1 : 0, enCa = t > m.lleva2 + .9 && t < m.vuelve2 + .3 ? 1 : 0;
  estacion(c, AGENDA[0], AGENDA[1], .8, t, "disponibilidad", dibujaAgenda([["jueves", 3, 6], ["viernes", 5, 6], ["sábado", 4, 6], ["lunes", 1, 6]], enAg ? 2 : -1), { alfa: hA, activa: enAg });
  estacion(c, CATALOGO[0], CATALOGO[1], .8, t, "catalogo", dibujaCatalogo([["tres leches", "$380 · $650"], ["chocolate", "$420 · $720"], ["zanahoria", "$450 · $780"], ["pay de queso", "$320"]], enCa ? 0 : -1), { alfa: hC, activa: enCa });
  const viaje = (t0: number) => smooth(prog(t, t0 - .3, t0)) * (1 - smooth(prog(t, t0 + 1.2, t0 + 1.6)));
  pista(c, [[470, 1040], [380, 900], [260, 820], [AGENDA[0], 640]], t, .9 * viaje(m.lleva1));
  pista(c, [[AGENDA[0] + 40, 700], [330, 900], [420, 980], [500, 1050]], t, .9 * viaje(m.vuelve1));
  pista(c, [[610, 1040], [700, 900], [820, 820], [CATALOGO[0], 640]], t, .9 * viaje(m.lleva2));
  pista(c, [[CATALOGO[0] - 40, 700], [750, 900], [660, 980], [580, 1050]], t, .9 * viaje(m.vuelve2));

  // ---- la comanda
  const L = sola
    ? [{ txt: X.pregunta, t: 0, tipo: "fija" as const, color: COL.TINTA }, { txt: X.inventada, t: m.inventa }, { txt: "SE LO INVENTÓ", t: m.mal, tipo: "sello" as const }]
    : [{ txt: X.pregunta, t: 0, tipo: "fija" as const, color: COL.TINTA },
       { txt: X.pide1, t: m.pide1, color: COL.ACENTO }, { txt: X.sello1, t: m.recibe1, tipo: "sello" as const, color: "#2c6b55" },
       { txt: X.pide2, t: m.pide2, color: COL.ACENTO }, { txt: X.sello2, t: m.recibe2, tipo: "sello" as const, color: "#2c6b55" },
       { txt: X.respuesta, t: m.contesta }];
  // En el rodillo, el papel sube conforme se escribe: lo último escrito queda siempre justo encima del rodillo.
  const escrito = escritoHasta(c, t, L, W);
  const sube = Math.max(0, escrito - 470) * p.s * (Math.abs(p.y - EN_MAQ.y) < 2 ? 1 : 0);
  if (p.a > .003) comanda(c, p.x - W * p.s / 2, p.y - H * p.s / 2 - sube, p.rot, p.s, t, L, { w: W, h: Math.max(H, escrito + 70), alfa: p.a, num: sola ? "Nº 0417" : "Nº 0418" });

  // ---- la máquina de escribir (tapa la parte baja de la comanda: el papel sale del rodillo)
  const golpes: [number, number][] = [
    [m.inventa, m.inventa + X.inventada.length / 26], [m.pide1, m.pide1 + X.pide1.length / 26], [m.pide2, m.pide2 + X.pide2.length / 26],
    [m.contesta, m.contesta + X.respuesta.length / 26],
  ];
  maquina(c, MAQ[0], MAQ[1], 1, t, { golpes, alfa: aparece(t, m.sola - .2, .6) * apaga });

  // ---- el teléfono: el problema entra aquí y la respuesta sale aquí
  const msgs: Msg[] = [{ de: "cliente", txt: X.pregunta, t: m.msg, hora: X.hora }, { de: "negocio", txt: X.respuesta, t: m.sale + 1.2, escribe: .9, hora: X.hora2 }];
  const fueraTel = smooth(prog(t, m.sola, m.sola + 1)) * (1 - smooth(prog(t, m.sale, m.sale + 1)));
  telefono(c, 540, lerp(870, 300, fueraTel), lerp(1, .45, fueraTel), t, msgs, { alfa: 1 - .92 * fueraTel });

  // ---- letreros en pantalla (no se mueven con la cámara)
  c.setTransform(1, 0, 0, 1, 0, 0);
  const vuelta = t > m.pide2 - .2 ? "vuelta 2" : t > m.pide1 - .2 ? "vuelta 1" : "";
  if (vuelta && t < m.contesta) { c.save(); c.globalAlpha = aparece(t, m.pide1 - .2) * (1 - smooth(prog(t, m.contesta - .3, m.contesta))); c.fillStyle = COL.ACENTO; c.font = fs(46, true); c.textAlign = "left"; c.fillText(vuelta, 56, 1400); c.restore(); }
  if (t > m.contesta && t < m.sale) letrero(c, 56, 1400, "ya no pide nada", t, m.contesta + .3, 42, undefined, "left");
  bordes(c);
  c.restore();
}
