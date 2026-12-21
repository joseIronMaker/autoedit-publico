// f02 · «Foto o no pasó». La fábrica de software contada con una petición real del producto de eventos (el trabajo 012,
// «Pide nombre y celular»): por dónde pasa, quién la toca y cómo la atrapó el verificador con un doble clic.
// Un solo mundo, función pura del tiempo: la banda con sus estaciones. `g.modo` elige la cámara:
//   gancho     la máquina dice «Listo, ya quedó», le cae el sello «¿Y LA FOTO?» y llueven las fotos reales;
//   linea      la definición: la cámara recorre la línea entera, entra la petición y sale el cambio;
//   recorrido  la petición de estación en estación (escena.py la usa en tres tramos, con las mismas marcas);
//   plano      la fábrica entera en tinta, con lo que en este producto no se usó;
//   cierre     la máquina repite «Listo, ya quedó», y ahora trae su foto.
// Las fotos (`F`) son capturas reales que tomaron los agentes; todo lo demás es dibujo y el rótulo lo dice.
// Las marcas `g.m` las pone escena.py con los tiempos de la voz.
import { clamp, ease, lerp, prog, smooth } from "../../kit";
import { aparece, bordes, COL, comanda, Ctx, fm, fs, maquina, mostrador, rr, sombra, tecleados, vaiven } from "./mostrador";
import { banda, camara, Cuarto, cuarto, cursor, destelloEn, Flecha, foto, hoja, instrucciones, LATON, letreroEst, leyenda, navegador, onda, plano, puerta, Sello, sello, tarjeta, texto, VERDE_LUZ, VERDE_TINTA } from "./fabrica";

type Fotos = Record<string, HTMLImageElement>;
type M = Record<string, number>;

// ------------------------------------------------------------------ el mundo: dónde está cada estación
const X = { rec: 540, spec: 1540, con: 2540, pue: 3540, rev: 4540, ver: 5600, apr: 6750, fin: 7750 };
const BY = 950, BH = 470, HY = 1178;                                    // la banda (y, alto) y el centro de la hoja sobre ella
const TARJETA = [852, 184, 408, 508];                                   // el chat dentro de una foto de 1280×800 (px de la foto)

/** Una cantidad que va de un valor a otro en tramos [t0, dur, valor]: cada tramo parte de donde quedó el anterior. */
const tramos = (t: number, ini: number, ks: number[][]) => ks.reduce((v, [t0, d, x]) => lerp(v, x, smooth(prog(t, t0, t0 + d))), ini);
const escrito = (txt: string, t: number, t0: number, cps = 22) => txt.slice(0, tecleados(t, t0, txt.length, cps));
const miles = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ",");

/** El papel que sale de una máquina: lo que el agente escribe, renglón por renglón. */
function papel(c: Ctx, cx: number, cy: number, w: number, t: number, lineas: { txt: string; t: number; fuerte?: boolean; color?: string }[], alfa = 1) {
  const vivas = lineas.filter((l) => t >= l.t); if (!vivas.length || alfa <= .003) return;
  tarjeta(c, cx, cy, w, -.012, 1, vivas.map((l) => ({ txt: escrito(l.txt, t, l.t) || " ", f: l.fuerte ? fm(29, true) : fm(27), color: l.color ?? COL.TINTA_AZUL })), { alfa });
}
/** Un papel con renglones de código que crecen (no se lee: es el constructor escribiendo). */
function papelCodigo(c: Ctx, cx: number, cy: number, t: number, t0: number, t1: number) {
  const k = prog(t, t0, t1); if (t < t0 - .2) return;
  const W = 380, H = 250, a = aparece(t, t0 - .2, .25);
  c.save(); c.globalAlpha *= a; c.translate(cx - W / 2, cy - H / 2);
  sombra(c, 0, 0, W, H, 8, .5, 5, 16, 6, 4);
  c.fillStyle = "#14161b"; rr(c, 0, 0, W, H, 8); c.fill();
  const n = 9, anchos = [.5, .82, .7, .9, .46, .76, .88, .6, .72], sangria = [0, 1, 1, 2, 2, 1, 1, 0, 0];
  c.lineCap = "round";
  for (let i = 0; i < n; i++) {
    const ki = clamp(k * n - i); if (ki <= 0) break;
    const x0 = 44 + sangria[i] * 26, y = 30 + i * 24;
    c.strokeStyle = "rgba(127,183,159,0.9)"; c.lineWidth = 3; c.beginPath(); c.moveTo(22, y - 5); c.lineTo(22, y + 5); c.moveTo(17, y); c.lineTo(27, y); c.stroke();
    c.lineWidth = 9; c.strokeStyle = i % 3 === 1 ? "rgba(224,98,63,0.85)" : "rgba(237,234,227,0.75)";
    c.beginPath(); c.moveTo(x0, y); c.lineTo(x0 + (W - x0 - 26) * anchos[i] * ki, y); c.stroke();
  }
  c.restore();
}
/** La persona que decide: una ventanilla con su silueta. `on` la enciende. */
function persona(c: Ctx, cx: number, cy: number, s: number, on = 0, rotulo = "EL DUEÑO") {
  c.save(); c.translate(cx, cy); c.scale(s, s);
  const W = 250, H = 270;
  sombra(c, -W / 2, -H / 2, W, H, 18, .5, 0, 18, 6, 5);
  c.fillStyle = "#1a1c22"; rr(c, -W / 2, -H / 2, W, H, 18); c.fill();
  c.strokeStyle = on > .5 ? COL.ACENTO : "rgba(200,180,138,0.7)"; c.lineWidth = 3.5; rr(c, -W / 2, -H / 2, W, H, 18); c.stroke();
  const col = on > .5 ? "#f0c9b6" : "#c9c2b3";
  c.fillStyle = col; c.beginPath(); c.arc(0, -48, 44, 0, 6.2832); c.fill();
  c.beginPath(); c.moveTo(-88, 84); c.quadraticCurveTo(-84, 8, 0, 8); c.quadraticCurveTo(84, 8, 88, 84); c.closePath(); c.fill();
  c.fillStyle = on > .5 ? COL.ACENTO : LATON; c.font = fm(24, true); c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(rotulo, 0, H / 2 - 26);
  c.restore();
}

// ------------------------------------------------------------------ el mundo dibujado (todo lo que no es cámara)
function sellosDeLaHoja(m: M): Sello[] {
  return [
    { txt: "RIESGO ALTO", t: m.riesgo, color: COL.ACENTO }, { txt: "CON RESUMEN", t: m.resp + .55, color: COL.TINTA_AZUL },
    { txt: "CONSTRUIDO", t: m.puerta - .45, color: COL.TINTA_AZUL }, { txt: "3,331 ✓", t: m.verde + .15, color: VERDE_TINTA },
    { txt: "HALLAZGO", t: m.tia + .45, color: COL.ACENTO }, { txt: "FOTOS ✓", t: m.apr - 1, color: VERDE_TINTA },
    { txt: "UNA PERSONA", t: m.persona, color: COL.ACENTO }, { txt: "APROBADO", t: m.mia + .25, color: VERDE_TINTA },
  ];
}
/** Dónde va la hoja (x) en cada instante. */
function xHoja(t: number, m: M) {
  return tramos(t, X.rec - 40, [
    [m.spec - .25, .95, X.spec + 40], [m.con - .25, .95, X.con], [m.puerta - .25, .95, X.pue - 300], [m.rev - .75, 1.15, X.rev],
    [m.ver - .1, 1.15, X.ver - 440], [m.vuelta, 1.5, X.ver - 1500], [m.apr - .9, .001, X.apr - 760], [m.apr - .55, .95, X.apr - 20], [m.mia + 1.25, 1.2, X.apr + 1000],
  ]);
}

function mundo(c: Ctx, t: number, m: M, F: Fotos) {
  const hx = xHoja(t, m);
  banda(c, -700, X.fin + 900, BY, BH, hx / 70, 70);                     // la banda corre con la hoja

  // ---- 1 · recepción
  letreroEst(c, X.rec, 330, "RECEPCIÓN", "¿se entiende? ¿qué tan delicada es?", t > m.rec - .2 && t < m.spec ? 1 : 0);
  instrucciones(c, X.rec - 300, 720, -.07, 1.3, "intake.md");
  maquina(c, X.rec + 90, 800, .7, t, { golpes: [[m.rec + .35, m.riesgo + .3]], rotulo: "AGENTE" });
  papel(c, X.rec + 90, 590, 430, t, [{ txt: "pide datos de personas", t: m.rec + .45 }, { txt: "RIESGO: ALTO", t: m.riesgo - .35, fuerte: true, color: "#b8451f" }]);

  // ---- 2 · spec: metas, y la pregunta que sube al dueño
  letreroEst(c, X.spec, 330, "ESPECIFICACIÓN", "la petición, vuelta metas", t >= m.spec && t < m.con ? 1 : 0);
  instrucciones(c, X.spec - 455, 800, -.06, 1.2, "spec-writer.md");
  maquina(c, X.spec - 150, 850, .56, t, { golpes: [[m.spec + .6, m.pregunta - .1]], rotulo: "AGENTE" });
  if (t < m.pregunta + .5) papel(c, X.spec - 120, 620, 440, t, [{ txt: "METAS que se pueden comprobar", t: m.metas }], 1 - aparece(t, m.pregunta + .1, .35));
  {
    const sube = ease.outCubic(prog(t, m.pregunta, m.pregunta + .55));
    if (t >= m.pregunta) tarjeta(c, X.spec - 150, lerp(800, 590, sube), 470, -.02, lerp(.5, 1, sube),
      [{ txt: escrito("¿Cómo confirma la persona sus datos antes de unirse?", t, m.pregunta + .4, 27) || " ", f: fs(33), color: COL.TINTA }], { cabeza: "PREGUNTA AL DUEÑO", alfa: sube });
    persona(c, X.spec + 330, 650, 1, t >= m.resp - .15 && t < m.con ? 1 : 0);
    const r = ease.outCubic(prog(t, m.resp, m.resp + .3));
    if (t >= m.resp) tarjeta(c, X.spec + 255, 860, 330, .03, lerp(1.4, 1, r), [{ txt: "Con un resumen.", f: fs(38, true), color: "#b8451f" }], { alfa: r, cabeza: "RESPONDE", fondo: "#F4F0E7" });
  }

  // ---- 3 · construcción: el único puesto que escribe código, en un cuarto aparte
  letreroEst(c, X.con, 330, "CONSTRUCCIÓN", "el único puesto que escribe código", t >= m.con && t < m.puerta ? 1 : 0);
  cuarto(c, X.con - 440, 505, 880, 428, "cuarto aparte · una copia del proyecto", t, t < m.rec ? 1 : aparece(t, m.con - .6, .4));
  instrucciones(c, X.con - 320, 740, -.07, 1.3, "builder.md");
  maquina(c, X.con + 90, 830, .74, t, { golpes: [[m.con + .35, m.puerta - .5]], rotulo: "CONSTRUCTOR" });
  papelCodigo(c, X.con + 90, 672, t, m.con + .35, m.puerta - .5);

  // ---- 4 · la puerta: un script
  letreroEst(c, X.pue, 330, "PUERTA", "un script: aquí no hay agentes", t >= m.puerta && t < m.rev - .6 ? 1 : 0);
  {
    const corre = prog(t, m.puerta + .6, m.verde - .1), verde = t >= m.verde;
    puerta(c, X.pue, 770, BY + BH - 830, t, { n: 12, encendidos: 12 * corre, estado: verde ? 1 : 0, abre: prog(t, m.verde + .25, m.verde + .95), rotulo: "checks.sh" });
    const a = aparece(t, m.puerta + .5, .3);
    texto(c, miles(3331 * ease.outCubic(corre)), X.pue, 560, fm(84, true), verde ? VERDE_LUZ : COL.LUZ, a);
    texto(c, verde ? "pruebas, en verde" : "pruebas", X.pue, 632, fs(36, true), "#b9bcc5", a);
  }

  // ---- 5 · revisión: los que no escribieron nada
  letreroEst(c, X.rev, 330, "REVISIÓN", "los que no escribieron nada", t >= m.rev - .6 && t < m.ver ? 1 : 0);
  {
    const uno = t >= m.uno, otro = t >= m.otro;
    instrucciones(c, X.rev - 400, 660, -.06, 1.2, "reviewer-code.md", .55 + .45 * (uno ? 1 : 0));
    maquina(c, X.rev - 220, 850, .5, t, { golpes: [[m.uno, m.otro]], rotulo: "REVISOR" });
    papel(c, X.rev - 180, 640, 300, t, [{ txt: "¿errores?", t: m.uno + .1, fuerte: true }]);
    instrucciones(c, X.rev + 400, 660, .06, 1.2, "reviewer-security.md", .55 + .45 * (otro ? 1 : 0));
    maquina(c, X.rev + 220, 850, .5, t, { golpes: [[m.otro, m.ver - .2]], rotulo: "REVISOR" });
    papel(c, X.rev + 180, 640, 330, t, [{ txt: "¿huecos?", t: m.otro + .1, fuerte: true }]);
  }

  // ---- 5b · el verificador: un navegador de verdad y una cámara
  letreroEst(c, X.ver, 330, "VERIFICADOR", "usa el sitio como una persona", t >= m.ver ? 1 : 0);
  {
    const bx = X.ver - 215, by = 500, bw = 430, bh = 552, e = (bw - 8) / TARJETA[2];
    const pt = (ix: number, iy: number): [number, number] => [bx + 4 + (ix - TARJETA[0]) * e, by + 40 + (iy - TARJETA[1]) * e];
    const abre = t < m.rec ? 1 : aparece(t, m.abre, .35);                 // en la pasada de la definición ya está abierto
    // qué página se ve: la oferta → las áreas → el aviso → (clic) el resumen → (clic) «Ya eres parte»
    const d1 = m.doble, d2 = m.segundo, ciclo = t >= m.quien ? (t - m.quien) % 1.05 : -1;      // con la tía, el doble clic se repite
    const paso = t >= m.tia - .6 ? (ciclo < 0 || ciclo < .1 ? "aviso" : ciclo < .3 ? "resumen" : "unida")
      : t < m.usa + .25 ? "oferta" : t < m.aviso ? "areas" : t < d1 + .18 ? "aviso" : t < d2 + .2 ? "resumen" : "unida";
    const sig = paso === "oferta" ? "areas" : paso === "areas" ? "aviso" : paso === "aviso" ? "resumen" : "unida";
    const k2 = t >= m.tia - .6 ? 0 : paso === "oferta" ? aparece(t, m.usa + .1, .15) : paso === "areas" ? aparece(t, m.aviso - .15, .15) : paso === "aviso" ? aparece(t, d1 + .06, .12) : paso === "resumen" ? aparece(t, d2 + .08, .12) : 0;
    navegador(c, F[paso], bx, by, bw, bh, { url: "localhost:5223/eventos", alfa: abre, src: TARJETA, im2: F[sig], k2 });
    // el puntero: va al botón de la oferta, luego al del aviso, y ahí da los dos clics
    const b1 = pt(1048, 523), b2 = pt(1048, 655);
    const ux = tramos(t, bx + bw + 60, [[m.abre + .3, .6, b1[0]], [m.aviso - .5, .6, b2[0] + 30]]), uy = tramos(t, by + 200, [[m.abre + .3, .6, b1[1]], [m.aviso - .5, .6, b2[1] + 4]]);
    for (const tc of [m.usa, d1, d2]) onda(c, ux, uy, prog(t, tc, tc + .5));
    if (t > d1 + .35 && t < d2) { const lat = ((t - d1) % .8) / .8; onda(c, ux, uy, lat, "255,255,255", 34); }   // entre los dos clics: el botón nuevo, justo bajo el puntero
    // el doble clic de la tía (el mismo, otra vez y otra vez)
    if (t >= m.tia) for (let i = 0; i < 5; i++) { const tc = m.quien + i * 1.05; onda(c, ux, uy, prog(t, tc, tc + .4)); onda(c, ux, uy, prog(t, tc + .16, tc + .56)); }
    cursor(c, ux, uy, 1.25, abre * aparece(t, m.abre + .2, .2));
    // «Diario»: cada doble clic de la tía, una hoja más del calendario
    if (t >= m.quien) {
      const i = Math.min(4, Math.floor((t - m.quien) / 1.05)), t0 = m.quien + i * 1.05, k = ease.outCubic(prog(t, t0, t0 + .24));
      c.save(); c.translate(X.ver + 368, 436 - (1 - k) * 30); c.rotate(.035 - .12 * (1 - k)); c.globalAlpha = Math.min(1, k * 1.8);
      c.fillStyle = "rgba(0,0,0,0.32)"; rr(c, -119, 9, 250, 152, 12); c.fill();
      c.fillStyle = "#F4F0E7"; rr(c, -125, 0, 250, 152, 12); c.fill();
      c.fillStyle = "#b8451f"; rr(c, -125, 0, 250, 50, 12); c.fill(); c.fillRect(-125, 26, 250, 24);
      texto(c, "DOBLE CLIC", 0, 35, fm(26, true), "#F4F0E7", 1, "center");
      texto(c, ["LUNES", "MARTES", "MIÉRCOLES", "JUEVES", "VIERNES"][i], 0, 116, fm(36, true), COL.TINTA, 1, "center");
      c.restore();
    }
    // la cámara y sus fotos
    camara(c, X.ver + 400, 700, .85, t, destelloEn(t, [m.foto1, m.foto2, m.fotoX]), t < m.rec ? 1 : aparece(t, m.ver + .2, .35));
    const sale = (t0: number, b: [number, number]) => { const u = ease.outCubic(prog(t, t0 + .12, t0 + .6)); return [lerp(X.ver + 400, b[0], u), lerp(700, b[1], u) - 120 * Math.sin(u * Math.PI), u] as const; };
    if (t >= m.foto1 + .12) { const [x, y, u] = sale(m.foto1, [X.ver + 345, 1120]); foto(c, F.oferta, x, y, lerp(.5, -.07, u), lerp(.4, 1.05, u), { w: 230, h: 180, src: TARJETA, pie: "US1.1", marca: "ok", kmarca: prog(t, m.foto1 + .6, m.foto1 + .8) }); }
    if (t >= m.foto2 + .12) { const [x, y, u] = sale(m.foto2, [X.ver + 440, 1300]); foto(c, F.areas, x, y, lerp(.5, .06, u), lerp(.4, 1.05, u), { w: 230, h: 180, src: TARJETA, pie: "US1.3", marca: "ok", kmarca: prog(t, m.foto2 + .6, m.foto2 + .8) }); }
    if (t >= d1 && t < m.tia - .6) {
      const dos = t >= d2, txt = dos ? "CLIC 2 · 13 ms después" : "CLIC 1", w = dos ? 318 : 124, a = aparece(t, dos ? d2 : d1, .18), sube = (1 - a) * 14;
      c.save(); c.globalAlpha = a; c.fillStyle = dos ? "#b8451f" : "#14161c"; rr(c, X.ver + 22 - w / 2, 1072 + sube, w, 44, 22); c.fill();
      c.strokeStyle = dos ? "rgba(255,255,255,0.5)" : "rgba(214,188,130,0.75)"; c.lineWidth = 1.5; c.stroke(); c.restore();
      texto(c, txt, X.ver + 22, 1101 + sube, fm(20, true), "#F4F0E7", a, "center");
    }
    if (t >= m.fotoX + .12) { const [x, y, u] = sale(m.fotoX, [X.ver + 130, 1290]); foto(c, F.unida, x, y, lerp(.5, -.03, u), lerp(.4, 1.3, u), { w: 230, h: 180, src: TARJETA, arriba: 1, pie: "E4 · doble clic", marca: "mal", kmarca: prog(t, m.fotoX + .65, m.fotoX + .85) }); }
  }

  // ---- 6 · aprobación: entra, o lo decide una persona
  letreroEst(c, X.apr, 330, "APROBACIÓN", "entra… o lo decide una persona", t >= m.apr - .5 ? 1 : 0);
  instrucciones(c, X.apr - 445, 820, -.06, 1.2, "approver.md");
  maquina(c, X.apr - 170, 850, .56, t, { golpes: [[m.apr + .2, m.persona - .1]], rotulo: "AGENTE" });
  papel(c, X.apr - 150, 620, 430, t, [{ txt: "todo pasó. Pero son", t: m.apr + .25 }, { txt: "datos de personas:", t: m.apr + 1.0 }, { txt: "DECIDE UNA PERSONA", t: m.persona - .6, fuerte: true, color: "#b8451f" }]);
  persona(c, X.apr + 330, 680, 1.05, t >= m.persona ? 1 : 0);
  sello(c, X.apr + 312, 900, -.08, "APROBADO", VERDE_LUZ, prog(t, m.mia, m.mia + .22), 54);

  // ---- 7 · el producto: lo que sale de la línea
  letreroEst(c, X.fin, 330, "EL PRODUCTO", "el cambio, ya adentro", 0);
  foto(c, F.final, X.fin, 860, -.03, 1.9, { w: 230, h: 286, src: TARJETA, pie: "el chat ya pide datos" });
  sello(c, X.fin - 205, 640, -.1, "HECHO", VERDE_TINTA, prog(t, m.hecho, m.hecho + .2), 60);
  sello(c, X.fin + 215, 850, .06, "PROBADO", VERDE_TINTA, prog(t, m.probado, m.probado + .2), 60);
  sello(c, X.fin - 175, 1075, -.05, "REVISADO", VERDE_TINTA, prog(t, m.revisado, m.revisado + .2), 60);

  // ---- la hoja de la petición, sobre la banda
  const cae = ease.outCubic(prog(t, m.entra, m.entra + .4));
  if (t >= m.entra) hoja(c, hx, HY - (1 - cae) * 260, lerp(-.2, -.025, cae) + .012 * vaiven(t, 5.1), lerp(1.35, 1, cae), t, { texto: "«Pide nombre y celular»", sellos: sellosDeLaHoja(m), alfa: cae });
}

// ------------------------------------------------------------------ el plano de la fábrica (hoja de 1000 × 1136)
const CX = 350, CW = 300, FH = 104, FY = (i: number) => 136 + i * 122;   // la columna central: la línea
const NO_USADOS = ["banco", "grafo", "repaso", "entrenador", "vigias"];
function cuartos(tc: number, tl: number): Cuarto[] {
  const L = (i: number) => tl + i * .09, R = (i: number) => tl + .25 + i * .09, Z = (i: number) => tc + i * .1;
  return [
    { id: "recepcion", x: CX, y: FY(0), w: CW, h: FH, titulo: "1 RECEPCIÓN", sub: "¿se entiende? ¿qué", sub2: "tan delicada es?", quien: "agente", t: Z(0), fuerte: true },
    { id: "spec", x: CX, y: FY(1), w: CW, h: FH, titulo: "2 ESPECIFICACIÓN", sub: "metas que se pueden", sub2: "comprobar", quien: "agente", n: 2, t: Z(1), fuerte: true },
    { id: "construccion", x: CX, y: FY(2), w: CW, h: FH, titulo: "3 CONSTRUCCIÓN", sub: "el único puesto que", sub2: "escribe código", quien: "agente", t: Z(2), fuerte: true },
    { id: "puerta", x: CX, y: FY(3), w: CW, h: FH, titulo: "4 PUERTA", sub: "corre las pruebas:", sub2: "abre o no abre", quien: "script", t: Z(3), fuerte: true },
    { id: "revision", x: CX, y: FY(4), w: CW, h: FH, titulo: "5 REVISIÓN", sub: "seis revisores, y uno", sub2: "que los revisa a ellos", quien: "agente", n: 7, t: Z(4), fuerte: true },
    { id: "aprobacion", x: CX, y: FY(5), w: CW, h: FH, titulo: "6 APROBACIÓN", sub: "entra, o lo decide", sub2: "una persona", quien: "agente", t: Z(5), fuerte: true },
    { id: "producto", x: CX, y: FY(6), w: CW, h: 84, titulo: "EL PRODUCTO", sub: "el cambio, ya adentro", quien: "archivo", t: Z(6) },
    // a la izquierda: lo que la cuida
    { id: "cola", x: 30, y: FY(0), w: 290, h: FH, titulo: "COLA", sub: "peticiones escritas", sub2: "en español", quien: "archivo", t: L(0) },
    { id: "riesgo", x: 30, y: FY(1), w: 290, h: FH, titulo: "PISO DE RIESGO", sub: "datos, pagos, accesos:", sub2: "decide una persona", quien: "script", t: L(1) },
    { id: "dueno", x: 30, y: FY(2), w: 290, h: FH, titulo: "EL DUEÑO", sub: "contesta lo de negocio", sub2: "y aprueba lo delicado", quien: "persona", t: L(2) },
    { id: "cuarto", x: 30, y: FY(3), w: 290, h: FH, titulo: "CUARTO APARTE", sub: "cada cambio, en su", sub2: "copia del proyecto", quien: "script", t: L(3) },
    { id: "candados", x: 30, y: FY(4), w: 290, h: FH, titulo: "CANDADOS", sub: "niegan publicar,", sub2: "borrar y leer llaves", quien: "script", t: L(4) },
    { id: "banco", x: 30, y: FY(5), w: 290, h: FH, titulo: "BANCO DE PRUEBAS", sub: "mide a los revisores", quien: "script", t: L(5), usado: false },
    // a la derecha: lo que recuerda
    { id: "tablero", x: 680, y: FY(0), w: 290, h: FH, titulo: "TABLERO", sub: "cada petición,", sub2: "en su estación", quien: "script", t: R(0) },
    { id: "memoria", x: 680, y: FY(1), w: 290, h: FH, titulo: "MEMORIA", sub: "lecciones y decisiones", sub2: "de cada cambio", quien: "script", t: R(1) },
    { id: "grafo", x: 680, y: FY(2), w: 290, h: FH, titulo: "GRAFO", sub: "qué causó qué", quien: "script", t: R(2), usado: false },
    { id: "repaso", x: 680, y: FY(3), w: 290, h: FH, titulo: "REPASO", sub: "corrige la memoria", quien: "agente", t: R(3), usado: false },
    { id: "entrenador", x: 680, y: FY(4), w: 290, h: FH, titulo: "ENTRENADOR", sub: "aprende de lo corregido", quien: "agente", n: 2, t: R(4), usado: false },
    { id: "vigias", x: 680, y: FY(5), w: 290, h: FH, titulo: "VIGÍAS", sub: "miran y dejan peticiones", quien: "script", t: R(5), usado: false },
  ];
}
const mid = (i: number) => FY(i) + FH / 2;
function flechas(tc: number, tl: number): Flecha[] {
  return [
    ...[0, 1, 2, 3, 4, 5].map((i) => ({ a: [CX + CW / 2, FY(i) + FH] as [number, number], b: [CX + CW / 2, FY(i + 1)] as [number, number], t: tc + .06 + i * .1 })),
    ...[0, 1, 2, 3, 4].map((i) => ({ a: [320, mid(i)] as [number, number], b: [CX, mid(i)] as [number, number], t: tl + .1 + i * .09 })),
    ...[0, 1].map((i) => ({ a: [CX + CW, mid(i)] as [number, number], b: [680, mid(i)] as [number, number], t: tl + .35 + i * .09 })),
  ];
}

// ------------------------------------------------------------------ la escena
export function f02(c: Ctx, t: number, g: any, F: Fotos) {
  const modo = g.modo as string, m = g.m as M;
  c.save();
  c.beginPath(); c.rect(0, 290, 1080, 1172); c.clip();
  mostrador(c, t, 1, 540, 880);
  let luz = 0;                                                          // un destello que llena la ventana (el flash)

  if (modo === "gancho" || modo === "cierre") {
    const fin = modo === "cierre";
    const tl = fin ? m.listo2 : m.listo, ts = fin ? m.ahora + .45 : m.sello;
    const golpe = t >= ts ? Math.max(0, 1 - (t - ts) / .35) : 0;
    // el arranque se mueve desde el primer cuadro: la cámara entra con velocidad (no parte de cero) y la máquina ya está escribiendo
    const ac = ease.outCubic(prog(t, 0, 10));
    const z = fin ? 1.04 + .03 * smooth(prog(t, g.t0, g.t1)) : .9 + .17 * ac + .012 * golpe;
    c.setTransform(z, 0, 0, z, 540 - 540 * z + 7 * golpe * Math.sin(t * 90), 876 - (fin ? 880 : lerp(915, 868, ac)) * z);
    const avance = fin ? 0 : 20 * (ease.outCubic(prog(t, .46, .62)) + ease.outCubic(prog(t, 2.12, 2.28)));   // el rodillo sube el papel en cada salto de renglón
    const L = fin ? [{ txt: "Cambio 012: terminado.", t: g.t0 - 5, tipo: "fija" }, { txt: "Listo, ya quedó.", t: tl, cps: 13 }]
      : [{ txt: "Cambio 012: terminado.", t: -.5, cps: 24 }, { txt: "Pruebas: en verde.", t: 1.1, cps: 18 }, { txt: "Listo, ya quedó.", t: tl, cps: 13 }];
    comanda(c, 540 - 253, 420 - avance, -.012, 1.15, t, L as any, { w: 440, h: 560, titulo: "REPORTE DEL AGENTE", num: "Nº 012" });
    maquina(c, 540, 1275, 1, t, { golpes: fin ? [[tl, tl + 1.3]] : [[-.5, .44], [1.1, 2.1], [tl, tl + 1.3]], rotulo: "AGENTE" });
    if (!fin) {
      sello(c, 556, 838, -.12, "¿Y LA FOTO?", COL.ACENTO, prog(t, ts, ts + .2), 80);
      // llueven las fotos reales
      const P: [string, number, number, number, boolean, string][] = [
        ["g0", 300, 520, -.06, false, "la portada"], ["g1", 775, 600, .05, false, "el calendario"], ["g2", 250, 1010, .07, true, "en el celular"],
        ["g3", 590, 880, -.03, false, "cada evento"], ["g4", 850, 1120, -.07, true, "el chat"], ["g5", 500, 1232, .04, false, "el panel"], ["g6", 330, 760, .09, false, "los cursos"],
      ];
      const tiros: number[] = [];
      P.forEach(([k, x, y, rot, vertical, pie], i) => {
        const t0 = m["f" + i]; if (t0 === undefined || t < t0) return; tiros.push(t0);
        const u = ease.outCubic(prog(t, t0, t0 + .42));
        foto(c, F[k], lerp(540 + (x - 540) * .3, x, u), lerp(y - 520, y, u), lerp(rot + .5, rot, u), lerp(1.75, 1.22, u),
          vertical ? { w: 190, h: 330, pie, marca: "ok", kmarca: prog(t, t0 + .4, t0 + .6) } : { w: 330, h: 206, pie, marca: "ok", kmarca: prog(t, t0 + .4, t0 + .6) });
      });
      luz = .5 * destelloEn(t, tiros);
    } else {
      const u = ease.outCubic(prog(t, m.ahora, m.ahora + .45));
      if (t >= m.ahora) foto(c, F.final, lerp(980, 640, u), lerp(260, 850, u), lerp(.6, .06, u), lerp(2.4, 1.62, u), { w: 230, h: 286, src: TARJETA, pie: "ronda 5 · US1.5", marca: "ok", kmarca: prog(t, m.ahora + .45, m.ahora + .65) });
      sello(c, 455, 940, -.1, "AHORA SÍ", VERDE_TINTA, prog(t, ts, ts + .2), 66);   // tinta oscura y entero sobre la hoja y la foto: sobre el piso negro no se lee
      luz = .5 * destelloEn(t, [m.ahora]);
    }
  } else if (modo === "linea" || modo === "recorrido") {
    let cx: number, cy = 876, z = 1;
    if (modo === "linea") {
      cx = tramos(t, X.rec - 260, [[g.t0, m.entra - .75 - g.t0, X.apr + 120], [m.entra - .6, .5, X.rec], [m.sale - .5, .75, X.fin]]);
    } else {
      cx = tramos(t, X.rec, [[m.spec - .25, 1.0, X.spec - 60], [m.con - .25, 1.0, X.con], [m.puerta - .25, 1.0, X.pue - 110], [m.rev - .65, 1.2, X.rev], [m.ver - .15, 1.2, X.ver - 20], [m.abre + .05, .7, X.ver + 52],
        [m.aviso - .55, .8, X.ver], [m.tia - .6, .001, X.ver - 10], [m.vuelta, 1.4, X.ver - 430], [m.apr - 1, .001, X.apr], [m.mia + 1.25, 1.3, X.apr + 260]]);
      z = tramos(t, 1, [[m.abre + .05, .7, 1.22], [m.aviso - .55, .8, 1.5], [m.tia - .6, .001, 1.0]]);
      cy = tramos(t, 876, [[m.abre + .05, .7, 796], [m.aviso - .55, .8, 800], [m.tia - .6, .001, 876]]);
    }
    cx += 6 * vaiven(t, 9.3); z *= 1 + .008 * vaiven(t, 7.1, 1);
    c.setTransform(z, 0, 0, z, 540 - cx * z, 876 - cy * z);
    mundo(c, t, m, F);
    luz = .55 * destelloEn(t, [m.foto1, m.foto2, m.fotoX]);
  } else if (modo === "plano") {
    const z = tramos(t, 1.5, [[m.mas - .2, .9, 1], [m.cuida - .25, .7, 1.4], [m.ninguna - .2, .9, 1]]);
    const cx = tramos(t, 540, [[m.cuida - .25, .7, 413], [m.recuerda - .25, .7, 667], [m.ninguna - .2, .9, 540]]);
    const cy = tramos(t, 730, [[m.mas - .2, .9, 876], [m.cuida - .25, .7, 786], [m.ninguna - .2, .9, 876]]);
    c.setTransform(z, 0, 0, z, 540 - cx * z, 876 - cy * z);
    plano(c, 40, 308, 1000, 1136, t, cuartos(g.t0 - .5, m.mas - .1), flechas(g.t0 - .5, m.mas - .1), { titulo: "LA FÁBRICA, ENTERA", pie: "16 agentes · scripts · una persona", luces: t >= m.ninguna ? NO_USADOS : [] });
    c.save(); c.translate(40, 308);
    for (const [txt, x] of [["LO QUE LA CUIDA", 30], ["LA LÍNEA", CX], ["LO QUE RECUERDA", 680]] as const) texto(c, txt, x, 106, fm(21, true), "rgba(44,62,99,0.85)", aparece(t, x === CX ? g.t0 - .4 : m.mas, .3), "left");
    c.restore();
    leyenda(c, 70, 308 + 1136 - 34, aparece(t, m.mas + .4));
  }

  c.setTransform(1, 0, 0, 1, 0, 0);
  if (luz > .003) { c.fillStyle = `rgba(255,250,235,${luz})`; c.fillRect(0, 290, 1080, 1172); }
  bordes(c, 290, 1462, 56);
  c.restore();
}
