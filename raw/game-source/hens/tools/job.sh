# job.sh name id 'js' : run in the open game and wait
printf '%s' "$3" > /tmp/w/jobs/tmp.$1.$2; mv /tmp/w/jobs/tmp.$1.$2 /tmp/w/jobs/$1.$2.js; for i in $(seq 160); do [ -f /tmp/w/jobs/$1.$2.out ] && { echo "$1.$2: $(cat /tmp/w/jobs/$1.$2.out)"; exit; }; sleep .3; done; echo timeout $1.$2
