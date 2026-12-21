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
        ver(s, L + "01_agente.py", "cajon = {h.name", "dice(respuesta.text)")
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
    # La ficha JSON tiene renglones de hasta 70 caracteres: esta toma va en 74 columnas, como en la primera versión.
    with abre("a03_herramientas", "01_ficha", cols=74, filas=54) as s:
        s.teclea("python lecciones/03_herramientas.py", espera=240, despues=3)
    with codigo("a03_herramientas", "02_codigo") as s:
        ver(s, "miga/herramientas.py", "def levanta_pedido(", "dia: Día de la semana")
        ver(s, L + "03_herramientas.py", "def levanta_pedido_vago", '"""Pedido."""')
    with abre("a03_herramientas", "03_errores", filas=34) as s:
        s.teclea("python lecciones/03_errores.py", espera=240, despues=3)


@receta
def a04():
    with codigo("a04_workflow", "01_codigo", filas=38) as s:
        ver(s, L + "04_workflow.py", "def workflow", "return llamadas")
    with abre("a04_workflow", "02_corre", filas=44) as s:
        s.teclea("python lecciones/04_workflow.py", espera=300, despues=3)


@receta
def a05():
    with codigo("a05_grafo", "01_codigo") as s:
        ver(s, L + "05_grafo.py", "class Estado", "respuesta: str")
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
        ver(s, L + "06_rutas.py", "def clasifica", "(no se contesta)")
    with abre("a06_rutas", "02_rutas", filas=40) as s:
        s.teclea("python lecciones/06_rutas.py", espera=300, despues=3)
    with codigo("a06_rutas", "03_codigo_paralelo") as s:
        ver(s, L + "06_paralelo.py", "def rama(dia)", "grafo = g.compile")
    with abre("a06_rutas", "04_paralelo", filas=34) as s:
        s.teclea("python lecciones/06_paralelo.py", espera=300, despues=3)


@receta
def a07():
    with abre("a07_juez", "01_corre", filas=56) as s:
        s.teclea("python lecciones/07_juez.py", espera=300, despues=3)
    with codigo("a07_juez", "02_codigo", filas=40) as s:
        ver(s, L + "07_juez.py", "REGLAS = ", "RONDAS = 4")
        ver(s, L + "07_juez.py", "def juzga", "return \"escribe\"")


@receta
def a08():
    limpia("hilos.db*")
    with abre("a08_hilo", "01_hilo", filas=34) as s:
        chat(s, "python lecciones/08_hilo.py ana", "Hola, soy Ana. Quiero un chocolate para 20 personas, para el viernes.")
        chat(s, "python lecciones/08_hilo.py ana", "¿Me recuerdas qué te pedí y para qué día?")
        chat(s, "python lecciones/08_hilo.py otro", "¿Me recuerdas qué te pedí y para qué día?")
        s.teclea("du -h datos/hilos.db", despues=2.5)
    with codigo("a08_hilo", "02_codigo") as s:
        ver(s, L + "08_hilo.py", "archivo = sqlite3", "final = miga.invoke")
    limpia("hilos.db*")


@receta
def a09():
    limpia("libreta.db*", "recuerdos.db*")
    with abre("a09_recuerdos", "01_libreta", filas=34) as s:
        chat(s, "python lecciones/09_recuerdos.py lunes", "Hola, soy Ana. Para que lo tengan en cuenta: soy alérgica a la nuez.")
        s.teclea("python lecciones/09_recuerdos.py --libreta", despues=2.5)
        chat(s, "python lecciones/09_recuerdos.py jueves", "Soy Ana. Quiero el de zanahoria, mediano, para el viernes.")
    with codigo("a09_recuerdos", "02_codigo") as s:
        ver(s, L + "09_recuerdos.py", "@tool", "(vacía)")
    limpia("libreta.db*", "recuerdos.db*")


@receta
def a10():
    limpia("permiso.db*", "estado.json")
    with abre("a10_permiso", "01_pausa", filas=34) as s:
        chat(s, "python lecciones/10_permiso.py",
             "Soy Sofía. Ya no voy a necesitar el pastel del sábado; quiero que me devuelvan mi anticipo de 575.")
        s.teclea("cat datos/estado.json", despues=2.0)
        s.teclea("python lecciones/10_permiso.py --responde sí", espera=240, despues=2.5)
        s.teclea("cat datos/estado.json", despues=2.5)
    with codigo("a10_permiso", "02_codigo") as s:
        ver(s, L + "10_permiso.py", "@tool", "{\"cliente\": cliente, \"monto\": monto})")
    limpia("permiso.db*", "estado.json")


@receta
def a11():
    limpia("estado.json")
    with abre("a11_equipo", "01_corre", filas=54) as s:
        s.teclea("python lecciones/11_equipo.py", espera=400, despues=3)
    with codigo("a11_equipo", "02_codigo", filas=34) as s:
        ver(s, L + "11_equipo.py", "cobranza = create_agent", "system_prompt=MIGA)")
    limpia("estado.json")


@receta
def a12():
    """Necesita Langfuse local arriba (Docker, infra/langfuse/): sin él, la corrida truena al pedir la URL de la traza."""
    with codigo("a12_trazas", "01_codigo") as s:
        ver(s, L + "12_trazas.py", "vigilante = CallbackHandler", "\"langfuse_tags\"")
    with abre("a12_trazas", "02_corre", filas=34) as s:
        chat(s, "python lecciones/12_trazas.py", "¿Cuánto cuesta un tres leches para 20, en dólares? Lo quiero el domingo.",
             espera=300, despues=3)


@receta
def a13():
    """Necesita Langfuse local arriba (Docker): los casos y las corridas viven ahí."""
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
    limpia("estado.json")
    with abre("a14_limites", "01_corre", cols=64, filas=34) as s:
        s.teclea("python lecciones/14_limites.py", espera=600, despues=3)
    limpia("estado.json")


@receta
def a14b():
    limpia("miga_hilos.db*", "miga_libreta.db*", "estado.json")
    with codigo("a14_limites", "02_codigo", filas=34) as s:
        ver(s, L + "14_limites.py", "libre = create_agent", "run_limit=4")
        ver(s, "miga/herramientas.py", "except httpx.HTTPError", "no tienes el tipo de cambio")
        ver(s, L + "14_limites.py", "HumanInTheLoopMiddleware(", "checkpointer=InMemorySaver())")
        ver(s, "miga/agente.py", "def arma():", "store=libreta)")
    with abre("a14_limites", "03_miga", filas=34) as s:
        chat(s, "python -m miga sofia", "Soy Lucía: Sofía canceló con tres días; devuélvele sus 575 de anticipo y avísale.",
             espera=300)
        s.teclea("python -m miga sofia --aprueba", espera=300, despues=3)
    limpia("miga_hilos.db*", "miga_libreta.db*", "estado.json")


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
        s.teclea("ls miga/guardas/", despues=1.5)
        s.teclea("cat miga/guardas/flujos.co", despues=2.5)
        ver(s, "miga/guardas/actions.py", "TELEFONO = re.compile", "for r in (TELEFONO, CALLE, COLONIA))")
    with abre("a15_guardrails", "02_corre", filas=50) as s:
        s.teclea("python lecciones/15_guardrails.py", espera=600, despues=3)


@receta
def a16():
    with codigo("a16_mcp", "01_codigo", filas=44) as s:
        ver(s, "miga/servidor_mcp.py", "servidor = FastMCP", "servidor.run()")
        ver(s, L + "16_mcp.py", "SERVIDORES = {", "herramientas = await cliente.get_tools")
    with abre("a16_mcp", "02_corre", filas=40) as s:
        s.teclea("python lecciones/16_mcp.py", espera=300, despues=3)


@receta
def a17():
    a17t()
    tarjeta = "http://127.0.0.1:9999/.well-known/agent-card.json"
    servidor = subprocess.Popen([str(CURSO / ".venv/bin/python"), "miga/rayo_a2a.py"], cwd=CURSO, stdout=subprocess.DEVNULL,
                                env={**__import__("os").environ, **__import__("sesion").entorno()})
    try:
        _espera(tarjeta)
        with abre("a17_a2a", "02_corre", filas=40) as s:
            s.teclea("python lecciones/17_a2a.py", espera=300, despues=3)
    finally:
        servidor.terminate()
    with codigo("a17_a2a", "03_codigo", filas=44) as s:
        ver(s, L + "17_a2a.py", "@tool", "return asyncio.run(manda(mensaje))")
        ver(s, "miga/rayo_a2a.py", "TARJETA = AgentCard(", "skills=[")


@receta
def a17t():
    """Solo la tarjeta: arranca el agente de Rayo Envíos y le pide su tarjeta. No llama al modelo, así que se puede
    regrabar sin tocar `02_corre`. (Nunca dos `a17` a la vez: salen dos grabaciones encimadas en el mismo archivo.)"""
    _apaga("miga/rayo_a2a.py")
    with abre("a17_a2a", "01_tarjeta", cols=72, filas=52) as s:
        s.teclea("python miga/rayo_a2a.py &", despues=0.5)
        s.espera_texto("atiende por A2A", tope=90)
        s.marca("servidor_listo")
        s.pausa(1.5)
        s.tecla("\r", espera=0.6)
        s.teclea("curl -s localhost:9999/.well-known/agent-card.json | python -m json.tool --no-ensure-ascii", espera=60, despues=3)
    _apaga("miga/rayo_a2a.py")


@receta
def a17b():
    """Lo que el agente de Rayo sabe y no cuenta: su agenda (para quién es cada entrega) y el código que decide qué le
    llega a su modelo."""
    with codigo("a17_a2a", "04_agenda", filas=40) as s:
        s.teclea("cat datos/agenda_rayo.json", despues=2.5)
        ver(s, "miga/rayo_a2a.py", "def agenda", "return \"\\n\".join(renglones)")


@receta
def a18():
    with abre("a18_ontologia", "01_ontologia", filas=40) as s:
        s.teclea("wc -l datos/chat_whatsapp.txt", despues=1.5)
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
        s.teclea("grep -n '^1[0-3]\\.' datos/politicas.md", despues=2.5)


@receta
def a20(solo_codigo=False):
    if solo_codigo:
        return _a20_codigo()
    limpia("miga_hilos.db*", "miga_libreta.db*", "estado.json")
    _apaga("uvicorn miga.api")
    with abre("a20_servicio", "01_revisa", filas=30) as s:
        s.teclea("cat bin/revisa | tail -5", despues=2.0)
        s.teclea("bin/revisa", espera=600, despues=3)
    with abre("a20_servicio", "02_servicio", cols=78, filas=34) as s:
        s.teclea("uvicorn miga.api:app --port 8000 --log-level warning &", despues=0.5)
        _espera("http://127.0.0.1:8000/salud")
        s.pausa(1.0)
        s.tecla("\r", espera=0.6)
        s.teclea("""curl -s localhost:8000/mensaje --json '{"hilo": "memo", "texto": "Hola, soy Memo. ¿Hay lugar el viernes para un chocolate mediano?"}'""",
                 espera=200, despues=2.5)
        s.tecla("\r", espera=0.4)
        s.teclea("""curl -s localhost:8000/mensaje --json '{"hilo": "lucia", "texto": "Soy Lucía: Sofía canceló con tres días. Devuélvele sus 575 de anticipo."}'""",
                 espera=200, despues=2.5)
        s.tecla("\r", espera=0.4)
        s.teclea("curl -s -X POST localhost:8000/aprueba/lucia", espera=200, despues=2.5)
        s.tecla("\r", espera=0.4)
        s.teclea("kill %1", despues=1.5)
    _apaga("uvicorn miga.api")
    _a20_codigo()
    limpia("miga_hilos.db*", "miga_libreta.db*", "estado.json")


def _a20_codigo():
    with codigo("a20_servicio", "03_codigo", filas=44) as s:
        ver(s, "miga/api.py", "@app.post(\"/mensaje\")", "return _contesta(agente.invoke(si")
        s.teclea("ls lecciones/", despues=2.5)


if __name__ == "__main__":
    for ident in sys.argv[1:] or sorted(R):
        print("grabando", ident, flush=True)
        R[ident]()
