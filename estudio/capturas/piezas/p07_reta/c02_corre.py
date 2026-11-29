"""Captura real: la corrida de la fábrica sobre la petición 001 de `reta`. Se corre UNA vez (gasta cuota de Claude).

Tres registros a la vez, todos con su hora real:
  cast/03_corre.cast      la terminal donde se lanza `factory/bin/run`
  tablero/<epoch>.png     el tablero real (http://127.0.0.1:8011/dashboard.html) fotografiado cada 8 s
  snap/<epoch>/           copia de factory/jobs (texto) + `git worktree list` + `git log --graph`, cada 20 s
"""
import pathlib, shutil, subprocess, sys, threading, time
AQUI = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from graba_pty import Sesion

RETA = pathlib.Path("/home/josec/tiktok/reta")
ALTO = AQUI / "tablero" / "ALTO"
(AQUI / "tablero").mkdir(exist_ok=True)
(AQUI / "snap").mkdir(exist_ok=True)
ALTO.unlink(missing_ok=True)

fotos = subprocess.Popen(["node", str(AQUI.parents[1] / "kit/web/captura_web.mjs"), "serie", "http://127.0.0.1:8011/dashboard.html",
                          str(AQUI / "tablero"), "--cada", "8", "--ancho", "540", "--alto", "960", "--escala", "2", "--completa",
                          "--alto-tope", str(ALTO)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
vivo = True


def git(*a):
    return subprocess.run(["git", *a], cwd=RETA, capture_output=True, text=True).stdout


def copia():
    while vivo:
        d = AQUI / "snap" / str(int(time.time()))
        try:
            d.mkdir()
            for f in (RETA / "factory/jobs").rglob("*"):
                if f.is_file() and f.suffix in (".md", ".json", ".jsonl", ".log", ".txt") and f.stat().st_size < 2_000_000:
                    dest = d / "jobs" / f.relative_to(RETA / "factory/jobs")
                    dest.parent.mkdir(parents=True, exist_ok=True)
                    shutil.copy2(f, dest)
            (d / "worktrees.txt").write_text(git("worktree", "list"))
            (d / "ramas.txt").write_text(git("branch", "-a", "-vv"))
            (d / "log.txt").write_text(git("log", "--graph", "--oneline", "--all", "-30"))
        except Exception as e:                                   # una copia fallida no detiene la corrida
            (AQUI / "snap" / "errores.log").open("a").write(f"{time.time()} {e}\n")
        time.sleep(20)


threading.Thread(target=copia, daemon=True).start()
try:
    with Sesion(str(AQUI / "cast/03_corre.cast"), cwd=str(RETA), cols=64, filas=30, rotulo="reta") as s:
        s.teclea("ls factory/queue")
        s.teclea("cat factory/queue/001-equipos-parejos.md", despues=2.0)
        ok = s.teclea("factory/bin/run", espera=4 * 3600, despues=2.0)
        s.marca("corrida_ok" if ok else "corrida_tope")
        s.teclea("factory/bin/job summary", despues=2.0)
        s.teclea("git log --oneline --graph -12", despues=2.0)
finally:
    vivo = False
    time.sleep(10)
    ALTO.touch()
    try:
        fotos.wait(60)
    except subprocess.TimeoutExpired:
        fotos.kill()
print("FIN DE LA CAPTURA DE LA CORRIDA")
