"""empalma.py <video> <base> <otra> <frase> <salida>: cambia una frase por la de otra toma, cortando en silencio, y ajusta los tiempos."""
import sys,json,re,wave,numpy as np,pathlib
R=pathlib.Path(__file__).parent;v,b,o,fr,sal=sys.argv[1:];lim=lambda s:re.sub(r"[^\wáéíóúñü]","",s.lower())
def lee(t):
    w=wave.open(str(R/v/f"voces/{t}.wav"));return np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(float),w.getframerate(),w.getnchannels()
def ubica(t):
    W=json.loads((R/v/f"pal_{t}.json").read_text());f=[lim(x) for x in fr.split()];w=[lim(x["w"]) for x in W]
    i=next(i for i in range(len(w)) if w[i:i+len(f)]==f);return W,i,i+len(f)
def sil(x,s,a,b):
    n=int(.02*s);A,B=int(a*s),int(b*s);e=[(np.mean(np.abs(x[k:k+n])),k+n//2) for k in range(A,max(A+1,B-n),n//4)];return min(e)[1]
xb,s,c1=lee(b);xo,s2,c2=lee(o);assert s==s2 and c1==c2==1
def tramo(x,W,i,j): return sil(x,s,W[i-1]["e"]-.05,W[i]["s"]+.02),sil(x,s,W[j-1]["e"]-.02,W[j]["s"]+.05)
Wb,i,j=ubica(b);Wo,k,l=ubica(o);a0,a1=tramo(xb,Wb,i,j);o0,o1=tramo(xo,Wo,k,l)
rms=lambda x:np.sqrt(np.mean(x[np.abs(x)>200]**2));p=xo[o0:o1]*(rms(xb)/rms(xo));f=int(.008*s);r=np.linspace(0,1,f)
izq,der=xb[:a0].copy(),xb[a1:].copy()
for y in(p,der): y[:f]*=r
for y in(p,izq): y[-f:]*=r[::-1]
y=np.r_[izq,p,der];d=(len(p)-(a1-a0))/s
N=[*Wb[:i],*[{**wb,"s":w["s"]-o0/s+a0/s,"e":w["e"]-o0/s+a0/s} for w,wb in zip(Wo[k:l],Wb[i:j])],*[{**w,"s":w["s"]+d,"e":w["e"]+d} for w in Wb[j:]]]
w=wave.open(str(R/v/f"voces/{sal}.wav"),"wb");w.setnchannels(1);w.setsampwidth(2);w.setframerate(s);w.writeframes(np.clip(y,-32768,32767).astype(np.int16).tobytes());w.close()
(R/v/f"pal_{sal}.json").write_text(json.dumps(N,ensure_ascii=False));print("ok",round(a0/s,2),round(a1/s,2),"cambio",round(d,2),"s")
