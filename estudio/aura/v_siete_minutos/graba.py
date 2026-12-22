import base64,sys,pathlib,subprocess
sys.path.insert(0,str(__import__("pathlib").Path(__file__).resolve().parents[2]))
from config import CFG,cliente
from concurrent.futures import ThreadPoolExecutor
O=pathlib.Path(__file__).parent;txt=(O/"guion.txt").read_text().strip();c=cliente()
E="Narradora de thriller de cine, voz grave y cercana, contenida, como quien cuenta un secreto peligroso. Tensión que crece hasta 'Enviar'. Pausa larga después de 'Enviar'. Desde 'Y se prendieron las luces' cambia a un tono frío y lento. La última frase, casi en calma. Español de México. Sin susurrar."
def f(n):
    r=c.interactions.create(model="gemini-3.8-flash-tts",input=[{"type":"user_input","content":[{"type":"text","text":txt,"annotations":[{"type":"speech_metadata","style":E}]}]}],response_format={"type":"audio"},generation_config={"speech_config":[{"voice":CFG["voz"]}]})
    p=O/"voces"/f"{n}.wav";p.write_bytes(base64.b64decode(r.output_audio.data));u=getattr(r,"usage",None)
    return n,subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",str(p)]).decode().strip(),str(u)[:300]
with ThreadPoolExecutor(2) as x:
    for a in [x.submit(f,n) for n in ("t1","t2")]:
        try: print(a.result())
        except Exception as e: print("ERR",str(e)[:300])
