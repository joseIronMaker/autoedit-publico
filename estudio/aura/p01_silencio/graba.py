import base64,sys,pathlib,subprocess
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0,str(__import__("pathlib").Path(__file__).resolve().parents[2]))
from config import CFG,cliente
O=pathlib.Path(__file__).parent; txt=(O/"guion.txt").read_text().strip(); c=cliente()
vs=[]
try:
    for v in c.voices.list():
        s=str(v)
        if "es-419" in s and "Mexico" in s and "'male'" in s.replace('"',"'"): vs.append(s)
except Exception as e: print("lista",str(e)[:200])
print(len(vs)); [print(s[:330]) for s in vs[:30]]
E="Narradora de tráiler de cine: voz grave, serena y con autoridad. Frases cortas, pausas largas, sin prisa. Sin susurrar."
def f(a):
    n,m,v,e=a
    r=c.interactions.create(model=m,input=[{"type":"user_input","content":[{"type":"text","text":txt,"annotations":[{"type":"speech_metadata","style":e}]}]}],response_format={"type":"audio"},generation_config={"speech_config":[{"voice":v}]})
    p=O/"voces"/f"{n}.wav"; p.write_bytes(base64.b64decode(r.output_audio.data))
    return n,subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",str(p)]).decode().strip()
L=[("canal_lite",CFG["tts"],CFG["voz"],E),("canal_flash","gemini-3.8-flash-tts",CFG["voz"],E)]
with ThreadPoolExecutor(3) as x:
    for a in [x.submit(f,l) for l in L]:
        try: print(a.result())
        except Exception as e: print("ERR",str(e)[:300])
