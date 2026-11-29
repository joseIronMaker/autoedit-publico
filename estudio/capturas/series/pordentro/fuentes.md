# Fuentes de «La fábrica por dentro» (comprobadas el 28-nov-2026)

Cada afirmación de los guiones, con el archivo o el comando de donde sale. La fábrica es `/home/josec/factory`
(commit `3c3407b`); el mini producto, `/home/josec/tiktok/reta` (fusión `44567e9`); el piloto, `/home/josec/cascarita`.
Lo de Claude Code se comprobó contra la documentación oficial (`code.claude.com/docs`) con la CLI 2.1.332.

## p01 · La petición
- **«Dieciséis agentes, que son archivos de texto»**: `ls .claude/agents/ | wc -l` → 16.
- **«Scripts que deciden quién puede avanzar»**: `factory/bin/job` es el único que cambia el estado y se niega a un paso ilegal (`CLAUDE.md` de la fábrica; `SKILL.md`: «the scripts in factory/bin/ change state and refuse illegal moves»).
- **«Abre Claude Code sin pantalla»**: `factory/bin/run` lanza `claude -p "/factory run" --model fable --effort xhigh …`; se ve en la terminal de la corrida («Intento 1: lanzo claude -p "/factory run" con el modelo fable»). Documentación: «To run Claude Code in non-interactive mode, pass `-p` with your prompt» (headless).
- **Recepción decide si se entiende y qué tan delicada es**: `intake.md` del trabajo 001: `DECISION: ACCEPT`, `RISK: medium`, `VIA: 2`.
- **«En una copia aparte»**: `.worktrees/001-repartir-a-los-jugadores` (ver p04). **«Un script corre las pruebas»**: `factory/bin/gate` corre `factory/checks.sh`.
- **«Catorce veces. Trece pasaron la revisión a la primera»**: `factory/bin/job summary` en `~/cascarita`: 14 trabajos `merged`, 13 con `round` 1 y uno con 2.
- El diagrama del final es `factory/tmp-linkedin/diagrama-recorrido.html`, de José, fotografiado tal cual.

## p02 · Los jueces
Todo sale de `reta/factory/jobs/001-repartir-a-los-jugadores/round-1/` y de los archivos de la fábrica.
- **«Dieciséis pruebas, todas en verde»**: `round-1/checks.log` termina en `Ran 16 tests … OK`; `build.md` empieza con `STATUS: READY`.
- **«Quien construye no se califica»**: `docs/como-funciona-la-fabrica.md`, línea 11.
- **Subagente = archivo con nombre, herramientas e instrucciones, en su propio contexto**: `.claude/agents/reviewer-code.md` (`name`, `tools`, `model`, y el cuerpo). Documentación (sub-agents): cada uno corre con su propia ventana de contexto y regresa solo su resumen. `factory/bin/session`, línea 33: «separate agents that never saw its reasoning, so their word is independent».
- **«Solo ve el resultado»**: los revisores leen `round-1/diff.md` (lo escribe la puerta en el commit que revisó).
- **«Uno corrió el programa 375 veces»**: `review-verify.md`: «Corrí `python3 reta.py …` como proceso real unas 375 veces».
- **«Asume que el cambio está mal»**: `.claude/agents/reviewer-refute.md`: «assume the change is wrong and show it with a case that fails». **«20,000 entradas al azar. No lo rompió»**: `review-refute.md`, ataque 1: «fuzz de 20 000 argv al azar … → resistió: `fallas 0`»; `VERDICT: PASS`.
- **«Cambió una sola línea … las 16 pruebas siguieron en verde»**: `review-code.md`, hallazgo 1: «Si `numero < 1` se cambia por `numero == 0`, las 16 pruebas pasan, y `python3 reta.py Ana Luis --equipos -1` no imprime nada y termina con código 0»; `VERDICT: CHANGES`. La mutación se hizo en memoria, sin tocar el archivo.
- **«Otro agente repitió el experimento»**: `findings.md`: `FINDINGS: 2 real` («Hice las dos mutaciones en una carpeta aparte y las 16 pruebas pasan con cada una»).
- **«El constructor agregó las pruebas. Segunda vuelta: aprobado»**: commit `73a589d test: fija los bordes de --equipos…`; `round-2/review-*.md` → tres `VERDICT: PASS`; `decision.md` → `APPROVE`.

## p03 · Los ganchos
- **«Ningún agente puede subir código, borrar el proyecto ni leer tu archivo de llaves»**: `factory/bin/guard --check "git push origin main"` → `deny: pushes to a remote…`; `--check "rm -rf ~"` → `deny: recursively deletes…`; `--check "cat .env"` → `deny: reads a .env file…`; `--check "git status"` → `allow`. Es el mismo script que corre como hook `PreToolUse`.
- **«En el prompt es una instrucción»**: `.claude/skills/factory/SKILL.md`, línea 26: «You and the agents never run `git push`…».
- **Los ganchos de cada sesión**: `factory/bin/session`, líneas 114–121: `PreToolUse` (guard), `SessionStart` con `compact`, `PostToolUse` (checkpoint) y `Stop` (gate). Documentación (hooks): son comandos que corre el arnés en eventos fijos; `PreToolUse` puede negar la llamada (`permissionDecision: "deny"`), `Stop` puede impedir que Claude termine, `UserPromptSubmit` puede bloquear el mensaje. `PostToolUse` corre después de la herramienta: avisa, no impide.
- **«Lo que el gancho contesta»**: `echo '{"tool_name":"Bash","tool_input":{"command":"git push"}}' | factory/bin/guard` → JSON con `"permissionDecision": "deny"`.
- **«Después de cada edición»**: `factory/bin/checkpoint`, línea 461: «Fix it now, before any other edit».
- **«Cuando el agente quiere terminar»**: `runs.jsonl` del trabajo 001: dos líneas `"kind": "stop"` con `"exit": 0` (20:35:20 y 20:48:21 UTC), una por ronda.
- **«Una contraseña en el chat no se envía»**: `echo '{"prompt":"… password = \"No-Es-Real-12345\""}' | factory/bin/risk --prompt` → «No mandé tu mensaje: trae algo con forma de una contraseña…», código 2. La contraseña es inventada.
- **«Cinturón, no muro»**: `factory/bin/guard`, líneas 2 y 17–19: «It is a seat belt, not a wall … What actually protects is the permission mode, the gate and credentials that can't do damage».

## p04 · El cuarto propio
- **Worktree, rama, archivos separados**: con la corrida viva (14:32, `cast/01_durante.cast`): `git worktree list` → `reta` en `[main]` y `.worktrees/001-repartir-a-los-jugadores` en `[factory/001-repartir-a-los-jugadores]`; `git -C .worktrees/001… status --short` → ` M reta.py`, ` M tests/test_reta.py`; `git -C … log` → los mismos dos commits que `main`.
- **«Tres a la vez»**: `factory/config.json` de la fábrica, `"concurrency": 3`. (En `reta` es 1, el valor que deja el instalador.)
- **«Una sola sesión, la misma de principio a fin»**: `session.json`: `"id": "febcac10-…"` y dos turnos (`build`, 316 s y 173 s) con esa misma sesión. `factory/bin/session`, línea 164: `--resume` si ya hubo turnos, `--session-id` si no. Documentación: `--resume` retoma una sesión también en modo `-p`.
- **«Un script lo fusiona y el cuarto se borra»**: `git log --graph` → `44567e9 merge(factory): 001-…`; después `git worktree list` solo trae `main` y `.worktrees/` está vacía.
- **«Así trabajaba ya el dueño, a mano»**: `factory/bin/session`, líneas 40–43.
- El diagrama es el segundo bloque Mermaid de `docs/como-funciona-la-fabrica.md`, dibujado con Mermaid tal como está escrito.

## p05 · El olvido
- **La compactación**: sesión real de Claude Code 2.1.332 (Haiku) en `~/tiktok`: pregunta, respuesta, `/compact` → «Compacted (ctrl+o to see full summary)».
- **«Sus instrucciones»**: `wc -l .claude/agents/builder.md` → 456.
- **«Trabaja con lo que recuerda»**: `factory/bin/session`, líneas 24–26: «compaction keeps a summary of what the session read, not the file: its instructions would go on as a paraphrase».
- **El gancho de después de compactar**: `factory/bin/session`, líneas 146–149: «Your context was just compacted… Before anything else, read … again in full, with Read and no offset or limit». Documentación: `SessionStart` tiene el matcher `compact` y lo que imprime entra al contexto.
- **«Los primeros cinco mil tokens de cada skill»**: `code.claude.com/docs/en/skills`: «Claude Code re-attaches the most recent invocation of each skill after the summary, keeping the first 5,000 tokens of each. Re-attached skills share a combined budget of 25,000 tokens.»
- **«Tope 16,000 bytes; hoy pesa 15,995; una prueba falla si se pasa»**: `factory/tests/test_column.py`, línea 2033 (`BUDGET = 16_000`); `wc -c .claude/skills/factory/SKILL.md` → 15995; `python3 -B -m unittest discover -s factory/tests -p "test_column.py" -k Compaction` → `Ran 2 tests … OK`.
- **La memoria**: `reta/factory/memoria/001-repartir-a-los-jugadores.md` con `## Qué se pidió`, `## Qué se construyó`, `## Decisiones técnicas`, `## Cómo terminó la revisión`; `indice.md`: «La escribe `factory/bin/job` al fusionar: no se edita a mano» y «Para tocar algo que ya existe, se empieza aquí»; commit `718cf2f docs(factory): memoria de 001-…`.

## p06 · El modelo caro
- **«El primer día… al modelo más caro»**: commit del 24-nov 09:25: «la sesión de cada trabajo corre con Opus, y con Fable solo si el trabajo es de riesgo alto». Lo cuenta José en su borrador de LinkedIn («el primer día mandé los trabajos de riesgo alto al modelo más caro»).
- **«56 minutos y 36 dólares»**: `docs/como-funciona-la-fabrica.md`, líneas 80–81.
- **«En cinco días, seis veces»**: `git log --since="2026-11-24 00:00" … | grep -E "(feat|fix): .*Fable"` → seis commits: 24-nov 09:18, 09:25, 10:17 y 12:36; 25-nov 16:15; 28-nov 14:17.
- **«La sesión principal: Fable»**: `factory/bin/run`, línea 346: `MODEL, EFFORT = "fable", "xhigh"`. **«Todo lo demás: Opus»**: `grep -h "^model:" .claude/agents/*.md | sort | uniq -c` → `16 model: opus`.
- **«Cuesta la mitad por token»**: `factory/config.json`, `prices_usd_per_mtok`: `claude-fable-5-2` 8.0 de entrada y 40.0 de salida; `claude-opus-5-5` 4.0 y 20.0.
- **«Dos lugares»**: `model: opus` en el encabezado de cada agente; `factory/bin/session`, línea 162: `"--model", model, "--effort", EFFORT`. Los procesos reales de la corrida: `claude -p /factory run --model fable --effort xhigh …`. Documentación: `--effort` acepta `low, medium, high, xhigh, max` (por eso el guion no dice que `xhigh` sea el máximo).
- **«Ningún revisor con un modelo más débil»**: documento, líneas 68–69. **«Crítico: sí»** y **«Ningún agente lo decide»**: documento, líneas 79 y 172.

## p07 · Reta
- **«Quince renglones»**: `grep -c . factory/jobs/001-*/request.md` → 15.
- **Los minutos** salen de `factory/jobs/events.jsonl` (inicio 20:27:02 UTC): recepción → construcción a los 2 min 55 s; construcción → puerta a los 8 min 23 s; revisión → construcción (ronda 2) a los 18 min 24 s; construcción → puerta a los 21 min 24 s; revisión → aprobación a los 25 min 42 s; fusionado a los 27 min 28 s.
- **«Dos aprueban; el tercero encuentra un hueco»**: ver p02. **«Deja escrito qué se hizo, qué se aprendió y las pruebas del verificador»**: commits `718cf2f docs(factory): memoria…`, `d39a8ca docs(factory): aprendizajes…`, `8b4a581 test: guarda las sondas del verificador…`.
- **«De tres pruebas a veinte»**: `Ran 3 tests` antes (`cast/01_producto.cast`) y `Ran 20 tests` después.
- **«$11.66; construir menos de tres, revisar más de siete»**: `factory/bin/job timeline 1`: intake $0.59, build $2.86, review $7.52, approve $0.69; trabajo 27m $11.66 (2 rondas). Es equivalente al precio de la API y solo cuenta a los agentes del trabajo; la sesión que coordina reportó $11.99 (`run_end` en `events.jsonl`), con sus subagentes dentro.
- **«Funciona»**: `python3 reta.py Ana Luis Memo Paco Sofi` → dos equipos de 3 y 2. **«Cada paso dejó su evidencia»**: `ls factory/jobs/001-*/round-1/evidence | wc -l` → 26.

## Lo que NO se pudo comprobar o se dejó fuera
- Que en las carpetas no confiadas los ganchos de los subagentes de proyecto no corran (lo dice la documentación; el
  lanzador lo avisa en la terminal de la corrida). En `reta` sí corrieron los de `--settings`: hay dos `stop` en `runs.jsonl`.
- El costo total exacto de la corrida (trabajo + coordinación): no hay un número que no cuente dos veces a los subagentes.
- Las cifras de la plataforma de eventos de UO (46 negativas, 52 revisiones): son de otro producto y no se usan.
