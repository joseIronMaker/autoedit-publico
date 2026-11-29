"""Una clase del «Curso de agentes»: la lista de planos de `edl.Pieza`, con la cabecera del curso y un par de ayudas.

    from clase import Clase
    P = Clase(AQUI, "a01", 1, "Qué es un agente")
"""
from edl import Pieza

TOTAL = 20


class Clase(Pieza):
    def __init__(self, aqui, ident, n, titulo):
        super().__init__(aqui, ident, f"{n} / {TOTAL}", titulo, serie="CURSO DE AGENTES")

    @staticmethod
    def aparece(cap, texto, n=0):
        """Tiempo (de la captura) del primer cuadro en el que `texto` ya está en pantalla (la n-ésima vez que aparece).
        Con eso el `tmap` hace que un renglón de la corrida real salga justo cuando la voz lo nombra."""
        for (t, _f), pantalla in zip(cap.cuadros, cap.textos):
            if sum(linea.count(texto) for linea in pantalla) > n:
                return t
        raise SystemExit(f"{cap.src}: {texto!r} nunca aparece")
