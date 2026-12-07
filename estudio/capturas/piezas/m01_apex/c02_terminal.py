"""Capturas de terminal del video m01 (solo leen archivos del repositorio APEX): la ley de control actual con sus
ganancias, y de dónde salen las cifras del entrenamiento por refuerzo."""
import pathlib, sys
AQUI = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1] / "kit"))
from graba_pty import Sesion

SIM = "/home/josec/APEX/simulation"
with Sesion(str(AQUI / "cast/01_formula.cast"), cwd=SIM + "/apex_sim_ws/src", cols=54, filas=20, rotulo="APEX") as s:
    s.teclea("sed -n 203,206p navigation_control/src/Master.cpp", despues=1.6)
    s.teclea("grep -o \"'kp_[a-z]*': [0-9.]*\" apex_gazebo/launch/drive.launch.py", despues=1.8)

with Sesion(str(AQUI / "cast/02_rl.cast"), cwd=SIM, cols=54, filas=20, rotulo="APEX") as s:
    s.teclea("grep -E 'RLsimHours|RLppoMin' paper/results_macros.tex", despues=1.6)
    s.teclea("grep RLspeedup paper/results_macros.tex", despues=1.6)
    s.teclea("grep -n \"'--envs'\" neural/rl/train_rl.py | tr -s ' '", despues=1.8)

with Sesion(str(AQUI / "cast/03_franja.cast"), cwd=SIM + "/neural", cols=54, filas=20, rotulo="APEX") as s:
    s.teclea("python3 -c 'from apex_nn.camera import be_footprint as f; print([round(v, 2) for v in f()])'", despues=1.2)
    s.teclea("python3 -c 'from apex_nn.geometry import S_TRAJ; print(S_TRAJ)'", despues=1.8)
