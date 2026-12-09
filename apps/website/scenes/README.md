# Website scenes

- `build-hero.py` makes `hero.html` (the hero video: a shop gets a Bestsellers
  section). Record it with `./encode.sh hero.html ../public/hero/hero 1440 900`.
- `build-cards.py` makes `card-*.html`: single pieces of the Forge app for the
  feature cards. Render each to a still with
  `../../desktop/node_modules/.bin/electron still.mjs card-figma.html ../public/cards/figma.jpg 1000 800`.
- Product photos are in `assets/` (credits in `assets/CREDITS.md`).

## Details

Animated product shots for the website, built from the Forge UI prototype
(`/prototype/index.html`) and recorded to video. Mocked, so every take is the same
and no AI time is used.

- `hero.html`: someone asks for a pricing section; Forge's steps tick in and the
  preview fills in. Open it in a browser to watch it.
- `record.mjs`: records a scene to frames. A scene sets `window.__scene.done = true`
  when it ends.

Re-record the hero (from this folder):

```sh
F=/tmp/hero-frames && rm -rf $F
../../desktop/node_modules/.bin/electron record.mjs hero.html $F 1440 900
# It prints "frames N seconds S"; use N/S as the input rate.
ffmpeg -y -framerate 20 -i $F/f%05d.jpg -vf "fps=30,format=yuv420p" -c:v libx264 -preset slow -crf 22 -movflags +faststart -an ../public/hero/hero.mp4
ffmpeg -y -framerate 20 -i $F/f%05d.jpg -vf fps=30 -c:v libvpx-vp9 -b:v 0 -crf 38 -row-mt 1 -an ../public/hero/hero.webm
ffmpeg -y -i "$F/$(ls $F | tail -1)" -q:v 3 ../public/hero/hero-poster.jpg
```
