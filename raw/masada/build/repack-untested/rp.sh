cd /home/user/s/mas; rm -rf ../rpm ../rpc; rm -f rp.done
export OPT='{"lv":[0.012,0.1,0.8],"w":[0.3,0.3,0.7],"near":2,"mid":1}'; for i in 0 1 2 3; do node repack.mjs out/baked masada ../rpm $i/4 & done; wait; node repack.mjs out/baked masada ../rpm join
export OPT='{"lv":[0.01,0.08,0.6],"w":[0.4,0.4,0.8],"near":5,"mid":2}'; for i in 0 1 2 3; do node repack.mjs ../cz caesarea ../rpc $i/4 & done; wait; node repack.mjs ../cz caesarea ../rpc join; date > rp.done
