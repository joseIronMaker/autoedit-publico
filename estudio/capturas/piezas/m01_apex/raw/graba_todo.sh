#!/usr/bin/env bash
cd "$(dirname "$0")/.."
log() { echo "$(date +%T) $*" >> raw/graba_todo.log; }
log inicio
./c01_graba_gazebo.sh master_ccw_v0.25 master ccw 0.25 1 stop_on_exit:=true >> raw/graba_todo.log 2>&1 &
./c01_graba_gazebo.sh ppo_ccw_v0.25 ppo ccw 0.25 1 >> raw/graba_todo.log 2>&1
wait
./c01_graba_gazebo.sh ppo_ccw_v0.40 ppo ccw 0.40 1 >> raw/graba_todo.log 2>&1
log fin
