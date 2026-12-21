// m01h · APEX, versión HORIZONTAL (1920×1080) para la entrega de clase. Es Jugador.tsx con otro acomodo: la captura a la
// izquierda y la frase a la derecha. Mismo contenido, mismos tiempos y mismas reglas (solo capturas reales).
// Copia de: «La fábrica por dentro»: reproductor de capturas REALES.
//
// Aquí no se dibuja contenido: cada plano es una captura (una sesión de terminal reproducida en xterm.js, una página
// fotografiada, un video de pantalla) y este componente solo decide qué parte se mira y cuándo. La lista de planos
// (`planos.json`) la escribe `escena.py` de cada capítulo con los tiempos de la voz ya resueltos, y `partitura.py`
// lee esos mismos tiempos para el sonido. Lo único añadido encima de la captura es el marco, el resalte y un rótulo.
// Un capítulo puede traer además `graficos` (`Graficos.tsx`): dibujos para lo que no hay cómo capturar, marcados como tales.
import React, { useEffect, useState } from "react";
import { AbsoluteFill, Img, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont as cargaSerif } from "@remotion/google-fonts/InstrumentSerif";
import { loadFont as cargaMono } from "@remotion/google-fonts/JetBrainsMono";
import { clamp, ease, lerp, prog, smooth } from "../kit";
import { Grafico, deriva } from "./Graficos";

const { fontFamily: SERIF, waitUntilDone: listoA } = cargaSerif("normal", { subsets: ["latin"] });
const { waitUntilDone: listoB } = cargaSerif("italic", { subsets: ["latin"] });
const { fontFamily: MONO, waitUntilDone: listoC } = cargaMono("normal", { subsets: ["latin"], weights: ["400", "700"] });

const FONDO = "#0a0b0e", LUZ = "#EDEAE3", GRIS = "#8b8e97", ACENTO = "#E0623F", LINEA = "#262932";
const VP: [number, number, number, number] = [72, 164, 1108, 872];             // la ventana de la captura (izquierda)

type Clave = { t: number; cx: number; cy: number; w: number; dur?: number };
type Resalte = { t0: number; t1: number; x0: number; y0: number; x1: number; y1: number; velo?: number };
type Plano = {
  t0: number; t1: number; src: string; cuadros: [number, string][]; ancho: number; alto: number;
  tmap: [number, number][]; cam: Clave[]; resaltes?: Resalte[]; etiqueta?: string; vp?: [number, number, number, number];
  fondo?: string; corte?: "seco" | "funde"; tapas?: { x0: number; y0: number; x1: number; y1: number; color: string }[];
};
type Rotulo = { t0: number; t1: number; txt: string; acento?: string; chico?: boolean };
type Guion = { dur: number; serie: string; cap: string; titulo: string; planos: Plano[]; rotulos: Rotulo[]; graficos?: Grafico[]; pie?: string[] };

/** Tiempo de la captura que toca en el tiempo t del video: tramos lineales, quieto fuera de ellos. */
function tiempoCaptura(tmap: [number, number][], t: number) {
  if (t <= tmap[0][0]) return tmap[0][1];
  for (let i = 1; i < tmap.length; i++) {
    const [a, ca] = tmap[i - 1], [b, cb] = tmap[i];
    if (t <= b) return b - a < 1e-6 ? cb : lerp(ca, cb, (t - a) / (b - a));
  }
  return tmap[tmap.length - 1][1];
}

function cuadroEn(cuadros: [number, string][], tc: number) {
  let lo = 0, hi = cuadros.length - 1;
  while (lo < hi) { const m = (lo + hi + 1) >> 1; if (cuadros[m][0] <= tc + 1e-6) lo = m; else hi = m - 1; }
  return cuadros[lo][1];
}

/** La cámara recorre sus claves sin paradas secas y nunca se queda quieta del todo (deriva con periodo propio). */
function camaraEn(cam: Clave[], t: number) {
  let { cx, cy, w } = cam[0];
  for (let i = 1; i < cam.length; i++) {
    const c = cam[i];
    if (t < c.t) break;
    const k = ease.inOutCubic(prog(t, c.t, c.t + (c.dur ?? 0.9)));
    cx = lerp(cx, c.cx, k); cy = lerp(cy, c.cy, k); w = w * (c.w / w) ** k;
  }
  // Medido en el primer borrador (kit_movimiento): con una deriva de 1% la mitad del video contaba como parado.
  // El vaivén va en onda triangular: velocidad constante, sin los instantes quietos que tiene un seno en sus extremos,
  // y con periodo propio (9.5, 13 y 17 s), no repartido en la duración del plano.
  // El paneo vertical es el más amplio: en una ventana alta sobra aire arriba y abajo, y a los lados no (se cortarían letras).
  const d = deriva(t);                                              // en Graficos.tsx: un dibujo que cae sobre una captura usa la misma
  return { cx: cx + w * d.dx, cy: cy + w * d.dy, w: w * d.z };
}

const Ventana: React.FC<{ p: Plano; t: number }> = ({ p, t }) => {
  const [x, y, W, H] = p.vp ?? VP;
  const tc = tiempoCaptura(p.tmap, t);
  const archivo = cuadroEn(p.cuadros, tc);
  const c = camaraEn(p.cam, t);
  const entra = prog(t, p.t0, p.t0 + 0.2);
  const s = (W / c.w) * (1 + 0.03 * (1 - ease.outCubic(entra)));
  const tx = W / 2 - c.cx * s, ty = H / 2 - c.cy * s;
  // El primer cuadro del video ya es la imagen: nada de entrar desde negro en el segundo 0.
  const alfa = p.t0 <= 0.001 ? 1 : p.corte === "funde" ? smooth(prog(t, p.t0, p.t0 + 0.35)) : smooth(prog(t, p.t0 - 0.01, p.t0 + 0.07));
  return (
    <div style={{ position: "absolute", left: x, top: y, width: W, height: H, overflow: "hidden", borderRadius: 26, background: p.fondo ?? "#0e1014",
      border: `2px solid ${LINEA}`, boxSizing: "border-box", opacity: alfa }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: p.ancho, height: p.alto, transformOrigin: "0 0", transform: `translate(${tx}px, ${ty}px) scale(${s})` }}>
        <Img src={staticFile(`${p.src}/${archivo}`)} style={{ position: "absolute", left: 0, top: 0, width: p.ancho, height: p.alto }} />
        {/* Lo que no se enseña: un dato de la cuenta que salió en la captura queda cubierto con el fondo de la propia ventana. */}
        {(p.tapas ?? []).map((q, i) => <div key={"t" + i} style={{ position: "absolute", left: q.x0, top: q.y0, width: q.x1 - q.x0, height: q.y1 - q.y0, background: q.color }} />)}
        {(p.resaltes ?? []).map((r, i) => {
          const a = smooth(prog(t, r.t0, r.t0 + 0.2)) * (1 - smooth(prog(t, r.t1 - 0.25, r.t1)));
          if (a <= 0.003) return null;
          const m = 10 / s, g = 3.2 / s;
          const traza = ease.outCubic(prog(t, r.t0, r.t0 + 0.45));             // se dibuja de izquierda a derecha, como un marcador
          return <div key={i} style={{ position: "absolute", left: r.x0 - m, top: r.y0 - m, width: (r.x1 - r.x0 + 2 * m) * (0.12 + 0.88 * traza), height: r.y1 - r.y0 + 2 * m,
            borderRadius: 14 / s, border: `${g}px solid rgba(224,98,63,${0.95 * a})`, boxSizing: "border-box",
            boxShadow: `0 0 0 ${9000}px rgba(6,7,9,${(r.velo ?? 0.62) * a})` }} />;
        })}
      </div>
    </div>
  );
};

export const ApexJugador: React.FC<{ guion: Guion }> = ({ guion }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const [h] = useState(() => delayRender("fuentes"));
  const [listo, setListo] = useState(false);
  useEffect(() => { Promise.all([listoA(), listoB(), listoC()]).then(() => { setListo(true); continueRender(h); }); }, [h]);
  if (!listo) return <AbsoluteFill style={{ background: FONDO }} />;

  const activos = guion.planos.filter((p) => t >= p.t0 - 0.02 && t < p.t1 + 0.02);
  const plano = activos[activos.length - 1];
  const dibujos = (guion.graficos ?? []).filter((g) => t >= g.t0 - 0.02 && t < g.t1 + 0.02);
  const dib = dibujos.filter((g) => g.etiqueta && t < g.t1 - 0.35).pop();           // un dibujo que tapa la ventana lo dice arriba
  const etq = dib ? { txt: dib.etiqueta as string, t0: dib.t0, punto: "○ " } : plano?.etiqueta ? { txt: plano.etiqueta, t0: plano.t0, punto: "● " } : null;
  const fin = 1 - smooth(prog(t, guion.dur - 1.1, guion.dur - 0.25));
  return (
    <AbsoluteFill style={{ background: FONDO }}>
      <AbsoluteFill style={{ background: `radial-gradient(120% 70% at ${50 + 14 * Math.sin(t * 0.31)}% ${38 + 9 * Math.sin(t * 0.23 + 1)}%, #191c25 0%, #0a0b0e 62%, #060709 100%)` }} />
      <AbsoluteFill style={{ background: `radial-gradient(70% 34% at ${50 - 26 * Math.sin(t * 0.19 + 2)}% ${86 + 5 * Math.sin(t * 0.27)}%, rgba(224,98,63,0.04) 0%, rgba(224,98,63,0) 100%)` }} />
      <AbsoluteFill style={{ opacity: fin }}>
        {/* cabecera: la serie y el capítulo */}
        <div style={{ position: "absolute", left: 72, top: 50, width: 1776, display: "flex", justifyContent: "space-between", alignItems: "baseline",
          fontFamily: MONO, fontSize: 26, letterSpacing: 3.2, color: GRIS }}>
          <span>{guion.serie}</span><span style={{ color: LUZ }}>{guion.cap}</span>
        </div>
        <div style={{ position: "absolute", left: 72, top: 92, width: 1776, height: 2, background: LINEA }} />
        <div style={{ position: "absolute", left: 72, top: 91, width: 1776 * clamp(t / guion.dur), height: 4, background: ACENTO, borderRadius: 2 }} />
        {/* de dónde sale lo que se ve */}
        {etq ? (
          <div style={{ position: "absolute", left: 76, top: 120, width: 1100, fontFamily: MONO, fontSize: 25, color: "#b9bcc5", whiteSpace: "nowrap", overflow: "hidden",
            opacity: etq.t0 <= 0.001 ? 1 : smooth(prog(t, etq.t0, etq.t0 + 0.3)) }}>
            <span style={{ color: ACENTO }}>{etq.punto}</span>{etq.txt}
          </div>
        ) : null}
        {activos.map((p, i) => <Ventana key={p.t0 + "-" + i} p={p} t={t} />)}
        <div style={{ position: "absolute", left: 1250, top: 942, width: 600, fontFamily: MONO, fontSize: 21, lineHeight: 1.55, color: GRIS }}>
          {/* el pie es de m01 (la entrega de clase); otra pieza horizontal trae el suyo en `pie` */}
          {(guion.pie ?? ["Maestría en Inteligencia Artificial", "Instituto Tecnológico Superior de Atlixco", "Proyecto final · Control Neuronal"])
            .map((l, i) => <React.Fragment key={i}>{i ? <br /> : null}{l}</React.Fragment>)}
        </div>
        {/* la palabra que se queda */}
        {guion.rotulos.map((r, i) => {
          const a = smooth(prog(t, r.t0 - 0.05, r.t0 + 0.18)) * (1 - smooth(prog(t, r.t1, r.t1 + 0.25)));
          if (a <= 0.003) return null;
          const sube = (1 - ease.outCubic(prog(t, r.t0 - 0.05, r.t0 + 0.35))) * 22;
          const partes = r.acento && r.txt.includes(r.acento) ? [r.txt.slice(0, r.txt.indexOf(r.acento)), r.acento, r.txt.slice(r.txt.indexOf(r.acento) + r.acento.length)] : [r.txt, "", ""];
          return <div key={i} style={{ position: "absolute", left: 1250, top: 164 + sube, width: 600, height: 760, display: "flex", alignItems: "center", justifyContent: "flex-start",
            textAlign: "left", fontFamily: SERIF, fontSize: r.chico ? 74 : 88, lineHeight: 1.08, color: LUZ, opacity: a }}>
            <span>{partes[0]}<span style={{ color: ACENTO, fontStyle: "italic" }}>{partes[1]}</span>{partes[2]}</span>
          </div>;
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
