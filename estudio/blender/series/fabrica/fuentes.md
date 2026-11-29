# Fuentes de «La fábrica sin luz» (comprobadas el 21-nov-2026)

Las citas en inglés están copiadas de la página. "Secundaria" = no se abrió la fuente original.

## f01 · La línea
- **Fanuc.** Wikipedia, *Lights out (manufacturing)*: "FANUC, a Japanese robotics company, has been a lights-out factory
  since 2001." / "Robots are building other robots at a rate of about 50 per 24-hour shift and can run unsupervised for as
  long as 30 days at a time." Wikipedia lo toma de CNN Money, 1-jun-2003 (Null y Caulfield, "Fade To Black").
  https://en.wikipedia.org/wiki/Lights_out_(manufacturing)
- **La fábrica de Warp, paso a paso.** Zach Lloyd, memo interno publicado el 18-jun-2026, "We are now factory engineers, not
  product engineers": agente de triaje, agente de especificación, agente de implementación, agente de revisión de código,
  agente de verificación, revisión humana, CI/CD, entrega, agente de monitoreo. "the job of engineers is no longer to write
  code." https://www.warp.dev/blog/we-are-now-factory-engineers-not-product-engineers
- **Warp Factories** (beta cerrada, 18-ago-2026). TechCrunch, Russell Brandom:
  https://techcrunch.com/2026/08/18/warps-new-system-is-an-out-of-the-box-software-factory-for-ai-development/
- **Factory.** "Factory 2.0: From coding agents to software factories", Matan Grinberg y Eno Reyes, 15-jun-2026:
  "No organization starts with a fully autonomous software factory." https://factory.ai/news/software-factory
- **Augment.** Akshay Utture, 11-sep-2026. Su fábrica deja la decisión final de fusionar a una persona: "We did not design
  the factory for total autonomy." https://augmentcode.com/blog/beyond-ai-coding-agents-how-we-built-augments-software-factory
- **StrongDM.** Justin McCarthy, 6-feb-2026. https://factory.strongdm.ai/
- **1968 y 1969.** Cusumano, historia de las fábricas de software (MIT): R. W. Bemer, de General Electric, culmina en 1968 un
  escrito que pide a GE construir una "software factory". Hitachi: su división de software nació en 1969
  (https://www.hitachi.co.jp/Div/soft/history.html). Secundaria: búsqueda sobre los textos de Cusumano en dspace.mit.edu.

## f02 · Leer
- **OpenClaw.** Vincent Koc (mantenedor), AI Engineer Europe 2026, "Dark Factory: OpenClaw Ships Faster Than You Can Read the
  Diff": "OpenClaw peaked at 800 commits per day with roughly 10–15 core maintainers."
  https://ai.engineer/talks/pmoDeA3RBZY-dark-factory-openclaw-ships-faster-than-you
- **Dan Shapiro**, 23-ene-2026, "The Five Levels: from Spicy Autocomplete to the Dark Factory". Nivel 3: "Your life is
  diffs." / "And almost everyone tops out here." Se basa en los niveles de conducción autónoma de la NHTSA (2013).
  https://www.danshapiro.com/blog/2026/01/the-five-levels-from-spicy-autocomplete-to-the-software-factory/
- **Faros AI**, "AI Engineering Report 2026: The Acceleration Whiplash" (12-abr-2026): "Two years of telemetry from 22K
  developers across 4K teams". "+54% bugs per developer", "+242.7% incidents per PR", "Pull requests merged without any
  review, human or agentic, are up 31.3%." Compara el periodo de menor y el de mayor uso de IA de cada organización.
  "More AI-generated code in the codebase correlates with more bugs per developer."
  https://www.faros.ai/research/ai-acceleration-whiplash · https://www.faros.ai/blog/ai-acceleration-whiplash-takeaways

## f03 · El examen escondido
- **StrongDM** (https://factory.strongdm.ai/): "Code **must not be** written by humans" / "Code **must not be** reviewed by
  humans". "**return true** is a great way to pass narrowly written tests, but probably won't generalize to the software you
  want." "Tests were not enough." "Tests can be reward hacked - we needed validation that was less vulnerable to the model
  cheating." "A test, stored in the codebase, can be lazily rewritten to match the code." Escenario: "an end-to-end 'user
  story', often stored outside the codebase (similar to a 'holdout' set in model training)". Satisfacción: "of all the
  observed trajectories through all the scenarios, what fraction of them likely satisfy the user?"
- **Universo de gemelos digitales** (https://factory.strongdm.ai/techniques/dtu): "Behavioral clones of the third-party
  services our software depends on." Okta, Jira, Slack, Google Docs, Google Drive y Google Sheets. "Thousands of scenarios
  per hour without rate limits or API costs".
- **Eran Kahana**, blog de Stanford Law (CodeX), 8-feb-2026: "the same class of technology that writes the code also decides
  whether the code works." / "Existing legal frameworks assume someone, somewhere, looked at the work. Here, nobody did."
  https://law.stanford.edu/2026/02/08/built-by-agents-tested-by-agents-trusted-by-whom/
- **Simon Willison**, 7-feb-2026: equipo de tres (Justin McCarthy, Jay Taylor, Navan Chauhan), formado en julio de 2025.
  https://simonwillison.net/2026/Feb/7/software-factory/

## f04 · Las reglas en la máquina
- **Lauren Tan**, "All Code Is Slop (Except Mine)", ai.engineer (la página la presenta como "On the Grok Bot team at
  SpaceXSI"; una nota de INSIDE fecha la plática el 11-nov-2026, secundaria): "Lauren Tan shipped 3,000 pull requests to
  production in a month." / "Tan's 3,000 PRs were part of a team total of 11,000 shipped to production in one month." /
  reversiones "settled at about 0.5%. That figure measures reversions. A bug fixed in a subsequent PR would escape that
  count." / "getting comfortable with that pace took six months of work." / el equipo prohibió "99% of comments" y pasó la
  guía a los avisos del linter: "The message directs it back to the underlying problem."
  https://ai.engineer/talks/O_zcc6Xl12g-all-code-is-slop-except-mine
- **Poka-yoke.** Término japonés, "a prueba de errores"; lo formalizó Shigeo Shingo en el sistema de producción de Toyota
  (años sesenta). https://en.wikipedia.org/wiki/Poka-yoke (secundaria)

## f05 · Arregla la máquina
- **Zach Lloyd (Warp)**, "How to Build a Software Factory That Improves Itself", ai.engineer: el sistema de mejora "found 37
  instances of agents beginning implementation without reading the relevant skills". "Its suggested fix was a pull request
  against the factory definition." El repositorio "records which agent handles a step, which tools it may use, the
  instructions it gets, the model it calls." "Whether that edit reduces the failure rate is a question for the runs that
  follow." https://ai.engineer/talks/nKjPBAw_N_0-build-software-factory-that-improves-itself
- **Memo de Lloyd** (18-jun-2026): "it's half-working, but that we haven't fully embraced it yet".
- **TechCrunch** (18-ago-2026), cita de Lloyd: "We automate like 30% of our tasks, 30 to 35% on a weekly basis."
- **Attractor** (StrongDM): el repositorio trae LICENSE, README y tres especificaciones (`attractor-spec.md`,
  `coding-agent-loop-spec.md`, `unified-llm-spec.md`), sin código. README: "Supply the following prompt to a modern coding
  agent…: Implement Attractor as described by https://github.com/strongdm/attractor". https://github.com/strongdm/attractor

## f06 · La luz que no se apaga
- **Dex Horthy (HumanLayer)**, "Why Software Factories Fail", AI Engineer World's Fair 2026, y su texto `wsff.md`: "In July
  2025 we went full lights-off." / "Your site was down." / "I'd just spent the better part of two weeks digging through
  claude spaghetti." Recomienda "Turn review back on, then move decisions earlier." Admite que no puede probar su afirmación
  general sobre calidad. https://ai.engineer/talks/Ib5GBkD555M-why-software-factories-fail ·
  https://github.com/humanlayer/advanced-context-engineering-for-coding-agents/blob/main/wsff.md
- **StrongDM:** "If you haven't spent at least $1,000 on tokens today per human engineer, your software factory has room for
  improvement". Willison: serían unos 20,000 dólares al mes por ingeniero.
- **Harjot Gill (CodeRabbit)**, en The Pragmatic Engineer, 18-nov-2026 (cifras suyas): "spending on AI at a monthly run rate
  of $250,000(!)"; lista de exentos de revisión y "strikes" cuando un cambio tira producción.
  https://newsletter.pragmaticengineer.com/p/software-factories-and-code-reviews
- **Robinhood**, Chetas Joshi, ai.engineer (datos al 31-ago-2026): "about 60% of Robinhood's data pipeline PRs merged without
  human review"; las personas siguen decidiendo "sensitive access grants".
  https://ai.engineer/talks/MQiojLnK-E0-60-our-data-prs-now-merge-no
- **Warp:** "Human reviews specs and then passes to implementation agent"; "Human reviews code and verification output."

## Material sin usar (para más capítulos)
ai.engineer lista 62 pláticas bajo "Software factories". Vistas por título: Cursor (Eric Zakariasson, "Building your own
software factory"), Duolingo ("225,000 Lines of Tests, Written and Merged by Agents"), Maersk ("Agents Made Code Free.
Maintaining It Didn't Get Cheaper."), Vorflux ("Merge Is the Bottleneck"), Tessl, Uber ("Agentic SDLC at Uber"), Cline.

## Lo que NO se pudo comprobar
- McKinsey sobre Fanuc ("cuatro trabajadores por turno"): la página no abrió. No se usa.
- YourStory (oct-2026): acceso denegado. No se usa.
- Fecha y evento exactos de las pláticas de Lauren Tan y de Zach Lloyd: la página de ai.engineer no los muestra.
- Encuesta de IDC de julio de 2026 (28% exige revisión): no apareció en ninguna página abierta. No se usa.
