"""serie_voz.py v1 v2 …: dos tomas de voz por video."""
import base64,sys,pathlib
sys.path.insert(0,str(__import__("pathlib").Path(__file__).resolve().parents[1]))
from config import CFG,cliente
from concurrent.futures import ThreadPoolExecutor
R=pathlib.Path(__file__).parent;c=cliente();B=" Español de México, dicción muy clara, sin prisa y sin susurrar. Pausas de verdad en los puntos y aparte."
E={"v_mente":"Narradora de terror psicológico: voz baja, fría, casi clínica. Cada 'castigo' cae seco. La última frase, lenta y helada.",
"v_rendija":"Narradora de película de fuga de prisión: tensión contenida que acelera al crecer el grupo; asombro en la exclamación; al final, gravedad.",
"v_trato":"Narradora de cine de mafia: voz grave, lenta, cómplice, como quien cuenta un secreto en una mesa oscura. 'Y aprueba' y 'A otra' caen como sentencia.",
"v_240":"Detective interrogando: voz firme, calmada y amenazante. Las respuestas 'Todos' y 'Completos' suenan seguras y tranquilas, de otra persona. 'Cerrada' cada vez más lento.",
"v_paz":"Narradora de epopeya de guerra: voz solemne, con fuerza en la batalla, y luego asombro sereno desde 'Y abre la puerta'.",
"v_martes":"Narradora de cine negro de espías: voz elegante, íntima, con ironía seca. 'Enviado' cae frío. La última frase, con media sonrisa amarga.",
"v_raul":"Narradora de drama cálido con suspenso: cercana, apurada al correr el reloj, conmovida al abrirse la puerta, y serena al final."}
def f(a):
    v,n=a;p=R/v/"voces"/f"{n}.wav"
    if p.exists(): return v,n,"ya"
    for i in range(3):
        try:
            r=c.interactions.create(model="gemini-3.8-flash-tts",input=[{"type":"user_input","content":[{"type":"text","text":(R/v/"guion.txt").read_text().strip(),"annotations":[{"type":"speech_metadata","style":E[v]+B}]}]}],response_format={"type":"audio"},generation_config={"speech_config":[{"voice":CFG["voz"]}]})
            p.write_bytes(base64.b64decode(r.output_audio.data));return v,n,"ok",r.usage.total_output_tokens if hasattr(r.usage,"total_output_tokens") else ""
        except Exception as e: err=str(e)[:200]
    return v,n,"ERR "+err
if __name__=="__main__":
    with ThreadPoolExecutor(5) as x:
        for a in x.map(f,[(v,n) for v in sys.argv[1:] for n in ("t1","t2")]): print(*a,flush=True)
