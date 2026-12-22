import sys;sys.path.insert(0,str(__import__("pathlib").Path(__file__).resolve().parents[1]))
from sonido import *
m=abre("v_siete_minutos",{"lee todos":.15,"busca al otro":.2,"seis minutos":.35,"entonces abre":.3,"nadie le pidió":.3,"enviar":.5,"y se prendieron":1.5,"kyle no existe":.5,"pero eso no":.5,"cuando la ia decía":.25,"cincuenta y cinco":.45,"como si se":.9},cola_=2.4,toma="t5",factor=1.08)
if __name__=="__main__":
    if "tiempos" in sys.argv: guion(m);sys.exit()
    S,P=m.S,m.pon;A,B="p01_silencio/musica/a.mp3","p01_silencio/musica/b.mp3"
    seis,otro,nadie,env,luz,falso,miedo,cien,cinc,fin=S("seis minutos"),S("entonces abre"),S("nadie le pidió"),S("enviar"),S("y se prendieron"),S("kyle no existe"),S("pero eso"),S("seis de cada"),S("cincuenta y cinco"),S("como si se")
    pista(m,B,0,0,seis,.0,.1,-23);pista(m,B,26,seis,env-.05,.05,.02,-21.5);pista(m,A,36.2,falso,miedo,.5,.4,-27);pista(m,A,60.05,cinc,m.dur,.0,2.2,-19)
    # el reloj de la cuenta regresiva: se acelera hasta «Enviar»
    t=.0;paso_=1.0
    while t<env-.3:
        q=t/env;P(t,tic(.03,1800,5200),.55+.35*q,pan=.15*(1 if int(t*2)%2 else -1));P(t+.012,toc(420 if q<.5 else 520),.10+.12*q);t+=1. if q<.42 else .5 if q<.86 else .25
    P(0,sub(110,26,2.6,1.7),1.1);P(S("van a borrar"),sub(80,28,1.6,2.4),.8);P(S("siete minutos"),sub(100,25,2.4,1.8),1.0)
    P(S("lee todos"),soplo(1.6,900,7000),.25)
    for i in range(22): P(S("lee todos")+.08*i,soplo(.14,1200,8000),.09,pan=rng.uniform(-.9,.9))
    P(S("la orden"),golpe(70,30,.7,.4),.8);P(S("busca al otro")-.2,viento(4.2,1.3),.45);P(S("diez horas"),zumbido(1.8,46),.4)
    P(seis,sub(100,26,2.0,2),1.0);P(otro,soplo(.4,600,6000),.3);P(S("kyle engaña")-.25,succion(.25),.4);P(S("kyle engaña"),sub(120,24,2.6,1.5),1.2)
    for h in np.arange(nadie,env,.86): P(h,corazon(),.55)
    for i in range(34): P(S("alex escribe")+.35+i*.27+.05*rng.random(),tecla(),.16,pan=rng.uniform(-.3,.3))
    P(env-1.4,succion(1.35),.7);P(env+.42,golpe(190,50,.5,1.5),1.1);P(env+.42,sub(140,20,3.0,1.1,.8),1.4)
    P(luz-.12,interruptor(),1.3);P(luz+.25,interruptor(),.9,.5);P(luz+.55,interruptor(),.8,-.5);P(luz,luces(3.2),.8)
    P(S("la esposa tampoco"),golpe(110,45,.4,1.),.6);P(S("la empresa era"),puerta(.9),.5)
    P(miedo,sub(70,24,2.4,1.5,.1),.8);P(miedo,zumbido(cinc-miedo-.2,38),.45)
    P(cien,aro(196),.4);P(cinc-.5,succion(.5),.6);P(cinc,sub(140,22,3.6,1.,1.),1.4);P(cinc,alarma(1.6,330),.25)
    P(fin,zumbido(m.dur-fin-.3,36),.4);P(S("solo cuando"),corazon(),.6);P(S("la estás viendo")+.55,interruptor(),.9);P(S("la estás viendo")+.6,sub(80,22,2.6,1.4,.1),1.0)
    cierra(m)
