#!/bin/bash
# make.sh: build v122/src -> out122 and lay the changed assets over it
node /root/lh/tools/make.mjs /root/lh/v122 /root/lh/out122 && cp -r /root/lh/v122/assets-changed/. /root/lh/out122/
