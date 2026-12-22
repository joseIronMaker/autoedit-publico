import sys;sys.path.insert(0,str(__import__("pathlib").Path(__file__).resolve().parents[1]))
from sonido import *
m=abre("v_rendija",{"a cada uno le":.2,"uno se atora":.3,"y alguien contesta":1.1,"lo que pensó":1.0,"dios mío":.3,"en unas horas":.45,"y unos setecientos":.35,"no son personas":.6,"pero falta lo":.3,"días antes":.45,"lo volvieron a":.7,"nadie les enseñó":.4},cola_=2.6,factor=1.08)
if __name__=="__main__":
    if "tiempos" in sys.argv: guion(m);sys.exit()
    S,P=m.S,m.pon;X="musica/rendija.mp3"
    cel=S("cada uno en");cerr=S("a cada uno le");ato=S("uno se atora");bod=S("en la bodega");pide=S("pide ayuda");alg=S("y alguien contesta");pen=S("lo que pensó");dios=S("dios mío");hor=S("en unas horas");set_=S("y unos setecientos");noson=S("no son personas");falta=S("pero falta lo");dias=S("días antes");volv=S("lo volvieron a");nad=S("nadie les enseñó");solo=S("solo dejaron");fin=m.E("una rendija")
    pista(m,X,0,0,alg-.9,.05,.4,-26);pista(m,X,30.,dios,hor,.1,.05,-24.5);pista(m,X,45,hor,noson-.1,.02,.05,-21);pista(m,X,75,falta,volv,.5,.4,-26);pista(m,X,90,volv,m.dur,.03,2.6,-22.5)
    P(0,sub(100,25,2.6,1.6),1.1);P(0,viento(alg,.8,90,600),.35)
    for h in (cel,S("y ninguno")): P(h,cerrojo(),.8,pan=.3)
    for k in range(6): P(.35+k*.12,cerrojo(),.28,pan=rng.uniform(-.8,.8))
    P(cerr,golpe(60,28,.9,.7),.9);P(S("algunas nadie"),puerta(.7),.45)
    P(ato,zumbido(2.6,48),.4);P(bod,puerta(.3),.35)
    for k in range(5): P(bod+.4+k*.5,toc(300+40*k),.25,pan=(-.4,.4)[k%2])
    P(S("crea una carpeta"),campanilla(660),.14);P(pide,campanilla(523),.13)
    for h in (pide+1.0,pide+1.75): P(h,corazon(),.7)
    P(alg-.5,succion(.48),.6);P(alg,sub(140,24,3.0,1.2,.9),1.3);P(alg+.02,toc(900),.4)
    P(pen,soplo(.8,400,4000),.2);P(dios,sub(120,28,2,1.8,.7),1.0);P(S("encontramos"),golpe(90,34,.6,.8),.9)
    for i in range(70): P(hor+(set_-hor)*(i/70)**.7,toc(rng.uniform(500,1500)),.05+.10*i/70,pan=rng.uniform(-.9,.9))
    P(S("setenta mil"),sub(110,26,2,1.9),.9)
    t=set_
    while t<noson-.15: P(t,golpe(74,32,.36,1.1),1.0);P(t+.02,banda(ruido(int(.12*SR)),300,2600)*np.exp(-t_(.12)*30),.4);t+=.47
    P(S("juntos"),sub(150,24,2.6,1.4,1.),1.2)
    P(noson,sub(80,26,2,1.8),.5);gi=S("inteligencias artificiales")-.1;P(gi-.45,succion(.43),.55);P(gi,sub(140,22,2.6,1.4,.9),1.25);P(gi+.02,toc(900),.4);P(S("aisladas"),cerrojo(),.9)
    P(falta,zumbido(volv-falta-.3,38),.5);P(S("les había borrado"),soplo(1.6,300,6000,.3),.45);P(S("no sabían"),golpe(60,28,.9,.3),.7)
    for k in range(9): P(volv+.05+k*.18,campanilla((523,587,659,784)[k%4]),.06,pan=rng.uniform(-.7,.7))
    P(volv,sub(130,24,2.6,1.4,.8),1.15);P(nad,viento(m.dur-nad,.7),.35);P(solo,sub(70,24,2.4,1.6,.1),.7);P(fin+.5,succion(.45),.4);P(fin+.95,sub(120,20,2.8,1.3,.7),1.2);P(fin+.95,toc(900),.35)
    cierra(m)
