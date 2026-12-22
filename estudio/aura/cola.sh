#!/bin/bash
# cola.sh v…: renderiza uno por uno; cada final queda en finales/<v>.mp4
A="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"; B="$(cd "$A/../../.venv/bin" && pwd)"; export PATH="$B:$PATH"
cd "$A"; for v in "$@"; do echo "$(date +%T) $v"; ./rinde.sh $v; done; echo "$(date +%T) COLA LISTA"
