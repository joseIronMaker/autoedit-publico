// Base común de «Cálculo, el idioma del cambio» (k01…k12). Son herramientas, no un molde: cada capítulo inventa su
// imagen central (ver estudio/serie/biblia_calculo.md). Todo es función pura de t.
import { azar, clamp, ease, lerp, prog, smooth } from "../kit";
import { mono, serif } from "../marca";

// El color significa lo mismo en toda la serie: BRASA es la cantidad (la curva, lo que se acumula, el término que se
// bautiza); AGUA es el cambio (la tangente, las flechas, la derivada). CREMA para todo lo demás.
export const FONDO = "#0E0D0C", CREMA = "#ECE5D8", BRASA = "#E2733F", AGUA = "#7CC2BE", GRIS = "#8A847A", SOMBRA = "#050505";
export const TOTAL = 15;
export const SERIE = "CÁLCULO · EL IDIOMA DEL CAMBIO";

export const rgba = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${clamp(a)})`;
};

/** Brillo suave sin shadowBlur (en WSL tira tiles): un degradado radial. */
export function luz(c: CanvasRenderingContext2D, x: number, y: number, r: number, color: string, alfa: number) {
  if (alfa <= .005 || r <= 1) return;
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(color, alfa)); g.addColorStop(.35, rgba(color, alfa * .35)); g.addColorStop(1, rgba(color, 0));
  c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
}

/** Respiración lenta de cámara: periodos que no coinciden, para que ninguna espera se lea como foto. */
export function respira(t: number, amp = 1) {
  return {
    x: (Math.sin(t * .37) * 6 + Math.sin(t * .91 + 1) * 2.5) * amp,
    y: (Math.sin(t * .29 + 2) * 7 + Math.sin(t * .73) * 2) * amp,
    r: (Math.sin(t * .23) * .0035) * amp,
    s: 1 + Math.sin(t * .19 + .5) * .006 * amp,
  };
}

/** Temblor de dibujo a mano: cambia 10 veces por segundo, sembrado, nunca aleatorio de verdad. */
export function vibra(semilla: number, t: number, amp = 1.2) {
  const r = azar(semilla * 7919 + Math.floor(t * 10));
  return { x: (r() - .5) * 2 * amp, y: (r() - .5) * 2 * amp };
}

/**
 * La noche tibia: grafito con una lámpara arriba que late apenas, cuadrícula milimétrica anclada al mundo y polvo en la luz.
 * (gx, gy) desplaza la cuadrícula con la cámara de la pieza; `gs` es su escala; `lampara` la intensidad (0-1.4).
 */
export function fondo(c: CanvasRenderingContext2D, t: number, o: { gx?: number; gy?: number; gs?: number; lampara?: number; lx?: number; ly?: number; rejilla?: number } = {}) {
  const lx = o.lx ?? 540, ly = o.ly ?? 520, L = (o.lampara ?? 1) * (1 + Math.sin(t * 2.3) * .012 + Math.sin(t * 5.1 + 1) * .006);
  c.fillStyle = FONDO; c.fillRect(0, 0, 1080, 1920);
  const g = c.createRadialGradient(lx, ly, 40, lx, ly + 260, 1500);
  g.addColorStop(0, rgba("#3A2F25", .95 * L)); g.addColorStop(.32, rgba("#231D18", .9 * L)); g.addColorStop(.7, rgba("#141210", .9)); g.addColorStop(1, "rgba(8,7,7,1)");
  c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
  // Cuadrícula de papel milimétrico: fina cada 1, más marcada cada 5. Anclada al mundo: se mueve con la cámara.
  const rej = o.rejilla ?? 1;
  if (rej > .01) {
    const s = 54 * (o.gs ?? 1), ox = ((o.gx ?? 0) % (s * 5) + s * 5) % (s * 5), oy = ((o.gy ?? 0) % (s * 5) + s * 5) % (s * 5);
    c.save(); c.lineWidth = 1;
    for (let k = -5; k * s < 1080 + s * 5; k++) {
      const x = k * s + ox; const fuerte = ((k % 5) + 5) % 5 === 0;
      c.strokeStyle = rgba(CREMA, (fuerte ? .045 : .02) * rej); c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 1920); c.stroke();
    }
    for (let k = -5; k * s < 1920 + s * 5; k++) {
      const y = k * s + oy; const fuerte = ((k % 5) + 5) % 5 === 0;
      c.strokeStyle = rgba(CREMA, (fuerte ? .045 : .02) * rej); c.beginPath(); c.moveTo(0, y); c.lineTo(1080, y); c.stroke();
    }
    c.restore();
  }
  // Polvo flotando en el cono de la lámpara.
  const r = azar(1337);
  for (let i = 0; i < 70; i++) {
    const x0 = r() * 1080, y0 = r() * 1500 + 120, v = .4 + r() * 1.2, fase = r() * 6.28, tam = .8 + r() * 2.2;
    const x = (x0 + Math.sin(t * .21 * v + fase) * 40 + t * 3 * v) % 1120 - 20, y = (y0 - t * 9 * v + 2000) % 1640 + 120;
    const cerca = 1 - clamp(Math.hypot(x - lx, (y - ly) * .7) / 900);
    const a = cerca * (.25 + .25 * Math.sin(t * 1.7 * v + fase)) * L;
    if (a > .01) { c.fillStyle = rgba("#F2DCC0", a); c.beginPath(); c.arc(x, y, tam, 0, 6.29); c.fill(); }
  }
}

/** Viñeta de bordes, para cerrar el encuadre encima de todo lo demás (antes de la cabecera). */
export function vineta(c: CanvasRenderingContext2D, fuerza = 1) {
  const g = c.createRadialGradient(540, 900, 520, 540, 900, 1250);
  g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, `rgba(0,0,0,${.55 * fuerza})`);
  c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
}

/** Cabecera de la serie: nombre, número de capítulo y una raya que se llena con el avance del video. */
export function cabecera(c: CanvasRenderingContext2D, t: number, n: number, dur: number, alfa = 1) {
  if (alfa <= .01) return;
  c.save(); c.globalAlpha = alfa;
  c.font = mono(25); c.fillStyle = rgba(CREMA, .62); c.textBaseline = "alphabetic";
  // @ts-ignore letterSpacing existe en Chrome
  c.letterSpacing = "4px";
  c.textAlign = "left"; c.fillText(SERIE, 64, 150);
  c.textAlign = "right"; c.fillText(`${n} / ${TOTAL}`, 976, 150);
  c.fillStyle = rgba(CREMA, .16); c.fillRect(64, 170, 912, 2);
  c.fillStyle = rgba(BRASA, .9); c.fillRect(64, 170, 912 * clamp(t / dur), 2);
  c.restore();
}

export type Parte = string | { s: string; it?: boolean; color?: string; mono?: boolean };

/** Ancho de una frase compuesta (redonda + cursiva + mono), para centrarla. */
function mide(c: CanvasRenderingContext2D, partes: Parte[], px: number) {
  let w = 0;
  for (const p of partes) {
    const o = typeof p === "string" ? { s: p } : p;
    c.font = o.mono ? mono(px * .82) : serif(px, !!o.it);
    w += c.measureText(o.s).width;
  }
  return w;
}

/**
 * Una frase que entra con la voz y se va sola. El término que se bautiza va en cursiva BRASA:
 *   frase(c, t, T.s, T.e + .6, ["Ese número se llama ", { s: "derivada", it: true }, "."], 1470)
 * Si no cabe en `ancho`, se encoge: nunca se sale del cuadro ni de la zona segura de TikTok.
 */
export function frase(c: CanvasRenderingContext2D, t: number, ini: number, fin: number, partes: Parte[], y = 1470, px = 74, o: { x?: number; color?: string; ancho?: number; sube?: number } = {}) {
  const a = smooth(prog(t, ini - .05, ini + .18)) * (1 - smooth(prog(t, fin, fin + .3)));
  if (a <= .003) return;
  const ancho = o.ancho ?? 900;
  let tam = px; while (mide(c, partes, tam) > ancho && tam > 30) tam -= 2;
  const w = mide(c, partes, tam);
  let x = (o.x ?? 540) - w / 2;
  const dy = (1 - ease.outCubic(prog(t, ini - .05, ini + .4))) * (o.sube ?? 22);
  c.save(); c.globalAlpha = a; c.textAlign = "left"; c.textBaseline = "alphabetic";
  for (const p of partes) {
    const q = typeof p === "string" ? { s: p } : p;
    c.font = q.mono ? mono(tam * .82) : serif(tam, !!q.it);
    c.fillStyle = q.color ?? (q.it ? BRASA : (o.color ?? CREMA));
    c.fillText(q.s, x, y + dy);
    x += c.measureText(q.s).width;
  }
  c.restore();
}

/**
 * El renglón: la idea del capítulo escrita a mano en una línea de matemáticas, al final. Se escribe de izquierda a
 * derecha entre `ini` y `fin`, con la punta de la pluma encendida, y luego se queda respirando.
 * Las partes admiten `sub` (subíndice pequeño, p. ej. «Δt→0» bajo «lím») y color (AGUA para lo que cambia).
 */
export type Trazo = { s: string; it?: boolean; color?: string; sub?: string; px?: number; dy?: number; mono?: boolean };
/** Devuelve dónde quedó cada parte en pantalla ({x0, x1}), para resaltar una después (p. ej. el 0 de «Δt → 0»). */
export function renglon(c: CanvasRenderingContext2D, t: number, ini: number, fin: number, partes: Trazo[], y = 1000, px = 120, alfa = 1): { x0: number; x1: number }[] {
  if (t < ini - .01 || alfa <= .01) return [];
  const fuente = (q: Trazo) => (q.mono ? mono((q.px ?? px) * .78) : serif(q.px ?? px, q.it ?? true));
  let w = 0; const anchos: number[] = [];
  for (const q of partes) { c.font = fuente(q); const a = c.measureText(q.s).width; anchos.push(a); w += a; }
  let escala = 1; if (w > 940) escala = 940 / w;
  const k = ease.inOutCubic(prog(t, ini, fin));
  c.save(); c.globalAlpha = alfa;
  c.translate(540, y); c.scale(escala, escala); c.translate(-w / 2, 0);
  // Recorte que avanza: lo que la pluma ya escribió.
  c.save(); c.beginPath(); c.rect(-20, -px * 1.4, w * k + 20, px * 2.4); c.clip();
  let x = 0;
  partes.forEach((q, i) => {
    c.font = fuente(q); c.fillStyle = q.color ?? CREMA; c.textAlign = "left"; c.textBaseline = "alphabetic";
    c.fillText(q.s, x, q.dy ?? 0);
    if (q.sub) { c.font = serif(px * .34, true); c.textAlign = "center"; c.fillStyle = rgba(q.color ?? CREMA, .85); c.fillText(q.sub, x + anchos[i] / 2, px * .42); }
    x += anchos[i];
  });
  c.restore();
  // Raya bajo el renglón, que se dibuja detrás de la pluma.
  c.strokeStyle = rgba(BRASA, .55); c.lineWidth = 3 / escala; c.lineCap = "round";
  c.beginPath(); c.moveTo(0, px * .62); c.lineTo(w * k, px * .62); c.stroke();
  if (k > 0 && k < 1) luz(c, w * k, -px * .25, 90, "#FFD9B0", .5);
  c.restore();
  let acc = 540 - w * escala / 2;
  return anchos.map((a) => { const r = { x0: acc, x1: acc + a * escala }; acc += a * escala; return r; });
}

/** Lectura de instrumento en mono: «79.996» con unidades pequeñas. */
export function lectura(c: CanvasRenderingContext2D, valor: string, unidad: string, x: number, y: number, px: number, color = CREMA, alfa = 1, alin: CanvasTextAlign = "center") {
  if (alfa <= .01) return;
  c.save(); c.globalAlpha = alfa; c.textBaseline = "alphabetic";
  c.font = mono(px); const wv = c.measureText(valor).width;
  c.font = mono(px * .38); const wu = c.measureText(unidad).width + px * .18;
  const x0 = alin === "center" ? x - (wv + wu) / 2 : alin === "right" ? x - wv - wu : x;
  c.textAlign = "left"; c.font = mono(px); c.fillStyle = color; c.fillText(valor, x0, y);
  c.font = mono(px * .38); c.fillStyle = rgba(color, .6); c.fillText(unidad, x0 + wv + px * .18, y);
  c.restore();
}

export { clamp, ease, lerp, prog, smooth };
