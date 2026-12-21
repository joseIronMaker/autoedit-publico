"""Una pista por capítulo de «Cálculo, el idioma del cambio», y comprobación de que no traiga voces.

Hermano de musica_lote.py (serie 1). Las pistas quedan en serie/musica/<id>.mp3, donde las busca `Mezcla.musica`.
Lyria mete voces aunque se le prohíba: cada pista se oye con Gemini y se reporta. Reanudable: no regenera lo que existe.
"""
import json, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))
from config import CFG, cliente
from google.genai import types
c = cliente()
out = pathlib.Path(__file__).parent / "musica"; out.mkdir(exist_ok=True)
# Primera tanda (30-nov-2026): con «no piano» Lyria igual metió piano en 7 de 12, y salieron lo-fi, afrobeat y R&B; una trajo
# 15 vocalizaciones y otra una firma de productor. Por eso el género y los instrumentos se nombran en positivo.
BASE = ("Strictly instrumental electronic music, 2 minutes. Synthesizers and drum machines ONLY: no acoustic instruments, "
        "no piano, no keys, no harp, no guitar, no strings. No voice, no vocal chops, no choir, no producer tag, no speech. "
        "Leave the midrange open for a narrator. ")
P = {
 "k01_instante": "Driving minimal electronic at 112 BPM, a steady motorik pulse like a car on a highway at night, warm analog bass, ticking hi-hats, a feeling of accelerating toward a precise point.",
 "k02_aquiles": "Playful minimal techno at 108 BPM, an analog synth arpeggio that repeats in ever smaller delay echoes, a light running drum-machine pulse, curious and clever.",
 "k03_recta": "Deep minimal techno at 96 BPM, TR-909 kick, sub bass, a slowly opening filter sweep on a single analog synth drone, sparse hi-hats, nocturnal and patient.",
 "k04_cuadrado": "Bright minimal techno at 110 BPM, clean square-wave synth blips locking into a tight grid, tidy and satisfying like tiles clicking into place.",
 "k05_engranes": "Mechanical minimal electronic at 116 BPM, interlocking clockwork rhythms, metallic ticks and a warm bass pushing forward, a motif that later runs in reverse.",
 "k06_e": "Hypnotic minimal techno at 112 BPM, TR-909 kick and hats, an acid TB-303 line that keeps adding notes on itself, layer over layer, metallic percussion.",
 "k07_integral": "Deep underwater minimal electronic at 92 BPM, submerged sub-bass pulse, distant sonar-like pings, slow tension and a sense of vast darkness.",
 "k08_rodillo": "Steady minimal techno at 104 BPM, TR-909 kick, a looping modular synth sequence that slowly accumulates, clean and mechanical.",
 "k09_luz": "Minimal techno at 110 BPM, TR-909 kick, an electric buzzing synth drone, a tiny metallic tick that keeps time, slow accumulation.",
 "k10_dardos": "Minimal techno at 118 BPM, random-sounding drum machine hits that slowly lock into a tight TR-909 groove, bleeps, clever and precise.",
 "k11_probabilidad": "Minimal techno at 104 BPM, TR-909 kick, a synth swell that rises and falls in a bell shape, filtered noise, calm and analytical.",
 "k12_cafe": "Minimal ambient techno at 94 BPM, soft TR-909 kick, analog synth drone that slowly cools and thins out, filtered noise like steam.",
 "k13_sismo": "Serious minimal electronic at 100 BPM, low rumbling bass swells, a steady swaying rhythm like a pendulum, restrained and respectful tension.",
 "k14_curva": "Tense minimal electronic at 106 BPM, a pulse that rises sharply, peaks, then eases and flattens out, city at night textures, hopeful at the end.",
 "k15_euler": "Minimal techno at 108 BPM, crackling digital static that slowly resolves into clean bright synth arpeggios, TR-909 pulse, sense of wonder.",
}
pedidas = set(sys.argv[1:])
for k, pr in P.items():
    if pedidas and k not in pedidas:
        continue
    f = out / f"{k}.mp3"
    # Hasta 4 intentos: una pista con voz, piano o fuera de la electrónica se aparta a _descartadas_calculo/ y se pide otra.
    # Las que ya existen y tienen su .json se respetan tal cual (k01 trae habla en 1:48 y se usa solo antes de 1:45).
    if f.exists() and (out / f"{k}.json").exists() and not pedidas:
        continue
    for intento in range(4):
        if not f.exists():
            r = c.models.generate_content(model=CFG["musica"], contents=BASE + pr, config=types.GenerateContentConfig(response_modalities=["AUDIO"]))
            cand = (r.candidates or [None])[0]   # Lyria a veces devuelve un candidato sin contenido (30-nov-2026: k08)
            for part in (cand.content.parts if cand and cand.content else None) or []:
                d = getattr(part, "inline_data", None)
                if d and d.data and str(d.mime_type or "").startswith("audio/"):
                    f.write_bytes(d.data); break
            if not f.exists():
                print(k, "SIN AUDIO, otra vez", flush=True); continue
        a = c.files.upload(file=str(f))
        q = c.models.generate_content(model=CFG["critica"], contents=[a, 'Escucha entera. Solo JSON: {"voces":[{"desde":"mm:ss","hasta":"mm:ss","que":""}],"estilo":"","piano":true/false,"electronica":true/false,"energia":"baja/media/alta"}. En voces pon SOLO habla, sílabas, firmas de productor o canto. electronica = true solo si TODO son sintetizadores y cajas de ritmo.'], config=types.GenerateContentConfig(response_mime_type="application/json"))
        (out / f"{k}.json").write_text(q.text, encoding="utf-8")
        d = json.loads(q.text)
        print(k, f"intento {intento + 1}", "voces:", len(d.get("voces", [])), d.get("voces", [])[:2], "| piano:", d.get("piano"), "| electrónica:", d.get("electronica"), "|", d.get("estilo", "")[:60], flush=True)
        if not d.get("voces") and not d.get("piano") and d.get("electronica"):
            break
        dest = out / "_descartadas_calculo"; dest.mkdir(exist_ok=True); n = len(list(dest.glob(f"{k}*.mp3")))
        f.rename(dest / f"{k}_{n + 1}.mp3"); (out / f"{k}.json").rename(dest / f"{k}_{n + 1}.json")
    else:
        print(k, "SIN PISTA LIMPIA tras 4 intentos", flush=True)
print("MUSICA FIN")
