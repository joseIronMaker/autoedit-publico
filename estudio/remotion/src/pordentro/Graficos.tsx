// «La fábrica por dentro»: la capa DIBUJADA, encima de las capturas.
//
// La regla de la serie no cambia: lo que existe se enseña con su captura. Esta capa es solo para lo que una captura no
// puede enseñar: lo que NO existe (un prompt gigante, un agente que lo hace todo), una estructura (en qué paso vamos) y la
// frase del arranque. Cuando un dibujo tapa la ventana, el rótulo de procedencia lo dice («○ dibujo, no captura»).
// Todo es función pura del tiempo y sin `filter` (el raster por software de WSL2 los rompe): sombras = bloques desplazados.
import React from "react";
import { azar, clamp, ease, lerp, prog, resorte, smooth } from "../kit";
import { CapaCurso } from "./Curso";
import { CapaAnim } from "./anim/Anim";
import { CapaFabrica } from "./Fabrica";

const FONDO = "#0a0b0e", LUZ = "#EDEAE3", ACENTO = "#E0623F";
const PAPEL = "#E6E0D2", PAPEL2 = "#CFC7B6", TINTA = "#1c1e24";
const VP: [number, number, number, number] = [36, 318, 940, 1128];

export type Grafico = { t0: number; t1: number; tipo: string; etiqueta?: string; [k: string]: any };
type Props = { g: Grafico; t: number; serif: string; mono: string };

const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mezcla = (a: string, b: string, k: number) => { const A = rgb(a), B = rgb(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], clamp(k)))).join(",")})`; };
const frac = (x: number) => x - Math.floor(x);

/** El vaivén de la cámara de una ventana: onda triangular (velocidad constante, sin instantes quietos) con periodo propio.
 *  Lo usa el reproductor, y también el dibujo que tiene que caer exactamente encima de una captura que se está moviendo. */
const tri = (x: number) => 2 * Math.abs(2 * (x - Math.floor(x + 0.5))) - 1;
export const deriva = (t: number) => ({ z: 1 + 0.026 * tri(t / 9.5) + 0.008 * tri(t / 23 + 0.2), dx: 0.012 * tri(t / 13 + 0.1), dy: 0.04 * tri(t / 12) });
export type Sobre = { cx: number; cy: number; w: number; t0: number; vp?: [number, number, number, number] };
/** Dónde cae en el cuadro un punto (x, y) de una captura que se ve con esa cámara desde `t0` (misma cuenta que `Ventana`). */
export function enPantalla(q: Sobre, t: number, x: number, y: number): [number, number, number] {
  const [vx, vy, W, H] = q.vp ?? VP, d = deriva(t);
  const s = (W / (q.w * d.z)) * (1 + 0.03 * (1 - ease.outCubic(prog(t, q.t0, q.t0 + 0.2))));
  return [vx + W / 2 + (x - (q.cx + q.w * d.dx)) * s, vy + H / 2 + (y - (q.cy + q.w * d.dy)) * s, s];
}

// ------------------------------------------------------------------ el arranque: la frase entra con la voz, palabra por palabra
const Titular: React.FC<Props> = ({ g, t, serif }) => {
  const sale = 1 - smooth(prog(t, g.t1 - 0.26, g.t1));
  if (sale <= 0.003) return null;
  const [x, y, W, H] = VP;
  const velo: number = g.velo ?? 470;
  return (
    <>
      {/* la parte baja de la ventana se oscurece para que la frase se lea encima de la captura */}
      <div style={{ position: "absolute", left: x, top: y + H - velo, width: W, height: velo, borderRadius: "0 0 24px 24px", opacity: sale,
        background: "linear-gradient(180deg, rgba(8,9,12,0) 0%, rgba(8,9,12,0.9) 34%, rgba(8,9,12,0.97) 100%)" }} />
      <div style={{ position: "absolute", left: x + 40, top: g.y - (1 - sale) * 16, width: W - 60, fontFamily: serif, fontSize: g.tam, lineHeight: 1.02, color: LUZ, opacity: sale }}>
        {(g.lineas as [number, string, number][][]).map((ln, i) => (
          <div key={i} style={{ whiteSpace: "nowrap" }}>
            {ln.map(([tw, txt, ac], j) => {
              const ya = tw <= 0.12;                               // la primera palabra ya está en el cuadro 0
              const a = ya ? 1 : smooth(prog(t, tw - 0.06, tw + 0.1));
              const sube = ya ? 0 : (1 - ease.outCubic(prog(t, tw - 0.06, tw + 0.3))) * 30;
              return <span key={j} style={{ display: "inline-block", marginRight: "0.23em", opacity: a, transform: `translateY(${sube}px)`,
                color: ac ? ACENTO : LUZ, fontStyle: ac ? "italic" : "normal" }}>{txt}</span>;
            })}
          </div>
        ))}
      </div>
    </>
  );
};

// ------------------------------------------------------------------ el recorrido: en qué paso va la petición
const Riel: React.FC<Props> = ({ g, t, serif }) => {
  const a = smooth(prog(t, g.t0, g.t0 + 0.3)) * (1 - smooth(prog(t, g.t1 - 0.25, g.t1)));
  if (a <= 0.003) return null;
  const P: [number, string][] = g.paradas, n = P.length;
  const x0: number = g.x0 ?? 124, x1: number = g.x1 ?? 888, y: number = g.y, paso = (x1 - x0) / (n - 1);
  // La hoja llega a cada parada justo cuando la voz la nombra.
  let u = -0.6 + 0.6 * ease.outCubic(prog(t, P[0][0] - 0.6, P[0][0]));
  for (let i = 1; i < n; i++) u += ease.inOutCubic(prog(t, P[i][0] - 0.62, P[i][0] + 0.04));
  const xf = x0 + u * paso;
  let act = -1;
  P.forEach(([tp], i) => { if (t >= tp - 0.03) act = i; });
  const sello = g.sello != null ? resorte(t - g.sello, 5, 0.5) : 0;
  const bob = Math.sin(t * 2.3) * 2.2;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, opacity: a }}>
      <div style={{ position: "absolute", left: x0, top: y - 1.5, width: x1 - x0, height: 3, background: "#30343e" }} />
      <div style={{ position: "absolute", left: x0, top: y - 2, width: clamp(xf - x0, 0, x1 - x0), height: 4, background: ACENTO }} />
      {P.map(([tp, nom], i) => {
        const x = x0 + i * paso, hecho = i <= act, aqui = i === act;
        const r = 9 + 3 * smooth(prog(t, tp - 0.05, tp + 0.15)) * (aqui ? 1 : 0.35);
        const onda = aqui ? frac((t - tp) / 1.5) : 0;
        return (
          <React.Fragment key={i}>
            {aqui ? <div style={{ position: "absolute", left: x - 12 - 18 * onda, top: y - 12 - 18 * onda, width: 24 + 36 * onda, height: 24 + 36 * onda, borderRadius: 99,
              border: `2px solid rgba(224,98,63,${0.55 * (1 - onda)})`, boxSizing: "border-box" }} /> : null}
            <div style={{ position: "absolute", left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: 99, boxSizing: "border-box",
              background: hecho ? ACENTO : FONDO, border: hecho ? "none" : "3px solid #4b4f5b" }} />
            <div style={{ position: "absolute", left: x - 120, top: y + 22, width: 240, textAlign: "center", fontFamily: serif, fontSize: g.tam ?? 36, lineHeight: 1.1,
              color: aqui ? ACENTO : hecho ? "#b3b6be" : "#686c77", fontStyle: aqui ? "italic" : "normal" }}>{nom}</div>
          </React.Fragment>
        );
      })}
      {/* la petición: una hoja que viaja de parada en parada */}
      <svg width={72} height={91} viewBox="0 0 60 76" style={{ position: "absolute", left: xf - 36, top: y - 104 + bob }}>
        <path d="M30 76 L24 64 L36 64 Z" fill={PAPEL} />
        <rect x={7} y={4} width={46} height={60} rx={4} fill={PAPEL} />
        {[16, 26, 36, 46].map((yy, i) => <rect key={i} x={14} y={yy} width={[32, 26, 30, 18][i]} height={4} rx={2} fill={TINTA} opacity={0.72 * (1 - 0.8 * clamp(sello))} />)}
        {sello > 0.01 ? <path d="M17 35 L27 46 L44 22" fill="none" stroke={ACENTO} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round"
          opacity={clamp(sello * 1.4)} transform={`translate(30 34) scale(${0.6 + 0.4 * sello}) translate(-30 -34)`} /> : null}
      </svg>
    </div>
  );
};

// ------------------------------------------------------------------ lo que NO hay: un prompt gigante, un agente que lo hace todo
const Tacha: React.FC<{ t: number; t0: number; a: number; p: [number, number, number, number] }> = ({ t, t0, a, p }) => {
  const k = ease.outCubic(prog(t, t0, t0 + 0.2));
  if (k <= 0.001 || a <= 0.003) return null;
  const [xa, ya, xb, yb] = p, largo = Math.hypot(xb - xa, yb - ya);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: a }}>
      <line x1={xa} y1={ya} x2={xb} y2={yb} stroke={ACENTO} strokeWidth={17} strokeLinecap="round" strokeDasharray={largo} strokeDashoffset={largo * (1 - k)} />
    </svg>
  );
};

const CABEZA = ["Eres un programador experto.", "Entiende lo que te pido,", "escribe el código, pruébalo,", "revísalo, apruébalo, súbelo.", "Además, ten en cuenta que…"];

/** Una hoja que no se acaba: se ve de frente, se acuesta y sus renglones se van al horizonte mientras salen más por abajo. */
const Rollo: React.FC<{ t: number; t0: number; tp: number; tacha: number; mono: string }> = ({ t, t0, tp, tacha, mono }) => {
  const entra = smooth(prog(t, t0 + 0.06, t0 + 0.28));
  const cae = smooth(prog(t, tacha + 0.14, tacha + 0.46));
  const alfa = entra * (1 - cae);
  if (alfa <= 0.003) return null;
  // Primero se acuesta y después crece: si crece mientras aún está de frente, la punta se sale por arriba y tapa la cabecera.
  const e1 = ease.inOutCubic(prog(t, tp - 0.05, tp + 0.7));
  const th = (lerp(3, 72, e1) * Math.PI) / 180, cos = Math.cos(th), sin = Math.sin(th);
  const W = 640, CX = 506, OY = 650, D0 = 1000, PASO = 46, M = 50;
  const yCerca = lerp(1250, 1400, e1) + cae * 70 + (1 - entra) * 34;
  const b = yCerca - OY;
  const L = 760 + 14000 * ease.inOutCubic(prog(t, tp + 0.2, tp + 1.25)) + 640 * Math.max(0, t - (tp + 1.25));
  const py = (D: number): [number, number] => { const s = D0 / (D0 + D * sin); return [OY + (b - D * cos) * s, s]; };
  const [yN, sN] = py(0), [yF, sF] = py(L);
  const cuad = (dx: number, dy: number) => `${CX - (W / 2) * sN + dx},${yN + dy} ${CX + (W / 2) * sN + dx},${yN + dy} ${CX + (W / 2) * sF + dx},${yF + dy} ${CX - (W / 2) * sF + dx},${yF + dy}`;
  const total = Math.floor((L - 76) / PASO);
  const barras: React.ReactNode[] = [];
  let previa = 1e9;
  for (let k = total; k > CABEZA.length; k--) {                  // de cerca a lejos; lejos, donde ya no caben, se saltan
    const D = L - 76 - k * PASO;
    if (D < 8) continue;
    const [yb, s] = py(D), [yt] = py(D + 21);
    if (previa - yb < 2.2) continue;
    previa = yb;
    if (k % 9 === 4) continue;                                   // punto y aparte
    const ancho = (W - 2 * M) * (0.44 + 0.56 * azar(k * 7919 + 13)()) * s;
    barras.push(<rect key={k} x={CX - (W / 2 - M) * s} y={yt} width={ancho} height={Math.max(0.8, yb - yt)} rx={Math.min(3, (yb - yt) / 2)} fill={TINTA} opacity={0.22 + 0.56 * s ** 0.6} />);
  }
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, opacity: alfa }}>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <defs>
          <linearGradient id="rollo" gradientUnits="userSpaceOnUse" x1={0} y1={yF} x2={0} y2={yN}>
            <stop offset="0" stopColor={mezcla(PAPEL, FONDO, 0.86 * e1)} />
            <stop offset="0.42" stopColor={mezcla(PAPEL, FONDO, 0.34 * e1)} />
            <stop offset="1" stopColor={PAPEL} />
          </linearGradient>
        </defs>
        <polygon points={cuad(13, 16)} fill="rgba(0,0,0,0.42)" />
        <polygon points={cuad(0, 0)} fill="url(#rollo)" />
        {barras}
      </svg>
      {/* el principio de la hoja sí está escrito: es lo que un prompt así pide */}
      {["prompt.txt", ...CABEZA].map((txt, k) => {
        const D = L - 76 - k * PASO, [yb, s] = py(D), [yt] = py(D + 32);
        const alto = yb - yt;
        if (alto < 2.4) return null;
        return <div key={k} style={{ position: "absolute", left: CX - (W / 2 - M) * s, top: yt, height: 32, lineHeight: "32px", whiteSpace: "nowrap", transformOrigin: "0 0",
          transform: `scale(${s}, ${alto / 32})`, fontFamily: mono, fontSize: k ? 29 : 32, fontWeight: k ? 400 : 700, color: k ? TINTA : ACENTO,
          opacity: clamp((alto - 2.4) / 6) }}>{txt}</div>;
      })}
      <Tacha t={t} t0={tacha} a={1} p={[104, 1168, 908, 936]} />
    </div>
  );
};

const PILA: [number, number, number][] = [[-130, 62, -7], [108, 100, 5], [-74, 164, 3], [120, 210, -5], [-18, 270, -1.5]];
type Fila = { t: number; cajas: [number, number, number, number][]; sobre: Sobre };

/** Un solo archivo con todos los trabajos encima. Después de tacharlo, los trabajos se separan y cada uno va a caer encima de
 *  su caja en el diagrama real, que entra por debajo: el dibujo se vuelve el documento. */
const Genio: React.FC<{ t: number; ag: { t: number; golpes: number[]; tacha: number }; fila: Fila; tareas: string[]; fin: number; mono: string }> =
({ t, ag, fila, tareas, fin, mono }) => {
  const ini = ag.t - 0.14;
  const a0 = smooth(prog(t, ini, ini + 0.18));
  if (a0 <= 0.003) return null;
  const CX = 506, CY = 800, W = 720, H = 600, TW = 364, TH = 80;
  const k = resorte(t - ini, 4.5, 0.55);
  let hunde = 0;
  ag.golpes.forEach((tg) => { hunde += resorte(t - tg, 6, 0.4); });
  const cae = smooth(prog(t, ag.tacha + 0.14, ag.tacha + 0.5));
  const yBase = CY + (1 - k) * 90 + hunde * 9, rot = -1.6 - hunde * 0.5;
  return (
    <>
      <div style={{ position: "absolute", left: CX - W / 2, top: yBase + cae * 80 - H / 2, width: W, height: H, borderRadius: 12, background: PAPEL, opacity: a0 * (1 - cae) * fin,
        transform: `rotate(${rot}deg) scale(${lerp(0.86, 1, k)})`, boxShadow: "16px 20px 0 rgba(0,0,0,0.4)" }}>
        <div style={{ height: 72, lineHeight: "72px", paddingLeft: 36, background: PAPEL2, borderRadius: "12px 12px 0 0", fontFamily: mono, fontSize: 32, fontWeight: 700, color: TINTA }}>genio.md</div>
        <div style={{ padding: "22px 38px", fontFamily: mono, fontSize: 34, lineHeight: "50px", color: TINTA, whiteSpace: "pre" }}>
          {"---\nname: genio\ndescription: lo hace todo\nmodel: el más grande\n---"}
        </div>
      </div>
      <Tacha t={t} t0={ag.tacha} a={(1 - cae) * fin} p={[CX - W / 2 - 34, yBase + 170, CX + W / 2 + 34, yBase - 130]} />
      {tareas.map((nom, i) => {
        const tg = ag.golpes[i];
        const aT = smooth(prog(t, tg - 0.12, tg - 0.02));
        if (aT <= 0.003) return null;
        const llega = ease.outCubic(prog(t, tg - 0.12, tg + 0.06));
        const m = ease.inOutCubic(prog(t, fila.t + i * 0.05, fila.t + 0.5 + i * 0.05));
        const [x0, y0, x1, y1] = fila.cajas[i];
        const [fx, fy, fs] = enPantalla(fila.sobre, t, (x0 + x1) / 2, (y0 + y1) / 2);
        const x = lerp(CX + PILA[i][0], fx, m), y = lerp(yBase - H / 2 + 292 + PILA[i][1], fy, m);
        const w = lerp(TW, (x1 - x0) * fs, m), h = lerp(TH, (y1 - y0) * fs, m);
        return <div key={i} style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, display: "flex", alignItems: "center", justifyContent: "center", boxSizing: "border-box",
          background: "#F6F2E8", border: `3px solid ${TINTA}`, borderRadius: 10, boxShadow: `7px 9px 0 rgba(0,0,0,${0.34 * (1 - m)})`, fontFamily: mono, fontSize: 36, fontWeight: 700,
          color: TINTA, opacity: aT * fin, transform: `rotate(${lerp(PILA[i][2] + rot + 1.6, 0, m)}deg) scale(${lerp(1.7, 1, llega)})` }}>{nom}</div>;
      })}
    </>
  );
};

const NoHay: React.FC<Props> = ({ g, t, mono }) => {
  const [vx, vy, vw, vh] = VP;
  const fin = 1 - smooth(prog(t, g.t1 - 0.4, g.t1));
  const velo = smooth(prog(t, g.t0, g.t0 + 0.32)) * fin;
  if (velo <= 0.003) return null;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920 }}>
      <div style={{ position: "absolute", left: vx, top: vy, width: vw, height: vh, borderRadius: 26, background: `rgba(8,9,12,${0.9 * velo})` }} />
      <Rollo t={t} t0={g.t0} tp={g.prompt.t} tacha={g.prompt.tacha} mono={mono} />
      <Genio t={t} ag={g.agente} fila={g.fila} tareas={g.tareas} fin={fin} mono={mono} />
    </div>
  );
};

export const Capa: React.FC<Props> = (p) => (p.g.tipo === "anim" ? <CapaAnim {...p} /> : p.g.tipo === "fabrica" ? <CapaFabrica {...p} /> : p.g.tipo === "titular" ? <Titular {...p} /> : p.g.tipo === "riel" ? <Riel {...p} /> : p.g.tipo === "nohay" ? <NoHay {...p} /> : <CapaCurso {...p} />);
