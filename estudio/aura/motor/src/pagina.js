// Corre dentro del Chrome de Windows (GPU real). Pide un trabajo al servidor, dibuja y devuelve cuadros.
import * as THREE from 'three';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
import {crea, FUENTES} from 'PIEZA';

const di = m => fetch('/log', {method: 'POST', body: String(m)});
const VS = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';

async function principal() {
  const job = await (await fetch('/job')).json();
  const {W, H, fps, sub, obt} = job;
  for (const [n, a, o] of FUENTES) { const f = new FontFace(n, `url(/fuentes/${a})`, o || {}); await f.load(); document.fonts.add(f); }
  const r = new THREE.WebGLRenderer({antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance'});
  r.setPixelRatio(1); r.setSize(W, H, false);
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.NoToneMapping;
  const gl = r.getContext(), e = gl.getExtension('WEBGL_debug_renderer_info');
  await di('GPU ' + (e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : '?'));
  const pieza = await crea({THREE, r, W, H, va: job.va});
  const HF = {type: THREE.HalfFloatType, depthBuffer: false};
  const esc = new THREE.WebGLRenderTarget(W, H, {type: THREE.HalfFloatType, samples: 4});
  const acu = new THREE.WebGLRenderTarget(W, H, {type: THREE.FloatType, depthBuffer: false});
  const suma = new FullScreenQuad(new THREE.ShaderMaterial({uniforms: {t: {value: esc.texture}, k: {value: 1}}, vertexShader: VS,
    fragmentShader: 'uniform sampler2D t;uniform float k;varying vec2 u;void main(){gl_FragColor=vec4(min(texture2D(t,u).rgb,vec3(60.))*k,1.);}',
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation, depthTest: false, depthWrite: false}));
  const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), .6, .75, .8);
  const fin = new FullScreenQuad(new THREE.ShaderMaterial({uniforms: {
      t: {value: acu.texture}, tiempo: {value: 0}, expo: {value: 1}, vin: {value: 1}, grano: {value: .035}, ab: {value: .0012}, neg: {value: 0}, blanco: {value: 0}, sat: {value: 1}},
    vertexShader: VS, fragmentShader: `
    uniform sampler2D t;uniform float tiempo,expo,vin,grano,ab,neg,blanco,sat;varying vec2 u;
    float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
    vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
    void main(){vec2 c=u-.5;vec2 d=c*dot(c,c)*ab*40.;
      vec3 a=vec3(texture2D(t,u+d).r,texture2D(t,u).g,texture2D(t,u-d).b)*expo;
      a*=mix(1.,smoothstep(1.02,.22,length(c*vec2(1.15,.92))),vin*.75);
      a=aces(a*.82);float l=dot(a,vec3(.2126,.7152,.0722));a=mix(vec3(l),a,sat);
      a=pow(a,vec3(1./2.2));
      float g=h(gl_FragCoord.xy+fract(tiempo*7.13)*917.)+h(gl_FragCoord.xy*1.37+fract(tiempo*3.7)*533.)-1.;
      a+=g*grano*(1.1-.6*l);a=mix(a,1.-a,neg);a=mix(a,vec3(1.),blanco);gl_FragColor=vec4(a,1.);}`, depthTest: false}));
  const lienzo = new OffscreenCanvas(W, H), cx = lienzo.getContext('2d', {willReadFrequently: false});

  const cuadro = async (t, n) => {
    await pieza.prepara?.(t);
    r.setRenderTarget(acu); r.setClearColor(0, 1); r.clear();
    for (let k = 0; k < n; k++) {
      const p = pieza.dibuja(Math.max(0, t + (n > 1 ? (k / n - .5) * obt / fps : 0)));
      r.setRenderTarget(esc); r.setClearColor(0, 1); r.clear(); r.render(pieza.escena, pieza.camara);
      suma.material.uniforms.k.value = 1 / n; r.autoClear = false; r.setRenderTarget(acu); suma.render(r); r.autoClear = true;
      if (k === n - 1) {
        bloom.strength = p.bloom ?? .6; bloom.radius = p.radio ?? .75; bloom.threshold = p.umbral ?? .8;
        for (const q of ['expo', 'vin', 'grano', 'ab', 'neg', 'blanco', 'sat']) if (p[q] !== undefined) fin.material.uniforms[q].value = p[q];
      }
    }
    r.autoClear = false; bloom.render(r, null, acu, 0, false); r.autoClear = true;
    fin.material.uniforms.tiempo.value = t; r.setRenderTarget(null); fin.render(r);
    cx.drawImage(r.domElement, 0, 0); pieza.encima?.(cx, t);
  };
  const manda = async (i, q) => { const b = await lienzo.convertToBlob({type: 'image/jpeg', quality: q}); for (let k = 0; ; k++) { try { return await fetch('/c/' + i, {method: 'POST', body: b}); } catch (e) { if (k > 5) throw e; await new Promise(s => setTimeout(s, 80 * (k + 1))); } } };
  const t0 = performance.now();
  if (job.modo === 'tira') for (let i = 0; i < job.t.length; i++) { await cuadro(job.t[i], job.sub); await manda(i, .92); }
  else { const vivos = new Set();
    for (let i = job.desde; i < job.hasta; i++) { await cuadro(i / fps, sub); const p = manda(i - job.desde, .97).then(() => vivos.delete(p)); vivos.add(p); if (vivos.size >= 6) await Promise.race(vivos); }
    await Promise.all(vivos); }
  await di(`dibujado en ${((performance.now() - t0) / 1000).toFixed(1)} s`);
}
principal().then(() => fetch('/fin', {method: 'POST', body: 'ok'})).catch(e => di('ERROR ' + (e.stack || e)).then(() => fetch('/fin', {method: 'POST', body: 'mal'})));
