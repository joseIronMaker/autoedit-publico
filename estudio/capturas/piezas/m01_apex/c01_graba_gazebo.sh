#!/usr/bin/env bash
# Receta de las capturas de Gazebo del video m01: una corrida por renglón, con la cámara de seguimiento encendida.
#   ./c01_graba_gazebo.sh <nombre> <controlador> <sentido> <v_max> [laps] [extra launch args...]
#   ./c01_graba_gazebo.sh ppo_ccw_v0.25 ppo ccw 0.25
AQUI="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"; cd "$AQUI"
N=$1 C=$2 D=$3 V=$4 L=${5:-1}; shift 5 2>/dev/null || shift $#
source /opt/ros/jazzy/setup.bash; source /home/josec/APEX/simulation/apex_sim_ws/install/setup.bash
set -u
export GZ_PARTITION=video_$N ROS_DOMAIN_ID=$((60 + $(echo -n "$N" | cksum | cut -d' ' -f1) % 30))
OUT=$AQUI/raw/$N; rm -rf "$OUT"; mkdir -p "$OUT"
ros2 launch apex_gazebo drive.launch.py controller:=$C direction:=$D v_max:=$V laps:=$L chase_cam:=true \
  output_dir:="$OUT" label:=metricas "$@" > "$OUT/launch.log" 2>&1 &
LP=$!
sleep 4
ros2 run ros_gz_bridge parameter_bridge /chase/image@sensor_msgs/msg/Image[gz.msgs.Image --ros-args -p use_sim_time:=true > "$OUT/bridge.log" 2>&1 &
BP=$!
/usr/bin/python3 graba_ros.py --ros-args -p out:="$OUT" -p use_sim_time:=true > "$OUT/graba.log" 2>&1 &
GP=$!
wait $LP
kill -INT $GP; sleep 3; kill $BP 2>/dev/null; wait $GP 2>/dev/null
echo "$N listo: $(ls -s --block-size=M "$OUT"/*.mp4 | tr '\n' ' ')"
