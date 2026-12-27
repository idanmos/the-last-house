#!/bin/bash
# run.sh port 'js'
curl -s --noproxy '*' -m ${M:-110} --data-binary "$2" http://localhost:$1/
