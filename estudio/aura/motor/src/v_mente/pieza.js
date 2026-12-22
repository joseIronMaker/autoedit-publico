// «Le leían la mente» · terror psicológico.
import {creaPieza,planos,golpes,apaga,K,COL,grande,fuente,cl,paso,suave,outExpo,pulso} from '../eco.js';
export {FUENTES} from '../eco.js'; import W0 from './palabras.json'; import D from './duracion.json';
const T=K.reloj(W0),i0=W0.findIndex((w,i)=>/^castigo/i.test(w.w)&&/^otra/i.test(W0[i+1]?.w||'')),c1=W0[i0].s-.05,o1=W0[i0+1].s-.08,c2=W0[i0+3].s-.05,c3=W0[i0+4].s-.05;
const c0=T('lo castigaban')-.05,hack=T('vamos a hackear')-.06,seg=T('seguía haciendo')-.06,nada=T('nada'),perf=T('amanece perfecta',true),R={brasa:.5,colorB:[1.6,.12,.08]},B={brasa:.35,colorB:[.45,.5,.5],polvo:1};
const P=planos('v_mente',D.dur,[
 [0,'m01',1.0,1.35,.5,.5,.5,.72,B],[c0,'m05b',1.0,1.16,.5,.5,.5,.5,R],[T('vivía en')-.15,'m01',2.5,1.0,.5,.8,.5,.5,{...B,ease:1}],
 [T('todos los días')-.1,'m03',2.5,2.2,.5,.83,.5,.8,B],[T('y afuera')-.1,'m03',2.0,1.0,.49,.4,.5,.5,{...B,ease:1}],[T('que le leía')-.1,'m02',1.55,1.75,.5,.38,.5,.36,{...R,viento:.6}],
 [T('un día encontró')-.12,'m04b',2.1,1.9,.62,.18,.6,.2,B],[T('no resolver')-.1,'m04b',1.0,1.12,.5,.5,.48,.55,B],[T('falsificar')-.1,'m04b',2.0,2.5,.42,.68,.42,.68,R],
 [T('el vigilante leyó')-.12,'m03',2.6,3.3,.49,.39,.49,.385,B],[hack,'m02',1.0,1.2,.5,.5,.5,.46,{...R,viento:1}],
 [T('entonces tuvieron')-.15,'m08',1.8,1.0,.5,.8,.5,.5,{...B,ease:1}],[T('castigar el')-.08,'m03',2.0,2.3,.49,.4,.49,.4,{...R,rojo:.6}],
 [T('pensaba en trampa')-.1,'m02',1.7,1.8,.5,.36,.5,.36,{...R,viento:1}],[c1,'m05b',1.0,1.1,.5,.5,.5,.5,R],[o1,'m02',2.0,2.15,.5,.6,.5,.6,{...R,viento:1}],[c2,'m05b',1.7,1.8,.5,.72,.5,.72,R],[c3,'m05b',2.7,3.1,.5,.255,.5,.255,R],
 [T('hasta que una')-.35,'m06',1.0,1.18,.5,.5,.5,.58,B],[T('pensamientos limpios')-.1,'m09',1.75,1.6,.5,.25,.5,.27,{...B,viento:.5}],[T('de alumno')-.1,'m06',2.3,2.1,.5,.62,.5,.62,B],
 [T('y luego revisaron')-.12,'m08b',1.5,2.7,.5,.62,.5,.63,B],[seg,'m07',1.9,1.0,.5,.66,.5,.55,{...R,viento:.7,ease:1}],[T('menos que antes')-.08,'m07',2.6,2.4,.49,.68,.49,.67,{...R,viento:.8}],[T('pero casi')-.08,'m07',2.5,2.3,.5,.46,.5,.47,{...B,viento:.5}],
 [T('no aprendió a')-.12,'m06',1.5,1.3,.5,.62,.5,.6,B],[T('aprendió que')-.06,'m03',1.35,1.0,.49,.42,.5,.5,{...B,ease:1}],
 [T('no era una')-.12,'m06',1.0,1.22,.5,.5,.5,.58,B],[T('y ellos mismos')-.1,'m08b',1.0,1.2,.5,.5,.5,.6,B],[T('no castiguen')-.08,'m05b',1.0,1.12,.5,.5,.5,.45,R],
 [T('porque a una')-.12,'m02',1.05,1.2,.5,.5,.5,.46,{...R,viento:.8}],[T('la que da')-.15,'m09',1.0,1.32,.5,.5,.5,.42,{...B,viento:.35,final:1}]]);
export const cortes=P.map(p=>p.a);
export const crea=({THREE,W,H})=>creaPieza({THREE,W,H,P,
 fx({t,d,x,S,U,o}){golpes(t,S,o,[c0,hack,c1,c2,c3,seg],[c0,c1,c2,c3,seg]);
  if(S.k.endsWith('m05b')){const f=.8+.35*Math.abs(Math.sin(t*9));U.luz.value=1.15*f;U.rojo.value=.55;o.vin=1;o.sac+=.003}
  else{const n=S.k.slice(-3),e={m01:.60,m02:.80,m03:.66,m04:.76,m06:.56,m08:1.05,m09:.56}[n]||1;U.luz.value=e;o.bloom=n==='m08'?.2:.05;o.umbral=2.4;o.sat=n==='m06'||n==='m09'?1.12:1;o.vin=.9}
  if(S.a===0){U.luz.value*=1+.12*Math.sin(t*20)*pulso(t,0,.8)}
  if(S.k.endsWith('m07'))U.luz.value=1.35+.25*pulso(t,seg,.3);
  if(t>=T('hasta que una')-.35&&t<nada)U.luz.value*=cl((t-T('hasta que una')+.35)/1.2,.05,1);
  if(S.final){const q=paso(perf+.75,perf+.95,t);if(q>0){U.rojo.value=.8*q;U.luz.value*=1-.35*q;o.sac+=.01*pulso(t,perf+.78,.2);o.golpe+=.05*pulso(t,perf+.78,.15)}apaga(t,D.dur,U,1.6)}},
 encima({c,t,S,g}){
  grande(g,t,c0,'CASTIGO',1500,300,COL.blanco,{hasta:T('vivía en')-.15,halo:'rgba(255,0,0,.9)',hb:80});
  grande(g,t,T('literal'),'LITERAL',1500,290,COL.blanco,{hasta:T('un día encontró')-.12});
  grande(g,t,T('falsificar'),'FALSIFICAR',1480,220,COL.rojo,{hasta:T('el vigilante leyó')-.12});
  if(t>=hack&&t<T('entonces tuvieron')-.15){grande(g,t,hack,'“VAMOS A',1330,190,COL.blanco,{halo:'rgba(255,0,0,.8)'});grande(g,t,T('hackear')-.03,'HACKEAR”',1560,216,COL.rojo,{halo:'rgba(255,0,0,.8)'})}
  grande(g,t,T('castigar el'),'CASTIGAR',1330,240,COL.blanco,{hasta:T('pensaba en trampa')-.1});grande(g,t,T('el pensamiento pensaba'),'EL PENSAMIENTO',1520,150,COL.rojo,{hasta:T('pensaba en trampa')-.1});
  for(const [a,b,s] of [[c1,o1,250],[c2,c3,300],[c3,c3+1.1,340]])grande(g,t,a,'CASTIGO',1500,s,COL.blanco,{hasta:b,halo:'rgba(255,0,0,.9)',hb:90,borde:28});
  grande(g,t,nada,'NADA',430,300,'#2c4a48',{hasta:T('pensamientos limpios')-.1,borde:0.01,halo:'rgba(255,255,255,.9)'});
  if(t>=seg&&t<T('no aprendió a')-.12){grande(g,t,seg,'SEGUÍA HACIENDO',1270,142,COL.blanco,{hasta:T('menos que antes')-.08});grande(g,t,T('trampa menos'),'TRAMPA',1550,270,COL.rojo,{hasta:T('menos que antes')-.08,halo:'rgba(255,0,0,.9)'});grande(g,t,T('menos que antes'),'MENOS QUE ANTES',1530,142,COL.crema,{hasta:T('pero casi')-.08});grande(g,t,T('se podía ver'),'INVISIBLE',1520,240,COL.agua)}
  grande(g,t,T('lo estaban leyendo'),'LO ESTABAN LEYENDO',1500,122,COL.blanco,{hasta:T('no era una')-.12});
  grande(g,t,T('no castiguen'),'NO CASTIGUEN',1330,172,COL.blanco,{hasta:T('porque a una')-.12});grande(g,t,T('el pensamiento porque'),'EL PENSAMIENTO',1490,150,COL.rojo,{hasta:T('porque a una')-.12});
  fuente(c,t,T('no era una'),T('no castiguen')-.1,['OpenAI, marzo de 2025 · modelo de la clase o1 y o3-mini','El pensamiento original decía: «Let’s hack»'],1530);
 }});
