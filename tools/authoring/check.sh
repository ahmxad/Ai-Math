#!/bin/bash
# check.sh <lesson script ...> -- <slug ...> : writes the lessons, then validates, proves, makes sheets and screenshots
T=$(cd "$(dirname "$0")" && pwd); S=${OUT:-$T/out}; mkdir -p "$S"; cd "$T/../.."
while [ "$1" != "--" ]; do python3 "$1" || exit 1; shift; done; shift
python3 $T/lib.py && npx prettier --version >/dev/null 2>&1
npx tsx scripts/validate-content.ts | tail -20 & .venv/bin/python scripts/verify-answers.py & wait
npx tsx scripts/gate.ts sheets $S/gate "$@"
npx vite build > $S/b.log 2>&1 || tail $S/b.log; npx tsx scripts/screenshots.ts $S/shots "$@"
