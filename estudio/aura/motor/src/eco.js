// Motor de la serie: imágenes fijas → película. Cada pieza trae su lista de planos (P), sus golpes y lo que se dibuja encima.
import * as K from './kit.js';
export const {cl,mez,paso,suave,outExpo,inExpo,outBack,inOut,az,pulso}=K;export {K};
export const FUENTES=[['Anton','Anton.ttf'],['Barlow','Barlow.ttf'],['SerifI','InstrumentSerif-Italic.ttf'],['Mono','JetBrainsMono.ttf',{weight:'100 800'}]];
const FS=`
uniform sampler2D tex,dep,txt;uniform float modo,z,rot,viento,nube,hor,tt,loco,luz,frio,aros[3],irisA,parp,txtA,onda,rayos,lineas,bri;uniform float borra,rojo,humo;uniform vec2 c,par,sac;uniform vec3 fijo,halo,iris,rayoC;uniform vec4 baila;uniform vec2 bailaA;varying vec2 u;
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
 if(borra>0.){float n=fbm(p*vec2(5.,9.))*.75+h21(floor(p*vec2(108.,192.)))*.25;float k=borra*1.15;l*=smoothstep(k-.02,k+.02,n);l+=vec3(3.,.5,.08)*smoothstep(.05,.0,abs(n-k-.02))*step(.01,borra)*(1.-step(1.,borra));}
 if(humo>0.){vec2 hp=p*vec2(2.2,3.4);float w1=fbm(hp+vec2(tt*.05,tt*.16));float h1=fbm(hp*1.6+vec2(w1*1.8-tt*.07,tt*.24+w1));float hs=smoothstep(.42,.95,h1)*smoothstep(1.05,.15,p.y);l+=humo*vec3(.62,.58,.5)*hs*(1.-.75*m);}
 l=mix(l,l*vec3(1.35,.42,.34),rojo);
 gl_FragColor=vec4(max(l,0.)*bri,1.);}`;
export const pinta=c=>(tx,x,y,s,co,o={})=>{c.save();c.translate(x,y);c.rotate(o.rot||0);const e=o.esc??1;c.scale(e,e);c.globalAlpha=o.a??1;c.font=`${s}px ${o.f||'Anton'}`;c.textAlign=o.al||'center';c.textBaseline='alphabetic';if(o.borde){c.lineJoin='round';c.lineWidth=o.borde;c.strokeStyle=o.cb||'#07050c';c.strokeText(tx,0,0)}if(o.halo){c.shadowColor=o.halo;c.shadowBlur=o.hb||50}c.fillStyle=co;c.fillText(tx,0,0);c.restore()};
export const entra=(t,a,d=.14)=>1+.32*(1-outExpo((t-a)/d));
/* Plano: {a,b,k:'video/imagen',z:[z0,z1],c:[[x,y],[x,y]],par:[x,y],viento,nube,hor,fijo:[x,y,r],halo:[x,y,r],iris:[x,y,r],pet,vp,brasa,polvo,colorB:[r,g,b],ease:0|1|2,luz,rot} */
export async function creaPieza({THREE,W,H,P,fx,encima,colorPet}){
  const escena=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,W/H,.05,100);cam.position.z=10;const C=h=>new THREE.Color(h),clip=false,M={habla:1e9};
  const textura=()=>{const t=new THREE.Texture();t.flipY=false;t.generateMipmaps=false;t.minFilter=t.magFilter=THREE.LinearFilter;t.colorSpace=THREE.NoColorSpace;return t};
  const baja=async u=>{for(let i=0;i<6;i++){try{const q=await fetch('/cuadros/'+u);if(q.ok)return await createImageBitmap(await q.blob(),{colorSpaceConversion:'none'})}catch{}await new Promise(s=>setTimeout(s,60*(i+1)))}throw new Error('falta '+u)};
  const fijas={};for(const k of [...new Set(P.flatMap(p=>[p.k,...(p.extra||[])]))]){const a=textura(),b=textura();a.image=await baja(k+'.jpg');b.image=await baja(k+'_d.png');a.needsUpdate=b.needsUpdate=true;fijas[k]=[a,b]}
  const vacio=new THREE.DataTexture(new Uint8Array(4),1,1);vacio.needsUpdate=true;
  const U={};for(const [k,v] of Object.entries({tex:null,dep:null,txt:vacio,modo:1,z:1,rot:0,viento:0,nube:0,hor:.5,tt:0,loco:0,luz:1,frio:0,aros:[0,0,0],irisA:0,parp:0,txtA:0,onda:0,rayos:0,lineas:0,bri:1,borra:0,rojo:0,humo:0,c:new THREE.Vector2(.5,.5),par:new THREE.Vector2(),sac:new THREE.Vector2(),fijo:new THREE.Vector3(.5,.5,.1),halo:new THREE.Vector3(),iris:new THREE.Vector3(),rayoC:new THREE.Vector3(.5,.5,0),baila:new THREE.Vector4(),bailaA:new THREE.Vector2()}))U[k]={value:v};
  const fondo=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:U,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,.9999,1.);}',fragmentShader:FS,depthTest:false,depthWrite:false}));fondo.frustumCulled=false;fondo.renderOrder=-10;escena.add(fondo);
  // ---- pétalos y brasas
  const forma=new THREE.PlaneGeometry(1,1.7,4,6);{const p=forma.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)/.85,x=p.getX(i);const an=Math.sqrt(Math.max(0,1-y*y))*(.72+.28*y);p.setXYZ(i,x*an,y*.85,.28*(x*x*2+y*y*.7))}forma.computeVertexNormals()}
  const nP=90,pet=new THREE.InstancedMesh(forma,new THREE.ShaderMaterial({side:THREE.DoubleSide,vertexShader:'varying vec3 n;varying vec2 v;varying float k;void main(){v=uv;n=normalize(mat3(modelViewMatrix)*mat3(instanceMatrix)*normal);k=fract(instanceMatrix[3].x*3.1);vec4 w=modelViewMatrix*instanceMatrix*vec4(position,1.);gl_Position=projectionMatrix*w;}',
    uniforms:{bri:U.bri},fragmentShader:'uniform float bri;varying vec3 n;varying vec2 v;varying float k;void main(){float l=.45+.75*abs(n.z);vec3 c=bri*mix(vec3(1.5,.32,.02),vec3(1.95,.58,.03),v.y);c*=l*(.8+.2*step(.5,fract(v.x*3.+.2)));gl_FragColor=vec4(c,1.);}'}),nP);pet.frustumCulled=false;escena.add(pet);
  const o3=new THREE.Object3D();
  const nB=260,gb=new THREE.BufferGeometry();gb.setAttribute('position',new THREE.BufferAttribute(new Float32Array(nB*3),3));gb.setAttribute('s',new THREE.BufferAttribute(new Float32Array(nB),1));
  const bra=new THREE.Points(gb,new THREE.ShaderMaterial({uniforms:{co:{value:C(0xffffff)}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:'attribute float s;varying float a;void main(){vec4 w=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*w;gl_PointSize=s*90./-w.z;a=s;}',fragmentShader:'uniform vec3 co;varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(co*exp(-d*d*26.),1.);}'}));bra.frustumCulled=false;escena.add(bra);

  let S=P[0];
  return {escena,camara:cam,U,THREE,
    dibuja(t){
      S=P[0];for(const p of P)if(t>=p.a-1e-6)S=p;const x=cl((t-S.a)/(S.b-S.a)),d=t-S.a,e=S.ease===1?outExpo(x*.8)/outExpo(.8):S.ease===2?mez(x*.35,inExpo(x),.75):suave(x)*.45+x*.55;
      const o={expo:1,vin:.75,bloom:.22,radio:.6,umbral:1.7,neg:0,blanco:0,sat:1.05,ab:.0004,grano:.03,golpe:0,sac:0,tex:S.k};
      U.tt.value=S.hielo?0:t;U.luz.value=S.luz||1;U.bri.value=1;U.frio.value=S.frio||0;U.lineas.value=0;U.onda.value=0;U.rayos.value=S.rayos||0;U.aros.value=[0,0,0];U.irisA.value=S.iris?1:0;U.borra.value=0;U.rojo.value=S.rojo||0;U.humo.value=S.humo||0;U.loco.value=S.loco||0;
      U.fijo.value.set(...(S.fijo||[.5,.5,.001]));U.halo.value.set(...(S.halo||[0,0,0]));U.iris.value.set(...(S.iris||[0,0,0]));U.viento.value=S.viento||0;U.nube.value=S.nube||0;U.hor.value=S.hor||.5;U.baila.value.set(...(S.baila||[0,0,0,0]));U.rayoC.value.set(...(S.rayoC||[.5,.42]),0);
      let z=mez(S.z[0],S.z[1],e),cx=mez(S.c[0][0],S.c[1][0],e),cy=mez(S.c[0][1],S.c[1][1],e);const pr=S.par||[.02,-.01];U.par.value.set(pr[0]*(x*2-1),pr[1]*(x*2-1));
      let rot=(S.rot||0)*(x*2-1)+.005*Math.sin(t*.8);
      Object.assign(o,fx({t,d,x,S,U,o})||{});
      U.tex.value=fijas[o.tex][0];U.dep.value=fijas[o.tex][1];
      z*=1+o.golpe;const sh=o.sac;U.sac.value.set((az(Math.floor(t*30),1)-.5)*sh*2,(az(Math.floor(t*30),2)-.5)*sh*1.4);
      const mg=.5/z;cx=cl(cx,mg*.97,1-mg*.97);cy=cl(cy,mg*.97,1-mg*.97);U.z.value=z;U.rot.value=rot;U.c.value.set(cx,cy);
      // pétalos y brasas
      const pp=clip?0:S.pet||0,vp=S.vp||1;pet.count=Math.round(nP*pp);const boom=S.estalla&&t>M.habla?1:0;
      for(let i=0;i<pet.count;i++){const zz=-3+9.2*az(i,1)**1.6,esc=(10-zz)/10,an=3.6*esc,al=6.4*esc,v=vp*(.35+.5*az(i,4));let X=((az(i,2)*an+v*t*.55)%an)-an/2,Y=al/2-((az(i,3)*al+v*t*(S.cae?.7:.28)+.3*Math.sin(t*1.6+i))%al);if(boom||S.onda){const k=boom?t-M.habla:d+.5,A=az(i,7)*6.283,R=outExpo(k/1.6)*3.2*esc*(.4+.9*az(i,8));X=mez(X,Math.cos(A)*R,.75);Y=mez(Y,Math.sin(A)*R*1.5,.75)}
        o3.position.set(X,Y,zz);o3.rotation.set(t*(1+2*az(i,5))*Math.min(vp,2)+i,t*(.8+az(i,6)*2)+i*2,i+t*.7);o3.scale.setScalar(.055+.075*az(i,9));o3.updateMatrix();pet.setMatrixAt(i,o3.matrix)}pet.instanceMatrix.needsUpdate=true;
      // brasas o polvo
      const br=clip?0:S.polvo?.5:S.brasa??(pp?.55:0);gb.setDrawRange(0,Math.round(nB*br));bra.material.uniforms.co.value.set(...(S.colorB||(S.polvo?[.55,.42,.2]:[1.9,.7,.12])).map(v=>v*U.bri.value));{const a=gb.attributes.position,s=gb.attributes.s;const v=S.polvo?.12:.5;for(let i=0;i<nB*br;i++){const zz=-4+10*az(i,11),esc=(10-zz)/10;a.setXYZ(i,(((az(i,12)+t*v*.12*(.5+az(i,15)))%1)-.5)*3.6*esc+.1*Math.sin(t*1.3+i),(((az(i,13)+t*v*.2*(.4+az(i,14)))%1)-.5)*6*esc,zz);s.setX(i,(S.polvo?.6:.5)+1.1*az(i,16)**3)}a.needsUpdate=s.needsUpdate=true}

      return o;
    },
    encima(c,t){c.save();encima({c,t,S,g:pinta(c),W,H});c.restore()}};
}
// ---- letreros comunes de la serie
export const COL={crema:'#fff1d6',oro:'#ffc64a',rojo:'#ff4a3a',agua:'#3fe6d6',blanco:'#ffffff'};
let med;const cabe=(tx,s,max=850)=>{med??=new OffscreenCanvas(8,8).getContext('2d');med.font=`${s}px Anton`;const w=med.measureText(tx).width;return w>max?s*max/w:s};
export function grande(g,t,a,tx,y,s,co,o={}){if(t<a||t>(o.hasta??1e9))return;s=cabe(tx,s,o.rot?820:850);g(tx,o.x??520,y,s,co,{esc:entra(t,a,o.d||.14),borde:o.borde??24,halo:o.halo||'rgba(0,0,0,.75)',hb:o.hb||46,rot:o.rot||0,cb:o.cb,a:o.a})}
export function fuente(c,t,a,b,lineas,y=1520){if(t<a||t>b)return;const al=K.cl((t-a)/.4)*K.cl((b-t)/.3);c.save();c.globalAlpha=al;c.textAlign='center';c.font='46px Barlow';c.lineJoin='round';y=Math.min(y,1588-(lineas.length-1)*54);lineas.forEach((l,i)=>{c.lineWidth=10;c.strokeStyle='rgba(0,0,0,.75)';c.strokeText(l,520,y+i*54,860);c.fillStyle='rgba(255,241,214,.92)';c.fillText(l,520,y+i*54,860)});c.restore()}
export function cifras(c,tx,x,y,s,co,o={}){c.save();c.translate(x,y);const e=o.esc??1;c.scale(e,e);c.globalAlpha=o.a??1;c.font=`${s}px Anton`;c.textAlign='center';c.textBaseline='alphabetic';const w=s*.47,d=s*.26;let L=0;for(const h of tx)L+=/\d/.test(h)?w:d;let X=-L/2;for(const h of tx){const q=/\d/.test(h)?w:d;c.lineJoin='round';c.lineWidth=s*.09;c.strokeStyle='#07050c';c.strokeText(h,X+q/2,0);X+=q}X=-L/2;c.shadowColor=o.halo||'rgba(255,60,30,.8)';c.shadowBlur=o.hb??40;c.fillStyle=co;for(const h of tx){const q=/\d/.test(h)?w:d;c.fillText(h,X+q/2,0);X+=q}c.restore()}
export function parrafo(c,tx,x,y,w,s,k,co,f='Barlow',alto=1.28){c.save();c.font=`${s}px ${f}`;c.textAlign='left';c.textBaseline='alphabetic';c.fillStyle=co;const N=Math.floor(tx.length*K.cl(k));let l='',yy=y,n=0,fin=[x,y];for(const p of tx.split(' ')){const q=l?l+' '+p:p;if(c.measureText(q).width>w&&l){const v=l.slice(0,Math.max(0,N-n));c.fillText(v,x,yy);if(N>=n)fin=[x+c.measureText(v).width,yy];n+=l.length+1;l=p;yy+=s*alto}else l=q}const v=l.slice(0,Math.max(0,N-n));c.fillText(v,x,yy);if(N>=n)fin=[x+c.measureText(v).width,yy];c.restore();return fin}
// lista corta de planos: [t, imagen, z0, z1, x0, y0, x1, y1, {extra}]; cada plano dura hasta el siguiente
export const planos=(v,dur,L)=>L.map((l,i)=>({a:l[0],b:i+1<L.length?L[i+1][0]:dur+1,k:`${v}/${l[1]}`,z:[l[2],l[3]],c:[[l[4],l[5]],[l[6]??l[4],l[7]??l[5]]],par:[.028,-.018],viento:.2,brasa:.25,...(l[8]||{})}));
export function golpes(t,S,o,fuertes=[],neg=[]){o.golpe+=.04*K.pulso(t,S.a,.11);for(const h of fuertes){o.golpe+=.10*K.pulso(t,h,.12);o.sac+=.013*K.pulso(t,h,.25)}for(const h of neg)if(t>=h&&t<h+.05)o.neg=1}
export const apaga=(t,dur,U,a=1.5)=>{U.bri.value*=1-K.suave(K.paso(dur-a,dur-.3,t))};
