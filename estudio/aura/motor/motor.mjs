// node motor.mjs tira  p01 salida/x.jpg 1 2.5 4 …     hoja de contacto
// node motor.mjs video p01 salida/x.mp4 [desde_s hasta_s] [sub]   render final con desenfoque de movimiento
import http from 'http'; import os from 'os'; import fs from 'fs'; import path from 'path'; import {spawn, execFileSync} from 'child_process'; import {build} from 'esbuild';
const [, , modo, pieza, salida, ...resto] = process.argv; const AQ = import.meta.dirname, W = 1080, H = 1920, fps = 30;
const FF = path.resolve(AQ, '../../../.venv/bin/ffmpeg');
const js = (await build({entryPoints: [AQ + '/src/pagina.js'], bundle: true, write: false, format: 'iife', loader: {'.json': 'json'}, alias: {PIEZA: `${AQ}/src/${pieza}/pieza.js`}, logLevel: 'error'})).outputFiles[0].text;
const dur = fs.existsSync(`${AQ}/src/${pieza}/duracion.json`) ? JSON.parse(fs.readFileSync(`${AQ}/src/${pieza}/duracion.json`)).dur : 10;
let job, ff, sig = 0; const cola = new Map();
if (modo === 'tira') job = {modo, W, H, fps, sub: 1, obt: .5, t: resto.map(Number)};
else { const [a = 0, b = dur, s = 6] = resto.map(Number); job = {modo, W, H, fps, sub: s, obt: .55, desde: Math.round(a * fps), hasta: Math.round(b * fps)};
  ff = spawn(FF, ['-y', '-v', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(fps), '-i', '-', '-vf', 'scale=in_range=full:in_color_matrix=bt601:out_range=tv:out_color_matrix=bt709,format=yuv420p',
    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '17', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-movflags', '+faststart', salida], {stdio: ['pipe', 'inherit', 'inherit']}); }
job.va = process.env.VA || 'eco';
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'aura-tira-')); const puerto = 8800 + Math.floor(Math.random() * 150); let pid;
const cierra = ok => { try { execFileSync('powershell.exe', ['-NoProfile', '-Command', `Stop-Process -Id ${pid} -Force; $c="$env:TEMP\\motor-aura-${puerto}"; foreach($i in 1..12){Start-Sleep -Milliseconds 600; Remove-Item -LiteralPath $c -Recurse -Force -ErrorAction SilentlyContinue; if(-not (Test-Path -LiteralPath $c)){break}}`], {stdio: 'ignore'}); } catch {} process.exit(ok ? 0 : 1); };
const srv = http.createServer((q, r) => { const D = []; q.on('data', d => D.push(d)).on('end', async () => { const b = Buffer.concat(D);
  if (q.url === '/job') return r.end(JSON.stringify(job));
  if (q.url === '/m.js') { r.setHeader('content-type', 'text/javascript'); return r.end(js); }
  if (q.url.startsWith('/fuentes/')) return r.end(fs.readFileSync(`${AQ}/fuentes/${path.basename(q.url)}`));
  if (q.url.startsWith('/cuadros/')) { const f = path.normalize(`${AQ}${q.url}`); if (!f.startsWith(AQ + '/cuadros/') || !fs.existsSync(f)) { r.statusCode = 404; return r.end(); } return r.end(fs.readFileSync(f)); }
  if (q.url === '/log') { console.log(b.toString().slice(0, 1500)); return r.end(); }
  if (q.url.startsWith('/c/')) { const i = +q.url.slice(3);
    if (modo === 'tira') fs.writeFileSync(`${tmp}/${String(i).padStart(3, '0')}.jpg`, b);
    else { cola.set(i, b); while (cola.has(sig)) { const x = cola.get(sig); cola.delete(sig++); if (!ff.stdin.write(x)) await new Promise(s => ff.stdin.once('drain', s)); } }
    return r.end(); }
  if (q.url === '/fin') { r.end(); const ok = b.toString() === 'ok';
    if (modo === 'tira' && ok) { const n = job.t.length, col = Math.min(n, +(process.env.COL || 6)), an = +(process.env.ANCHO || 320);
      execFileSync(FF, ['-y', '-v', 'error', '-i', `${tmp}/%03d.jpg`, '-vf', `scale=${an}:-2,tile=${col}x${Math.ceil(n / col)}:padding=6`, '-frames:v', '1', '-q:v', '3', salida]); }
    if (ff) { ff.stdin.end(); await new Promise(s => ff.on('close', s)); }
    fs.rmSync(tmp, {recursive: true, force: true}); return cierra(ok); }
  r.setHeader('content-type', 'text/html'); r.end('<!doctype html><meta charset=utf-8><body><script src="/m.js"></script>'); }); });
srv.listen(puerto, () => {
  const args = ['--headless=new', '--no-first-run', '--force_high_performance_gpu', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', `http://localhost:${puerto}/`].map(x => `"${x}"`).join(',');
  pid = +execFileSync('powershell.exe', ['-NoProfile', '-Command', `$d="$env:TEMP\\motor-aura-${puerto}"; $p=Start-Process "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe" -PassThru -ArgumentList "--user-data-dir=$d",${args}; $p.Id`]).toString().trim(); });
setTimeout(() => { console.log('LÍMITE DE TIEMPO'); cierra(false); }, +(process.env.LIMITE || 100) * 1000);
