#!/bin/bash
# Vigilante de WSL. Lo corre cron cada minuto (crontab del usuario; no pide root):
#     * * * * * /home/josec/tiktok/autoedit-publico/estudio/guardia_wsl.sh
#
# Por qué existe (29-nov-2026): WSL se cayó dos veces a media producción, sin apagado ordenado y sin error en el kernel.
# Causa encontrada: el disco C: estaba al 99% y cada hoja de contacto dejaba ~900 MB en /tmp (el empaquetador de Remotion
# copiaba la carpeta pública entera y nadie la borraba). Con varios agentes a la vez, el disco virtual de WSL (que vive en
# C: y solo crece) llenó C: y Windows mató la máquina virtual. La fuga ya está tapada (tira_capturas.mjs,
# publico_minimo.sh); esto es la red de seguridad:
#   1. borra los temporales de render de más de 15 minutos y los Chrome sin dueño;
#   2. si C: baja de 2.5 GB libres (o la memoria se acaba), PAUSA los trabajos pesados en vez de dejar que el disco se llene,
#      y los suelta solo cuando vuelve a haber sitio;
#   3. deja un renglón por minuto en ~/.local/state/guardia_wsl.log: si vuelve a caerse, ahí queda qué pasaba justo antes.
#
# Segunda causa, medida el mismo día con este registro: la CACHÉ de archivos. Al borrar y leer decenas de GB, la memoria que
# la máquina virtual le ocupa a Windows subió de ~1.5 a ~11 GB y C: perdió 3.6 GB en un minuto (el archivo de paginación de
# Windows, que crece cuando le falta RAM). Con C: casi lleno, eso es lo que la mata. Por eso el vigilante también suelta la
# caché (`suelta_cache.py`, sin root) cuando pasa de 3.5 GB. El arreglo de fondo es de Windows: espacio en C: y, en
# `.wslconfig`, `memory=8GB` y `[experimental] autoMemoryReclaim=dropCache`.
#
# 1-dic-2026: dos vigilantes a la vez se pausaban EL UNO AL OTRO. `pkill -STOP -f "$PESADOS"` no se pausa a sí mismo,
# pero sí al pkill del otro vigilante, cuya línea de comando lleva el mismo patrón; los dos quedaban en T para siempre (uno
# llevaba 73 min) y, al soltar, el `pkill -CONT` revivía esos pkill colgados, que volvían a pausar los renders recién
# soltados. Por eso hay un solo vigilante a la vez (flock) y la señal va solo a procesos node/chrome (`senal`).
# El freno por swap tampoco soltaba nunca: la swap que dejan los procesos dormidos no se libera aunque sobre RAM, así que
# «swap < 1500» podía no volver a cumplirse. La swap ahora frena solo si además falta RAM.
exec 7>/tmp/guardia_wsl.lock; flock -n 7 || exit 0
LOG="$HOME/.local/state/guardia_wsl.log"; FRENO=/tmp/guardia_wsl.freno
mkdir -p "$(dirname "$LOG")"
PESADOS='chrome-headless-shell|remotion render|tira_capturas\.mjs|cast_cuadros\.mjs'
senal() {  # senal STOP|CONT|9 [-n]: solo a los node y chrome del patrón, nunca a un pkill, pgrep ni shell
  # Al soltar se despierta también lo que otra versión dejó pausado (p. ej. el `timeout` que envuelve el render).
  local p c; for p in $(pgrep $2 -f "$PESADOS"); do
    c=$(cat /proc/$p/comm 2>/dev/null)
    case "$1:$c" in *:node|*:chrome*|CONT:timeout|CONT:bash) kill -$1 "$p" 2>/dev/null;; esac
  done
}

libre_c=$(df -BM --output=avail /mnt/c 2>/dev/null | tail -1 | tr -dc 0-9); libre_c=${libre_c:-99999}
mem=$(awk '/MemAvailable/{print int($2/1024)}' /proc/meminfo)
swap=$(awk '/SwapTotal/{t=$2}/SwapFree/{f=$2}END{print int((t-f)/1024)}' /proc/meminfo)
carga=$(cut -d' ' -f1 /proc/loadavg)

# 1 · temporales viejos de los renders y de las capturas
find /tmp -maxdepth 1 \( -name 'remotion-webpack-bundle-*' -o -name 'tira_*' -o -name 'pub_min_*' -o -name 'react-motion-*' \
     -o -name 'puppeteer_dev_chrome_profile-*' \) -mmin +15 -exec rm -rf {} + 2>/dev/null
tmp=$(du -sm /tmp 2>/dev/null | cut -f1)

# 2 · Chrome sin dueño: el render que lo lanzó murió y él sigue comiendo núcleos (en WSL cuelga de init)
muertos=0
for pid in $(pgrep -f chrome-headless-shell); do
  ppid=$(ps -o ppid= -p "$pid" 2>/dev/null | tr -d ' '); padre=$(ps -o comm= -p "${ppid:-0}" 2>/dev/null)
  edad=$(ps -o etimes= -p "$pid" 2>/dev/null | tr -d ' ')
  case "$padre" in init|systemd|Relay*) [ "${edad:-0}" -gt 300 ] && kill -9 "$pid" 2>/dev/null && muertos=$((muertos + 1));; esac
done
chromes=$(pgrep -c -f chrome-headless-shell)

# 3 · la caché de archivos: es la que infla la memoria que WSL le quita a Windows. Si pasa de 3.5 GB (o C: anda corto), se suelta.
cache=$(awk '/^Cached:/{c=$2}/^Buffers:/{b=$2}END{print int((c+b)/1024)}' /proc/meminfo)
suelta=no
if [ "$cache" -gt 3500 ] || [ "$libre_c" -lt 5000 -a "$cache" -gt 1500 ]; then
  timeout 50 python3 "$(dirname "$0")/suelta_cache.py" >/dev/null 2>&1 && suelta=si
  cache=$(awk '/^Cached:/{c=$2}/^Buffers:/{b=$2}END{print int((c+b)/1024)}' /proc/meminfo)
fi

# 4 · el freno
estado=ok
if [ "$libre_c" -lt 2500 ] || [ "$mem" -lt 600 ] || { [ "$swap" -gt 3000 ] && [ "$mem" -lt 1200 ]; }; then
  senal STOP; touch "$FRENO"; estado=FRENADO
  if [ "$mem" -lt 300 ]; then
    p=$(pgrep -n -f chrome-headless-shell); case "$(cat /proc/${p:-0}/comm 2>/dev/null)" in
      chrome*) kill -9 "$p" 2>/dev/null && estado="FRENADO+mata-chrome";; esac
  fi
elif [ -e "$FRENO" ]; then
  if [ "$libre_c" -gt 4000 ] && [ "$mem" -gt 2000 ]; then
    senal CONT; rm -f "$FRENO"; estado=SUELTO
  else
    estado=frenado
  fi
fi

echo "$(date '+%F %T') C:${libre_c}M mem:${mem}M cache:${cache}M(soltada:${suelta}) swap:${swap}M tmp:${tmp}M carga:${carga} chrome:${chromes} huerfanos:${muertos} ${estado}" >> "$LOG"
[ "$(stat -c %s "$LOG")" -gt 3000000 ] && tail -n 12000 "$LOG" > "$LOG.1" && mv "$LOG.1" "$LOG"
exit 0
