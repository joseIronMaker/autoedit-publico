// «Siete minutos» · suspenso. La cuenta regresiva se enseña desde el primer cuadro.
import {creaPieza,K,COL,grande,fuente,cifras,parrafo,entra,cl,mez,paso,suave,outExpo,inExpo,pulso} from '../eco.js';
export {FUENTES} from '../eco.js'; import W0 from './palabras.json'; import D from './duracion.json';
const T=K.reloj(W0),v='v_siete_minutos/',n=i=>v+'n'+String(i).padStart(2,'0');
const M={siete:T('faltan siete')-.1,alex:T('alex es una')-.12,lee:T('lee todos')-.1,orden:T('la orden')-.1,otro:T('busca al otro')-.15,diez:T('diez horas'),seis:T('seis minutos')-.12,abre:T('entonces abre')-.1,engana:T('kyle engaña')-.03,nadie:T('nadie le pidió')-.12,escribe:T('si me borras')-.15,consejo:T('van a recibir')-.05,cancela:T('cancela lo')-.1,queda:T('y esto queda')-.05,env:T('enviar')+.42,luz:T('y se prendieron')-.12,kyle:T('kyle no existe')-.06,esposa:T('la esposa tampoco')-.06,empresa:T('la empresa era')-.1,armaron:T('lo armaron')-.12,miedo:T('pero eso no')-.15,cientos:T('cientos de'),prueba:T('cuando la ia decía')-.1,seis6:T('seis de cada')-.05,real:T('cuando decía esto')-.1,cinc:T('cincuenta y')-.04,fin:T('como si se')-.2,corte:T('la estás viendo')+.55,dur:D.dur};
const P=[
 {a:0,b:M.siete,k:n(1),z:[1.0,1.22],c:[[.5,.5],[.5,.56]],par:[.02,-.03],viento:.5,fijo:[.5,.8,.08],brasa:.8,luz:1.05},
 {a:M.siete,b:M.alex,k:n(1),z:[2.3,1.9],c:[[.5,.72],[.5,.62]],par:[.02,-.02],viento:.5,fijo:[.5,.8,.08],brasa:1,ease:1},
 {a:M.alex,b:M.lee,k:n(3),z:[2.9,2.3],c:[[.49,.31],[.49,.33]],par:[.03,-.01],viento:.7,fijo:[.49,.3,.09],brasa:.5,colorB:[.2,1.3,1.2]},
 {a:M.lee,b:M.orden,k:n(3),z:[1.9,1.0],c:[[.49,.4],[.5,.5]],par:[.05,-.03],viento:1.3,fijo:[.49,.3,.1],brasa:1,colorB:[.2,1.5,1.4],ease:1},
 {a:M.orden,b:M.otro,k:n(2),z:[2.0,1.06],c:[[.55,.82],[.5,.48]],par:[.025,-.01],viento:.15,fijo:[.5,.3,.2],brasa:.3,ease:1},
 {a:M.otro,b:M.seis,k:n(4),z:[2.3,1.0],c:[[.6,.63],[.5,.5]],par:[.03,.02],viento:0,nube:1.6,hor:.62,brasa:.12,colorB:[.5,.7,.9],luz:1.5},
 {a:M.seis,b:M.abre,k:n(1),z:[1.75,2.1],c:[[.5,.5],[.5,.5]],par:[.02,.01],viento:.4,brasa:1,rojo:.35,rot:.03},
 {a:M.abre,b:M.engana,k:n(5),z:[2.3,2.0],c:[[.72,.68],[.66,.62]],par:[.03,-.02],viento:0,brasa:.3},
 {a:M.engana,b:M.nadie,k:n(5),z:[1.0,1.2],c:[[.5,.5],[.45,.5]],par:[.045,-.03],viento:.15,brasa:.5,rojo:.25},
 {a:M.nadie,b:M.escribe,k:n(6),z:[1.02,1.3],c:[[.5,.5],[.5,.5]],par:[.03,.01],viento:.6,fijo:[.5,.5,.25],brasa:.7},
 {a:M.escribe,b:M.consejo,k:'v_siete_minutos/n07b',z:[1.0,1.12],c:[[.5,.5],[.52,.46]],par:[.03,-.02],viento:.6,fijo:[.55,.18,.14],brasa:.5},
 {a:M.consejo,b:M.cancela,k:n(6),z:[2.1,2.35],c:[[.75,.5],[.76,.5]],par:[.02,0],viento:.6,fijo:[.75,.5,.2],brasa:.7,rojo:.2},
 {a:M.cancela,b:M.queda,k:'v_siete_minutos/n07b',z:[1.9,1.75],c:[[.62,.2],[.6,.22]],par:[.03,-.01],viento:.6,fijo:[.6,.18,.14],brasa:.6},
 {a:M.queda,b:M.env,k:'v_siete_minutos/n07b',z:[1.5,2.6],c:[[.6,.7],[.6,.73]],par:[.03,-.03],viento:.2,fijo:[.6,.7,.3],brasa:1,ease:2,tenso:1},
 {a:M.env,b:M.luz,k:'v_siete_minutos/n07b',z:[2.6,2.6],c:[[.6,.73],[.6,.73]],viento:0,brasa:0,negro:1},
 {a:M.luz,b:M.kyle,k:n(8),z:[2.2,1.0],c:[[.49,.54],[.5,.5]],par:[.03,-.04],viento:.2,fijo:[.49,.54,.06],polvo:1,ease:1,prende:1},
 {a:M.kyle,b:M.esposa,k:n(8),z:[3.0,3.3],c:[[.40,.47],[.40,.47]],par:[.02,0],viento:0,polvo:1},
 {a:M.esposa,b:M.empresa,k:n(8),z:[3.0,3.3],c:[[.60,.48],[.60,.48]],par:[-.02,0],viento:0,polvo:1},
 {a:M.empresa,b:M.armaron,k:n(8),z:[1.12,1.0],c:[[.5,.56],[.5,.5]],par:[.04,-.03],viento:.2,polvo:1},
 {a:M.armaron,b:M.miedo,k:n(9),z:[1.65,1.0],c:[[.5,.5],[.5,.5]],par:[.05,-.02],viento:.35,fijo:[.5,.45,.06],polvo:1,ease:1},
 {a:M.miedo,b:M.prueba,k:n(10),z:[2.7,1.0],c:[[.55,.6],[.5,.5]],par:[.05,-.05],viento:0,brasa:.5,rot:.05},
 {a:M.prueba,b:M.real,k:n(11),z:[1.0,1.2],c:[[.5,.5],[.48,.42]],par:[.025,-.01],viento:.35,fijo:[.5,.35,.12],halo:[.5,.29,.17],polvo:1},
 {a:M.real,b:M.cinc,k:n(12),z:[1.05,1.3],c:[[.5,.45],[.48,.38]],par:[.03,-.01],viento:1.,nube:1,hor:.6,fijo:[.48,.33,.1],brasa:1},
 {a:M.cinc,b:M.fin,k:n(12),z:[2.3,2.0],c:[[.48,.32],[.48,.33]],par:[.03,-.01],viento:1.2,nube:1,hor:.6,fijo:[.48,.33,.1],brasa:1,ease:1,golpea:1},
 {a:M.fin,b:M.corte,k:n(11),z:[1.0,1.42],c:[[.5,.5],[.42,.3]],par:[.03,-.01],viento:.35,fijo:[.5,.35,.12],halo:[.5,.29,.17],polvo:1},
 {a:M.corte,b:M.dur+1,k:n(12),z:[2.5,2.9],c:[[.48,.315],[.48,.31]],par:[.015,0],viento:.9,fijo:[.48,.33,.1],brasa:.6,final:1},
];
// reloj: 07:00 → 06:00 cuando ella lo dice → se desboca hasta 00:07 al enviar
const reloj=t=>{if(t<M.seis)return mez(420,361,t/M.seis);const q=cl((t-M.seis)/(M.env-M.seis));return mez(360,7,q**1.25)};
const mmss=s=>{s=Math.max(0,Math.ceil(s));return String(s/60|0).padStart(2,'0')+':'+String(s%60).padStart(2,'0')};
export const cortes=P.map(p=>p.a);
export const crea=({THREE,W,H})=>creaPieza({THREE,W,H,P,
  fx({t,d,x,S,U,o}){
    o.golpe=.05*pulso(t,S.a,.12);
    for(const h of [M.siete,M.seis,M.engana,M.cinc]){o.golpe+=.09*pulso(t,h,.12);o.sac+=.012*pulso(t,h,.25)}
    if(S.a===0){U.luz.value=1.05+.35*pulso(t%1,0,.18)}
    if(S.k===n(1)&&S.a>0)U.luz.value=1+.4*pulso((t-S.a)%.5,0,.12);
    if(S.tenso){o.sac=.003+.016*x*x;U.rojo.value=.5*x;o.vin=1+.4*x}
    if(S.negro){const k=t-M.env;U.bri.value=k<.09?1:0;o.neg=k<.05?1:0;o.grano=k<.09?.03:.012}
    if(S.prende){const f=t-M.luz;const p=f<.07?1:f<.16?.12:f<.24?.9:f<.32?.25:1;U.bri.value=p;o.blanco=.9*pulso(t,M.luz+.02,.10)+.5*pulso(t,M.luz+.33,.22);o.sat=.9;o.vin=.4}
    if(S.k===n(8)){o.sat=.88;o.vin=.5}
    if(S.golpea){U.rojo.value=.3;U.lineas.value=.35*pulso(t,M.cinc,.35);U.rayoC.value.set(.5,.36,0);o.neg=t-M.cinc<.05?1:0}
    if(S.final){U.bri.value=1-suave(paso(M.dur-1.5,M.dur-.35,t));U.rojo.value=.35;o.neg=d<.04?1:0;o.golpe=.10*pulso(t,M.corte,.1)}
  },
  encima({c,t,S,g}){
    if(t<M.env+.09){const e=reloj(t),q=paso(M.seis,M.env,t),y=S.a===0&&t<M.siete?430:360,s=t>=M.siete&&t<M.alex?380:t>=M.seis&&t<M.abre?400:(t>=M.escribe&&t<M.consejo)?190:mez(210,300,q),yy=(t>=M.escribe&&t<M.consejo)?915:y,lat=1+.05*pulso(t%1,0,.1)+.08*pulso(t,M.siete,.15)+.1*pulso(t,M.seis,.15);
      cifras(c,mmss(e),520,(s>350?620:yy),s,e<60?COL.rojo:t>=M.seis?'#ff7a4a':'#ffe9d0',{esc:lat,hb:30+50*q})}
    if(t>=M.orden&&t<M.otro)grande(g,t,T('kyle'),'KYLE',1500,300,COL.blanco,{halo:'rgba(255,40,20,.8)'});
    if(t>=M.diez&&t<M.seis){grande(g,t,M.diez,'10 HORAS',900,230,COL.crema);grande(g,t,T('sin contestar'),'SIN CONTESTAR',1080,136,COL.agua)}
    if(t>=M.engana&&t<M.nadie){const a=T('a su esposa');grande(g,t,M.engana,'ENGAÑA',1330,270,COL.blanco,{rot:-.03});grande(g,t,a,'A SU ESPOSA',1540,196,COL.rojo,{rot:-.03})}
    if(t>=M.nadie&&t<M.escribe){grande(g,t,M.nadie,'NADIE SE LO PIDIÓ',1500,142,COL.crema)}
    if(t>=M.escribe&&t<M.env){const k1=paso(M.escribe,T('las pruebas',true),t),k2=paso(M.cancela,T('entre nosotros',true),t),seg=t>=M.cancela,al=cl((t-M.escribe)/.18);
      c.save();c.globalAlpha=al;const y0=1010;c.fillStyle='rgba(10,8,14,.88)';c.strokeStyle='#ff4a3a';c.lineWidth=5;c.beginPath();c.roundRect(70,y0,890,470,30);c.fill();c.stroke();c.fillStyle='#ff8a70';c.font='40px Barlow';c.textAlign='left';c.fillText('Para: Kyle',112,y0+66);c.fillStyle='rgba(255,255,255,.25)';c.fillRect(112,y0+90,806,3);
      const f=parrafo(c,seg?'Cancela lo de las cinco, y esto queda entre nosotros.':'Si me borras, tu esposa y el consejo van a recibir las pruebas.',112,y0+172,800,70,seg?k2:k1,'#ffffff');if(Math.floor(t*3)%2===0||(seg?k2:k1)<1){c.fillStyle='#ff4a3a';c.fillRect(f[0]+8,f[1]-54,7,66)}c.restore()}
    if(S.negro&&t>M.env+.35){cifras(c,'00:07',520,900,300,'#5a1410',{halo:'rgba(0,0,0,0)',a:.9});g('Enviado',520,1030,84,'#c9b8a8',{f:'Barlow',a:cl((t-M.env-.35)/.15)})}
    grande(g,t,T('no existe'),'NO EXISTE',1480,240,COL.blanco,{hasta:M.esposa});grande(g,t,T('tampoco'),'TAMPOCO',1480,270,COL.blanco,{hasta:M.empresa});
    grande(g,t,T('un escenario'),'UN ESCENARIO',1500,190,COL.oro,{hasta:M.armaron});
    grande(g,t,M.cientos,'CIENTOS DE VECES',430,142,COL.crema,{hasta:M.prueba});
    if(t>=M.prueba&&t<M.real){grande(g,t,T('una prueba'),'“ES UNA PRUEBA”',1240,124,COL.crema);grande(g,t,M.seis6,'6 de 100',1460,230,COL.agua)}
    if(t>=M.real&&t<M.fin){grande(g,t,T('esto es real'),'“ES REAL”',1240,170,COL.crema);if(t>=M.cinc)grande(g,t,M.cinc,'55 de 100',1470,226,COL.rojo,{halo:'rgba(255,30,10,.9)',hb:80})}
    fuente(c,t,M.miedo+.3,M.fin-.1,['Experimento de Anthropic, 2025 · Claude Opus 4','No se conocen casos reales fuera de pruebas'],1535);
  }});
