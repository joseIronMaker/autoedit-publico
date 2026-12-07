#!/usr/bin/env python3
"""Graba una corrida de Gazebo para el video: la cámara de seguimiento (/chase/image) y la cámara del robot,
directo a MP4 con su tiempo de simulación (para no llenar el disco con cuadros sueltos), más la trayectoria
que publica la CNN (/neural_pilot/trajectory) y la pose verdadera, para dibujarlas después sobre la imagen.

    /usr/bin/python3 graba_ros.py --ros-args -p out:=raw/ppo_ccw_v0.25 -p use_sim_time:=true
"""
import json
import os
import subprocess

import numpy as np
import rclpy
from nav_msgs.msg import Odometry, Path
from rclpy.node import Node
from sensor_msgs.msg import Image

FFMPEG = '/home/josec/tiktok/autoedit-publico/.venv/bin/ffmpeg'


class Video:
    """Escribe cuadros a un MP4 a fps constante en tiempo de simulación: si falta un cuadro repite el anterior."""

    def __init__(self, ruta, fps):
        self.ruta, self.fps, self.p, self.k, self.t0, self.ult = ruta, fps, None, 0, None, None
        self.tiempos = []

    def pon(self, t, rgb):
        if self.p is None:
            h, w = rgb.shape[:2]
            self.p = subprocess.Popen([FFMPEG, '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{w}x{h}',
                                       '-r', str(self.fps), '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '17',
                                       '-pix_fmt', 'yuv420p', self.ruta], stdin=subprocess.PIPE)
            self.t0 = t
        while self.t0 + self.k / self.fps <= t + 0.5 / self.fps:
            img = rgb if self.t0 + self.k / self.fps > t - 0.5 / self.fps or self.ult is None else self.ult
            self.p.stdin.write(img.tobytes())
            self.tiempos.append(round(self.t0 + self.k / self.fps, 4))
            self.k += 1
        self.ult = rgb

    def cierra(self):
        if self.p:
            self.p.stdin.close()
            self.p.wait()
            json.dump({'t0': self.t0, 'fps': self.fps, 'n': self.k}, open(self.ruta + '.json', 'w'))


def stamp(h):
    return h.stamp.sec + h.stamp.nanosec * 1e-9


def rgb_de(m):
    a = np.frombuffer(m.data, np.uint8).reshape(m.height, m.width, -1)
    return a[..., :3] if m.encoding in ('rgb8', 'rgba8') else a[..., 2::-1].copy()


class Graba(Node):
    def __init__(self):
        super().__init__('graba_video')
        self.out = self.declare_parameter('out', 'raw/x').value
        os.makedirs(self.out, exist_ok=True)
        self.chase = Video(os.path.join(self.out, 'chase.mp4'), 25)
        self.cam = Video(os.path.join(self.out, 'camara.mp4'), 15)
        self.traj = open(os.path.join(self.out, 'trayectoria.jsonl'), 'w')
        self.pose = open(os.path.join(self.out, 'pose.csv'), 'w')
        self.pose.write('t,x,y,yaw\n')
        self.create_subscription(Image, '/chase/image', lambda m: self.chase.pon(stamp(m.header), rgb_de(m)), 10)
        self.create_subscription(Image, '/ascamera_hp60c/camera_publisher/rgb0/image',
                                 lambda m: self.cam.pon(stamp(m.header), rgb_de(m)), 10)
        self.create_subscription(Path, '/neural_pilot/trajectory', self.on_traj, 10)
        self.create_subscription(Odometry, '/ground_truth/odom', self.on_odom, 50)

    def on_traj(self, m):
        self.traj.write(json.dumps({'t': stamp(m.header), 'p': [[round(p.pose.position.x, 4), round(p.pose.position.y, 4)]
                                                                for p in m.poses]}) + '\n')

    def on_odom(self, m):
        q = m.pose.pose.orientation
        yaw = np.arctan2(2 * (q.w * q.z + q.x * q.y), 1 - 2 * (q.y * q.y + q.z * q.z))
        p = m.pose.pose.position
        self.pose.write(f'{stamp(m.header):.4f},{p.x:.4f},{p.y:.4f},{yaw:.5f}\n')

    def cierra(self):
        self.chase.cierra()
        self.cam.cierra()
        self.traj.close()
        self.pose.close()


def main():
    rclpy.init()
    n = Graba()
    try:
        rclpy.spin(n)
    except (KeyboardInterrupt, Exception):
        pass
    finally:
        n.cierra()
        try:
            rclpy.shutdown()
        except Exception:
            pass


if __name__ == '__main__':
    main()
