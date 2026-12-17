#!/bin/sh
set -eu
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
g++ -std=c++17 -O3 -ffast-math -fopenmp tools/materials.cpp -l:libwebp.so.7 -o "$work/materials"
"$work/materials"
