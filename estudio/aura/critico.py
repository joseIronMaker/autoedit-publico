"""critico.py v…: un crítico externo ve y oye cada video completo, sin contexto, y contesta con dureza."""
import sys,json,subprocess,pathlib,time
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0,str(__import__("pathlib").Path(__file__).resolve().parents[1]))
from config import CFG,cliente
from google.genai import types
R=pathlib.Path(__file__).parent;c=cliente();(R/"rev").mkdir(exist_ok=True)
Q='''Eres un crítico de cine y estratega de TikTok muy exigente. Mira y escucha ENTERO este video vertical de un creador mexicano. No sabes nada del contexto. No seas amable. Responde SOLO JSON:
{"historia_en_una_frase":"qué pasó, con tus palabras","se_entiende_solo_0a10":0,"que_no_se_entiende":["mm:ss y qué"],"gancho_3s_0a10":0,"aburre_en":["mm:ss-mm:ss y por qué"],"giro_0a10":0,"visual_0a10":0,"musica_y_sonido_0a10":0,"voz_clara_0a10":0,"palabras_mal_dichas":["mm:ss palabra"],"errores_visuales":["mm:ss qué (texto cortado, encimado, algo que contradice lo que se dice, anatomía)"],"final_0a10":0,"lo_verias_completo":true,"lo_compartirias":true,"los_3_cambios_que_mas_lo_mejoran":["","",""]}'''
def f(v):
    m=R/f"rev/{v}_chico.mp4"
    subprocess.run(["ffmpeg","-y","-v","error","-i",str(R/f"finales/{v}.mp4"),"-vf","scale=540:-2","-r","15","-c:v","libx264","-preset","veryfast","-crf","28","-c:a","aac","-b:a","96k",str(m)],check=True)
    u=c.files.upload(file=str(m))
    while u.state.name=="PROCESSING": time.sleep(3);u=c.files.get(name=u.name)
    r=c.models.generate_content(model=CFG["critica"],contents=[types.Part(file_data=types.FileData(file_uri=u.uri,mime_type="video/mp4"),video_metadata=types.VideoMetadata(fps=3)),Q],config=types.GenerateContentConfig(response_mime_type="application/json"))
    (R/f"rev/{v}_critica.json").write_text(r.text);return v,r.text
if __name__=="__main__":
    with ThreadPoolExecutor(2) as x:
        for a in [x.submit(f,v) for v in sys.argv[1:]]:
            try: v,t=a.result();print("==",v);print(t)
            except Exception as e: print("ERR",repr(e)[:300])
