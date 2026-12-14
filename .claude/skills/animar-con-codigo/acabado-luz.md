# Acabado de luz: el listón del 14-dic-2026

**Estado: propuesta. José todavía no ha visto la prueba.** El listón sí es suyo; el kit y la prueba son mi lectura.
La prueba (primer minuto de `a01` sobre su voz, sin música ni efectos) quedó en `Descargas\videos\prueba-luz\`.
Medida con `kit_movimiento.py` contra el mismo minuto de la versión anterior: 0.5% de cuadros parados contra 29%,
mediana 2.95 contra 0.54. Ojo: la cámara respira siempre, así que «parado» casi no puede salir; no mide si se ve mejor.

## De dónde sale

José, 14-dic-2026, al pedir «arreglar la calidad de las animaciones», mandó dos videos:

- `youtube.com/watch?v=Kp_RD-ceai8` (Dot CSV, «La IA es cada vez más difícil de controlar») con la frase **«la calidad que
  me gusta es esta»**. Es el listón de acabado.
- `youtube.com/watch?v=MHZv8GGvwEM` (Eric Risco, «De una idea a un vídeo completo con Claude y Fish Audio»). No dijo qué
  quería de él. Yo tomé su «Método B»: primero el guion, luego se estudia un video de referencia, se escribe su estilo en
  un documento y se reproduce por código. Este archivo es ese documento.

Cómo lo estudié, para que nadie le crea de más: Gemini vio los dos videos completos y los describió plano por plano. Con
mis ojos solo vi la miniatura del de Dot CSV. No pude sacar cuadros reales (el reproductor no arrancó sin ventana y bajar
el video quedó bloqueado). Lo que sigue se apoya en esa descripción y en comparar contra nuestros cuadros.

## Qué nos separaba (medido en nuestros cuadros de `a01`, `a05` y `k05`)

1. El dibujo ocupaba el 40% de arriba; la mitad de abajo era negro con un renglón.
2. Nada emitía luz: trazos beige apagados sobre casi negro, sin halo ni profundidad.
3. Rótulos chicos para celular.
4. Cuadros quietos unidos por cortes, en vez de un mundo que la cámara recorre.
5. Color decorativo: no decía nada.

## Las reglas

**Un solo mundo.** Todo el video vive en un lienzo. La cámara viaja de una estación a otra; no hay cortes. Lo que ya se
explicó se queda en su sitio, atenuado.

**El color significa algo, y lo mismo todo el video.** Se fija al empezar la pieza y se escribe en su cabecera. Máximo
tres acentos encendidos a la vez. En la prueba: hueso = lo que dice la persona, cian = el modelo, ámbar = lo que el modelo
pide y lo que se ejecuta, menta = el dato real, coral = lo inventado.

**La luz la ponen los trazos.** Fondo azul muy oscuro, nunca negro plano: luz central, retícula de puntos lejana y una
mancha del color de lo que se está explicando. Trazo sobre relleno: cajas translúcidas de borde fino. Lo que importa en
este instante brilla (núcleo casi blanco, halo ancho); lo demás baja a un tercio.

**Profundidad.** Tres planos: algo lejano y desenfocado que se mueve menos que el dibujo, el dibujo nítido, y motas
delante de la lente. Los bordes del cuadro pierden foco. Grano y viñeta.

**Nunca quieto.** La cámara respira siempre. Cada frase del guion mueve la cámara o enciende algo: en la prueba son 21
movimientos en 64 s. Aunque nadie hable de él, el modelo parpadea y los cables llevan pulsos.

**Entra frenando.** Todo arranca rápido y frena largo (`sale`). Sin rebote. Lo que aparece se dibuja (el borde se traza)
o sube 15-20 px mientras aclara.

**El texto son piezas.** Tres voces y nada más: serif cursiva para la idea («se lo inventó»), sans en mayúsculas con
espacio para nombrar una pieza (MODELO), y mono dentro de una píldora para cada dato o palabra que viaja. Un rótulo, de
una a cuatro palabras. Lo que la máquina escribe se teclea a la velocidad de la voz y la tinta recién puesta brilla.

**La información viaja.** Un dato no aparece en su destino: sale de donde nace y recorre el cable. Los cables tienen
codos redondos y sentido: el pulso va hacia donde va la información.

## Vertical, para celular

La referencia es horizontal y de pantalla grande. Aquí manda `1080×1920` y la regla de «lleno en celular»:

- Una pieza apaisada en un cuadro vertical se ve chica aunque llene el ancho. O la pieza es alta (teléfono de 900×960,
  modelo de 760×640 con su papel debajo) o la cámara se acerca a una parte.
- Plano abierto solo si lo que enseña llena el alto útil (de y=130 a y=1590). El ciclo completo de la prueba mide 1960 de
  alto y se ve a zoom 0.745.
- Tamaños que se leyeron bien en pantalla: idea en cursiva ≥ 110 px, nombre de pieza ≥ 46 px, píldora ≥ 37 px.
- La cámara se centra en la zona que TikTok no tapa: `mira(x, y, zoom)` corre el centro 32 px a la izquierda y 100 arriba.
- Nada ancho de más: el ancho útil son 936 px, así que una pieza de 760 aguanta zoom 1.2.

## El kit: `estudio/remotion/src/luz.tsx`

Herramienta, no molde. Prueba que lo usa entero: `src/serie/a01luz/Pieza.tsx`.

| Qué | Con qué |
|---|---|
| Capas y composición final | `acabado()` en `preparar`; `empieza()` da `{lejos, cuerpo, brillo, cerca}`; `termina(c, t)` compone |
| Brillo | todo lo que se dibuja en `brillo` alimenta el halo; `linea`, `cable`, `panel`, `pildora`, `rotulo` ya reparten entre `cuerpo` y `brillo` según `foco` |
| Fondo | `atmosfera(c, t, cam, luces)`; `polvo(e.cerca, t, cam)` |
| Cámara | `camara2(guionVista(t, CLAVES), t)`; `cam.plano(e)`; `cam.pon(e.lejos, .5)` para lo lejano |
| Cables | `ruta(puntos, radio)` una vez; `cable(e, r, {k, foco, pulsos})`; `puntoRuta` para mover algo por él |
| Atenuar | cada pieza recibe su `foco` (0 apagada, 1 encendida); se calcula con `ventana(t, a, b)` |
| Cómputo vivo | `computo` (rejilla) o teclas propias, como en la prueba |

## Trampas de hoy

- **La capa de brillo va encima de todo.** Un cable encendido se veía a través de la ficha que lo tapaba. `tapa(e, camino)`
  borra la luz de lo que queda debajo; `panel` y `pildora` ya la llaman. Lo que dibujes opaco a mano, llámala tú.
- **Sin `filter`, `drop-shadow` ni `shadowBlur`.** El desenfoque es una pirámide de reducciones a la mitad que se vuelve
  a ampliar. Cuesta 0.55-0.8 s por cuadro con todo encendido.
- **`tira_capturas.mjs` copiaba los 860 MB de `public` para cada hoja** de una pieza que no usa ninguna captura. Ya le
  pasa una carpeta vacía. Al renderizar, `--public-dir=<carpeta vacía>`.
- En esta máquina no existe `/usr/bin/google-chrome`: hoja de contacto con `tira_capturas.mjs`, render sin
  `--browser-executable`.

## Lo que falta contra la referencia

- Perspectiva real (la cámara es 2.5D: paralaje e inclinación leve, no planos girados en 3D).
- La lupa con refracción que usa como puntero.
- Sonido atado a la imagen: clics al trazar, soplos graves en los movimientos de cámara.
- Fondo claro para citas de papers y gráficas de datos.
