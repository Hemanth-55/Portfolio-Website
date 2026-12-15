#!/bin/bash
# Tamil's light robotic touch (Hemi's pick, Dec 14): a soft flanger and a short echo on Hemi's cloned voice,
# levelled to -16 LUFS so every line sits at the same loudness.
#   hq/data/voice-fx.sh SRC.mp3 DST.mp3   (copy a new clip from Cric-Secrets voice/out into hq/voice with the touch)
set -e
ffmpeg -loglevel error -y -i "$1" -af "flanger=delay=2:depth=1.5:regen=-6:width=40:speed=0.25,aecho=0.85:0.5:9:0.22,highpass=f=90,loudnorm=I=-16:TP=-1.5:LRA=11" -ar 24000 -ac 1 -b:a 64k "$2"
