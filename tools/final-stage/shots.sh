# shots.sh name theme slug… : phone pictures of whole lessons, eight in a row, small enough to read
S=tools/final-stage; n=$1; t=$2; shift 2
rm -rf $S/m/$n; npm run -s look -- $S/m/$n --theme=$t --row=7 "$@"; ls $S/m/$n
