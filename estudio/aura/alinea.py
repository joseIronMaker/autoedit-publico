"""alinea.py <guion> <wav> <salida.json>: tiempo de cada palabra, en la GPU."""
import sys,json,difflib,re,unicodedata
from faster_whisper import WhisperModel
n=lambda s:re.sub(r"[^a-z0-9ñ]","",''.join(c for c in unicodedata.normalize('NFD',s.lower()) if unicodedata.category(c)!='Mn'))
m=WhisperModel("large-v3-turbo",device="cuda",compute_type="int8_float16");A=sys.argv[1:]
for g,w,o in zip(A[0::3],A[1::3],A[2::3]):
    G=open(g).read().split();s,_=m.transcribe(w,language="es",word_timestamps=True,condition_on_previous_text=False);H=[x for k in s for x in k.words];a,b=[n(x) for x in G],[n(x.word) for x in H];R=[None]*len(G);mal=[]
    for t,i,j,k,l in difflib.SequenceMatcher(None,a,b,autojunk=False).get_opcodes():
        if t=="equal":
            for q in range(j-i): R[i+q]=(H[k+q].start,H[k+q].end)
        else:
            mal.append((' '.join(G[i:j]),'→',' '.join(x.word.strip() for x in H[k:l])))
            if j>i and l>k:
                p,f=H[k].start,H[l-1].end
                for q in range(j-i): R[i+q]=(p+(f-p)*q/(j-i),p+(f-p)*(q+1)/(j-i))
    for i,r in enumerate(R):
        if r is None: p=next((R[k][1] for k in range(i-1,-1,-1) if R[k]),0);R[i]=(p,p+.25)
    json.dump([{"w":x,"s":round(r[0],3),"e":round(r[1],3)} for x,r in zip(G,R)],open(o,"w"),ensure_ascii=False);print("##",w,"distinto:",mal)
    L=[];t0=None
    for x,r in zip(G,R):
        t0=r[0] if t0 is None else t0;L.append(x)
        if x[-1] in ".:?…": print(f"  {t0:6.2f}-{r[1]:6.2f} {' '.join(L)}");L=[];t0=None
