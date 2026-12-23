#!/bin/bash
# stack.sh <out> <theme> <slug...>: two sheets per picture, one above the other
S=${OUT:-$(cd "$(dirname "$0")" && pwd)/out}; out=$1; t=$2; shift 2; n=0; cd $S/shots
for s in "$@"; do n=$((n+1)); magick $s-$t-*.png -background gray -append -resize 1600x $S/$out-$n.png; echo $S/$out-$n.png; done
