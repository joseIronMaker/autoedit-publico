"""«La fábrica por dentro»: 7 capítulos sobre cómo funciona y de qué está hecha una fábrica de software real.

La fábrica es la de José (`/home/josec/factory`), y cada capítulo abre UNA pieza suya y el tema real de Claude Code
que la sostiene. Pedido de José el 28-nov-2026: "todo real, diagramas, estructura… usa cosas reales, capturas reales"
y al final "un mini producto muy pequeño de esta ya funcionando". Sigue a «La fábrica sin luz», que contó las fábricas
de otros; aquí todo lo que se ve es una captura (terminal, tablero, archivos, el juego), nada dibujado.

Una sola voz. Cada dato está en `fuentes.md` con el archivo o el comando de donde sale. Sin llamados a seguir ni guardar.

`python estudio/capturas/series/pordentro/guiones.py` vuelca cada capítulo a `estudio/capturas/piezas/<id>/`
(`guion.txt`, `guion_voz.txt`, `copy.txt`). El `guion_voz.txt` escribe los nombres como suenan.
"""
from pathlib import Path
import re

SERIE = "La fábrica por dentro"
PIEZAS = Path(__file__).resolve().parents[2] / "piezas"
N = 7
T = ("Parte {} de %d de «%s»." % (N, SERIE)).format
TAGS = "#claudecode #softwarefactory #agentesdeia #programacion #ia"
C = {}

# 1 · QUÉ ES: UNA CARPETA Y UN RECORRIDO ----------------------------------------------------------------------
C["p01_peticion"] = ("""Este juego lo construyó una fábrica de software.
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
Una fábrica de software no es una inteligencia más grande.
Es un proceso.
""", "Mi fábrica de software es una carpeta: 16 agentes, que son archivos de texto, y scripts que deciden quién avanza. Le "
     "dejas una petición escrita, corres un comando y Claude Code trabaja sin pantalla: recepción, construcción, pruebas, "
     "revisión y fusión. Con ella construí Cascarita, un juego: 14 cambios, 13 aprobados a la primera revisión. Lo que "
     "aprendí armándola: no gana el prompt más largo, gana el proceso. " + T(1) + " ¿Tú le apuestas al prompt o al "
     "proceso? " + TAGS)

# 2 · SUBAGENTES: QUIEN CONSTRUYE NO SE CALIFICA ---------------------------------------------------------------
C["p02_jueces"] = ("""El código estaba bien. Y aun así, un revisor lo regresó.
Pasó en esta fábrica, con un programa que reparte equipos.
El agente que lo construyó dijo: listo. Dieciséis pruebas, todas en verde.
Pero aquí hay una regla. Quien construye, no se califica.
Lo revisan otros. En Claude Code se llaman subagentes.
Un subagente es un archivo: su nombre, las herramientas que puede usar, y sus instrucciones.
Y lo que importa: cada uno trabaja en su propio contexto. No vio cómo se hizo el trabajo. Solo ve el resultado.
Aquí fueron tres.
Uno corrió el programa trescientas setenta y cinco veces, criterio por criterio.
Otro tiene este encargo: asume que el cambio está mal, y demuéstralo. Le lanzó veinte mil entradas al azar. No lo rompió.
Y el tercero cambió una sola línea del código, a propósito.
Las dieciséis pruebas siguieron en verde.
O sea: nadie cuidaba ese borde. Si mañana alguien se equivocaba ahí, ninguna prueba iba a avisar.
Antes de regresarlo, otro agente repitió el experimento, para confirmar que el hallazgo era real.
Lo era. El constructor agregó las pruebas. Segunda vuelta: aprobado.
Si el que construye se revisa solo, revisa con las mismas ideas con las que construyó.
Por eso aquí, nunca tiene la última palabra.
""", "En mi fábrica el agente que construye no se califica: lo revisan subagentes de Claude Code, cada uno en su propio "
     "contexto, sin haber visto cómo se hizo. En este trabajo uno corrió el programa 375 veces, otro le lanzó 20,000 "
     "entradas al azar para romperlo y el tercero cambió una línea a propósito: las 16 pruebas siguieron en verde, así "
     "que lo regresó. El código estaba bien; las pruebas no. A mí ese hueco se me habría ido. " + T(2) +
     " ¿Dejarías que la misma IA que escribió el código lo apruebe? " + TAGS)

# 3 · HOOKS: LAS REGLAS VAN EN CÓDIGO --------------------------------------------------------------------------
C["p03_ganchos"] = ("""En esta fábrica, ningún agente puede subir código a internet. Ni borrar el proyecto. Ni leer tu archivo de llaves.
Y no es porque se lo pidieron por favor.
Lo que escribes en un prompt es una instrucción. Y una instrucción, el modelo la puede olvidar, o entenderla a su modo.
Por eso aquí, las reglas que importan no van en el prompt. Van en ganchos. En inglés, hooks.
Un gancho es un programa tuyo que Claude Code ejecuta siempre en los mismos momentos. El modelo no decide si corre.
Esta fábrica usa varios. Mira cuatro.
Antes de cada comando: un script lo lee, y si es peligroso, lo niega.
Después de cada edición: revisa el archivo que el agente acaba de escribir.
Cuando el agente quiere terminar: corren todas las pruebas. Si fallan, no puede terminar.
Y uno para ti: si pegas una contraseña en el chat, el mensaje no se envía.
Hay un detalle honesto. El propio script que niega los comandos lo dice: es un cinturón de seguridad, no un muro.
Lo que de verdad protege, es que el agente no tenga con qué hacer daño.
Pero la idea es la misma en los cuatro.
Lo que le pides a un modelo, es una sugerencia.
Lo que escribes en código, se cumple.
""", "En mi fábrica las reglas que importan no van en el prompt: van en hooks de Claude Code, programas que el arnés "
     "ejecuta en momentos fijos sin preguntarle al modelo. Uno niega comandos peligrosos (git push, borrar, leer el "
     ".env), otro revisa cada edición, otro no deja terminar si las pruebas fallan y otro frena un mensaje que lleve una "
     "contraseña. Ojo: el propio script dice que es un cinturón, no un muro. Yo dejé de escribir «por favor no hagas "
     "push» en los prompts. " + T(3) + " ¿Tú confías en la instrucción o en el candado? " + TAGS)

# 4 · WORKTREES Y SESIONES: UN CUARTO PROPIO -------------------------------------------------------------------
C["p04_cuarto"] = ("""Pon a tres agentes a programar en la misma carpeta, y se van a pisar.
Uno cambia un archivo que el otro estaba probando.
Esta fábrica lo resuelve con una herramienta vieja de Git: el worktree.
Un worktree es otra copia de trabajo del mismo proyecto. Otra carpeta, con su propia rama. El mismo historial, pero archivos separados.
Aquí, cada cambio recibe el suyo. Es su cuarto propio.
Y en ese cuarto vive una sola sesión de Claude Code. La misma, de principio a fin.
La primera vez, un script la abre y guarda su número.
Cuando hay que seguir, porque un revisor pidió cambios, no abre una nueva. Retoma esa.
Así, lo que el agente aprendió al principio, lo sigue sabiendo cuando corrige. Y nada de un cambio le estorba a otro.
Mientras tanto, la rama principal no se toca.
Solo cuando el cambio pasa las pruebas y la revisión, un script lo fusiona. Y el cuarto se borra.
Lo curioso es de dónde salió la idea.
Así trabajaba ya el dueño de la fábrica, a mano: una rama por tarea, y una sesión por rama.
La fábrica no inventó una forma nueva de programar.
Copió una que ya funcionaba.
""", "En mi fábrica cada cambio tiene su cuarto propio: un worktree de Git (otra copia de trabajo del proyecto, con su "
     "rama) y una sola sesión de Claude Code que vive ahí de principio a fin. La primera vez se abre con su id; cuando un "
     "revisor pide cambios, el script retoma esa misma sesión, así que el agente no empieza de cero. La rama principal no "
     "se toca hasta que un script fusiona. No inventé nada: así trabajaba yo a mano. " + T(4) +
     " ¿Una sesión por tarea o todo en la misma conversación? " + TAGS)

# 5 · COMPACTACIÓN, SKILLS Y MEMORIA: LO QUE QUEDA ESCRITO -----------------------------------------------------
C["p05_olvido"] = ("""Una sesión larga de Claude Code se llena. Y cuando se llena, se compacta: lo que había leído se convierte en un resumen.
El problema es que ahí adentro iban sus instrucciones.
Después de compactar, el agente ya no trabaja con sus reglas. Trabaja con lo que recuerda de ellas.
Esta fábrica está construida alrededor de ese olvido.
Uno. Hay un gancho que se dispara justo después de cada compactación. Le dice al agente: tu contexto se acaba de compactar. Antes de cualquier otra cosa, vuelve a leer tu archivo de instrucciones, completo.
Dos. El orquestador de la fábrica es una skill: un archivo de instrucciones que Claude carga cuando lo llamas. Y tras compactar, Claude Code solo conserva los primeros cinco mil tokens de cada skill.
Así que ese archivo tiene un tope: dieciséis mil bytes. Hoy pesa quince mil novecientos noventa y cinco. Y hay una prueba que falla si se pasa.
Tres. Lo que un trabajo decide, no se queda en la conversación. Al fusionar, un script escribe una página: qué se pidió, qué se construyó, y qué se decidió. El siguiente trabajo empieza leyendo eso.
Esa página no la redacta un agente de memoria. Sale de los archivos del propio trabajo.
La fábrica no confía en lo que el modelo recuerda.
Confía en lo que quedó escrito.
""", "Una sesión larga de Claude Code se compacta, y lo que el agente leyó (sus instrucciones incluidas) queda como "
     "resumen. Mi fábrica está armada alrededor de ese olvido: un hook le ordena releer sus instrucciones después de cada "
     "compactación; el orquestador es una skill de 15,995 bytes con tope de 16,000, porque tras compactar Claude Code "
     "conserva los primeros 5,000 tokens de cada skill; y cada trabajo deja una página en el repositorio que el siguiente "
     "lee. Yo ya no le creo al «sí me acuerdo» de un modelo. " + T(5) + " ¿Memoria del modelo o archivo en el repo? " + TAGS)

# 6 · MODELOS Y ESFUERZO: EL MODELO CARO ----------------------------------------------------------------------
C["p06_modelo"] = ("""El primer día, esta fábrica le dio el trabajo delicado al modelo más caro. Parecía lo obvio.
Escribir una sola especificación tardó cincuenta y seis minutos. Y costó treinta y seis dólares.
Más grande no fue mejor.
En cinco días, la regla de qué modelo hace qué se reescribió seis veces. Está en el historial.
Y quedó así.
La sesión principal, la que coordina y decide, corre con el modelo más capaz. Se llama Fable.
Todo lo demás, construir, revisar, verificar, corre con Opus. Cuesta la mitad por token.
En Claude Code, eso se escribe en dos lugares.
En el archivo de cada agente, hay una línea con su modelo.
Y el script que abre cada sesión, le pasa el modelo y el esfuerzo. El esfuerzo es cuánto razona antes de contestar.
Hay dos reglas más.
Ningún revisor corre con un modelo más débil que el que construyó.
Y el modelo caro entra a construir solo si el dueño lo pide, con una línea en la petición: crítico, sí.
Ningún agente puede tomar esa decisión.
Porque elegir el modelo no es un asunto técnico.
Es decidir cuánto cuesta equivocarse. Y eso lo decide una persona.
""", "El primer día mandé lo delicado al modelo más caro: una sola spec tardó 56 minutos y costó $36 (precio de API). "
     "En cinco días reescribí seis veces la regla de qué modelo hace qué; está en el historial de git. Quedó así: la "
     "sesión que coordina y decide corre con Fable; construir y revisar, con Opus, a la mitad por token; ningún revisor "
     "usa un modelo más débil que el que construyó, y Fable solo construye si yo escribo «Crítico: sí». Más grande no fue "
     "mejor. " + T(6) + " ¿El modelo más caro para todo, o solo para decidir? " + TAGS)

# 7 · EL MINI PRODUCTO: QUINCE RENGLONES, VEINTISIETE MINUTOS --------------------------------------------------
C["p07_reta"] = ("""Quince renglones de texto. Eso fue todo lo que recibió la fábrica.
Pedían un programa que reparta a los jugadores de la cascarita en equipos parejos.
Minuto cero. Corre el comando.
Minuto tres. Recepción acepta la petición. Como no queda ninguna decisión abierta, la manda directo a construir.
Minuto ocho. El constructor termina. Un script corre las pruebas: pasan.
Entran tres revisores. Dos aprueban. El tercero encuentra un hueco en las pruebas, y lo regresa.
Minuto veintiuno. Segunda vuelta, corregida. Ahora los tres aprueban.
Minuto veintisiete. Un script lo fusiona. Y deja escrito qué se hizo, qué se aprendió, y las pruebas nuevas del verificador.
El programa pasó de tres pruebas a veinte.
El trabajo costó once dólares con sesenta y seis centavos, al precio de la API, sin contar a la sesión que coordina. Y fíjate en qué se fueron. Construir: menos de tres. Revisar: más de siete.
Aquí lo caro no es escribir el código. Es comprobar que está bien.
¿Y el programa?
Funciona.
Quince renglones. Veintisiete minutos. Y cada paso dejó su evidencia.
Una fábrica de software no es magia.
Es una carpeta, y un proceso que nadie se puede saltar.
""", "Le dejé a mi fábrica 15 renglones: un programa que reparta a los jugadores de la cascarita en equipos parejos. "
     "27 minutos después estaba fusionado: recepción lo aceptó al minuto 3, la primera revisión encontró un hueco en las "
     "pruebas y lo regresó, y la segunda lo aprobó. Pasó de 3 pruebas a 20 y el trabajo costó $11.66 al precio de la API (sin la sesión que coordina): construir "
     "$2.86, revisar $7.52. Lo caro ya no es escribir código, es comprobarlo. Y eso que el programa es de juguete. " + T(7) +
     " ¿Pagarías más por revisar que por construir? " + TAGS)

# Cómo suenan los nombres (para `guion_voz.txt`). El orden importa: primero los más largos.
SUENA = [
    # «Claude Code» y «hooks» van tal cual: la narradora los dice bien. Escritos como suenan («Clod Cóud», «juks») el crítico
    # oyó «Claude Cloud» y «jux» en la toma de p03 (28-nov-2026); con el nombre literal, dos pruebas salieron limpias.
    ("worktree", "uórk-tri"), ("scripts", "escrípts"), ("script", "escrípt"),
    ("skill", "eskíl"), ("bytes", "báits"), ("tokens", "tóquens"), ("Fable", "Féibol"), ("Opus", "Ópus"),
    ("Git", "Guit"), ("prompt", "prompt"), ("API", "a pe i"),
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
