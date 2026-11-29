"""Pregunta al modelo que oye (el crítico del estudio) cómo dijo la narradora ciertos términos.   oye.py <voz.wav> término1 término2 ...

Sirve para los nombres en inglés (while, LangGraph, Langfuse, tokens): la tabla SUENA de `guiones.py` se corrige con lo que
se oye, no con lo que uno supone."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[3]))
from google.genai import types  # noqa: E402

from config import CFG, cliente  # noqa: E402

audio, terminos = Path(sys.argv[1]), sys.argv[2:]
c = cliente()                                      # con nombre: si se suelta, el cliente se cierra antes de pedir
r = c.models.generate_content(
    model=CFG["critica"],
    contents=[types.Part.from_bytes(data=audio.read_bytes(), mime_type="audio/wav"),
              "Escucha esta narración en español de México. Para cada uno de estos términos, dime cómo lo pronunció la "
              "narradora (escríbelo tal como suena, sílaba por sílaba) y si un hispanohablante que conoce el término lo "
              "reconocería sin esfuerzo (sí/no). Si un término no aparece, dilo. Una línea por término, sin más texto.\n"
              "Términos: " + ", ".join(terminos)])
print(r.text)
