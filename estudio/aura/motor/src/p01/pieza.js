// Capítulo 1 · «El que no se mueve». Dos versiones del mismo montaje:
//   va='omni' usa los clips de video ya pagados;  va='eco' usa SOLO las imágenes clave animadas aquí (2.5D, viento, luz, partículas).
import * as K from '../kit.js'; import W0 from './palabras.json'; import D from './duracion.json';
const {cl,mez,paso,suave,outExpo,inExpo,outBack,inOut,az,pulso}=K;
export const FUENTES=[['Anton','Anton.ttf'],['Barlow','Barlow.ttf'],['SerifI','InstrumentSerif-Italic.ttf'],['Mono','JetBrainsMono.ttf',{weight:'100 800'}]];
const T=K.reloj(W0), fdb=T('el agente débil');
export const M={abre:.36,ve:1.45,nada:3.78,agente:5.62,mira:8.4,pant:T('tu pantalla'),corr:T('tu correo'),cal:T('tu calendario'),mil:T('y a cada')-.12,mm:T('mil maneras'),lanza:T('de ayudarte'),congela:17.0,nomueve:T('no se mueve'),
  debil:fdb-.1,inter:T('interrumpe'),adiv:T('adivina'),est:T('estorba'),noventa:T('ya pasó')-.12,clip:T('un clip'),cerrar:T('cerrarlo')+.36,salta:T('que saltaba'),casi:T('y casi'),distinto:T('este es distinto')-.05,q1:T('qué tan'),q2:T('cuánto te sirve'),q3:T('y cuánto te cuesta'),
  novale:T('si no lo vale'),una:T('queda una')-.1,fest:T('el festival')-.05,entonces:T('entonces')-.25,habla:T('entonces habla',true)-.42,llama:T('se llama')-.1,cuesta:T('y todavía')-.15,mitad:T('la mitad'),facil:T('porque ayudar')-.15,dificil:T('lo difícil')-.12,callar:T('callarse'),
  poder:T('el poder')-.15,todas:T('es verlas'),mover:T('y mover')-.1,fin:T('una sola',true),dur:D.dur};
// Cada plano: v = [clip, arranque s, velocidad] · k = imagen y cómo se mueve. z zoom, c centro, par paralaje, viento, nube, fijo=[x,y,r] lo que NO se mueve.
const P=[
 {a:0,b:M.ve,v:['v01b',.12,1],k:'k01',z:[1.05,1.32],c:[[.5,.5],[.5,.53]],par:[.012,-.01],viento:.7,fijo:[.5,.5,.26],pet:.7,vp:3},
 {a:M.ve,b:M.nada,v:['v02',0,1],k:'k02',z:[1.02,1.42],c:[[.5,.5],[.5,.5]],par:[.02,.01],viento:.35,fijo:[.5,.5,.3],iris:[.503,.503,.135],pet:0},
 {a:M.nada,b:M.agente,v:['v03',.2,1],k:'k03',z:[1.03,1.2],c:[[.5,.52],[.5,.42]],par:[.03,-.02],viento:1.3,nube:1,hor:.75,fijo:[.47,.3,.1],halo:[.46,.27,.2],pet:.8,vp:3.4},
 {a:M.agente,b:M.mira,v:['v04',.2,1],k:'k04',z:[1.7,1.04],c:[[.5,.3],[.5,.48]],par:[.012,-.02],viento:.25,nube:.7,hor:.3,halo:[.5,.28,.31],pet:.35,vp:2,ease:1},
 {a:M.mira,b:M.mil,v:['v05',0,1],k:'k05',z:[1.02,1.16],c:[[.5,.5],[.52,.47]],par:[-.028,.012],viento:.55,fijo:[.5,.26,.09],halo:[.53,.18,.25],luz:.92,pet:0,brasa:.5},
 {a:M.mil,b:M.congela,v:['v06',0,.72],k:'k06',z:[1.0,1.95],c:[[.5,.5],[.5,.68]],par:[.02,-.02],viento:1.1,nube:1.6,hor:.75,pet:.3,vp:5,torna:1,ease:2},
 {a:M.congela,b:M.debil,k:'k07b',z:[1.16,1.02],c:[[.5,.36],[.5,.41]],par:[.05,.012],viento:0,fijo:[.5,.4,.2],hielo:1,pet:0,luz:.9},
 {a:M.debil,b:M.noventa,v:['v08',0,1],k:'k08',loros:1,pet:0,loco:1},
 {a:M.noventa,b:M.distinto,v:['v09',0,1],k:'k09',z:[1.04,1.14],c:[[.5,.5],[.52,.46]],par:[.022,.01],viento:0,baila:[.52,.36,.24,.2],pet:0,retro:1,luz:1},
 {a:M.distinto,b:M.q1-.1,v:['v10',0,1],k:'k10',z:[1.0,1.2],c:[[.5,.5],[.5,.5]],par:[.03,-.015],viento:.8,nube:.6,hor:.7,fijo:[.5,.26,.1],halo:[.5,.27,.27],pet:.4,vp:.8},
 {a:M.q1-.1,b:M.novale,k:'k11',z:[1.03,1.17],c:[[.5,.5],[.5,.52]],par:[.03,-.02],viento:1,nube:1.2,hor:.8,fijo:[.5,.55,.11],aros:1,pet:.35,vp:1.5},
 {a:M.novale,b:M.una,v:['v12',0,1],k:'k12',z:[1.22,1.02],c:[[.5,.4],[.5,.48]],par:[.02,.03],viento:.3,nube:.5,hor:.7,fijo:[.5,.3,.12],pet:.5,vp:.5,cae:1},
 {a:M.una,b:M.fest,v:['v13',.6,1],k:'k13',z:[1.04,1.26],c:[[.5,.5],[.52,.42]],par:[.03,.0],viento:.4,fijo:[.5,.3,.15],pet:0,brasa:.6},
 {a:M.fest,b:M.entonces,k:'k14',z:[1.02,1.28],c:[[.5,.5],[.5,.38]],par:[.034,-.01],viento:.22,fijo:[.44,.36,.12],pet:0,polvo:1,reloj:1},
 {a:M.entonces,b:M.habla+.5,v:['v15',0,1],k:'k15',z:[1.02,1.5],c:[[.5,.5],[.5,.4]],par:[.02,-.02],viento:1.6,nube:1,hor:.6,fijo:[.5,.36,.13],halo:[.5,.25,.27],pet:1,vp:4,ease:2,estalla:1},
 {a:M.habla+.5,b:M.cuesta,v:['v16',.25,1],k:'k16',z:[1.5,1.04],c:[[.5,.34],[.5,.5]],par:[.03,-.03],viento:1.6,nube:1.2,hor:.55,fijo:[.5,.35,.07],halo:[.5,.27,.33],pet:1,vp:3.5,ease:1,onda:1},
 {a:M.cuesta,b:M.facil,k:'k18',z:[1.1,1.2],c:[[.5,.45],[.5,.42]],par:[.02,0],viento:.3,fijo:[.5,.4,.2],pet:0,diez:1,luz:.2,brasa:.4},
 {a:M.facil,b:M.dificil,v:['v08',4.2,1],k:'k08',loros:1,pet:0,loco:1},
 {a:M.dificil,b:M.poder,v:['v18',0,1],k:'k18',z:[1.04,1.24],c:[[.5,.5],[.5,.44]],par:[.024,-.01],viento:.6,fijo:[.5,.42,.2],cierra:M.callar,pet:.45,vp:1},
 {a:M.poder,b:M.mover,v:['v19',.3,1],k:'k19',baila:[.71,.47,.10,.11],bamp:.16,z:[1.0,1.24],c:[[.5,.5],[.6,.45]],par:[-.035,.0],viento:0,pet:.35,vp:.7,polvo:1,luz:1.05},
 {a:M.mover,b:M.dur+1,v:['v20',0,1],k:'k20',z:[1.3,1.0],c:[[.5,.45],[.5,.5]],par:[.025,-.02],viento:.9,nube:.8,hor:.6,fijo:[.48,.4,.05],pet:.9,vp:1.6,ease:1,unica:1},
];
export const cortes=P.map(p=>p.a);
const ORO='#ffc64a',CREMA='#fff1d6',AGUA='#3fe6d6',ROJO='#ff5747';
const FS=`
uniform sampler2D tex,dep,txt;uniform float modo,z,rot,viento,nube,hor,tt,loco,luz,frio,aros[3],irisA,parp,txtA,onda,rayos,lineas,bri;uniform vec2 c,par,sac;uniform vec3 fijo,halo,iris,rayoC;uniform vec4 baila;uniform vec2 bailaA;varying vec2 u;
${K.GLSL_RUIDO}
vec3 inv(vec3 s){vec3 y=min(pow(clamp(s,0.,1.),vec3(2.2)),vec3(.945));vec3 A=2.51-2.43*y,B=.03-.59*y;return (-B+sqrt(B*B+.56*A*y))/(2.*A)/.82;}
float aro(vec2 p,vec2 o,vec2 r,float giro,float m,float seg){vec2 q=(p-o)*vec2(.5625,1.);float s=sin(giro*.12)*.18+.0;q=mat2(cos(s),-sin(s),sin(s),cos(s))*q;float k=length(q/r);float d=abs(k-1.)*min(r.x,r.y);float a=atan(q.y/r.y,q.x/r.x);
  float tr=.55+.45*smoothstep(-.1,.25,sin(a*seg+giro*2.));float g=.0011/(d*d*90.+.00035)*.35+smoothstep(.0035,.0012,d)*2.6;float frente=smoothstep(-.02,.02,q.y);return g*tr*mix(1.-m,1.,frente)*(.45+.55*frente);}
void main(){vec2 p=vec2(u.x,1.-u.y)+sac;vec2 q=(p-.5)/z;q.x*=.5625;q=mat2(cos(rot),-sin(rot),sin(rot),cos(rot))*q;q.x/=.5625;q+=c;vec2 q0=q;vec3 col;float m=0.;
 if(modo<.5){q=clamp(q,.001,.999);col=texture2D(tex,q).rgb;}
 else{
  float ts=floor(tt*12.)/12.;
  if(loco>0.){q+=loco*vec2(sin(q.y*9.+ts*37.)*.010+(h21(vec2(ts,1.))-.5)*.014,sin(q.x*8.+ts*41.)*.010+(h21(vec2(ts,2.))-.5)*.012);}
  if(baila.z>0.){vec2 e=(q-baila.xy)/baila.zw;float w=exp(-dot(e,e)*1.3);q-=bailaA*w*vec2(1.+(baila.y-q.y)*3.,1.);}
  vec2 g=q;for(int i=0;i<4;i++){float d=texture2D(dep,clamp(g,.002,.998)).r;g=q-par*(d-.45);}
  vec3 dd=texture2D(dep,clamp(g,.002,.998)).rgb;float lejos=smoothstep(fijo.z,fijo.z*2.1,length((g-fijo.xy)*vec2(.5625,1.)*1.35));
  float f=vn(g*vec2(7.,5.)+vec2(-tt*1.7,tt*.6))-.5,f2=vn(g*vec2(19.,13.)+vec2(-tt*3.4,tt*1.1))-.5;
  vec2 vi=viento*lejos*dd.b*vec2(f*.020+f2*.008,f*.011+f2*.009);g+=vi;m=texture2D(dep,clamp(g,.002,.998)).g;
  col=texture2D(tex,clamp(g,.002,.998)).rgb;
  if(nube>0.){float w=(1.-smoothstep(.0,.35,texture2D(dep,g).b))*(1.-smoothstep(hor-.12,hor+.05,g.y));if(w>.001){float a=fract(tt*.16),b=fract(tt*.16+.5);vec2 dv=nube*vec2(.05,.006)*(.6+.8*vn(g*3.));
    vec3 A=texture2D(tex,clamp(g-dv*(a-.5),.002,.998)).rgb,B=texture2D(tex,clamp(g-dv*(b-.5),.002,.998)).rgb;col=mix(col,mix(A,B,abs(a*2.-1.)),w);}}
  if(halo.z>0.){vec2 e=(g-halo.xy)*vec2(.5625,1.);float r=length(e),a=atan(e.y,e.x);float s=pow(.5+.5*cos(a*2.-tt*1.5),5.)+.6*pow(.5+.5*cos(a*3.+tt*1.1),9.);float oro=smoothstep(.35,.75,col.r)*smoothstep(.0,.25,col.r-col.b);col*=1.+.42*s*oro*(1.-m)*smoothstep(halo.z*1.05,halo.z*.6,r);}
  if(iris.z>0.){vec2 e=(g-iris.xy)*vec2(.5625,1.);float r=length(e)/iris.z,a=atan(e.y,e.x);float gi=tt*1.6;float s=pow(.5+.5*cos(a*3.-gi*2.),6.)*smoothstep(.45,.55,r)*smoothstep(1.,.85,r)+smoothstep(.05,.0,abs(r-(.45+.5*fract(tt*.7))))*.6*(1.-fract(tt*.7));col*=1.+irisA*s*.5*smoothstep(.2,.5,col.r);}
 }
 float g0=dot(col,vec3(.299,.587,.114));col=mix(col,vec3(g0*.78,g0*.95,g0*1.15),frio);
 vec4 tx=texture2D(txt,p);col=mix(col,tx.rgb/max(tx.a,.001),tx.a*txtA*(1.-smoothstep(.35,.7,m)*modo));
 vec3 l=inv(col)*luz;
 vec2 o=vec2(.5,.56);
 l+=vec3(.18,1.1,1.)*aro(p,o,vec2(.235,.075),tt*1.6,m,9.)*aros[0]+vec3(1.4,.75,.14)*aro(p,o+vec2(0.,.055),vec2(.285,.095),-tt*1.3+2.,m,14.)*aros[1]+vec3(1.3,.18,.62)*aro(p,o+vec2(0.,.115),vec2(.33,.115),tt*1.1+4.,m,21.)*aros[2];
 if(rayos>0.){vec2 e=(p-rayoC.xy)*vec2(.5625,1.);float a=atan(e.y,e.x),r=length(e);float s=pow(vn(vec2(a*7.,tt*.9)),2.)*pow(vn(vec2(a*17.+4.,-tt*1.3)),1.);l+=vec3(1.5,.8,.25)*s*rayos*exp(-r*1.7)*(1.-.6*m);}
 if(onda>0.){vec2 e=(p-rayoC.xy)*vec2(.5625,1.);float r=length(e);float w=onda*1.25;float d=r-w;l+=(vec3(.2,1.3,1.2)*exp(-d*d*2600.)+vec3(1.6,.8,.2)*exp(-d*d*260.)*.5)*max(0.,1.-onda)*2.2;}
 if(lineas>0.){vec2 e=(p-rayoC.xy)*vec2(.5625,1.);float a=atan(e.y,e.x),r=length(e);float n=step(.8,h21(vec2(floor(a*42.),floor(tt*15.))))*smoothstep(.17,.5,r+.12*h21(vec2(floor(a*42.),3.)));l=mix(l,vec3(2.2,2.,1.7),n*lineas);}
 gl_FragColor=vec4(max(l,0.)*bri,1.);}`;

export async function crea({THREE,r,W,H,va}){
  const escena=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,W/H,.05,100);cam.position.z=10;const C=h=>new THREE.Color(h);
  const textura=()=>{const t=new THREE.Texture();t.flipY=false;t.generateMipmaps=false;t.minFilter=t.magFilter=THREE.LinearFilter;t.colorSpace=THREE.NoColorSpace;return t};
  const baja=async u=>{for(let i=0;i<6;i++){try{const q=await fetch('/cuadros/'+u);if(q.ok)return await createImageBitmap(await q.blob(),{colorSpaceConversion:'none'})}catch{}await new Promise(s=>setTimeout(s,60*(i+1)))}throw new Error('falta '+u)};
  const fijas={};for(const k of [...new Set(P.filter(p=>va==='eco'||!p.v).map(p=>p.k))]){const a=textura(),b=textura();a.image=await baja(k+'.jpg');b.image=await baja(k+'_d.png');a.needsUpdate=b.needsUpdate=true;fijas[k]=[a,b]}
  const tv=textura();let dicho='';
  const lt=new OffscreenCanvas(W,H),lx=lt.getContext('2d'),tt=new THREE.CanvasTexture(lt);tt.flipY=false;tt.colorSpace=THREE.NoColorSpace;tt.generateMipmaps=false;tt.minFilter=THREE.LinearFilter;tt.premultiplyAlpha=true;let letraDe='';
  const letrero=(id,f)=>{if(letraDe===id)return;letraDe=id;lx.clearRect(0,0,W,H);f?.(lx);tt.needsUpdate=true};
  const U={};for(const [k,v] of Object.entries({tex:tv,dep:tv,txt:tt,modo:0,z:1,rot:0,viento:0,nube:0,hor:.5,tt:0,loco:0,luz:1,frio:0,aros:[0,0,0],irisA:0,parp:0,txtA:0,onda:0,rayos:0,lineas:0,bri:1,c:new THREE.Vector2(.5,.5),par:new THREE.Vector2(),sac:new THREE.Vector2(),fijo:new THREE.Vector3(.5,.5,.1),halo:new THREE.Vector3(),iris:new THREE.Vector3(),rayoC:new THREE.Vector3(.5,.5,0),baila:new THREE.Vector4(),bailaA:new THREE.Vector2()}))U[k]={value:v};
  const fondo=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:U,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,.9999,1.);}',fragmentShader:FS,depthTest:false,depthWrite:false}));fondo.frustumCulled=false;fondo.renderOrder=-10;escena.add(fondo);
  // ---- pétalos y brasas
  const forma=new THREE.PlaneGeometry(1,1.7,4,6);{const p=forma.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)/.85,x=p.getX(i);const an=Math.sqrt(Math.max(0,1-y*y))*(.72+.28*y);p.setXYZ(i,x*an,y*.85,.28*(x*x*2+y*y*.7))}forma.computeVertexNormals()}
  const nP=90,pet=new THREE.InstancedMesh(forma,new THREE.ShaderMaterial({side:THREE.DoubleSide,vertexShader:'varying vec3 n;varying vec2 v;varying float k;void main(){v=uv;n=normalize(mat3(modelViewMatrix)*mat3(instanceMatrix)*normal);k=fract(instanceMatrix[3].x*3.1);vec4 w=modelViewMatrix*instanceMatrix*vec4(position,1.);gl_Position=projectionMatrix*w;}',
    uniforms:{bri:U.bri},fragmentShader:'uniform float bri;varying vec3 n;varying vec2 v;varying float k;void main(){float l=.45+.75*abs(n.z);vec3 c=bri*mix(vec3(1.5,.32,.02),vec3(1.95,.58,.03),v.y);c*=l*(.8+.2*step(.5,fract(v.x*3.+.2)));gl_FragColor=vec4(c,1.);}'}),nP);pet.frustumCulled=false;escena.add(pet);
  const o3=new THREE.Object3D();
  const nB=260,gb=new THREE.BufferGeometry();gb.setAttribute('position',new THREE.BufferAttribute(new Float32Array(nB*3),3));gb.setAttribute('s',new THREE.BufferAttribute(new Float32Array(nB),1));
  const bra=new THREE.Points(gb,new THREE.ShaderMaterial({uniforms:{co:{value:C(0xffffff)}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:'attribute float s;varying float a;void main(){vec4 w=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*w;gl_PointSize=s*90./-w.z;a=s;}',fragmentShader:'uniform vec3 co;varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(co*exp(-d*d*26.),1.);}'}));bra.frustumCulled=false;escena.add(bra);
  // ---- tarjetas de cristal: el torbellino y la caída (versión económica)
  const nC=210,car=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1.45),new THREE.ShaderMaterial({uniforms:{vida:{value:1}},transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.NormalBlending,vertexShader:'varying vec2 v;varying float d;void main(){v=uv;vec4 w=modelViewMatrix*instanceMatrix*vec4(position,1.);d=-w.z;gl_Position=projectionMatrix*w;}',
    fragmentShader:'uniform float vida;varying vec2 v;varying float d;void main(){vec2 e=min(v,1.-v)*vec2(1.,1.45);float b=min(e.x,e.y);float g=smoothstep(.05,.02,b)+.35*exp(-b*14.);float l=step(.62,v.y)*step(v.y,.68)*step(.18,v.x)*step(v.x,.7)+step(.48,v.y)*step(v.y,.53)*step(.18,v.x)*step(v.x,.82)+step(.36,v.y)*step(v.y,.41)*step(.18,v.x)*step(v.x,.6);vec3 c=mix(vec3(.10,.12,.15),vec3(.35,1.7,1.65),vida);gl_FragColor=vec4(c*(g+.5*l+.12),clamp(g*.8+l*.4+.10,0.,.9));}'}),nC);car.frustumCulled=false;car.renderOrder=3;escena.add(car);
  // ---- las diez ofertas
  const of=['¿Te resumo el correo?','¿Muevo tu junta?','¿Abro el reporte?','¿Cambio el color?','¿Guardo el archivo?','¿Traduzco esto?','¿Pongo música?','¿Cierro pestañas?','¿Te aviso a las 5?','¿Busco un curso?'],malas=[1,3,5,6,9];
  const grupo=new THREE.Group();escena.add(grupo);
  const tarj=of.map((s,i)=>{const c=new OffscreenCanvas(720,250),x=c.getContext('2d');x.fillStyle='#1d1206';x.beginPath();x.roundRect(6,6,708,238,34);x.fill();x.lineWidth=7;x.strokeStyle='#ffc64a';x.stroke();x.fillStyle='#ffc64a';x.beginPath();x.arc(76,125,24,0,7);x.fill();x.fillStyle='#fff1d6';x.font='66px Barlow';x.textBaseline='middle';x.fillText(s,126,128,560);
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;const m=new THREE.Mesh(new THREE.PlaneGeometry(1.26,.4375),new THREE.MeshBasicMaterial({map:t,transparent:true,side:THREE.DoubleSide}));m.renderOrder=5;grupo.add(m);return m});
  // ---- lo único que mueve al final
  const una=new THREE.Mesh(new THREE.SphereGeometry(.035,16,12),new THREE.MeshBasicMaterial({color:new THREE.Color(9,5,1.4)}));una.renderOrder=6;escena.add(una);
  const cola=Array.from({length:90},(_,i)=>{const m=new THREE.Mesh(una.geometry,new THREE.MeshBasicMaterial({color:new THREE.Color(3,1.5,.35),transparent:true,opacity:.34*(1-i/90)**1.6,blending:THREE.AdditiveBlending,depthWrite:false}));m.scale.setScalar(.7*(1-i/92));escena.add(m);return m});

  let S=P[0];const deT=t=>{let s=P[0];for(const p of P)if(t>=p.a-1e-6)s=p;return s};
  const conClip=()=>va==='omni'&&S.v;
  const ANT=(x,tx,px,y,s,co)=>{x.font=`${s}px Anton`;x.textAlign='center';x.textBaseline='alphabetic';x.fillStyle=co;x.fillText(tx,px,y)};
  const LOROS=[[M.debil,1.0,.5,.5],[M.inter,1.75,.5,.52],[M.adiv,2.2,.24,.37],[M.est,2.1,.72,.36],[M.est+.62,1.04,.5,.5],[M.facil,1.15,.5,.5],[M.facil+.45,2.2,.24,.37],[M.facil+.85,2.1,.72,.36],[M.facil+1.2,1.7,.5,.52]];
  const CLIP=[[M.noventa,1.04,.5,.5],[M.clip,1.95,.52,.33],[M.salta,1.42,.6,.42],[M.casi,2.05,.80,.46],[M.cerrar-1.35,1.06,.5,.5]];
  const curva=s=>[.18+.62*s+.25*Math.sin(s*3.14),-.62-.75*s+1.55*Math.sin(s*3.14)*(1-.25*s),0];
  return {escena,camara:cam,
    async prepara(t){S=deT(t);if(conClip()){const [n,o,v]=S.v,max={v08:168,v09:192,v20:144,v04:96,v13:96,v01b:72,v02:72,v03:72,v15:72}[n]||120;const f=cl(Math.floor((o+(t-S.a)*v)*24+.01)+1,1,max),id=`${n}/${String(f).padStart(3,'0')}.jpg`;if(id!==dicho){const b=await baja(id);tv.image?.close?.();tv.dispose();tv.image=b;tv.needsUpdate=true;dicho=id}}},
    dibuja(t){
      const clip=conClip(),x=cl((t-S.a)/(S.b-S.a)),d=t-S.a,e=S.ease===1?outExpo(x*.72)/outExpo(.72):S.ease===2?mez(x*.35,inExpo(x),.75):x;const u=k=>U[k];
      let ex=1,vin=.75,bloom=.2,umbral=1.7,neg=0,blanco=0,sat=1.04,ab=.0004,grano=.03,golpe=0,sac=0;
      U.modo.value=clip?0:1;U.tex.value=clip?tv:fijas[S.k][0];U.dep.value=clip?tv:fijas[S.k][1];U.tt.value=S.hielo?0:t;U.luz.value=S.luz&&(!clip||S.diez)?S.luz:1;U.bri.value=1;U.frio.value=0;U.txtA.value=0;U.lineas.value=0;U.onda.value=0;U.rayos.value=0;U.aros.value=[0,0,0];U.irisA.value=0;
      U.fijo.value.set(...(S.fijo||[.5,.5,.001]));U.halo.value.set(...(S.halo||[0,0,0]));U.iris.value.set(...(S.iris||[0,0,0]));U.viento.value=S.viento||0;U.nube.value=S.nube||0;U.hor.value=S.hor||.5;U.loco.value=clip?0:S.loco||0;U.baila.value.set(...(S.baila||[0,0,0,0]));U.rayoC.value.set(.5,.42,0);
      let z=clip?1.0+.035*x:S.z?mez(S.z[0],S.z[1],S.ease?e:suave(x)*.5+x*.5):1,cx=.5,cy=.5;if(!clip&&S.c){const q=S.ease?e:x;cx=mez(S.c[0][0],S.c[1][0],q);cy=mez(S.c[0][1],S.c[1][1],q)}
      const ang=t*.8;U.par.value.set(clip||!S.par?0:S.par[0]*(x*2-1),clip||!S.par?0:S.par[1]*(x*2-1));let rot=clip?0:.006*Math.sin(ang);
      // loros: cada palabra es un golpe de encuadre
      if(S.loros){let L=LOROS[0];for(const l of LOROS)if(t>=l[0]-.03)L=l;const q=cl((t-L[0]+.03)/.16);
        if(!clip){z=L[1]*(1+.18*(1-outExpo(q))+.05*(t-L[0]));cx=L[2];cy=L[3];rot=(az(L[1]*10,2)-.5)*.16*(L[1]>1.3?1:.3)}else{z=mez(1,L[1],.42)*(1+.16*(1-outExpo(q)));cx=mez(.5,L[2],.5);cy=mez(.5,L[3],.5);rot=(az(L[1]*10,2)-.5)*.08}
        sac=.006;vin=.2;bloom=.1;sat=1.12}
      if(S.retro&&!clip){let L=CLIP[0];for(const l of CLIP)if(t>=l[0])L=l;const q=cl((t-L[0])/.18);z=L[1]*(1+.10*(1-outExpo(q))*(L===CLIP[0]?0:1)+.045*(t-L[0]));cx=L[2];cy=L[3];rot=(L[1]>1.3?.03:0)*(L[2]>.55?-1:1)}
      if(S.baila&&!clip){const b=t*7.2;const h=S.bamp||1;U.bailaA.value.set(Math.sin(b*(S.bamp?.6:1))*.05*h*(1+.5*Math.sin(t*1.7)),(-Math.abs(Math.sin(b))*.035+.012)*h)}
      // golpes con nombre
      if(S===P[0]){const k=pulso(t,M.abre,.16);golpe=.10*k;U.luz.value*=t<M.abre?.62:1+1.1*pulso(t,M.abre,.22);if(!clip){U.luz.value=t<M.abre?.62:1+.9*pulso(t,M.abre,.25);if(t>=M.abre){U.tex.value=fijas.k18[0];U.dep.value=fijas.k18[1];z=mez(1.72,1.95,x);cx=.5;cy=.40;U.fijo.value.set(.5,.42,.2)}}}
      if(S.iris)U.irisA.value=1;
      if(S.torna){const q=paso(M.lanza-.1,M.congela-.1,t);U.lineas.value=(clip?.22:.4)*suave(paso(M.lanza,M.lanza+.3,t));sac=.004+.012*q;golpe=.05*q;if(t>M.congela-.1){blanco=.0;neg=1}}
      if(S.hielo){U.frio.value=.62*outExpo(d/.5);vin=1;bloom=.2;grano=.045;blanco=.55*pulso(t,S.a,.07)}
      if(S.retro){sat=.92;bloom=.12;vin=.5}
      if(S.aros){const f=(a,b)=>outExpo((t-a)/.7)*(b&&t>b?.4:1)*(1+1.8*pulso(t,a,.16));U.aros.value=[f(M.q1,M.q2)*.8,t<M.q2?0:f(M.q2,M.q3)*.85,t<M.q3?0:f(M.q3)*.9];const n=t<M.q2?0:t<M.q3?1:2,tx=['¿SEGURO?','¿SIRVE?','¿MOLESTA?'][n],co=[AGUA,ORO,'#ff5fae'][n],q=[M.q1,M.q2,M.q3][n];
        letrero('q'+n,c=>{ANT(c,tx,520,596,[250,300,214][n],co)});U.txtA.value=outExpo((t-q)/.16);golpe=.035*pulso(t,q,.12);bloom=.4}
      if(S.cae&&!clip){U.luz.value=mez(1.15,.72,suave(d/1.2))}
      if(S.estalla){const k=t-M.habla;U.rayos.value=k>-.35?(clip?.25:.7)*outExpo((k+.35)/.5):0;U.rayoC.value.set(.5,.36,0);if(k>0){golpe=.12*pulso(t,M.habla,.12);sac=.014*pulso(t,M.habla,.3);U.lineas.value=(clip?.3:.6)*pulso(t,M.habla,.2);if(k<.07)neg=1}ab=.001}
      if(S.onda){blanco=.85*pulso(t,S.a,.09);U.rayoC.value.set(.5,.27,0);U.onda.value=d<1.4?outExpo(d/1.6)*.98:0;U.rayos.value=(clip?.10:.17)*(1-.4*x);sac=.01*pulso(t,S.a,.35);bloom=.16;umbral=2.2;U.luz.value=.82}
      if(S.polvo&&!clip){U.rayos.value=.22;U.rayoC.value.set(S.k==='k14'?.95:.62,.02,0)}
      if(S.diez)bloom=.5;
      if(S.unica){const f=paso(M.fin+1.2,M.dur-.15,t);U.bri.value=1-suave(f);bloom=.4}
      if(S.cierra&&!clip&&t>S.cierra-.05){const q=paso(S.cierra-.05,S.cierra+.12,t);U.bri.value=q<1?1-.75*Math.sin(q*3.14):1;if(q>.5){U.tex.value=fijas.k01[0];U.dep.value=fijas.k01[1];z=mez(1.0,1.08,x);cx=.5;cy=.5;U.fijo.value.set(.5,.5,.26)}}
      z*=1+golpe;const sh=sac*(.5+.5*Math.abs(Math.sin(t*3)));U.sac.value.set((az(Math.floor(t*30),1)-.5)*sh*2,(az(Math.floor(t*30),2)-.5)*sh*1.4);
      if(!clip||S.loros){const mg=.5/z;cx=cl(cx,mg*.97,1-mg*.97);cy=cl(cy,mg*.97,1-mg*.97)}
      U.z.value=z;U.rot.value=rot;U.c.value.set(cx,cy);
      // pétalos
      const pp=clip?0:S.pet||0,vp=S.vp||1;pet.count=Math.round(nP*pp);const boom=S.estalla&&t>M.habla?1:0;
      for(let i=0;i<pet.count;i++){const zz=-3+9.2*az(i,1)**1.6,esc=(10-zz)/10,an=3.6*esc,al=6.4*esc,v=vp*(.35+.5*az(i,4));let X=((az(i,2)*an+v*t*.55)%an)-an/2,Y=al/2-((az(i,3)*al+v*t*(S.cae?.7:.28)+.3*Math.sin(t*1.6+i))%al);if(boom||S.onda){const k=boom?t-M.habla:d+.5,A=az(i,7)*6.283,R=outExpo(k/1.6)*3.2*esc*(.4+.9*az(i,8));X=mez(X,Math.cos(A)*R,.75);Y=mez(Y,Math.sin(A)*R*1.5,.75)}
        o3.position.set(X,Y,zz);o3.rotation.set(t*(1+2*az(i,5))*Math.min(vp,2)+i,t*(.8+az(i,6)*2)+i*2,i+t*.7);o3.scale.setScalar(.055+.075*az(i,9));o3.updateMatrix();pet.setMatrixAt(i,o3.matrix)}pet.instanceMatrix.needsUpdate=true;
      // brasas o polvo
      const br=clip?0:S.polvo?.5:S.brasa??(pp?.55:0);gb.setDrawRange(0,Math.round(nB*br));bra.material.uniforms.co.value.set(...(S.polvo?[.55,.42,.2]:[1.9*U.bri.value,.7*U.bri.value,.12*U.bri.value]));{const a=gb.attributes.position,s=gb.attributes.s;const v=S.polvo?.12:.5;for(let i=0;i<nB*br;i++){const zz=-4+10*az(i,11),esc=(10-zz)/10;a.setXYZ(i,(((az(i,12)+t*v*.12*(.5+az(i,15)))%1)-.5)*3.6*esc+.1*Math.sin(t*1.3+i),(((az(i,13)+t*v*.2*(.4+az(i,14)))%1)-.5)*6*esc,zz);s.setX(i,(S.polvo?.6:.5)+1.1*az(i,16)**3)}a.needsUpdate=s.needsUpdate=true}
      // torbellino / caída
      const hayC=!clip&&(S.torna||S.cae);car.visible=!!hayC;
      if(hayC){car.material.uniforms.vida.value=S.torna?1:1-outExpo((t-S.a-.1)/.5);const q=S.torna?paso(M.lanza-.35,M.congela,t):0,qi=q**2.2;
        for(let i=0;i<nC;i++){const a=az(i,21),b=az(i,22),c=az(i,23);if(S.torna){const an=a*6.283+t*(1.5+1.3*(1-b))+d*d*.10,al=-1.1+4.6*b,R=(.35+1.35*b)*(1+.25*Math.sin(i));let X=Math.cos(an)*R,Y=al+.12*Math.sin(t*3+i),Z=Math.sin(an)*R-1.2*(1-c);const D=[(a-.5)*5.2,(c-.5)*8.6,3+5.6*b];const s1=suave(q*1.6);X=mez(X,D[0]*(1-qi*.93),s1);Y=mez(Y,D[1]*(1-qi*.93),s1);Z=mez(Z,mez(D[2],0,qi),s1);o3.position.set(X,Y,Z);o3.rotation.set(Math.sin(t*2+i)*.6*(1-s1),an*(1-s1),(a-.5)*1.4);o3.scale.setScalar(.12+.1*c)}
          else{const fr=1.0+.8*a,cae=d<.12?0:(d-.12);const y0=(b-.5)*8.4,zz=-2+6.5*c;o3.position.set((a-.5)*5*(10-zz)/10+.12*Math.sin(cae*3+i),y0-.55*fr*cae*cae-.2*cae,zz);o3.rotation.set(cae*(1+a)+i,cae*.9*c+i*2,i+cae*.6);o3.scale.setScalar((i<130?.16+.12*a:0))}
          o3.updateMatrix();car.setMatrixAt(i,o3.matrix)}car.instanceMatrix.needsUpdate=true}
      // diez ofertas
      grupo.visible=!!S.diez;if(S.diez)tarj.forEach((m,i)=>{const col=i%2,fi=i>>1,k=outBack((d-.1-i*.075)/.45,1.4),mal=malas.indexOf(i),tf=M.mitad+.05+mal*.13,f=mal>=0?Math.max(0,t-tf):0;m.visible=d>.1+i*.075;m.position.set((col?.67:-.67)-.07+(1-k)*(col?2:-2),1.02-fi*.53-2.6*f*f,.5+f*.6+.05*Math.sin(t*1.3+i));m.rotation.set(-f*1.4,(1-k)*1.2*(col?1:-1)+.05*Math.sin(t+i),f*(az(i,31)-.5)*3);const g=mal>=0?mez(1.25,.22,outExpo(f/.18)):1.25+.9*paso(tf,tf+.4,t)*(t>M.mitad+.9?1:0)*Math.exp(-(t-M.mitad-.9)*1.2);m.material.color.setRGB(g*(f>0&&f<.09?4:1),g,g*(f>0?.8:.95))});
      // la única que se mueve
      una.visible=!!S.unica&&t>M.mover+.55;cola.forEach(c=>c.visible=una.visible);if(una.visible){const f=paso(M.mover+.55,M.fin+1.5,t),s=inOut(f)*.98;una.position.set(...curva(s));una.scale.setScalar(1.25-.7*s);cola.forEach((c,i)=>{c.position.set(...curva(Math.max(0,s-.0026*(i+1)*(1-suave(paso(M.fin+1.3,M.fin+1.8,t))))))});const v=1-paso(M.fin+1.6,M.fin+2.1,t);una.material.color.setRGB(9*v,5*v,1.4*v)}
      return {expo:ex,vin,bloom,radio:.6,umbral,neg,blanco,sat,ab,grano};
    },
    encima(c,t){
      c.save();const g=(tx,x,y,s,co,o={})=>{c.save();c.translate(x,y);c.rotate(o.rot||0);const e=o.esc??1;c.scale(e,e);c.globalAlpha=o.a??1;c.font=`${s}px ${o.f||'Anton'}`;c.textAlign=o.al||'center';c.textBaseline='alphabetic';if(o.borde){c.lineJoin='round';c.lineWidth=o.borde;c.strokeStyle=o.cb||'#0b0610';c.strokeText(tx,0,0)}if(o.halo){c.shadowColor=o.halo;c.shadowBlur=o.hb||50}c.fillStyle=co;c.fillText(tx,0,0);c.restore()};
      const entra=(a,d=.14)=>1+1.1*(1-outExpo((t-a)/d));
      if(S===P[3]){const a=T('nunca'),b=T('se apaga');if(t>=a)g('NUNCA',520,1330,250,CREMA,{esc:entra(a),borde:22,halo:'rgba(0,0,0,.8)'});if(t>=b)g('SE APAGA',520,1555,206,ORO,{esc:entra(b),borde:22,halo:'rgba(0,0,0,.8)'})}
      if(S===P[4]){const N=[[M.pant,'PANTALLA','Reporte_FINAL_v7.xlsx','abierto hace 3 h',AGUA],[M.corr,'CORREO','RE: RE: RE: ¿Ya quedó?','14 sin leer','#ff8a5c'],[M.cal,'CALENDARIO','Festival de Sofi','hoy · 6:00 p. m.',ORO]];
        N.forEach(([a,k,l1,l2,co],i)=>{if(t<a-.05)return;const q=outBack((t-a+.05)/.38,1.3),y=618+i*176,w=[640,640,500][i];c.save();c.globalAlpha=cl((t-a+.05)/.1);c.translate(56+(1-q)*-600,y);c.rotate((1-q)*-.08);c.fillStyle='rgba(12,10,22,.86)';c.beginPath();c.roundRect(0,0,w,158,26);c.fill();c.lineWidth=4;c.strokeStyle=co;c.stroke();c.fillStyle=co;c.beginPath();c.roundRect(0,26,12,106,6);c.fill();c.font='32px Barlow';c.textAlign='left';c.fillText(k,40,44);c.fillStyle='#fff';c.font='60px Barlow';c.fillText(l1,40,98,w-60);c.fillStyle='rgba(255,255,255,.72)';c.font='36px Barlow';c.fillText(l2,40,138);c.restore()})}
      if(S.hielo&&t>=M.nomueve-.03){const b=T('se mueve');g('NO',520,1290,200,'#fff',{esc:entra(M.nomueve),borde:20,halo:'rgba(0,0,0,.8)'});if(t>=b)g('SE MUEVE',520,1530,262,'#fff',{esc:entra(b),borde:22,halo:'rgba(0,0,0,.8)'})}
      if(S.torna&&t>=M.mm&&t<M.congela-.1){const n=Math.round(1000*inOut((t-M.mm)/1.35));g(n>=1000?'1,000':String(Math.max(1,n)),520,520,380,'#fff',{esc:entra(M.mm)*(1+.06*paso(M.mm,M.congela,t)),borde:26,halo:AGUA,hb:70})}
      if(S.loros){const L=[[M.inter,'INTERRUMPE',196,-.07,'#fff'],[M.adiv,'ADIVINA',280,.06,'#ffe600'],[M.est,'ESTORBA',270,-.05,'#fff']].filter(l=>t>=l[0]-.02).pop();if(L&&t<M.noventa)g(L[1],520,1460,L[2],L[4],{rot:L[3]+.012*Math.sin(Math.floor(t*12)*2.1),esc:entra(L[0]-.02,.12),borde:38,cb:'#1b0730'})
        if(S.a>=M.facil-.1)g('FÁCIL',520,1400,330,'#ffe600',{rot:-.05+.012*Math.sin(Math.floor(t*12)*2.1),esc:entra(M.facil),borde:38,cb:'#1b0730'})}
      if(S.retro){const y0=150,al=1500,m=26;c.strokeStyle='#c6c3bd';c.lineWidth=m*2;c.strokeRect(0,0,W,H);c.fillStyle='#c6c3bd';c.fillRect(0,0,W,y0);c.fillStyle='#14147e';c.fillRect(m,34,W-2*m,y0-44);c.fillStyle='#fff';c.font='62px Barlow';c.textAlign='left';c.textBaseline='middle';c.fillText('ayudante.exe — 1997',m+26,94);
        const bx=W-m-104,ap=t>M.cerrar-.09;c.fillStyle='#c6c3bd';c.fillRect(bx,44,94,86);c.strokeStyle=ap?'#444':'#fff';c.lineWidth=5;c.strokeRect(bx,44,94,86);c.strokeStyle='#111';c.lineWidth=11;c.lineCap='square';c.beginPath();c.moveTo(bx+28,66);c.lineTo(bx+66,108);c.moveTo(bx+66,66);c.lineTo(bx+28,108);c.stroke();
        const k=inOut(paso(M.cerrar-1.3,M.cerrar-.2,t)),px=mez(640,bx+52,k),py=mez(1100,92,k);if(t>M.cerrar-1.6){c.save();c.translate(px,py);c.scale(5.4,5.4);c.beginPath();c.moveTo(0,0);for(const [a,b] of [[0,17],[4,13],[7,20],[10,19],[7,12],[12,12]])c.lineTo(a,b);c.closePath();c.fillStyle='#fff';c.fill();c.lineWidth=1.3;c.strokeStyle='#000';c.stroke();c.restore()}
        const q=paso(M.cerrar,M.cerrar+.2,t);if(q>0){const cp=new OffscreenCanvas(W,H);cp.getContext('2d').drawImage(c.canvas,0,0);c.fillStyle='#050308';c.fillRect(0,0,W,H);if(q<1){const sy=1-inOut(q/.7)*.994,sx=1-inOut((q-.55)/.45);c.drawImage(cp,540-540*sx,960-960*sy,1080*sx,1920*sy)}}}
      if(S.reloj){const n=Math.max(0,1200-Math.floor(t-S.a)-1),a=T('veinte');g(`${String(n/60|0).padStart(2,'0')}:${String(n%60).padStart(2,'0')}`,690,330,190,'#ffd98a',{f:'Anton',a:cl((t-a)/.12),esc:entra(a,.2),borde:14,halo:'rgba(255,150,40,.8)'})}
      if(S.onda&&t>=M.llama){const a=T('agente',0)&&T('se llama agente'),b=T('proactivo');if(t>=a+.3)g('AGENTE',520,1330,220,CREMA,{esc:entra(a+.3),borde:26,halo:'rgba(0,0,0,.7)'});if(t>=b)g('PROACTIVO',520,1560,246,ORO,{esc:entra(b),borde:28,halo:'rgba(120,40,0,.8)'})}
      if(S.diez){const a=S.a+.1,b=M.mitad;if(t<b)g('10 OFERTAS',520,400,196,CREMA,{esc:entra(a),halo:'rgba(255,170,40,.6)'});else g('5 SOBRABAN',520,400,190,ROJO,{esc:entra(b),halo:'rgba(255,30,30,.6)'});g('ProactiveBench · ICLR 2025',520,1560,46,'rgba(255,241,214,.8)',{f:'Barlow'})}
      c.restore();
    }};
}
