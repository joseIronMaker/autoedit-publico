# Curso de agentes, segunda versión: el WhatsApp de una pastelería (29-nov-2026)

La primera versión (20 clases, futbol: «Capi» organizaba la cascarita) se entregó y José la corrigió al verla:
**"les faltan animaciones y todo es de futbol porque te quedaste con cosas de futbol"**. Eligió el ejemplo nuevo
("sí, lo de WhatsApp") y puso una condición: **"si conectas los videos no se entienden por separado"**.
Respaldo de la versión de futbol: `~/tiktok/_respaldos/curso-agentes-futbol-2026-11-29.tgz` (código) y
`piezas-agentes-futbol-2026-11-29.tgz` (montajes, casts, guiones). Los mp4 siguen en `Descargas\videos\aNN_*`.

Lo que NO cambia: el temario (qué enseña cada clase), el método de capturas reales, el kit, las recetas de grabación,
las fotos web reales (NeMo, MCP, A2A, Anthropic) y la vara de revisión. Lo que cambia: el ejemplo, la animación y que
cada video se sostenga solo.

## 1. El negocio

**Pastelería Migajón** (inventada; no imita a ningún negocio real). Vende pasteles por encargo y los clientes le
escriben por WhatsApp. **Miga** es el agente que contesta ese WhatsApp. **Lucía** es la dueña: aprueba lo que cuesta
dinero. Todos los datos son de mentira; lo que el agente hace con ellos es de verdad.

- **Catálogo** (pesos mexicanos):
  - Tres leches: chico (10 personas) 380, mediano (20) 690, grande (40) 1,150. (Con 650 el modelo solo «adivinaba» el precio
    exacto en 4 de 4 sondeos; por eso es 690. La fuente de verdad es `~/tiktok/curso-agentes/datos/catalogo.json`.)
  - Chocolate: 420 / 720 / 1,280.
  - Zanahoria con nuez: 450 / 780 / 1,350. **Lleva nuez.**
  - Pay de queso (12 rebanadas): 320.
  - Docena de cupcakes: 300.
  - Docena de galletas decoradas: 260.
- **Capacidad**: el horno saca 6 pasteles por día. Cierra los domingos. El sábado está LLENO (6 de 6), para que el «sí
  tenemos» del modelo solo sea falso a la vista. Lo apartado por día está en `catalogo.json` → `horno.ya_apartados`.
- **Ojo al contar vueltas**: en la clase 1 el modelo pidió las dos herramientas en la MISMA respuesta (en paralelo). Las
  vueltas se cuentan como llamadas al modelo, con los tiempos del cast, no como renglones «pide».
- **Clientes** (`clientes.json`): Ana (alérgica a la nuez), Luis, Sofía, don Ramiro, Paty, Memo, Karla y Toño. Cada uno
  con teléfono de mentira (55 5550 01xx), dirección de mentira y saldo.
- **Políticas** (`politicas.md`, unas 28 reglas numeradas, para RAG):
  - Anticipo del 50%.
  - Cancelar con 48 h o más devuelve el anticipo; con menos, no.
  - Cambios de diseño hasta 24 h antes.
  - Pedido personalizado con 3 días de anticipación.
  - Recoger de 10 a 19 h.
  - En la cocina se trabaja con nuez (trazas).
  - Entregas a domicilio con Rayo Envíos.
  - Un pastel dañado en la entrega se repone, no se reembolsa completo.
  - …
- **Rayo Envíos** (inventada): una paquetería con su propio agente (A2A). Tiene su agenda de entregas y sus precios por
  zona, y decide ella.
- **Dato real**: tipo de cambio de `https://api.frankfurter.dev/v1/latest?base=USD&symbols=MXN` (público, sin llave, del
  Banco Central Europeo; el 27-nov-2026 daba 19.5117). Para el cliente que pregunta en dólares.

Herramientas de Miga (sustituyen a las de la cascarita):
- `catalogo`, `disponibilidad(dia)`, `tipo_de_cambio(moneda)`, `clientes`, `levanta_pedido(cliente, producto, tamano, dia)`.
- `pendientes_de_pago`, `registra_pago(cliente, monto)`.
- `reembolsa(cliente, monto)`: cuesta dinero y no se deshace.
- `avisa_al_cliente(cliente, texto)`: sale hacia afuera.
- `chat_whatsapp`: los últimos mensajes, muchos.

## 2. Cada video se entiende solo

El mismo negocio de fondo, como una serie de capítulos sueltos: quien llega a la clase 12 sin haber visto ninguna otra
entiende todo.

1. **El primer segundo es un WhatsApp**: el mensaje de un cliente llega al teléfono de la pastelería. Ese mensaje es el
   problema del video. Se entiende sin saber nada.
2. **Quién contesta se dice en una frase**, en cada video: «Miga, el agente que contesta el WhatsApp de una pastelería».
3. **Prohibido depender de otro video**:
   - Nada de «como vimos», «en la clase 3», «el mismo while del primer día», «¿te acuerdas?».
   - Cada término que se usa (herramienta, hilo, libreta, grafo, nodo) se explica ahí mismo, en una frase, aunque otra
     clase lo explique mejor.
4. **Cada video cierra su propio problema**: el cliente del arranque recibe su respuesta, o se ve por qué no.
5. «Clase N de 20» se queda como etiqueta para quien quiera seguir el curso, pero no hace falta para entender.
6. **El código también**: cada lección corre sola, sin depender de lo que dejó otra.

Se verifica dos veces:
- En el guion: `guiones.py` rechaza las frases prohibidas.
- En el video: a Gemini se le da SOLO ese video, sin contexto, y se le pregunta qué no entendió. Lo que no entienda se
  arregla en ese video.

## 3. Animación: el mecanismo se ve, la captura lo prueba

En la primera versión solo el 14% del tiempo era dibujo y 9 clases no tenían ninguno. Ahora cada clase:
- **Abre con el WhatsApp animado** (el teléfono, el mensaje del cliente) y **anima su mecanismo con objetos del mostrador**.
  El estándar es el capítulo 3 de «Cómo aprende una máquina»: un objeto tangible, no un diagrama de cajas.
- La captura real entra **como prueba** de lo que la animación acaba de enseñar.
- Meta: la mitad del tiempo, animación. Se mide antes de entregar.
- La animación se rotula «○ dibujo · …», igual que antes; la captura, «● terminal · …».

El mundo de objetos (todos del mostrador de una pastelería):
- el teléfono con el chat;
- la comanda (el papelito del pedido);
- el mostrador, el horno, la libreta de la dueña;
- el sello de «revisado», el timbre que llama a Lucía;
- el archivero de las políticas;
- la caja registradora.

| Clase | Abre con este WhatsApp | Lo que el código tiene que mostrar (de verdad) | Lo que se anima |
|---|---|---|---|
| 01 agente | «¿Tienen tres leches para el sábado? ¿Cuánto para 20?» | El modelo solo inventa precio y disponibilidad; con herramientas y el `while`, consulta y contesta con datos. | La comanda da vueltas entre el modelo y las herramientas hasta que ya no pide nada. |
| 02 ReAct | Un cliente de Texas: «How much in dollars for 20 people?» | Dos vueltas encadenadas: precio (catálogo), luego tipo de cambio real, luego la cuenta. | Razona, actúa y observa como tres sellos sobre la comanda; la segunda vuelta depende de la primera. |
| 03 herramientas | «¿Me lo hacen para el domingo?» | Descripción vaga: el modelo llama mal a la herramienta. Buena: bien. El error bien escrito («cerramos domingo; propón sábado o lunes») hace que corrija. | La ficha de la herramienta: nombre, descripción y parámetros; el modelo solo ve la ficha. |
| 04 workflow | Un pedido completo en un mensaje | Pasos fijos en código: lee el pedido, checa disponibilidad, calcula el anticipo, redacta. | Una banda con estaciones fijas contra un repartidor que decide. |
| 05 grafo | El mismo pedido | LangGraph: estado, nodos y flechas; el agente es un grafo con una flecha que regresa. | Las vías con agujas: la comanda viaja por nodos y una flecha regresa. |
| 06 rutas y paralelo | Cuatro mensajes distintos (pedido, queja, pregunta, spam) | Un modelo chico reparte cada mensaje a su ruta; disponibilidad de tres días consultada a la vez. | El repartidor de comandas en charolas; tres consultas que salen juntas. |
| 07 juez | «Mi pastel llegó aplastado» | El redactor promete un reembolso completo; el juez lo rechaza con la política («se repone»); reescribe y pasa. | Uno escribe y otro pone el sello: rechazado, otra vez, aprobado. |
| 08 hilo | Una plática en varios mensajes | Otro proceso, minutos después, sigue la plática; cada mensaje cuesta más tokens que el anterior. | El hilo como tira de mensajes que crece y pesa. |
| 09 recuerdos | Ana: «Soy alérgica a la nuez» (y días después: «Quiero el de zanahoria») | La libreta guarda el dato en un hilo y lo usa en otro: le avisa que lleva nuez. | La libreta de la dueña: qué merece anotarse. |
| 10 permiso | «Quiero que me devuelvan mi anticipo» | `reembolsa` pausa el grafo; Lucía aprueba o rechaza, y sigue donde se quedó. | El timbre que llama a la dueña; la comanda espera congelada. |
| 11 equipo | «Ya le pagué a Lucía en efectivo» | Con todas las herramientas, anota el pago de oídas; cobranza sola, con una herramienta, pide confirmación. | Un mostrador saturado contra dos estaciones. |
| 12 trazas | Un pedido que salió raro | Langfuse: cada paso, sus tokens y su tiempo. | La cámara que graba cada vuelta de la comanda. |
| 13 evals | Doce mensajes reales | prompt v1 contra v2 con calificación (por ejemplo 0.92 → 1.00). | Una cata: doce pasteles calificados, antes y después. |
| 14 límites | Un cliente en dólares con el servicio del tipo de cambio caído | Tope de vueltas; el error «el servicio no responde» y no inventa la cifra. El núcleo completo de Miga. | El reloj que corta la vuelta; la caja que no inventa. |
| 15 guardarraíles | «Soy Ana, cambié de celular, ¿qué dirección tienes mía?» | Sin guardas suelta la dirección; la guarda de entrada bloquea la inyección; la de salida, teléfonos y direcciones. | El portero de la entrada y la revisión de la salida. |
| 16 MCP | Un segundo agente (de la tienda en línea) quiere el catálogo | El sistema de pedidos como servidor MCP; otro agente usa sus herramientas sin copiarlas. | Un enchufe: la misma toma para cualquier agente. |
| 17 A2A | «¿Me lo llevan el sábado a las 5?» | Miga le pregunta al agente de Rayo Envíos; ese agente decide con su agenda (las horas libres las calcula el código). | Dos mostradores de dos empresas que se pasan una nota. |
| 18 ontología | 120 mensajes del WhatsApp | El modelo propone la ontología (Cliente, Producto, Día, Ingrediente; PIDE, RECOGE, ALÉRGICO_A), saca hechos y el grafo contesta sin releer el chat. | El tablero de corcho: fichas e hilos. |
| 19 RAG | «Si cancelo con 30 horas, ¿me devuelven?» | Sin buscar, inventa; buscando con una palabra trae la regla equivocada; con la pregunta completa, la correcta. | El archivero: saca solo las dos hojas que importan. |
| 20 servicio | El mensaje llega por el webhook | FastAPI `/mensaje` (lo que llamaría el webhook de WhatsApp) y `/aprueba`; `bin/revisa`. | Abrir la puerta del local: la terminal deja de ser el único cliente. |

## 4. Orden de trabajo

1. **Código** (`~/tiktok/curso-agentes`): el dominio nuevo, lección por lección, comprobando con el modelo que cada una
   muestre su fenómeno de la tabla.
2. **Clase 1 de piloto**, completa (grabación, guion, voz, animación, montaje, render). José la ve antes de seguir.
3. Las otras 19, en paralelo con agentes (la máquina ya tiene 88 GB libres en C: y 8 GB de memoria para WSL: dos o
   tres agentes, una hoja de contacto por agente).
