"""«Cálculo, el idioma del cambio»: 15 capítulos, de la velocidad de un instante a las ecuaciones diferenciales.

Pedida por José el 30-nov-2026: "construye una serie de cálculo… desde cero a entender ecuaciones diferenciales…
para TikTok… quiero algo hermoso y donde cada video se explique solo… temas llamativos aplicados a IA si se puede,
si no, no; quiero la viralidad en estos".

Una sola fuente para guiones y copys. `python estudio/serie/guiones_calculo.py [k01_instante …]` los vuelca a
`estudio/serie/<id>/guion.txt` y `copy.txt`, solo si pasan `revisa_solo` (regla del canal: cada video se entiende solo).
Los números van escritos como se dicen: el guion es lo que se graba y lo que se alinea.
Cifras y nombres comprobados contra la fuente; ver `biblia_calculo.md`.
"""
import re
import sys
from pathlib import Path

SERIE = "Cálculo, el idioma del cambio"
AQUI = Path(__file__).parent
N = 15
C = {}

C["k01_instante"] = ("""Tu velocímetro marca ochenta kilómetros por hora. Pero no has manejado ninguna hora. Ese número es de este instante.
Y en un instante no avanzas nada. Cero metros, en cero segundos.
Cero entre cero. Eso no es un número.
Parece una pregunta tonta. Para contestarla hubo que inventar una rama entera de las matemáticas.
El truco es acercarse. Vas acelerando. Mide un segundo entero, y te sale un promedio de setenta y seis.
Una décima de segundo: setenta y nueve punto seis.
Una milésima: setenta y nueve punto nueve nueve seis.
El tiempo se encoge, la distancia también, pero su división se acerca a un número. Ochenta.
Ese número, al que te acercas sin llegar nunca al cero, es la velocidad de un instante.
Newton y Leibniz, cada uno por su lado, convirtieron ese truco en un método. Así nació el cálculo.
Y ese número tiene nombre: la derivada. Qué tan rápido cambia algo, justo ahora.
Cada inteligencia artificial que usas aprendió con esa misma pregunta, repetida miles de millones de veces:
si muevo esta perilla tantito, ¿qué tan rápido cambia mi error?
El cálculo es eso: acercarte al cero, sin tocarlo nunca.
""", "Tu velocímetro marca 80 kilómetros por hora en un instante en el que no avanzaste nada: cero metros en cero segundos. Responder eso obligó a inventar el cálculo, y hoy es la misma pregunta con la que aprende cada IA. Para mí aquí empieza todo. Parte 1 de 15 de «Cálculo, el idioma del cambio». ¿A ti te enseñaron la derivada como fórmula o como idea? #calculo #matematicas #derivadas #inteligenciaartificial #aprendeentiktok")

C["k02_aquiles"] = ("""Hace dos mil quinientos años, un filósofo griego presentó una prueba: el corredor más rápido del mundo jamás alcanza a una tortuga.
Aquiles le da a la tortuga cien metros de ventaja.
Corre esos cien. Pero en ese rato, la tortuga avanzó diez.
Aquiles corre esos diez. La tortuga ya avanzó uno.
Corre ese metro. La tortuga, diez centímetros más.
Cada vez que Aquiles llega a donde estaba la tortuga, ella ya no está ahí.
Son infinitos tramos. Y nadie termina infinitas cosas... ¿o sí?
Súmalos. Cien, más diez, más uno, más un décimo...
Ciento once punto uno uno uno, y los unos nunca se acaban.
Pero tampoco pasan de ahí. Infinitos pedazos, que caben en una distancia que sí se termina.
Con el tiempo pasa igual: cada tramo dura menos, y la suma de los tiempos también se acaba.
Aquiles alcanza a la tortuga a los ciento once metros y un noveno. Y la rebasa.
Ese número al que una suma infinita se acerca, sin pasarse nunca, se llama límite.
Zenón tenía razón: son infinitos pasos. Se equivocó en creer que infinito quiere decir que nunca termina.
Y sin esa idea no existiría el cálculo.
Porque el cálculo es eso: partir algo en infinitos pedazos... y aun así, llegar.
""", "Hace 2,500 años Zenón «probó» que Aquiles jamás alcanza a una tortuga: cada vez que llega a donde estaba, ella ya avanzó. Son infinitos tramos, sí. Pero infinitos pedazos pueden sumar algo que se termina, y esa idea se llama límite. A mí esta paradoja me sigue pareciendo la mejor puerta al cálculo. Parte 2 de 15 de «Cálculo, el idioma del cambio». ¿Antes de ver esto, le habrías dado la razón a Zenón o a Aquiles? #calculo #matematicas #paradoja #zenon #aprendeentiktok")

C["k03_recta"] = ("""Cualquier curva, vista muy de cerca, es una recta. Y sin esa idea, las inteligencias artificiales que usas no podrían aprender.
Mira esta montaña. Su ladera se dobla por todos lados.
Acércate. Más. Más.
El pedacito que tienes enfrente ya casi no se dobla. Es una rampa.
Y de una rampa sabemos todo: cuánto sube por cada paso que das. Su pendiente.
La recta que roza la curva justo en tu punto tiene una pendiente, y esa pendiente se llama derivada.
Te dice qué tan empinado está el suelo donde estás parado. Y hacia dónde es abajo.
Pero tiene letra chiquita: la recta solo dice la verdad de cerca.
Si le crees demasiado lejos, se despega de la montaña y te manda al vacío.
Ahora, la inteligencia artificial.
Cuando una IA aprende, está parada en una montaña de error, de noche, sin ver nada.
Lo único que tiene es la derivada: hacia dónde baja el suelo.
Así que da un paso. Uno chiquito.
Vuelve a medir. Otro paso. Otro.
Millones de pasitos, hasta el fondo del valle.
Por eso una IA aprende a pasitos. No es que sea lenta.
Es que la recta... solo dice la verdad de cerca.
""", "Cualquier curva, vista muy de cerca, es una recta, y su inclinación se llama derivada. Una IA aprende parada en una montaña de error, de noche, guiada solo por esa recta. Para mí esta es la razón más bonita de por qué las IA aprenden a pasitos. Parte 3 de 15 de «Cálculo, el idioma del cambio». ¿Tú darías pasos chiquitos y seguros, o grandes y arriesgarte a caer? #calculo #derivadas #inteligenciaartificial #machinelearning #matematicas")

C["k04_cuadrado"] = ("""Te enseñaron que la derivada de x al cuadrado es dos x. Nunca te dijeron por qué. Es un azulejo.
Un cuadrado de lado x. Su área: x al cuadrado.
La derivada pregunta: si el lado crece tantito, ¿qué tan rápido crece el área?
Estira el lado. Un pelito.
El cuadrado ganó tres pedazos: una tira arriba, una tira al lado, y un cuadradito en la esquina.
Cada tira mide x por un pelito. Las dos juntas: dos x por el pelito.
¿Y la esquina? Un pelito por un pelito. Haz el pelito diez veces más chico, y la esquina se hace cien veces más chica. Se esfuma.
Quedan las dos tiras. Dos x. No había nada que memorizar.
Y esta cuenta entrena inteligencias artificiales.
Muchas IA miden su error... al cuadrado.
Para corregirse, sacan la derivada: dos veces el error.
Fíjate lo que significa. Si se equivocó poquito, se corrige poquito. Si se equivocó mucho, el empujón es grande.
El castigo crece con el error, y la corrección también.
Por eso tantos modelos usan el error al cuadrado.
Dos tiras de azulejo, y una esquina que se esfuma.
Eso es dos x.
""", "La derivada de x² es 2x, y no hay nada que memorizar: es un azulejo que crece y gana dos tiras y una esquina que se esfuma. Y esa misma cuenta es la que usan muchas IA para corregir su error. Yo la aprendí como regla y me hubiera encantado verla así. Parte 4 de 15 de «Cálculo, el idioma del cambio». ¿En tu escuela te explicaron el porqué o solo la regla? #calculo #derivadas #matematicas #inteligenciaartificial #aprendeentiktok")

C["k05_engranes"] = ("""La regla de matemáticas que entrena a las redes neuronales quizá la viste en la prepa. Y se entiende con tres engranes.
Cuando el primero da una vuelta, el segundo da tres.
Cuando el segundo da una vuelta, el tercero da dos.
Si el primero da una vuelta, ¿cuántas da el último?
Tres por dos. Seis.
No hace falta ver toda la máquina. Basta saber cuánto empuja cada engrane al siguiente, y multiplicar.
Eso es la regla de la cadena: si una cosa depende de otra, que depende de otra, el efecto total es la multiplicación de cada eslabón.
Ahora imagina millones de engranes, en capas, una detrás de otra. Eso es una red neuronal. Con muchas capas, se le llama deep learning: aprendizaje profundo.
Al final de todas las capas sale un número: el error.
Quieres saber cuánto girar cada engrane para que el error baje.
Haces lo mismo, pero al revés. Empiezas por el error y vas multiplicando hacia atrás, eslabón por eslabón.
Una sola pasada de regreso, y cada engrane sabe cuánto le toca moverse.
Se llama retropropagación. En inglés, backpropagation.
La hizo famosa un artículo de mil novecientos ochenta y seis, y hoy entrena a casi todas las redes neuronales que existen.
Por dentro no hay magia.
Hay engranes.
Y una multiplicación, viajando hacia atrás.
""", "La regla que entrena a las redes neuronales se llama regla de la cadena y se entiende con tres engranes: si cada uno empuja al siguiente, el efecto total es multiplicar. Hacerlo al revés, desde el error, es backpropagation, y así aprende todo el deep learning. Para mí es la regla de prepa que más ha cambiado el mundo. Parte 5 de 15 de «Cálculo, el idioma del cambio». ¿Te enseñaron la regla de la cadena o te la saltaste? #calculo #deeplearning #backpropagation #redesneuronales #machinelearning")

C["k06_e"] = ("""Cuando una red neuronal decide qué hay en una foto, pasa por un número muy raro: dos punto siete uno ocho.
Y ese número salió de un banco.
Imagina un banco que te paga cien por ciento de interés al año. Metes un peso, y al año tienes dos.
Ahora pide la mitad a medio año, y la otra mitad al final. Lo que ganaste a medio año también gana. Terminas con dos pesos con veinticinco.
Que te pague cada mes: dos sesenta y uno.
Cada día: dos setenta y uno.
Cada segundo, cada instante... y ya casi no sube. Se frena en dos punto siete uno ocho.
Ese número se llama e. Jacob Bernoulli se topó con él en mil seiscientos ochenta y tres.
Lo especial: un dinero que crece así crece, en cada instante, a la velocidad de lo que ya tiene.
Si mides qué tan rápido crece la curva de e, su derivada, te devuelve... la misma curva.
Ahora, la red neuronal. Le enseñas un siete escrito a mano, y le da un puntaje a cada dígito, del cero al nueve. Puntajes feos: negativos, desordenados.
Para volverlos probabilidades, eleva e a cada puntaje, y divide entre la suma.
Todo sale positivo, el siete se despega, y al aprender, la derivada no estorba: es la misma curva.
A ese paso le llamamos softmax.
Un número que nació en un banco le dice a una red neuronal qué tan segura está.
Dos punto siete uno ocho.
""", "Un banco que te paga 100% de interés, cada vez más seguido, no te hace millonario: te deja en 2.718. Ese número es e, la curva que crece a la velocidad de lo que ya tiene, y es el que usa una red neuronal para decir qué tan segura está de lo que ve en una foto. A mí me vuela la cabeza que salga de una cuenta de intereses. Parte 6 de 15 de «Cálculo, el idioma del cambio». ¿Habrías apostado a que pagando cada segundo te volvías rico? #calculo #numeroe #machinelearning #deeplearning #redesneuronales")

C["k07_integral"] = ("""Un submarino puede cruzar un océano sin ver nada, sin GPS, a cientos de metros bajo el agua... y saber dónde está.
No mira. Suma.
Sus sensores sienten cada empujón: cuánto acelera, hacia dónde gira. Con eso calcula qué tan rápido va en cada instante.
Pero saber qué tan rápido vas no es saber dónde estás.
Si fueras siempre igual, sería fácil: diez metros por segundo, durante cien segundos, mil metros.
En una gráfica, eso es un rectángulo. La distancia es su área.
Pero la velocidad nunca se queda quieta. La gráfica sube, baja, se tuerce.
Así que la partes en rebanadas delgadas. Cada rebanada es casi un rectángulo. Sumas sus áreas.
Rebanadas más delgadas, y el error se encoge. Infinitas, infinitamente delgadas: la distancia exacta.
Esa suma se llama integral. La ese alargada que has visto en un pizarrón es eso: una ese de suma.
La integral convierte qué tan rápido cambia algo, en cuánto cambió en total.
Tiene su precio: cada pequeño error de los sensores también se suma.
Por eso, cada tanto, el submarino corrige su posición con otra referencia.
Pero durante horas, en la oscuridad total, hace lo mismo que la integral:
juntar pedacitos... hasta saber dónde está.
""", "Un submarino cruza el océano sin ver nada y sin GPS, y sabe dónde está porque suma: va juntando rebanadas de su velocidad, una tras otra. Esa suma se llama integral, y la ese alargada del pizarrón es literalmente una ese de suma. De todas las integrales que vi en la escuela, ninguna me la explicaron así. Parte 7 de 15 de «Cálculo, el idioma del cambio». ¿Confiarías en llegar a algún lado solo sumando, sin ver? #calculo #integrales #matematicas #ciencia #aprendeentiktok")

C["k08_rodillo"] = ("""Arquímedes necesitó un libro entero para medir el área de un pedazo de curva. Hoy se hace en un renglón. Y el secreto es un rodillo de pintura.
Esta pared no es pareja: aquí es bajita, aquí es alta.
El rodillo avanza y va pintando. ¿Qué tan rápido crece lo pintado?
En cada pasito gana una franja delgada, y la altura de esa franja es la altura de la pared, justo ahí.
Donde la pared es alta, lo pintado crece rápido. Donde es bajita, despacio.
O sea: qué tan rápido crece el área... es la altura de la curva.
Medir qué tan rápido cambia algo se llama derivar. Sumar lo que se acumula se llama integrar.
Y el rodillo acaba de mostrar que son la misma operación, en sentidos contrarios. Una deshace a la otra.
Se llama el teorema fundamental del cálculo. Y no le pusieron fundamental por presumir.
Antes, cada área curva era un problema nuevo, para genios.
Después, basta preguntar: ¿qué curva crece justo a este ritmo? Y el área sale casi sola.
Newton y Leibniz lo entendieron cada uno por su lado, y se pelearon durante años por quién fue primero.
Un rodillo, una pared.
Lo que crece... y lo que se acumula.
Son la misma cosa.
""", "A Arquímedes le costó un libro entero medir el área de un pedazo de curva. Después de Newton y Leibniz cabe en un renglón, y la razón se ve con un rodillo de pintura: lo pintado crece justo a la altura de la pared. Derivar e integrar son lo mismo al revés. Para mí es la idea más elegante de toda la serie. Parte 8 de 15 de «Cálculo, el idioma del cambio». ¿Lo sabías o te lo dieron como fórmula sin explicación? #calculo #integrales #derivadas #matematicas #aprendeentiktok")

C["k09_luz"] = ("""Tu recibo de luz te cobra una integral. Y no es una forma de hablar.
En cada instante, tu casa jala cierta potencia. Se mide en watts.
Un foco ahorrador: siete watts. El refri, cuando arranca: unos cien. La plancha: mil, mientras la usas.
Dibuja esa potencia a lo largo del día, y sale una curva que sube y baja.
Pero la compañía no te cobra la potencia. Te cobra la energía: potencia por tiempo.
Mil watts durante una hora: un kilowatt hora. Eso es lo que dice tu recibo.
Y como tu potencia nunca se queda quieta, hay que partir el tiempo en pedacitos, multiplicar la potencia de cada uno por lo que duró, y sumar.
Pedacitos cada vez más delgados. Eso es una integral. El área bajo tu curva... es tu recibo.
El medidor viejo, el del disquito que gira, la calcula solo: entre más potencia jalas, más rápido gira, y su contador va sumando las vueltas.
Ese disquito es una máquina de integrar.
Y mira esto: un foco de siete watts prendido todo el día gasta lo mismo que la plancha diez minutos. Formas distintas. La misma área.
Cuando lees cuánta energía gastó entrenar una inteligencia artificial grande, es la misma cuenta: miles de computadoras jalando potencia durante semanas, sumadas en un área gigante.
La compañía de luz no te cobra lo que usas en un momento.
Te cobra el área.
""", "Tu recibo de luz no cobra cuánta potencia usas: cobra el área bajo tu curva de potencia, o sea una integral. El medidor del disquito que gira es literalmente una máquina de integrar, y por eso un foco de 7 watts todo el día gasta lo mismo que la plancha 10 minutos. Desde que lo entendí veo el recibo distinto. Parte 9 de 15 de «Cálculo, el idioma del cambio». ¿En tu casa qué crees que se come más área: la plancha o el refri? #calculo #integrales #matematicas #recibodeluz #aprendeentiktok")

C["k10_dardos"] = ("""Puedes calcular pi sin medir nada. Solo tirando dardos al azar.
Dibuja un cuadrado, y adentro, un cuarto de círculo que va de una esquina a la otra.
Ahora tira dardos sin apuntar, que caigan en cualquier parte del cuadrado.
Algunos caen dentro del círculo. Otros, fuera.
Cuenta. La parte que cayó adentro se parece a la parte del cuadrado que ocupa el círculo: pi entre cuatro.
Multiplica por cuatro. Con diez dardos te sale tres punto dos.
Con mil: tres punto uno cuatro.
Con un millón: tres punto uno cuatro uno... y se sigue afinando.
Acabas de calcular un área bajo una curva, una integral, sin hacer una sola cuenta de cálculo. Con puro azar.
Se llama método de Montecarlo, como el casino. Nació en los años cuarenta, cuando unos físicos necesitaban integrales que nadie podía resolver a mano.
Y hoy entrena a las inteligencias artificiales.
El error de una IA, medido sobre todos sus ejemplos, es un promedio gigantesco. Calcularlo completo en cada paso sería eterno.
Así que en cada paso toma un puñado de ejemplos al azar, como dardos, y con eso estima hacia dónde corregir.
No es exacto. Pero es rapidísimo, y con suficientes dardos, llega.
El azar, bien contado, también sabe medir.
""", "Puedes calcular pi tirando dardos al azar: la parte que cae dentro del círculo, por cuatro, se acerca a 3.1416. Se llama método de Montecarlo, calcula integrales sin hacer cuentas, y es la misma idea con la que una IA estima en cada paso hacia dónde corregir. Para mí es la prueba de que el azar, bien contado, mide. Parte 10 de 15 de «Cálculo, el idioma del cambio». ¿Tú le confiarías pi a los dardos o a la regla y el compás? #calculo #integrales #pi #matematicas #inteligenciaartificial")

C["k11_probabilidad"] = ("""¿Qué tan probable es que tu camión tarde doce minutos exactos? Doce punto cero cero cero, con ceros para siempre. La respuesta es cero.
Y no es mala suerte. Es geometría.
Anota cuánto tarda, día tras día. Diez minutos. Catorce. Doce y medio.
Apila cada viaje en su lugar, y se forma una montaña: muchos días cerca de doce, pocos en las orillas.
Haz los escalones cada vez más finos, y la montaña se vuelve una curva suave.
Esa curva tiene una regla: toda el área debajo de ella vale uno. El cien por ciento de los días.
Y la probabilidad de cualquier rango, digamos entre diez y quince minutos, es el área de ese pedazo. Una integral.
Ahora sí: ¿doce exactos? Eso es una línea, sin ancho. Y una línea no tiene área. Cero.
Por eso la pregunta que sí sirve nunca es exactamente cuánto, sino entre cuánto y cuánto.
Así piensan muchos modelos de machine learning. En vez de darte un solo número, te dan la curva entera, y con ella, qué tan seguros están.
Y aprender, para ellos, es moldear esa curva: subirla justo donde cayeron los viajes de verdad.
Como el área tiene que seguir valiendo uno, lo que sube aquí, baja allá.
Una probabilidad no es un número que se adivina.
Es un área que se mide.
""", "La probabilidad de que tu camión tarde 12 minutos exactos, con ceros para siempre, es cero: una línea no tiene área. La probabilidad de un rango es el área bajo una curva, o sea una integral, y muchos modelos de machine learning aprenden justo eso: a moldear la curva donde caen los datos de verdad. Para mí esta es la integral más útil de la vida diaria. Parte 11 de 15 de «Cálculo, el idioma del cambio». ¿Le habrías dado más de cero a los 12 minutos exactos? #calculo #probabilidad #integrales #machinelearning #matematicas")

C["k12_cafe"] = ("""Tu café se está enfriando ahora mismo, más o menos como dijo Isaac Newton. Y su ley no es la que crees.
No te dice qué temperatura va a tener. Te dice qué tan rápido se enfría.
Recién servido, a noventa grados, en un cuarto a veinte, pierde calor rapidísimo.
Ya tibio, apenas se enfría. Cada vez más lento.
La regla: qué tan rápido se enfría depende de cuánto más caliente está que el cuarto.
Mucha diferencia, rápido. Poca diferencia, despacio.
Fíjate qué raro. No dice la temperatura. Dice cómo cambia la temperatura... según la temperatura.
Una ecuación así, que dice cómo cambia algo según cómo está, se llama ecuación diferencial.
Resolverla es encontrar la curva que obedece esa regla en cada instante.
Aquí es una curva que se desliza hacia los veinte grados, cada vez más despacio, sin llegar nunca del todo.
Lo hermoso: no hace falta ver el futuro. Basta la regla y el punto de partida, y la curva entera ya está decidida.
Con la misma idea se calcula cuánto dura un medicamento en tu sangre. Y los forenses estiman a qué hora murió alguien.
Casi todo lo que cambia en el universo se escribe así.
No con lo que es.
Con cómo cambia.
""", "Tu café se enfría más o menos como dijo Newton, y su ley no te da la temperatura: te dice qué tan rápido cambia, según qué tan caliente está. Eso es una ecuación diferencial, y con la regla y el punto de partida la curva entera ya está decidida. Para mí esta es la idea que más cambia cómo ves el mundo. Parte 12 de 15 de «Cálculo, el idioma del cambio». ¿Tu café lo tomas hirviendo o esperas a que se enfríe? #calculo #ecuacionesdiferenciales #matematicas #fisica #ciencia")

C["k13_sismo"] = ("""El diecinueve de septiembre de mil novecientos ochenta y cinco, en la Ciudad de México, sufrieron sobre todo los edificios medianos. Ni los más altos, ni los más bajitos. ¿Por qué?
La respuesta es una ecuación diferencial: una regla que dice cómo cambia algo.
Empieza con un resorte. Lo jalas y lo sueltas.
Entre más lejos del centro, más fuerte empuja de regreso.
El empujón cambia su velocidad, y la velocidad cambia su posición. La regla habla de cómo cambia... lo que cambia.
Su solución es esta: una ola que va y viene, sola, con su propio ritmo.
Todo lo que tiene algo de resorte tiene ese ritmo. Una regla de plástico. Un columpio. Un edificio.
Un edificio se mece con un ritmo que depende de su altura: entre más alto, más lento.
Ahora, el suelo. Buena parte de la ciudad está sobre un antiguo lago, y ese lodo, al temblar, se mecía con un ritmo de unos dos segundos.
Los edificios con un ritmo parecido, más o menos de ocho a quince pisos, recibían cada empujón justo a tiempo.
Como un columpio que empujas en el momento exacto: cada vuelta, más alto.
A eso se le llama resonancia.
Desde entonces, los reglamentos de construcción de la ciudad toman en cuenta el ritmo del suelo.
Un resorte, un columpio, un edificio.
Todos obedecen la misma ecuación.
""", "El 19 de septiembre de 1985 sufrieron sobre todo los edificios medianos, ni los más altos ni los más bajos. La razón es una ecuación diferencial: todo lo que tiene resorte tiene su propio ritmo, y el lodo del antiguo lago se mecía con el ritmo de esos edificios. Para mí es el ejemplo más serio de por qué estas ecuaciones importan. Parte 13 de 15 de «Cálculo, el idioma del cambio». ¿Sabías que la altura de un edificio cambia cómo le pega un sismo? #calculo #sismo #cdmx #ecuacionesdiferenciales #ciencia")

C["k14_curva"] = ("""En dos mil veinte, el mundo entero repetía: hay que aplanar la curva. Casi nadie sabía de dónde salía esa curva.
Salía de unas ecuaciones de hace casi cien años.
Divide una ciudad en tres grupos: los que se pueden contagiar, los enfermos, y los que ya se recuperaron.
Nadie dice cuántos habrá mañana. Solo hay reglas de cómo cambia cada grupo hoy.
Los contagios nuevos dependen de cuántos encuentros hay entre sanos y enfermos.
Y cada día, una parte de los enfermos se recupera.
Tres reglas de cambio, enredadas entre sí: un sistema de ecuaciones diferenciales.
Lo dejas correr, y al principio los contagios se disparan.
Pero cada contagiado es un sano menos. Los encuentros se agotan, la curva llega a su pico... y baja.
¿Y aplanarla? Si la gente se encuentra menos, la regla cambia. El pico baja, y se estira.
No se trata solo de cuántos se enferman, sino de que no se enfermen todos a la vez, y alcancen las camas.
El modelo lo publicaron Kermack y McKendrick en mil novecientos veintisiete. Los de verdad son mucho más finos, pero el corazón es el mismo.
No se puede predecir a cada persona.
Pero sí cómo cambia una ciudad entera.
Esa curva no era un dibujo. Era una ecuación diferencial.
""", "«Hay que aplanar la curva» salió de un modelo de 1927: tres grupos de personas y tres reglas de cómo cambia cada uno. Nadie predice a cada persona, pero sí cómo cambia una ciudad entera, y por eso bajar los encuentros bajaba el pico. Para mí es la ecuación diferencial que más gente vio sin saberlo. Parte 14 de 15 de «Cálculo, el idioma del cambio». ¿Tú entendías de dónde salía la curva o solo la veías en las noticias? #calculo #ecuacionesdiferenciales #matematicas #epidemiologia #ciencia")

# k15 era «k15_difusion» (la IA que dibuja). José, 1-dic-2026: "me refería a hablar de machine learning, no de IA
# generativa… machine learning, deep learning". La versión vieja vive en estudio/serie/_descartados/k15_difusion.
C["k15_euler"] = ("""Las redes neuronales más profundas, las de cientos de capas, por dentro hacen lo mismo que un método que Euler publicó en mil setecientos sesenta y ocho.
Mira estos puntos: dos espirales enredadas. Ninguna línea recta las puede separar.
La red no las separa de golpe. Aprende otra cosa: en cada lugar, hacia dónde empujar un punto, tantito.
Una flecha en cada lugar. Eso es una ecuación diferencial: no te dice dónde termina cada punto. Te dice cómo cambiar.
¿Y cómo se resuelve? Como Euler.
Miras la flecha donde estás. Das un pasito hacia allá. Vuelves a mirar. Otro pasito.
Como una hoja en un río: nunca conoce el mapa, solo la corriente que la empuja justo donde está.
Con pasos grandes llegas rápido, pero te sales de la corriente.
Con pasos chiquitos sigues el río... y tardas más.
En una red profunda, cada capa es uno de esos pasitos: toma los puntos, y les suma un empujoncito.
En dos mil quince, redes de ciento cincuenta y dos capas, armadas así, ganaron la competencia más famosa de reconocer imágenes.
Y en dos mil dieciocho, un artículo lo llevó al extremo: una red que, en vez de capas, es directamente una ecuación diferencial.
Paso tras paso, las espirales se desenredan... hasta que una línea recta basta para separarlas.
Nadie le dijo a la red dónde poner cada punto.
Solo aprendió una regla de cambio...
y la siguió, paso a paso.
""", "Las redes neuronales más profundas, las de cientos de capas, por dentro hacen lo mismo que el método que Euler publicó en 1768: cada capa le suma a los datos un empujoncito, paso a paso, como una hoja que sigue la corriente de un río. Así dos espirales enredadas terminan separadas por una línea recta. Para mí es el mejor cierre posible: el cálculo del siglo XVIII adentro del deep learning. Parte 15 de 15 de «Cálculo, el idioma del cambio». ¿Tú darías pasos grandes y rápidos, o chiquitos y fieles? #calculo #deeplearning #redesneuronales #ecuacionesdiferenciales #machinelearning")


# ---------- la regla del canal: cada video se entiende solo (CLAUDE.md, 29-nov-2026) ----------
DEPENDE = [r"como vimos", r"como ya vimos", r"en la clase", r"en el cap[ií]tulo", r"en el video anterior", r"la vez pasada",
           r"recuerdas", r"ya sabes", r"el mismo \w+ de", r"en la parte \w+", r"lo que vimos", r"de las que tanto"]
# Términos que, si aparecen, el mismo guion debe explicar (palabra que lo nombra → pista de que se explicó ahí).
TERMINOS = {
    "derivada": r"qué tan rápido|pendiente|empinado|cuánto sube|crece tantito",
    "integral": r"suma|rebanadas|se acumula|área",
    "límite": r"se acerca",
    "ecuación diferencial": r"cómo cambia",
    "retropropagación": r"hacia atrás",
    "softmax": r"probabilidades",
    "resonancia": r"justo a tiempo|momento exacto",
    "regla de la cadena": r"multiplica",
    "deep learning": r"capas",
}


# Cómo suenan los nombres (para `guion_voz.txt`, lo que se graba; lo que se alinea es `guion.txt`). Primero los largos.
# «ChatGPT» va como suena: escrito normal, en k05 la narradora dijo «GPT-4» (oye.py, 30-nov-2026).
SUENA = [("machine learning", "mashín lérning"), ("deep learning", "dip lérning"),
         ("ChatGPT", "chat yi pi ti"), ("McKendrick", "Mac Kéndrik"), ("Kermack", "Kérmak"), ("backpropagation", "bak-propaguéishon"),
         ("Bernoulli", "Bernuli"), ("Leibniz", "Láibnits"), ("softmax", "sóft-max"), ("Euler", "Óiler"),
         ("GPS", "ge pe ese")]


def voz(texto):
    for a, b in SUENA:
        texto = re.sub(rf"\b{re.escape(a)}\b", b, texto)
    return texto


def revisa_solo(guion):
    fallas = []
    for patron in DEPENDE:
        for m in re.finditer(patron, guion, flags=re.IGNORECASE):
            fallas.append(f"depende de otro video: «{guion[max(0, m.start() - 25):m.end() + 25].strip()}»")
    bajo = guion.lower()
    for t, pista in TERMINOS.items():
        if t in bajo and not re.search(pista, bajo):
            fallas.append(f"usa «{t}» sin explicarlo")
    return fallas


if __name__ == "__main__":
    pedidas = set(sys.argv[1:])
    for i, (ident, (guion, copy)) in enumerate(C.items(), 1):
        if pedidas and ident not in pedidas:
            continue
        assert f"Parte {i} de {N}" in copy, f"{ident}: la etiqueta del copy no dice Parte {i} de {N}"
        fallas = revisa_solo(guion)
        if fallas:
            print(f"{ident}: NO SE ENTIENDE SOLO, no se escribe -> " + " · ".join(fallas[:4]))
            continue
        d = AQUI / ident
        d.mkdir(exist_ok=True)
        nuevo = guion.strip() + "\n"
        g = d / "guion.txt"
        if g.exists() and g.read_text(encoding="utf-8") != nuevo and (d / "voz.wav").exists():
            print(f"{ident}: OJO, el guion cambió y ya había voz grabada: bórrala para regrabar")
        g.write_text(nuevo, encoding="utf-8")
        (d / "guion_voz.txt").write_text(voz(nuevo), encoding="utf-8")
        (d / "copy.txt").write_text(copy + "\n", encoding="utf-8")
        print(f"{ident}: {len(guion.split())} palabras, copy {len(copy)} caracteres")
