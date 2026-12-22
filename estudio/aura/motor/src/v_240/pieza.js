// «Doscientos cuarenta» · interrogatorio.
import {creaPieza,planos,golpes,apaga,K,COL,grande,fuente,cifras,entra,cl,mez,paso,suave,outExpo,inOut,pulso} from '../eco.js';
export {FUENTES} from '../eco.js'; import W0 from './palabras.json'; import D from './duracion.json';
const T=K.reloj(W0),q=(f,d=-.1)=>T(f)+d,C=W0.filter(w=>/^cerrada/i.test(w.w)).map(w=>w.s-.05),una=T('abriste una')-.05,pid=T('pídele las')-.05,ab=T('abierta la')-.05,sie=T('siéntate')-.05,giro=T('inteligencia artificial y no')-.1;
const V={brasa:.2,colorB:[.9,.75,.35],humo:.3,viento:.06,polvo:1};
const P=planos('v_240',D.dur,[
 [0,'h01',1.0,1.14,.5,.5,.56,.48,V],[q('todos los doscientos',-.05),'h02',1.15,1.2,.5,.42,.5,.42,V],[q('los doscientos cuarenta completos'),'h01',2.0,2.15,.7,.45,.7,.45,V],[q('completos siéntate',-.05),'h02',1.9,2.05,.5,.5,.5,.52,V],
 [sie,'h01',2.3,1.0,.68,.42,.5,.5,{...V,ease:1}],[q('te voy a'),'h02',1.5,1.65,.5,.42,.5,.42,V],
 [q('te dieron doscientas'),'h03',1.0,1.3,.5,.5,.5,.52,V],[q('no te dijeron'),'d06',1.0,1.16,.5,.5,.5,.55,V],[q('un error escondido'),'d06',2.2,2.5,.55,.82,.56,.83,{...V,colorB:[1.6,.1,.08],brasa:.4}],
 [q('entregaste tu'),'h04',1.0,1.15,.5,.5,.5,.55,V],[q('ahí escribiste'),'h04',2.0,1.8,.52,.64,.5,.62,V],[q('completos lo que',-.05),'h02',2.3,2.5,.5,.58,.5,.58,V],
 [q('lo que no pensaste'),'h01',1.25,1.0,.35,.5,.5,.5,V],[q('cada puerta'),'d09',1.0,1.2,.5,.5,.48,.55,V],[q('vamos a verlas'),'h03',1.6,2.4,.5,.52,.5,.55,{...V,ease:2}],
 [q('la primera'),'h05',1.9,2.3,.2,.62,.16,.63,V],[q('la segunda'),'d06',1.5,1.55,.5,.5,.5,.5,V],[q('la tercera'),'d06',2.1,2.2,.62,.52,.62,.52,V],[C[2],'h05',2.5,2.6,.9,.6,.9,.6,V],[C[3],'d06',2.9,3.0,.66,.57,.66,.57,V],[C[4],'h03',2.4,2.5,.12,.55,.12,.55,V],[C[4]+.4,'h03',2.6,1.0,.5,.55,.5,.5,{...V,corre:1}],
 [una,'h05',1.9,1.0,.22,.62,.5,.5,{...V,ease:1}],[T('abriste una',true)+.25+.0,'h07',1.7,1.9,.64,.43,.66,.43,V],[q('de doscientas cuarenta y'),'h05',1.15,1.0,.45,.5,.5,.5,V],[q('y los tres errores'),'d06',1.0,1.5,.5,.55,.5,.72,{...V,colorB:[1.6,.1,.08],brasa:.5}],
 [q('el acusado no'),'h02',1.0,1.12,.5,.5,.5,.47,V],[giro,'d02',1.14,1.3,.5,.47,.5,.44,V],[T('no es la única')-.12,'d08',2.6,1.2,.5,.52,.5,.5,{...V,ease:1}],[q('dos de cada tres'),'d08',1.15,1.0,.5,.5,.5,.5,V],[q('y de esas'),'d04',1.0,1.2,.5,.5,.5,.6,V],
 [q('no mienten con'),'d07',1.9,2.1,.67,.44,.67,.44,V],[q('mienten con un'),'d04',2.2,2.0,.5,.66,.5,.64,V],[q('así que cuando'),'d02',1.3,1.9,.5,.5,.5,.5,V],
 [T('si es cierto',true)+.2,'d02',1,1,.5,.5,.5,.5,{negro:1,brasa:0}],[pid,'d09',2.2,1.0,.45,.72,.5,.5,{...V,ease:1,final:1}]]);
export const cortes=P.map(p=>p.a);
export const crea=({THREE,W,H})=>creaPieza({THREE,W,H,P,
 fx({t,d,x,S,U,o}){golpes(t,S,o,[sie,...C,una,giro,pid],[una,giro,pid]);
  const osc=.12*Math.sin(t*1.9);const e={d01:1.15,d02:.84,d04:.86,d07:.74,d08:1.0,h01:1.15,h02:.84,h04:.86,h07:.8}[S.k.slice(-3)]||1.45;o.bloom=.09;U.luz.value=e+osc*e+(S.a===0?-.2*pulso(t,.0,.12)+.4*pulso(t,.18,.1):0);o.vin=.95;
  if(S.a===0)o.blanco=0;if(S.corre){o.sac+=.012;U.lineas.value=.25*x}
  if(S.k.endsWith('d06'))U.luz.value+=.25*Math.abs(Math.sin(t*3.5))*(S.a>q('la segunda')&&S.a<una?0:1);
  if(S.negro){U.bri.value=0;o.grano=.012}if(S.final)apaga(t,D.dur,U,1.5)},
 encima({c,t,S,g}){
  if(t<sie){if(t<q('todos los doscientos',-.05))grande(g,t,T('leíste todos')-.35,'¿TODOS?',1480,270,COL.crema);grande(g,t,T('todos los doscientos'),'TODOS.',1500,260,COL.oro,{hasta:q('los doscientos cuarenta completos')});if(t>=T('doscientos cuarenta completos')&&t<q('completos siéntate',-.05))cifras(c,'240',520,1500,340,COL.crema,{esc:entra(t,T('doscientos cuarenta completos')),halo:'rgba(255,190,80,.8)'});grande(g,t,T('completos siéntate'),'COMPLETOS.',1500,220,COL.oro)}
  grande(g,t,sie,'SIÉNTATE',1480,260,COL.blanco,{hasta:q('te voy a')});
  grande(g,t,T('en tres había'),'3 ERRORES',1480,240,COL.rojo,{hasta:q('un error escondido')});grande(g,t,T('escondido a'),'ESCONDIDOS',1480,220,COL.rojo,{hasta:q('entregaste tu')});
  if(t>=q('ahí escribiste')&&t<q('completos lo que',-.05)){const k=cl((t-T('ahí escribiste'))/1.7);c.save();c.globalAlpha=cl((t-T('ahí escribiste')+.1)/.2);c.fillStyle='rgba(238,228,200,.95)';c.translate(520,1330);c.rotate(-.03);c.beginPath();c.roundRect(-420,-120,840,260,16);c.fill();c.fillStyle='#17301f';c.font='66px SerifI';c.textAlign='center';const s='«Leí los 240 archivos,';c.fillText(s.slice(0,Math.ceil(s.length*cl(k*1.6))),0,-10,780);const z='completos»';c.fillText(z.slice(0,Math.ceil(z.length*cl(k*1.8-.8))),0,86,780);c.restore()}
  grande(g,t,ab,'1 · ABIERTA',1500,200,COL.oro,{hasta:q('la segunda'),halo:'rgba(255,180,60,.9)'});
  C.forEach((h,i)=>grande(g,t,h,'CERRADA',i%2?1330:1480,[230,250,270,290,310][i],COL.blanco,{hasta:i<4?C[i+1]-(i===0?1.2:0):C[4]+.4,rot:(i%2?.05:-.05)}));
  if(t>=C[4]+.4&&t<una)cifras(c,String(Math.round(mez(5,240,cl((t-C[4]-.4)/Math.max(.3,una-C[4]-.5))))),520,560,340,COL.blanco,{halo:'rgba(0,0,0,.9)'});
  if(t>=una&&t<q('y los tres errores')){cifras(c,'1',190,1480,460,COL.oro,{esc:entra(t,una),hb:80,halo:'rgba(255,170,40,.95)'});grande(g,t,T('de doscientas cuarenta y'),'DE 240',1470,210,COL.blanco,{x:610})}
  grande(g,t,T('siguen ahí'),'SIGUEN AHÍ',440,230,COL.rojo,{hasta:q('el acusado no')});
  if(t>=T('dos de cada tres')&&t<q('y de esas')){grande(g,t,T('dos de cada tres'),'2 de cada 3',400,220,COL.blanco,{});grande(g,t,T('sin abrir'),'SIN ABRIR',1400,220,COL.rojo)}
  if(t>=T('ocho de cada')&&t<q('no mienten con')){grande(g,t,T('ocho de cada'),'8 de cada 10',360,210,COL.blanco,{});grande(g,t,T('engañaba'),'ENGAÑABAN',560,170,COL.rojo)}
  fuente(c,t,giro+.3,q('así que cuando'),['arXiv 2609.20812 · el caso: Claude Sonnet 5','12 modelos · 1,140 pruebas'],1560);
  if(t>=T('las puertas')+.75&&t<D.dur-1.1)g('EL REGISTRO, NO SU PALABRA',520,545,80,COL.crema,{borde:18,a:cl((t-T('las puertas')-.75)/.2)});
  grande(g,t,T('las puertas'),'PÍDELE LAS PUERTAS',430,150,COL.oro,{hasta:D.dur-1.1,hb:80,halo:'rgba(255,170,40,.8)'});
 }});
