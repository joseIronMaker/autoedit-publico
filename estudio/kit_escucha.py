"""Oye una mezcla terminada contra su guion buscando cortes, palabras comidas y saltos.

python estudio/kit_escucha.py <final.mp4|mezcla.wav> <guion.txt>

Gemini oye el audio por ventanas de unos 30 s, y la palabra que cae justo en una frontera (0:30, 1:00, 1:30…) la oye
«partida por un silencio» aunque esté entera. Medido el 30-nov-2026 en el curso de agentes: cinco tomas distintas de la
clase 7 marcaban fallos siempre en 0:30, 1:00 y 1:30. Con los primeros 15 s recortados, esos fallos desaparecían (2 de 2),
y dos silencios de 0.25 s metidos a propósito a media palabra se seguían oyendo en su sitio nuevo (2 de 2).
OJO: poner silencio DELANTE no sirve como prueba: con 15 s mudos al principio Gemini no oyó ni los defectos fabricados.
Por eso se oye DOS veces: tal cual y sin los primeros 15 s, que deja cada frontera a media ventana. Un fallo real
está en el audio y sale en las dos. Se DESCARTA solo lo que cae en una frontera de 30 s (±2.5 s) de su pasada y la otra
no confirma; lo demás cuenta como siempre (una sola pasada también perdió un defecto fabricado de dos, así que exigir las
dos para todo dejaría pasar fallos reales). Lo descartado se reporta aparte, en `descartado_por_frontera`.
"""
import json, pathlib, subprocess, sys, tempfile, time
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from config import CFG, cliente
from google.genai import types

RECORRE, TOLERA = 15.0, 2.5
PIDE = ('\nEscucha el audio entero. Busca SOLO fallos técnicos: palabras cortadas o comidas, sílabas partidas por un silencio, '
        'frases interrumpidas, saltos, clics, música que tape la voz. Las pausas entre frases son deliberadas y no son fallos. '
        'Solo JSON: {"cortes":[{"t":"mm:ss","que":""}],"tapa_la_voz":[{"t":"mm:ss","que":""}],"limpio":true/false}')
c = cliente()
g = pathlib.Path(sys.argv[2]).read_text(encoding="utf-8")


def oye(ruta, aviso=""):
    f = c.files.upload(file=ruta)
    while f.state and f.state.name == "PROCESSING":
        time.sleep(3); f = c.files.get(name=f.name)
    r = c.models.generate_content(model=CFG["critica"], contents=[f, "Guion:\n" + g + aviso + PIDE],
                                  config=types.GenerateContentConfig(response_mime_type="application/json"))
    d = json.loads(r.text)
    return {k: [x for x in d.get(k, []) if isinstance(x, dict)] for k in ("cortes", "tapa_la_voz")}


def frontera(t):
    k = round(t / 30)
    return k >= 1 and abs(t - 30 * k) <= TOLERA


def seg(t):
    try:
        partes = [float(p) for p in str(t).strip().split(":")]
        return partes[0] * 60 + partes[1] if len(partes) == 2 else partes[0]
    except (ValueError, IndexError):
        return None


A = oye(sys.argv[1])
ffmpeg = pathlib.Path(sys.executable).parent / "ffmpeg"
with tempfile.TemporaryDirectory() as tmp:
    b = pathlib.Path(tmp) / "recorrida.wav"
    subprocess.run([str(ffmpeg) if ffmpeg.exists() else "ffmpeg", "-y", "-v", "error", "-i", sys.argv[1], "-vn",
                    "-af", f"atrim=start={RECORRE},asetpts=PTS-STARTPTS", str(b)], check=True)
    B = oye(str(b), f"\n(Este audio empieza a los {RECORRE:.0f} s de la grabación, a media frase: que falte el principio del "
                    "guion NO es un fallo; no lo reportes. Los tiempos que des son de este audio.)")
en_b = [seg(x["t"]) for k in B for x in B[k]]
en_b = [t + RECORRE for t in en_b if t is not None and t > 1.0]
salida, sueltos = {"cortes": [], "tapa_la_voz": []}, []
for k in A:
    for x in A[k]:
        t = seg(x["t"])
        if t is None or not frontera(t) or any(abs(t - u) <= TOLERA for u in en_b):
            salida[k].append(x)
        else:
            sueltos.append({**x, "pasada": "tal cual"})
en_a = [seg(x["t"]) for k in A for x in A[k]]
for k in B:
    for x in B[k]:
        t = seg(x["t"])
        if t is not None and t > 1.0 and frontera(t) and not any(abs(t + RECORRE - u) <= TOLERA for u in en_a if u is not None):
            m, s = divmod(t + RECORRE, 60)
            sueltos.append({**x, "t": f"{int(m):02d}:{s:04.1f}", "pasada": f"sin los primeros {RECORRE:.0f} s"})
salida["limpio"] = not (salida["cortes"] or salida["tapa_la_voz"])
salida["descartado_por_frontera"] = sueltos
print(pathlib.Path(sys.argv[1]).parent.name, json.dumps(salida, ensure_ascii=False)[:1400])
