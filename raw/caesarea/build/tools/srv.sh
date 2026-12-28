# srv.sh d|p : one fresh test browser
cd /tmp/claude-0/-home-user/5900d9f8-3c7e-513e-beab-6ac3600a81bb/scratchpad; pkill -9 -f "node serve.js"; pkill -9 -f headless_shell; sleep 1; setsid node serve.js $1 > s$1.log 2>&1 &
