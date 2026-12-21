"""Cuánto se parece cada regla a cada búsqueda de la corrida (la misma partición y el mismo modelo de vectores que
lecciones/19_rag.py). Escribe parecidos.json junto a este archivo.

Corre con el venv del curso y la llave de la sesión de grabación (la misma que usa graba.py):
    cd estudio/capturas/series/agentes && python -c "import os,subprocess,sys; sys.path.insert(0,'.'); from sesion import entorno, CURSO; subprocess.run([str(CURSO/'.venv/bin/python'), os.path.abspath('../../piezas/a19_rag/parecidos.py')], cwd=CURSO, env={**os.environ, **entorno()})"
"""
import json
from pathlib import Path
from langchain_core.vectorstores import InMemoryVectorStore
from langchain_google_genai import GoogleGenerativeAIEmbeddings
from miga.config import RAIZ

texto = (RAIZ / "datos" / "politicas.md").read_text()
reglas = [p.strip() for p in texto.split("\n\n") if p[:1].isdigit()]
indice = InMemoryVectorStore.from_texts(reglas, GoogleGenerativeAIEmbeddings(model="gemini-embedding-001"))
out = {}
for q in ["cancelacion", "anticipo", "Si cancelo con 30 horas, ¿me devuelven?"]:
    res = indice.similarity_search_with_score(q, k=len(reglas))
    out[q] = {d.page_content.split(".", 1)[0]: round(s, 4) for d, s in res}
    print(q, list(out[q].items())[:5])
Path(__file__).with_name("parecidos.json").write_text(json.dumps(out, ensure_ascii=False, indent=1))
