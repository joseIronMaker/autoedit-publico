"""¿Para quién está escrito este guion? Mide si le habla al que ve o habla de nosotros.

Regla de José (14-dic-2026): los guiones se orientan con «Cómo ganar amigos e influir sobre las personas» de Dale
Carnegie: "queremos ganar amigos en redes que nos sigan y ayudarlos con lo que hacemos". El criterio completo, regla
por regla, está en `.claude/skills/estudio-pieza/ganar-amigos.md`. Esto solo cuenta palabras: un guion puede pasar y
seguir sin ayudar a nadie, así que primero se lee con las preguntas de ese documento y después se mide.

    python3 estudio/kit_guion.py                    tabla de los guiones de las series vivas (no bloquea)
    python3 estudio/kit_guion.py <guion.txt> ...    esos guiones; sale con 1 si alguno falla

Bloquea (`fallas`): criticar o mirar por encima al que ve o a terceros; que la primera persona que aparezca sea la
nuestra; más «yo» que «tú»; un cierre que no le deja nada al espectador. Avisa (`avisos`): ninguna pregunta, palabras
tajantes, arranque sin el espectador.
"""
import re
import sys
from pathlib import Path

ESTUDIO = Path(__file__).resolve().parent
VIVAS = ["serie/k[0-9][0-9]_*/guion.txt", "capturas/piezas/*/guion.txt"]

# --- quién habla y de quién -----------------------------------------------------------------------------------------
_NO_VERBO_EI = {"qué", "porqué", "café", "bebé", "té", "olé", "josé", "aquí", "ahí", "allí", "así", "sí", "mí", "ti",
                "casi", "ni", "mi", "si", "y", "o", "e", "puré", "comité", "chalé", "bufé", "esquí", "colibrí",
                "maní", "rubí", "frenesí", "ajonjolí", "aún", "sinfín"}
_YO_VERBOS = ("hice|puse|tuve|quise|dije|traje|supe|pude|fui|estuve|tengo|llevo|soy|estoy|voy|doy|creo|pienso|quiero|"
              "hago|digo|veo|sigo|pido|pongo|dejo|sé|somos|he|hemos")
_INCLUSIVO = {"vamos", "veamos", "digamos", "supongamos", "pensemos", "imaginemos", "hagamos", "volvamos",
              "empecemos", "sigamos", "probemos", "midamos", "examinemos", "miremos", "contemos", "sumemos"}
_NO_VERBO_MOS = {"ramos", "tramos", "gramos", "kilogramos", "extremos", "supremos", "mínimos", "máximos", "óptimos",
                 "últimos", "próximos", "íntimos", "legítimos", "ánimos", "racimos", "primos", "timos", "remos"}
_NO_VERBO_STE = {"triste", "chiste", "existe", "insiste", "consiste", "resiste", "asiste", "persiste", "contraste",
                 "desgaste", "despiste", "embiste", "desiste", "subsiste", "este", "oeste", "peste", "celeste"}
_TU_VERBOS = ("tienes|quieres|puedes|sabes|ves|haces|usas|vas|eres|estás|necesitas|piensas|crees|dices|das|pides|"
              "escribes|corres|abres|mides|sientes|llevas|pagas|manejas|miras|pones|dejas|sigues|has|habrías|harías|"
              "darías|dejarías|usarías|podrías|querrías|tendrías|sabrías|avanzas|acercas|entiendes|aprendes|buscas|"
              "encuentras|recibes|preguntas|cambias|mueves|giras|sumas|cuentas|juntas|partes|llegas|empiezas|"
              "terminas|eliges|decides|conoces|recuerdas|notas|oyes|lees|compras|vendes|trabajas|programas|entrenas")
_TU_ORDEN = ("mira|imagina|fíjate|piensa|piénsal\\w+|pregúntate|pídele|dile|ponle|dale|hazlo|pruébal\\w+|inténtalo|"
             "empieza|observa|compara|recuerda|cuéntal\\w+|mídel\\w+|ábrel\\w+|úsal\\w+")

PAL = re.compile(r"[\wáéíóúüñÁÉÍÓÚÜÑ]+")


def _marcas(texto):
    """[(posición, 'yo'|'tu', palabra)] en orden. Es un conteo de superficie, no un análisis gramatical."""
    m = []
    for w in PAL.finditer(texto):
        p, i = w.group(0).lower(), w.start()
        if re.fullmatch(r"yo|mi|mis|mí|me|conmigo|mí[oa]s?|nuestr[oa]s?|nosotr[oa]s", p) or re.fullmatch(_YO_VERBOS, p):
            m.append((i, "yo", p))
        elif len(p) > 3 and p[-1] in "éí" and p not in _NO_VERBO_EI:          # construí, medí, solté, probé
            m.append((i, "yo", p))
        elif re.search(r"(amos|emos|imos)$", p) and len(p) > 5 and p not in _INCLUSIVO | _NO_VERBO_MOS \
                and not p.endswith("ésimos"):
            m.append((i, "yo", p))
        elif re.fullmatch(r"tú|tu|tus|te|ti|contigo|tuy[oa]s?|usted(es)?", p) or re.fullmatch(_TU_VERBOS, p) \
                or re.fullmatch(_TU_ORDEN, p):
            m.append((i, "tu", p))
        elif re.search(r"(aste|iste)$", p) and len(p) > 4 and p not in _NO_VERBO_STE:   # viste, pensaste
            m.append((i, "tu", p))
    for x in re.finditer(r"\b(le|les|te|se lo|se la)\s+di\b", texto, flags=re.IGNORECASE):   # «le di una tienda»
        m.append((x.start(), "yo", "di"))
    return sorted(m)


# --- lo que Carnegie pide no hacer: criticar, condenar, quejarse, decirle a alguien que está equivocado ---------------
CRITICA = [
    r"\bcasi nadie\b", r"\bnadie (te|nos) (lo |la )?(dijo|dice|explic\w+|enseñ\w+|contó|cuenta)\b",
    r"\bnadie (lo |la )?explica\b", r"\bnadie le cree\b",
    r"\bnunca te (lo )?(dijeron|enseñaron|explicaron|contaron)\b", r"\bte (mintieron|engañaron|vendieron|estafaron)\b",
    r"\b(estás|están|estabas) (mal|equivocad\w+)\b", r"\b(lo|la) (haces|usas|estás haciendo|estás usando) mal\b",
    r"\bno tienes (ni )?idea\b", r"\bla mayoría (no sabe|no entiende|se equivoca|lo hace mal)\b",
    r"\btod(os|o el mundo) (se equivoca\w*|lo hace\w* mal)\b", r"\bel error que (cometes|todos cometen)\b",
    r"\bdeja de\b", r"\bno seas\b", r"\btu tía\b", r"\btu abuel[oa]\b", r"\bhasta tu (mamá|abuela|tía)\b",
    r"\bcualquiera sabe\b", r"\bes obvio\b", r"\bobviamente\b", r"\b(puro|es) humo\b", r"\bbasura\b",
    r"\bmediocre\w*\b", r"\bfloj[oa]s?\b", r"\bignorante\w*\b", r"\btont[oa]s?\b", r"\bridícul[oa]s?\b",
    r"\bte (lo )?explicaron mal\b", r"\b(tu|tus) (profe|profesor|maestr[oa])\w* (no|nunca)\b",
    r"\blos que (dicen|creen|piensan) que\b.{0,60}\b(no saben|se equivocan|están mal)\b",
]
TAJANTE = [r"\bsin duda\b", r"\bindudablemente\b", r"\bpor supuesto\b", r"\bjamás\b", r"\btodo el mundo sabe\b",
           r"\bestá clarísimo\b", r"\bla verdad es que\b", r"\ble voy a demostrar\b", r"\bte voy a demostrar\b"]


_DICE = re.compile(r"\b(escrib\w+|dice|dijo|pregunt\w+|contest\w+|respond\w+|whatsapp|mensaje|razona|decide)\b"
                   r"[^:\n.?!]*:[^\n]*", flags=re.IGNORECASE)


def _sin_citas(texto):
    """Tapa con espacios lo que habla otro: «…», "…" y lo que sigue a «le escribe:», «contesta:», «este WhatsApp:»
    hasta el fin del renglón. Las posiciones se conservan."""
    def tapa(m):
        i = m.group(0).find(":") + 1 if m.re is _DICE else 0
        return m.group(0)[:i] + " " * (len(m.group(0)) - i)
    texto = _DICE.sub(tapa, texto)
    return re.sub(r"«[^»\n]*»|\"[^\"\n]*\"", tapa, texto)


def _oraciones(texto):
    return [o.strip() for o in re.split(r"(?<=[.!?…])\s+|\n+", texto) if o.strip()]


def revisa_amigo(guion, arranque=30, cierre=40):
    """(fallas, avisos, medidas). `arranque` y `cierre` son palabras: ~10 s y ~15 s de voz."""
    fallas, avisos = [], []
    pals = list(PAL.finditer(guion))
    marcas = _marcas(_sin_citas(guion))
    yo = [m for m in marcas if m[1] == "yo"]
    tu = [m for m in marcas if m[1] == "tu"]
    preguntas = guion.count("¿")

    vistos = []
    for patron in CRITICA:
        for m in re.finditer(patron, guion, flags=re.IGNORECASE):
            if any(m.start() < f and i < m.end() for i, f in vistos):
                continue
            vistos.append((m.start(), m.end()))
            trozo = " ".join(guion[max(0, m.start() - 30):m.end() + 20].split())
            fallas.append(f"critica o mira por encima: «{trozo}»")

    fin_arr = pals[min(arranque, len(pals)) - 1].end() if pals else 0
    arr = [m for m in marcas if m[0] < fin_arr]
    preg_arr = _sin_citas(guion).find("¿")            # la pregunta de un cliente citado no es una pregunta al que ve
    preg_arr = preg_arr if 0 <= preg_arr < fin_arr else None
    yo_arr = next((m for m in arr if m[1] == "yo"), None)
    tu_arr = next((m for m in arr if m[1] == "tu"), None)
    primero_el = min([x for x in (tu_arr[0] if tu_arr else None, preg_arr) if x is not None], default=None)
    if yo_arr and (primero_el is None or yo_arr[0] < primero_el):
        fallas.append(f"lo primero que se oye es un «yo» («{yo_arr[2]}»), nuestro o de un tercero, y no el que ve")
    elif primero_el is None:
        avisos.append("el arranque (10 s) no nombra al que ve ni le pregunta nada")

    if not tu:
        fallas.append("ni un «tú» en todo el guion")
    elif len(yo) > len(tu):
        fallas.append(f"más «yo» que «tú» ({len(yo)} contra {len(tu)})")

    ini_cie = pals[max(0, len(pals) - cierre)].start() if pals else 0
    if not any(m[0] >= ini_cie for m in tu) and "¿" not in guion[ini_cie:]:
        fallas.append("el cierre (15 s) no le deja nada al que ve: ni un «tú», ni una pregunta")

    if not preguntas:
        avisos.append("ninguna pregunta: todo es afirmación")
    for patron in TAJANTE:
        for m in re.finditer(patron, guion, flags=re.IGNORECASE):
            avisos.append(f"tajante: «{m.group(0)}»")

    medidas = {"palabras": len(pals), "yo": len(yo), "tu": len(tu), "preguntas": preguntas,
               "yo_palabras": [m[2] for m in yo], "tu_palabras": [m[2] for m in tu]}
    return fallas, avisos, medidas


# Cada video se entiende solo (regla del 29-nov-2026). Unión de las listas de las series de cálculo y de agentes.
DEPENDE = [r"\bcomo (ya )?(vimos|dijimos|aprendimos)\b", r"\bya (lo )?(vimos|sabes)\b", r"\b(te )?acuerdas\b",
           r"\brecuerdas\b", r"\bprimer día\b", r"\b(video|cap[ií]tulo|clase) (anterior|pasad[oa]|siguiente|que viene)\b",
           r"\bpróxim[oa] (video|clase|cap[ií]tulo)\b", r"\ben (la clase|el cap[ií]tulo|la parte) \w+\b",
           r"\bla vez pasada\b", r"\blo que vimos\b"]


def revisa_solo(guion):
    return [f"depende de otro video: «{' '.join(guion[max(0, m.start() - 25):m.end() + 25].split())}»"
            for patron in DEPENDE for m in re.finditer(patron, guion, flags=re.IGNORECASE)]


def revisa(guion, copy=""):
    """La compuerta de un guion nuevo: se entiende solo, le habla al que ve, y su copy no empieza por nosotros."""
    fallas, avisos, medidas = revisa_amigo(guion)
    return revisa_solo(guion) + fallas + (revisa_copy(copy) if copy else []), avisos, medidas


def revisa_copy(copy):
    """El copy solo se revisa en lo que no admite matiz: no critica y no empieza por nosotros."""
    fallas = []
    for patron in CRITICA:
        for m in re.finditer(patron, copy, flags=re.IGNORECASE):
            fallas.append(f"copy critica: «{copy[max(0, m.start() - 30):m.end() + 20].strip()}»")
    primera = _oraciones(copy)[0] if copy.strip() else ""
    ms = _marcas(primera)
    if ms and ms[0][1] == "yo":
        fallas.append(f"copy empieza por nosotros («{ms[0][2]}»)")
    return fallas


def fila(nombre, guion):
    fallas, avisos, m = revisa_amigo(guion)
    estado = "pasa " if not fallas else "FALLA"
    return f"{nombre:<26} {estado} tú {m['tu']:>2} · yo {m['yo']:>2} · ¿? {m['preguntas']:>2}  " + \
        (" | ".join(fallas) if fallas else ("aviso: " + " | ".join(avisos) if avisos else "")), bool(fallas)


if __name__ == "__main__":
    rutas = [Path(a) for a in sys.argv[1:]]
    bloquea = bool(rutas)
    if not rutas:
        rutas = sorted(p for patron in VIVAS for p in ESTUDIO.glob(patron))
    malos = 0
    for r in rutas:
        linea, falla = fila(r.parent.name if r.name.startswith("guion") else r.name, r.read_text(encoding="utf-8"))
        malos += falla
        print(linea)
    print(f"\n{len(rutas) - malos} de {len(rutas)} pasan.")
    sys.exit(1 if bloquea and malos else 0)
