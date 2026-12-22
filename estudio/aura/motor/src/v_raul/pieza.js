// «Cinco cuarenta» · drama con reloj.
import {creaPieza,planos,golpes,apaga,parrafo,K,COL,grande,fuente,cifras,entra,cl,mez,paso,suave,outExpo,outBack,pulso} from '../eco.js';
export {FUENTES} from '../eco.js'; import W0 from './palabras.json'; import D from './duracion.json';
const T=K.reloj(W0),q=(f,d=-.1)=>T(f)+d,hab=T('habla el')-.05,abr=T('y se abre')-.05,apa=T('se apagan')-.05,cor=T('y corre')-.05,fin=T('poniendo atención',true),son=T('la puerta raúl',true)-.0;
const A={polvo:1,viento:.12},O={brasa:.6,colorB:[1.6,1.0,.35],viento:.4};
const abre2=T('y se abre')+2.05;
const P=planos('v_raul',D.dur,[
 [0,'f01',1.0,1.16,.5,.5,.5,.55,A],[q('a su hija',-.1),'f04',1.35,1.5,.42,.42,.42,.4,A],[q('y todavía no'),'f01',2.5,2.3,.5,.55,.5,.55,A],
 [q('cinco cuarenta'),'f01',1.5,1.0,.3,.25,.5,.5,{...A,ease:1}],[q('raúl pelea'),'f01',2.1,1.9,.4,.6,.42,.6,A],[q('y en la pantalla'),'f02',1.0,1.12,.5,.5,.5,.5,{...A,loco:.5}],
 [q('te cambio el'),'f02',2.4,2.2,.3,.62,.3,.6,{...A,loco:.6,rot:.03}],[q('te lo traduzco'),'f02',2.3,2.1,.7,.45,.7,.45,{...A,loco:.6,rot:-.03}],[q('te hago un'),'f02',2.6,2.4,.45,.72,.45,.72,{...A,loco:.6}],[q('ya ni los'),'f02',1.5,1.3,.65,.46,.62,.46,{...A,loco:.3}],
 [q('hay uno más'),'f03',1.0,1.2,.5,.5,.55,.52,A],[q('no ha dicho'),'f03',2.6,2.4,.64,.52,.64,.53,A],[q('raúl pensó'),'f03',1.5,1.35,.6,.55,.6,.54,A],
 [q('en una escuela'),'f04',1.0,1.2,.5,.5,.45,.45,A],[q('mira una silla'),'f05',1.0,1.4,.5,.5,.55,.62,A],[q('quedan quince'),'f05',2.9,3.1,.6,.725,.6,.725,A],[q('manejando se'),'f01',1.3,1.5,.5,.5,.5,.55,{...A,rojo:.15}],
 [q('y entonces'),'f03',2.3,3.0,.64,.51,.645,.485,A],[hab,'f06',2.3,1.0,.42,.6,.5,.5,{...O,ease:1,rayos:.5,rayoC:[.42,.6],pet:.3,vp:2}],[q('el baile de'),'f06',1.7,1.55,.45,.6,.45,.58,{...O,rayos:.25,rayoC:[.4,.5]}],[q('el reporte es'),'f06',2.5,2.3,.6,.55,.6,.55,O],
 [q('raúl mira'),'f11b',1.0,1.2,.5,.5,.5,.42,A],[cor,'f07b',1.5,1.0,.45,.4,.5,.5,{...A,ease:1,polvo:0,brasa:.4,viento:.8,corre:1}],[cor+1.0,'f12m',1.3,1.55,.5,.5,.5,.55,{...A,polvo:0,brasa:.4,viento:.8,corre:1}],
 [apa,'f08',1.0,1.12,.5,.5,.5,.55,{...A,apagon:1}],[q('sale la primera'),'f05',1.0,1.15,.5,.5,.5,.55,A],[q('sofi busca'),'f08',2.6,2.8,.5,.67,.5,.66,A],[T('la silla y',true)+.2,'f05',2.6,2.9,.6,.725,.6,.725,A],
 [abr,'f09',2.2,1.0,.74,.5,.5,.5,{...O,ease:1,rayos:.3,rayoC:[.75,.48]}],[abre2,'f10c',1.6,1.0,.62,.45,.5,.5,{...O,ease:1,pet:.4,vp:1.2}],
 [q('raúl es inventado'),'f10c',1.15,1.3,.5,.55,.42,.7,{...O,pet:.2}],[q('cuando probaron'),'f02',1.0,1.2,.5,.5,.5,.52,{...A,loco:.4}],[q('cerca de la'),'f02',1.8,1.6,.35,.6,.36,.6,{...A,loco:.4}],
 [q('todos querían'),'f02',1.3,1.15,.5,.5,.5,.5,{...A,loco:.4}],[q('solo uno estaba'),'f03',2.7,1.1,.64,.51,.56,.52,{...O,brasa:.4,ease:1,final:1}]]);
export const cortes=P.map(p=>p.a);
const hora=t=>t<T('cinco cuarenta')?20:t<q('quedan quince')?mez(20,15.2,(t-T('cinco cuarenta'))/(q('quedan quince')-T('cinco cuarenta'))):t<cor?mez(15,12.1,(t-q('quedan quince'))/(cor-q('quedan quince'))):mez(12,0,cl((t-cor)/(apa-cor)));
export const crea=({THREE,W,H})=>creaPieza({THREE,W,H,P,
 fx({t,d,x,S,U,o}){golpes(t,S,o,[hab,cor,abr]);const n=S.k.slice(-3);U.luz.value={f03:1.15,f05:1.25,f08:1.2,f09:1.15,f10:.95,'10c':1.0,'07b':1.1,'12m':1.15,'11b':1.1}[n]||1.02;o.bloom=.15;
  if(S.corre){U.lineas.value=.22;U.rayoC.value.set(.5,.4,0);o.sac+=.006;o.golpe+=.03*Math.abs(Math.sin(t*15))}
  if(S.a===hab){o.blanco=.8*pulso(t,hab,.25);U.onda.value=d<1.4?outExpo(d/1.6)*.98:0;U.rayoC.value.set(.42,.6,0)}
  if(S.a===abr){o.blanco=.55*pulso(t,abr+.1,.3)}if(S.apagon)U.luz.value*=d<.08?.05:cl(.15+(d-.3)/1.1,.12,1);
  if(S.final){U.luz.value=1.15+.35*suave(d/2);apaga(t,D.dur,U,1.7)}},
 encima({c,t,S,g}){
  if(t<apa+1.3&&!(t>=hab&&t<q('raúl mira'))){const h=hora(t),m=Math.max(0,h),mm=Math.floor(m),ss=Math.floor((m-mm)*60),k=t>cor;cifras(c,String(mm).padStart(2,'0')+':'+String(ss).padStart(2,'0'),520,330,k?250:200,m<5?COL.rojo:'#ffe9d0',{halo:m<13?'rgba(255,80,30,.85)':'rgba(255,170,60,.7)',esc:1+.05*pulso(t%1,0,.1)+.25*pulso(t,apa,.15)});if(t<q('cinco cuarenta'))g('PARA EL BAILE',520,420,62,COL.crema,{borde:14})}
  grande(g,t,T('cinco cuarenta'),'5:40 P. M.',1480,220,COL.oro,{hasta:q('raúl pelea')});
  [['te cambio el','¿Te cambio el color?',250,560,-.05],['te lo traduzco','¿Te lo traduzco?',560,760,.05],['te hago un','¿Te hago un resumen?',300,1330,-.03],['te cambio el','¿Guardo?',760,1180,.06],['te lo traduzco','¿Lo imprimo?',280,1010,-.06],['te hago un','¿Pongo música?',720,940,.04]].forEach(([f,tx,x,y,r],i)=>{const a=T(f)+(i>2?.35:0);if(t<a||t>=q('hay uno más'))return;const e=outBack(cl((t-a)/.25),1.8);c.save();c.translate(cl(x,300,730),y);c.rotate(r+.012*Math.sin(t*9+i));c.scale(e,e);c.font='58px Barlow';const w=c.measureText(tx).width+70;c.fillStyle=['#3fd0ff','#ffcf3f','#ff7a5c','#8cf07a','#d59bff','#ffffff'][i];c.beginPath();c.roundRect(-w/2,-52,w,104,40);c.fill();c.fillStyle='#14101c';c.textAlign='center';c.textBaseline='middle';c.fillText(tx,0,4);c.restore()});
  if(t>=q('el baile de')&&t<q('raúl mira')){const s=t>=q('el reporte es'),a=s?T('el reporte es'):T('el baile de'),k=cl((t-a)/1.3);c.save();c.globalAlpha=cl((t-a+.1)/.2);c.fillStyle='rgba(255,243,214,.97)';c.shadowColor='rgba(255,180,60,.9)';c.shadowBlur=60;c.beginPath();c.roundRect(90,1180,860,280,50);c.fill();c.shadowBlur=0;parrafo(c,s?'El reporte es para el lunes.':'El baile de Sofi es a las seis.',150,1300,740,86,k,'#2a1704');c.restore()}
  grande(g,t,cor,'CORRE',1500,330,COL.blanco,{hasta:cor+1.0,hb:70,halo:'rgba(255,110,20,.9)'});
  if(t>=T('cerca de la')&&t<q('todos querían')){grande(g,t,T('cerca de la'),'CASI LA MITAD',400,170,COL.blanco,{});grande(g,t,T('sobraban'),'SOBRABA',610,230,COL.rojo)}
  fuente(c,t,T('raúl es inventado'),q('todos querían'),['ProactiveBench (arXiv 2410.12361) · ICLR 2025'],1560);
 }});
