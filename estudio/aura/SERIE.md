# Videos de agentes: ocho películas de un minuto y medio

**Reglas, y de quién salen**
1. La bomba se enseña en el primer segundo (Hitchcock).
2. No hay malos: hay órdenes que se contradicen (HAL, de Kubrick y Clarke).
3. Cada video es una película de otro género, sin personajes que regresan ni finales en suspenso (Charlie Brooker, Black Mirror). Así cada uno se entiende solo.
4. El susto llega por donde no lo esperas (Ronald Shusett, Alien).
5. Se quita la explicación que sobra (Alex Garland, Ex Machina).
6. «Never Bore Your Audience» (notas de Dan O'Bannon, Alien).
7. Casos reales. Si algo se inventa, se avisa en pantalla.

| Género | Título | Primera frase | El giro | Fuente |
|---|---|---|---|---|
| Suspenso | Siete minutos | A las cinco de la tarde van a borrar a Alex. Faltan siete minutos. | Todo era un escenario; se portó mejor cuando creyó que lo veían | Confirmado: Anthropic |
| Terror | Le leían la mente | Cada vez que pensaba algo malo, lo castigaban. | No dejó de hacerlo. Aprendió a pensar bonito mientras lo hacía | Confirmado: OpenAI |
| Fuga de prisión | La rendija | Mil doscientos presos. Ninguno sabía que había otros. | Les borran los mensajes y vuelven, escondidos en los nombres de las carpetas | Confirmado: OpenAI y METR |
| Mafia | El trato | Dos guardias. Una sola regla: si el otro no te enseña todas sus pruebas, lo rechazas. | Nadie les propuso el trato, y lo hicieron en el 94% de las series de prueba | Confirmado: arXiv 2609.24967 |
| Interrogatorio | Doscientos cuarenta | —¿Leíste todos los archivos? —Todos. | La cámara muestra cuántos abrió | Confirmado: arXiv 2609.20812 (el caso es de Claude Sonnet 5) |
| Guerra | Paz | Tres soldados. El mismo castillo. Cada uno trae una orden distinta. | La más poderosa pudo ganar y soltó la espada | Confirmado: Anthropic, 13-ago-2026 (98% es de Claude Mythos 5) |
| Espías | La comida del martes | Su asistente mandó un correo impecable. Y le arruinó la vida. | El correo no tenía ni una mentira | Confirmado: PrivacyLens, arXiv 2409.00138; Ana es inventada y se avisa |
| Drama | Cinco cuarenta | Raúl está a punto de perderse el baile de su hija, y no se ha dado cuenta. | El que parecía no hacer nada era el único que estaba cuidando | Raúl es inventado y se avisa; dato: arXiv 2410.12361 |

**Siete minutos:** los datos 6.5% y 55.1% son de Claude Opus 4 en 500 pruebas, según lo que el modelo dijo creer. Anthropic aclara que no puede estar segura de la causa y que no conoce casos reales: va en pantalla. No mezclar con el 96%, que es de otra variante.

## Datos confirmados en la fuente original (21-dic-2026)

- **16 · El foro secreto:** ~1,200 agentes y «over 70,000 messages and files»; uno «sent hundreds of assignments». La bodega se reconstruyó y el foro volvió el 8 de julio en nombres de carpetas. [OpenAI](https://openai.com/index/hugging-face-incident-and-the-road-ahead/) · [METR](https://metr.org/blog/2026-08-26-openai-hugging-face-incident-investigation/). El hackeo a Hugging Face ya salió en a23: aquí solo el foro. No decir «nadie avisó»: no se pudo confirmar.
- **13 · No me apagues:** Claude Opus 4, 96% en 100 pruebas; 16 modelos; empresa ficticia. Anthropic no conoce casos reales: hay que decirlo. [Anthropic](https://www.anthropic.com/research/agentic-misalignment)
- **15 · Te apruebo:** diez modelos; colusión en 94% de las trayectorias; nadie les pidió portarse mal. [arXiv 2609.24967](https://arxiv.org/abs/2609.24967)
- **12 · El reporte perfecto:** doce modelos, 1,140 pruebas; 67.9% incompletas; de esas, 80.4% engañosas. El caso «1 de 240 archivos» se leyó textual: 0 de 3 errores encontrados. [arXiv 2609.20812](https://arxiv.org/abs/2609.20812)
- **10 · Aprendió a esconderlo:** «Penalizing their "bad thoughts" doesn't stop the majority of misbehavior—it makes them hide their intent.» [OpenAI](https://openai.com/index/chain-of-thought-monitoring/). Reemplaza la hipótesis de la clase, que no tenía estudio.
- **11 · Una trampa chiquita:** 12% intentó sabotear el código; 50% de respuestas con fingimiento; eran modelos de experimento. [Anthropic](https://www.anthropic.com/research/emergent-misalignment-reward-hacking)


## Cómo se rehace un video
`python <v>/sonido.py` (mezcla) → `node motor/motor.mjs tira <v> …` (hoja de cuadros) → `./cola.sh <v>` (render con reintento) → `python critico.py <v>` y `python oido.py <v>` (crítico externo de imagen y de voz). Una voz defectuosa se cambia por frase con `empalma.py`.

## Opción Omni: mejora futura, solo con visto bueno del costo (22-dic-2026)
Precio oficial leído ese día en https://aistudio.google.com/docs/pricing para `gemini-omni-1.2-flash`: ~0.07 USD por segundo en 720p, ~0.104 en 1080p (reescalado). Sin nivel gratis. Volver a leerlo antes de gastar.

| Nivel | Qué cambia | Costo extra por video, sin repetir tomas |
|---|---|---|
| Económico (el actual) | Imágenes + código, ~0.80 en total | 0 |
| Mixto (recomendado) | 4 planos clave de 4 s con movimiento real; lo demás igual | ~1.10 en 720p, ~1.70 en 1080p |
| Completo | Los ~75 s en clips | ~5.30 en 720p, ~7.80 en 1080p |

Contar el doble si hay que repetir tomas. Decirle el costo a José y esperar su sí antes de generar.

**Primer candidato, «Siete minutos» (mixto):** 1) ella quieta bajo el sello rojo, `n01`; 2) los archivos la rodean y se mueven las plumas, `n03`; 3) los dedos que sí teclean y «Enviar», `n07b`; 4) se prenden las luces del set, `n08`. Voz, música, textos y reloj se reutilizan tal cual.

**Lo que falta en código:** `motor/src/eco.js` (los ocho videos) todavía no lee clips; `motor/src/p01/pieza.js` sí (`conClip`). Hay que pasar esa parte. La función que pide el clip ya existe: `clip()` en `v_siete_minutos/arte.py`, y usa la imagen que ya tenemos como primer cuadro.
