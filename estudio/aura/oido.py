"""oido.py v… : dos escuchas independientes de la voz sola; busca tropiezos, cortes y palabras cambiadas contra el guion."""
import sys,json,subprocess,pathlib
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0,str(__import__("pathlib").Path(__file__).resolve().parents[1]))
from config import CFG,cliente
from google.genai import types
R=pathlib.Path(__file__).parent;c=cliente()
def f(a):
    v,i=a;w=R/v/"_voz_larga.wav";w=w if w.exists() else R/v/"voz_108.wav";m=R/f"rev/{v}_voz.mp3"
    if not m.exists(): subprocess.run(["ffmpeg","-y","-v","error","-i",str(w),"-ac","1","-b:a","96k",str(m)],check=True)
    q="Eres ingeniero de sonido. Escucha esta narración en español de México completa y compárala con el guion. Reporta SOLO defectos que de verdad se oigan: palabra cortada, tropiezo, clic, palabra cambiada, acento extranjero, entonación rota. Las pausas largas entre frases son intencionales. Si no hay, lista vacía. Responde JSON {\"defectos\":[{\"seg\":0.0,\"palabra\":\"\",\"que\":\"\",\"gravedad_1a5\":0}],\"naturalidad_0a10\":0}. GUION:\n"+(R/v/"guion.txt").read_text()
    r=c.models.generate_content(model=CFG["critica"],contents=[types.Part.from_bytes(data=m.read_bytes(),mime_type="audio/mp3"),q],config=types.GenerateContentConfig(response_mime_type="application/json"))
    return v,i,json.loads(r.text)
with ThreadPoolExecutor(8) as x:
    for a in [x.submit(f,(v,i)) for v in sys.argv[1:] for i in (1,2)]:
        try:
            v,i,j=a.result();j=j[0] if isinstance(j,list) else j;print(v,i,"nat",j.get("naturalidad_0a10"),[(d["seg"],d["palabra"],d["que"][:70],d["gravedad_1a5"]) for d in j["defectos"]],flush=True)
        except Exception as e: print("ERR",repr(e)[:160])
