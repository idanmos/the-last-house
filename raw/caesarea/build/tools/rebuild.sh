# builds the test copy again after a code change: sh rebuild.sh g8
cd /tmp/claude-0/-home-user/5900d9f8-3c7e-513e-beab-6ac3600a81bb/scratchpad/$1 && node build.mjs dist --all-files | tail -1; sed -i 's/LIMIT = 90000, LEAP = 120/LIMIT = 9000, LEAP = 1e9/' dist/street.js
