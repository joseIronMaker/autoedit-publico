"""Imágenes clave y clips del capítulo. Cada resultado queda en arte/ y no se vuelve a pagar si ya existe."""
import base64,sys,time,json,pathlib,io
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0,str(__import__("pathlib").Path(__file__).resolve().parents[2]))
from config import cliente
from google.genai import types
A=pathlib.Path(__file__).parent/"arte"; c=cliente(); G=A/"gasto.jsonl"
def gasto(k,q,usd): 
    with open(G,"a") as f: f.write(json.dumps({"tipo":k,"que":q,"usd":usd})+"\n")
def imagen(n,p,refs=(),tam="2K",ar="9:16"):
    f=A/f"{n}.png"
    if f.exists(): return n,"ya"
    cont=[types.Part.from_bytes(data=(A/f"{r}.png").read_bytes(),mime_type="image/png") for r in refs]+[p]
    for i in range(3):
        try:
            r=c.models.generate_content(model="gemini-nano-banana-3",contents=cont,config=types.GenerateContentConfig(response_modalities=["IMAGE"],image_config=types.ImageConfig(aspect_ratio=ar,image_size=tam)))
            d=next(x.inline_data.data for x in r.candidates[0].content.parts if getattr(x,"inline_data",None))
            from PIL import Image; Image.open(io.BytesIO(d)).convert("RGB").save(f); gasto("imagen",n,.05 if tam=="2K" else .034); return n,"ok"
        except Exception as e: err=str(e)[:220]; time.sleep(4)
    return n,"ERR "+err
def clip(n,p,ini,seg,refs=()):
    f=A/f"{n}.mp4"
    if f.exists(): return n,"ya"
    from PIL import Image
    def im(x):
        b=io.BytesIO(); Image.open(A/f"{x}.png").convert("RGB").resize((1080,1920)).save(b,"JPEG",quality=94); return {"type":"image","data":base64.b64encode(b.getvalue()).decode(),"mime_type":"image/jpeg"}
    cont=[im(ini)]+[im(r) for r in refs]+[{"type":"text","text":"The first image is the exact FIRST FRAME of the shot."+(" The other image is the character reference." if refs else "")+" "+p+" Premium hand-drawn 2D anime film, consistent character design, fluid sakuga animation. No text, no letters, no subtitles, no logos, no dialogue, no music."}]
    for i in range(2):
        try:
            it=c.interactions.create(model="gemini-omni-1.2-flash",input=[{"type":"user_input","content":cont}],response_format={"type":"video","aspect_ratio":"9:16","duration":f"{seg}s","delivery":"inline"})
            t0=time.time()
            while getattr(it,"status","")=="in_progress" and time.time()-t0<300: time.sleep(6); it=c.interactions.get(it.id)
            v=it.output_video; d=v.data; f.write_bytes(base64.b64decode(d) if isinstance(d,str) else d); gasto("video",n,.07*seg); return n,f"ok {time.time()-t0:.0f}s"
        except Exception as e: err=str(e)[:260]; time.sleep(5)
    return n,"ERR "+err
def lote(L,h=6):
    with ThreadPoolExecutor(h) as x:
        for r in x.map(lambda a:a[0](*a[1:]),L): print(*r,flush=True)
    print("gasto total: $%.2f"%sum(json.loads(l)["usd"] for l in open(G)) if G.exists() else "")
