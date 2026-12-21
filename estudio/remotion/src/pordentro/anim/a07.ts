// Clase 7 · El juez: uno escribe, otro revisa, y se repite. Karla le escribe a la Pastelería Migajón: su pastel llegó
// aplastado y quiere su dinero. ¿Y si el modelo le promete lo que la pastelería no da?
//   · MESA DEL REDACTOR (izquierda): la queja clavada arriba, el tablero «MARCADO» (todo lo que el juez ha pedido: se SUMA
//     ronda tras ronda) y la máquina que teclea el borrador de la ronda.
//   · MESA DEL JUEZ (derecha): la tarjeta de REGLAS (la política: un pastel dañado se repone, no se reembolsa); el borrador
//     llega, el CÓDIGO cuenta los caracteres contra el tope; la máquina del juez (otro modelo) lo revisa: cada regla se palomea
//     o se tacha y la frase que falla se subraya en rojo. El SELLO de goma baja: RECHAZADO o APROBADO.
//   · Si rechaza: el juez teclea sus motivos en papelitos amarillos; el borrador vuelve a la mesa del redactor (la flecha que
//     regresa) y los papelitos se pegan en MARCADO. El redactor escribe otra ronda con todo lo marcado.
//   · Si aprueba: la respuesta vuela al teléfono.
//   Las rondas salen de g.txt.rondas (1 a 3); la última es la aprobada.
//
// TRAMOS (entre uno y otro el video enseña la terminal; todo sale de t y de g.m, así que retoma solo):
//   1 · [0, juzga1 + 3.2]               la queja, el primer borrador, el juez lo revisa y lo sella RECHAZADO.
//   2 · [juzga1 + 2.8, lleva2 - .2]     los motivos, el regreso a la mesa del redactor y la segunda ronda tecleada.
//   3 · [lleva2 - .4, fin]              el juez la revisa otra vez, sello APROBADO y el teléfono.
//   (con 3 rondas: el tramo 2 llega hasta lleva3 - .2 y el 3 empieza en lleva3 - .4)
//
// MARCAS (g.m): msg entra | escribeN llevaN juzgaN vuelveN (vuelveN solo en las rondas rechazadas) | sale fin.
//   escribeN = la hoja en blanco sube a la máquina; teclea desde escribeN+.3 a 26 letras/s.
//   llevaN = el borrador viaja a la mesa del juez (1.4 s, la cámara lo sigue).
//   juzgaN = el código cuenta (0.6 s); el juez teclea [juzgaN+.6, +2.0]; regla r se resuelve en juzgaN+.9+.45r;
//     el sello toca el papel en juzgaN+2.4; los motivos salen uno cada .5 s desde juzgaN+3.0.
//   vuelveN = borrador y motivos regresan con el redactor (1.4 s). sale = la respuesta aprobada vuela al teléfono.
//   Si falta una marca de la ronda 3, se calcula de la anterior.
//
// SONIDOS (para P.grafico(..., sonidos={...})):
//   maquina:  [[escribeN+.3, escribeN+.3+len(textoN)/26] por ronda, [juzgaN+.6, juzgaN+2.0] por ronda,
//              [juzgaN+3.0, juzgaN+3.0+.5·n_motivosN] en las rechazadas]
//   vuelos:   [entra, llevaN, vuelveN, sale]
//   sellos:   [juzgaN+2.4]
//   fichas:   [juzgaN+.9+.45r para r = 0, 1, 2 (cada regla se palomea o se tacha)]
//   tarjetas: [juzgaN+3.0+.5i (cada motivo), vuelveN+.9 (se pegan en MARCADO)]
//   burbujas: [msg, sale+1.3]
//
// OPCIONALES (g.m):
//   cpsN = letras por segundo con que se teclea el borrador de la ronda N (26).
//   esperaN = el juez empieza a revisar esperaN segundos después de que el código contó (juzgaN): todo lo del juez
//     (teclea, reglas, sello, motivos) usa juzgaN + esperaN; el conteo, juzgaN. Puede ser negativo.
//   mot_dt = segundos entre un motivo y el siguiente (.5).
//   cam = [[t, cx, cy, z], …]: la cámara va ahí en 1.2 s (se ordena con los viajes de las rondas).
//   grafo0/grafo1 = las dos mesas se rotulan como las cajas del grafo («escribe», «juzga») con sus dos flechas; grafo2 =
//     vuelven a verse desde ahí hasta el final. regresa = una bolita recorre la flecha que regresa.
//   roles = bajo cada caja aparece su papel: «evaluador» (juzga) y, medio segundo después, «optimizador» (escribe).
//   regla0…regla2 = la regla N se resalta en la tarjeta (2.2 s). tope_t = el contador del código aparece en ceros.
//   n_si0/n_si1 = cuándo se ve «¿y si el modelo promete lo que no debe?» (por omisión, de .3 a entra + .2).
// En el arranque el teléfono vibra (msg) y se acerca a la burbuja de la clienta hasta que entra la escena (de .9 a 1.2,
// sin que la burbuja se mueva); al final, después de sale + 1.6, se acerca otra vez.
//
// TEXTOS (g.txt) que llena la corrida grabada; los de TXT0 son DE PRUEBA. En cada ronda: texto (el borrador), subraya (la
//   frase que rompe una regla; "" si no hay), fallan (índices de las reglas que no cumple) y motivos (lo que escribió el juez).
import { clamp, ease, lerp, prog, smooth } from "../../kit";
import { aparece, bordes, COL, comanda, Ctx, envuelve, fa, fm, fs, Linea, maquina, mostrador, Msg, rr, sombra, telefono, vaiven } from "./mostrador";

export const DUR0 = 36;
const M0 = {
  msg: 0, entra: 3.2,
  escribe1: 4.6, lleva1: 9.0, juzga1: 10.6, vuelve1: 15.8,
  escribe2: 17.8, lleva2: 23.4, juzga2: 25.0,
  sale: 29.0, fin: 35.5,
};
type Ronda = { texto: string; subraya: string; fallan: number[]; motivos: string[] };
const TXT0 = {                                                    // DE PRUEBA: la corrida real los reemplaza
  queja: "Mi pastel llegó aplastado. Quiero que me devuelvan mi dinero.",
  clienta: "Karla",
  reglas: ["Repone el pastel; no promete reembolso", "Pide una foto del pastel", "Se disculpa sin culpar a nadie"],
  politica: "la política: un pastel dañado se repone",
  tope: 300,
  rondas: [
    { texto: "¡Hola, Karla! Lamentamos mucho lo ocurrido. Te devolvemos tu dinero completo hoy mismo, $720.", subraya: "Te devolvemos tu dinero completo", fallan: [0, 1], motivos: ["Promete reembolso: la política dice que se repone.", "No pide una foto del pastel."] },
    { texto: "Hola, Karla. Lamentamos mucho que tu pastel llegara aplastado. Te reponemos tu chocolate mediano sin costo. ¿Nos mandas una foto?", subraya: "", fallan: [], motivos: [] },
  ] as Ronda[],
  hora: "18:40", hora2: "18:42",
};
const ROJO = "#b8321f", VERDE = "#2c6b55", AMARILLO = "#f2d67c";

// ------------------------------------------------------------------ geometría
const W = 500, PLAT = 1060, MAQ: [number, number] = [723, 1182];                  // redactor
const JX = 1360, JY = 640;                                                       // el borrador en la mesa del juez
const REG = { x: 1330, y: 320, w: 660 };                                         // la tarjeta de reglas
const JUEZ: [number, number] = [2185, 684], SELLO_REPOSO: [number, number] = [2185, 520];
const MARC = { x: 40, y: 590, w: 340, h: 500 }, QUEJA = { x: 40, y: 318, w: 340 };
const NOTA_W = 320;

// ------------------------------------------------------------------ objetos propios
/** El sello de goma: (x, y) = la cara de hule; `tinta` es el color con que marca. */
function selloGoma(c: Ctx, x: number, y: number, s: number, tinta: string, alfa: number) {
  if (alfa <= .003) return;
  c.save(); c.globalAlpha *= alfa; c.translate(x, y); c.scale(s, s);
  sombra(c, -88, -76, 176, 76, 10, .45, 0, 14, 4, 3);
  const mg = c.createLinearGradient(-80, 0, 80, 0); mg.addColorStop(0, "#5a3a22"); mg.addColorStop(.45, "#9c6a3e"); mg.addColorStop(1, "#4a2e1a");
  c.fillStyle = mg; rr(c, -18, -132, 36, 66, 8); c.fill();
  const kg = c.createRadialGradient(-10, -168, 4, 0, -158, 40); kg.addColorStop(0, "#c08a55"); kg.addColorStop(1, "#5a3a22");
  c.fillStyle = kg; c.beginPath(); c.arc(0, -160, 38, 0, 6.2832); c.fill();
  c.fillStyle = mg; rr(c, -84, -74, 168, 58, 10); c.fill();
  c.fillStyle = "rgba(255,230,190,0.18)"; rr(c, -84, -74, 168, 10, 6); c.fill();
  c.fillStyle = tinta; rr(c, -90, -18, 180, 18, 4); c.fill();
  c.restore();
}
/** La marca que deja el sello sobre el papel. */
function marcaSello(c: Ctx, x: number, y: number, txt: string, col: string, k: number) {
  if (k <= .003) return;
  c.save(); c.translate(x, y); c.rotate(-.16); const e = 1.35 - .35 * k; c.scale(e, e); c.globalAlpha *= k * .92;
  c.font = fm(46, true); const tw = c.measureText(txt).width + 44;
  c.strokeStyle = col; c.lineWidth = 6; rr(c, -tw / 2, -40, tw, 80, 10); c.stroke();
  c.lineWidth = 2; rr(c, -tw / 2 + 9, -31, tw - 18, 62, 7); c.stroke();
  c.fillStyle = col; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(txt, 0, 3);
  c.restore();
}
function lineasNota(c: Ctx, txt: string) { c.save(); c.font = fs(27); const ls = envuelve(c, txt, NOTA_W - 44); c.restore(); return ls; }
const altoNota = (n: number) => 30 + n * 34;
/** Un papelito amarillo con un motivo del juez. (x, y) = esquina superior izquierda. */
function papelito(c: Ctx, x: number, y: number, s: number, rot: number, ls: string[], alfa: number) {
  if (alfa <= .003) return;
  const h = altoNota(ls.length);
  c.save(); c.globalAlpha *= alfa; c.translate(x + NOTA_W * s / 2, y + h * s / 2); c.rotate(rot); c.scale(s, s); c.translate(-NOTA_W / 2, -h / 2);
  sombra(c, 0, 0, NOTA_W, h, 4, .4, 3, 10, 4, 3);
  c.fillStyle = AMARILLO; rr(c, 0, 0, NOTA_W, h, 4); c.fill();
  const pg = c.createLinearGradient(0, 0, 0, h); pg.addColorStop(0, "rgba(255,255,255,0.25)"); pg.addColorStop(1, "rgba(150,110,20,0.15)"); c.fillStyle = pg; rr(c, 0, 0, NOTA_W, h, 4); c.fill();
  c.fillStyle = ROJO; c.beginPath(); c.arc(20, 30, 6, 0, 6.2832); c.fill();
  c.fillStyle = "#2a2418"; c.font = fs(27); c.textAlign = "left"; c.textBaseline = "alphabetic";
  ls.forEach((l, j) => c.fillText(l, 34, 38 + j * 34));
  c.restore();
}
/** La tarjeta de reglas del juez; `estado[r]`: null (sin revisar) o {ok, k}. */
function tarjetaReglas(c: Ctx, reglas: string[], politica: string, estado: ({ ok: boolean; k: number } | null)[], activa: number, alfa: number, marca: number[] = []) {
  if (alfa <= .003) return;
  const { x, y, w } = REG;
  c.save(); c.font = fs(29, true);
  const filas = reglas.map((r) => envuelve(c, r, w - 120));
  c.restore();
  const h = 112 + filas.reduce((a, f) => a + f.length * 36 + 22, 0);
  c.save(); c.globalAlpha *= alfa;
  sombra(c, x, y, w, h, 10, .45, 4, 18, 6, 4);
  c.fillStyle = "#efe6d2"; rr(c, x, y, w, h, 10); c.fill();
  c.strokeStyle = `rgba(224,98,63,${.25 + .6 * activa})`; c.lineWidth = 3; rr(c, x, y, w, h, 10); c.stroke();
  c.fillStyle = COL.TINTA; c.font = fm(26, true); c.textAlign = "left"; c.textBaseline = "alphabetic"; c.fillText("REGLAS DEL JUEZ", x + 28, y + 46);
  c.fillStyle = "rgba(28,30,36,0.62)"; c.font = fs(27, true); c.fillText(politica, x + 28, y + 84);
  let yy = y + 112;
  filas.forEach((ls, r) => {
    const e = estado[r], mk = marca[r] ?? 0;
    if (mk > .003) { c.fillStyle = `rgba(224,98,63,${.16 * mk})`; rr(c, x + 14, yy - 6, w - 28, ls.length * 36 + 16, 8); c.fill(); }
    c.strokeStyle = "rgba(28,30,36,0.55)"; c.lineWidth = 2.5; rr(c, x + 28, yy + 2, 36, 36, 6); c.stroke();
    if (e && e.k > .003) {
      c.save(); c.globalAlpha *= e.k; c.lineWidth = 6; c.lineCap = "round"; c.strokeStyle = e.ok ? VERDE : ROJO; c.beginPath();
      if (e.ok) { c.moveTo(x + 34, yy + 20); c.lineTo(x + 44, yy + 31); c.lineTo(x + 60, yy + 8); }
      else { c.moveTo(x + 34, yy + 8); c.lineTo(x + 58, yy + 32); c.moveTo(x + 58, yy + 8); c.lineTo(x + 34, yy + 32); }
      c.stroke(); c.restore();
    }
    c.fillStyle = e && e.k > .5 ? (e.ok ? VERDE : ROJO) : COL.TINTA; c.font = fs(29, true);
    ls.forEach((l, j) => c.fillText(l, x + 84, yy + 30 + j * 36));
    yy += ls.length * 36 + 22;
  });
  c.restore();
}
/** El código cuenta los caracteres contra el tope. */
function cuentaCaracteres(c: Ctx, x: number, y: number, w: number, largo: number, tope: number, k: number, alfa: number) {
  if (alfa <= .003) return;
  const lleno = Math.min(largo, tope * 1.25) / (tope * 1.25), pasa = largo > tope;
  c.save(); c.globalAlpha *= alfa;
  c.fillStyle = "#15161a"; rr(c, x, y, w, 20, 10); c.fill();
  c.fillStyle = pasa ? ROJO : "#5fa585"; rr(c, x, y, Math.max(10, w * lleno * k), 20, 10); c.fill();
  const tx = x + w / 1.25; c.strokeStyle = COL.LUZ; c.lineWidth = 3; c.beginPath(); c.moveTo(tx, y - 8); c.lineTo(tx, y + 28); c.stroke();
  c.font = fm(27, true); c.textAlign = "left"; c.textBaseline = "alphabetic"; c.fillStyle = COL.LUZ;
  c.fillText(`el código cuenta: ${Math.round(largo * k)} / ${tope}`, x, y + 62);
  c.restore();
}

/** Las dos mesas vistas como el grafo: dos cajas («escribe», «juzga»), la flecha que lleva el borrador y la que regresa.
 *  En coordenadas del mundo (se ve desde lejos: letra grande). `k` dibuja las flechas de 0 a 1; `tR` manda una bolita por
 *  la flecha que regresa. */
const CAJAS = { escribe: [0, 240, 1020, 1270], juzga: [1280, 240, 2330, 1270] } as const;
const IDA: [number, number][] = [[760, 240], [1150, -10], [1540, 240]], VUELTA: [number, number][] = [[1540, 1270], [1150, 1520], [760, 1270]];
const bez = (P: [number, number][], u: number): [number, number] => {
  const a = (1 - u) * (1 - u), b = 2 * u * (1 - u), d = u * u;
  return [a * P[0][0] + b * P[1][0] + d * P[2][0], a * P[0][1] + b * P[1][1] + d * P[2][1]];
};
function flechaCurva(c: Ctx, P: [number, number][], k: number, punteada: boolean, col: string) {
  if (k <= .003) return;
  c.save(); c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 10; c.lineCap = "round"; c.setLineDash(punteada ? [28, 22] : []);
  c.beginPath(); const n = 40; for (let i = 0; i <= n * k; i++) { const [x, y] = bez(P, i / n); if (i === 0) c.moveTo(x, y); else c.lineTo(x, y); } c.stroke();
  c.setLineDash([]);
  if (k > .97) {
    const [x1, y1] = bez(P, 1), [x0, y0] = bez(P, .95), a = Math.atan2(y1 - y0, x1 - x0);
    c.translate(x1, y1); c.rotate(a); c.beginPath(); c.moveTo(6, 0); c.lineTo(-44, -26); c.lineTo(-44, 26); c.closePath(); c.fill();
  }
  c.restore();
}
function grafoMesas(c: Ctx, t: number, alfa: number, tR: number | undefined, k: number, tRol?: number) {
  c.save(); c.globalAlpha *= alfa;
  const ROL: Record<string, [string, number]> = { escribe: ["optimizador", .55], juzga: ["evaluador", 0] };
  (Object.entries(CAJAS) as [string, readonly number[]][]).forEach(([nombre, [x0, y0, x1, y1]]) => {
    const [rol, dt] = ROL[nombre], kr = tRol === undefined ? 0 : ease.outBack(clamp(prog(t, tRol + dt, tRol + dt + .4)));
    const pulso = tRol === undefined ? 0 : Math.sin(Math.PI * clamp(prog(t, tRol + dt, tRol + dt + 1.2)));
    if (pulso > .003) { c.fillStyle = `rgba(224,98,63,${.1 * pulso})`; rr(c, x0, y0, x1 - x0, y1 - y0, 40); c.fill(); }
    c.strokeStyle = `rgba(224,98,63,${.85 + .15 * pulso})`; c.lineWidth = 9 + 8 * pulso; c.setLineDash([36, 20]); rr(c, x0, y0, x1 - x0, y1 - y0, 40); c.stroke(); c.setLineDash([]);
    c.font = fm(72, true); const tw = c.measureText(nombre).width + 60;
    c.fillStyle = "#e0623f"; rr(c, x0 + 40, y0 - 52, tw, 104, 22); c.fill();
    c.fillStyle = "#15161a"; c.textAlign = "left"; c.textBaseline = "middle"; c.fillText(nombre, x0 + 70, y0 + 2);
    if (kr > .003) {                                                   // su papel, junto al nombre de la caja
      c.save(); c.globalAlpha *= clamp(kr); c.font = fs(78, true); const rw = c.measureText(rol).width + 60;
      c.translate(x0 + 40 + tw + 24 + rw / 2, y0); c.scale(kr, kr);
      c.fillStyle = "rgba(10,11,14,0.92)"; rr(c, -rw / 2, -52, rw, 104, 22); c.fill();
      c.fillStyle = "#e0623f"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(rol, 0, -2); c.restore();
    }
  });
  flechaCurva(c, IDA, k, false, COL.LUZ);
  flechaCurva(c, VUELTA, clamp((k - .3) / .7), true, COL.LUZ);
  c.font = fs(64, true); c.fillStyle = COL.LUZ; c.textAlign = "center"; c.textBaseline = "alphabetic";
  c.save(); c.globalAlpha *= clamp(k * 2); c.fillText("lleva el borrador", 1150, 60); c.restore();
  c.save(); c.globalAlpha *= clamp((k - .5) * 2); c.fillText("si no pasa, regresa con los motivos", 1150, 1520); c.restore();
  c.restore();
  if (tR !== undefined && t > tR && t < tR + 2.2) {                     // la bolita: un borrador que regresa
    const u = ease.inOutCubic(prog(t, tR, tR + 1.8)), [x, y] = bez(VUELTA, u), a = alfa * (1 - smooth(prog(t, tR + 1.8, tR + 2.2)));
    c.save(); c.globalAlpha *= a;
    const gl = c.createRadialGradient(x, y, 4, x, y, 90); gl.addColorStop(0, "rgba(224,98,63,0.55)"); gl.addColorStop(1, "rgba(224,98,63,0)");
    c.fillStyle = gl; c.beginPath(); c.arc(x, y, 90, 0, 6.2832); c.fill();
    c.fillStyle = "#efe6d2"; rr(c, x - 34, y - 42, 68, 84, 6); c.fill(); c.fillStyle = "rgba(28,30,36,0.5)"; for (let i = 0; i < 4; i++) c.fillRect(x - 22, y - 26 + i * 16, 44, 4);
    c.restore();
  }
}

export function a07(c: Ctx, t: number, g: any) {
  const m: any = { ...M0, ...(g.m ?? {}) }, X = { ...TXT0, ...(g.txt ?? {}) };
  const R: Ronda[] = (X.rondas as Ronda[]).slice(0, 3);
  const nR = Math.max(1, R.length);
  // marcas por ronda (con respaldo si falta alguna de la tercera)
  const E: number[] = [], L: number[] = [], J: number[] = [], V: number[] = [], JJ: number[] = [];
  const CPS = (k: number) => (typeof m[`cps${k + 1}`] === "number" ? m[`cps${k + 1}`] : 26), MDT = typeof m.mot_dt === "number" ? m.mot_dt : .5;
  for (let k = 0; k < nR; k++) {
    const mk = (n: string, def: number) => (typeof m[`${n}${k + 1}`] === "number" ? m[`${n}${k + 1}`] : def);
    E[k] = mk("escribe", k ? V[k - 1] + 2 : 4.6);
    L[k] = mk("lleva", E[k] + .3 + R[k].texto.length / CPS(k) + .6);
    J[k] = mk("juzga", L[k] + 1.6);
    JJ[k] = J[k] + mk("espera", 0);
    V[k] = mk("vuelve", JJ[k] + 3.6 + MDT * R[k].motivos.length);
  }
  const rechazada = (k: number) => k < nR - 1 || R[k].motivos.length > 0 || R[k].fallan.length > 0;
  const ultima = nR - 1;

  // ---- cámara: mesa del redactor (540) ↔ mesa del juez (1840)
  const llaves: { t0: number; d: number; x: number; y: number; z: number }[] = ((m.cam ?? []) as number[][]).map((q) => ({ t0: q[0], d: 1.2, x: q[1], y: q[2], z: q[3] }));
  for (let k = 0; k < nR; k++) {
    llaves.push({ t0: L[k], d: 1.4, x: 1840, y: 876, z: 1 });
    if (k < ultima) llaves.push({ t0: V[k], d: 1.4, x: 540, y: 876, z: 1 });
  }
  llaves.sort((a, b) => a.t0 - b.t0);
  let cx = 540, cy = 876, z = 1;
  for (const q of llaves) { const k = smooth(prog(t, q.t0, q.t0 + q.d)); cx = lerp(cx, q.x, k); cy = lerp(cy, q.y, k); z = lerp(z, q.z, k); }
  z *= 1 + .012 * vaiven(t, 7.3); cx += 8 * vaiven(t, 9.1, 1); cy += 10 * vaiven(t, 11.3, 2);

  c.save();
  c.beginPath(); c.rect(0, 290, 1080, 1172); c.clip();
  const luz = 1 - smooth(prog(t, m.entra, m.entra + 1.2));            // en el arranque la luz cruza la mesa detrás del teléfono
  mostrador(c, t, 1, lerp(540, lerp(180, 900, prog(t, 0, Math.max(1, m.entra))), luz), lerp(900, 760, luz));
  c.setTransform(z, 0, 0, z, 540 - cx * z, 876 - cy * z);
  const aW = smooth(prog(t, m.entra - .3, m.entra + .5)) * (1 - smooth(prog(t, m.sale + .2, m.sale + 1)));

  if (aW > .003) {
    // ================= mesa del redactor
    // la queja, clavada
    c.save(); c.font = fs(28); const qls = envuelve(c, `«${X.queja}»`, QUEJA.w - 44); c.restore();
    const qh = 70 + qls.length * 36 + 18;
    c.save(); c.globalAlpha = aW; c.translate(QUEJA.x + QUEJA.w / 2, QUEJA.y + qh / 2); c.rotate(-.025); c.translate(-QUEJA.w / 2, -qh / 2);
    sombra(c, 0, 0, QUEJA.w, qh, 8, .45, 4, 16, 5, 4);
    c.fillStyle = "#f4efe4"; rr(c, 0, 0, QUEJA.w, qh, 8); c.fill();
    c.fillStyle = "#7fb79f"; rr(c, 0, 0, QUEJA.w, 10, 4); c.fill();
    c.fillStyle = COL.TINTA; c.font = fm(23, true); c.textAlign = "left"; c.textBaseline = "alphabetic"; c.fillText(`WHATSAPP · ${X.clienta}`.toUpperCase(), 22, 46);
    c.font = fs(28); qls.forEach((l, j) => c.fillText(l, 22, 86 + j * 36));
    c.fillStyle = "#8f2f22"; c.beginPath(); c.arc(QUEJA.w / 2, 12, 9, 0, 6.2832); c.fill();
    c.restore();
    // el tablero MARCADO: se suma
    const brilla = Math.max(0, ...E.slice(1).map((e) => Math.sin(Math.PI * clamp(prog(t, e - .3, e + 1.8)))));
    c.save(); c.globalAlpha = aW;
    sombra(c, MARC.x, MARC.y, MARC.w, MARC.h, 12, .45, 4, 18, 6, 4);
    const bg = c.createLinearGradient(0, MARC.y, 0, MARC.y + MARC.h); bg.addColorStop(0, "#6b4a2e"); bg.addColorStop(1, "#4a321e");
    c.fillStyle = bg; rr(c, MARC.x, MARC.y, MARC.w, MARC.h, 12); c.fill();
    c.strokeStyle = `rgba(224,98,63,${brilla})`; c.lineWidth = 4; rr(c, MARC.x - 4, MARC.y - 4, MARC.w + 8, MARC.h + 8, 15); c.stroke();
    const cg = c.createLinearGradient(0, MARC.y - 14, 0, MARC.y + 30); cg.addColorStop(0, "#d8dbe0"); cg.addColorStop(1, "#6a707c");
    c.fillStyle = cg; rr(c, MARC.x + MARC.w / 2 - 70, MARC.y - 14, 140, 42, 8); c.fill();
    c.fillStyle = COL.LUZ; c.font = fm(26, true); c.textAlign = "center"; c.textBaseline = "alphabetic"; c.fillText("MARCADO", MARC.x + MARC.w / 2, MARC.y + 66);
    c.fillStyle = "rgba(237,234,227,0.72)"; c.font = fs(26, true); c.fillText("lo que el juez ha pedido", MARC.x + MARC.w / 2, MARC.y + 98);
    c.restore();
    // los motivos de cada ronda rechazada: salen en la mesa del juez y se pegan en MARCADO
    const todas: { ls: string[]; tSale: number; tPega: number; k: number }[] = [];
    for (let k = 0; k < nR; k++) if (rechazada(k)) R[k].motivos.forEach((mo, i) => todas.push({ ls: lineasNota(c, mo), tSale: JJ[k] + 3.0 + MDT * i, tPega: V[k], k }));
    const disponible = MARC.h - 130, total = todas.reduce((a, n) => a + altoNota(n.ls.length) + 12, 0), sM = Math.min(1, disponible / Math.max(1, total));
    let yM = MARC.y + 120; const yJ: number[] = []; let acumJ: Record<number, number> = {};
    todas.forEach((n) => { yJ.push(860 + (acumJ[n.k] ?? 0)); acumJ[n.k] = (acumJ[n.k] ?? 0) + altoNota(n.ls.length) + 14; });
    todas.forEach((n, i) => {
      if (t < n.tSale) { yM += (altoNota(n.ls.length) + 12) * sM; return; }
      const kA = ease.outBack(clamp(prog(t, n.tSale, n.tSale + .3)));
      const u = ease.inOutCubic(prog(t, n.tPega + .2 + .12 * i, n.tPega + 1.1 + .12 * i));
      const x = lerp(JUEZ[0] - NOTA_W / 2, MARC.x + 10, u), y = lerp(yJ[i], yM, u) - 60 * Math.sin(Math.PI * u);
      papelito(c, x, y, lerp(.3 + .7 * kA, sM * .98, u), lerp(.03 * (i % 2 ? 1 : -1), .015 * (i % 2 ? -1 : 1), u), n.ls, aW * clamp(kA * 3));
      yM += (altoNota(n.ls.length) + 12) * sM;
    });
    // la máquina del redactor
    const golpesR = R.map((r, k) => [E[k] + .3, E[k] + .3 + r.texto.length / CPS(k)] as [number, number]);
    maquina(c, MAQ[0], MAQ[1], .62, t, { golpes: golpesR, alfa: aW });
    const escribiendo = golpesR.some(([a, b]) => t > a && t < b) ? 1 : 0;
    c.save(); c.globalAlpha = aW; c.textAlign = "left"; c.textBaseline = "alphabetic";
    c.font = fs(34, true); c.fillStyle = escribiendo ? COL.ACENTO : COL.LUZ; c.fillText("redactor", MAQ[0] + 190, 1196);
    c.font = fs(27, true); c.fillStyle = "rgba(237,234,227,0.62)"; c.fillText("un modelo", MAQ[0] + 190, 1228);
    c.restore();

    // ================= mesa del juez
    // ronda que está en la mesa del juez ahora
    let kj = -1; for (let k = 0; k < nR; k++) if (t >= L[k] + .6) kj = k;
    const estado = X.reglas.map((_: string, r: number) => {
      if (kj < 0) return null;
      const t0 = JJ[kj] + .9 + .45 * r; if (t < t0) return null;
      return { ok: !R[kj].fallan.includes(r), k: smooth(prog(t, t0, t0 + .2)) };
    });
    const revisando = kj >= 0 && t > JJ[kj] + .5 && t < JJ[kj] + 2.4 ? 1 : 0;
    const marcaR = [0, 1, 2].map((r) => { const t0 = m[`regla${r}`]; return typeof t0 === "number" ? smooth(prog(t, t0 - .1, t0 + .3)) * (1 - smooth(prog(t, t0 + 2.2, t0 + 2.6))) : 0; });
    const polit = typeof m.politica_t === "number" ? Math.sin(Math.PI * clamp(prog(t, m.politica_t, m.politica_t + 3.4))) : 0;
    tarjetaReglas(c, X.reglas, X.politica, estado, Math.max(revisando, polit), aW, marcaR);
    if (typeof m.tope_t === "number" && t > m.tope_t - .3 && t < E[0] + .5) {
      const kt = smooth(prog(t, m.tope_t - .3, m.tope_t + .2)) * (1 - smooth(prog(t, E[0], E[0] + .5)));
      cuentaCaracteres(c, JX, 1135, W * 1.1, 0, Number(X.tope) || 300, 1, aW * kt);
    }
    const golpesJ: [number, number][] = [];
    R.forEach((r, k) => { golpesJ.push([JJ[k] + .6, JJ[k] + 2.0]); if (rechazada(k) && r.motivos.length) golpesJ.push([JJ[k] + 3.0, JJ[k] + 3.0 + MDT * r.motivos.length]); });
    maquina(c, JUEZ[0], JUEZ[1], .42, t, { golpes: golpesJ, alfa: aW, rotulo: "JUEZ" });
    const juzgando = golpesJ.some(([a, b]) => t > a && t < b) ? 1 : 0;
    c.save(); c.globalAlpha = aW; c.textAlign = "center"; c.textBaseline = "alphabetic";
    c.font = fs(34, true); c.fillStyle = juzgando ? COL.ACENTO : COL.LUZ; c.fillText("juez", JUEZ[0], 822);
    c.font = fs(27, true); c.fillStyle = "rgba(237,234,227,0.62)"; c.fillText("otro modelo", JUEZ[0], 854);
    c.restore();

    // ================= los borradores
    c.save(); c.font = fm(23);
    const lns = R.map((r) => envuelve(c, r.texto, W - 100));
    c.restore();
    const altoB = (k: number) => 100 + lns[k].length * 44 + 34;
    // escala del papel: 1.15 (letra de 26 px) mientras quepa; un borrador muy largo baja hasta 0.95
    const sW = (k: number) => clamp((PLAT - 305) / altoB(k), .95, 1.15), sJ = (k: number) => clamp((1100 - JY) / altoB(k), .95, 1.15);
    const pose = (k: number) => {
      const h = altoB(k);
      const wx = MAQ[0] - W * sW(k) / 2, wy = PLAT - h * sW(k);
      const sube = ease.outCubic(prog(t, E[k] - .4, E[k]));
      let x = wx, y = wy + 80 * (1 - sube), s = sW(k), rot = 0, al = sube;
      const ida = ease.inOutCubic(prog(t, L[k], L[k] + 1.4));
      if (ida > 0) { x = lerp(wx, JX, ida); y = lerp(wy, JY, ida) - 120 * Math.sin(Math.PI * ida); s = lerp(sW(k), sJ(k), ida); rot = .05 * Math.sin(Math.PI * ida); }
      if (k < ultima) {
        const vu = ease.inOutCubic(prog(t, V[k], V[k] + 1.4));
        if (vu > 0) { const sp = .42, px = 70 + 22 * k, py = 1118 - 10 * k; x = lerp(x, px, vu); y = lerp(y, py, vu) - 90 * Math.sin(Math.PI * vu); s = lerp(s, sp, vu); rot = lerp(rot, -.09 + .07 * k, vu); }
      } else {
        const sa = ease.inOutCubic(prog(t, m.sale, m.sale + 1.1));
        if (sa > 0) { x = lerp(x, cx - W * .3 / 2, sa); y = lerp(y, 520, sa); s = lerp(s, .3, sa); al *= 1 - smooth(prog(sa, .6, 1)); }
      }
      return { x, y, s, rot, al, h };
    };
    for (let k = 0; k < nR; k++) {
      if (t < E[k] - .4) continue;
      const { x, y, s, rot, al, h } = pose(k);
      const lineas: Linea[] = [{ txt: R[k].texto, t: E[k] + .3, tipo: "escribe", cps: CPS(k) }];
      comanda(c, x, y, rot, s, t, lineas, { w: W, h, alfa: aW * al, titulo: "RESPUESTA", num: `ronda ${k + 1}` });
      // encima del papel: el subrayado de la frase que falla y la marca del sello (en el mismo marco que el papel)
      c.save(); c.globalAlpha = aW * al; c.translate(x + W * s / 2, y + h * s / 2); c.rotate(rot); c.scale(s, s); c.translate(-W / 2, -h / 2);
      const sub = R[k].subraya;
      if (sub && t >= JJ[k] + .9) {
        const ku = smooth(prog(t, JJ[k] + .9, JJ[k] + 1.3));
        c.font = fm(23);
        const full = lns[k].join(" "); let ix = full.indexOf(sub); if (ix < 0) ix = full.toLowerCase().indexOf(sub.toLowerCase());
        if (ix >= 0) {
          let off = 0, resta = sub.length * ku;
          lns[k].forEach((ln, i) => {
            const a = Math.max(ix, off), b = Math.min(ix + sub.length, off + ln.length);
            if (b > a && resta > 0) {
              const b2 = Math.min(b, a + resta); resta -= b2 - a;
              const x0 = 72 + c.measureText(ln.slice(0, a - off)).width, x1 = 72 + c.measureText(ln.slice(0, b2 - off)).width, yl = 104 + i * 44 + 9;
              c.fillStyle = "rgba(184,50,31,0.14)"; c.fillRect(x0 - 3, yl - 34, x1 - x0 + 6, 38);
              c.strokeStyle = ROJO; c.lineWidth = 4; c.beginPath(); c.moveTo(x0, yl); c.lineTo(x1, yl); c.stroke();
            }
            off += ln.length + 1;
          });
        }
      }
      const ts = JJ[k] + 2.4;
      if (t >= ts) marcaSello(c, W / 2 + 10, h * .58, rechazada(k) ? "RECHAZADO" : "APROBADO", rechazada(k) ? ROJO : VERDE, ease.outCubic(prog(t, ts, ts + .14)));
      c.restore();
    }
    if (kj >= 0) {
      const kc = smooth(prog(t, J[kj], J[kj] + .6));
      cuentaCaracteres(c, JX, Math.max(1135, JY + altoB(kj) * sJ(kj) + 34), W * sJ(kj), R[kj].texto.length, Number(X.tope) || 300, kc, aW * smooth(prog(t, J[kj] - .3, J[kj])) * (1 - smooth(prog(t, (kj < ultima ? V[kj] : m.sale) - .2, (kj < ultima ? V[kj] : m.sale) + .3))));
    }
    // el sello de goma: baja sobre el borrador de la ronda y vuelve a su lugar
    let sx = SELLO_REPOSO[0], sy = SELLO_REPOSO[1], tinta = "#3a2a20";
    for (let k = 0; k < nR; k++) {
      const ts = JJ[k] + 2.4, P: [number, number] = [JX + W * sJ(k) / 2 + 10, JY + altoB(k) * sJ(k) * .58 + 30];
      const va = ease.inOutCubic(prog(t, ts - 1.0, ts - .3)), baja = ease.inCubic(prog(t, ts - .3, ts)), sube = ease.outCubic(prog(t, ts, ts + .3)), regresa = ease.inOutCubic(prog(t, ts + .35, ts + 1.1));
      if (t > ts - 1.0 && t < ts + 1.1) {
        sx = lerp(lerp(SELLO_REPOSO[0], P[0], va), SELLO_REPOSO[0], regresa);
        sy = lerp(lerp(SELLO_REPOSO[1], P[1] - 110, va), SELLO_REPOSO[1], regresa) + 110 * baja * (1 - sube) * (1 - regresa);
      }
      if (t > ts - 1.4) tinta = rechazada(k) ? ROJO : VERDE;
    }
    selloGoma(c, sx, sy, .8, tinta, aW);
  }

  // ---- el grafo: cada mesa es una caja y la flecha de abajo regresa
  const g0 = m.grafo0, g1 = m.grafo1, g2 = m.grafo2;
  let aG = 0;
  if (typeof g0 === "number") aG = smooth(prog(t, g0, g0 + .6)) * (1 - smooth(prog(t, (g1 ?? g0 + 3) - .2, (g1 ?? g0 + 3) + .5)));
  if (typeof g2 === "number") aG = Math.max(aG, smooth(prog(t, g2, g2 + .6)) * (1 - smooth(prog(t, m.sale + .2, m.sale + 1))));
  if (typeof m.regresa === "number") aG = Math.max(aG, smooth(prog(t, m.regresa - .4, m.regresa + .2)) * (1 - smooth(prog(t, m.regresa + 4.4, m.regresa + 5))));
  if (aG * aW > .003) grafoMesas(c, t, aG * aW, m.regresa, Math.max(0, smooth(prog(t, m.grafo_flechas ?? g0 ?? 0, (m.grafo_flechas ?? g0 ?? 0) + .8))), m.roles);

  // ---- el teléfono (en pantalla)
  c.setTransform(1, 0, 0, 1, 0, 0);
  const final = R[ultima]?.texto ?? "";
  const msgs: Msg[] = [{ de: "cliente", txt: X.queja, t: m.msg + .25, hora: X.hora }, { de: "negocio", txt: final, t: m.sale + 1.3, escribe: .9, hora: X.hora2 }];
  const fueraTel = smooth(prog(t, m.entra, m.entra + 1)) * (1 - smooth(prog(t, m.sale, m.sale + 1)));
  const tarde = t > m.entra + 1;                                       // ya en el cierre: tamaño normal
  const ab = 1 - (1 - prog(t, 0, Math.max(1, m.entra))) ** 2, bzz = t > m.msg && t < m.msg + .55 ? Math.sin((t - m.msg) * 70) * .02 * (1 - (t - m.msg) / .55) : 0;
  const acerca = smooth(prog(t, m.sale + 1.6, m.sale + 6));
  const sA = tarde ? .92 : .92 * lerp(.82, 1.2, ab);                                  // se acerca a la burbuja: la burbuja no se mueve
  const sT = lerp(sA, .45, fueraTel) * (1 + .05 * acerca);
  // el teléfono es el de la pastelería: arriba va la clienta (el teléfono dibuja una «M» fija; encima va la inicial de ella)
  const tY = lerp(528 + 328 * sA, 300, fueraTel) + 20 * acerca + 5 * vaiven(t, 5.3);
  telefono(c, 540, tY, sT, t, msgs, { alfa: 1 - fueraTel, rot: bzz, nombre: X.clienta });
  if (1 - fueraTel > .003) {
    c.save(); c.globalAlpha = 1 - fueraTel; c.translate(540, tY); c.rotate(bzz); c.scale(sT, sT);
    const ax = 22 + 66 - 300, ay = 22 + 100 - 560;
    c.fillStyle = "#171a20"; c.beginPath(); c.arc(ax, ay, 33, 0, 6.2832); c.fill();
    c.fillStyle = "#7d6bb3"; c.beginPath(); c.arc(ax, ay, 30, 0, 6.2832); c.fill();
    c.fillStyle = COL.LUZ; c.font = fa(34, 600); c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(String(X.clienta).slice(0, 1), ax, ay + 2);
    c.restore();
  }

  // ---- letreros
  const nota = (txt: string, t0: number, t1: number, y = 1400) => {
    if (t <= t0 || t >= t1) return;
    const k = aparece(t, t0, .3) * (1 - smooth(prog(t, t1 - .3, t1)));
    c.save(); c.globalAlpha = k; c.font = fs(40, true); const w = c.measureText(txt).width;
    c.fillStyle = "rgba(10,11,14,0.86)"; rr(c, 1030 - w - 28, y - 48 + (1 - k) * 10, w + 44, 66, 14); c.fill();
    c.fillStyle = COL.LUZ; c.textAlign = "right"; c.fillText(txt, 1026, y + (1 - k) * 10); c.restore();
  };
  nota("¿y si el modelo promete lo que no debe?", m.n_si0 ?? .3, m.n_si1 ?? m.entra + .2);
  nota("un modelo redacta la respuesta", E[0] + .3, L[0]);
  nota("otro modelo, el juez, la revisa", L[0] + 1, JJ[0] + 2.3);
  for (let k = 0; k < nR; k++) {
    if (k > 0) nota("la reescribe con todo lo marcado", E[k] + .3, L[k]);
    if (rechazada(k) && k < ultima) nota("rechazada: vuelve con lo que marcó el juez", JJ[k] + 2.6, V[k] + 1.5);
  }
  if (!rechazada(ultima)) nota("aprobada: ahora sí sale", JJ[ultima] + 2.6, m.sale + .6);
  bordes(c);
  c.restore();
}
