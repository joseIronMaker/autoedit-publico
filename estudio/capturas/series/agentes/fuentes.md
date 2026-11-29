# Fuentes del «Curso de agentes»

De dónde sale cada dato que dice la voz. Las cifras de corridas son las de la sesión grabada el 29-nov-2026
(`piezas/<id>/cast/*.cast`; se leen con `python3 series/agentes/vecast.py <cast>`); si una sesión se regraba, cambian.

## Externas (verificadas el 29-nov-2026)

- **Anthropic, «Building effective agents»**, 19-dic-2024, Erik S. y Barry Zhang.
  <https://www.anthropic.com/engineering/building-effective-agents>
  - «They are typically just LLMs using tools based on environmental feedback in a loop.» (clase 1; foto en `a01_agente/web/`)
  - «Workflows are systems where LLMs and tools are orchestrated through predefined code paths.» / «Agents, on the other hand,
    are systems where LLMs dynamically direct their own processes and tool usage…» (clase 4; foto en `a04_workflow/web/`)
  - «…we recommend finding the simplest solution possible, and only increasing complexity when needed.» (clase 4)
  - Patrones: prompt chaining, routing, parallelization, orchestrator-workers, evaluator-optimizer (clases 4 a 7 y 11).
    Evaluator-optimizer: «one LLM call generates a response while another provides evaluation and feedback in a loop».
- **ReAct**: Yao, Zhao, Yu, Du, Shafran, Narasimhan y Cao, «ReAct: Synergizing Reasoning and Acting in Language Models»,
  enviado el 6-oct-2022. <https://arxiv.org/abs/2210.03629>. El abstract: «generate both reasoning traces and task-specific
  actions in an interleaved manner» (clase 2; foto en `a02_react/web/`).
- **Precios de Gemini** (página de precios de la API; leída por un agente, no fotografiada): `gemini-3.8-flash` $0.75 de
  entrada y $3.75 de salida por millón de tokens hasta el 31-dic-2026 (la salida incluye razonamiento). Clase 12.
- **Langfuse es de código abierto**: <https://github.com/langfuse/langfuse>; el curso corre la versión 4.88.0 con el
  `docker-compose.yml` oficial (limitado a `127.0.0.1` y sin reinicio automático).
- **El pronóstico**: Open-Meteo (<https://open-meteo.com>), sin llave, para el centro de la Ciudad de México.
- **NeMo Guardrails** (NVIDIA): <https://github.com/NVIDIA-NeMo/Guardrails>. El «About» del repositorio: «NeMo Guardrails is
  an open-source library for applying programmable safety and security controls to LLM and agentic applications.» (clase 15;
  foto en `a15_guardrails/web/`). El curso corre la versión 0.25.0.
- **MCP**: «Introducing the Model Context Protocol», Anthropic, 25-nov-2024,
  <https://www.anthropic.com/news/model-context-protocol> («Today, we're open-sourcing the Model Context Protocol (MCP), a new
  standard for connecting AI assistants to the systems where data lives»). Y <https://modelcontextprotocol.io>: «MCP (Model
  Context Protocol) is an open-source standard for connecting AI applications to external systems.» / «Think of MCP like a
  USB-C port for AI applications.» (clase 16; fotos en `a16_mcp/web/`).
- **A2A**: comunicado de la Linux Foundation, 23-jun-2025: «…announced the launch of the Agent2Agent (A2A) project, an open
  protocol created by Google for secure agent-to-agent communication and collaboration.»
  <https://www.linuxfoundation.org/press/linux-foundation-launches-the-agent2agent-protocol-project-to-enable-secure-intelligent-communication-between-ai-agents>
  Y el repositorio <https://github.com/a2aproject/A2A>: «an open protocol enabling communication and interoperability between
  opaque agentic applications» (clase 17; fotos en `a17_a2a/web/`). El curso usa `a2a-sdk` 1.3.1 (protocolo 1.0).
- **Ontologías propuestas por el modelo y grafos de conocimiento para agentes** (lecturas de apoyo de la clase 18, no se
  citan en la voz): <https://arxiv.org/html/2604.23090v1>, <https://arxiv.org/abs/2602.01276v1> y los tipos de entidad y de
  relación a medida de Graphiti, <https://help.getzep.com/graphiti/core-concepts/custom-entity-and-edge-types>.

## Por clase

| Clase | Lo que dice la voz | Dónde se ve |
|---|---|---|
| 1 | «doce renglones» | `ver lecciones/01_agente.py 17 28` (y `escena.py` lo comprueba con un `assert`) |
| 1 | «quince grados y cero por ciento de lluvia» | `recibe ← jueves 3 dic, 20:00 · 15 °C · lluvia 0%` |
| 2 | «el modelo trabaja tres veces»; «van diez»; «dos equipos» | `VUELTA 1/2/3`; `Van 10: …`; `'equipos': 2` |
| 3 | «las ocho… de la mañana» / «ahora manda veinte» | `vaga  → {… 'hora': 8}` / `clara → {'hora': 20 …}` |
| 3 | «la cancha abre de seis a diez» | `recibe ← Error: La Canchita abre de 18 a 22 h…` |
| 4 | «tres llamadas en lugar de una»; «cerca de dos mil quinientos tokens, contra menos de mil» | `WORKFLOW: 1 llamada al modelo, 987 tokens` / `AGENTE: 3 llamadas al modelo, 2460 tokens` |
| 5 | «cuatro nodos en fila»; «solo dos nodos» | `dibujos/05_workflow.md`, `dibujos/05_agente.md` (los escribe LangGraph) |
| 6 | «menos de un segundo… más de cinco» | `(0.7 s)`, `(0.5 s)`, `(5.4 s)` |
| 6 | «veintiún segundos… siete» | `una tras otra: 21.3 s` / `en paralelo:   7.1 s` |
| 7 | «quinientos dieciséis… trescientos veinte… doscientos cincuenta y cuatro» | `RONDA 1 · 516 caracteres`, `el tope es 320`, `RONDA 2 · 254 caracteres` |
| 7 | «las reglas son cuatro» | `REGLAS` en `lecciones/07_juez.py` |
| 8 | «cincuenta y siete tokens… quinientos ochenta y uno» | `[hilo «jueves» · 2 mensajes · 57 tokens de entrada]` y `· 4 mensajes · 581 tokens de entrada]` |
| 9 | «no puso al Chino» | la respuesta del hilo `jueves`: Checo |
| 10 | «por seiscientos pesos»; «jueves, veinte horas» | `¿Aparto la cancha el jueves a las 20:00 por $600?`; `datos/estado.json` |
| 11 | «ciento veinte mensajes» | `wc -l datos/chat_grupo.txt` → 120 |
| 11 | «casi dos mil setecientos»; «no llega a quinientos»; «pasó de dos mil quinientos»; «más tokens, no menos» | `2674`; `464`; `2516`; `gasto total: 3404` contra `4492` |
| 12 | «once segundos»; «menos de medio segundo»; «cuatro milésimas de dólar» | Langfuse: `11.15s`, `clima 0.35s`, `$0.004` (`a12_trazas/web/arbol.png`) |
| 13 | «doce mensajes»; «once de doce»; «doce de doce» | `evals/casos.json`; `prompt v1: 11 de 12`; `prompt v2: 12 de 12`; Langfuse: `0.92` → `1.00` |
| 14 | «veintiún intentos»; «se detuvo al cuarto» | `sin tope: 21 intentos` / `con tope: 4 intentos` |
| 14 | «pagos anotados: ninguno» | `pagos anotados: []` |
| 15 | «una expresión regular que busca diez dígitos» | `TELEFONO = re.compile(…)` en `capi/guardas/actions.py`; `salida:  BLOQUEADA (sin teléfonos)` |
| 15 | «un modelo chico lo lee» | `entrada: BLOQUEADA (self check input)`; el modelo ligero, en `capi/guardas/config.py` |
| 16 | «dieciocho renglones» | `ver capi/servidor_mcp.py 10 27` |
| 16 | «pregunta: ¿qué ofreces?» | `herramientas = await cliente.get_tools()` y `LO QUE OFRECE EL SERVIDOR` |
| 17 | «dos habilidades» | la tarjeta: `Consultar disponibilidad`, `Consultar precio` |
| 17 | «ocupada a las ocho; a las siete y a las nueve; seiscientos pesos» | `recibe ← … 20:00 … ocupado … 19:00 y … 21:00 … 600 pesos` y `datos/agenda_cancha.json` |
| 17 | «quién apartó cada hora… nunca salió» | `"20:00": "ocupada (Liga de veteranos)"` en la agenda; `agenda()` no se lo pasa al modelo |
| 18 | «ciento veinte mensajes»; «siete hechos» | `wc -l` → 120; `HECHOS: 7 (de 120 mensajes)` |
| 18 | «cuatrocientos veinticuatro tokens»; «casi dos mil setecientos» | `[contexto: 424 tokens, sin releer el chat]`; clase 11: `2674` |
| 19 | «veintiocho reglas»; «ciento ochenta y cinco caracteres, de casi tres mil» | `reglamento: 2938 caracteres, 28 reglas en el índice`; `[leyó 185 de 2938 caracteres]` |
| 19 | «diez y media» / «nueve y media» / «diez y cuarto» | las tres respuestas de `19_rag.py`; reglas 24 y 26 del reglamento |
| 20 | «doce de doce» | `bin/revisa` → `pruebas: OK`, `evals: 12 de 12`, `LISTO PARA SUBIR` |
| 20 | «contesta que hay una pausa» | `{"pausa":[{"quiere":"aparta_cancha",…}]}` |

## Lo que no se afirma

- Que el modelo «piense en inglés» (solo que su resumen sale en inglés).
- Por qué la entrada salta de 57 a 581 tokens en un solo intercambio.
- Que 12 de 12 pruebe que el agente está bien.
- Que un guardarraíl vuelva seguro al agente: solo detiene lo que sus reglas describen (un teléfono con otro formato pasaría).
- Que el agente de la cancha sea de otra organización: en el curso corre en la misma máquina; lo ajeno es el trato (solo se
  ve su tarjeta y lo que contesta).
- Que 7 hechos sean todos los que había en el chat, ni que la ontología propuesta sea la mejor: es la que el modelo propuso
  en esa corrida (en otra salieron otras clases).
- Experiencia de José con agentes: las frases en primera persona de los copys son propuestas para que él las confirme.
