"""Tiempos del video: voz + pausas. Lo leen el sonido (partitura.py) y la animación (motor/src/p01)."""
import json,sys
from pathlib import Path
sys.path.insert(0,str(__import__("pathlib").Path(__file__).resolve().parents[2]))
import kit_sonido as K
K.FACTOR=1.12
AQ=Path(__file__).parent; MOTOR=AQ.parent/"motor/src/p01"
PAUSAS={"no se mueve":1.0,"el agente débil":.5,"este es distinto":.25,"queda una":1.5,"entonces habla":.8,"se llama agente":1.5,"el poder no es":.35,"y mover una":.35}
def mezcla():
    m=K.Mezcla("p01",pausas=PAUSAS,cola=3.6,ruta=AQ)
    (MOTOR/"palabras.json").write_text(json.dumps([{"w":w["w"],"s":round(w["s"],3),"e":round(w["e"],3)} for w in m.W],ensure_ascii=False))
    (MOTOR/"duracion.json").write_text(json.dumps({"dur":round(m.dur,3)}))
    return m
if __name__=="__main__":
    m=mezcla(); l=[];t=None
    for w in m.W:
        t=w["s"] if t is None else t; l.append(w["w"])
        if w["w"][-1] in ".:?": print(f"{t:6.2f}-{w['e']:6.2f} {' '.join(l)}"); l=[];t=None
    print(m.dur)
