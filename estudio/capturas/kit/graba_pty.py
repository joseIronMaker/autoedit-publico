"""Graba una sesión REAL de terminal en un pty y la deja como asciicast v2 (bytes + tiempos).

Por qué así: la regla del canal es que una herramienta real se muestra con material real. Aquí la terminal es un
bash de verdad dentro de un pty, los comandos se teclean en él y lo que queda grabado es lo que el programa
escribió, byte por byte, con su tiempo. Después `cast_video.mjs` reproduce esos bytes en xterm.js (el emulador
de terminal de VS Code) y los fotografía: no hay texto dibujado a mano en ningún paso.

No se graba la pantalla de Windows (`scratchpad/graba_terminal.py`) porque eso pide un monitor libre y arrastra
lo que haya detrás de la ventana. El pty no ve nada más que su propia sesión.

    from graba_pty import Sesion
    with Sesion("salida.cast", cwd="/ruta/al/repo", cols=62, filas=30, rotulo="reta") as s:
        s.teclea("ls factory/queue")          # teclea, da Enter y espera a que vuelva el indicador
        s.pausa(1.0)
        s.teclea("factory/bin/run", espera=3600)
"""
import fcntl
import json
import os
import pty
import random
import select
import signal
import struct
import termios
import time

MARCA = "\x1b]133;A\x07"            # secuencia invisible al principio del indicador: así se sabe que el shell ya volvió


class Sesion:
    def __init__(self, salida, cwd, cols=62, filas=30, rotulo="~", env=None, semilla=7, color="38;5;109"):
        self.salida, self.cwd, self.cols, self.filas = salida, cwd, cols, filas
        self.rotulo, self.color = rotulo, color
        self.env_extra = env or {}
        self.rnd = random.Random(semilla)
        self.buf = ""

    # ------------------------------------------------------------------ vida
    def __enter__(self):
        # Una terminal limpia, como la que abre una persona: nada de la sesión de Claude que lanza la grabación se hereda
        # (identidad, canal de mensajes, puente de control remoto). Las credenciales viven en ~/.claude, no en el entorno.
        env = {k: v for k, v in os.environ.items() if not k.startswith("CLAUDE")}
        env.update(TERM="xterm-256color", COLUMNS=str(self.cols), LINES=str(self.filas), LANG="C.UTF-8", LC_ALL="C.UTF-8",
                   PS1=f"\\[{MARCA}\\]\\[\\e[{self.color}m\\]{self.rotulo}\\[\\e[0m\\] \\[\\e[38;5;245m\\]$\\[\\e[0m\\] ",
                   PROMPT_COMMAND="", HISTFILE="/dev/null", PAGER="cat", GIT_PAGER="cat", LESS="-R")
        env.update(self.env_extra)
        self.pid, self.fd = pty.fork()
        if self.pid == 0:
            os.chdir(self.cwd)
            os.execvpe("bash", ["bash", "--noprofile", "--norc", "-i"], env)
        fcntl.ioctl(self.fd, termios.TIOCSWINSZ, struct.pack("HHHH", self.filas, self.cols, 0, 0))
        self.t0 = time.time()
        self.f = open(self.salida, "w", encoding="utf-8")
        self.f.write(json.dumps({"version": 2, "width": self.cols, "height": self.filas, "timestamp": int(self.t0),
                                 "env": {"TERM": "xterm-256color", "SHELL": "/bin/bash"}}) + "\n")
        self._espera_indicador(15)
        return self

    def __exit__(self, *exc):
        self.pausa(0.4)
        self.marca("cierre")                                     # lo que sigue (el `exit`) no es parte de la captura
        try:
            os.write(self.fd, b"exit\r")
            self._lee(0.5)
        except OSError:
            pass
        try:
            os.kill(self.pid, signal.SIGHUP)
        except OSError:
            pass
        try:
            os.waitpid(self.pid, 0)
        except OSError:
            pass
        self.f.close()

    # ---------------------------------------------------------------- lectura
    def _lee(self, espera):
        """Lee lo que haya durante `espera` segundos y lo anota con su tiempo. Devuelve el texto leído."""
        fin, todo = time.time() + espera, ""
        while True:
            queda = fin - time.time()
            if queda <= 0:
                break
            r, _, _ = select.select([self.fd], [], [], min(queda, 0.05))
            if not r:
                continue
            try:
                datos = os.read(self.fd, 65536)
            except OSError:
                break
            if not datos:
                break
            txt = datos.decode("utf-8", errors="replace")
            self.f.write(json.dumps([round(time.time() - self.t0, 4), "o", txt], ensure_ascii=False) + "\n")
            self.f.flush()
            todo += txt
        self.buf = (self.buf + todo)[-4000:]
        return todo

    def _espera_indicador(self, tope):
        fin = time.time() + tope
        visto = ""
        while time.time() < fin:
            visto += self._lee(0.1)
            if MARCA in visto:
                self._lee(0.15)
                return True
        return False

    # ----------------------------------------------------------------- acciones
    def pausa(self, s):
        self._lee(s)

    def marca(self, nombre):
        """Un punto con nombre en la grabación (evento "m" del formato): sirve para cortar o sincronizar después."""
        self.f.write(json.dumps([round(time.time() - self.t0, 4), "m", nombre], ensure_ascii=False) + "\n")
        self.f.flush()

    def teclea(self, orden, espera=120, antes=0.5, despues=0.9, ritmo=(0.035, 0.09), enter=True):
        """Teclea `orden` letra por letra en el shell real, da Enter y espera a que regrese el indicador."""
        self.pausa(antes)
        self.marca("teclea:" + orden[:60])
        for ch in orden:
            os.write(self.fd, ch.encode("utf-8"))
            self._lee(self.rnd.uniform(*ritmo) * (2.2 if ch == " " else 1.0))
        if not enter:
            return True
        self.pausa(0.35)
        self.buf = ""
        os.write(self.fd, b"\r")
        self.marca("enter")
        ok = self._espera_indicador(espera)
        self.marca("fin" if ok else "tope")
        self.pausa(despues)
        return ok

    def tecla(self, datos, espera=0.3):
        os.write(self.fd, datos.encode("utf-8"))
        self._lee(espera)

    def espera_texto(self, texto, tope=600):
        """Sigue leyendo hasta que aparezca `texto` en lo que el programa escribe (para programas que no terminan)."""
        fin = time.time() + tope
        while time.time() < fin:
            self._lee(0.2)
            if texto in self.buf:
                return True
        return False
