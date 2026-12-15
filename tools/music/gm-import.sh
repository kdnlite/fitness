#!/bin/sh
# usage: gm-import.sh <staged mp4> <track id>  -> assets/music/<id>.mp3 (audio only, 128k)
ffmpeg -y -loglevel error -i "$1" -vn -codec:a libmp3lame -b:a 128k "assets/music/$2.mp3" && echo "$2 $(du -k assets/music/$2.mp3 | cut -f1)KB"
