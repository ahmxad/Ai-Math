#!/usr/bin/env bash
# Runs a command on a second machine: npm run remote -- <command>
#
# Copies the working tree there, installs dependencies when a lockfile changed, runs the command, and
# copies test-results/ and reports/ back. Exits with the command's own status, or 255 without a connection.
# Set REMOTE_HOST, an ssh host, in the environment or in the ignored file .env.remote.
# REMOTE_ADB_PORT is only for a phone on USB: the port to forward when it does not answer.
set -euo pipefail
cd "$(dirname "$0")/.."

[ $# -gt 0 ] || { echo 'Usage: npm run remote -- <command>' >&2; exit 2; }
from_environment=${REMOTE_HOST:-}
# shellcheck source=/dev/null
[ ! -f .env.remote ] || . ./.env.remote
host=${from_environment:-${REMOTE_HOST:-}}
[ -n "$host" ] || { echo 'remote: set REMOTE_HOST, for example in .env.remote' >&2; exit 2; }
dir=ai-math-remote
# A run that lost its connection may still be busy there, so the remote side has a lock too.
remote_lock="flock -w 20 -E 75 .$dir.lock"

# One run at a time, from the first copied file to the last report.
exec 9>"${XDG_RUNTIME_DIR:-/tmp}/$dir.lock"
flock -n 9 || { echo 'remote: waiting for another run to end' >&2; flock 9; }

ssh=(ssh -o ConnectTimeout=10 -o ServerAliveInterval=15 -o LogLevel=ERROR)
reachable() { "${ssh[@]}" -n "$host" "mkdir -p $dir/test-results $dir/reports"; }
if ! reachable; then
  [ -z "${REMOTE_ADB_PORT:-}" ] || adb forward "tcp:$REMOTE_ADB_PORT" "tcp:$REMOTE_ADB_PORT" >&2 || true
  reachable || { echo 'remote: UNREACHABLE. Nothing was run.' >&2; exit 255; }
fi

# .gitignore names everything that must stay here: dependencies, builds, .env files.
# Without .git nothing can be committed there. Deleting comes last, when the new .gitignore has arrived.
rsync -az --delete-after --exclude=/.git --filter=':- .gitignore' -e "${ssh[*]}" --rsync-path="$remote_lock rsync" ./ "$host:$dir/"

# Runs on the other machine. The stamp lives in node_modules, so it goes when they go.
read -r -d '' script <<'REMOTE' || true
stty -onlcr
cd "$1" || exit
shift
export TMPDIR="$PWD/node_modules/.tmp-check"
locks=$(cat package-lock.json requirements-dev.txt .nvmrc | sha256sum)
stamp=node_modules/.remote-setup
if [ "$(cat "$stamp" 2>/dev/null)" != "$locks" ]; then
  # npm ci removes node_modules, and with it the usual TMPDIR.
  TMPDIR=/tmp bash -o pipefail -c '{ npm run setup && npx playwright install --with-deps chromium firefox webkit; } 2>&1 | cat' || exit
  echo "$locks" >"$stamp"
fi
mkdir -p "$TMPDIR"
"$@" 2>&1 | cat
exit "${PIPESTATUS[0]}"
REMOTE

# The terminal (-tt) ends the command there when this one is stopped.
status=0
"${ssh[@]}" -tt "$host" "$(printf '%q ' flock -w 20 -E 75 ".$dir.lock" bash -c "$script" remote "$dir" "$@")" || status=$?

# Reports are only added: some exist on this machine alone.
{ rsync -az --delete -e "${ssh[*]}" "$host:$dir/test-results" ./ && rsync -az -e "${ssh[*]}" "$host:$dir/reports" ./; } ||
  { echo 'remote: the reports could not be copied back' >&2; [ $status -ne 0 ] || status=1; }
echo "remote: exit code $status" >&2
exit $status
