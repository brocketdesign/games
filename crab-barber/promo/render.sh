#!/bin/sh
# Renders the poster and icon PNGs with the installed Chrome.
cd "$(dirname "$0")"; C="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
shot(){ "$C" --headless=new --hide-scrollbars --allow-file-access-from-files --user-data-dir="$(mktemp -d)" --default-background-color=00000000 --force-device-scale-factor="$4" --window-size="$2" --virtual-time-budget=15000 --use-angle=metal --screenshot="$1" "$3" 2>/dev/null; }
shot "$PWD/poster-portrait.png" 1080,1350 "file://$PWD/poster.html" 2 &
shot "$PWD/poster-landscape.png" 1600,900 "file://$PWD/poster.html?wide" 2 &
shot "$PWD/../icon/icon-1024.png" 1024,1024 "file://$PWD/../icon/icon.svg" 1 &
shot "$PWD/poster-clean.png" 1600,900 "file://$PWD/poster.html?wide&clean" 2 &
wait
for s in 512 192 180 32; do sips -z $s $s ../icon/icon-1024.png --out ../icon/icon-$s.png >/dev/null; done
