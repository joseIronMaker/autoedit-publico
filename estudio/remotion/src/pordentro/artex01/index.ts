import React from "react";
import { Composition, registerRoot } from "remotion";
import { DURACION, Pieza } from "./Pieza";

// Tercera versión (acabado de luz). La segunda, hecha con el reproductor de capturas, está en capturas/piezas/artex01/_v2.
const Raiz: React.FC = () => React.createElement(Composition, { id: "ARTEX01", component: Pieza, width: 1080, height: 1920, fps: 30, durationInFrames: Math.ceil(DURACION * 30) });
registerRoot(Raiz);
