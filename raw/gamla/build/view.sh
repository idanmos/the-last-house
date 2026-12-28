# view.sh name E N height yaw(0=north 90=east) pitch [hour]
./c.sh eval="$(cat helper.js); window.__view($2,$3,$4,$5,$6,${7:-0})" shot=shots/$1.jpg
