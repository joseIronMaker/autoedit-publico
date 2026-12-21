# Encargo: las animaciones del «Curso de agentes», segunda versión

Lee antes:
1. `v2_pasteleria.md`, en esta carpeta. Ahí están el negocio, la regla de que cada video se entiende solo y la tabla de las 20
   clases; la columna «Lo que se anima» es tu clase.
2. `estudio/remotion/src/pordentro/anim/mostrador.ts` (el kit de objetos) y `a01.ts` (la clase 1, ya hecha: es el modelo a
   seguir en estructura, cámara, tiempos y textos).
3. `estudio/remotion/src/serie/c03/Pieza.tsx`, el capítulo 3 de otra serie, que José llamó «una joya». Ese es el listón: un
   objeto tangible que explica el mecanismo; no cajas con flechas ni gráfica minimalista (eso ya lo rechazó).

## Por qué existe esto
José vio la primera versión del curso y dijo: «les faltan animaciones». El 14% del tiempo era dibujo y 9 clases no tenían
ninguno. Ahora la mitad de cada video es animación: el mecanismo se VE con objetos del mostrador de una pastelería, y la
captura real de la terminal entra después como prueba.

## El contrato de una escena (`anim/aNN.ts`)
- Exporta `DUR0`, la duración de la vista previa, y la función `aNN(c, t, g)`. Es función pura de `t`, en segundos absolutos
  del video.
- `g.m`: los tiempos de cada momento. `M0` trae unos de prueba, que se reemplazan con los de la voz.
- `g.txt`: los textos (el mensaje del cliente, lo que pide el modelo, lo que devuelve la herramienta…). `TXT0` trae unos de
  prueba, que se reemplazan con los de la corrida grabada.
  - Diseña para textos de largo variable: usa `envuelve`, no anchos fijos.
  - Las cifras de `TXT0` van marcadas como de prueba. No las presentes como reales.
- **La escena se parte en tramos**, porque entre uno y otro el video enseña capturas: por ejemplo, de 0 a 14 s animación,
  de 14 a 18 la terminal, de 18 a 45 animación. Todo el estado sale de `t` y de `g.m`, así que la escena retoma sola en
  cualquier instante. Documenta en la cabecera qué marcas forman cada tramo.
- **Dibuja solo entre y = 290 y y = 1462**, en canvas de 1080×1920:
  - arriba está la etiqueta de procedencia; abajo, el rótulo y la zona que tapa TikTok;
  - empieza con `clip` + `mostrador(c, t)` y termina con `bordes(c)`, como `a01`.
- **Regla de la serie: cada video se entiende solo.**
  - Abre con el teléfono (`telefono`) y el mensaje del cliente de tu fila de la tabla.
  - Cierra en el teléfono con la resolución: la respuesta que el cliente recibe, o por qué no la recibe.
- **Un objeto por idea**, tomado del mostrador: el teléfono, la máquina de escribir (el modelo), la comanda, las estaciones
  (las herramientas), la libreta, el timbre, el sello, el archivero, el horno, la caja, el corcho, el reloj…
  - Nada de personajes ni caras.
  - Nada de logotipos: el chat es genérico (no dibujes el logo de WhatsApp).
  - Si tu objeto no existe en `mostrador.ts`, créalo DENTRO de tu archivo.
- **Se lee en un celular**: lo que hay que leer mide al menos 26 px en pantalla, ya con la cámara aplicada. Acércate con la
  cámara cuando el texto importa, como hace `a01`.
- **Nunca quieto**: cámara con vaivén suave (`vaiven`) y algo que se mueva siempre. Ningún tramo quieto de más de 1.5 s.
- **Sin `filter` ni `shadowBlur`**: el raster por software de WSL2 los rompe. Las sombras se hacen con `sombra()` y los
  brillos con degradados.
- **Sonido**: lo que se mueve suena. En la cabecera de tu archivo escribe la lista de eventos como función de las marcas,
  para que el montaje los pase igual a `P.grafico(..., sonidos={...})`. Eventos disponibles:
  - `maquina`: tramos `[t0, t1]` en que la máquina teclea;
  - `sellos`, `vuelos`, `burbujas` (llega un mensaje), `fichas` y `tarjetas`: instantes sueltos.
  Por ejemplo: `maquina: [[m.pide1, m.pide1 + len(pide1)/26]]`, `sellos: [m.recibe1]`.
- **Largo**: entre 35 y 55 s de animación por clase, en dos a cuatro tramos.

## Cómo se revisa
- Vista previa, una hoja a la vez:
  ```
  cd /home/josec/tiktok/autoedit-publico/estudio/remotion && export PATH=/home/josec/tiktok/autoedit-publico/.venv/bin:$PATH
  ENTRADA=src/pordentro/anim/prueba/index.ts timeout 400 node tira_capturas.mjs ANIM07 <scratchpad>/anim/a07_v1.jpg 6 600 1 3 6 …
  ```
- Mira cada hoja con Read y corrige. Tres o cuatro pasadas por clase es lo normal. Revisa:
  - que el texto se lea;
  - que nada se encime;
  - que nada se corte por los bordes sin querer;
  - que se entienda el mecanismo sin la voz;
  - que el primer cuadro ya plantee el problema.

## Cuidados de la máquina
- WSL tiene 8 GB de memoria y otros agentes trabajan a la vez. Haz una hoja de contacto a la vez, nunca en segundo plano.
- Sin temporales en `/tmp`. Tus hojas van a `/tmp/claude-1000/-home-josec-tiktok/19f43e6b-733a-4c60-9e09-96c43682201a/scratchpad/anim/`
  en JPG; borra las viejas.
- Toca SOLO tus `anim/aNN.ts`. Escríbelos completos con Write, para que nunca queden a medias con un error de sintaxis: la
  vista previa empaqueta las 20 escenas juntas y un archivo roto rompe la de los demás.
- No toques `mostrador.ts`, `Anim.tsx`, `prueba/`, `a01.ts` ni las escenas de otros. Si crees que un objeto tuyo debería
  ir al kit, dilo en tu reporte.
- No corras `termina.sh`, `fila.sh`, `graba.py`, `voces.sh` ni Docker. No hagas commits. No busques ni imprimas llaves.

## Qué devuelves
Por cada clase, en español:
1. la secuencia, en frases cortas (qué se ve en cada tramo);
2. la lista de marcas, con lo que pasa en cada una y a qué tramo pertenece;
3. la lista de textos (`txt`) que el montaje tiene que llenar con la corrida real;
4. los sonidos como función de las marcas;
5. la ruta de tu última hoja;
6. lo que no te convence.
