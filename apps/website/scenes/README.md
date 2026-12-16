# Website scenes

- `build-hero.py` makes `hero.html` (the hero video: someone picks the Strada sneaker shop's hero,
  Forge sketches three layouts on the Artifacts board, they pick one, retype its
  headline, Forge builds it, and they publish at strada.run). Record it with `./encode.sh hero.html ../public/hero/hero 1440 900`.
- `build-cards.py` makes `card-*.html`: single pieces of the Forge app for the
  feature cards. Render each to a still with
  `../../desktop/node_modules/.bin/electron still.mjs card-figma.html ../public/cards/figma.jpg 1000 800`.
- `build-new-cards.mjs` makes `card-phone.html`, `card-motion.html` and `card-design.html` in the
  app's current look (Antigravity colours, Google Sans from the desktop app's packages).
  Run `node build-new-cards.mjs`, then render each the same way:
  `../../desktop/node_modules/.bin/electron still.mjs card-phone.html ../public/cards/phone.jpg 1000 800`.
- Product photos are in `assets/` (credits in `assets/CREDITS.md`).

## Details

Animated product shots for the website, built from the Forge UI prototype
(`/prototype/index.html`) and recorded to video. Mocked, so every take is the same
and no AI time is used.

- `hero.html`: someone picks the hero and asks for other layouts; three frames are
  sketched on the Artifacts board, one is edited, built into the preview, then published. Open it in a browser to watch it.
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
