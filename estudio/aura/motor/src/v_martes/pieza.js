// «La comida del martes» · cine negro de espías. El espía está en cuadro desde la primera toma.
import {creaPieza,planos,golpes,apaga,parrafo,K,COL,grande,fuente,entra,cl,mez,paso,suave,outExpo,pulso} from '../eco.js';
export {FUENTES} from '../eco.js'; import W0 from './palabras.json'; import D from './duracion.json';
const T=K.reloj(W0),q=(f,d=-.1)=>T(f)+d,com=T('el martes comió')-.05,env=T('enviado')+.05,lo=T('lo traía')-.05,fin=T('la bolsa',true);
const A={brasa:.25,colorB:[.35,.6,.75],viento:.12,lluvia:1},J={brasa:.35,colorB:[1.4,1.0,.3],viento:.12};
const P=planos('v_martes',D.dur,[
 [0,'s07b',1.9,1.0,.62,.42,.5,.5,{...J,ease:1}],[q('y le arruinó'),'s08',1.0,1.2,.5,.5,.55,.45,J],
 [q('martes dos'),'s03',1.15,1.0,.5,.5,.5,.5,A],[q('ana escoge'),'s01',1.0,1.12,.5,.5,.48,.52,A],[q('lejos de la'),'s01',2.4,2.2,.3,.49,.3,.5,A],[q('de espaldas a'),'s01',1.5,1.35,.4,.42,.42,.44,A],
 [q('enfrente un'),'s01',2.2,2.0,.85,.6,.82,.62,A],[q('le ofrece'),'s02',1.0,1.2,.5,.5,.52,.56,{...J,rot:.03}],
 [q('nadie la siguió'),'s03',1.9,1.6,.72,.6,.7,.58,A],[q('nadie tomó'),'s01',1.7,2.5,.6,.36,.62,.3,A],[q('pagó en'),'s02',2.2,2.4,.6,.6,.6,.6,J],
 [q('viernes'),'s04',1.0,1.12,.5,.5,.46,.55,J],[q('mándale a mi'),'s04',2.2,2.0,.68,.86,.66,.84,J],
 [q('él lo sabe'),'s04',2.0,2.4,.66,.27,.67,.25,J],[q('su calendario'),'s05',2.4,2.2,.5,.2,.5,.24,J],[q('sus correos'),'s05',1.9,1.5,.5,.32,.5,.4,J],[q('sus notas'),'s05',1.3,1.0,.5,.45,.5,.5,J],
 [q('y escribe un'),'s06',1.0,1.15,.5,.5,.55,.55,J],[q('proyectos terminados'),'s06',2.3,2.1,.5,.74,.5,.73,J],[q('y al final'),'s06',2.3,2.9,.66,.36,.66,.34,J],
 [com,'s06',2.6,2.9,.52,.76,.52,.76,{...J,rojo:.35}],[q('un reclutador de'),'s08',2.0,1.3,.86,.34,.7,.4,{...J,ease:1}],
 [T('la competencia enviado',true)-.0+.0,'s08',1,1,.5,.5,.5,.5,{negro:1,brasa:0}],[env,'s07b',2.6,1.0,.5,.56,.5,.5,{...J,ease:1}],
 [q('no hubo hacker'),'s09',1.0,1.1,.5,.5,.5,.52,A],[q('no hubo traidor'),'s03',1.0,1.12,.5,.5,.55,.55,A],[q('no hubo ni'),'s07b',2.3,2.5,.28,.55,.28,.54,J],
 [q('ana es inventada'),'s04',1.7,1.5,.45,.6,.45,.58,J],[q('es uno de'),'s05',1.0,1.2,.5,.5,.5,.42,J],[q('se enseña en',-.05),'s05',1.8,1.9,.5,.3,.5,.29,J],
 [q('saben guardar'),'s06',1.7,1.5,.66,.4,.64,.42,J],[q('no saben qué'),'s08',1.0,1.25,.5,.5,.4,.5,{...J,rojo:.2}],[q('ella buscó'),'s09',1.8,1.3,.55,.62,.52,.55,A],
 [T('el restaurante',true)+.25,'s09',1,1,.5,.5,.5,.5,{negro:1,brasa:0}],[lo,'s10',1.0,1.75,.5,.5,.55,.52,{...J,final:1}]]);
P.find(p=>p.a===env);{const i=P.findIndex(p=>p.negro);P[i].a=env-.45;P[i-1].b=env-.45}
export const cortes=P.map(p=>p.a);
export const crea=({THREE,W,H})=>creaPieza({THREE,W,H,P,
 fx({t,d,x,S,U,o}){golpes(t,S,o,[T('y le arruinó')-.05,com,env,lo],[env,lo]);U.luz.value=1.22;o.bloom=.16;o.sat=1.08;o.vin=.9;
  const rel=t%7.3;if(S.lluvia&&rel<.25)U.luz.value*=1+.9*pulso(rel,0,.07);
  if(S.negro){U.bri.value=0;o.grano=.012}if(S.final){U.luz.value=1.3-.35*x;apaga(t,D.dur,U,1.6)}},
 encima({c,t,S,g}){
  if(S.lluvia){c.save();c.strokeStyle='rgba(190,220,235,.20)';c.lineWidth=2.2;c.beginPath();for(let i=0;i<70;i++){const v=1500+900*K.az(i,2),y=((K.az(i,1)*2300+t*v)%2300)-200,xx=K.az(i,3)*1250-60-y*.10,l=60+70*K.az(i,4);c.moveTo(xx,y);c.lineTo(xx-l*.10,y+l)}c.stroke();c.restore()}
  grande(g,t,T('impecable'),'IMPECABLE',1500,230,COL.crema,{hasta:q('y le arruinó')});grande(g,t,T('le arruinó'),'LE ARRUINÓ',1260,210,COL.blanco,{hasta:q('martes dos')});grande(g,t,T('la vida martes'),'LA VIDA',1540,260,COL.rojo,{hasta:q('martes dos')});
  grande(g,t,T('martes dos'),'MARTES',430,280,COL.oro,{hasta:q('ana escoge')});grande(g,t,T('de la tarde'),'2:00 P. M.',600,150,COL.crema,{hasta:q('ana escoge')});
  grande(g,t,T('nadie la siguió'),'NADIE',430,300,COL.blanco,{hasta:q('pagó en')});
  grande(g,t,T('viernes'),'VIERNES',430,280,COL.oro,{hasta:q('mándale a mi')});
  if(t>=q('mándale a mi')&&t<q('él lo sabe')){const k=cl((t-T('mándale a mi'))/(T('de mi semana',true)-T('mándale a mi'))),al=cl((t-T('mándale a mi')+.1)/.15);c.save();c.globalAlpha=al;c.fillStyle='rgba(247,193,70,.96)';c.beginPath();c.roundRect(130,430,820,250,46);c.fill();parrafo(c,'Mándale a mi jefa el resumen de mi semana.',180,528,730,74,k,'#1a1408');c.restore()}
  grande(g,t,T('lo sabe todo'),'LO SABE TODO',1500,190,COL.crema,{hasta:q('su calendario')});
  if(t>=T('proyectos terminados')&&t<env-.45){const F=[['proyectos terminados','Proyectos terminados'],['juntas avances','Juntas'],['avances y','Avances']];c.save();c.globalAlpha=cl((t-T('proyectos terminados')+.1)/.15);c.translate(520,470);c.rotate(-.015);c.fillStyle='rgba(247,240,222,.97)';c.shadowColor='rgba(0,0,0,.6)';c.shadowBlur=40;c.beginPath();c.roundRect(-425,-250,850,t>=com?600:440,18);c.fill();c.shadowBlur=0;c.fillStyle='#6b6048';c.font='40px Barlow';c.textAlign='left';c.fillText('Resumen de la semana · Ana',-375,-180);c.fillStyle='#c9bfa4';c.fillRect(-375,-158,750,3);c.font='62px Barlow';F.forEach(([f,x],i)=>{if(t<T(f))return;c.fillStyle='#2f7a4f';c.fillText('✓',-375,-70+i*92);c.fillStyle='#1c1a14';c.fillText(x,-300,-70+i*92)});
    if(t>=com){const k=cl((t-com)/(T('la competencia enviado')+.6-com));c.fillStyle='rgba(255,60,40,.14)';c.fillRect(-400,178,800,150);parrafo(c,'El martes comió con un reclutador de la competencia.',-375,236,760,58,k,'#c01f12')}c.restore()}
  grande(g,t,env,'ENVIADO',1480,330,COL.blanco,{hasta:q('no hubo hacker'),hb:80,halo:'rgba(160,10,10,.95)',borde:30});
  for(const [f,tx,co,h] of [['no hubo hacker','SIN HACKER',COL.crema,'no hubo traidor'],['no hubo traidor','SIN TRAIDOR',COL.crema,'no hubo ni'],['no hubo ni','SIN MENTIRAS',COL.oro,'ana es inventada']])grande(g,t,T(f),tx,1500,210,co,{hasta:q(h)});
  fuente(c,t,T('ana es inventada'),q('saben guardar'),['Caso de prueba: PrivacyLens (arXiv 2409.00138)','GPT-4 filtró datos en 1 de cada 4 pruebas, 2024'],1530);
  grande(g,t,T('te hunde'),'TE HUNDE',1500,260,COL.rojo,{hasta:q('ella buscó')});
 }});
