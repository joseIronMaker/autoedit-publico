import sys;sys.path.insert(0,str(__import__("pathlib").Path(__file__).resolve().parents[1]))
from sonido import *
m=abre("v_raul",{"cinco cuarenta":.25,"hay uno más":.35,"en una escuela":.7,"quedan quince":.25,"y entonces":.45,"habla el":.55,"el baile de":.5,"raúl mira":.35,"se apagan":.6,"y se abre":1.3,"raúl es inventado":1.5,"todos querían":.45},cola_=2.6,factor=1.04)
if __name__=="__main__":
    if "tiempos" in sys.argv: guion(m);sys.exit()
    S,P=m.S,m.pon;X="musica/raul.mp3"
    cin=S("cinco cuarenta");asi=S("y en la pantalla");p1=S("te cambio el");uno=S("hay uno más");bor=S("en borrarlo");esc=S("en una escuela");qui=S("quedan quince");ent=S("y entonces");hab=S("habla el");bai=S("el baile de");mira=S("raúl mira");cor=S("y corre");apa=S("se apagan");sale=S("sale la primera");bus=S("sofi busca");abr=S("y se abre");inv=S("raúl es inventado");tod=S("todos querían");solo=S("solo uno estaba")
    pista(m,X,0,0,uno-.05,.02,.1,-24);pista(m,X,20,esc,ent,.5,.1,-25);pista(m,X,41,mira+.4,apa+.3,.05,.25,-20.5);pista(m,X,56,apa+.5,abr-1.15,.3,.1,-26);pista(m,X,61.5,abr,inv+.6,.0,.8,-19.5);pista(m,X,72,inv+.5,m.dur,.8,3.,-23)
    P(0,sub(90,27,2.4,1.8),1.);t=0
    while t<uno-.2: P(t,tic(.03,1800,5200),.38,pan=.2*(-1)**int(t));t+=1.
    P(S("romper el"),golpe(60,28,1.,.4),.9);P(cin,golpe(70,32,.6,.4),.6)
    rr=lambda f:np.sin(2*np.pi*np.cumsum(f*(1+.25*np.sign(np.sin(2*np.pi*19*t_(.22)))))/SR)*np.exp(-t_(.22)*9)*.4
    h=asi
    while h<uno-.25: P(h,rr(rng.uniform(700,1700)),.13+.10*(h>p1),pan=rng.uniform(-.8,.8));h+=.21 if h>p1 else .34
    P(uno,sub(70,26,2,1.8,.1),.5);P(uno,zumbido(esc-uno-.3,55),.25);P(bor,toc(1400),.35)
    for k,f in enumerate((784,659,587)): P(esc+.2+k*.5,campanilla(f),.12)
    P(S("una silla vacía"),golpe(58,28,1.,.3),.7)
    h=qui
    while h<ent-.1: P(h,tic(.03,1800,5200),.55);P(h+.01,toc(520),.14);h+=.5
    P(ent,zumbido(hab-ent,48),.35);P(hab-.45,succion(.44),.6);P(hab,sub(120,26,3,1.2,.4),1.15);P(hab+.05,campana((523.3,784,1046.5),3.,(1,.6,.4)),.28);P(hab+.05,trazo(2.4,400,1000),.15)
    P(S("a las seis"),campanilla(659),.14);P(S("es para el"),campanilla(523),.12)
    P(cor,sub(110,28,1.8,2),1.0)
    for i in range(int((apa-cor)/.21)+2): P(cor+.1+i*.21,golpe(120,55,.14,1.2),.42,pan=(-.3,.3)[i%2])
    P(cor,viento(apa-cor+.4,1.4),.5);P(apa,interruptor(),.8);P(apa,sub(70,26,2,1.8,.1),.6)
    P(sale,campanilla(784),.10);P(bus,golpe(58,28,.9,.3),.5)
    for h in (abr-1.75,abr-.95): P(h,corazon(),.75)
    P(abr-.12,puerta(.5),1.);P(abr+.15,sub(90,28,3,1.3,.1),.9);P(abr+.2,campana((523.3,659.3,784,1046.5),3.6,(1,.8,.6,.4)),.28)
    P(abr+2.1,campana((659.3,784,1046.5,1318.5),3.6,(1,.8,.6,.4)),.2)
    P(tod,golpe(60,30,.7,.3),.5);P(solo,campana((523.3,784,1046.5),3.4,(1,.6,.4)),.24)
    cierra(m,baja=.42)
