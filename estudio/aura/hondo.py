"""Profundidad y recorte de cada imagen clave, en local y gratis: con eso una imagen fija se vuelve 2.5D."""
import sys,numpy as np,onnxruntime as ort,pathlib
from PIL import Image,ImageFilter
from rembg import new_session,remove
A=pathlib.Path(sys.argv[1])/"arte";C=pathlib.Path("motor/cuadros")/sys.argv[1];C.mkdir(exist_ok=True,parents=True)
o=ort.SessionOptions();o.intra_op_num_threads=6;s=ort.InferenceSession("modelos/depth.onnx",o,providers=["CPUExecutionProvider"]);r=new_session("isnet-anime")
for k in sys.argv[2:]:
    im=Image.open(A/f"{k}.png").convert("RGB");x=np.asarray(im.resize((518,924)),np.float32)/255;x=((x-[.485,.456,.406])/[.229,.224,.225]).transpose(2,0,1)[None].astype(np.float32)
    d=s.run(None,{s.get_inputs()[0].name:x})[0].squeeze();d=(d-np.percentile(d,1))/(np.percentile(d,99)-np.percentile(d,1));d=Image.fromarray((np.clip(d,0,1)*255).astype(np.uint8)).resize((540,960),Image.BICUBIC).filter(ImageFilter.GaussianBlur(3))
    m=remove(im,session=r,only_mask=True).resize((540,960)).convert("L");Image.merge("RGB",(d,m,m.filter(ImageFilter.GaussianBlur(14)))).save(C/f"{k}_d.png")
    im.resize((1296,2304),Image.LANCZOS).save(C/f"{k}.jpg",quality=93);print(k,end=" ",flush=True)
