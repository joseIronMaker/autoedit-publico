# Biblia de «La fábrica sin luz»

Miniserie de 6 capítulos sobre las fábricas de software (software factories). Pedido de José el 21-nov-2026:
"busca información sobre factory software y arma una mini serie", con los casos que él señaló: Warp, Lauren Tan
(Grok Bot) y las pláticas de ai.engineer. Guiones en `guiones.py`; datos y citas en `fuentes.md`.

Sigue a `a28_fabrica` de «Cómo actúa una máquina», que dio la vista general. Aquí cada capítulo abre UNA pieza.

## El arco
| Id | Idea (se discute en una frase) | Caso real | Frase que se queda |
|---|---|---|---|
| f01 línea | La fábrica de software es de 1968; lo nuevo es quién está en la banda | Fanuc, Warp, Hitachi | Ya no construyen el producto. Construyen la fábrica que lo construye |
| f02 leer | El cuello de botella ya no es escribir: es leer | OpenClaw, Dan Shapiro, Faros | ¿Qué pasa cuando la banda corre más rápido que tus ojos? |
| f03 examen | Si nadie lee el código, hay que esconderle el examen al que lo escribe | StrongDM, Eran Kahana | Esconder el examen funciona. Mientras alguien sepa qué preguntar |
| f04 reglas | No revises cada pieza: haz una banda donde la pieza mala no cabe | Lauren Tan (Grok Bot), poka-yoke | Construyó una banda donde la pieza mala no cabe |
| f05 máquina | Si la pieza sale mal muchas veces, arregla la máquina; el producto es el plano | Warp (Zach Lloyd), Attractor | El trabajo no desapareció. Subió un piso |
| f06 luz | Las que funcionan no apagaron todo: eligieron qué luz dejar | HumanLayer, Robinhood, Warp | La pregunta es cuál dejas prendida |

El 1 y el 6 se cierran entre sí: la fábrica de Fanuc abre la serie y regresa al final ("treinta, no para siempre").

## Lo que une a la serie (rama Blender, receta de `r03_riemann`)
- **Un solo mundo: una nave industrial de noche.** Pilares, niebla, focos colgantes, suelo mojado. Superficie dura,
  biseles, materiales de foto. Es el look que José aprobó ("así está chingón").
- **La banda** cruza todos los capítulos. Lo que viaja en ella son **cajas de metal**: cada caja es un cambio al programa.
- **La luz es la atención humana.** Un foco prendido = una persona mirando ese punto. Apagar focos es soltar el control.
  El único objeto "humano" es un **banco de trabajo con lámpara de brazo y una silla vacía**: no se modelan personas.
- **Los agentes son brazos robóticos** de piezas rígidas (misma técnica que el robot de r03: jerarquía de vacíos).
- Rótulos colgados a la distancia de foco, pocos y grandes. Nada de código en pantalla salvo `return true` en f03,
  que es justo lo que se explica.
- Sonido: maquinaria con peso (servos, golpes de prensa, banda), música electrónica con pulso, cortes en seco.

## Imagen central de cada capítulo
Cada decorado explica una sola cosa. Son propuestas: si aparece una mejor, se usa.

| Id | Imagen |
|---|---|
| f01 | A oscuras, chispas de soldadura: robots armando robots. Se enciende la banda con cinco estaciones (ordena, planea, escribe, revisa, prueba) y una caja las recorre. Corte a la misma nave en 1969: la banda con bancos, lámparas y sillas en cada estación. Las lámparas se apagan una por una y los bancos se retiran; queda uno solo, lejos, mirando la banda completa |
| f02 | Una estación de inspección: lámpara con lupa sobre la banda. La banda acelera, el contador sube a 800, las cajas se amontonan frente a la lupa. Seis interruptores de pared (niveles 0 a 5) con el 3 encendido. Al final, cajas que pasan por fuera de la luz, algunas con un resplandor rojo adentro |
| f03 | Una compuerta con luz verde. Pasa una caja que es un cascarón: se abre y está vacía, con una sola etiqueta, `return true`. Después un muro, y detrás un cajón de acero que guarda el examen. Al fondo, la ciudad de mentira: fachadas de utilería con los nombres de los servicios copiados, donde las cajas se ponen a trabajar. Un medidor de aguja en vez de foco verde o rojo |
| f04 | Una pieza que solo entra de una forma en su molde (poka-yoke). La banda con guías de acero: la caja torcida no cabe, un brazo la regresa con una placa que dice qué falló. Contador a 11,000. En un banco, la libreta de notas se cierra y las reglas pasan a ser topes de metal atornillados a la banda |
| f05 | 37 cajas rojas apiladas en la misma estación. En vez de repararlas, la cámara sube a una mesa de planos iluminada: el plano de la propia banda. Un brazo cambia una línea del plano y la estación de abajo se reacomoda. Después, un embalaje abierto que no trae máquina: trae tres pliegos de plano |
| f06 | La nave totalmente a oscuras, banda corriendo. Torreta roja: la banda se detiene. Un solo haz de linterna recorre filas de máquinas que nadie conoce. Un medidor de consumo que gira. Luego la nave vuelve a encenderse solo en tres puntos: donde se escribe el pedido, donde se revisa la evidencia y donde se decide lo delicado. Último plano: la fábrica de f01, con una luz prendida |

## Reglas de rigor de esta serie
- **Fanuc:** el dato (a oscuras desde 2001, hasta 30 días sin supervisión, unos 50 robots al día) viene de un reportaje de
  CNN Money de 2003, citado por Wikipedia. No decir que hoy opera igual ni que "no hay nadie": decir "sin supervisión".
- **Lauren Tan:** la página de ai.engineer la presenta como "On the Grok Bot team at SpaceXSI". No decir que es la jefa.
  Los 3,000 cambios son suyos; los 11,000, del equipo. El ~0.5% solo cuenta lo que se deshizo. Son cifras de ella.
- **Warp:** "automatizamos como 30 a 35% de nuestras tareas a la semana" es de Zach Lloyd a TechCrunch (18-ago-2026); en su
  memo de junio admitía que aún no medían eso. En su fábrica una persona revisa el plan y otra vez el código con la evidencia.
  El arreglo de los 37 casos se propuso; la página dice que falta ver si redujo los fallos. No decir que lo resolvió.
- **StrongDM:** "mil dólares en tokens hoy por ingeniero" es su propia vara, no una medición. `return true` lo cuentan como
  la trampa típica, no como un incidente con fecha. Hoy StrongDM es parte de Delinea (compra cerrada el 5-mar-2026).
- **Faros:** correlación, no causa; compara los periodos de menor y mayor uso de IA dentro de cada organización.
- **HumanLayer:** apagaron en julio de 2025; "meses después" sale de que el texto habla de noviembre. Horthy admite
  que no puede probar su afirmación general sobre calidad.
- **Robinhood:** el 60% es de cambios a sus canalizaciones de DATOS, no de todo su código (corte al 31-ago-2026).
- **1968 / 1969:** Bemer (General Electric) según la historia de Cusumano; "la primera del mundo" es lo que dice Hitachi
  de sí misma, por eso el guion solo dice "abrió la suya".
- No usar "10 a 100 veces más rápido": es una promesa, nadie la midió. Ni la cifra de McKinsey sobre Fanuc (no se pudo abrir).
- El copy de cada capítulo trae una línea en la voz de José: es propuesta, él la confirma o la cambia antes de publicar.
