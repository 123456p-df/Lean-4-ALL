#!/bin/zsh -f
set -uo pipefail
unsetopt BG_NICE

project=${0:A:h}
release="$project/.local/handbook-2026-12-17"
port=4191
url="http://127.0.0.1:$port"
state="$project/.local/launcher-practice"
export PATH="${PATH:-/usr/bin:/bin}:/opt/homebrew/bin:/usr/local/bin:$HOME/.elan/bin"

fail() {
  print -u2 -- "Lean for All: $*"
  exit 1
}

for file in dist/index.html dist/main.js dist/main.css server/index.mjs lean-toolchain; do
  [[ -s "$release/$file" ]] || fail "The accepted course copy is incomplete. Missing: $release/$file"
done
toolchain=$(<"$release/lean-toolchain")
version=${toolchain##*:v}

fetch_local() {
  /usr/bin/curl -q --noproxy '*' --connect-timeout 1 --max-time 3 --max-filesize 8388608 -fs "$url$1"
}

course_is_ready() {
  local health
  health=$(fetch_local /api/health) && [[ "$health" == "{\"version\":\"$version\"}" ]] &&
    fetch_local / | /usr/bin/cmp -s - "$release/dist/index.html" &&
    fetch_local /main.js | /usr/bin/cmp -s - "$release/dist/main.js" &&
    fetch_local /main.css | /usr/bin/cmp -s - "$release/dist/main.css"
}

open_course() {
  print -r -- "Lean for All is ready at $url/"
  open "$url/" || fail "Could not open the default browser. Open $url/ manually."
  exit 0
}

course_is_ready && open_course
if /usr/bin/nc -z -G 1 127.0.0.1 "$port" >/dev/null 2>&1; then
  course_is_ready && open_course
  fail "Port $port is occupied by another service. The course was not opened."
fi

node_bin=$(command -v node) || fail "Node.js was not found. See the course README for setup."
command -v lean >/dev/null || fail "Lean was not found. See the course README for setup."
mkdir -p "$state" || fail "Could not create the launcher log directory: $state"
log=$(/usr/bin/mktemp "$state/server.XXXXXXXX") || fail "Could not create a launcher log in $state"
cd "$release" || fail "Could not open the accepted course copy: $release"

print -r -- "Starting Lean for All. Log: $log"
# Keep the loopback service running after the Finder-launched Terminal exits.
PORT=$port /usr/bin/nohup "$node_bin" server/index.mjs </dev/null >>"$log" 2>&1 &!
pid=$!
deadline=$(( SECONDS + 60 ))
while (( SECONDS < deadline )); do
  course_is_ready && open_course
  if ! kill -0 "$pid" 2>/dev/null; then
    course_is_ready && open_course
    fail "The course service exited during startup. See $log"
  fi
  sleep 0.25
done
fail "The course did not become ready within 60 seconds. See $log"
