import React from "react";
import { Composition, registerRoot } from "remotion";
import { Jugador } from "../Jugador";
import guion from "./planos.json";

const Raiz: React.FC = () => React.createElement(Composition, { id: "ARTEX01", component: Jugador as any, width: 1080, height: 1920, fps: 30,
  durationInFrames: Math.ceil((guion as any).dur * 30), defaultProps: { guion: guion as any } });
registerRoot(Raiz);
