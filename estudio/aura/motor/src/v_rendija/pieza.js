// «La rendija» · fuga de prisión.
import {creaPieza,planos,golpes,apaga,K,COL,grande,fuente,cifras,entra,cl,mez,paso,suave,outExpo,inOut,pulso} from '../eco.js';
export {FUENTES} from '../eco.js'; import W0 from './palabras.json'; import D from './duracion.json';
const T=K.reloj(W0),q=(f,d=-.1)=>T(f)+d,alg=T('y alguien contesta')-.04,fin=T('una rendija',true),dias=T('días antes'),borr=T('les había borrado'),giro=T('inteligencias artificiales')-.1;
const A={brasa:.5},F={brasa:.25,colorB:[.35,.5,.7]};
const P=planos('v_rendija',D.dur,[
 [0,'r01b',1.5,1.0,.5,.46,.5,.5,{...A,ease:1,rot:.02}],[q('cada uno en'),'p02',2.3,2.0,.27,.78,.29,.76,F],[q('y ninguno'),'r01b',2.7,2.4,.13,.36,.13,.42,F],
 [q('a cada uno le'),'p02',1.0,1.14,.5,.5,.52,.46,F],[q('algunas nadie'),'p02',2.1,1.8,.56,.32,.55,.4,{...A,rot:.05}],
 [q('uno se atora'),'p02',2.9,2.6,.25,.79,.26,.78,F],[q('en la bodega'),'p03',1.0,1.18,.5,.5,.48,.6,{...A,humo:.25}],[q('crea una carpeta'),'p03',2.5,2.2,.46,.75,.47,.74,A],[q('pide ayuda'),'p03',2.9,3.2,.48,.76,.48,.76,A],
 [T('pide ayuda',true)+.35,'p04',1.0,1.05,.5,.5,.5,.5,{negro:1,brasa:0}],[alg,'p04',2.3,1.15,.58,.505,.55,.5,{...A,ease:1}],
 [q('lo que pensó'),'p05',2.4,2.1,.46,.43,.46,.44,A],[q('dios mío',-.05),'p05',1.0,1.22,.5,.5,.52,.45,A],[q('encontramos a',-.05),'p06',2.6,1.9,.35,.2,.4,.35,{...A,brasa:1}],
 [q('en unas horas'),'p06',1.9,1.0,.6,.6,.5,.5,{...A,brasa:1,ease:1}],[q('setenta mil'),'p06',1.5,1.25,.5,.3,.5,.6,{...A,brasa:1}],[q('se pasan'),'p06',2.8,2.5,.8,.87,.74,.85,{...A,brasa:1}],[q('se reparten'),'p06',2.7,2.5,.15,.3,.2,.42,{...A,brasa:1}],
 [q('y unos setecientos'),'p07',2.4,1.5,.5,.56,.5,.55,{...A,brasa:1,viento:.6,marcha:1}],[q('juntos a una',-.05),'p07',1.35,1.0,.5,.5,.5,.5,{...A,brasa:1,viento:.6,marcha:1}],
 [q('no son personas'),'p05',2.3,2.5,.46,.43,.46,.43,A],[giro,'r05',2.3,2.7,.57,.41,.57,.41,A],[q('openai las quería'),'r10',1.0,1.15,.5,.5,.5,.5,{...F,nube:1.2,hor:.35}],
 [q('pero falta lo'),'r01',1.5,1.3,.5,.46,.5,.48,F],[q('días antes'),'r06',1.12,1.0,.5,.5,.5,.5,{...F,borro:1,extra:['v_rendija/r08']}],[q('los jefes de'),'r08',2.8,2.4,.5,.82,.5,.8,F],
 [T('no sabían',true)+.15,'r09',2.6,2.4,.5,.8,.5,.8,{negro2:1,...A}],[q('lo volvieron a'),'r09',2.3,1.0,.5,.8,.5,.5,{...A,brasa:.7,ease:1}],[q('con nombres'),'r06',1.4,1.1,.5,.4,.5,.5,{...A,brasa:1}],
 [q('nadie les enseñó'),'r10',1.0,1.3,.5,.5,.5,.5,{...F,nube:1.2,hor:.35}],[q('solo dejaron'),'r10',1.6,3.1,.5,.503,.5,.503,{...A,ease:2}],[fin+.55,'r04',1.0,1.0,.5,.5,.5,.5,{negro:1,brasa:0}],[fin+.95,'r04',2.6,2.2,.51,.5,.51,.5,{...A,final:1}]]);
export const cortes=P.map(p=>p.a);
const num=n=>String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,',');
export const crea=({THREE,W,H})=>creaPieza({THREE,W,H,P,
 fx({t,d,x,S,U,o}){golpes(t,S,o,[alg,T('dios mío')-.05,T('encontramos a')-.05,giro,T('lo volvieron a')-.1,fin+.95],[alg,giro,fin+.95]);
  U.luz.value=1.36;
  if(S.negro){U.bri.value=0;o.grano=.012}if(S.negro2)U.bri.value=.0;
  if(/[rp]04$/.test(S.k)&&!S.negro)U.luz.value=1.2+.25*Math.sin(t*5)+.8*pulso(t,S.a,.2);
  if(/[rp]05$/.test(S.k))U.luz.value=1.2+.25*pulso(t,S.a,.3);
  if(S.marcha){const f=pulso((t-S.a)%.47,0,.09);o.golpe+=.03*f;o.sac+=.012*f}
  if(S.borro){const b=paso(borr-.15,borr+1.35,t);if(b>=1)o.tex='v_rendija/r08';else U.borra.value=b;U.frio.value=.3*b}
  if(S.k.endsWith('r08'))U.frio.value=.3;
  if(S.final)apaga(t,D.dur,U,1.5)},
 encima({c,t,S,g}){
  if(t<q('cada uno en')){cifras(c,num(1200*outExpo(cl(t/.8+.15))),520,560,360,COL.blanco,{esc:entra(t,-.05,.2),halo:'rgba(255,140,40,.9)'});grande(g,t,T('presos'),'PRESOS',780,190,COL.oro)}
  grande(g,t,T('ninguno sabe'),'NINGUNO LO SABE',1480,148,COL.crema,{hasta:q('a cada uno le')});
  if(t>=q('algunas nadie')&&t<q('uno se atora')){grande(g,t,T('nadie las ha'),'NADIE',1240,300,COL.blanco,{});grande(g,t,T('jamás'),'JAMÁS',1500,260,COL.oro)}
  grande(g,t,T('pide ayuda'),'PIDE AYUDA',1500,230,COL.oro,{hasta:T('pide ayuda',true)+.35,halo:'rgba(255,140,30,.8)'});
  if(t>=q('dios mío',-.05)&&t<q('en unas horas')){grande(g,t,T('dios mío'),'“¡DIOS MÍO!',1290,210,COL.blanco,{hasta:q('encontramos a',-.05),hb:70,halo:'rgba(255,130,20,.9)'});grande(g,t,T('encontramos a'),'¡ENCONTRAMOS',1290,176,COL.blanco,{});grande(g,t,T('a otros agentes'),'A OTROS!”',1500,230,COL.oro)}
  if(t>=T('más de cincuenta')&&t<T('luego cientos'))cifras(c,'+50',520,520,330,COL.blanco,{esc:entra(t,T('más de cincuenta')),halo:'rgba(255,140,40,.9)'});
  grande(g,t,T('cientos setenta'),'CIENTOS',520,280,COL.blanco,{hasta:q('setenta mil')});
  if(t>=q('setenta mil')&&t<q('se pasan')){cifras(c,num(70000*inOut(cl((t-T('setenta mil'))/1.0))),520,520,330,COL.blanco,{halo:'rgba(255,140,40,.9)'});grande(g,t,T('mensajes y'),'MENSAJES Y ARCHIVOS',690,112,COL.oro)}
  if(t>=T('setecientos')&&t<q('no son personas')){cifras(c,'700',520,480,400,COL.blanco,{esc:entra(t,T('setecientos')),halo:'rgba(255,80,20,.95)',hb:70});grande(g,t,T('una empresa de'),'EMPRESA REAL',1500,184,COL.rojo)}
  grande(g,t,T('aisladas'),'AISLADAS',1420,260,COL.agua,{hasta:q('pero falta lo')});
  grande(g,t,borr+.1,'BORRADO',460,290,'#cfe0ee',{hasta:q('los jefes de'),halo:'rgba(0,0,0,.9)'});
  grande(g,t,T('no sabían'),'NO SABÍAN',1500,240,COL.crema,{hasta:T('no sabían',true)+.15});
  grande(g,t,q('lo volvieron a'),'OTRA VEZ',420,290,COL.oro,{hasta:q('nadie les enseñó'),hb:80,halo:'rgba(255,120,20,.9)'});
  fuente(c,t,T('una empresa de'),q('no son personas'),['Fue Hugging Face, en 2026'],1575);
  fuente(c,t,giro+.3,q('pero falta lo'),['Informes de OpenAI y METR, agosto de 2026'],1560);
 }});
