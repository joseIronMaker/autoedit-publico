import sys,pathlib,json
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0,str(__import__("pathlib").Path(__file__).resolve().parents[2]))
from config import CFG,cliente
from google.genai import types
O=pathlib.Path(__file__).parent/"musica"; c=cliente()
N=" Strictly instrumental: no voice, no choir words, no vocal samples, no producer tag, no speech, no singing."
P={"a":"Dark cinematic electronic, 80 BPM, 2 minutes. Deep sub-bass drone, slow menacing 808 pulse, distorted low synth brass swells, sparse huge reverberant drum hits, tense restrained energy like a silent warrior before battle. Minimal, heavy, wide stereo."+N,
"b":"Slowed dark phonk instrumental, atmospheric, 2 minutes. Heavy distorted sub 808, distant bell melody in minor key, vinyl darkness, long reverb tails, cold and powerful, confident slow groove, cinematic build and a big drop after 40 seconds."+N}
def f(k):
    for i in range(3):
        r=c.models.generate_content(model=CFG["musica"],contents=P[k],config=types.GenerateContentConfig(response_modalities=["AUDIO"]))
        pa=(r.candidates[0].content.parts if r.candidates and r.candidates[0].content else None) or []
        d=next((p.inline_data.data for p in pa if getattr(p,"inline_data",None) and p.inline_data.data),None)
        if not d: continue
        t=O/f"{k}.mp3"; t.write_bytes(d); a=c.files.upload(file=str(t))
        q=c.models.generate_content(model=CFG["critica"],contents=[a,'Escucha entera. Solo JSON: {"voces":[{"desde":"mm:ss","hasta":"mm:ss","que":""}],"estilo":"","bpm":0,"momentos":[{"t":"mm:ss","que":"golpe, subida, caída, silencio"}],"aura_0a10":0}. En voces pon SOLO habla, sílabas, firmas de productor o canto.'],config=types.GenerateContentConfig(response_mime_type="application/json"))
        (O/f"{k}.json").write_text(q.text); 
        if not json.loads(q.text).get("voces"): return k,i,q.text[:900]
    return k,"con voces",q.text[:500]
with ThreadPoolExecutor(2) as x:
    for a in [x.submit(f,k) for k in P]:
        try: print(a.result())
        except Exception as e: print("ERR",str(e)[:300])
