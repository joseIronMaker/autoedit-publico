import sys,json,subprocess,pathlib,re
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0,str(__import__("pathlib").Path(__file__).resolve().parents[1]))
from config import CFG,cliente
from google.genai import types
R=pathlib.Path(__file__).parent;c=cliente();lim=lambda s:re.sub(r"[^\wáéíóúñü]","",s.lower())
C=[("v_rendija","hay un tablero compartido"),("v_rendija","pero falta lo peor"),("v_trato","los dos se taparon"),("v_trato","honesta es no siempre no"),("v_240","abriste una de doscientas cuarenta"),("v_paz","pelearon hasta el final"),("v_martes","pagó en efectivo")]
def busca(W,f):
    f=[lim(x) for x in f.split()];w=[lim(x["w"]) for x in W]
    for i in range(len(w)-len(f)+1):
        if w[i:i+len(f)]==f: return W[i]["s"],W[i+len(f)-1]["e"]
def f(a):
    v,fr,t,i=a;b=busca(json.loads((R/v/f"pal_{t}.json").read_text()),fr)
    if not b: return a,"no hallada"
    m=R/f"rev/clips/{v}_{lim(fr)[:14]}_{t}_{i}.mp3";subprocess.run(["ffmpeg","-y","-v","error","-ss",str(max(0,b[0]-.35)),"-to",str(b[1]+.45),"-i",str(R/v/f"voces/{t}.wav"),"-b:a","128k",str(m)],check=True)
    q='Escribe EXACTAMENTE lo que se oye, letra por letra como suena, sin corregir. Luego di si alguna palabra suena cortada, con salto de edición o clic, y si cada frase termina como afirmación o como pregunta. JSON {"se_oye":"","defecto":"","gravedad_0a5":0,"entonacion":"","naturalidad_0a10":0}'
    r=c.models.generate_content(model=CFG["critica"],contents=[types.Part.from_bytes(data=m.read_bytes(),mime_type="audio/mp3"),q],config=types.GenerateContentConfig(response_mime_type="application/json"));j=json.loads(r.text);j=j[0] if isinstance(j,list) else j
    return a,(j["se_oye"],j["gravedad_0a5"],j["defecto"][:60],j["entonacion"][:40],j["naturalidad_0a10"])
with ThreadPoolExecutor(10) as x:
    for a in [x.submit(f,(v,fr,t,i)) for v,fr in C for t in("t1","t2") for i in(1,2,3)]:
        try: k,o=a.result();print(k[0][2:],k[2],o,flush=True)
        except Exception as e: print("ERR",repr(e)[:120])
