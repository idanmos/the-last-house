# run.sh port outdir stations radius places... : two at a time
P=$1;O=$2;S=$3;R=$4;shift 4;mkdir -p $O;printf '%s\n' "$@"|xargs -P 2 -I{} sh -c "timeout 420 node scan.js {} $S $R $P > $O/{}.txt 2>&1"
