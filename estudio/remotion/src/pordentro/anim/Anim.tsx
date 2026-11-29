// La capa de animación del «Curso de agentes» (segunda versión): un canvas encima de la ventana, entre la etiqueta de
// arriba y el rótulo de abajo, que dibuja la escena de la clase (`g.escena`) como función pura del tiempo.
// escena.py la pone con `P.grafico(t0, t1, "anim", escena="a01", m={...}, txt={...}, etiqueta="dibujo · ...")`.
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { continueRender, delayRender } from "remotion";
import { loadFont as cargaSans } from "@remotion/google-fonts/Inter";
import { clamp, prog, smooth } from "../../kit";
import { F } from "./mostrador";
import { a01 } from "./a01";

const { fontFamily: SANS, waitUntilDone: listoSans } = cargaSans("normal", { subsets: ["latin"], weights: ["400", "600"] });
const ESCENAS: Record<string, (c: CanvasRenderingContext2D, t: number, g: any) => void> = { a01 };

export const CapaAnim: React.FC<{ g: any; t: number; serif: string; mono: string }> = ({ g, t, serif, mono }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [listo, setListo] = useState(false);
  const [h] = useState(() => delayRender("fuente sans"));
  useEffect(() => {
    listoSans().then(async () => {
      await Promise.all([document.fonts.load(`600 30px "${SANS}"`), document.fonts.load(`400 30px "${SANS}"`)]);
      setListo(true); continueRender(h);
    });
  }, [h]);
  useLayoutEffect(() => {
    const cv = ref.current; if (!cv || !listo) return;
    F.serif = serif; F.mono = mono; F.sans = SANS;
    const c = cv.getContext("2d")!;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 1080, 1920);
    const f = ESCENAS[g.escena]; if (!f) return;
    f(c, t, g);
  }, [t, listo, g, serif, mono]);
  // entra y sale con un fundido corto: la captura de antes o de después se ve a través
  const a = smooth(prog(t, g.t0, g.t0 + (g.entra ?? .35))) * (1 - smooth(prog(t, g.t1 - (g.sale ?? .35), g.t1)));
  return <canvas ref={ref} width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, opacity: clamp(a) }} />;
};
