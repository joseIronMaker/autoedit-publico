"""Sonido del capítulo 1. `python partitura.py eco|omni`. Silencio de verdad donde el guion calla; todo lo demás pega con peso."""
import sys,json,re,numpy as np
from base import *
from kit_sonido import *
V=sys.argv[1]; m=mezcla(); T=m.T
J=(AQ.parent/"motor/src/p01/pieza.js").read_text()
S=lambda f,d=0:T(f,d).s
i0=T("el agente débil").i
abre,agente,mil,lanza,congela=.36,5.62,S("y a cada")-.12,S("de ayudarte"),17.0
debil=S("el agente débil")-.1;inter,adiv,est=S("interrumpe"),S("adivina"),S("estorba");nov=S("ya pasó")-.12;cerrar=S("cerrarlo")+.36;dist=S("este es distinto")-.05
q=[S("qué tan"),S("cuánto te sirve"),S("y cuánto te cuesta")];novale=S("si no lo vale");una=S("queda una")-.1;fest=S("el festival")-.05;veinte=S("veinte");ent=S("entonces")-.25;habla=T("entonces habla").e-.42
cuesta=S("y todavía")-.15;mitad=S("la mitad");facil=S("porque ayudar")-.15;dif=S("lo difícil")-.12;callar=S("callarse");poder=S("el poder")-.15;mover=S("y mover")-.1;fin=T("una sola").e
t_=lambda d:np.arange(int(d*SR))/SR
def sub(f0=95,f1=27,dur=2.2,k=2.2,clic=.35):
    t=t_(dur);f=f1+(f0-f1)*np.exp(-t*14);x=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*k);x=np.tanh(x*1.9)*.75
    return cola(x+clic*banda(ruido(len(t)),120,2600)*np.exp(-t*38),1.8,.22)
def zumbido(d,f=41,g=1.):
    t=t_(d);e=np.minimum(1,np.minimum(t/.6,(d-t)/.5));return g*e*(np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*f*1.503*t+.4*np.sin(2*np.pi*.13*t))+.22*np.sin(2*np.pi*f*2.01*t))*.35
def corazon(): 
    a=golpe(62,34,.32,.05);b=np.zeros(int(.62*SR));b[:len(a)]+=a;i=int(.24*SR);b[i:i+len(a)]+=a[:len(b)-i]*.6;return b
def succion(d): 
    t=t_(d);return banda(ruido(len(t)),300,7000)*(t/d)**4*.8+np.sin(2*np.pi*np.cumsum(60+500*(t/d)**3)/SR)*(t/d)**3*.25
def viento(d,g=1.):
    n=int(d*SR);t=t_(d)[:n];return g*banda(ruido(n),140,900)*(.55+.45*np.sin(2*np.pi*.23*t+1)*np.sin(2*np.pi*.11*t))*np.minimum(1,np.minimum(t/.5,(d-t)/.5))
def graznido(f=900,d=.32):
    t=t_(d);h=f*(1+.55*np.sin(np.pi*t/d)-.25*t/d)*(1+.06*np.sign(np.sin(2*np.pi*58*t)));p=2*np.pi*np.cumsum(h)/SR;x=sum(np.sin(p*k)/k**.7 for k in (1,2,3,4,5));return np.tanh(x*1.2)*np.sin(np.pi*t/d)**.5*(.7+.3*np.sign(np.sin(2*np.pi*71*t)))*.32
def resorte(d=.5,f=190):
    t=t_(d);return np.sin(2*np.pi*np.cumsum(f*(1+.8*t/d)*(1+.22*np.sin(2*np.pi*17*t)))/SR)*np.exp(-t*4.5)*.5
def aro(f):
    t=t_(2.6);return cola(sum(np.sin(2*np.pi*f*r*t+i)*a*np.exp(-t*(1.1+i*.6)) for i,(r,a) in enumerate([(1,.8),(2.01,.45),(2.76,.3),(5.4,.12)]))*np.minimum(1,t/.006),2.2,.4)*.42
def pista(ruta,ini,t0,t1,fi,fo,niv,eq=None):
    x=lee(ruta);escribe(AQ/"_m.wav",x);x=x*db(niv-lufs(AQ/"_m.wav"))
    if eq: x=np.stack([banda(x[:,0],*eq),banda(x[:,1],*eq)],1)
    s=x[int(ini*SR):int((ini+t1-t0)*SR)].copy();a,b=int(fi*SR),int(fo*SR)
    if a: s[:a]*=(np.linspace(0,1,a)**2)[:,None]
    if b: s[-b:]*=np.linspace(1,0,b)[:,None]
    i=int(t0*SR);L=min(len(s),m.N-i);m.mus[i:i+L]+=s[:L]
A,C=AQ/"musica/a.mp3",AQ/"musica/c.mp3"
# ---- música: entra con los ojos, se corta en seco al congelarse, calla en el silencio y estalla con «habla»
pista(A,0,abre,congela,.0,.02,-23.5); pista(C,10,debil,nov,.0,.03,-24); pista(C,18,nov,cerrar,.03,.01,-24.5,(320,2600)); pista(A,24.05,dist,novale,.05,.25,-24)
pista(A,60.05,habla,cuesta,.0,.3,-17.5); pista(A,60.05+cuesta-habla,cuesta,facil,.2,.05,-25); pista(C,2,facil,dif,.0,.03,-24); pista(A,97.05,dif,m.dur,.4,2.2,-17)
P=m.pon
P(0,viento(5.6,.5),.5);P(abre-.34,succion(.34),.35);P(abre,sub(),1.05);P(1.45,soplo(.35,300,3000),.22);P(3.78,sub(80,30,1.4,3),.5)
P(agente-.3,succion(.3),.3);P(agente,sub(100,25,2.8,1.6),1.1);P(S("nunca"),golpe(70,32,.5,.4),.6);P(S("se apaga"),golpe(64,28,.7,.4),.8)
for f,k in (("tu pantalla",900),("tu correo",1100),("tu calendario",1350)): P(S(f)-.05,soplo(.22,800,6000),.18);P(S(f)+.03,toc(k),.3)
P(mil,viento(congela-mil,1.6),.55);P(mil,sub(85,28,1.6,2.5),.6)
for i in range(46): P(mil+.4+(congela-mil-.6)*(i/46)**.62,soplo(.16+.1*rng.random(),900,7000),.05+.10*(i/46),pan=rng.uniform(-.9,.9))
P(congela-1.1,succion(1.1),.75);P(congela,sub(120,22,3.4,1.1,.7),1.25);P(congela+.15,zumbido(debil-congela-.2,37),.5)
for h in (17.55,18.85,19.45): P(h,corazon(),.6)
P(S("no se mueve"),golpe(58,26,.9,.2),.55)
for k,f in enumerate((820,1180,960,1300,760)): P(debil+.05+k*.42,graznido(f,.24+.05*(k%3)),.20,pan=(-.5,.4,0,.6,-.3)[k])
for h,f in ((inter,900),(adiv,700),(est,1250)): P(h-.02,golpe(150,60,.3,.8),.75);P(h,graznido(f,.42),.30);P(h+.3,graznido(f*1.3,.2),.14,.5)
P(nov,toc(700),.5);P(nov+.02,toc(1050),.4)
for h in np.arange(S("un clip"),cerrar-1.2,.43): P(h,resorte(.36,170+60*rng.random()),.17,pan=rng.uniform(-.3,.3))
P(cerrar-.09,toc(1900),.75);P(cerrar-.03,toc(1300),.6);t=t_(.32);P(cerrar,np.sin(2*np.pi*np.cumsum(900*np.exp(-t*9))/SR)*np.exp(-t*6),.35)
P(dist,sub(85,28,2.2,1.8),.85);P(S("pesa tres"),aro(98),.3)
for h,f in zip(q,(110,146.8,196)): P(h-.25,succion(.25),.25);P(h,sub(90,30,1.5,2.6),.7);P(h,aro(f),.5);P(h,trazo(1.4,f*2,f*3),.10)
P(novale,soplo(1.3,120,1500,.2),.4);P(novale+.15,sub(70,24,2.6,1.4,.1),.7);P(novale+.4,polvo(1.6),.25)
P(novale+1.9,zumbido(ent-novale-2.2,36),.32)
for h in (48.6,49.6): P(h,corazon(),.5)
P(una,campana((440,660,880),2.2),.12);P(una,lluvia(1.2,20),.10)
for k,(d,f) in enumerate(((.0,523.3),(.7,659.3),(1.4,784),(2.1,698.5),(2.8,587.3))): P(fest+.15+d,campana((f,f*2,f*3),1.8,(1,.35,.1)),.10,pan=(-.2,.2)[k%2])
for h in np.arange(veinte,ent-.02,.5): P(h,tic(.03,2000,6000),.5)
P(ent,succion(habla-ent),.95);P(habla,sub(140,22,4.2,.9,1.),1.5);P(habla,soplo(1.4,90,5000,.08),.7);P(habla+.5,sub(110,24,2.6,1.4,.6),1.0);P(habla+.5,soplo(1.1,70,1400,.25),.7);P(habla+1.2,soplo(1.0,70,1200,.3),.45)
P(S("agente proactivo"),golpe(75,30,.6,.5),.7);P(S("proactivo"),sub(100,28,1.8,2),.8)
for i in range(10): P(cuesta+.1+i*.075,toc(620+40*i),.28,pan=(-.4,.4)[i%2])
for i in range(5): P(mitad+.05+i*.13,golpe(110,42,.35,.7),.55,pan=(.4,-.4)[i%2]);P(mitad+.2+i*.13,soplo(.5,120,900,.15),.12)
for h,f in ((facil,900),(facil+.45,700),(facil+.85,1250),(facil+1.2,1000)): P(h,golpe(150,60,.25,.6),.5);P(h,graznido(f,.34),.24)
P(dif,sub(80,28,1.8,2.2,.1),.6);P(callar,sub(60,24,1.8,2.2,.05),.6);P(callar+.5,zumbido(poder-callar-.6,37),.25)
P(poder,soplo(1.2,400,5000,.3),.12);P(poder+.6,lluvia(1.8,30),.12)
P(mover,sub(80,26,2.4,1.6,.1),.7);P(mover+.55,campana((659.3,987.8,1318.5),2.6),.22);P(mover+.55,trazo(2.6,500,1500),.10);P(fin+1.5,campana((880,1318.5,1760),2.4),.24)
P(mover,viento(m.dur-mover,.6),.4)
if V=="omni":
    for v,a,o,d,g in (("v06",mil,0,congela-mil,.22),("v08",debil,0,nov-debil,.42),("v09",nov,0,cerrar-nov,.42),("v15",ent,0,habla+.5-ent,.3),("v16",habla+.5,.25,4.2,.3),("v08",facil,4.2,dif-facil,.42)):
        x=lee(AQ/f"arte/{v}.mp4").mean(1)[int(o*SR):int((o+d)*SR)].astype(float);n=int(.04*SR);x[:n]*=np.linspace(0,1,n);x[-n:]*=np.linspace(1,0,n);P(a,x,g)
for p in AQ.glob("_m.wav"): p.unlink()
# ---- cierre propio: la voz siempre gana (todo lo demás baja cuando habla) y el rango dinámico se conserva
v=np.zeros((m.N,2));L=min(m.N,len(m.voz));v[:L]=m.voz[:L]
e=np.abs(v).max(1);k=int(.05*SR);e=np.sqrt(np.convolve(e**2,np.ones(k)/k,"same"));e=np.clip(e/.10,0,1);k=int(.09*SR);e=np.convolve(e,np.ones(k)/k,"same")
cama=m.fx*.62+m.mus;x=v*1.12+cama*(1-.50*e)[:,None];n=int(1.1*SR);x[-n:]*=(np.linspace(1,0,n)**2)[:,None]
sal=AQ/f"mezcla_{V}.wav";escribe(AQ/"_x.wav",x/np.abs(x).max()*.98);G=-14-lufs(AQ/"_x.wav")
for _ in range(4):
    subprocess.run(["ffmpeg","-y","-v","error","-i",str(AQ/"_x.wav"),"-af",f"volume={G:.2f}dB,alimiter=limit=0.84:attack=3:release=90:level=false","-ar","48000",str(sal)],check=True);d=-14-lufs(sal);G+=d
    if abs(d)<.25: break
for p in AQ.glob("_*.wav"): p.unlink()
y=lee(sal).mean(1);h=int(.4*SR);r=np.array([20*np.log10(np.sqrt((y[i:i+h]**2).mean())+1e-6) for i in range(0,len(y)-h,h)]);F=np.abs(np.fft.rfft(y))**2;f=np.fft.rfftfreq(len(y),1/SR);print(V,f"{lufs(sal):.1f} LUFS · {m.dur:.1f}s · graves<150Hz {100*F[f<150].sum()/F.sum():.0f}% · rango {np.percentile(r,95)-np.percentile(r,5):.0f} dB · pico {np.abs(y).max():.2f}")
