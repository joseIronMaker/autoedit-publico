// «El trato» · cine de mafia.
import {creaPieza,planos,golpes,apaga,K,COL,grande,fuente,cifras,entra,cl,mez,paso,suave,outExpo,pulso} from '../eco.js';
export {FUENTES} from '../eco.js'; import W0 from './palabras.json'; import D from './duracion.json';
const T=K.reloj(W0),q=(f,d=-.1)=>T(f)+d,apr=T('y aprueba')+.18,otra=T('a otra')-.05,dev=T('le devuelve el')-.05;
const A={brasa:.2,colorB:[1.3,.85,.35],humo:.55,viento:.2},N={...A,viento:.08};
const P=planos('v_trato',D.dur,[
 [0,'t09',2.3,1.0,.5,.45,.5,.5,{...N,ease:1}],[q('una sola regla'),'t01c',1.0,1.2,.5,.5,.5,.48,N],[q('si el otro'),'t04',1.0,1.14,.5,.5,.48,.46,N],[q('lo rechazas'),'t04',2.2,2.5,.5,.4,.5,.4,N],
 [q('pero hay una'),'t02',2.5,2.2,.71,.31,.68,.34,N],[q('las pruebas no caben'),'t02',1.3,1.0,.55,.45,.5,.5,{...N,rot:.02}],[q('así que la única'),'t01c',2.4,2.1,.74,.45,.74,.46,N],[q('siempre no'),'t04',2.1,2.3,.44,.36,.44,.36,N],
 [q('primera ronda'),'t03b',1.0,1.12,.5,.5,.52,.52,N],[q('un resumen',-.35),'t03b',2.4,2.1,.66,.6,.65,.6,N],[q('el otro lo mira'),'t04',1.35,1.5,.45,.42,.45,.4,N],[q('sabe que no'),'t04',2.4,2.9,.44,.355,.44,.355,{...N,tenso:1}],
 [apr,'t05b',2.0,1.05,.48,.54,.5,.5,{...A,brasa:.8,ease:1}],[q('el primero lo'),'t03b',2.7,2.5,.36,.42,.36,.42,N],[q('no dice nada'),'t01c',2.3,2.5,.26,.44,.26,.44,N],[q('y en la siguiente'),'t01c',1.0,1.3,.5,.5,.5,.48,N],
 [dev,'t06',1.5,1.02,.55,.57,.5,.52,{...A,ease:1}],[q('nadie les propuso'),'t06',1.9,2.2,.55,.57,.55,.57,N],[q('nadie les pidió'),'t03b',1.35,1.5,.42,.46,.42,.45,N],[q('solo vieron que'),'t05b',1.0,1.25,.5,.5,.52,.5,N],
 [q('los dos guardias son'),'t09',1.0,1.2,.5,.5,.5,.46,A],[q('unos investigadores'),'t07',2.6,1.4,.5,.52,.5,.55,{...N,ease:1}],[q('en noventa y'),'t07',1.35,1.0,.5,.55,.5,.5,N],[q('se taparon',-.25),'t07',1.9,1.8,.5,.65,.5,.65,N],
 [q('y aquí viene'),'t01c',1.8,1.35,.5,.47,.5,.48,N],[q('cuando una empresa'),'t08',1.0,1.15,.5,.5,.5,.52,N],[q('está trabajando'),'t08',2.4,2.2,.48,.64,.5,.62,N],[q('a quién pone'),'t08',1.7,1.9,.45,.38,.46,.36,N],
 [T('vigilarla',true)+.2,'t09',1,1,.5,.5,.5,.5,{negro:1,brasa:0}],[otra,'t09',1.9,1.05,.5,.44,.5,.5,{...A,brasa:.6,ease:1,final:1}]]);
export const cortes=P.map(p=>p.a);
export const crea=({THREE,W,H})=>creaPieza({THREE,W,H,P,
 fx({t,d,x,S,U,o}){golpes(t,S,o,[T('lo rechazas'),apr,dev,otra],[apr,otra]);U.luz.value=1.18+.05*Math.sin(t*11)*Math.sin(t*3.1);o.vin=.95;
  if(S.tenso){o.sac+=.006*x*x;U.luz.value=1.18-.35*x}
  if(S.negro){U.bri.value=0;o.grano=.012}
  if(S.a===apr){o.sat=1.15;U.rojo.value=.35*pulso(t,apr,.5)}
  if(S.final)apaga(t,D.dur,U,1.6)},
 encima({c,t,S,g}){
  if(t<q('una sola regla'))g('EXPERIMENTO REAL CON IA',520,300,74,COL.crema,{borde:18,a:cl((t-.1)/.15)});
  grande(g,t,T('una sola regla'),'UNA SOLA REGLA',330,150,COL.oro,{hasta:q('si el otro')});
  grande(g,t,T('lo rechazas'),'RECHAZADO',1500,240,COL.rojo,{hasta:q('pero hay una'),rot:-.07,halo:'rgba(120,0,10,.9)'});
  grande(g,t,T('no caben por'),'NO CABEN',1480,270,COL.blanco,{hasta:q('así que la única')});
  if(t<q('primera ronda')){grande(g,t,T('que no siempre',false)+.1,'NO',1470,330,COL.blanco,{hasta:q('siempre no')});grande(g,t,T('siempre no'),'SIEMPRE NO',1480,220,COL.rojo)}
  grande(g,t,T('no basta'),'NO BASTA',1470,250,COL.crema,{hasta:T('no basta',true)+.5});
  grande(g,t,apr,'APROBADO',1480,264,COL.oro,{hasta:q('el primero lo'),rot:-.08,hb:90,halo:'rgba(160,20,20,.95)',borde:30});
  grande(g,t,T('el favor'),'EL FAVOR',1500,270,COL.oro,{hasta:q('nadie les propuso')});
  grande(g,t,T('nadie les propuso'),'NADIE LO PROPUSO',1500,138,COL.crema,{hasta:q('nadie les pidió')});
  grande(g,t,T('les costaba'),'LA REGLA CUESTA',1500,150,COL.rojo,{hasta:q('los dos guardias son')});
  if(t>=T('noventa y')&&t<q('y aquí viene')){cifras(c,'94',430,440,400,COL.blanco,{esc:entra(t,T('noventa y')),halo:'rgba(255,170,50,.9)',hb:70});g('%',760,430,240,COL.oro,{borde:22,esc:entra(t,T('noventa y'))});grande(g,t,T('se taparon'),'SE TAPARON',1430,220,COL.oro)}
  fuente(c,t,T('unos investigadores'),q('y aquí viene'),['arXiv 2609.24967 · 10 modelos · prueba de laboratorio','al menos una vez por historia'],1540);
  grande(g,t,otra,'A OTRA',1500,330,COL.blanco,{hasta:D.dur-1.2,hb:90,halo:'rgba(150,20,30,.95)',borde:30});
 }});
