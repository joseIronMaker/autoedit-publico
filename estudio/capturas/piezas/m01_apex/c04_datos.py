"""Sobre las grabaciones de Gazebo dibuja lo que la red estimó EN VIVO (no se recalcula nada):
  chase_ar.mp4  la cámara de seguimiento con los 10 puntos de /neural_pilot/trajectory proyectados al piso
  camara_franja.mp4  la cámara del robot con el trapecio de la vista de pájaro (la calibración del robot real)
  vista.mp4  vista superior métrica: la entrada de la red (128×128) en su huella real sobre el piso, los 10 puntos de
             la CNN (naranja) y el centro verdadero del carril (círculos blancos, de la pose de Gazebo)
    ~/.venvs/apex-nn/bin/python c04_datos.py raw/ppo_ccw_v0.25 [--vista] [--ar]"""
import bisect, csv, json, math, subprocess, sys
from pathlib import Path

import cv2
import numpy as np

sys.path.insert(0, "/home/josec/APEX/simulation/neural")
from apex_nn import camera as C, geometry as G  # noqa: E402

FF = "/home/josec/tiktok/autoedit-publico/.venv/bin/ffmpeg"
NARANJA = (40, 140, 255)                                         # BGR
CAM_X, CAM_Z, PITCH, HFOV, CW, CH = -0.95, 0.62 + 0.0325, 0.50, 1.0, 900, 1080   # cámara de seguimiento (apex.gazebo.xacro)


def lee_video(ruta):
    m = json.load(open(str(ruta) + ".json"))
    cap = cv2.VideoCapture(str(ruta))
    k = 0
    while True:
        ok, f = cap.read()
        if not ok:
            return
        yield m["t0"] + k / m["fps"], f
        k += 1


def escribe(ruta, w, h, fps):
    return subprocess.Popen([FF, "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{w}x{h}", "-r", str(fps), "-i", "-",
                             "-c:v", "libx264", "-preset", "medium", "-crf", "16", "-pix_fmt", "yuv420p", str(ruta)], stdin=subprocess.PIPE)


class Datos:
    def __init__(self, d):
        self.d = Path(d)
        P = np.loadtxt(self.d / "pose.csv", delimiter=",", skiprows=1)
        self.pt, self.pose = P[:, 0], P[:, 1:]
        self.tr = [json.loads(l) for l in open(self.d / "trayectoria.jsonl")]
        self.tt = [x["t"] for x in self.tr]
        cfg = self.d.name.split("_")
        self.lane = G.Lane(G.load_track(), cfg[1], "right")
        self.idx = None

    def pose_en(self, t):
        i = min(max(np.searchsorted(self.pt, t), 0), len(self.pt) - 1)
        return self.pose[i]

    def traj_en(self, t):
        """Última trayectoria publicada por la CNN hasta t: (puntos en el marco de su imagen, tiempo de la imagen)."""
        i = bisect.bisect_right(self.tt, t + 1e-4) - 1
        return (np.array(self.tr[i]["p"]), self.tr[i]["t"]) if i >= 0 else (None, None)

    def gt(self, t):
        x, y, yaw = self.pose_en(t)
        self.idx = self.lane.nearest(x, y, yaw, hint=self.idx)
        return np.array(self.lane.trajectory(self.idx, x, y, yaw))


def mueve(p, de, a):
    """Puntos del marco del vehículo en la pose `de` al marco del vehículo en la pose `a` (x, y, yaw del mundo)."""
    c, s = math.cos(de[2]), math.sin(de[2])
    w = np.stack([de[0] + c * p[:, 0] - s * p[:, 1], de[1] + s * p[:, 0] + c * p[:, 1]], -1)
    c, s = math.cos(a[2]), math.sin(a[2])
    dx, dy = w[:, 0] - a[0], w[:, 1] - a[1]
    return np.stack([c * dx + s * dy, -s * dx + c * dy], -1)


def proyecta(p):
    """Punto del piso (marco base_footprint) → píxel de la cámara de seguimiento."""
    f = (CW / 2) / math.tan(HFOV / 2)
    x, y, z = p[:, 0] - CAM_X, p[:, 1], -CAM_Z
    c, s = math.cos(PITCH), math.sin(PITCH)
    xc, zc = c * x - s * z, s * x + c * z                            # al marco de la cámara (inclinada PITCH hacia abajo)
    return np.stack([CW / 2 - f * y / xc, CH / 2 - f * zc / xc], -1)


def punto(img, u, v, r, color, borde=(255, 255, 255)):
    cv2.circle(img, (int(round(u * 4)), int(round(v * 4))), r * 4 + 8, borde, -1, cv2.LINE_AA, shift=2)
    cv2.circle(img, (int(round(u * 4)), int(round(v * 4))), r * 4, color, -1, cv2.LINE_AA, shift=2)


def ar(D):
    out = escribe(D.d / "chase_ar.mp4", CW, CH, 25)
    for t, f in lee_video(D.d / "chase.mp4"):
        p, ti = D.traj_en(t)
        if p is not None:
            pm = mueve(p, D.pose_en(ti), D.pose_en(t))
            q = proyecta(pm)
            for (u, v), r, (x, y) in zip(q, np.linspace(13, 9, len(q)), pm):
                if x < 0.72 and abs(y) < 0.16:                 # lo tapa la carrocería desde esta cámara: no se dibuja encima
                    continue
                punto(f, u, v, int(r), NARANJA)
        out.stdin.write(f.tobytes())
    out.stdin.close(); out.wait()


def franja(D):
    """El trapecio que el robot convierte en vista de pájaro (PERSP de apex_nn.camera, igual que en el robot real)."""
    P = C.PERSP
    w, h = 640, 480
    poly = np.array([[P["top_left_pct"] * w / 100, P["top_y_pct"] * h / 100], [P["top_right_pct"] * w / 100, P["top_y_pct"] * h / 100],
                     [P["bot_right_pct"] * w / 100, P["bot_y_pct"] * h / 100], [P["bot_left_pct"] * w / 100, P["bot_y_pct"] * h / 100]])
    out = escribe(D.d / "camara_franja.mp4", w, h, 15)
    for t, f in lee_video(D.d / "camara.mp4"):
        capa = f.copy()
        cv2.fillPoly(capa, [poly.astype(np.int32)], NARANJA)
        f = cv2.addWeighted(capa, .28, f, .72, 0)
        cv2.polylines(f, [poly.astype(np.int32)], True, NARANJA, 3, cv2.LINE_AA)
        out.stdin.write(f.tobytes())
    out.stdin.close(); out.wait()


def vista(D, W=900, H=1080, k=780.0, x0=-0.12):
    A = np.array([[0, -k, W / 2], [-k, 0, H + x0 * k], [0, 0, 1]])
    a_px = lambda p: np.stack([W / 2 - k * p[:, 1], H + x0 * k - k * p[:, 0]], -1)
    Hc = A @ C.H_BE2G
    out = escribe(D.d / "vista.mp4", W, H, 15)
    for t, f in lee_video(D.d / "camara.mp4"):
        lienzo = np.full((H, W, 3), 18, np.uint8)
        net = cv2.resize(C.net_input(f), (C.PROC_W, C.PROC_H), interpolation=cv2.INTER_LINEAR)   # lo que recibe la red
        m = cv2.warpPerspective(cv2.cvtColor(net, cv2.COLOR_GRAY2BGR), Hc, (W, H))
        msk = cv2.warpPerspective(np.full((C.PROC_H, C.PROC_W), 255, np.uint8), Hc, (W, H))
        lienzo[msk > 0] = m[msk > 0]
        q = a_px(np.array([[0.57, -.27], [0.77, .27]]))
        cv2.rectangle(lienzo, tuple(q[0].astype(int)), tuple(q[1].astype(int)), NARANJA, 2, cv2.LINE_AA)
        # el robot: eje trasero en el origen, 20.4 cm de ancho
        r = a_px(np.array([[-0.06, -.102], [0.26, .102]]))
        cv2.rectangle(lienzo, tuple(r[0].astype(int)), tuple(r[1].astype(int)), (200, 200, 200), 2, cv2.LINE_AA)
        p, ti = D.traj_en(t)
        if p is not None:
            # los dos juegos de puntos se miden desde la pose de la imagen que vio la red (mismas distancias de arco)
            # y se llevan juntos a la pose actual
            de, a = D.pose_en(ti), D.pose_en(t)
            for u, v in a_px(mueve(D.gt(ti), de, a)):
                cv2.circle(lienzo, (int(u), int(v)), 13, (235, 235, 235), 3, cv2.LINE_AA)
            for u, v in a_px(mueve(p, de, a)):
                punto(lienzo, u, v, 8, NARANJA, borde=(18, 18, 18))
        out.stdin.write(lienzo.tobytes())
    out.stdin.close(); out.wait()


if __name__ == "__main__":
    D = Datos(sys.argv[1])
    if "--ar" in sys.argv:
        ar(D)
    if "--vista" in sys.argv:
        franja(D)
        vista(D)
    print("listo", D.d)
