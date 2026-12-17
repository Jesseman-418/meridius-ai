#!/bin/sh
set -eu
g++ -O3 -ffast-math -fopenmp -march=native tools/device.cpp -l:libwebp.so.7 -o /tmp/device
mkdir -p ../render/frames
/tmp/device 0 179 1080 810 2
/tmp/device 200 284 800 1240 2
/tmp/device 400 484 608 1580 2
python3 tools/pack.py
