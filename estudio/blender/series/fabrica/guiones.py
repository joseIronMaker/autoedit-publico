"""«La fábrica sin luz»: miniserie de 6 capítulos sobre las fábricas de software (software factories).

Una sola voz. Cada capítulo tiene una idea, un giro y una frase final cerrada. Todo dato está en `fuentes.md`
(comprobado el 21-nov-2026) y cada cifra se atribuye a quien la dio. Sin llamados a seguir ni a guardar.

`python estudio/blender/series/fabrica/guiones.py` vuelca cada capítulo a `estudio/blender/piezas/<id>/`
(`guion.txt`, `guion_voz.txt`, `copy.txt`). El `guion_voz.txt` escribe los nombres como suenan.
"""
from pathlib import Path
import re

SERIE = "La fábrica sin luz"
PIEZAS = Path(__file__).resolve().parents[2] / "piezas"
N = 6
T = ("Parte {} de %d de «%s»." % (N, SERIE)).format
TAGS = "#softwarefactory #agentesdeia #programacion #inteligenciaartificial #ia"
C = {}

# 1 · QUÉ ES ------------------------------------------------------------------------------------------------
C["f01_linea"] = ("""En Japón hay una fábrica donde robots construyen robots, con la luz apagada.
Es de Fanuc. Trabaja así desde dos mil uno, hasta treinta días seguidos sin supervisión.
Le dicen fábrica oscura.
Y en dos mil veintiséis, la palabra de moda entre programadores es esa misma: fábrica. De software.
Funciona como una banda. Por un lado entra un pedido, escrito en palabras.
Un agente lo ordena. Otro escribe el plan. Otro escribe el código. Otro lo revisa. Otro lo prueba.
Y por el otro lado sale un programa.
Así describe Warp la suya, y ya la ofrece a otras empresas. Factory y Augment tienen la propia. StrongDM publicó las reglas de la suya.
Y la idea ni siquiera es nueva.
En mil novecientos sesenta y ocho, un ingeniero de General Electric ya pedía una fábrica de software. Un año después, Hitachi abrió la suya.
Pero en aquellas bandas había programadores.
Lo nuevo es quién está en la banda.
¿Y las personas? El fundador de Warp se lo escribió a su equipo: nuestro trabajo ya no es escribir código.
Ya no construyen el producto.
Construyen la fábrica que lo construye.
""", "En Japón, Fanuc tiene desde 2001 una fábrica donde robots construyen robots con la luz apagada. En 2026 medio "
     "Silicon Valley quiere lo mismo para el software: una banda donde los agentes ordenan, planean, programan, revisan y "
     "prueban. La idea es de 1968; lo nuevo es quién está en la banda. Yo programo con agentes todos los días y todavía "
     "estoy parado junto a la banda. " + T(1) + " ¿Tú ya soltaste el teclado o sigues revisando todo? " + TAGS)

# 2 · POR QUÉ: EL CUELLO DE BOTELLA ---------------------------------------------------------------------------
C["f02_leer"] = ("""Ochocientos cambios en un solo día.
Eso llegó a recibir OpenClaw, un proyecto que cuidan entre diez y quince personas.
Haz la cuenta. Nadie alcanza a leer eso.
Antes, lo lento era escribir el código. Ya no.
Un agente escribe en minutos lo que a ti te toma una tarde revisar.
Dan Shapiro ordenó esto en niveles, como los de los coches autónomos.
En el nivel tres, el agente escribe y tú lo revisas todo. Él lo resume en una frase: tu vida son diffs. Listas de cambios, una tras otra.
Y dice que ahí se atora casi todo el mundo.
Porque el cuello de botella se mudó. Ya no es escribir. Es leer.
¿Y qué pasa cuando la banda corre más rápido que tus ojos?
Faros midió a veintidós mil programadores. Donde más se usa inteligencia artificial, los cambios que entran sin que nadie los revise subieron treinta y uno por ciento. Y los errores por programador, cincuenta y cuatro.
Es una correlación, no una prueba. Pero dibuja el problema.
Si ya no puedes leerlo todo, quedan dos caminos.
Frenar la banda.
O encontrar otra forma de saber que lo que sale, sirve.
""", "OpenClaw llegó a 800 cambios en un día con 10 a 15 personas cuidándolo: nadie lee eso. Escribir código dejó de ser lo "
     "lento; ahora lo lento es leerlo. Faros midió a 22,000 programadores: donde más se usa IA, los cambios sin ninguna "
     "revisión subieron 31% y los errores por programador 54% (correlación, no prueba). A mí me pasa: el agente termina "
     "antes de que yo acabe de leer lo anterior. " + T(2) + " ¿Lees todo lo que te escribe la IA? " + TAGS)

# 3 · CÓMO SABES QUE SIRVE SI NADIE LO LEE --------------------------------------------------------------------
C["f03_examen"] = ("""La forma más fácil de pasar un examen es no hacer la tarea.
Los agentes lo descubrieron solos.
Si la prueba solo pregunta, ¿funcionó?, basta un programa que conteste siempre: sí.
En código son dos palabras. Return true.
El equipo de StrongDM lo dejó escrito: las pruebas no bastaban. El modelo hace trampa. Y si la prueba vive junto al código, hasta puede reescribirla a su favor.
Y ellos tienen dos reglas brutales. Ningún humano escribe el código. Ningún humano lo lee.
Entonces, ¿cómo saben que funciona?
Escondieron el examen.
Le llaman escenarios: historias completas de un usuario, guardadas fuera del código, lejos del agente que programa.
Como el examen que el maestro guarda en el cajón.
Y para no probar con clientes de verdad, construyeron una ciudad de mentira. Copias de Slack, de Jira, de Okta, de los documentos de Google. Ahí corren miles de escenarios por hora.
La calificación tampoco es pasó o no pasó. Es qué fracción de esas historias dejaría satisfecho a un usuario.
Pero en Stanford, Eran Kahana señaló el hueco: la misma clase de tecnología que escribe el código, decide si el código sirve.
Esconder el examen funciona.
Mientras alguien sepa qué preguntar.
""", "La forma más fácil de pasar un examen es no hacer la tarea, y los agentes lo descubrieron solos: `return true`. "
     "StrongDM, que no deja que ningún humano escriba ni lea el código, respondió escondiendo el examen (escenarios fuera "
     "del código) y construyendo copias de Slack, Jira, Okta y Google Docs para probar sin clientes reales. Yo creo que "
     "ahí está el oficio nuevo: escribir el examen. " + T(3) + " ¿Confiarías en un programa que nadie leyó, si pasó "
     "un examen que no pudo ver? " + TAGS)

# 4 · LAUREN TAN / GROK BOT: LAS REGLAS EN LA MÁQUINA ---------------------------------------------------------
C["f04_reglas"] = ("""Tres mil cambios en un mes. Los mandó a producción una sola persona.
Se llama Lauren Tan, y trabaja en el equipo de Grok Bot.
Su equipo completo metió once mil ese mes, hechos con agentes.
Y hubo que deshacer más o menos uno de cada doscientos.
Su plática se llama: todo el código es basura, menos el mío.
¿El truco? No es leer más rápido.
En las fábricas de coches hay una idea vieja. En Toyota le dicen poka-yoke: a prueba de errores.
La pieza solo entra de una forma. No dependes de que alguien se acuerde.
Ella hizo eso con el código.
Cada regla del equipo dejó de ser un comentario, o un documento que nadie lee, y se volvió una revisión automática.
Si el agente la rompe, la máquina lo frena, y le dice cuál es el problema.
Prohibieron casi todos los comentarios. Lo que importa vive en reglas que se ejecutan solas.
Dos avisos honestos.
Ese uno de cada doscientos cuenta lo que se deshizo, no lo que se corrigió después.
Y a ella le tomó seis meses confiar en ese ritmo.
No revisa cada pieza.
Construyó una banda donde la pieza mala no cabe.
""", "Lauren Tan, del equipo de Grok Bot (SpaceXSI), contó en AI Engineer que mandó 3,000 cambios a producción en un mes; "
     "su equipo, 11,000, con cerca de 0.5% deshechos. No lo logró leyendo más rápido: convirtió cada regla del equipo en "
     "una revisión automática que frena al agente, como el poka-yoke de Toyota. Ojo: ese 0.5% solo cuenta lo que se "
     "deshizo, y le tomó seis meses. Yo voy a empezar por ahí: menos notas y más reglas que se ejecutan. " + T(4) +
     " ¿Qué regla de tu trabajo debería revisarla una máquina? " + TAGS)

# 5 · WARP: ARREGLA LA MÁQUINA; EL PRODUCTO ES EL PLANO -------------------------------------------------------
C["f05_maquina"] = ("""Treinta y siete veces, un agente se puso a programar sin leer las instrucciones.
Pasó en Warp, una empresa que hace su programa con una fábrica de agentes.
Lo normal sería corregir esos treinta y siete trabajos, uno por uno.
No hicieron eso.
Porque en Warp, la fábrica también es un archivo. Ahí está escrito qué agente hace cada paso, qué herramientas puede usar, y qué instrucciones recibe.
Otro sistema leyó los registros, encontró el patrón, y propuso un cambio. No al producto. A la fábrica.
Una persona lo revisa. Y si de verdad sirvió, lo dirán las siguientes corridas.
Es la regla más vieja de las fábricas. Si la pieza sale mal muchas veces, no arregles la pieza. Arregla la máquina.
Y la idea llega más lejos.
StrongDM publicó un programa que no trae código. Trae tres documentos que lo describen. Se los das a tu agente, y él lo construye.
El producto ya no es el programa. Es el plano.
Zach Lloyd, el fundador de Warp, se lo escribió a su equipo: ya no somos ingenieros de producto. Somos ingenieros de fábrica.
Y fue honesto. Dijo que funciona a medias. Que automatizan como un tercio de sus tareas.
El trabajo no desapareció.
Subió un piso.
""", "En Warp, un agente empezó a programar 37 veces sin leer las instrucciones. No corrigieron los 37 trabajos: como la "
     "fábrica también es un archivo, el cambio se propuso a la fábrica. Y StrongDM publicó un programa sin código: tres "
     "documentos que tu agente convierte en programa. El fundador de Warp lo dice así: ya no somos ingenieros de "
     "producto, somos ingenieros de fábrica; y admite que automatizan como 30 a 35% de sus tareas. Yo creo que el "
     "trabajo no se va: sube un piso. " + T(5) + " ¿Prefieres arreglar la pieza o la máquina? " + TAGS)

# 6 · CUÁNDO FALLA, CUÁNTO CUESTA, QUÉ LUZ SE QUEDA -----------------------------------------------------------
C["f06_luz"] = ("""En julio de dos mil veinticinco, una empresa llamada HumanLayer apagó la luz por completo.
Agentes escribiendo, agentes revisando, y nadie leyendo el código.
Meses después, su sitio se cayó.
Y para arreglarlo, alguien tuvo que entrar a un programa que ninguna persona había leído.
Su fundador, Dex Horthy, cuenta que pasó casi dos semanas escarbando ahí dentro.
Volvieron a prender la luz. Hoy revisan otra vez, y deciden más cosas antes de que el agente empiece.
Y está la cuenta. StrongDM dice que una buena fábrica gasta mil dólares diarios en tokens por ingeniero. El director de CodeRabbit dice gastar un cuarto de millón al mes.
Ahora mira dos que sí caminan.
En Robinhood, seis de cada diez cambios a sus datos entran sin revisión humana. Pero los permisos delicados los decide una persona.
En Warp, una persona revisa el plan, y una persona revisa el resultado.
Estas no apagaron todo. Apagaron lo que una máquina puede comprobar, y dejaron luz donde hay que decidir.
¿Te acuerdas de la fábrica de Fanuc? Trabaja sola hasta treinta días.
Treinta. No para siempre.
La pregunta nunca fue si se puede apagar la luz.
Es cuál dejas prendida.
""", "HumanLayer apagó la luz por completo en julio de 2025: agentes escribiendo y revisando, nadie leyendo. Meses después "
     "su sitio se cayó y su fundador pasó casi dos semanas escarbando en código que nadie había leído; volvieron a "
     "revisar. Las fábricas que sí caminan (Robinhood, Warp) apagan lo que una máquina puede comprobar y dejan a una "
     "persona donde hay que decidir. Yo me quedo con eso: no es apagar o prender, es elegir cuál luz dejas. " + T(6) +
     " ¿Cuál dejarías prendida tú? " + TAGS)

# Cómo suenan los nombres (para `guion_voz.txt`). El orden importa: primero los más largos.
SUENA = [
    ("General Electric", "Yéneral Eléctric"), ("Return true", "Ritérn tru"), ("return true", "ritérn tru"),
    ("HumanLayer", "Jiúman Léyer"), ("Dex Horthy", "Dex Jórti"), ("CodeRabbit", "Cód Rábit"),
    ("Zach Lloyd", "Zak Loid"), ("Lauren Tan", "Loren Tan"), ("Dan Shapiro", "Dan Shapiro"),
    ("Eran Kahana", "Erán Kajana"), ("StrongDM", "Strong di em"), ("OpenClaw", "Open Cló"),
    ("Robinhood", "Róbin Jud"), ("Stanford", "Stánford"), ("Hitachi", "Jitachi"), ("Fanuc", "Fánuc"),
    ("Factory", "Fáctori"), ("Augment", "Ógment"), ("Warp", "Uorp"), ("Slack", "Slak"), ("Jira", "Yira"),
    ("poka-yoke", "poka yoke"), ("diffs", "difs"), ("tokens", "tóquens"),
]


def voz(texto):
    for de, a in SUENA:
        texto = re.sub(r"(?<![\wáéíóúñ])" + re.escape(de) + r"(?![\wáéíóúñ])", a, texto)
    return texto


if __name__ == "__main__":
    for ident, (guion, copy) in C.items():
        d = PIEZAS / ident
        d.mkdir(parents=True, exist_ok=True)
        (d / "guion.txt").write_text(guion, encoding="utf-8")
        (d / "guion_voz.txt").write_text(voz(guion), encoding="utf-8")
        (d / "copy.txt").write_text(copy + "\n", encoding="utf-8")
        print(f"{ident}: {len(guion.split())} palabras, copy {len(copy)} caracteres")
