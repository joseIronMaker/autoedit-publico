import React from "react";
import { Composition, registerRoot } from "remotion";
import { ApexJugador } from "../ApexJugador";
import guion from "./planos.json";

const Raiz: React.FC = () => React.createElement(Composition, { id: "M01H", component: ApexJugador as any, width: 1920, height: 1080, fps: 30,
  durationInFrames: Math.ceil((guion as any).dur * 30), defaultProps: { guion: guion as any } });
registerRoot(Raiz);
