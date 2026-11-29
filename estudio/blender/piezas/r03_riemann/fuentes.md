# Fuentes de r03_riemann (consultadas el 21-nov-2026)

La noticia se mueve rápido: **volver a leer estas fuentes el día que se publique** y corregir el guion si algo cambió.

| Lo que dice el guion | De dónde sale |
|---|---|
| El 20-nov-2026 Levent Alpöge publicó la demostración como biblioteca de Lean de 17 millones de líneas | Comunicado conjunto de Lean FRO y Mathlib Initiative, 21-nov-2026: https://leanprover-community.github.io/blog/posts/riemann-hypothesis/ |
| "dice que la demostró trabajando con Claude" | Su nota de 4 páginas (https://alpo.ge/remark.pdf): "I believe I have, working with Claude, discovered a proof of the Riemann hypothesis". AFP vía Phys.org: https://phys.org/news/2026-11-anthropic-claude-math-greatest-riddle.html |
| "certificaron que es correcta", "varios verificadores independientes" | Mismo comunicado: "We hereby certify that both the statement and the proof of the Riemann Hypothesis are correct"; núcleo oficial de Lean + `con-leche`, `con-ron` y otros verificadores; el enunciado coincide con `RiemannHypothesis` de Mathlib |
| "ningún humano la ha leído completa" | Al Jazeera, 21-nov-2026: "so far no human has read through the entire argument" https://www.aljazeera.com/news/2026/11/21/riemann-hypothesis-has-the-worlds-most-famous-maths-problem-been-cracked |
| "todavía nadie entiende por qué es verdad" | Kevin Buzzard (Imperial College), ahí mismo: "At the minute, we don't even know why the theorem is true" |
| "más de doce billones" de ceros revisados | Platt y Trudgian, 2021: los primeros 12,363,153,437,138 ceros no triviales tienen parte real 1/2. https://arxiv.org/abs/2004.09765 |
| 1859, Riemann | Su memoria «Sobre el número de primos menores que una magnitud dada» |

## Lo que el guion simplifica (dicho como simplificación)
- "todos los ceros **que importan**": los no triviales. Zeta también vale cero en -2, -4, -6…, que no cuentan para la hipótesis.
- "un pozo en un terreno" es metáfora, y el guion la presenta como tal ("piénsalo como"). El terreno que se ve SÍ es real: la altura es ln|zeta(s)| comprimida con tanh.
- La escalera y la curva de ondas son la fórmula explícita de Riemann para pi(x), calculada con mpmath (`datos.py`), no dibujada.

## Lo que NO dice el guion y por qué
- No dice "está resuelta" a secas: el premio Clay exige publicación arbitrada y dos años de escrutinio, y aún no hay un texto que un humano pueda leer.
- No menciona la demostración independiente de Stanford (Ravi Vakil): solo la reporta una fuente y sin detalles.

## Añadido en r02 (versión con el robot)
- "ciento sesenta y siete años": de 1859 a 2026.
- "Cada cero funciona como una onda. Sumadas todas, dicen exactamente dónde están los primos": es la fórmula explícita de
  Riemann (comprobada numéricamente en `r01_riemann/datos.py`: con 100 ceros el error medio contra la cuenta real es 0.03).
- El robot y el pasillo son METÁFORA, y el guion lo dice ("imagina", "lo que hace este robot"): representan la verificación
  numérica cero por cero (Platt y Trudgian). No representan a Claude ni a Lean.
- Las balizas del piso están en las posiciones reales de los primeros ceros (parte imaginaria), a escala.
