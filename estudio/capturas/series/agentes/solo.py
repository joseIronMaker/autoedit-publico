"""¿Se entiende solo? Gemini ve UNA clase sin ningún contexto, como alguien que se la topa en TikTok, y dice qué no entendió.

Es la segunda revisión de la regla del canal «cada video se entiende solo» (la primera es `revisa_solo` en guiones.py, sobre
el texto). Aquí se juzga el video terminado: imagen, voz y rótulos juntos.

    python estudio/capturas/series/agentes/solo.py estudio/capturas/piezas/a01_agente/final.mp4
Escribe <video>.solo.json junto al video y lo imprime.
"""
import pathlib
import sys
import time

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[3]))
from google.genai import types  # noqa: E402
from config import CFG, cliente  # noqa: E402

PROMPT = """Te topaste con este video en TikTok. No sabes nada del canal ni de otros videos: es lo único que has visto.
Velo y óyelo completo, y contesta como ese espectador, con marcas de tiempo. No halagues: lo útil es lo que no se entiende.
Responde solo JSON:
{"que_entendi_en_una_frase":"",
 "el_problema_del_principio":{"cual_es":"", "en_que_segundo_lo_entendi":n},
 "terminos_que_no_entendi":[{"t":"","termino":"","por_que":""}],
 "cosas_que_suponen_que_ya_vi_otro_video":[{"t":"","que":""}],
 "personajes_o_negocios_que_no_se_presentan":[{"t":"","quien":""}],
 "se_cierra_el_problema_del_principio":{"si_o_no":"", "como":""},
 "momentos_donde_me_perdi":[{"t":"","por_que":""}],
 "se_entiende_solo_0a10":n}"""


def sube(c, p):
    f = c.files.upload(file=p)
    while f.state and f.state.name == "PROCESSING":
        time.sleep(3)
        f = c.files.get(name=f.name)
    return f


if __name__ == "__main__":
    video = pathlib.Path(sys.argv[1])
    c = cliente()
    v = sube(c, str(video))
    try:
        r = c.models.generate_content(model=CFG["critica"], contents=[v, PROMPT],
                                      config=types.GenerateContentConfig(response_mime_type="application/json"))
    finally:
        try:
            c.files.delete(name=v.name)
        except Exception:
            pass
    sal = video.with_suffix(".solo.json")
    sal.write_text(r.text, encoding="utf-8")
    print(r.text)
