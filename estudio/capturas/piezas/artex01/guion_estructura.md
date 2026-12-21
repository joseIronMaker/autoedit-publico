# artex01 — «Un pentester que piensa» (estructura, borrador)

Pieza de capturas reales sobre **Angel ARTEX** (pentesting autónomo con agentes LLM, edición saneada en español).
Formato: vertical 1080×1920, voz narradora, se entiende solo, ~75–90 s. Regla del canal: el problema en el primer segundo,
cada término se explica ahí mismo, nada de «como vimos».

## Qué se puede CAPTURAR (real) y qué NO
- SÍ: grafo de exploración de la tarea #17 (lab `tienda-demo`), panel «Seguridad y Arquitectura Agéntica 2026»,
  reglas de interceptación, el hallazgo SQLi del lab y su informe en español, terminal del lab (SQLi real).
- NO (sensible, fuera del encuadre siempre): panel global, lista de tareas reales, los 24 hallazgos reales
  (cámaras Dahua/Hikvision, router Linksys/Huawei, `soyuo.mx`, `meritumdev.com`, `sanangel.edu.mx`), tarea #13.

## Arco (se cierra solo)
1. **Hook (0–3 s)** — sobre el grafo creciendo: «Esto no es un escáner de seguridad. Es un agente que *piensa* un ataque:
   lee el objetivo, propone hipótesis y las prueba solo.» El problema: ¿puedes confiarle una terminal a una IA?
2. **Cómo funciona (define + mecanismo)** — el **Grafo de Exploración** es la pizarra compartida: Inicio → Objetivo →
   intención → Hecho → **Vulnerabilidad**. Un **Planner** decide qué probar y emite *intenciones*; varios **Workers**
   las ejecutan en paralelo (Bash, HTTP, navegador). Verbos de proceso: lee, propone, prueba, registra.
3. **El ejemplo (pentest real, lab)** — objetivo de laboratorio `tienda-demo` (tienda vulnerable a propósito).
   ARTEX encuentra una **inyección SQL** en el buscador, la **confirma** y redacta el **informe en español**
   (Resumen, Pasos de reproducción, Evidencia, PoC, Remediación). La cifra-ancla: 1 hallazgo confirmado, severidad.
4. **La parte peligrosa + las mejoras** — darle terminal a un LLM es un riesgo. Por eso ARTEX trae **cinturones**:
   - **Interceptación** determinista: `rm -rf`, `DROP`, `mkfs`… → **Prohibir**; ampliar alcance → **Solicitar** (humano aprueba).
   - **Panel de seguridad 2026**: **Hard Scope** (no sale del alcance), **Spotlighting** (anti inyección de prompt),
     **sandbox efímero** por worker, **memoria episódica**, backups **AES-256-GCM**.
   - (Si hay terminal) **13 compuertas de evals** que validan todo esto en cada cambio.
5. **Cierre / tesis** — «No es una IA más lista. Es un proceso con frenos: prueba de verdad, deja evidencia, y pide permiso
   para lo peligroso.» (quotable, <12 palabras en la placa).

## Capturas (estado)
- [x] grafo #17 (Inicio→Objetivo) — `web/grafo_serie/` (timelapse 120)  ·  falta: grafo con nodo Vulnerabilidad
- [x] panel seguridad — `web/sys_settings.png`
- [x] reglas interceptación — `web/sys_intercept.png`
- [ ] hallazgo SQLi (tab Hallazgos de #17) + informe español  ← pendiente de la corrida (gateway)
- [ ] terminal: SQLi del lab explotado real (`cast/`) — respaldo si no hay corrida
- [ ] (opcional) terminal: `curl /.well-known/agent.json` (A2A), evals 13 compuertas

## Pendiente técnico al terminar
- Restaurar `task_concurrency_enabled=false` (lo puse en true para la demo).
- Dejar #17 en perfil por defecto; borrar `.artex_token.json`, contenedor `tienda-demo` y dir `lab-tienda-demo` si José quiere.
