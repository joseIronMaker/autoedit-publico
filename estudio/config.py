"""Cliente de Gemini y modelos del motor nuevo: una sola puerta, leída de config.yaml."""
import os
from pathlib import Path

import yaml
from dotenv import load_dotenv

RAIZ = Path(__file__).resolve().parents[1]
load_dotenv(RAIZ / ".env")
CFG = yaml.safe_load((RAIZ / "config.yaml").read_text(encoding="utf-8"))["estudio"]


def cliente():
    from google import genai
    # v1beta A PROPÓSITO (21-nov-2026): con google-genai 3.x el cliente apunta a v1 por defecto, y ahí NO están
    # los modelos de voz ni de música (gemini-3.8-flash-lite-tts, lyria-3.5): daban 404 "model not found".
    return genai.Client(api_key=os.environ["GEMINI_API_KEY"], http_options={"api_version": "v1beta"})
