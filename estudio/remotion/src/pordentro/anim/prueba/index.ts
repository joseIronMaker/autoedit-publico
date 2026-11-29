// Para mirar una escena animada sin voz ni capturas: ENTRADA=src/pordentro/anim/prueba/index.ts node tira_capturas.mjs ANIM …
import React from "react";
import { Composition, registerRoot } from "remotion";
import { Jugador } from "../../Jugador";

const guion = { serie: "CURSO DE AGENTES", cap: "1 / 20", dur: 36, planos: [], rotulos: [],
  graficos: [{ t0: 0, t1: 36, tipo: "anim", escena: "a01", etiqueta: "dibujo · un agente: un modelo, herramientas y un ciclo", entra: 0 }] };
const Raiz: React.FC = () => React.createElement(Composition, { id: "ANIM", component: Jugador as any, width: 1080, height: 1920, fps: 30,
  durationInFrames: 36 * 30, defaultProps: { guion: guion as any } });
registerRoot(Raiz);
