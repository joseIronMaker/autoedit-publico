---
name: aura-cine
description: Historias verticales de ~75 s con personaje, estilo anime de cine y "aura", hechas con imágenes clave animadas por código (2.5D en three.js), voz y sonido propios, a ~0.80 USD por video. Úsala cuando José pida videos con aura, tipo película, una serie de historias de IA, o rehacer uno de los ocho de `estudio/aura/`.
---

# Cine con aura

Todo vive en `estudio/aura/`. Lee `README.md` (pasos, comandos, trampas) y `SERIE.md` (reglas de historia y ejemplos) antes de empezar.
Referencia de nivel: `v_siete_minutos`.

1. **Historia primero, y que José la apruebe.** Caso real comprobado en su fuente. Peligro en la primera frase, un solo personaje,
   giro al final. Cada video es de un género distinto y se entiende solo. Lo inventado se avisa en pantalla.
2. **Costo antes de gastar.** Di cuántas imágenes son. Sin clips de video ni créditos de vidIQ, salvo que él lo apruebe.
3. **Voz:** dos o tres tomas, `oido3.py` para compararlas, `alinea.py` para los tiempos.
4. **Arte:** la primera imagen fija al personaje. Mira cada una; corrige con la imagen anterior de referencia y nombre nuevo.
5. **Pieza y sonido** con frases ancla únicas. Hoja de cuadros desde el segundo 0 antes de renderizar.
6. **Render uno a la vez** (`cola.sh`). Después `cortes_voz.py`, `revisa_final.sh`, `critico.py`, y abrir los cuadros.
7. El crítico se equivoca: comprueba cada queja antes de tocar nada. No sabe la fecha de hoy.
8. **Publicar solo con la orden de José.**
