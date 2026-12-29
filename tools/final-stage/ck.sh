# ck.sh : the three checks of the content side by side, only their errors and last lines
for c in validate:content verify:answers check:methods; do (o=$(npm run -s $c 2>&1); echo "$c: $(echo "$o" | tail -12)") & done; wait
