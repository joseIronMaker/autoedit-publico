import sys,pathlib,json
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0,str(__import__("pathlib").Path(__file__).resolve().parents[1]))
from config import CFG,cliente
from google.genai import types
O=pathlib.Path(__file__).parent/"musica"; O.mkdir(exist_ok=True); c=cliente()
N=" 2 minutes. Strictly instrumental: no voice, no choir words, no vocal samples, no producer tag, no speech, no singing."
P={"mente":"Psychological horror film score, 60 BPM. Detuned music box, icy bowed glass, sub-bass breathing drone, sudden dead silences, a slow broken lullaby that becomes too perfect and pretty near the end. Minimal, clinical, terrifying."+N,
"rendija":"Prison escape thriller score, 120 BPM. Muted ticking pulse, plucked low strings ostinato, metallic pipe percussion, layers joining one by one until a massive driving hybrid orchestral climax at 45 seconds, then collapse to a lonely pulse."+N,
"trato":"Slow dark mafia noir score, 70 BPM. Upright bass, brushed drums, smoky muted trumpet, low cello, heavy sub hits, a sinister waltz feeling, luxurious and dangerous."+N,
"d240":"Interrogation room thriller score, 90 BPM. Dry clock ticks, low piano notes struck hard, tense high string harmonics, heartbeat kick, growing pressure, huge low impact after 40 seconds, cold ending."+N,
"paz":"Epic war score, 100 BPM. Gigantic taiko drums, distorted low brass, war horns, frantic strings in the first 50 seconds; then everything stops and a noble solo cello with warm strings opens like dawn, building to a majestic peaceful ending."+N,
"martes":"Elegant spy noir score, 105 BPM. Plucked double bass, tremolo surf guitar, vibraphone, brushed snare, rain-like textures, seductive tension, a cold sting hit in the middle, ironic quiet ending."+N,
"raul":"Emotional cinematic score, 96 BPM. Anxious ticking pizzicato and nervous piano for the first 40 seconds, a rush of running strings, then a tender warm piano and strings release full of love, gentle ending."+N}
def f(k):
    t=O/f"{k}.mp3"
    if t.exists(): return k,"ya"
    for i in range(3):
        r=c.models.generate_content(model=CFG["musica"],contents=P[k],config=types.GenerateContentConfig(response_modalities=["AUDIO"]))
        pa=(r.candidates[0].content.parts if r.candidates and r.candidates[0].content else None) or []
        d=next((p.inline_data.data for p in pa if getattr(p,"inline_data",None) and p.inline_data.data),None)
        if not d: continue
        t.write_bytes(d); a=c.files.upload(file=str(t))
        q=c.models.generate_content(model=CFG["critica"],contents=[a,'Escucha entera. Solo JSON: {"voces":[{"desde":"mm:ss","hasta":"mm:ss","que":""}],"estilo":"","bpm":0,"momentos":[{"t":"mm:ss","que":"golpe, subida, caída, silencio, cambio"}],"dura":"mm:ss"}. En voces pon SOLO habla, sílabas, firmas de productor o canto.'],config=types.GenerateContentConfig(response_mime_type="application/json"))
        (O/f"{k}.json").write_text(q.text)
        if not json.loads(q.text).get("voces"): return k,i,q.text[:700]
    return k,"CON VOCES o vacía"
if __name__=="__main__":
    with ThreadPoolExecutor(4) as x:
        for a in [x.submit(f,k) for k in (sys.argv[1:] or P)]:
            try: print(*a.result(),flush=True)
            except Exception as e: print("ERR",str(e)[:300],flush=True)
