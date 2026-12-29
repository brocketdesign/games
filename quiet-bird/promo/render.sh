#!/bin/sh
# Makes the icon PNGs with the installed Chrome, and from cover.jpg (a picture of the game, 1920x1440) the website's pictures.
cd "$(dirname "$0")"; P=$(mktemp -d); S=../../platform/static/img
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --hide-scrollbars --disable-features=MacAppCodeSignClone --user-data-dir="$P" --default-background-color=00000000 --window-size=1024,1024 --screenshot="$PWD/../icon/icon-1024.png" "file://$PWD/../icon/icon.svg" 2>/dev/null
rm -rf "$P"; for s in 512 192 180 32; do sips -z $s $s ../icon/icon-1024.png --out ../icon/icon-$s.png >/dev/null; done
cwebp -quiet -q 86 -resize 160 160 ../icon/icon-512.png -o $S/icon-quiet-bird.webp
[ -f cover.jpg ] && cwebp -quiet -q 84 -resize 960 720 cover.jpg -o $S/game-quiet-bird.webp && sips -Z 960 -s formatOptions 82 cover.jpg --out $S/mail-game-quiet-bird.jpg >/dev/null
