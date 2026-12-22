"""Sonido común de la serie. Cada video trae su sonido.py: tiempos de la voz + golpes con nombre."""
import sys,json,subprocess
from pathlib import Path
sys.path.insert(0,str(__import__("pathlib").Path(__file__).resolve().parents[1]))
import kit_sonido as K
from kit_sonido import *
RS=Path(__file__).parent
def _silencio(mono,t,radio=.7):
    """La pausa va en el silencio MÁS LARGO entre las dos frases, nunca en el cierre de una t o una p (partía «cuaren…ta»)."""
    q=int(.01*SR);a=max(0,int((t-radio)*SR));b=min(len(mono)-q,int((t+radio)*SR));n=(b-a)//q
    e=10*np.log10(np.mean(mono[a:a+n*q].reshape(n,q)**2,axis=1)+1e-12);m=mono[:len(mono)//q*q].reshape(-1,q);ref=np.percentile(10*np.log10(np.mean(m**2,axis=1)+1e-12),95)
    mejor=(-9,int(t*SR),0);i=0
    while i<n:
        if e[i]>=ref-28: i+=1;continue
        j=i
        while j<n and e[j]<ref-28: j+=1
        s0,s1=a/SR+i*.01,a/SR+j*.01;d=max(0,s0-t,t-s1);p=min(j-i,60)*.01-.45*d
        if p>mejor[0]: mejor=(p,int((s0+s1)/2*SR),j-i)
        i=j
    if mejor[2]<14: print(f"  AVISO: cerca de {t:.2f} s el silencio más largo es de {mejor[2]*10} ms")
    return mejor[1]
K._silencio_cercano=_silencio
t_=lambda d:np.arange(int(d*SR))/SR
def sub(f0=95,f1=27,dur=2.2,k=2.2,clic=.35):
    t=t_(dur);f=f1+(f0-f1)*np.exp(-t*14);x=np.tanh(np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*k)*1.9)*.75
    return cola(x+clic*banda(ruido(len(t)),120,2600)*np.exp(-t*38),1.8,.22)
def zumbido(d,f=41,g=1.):
    t=t_(d);e=np.minimum(1,np.minimum(t/.6,(d-t)/.5));return g*e*(np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*f*1.503*t+.4*np.sin(2*np.pi*.13*t))+.22*np.sin(2*np.pi*f*2.01*t))*.35
def corazon():
    a=golpe(62,34,.32,.05);b=np.zeros(int(.62*SR));b[:len(a)]+=a;i=int(.24*SR);b[i:i+len(a)]+=a[:len(b)-i]*.6;return b
def succion(d):
    t=t_(d);return banda(ruido(len(t)),300,7000)*(t/d)**4*.8+np.sin(2*np.pi*np.cumsum(60+500*(t/d)**3)/SR)*(t/d)**3*.25
def viento(d,g=1.,lo=140,hi=900):
    t=t_(d);return g*banda(ruido(len(t)),lo,hi)*(.55+.45*np.sin(2*np.pi*.23*t+1)*np.sin(2*np.pi*.11*t))*np.minimum(1,np.minimum(t/.5,(d-t)/.5))
def aro(f):
    t=t_(2.6);return cola(sum(np.sin(2*np.pi*f*r*t+i)*a*np.exp(-t*(1.1+i*.6)) for i,(r,a) in enumerate([(1,.8),(2.01,.45),(2.76,.3),(5.4,.12)]))*np.minimum(1,t/.006),2.2,.4)*.42
def interruptor():
    return cola(np.concatenate([golpe(210,70,.12,1.),golpe(120,45,.4,1.2)]),1.4,.3)
def luces(d=1.6,f=120):
    t=t_(d);return (np.sign(np.sin(2*np.pi*f*t))*.10+banda(ruido(len(t)),1500,6000)*.12*(ruido(len(t))>1.6))*np.exp(-t*1.4)
def puerta(g=1.):
    t=t_(1.1);c=banda(ruido(len(t)),90,900)*np.sin(np.pi*np.clip(t/.8,0,1))*(.5+.5*np.sign(np.sin(2*np.pi*(9+14*t)*t)))*.25
    return cola(np.concatenate([c,golpe(85,30,.6,.9)*g]),2.,.3)
def cerrojo(): return cola(np.concatenate([toc(260),np.zeros(int(.05*SR)),golpe(160,60,.22,1.2)]),1.2,.25)
def espada(f=1700):
    t=t_(1.6);return cola(sum(np.sin(2*np.pi*f*r*t+i)*np.exp(-t*(3+i)) for i,r in enumerate((1,1.47,2.09,2.93)))*.22+banda(ruido(len(t)),3000,11000)*np.exp(-t*26)*.7,1.6,.3)
def tecla(): return .8*toc(1500)+.5*golpe(180,80,.09,.8)[:len(toc(1500))]
def campanilla(f=880): return campana((f,f*2,f*3),1.8,(1,.35,.1))
def sello(): return cola(golpe(130,36,.5,1.4),1.3,.25)
def lluvia_fina(d): 
    t=t_(d);return banda(ruido(len(t)),1800,9000)*.16*np.minimum(1,np.minimum(t/.8,(d-t)/.8))+lluvia(d,26)[:len(t)]*.35
def alarma(d=1.2,f=440):
    t=t_(d);return np.sin(2*np.pi*np.cumsum(f*(1+.12*np.sign(np.sin(2*np.pi*3*t))))/SR)*.2*np.minimum(1,(d-t)/.2)
def abre(v,pausas,cola_=3.0,factor=1.0,toma=None):
    """Prepara palabras y voz de la carpeta v, y exporta los tiempos a la animación."""
    d=RS/v;K.FACTOR=factor;el=toma or json.loads((d/"toma.json").read_text())["toma"]
    (d/"palabras.json").write_text((d/f"pal_{el}.json").read_text())
    vz=d/f"voces/{el}.wav";vz=vz if vz.exists() else d/f"voces/{el}.m4a"   # el repo guarda la toma elegida en m4a
    subprocess.run(["ffmpeg","-y","-v","error","-i",str(vz),"-af",f"areverse,afade=t=in:d=0.06,areverse,atempo={factor},aresample=48000","-ac","2",str(d/"voz_108.wav")],check=True)
    m=Mezcla(v,pausas=pausas,cola=cola_,ruta=d);o=RS/"motor/src"/v;o.mkdir(parents=True,exist_ok=True)
    (o/"palabras.json").write_text(json.dumps([{"w":w["w"],"s":round(w["s"],3),"e":round(w["e"],3)} for w in m.W],ensure_ascii=False));(o/"duracion.json").write_text(json.dumps({"dur":round(m.dur,3)}))
    m.S=lambda f,x=0:m.T(f,x).s;m.E=lambda f,x=0:m.T(f,x).e;return m
def guion(m):
    l=[];t=None
    for w in m.W:
        t=w["s"] if t is None else t;l.append(w["w"])
        if w["w"][-1] in ".:?…!": print(f"{t:6.2f}-{w['e']:6.2f} {' '.join(l)}");l=[];t=None
    print("dura",round(m.dur,2))
_c={}
def pista(m,ruta,ini,t0,t1,fi=.05,fo=.3,niv=-24,eq=None):
    """Trozo de música: desde ini en la pista, sonando de t0 a t1."""
    if ruta not in _c:
        x=lee(RS/ruta);escribe(m.dir/"_m.wav",x);_c[ruta]=x*db(-24-lufs(m.dir/"_m.wav"))
    x=_c[ruta]*db(niv+24)
    if eq: x=np.stack([banda(x[:,0],*eq),banda(x[:,1],*eq)],1)
    t1=min(t1,m.dur);s=x[int(ini*SR):int((ini+t1-t0)*SR)].copy();a,b=int(fi*SR),int(fo*SR)
    if a: s[:a]*=(np.linspace(0,1,a)**2)[:,None]
    if b and len(s)>b: s[-b:]*=np.linspace(1,0,b)[:,None]
    i=int(t0*SR);L=min(len(s),m.N-i);m.mus[i:i+L]+=s[:L]
def cierra(m,salida="mezcla.wav",baja=.50,fin=1.1):
    """La voz siempre gana: lo demás baja cuando habla. -14 LUFS y final que se apaga."""
    v=np.zeros((m.N,2));L=min(m.N,len(m.voz));v[:L]=m.voz[:L]
    e=np.abs(v).max(1);k=int(.05*SR);F=lambda y,k:np.convolve(y,np.ones(k)/k,"same");e=np.sqrt(np.maximum(F(e**2,k),0));e=F(np.clip(e/.10,0,1),int(.09*SR))
    x=v*1.12+(m.fx*.62+m.mus)*(1-baja*e)[:,None];n=int(fin*SR);x[-n:]*=(np.linspace(1,0,n)**2)[:,None]
    sal=m.dir/salida;escribe(m.dir/"_x.wav",x/np.abs(x).max()*.98);G=-14-lufs(m.dir/"_x.wav")
    for _ in range(4):
        subprocess.run(["ffmpeg","-y","-v","error","-i",str(m.dir/"_x.wav"),"-af",f"volume={G:.2f}dB,alimiter=limit=0.84:attack=3:release=90:level=false","-ar","48000",str(sal)],check=True);d=-14-lufs(sal);G+=d
        if abs(d)<.25: break
    for p in m.dir.glob("_*.wav"): p.unlink()
    y=lee(sal).mean(1);h=int(.4*SR);r=np.array([20*np.log10(np.sqrt((y[i:i+h]**2).mean())+1e-6) for i in range(0,len(y)-h,h)])
    print(m.pieza,f"{lufs(sal):.1f} LUFS · {m.dur:.1f}s · rango {np.percentile(r,95)-np.percentile(r,5):.0f} dB · pico {np.abs(y).max():.2f}")
