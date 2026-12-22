// Herramientas comunes de la serie: tiempos, curvas, ruido y materiales con aura.
export const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), mez=(a,b,k)=>a+(b-a)*k, paso=(a,b,x)=>cl((x-a)/(b-a));
export const suave=x=>{x=cl(x);return x*x*(3-2*x)}, outExpo=x=>x>=1?1:1-2**(-10*cl(x)), inExpo=x=>x<=0?0:2**(10*cl(x)-10), outBack=(x,s=1.7)=>{x=cl(x)-1;return 1+(s+1)*x*x*x+s*x*x};
export const inOut=x=>{x=cl(x);return x<.5?8*x**4:1-(-2*x+2)**4/2};
export const az=(i,k=0)=>{const x=Math.sin(i*127.1+k*311.7+17.3)*43758.5453;return x-Math.floor(x)};
export const pulso=(t,t0,d)=>t<t0?0:Math.exp(-(t-t0)/d);
const n=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'');
export function reloj(W){const N=W.map(w=>n(w.w));return (f,fin=false)=>{const q=f.split(' ').map(n).filter(Boolean);for(let i=0;i<=N.length-q.length;i++)if(q.every((x,j)=>N[i+j]===x))return fin?W[i+q.length-1].e:W[i].s;throw new Error('no está: '+f)}}
export const GLSL_RUIDO=`
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.1;a*=.5;}return s;}`;
