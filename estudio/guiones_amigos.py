"""Guiones reorientados: le hablan al que ve y le dejan algo que puede usar.

Pedido de José el 14-dic-2026, con el libro de Dale Carnegie en la mano: "los videos deben estar orientados bajo estos
principios en sus guiones; hemos trabajado mal, esto no ayuda a nadie" y "queremos ganar amigos en redes que nos sigan y
ayudarlos con lo que hacemos". El criterio está en `.claude/skills/estudio-pieza/ganar-amigos.md`.

Aquí viven las PROPUESTAS de reescritura de piezas que ya existen, mientras José no las apruebe. Los hechos y las cifras
son los del guion original (ya comprobados contra su fuente) y los tiempos siguen el mismo orden, para que rehacer la
pieza sea regrabar la voz y reajustar la cámara, no volver a capturar. Cuando una se aprueba y se regraba, su texto
pasa al `guiones*.py` de su serie y se borra de aquí.

    python3 estudio/guiones_amigos.py            escribe <pieza>/guion_amigo.txt y copy_amigo.txt, y la tabla antes/después
    python3 estudio/guiones_amigos.py f02_foto   solo esa

No toca `guion.txt` ni `copy.txt`: esos son los de la voz y el video que ya están hechos.
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from kit_guion import revisa, revisa_amigo  # noqa: E402

ESTUDIO = Path(__file__).resolve().parent
C = {}
# Frases en primera persona que NO venían en el guion ni en el copy anterior: José las confirma o las cambia.
POR_CONFIRMAR = {}


def carpeta(ident):
    return ESTUDIO / ("serie" if ident.startswith("k") else "capturas/piezas") / ident


# LA FOTO · antes abría con «en mi fábrica nadie le cree»; ahora abre con lo que le pasa al que programa con IA -------
C["f02_foto"] = ("""¿Tu IA ya te dijo listo, ya quedó, y cuando lo abriste no había quedado?
Muchas veces no es que te mienta: sus pruebas pasaron. Lo que no hizo fue usarlo.
A mí me pasaba igual, hasta que empecé a pedirle la foto.
Estas son reales: las tomaron agentes de IA, del sitio de eventos que ellos mismos le construyeron a una escuela de negocios.
Trabajan en fila, y a esa fila se le llama fábrica de software: entra una petición escrita en español, y sale el cambio hecho, probado y revisado.
Sigue conmigo una petición real: pide nombre y celular.
Recepción la clasifica: datos de personas, riesgo alto.
Otro agente la convierte en metas que se pueden comprobar. Y lo de negocio me lo pregunta: ¿la persona revisa sus datos antes de unirse? Sí, con un resumen.
Construcción: el único puesto que escribe código.
La puerta no es un agente: es un script. Más de tres mil pruebas, en verde.
Aquí es donde tú y yo habríamos dado el cambio por bueno.
Pero faltan los que no escribieron nada. Uno busca errores; otro, huecos de seguridad. Y el verificador abre el sitio en un navegador de verdad, lo usa, y le toma fotos.
Y da doble clic. El segundo cae en un botón que acaba de aparecer ahí mismo, y la persona queda inscrita sin revisar sus datos.
¿Quién da doble clic? Cualquiera con prisa. Tú, yo, todos.
De vuelta a construcción. Cinco rondas, hasta que ningún revisor encontró nada.
Y por ser datos de personas, la última palabra no fue de una IA: fue mía.
Aquí son dieciséis agentes. Uno construye. Seis lo revisan. Y otro revisa a los revisores.
En este proyecto tomaron más de seis mil fotos.
Tú no necesitas dieciséis. Necesitas una costumbre: cuando tu IA te diga que ya quedó, pídele que lo abra, lo use, y te enseñe la foto.""",
    "¿Tu IA ya te dijo «listo, ya quedó» y no había quedado? Muchas veces no miente: sus pruebas pasaron; lo que no hizo "
    "fue usarlo. Aquí sigues una petición real de cuatro palabras, «Pide nombre y celular», por una fábrica de software: "
    "una fila de agentes de IA donde uno construye y otros revisan. Pasó 3,331 pruebas. Luego el verificador abrió el sitio "
    "en un navegador de verdad, dio doble clic, y la persona quedó inscrita sin revisar sus datos. La falla salió porque "
    "alguien lo usó y le tomó foto. Te llevas la costumbre sin tener 16 agentes: pídele a tu IA que lo abra, lo use y te "
    "enseñe la captura. A mí me cambió el trabajo dejar de preguntar si ya quedó y empezar a pedir la foto. Las del video "
    "son reales: las tomaron los agentes, y en este proyecto llevan 6,025. ¿Tú qué le pides a tu IA antes de creerle: las "
    "pruebas en verde o la foto? #claudecode #softwarefactory #agentesdeia #programacion #ia")
POR_CONFIRMAR["f02_foto"] = ["guion: «A mí me pasaba igual, hasta que empecé a pedirle la foto.»",
                             "copy: «A mí me cambió el trabajo dejar de preguntar si ya quedó y empezar a pedir la foto.»"]

# ARTEX · antes cerraba con «no lo hicimos más listo»; ahora los candados son para el agente del que ve ---------------
C["artex01"] = ("""¿Le darías a una inteligencia artificial una terminal, y la dejarías atacar tus sistemas sola?
Si dudaste, haces bien: con una terminal puede borrar lo que no debe.
Mira cómo se le puede dar, con candados. Esto es Angel ARTEX, un pentester autónomo: busca fallas de seguridad como lo haría un atacante, para que se arreglen antes.
No repite una lista de fallas conocidas. Lee el objetivo, propone una hipótesis de ataque, la prueba, y escribe cada paso de su razonamiento en un grafo.
Le di una tienda de prueba, vulnerable a propósito.
Solo, encontró y confirmó dos fallas: una inyección SQL crítica, y un acceso sin permiso a los recibos de todos los clientes.
No las adivinó: las probó. Severidad crítica, CWE ochenta y nueve, con los pasos para reproducirla.
Ahora los candados. Te sirven para cualquier agente al que le des una terminal.
Uno. Antes de cada comando, una regla decide: borrar o destruir, prohibido.
Dos. Salirse del objetivo: pide permiso a un humano.
Tres. Cada prueba corre en una caja que se destruye al terminar.
Y uno más: ignora las instrucciones escondidas en lo que lee.
No hizo falta hacerlo más listo. Hizo falta hacerlo disciplinado.
Antes de soltar a tu agente, hazte tres preguntas: ¿qué tiene prohibido?, ¿a quién le pide permiso?, ¿y dónde corre?""",
    "¿Le darías una terminal a una inteligencia artificial? Si dudaste, haces bien: puede borrar lo que no debe. Aquí ves "
    "los candados que sirven para cualquier agente con terminal, puestos en uno real: Angel ARTEX, un pentester autónomo "
    "que lee el objetivo, propone una hipótesis de ataque, la prueba y escribe cada paso en un grafo. En una tienda de "
    "prueba, vulnerable a propósito, encontró y confirmó solo dos fallas: una inyección SQL crítica y un acceso sin permiso "
    "a los recibos de todos los clientes, cada una con los pasos para reproducirla. Los candados: antes de cada comando una "
    "regla decide (borrar o destruir, prohibido; salirse del objetivo, pide permiso a un humano), ignora instrucciones "
    "escondidas en lo que lee, y cada prueba corre en una caja que se destruye al terminar. No lo hice más listo, lo hice "
    "disciplinado. ¿A tu agente le pondrías primero la lista de prohibidos o la caja desechable? "
    "#angelartex #pentesting #ciberseguridad #agentesdeia #inteligenciaartificial")

# APEX · antes era «el robot con el que competimos»; ahora parte de algo que el que ve ya hizo: ensayar en la cabeza ---
C["m01_apex"] = ("""¿Cuántas horas te tomó aprender a andar en bici, o a manejar? Este carrito practicó ciento ochenta y dos. En seis minutos.
Y no fue en una pista. Fue dentro de un simulador hecho con otra red neuronal.
Es APEX, el robot con el que competimos en el Torneo Mexicano de Robótica.
Hoy ve el carril con una red, pero maneja con una fórmula ajustada a mano.
En simulación, con el retraso que medimos en el robot, esa fórmula oscila en las curvas cerradas, pierde las líneas, y se sale.
Para cambiar eso, primero lo reconstruimos: el robot en FreeCAD, y la pista del torneo en Gazebo.
Y luego, tres redes, que hacen lo que haces tú al manejar: ves, imaginas qué va a pasar, y decides.
La que ve recibe esta franja de piso, de veinte centímetros, y dibuja el camino más de un metro hacia adelante.
En promedio se equivoca por menos de dos centímetros. El método actual, por más de cinco.
La que imagina aprendió cómo responde el robot: cuánto gira de verdad cuando le pides girar.
Con ella, simular es casi dos mil veces más rápido que el tiempo real.
Y ahí dentro, la que maneja practicó por prueba y error, con quinientos doce carritos a la vez.
Después la soltamos en Gazebo, donde nunca había practicado.
Dio la vuelta completa con menos de un centímetro de error. La fórmula de siempre no terminó ninguna.
Todavía es simulación, y a la velocidad más alta se salió una vez. Lo que sigue es el robot de verdad.
Si alguna vez ensayaste algo en tu cabeza antes de hacerlo, conoces la idea: practicar donde equivocarse no cuesta.""",
    "¿Cuántas horas te tomó aprender a manejar? Este carrito practicó 182 en 6 minutos, dentro de un simulador que es otra "
    "red neuronal. La idea la conoces: ensayar en la cabeza antes de hacerlo de verdad. Son tres redes: una CNN que ve el "
    "carril, una red NARX que aprendió cómo responde el robot y una política PPO que aprendió a manejar por prueba y error. "
    "Es APEX, el robot con el que competimos en el Torneo Mexicano de Robótica, y mi proyecto de tesis en la Maestría en "
    "Inteligencia Artificial del ITS Atlixco. Todo es simulación por ahora, y a la velocidad más alta se salió una vez; lo "
    "que sigue es el robot real. ¿Qué le enseñarías primero a un robot que nunca ha pisado una pista? "
    "#robotica #inteligenciaartificial #redesneuronales #aprendizajeporrefuerzo #vehiculosautonomos")

# EL TABLERO · antes abría con «mi fábrica»; ahora con la pregunta que el copy dejaba para el final ------------------
C["f01_tablero"] = ("""Cuando tus pruebas salen en verde, ¿das el cambio por terminado? Es lo natural.
Mira este. Pasó todas sus pruebas. Nueve veces.
Y siete de esas nueve, lo regresaron.
Es el tablero de mi fábrica de software. Corre en mi máquina, y se entra con contraseña.
Adentro, agentes de Claude Code construyen un producto real: el sitio de eventos de una escuela de negocios.
Cada petición recorre la misma línea: recepción, spec, construcción, puerta, revisión y aprobación.
La puerta son las pruebas. Las corre un script, sin agentes.
Pero pasar la puerta no es terminar.
Después vienen cinco revisores que no escribieron el código. Uno verifica cada meta. Otro intenta demostrar que está mal.
En la ronda dos encontraron cinco fallas reales. Se arreglaron las cinco.
Y en la ronda tres, una meta que ya pasaba dejó de pasar.
Son noventa metas. Cada una se revisa de nuevo en cada ronda.
Y nada se pierde: todo queda unido en un grafo de mil novecientos ocho nodos.
Cada hallazgo, con quién lo encontró y el arreglo que salió de él.
Diez rondas después: doce hallazgos reales, los doce atendidos. Y entonces sí, fusionado.
Las pruebas en verde dicen que funciona. No dicen que esté bien.
No necesitas cinco revisores. Empieza con uno: antes de dar por bueno tu cambio, pídele a alguien que no lo escribió, una persona u otra IA, que intente demostrar que está mal.""",
    "Cuando tus pruebas salen en verde, ¿das el cambio por terminado? Este pasó todas sus pruebas 9 veces, y 7 de esas 9 lo "
    "regresaron. Es un trabajo real: agentes de Claude Code construyendo el sitio de eventos de una escuela de negocios. La "
    "puerta son las pruebas y las corre un script; después vienen 5 revisores que no escribieron el código. En la ronda 2 "
    "encontraron 5 fallas reales, y en la 3 una meta que ya pasaba dejó de pasar. Diez rondas después: 12 hallazgos reales, "
    "12 atendidos, 90 metas probadas. Para empezar no necesitas cinco revisores: pídele a alguien que no lo escribió, "
    "persona o IA, que intente tumbarlo. Yo ya no reviso si las pruebas pasan; reviso quién más intentó tumbarlo. Capturas "
    "reales de mi tablero, que corre en mi máquina. ¿Tú qué miras primero: que pase, o quién intentó romperlo? "
    "#claudecode #softwarefactory #agentesdeia #programacion #ia")

# EL INSTANTE · ya abría con «tu velocímetro»; cambian dos frases: la duda del que ve es la buena, y el cierre es suyo -
C["k01_instante"] = ("""Tu velocímetro marca ochenta kilómetros por hora. Pero no has manejado ninguna hora. Ese número es de este instante.
Y en un instante no avanzas nada. Cero metros, en cero segundos.
Cero entre cero. Eso no es un número.
Si te parece raro, vas bien: para contestar esa duda hubo que inventar una rama entera de las matemáticas.
El truco es acercarse. Vas acelerando. Mide un segundo entero, y te sale un promedio de setenta y seis.
Una décima de segundo: setenta y nueve punto seis.
Una milésima: setenta y nueve punto nueve nueve seis.
¿Ves hacia dónde va? El tiempo se encoge, la distancia también, pero su división se acerca a un número. Ochenta.
Ese número, al que te acercas sin llegar nunca al cero, es la velocidad de un instante.
Newton y Leibniz, cada uno por su lado, convirtieron ese truco en un método. Así nació el cálculo.
Y ese número tiene nombre: la derivada. Qué tan rápido cambia algo, justo ahora.
Cada inteligencia artificial que usas aprendió con esa misma pregunta, repetida miles de millones de veces:
si muevo esta perilla tantito, ¿qué tan rápido cambia mi error?
La próxima vez que mires tu velocímetro, vas a saber qué estás leyendo: una derivada.""",
    "Tu velocímetro marca 80 kilómetros por hora en un instante en el que no avanzaste nada: cero metros en cero segundos. "
    "Si eso te parece raro, vas bien: responderlo obligó a inventar el cálculo, y hoy es la misma pregunta con la que "
    "aprende cada IA. En un minuto te llevas la idea completa: la derivada es qué tan rápido cambia algo, justo ahora. "
    "Para mí aquí empieza todo. Parte 1 de 15 de «Cálculo, el idioma del cambio». ¿A ti te enseñaron la derivada como "
    "fórmula o como idea? #calculo #matematicas #derivadas #inteligenciaartificial #aprendeentiktok")

# LOS ENGRANES · casi intacto: se reconoce lo que el que ve acaba de hacer, y el cierre vuelve a su tres por dos -------
C["k05_engranes"] = ("""La regla de matemáticas que entrena a las redes neuronales quizá la viste en la prepa. Y se entiende con tres engranes.
Cuando el primero da una vuelta, el segundo da tres.
Cuando el segundo da una vuelta, el tercero da dos.
Si el primero da una vuelta, ¿cuántas da el último?
Tres por dos. Seis. Si lo pensaste antes de oírlo, acabas de usar la regla.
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
Hay engranes, y una multiplicación viajando hacia atrás. La misma que tú hiciste hace un momento: tres por dos.""",
    "Si sabes multiplicar tres por dos, puedes entender la regla que entrena a las redes neuronales. Se llama regla de la "
    "cadena y se ve con tres engranes: si cada uno empuja al siguiente, el efecto total es multiplicar. Hacerlo al revés, "
    "desde el error, es backpropagation, y así aprende todo el deep learning. Para mí es la regla de prepa que más ha "
    "cambiado el mundo. Parte 5 de 15 de «Cálculo, el idioma del cambio». ¿A ti la regla de la cadena te la enseñaron con "
    "fórmulas o con algo que se pudiera ver? #calculo #deeplearning #backpropagation #redesneuronales #machinelearning")

# QUÉ ES UN AGENTE · la pastelería ahora es del que ve; «lo que casi nadie explica» pasa a «lo que más confunde» -------
C["a01_agente"] = ("""Imagina que la pastelería es tuya, y te llega este WhatsApp: ¿tienen tres leches para el sábado? ¿Cuánto para veinte?
¿Dejarías que lo contestara una inteligencia artificial? Aquí lo contesta Miga, un agente.
Primero, mira qué hace un modelo solo.
Un modelo es como esta máquina de escribir: lee texto, y escribe texto. Nada más.
Le paso la pregunta, y contesta muy seguro: sí, para este sábado; seiscientos cincuenta pesos.
Se lo inventó. No ve la agenda del horno, ni los precios.
Ahora le doy dos herramientas: la agenda, y el catálogo.
Y aquí está la parte que más confunde al principio: el modelo no ejecuta nada. Solo escribe qué quiere: la agenda del sábado, y el precio. Las dos cosas a la vez.
Tu programa las ejecuta, y le devuelve los resultados: horno lleno; seiscientos noventa.
Otra vuelta: el modelo lo lee, y decide: ¿ya puedo contestar, o me falta algo? Si le faltara algo, pediría otra vez.
Ya no le falta nada. Así que contesta.
Así se ve corriendo de verdad. Solo, dijo seiscientos cincuenta. Con herramientas: pide las dos cosas, recibe las dos, y contesta lo cierto.
Este es el código. Un while: llama al modelo. Si pidió algo, lo ejecuta y le regresa el resultado. Si no pidió nada, termina.
Eso es un agente: un modelo, herramientas, y un ciclo. Anthropic lo define casi igual: modelos usando herramientas en un ciclo.
No es una inteligencia distinta. Es el mismo modelo, con manos, y con permiso de dar otra vuelta.
Si entendiste ese while, entendiste el corazón de un agente.
Y tu cliente se entera a tiempo: el sábado ya no cabe su pastel.""",
    "¿Dejarías que una IA contestara el WhatsApp de tu negocio? Sola, inventa: dijo que sí había lugar el sábado y que el "
    "pastel costaba 650 pesos. Con dos herramientas descubrió que el horno estaba lleno y que cuesta 690. Eso es un agente: "
    "el mismo modelo dentro de un ciclo, con herramientas. El modelo no ejecuta nada: escribe qué quiere y tu programa lo "
    "corre. Si entiendes un while, entiendes el corazón de un agente. Los agentes que tengo contestando WhatsApp son esto "
    "mismo por dentro. Clase 1 de 20 del «Curso de agentes». ¿Empezarías con un framework o con el while a mano? "
    "#agentesdeia #langgraph #inteligenciaartificial #programacion #python")

# LA PETICIÓN · antes abría con el juego que construimos; ahora con lo que el que ve ha buscado: el prompt perfecto ----
C["p01_peticion"] = ("""¿Has buscado el prompt perfecto para que una IA te construya algo completo?
Este juego se construyó de otra forma: con una fábrica de software.
Y la fábrica es esto. Una carpeta.
Adentro no hay máquinas. Hay dieciséis agentes, que son archivos de texto con instrucciones. Y hay scripts: programas pequeños que deciden quién puede avanzar.
Se usa así. Escribes lo que quieres en un archivo, con tus palabras, y lo dejas en la cola.
Corres un comando.
Ese comando abre Claude Code sin pantalla. Sin chat. Nadie tecleando.
Tu petición llega a recepción. Ahí, un agente decide si se entiende, y qué tan delicada es.
Después se construye, en una copia aparte del proyecto.
Un script corre las pruebas.
Otros agentes, que no vieron cómo se hizo, lo revisan.
Y solo entonces entra al programa.
Con este juego, hizo ese recorrido catorce veces. Trece pasaron la revisión a la primera.
Ahora fíjate en lo que no hay.
No hay un prompt gigante. No hay un agente genial que lo hace todo.
Hay una fila de pasos. Y en cada paso, alguien distinto.
Así que no te hace falta una inteligencia más grande. Te hace falta un proceso.
Y puedes empezar con dos pasos: uno que construye, y otro que revisa.""",
    "¿Has buscado el prompt perfecto para que una IA te construya algo completo? Aquí ves otra forma: una fábrica de "
    "software, que es una carpeta con 16 agentes (archivos de texto) y scripts que deciden quién avanza. Le dejas una "
    "petición escrita, corres un comando y Claude Code trabaja sin pantalla: recepción, construcción, pruebas, revisión y "
    "fusión. Así se construyó Cascarita, un juego: 14 cambios, 13 aprobados a la primera revisión. Puedes empezar con dos "
    "pasos: uno que construye y otro que revisa. Lo que aprendí armándola: no gana el prompt más largo, gana el proceso. "
    "Parte 1 de 7 de «La fábrica por dentro». ¿Tú le apuestas al prompt o al proceso? "
    "#claudecode #softwarefactory #agentesdeia #programacion #ia")


if __name__ == "__main__":
    pedidas = set(sys.argv[1:])
    print(f"{'pieza':<14} {'antes':<34} {'después':<34}")
    for ident, (guion, copy) in C.items():
        if pedidas and ident not in pedidas:
            continue
        d = carpeta(ident)
        f0, _, m0 = revisa_amigo((d / "guion.txt").read_text(encoding="utf-8"))
        fallas, avisos, m = revisa(guion, copy)
        antes = f"{'pasa' if not f0 else f'{len(f0)} fallas'} · tú {m0['tu']} yo {m0['yo']} · {m0['palabras']} pal."
        desp = f"{'pasa' if not fallas else 'FALLA'} · tú {m['tu']} yo {m['yo']} · {m['palabras']} pal."
        print(f"{ident:<14} {antes:<34} {desp:<34}")
        if fallas:
            print("    NO SE ESCRIBE -> " + " · ".join(fallas[:4]))
            continue
        (d / "guion_amigo.txt").write_text(guion + "\n", encoding="utf-8")
        (d / "copy_amigo.txt").write_text(copy + "\n", encoding="utf-8")
        for a in avisos:
            print(f"    aviso: {a}")
        for c in POR_CONFIRMAR.get(ident, []):
            print(f"    por confirmar con José -> {c}")
