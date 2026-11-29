#!/usr/bin/env python3
"""Suelta la caché de archivos de Linux SIN ser root: le dice al kernel, archivo por archivo, que ya no los necesita en memoria.

    suelta_cache.py [carpetas...]        (sin argumentos: las carpetas calientes del estudio)

Por qué: Linux llena la RAM libre con caché de lo que lee y escribe. En WSL esa caché cuenta como memoria que la máquina
virtual le quita a Windows; con 12 GB permitidos, Windows se queda sin RAM, agranda su archivo de paginación en C: y, si C:
está lleno, mata la máquina virtual (29-nov-2026, dos veces). `echo 3 > /proc/sys/vm/drop_caches` pediría root; esto no.
"""
import os
import sys

CARPETAS = sys.argv[1:] or [os.path.expanduser(p) for p in (
    "~/tiktok", "~/.cache", "~/.local/share/uv", "~/.claude/projects", "/tmp")]
MIN = 64 * 1024

os.sync()                                       # lo que aún no se escribe a disco no se puede soltar
n = total = 0
for raiz in CARPETAS:
    for carpeta, _dirs, archivos in os.walk(raiz, followlinks=False):
        for nombre in archivos:
            ruta = os.path.join(carpeta, nombre)
            try:
                st = os.lstat(ruta)
                if not os.path.isfile(ruta) or os.path.islink(ruta) or st.st_size < MIN:
                    continue
                fd = os.open(ruta, os.O_RDONLY)
                try:
                    os.posix_fadvise(fd, 0, 0, os.POSIX_FADV_DONTNEED)
                finally:
                    os.close(fd)
                n += 1
                total += st.st_size
            except OSError:
                pass
print(f"caché soltada de {n} archivos ({total / 1e9:.1f} GB en disco)")
