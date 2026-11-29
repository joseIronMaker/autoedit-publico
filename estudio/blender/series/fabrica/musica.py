"""Cama de la serie «La fábrica sin luz» con Lyria, verificada por Argon (Lyria cuela voces aunque se le prohíba). Hasta 4 intentos.

    PATH=.venv/bin:$PATH .venv/bin/python estudio/blender/piezas/fabrica/musica.py
"""
import json, pathlib, sys, time
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[3]))
from config import CFG, cliente
from google.genai import types
c = cliente()
out = pathlib.Path(__file__).resolve().parents[3] / "serie" / "musica"
k = "fabrica"
P = ("Dark industrial electronic, 2 minutes, 112 BPM. A heavy mechanical four-on-the-floor pulse like a factory line, metallic percussion hits, "
     "a low growling bass sequence, cold glassy synth stabs that repeat and slowly build, occasional pneumatic hiss. Driving, precise, tense, "
     "nocturnal; it opens up in the last third with a wide sustained synth chord. Modern and electronic only. Leave the midrange open for a narrator. "
     "Strictly instrumental: no voice, no vocal samples, no choir, no producer tag, no speech, no singing, no piano, no orchestra, no strings.")
for i in range(1, 5):
    try:
        r = c.models.generate_content(model=CFG["musica"], contents=P, config=types.GenerateContentConfig(response_modalities=["AUDIO"]))
        partes = (r.candidates[0].content.parts if r.candidates and r.candidates[0].content else None) or []
        datos = next((p.inline_data.data for p in partes if getattr(p, "inline_data", None) and p.inline_data.data), None)
        if not datos:
            print(i, "sin audio", flush=True); time.sleep(5); continue
        t = out / f"_{k}.mp3"; t.write_bytes(datos)
        a = c.files.upload(file=str(t))
        while a.state and a.state.name == "PROCESSING":
            time.sleep(2); a = c.files.get(name=a.name)
        q = c.models.generate_content(model=CFG["critica"], contents=[a, 'Escucha entera. Solo JSON: {"voces":[{"desde":"mm:ss","hasta":"mm:ss","que":""}],"estilo":"","bpm_aprox":0,"piano":true/false,"orquesta":true/false,"tiene_pulso":true/false}. En voces pon SOLO habla, sílabas, firmas de productor o canto.'], config=types.GenerateContentConfig(response_mime_type="application/json"))
        d = json.loads(q.text)
        malo = d.get("voces") or d.get("piano") or d.get("orquesta") or not d.get("tiene_pulso", True)
        print(i, "RECHAZADA" if malo else "LIMPIA", json.dumps(d, ensure_ascii=False)[:230], flush=True)
        if not malo:
            t.replace(out / f"{k}.mp3"); (out / f"{k}.json").write_text(q.text, encoding="utf-8"); sys.exit(0)
    except Exception as e:
        print(i, "error", str(e)[:160], flush=True); time.sleep(8)
sys.exit("SIN PISTA LIMPIA")
