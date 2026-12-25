#!/bin/zsh -f
set -uo pipefail
unsetopt BG_NICE

project=${0:A:h}
export PATH="${PATH:-/usr/bin:/bin}:/opt/homebrew/bin:/usr/local/bin:$HOME/.elan/bin"

usage() {
  print -r -- 'Usage: Start Lean for All.command [unified|animation|practice|classroom|course] [--no-open]'
  print -r -- '  unified    Current tree animations and course on port 4218'
  print -r -- '  animation  Earlier animation preview on port 4217'
  print -r -- '  practice   Earlier practice course on port 4191'
  print -r -- '  classroom  Start a local classroom with temporary codes'
  print -r -- '  course     Start this checkout on port 4173'
  print -r -- 'With no mode, starts unified if installed, or course in a fresh checkout.'
}

fail() {
  print -u2 -r -- "Lean for All: $*"
  exit 1
}

case ${1:-} in
  --help|-h) usage; exit 0 ;;
  unified|animation|practice|classroom|course) launch_mode=$1; shift ;;
  ''|--no-open) launch_mode=default ;;
  *) usage >&2; fail "Unknown mode: $1" ;;
esac

open_browser=1
if [[ ${1:-} == --no-open ]]; then
  open_browser=0
  shift
fi
(( $# == 0 )) || fail "Unexpected argument: $1"

unified_release="$project/.local/slow-tree-animation-20261224"
if [[ $launch_mode == default ]]; then
  if [[ -d "$unified_release" ]]; then
    launch_mode=unified
  else
    launch_mode=course
  fi
fi

node_bin=$(command -v node) || fail 'Node.js was not found. See README.md for setup.'
if [[ $launch_mode == classroom ]]; then
  release="$project/.local/classroom-20261221"
  [[ -s "$release/server/classroom.mjs" ]] || fail 'This checkout has no local classroom package.'
  cd "$release" || fail "Cannot open $release"
  print -r -- 'Use the local address and one-time codes below. Press Control-C to stop the classroom.'
  exec "$node_bin" server/classroom.mjs
fi

preview_id=''
entry=server/index.mjs
page=dist/index.html
case $launch_mode in
  unified)
    release="$unified_release"
    port=4218
    preview_id=slow-tree-animation-20261224
    ;;
  animation)
    release="$project/.local/semantic-teaching-preview-20261223"
    port=4217
    preview_id=semantic-teaching-20261223
    ;;
  practice)
    release="$project/.local/handbook-2026-12-17"
    port=4191
    ;;
  course)
    release="$project"
    port=4173
    ;;
esac
if [[ -n $preview_id ]]; then
  entry=server/preview.mjs
  page=dist/preview.html
fi
for file in "$entry" "$page" dist/main.js dist/main.css lean-toolchain; do
  [[ -s "$release/$file" ]] || fail "Missing $release/$file. See README.md for setup."
done

url="http://127.0.0.1:$port"
toolchain=$(<"$release/lean-toolchain")
version=${toolchain##*:v}
expected_health="{\"version\":\"$version\"}"
if [[ -n $preview_id ]]; then
  expected_health="{\"version\":\"$version\",\"preview\":\"$preview_id\"}"
fi

get_local() {
  /usr/bin/curl -q --noproxy '*' --connect-timeout 1 --max-time 4 --max-filesize 8388608 -fs "$url$1"
}

service_matches() {
  local health
  health=$(get_local /api/health) && [[ $health == "$expected_health" ]] &&
    get_local / | /usr/bin/cmp -s - "$release/$page" &&
    get_local /main.js | /usr/bin/cmp -s - "$release/dist/main.js" &&
    get_local /main.css | /usr/bin/cmp -s - "$release/dist/main.css"
}

verify_preview_proof() {
  /usr/bin/curl -q --noproxy '*' --connect-timeout 2 --max-time 60 -fsS \
    -H 'Content-Type: application/json' \
    --data '{"code":"example (P : Prop) (h : P) : P := by exact h","teaching":true}' "$url/api/check" |
    "$node_bin" -e '
      const result = JSON.parse(require("node:fs").readFileSync(0, "utf8"))
      const step = result.steps?.[0]
      if (result.version !== process.argv[1] || result.status !== "proved" ||
          result.teachingSchema !== 1 || step?.teaching?.head !== "fvar" ||
          step.afterCount !== 0) process.exit(1)
    ' "$version"
}

report_ready() {
  if [[ -n $preview_id ]]; then
    verify_preview_proof || fail "The Lean check failed at $url."
  fi
  print -r -- "Lean for All ($launch_mode) is ready at $url/"
  if (( open_browser )); then
    /usr/bin/open "$url/" || print -u2 -r -- "Open $url/ in your browser."
  fi
}

if service_matches; then
  report_ready
  print -r -- 'Reusing the running service.'
  exit 0
fi
if /usr/bin/nc -z -G 1 127.0.0.1 "$port" >/dev/null 2>&1; then
  if service_matches; then
    report_ready
    print -r -- 'Reusing the running service.'
    exit 0
  fi
  fail "Port $port is already occupied."
fi

command -v lean >/dev/null || fail 'Lean was not found. See README.md for setup.'
umask 077
state="$project/.local/launcher-$launch_mode"
mkdir -p "$state" || fail "Cannot create $state"
log=$(/usr/bin/mktemp "$state/server.XXXXXXXX") || fail "Cannot create a log in $state"
cd "$release" || fail "Cannot open $release"
print -r -- "Starting Lean for All. Log: $log"

child_pid=''
stop_child() {
  if [[ -n $child_pid ]]; then
    kill -TERM "$child_pid" 2>/dev/null || true
    wait "$child_pid" 2>/dev/null || true
  fi
}
trap stop_child EXIT
trap 'exit 130' INT
trap 'exit 143' TERM HUP
if [[ $launch_mode == practice ]]; then
  PORT=$port /usr/bin/nohup "$node_bin" "$entry" </dev/null >>"$log" 2>&1 &!
else
  PORT=$port "$node_bin" "$entry" </dev/null >>"$log" 2>&1 &
fi
child_pid=$!

deadline=$(( SECONDS + 60 ))
while (( SECONDS < deadline )); do
  if service_matches; then
    report_ready
    if [[ $launch_mode == practice ]]; then
      child_pid=''
      exit 0
    fi
    print -r -- 'Keep this window open. Press Control-C to stop the service.'
    wait "$child_pid"
    service_status=$?
    child_pid=''
    exit "$service_status"
  fi
  if ! kill -0 "$child_pid" 2>/dev/null; then
    child_pid=''
    fail "The service exited during startup. See $log"
  fi
  sleep 0.25
done
fail "The service did not become ready within 60 seconds. See $log"
