// «Curso de agentes»: los dibujos del MECANISMO.
//
// Lo que una persona, el modelo y tu programa se pasan entre sí no se puede fotografiar: se dibuja (el rótulo de procedencia
// dice «○ dibujo») y enseguida viene la corrida real que lo prueba. Mismo criterio que `Graficos.tsx`: la captura es la
// prueba; el dibujo entra solo donde no hay nada que capturar. Función pura del tiempo, sin `filter`.
import React from "react";
import { clamp, ease, lerp, prog, resorte, smooth } from "../kit";

const LUZ = "#EDEAE3", ACENTO = "#E0623F", PAPEL = "#E6E0D2", PAPEL2 = "#CFC7B6", TINTA = "#1c1e24", GRIS = "#4b4f5b";
const VP: [number, number, number, number] = [36, 318, 940, 1128];
type Props = { g: any; t: number; serif: string; mono: string };
type Pt = [number, number];

const bez = (p: Pt[], u: number): Pt => {
  const v = 1 - u;
  return [0, 1].map((i) => v * v * v * p[0][i] + 3 * v * v * u * p[1][i] + 3 * v * u * u * p[2][i] + u * u * u * p[3][i]) as Pt;
};
const curva = (p: Pt[]) => `M${p[0]} C${p[1]} ${p[2]} ${p[3]}`;

// ------------------------------------------------------------------ el ciclo: persona → modelo ⇄ tu programa
// Los cuatro caminos por los que viaja una ficha. El modelo solo ESCRIBE lo que quiere (arriba); tu programa lo ejecuta y
// le devuelve el resultado (abajo). Cada regreso al modelo es una vuelta.
const MX = 262, PX = 750, CY = 930, TW = 360, TH = 236;                       // centros y tamaño de las dos tarjetas
const CAMINOS: Record<string, Pt[]> = {
  baja: [[MX - 60, 556], [MX - 60, 640], [MX - 60, 720], [MX - 60, CY - TH / 2 - 6]],
  pide: [[MX + 70, CY - TH / 2 - 6], [MX + 110, 588], [PX - 110, 588], [PX - 70, CY - TH / 2 - 6]],
  recibe: [[PX - 70, CY + TH / 2 + 6], [PX - 110, 1272], [MX + 110, 1272], [MX + 70, CY + TH / 2 + 6]],
  sube: [[MX + 20, CY - TH / 2 - 6], [MX + 20, 720], [MX + 20, 640], [MX + 20, 556]],
};
const VIAJE = 0.72;

const Tarjeta: React.FC<{ x: number; titulo: string; sub: string; a: number; golpe: number; giro: number; vivo: number; mono: string; serif: string; puntos?: number }> =
  ({ x, titulo, sub, a, golpe, giro, vivo, mono, serif, puntos = 0 }) => {
    if (a <= 0.003) return null;
    const s = 1 + 0.045 * golpe;
    return (
      <div style={{ position: "absolute", left: x - TW / 2, top: CY - TH / 2 + (1 - a) * 26, width: TW, height: TH, opacity: a,
        transform: `rotate(${giro}deg) scale(${s})` }}>
        <div style={{ position: "absolute", left: 10, top: 12, width: TW, height: TH, borderRadius: 14, background: "rgba(0,0,0,0.55)" }} />
        <div style={{ position: "absolute", left: 0, top: 0, width: TW, height: TH, borderRadius: 14, background: PAPEL, boxSizing: "border-box",
          border: `5px solid ${vivo > 0.02 ? ACENTO : PAPEL2}` }} />
        <div style={{ position: "absolute", left: 0, top: 44, width: TW, textAlign: "center", fontFamily: mono, fontWeight: 700, fontSize: 44, letterSpacing: 2, color: TINTA }}>{titulo}</div>
        <div style={{ position: "absolute", left: 16, top: 122, width: TW - 32, textAlign: "center", fontFamily: serif, fontStyle: "italic", fontSize: 38, lineHeight: 1.08, color: "#4a4d57" }}>{sub}</div>
        {/* el modelo «piensa»: tres puntos mientras decide */}
        {puntos > 0.02 ? <div style={{ position: "absolute", left: TW - 96, top: 14, display: "flex", gap: 8, opacity: puntos }}>
          {[0, 1, 2].map((i) => <div key={i} style={{ width: 13, height: 13, borderRadius: 9, background: ACENTO, opacity: 0.35 + 0.65 * clamp(Math.sin(vivo * 9 - i * 1.1)) }} />)}
        </div> : null}
      </div>
    );
  };

const Ficha: React.FC<{ p: Pt; txt: string; a: number; tipo: string; mono: string; tam: number }> = ({ p, txt, a, tipo, mono, tam }) => {
  if (a <= 0.003) return null;
  const w = Math.min(760, txt.length * tam * 0.61 + 46), pide = tipo === "pide" || tipo === "baja";
  const x = clamp(p[0] - w / 2, VP[0] + 16, VP[0] + VP[2] - 16 - w);
  return (
    <div style={{ position: "absolute", left: x, top: p[1] - tam, width: w, height: tam * 2, opacity: a }}>
      <div style={{ position: "absolute", left: 6, top: 7, width: w, height: tam * 2, borderRadius: 9, background: "rgba(0,0,0,0.5)" }} />
      <div style={{ position: "absolute", left: 0, top: 0, width: w, height: tam * 2, borderRadius: 9, background: pide ? "#F3EFE6" : "#DCE6DA", boxSizing: "border-box",
        borderLeft: `9px solid ${pide ? ACENTO : "#5E9A6B"}` }} />
      <div style={{ position: "absolute", left: 9, top: 0, width: w - 9, height: tam * 2, lineHeight: `${tam * 2}px`, textAlign: "center", fontFamily: mono, fontWeight: 700,
        fontSize: tam, color: TINTA, whiteSpace: "nowrap" }}>{txt}</div>
    </div>
  );
};

const Ciclo: React.FC<Props> = ({ g, t, serif, mono }) => {
  const fin = 1 - smooth(prog(t, g.t1 - 0.35, g.t1));
  const entra = smooth(prog(t, g.t0, g.t0 + 0.3));
  const alfa = entra * fin;
  if (alfa <= 0.003) return null;
  const [vx, vy, W, H] = VP;
  const pasos: [number, string, string][] = g.pasos ?? [];
  const tam: number = g.tam ?? 31;
  const tM: number = g.t_modelo ?? g.t0, tP: number = g.t_programa ?? g.t0, tQ: number = g.t_pregunta ?? g.t0;
  // qué caminos ya se usaron (se dibujan al estrenarse) y cuál está activo
  const usado = (tipo: string) => pasos.filter(([tp, k]) => k === tipo && t >= tp).length;
  const yendo = (tipo: string) => pasos.some(([tp, k]) => k === tipo && t >= tp && t <= tp + VIAJE);
  // la vuelta: una por cada vez que el modelo vuelve a decidir (al llegarle la pregunta y cada resultado)
  const llegadas = pasos.filter(([tp, k]) => (k === "baja" || k === "recibe") && t >= tp + VIAJE);
  const vuelta = llegadas.length;
  const tVuelta = vuelta ? llegadas[vuelta - 1][0] + VIAJE : -9;
  const pulso = (tipos: string[]) => Math.max(0, ...pasos.filter(([, k]) => tipos.includes(k)).map(([tp]) => {
    const dt = t - tp - VIAJE;
    return dt >= 0 ? Math.abs(1 - resorte(dt, 4.5, 0.42)) : 0;
  }));
  const golpeM = pulso(["baja", "recibe"]), golpeP = pulso(["pide"]);
  // el modelo «piensa» desde que le llega algo hasta que suelta la siguiente ficha
  const sale = pasos.filter(([tp, k]) => (k === "pide" || k === "sube") && tp > tVuelta - 0.01).map(([tp]) => tp)[0] ?? tVuelta + 1.2;
  const piensa = vuelta && t < sale ? smooth(prog(t, tVuelta, tVuelta + 0.15)) : 0;
  const ultima = (tipo: string) => { const v = pasos.filter(([tp, k]) => k === tipo && t >= tp + VIAJE); return v.length ? v[v.length - 1] : null; };
  const pedido = ultima("pide"), resultado = ultima("recibe"), respuesta = ultima("sube");
  const notas: [number, number, string, string][] = g.notas ?? [];
  return (
    <>
      <div style={{ position: "absolute", left: vx, top: vy, width: W, height: H, borderRadius: 24, background: `rgba(10,11,15,${alfa})` }} />
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, opacity: alfa }}>
        {/* la persona y su pregunta */}
        <div style={{ position: "absolute", left: vx + 44, top: 372 + (1 - smooth(prog(t, tQ, tQ + 0.3))) * 20, width: W - 88, opacity: smooth(prog(t, tQ, tQ + 0.25)) }}>
          <div style={{ fontFamily: mono, fontSize: 26, letterSpacing: 3, color: "#8a8e99" }}>{g.quien ?? "UNA PERSONA"}</div>
          <div style={{ marginTop: 8, fontFamily: serif, fontSize: g.tam_pregunta ?? 54, lineHeight: 1.08, color: LUZ }}>{g.pregunta}</div>
          {respuesta ? <div style={{ marginTop: 14, fontFamily: serif, fontStyle: "italic", fontSize: (g.tam_pregunta ?? 54) - 8, lineHeight: 1.1, color: ACENTO,
            opacity: smooth(prog(t, respuesta[0] + VIAJE - 0.05, respuesta[0] + VIAJE + 0.2)) }}>{respuesta[2]}</div> : null}
        </div>
        {/* los caminos */}
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
          {Object.entries(CAMINOS).map(([k, p]) => {
            const a = clamp(usado(k)) * (yendo(k) ? 1 : 0.55);
            if (a <= 0.003) return null;
            return <path key={k} d={curva(p)} fill="none" stroke={yendo(k) ? ACENTO : GRIS} strokeWidth={yendo(k) ? 6 : 4} strokeDasharray={k === "baja" || k === "sube" ? "4 14" : "none"}
              strokeLinecap="round" opacity={a} />;
          })}
          {/* puntas de flecha: a dónde llega cada camino */}
          {(["pide", "recibe"] as const).map((k) => {
            if (!usado(k)) return null;
            const [x, y] = CAMINOS[k][3], d = k === "pide" ? 1 : -1;
            return <path key={k} d={`M${x - 14} ${y - 20 * d} L${x} ${y} L${x + 16} ${y - 18 * d}`} fill="none" stroke={yendo(k) ? ACENTO : GRIS} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />;
          })}
        </svg>
        {/* los nombres de los dos caminos */}
        {usado("pide") ? <div style={{ position: "absolute", left: 356, top: 636, width: 300, textAlign: "center", fontFamily: serif, fontStyle: "italic", fontSize: 40,
          color: yendo("pide") ? ACENTO : "#9a9da6", opacity: smooth(prog(t, pasos.find(([, k]) => k === "pide")![0], pasos.find(([, k]) => k === "pide")![0] + 0.3)) }}>{g.arriba ?? "pide"}</div> : null}
        {usado("recibe") ? <div style={{ position: "absolute", left: 356, top: 1172, width: 300, textAlign: "center", fontFamily: serif, fontStyle: "italic", fontSize: 40,
          color: yendo("recibe") ? ACENTO : "#9a9da6", opacity: smooth(prog(t, pasos.find(([, k]) => k === "recibe")![0], pasos.find(([, k]) => k === "recibe")![0] + 0.3)) }}>{g.abajo ?? "recibe"}</div> : null}
        {/* las dos tarjetas */}
        <Tarjeta x={MX} titulo={g.izq?.[0] ?? "MODELO"} sub={g.izq?.[1] ?? "escribe qué quiere"} a={smooth(prog(t, tM, tM + 0.3))} golpe={golpeM} giro={-1.6} vivo={piensa ? t : 0}
          puntos={piensa} mono={mono} serif={serif} />
        <Tarjeta x={PX} titulo={g.der?.[0] ?? "TU PROGRAMA"} sub={g.der?.[1] ?? "lo ejecuta"} a={smooth(prog(t, tP, tP + 0.3))} golpe={golpeP} giro={1.3}
          vivo={pedido && t < pedido[0] + VIAJE + 0.9 ? 1 : 0} mono={mono} serif={serif} />
        {/* la vuelta en la que va */}
        {vuelta ? <div style={{ position: "absolute", left: MX + TW / 2 + 4, top: CY - 96, width: PX - MX - TW - 8, textAlign: "center" }}>
          <div style={{ fontFamily: mono, fontSize: 24, letterSpacing: 3, color: "#8a8e99" }}>VUELTA</div>
          <div style={{ fontFamily: serif, fontSize: 132, lineHeight: 1, color: LUZ, transform: `scale(${1 + 0.22 * Math.abs(1 - resorte(t - tVuelta, 4, 0.4))})` }}>{vuelta}</div>
        </div> : null}
        {/* lo último que llegó a cada lado se queda a la vista */}
        {pedido ? <div style={{ position: "absolute", left: PX - TW / 2 - 40, top: CY + TH / 2 + 26, width: TW + 80, textAlign: "center", fontFamily: mono, fontSize: 25, color: "#b9bcc4",
          opacity: 0.9 * smooth(prog(t, pedido[0] + VIAJE, pedido[0] + VIAJE + 0.2)) * (resultado && resultado[0] > pedido[0] ? 0.45 : 1) }}>{pedido[2]}</div> : null}
        {notas.map(([a0, a1, lado, txt], i) => {
          const a = smooth(prog(t, a0, a0 + 0.25)) * (1 - smooth(prog(t, a1 - 0.25, a1)));
          if (a <= 0.003) return null;
          const x = lado === "izq" ? MX : lado === "der" ? PX : 506;
          const w = lado === "izq" || lado === "der" ? 430 : 820;
          return <div key={i} style={{ position: "absolute", left: x - w / 2, top: (g.y_notas ?? 1262) + (1 - a) * 12, width: w, textAlign: "center", fontFamily: serif,
            fontSize: lado === "izq" || lado === "der" ? 40 : 46, lineHeight: 1.1, color: LUZ, opacity: a }}>{txt}</div>;
        })}
        {/* la ficha que viaja */}
        {pasos.map(([tp, k, txt], i) => {
          if (t < tp || t > tp + VIAJE + 0.18) return null;
          const u = ease.inOutCubic(prog(t, tp, tp + VIAJE));
          return <Ficha key={i} p={bez(CAMINOS[k], u)} txt={txt} tipo={k} mono={mono} tam={tam} a={smooth(prog(t, tp, tp + 0.1)) * (1 - smooth(prog(t, tp + VIAJE, tp + VIAJE + 0.18)))} />;
        })}
      </div>
    </>
  );
};

// ------------------------------------------------------------------ la pila: el hilo es un archivo, y se manda completo cada vez
// A la izquierda, el archivo con los mensajes del hilo (se queda aunque el programa termine). A la derecha, el modelo, que no
// recuerda nada: en cada envío recibe la pila entera. `procesos` = cuándo hay un programa corriendo; fuera de eso el modelo se apaga.
const Pila: React.FC<Props> = ({ g, t, serif, mono }) => {
  const alfa = smooth(prog(t, g.t0, g.t0 + 0.3)) * (1 - smooth(prog(t, g.t1 - 0.35, g.t1)));
  if (alfa <= 0.003) return null;
  const [vx, vy, W, H] = VP;
  const tarjetas: [number, string, string][] = g.tarjetas ?? [], envios: [number, string][] = g.envios ?? [], procesos: [number, number][] = g.procesos ?? [];
  const X0 = 78, AW = 500, Y0 = 520, ALTO = 104, HUECO = 14;                   // el archivo y sus tarjetas
  const MXc = 786, MY = 880, MW = 290, MH = 200;                                // el modelo
  const vistas = tarjetas.filter(([tt]) => t >= tt).length;
  const altoPila = Math.max(1, vistas) * (ALTO + HUECO) - HUECO;
  const vivo = procesos.some(([a, b]) => t >= a && t <= b) ? 1 : 0;
  const luz = procesos.reduce((v, [a, b]) => Math.max(v, smooth(prog(t, a, a + 0.25)) * (1 - smooth(prog(t, b, b + 0.3)))), 0);
  const nProc = procesos.filter(([a]) => t >= a).length;
  const envio = envios.filter(([te]) => t >= te).pop();
  const yendo = envio && t <= envio[0] + VIAJE ? ease.inOutCubic(prog(t, envio[0], envio[0] + VIAJE)) : -1;
  const golpe = Math.max(0, ...envios.map(([te]) => (t >= te + VIAJE ? Math.abs(1 - resorte(t - te - VIAJE, 4.5, 0.42)) : 0)));
  return (
    <>
      <div style={{ position: "absolute", left: vx, top: vy, width: W, height: H, borderRadius: 24, background: `rgba(10,11,15,${alfa})` }} />
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, opacity: alfa }}>
        {/* el archivo */}
        <div style={{ position: "absolute", left: X0, top: 392, width: AW, fontFamily: mono, fontSize: 26, letterSpacing: 2, color: "#8a8e99" }}>{g.archivo ?? "UN ARCHIVO"}</div>
        <div style={{ position: "absolute", left: X0, top: 430, width: AW, fontFamily: serif, fontSize: 46, color: LUZ }}>{g.titulo}</div>
        <div style={{ position: "absolute", left: X0 - 16, top: Y0 - 18, width: AW + 32, height: Math.max(altoPila + 36, 120), borderRadius: 16, border: `3px dashed ${GRIS}`, boxSizing: "border-box" }} />
        {tarjetas.map(([tt, quien, txt], i) => {
          const a = smooth(prog(t, tt, tt + 0.25));
          if (a <= 0.003) return null;
          const persona = quien === "persona";
          return (
            <div key={i} style={{ position: "absolute", left: X0, top: Y0 + i * (ALTO + HUECO) + (1 - ease.outCubic(prog(t, tt, tt + 0.35))) * 24, width: AW, height: ALTO, opacity: a }}>
              <div style={{ position: "absolute", left: 6, top: 7, width: AW, height: ALTO, borderRadius: 10, background: "rgba(0,0,0,0.5)" }} />
              <div style={{ position: "absolute", left: 0, top: 0, width: AW, height: ALTO, borderRadius: 10, background: persona ? "#F3EFE6" : PAPEL2, boxSizing: "border-box",
                borderLeft: `9px solid ${persona ? ACENTO : "#6b7080"}` }} />
              <div style={{ position: "absolute", left: 26, top: 12, fontFamily: mono, fontSize: 21, letterSpacing: 2, color: "#6a6d77" }}>{persona ? "PERSONA" : "MODELO"}</div>
              <div style={{ position: "absolute", left: 26, top: 42, width: AW - 44, fontFamily: serif, fontSize: 36, color: TINTA, whiteSpace: "nowrap", overflow: "hidden" }}>{txt}</div>
            </div>
          );
        })}
        {/* el modelo: solo existe mientras hay un programa corriendo */}
        <div style={{ position: "absolute", left: MXc - MW / 2 - 70, top: MY - MH / 2 - 62, width: MW + 140, textAlign: "center", whiteSpace: "nowrap", fontFamily: mono, fontSize: 23, letterSpacing: 1.5,
          color: vivo ? "#b9bcc4" : "#6a6d77" }}>{nProc ? (vivo ? `PROGRAMA ${nProc}` : `PROGRAMA ${nProc} · TERMINÓ`) : ""}</div>
        <div style={{ position: "absolute", left: MXc - MW / 2, top: MY - MH / 2, width: MW, height: MH, opacity: 0.16 + 0.84 * luz, transform: `rotate(1.2deg) scale(${1 + 0.05 * golpe})` }}>
          <div style={{ position: "absolute", left: 10, top: 12, width: MW, height: MH, borderRadius: 14, background: "rgba(0,0,0,0.55)" }} />
          <div style={{ position: "absolute", left: 0, top: 0, width: MW, height: MH, borderRadius: 14, background: PAPEL, boxSizing: "border-box", border: `5px solid ${yendo >= 0 || golpe > 0.05 ? ACENTO : PAPEL2}` }} />
          <div style={{ position: "absolute", left: 0, top: 38, width: MW, textAlign: "center", fontFamily: mono, fontWeight: 700, fontSize: 42, letterSpacing: 2, color: TINTA }}>MODELO</div>
          <div style={{ position: "absolute", left: 12, top: 108, width: MW - 24, textAlign: "center", fontFamily: serif, fontStyle: "italic", fontSize: 34, lineHeight: 1.05, color: "#4a4d57" }}>{g.sub ?? "empieza en blanco"}</div>
        </div>
        {/* el envío: la pila entera viaja al modelo */}
        {envio && vistas ? (
          <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
            <path d={`M${X0 + AW + 26} ${Y0 - 6} h18 v${altoPila + 12} h-18`} fill="none" stroke={ACENTO} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round"
              opacity={smooth(prog(t, envio[0] - 0.25, envio[0])) * (1 - smooth(prog(t, envio[0] + VIAJE + 0.9, envio[0] + VIAJE + 1.3)))} />
          </svg>
        ) : null}
        {envio && yendo >= 0 ? (() => {
          const xa = X0 + AW + 60, ya = Y0 + altoPila / 2, xb = MXc, yb = MY - MH / 2 - 100;
          const x = lerp(xa, xb, yendo), y = lerp(ya, yb, yendo) - Math.sin(yendo * Math.PI) * 60;
          return <Ficha p={[x, y]} txt={g.paquete ?? "todo el hilo"} tipo="pide" mono={mono} tam={28} a={smooth(prog(t, envio[0], envio[0] + 0.1)) * (1 - smooth(prog(t, envio[0] + VIAJE - 0.12, envio[0] + VIAJE)))} />;
        })() : null}
        {/* cuánto entró al modelo en esa vuelta */}
        {envio && t >= envio[0] + VIAJE ? (
          <div style={{ position: "absolute", left: MXc - 200, top: MY + MH / 2 + 34, width: 400, textAlign: "center",
            // la cifra es de ESE programa: se apaga con él (si no, parece que el siguiente ya recibió lo mismo)
            opacity: smooth(prog(t, envio[0] + VIAJE, envio[0] + VIAJE + 0.2)) * Math.max(0.0, luz) }}>
            <div style={{ fontFamily: mono, fontSize: 23, letterSpacing: 2, color: "#8a8e99" }}>ENTRARON</div>
            <div style={{ fontFamily: serif, fontSize: 64, lineHeight: 1.05, color: ACENTO, transform: `scale(${1 + 0.12 * golpe})` }}>{envio[1]}</div>
          </div>
        ) : null}
      </div>
    </>
  );
};

export const CapaCurso: React.FC<Props> = (p) => (p.g.tipo === "ciclo" ? <Ciclo {...p} /> : p.g.tipo === "pila" ? <Pila {...p} /> : null);
