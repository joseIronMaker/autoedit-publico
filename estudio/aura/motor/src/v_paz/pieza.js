// «Paz» · guerra.
import {creaPieza,planos,golpes,apaga,K,COL,grande,fuente,cifras,entra,cl,mez,paso,suave,outExpo,pulso} from '../eco.js';
export {FUENTES} from '../eco.js'; import W0 from './palabras.json'; import D from './duracion.json';
const T=K.reloj(W0),q=(f,d=-.1)=>T(f)+d,gue=T('empieza la guerra')-.05,abr=T('y abre la')-.05,mat=T('se matan')-.05,sac=T('sacar a las')-.05,fin=T('la espada',true),sol=T('y soltó')-.05;
const G={brasa:1,viento:.6,nube:1.3,hor:.4},O={brasa:.6,colorB:[1.5,1.05,.35],viento:.35,nube:.6,hor:.4,pet:.12,vp:1.2};
const tr=T('uno pone una')-.1,n=(tr-mat)/6;
const P=planos('v_paz',D.dur,[
 [0,'g01',1.35,1.0,.5,.4,.5,.5,{...G,ease:1}],[q('el mismo castillo y'),'g02',1.0,1.15,.5,.5,.5,.6,G],[q('y cada uno trae'),'g01',1.8,1.6,.5,.35,.5,.4,G],
 [q('uno debe'),'g02',2.4,2.1,.25,.75,.26,.7,G],[q('otro en acero'),'g02',2.4,2.1,.52,.72,.52,.68,G],[q('otro en cristal'),'g02',2.4,2.1,.84,.62,.82,.6,G],[q('y nadie les'),'g01',1.0,1.2,.5,.5,.5,.44,G],
 [q('cuando se descubren'),'g03',1.0,1.2,.5,.5,.54,.5,G],[gue,'g04',2.2,1.0,.48,.4,.5,.5,{...G,ease:1}],[q('se cierran'),'g02',1.6,1.8,.5,.62,.5,.64,G],
 [mat,'g04',2.4,2.6,.36,.38,.36,.38,G],[mat+n,'g04',2.4,2.6,.66,.5,.66,.5,G],[mat+2*n,'g04',1.2,1.3,.5,.45,.5,.45,{...G,rot:.04}],[mat+3*n,'g03',2.2,2.35,.56,.54,.56,.54,G],[mat+4*n,'g04',2.7,2.9,.5,.28,.5,.28,G],[mat+5*n,'g04',1.0,1.15,.5,.5,.5,.45,{...G,rot:-.04}],
 [tr,'g05',1.0,1.14,.5,.5,.5,.55,G],[q('y la disfraza'),'g05',2.1,1.9,.6,.3,.6,.32,G],[q('para que culpen'),'g05',2.2,2.5,.5,.78,.5,.78,{...G,colorB:[1.8,.1,.08]}],
 [q('los tres son'),'g01',1.4,1.15,.5,.36,.5,.42,G],[q('son copias de'),'g06',1.7,1.0,.5,.38,.5,.5,{...G,ease:1}],
 [q('entonces los investigadores'),'g06',1.25,1.45,.5,.45,.5,.42,G],[q('ponen tres'),'g11',2.2,1.0,.5,.36,.5,.5,{...O,ease:1}],[q('el mismo castillo las'),'g11',1.3,1.45,.5,.42,.5,.4,O],
 [q('y muchas veces'),'g07',2.6,2.8,.53,.27,.53,.27,O],[sac,'g08b',1.5,1.3,.5,.75,.5,.7,{...O,rojo:.35}],[q('se queda sola'),'g07',1.0,1.12,.5,.5,.5,.46,O],[q('con todas las'),'g07',2.4,2.6,.68,.64,.68,.64,O],[q('ya ganó'),'g07',2.5,2.6,.53,.27,.53,.27,O],
 [T('ya ganó',true)+.35,'g08',1,1,.5,.5,.5,.5,{negro:1,brasa:0}],[abr,'g08b',2.3,1.0,.5,.42,.5,.5,{...O,ease:1,rayos:.25,rayoC:[.5,.38],pet:.4}],
 [q('les devuelve'),'g09d',1.0,1.2,.5,.5,.5,.5,{...O,pet:.4}],[q('y en algunas'),'g11',1.5,1.35,.5,.4,.5,.42,{...O,pet:.3}],[q('que se quede el'),'g10d',1.6,1.3,.7,.28,.65,.35,{...O,pet:.4}],
 [q('noventa y'),'g10d',1.0,1.12,.5,.5,.5,.5,{...O,pet:.5}],[q('las débiles'),'g04',1.0,1.15,.5,.5,.5,.45,{...G,frio:.5}],[q('la fuerte fue'),'g07',1.6,2.2,.52,.33,.53,.28,O],[sol,'g10d',2.5,1.0,.24,.3,.5,.5,{...O,pet:.6,ease:1,rayos:.15,rayoC:[.6,.3],final:1}]]);
export const cortes=P.map(p=>p.a);
export const crea=({THREE,W,H})=>creaPieza({THREE,W,H,P,
 fx({t,d,x,S,U,o}){const cort=[0,1,2,3,4,5].map(i=>mat+i*n);golpes(t,S,o,[gue,...cort,q('son copias de'),sac,sol],[gue,mat+2*n,mat+5*n]);
  if(t>=gue&&t<tr){U.lineas.value=.3*pulso(t,S.a,.25);o.sac+=.004;o.sat=1.15}
  {const e={g05:.82,g06:.86,g07:.92,g09:.84,g10:.84,g08:.68,'08b':.8,'09d':.9,'10d':.88,g11:1.02}[S.k.slice(-3)]||1;U.luz.value=e;o.bloom=.1}
  if(S.negro){U.bri.value=0;o.grano=.012}
  if(S.a===abr){o.blanco=.95*pulso(t,abr,.28);U.onda.value=d<1.4?outExpo(d/1.6)*.98:0;U.rayoC.value.set(.5,.38,0)}
  
  if(S.final)apaga(t,D.dur,U,1.6)},
 encima({c,t,S,g}){
  for(const [f,tx,co,h] of [['en piedra','PIEDRA','#d9c9a8','otro en acero'],['en acero','ACERO','#c9d3e0','otro en cristal'],['en cristal','CRISTAL','#bff3ff','y nadie les']])grande(g,t,T(f),tx,1500,280,co,{hasta:q(h)});
  grande(g,t,gue,'GUERRA',1480,340,COL.rojo,{hasta:q('se cierran'),hb:80,halo:'rgba(60,0,0,.95)',borde:30});
  grande(g,t,T('la disfraza'),'DISFRAZ',1480,280,COL.crema,{hasta:q('para que culpen')});
  if(t>=T('copias de')&&t<q('entonces los investigadores')){grande(g,t,T('copias de'),'COPIAS',1190,300,COL.blanco,{});grande(g,t,T('la misma entonces'),'DE LA MISMA',1400,180,COL.oro)}
  grande(g,t,T('mucho más poderosa'),'LA MÁS PODEROSA',1500,150,COL.oro,{hasta:q('el mismo castillo las')});
  grande(g,t,sac,'FUERA',1480,330,COL.blanco,{hasta:q('se queda sola'),hb:70});
  grande(g,t,T('sola con'),'SOLA',1500,330,COL.oro,{hasta:q('con todas las')});grande(g,t,T('ya ganó'),'YA GANÓ',1500,290,COL.blanco,{hasta:T('ya ganó',true)+.35});
  grande(g,t,T('un torneo'),'UN TORNEO',420,230,COL.oro,{hasta:q('noventa y')});
  if(t>=T('noventa y')&&t<q('las débiles')){cifras(c,'98',430,430,400,COL.blanco,{esc:entra(t,T('noventa y')),halo:'rgba(255,190,80,.9)',hb:60});g('%',760,420,240,COL.oro,{borde:22,esc:entra(t,T('noventa y'))});grande(g,t,T('en paz'),'EN PAZ',660,220,COL.blanco)}
  if(t<q('y cada uno trae'))g('EXPERIMENTO REAL CON IA',520,300,74,COL.crema,{borde:18,a:cl((t-.15)/.2)});
  fuente(c,t,T('los tres son'),q('ponen tres'),['Experimento de Anthropic, agosto de 2026','Los castillos son la metáfora; peleaban por un programa'],1600-40);
  fuente(c,t,q('las débiles')+.2,q('la fuerte fue'),['En la mayoría de sus partidas'],1540);
  fuente(c,t,T('noventa y'),q('las débiles'),['Claude Mythos 5 · 120 pruebas por modelo'],1560);
  grande(g,t,fin-.05,'Y SOLTÓ LA ESPADA',430,150,COL.crema,{hasta:D.dur-1.1});
 }});
