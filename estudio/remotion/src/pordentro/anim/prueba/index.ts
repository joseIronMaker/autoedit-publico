// Para mirar una escena animada sin voz ni capturas, con sus tiempos y textos de prueba:
//   ENTRADA=src/pordentro/anim/prueba/index.ts node tira_capturas.mjs ANIM07 salida.jpg 6 600 1 4 8 …
import React from "react";
import { Composition, registerRoot } from "remotion";
import { Jugador } from "../../Jugador";
import { DUR0 as D01 } from "../a01";
import { DUR0 as D02 } from "../a02";
import { DUR0 as D03 } from "../a03";
import { DUR0 as D04 } from "../a04";
import { DUR0 as D05 } from "../a05";
import { DUR0 as D06 } from "../a06";
import { DUR0 as D07 } from "../a07";
import { DUR0 as D08 } from "../a08";
import { DUR0 as D09 } from "../a09";
import { DUR0 as D10 } from "../a10";
import { DUR0 as D11 } from "../a11";
import { DUR0 as D12 } from "../a12";
import { DUR0 as D13 } from "../a13";
import { DUR0 as D14 } from "../a14";
import { DUR0 as D15 } from "../a15";
import { DUR0 as D16 } from "../a16";
import { DUR0 as D17 } from "../a17";
import { DUR0 as D18 } from "../a18";
import { DUR0 as D19 } from "../a19";
import { DUR0 as D20 } from "../a20";

const DUR: Record<string, number> = { "01": D01, "02": D02, "03": D03, "04": D04, "05": D05, "06": D06, "07": D07, "08": D08, "09": D09, "10": D10, "11": D11, "12": D12, "13": D13, "14": D14, "15": D15, "16": D16, "17": D17, "18": D18, "19": D19, "20": D20 };
const Raiz: React.FC = () => React.createElement(React.Fragment, null, ...Object.entries(DUR).map(([n, d]) => {
  const guion = { serie: "CURSO DE AGENTES", cap: `${Number(n)} / 20`, dur: d, planos: [], rotulos: [],
    graficos: [{ t0: 0, t1: d, tipo: "anim", escena: `a${n}`, etiqueta: "dibujo · vista previa", entra: 0 }] };
  return React.createElement(Composition, { key: n, id: `ANIM${n}`, component: Jugador as any, width: 1080, height: 1920, fps: 30,
    durationInFrames: Math.ceil(d * 30), defaultProps: { guion: guion as any } });
}));
registerRoot(Raiz);
