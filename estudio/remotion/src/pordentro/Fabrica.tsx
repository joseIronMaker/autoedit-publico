// La capa animada de «Software Factory by Angel» (pieza f02): un canvas encima de la ventana que dibuja la fábrica como
// función pura del tiempo (`anim/f02.ts`), igual que la capa del «Curso de agentes» (`anim/Anim.tsx`), con una diferencia:
// esta escena lleva FOTOS REALES dentro del dibujo (las capturas que tomaron los agentes), así que antes de pintar carga
// las imágenes que escena.py le pasa en `g.imgs` (nombre → ruta bajo `public/`).
// escena.py la pone con `P.grafico(t0, t1, "fabrica", m={...}, txt={...}, imgs={...}, etiqueta="dibujo · ...")`.
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";
import { loadFont as cargaSans } from "@remotion/google-fonts/Inter";
import { clamp, prog, smooth } from "../kit";
import { F } from "./anim/mostrador";
import { f02 } from "./anim/f02";

const { fontFamily: SANS, waitUntilDone: listoSans } = cargaSans("normal", { subsets: ["latin"], weights: ["400", "600"] });
export type Fotos = Record<string, HTMLImageElement>;

const carga = (ruta: string) => new Promise<HTMLImageElement>((ok, mal) => {
  const im = new Image();
  im.onload = () => ok(im);
  im.onerror = () => mal(new Error("no carga la imagen " + ruta));
  im.src = staticFile(ruta);
});

export const CapaFabrica: React.FC<{ g: any; t: number; serif: string; mono: string; ancho?: number; alto?: number }> = ({ g, t, serif, mono, ancho = 1080, alto = 1920 }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [fotos, setFotos] = useState<Fotos | null>(null);
  const [h] = useState(() => delayRender("fábrica: fuente y fotos"));
  useEffect(() => {
    (async () => {
      await listoSans();
      await Promise.all([document.fonts.load(`600 30px "${SANS}"`), document.fonts.load(`400 30px "${SANS}"`)]);
      const nombres = Object.keys(g.imgs ?? {});
      const ims = await Promise.all(nombres.map((n) => carga(g.imgs[n])));
      setFotos(Object.fromEntries(nombres.map((n, i) => [n, ims[i]])));
      continueRender(h);
    })();
  }, [h]);
  useLayoutEffect(() => {
    const cv = ref.current; if (!cv || !fotos) return;
    F.serif = serif; F.mono = mono; F.sans = SANS;
    const c = cv.getContext("2d")!;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, ancho, alto);
    f02(c, t, g, fotos);
  }, [t, fotos, g, serif, mono]);
  // entra y sale con un fundido corto: la captura de antes o de después se ve a través
  const en = g.entra ?? .35, sa = g.sale ?? .35;                       // 0 = sin fundido (el primer cuadro del video ya se ve)
  const a = (en > 0 ? smooth(prog(t, g.t0, g.t0 + en)) : 1) * (sa > 0 ? 1 - smooth(prog(t, g.t1 - sa, g.t1)) : 1);
  return <canvas ref={ref} width={ancho} height={alto} style={{ position: "absolute", left: 0, top: 0, width: ancho, height: alto, opacity: clamp(a) }} />;
};
