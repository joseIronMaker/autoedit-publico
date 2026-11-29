"""Graba las sesiones de terminal REALES de cada clase del curso de agentes.   python graba.py a01 a02 ...   (sin ids = todas)

Cada receta teclea las órdenes en `~/tiktok/curso-agentes` y deja `piezas/<id>/cast/*.cast`. Las corridas llaman al
modelo de verdad: lo que contesta cambia de una grabación a otra, así que la voz se escribe DESPUÉS de grabar.
El código se graba en 64 columnas (`codigo`); las corridas, en 54 (`abre`): letra más grande en un video vertical.
"""
import sys

from sesion import abre, chat, codigo, limpia, rango

L = "lecciones/"
R = {}


def receta(f):
    R[f.__name__] = f
    return f


def ver(s, archivo, desde, hasta, despues=2.5):
    s.teclea("ver " + rango(archivo, desde, hasta), despues=despues)


@receta
def a01():
    with codigo("a01_agente", "01_codigo") as s:
        ver(s, L + "01_agente.py", "agente = solo.bind_tools", "dice(respuesta.text)")
    with abre("a01_agente", "02_corre") as s:
        s.teclea("python lecciones/01_agente.py", espera=240, despues=3)
    with abre("a01_agente", "03_curso") as s:
        s.teclea("ls lecciones/", despues=2.5)


@receta
def a02():
    with abre("a02_react", "01_corre", filas=44) as s:
        s.teclea("python lecciones/02_react.py", espera=240, despues=3)
    with codigo("a02_react", "02_codigo") as s:
        ver(s, L + "02_react.py", "vuelta = 0", "break")


@receta
def a03():
    with abre("a03_herramientas", "01_ficha", cols=74, filas=40) as s:
        s.teclea("python lecciones/03_herramientas.py", espera=240, despues=3)
    with codigo("a03_herramientas", "02_codigo") as s:
        ver(s, "capi/herramientas.py", "def clima(", "20 son las 8")
        ver(s, L + "03_herramientas.py", "def clima_vago", '"""Clima."""')
    with abre("a03_herramientas", "03_errores") as s:
        s.teclea("python lecciones/03_errores.py", espera=240, despues=3)


@receta
def a04():
    with codigo("a04_workflow", "01_codigo", filas=34) as s:
        ver(s, L + "04_workflow.py", "def workflow", "return [m for m")
    with abre("a04_workflow", "02_corre", filas=44) as s:
        s.teclea("python lecciones/04_workflow.py", espera=300, despues=3)


@receta
def a05():
    with codigo("a05_grafo", "01_codigo") as s:
        ver(s, L + "05_grafo.py", "class Estado", "aviso: str")
        ver(s, L + "05_grafo.py", "g = StateGraph", "grafo = g.compile")
    with abre("a05_grafo", "02_corre", filas=40) as s:
        s.teclea("python lecciones/05_grafo.py", espera=300, despues=3)
    with codigo("a05_grafo", "03_codigo_agente") as s:
        ver(s, L + "05_agente.py", "g = StateGraph", "agente = g.compile")
    with abre("a05_grafo", "04_corre_agente", filas=34) as s:
        s.teclea("python lecciones/05_agente.py", espera=300, despues=3)


@receta
def a06():
    with codigo("a06_rutas", "01_codigo_rutas") as s:
        ver(s, L + "06_rutas.py", "def clasifica", "return {\"respuesta\": final")
    with abre("a06_rutas", "02_rutas", filas=34) as s:
        s.teclea("python lecciones/06_rutas.py", espera=300, despues=3)
    with codigo("a06_rutas", "03_codigo_paralelo") as s:
        ver(s, L + "06_paralelo.py", "ramas = (", "grafo = g.compile")
    with abre("a06_rutas", "04_paralelo", filas=34) as s:
        s.teclea("python lecciones/06_paralelo.py", espera=300, despues=3)


@receta
def a07():
    with abre("a07_juez", "01_corre", filas=50) as s:
        s.teclea("python lecciones/07_juez.py", espera=300, despues=3)
    with codigo("a07_juez", "02_codigo", filas=40) as s:
        ver(s, L + "07_juez.py", "REGLAS = ", "RONDAS = 3")
        ver(s, L + "07_juez.py", "def juzga", "return \"escribe\"")


@receta
def a08():
    limpia("hilos.db*")
    with abre("a08_hilo", "01_hilo", filas=34) as s:
        chat(s, "python lecciones/08_hilo.py jueves", "Esta semana jugamos a las 9, no a las 8.")
        chat(s, "python lecciones/08_hilo.py jueves", "¿A qué hora jugamos?")
        chat(s, "python lecciones/08_hilo.py otro", "¿A qué hora jugamos?")
        s.teclea("du -h datos/hilos.db", despues=2.5)
    with codigo("a08_hilo", "02_codigo") as s:
        ver(s, L + "08_hilo.py", "archivo = sqlite3", "final = capi.invoke")


@receta
def a09():
    limpia("hilos.db*", "libreta.db*")
    with abre("a09_recuerdos", "01_libreta", filas=34) as s:
        chat(s, "python lecciones/09_recuerdos.py martes", "El Chino se lastimó: ya no va de portero.")
        s.teclea("python lecciones/09_recuerdos.py --libreta", despues=2.5)
        chat(s, "python lecciones/09_recuerdos.py jueves", "¿Quién va de portero hoy?")
    with codigo("a09_recuerdos", "02_codigo") as s:
        ver(s, L + "09_recuerdos.py", "@tool", "(vacía)")


@receta
def a10():
    limpia("hilos.db*", "estado.json")
    with abre("a10_permiso", "01_pausa", filas=34) as s:
        chat(s, "python lecciones/10_permiso.py", "Aparta la cancha para el jueves.")
        s.teclea("cat datos/estado.json", despues=2.0)
        s.teclea("python lecciones/10_permiso.py --responde sí", espera=240, despues=2.5)
        s.teclea("cat datos/estado.json", despues=2.5)
    with codigo("a10_permiso", "02_codigo") as s:
        ver(s, L + "10_permiso.py", "@tool", "{\"dia\": dia, \"hora\": hora})")
    limpia("estado.json")


@receta
def a11():
    with abre("a11_equipo", "01_corre", filas=34) as s:
        s.teclea("wc -l datos/chat_grupo.txt", despues=1.5)
        s.teclea("python lecciones/11_equipo.py", espera=300, despues=3)
    with codigo("a11_equipo", "02_codigo", filas=34) as s:
        ver(s, L + "11_equipo.py", "lector = create_agent", "return final[\"messages\"][-1].text")


@receta
def a12():
    with codigo("a12_trazas", "01_codigo") as s:
        ver(s, L + "12_trazas.py", "vigilante = CallbackHandler", "\"langfuse_tags\"")
    with abre("a12_trazas", "02_corre", filas=34) as s:
        chat(s, "python lecciones/12_trazas.py", "Arma los equipos del jueves y dime si llueve.", espera=300, despues=3)


@receta
def a13():
    limpia("estado.json")
    with abre("a13_evals", "01_v1", cols=64, filas=34) as s:
        s.teclea("python lecciones/13_evals.py v1", espera=600, despues=3)
    with abre("a13_evals", "02_v2", cols=64, filas=34) as s:
        s.teclea("python lecciones/13_evals.py v2", espera=600, despues=3)


@receta
def a13b():
    with codigo("a13_evals", "03_codigo", filas=34) as s:
        ver(s, L + "13_evals.py", "def tarea", "comment=f\"usó")
        ver(s, L + "13_evals.py", "PROMPTS = {", "}")


@receta
def a14():
    limpia("hilos.db*", "libreta.db*", "estado.json")
    with abre("a14_limites", "01_corre", cols=64, filas=34) as s:
        s.teclea("python lecciones/14_limites.py", espera=900, despues=3)


@receta
def a14b():
    limpia("hilos.db*", "libreta.db*", "estado.json")
    with codigo("a14_limites", "02_codigo", filas=34) as s:
        ver(s, "capi/agente.py", "def arma():", "store=libreta)")
        ver(s, L + "14_limites.py", "con_tope = create_agent", "run_limit=4")
    with abre("a14_limites", "03_capi", filas=34) as s:
        chat(s, "python -m capi jueves", "Aparta la cancha del jueves y dime quién debe.", espera=300)
        s.teclea("python -m capi jueves --aprueba", espera=300, despues=3)
    limpia("estado.json")


# ------------------------------------------------------------------ segunda parte: el agente hacia afuera (clases 15 a 20)
import subprocess
import time

import urllib.request

from sesion import CURSO


def _espera(url, tope=90):
    """Espera a que un servidor local conteste (el de A2A tarda de 3 a 20 s en arrancar)."""
    fin = time.time() + tope
    while time.time() < fin:
        try:
            if urllib.request.urlopen(url, timeout=2).status == 200:
                return True
        except OSError:
            pass
        time.sleep(0.5)
    raise SystemExit(f"{url} no contestó")


def _apaga(patron):
    subprocess.run(["pkill", "-f", patron])
    time.sleep(1.0)


@receta
def a15():
    with codigo("a15_guardrails", "01_codigo", filas=40) as s:
        s.teclea("ls capi/guardas/", despues=1.5)
        s.teclea("cat capi/guardas/flujos.co", despues=2.5)
        s.teclea("ver capi/guardas/actions.py", despues=2.5)
    with abre("a15_guardrails", "02_corre", filas=50) as s:
        s.teclea("python lecciones/15_guardrails.py", espera=600, despues=3)


@receta
def a16():
    with codigo("a16_mcp", "01_codigo", filas=44) as s:
        ver(s, "capi/servidor_mcp.py", "servidor = FastMCP", "servidor.run()")
        ver(s, L + "16_mcp.py", "SERVIDORES = {", "herramientas = await cliente.get_tools")
    with abre("a16_mcp", "02_corre", filas=40) as s:
        s.teclea("python lecciones/16_mcp.py", espera=300, despues=3)


@receta
def a17():
    a17t()
    tarjeta = "http://127.0.0.1:9999/.well-known/agent-card.json"
    servidor = subprocess.Popen([str(CURSO / ".venv/bin/python"), "capi/cancha_a2a.py"], cwd=CURSO, stdout=subprocess.DEVNULL,
                                env={**__import__("os").environ, **__import__("sesion").entorno()})
    try:
        _espera(tarjeta)
        with abre("a17_a2a", "02_corre", filas=40) as s:
            s.teclea("python lecciones/17_a2a.py", espera=300, despues=3)
    finally:
        servidor.terminate()
    with codigo("a17_a2a", "03_codigo", filas=44) as s:
        ver(s, L + "17_a2a.py", "@tool", "return")
        ver(s, "capi/cancha_a2a.py", "AgentCard(", "skills=")


@receta
def a17t():
    """Solo la tarjeta: arranca el agente de la cancha y le pide su tarjeta. No llama al modelo, así que se puede regrabar
    sin tocar `02_corre`. (La primera toma salió con dos grabaciones encimadas en el mismo archivo: dos `a17` a la vez.)"""
    _apaga("capi/cancha_a2a.py")
    with abre("a17_a2a", "01_tarjeta", cols=72, filas=52) as s:
        s.teclea("python capi/cancha_a2a.py &", despues=0.5)
        s.espera_texto("atiende por A2A", tope=90)
        s.marca("servidor_listo")
        s.pausa(1.5)
        s.tecla("\r", espera=0.6)
        s.teclea("curl -s localhost:9999/.well-known/agent-card.json | python -m json.tool --no-ensure-ascii", espera=60, despues=3)
    _apaga("capi/cancha_a2a.py")


@receta
def a17b():
    """Lo que el agente de la cancha sabe y no cuenta: su agenda (con quién apartó) y el código que decide qué le llega al modelo."""
    with codigo("a17_a2a", "04_agenda", filas=40) as s:
        s.teclea("cat datos/agenda_cancha.json", despues=2.5)
        ver(s, "capi/cancha_a2a.py", "def agenda", "pesos la hora")


@receta
def a18():
    with abre("a18_ontologia", "01_ontologia", filas=40) as s:
        s.teclea("wc -l datos/chat_grupo.txt", despues=1.5)
        s.teclea("python lecciones/18_ontologia.py", espera=900, despues=3)
    with abre("a18_ontologia", "02_grafo", filas=34) as s:
        s.teclea("python lecciones/18_grafo.py", espera=300, despues=3)
    with codigo("a18_ontologia", "03_codigo", filas=44) as s:
        ver(s, L + "18_ontologia.py", "class Relacion", "relaciones: list[Relacion]")
        ver(s, L + "18_ontologia.py", "nombres = tuple", "Hechos = create_model")
        ver(s, L + "18_grafo.py", "@tool(description", "Nada con esa")


@receta
def a19():
    with abre("a19_rag", "01_corre", filas=50) as s:
        s.teclea("python lecciones/19_rag.py", espera=400, despues=3)
    with codigo("a19_rag", "02_codigo", filas=44) as s:
        ver(s, L + "19_rag.py", "texto = (RAIZ", "indice = InMemoryVectorStore")
        ver(s, L + "19_rag.py", "def trae", "return trae(pregunta)")
        s.teclea("grep -n '^2[4-6]\\.' datos/reglamento.md", despues=2.5)


@receta
def a20(solo_codigo=False):
    if solo_codigo:
        return _a20_codigo()
    limpia("hilos.db*", "libreta.db*", "estado.json")
    _apaga("uvicorn capi.api")
    with abre("a20_servicio", "01_revisa", filas=30) as s:
        s.teclea("cat bin/revisa | tail -5", despues=2.0)
        s.teclea("bin/revisa", espera=600, despues=3)
    with abre("a20_servicio", "02_servicio", cols=78, filas=34) as s:
        s.teclea("uvicorn capi.api:app --port 8000 --log-level warning &", despues=0.5)
        _espera("http://127.0.0.1:8000/salud")
        s.pausa(1.0)
        s.tecla("\r", espera=0.6)
        s.teclea("""curl -s localhost:8000/mensaje --json '{"hilo": "jueves", "texto": "¿Cuántos vamos el jueves?"}'""", espera=200, despues=2.5)
        s.tecla("\r", espera=0.4)
        s.teclea("""curl -s localhost:8000/mensaje --json '{"hilo": "jueves", "texto": "Aparta la cancha del jueves."}'""", espera=200, despues=2.5)
        s.tecla("\r", espera=0.4)
        s.teclea("curl -s -X POST localhost:8000/aprueba/jueves", espera=200, despues=2.5)
        s.tecla("\r", espera=0.4)
        s.teclea("kill %1", despues=1.5)
    _apaga("uvicorn capi.api")
    _a20_codigo()
    limpia("hilos.db*", "libreta.db*", "estado.json")


def _a20_codigo():
    with codigo("a20_servicio", "03_codigo", filas=44) as s:
        ver(s, "capi/api.py", "@app.post(\"/mensaje\")", "return _contesta(agente.invoke(si")
        s.teclea("ls lecciones/", despues=2.5)


if __name__ == "__main__":
    for ident in sys.argv[1:] or sorted(R):
        print("grabando", ident, flush=True)
        R[ident]()
