"""Revisa la voz ya montada: (1) que cada pausa insertada caiga en silencio y (2) huecos raros dentro de una palabra."""
import sys,json,numpy as np,pathlib
import subprocess
class sf:
    @staticmethod
    def read(f):
        r=subprocess.run(["ffmpeg","-v","error","-i",str(f),"-f","f32le","-ac","2","-ar","48000","-"],capture_output=True).stdout
        return np.frombuffer(r,np.float32).reshape(-1,2).astype(float),48000
def nivel(x): return 20*np.log10(np.sqrt(np.mean(x**2))+1e-6) if len(x) else -120
for v in sys.argv[1:]:
    x,s=sf.read(f"{v}/_voz_larga.wav");x=x.mean(1);W=json.load(open(f"motor/src/{v}/palabras.json"));ref=np.percentile([nivel(x[i:i+960]) for i in range(0,len(x),960)],95)
    z=(x==0).astype(int);d=np.diff(np.r_[0,z,0]);A=np.where(d==1)[0];B=np.where(d==-1)[0];malo=[]
    n=0
    for a,b in zip(A,B):
        if b-a<.08*s: continue
        n+=1;q=480;U=ref-28;ant=0;des=0
        while a-(ant+1)*q>0 and nivel(x[a-(ant+1)*q:a-ant*q])<U: ant+=1
        while b+(des+1)*q<len(x) and nivel(x[b+des*q:b+(des+1)*q])<U: des+=1
        if ant+des<14: malo.append(f"{a/s:.2f}s solo {(ant+des)*10}ms de silencio natural")
    h=[]
    for w in W:
        a,b=int((w['s']+.06)*s),int((w['e']-.06)*s)
        if b-a<.12*s: continue
        e=[nivel(x[i:i+480])-ref for i in range(a,b-480,480)]
        for i in range(2,len(e)-6):
            if max(e[i:i+5])<-42 and max(e[:i])>-20 and max(e[i+5:])>-20: h.append(f"{w['w']}@{w['s']:.2f}");break
    print(v,"pausas",n,"| cortes dentro de palabra:",malo or "ninguno","")
