"""Los datos REALES de la pieza, calculados con mpmath (no dibujados a ojo). Se corre una vez:

    .venv/bin/python estudio/blender/piezas/r01_riemann/datos.py

Deja `datos.npz` junto a este archivo, que es lo que lee `escena.py` dentro de Blender:
  ceros    parte imaginaria de los primeros K ceros no triviales de zeta (todos con parte real 1/2)
  x, base, ondas   la fórmula explícita de Riemann para pi(x): pi(x) = base(x) + suma de ondas[k](x),
                   una onda por cada cero. Sumar más ceros acerca la curva a la escalera de los primos.
  sig, tt, alto    el terreno: ln|zeta(sigma + i t)|. Los ceros son los pozos.
"""
import math
from multiprocessing import Pool
from pathlib import Path

import mpmath as mp
import numpy as np

mp.mp.dps = 15
K = 100                       # ondas (ceros) que entran en la escalera
K_TERRENO = 150               # ceros que alcanza a cubrir el terreno
X0, X1, NX = 1.5, 33.0, 900   # tramo de la recta numérica que se ve
MU = {1: 1, 2: -1, 3: -1, 5: -1, 6: 1, 7: -1}   # Möbius; con x < 64 solo hacen falta n <= 5


def cero(k):
    return float(mp.zetazero(k).imag)


def _cola(y):
    """Integral de y a infinito de dt / (t (t^2 - 1) ln t): el aporte de los ceros triviales."""
    return mp.quad(lambda t: 1 / (t * (t * t - 1) * mp.log(t)), [y, mp.inf])


def punto(args):
    """Fórmula de Riemann en un x: pi(x) = suma_n mu(n)/n J(x^(1/n)), con J = li - suma_rho li(x^rho) - ln 2 + cola."""
    x, ceros = args
    base, ondas = mp.mpf(0), [mp.mpf(0)] * len(ceros)
    n = 1
    while x ** (1 / n) >= 2 or n == 1:
        if n in MU:
            y = mp.mpf(x) ** (mp.mpf(1) / n)
            ly = mp.log(y)
            base += mp.mpf(MU[n]) / n * (mp.li(y) - mp.log(2) + _cola(y))
            for k, g in enumerate(ceros):
                ondas[k] += mp.mpf(MU[n]) / n * (-2 * mp.re(mp.ei(mp.mpc(0.5, g) * ly)))
        n += 1
    return float(base), [float(o) for o in ondas]


def fila(args):
    t, sig = args
    return [float(mp.log(abs(mp.zeta(mp.mpc(s, t))) + mp.mpf("1e-30"))) for s in sig]


if __name__ == "__main__":
    aqui = Path(__file__).parent
    with Pool() as pool:
        ceros = np.array(pool.map(cero, range(1, K_TERRENO + 1)))
        print(f"ceros: {ceros[0]:.6f} … {ceros[-1]:.3f}")
        x = np.linspace(X0, X1, NX)
        r = pool.map(punto, [(float(v), [float(c) for c in ceros[:K]]) for v in x], chunksize=8)
        base = np.array([a for a, _ in r])
        ondas = np.array([b for _, b in r]).T                      # [K, NX]
        # comprobación contra la cuenta real de primos (lejos de los saltos)
        primos = [p for p in range(2, 64) if all(p % d for d in range(2, int(p ** .5) + 1))]
        real = np.array([sum(p <= v for p in primos) for v in x])
        lejos = np.array([min(abs(v - p) for p in primos) > .35 for v in x])
        err = np.abs(base + ondas.sum(axis=0) - real)[lejos]
        print(f"fórmula con {K} ceros vs. cuenta real: error medio {err.mean():.3f}, máximo {err.max():.3f}")
        # terreno: malla fina entre 0 y 1 (donde están los pozos) y abierta hacia los lados
        sig = np.concatenate([np.arange(-3, 0, .2), np.arange(0, 1, .05), np.arange(1, 4.001, .2)])
        tt = np.arange(6, ceros[-1] + 4, .07)
        alto = np.array(pool.map(fila, [(float(t), [float(s) for s in sig]) for t in tt], chunksize=32), dtype=np.float32)
        print(f"terreno: {alto.shape}, ln|zeta| de {alto.min():.1f} a {alto.max():.1f}")
    np.savez_compressed(aqui / "datos.npz", ceros=ceros, x=x, base=base, ondas=ondas.astype(np.float32),
                        real=real, sig=sig, tt=tt, alto=alto, primos=np.array(primos))
    print("datos.npz listo")
